import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";

// Screenshots are opt-in (set ROOMVERSE_QA_DIR); a normal run writes nothing into the repo.
const out = process.env.ROOMVERSE_QA_DIR || null;
if (out) mkdirSync(out, { recursive: true });

for (const lang of ["zh", "en"]) {
  for (const width of [390, 700, 768, 1024, 1280, 1440]) {
    test(`ROOMVERSE series card shows all four rooms, readable and without sideways scroll (${lang} ${width})`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      await page.goto(`/?lang=${lang}#showcase`);
      const card = page.locator("#showcase article").first();
      await expect(card.getByRole("heading", { level: 4 })).toHaveCount(4);
      await expect(card.getByRole("heading", { level: 4 }).nth(0)).toContainText(lang === "zh" ? "客廳" : "Living Room");
      await expect(card.getByRole("heading", { level: 4 }).nth(1)).toContainText(lang === "zh" ? "布魯克林套房" : "Brooklyn Studio");
      await expect(card.getByRole("heading", { level: 4 }).nth(2)).toContainText(lang === "zh" ? "灣區廚房" : "Bay Area Kitchen");
      const bayName = lang === "zh" ? "灣區廚房" : "Bay Area Kitchen";
      const bayCard = card.locator("li").filter({ has: page.getByRole("heading", { name: bayName, exact: true }) });
      await expect(bayCard).toHaveCount(1);
      await expect(bayCard.locator('a[href="https://youtu.be/-y2LkT6mdGY"]')).toHaveCount(1);
      await expect(card.getByRole("heading", { level: 4 }).nth(3)).toContainText(lang === "zh" ? "上海·慢板" : "Shanghai, Slowly");
      // Paul 2026-11-14: Room 04 is an open fourth room, so it shows like the other rooms with no work-in-progress label.
      await expect(card.getByText(lang === "zh" ? "正在打造中" : "Under construction")).toHaveCount(0);
      await expect(card.getByText(lang === "zh" ? "目前開放四間房" : "Four rooms are open")).toBeVisible();
      // Paul 2026-10-31: Room 03 is finished, so it shows like the other rooms with no work-in-progress label; the card opens it straight from home.
      await expect(card.getByText(lang === "zh" ? "施工中" : "Work in progress")).toHaveCount(0);
      // Gallery panel (Paul 2026-11-11): every room link reads "Step inside" and is told apart by the room name in its accessible name.
      await expect(card.getByRole("link", { name: new RegExp(bayName) })).toHaveAttribute("href", `/prototype/roomverse-3d/kitchen/?from=home&lang=${lang}`);
      await card.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      // all covers load (images are lazy on phones)
      for (const i of [0, 1, 2, 3]) { await card.locator("a:has(img) img").nth(i).scrollIntoViewIfNeeded(); }
      // the ROOMVERSE card itself (the works after it now sit in their own nested list, whose first item is another card)
      await expect.poll(() => card.locator("img").evaluateAll((list) => list.every((im) => im.complete && im.naturalWidth > 100)), { timeout: 60000 }).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      expect(await card.locator("a:has(img) img").evaluateAll(images => images.map(im => im.getAttribute("src").split("/").pop()))).toEqual([
        "roomverse-taipei-101-mobile.webp", "poster-night-mobile.webp", "poster-bay-mobile.webp", "poster-shanghai-mobile.webp?v=2",
      ]);
      // Layout: one sideways row on phones under 640px (Paul 2026-12-04, the next room peeks in), one column up to 767px, two across from 768px, four across from 1024px.
      const tops = await card.locator("h4").evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().top)));
      if (width >= 1024) expect(new Set(tops).size).toBe(1);
      else if (width >= 768) expect(new Set(tops).size).toBe(2);
      else if (width >= 640) expect(new Set(tops).size).toBe(4);
      else {
        expect(new Set(tops).size).toBe(1);
        expect(await card.locator("ul").first().evaluate((row) => row.scrollWidth > row.clientWidth)).toBe(true);
      }
      if (out) await card.screenshot({ path: `${out}/home-${lang}-${width}.png` });
    });
  }
}
