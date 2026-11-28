// Page bodies. Strings come from direct-copy-deck.md.
import { esc, linkTo, asset } from "./layout.mjs";
import {
  liveStrip, coinLogo, personAvatar, demoTokenCard, tokenBoard, miniCoin, demoMiniCoin, byNewest, table, statCard, pageHead, note, shortCa, isoDate,
  demoOn, sectionHead, leaderboards, fmtUsd, fmtPct, spark, price,
} from "./components.mjs";
import { CREATORS, PAYOUTS, TOTALS, EVENTS, ago, agoEl, sol, who, personSlug, demoSlug } from "./demo.mjs";
import { fa } from "./icons.mjs";

// ---------- Home ----------

// The three example cards and their disclaimers are kept as in the template.
// Only change: "10% buyback & burn" -> "10% burn", and the brand name in the Giannini line.
const EXAMPLES = [
  {
    order: "md:order-1", featured: false, img: "jamie-dimon.jpg", alt: "Jamie Dimon", name: "Jamie Dimon",
    handle: "jamiedimon", title: "Chairman &amp; CEO, JPMorgan Chase",
    fees: "$8,250,000.00", burn: "−$825,000.00", bank: "$7,425,000.00", acct: "12••••789 · ••••0101",
    note: "Sample numbers and placeholder US account details — no payment was sent. Not affiliated with or endorsed by JPMorgan Chase. Photo: Wikimedia Commons (CC BY 2.0).",
  },
  {
    order: "md:order-2", featured: true, img: "BankofAmerica.jpg", alt: "Bank of America", name: "Bank of America",
    handle: "BankofAmerica", title: "Bank",
    fees: "$17,000,000.00", burn: "−$1,700,000.00", bank: "$15,300,000.00", acct: "98••••321 · ••••0103",
    note: "Sample numbers and placeholder US account details — no payment was sent. Not affiliated with or endorsed by Bank of America.",
  },
  {
    order: "md:order-3", featured: false, img: "giannini.jpg", alt: "A. P. Giannini", name: "A. P. Giannini",
    handle: "", title: "Founder, Bank of America (1870–1949)",
    fees: "$8,600,000.00", burn: "−$860,000.00", bank: "$7,740,000.00", acct: "45••••123 · ••••0102",
    note: "Sample numbers and placeholder US account details — no payment was sent. Historical figure; not affiliated with DIRECT. Photo: Wikimedia Commons.",
  },
];

function exampleCard(e, d) {
  const size = e.featured ? "h-20 w-20" : "h-14 w-14";
  return `<div class="d-example d-glass flex min-w-0 flex-col rounded-3xl border bg-card p-5 shadow-glow ${e.featured ? "is-featured border-social md:scale-105 md:p-7" : "border-border"} ${e.order}">
<div class="flex items-center gap-3">
<img alt="${e.alt}" width="256" height="256" loading="lazy" class="${size} shrink-0 rounded-full border border-border object-cover object-top" src="${asset(d, e.img)}">
<div class="min-w-0">
<div class="truncate font-display text-lg font-semibold">${e.name}</div>
${e.handle ? `<a href="https://x.com/${e.handle}" target="_blank" rel="noreferrer" class="text-sm font-medium text-social hover:underline">@${e.handle}</a>` : ""}
<div class="text-xs text-muted-foreground">${e.title}</div></div></div>
<div class="d-receipt mt-4 rounded-2xl bg-secondary p-4 text-sm">
<div class="flex items-baseline justify-between gap-3"><span class="min-w-0 text-muted-foreground">Creator fees</span><span class="shrink-0 whitespace-nowrap text-[13px] tabular-nums">${e.fees}</span></div>
<div class="mt-1 flex items-baseline justify-between gap-4"><span class="min-w-0 whitespace-nowrap text-[12px] text-fire">🔥 10% burn</span><span class="shrink-0 whitespace-nowrap text-[13px] tabular-nums">${e.burn}</span></div>
<div class="mt-2 flex items-baseline justify-between gap-3 border-t border-border pt-2 text-base font-semibold"><span>To bank</span><span class="shrink-0 whitespace-nowrap text-[13px] tabular-nums text-success">${e.bank}</span></div>
<div class="mt-2 flex items-baseline justify-between gap-3 text-[11px]"><span class="shrink-0 text-muted-foreground">Routing · Account</span><span class="shrink-0 whitespace-nowrap font-mono">${e.acct}</span></div></div>
<p class="mt-3 text-xs text-muted-foreground">${e.note}</p></div>`;
}

const bentoFoot = (label, icon) =>
  `<div class="d-bento-foot"><span class="d-bento-label">${fa(icon)}${label}</span><span class="d-open">Open ${fa("arrow-right")}</span></div>`;
const BENTO = "d-bento d-glass";

const step = (n, title, sub, icon) => `<div class="d-step">
<div class="flex items-center gap-3"><span class="d-step-n">${fa(icon)}</span>
<div><div class="font-medium">${title}</div><div class="text-xs text-muted-foreground">${sub}</div></div></div>
<span class="d-step-tag">Step ${n}</span></div>`;

export const claimSteps = (live) => [
  ["1", "Sign in with 𝕏", "Your handle is the proof", "x-twitter"],
  ["2", "Add bank", "Routing + account", "building-columns"],
  ["3", "Get paid", live ? "1–2 business days" : "Straight to your bank", "sack-dollar"],
];

// Small bar chart from a list of values (demo ledger/burns cards).
const bars = (values, tone) => {
  const max = Math.max(...values);
  return `<div class="d-bars" data-tone="${tone}" aria-hidden="true">${values.map((v) => `<span style="--h:${Math.max(8, Math.round((v / max) * 100))}%"></span>`).join("")}</div>`;
};

export function home(cfg, d) {
  const live = cfg.PAYOUTS_LIVE === true;
  const demo = demoOn(cfg);
  const coins = byNewest(cfg.LAUNCHES).slice(0, 4);
  const coinsInner = coins.length
    ? `<div class="grid gap-2 sm:grid-cols-2">${coins.map(miniCoin).join("\n")}</div>`
    : demo
      ? `<div class="grid gap-2 sm:grid-cols-2">${CREATORS.slice(0, 4).map(demoMiniCoin).join("\n")}</div>`
      : `<div class="d-empty flex-1">${fa("coins")}<p class="text-sm text-muted-foreground">No DIRECT coins yet.</p></div>`;
  const oldestFirst = [...PAYOUTS].reverse();
  const ribbon = demo
    ? `<section class="d-ribbon mx-auto mt-10 max-w-5xl" aria-label="Totals">
<div class="d-ribbon-item"><span class="d-ribbon-label">${fa("coins")}Creator fees earned</span><b>${sol(TOTALS.fees)}</b></div>
<div class="d-ribbon-item"><span class="d-ribbon-label">${fa("building-columns")}Paid to banks</span><b class="text-success">${sol(TOTALS.toBank)}</b></div>
<div class="d-ribbon-item"><span class="d-ribbon-label">${fa("fire")}$DIRECT burned</span><b class="text-fire">${sol(TOTALS.burned)}</b></div>
<div class="d-ribbon-item"><span class="d-ribbon-label">${fa("rocket")}Coins launched</span><b>${TOTALS.coins}</b></div>
</section>`
    : "";
  return `${liveStrip(cfg, d)}
<section class="d-hero relative text-center">
${demo ? `<div class="d-float d-float-l d-glass" aria-hidden="true"><span class="d-float-icon is-green">${fa("building-columns")}</span><span><b>+${PAYOUTS[0].toBank.toFixed(2)} SOL</b><small>${esc(who(PAYOUTS[0]))} → bank</small></span></div>
<div class="d-float d-float-r d-glass" aria-hidden="true"><span class="d-float-icon is-fire">${fa("fire")}</span><span><b>${PAYOUTS[0].burned.toFixed(2)} SOL</b><small>$DIRECT burned</small></span></div>` : ""}
<div class="d-hero-mark"><img src="${asset(d, "logo-192.png")}" alt="DIRECT logo" width="112" height="112"></div>
<div class="d-hero-eyebrow d-glass"><span class="d-dot" aria-hidden="true"></span>Built on Solana · paired with xStocks</div>
<h1 class="d-hero-title font-display font-semibold tracking-tight"><span class="d-line">Your coin earns.</span> <span class="d-mark">Your bank gets paid.</span></h1>
<p class="mx-auto mt-6 max-w-xl text-muted-foreground sm:text-lg">Launch a coin on pump.fun paired with stocks, USDC or any token. Its fees go to an X account. <b class="text-foreground">90% straight to their bank</b>, <span class="text-fire">10% burns $DIRECT</span>.</p>
<div class="mt-8 flex flex-wrap justify-center gap-3">
<button type="button" class="d-btn d-btn-lg d-btn-dark" data-action="x-signin">Claim with 𝕏</button>
<a class="d-btn d-btn-lg d-btn-outline" href="${linkTo(d, "launch")}">${fa("rocket")}Launch</a></div>
<ul class="d-trust" aria-label="How fees split">
<li>${fa("building-columns")}<span><b>90%</b> to the creator’s bank</span></li>
<li>${fa("fire")}<span><b>10%</b> burns $DIRECT</span></li>
<li>${fa("clock")}<span>Recipient set <b>once</b> at launch</span></li>
</ul>
${ribbon}
<div class="mx-auto mt-16 max-w-6xl scroll-mt-20 text-left" aria-label="Example claims">
<div class="d-eyebrow justify-center">${fa("receipt")}Examples · how a claim looks</div>
<div class="mt-5 grid gap-4 md:grid-cols-[1fr_1.1fr_1fr] md:items-center">
${EXAMPLES.map((e) => exampleCard(e, d)).join("\n")}
</div></div></section>
<section aria-labelledby="bank-context" class="d-quote d-glass mx-auto mt-6 grid max-w-6xl gap-8 py-8 sm:py-10 lg:grid-cols-[1.3fr_1fr] lg:gap-12" data-reveal>
<div class="min-w-0">
<a href="https://x.com/toly" target="_blank" rel="noreferrer" class="inline-flex items-center gap-3">
<img alt="Toly’s X profile picture" width="56" height="56" class="h-14 w-14 shrink-0 rounded-full border border-border object-cover" src="${asset(d, "toly-profile.jpg")}">
<div><div class="font-semibold">toly 🇺🇸 <span class="text-social">@toly</span></div>
<div class="text-sm text-muted-foreground">Anatoly Yakovenko · Co-founder of Solana</div></div></a>
<blockquote class="mt-5 border-l-2 border-social pl-5 text-xl font-medium leading-relaxed sm:text-2xl">“The normie reaction to @UsePaid is telling me that this would work if the money showed up in a boa account.”</blockquote>
<p class="mt-3 text-xs text-muted-foreground"><b>About @UsePaid, not DIRECT — no endorsement.</b> <a href="https://x.com/toly/status/2103991255181230388" target="_blank" rel="noreferrer" class="font-medium text-social hover:underline">Original post ↗</a></p></div>
<div class="min-w-0 lg:self-center">
<h2 id="bank-context" class="font-display text-2xl font-semibold sm:text-3xl">Creators don’t want SOL. They want rent money.</h2>
<p class="mt-3 leading-relaxed text-muted-foreground">SOL can swing hard between earning a fee and cashing it out. DIRECT is built to send creator fees to a bank account instead of leaving them in a wallet.</p>
<p class="mt-2 text-xs text-muted-foreground">${live ? "When payouts are live, fees convert to your local currency and land in your bank in 1–2 business days." : "Bank payouts aren’t live yet."}</p></div></section>
<section class="mx-auto mt-20 max-w-6xl" data-reveal>
${sectionHead("vault", "How it works", "One coin. Two destinations.")}
<div class="grid gap-4 md:grid-cols-6">
<a class="${BENTO} md:col-span-3 md:row-span-2" href="${linkTo(d, "coins")}">
${coinsInner}
${bentoFoot("Coins", "coins")}</a>
<a class="${BENTO} md:col-span-3 md:row-span-2" href="${linkTo(d, "claim")}">
<div class="grid gap-2">${claimSteps(live).map((s) => step(...s)).join("\n")}</div>
${bentoFoot("Bank payouts", "building-columns")}</a>
<a class="${BENTO} md:col-span-2" href="${linkTo(d, "ledger")}">
<div class="flex justify-between text-xs text-muted-foreground"><span>Creator fees paid out</span><span>All time</span></div>
<div class="d-bento-value">${demo ? sol(TOTALS.toBank) : "$0.00"}</div>
<div class="mt-1 text-xs text-muted-foreground">${demo ? `${TOTALS.payouts} payouts` : "0 payouts"}</div>
${demo ? bars(oldestFirst.map((p) => p.toBank), "green") : ""}
${bentoFoot("Ledger", "receipt")}</a>
<a class="${BENTO} md:col-span-2" href="${linkTo(d, "burns")}">
<div class="flex justify-between text-xs text-muted-foreground"><span>Burned back</span><span>10% of withdrawals</span></div>
<div class="d-bento-value">${demo ? sol(TOTALS.burned) : "$0.00"}</div>
<div class="mt-1 text-xs text-muted-foreground">${demo ? `${TOTALS.payouts} burns` : "0 burns"}</div>
${demo ? bars(oldestFirst.map((p) => p.burned), "fire") : ""}
${bentoFoot("Burns", "fire")}</a>
<a class="${BENTO} md:col-span-2" href="${linkTo(d, "launch")}">
<div class="text-xs uppercase tracking-widest text-muted-foreground">Token setup</div>
<div class="d-field-fake mt-3">Name · Ticker · xStock pair</div>
<div class="d-field-fake mt-2 text-muted-foreground">Fee set by the launchpad · 90% to your bank, 10% burns $DIRECT</div>
${bentoFoot("Launch", "rocket")}</a></div></section>
${tokenBoard(cfg, d, { limit: 6 })}
${leaderboards(cfg, d)}
<section class="d-cta mx-auto mt-20 max-w-6xl" data-reveal>
<div class="min-w-0"><div class="d-eyebrow d-eyebrow-light">${fa("rocket")}Ready when you are</div>
<h2 class="d-cta-title">Launch a coin. Send its fees home.</h2>
<p class="d-cta-sub mt-2">Pick a name, a ticker and the X handle that gets paid. 90% to the bank, 10% burns $DIRECT.</p></div>
<div class="flex flex-wrap gap-3"><a class="btn-gold d-btn d-btn-lg" href="${linkTo(d, "launch")}">${fa("rocket")}Launch a coin</a><a class="d-btn d-btn-lg d-btn-ghost" href="${linkTo(d, "docs")}">${fa("book-open")}Read the docs</a></div>
</section>`;
}

// ---------- Coins ----------
export const coins = (cfg, d) =>
  pageHead("Coins", "Every coin launched through DIRECT, with its market cap, curve progress and the X account its fees go to.", "", "coins") +
  tokenBoard(cfg, d, { heading: "All coins", id: "all", eyebrow: "Directory" }).replace("mt-20", "mt-2");

// ---------- Launch ----------
export function launch(cfg, d) {
  const field = (id, label, input, hint = "") => `<div class="grid gap-1.5">
<label for="${id}" class="d-label-strong">${label}</label>${input}${hint ? `<p id="${id}-hint" class="text-xs text-muted-foreground">${hint}</p>` : ""}</div>`;
  const inp = (id, ph, extra = "") => `<input id="${id}" class="d-input" placeholder="${ph}" autocomplete="off" ${extra}>`;
  const pairs = ["SOL", "USDC", "TSLAx", "NVDAx", "AAPLx", "SPYx", "QQQx"];
  return `${pageHead("Launch a coin", "Set a name, a ticker and what it pairs with. Pick the X handle that receives the creator fees.", "", "rocket")}
<section class="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.2fr_1fr]">
<form class="d-panel d-glass sm:p-7" data-launch-form novalidate>
<div class="grid gap-5">
${field("l-name", "Name", inp("l-name", "Rent Money", 'maxlength="32" required'))}
${field("l-ticker", "Ticker", `<div class="d-prefix"><span aria-hidden="true">$</span>${inp("l-ticker", "RENT", 'maxlength="10" required pattern="[A-Za-z0-9]{2,10}" aria-describedby="l-ticker-hint"')}</div>`, "2–10 letters or numbers.")}
<div class="grid gap-1.5"><label for="l-pair" class="d-label-strong">xStock pair</label>${inp("l-pair", "SOL, USDC, TSLAx…", 'list="pairs" maxlength="16" required')}<datalist id="pairs">${pairs.map((p) => `<option value="${p}">`).join("")}</datalist>
<div class="d-chips" role="group" aria-label="Quick pick">${pairs.map((p) => `<button type="button" class="d-chip" data-pair="${p}">${p}</button>`).join("")}</div></div>
${field("l-handle", "Fee recipient (X handle)", `<div class="d-prefix"><span aria-hidden="true">@</span>${inp("l-handle", "handle", 'maxlength="15" required pattern="[A-Za-z0-9_]{1,15}" aria-describedby="l-handle-hint"')}</div>`, "Fees go to the X handle you enter. 90% to their bank, 10% burns $DIRECT. Set once at launch.")}
<p class="d-error text-sm" data-launch-error role="alert" hidden></p>
<button type="submit" class="btn-gold d-btn d-btn-lg w-full">${fa("rocket")}Launch coin</button>
</div>
</form>
<div class="grid content-start gap-4">
<div class="d-preview d-glass" data-launch-preview aria-live="polite">
<div class="d-card-title">${fa("chart-line")}Live preview</div>
<div class="mt-4 flex items-center gap-3"><span class="d-avatar shrink-0" data-hue="gold" style="width:56px;height:56px" data-pv="initial" aria-hidden="true">?</span>
<div class="min-w-0"><div class="truncate font-display text-xl font-bold" data-pv="ticker">$TICKER</div><div class="truncate text-sm text-muted-foreground"><span data-pv="name">Coin name</span> · paired with <span data-pv="pair">—</span></div></div></div>
<div class="d-receipt mt-5 rounded-2xl p-4 text-sm">
<div class="flex justify-between gap-3"><span class="text-muted-foreground">Fee recipient</span><b data-pv="handle">@handle</b></div>
<div class="mt-2 flex justify-between gap-3"><span class="text-muted-foreground">To their bank</span><b class="text-success">90%</b></div>
<div class="mt-1 flex justify-between gap-3"><span class="text-fire">🔥 Burns $DIRECT</span><b>10%</b></div>
<div class="d-split mt-3" aria-hidden="true"><span></span><span></span></div></div>
<p class="mt-3 text-xs text-muted-foreground" data-pv="status">Fill in the form to see your coin.</p>
</div>
${note("Launching builds your coin’s preview here. Connecting to pump.fun comes next, so no token is created and nothing is signed.")}
</div>
</section>`;
}

// ---------- Claim ----------
export function claim(cfg, d) {
  const live = cfg.PAYOUTS_LIVE === true;
  const s = claimSteps(live);
  const headRow = ([n, t, sub, icon], extra = "") => `<div class="flex items-center gap-3"><span class="d-step-n">${fa(icon)}</span><div class="min-w-0 flex-1"><h2 class="font-semibold">${t}</h2><p class="text-xs text-muted-foreground">${sub}</p></div>${extra}</div>`;
  const check = (id) => `<span class="d-step-done" data-done="${id}" hidden>${fa("shield-halved")}Done</span>`;
  const bField = (id, label, attrs, cls = "") => `<div class="grid gap-1.5 ${cls}"><label for="${id}" class="d-label-strong">${label}</label><input id="${id}" class="d-input" autocomplete="off" spellcheck="false" ${attrs}><p class="d-msg" data-msg="${id}" aria-live="polite"></p></div>`;
  return `${pageHead("Claim to bank", "Sign in with the X handle a coin pays, add a bank, get paid.", "", "building-columns")}
<div class="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.25fr_1fr]">
<ol class="grid content-start gap-4">
<li class="d-panel d-glass">${headRow(s[0])}<div class="mt-4"><button type="button" class="d-btn d-btn-dark" data-action="x-signin">Claim with 𝕏</button></div></li>
<li class="d-panel d-glass">${headRow(s[1], check("bank"))}
<form class="mt-5" data-bank-form novalidate autocomplete="off">
<div class="grid gap-4 sm:grid-cols-2">
${bField("b-name", "Account holder", 'placeholder="Full name" maxlength="40"', "sm:col-span-2")}
<div class="grid gap-1.5 sm:col-span-2"><span class="d-label-strong" id="b-type-label">Account type</span>
<div class="d-seg" role="radiogroup" aria-labelledby="b-type-label"><label><input type="radio" name="b-type" value="Checking" checked><span>Checking</span></label><label><input type="radio" name="b-type" value="Savings"><span>Savings</span></label></div></div>
${bField("b-routing", "Routing number", 'placeholder="9 digits" inputmode="numeric" maxlength="9"')}
${bField("b-account", "Account number", 'placeholder="4–17 digits" inputmode="numeric" maxlength="17"')}
${bField("b-account2", "Confirm account number", 'placeholder="Type it again" inputmode="numeric" maxlength="17"', "sm:col-span-2")}
</div>
<div class="mt-5 flex flex-wrap items-center gap-3"><button type="submit" class="btn-gold d-btn d-btn-lg" data-bank-submit disabled>${fa("vault")}<span>Link bank</span></button>
<span class="d-lock">${fa("shield-halved")}Stays in this tab. Nothing is sent or saved.</span></div>
</form>
<div class="d-linked mt-5" data-bank-linked hidden>
<span class="d-linked-icon">${fa("building-columns")}</span>
<div class="min-w-0 flex-1"><div class="font-semibold">Bank linked</div><div class="text-sm text-muted-foreground" data-linked-text></div></div>
<button type="button" class="d-btn d-btn-outline" data-bank-change>Change</button>
</div></li>
<li class="d-panel d-glass">${headRow(s[2])}<div class="mt-4 flex flex-wrap items-center gap-3"><button type="button" class="d-btn d-btn-outline" data-claim>${fa("sack-dollar")}Claim fees</button><span class="text-xs text-muted-foreground">90% to your bank, 10% burns $DIRECT.</span></div>
<p class="d-claim-msg" data-claim-msg aria-live="polite" hidden></p></li>
</ol>
<aside class="grid content-start gap-4">
<div class="d-bankcard" aria-hidden="true">
<div class="flex items-center justify-between"><img src="${asset(d, "logo-112.png")}" alt="" width="40" height="40"><span class="d-bankcard-type" data-card="type">Checking</span></div>
<div class="d-bankcard-num" data-card="account">•••• •••• ••••</div>
<div class="flex items-end justify-between gap-3"><div class="min-w-0"><div class="d-bankcard-k">Account holder</div><div class="truncate font-semibold" data-card="name">Your name</div></div>
<div class="text-right"><div class="d-bankcard-k">Routing</div><div class="font-mono" data-card="routing">•••••••••</div></div></div>
</div>
<div class="d-panel d-glass">
<div class="d-card-title">${fa("circle-info")}How a claim splits</div>
<div class="d-split mt-4" aria-hidden="true"><span></span><span></span></div>
<div class="mt-3 flex justify-between text-sm"><span><b class="text-success">90%</b> to your bank</span><span><b class="text-fire">10%</b> burns $DIRECT</span></div>
</div>
</aside>
</div>`;
}

// ---------- Ledger / Burns ----------
const dash = `<span class="text-muted-foreground" title="Transaction links show here when payouts are live">—</span>`;

export function ledger(cfg, d) {
  const demo = demoOn(cfg);
  const rows = demo
    ? PAYOUTS.map((p) => [agoEl(p.minsAgo + 2), `<a class="d-cell-link" href="${linkTo(d, `people/${personSlug(p)}`)}">${esc(who(p))}</a>`, `$${esc(p.ticker)}`, sol(p.fees), `<span class="text-fire">${sol(p.burned)}</span>`, `<b class="text-success">${sol(p.toBank)}</b>`, dash])
    : [];
  return pageHead("Ledger", "Every creator fee sent to a bank: what was earned, what burned, what landed.", "", "receipt") +
    `<section class="mx-auto grid max-w-6xl gap-4">
<div class="grid gap-4 sm:grid-cols-3">${statCard("Creator fees", "All time", demo ? sol(TOTALS.fees) : "$0.00", demo ? `${TOTALS.payouts} payouts` : "0 payouts", "receipt")}${statCard("To bank", "90% of fees", demo ? sol(TOTALS.toBank) : "$0.00", "Sent to creators’ banks", "building-columns")}${statCard("Burned", "10% of fees", demo ? sol(TOTALS.burned) : "$0.00", "Bought and burned $DIRECT", "fire")}</div>
${table(["Time", "Handle", "Coin", "Fees", "Burned", "To bank", "Tx"], rows, "No payouts yet.", "Creator payouts")}
</section>`;
}

export function burns(cfg) {
  const demo = demoOn(cfg);
  const rows = demo ? PAYOUTS.map((p) => [agoEl(p.minsAgo + 2), `<b>$${esc(p.ticker)}</b>`, `<span class="text-fire">${sol(p.burned)}</span>`, dash]) : [];
  return pageHead("Burns", "10% of every claim buys $DIRECT and burns it. Each burn is listed here.", "", "fire") +
    `<section class="mx-auto grid max-w-6xl gap-4">
<div class="grid gap-4 sm:grid-cols-2">${statCard("Burned back", "10% of withdrawals", demo ? sol(TOTALS.burned) : "$0.00", demo ? `${TOTALS.payouts} burns` : "0 burns", "fire")}${statCard("Coins contributing", "All time", demo ? String(TOTALS.coins) : "0", "Each claim burns a share", "coins")}</div>
${table(["Time", "Coin", "Amount burned", "Tx"], rows, "No burns yet.", "$DIRECT burns")}
</section>`;
}

// ---------- $DIRECT ----------
export function direct(cfg) {
  const ca = cfg.DIRECT_CA;
  const demo = demoOn(cfg);
  const row = (k, v, field = "") => `<div class="d-dl-row"><dt>${k}</dt><dd${field ? ` data-field="${field}"` : ""}>${v}</dd></div>`;
  const onchain = ca
    ? `<div class="d-panel d-glass" data-direct-token data-ca="${esc(ca)}">
<div class="flex flex-wrap items-center justify-between gap-2"><h2 class="font-display text-xl font-semibold">On chain</h2><span class="text-xs text-muted-foreground" data-field="status">Reading…</span></div>
<div class="d-copy mt-3"><code class="min-w-0 flex-1 truncate font-mono text-sm">${esc(ca)}</code><button type="button" class="d-btn d-btn-outline d-btn-sm" data-copy="${esc(ca)}">Copy</button></div>
<dl class="mt-3">${row("Supply", "—", "supply")}${row("Mint authority", "—", "mint")}${row("Freeze authority", "—", "freeze")}${row("Price", "—", "price")}${row("Market cap", "—", "mc")}</dl>
<p class="mt-3 text-xs text-muted-foreground">Supply and authorities come from Solana RPC. Price and market cap come from DexScreener. Read when the page opens.</p>
</div>`
    : `<div class="d-empty d-glass">${fa("circle-dollar-to-slot")}<p class="font-semibold">Not launched yet</p><p class="mt-1 text-sm text-muted-foreground">Supply, contract and price show here once the token exists.</p></div>`;
  return `${pageHead("$DIRECT", "The token that burns when creators get paid. 10% of every claim buys $DIRECT and burns it.", "", "circle-dollar-to-slot")}
<section class="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[1.3fr_1fr]">
${onchain}
<div class="d-panel d-glass">
<h2 class="font-display text-xl font-semibold">How the burn works</h2>
<ol class="d-steps-list mt-4">
<li><span>1</span>A creator claims fees from a DIRECT coin.</li>
<li><span>2</span>90% goes to their bank.</li>
<li><span>3</span>10% buys $DIRECT on the market and sends it to a burn address.</li>
</ol>
<div class="d-burnstat mt-5"><span>${fa("fire")}Your burns so far</span><b>0.00 SOL</b><small>No claims yet. Your first claim burns 10%.</small></div>
</div>
</section>`;
}

// ---------- Docs ----------
export function docs(cfg) {
  const sec = (id, icon, h, body) => `<section id="${id}" class="d-doc d-glass scroll-mt-24">
<h2 class="d-doc-title"><span class="d-doc-icon">${fa(icon)}</span>${h}</h2>
<div class="d-prose mt-3">${body}</div></section>`;
  const toc = [
    ["launch", "How a launch works"], ["split", "What the fee split is"], ["simulated", "What isn’t live yet"],
    ["backend", "What needs a backend"], ["risks", "Risks"],
  ];
  return `${pageHead("Docs", "What DIRECT does, what isn’t live yet, and what to watch out for.", "", "book-open")}
<div class="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[230px_1fr]">
<nav aria-label="On this page" class="d-toc d-glass lg:sticky lg:top-24 lg:self-start"><div class="d-card-title">On this page</div><ul class="mt-2 grid gap-0.5 text-sm">${toc.map(([id, t]) => `<li><a href="#${id}">${t}</a></li>`).join("")}</ul></nav>
<div class="grid min-w-0 max-w-3xl gap-4">
${sec("launch", "rocket", "How a launch works", `<p>A coin launches on pump.fun with a name, a ticker and a pair: a tokenized stock (an xStock), USDC or another token. At launch you name an X handle as the fee recipient. Trading fees set by the launchpad build up for that handle.</p>
<p>The owner of the handle signs in with 𝕏 to prove they control it, adds a bank account and claims.</p>`)}
${sec("split", "sack-dollar", "What the fee split is", `<p>Every claim splits the same way:</p>
<ul><li><b>90%</b> goes to the handle owner’s bank.</li><li><b>10%</b> buys $DIRECT and burns it.</li></ul>
<p>The fee rate itself is set by the launchpad, not by DIRECT. The recipient is set once at launch.</p>`)}
${sec("simulated", "circle-info", "What isn’t live yet", `<ul>
<li>Bank payouts. No bank transfers are made and no real money moves.</li>
<li>Bank details. The bank form checks what you type in your browser. Nothing is sent or saved.</li>
<li>Sign-in with 𝕏. The button shows a notice. No account is linked.</li>
<li>Launches. The launch form builds a preview in your browser. No token is created and no transaction is signed.</li>
<li>The three example claims on the home page. Their numbers are samples and no payment was sent.</li>
${demoOn(cfg) ? "<li>Coins, the ledger, burns and leaderboards. The figures are illustrative and none of it happened. The people named aren’t involved with DIRECT.</li>" : ""}
</ul>`)}
${sec("backend", "vault", "What needs a backend", `<p>This site is static files on GitHub Pages. It has no server and holds no secrets. That rules out:</p>
<ul><li>Signing in with 𝕏 (needs OAuth with a server-side secret).</li><li>Converting fees to local currency and sending bank transfers (needs a licensed payments partner).</li><li>Identity checks (KYC).</li><li>Creating real launches and tracking their fees per handle.</li></ul>
<p>A wallet signature, if one is ever added, proves that a wallet approved a message. It does not prove who someone is.</p>`)}
${sec("risks", "shield-halved", "Risks", `<ul><li>Meme coins can lose all their value.</li><li>Anyone can launch a coin with any name. Verify the contract on the official X before you trade.</li><li>Nothing here is financial advice and nothing here promises a price or a return.</li></ul>`)}
</div></div>`;
}

// ---------- Coin page (real) ----------
const dlRow = (k, v, field = "") => `<div class="d-dl-row"><dt>${k}</dt><dd${field ? ` data-field="${field}"` : ""}>${v}</dd></div>`;
const back = (d) => `<p class="text-sm"><a class="d-back" href="${linkTo(d, "coins")}">← All coins</a></p>`;

export function token(cfg, d, l) {
  return `<section class="mx-auto max-w-6xl pb-6 pt-2" data-coin data-ca="${esc(l.ca)}" data-ticker="${esc(l.ticker)}" data-name="${esc(l.name)}">
${back(d)}
<div class="mt-5 flex items-center gap-4"><span class="d-avatar shrink-0" data-field="img" aria-hidden="true" style="width:72px;height:72px">${esc(String(l.ticker).slice(0, 1).toUpperCase())}</span>
<div class="min-w-0"><h1 class="d-page-title truncate">$${esc(l.ticker)}</h1><p class="truncate text-muted-foreground">${esc(l.name)}</p></div></div>
<div class="mt-6 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
<div class="d-panel d-glass">
<div class="flex flex-wrap items-center justify-between gap-2"><h2 class="font-display text-xl font-semibold">Market</h2><span class="text-xs text-muted-foreground" data-field="status">Reading…</span></div>
<dl class="mt-3">${dlRow("Price", "—", "price")}${dlRow("Market cap", "—", "mc")}${dlRow("Liquidity", "—", "liq")}${dlRow("24h volume", "—", "vol")}${dlRow("24h change", "—", "chg")}</dl>
<p class="mt-3 text-xs text-muted-foreground">From DexScreener, read when the page opens.</p>
</div>
<div class="d-panel d-glass">
<h2 class="font-display text-xl font-semibold">Details</h2>
<dl class="mt-3">
${dlRow("Fee recipient", `<a class="text-social hover:underline" href="https://x.com/${esc(l.handle)}" target="_blank" rel="noreferrer">@${esc(l.handle)}</a>`)}
${dlRow("Launched", l.launchedAt ? `<time datetime="${esc(l.launchedAt)}">${esc(isoDate(l.launchedAt))}</time>` : "—")}
${dlRow("Fee split", "90% bank · 10% burns $DIRECT")}
${dlRow("Creator fees", `<span class="text-muted-foreground">Not tracked yet</span>`)}
</dl>
<div class="d-copy mt-3"><code class="min-w-0 flex-1 truncate font-mono text-sm" title="${esc(l.ca)}">${esc(shortCa(l.ca))}</code><button type="button" class="d-btn d-btn-outline d-btn-sm" data-copy="${esc(l.ca)}">Copy</button></div>
<p class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm"><a class="text-social hover:underline" href="https://dexscreener.com/solana/${esc(l.ca)}" target="_blank" rel="noreferrer">DexScreener ↗</a><a class="text-social hover:underline" href="https://pump.fun/coin/${esc(l.ca)}" target="_blank" rel="noreferrer">pump.fun ↗</a><a class="text-social hover:underline" href="https://solscan.io/token/${esc(l.ca)}" target="_blank" rel="noreferrer">Solscan ↗</a></p>
</div></div></section>`;
}

// ---------- Coin page (demo) ----------
export function demoToken(cfg, d, c) {
  const p = PAYOUTS.find((x) => x.ticker === c.ticker);
  return `<section class="mx-auto max-w-6xl pb-6 pt-2">
${back(d)}
<div class="mt-5 flex flex-wrap items-center gap-4">${coinLogo(c, 72)}
<div class="min-w-0 flex-1"><h1 class="d-page-title truncate">$${esc(c.ticker)}</h1><p class="truncate text-muted-foreground">${esc(c.coin)} · paired with ${esc(c.pair)}</p></div>
<div class="flex flex-wrap gap-2"><button type="button" class="d-btn d-btn-outline" data-share-card data-ticker="${esc(c.ticker)}" data-coin-name="${esc(c.coin)}" data-pair="${esc(c.pair)}" data-who="${esc(who(c))}" data-fees="${c.fees.toFixed(2)}" data-bank="${p.toBank.toFixed(2)}" data-burn="${p.burned.toFixed(2)}" data-logo="${asset(d, "logo-320.png")}">${fa("receipt")}Share card</button><a class="btn-gold d-btn" href="${linkTo(d, "launch")}">${fa("rocket")}Launch yours</a></div></div>
<div class="mt-6 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
<div class="d-panel d-glass">
<div class="flex flex-wrap items-end justify-between gap-3"><div><div class="d-label">Price</div><div class="d-big tabular-nums">$${price(c)}</div></div>
<span class="d-change ${c.chg >= 0 ? "is-up" : "is-down"}">${fmtPct(c.chg)} · 24h</span></div>
<div class="d-chart ${c.chg >= 0 ? "is-up" : "is-down"}">${spark(c, "d-chart-svg")}</div>
<dl class="mt-2">${dlRow("Market cap", fmtUsd(c.mc))}${dlRow("24h volume", fmtUsd(c.vol))}${dlRow("Bonding curve", `${c.curve}%`)}</dl>
<div class="d-curve mt-2"><span style="width:${c.curve}%"></span></div>
</div>
<div class="d-panel d-glass">
<h2 class="font-display text-xl font-semibold">Fees</h2>
<dl class="mt-3">
${dlRow("Fee recipient", `<a class="d-cell-link" href="${linkTo(d, `people/${personSlug(c)}`)}">${esc(c.handle ? `${c.name} · @${c.handle}` : c.name)}</a>`)}
${dlRow("Launched", agoEl(c.minsAgo))}
${dlRow("Creator fees earned", sol(c.fees))}
${dlRow("Paid to bank", `<span class="text-success">${sol(p.toBank)}</span>`)}
${dlRow("Burned $DIRECT", `<span class="text-fire">${sol(p.burned)}</span>`)}
</dl>
<div class="d-split mt-4" aria-hidden="true"><span></span><span></span></div>
</div></div></section>`;
}

// ---------- Profile page (demo) ----------
export function profile(cfg, d, c) {
  const p = PAYOUTS.find((x) => x.ticker === c.ticker);
  const rankN = [...CREATORS].sort((a, b) => b.fees - a.fees).findIndex((x) => x.ticker === c.ticker) + 1;
  const acts = EVENTS.filter((e) => e.c.ticker === c.ticker);
  return `<section class="mx-auto max-w-6xl pb-6 pt-2">
<p class="text-sm"><a class="d-back" href="${linkTo(d)}#board">← Back</a></p>
<div class="d-profile d-glass mt-5">
${personAvatar(c, 88)}
<div class="min-w-0 flex-1"><h1 class="d-page-title truncate">${esc(c.name)}</h1>
<p class="mt-1 text-muted-foreground">${c.handle ? `@${esc(c.handle)} · ` : ""}${esc(c.role)}</p>
<div class="mt-3 flex flex-wrap gap-2"><span class="d-pill-rank">${fa("trophy")}#${rankN} by fees</span><span class="d-pill-rank">${fa("coins")}1 coin</span></div></div>
</div>
<div class="mt-4 grid gap-4 sm:grid-cols-3">${statCard("Fees earned", "All time", sol(c.fees), `From $${c.ticker}`, "coins")}${statCard("Paid to bank", "90%", sol(p.toBank), "1 bank transfer", "building-columns")}${statCard("Burned $DIRECT", "10%", sol(p.burned), "1 burn", "fire")}</div>
<div class="mt-4 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
<div><div class="d-card-title mb-3">${fa("coins")}Coins</div>${demoTokenCard(c, d)}</div>
<div class="d-panel d-glass"><div class="d-card-title">${fa("clock")}Activity</div>
<ul class="d-activity mt-3">${acts.map((e) => `<li><span class="d-act-icon ${e.kind === "paid" ? "is-green" : "is-gold"}">${fa(e.kind === "paid" ? "building-columns" : "rocket")}</span><span class="min-w-0 flex-1">${e.kind === "paid" ? `Got <b>${sol(p.toBank)}</b> to bank · burned <b>${sol(p.burned)}</b>` : `Launched <a class="d-cell-link" href="${linkTo(d, `token/${demoSlug(c)}`)}">$${esc(c.ticker)}</a> paired with ${esc(c.pair)}`}</span><span class="shrink-0 text-xs text-muted-foreground">${agoEl(e.minsAgo)}</span></li>`).join("")}</ul>
</div></div></section>`;
}

// ---------- 404 ----------
export const notFound = (cfg, d) =>
  `<section class="mx-auto max-w-xl py-16 text-center">
<span class="d-page-icon mx-auto">${fa("magnifying-glass")}</span>
<h1 class="d-page-title">Page not found</h1>
<p class="mt-3 text-muted-foreground" data-notfound-text>That page doesn’t exist.</p>
<div class="mt-8 flex justify-center gap-3"><a class="d-btn d-btn-lg d-btn-dark" href="${linkTo(d)}">Home</a><a class="d-btn d-btn-lg d-btn-outline" href="${linkTo(d, "coins")}">Coins</a></div>
</section>`;
