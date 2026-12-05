import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { expect, test } from "@playwright/test";

const ROOT = resolve("public");
const SHOTS = resolve(tmpdir(), "supplier-scorecard-copy-structure-2026-12-06");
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
    test(`supplier scorecard ${lang} ${width}: first-screen contrast and responsive sections`, async ({ page }) => {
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
      await expect(page.locator("#position-title")).toHaveText(lang==="zh"?"你的市場定位":"Your market position");
      await expect(page.locator("#levers-list li")).toHaveCount(3);
      await expect(page.locator("#levers-list h4")).toContainText("A");
      await expect(page.locator("#supplier-contact-link")).toHaveText(lang==="zh"?"想用你自己的供應商資料試試？":"Want to try it with your own supplier data?");
      await expect(page.locator("#supplier-contact-link")).toHaveAttribute("href",`/?lang=${lang}#contact`);
      await expect(page.locator(".supplier-portraits")).toHaveCount(0);
      const bounds=await page.locator("#hero-backup").boundingBox();
      expect(bounds.y+bounds.height).toBeLessThanOrEqual(width===390?844:900);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBe(0);
      expect(await page.locator(".hero-art img").evaluate(img=>img.complete&&img.naturalWidth>0)).toBeTruthy();
      await expect(page.locator("#flip-title")).toContainText(lang==="zh"?"翻盤":"change");
      await expect(page.locator(".position-options button[aria-pressed=true]")).toHaveCount(1);
      await expect(page.locator(".brand-box")).toHaveCount(3);
      await expect(page.locator(".brand-box").first()).toContainText(lang==="zh"?"強":"Strong");
      await expect(page.locator(".brand-box").last()).toContainText(lang==="zh"?"待補證據":"Evidence pending");
      await expect(page.locator("#decision-summary")).toContainText(lang==="zh"?"押注程度":"Commitment");
      await expect(page.locator("#reevaluate-list li")).toHaveCount(1);
      await expect(page.locator("#reevaluate-list")).toContainText(lang==="zh"?"目前情境沒有會改變第一名的待補證據。":"No pending evidence changes the leader in this scenario.");
      expect(await page.locator("#sensitivity-list .sensitivity-item").count()).toBeGreaterThan(0);
      expect(problems).toEqual([]);
      mkdirSync(SHOTS,{recursive:true});
      await page.locator("img").evaluateAll((images) => images.forEach((image) => { image.loading = "eager"; }));
      await page.locator("img").evaluateAll((images) => Promise.all(images.map((image) => image.decode().catch(() => {}))));
      await page.screenshot({path:resolve(SHOTS,`${lang}-${width}-full.png`),fullPage:true});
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
  await expect(page.locator("#hero-primary")).not.toContainText("待補證據");
  await expect(page.locator("#evidence-cards .supplier-card").nth(2)).toContainText("待核實");
  await page.locator("#evidence-cards .supplier-card").nth(2).locator(".evidence-tag.unknown").first().click();
  await expect(page.locator("#evidence-dialog")).toContainText("合成待核實紀錄");
  await expect(page.locator("#evidence-dialog")).toContainText("尚待獨立核實，不能視為通過證據");
  await page.locator("#evidence-dialog [value=close]").click();
});

for (const lang of ["zh", "en"]) {
  test(`supplier scorecard: synthetic evidence records stay populated and distinguish missing proof in ${lang}`, async ({page}) => {
    await page.goto(`${base}?lang=${lang}`);
    const tags = page.locator("#evidence-cards .evidence-tag, #evidence-cards .gate-status");
    await expect(tags).toHaveCount(36);
    for (const index of [0, 6, 20, 29, 35]) {
      await tags.nth(index).click();
      await expect(page.locator("#evidence-dialog-title")).not.toBeEmpty();
      await expect(page.locator("#evidence-dialog-copy")).not.toBeEmpty();
      await expect(page.locator("#evidence-dialog-copy")).toContainText(lang === "zh" ? "合成" : "Synthetic");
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

test("supplier scorecard: buyer position, premium and irreplaceable switches update the decision", async ({page}) => {
  await page.setViewportSize({width:390,height:844}); await page.goto(`${base}?lang=zh`);
  await expect(page.locator(".commitment-line").first()).toContainText("一般");
  await page.locator("#premium-pass-through").check();
  await expect(page.locator(".commitment-line").first()).toContainText("重押");
  await page.locator('[data-position="channel_or_high_end"]').click();
  await expect(page.locator("#premium-option")).toBeHidden();
  await expect(page.locator(".commitment-line").first()).toContainText("重押");
  await page.locator("#irreplaceable-demo").check();
  await expect(page.locator("#hero-backup")).toContainText("沒有合適備援");
  await expect(page.locator("#decision-summary")).toContainText("庫存與替代方案");
  await expect(page.locator("#decision-summary .role-card").filter({hasText:"備援"})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBe(0);
});

test("supplier scorecard: human confirmation, conditional trial scope and hidden Paul card",async({page})=>{
  await page.goto(`${base}?lang=zh`);
  await page.locator(".profile-button").filter({hasText:"價格敏感型"}).click();
  await expect(page.locator("#decision-summary")).toContainText("只做打樣與證據查核；門檻轉為通過前不下正式採購單。");
  await page.locator("#human-confirm").click();
  await expect(page.locator("#confirm-status")).toContainText("已由人決定");
  await expect(page.locator("#paul-judgment")).toBeHidden();
  await page.locator('[data-lang="en"]').click();
  await expect(page).toHaveURL(/lang=en/);
  await expect(page.locator("#decision-summary")).toContainText("place no formal purchase order");
});

test("supplier scorecard: public copy stays within site rules",async({page})=>{
  await page.goto(`${base}?lang=en`);const text=await page.locator("body").innerText();
  expect(text).not.toMatch(/\bROI\b|\bguarantee(?:d)?\b|former role|老板|老闆|中间层|中間層|A2A|CDD|延米/i);
  expect(text).not.toMatch(/\b(?:Apple|Microsoft|Google|OpenAI|Samsung|Nvidia|TSMC|Intel|Sony)\b|蘋果|微軟|谷歌|三星|台積電/i);
  expect(text).toMatch(/decision-maker/i);
});
