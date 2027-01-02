import { test, expect as check, devices } from "@playwright/test";

// A CI runner draws the 3D room in software. This test reads layout, not pixels, so it draws at one pixel per point and waits longer.
// At the phone's own 2.6 it passed or ran out of time by luck, on the same files.
const expect = check.configure({ timeout: 30000 });

// The normal in-room sizing must not override the full-window immersive
// layout (especially the later mobile breakpoint).
async function fillsViewport(page) {
  await expect(page.locator(".room")).toHaveClass(/is-immersive/);
  await expect.poll(() => page.evaluate(() => {
    const room = document.querySelector(".room").getBoundingClientRect();
    const stage = document.querySelector("#stage").getBoundingClientRect();
    const fits = r => Math.abs(r.left) <= 1 && Math.abs(r.top) <= 1 &&
      Math.abs(r.width - innerWidth) <= 1 && Math.abs(r.height - innerHeight) <= 1;
    return fits(room) && fits(stage);
  })).toBe(true);
  await expect(page.locator("#immersiveExit")).toBeVisible();
}

test.use({ ...devices["Pixel 7"], channel: "chrome", viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });

test.describe("Room 04 genuine touch-sized immersive layout", () => {

  for (const lang of ["zh", "en"]) {
    test(`full window, rotation, controls and exit (${lang})`, async ({ page }) => {
      test.setTimeout(300000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(`/prototype/roomverse-3d/cafe/?lang=${lang}&hint=0`);
      await page.locator("#enter").tap();
      await page.waitForFunction(() => window.__room04, null, { timeout: 120000 });
      const enter = page.locator("#immersiveEnter");
      await expect(enter).toBeVisible();
      await enter.tap();
      await fillsViewport(page);
      const toggle = page.locator("#controlsToggle");
      await toggle.tap();
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await fillsViewport(page);
      await toggle.tap();
      await expect(page.locator("#views")).toBeVisible();
      await expect(page.locator("#moods")).toBeVisible();
      await page.setViewportSize({ width: 844, height: 390 });
      await fillsViewport(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await fillsViewport(page);
      await page.locator("#immersiveExit").tap();
      await expect(page.locator(".room")).not.toHaveClass(/is-immersive/);
      await expect(enter).toBeVisible();
      await expect(enter).toBeFocused();
      await expect(page.locator("#roomControls")).toBeVisible();
      await expect.poll(() => page.evaluate(() =>
        document.querySelector(".room").getBoundingClientRect().height < innerHeight
      )).toBe(true);
      await enter.tap();
      await fillsViewport(page);
      await page.goBack();
      await expect(page.locator(".room")).not.toHaveClass(/is-immersive/);
      await expect(enter).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
});
