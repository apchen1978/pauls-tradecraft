import { expect, test } from "@playwright/test";

// The paintings and music sit right under the four rooms, large, so a visitor sees rooms, pictures and music together.
for (const [width, height, lang] of [[390, 844, "zh"], [1440, 1000, "zh"], [390, 844, "en"], [1440, 1000, "en"]]) {
  test(`${lang} ${width}: paintings and music collection sits under the rooms`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(`/?lang=${lang}#showcase`);
    await page.locator("#showcase details:has(article) > summary").click();
    const rooms = page.locator("#showcase article").first();
    const collection = page.locator("#showcase-collection");
    await expect(collection).toBeAttached();
    await expect(collection).toBeHidden();
    // Once expanded, mediaFailsafe may promote visible images to eager loading.
    for (const attr of await collection.locator("img").evaluateAll((list) => list.map((i) => i.getAttribute("loading")))) expect(attr).toBe("lazy");
    await page.locator("#showcase details:has(#showcase-collection) > summary").click();
    await expect(collection).toBeVisible();
    // Directly after the ROOMVERSE card, before the next work.
    const order = await page.evaluate(() => {
      const a = document.querySelector("#showcase article").getBoundingClientRect().bottom;
      const c = document.querySelector("#showcase-collection").getBoundingClientRect();
      const next = document.querySelectorAll("#showcase article")[1].getBoundingClientRect().top;
      return { gap: document.querySelector("#showcase-collection").closest("details").getBoundingClientRect().top - a, nextAfter: next >= c.bottom };
    });
    expect(order.gap).toBeGreaterThan(0);
    expect(order.gap).toBeLessThan(60);
    expect(order.nextAfter).toBe(true);
    await expect(rooms.locator("img")).toHaveCount(4);

    // The Arts zone label heads the block, with the same name as the hero button, and carries both counts
    const zone = collection.getByRole("link", { name: lang === "zh" ? "AI 藝文特區" : "AI Arts" });
    await expect(zone).toHaveAttribute("href", `/gallery/?lang=${lang}`);
    await expect(collection.getByText(lang === "zh" ? "四十多幅畫 · 十三首曲子" : "40+ paintings · 13 tracks", { exact: true })).toBeVisible();
    await expect(page.locator(`section a.btn-arts-tech`).first()).toHaveText(lang === "zh" ? "AI 藝文特區" : "AI Arts"); // the hero button
    await expect(collection.getByRole("link", { name: lang === "zh" ? "走進畫廊" : "Enter the Gallery" })).toHaveAttribute("href", `/gallery/?lang=${lang}`);
    await expect(collection.getByRole("link", { name: lang === "zh" ? "走進 Music Lounge" : "Enter the Music Lounge" })).toHaveAttribute("href", `/music-lounge/?lang=${lang}`);

    await collection.scrollIntoViewIfNeeded();
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
    await collection.scrollIntoViewIfNeeded();
    const imgs = collection.locator("#showcase-gallery img, #showcase-music img");
    await expect(imgs).toHaveCount(10);
    await expect.poll(() => imgs.evaluateAll((list) => list.every((i) => i.complete && i.naturalWidth > 0))).toBe(true);
    // Generous: every picture is big enough to read, none is a thumbnail strip.
    const sizes = await imgs.evaluateAll((list) => list.map((i) => i.getBoundingClientRect().width));
    for (const w of sizes) expect(w).toBeGreaterThan(width === 390 ? 140 : 250);
    const film = collection.locator("#showcase-short-film");
    const heading = lang === "zh" ? "《末班車之後》" : "After the Last Train";
    await expect(film.getByRole("heading", { name: heading })).toBeVisible();
    await expect(film.getByText(lang === "zh" ? "光影短章 · 40 秒" : "Light & Sound Shorts · 40 seconds")).toBeVisible();
    await expect(film.getByRole("link", { name: lang === "zh" ? "在 YouTube 觀看" : "Watch on YouTube" })).toHaveAttribute("href", "https://youtu.be/9PEkYWZSeqM");
    await expect(film.locator("img")).toHaveAttribute("src", "/images/after-the-last-train-snowfall-mobile.webp");
    await expect.poll(() => film.locator("img").evaluate((img) => img.complete && img.naturalWidth === 800)).toBe(true);
    expect(await film.evaluate((node) => document.querySelector("#showcase-music").getBoundingClientRect().bottom <= node.getBoundingClientRect().top)).toBe(true);
    const firstTrain = collection.locator("#showcase-first-train-film");
    await firstTrain.scrollIntoViewIfNeeded();
    await expect(firstTrain.getByRole("heading", { name: lang === "zh" ? "《雨霽首班車》" : "First Train After Rain", exact: true })).toBeVisible();
    await expect(firstTrain.getByRole("link")).toHaveAttribute("href", "https://youtu.be/w7soOlkdTFI");
    await expect(firstTrain.locator("img")).toHaveAttribute("src", "/images/first-train-after-rain-mobile.webp");
    await expect.poll(() => firstTrain.locator("img").evaluate((img) => img.complete && img.naturalWidth === 800)).toBe(true);
    expect(await firstTrain.evaluate((node) => {
      const title = node.getAttribute("aria-labelledby");
      return node.previousElementSibling.id === "showcase-short-film" &&
        [...document.querySelectorAll("[id]")].filter((el) => el.id === title).length === 1;
    })).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
