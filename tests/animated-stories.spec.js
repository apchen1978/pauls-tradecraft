import { expect, test } from "@playwright/test";

// Paul 2026-12-14: the four 35-second animated stories must be visible in the open path of the home page.
const STORIES = ["collab-story", "ai-learning-story", "one-deal-story", "supplier-story"];

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`home ${lang} ${width}px: the animated stories band is open, links all four stories and the playable negotiation and has live motion`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/?lang=${lang}`, { waitUntil: "networkidle" });
      const band = page.locator("#animated-stories");
      await expect(band).toHaveCount(1);
      // not inside a closed fold
      expect(await band.evaluate((el) => !!el.closest("details:not([open])"))).toBe(false);
      const cards = band.locator("article");
      await expect(cards).toHaveCount(5);
      for (const [i, id] of STORIES.entries()) {
        const href = await cards.nth(i).locator("a").first().getAttribute("href");
        expect(href).toBe(`/prototype/${id}/?from=home&lang=${lang}`);
      }
      expect(await cards.nth(4).locator("a").first().getAttribute("href")).toBe(`/prototype/before-sailing/?lang=${lang}`);
      await band.scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollTo({ top: document.getElementById("animated-stories").getBoundingClientRect().top + scrollY - 120, behavior: "instant" }));
      await page.waitForTimeout(1500);
      // posters load, drift and sheen are running, the badge pulses
      const state = await page.evaluate(() => {
        const first = document.querySelector("#animated-stories article");
        const img = first.querySelector("img");
        return {
          loaded: [...document.querySelectorAll("#animated-stories img")].every((i) => i.complete && i.naturalWidth > 0),
          animations: first.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
          drift: getComputedStyle(img).animationName,
          overflow: document.documentElement.scrollWidth - innerWidth,
        };
      });
      expect(state.loaded).toBe(true);
      expect(state.drift).toBe("story-drift");
      expect(state.animations).toBeGreaterThanOrEqual(3);
      expect(state.overflow).toBeLessThanOrEqual(0);
      await expect(band).toContainText(lang === "zh" ? "示範資料，成效未驗證" : "Example data; outcomes not verified");
    });
  }
}

test("the stories themselves still start on their own", async ({ page }) => {
  for (const id of STORIES) {
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(`/prototype/${id}/?from=home&lang=zh`);
    await expect(page.locator(".scene.active")).toHaveCount(1);
    expect(errors).toEqual([]);
  }
});

test("reduced motion: the band is simply there, nothing drifts or pulses", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/?lang=zh", { waitUntil: "networkidle" });
  const duration = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector("#animated-stories img")).animationDuration));
  expect(duration).toBeLessThan(0.01);
  await context.close();
});
