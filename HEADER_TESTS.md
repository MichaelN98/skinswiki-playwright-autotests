# Header test suite

Automated coverage of the **Header** chapter of the SkinsWiki MVP checklist (items **1.1–1.41**):
general layout, menu navigation, search, language settings and breadcrumbs.

- **~200 tests** in `tests/header/`, data-driven from `data/header.data.js`
- Page Object: `pages/header.page.js` (selectors use the app's `data-qa` / `data-testid` / ARIA attributes)
- Fixtures: `fixtures/base.fixture.js` — cookies accepted, locale reset to `en` before every test, JS error collector
- CI: `.github/workflows/header-tests.yml` — official Playwright container, 4 workers, results table in the job summary.
  Runs against **production** by default: stage answers HTTP 403 to GitHub runners (company network only). Stage can be chosen in a manual run.

The app uses custom breakpoints: desktop navigation from **1310px** (burger menu below), search field always expanded from **1920px** (collapsed behind a toggle below). The suite runs at 1440×900 by default; responsive tests cover 8 viewports.

## Running

```bash
npm run test:header          # whole header suite on stage
npm run test:header-ui       # Playwright UI mode
npx playwright test tests/header/search.test.js     # one file
npx playwright test tests/header -g "1.29"          # one checklist item
TEST_ENV=prod npx playwright test tests/header      # against production
```

## Coverage

| File | Checklist | What is checked |
|---|---|---|
| `layout.test.js` | 1.1–1.8 | fixed header, show-on-scroll-up, logo position / image / redirect from 4 page types, search and language placement, element order in one row, full width & z-index, usability after scroll, **8 viewports** (2K → 360px) with desktop/burger layout, inline/collapsed search, no horizontal overflow; exact 1310px breakpoint |
| `navigation.test.js` | 1.9–1.17 | 9 top-level categories and their order, dropdowns closed by default / open on hover / close on leave / one at a time; for **each of 8 dropdowns**: full list of subcategories, no duplicates, links stay in the section, icons, "All …" link and a subcategory click-through, **HTTP 200 for every menu link (~170 links)**; typography, spacing, hover colours; keyboard access; mobile burger menu, accordion groups, language switcher in the menu |
| `search.test.js` | 1.17–1.26 | toggle, input size, placeholder, 100-char limit, no suggestions for 1 char, suggestions from 2 chars, live update, relevance, suggestion click, Enter / button / "All search results", empty query, full / partial / case-insensitive terms, "No results", punctuation, XSS string never executed, `%` / `_` wildcards, result cards (title, image, price, link), query in breadcrumb, suggestions close on outside click / clear; **search in all 15 languages** |
| `language.test.js` | 1.27–1.34 | dropdown present / opens / closes, 15 languages in documented order, native names, flags, current language disabled, cookie + persistence after reload, root redirect and logo, links keep the locale, no JS errors / 5xx while switching, header layout with long names; **switch to each of 14 languages**: URL, `<html lang>`, translated menu, breadcrumbs, placeholder; untranslated item names stay English, unknown locale doesn't crash |
| `breadcrumbs.test.js` | 1.35–1.41 | absent on Home and 4 special pages; present on all category pages and search; for 9 pages (category, subcategory, skin with subcategory, items without subcategory): exact structure and links, only the current page is not a link, current page styled differently, click on previous crumb; visible breadcrumbs match schema.org `BreadcrumbList`; Home crumb |

## Known issues (tests marked `test.fail()`)

These checks follow the checklist and currently fail on stage. They are kept as *expected failures* with an annotation,
so the suite stays green and Playwright reports them as soon as the behaviour changes.

| Item | Expected (checklist) | Actual |
|---|---|---|
| 1.1 / 1.7 | Header stays fixed on scroll | Header slides away on scroll down, returns on scroll up |
| 1.4 | Search field in the center of the header | Search opens on the right, next to the language switcher |
| 1.16 | Header menu is accessible via keyboard | Categories are `<span>`s without `tabindex`; dropdowns open only on hover |
| 1.18 | Max 100 characters in search | Input has no limit |
| 1.24 | Unknown query → "No results" | `%` and `_%_` return 50 unrelated items — LIKE wildcards are not escaped |

`1.34` (loader near the language icon) is `test.fixme()` — the loader has no stable selector yet.

Not automated (visual comparison with Figma): 1.6 / 1.15 / 1.19 are covered by geometry and computed-style checks only.
