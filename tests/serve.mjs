// Tiny static server that mimics GitHub Pages: serves <dir> under <base>,
// maps folders to index.html, and falls back to 404.html with status 404.
// CLI: node tests/serve.mjs dist 8080 /direct/
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".txt": "text/plain",
};

export function serve(dir, port = 0, base = "/") {
  const root = resolve(dir);
  base = base.replace(/\/?$/, "/");
  const server = createServer(async (req, res) => {
    const send = async (file, status = 200) => {
      res.writeHead(status, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
      res.end(await readFile(file));
    };
    try {
      const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (!url.startsWith(base)) return send(join(root, "404.html"), 404);
      let file = normalize(join(root, url.slice(base.length)));
      if (!file.startsWith(root)) return send(join(root, "404.html"), 404);
      const s = await stat(file).catch(() => null);
      if (s?.isDirectory()) {
        if (!url.endsWith("/")) { res.writeHead(301, { location: url + "/" }); return res.end(); }
        file = join(file, "index.html");
      }
      if (!(await stat(file).catch(() => null))) return send(join(root, "404.html"), 404);
      return send(file);
    } catch {
      res.writeHead(500); res.end("error");
    }
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok(server)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir = "dist", port = "8080", base = "/"] = process.argv.slice(2);
  const s = await serve(dir, +port, base);
  console.log(`Serving ${dir} at http://127.0.0.1:${s.address().port}${base.replace(/\/?$/, "/")}`);
}
