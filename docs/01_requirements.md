# Requirements baseline

Project: personal website of Iskander Bektemissov (KBTU, Information Systems, 3rd year).
All requirements, stories and criteria are also in [requirements.csv](requirements.csv) with the same IDs.

> Honest note on order: the content and the scope were given to the AI assistant in the first prompt
> (see [../ai/exchange-02.md](../ai/exchange-02.md)), and the first version was generated from it.
> This formal document was written afterwards, in iteration 2, and the tests were mapped to it.

## Target audience

| Group | What they need |
| --- | --- |
| Teacher and course checking script | Education, subjects, projects, plans, three languages, required markers |
| Recruiters and IT companies (internship / junior role) | Who Iskander is, what he built, how to reach him |
| Classmates and the KBTU community | Projects, interests, GitHub |
| Visitors who read Kazakh, Russian or English | The same content in their language, on a phone or a computer |

## User goals

1. Understand in a few seconds who Iskander is and what he studies.
2. Find education, completed subjects, projects, sport and plans without getting lost.
3. Switch the language at any moment and keep it while browsing.
4. Open the project demo and the GitHub profile safely (HTTPS).
5. Know that the site does not collect personal data.

## Scope

In scope: a one-page site with six sections (education, subjects, projects, sport, plans, contact + privacy),
a custom 404 page, Kazakh / Russian / English, desktop and mobile layouts, animations that respect reduced motion,
server rules for InfinityFree (`.htaccess`), automated tests, documentation required by the course.

## Constraints

- Free InfinityFree hosting and a free subdomain; nothing may be bought.
- Static files only (HTML, CSS, JavaScript); no database and no server code.
- Public GitHub repository `tsis01-24B031706`; no secrets or private data in it, including history.
- Deadline: 6 December 2026, 23:59 (UTC+5).
- Course markers: `data-testid="lang-kk|lang-ru|lang-en|menu"` and `data-section` blocks.
- Only truthful information supplied by the author; nothing invented.

## Functional requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| FR-01 | Language switch KK / RU / EN on every main page (home and 404) | Must |
| FR-02 | Language remembered; `?lang=` and browser language respected | Should |
| FR-03 | Home: name, short introduction, links to projects and GitHub | Must |
| FR-04 | Education: KBTU, Information Systems, 3rd year, previous school | Must |
| FR-05 | Completed subjects with accurate descriptions | Must |
| FR-06 | Projects with links only when safe and public | Must |
| FR-07 | Achievements, interests, activities | Must |
| FR-08 | Future plans | Must |
| FR-09 | GitHub contact and a short privacy statement | Must |
| FR-10 | Menu to every section; mobile menu button | Must |
| FR-11 | Custom 404 page in the chosen language | Should |
| FR-12 | Markers for the course checking script | Must |

## Non-functional requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| NFR-01 | Responsiveness: no horizontal scroll 320–1920 px | Must |
| NFR-02 | Accessibility: keyboard, skip link, focus, labels, contrast ≥ 4.5:1, reduced motion | Must |
| NFR-03 | Usability: language buttons always visible, every section one click away | Should |
| NFR-04 | Privacy: no forms, cookies, analytics, trackers or private identifiers | Must |
| NFR-05 | Security: HTTPS, CSP `default-src 'self'`, no inline code, `textContent`, headers | Must |
| NFR-06 | Performance: under 100 KB, no external requests | Should |
| NFR-07 | Maintainability: one dictionary file, no frameworks, automated tests | Should |
| NFR-08 | Compatibility: Chrome and Safari, desktop and phone; English without JavaScript | Should |

## User stories and acceptance criteria

| Story | Acceptance criteria |
| --- | --- |
| US-01 Kazakh reader | AC-01 |
| US-02 Russian reader | AC-02 |
| US-03 International visitor | AC-03 |
| US-04 Recruiter looking for projects | AC-04, AC-05 |
| US-05 Teacher checking education | AC-06, AC-07 |
| US-06 Phone user | AC-08, AC-09 |
| US-07 Keyboard / screen reader user | AC-10, AC-11 |
| US-08 Privacy-conscious visitor | AC-12 |
| US-09 Returning visitor | AC-13 |
| US-10 Visitor with a wrong address | AC-14 |
| US-11 Course checking script | AC-15 |
| US-12 Visitor interested in sport and plans | AC-16 |

The full Given / When / Then text of AC-01 … AC-16 is in [requirements.csv](requirements.csv).

## Risks

| ID | Risk | Likelihood | Impact | Response |
| --- | --- | --- | --- | --- |
| RS-01 | Kazakh text has mistakes (machine-like wording) | Medium | Medium | Author reviews the Kazakh text; simple, short sentences |
| RS-02 | Deadline is close (work started 5 Dec) | High | High | Small one-page scope, automated tests, clear backlog |
| RS-03 | Free hosting adds a browser check or is slow | Medium | Low | Note it as a known limitation; check the live site in a real browser |
| RS-04 | Too much personal data published | Low | High | Only data the author approved; privacy classification in T2 |
| RS-05 | Site looks similar to another student's site | Low | High | Own design and code written from scratch; no reuse of other students' projects |
| RS-06 | AI invents facts | Medium | High | Every fact comes from the author's message; unclear items asked, not guessed |
| RS-07 | Account credentials leak | Low | High | The author logs in himself; no passwords in chat or repository |

## Exclusions

- No login, forms, comments, analytics, cookies or database.
- No phone number, e-mail, home address, grades, documents or photos.
- No achievements, dates or details that the author did not provide.
- No paid hosting, domains or services.

## Backlog and iterations

| ID | Item | Priority | Iteration | Status |
| --- | --- | --- | --- | --- |
| B-01 | Collect content from the author | Must | 1 | Done |
| B-02 | First version: one page, three languages, mobile menu | Must | 1 | Done |
| B-03 | Fix the cut-off name in Safari (DF-01) | Must | 1 | Done |
| B-04 | Course markers and 404 page | Must | 1 | Done |
| B-05 | Automated tests and traceability | Must | 2 | Done |
| B-06 | Requirements, privacy, design documents and diagrams | Must | 2 | Done |
| B-07 | Agentic code review and fixes | Must | 2 | Planned |
| B-08 | Manual test with another person | Must | 2 | Planned |
| B-09 | Deploy to InfinityFree, check live site, tag v1.0 | Must | 2 | Planned |
| B-10 | Report PDF, AI evidence PDF, presentation | Must | 2 | Planned |

**Iteration 1 (5 Dec 2026, night):** content collected, first version generated, Safari defect fixed, design approved by the author ("no changes").
**Iteration 2 (5–6 Dec 2026):** tests, documents, review, deployment, submission files.

No teacher supervision checkpoint took place, so nothing changed because of teacher feedback; see [08_checkpoints.md](08_checkpoints.md).
