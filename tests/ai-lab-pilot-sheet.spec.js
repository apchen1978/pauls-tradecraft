import { expect, test } from "@playwright/test";
import { PART_THREE } from "../public/ai-lab/adoption.js";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`first pilot decision sheet: ${lang} at ${width}px`, async ({ page, context }) => {
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(`/ai-lab/?lang=${lang}`);

      const sheet = page.locator("#p3-pilot-sheet");
      await expect(sheet).toBeVisible();
      await expect(page.locator("#p3-result + #p3-pilot-sheet")).toHaveCount(1);
      await expect(sheet.locator(".p3-sheet-title")).toHaveText(PART_THREE[lang].c21.sheet.title);
      await expect(sheet.locator(".p3-sheet-summary-item")).toHaveCount(3);
      for (const [i, [label]] of PART_THREE[lang].c21.sheet.summary.entries()) {
        await expect(sheet.locator(".p3-sheet-summary-item").nth(i).locator("h5")).toHaveText(label);
      }
      await sheet.evaluate((element) => { document.documentElement.style.scrollBehavior = "auto"; element.scrollIntoView({ block: "start" }); });
      const summaryBottom = await sheet.locator(".p3-sheet-summary-item").last().evaluate((element) => element.getBoundingClientRect().bottom);
      expect(summaryBottom).toBeLessThanOrEqual(width === 390 ? 844 : 900);
      await expect(sheet.locator(".p3-sheet-handoffs dt")).toHaveCount(4);
      await expect(sheet).toContainText(lang === "zh" ? "員工席位" : "Employee seats");
      await expect(sheet).toContainText(lang === "zh" ? "Agent 用量" : "Agent usage");
      await expect(sheet).toContainText(lang === "zh" ? "系統串接" : "System integration");
      await expect(sheet.locator('.p3-sheet-links a').first()).toHaveAttribute("href", `/prototype/garage-rfq-workflow-001/?lang=${lang}`);
      await expect(sheet.locator('.p3-sheet-links a').last()).toHaveAttribute("href", "#c18");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

      await sheet.locator(".p3-sheet-copy").click();
      await expect(sheet.locator(".p3-sheet-feedback")).toHaveText(PART_THREE[lang].c21.sheet.copied);
      expect((await page.evaluate(() => navigator.clipboard.readText())).replaceAll("\r\n", "\n")).toBe(PART_THREE[lang].c21.sheet.blank);
      await sheet.locator(".p3-sheet-blank summary").click();
      await expect(sheet.locator(".p3-sheet-blank pre")).toContainText(lang === "zh" ? "誰負責與誰核准" : "Who owns and who approves");
      await expect(page.locator("#c18")).toHaveCount(1);
      await sheet.locator('.p3-sheet-links a').first().click();
      await expect(page).toHaveURL(new RegExp(`/prototype/garage-rfq-workflow-001/\\?lang=${lang}$`));
      expect(errors).toEqual([]);
    });
  }
}

test("the sheet and copy text follow the language switch", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/ai-lab/?lang=zh");
  await page.evaluate(() => { document.documentElement.lang = "en"; });
  const sheet = page.locator("#p3-pilot-sheet");
  await expect(sheet.locator(".p3-sheet-title")).toHaveText(PART_THREE.en.c21.sheet.title);
  await expect(sheet.locator(".p3-sheet-links a").first()).toHaveAttribute("href", "/prototype/garage-rfq-workflow-001/?lang=en");
  await sheet.locator(".p3-sheet-copy").click();
  expect((await page.evaluate(() => navigator.clipboard.readText())).replaceAll("\r\n", "\n")).toBe(PART_THREE.en.c21.sheet.blank);
});
