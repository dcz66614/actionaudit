// Single dedicated audit worker (Book §4.1 step 5, Plan T010).
//
// handleAuditRequest holds the testable pipeline; the self.onmessage wiring
// at the bottom only exists inside a real worker scope. Parsing happens
// here (not on the main thread) so the report manifest hashes the untouched
// source bytes and Decimal/bigint values never cross structured-clone.
import { runAudit } from '../core/audit';
import { decimalToString } from '../core/decimal';
import type {
  AuditInput,
  CorporateAction,
  DroppedRow,
  FileParseResult,
  IntradayBar,
  PriceRow,
  ValidationIssue,
} from '../core/types';
import { validateActions, validateIntradayRows, validatePriceRows } from '../core/validate';
import { parseActionsBytes, parseIntradayBytes, parsePricesBytes } from '../io/csv';
import { buildManifestEntry } from '../io/export';
import {
  isWorkerRequest,
  type TimelineSeries,
  type WorkerFilePayload,
  type WorkerRequest,
  type WorkerResponse,
} from './protocol';

type Post = (response: WorkerResponse) => void;

// requestIds cancelled via a CANCEL message; checked between stages.
const cancelledRequestIds = new Set<string>();

function postCancelled(requestId: string, post: Post): void {
  cancelledRequestIds.delete(requestId);
  post({ type: 'ERROR', requestId, code: 'CANCELLED', message: 'The audit was cancelled.' });
}

function findFile(files: readonly WorkerFilePayload[], role: WorkerFilePayload['role']): WorkerFilePayload | undefined {
  return files.find((file) => file.role === role);
}

/**
 * Rows that validation removed from the parsed set, as DroppedRow entries
 * (R-04/R-05): the audit checks must see that these rows existed, with the
 * validation code that removed them.
 */
function validationDropped<T extends { sourceFile: string; sourceRow: number; symbol: string }>(
  role: DroppedRow['role'],
  parsed: readonly T[],
  validated: { rows: T[]; issues: ValidationIssue[] },
  identity: (row: T) => Partial<DroppedRow>,
): DroppedRow[] {
  const kept = new Set(validated.rows.map((row) => row.sourceRow));
  const dropped: DroppedRow[] = [];
  for (const row of parsed) {
    if (kept.has(row.sourceRow)) continue;
    const issue = validated.issues.find(
      (entry) => entry.row === row.sourceRow && entry.severity === 'ERROR',
    ) ?? validated.issues.find((entry) => entry.row === row.sourceRow);
    dropped.push({
      role,
      file: row.sourceFile,
      row: row.sourceRow,
      code: issue?.code ?? 'VALIDATION_DROPPED',
      symbol: row.symbol,
      // A validation-dropped row parsed cleanly, so its attribution
      // fields are reliable by construction (fix-3 contract).
      reliableSymbol: true,
      reliableDate: true,
      reliableActionType: role === 'actions',
      ...identity(row),
    });
  }
  return dropped;
}

function buildTimeline(prices: readonly PriceRow[]): TimelineSeries[] {
  const bySymbol = new Map<string, PriceRow[]>();
  for (const row of prices) {
    const rows = bySymbol.get(row.symbol);
    if (rows) rows.push(row);
    else bySymbol.set(row.symbol, [row]);
  }
  return [...bySymbol.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a === b ? 0 : 1))
    .map(([symbol, rows]) => {
      const sorted = [...rows].sort((a, b) => (a.date < b.date ? -1 : a.date === b.date ? 0 : 1));
      return {
        symbol,
        points: sorted.map((row) => ({
          date: row.date,
          close: decimalToString(row.close),
          ...(row.adjClose !== undefined ? { adjClose: decimalToString(row.adjClose) } : {}),
        })),
        volumes: sorted.map((row) => ({ date: row.date, volume: row.volume.toString() })),
      };
    });
}

async function runAuditPipeline(
  request: Extract<WorkerRequest, { type: 'AUDIT' }>,
  post: Post,
): Promise<void> {
  const { requestId, files, mappings, defaultSymbol, config } = request;
  const progress = (percent: number, stage: string) => post({ type: 'PROGRESS', requestId, percent, stage });
  const isCancelled = () => cancelledRequestIds.has(requestId);

  if (isCancelled()) return postCancelled(requestId, post);

  const pricesFile = findFile(files, 'prices');
  if (!pricesFile) {
    post({
      type: 'ERROR',
      requestId,
      code: 'MISSING_PRICES',
      message: 'A daily prices CSV is required before an audit can run.',
    });
    return;
  }

  // Fix-2 N-05 (superseding R-11's collision-only scheme): a file's
  // identity is always `${role}:${fileName}`. Roles are unique per
  // audit, so identities are unique by construction — including when a
  // literal file name itself looks like a disambiguated identity
  // (e.g. an intraday file literally named `prices:data.csv`). The
  // identity is the parser sourceFile and therefore every RowRef.file;
  // the manifest keeps the original fileName next to its role, and the
  // identity is recovered as `${role}:${fileName}`.
  const identityOf = (file: WorkerFilePayload): string => `${file.role}:${file.fileName}`;

  progress(10, 'Parsing prices');
  const pricesParsed: FileParseResult<PriceRow> = parsePricesBytes(
    new Uint8Array(pricesFile.bytes), identityOf(pricesFile),
    { mapping: mappings?.prices, defaultSymbol },
  );
  if (isCancelled()) return postCancelled(requestId, post);

  progress(25, 'Parsing corporate actions');
  const actionsFile = findFile(files, 'actions');
  const actionsParsed: FileParseResult<CorporateAction> = actionsFile
    ? parseActionsBytes(new Uint8Array(actionsFile.bytes), identityOf(actionsFile), {
        mapping: mappings?.actions, defaultSymbol,
      })
    : { role: 'actions', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
  if (isCancelled()) return postCancelled(requestId, post);

  progress(40, 'Parsing intraday bars');
  const intradayFile = findFile(files, 'intraday');
  const intradayParsed: FileParseResult<IntradayBar> = intradayFile
    ? parseIntradayBytes(new Uint8Array(intradayFile.bytes), identityOf(intradayFile), {
        mapping: mappings?.intraday, defaultSymbol,
      })
    : { role: 'intraday', fileName: '', rows: [], issues: [], header: [], dataRowCount: 0, droppedRows: [] };
  if (isCancelled()) return postCancelled(requestId, post);

  progress(55, 'Validating inputs');
  const pricesValidated = validatePriceRows(pricesParsed.rows);
  const actionsValidated = validateActions(actionsParsed.rows);
  const intradayValidated = validateIntradayRows(intradayParsed.rows);
  // Fix-4 K-04: validation whole-file limit issues carry no file
  // identity of their own; stamp the identity of the file they
  // rejected so limitations and finding anchors name the right file
  // instead of degrading to an unnamed input.
  const stampLimitFile = (
    validated: { issues: ValidationIssue[] }, file: WorkerFilePayload | undefined,
  ): void => {
    if (file === undefined) return;
    for (const issue of validated.issues) {
      if (issue.file === undefined
        && (issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS')) {
        issue.file = identityOf(file);
      }
    }
  };
  stampLimitFile(pricesValidated, pricesFile);
  stampLimitFile(actionsValidated, actionsFile);
  stampLimitFile(intradayValidated, intradayFile);
  const issues: ValidationIssue[] = [
    ...pricesParsed.issues, ...pricesValidated.issues,
    ...actionsParsed.issues, ...actionsValidated.issues,
    ...intradayParsed.issues, ...intradayValidated.issues,
  ];
  if (isCancelled()) return postCancelled(requestId, post);

  progress(70, 'Building input manifest');
  // Manifest entries keep the original file name; (role, fileName) is
  // the mapping key that recovers the RowRef identity (fix-2 N-05).
  const manifest = [
    await buildManifestEntry('prices', pricesFile.fileName, new Uint8Array(pricesFile.bytes), pricesParsed.dataRowCount),
  ];
  if (actionsFile) {
    manifest.push(await buildManifestEntry('actions', actionsFile.fileName, new Uint8Array(actionsFile.bytes), actionsParsed.dataRowCount));
  }
  if (intradayFile) {
    manifest.push(await buildManifestEntry('intraday', intradayFile.fileName, new Uint8Array(intradayFile.bytes), intradayParsed.dataRowCount));
  }
  if (isCancelled()) return postCancelled(requestId, post);

  progress(85, 'Running audit');
  // Fix-3 M-04: a provided file rejected as a whole (parse-level
  // unavailableCode, or a validation whole-file limit that emptied a
  // non-empty parse) is unavailable input, not evidence that records
  // do not exist; the checks state this instead of asserting absence.
  const unavailableCodeOf = <T,>(
    parsed: FileParseResult<T>,
    validated: { rows: T[]; issues: ValidationIssue[] },
  ): string | undefined => {
    if (parsed.unavailableCode !== undefined) return parsed.unavailableCode;
    if (validated.rows.length === 0 && parsed.rows.length > 0) {
      return validated.issues.find(
        (issue) => issue.code === 'TOO_MANY_ROWS' || issue.code === 'TOO_MANY_SYMBOLS',
      )?.code;
    }
    return undefined;
  };
  const unavailableFiles: AuditInput['unavailableFiles'] = {};
  const pricesUnavailable = unavailableCodeOf(pricesParsed, pricesValidated);
  if (pricesUnavailable !== undefined) unavailableFiles.prices = pricesUnavailable;
  if (actionsFile) {
    const code = unavailableCodeOf(actionsParsed, actionsValidated);
    if (code !== undefined) unavailableFiles.actions = code;
  }
  if (intradayFile) {
    const code = unavailableCodeOf(intradayParsed, intradayValidated);
    if (code !== undefined) unavailableFiles.intraday = code;
  }
  // Fix-5 L-05: "not provided" is a distinct fact from "provided
  // but unavailable" and from a usable empty file; the core states
  // it as its own evidence tier instead of asserting absence.
  const notProvidedFiles: AuditInput['notProvidedFiles'] = {};
  if (!actionsFile) notProvidedFiles.actions = true;
  if (!intradayFile) notProvidedFiles.intraday = true;
  const input: AuditInput = {
    prices: pricesValidated.rows,
    actions: actionsValidated.rows,
    intraday: intradayValidated.rows,
    manifest,
    droppedIntraday: [
      ...intradayParsed.droppedRows,
      ...validationDropped('intraday', intradayParsed.rows, intradayValidated, (row) => ({
        sessionDate: row.sessionDate,
      })),
    ],
    droppedActions: [
      ...actionsParsed.droppedRows,
      ...validationDropped('actions', actionsParsed.rows, actionsValidated, (row) => ({
        exDate: row.exDate,
        actionType: row.actionType,
      })),
    ],
    // Fix-2 N-15: dropped price rows reach the split/distribution checks
    // whose windows or intervals cover their dates.
    droppedPrices: [
      ...pricesParsed.droppedRows,
      ...validationDropped('prices', pricesParsed.rows, pricesValidated, (row) => ({
        date: row.date,
      })),
    ],
    unavailableFiles,
    notProvidedFiles,
  };
  // The worker owns the wall clock; the core stays clock-free (RunAuditOptions).
  const report = runAudit(input, config, issues, { createdAt: new Date().toISOString() });
  if (isCancelled()) return postCancelled(requestId, post);

  progress(95, 'Preparing timeline');
  const timeline = buildTimeline(pricesValidated.rows);
  cancelledRequestIds.delete(requestId);
  post({ type: 'RESULT', requestId, report, timeline });
}

/**
 * Handles one worker request. CANCEL records the cancellation and posts
 * nothing; the matching AUDIT (in flight or later) observes the flag at the
 * next stage boundary and posts ERROR CANCELLED. Any unexpected failure is
 * reported as ERROR AUDIT_FAILED instead of escaping to the worker global.
 */
export async function handleAuditRequest(request: WorkerRequest, post: Post): Promise<void> {
  if (request.type === 'CANCEL') {
    cancelledRequestIds.add(request.requestId);
    return;
  }
  try {
    await runAuditPipeline(request, post);
  } catch (error) {
    cancelledRequestIds.delete(request.requestId);
    post({
      type: 'ERROR',
      requestId: request.requestId,
      code: 'AUDIT_FAILED',
      message: error instanceof Error ? error.message : 'The audit failed unexpectedly.',
    });
  }
}

// Real-worker wiring only: in Vitest (node) `self` is undefined or lacks the
// worker message surface, so importing this module stays side-effect free.
if (typeof self !== 'undefined' && typeof (self as { postMessage?: unknown }).postMessage === 'function'
  && typeof (self as { addEventListener?: unknown }).addEventListener === 'function') {
  const scope = self as unknown as {
    postMessage: (message: WorkerResponse) => void;
    addEventListener: (type: 'message', listener: (event: MessageEvent<unknown>) => void) => void;
  };
  scope.addEventListener('message', (event) => {
    if (!isWorkerRequest(event.data)) {
      const requestId = (event.data as { requestId?: unknown } | null)?.requestId;
      if (typeof requestId === 'string') {
        scope.postMessage({
          type: 'ERROR',
          requestId,
          code: 'INVALID_REQUEST',
          message: 'The worker received a malformed audit request.',
        });
      }
      return;
    }
    void handleAuditRequest(event.data, (response) => scope.postMessage(response));
  });
}
