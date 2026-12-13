import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import {
  fixtureProfile,
  goToProfile,
  openApp,
  runAudit,
  screenshot,
  setProfile,
  uploadFixture,
  watchConsoleErrors,
} from '../e2e/helpers';

// Plan §6.4: during an audit there must be zero network requests beyond
// the local static assets of the preview server. Every request is
// recorded, and a route guard aborts (and counts) anything non-local, so
// even a request the recorder might miss cannot slip through silently.
test('privacy: full audit + exports make zero external requests', async ({ page }) => {
  const consoleErrors = watchConsoleErrors(page);
  const requests: string[] = [];
  let abortedExternal = 0;

  page.on('request', (request) => {
    requests.push(`${request.method()} ${request.url()}`);
  });
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1:4173/') || url.startsWith('blob:') || url.startsWith('data:')) {
      await route.continue();
    } else {
      abortedExternal += 1;
      await route.abort();
    }
  });

  await openApp(page);
  await uploadFixture(page, 'AA-07', ['prices', 'actions', 'intraday']);
  await goToProfile(page);
  await setProfile(page, fixtureProfile('AA-07'));
  await runAudit(page);

  // Exports are part of the audited surface: exercise all three downloads.
  for (const testId of ['export-json', 'export-html', 'export-csv']) {
    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId(testId).click();
    await downloadPromise;
  }
  await screenshot(page, 'T012-privacy-network.png');

  const external = requests.filter(
    (entry) => !entry.includes('http://127.0.0.1:4173/') && !entry.includes('blob:') && !entry.includes('data:'),
  );
  const logLines = [
    'T012 network request log (full audit: AA-07 import -> profile -> run -> JSON/HTML/CSV export)',
    `total requests recorded: ${requests.length}`,
    `external requests: ${external.length}`,
    `route-guard aborted external: ${abortedExternal}`,
    '',
    ...requests,
  ];
  writeFileSync(join(process.cwd(), 'evidence', 'test_logs', 'T012-network.txt'), `${logLines.join('\n')}\n`);

  expect(external, `external requests: ${external.join(' | ')}`).toEqual([]);
  expect(abortedExternal).toBe(0);
  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
});

// R-26: the exported standalone HTML report must be self-contained —
// opening it from disk (file://) makes zero network requests.
test('privacy: exported HTML opened via file:// makes zero network requests', async ({ page }) => {
  const consoleErrors = watchConsoleErrors(page);
  await openApp(page);
  await uploadFixture(page, 'AA-01', ['prices', 'actions']);
  await goToProfile(page);
  await setProfile(page, fixtureProfile('AA-01'));
  await runAudit(page);

  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('export-html').click();
  const download = await downloadPromise;
  const exportPath = join(process.cwd(), 'evidence', 'test_logs', 'T013-export-file-check.html');
  await download.saveAs(exportPath);

  const filePage = await page.context().newPage();
  const requests: string[] = [];
  filePage.on('request', (request) => requests.push(request.url()));
  await filePage.goto(`file://${exportPath}`, { waitUntil: 'load' });
  await expect(filePage.locator('body')).toContainText('ActionAudit');
  await filePage.waitForTimeout(1000);

  const networkRequests = requests.filter((url) => /^https?:/i.test(url));
  expect(networkRequests, `network requests from exported HTML: ${networkRequests.join(' | ')}`).toEqual([]);
  await filePage.close();
  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
});
