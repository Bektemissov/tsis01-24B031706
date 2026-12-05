# Content, privacy and ethics

## Content inventory (kk, ru, en)

All visible text lives in one file, [`src/js/i18n.js`](../src/js/i18n.js): **89 keys × 3 languages**
(the same keys in each language; checked by test T-07). English is also written in the HTML so the page is readable without JavaScript.

| Block | Content | kk | ru | en | Source / owner |
| --- | --- | --- | --- | --- | --- |
| Intro | Name, "KBTU · Information Systems · 3rd year", short introduction, buttons | ✓ | ✓ | ✓ | Author's own data |
| Stats strip | 3rd year, 6 subjects, 2 projects, 3 sports with prize places | ✓ | ✓ | ✓ | Counted from the author's data |
| Education | KBTU, Information Systems, 3rd year; school "КРСШЛ №54" | ✓ | ✓ | ✓ | Author's own data |
| Subjects | Linear Algebra, Network and Security, 3D Modeling, OOP, Algorithms and Data Structures, Discrete Structures + one-line descriptions | ✓ | ✓ | ✓ | Author's list; descriptions are general course topics |
| Projects | Gym Booking System (public demo), University Lost & Found (local only, no link) | ✓ | ✓ | ✓ | Author's projects |
| Sport | Prize places in swimming, MMA, triathlon; Elbasy Medal; interests: automotive engineering, gym, cars | ✓ | ✓ | ✓ | Author's own data |
| Plans | Finish bachelor's, start master's, work as a junior in IT | ✓ | ✓ | ✓ | Author's own data |
| Contact | GitHub profile `github.com/Bektemissov` | ✓ | ✓ | ✓ | Author's public account |
| Privacy | What the site does not collect / publish | ✓ | ✓ | ✓ | Written for this site |
| Navigation, buttons, labels for screen readers, page titles and descriptions, 404 page | — | ✓ | ✓ | ✓ | Written for this site |

**Photographs, certificates:** none are used.
**Icons:** only text characters (→ ↗ ★ ⚑) and the "IB" favicon drawn for this site (`src/img/favicon.svg`).
**External items:** two links (GitHub profile and the project demo on Render). No external fonts, scripts, images or libraries.

## Public / private / omitted

| Personal detail | Class | Reason |
| --- | --- | --- |
| Full name | Public | Needed to identify the author; approved |
| University, major, year | Public | Required by the assignment |
| Previous school (КРСШЛ №54) | Public | Required by the assignment; no city or years |
| Completed subjects | Public | Required; no grades |
| Sport achievements, Elbasy Medal | Public | Author asked to show them; no dates, places or documents |
| Projects | Public | Demo is already public; the local project has no link |
| GitHub username | Public | Chosen contact method |
| Student ID | Private (site) / required (course files) | Only in the repository name, `submission.json` and submission files, as the course requires |
| Phone, e-mail, home address | Omitted | Not needed; privacy |
| Grades, documents, certificates, diplomas | Omitted | Forbidden by the assignment |
| Photos of the author or other people | Omitted | Not needed; would need permission |
| Exact dates, cities, competition names | Omitted | Not provided; not invented |
| Login of the gym demo | Omitted | The demo is linked only to its sign-in page; no credentials are published |

The author was asked what must not be published and answered "nothing" (5 Dec 2026); the omitted items above are omitted by default.

## Permissions

- No information or photographs about other people are published, so no permissions were needed.
- The gym demo and the GitHub profile belong to the author.

## Risk assessment: oversharing, copyright, false claims, bias, account security

| ID | Risk | Example | Mitigation |
| --- | --- | --- | --- |
| RK-01 | Oversharing | Phone, address or ID on the page | Only approved public data; checked in tests T-21 and by reading the dictionary |
| RK-02 | Copyright | Copying a template, photos, fonts | No templates, photos or web fonts; all code and text written for this site; see [LICENSES.md](../LICENSES.md) |
| RK-03 | False claims | AI adds "won a championship" or invents years | Every fact comes from the author's message; unclear items (school name, medal) were asked and confirmed |
| RK-04 | Bias in generated text | Over-praising ("passionate expert"), stereotypes | Plain, factual sentences; no adjectives about skills; the author reads all three languages before release |
| RK-05 | Translation quality | Wrong Kazakh words | Author reviews Kazakh and Russian text; untranslated keys are caught by T-02–T-04, T-07. Done 5 Dec 2026: the author read all KK and RU text and found no errors (T-37); not checked by a second native speaker |
| RK-06 | Account security | Sharing GitHub or hosting passwords with the AI | The author logged in himself in a private browser window; no passwords in chat, files or history |
| RK-07 | Similarity with another student's site | Reusing another student's code or design | New design and code written from scratch for this site |
| RK-08 | Secrets in a public repository | Tokens in history | No secrets exist; search before release (see 04_testing.md) |

## Contact method

GitHub only: [github.com/Bektemissov](https://github.com/Bektemissov). It does not expose a phone number or an e-mail address,
and the site has no form, so it collects nothing. The privacy statement on the page says so in all three languages.
