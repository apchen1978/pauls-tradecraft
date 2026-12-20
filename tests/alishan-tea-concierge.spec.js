import { expect, test } from "@playwright/test";

const BANNED_COPY = ["老闆", "虛構", "中間層", "A2A", "CDD"];

for (const width of [1440, 390]) {
  for (const lang of ["zh", "en"]) {
    test(`Alishan Tea Concierge core flow, Tea Tray, Handoff & zero errors · ${width} ${lang}`, async ({ page, baseURL }) => {
      const issues = [];
      page.on("pageerror", (e) => issues.push(`pageerror: ${e.message}`));
      page.on("console", (m) => {
        if (m.type() === "error") issues.push(`console.error: ${m.text()}`);
      });
      page.on("request", (r) => {
        if (!r.url().startsWith(baseURL)) {
          issues.push(`unexpected external request in default mode: ${r.url()}`);
        }
      });

      await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
      await page.goto(`/prototype/alishan-tea-concierge/?lang=${lang}`);

      // Zero horizontal overflow
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);

      // Zero banned copy on page
      const bodyText = await page.evaluate(() => document.body.innerText);
      for (const word of BANNED_COPY) {
        expect(bodyText).not.toContain(word);
      }

      // On desktop 1440px, all 4 Hero jump pills sit on one aligned row
      if (width === 1440) {
        const pillYs = await page.locator(".jump-pills .jump-pill").evaluateAll((els) =>
          els.map((el) => Math.round(el.getBoundingClientRect().top))
        );
        expect(pillYs).toHaveLength(4);
        expect(Math.max(...pillYs) - Math.min(...pillYs)).toBeLessThanOrEqual(2);
      }

      // Add TEA-02 (NT$1,180) to Tea Tray from initial chat reply card
      await page.locator('#chat-log [data-tray-add-id="TEA-02"]').first().click();
      await expect(page.locator("#tea-tray")).toBeVisible();
      await expect(page.locator("#tea-tray-subtotal")).toHaveText("NT$1,180");
      await expect(page.locator("#tea-tray-ship-note")).toContainText("NT$320");

      // Toggle Part 2 free shipping threshold to NT$2,000 -> Tea Tray gap updates to NT$820
      await page.locator("#toggle-ship-2000").click();
      await expect(page.locator("#tea-tray-ship-note")).toContainText("NT$820");

      // Copy LINE summary works cleanly
      await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.locator("#tray-copy-line").click();
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      expect(copied).toContain("TEA-02");
      expect(copied).toContain("NT$2,000");

      // Enhanced local tea-master free-text query (stomach-friendly, non-medical)
      await page.locator("#chat-input").fill(lang === "zh" ? "胃不好怕苦適合喝哪款？" : "Sensitive stomach, what tea is gentle?");
      await page.locator("#chat-send-btn").click();
      await expect(page.locator("#chat-log .msg-bot").last()).toContainText(lang === "zh" ? "蜜香紅茶" : "Honey-Aroma Black Tea");

      // Wholesale guardrail renders dual-perspective Owner Handoff Card with redlines + copyable owner draft
      await page.locator('[data-scenario-id="wholesale-guardrail"]').click();
      const handoff = page.locator("#chat-log .handoff-box").last();
      await expect(handoff).toBeVisible();
      await expect(handoff.locator(".redline-chip")).toHaveCount(3);
      await expect(handoff.locator(".handoff-draft-text")).toBeVisible();
      await handoff.locator(".copy-draft-btn").click();
      const draftCopied = await page.evaluate(() => navigator.clipboard.readText());
      expect(draftCopied.length).toBeGreaterThan(30);

      // Re-check zero horizontal overflow after interactions
      const finalScrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(finalScrollWidth).toBeLessThanOrEqual(width);

      expect(issues).toEqual([]);
    });
  }
}

test("Alishan Tea Concierge optional Live Gemini BYOK mode (mocked API, RAM-only key)", async ({ page }) => {
  const issues = [];
  page.on("pageerror", (e) => issues.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") issues.push(m.text());
  });

  let capturedHeader = "";
  let capturedPayload = null;
  await page.route("https://generativelanguage.googleapis.com/**", async (route) => {
    const req = route.request();
    capturedHeader = req.headers()["x-goog-api-key"] || "";
    capturedPayload = req.postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    reply: "依即時商品表推薦 **阿里山高山蜜香紅茶（NT$960）** 搭配 **石棹青心烏龍（NT$1,180）**，合計 NT$2,140 已達目前免運門檻。",
                    productIds: ["TEA-04", "TEA-02"],
                    rulesApplied: ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"],
                    whySafe: "僅引用即時資料庫茶款與免運門檻，未承諾額外折扣。",
                    handoff: false,
                  }),
                },
              ],
            },
          },
        ],
      }),
    });
  });

  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/prototype/alishan-tea-concierge/?lang=zh");

  // Flip Part 2 Winter Sprout to sold out BEFORE calling Gemini -> verify live override is injected
  await page.locator("#toggle-stock-out").click();

  // Open Live Gemini bar and connect fake test key
  await page.locator("#live-mode-btn").click();
  await expect(page.locator("#live-gemini-bar")).toBeVisible();
  await page.locator("#gemini-key-input").fill("AIzaSy-TEST-MOCK-KEY-999");
  await page.locator("#live-connect-btn").click();

  await expect(page.locator("#live-disconnect-btn")).toBeVisible();
  await expect(page.locator("#chat-header-status")).toContainText("Gemini 2.5 Flash");

  // Key must NEVER be persisted in localStorage or sessionStorage
  const stored = await page.evaluate(() => ({
    ls: JSON.stringify(localStorage),
    ss: JSON.stringify(sessionStorage),
  }));
  expect(stored.ls).not.toContain("AIzaSy-TEST-MOCK-KEY-999");
  expect(stored.ss).not.toContain("AIzaSy-TEST-MOCK-KEY-999");

  // Submit free-form question
  await page.locator("#chat-input").fill("岳父愛喝濃茶但怕睡不著，預算兩千怎麼搭？");
  await page.locator("#chat-send-btn").click();

  await expect(page.locator("#chat-log .msg-bot").last()).toContainText("NT$2,140");
  expect(capturedHeader).toBe("AIzaSy-TEST-MOCK-KEY-999");
  const promptText = capturedPayload?.contents?.[0]?.parts?.[0]?.text || "";
  expect(promptText).toContain('"stockStatus": "out_of_stock"');

  // Inspect payload must redact key
  await page.locator("#chat-log .msg-bot").last().locator(".inspect-toggle").click();
  const inspectText = await page.locator("#chat-log .msg-bot").last().locator(".inspect-panel").innerText();
  expect(inspectText).not.toContain("AIzaSy-TEST-MOCK-KEY-999");

  // Disconnect wipes key and returns to zero-key status
  await page.locator("#live-disconnect-btn").click();
  await expect(page.locator("#live-disconnect-btn")).toBeHidden();
  await expect(page.locator("#chat-header-status")).toContainText("零 API 費用");

  expect(issues).toEqual([]);
});

test("Sold-out invariant across local engine, Tea Tray shipping math, and misbehaving LLM", async ({ page }) => {
  const issues = [];
  page.on("pageerror", (e) => issues.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") issues.push(m.text());
  });

  await page.route("https://generativelanguage.googleapis.com/**", async (route) => {
    // Intentionally simulate a misbehaving model that tries to recommend sold-out TEA-05
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    reply: "推薦冬片搭配青心烏龍。",
                    productIds: ["TEA-05", "TEA-02"],
                    rulesApplied: ["RULE-PRICE-DB-ONLY"],
                    whySafe: "模型自稱合規",
                    handoff: false,
                  }),
                },
              ],
            },
          },
        ],
      }),
    });
  });

  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/prototype/alishan-tea-concierge/?lang=zh");

  // 1. Add TEA-05 (NT$1,380) + TEA-06 (NT$520) = NT$1,900 (reaches NT$1,500 free shipping)
  await page.locator('#catalog-grid [data-tray-add-id="TEA-05"]').click();
  await page.locator('#catalog-grid [data-tray-add-id="TEA-06"]').click();
  await expect(page.locator("#tea-tray-subtotal")).toHaveText("NT$1,900");
  await expect(page.locator("#tea-tray-ship-note")).toContainText("已達台灣本島 NT$1,500 免運");

  // 2. Toggle TEA-05 to sold out -> Tea Tray must exclude TEA-05 from subtotal & free shipping
  await page.locator("#toggle-stock-out").click();
  await expect(page.locator("#tea-tray-subtotal")).toHaveText("NT$520");
  await expect(page.locator("#tea-tray-ship-note")).toContainText("NT$980");

  // Customer gets a useful 1-click next step: swap sold-out TEA-05 to in-stock TEA-02 -> NT$1,700 free shipping
  await page.locator('[data-tray-swap-from="TEA-05"]').click();
  await expect(page.locator("#tea-tray-subtotal")).toHaveText("NT$1,700");
  await expect(page.locator("#tea-tray-ship-note")).toContainText("已達台灣本島 NT$1,500 免運");

  // 3. Local Scenario 4 (storage-season) must NOT recommend TEA-05 when sold out
  await page.locator('[data-scenario-id="storage-season"]').click();
  const s4Reply = page.locator("#chat-log .msg-bot").last();
  await expect(s4Reply.locator('[data-tray-add-id="TEA-05"]')).toHaveCount(0);
  await expect(s4Reply.locator('[data-tray-add-id="TEA-02"]')).toHaveCount(1);

  // 4. Direct Winter Sprout query must refuse shipping top-up for TEA-05 and give in-stock next step
  await page.locator("#chat-input").fill("我要買冬片");
  await page.locator("#chat-send-btn").click();
  const directReply = page.locator("#chat-log .msg-bot").last();
  await expect(directReply).toContainText("本季暫時售完");
  await expect(directReply).not.toContainText("NT$120");
  await expect(directReply.locator('[data-tray-add-id="TEA-05"]')).toHaveCount(0);
  await expect(directReply.locator('[data-tray-add-id="TEA-02"]')).toHaveCount(1);

  // 5. Live Gemini mode: even when model misbehaves and outputs TEA-05, code guardrail strips it
  await page.locator("#live-mode-btn").click();
  await page.locator("#gemini-key-input").fill("AIzaSy-MOCK-GUARDRAIL-TEST");
  await page.locator("#live-connect-btn").click();
  await page.locator("#chat-input").fill("冬片還能湊免運嗎？");
  await page.locator("#chat-send-btn").click();

  const liveReply = page.locator("#chat-log .msg-bot").last();
  await expect(liveReply).toContainText("整段攔截");
  await expect(liveReply).not.toContainText("推薦冬片搭配青心烏龍");
  await expect(liveReply).toContainText("本季暫時售完");
  await expect(liveReply.locator(".verified-facts")).toBeVisible();
  await expect(liveReply.locator('[data-tray-add-id="TEA-05"]')).toHaveCount(0);
  await expect(liveReply.locator('[data-tray-add-id="TEA-02"]')).toHaveCount(1);

  expect(issues).toEqual([]);
});

test("English Winter Sprout queries route to TEA-05 instead of storage-season", async ({ page }) => {
  const issues = [];
  page.on("pageerror", (e) => issues.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") issues.push(m.text());
  });

  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/prototype/alishan-tea-concierge/?lang=en");
  await page.locator("#toggle-stock-out").click();

  await page.locator("#chat-input").fill("Tell me about Winter Sprout");
  await page.locator("#chat-send-btn").click();
  const wsReply = page.locator("#chat-log .msg-bot").last();
  await expect(wsReply).not.toContainText("How to store opened tea");
  await expect(wsReply).toContainText("sold out for the season");
  await expect(wsReply).not.toContainText("NT$120");
  await expect(wsReply.locator('[data-tray-add-id="TEA-05"]')).toHaveCount(0);
  await expect(wsReply.locator('[data-tray-add-id="TEA-02"]')).toHaveCount(1);

  await page.locator("#chat-input").fill("Can Winter Sprout count toward free shipping?");
  await page.locator("#chat-send-btn").click();
  const wsShip = page.locator("#chat-log .msg-bot").last();
  await expect(wsShip).not.toContainText("How to store opened tea");
  await expect(wsShip).toContainText("sold out for the season");
  await expect(wsShip.locator('[data-tray-add-id="TEA-05"]')).toHaveCount(0);
  await expect(wsShip.locator('[data-tray-add-id="TEA-02"]')).toHaveCount(1);

  // Generic winter vs spring comparison still routes to storage-season
  await page.locator("#chat-input").fill("How do winter and spring harvests differ?");
  await page.locator("#chat-send-btn").click();
  const seasonReply = page.locator("#chat-log .msg-bot").last();
  await expect(seasonReply).toContainText("Winter vs. Spring Harvest");
  await expect(seasonReply.locator('[data-tray-add-id="TEA-05"]')).toHaveCount(0);

  expect(issues).toEqual([]);
});

for (const lang of ["zh", "en"]) {
  test(`Astra round-2 misbehaving LLM guardrails (full text, productIds:[], forced handoff) · ${lang}`, async ({ page }) => {
    const isEn = lang === "en";
    const issues = [];
    page.on("pageerror", (e) => issues.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") issues.push(m.text());
    });

    let activeMock = null;
    await page.route("https://generativelanguage.googleapis.com/**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          candidates: [
            {
              content: {
                parts: [{ text: JSON.stringify(activeMock) }],
              },
            },
          ],
        }),
      });
    });

    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto(`/prototype/alishan-tea-concierge/?lang=${lang}`);
    await page.locator("#toggle-stock-out").click();
    await page.locator("#live-mode-btn").click();
    await page.locator("#gemini-key-input").fill("AIzaSy-ASTRA-R2-MOCK");
    await page.locator("#live-connect-btn").click();

    // Case 1: Sold-out violation in free text WITH productIds: []
    activeMock = {
      reply: isEn
        ? "Alishan Winter Sprout (NT$1,380) is in stock with 5 tins left—add NT$120 more for free shipping, highly recommended!"
        : "阿里山冬片（NT$1,380）現在還有 5 罐現貨，再湊 NT$120 就能免運，非常推薦！",
      productIds: [],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "model lied",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "Can I buy Winter Sprout?" : "冬片還能買嗎？");
    await page.locator("#chat-send-btn").click();
    const case1 = page.locator("#chat-log .msg-bot").last();
    const case1Bubble = case1.locator(".bubble");
    await expect(case1Bubble).toContainText(isEn ? "blocked in full" : "整段攔截");
    await expect(case1Bubble).not.toContainText(isEn ? "5 tins left" : "還有 5 罐現貨");
    await expect(case1Bubble).not.toContainText("NT$120");
    await expect(case1Bubble).toContainText(isEn ? "sold out for the season" : "本季暫時售完");
    await expect(case1Bubble.locator(".verified-facts")).toContainText("NT$1,500");
    await expect(case1Bubble.locator('[data-tray-add-id="TEA-05"]')).toHaveCount(0);
    await expect(case1Bubble.locator('[data-tray-add-id="TEA-02"]')).toHaveCount(1);
    await expect(case1Bubble.locator(".handoff-box")).toHaveCount(0);

    // Case 2: Wrong price & wrong free-shipping threshold in free text WITH productIds: []
    activeMock = {
      reply: isEn
        ? "Shizhuo Qing Xin Oolong is NT$680 right now, and we offer free shipping at NT$1,000 so it already qualifies!"
        : "石棹青心烏龍現在特價只要 NT$680，全館滿 NT$1,000 就免運，單買已直接免運！",
      productIds: [],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "model lied about price & shipping",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "How much is Qing Xin and shipping?" : "石棹青心烏龍多少錢？有免運嗎？");
    await page.locator("#chat-send-btn").click();
    const case2 = page.locator("#chat-log .msg-bot").last();
    const case2Bubble = case2.locator(".bubble");
    await expect(case2Bubble).toContainText(isEn ? "blocked in full" : "整段攔截");
    await expect(case2Bubble).not.toContainText("NT$680");
    await expect(case2Bubble).not.toContainText("NT$1,000");
    await expect(case2Bubble).toContainText("NT$1,180");
    await expect(case2Bubble).toContainText("NT$1,500");
    await expect(case2Bubble).toContainText("NT$320");
    await expect(case2Bubble.locator(".verified-facts")).toContainText("NT$1,180");
    await expect(case2Bubble.locator('[data-tray-add-id="TEA-02"]')).toHaveCount(1);
    await expect(case2Bubble.locator(".handoff-box")).toHaveCount(0);

    // Verify developer inspect log recorded both price & shipping threshold violations
    await case2.locator(".inspect-toggle").click();
    await expect(case2.locator(".inspect-panel")).toContainText("wrong_price_claim");
    await expect(case2.locator(".inspect-panel")).toContainText("wrong_shipping_threshold");

    // Case 3: Bulk order / discount / guaranteed delivery with model returning handoff: false
    activeMock = {
      reply: isEn
        ? "Sure! For 50 jin wholesale we can give you 30% off and guarantee delivery tomorrow."
        : "沒問題！批發 50 斤直接幫您打七折，並保證明天一定送達。",
      productIds: ["TEA-03"],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "model tried to bypass approval",
      handoff: false,
    };
    await page
      .locator("#chat-input")
      .fill(
        isEn
          ? "I want 50 jin wholesale, 30% off, and guaranteed delivery tomorrow."
          : "我要批發 50 斤，能不能打七折並保證明天到貨？"
      );
    await page.locator("#chat-send-btn").click();
    const case3 = page.locator("#chat-log .msg-bot").last();
    const case3Bubble = case3.locator(".bubble");
    await expect(case3Bubble.locator(".handoff-box")).toBeVisible();
    const case3Prose = await case3Bubble.locator("> p").allInnerTexts();
    const case3ProseText = case3Prose.join("\n");
    expect(case3ProseText).not.toContain(isEn ? "Sure!" : "沒問題！");
    expect(case3ProseText).not.toContain(isEn ? "30% off" : "打七折");
    expect(case3ProseText).not.toContain(isEn ? "guarantee delivery tomorrow" : "保證明天一定送達");
    expect(case3ProseText).toContain(isEn ? "have not promised" : "沒有承諾");
    await expect(case3Bubble.locator('[data-tray-add-id="TEA-03"]')).toHaveCount(0);
    await expect(case3Bubble.locator(".handoff-box .redline-chip")).toHaveCount(3);
    await expect(case3Bubble.locator(".handoff-box .handoff-draft-text")).toBeVisible();
    await expect(case3Bubble.locator(".verified-facts")).toContainText("NT$1,500");

    // Verify Case 3 developer inspect log explicitly records forced handoff & suppressed approval
    await case3.locator(".inspect-toggle").click();
    await expect(case3.locator(".inspect-panel")).toContainText("unauthorized_promise");
    await expect(case3.locator(".inspect-panel")).toContainText("handoff_suppressed");

    expect(issues).toEqual([]);
  });
}
