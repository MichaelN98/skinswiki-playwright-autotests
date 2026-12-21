import { test as base, expect } from '@playwright/test';
import { HeaderPage } from '../pages/header.page.js';
import { DEFAULT_LOCALE } from '../data/header.data.js';

/**
 * Shared fixtures:
 *  - every test starts with cookies accepted (no cookie banner overlay) and the default locale,
 *    so language preference from one test never leaks into another;
 *  - `header` gives a ready HeaderPage object;
 *  - `pageErrors` collects uncaught JS errors on the page (used to detect UI glitches).
 */
export const test = base.extend({
  context: async ({ context, baseURL }, use) => {
    await context.addCookies([
      { name: 'isAcceptCookies', value: 'true', url: baseURL },
      { name: 'locale-preference', value: DEFAULT_LOCALE, url: baseURL },
    ]);
    await use(context);
  },

  header: async ({ page }, use) => {
    await use(new HeaderPage(page));
  },

  pageErrors: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await use(errors);
  },
});

export { expect };
