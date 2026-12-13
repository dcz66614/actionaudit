import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import {
  FIXTURES,
  fixtureProfile,
  goToProfile,
  openApp,
  runAudit,
  screenshot,
  setProfile,
  sha256File,
  uploadFixture,
  watchConsoleErrors,
} from './helpers';

// Plan §6.3 E2E: the eight main-path flows, driven through the real UI
// against the production build. Any console error or pageerror fails the
// test that produced it.
test.describe('ActionAudit main path (Plan §6.3)', () => {
  let consoleErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    consoleErrors = watchConsoleErrors(page);
    await openApp(page);
  });

  test.afterEach(() => {
    expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
  });

  test('flow 1: load AA-01 and see a CONSISTENT split finding', async ({ page }) => {
    await uploadFixture(page, 'AA-01', ['prices', 'actions']);
    await goToProfile(page);
    await setProfile(page, fixtureProfile('AA-01'));
    await runAudit(page);

    const splitConsistent = page.locator('[data-category="SPLIT"][data-status="CONSISTENT"]');
    await expect(splitConsistent.first()).toBeVisible();
    await screenshot(page, 'T012-01-aa01-split-consistent.png');
  });

  test('flow 2: import all three CSV kinds (AA-07) and see a SESSION finding', async ({ page }) => {
    await uploadFixture(page, 'AA-07', ['prices', 'actions', 'intraday']);
    await goToProfile(page);
    await setProfile(page, fixtureProfile('AA-07'));
    await runAudit(page);

    const session = page.locator('[data-category="SESSION"]');
    await expect(session.first()).toBeVisible();
    // AA-07 derivation: daily matches regular-only but not all-session.
    await expect(page.locator('[data-category="SESSION"][data-status="SUSPECTED_ANOMALY"]').first()).toBeVisible();
    await screenshot(page, 'T012-02-aa07-three-csv-session.png');
  });

  test('flow 3: change the declared profile (AA-05) and the conclusion changes', async ({ page }) => {
    await uploadFixture(page, 'AA-05', ['prices', 'actions']);
    await goToProfile(page);
    // Fixture profile: dividends semantics UNKNOWN -> INDETERMINATE.
    await setProfile(page, fixtureProfile('AA-05'));
    await runAudit(page);
    await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]').first()).toBeVisible();
    await screenshot(page, 'T012-03a-aa05-unknown-indeterminate.png');

    await page.getByRole('button', { name: 'Re-run with a different profile' }).click();
    await expect(page.getByTestId('run-audit')).toBeVisible();
    await setProfile(page, { ...fixtureProfile('AA-05'), dividendsFieldSemantics: 'ORDINARY_ONLY' });
    await runAudit(page);
    await expect(page.locator('[data-category="DISTRIBUTION"][data-status="CONSISTENT"]').first()).toBeVisible();
    await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]')).toHaveCount(0);
    await screenshot(page, 'T012-03b-aa05-ordinary-consistent.png');
  });

  test('flow 4: running the audit shows progress, then results replace it', async ({ page }) => {
    // A 20,000-row synthetic prices file keeps the Worker busy long enough
    // for the running stage to be stably observable (with a 6-row fixture
    // the progress UI can flash past between polls). The assertion polls
    // for the progress stage text, then requires results with the progress
    // element gone.
    const lines = ['symbol,date,open,high,low,close,adj_close,volume,currency'];
    const start = Date.UTC(2000, 0, 3);
    for (let i = 0; i < 20_000; i += 1) {
      const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
      lines.push(`FLOW4,${date},100,101,99,100,100,1000000,USD`);
    }
    await page.getByTestId('file-prices').setInputFiles({
      name: 'flow4-prices.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(`${lines.join('\n')}\n`),
    });
    await expect(page.getByTestId('continue-profile')).toBeEnabled();
    await goToProfile(page);

    await page.getByTestId('run-audit').click();
    await expect
      .poll(async () => page.getByTestId('progress-stage').textContent().catch(() => null), { timeout: 15_000 })
      .toMatch(/— \d+%/);
    await screenshot(page, 'T012-04a-progress.png');
    await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('progress-stage')).toHaveCount(0);
    await screenshot(page, 'T012-04b-progress-done.png');
  });

  test('flow 5: clicking a finding shows supporting and counter evidence with file:row', async ({ page }) => {
    await uploadFixture(page, 'AA-01', ['prices', 'actions']);
    await goToProfile(page);
    await setProfile(page, fixtureProfile('AA-01'));
    await runAudit(page);

    await page.locator('[data-category="SPLIT"]').first().click();
    const inspector = page.getByTestId('evidence-inspector');
    await expect(inspector).toBeVisible();
    const text = await inspector.innerText();
    expect(text).toContain('Supporting evidence');
    expect(text).toContain('Counter-evidence');
    expect(text).toMatch(/(prices|actions)\.csv:\d+/);
    await screenshot(page, 'T012-05-evidence-inspector.png');
  });

  test('flow 6: export JSON/HTML/CSV with schema, hash, and exact CSV header', async ({ page }) => {
    const pricesPath = join(FIXTURES, 'AA-01', 'prices.csv');
    const hashBefore = sha256File(pricesPath);

    await uploadFixture(page, 'AA-01', ['prices', 'actions']);
    await goToProfile(page);
    await setProfile(page, fixtureProfile('AA-01'));
    await runAudit(page);
    await expect(page.getByTestId('export-panel')).toBeVisible();

    const jsonDownloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-json').click();
    const jsonDownload = await jsonDownloadPromise;
    const jsonPath = await jsonDownload.path();
    const report = JSON.parse(readFileSync(jsonPath!, 'utf8')) as {
      schema_version: string;
      raw_data_modified: boolean;
      input_manifest: { role: string; sha256: string }[];
    };
    expect(report.schema_version).toBe('actionaudit.report/v1');
    expect(report.raw_data_modified).toBe(false);
    const pricesEntry = report.input_manifest.find((entry) => entry.role === 'prices');
    expect(pricesEntry?.sha256).toBe(hashBefore);

    const htmlDownloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-html').click();
    const htmlDownload = await htmlDownloadPromise;
    const html = readFileSync((await htmlDownload.path())!, 'utf8');
    expect(html).toMatch(/[0-9a-f]{64}/);
    expect(html).toContain(hashBefore);
    expect(html.toLowerCase()).not.toContain('<script');

    const csvDownloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-csv').click();
    const csvDownload = await csvDownloadPromise;
    const csv = readFileSync((await csvDownload.path())!, 'utf8');
    expect(csv.split('\r\n')[0]).toBe(
      'id,category,code,status,severity,symbol,event_date,hypothesis,supporting_evidence,counter_evidence,alternatives,missing_evidence',
    );

    // Input immutability: the uploaded fixture bytes are untouched.
    expect(sha256File(pricesPath)).toBe(hashBefore);
    await screenshot(page, 'T012-06-exports.png');
  });

  test('flow 7: re-runs show the latest run only (stale requestId never wins)', async ({ page }) => {
    await uploadFixture(page, 'AA-05', ['prices', 'actions']);
    await goToProfile(page);
    await setProfile(page, fixtureProfile('AA-05'));
    await runAudit(page);
    await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]').first()).toBeVisible();

    // Second run under a different profile: the displayed conclusion must
    // be the second run's, not the first.
    await page.getByRole('button', { name: 'Re-run with a different profile' }).click();
    await setProfile(page, { ...fixtureProfile('AA-05'), dividendsFieldSemantics: 'ORDINARY_ONLY' });
    await runAudit(page);
    await expect(page.locator('[data-category="DISTRIBUTION"][data-status="CONSISTENT"]').first()).toBeVisible();
    await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]')).toHaveCount(0);

    // Race case: double-click Run so two AUDIT requests race; the final
    // display must be the last request's result (CONSISTENT profile kept),
    // with no error and no stale INDETERMINATE resurfacing.
    await page.getByRole('button', { name: 'Re-run with a different profile' }).click();
    await expect(page.getByTestId('run-audit')).toBeVisible();
    await page.getByTestId('run-audit').dblclick();
    await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('[data-category="DISTRIBUTION"][data-status="CONSISTENT"]').first()).toBeVisible();
    await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]')).toHaveCount(0);
    await expect(page.getByTestId('error-box')).toHaveCount(0);
    await screenshot(page, 'T012-07-rerun-latest-wins.png');
  });

  test('flow 8: unknown session label shows INDETERMINATE (AA-08)', async ({ page }) => {
    await uploadFixture(page, 'AA-08', ['prices', 'actions', 'intraday']);
    await goToProfile(page);
    await setProfile(page, fixtureProfile('AA-08'));
    await runAudit(page);

    await expect(page.locator('[data-category="SESSION"][data-status="INDETERMINATE"]').first()).toBeVisible();
    await expect(page.locator('[data-category="SESSION"][data-status="CONSISTENT"]')).toHaveCount(0);
    await screenshot(page, 'T012-08-aa08-session-indeterminate.png');
  });

  // R-20: Run allocates its generation synchronously; cancelling during
  // the file-read phase must prevent the cancelled run from ever
  // posting, and the next run's configuration is the one displayed.
  test('flow 9: cancel during read, re-run with another profile — last run wins', async ({ page }) => {
    await page.getByTestId('file-prices').setInputFiles({
      name: 'race-prices.csv', mimeType: 'text/csv', buffer: Buffer.from(largePricesCsv()),
    });
    await page.getByTestId('file-actions').setInputFiles(join(FIXTURES, 'AA-05', 'actions.csv'));
    await expect(page.getByTestId('continue-profile')).toBeEnabled();
    await goToProfile(page);
    await setProfile(page, fixtureProfile('AA-05')); // UNKNOWN semantics -> INDETERMINATE

    await page.getByTestId('run-audit').click();
    // The running stage (and its Cancel button) appears synchronously.
    await page.getByTestId('cancel-audit').click();
    await expect(page.getByTestId('run-audit')).toBeVisible();
    await page.waitForTimeout(1500);
    await expect(page.getByTestId('timeline-chart')).toHaveCount(0);

    await setProfile(page, { ...fixtureProfile('AA-05'), dividendsFieldSemantics: 'ORDINARY_ONLY' });
    await runAudit(page, 60_000);
    await expect(page.locator('[data-category="DISTRIBUTION"][data-status="CONSISTENT"]').first()).toBeVisible();
    await expect(page.locator('[data-category="DISTRIBUTION"][data-status="INDETERMINATE"]')).toHaveCount(0);
    await expect(page.getByTestId('error-box')).toHaveCount(0);
    await screenshot(page, 'T013-09-cancel-rerun-last-wins.png');
  });

  // R-21: selecting a large prices file and then a small actions file
  // back-to-back must keep both slots (functional slot updates), and
  // the final manifest must contain both files.
  test('flow 10: import race — large then small file, manifest keeps both', async ({ page }) => {
    await page.getByTestId('file-prices').setInputFiles({
      name: 'race-prices.csv', mimeType: 'text/csv', buffer: Buffer.from(largePricesCsv()),
    });
    // No wait for the prices slot to render: the actions selection races it.
    await page.getByTestId('file-actions').setInputFiles(join(FIXTURES, 'AA-05', 'actions.csv'));

    await expect(page.getByTestId('slot-prices')).toContainText('race-prices.csv');
    await expect(page.getByTestId('slot-actions')).toContainText('actions.csv');
    await expect(page.getByTestId('continue-profile')).toBeEnabled();

    await goToProfile(page);
    await setProfile(page, fixtureProfile('AA-05'));
    await runAudit(page, 60_000);
    await expect(page.getByText('race-prices.csv').first()).toBeVisible();
    await expect(page.getByText('actions.csv').first()).toBeVisible();
    await screenshot(page, 'T013-10-import-race-manifest.png');
  });

  // Fix-2 N-10: the demo loader shares the per-role load generation
  // with manual selection. With demo reads artificially delayed, a
  // manual prices pick made after clicking Load demo must win the
  // prices slot (and the demo actions slot still lands); a later
  // demo click then wins prices back.
  test('flow 11: demo load and manual pick share the load generation — last selection wins', async ({ page }) => {
    await page.evaluate(() => {
      const proto = File.prototype as unknown as { text: () => Promise<string> };
      const original = proto.text;
      proto.text = async function (this: File) {
        if (this.name.startsWith('demo-')) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
        return original.call(this);
      };
    });

    await page.getByTestId('load-demo').click();
    await page.getByTestId('file-prices').setInputFiles({
      name: 'manual-prices.csv',
      mimeType: 'text/csv',
      buffer: readFileSync(join(FIXTURES, 'AA-01', 'prices.csv')),
    });

    await expect(page.getByTestId('slot-prices')).toContainText('manual-prices.csv');
    // The delayed demo read finishes now; it must not clobber prices.
    await page.waitForTimeout(2000);
    await expect(page.getByTestId('slot-prices')).toContainText('manual-prices.csv');
    await expect(page.getByTestId('slot-actions')).toContainText('demo-aa05-actions.csv');
    await expect(page.getByTestId('continue-profile')).toBeEnabled();

    // A fresh demo click is the last selection and wins prices back.
    await page.getByTestId('load-demo').click();
    await expect(page.getByTestId('slot-prices')).toContainText('demo-aa05-prices.csv', { timeout: 10_000 });
    await expect(page.getByTestId('continue-profile')).toBeEnabled();
    await screenshot(page, 'FIX2-11-demo-race.png');
  });

  // Fix-2 N-12: with more findings than one rendered page, the count
  // text states rendered vs matching counts exactly.
  test('flow 12: findings count matches the rendered rows beyond one page', async ({ page }) => {
    const days: string[] = [];
    const start = Date.UTC(2026, 0, 1);
    for (let i = 0; i < 251; i += 1) {
      days.push(new Date(start + i * 86_400_000).toISOString().slice(0, 10));
    }
    const pricesCsv = [
      'symbol,date,open,high,low,close,adj_close,volume',
      ...days.map((date) => `X,${date},100,100,100,100,100,1`),
    ].join('\n');
    const intradayCsv = [
      'symbol,session_date,timestamp,session,open,high,low,close,volume',
      ...days.map((date) => `X,${date},${date}T10:00:00Z,regular,100,100,100,100,1`),
    ].join('\n');
    await page.getByTestId('file-prices').setInputFiles({
      name: 'many-prices.csv', mimeType: 'text/csv', buffer: Buffer.from(pricesCsv),
    });
    await page.getByTestId('file-intraday').setInputFiles({
      name: 'many-intraday.csv', mimeType: 'text/csv', buffer: Buffer.from(intradayCsv),
    });
    await expect(page.getByTestId('continue-profile')).toBeEnabled();
    await goToProfile(page);
    await setProfile(page, fixtureProfile('AA-07'));
    await runAudit(page, 60_000);

    await expect(page.getByTestId('findings-count'))
      .toHaveText('Showing 250 of 251 matching findings (251 total)');
    await expect(page.locator('[data-testid^="finding-row-"]')).toHaveCount(250);
    await page.getByTestId('show-all-findings').click();
    await expect(page.getByTestId('findings-count'))
      .toHaveText('Showing 251 of 251 matching findings (251 total)');
    await expect(page.locator('[data-testid^="finding-row-"]')).toHaveCount(251);
    await screenshot(page, 'FIX2-12-findings-count.png');
  });
});

/**
 * ~9,600 flat filler rows followed by the AA-05 price rows, so file
 * reads take long enough to race while the audit still produces the
 * AA-05 distribution finding.
 */
function largePricesCsv(): string {
  const lines = ['symbol,date,open,high,low,close,adj_close,volume,currency'];
  const start = Date.UTC(2000, 0, 3);
  for (let i = 0; i < 9600; i += 1) {
    const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
    lines.push(`SYNTH,${date},99.5,101,98.5,100,100,1000000,USD`);
  }
  lines.push('SYNTH,2026-06-11,99.5,101,98.5,100,95.8,1000000,USD');
  lines.push('SYNTH,2026-06-12,99.5,101,98.5,100,95.8,1000000,USD');
  lines.push('SYNTH,2026-06-15,99.5,101,98.5,100,100,1000000,USD');
  lines.push('SYNTH,2026-06-16,99.5,101,98.5,100,100,1000000,USD');
  return lines.join('\n');
}
