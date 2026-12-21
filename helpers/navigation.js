import { expect } from '@playwright/test';

function trimMarketHashName(marketHashName) {
  return marketHashName.replace(/\s*\(.*?\)\s*$/, '').trim();
}

export async function openSkinPageViaHeaderSearch(page, marketHashName) {
  await page.goto('/en');

  const searchInput = page.getByRole('textbox', { name: 'Type to search...' });

  await searchInput.click();
  await searchInput.fill(marketHashName);
  await page.waitForTimeout(1000);

  const trimmedName = trimMarketHashName(marketHashName);
  const dropdownItem = page.getByText(trimmedName, { exact: false }).first();

  await page.getByText('Loading...').waitFor({ state: 'hidden' });

  await expect(dropdownItem).toBeVisible();
  await dropdownItem.click();
}
