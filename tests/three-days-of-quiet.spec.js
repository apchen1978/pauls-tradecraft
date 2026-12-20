import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const path = "/prototype/three-days-of-quiet/";
for (const lang of ["zh","en"]) {
  test(lang+" Challenge Me separates evidence, drafts and external replies", async ({page})=>{
    const en=lang==="en";
    await page.setViewportSize({width:en?1440:390,height:900});
    await page.emulateMedia({reducedMotion:"reduce"});
    const calls=[];
    await page.route("https://generativelanguage.googleapis.com/**",route=>{
      calls.push(route.request().postData());
      const text=en?"Signal | sample\nCounterpoint | uncertain\nUnknown | volume\nQuestion | check?":"已知線索 | 樣本\n反方觀點 | 待核\n待查證 | 數量\n下一問 | 如何確認？";
      return route.fulfill({json:{candidates:[{content:{parts:[{text}]}}]}});
    });
    await page.addInitScript(()=>Object.defineProperty(navigator,"clipboard",{value:{writeText:async()=>{throw Error("blocked")}}}));
    await page.goto(path+"?lang="+lang);
    const $=id=>page.locator("#"+id);
    const initial=await $("counter").textContent();
    await $("consult").click();
    await $("signal").locator("button").last().click();
    await expect($("counter")).not.toHaveText(initial);
    await expect($("packet")).toHaveValue(en?/budget concern/:/超出預算/);
    await expect($("letter")).toHaveValue(/target budget/);
    await $("copy-packet").click();
    await expect($("notice")).toContainText(en?"manually":"手動");
    await $("answer").fill("<b>bad</b>");
    await $("review").click();
    await expect($("repair")).toBeVisible();
    await expect($("answer")).toHaveValue("<b>bad</b>");
    await page.locator("#action button").last().press("Enter");
    await expect($("letter")).toHaveValue(/next materials review/);
    page.once("dialog",dialog=>dialog.accept());
    await $("sample").click();
    await expect(page.locator("#analysis p")).toHaveCount(4);
    await $("notes").fill("name@example.com");
    await expect($("copy-packet")).toBeDisabled();
    await expect($("analysis")).toBeEmpty();
    await $("notes").fill("Buyer A");
    await $("letter").fill("private draft");
    await page.locator("#mode button").last().click();
    await $("token").fill("test-only-key");
    expect(calls).toHaveLength(0);
    await $("send-ai").click();
    await expect(page.locator("#analysis p")).toHaveCount(4);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toContain("Buyer A");
    expect(calls[0]).not.toMatch(/private draft|test-only-key/);
    await expect($("token")).toHaveValue("");
    await expect($("letter")).toHaveValue("private draft");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}
test.beforeEach(async ({page}) => {
  // Pages copies the entry document after the normal Vite build.
  await page.route("**/three-days-of-quiet/?*", route => route.fulfill({
    contentType: "text/html; charset=utf-8",
    body: readFileSync("prototype/three-days-of-quiet/index.html","utf8")
  }));
});

test("simulated send advances in order, supports a language change and can be skipped", async ({page}) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto(path+"?lang=zh");
  await page.locator(".send").click();
  const frame = page.locator(".still.visible");
  for (const day of ["tuesday","wednesday","thursday"]) {
    await expect(frame).toHaveAttribute("src", "./"+day+".webp");
    if (day==="tuesday") await page.locator("[data-lang=en]").click();
  }
  await expect(page.locator(".option")).toHaveCount(3);
  await page.reload();
  await page.locator(".send").click();
  await page.locator(".skip").click();
  await expect(page.locator(".silence")).toContainText("Thursday");
});

for (const lang of ["zh","en"]) {
  test(lang+" choices, readings, reactions and replay at reduced motion", async ({page})=>{
    await page.setViewportSize(lang==="zh"?{width:390,height:844}:{width:1440,height:900});
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto(path+"?lang="+lang);
    const echoes = new Set();
    for (let i=0;i<3;i++) {
      await page.locator(".send").click();
      await expect(page.locator(".skip")).toHaveCount(0);
      await page.locator(".option").nth(i).click();
      for (const button of await page.locator(".card button").all()) {
        await button.click();
        await expect(button).toHaveAttribute("aria-expanded","true");
      }
      await expect(page.locator(".ask:visible")).toHaveCount(4);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      await page.locator(".row button").click();
      echoes.add(await page.locator(".echo").innerText());
      await expect(page.locator(".rows .v")).toHaveCount(4);
      await page.locator(".row button").click();
      await expect(page.locator(".close-line")).toBeVisible();
      await page.locator(".row button").click();
      await expect(page.locator(".still.visible")).toHaveAttribute("src","./monday.webp");
    }
    expect(echoes.size).toBe(3);
  });
}
