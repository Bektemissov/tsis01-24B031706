// Builds the submission package in submission/ from the repository files.
//   node tools/build-submission.js
// 01_Report.pdf      docs/01-08 + requirements.csv + tests.csv  (marked -> HTML -> Chromium PDF)
// 02_Source.txt      repository link, release, how to run, license
// 03_AI_Evidence.pdf ai/exchange-*.md + evaluation summary
// 04_Demo.txt        public URL, release commit, credentials (none), known limitations
// 05_presentation.pptx  short presentation (PptxGenJS)
const fs = require("fs");
const path = require("path");
const { marked } = require("marked");
const { chromium } = require("playwright");
const PptxGenJS = require("pptxgenjs");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "submission");
const DOCS = path.join(ROOT, "docs");
const sub = JSON.parse(fs.readFileSync(path.join(ROOT, "submission.json"), "utf8"));

const SITE = sub.site_url;
const REPO = sub.repo_url;
const TAG = sub.release_tag;
// The release commit is passed in after tagging (RELEASE_SHA); before that the tag name is used.
const SHA = process.env.RELEASE_SHA || "";
const commitLine = SHA ? `${SHA} (tag ${TAG})` : `the commit tagged ${TAG}`;
const today = "5 Dec 2026";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function csvRows(file) {
  const text = fs.readFileSync(file, "utf8").trim();
  const rows = [];
  let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  row.push(cell); rows.push(row);
  return rows;
}
function csvTable(file, cols) {
  const rows = csvRows(file);
  const head = rows[0];
  const idx = cols ? cols.map((c) => head.indexOf(c)) : head.map((_, i) => i);
  return `<table class="csv"><thead><tr>${idx.map((i) => `<th>${esc(head[i])}</th>`).join("")}</tr></thead><tbody>` +
    rows.slice(1).map((r) => `<tr>${idx.map((i) => `<td>${esc(r[i] || "")}</td>`).join("")}</tr>`).join("") + "</tbody></table>";
}

const CSS = `
  @page { size: A4; margin: 16mm 15mm 18mm; }
  * { box-sizing: border-box; }
  body { font: 10pt/1.45 -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; color: #1b1d21; }
  h1 { font-size: 20pt; border-bottom: 3px solid #ff6b2c; padding-bottom: 4px; margin: 0 0 10px; break-before: page; }
  h1.first, .cover h1 { break-before: auto; }
  h2 { font-size: 13pt; margin: 16px 0 6px; color: #b5410e; }
  h3 { font-size: 11pt; margin: 12px 0 4px; }
  p, li { margin: 4px 0; }
  table { border-collapse: collapse; width: 100%; margin: 6px 0 10px; font-size: 8.4pt; page-break-inside: auto; }
  tr { page-break-inside: avoid; }
  th, td { border: 1px solid #c9ccd1; padding: 3px 5px; vertical-align: top; text-align: left; }
  th { background: #f1f2f4; }
  table.csv { font-size: 7.4pt; }
  td:first-child { white-space: nowrap; }
  code { font: 8.6pt ui-monospace, Menlo, Consolas, monospace; background: #f3f3f5; padding: 0 2px; overflow-wrap: anywhere; }
  pre { background: #f3f3f5; padding: 6px 8px; white-space: pre-wrap; overflow-wrap: anywhere; font-size: 8.4pt; }
  pre code { background: none; padding: 0; }
  blockquote { margin: 6px 0; padding: 2px 10px; border-left: 3px solid #ff6b2c; color: #3a3d42; background: #fbf7f4; }
  img { max-width: 100%; max-height: 120mm; display: block; margin: 6px auto; border: 1px solid #ddd; }
  a { color: #b5410e; text-decoration: none; }
  .cover { padding-top: 40mm; }
  .cover .big { font-size: 26pt; font-weight: 700; margin: 0 0 4mm; border: 0; }
  .cover table { width: auto; font-size: 10pt; margin-top: 10mm; }
  .cover td { border: 0; padding: 3px 14px 3px 0; }
  .toc li { margin: 2px 0; }
  .note { color: #555; font-size: 8.6pt; }
  .shots { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }
  .shots img { max-height: 110mm; }
  .exchange { break-before: page; }
`;

function mdToHtml(file, { shiftHeadings = 0, firstPage = false } = {}) {
  let md = fs.readFileSync(file, "utf8");
  // YAML front matter of AI records -> small table
  let front = "";
  const m = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (m) {
    md = md.slice(m[0].length);
    front = "<table>" + m[1].split("\n").map((l) => { const [k, ...v] = l.split(":"); return `<tr><th>${esc(k.trim())}</th><td>${esc(v.join(":").trim())}</td></tr>`; }).join("") + "</table>";
  }
  let html = marked.parse(md);
  // Relative links would become file:// paths of this computer in the PDF: point them to the repository instead.
  html = html.replace(/href="([^"]+)"/g, (all, href) => {
    if (/^(https?:|mailto:|#)/.test(href)) return all;
    const rel = path.relative(ROOT, path.resolve(path.dirname(file), href.split("#")[0])).split(path.sep).join("/");
    return `href="${REPO}/blob/${TAG}/${rel}"`;
  });
  if (shiftHeadings) html = html.replace(/<(\/?)h([1-5])/g, (_, s, n) => `<${s}h${Math.min(6, Number(n) + shiftHeadings)}`);
  if (firstPage) html = html.replace("<h1>", '<h1 class="first">');
  return front + html;
}

async function pdf(html, file, base) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const tmp = path.join(base, `.build-${path.basename(file)}.html`);
  fs.writeFileSync(tmp, html);
  await page.goto("file://" + tmp, { waitUntil: "load" });
  await page.pdf({
    path: file, format: "A4", printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: `<div style="font-size:7pt;color:#777;width:100%;padding:0 15mm;display:flex;justify-content:space-between"><span>Iskander Bektemissov · 24B031706 · TSIS #01</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
    margin: { top: "16mm", bottom: "18mm", left: "15mm", right: "15mm" },
  });
  await browser.close();
  fs.unlinkSync(tmp);
}

function cover(title, subtitle) {
  return `<div class="cover"><p class="note">KBTU · Software Engineering · Teacher-Supervised Individual Study #01</p>
  <h1 class="big">${esc(title)}</h1><p>${esc(subtitle)}</p>
  <table>
    <tr><td>Student</td><td><b>${esc(sub.full_name)}</b> (Искандер Бектемисов)</td></tr>
    <tr><td>Student ID</td><td>${esc(sub.student_id)}</td></tr>
    <tr><td>Group</td><td>${esc(sub.group)}</td></tr>
    <tr><td>Programme</td><td>Information Systems, 3rd year</td></tr>
    <tr><td>Live site</td><td><a href="${SITE}">${SITE}</a></td></tr>
    <tr><td>Repository</td><td><a href="${REPO}">${REPO}</a></td></tr>
    <tr><td>Release</td><td>${esc(commitLine)}</td></tr>
    <tr><td>Vibe coding platform</td><td>${esc(sub.vibe_platform)}</td></tr>
    <tr><td>Date</td><td>${today}</td></tr>
  </table></div>`;
}

async function buildReport() {
  const parts = [
    ["01_requirements.md", "T1 Requirements baseline and Agile plan"],
    ["02_content_privacy.md", "T2 Content, privacy and ethical review"],
    ["03_design.md", "T3 Software design and UML models"],
    ["04_testing.md", "T5–T6 Multilingual and accessible experience; testing, security and quality"],
    ["05_ai_review.md", "T7 AI workflow and agentic code review"],
    ["06_deployment.md", "T8 Deployment and launch evidence"],
    ["07_reflection.md", "T8 Reflection"],
    ["08_checkpoints.md", "Teacher supervision checkpoints"],
  ];
  const toc = `<h2>Contents</h2><ol class="toc">${parts.map(([f, t]) => `<li>${esc(t)} — <code>docs/${f}</code></li>`).join("")}
    <li>Appendix A — requirements.csv (requirements, stories, acceptance criteria)</li>
    <li>Appendix B — tests.csv (traceability: acceptance criterion → test → result)</li>
    <li>Appendix C — screenshots of the live site</li></ol>
    <p class="note">T4 (vibe-coded implementation) is the code in <code>src/</code>, described in section 3 and in the AI records
    (<code>03_AI_Evidence.pdf</code>). All IDs (FR, NFR, US, AC, T, DF, R) are the same in the documents, CSV files and repository.</p>`;
  const body = parts.map(([f]) => mdToHtml(path.join(DOCS, f))).join("\n");
  const shots = ["live-desktop-kk.jpg", "live-desktop-ru.jpg", "live-desktop-en.jpg", "live-mobile-kk.png", "live-mobile-menu-ru.png", "live-mobile-en.png"]
    .map((f) => `<figure><img src="evidence/${f}" alt="${f}"><figcaption class="note">${f}</figcaption></figure>`).join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="file://${DOCS}/"><style>${CSS}</style></head><body>
    ${cover("Personal website — report", "Requirements, ethics, design, traceability, test evidence, launch evidence and reflection")}
    <h1>Overview</h1>${toc}
    ${body}
    <h1>Appendix A — requirements.csv</h1>${csvTable(path.join(DOCS, "requirements.csv"))}
    <h1>Appendix B — tests.csv (traceability)</h1>${csvTable(path.join(DOCS, "tests.csv"), ["test_id", "ac_id", "category", "steps", "expected", "result", "date", "fix"])}
    <h1>Appendix C — live site screenshots (5 Dec 2026)</h1><div class="shots">${shots}</div>
  </body></html>`;
  await pdf(html, path.join(OUT, "01_Report.pdf"), DOCS);
}

async function buildAiEvidence() {
  const files = fs.readdirSync(path.join(ROOT, "ai")).filter((f) => /^exchange-\d+\.md$/.test(f)).sort();
  const evaluation = `<h1 class="first">How to read this file and evaluation</h1>
  <p>Each record has the tool and date, a prompt summary, the <b>exact prompt</b>, the <b>complete response</b>, the output
  used, problems found, changes made and verification sources. Names of other people are hidden as «[имя скрыто]» /
  «[другой студент]». Clickable file links in responses are shown as plain file names.</p>
  <p class="note">The evaluation below is compiled from the "Output used" and "Problems found" sections of each record.</p>
  <table><thead><tr><th>#</th><th>Stage</th><th>What was asked</th><th>What was used</th><th>Evaluation: problems and how they were handled</th></tr></thead><tbody>
  <tr><td>1</td><td>Planning</td><td>Start an own TSIS #01 site</td><td>Rules for honest work and the content template</td><td>Useful: set the scope before code. The work continued in the same conversation, so earlier messages of the account owner are excluded.</td></tr>
  <tr><td>2</td><td>Implementation</td><td>Build the site from the author's facts</td><td>First version of the whole site (kept as first output)</td><td>Worked in Chromium; two defects found by the AI's own browser check (DF-02, DF-03) were fixed before the first commit. Safari was not checked — that caused DF-01.</td></tr>
  <tr><td>3</td><td>Debugging</td><td>Screenshot: name cut off in Safari</td><td>CSS fix for the hero lines</td><td>Correct fix; the AI could not see Safari, the author confirmed the fix. Added manual test T-28.</td></tr>
  <tr><td>4</td><td>Planning</td><td>How to give passwords to the AI</td><td>Plan where the author logs in himself</td><td>The AI refused passwords; commits use the author's identity. Good for security and integrity.</td></tr>
  <tr><td>5</td><td>Testing</td><td>Answers to open questions</td><td>Tests, mutation check, documents, diagrams</td><td>Two test mistakes (DF-04, DF-05) were found by the first run and fixed in the tests, not by weakening them.</td></tr>
  <tr><td>6</td><td>Review</td><td>Review code for bugs, security, accessibility</td><td>8 findings; decisions 5 accepted, 1 corrected, 2 rejected</td><td>Findings were checked in a browser before reporting; R-06 not observed (no VoiceOver). Decisions were suggested by the AI and approved by the author.</td></tr>
  <tr><td>7</td><td>Refactoring</td><td>«Согласен с советами»</td><td>Fixes R-01 … R-06, tests T-31 … T-36, new upload</td><td>New tests fail on the old code and pass on the new one; live site checked after upload.</td></tr>
  </tbody></table>`;
  const body = files.map((f, i) => `<div class="${i ? "exchange" : "exchange first"}">${mdToHtml(path.join(ROOT, "ai", f), { shiftHeadings: 1 }).replace(/^/, `<h1 class="first">AI exchange ${i + 1} — ai/${f}</h1>`)}</div>`).join("\n");
  const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><base href="file://${ROOT}/"><style>${CSS} .exchange.first{break-before:page}</style></head><body>
    ${cover("AI evidence", `Exact prompts and complete responses of ${files.length} exchanges, with evaluation`)}
    ${evaluation}${body}</body></html>`;
  await pdf(html, path.join(OUT, "03_AI_Evidence.pdf"), ROOT);
  return files.length;
}

function buildTexts() {
  const lim = sub.known_limitations.map((l) => `- ${l}`).join("\n");
  fs.writeFileSync(path.join(OUT, "02_Source.txt"),
`TSIS #01 — source code
Student: ${sub.full_name} (${sub.student_id}), group ${sub.group}

Repository (public): ${REPO}
Release: ${commitLine}
Download of the release: ${REPO}/archive/refs/tags/${TAG}.zip
Vibe coding platform: ${sub.vibe_platform}
Vibe coding project link: none — the work was done in the Claude desktop app (Code tab) on a local computer;
  the complete prompts and responses are in ai/exchange-01.md ... ai/exchange-07.md and in 03_AI_Evidence.pdf.

What is where
- src/        the website exactly as uploaded to htdocs (index.html, 404.html, .htaccess, css/, js/, img/)
- tests/      automated checks (Playwright) and a local server
- tools/      diagram rendering, screenshots, build of this submission package
- docs/       documents 01-08, requirements.csv, tests.csv, diagrams/ (Mermaid sources + PNG), evidence/
- ai/         records of the AI exchanges
- README.md, AGENTS.md, LICENSES.md, LICENSE (MIT), submission.json

How to run
  npm install        (development tools only)
  npm run serve      (local preview, http://127.0.0.1:8080/)
  npm test           (33 automated checks)

License: code MIT (LICENSE); sources and third-party tools listed in LICENSES.md.
`);
  fs.writeFileSync(path.join(OUT, "04_Demo.txt"),
`TSIS #01 — demo
Student: ${sub.full_name} (${sub.student_id}), group ${sub.group}

Public URL (HTTPS): ${SITE}
Languages: Kazakh (?lang=kk), Russian (?lang=ru), English (?lang=en) — buttons KK / RU / EN at the top
Custom 404 page example: ${SITE}/no-such-page
Final commit: ${commitLine}
Repository: ${REPO}
Launch date: 5 Dec 2026 (first upload); review fixes uploaded on 5 Dec 2026 (?v=2)

Test credentials: none — the site has no login.

Known limitations
${lim}
`);
}

async function buildPptx() {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
  pptx.title = "TSIS #01 — Iskander Bektemissov";
  const BG = "0D0E10", TEXT = "EEEBE5", MUTED = "A7ABB1", ACC = "FF6B2C", LINE = "2A2E34";
  const H = { fontFace: "Arial Narrow", bold: true, color: TEXT };
  const B = { fontFace: "Arial", color: TEXT, fontSize: 16 };
  const ev = (f) => path.join(DOCS, "evidence", f);

  function slide(num, title) {
    const s = pptx.addSlide();
    s.background = { color: BG };
    s.addShape(pptx.ShapeType.rect, { x: 0, y: 7.3, w: 13.33, h: 0.2, fill: { color: ACC } });
    if (num) s.addText(num, { x: 0.6, y: 0.35, w: 3, h: 0.4, fontFace: "Menlo", fontSize: 12, color: ACC });
    if (title) s.addText(title.toUpperCase(), { ...H, x: 0.6, y: 0.7, w: 12, h: 0.9, fontSize: 34 });
    s.addText("Iskander Bektemissov · TSIS #01", { x: 0.6, y: 6.85, w: 6, h: 0.3, fontFace: "Menlo", fontSize: 9, color: MUTED });
    return s;
  }
  const bullets = (s, items, opts = {}) => s.addText(items.map((t) => ({ text: t, options: { bullet: { code: "25A0" }, paraSpaceAfter: 8 } })),
    { ...B, x: 0.6, y: 1.8, w: opts.w || 12, h: opts.h || 4.8, valign: "top", ...opts });

  // 1 title
  let s = slide("", "");
  s.addText("KBTU · INFORMATION SYSTEMS · 3RD YEAR", { x: 0.6, y: 1.3, w: 10, h: 0.4, fontFace: "Menlo", fontSize: 14, color: ACC });
  s.addText("ISKANDER\nBEKTEMISSOV", { ...H, x: 0.6, y: 1.8, w: 9, h: 2.6, fontSize: 66 });
  s.addText("TSIS #01 — vibe-coded personal website in Kazakh, Russian and English", { ...B, x: 0.6, y: 4.5, w: 9, h: 0.6, color: MUTED, fontSize: 18 });
  s.addText([{ text: SITE, options: { hyperlink: { url: SITE }, color: ACC } }, { text: `\n${REPO}\nStudent ID ${sub.student_id} · Group ${sub.group}`, options: { color: MUTED } }],
    { fontFace: "Menlo", fontSize: 13, x: 0.6, y: 5.2, w: 10, h: 1.3 });
  s.addImage({ altText: "Screenshot of the live site (live-mobile-kk.png)", path: ev("live-mobile-kk.png"), x: 10.2, y: 0.6, h: 6.0, w: 6.0 * 375 / 812 });

  // 2 history
  s = slide("01", "Development history");
  const steps = [
    ["Content", "My facts in 3 languages; what stays private"],
    ["First version", "AI generated the one-page site and 404"],
    ["DF-01", "I found the name cut off in Safari; fixed"],
    ["Repository", "Tests, documents, diagrams, AI records"],
    ["Launch", "InfinityFree, HTTPS, live checks"],
    ["Review", "8 findings → fixes, 6 new tests, re-upload"],
    ["User tests", "Phone, translations, test with my brother"],
  ];
  steps.forEach(([t, d], i) => {
    const x = 0.6 + i * 1.75;
    s.addShape(pptx.ShapeType.rect, { x, y: 2.3, w: 1.6, h: 0.08, fill: { color: i === 0 ? ACC : LINE } });
    s.addText(String(i + 1).padStart(2, "0"), { x, y: 2.5, w: 1.6, h: 0.4, fontFace: "Menlo", fontSize: 12, color: ACC });
    s.addText(t, { ...H, x, y: 2.9, w: 1.65, h: 0.5, fontSize: 18 });
    s.addText(d, { ...B, x, y: 3.4, w: 1.65, h: 1.6, fontSize: 12, color: MUTED, valign: "top" });
  });
  s.addText("4–6 December 2026 · two iterations · 7 recorded AI exchanges", { ...B, x: 0.6, y: 5.4, w: 12, h: 0.5, color: MUTED });

  // 3 features
  s = slide("02", "Key features");
  bullets(s, [
    "Kazakh, Russian and English; the choice is remembered; ?lang= links",
    "One page: education, 6 subjects, 2 projects, sport, plans, contact + privacy; custom 404",
    "Phone and computer layouts (320–1920 px), keyboard-friendly mobile menu",
    "No forms, cookies, analytics or trackers; only the language is stored in the browser",
    "Under 100 KB, no frameworks, no external requests, strict Content-Security-Policy",
    "Accessibility: contrast ≥ 4.5:1, skip link, visible focus, reduced motion respected",
  ], { w: 7.2 });
  s.addImage({ altText: "Screenshot of the live site (live-desktop-kk.jpg)", path: ev("live-desktop-kk.jpg"), x: 7.6, y: 2.0, w: 3.8, h: 3.8 * 446 / 872 });
  s.addImage({ altText: "Screenshot of the live site (live-mobile-menu-ru.png)", path: ev("live-mobile-menu-ru.png"), x: 11.6, y: 2.0, h: 3.1, w: 3.1 * 375 / 812 });

  // 4 design
  s = slide("03", "Design and architecture");
  bullets(s, [
    "\"Pit lane\" look from my interest in cars: graphite, signal orange, condensed headings, numbered sections",
    "Static HTML/CSS/JS: index.html, 404.html, style.css, i18n.js (all text, 3 × 89 keys), boot.js, main.js, .htaccess",
    "Language is picked before drawing: ?lang → saved choice → browser → English",
    "Text is set with textContent only; no inline code (security by construction)",
    "Diagrams: sitemap, wireframes, sequence and component UML (Mermaid sources in the repository)",
  ], { w: 12 });

  // 5 quality
  s = slide("04", "Testing and quality");
  const stats = [["33", "automated Playwright checks, all passing"], ["3/3", "deliberate breaks caught (mutation check)"], ["6/6", "review tests fail on old code, pass on new"], ["4", "manual tests: Safari, phone, translations, another person"]];
  stats.forEach(([n, t], i) => {
    const x = 0.6 + i * 3.1;
    s.addText(n, { ...H, x, y: 1.9, w: 3, h: 1.1, fontSize: 54, color: i === 0 ? ACC : TEXT });
    s.addText(t, { ...B, x, y: 3.0, w: 2.9, h: 1, fontSize: 14, color: MUTED, valign: "top" });
  });
  bullets(s, [
    "Live site checked over HTTPS: 3 languages, 375 px phone screen, menu, 404 status, security headers, course markers",
    "My younger brother completed 4 tasks without hints (switch to Kazakh, find my school, open GitHub, find the privacy note)",
  ], { y: 4.4, h: 2.2 });

  // 6 AI review
  s = slide("05", "AI workflow and code review");
  s.addTable([
    [{ text: "Decision", options: { bold: true, color: ACC } }, { text: "Findings", options: { bold: true, color: ACC } }],
    ["Accepted (5)", "R-01 keyboard focus in mobile menu · R-02 host caches CSS/JS 30 days → ?v=2 · R-03 button names · R-04 reduced motion · R-06 list semantics"],
    ["Corrected (1)", "R-05 new tabs: instead of hidden warning text, links now open in the same tab"],
    ["Rejected (2)", "R-07 rare wrong lang if main.js fails · R-08 HSTS: .app is HSTS-preloaded by browsers"],
  ], { x: 0.6, y: 1.9, w: 12.1, colW: [2.4, 9.7], fontFace: "Arial", fontSize: 15, color: TEXT, border: { type: "solid", color: LINE, pt: 1 }, fill: { color: "141619" } });
  s.addText("Tool: Claude desktop app (Code tab), model claude-opus-5-5 · exact prompts and full responses in 03_AI_Evidence.pdf", { ...B, x: 0.6, y: 5.6, w: 12, h: 0.6, fontSize: 13, color: MUTED });

  // 7 challenges
  s = slide("06", "Challenges");
  bullets(s, [
    "Safari drew the condensed font lower and cut the name — found by hand, not by the Chromium tests (DF-01)",
    "Account security: passwords were never shared with the AI; I logged in to GitHub and hosting myself",
    "Free hosting: 30-day cache for CSS/JS and a browser check that blocks tools like curl",
    "Keyboard use of the mobile menu was broken until the code review",
    "Short time: requirements were formalised after the first version; no teacher checkpoint was held",
  ]);

  // 8 summary
  s = slide("07", "Report summary and next steps");
  bullets(s, [
    "Report: requirements (FR/NFR/US/AC), content and privacy review, design + UML, traceability, tests, review, launch, reflection",
    "Limitations: English only without JavaScript; automated tests only in Chromium; VoiceOver not checked; translations read by me only; free hosting",
    "Next: VoiceOver check and WebKit in automated tests; publish Lost & Found when it has a public version; requirements first next time",
  ]);
  s.addText([{ text: SITE, options: { hyperlink: { url: SITE }, color: ACC } }], { fontFace: "Menlo", fontSize: 20, x: 0.6, y: 5.6, w: 12, h: 0.6 });

  await pptx.writeFile({ fileName: path.join(OUT, "05_presentation.pptx") });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await buildReport();
  const n = await buildAiEvidence();
  buildTexts();
  await buildPptx();
  for (const f of fs.readdirSync(OUT).sort()) console.log(f.padEnd(24), fs.statSync(path.join(OUT, f)).size, "bytes");
  console.log("AI exchanges:", n, "| release line:", commitLine);
})().catch((e) => { console.error(e); process.exit(1); });
