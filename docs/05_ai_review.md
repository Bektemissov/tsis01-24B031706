# AI code review and refactoring

## How the review was done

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

## Findings and decisions

| ID | Area | Finding | Evidence | Decision | What was done | Test |
| --- | --- | --- | --- | --- | --- | --- |
| R-01 | Accessibility (keyboard) | In the code the menu links come before the menu button, so after opening the mobile menu Tab went to the page behind it, never into the menu | 375 px, menu open, 9 × Tab: focus never reached a menu link | **Accepted** | `main.js`: opening the menu moves focus to the first link; Tab/Shift+Tab loop between the button and the links while the menu is open | T-31 |
| R-02 | Reliability (hosting) | The host sends CSS and JS with `Cache-Control: max-age=2592000` (30 days) but HTML without cache, so after an update a visitor could get new HTML with an old `i18n.js` | Live response headers | **Accepted** | All CSS/JS links in both HTML files now end with `?v=2`; the rule "raise `?v=N` when CSS/JS change" is in AGENTS.md and 06_deployment.md | T-32 |
| R-03 | Accessibility (WCAG 2.5.3 Label in Name) | Buttons show «KK / RU / EN» but were named «Қазақша / Русский / English»; voice control users saying "click KK" would not find them | Chromium accessibility tree | **Accepted** | Names are now «KK — Қазақша», «RU — Русский», «EN — English» on both pages | T-33 |
| R-04 | Accessibility (reduced motion) | The reduced-motion rule made animations very short but kept the green "online" dot repeating forever | Reduced motion on: `animation-iteration-count: infinite`, state `running` | **Accepted** | `animation-iteration-count: 1 !important` added to the reduced-motion rule in `style.css` | T-34 |
| R-05 | Accessibility (new tabs) | Three links opened a new tab (`target="_blank"`) without telling screen reader users (the ↗ arrow is hidden from them) | Code | **Corrected** | The AI's first proposal was to add hidden text «(opens in a new tab)» in three languages (6 new dictionary keys). Taken instead: remove `target="_blank"` (and the then useless `rel="noopener"`), so links open in the same tab and no warning is needed. Simpler, no new text to translate | T-35 |
| R-06 | Accessibility (Safari) | Lists with `list-style: none` may lose list semantics in Safari + VoiceOver | Not observed — known WebKit behaviour | **Accepted** | `role="list"` added to the 6 lists without bullets (menu, education, subjects, achievements, interests, plans). Still to check with VoiceOver | T-36 |
| R-07 | Accessibility (failure case) | If `main.js` fails to load, `<html lang>` is already `kk`/`ru` while the text stays English | Code | **Rejected** | Very rare (needs `main.js` to fail while the HTML loads); in that case the missing translation is the real problem, the wrong `lang` is minor. Not worth extra code | — |
| R-08 | Security | No `Strict-Transport-Security` (HSTS) header | Live headers: no HSTS; http → https redirect works | **Rejected** | The whole `.app` top-level domain is on the HSTS preload list built into browsers, so `bektemissov.freedev.app` is always opened over HTTPS anyway; `.htaccess` also redirects http → https. The header would add nothing | — |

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
