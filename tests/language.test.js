import { test, expect } from '@playwright/test';

const LANGUAGES = [
  {
    code: 'en',
    home: {
      headerCategoryKnives: 'Knives',
      headerCategoryPistols: 'Pistols',
      headerCategoryRifles: 'Rifles',
      headerCategorySniperRifles: 'Sniper Rifles',

      footerLinkPrivacy: 'Privacy Policy',
      footerLinkTermsOfService: 'Terms of Service',
      footerLinkCookiePolicy: 'Cookie Policy',
      footerLinkContacts: 'Contacts',

      sectionKnives: 'Go to knives category',
      sectionKnivesName: 'Knives',
      sectionShotguns: 'Go to shotguns category',
      sectionShotgunsName: 'Shotguns',
      sectionMachineGuns: 'Go to machineguns category',
      sectionMachineGunsName: 'Machine Guns',
      sectionGloves: 'Go to gloves category',
      sectionGlovesName: 'Gloves',

      heroSwitcherOne: 'CHECK THIS BANGER',
      heroSwitcherTwo: 'Skin.Club choice',
    },
  },
  {
    code: 'es',
    home: {
      headerCategoryKnives: 'Cuchillos',
      headerCategoryPistols: 'Pistolas',
      headerCategoryRifles: 'Fusiles',
      headerCategorySniperRifles: 'Fusiles de francotirador',

      footerLinkPrivacy: 'Política de Privacidad',
      footerLinkTermsOfService: 'Términos de servicio',
      footerLinkCookiePolicy: 'Política de cookies',
      footerLinkContacts: 'Contacto',

      sectionKnives: 'Go to knives category',
      sectionKnivesName: 'Cuchillos',
      sectionShotguns: 'Go to shotguns category',
      sectionShotgunsName: 'Escopetas',
      sectionMachineGuns: 'Go to machineguns category',
      sectionMachineGunsName: 'Ametralladoras',
      sectionGloves: 'Go to gloves category',
      sectionGlovesName: 'Guantes',

      heroSwitcherOne: 'MIRA ESTA JOYA',
      heroSwitcherTwo: 'Elección de Skin.Club',
    },
  },
  {
    code: 'ja',
    home: {
      headerCategoryKnives: 'ナイフ',
      headerCategoryPistols: 'ピストル',
      headerCategoryRifles: 'ライフル',
      headerCategorySniperRifles: 'スナイパーライフル',

      footerLinkPrivacy: 'プライバシーポリシー',
      footerLinkTermsOfService: '利用規約',
      footerLinkCookiePolicy: 'クッキーポリシー',
      footerLinkContacts: 'お問い合わせ',

      sectionKnives: 'Go to knives category',
      sectionKnivesName: 'ナイフ',
      sectionShotguns: 'Go to shotguns category',
      sectionShotgunsName: 'ショットガン',
      sectionMachineGuns: 'Go to machineguns category',
      sectionMachineGunsName: '機関銃',
      sectionGloves: 'Go to gloves category',
      sectionGlovesName: 'グローブ',

      heroSwitcherOne: 'これはヤバい、チェックして',
      heroSwitcherTwo: 'Skin.Clubのおすすめ',
    },
  },
  {
    code: 'zh-CN',
    home: {
      headerCategoryKnives: '匕首',
      headerCategoryPistols: '手枪',
      headerCategoryRifles: '步枪',
      headerCategorySniperRifles: '狙击步枪',

      footerLinkPrivacy: '隐私 政策',
      footerLinkTermsOfService: '服务条款',
      footerLinkCookiePolicy: 'Cookie政策',
      footerLinkContacts: '联系方式',

      sectionKnives: 'Go to knives category',
      sectionKnivesName: '匕首',
      sectionShotguns: 'Go to shotguns category',
      sectionShotgunsName: '霰弹枪',
      sectionMachineGuns: 'Go to machineguns category',
      sectionMachineGunsName: '机枪',
      sectionGloves: 'Go to gloves category',
      sectionGlovesName: '手套',

      heroSwitcherOne: '快来看看这个神作',
      heroSwitcherTwo: '选择皮肤.俱乐部',
    },
  },
  {
    code: 'fi',
    home: {
      headerCategoryKnives: 'Veitset',
      headerCategoryPistols: 'Pistoolit',
      headerCategoryRifles: 'Kivääri',
      headerCategorySniperRifles: 'Tarkka-ampuja',

      footerLinkPrivacy: 'Tietosuojakäytäntö',
      footerLinkTermsOfService: 'Käyttöehdot',
      footerLinkCookiePolicy: 'Evästeasetukset',
      footerLinkContacts: 'Yhteystiedot',

      sectionKnives: 'Go to knives category',
      sectionKnivesName: 'Veitset',
      sectionShotguns: 'Go to shotguns category',
      sectionShotgunsName: 'Haulikko',
      sectionMachineGuns: 'Go to machineguns category',
      sectionMachineGunsName: 'Konekiväärit',
      sectionGloves: 'Go to gloves category',
      sectionGlovesName: 'Hanska',

      heroSwitcherOne: 'Katso tämä huikea juttu',
      heroSwitcherTwo: 'Skin Clubin valinta',
    },
  },
  {
    code: 'de',
    home: {
      headerCategoryKnives: 'Messer',
      headerCategoryPistols: 'Pistolen',
      headerCategoryRifles: 'Gewehr',
      headerCategorySniperRifles: 'Scharfschützengewehr',

      footerLinkPrivacy: 'Datenschutzerklärung',
      footerLinkTermsOfService: 'Nutzungsbedingungen',
      footerLinkCookiePolicy: 'Cookie-Richtlinien',
      footerLinkContacts: 'Kontakt',

      sectionKnives: 'Go to knives category',
      sectionKnivesName: 'Messer',
      sectionShotguns: 'Go to shotguns category',
      sectionShotgunsName: 'Schrotflinten',
      sectionMachineGuns: 'Go to machineguns category',
      sectionMachineGunsName: 'Maschinengewehr',
      sectionGloves: 'Go to gloves category',
      sectionGlovesName: 'Handschuh',

      heroSwitcherOne: 'Schau dir das Highlight an',
      heroSwitcherTwo: 'Auswahl von Skin.Club',
    },
  },
];

async function closeCookieBanner(page) {
  await page.waitForTimeout(1000);
  const acceptButton = page.getByRole('img', { name: 'Accept button' });
  if (await acceptButton.isVisible().catch(() => false)) {
    await acceptButton.click();
  }
}

test.describe('Homepage language by direct URL', () => {
  test.describe.configure({ retries: 2 });
  for (const lang of LANGUAGES) {
    test(`/${lang.code} homepage shows correct translations`, async ({ page }) => {
      await page.goto(`/${lang.code}`);
      await closeCookieBanner(page);

      const mainNav = page.getByLabel('Main Navigation', { exact: true });

      await expect(
        mainNav.getByRole('heading', { name: lang.home.headerCategoryKnives })
      ).toBeVisible();
      await expect(
        mainNav.getByRole('heading', { name: lang.home.headerCategoryPistols })
      ).toBeVisible();
      await expect(
        mainNav.getByRole('heading', { name: lang.home.headerCategoryRifles, exact: true })
      ).toBeVisible();
      await expect(
        mainNav.getByRole('heading', { name: lang.home.headerCategorySniperRifles })
      ).toBeVisible();

      await expect(page.getByRole('link', { name: lang.home.footerLinkPrivacy })).toBeVisible();
      await expect(
        page.getByRole('link', { name: lang.home.footerLinkTermsOfService })
      ).toBeVisible();
      await expect(
        page.getByRole('link', { name: lang.home.footerLinkCookiePolicy })
      ).toBeVisible();
      await expect(
        page.getByRole('link', { name: lang.home.footerLinkContacts, exact: true })
      ).toBeVisible();

      await expect(page.getByRole('link', { name: lang.home.sectionKnives })).toHaveText(
        lang.home.sectionKnivesName
      );
      await expect(page.getByRole('link', { name: lang.home.sectionShotguns })).toHaveText(
        lang.home.sectionShotgunsName
      );
      await expect(page.getByRole('link', { name: lang.home.sectionMachineGuns })).toHaveText(
        lang.home.sectionMachineGunsName
      );
      await expect(page.getByRole('link', { name: lang.home.sectionGloves })).toHaveText(
        lang.home.sectionGlovesName
      );

      await expect(page.getByText(lang.home.heroSwitcherOne)).toBeVisible();
      await expect(page.getByText(lang.home.heroSwitcherTwo)).toBeVisible();
    });
  }
});

const FooterLanguageButtons = {
  en: 'Select English language',
  es: 'Select Spanish language',
  ja: 'Select Japanese language',
  'zh-CN': 'Select Chinese (Simplified)',
  fi: 'Select Finnish language',
  de: 'Select German language',
};

test.describe('Home page language switcher - footer', () => {
  test.describe.configure({ retries: 2 });
  for (const toLang of LANGUAGES.filter((l) => l.code !== 'en')) {
    test(`switch from EN to ${toLang.code} updates URL and translations`, async ({ page }) => {
      await page.goto('/en');
      await closeCookieBanner(page);

      await page.getByRole('button', { name: FooterLanguageButtons[toLang.code] }).click();
      await page.waitForTimeout(2000);

      const urlPattern = new RegExp(`\\/${toLang.code}(\\/)?$`);
      await expect(page).toHaveURL(urlPattern);

      const mainNav = page.getByLabel('Main Navigation', { exact: true });

      await expect(
        mainNav.getByRole('heading', { name: toLang.home.headerCategoryKnives })
      ).toBeVisible();
      await expect(
        mainNav.getByRole('heading', { name: toLang.home.headerCategoryPistols })
      ).toBeVisible();
      await expect(
        mainNav.getByRole('heading', { name: toLang.home.headerCategoryRifles, exact: true })
      ).toBeVisible();
      await expect(
        mainNav.getByRole('heading', { name: toLang.home.headerCategorySniperRifles })
      ).toBeVisible();

      await expect(page.getByRole('link', { name: toLang.home.footerLinkPrivacy })).toBeVisible();
      await expect(
        page.getByRole('link', { name: toLang.home.footerLinkTermsOfService })
      ).toBeVisible();
      await expect(
        page.getByRole('link', { name: toLang.home.footerLinkCookiePolicy })
      ).toBeVisible();
      await expect(
        page.getByRole('link', { name: toLang.home.footerLinkContacts, exact: true })
      ).toBeVisible();

      await expect(page.getByRole('link', { name: toLang.home.sectionKnives })).toHaveText(
        toLang.home.sectionKnivesName
      );
      await expect(page.getByRole('link', { name: toLang.home.sectionShotguns })).toHaveText(
        toLang.home.sectionShotgunsName
      );
      await expect(page.getByRole('link', { name: toLang.home.sectionMachineGuns })).toHaveText(
        toLang.home.sectionMachineGunsName
      );
      await expect(page.getByRole('link', { name: toLang.home.sectionGloves })).toHaveText(
        toLang.home.sectionGlovesName
      );

      await expect(page.getByText(toLang.home.heroSwitcherOne)).toBeVisible();
      await expect(page.getByText(toLang.home.heroSwitcherTwo)).toBeVisible();
    });
  }
});
