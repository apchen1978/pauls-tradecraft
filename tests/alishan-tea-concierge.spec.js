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
  await expect(liveReply).toContainText("商戶程式紅線已介入");
  await expect(liveReply.locator('[data-tray-add-id="TEA-05"]')).toHaveCount(0);
  await expect(liveReply.locator('[data-tray-add-id="TEA-02"]')).toHaveCount(1);

  expect(issues).toEqual([]);
});
