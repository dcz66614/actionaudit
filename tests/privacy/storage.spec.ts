import { execFileSync } from 'node:child_process';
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

// Plan §6.4: no localStorage / sessionStorage / IndexedDB persistence and
// no telemetry. Checked twice: at runtime after a full audit, and
// statically over src/ + the built bundle (scripts/verify-privacy.mjs).
test('privacy: audit leaves browser storage empty', async ({ page }) => {
  const consoleErrors = watchConsoleErrors(page);
  await openApp(page);
  await uploadFixture(page, 'AA-01', ['prices', 'actions']);
  await goToProfile(page);
  await setProfile(page, fixtureProfile('AA-01'));
  await runAudit(page);
  await screenshot(page, 'T012-privacy-storage.png');

  const storage = await page.evaluate(async () => {
    const databases = typeof indexedDB.databases === 'function' ? await indexedDB.databases() : [];
    return {
      localStorageLength: localStorage.length,
      sessionStorageLength: sessionStorage.length,
      databaseNames: databases.map((db) => db.name ?? ''),
      // R-26: cookies and the Cache API are persistence surfaces too.
      cookie: document.cookie,
      cacheNames: typeof caches !== 'undefined' ? await caches.keys() : [],
    };
  });
  expect(storage.localStorageLength).toBe(0);
  expect(storage.sessionStorageLength).toBe(0);
  expect(storage.databaseNames.filter((name) => /actionaudit/i.test(name))).toEqual([]);
  expect(storage.databaseNames).toEqual([]);
  expect(storage.cookie).toBe('');
  expect(storage.cacheNames).toEqual([]);
  expect(await page.context().cookies()).toEqual([]);

  // The audit Worker shares the origin's storage; check its Cache API
  // surface as well (cookies are not exposed to workers).
  for (const worker of page.workers()) {
    const workerCaches = await worker.evaluate(async () => (
      typeof caches !== 'undefined' ? await caches.keys() : []
    ));
    expect(workerCaches).toEqual([]);
  }
  expect(consoleErrors, `console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
});

test('privacy: no storage/telemetry literals in src or dist', () => {
  const stdout = execFileSync('node', ['scripts/verify-privacy.mjs'], {
    cwd: process.cwd(),
    encoding: 'utf8',
  });
  expect(stdout).toContain('verify-privacy OK');
});
