import { test, expect } from '@playwright/test';
import { BasePage } from '../pages/base.page.js';
import { URLs } from '../data/urls.js';

const categories = [
  { label: 'Knives', key: 'knives', title: 'Knife Skins' },
  { label: 'Pistols', key: 'pistols', title: 'Pistols Skins' },
  { label: 'SMGs', key: 'smgs', title: 'SMG Skins' },
  { label: 'Rifles', key: 'rifles', title: 'Rifle Skins' },
  { label: 'Sniper Rifles', key: 'sniperRifles', title: 'Sniper Rifle Skins' },
  { label: 'Shotguns', key: 'shotguns', title: 'Shotgun Skins' },
  { label: 'Machine Guns', key: 'machineguns', title: 'Machinegun Skins' },
  { label: 'Gloves', key: 'gloves', title: 'Glove Skins' },
];

const otherCategories = [
  { label: 'Collections', key: 'collections', title: 'Collections' },
  { label: 'Families', key: 'families', title: 'Families' },
  { label: 'Skin Rarity', key: 'skinRarity', title: 'Skin Rarity' },
  { label: 'Agents', key: 'agents', title: 'Agents' },
  { label: 'Agent Collections', key: 'agentCollections', title: 'Agent Collections' },
  { label: 'Stickers', key: 'stickers', title: 'Stickers' },
  { label: 'Tournament Stickers', key: 'tournamentStickers', title: 'Tournament Stickers' },
  { label: 'Sticker Capsules', key: 'stickerCapsules', title: 'Sticker Capsules' },
  { label: 'Autograph Capsules', key: 'autographCapsules', title: 'Autograph Capsules' },
  { label: 'Charms', key: 'charms', title: 'Charms' },
  { label: 'Charms Collections', key: 'charmsCollections', title: 'Charms Collections' },
  { label: 'Pins', key: 'pins', title: 'Pins' },
  { label: 'Pins Capsules', key: 'pinsCapsules', title: 'Pins Capsules' },
  { label: 'Music Kits', key: 'musicKits', title: 'Music Kits' },
  { label: 'Music Kit Boxes', key: 'musicKitBoxes', title: 'Music Kit Boxes' },
  { label: 'Graffiti', key: 'graffiti', title: 'Graffiti' },
  { label: 'Graffiti Boxes', key: 'graffitiBoxes', title: 'Graffiti Boxes' },
  { label: 'Patches', key: 'patches', title: 'Patches' },
  { label: 'Patch Packs', key: 'patchPacks', title: 'Patch Packs' },
];

test.describe('Category pages open from header', () => {
  let basePage;
  let nav;

  test.beforeEach(async ({ page }) => {
    basePage = new BasePage(page);
    await basePage.goto('/en');
    await page.waitForTimeout(1000);

    const acceptButton = page.locator("img[aria-label='Accept button']");
    if (await acceptButton.isVisible()) {
      await acceptButton.click();
      await expect(acceptButton).toBeHidden({ timeout: 5000 });
    }

    nav = page.getByLabel('Main Navigation', { exact: true });
    await expect(nav).toBeVisible();
  });

  //   Categories
  for (const { label, key, title } of categories) {
    test(`${label} page opens`, async ({ page }) => {
      const categoryItem = nav.locator('li', { hasText: label }).first();
      await categoryItem.hover();
      const firstSubLink = categoryItem.locator('ul li a').first();
      await firstSubLink.waitFor({ state: 'visible', timeout: 3000 });
      await firstSubLink.click();
      await page.mouse.move(0, 0);
      await page.waitForTimeout(1000);

      await expect(page).toHaveURL(URLs[key]);
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
    });
  }

  //   Other categories
  for (const { label, key, title } of otherCategories) {
    test(`Others → ${label} page opens`, async ({ page }) => {
      const othersItem = nav.locator('li', { hasText: 'Other' }).first();
      await othersItem.hover();
      await page.waitForTimeout(300);
      const link = othersItem.getByRole('link', { name: label, exact: true });
      await link.waitFor({ state: 'visible', timeout: 3000 });
      await link.click();
      await page.mouse.move(0, 0);
      await page.waitForTimeout(1500);

      await expect(page).toHaveURL(URLs[key]);
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    });
  }
});
