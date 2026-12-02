import { expect, test } from "@playwright/test";

const widths = [390, 1440];
for (const lang of ["zh", "en"]) {
  for (const width of widths) {
    test(`hero ${lang} ${width}: quick links to the AI Gallery and the Music Lounge, no brainstorm button`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}`);
      const hero = page.locator("section").first();
      const gallery = hero.locator(`a[href="/gallery/?lang=${lang}"]`).filter({ visible: true });
      const music = hero.locator(`a[href="/music-lounge/?lang=${lang}"]`).filter({ visible: true });
      await expect(gallery).toHaveCount(1);
      await expect(music).toHaveCount(1);
      await expect(gallery).toHaveText(lang === "zh" ? "AI 畫廊" : "AI Gallery");
      await expect(music).toHaveText(lang === "zh" ? "音樂特區" : "Music Lounge");
      // the old third button is gone from the hero; the Contact entry stays in the top bar
      await expect(hero.getByText(lang === "zh" ? "一起腦力激盪" : "Let’s brainstorm", { exact: true })).toHaveCount(0);
      if (width >= 640) await expect(page.locator(`header a[href="#contact"]`).first()).toBeVisible(); // on a phone the Contact entry lives in the menu
      // the working-tools button still goes to the works section
      await expect(hero.locator('a[href="#works"]').filter({ visible: true }).first()).toHaveText(lang === "zh" ? "商務工具箱" : "Business toolbox");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }
}
