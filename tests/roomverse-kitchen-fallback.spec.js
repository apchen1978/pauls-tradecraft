import { test, expect } from "@playwright/test";

for (const width of [1440, 390]) {
  for (const failure of ["context", "after canvas"]) {
    test(`Room 03 fallback at ${width}px after ${failure}`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      await page.addInitScript((failure) => {
        if (failure === "context") {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return type.includes("webgl") ? null : original.call(this, type, ...args);
          };
        } else {
          const original = Element.prototype.replaceChildren;
          Element.prototype.replaceChildren = function (...children) {
            original.apply(this, children);
            if (this.id === "stage" && this.querySelector("canvas")) throw new Error("Simulated initialization failure after canvas insertion");
          };
        }
      }, failure);
      await page.goto("/prototype/roomverse-3d/kitchen/");
      const room = page.locator("#kitchenRoom");
      const image = page.locator("#scenePreview");
      await expect(room).toHaveAttribute("data-scene-unavailable", "");
      await expect(room).not.toHaveClass(/scene-pending/);
      await expect(image).toBeVisible();
      await expect.poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
      await expect.poll(() => image.evaluate((img) => img.currentSrc)).toContain(width === 390 ? "concept-mobile.webp" : "concept.webp");
      await expect(page.locator("#stage canvas")).toHaveCount(0);
      await expect(page.locator(".toolbar")).toBeHidden();
      await expect(page.locator("#randomLook")).toBeHidden();
      await expect(page.locator("#centerView")).toBeHidden();
      await expect(page.locator("#status")).toContainText("概念圖");
      await expect(image).toHaveAttribute("alt", /概念圖/);
      await page.screenshot({ path: testInfo.outputPath(`fallback-${width}-zh.png`), fullPage: true });
      await page.locator("#lang").click();
      await expect(page.locator("#status")).toContainText("concept image");
      await expect(image).toHaveAttribute("alt", /concept image/);
      await expect(page.locator("#bayNightFilm")).toHaveAttribute("href", "https://youtu.be/RzeHUf38DJc");
      await expect(page.locator("#portfolioHome")).toBeVisible();
      await expect(page.locator("#headerOtherRooms")).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath(`fallback-${width}-en.png`), fullPage: true });
    });
  }
}

test("Room 03 keeps the stage hidden until the scene is ready", async ({ page }) => {
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  await page.route("**/kitchen/kitchen.js*", async (route) => { await gate; await route.continue(); });
  await page.goto("/prototype/roomverse-3d/kitchen/", { waitUntil: "commit" });
  await expect(page.locator("#kitchenRoom")).toHaveClass(/scene-pending/);
  await expect(page.locator("#stage")).toBeHidden();
  release();
  await page.waitForFunction(() => window.__room03?.info().mood === "thanksgiving", null, { timeout: 120000 });
  await expect(page.locator("#stage canvas")).toBeVisible();
  await expect(page.locator("#scenePreview")).toHaveCount(0);
});
