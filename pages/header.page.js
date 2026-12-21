import { expect } from '@playwright/test';
import { BasePage } from './base.page.js';

/**
 * Page Object for the site header.
 *
 * The header renders two layouts at once (desktop ≥1024px and mobile <1024px) and hides one of them
 * with CSS, so element getters are scoped to the *visible* instance via `filter({ visible: true })`.
 * Selectors rely on the `data-qa` / `data-testid` / ARIA attributes exposed by the frontend.
 */
export class HeaderPage extends BasePage {
  constructor(page) {
    super(page);
  }

  // ---------- Root & layout ----------

  get root() {
    return this.page.locator('header').first();
  }

  get logo() {
    return this.page.locator('header [data-qa="logo"]').filter({ visible: true }).first();
  }

  get desktopNav() {
    return this.page.locator('header nav[aria-label="Main Navigation"]');
  }

  get mobileNav() {
    return this.page.locator('header nav[aria-label="Mobile Main Navigation"]');
  }

  /** Wrapper that fades the mobile menu in/out (opacity 0 ↔ 1). */
  get mobileNavPanel() {
    return this.mobileNav.locator('xpath=..');
  }

  get mobileMenuToggle() {
    return this.page.locator('header [data-qa="header-menu-toggle"]').filter({ visible: true });
  }

  // ---------- Desktop navigation ----------

  categoryItem(qa) {
    return this.desktopNav.locator(`li[data-qa="category-${qa}"]`);
  }

  categoryLabel(qa) {
    return this.categoryItem(qa).locator(':scope > span, :scope > a').first();
  }

  /** Dropdown panel: `<ul>` for simple groups, `<div>` with several columns for Mid-Tier. */
  categoryDropdown(qa) {
    return this.categoryItem(qa).locator(':scope > ul, :scope > div');
  }

  dropdownLinks(qa) {
    return this.categoryDropdown(qa).locator('a');
  }

  dropdownLink(qa, name) {
    return this.categoryDropdown(qa).getByRole('link', { name, exact: true });
  }

  get topLevelItems() {
    return this.desktopNav.locator(':scope > ul > li');
  }

  async topLevelLabels() {
    return this.topLevelItems.evaluateAll((items) =>
      items.map((li) => li.firstElementChild.textContent.trim())
    );
  }

  async topLevelQaOrder() {
    return this.topLevelItems.evaluateAll((items) =>
      items.map((li) => (li.getAttribute('data-qa') || '').replace(/^category-/, ''))
    );
  }

  async openDropdown(qa) {
    await this.categoryLabel(qa).hover();
    await expect(this.categoryDropdown(qa)).toBeVisible();
  }

  async dropdownLinkData(qa) {
    return this.dropdownLinks(qa).evaluateAll((links) =>
      links.map((a) => ({
        name: (a.getAttribute('aria-label') || a.textContent).trim(),
        href: a.getAttribute('href'),
      }))
    );
  }

  // ---------- Mobile navigation ----------

  mobileItem(label) {
    return this.mobileNav.locator(':scope > ul > li').filter({ hasText: label }).first();
  }

  async openMobileMenu() {
    await this.mobileMenuToggle.click();
    await expect(this.mobileNavPanel).toHaveCSS('opacity', '1');
  }

  // ---------- Search ----------

  get searchToggle() {
    return this.page.locator('header [data-qa="header-search-toggle"]').filter({ visible: true });
  }

  get searchInput() {
    return this.page.locator('header [data-qa="header-search-input"]').filter({ visible: true });
  }

  get searchSubmit() {
    return this.page.locator('header [data-qa="header-search-btn"]').filter({ visible: true });
  }

  get suggestions() {
    return this.page.locator('header [data-qa="suggestion"]');
  }

  /**
   * Suggestions that the user can actually see. The panel collapses with `overflow: hidden`, so
   * Playwright's visibility check is not enough — hit-test the centre of every suggestion instead.
   */
  async reallyVisibleSuggestions() {
    return this.suggestions.evaluateAll(
      (els) =>
        els.filter((el) => {
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) return false;
          const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return !!hit && (el === hit || el.contains(hit) || hit.contains(el));
        }).length
    );
  }

  get allResultsButton() {
    return this.page
      .locator('header')
      .getByRole('button', { name: /all search results/i })
      .filter({ visible: true });
  }

  async openSearch() {
    if (!(await this.searchInput.count())) {
      await this.searchToggle.click();
    }
    await expect(this.searchInput).toBeVisible();
  }

  async typeInSearch(text) {
    await this.openSearch();
    await this.searchInput.click();
    await this.searchInput.pressSequentially(text, { delay: 40 });
  }

  async search(text) {
    await this.openSearch();
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
    await this.waitForResults(text);
  }

  /** Results page is rendered client-side: wait until it really shows results for `text`. */
  async waitForResults(text) {
    await this.page.waitForURL(/\/search\?search=/);
    await expect(this.breadcrumbCurrent).toContainText(text.trim().slice(0, 20), {
      ignoreCase: true,
    });
    await expect(
      this.page.locator('[data-qa="listing-empty-state"], [data-qa="card"]').first()
    ).toBeVisible();
  }

  get resultCards() {
    return this.page.locator('[data-qa="skins-listing"] [data-qa="card"]');
  }

  // ---------- Language ----------

  get languageSelector() {
    return this.page
      .locator('header [data-testid="language-selector"]')
      .filter({ visible: true })
      .first();
  }

  get currentLocaleButton() {
    return this.page.locator('header [data-qa="header-locale"]').filter({ visible: true });
  }

  get localeOptions() {
    return this.page.locator('header li[data-qa^="header-locale-"]').filter({ visible: true });
  }

  localeOption(code) {
    return this.page
      .locator(`header li[data-qa="header-locale-${code}"]`)
      .filter({ visible: true });
  }

  async openLanguageDropdown() {
    if (await this.localeOptions.count()) return;
    await this.currentLocaleButton.click();
    await expect(this.localeOptions.first()).toBeVisible();
  }

  async switchLanguage(code) {
    await this.openLanguageDropdown();
    await this.localeOption(code).click();
    await this.page.waitForURL(new RegExp(`/${code}(/|\\?|$)`, 'i'));
  }

  async localeCodes() {
    return this.localeOptions.evaluateAll((items) =>
      items.map((li) => li.getAttribute('data-qa').replace('header-locale-', ''))
    );
  }

  // ---------- Breadcrumbs (rendered in page content, but part of the header chapter) ----------

  get breadcrumbs() {
    return this.page.locator('nav[aria-label="Breadcrumb"]').filter({ visible: true });
  }

  get breadcrumbLinks() {
    return this.breadcrumbs.locator(
      '[data-qa="breadcrumb-home-link"], [data-qa="breadcrumb-link"]'
    );
  }

  get breadcrumbCurrent() {
    return this.breadcrumbs.locator('[data-qa="breadcrumb-current"]');
  }

  // ---------- Helpers ----------

  async headerBox() {
    return this.root.boundingBox();
  }

  /** Scrolls like a user (mouse wheel), so scroll-direction listeners of the header fire. */
  async scrollTo(y) {
    const current = await this.page.evaluate(() => window.scrollY);
    const delta = y - current;
    const steps = Math.max(1, Math.ceil(Math.abs(delta) / 300));
    await this.page.mouse.move(700, 450);
    for (let i = 0; i < steps; i++) {
      await this.page.mouse.wheel(0, delta / steps);
      await this.page.waitForTimeout(60);
    }
    // header show/hide is animated (transition-transform duration-300)
    await this.page.waitForTimeout(600);
  }

  async hasHorizontalOverflow() {
    return this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    );
  }
}
