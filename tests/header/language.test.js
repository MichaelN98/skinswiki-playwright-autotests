import { test, expect } from '../../fixtures/base.fixture.js';
import {
  BASE_PAGE,
  LOCALES,
  TOP_LEVEL_CATEGORIES,
  DESKTOP_VIEWPORT,
} from '../../data/header.data.js';

test.use({ viewport: DESKTOP_VIEWPORT });

/**
 * Checklist: Main Page → Header → Language Settings (1.27–1.34)
 */
const englishLabels = TOP_LEVEL_CATEGORIES.map((c) => c.label.toLowerCase());
const others = LOCALES.filter((l) => l.code !== 'en');

test.describe('Header › Language settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_PAGE);
  });

  test('1.27 Language dropdown is present in the header', async ({ header }) => {
    await expect(header.languageSelector).toBeVisible();
    await expect(header.currentLocaleButton).toBeVisible();
    await expect(header.localeOptions).toHaveCount(0);
  });

  test('1.28 Dropdown shows the full list of languages (at least 15)', async ({ header }) => {
    await header.openLanguageDropdown();
    expect(await header.localeOptions.count()).toBeGreaterThanOrEqual(15);
    expect(await header.localeCodes()).toEqual(LOCALES.map((l) => l.code));
  });

  test('1.28 Clicking the switcher again closes the dropdown', async ({ header }) => {
    await header.openLanguageDropdown();
    await header.currentLocaleButton.click();
    await expect(header.localeOptions).toHaveCount(0);
  });

  test('1.28 Current language is marked and cannot be selected again', async ({ page, header }) => {
    await header.openLanguageDropdown();
    const current = header.localeOption('en');
    await expect(current).toHaveClass(/cursor-not-allowed/);
    await current.click({ force: true });
    await page.waitForTimeout(500);
    await expect(page).toHaveURL(/\/en\//);
  });

  test('1.32 Language names are shown in their native form', async ({ header }) => {
    await header.openLanguageDropdown();
    for (const { code, name } of LOCALES) {
      await expect(header.localeOption(code), code).toHaveText(name, { ignoreCase: true });
    }
  });

  test('1.32 Every language option has a flag', async ({ header }) => {
    await header.openLanguageDropdown();
    const flagless = await header.localeOptions.evaluateAll((items) =>
      items.filter((li) => !li.querySelector('img, svg')).map((li) => li.getAttribute('data-qa'))
    );
    expect(flagless).toEqual([]);
  });

  test('1.31 Language preference persists after reload and navigation', async ({
    page,
    header,
    context,
  }) => {
    await header.switchLanguage('de');
    const cookie = (await context.cookies()).find((c) => c.name === 'locale-preference');
    expect(cookie?.value).toBe('de');

    await page.reload();
    await expect(page).toHaveURL(/\/de\/rifles/);

    await page.goto('/');
    await expect(page).toHaveURL(/\/de\/?$/);

    await header.logo.click();
    await expect(page).toHaveURL(/\/de\/?$/);
    await expect(header.currentLocaleButton).toHaveText(/de/i);
  });

  test('1.31 Internal links keep the selected language', async ({ page, header }) => {
    await header.switchLanguage('fr');
    await header.openDropdown('knives');
    const hrefs = await header.dropdownLinkData('knives');
    for (const { href } of hrefs) expect(href.startsWith('/fr/'), href).toBe(true);
    await header.dropdownLinks('knives').first().click();
    await expect(page).toHaveURL(/\/fr\/knives/);
  });

  test('1.33 Changing language causes no JS errors or failed requests', async ({
    page,
    header,
    pageErrors,
  }) => {
    const failed = [];
    page.on('response', (r) => {
      if (r.status() >= 500 && r.url().includes(new URL(page.url()).host)) failed.push(r.url());
    });
    await header.switchLanguage('es');
    await header.switchLanguage('ja');
    await header.switchLanguage('en');
    expect(pageErrors).toEqual([]);
    expect(failed).toEqual([]);
    expect(await header.hasHorizontalOverflow()).toBe(false);
  });

  test('1.33 Header layout stays intact after switching to a long language name', async ({
    header,
  }) => {
    const before = await header.headerBox();
    await header.switchLanguage('pt-br');
    const after = await header.headerBox();
    expect(Math.abs(after.height - before.height)).toBeLessThanOrEqual(2);
    for (const { qa } of TOP_LEVEL_CATEGORIES) {
      await expect(header.categoryItem(qa)).toBeVisible();
    }
  });

  test('1.34 Loader is shown near the language icon while switching', async ({ header }) => {
    test.info().annotations.push({
      type: 'needs product clarification',
      description:
        'No loader element is exposed in the DOM during locale change; add data-qa to automate.',
    });
    test.fixme();
    await header.openLanguageDropdown();
    await header.localeOption('de').click();
    await expect(header.languageSelector.locator('[data-qa="locale-loader"]')).toBeVisible();
  });
});

test.describe('Header › Switching to each language (1.29)', () => {
  for (const { code, name } of others) {
    test(`1.29 Selecting ${name} applies /${code} to the whole interface`, async ({
      page,
      header,
    }) => {
      await page.goto(BASE_PAGE);
      await header.switchLanguage(code);

      await expect(page).toHaveURL(new RegExp(`/${code}/rifles`, 'i'));
      expect((await page.locator('html').getAttribute('lang')).toLowerCase()).toContain(
        code.split('-')[0]
      );
      await expect(header.currentLocaleButton).toHaveText(new RegExp(code.split('-')[0], 'i'));

      // navigation, breadcrumbs and search placeholder are translated
      const labels = (await header.topLevelLabels()).map((l) => l.toLowerCase());
      const translated = labels.filter((l, i) => l !== englishLabels[i]);
      expect(translated.length, `translated menu items: ${labels.join(', ')}`).toBeGreaterThan(0);
      await expect(header.breadcrumbLinks.first()).toHaveAttribute(
        'href',
        new RegExp(`^/${code}$`, 'i')
      );

      await header.openSearch();
      const placeholder = await header.searchInput.getAttribute('placeholder');
      expect(placeholder).not.toMatch(/^search\.\.\.$/i);
    });
  }
});

test.describe('Header › Untranslated content (1.30)', () => {
  test('1.30 Item names that are not translated stay in English', async ({ page }) => {
    await page.goto('/de/skin/karambit-doppler');
    await expect(page.locator('[data-qa="breadcrumb-current"]')).toContainText(
      'Karambit | Doppler'
    );
  });

  test('1.30 Unsupported locale in the URL does not break the site', async ({ page }) => {
    const response = await page.goto('/xx/rifles');
    expect(response.status()).toBeLessThan(500);
    await expect(page.locator('header')).toBeVisible();
  });
});
