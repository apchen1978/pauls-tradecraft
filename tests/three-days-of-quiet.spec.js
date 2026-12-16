import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const path = "/prototype/three-days-of-quiet/";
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
