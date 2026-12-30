import { expect, test } from "@playwright/test";

// These standalone files are copied after vite build by the Pages workflow.
test.beforeEach(async ({ context }) => {
  for (const slug of ["one-send", "handback-sheet", "ai-native-overseas-customer-roadmap"]) {
    await context.route(url => url.pathname === "/prototype/" + slug + "/", route =>
      route.fulfill({path: "prototype/" + slug + "/index.html", contentType: "text/html; charset=utf-8"}));
  }
});

async function landed(page, lang, id, view = "") {
  await expect(page).toHaveURL(new RegExp("/\\?lang=" + lang + view + "#" + id + "$"));
  const card = page.locator("#" + id);
  await expect(card).toBeVisible();
  await expect(card).toBeInViewport();
  expect(await card.evaluate(el => !el.closest("details:not([open])"))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const width of [390, 1440]) for (const lang of ["zh", "en"]) {
  test.describe(`work returns · ${width} · ${lang}`, () => {
    test.use({viewport:{width, height:width===390 ? 844 : 960}, hasTouch: width===390, reducedMotion:"reduce"});
    const press = async el => {
      if(width===390) return el.tap();
      await el.focus();
      await el.press("Enter");
    };
    test("open the More collection, reveal the archive and return to the exact card", async ({page}) => {
      await page.goto("/?lang="+lang);
      await press(page.locator('#explore-work a[href$="view=more"]'));
      await expect(page.locator("#garage-business-stories")).toBeVisible();
      await press(page.locator("#garage-more > summary"));
      const link=page.locator("#garage-one-send a").first();
      await expect(link).toHaveAttribute("target","_blank");
      const popup=page.waitForEvent("popup");
      await press(link);
      const work=await popup;
      const back=work.locator("a[data-portfolio-return]").first();
      await expect(back).toBeInViewport();
      await press(back);
      await landed(work,lang,"garage-one-send");
      await expect(work.locator("#garage-more")).toHaveJSProperty("open",true);
    });
    test("case hands its language and fixed return destination to One Send",async({page})=>{
      const fragment=lang==="en"?"#en":"";
      await page.goto("/cases/one-send/"+fragment);
      const scope=page.locator(lang==="en"?"#en":".case-hero").first();
      await press(scope.locator('a[href^="/prototype/one-send/"]').first());
      const back=page.locator("a[data-portfolio-return]").first();
      await expect(back).toHaveAttribute("href","/cases/one-send/"+fragment);
      await press(back);
      await expect(page).toHaveURL(new RegExp("/cases/one-send/"+fragment+"$"));
      await press(scope.locator('a[href$="#garage-one-send"]').first());
      await landed(page,lang,"garage-one-send");
    });
    for (const [id, slug, opensTab] of [
      ["practical-quote-builder", "quote-builder", false],
      ["workshop-bible-chart", "bible-chart", true],
      ["showcase-ai-funnel", "ai-funnel", true],
      ["overseas-customer-development", "ai-native-overseas-customer-roadmap", false],
    ]) {
      test(`return to ${id} without relying on history`, async ({page}) => {
        const view = id === "workshop-bible-chart" ? "&view=more" : "";
        // The hash opens the collection this card lives in now.
        await page.goto("/?lang="+lang+view+"#"+id);
        const card=page.locator("#"+id);
        const ancestors=page.locator("details").filter({has:card});
        for(const details of await ancestors.all()){
          if(!await details.evaluate(el=>el.open)) await press(details.locator(":scope > summary"));
        }
        const link=card.locator('a[href^="/prototype/'+slug+'/"]:visible').first();
        const popup=opensTab ? page.waitForEvent("popup") : null;
        await press(link);
        const work=popup ? await popup : page;
        const back=work.locator("a[data-portfolio-return]").first();
        await expect(back).toBeInViewport();
        await expect(back).toHaveAttribute("href", "/?lang="+lang+view+"#"+id);
        await press(back);
        await landed(work,lang,id,view);
      });
    }
    test("MG returns to its visible card at either breakpoint", async ({page})=>{
      await page.goto("/?lang="+lang+"#garage-branch-light-tech");
      const expected=width===390?"#mg-spotlight":"#garage-mg-mini-demo";
      const link=page.locator('#mg-spotlight[href^="/mg-mini-demo/"]:visible');
      const popup=page.waitForEvent("popup");
      await press(link);
      const work=await popup;
      await press(work.locator("#backLink"));
      await expect(work).toHaveURL(new RegExp("/\\?lang="+lang+"#garage-mg-mini-demo$"));
      await expect(work.locator(expected)).toBeInViewport();
    });
    test("direct share ignores arbitrary return URLs",async({page})=>{
      await page.goto("/prototype/handback-sheet/?lang="+lang+"&from=https%3A%2F%2Fexample.org&returnTo=//example.org");
      const back=page.locator("a[data-portfolio-return]").first();
      await expect(back).toBeInViewport();
      await press(back);
      await landed(page,lang,"garage-handback-sheet");
    });
  });
}

test("One Send retains its case when changing language and rejects unrelated sources", async ({page}) => {
  await page.goto("/prototype/one-send/?lang=zh&from=one-send-case");
  const back=page.locator("a[data-portfolio-return]").first();
  await page.locator('button[data-lang="en"]').click();
  await expect(back).toHaveAttribute("href","/cases/one-send/#en");
  await page.goto("/prototype/one-send/?lang=en&from=first-container-case&return=https://example.org");
  await expect(back).toHaveAttribute("href","/?lang=en#garage-one-send");
});

for (const width of [390, 1440]) for (const lang of ["zh", "en"]) {
  test(`primary entries explicitly return to portfolio, secondary entries retain their parent · ${width} · ${lang}`, async ({page}) => {
    test.setTimeout(120_000);
    await page.setViewportSize({width,height:width===390?844:960});
    const label = lang==="en" ? /Back to Portfolio/i : /返\u200b?回\u200b?作\u200b?品\u200b?集/;
    const go=async path=>{await page.goto(path);};
    for(const view of ["business","lab","english","arts","more"]){
      await go("/?lang="+lang+"&view="+view);
      const back=page.locator("[data-collection-header] a");
      await expect(back).toHaveText(label);
      await expect(back).toBeInViewport();
      await expect(back).toHaveAttribute("href",new RegExp("#explore-work$"));
    }
    for(const [path,selector,href] of [
      ["/gallery/","#home","/?lang="+lang+"#showcase-gallery"],
      ["/music-lounge/","#home","/?lang="+lang+"#showcase-music"],
      ["/prototype/alishan-tea-concierge/","#back-link","/?lang="+lang+"#practical-tea-concierge"],
      ["/prototype/decision-room/","#home","/?lang="+lang],
      ["/prototype/trade-station/","#home","/?lang="+lang+"&view=business"],
      ["/prototype/before-sailing/","#back","/?lang="+lang+"#before-sailing"],
      ["/ai-lab/orchestration/","#orch-home","/?lang="+lang+"#multi-agent-run"]
    ]){
      await go(path+"?lang="+lang);
      const back=page.locator(selector);
      await expect(back).toContainText(label);
      await expect(back).toBeInViewport();
      await expect(back).toHaveAttribute("href",href);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    }
    await go("/prototype/trade-station/judgment/?lang="+lang);
    const back=page.locator("#station-back");
    await expect(back).toBeInViewport();
    await expect(back).toHaveAttribute("href","../?lang="+lang);
    await back.click();
    await expect(page).toHaveURL(new RegExp("/prototype/trade-station/\\?lang="+lang+"$"));
  });
}
test("standalone Xiuqin story has a direct return to its parent", async ({page})=>{
  await page.goto("/prototype/ask-xiuqin/");
  await expect(page.locator(".story-return a")).toBeInViewport();
  await page.locator(".story-return a").click();
  await expect(page).toHaveURL(/\/prototype\/trade-radar\/story\/\?lang=zh$/);
});
