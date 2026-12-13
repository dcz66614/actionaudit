import { checkDistributionEvents, DISTRIBUTION_MATCH_TOLERANCE_PCT } from './distribution-audit';
import {
  distributionFindingDrafts,
  sessionFindingDrafts,
  splitFindingDrafts,
  validationFindingDrafts,
  type FindingDraft,
} from './evidence';
import { checkSessions } from './session-audit';
import { checkSplitEvents, detectSplitHypotheses, SPLIT_WINDOW_SIZE } from './split-audit';
import {
  REPORT_SCHEMA_VERSION,
  type AuditConfig,
  type AuditFinding,
  type AuditInput,
  type AuditReport,
  type AuditSummary,
  type FindingCategory,
  type InputManifestEntry,
  type ValidationIssue,
} from './types';

// Keep in sync with package.json "version".
export const APP_VERSION = '0.1.0';

export interface RunAuditOptions {
  /** Report creation timestamp, injected by the caller; the core never reads a clock. */
  createdAt: string;
  appVersion?: string;
}

const CATEGORY_ORDER: Record<FindingCategory, number> = {
  SPLIT: 0,
  DISTRIBUTION: 1,
  SESSION: 2,
  VALIDATION: 3,
};

const ROLE_ORDER: Record<InputManifestEntry['role'], number> = {
  prices: 0,
  actions: 1,
  intraday: 2,
};

function compareText(a: string, b: string): number {
  if (a < b) return -1;
  return a === b ? 0 : 1;
}

function firstRowRef(draft: FindingDraft): { file: string; row: number } {
  return draft.supportingEvidence[0]?.rowRefs[0] ?? { file: '', row: 0 };
}

/**
 * Deterministic finding order: category (SPLIT, DISTRIBUTION, SESSION,
 * VALIDATION), then symbol, event date, and the first supporting row
 * reference; code and hypothesis break any remaining tie so identical
 * inputs always serialize byte-identically.
 */
function compareDrafts(a: FindingDraft, b: FindingDraft): number {
  const aRef = firstRowRef(a);
  const bRef = firstRowRef(b);
  return CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category]
    || compareText(a.symbol ?? '', b.symbol ?? '')
    || compareText(a.eventDate ?? '', b.eventDate ?? '')
    || compareText(aRef.file, bRef.file)
    || aRef.row - bRef.row
    || compareText(a.code ?? '', b.code ?? '')
    || compareText(a.hypothesis, b.hypothesis);
}

function findingId(index: number): string {
  return `F-${String(index + 1).padStart(4, '0')}`;
}

function summarize(findings: readonly AuditFinding[]): AuditSummary {
  const summary: AuditSummary = {
    CONFIRMED_INCONSISTENCY: 0,
    SUSPECTED_ANOMALY: 0,
    CONSISTENT: 0,
    INDETERMINATE: 0,
  };
  for (const finding of findings) summary[finding.status] += 1;
  return summary;
}

function staticLimitations(): string[] {
  return [
    'Session labels are taken as given in the input and are never inferred.',
    `Split windows use a ${SPLIT_WINDOW_SIZE}-trading-day median heuristic; volume is weak corroboration only and can never confirm a split.`,
    `Distribution multiplier matching uses a fixed ${DISTRIBUTION_MATCH_TOLERANCE_PCT}% relative tolerance.`,
    'Vendor basis declarations (price basis, volume basis, Adj Close semantics, and Dividends field semantics) are trusted as declared and are not independently verified.',
    'No external data is fetched; the audit uses only the supplied files.',
    'Raw input data is not modified; the report only describes the supplied rows.',
  ];
}

/**
 * Fix-4 K-04: whole-file unavailability is stated as its own fact —
 * the file identity, its rejection code, and that no usable rows
 * could be read — separately from ordinary per-row parse or
 * validation errors in usable files. A row-limit rejection also
 * states the K-07 counting cap.
 */
function errorFileLimitations(
  issues: readonly ValidationIssue[],
  unavailableFiles: Partial<Record<InputManifestEntry['role'], string>>,
  manifest: readonly InputManifestEntry[],
  notProvidedFiles: Partial<Record<InputManifestEntry['role'], true>> = {},
): string[] {
  const identityOf = (role: InputManifestEntry['role']): string => {
    const entry = manifest.find((candidate) => candidate.role === role);
    return entry !== undefined ? `${entry.role}:${entry.fileName}` : role;
  };
  const unavailableIdentities = new Set<string>();
  const unavailableCodes = new Set<string>();
  const limitations: string[] = [];
  // Fix-5 L-05: an optional file that was not provided at all is
  // its own fact, distinct from a provided-but-unavailable file
  // and from a usable file with no applicable records.
  for (const role of (Object.keys(notProvidedFiles) as InputManifestEntry['role'][])
    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
    if (notProvidedFiles[role] !== true) continue;
    limitations.push(role === 'actions'
      ? 'No actions file was provided; corporate action records could not be consulted, '
        + 'so split and distribution checks that depend on them cannot confirm records.'
      : role === 'intraday'
        ? 'No intraday file was provided; session checks could not be performed.'
        : `No ${role} file was provided; checks depending on it could not be performed.`);
  }
  for (const role of (Object.keys(unavailableFiles) as InputManifestEntry['role'][])
    .sort((a, b) => ROLE_ORDER[a] - ROLE_ORDER[b])) {
    const code = unavailableFiles[role]!;
    const identity = identityOf(role);
    unavailableIdentities.add(identity);
    unavailableCodes.add(code);
    limitations.push(
      `File ${identity} was unavailable (${code}); no usable rows could be read from it, `
      + 'so checks depending on it are indeterminate.'
      + (code === 'TOO_MANY_ROWS'
        ? ' The manifest rowCount is capped at the row limit plus one (limit '
          + 'rejection); the true encountered record count may be higher.'
        : ''),
    );
  }
  const files = new Set<string>();
  let unnamed = false;
  for (const issue of issues) {
    if (issue.severity !== 'ERROR') continue;
    if (issue.file !== undefined) {
      if (!unavailableIdentities.has(issue.file)) files.add(issue.file);
    } else if (!unavailableCodes.has(issue.code)) {
      unnamed = true;
    }
  }
  limitations.push(...[...files].sort(compareText).map((file) =>
    `File ${file} had parse or validation errors, so its parsing is incomplete; conclusions use only the rows that parsed successfully.`,
  ));
  if (unnamed) {
    limitations.push(
      'At least one input had parse or validation errors without a named file; conclusions use only the rows that parsed successfully.',
    );
  }
  return limitations;
}

function sortedManifest(manifest: readonly InputManifestEntry[]): InputManifestEntry[] {
  return [...manifest]
    .map((entry) => ({ ...entry }))
    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || compareText(a.fileName, b.fileName));
}

/**
 * Runs the full audit: split hypotheses and event checks, distribution
 * checks, session checks, and caller-supplied validation issues are
 * assembled into one four-state report (Book §6.5, §7.4). The summary is a
 * plain per-status count; no aggregate score is computed. Unknown bases and
 * missing evidence can only downgrade a conclusion, never upgrade one.
 */
export function runAudit(
  input: AuditInput,
  config: AuditConfig,
  issues: readonly ValidationIssue[],
  options: RunAuditOptions,
): AuditReport {
  const unavailableFiles = input.unavailableFiles ?? {};
  const notProvidedFiles = input.notProvidedFiles ?? {};
  const splitHypotheses = detectSplitHypotheses(
    input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
    unavailableFiles, notProvidedFiles,
  );
  const splitChecks = checkSplitEvents(
    input.prices, input.actions, config, input.droppedPrices ?? [], input.droppedActions ?? [],
    unavailableFiles,
  );
  const distributionChecks = checkDistributionEvents(
    input.prices, input.actions, config, input.droppedActions ?? [], input.droppedPrices ?? [],
    unavailableFiles,
  );
  const drafts: FindingDraft[] = [
    ...splitFindingDrafts(splitHypotheses, splitChecks),
    ...distributionFindingDrafts(distributionChecks),
    ...sessionFindingDrafts(
      checkSessions(
        input.prices, input.intraday, config, input.droppedIntraday ?? [],
        input.droppedPrices ?? [], unavailableFiles,
      ),
    ),
    ...validationFindingDrafts(issues, input),
  ];

  const findings: AuditFinding[] = [...drafts]
    .sort(compareDrafts)
    .map((draft, index) => ({ id: findingId(index), ...draft }));
  const limitations = [...staticLimitations(), ...errorFileLimitations(issues, unavailableFiles, input.manifest, notProvidedFiles)];
  if (splitHypotheses.some((check) => check.commonCurrencyBasisAssumed)
    || splitChecks.some((check) => check.commonCurrencyBasisAssumed)
    || distributionChecks.some((check) => check.commonCurrencyBasisAssumed)) {
    limitations.push(
      'Where no currency is declared for any of the compared amount or price rows, '
      + 'the audit assumes a common currency basis for those rows; amounts, ratios, and conclusions '
      + 'in findings that depend on that assumption rely on it.',
    );
  }

  return {
    schemaVersion: REPORT_SCHEMA_VERSION,
    appVersion: options.appVersion ?? APP_VERSION,
    createdAt: options.createdAt,
    inputManifest: sortedManifest(input.manifest),
    config: { ...config },
    summary: summarize(findings),
    findings,
    limitations,
    rawDataModified: false,
  };
}
