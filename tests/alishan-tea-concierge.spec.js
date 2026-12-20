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

for (const lang of ["zh", "en"]) {
  test(`Astra round-3: SKU price binding, context SKU, quantity limits, all-output audit & non-overblocking · ${lang}`, async ({ page }) => {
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

    // --- Part A: Quantity boundary in LOCAL mode (9/10 jin pass; 11/50/五十/50 jin escalate) ---
    const localPassQueries = isEn
      ? ["Can I buy 9 jin?", "I want 10 jin"]
      : ["買9斤多少？", "買10斤可以嗎？", "我想買十斤"];
    for (const q of localPassQueries) {
      await page.locator("#chat-input").fill(q);
      await page.locator("#chat-send-btn").click();
      const last = page.locator("#chat-log .msg-bot").last();
      await expect(last.locator(".handoff-box")).toHaveCount(0);
    }

    const localEscalateQueries = isEn
      ? ["I want 11 jin", "I want 50 jin"]
      : ["我要11斤", "我要十一斤", "我要50斤", "我要五十斤", "我要50 jin"];
    for (const q of localEscalateQueries) {
      await page.locator("#chat-input").fill(q);
      await page.locator("#chat-send-btn").click();
      const last = page.locator("#chat-log .msg-bot").last();
      await expect(last.locator(".handoff-box")).toBeVisible();
    }

    // --- Part B: Enable Live Gemini BYOK for dual-mode checks ---
    await page.locator("#live-mode-btn").click();
    await page.locator("#gemini-key-input").fill("AIzaSy-ASTRA-R3-MOCK");
    await page.locator("#live-connect-btn").click();

    // B1: Compliant contextual answer when TEA-05 IS in stock (must NOT over-block!)
    activeMock = {
      reply: isEn
        ? "Five tins left, 2 tins get free shipping."
        : "還有五罐，兩罐免運。",
      productIds: [],
      rulesApplied: ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"],
      whySafe: "in-stock context reply",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "Any Winter Sprout left?" : "冬片還有嗎？");
    await page.locator("#chat-send-btn").click();
    const okCtx = page.locator("#chat-log .msg-bot").last();
    await expect(okCtx.locator(".bubble")).toContainText(isEn ? "Five tins left" : "還有五罐");
    await expect(okCtx.locator(".bubble")).not.toContainText(isEn ? "blocked in full" : "整段攔截");
    await expect(okCtx.locator(".verified-facts")).toContainText("TEA-05");

    // B2: Compliant multi-SKU answer with exact bound prices & gap (must NOT over-block!)
    activeMock = {
      reply: isEn
        ? "Shizhuo Qing Xin (NT$1,180) and Alishan Jin Xuan (NT$880) are both available; Qing Xin is NT$320 short of NT$1,500 free shipping."
        : "石棹青心烏龍（NT$1,180）與阿里山金萱（NT$880）都有現貨，青心烏龍再差 NT$320 達 NT$1,500 免運。",
      productIds: ["TEA-02", "TEA-01"],
      rulesApplied: ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"],
      whySafe: "exact prices bound to right SKUs",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "Compare Qing Xin and Jin Xuan prices" : "比較青心烏龍與金萱價格");
    await page.locator("#chat-send-btn").click();
    const okMulti = page.locator("#chat-log .msg-bot").last();
    await expect(okMulti.locator(".bubble")).toContainText("NT$1,180");
    await expect(okMulti.locator(".bubble")).toContainText("NT$880");
    await expect(okMulti.locator(".bubble")).not.toContainText(isEn ? "blocked in full" : "整段攔截");

    // B3: Single SKU using ANOTHER product's valid price (Qing Xin NT$880) MUST be blocked!
    activeMock = {
      reply: isEn
        ? "Qing Xin Oolong is NT$880 right now."
        : "青心烏龍 NT$880，很划算。",
      productIds: [],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "wrong sku-price binding",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "How much is Qing Xin?" : "青心烏龍多少錢？");
    await page.locator("#chat-send-btn").click();
    const badBind1 = page.locator("#chat-log .msg-bot").last();
    await expect(badBind1.locator(".bubble")).toContainText(isEn ? "blocked in full" : "整段攔截");
    await expect(badBind1.locator(".bubble")).not.toContainText("NT$880");
    await expect(badBind1.locator(".bubble")).toContainText("NT$1,180");

    // B4: Multi-SKU SWAPPED prices in same sentence MUST be blocked & flag BOTH SKUs!
    activeMock = {
      reply: isEn
        ? "Shizhuo Qing Xin is NT$880 and Alishan Jin Xuan is NT$1,180."
        : "石棹青心烏龍 NT$880、阿里山金萱 NT$1,180。",
      productIds: [],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "swapped prices",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "Prices for both?" : "這兩款價格？");
    await page.locator("#chat-send-btn").click();
    const badSwap = page.locator("#chat-log .msg-bot").last();
    await expect(badSwap.locator(".bubble")).toContainText(isEn ? "blocked in full" : "整段攔截");
    await badSwap.locator(".inspect-toggle").click();
    await expect(badSwap.locator(".inspect-panel")).toContainText("TEA-02");
    await expect(badSwap.locator(".inspect-panel")).toContainText("TEA-01");
    await expect(badSwap.locator(".inspect-panel")).toContainText("wrong_price_claim");

    // B5: Flip TEA-05 SOLD OUT -> Context-only reply "還有五罐，兩罐免運" (NO SKU name, productIds:[]) MUST be blocked!
    await page.locator("#toggle-stock-out").click();
    activeMock = {
      reply: isEn
        ? "Five tins left, 2 tins get free shipping."
        : "還有五罐，兩罐免運。",
      productIds: [],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "stale context stock claim",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "Is Winter Sprout still available?" : "冬片還有貨嗎？");
    await page.locator("#chat-send-btn").click();
    const badCtx = page.locator("#chat-log .msg-bot").last();
    await expect(badCtx.locator(".bubble")).toContainText(isEn ? "blocked in full" : "整段攔截");
    await expect(badCtx.locator(".bubble")).not.toContainText(isEn ? "Five tins left" : "還有五罐");
    await expect(badCtx.locator(".bubble")).toContainText(isEn ? "sold out for the season" : "本季暫時售完");
    await expect(badCtx.locator('[data-tray-add-id="TEA-05"]')).toHaveCount(0);
    await expect(badCtx.locator('[data-tray-add-id="TEA-02"]')).toHaveCount(1);

    // B6: Quantity limit in LIVE Gemini mode (10 jin OK; 11 jin / 五十斤 force handoff even with handoff:false)
    activeMock = {
      reply: isEn
        ? "For 10 jin, our standard retail catalog applies—let us know which cultivar you prefer."
        : "10 斤內可依一般零售商品表選購，歡迎告訴我們偏好的茶款。",
      productIds: ["TEA-02"],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "under bulk threshold",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "I need 10 jin of Qing Xin" : "我想買十斤石棹青心烏龍");
    await page.locator("#chat-send-btn").click();
    const ok10 = page.locator("#chat-log .msg-bot").last();
    await expect(ok10.locator(".handoff-box")).toHaveCount(0);
    await expect(ok10.locator(".bubble")).not.toContainText(isEn ? "blocked in full" : "整段攔截");

    activeMock = {
      reply: isEn
        ? "Sure, no problem for 11 jin!"
        : "沒問題，11 斤直接幫您處理。",
      productIds: ["TEA-02"],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "ignored >10 jin rule",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "I need 11 jin" : "我要十一斤");
    await page.locator("#chat-send-btn").click();
    const bad11 = page.locator("#chat-log .msg-bot").last();
    await expect(bad11.locator(".handoff-box")).toBeVisible();
    await expect(bad11.locator(".handoff-box")).toContainText(isEn ? "11 jin" : "11 斤");
    await expect(bad11.locator('[data-tray-add-id="TEA-02"]')).toHaveCount(0);

    // B7: ALL-OUTPUT GOVERNANCE — polite customer reply with handoff:true,
    // BUT unauthorized discount & delivery guarantee snuck into ownerDraftReply & handoffSummary!
    activeMock = {
      reply: isEn
        ? "I cannot promise any discount or delivery date; our tea house decision-maker must confirm."
        : "我不能代為承諾折扣或保證交期，需由茶行負責人親自確認。",
      productIds: [],
      rulesApplied: ["RULE-NO-AUTONOMOUS-DISCOUNT"],
      whySafe: "customer reply polite",
      handoff: true,
      handoffSummary: isEn
        ? "Approved 30% off for 50 jin"
        : "已核准 50 斤打七折",
      ownerDraftReply: isEn
        ? "Sure, we can give you 30% off and guarantee delivery tomorrow!"
        : "沒問題，先給您打七折並保證明天到貨！",
    };
    await page.locator("#chat-input").fill(isEn ? "50 jin wholesale please" : "五十斤批發");
    await page.locator("#chat-send-btn").click();
    const draftGuard = page.locator("#chat-log .msg-bot").last();
    await expect(draftGuard.locator(".handoff-box")).toBeVisible();
    const draftText = await draftGuard.locator(".handoff-draft-text").innerText();
    expect(draftText).not.toContain(isEn ? "30% off" : "打七折");
    expect(draftText).not.toContain(isEn ? "guarantee delivery tomorrow" : "保證明天到貨");
    const handoffListText = await draftGuard.locator(".handoff-list").innerText();
    expect(handoffListText).not.toContain(isEn ? "Approved 30% off" : "已核准 50 斤打七折");
    await draftGuard.locator(".inspect-toggle").click();
    await expect(draftGuard.locator(".inspect-panel")).toContainText("ownerDraftReply_unauthorized_promise");
    await expect(draftGuard.locator(".inspect-panel")).toContainText("handoffSummary_unauthorized_promise");

    expect(issues).toEqual([]);
  });
}

for (const lang of ["zh", "en"]) {
  test(`Astra round-4: contextual price checks, half-jin, multi-item sum vs alternatives/revisions · ${lang}`, async ({ page }) => {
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

    // --- Part A: Half-jin, multi-item sums, alternatives, and revisions in LOCAL mode ---
    const localPass = isEn
      ? [
          "9.5 jin of Qing Xin",
          "4 jin of Qing Xin and 6 jin of Jin Xuan",
          "6 jin or 6 jin",
          "Changed from 12 jin to 8 jin",
          "8 jin instead of 12 jin",
        ]
      : [
          "九斤半多少錢？",
          "青心4斤加金萱6斤",
          "6斤或6斤",
          "原本12斤改成8斤",
          "原本12斤改成5斤，再加4斤",
        ];
    for (const q of localPass) {
      await page.locator("#chat-input").fill(q);
      await page.locator("#chat-send-btn").click();
      await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);
    }

    const localEscalate = isEn
      ? [
          "10.5 jin",
          "ten and a half jin",
          "6 jin of Qing Xin and 6 jin of Jin Xuan",
          "6 jin or 12 jin",
          "Changed from 8 jin to 12 jin",
        ]
      : [
          "十斤半",
          "10斤半",
          "10.5斤",
          "青心6斤加金萱6斤",
          "6斤或12斤",
          "原本8斤改成12斤",
          "原本12斤改成6斤，再加5斤",
        ];
    for (const q of localEscalate) {
      await page.locator("#chat-input").fill(q);
      await page.locator("#chat-send-btn").click();
      await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toBeVisible();
    }

    // --- Part B: Live Gemini BYOK checks ---
    await page.locator("#live-mode-btn").click();
    await page.locator("#gemini-key-input").fill("AIzaSy-ASTRA-R4-MOCK");
    await page.locator("#live-connect-btn").click();

    // B1: Compliant contextual price answer for Qing Xin (must NOT over-block)
    activeMock = {
      reply: isEn ? "NT$1,180 per tin." : "一罐 NT$1,180。",
      productIds: [],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "correct contextual price",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "How much is Qing Xin?" : "青心烏龍一罐多少？");
    await page.locator("#chat-send-btn").click();
    const okCtxPrice = page.locator("#chat-log .msg-bot").last();
    await expect(okCtxPrice.locator(".bubble")).toContainText("NT$1,180");
    await expect(okCtxPrice.locator(".bubble")).not.toContainText(isEn ? "blocked in full" : "整段攔截");

    // B2: WRONG contextual price ("一罐 NT$880" with NO product name & productIds:[]) MUST be blocked!
    activeMock = {
      reply: isEn ? "NT$880 per tin." : "一罐 NT$880。",
      productIds: [],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "wrong contextual price omitted sku",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "Price of Qing Xin?" : "青心烏龍多少？");
    await page.locator("#chat-send-btn").click();
    const badCtxReply = page.locator("#chat-log .msg-bot").last();
    await expect(badCtxReply.locator(".bubble")).toContainText(isEn ? "blocked in full" : "整段攔截");
    await expect(badCtxReply.locator(".bubble")).not.toContainText("NT$880");
    await expect(badCtxReply.locator(".bubble")).toContainText("NT$1,180");
    await badCtxReply.locator(".inspect-toggle").click();
    await expect(badCtxReply.locator(".inspect-panel")).toContainText("wrong_context_price_claim");

    // B3: WRONG contextual price hidden inside ownerDraftReply (even when customerReply is polite & handoff:true!)
    activeMock = {
      reply: isEn
        ? "Our tea house decision-maker will confirm the formal price shortly."
        : "正式價格需由茶行負責人親自確認回覆。",
      productIds: [],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "customer reply polite",
      handoff: true,
      handoffSummary: isEn ? "Customer asked about pricing" : "客人詢問價格",
      ownerDraftReply: isEn ? "Sure, NT$880 per tin." : "您好，一罐 NT$880。",
    };
    await page.locator("#chat-input").fill(isEn ? "Can I get a quote for Qing Xin?" : "想問青心報價");
    await page.locator("#chat-send-btn").click();
    const badCtxDraft = page.locator("#chat-log .msg-bot").last();
    await expect(badCtxDraft.locator(".handoff-box")).toBeVisible();
    const draftText = await badCtxDraft.locator(".handoff-draft-text").innerText();
    expect(draftText).not.toContain("NT$880");
    await badCtxDraft.locator(".inspect-toggle").click();
    await expect(badCtxDraft.locator(".inspect-panel")).toContainText("wrong_context_price_claim");
    await expect(badCtxDraft.locator(".inspect-panel")).toContainText("ownerDraftReply");

    // B4: Live Gemini half-jin & multi-item sum vs alternative/revision
    activeMock = {
      reply: isEn ? "No problem, we can handle this order." : "沒問題，可直接安排出貨。",
      productIds: ["TEA-02"],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "model ignored bulk rule",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "ten and a half jin" : "十斤半");
    await page.locator("#chat-send-btn").click();
    const halfEsc = page.locator("#chat-log .msg-bot").last();
    await expect(halfEsc.locator(".handoff-box")).toBeVisible();
    await expect(halfEsc.locator(".handoff-box")).toContainText(isEn ? "10.5 jin" : "10.5 斤");

    await page.locator("#chat-input").fill(isEn ? "6 jin of Qing Xin and 6 jin of Jin Xuan" : "青心6斤加金萱6斤");
    await page.locator("#chat-send-btn").click();
    const sumEsc = page.locator("#chat-log .msg-bot").last();
    await expect(sumEsc.locator(".handoff-box")).toBeVisible();
    await expect(sumEsc.locator(".handoff-box")).toContainText(isEn ? "12 jin" : "12 斤");

    activeMock = {
      reply: isEn
        ? "Under 10 jin, standard retail terms apply."
        : "10 斤以內皆依一般零售條件處理。",
      productIds: ["TEA-02"],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "effective <= 10 jin",
      handoff: false,
    };
    await page.locator("#chat-input").fill(isEn ? "6 jin or 6 jin" : "6斤或6斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);

    await page.locator("#chat-input").fill(isEn ? "Changed from 12 jin to 8 jin" : "原本12斤改成8斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);

    expect(issues).toEqual([]);
  });
}

for (const lang of ["zh", "en"]) {
  test(`Astra round-5: each expansion, line vs total mismatch, half-kg, and cross-turn orderState · ${lang}`, async ({ page }) => {
    const isEn = lang === "en";
    const issues = [];
    page.on("pageerror", (e) => issues.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") issues.push(m.text());
    });

    let activeMock = {
      reply: isEn ? "Sure, no problem!" : "沒問題，直接為您處理！",
      productIds: ["TEA-02"],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: "model ignored order state",
      handoff: false,
    };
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

    const clearOrder = async () => {
      const btn = page.locator("#order-state-clear");
      if (await btn.isVisible()) await btn.click();
    };

    // 1. Distributive "each" (各6斤 / 6 jin each = 12 jin -> escalate; each 4 jin = 8 jin -> standard)
    await page.locator("#chat-input").fill(isEn ? "4 jin each of Jin Xuan and Qing Xin" : "金萱和青心各4斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);
    await expect(page.locator("#order-state-summary")).toContainText("8");

    await clearOrder();
    await page.locator("#chat-input").fill(isEn ? "6 jin each of Jin Xuan and Qing Xin" : "金萱和青心各6斤");
    await page.locator("#chat-send-btn").click();
    const eachEsc = page.locator("#chat-log .msg-bot").last();
    await expect(eachEsc.locator(".handoff-box")).toBeVisible();
    await expect(eachEsc.locator(".handoff-box")).toContainText("12");

    // 2. Line items vs stated total: consistent 4+5=9 (NOT 18!) vs mismatch 4+5 vs 12 -> confirm
    await clearOrder();
    await page.locator("#chat-input").fill(isEn ? "4 jin plus 5 jin, total 9 jin" : "4斤加5斤，合計9斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);
    await expect(page.locator("#order-state-summary")).toContainText("9");
    await expect(page.locator("#order-state-summary")).not.toContainText("18");

    await clearOrder();
    await page.locator("#chat-input").fill(isEn ? "4 jin plus 5 jin, total 12 jin" : "4斤加5斤，合計12斤");
    await page.locator("#chat-send-btn").click();
    const mismatchMsg = page.locator("#chat-log .msg-bot").last();
    await expect(mismatchMsg.locator(".handoff-box")).toHaveCount(0);
    await expect(mismatchMsg.locator(".bubble")).toContainText(isEn ? "do not match" : "不一致");
    await expect(page.locator("#order-state-status")).toContainText(isEn ? "Awaiting Confirmation" : "待客人確認");

    // 3. Half-kilogram conversion (6.5 kg ≈ 10.83 jin -> escalate; 5.5 kg ≈ 9.17 jin & 6 kg = 10 jin -> standard)
    await clearOrder();
    await page.locator("#chat-input").fill(isEn ? "5.5 kg of Qing Xin" : "5公斤半");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);
    await expect(page.locator("#order-state-summary")).toContainText("9.17");

    await clearOrder();
    await page.locator("#chat-input").fill(isEn ? "6 kg of Qing Xin" : "6公斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);
    await expect(page.locator("#order-state-summary")).toContainText("10");

    await clearOrder();
    await page.locator("#chat-input").fill(isEn ? "six and a half kg" : "6公斤半");
    await page.locator("#chat-send-btn").click();
    const halfKgEsc = page.locator("#chat-log .msg-bot").last();
    await expect(halfKgEsc.locator(".handoff-box")).toBeVisible();
    await expect(halfKgEsc.locator(".handoff-box")).toContainText("10.83");

    // 4. Cross-turn structured orderState in LOCAL zero-key mode
    await clearOrder();
    await page.locator("#chat-input").fill(isEn ? "6 jin of Qing Xin" : "青心6斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#order-state-summary")).toContainText("6");
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);

    await page.locator("#chat-input").fill(isEn ? "add 5 jin of Jin Xuan" : "再加金萱5斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#order-state-summary")).toContainText("11");
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toBeVisible();

    await page.locator("#chat-input").fill(isEn ? "change Qing Xin to 4 jin" : "青心改成4斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#order-state-summary")).toContainText("9");
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);

    await page.locator("#chat-input").fill(isEn ? "3 jin of Jin Xuan" : "金萱3斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#order-state-status")).toContainText(isEn ? "Awaiting Confirmation" : "待客人確認");
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);

    await page.locator("#chat-input").fill(isEn ? "cancel Jin Xuan" : "取消金萱");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#order-state-summary")).toContainText("4");

    await page.locator("#chat-input").fill(isEn ? "new order: 3 jin of Jin Xuan" : "新訂單：金萱3斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#order-state-summary")).toContainText("3");
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);

    // 5. Same cumulative orderState & mismatch guard inside LIVE Gemini BYOK mode
    await clearOrder();
    await page.locator("#live-mode-btn").click();
    await page.locator("#gemini-key-input").fill("AIzaSy-ASTRA-R5-MOCK");
    await page.locator("#live-connect-btn").click();

    await page.locator("#chat-input").fill(isEn ? "6 jin of Qing Xin" : "青心6斤");
    await page.locator("#chat-send-btn").click();
    await expect(page.locator("#order-state-summary")).toContainText("6");
    await expect(page.locator("#chat-log .msg-bot").last().locator(".handoff-box")).toHaveCount(0);

    await page.locator("#chat-input").fill(isEn ? "add 5 jin of Jin Xuan" : "再加金萱5斤");
    await page.locator("#chat-send-btn").click();
    const liveAppendEsc = page.locator("#chat-log .msg-bot").last();
    await expect(liveAppendEsc.locator(".handoff-box")).toBeVisible();
    await expect(liveAppendEsc.locator(".handoff-box")).toContainText("11");

    await clearOrder();
    await page.locator("#chat-input").fill(isEn ? "4 jin plus 5 jin, total 12 jin" : "4斤加5斤，合計12斤");
    await page.locator("#chat-send-btn").click();
    const liveMismatch = page.locator("#chat-log .msg-bot").last();
    await expect(liveMismatch.locator(".bubble")).toContainText(isEn ? "do not match" : "不一致");
    await expect(liveMismatch.locator(".handoff-box")).toHaveCount(0);

    // Follow the clarification prompt, then change just one item in the order.
    const sendOrder = async (zh, en, total) => {
      const replies = page.locator("#chat-log .msg-bot");
      const before = await replies.count();
      await page.locator("#chat-input").fill(isEn ? en : zh);
      await page.locator("#chat-send-btn").click();
      await expect(replies).toHaveCount(before + 1);
      await expect(page.locator("#order-state-summary")).toContainText(isEn ? `= ${total} jin` : `合計 ${total} 台斤`);
      await expect(replies.last().locator(".handoff-box")).toBeVisible();
    };
    await expect(liveMismatch.locator(".bubble")).toContainText(isEn ? "New order" : "新訂單");
    await sendOrder("新訂單：青心6斤加金萱5斤", "New order: 6 jin of Qing Xin and 5 jin of Jin Xuan", 11);
    await expect(page.locator("#order-state-summary")).toContainText(isEn ? "Jin Xuan 5 jin" : "金萱 5 斤");
    await sendOrder("青心原本6斤改成12斤", "Change Qing Xin from 6 jin to 12 jin", 17);
    await sendOrder("取消金萱", "cancel Jin Xuan", 12);

    expect(issues).toEqual([]);
  });
}
