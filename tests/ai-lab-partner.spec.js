import { expect, test } from "@playwright/test";
import { NAV_CHAPTERS, TEXT } from "../public/ai-lab/content.js";
import { PARTNER } from "../public/ai-lab/partner.js";

test("partner data: five steps, three tasks, six gates, three downloads, zh and en in step", () => {
  for (const lang of ["zh", "en"]) {
    const x = PARTNER[lang];
    expect(x.steps).toHaveLength(5);
    expect(x.tasks).toHaveLength(3);
    expect(x.gates).toHaveLength(6);
    expect(x.downloads).toHaveLength(3);
    for (const t of x.tasks) expect(t.pass.length, t.id).toBe(3);
    for (const g of x.gates) expect(g.href).toMatch(/^#c\d+$/);
    for (const d of x.downloads) expect(x.texts[d.id].length, d.id).toBeGreaterThan(200);
  }
  expect(NAV_CHAPTERS.map((c) => c.id).slice(-3)).toEqual(["c24", "c25", "latest"]);
  expect(TEXT.zh.rail).toHaveLength(NAV_CHAPTERS.length);
  expect(TEXT.en.rail).toHaveLength(NAV_CHAPTERS.length);
});

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Chapter 25 partner: ${lang} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/ai-lab/?lang=${lang}`);
      const x = PARTNER[lang];
      await expect(page.locator("#c25-title")).toHaveText(x.title);
      await expect(page.locator("#c25 .partner-step")).toHaveCount(5);
      await expect(page.locator("#partner-gates li")).toHaveCount(6);
      await expect(page.locator("#partner-take .partner-dlbtn")).toHaveCount(3);
      const order = await page.evaluate(() => { const ids = [...document.querySelectorAll("main > section")].map((s) => s.id); return [ids.indexOf("c24"), ids.indexOf("c25"), ids.indexOf("latest")]; });
      expect(order[0]).toBeGreaterThan(-1);
      expect(order[1]).toBeGreaterThan(order[0]);
      expect(order[2]).toBeGreaterThan(order[1]);
      await page.locator("#c25").scrollIntoViewIfNeeded();
      await expect(page.locator("#partner-file-text")).toContainText(lang === "zh" ? "晨光旅行用品" : "Dawn Travel Goods");
      await page.locator("#partner-file .partner-tab").nth(1).click();
      await expect(page.locator("#partner-file-text")).toContainText("AGENTS.md");
      await expect(page.locator(".partner-issues li")).toHaveCount(4);
      await page.locator("#partner-tasks .partner-opt").nth(2).locator("input").check();
      await expect(page.locator("#partner-tasks .partner-pass li")).toHaveCount(3);
      await expect(page.locator("#partner-tasks .partner-ask-line")).toHaveText(x.tasks[2].ask);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test("partner: the download buttons hand over editable files", async ({ page }) => {
  await page.goto("/ai-lab/?lang=zh");
  await page.locator("#partner-take").scrollIntoViewIfNeeded();
  for (const id of ["blank", "agents", "example"]) {
    const [dl] = await Promise.all([page.waitForEvent("download"), page.locator(`#partner-take [data-file="${id}"]`).click()]);
    expect(dl.suggestedFilename()).toMatch(/\.md$/);
    const path = await dl.path();
    const text = (await import("node:fs")).readFileSync(path, "utf8");
    expect(text.length).toBeGreaterThan(200);
    expect(text).toMatch(/^﻿?#/);
  }
});

test("partner: the link to TradeRadar keeps the language", async ({ page }) => {
  await page.goto("/ai-lab/?lang=en");
  await expect(page.locator("#partner-take .partner-radar a")).toHaveAttribute("href", "/prototype/trade-radar/?lang=en&case=day");
  await page.evaluate(() => { document.documentElement.lang = "zh-Hant"; });
  await expect(page.locator("#c25-title")).toHaveText(PARTNER.zh.title);
});

test("partner: the stable anchor #company-context-kit lands on the chapter, in both languages", async ({ page }) => {
  for (const lang of ["zh", "en"]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/ai-lab/?lang=${lang}#company-context-kit`);
    await page.waitForTimeout(1200);
    const top = await page.evaluate(() => document.getElementById("c25-title").getBoundingClientRect().top);
    expect(top, `${lang} title near top`).toBeGreaterThan(0);
    expect(top, `${lang} title in view`).toBeLessThan(500);
  }
});

test("partner: folder tree, case block and one-line deep links into TradeRadar", async ({ page }) => {
  await page.goto("/ai-lab/?lang=zh");
  await expect(page.locator(".partner-treepre")).toContainText("AGENTS.md");
  await expect(page.locator("#partner-case a")).toHaveAttribute("href", "/prototype/trade-radar/?lang=zh&case=day");
  const expected = { c5: "day", c14: "day", c16: "coach", c22: "sample" };
  for (const [id, kase] of Object.entries(expected)) {
    await expect(page.locator(`#${id} > .partner-xlink a`)).toHaveAttribute("href", `/prototype/trade-radar/?lang=zh&case=${kase}`);
  }
  await page.evaluate(() => { document.documentElement.lang = "en"; });
  for (const [id, kase] of Object.entries(expected)) {
    await expect(page.locator(`#${id} > .partner-xlink a`)).toHaveAttribute("href", `/prototype/trade-radar/?lang=en&case=${kase}`);
    await expect(page.locator(`#${id} > .partner-xlink`)).toHaveCount(1);
  }
  await expect(page.locator("#partner-case a")).toHaveAttribute("href", "/prototype/trade-radar/?lang=en&case=day");
});
