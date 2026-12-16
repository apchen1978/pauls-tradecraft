import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const QA = process.env.ROOMVERSE_QA_DIR || null;

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`entry poster has no size advisory in Chinese or English at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/prototype/roomverse-3d/?lang=zh");

    const poster = page.locator("#poster");
    const enter = page.locator("#enter");
    await expect(poster).toBeVisible();
    await expect(enter).toBeVisible();
    await expect(enter).toHaveText("進來客廳坐坐");
    await expect(page.locator("#size")).toHaveCount(0);
    await expect(poster).not.toContainText(/1\.3\s*MB|建議用電腦|computer or tablet/i);
    const zhBox = await enter.boundingBox();
    expect(zhBox).not.toBeNull();

    if (QA) {
      await mkdir(QA, { recursive: true });
      await poster.screenshot({ path: `${QA}/entry-size-copy-${width}-zh.png` });
    }

    await page.locator("#lang").click();
    await expect(enter).toHaveText("Come sit in the living room");
    await expect(page.locator("#size")).toHaveCount(0);
    await expect(poster).not.toContainText(/1\.3\s*MB|建議用電腦|computer or tablet/i);
    const enBox = await enter.boundingBox();
    expect(enBox).not.toBeNull();
    expect(Math.abs((zhBox.x + zhBox.width / 2) - (enBox.x + enBox.width / 2))).toBeLessThanOrEqual(1);

    if (QA) await poster.screenshot({ path: `${QA}/entry-size-copy-${width}-en.png` });
  });
}

test("Taipei cover opens its painting and preserves language", async ({ page }) => {
  for (const [lang, width] of [["zh", 390], ["en", 1440]]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/prototype/roomverse-3d/?lang=" + lang);
    const sign = page.locator(".house-sign");
    await expect(sign).toBeVisible();
    await expect(sign).toHaveJSProperty("complete", true);
    expect(await sign.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    const plaque = await sign.boundingBox();
    const poster = await page.locator("#poster").boundingBox();
    // Landmarks measured in the wide and portrait poster artwork, relative to image width.
    const [center, molding, frame] = width > 768 ? [.719, .017, .058] : [.80, .11, .282];
    expect(Math.abs(plaque.x + plaque.width / 2 - (poster.x + center * poster.width))).toBeLessThan(1);
    expect(plaque.x + plaque.width).toBeLessThan(poster.x + poster.width);
    // The transparent top and bottom margins each occupy 13% of the sign texture.
    const inset = plaque.height * .13;
    expect(plaque.y + inset).toBeGreaterThan(poster.y + molding * poster.width);
    expect(plaque.y + plaque.height - inset).toBeLessThan(poster.y + frame * poster.width);
    await page.locator("#roomPainting").click();
    await expect(page).toHaveURL(new RegExp("gallery/\\?lang=" + lang + "#room01-taipei-xiangshan$"));
    await expect(page.locator("#viewer")).toBeVisible();
    await expect(page.locator("#viewer-title")).toHaveText(lang === "en" ? "Taipei from Xiangshan" : "象山・台北夜色");
    await page.keyboard.press("Escape");
    await expect(page.locator("#viewer")).toBeHidden();
    await expect.poll(() => new URL(page.url()).hash).toBe("");
  }
});
