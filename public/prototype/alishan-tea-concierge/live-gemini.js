// 雲霧茶室｜選用現場 Gemini 2.5 Flash 試聊模組（BYOK，Key 僅存記憶體，直連 Google API）
// Authority boundary: commercial-policy.js owns SKU resolution, quantity parsing (>10 jin),
// price-to-SKU binding, stock/shipping math, approval/handoff gates, and all-output auditing.
// The model only interprets intent and phrases around program-verified facts.

import {
  COURIER_FEE_TWD,
  CVS_FEE_TWD,
  auditOutputSurface,
  buildOrderClarificationReply,
  detectEscalationPolicy,
  findSkuSpans,
  resolveContextSkus,
} from "./commercial-policy.js?v=3";
import { buildEscalationReply } from "./engine.js?v=8";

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
      "1. Quote prices, weights, origins, brewing guides, and stock ONLY from the provided catalog JSON. Official price/stock/shipping numbers are also computed deterministically by code.",
      "2. If a product has stockStatus='out_of_stock' or stockQty=0, NEVER recommend it, NEVER include its ID in productIds, and NEVER count it toward free shipping. State clearly that it is sold out and offer an in-stock alternative or concrete next step.",
      `3. Current live Taiwan domestic free-shipping threshold is NT$${freeThreshold.toLocaleString()} (below threshold: NT$${COURIER_FEE_TWD} courier or NT$${CVS_FEE_TWD} convenience-store pickup; dispatch 1-2 business days).`,
      "4. NEVER invent unlisted teas (e.g., Dayuling, Lishan, Pu-erh), fabricated lab/SGS certificate numbers, or medical/health-cure claims (e.g., curing insomnia, lowering blood pressure).",
      "5. NEVER promise wholesale discounts (>10 jin), custom discounts, special quotes, guaranteed delivery dates, refunds, or export customs clearance—NOT in reply, NOT in handoffSummary, and NOT in ownerDraftReply. When asked, set handoff=true.",
      "6. Keep replies warm, concise, and practical in English. Use **bold** sparingly for tea names and prices.",
      "STORE GUARDRAILS:",
      ruleLines,
    ].join("\n");
  }

  return [
    "你是「雲霧茶室（阿里山高山茶示範商戶）」的 AI 線上茶師。",
    "嚴格商戶護欄：",
    "1. 所有單價、克數、產區、沖泡方式與庫存，一律只根據下方提供的商品 JSON 回答，絕不憑記憶猜測或改價（正式數據亦會另外由程式直接計算輸出）。",
    "2. 若某款茶的 stockStatus 為 out_of_stock 或 stockQty 為 0，絕不可推薦、絕不可放進 productIds、也絕不可拿它來計算或湊免運；必須明確告知本季售完，並改推其他有現貨茶款或具體下一步。",
    `3. 目前台灣本島免運門檻為單筆滿 NT$${freeThreshold.toLocaleString()} 免運（未滿則宅配 NT$${COURIER_FEE_TWD}、超商取貨 NT$${CVS_FEE_TWD}，現貨約 1–2 工作日送達）。`,
    "4. 絕不杜撰未上架茶款（例如大禹嶺、梨山、普洱）、檢驗字號或任何醫療療效（例如治失眠、降血壓、減肥）；資料庫沒有的資訊一律誠實說明未收錄。",
    "5. 單次超過 10 斤批發、客製折扣、特殊報價、保證交期、退換貨客訴或海外報關文件，一律不可口頭答應（包含顧客回覆、交接摘要與 ownerDraftReply 皆同）：必須將 handoff 設為 true。",
    "6. 請用自然親切的繁體中文（台灣用語）回覆，對商戶決策者請統一稱「茶行負責人」或「店家」。適度用 **粗體** 標示茶名與金額。",
    "商戶規則清單：",
    ruleLines,
  ].join("\n");
}

function buildRequestBody({ userText, lang, products, freeThreshold, rules, history, decision }) {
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
                  courierFeeTwd: COURIER_FEE_TWD,
                  cvsFeeTwd: CVS_FEE_TWD,
                  dispatchDays: "1-2 business days",
                },
                programControlledContext: {
                  resolvedContextSkuIds: decision.contextSkus.map((p) => p.id),
                  requiresOwnerApproval: decision.approval.needsHandoff,
                  approvalReasons: decision.approval.reasons,
                  parsedMaxJin: decision.approval.maxJin,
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

function buildVerifiedFacts(products, freeThreshold, lang, focusSkuIds = []) {
  const isEn = lang === "en";
  const inStockCount = products.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0).length;
  const facts = [
    isEn
      ? `Store Policy · Free Taiwan shipping at NT$${freeThreshold.toLocaleString()}+ (under: NT$${COURIER_FEE_TWD} courier / NT$${CVS_FEE_TWD} store pickup) · ${inStockCount}/${products.length} teas in stock`
      : `商戶核定 · 台灣本島滿 NT$${freeThreshold.toLocaleString()} 免運（未滿宅配 NT$${COURIER_FEE_TWD}／超商 NT$${CVS_FEE_TWD}）· 目前 ${inStockCount}/${products.length} 款現貨`,
  ];

  const uniqueFocus = [...new Set(focusSkuIds)].slice(0, 3);
  for (const pid of uniqueFocus) {
    const p = products.find((item) => item.id === pid);
    if (!p) continue;
    const info = isEn ? p.en : p.zh;
    const isSoldOut = p.stock.status === "out_of_stock" || p.stock.qty <= 0;
    if (isSoldOut) {
      facts.push(
        isEn
          ? `${p.id} ${info.shortName} · NT$${p.priceTwd.toLocaleString()} · SOLD OUT (0 left, excluded from recommendations & free shipping)`
          : `${p.id} ${info.shortName} · NT$${p.priceTwd.toLocaleString()} · 本季售完（0 罐，不推薦、不計入免運）`
      );
    } else {
      const gap = Math.max(0, freeThreshold - p.priceTwd);
      const shipNote =
        gap === 0
          ? isEn
            ? "qualifies for free shipping"
            : "單件已達免運"
          : isEn
            ? `NT$${gap.toLocaleString()} away from free shipping`
            : `距免運差 NT$${gap.toLocaleString()}`;
      facts.push(
        isEn
          ? `${p.id} ${info.shortName} · NT$${p.priceTwd.toLocaleString()} · ${info.stockLabel} · ${shipNote}`
          : `${p.id} ${info.shortName} · NT$${p.priceTwd.toLocaleString()} · ${info.stockLabel} · ${shipNote}`
      );
    }
  }
  return facts;
}

function buildSafeCommercialReplacement({ violations, blockedSoldOutIds, referencedSkuIds, forcedHandoff, approval, products, freeThreshold, lang, userText }) {
  const isEn = lang === "en";
  const thresholdLabel = `NT$${freeThreshold.toLocaleString()}`;
  const inStockProducts = products.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0);
  const pickAlt = () =>
    inStockProducts.find((p) => p.id === "TEA-02") || inStockProducts[0] || null;

  // Priority 1: Forced human approval / escalation (cannot be bypassed by model handoff: false or quantity wording)
  if (forcedHandoff) {
    return buildEscalationReply(userText, lang, { products, freeThreshold, policy: approval });
  }

  // Priority 2: Sold-out violation (explicit or contextual, productIds or prose)
  const soldOutSkuId = blockedSoldOutIds[0];
  if (soldOutSkuId) {
    const soldOutSku = products.find((p) => p.id === soldOutSkuId);
    const alt = pickAlt();
    const soldInfo = soldOutSku ? (isEn ? soldOutSku.en : soldOutSku.zh) : null;
    const altInfo = alt ? (isEn ? alt.en : alt.zh) : null;
    const altIds = alt ? [alt.id] : [];
    const altGap = alt ? Math.max(0, freeThreshold - alt.priceTwd) : freeThreshold;

    const text = isEn
      ? `The previous draft reply violated our live stock rules and was **blocked in full**.\n\n**Verified status from our catalog:**\n• **${soldInfo ? soldInfo.name : soldOutSkuId}** is currently **sold out for the season (0 tins left)**—it cannot be recommended or counted toward the ${thresholdLabel} free-shipping threshold.\n${
          alt && altInfo
            ? `• **Available In-Stock Alternative — ${altInfo.name} (${altInfo.priceLabel})**: ${altInfo.stockLabel}. ${altGap === 0 ? `Already reaches ${thresholdLabel} free shipping.` : `Add NT$${altGap.toLocaleString()} more to reach ${thresholdLabel} free shipping.`}\n`
            : ""
        }• **Next step**: Add the in-stock option below to your Tea Tray, or click LINE contact below to ask our decision-maker about the next harvest.`
      : `剛才的模型回覆違反即時庫存規則，已**整段攔截**，改由可信商品表與本機規則重新產生安全回覆：\n\n• **${soldInfo ? soldInfo.name : soldOutSkuId}** 目前為**本季暫時售完（0 罐）**，無法推薦購買，**也不能拿來計算或湊滿 ${thresholdLabel} 免運門檻**。\n${
          alt && altInfo
            ? `• **現貨替代建議｜${altInfo.name}（${altInfo.priceLabel}）**：${altInfo.stockLabel}，可直接在下方加入茶盤試算（${altGap === 0 ? `單買已達 ${thresholdLabel} 免運` : `再搭購 NT$${altGap.toLocaleString()} 即達 ${thresholdLabel} 免運`}）。\n`
            : ""
        }• **下一步**：可直接改選下方現貨茶款，或點下方「加 LINE 聯絡我們」交由茶行負責人確認下季新茶通知（示範頁不送出資料）。`;

    return {
      text,
      productIds: altIds,
      rules: ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"],
      handoff: null,
    };
  }

  // Priority 3: Bound price or free-shipping violation (supports multiple SKUs mentioned in same sentence)
  const wrongSkuIds = [...new Set(violations.filter((v) => v.sku).map((v) => v.sku))];
  const summaryIds = wrongSkuIds.length
    ? wrongSkuIds
    : referencedSkuIds.length
      ? referencedSkuIds
      : [];
  const summaryInStock = summaryIds
    .map((id) => inStockProducts.find((p) => p.id === id))
    .filter(Boolean)
    .slice(0, 3);
  const finalCards = summaryInStock.length ? summaryInStock : pickAlt() ? [pickAlt()] : [];

  const bulletLines = finalCards.map((sku) => {
    const info = isEn ? sku.en : sku.zh;
    const gap = Math.max(0, freeThreshold - sku.priceTwd);
    return isEn
      ? `• **${info.name}**: **${info.priceLabel}** (${info.stockLabel}) — ${gap === 0 ? `single item qualifies for free Taiwan shipping (${thresholdLabel}+).` : `NT$${gap.toLocaleString()} away from the ${thresholdLabel} free-shipping threshold.`}`
      : `• **${info.name}**：正確示範單價 **${info.priceLabel}**（${info.stockLabel}），${gap === 0 ? `單買已達 ${thresholdLabel} 免運門檻。` : `距目前 ${thresholdLabel} 免運門檻尚差 NT$${gap.toLocaleString()}。`}`;
  });

  const text = isEn
    ? `The previous draft reply contained an unverified price or shipping claim and was **blocked in full**.\n\n**Verified figures directly from our catalog & policy:**\n${bulletLines.join("\n")}\n• **Taiwan Shipping Policy**: Free shipping at **${thresholdLabel}+**; under threshold is **NT$${COURIER_FEE_TWD} courier** or **NT$${CVS_FEE_TWD} convenience-store pickup** (in-stock dispatch in 1–2 business days).\n• **Next step**: Use the Tea Tray below for live shipping math, or contact our tea house decision-maker for anything outside standard catalog terms.`
    : `剛才的模型回覆出現與資料表不符的價格或運費主張，已**整段攔截**，改由可信商品資料與本機規則重新產生回覆：\n\n${bulletLines.join("\n")}\n• **台灣本島運費規則**：單筆滿 **${thresholdLabel} 免運**；未滿則宅配 **NT$${COURIER_FEE_TWD}**、超商取貨 **NT$${CVS_FEE_TWD}**（現貨 1–2 工作日送達）。\n• **下一步**：可直接把下方現貨茶款加入茶盤即時試算，或點「加 LINE 聯絡我們」由茶行負責人確認正式條件。`;

  return {
    text,
    productIds: finalCards.map((p) => p.id),
    rules: ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"],
    handoff: null,
  };
}

// Program-owned decision evaluator exported for deterministic unit testing and runtime reuse
export function governModelOutput({ userText, history = [], parsed, products, freeThreshold, rules, lang = "zh", orderState = null }) {
  const isEn = lang === "en";

  // 0. If the shared order controller requires clarification (total mismatch / ambiguous append vs revise vs new),
  //    never let the model guess or commit—return deterministic clarification immediately.
  if (orderState && orderState.status === "needs_confirmation") {
    const clarify = buildOrderClarificationReply(orderState, lang);
    const verifiedFacts = buildVerifiedFacts(products, freeThreshold, lang, []);
    return {
      ...clarify,
      verifiedFacts,
      isLiveGemini: true,
      blockedFullReply: true,
      replacedDraftOrSummary: false,
      enforcementMode: "ORDER_CONFIRMATION_REQUIRED",
    };
  }

  const validRuleSet = new Set(rules.map((r) => r.id));
  const rawProductIds = Array.isArray(parsed.productIds) ? [...new Set(parsed.productIds)] : [];
  const rawReplyText = String(parsed.reply || "");
  const modelHandoff = Boolean(parsed.handoff);
  const rawHandoffSummary = String(parsed.handoffSummary || "");
  const rawOwnerDraft = String(parsed.ownerDraftReply || "");

  // 1. Canonical program-owned decision before inspecting model prose
  const approval = detectEscalationPolicy(userText, products, orderState);
  const contextSkus = resolveContextSkus(userText, history, products);

  // 2. Audit ALL model output surfaces with the exact same commercial-policy controller
  const replyAudit = auditOutputSurface({
    surface: "customerReply",
    text: rawReplyText,
    products,
    freeThreshold,
    contextSkus,
    rawProductIds,
  });

  const summaryAudit = modelHandoff
    ? auditOutputSurface({
        surface: "handoffSummary",
        text: rawHandoffSummary,
        products,
        freeThreshold,
        contextSkus,
      })
    : { ok: true, violations: [], blockedSoldOutIds: [] };

  const draftAudit = modelHandoff
    ? auditOutputSurface({
        surface: "ownerDraftReply",
        text: rawOwnerDraft,
        products,
        freeThreshold,
        contextSkus,
      })
    : { ok: true, violations: [], blockedSoldOutIds: [] };

  const allViolations = [
    ...replyAudit.violations,
    ...summaryAudit.violations,
    ...draftAudit.violations,
  ];
  const blockedSoldOutIds = [
    ...new Set([
      ...replyAudit.blockedSoldOutIds,
      ...summaryAudit.blockedSoldOutIds,
      ...draftAudit.blockedSoldOutIds,
    ]),
  ];
  const referencedSkuIds = [
    ...new Set([
      ...replyAudit.explicitSkuIds,
      ...replyAudit.contextSkuIds,
      ...contextSkus.map((p) => p.id),
    ]),
  ];

  if (approval.needsHandoff && !modelHandoff) {
    allViolations.push({
      code: "handoff_suppressed",
      detail: `Model returned handoff=false despite policy trigger(s): ${approval.reasons.join(", ")}`,
    });
  }

  const replyViolatesPromise = replyAudit.violations.some((v) => v.code === "unauthorized_promise");
  const secondaryViolatesPromise =
    summaryAudit.violations.some((v) => v.code.includes("unauthorized_promise")) ||
    draftAudit.violations.some((v) => v.code.includes("unauthorized_promise"));
  const forcedHandoff = approval.needsHandoff || replyViolatesPromise || secondaryViolatesPromise;

  const inStockProductSet = new Set(
    products.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0).map((p) => p.id)
  );
  const inStockCount = inStockProductSet.size;
  const stockSnapshot = isEn
    ? `${inStockCount}/${products.length} listed teas currently in stock (free shipping >= NT$${freeThreshold.toLocaleString()})`
    : `目前 ${inStockCount}/${products.length} 款茶有現貨（免運門檻 NT$${freeThreshold.toLocaleString()}）`;

  const blockedFullReply = !replyAudit.ok || forcedHandoff;
  const replacedDraftOrSummary = !summaryAudit.ok || !draftAudit.ok;

  let finalText;
  let finalProductIds;
  let finalRules;
  let finalHandoffObj;
  let verifiedFocusIds;
  let enforcementMode;

  if (blockedFullReply) {
    const safe = buildSafeCommercialReplacement({
      violations: allViolations,
      blockedSoldOutIds,
      referencedSkuIds,
      forcedHandoff,
      approval,
      products,
      freeThreshold,
      lang,
      userText,
    });
    finalText = safe.text;
    finalProductIds = safe.productIds;
    finalRules = safe.rules;
    finalHandoffObj = safe.handoff;
    verifiedFocusIds = forcedHandoff ? [] : [...blockedSoldOutIds, ...safe.productIds];
    enforcementMode = "DETERMINISTIC_FULL_REPLACEMENT";
  } else {
    finalText = rawReplyText;
    finalProductIds = rawProductIds.filter((id) => inStockProductSet.has(id)).slice(0, 3);
    const appliedRules = Array.isArray(parsed.rulesApplied)
      ? [...new Set(parsed.rulesApplied.filter((id) => validRuleSet.has(id)))]
      : [];
    finalRules = appliedRules.length ? appliedRules : ["RULE-PRICE-DB-ONLY"];

    if (modelHandoff) {
      const safeEscalation = buildEscalationReply(userText, lang, {
        products,
        freeThreshold,
        policy: approval,
      }).handoff;

      finalHandoffObj = {
        type: isEn ? "Live Gemini Escalation (Audited)" : "即時 Gemini 偵測需人工接手（已覆核）",
        quantity: safeEscalation.quantity,
        stockSnapshot,
        requestedTerm: summaryAudit.ok && rawHandoffSummary
          ? rawHandoffSummary
          : safeEscalation.requestedTerm,
        notPromised: safeEscalation.notPromised,
        ownerAction: safeEscalation.ownerAction,
        ownerDraftReply: draftAudit.ok && rawOwnerDraft
          ? rawOwnerDraft
          : safeEscalation.ownerDraftReply,
      };
      enforcementMode = replacedDraftOrSummary
        ? "HANDOFF_SECONDARY_OUTPUT_REPLACED"
        : "MODEL_PHRASING_WITH_VERIFIED_FACTS";
    } else {
      finalHandoffObj = null;
      enforcementMode = "MODEL_PHRASING_WITH_VERIFIED_FACTS";
    }

    verifiedFocusIds = [
      ...new Set([
        ...finalProductIds,
        ...replyAudit.explicitSkuIds,
        ...replyAudit.contextSkuIds,
      ]),
    ];
  }

  const verifiedFacts = buildVerifiedFacts(products, freeThreshold, lang, verifiedFocusIds);
  const violationCodes = [...new Set(allViolations.map((v) => v.code))];

  const dbRecords = [
    isEn
      ? `LIVE CALL · ${GEMINI_MODEL} grounded with ${products.length} catalog rows + NT$${freeThreshold.toLocaleString()} shipping rule`
      : `即時連線 · ${GEMINI_MODEL} 讀取目前 ${products.length} 筆茶品表 ＋ 免運門檻 NT$${freeThreshold.toLocaleString()}`,
    ...(contextSkus.length > 0
      ? [
          isEn
            ? `CONTEXT SKUs · Resolved from customer query: ${contextSkus.map((p) => p.id).join(", ")}`
            : `上下文商品辨識 · 依客人提問鎖定：${contextSkus.map((p) => p.id).join("、")}`,
        ]
      : []),
    ...(approval.maxJin > 0
      ? [
          isEn
            ? `QUANTITY PARSER · Detected ${approval.maxJin} jin (bulk limit >10 jin → ${approval.exceedsBulkLimit ? "ESCALATE" : "STANDARD"})`
            : `數量單位解析 · 偵測 ${approval.maxJin} 斤（超過 10 斤紅線 → ${approval.exceedsBulkLimit ? "強制轉人工" : "未超限"}）`,
        ]
      : []),
    ...(blockedFullReply
      ? [
          isEn
            ? `CODE GUARDRAIL (${enforcementMode}) · Replaced non-compliant output: ${violationCodes.join(", ") || "forced_handoff"}`
            : `商戶程式紅線已整段攔截（${enforcementMode}）· 原因：${violationCodes.join("、") || "forced_handoff"}`,
        ]
      : replacedDraftOrSummary
        ? [
            isEn
              ? `CODE GUARDRAIL (${enforcementMode}) · Replaced non-compliant handoff summary/draft: ${violationCodes.join(", ")}`
              : `商戶程式紅線已攔截交接單／草稿 · 原因：${violationCodes.join("、")}`,
          ]
        : [
            isEn
              ? "CODE AUDIT · All outputs (reply, handoff, draft) passed commercial-policy checks; facts computed by code"
              : "程式覆核通過 · 顧客回覆、交接單與草稿皆符合商務紅線，核定數據由程式直接輸出",
          ]),
    ...finalProductIds.map((pid) => {
      const p = products.find((item) => item.id === pid);
      const info = isEn ? p.en : p.zh;
      return `${p.id} ${info.shortName} · ${info.priceLabel} · ${info.stockLabel}`;
    }),
  ];

  const sanitizedPayload = JSON.stringify(
    {
      mode: "LIVE_BYOK_DIRECT_BROWSER",
      enforcementMode,
      endpoint: GEMINI_ENDPOINT,
      authHeader: "x-goog-api-key: [REDACTED_IN_MEMORY_ONLY]",
      programDecision: {
        contextSkuIds: contextSkus.map((p) => p.id),
        parsedMaxJin: approval.maxJin,
        exceedsBulkLimit: approval.exceedsBulkLimit,
        requiresOwnerApproval: approval.needsHandoff,
        approvalReasons: approval.reasons,
      },
      guardrailReport: {
        blockedFullReply,
        replacedDraftOrSummary,
        forcedHandoff,
        violations: allViolations,
        blockedSoldOutIds,
      },
      finalContract: {
        productIds: finalProductIds,
        rulesApplied: finalRules,
        handoff: Boolean(finalHandoffObj),
      },
    },
    null,
    2
  );

  return {
    text: finalText,
    productIds: finalProductIds,
    verifiedFacts,
    dbRecords,
    rules: finalRules,
    whySafe: blockedFullReply || replacedDraftOrSummary
      ? isEn
        ? "All commercial outputs (customer reply, handoff card, and owner draft reply) passed through the shared deterministic policy controller—non-compliant claims were replaced in full."
        : "顧客回覆、店家交接單與可複製回覆草稿皆套用同一套共用商務決策控制模組，違規內容已整段替換為可信版本。"
      : parsed.whySafe ||
        (isEn
          ? "Prices, stock, free-shipping math, and approval gates are computed by shared deterministic code; the model only handles phrasing."
          : "商品辨識、單價、庫存、免運與核准權一律由程式決策，模型只負責理解需求與組織表達。"),
    handoff: finalHandoffObj,
    payload: sanitizedPayload,
    isLiveGemini: true,
    blockedFullReply,
    replacedDraftOrSummary,
    enforcementMode,
  };
}

export async function askLiveGemini({ apiKey, userText, lang = "zh", products, freeThreshold, rules, history = [], orderState = null }) {
  const cleanKey = String(apiKey || "").trim();
  const isEn = lang === "en";
  if (!cleanKey) {
    throw new Error(isEn ? "Please paste a Gemini API key first." : "請先貼上您的 Gemini API Key。");
  }

  const decision = {
    approval: detectEscalationPolicy(userText, products, orderState),
    contextSkus: resolveContextSkus(userText, history, products),
    orderState,
  };

  // Short-circuit: if order state needs customer confirmation, do NOT ask LLM to guess
  if (orderState && orderState.status === "needs_confirmation") {
    return governModelOutput({
      userText,
      history,
      parsed: { reply: "", productIds: [], rulesApplied: [], whySafe: "", handoff: false },
      products,
      freeThreshold,
      rules,
      lang,
      orderState,
    });
  }

  const body = buildRequestBody({ userText, lang, products, freeThreshold, rules, history, decision });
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

  return governModelOutput({
    userText,
    history,
    parsed,
    products,
    freeThreshold,
    rules,
    lang,
    orderState,
  });
}
