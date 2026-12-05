# Testing, security and quality

The traceability table (every acceptance criterion → test → result) is [tests.csv](tests.csv).
Every AC-01 … AC-16 appears there at least once.

## Automated checks

`npm test` runs [tests/run-tests.js](../tests/run-tests.js): **33 checks** in Chromium through Playwright 1.52,
against a local copy of `src/` served by [tests/serve.js](../tests/serve.js) (unknown paths get `404.html` with status 404, like the host).

Last run: **5 Dec 2026 — 33 passed, 0 failed.** Full log: [evidence/test-output.txt](evidence/test-output.txt).

| Area | Tests |
| --- | --- |
| Navigation | T-01 |
| Three languages, remembered language, `?lang=`, dictionary completeness, Kazakh letters | T-02 – T-07, T-24 |
| Responsive layout (320 / 375 / 768 / 1280 / 1920 px × 3 languages), mobile menu | T-08, T-09 |
| Links and assets (HTTPS only, external links answer 200) | T-10 |
| Accessibility: landmarks, labels, keyboard, focus, contrast ≥ 4.5:1, reduced motion | T-11 – T-13, T-16 |
| Error handling: blocked storage, JavaScript errors, 404 page | T-14, T-18, T-19 |
| Security: no inline code, script in `?lang=` not executed, CSP and headers in `.htaccess` | T-15, T-23 |
| Without JavaScript | T-17 |
| Course markers, meta tags | T-20 |
| Required content: education, subjects, privacy, sport, plans | T-21, T-25 – T-27 |
| Size and external requests | T-22 |
| Fixes from the AI code review (R-01 … R-06): keyboard focus in the mobile menu, file versions against the host cache, language button names, reduced motion, no new tabs, list semantics | T-31 – T-36 |

**Do the tests catch real problems? (mutation check, 5 Dec 2026).** A copy of the site was broken on purpose in three ways
at once, the tests were run, and the site was restored (checked with `diff`):

| Deliberate break | Caught by |
| --- | --- |
| Removed `data-section="plans"` | T-20 FAIL |
| Deleted one Russian dictionary key | T-07 FAIL |
| Made the grey text colour too dark (`--muted: #4a4d52`) | T-13 FAIL (contrast 2.0–2.3) |

Log: [evidence/mutation-check.txt](evidence/mutation-check.txt). 3 of 3 breaks were caught.

**Review tests against the old code.** T-31 … T-36 were also run against the code from before the review fixes:
all 6 failed there and pass now, so they really check the fixes. Log: [evidence/review-tests-before-fix.txt](evidence/review-tests-before-fix.txt).
The review and the decisions are in [05_ai_review.md](05_ai_review.md).

**Not automated:** Safari / WebKit (WebKit is not installed for Playwright on this computer, so Safari is checked by hand — T-28),
and the live site (checked after upload, see [06_deployment.md](06_deployment.md)).

## Manual user testing

| ID | Who / device | Task | Result |
| --- | --- | --- | --- |
| T-28 | The author, MacBook, Safari | Open the site and look at the first screen | **Found DF-01** (bottom of the name cut off). After the fix and a hard reload (Cmd+Shift+R) the author confirmed: the name is fully visible. PASS |
| T-29 | Another person: the author's younger brother (not the author); Chrome; device type not recorded (the report said «телефон / компьютер») | Without hints: switch to Kazakh; find where Iskander studies; open the GitHub profile; find what the site does not collect | 5 Dec 2026: all 4 tasks done without help — Kazakh switched with no hesitation; the place of study found in about 5–6 s; GitHub opened; the privacy note found. His comment: «все понятно, сайт красивый и удобный». No problems found. PASS |
| T-30 | The author, his own phone (model not recorded) | Open the live site https://bektemissov.freedev.app, switch KK / RU / EN, open and close the menu, check that the name is not cut off | 5 Dec 2026: the author reported «Да, всё ок» — all three languages, the menu and the name work. PASS |
| T-37 | The author | Read all Kazakh and Russian text on the site | 5 Dec 2026: the author reported «Тексты проверил, всё правильно» — no errors found. PASS. Not proofread by a second person |

## Defects and corrections

| ID | Found by / how | Defect | Correction | Status |
| --- | --- | --- | --- | --- |
| DF-01 | Author, Safari (T-28), screenshot [evidence/df01-safari-name-cut.png](evidence/df01-safari-name-cut.png) | The bottom of the big name was cut off in Safari. Cause: the name lines had `overflow: hidden` for a "slide up" animation, and Safari draws the condensed system font lower inside the line box than Chrome | Removed `overflow: hidden`, added a little padding and line height, changed the animation to fade + small move (`src/css/style.css`) | Fixed, re-checked by the author |
| DF-02 | AI assistant, browser check of the first version | Footer name stayed in Latin letters in Kazakh and Russian | Added key `foot.copy` in all three languages | Fixed (before the first commit) |
| DF-03 | AI assistant, browser check of the first version | The menu kept the last section underlined after scrolling back to the top | Active-section observer now also watches the first screen and clears the highlight there (`src/js/main.js`) | Fixed (before the first commit) |
| DF-04 | Test run 1 | T-18 reported a "JavaScript error" on the 404 page; it was only the browser logging the page's own 404 status | Test ignores the console message about the page's own address; real script errors are still caught (`pageerror`) | Test fixed |
| DF-05 | Test run 1 | T-21 did not find "Конфиденциальность" because CSS shows it in capitals and the test read `innerText` | Test reads `textContent` | Test fixed |

## HTTPS, input validation, secrets, authentication, failure handling, backup

- **HTTPS:** `.htaccess` redirects `http://` to `https://`; all links in the page are `https://` (T-10). The live check is in 06_deployment.md.
- **Input validation:** the site has no forms. The only input is `?lang=`; it is accepted only if it is exactly `kk`, `ru` or `en` (T-06, T-15).
- **Injection:** text is inserted with `textContent`; CSP `default-src 'self'` forbids inline and foreign scripts; no inline code exists (T-15).
- **Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` (T-23; live check after upload).
- **Secrets:** none exist. Search on 5 Dec 2026 (`git grep` for password, secret, token, API key, private keys, GitHub tokens, phone and e-mail patterns): no matches except package integrity hashes in `package-lock.json`.
- **Authentication:** none (`has_auth: false`). No test login exists. The author logged in to GitHub and InfinityFree himself; no password was shared with the AI.
- **Graceful failure:** blocked storage (T-14), JavaScript off (T-17), unknown address → 404 page (T-19), the page shows itself after 1.2 s even if `main.js` fails to load (CSS fallback in `style.css`).
- **Backup:** source in the public GitHub repository and in a local copy; the release is tagged `v1.0`.
