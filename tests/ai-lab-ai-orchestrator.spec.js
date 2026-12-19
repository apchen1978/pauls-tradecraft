import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const codes = ["url_unreachable", "claim_not_on_page", "page_contradicts", "overstated", "wrong_entity", "inference_as_fact", "personal_data", "invented_in_letter"];
const trace = readFileSync(resolve("public/ai-lab/orchestration/trace.jsonl"), "utf8").trim().split("\n").map((line) => JSON.parse(line));
const dataChecks = trace.filter((row) => row.agent === "qa");
const letterChecks = trace.filter((row) => row.agent === "qa-letter");
const dataRejects = trace.filter((row) => row.agent === "qa" && row.result === "reject").map((row) => row.rejected);
const letterRejects = trace.filter((row) => row.agent === "qa-letter" && row.result === "reject").map((row) => row.rejected);
test("public run record has the exact rejected counts and later passes", () => {
  expect(dataRejects).toEqual([12, 7]);
  expect(letterRejects).toEqual([2]);
  expect(trace.some((row) => row.agent === "qa" && row.round === 3 && row.result === "pass")).toBe(true);
  expect(trace.some((row) => row.agent === "qa-letter" && row.round === 2 && row.result === "pass")).toBe(true);
});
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
    await expect(page.locator("#roles .orchestrator-panel").first().locator("strong")).toHaveText(["Paul", "Claude Code", "ChatGPT", "Codex", "Antigravity"]);
    await expect(page.locator(".orchestrator-flow li")).toHaveCount(3);
    await expect(page.locator(".orchestrator-example")).toContainText(lang === "zh" ? "領先供應商" : "leading supplier");
    const expectedRecord = lang === "zh"
      ? `一次真實執行：資料檢查退回兩輪（${dataRejects[0]} 筆、${dataRejects[1]} 筆）後才通過；寫信檢查退回一次（${letterRejects[0]} 處）後通過。`
      : `In one real run, the data check sent work back twice (${dataRejects[0]} items, then ${dataRejects[1]}) before passing; the letter check sent it back once (${letterRejects[0]} points) before passing.`;
    await expect(page.locator(".orchestrator-run-record")).toHaveText(expectedRecord);
    await expect(page.locator(".orchestrator-details")).not.toHaveAttribute("open", "");
    await expect(page.locator(".orchestrator-codes")).toBeHidden();
    expect(await page.locator("#cross-check").innerText()).not.toContain("inference_as_fact");
    await page.locator(".orchestrator-details summary").click();
    await expect(page.locator(".orchestrator-codes")).toBeVisible();
    for (const code of codes) await expect(page.locator(".orchestrator-codes")).toContainText(code);
    const expectedRounds = lang === "zh"
      ? [
          `資料檢查第 ${dataChecks[0].round} 輪：退回 ${dataChecks[0].rejected} 筆。`,
          `資料檢查第 ${dataChecks[1].round} 輪：退回 ${dataChecks[1].rejected} 筆；第 ${dataChecks[2].round} 輪通過。`,
          `寫信檢查第 ${letterChecks[0].round} 輪：退回 ${letterChecks[0].rejected} 處；第 ${letterChecks[1].round} 輪通過。`,
        ]
      : [
          `Data check, round ${dataChecks[0].round}: ${dataChecks[0].rejected} items sent back.`,
          `Data check, round ${dataChecks[1].round}: ${dataChecks[1].rejected} items sent back; round ${dataChecks[2].round} passed.`,
          `Letter check, round ${letterChecks[0].round}: ${letterChecks[0].rejected} points sent back; round ${letterChecks[1].round} passed.`,
        ];
    await expect(page.locator(".orchestrator-rounds li")).toHaveText(expectedRounds);
    expect(await page.locator("#cross-check").innerText()).not.toMatch(/準確率|省時|accuracy rate|time saved|\d+\s*%/i);
    await expect(page.locator("#task-card dl > div")).toHaveCount(5);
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
    await page.locator("#lab-resources > summary").click();
    const banner = page.locator(".orchestrator-entry");
    await expect(banner).toBeVisible();
    await expect(banner.locator("a")).toHaveAttribute("href", `/ai-lab/ai-orchestrator/?lang=${lang}`);
    if (width === 1440) expect((await banner.boundingBox()).y).toBeLessThan(height);
    const chapter = page.locator("#c23");
    await expect(chapter.locator(`a[href="/ai-lab/ai-orchestrator/?lang=${lang}"]`)).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);

    await page.goto(`/?lang=${lang}#ai-lab`, { waitUntil: "networkidle" });
    await expect(page.locator(`#ai-lab a[href="/ai-lab/ai-orchestrator/?lang=${lang}"]`)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}
