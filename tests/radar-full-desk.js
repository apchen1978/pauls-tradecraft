// TradeRadar opens in its easy view. Specs about the full desk start there, as a returning visitor who chose it would.
// tests/radar-easy.spec.js covers the first visit and the way between the two.
export const fullDesk = {
  storageState: async ({ baseURL }, use) => use({ cookies: [], origins: [{ origin: new URL(baseURL).origin, localStorage: [{ name: "trade-radar.view", value: "full" }] }] }),
};
