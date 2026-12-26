import { expect, test } from "@playwright/test";

// The Digital Garage keeps its hand-drawn "sticker wall" look inside the dark site: a warm paper band, hard ink borders with an offset shadow,
// cards tilted a few degrees, a highlighter band behind each card's one-line spark, and dark ink buttons. (Paul, 2026-12-03)
for (const width of [390, 1440]) {
  test(`the Garage keeps its hand-drawn sticker-wall look at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await page.goto("/?lang=zh#garage");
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
    if (width === 390) expect(look.tilt).toBe("none"); // the compact phone list is aligned
    else expect(look.tilt).not.toBe("none");
    expect(look.highlighter).toContain("linear-gradient");
    expect(look.button).toBe("rgb(25, 58, 53)");
    expect(look.title).toBe("rgb(25, 58, 53)"); // dark ink text on paper, not the light text of the dark theme
    // the rest of the site stays dark
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe("rgb(246, 243, 237)");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}

test("every Garage card, including the ones under the toggle, has its own hand-marker stroke (no two rows stamped alike)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/?lang=en#garage");
  await page.locator("#garage-more > summary").click();
  await expect(page.locator("#garage article")).toHaveCount(31);
  const pair = page.locator("#garage-branch-light-tech #more-featured-pair article");
  await expect(pair).toHaveCount(2);
  await expect(pair.nth(0).locator("#mg-spotlight")).toHaveAttribute("href", "/mg-mini-demo/?lang=en");
  await expect(pair.nth(1).getByRole("link")).toHaveAttribute("href", "https://apchen1978.github.io/ai-lyrics-generator-demo/?lang=en");
  for (const [i, src] of ["/images/mg-harbour-320.webp", "/images/creative-lyrics.webp?v=4"].entries()) {
    const image = pair.nth(i).locator("img");
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute("src", src);
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(img => img.decode());
  }
  const info = await page.evaluate(() => {
    const cards = [...document.querySelectorAll("#garage article:not(#more-featured-pair article)")];
    const strokes = cards.map((card) => { const s = card.querySelector("span.mark"); return s ? getComputedStyle(s).backgroundImage : ""; });
    const slants = new Set(strokes.map((image) => (image.match(/(\d+)deg/) || [])[1]).filter(Boolean));
    return { cards: cards.length, marked: strokes.filter(image => image.includes("linear-gradient")).length, distinct: new Set(strokes.filter(Boolean)).size, slants: slants.size, borders: cards.map((card) => parseFloat(getComputedStyle(card).borderTopWidth)) };
  });
  expect(info.cards).toBe(29);
  expect(info.marked).toBe(info.cards); // every card, wide card included
  expect(info.distinct).toBeGreaterThanOrEqual(5); // six marker styles in use
  expect(info.slants).toBeGreaterThanOrEqual(4); // and several different angles
  for (const border of info.borders) expect(border).toBeGreaterThanOrEqual(2);
});
