// DIRECT site config. Edit, commit, and the Pages workflow rebuilds the site.
// Rule: an empty value hides the button, link or field that uses it.
export default {
  SITE_NAME: "DIRECT",
  TICKER: "$DIRECT",
  DIRECT_CA: "",          // token contract (mint address), hidden when empty
  X_URL: "https://x.com/DIRECT_BANK", // hidden when empty
  TELEGRAM_URL: "",       // hidden when empty
  REPO_URL: "",           // hidden when empty
  PAYOUTS_LIVE: false,    // MVP banner and "Simulated" labels show while false
  DEMO_DATA: true,        // demo coins, ledger, burns and leaderboards while LAUNCHES is empty (src/demo.mjs); false = empty states
  // Coins launched through DIRECT, filled by hand:
  // { ca: "<mint>", handle: "fee recipient X handle, no @", ticker: "ABC", name: "Coin name", launchedAt: "2026-11-26T18:00:00Z" }
  LAUNCHES: [],
  RPC_URL: "https://api.mainnet-beta.solana.com",
};
