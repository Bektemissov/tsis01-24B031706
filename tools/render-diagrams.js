// Renders docs/diagrams/*.mmd to PNG with the local mermaid package (no network).
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

(async () => {
  const dir = path.join(__dirname, "..", "docs", "diagrams");
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  await page.setContent("<!doctype html><html><body style='margin:0;background:#fff'><div id='out'></div></body></html>");
  await page.addScriptTag({ path: require.resolve("mermaid/dist/mermaid.min.js") });
  await page.evaluate(() => window.mermaid.initialize({ startOnLoad: false, theme: "neutral", securityLevel: "strict" }));
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".mmd"))) {
    const src = fs.readFileSync(path.join(dir, f), "utf8");
    await page.evaluate(async (code) => {
      const { svg } = await window.mermaid.render("d" + Date.now(), code);
      document.getElementById("out").innerHTML = svg;
    }, src);
    const el = await page.$("#out svg");
    await el.screenshot({ path: path.join(dir, f.replace(/\.mmd$/, ".png")) });
    console.log("rendered", f);
  }
  // wireframes (SVG) to PNG for the report
  for (const f of fs.readdirSync(dir).filter((f) => f.startsWith("wireframe") && f.endsWith(".svg"))) {
    await page.setContent(`<!doctype html><body style="margin:0">${fs.readFileSync(path.join(dir, f), "utf8")}</body>`);
    await (await page.$("svg")).screenshot({ path: path.join(dir, f.replace(/\.svg$/, ".png")) });
    console.log("rendered", f);
  }
  await browser.close();
})();
