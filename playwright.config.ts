import { defineConfig, devices } from '@playwright/test';

// T012: E2E (tests/e2e) and privacy/perf gates (tests/privacy) run against
// the production build served by `vite preview` on 4173. The webServer is
// never reused (a stale server from an earlier run must not mask a broken
// build) and gets a generous 120s startup budget; tests run serially
// against the single preview server. Same anti-hang discipline as the
// t010/t011 screenshot scripts: every wait carries a timeout.
export default defineConfig({
  testDir: 'tests',
  testMatch: /(e2e|privacy)\/.*\.spec\.ts/,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1280, height: 900 },
    acceptDownloads: true,
  },
  webServer: {
    command: 'npm run preview',
    port: 4173,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
