import { expect, test } from "@playwright/test";

const widths = [390, 1440];
for (const lang of ["zh", "en"]) {
  for (const width of widths) {
    test(`hero ${lang} ${width}: Arts zone link (gallery and music live inside it), no separate music button, no brainstorm button`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}`);
      const hero = page.locator("section").first();
      const gallery = page.locator('#explore-work a[href*="view=arts"]');
      await expect(gallery).toHaveCount(1);
      const featuredArts = page.locator(".paths-arts");
      await expect(featuredArts).toContainText("The Living Collection");
      await expect(featuredArts).toHaveAttribute("href", `/?lang=${lang}&view=arts`);
      const walks = page.locator(".sig-walks");
      await expect(walks).toHaveAttribute("href", `/?lang=${lang}&view=arts#showcase-moods`);
      const intro = (await walks.innerText()).replaceAll("\u200b", "");
      expect(intro).toContain(lang === "zh" ? "四條路線" : "four paths");
      await expect(gallery).toContainText(lang === "zh" ? "AI 藝文特區" : "AI Arts");
      await expect(hero.locator("a")).toHaveCount(2);
      await expect(hero.locator(".hero-start")).toHaveAttribute("href", `/prototype/trade-radar/?lang=${lang}`);
      await expect(hero.locator(".hero-proof")).toHaveAttribute("href", `/ai-lab/orchestration/?lang=${lang}#orch-summary-title`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      if (width === 390) {
        const row = await hero.locator("a").evaluateAll(links => links.map(a => ({
          top: Math.round(a.getBoundingClientRect().top), clipped: a.scrollWidth > a.clientWidth + 1,
        })));
        expect(new Set(row.map(x => x.top)).size).toBe(1);
        expect(row.every(x => !x.clipped)).toBe(true);
      }
      await gallery.click();
      await expect(page.locator("#showcase-gallery")).toBeVisible();
      await expect(page.locator("#showcase-music")).toBeVisible();
    });
  }
}

// The Arts zone page carries the music: a "sound of the rooms" block that leads to the Music Lounge, in the visitor's language.
for (const lang of ["zh", "en"]) {
  test(`gallery ${lang}: the sound block leads to the Music Lounge in the same language`, async ({ page }) => {
    await page.goto(`/gallery/?lang=${lang}`);
    const link = page.locator("#sound-link");
    await expect(link).toHaveAttribute("href", `/music-lounge/?lang=${lang}`);
    await expect(page.locator("#sound-title")).toHaveText(lang === "zh" ? "畫的聲音" : "Record sleeves");
    await expect(link).toHaveText("AI Music Lounge");
  });
}

// 2026-12-04: the One-Pager download sits next to the hero buttons on a desktop and in the menu on a phone, in the visitor's language.
for (const lang of ["zh", "en"]) {
  const file = lang === "zh" ? "/files/Paul-Tradecraft-OnePager-ZH.pdf" : "/files/Paul-Tradecraft-OnePager-EN.pdf";
  test(`one-pager link ${lang}: in Contact on desktop`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/?lang=${lang}`);
    const link = page.locator("#contact").locator(`a[href="${file}"]`);
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("download", "");
  });
  test(`one-pager link ${lang}: in the menu on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/?lang=${lang}`);
    await page.locator("header button[aria-expanded]").click();
    const link = page.locator(`header a[href="/files/onepager-${lang}.html"]`); // 2026-12-22: a phone gets the readable web page (it offers the PDF)
    await expect(link).toBeVisible();
    await expect(link).toHaveText(lang === "zh" ? "一頁簡介" : "One-pager");
  });
}
