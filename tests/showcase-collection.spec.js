import { expect, test } from "@playwright/test";

// The paintings and music sit right under the rooms, large, so a visitor sees rooms, pictures and music together.
for (const [width, height, lang] of [[390, 844, "zh"], [1440, 1000, "zh"], [390, 844, "en"], [1440, 1000, "en"]]) {
  test(`${lang} ${width}: paintings and music collection sits under the rooms`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(`/?lang=${lang}#showcase`);
    await page.locator("#showcase details:has(article) > summary").click();
    const rooms = page.locator("#showcase article").first();
    const collection = page.locator("#showcase-collection");
    await expect(collection).toBeAttached();
    // The collection now opens by default; it can still be collapsed.
    await expect(collection).toBeVisible();
    await page.locator("#showcase details:has(#showcase-collection) > summary").click();
    await expect(collection).toBeHidden();
    await page.locator("#showcase details:has(#showcase-collection) > summary").click();
    await expect(collection).toBeVisible();
    // Directly after the ROOMVERSE card, before the next work.
    const order = await page.evaluate(() => {
      const a = document.querySelector("#showcase-short-film").getBoundingClientRect().bottom;
      const c = document.querySelector("#showcase-collection").getBoundingClientRect();
      const next = document.querySelector("#showcase details:has(article)").getBoundingClientRect().top;
      return { gap: document.querySelector("#showcase-collection").closest("details").getBoundingClientRect().top - a, nextAfter: next >= c.bottom };
    });
    expect(order.gap).toBeGreaterThan(0);
    expect(order.gap).toBeLessThan(60);
    expect(order.nextAfter).toBe(true);
    await expect(rooms.locator("img")).toHaveCount(5);

    // The Arts zone label heads the block, with the same name as the hero button, and carries both counts
    const zone = collection.getByRole("link", { name: lang === "zh" ? "AI 藝文特區" : "AI Arts" });
    await expect(zone).toHaveAttribute("href", `/gallery/?lang=${lang}`);
    await expect(collection.getByText(lang === "zh" ? "322 幅畫 · 24 首曲子，另有 3 個版本" : "322 paintings · 24 tracks plus 3 alternate versions", { exact: true })).toBeVisible();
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
    await page.locator("#showcase details:has(#showcase-collection) > summary").click();
    const film = page.locator("#showcase-short-film");
    await expect(film).toBeVisible();
    await expect(film.getByRole("heading", { name: lang === "zh" ? "光影短章" : "Light & Sound Shorts" })).toBeVisible();
    const entries = [
      ["leave-the-light-on", "《那盞燈還亮著》", "Leave the Light On", 82.5, "YAJyhePzBUk", null, "leave-the-light-on-directors-cut-v4.webp"],
      ["the-tabernacle", "《會幕：神與摩西相會之處》", "The Tabernacle · Where God Met with Moses", 90, "T15x5lyQTQI", null, "the-tabernacle-mobile.webp"],
      ["first-train-after-rain", "《雨霽首班車》", "First Train After Rain", 61, "4dkKkDzPqUQ", "BV18zUuz7Eb7", "first-train-after-rain-mobile.webp"],
      ["violet-ferry", "《紫光渡輪》", "Violet Ferry", 15, "nRkOG8jQypA", null, "/prototype/roomverse-3d/kitchen/art/violet-ferry-end-v1.webp"],
      ["before-city-wakes", "《城市醒來之前》", "Before the City Wakes", 60, "hyW98fGWmpQ", null, "before-the-city-wakes-mobile.webp"],
    ];
    await expect(film.getByRole("listitem")).toHaveCount(entries.length);
    await expect(film.locator("#after-the-last-train, #one-beat-behind")).toHaveCount(0);
    await expect(film.getByRole("listitem").first()).toHaveAttribute("id", "leave-the-light-on");
    for (const [id, zh, en, seconds, youtube, bilibili, image] of entries) {
      const card = film.locator(`#${id}`);
      await expect(card.getByRole("heading", { name: lang === "zh" ? zh : en })).toBeVisible();
      await expect(card.getByText(id === "leave-the-light-on" ? (lang === "zh" ? `導演剪輯版 · ${seconds} 秒` : `Director’s Cut · ${seconds} seconds`) : (lang === "zh" ? `光影短章 · ${seconds} 秒` : `Light & Sound Shorts · ${seconds} seconds`))).toBeVisible();
      await expect(card.getByRole("link", { name: lang === "zh" ? "在 YouTube 觀看" : "Watch on YouTube" })).toHaveAttribute("href", id === "leave-the-light-on" ? `https://www.youtube.com/watch?v=${youtube}` : `https://youtu.be/${youtube}`);
      if (bilibili) await expect(card.getByRole("link", { name: lang === "zh" ? "在 B 站觀看" : "Watch on Bilibili" })).toHaveAttribute("href", `https://www.bilibili.com/video/${bilibili}/`);
      await expect(card.locator("img")).toHaveAttribute("src", image.startsWith("/") ? image : `/images/${image}`);
      await expect.poll(() => card.locator("img").evaluate((img, expectedWidth) => img.complete && img.naturalWidth === expectedWidth, id === "violet-ferry" ? 768 : 800)).toBe(true);
    }
    await expect(film.locator("#before-city-wakes")).toContainText(lang === "zh" ? "赫爾辛基的藍色時光" : "Helsinki Blue Hour");
    if (width === 1440) {
      const rects = await film.getByRole("listitem").evaluateAll(items => items.map(item => {
        const r = item.getBoundingClientRect(); return {x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width)};
      }));
      expect(rects[0].y).toBe(rects[1].y);
      expect(rects[2].y).toBe(rects[3].y);
      expect(rects[2].y).toBeGreaterThan(rects[0].y);
      expect(rects[0].x).toBe(rects[2].x);
      expect(rects[1].x).toBe(rects[3].x);
      expect(rects[0].x).toBeLessThan(rects[1].x);
    } else {
      await film.locator("#before-city-wakes").scrollIntoViewIfNeeded();
      await expect(film.locator("#before-city-wakes")).toBeInViewport();
      await expect(film.locator("#before-city-wakes a")).toHaveAttribute("href", "https://youtu.be/hyW98fGWmpQ");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

for (const lang of ["zh", "en"]) {
  test(`gallery ${lang}: mobile short-film link reveals the newest card without expanding the collection`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/gallery/?lang=${lang}#shanghai-slowly`);
    const link = page.locator("#shorts-link");
    await expect(link).toHaveAttribute("href", `/?lang=${lang}#showcase-short-film`);
    await link.click();
    const section = page.locator("#showcase-short-film");
    const card = section.getByRole("listitem").first();
    await expect(card).toHaveAttribute("id", "leave-the-light-on");
    await expect(card).toBeInViewport();
    await expect(card.getByRole("paragraph").last()).not.toBeEmpty();
    await expect(card.locator("a")).toHaveAttribute("href", "https://www.youtube.com/watch?v=YAJyhePzBUk");
    await expect.poll(() => card.locator("img").evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    // The gallery route keeps the visitor on the featured film even though the collection is open.
    await expect(page.locator("#showcase-collection")).toBeVisible();
  });
}
