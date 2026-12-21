import { BasePage } from './base.page.js';

export class HeaderPage extends BasePage {
  constructor(page) {
    super(page);
  }

  // Header selectors
  get header() {
    return this.page.locator('header, [role="banner"], .header, nav').first();
  }

  get logo() {
    return this.page
      .locator(
        'header img, header a[href="/"], .logo, [data-testid="logo"], header svg, header .logo, nav img, nav a[href="/"], .navbar-brand, .site-logo'
      )
      .first();
  }

  get searchField() {
    return this.page
      .locator(
        'input[type="search"], input[placeholder*="search" i], .search-input, [data-testid="search"], header input'
      )
      .first();
  }

  get searchSuggestions() {
    return this.page.locator(
      '.search-suggestions, .autocomplete, .suggestions, .dropdown-menu, [role="listbox"], .search-dropdown'
    );
  }

  get searchSuggestionItems() {
    return this.page.locator(
      '.search-suggestions li, .autocomplete li, .suggestions li, .dropdown-menu li, [role="option"], .search-dropdown li'
    );
  }

  get searchResults() {
    return this.page.locator(
      '.search-results, .results, .search-list, [data-testid="search-results"], .result-item, .search-item, .item-list, .product-list, .weapon-list'
    );
  }

  get noResultsMessage() {
    return this.page.locator(
      '.no-results, .no-matches, .empty-state, [data-testid="no-results"], .no-items, .nothing-found, .search-empty'
    );
  }

  get searchButton() {
    return this.page.locator(
      'button[type="submit"], .search-button, .search-submit, [data-testid="search-button"]'
    );
  }

  get languageSwitcher() {
    return this.page
      .locator(
        'select[name*="language" i], .language-switcher, [data-testid="language-switcher"], .lang-select, header select'
      )
      .first();
  }

  get languageOptions() {
    return this.page.locator(
      'option[value*="en"], option[value*="ru"], .language-option, [data-testid="language-option"]'
    );
  }

  // Navigation menu selectors
  get navigationMenu() {
    return this.page
      .locator(
        'header nav, header .navigation, header .navbar, header .menu, header [role="navigation"], nav[role="navigation"]'
      )
      .first();
  }

  async findNavigationMenu() {
    // Try header-scoped first
    const candidates = [
      'header nav',
      'header .navigation',
      'header .navbar',
      'header .menu',
      'header [role="navigation"]',
      'nav[role="navigation"]',
      'nav',
      '.navbar',
      '.navigation',
      '.main-menu',
    ];
    for (const selector of candidates) {
      const locator = this.page.locator(selector).first();
      try {
        if (await locator.isVisible({ timeout: 500 })) return locator;
      } catch {}
    }
    // Fallback to header element itself if no dedicated nav found
    return this.header;
  }

  get topLevelCategories() {
    return this.navigationMenu.locator(
      'a, button, [role="link"], [role="menuitem"], .nav-link, .menu-item, .category-link, .navbar-nav a, .main-menu a, [data-category], li > a, li > button'
    );
  }

  get categoryDropdowns() {
    return this.page.locator(
      '.dropdown-menu, .submenu, .category-dropdown, .nav-dropdown, [role="menu"]'
    );
  }

  get subcategoryLinks() {
    return this.page.locator('.dropdown-menu a, .submenu a, .subcategory-link, [data-subcategory]');
  }

  get mobileMenuToggle() {
    return this.page.locator(
      '.mobile-menu-toggle, .hamburger, .menu-toggle, [data-toggle="menu"], .navbar-toggler'
    );
  }

  get mobileMenu() {
    return this.page.locator('.mobile-menu, .mobile-nav, .collapsed-menu, .navbar-collapse');
  }

  // Header positioning and visibility methods
  async isHeaderFixed() {
    const header = this.header;
    const position = await header.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        position: styles.position,
        top: styles.top,
        zIndex: styles.zIndex,
      };
    });
    return position.position === 'fixed' || position.position === 'sticky';
  }

  async getHeaderPosition() {
    return await this.header.boundingBox();
  }

  async isHeaderVisible() {
    return await this.header.isVisible();
  }

  async scrollToBottom() {
    await this.page.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });
  }

  async scrollToTop() {
    await this.page.evaluate(() => {
      window.scrollTo(0, 0);
    });
  }

  // Logo methods
  async isLogoVisible() {
    try {
      return await this.logo.isVisible({ timeout: 10000 });
    } catch {
      return false;
    }
  }

  async clickLogo() {
    await this.logo.click();
  }

  async getLogoHref() {
    return await this.logo.getAttribute('href');
  }

  // Search field methods
  async isSearchFieldVisible() {
    try {
      return await this.searchField.isVisible({ timeout: 10000 });
    } catch {
      return false;
    }
  }

  async typeInSearchField(text) {
    await this.searchField.fill(text);
  }

  async getSearchFieldPlaceholder() {
    return await this.searchField.getAttribute('placeholder');
  }

  async getSearchFieldMaxLength() {
    return await this.searchField.getAttribute('maxlength');
  }

  async getSearchFieldStyles() {
    try {
      return await this.searchField.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return {
          fontSize: styles.fontSize,
          fontFamily: styles.fontFamily,
          color: styles.color,
          backgroundColor: styles.backgroundColor,
          border: styles.border,
          borderRadius: styles.borderRadius,
          padding: styles.padding,
          width: styles.width,
          height: styles.height,
          display: styles.display,
        };
      });
    } catch {
      return null;
    }
  }

  async typeInSearchField(text) {
    await this.searchField.fill(text);
  }

  async clearSearchField() {
    await this.searchField.clear();
  }

  async getSearchFieldValue() {
    return await this.searchField.inputValue();
  }

  async isSearchSuggestionsVisible() {
    try {
      return await this.searchSuggestions.isVisible({ timeout: 2000 });
    } catch {
      return false;
    }
  }

  async getSearchSuggestions() {
    try {
      const suggestions = await this.searchSuggestionItems.all();
      return await Promise.all(
        suggestions.map(async (suggestion) => ({
          text: await suggestion.textContent(),
          element: suggestion,
        }))
      );
    } catch {
      return [];
    }
  }

  async clickSearchSuggestion(suggestionText) {
    const suggestion = this.searchSuggestionItems.filter({ hasText: suggestionText }).first();
    await suggestion.click();
  }

  async submitSearch() {
    await this.searchField.press('Enter');
  }

  async clickSearchButton() {
    await this.searchButton.click();
  }

  async isSearchResultsVisible() {
    try {
      return await this.searchResults.isVisible({ timeout: 5000 });
    } catch {
      return false;
    }
  }

  async getSearchResults() {
    try {
      const results = await this.searchResults
        .locator('li, .result-item, .search-item, .item, .product, .weapon')
        .all();
      return await Promise.all(
        results.map(async (result) => ({
          text: await result.textContent(),
          element: result,
        }))
      );
    } catch {
      return [];
    }
  }

  async isNoResultsMessageVisible() {
    try {
      return await this.noResultsMessage.isVisible({ timeout: 3000 });
    } catch {
      return false;
    }
  }

  async hasAnySearchResponse() {
    // Check for any search-related content on the page
    const hasResults = await this.isSearchResultsVisible();
    const hasNoResults = await this.isNoResultsMessageVisible();
    const hasResultsList = (await this.page.locator('li, .item, .product, .weapon').count()) > 0;

    return hasResults || hasNoResults || hasResultsList;
  }

  async getNoResultsMessage() {
    try {
      return await this.noResultsMessage.textContent();
    } catch {
      return null;
    }
  }

  async clickOutsideSearchField() {
    // Click on header logo to simulate clicking outside
    await this.logo.click();
  }

  async waitForSearchSuggestions(timeout = 3000) {
    try {
      await this.searchSuggestions.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  async waitForSearchSuggestionsToDisappear(timeout = 3000) {
    try {
      await this.searchSuggestions.waitFor({ state: 'hidden', timeout });
      return true;
    } catch {
      return false;
    }
  }

  async performSearch(searchTerm) {
    // Clear field first
    await this.clearSearchField();
    await this.page.waitForTimeout(200);

    // Type search term
    await this.typeInSearchField(searchTerm);
    await this.page.waitForTimeout(300);

    // Submit search
    await this.submitSearch();

    // Wait for navigation with timeout
    try {
      await this.page.waitForLoadState('networkidle', { timeout: 10000 });
    } catch {
      // If networkidle times out, just wait a bit
      await this.page.waitForTimeout(2000);
    }
  }

  // Language switcher methods
  async isLanguageSwitcherVisible() {
    try {
      return await this.languageSwitcher.isVisible({ timeout: 10000 });
    } catch {
      return false;
    }
  }

  async getCurrentLanguage() {
    try {
      return await this.languageSwitcher.inputValue();
    } catch {
      return null;
    }
  }

  async selectLanguage(language) {
    await this.languageSwitcher.selectOption(language);
  }

  async getAvailableLanguages() {
    try {
      return await this.languageOptions.allTextContents();
    } catch {
      return [];
    }
  }

  // Responsive design methods
  async getViewportSize() {
    return await this.page.viewportSize();
  }

  async setViewportSize(width, height) {
    await this.page.setViewportSize({ width, height });
  }

  // Header layout verification
  async getHeaderLayout() {
    const header = this.header;
    const logo = this.logo;
    const search = this.searchField;
    const language = this.languageSwitcher;

    const layout = {
      header: await header.boundingBox(),
      logo: null,
      search: null,
      language: null,
    };

    try {
      layout.logo = await logo.boundingBox();
    } catch {
      // Logo not found
    }

    try {
      layout.search = await search.boundingBox();
    } catch {
      // Search not found
    }

    try {
      layout.language = await language.boundingBox();
    } catch {
      // Language switcher not found
    }

    return layout;
  }

  async isHeaderAligned() {
    const layout = await this.getHeaderLayout();

    // Check if elements are properly aligned
    const headerTop = layout.header.y;
    const elements = [layout.logo, layout.search, layout.language].filter(Boolean);

    if (elements.length < 2) {
      return true; // Not enough elements to compare
    }

    // Check if elements are at similar vertical positions
    const tolerance = 20; // pixels
    for (let i = 0; i < elements.length - 1; i++) {
      if (Math.abs(elements[i].y - elements[i + 1].y) > tolerance) {
        return false;
      }
    }
    return true;
  }

  // Navigation menu methods
  async isNavigationMenuVisible() {
    try {
      const menu = await this.findNavigationMenu();
      return await menu.isVisible({ timeout: 1000 });
    } catch {
      return false;
    }
  }

  async getTopLevelCategories() {
    try {
      const menu = await this.findNavigationMenu();
      let candidates = await this.topLevelCategories.all();
      if (candidates.length === 0) {
        // Broaden search if menu structure is different
        candidates = await this.page
          .locator(
            'nav a, .navbar a, .navigation a, .main-menu a, [role="menuitem"], [data-category]'
          )
          .all();
      }
      const items = [];
      for (const el of candidates) {
        const isVisible = await el.isVisible().catch(() => false);
        if (!isVisible) continue;
        const text = ((await el.textContent()) || '').replace(/\s+/g, ' ').trim();
        if (!text) continue;
        const href = await el.getAttribute('href');
        // Allow items without href (could be buttons) but prefer meaningful ones
        if (href && (href.startsWith('#') || href.startsWith('mailto:'))) continue;
        items.push({ text, href, element: el });
      }
      return items;
    } catch {
      return [];
    }
  }

  async getCategoryTexts() {
    try {
      const items = await this.getTopLevelCategories();
      return items.map((i) => i.text);
    } catch {
      return [];
    }
  }

  async findHeaderCategoryCandidates() {
    // Fallback: look for recognizable category links within header
    const header = await this.findNavigationMenu();
    const patterns =
      /(knife|knives|pistol|rifle|smg|shotgun|heavy|glove|sticker|agent|category|weapon)/i;
    const anchors = await header.locator('a, button, [role="link"], [role="menuitem"]').all();
    const results = [];
    for (const el of anchors) {
      const isVisible = await el.isVisible().catch(() => false);
      if (!isVisible) continue;
      const text = ((await el.textContent()) || '').replace(/\s+/g, ' ').trim();
      const href = await el.getAttribute('href');
      if ((text && patterns.test(text)) || (href && patterns.test(href))) {
        results.push({ text, href, element: el });
      }
    }
    return results;
  }

  async getVisibleCategories(minCount = 1, timeoutMs = 5000) {
    const start = Date.now();
    let last = [];
    while (Date.now() - start < timeoutMs) {
      // Try primary
      const primary = await this.getTopLevelCategories();
      // Try fallback
      const fallback = await this.findHeaderCategoryCandidates();
      const merged = [...primary];
      // Merge fallback by href/text uniqueness
      const seen = new Set(merged.map((i) => `${i.text}|${i.href || ''}`));
      for (const f of fallback) {
        const key = `${f.text}|${f.href || ''}`;
        if (!seen.has(key)) {
          merged.push(f);
          seen.add(key);
        }
      }
      last = merged;
      if (merged.length >= minCount) return merged;
      await this.page.waitForTimeout(200);
    }
    return last;
  }

  async hoverOverCategory(categoryText) {
    const category = this.topLevelCategories.filter({ hasText: categoryText }).first();
    await category.hover();
  }

  async isDropdownVisible() {
    try {
      return await this.categoryDropdowns.first().isVisible({ timeout: 2000 });
    } catch {
      return false;
    }
  }

  async getSubcategories() {
    try {
      const subcategories = await this.subcategoryLinks.all();
      return await Promise.all(
        subcategories.map(async (subcategory) => ({
          text: await subcategory.textContent(),
          href: await subcategory.getAttribute('href'),
          element: subcategory,
        }))
      );
    } catch {
      return [];
    }
  }

  async clickCategory(categoryText) {
    const category = this.topLevelCategories.filter({ hasText: categoryText }).first();
    await category.click({ trial: false });
  }

  async clickSubcategory(subcategoryText) {
    const subcategory = this.subcategoryLinks.filter({ hasText: subcategoryText }).first();
    await subcategory.click({ trial: false });
  }

  async getNavigationMenuStyles() {
    try {
      return await this.navigationMenu.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return {
          fontSize: styles.fontSize,
          fontFamily: styles.fontFamily,
          color: styles.color,
          backgroundColor: styles.backgroundColor,
          padding: styles.padding,
          margin: styles.margin,
          display: styles.display,
          flexDirection: styles.flexDirection,
        };
      });
    } catch {
      return null;
    }
  }

  async getCategoryHoverStyles(categoryText) {
    try {
      const category = this.topLevelCategories.filter({ hasText: categoryText }).first();
      return await category.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return {
          color: styles.color,
          backgroundColor: styles.backgroundColor,
          textDecoration: styles.textDecoration,
          transform: styles.transform,
        };
      });
    } catch {
      return null;
    }
  }

  async isMobileMenuToggleVisible() {
    try {
      return await this.mobileMenuToggle.isVisible({ timeout: 5000 });
    } catch {
      return false;
    }
  }

  async clickMobileMenuToggle() {
    await this.mobileMenuToggle.click();
  }

  async isMobileMenuVisible() {
    try {
      return await this.mobileMenu.isVisible({ timeout: 2000 });
    } catch {
      return false;
    }
  }

  async getMobileMenuCategories() {
    try {
      const categories = await this.mobileMenu.locator('a, .nav-link, .menu-item').all();
      return await Promise.all(
        categories.map(async (category) => ({
          text: await category.textContent(),
          href: await category.getAttribute('href'),
          element: category,
        }))
      );
    } catch {
      return [];
    }
  }

  async navigateWithKeyboard() {
    // Tab through navigation elements
    await this.page.keyboard.press('Tab');
    await this.page.keyboard.press('Tab');
    await this.page.keyboard.press('Tab');
  }

  async getFocusedElement() {
    return await this.page.evaluate(() => document.activeElement);
  }

  async isElementFocused(selector) {
    const focusedElement = await this.getFocusedElement();
    return await this.page.evaluate(
      (focused, selector) => {
        const element = document.querySelector(selector);
        return element && element === focused;
      },
      focusedElement,
      selector
    );
  }
}
