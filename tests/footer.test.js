import { test, expect } from '@playwright/test';
import { BasePage } from '../pages/base.page.js';
import { URLs } from '../data/urls.js';

const env = process.env.TEST_ENV || 'stage';

test.describe('Footer links', () => {
  let basePage;

  test.beforeEach(async ({ page }) => {
    basePage = new BasePage(page);
    await basePage.goto('/en');
    await page.waitForTimeout(1000);

    const acceptButton = page.getByRole('img', { name: 'Accept button' });
    if (await acceptButton.isVisible()) {
      await acceptButton.click();
      await expect(acceptButton).toBeHidden({ timeout: 5000 });
    }
  });

  test('Privacy Policy', async ({ page }) => {
    await page.getByRole('link', { name: 'Privacy Policy' }).click();
    await expect(page).toHaveURL(URLs.privacyPolicy);
    await expect(page.getByRole('heading', { name: 'Privacy Policy', exact: true })).toBeVisible();
  });

  test('Terms of Service', async ({ page }) => {
    await page.getByRole('link', { name: 'Terms of Service' }).click();
    await expect(page).toHaveURL(URLs.termsOfService);
    await expect(
      page.getByRole('heading', { name: 'Terms of Service', exact: true })
    ).toBeVisible();
  });

  test('Cookie Policy', async ({ page }) => {
    await page.getByRole('link', { name: 'Cookie Policy' }).click();
    await expect(page).toHaveURL(URLs.cookiePolicy);
    await expect(page.getByRole('heading', { name: 'Cookie Policy', exact: true })).toBeVisible();
  });

  test('Contacts', async ({ page }) => {
    await page.getByRole('link', { name: 'Contacts' }).click();
    await expect(page).toHaveURL(URLs.contacts);
    await expect(page.getByRole('heading', { name: 'Contacts', exact: true })).toBeVisible();
  });

  test('Partners (env-specific)', async ({ page }) => {
    const link = page.getByRole('link', { name: 'Partners', exact: true });
    const href = await link.getAttribute('href');

    if (env === 'prod') {
      expect(href).toMatch(/partners/);
    } else {
      expect(href).toBe('https://fake');
    }
  });

  test('Community (env-specific)', async ({ page }) => {
    const link = page.getByRole('link', { name: 'Community', exact: true });
    const href = await link.getAttribute('href');

    if (env === 'prod') {
      expect(href).toMatch(/community/);
    } else {
      expect(href).toBe('https://fake');
    }
  });

  test('Sitemap', async ({ page }) => {
    await page.getByRole('link', { name: 'Sitemap' }).click();
    await expect(page).toHaveURL(URLs.sitemap);
    await expect(page.getByRole('heading', { name: 'Sitemap', exact: true })).toBeVisible();
  });
});
