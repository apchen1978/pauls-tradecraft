import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) for (const lang of ["zh", "en"]) {
  test(`Cocoa frames decode at ${width} ${lang}`, async ({ page }) => {
    await page.setViewportSize({width, height: 900});
    await page.goto(`/prototype/teammate-type/?c=BBA&lang=${lang}`);
    const image = page.locator("#mg");
    await expect(image).toBeVisible();
    const result = await page.evaluate(async () => {
      const frames = [];
      for (let i=0;i<4;i++) {
        const image = new Image();
        image.src = "/prototype/teammate-type/assets/cocoa/0" + i + ".webp";
        await image.decode();
        frames.push([image.naturalWidth,image.naturalHeight]);
      }
      return frames;
    });
    expect(result).toEqual(Array(4).fill([591,988]));
    await expect.poll(() => image.getAttribute("src")).toContain("/prototype/teammate-type/assets/cocoa/");
    await expect(image).toHaveCSS("object-fit", "contain");
  });
}
