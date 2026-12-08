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
