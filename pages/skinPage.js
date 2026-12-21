import { BasePage } from './base.page';
import { expect } from '@playwright/test';

export class SkinPage extends BasePage {
  constructor(page) {
    super(page);

    this.exteriorLabel = page.getByText('Regular exterior', { exact: false });
    this.statTrakBadge = page.getByText('StatTrak™');
    this.souvenirBadge = page.getByText('Souvenir');
  }

  getTitleLocator(name) {
    return this.page.getByRole('heading', { name });
  }

  async assertCommonInfoFromApi(skin) {
    const expectedName = skin.marketHashName || skin.displayName || '';

    const normalized = expectedName.replace(/\s+/g, ' ').trim();

    await expect(
      this.page.getByRole('heading', { name: new RegExp(normalized, 'i') })
    ).toBeVisible();
  }

  async assertExteriorBlock(hasExterior) {
    if (hasExterior) {
      await expect(this.exteriorLabel).toBeVisible();
    } else {
      await expect(this.exteriorLabel).toHaveCount(0);
    }
  }

  async assertStatTrakBlock(isStatTrak) {
    if (isStatTrak) {
      await expect(this.statTrakBadge).toBeVisible();
    } else {
      await expect(this.statTrakBadge).toHaveCount(0);
    }
  }

  async assertSouvenirBlock(isSouvenir) {
    if (isSouvenir) {
      await expect(this.souvenirBadge).toBeVisible();
    } else {
      await expect(this.souvenirBadge).toHaveCount(0);
    }
  }
}
