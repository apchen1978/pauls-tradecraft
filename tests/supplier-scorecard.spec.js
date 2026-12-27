import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { expect, test } from "@playwright/test";

const ROOT = resolve("public");
const SHOTS = resolve(tmpdir(), "supplier-scorecard-copy-structure-2026-12-06");
const JUDGMENT = {
  zh: [
    "品質、交期、價格是基本面，缺一不用談；其中品質放最前面，因為我最怕退換貨和賠償。",
  ],
  en: [
    "Quality, delivery and price are the baseline; if one is missing, there is nothing to discuss. Quality comes first, because returns and compensation are what I fear most.",
  ],
};

const TYPES = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8", ".webp":"image/webp", ".png":"image/png" };
let server, base;
test.beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url || "/", "http://localhost"); let path = decodeURIComponent(url.pathname); if (path.endsWith("/")) path += "index.html";
    const file = resolve(ROOT, `.${path}`);
    if (!file.startsWith(ROOT) || !existsSync(file) || statSync(file).isDirectory()) { res.statusCode=404;res.end("not found");return; }
    res.setHeader("Content-Type", TYPES[extname(file)] || "application/octet-stream");res.end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done)); base=`http://127.0.0.1:${server.address().port}/prototype/supplier-scorecard/`;
});
test.afterAll(() => server.close());

const profiles = [
  ["steady-replenishment", "A", "B"],
  ["new-product-trial", "B", "A"],
  ["price-sensitive", null, "A"],
];

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`supplier scorecard ${lang} ${width}: first-screen choices and responsive workbench`, async ({ page }) => {
      const problems=[];
      page.on("pageerror",error=>problems.push(error.message));
      page.on("console",message=>{if(message.type()==="error")problems.push(message.text());});
      page.on("response",response=>{if(response.status()>=400&&!/favicon/.test(response.url()))problems.push(`${response.status()} ${response.url()}`);});
      await page.setViewportSize({width,height:width===390?844:900});
      await page.goto(`${base}?lang=${lang}`);
      await expect(page.locator("html")).toHaveAttribute("lang",lang==="zh"?"zh-Hant":"en");
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator(".contrast-card.naive")).toContainText("C");
      await expect(page.locator("[data-copy=naiveWinner]")).toHaveText(lang==="zh"?"新廠 · 只看分數排第一":"New factory · #1 on score alone");
      await expect(page.locator(".contrast-card.formal")).toContainText(lang==="zh"?"待補證據":"Evidence pending");
      await expect(page.locator("#contrast-context")).toHaveText(lang==="zh"?"（以價格敏感型為例）":"(Price-sensitive scenario shown)");
      await expect(page.locator("#hero-primary")).toContainText("A");
      await expect(page.locator("[data-copy=defaultScenario]")).toHaveText(lang==="zh"?"目前情境：穩定補貨型（預設）":"Current scenario: Steady replenishment (default)");
      await expect(page.locator("#levers-list li")).toHaveCount(3);
      await expect(page.locator("#levers-list h4")).toContainText("A");
      await expect(page.locator("#supplier-contact-link")).toHaveText(lang==="zh"?"回到作品集":"Back to the portfolio");
      await expect(page.locator("#supplier-contact-link")).toHaveAttribute("href",`/?lang=${lang}#selected-works`);
      await expect(page.locator(".supplier-portraits")).toHaveCount(0);
      await expect(page.locator("[data-pick]")).toHaveCount(3);
      const bounds=await page.locator("#round-skip").boundingBox();
      expect(bounds.y+bounds.height).toBeLessThanOrEqual(width===390?844:900);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBe(0);
      for (const image of await page.locator("#round-cards img").all()) {
        expect(await image.evaluate(img => img.complete && img.naturalWidth > 0)).toBeTruthy();
      }
      await page.locator("#round-skip").click();
      await expect(page.locator("#hero-backup")).toBeInViewport();
      await page.evaluate(() => window.scrollTo({top:0,behavior:"instant"}));
      await expect(page.locator("#flip-title")).toContainText(lang==="zh"?"翻盤":"change");
      await expect(page.locator("#reevaluate-list li")).toHaveCount(1);
      await expect(page.locator("#reevaluate-list")).toContainText(lang==="zh"?"目前情境沒有會改變第一名的待補證據。":"No pending evidence changes the leader in this scenario.");
      await expect(page.locator("#paul-judgment")).toBeVisible();
      await expect(page.locator("#paul-judgment-title")).toHaveText(lang==="zh"?"Paul 的經驗判斷":"Paul's judgment");
      await expect(page.locator("#paul-judgment-label")).toHaveText(lang==="zh"?"經驗判斷，不是數據":"Experience-based judgment, not data");
      await expect(page.locator("#paul-judgment-statements li")).toHaveText(JUDGMENT[lang]);
      expect(await page.locator("#paul-judgment").evaluate((node) => node.previousElementSibling?.id === "decision" && node.nextElementSibling?.classList.contains("supplier-contact"))).toBe(true);
      expect(await page.locator("#sensitivity-list .sensitivity-item").count()).toBeGreaterThan(0);
      expect(problems).toEqual([]);
      mkdirSync(SHOTS,{recursive:true});
      await page.locator("img").evaluateAll((images) => images.forEach((image) => { image.loading = "eager"; }));
      await page.locator("img").evaluateAll((images) => Promise.all(images.map((image) => image.decode().catch(() => {}))));
      await page.screenshot({path:resolve(SHOTS,`${lang}-${width}-full.png`),fullPage:true});
      await page.locator("#paul-judgment").screenshot({path:resolve(SHOTS,`${lang}-${width}-judgment-card.png`)});
      await page.screenshot({path:resolve(SHOTS,`${lang}-${width}-hero.png`)});
      await page.locator("#flip").scrollIntoViewIfNeeded();
      await page.screenshot({path:resolve(SHOTS,`${lang}-${width}-flip.png`)});
    });
  }
}

test("supplier scorecard: scenarios, weights, sensitivity toggles and evidence references work", async ({page})=>{
  await page.setViewportSize({width:1440,height:900});await page.goto(`${base}?lang=zh`);
  for(const [id,primary,backup] of profiles){
    await page.locator(".profile-button").filter({hasText:id==="steady-replenishment"?"穩定補貨型":id==="new-product-trial"?"新品試單型":"價格敏感型"}).click();
    await expect(page.locator(".profile-button[aria-pressed=true]")).toHaveCount(1);
    await expect(page.locator("#hero-primary")).toContainText(primary??"待補證據");
    await expect(page.locator("#hero-backup")).toContainText(backup);
    await expect(page.locator("[data-copy=defaultScenario]")).toContainText(id==="steady-replenishment"?"穩定補貨型（預設）":id==="new-product-trial"?"新品試單型":"價格敏感型");
    await expect(page.locator("#levers-list li")).toHaveCount(3);
    await expect(page.locator("#levers-list h4")).toContainText(primary??backup);
  }
  await page.locator(".profile-button").first().click();
  await page.locator(".weights summary").click();
  await page.locator(".weight-row input").first().focus();await page.keyboard.press("ArrowRight");
  await expect(page.locator(".profile-button[aria-pressed=true]")).toHaveCount(0);
  await expect(page.locator("[data-copy=defaultScenario]")).toHaveText("目前情境：自訂權重");
  await page.locator(".profile-button").filter({hasText:"價格敏感型"}).click();
  const flip=page.locator(".sensitivity-item").first();
  await flip.locator("input").first().check();
  await expect(page.locator("#hero-primary")).toContainText("C");
  await expect(page.locator("#hero-primary")).toContainText("尚未定案 · C 待補證據");
  await expect(page.locator("#evidence-cards .supplier-card").nth(2)).toContainText("待核實");
  await page.locator("#evidence-cards .supplier-card").nth(2).locator(".evidence-tag.unknown").first().click();
  await expect(page.locator("#evidence-dialog")).toContainText("示範待核實紀錄");
  await expect(page.locator("#evidence-dialog")).toContainText("尚待獨立核實，不能視為通過證據");
  await page.locator("#evidence-dialog [value=close]").click();
});

for (const lang of ["zh", "en"]) {
  test(`supplier scorecard: synthetic evidence records stay populated and distinguish missing proof in ${lang}`, async ({page}) => {
    await page.goto(`${base}?lang=${lang}`);
    const tags = page.locator("#evidence-cards .evidence-tag, #evidence-cards .gate-status");
    await expect(tags).toHaveCount(27);
    for (const index of [0, 6, 20, 26]) {
      await tags.nth(index).click();
      await expect(page.locator("#evidence-dialog-title")).not.toBeEmpty();
      await expect(page.locator("#evidence-dialog-copy")).not.toBeEmpty();
      await expect(page.locator("#evidence-dialog-copy")).toContainText(lang === "zh" ? "示範" : "Example");
      await page.locator("#evidence-dialog [value=close]").click();
    }
    const unknown = page.locator("#evidence-cards .supplier-card").nth(2).locator(".evidence-tag.unknown").first();
    await unknown.click();
    await expect(page.locator("#evidence-dialog-copy")).toContainText(lang === "zh" ? "不能視為通過證據" : "not independently verified or passing evidence");
    mkdirSync(SHOTS,{recursive:true});
    await page.locator("#evidence-dialog").screenshot({path:resolve(SHOTS,`${lang}-missing-evidence.png`)});
    await page.locator("#evidence-dialog [value=close]").click();
  });
}

test("supplier scorecard: three default negotiation topics exist before JavaScript runs", async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false});
  const page = await context.newPage();
  await page.goto(`${base}?lang=zh`);
  await expect(page.locator("[data-copy=leversTitle]")).toHaveText("三個議價點");
  await expect(page.locator("#levers-list li")).toHaveText([
    "與大廠談最小訂量與試單安排。",
    "與大廠談付款條件。",
    "與大廠確認模具歸屬。",
  ]);
  await context.close();
});

test("supplier scorecard: the brand-strength layer and the market-position switches are gone", async ({page}) => {
  for (const lang of ["zh","en"]) {
    await page.goto(`${base}?lang=${lang}`);
    await expect(page.locator("#buyer-position")).toHaveCount(0);
    await expect(page.locator(".brand-box")).toHaveCount(0);
    await expect(page.locator(".commitment-line")).toHaveCount(0);
    await expect(page.locator("#paul-judgment-statements li")).toHaveCount(1);
    const text = await page.evaluate(() => document.body.innerText);
    expect(text).not.toMatch(lang==="zh" ? /品牌力|通路或高精尖|押注/ : /brand strength|Channel or high-end|heavy bet/i);
  }
});

test("supplier scorecard: human confirmation, conditional trial scope and visible Paul card",async({page})=>{
  await page.goto(`${base}?lang=zh`);
  await page.locator(".profile-button").filter({hasText:"價格敏感型"}).click();
  await expect(page.locator("#decision-summary")).toContainText("只做打樣與證據查核；門檻轉為通過前不下正式採購單。");
  await page.locator("#human-confirm").click();
  await expect(page.locator("#confirm-status")).toContainText("已由人決定");
  await expect(page.locator("#paul-judgment")).toBeVisible();
  await page.locator('[data-lang="en"]').click();
  await expect(page).toHaveURL(/lang=en/);
  await expect(page.locator("#decision-summary")).toContainText("place no formal purchase order");
  await expect(page.locator("#paul-judgment-statements li")).toHaveText(JUDGMENT.en);
});

test("supplier scorecard: public copy stays within site rules",async({page})=>{
  await page.goto(`${base}?lang=en`);const text=await page.locator("body").innerText();
  expect(text).not.toMatch(/\bROI\b|\bguarantee(?:d)?\b|former role|老板|老闆|中间层|中間層|A2A|CDD|延米/i);
  expect(text).not.toMatch(/\b(?:Apple|Microsoft|Google|OpenAI|Samsung|Nvidia|TSMC|Intel|Sony)\b|蘋果|微軟|谷歌|三星|台積電/i);
  expect(text).toMatch(/decision-maker/i);
});

test("supplier scorecard: switching to the price-sensitive scenario updates the label, the recommendation and the hint together", async ({ page }) => {
  for (const lang of ["zh", "en"]) {
    await page.goto("/prototype/supplier-scorecard/?lang=" + lang);
    await expect(page.locator(".answer-hint")).toContainText(lang === "zh" ? "這裡是預設情境" : "this is the default scenario");
    await page.locator("#profile-controls button").nth(2).click();
    await expect(page.locator("[data-copy=defaultScenario]")).toContainText(lang === "zh" ? "價格敏感型" : "Price-sensitive");
    await expect(page.locator("#hero-primary")).toContainText(lang === "zh" ? "尚未定案" : "Undecided");
    await expect(page.locator("#hero-primary")).toContainText(lang === "zh" ? "待補證據" : "Evidence pending");
    await expect(page.locator(".answer-hint")).toContainText(lang === "zh" ? "同一個情境" : "the same one as the contrast");
    await expect(page.locator(".answer-hint")).not.toContainText(lang === "zh" ? "預設情境" : "default scenario");
    await page.locator("#profile-controls button").nth(1).click();
    await expect(page.locator(".answer-hint")).toContainText(lang === "zh" ? "你選的情境" : "scenario you picked");
  }
});

for (const lang of ["zh", "en"]) {
  test(`supplier challenge: choose, check evidence, reconsider and reset (${lang})`, async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await page.goto(`${base}?lang=${lang}`);
    for (const id of ["A","B","C"]) {
      await page.locator(`[data-pick="${id}"]`).click();
      await expect(page.locator(".initial-pick")).toHaveAttribute("data-pick",id);
      await expect(page.locator("#round-cards")).toContainText("5/5");
      await page.locator('[data-pick="A"]').click();
      await expect(page.locator(".round-verdict h2")).toContainText("A");
      await expect(page.locator("#page-title")).toContainText(id);
      await page.locator("#round-reset").click();
      await expect(page.locator("#round")).toHaveAttribute("data-stage","pick");
    }
  });
}
test("assumptions keep the active scenario and every custom weight", async ({page}) => {
  await page.goto(base+"?lang=zh");
  const weights = () => page.locator(".weight-row input").evaluateAll(inputs=>inputs.map(input=>input.value));
  for (let i=0;i<4;i++) {
    await page.locator(".profile-button").nth(i%3).click();
    if (i===3) {
      await page.locator(".weights summary").click();
      await page.locator(".weight-row input").first().press("ArrowRight");
    }
    const label = page.locator("[data-copy=defaultScenario]");
    const scenario = await label.innerText(), prior = await weights();
    const bars = page.locator("#rank-bars"), original = await bars.innerText();
    const switches = page.locator(".sensitivity-item").first().locator("input");
    await switches.first().check();
    await expect(page.locator("#hero-primary")).toContainText(["A","B","尚未定案 · C 待補證據","A"][i]);
    expect(await bars.innerText()).not.toEqual(original);
    await expect(label).toHaveText(scenario);
    expect(await weights()).toEqual(prior);
    await switches.last().check();
    await expect(switches.first()).not.toBeChecked();
    await expect(label).toHaveText(scenario);
    expect(await weights()).toEqual(prior);
    await switches.last().uncheck();
    expect(await bars.innerText()).toEqual(original);
    if (i===3) {
      await page.locator("[data-pick=C]").click();
      await page.locator("[data-lang=en]").click();
      await page.locator("[data-pick=B]").click();
      await expect(page.locator("#page-title")).toContainText("C to B");
      expect(await weights()).toEqual(prior);
    }
  }
});

// Review replies are untrusted notes. They must never become verified scores.
for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`supplier review: copy, validate, confirm and export (${lang}, ${width})`, async ({page}) => {
      const zh = lang === "zh";
      await page.setViewportSize({width, height: width === 390 ? 844 : 900});
      await page.addInitScript(() => {
        Object.defineProperty(navigator, "clipboard", {value:{writeText: async value => { window.lastCopy = value; }}});
      });
      await page.goto(base + "?lang=" + lang);
      await expect(page.locator("#review-download")).toBeHidden();
      await page.locator("#profile-controls button").nth(2).click();
      await page.locator("#custom-compare summary").click();
      await page.locator('[data-cf="name"]').first().fill("PRIVATE");
      await page.locator('[data-cf="cert"]').first().selectOption("fail");
      await page.locator("#custom-compare summary").click();
      await page.locator("#review-product").fill("Curtains");
      await page.locator("#review-copy").click();
      const brief = await page.evaluate(() => window.lastCopy);
      expect(brief).toContain(zh ? "價格敏感型" : "Price-sensitive");
      expect(brief).toContain(zh ? "認證 未通過" : "Certification fail");
      expect(brief).toContain("Curtains");
      expect(brief).not.toContain("PRIVATE");
      const decision = await page.locator("#decision-summary").innerText();
      await page.locator("#review-return summary").click();
      await page.locator("#review-demo").click();
      await expect(page.locator("#review-items section")).toHaveCount(3);
      await expect(page.locator("#review-error")).toContainText(zh ? "示範資料" : "Sample data");
      await expect(page.locator("#review-items")).toContainText(zh ? "示範證書" : "Sample certificate");
      await page.locator("#review-clear").click();
      const input = page.locator("#review-input");
      await expect(input).toHaveValue("");
      await input.fill("F1 | Cert | check | annex | request\nF9 | wrong");
      await page.locator("#review-parse").click();
      await expect(page.locator("#review-error")).toContainText("2");
      await expect(page.locator("#review-results")).toBeHidden();
      await input.fill("F1 | Cert | <img src=x> | | request\nF2｜Quality｜check｜annex｜follow up");
      await page.locator("#review-parse").click();
      await expect(page.locator("#review-items img")).toHaveCount(0);
      await expect(page.locator("#review-items")).toContainText(zh ? "待補來源" : "Source needed");
      await expect(page.locator("#review-items")).toContainText(zh ? "未提供資料" : "No entry");
      await expect(page.locator("#review-export")).toBeDisabled();
      await page.locator("#review-confirm").check();
      await page.locator("#review-export").click();
      expect(await page.evaluate(() => window.lastCopy)).toContain("follow up");
      await expect(page.locator("#decision-summary")).toHaveText(decision, {useInnerText:true});
      await input.fill("changed");
      await expect(page.locator("#review-confirm")).not.toBeChecked();
      await page.locator("#review-team summary").click();
      const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#review-download").click()]);
      const data = JSON.parse(readFileSync(await download.path(), "utf8"));
      expect(data).toMatchObject({language:lang, prompt:brief, requiresHumanReview:true});
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
}

test("supplier review: manual copy and language change", async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {value:undefined}));
  await page.goto(base + "?lang=zh");
  await page.locator("#review-product").fill("Sample");
  await page.locator("#review-copy").click();
  await expect(page.locator("#review-status")).toContainText("手動");
  await page.locator('[data-lang="en"]').click();
  await expect(page.locator("#review-brief")).toHaveValue(/Steady replenishment · Sample/);
});

for (const lang of ["zh","en"]) {
  test("initial choice tests price and certification in isolation · " + lang, async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await page.goto(base + "?lang=" + lang);
    const desk = await page.locator("#decision-summary").textContent();
    const pick = key => page.locator('[data-test-case="' + key + '"]').click();
    const result = page.locator("#round-outcome strong");
    await page.locator('[data-pick="C"]').click();
    await expect(result).toContainText("· A");
    await pick("price");
    await expect(result).toContainText(lang === "zh" ? "暫不定案" : "No lead");
    await pick("pass");
    await expect(result).toContainText("· C");
    await expect(page.locator("#round-outcome")).toContainText(lang === "zh" ? "未查驗文件" : "No documents verified");
    await pick("fail");
    await expect(result).toContainText("· A");
    await pick("pending");
    await expect(result).toContainText(lang === "zh" ? "暫不定案" : "No lead");
    expect(await page.locator("#decision-summary").textContent()).toBe(desk);
    await page.locator("#round-reset").click();
    await expect(page.locator("#round-test")).toBeHidden();
    await page.locator('[data-pick="B"]').click();
    await expect(page.locator('[data-test-case="steady"]')).toHaveAttribute("aria-pressed","true");
  });
}

for (const lang of ["zh", "en"]) {
  test("score assumptions never clear certification or approve C · " + lang, async ({page}) => {
    const zh = lang === "zh";
    await page.goto(base + "?lang=" + lang);
    await page.locator('[data-pick="C"]').click();
    await page.locator('[data-test-case="price"]').click();
    await page.locator('[data-test-case="pass"]').click();
    await expect(page.locator("#round-outcome strong")).toContainText("· C");
    await page.locator("#profile-controls button").nth(2).click();
    const switches = page.locator(".sensitivity-item").first().locator("input");
    await switches.first().check();
    await expect(page.locator("#hero-primary")).toContainText(zh ? "尚未定案" : "Undecided");
    await expect(page.locator("#decision-summary .role-name").first()).toHaveText(zh ? "待補證據" : "Evidence pending");
    await expect(page.locator("#scenario-result")).toContainText(zh ? "分數排名第一" : "ranks first on score");
    await expect(page.locator("#reevaluate-list")).toContainText(zh ? "認證" : "certification");
    await expect(page.locator(".trial-scope")).toContainText(zh ? "不下正式採購單" : "no formal purchase order");
    await page.locator("#human-confirm").click();
    await expect(page.locator("#confirm-status")).toContainText(zh ? "尚未指定主廠" : "No primary supplier");
    await switches.last().check();
    await expect(page.locator("#hero-primary")).toContainText("A ·");
    await expect(page.locator("#confirm-status")).toBeHidden();
    await switches.last().uncheck();
    await expect(page.locator("#hero-primary")).toContainText(zh ? "待補證據" : "Evidence pending");
    await expect(page.locator("#round-outcome strong")).toContainText("· C");
  });
}

test("built scorecard versions its stylesheet, entry point and module imports by content", () => {
  const folder = "prototype/supplier-scorecard";
  for (const [parent, files] of [["index.html", ["styles.css","app.js","performance.css"]], ["app.js", ["model.js","content.js","review.js","performance-ui.js","performance.js"]], ["performance-ui.js", ["model.js","performance.js"]]]) {
    const source = readFileSync(resolve(ROOT,folder,parent),"utf8");
    const built = readFileSync(resolve("dist",folder,parent),"utf8");
    expect(built).not.toContain("?v=auto");
    for (const file of files) {
      expect(source).toContain(file + "?v=auto");
      // How the code is made is tested in scripts/verify-asset-versions.mjs.
      expect(built).toMatch(new RegExp(file.replace(".", "\\.") + "\\?v=[0-9a-f]{10}[\"']"));
    }
  }
});

for (const lang of ["zh", "en"]) {
  test(`short phone shows all three initial factory choices · ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 659 });
    await page.goto(`${base}?lang=${lang}`);
    const cards = page.locator("#round [data-pick]");
    await expect(cards).toHaveCount(3);
    await page.evaluate(() => document.fonts.ready);
    for (const card of await cards.all()) {
      await expect(card).toBeInViewport({ ratio: 1 });
      expect((await card.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.locator('[data-pick="C"]').click();
    await expect(page.locator("#round")).toHaveAttribute("data-stage", "review");
    await expect(page.locator("#round-outcome")).toContainText(lang === "zh" ? "認證" : "certification");
  });
}

for (const lang of ["zh","en"]) for (const width of [390,1440]) {
  test(`reviewed batches hold an order without replacing gate evidence · ${lang} ${width}`, async ({page})=>{
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.setViewportSize({width,height:width===390?844:900});
    await page.goto(base+"?lang="+lang);
    const at = selector => page.locator(selector);
    const lead = at("#hero-primary");
    const open = () => at("#history-open").click();
    const apply = () => at("#history-apply").click();
    const hold = lang==="zh" ? "履約待複核" : "On hold";
    const pending = lang==="zh" ? "待補證據" : "Evidence pending";
    const ranking = await at("#rank-bars").textContent();
    await at("#human-confirm").click();
    await open();
    await expect(at("#history-tasks b")).toHaveCount(3);
    await at("#history-clean").click();
    await expect(at("#history-verdict")).toHaveAttribute("data-hold","false");
    await at("#history-close").click();
    await expect(at("#confirm-status")).toBeVisible();
    await open();
    await at("#history-roll").click();
    await expect(at("#batch-0-0")).toHaveValue("5");
    await expect(at("#batch-1-0")).toHaveValue("12");
    await expect(at("#history-apply")).toBeDisabled();
    await at("#batch-2-0").fill("0");
    await at("#batch-2-1").fill("101");
    await at("#batch-2-2").fill("0");
    await expect(at("#history-apply")).toBeDisabled();
    await at("#batch-2-1").fill("0.5");
    await expect(at("#history-tasks b")).toHaveCount(1);
    await at("#history-reset").click();
    await apply();
    await expect(lead).toContainText(hold);
    await expect(at("#confirm-status")).toBeHidden();
    await expect(at("#hero-conditional")).toContainText("C");
    await expect(at("#decision-summary .role-name").first()).toHaveText(pending);
    expect(await at("#rank-bars").textContent()).toBe(ranking);
    await page.reload();
    await expect(lead).toContainText(hold);
    await at('[data-pick="A"]').click();
    await expect(at("#round-outcome strong")).not.toContainText("· A");
    await at('[data-pick="A"]').click();
    await expect(at(".round-verdict h2")).toContainText(lang==="zh"?"暫不定案":"No lead");
    await at("#profile-controls button").nth(1).click();
    await expect(lead).toContainText("B ·");
    await expect(at("#hero-backup")).not.toContainText("A ·");
    await at("#profile-controls button").nth(2).click();
    await open();
    await at("[data-factory=C]").click();
    await at("#history-clean").click();
    await expect(at("#history-verdict")).toHaveAttribute("data-hold","true");
    await apply();
    await expect(lead).toContainText(pending);
    await expect(at("#decision-summary .role-name").first()).toHaveText(pending);
    await at("#profile-controls button").first().click();
    await open();
    await at("#history-clean").click();
    await expect(at("#history-verdict")).toHaveAttribute("data-hold","true");
    await at("#history-resolved").check();
    await apply();
    await expect(lead).not.toContainText(hold);
    await expect(lead).toContainText("A ·");
    await open();
    await at("#history-remove").click();
    await expect(lead).toContainText("A ·");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    expect(errors).toEqual([]);
  });
}

for (const lang of ["zh","en"]) for (const width of [390,1440]) {
  test(`oldest complaint stays open until confirmed and reviewed · ${lang} ${width}`, async ({browser}, testInfo) => {
    const page = await browser.newPage({viewport:{width,height:width===390?844:900},hasTouch:width===390});
    const at = selector => page.locator(selector);
    const click = selector => width===390 ? at(selector).tap() : at(selector).click();
    const hold = lang==="zh" ? "履約待複核" : "On hold";
    const warning = lang==="zh" ? "先前客訴尚未確認結案" : "Earlier complaints still need closure confirmation";
    const lead = at("#hero-primary");
    const verdict = at("#history-verdict");
    const resolved = at("#history-resolved");
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(base+"?lang="+lang);
    const ranking = await at("#rank-bars").textContent();
    await click("#history-open");
    await click("#history-clean");
    await at("#batch-0-2").fill("1");
    await click("#history-apply");
    await expect(lead).toContainText(hold);
    await click("#history-open");
    for (let i = 0; i < 2; i++) {
      await click("#history-roll");
      await expect(at("#history-apply")).toBeDisabled();
      await at("#batch-2-0").fill("0");
      await at("#batch-2-1").fill("0.5");
      await at("#batch-2-2").fill("0");
      await expect(verdict).toContainText(warning);
      await expect(verdict).toHaveAttribute("data-hold","true");
      await expect(resolved).not.toBeChecked();
      expect(await at("#performance").evaluate(d=>d.scrollWidth<=d.clientWidth)).toBeTruthy();
      if (!i) {
        await at("#performance").evaluate(d=>d.scrollTop=0);
        await page.screenshot({path:testInfo.outputPath("complaint-"+lang+"-"+width+".png")});
      }
      await click("#history-apply");
      await page.reload();
      await expect(lead).toContainText(hold);
      await expect(at("#history-open")).toContainText(lang==="zh"?"仍有未結客訴":"Complaints still open");
      await click("#history-open");
    }
    page.once("dialog", dialog=>dialog.dismiss());
    await click("#history-remove");
    await expect(verdict).toContainText(warning);
    await click("#history-reset");
    await expect(resolved).toBeHidden();
    await click("#history-clean");
    await expect(verdict).toContainText(warning);
    await click("#history-resolved");
    await expect(verdict).toHaveAttribute("data-hold","false");
    await click("[data-factory=B]");
    await click("#history-clean");
    await expect(resolved).toBeHidden();
    await expect(verdict).toHaveAttribute("data-hold","false");
    await click("[data-factory=A]");
    await expect(resolved).not.toBeChecked();
    await click("#history-resolved");
    await click("#history-close");
    await expect(lead).toContainText(hold);
    await click("#history-open");
    await expect(resolved).not.toBeChecked();
    await click("#history-resolved");
    await at("#batch-2-1").fill("2.01");
    await expect(resolved).not.toBeChecked();
    await click("#history-resolved");
    await expect(verdict).toHaveAttribute("data-hold","true");
    await at("#batch-2-1").fill("2");
    await resolved.focus();
    await resolved.press("Space");
    await expect(verdict).toHaveAttribute("data-hold","false");
    await click("#history-apply");
    await page.reload();
    await expect(lead).not.toContainText(hold);
    await expect(lead).toContainText("A ·");
    expect(await at("#rank-bars").textContent()).toBe(ranking);
    expect(errors).toEqual([]);
    await page.close();
  });
}
