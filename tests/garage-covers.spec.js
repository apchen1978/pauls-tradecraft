import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) for (const lang of ["zh", "en"]) {
  test(`Garage covers load in both folds · ${width} · ${lang}`, async ({page}) => {
    await page.setViewportSize({width, height: width===390 ? 844 : 960});
    await page.goto("/?lang="+lang);
    const cards=page.locator(width===390
      ? "#mg-spotlight img, #garage article:not(#garage-mg-mini-demo) img, #gaming-world article img"
      : "#garage article img, #gaming-world article img");
    await expect(cards).toHaveCount(31);
    // The existing Safari fallback promotes nearby covers after disclosure.
    // Check the declared loading policy before revealing either fold.
    expect(await cards.evaluateAll(images=>images.every(i=>i.loading==="lazy"))).toBe(true);
    await page.locator("details").filter({has:page.locator("#garage")}).locator(":scope > summary").click();
    await page.locator("#garage-more > summary").click();
    const sources=await cards.evaluateAll(async images=>{
      const loaded=[];
      for(const image of images){
        if(!image.getClientRects().length) continue;
        image.scrollIntoView({block:"center",behavior:"instant"});
        await image.decode();
        loaded.push({path:image.getAttribute("src"), width:image.naturalWidth, height:image.naturalHeight});
      }
      return loaded;
    });
    expect(sources).toHaveLength(31);
    expect(sources.slice(1,5).map(img=>img.path)).toEqual([
      width===390 ? "/images/mg-harbour-320.webp" : "/images/mg-harbour-800.webp",
      "/images/creative-waste-time.webp?v=2",
      "/images/creative-wordforge.webp?v=2",
      "/images/creative-jumpverse.webp?v=2",
    ]);
    expect(sources[0].path).toBe("/images/creative-lyrics.webp?v=4");
    const art=[sources[0], ...sources.slice(5)];
    expect(new Set(art.map(img=>img.path)).size).toBe(art.length);
    for(const img of art){
      expect(img.width).toBe(800);
      expect([400,600]).toContain(img.height);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
