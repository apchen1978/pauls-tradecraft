import { expect, test } from "@playwright/test";
import { fullDesk } from "./radar-full-desk.js";

test.use(fullDesk);

for (const [width, lang] of [[1440, "zh"], [390, "en"]]) {
  test(`every product: one question, each reply leads somewhere, a company can be put aside and brought back · ${width} ${lang}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/prototype/trade-radar/?guide=0&lang=${lang}`);
    for (let i = 0; i < 6; i += 1) {
      await page.locator(`[data-market="${i}"]`).click();
      const box = page.locator(".next-answer:visible");
      await expect(box).toHaveCount(1);
      const order = await page.locator("#list .lead").first().innerText();
      const seen = new Set();
      const replies = box.locator("[data-na=reply]");
      const count = await replies.count();
      expect(count).toBe(3);
      for (let k = 0; k < count; k += 1) {
        await replies.nth(k).click();
        await expect(replies.nth(k)).toHaveAttribute("aria-pressed", "true");
        seen.add(await box.locator(".na-then").innerText());
        if (await box.locator("[data-na=aside]").count()) {
          const winner = page.locator(".winner:visible h2");
          const before = await winner.innerText();
          await box.locator("[data-na=aside]").click();
          await expect(winner).not.toHaveText(before);
          await box.locator("[data-na=restore]").click();
          await expect(winner).toHaveText(before);
        }
      }
      expect(seen.size).toBeGreaterThanOrEqual(2);
      expect(await page.locator("#list .lead").first().innerText()).toBe(order);
      if (lang === "en") expect(await box.innerText()).not.toMatch(/[㐀-鿿]/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    expect(errors).toEqual([]);
  });
}

test("copying puts one plain question on the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/prototype/trade-radar/?guide=0&lang=zh");
  await page.locator('[data-market="1"]').click();
  const box = page.locator(".next-answer:visible");
  await box.locator("[data-na=copy-ask]").click();
  await expect(box.locator("[data-na=copy-ask]")).toContainText("已複製");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("首批每色能收多少直米？");
});

test("closing the window clears the key, and the key only goes to Google", async ({ page }) => {
  const sent = [];
  await page.route("https://generativelanguage.googleapis.com/**", (route) => route.fulfill({ status: 403, json: { error: { message: "no" } } }));
  page.on("request", (r) => { if (JSON.stringify([r.url(), r.headers(), r.postData()]).includes("KEY-FOR-TEST")) sent.push(new URL(r.url()).host); });
  await page.goto("/prototype/trade-radar/?guide=0&lang=zh");
  await page.locator("#apiBlueprintOpen").click();
  await page.locator("[data-api-mode=byok]").click();
  await page.locator("#apiGeminiKey").fill("KEY-FOR-TEST");
  await page.locator("#apiRunLive").click();
  await expect.poll(() => sent.length).toBeGreaterThan(0);
  expect(new Set(sent)).toEqual(new Set(["generativelanguage.googleapis.com"]));
  await page.locator("#apiClose").click();
  await page.locator("#apiBlueprintOpen").click();
  await expect(page.locator("#apiGeminiKey")).toHaveValue("");
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain("KEY-FOR-TEST");
});
