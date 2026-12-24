import { expect, test } from "@playwright/test";

const PAGE = "/prototype/automation-shapes/";
for (const [width, lang] of [[1440, "zh"], [500, "en"], [390, "zh"], [320, "zh"]]) {
  test(`one person, one deal: every step opens and gives a text to take away · ${width} ${lang}`, async ({ page, context, request }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${PAGE}?lang=${lang}`);
    const links = new Set();
    for (const track of ["trade", "local"]) {
      await page.locator(`[data-track=${track}]`).click();
      const n = await page.locator("[data-at]").count();
      for (let i = 0; i < n; i++) {
        await page.locator(`[data-at="${i}"]`).click();
        await expect(page.locator("#detail h2")).toContainText(`${i + 1}.`);
        links.add(await page.locator("#detail .show").evaluate((a) => a.href));
        if (lang === "en") expect((await page.locator("main").innerText()).replace("中文", "")).not.toMatch(/[㐀-鿿]/);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
    }
    for (const href of links) expect((await request.get(href)).ok(), href).toBe(true);
    await page.locator("[data-track=trade]").click();
    await page.locator('[data-at="2"]').click();
    await expect(page.locator(".law a")).toHaveCount(2);
    await page.locator("[data-tool=make]").click();
    await page.locator("#copy").click();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain("Make");
    expect(text).toContain(lang === "zh" ? "可以寄" : "my “send”");
    expect(errors).toEqual([]);
  });
}
test("the About section leads to it in the page language", async ({ page }) => {
  await page.goto("/?lang=zh");
  await expect(page.locator('#about a[href="/prototype/automation-shapes/?lang=zh"]')).toHaveCount(1, { timeout: 20000 });
});

for (const [width, lang] of [[1440, "zh"], [500, "en"], [320, "zh"]]) {
  test(`six shapes can be played with the visitor deciding · ${width} ${lang}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${PAGE}?lang=${lang}`);
    for (const id of ["clock", "relay", "gate", "desk", "dog", "loop"]) {
      await page.locator(`#tabs [data-shape=${id}]`).click();
      await page.locator("[data-start]").click();
      while (await page.locator("[data-pick]").count()) await page.locator("[data-pick]").first().click();
      await expect(page.locator(".over")).toHaveClass(/ok/);
      if (lang === "en") expect((await page.locator("main").innerText()).replace("中文", "")).not.toMatch(/[\u3400-\u9fff]/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await page.locator("#tabs [data-shape=dog]").click();
    await page.locator("[data-start]").click();
    await page.locator('[data-pick="1"]').click();
    await expect(page.locator(".over")).toHaveClass(/bad/);
    expect(errors).toEqual([]);
  });
}
test("with motion on, a scene moves by itself, stops for the visitor and can be skipped", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&shape=dog`);
  await page.locator("[data-start]").click();
  await expect(page.locator(".log li")).toHaveCount(2, { timeout: 5000 });
  await page.locator("[data-start]").click();
  await expect(page.locator("[data-pick]")).toHaveCount(3);
  await page.waitForTimeout(1500);
  await expect(page.locator("[data-pick]")).toHaveCount(3);
});

test("what we ran is shown with its limits, and the deal card points to it", async ({ page, request }) => {
  for (const [width, lang] of [[1440, "zh"], [390, "en"], [320, "zh"]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/prototype/trade-radar/deal/?lang=${lang}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator(".tried a").click();
    await expect(page).toHaveURL(new RegExp(`automation-shapes/\\?lang=${lang}#tried`));
    await expect(page.locator("#tried li")).toHaveCount(3);
    await expect(page.locator("#tried")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  for (const f of ["n8n-check", "n8n-approval-check"]) expect((await request.get(`/prototype/automation-shapes/${f}.json`)).ok()).toBe(true);
});

for (const [width, lang] of [[1440, "zh"], [1440, "en"], [390, "zh"], [390, "en"]]) {
  test(`polished proof and loop remain navigable · ${width} ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${PAGE}?lang=${lang}&shape=loop#tried`);
    await expect(page.locator("#tried")).toBeInViewport();
    await expect(page.locator(".proof-number")).toHaveText("7/7");
    await expect(page.locator(".proof-cases li")).toHaveCount(3);
    await expect(page.locator(".proof-lesson")).toContainText(lang === "zh" ? "還是漏了一封" : "one still slipped by");
    await expect(page.locator(".proof-limits")).toContainText(lang === "zh" ? "還沒有接真的信箱" : "Not yet connected to a real inbox");
    await page.locator('.section-links a[href="#tabs"]').click();
    await expect(page.locator("#tabs")).toBeInViewport();
    await expect(page.locator(".loop-return")).toBeVisible();
    await expect(page.locator(".scene-status")).toHaveText(lang === "zh" ? "準備開始" : "Ready to start");
    await page.locator("[data-start]").focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".scene-status")).toHaveText(lang === "zh" ? "等你決定" : "Your decision");
    await page.keyboard.press("Enter");
    await expect(page.locator(".scene-status")).toHaveText(lang === "zh" ? "示範結束" : "Scene complete");
    await page.locator(".proof-link").click();
    await expect(page.locator("#tried")).toBeInViewport();
    await expect(page).toHaveURL(/shape=loop#tried$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
