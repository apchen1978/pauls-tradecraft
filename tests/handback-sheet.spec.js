import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";

const path = "/prototype/handback-sheet/";
for (const lang of ["zh", "en"]) {
  test(`handback ${lang}: rank, reconsider and prepare a call sheet`, async ({page}) => {
    await page.setViewportSize(lang === "zh" ? {width:390,height:844} : {width:1440,height:900});
    // Pages copies this HTML separately after Vite builds the public assets.
    await page.route("**/handback-sheet/?*", route => route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: readFileSync("prototype/handback-sheet/index.html", "utf8"),
    }));
    await page.goto(path + "?lang=" + lang);
    const action = name => page.locator(`[data-action="${name}"]`);
    const pick = id => page.locator(`[data-choice="${id}"]`).click();
    await expect(action("open")).toBeDisabled();
    await pick(2);
    await pick(1);
    await action("undo").click();
    await pick(0);
    await expect(action("open")).toBeDisabled();
    await pick(1);
    await action("open").click();
    await expect(page.locator(".dispatch")).toContainText(/海外總部|overseas headquarters/);
    await page.locator('[data-id="2"][data-move="1"]').click();
    await action("finish").click();
    await expect(page.locator(".sequence")).toHaveText(/零售商 → 進口商 → 設計顧問|Retailer → Importer → Design consultant/);
    await expect(page.locator(".conclusion")).toContainText(/進口商|Importer/);
    await page.locator(`[data-lang="${lang === "zh" ? "en" : "zh"}"]`).click();
    await expect(page.locator(".conclusion")).toContainText(lang === "zh" ? "Importer" : "進口商");
    await expect(page.locator(".follow")).toHaveCount(3);
    await page.emulateMedia({ media:"print" });
    await expect(page.locator(".call-log")).toBeVisible();
    await expect(page.locator("#example")).toBeHidden();
    await page.emulateMedia({ media:"screen" });
    await action("back").click();
    await action("reset").click();
    await expect(action("open")).toBeDisabled();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
