# AI workflow and agentic review

## Context given to the agent

- **Date:** 5 Dec 2026, after the first deployment.
- **Who:** the AI assistant (Claude desktop app, Code tab, model claude-opus-5-5) reviewed; the author decided.
- **Prompt (author, verbatim):** «Проверь код сайта на ошибки, безопасность и доступность, дай список замечаний».
  Full record: [ai/exchange-06.md](../ai/exchange-06.md).
- **Scope:** every file in `src/` — `index.html`, `404.html`, `css/style.css`, `js/boot.js`, `js/main.js`, `js/i18n.js`, `.htaccess`.
- **Method:** the assistant read the code, then checked each suspected problem in Chromium (local copy) and on the live
  site (response headers, accessibility tree, keyboard focus). R-06 was not observed: VoiceOver was not run.
- **Decision:** the assistant gave a suggested decision for every finding and an example answer line. The author
  replied «Согласен с советами», i.e. he took the suggested decisions, including the alternative for R-05
  (remove new tabs instead of adding hidden text). Refactoring record: [ai/exchange-07.md](../ai/exchange-07.md).

## Review findings

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| R-01 | Mobile menu: after opening it, Tab went to the page behind the menu (menu links come before the button in the code). Move focus into the menu and keep Tab inside it | accepted | Keyboard users could not use the open menu; confirmed in Chromium (375 px, 9 × Tab never reached a menu link) | b906fab, `src/js/main.js`, T-31 |
| R-02 | The host caches CSS and JS for 30 days (`Cache-Control: max-age=2592000`) but not HTML; add a version `?v=N` to CSS/JS links | accepted | After an update a visitor could get new HTML with an old `i18n.js`; confirmed in the live response headers | b906fab, `src/index.html`, `src/404.html`, T-32 |
| R-03 | Language buttons show «KK / RU / EN» but were named «Қазақша / Русский / English»; start the name with the visible text (WCAG 2.5.3) | accepted | Voice control users saying "click KK" would not find the button; confirmed in the Chromium accessibility tree | b906fab, `src/index.html`, `src/404.html`, T-33 |
| R-04 | With reduced motion the green "online" dot kept repeating forever; add `animation-iteration-count: 1` to the reduced-motion rule | accepted | Confirmed in Chromium with reduced motion: `infinite`, state `running` | b906fab, `src/css/style.css`, T-34 |
| R-05 | Three links open a new tab without telling screen reader users; add hidden text «(opens in a new tab)» in three languages | corrected | Problem accepted, fix changed by the author: links now open in the same tab (removed `target="_blank"`), so no warning and no new dictionary keys are needed | b906fab, `src/index.html`, T-35 |
| R-06 | Lists with `list-style: none` may lose list semantics in Safari + VoiceOver; add `role="list"` | accepted | Known WebKit behaviour, safe one-attribute fix; not observed — VoiceOver was not run | b906fab, `src/index.html`, T-36 |
| R-07 | If `main.js` fails to load, `<html lang>` is already `kk`/`ru` while the text stays English; set `lang` only after translating | rejected | Very rare (needs `main.js` to fail while the HTML loads); then the missing translation is the real problem, the wrong `lang` is minor | `src/js/boot.js` (unchanged) |
| R-08 | Add a `Strict-Transport-Security` (HSTS) header | rejected | The whole `.app` top-level domain is on the HSTS preload list built into browsers, so the site is always opened over HTTPS; `.htaccess` also redirects http → https (checked on the live site) | `src/.htaccess` (unchanged), live headers in `docs/06_deployment.md` |

Details of each finding (how it was found and checked, and what exactly was changed) are in
[ai/exchange-06.md](../ai/exchange-06.md) (review) and [ai/exchange-07.md](../ai/exchange-07.md) (refactoring).

**Totals:** 5 accepted (R-01, R-02, R-03, R-04, R-06), 1 corrected (R-05), 2 rejected (R-07, R-08).

## What the review confirmed as fine

Text is inserted only with `textContent`; `?lang=` accepts only `kk`, `ru`, `en`; strict CSP with no inline code and
no external requests; security headers present on the live site (except HSTS, see R-08); no secrets or private data;
contrast at least 4.5:1, ordered headings, skip link, visible focus, Escape closes the menu; 404 page answers with status 404.

## Verification of the refactoring

- `npm test`: **33 passed, 0 failed** (27 old checks + T-31 … T-36). Log: [evidence/test-output.txt](evidence/test-output.txt).
- The 6 new checks were also run against the code from before the fixes: **all 6 failed** there, so they detect the
  original problems. Log: [evidence/review-tests-before-fix.txt](evidence/review-tests-before-fix.txt).
- Visual design did not change (only attributes, one CSS line in the reduced-motion rule and focus handling).
- The new version (`?v=2`) was uploaded and checked on the live site, see [06_deployment.md](06_deployment.md).

## Limits

- R-06 is fixed by a standard attribute but was not checked with a real screen reader.
- The review was done by the same AI that generated the code; it may share its blind spots. The manual tests
  (T-28 Safari, T-29 another person, T-30 phone) are meant to cover what automated review misses.
