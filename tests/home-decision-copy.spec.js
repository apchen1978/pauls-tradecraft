import { expect, test } from "@playwright/test";

const routes = [
  ["trade-radar", "先聯絡誰", "看先找哪一家", "contact first", "See who comes first"],
  ["commercial-decision-desk", "現在能答應嗎", "看接單判斷", "say yes", "See the order decision"],
  ["trade-profit-navigator-demo", "降價", "試算讓價後的邊際貢獻", "price cut", "Check the margin after a discount"],
  ["supplier-scorecard", "哪家能當主力", "比較供應商", "main supplier", "Compare suppliers"],
  ["before-sailing", "訂單有賺，出貨前的現金夠嗎？", "試談付款條款", "The order is profitable. Can you fund it?", "Try negotiating payment terms"],
];

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440, 320]) {
    test(`home ${lang} ${width}px: five distinct decisions, readable results and one link per choice`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 });
      await page.goto(`/?lang=${lang}`, { waitUntil: "networkidle" });
      await page.locator("#trade-radar summary").click();
      const feature = (await page.locator("#trade-radar").innerText()).replaceAll("\u200b", "");
      expect(feature).toContain(lang === "zh" ? "先找哪位買家？對方開的條件，你接得下來嗎？" : "Who buys your product, and can you meet their terms?");
      expect(feature).toContain(lang === "zh" ? "保留方案 A" : "Pin plan A");
      await expect(page.locator("#before-sailing")).toContainText(lang === "en" ? "Interactive case" : "互動案例");
      await page.goto(`/?lang=${lang}&view=business`);
      await expect(page.locator('[data-testid="hero-works"]')).toHaveCount(0);
      const covers = page.locator("#one-deal .decision-cover");
      await expect(covers).toHaveCount(4);
      await expect(page.locator("#one-deal .decision-cover:visible")).toHaveCount(4);
      await expect(page.locator("#hero-works-label")).toHaveAttribute("href", "#works");
      if (width >= 360) {
        await expect(page.locator(".hero-shelf-tags a").first()).toHaveAttribute("href", "/?lang=" + lang + "&view=lab");
        await expect(page.locator(".hero-shelf-tags a").last()).toHaveAttribute("href", /well-said\/codex\/negotiation.html/);
      }
      await expect(page.locator("#one-deal ol > li")).toHaveCount(4);
      const choices = page.locator("#one-deal ol > li, #before-sailing");
      for (const [i, [slug, zh, zhAction, en, enAction]] of routes.entries()) {
        if (i === 4) await page.goto(`/?lang=${lang}#before-sailing`);
        const situation = lang === "zh" ? zh : en;
        const choice = choices.filter({ has: page.locator(".decision-question", { hasText: situation }) });
        await expect(choice).toHaveCount(1);
        await expect(choice.locator("a, button, summary, [tabindex]")).toHaveCount(1);
        const link = choice.getByRole("link");
        await expect(link).toContainText(lang === "zh" ? zhAction : enAction);
        const url = new URL(await link.getAttribute("href"), page.url());
        expect(url.pathname.endsWith(`/${slug}/`)).toBe(true);
        expect(url.searchParams.get("lang") || "zh").toBe(lang);
        if (i === 1 || i === 2) {
          await expect(link).toHaveAttribute("target", "_blank");
          await expect(link).toHaveAttribute("rel", /noopener/);
          await expect(link).toHaveAccessibleName(/另開分頁|opens in a new tab/);
        } else {
          await expect(link).not.toHaveAttribute("target", "_blank");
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

  test(`home ${lang}: Well Said bookmark and reload stay on the homepage`, async ({ page }) => {
    const url = `/?lang=${lang}#home-well-said`;
    await page.goto(url);
    const lesson = page.locator("#home-well-said .home-well-said-primary");
    await expect(lesson).toBeInViewport();
    await page.reload();
    await expect(lesson).toBeInViewport();
    await expect(page).toHaveURL(url);
  });

  test(`home ${lang}: keyboard goes from the interactive case to each decision exactly once`, async ({ page }) => {
    await page.goto(`/?lang=${lang}#before-sailing`);
    for (const [view, selector, count] of [
      ["home", "#business-stories a", 9],
      ["business", "#one-deal ol a", 4],
    ]) {
      if (view === "business") await page.goto(`/?lang=${lang}&view=business`);
      const links = page.locator(selector);
      await expect(links).toHaveCount(count);
      if (view === "home") {
        const destinations = await links.evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
        expect(destinations.slice(1, 7)).toEqual([
          `/prototype/trade-radar/find/?lang=${lang}`,
          `/prototype/trade-radar/?lang=${lang}&product=ae&sourcing=factory`,
          `/prototype/trade-radar/?lang=${lang}&product=uk&case=desk`,

          "#multi-agent-run", "#four-decisions", "#before-sailing",
        ]);
        await expect(page.locator("#business-stories > section a")).toHaveCount(3);
        expect(new Set(destinations).size).toBe(count);
      }
      await links.first().focus();
      for (let i = 1; i < count; i++) {
        if (view === "home" && i === 1) {
          await page.keyboard.press("Tab");
          await expect(page.locator("#trade-radar summary")).toBeFocused();
        }
        await page.keyboard.press("Tab");
        await expect(links.nth(i)).toBeFocused();
      }
    }
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp("/prototype/supplier-scorecard/\\?lang=" + lang + "$"));
  });
}
