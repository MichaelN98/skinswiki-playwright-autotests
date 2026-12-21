import { test, expect } from '../../fixtures/base.fixture.js';
import { BREADCRUMB_PAGES, DROPDOWNS, DESKTOP_VIEWPORT } from '../../data/header.data.js';

test.use({ viewport: DESKTOP_VIEWPORT });

/**
 * Checklist: Main Page → Header → Breadcrumbs (only outside Main Page) (1.35–1.41)
 */
test.describe('Breadcrumbs', () => {
  for (const { name, path } of BREADCRUMB_PAGES.withoutBreadcrumbs) {
    test(`1.35 Breadcrumbs are not displayed on ${name}`, async ({ page, header }) => {
      await page.goto(path);
      await expect(header.root).toBeVisible();
      await expect(header.breadcrumbs).toHaveCount(0);
    });
  }

  test('1.36 Breadcrumbs appear on every category page from the menu', async ({ page, header }) => {
    const paths = DROPDOWNS.flatMap((d) => d.all.map((a) => a.path));
    for (const path of paths) {
      await page.goto(path);
      await expect(header.breadcrumbs, path).toBeVisible();
      await expect(header.breadcrumbLinks.first(), path).toHaveAttribute('href', '/en');
    }
  });

  test('1.36 Breadcrumbs appear on the search results page', async ({ page, header }) => {
    await page.goto('/en/search?search=ak');
    await expect(header.breadcrumbs).toBeVisible();
    await expect(header.breadcrumbCurrent).toContainText(/search results for ak/i);
  });

  for (const pg of BREADCRUMB_PAGES.withBreadcrumbs) {
    test.describe(`${pg.type}: ${pg.path}`, () => {
      test.beforeEach(async ({ page, header }) => {
        await page.goto(pg.path);
        // item pages are rendered after their data loads and occasionally come back empty under load:
        // give them extra time and one reload before failing
        try {
          await expect(header.breadcrumbs).toBeVisible({ timeout: 15_000 });
        } catch {
          await page.reload();
          await expect(header.breadcrumbs).toBeVisible({ timeout: 15_000 });
        }
      });

      test('1.37/1.38 Structure matches the page hierarchy', async ({ header }) => {
        await expect(header.breadcrumbs).toBeVisible();
        await expect(header.breadcrumbLinks).toHaveCount(pg.trail.length);
        for (const [i, [label, href]] of pg.trail.entries()) {
          const link = header.breadcrumbLinks.nth(i);
          await expect(link).toHaveText(label, { ignoreCase: true });
          await expect(link).toHaveAttribute('href', href);
        }
        await expect(header.breadcrumbCurrent).toHaveText(pg.current);
      });

      test('1.39 All parts are links except the current page', async ({ header }) => {
        const tags = await header.breadcrumbLinks.evaluateAll((els) => els.map((e) => e.tagName));
        expect(tags.every((t) => t === 'A')).toBe(true);
        await expect(header.breadcrumbCurrent).not.toHaveAttribute('href', /.*/);
        expect(await header.breadcrumbCurrent.locator('xpath=ancestor-or-self::a').count()).toBe(0);
      });

      test('1.40 Current page is visually distinct', async ({ header }) => {
        const linkColor = await header.breadcrumbLinks
          .first()
          .evaluate((el) => getComputedStyle(el).color);
        const currentColor = await header.breadcrumbCurrent.evaluate(
          (el) => getComputedStyle(el).color
        );
        expect(currentColor).not.toBe(linkColor);
      });

      test('1.41 Clicking a previous crumb redirects to the correct page', async ({
        page,
        header,
      }) => {
        const [, href] = pg.trail[pg.trail.length - 1];
        await header.breadcrumbLinks.nth(pg.trail.length - 1).click();
        await expect(page).toHaveURL(new RegExp(`${href}/?(\\?|$)`));
      });
    });
  }

  test('1.37 Breadcrumbs match the structured data (schema.org BreadcrumbList)', async ({
    page,
    header,
  }) => {
    await page.goto('/en/skin/karambit-doppler');
    const visible = await header.breadcrumbs
      .locator('li')
      .evaluateAll((items) => items.map((li) => li.textContent.trim().toLowerCase()));
    const ld = await page.evaluate(() => {
      for (const s of document.querySelectorAll('script[type="application/ld+json"]')) {
        try {
          const json = JSON.parse(s.textContent);
          const graph = json['@graph'] || [json];
          const list = graph.find((n) => n['@type'] === 'BreadcrumbList');
          if (list) return list.itemListElement.map((i) => i.name.toLowerCase());
        } catch {
          /* ignore */
        }
      }
      return null;
    });
    expect(ld).not.toBeNull();
    expect(ld).toEqual(visible);
  });

  test('1.41 Home crumb returns to the Homepage', async ({ page, header }) => {
    await page.goto('/en/skin/karambit-doppler');
    await header.breadcrumbLinks.first().click();
    await expect(page).toHaveURL(/\/en\/?$/);
    await expect(header.breadcrumbs).toHaveCount(0);
  });
});
