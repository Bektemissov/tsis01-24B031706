# TSIS #01 personal website

## Student

Iskander Bektemissov (Искандер Бектемисов) — KBTU, Information Systems, 3rd year. Student ID: 24B031706.

## Links

| What | Where |
| --- | --- |
| Live site | https://bektemissov.freedev.app |
| Repository | https://github.com/Bektemissov/tsis01-24B031706 |
| Graded release | tag `v1.0` |
| Hosting | InfinityFree, free plan and free subdomain, HTTPS |

## Scope

A one-page personal website in **Kazakh, Russian and English**: introduction, education (KBTU and previous school),
completed subjects, projects, sport and interests, plans, GitHub contact and a privacy statement, plus a custom 404 page.
Works on phones and computers, keyboard friendly, no forms, no cookies, no analytics, under 100 KB, no external requests.
Built by vibe coding with an AI coding assistant; the process is documented in `docs/` and `ai/`.

## How to run

Nothing needs to be built. The folder `src/` is the website exactly as uploaded to `htdocs`.

```bash
npm install          # development tools only (Playwright, Mermaid, marked, PptxGenJS)
npm run serve        # http://127.0.0.1:8080/
npm test             # 33 automated checks, log in docs/evidence/test-output.txt
node tools/render-diagrams.js   # docs/diagrams/*.mmd -> PNG
node tools/build-submission.js  # submission/ files (PDF report, AI evidence, texts, presentation)
```

To change a text: edit `src/js/i18n.js` (all three languages), raise `?v=N` on the CSS/JS links in both HTML files
(the host caches CSS and JS for 30 days), run `npm test`, upload the changed files (see `docs/06_deployment.md`).

## Repository map

```
src/                 website (index.html, 404.html, .htaccess, css/, js/, img/)
tests/               run-tests.js (Playwright checks), serve.js (local server)
tools/               render-diagrams.js and the scripts that build the PDF/PPTX files
docs/                01–08 documents (T1–T8), requirements.csv, tests.csv, diagrams/, evidence/
ai/                  exchange-01.md … records of the AI exchanges
submission/          01_Report.pdf, 02_Source.txt, 03_AI_Evidence.pdf, 04_Demo.txt, 05_presentation.pptx
AGENTS.md            instructions for AI agents working in this repository
LICENSES.md          sources and licenses; LICENSE: MIT for the code
submission.json      data for the submission form (committed before the v1.0 tag, not attached to the form;
                     group is exactly one of: Tue, 13 - 16 | Tue, 16 - 19 | Thu, 14 - 17)
```

> This repository is public. Never commit passwords, tokens, test logins or private data.
> Every hosting platform and public URL used in this project must work over HTTPS.
