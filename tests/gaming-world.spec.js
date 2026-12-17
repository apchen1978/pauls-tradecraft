import { expect, test } from "@playwright/test";

const FEATURED_PLAY = ["/mg-mini-demo/", "/wastetime/", "wordforge.html"];
const OTHER_GAMES = ["jumpverse.html", "ai-lyrics-generator-demo"];

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Gaming World ${lang} ${width}px: light-tech trio and remaining games link to each other`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}#gaming-world`, { waitUntil: "networkidle" });
      const band = page.locator("#gaming-world");
      await expect(band).toHaveCount(1);
      await expect(band.locator("h2")).toBeVisible();

      const branch = page.locator("#garage-branch-light-tech");
      const links = band.locator("article a[href^='http']");
      await expect(links).toHaveCount(2);
      const hrefs = await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
      OTHER_GAMES.forEach((needle, i) => expect(hrefs[i]).toContain(needle));

      const cards = branch.locator("article a");
      const playOrder = await cards.evaluateAll(nodes => nodes.map(node => node.getAttribute("href")));
      FEATURED_PLAY.forEach((needle, i) => expect(playOrder[i]).toContain(needle));
      for (const needle of FEATURED_PLAY.slice(1)) {
        await expect(branch.locator(`a[href*="${needle}"]`)).toHaveCount(1);
        await expect(band.locator(`a[href*="${needle}"]`)).toHaveCount(0);
      }
      await expect(band.locator('a[href="#garage-branch-light-tech"]')).toBeVisible();
      await expect(branch.locator('a[href="#gaming-world"]')).toBeVisible();

      const mg = page.locator("#garage-branch-light-tech article").first();
      const mgLink = mg.locator('a[href*="mg-mini-demo"]');
      await expect(mgLink).toHaveCount(1);
      expect(new URL(await mgLink.getAttribute("href"), "https://paulstradecraft.com").searchParams.get("lang") ?? "zh").toBe(lang);
      expect(await mgLink.getAttribute("href")).toMatch(/^\/mg-mini-demo\//);
      await expect(mg.locator('img[src="/images/mg-editorial-character-800.webp"]')).toHaveCount(1);
      await expect(band.locator('a[href*="mg-desktop-pet-demo"]')).toHaveCount(0);
      // Paul 2026-12-16: phones get a big MG card at the top of the games band (the shelf tag is hidden there); desktop keeps the tag.
      const spotlight = band.locator("#mg-spotlight");
      await expect(spotlight).toHaveCount(1);
      if (width === 390) {
        await expect(spotlight).toBeVisible();
        expect(await spotlight.getAttribute("href")).toMatch(/^\/mg-mini-demo\//);
      } else {
        await expect(spotlight).toBeHidden();
      }

      // MG and TradeRadar follow Before Sailing in the homepage reading order.
      const quick = page.locator("#mg-quick-play a");
      await expect(quick).toHaveCount(1);
      await expect(quick).toBeVisible();
      await expect(quick).toHaveAttribute("href", await mgLink.getAttribute("href"));
      expect(await quick.evaluate((link) => {
        const business = document.getElementById("selected-works");
        const quickPlay = link.closest("#mg-quick-play");
        const about = document.getElementById("about");
        return Boolean(business.querySelector("#before-sailing").nextElementSibling === quickPlay &&
          quickPlay.nextElementSibling.id === "trade-radar" &&
          quickPlay.nextElementSibling.nextElementSibling === business.querySelector("#one-deal") &&
          business.nextElementSibling === about);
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

      // Follow the same in-app link visitors click. Redirect only the known production homepage route into this build.
      await page.context().route("https://paulstradecraft.com/?lang=" + lang, route =>
        route.fulfill({ status: 302, headers: { Location: new URL(`/?lang=${lang}#garage-branch-light-tech`, page.url()).href } })
      );
      await page.goto(`/mg-mini-demo/?lang=${lang}`);
      const portal = page.locator("#garagePortal");
      await expect(portal).toHaveAttribute("href", `https://paulstradecraft.com/?lang=${lang}#garage-branch-light-tech`);
      await portal.click();
      await expect(page).toHaveURL(new RegExp(`lang=${lang}#garage-branch-light-tech$`));
      await expect(page.locator("#garage-branch-light-tech").getByRole("heading", { level: 3 })).toBeInViewport();
      const moved = await page.locator("#garage-branch-light-tech article a").evaluateAll(nodes => nodes.slice(1, 3).map(a => a.href));
      expect(moved).toEqual([
        lang === "en" ? "https://apchen1978.github.io/wastetime/?lang=en" : "https://apchen1978.github.io/wastetime/",
        "https://apchen1978.github.io/signal-rift-typing-demo/wordforge.html",
      ]);

      // One Listen is bilingual now (繁中 by default, ?lang=en for English), so the Garage carries the language in.
      const oneListen = page.locator('#garage a[href*="one-listen"]').first();
      await expect(oneListen).toHaveAttribute(
        "href",
        lang === "en" ? "https://apchen1978.github.io/one-listen/?lang=en" : "https://apchen1978.github.io/one-listen/",
      );
    });
  }
}
