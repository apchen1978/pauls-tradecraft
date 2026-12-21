import { expect, test } from "@playwright/test";

const routes = [
  ["overseas-lead-discovery-demo", "先聯絡誰", "看買家短名單", "contact first", "See the buyer shortlist"],
  ["commercial-decision-desk", "現在能答應嗎", "看接單判斷", "say yes", "See the order decision"],
  ["trade-profit-navigator-demo", "降價", "試算讓價後利潤", "price cut", "Check profit after a discount"],
  ["supplier-scorecard", "哪家能當主力", "比較供應商", "main supplier", "Compare suppliers"],
  ["before-sailing", "晚付 30 天", "試談付款條款", "30 days late", "Try negotiating payment terms"],
];

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440, 320]) {
    test(`home ${lang} ${width}px: five distinct decisions, readable results and one link per choice`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
      await page.goto(`/?lang=${lang}`, { waitUntil: "networkidle" });
      const covers = page.locator('[data-testid="hero-works"] li a');
      await expect(covers).toHaveCount(4);
      await expect(page.locator('#top > :not(#selected-works), #three-questions h3').filter({ hasText: /[?？]/ })).toHaveCount(0);
      expect((await page.locator("#selected-works > #trade-radar").innerText()).replaceAll("\u200b", "")).toContain(lang === "zh" ? "手上的產品，下一步可以賣到哪裡？" : "Where could you sell your product next?");
      const choices = page.locator("#one-deal ol > li, #before-sailing");
      await expect(choices).toHaveCount(5);
      await expect(page.locator("#before-sailing")).toContainText(lang === "en" ? "Interactive case" : "互動案例");
      for (const [i, [slug, zh, zhAction, en, enAction]] of routes.entries()) {
        const situation = lang === "zh" ? zh : en;
        const choice = choices.filter({ has: page.locator(".decision-question", { hasText: situation }) });
        await expect(choice).toHaveCount(1);
        await expect(choice.locator("a, button, summary, [tabindex]")).toHaveCount(1);
        const link = choice.getByRole("link");
        await expect(link).toContainText(lang === "zh" ? zhAction : enAction);
        const url = new URL(await link.getAttribute("href"), page.url());
        expect(url.pathname.endsWith(`/${slug}/`)).toBe(true);
        expect(url.searchParams.get("lang") || "zh").toBe(lang);
        if (i < 3) {
          await expect(link).toHaveAttribute("target", "_blank");
          await expect(link).toHaveAttribute("rel", /noopener/);
          await expect(link).toHaveAccessibleName(/另開分頁|opens in a new tab/);
        } else {
          await expect(link).not.toHaveAttribute("target", "_blank");
        }
        if (i < 4) {
          const cover = covers.nth(i);
          const target = new URL(await cover.getAttribute("href"), page.url());
          expect(target.searchParams.get("lang") || "zh").toBe(lang);
          expect(await cover.getAttribute("target")).toBe(i === 2 ? "_blank" : null);
        }
        const lines = choice.locator(".decision-question, .decision-result, .work-action");
        await expect(lines).toHaveCount(3);
        expect(new Set(await lines.allTextContents()).size).toBe(3);
        expect(await lines.evaluateAll(nodes => nodes.every(el =>
          el.clientHeight > 0 && el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1
        ))).toBe(true);
        expect((await choice.locator(".work-action").boundingBox()).height).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test(`home ${lang}: keyboard goes from the interactive case to each decision exactly once`, async ({ page }) => {
    await page.goto(`/?lang=${lang}#before-sailing`);
    const links = page.locator("#before-sailing a, #mg-quick-play a, #trade-radar a, #multi-agent-run a, #one-deal ol a");
    await expect(links).toHaveCount(8);
    await expect(links.nth(3)).toHaveAttribute("href", "/ai-lab/orchestration/?lang=" + lang);
    await expect(links.first()).toHaveAttribute("href", "/prototype/trade-radar/?lang=" + lang);
    await links.first().focus();
    for (const link of await page.locator("[data-testid=hero-works] li a").all()) {
      await page.keyboard.press("Tab");
      await expect(link).toBeFocused();
    }
    await page.keyboard.press("Tab");
    await expect(links.nth(1)).toBeFocused();
    for (let i = 2; i < 8; i++) {
      await page.keyboard.press("Tab");
      await expect(links.nth(i)).toBeFocused();
      await expect(links.nth(i)).toHaveCSS("outline-style", "solid");
    }
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp("/prototype/supplier-scorecard/\\?lang=" + lang + "$"));
  });
}
