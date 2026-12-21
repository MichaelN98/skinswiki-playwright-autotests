import { test, expect } from '@playwright/test';
import {
  pickRandomNonExcludedSkinWithRetry,
  classifySkin,
  getMusicKits,
  pickRandomStatTrakMusicKit,
  pickRandomStatTrakSkin,
  pickRandomSouvenirSkin,
} from '../helpers/skins';
import { openSkinPageViaHeaderSearch } from '../helpers/navigation';
import { SkinPage } from '../pages/skinPage';

test.describe('Skin page checks', () => {
  test.describe.configure({ retries: 2 });

  for (let i = 1; i <= 5; i++) {
    test(`Skins w/o excluded categories to have Regular exterior / Souvenir / StatTrack (run ${i})`, async ({
      page,
      request,
    }) => {
      const randomSkin = await pickRandomNonExcludedSkinWithRetry(request);
      const type = classifySkin(randomSkin);

      await openSkinPageViaHeaderSearch(page, randomSkin.marketHashName);

      const skinPage = new SkinPage(page);

      await skinPage.assertCommonInfoFromApi(randomSkin);
      await skinPage.assertExteriorBlock(type.hasExterior);
      await skinPage.assertStatTrakBlock(type.isStatTrak);
      await skinPage.assertSouvenirBlock(type.isSouvenir);
    });
  }

  test('Music kits to StatTrak', async ({ page, request }) => {
    const musicKits = await getMusicKits(request);
    const kit = pickRandomStatTrakMusicKit(musicKits);
    const baseName = kit.marketHashName || kit.displayName;
    const expectedStatTrakName = baseName.startsWith('StatTrak')
      ? baseName
      : `StatTrak™ ${baseName}`;

    await page.goto(`/en/items/${kit.slug}`);

    const toggle = page.locator('.h-\\[28px\\]');
    const hasToggle = (await toggle.count()) > 0;
    let expectedName;

    if (hasToggle) {
      await toggle.click();
      await page.waitForTimeout(2000);
      expectedName = expectedStatTrakName;
    } else {
      const isAlreadyStatTrak = baseName.startsWith('StatTrak');

      if (isAlreadyStatTrak) {
        expectedName = baseName;
      } else {
        expectedName = baseName;
      }
    }

    const normalize = (str) => String(str).toLowerCase().replace(/\s+/g, '').trim();

    const titleText = await page
      .getByRole('heading', { name: expectedName, exact: false })
      .innerText();
    expect(normalize(titleText)).toContain(normalize(expectedName));

    const breadcrumbText = await page.getByLabel('Breadcrumb').innerText();
    expect(normalize(breadcrumbText)).toContain(normalize(expectedName));
  });

  test('StatTrack skins to Regular exterior', async ({ page, request }) => {
    const statSkin = await pickRandomStatTrakSkin(request);

    await page.goto(`/en/items/${statSkin.slug}`);
    await page.waitForTimeout(2000);
    await expect(page.locator('h1')).toContainText('StatTrak');
    await expect(page.locator('div').filter({ hasText: /^St$/ }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Regular exterior' }).click();
    await page.waitForTimeout(1000);
    await expect(page.locator('h1')).not.toContainText('StatTrak');
    await expect(page.locator('div').filter({ hasText: /^St$/ }).first()).toHaveCount(0);
  });

  test('Souvenir skins to Regular exterior', async ({ page, request }) => {
    const souvenirSkin = await pickRandomSouvenirSkin(request);

    await page.goto(`/en/items/${souvenirSkin.slug}`);
    await page.waitForTimeout(2000);
    await expect(page.locator('h1')).toContainText('Souvenir');
    await expect(page.locator('div').filter({ hasText: /^Sv$/ }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Regular exterior' }).click();
    await page.waitForTimeout(1000);
    await expect(page.locator('h1')).not.toContainText('Souvenir');
    await expect(page.locator('div').filter({ hasText: /^Sv$/ }).first()).toHaveCount(0);
  });

  test('Exterior switcher for Souvenir skin', async ({ page, request }) => {
    const souvenirSkin = await pickRandomSouvenirSkin(request);

    await page.goto(`/en/items/${souvenirSkin.slug}`);
    await page.waitForTimeout(2000);
    await page.getByText('Field-Tested').click();
    await page.waitForTimeout(1000);
    expect(
      page.getByRole('navigation', { name: 'Breadcrumb' }).filter({ hasText: 'Field-Tested' })
    ).toBeVisible();
    expect(page.url().includes('field-tested'));
    expect(page.getByText('ExteriorField-Tested')).toBeVisible();

    await page.getByRole('button', { name: 'Regular exterior' }).click();
    await page.waitForTimeout(1000);
    await expect(page.locator('h1')).not.toContainText('Souvenir');
    await expect(page.locator('div').filter({ hasText: /^Sv$/ }).first()).toHaveCount(0);
    expect(
      page.getByRole('navigation', { name: 'Breadcrumb' }).filter({ hasText: 'Field-Tested' })
    ).toBeVisible();
    expect(page.url().includes('field-tested'));
    expect(page.getByText('ExteriorField-Tested')).toBeVisible();

    await page.getByText('Factory New').click();
    await page.waitForTimeout(1000);
    expect(
      page.getByRole('navigation', { name: 'Breadcrumb' }).filter({ hasText: 'Factory New' })
    ).toBeVisible();
    expect(page.url().includes('Factory New'));
    expect(page.getByText('ExteriorFactory New')).toBeVisible();
  });

  test('Exterior switcher for StatTrack skin', async ({ page, request }) => {
    const statSkin = await pickRandomStatTrakSkin(request);

    await page.goto(`/en/items/${statSkin.slug}`);
    await page.waitForTimeout(2000);
    await page.getByText('Minimal wear').click();
    await page.waitForTimeout(1000);
    expect(
      page.getByRole('navigation', { name: 'Breadcrumb' }).filter({ hasText: 'Minimal wear' })
    ).toBeVisible();
    expect(page.url().includes('Minimal wear'));
    expect(page.getByText('ExteriorMinimal wear')).toBeVisible();

    await page.getByRole('button', { name: 'Regular exterior' }).click();
    await page.waitForTimeout(1000);
    await expect(page.locator('h1')).not.toContainText('StatTrak');
    await expect(page.locator('div').filter({ hasText: /^St$/ }).first()).toHaveCount(0);
    expect(
      page.getByRole('navigation', { name: 'Breadcrumb' }).filter({ hasText: 'Minimal wear' })
    ).toBeVisible();
    expect(page.url().includes('Minimal wear'));
    expect(page.getByText('ExteriorMinimal wear')).toBeVisible();

    await page.getByText('Well-Worn').click();
    await page.waitForTimeout(1000);
    expect(
      page.getByRole('navigation', { name: 'Breadcrumb' }).filter({ hasText: 'Well-Worn' })
    ).toBeVisible();
    expect(page.url().includes('Well-Worn'));
    expect(page.getByText('ExteriorWell-Worn')).toBeVisible();
  });
});
