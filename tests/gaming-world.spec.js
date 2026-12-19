import { expect, test } from "@playwright/test";

// Paul 2026-12-17: the four playable games sit together — MG, Waste Time and WordForge on the first row of the
// light-tech toys, and Jumpverse right under them (4th card, first cell of row 2). The band after the Garage keeps
// its #gaming-world anchor and now holds the early lyrics workbench (歌詞生成器) only.
const GAMES = ["/mg-mini-demo/", "/wastetime/", "wordforge.html", "jumpverse.html"];
const LYRICS = "ai-lyrics-generator-demo";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Games ${lang} ${width}px: big three then Jumpverse under them; lyrics workbench after`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}#garage-branch-light-tech`, { waitUntil: "networkidle" });
      const band = page.locator("#gaming-world");
      await expect(band).toHaveCount(1);
      await expect(band.locator("h2")).toBeVisible();

      const branch = page.locator("#garage-branch-light-tech");
      const links = branch.locator("article a");
      const hrefs = await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
      GAMES.forEach((needle, i) => expect(hrefs[i], `game ${i + 1} in the light-tech row`).toContain(needle));
      // Jumpverse is the 4th game in the DOM, right after the big three
      expect(hrefs.findIndex((h) => h.includes("jumpverse.html"))).toBe(3);
      // Measure grid cells, not the rotated and hover-animated cards inside them.
      const cells = branch.locator("ol > li");
      const geo = await cells.evaluateAll((nodes) => nodes.slice(0, 4).map((node) => {
        const { top, left, width } = node.getBoundingClientRect();
        return { top, left, width };
      }));
      expect(geo).toHaveLength(4);
      const [mgCell, waste, word, jump] = geo;
      expect(jump.top).toBeGreaterThan(word.top);
      if (width === 1440) {
        expect(mgCell.width).toBeGreaterThan(0);
        expect(waste.top).toBeCloseTo(mgCell.top, 0);
        expect(word.top).toBeCloseTo(mgCell.top, 0);
        expect(word.left).toBeGreaterThan(waste.left);
        expect(waste.left).toBeGreaterThan(mgCell.left);
        expect(jump.left).toBeCloseTo(mgCell.left, 0);
      } else {
        expect(word.top).toBeGreaterThan(waste.top);
        expect(jump.left).toBeCloseTo(word.left, 0);
      }
      await expect(branch.locator('a[href*="jumpverse"]')).toHaveCount(1);

      // the band after the Garage is the early lyrics workbench now: one http card (lyrics), no game duplicated there
      await expect(band.locator("article a[href^='http']")).toHaveCount(1);
      await expect(band.locator(`a[href*="${LYRICS}"]`)).toHaveCount(1);
      for (const needle of GAMES.slice(1)) await expect(band.locator(`a[href*="${needle}"]`)).toHaveCount(0);
      await expect(branch.locator('a[href="#gaming-world"]')).toBeVisible();
      await expect(band.locator('a[href="#garage-branch-light-tech"]')).toBeVisible();

      const mg = branch.locator("article").first();
      const mgLink = mg.locator('a[href*="mg-mini-demo"]');
      await expect(mgLink).toHaveCount(1);
      expect(new URL(await mgLink.getAttribute("href"), "https://paulstradecraft.com").searchParams.get("lang") ?? "zh").toBe(lang);
      expect(await mgLink.getAttribute("href")).toMatch(/^\/mg-mini-demo\//);
      await expect(mg.locator('img[src="/images/mg-editorial-character-800.webp"]')).toHaveCount(1);
      await expect(band.locator('a[href*="mg-desktop-pet-demo"]')).toHaveCount(0);
      // Paul 2026-12-16 / 2026-12-17: phones get a big MG promo card at the start of the games area (the shelf tag is hidden
      // there); it now lives in the Garage, where the games row is. Desktop keeps the tag and the Garage card.
      const spotlight = page.locator("#garage #mg-spotlight");
      await expect(spotlight).toHaveCount(1);
      if (width === 390) {
        await expect(spotlight).toBeVisible();
        expect(await spotlight.getAttribute("href")).toMatch(/^\/mg-mini-demo\//);
      } else {
        await expect(spotlight).toBeHidden();
      }
      // Paul 2026-12-19: MG shows once in the Garage on every width. Phones get the compact card under the light-tech label
      // (the big card is hidden there); desktop keeps the big card.
      await expect(page.locator('#garage a[href*="mg-mini-demo"]:visible')).toHaveCount(1);
      if (width === 390) {
        await expect(mg).toBeHidden();
        const inOrder = await page.evaluate(() => {
          const label = document.querySelector("#garage-branch-light-tech h3").getBoundingClientRect().top;
          const promo = document.getElementById("mg-spotlight").getBoundingClientRect().top;
          const next = document.querySelectorAll("#garage-branch-light-tech article")[1].getBoundingClientRect().top;
          return label < promo && promo < next;
        });
        expect(inOrder, "label, then the MG card, then Waste Time").toBe(true);
      } else {
        await expect(mg).toBeVisible();
      }

      // MG, TradeRadar and the multi-agent run follow Before Sailing in the homepage reading order.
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
          quickPlay.nextElementSibling.nextElementSibling.id === "multi-agent-run" &&
          quickPlay.nextElementSibling.nextElementSibling.nextElementSibling === business.querySelector("#one-deal") &&
          business.nextElementSibling === about);
      })).toBe(true);

      // the lyrics band still sits right after the Garage
      expect(await band.evaluate((node) => node.previousElementSibling?.id)).toBe("garage");

      // AI Lab leads the shelf; Games remains reachable within the Garage and through the direct portal.
      await expect(page.locator('section#top a[href="#garage-branch-light-tech"]')).toHaveCount(0);
      await expect(page.locator('header a[href="#garage-branch-light-tech"]')).toHaveCount(0);
      const aiLab = page.locator('section#top .hero-shelf-tags a').first();
      await expect(aiLab).toHaveAttribute("href", "#ai-lab");
      await expect(aiLab).toBeVisible();
      expect(await aiLab.evaluate((link) => link.getBoundingClientRect().right)).toBeLessThanOrEqual(width);
      expect(await page.locator("section#top h1").evaluate((node) => node.getBoundingClientRect().right)).toBeLessThanOrEqual(width);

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
      const moved = await page.locator("#garage-branch-light-tech article a").evaluateAll(nodes => nodes.slice(1, 4).map(a => a.href));
      expect(moved).toEqual([
        lang === "en" ? "https://apchen1978.github.io/wastetime/?lang=en" : "https://apchen1978.github.io/wastetime/",
        "https://apchen1978.github.io/signal-rift-typing-demo/wordforge.html",
        "https://apchen1978.github.io/signal-rift-typing-demo/jumpverse.html",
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
