# Teacher supervision checkpoints

**No supervision checkpoint with the teacher took place.** The author did not show the work to the teacher before
submission (author's statement, 5 Dec 2026). Nothing in this project was approved by the teacher, and no change was
made because of teacher feedback.

| Checkpoint | What it should cover | Held with the teacher? | Teacher feedback | Changes made after it |
| --- | --- | --- | --- | --- |
| #01 Requirements approval | Scope, public/private content, stories, criteria, backlog | **No** | — | — |
| #02 Design approval | Sitemap, wireframes, UML, architecture, multilingual plan | **No** | — | — |
| #03 Prototype review | First deployed or local version, repository structure, risks | **No** | — | — |
| #04 Quality review | Traceability, executed tests, defects, agentic review, corrections | **No** | — | — |
| #05 Launch review | Public URL, final evidence, reflection, short demonstration | **No** | — | — |

## What replaced the teacher's review

These are the author's own checks and the AI review, not teacher approval. They are listed so the reader can see
which evidence exists for each checkpoint topic.

| Topic | Evidence that exists | Who checked |
| --- | --- | --- |
| Requirements and content | [01_requirements.md](01_requirements.md), [02_content_privacy.md](02_content_privacy.md); the author supplied all facts and chose what not to publish | Author |
| Design | [03_design.md](03_design.md); the author looked at the first version and asked for no design changes | Author |
| Prototype | First version in [evidence/first-output/](evidence/first-output/); Safari defect DF-01 found by the author and fixed | Author, AI assistant |
| Quality | 33 automated checks, mutation check, manual tests T-28 – T-30 and T-37, AI review R-01 … R-08 ([04_testing.md](04_testing.md), [05_ai_review.md](05_ai_review.md)) | Author, another person (T-29), AI assistant |
| Launch | Live site https://bektemissov.freedev.app checked over HTTPS in three languages ([06_deployment.md](06_deployment.md)), reflection ([07_reflection.md](07_reflection.md)) | Author, AI assistant |

The work was done in a short time (4–6 Dec 2026), which left no room for scheduled checkpoints. If the teacher asks
for a demonstration at defence, the live site, the repository and `npm test` can be shown.
