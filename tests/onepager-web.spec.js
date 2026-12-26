import { expect, test } from "@playwright/test";
import fs from "node:fs";
import { renderOnePagerHtml, renderOnePagerWebHtml } from "../scripts/make-onepager.mjs";

// Paul 2026-12-22: the phone reads the one-pager as a web page with the same content as the A4 PDF.
for (const lang of ["zh", "en"]) {
  test(`one-pager web page ${lang}: every section of the data is there, one column, no sideways scroll`, async ({ page }) => {
    const data = JSON.parse(fs.readFileSync(`content/onepager-${lang}.json`, "utf8"));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.setContent(renderOnePagerWebHtml(data, lang), { waitUntil: "domcontentloaded" });
    const text = await page.locator("body").innerText();
    for (const part of [data.title, data.subtitle, data.worksTitle, data.process]) expect(text).toContain(part);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(page.locator(`.dock a[href="/files/Paul-Tradecraft-OnePager-${lang.toUpperCase()}.pdf"]`)).toBeVisible();
  });

  test(`one-pager ${lang}: same first action, evidence, flagship order and contact on mobile and A4`, async ({ page }) => {
    const data = JSON.parse(fs.readFileSync(`content/onepager-${lang}.json`, "utf8"));
    const root = "https://paulstradecraft.com";
    const radar = `${root}/prototype/trade-radar/?lang=${lang}&product=sg`;
    const review = `${root}/ai-lab/orchestration/?lang=${lang}#orch-summary-title`;
    const sailing = `${root}/prototype/before-sailing/?lang=${lang}`;
    const contact = `/?lang=${lang}#contact`;
    for (const mobile of [true, false]) {
      await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 794, height: 1123 });
      const render = mobile ? renderOnePagerWebHtml : renderOnePagerHtml;
      await page.setContent(render(data, lang), { waitUntil: "domcontentloaded" });
      const lead = page.locator(mobile ? ".lead" : ".lead-demo");
      await expect(lead).toBeInViewport({ ratio: 1 });
      await expect(lead).toHaveAttribute("href", radar);
      await expect(page.locator(".review-link")).toHaveAttribute("href", review);
      const links = await page.locator("a").evaluateAll(nodes => nodes.map(a => a.getAttribute("href")));
      expect(links.filter(url => url.includes("/prototype/") || url.includes("/orchestration/")))
        .toEqual([radar, review, radar, review, sailing]);
      await expect(page.locator(mobile ? ".dock .primary" : ".footer-contact"))
        .toHaveAttribute("href", mobile ? contact : root + contact);
      await expect(page.locator(".kicker")).toContainText(lang === "zh" ? "曾任" : "Former");
      const stats = page.locator(".stats .stat");
      await expect(stats).toHaveCount(3);
      await expect(stats.nth(0)).toContainText("15");
      await expect(stats.nth(1).locator("b")).toHaveText("955");
      await expect(stats.nth(1)).toContainText(lang === "zh" ? "TOEIC（2019）" : "TOEIC (2019)");
      await expect(stats.nth(2)).toContainText("NCCU");
    }
  });
}
