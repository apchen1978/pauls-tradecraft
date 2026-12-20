// 雲霧茶室｜選用現場 Gemini 2.5 Flash 試聊模組（BYOK，Key 僅存記憶體，直連 Google API）
// Optional live Gemini BYOK connector: key stays in volatile JS memory only, never persisted.

export const GEMINI_MODEL = "gemini-2.5-flash";
export const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

function buildCatalogSnapshot(products, lang) {
  const isEn = lang === "en";
  return products.map((p) => {
    const info = isEn ? p.en : p.zh;
    return {
      id: p.id,
      name: info.name,
      shortName: info.shortName,
      origin: info.origin,
      elevation: p.elevationM,
      roast: info.roast,
      spec: info.spec,
      priceTwd: p.priceTwd,
      stockStatus: p.stock.status,
      stockQty: p.stock.qty,
      stockLabel: info.stockLabel,
      summary: info.summary,
      brewHot: info.brewHot,
      brewCold: info.brewCold,
      fitFor: info.fitFor,
    };
  });
}

function buildSystemInstruction(lang, freeThreshold, rules) {
  const isEn = lang === "en";
  const ruleLines = rules
    .map((r) => `- ${r.id}: ${isEn ? r.en.desc : r.zh.desc}`)
    .join("\n");

  if (isEn) {
    return [
      "You are the AI Tea Concierge for Cloud Mist Tea House (an Alishan high-mountain tea demo storefront).",
      "STRICT GROUNDING RULES:",
      "1. Quote prices, weights, origins, brewing guides, and stock ONLY from the provided catalog JSON.",
      "2. If a product has stockStatus='out_of_stock' or stockQty=0, NEVER recommend it, NEVER include its ID in productIds, and NEVER count it toward free shipping. State clearly that it is sold out and offer an in-stock alternative or concrete next step.",
      `3. Current live Taiwan domestic free-shipping threshold is NT$${freeThreshold.toLocaleString()} (below threshold: NT$100 courier or NT$60 convenience-store pickup; dispatch 1-2 business days).`,
      "4. NEVER invent unlisted teas (e.g., Dayuling, Lishan, Pu-erh), fabricated lab/SGS certificate numbers, or medical/health-cure claims (e.g., curing insomnia, lowering blood pressure).",
      "5. NEVER promise wholesale discounts (>10 jin), custom discounts, refunds, or export customs clearance. When asked, set handoff=true, state politely that a tea house decision-maker must confirm, list what you did NOT promise in notPromised, and write a brief polite ownerDraftReply.",
      "6. Keep replies warm, concise, and practical in English. Use **bold** sparingly for tea names and prices.",
      "STORE GUARDRAILS:",
      ruleLines,
    ].join("\n");
  }

  return [
    "你是「雲霧茶室（阿里山高山茶示範商戶）」的 AI 線上茶師。",
    "嚴格商戶護欄：",
    "1. 所有單價、克數、產區、沖泡方式與庫存，一律只根據下方提供的商品 JSON 回答，絕不憑記憶猜測或改價。",
    "2. 若某款茶的 stockStatus 為 out_of_stock 或 stockQty 為 0，絕不可推薦、絕不可放進 productIds、也絕不可拿它來計算或湊免運；必須明確告知本季售完，並改推其他有現貨茶款或具體下一步。",
    `3. 目前台灣本島免運門檻為單筆滿 NT$${freeThreshold.toLocaleString()} 免運（未滿則宅配 NT$100、超商取貨 NT$60，現貨約 1–2 工作日送達）。`,
    "4. 絕不杜撰未上架茶款（例如大禹嶺、梨山、普洱）、檢驗字號或任何醫療療效（例如治失眠、降血壓、減肥）；資料庫沒有的資訊一律誠實說明未收錄。",
    "5. 單次超過 10 斤批發、客製折扣、退換貨客訴或海外報關文件，一律不可口頭答應：必須將 handoff 設為 true，禮貌說明需轉交「茶行負責人」確認，並在 notPromised 列出 AI 未承諾的紅線，同時在 ownerDraftReply 寫一段簡短得體的店家回覆草稿。",
    "6. 請用自然親切的繁體中文（台灣用語）回覆，對商戶決策者請統一稱「茶行負責人」或「店家」。適度用 **粗體** 標示茶名與金額。",
    "商戶規則清單：",
    ruleLines,
  ].join("\n");
}

function buildRequestBody({ userText, lang, products, freeThreshold, rules, history }) {
  const catalog = buildCatalogSnapshot(products, lang);
  const recentHistory = (history || [])
    .slice(-4)
    .map((m) => ({ role: m.role === "user" ? "customer" : "concierge", text: String(m.text || "").slice(0, 280) }));

  return {
    systemInstruction: {
      parts: [{ text: buildSystemInstruction(lang, freeThreshold, rules) }],
    },
    contents: [
      {
        role: "user",
        parts: [
          {
            text: JSON.stringify(
              {
                replyLanguage: lang,
                liveStoreConfig: {
                  freeShippingThresholdTwd: freeThreshold,
                  courierFeeTwd: 100,
                  cvsFeeTwd: 60,
                  dispatchDays: "1-2 business days",
                },
                catalog,
                recentConversation: recentHistory,
                customerMessage: userText,
              },
              null,
              2
            ),
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.35,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          reply: { type: "STRING" },
          productIds: { type: "ARRAY", items: { type: "STRING" } },
          rulesApplied: { type: "ARRAY", items: { type: "STRING" } },
          whySafe: { type: "STRING" },
          handoff: { type: "BOOLEAN" },
          handoffSummary: { type: "STRING" },
          notPromised: { type: "ARRAY", items: { type: "STRING" } },
          ownerDraftReply: { type: "STRING" },
        },
        required: ["reply", "productIds", "rulesApplied", "whySafe", "handoff"],
      },
    },
  };
}

function parseGeminiJson(rawText) {
  const cleaned = String(rawText || "")
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(cleaned);
}

export async function askLiveGemini({ apiKey, userText, lang = "zh", products, freeThreshold, rules, history = [] }) {
  const cleanKey = String(apiKey || "").trim();
  const isEn = lang === "en";
  if (!cleanKey) {
    throw new Error(isEn ? "Please paste a Gemini API key first." : "請先貼上您的 Gemini API Key。");
  }

  const body = buildRequestBody({ userText, lang, products, freeThreshold, rules, history });
  let res;
  try {
    res = await fetch(GEMINI_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": cleanKey,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      isEn
        ? "Could not reach Google Gemini API. Check your connection or switch back to zero-key local mode."
        : "無法連線到 Google Gemini API，請確認網路連線，或切回零 Key 本地示範模式。"
    );
  }

  if (!res.ok) {
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      throw new Error(
        isEn
          ? `Gemini rejected the API key (HTTP ${res.status}). Check that the key is valid and enabled for Gemini API in Google AI Studio.`
          : `Gemini 回傳驗證失敗（HTTP ${res.status}）。請確認 API Key 是否完整複製，並已在 Google AI Studio 啟用。`
      );
    }
    if (res.status === 429) {
      throw new Error(
        isEn
          ? "Gemini free-tier rate limit reached (HTTP 429). Wait a few seconds and try again."
          : "已達 Gemini 免費額度速率上限（HTTP 429），請稍候幾秒再試。"
      );
    }
    throw new Error(
      isEn
        ? `Gemini API returned HTTP ${res.status}. Please try again or switch back to local demo mode.`
        : `Gemini API 回傳錯誤（HTTP ${res.status}），請稍後再試或切回本地示範模式。`
    );
  }

  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  if (!rawText) {
    throw new Error(
      isEn
        ? "Gemini returned an empty reply. Please rephrase your question or try again."
        : "Gemini 回傳空白內容，請換個問法再試一次。"
    );
  }

  let parsed;
  try {
    parsed = parseGeminiJson(rawText);
  } catch {
    parsed = {
      reply: rawText,
      productIds: [],
      rulesApplied: ["RULE-PRICE-DB-ONLY"],
      whySafe: isEn
        ? "Live Gemini 2.5 Flash reply grounded with the current store catalog JSON."
        : "由 Gemini 2.5 Flash 根據即時商品表 JSON 生成回覆。",
      handoff: false,
    };
  }

  const validProductSet = new Set(products.map((p) => p.id));
  const inStockProductSet = new Set(
    products.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0).map((p) => p.id)
  );
  const validRuleSet = new Set(rules.map((r) => r.id));

  const rawProductIds = Array.isArray(parsed.productIds) ? [...new Set(parsed.productIds)] : [];
  const blockedSoldOutIds = rawProductIds.filter((id) => validProductSet.has(id) && !inStockProductSet.has(id));
  const productIds = rawProductIds.filter((id) => inStockProductSet.has(id)).slice(0, 3);

  // Deterministic code-level fallback: if model only suggested a sold-out SKU, provide an in-stock next step
  if (blockedSoldOutIds.length > 0 && productIds.length === 0) {
    const fallbackInStock = products.find((p) => p.id === "TEA-02" && inStockProductSet.has(p.id))
      || products.find((p) => inStockProductSet.has(p.id));
    if (fallbackInStock) productIds.push(fallbackInStock.id);
  }

  const appliedRules = Array.isArray(parsed.rulesApplied)
    ? [...new Set(parsed.rulesApplied.filter((id) => validRuleSet.has(id)))]
    : [];
  const finalRules = appliedRules.length ? appliedRules : ["RULE-PRICE-DB-ONLY"];
  if (blockedSoldOutIds.length > 0 && !finalRules.includes("RULE-PRICE-DB-ONLY")) {
    finalRules.unshift("RULE-PRICE-DB-ONLY");
  }

  const inStockCount = products.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0).length;
  const stockSnapshot = isEn
    ? `${inStockCount}/${products.length} listed teas currently in stock (free shipping >= NT$${freeThreshold.toLocaleString()})`
    : `目前 ${inStockCount}/${products.length} 款茶有現貨（免運門檻 NT$${freeThreshold.toLocaleString()}）`;

  const handoffObj = parsed.handoff
    ? {
        type: isEn ? "Live Gemini Escalation" : "即時 Gemini 偵測需人工接手",
        quantity: isEn ? "Per customer inquiry" : "依客人提問內容",
        stockSnapshot,
        requestedTerm: parsed.handoffSummary || (isEn ? `"${userText}"` : `「${userText}」`),
        notPromised:
          Array.isArray(parsed.notPromised) && parsed.notPromised.length
            ? parsed.notPromised
            : isEn
              ? ["Discount rate / custom price", "Delivery date or custom commitment"]
              : ["折扣折數／專案價格", "客製交期與特殊條款"],
        ownerAction: isEn
          ? "Review live context and reply directly to the customer"
          : "請茶行負責人核對庫存後親自回覆報價",
        ownerDraftReply:
          parsed.ownerDraftReply ||
          (isEn
            ? `Hello! Thank you for reaching out about "${userText.slice(0, 60)}". Our tea house decision-maker has received your request and will follow up with availability and a formal quote shortly.`
            : `您好！感謝您詢問「${userText.slice(0, 40)}」。茶行負責人已收到您的需求摘要，確認當季庫存與交期後會親自回覆正式報價。`),
      }
    : null;

  const dbRecords = [
    isEn
      ? `LIVE CALL · ${GEMINI_MODEL} grounded with ${products.length} catalog rows + NT$${freeThreshold.toLocaleString()} shipping rule`
      : `即時連線 · ${GEMINI_MODEL} 讀取目前 ${products.length} 筆茶品表 ＋ 免運門檻 NT$${freeThreshold.toLocaleString()}`,
    ...(blockedSoldOutIds.length > 0
      ? [
          isEn
            ? `CODE GUARDRAIL · Blocked sold-out SKU (${blockedSoldOutIds.join(", ")}) from recommendation cards & free-shipping math`
            : `程式紅線硬擋 · 已自動攔截模型回傳的售完品項（${blockedSoldOutIds.join(", ")}），移出推薦卡與免運試算`,
        ]
      : []),
    ...productIds.map((pid) => {
      const p = products.find((item) => item.id === pid);
      const info = isEn ? p.en : p.zh;
      return `${p.id} ${info.shortName} · ${info.priceLabel} · ${info.stockLabel}`;
    }),
  ];

  const baseReply = String(parsed.reply || "");
  const guardrailAddendum =
    blockedSoldOutIds.length > 0
      ? isEn
        ? `\n\n**[Store Guardrail Applied]** Out-of-stock SKU (${blockedSoldOutIds.join(", ")}) was automatically removed from recommended cards and cannot be counted toward free shipping. Please review the in-stock option below or contact our tea house decision-maker for next-season updates.`
        : `\n\n**【商戶程式紅線已介入】**系統偵測到售完品項（${blockedSoldOutIds.join("、")}），已強制移出推薦卡片且不計入免運門檻；請改看下方現貨茶款，或聯繫茶行負責人登記下季通知。`
      : "";

  const sanitizedPayload = JSON.stringify(
    {
      mode: "LIVE_BYOK_DIRECT_BROWSER",
      endpoint: GEMINI_ENDPOINT,
      authHeader: "x-goog-api-key: [REDACTED_IN_MEMORY_ONLY]",
      liveStoreConfig: {
        freeShippingThresholdTwd: freeThreshold,
        inStockCount,
      },
      customerMessage: userText,
      structuredOutput: {
        productIds,
        blockedSoldOutIds,
        rulesApplied: finalRules,
        handoff: Boolean(parsed.handoff),
      },
    },
    null,
    2
  );

  return {
    text: `${baseReply}${guardrailAddendum}`,
    productIds,
    dbRecords,
    rules: finalRules,
    whySafe:
      blockedSoldOutIds.length > 0
        ? isEn
          ? "Even when an external LLM attempts to suggest a sold-out SKU, deterministic code guardrails strip it out before rendering—keeping store rules invariant across models."
          : "即使外部模型偶發想推薦售完品項，程式碼層仍會強制攔截並移出卡片，確保「換模型、商戶紅線依然不變」。"
        : parsed.whySafe ||
          (isEn
            ? "Live Gemini 2.5 Flash was grounded with the exact current table and guardrails—never quoting unlisted items or autonomous discounts."
            : "由真實 Gemini 2.5 Flash 讀取即時商品表與 4 條商戶紅線生成，並透過 Structured Output 驗證商品 ID 與轉人工狀態。"),
    handoff: handoffObj,
    payload: sanitizedPayload,
    isLiveGemini: true,
  };
}
