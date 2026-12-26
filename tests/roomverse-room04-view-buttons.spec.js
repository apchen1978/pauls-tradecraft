import { test, expect } from "@playwright/test";

// The view buttons must stay tappable in every view: the robots' and the drip tower's invisible tap areas used to cover them in the record view.
for (const width of [1440, 390]) {
  test(`Room 04 view buttons are never covered by a tap area (${width}px)`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto("/prototype/roomverse-3d/cafe/?lang=zh&hint=0");
    await page.locator("#enter").click();
    await page.waitForFunction(() => window.__room04, null, { timeout: 120000 });
    for (const view of ["middle", "entry", "counter", "window", "lounge", "record"]) {
      await page.evaluate((name) => window.__room04.setView(name, true), view);
      await page.waitForTimeout(900);
      const covered = await page.evaluate(() => {
        const strip = document.getElementById("views").getBoundingClientRect();
        const out = [];
        for (const button of document.querySelectorAll("[data-view]:not([hidden])")) {
          const r = button.getBoundingClientRect();
          const x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (r.width === 0 || x < strip.left || x > strip.right || x < 0 || x > innerWidth) continue; // scrolled out of the phone's strip
          const hit = document.elementFromPoint(x, y);
          if (hit !== button && !button.contains(hit)) out.push(`${button.dataset.view} <- ${hit?.id || hit?.className || hit?.tagName}`);
        }
        return out;
      });
      expect(covered, `${view} view at ${width}px`).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}
