// Reusable pieces: live strip, coin cards, boards, leaderboards, tables, empty states.
import { esc, linkTo } from "./layout.mjs";
import { fa } from "./icons.mjs";
import { CREATORS, PAYOUTS, EVENTS, demoSlug, personSlug, ago, agoEl, sparkPoints, initials, sol, who } from "./demo.mjs";

export const shortCa = (ca) => (ca && ca.length > 10 ? `${ca.slice(0, 4)}…${ca.slice(-4)}` : ca || "");
export const slugFor = (l) => `${String(l.ticker).toLowerCase().replace(/[^a-z0-9]/g, "")}-${l.ca.slice(0, 4).toLowerCase()}`;
export const isoDate = (s) => (s ? new Date(s).toISOString().slice(0, 10) : "");

// Demo data fills the site while there are no real launches (config DEMO_DATA).
export const demoOn = (cfg) => cfg.DEMO_DATA === true && cfg.LAUNCHES.length === 0;

const timeEl = (iso) => (iso ? `<time datetime="${esc(iso)}" data-rel>${esc(isoDate(iso))}</time>` : "");

export const byNewest = (launches) =>
  [...launches].sort((a, b) => Date.parse(b.launchedAt || 0) - Date.parse(a.launchedAt || 0));

export const sectionHead = (icon, eyebrow, title, tag = "h2", right = "") =>
  `<div class="d-section-head"><div class="min-w-0"><div class="d-eyebrow">${fa(icon)}${esc(eyebrow)}</div><${tag} class="d-h2">${title}</${tag}></div>${right}</div>`;

// ---------- Live strip ----------
export function liveStrip(cfg, depth) {
  let body;
  if (cfg.LAUNCHES.length) {
    body = byNewest(cfg.LAUNCHES).slice(0, 12).map((l) =>
      `<a class="d-live-chip" href="${linkTo(depth, `token/${slugFor(l)}`)}"><span class="d-dot" aria-hidden="true"></span>@${esc(l.handle)} launched <b>$${esc(l.ticker)}</b><span class="d-live-time">· ${timeEl(l.launchedAt)}</span></a>`).join("\n");
  } else if (demoOn(cfg)) {
    body = EVENTS.map((e) =>
      `<a class="d-live-chip" href="${linkTo(depth, e.kind === "launch" ? `token/${demoSlug(e.c)}` : "ledger")}"><span class="d-dot${e.kind === "paid" ? " d-dot-gold" : ""}" aria-hidden="true"></span>${e.kind === "launch"
        ? `${esc(who(e.c))} launched <b>$${esc(e.c.ticker)}</b>`
        : `${esc(who(e.c))} got <b class="text-accent">${sol(e.c.fees * 0.9)}</b> to bank`}<span class="d-live-time">· ${agoEl(e.minsAgo)}</span></a>`).join("\n");
  } else {
    body = `<span class="d-live-empty">Nothing live yet. The first launch shows up here.</span>`;
  }
  return `<div class="d-live d-glass" aria-label="Live activity">
<span class="d-live-label"><span class="d-dot" aria-hidden="true"></span>Live</span>
<div class="d-live-track">${body}</div>
</div>`;
}

// ---------- Coins ----------
const avatar = (text, size, hue = "navy", field = true) =>
  `<span class="d-avatar shrink-0" data-hue="${hue}"${field ? ' data-field="img"' : ""} aria-hidden="true" style="width:${size}px;height:${size}px">${esc(text)}</span>`;
// Coin logo: glossy gradient coin with an icon.
export const coinLogo = (c, size) =>
  `<span class="d-avatar d-coinlogo shrink-0" data-hue="${c.hue}" aria-hidden="true" style="width:${size}px;height:${size}px">${fa(c.icon)}</span>`;

const coinData = (l) =>
  `data-coin data-ca="${esc(l.ca)}" data-ticker="${esc(l.ticker)}" data-name="${esc(l.name)}" data-launched="${esc(l.launchedAt || "")}"`;

export const fmtUsd = (n) => (n >= 1e6 ? `$${(n / 1e6).toFixed(2)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(1)}K` : `$${n.toFixed(2)}`);
export const fmtPct = (v) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;
export const spark = (c, cls = "d-spark") =>
  `<svg class="${cls}" viewBox="0 0 96 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${sparkPoints(c.seed, c.chg >= 0)}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"></polyline></svg>`;
export const price = (c) => (c.mc / 1e9).toFixed(7);

// Real coin. Numbers fill in from DexScreener.
export function tokenCard(l, depth) {
  return `<a class="d-token d-glass" href="${linkTo(depth, `token/${slugFor(l)}`)}" ${coinData(l)}>
<div class="d-token-top">${avatar(String(l.ticker)[0].toUpperCase(), 48)}
<div class="min-w-0 flex-1"><div class="flex items-center justify-between gap-2"><span class="d-token-tick">$${esc(l.ticker)}</span><span class="d-chip-mono">${esc(shortCa(l.ca))}</span></div>
<div class="d-token-name">${esc(l.name)}</div></div></div>
<div class="d-token-mid"><div><div class="d-label">mcap</div><div class="d-num" data-field="mc">—</div></div>
<div class="text-right"><div class="d-label">24h</div><div class="d-num-sm" data-field="chg">—</div></div></div>
<div class="d-token-foot"><span class="truncate">Fees to @${esc(l.handle)}</span><span class="shrink-0 tabular-nums" data-field="price">—</span></div>
</a>`;
}

// Demo coin.
export function demoTokenCard(c, depth) {
  return `<a class="d-token d-glass" href="${linkTo(depth, `token/${demoSlug(c)}`)}" data-coin data-ticker="${esc(c.ticker)}" data-name="${esc(c.coin)}" data-new="${c.minsAgo}" data-mc="${c.mc}" data-vol="${c.vol}" data-pct="${c.curve}">
<div class="d-token-top">${coinLogo(c, 48)}
<div class="min-w-0 flex-1"><div class="flex items-center justify-between gap-2"><span class="d-token-tick">$${esc(c.ticker)}</span><span class="d-chip-mono">${esc(c.pair)}</span></div>
<div class="d-token-name">${esc(c.coin)}</div></div></div>
<div class="d-token-mid"><div><div class="d-label">mcap</div><div class="d-num">${fmtUsd(c.mc)}</div></div>
<div class="d-spark-wrap ${c.chg >= 0 ? "is-up" : "is-down"}">${spark(c)}<span class="d-num-sm">${fmtPct(c.chg)}</span></div></div>
<div class="d-curve" role="img" aria-label="${c.curve}% of bonding curve"><span style="width:${c.curve}%"></span></div>
<div class="d-token-foot"><span class="truncate">${c.curve}% curve · ${esc(who(c))}</span><span class="shrink-0 tabular-nums">$${price(c)}</span></div>
</a>`;
}

export const personAvatar = (c, size) => avatar(initials(c.name), size, c.hue, false);

export function miniCoin(l) {
  return `<div class="d-mini" ${coinData(l)}>
<div class="flex items-center gap-2">${avatar(String(l.ticker)[0].toUpperCase(), 32)}
<div class="min-w-0"><div class="truncate text-sm font-semibold">${esc(l.name)}</div><div class="text-xs text-muted-foreground">$${esc(l.ticker)} · <span class="font-mono">${esc(shortCa(l.ca))}</span></div></div></div>
<div class="mt-3 flex items-end justify-between gap-2 text-xs"><span><b class="text-sm tabular-nums" data-field="mc">—</b> <span class="text-muted-foreground">MC</span></span><span class="truncate text-muted-foreground">@${esc(l.handle)}</span></div>
</div>`;
}

export function demoMiniCoin(c) {
  return `<div class="d-mini">
<div class="flex items-center gap-2">${coinLogo(c, 32)}
<div class="min-w-0 flex-1"><div class="truncate text-sm font-semibold">${esc(c.coin)}</div><div class="text-xs text-muted-foreground">$${esc(c.ticker)} · ${esc(c.pair)}</div></div>
<span class="d-mini-chg ${c.chg >= 0 ? "is-up" : "is-down"}">${fmtPct(c.chg)}</span></div>
<div class="mt-3 flex items-end justify-between gap-2 text-xs"><span><b class="text-sm tabular-nums">${fmtUsd(c.mc)}</b> <span class="text-muted-foreground">MC</span></span><span class="truncate text-muted-foreground">${esc(c.name)}</span></div>
</div>`;
}

// Sort tabs + search + grid.
export function tokenBoard(cfg, depth, { heading = "Top tokens", headingTag = "h2", limit = 0, id = "board", eyebrow = "Market" } = {}) {
  const real = byNewest(cfg.LAUNCHES);
  const demo = demoOn(cfg);
  const cards = real.length
    ? (limit ? real.slice(0, limit) : real).map((l) => tokenCard(l, depth))
    : demo ? [...CREATORS].sort((a, b) => b.vol - a.vol).slice(0, limit || undefined).map((c) => demoTokenCard(c, depth)) : [];
  const total = real.length || (demo ? CREATORS.length : 0);
  const tabs = ["trending", "new", "graduating"]
    .map((t, i) => `<button type="button" class="d-tab" data-sort="${t}" aria-pressed="${i === 0}">${t}</button>`).join("");
  const grid = cards.length
    ? `<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-board-grid>
${cards.join("\n")}
</div>
<p class="d-empty mt-3" data-board-nomatch hidden>No coins match that search.</p>`
    : `<div class="d-empty d-glass">${fa("coins")}<p class="font-semibold">No coins yet.</p><p class="mt-1 text-sm text-muted-foreground"><a class="text-accent hover:underline" href="${linkTo(depth, "launch")}">Launch the first one.</a></p></div>`;
  const more = limit && total > cards.length
    ? `<div class="mt-5 text-right"><a class="d-more" href="${linkTo(depth, "coins")}">See all ${total} ${fa("arrow-right")}</a></div>` : "";
  const controls = `<div class="d-board-controls"><div class="d-tabs" role="group" aria-label="Sort coins">${tabs}</div>
<label class="d-search-input">${fa("magnifying-glass")}<input id="search" type="search" placeholder="Search coins or tickers…" aria-label="Search coins" autocomplete="off" data-board-search></label></div>`;
  return `<section id="${id}" class="mx-auto mt-20 max-w-6xl scroll-mt-24" data-board data-reveal>
${sectionHead("chart-line", eyebrow, esc(heading), headingTag, controls)}
${grid}
${more}
</section>`;
}

// ---------- Leaderboards ----------
const rank = (i) => `<span class="d-rank" data-rank="${i + 1}">${i + 1}</span>`;
const person = (c, sub) =>
  `${avatar(initials(c.name), 38, c.hue, false)}<span class="min-w-0"><span class="block truncate font-semibold">${esc(c.name)}</span><span class="block truncate text-xs text-muted-foreground">${esc(c.handle ? `@${c.handle}` : c.role)}${sub ? ` · ${sub}` : ""}</span></span>`;
const solAmt = (v, label) => `<span class="shrink-0 text-right"><span class="d-sol"><b>${v.toFixed(2)}</b> SOL</span><span class="block text-xs text-muted-foreground">${label}</span></span>`;

export function leaderboards(cfg, depth, { limit = 5 } = {}) {
  const prof = (c) => linkTo(depth, `people/${personSlug(c)}`);
  const on = demoOn(cfg);
  const max = Math.max(...CREATORS.map((c) => c.fees));
  const card = (icon, title, rows) => `<div class="d-board-card d-glass">
<div class="d-card-title">${fa(icon)}${title}</div>
<div class="mt-2">${rows}</div>
</div>`;
  const empty = `<p class="py-3 text-sm text-muted-foreground">Nothing paid out yet.</p>`;
  const earners = on
    ? [...CREATORS].sort((a, b) => b.fees - a.fees).slice(0, limit).map((c, i) =>
      `<a class="d-lb-row" href="${prof(c)}">${rank(i)}${person(c, `$${esc(c.ticker)}`)}${solAmt(c.fees, "fees earned")}<span class="d-lb-bar" style="--w:${Math.round((c.fees / max) * 100)}%"></span></a>`).join("")
    : empty;
  const payouts = on
    ? [...PAYOUTS].sort((a, b) => b.toBank - a.toBank).slice(0, limit).map((p, i) =>
      `<a class="d-lb-row" href="${prof(p)}">${rank(i)}${person(p, agoEl(p.minsAgo + 2))}${solAmt(p.toBank, "to bank")}</a>`).join("")
    : empty;
  return `<section class="mx-auto mt-20 max-w-6xl" data-reveal>
${sectionHead("trophy", "Creators", "Leaderboards")}
<div class="grid gap-4 lg:grid-cols-2">
${card("user", "Top X accounts by fees earned", earners)}
${card("sack-dollar", "Biggest payouts", payouts)}
</div>
</section>`;
}

// ---------- Tables, stats, headers ----------
export function table(columns, rows, emptyText, caption) {
  return `<div class="d-table-wrap d-glass">
<table class="d-table">
<caption class="sr-only">${esc(caption)}</caption>
<thead><tr>${columns.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>
<tbody>${rows.length ? rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${columns.length}" class="d-table-empty">${esc(emptyText)}</td></tr>`}</tbody>
</table>
</div>`;
}

export function statCard(label, right, value, sub, icon = "chart-line") {
  return `<div class="d-stat d-glass">
<div class="flex items-center justify-between gap-2 text-xs text-muted-foreground"><span class="d-stat-label">${fa(icon)}${esc(label)}</span><span>${esc(right)}</span></div>
<div class="d-stat-value">${esc(value)}</div>
<div class="mt-1 text-xs text-muted-foreground">${esc(sub)}</div>
</div>`;
}

export function pageHead(title, lead, extra = "", icon = "") {
  return `<section class="d-page-head mx-auto max-w-6xl">
${icon ? `<span class="d-page-icon">${fa(icon)}</span>` : ""}
<h1 class="d-page-title">${title}</h1>
${lead ? `<p class="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">${lead}</p>` : ""}
${extra}
</section>`;
}

export const note = (text) =>
  `<p class="d-sim" role="note">${fa("circle-info")}<span>${esc(text)}</span></p>`;
