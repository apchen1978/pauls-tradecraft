import { expect, test } from "@playwright/test";

// The Digital Garage keeps its hand-drawn "sticker wall" look inside the dark site: a warm paper band, hard ink borders with an offset shadow,
// cards tilted a few degrees, a highlighter band behind each card's one-line spark, and dark ink buttons. (Paul, 2026-12-03)
for (const width of [390, 1440]) {
  test(`the Garage keeps its hand-drawn sticker-wall look at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await page.goto("/?lang=zh");
    const garage = page.locator("#garage");
    await garage.scrollIntoViewIfNeeded();
    const look = await garage.evaluate((section) => {
      const card = section.querySelector("article");
      const spark = card.querySelector("p.font-semibold span");
      const button = card.querySelector("a.bg-ink");
      const cs = getComputedStyle(card);
      return {
        paper: getComputedStyle(section).backgroundColor,
        border: cs.borderTopWidth, shadow: cs.boxShadow, tilt: cs.rotate, // Tailwind 4 tilts with the rotate property
        highlighter: getComputedStyle(spark).backgroundImage,
        button: getComputedStyle(button).backgroundColor,
        title: getComputedStyle(card.querySelector("h3, h4")).color,
      };
    });
    expect(look.paper).toBe("rgb(246, 243, 237)");
    expect(parseFloat(look.border)).toBeGreaterThanOrEqual(2); // 2.5px in the style; Chrome rounds it to whole device pixels
    expect(look.shadow).toContain("5px 5px");
    expect(look.tilt).not.toBe("none");
    expect(look.highlighter).toContain("linear-gradient");
    expect(look.button).toBe("rgb(25, 58, 53)");
    expect(look.title).toBe("rgb(25, 58, 53)"); // dark ink text on paper, not the light text of the dark theme
    // the rest of the site stays dark
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe("rgb(246, 243, 237)");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}
