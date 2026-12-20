import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { EVIDENCE, MARKETING_MAP } from "../src/data/marketingMap.js";

// The marketing capability map must stay honest: six skills, every link points at a page that exists, and a row with no work says "concept stage" and links nothing.
test("the map data: six rows in both languages, statuses match the evidence, every internal page exists", () => {
  for (const lang of ["zh", "en"]) {
    const { rows, status } = MARKETING_MAP[lang];
    expect(rows).toHaveLength(6);
    expect(rows.map((row) => row.status)).toEqual(["built", "built", "built", "built", "built", "built"]);
    for (const row of rows) {
      expect(status[row.status], `${row.id} status label`).toBeTruthy();
      if (row.status === "concept") expect(row.proof, `${row.id} claims no work`).toEqual([]);
      else expect(row.proof.length, `${row.id} shows at least one work`).toBeGreaterThan(0);
      if (row.status === "partial") expect(row.remark, `${row.id} says what is missing`).toBeTruthy();
    }
  }
  expect(MARKETING_MAP.zh.rows.map((row) => row.id)).toEqual(MARKETING_MAP.en.rows.map((row) => row.id));
  for (const [key, item] of Object.entries(EVIDENCE)) {
    expect(item.zh && item.en, `${key} has both names`).toBeTruthy();
    if (item.external) { expect(item.path).toMatch(/^https:\/\//); continue; }
    const path = item.path.replace(/^\//, "").replace(/\/$/, "");
    const found = [`prototype/${path.replace(/^prototype\//, "")}/index.html`, `public/${path}/index.html`].some((file) => existsSync(file));
    expect(found, `${key} -> ${item.path} exists`).toBe(true);
  }
});

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`the map on the page ${lang} ${width}px: six rows, working links that keep the language, no overflow`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      await page.goto(`/?lang=${lang}#marketing-map`);
      const map = page.locator("#marketing-map");
      await map.scrollIntoViewIfNeeded();
      await expect(map).toBeVisible();
      await expect(map.locator("[data-row]")).toHaveCount(6);
      const statuses = await map.locator("[data-row]").evaluateAll((rows) => rows.map((row) => row.dataset.status));
      expect(statuses).toEqual(["built", "built", "built", "built", "built", "built"]);
      // every row shows at least one work (a row with no work would say concept stage and link nothing)
      for (const id of ["positioning", "audience", "channels", "brand", "measure", "ai"]) expect(await map.locator(`[data-row="${id}"] a`).count(), id).toBeGreaterThan(0);
      const hrefs = await map.locator("a").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
      for (const href of hrefs) {
        if (href.startsWith("http")) continue;
        expect(href, href).toContain(`lang=${lang}`);
      }
      expect(hrefs).toContain(`/prototype/four-pitches/?lang=${lang}&from=map`);
      expect(hrefs).toContain(`/prototype/read-the-numbers/?lang=${lang}&from=map`);
      expect(hrefs).toContain(`/prototype/launch-plan/?lang=${lang}&from=map`);
      expect(hrefs).toContain(`/ai-lab/?lang=${lang}#c18`);
      expect(hrefs).toContain(`/ai-lab/?lang=${lang}#c19`);
      // no result claims
      expect(await map.innerText()).not.toMatch(/\d+\s*%|ROI|轉換率|conversion rate|guarantee|保證/i);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
}
