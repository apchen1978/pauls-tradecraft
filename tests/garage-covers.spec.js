import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) for (const lang of ["zh", "en"]) {
  test(`Garage covers load in both folds · ${width} · ${lang}`, async ({page}) => {
    await page.setViewportSize({width, height: width===390 ? 844 : 960});
    await page.goto("/?lang="+lang+"&view=more");
    const cards=page.locator("#garage article img");
    await expect(cards).toHaveCount(31);
    const pair = page.locator("#garage-branch-light-tech #more-featured-pair article");
    await expect(pair).toHaveCount(2);
    const suffix = lang === "en" ? "?lang=en" : "";
    for (const [i, [src, href]] of [
      ["/images/mg-harbour-320.webp", "/mg-mini-demo/"],
      ["/images/creative-lyrics.webp?v=4", "https://apchen1978.github.io/ai-lyrics-generator-demo/"],
    ].entries()) {
      const card = pair.nth(i);
      await expect(card.locator("img")).toBeVisible();
      await expect(card.locator("img")).toHaveAttribute("src", src);
      await expect(card.getByRole("link")).toHaveAttribute("href", href + suffix);
    }
    // The existing Safari fallback promotes nearby covers after disclosure.
    // Check the declared loading policy before revealing either fold.
    expect(await cards.evaluateAll(images=>images.every(i=>i.loading==="lazy" || i.dataset.wakeSrc===i.getAttribute("src")))).toBe(true);
    expect(await page.locator("#garage-more article img").evaluateAll(images=>images.every(i=>i.loading==="lazy"))).toBe(true);
    await page.locator("#garage-more > summary").click();
    const sources=await cards.evaluateAll(async images=>{
      const loaded=[];
      for(const image of images){
        if (!image.getClientRects().length) throw new Error("Hidden cover: " + image.src);
        image.scrollIntoView({block:"center",behavior:"instant"});
        await image.decode();
        // Decode the actual asset at 1x, independent of responsive density.
        const file = new Image();
        file.src = image.currentSrc;
        await file.decode();
        loaded.push({path:image.getAttribute("src"), file:file.src, width:file.naturalWidth, height:file.naturalHeight});
      }
      return loaded;
    });
    expect(sources).toHaveLength(31);
    expect(new Set(sources.map(img => img.path)).size).toBe(31);
    expect(new Set(sources.map(img => img.file)).size).toBe(31);
    expect(sources.map(img=>img.path)).toEqual(expect.arrayContaining([
      "/images/creative-waste-time.webp?v=2", "/images/creative-wordforge.webp?v=2",
      "/images/creative-jumpverse.webp?v=2"
    ]));
    for (const img of sources) {
      if (img.path.includes("mg-harbour")) {
        expect(img.file).toMatch(/\/mg-harbour-(320|800)\.webp$/);
        const side = img.file.endsWith("-320.webp") ? 320 : 800;
        expect([img.width, img.height]).toEqual([side, side]);
      } else if (/creative-(waste-time|wordforge)\./.test(img.path)) {
        expect([img.width, img.height]).toEqual([640, 480]);
      } else {
        expect(img.width).toBe(800);
        expect([400, 600]).toContain(img.height);
      }
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
