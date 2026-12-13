// T010 screenshot evidence: drives the built app through the main path
// (import demo -> profile -> run -> results -> finding detail) with
// Playwright and fails if the page logs any console error.
//
// Robustness notes (01:52 hang post-mortem): the preview server is spawned
// directly (no npx wrapper) in its own process group and the whole group is
// killed in finally; a global watchdog force-exits the script so it can
// never hang waiting on a child stdio pipe; every wait carries a timeout.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const PORT = 4173;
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
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(20000);
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`));

  await page.goto(BASE, { waitUntil: 'load', timeout: 30000 });
  await page.getByTestId('load-demo').waitFor({ state: 'visible', ...WAIT });
  await page.screenshot({ path: `${OUT_DIR}/T010-01-import.png`, fullPage: true });
  console.log('saved T010-01-import.png');

  await page.getByTestId('load-demo').click();
  await page.getByTestId('mapping-prices-close').waitFor({ state: 'visible', ...WAIT });
  await page.getByTestId('continue-profile').click();
  await page.getByTestId('adj-close-semantics').selectOption('TOTAL_RETURN_ADJUSTED');
  await page.getByTestId('dividends-semantics').selectOption('INCLUDES_CAPITAL_GAINS');
  await page.getByTestId('price-basis').selectOption('UNADJUSTED');
  await page.getByTestId('volume-basis').selectOption('UNADJUSTED');
  await page.screenshot({ path: `${OUT_DIR}/T010-02-profile.png`, fullPage: true });
  console.log('saved T010-02-profile.png');

  await page.getByTestId('run-audit').click();
  await page.getByTestId('timeline-chart').waitFor({ state: 'visible', timeout: 30000 });
  await page.screenshot({ path: `${OUT_DIR}/T010-03-results.png`, fullPage: true });
  console.log('saved T010-03-results.png');

  // Select the DISTRIBUTION finding and prove the detail panel rendered its
  // evidence before screenshotting the panel itself (a fullPage shot after
  // scrollIntoViewIfNeeded would be byte-identical to the results shot).
  const distributionRow = page.locator('[data-category="DISTRIBUTION"]').first();
  await distributionRow.waitFor({ state: 'visible', ...WAIT });
  await distributionRow.click();
  const detail = page.getByTestId('finding-detail');
  await detail.waitFor({ state: 'visible', ...WAIT });
  const detailText = await detail.innerText({ timeout: 10000 });
  if (!detailText.includes('Supporting evidence') || !detailText.includes('Counter-evidence')) {
    throw new Error('finding detail did not render supporting/counter evidence');
  }
  const rowClass = await distributionRow.getAttribute('class');
  if (!rowClass?.includes('finding-selected')) {
    throw new Error('DISTRIBUTION row was not marked selected after click');
  }
  await detail.scrollIntoViewIfNeeded({ timeout: 10000 });
  await detail.screenshot({ path: `${OUT_DIR}/T010-04-finding-detail.png` });
  console.log('saved T010-04-finding-detail.png');

  await page.getByTestId('timeline-chart').scrollIntoViewIfNeeded({ timeout: 10000 });
  await page.screenshot({ path: `${OUT_DIR}/T010-05-timeline.png` });
  console.log('saved T010-05-timeline.png');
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
