import { test, expect } from '../../fixtures/base.fixture.js';
import { BASE_PAGE, SEARCH, LOCALES, DESKTOP_VIEWPORT } from '../../data/header.data.js';

test.use({ viewport: DESKTOP_VIEWPORT });

/**
 * Checklist: Main Page → Header → Search Functionality (1.17–1.26)
 */
test.describe('Header › Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_PAGE);
  });

  test('1.19 Search is collapsed behind a toggle and expands on click', async ({ header }) => {
    await expect(header.searchToggle).toBeVisible();
    await expect(header.searchInput).toHaveCount(0);
    await header.openSearch();
    await expect(header.searchInput).toBeVisible();
    await expect(header.searchInput).toBeEditable();
    await expect(header.searchSubmit).toBeVisible();
  });

  test('1.19 Search input has a usable size and visible text', async ({ header }) => {
    await header.openSearch();
    const box = await header.searchInput.boundingBox();
    expect(box.width).toBeGreaterThan(200);
    expect(box.height).toBeGreaterThanOrEqual(24);
    await header.searchInput.fill('awp');
    const color = await header.searchInput.evaluate((el) => getComputedStyle(el).color);
    expect(color).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('1.20 Placeholder text is shown inside the search field', async ({ header }) => {
    await header.openSearch();
    await expect(header.searchInput).toHaveAttribute('placeholder', /\S+/);
    await expect(header.searchInput).toHaveValue('');
  });

  test('1.18 The maximum number of characters is 100', async ({ header }) => {
    test.info().annotations.push({
      type: 'known issue',
      description: 'Input has no maxlength and accepts more than 100 characters.',
    });
    test.fail();
    await header.openSearch();
    await header.searchInput.fill('a'.repeat(SEARCH.maxLength + 20));
    const value = await header.searchInput.inputValue();
    expect(value.length).toBeLessThanOrEqual(SEARCH.maxLength);
  });

  test('1.18 Long query (100 chars) does not break the search', async ({ page, header }) => {
    const query = 'x'.repeat(SEARCH.maxLength);
    await header.search(query);
    await expect(page).toHaveURL(/\/en\/search\?search=/);
    await expect(page.locator('[data-qa="listing-empty-state"]')).toBeVisible();
    expect(await header.hasHorizontalOverflow()).toBe(false);
  });

  test('1.21 No suggestions are shown for a single character', async ({ page, header }) => {
    await header.typeInSearch('m');
    await page.waitForTimeout(1500);
    expect(await header.reallyVisibleSuggestions()).toBe(0);
  });

  test(`1.21 Real-time suggestions appear after ${SEARCH.minCharsForSuggestions} characters`, async ({
    header,
  }) => {
    await header.typeInSearch(SEARCH.suggestionTerm.slice(0, SEARCH.minCharsForSuggestions));
    await expect(header.suggestions.first()).toBeVisible();
  });

  test('1.21 Suggestions update while typing', async ({ header }) => {
    await header.typeInSearch('awp');
    await expect(header.suggestions.first()).toBeVisible();
    const first = await header.suggestions.evaluateAll((els) => els.map((e) => e.href));
    await header.searchInput.fill('');
    await header.typeInSearch('karambit');
    await expect
      .poll(() => header.suggestions.evaluateAll((els) => els.map((e) => e.href)))
      .not.toEqual(first);
  });

  test('1.21 Suggestions are relevant and link to item pages', async ({ header }) => {
    await header.typeInSearch(SEARCH.suggestionTerm);
    await expect(header.suggestions.first()).toBeVisible();
    const hrefs = await header.suggestions.evaluateAll((els) =>
      els.map((e) => e.getAttribute('href'))
    );
    expect(hrefs.length).toBeGreaterThan(0);
    expect(hrefs.length).toBeLessThanOrEqual(10);
    for (const href of hrefs) expect(href).toMatch(/^\/en\/(skin|items)\//);
    const text = (await header.root.textContent()).toLowerCase();
    expect(text).toContain(SEARCH.suggestionTerm.toLowerCase());
  });

  test('1.21 Clicking a suggestion opens that item', async ({ page, header }) => {
    await header.typeInSearch(SEARCH.suggestionTerm);
    const first = header.suggestions.first();
    await expect(first).toBeVisible();
    const href = await first.getAttribute('href');
    await first.click();
    await expect(page).toHaveURL(new RegExp(`${href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
  });

  test('1.22 Pressing Enter performs a full search', async ({ page, header }) => {
    await header.search('dragon');
    await expect(page).toHaveURL(/\/en\/search\?search=dragon/);
    await expect(header.breadcrumbCurrent).toContainText('dragon', { ignoreCase: true });
    await expect(header.resultCards.first()).toBeVisible();
  });

  test('1.22 Search button performs a full search', async ({ page, header }) => {
    await header.openSearch();
    await header.searchInput.fill('dragon');
    await header.searchSubmit.click();
    await expect(page).toHaveURL(/\/en\/search\?search=dragon/);
    await header.waitForResults('dragon');
  });

  test('1.22 "All search results" opens the results page', async ({ page, header }) => {
    await header.typeInSearch(SEARCH.suggestionTerm);
    await expect(header.allResultsButton).toBeVisible();
    await header.allResultsButton.click();
    await expect(page).toHaveURL(new RegExp(`/en/search\\?search=${SEARCH.suggestionTerm}`, 'i'));
  });

  test('1.22 Empty query does not navigate to the results page', async ({ page, header }) => {
    await header.openSearch();
    await header.searchInput.press('Enter');
    await page.waitForTimeout(1000);
    await expect(page).not.toHaveURL(/\/search\?search=$/);
  });

  test('1.23 Search works with a full valid term', async ({ page, header }) => {
    await header.search(SEARCH.validTerm);
    await expect(header.resultCards.first().locator('[data-qa="card-title"]')).toContainText(
      SEARCH.validTerm.split(' ')[0],
      { ignoreCase: true }
    );
  });

  test('1.23 Search works with a partial term', async ({ page, header }) => {
    await header.search(SEARCH.partialTerm);
    const titles = header.resultCards.locator('[data-qa="card-title"]');
    await expect(titles.first()).toBeVisible();
    const all = await titles.allTextContents();
    expect(all.some((t) => SEARCH.partialExpected.test(t))).toBe(true);
  });

  test('1.23 Search is case-insensitive', async ({ page, header }) => {
    await header.search('AWP');
    const upper = await header.resultCards.count();
    await page.goto(BASE_PAGE);
    await header.search('awp');
    const lower = await header.resultCards.count();
    expect(upper).toBeGreaterThan(0);
    expect(lower).toBe(upper);
  });

  test('1.24 "No results" message appears for unknown queries', async ({ page, header }) => {
    await header.search(SEARCH.unknownTerm);
    const empty = page.locator('[data-qa="listing-empty-state"]');
    await expect(empty).toBeVisible();
    await expect(empty).toContainText(/no results/i);
    await expect(header.resultCards).toHaveCount(0);
  });

  for (const wildcard of ['%', '_%_']) {
    test(`1.24 Wildcard "${wildcard}" is treated as text, not as "match everything"`, async ({
      page,
      header,
    }) => {
      test.info().annotations.push({
        type: 'known issue',
        description:
          'Search for "%" returns 50 unrelated items: SQL LIKE wildcards are not escaped.',
      });
      test.fail();
      await page.goto(`/en/search?search=${encodeURIComponent(wildcard)}`);
      await expect(header.breadcrumbCurrent).toBeVisible();
      await expect(header.resultCards).toHaveCount(0);
    });
  }

  test('1.24 Punctuation and special characters do not break the search', async ({
    header,
    pageErrors,
  }) => {
    await header.search(`AK-47 | Redline (Field-Tested)`);
    await expect(header.breadcrumbCurrent).toContainText('Redline');
    expect(pageErrors).toEqual([]);
  });

  test('1.24 HTML in the query is never executed (XSS)', async ({ page, header, pageErrors }) => {
    await header.openSearch();
    await header.searchInput.fill(`<img src=x onerror="window.__xss=true">`);
    await header.searchInput.press('Enter');
    await page.waitForURL(/\/search\?search=/);
    await page.waitForLoadState('domcontentloaded');
    // prod is protected by a WAF ("Blocked" page); stage renders the query as text — both are fine
    expect(await page.evaluate(() => window.__xss === true)).toBe(false);
    expect(await page.locator('main img[src="x"]').count()).toBe(0);
    expect(pageErrors).toEqual([]);
  });

  test('1.25 Results page shows cards with title, image and price', async ({ page, header }) => {
    await header.search('dragon');
    const cards = header.resultCards;
    await expect(cards.first()).toBeVisible();
    const count = Math.min(await cards.count(), 6);
    for (let i = 0; i < count; i++) {
      const card = cards.nth(i);
      await expect(card.locator('[data-qa="card-title"]')).not.toBeEmpty();
      await expect(card.locator('[data-qa="card-image"]')).toBeVisible();
      await expect(card.locator('[data-qa="card-price"]')).toContainText('$');
      await expect(card).toHaveAttribute('href', /^\/en\/(skin|items)\//);
    }
  });

  test('1.25 Query is kept in the results page title and breadcrumb', async ({ page, header }) => {
    await header.search('dragon');
    await expect(header.breadcrumbCurrent).toContainText(/search results for dragon/i);
    await expect(page).toHaveTitle(/search/i);
  });

  test('1.26 Suggestions disappear when clicking outside the field', async ({ page, header }) => {
    await header.typeInSearch(SEARCH.suggestionTerm);
    await expect(header.suggestions.first()).toBeVisible();
    await page.locator('[data-qa="breadcrumb-current"]').click();
    await expect.poll(() => header.reallyVisibleSuggestions()).toBe(0);
  });

  test('1.26 Suggestions disappear when the input is cleared', async ({ header }) => {
    await header.typeInSearch(SEARCH.suggestionTerm);
    await expect(header.suggestions.first()).toBeVisible();
    await header.searchInput.fill('');
    await expect.poll(() => header.reallyVisibleSuggestions()).toBe(0);
  });
});

test.describe('Header › Search in all languages (1.17)', () => {
  for (const { code, name } of LOCALES) {
    test(`1.17 Search works in ${name} (/${code})`, async ({ page, header }) => {
      await page.goto(`/${code}/rifles`);
      await header.typeInSearch(SEARCH.multiLangTerm);
      await expect(header.suggestions.first()).toBeVisible();
      const hrefs = await header.suggestions.evaluateAll((els) =>
        els.map((e) => e.getAttribute('href'))
      );
      for (const href of hrefs) expect(href.toLowerCase().startsWith(`/${code}/`), href).toBe(true);

      await header.searchInput.press('Enter');
      await expect(page).toHaveURL(new RegExp(`/${code}/search\\?search=`, 'i'));
      await expect(header.resultCards.first()).toBeVisible();
    });
  }
});
