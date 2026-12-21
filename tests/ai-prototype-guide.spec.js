import { test, expect } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`AI guide: five examples and a shared closing line · ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/?lang=" + lang + "#ai-collaboration");
      const guide = page.locator("#ai-collaboration");
      const choices = guide.getByRole("button");
      const targets = [
        "/prototype/alishan-tea-concierge/?lang=" + lang,
        "/prototype/three-days-of-quiet/?lang=" + lang,
        "/prototype/four-pitches/?lang=" + lang,
        "https://apchen1978.github.io/well-said/codex/negotiation.html",
        "https://apchen1978.github.io/ai-lyrics-generator-demo/?lang=" + lang,
      ];
      await expect(choices).toHaveCount(targets.length);
      for (const [i, href] of targets.entries()) {
        if (width === 390) await choices.nth(i).click();
        else await choices.nth(i).press("Enter");
        await expect(choices.nth(i)).toHaveAttribute("aria-pressed", "true");
        await expect(guide.locator('[aria-pressed="true"]')).toHaveCount(1);
        await expect(guide.getByRole("link")).toHaveAttribute("href", href);
        await expect(guide.locator("dd")).toHaveCount(3);
        await expect(guide.locator(".ag-notes p")).toHaveCount(i === 0 ? 1 : 2);
        expect(await guide.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      }
      const text = await guide.locator(".ag-closing").textContent();
      expect(text.replace(/\u200b/g, "")).toBe(lang === "zh"
        ? "原型展示你的思維，模型擴展你的能力，人的經驗決定最後的品質。"
        : "A prototype shows how you think. A model extends what you can do. Human experience determines the quality of the result.");
    });
  }
}
