import { expect, test } from "@playwright/test";
import fs from "node:fs";
import { renderOnePagerWebHtml } from "../scripts/make-onepager.mjs";

// Paul 2026-12-22: the phone reads the one-pager as a web page with the same content as the A4 PDF.
for (const lang of ["zh", "en"]) {
  test(`one-pager web page ${lang}: every section of the data is there, one column, no sideways scroll`, async ({ page }) => {
    const data = JSON.parse(fs.readFileSync(`content/onepager-${lang}.json`, "utf8"));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.setContent(renderOnePagerWebHtml(data, lang), { waitUntil: "domcontentloaded" });
    const text = await page.locator("body").innerText();
    for (const part of [data.title, data.subtitle, data.worksTitle, data.process]) expect(text).toContain(part);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(page.locator(`.web-actions a[href="/files/Paul-Tradecraft-OnePager-${lang.toUpperCase()}.pdf"]`)).toBeVisible();
  });
}
