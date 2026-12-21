import { test, expect } from '@playwright/test';
import { getAllSkins, pickRandomSkin } from '../helpers/skins.js';

test.describe('Header search by skin name', () => {
  test('should search skin by marketHashName and open its page from dropdown', async ({
    page,
    request,
  }) => {
    const skins = await getAllSkins(request);
    const randomSkin = pickRandomSkin(skins);
    const marketHashName = randomSkin.marketHashName;
    const slug = randomSkin.slug;

    expect(marketHashName).toBeTruthy();

    await page.goto('/en');

    const searchInput = page.getByRole('textbox', { name: 'Type to search...' });

    await searchInput.click();
    await searchInput.fill(marketHashName);

    function trimMarketHashName(marketHashName) {
      return marketHashName.replace(/\s*\(.*?\)\s*$/, '').trim();
    }

    const trimmedName = trimMarketHashName(marketHashName);
    const dropdownItem = page.getByText(trimmedName, { exact: false }).first();
    await page.waitForTimeout(1000);
    await page.getByText('Loading...').waitFor({ state: 'hidden' });
    await expect(dropdownItem).toBeVisible();
    await dropdownItem.click();
    await page.waitForTimeout(2000);

    if (slug) {
      const currentUrl = page.url();
      expect(currentUrl).toContain(slug);
    }

    const skinTitle = page.getByText(marketHashName, { exact: true }).first();
    await expect(skinTitle).toBeVisible();
  });

  test('Check "See all results" button', async ({ page, request }) => {
    const skins = await getAllSkins(request);
    const randomSkin = pickRandomSkin(skins);
    const marketHashName = randomSkin.marketHashName;

    expect(marketHashName).toBeTruthy();
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/en');

    const searchInput = page.getByRole('textbox', { name: 'Type to search...' });

    await searchInput.click();
    await searchInput.fill(marketHashName);

    await page.waitForTimeout(3000);
    await page.getByRole('button', { name: 'See all results' }).click();
    await page.waitForTimeout(2000);

    // const spinner = page.locator('.custom-spinner__content-inner');
    //   if (await spinner.count() > 0) {
    //   await spinner.waitFor({ state: 'hidden' });
    //   }

    function truncateForBreadcrumbs(name, limit = 30) {
      if (name.length <= limit) return name;
      return name.slice(0, limit);
    }

    const truncatedName = truncateForBreadcrumbs(marketHashName);

    const firstResult = page
      .getByRole('listitem')
      .filter({ hasText: `Search results for ${truncatedName}` });

    await expect(firstResult).toBeVisible();
  });
});
