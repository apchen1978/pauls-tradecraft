import {test,expect} from "@playwright/test";
for(const lang of ["zh","en"]) for(const width of [390,1440]) {
test(lang+" "+width+": portfolio, scenarios, sliders, language and return",async({page,context},testInfo)=>{
await page.setViewportSize({width,height:width===390?844:900});
await page.goto("/?lang="+lang+"&view=business#after-rate-decision");
const entry=page.locator("#after-rate-decision a");await expect(entry).toBeVisible();await entry.click();
await expect(page).toHaveURL(/prototype\/after-rate-decision/);
await expect(page.locator("#change")).toHaveText("−12%");await expect(page.locator("#price")).toHaveText("264");await expect(page.locator("#profit")).toHaveText("NT$ 729,041"); await expect(page.locator("#drivers li")).toHaveCount(6);await expect(page.locator("#bridge-legend")).toContainText("500,000"); await page.screenshot({path:testInfo.outputPath("initial.png"),fullPage:true});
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
const bridgeRows=page.locator("#drivers li");
const bridge=()=>bridgeRows.evaluateAll(els=>els.map(li=>{const bar=li.querySelector(".bridge-bar"),target=li.querySelector(".bridge-target"),track=li.querySelector("svg").getBoundingClientRect();return{key:li.dataset.bridgeKey,from:Number(li.dataset.from),to:Number(li.dataset.to),x:Number(bar.getAttribute("x")),width:Number(bar.getAttribute("width")),actual:bar.getBoundingClientRect().width,track:track.width,target:Number(target.getAttribute("x1")),paintedTarget:target.getBoundingClientRect().x-track.x,tone:getComputedStyle(bar).fill,label:li.querySelector("b").textContent}}));
const rows=await bridge();
expect(rows.map(r=>[r.key,r.from,r.to])).toEqual([["base",0,680274],["fx",680274,730274],["interest",730274,729041],["tariff",729041,561541],["discount",561541,461041],["scenario",0,461041]]);
expect(rows.map(r=>r.label)).toEqual(["NT$ 680,274","+NT$ 50,000","−NT$ 1,233","−NT$ 167,500","−NT$ 100,500","NT$ 461,041"]);
for(const r of rows){expect(r.actual).toBeCloseTo(r.width*r.track/1000,1);expect(r.actual).toBeGreaterThan(0);expect(r.tone).not.toBe("rgb(0, 0, 0)");expect(r.target).toBeCloseTo(6+988*(500000/730274),3);expect(r.paintedTarget).toBeCloseTo(r.target*r.track/1000,1)}
expect(rows[3].actual).toBeGreaterThan(rows[4].actual);expect(rows[4].actual).toBeGreaterThan(rows[2].actual);
await expect(page.locator("#bridge-gap")).toContainText("38,959");
await page.locator(".impact").screenshot({path:testInfo.outputPath("contribution-bridge.png")});
await page.locator("#protect-margin").screenshot({path:testInfo.outputPath("margin-case.png")});
await page.locator("#my-order summary").click();await expect(page.locator("#my-order")).toHaveAttribute("open","");
await page.locator("#order-days").fill("45");await expect(page.locator("[data-t=interest]")).toHaveText(lang==="zh"?"45 天利息":"45-day interest (NT$)");await page.locator("#order-days").fill("90");await page.locator("#order-usdSales").fill("200000");await expect(page.locator("#base-contribution")).toHaveText("NT$ 3,980,274");
await page.locator("#order-usdSales").fill("");await expect(page.locator("#input-error")).toBeVisible();await expect(bridgeRows).toHaveCount(0);await expect(page.locator("#bridge-legend")).toBeEmpty();await expect(page.locator("#bridge-gap")).toBeEmpty();await expect(page.locator("#current-contribution")).toHaveText("—");await expect(page.locator("#copy-prompt")).toBeDisabled();
await page.locator("#order-usdSales").fill("-100");await expect(page.locator("#input-error")).toBeVisible();
await page.locator("#order-usdSales").fill("100000");await expect(page.locator("#input-error")).toBeHidden();
await page.locator("#order-target").fill("1000000000");const hugeRows=await bridge();expect(hugeRows.every(r=>Number.isFinite(r.width)&&r.target===994)).toBeTruthy();await expect(page.locator("#discount-limit")).toHaveText(lang==="zh"?"無解":"No solution");expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await page.locator("#order-target").fill("500000");
await page.locator("#order-localCosts").fill("10000000");const lossRows=await bridge();expect(lossRows[0].to).toBeLessThan(0);expect(lossRows.at(-1).to).toBeLessThan(0);for(const r of lossRows){expect(Number.isFinite(r.x)&&Number.isFinite(r.width)&&Number.isFinite(r.target)).toBeTruthy();expect(r.x).toBeGreaterThanOrEqual(6);expect(r.x+r.width).toBeLessThanOrEqual(994.001)}
await page.locator("#order-localCosts").fill("2600000");
await page.locator("#negotiation summary").click();await expect(page.locator("#copy-prompt")).toBeDisabled();await expect(page.locator("#ai-prompt")).toHaveValue(/461,041/);
await page.locator("#copy-approved").check();await expect(page.locator("#copy-prompt")).toBeEnabled();await context.grantPermissions(["clipboard-read","clipboard-write"],{origin:new URL(page.url()).origin});await page.locator("#copy-prompt").click();await expect(page.locator("#copy-status")).toHaveText(lang==="zh"?"已複製。":"Copied.");const clipboard=await page.evaluate(()=>navigator.clipboard.readText());expect(clipboard).toContain("461,041");expect(clipboard).toContain(lang==="zh"?"不得透露":"never disclose");expect(clipboard).toContain("1.83");
await page.locator("#order-target").fill("510000");await expect(page.locator("#copy-approved")).not.toBeChecked();await expect(page.locator("#copy-prompt")).toBeDisabled();await page.locator("#order-target").fill("500000");
await page.locator("#language").click();await expect(page.locator("#current-contribution")).toHaveText("NT$ 461,041");await expect(page.locator("#ai-prompt")).toHaveValue(/461,041/);await page.locator("#language").click();
for(const [key,part] of [["radar","/prototype/trade-radar/"],["profit","trade-profit-navigator-demo"],["sailing","/prototype/before-sailing/"],["station","/prototype/trade-station/"]]){const href=await page.locator('[data-next="'+key+'"]').getAttribute("href");expect(href).toContain(part);if(lang==="en")expect(href).toContain("lang=en")}
await page.screenshot({path:testInfo.outputPath("v11-expanded.png"),fullPage:true});
await page.locator("#order-reset").click();await expect(page.locator("#current-contribution")).toHaveText("NT$ 729,041");const resetRows=await bridge();expect(resetRows[3].width).toBe(0);expect(resetRows[4].width).toBe(0);expect(resetRows[5].to).toBe(729041);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await expect(page.locator("#order-target")).toHaveValue("500000");await expect(page.locator("#copy-prompt")).toBeDisabled();await page.locator("[data-choice=hold]").click();const zeroRows=await bridge();expect(zeroRows.slice(1,5).every(r=>r.width===0)).toBeTruthy();expect(zeroRows[0].to).toBe(zeroRows[5].to);await page.locator("#reset").click();
await page.locator("#my-order summary").click();await page.locator("#negotiation summary").click();await page.screenshot({path:testInfo.outputPath("v11-default.png"),fullPage:true});
await page.locator("#back-bottom").click();await expect(page.locator("#after-rate-decision")).toBeVisible();
});
}
for(const width of [390,1440])for(const lang of ['zh','en'])test('Order shortcut and local reset '+width+lang,async({page})=>{
  await page.setViewportSize({width,height:width===390?844:900})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/prototype/after-rate-decision/?lang='+lang)
  for(const sel of ['#back','#language','#order-jump','#my-order summary'])expect((await page.locator(sel).boundingBox()).height).toBeGreaterThanOrEqual(44)
  await page.click('[data-choice=hold]')
  await page.locator('#order-jump').press('Enter')
  await expect(page.locator('#order-usdSales')).toBeFocused()
  await page.fill('#order-fx','0')
  await expect(page.locator('#copy-prompt')).toBeDisabled()
  await page.locator('#order-reset').press('Enter')
  await expect(page.locator('#order-note')).toBeInViewport()
  await expect(page.locator('#order-reset')).toBeFocused()
  await expect(page.locator('#order-fx')).toHaveValue('33')
  await expect(page.locator('[data-choice=hold]')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('#price')).toHaveText('324')
  await page.click('#reset')
  await expect(page.locator('#back')).toBeInViewport()
  await expect(page.locator('[data-choice=hike]')).toHaveAttribute('aria-pressed','true')
})
