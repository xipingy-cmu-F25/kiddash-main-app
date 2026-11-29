import { expect, type Page } from '@playwright/test';

/** Start a test from a named scenario (see docs/mock-api.md §6) using the Demo controls. */
export async function resetScenario(page: Page, scenario: string) {
  await page.goto('/dev');
  await page.getByLabel('Starting point').selectOption(scenario);
  await page.getByRole('button', { name: 'Reset scenario' }).click();
  await expect(page.getByRole('status')).toHaveText('Scenario reset.');
}

export const count = (page: Page, label: string) =>
  page.getByRole('button', { name: new RegExp(`^\\d+ ${label}$`) });
