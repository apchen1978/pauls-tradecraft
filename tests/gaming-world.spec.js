import { expect, test } from "@playwright/test";

const GAMES = ["/wastetime/", "wordforge.html", "jumpverse.html"];
const DIR = ["#garage-business-stories", "#garage-branch-light-tech", "#everyday-workshop"];

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`More projects ${lang} ${width}px: two direct featured entries, three sections and old return anchors`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}&view=more`, { waitUntil: "networkidle" });
      const band = page.locator("#gaming-world");
      const branch = page.locator("#garage-branch-light-tech");
      const pair = branch.locator("#more-featured-pair");
      const mg = pair.locator("#garage-mg-mini-demo");
      const mgLink = mg.locator('a[href*="/mg-mini-demo/"]');
      const lyric = band.locator('article a[href*="ai-lyrics-generator-demo"]');
      await expect(pair.locator("article")).toHaveCount(2);
      await expect(branch.locator("article").first()).toHaveAttribute("id", "garage-mg-mini-demo");
      await expect(mgLink).toBeVisible();
      await expect(lyric).toBeVisible();
      await expect(page.locator('main a[href*="/mg-mini-demo/"]:visible')).toHaveCount(1);
      await expect(page.locator('main a[href*="ai-lyrics-generator-demo"]:visible')).toHaveCount(1);
      await expect(page.locator('#garage a[href="#gaming-world"]')).toHaveCount(0);
      await expect(branch.locator('a[href*="/mg-mini-demo/"]')).toHaveCount(1);
      await expect(mgLink).toHaveAttribute("id", "mg-spotlight");
      expect(new URL(await mgLink.getAttribute("href"), page.url()).searchParams.get("lang") ?? "zh").toBe(lang);
      expect(new URL(await lyric.getAttribute("href")).searchParams.get("lang") ?? "zh").toBe(lang);
      await expect(mgLink).toHaveAttribute("target", "_blank");
      await expect(lyric).toHaveAttribute("target", "_blank");
      const cards = branch.locator("ol > li");
      await expect(cards).toHaveCount(5); // MG moved to the one featured entry, five other toys stay.
      const links = await branch.locator("ol > li article a").evaluateAll(nodes => nodes.map(a => a.href));
      GAMES.forEach((needle, i) => expect(links[i]).toContain(needle));
      expect(links[3]).toContain("/prototype/code-words/");
      expect(links[4]).toContain("one-listen");
      await expect(branch.locator('a[href*="jumpverse"]')).toHaveCount(1);
      const dir = page.locator("#more-projects-directory a");
      await expect(dir).toHaveCount(3);
      expect(await dir.evaluateAll(nodes => nodes.map(a => a.getAttribute("href")))).toEqual(DIR);
      const order = await page.evaluate((ids) => ids.map(id => document.querySelector(id).getBoundingClientRect().top), DIR);
      expect(order).toEqual([...order].sort((a,b) => a-b));
      // Clicking each new directory entry lands on the actual section, not just a hash update.
      for (const [i, href] of DIR.entries()) {
        await dir.nth(i).click();
        await expect(page).toHaveURL(new RegExp(href + "$"));
        await expect(page.locator(href).locator("h2,h3").first()).toBeInViewport();
      }
      await expect(page.locator("#garage-more")).not.toHaveJSProperty("open", true);
      await expect(page.locator("#business-stories, #showcase")).toHaveCount(0);
      await expect(page.locator('header a[href="#garage-branch-light-tech"]')).toHaveCount(0);
      if (width < 1280) await page.locator("header button[aria-expanded]").click();
      await expect(page.locator('header a[href*="view=lab"]:visible')).toHaveAttribute("href", "/?lang=" + lang + "&view=lab");
      expect(await page.evaluate(() => document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
      // Test existing hash-only shared URLs and an actual MG return link.
      for (const hash of ["#gaming-world", "#garage-mg-mini-demo", "#mg-spotlight", "#workshop-bible-chart"]) {
        await page.goto(`/?lang=${lang}${hash}`);
        await expect(page.locator(hash)).toBeInViewport();
      }
      await page.context().route("https://paulstradecraft.com/?lang=" + lang, route =>
        route.fulfill({ status: 302, headers: { Location: new URL(`/?lang=${lang}#garage-branch-light-tech`, page.url()).href } })
      );
      await page.goto(`/mg-mini-demo/?lang=${lang}`);
      const portal = page.locator("#garagePortal");
      await expect(portal).toHaveAttribute("href", `https://paulstradecraft.com/?lang=${lang}#garage-branch-light-tech`);
      await portal.click();
      await expect(page).toHaveURL(new RegExp(`lang=${lang}#garage-branch-light-tech$`));
      await expect(branch.getByRole("heading", { level: 3 })).toBeInViewport();
      const moved = await branch.locator("ol > li article a").evaluateAll(nodes => nodes.slice(0,3).map(a => a.href));
      expect(moved).toEqual([
        lang === "en" ? "https://apchen1978.github.io/wastetime/?lang=en" : "https://apchen1978.github.io/wastetime/",
        "https://apchen1978.github.io/signal-rift-typing-demo/wordforge.html",
        "https://apchen1978.github.io/signal-rift-typing-demo/jumpverse.html",
      ]);
      await expect(branch.locator('a[href*="one-listen"]')).toHaveAttribute("href",
        lang === "en" ? "https://apchen1978.github.io/one-listen/?lang=en" : "https://apchen1978.github.io/one-listen/");
    });
  }
}
