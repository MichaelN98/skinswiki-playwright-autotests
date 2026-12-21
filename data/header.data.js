/**
 * Test data for the header suite (checklist "Wiki checklist → Main Page → Header", items 1.1–1.41).
 * Expected values reflect the product documentation / current stage build.
 */

export const DEFAULT_LOCALE = 'en';

/** Page used for header checks that need the header search (it is collapsed behind a toggle). */
export const BASE_PAGE = '/en/rifles';

/** 1.9 / 1.10 — top-level menu items in documented order. `qa` is the `data-qa` suffix. */
export const TOP_LEVEL_CATEGORIES = [
  { qa: 'pistols', label: 'Pistols' },
  { qa: 'mid-tier', label: 'Mid-Tier' },
  { qa: 'rifles', label: 'Rifles' },
  { qa: 'sniper-rifles', label: 'Sniper Rifles' },
  { qa: 'knives', label: 'Knives' },
  { qa: 'gloves', label: 'Gloves' },
  { qa: 'containers', label: 'Cases' },
  { qa: 'other', label: 'Other' },
  { qa: 'tools', label: 'Tools', href: '/en/tools' },
];

/**
 * 1.11–1.14 — dropdown contents.
 * `all`     – "All …" links leading to category pages
 * `items`   – subcategories that must be present (subset, so new items don't break the test)
 * `minItems`– minimal number of links in the dropdown
 * `pathPrefixes` – every link in the dropdown must start with one of these
 * `sample`  – subcategory used for the click-through test
 */
export const DROPDOWNS = [
  {
    qa: 'pistols',
    all: [{ name: 'All Pistols', path: '/en/pistols' }],
    items: [
      'CZ75-Auto',
      'Desert Eagle',
      'Dual Berettas',
      'Five-SeveN',
      'Glock-18',
      'P2000',
      'P250',
      'R8 Revolver',
      'Tec-9',
      'USP-S',
      'Zeus x27',
    ],
    minItems: 12,
    pathPrefixes: ['/en/pistols'],
    sample: { name: 'Desert Eagle', path: '/en/pistols/desert-eagle' },
  },
  {
    qa: 'mid-tier',
    all: [
      { name: 'All SMGs', path: '/en/smgs' },
      { name: 'All Shotguns', path: '/en/shotguns' },
      { name: 'All Machine Guns', path: '/en/machineguns' },
    ],
    items: [
      'MAC-10',
      'MP5-SD',
      'MP-7',
      'MP9',
      'P90',
      'PP-Bizon',
      'UMP-45',
      'MAG-7',
      'Nova',
      'Sawed-off',
      'XM1014',
      'M249',
      'Negev',
    ],
    minItems: 16,
    pathPrefixes: ['/en/smgs', '/en/shotguns', '/en/machineguns'],
    sample: { name: 'MP9', path: '/en/smgs/mp9' },
  },
  {
    qa: 'rifles',
    all: [{ name: 'All Rifles', path: '/en/rifles' }],
    items: ['AK-47', 'AUG', 'FAMAS', 'Galil AR', 'M4A1-S', 'M4A4', 'SG 553'],
    minItems: 8,
    pathPrefixes: ['/en/rifles'],
    sample: { name: 'AK-47', path: '/en/rifles/ak-47' },
  },
  {
    qa: 'sniper-rifles',
    all: [{ name: 'All Sniper Rifles', path: '/en/sniper-rifles' }],
    items: ['AWP', 'G3SG1', 'SCAR-20', 'SSG-08'],
    minItems: 5,
    pathPrefixes: ['/en/sniper-rifles'],
    sample: { name: 'AWP', path: '/en/sniper-rifles/awp' },
  },
  {
    qa: 'knives',
    all: [{ name: 'All Knives', path: '/en/knives' }],
    items: [
      'Bayonet',
      'Bowie Knife',
      'Butterfly Knife',
      'Classic Knife',
      'Falchion Knife',
      'Flip Knife',
      'Gut Knife',
      'Huntsman Knife',
      'Karambit',
      'Kukri Knife',
      'M9 Bayonet',
      'Navaja Knife',
      'Nomad Knife',
      'Paracord Knife',
      'Shadow Daggers',
      'Skeleton Knife',
      'Stiletto Knife',
      'Survival Knife',
      'Talon Knife',
      'Ursus Knife',
    ],
    minItems: 21,
    pathPrefixes: ['/en/knives'],
    sample: { name: 'Karambit', path: '/en/knives/karambit' },
  },
  {
    qa: 'gloves',
    all: [{ name: 'All Gloves', path: '/en/gloves' }],
    items: [
      'Bloodhound Gloves',
      'Broken Fang Gloves',
      'Driver Gloves',
      'Hand Wraps',
      'Hydra Gloves',
      'Moto Gloves',
      'Specialist Gloves',
      'Sport Gloves',
    ],
    minItems: 9,
    pathPrefixes: ['/en/gloves'],
    sample: { name: 'Sport Gloves', path: '/en/gloves/sport-gloves' },
  },
  {
    qa: 'containers',
    all: [{ name: 'All Cases', path: '/en/containers' }],
    items: [
      'Chroma Case',
      'Clutch Case',
      'Dreams & Nightmares Case',
      'Kilowatt Case',
      'Recoil Case',
    ],
    minItems: 40,
    pathPrefixes: ['/en/containers'],
    sample: { name: 'Kilowatt Case', path: '/en/containers/kilowatt-case' },
  },
  {
    qa: 'other',
    all: [],
    items: [
      'Collections',
      'Families',
      'Skin Rarity',
      'Skins by color',
      'Pro Loadouts',
      'Agents',
      'Agent Collections',
      'Stickers',
      'Tournament Stickers',
      'Sticker Capsules',
      'Autograph Capsules',
      'Pets',
      'Pet Breeds',
      'Charms',
      'Charms Collections',
      'Pins',
      'Pins Capsules',
      'Music Kits',
      'Music Kit Boxes',
      'Graffiti',
      'Graffiti Boxes',
      'Patches',
      'Patch Packs',
    ],
    minItems: 23,
    pathPrefixes: ['/en/'],
    sample: { name: 'Stickers', path: '/en/stickers' },
  },
];

/** 1.28 / 1.32 — supported locales and their native names in the dropdown. */
export const LOCALES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'de', name: 'Deutsch' },
  { code: 'fr', name: 'Français' },
  { code: 'it', name: 'Italiano' },
  { code: 'pl', name: 'Polski' },
  { code: 'pt-br', name: 'Português Brasileiro' },
  { code: 'tr', name: 'Türkçe' },
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'zh-cn', name: '简体中文' },
  { code: 'zh-tw', name: '繁體中文' },
  { code: 'ja', name: '日本語' },
  { code: 'ko', name: '한국어' },
  { code: 'th', name: 'ไทย' },
  { code: 'fi', name: 'Suomi' },
];

/**
 * Breakpoints of the frontend (custom Tailwind config):
 *  - `lg`  = 1310px — desktop navigation is shown, below it the burger menu;
 *  - `xxl` = 1920px — search field is always expanded, below it it is collapsed behind a toggle.
 */
export const BREAKPOINTS = { desktopNav: 1310, inlineSearch: 1920 };

/** Default desktop viewport for the header suite. */
export const DESKTOP_VIEWPORT = { width: 1440, height: 900 };

/** 1.8 — viewports. */
export const VIEWPORTS = {
  desktop2k: { width: 2560, height: 1440, layout: 'desktop', search: 'inline' },
  desktopFullHd: { width: 1920, height: 1080, layout: 'desktop', search: 'inline' },
  desktopHd: { width: 1440, height: 900, layout: 'desktop', search: 'toggle' },
  desktopMin: { width: 1310, height: 800, layout: 'desktop', search: 'toggle' },
  laptop: { width: 1280, height: 800, layout: 'mobile', search: 'toggle' },
  tablet: { width: 768, height: 1024, layout: 'mobile', search: 'toggle' },
  mobile: { width: 390, height: 844, layout: 'mobile', search: 'toggle' },
  mobileSmall: { width: 360, height: 740, layout: 'mobile', search: 'toggle' },
};

/** 1.21–1.25 — search data. */
export const SEARCH = {
  maxLength: 100,
  minCharsForSuggestions: 2,
  validTerm: 'Dragon Lore',
  partialTerm: 'drag',
  partialExpected: /dragon/i,
  suggestionTerm: 'm4a4',
  unknownTerm: 'qwzxqwzxqq',
  /** term that exists in every locale (weapon names are not translated) */
  multiLangTerm: 'AK-47',
};

/**
 * 1.35–1.41 — breadcrumbs.
 * `trail` = expected links before the current item ([label, path]); `current` = regexp for the last item.
 */
export const BREADCRUMB_PAGES = {
  withoutBreadcrumbs: [
    { name: 'Homepage', path: '/en' },
    { name: 'Privacy Policy', path: '/en/privacy-policy' },
    { name: 'Terms of Service', path: '/en/terms-of-service' },
    { name: 'Cookie Policy', path: '/en/cookie-policy' },
    { name: 'Contacts', path: '/en/contacts' },
  ],
  withBreadcrumbs: [
    {
      type: 'category',
      path: '/en/knives',
      trail: [['Home', '/en']],
      current: /knife/i,
    },
    {
      type: 'category',
      path: '/en/stickers',
      trail: [['Home', '/en']],
      current: /stickers/i,
    },
    {
      type: 'subcategory',
      path: '/en/knives/karambit',
      trail: [
        ['Home', '/en'],
        ['Knives', '/en/knives'],
      ],
      current: /karambit/i,
    },
    {
      type: 'subcategory',
      path: '/en/rifles/ak-47',
      trail: [
        ['Home', '/en'],
        ['Rifles', '/en/rifles'],
      ],
      current: /ak-47/i,
    },
    {
      type: 'skin (Home → Category → Subcategory → Skin)',
      path: '/en/skin/karambit-doppler',
      trail: [
        ['Home', '/en'],
        ['Knives', '/en/knives'],
        ['Karambit', '/en/knives/karambit'],
      ],
      current: /karambit \| doppler/i,
    },
    {
      type: 'skin (Home → Category → Subcategory → Skin)',
      path: '/en/skin/sport-gloves-hedge-maze',
      trail: [
        ['Home', '/en'],
        ['Gloves', '/en/gloves'],
        ['Sport Gloves', '/en/gloves/sport-gloves'],
      ],
      current: /sport gloves \| hedge maze/i,
    },
    {
      type: 'item without subcategory (Home → Category → Item)',
      path: '/en/items/sticker-howling-dawn',
      trail: [
        ['Home', '/en'],
        ['Stickers', '/en/stickers'],
      ],
      current: /howling dawn/i,
    },
    {
      type: 'item without subcategory (Home → Category → Item)',
      path: '/en/items/music-kit-knock2-dashstar',
      trail: [
        ['Home', '/en'],
        ['Music Kits', '/en/music-kits'],
      ],
      current: /knock2/i,
    },
    {
      type: 'item without subcategory (Home → Category → Item)',
      path: '/en/items/cmdr-frank-wet-sox-baroud-seal-frogman',
      trail: [
        ['Home', '/en'],
        ['Agents', '/en/agents'],
      ],
      current: /seal frogman/i,
    },
  ],
};
