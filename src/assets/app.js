// DIRECT client script. No tracking, no secrets, no writes.
// Reads public data only: DexScreener (prices) and Solana RPC (token supply/authorities).

const cfg = JSON.parse(document.getElementById("direct-config")?.textContent || "{}");
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const MSG = {
  copied: "Copied",
  wallet: "Connect a wallet to continue",
  xsignin: "Sign-in with 𝕏 isn't available yet",
  claim: "Bank payouts aren't live yet. Nothing was sent.",
  preview: "Preview ready. Launching on pump.fun isn't connected yet.",
  error: "Something went wrong. Try again.",
};

// ---------- Toasts ----------
function toast(text) {
  const box = $("#toasts");
  if (!box) return;
  const el = document.createElement("div");
  el.className = "d-toast";
  el.setAttribute("role", "status");
  el.textContent = text;
  box.append(el);
  setTimeout(() => el.remove(), 3200);
}

document.addEventListener("click", async (e) => {
  const act = e.target.closest("[data-action]");
  if (act) {
    const a = act.dataset.action;
    if (a === "x-signin") toast(MSG.xsignin);
    else if (a === "claim") toast(MSG.claim);
    return;
  }
  const copy = e.target.closest("[data-copy]");
  if (copy) {
    try {
      await navigator.clipboard.writeText(copy.dataset.copy);
      toast(MSG.copied);
    } catch {
      toast(MSG.error);
    }
  }
});

// ---------- Mobile menu ----------
const drawer = $("#mobile-nav");
const openBtn = $("[data-menu-open]");
function setMenu(open) {
  if (!drawer || !openBtn) return;
  drawer.hidden = !open;
  openBtn.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("d-menu-open", open);
  if (open) $("[data-menu-close].rounded-full", drawer)?.focus();
  else openBtn.focus();
}
openBtn?.addEventListener("click", () => setMenu(true));
$$("[data-menu-close]").forEach((b) => b.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && drawer && !drawer.hidden) setMenu(false);
});
window.matchMedia("(min-width: 64rem)").addEventListener?.("change", (m) => m.matches && drawer && !drawer.hidden && setMenu(false));

// ---------- Relative times ----------
function ago(iso) {
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  if (!Number.isFinite(s)) return "";
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}
function refreshTimes() {
  $$("time[data-rel]").forEach((t) => {
    const v = ago(t.getAttribute("datetime"));
    if (v) t.textContent = v;
  });
}
refreshTimes();
setInterval(refreshTimes, 60_000);

// ---------- Number formatting ----------
const usd = (n) => {
  if (n == null || !Number.isFinite(+n)) return "—";
  n = +n;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
};
const price = (p) => {
  if (p == null || !Number.isFinite(+p)) return "—";
  p = +p;
  if (p >= 1) return `$${p.toFixed(4)}`;
  return `$${p.toPrecision(3)}`;
};
const pct = (v) => (v == null || !Number.isFinite(+v) ? "—" : `${+v > 0 ? "+" : ""}${(+v).toFixed(1)}%`);
const amount = (n) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);

// ---------- DexScreener (read-only) ----------
async function fetchPairs(cas) {
  const best = new Map();
  for (let i = 0; i < cas.length; i += 30) {
    const chunk = cas.slice(i, i + 30);
    const res = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${chunk.join(",")}`, { headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`dexscreener ${res.status}`);
    const json = await res.json();
    for (const p of json.pairs || []) {
      const ca = p?.baseToken?.address;
      if (!chunk.includes(ca)) continue;
      const cur = best.get(ca);
      if (!cur || (p.liquidity?.usd || 0) > (cur.liquidity?.usd || 0)) best.set(ca, p);
    }
  }
  return best;
}

function setField(root, name, text, muted = false) {
  $$(`[data-field="${name}"]`, root).forEach((el) => {
    el.textContent = text;
    el.classList.toggle("text-muted-foreground", muted);
  });
}

function fillCoin(el, pair) {
  const status = $('[data-field="status"]', el);
  if (!pair) {
    setField(el, "mc", "No market yet", true);
    if (status) status.textContent = "No market found on DexScreener";
    return;
  }
  el.dataset.mc = pair.marketCap ?? pair.fdv ?? 0;
  el.dataset.vol = pair.volume?.h24 ?? 0;
  el.dataset.curve = pair.dexId === "pumpfun" ? "1" : "0";
  setField(el, "mc", usd(pair.marketCap ?? pair.fdv));
  setField(el, "price", price(pair.priceUsd));
  setField(el, "liq", usd(pair.liquidity?.usd));
  setField(el, "vol", usd(pair.volume?.h24));
  const chg = pair.priceChange?.h24;
  $$('[data-field="chg"]', el).forEach((c) => {
    c.textContent = pct(chg);
    c.classList.toggle("text-success", +chg > 0);
    c.classList.toggle("text-fire", +chg < 0);
  });
  const img = pair.info?.imageUrl;
  $$('[data-field="img"]', el).forEach((a) => {
    if (!img || a.querySelector("img")) return;
    const i = new Image();
    i.alt = "";
    i.loading = "lazy";
    i.referrerPolicy = "no-referrer";
    i.onload = () => { a.textContent = ""; a.append(i); };
    i.src = img;
  });
  if (status) status.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

async function loadCoins() {
  const els = $$("[data-coin][data-ca], [data-direct-token]");
  const cas = [...new Set(els.map((e) => e.dataset.ca).filter(Boolean))];
  if (!cas.length) return;
  try {
    const pairs = await fetchPairs(cas);
    $$("[data-coin][data-ca]").forEach((el) => fillCoin(el, pairs.get(el.dataset.ca)));
    const dt = $("[data-direct-token]");
    if (dt) {
      const p = pairs.get(dt.dataset.ca);
      setField(dt, "price", p ? price(p.priceUsd) : "No market yet", !p);
      setField(dt, "mc", p ? usd(p.marketCap ?? p.fdv) : "No market yet", !p);
    }
    $$("[data-board]").forEach(applyBoard);
  } catch {
    $$("[data-coin][data-ca], [data-direct-token]").forEach((el) => {
      ["mc", "price", "liq", "vol", "chg"].forEach((f) => setField(el, f, "Data unavailable", true));
      const s = $('[data-field="status"]', el);
      if (s) s.textContent = "Data unavailable";
    });
  }
}

// ---------- $DIRECT on-chain read ----------
async function loadDirectToken() {
  const el = $("[data-direct-token]");
  if (!el || !cfg.RPC_URL) return;
  const status = $('[data-field="status"]', el);
  try {
    const res = await fetch(cfg.RPC_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getAccountInfo", params: [el.dataset.ca, { encoding: "jsonParsed" }] }),
    });
    const json = await res.json();
    const info = json?.result?.value?.data?.parsed?.info;
    if (!info) throw new Error("not a mint");
    const supply = Number(info.supply) / 10 ** info.decimals;
    setField(el, "supply", amount(supply));
    setField(el, "mint", info.mintAuthority ? "Active" : "None (revoked)");
    setField(el, "freeze", info.freezeAuthority ? "Active" : "None (revoked)");
    if (status) status.textContent = "Read from chain";
  } catch {
    ["supply", "mint", "freeze"].forEach((f) => setField(el, f, "Data unavailable", true));
    if (status) status.textContent = "Data unavailable";
  }
}

// ---------- Boards: sort tabs + search ----------
function applyBoard(board) {
  const grid = $("[data-board-grid]", board);
  if (!grid) return;
  const mode = $("[data-sort][aria-pressed='true']", board)?.dataset.sort || "trending";
  const q = ($("[data-board-search]", board)?.value || "").trim().toLowerCase();
  const cards = $$("[data-coin]", grid);
  const num = (el, k) => +el.dataset[k] || 0;
  const sorted = [...cards].sort((a, b) => {
    if (mode === "new") return a.dataset.new != null ? +a.dataset.new - +b.dataset.new : Date.parse(b.dataset.launched || 0) - Date.parse(a.dataset.launched || 0);
    // Graduating: furthest along the bonding curve first (demo coins carry data-pct).
    if (mode === "graduating") return num(b, "pct") - num(a, "pct") || num(b, "mc") - num(a, "mc");
    return num(b, "vol") - num(a, "vol") || num(b, "mc") - num(a, "mc");
  });
  grid.classList.remove("is-resorting");
  void grid.offsetWidth; // restart the fade
  grid.classList.add("is-resorting");
  let shown = 0;
  sorted.forEach((c) => {
    const text = `${c.dataset.ticker} ${c.dataset.name} ${c.dataset.ca || ""}`.toLowerCase();
    const okSearch = !q || text.includes(q.replace(/^\$/, ""));
    // Demo coins: show those past 30% of the curve. Real coins: still on pump.fun's curve.
    const okMode = mode !== "graduating" || (c.dataset.pct ? +c.dataset.pct >= 30 : c.dataset.curve === "1");
    c.hidden = !(okSearch && okMode);
    if (!c.hidden) shown++;
    grid.append(c);
  });
  const none = $("[data-board-nomatch]", board);
  if (none) {
    none.hidden = shown > 0;
    none.textContent = mode === "graduating" && !q ? "No coins on the bonding curve right now." : "No coins match that search.";
  }
}

$$("[data-board]").forEach((board) => {
  $$("[data-sort]", board).forEach((btn) =>
    btn.addEventListener("click", () => {
      $$("[data-sort]", board).forEach((b) => {
        const on = b === btn;
        b.setAttribute("aria-pressed", String(on));
      });
      applyBoard(board);
    })
  );
  $("[data-board-search]", board)?.addEventListener("input", () => applyBoard(board));
});
if (location.hash === "#search") $("[data-board-search]")?.focus();

// ---------- Launch: live preview (stays in the browser) ----------
const form = $("[data-launch-form]");
if (form) {
  const v = (id) => $(`#${id}`, form).value.trim();
  const read = () => ({
    name: v("l-name"),
    ticker: v("l-ticker").replace(/^\$/, "").toUpperCase(),
    pair: v("l-pair"),
    handle: v("l-handle").replace(/^@/, ""),
  });
  const pv = (k) => $(`[data-pv="${k}"]`);
  const paint = () => {
    const f = read();
    pv("ticker").textContent = f.ticker ? `$${f.ticker}` : "$TICKER";
    pv("initial").textContent = (f.ticker || f.name || "?")[0].toUpperCase();
    pv("name").textContent = f.name || "Coin name";
    pv("pair").textContent = f.pair || "—";
    pv("handle").textContent = f.handle ? `@${f.handle}` : "@handle";
    const filled = [f.name, f.ticker, f.pair, f.handle].filter(Boolean).length;
    pv("status").textContent = filled === 4 ? "Looks good. Hit Launch coin when you’re ready." : `${filled} of 4 fields filled.`;
    $$(".d-chip", form).forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.pair === f.pair)));
  };
  form.addEventListener("input", paint);
  $$(".d-chip", form).forEach((c) => c.addEventListener("click", () => { $("#l-pair", form).value = c.dataset.pair; paint(); }));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = read();
    const errs = [];
    const mark = (id, bad) => $(`#${id}`, form).setAttribute("aria-invalid", String(bad));
    mark("l-name", !f.name); if (!f.name) errs.push("Add a name.");
    const tOk = /^[A-Z0-9]{2,10}$/.test(f.ticker); mark("l-ticker", !tOk); if (!tOk) errs.push("Ticker: 2–10 letters or numbers.");
    mark("l-pair", !f.pair); if (!f.pair) errs.push("Pick a pair.");
    const hOk = /^[A-Za-z0-9_]{1,15}$/.test(f.handle); mark("l-handle", !hOk); if (!hOk) errs.push("X handle: up to 15 letters, numbers or _.");
    const err = $("[data-launch-error]", form);
    err.hidden = !errs.length;
    err.textContent = errs.join(" ");
    if (errs.length) return;
    $("[data-launch-preview]").classList.add("is-ready");
    pv("status").textContent = `$${f.ticker} is ready. Connecting to pump.fun comes next.`;
    toast(MSG.preview);
  });
}

// ---------- Claim: bank form (checks in the browser; nothing is sent or saved) ----------
const bank = $("[data-bank-form]");
if (bank) {
  const el = (id) => $(`#${id}`, bank);
  const digits = (s) => s.replace(/\D/g, "");
  const card = (k) => $(`[data-card="${k}"]`);
  // ABA routing checksum: 3·(d1+d4+d7) + 7·(d2+d5+d8) + (d3+d6+d9) ≡ 0 (mod 10)
  const abaOk = (r) => {
    if (!/^\d{9}$/.test(r) || r === "000000000") return false;
    const d = [...r].map(Number);
    return (3 * (d[0] + d[3] + d[6]) + 7 * (d[1] + d[4] + d[7]) + (d[2] + d[5] + d[8])) % 10 === 0;
  };
  const say = (id, state, text) => {
    const m = $(`[data-msg="${id}"]`, bank);
    m.textContent = text;
    m.dataset.state = state;
    el(id).setAttribute("aria-invalid", String(state === "bad"));
    el(id).dataset.state = state;
  };
  const check = () => {
    const name = el("b-name").value.trim();
    const r = digits(el("b-routing").value);
    const a = digits(el("b-account").value);
    const a2 = digits(el("b-account2").value);
    el("b-routing").value = r; el("b-account").value = a; el("b-account2").value = a2;
    const okName = name.length >= 2;
    say("b-name", !name ? "" : okName ? "ok" : "bad", !name ? "" : okName ? "Looks good" : "Enter the full name on the account");
    const okR = abaOk(r);
    say("b-routing", !r ? "" : okR ? "ok" : "bad", !r ? "" : r.length < 9 ? `${9 - r.length} more digit${r.length === 8 ? "" : "s"}` : okR ? "Valid US routing number" : "That routing number doesn’t check out");
    const okA = /^\d{4,17}$/.test(a);
    say("b-account", !a ? "" : okA ? "ok" : "bad", !a ? "" : okA ? "Looks good" : "Account numbers have 4–17 digits");
    const okA2 = okA && a2 === a;
    say("b-account2", !a2 ? "" : okA2 ? "ok" : "bad", !a2 ? "" : okA2 ? "Numbers match" : "Doesn’t match the account number");
    // Card preview (masked)
    card("name").textContent = name || "Your name";
    card("routing").textContent = r ? r.replace(/\d(?=\d{4})/g, "•").padEnd(9, "•") : "•••••••••";
    card("account").textContent = a ? `•••• •••• ${a.slice(-4).padStart(4, "•")}` : "•••• •••• ••••";
    card("type").textContent = $("input[name='b-type']:checked", bank).value;
    const all = okName && okR && okA2;
    $("[data-bank-submit]", bank).disabled = !all;
    return all;
  };
  bank.addEventListener("input", check);
  bank.addEventListener("change", check);
  bank.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!check()) return;
    const btn = $("[data-bank-submit]", bank);
    btn.disabled = true;
    btn.classList.add("is-loading");
    btn.querySelector("span").textContent = "Linking…";
    setTimeout(() => {
      const a = digits(el("b-account").value), r = digits(el("b-routing").value);
      const type = $("input[name='b-type']:checked", bank).value;
      $("[data-linked-text]").textContent = `${type} ••••${a.slice(-4)} · routing ••••${r.slice(-4)}`;
      // Clear the inputs: details are not kept anywhere.
      bank.reset();
      $$("[data-msg]", bank).forEach((m) => { m.textContent = ""; m.dataset.state = ""; });
      $$(".d-input", bank).forEach((i) => { i.dataset.state = ""; i.removeAttribute("aria-invalid"); });
      btn.classList.remove("is-loading");
      btn.querySelector("span").textContent = "Link bank";
      bank.hidden = true;
      $("[data-bank-linked]").hidden = false;
      $('[data-done="bank"]').hidden = false;
      $(".d-bankcard")?.classList.add("is-linked");
      toast("Bank linked");
    }, 1400);
  });
  $("[data-bank-change]")?.addEventListener("click", () => {
    $("[data-bank-linked]").hidden = true;
    $('[data-done="bank"]').hidden = true;
    $(".d-bankcard")?.classList.remove("is-linked");
    bank.hidden = false;
    check();
    el("b-name").focus();
  });
  check();
}

$("[data-claim]")?.addEventListener("click", () => {
  const msg = $("[data-claim-msg]");
  const linked = $("[data-bank-linked]") && !$("[data-bank-linked]").hidden;
  msg.hidden = false;
  msg.dataset.state = linked ? "info" : "bad";
  msg.textContent = linked
    ? "Sign in with 𝕏 to load the fees for your handle. Bank payouts aren’t live yet, so nothing was sent."
    : "Link a bank first (step 2).";
});

// ---------- Live strip: slow marquee when it overflows ----------
const track = document.querySelector(".d-live-track");
if (track && !matchMedia("(prefers-reduced-motion: reduce)").matches && track.scrollWidth > track.clientWidth + 10) {
  const inner = document.createElement("div");
  inner.className = "d-live-inner";
  const items = [...track.children];
  inner.append(...items);
  items.forEach((n) => {
    const c = n.cloneNode(true);
    c.setAttribute("aria-hidden", "true");
    c.setAttribute("tabindex", "-1");
    inner.append(c);
  });
  track.append(inner);
  track.classList.add("is-marquee");
}

// ---------- Glass sheen follows the pointer ----------
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.addEventListener("pointermove", (e) => {
    const g = e.target.closest?.(".d-glass");
    if (!g) return;
    const r = g.getBoundingClientRect();
    g.style.setProperty("--mx", `${e.clientX - r.left}px`);
    g.style.setProperty("--my", `${e.clientY - r.top}px`);
  }, { passive: true });
}

// ---------- 404 ----------
const nf = $("[data-notfound-text]");
if (nf && /\/token\//.test(location.pathname)) nf.textContent = "That coin isn’t listed on DIRECT.";

// ---------- Intro (5s, once per session; the timeline is CSS) ----------
const root = document.documentElement;
const introEl = document.querySelector(".d-intro");
if (root.classList.contains("d-intro-on") && introEl) {
  try { sessionStorage.setItem("direct-intro", "1"); } catch {}
  document.body.classList.add("d-intro-lock");
  const skipBtn = introEl.querySelector("[data-intro-skip]");
  skipBtn?.focus({ preventScroll: true });
  let done = false;
  const end = (fast) => {
    if (done) return;
    done = true;
    if (fast) introEl.classList.add("is-leaving");
    setTimeout(() => {
      root.classList.remove("d-intro-on");
      document.body.classList.remove("d-intro-lock");
      introEl.hidden = true;
    }, fast ? 400 : 0);
  };
  skipBtn?.addEventListener("click", () => end(true));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") end(true); });
  setTimeout(() => end(false), Math.max(0, 5000 - performance.now()));
} else if (introEl) {
  introEl.hidden = true;
}

// ---------- Notice bar (closed for this session) ----------
const notice = $("[data-notice]");
try { if (notice && sessionStorage.getItem("direct-notice")) notice.hidden = true; } catch {}
$("[data-notice-close]")?.addEventListener("click", () => {
  try { sessionStorage.setItem("direct-notice", "1"); } catch {}
  if (notice) notice.hidden = true;
});

// ---------- Scroll reveal ----------
const revealEls = $$("[data-reveal]");
if (revealEls.length && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const vh = window.innerHeight;
  revealEls.forEach((el) => { if (el.getBoundingClientRect().top < vh) el.classList.add("is-in"); });
  root.classList.add("d-reveal-ready");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  revealEls.forEach((el) => { if (!el.classList.contains("is-in")) io.observe(el); });
}

// ---------- Count-up numbers when they scroll into view ----------
const countEls = $$(".d-ribbon-item b, .d-bento-value, .d-stat-value");
if (countEls.length && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const run = (el) => {
    const m = el.textContent.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);
    if (!m) return;
    const [, pre, num, post] = m;
    const target = parseFloat(num.replace(/,/g, ""));
    const dec = (num.split(".")[1] || "").length;
    if (!target) return;
    const t0 = performance.now(), dur = 1100;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = `${pre}${(target * e).toFixed(dec)}${post}`;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); }
  }), { threshold: .4 });
  countEls.forEach((el) => cio.observe(el));
}

// ---------- Reading progress + back to top ----------
const prog = $(".d-progress");
const topBtn = $("[data-top]");
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.min(1, scrollY / max) : 0;
  prog?.style.setProperty("--p", p.toFixed(4));
  if (topBtn) topBtn.hidden = scrollY < 900;
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();
topBtn?.addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });

// ---------- Relative times that keep counting from page load ----------
const t0 = Date.now();
const agoText = (m) => (m < 1 ? "just now" : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`);
const tickAgo = () => {
  const extra = Math.floor((Date.now() - t0) / 60000);
  $$("[data-ago]").forEach((el) => { el.textContent = agoText(+el.dataset.ago + extra); });
};
tickAgo();
setInterval(tickAgo, 15000);

// ---------- Search palette ----------
const pal = $("[data-palette]");
if (pal) {
  const input = $("[data-palette-input]", pal);
  const list = $("[data-palette-list]", pal);
  const idx = cfg.SEARCH || [];
  const root = cfg.ROOT || "./";
  const ICON = { page: "📄", coin: "🪙", person: "👤" };
  let sel = 0, items = [];
  const score = (it, q) => {
    const t = it.t.toLowerCase(), s = it.s.toLowerCase();
    if (!q) return it.k === "page" ? 1 : 2;
    if (t.startsWith(q) || t.replace("$", "").startsWith(q)) return 3;
    if (t.includes(q)) return 2;
    if (s.includes(q)) return 1;
    return 0;
  };
  const render = () => {
    const q = input.value.trim().toLowerCase().replace(/^@/, "");
    items = idx.map((it) => ({ it, sc: score(it, q) })).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 8).map((x) => x.it);
    sel = Math.min(sel, Math.max(0, items.length - 1));
    list.replaceChildren(...(items.length ? items.map((it, i) => {
      const li = document.createElement("li");
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(i === sel));
      const a = document.createElement("a");
      a.href = root + it.h;
      a.className = "d-palette-item";
      const ic = document.createElement("span"); ic.className = `d-palette-icon is-${it.k}`; ic.textContent = ICON[it.k] || "•";
      const tx = document.createElement("span"); tx.className = "min-w-0 flex-1";
      const t = document.createElement("b"); t.textContent = it.t;
      const s = document.createElement("small"); s.textContent = it.s;
      tx.append(t, s);
      const kind = document.createElement("span"); kind.className = "d-palette-kind"; kind.textContent = it.k;
      a.append(ic, tx, kind);
      a.addEventListener("mousemove", () => { if (sel !== i) { sel = i; mark(); } });
      li.append(a);
      return li;
    }) : [Object.assign(document.createElement("li"), { className: "d-palette-empty", textContent: "No matches." })]));
  };
  const mark = () => $$("[role=option]", list).forEach((li, i) => li.setAttribute("aria-selected", String(i === sel)));
  let lastFocus = null;
  const open = () => {
    lastFocus = document.activeElement;
    pal.hidden = false;
    document.body.classList.add("d-menu-open");
    input.value = ""; sel = 0; render();
    input.focus();
  };
  const close = () => { pal.hidden = true; document.body.classList.remove("d-menu-open"); lastFocus?.focus?.(); };
  $$("[data-palette-open]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); open(); }));
  $$("[data-palette-close]").forEach((b) => b.addEventListener("click", close));
  input.addEventListener("input", () => { sel = 0; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, items.length); mark(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + items.length) % Math.max(1, items.length); mark(); }
    else if (e.key === "Enter" && items[sel]) { e.preventDefault(); location.href = root + items[sel].h; }
  });
  document.addEventListener("keydown", (e) => {
    const typing = /input|textarea|select/i.test(document.activeElement?.tagName || "");
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); e.stopImmediatePropagation(); pal.hidden ? open() : close(); }
    else if (e.key === "Escape" && !pal.hidden) close();
  }, true);
}

// ---------- Share card (PNG drawn in the browser) ----------
$$("[data-share-card]").forEach((btn) => btn.addEventListener("click", async () => {
  const d = btn.dataset;
  const c = document.createElement("canvas");
  c.width = 1200; c.height = 630;
  const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 1200, 630);
  g.addColorStop(0, "#13294A"); g.addColorStop(.6, "#0B1B33"); g.addColorStop(1, "#050D1C");
  x.fillStyle = g; x.fillRect(0, 0, 1200, 630);
  const glow = x.createRadialGradient(1050, 80, 0, 1050, 80, 520);
  glow.addColorStop(0, "rgba(232,176,74,.35)"); glow.addColorStop(1, "rgba(232,176,74,0)");
  x.fillStyle = glow; x.fillRect(0, 0, 1200, 630);
  try {
    const img = new Image(); img.src = d.logo; await img.decode();
    x.save(); x.beginPath(); x.roundRect(80, 70, 96, 96, 24); x.clip(); x.drawImage(img, 80, 70, 96, 96); x.restore();
  } catch {}
  await document.fonts?.ready;
  const font = (w, s) => `${w} ${s}px "Inter Tight", system-ui, sans-serif`;
  x.fillStyle = "#F4F1E8"; x.font = font(800, 34); x.fillText("DIRECT", 200, 132);
  x.fillStyle = "#AEB7C6"; x.font = font(500, 20); x.fillText("creator fees, deposited", 200, 160);
  x.fillStyle = "#F4F1E8"; x.font = font(700, 96); x.fillText(`$${d.ticker}`, 80, 300);
  x.fillStyle = "#C9D0DB"; x.font = font(500, 28); x.fillText(`${d.coinName} · paired with ${d.pair} · fees to ${d.who}`, 84, 350);
  x.fillStyle = "#E8B04A"; x.font = font(700, 54); x.fillText(`${d.fees} SOL`, 80, 450);
  x.fillStyle = "#AEB7C6"; x.font = font(500, 22); x.fillText("creator fees earned", 84, 482);
  // split bar
  const bx = 80, by = 530, bw = 1040, bh = 18;
  x.fillStyle = "#2FB463"; x.beginPath(); x.roundRect(bx, by, bw * .9 - 3, bh, [9, 0, 0, 9]); x.fill();
  x.fillStyle = "#E8622C"; x.beginPath(); x.roundRect(bx + bw * .9, by, bw * .1, bh, [0, 9, 9, 0]); x.fill();
  x.font = font(600, 22);
  x.fillStyle = "#5FD68A"; x.fillText(`90% to bank · ${d.bank} SOL`, bx, by + 52);
  x.fillStyle = "#F7A26B"; x.textAlign = "right"; x.fillText(`10% burns $DIRECT · ${d.burn} SOL`, bx + bw, by + 52);
  // Share cards exist only on demo coin pages, so the image carries its own notice.
  x.textAlign = "right"; x.fillStyle = "#E8B04A"; x.font = font(700, 26);
  x.fillText("DEMO DATA · FICTIONAL", 1120, 115);
  x.fillStyle = "#F4F1E8"; x.font = font(500, 20); x.fillText("People shown aren’t involved", 1120, 148);
  const a = document.createElement("a");
  a.download = `direct-${d.ticker.toLowerCase()}.png`;
  a.href = c.toDataURL("image/png");
  a.click();
  toast("Share card saved");
}));

loadCoins();
loadDirectToken();
