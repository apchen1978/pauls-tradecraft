import {test,expect} from "@playwright/test";
for(const lang of ["zh","en"]) for(const width of [390,1440]) {
test(lang+" "+width+": portfolio, scenarios, sliders, language and return",async({page,context},testInfo)=>{
await page.setViewportSize({width,height:width===390?844:900});
await page.goto("/?lang="+lang+"&view=business#after-rate-decision");
const entry=page.locator("#after-rate-decision a");await expect(entry).toBeVisible();await entry.click();
await expect(page).toHaveURL(/prototype\/after-rate-decision/);
await expect(page.locator("#change")).toHaveText("−12%");await expect(page.locator("#price")).toHaveText("264");await expect(page.locator("#profit")).toHaveText("NT$ 729,041"); await page.screenshot({path:testInfo.outputPath("initial.png"),fullPage:true});
await page.locator("#share").selectOption("100");await expect(page.locator("#profit")).toHaveText("NT$ 394,041");await expect(page.locator("#biggest")).toContainText("335,000");await page.screenshot({path:testInfo.outputPath("seller-tariff.png"),fullPage:true});await page.locator("#share").selectOption("50");await page.locator("#discount-exact").fill("5");await expect(page.locator("#profit")).toHaveText("NT$ 394,041");await expect(page.locator("#biggest")).toContainText(lang==="zh"?"額外讓價":"Additional concession");await expect(page.locator("#biggest")).toContainText(lang==="zh"?"賣方負擔關稅":"Seller tariff burden");await page.locator("#reset").click();await expect(page.locator("#profit")).toHaveText("NT$ 729,041");
await page.locator("[data-choice=hold]").click();await expect(page.locator("#price")).toHaveText("324");
await page.locator("[data-choice=cut]").click();await expect(page.locator("#price")).toHaveText("384");
await page.locator("#pe").focus();await page.keyboard.press("Home");await expect(page.locator("#price")).toHaveText("180");
await page.locator("#fx").focus();await page.keyboard.press("End");await expect(page.locator("#revenue")).toHaveText("NT$ 3,600,000");
await page.locator("#language").click();await expect(page.locator("#price")).toHaveText("180");await expect(page.locator("#revenue")).toHaveText("NT$ 3,600,000");
await expect(page.locator("html")).toHaveAttribute("lang",lang==="en"?"zh-Hant":"en");
await page.locator("#reset").click();await expect(page.locator("#change")).toHaveText("−12%");
expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
await page.locator("#learn-economics summary").click();await expect(page.locator("#learn-economics")).toHaveAttribute("open","");
await page.locator("#language").click();await expect(page.locator("html")).toHaveAttribute("lang",lang==="zh"?"zh-Hant":"en");
await page.locator("#share").selectOption("50");await page.locator("#discount-exact").fill("3");
await expect(page.locator("#base-contribution")).toHaveText("NT$ 680,274");
await expect(page.locator("#current-contribution")).toHaveText("NT$ 461,041");
await expect(page.locator("#target-gap")).toHaveText("NT$ 38,959");
await expect(page.locator("#discount-limit")).toHaveText("1.83%");
await expect(page.locator("#share-limit")).toHaveText("38.37%");
await expect(page.locator("#fx-limit")).toHaveText("33.93");
await page.locator("#protect-margin").screenshot({path:testInfo.outputPath("margin-case.png")});
await page.locator("#my-order summary").click();await expect(page.locator("#my-order")).toHaveAttribute("open","");
await page.locator("#order-days").fill("45");await expect(page.locator("[data-t=interest]")).toHaveText(lang==="zh"?"45 天利息":"45-day interest (NT$)");await page.locator("#order-days").fill("90");await page.locator("#order-usdSales").fill("200000");await expect(page.locator("#base-contribution")).toHaveText("NT$ 3,980,274");
await page.locator("#order-usdSales").fill("");await expect(page.locator("#input-error")).toBeVisible();await expect(page.locator("#current-contribution")).toHaveText("—");await expect(page.locator("#copy-prompt")).toBeDisabled();
await page.locator("#order-usdSales").fill("-100");await expect(page.locator("#input-error")).toBeVisible();
await page.locator("#order-usdSales").fill("100000");await expect(page.locator("#input-error")).toBeHidden();
await page.locator("#order-target").fill("1000000000");await expect(page.locator("#discount-limit")).toHaveText(lang==="zh"?"無解":"No solution");expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await page.locator("#order-target").fill("500000");
await page.locator("#negotiation summary").click();await expect(page.locator("#copy-prompt")).toBeDisabled();await expect(page.locator("#ai-prompt")).toHaveValue(/461,041/);
await page.locator("#copy-approved").check();await expect(page.locator("#copy-prompt")).toBeEnabled();await context.grantPermissions(["clipboard-read","clipboard-write"],{origin:new URL(page.url()).origin});await page.locator("#copy-prompt").click();await expect(page.locator("#copy-status")).toHaveText(lang==="zh"?"已複製。":"Copied.");const clipboard=await page.evaluate(()=>navigator.clipboard.readText());expect(clipboard).toContain("461,041");expect(clipboard).toContain(lang==="zh"?"不得透露":"never disclose");expect(clipboard).toContain("1.83");
await page.locator("#order-target").fill("510000");await expect(page.locator("#copy-approved")).not.toBeChecked();await expect(page.locator("#copy-prompt")).toBeDisabled();await page.locator("#order-target").fill("500000");
await page.locator("#language").click();await expect(page.locator("#current-contribution")).toHaveText("NT$ 461,041");await expect(page.locator("#ai-prompt")).toHaveValue(/461,041/);await page.locator("#language").click();
for(const [key,part] of [["radar","/prototype/trade-radar/"],["profit","trade-profit-navigator-demo"],["sailing","/prototype/before-sailing/"],["station","/prototype/trade-station/"]]){const href=await page.locator('[data-next="'+key+'"]').getAttribute("href");expect(href).toContain(part);if(lang==="en")expect(href).toContain("lang=en")}
await page.screenshot({path:testInfo.outputPath("v11-expanded.png"),fullPage:true});
await page.locator("#order-reset").click();await expect(page.locator("#current-contribution")).toHaveText("NT$ 729,041");await expect(page.locator("#order-target")).toHaveValue("500000");await expect(page.locator("#copy-prompt")).toBeDisabled();
await page.locator("#my-order summary").click();await page.locator("#negotiation summary").click();await page.screenshot({path:testInfo.outputPath("v11-default.png"),fullPage:true});
await page.locator("#back-bottom").click();await expect(page.locator("#after-rate-decision")).toBeVisible();
});
}