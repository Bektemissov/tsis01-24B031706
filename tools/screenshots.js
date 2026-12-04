// Takes local screenshots for docs/evidence (desktop and phone, three languages).
// Usage: node tools/screenshots.js [base-url]   (default: local copy of src/)
const path = require("path");
const { chromium } = require("playwright");
const { start } = require("../tests/serve");

(async () => {
  let server, base = process.argv[2];
  if (!base) { server = await start(0); base = `http://127.0.0.1:${server.address().port}`; }
  const out = path.join(__dirname, "..", "docs", "evidence");
  const b = await chromium.launch();
  const shots = [
    { name: "local-desktop-en", w: 1280, h: 800, url: "/?lang=en" },
    { name: "local-desktop-ru-full", w: 1280, h: 800, url: "/?lang=ru", full: true },
    { name: "local-mobile-kk", w: 375, h: 812, url: "/?lang=kk" },
    { name: "local-mobile-menu-ru", w: 375, h: 812, url: "/?lang=ru", menu: true },
    { name: "local-404-kk", w: 1280, h: 800, url: "/missing-page?lang=kk" },
  ];
  for (const s of shots) {
    const ctx = await b.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    await p.goto(base + s.url);
    if (s.menu) { await p.click('[data-testid="menu"]'); await p.waitForTimeout(400); }
    await p.screenshot({ path: path.join(out, s.name + ".png"), fullPage: !!s.full });
    await ctx.close();
    console.log("saved", s.name);
  }
  await b.close();
  if (server) server.close();
})();
