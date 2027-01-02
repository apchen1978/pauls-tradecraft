import { expect, test } from "@playwright/test";

const origin = "https://static.cloudflareinsights.com";
const routes = ["/", "/prototype/trade-station/", "/prototype/ai-funnel/", "/prototype/alishan-tea-concierge/",
  "/prototype/enterprise-ai-path/", "/prototype/supplier-scorecard/", "/prototype/trade-radar/walk/", "/prototype/trade-radar/deal/", "/prototype/automation-shapes/", "/prototype/price-rise/", "/prototype/trade-radar/find/",
  "/prototype/trade-radar/fob-or-cif/", "/prototype/trade-radar/story/", "/prototype/trade-radar/story/en/",
  "/prototype/trade-radar/story-xiaoqing/", "/prototype/trade-radar/story-xiaoqing/en/"];

for (const path of routes) {
  test(`Cloudflare beacon paths and CSP boundaries on ${path}`, async ({ page }) => {
    // Model the edge injection without sending any analytics or fetching external code.
    await page.route(origin + "/**", route => route.fulfill({
      contentType: "application/javascript",
      body: "window.beacons = (window.beacons || 0) + 1",
    }));
    await page.goto(path);
    const result = await page.evaluate(async host => {
      const load = src => new Promise(resolve => {
        const script = document.createElement("script");
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        script.src = host + src;
        document.head.append(script);
      });
      const loaded = await Promise.all([
        load("/beacon.min.js"), load("/beacon.min.js/v123"), load("/other.js"),
      ]);
      const inline = document.createElement("script");
      inline.textContent = "window.inlineRan = true";
      document.head.append(inline);
      return { loaded, count: window.beacons, inline: Boolean(window.inlineRan) };
    }, origin);
    expect(result).toEqual({ loaded: [true, true, false], count: 2, inline: false });
    const expectedConnect = ["/prototype/alishan-tea-concierge/", "/prototype/trade-station/"].includes(path)
      ? /connect-src 'self' https:\/\/generativelanguage\.googleapis\.com(?:;|$)/
      : /find|fob-or-cif/.test(path)
        ? /connect-src 'self' https:\/\/api\.deepseek\.com https:\/\/api\.openai\.com https:\/\/generativelanguage\.googleapis\.com https:\/\/api\.anthropic\.com(?:;|$)/
        : /connect-src 'self'(?:;|$)/;
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]'))
      .toHaveAttribute("content", expectedConnect);
  });
}
