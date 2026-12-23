import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) for (const lang of ["zh", "en"]) {
  test(`Garage covers load in both folds · ${width} · ${lang}`, async ({page}) => {
    await page.setViewportSize({width, height: width===390 ? 844 : 960});
    await page.goto("/?lang="+lang+"&view=more");
    const cards=page.locator("#mg-spotlight img, #garage article img, #gaming-world article img");
    await expect(cards).toHaveCount(31);
    // The existing Safari fallback promotes nearby covers after disclosure.
    // Check the declared loading policy before revealing either fold.
    expect(await cards.evaluateAll(images=>images.every(i=>i.loading==="lazy" || i.dataset.wakeSrc===i.getAttribute("src")))).toBe(true);
    expect(await page.locator("#garage-more article img").evaluateAll(images=>images.every(i=>i.loading==="lazy"))).toBe(true);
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
    expect(sources[0].path).toBe("/images/mg-harbour-320.webp");
    expect(sources[1].path).toBe("/images/creative-lyrics.webp?v=4");
    expect(sources.map(img=>img.path)).toEqual(expect.arrayContaining([
      "/images/creative-waste-time.webp?v=2", "/images/creative-wordforge.webp?v=2",
      "/images/creative-jumpverse.webp?v=2"
    ]));
    const art=sources.filter(img => !/mg-harbour|creative-waste-time|creative-wordforge|creative-jumpverse/.test(img.path));
    expect(new Set(art.map(img=>img.path)).size).toBe(art.length);
    for(const img of art){
      expect(img.width).toBe(800);
      expect([400,600]).toContain(img.height);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
