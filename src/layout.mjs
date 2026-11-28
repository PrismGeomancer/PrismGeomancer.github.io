// Shared page shell: head, intro, notice bar, sidebar, header, mobile drawer, footer.
// Copy comes from direct-copy-deck.md. Icons: Font Awesome Free (src/icons.mjs).
import { fa } from "./icons.mjs";

export const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const COPY = {
  title: "DIRECT — creator fees, deposited",
  description:
    "Launch a coin on pump.fun. Its creator fees go to an X handle: 90% to their bank, 10% burns $DIRECT.",
  ogDescription: "Your coin earns. Your bank gets paid.",
  risk:
    "Not financial advice. Meme coins can lose all their value. Verify the contract on the official X. Bank payouts are not live yet.",
};

// Same order as the template. `tone` colours the icon.
export const NAV = [
  { route: "", label: "Home", icon: "house", tone: "sky", group: "Platform" },
  { route: "coins", label: "Coins", icon: "coins", tone: "gold" },
  { route: "launch", label: "Launch", icon: "rocket", tone: "fire" },
  { route: "claim", label: "Claim to bank", icon: "building-columns", tone: "green" },
  { route: "ledger", label: "Ledger", icon: "receipt", tone: "sky", group: "Transparency" },
  { route: "burns", label: "Burns", icon: "fire", tone: "fire" },
  { route: "direct", label: "$DIRECT", icon: "circle-dollar-to-slot", tone: "gold" },
  { route: "docs", label: "Docs", icon: "book-open", tone: "violet" },
];

export const X_ICON = (cls = "d-fa") => fa("x-twitter", cls);

// Relative link to a route from a page at `depth` (0 = site root).
export const linkTo = (depth, route = "") => {
  const up = depth === 0 ? "./" : "../".repeat(depth);
  return route ? `${up}${route}/` : up;
};
export const asset = (depth, file) => `${depth === 0 ? "./" : "../".repeat(depth)}assets/${file}`;

const current = (on) => (on ? ` aria-current="page"` : "");

function navList(depth, route, xUrl) {
  return NAV.map(
    (n) =>
      `${n.group ? `<div class="d-nav-label">${n.group}</div>` : ""}<a class="d-nav-item${n.route === route ? " active" : ""}" data-tone="${n.tone}" href="${linkTo(depth, n.route)}"${current(n.route === route)}><span class="d-nav-icon">${fa(n.icon)}</span><span class="min-w-0 truncate">${esc(n.label)}</span></a>`
  ).concat(
    ext(xUrl, `<span class="d-nav-icon">${X_ICON()}</span><span class="min-w-0 truncate">Follow on X</span>`, "d-nav-item", ` data-tone="sky"`)
  ).join("\n");
}

const brand = (depth) =>
  `<a class="d-brand" href="${linkTo(depth)}"><img alt="DIRECT logo" class="d-brand-logo" width="56" height="56" src="${asset(depth, "logo-112.png")}"><span class="min-w-0"><span class="d-brand-name">DIRECT</span><span class="d-brand-sub">creator fees, deposited</span></span></a>`;

const sideFoot = (depth, live) => `<div class="d-side-foot">
<a href="${linkTo(depth, "claim")}" class="d-account"><span class="d-account-icon">${X_ICON()}</span><span class="min-w-0"><span class="d-account-title">Your account</span><span class="d-account-sub">Claim fees to your bank</span></span>${fa("arrow-right", "d-fa d-account-arrow")}</a>
</div>`;

const ext = (href, inner, cls, extra = "") =>
  href ? `<a href="${esc(href)}" target="_blank" rel="noreferrer" class="${cls}"${extra}>${inner}</a>` : "";

// 5-second intro, once per browser session. Pure CSS timeline; app.js handles skip + cleanup.
const intro = (depth) => `<div class="d-intro" role="dialog" aria-label="DIRECT intro" aria-modal="true">
<div class="d-intro-glow" aria-hidden="true"></div>
<div class="d-intro-particles" aria-hidden="true"><i style="--x:0%;--d:0.00s;--s:3px;--t:4s"></i><i style="--x:37%;--d:0.37s;--s:5px;--t:5s"></i><i style="--x:74%;--d:0.74s;--s:7px;--t:6s"></i><i style="--x:11%;--d:1.11s;--s:4px;--t:7s"></i><i style="--x:48%;--d:1.48s;--s:6px;--t:4s"></i><i style="--x:85%;--d:1.85s;--s:3px;--t:5s"></i><i style="--x:22%;--d:2.22s;--s:5px;--t:6s"></i><i style="--x:59%;--d:2.59s;--s:7px;--t:7s"></i><i style="--x:96%;--d:2.96s;--s:4px;--t:4s"></i><i style="--x:33%;--d:0.33s;--s:6px;--t:5s"></i><i style="--x:70%;--d:0.70s;--s:3px;--t:6s"></i><i style="--x:7%;--d:1.07s;--s:5px;--t:7s"></i><i style="--x:44%;--d:1.44s;--s:7px;--t:4s"></i><i style="--x:81%;--d:1.81s;--s:4px;--t:5s"></i><i style="--x:18%;--d:2.18s;--s:6px;--t:6s"></i><i style="--x:55%;--d:2.55s;--s:3px;--t:7s"></i><i style="--x:92%;--d:2.92s;--s:5px;--t:4s"></i><i style="--x:29%;--d:0.29s;--s:7px;--t:5s"></i></div>
<div class="d-intro-stage" aria-hidden="true">
<div class="d-intro-mark"><span class="d-intro-coin" style="--c:0"></span><span class="d-intro-coin" style="--c:1"></span><span class="d-intro-coin" style="--c:2"></span><span class="d-intro-ring"></span><span class="d-intro-ring d-intro-ring-2"></span><img src="${asset(depth, "logo-320.png")}" alt="" width="160" height="160"><span class="d-intro-shine"></span></div>
<div class="d-intro-word">${[..."DIRECT"].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</div>
<p class="d-intro-tag">Your coin earns. Your bank gets paid.</p>
<div class="d-intro-split"><div class="d-intro-bar"><span class="d-intro-bank"></span><span class="d-intro-burn"></span></div>
<div class="d-intro-legend"><span><i class="d-k d-k-bank"></i>90% to bank</span><span><i class="d-k d-k-burn"></i>10% burns $DIRECT</span></div></div>
</div>
<button type="button" class="d-intro-skip" data-intro-skip>Skip intro ${fa("arrow-right")}</button>
<div class="d-intro-progress" aria-hidden="true"></div>
</div>`;

export function layout({ cfg, depth, route, title, body, siteUrl = "" }) {
  const live = cfg.PAYOUTS_LIVE === true;
  const fullTitle = title ? `${title} — DIRECT` : COPY.title;
  const og = siteUrl ? `${siteUrl.replace(/\/?$/, "/")}assets/og.png` : asset(depth, "og.png");
  const clientCfg = JSON.stringify({
    TICKER: cfg.TICKER,
    DIRECT_CA: cfg.DIRECT_CA,
    PAYOUTS_LIVE: live,
    LAUNCHES: cfg.LAUNCHES,
    RPC_URL: cfg.RPC_URL,
    ROOT: linkTo(depth),
    SEARCH: cfg._search || [],
  }).replace(/</g, "\\u003c");

  const demo = cfg.DEMO_DATA === true && cfg.LAUNCHES.length === 0;
  const close = `<button type="button" class="d-banner-close" data-notice-close aria-label="Close notice">${fa("xmark")}</button>`;
  const banner = demo || live
    ? ""
    : `<div class="d-banner" role="note" data-notice>${fa("circle-info")}<span>Bank payouts aren’t live yet, so no real money moves. <a href="${linkTo(depth, "docs")}#simulated">Details →</a></span>${close}</div>`;

  const socials = [
    ext(cfg.X_URL, `${X_ICON()}<span>DIRECT on X ↗</span>`, "d-foot-link"),
    ext(cfg.TELEGRAM_URL, `${fa("telegram")}<span>Telegram ↗</span>`, "d-foot-link"),
    ext(cfg.REPO_URL, `${fa("github")}<span>Source ↗</span>`, "d-foot-link"),
  ].filter(Boolean);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(COPY.description)}">
<meta name="author" content="DIRECT">
<meta name="theme-color" content="#0B1B33">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(COPY.title)}">
<meta property="og:description" content="${esc(COPY.ogDescription)}">
<meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(COPY.title)}">
<meta name="twitter:description" content="${esc(COPY.ogDescription)}">
<meta name="twitter:image" content="${esc(og)}">
<link rel="icon" type="image/png" sizes="36x36" href="${asset(depth, "favicon-36.png")}">
<link rel="apple-touch-icon" sizes="180x180" href="${asset(depth, "icon-180.png")}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&amp;family=JetBrains+Mono:wght@500&amp;display=swap">
<link rel="stylesheet" href="${asset(depth, "styles-9p4toOd6.css")}">
<link rel="stylesheet" href="${asset(depth, "direct.css")}">
<script>try{var d=document.documentElement;d.classList.add("d-js");if(!sessionStorage.getItem("direct-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("d-intro-on")}catch(e){}</script>
<script id="direct-config" type="application/json">${clientCfg}</script>
<script type="module" src="${asset(depth, "app.js")}"></script>
</head>
<body>
${intro(depth)}
<a class="d-skip" href="#main">Skip to content</a>
<div class="flex min-h-screen">
<aside class="navy d-sidebar sticky top-0 hidden h-screen shrink-0 flex-col lg:flex" aria-label="Sidebar">
${brand(depth)}
<nav class="d-nav" aria-label="Main">
${navList(depth, route, cfg.X_URL)}
</nav>
${sideFoot(depth, live)}
</aside>
<div class="flex min-w-0 flex-1 flex-col">
${banner}
<header class="navy d-header sticky top-0 z-20 flex items-center gap-3 px-3 py-3 sm:px-6">
<a class="d-header-logo lg:hidden" href="${linkTo(depth)}" aria-label="DIRECT home"><img alt="DIRECT logo" width="44" height="44" src="${asset(depth, "logo-112.png")}"><span>DIRECT</span></a>
<a class="d-search mx-auto hidden w-full max-w-xl sm:flex" data-palette-open href="${linkTo(depth, "coins")}#search">${fa("magnifying-glass")}<span class="min-w-0 flex-1 truncate">Search coins, tickers, xStocks</span><kbd>/</kbd></a>
<div class="ml-auto flex items-center gap-2 sm:ml-0">
<span class="hidden sm:contents"><a class="btn-gold d-btn" href="${linkTo(depth, "launch")}">${fa("rocket")}Launch</a></span>
<span class="hidden md:contents"><button type="button" class="d-btn d-btn-ghost" data-action="x-signin">Claim with 𝕏</button></span>
<button type="button" class="d-btn d-btn-ghost d-btn-icon sm:hidden" aria-label="Search" data-palette-open>${fa("magnifying-glass")}</button>
<button type="button" class="d-btn d-btn-ghost d-btn-icon lg:hidden" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav" data-menu-open>${fa("bars")}<span class="sr-only">Menu</span></button>
${ext(cfg.X_URL, X_ICON(), "d-btn d-btn-ghost d-btn-icon", ` aria-label="DIRECT on X" title="DIRECT on X"`)}
</div>
<div class="d-progress" aria-hidden="true"></div>
</header>
<div id="mobile-nav" class="navy d-drawer" hidden>
<div class="d-drawer-backdrop" data-menu-close></div>
<div class="d-drawer-panel d-sidebar flex flex-col" role="dialog" aria-modal="true" aria-label="Menu">
<div class="flex items-start justify-between gap-2">${brand(depth)}<button type="button" class="d-btn d-btn-ghost d-btn-icon" data-menu-close aria-label="Close menu">${fa("xmark")}</button></div>
<nav class="d-nav" aria-label="Main">
${navList(depth, route, cfg.X_URL)}
</nav>
${sideFoot(depth, live)}
</div>
</div>
<main id="main" class="d-main mx-auto w-full max-w-[1400px] flex-1 px-3 py-8 sm:px-6 lg:px-10">
${body}
</main>
<footer class="d-footer">
<div class="d-footer-inner">
<div class="d-footer-brand"><img alt="" width="40" height="40" src="${asset(depth, "logo-112.png")}"><div><b>DIRECT</b><p>Launch coins, earn fees, get paid to your bank.</p></div></div>
<nav class="d-footer-nav" aria-label="Footer">${NAV.map((n) => `<a href="${linkTo(depth, n.route)}">${esc(n.label)}</a>`).join("")}</nav>
${socials.length ? `<div class="d-footer-social">${socials.join("")}</div>` : ""}
</div>
<p class="d-risk">${fa("shield-halved")}<span>${esc(COPY.risk)}</span></p>
${demo ? `<p class="d-demo-note" role="note">Demo data: coins, figures and payouts are fictional. People shown aren’t involved.</p>` : ""}
</footer>
</div>
</div>
<a class="d-top" href="#main" aria-label="Back to top" data-top hidden>${fa("arrow-right")}</a>
<div class="d-palette" data-palette hidden>
<div class="d-palette-backdrop" data-palette-close></div>
<div class="d-palette-panel" role="dialog" aria-modal="true" aria-label="Search">
<label class="d-palette-input">${fa("magnifying-glass")}<input type="search" placeholder="Search coins, people, pages…" autocomplete="off" spellcheck="false" aria-label="Search" aria-controls="palette-results" data-palette-input><kbd>esc</kbd></label>
<ul id="palette-results" class="d-palette-list" role="listbox" aria-label="Results" data-palette-list></ul>
<div class="d-palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>/</kbd> or <kbd>⌘K</kbd> search</span></div>
</div>
</div>
<section id="toasts" class="d-toasts" aria-label="Notifications" aria-live="polite" aria-atomic="false"></section>
</body>
</html>
`;
}
