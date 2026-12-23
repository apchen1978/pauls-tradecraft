import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`home Room 04 link and cover artwork work in ${lang} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}#showcase`);
      const card = page.locator("#showcase article").first();
      const links = card.locator('a[href*="/prototype/roomverse-3d/cafe/"]');
      await expect(links).toHaveCount(2);
      for (let i = 0; i < 2; i++) await expect(links.nth(i)).toHaveAttribute("href", `/prototype/roomverse-3d/cafe/?from=home&lang=${lang}`); // the room link keeps the visitor's language (BILINGUAL_JOURNEY)
      await expect(card.getByRole("link", { name: lang === "zh" ? "走進去看: 上海·慢板" : "Step inside: Shanghai, Slowly" }))
        .toHaveAttribute("href", `/prototype/roomverse-3d/cafe/?from=home&lang=${lang}`);
      const room04Image = card.locator(lang === "zh"
        ? 'img[alt*="上海咖啡館窗邊的橘貓"]'
        : 'img[alt^="A ginger cat naps beside a cup of coffee"]');
      await room04Image.scrollIntoViewIfNeeded();
      await expect.poll(() => room04Image.getAttribute("src")).toContain("poster-shanghai-mobile.webp");
      await room04Image.evaluate((image) => image.decode());
      await page.goto(`/prototype/roomverse-3d/cafe/?lang=${lang}`);
      const poster = page.locator("#poster");
      const variant = width >= 769 ? "desktop" : "mobile";
      const file = "poster-shanghai-" + variant + ".webp";
      await expect(poster).toBeVisible();
      expect(await poster.evaluate(el => getComputedStyle(el).backgroundImage)).toContain(file);
      const covers = await page.evaluate(() => performance.getEntriesByType("resource")
        .map(entry => new URL(entry.name).pathname.split("/").pop()).filter(name => name.startsWith("poster-shanghai-")));
      expect(covers).toEqual([file]);
      await expect(page.locator("#enter")).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}

// The film link once took a row of its own and pushed the button below the screen.
for (const [width, height] of [[390, 664], [320, 568], [768, 1024], [844, 390]]) {
  for (const lang of ["zh", "en"]) {
    test(`Room 04 enter button is on the first screen in ${lang} at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`/prototype/roomverse-3d/cafe/?lang=${lang}`);
      await expect(page.locator("#enter")).toBeInViewport({ ratio: 1 });
      await expect(page.locator("#roomFilm")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}
