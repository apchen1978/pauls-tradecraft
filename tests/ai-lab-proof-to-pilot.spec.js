import { expect, test } from "@playwright/test";
for (const lang of ["zh","en"]) for (const width of [390,1440]) {
 test("Proof to Pilot " + lang + " " + width, async ({page}) => {
  await page.setViewportSize({width,height:width===390?844:900});
  const errors=[]; page.on("pageerror",e=>errors.push(e.message));
  await page.goto("/ai-lab/?lang="+lang);
  const entry=page.locator("#proof-to-pilot-entry a:visible");
  await expect(entry).toHaveCount(1); await entry.click();
  await expect(page).toHaveURL(new RegExp("/ai-lab/proof-to-pilot/\\?lang="+lang+"$"));
  const content=()=>page.locator(".proof-content:visible");
  await expect(content().locator("h1")).toHaveText(lang==="zh"?"從示範到企業交付":"From demo to delivery");
  await expect(content().locator(".proof-stage")).toHaveCount(6);
  for(let i=1;i<=6;i++){
    const d=content().locator('[data-stage="'+i+'"]');
    await d.locator("summary").click(); await expect(d).toHaveJSProperty("open",true);
    await expect(d.locator("dt")).toHaveCount(5);
  }
  await expect(content().locator(".proof-weeks article")).toHaveCount(4);
  await expect(content().locator(".proof-stop")).toContainText(lang==="zh"?"不自動發信或付款":"no automatic sending or payment");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  const other=lang==="zh"?"en":"zh"; await page.locator('[data-lang="'+other+'"]').click();
  await expect(content()).toHaveAttribute("data-content",other);
  await expect(content().locator('[data-stage="6"]')).toHaveJSProperty("open",true);
  await expect(content().locator(".proof-links a").first()).toHaveAttribute("href","/prototype/trade-radar/?lang="+other+"&product=jp");
  await page.locator("#mode").click(); await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  await page.locator("#back").click(); await expect(page).toHaveURL(new RegExp("/ai-lab/\\?lang="+other+"#proof-to-pilot-entry$"));
  await expect(page.locator("#proof-to-pilot-entry a:visible")).toBeVisible(); expect(errors).toEqual([]);
 });
}