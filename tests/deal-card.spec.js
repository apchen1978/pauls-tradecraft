import { expect, test } from "@playwright/test";

const R = "/prototype/trade-radar/";
const set = (page, k, v) => page.locator(`[data-six=${k}] [data-set="${v}"]`).click();

for (const width of [390, 1440]) for (const lang of ["zh", "en"]) {
  test(`first client code keeps the answers, changing it requires confirmation · ${width} ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${R}find/?lang=${lang}`);
    await page.fill("#special", "Cotton");
    await page.click("[data-follow=trust]");
    await page.click("#carry");
    await set(page, "fit", 3);
    const client = page.locator("#client");
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("radar-deal")));
    const blank = await saved();
    await page.fill("#product", "Tea");
    await client.fill("B-02");
    await expect(page.locator("#identity-review")).toBeVisible();
    await page.click("#undo-edit");
    expect(await saved()).toEqual(blank);
    await expect(client).toHaveValue("");

    await client.pressSequentially("A-01");
    await client.blur();
    await expect(page.locator("#identity-review")).toHaveCount(0);
    expect(await saved()).toMatchObject({ client: "A-01", special: "Cotton", six: { fit: { v: 3 } } });

    await client.fill("B-02");
    await expect(page.locator("#identity-review")).toBeVisible();
    expect((await saved()).client).toBe("A-01");
    await page.locator("#replace-deal").press("Enter");
    await page.reload();
    await expect(client).toHaveValue("B-02");
    expect(await saved()).toMatchObject({ special: "", six: {} });
  });
}

for (const [width, lang] of [[1280, "zh"], [390, "en"], [320, "zh"]]) {
  test(`own client: six answers, one thing to do, kept and cleared · ${width} ${lang}`, async ({ page, request }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${R}deal/?lang=${lang}`);
    await expect(page.locator("#hex .none")).toHaveCount(6);
    await page.locator("#client").fill("<b>A</b>");
    for (const k of ["reach", "fit", "volume", "power", "reorder", "pay"]) await set(page, k, 5);
    await expect(page.locator("#next .verdict")).toHaveClass(/ask/); // all of it still a guess
    for (const k of ["fit", "volume", "power", "pay"]) await page.locator(`[data-known=${k}]`).check();
    await expect(page.locator("#next .verdict")).toHaveClass(/go/);
    await expect(page.locator("#next .files a")).toHaveCount(4);
    await set(page, "pay", 1);
    await expect(page.locator("#next .verdict")).toHaveClass(/hold/);
    await page.reload();
    await expect(page.locator('[data-six=pay] [data-set="1"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#client")).toHaveValue("<b>A</b>");
    await expect(page.locator("#text b, #paper h2 b")).toHaveCount(0);
    if (width < 900) await expect(page.locator(".peek b")).toHaveClass("hold");
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("#paper .facts").first().locator("div")).toHaveCount(6);
    await expect(page.locator(".qs")).toBeHidden();
    await page.emulateMedia({ media: "screen" });
    if (lang === "en") expect((await page.locator("main").innerText()).replace("中文", "")).not.toMatch(/[㐀-鿿]/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const href of await page.locator("main a[href]").evaluateAll((l) => [...new Set(l.map((x) => x.href))])) expect((await request.get(href)).ok(), href).toBe(true);
    await page.locator("#clear").click();
    await expect(page.locator("#hex .none")).toHaveCount(0);
    await page.locator("#clear").click();
    await expect(page.locator("#hex .none")).toHaveCount(6);
    expect(await page.evaluate(() => localStorage.getItem("radar-deal"))).toBeNull();
    expect(errors).toEqual([]);
  });
}

test("one deal goes from find to the card, to FOB or CIF and back, without the example numbers", async ({ page }) => {
  await page.goto(`${R}find/?lang=zh`);
  await page.locator("#product").fill("毛巾");
  await page.locator("[data-market=日本]").click();
  await page.locator("[data-follow=trust]").click();
  await page.locator("#company").fill("東京 A");
  expect(await page.evaluate(() => localStorage.length)).toBe(0); // nothing is kept before the button
  await page.locator("#carry").click();
  await expect(page.locator("#product")).toHaveValue("毛巾");
  await expect(page.locator("#client")).toHaveValue("東京 A");
  await set(page, "fit", 3);
  await page.locator(".ship a").click();
  await expect(page.locator("#product")).toHaveValue("毛巾");
  await page.locator("#freight").fill("450");
  await page.locator("[data-friend=no]").click();
  await page.locator("#carry").click();
  await expect(page.locator("section.ship")).toContainText("US$450");
  await expect(page.locator("section.ship")).not.toContainText("3,600");
  await expect(page.locator("section.ship")).not.toContainText("漢堡");
  await expect(page.locator('[data-six=fit] [data-set="3"]')).toHaveAttribute("aria-pressed", "true");
  await page.goto(`${R}find/?lang=zh`);
  await expect(page.locator("#market")).toHaveValue("日本");
});

test("a broken or blocked store never breaks the page", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("radar-deal", "{broken"));
  await page.goto(`${R}deal/?lang=zh`);
  await expect(page.locator("#hex .none")).toHaveCount(6);
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error("full"); }; });
  await page.goto(`${R}deal/?lang=zh`);
  await page.locator("#product").fill("毛巾");
  await expect(page.locator("#kept")).toContainText("不讓網頁記住");
  await expect(page.locator("#text")).toContainText("毛巾");
});

for (const [width, lang] of [[1440, "zh"], [390, "en"], [320, "zh"]]) {
  test(`the answer comes first, progress is counted, and a phone can go back to the questions · ${width} ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${R}deal/?lang=${lang}`);
    await expect(page.locator("#progress")).toContainText("0 / 6");
    const top = (s) => page.locator(s).evaluate((el) => el.getBoundingClientRect().top);
    expect(await top("#next")).toBeLessThan(await top("#hex"));
    await set(page, "reach", 5);
    await set(page, "pay", 1);
    await expect(page.locator("#progress")).toContainText("2 / 6");
    await set(page, "pay", 0);
    await expect(page.locator("#progress")).toContainText("1 / 6");
    if (width < 900) {
      await page.locator(".peek").click();
      await expect(page.locator("#next .verdict")).toBeInViewport();
      await page.locator(".back").click();
      await expect(page.locator(".qs-head")).toBeInViewport();
    } else await expect(page.locator(".back")).toBeHidden();
    // Every part still sits where it belongs in the page.
    await expect(page.locator("#app > section.more")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("a checked mark belongs to one answer: a different answer is a guess until it is checked again", async ({ page }) => {
  await page.goto(`${R}deal/?lang=zh`);
  for (const k of ["reach", "fit", "volume", "power", "reorder", "pay"]) await set(page, k, 5);
  for (const k of ["fit", "volume", "power", "pay"]) await page.locator(`[data-known=${k}]`).check();
  await expect(page.locator("#next .verdict")).toHaveClass(/go/);
  // The same answer again changes nothing.
  await set(page, "power", 5);
  await expect(page.locator("[data-known=power]")).toBeChecked();
  // To another answer, and back to the first: neither has been checked.
  for (const v of [3, 5]) {
    await set(page, "power", v);
    await expect(page.locator("[data-known=power]")).not.toBeChecked();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("radar-deal")).six.power)).toEqual({ v, by: "guess" });
  }
  await expect(page.locator("#next .verdict")).toHaveClass(/ask/);
  await expect(page.locator("[data-known=fit]")).toBeChecked(); // the other answers keep theirs
  await page.locator("[data-known=power]").check();
  await expect(page.locator("#next .verdict")).toHaveClass(/go/);
});

for(const width of [390,1440]) for(const lang of ['zh','en']) test('identity review '+width+lang,async({page})=>{
  await page.setViewportSize({width,height:width===390?844:900})
  await page.goto(R+'deal/?lang='+lang)
  await page.click('#demo');await page.click('#mine')
  await expect(page.locator('#hex .none')).toHaveCount(6)
  await page.fill('#client','Demo A');await page.fill('#product','Bags');await page.fill('#market','UK')
  for(const k of ['reach','fit','volume','power','reorder','pay'])await set(page,k,5)
  for(const k of ['fit','volume','power','pay'])await page.check('[data-known='+k+']')
  await page.click('.ship a');await page.fill('#from','Port A');await page.fill('#to','Port B')
  await page.fill('#freight','458');await page.click('[data-friend=no]');await page.click('#carry')
  await page.fill('#client','Demo B')
  await expect(page.locator('#copy')).toBeHidden()
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('radar-deal')))
  expect((await saved()).client).toBe('Demo A')
  await page.emulateMedia({media:'print'});await expect(page.locator('#paper')).toBeHidden()
  await page.emulateMedia({media:'screen'});await page.click('#undo-edit')
  await expect(page.locator('#client')).toHaveValue('Demo A')
  await page.fill('#client','Demo AA');await page.click('#correct-deal')
  await expect(page.locator('#next .verdict')).toHaveClass(/go/)
  await expect(page.locator('.ship')).toContainText('458')
  await page.fill('#client','Demo B');await page.fill('#market','Japan');await page.fill('#product','Tea')
  await page.locator('#replace-deal').press('Enter');await page.reload()
  expect(await saved()).toMatchObject({product:'Tea',market:'Japan',client:'Demo B',six:{},friend:'',from:'',to:''})
  expect(Object.keys((await saved()).known)).toHaveLength(0)
  await expect(page.locator('#hex .none')).toHaveCount(6)
  await page.click('.ship a');await expect(page.locator('#product')).toHaveValue('Tea')
  await page.click('#carry')
  for(const id of ['text','paper']){
    await expect(page.locator('#'+id)).not.toContainText(/458|Port A|Demo A/)
    await expect(page.locator('#'+id)).toContainText('Demo B')
  }
})

for (const lang of ['zh','en']) for (const width of [320,390,1440]) {
  test('unanswered payment keeps the verdict at ask · '+lang+' '+width, async ({page})=>{
    await page.setViewportSize({width,height:844})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto(R+'deal/?lang='+lang)
    const label=lang==='zh'?'先問清楚，再決定':'Ask more first'
    const question=lang==='zh'?'第一單，您希望怎麼付款？':'How would you like to pay for the first order?'
    const checkOpen=async()=>{
      await expect(page.locator('#progress')).toContainText('5 / 6')
      for(const selector of ['#next .verdict','.peek b','#paper .verdict']){
        await expect(page.locator(selector)).toHaveText(label)
        await expect(page.locator(selector)).toHaveClass(/ask/)
      }
      await expect(page.locator('#next .line')).toContainText(question)
      await expect(page.locator('#next .files a, #paper .files a')).toHaveCount(0)
      if(width<900) await expect(page.locator('.peek')).toBeVisible()
      await page.emulateMedia({media:'print'})
      await expect(page.locator('#paper .verdict')).toBeVisible()
      await page.emulateMedia({media:'screen'})
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    for(const k of ['reach','fit','volume','power','reorder']) await set(page,k,5)
    for(const k of ['fit','volume','power']) await page.check('[data-known='+k+']')
    await checkOpen()
    await set(page,'pay',5)
    await expect(page.locator('#next .verdict')).toHaveText(label)
    await page.check('[data-known=pay]')
    await expect(page.locator('#next .verdict')).toHaveClass(/go/)
    await set(page,'pay',0)
    await checkOpen()
    await page.reload()
    await checkOpen()
    await set(page,'pay',1)
    await expect(page.locator('#next .verdict')).toHaveClass(/hold/)
  })
}
