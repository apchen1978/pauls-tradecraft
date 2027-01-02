import { test, expect } from "@playwright/test";
import { PIECES } from "../public/gallery/pieces.js";

for(const [lang,width] of [["zh",390],["en",1440],["en",390],["zh",1440],["zh",320]]){
  test("Living Collection · stage, walks and notes "+lang+" "+width,async({browser})=>{
    const page=await browser.newPage({viewport:{width,height:width<500?844:900},hasTouch:width<500,reducedMotion:"reduce"});
    const errors=[],media=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("request",r=>{if(r.resourceType()==="media")media.push(r.url())});
    await page.goto("/?lang="+lang+"&view=arts");
    const hit=async (s,n=0)=>{const b=page.locator(s).nth(n);await(width<500?b.tap():b.press("Enter"))};
    const fits=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
    const decode=async s=>page.locator(s).evaluateAll(images=>Promise.all(images.map(async img=>{img.loading="eager";await img.decode()})));
    await expect(page.locator(".lc-scene img")).toBeInViewport();
    await expect(page.locator(".lc-gold")).toBeInViewport();
    await expect(page.locator(".lc-cities button").nth(4)).toHaveAttribute("aria-pressed","true");
    expect((await page.locator(".lc-copy h3").textContent()).replace(/\u200b/g,"")).toBe(lang==="zh"?"赫爾辛基的藍色時光":"Helsinki Blue Hour");
    await expect(page.locator(".lc-gold")).toHaveAttribute("href",await page.locator(".room-entry-pill").nth(4).getAttribute("href"));
    await decode(".lc-scene img");
    expect(await page.locator(".lc-scene img").evaluate(img=>img.currentSrc)).toContain("/helsinki/poster");
    await fits();
    for(let i=0;i<5;i++){
      await hit(".lc-cities button",i);
      await decode(".lc-scene img");
      await expect(page.locator(".lc-gold")).toHaveAttribute("href",await page.locator(".room-entry-pill").nth(i).getAttribute("href"));
      await fits();
    }
    await hit(".lc-banner a");
    for(let i=0;i<4;i++){
      await hit(".lc-walk .lc-moods button",i);
      await expect(page.locator(".lc-turn button").first()).toBeDisabled();
      const urls=new Set();
      for(let j=0;j<4;j++){
        const link=page.locator(".lc-text a");
        const url=new URL(await link.getAttribute("href"),page.url());
        expect(url.host==="youtu.be"||url.hostname==="www.youtube.com"||url.searchParams.get("lang")===lang).toBe(true);
        urls.add(url.href);
        await expect(page.locator(".lc-stops button").nth(j)).toHaveAttribute("aria-current","step");
        await decode(".lc-still img");
        await fits();
        if(j!==3)await hit(".lc-turn button",1);
      }
      expect(urls.size).toBe(4);
      await hit(".lc-turn button",0);
      await expect(page.locator(".lc-stops button").nth(2)).toHaveAttribute("aria-current","step");
    }
    await hit(".lc-postscript a");
    for(let i=0;i<3;i++){
      await hit(".lc-notes button",i);
      await decode(".lc-spread img");
      await fits();
    }
    await expect(page.locator(".lc-notes blockquote")).toContainText("First, feel the world.");
    expect(errors).toEqual([]);
    expect(media).toEqual([]);
    await page.close();
  });
}
for(const lang of ["zh","en"])test("Open the selected painting and song · "+lang,async({page})=>{
  test.setTimeout(120000);
  await page.goto("/?lang="+lang+"&view=arts");
  const entries=page.locator("#showcase-gallery li a,#showcase-music li a,.lc-pair a");
  await expect(entries).toHaveCount(19);
  const links=await entries.evaluateAll(as=>[...new Set(as.map(a=>a.href))]);
  expect(links.length).toBeGreaterThanOrEqual(10);
  for(const link of links){
    const url=new URL(link),id=url.hash.slice(1);
    expect(id).toBeTruthy();
    expect(url.searchParams.get("lang")).toBe(lang);
    await page.goto(link,{waitUntil:"domcontentloaded"});
    if(url.pathname==="/gallery/"){
      await expect(page.locator("#viewer[open] #viewer-title")).toHaveText(PIECES.find(p=>p.id===id).title[lang]);
      await page.keyboard.press("Escape");
    }else{
      await expect(page.locator('[data-track="'+id+'"][id="'+id+'"]')).toBeInViewport();
      expect(await page.evaluate(()=>[...document.querySelectorAll("audio")].every(a=>a.paused))).toBe(true);
    }
  }
});
