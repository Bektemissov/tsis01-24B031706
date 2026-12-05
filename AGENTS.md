# Agent instructions

## Scope

Personal website of Iskander Bektemissov for TSIS #01: one static page (`src/index.html`) with sections
intro, education, subjects, projects, activities, plans, contact, privacy, and `src/404.html`.
Three languages: Kazakh (`kk`), Russian (`ru`), English (`en`). No login, forms, cookies, analytics or database.

Only facts supplied by the author may appear on the site. Do not invent achievements, dates, cities, grades or links.
Never add phone numbers, e-mail, address, grades, documents or photos.

## Commands

```bash
npm install                     # dev tools only; nothing in node_modules is uploaded
npm test                        # 33 Playwright checks; must stay green
npm run serve                   # local preview of src/ on http://127.0.0.1:8080/
node tools/render-diagrams.js   # re-render docs/diagrams after editing a .mmd file
```

## Conventions

- All visible text lives in `src/js/i18n.js`; every key must exist in `kk`, `ru` and `en` (test T-07). HTML keeps the English text as a fallback and marks it with `data-i18n="key"`.
- Insert text with `textContent` only. No `innerHTML`, no inline `<script>`, `<style>`, `style=` or `on*=` attributes (CSP `default-src 'self'`).
- No frameworks, web fonts, CDNs or external requests. Colours and fonts are CSS variables at the top of `style.css`.
- The host caches CSS and JS for 30 days: when a CSS or JS file changes, raise `?v=N` on all four CSS/JS links in both HTML files (test T-32).
- Links open in the same tab (no `target="_blank"`); lists with hidden bullets get `role="list"`; the language buttons' `aria-label` starts with the visible text (T-33 … T-36).
- Keep the course markers: `data-testid="lang-kk|lang-ru|lang-en|menu"` and the eight `data-section` values.
- Every animation must be disabled by `prefers-reduced-motion`. Text contrast at least 4.5:1.
- Commits: small, meaningful messages in English; author is Iskander Bektemissov.

## Acceptance criteria

A change is done when:
1. `npm test` passes (33/33) and no new console errors appear.
2. The page works at 375 px and 1280 px in all three languages without horizontal scrolling.
3. New text exists in all three languages and was read by the author.
4. No secret or private data is added, including in commit history.
5. After upload, the live site is checked over HTTPS (see docs/06_deployment.md).

- Public repository: no secrets or private data.
- All hosting platforms, URLs and assets use HTTPS.
