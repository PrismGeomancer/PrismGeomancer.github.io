// DIRECT checks. Run: node tests/run.mjs
// (a) leftover old names, (b) every route returns 200 from a local static server under a subpath,
// (c) no empty or "#" hrefs, (d) config hides empty links / shows filled ones.
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { serve } from "./serve.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const BASE = "/direct/";
let failed = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); if (!cond) failed++; };

async function walk(dir, skip = []) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (skip.some((s) => p.includes(s))) continue;
    if (e.isDirectory()) out.push(...(await walk(p, skip)));
    else out.push(p);
  }
  return out;
}

function build(out, config) {
  const args = ["build.mjs", "--out", out];
  if (config) args.push("--config", config);
  execFileSync(process.execPath, args, { cwd: root, env: { ...process.env, BASE_PATH: BASE }, stdio: "pipe" });
}

const tmp = await mkdtemp(join(tmpdir(), "direct-test-"));
const distA = join(tmp, "default");
const distB = join(tmp, "filled");
// The "empty values hide" checks need the repo config with its links blanked.
const emptyCfg = join(tmp, "empty.config.mjs");
await writeFile(emptyCfg, (await readFile(join(root, "config.js"), "utf8")).replace(/(X_URL: )"[^"]*"/, '$1""'));
build(distA, emptyCfg);

// ---------- (a) leftovers ----------
console.log("\n(a) Leftover old names");
// Same pattern as the brief: grep -rinE "payout|paydotout|paycat|pcat|bcat|\$PAY\b|usepaid"
const OLD = /payout|paydotout|paycat|pcat|bcat|\$PAY\b|usepaid/i;
// Allowed: the generic noun "payouts"/PAYOUTS_LIVE, and @UsePaid inside the kept Toly quote + attribution.
const allowed = (line) =>
  line
    .replace(/payouts(_live)?/gi, "")
    .replace(/“The normie reaction to @UsePaid[^”]*”/g, "")
    .replace(/About @UsePaid, not DIRECT — no endorsement\./g, "");
const scan = [
  ...(await walk(distA)),
  ...(await walk(join(root, "src"))),
  join(root, "config.js"), join(root, "build.mjs"), join(root, "README.md"), join(root, ".github/workflows/pages.yml"),
].filter((f) => /\.(html|mjs|js|css|md|yml|json)$/.test(f));
const bad = [];
let allowedHits = 0;
for (const f of scan) {
  const text = await readFile(f, "utf8").catch(() => "");
  text.split("\n").forEach((line, i) => {
    if (!OLD.test(line)) return;
    if (OLD.test(allowed(line))) bad.push(`${relative(root, f).replace(/^\.\.\/.*?direct-test-[^/]+\//, "dist/")}:${i + 1}: ${line.trim().slice(0, 140)}`);
    else allowedHits++;
  });
}
bad.forEach((b) => console.log("      " + b));
ok(bad.length === 0, `no old brand names left (${allowedHits} allowed lines: "payouts" noun, Toly quote/attribution)`);

// ---------- (b) routes ----------
const ROUTES = ["", "coins/", "launch/", "claim/", "ledger/", "burns/", "direct/", "docs/"];
async function checkRoutes(dist, label, extra = []) {
  const server = await serve(dist, 0, BASE);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const pages = [...ROUTES, ...extra];
  for (const r of pages) {
    const res = await fetch(origin + BASE + r);
    ok(res.status === 200, `${label} GET ${BASE}${r} → ${res.status}`);
  }
  // Every local href/src on every page resolves (relative paths work from the subpath).
  let refs = 0, broken = [];
  for (const r of pages) {
    const html = await (await fetch(origin + BASE + r)).text();
    for (const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const v = m[1];
      if (/^(https?:|mailto:|data:)/.test(v)) continue;
      const u = new URL(v, origin + BASE + r);
      u.hash = "";
      refs++;
      const s = (await fetch(u)).status;
      if (s !== 200) broken.push(`${BASE}${r} → ${v} (${s})`);
    }
  }
  broken.forEach((b) => console.log("      " + b));
  ok(broken.length === 0, `${label} all ${refs} local links/assets resolve under ${BASE}`);
  const nf = await fetch(origin + BASE + "token/nope-1234/");
  const nfHtml = await nf.text();
  ok(nf.status === 404 && nfHtml.includes("Page not found") && nfHtml.includes(`<base href="${BASE}">`), `${label} unknown route serves 404.html with base ${BASE}`);
  server.close();
}
console.log("\n(b) Routes (default config)");
const DEMO_ROUTES = ["rocket", "gpu", "stack", "based", "shark", "arkd"].map((t) => `token/${t}-demo/`);
await checkRoutes(distA, "default", DEMO_ROUTES);

// ---------- (c) empty hrefs ----------
console.log("\n(c) Empty / placeholder links");
const htmlA = (await walk(distA)).filter((f) => f.endsWith(".html"));
let emptyHits = [];
for (const f of htmlA) {
  const t = await readFile(f, "utf8");
  for (const m of t.matchAll(/\b(href|src)="(#?)"/g)) emptyHits.push(`${relative(distA, f)}: ${m[0]}`);
  for (const m of t.matchAll(/<a\b(?![^>]*\bhref=)[^>]*>/g)) emptyHits.push(`${relative(distA, f)}: <a> without href`);
}
emptyHits.forEach((h) => console.log("      " + h));
ok(emptyHits.length === 0, `no empty or "#" href/src in ${htmlA.length} pages`);

// ---------- (d) config hides empty links ----------
console.log("\n(d) Config: empty values hide, filled values show");
const all = async (dir) => (await Promise.all((await walk(dir)).filter((f) => f.endsWith(".html")).map((f) => readFile(f, "utf8")))).join("\n");
const A = await all(distA);
const home = await readFile(join(distA, "index.html"), "utf8");
const directA = await readFile(join(distA, "direct/index.html"), "utf8");
ok(!A.includes("DIRECT on X ↗") && !A.includes('aria-label="DIRECT on X"'), "X_URL empty → no X links");
ok(!A.includes("Telegram ↗"), "TELEGRAM_URL empty → no Telegram link");
ok(!A.includes("Source ↗"), "REPO_URL empty → no repo link");
ok(directA.includes("Not launched yet") && !directA.includes("data-direct-token"), "DIRECT_CA empty → $DIRECT shows “Not launched yet”, no contract field");
ok(!A.includes("d-banner"), "DEMO_DATA=true → no notice bar, no demo labels");
ok(!A.includes("1–2 business days"), "PAYOUTS_LIVE=false → “1–2 business days” never shown");
ok(!/>[^<]*Simulated[^<]*</.test(A), "no visible “Simulated” labels");
ok(home.includes("Elon Musk") && home.includes("$ROCKET") && home.includes("d-ribbon") && (await readFile(join(distA, "ledger/index.html"), "utf8")).includes(">@elonmusk</a>"),
  "DEMO_DATA=true → demo coins, totals, leaderboards and ledger rows");
ok((await readFile(join(distA, "docs/index.html"), "utf8")).includes("The people named aren’t involved with DIRECT."), "DEMO_DATA=true → docs explain the figures are illustrative");
ok(!A.includes(">Sample<"), "no per-section “Sample” tags");
ok(!/href="https:\/\/x\.com\/(elonmusk|saylor|brian_armstrong|mcuban|CathieDWood)"/.test(A), "demo people are never linked to their X accounts");
ok(!/>[^<]*\b[1-9A-HJ-NP-Za-km-z]{43,88}\b[^<]*</.test(await readFile(join(distA, "ledger/index.html"), "utf8")), "no invented transaction signatures in the ledger");
ok((await Promise.all((await walk(distA)).filter((f) => f.endsWith(".html")).map((f) => readFile(f, "utf8")))).every((t) => t.includes("d-demo-note")), "DEMO_DATA=true → fictional-data notice on every page");
ok(A.includes("Not financial advice. Meme coins can lose all their value.") && htmlA.every(Boolean), "footer risk line present");

const filledCfg = join(tmp, "filled.config.mjs");
await writeFile(filledCfg, `export default {
  SITE_NAME: "DIRECT", TICKER: "$DIRECT",
  DIRECT_CA: "So11111111111111111111111111111111111111112",
  X_URL: "https://x.com/example", TELEGRAM_URL: "https://t.me/example", REPO_URL: "https://github.com/example/direct",
  PAYOUTS_LIVE: true, DEMO_DATA: true,
  LAUNCHES: [{ ca: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", handle: "example", ticker: "TEST", name: "Test coin", launchedAt: "2026-11-26T18:00:00Z" }],
  RPC_URL: "https://api.mainnet-beta.solana.com",
};`);
build(distB, filledCfg);
const B = await all(distB);
const homeB = await readFile(join(distB, "index.html"), "utf8");
ok(B.includes('href="https://x.com/example"') && B.includes("DIRECT on X ↗"), "X_URL set → X links shown");
ok(B.includes('href="https://t.me/example"'), "TELEGRAM_URL set → Telegram link shown");
ok(B.includes('href="https://github.com/example/direct"'), "REPO_URL set → repo link shown");
ok((await readFile(join(distB, "direct/index.html"), "utf8")).includes("data-direct-token"), "DIRECT_CA set → on-chain panel shown");
ok(!B.includes("d-demo-note"), "real LAUNCHES → no fictional-data notice");
ok(!B.includes("d-banner") && B.includes("1–2 business days"), "PAYOUTS_LIVE=true → banner hidden, timing line shown");
ok(homeB.includes("@example launched <b") && homeB.includes("token/test-epjf/"), "LAUNCHES entry → live strip item + coin card");
ok(!B.includes("Elon Musk") && homeB.includes("Nothing paid out yet.") && !B.includes("people named aren’t involved"), "real LAUNCHES → demo data and demo notice switch off");
console.log("\n(b) Routes (filled config)");
await checkRoutes(distB, "filled", ["token/test-epjf/"]);

await rm(tmp, { recursive: true, force: true });
console.log(`\n${failed ? `${failed} check(s) failed` : "All checks passed"}`);
process.exit(failed ? 1 : 0);
