import { test, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const shots=join(tmpdir(),"quote-builder-2026-12-08");
for(const lang of ["zh","en"]) for(const width of [390,1440]){
  test(`quote builder ${lang} ${width}: templates, print, and layout`,async({page})=>{
    const errors=[];page.on("pageerror",e=>errors.push(e.message));
    await page.setViewportSize({width,height:844});
    await page.goto(`/prototype/quote-builder/?lang=${lang}`);
    await expect(page.locator("h1")).toHaveText(lang==="zh"?"小生意報價單產生器":"Small-Business Quote Builder");
    await expect(page.locator("#out-total")).toContainText("4,000");
    await page.locator('[data-template="flowers"]').click();
    await expect(page.locator("#out-total")).toContainText("7,050");
    await page.locator('[data-template="design"]').click();
    await expect(page.locator("#out-total")).toContainText("5,350");
    await expect(page.locator("#follow-today")).not.toBeEmpty();
    await expect(page.locator("#follow-later")).not.toBeEmpty();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBe(0);
    expect(errors).toEqual([]);
    mkdirSync(shots,{recursive:true});
    await page.screenshot({path:join(shots,`${lang}-${width}.png`),fullPage:true});
    await page.emulateMedia({media:"print"});
    await expect(page.locator(".editor")).toBeHidden();
    await expect(page.locator(".quote")).toBeVisible();
    await page.screenshot({path:join(shots,`${lang}-${width}-print.png`),fullPage:true});
  });
}
test("quote builder: arithmetic and invalid inputs stay bounded",async({page})=>{
  await page.goto("/prototype/quote-builder/?lang=zh");
  await page.locator("#discount-type").selectOption("fixed");
  await page.locator("#discount").fill("50");
  await page.locator("#tax").selectOption("5");
  await expect(page.locator("#out-total")).toHaveText("NT$4,148");
  await page.locator("#discount").fill("5000");
  await expect(page.locator("#out-total")).toHaveText("NT$0");
  await expect(page.locator("#warning")).toContainText("折扣已限制");
  await page.locator("#discount").fill("0");
  await page.locator('.row [data-field="qty"]').first().fill("");
  await expect(page.locator("#out-subtotal")).toHaveText("NT$2,800");
  await expect(page.locator("#warning")).toContainText("暫不計入");
  expect(await page.locator("body").innerText()).not.toMatch(/NaN|Infinity/);
  await page.locator("#currency").selectOption("US$");
  await expect(page.locator("#out-subtotal")).toHaveText("US$2,800");
  await page.locator('[data-template="blank"]').click();
  await expect(page.locator("#out-rows tr")).toHaveCount(0);
  await page.locator('[data-lang="en"]').click();
  await expect(page.locator("h1")).toHaveText("Small-Business Quote Builder");
  await expect(page).toHaveURL(/lang=en/);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator('[data-template="paint"]').click();
  await page.locator("#copy-quote").click();
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain("Quotation");
});

test("quote builder: decimals stay consistent, zero discount and tax rows are hidden everywhere", async ({ page }) => {
  await page.goto("/prototype/quote-builder/?lang=zh");
  await page.locator('[data-template="blank"]').click();
  const r = page.locator(".row").first();
  await r.locator('[data-field="name"]').fill("測試項目");
  await r.locator('[data-field="qty"]').fill("1.5");
  await r.locator('[data-field="price"]').fill("333.33");
  // 333.33 x 1.5 = 499.995 -> the line shows the same rounded amount that the total sums
  const line = await page.locator("#out-rows tr").first().innerText();
  expect(line).toMatch(/500/);
  await expect(page.locator("#out-subtotal")).toHaveText("NT$500");
  await expect(page.locator("#out-total")).toHaveText("NT$500");
  await expect(page.locator("#row-discount")).toBeHidden();
  await expect(page.locator("#row-tax")).toBeHidden();
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.locator("#copy-quote").click();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).not.toMatch(/折扣|稅/);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("#row-discount")).toBeHidden();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe("rgb(255, 255, 255)");
  await page.emulateMedia({ media: "screen" });
  await page.locator("#discount-type").selectOption("fixed");
  await page.locator("#discount").fill("100");
  await page.locator("#tax").selectOption("5");
  await expect(page.locator("#row-discount")).toBeVisible();
  await expect(page.locator("#row-tax")).toBeVisible();
  await expect(page.locator("#out-total")).toHaveText("NT$420");
});

test("quote builder: issuer, auto quote number, payment terms, sample toggle, no awkward greeting, PNG download", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-09T09:00:00+08:00") });
  await page.goto("/prototype/quote-builder/?lang=zh");
  await expect(page.locator("#out-no")).toContainText("Q-20261209-01");
  await expect(page.locator("#out-sample")).toBeVisible();
  await page.locator("#show-sample").uncheck();
  await expect(page.locator("#out-sample")).toBeHidden();
  await page.locator("#issuer").fill("示範工作室");
  await page.locator("#phone").fill("02-0000-0000");
  await expect(page.locator("#out-issuer-box")).toContainText("示範工作室");
  await page.locator("#client").fill("");
  expect(await page.locator("#follow-today").innerText()).not.toContain("範例客戶您好");
  await page.locator('[data-template="curtain"]').click();
  await expect(page.locator("#out-rows tr").first()).toContainText(/現場丈量/);
  await page.locator("#deposit").fill("50");
  await expect(page.locator("#row-deposit")).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#download-png").click()]);
  expect(download.suggestedFilename()).toMatch(/\.png$/);
  await expect(page.locator("#contact-note")).toBeHidden();
  await page.locator("#contact-demo").click();
  await expect(page.locator("#contact-note")).toBeVisible();
  expect(await page.locator("a[href*='contact']").count()).toBe(0);
});

test("quote builder: DSH audit gaps G1-G3, G6, G7 (single blank name, negative discount, overflow cap, days cap)", async ({ page }) => {
  await page.goto("/prototype/quote-builder/?lang=zh");
  // G1: blank template untouched has no warning; filling price without name warns immediately even on 1 row
  await page.locator('[data-template="blank"]').click();
  await expect(page.locator("#warning")).toHaveText("");
  const r = page.locator(".row").first();
  await r.locator('[data-field="price"]').fill("10");
  await expect(r.locator('[data-field="name"]')).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#warning")).toContainText("未填寫名稱");
  await expect(page.locator("#out-subtotal")).toHaveText("NT$0");
  // G2: negative discount warns and sets aria-invalid
  await r.locator('[data-field="name"]').fill("項目");
  await page.locator("#discount").fill("-10");
  await expect(page.locator("#discount")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#warning")).toContainText("不可為負數");
  // G3 & G6: huge amount above MAX_AMOUNT is excluded cleanly (no Infinity/NaN/silent 0) with aria-invalid
  await page.locator("#discount").fill("0");
  await r.locator('[data-field="price"]').fill("1e306");
  await expect(r.locator('[data-field="price"]')).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#warning")).toContainText("超出上限");
  await expect(page.locator("#out-total")).toHaveText("NT$0");
  expect(await page.locator("body").innerText()).not.toMatch(/∞|NaN|Infinity/);
  // Deposit % cap & G7 days cap
  await r.locator('[data-field="price"]').fill("1000");
  await page.locator("#deposit").fill("30");
  await expect(page.locator("#label-deposit")).toHaveText("訂金 30%");
  await page.locator("#days").fill("-5");
  await expect(page.locator("#days")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#warning")).toContainText("1–365 天");
});
