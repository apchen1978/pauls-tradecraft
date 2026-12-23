import { expect, test } from "@playwright/test";

// Paul 2026-12-17: the Jumpverse card in Light-tech toys now describes the game as it is — a precision rhythm
// platformer with six movement modes, 11 levels, a level editor and an original 128 BPM loop — instead of the old
// "跑酷平台冒險 / Parkour Platformer" copy. Both languages, on the same deep-linked fold, after the featured MG moved to the top.
// The card title is an <h4> in the light-tech row; the Chinese line-break helper adds zero-width spaces between
// words, so copy is compared after stripping those.

const plain = (s) => s.replace(/\u200b/g, "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

const CASES = [
  {
    lang: "zh",
    title: "Jumpverse · 精準節奏平台",
    spark: "讀訊號、抓節拍：六種移動模式，一路過關。",
    old: ["跑酷平台冒險", "抓準時機，一路跳過去"],
  },
  {
    lang: "en",
    title: "Jumpverse · Precision Rhythm Platformer",
    spark: "Read the signal: six movement modes, one original 128 BPM beat.",
    old: ["Parkour Platformer", "platform adventure where timing"],
  },
];

for (const c of CASES) {
  test(`Jumpverse card (${c.lang}) reads as the precision rhythm platformer`, async ({ page }) => {
    await page.goto(`/?lang=${c.lang}#garage-branch-light-tech`, { waitUntil: "networkidle" });
    const card = page.locator("#garage-branch-light-tech article").filter({ has: page.locator('a[href*="jumpverse.html"]') });
    await expect(card).toBeVisible();
    expect(plain(await card.locator("h4").innerText())).toBe(c.title);
    const text = plain(await card.innerText());
    expect(text).toContain(c.spark);
    for (const old of c.old) expect(text).not.toContain(old);
    expect(text).toContain("128 BPM");
    // the card still opens the game (the game keeps its own landing copy; only the portfolio card changed)
    const link = card.locator('a[href*="jumpverse.html"]');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute("href", /jumpverse\.html$/);
    await expect(link).toContainText(c.lang === "zh" ? "玩 Jumpverse" : "Play Jumpverse");
  });
}

test("Jumpverse card on a phone shows the new title and spark (the long note is desktop-only)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?lang=zh#garage-branch-light-tech", { waitUntil: "networkidle" });
  const card = page.locator("#garage-branch-light-tech article").filter({ has: page.locator('a[href*="jumpverse.html"]') });
  await expect(card.locator("h4")).toBeVisible();
  expect(plain(await card.locator("h4").innerText())).toBe("Jumpverse · 精準節奏平台");
  const text = plain(await card.innerText());
  expect(text).toContain("讀訊號、抓節拍：六種移動模式，一路過關。");
  expect(text).not.toContain("跑酷平台冒險");
});
