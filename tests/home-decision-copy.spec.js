import { expect, test } from "@playwright/test";

// Dots 2026-12-15: each business card leads with one plain question and one line on what you will see;
// the three customer situations must land on three different works.
const ROUTES = {
  zh: [
    { situation: "這些海外買家，我該先聯絡誰？", link: /overseas-lead-discovery/ },
    { situation: "客戶催你確認，這筆單現在能答應嗎？", link: /commercial-decision-desk/ },
    { situation: "客戶要你再讓一點，這筆單還賺多少？", link: /trade-profit-navigator/ },
    { situation: "最低價的工廠，能接這筆單嗎？", link: /supplier-scorecard/ },
  ],
  en: [
    { situation: "Which overseas buyers should I contact first?", link: /overseas-lead-discovery/ },
    { situation: "The customer wants a yes. Can I accept this order now?", link: /commercial-decision-desk/ },
    { situation: "The customer wants a bit more off. How much do I still make?", link: /trade-profit-navigator/ },
    { situation: "Can the cheapest factory take this order?", link: /supplier-scorecard/ },
  ],
};

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`home ${lang} ${width}px: each card asks one plain question, links to its own work and nothing is cut off`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}`, { waitUntil: "networkidle" });
      const steps = page.locator("#one-deal ol > li");
      await expect(steps).toHaveCount(4);
      for (const [i, r] of ROUTES[lang].entries()) {
        const step = steps.nth(i);
        await expect(step).toContainText(r.situation);
        const href = await step.locator("a").first().getAttribute("href");
        expect(href).toMatch(r.link);
        // the question and the "what you will see" line are visible and not clipped
        const clipped = await step.evaluate((el) => [...el.querySelectorAll("p")].some((p) => p.scrollWidth > p.clientWidth + 1 || p.scrollHeight > p.clientHeight + 1));
        expect(clipped).toBe(false);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      // the same sentence never appears twice in one card
      for (const i of [0, 1, 2, 3]) {
        const ps = await steps.nth(i).locator("> p").allTextContents();
        expect(new Set(ps).size).toBe(ps.length);
      }
    });
  }
}

test("the payment-cash question belongs to Before Sailing, not to the other cards", async ({ page }) => {
  await page.goto("/?lang=zh", { waitUntil: "networkidle" });
  const sail = page.locator("#before-sailing");
  await expect(sail).toContainText("付款條件改一行，你得先墊多少現金？");
  await expect(sail).toContainText("互動故事");
  await expect(sail.locator("a")).toHaveAttribute("href", /\/prototype\/before-sailing\/\?lang=zh/);
  await expect(page.locator("#one-deal")).toContainText("收款前要墊多少，看下方《離港之前》");
});
