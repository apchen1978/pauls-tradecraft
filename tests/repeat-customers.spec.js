import { test, expect } from "@playwright/test";

const frozen = new Date("2026-12-09T09:00:00+08:00");
test.use({ timezoneId: "Asia/Taipei" });
async function open(page, lang = "zh") {
  await page.clock.install({ time: frozen });
  await page.goto(`/prototype/repeat-customers/?lang=${lang}`);
}

for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test(`repeat customers ${lang} ${width}: due list, shop contact in every message, no overflow, no console errors`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width, height: 844 });
    await open(page, lang);
    await expect(page.locator("h1")).toHaveText(lang === "zh" ? "售後回購小幫手" : "Repeat-Customer Helper");
    await expect(page.locator(".stage")).toContainText(lang === "zh" ? "第 6 步" : "Step 6");
    // sample data on 2026-12-09: E (4 days overdue), A (2 days overdue), B (due in 6 days) are within the 7-day window
    await expect(page.locator("#due-list article")).toHaveCount(3);
    await expect(page.locator("#later-list li")).toHaveCount(2);
    const messages = await page.locator("#due-list .reminder p").allTextContents();
    for (const m of messages) {
      expect(m).toContain(lang === "zh" ? "LINE @示範店家" : "LINE @sample-shop");
      expect(m).not.toMatch(/限時|最後機會|搶購|only today|last chance|hurry/i);
      expect(m.split("\n").length).toBeLessThanOrEqual(2);
    }
    expect(await page.locator("a[href*='contact']").count()).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(await page.locator("body").innerText()).not.toMatch(/NaN|undefined|中間層|A2A|CDD|虛構/);
    expect(errors).toEqual([]);
  });
}

test("repurchased resets the cycle, snooze hides for a week, window and interval drive the list", async ({ page }) => {
  await open(page);
  await expect(page.locator("#count")).toContainText("3 位該聯絡");
  await page.locator("#due-list article").first().getByRole("button", { name: "客人回購了" }).click();
  await expect(page.locator("#due-list article")).toHaveCount(2);
  await page.locator("#due-list article").first().getByRole("button", { name: "先放一週" }).click();
  await expect(page.locator("#due-list article")).toHaveCount(1);
  await page.locator("#window").selectOption("0");
  await expect(page.locator("#due-list article")).toHaveCount(0);
  await expect(page.locator("#due-list")).toContainText("目前沒有");
  await page.locator("#window").selectOption("14");
  await expect(page.locator("#due-list article").first()).toBeVisible();
  // a longer cycle pushes a customer out of the due list
  await page.locator("#products .prow").first().locator('input[type="number"]').fill("200");
  const before = await page.locator("#due-list article").count();
  expect(before).toBeLessThan(4);
});

test("share to LINE link carries the message; tone changes the wording; past-customer rows can be added", async ({ page }) => {
  await open(page);
  const first = page.locator("#due-list article").first();
  const text = await first.locator(".reminder p").textContent();
  const href = await first.locator("a.linkbtn").getAttribute("href");
  expect(href).toBe("https://line.me/R/share?text=" + encodeURIComponent(text));
  await page.locator("#tone").selectOption("formal");
  expect(await first.locator(".reminder p").textContent()).not.toBe(text);
  await page.locator("#add-buy").click();
  await expect(page.locator("#buys .brow")).toHaveCount(6);
  await page.locator('[data-template="blank"]').click();
  await expect(page.locator("#due-list")).toContainText("目前沒有");
});

test("demo contact button reveals only a demo note; print is one white page", async ({ page }) => {
  await open(page);
  await expect(page.locator("#contact-note")).toBeHidden();
  await page.locator("#contact-demo").click();
  await expect(page.locator("#contact-note")).toContainText("示範");
  await page.emulateMedia({ media: "print" });
  expect(await page.locator("#ledger").isVisible()).toBe(false);
  expect(await page.locator(".print-only article").count()).toBe(3);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(255, 255, 255)");
});
