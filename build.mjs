// Builds the static site into dist/ (one folder per route, so refreshes work on GitHub Pages).
// Usage: node build.mjs [--config path/to/config.js] [--out dir]
// Env:   BASE_PATH (e.g. "/direct/", used only by 404.html), SITE_URL (absolute URL for og:image).
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { layout } from "./src/layout.mjs";
import * as P from "./src/pages.mjs";
import { slugFor, demoOn } from "./src/components.mjs";
import { CREATORS, demoSlug, personSlug, who } from "./src/demo.mjs";
import { NAV } from "./src/layout.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const arg = (name, def) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : def;
};
const configPath = resolve(arg("--config", join(root, "config.js")));
const out = resolve(arg("--out", join(root, "dist")));
const BASE_PATH = (process.env.BASE_PATH || "/").replace(/\/?$/, "/");
const SITE_URL = process.env.SITE_URL || "";

const cfg = (await import(pathToFileURL(configPath).href + `?t=${Date.now()}`)).default;

// ---- validate config ----
const errors = [];
const isUrl = (v) => v === "" || /^https:\/\/\S+$/.test(v);
for (const k of ["X_URL", "TELEGRAM_URL", "REPO_URL", "RPC_URL"]) if (!isUrl(cfg[k] ?? "")) errors.push(`${k} must be empty or an https:// URL`);
const isMint = (s) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
if (cfg.DIRECT_CA && !isMint(cfg.DIRECT_CA)) errors.push("DIRECT_CA is not a valid Solana address");
if (typeof cfg.PAYOUTS_LIVE !== "boolean") errors.push("PAYOUTS_LIVE must be true or false");
if (cfg.DEMO_DATA !== undefined && typeof cfg.DEMO_DATA !== "boolean") errors.push("DEMO_DATA must be true or false");
if (!Array.isArray(cfg.LAUNCHES)) errors.push("LAUNCHES must be an array");
(cfg.LAUNCHES || []).forEach((l, i) => {
  if (!isMint(l.ca || "")) errors.push(`LAUNCHES[${i}].ca is not a valid Solana address`);
  if (!/^[A-Za-z0-9_]{1,15}$/.test(l.handle || "")) errors.push(`LAUNCHES[${i}].handle must be an X handle without @`);
  if (!/^[A-Za-z0-9]{1,10}$/.test(l.ticker || "")) errors.push(`LAUNCHES[${i}].ticker must be 1–10 letters/numbers, no $`);
  if (!l.name) errors.push(`LAUNCHES[${i}].name is required`);
  if (l.launchedAt && Number.isNaN(Date.parse(l.launchedAt))) errors.push(`LAUNCHES[${i}].launchedAt is not a date`);
});
if (errors.length) {
  console.error("Config errors:\n- " + errors.join("\n- "));
  process.exit(1);
}

// ---- write ----
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, "src/assets"), join(out, "assets"), { recursive: true });
await writeFile(join(out, ".nojekyll"), "");

// Search index for the header search (paths are relative to the site root).
cfg._search = [
  ...NAV.map((n) => ({ t: n.label, s: "Page", h: n.route ? `${n.route}/` : "", k: "page" })),
  ...cfg.LAUNCHES.map((l) => ({ t: `$${l.ticker}`, s: `${l.name} · @${l.handle}`, h: `token/${slugFor(l)}/`, k: "coin" })),
  ...(demoOn(cfg) ? CREATORS.flatMap((c) => [
    { t: `$${c.ticker}`, s: `${c.coin} · ${c.pair} · ${who(c)}`, h: `token/${demoSlug(c)}/`, k: "coin" },
    { t: c.name, s: `${c.handle ? `@${c.handle} · ` : ""}${c.role}`, h: `people/${personSlug(c)}/`, k: "person" },
  ]) : []),
];

const pages = [
  { route: "", title: "", body: P.home },
  { route: "coins", title: "Coins", body: P.coins },
  { route: "launch", title: "Launch", body: P.launch },
  { route: "claim", title: "Claim to bank", body: P.claim },
  { route: "ledger", title: "Ledger", body: (c, d) => P.ledger(c, d) },
  { route: "burns", title: "Burns", body: P.burns },
  { route: "direct", title: "$DIRECT", body: P.direct },
  { route: "docs", title: "Docs", body: P.docs },
];

const write = async (rel, html) => {
  const file = join(out, rel);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
};

for (const p of pages) {
  const depth = p.route ? 1 : 0;
  await write(join(p.route, "index.html"), layout({ cfg, depth, route: p.route, title: p.title, body: p.body(cfg, depth), siteUrl: SITE_URL }));
}

const slugs = new Set();
for (const l of cfg.LAUNCHES) {
  const slug = slugFor(l);
  if (slugs.has(slug)) { console.error(`Duplicate coin slug: ${slug}`); process.exit(1); }
  slugs.add(slug);
  await write(join("token", slug, "index.html"), layout({ cfg, depth: 2, route: "coins", title: `$${l.ticker}`, body: P.token(cfg, 2, l), siteUrl: SITE_URL }));
}

let demoPages = 0;
if (demoOn(cfg)) {
  for (const c of CREATORS) {
    await write(join("token", demoSlug(c), "index.html"), layout({ cfg, depth: 2, route: "coins", title: `$${c.ticker}`, body: P.demoToken(cfg, 2, c), siteUrl: SITE_URL }));
    demoPages++;
    await write(join("people", personSlug(c), "index.html"), layout({ cfg, depth: 2, route: "", title: c.name, body: P.profile(cfg, 2, c), siteUrl: SITE_URL }));
    demoPages++;
  }
}

// 404.html can be served at any depth, so it resolves links against the site base.
const nf = layout({ cfg, depth: 0, route: null, title: "Page not found", body: P.notFound(cfg, 0), siteUrl: SITE_URL })
  .replace("<head>\n", `<head>\n<base href="${BASE_PATH}">\n`);
await write("404.html", nf);

console.log(`Built ${pages.length} pages + ${cfg.LAUNCHES.length + demoPages} coin and profile pages + 404 → ${out} (base ${BASE_PATH})`);
