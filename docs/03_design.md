# Design

## Sitemap and wireframes

The site is **one page with anchored sections** plus a **404 page**.

![Sitemap](diagrams/sitemap.png)

Source: [diagrams/sitemap.mmd](diagrams/sitemap.mmd)

| Low-fidelity wireframe — desktop | Low-fidelity wireframe — mobile (menu closed / open) |
| --- | --- |
| ![Desktop wireframe](diagrams/wireframe-desktop.png) | ![Mobile wireframe](diagrams/wireframe-mobile.png) |

Sources: [wireframe-desktop.svg](diagrams/wireframe-desktop.svg), [wireframe-mobile.svg](diagrams/wireframe-mobile.svg).

**Visual direction ("pit lane").** The author's interests are cars, automotive engineering and sport, so the look borrows from
motorsport timing screens: graphite background, one signal-orange accent, condensed upper-case headings, small monospace
labels like telemetry, a checkered strip under the first screen and numbered sections 01–06. The layout uses rows,
lines and a timeline instead of a card grid. There are no photos.

## UML diagrams

**Sequence diagram — switching the language** ([source](diagrams/sequence-language-switch.mmd)):

![Sequence diagram](diagrams/sequence-language-switch.png)

**Component diagram** ([source](diagrams/components.mmd)):

![Component diagram](diagrams/components.png)

## Architecture and page structure

Static site, no build step, no server code, no dependencies at run time.

| File | Role |
| --- | --- |
| `src/index.html` | Semantic page: `header` (logo, `nav`, language buttons, menu button), `main` with 6 `section`s, `footer`. English text is written in the HTML. |
| `src/404.html` | Error page with the same header and language buttons; absolute paths so it works at any address |
| `src/css/style.css` | All styling: colour variables, layout (CSS grid), mobile menu, animations, reduced-motion rules |
| `src/js/i18n.js` | The only place with text: `window.I18N = { kk, ru, en }`, 89 keys each |
| `src/js/boot.js` | Runs in `<head>` before drawing: picks the language, sets `<html lang>`, hides the page for a moment if the language is not English (max 1.2 s) |
| `src/js/main.js` | Language buttons, mobile menu, active menu item while scrolling, reveal-on-scroll |
| `src/.htaccess` | Custom 404, HTTPS redirect, CSP and security headers, UTF-8, no folder listing, no cache for HTML |
| `src/img/favicon.svg` | "IB" icon drawn for this site |

Content is separated from presentation: text in `i18n.js`, structure in HTML, look in CSS, behaviour in JS.

Every content block has a `data-section` marker: `intro`, `education`, `subjects`, `projects`, `activities`, `plans`, `contact`, `privacy`.

## Navigation

- Sticky top bar on every page: logo (back to top), six section links, KK / RU / EN buttons.
- Under 900 px the links move into a drop-down opened by the menu button (`data-testid="menu"`, `aria-expanded`); Escape or choosing a link closes it. The language buttons stay visible outside the menu.
- While scrolling, the link of the current section is underlined (`aria-current`).
- A "Skip to content" link is the first thing reached with Tab.
- Without JavaScript the menu links are shown inline, so nothing is hidden.

## Language switching

1. `boot.js` chooses the language in this order: `?lang=` in the address → saved choice → browser languages → English. Unknown values are ignored.
2. `main.js` replaces the text of every element with `data-i18n="key"` using **`textContent`** (never `innerHTML`), and also `aria-label`s, the page `<title>` and the meta description.
3. `<html lang>` becomes `kk`, `ru` or `en`; the pressed button gets `aria-pressed="true"`.
4. The choice is saved in `localStorage` under `site-lang`; if storage is blocked the site still works (test T-14).
5. Because the site is one page, the language never "gets lost" between pages; the 404 page reads the same saved value.

## Storage

Only one value is stored, in the visitor's own browser: `localStorage["site-lang"]` = `kk` | `ru` | `en`.
No cookies, no server storage, no database, nothing personal.

## Design decisions and trade-offs

| ID | Decision | Why | Trade-off |
| --- | --- | --- | --- |
| DD-1 | **One page with sections** instead of several pages | Fast to navigate and to check; the language never resets between pages; the course allows all `data-section` blocks on one page | One long page; individual sections cannot be shared as separate URLs except by `#anchor` |
| DD-2 | **Translation in the browser from one dictionary** (`i18n.js`) | One HTML file, one place for all texts, easy to check that all three languages are complete (T-07) | Without JavaScript only English is shown; search engines index English first |
| DD-3 | **No frameworks, no web fonts, no libraries** | Under 100 KB, no external requests, strict CSP possible, every line is explainable | Font depends on the system (condensed fonts differ between Windows, macOS and Safari — this caused DF-01) |
| DD-4 | **Security by construction**: CSP `default-src 'self'`, no inline code, `textContent` only | Injected text cannot run as code | Inline styles and scripts are not allowed, so everything lives in separate files |
| DD-5 | **GitHub as the only contact, no form** | Nothing personal is collected; no spam; no back-end needed | Visitors need a GitHub account to write a message |
| DD-6 | **Dark "pit lane" theme only** (no light mode) | Matches the author's interests; fewer states to test | Visitors who prefer a light theme cannot switch |

## Reused components

None. No templates, UI kits, icon packs, fonts or snippets were copied. All HTML, CSS and JavaScript were generated
for this project by the AI assistant from the author's requirements and then checked. Development tools
(Playwright, Mermaid, marked, PptxGenJS) are used only on the developer's computer and are listed in [LICENSES.md](../LICENSES.md).
