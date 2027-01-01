import { expect, test } from "@playwright/test";

const PAGE = "/prototype/trade-station/";
const CASES = ["jp-pet-bowl", "de-curtain", "ae-wallpaper", "us-carryon", "sg-backpack", "uk-umbrella", "au-flask", "us-tools"];
const STOPS = ["find", "contact", "sample", "deal", "make", "ship"];
const ANSWER = {
  title: "Tote bags to Australia", unit: "bags", port: "Sydney", currency: "Australian dollars",
  inputs: { goods: { v: 3, basis: "found", src: "s1" }, price: { v: 5 }, cbmPerUnit: { v: 0.002 }, shelf: { v: 30 }, tax: { v: 10 }, duty: { v: 5 }, fx: { v: 1.5 }, seaDays: { v: 20 } },
  companies: [
    { name: "<b>Sample Ltd</b>", buyer: "YES", category: "STRONG", imports: "YES", asia: "YES", facts: [{ t: "sells bags", src: "s1" }] },
    { name: "No source", buyer: "YES", facts: [] },
  ],
  sources: [{ id: "s1", title: "Example", url: "https://example.com/a", kind: "official" }],
};

for (const [width, lang] of [[1440, "zh"], [1440, "en"], [390, "zh"], [390, "en"], [320, "zh"]]) {
  test(`every case walks six stops · ${width} ${lang}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${PAGE}?lang=${lang}`);
    const thumbnails = page.locator('#cases [data-case] img')
    await expect(thumbnails).toHaveCount(CASES.length)
    const sources = await thumbnails.evaluateAll(images=>Promise.all(images.map(async image=>{
      await image.decode()
      return new URL(image.currentSrc).pathname
    })))
    expect(new Set(sources).size).toBe(CASES.length)
    await expect(page.locator('[data-case="us-tools"] img')).toHaveAttribute('src', /\/tools-800\.webp/)
    for (const id of CASES) {
      const chosen = page.locator(`[data-case=${id}]`);
      await chosen.click();
      await expect(chosen).toHaveAttribute("aria-pressed", "true");
      for (const stop of STOPS) {
        await page.locator(`nav [data-stop=${stop}]`).click();
        await expect(page.locator(`nav [data-stop=${stop}]`)).toHaveAttribute("aria-current", "step");
        await expect(page.locator(".three > section")).toHaveCount(3);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        if (lang === "en") expect(await page.locator("#app").innerText()).not.toMatch(/[\u3400-\u9fff]/);
      }
    }
    expect(errors).toEqual([]);
  });
}

for (const [width, lang] of [[1440, "zh"], [1440, "en"], [390, "zh"], [390, "en"]]) {
  test(`production comparison uses signed results and current route · ${width} ${lang}`, async ({ page }, testInfo) => {
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${PAGE}?lang=${lang}&case=jp-pet-bowl`);
    await page.locator("nav [data-stop=make]").click();
    const row = id => page.locator(`[data-route-result="${id}"]`);
    const values = () => page.locator(".route-result-value").allTextContents();
    const durations = () => page.locator(".route-result-days").allTextContents();
    const readGeometry = id => row(id).locator(".route-result-track").evaluate(svg => {
      const track = svg.getBoundingClientRect();
      const bar = svg.querySelector(".route-gain,.route-loss");
      const rect = bar.getBoundingClientRect();
      return { width: rect.width/track.width, start: (rect.left-track.left)/track.width,
        fill: getComputedStyle(bar).fill, track: track.width };
    });
    expect(await values()).toEqual(["+US$440", "+US$140", "−US$1,360"]);
    expect(await durations()).toEqual([25, 43, 109].map(n => n + (lang === "zh" ? " 天" : " days")));
    await expect(row("label")).toHaveAttribute("aria-current", "true");
    const plain = await readGeometry("plain"), label = await readGeometry("label"), redesign = await readGeometry("new");
    expect(plain.track).toBeGreaterThan(100);
    expect(plain.start).toBeCloseTo(.5, 2);
    expect(plain.width).toBeCloseTo(440/1360/2, 2);
    expect(label.width).toBeCloseTo(140/1360/2, 2);
    expect(redesign.start).toBeCloseTo(0, 2);
    expect(redesign.width).toBeCloseTo(.5, 2);
    expect(plain.fill).not.toBe(redesign.fill);
    await expect(page.locator(".route-comparison [style]")).toHaveCount(0);
    await page.locator(".route-comparison").screenshot({ path: testInfo.outputPath("production-compare.png") });
    await page.locator("[data-pick=route][data-v=new]").click();
    await expect(row("new")).toHaveAttribute("aria-current", "true");
    await expect(page.locator(".answer dd").first()).toHaveText("US$1,360");
    await expect(page.locator(".answer dt").first()).toHaveText(lang === "zh" ? "第一批會賠" : "First order loses");
    await expect(page.locator(".answer dd").nth(1)).toHaveText(lang === "zh" ? "109 天" : "109 days");
    await expect(page.locator("[data-at=make] .big")).toHaveText(lang === "zh" ? "109 天" : "109 days");
    expect(await values()).toEqual(["+US$440", "+US$140", "−US$1,360"]);
    await page.locator("nav [data-stop=deal]").click();
    await page.locator("[data-in=price]").fill("1.8");
    await page.locator("[data-in=price]").press("Tab");
    await page.locator("nav [data-stop=make]").click();
    expect(await values()).toEqual(["+US$640", "+US$340", "−US$1,160"]);
    await page.locator("#lang").click();
    await expect(row("new").locator(".route-result-days")).toHaveText(lang === "zh" ? "109 days" : "109 天");
    await expect(row("new")).toHaveAttribute("aria-current", "true");
    expect(await values()).toEqual(["+US$640", "+US$340", "−US$1,160"]);
    expect(await durations()).toEqual([25, 43, 109].map(n => n + (lang === "zh" ? " days" : " 天")));
    await page.locator("nav [data-stop=deal]").click();
    await page.locator("[data-in=price]").fill("1.16");
    await page.locator("[data-in=price]").press("Tab");
    await page.locator("nav [data-stop=make]").click();
    await expect(row("plain").locator(".route-result-value")).toHaveText("US$0");
    const zero = await readGeometry("plain");
    expect(zero.width).toBe(0);
    for (const [qty, text, cls] of [[1001, "+US$0.27", ".route-gain"], [999, "−US$0.27", ".route-loss"]]) {
      await page.locator("nav [data-stop=deal]").click();
      await page.locator("[data-in=qty]").fill(String(qty));
      await page.locator("[data-in=qty]").press("Tab");
      await page.locator("nav [data-stop=make]").click();
      await expect(row("plain").locator(".route-result-value")).toHaveText(text);
      await expect(row("plain").locator(cls)).toHaveCount(1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test("decisions move the answer and survive a language change", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&case=de-curtain`);
  const answer = page.locator(".answer h1");
  await page.locator("[data-co]").first().click();
  await expect(page.locator("nav .is-done")).toHaveCount(0);
  await page.locator("[data-ans=asia][data-v=YES]").click();
  await expect(answer).toContainText("可以聯絡");
  await page.locator("nav [data-stop=contact]").click();
  await page.locator("[data-pick=contact]").last().click();
  await page.locator("nav [data-stop=sample]").click();
  await page.locator("[data-pick=sample]").first().click();
  await page.locator("nav [data-stop=deal]").click();
  await page.locator("[data-in=price]").fill("5");
  await page.locator("[data-in=price]").press("Tab");
  await expect(answer).toContainText("先別答應");
  const money = await page.locator(".answer dd").first().innerText();
  await page.locator("#lang").click();
  await expect(answer).toContainText("Do not agree yet");
  await expect(page.locator("[data-in=price]")).toHaveValue("5");
  await expect(page.locator(".answer dd").first()).toHaveText(money);
  await expect(page.locator("nav .is-done")).toHaveCount(3);
  await page.locator("[data-in=qty]").fill("150");
  await page.locator("[data-in=qty]").press("Tab");
  await expect(answer).toContainText("at least 200");
  await page.locator("[data-in=qty]").fill("600");
  await page.locator("[data-in=qty]").press("Tab");
  await page.locator("[data-in=qty]").fill("0");
  await page.locator("[data-in=qty]").press("Tab");
  await expect(page.locator("[data-in=qty]")).toHaveValue("600");
});

test("own product: paste an answer from any AI, or use a key that is never kept", async ({ page }) => {
  const outside = [];
  page.on("request", (r) => { if (!new URL(r.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/) && r.url().startsWith("http")) outside.push(new URL(r.url()).hostname); });
  await page.route("https://generativelanguage.googleapis.com/**", (r) => r.fulfill({ json: { candidates: [{ content: { parts: [{ text: JSON.stringify(ANSWER) }] } }] } }));
  await page.goto(`${PAGE}?lang=en`);
  const mine = page.locator("#mine");
  await page.locator("#new").click();
  await page.locator("[data-q-research]").click();
  await expect(page.locator("#prompt")).toBeHidden();
  await mine.locator("[name=product]").fill("tote bags");
  await mine.locator("[name=market]").fill("Australia");
  await mine.locator("[name=answer]").fill("Sorry, I cannot do that");
  await mine.locator("#take").click();
  await expect(page.locator("#mineSay")).toContainText("No JSON");
  await mine.locator("[name=answer]").fill("Here you go:\n```json\n" + JSON.stringify(ANSWER) + "\n```");
  await mine.locator("#take").click();
  await expect(mine).toBeHidden();
  await expect(page.locator("#say")).toContainText("no source: 1");
  await expect(page.locator(".cos > li")).toHaveCount(1);
  await expect(page.locator(".cos b b")).toHaveCount(0);
  expect(outside).toEqual([]);
  await page.locator("#new").click();
  await page.locator("[data-q-research]").click();
  await mine.locator("details summary").click();
  await mine.locator("[name=key]").fill("SECRET-KEY");
  await mine.locator("#go").click();
  await expect(mine).toBeHidden();
  await expect(mine.locator("[name=key]")).toHaveValue("");
  expect(new Set(outside)).toEqual(new Set(["generativelanguage.googleapis.com"]));
  expect(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie, location.href]))).not.toContain("SECRET-KEY");
  expect(await page.evaluate(() => fetch("https://example.com/").then(() => "reached", () => "blocked"))).toBe("blocked");
});

test("a saved case opens again, and a broken file changes nothing", async ({ page }) => {
  await page.goto(`${PAGE}?lang=en&case=uk-umbrella`);
  await page.locator("[data-co]").first().click();
  const [file] = await Promise.all([page.waitForEvent("download"), page.locator("#save").click()]);
  const path = await file.path();
  await page.locator("[data-case=us-carryon]").click();
  await expect(page.locator(".say small")).toContainText("Carry-on");
  await page.locator("#file").setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.locator("#say")).toContainText("did not open");
  await expect(page.locator(".say small")).toContainText("Carry-on");
  await page.locator("#file").setInputFiles({ name: "good.json", mimeType: "application/json", buffer: (await import("node:fs")).readFileSync(path) });
  await expect(page.locator(".say small")).toContainText("umbrellas");
  await expect(page.locator("[data-co][aria-pressed=true]")).toHaveCount(1);
});

for (const lang of ["zh", "en"]) {
  test(`the station can be reached from the homepage, the business page and a finished talk · ${lang}`, async ({ page }) => {
    for (const path of [`/?lang=${lang}`, `/?lang=${lang}&view=business`]) {
      await page.goto(path);
      await expect(page.locator(`a[href="${PAGE}?lang=${lang}"]`)).toHaveCount(1);
    }
    await page.goto(`/prototype/trade-radar/?guide=0&lang=${lang}&product=de`);
    const talk = page.locator(".buyer-rehearsal:visible");
    await page.locator("[data-ez=finished]").click();
    await page.locator("#steps [data-step-do=talk]").click();
    await talk.locator("[data-rh-reply]").first().click();
    await talk.locator("[data-rh-reply]").first().click();
    await talk.locator(".door-station").click();
    await expect(page).toHaveURL(new RegExp(`trade-station/\\?lang=${lang}&case=de-curtain$`));
    await expect(page.locator("[data-case=de-curtain]")).toHaveAttribute("aria-pressed", "true");
  });
}

for(const width of [390,1440])for(const lang of ['zh','en'])test('approval and station position '+width+lang,async({page})=>{
  await page.setViewportSize({width,height:width===390?844:900})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(PAGE+'?case=jp-pet-bowl&lang='+lang+'&stop=make')
  const go=s=>page.locator('nav [data-stop='+s+']').press('Enter')
  const box=page.locator('[data-approved]')
  await expect(page.locator('article h2')).toBeInViewport()
  await expect(box).toBeDisabled()
  await go('find');await page.click('[data-co="0"]')
  await go('sample');await page.click('[data-pick=sample][data-v=answer]')
  await go('make');await expect(page.locator('article h2')).toBeInViewport()
  await expect(page.locator('[data-pick=route]').first()).toBeInViewport()
  await box.check()
  await page.click('[data-pick=route][data-v=label]');await expect(box).toBeChecked()
  await page.click('#lang');await expect(page.locator('html')).toHaveAttribute('lang',lang==='zh'?'en':'zh-Hant')
  await expect(box).toBeChecked()
  const [file]=await Promise.all([page.waitForEvent('download'),page.click('#save')])
  const saved=JSON.parse((await import('node:fs')).readFileSync(await file.path()))
  const reopen=async x=>page.setInputFiles('#file',{name:'case.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(x))})
  await page.click('[data-pick=route][data-v=plain]');await expect(box).not.toBeChecked()
  await page.click('[data-pick=route][data-v=label]');await expect(box).not.toBeChecked()
  await expect(page.locator('article .review-note')).toBeVisible()
  await reopen(saved);await page.waitForSelector('[data-case][aria-pressed=true]',{state:'detached'});await go('make')
  await expect(box).toBeChecked()
  await go('find');await page.click('[data-co="1"]');await go('make');await expect(box).not.toBeChecked()
  delete saved.choices.approval
  await reopen(saved);await expect(page.locator('.answer .review-note')).toBeVisible()
  await go('make');await expect(box).not.toBeChecked()
  await box.check();await go('sample');await page.click('[data-pick=sample][data-v=send]')
  await go('make');await expect(box).not.toBeChecked()
  await expect(page.locator('article h2')).toBeFocused()
})

for (const [width, lang] of [[1440, "zh"], [1440, "en"], [390, "zh"], [390, "en"], [320, "zh"]]) {
  test(`case backup reminder explains JSON and PDF · ${width} ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${PAGE}?lang=${lang}&case=us-tools`);
    await expect(page.locator('[data-case="us-tools"]')).toHaveAttribute("aria-pressed", "true");
    const notice = page.locator("#backupNotice");
    await expect(notice).toBeHidden();
    await expect(page.locator("#open")).toHaveText(lang === "zh" ? "匯入案件備份" : "Import backup");
    await expect(page.locator("#print")).toHaveText(lang === "zh" ? "列印／PDF" : "Print / PDF");
    const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#save").click()]);
    expect(download.suggestedFilename()).toMatch(/^us-tools-.*\.json$/);
    const path = await download.path();
    const saved = JSON.parse((await import("node:fs")).readFileSync(path, "utf8"));
    expect(saved.id).toBe("us-tools");
    await expect(notice).toBeVisible();
    await expect(page.locator("#backupMessage")).toContainText(".json");
    await expect(page.locator("#backupMessage")).toContainText(lang === "zh" ? "匯入案件備份" : "Import backup");
    await expect(page.locator("#backupMessage")).toContainText("PDF");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator("#lang").click();
    await expect(page.locator("#backupMessage")).toContainText(lang === "zh" ? "Import backup" : "匯入案件備份");
    await page.locator("#backupDismiss").click();
    await expect(notice).toBeHidden();
    await expect(page.locator("#save")).toBeFocused();
    await page.locator("#file").setInputFiles({ name: download.suggestedFilename(), mimeType: "application/json", buffer: (await import("node:fs")).readFileSync(path) });
    await expect(page.locator("#say")).toContainText(lang === "zh" ? "Opened." : "已打開");
    await expect(notice).toBeHidden();
  });
}
