import { expect, test } from "@playwright/test";

const widths = [390, 1440];
for (const lang of ["zh", "en"]) {
  for (const width of widths) {
    test(`hero ${lang} ${width}: Arts zone link (gallery and music live inside it), no separate music button, no brainstorm button`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}`);
      const hero = page.locator("section").first();
      const gallery = hero.locator(`a[href="/gallery/?lang=${lang}#shanghai-slowly"]`).filter({ visible: true });
      await expect(gallery).toHaveCount(1);
      await expect(gallery).toHaveText(lang === "zh" ? "藝文精選" : "Arts pick");
      // Paul 2026-12-04: the music zone is no longer a button of its own; it is reached from inside the Arts zone
      await expect(hero.locator('a[href^="/music-lounge/"]')).toHaveCount(0);
      // the old third button is gone from the hero; the featured work entry stays in the top bar
      await expect(hero.getByText(lang === "zh" ? "一起腦力激盪" : "Let’s brainstorm", { exact: true })).toHaveCount(0);
      if (width >= 640) await expect(page.locator(`header a[href="#selected-works"]`).first()).toBeVisible(); // on a phone the Contact entry lives in the menu
      // the business pick leads with the negotiation
      await expect(hero.locator('a[href="#selected-works"]').filter({ visible: true }).first()).toHaveText(lang === "zh" ? "商務精選" : "Business pick");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      if (width === 390) { // the three phone buttons sit in one row (first-screen height) and none of their labels is cut off
        const row = await page.evaluate(() => { const r = [...document.querySelectorAll("section")[0].querySelectorAll("div")].find((d) => String(d.className).includes("grid-cols-3")); return [...r.querySelectorAll("a")].map((a) => { const b = a.getBoundingClientRect(); return { top: Math.round(b.top), clipped: a.scrollWidth > a.clientWidth + 1 }; }); });
        expect(row).toHaveLength(3);
        expect(new Set(row.map((x) => x.top)).size, "one row").toBe(1);
        expect(row.every((x) => !x.clipped), "labels fit").toBe(true);
      }
    });
  }
}

// The Arts zone page carries the music: a "sound of the rooms" block that leads to the Music Lounge, in the visitor's language.
for (const lang of ["zh", "en"]) {
  test(`gallery ${lang}: the sound block leads to the Music Lounge in the same language`, async ({ page }) => {
    await page.goto(`/gallery/?lang=${lang}`);
    const link = page.locator("#sound-link");
    await expect(link).toHaveAttribute("href", `/music-lounge/?lang=${lang}`);
    await expect(page.locator("#sound-title")).toHaveText(lang === "zh" ? "畫的聲音" : "The sound of the rooms");
    await expect(link).toHaveText("AI Music Lounge");
  });
}

// 2026-12-04: the One-Pager download sits next to the hero buttons on a desktop and in the menu on a phone, in the visitor's language.
for (const lang of ["zh", "en"]) {
  const file = lang === "zh" ? "/files/Paul-Tradecraft-OnePager-ZH.pdf" : "/files/Paul-Tradecraft-OnePager-EN.pdf";
  test(`one-pager link ${lang}: next to the hero buttons on desktop`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/?lang=${lang}`);
    const link = page.locator("section").first().locator(`a[href="${file}"]`);
    await expect(link).toBeVisible();
    await expect(link).toHaveText(lang === "zh" ? "一頁簡介" : "One-pager");
    await expect(link).toHaveAttribute("target", "_blank");
  });
  test(`one-pager link ${lang}: in the menu on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/?lang=${lang}`);
    await page.locator("header button[aria-expanded]").click();
    const link = page.locator(`header a[href="${file}"]`);
    await expect(link).toBeVisible();
    await expect(link).toHaveText(lang === "zh" ? "一頁簡介" : "One-pager");
  });
}
