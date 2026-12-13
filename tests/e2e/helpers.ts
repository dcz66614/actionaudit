import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, type Page } from '@playwright/test';

export const FIXTURES = join(process.cwd(), 'tests', 'fixtures');
export const SCREENSHOTS = join(process.cwd(), 'evidence', 'screenshots');

export interface ProfileConfig {
  priceBasis: string;
  volumeBasis: string;
  adjCloseSemantics: string;
  dividendsFieldSemantics: string;
}

/** Fixture-declared profile (fixture.json config) for AA-01/05/07/08. */
export function fixtureProfile(id: string): ProfileConfig {
  const fixture = JSON.parse(readFileSync(join(FIXTURES, id, 'fixture.json'), 'utf8')) as {
    config: ProfileConfig;
  };
  return fixture.config;
}

export function sha256File(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

/**
 * Collects console errors and page errors. Every T012 spec asserts the
 * collection is empty at the end of each test (Plan §6.3/T010: the main
 * path must be free of console errors).
 */
export function watchConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  return errors;
}

export async function openApp(page: Page): Promise<void> {
  await page.goto('/', { waitUntil: 'load' });
  await expect(page.getByTestId('load-demo')).toBeVisible();
}

/** Uploads a fixture's CSVs through the real file inputs and maps columns. */
export async function uploadFixture(page: Page, id: string, roles: string[]): Promise<void> {
  for (const role of roles) {
    await page.getByTestId(`file-${role}`).setInputFiles(join(FIXTURES, id, `${role}.csv`));
    await expect(page.getByTestId(`slot-${role}`)).toContainText(`${role}.csv`);
  }
  await expect(page.getByTestId('mapping-prices-close')).toBeVisible();
  await expect(page.getByTestId('continue-profile')).toBeEnabled();
}

export async function goToProfile(page: Page): Promise<void> {
  await page.getByTestId('continue-profile').click();
  await expect(page.getByTestId('run-audit')).toBeVisible();
}

export async function setProfile(page: Page, config: ProfileConfig): Promise<void> {
  await page.getByTestId('price-basis').selectOption(config.priceBasis);
  await page.getByTestId('volume-basis').selectOption(config.volumeBasis);
  await page.getByTestId('adj-close-semantics').selectOption(config.adjCloseSemantics);
  await page.getByTestId('dividends-semantics').selectOption(config.dividendsFieldSemantics);
  await expect(page.getByTestId('run-audit')).toBeEnabled();
}

/** Clicks Run and waits for the results stage; fails fast on an error box. */
export async function runAudit(page: Page, timeoutMs = 30_000): Promise<void> {
  await page.getByTestId('run-audit').click();
  await expect(page.getByTestId('timeline-chart')).toBeVisible({ timeout: timeoutMs });
  await expect(page.getByTestId('error-box')).toHaveCount(0);
}

export async function screenshot(page: Page, name: string): Promise<void> {
  await page.screenshot({ path: join(SCREENSHOTS, name), fullPage: true });
}
