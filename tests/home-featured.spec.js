import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`home ${lang} ${width} keeps three features and links to the full collections`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto("/?lang=" + lang);
      await expect(page.locator("#business-stories > section")).toHaveCount(3);
      const ids = await page.locator("#business-stories > section").evaluateAll(nodes => nodes.map(el => el.id));
      expect(ids).toEqual(["trade-radar", "multi-agent-run", "before-sailing"]);
      await expect(page.locator(".hero-start")).toHaveAttribute("href", "/prototype/trade-radar/?lang=" + lang);
      await expect(page.locator(".hero-proof")).toHaveAttribute("href", "/ai-lab/orchestration/?lang=" + lang + "#orch-summary-title");
      await expect(page.locator(".hero-proof svg")).toBeVisible();
      await expect(page.locator("#trade-radar a")).toHaveAttribute("href", await page.locator(".hero-start").getAttribute("href"));
      await expect(page.locator("#multi-agent-run a")).toHaveAttribute("href", await page.locator(".hero-proof").getAttribute("href"));
      await expect(page.locator("#trade-radar")).toContainText(lang === "zh" ? "非即時企業搜尋" : "No live search");
      await expect(page.locator("#trade-radar")).toContainText(lang === "zh" ? "八款產品" : "Eight products");
      await expect(page.locator("#trade-radar")).toContainText(lang === "zh" ? "規格實戰" : "spec checks");
      await expect(page.locator("#trade-radar")).toContainText(lang === "zh" ? "106 公分卷寬" : "106 cm rolls");
      await expect(page.locator("#trade-radar")).toContainText(lang === "zh" ? "澳洲白馬保溫瓶" : "insulated bottles for Australia");
      await expect(page.locator("#trade-radar")).toContainText(lang === "zh" ? "台灣製造（Made in Taiwan，MIT）" : "Taiwan-made (MIT) hardware tools");
      await expect(page.locator("#trade-radar")).toContainText(lang === "zh" ? "《談判的第二步》" : "The Counteroffer");
      await expect(page.locator("#trade-radar")).toContainText("My Trade Playbook");
      await expect(page.locator("#trade-radar")).toContainText("Well Said");
      await expect(page.locator("#home-well-said")).toContainText("TradeRadar");
      await expect(page.locator("#home-well-said")).toContainText("Time Out");
      await expect(page.locator("#home-well-said")).toContainText("Eleanor");
      const wellCard = page.locator("#home-well-said");
      await expect(wellCard.locator("details")).not.toHaveAttribute("open", "");
      const firstLook = (await wellCard.innerText()).replaceAll("\u200b", "");
      expect(firstLook).toContain("Say It Better");
      expect(firstLook).toContain("My English Voice");
      await wellCard.locator("summary").click();
      await expect(wellCard.locator("details p")).toBeVisible();
      const lesson = (await page.locator("#home-well-said").innerText()).replaceAll("\u200b", "");
      expect(lesson).toContain(lang === "zh" ? "八位模擬買家" : "eight buyers");
      expect(lesson).toContain(lang === "zh" ? "五回合" : "five rounds");
      const example = (await page.locator(".deal-entry").innerText()).replaceAll("\u200b", "");
      expect(example).toMatch(lang === "zh" ? /50\s天/ : /50 days/);
      await expect(page.locator(".own-entry")).toHaveAttribute("href", "/prototype/trade-radar/find/?lang=" + lang);
      const stages = page.locator("#trade-radar details");
      await expect(stages).not.toHaveAttribute("open", "");
      await expect(page.locator("#trade-radar a")).toContainText("The Art of the Deal");
      for (const label of lang === "zh" ? ["我來決定", "先看示範"] : ["Your call", "See example"]) {
        expect((await page.locator("#trade-radar a").innerText()).replaceAll("\u200b", "")).toContain(label);
      }
      await stages.locator("summary").click();
      await expect(stages.locator("div")).toBeVisible();
      const feature = (await page.locator("#trade-radar").innerText()).replaceAll("\u200b", "");
      expect(feature).toContain(lang === "zh" ? "方案 C" : "plan C");
      expect(feature).toContain(lang === "zh" ? "資金缺口" : "cash runs short");
      expect(feature).toContain(lang === "zh" ? "《離港之前》" : "Before Sailing");
      expect(lesson).toContain(lang === "zh" ? "空運差額" : "extra air freight");
      await expect(page.locator("#before-sailing")).toContainText("Well Said");
      const fxTitle = lang === "zh" ? "《一碼之後》" : "After the Rate Decision";
      expect(feature).toContain(fxTitle);
      expect(feature).toContain("TradeRadar");
      expect(feature).toContain("The Counteroffer Lab");
      expect(feature).toContain("One More Move");
      expect(feature).toContain("The Final Decision");
      expect(feature).toContain("The Guided Deal");
      expect(feature).toContain("The Deal Story");
      expect(feature).toContain("The Turning Point");
      expect(feature).toContain("Industry Intelligence");
      expect(feature).toContain("Beyond the Obvious");
      expect(feature).toContain(lang === "zh" ? "決策會議" : "Decision Room");
      expect(feature).toContain(lang === "zh" ? "隱藏成本" : "hidden cost");
      expect(feature).toContain(lang === "zh" ? "八場交易都有" : "any of eight deals");
      expect(lesson).toContain(lang === "zh" ? "分頭回談" : "buyer and factory talks");
      expect(feature + lesson).not.toMatch(/Trade\s*Radar\s*v?\d+\.\d+/i);
      expect(feature).toContain("My Deal Room");
      expect(feature).toContain("Challenge the Deal");
      expect(feature).toContain(lang === "zh" ? "回談預付比例或工廠帳期" : "renegotiate the advance or supplier credit");
      expect(feature).toContain("Product DNA");
      expect(feature).toContain(lang === "zh" ? "同一筆訂單比兩份報價" : "Compare two quotes against one order");
      expect(feature).toContain(lang === "zh" ? "什麼證據會讓我改判？" : "What evidence would change my mind?");
      expect(lesson).toContain(lang === "zh" ? "交易摘要" : "deal brief");
      expect(feature).toContain(lang === "zh" ? "走完六站" : "six stages");
      expect(feature).toContain(lang === "zh" ? "先看一頁主管簡報範例" : "Preview a one-page executive brief");
      expect(lesson).toContain(lang === "zh" ? "第三站" : "stage three");
      expect(feature).toContain(lang === "zh" ? "中文、英文任選" : "in English or Chinese");
      expect(lesson).toContain(lang === "zh" ? "私人教練查看主管簡報" : "open the brief with your private coach");
      await expect(page.locator("#before-sailing")).toContainText("PDF");
      expect(feature).toContain(lang === "zh" ? "八場交易" : "all eight deals");
      expect(lesson).toContain(lang === "zh" ? "匯率下跌" : "weaker dollar");
      expect((await page.locator("#before-sailing").innerText()).replaceAll("\u200b","")).toContain(fxTitle);
      await expect(page.locator(".hero-start")).toHaveText(lang === "zh" ? "試用 TradeRadar" : "Try TradeRadar");
      await expect(page.locator(".hero-proof")).toHaveText(lang === "zh" ? "AI 查核實錄：為何 8 家留 6 家？" : "AI review: Why 6 of 8?");
      await expect(page.locator("#trade-radar")).toContainText(lang === "zh" ? "一頁主管簡報" : "one-page executive brief");
      if (lang === "en") {
        await expect(page.locator("#about")).toContainText("National Chengchi University (NCCU)");
      }
      // TradeRadar is the lead work above; the list picks up after the buyer is found.
      const next = page.locator("#four-decisions ol a");
      await expect(next).toHaveCount(4);
      for (const [i, slug] of ["commercial-decision-desk", "trade-profit-navigator-demo", "supplier-scorecard", "commercial-pack"].entries()) {
        await expect(next.nth(i)).toHaveAttribute("href", new RegExp(`/${slug}/`));
      }
      // The phone uses the approved easy-reading HTML version; desktops keep the PDF.
      const summaryLink = width < 701 ? `/files/onepager-${lang}.html` : `/files/Paul-Tradecraft-OnePager-${lang.toUpperCase()}.pdf`;
      await expect(page.locator(`#about a[href="${summaryLink}"]`)).toHaveCount(1);
      await expect(page.locator("#multi-agent-run dd")).toHaveText(["12 → 7 → 0", "8 → 6"]);
      const text = (await page.locator("body").innerText()).replaceAll("\u200b", "");
      expect(text.match(/成效未驗證|Commercial outcomes are unverified/g)).toHaveLength(1);
      await expect(page.locator("#showcase, #garage, #well-said, #practical-featured")).toHaveCount(0);
      await expect(page.locator("#explore-work a")).toHaveCount(6);
      const playgroundLink = page.locator(`#explore-work a[href="/?lang=${lang}&view=more#garage-branch-light-tech"]`);
      await expect(playgroundLink).toHaveCount(1);
      await expect(playgroundLink).toContainText(lang === "zh" ? "互動遊樂場" : "Interactive Playground");
      await page.locator('#explore-work a[href*="view=business"]').click();
      const selected = page.locator("#one-deal ol > li");
      await expect(selected).toHaveCount(4);
      await expect(page.locator('[data-testid="hero-works"]')).toHaveCount(0);
      await expect(selected.locator(".decision-cover:visible")).toHaveCount(4);
      const demos = ["trade-radar", "commercial-decision-desk", "trade-profit-navigator-demo", "supplier-scorecard"];
      for (const [i, slug] of demos.entries()) {
        const row = selected.nth(i);
        const link = row.getByRole("link");
        await expect(link).toBeVisible();
        const url = new URL(await link.getAttribute("href"), page.url());
        expect(url.pathname).toContain("/" + slug + "/");
        expect(url.searchParams.get("lang") || "zh").toBe(lang);
      }
      await expect(page.locator("details[data-collection][open]")).toHaveCount(0);
      const results = page.locator("#one-deal details");
      await results.locator("summary").click();
      await expect(results.locator("#one-deal-note")).toBeVisible();
      await expect(results.locator("dd:visible")).toHaveCount(4);
      for (const slug of ["overseas-lead-discovery", "commercial-decision-desk"]) {
        const link = results.locator(`a[href="/cases/${slug}/?lang=${lang}"]`);
        await expect(link).toBeVisible();
        await expect(link).not.toHaveAttribute("target", "_blank");
      }
      for (const [view, ids] of Object.entries({
        lab: ["human-ai-model", "ai-lab", "practical-featured", "animated-stories"],
        english: ["well-said"],
        arts: ["showcase", "immersive-teaser"],
        more: ["gaming-world", "everyday-workshop", "garage"],
      })) {
        await page.locator("#top a").click();
        await expect(page.locator("#explore-work")).toBeInViewport();
        await page.locator(`#explore-work a[href="/?lang=${lang}&view=${view}"]`).click();
        for (const id of ids) await expect(page.locator("#" + id)).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
      await page.locator("#top a").click();
      await expect(page.locator("#explore-work")).toBeInViewport();
      await page.locator(`#explore-work a[href="/?lang=${lang}&view=more#garage-branch-light-tech"]`).click();
      await expect(page).toHaveURL(new RegExp(`lang=${lang}&view=more#garage-branch-light-tech$`));
      await expect(page.locator("#garage-branch-light-tech")).toBeVisible();
      await expect(page.locator("#mg-spotlight")).toBeInViewport();
      await expect(page.locator("#everyday-workshop ol a:visible")).toHaveCount(4);
      await expect(page.locator('#gaming-world article a[target="_blank"]')).toHaveAttribute("href",
        "https://apchen1978.github.io/ai-lyrics-generator-demo/" + (lang === "en" ? "?lang=en" : ""));
    });
  }
}

for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test(`About exposes the summary and the team case in reading order · ${lang} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto("/?lang=" + lang);
    if (width === 390) await page.locator("header button[aria-expanded]").click();
    await page.locator('header a[href="#about"]:visible').click();
    const about = page.locator("#about");
    const summary = about.locator('p + a[href*="onepager" i]');
    await expect(summary).toBeInViewport({ ratio: 1 });
    await expect(summary).toHaveAttribute("target", "_blank");
    await expect(summary).toHaveAttribute("href", width === 390
      ? `/files/onepager-${lang}.html` : `/files/Paul-Tradecraft-OnePager-${lang.toUpperCase()}.pdf`);
    // The team he built comes first, in view without opening anything, with the case beside it.
    const story = about.locator('.about-record a[href*="global-hub-playbook"]');
    await expect(about.locator(".about-record")).toContainText(lang === "zh" ? "從零建立在地團隊" : "brands into mainland China");
    await expect(story).toBeVisible();
    await expect(about.locator('a[href*="global-hub-playbook"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await story.click();
    await expect(page).toHaveURL(new URL("/cases/global-hub-playbook/" + (lang === "en" ? "?lang=en" : ""), page.url()).href);
  });
}

test("home can open TradeRadar without downloading the collections", async ({ page }) => {
  const requests = [];
  page.on("request", request => {
    if (/\/CollectionPage[-.]/.test(request.url())) requests.push(request.url());
  });
  await page.goto("/?lang=en");
  await expect(page.locator(".hero-start")).toBeInViewport();
  await expect(page.locator("#four-decisions ol a")).toHaveCount(4);
  await expect(page.locator("#contact")).toBeAttached();
  expect(requests).toEqual([]);
  await page.locator('#explore-work a[href*="view=arts"]').click();
  await expect(page.locator("#showcase")).toBeVisible();
  expect(requests.length).toBeGreaterThan(0);
});

test("a slow About import keeps the first action live and honours an early navigation", async ({ page }) => {
  let release;
  const held = new Promise(resolve => { release = resolve; });
  await page.route(/\/HomeEnd[-.].*js/, async route => {
    await held;
    await route.continue();
  });
  try {
    await page.goto("/?lang=en", { waitUntil: "commit" });
    await expect(page.locator(".hero-start")).toBeInViewport();
    await expect(page.locator("#four-decisions ol a")).toHaveCount(4);
    await expect(page.locator("#about")).toHaveCount(0);
    await page.locator('header .portfolio-links a[href="#about"]').click();
    await expect(page).toHaveURL(/#about$/);
  } finally {
    release();
  }
  await expect(page.locator("#about")).toBeInViewport();
});

test("a failed collection import offers a working reload for the same bookmark", async ({ page }) => {
  // Chrome may request the module twice when a preload fails.
  const chunk = /\/CollectionPage[-.].*js/;
  await page.route(chunk, route => route.abort());
  await page.goto("/?lang=en&view=arts#showcase-gallery");
  const reload = page.getByRole("button", { name: /Reload/ });
  await expect(reload).toBeVisible();
  await page.unroute(chunk);
  await reload.click();
  await expect(page.locator("#showcase-gallery")).toBeInViewport();
});
