import { expect, test } from "@playwright/test";

// Plain text with the invisible word-break marks the Chinese typesetting adds taken out.
const plain = async (locator) => (await locator.innerText()).replaceAll("\u200b", "").replace(/\s+/g, " ").trim();

for (const lang of ["zh", "en"]) {
  for (const [width, height] of [[390, 844], [360, 740], [320, 640], [1440, 900]]) {
    test(`home ${lang} ${width}px: the Decision Room opens under the hero, three games sit after the business tools, and the first screen keeps the TradeRadar picture`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`/?lang=${lang}`, { waitUntil: "networkidle" });

      // under the hero, before the first work: one link to the cases and quick games
      const play = page.locator("#home-play a");
      await expect(play).toHaveCount(1);
      await expect(play).toHaveAttribute("href", `/prototype/decision-room/?lang=${lang}`);
      expect(await plain(play.locator("strong"))).toBe(lang === "en" ? "The Decision Room" : "商業判斷現場");
      expect(await play.evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
      const hero = await page.locator("section#top").evaluate((el) => el.getBoundingClientRect().bottom + scrollY);
      const line = await play.evaluate((el) => el.getBoundingClientRect().top + scrollY);
      const radarTop = await page.locator("#business-stories").evaluate((el) => el.getBoundingClientRect().top + scrollY);
      expect(line).toBeGreaterThanOrEqual(hero - 1);
      expect(line).toBeLessThan(radarTop);
      // the hero itself is untouched: still two links
      await expect(page.locator("section#top a.hero-start, section#top a.hero-proof")).toHaveCount(2);

      // order: the four business tools first, then the three games, then About
      const section = page.locator("#home-garage");
      await expect(section).toBeAttached();
      const order = await page.evaluate(() => ["four-decisions", "home-garage", "about"].map((id) => Math.round(document.getElementById(id).getBoundingClientRect().top + scrollY)));
      expect(order[0]).toBeLessThan(order[1]);
      expect(order[1]).toBeLessThan(order[2]);
      // it sits well inside the first half of the page (the old text row was at about 80 percent)
      const depth = (await page.evaluate(() => document.getElementById("home-garage").getBoundingClientRect().top + scrollY)) / (await page.evaluate(() => document.documentElement.scrollHeight));
      expect(depth).toBeLessThan(0.55);

      const rows = section.locator("ol a");
      await expect(rows).toHaveCount(3);
      // Paul 2026-12-30: English swaps the two Chinese-only games for bilingual ones.
      expect(await rows.evaluateAll((items) => items.map((item) => new URL(item.href).pathname))).toEqual(lang === "en" ? ["/prototype/concession-map/", "/prototype/read-the-numbers/", "/prototype/rfq-90-seconds/"] : ["/prototype/four-decisions/", "/prototype/eight-weeks/", "/prototype/rfq-90-seconds/"]);
      if (lang === "en") expect(await plain(section)).not.toContain("Chinese only");
      for (const href of await rows.evaluateAll((items) => items.map((item) => item.getAttribute("href")))) expect(href).toContain(`lang=${lang}`);
      expect(await plain(rows.nth(1))).toContain(lang === "en" ? "orders fall to 0" : "第 8 週缺 140 萬");
      expect(await rows.locator("img").evaluateAll((images) => images.map((img) => img.loading))).toEqual(["lazy", "lazy", "lazy"]);
      const all = section.locator('a[href*="view=more"]');
      await expect(all).toHaveCount(1);
      expect(await plain(all)).toBe(lang === "en" ? "See all 30+ experiments" : "看全部 30 多個小實驗");
      await all.scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

      if (width >= 360 && width < 700) { // 320 px has no first-screen promise
        await page.evaluate(() => scrollTo(0, 0));
        const radar = await page.locator("#business-stories > #trade-radar img").evaluate((img) => img.getBoundingClientRect().bottom);
        expect(radar).toBeLessThanOrEqual(height); // the extra line must not push the first colourful picture off the first screen
      }
    });
  }
}
