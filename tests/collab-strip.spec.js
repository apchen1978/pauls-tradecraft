import { expect, test } from "@playwright/test";

// Home collaboration strip: the gold frame starts on Paul and moves to whichever card the visitor taps (Paul 2026-12-08).
for (const width of [390, 1440]) {
  test(`collaboration strip ${width}px: tapping a card moves the gold frame to it`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?lang=zh#human-ai-model");
    const strip = page.locator("#human-ai-model");
    await strip.scrollIntoViewIfNeeded();
    const cards = strip.locator("ol button");
    await expect(cards).toHaveCount(7);
    const paul = cards.nth(0), cc = cards.nth(1), chatgpt = cards.nth(2), codex = cards.nth(4);
    await expect(paul).toHaveAttribute("aria-pressed", "true");
    await expect(paul).toHaveClass(/border-amber/);
    await cc.click();
    await expect(cc).toHaveAttribute("aria-pressed", "true");
    await expect(cc).toHaveClass(/border-amber/);
    await expect(paul).toHaveAttribute("aria-pressed", "false");
    await expect(paul).not.toHaveClass(/border-amber\/70/);
    await expect(cc).toContainText("核心發想夥伴");
    await expect(chatgpt).toContainText("ChatGPT");
    await expect(chatgpt).toContainText("核心發想夥伴");
    await chatgpt.click();
    await expect(chatgpt).toHaveAttribute("aria-pressed", "true");
    await expect(cc).toHaveAttribute("aria-pressed", "false");
    await expect(codex).toContainText("Codex");
    await codex.click();
    await expect(chatgpt).toHaveAttribute("aria-pressed", "false");
    await expect(codex).toHaveAttribute("aria-pressed", "true");
    await expect(cc).toHaveAttribute("aria-pressed", "false");
    // exactly one card is framed at a time, and nothing scrolls sideways
    await expect(strip.locator('ol button[aria-pressed="true"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("collaboration strip: the cards work from the keyboard", async ({ page }) => {
  await page.goto("/?lang=en#human-ai-model");
  const cards = page.locator("#human-ai-model ol button");
  await expect(cards.nth(2)).toContainText("Core brainstorming partner");
  await cards.nth(2).focus();
  await page.keyboard.press("Enter");
  await expect(cards.nth(2)).toHaveAttribute("aria-pressed", "true");
  await expect(cards.nth(0)).toHaveAttribute("aria-pressed", "false");
});
