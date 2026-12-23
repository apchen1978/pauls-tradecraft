import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`director's cut replaces the original film ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?lang=${lang}&view=arts#showcase-short-film`);
      const film = page.locator("#showcase-short-film");
      const card = film.locator("#leave-the-light-on");
      await expect(card).toBeVisible();
      await expect(film.getByRole("listitem")).toHaveCount(2);
      await expect(film.getByRole("listitem").first()).toHaveAttribute("id", "leave-the-light-on");
      await expect(card.getByText(lang === "zh" ? "導演剪輯版 · 82.5 秒" : "Director’s Cut · 82.5 seconds")).toBeVisible();
      await expect(card.locator("a")).toHaveAttribute("href", "https://www.youtube.com/watch?v=YAJyhePzBUk");
      await expect(page.locator('a[href*="dDc45yeOFZI"], a[href*="H-MQKriD_Oo"]')).toHaveCount(0);
      await expect(film.locator("#first-train-after-rain a").first()).toHaveAttribute("href", "https://youtu.be/4dkKkDzPqUQ");
      await card.scrollIntoViewIfNeeded();
      await expect.poll(() => card.locator("img").evaluate(i => i.complete && i.naturalWidth === 800 && i.naturalHeight === 450)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`music lounge links A Light Left On to v4 ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({width, height: 900});
      await page.goto(`/music-lounge/?lang=${lang}#a-light-left-on`);
      const track = page.locator("#a-light-left-on");
      await expect(track.locator('a[href="https://www.youtube.com/watch?v=YAJyhePzBUk"]')).toBeVisible();
      await expect(page.locator('a[href*="dw28kSycO9c"]')).toHaveCount(0);
    });
  }
}
