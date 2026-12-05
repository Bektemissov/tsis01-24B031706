// Automated checks for the site in src/ (Playwright + Chromium).
// Run: npm test   — writes a log to docs/evidence/test-output.txt
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { chromium } = require("playwright");
const { start, ROOT } = require("./serve");

const results = [];
const LOG = path.join(__dirname, "..", "docs", "evidence", "test-output.txt");

function assert(cond, msg) { if (!cond) throw new Error(msg); }

function loadDict() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js", "i18n.js"), "utf8"), ctx);
  return ctx.window.I18N;
}

async function main() {
  const server = await start(0);
  const BASE = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();

  async function page(opts = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "en-US", ...opts });
    const p = await ctx.newPage();
    p._errors = [];
    p.on("pageerror", (e) => p._errors.push(String(e)));
    // The 404 page itself answers with status 404 on purpose: that is not a script error.
    p.on("console", (m) => { if (m.type() === "error" && m.location().url !== p.url()) p._errors.push(m.text()); });
    return p;
  }
  async function test(id, name, fn) {
    const t0 = Date.now();
    try { await fn(); results.push({ id, name, result: "PASS", ms: Date.now() - t0 }); }
    catch (e) { results.push({ id, name, result: "FAIL", ms: Date.now() - t0, error: e.message }); }
  }

  const DICT = loadDict();

  await test("T-01", "Every menu link points to an existing section", async () => {
    const p = await page();
    await p.goto(BASE + "/");
    const missing = await p.$$eval(".nav a", (as) => as.map((a) => a.getAttribute("href")).filter((h) => !document.querySelector(h)));
    assert(missing.length === 0, "missing targets: " + missing);
    await p.click('.nav a[href="#projects"]');
    await p.waitForTimeout(900);
    const top = await p.$eval("#projects", (el) => el.getBoundingClientRect().top);
    assert(top < 200 && top > -50, "projects not scrolled into view, top=" + top);
    await p.context().close();
  });

  for (const [id, lang, h2] of [["T-02", "ru", "Где я учусь"], ["T-03", "kk", "Қайда оқимын"], ["T-04", "en", "Where I study"]]) {
    await test(id, `Language button ${lang.toUpperCase()} switches all text, <html lang> and title`, async () => {
      const p = await page();
      await p.goto(BASE + "/");
      if (lang === "en") await p.click('[data-testid="lang-ru"]');
      await p.click(`[data-testid="lang-${lang}"]`);
      assert((await p.getAttribute("html", "lang")) === lang, "html lang not " + lang);
      assert((await p.textContent("#edu-title")) === h2, "heading not translated");
      assert((await p.title()) === DICT[lang]["meta.title"], "title not translated");
      assert((await p.getAttribute(`[data-testid="lang-${lang}"]`, "aria-pressed")) === "true", "aria-pressed not set");
      const wrong = await p.$$eval("[data-i18n]", (els, d) => els.filter((e) => e.textContent !== d[e.dataset.i18n]).map((e) => e.dataset.i18n), DICT[lang]);
      assert(wrong.length === 0, "not translated: " + wrong.join(", "));
      await p.context().close();
    });
  }

  await test("T-05", "Chosen language is remembered after reload and on the 404 page", async () => {
    const p = await page();
    await p.goto(BASE + "/");
    await p.click('[data-testid="lang-kk"]');
    await p.reload();
    assert((await p.getAttribute("html", "lang")) === "kk", "not kept after reload");
    await p.goto(BASE + "/no-such-page");
    assert((await p.getAttribute("html", "lang")) === "kk", "not kept on 404");
    await p.context().close();
  });

  await test("T-06", "?lang= parameter and browser language pick the language; unknown values are ignored", async () => {
    const p = await page();
    await p.goto(BASE + "/?lang=ru");
    assert((await p.getAttribute("html", "lang")) === "ru", "?lang=ru ignored");
    await p.context().close();
    const q = await page({ locale: "kk-KZ" });
    await q.goto(BASE + "/?lang=xx");
    assert((await q.getAttribute("html", "lang")) === "kk", "browser language kk not used");
    await q.context().close();
    const r = await page({ locale: "de-DE" });
    await r.goto(BASE + "/");
    assert((await r.getAttribute("html", "lang")) === "en", "fallback is not en");
    await r.context().close();
  });

  await test("T-07", "Dictionary is complete: same keys in kk/ru/en, no empty values, every key used in HTML exists", async () => {
    const keys = (l) => Object.keys(DICT[l]).sort().join("|");
    assert(keys("en") === keys("ru") && keys("en") === keys("kk"), "key sets differ");
    for (const l of ["kk", "ru", "en"]) for (const [k, v] of Object.entries(DICT[l])) assert(typeof v === "string" && v.trim(), `${l}.${k} empty`);
    for (const f of ["index.html", "404.html"]) {
      const html = fs.readFileSync(path.join(ROOT, f), "utf8");
      const used = [...html.matchAll(/data-i18n(?:-aria|-content)?="([^"]+)"/g)].map((m) => m[1]);
      const unknown = used.filter((k) => !(k in DICT.en));
      assert(unknown.length === 0, `${f}: unknown keys ${unknown}`);
    }
  });

  await test("T-08", "No horizontal scrolling at 320/375/768/1280/1920 px in all three languages", async () => {
    const bad = [];
    for (const w of [320, 375, 768, 1280, 1920]) {
      const p = await page({ viewport: { width: w, height: 800 } });
      for (const l of ["kk", "ru", "en"]) {
        await p.goto(`${BASE}/?lang=${l}`);
        const sw = await p.evaluate(() => document.documentElement.scrollWidth);
        if (sw > w) bad.push(`${w}px ${l}: ${sw}`);
      }
      await p.context().close();
    }
    assert(bad.length === 0, bad.join("; "));
  });

  await test("T-09", "Mobile menu (375 px) opens, closes with Escape and after choosing a link", async () => {
    const p = await page({ viewport: { width: 375, height: 812 } });
    await p.goto(BASE + "/");
    const menu = p.locator('[data-testid="menu"]');
    assert(await menu.isVisible(), "menu button hidden");
    assert(!(await p.locator('.nav a[href="#plans"]').isVisible()), "links visible before opening");
    await menu.click();
    assert((await menu.getAttribute("aria-expanded")) === "true", "not expanded");
    await p.waitForTimeout(300);
    assert(await p.locator('.nav a[href="#plans"]').isVisible(), "links not visible after opening");
    await p.keyboard.press("Escape");
    assert((await menu.getAttribute("aria-expanded")) === "false", "Escape did not close");
    await menu.click();
    await p.waitForTimeout(300);
    await p.click('.nav a[href="#plans"]');
    assert((await menu.getAttribute("aria-expanded")) === "false", "link did not close menu");
    await p.context().close();
  });

  await test("T-10", "Links and assets: external links are HTTPS and answer, no http:// assets, no broken local files", async () => {
    const p = await page();
    const failed = [];
    p.on("response", (r) => { if (r.url().startsWith(BASE) && r.status() >= 400) failed.push(r.url()); });
    await p.goto(BASE + "/");
    const urls = await p.$$eval("[href],[src]", (els) => els.map((e) => e.getAttribute("href") || e.getAttribute("src")));
    assert(!urls.some((u) => u.startsWith("http:")), "insecure http:// URL found");
    const ext = [...new Set(urls.filter((u) => u.startsWith("https://")))];
    for (const u of ext) {
      let status = 0;
      try { status = (await fetch(u, { redirect: "follow" })).status; } catch (e) { status = "error " + e.message; }
      if (status !== 200) failed.push(`${u} -> ${status}`);
    }
    assert(failed.length === 0, failed.join("; "));
    await p.context().close();
  });

  await test("T-11", "Accessibility basics: one h1, alt on images, labels on buttons, skip link, landmarks", async () => {
    const p = await page();
    await p.goto(BASE + "/");
    const r = await p.evaluate(() => ({
      h1: document.querySelectorAll("h1").length,
      noAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).length,
      unlabeled: [...document.querySelectorAll("button")].filter((b) => !(b.getAttribute("aria-label") || b.textContent.trim())).length,
      skip: !!document.querySelector('a.skip[href="#main"]'),
      main: !!document.querySelector("main#main"), nav: !!document.querySelector("nav[aria-label]"),
      langLabels: [...document.querySelectorAll("[data-lang]")].every((b) => b.getAttribute("aria-label")),
    }));
    assert(r.h1 === 1, "h1 count " + r.h1);
    assert(r.noAlt === 0 && r.unlabeled === 0, "missing alt or button label");
    assert(r.skip && r.main && r.nav && r.langLabels, JSON.stringify(r));
    await p.context().close();
  });

  await test("T-12", "Keyboard: first Tab reaches the skip link, Enter moves focus to main, focus outline is visible", async () => {
    const p = await page();
    await p.goto(BASE + "/");
    await p.keyboard.press("Tab");
    assert(await p.evaluate(() => document.activeElement.classList.contains("skip")), "skip link not first");
    const outline = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
    assert(outline !== "none", "no focus outline");
    await p.keyboard.press("Enter");
    assert(await p.evaluate(() => document.activeElement.id === "main" || location.hash === "#main"), "focus not moved to main");
    await p.keyboard.press("Tab");
    const tag = await p.evaluate(() => document.activeElement.tagName);
    assert(tag === "A" || tag === "BUTTON", "next focus not interactive: " + tag);
    await p.context().close();
  });

  await test("T-13", "Text contrast is at least 4.5:1 for body text, labels, buttons and links", async () => {
    const p = await page();
    await p.goto(BASE + "/");
    const low = await p.evaluate(() => {
      const parse = (c) => (c.match(/[\d.]+/g) || []).map(Number);
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c.length === 3 || (c.length === 4 && c[3] > 0.5)) return c.slice(0, 3); } return [13, 14, 16]; };
      const sel = ".hero__lead, .hero__kicker, .nav a, .langs__btn, .btn, .dash dt, .sec__num, .row__text, .row__name, .proj p, .proj__link, .podium li, .chips li, .route__step, .contact__text, .privacy p, .foot p, .foot a";
      return [...document.querySelectorAll(sel)].map((el) => {
        const a = lum(parse(getComputedStyle(el).color).slice(0, 3)), b = lum(bgOf(el));
        return { s: el.className || el.tagName, r: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) };
      }).filter((x) => x.r < 4.5).map((x) => `${x.s}=${x.r.toFixed(2)}`);
    });
    assert(low.length === 0, "low contrast: " + low.join(", "));
    await p.context().close();
  });

  await test("T-14", "Site still works when browser storage is blocked", async () => {
    const p = await page();
    await p.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); });
    await p.goto(BASE + "/");
    await p.click('[data-testid="lang-ru"]');
    assert((await p.getAttribute("html", "lang")) === "ru", "switch failed with blocked storage");
    assert(p._errors.length === 0, "errors: " + p._errors.join("; "));
    await p.context().close();
  });

  await test("T-15", "Security: no inline scripts/styles/handlers; script in ?lang= is not executed", async () => {
    for (const f of ["index.html", "404.html"]) {
      const html = fs.readFileSync(path.join(ROOT, f), "utf8");
      assert(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), f + ": inline <script>");
      assert(!/\son[a-z]+\s*=/i.test(html) && !/\sstyle\s*=/i.test(html) && !/<style/i.test(html), f + ": inline handler or style");
    }
    const ht = fs.readFileSync(path.join(ROOT, ".htaccess"), "utf8");
    assert(/Content-Security-Policy "default-src 'self'/.test(ht), "CSP missing in .htaccess");
    const p = await page();
    let dialog = false;
    p.on("dialog", (d) => { dialog = true; d.dismiss(); });
    await p.goto(BASE + "/?lang=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E");
    await p.waitForTimeout(300);
    assert(!dialog, "injected code ran");
    assert((await p.getAttribute("html", "lang")) === "en", "unknown lang not ignored");
    await p.context().close();
  });

  await test("T-16", "Reduced motion: all content is visible at once, without animation", async () => {
    const p = await page({ reducedMotion: "reduce" });
    await p.goto(BASE + "/");
    const hidden = await p.$$eval(".reveal", (els) => els.filter((e) => getComputedStyle(e).opacity !== "1").length);
    assert(hidden === 0, hidden + " blocks hidden");
    await p.context().close();
  });

  await test("T-17", "Without JavaScript the English content and menu links are readable", async () => {
    const p = await page({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });
    await p.goto(BASE + "/");
    assert((await p.textContent("#edu-title")) === "Where I study", "no English text");
    assert(await p.locator('.nav a[href="#contact"]').isVisible(), "menu links hidden without JS");
    const visible = await p.$$eval(".reveal", (els) => els.every((e) => getComputedStyle(e).opacity === "1"));
    assert(visible, "content hidden without JS");
    await p.context().close();
  });

  await test("T-18", "No JavaScript errors on the home page and the 404 page", async () => {
    for (const u of ["/", "/?lang=kk", "/missing"]) {
      const p = await page();
      await p.goto(BASE + u);
      await p.click('[data-testid="lang-ru"]');
      await p.waitForTimeout(200);
      assert(p._errors.length === 0, `${u}: ${p._errors.join("; ")}`);
      await p.context().close();
    }
  });

  await test("T-19", "Unknown address shows the custom 404 page with language buttons and a link home", async () => {
    const p = await page();
    const res = await p.goto(BASE + "/does-not-exist");
    assert(res.status() === 404, "status " + res.status());
    assert((await p.textContent("h1")) === "Page not found", "wrong heading");
    await p.click('[data-testid="lang-ru"]');
    assert((await p.textContent("h1")) === "Страница не найдена", "404 not translated");
    await p.click('a.btn[href="/"]');
    await p.waitForURL(BASE + "/");
    await p.context().close();
  });

  await test("T-20", "Markers for the course checking script and required meta tags", async () => {
    const p = await page();
    await p.goto(BASE + "/");
    const r = await p.evaluate(() => ({
      ids: [...document.querySelectorAll("[data-testid]")].map((e) => e.dataset.testid).sort().join(","),
      sec: [...document.querySelectorAll("[data-section]")].map((e) => e.dataset.section).sort().join(","),
      charset: !!document.querySelector('meta[charset="utf-8"]'), viewport: !!document.querySelector('meta[name="viewport"]'),
      title: document.title.length > 10,
    }));
    assert(r.ids === "lang-en,lang-kk,lang-ru,menu", "testids: " + r.ids);
    assert(r.sec === "activities,contact,education,intro,plans,privacy,projects,subjects", "sections: " + r.sec);
    assert(r.charset && r.viewport && r.title, "meta missing");
    const html404 = fs.readFileSync(path.join(ROOT, "404.html"), "utf8");
    for (const l of ["kk", "ru", "en"]) assert(html404.includes(`data-testid="lang-${l}"`), "404 lacks lang-" + l);
    await p.context().close();
  });

  await test("T-21", "Required content is present: KBTU, major, year, school, medal, plans, privacy, GitHub link", async () => {
    const p = await page();
    await p.goto(BASE + "/?lang=ru");
    const r = await p.evaluate(() => ({
      text: document.body.textContent, // textContent: some labels are shown in capitals by CSS
      subjects: document.querySelectorAll("#subjects .row").length,
      projects: document.querySelectorAll("#projects .proj").length,
      plans: document.querySelectorAll("#plans .route__step").length,
      gh: !!document.querySelector('a[href="https://github.com/Bektemissov"]'),
    }));
    for (const s of ["KBTU", "Информационные системы", "КРСШЛ №54", "Медаль Елбасы", "магистратуру", "Конфиденциальность"]) assert(r.text.includes(s), "missing: " + s);
    assert(r.subjects === 6 && r.projects === 2 && r.plans === 3 && r.gh, JSON.stringify({ ...r, text: undefined }));
    await p.context().close();
  });

  await test("T-22", "Whole site is small (under 100 KB) and loads nothing from other servers", async () => {
    let total = 0;
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const f = path.join(d, e.name); e.isDirectory() ? walk(f) : (total += fs.statSync(f).size); });
    walk(ROOT);
    assert(total < 100 * 1024, "size " + total);
    const p = await page();
    const foreign = [];
    p.on("request", (r) => { if (!r.url().startsWith(BASE)) foreign.push(r.url()); });
    await p.goto(BASE + "/");
    await p.waitForLoadState("networkidle");
    assert(foreign.length === 0, "external requests: " + foreign);
    await p.context().close();
  });

  await test("T-23", "Server rules (.htaccess): custom 404, HTTPS redirect, security headers, UTF-8, no folder listing", async () => {
    const ht = fs.readFileSync(path.join(ROOT, ".htaccess"), "utf8");
    for (const s of ["ErrorDocument 404 /404.html", "RewriteCond %{HTTPS} off", "X-Content-Type-Options", "X-Frame-Options", "Referrer-Policy", "AddDefaultCharset UTF-8", "Options -Indexes"]) assert(ht.includes(s), "missing: " + s);
  });

  await test("T-24", "Kazakh letters (ә ғ қ ң ө ұ ү і) are in the text and rendered as UTF-8", async () => {
    const p = await page();
    await p.goto(BASE + "/?lang=kk");
    const text = await p.evaluate(() => document.body.innerText + document.characterSet);
    for (const ch of "әғқңөұүі") assert(text.includes(ch), "letter not found: " + ch);
    assert(text.endsWith("UTF-8"), "charset not UTF-8");
    await p.context().close();
  });

  await test("T-25", "Subjects: six subjects, each with a name and a description, in all three languages", async () => {
    const p = await page();
    for (const l of ["kk", "ru", "en"]) {
      await p.goto(`${BASE}/?lang=${l}`);
      const rows = await p.$$eval("#subjects .row", (rs) => rs.map((r) => [r.querySelector(".row__name").textContent.trim(), r.querySelector(".row__text").textContent.trim()]));
      assert(rows.length === 6, `${l}: ${rows.length} subjects`);
      assert(rows.every(([n, d]) => n.length > 2 && d.length > 15), `${l}: empty name or description`);
    }
    await p.context().close();
  });

  await test("T-26", "Privacy: statement shown in all languages; no forms, no cookies, nothing stored except the language", async () => {
    const p = await page();
    for (const [l, word] of [["en", "cookies"], ["ru", "cookies"], ["kk", "cookie"]]) {
      await p.goto(`${BASE}/?lang=${l}`);
      const t = await p.textContent('[data-section="privacy"]');
      assert(t.includes(word), `${l}: privacy text does not mention ${word}`);
    }
    await p.click('[data-testid="lang-ru"]');
    const r = await p.evaluate(() => ({ forms: document.forms.length, inputs: document.querySelectorAll("input,textarea,select").length, cookie: document.cookie, keys: Object.keys(localStorage) }));
    assert(r.forms === 0 && r.inputs === 0, "form or input found");
    assert(r.cookie === "", "cookie set: " + r.cookie);
    assert(r.keys.join() === "site-lang", "unexpected storage keys: " + r.keys);
    await p.context().close();
  });

  await test("T-27", "Sport and plans: four achievements, three interests and three plans are shown", async () => {
    const p = await page();
    await p.goto(BASE + "/?lang=ru");
    const r = await p.evaluate(() => ({
      ach: document.querySelectorAll('[data-section="activities"] .podium li').length,
      int: document.querySelectorAll('[data-section="activities"] .chips li').length,
      plans: [...document.querySelectorAll('[data-section="plans"] .route__step')].map((s) => s.textContent.trim()),
    }));
    assert(r.ach === 4 && r.int === 3, JSON.stringify(r));
    assert(r.plans.length === 3 && r.plans.some((t) => t.includes("магистратур")), "plans: " + r.plans);
    await p.context().close();
  });

  // ---- checks added after the AI code review (findings R-01 ... R-06, see docs/05_ai_review.md) ----
  await test("T-31", "R-01: with the mobile menu open, Tab moves through the menu links and back to the menu button", async () => {
    const p = await page({ viewport: { width: 375, height: 812 } });
    await p.goto(BASE + "/?lang=en");
    await p.click('[data-testid="menu"]');
    const seen = [await p.evaluate(() => document.activeElement.getAttribute("href"))];
    for (let i = 0; i < 6; i++) { await p.keyboard.press("Tab"); seen.push(await p.evaluate(() => document.activeElement.getAttribute("href") || document.activeElement.dataset.testid)); }
    const want = ["#education", "#subjects", "#projects", "#activities", "#plans", "#contact", "menu"];
    assert(JSON.stringify(seen) === JSON.stringify(want), "focus order: " + seen);
    await p.keyboard.press("Shift+Tab");
    assert((await p.evaluate(() => document.activeElement.getAttribute("href"))) === "#contact", "Shift+Tab from button did not go to the last link");
    await p.context().close();
  });

  await test("T-32", "R-02: CSS and JS links carry a version (?v=) so the host's 30-day cache cannot serve old files", async () => {
    for (const f of ["index.html", "404.html"]) {
      const html = fs.readFileSync(path.join(ROOT, f), "utf8");
      const refs = [...html.matchAll(/(?:href|src)="([^"]+\.(?:css|js)[^"]*)"/g)].map((m) => m[1]);
      assert(refs.length === 4, `${f}: expected 4 CSS/JS links, got ${refs.length}`);
      const bad = refs.filter((r) => !/\?v=\d+$/.test(r));
      assert(bad.length === 0, `${f}: no version on ${bad}`);
      assert(new Set(refs.map((r) => r.split("?v=")[1])).size === 1, `${f}: different versions ${refs}`);
    }
  });

  await test("T-33", "R-03: the accessible name of each language button starts with its visible text (WCAG 2.5.3)", async () => {
    const p = await page();
    for (const f of ["/", "/404.html"]) {
      await p.goto(BASE + f);
      const bad = await p.$$eval("[data-lang]", (bs) => bs.filter((b) => !b.getAttribute("aria-label").startsWith(b.textContent.trim())).map((b) => b.textContent));
      assert(bad.length === 0, `${f}: name does not start with visible text: ${bad}`);
    }
    await p.context().close();
  });

  await test("T-34", "R-04: with reduced motion, no animation keeps repeating (the live dot stops)", async () => {
    const p = await page({ reducedMotion: "reduce" });
    await p.goto(BASE + "/");
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({
      iter: getComputedStyle(document.querySelector(".dot--live")).animationIterationCount,
      running: document.getAnimations().filter((a) => a.playState === "running").length,
    }));
    assert(r.iter === "1" && r.running === 0, JSON.stringify(r));
    await p.context().close();
  });

  await test("T-35", "R-05: links do not open new tabs (no target=_blank)", async () => {
    for (const f of ["index.html", "404.html"]) {
      const html = fs.readFileSync(path.join(ROOT, f), "utf8");
      assert(!/target="_blank"/.test(html), f + " has target=_blank");
    }
  });

  await test("T-36", "R-06: every list with hidden bullets keeps list semantics (role=list) for Safari VoiceOver", async () => {
    const p = await page();
    await p.goto(BASE + "/");
    const bad = await p.$$eval("ul, ol", (ls) => ls.filter((l) => getComputedStyle(l).listStyleType === "none" && l.getAttribute("role") !== "list").map((l) => l.className || l.parentElement.className));
    assert(bad.length === 0, "lists without role=list: " + bad);
    await p.context().close();
  });

  await browser.close();
  server.close();

  const pass = results.filter((r) => r.result === "PASS").length;
  const fail = results.length - pass;
  const lines = [
    `TSIS #01 automated checks — ${new Date().toISOString()}`,
    `Browser: Chromium (Playwright ${require("playwright/package.json").version}), node ${process.version}`,
    "",
    ...results.map((r) => `${r.result.padEnd(4)}  ${r.id}  ${r.name}${r.error ? "\n        -> " + r.error : ""}`),
    "",
    `Total: ${results.length}, passed: ${pass}, failed: ${fail}`,
  ];
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  fs.writeFileSync(LOG, lines.join("\n") + "\n");
  console.log(lines.join("\n"));
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(2); });
