// Demo data for the showcase build (config DEMO_DATA). Real names, made-up numbers.
// None of these people are involved; the notice bar on every page says the data is fictional.
// Handles are shown as text, never linked. No transaction signatures are invented.
// Edit CREATORS below to change who appears (handle without @, "" if none; fees in SOL).

export const CREATORS = [
  { name: "Elon Musk", handle: "elonmusk", role: "Tesla & SpaceX", ticker: "ROCKET", icon: "rocket", coin: "Rocket Fees", pair: "TSLAx", fees: 1.70, mc: 48200, chg: 12.4, vol: 9100, curve: 81, minsAgo: 180, hue: "gold", seed: 3 },
  { name: "Jensen Huang", handle: "", role: "NVIDIA", ticker: "GPU", icon: "microchip", coin: "GPU Rent", pair: "NVDAx", fees: 1.24, mc: 36900, chg: 8.1, vol: 12400, curve: 64, minsAgo: 410, hue: "green", seed: 7 },
  { name: "Michael Saylor", handle: "saylor", role: "Strategy", ticker: "STACK", icon: "layer-group", coin: "Stack Sats", pair: "MSTRx", fees: 0.86, mc: 22300, chg: -3.6, vol: 3900, curve: 38, minsAgo: 12, hue: "sky", seed: 11 },
  { name: "Brian Armstrong", handle: "brian_armstrong", role: "Coinbase", ticker: "BASED", icon: "cube", coin: "Based Bank", pair: "COINx", fees: 0.62, mc: 15800, chg: 4.2, vol: 5200, curve: 47, minsAgo: 4, hue: "violet", seed: 5 },
  { name: "Mark Cuban", handle: "mcuban", role: "Investor", ticker: "SHARK", icon: "fish", coin: "Shark Tank", pair: "SPYx", fees: 0.47, mc: 11400, chg: -1.2, vol: 10200, curve: 22, minsAgo: 95, hue: "navy", seed: 13 },
  { name: "Cathie Wood", handle: "CathieDWood", role: "ARK Invest", ticker: "ARKD", icon: "ship", coin: "Ark Deposit", pair: "QQQx", fees: 0.33, mc: 8600, chg: 2.7, vol: 1200, curve: 9, minsAgo: 31, hue: "fire", seed: 17 },
];

// How a creator is shown in one line: @handle, or the name when there is no handle.
export const who = (c) => (c.handle ? `@${c.handle}` : c.name);

const r2 = (n) => Math.round(n * 100) / 100;

// Each creator claimed once: 90% to bank, 10% buys and burns $DIRECT.
export const PAYOUTS = CREATORS.map((c) => ({ ...c, toBank: r2(c.fees * 0.9), burned: r2(c.fees * 0.1) }));

export const TOTALS = {
  fees: r2(CREATORS.reduce((s, c) => s + c.fees, 0)),
  toBank: r2(PAYOUTS.reduce((s, p) => s + p.toBank, 0)),
  burned: r2(PAYOUTS.reduce((s, p) => s + p.burned, 0)),
  payouts: PAYOUTS.length,
  coins: CREATORS.length,
};

// Live strip events, newest first.
export const EVENTS = CREATORS.flatMap((c) => [
  { minsAgo: c.minsAgo, kind: "launch", c },
  { minsAgo: c.minsAgo + 2, kind: "paid", c },
]).sort((a, b) => a.minsAgo - b.minsAgo);

export const personSlug = (c) => (c.handle || c.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const demoSlug = (c) => `${c.ticker.toLowerCase()}-demo`;

export const ago = (m) => (m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`);

// Deterministic little price line.
export function sparkPoints(seed, up = true, n = 20, w = 96, h = 30) {
  let x = seed * 9301 + 49297;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const pts = [];
  let y = up ? h * 0.7 : h * 0.35;
  for (let i = 0; i < n; i++) {
    y += (rnd() - 0.5) * 7 + (up ? -0.6 : 0.5);
    y = Math.max(3, Math.min(h - 3, y));
    pts.push(`${((i / (n - 1)) * w).toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

export const initials = (name) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("");

// A relative time that keeps counting from when the page opens (app.js updates [data-ago]).
export const agoEl = (m) => `<span data-ago="${m}">${ago(m)}</span>`;

export const sol = (v) => `${v.toFixed(2)} SOL`;
