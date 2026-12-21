# SkinsWiki — E2E test automation (Playwright)

End-to-end UI tests for **SkinsWiki** ([wiki.skin.club](https://wiki.skin.club)) — a wiki of CS2 skins with search, categories, skin pages and multi-language support. Built with **Playwright + JavaScript** using the Page Object pattern, with stage/prod configs, linting and CI.

## What is covered

| Suite | File | What is checked |
|---|---|---|
| Header | `tests/header/` | **~200 data-driven tests** for checklist items 1.1–1.41: layout on 8 viewports, menu & all dropdown links (HTTP check of ~170 links), mobile menu, search (suggestions, results, edge cases, 15 languages), language switcher (all 15 locales, persistence), breadcrumbs on 15 page types. Known product issues are tracked as expected failures — see [HEADER_TESTS.md](HEADER_TESTS.md) |
| Skin page | `tests/skin-page.test.js` | Regular / StatTrak™ / Souvenir variants, music kits, exterior switcher |
| Search | `tests/search.test.js` | Search by `marketHashName` and opening the skin page from results |
| Categories | `tests/categoriesPages.test.js` | 27 category pages open correctly, including the "Others" menu |
| Languages | `tests/language.test.js` | 5 locales: translated homepage content, switching language updates URL and texts |
| Footer | `tests/footer.test.js` | Legal pages, contacts, sitemap, environment-specific links |

## Tech stack

- **Playwright Test** (JavaScript, ES modules) — Chromium, Firefox, WebKit, mobile Chrome/Safari, Edge, Google Chrome projects
- Page Object Model (`pages/`), custom fixtures (`fixtures/`), helpers and test data (`helpers/`, `data/`)
- Separate **stage / prod** configs selected with `TEST_ENV` (`configs/`)
- ESLint + Prettier, Husky pre-commit hook
- **GitHub Actions** CI in the official Playwright container: header suite runs on every change (results table in the job summary, HTML report as an artifact); all suites can be started manually. Stage is reachable only from the company network, so CI runs against production by default

## Project structure

```
configs/            stage / prod / header configs (base URLs, API URL)
data/               URL patterns and test data
fixtures/           Playwright fixtures
helpers/            navigation and skin helpers
pages/              Page Objects (BasePage, HeaderPage, SkinPage)
scripts/            CI helpers (results summary)
tests/              test suites
.github/workflows/  CI pipeline
```

## Running

```bash
npm ci
npx playwright install --with-deps

npm run test:stage        # all tests against stage
npm run test:prod         # all tests against production
npm run test:stage-ui     # Playwright UI mode
npm run test:header       # header suite only
npm run report            # open the last HTML report
```

## Authors

Team project. Contributors:
- **[MichaelN98](https://github.com/MichaelN98)** — header test suite (layout, navigation, search, languages, breadcrumbs), HeaderPage, fixtures, header CI workflow
- **Wizengamott** — project setup, configs, CI, skin page, search, categories, language and footer suites
- **OlexandrButenko** — maintenance
