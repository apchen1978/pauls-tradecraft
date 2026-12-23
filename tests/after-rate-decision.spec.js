import {test,expect} from "@playwright/test";
for(const lang of ["zh","en"]) for(const width of [390,1440]) {
test(lang+" "+width+": portfolio, scenarios, sliders, language and return",async({page},testInfo)=>{
await page.setViewportSize({width,height:900});
await page.goto("/?lang="+lang+"&view=business#after-rate-decision");
const entry=page.locator("#after-rate-decision a");await expect(entry).toBeVisible();await entry.click();
await expect(page).toHaveURL(/prototype\/after-rate-decision/);
await expect(page.locator("#change")).toHaveText("−12%");await expect(page.locator("#price")).toHaveText("264");await expect(page.locator("#profit")).toHaveText("NT$ 729,041"); await page.screenshot({path:testInfo.outputPath("initial.png"),fullPage:true});
await page.locator("#share").selectOption("100");await expect(page.locator("#profit")).toHaveText("NT$ 394,041");await expect(page.locator("#biggest")).toContainText("335,000");await page.screenshot({path:testInfo.outputPath("seller-tariff.png"),fullPage:true});await page.locator("#share").selectOption("50");await page.locator("#discount").focus();await page.keyboard.press("Home");for(let i=0;i<5;i++)await page.keyboard.press("ArrowRight");await expect(page.locator("#profit")).toHaveText("NT$ 394,041");await expect(page.locator("#biggest")).toContainText(lang==="zh"?"額外讓價":"Additional concession");await expect(page.locator("#biggest")).toContainText(lang==="zh"?"賣方負擔關稅":"Seller tariff burden");await page.locator("#reset").click();await expect(page.locator("#profit")).toHaveText("NT$ 729,041");
await page.locator("[data-choice=hold]").click();await expect(page.locator("#price")).toHaveText("324");
await page.locator("[data-choice=cut]").click();await expect(page.locator("#price")).toHaveText("384");
await page.locator("#pe").focus();await page.keyboard.press("Home");await expect(page.locator("#price")).toHaveText("180");
await page.locator("#fx").focus();await page.keyboard.press("End");await expect(page.locator("#revenue")).toHaveText("NT$ 3,600,000");
await page.locator("#language").click();await expect(page.locator("#price")).toHaveText("180");await expect(page.locator("#revenue")).toHaveText("NT$ 3,600,000");
await expect(page.locator("html")).toHaveAttribute("lang",lang==="en"?"zh-Hant":"en");
await page.locator("#reset").click();await expect(page.locator("#change")).toHaveText("−12%");
expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
await page.locator("details summary").click();await expect(page.locator("details")).toHaveAttribute("open","");
await page.locator("#back-bottom").click();await expect(page.locator("#after-rate-decision")).toBeVisible();
});
}