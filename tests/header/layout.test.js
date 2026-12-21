import { test, expect } from '../../fixtures/base.fixture.js';
import { BASE_PAGE, VIEWPORTS, DESKTOP_VIEWPORT } from '../../data/header.data.js';

test.use({ viewport: DESKTOP_VIEWPORT });

/**
 * Checklist: Main Page → Header → General Layout (1.1–1.8)
 */
test.describe('Header › General layout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_PAGE);
  });

  test('1.1 Header is fixed at the top of the page', async ({ header }) => {
    await expect(header.root).toBeVisible();
    await expect(header.root).toHaveCSS('position', 'fixed');
    const box = await header.headerBox();
    expect(box.y).toBe(0);
    expect(box.x).toBe(0);
  });

  test('1.1 Header stays pinned to the top on scroll', async ({ header }) => {
    test.info().annotations.push({
      type: 'known issue',
      description:
        'Header hides on scroll down (translate-y-full) and returns only on scroll up — contradicts 1.1/1.7.',
    });
    test.fail();
    await header.scrollTo(1500);
    const box = await header.headerBox();
    expect(box.y).toBeGreaterThanOrEqual(0);
  });

  test('1.1 Header re-appears when the user scrolls back up', async ({ header }) => {
    await header.scrollTo(2000);
    await header.scrollTo(1200);
    await expect.poll(async () => (await header.headerBox()).y).toBe(0);
  });

  test('1.2 Logo is displayed in the top-left corner', async ({ page, header }) => {
    await expect(header.logo).toBeVisible();
    await expect(header.logo).toHaveAttribute('aria-label', 'SkinsWiki');
    const logo = await header.logo.boundingBox();
    const hdr = await header.headerBox();
    const { width } = page.viewportSize();
    expect(logo.x).toBeLessThan(width * 0.25);
    expect(logo.y).toBeGreaterThanOrEqual(hdr.y);
    expect(logo.y + logo.height).toBeLessThanOrEqual(hdr.y + hdr.height);
  });

  test('1.2 Logo image is loaded (not broken)', async ({ header }) => {
    const img = header.logo.locator('img').filter({ visible: true }).first();
    await expect(img).toBeVisible();
    await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
  });

  for (const from of [
    BASE_PAGE,
    '/en/knives/karambit',
    '/en/skin/karambit-doppler',
    '/en/search?search=ak',
  ]) {
    test(`1.3 Clicking the logo redirects to the Homepage (from ${from})`, async ({
      page,
      header,
    }) => {
      await page.goto(from);
      await header.logo.click();
      await expect(page).toHaveURL(/\/en\/?$/);
    });
  }

  test('1.4 Search field is present in the header', async ({ header }) => {
    await expect(header.searchToggle).toBeVisible();
    await header.openSearch();
    await expect(header.searchInput).toBeVisible();
    const input = await header.searchInput.boundingBox();
    const hdr = await header.headerBox();
    expect(input.y).toBeGreaterThanOrEqual(hdr.y);
    expect(input.y + input.height).toBeLessThanOrEqual(hdr.y + hdr.height);
  });

  test('1.4 Search field is placed in the center of the header', async ({ page, header }) => {
    test.info().annotations.push({
      type: 'known issue',
      description: 'Search opens on the right side next to the language switcher, not centered.',
    });
    test.fail();
    await header.openSearch();
    const input = await header.searchInput.boundingBox();
    const center = input.x + input.width / 2;
    const { width } = page.viewportSize();
    expect(Math.abs(center - width / 2)).toBeLessThan(width * 0.1);
  });

  test('1.5 Language switcher is available in the header', async ({ page, header }) => {
    await expect(header.languageSelector).toBeVisible();
    await expect(header.currentLocaleButton).toHaveText(/en/i);
    const box = await header.languageSelector.boundingBox();
    const { width } = page.viewportSize();
    expect(box.x).toBeGreaterThan(width * 0.75);
  });

  test('1.6 Header layout: logo → navigation → search → language, in one row', async ({
    header,
  }) => {
    const hdr = await header.headerBox();
    expect(hdr.height).toBeGreaterThanOrEqual(56);
    expect(hdr.height).toBeLessThanOrEqual(96);

    const logo = await header.logo.boundingBox();
    const nav = await header.desktopNav.boundingBox();
    const search = await header.searchToggle.first().boundingBox();
    const lang = await header.languageSelector.boundingBox();

    expect(logo.x + logo.width).toBeLessThanOrEqual(nav.x);
    expect(nav.x + nav.width).toBeLessThanOrEqual(search.x);
    expect(search.x + search.width).toBeLessThanOrEqual(lang.x);

    // all elements are vertically inside the header bar
    for (const el of [logo, nav, search, lang]) {
      expect(el.y).toBeGreaterThanOrEqual(hdr.y);
      expect(el.y + el.height).toBeLessThanOrEqual(hdr.y + hdr.height + 1);
    }
  });

  test('1.6 Header spans the full viewport width and sits above page content', async ({
    page,
    header,
  }) => {
    const hdr = await header.headerBox();
    expect(Math.round(hdr.width)).toBe(page.viewportSize().width);
    const zIndex = await header.root.evaluate((el) => Number(getComputedStyle(el).zIndex));
    expect(zIndex).toBeGreaterThan(0);
  });

  test('1.7 Header elements remain visible and usable after scrolling back', async ({
    page,
    header,
  }) => {
    await header.scrollTo(2500);
    await header.scrollTo(2000);
    await expect.poll(async () => (await header.headerBox()).y).toBe(0);
    await expect(header.logo).toBeVisible();
    await expect(header.desktopNav).toBeVisible();
    await expect(header.languageSelector).toBeVisible();

    await header.openDropdown('rifles');
    await header.dropdownLink('rifles', 'AK-47').click();
    await expect(page).toHaveURL(/\/en\/rifles\/ak-47/);
  });

  test('1.7 Header search is usable on a scrolled page', async ({ page, header }) => {
    await header.scrollTo(1500);
    await header.scrollTo(1000);
    await header.search('awp');
    await expect(page).toHaveURL(/\/en\/search\?search=awp/);
  });
});

test.describe('Header › Responsive (1.8)', () => {
  for (const [name, vp] of Object.entries(VIEWPORTS)) {
    test.describe(`${name} ${vp.width}×${vp.height}`, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });

      test(`1.8 Header adapts to ${vp.layout} layout`, async ({ page, header }) => {
        await page.goto(BASE_PAGE);
        await expect(header.root).toBeVisible();
        await expect(header.logo).toBeVisible();

        if (vp.search === 'inline') {
          await expect(header.searchInput).toBeVisible();
          await expect(header.searchToggle).toHaveCount(0);
        } else {
          await expect(header.searchToggle).toBeVisible();
        }

        if (vp.layout === 'desktop') {
          await expect(header.desktopNav).toBeVisible();
          await expect(header.mobileMenuToggle).toHaveCount(0);
          await expect(header.languageSelector).toBeVisible();
        } else {
          await expect(header.desktopNav).toBeHidden();
          await expect(header.mobileMenuToggle).toBeVisible();
        }

        const hdr = await header.headerBox();
        expect(Math.round(hdr.width)).toBe(vp.width);
        expect(await header.hasHorizontalOverflow()).toBe(false);
      });
    });
  }
});
