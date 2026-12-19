import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const evidence = "docs/qa/ai-lab-home-entry";
const samples = [
  { lang: "zh", width: 390, height: 844, name: "mobile-zh" },
  { lang: "en", width: 390, height: 844, name: "mobile-en" },
  { lang: "zh", width: 1440, height: 1000, name: "desktop-zh" },
  { lang: "en", width: 1440, height: 1000, name: "desktop-en" },
];

for (const sample of samples) {
  test(`AI Lab is a vivid, full-size homepage feature (${sample.name})`, async ({ page }) => {
    await page.setViewportSize({ width: sample.width, height: sample.height });
    await page.goto(`/?lang=${sample.lang}#ai-lab`, { waitUntil: "networkidle" });
    const section = page.locator("#ai-lab");
    await section.evaluate((element) => {
      const headerHeight = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
      window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top - headerHeight - 12 });
    });
    const lang = sample.lang;
    const title = lang === "zh" ? "這份資料，可以交給 AI 嗎？" : "Can I share this with AI?";
    await expect(section.getByRole("heading", { level: 2 })).toHaveText(title);
    const actions = section.locator("[data-lab-actions] a");
    await expect(actions).toHaveCount(2);
    await expect(actions.first()).toHaveAttribute("href", "/ai-lab/?lang=" + lang + "#c18");
    await expect(actions.last()).toHaveAttribute("href", "/ai-lab/orchestration/?lang=" + lang + "#orch-qa-title");
    await expect(section.locator('a[href^="/gallery/"], a[href^="/music-lounge/"]')).toHaveCount(0);
    const art = section.locator("figure img");
    await expect.poll(() => art.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const artBounds = await art.boundingBox();
    expect(artBounds.width).toBeGreaterThan(sample.width === 390 ? 300 : 500);
    await mkdir(evidence, { recursive: true });
    await section.screenshot({ path: `${evidence}/${sample.name}.png` });
    await actions.first().click();
    await expect(page).toHaveURL(/#c18$/);
    await page.locator("#datadesk-item-quote").check();
    await page.locator("#datadesk-place-personal").check();
    await expect(page.locator("#datadesk-result")).toHaveAttribute("data-state", "no");

    await page.goto("/ai-lab/?lang=" + lang);
    await expect(page.locator("#lab-action-try")).toBeInViewport();
    await expect(page.locator("#lab-action-proof")).toBeInViewport();
    await expect(page.locator("#lab-resources")).not.toHaveAttribute("open", "");
    await expect(page.locator("#lab-origin-details")).not.toHaveAttribute("open", "");
    await expect(page.locator("#lab-action-try")).toHaveAttribute("href", "#c18");
    const switched = lang === "zh" ? "en" : "zh";
    await page.locator("#lang-group [data-lang=" + switched + "]").click();
    await expect(page.locator("#lab-action-proof")).toHaveAttribute("href", "/ai-lab/orchestration/?lang=" + switched + "#orch-qa-title");
    await page.locator("#lab-action-proof").click();
    await expect(page).toHaveURL(/#orch-qa-title$/);
    await expect(page.locator("#orch-qa-title")).toBeInViewport();
  });
}
