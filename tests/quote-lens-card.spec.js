import { expect, test } from "@playwright/test";

const DEMO = "https://apchen1978.github.io/quote-lens-demo/";

const COPY = {
  zh: {
    title: "Quote Lens — 賺錢不等於現金夠用",
    question: "這張報價賺錢，但你要先墊多少現金、什麼時候墊？",
    cta: "試用互動示範",
    labels: ["範例情境", "互動原型"],
    href: DEMO,
  },
  en: {
    title: "Quote Lens — Profit Is Not Cash",
    question: "This quote is profitable, but how much cash do you have to front, and when?",
    cta: "Try the interactive demo",
    labels: ["Example scenarios", "Interactive prototype"],
    href: `${DEMO}?lang=en`,
  },
};

for (const width of [390, 1440]) {
  test.describe(`Quote Lens card at ${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 1000 } });

    for (const lang of ["zh", "en"]) {
      test(`${lang}: the card states the business problem first, labels itself an example prototype, and links to the demo`, async ({ page, baseURL }) => {
        const external = [];
        page.on("request", (request) => {
          if (!request.url().startsWith(baseURL)) external.push(request.url());
        });
        const c = COPY[lang];
        await page.goto(`/?lang=${lang}#quote-lens`);
        const card = page.locator("#quote-lens");
        await expect(card).toHaveCount(1);
        await card.scrollIntoViewIfNeeded();
        await expect(card.getByRole("heading", { level: 3, name: c.title })).toBeVisible();
        await expect(card).toContainText(c.question);
        await expect(card.locator("img").first()).toBeVisible();
        for (const label of c.labels) await expect(card).toContainText(label);
        await expect(card).toContainText(c.cta);
        const link = card.locator("a[href]").first();
        await expect(link).toHaveAttribute("href", c.href);
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", /noopener/);
        // it joined the Trade Profit Navigator card and keeps its own record in the merged fold
        await expect(page.locator("#works-catalog, #works").locator("#quote-lens")).toHaveCount(1);
        // nothing is fetched from outside the site while the portfolio loads (the demo is a link, not an embed)
        expect(external).toEqual([]);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }

    for (const lang of ["zh", "en"]) {
      test(`${lang}: works that joined another card keep their address and open on arrival`, async ({ page }) => {
        await page.goto(`/?lang=${lang}&view=business`);
        const merged = page.locator("#merged-works");
        await expect(merged).toHaveCount(1);
        await expect(merged).not.toHaveAttribute("open", "");
        for (const id of ["overseas-lead-discovery", "global-business-development", "ai-native-market-entry", "quote-lens", "tracker", "casebrief"]) {
          await expect(merged.locator(`#${id}`)).toHaveCount(1);
          await expect(page.locator(`#${id}`)).toHaveCount(1);
          await page.goto("about:blank");
          await page.goto(`/?lang=${lang}#${id}`);
          await expect(merged).toHaveAttribute("open", "");
          await expect(page.locator(`#${id}`)).toBeInViewport();
          await page.goto(`/?lang=${lang}&view=business`);
        }
        // The six-gate walk sits on a merged card; its shortcut still opens it.
        await page.locator("#one-deal-quick button").nth(1).click();
        await expect(page.locator("#trade-decision-workflow")).toBeVisible();
        await expect(page.locator("#commercial-pack a").first()).toHaveAttribute("href", `/commercial-pack/?lang=${lang}`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      });
    }

    for (const lang of ["zh", "en"]) {
      test(`${lang}: the Trade Profit Navigator card carries a visible link to the Quote Lens demo`, async ({ page }) => {
        await page.goto(`/?lang=${lang}#works`);
        const link = page.locator('#trade-profit-navigator a[href^="https://apchen1978.github.io/quote-lens-demo/"]');
        await expect(link).toHaveCount(1);
        await link.scrollIntoViewIfNeeded();
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute("href", lang === "en" ? `${DEMO}?lang=en` : DEMO);
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", /noopener/);
        await expect(link).toContainText(lang === "en" ? "interactive prototype" : "互動原型");
        // the card's own primary link is unchanged
        await expect(page.locator('#trade-profit-navigator a[href*="trade-profit-navigator-demo"]').first()).toBeVisible();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }

    test("the card does not displace the existing experiments", async ({ page }) => {
      await page.goto("/?lang=zh#works");
      for (const id of ["mg-desktop-pet", "simulations", "expense", "architecture-decision", "quote-lens"]) {
        await expect(page.locator(`#${id}`)).toHaveCount(1);
      }
    });
  });
}
