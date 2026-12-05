# Deployment and launch

## Hosting platforms (all must use HTTPS)

| Platform | Used for | HTTPS |
| --- | --- | --- |
| InfinityFree (free plan, free subdomain `bektemissov.freedev.app`) | The website (`src/` uploaded to `htdocs`) | Yes — certificate provided by the host; `http://` redirects to `https://` |
| GitHub (public repository) | Source code, documents, release tag | Yes — https://github.com/Bektemissov/tsis01-24B031706 |
| Render (author's existing project) | Gym Booking System demo linked from the site | Yes — https://gym-booking-system-rzzh.onrender.com/ |

Hosting account created on 4 Dec 2026, active on 5 Dec 2026.

### How the site was uploaded (5 Dec 2026)

1. The author logged in to his own InfinityFree account in Chrome himself. No password was shared with the AI assistant.
2. The assistant packed the contents of `src/` (including `.htaccess`) into one zip file on the developer's computer:
   `cd src && zip -X -r ../deploy/site.zip .` (11 entries, 57 KB unpacked). The `deploy/` folder is git-ignored.
3. In the InfinityFree **File Manager** → folder `htdocs` → **Upload & Unzip** the zip was uploaded and extracted in place.
   Result in `htdocs`: `index.html`, `404.html`, `.htaccess`, `css/`, `js/`, `img/`.
4. Nothing from `node_modules`, `tests`, `tools` or `docs` is uploaded: only `src/`.

The default hosting welcome page `index2.html` was deleted from `htdocs` on 5 Dec 2026 at the author's request
(afterwards `/index2.html` returns 404, the home page still returns 200). The empty placeholder file
"files for your website should be uploaded here!" (0 bytes) left by the host is harmless and was kept.

**To publish a new version:** if a CSS or JS file changed, raise `?v=N` in `index.html` and `404.html` (the host caches
CSS and JS for 30 days, finding R-02), run `npm test`, rebuild the zip with the command above and use Upload & Unzip again
(existing files are overwritten). Then repeat the live checks below.

**Update of 5 Dec 2026 (after the AI code review, version `?v=2`).** Uploaded the same way. Check on the live site with
Playwright: all 7 files are byte-for-byte the same as in `src/` (SHA-256 compared); with the mobile menu open Tab goes
Education → … → Contact → menu button; language buttons are named «KK — Қазақша», «RU — Русский», «EN — English»;
no `target="_blank"`; 0 running animations with reduced motion; 6 lists with `role="list"`; CSS/JS load as `?v=2`.

## Public URL

https://bektemissov.freedev.app

## Release tag

`v1.0` in https://github.com/Bektemissov/tsis01-24B031706 (download:
https://github.com/Bektemissov/tsis01-24B031706/archive/refs/tags/v1.0.zip). The full 40-character commit SHA of
`v1.0` (`git rev-parse v1.0`) is entered in the submission form. The files on the host are exactly `src/` of this
release (checked by SHA-256 after the last upload).

## Launch date

5 Dec 2026 — first upload; the review fixes (`?v=2`) were uploaded the same day.

## Screenshots

Screenshots of the live site: [desktop KK](evidence/live-desktop-kk.jpg), [desktop RU](evidence/live-desktop-ru.jpg),
[desktop EN](evidence/live-desktop-en.jpg), [phone KK](evidence/live-mobile-kk.png), [phone RU](evidence/live-mobile-ru.png),
[phone EN](evidence/live-mobile-en.png), [phone menu open RU](evidence/live-mobile-menu-ru.png).

## Checks on hosted site

| Check | How | Result |
| --- | --- | --- |
| Site opens over HTTPS | Chrome, `https://bektemissov.freedev.app/` | 200, page drawn — PASS |
| HTTP → HTTPS | Chrome, `http://bektemissov.freedev.app/` | ends at `https://bektemissov.freedev.app/` — PASS |
| Three languages | Language buttons on desktop; `?lang=kk/ru/en` on a 375 px phone screen (Playwright, Chromium, mobile mode) | `<html lang>` and the name change in all three; the choice is remembered — PASS |
| Phone layout | Playwright 375 × 812, all three languages | no horizontal scroll; menu opens (`aria-expanded="true"`) and closes; 0 JavaScript errors — PASS |
| All files load | `fetch` from the live page: CSS, 3 JS files, favicon, 404 page | all 200 — PASS |
| Custom 404 | `https://bektemissov.freedev.app/some/missing/page` | status 404, own 404 page with styles and language buttons — PASS |
| Security headers | response headers of `/` | `Content-Security-Policy: default-src 'self'; …`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Cache-Control: no-cache` — PASS |
| Course markers | DOM of the live page | 8 `data-section` values and `lang-kk`, `lang-ru`, `lang-en`, `menu` test ids — PASS |

The author also opened the live site on his own phone on 5 Dec 2026: languages, menu and name were fine (T-30 in [04_testing.md](04_testing.md)).

## Hosting limitations

- InfinityFree checks new visitors with a short JavaScript test and adds `?i=1` to the address on the first visit.
  Tools without a browser (for example `curl`) get an empty reply, so the live checks were done in real browsers.
- The free plan has no uptime guarantee. The source code stays in the public GitHub repository, so the site can be
  uploaded again or moved to another host.
- HTTPS certificate is provided by the host for the `freedev.app` subdomain; no certificate was installed by hand.
