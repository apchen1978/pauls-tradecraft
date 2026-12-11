import { expect, test } from "@playwright/test";

// The small tags on the hero label row (AI Lab, Business English, Garage, Games) sit to the right of the
// "Four commercial works" label. They must never run into the label, never leave the screen, and the ones
// that cannot fit on a narrow phone must be hidden (they stay reachable from the menu).
const WIDTHS = [360, 375, 380, 390, 412, 430, 440, 480, 520, 600, 640, 720, 800, 1024, 1440];

for (const lang of ["zh", "en"]) {
  for (const width of WIDTHS) {
    test(`hero tags ${lang} ${width}px: inside the screen, clear of the label, Games always there`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?lang=${lang}`, { waitUntil: "networkidle" });
      const m = await page.evaluate(() => {
        const label = document.getElementById("hero-works-label");
        const range = document.createRange();
        range.selectNodeContents(label);
        const labelRight = range.getBoundingClientRect().right;
        const tags = [...document.querySelectorAll('section#top a[href="#ai-lab"], section#top a[href="#garage"], section#top a[href="#gaming-world"], section#top a[href="#everyday-workshop"], section#top a[href*="well-said"]')]
          .filter((a) => a.offsetParent)
          .map((a) => {
            const r = a.querySelector("span").getBoundingClientRect();
            return { href: a.getAttribute("href"), left: r.left, right: r.right };
          });
        return { labelRight, tags, scroll: document.documentElement.scrollWidth - innerWidth };
      });
      const hrefs = m.tags.map((tag) => tag.href);
      expect(hrefs).toContain("#gaming-world");
      expect(hrefs).toContain("#ai-lab");
      for (const tag of m.tags) {
        expect(tag.right, `${tag.href} stays on screen`).toBeLessThanOrEqual(width);
        expect(tag.left, `${tag.href} clears the label`).toBeGreaterThanOrEqual(m.labelRight + 4);
      }
      // the Business English tag sits right after AI Lab, wherever it fits
      const eng = hrefs.findIndex((href) => href.includes("well-said"));
      if (eng >= 0) expect(eng).toBe(hrefs.indexOf("#ai-lab") + 1);
      // Chinese phones (390 and up) show Business English right next to the AI tag
      if (lang === "zh" && width >= 390) expect(hrefs.some((href) => href.includes("well-said")), "Business English tag on Chinese phones").toBe(true);
      // desktop shows all four
      if (width >= 1024) expect(m.tags).toHaveLength(5);
      expect(m.scroll).toBeLessThanOrEqual(1);
    });
  }
}
