import { test, expect } from "@playwright/test";

const codes = ["url_unreachable", "claim_not_on_page", "page_contradicts", "overstated", "wrong_entity", "inference_as_fact", "personal_data", "invented_in_letter"];
const samples = [
  { lang: "zh", width: 390, height: 844 }, { lang: "en", width: 390, height: 844 },
  { lang: "zh", width: 1440, height: 900 }, { lang: "en", width: 1440, height: 900 },
];

for (const { lang, width, height } of samples) {
  test(`AI Orchestrator content and entry points ${lang} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => { if (response.status() === 404) errors.push(`404: ${response.url()}`); });
    await page.goto(`/ai-lab/ai-orchestrator/?lang=${lang}`, { waitUntil: "networkidle" });
    await expect(page.locator("#brand-link")).toBeVisible();
    const dek = page.locator(".orchestrator-dek");
    await expect(dek).toContainText(lang === "zh" ? "我設定各 AI 的分工" : "I assign each AI its part");
    expect((await dek.boundingBox()).y + (await dek.boundingBox()).height).toBeLessThan(height);
    await expect(page.locator("#decisions .orchestrator-card")).toHaveCount(3);
    await expect(page.locator("#roles .orchestrator-panel")).toHaveCount(2);
    for (const code of codes) await expect(page.locator("#cross-check")).toContainText(code);
    await expect(page.locator("#boundary")).toContainText(lang === "zh" ? "範例資料" : "example data");
    const publicCopy = await page.locator("main").innerText();
    expect(publicCopy).not.toMatch(/ROI|老闆|前職|中間層|A2A|延米|email|企業導入|提升\s*\d+%/i);
    expect(await page.locator("#decisions").innerText()).not.toMatch(/Claude Code|Codex|Antigravity/);
    for (const a of await page.locator("#main a").all()) {
      const href = await a.getAttribute("href");
      expect(href).toContain(`?lang=${lang}`);
      const path = new URL(href, "http://127.0.0.1:4173").pathname;
      const response = await page.request.get(path);
      expect(response.status(), path).toBe(200);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);

    const switched = lang === "zh" ? "en" : "zh";
    await page.evaluate(() => { window.__languageSwitchMarker = true; });
    await page.locator(`[data-language-link="${switched}"]`).click();
    expect(await page.evaluate(() => window.__languageSwitchMarker)).toBe(true);
    await expect(page).toHaveURL(new RegExp(`\\?lang=${switched}`));
    await expect(page.locator(".orchestrator-dek")).toContainText(switched === "zh" ? "我設定各 AI 的分工" : "I assign each AI its part");
    await expect(page.locator("#main a").first()).toHaveAttribute("href", new RegExp(`\\?lang=${switched}$`));

    await page.goto(`/ai-lab/?lang=${lang}`, { waitUntil: "networkidle" });
    const banner = page.locator(".orchestrator-entry");
    await expect(banner).toBeVisible();
    await expect(banner.locator("a")).toHaveAttribute("href", `/ai-lab/ai-orchestrator/?lang=${lang}`);
    if (width === 1440) expect((await banner.boundingBox()).y).toBeLessThan(height);
    const chapter = page.locator("#c23");
    await expect(chapter.locator(`a[href="/ai-lab/ai-orchestrator/?lang=${lang}"]`)).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);

    await page.goto(`/?lang=${lang}`, { waitUntil: "networkidle" });
    await expect(page.locator(`#ai-lab a[href="/ai-lab/ai-orchestrator/?lang=${lang}"]`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
