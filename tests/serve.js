// Tiny static server for src/ (local preview and tests). No dependencies.
// Mimics the host: unknown paths get 404.html with status 404.
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "src");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function start(port = 0) {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const file = path.normalize(path.join(ROOT, p));
    const send = (status, f) => {
      res.writeHead(status, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
      fs.createReadStream(f).pipe(res);
    };
    if (!file.startsWith(ROOT) || path.basename(file).startsWith(".")) return send(404, path.join(ROOT, "404.html"));
    fs.stat(file, (err, st) => (err || !st.isFile() ? send(404, path.join(ROOT, "404.html")) : send(200, file)));
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve(server)));
}

module.exports = { start, ROOT };

if (require.main === module) {
  start(Number(process.env.PORT) || 8080).then((s) =>
    console.log(`Serving src/ at http://127.0.0.1:${s.address().port}/`)
  );
}
