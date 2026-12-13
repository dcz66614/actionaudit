// T011 screenshot evidence: drives the built app through the main path
// (import demo -> profile -> run -> results) and captures the Evidence
// Inspector detail, the Export panel (including a real HTML download),
// and the Timeline with its event-date x-axis label. Fails if the page
// logs any console error.
//
// Robustness notes (same pattern as t010): the preview server is spawned
// directly (no npx wrapper) in its own process group and the whole group
// is killed in finally; a global watchdog force-exits the script so it
// can never hang waiting on a child stdio pipe; every wait carries a
// timeout.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const PORT = 4174;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT_DIR = 'evidence/screenshots';
const WAIT = { timeout: 20000 };

const watchdog = setTimeout(() => {
  console.error('watchdog: screenshot script exceeded 150s, force-exiting');
  process.exit(2);
}, 150000);
watchdog.unref();

async function waitForServer(url, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
      if (response.ok) return;
    } catch {
      // preview server not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw new Error(`preview server did not come up at ${url}`);
}

const preview = spawn(
  'node_modules/.bin/vite',
  ['preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'],
  { stdio: ['ignore', 'pipe', 'pipe'], detached: true },
);
let previewLog = '';
preview.stdout.on('data', (chunk) => { previewLog += chunk; });
preview.stderr.on('data', (chunk) => { previewLog += chunk; });
preview.unref();

function stopPreview() {
  try {
    process.kill(-preview.pid, 'SIGTERM');
  } catch {
    try { preview.kill('SIGTERM'); } catch { /* already gone */ }
  }
}

const consoleErrors = [];
let browser;
let failure;
try {
  await waitForServer(BASE);
  mkdirSync(OUT_DIR, { recursive: true });
  browser = await chromium.launch({ timeout: 30000 });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`));

  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await page.getByTestId('load-demo').waitFor({ state: 'visible', ...WAIT });
  await page.getByTestId('load-demo').click();
  await page.getByTestId('mapping-prices-close').waitFor({ state: 'visible', ...WAIT });
  await page.getByTestId('continue-profile').click();
  await page.getByTestId('adj-close-semantics').selectOption('TOTAL_RETURN_ADJUSTED');
  await page.getByTestId('dividends-semantics').selectOption('INCLUDES_CAPITAL_GAINS');
  await page.getByTestId('price-basis').selectOption('UNADJUSTED');
  await page.getByTestId('volume-basis').selectOption('UNADJUSTED');
  await page.getByTestId('run-audit').click();
  await page.getByTestId('timeline-chart').waitFor({ state: 'visible', timeout: 30000 });

  // Evidence Inspector: select the DISTRIBUTION finding and prove all four
  // evidence classes rendered before screenshotting the panel.
  const distributionRow = page.locator('[data-category="DISTRIBUTION"]').first();
  await distributionRow.waitFor({ state: 'visible', ...WAIT });
  await distributionRow.click();
  const inspector = page.getByTestId('evidence-inspector');
  await inspector.waitFor({ state: 'visible', ...WAIT });
  const inspectorText = await inspector.innerText({ timeout: 10000 });
  for (const heading of [
    'Supporting evidence', 'Counter-evidence', 'Alternative explanations', 'Missing evidence',
  ]) {
    if (!inspectorText.includes(heading)) {
      throw new Error(`evidence inspector did not render "${heading}"`);
    }
  }
  if (!inspectorText.includes('demo-aa05-prices.csv:') && !inspectorText.includes('demo-aa05-actions.csv:')) {
    throw new Error('evidence inspector did not render file:row source references');
  }
  await inspector.scrollIntoViewIfNeeded({ timeout: 10000 });
  await inspector.screenshot({ path: `${OUT_DIR}/T011-01-inspector.png` });
  console.log('saved T011-01-inspector.png');

  // Export panel: prove the three download buttons render, then take a
  // real HTML download and check its suggested file name.
  const exportPanel = page.getByTestId('export-panel');
  await exportPanel.waitFor({ state: 'visible', ...WAIT });
  for (const testId of ['export-json', 'export-html', 'export-csv']) {
    await page.getByTestId(testId).waitFor({ state: 'visible', ...WAIT });
  }
  await exportPanel.scrollIntoViewIfNeeded({ timeout: 10000 });
  await exportPanel.screenshot({ path: `${OUT_DIR}/T011-02-export.png` });
  console.log('saved T011-02-export.png');

  const downloadPromise = page.waitForEvent('download', { timeout: 15000 });
  await page.getByTestId('export-html').click();
  const download = await downloadPromise;
  const suggested = download.suggestedFilename();
  if (!/^actionaudit-report-\d{4}-\d{2}-\d{2}\.html$/.test(suggested)) {
    throw new Error(`unexpected HTML download file name: ${suggested}`);
  }
  console.log(`html download verified: ${suggested}`);

  // Timeline: the 2026-06-15 event date must appear as an x-axis tick label
  // (T010 P3 observation), and the chart is screenshotted for visual proof.
  const eventTick = page.locator('[data-x-tick="2026-06-15"]');
  await eventTick.waitFor({ state: 'attached', ...WAIT });
  const tickText = await eventTick.textContent({ timeout: 10000 });
  if (tickText?.trim() !== '2026-06-15') {
    throw new Error(`event-date x tick label mismatch: ${tickText}`);
  }
  await page.getByTestId('timeline-chart').scrollIntoViewIfNeeded({ timeout: 10000 });
  await page.screenshot({ path: `${OUT_DIR}/T011-03-timeline.png` });
  console.log('saved T011-03-timeline.png (event-date tick 2026-06-15 present)');
} catch (error) {
  failure = error;
} finally {
  if (browser) {
    try { await browser.close(); } catch { /* browser already gone */ }
  }
  stopPreview();
}

if (failure) {
  console.error('screenshot script failed:', failure instanceof Error ? failure.message : failure);
  console.error('preview log tail:', previewLog.trim().split('\n').slice(-5).join(' | '));
  process.exit(1);
}
if (consoleErrors.length > 0) {
  console.error(`console errors (${consoleErrors.length}):`);
  for (const error of consoleErrors) console.error(`  ${error}`);
  process.exit(1);
}
console.log('console errors: 0');
process.exit(0);
