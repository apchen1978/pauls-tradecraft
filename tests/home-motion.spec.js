import { expect, test } from "@playwright/test";

// Paul 2026-12-14: animations that exist are shown, and the page gets quiet motion on phones and desktops.
for (const [name, width, height] of [["phone", 390, 844], ["desktop", 1440, 900]]) {
  test(`${name}: the market-signal animation is in the open path on Business tools and plays when it scrolls into view`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/?lang=zh&view=business");
    const figure = page.locator(".decision-flow").first();
    await expect(page.locator("details:has(.decision-flow)")).toHaveCount(0);
    await expect(figure).toHaveAttribute("data-started", "false");
    await figure.scrollIntoViewIfNeeded();
    await expect(figure).toHaveAttribute("data-started", "true", { timeout: 15000 });
    await expect(figure).toHaveAttribute("data-complete", "true", { timeout: 20000 });
    if (width < 768) {
      // phones show the animated stage rail without opening "展開說明"
      await expect(figure).toHaveAttribute("data-folded", "true");
      await expect(figure.locator(".decision-flow__stages")).toBeVisible();
    }
  });

  test(`${name}: first-screen motion runs (aurora, kicker gem, gold sheen, immersive glow)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/?lang=zh");
    const running = await page.evaluate(() => {
      const named = (sel, pseudo) => { const el = document.querySelector(sel); return el ? getComputedStyle(el, pseudo).animationName : "missing"; };
      return { aurora: named(".hero-aurora"), gem: named(".hero-gem"), immersive: named(".hero-zone-action--immersive"), headline: named("h1.headline-metallic"), gold: named(".btn-gold-tech", "::after") };
    });
    expect(running.aurora).toBe("aurora-drift");
    expect(running.gem).toBe("eyebrow-ring");
    expect(running.immersive).toBe("immersive-pulse");
    expect(running.headline).toBe("headline-sheen");
    if (running.gold !== "missing") expect(running.gold).toBe("gold-sheen");
  });

  test(`${name}: headings and cards below the first screen reveal on scroll, and nothing stays hidden`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/?lang=zh", { waitUntil: "networkidle" });
    await expect(page.locator("html.reveal-ready")).toHaveCount(1);
    await expect.poll(() => page.locator(".reveal-wait").count()).toBeGreaterThan(3);
    // nothing on the first screen is ever hidden
    const hiddenOnFirstScreen = await page.evaluate(() => [...document.querySelectorAll(".reveal-wait")].filter((el) => el.getBoundingClientRect().top < innerHeight).length);
    expect(hiddenOnFirstScreen).toBe(0);
    // scroll through: everything that waited is shown by the end
    for (let y = 0; y < 60000; y += Math.round(height * 0.7)) {
      const done = await page.evaluate((yy) => { window.scrollTo({ top: yy, behavior: "instant" }); return yy > document.documentElement.scrollHeight; }, y);
      await page.waitForTimeout(120);
      if (done) break;
    }
    await page.waitForTimeout(1500);
    const stillHidden = await page.evaluate(() => [...document.querySelectorAll(".reveal-wait")].filter((el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.bottom < 0; }).length);
    expect(stillHidden).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("reduced motion: no reveal hiding, the figure is simply finished, the sheen and glows stop", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("/?lang=zh", { waitUntil: "networkidle" });
  await expect(page.locator("html.reveal-ready")).toHaveCount(0);
  await expect(page.locator(".reveal-wait")).toHaveCount(0);
  const duration = await page.evaluate(() => getComputedStyle(document.querySelector(".hero-aurora")).animationDuration);
  expect(parseFloat(duration)).toBeLessThan(0.01);
  await page.goto("/?lang=zh&view=business", { waitUntil: "networkidle" });
  await expect(page.locator(".decision-flow").first()).toHaveAttribute("data-complete", "true");
  await context.close();
});
