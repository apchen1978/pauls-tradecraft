import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { expect, test } from "@playwright/test";

// prototype/garage-rfq-workflow-001/ is copied into dist by the deploy workflow, so serve the repository folder directly.
const ROOT = resolve(".");
let server, base;
test.beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url || "/", "http://localhost");
    let path = decodeURIComponent(url.pathname); if (path.endsWith("/")) path += "index.html";
    const file = resolve(ROOT, `.${path}`);
    if (!file.startsWith(ROOT) || !existsSync(file) || statSync(file).isDirectory()) { res.statusCode = 404; res.end("not found"); return; }
    res.setHeader("Content-Type", extname(file) === ".html" ? "text/html; charset=utf-8" : "application/octet-stream"); res.end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}/prototype/garage-rfq-workflow-001/`;
});
test.afterAll(() => server.close());

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`RFQ walkthrough ${lang} ${width}px: the summary explains the re-review without any click, and the walkthrough still works`, async ({ page }) => {
      const problems = [];
      page.on("pageerror", (error) => problems.push(error.message));
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`${base}?lang=${lang}`);
      await page.waitForTimeout(900);
      // opening the page must not scroll past the summary
      expect(await page.evaluate(() => window.scrollY)).toBeLessThan(5);
      const glance = page.locator("#glance");
      await expect(glance).toBeVisible();
      await expect(page.locator("#glance-v1")).toContainText("V1");
      await expect(page.locator("#glance-v2")).toContainText("Rev B");
      await expect(page.locator("#glance-v2")).toContainText(lang === "en" ? "90-day open account" : "90-day OA");
      await expect(page.locator("#glance-who li")).toHaveCount(3);
      await expect(page.locator("#glance-cannot li")).toHaveCount(5);
      await expect(page.locator("#glance-stale")).toContainText(lang === "en" ? "Rev A cannot simply be taken to cover Rev B" : "不能直接視為涵蓋 Rev B");
      await expect(page.locator("#glance-stale")).toContainText("30/70");
      await expect(page.locator("#glance-can-t")).toHaveText(lang === "en" ? "Can start now" : "可先做");
      const canStart = await page.locator("#glance-can").innerText();
      expect(canStart).toContain(lang === "en" ? "samples and how they will be judged" : "試樣與驗收方式");
      expect(canStart).not.toMatch(lang === "en" ? /price|margin|payment terms|capacity|delivery/i : /價格|毛利|帳期|產能|交期/);
      const cannot = await page.locator("#glance-cannot").innerText();
      for (const term of lang === "en" ? ["Price", "Margin", "Payment terms", "Capacity", "Delivery"] : ["價格", "毛利", "帳期", "產能", "交期"]) expect(cannot).toContain(term);
      await expect(page.locator("#glance-cannot-note")).toHaveText(lang === "en" ? "A passed sample is not agreement on price or production delivery." : "樣品通過也不等於同意價格或量產交期。");
      await expect(page.locator("#glance-review")).toContainText(lang === "en" ? "not released automatically" : "不是自動放行");
      await expect(page.locator("#glance-ai")).toContainText(lang === "en" ? "engineering's confirmation" : "不代替工程確認");
      await expect(page.locator("#glance-who")).toContainText(lang === "en" ? "buyer’s finance confirms, a person decides if it is acceptable" : "買方財務確認，由人決定能不能接受");
      expect(await glance.innerText()).not.toMatch(/ROI|老闆|前職|中間層|A2A|延米|email|ChatGPT|Claude|Gemini|Grok|Copilot|DeepSeek/i);
      expect(await glance.innerText()).not.toMatch(lang === "en" ? /sample (has )?(passed|approved|confirmed)/i : /樣品(已通過|已確認|已核准)/);
      await expect(page.locator("#glance-hand li")).toHaveCount(3);
      await expect(glance).toContainText(lang === "en" ? "not validated" : "成效未驗證");
      await expect(glance).toContainText(lang === "en" ? "This is not the only outcome" : "這不是唯一結果");
      // the original walkthrough is untouched: seven steps, the first panel visible, D1 still reachable
      await expect(page.locator("[data-tab]")).toHaveCount(7);
      await expect(page.locator("[data-panel]").first()).toBeVisible();
      expect(await page.evaluate(() => document.body.innerText.includes("D1"))).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    });
  }
}
