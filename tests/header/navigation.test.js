import { test, expect } from '../../fixtures/base.fixture.js';
import {
  BASE_PAGE,
  TOP_LEVEL_CATEGORIES,
  DROPDOWNS,
  DESKTOP_VIEWPORT,
  BREAKPOINTS,
} from '../../data/header.data.js';

test.use({ viewport: DESKTOP_VIEWPORT });

/**
 * Checklist: Main Page → Header → Header Menu Navigation (1.9–1.16) + mobile menu (1.17 in v2 of the checklist)
 */
test.describe('Header › Menu navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_PAGE);
  });

  test('1.9 All top-level categories are visible in the header', async ({ header }) => {
    for (const { qa, label } of TOP_LEVEL_CATEGORIES) {
      await expect(header.categoryItem(qa), `category "${label}"`).toBeVisible();
      await expect(header.categoryLabel(qa)).toHaveText(label, { ignoreCase: true });
    }
  });

  test('1.10 Categories are displayed in the documented order', async ({ header }) => {
    expect(await header.topLevelQaOrder()).toEqual(TOP_LEVEL_CATEGORIES.map((c) => c.qa));
    const labels = (await header.topLevelLabels()).map((l) => l.toLowerCase());
    expect(labels).toEqual(TOP_LEVEL_CATEGORIES.map((c) => c.label.toLowerCase()));
  });

  test('1.10 Top-level items are laid out left-to-right on one line', async ({ header }) => {
    const boxes = [];
    for (const { qa } of TOP_LEVEL_CATEGORIES)
      boxes.push(await header.categoryItem(qa).boundingBox());
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i].x).toBeGreaterThan(boxes[i - 1].x);
      expect(Math.abs(boxes[i].y - boxes[0].y)).toBeLessThan(4);
    }
  });

  test('1.11 Dropdowns are closed by default', async ({ header }) => {
    for (const { qa } of DROPDOWNS) {
      await expect(header.categoryDropdown(qa)).toBeHidden();
    }
  });

  test('1.11 Moving the pointer away closes the dropdown', async ({ page, header }) => {
    await header.openDropdown('knives');
    await page.mouse.move(5, 500);
    await expect(header.categoryDropdown('knives')).toBeHidden();
  });

  test('1.11 Only one dropdown is open at a time', async ({ header }) => {
    await header.openDropdown('pistols');
    await header.openDropdown('gloves');
    await expect(header.categoryDropdown('pistols')).toBeHidden();
    await expect(header.categoryDropdown('gloves')).toBeVisible();
  });

  test('1.11 "Tools" is a plain link without a dropdown', async ({ page, header }) => {
    await expect(header.categoryDropdown('tools')).toHaveCount(0);
    await header.categoryLabel('tools').click();
    await expect(page).toHaveURL(/\/en\/tools\/?$/);
  });

  for (const dd of DROPDOWNS) {
    const label = TOP_LEVEL_CATEGORIES.find((c) => c.qa === dd.qa).label;

    test.describe(`${label}`, () => {
      test(`1.11 Hovering "${label}" opens its dropdown`, async ({ header }) => {
        await header.openDropdown(dd.qa);
        await expect(header.dropdownLinks(dd.qa).first()).toBeVisible();
      });

      test(`1.12 "${label}" dropdown contains all related subcategories`, async ({ header }) => {
        await header.openDropdown(dd.qa);
        const links = await header.dropdownLinkData(dd.qa);
        const names = links.map((l) => l.name);

        expect(links.length).toBeGreaterThanOrEqual(dd.minItems);
        for (const { name } of dd.all) expect(names, `"${name}" link`).toContain(name);
        for (const item of dd.items) expect(names, `"${item}" subcategory`).toContain(item);

        // no duplicates, every link points into the expected section
        expect(new Set(links.map((l) => l.href)).size).toBe(links.length);
        for (const { name, href } of links) {
          expect(
            dd.pathPrefixes.some((p) => href.startsWith(p)),
            `"${name}" → ${href}`
          ).toBe(true);
        }
      });

      test(`1.12 "${label}" dropdown items have icons and readable labels`, async ({ header }) => {
        await header.openDropdown(dd.qa);
        const count = await header.dropdownLinks(dd.qa).count();
        for (let i = 0; i < Math.min(count, 10); i++) {
          const link = header.dropdownLinks(dd.qa).nth(i);
          await expect(link).not.toHaveText('');
        }
        const images = header.categoryDropdown(dd.qa).locator('img');
        expect(await images.count()).toBeGreaterThan(0);
      });

      for (const { name, path } of dd.all) {
        test(`1.13 "${name}" redirects to the category page`, async ({ page, header }) => {
          await header.openDropdown(dd.qa);
          await header.dropdownLink(dd.qa, name).click();
          await expect(page).toHaveURL(new RegExp(`${path}/?(\\?|$)`));
          await expect(header.breadcrumbCurrent).toBeVisible();
        });
      }

      test(`1.14 Subcategory "${dd.sample.name}" redirects to its page`, async ({
        page,
        header,
      }) => {
        await header.openDropdown(dd.qa);
        await header.dropdownLink(dd.qa, dd.sample.name).click();
        await expect(page).toHaveURL(new RegExp(`${dd.sample.path}/?(\\?|$)`));
        await expect(header.breadcrumbCurrent).toContainText(dd.sample.name.split(' ')[0], {
          ignoreCase: true,
        });
      });

      test(`1.13/1.14 Every "${label}" link opens an existing page (HTTP 200)`, async ({
        header,
        request,
      }) => {
        await header.openDropdown(dd.qa);
        const links = await header.dropdownLinkData(dd.qa);
        const broken = [];
        for (const { name, href } of links) {
          const res = await request.get(href);
          if (res.status() !== 200) broken.push(`${name} → ${href} (${res.status()})`);
        }
        expect(broken, 'broken menu links').toEqual([]);
      });
    });
  }

  test('1.15 Top-level labels share one typography style', async ({ header }) => {
    const styles = await header.topLevelItems.evaluateAll((items) =>
      items.map((li) => {
        const s = getComputedStyle(li.firstElementChild);
        return `${s.fontFamily}|${s.fontSize}|${s.fontWeight}|${s.textTransform}`;
      })
    );
    expect(new Set(styles).size).toBe(1);
    expect(styles[0]).toContain('uppercase');
  });

  test('1.15 Top-level items are evenly spaced', async ({ header }) => {
    const boxes = [];
    for (const { qa } of TOP_LEVEL_CATEGORIES)
      boxes.push(await header.categoryItem(qa).boundingBox());
    const gaps = boxes.slice(1).map((b, i) => b.x - (boxes[i].x + boxes[i].width));
    const min = Math.min(...gaps);
    const max = Math.max(...gaps);
    expect(max - min).toBeLessThanOrEqual(2);
  });

  test('1.15 Hover changes the label color', async ({ page, header }) => {
    const label = header.categoryLabel('rifles');
    const before = await label.evaluate((el) => getComputedStyle(el).color);
    await label.hover();
    await expect.poll(() => label.evaluate((el) => getComputedStyle(el).color)).not.toBe(before);
    await page.mouse.move(5, 500);
  });

  test('1.15 Dropdown item is highlighted on hover', async ({ header }) => {
    await header.openDropdown('rifles');
    const row = header.dropdownLink('rifles', 'AK-47').locator('div').first();
    const before = await row.evaluate((el) => getComputedStyle(el).backgroundColor);
    await row.hover();
    await expect
      .poll(() => row.evaluate((el) => getComputedStyle(el).backgroundColor))
      .not.toBe(before);
  });

  test('1.16 Logo and menu links are reachable with the keyboard', async ({ page }) => {
    const focused = [];
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab');
      focused.push(
        await page.evaluate(() => {
          const el = document.activeElement;
          return el?.closest('header')
            ? el.getAttribute('data-qa') || el.getAttribute('aria-label') || el.tagName
            : null;
        })
      );
    }
    expect(focused, 'logo is focusable').toContain('logo');
  });

  test('1.16 Category dropdown can be opened with the keyboard', async ({ page, header }) => {
    test.info().annotations.push({
      type: 'known issue',
      description:
        'Top-level categories are <span> elements without tabindex: dropdowns open only on mouse hover.',
    });
    test.fail();
    let opened = false;
    for (let i = 0; i < 15 && !opened; i++) {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter').catch(() => {});
      opened = await header.categoryDropdown('pistols').isVisible();
    }
    expect(opened).toBe(true);
  });
});

test.describe('Header › Desktop navigation breakpoint', () => {
  test(`Desktop navigation appears from ${BREAKPOINTS.desktopNav}px`, async ({ page, header }) => {
    await page.setViewportSize({ width: BREAKPOINTS.desktopNav - 1, height: 800 });
    await page.goto(BASE_PAGE);
    await expect(header.desktopNav).toBeHidden();
    await expect(header.mobileMenuToggle).toBeVisible();
    await page.setViewportSize({ width: BREAKPOINTS.desktopNav, height: 800 });
    await expect(header.desktopNav).toBeVisible();
    await expect(header.mobileMenuToggle).toHaveCount(0);
  });
});

test.describe('Header › Mobile menu (1.17)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_PAGE);
  });

  test('Burger menu is shown instead of the desktop navigation', async ({ header }) => {
    await expect(header.mobileMenuToggle).toBeVisible();
    await expect(header.desktopNav).toBeHidden();
    await expect(header.mobileNavPanel).toHaveCSS('opacity', '0');
  });

  test('Burger opens the menu with all top-level categories', async ({ header }) => {
    await header.openMobileMenu();
    const texts = await header.mobileNav
      .locator(':scope > ul > li')
      .evaluateAll((items) => items.map((li) => li.textContent.trim().toLowerCase()));
    expect(texts).toEqual(TOP_LEVEL_CATEGORIES.map((c) => c.label.toLowerCase()));
  });

  test('Mobile menu fits the screen width', async ({ page, header }) => {
    await header.openMobileMenu();
    const box = await header.mobileNav.boundingBox();
    expect(box.width).toBeLessThanOrEqual(page.viewportSize().width);
    expect(await header.hasHorizontalOverflow()).toBe(false);
  });

  test('Group with subgroups expands as an accordion', async ({ header }) => {
    await header.openMobileMenu();
    const toggle = header.mobileItem('Mid-Tier').locator('button[aria-expanded]').first();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(header.mobileItem('Mid-Tier').getByRole('link').first()).toBeVisible();
  });

  test('Mobile menu contains the language switcher', async ({ header }) => {
    await header.openMobileMenu();
    await expect(header.mobileNav.locator('[data-testid="language-selector"]')).toBeVisible();
  });

  test('Burger toggles the menu closed again', async ({ header }) => {
    await header.openMobileMenu();
    await header.mobileMenuToggle.click();
    await expect(header.mobileNavPanel).toHaveCSS('opacity', '0');
  });
});
