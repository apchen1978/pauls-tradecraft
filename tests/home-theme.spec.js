import { test, expect } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  test(`homepage paper contrast and language fonts · ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const fonts = new Set();
    page.on("request", req => {
      if (req.resourceType() === "font") fonts.add(new URL(req.url()).pathname);
    });
    await page.goto("/?lang=" + lang);
    const about = page.locator("#about");
    await expect(about).toHaveCSS("background-color", "rgb(245, 240, 230)");
    await expect(page.locator("#top h1")).toHaveCSS("font-family", lang === "zh" ? /^"Noto Serif TC"/ : /^Georgia/);
    await expect(page.locator(".portfolio-intro")).toHaveCSS("font-family", /Geist Variable/);
    await about.locator("summary").press("Enter");
    await expect(about.locator(".about-copy")).toBeVisible();
    await expect(about.locator("summary")).toBeFocused();
    await expect(about.locator("summary")).toHaveCSS("outline-color", "rgb(128, 82, 38)");
    // Measure rendered text on the paper, excluding the credit over the photo.
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => document.fonts.ready);
      const issues = await about.evaluate(root => {
        const ctx = document.createElement("canvas").getContext("2d");
        const luminance = color => {
          ctx.fillStyle = color;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, channel => {
            const n = channel / 255;
            return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
          });
          return r * 0.2126 + g * 0.7152 + b * 0.0722;
        };
        const paper = luminance(getComputedStyle(root).backgroundColor);
        return [...root.querySelectorAll("h2, p, a, summary, span")].filter(el => {
          if (!el.offsetWidth || el.closest("figure")) return false;
          if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return false;
          const ink = luminance(getComputedStyle(el).color);
          return (paper + 0.05) / (ink + 0.05) < 4.5;
        }).map(el => el.innerText.slice(0, 50));
      });
      expect(issues).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    expect([...fonts].filter(path => !path.includes("geist-latin"))).toEqual([]);
  });
}
