import { expect, test } from "@playwright/test";

// order matters: the spotlight card first, then the remaining games
const GAMES = [
  { key: "wordforge", needle: "wordforge.html" },
  { key: "jumpverse", needle: "jumpverse.html" },
  { key: "wastetime", needle: "/wastetime/" },
  { key: "lyrics", needle: "ai-lyrics-generator-demo" },
];

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Gaming World ${lang} ${width}px: one band with the four playable pieces, and a tag to reach it`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}#gaming-world`, { waitUntil: "networkidle" });
      const band = page.locator("#gaming-world");
      await expect(band).toHaveCount(1);
      await expect(band.locator("h2")).toBeVisible();

      // four links, in this order, each to the right game
      const links = band.locator("article a[href^='http']");
      await expect(links).toHaveCount(4);
      const hrefs = await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
      GAMES.forEach((game, i) => expect(hrefs[i], game.key).toContain(game.needle));
      await expect(band.locator("article").first()).toContainText("WordForge");

      // the games moved out of the Garage, so each one is shown once
      for (const game of GAMES) await expect(page.locator(`#garage a[href*="${game.needle}"]`), game.key).toHaveCount(0);

      const mg = page.locator("#garage-branch-light-tech article").first();
      const mgLink = mg.locator('a[href*="mg-mini-demo"]');
      await expect(mgLink).toHaveCount(1);
      expect(new URL(await mgLink.getAttribute("href"), "https://paulstradecraft.com").searchParams.get("lang") ?? "zh").toBe(lang);
      expect(await mgLink.getAttribute("href")).toMatch(/^\/mg-mini-demo\//);
      await expect(mg.locator('img[src="/images/mg-editorial-character-800.webp"]')).toHaveCount(1);
      await expect(band.locator('a[href*="mg-desktop-pet-demo"]')).toHaveCount(0);
      await expect(band.locator('a[href*="/mg-mini-demo/"]')).toHaveCount(0);

      // The MG shortcut follows the complete business group, not between any of its works.
      const quick = page.locator("#mg-quick-play a");
      await expect(quick).toHaveCount(1);
      await expect(quick).toBeVisible();
      await expect(quick).toHaveAttribute("href", await mgLink.getAttribute("href"));
      expect(await quick.evaluate((link) => {
        const business = document.getElementById("selected-works");
        const quickPlay = link.closest("#mg-quick-play");
        const about = document.getElementById("about");
        return Boolean(business.querySelector("#before-sailing") &&
          business.querySelector("#one-deal") && business.nextElementSibling === about &&
          about.nextElementSibling === quickPlay);
      })).toBe(true);

      // it sits right after the Garage
      expect(await band.evaluate((node) => node.previousElementSibling?.id)).toBe("garage");

      // the tag in the hero (phone and desktop) and the nav link lead to it
      const pill = page.locator('section#top a[href="#gaming-world"]');
      await expect(pill).toHaveCount(1);
      await expect(pill).toBeVisible();
      // the tag must sit inside the screen (on English phones the hero used to be wider than the viewport and push it off)
      const box = await pill.boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(await page.locator("section#top h1").evaluate((node) => node.getBoundingClientRect().right)).toBeLessThanOrEqual(width);
      await expect(page.locator('header a[href="#gaming-world"]').first()).toBeAttached();

      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    });
  }
}
