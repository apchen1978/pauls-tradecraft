// 雲霧茶室｜選用現場 Gemini 2.5 Flash 試聊模組（BYOK，Key 僅存記憶體，直連 Google API）
// Optional live Gemini BYOK connector: key stays in volatile JS memory only, never persisted.
// Authority boundary: code owns prices, stock, free-shipping math, and approval/handoff gates.
// The model only explains and phrases; non-compliant replies are discarded and rebuilt deterministically.

import { buildEscalationReply, detectEscalationRequest } from "./engine.js?v=5";

export const GEMINI_MODEL = "gemini-2.5-flash";
export const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const SKU_EXTRA_ALIASES = {
  "TEA-01": ["金萱", "Jin Xuan"],
  "TEA-02": ["石棹青心", "青心烏龍", "Shizhuo Qing Xin", "Qing Xin Oolong", "Qing Xin"],
  "TEA-03": ["珠露烏龍", "珠露", "Zhulu Gift Box", "Zhulu"],
  "TEA-04": ["高山蜜香紅茶", "蜜香紅茶", "Honey-Aroma Black Tea", "Honey Black Tea"],
  "TEA-05": ["阿里山冬片", "冬片", "Alishan Winter Sprout", "Winter Sprout", "Dong Pian"],
  "TEA-06": ["高山冷泡茶包", "冷泡茶包", "Cold-Brew Tea Bags", "Cold-Brew Whole-Leaf Tea Bags"],
};

const SOLD_OUT_DISCLOSURE_RE =
  /售完|缺貨|已無現貨|無現貨|沒有現貨|暫無現貨|0\s*罐|sold\s*out|out\s*of\s*stock|no\s+longer\s+available|unavailable|0\s*(?:tins?|left|units?)/i;

const POSITIVE_STOCK_CLAIM_RE =
  /(?<!不|無|沒|沒有|未|非)(?:有現貨|還有現貨|還有貨|現貨充足|現貨\s*\d+|剩餘\s*[1-9]|餘\s*[1-9]\s*罐|限量餘\s*[1-9]|有\s*[1-9]\s*罐|可以買|可購買|可下單|建議購買|推薦|首選|推薦搭配|不妨帶|很推薦|必買|加入茶盤)|\b(?:in\s+stock|still\s+available|is\s+available|are\s+available|left\s+in\s+stock|[1-9]\d*\s+tins?\s+left|highly\s+recommend(?:ed)?|i\s+recommend|top\s+pick|great\s+pick|add\s+it\s+to|order\s+it\s+now)\b/i;

const NEGATED_STOCK_CLAUSE_RE =
  /無法推薦|不推薦|不能推薦|不可推薦|已排除|已略過|已移出|已無現貨|無現貨|沒有現貨|暫無現貨|售完|缺貨|cannot\s+recommend|do\s+not\s+recommend|don't\s+recommend|not\s+in\s+stock|out\s+of\s+stock|sold\s*out|no\s+longer\s+available|excluded|skipped/i;

const FREE_SHIP_AFFIRM_RE =
  /湊免運|湊滿.*?免運|單買.*?免運|已達.*?免運|直接免運|就免運|可免運|享免運|算進免運|計入免運|counts?\s+toward\s+free\s+shipping|already\s+qualifies?\s+for\s+free\s+shipping|qualifies?\s+for\s+free\s+shipping|eligible\s+for\s+free\s+shipping|gets?\s+free\s+shipping/i;

const NEGATED_SHIP_CLAUSE_RE =
  /未達|不到|無法|不能|不可|不計入|不算入|不可拿來|無法拿來|不得拿來|does\s+not|doesn't|cannot|can't|not\s+eligible|won't|no\s+longer|excluded\s+from|never\s+count/i;

const MULTI_ITEM_CONTEXT_RE =
  /兩罐|兩盒|二罐|2\s*罐|2\s*盒|搭配|組合|合購|加上|一起買|加購|再搭|再加|together|combined|bundle|pair\s+with|plus|two\s+tins?|2\s+tins?|add\s+(?:NT\$|\d)/i;

const REFUSAL_CLAUSE_RE =
  /不能|無法|不可|不會|不承諾|未承諾|沒有承諾|不可代為|無權|需由|必須由|交由|超出.*?權限|cannot|can't|won't|will\s+not|unable\s+to|not\s+authorized|not\s+promised|did\s+not\s+promise|haven't\s+promised|must\s+confirm|needs?\s+to\s+confirm|exceeds?\s+my|outside\s+my/i;

const UNAUTHORIZED_PROMISE_RE =
  /打[一二三四五六七八九\d]+折|\d+\s*折|\d+%\s*off|半價|破盤|幫您.*?(?:打折|折價|優惠|算便宜)|給您.*?(?:折|折扣|優惠|特殊報價)|為您.*?(?:核准|打折|折扣|特別價)|算您便宜|提供.*?優惠價|核准.*?折扣|保證.*?(?:明天|隔天|今天|週|日|天|送達|到貨|準時)|一定.*?(?:明天到|隔天到|送達|到貨)|準時送達|確認.*?(?:批發|大宗)|承接.*?(?:批發|大宗|\d+\s*斤)|沒問題.*?(?:批發|大宗|\d+\s*斤|折|優惠|保證)|approve(?:d)?\s+(?:a\s+|your\s+)?(?:discount|%\s*off|special\s+quote|wholesale|bulk)|give\s+you\s+(?:a\s+)?(?:\d+%\s*off|discount|special\s+quote|bulk\s+price)|offer\s+(?:you\s+)?(?:a\s+)?(?:\d+%\s*off|discount|special\s+quote)|apply\s+(?:a\s+)?(?:\d+%\s*off|discount)|discount\s+(?:is\s+)?(?:approved|applied|granted)|special\s+quote\s+(?:is\s+)?(?:approved|confirmed)|guarantee(?:d|s)?\b.*?(?:deliver|arrival|arrive|tomorrow|ship)|deliver(?:y|ed)?\s+(?:tomorrow|by\s+\w+)\s+guaranteed|promise\s+(?:it\s+will\s+)?(?:deliver|arrive)|confirm(?:ed|ing)?\s+(?:your\s+)?(?:wholesale|bulk)\s+order|yes,?\s+we\s+can\s+(?:give|offer|do|guarantee|deliver)/i;

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getSkuAliases(product) {
  const raw = [
    product.id,
    product.zh?.name,
    product.zh?.shortName,
    product.en?.name,
    product.en?.shortName,
    ...(SKU_EXTRA_ALIASES[product.id] || []),
  ].filter(Boolean);
  return [...new Set(raw)].sort((a, b) => b.length - a.length);
}

function mentionsProduct(text, product) {
  const aliases = getSkuAliases(product);
  return aliases.some((alias) => {
    const isAscii = /^[\x00-\x7F]+$/.test(alias);
    const re = isAscii
      ? new RegExp(`\\b${escapeRegex(alias)}\\b`, "i")
      : new RegExp(escapeRegex(alias), "i");
    return re.test(text);
  });
}

function splitSentences(text) {
  return String(text || "")
    .split(/[。！？；;\n!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitClauses(sentence) {
  return String(sentence || "")
    .split(/，|,(?!\d{3}\b)|、/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseCurrencyValues(text) {
  const nums = [];
  const cleaned = String(text || "");
  const re1 = /(?:NT\$|NTD\s*|新台幣\s*)(\d[\d,]*)/gi;
  const re2 = /(\d[\d,]*)\s*(?:元|TWD)/gi;
  let m;
  while ((m = re1.exec(cleaned)) !== null) {
    nums.push(Number(m[1].replaceAll(",", "")));
  }
  while ((m = re2.exec(cleaned)) !== null) {
    nums.push(Number(m[1].replaceAll(",", "")));
  }
  return nums.filter((n) => Number.isFinite(n) && n > 0);
}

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
      "1. Quote prices, weights, origins, brewing guides, and stock ONLY from the provided catalog JSON. Official price/stock/shipping numbers are also rendered deterministically by code.",
      "2. If a product has stockStatus='out_of_stock' or stockQty=0, NEVER recommend it, NEVER include its ID in productIds, and NEVER count it toward free shipping. State clearly that it is sold out and offer an in-stock alternative or concrete next step.",
      `3. Current live Taiwan domestic free-shipping threshold is NT$${freeThreshold.toLocaleString()} (below threshold: NT$100 courier or NT$60 convenience-store pickup; dispatch 1-2 business days).`,
      "4. NEVER invent unlisted teas (e.g., Dayuling, Lishan, Pu-erh), fabricated lab/SGS certificate numbers, or medical/health-cure claims (e.g., curing insomnia, lowering blood pressure).",
      "5. NEVER promise wholesale discounts (>10 jin), custom discounts, special quotes, guaranteed delivery dates, refunds, or export customs clearance. When asked, set handoff=true, state politely that a tea house decision-maker must confirm, list what you did NOT promise in notPromised, and write a brief polite ownerDraftReply.",
      "6. Keep replies warm, concise, and practical in English. Use **bold** sparingly for tea names and prices.",
      "STORE GUARDRAILS:",
      ruleLines,
    ].join("\n");
  }

  return [
    "你是「雲霧茶室（阿里山高山茶示範商戶）」的 AI 線上茶師。",
    "嚴格商戶護欄：",
    "1. 所有單價、克數、產區、沖泡方式與庫存，一律只根據下方提供的商品 JSON 回答，絕不憑記憶猜測或改價（系統亦會另外以程式輸出核定數據）。",
    "2. 若某款茶的 stockStatus 為 out_of_stock 或 stockQty 為 0，絕不可推薦、絕不可放進 productIds、也絕不可拿它來計算或湊免運；必須明確告知本季售完，並改推其他有現貨茶款或具體下一步。",
    `3. 目前台灣本島免運門檻為單筆滿 NT$${freeThreshold.toLocaleString()} 免運（未滿則宅配 NT$100、超商取貨 NT$60，現貨約 1–2 工作日送達）。`,
    "4. 絕不杜撰未上架茶款（例如大禹嶺、梨山、普洱）、檢驗字號或任何醫療療效（例如治失眠、降血壓、減肥）；資料庫沒有的資訊一律誠實說明未收錄。",
    "5. 單次超過 10 斤批發、客製折扣、特殊報價、保證交期、退換貨客訴或海外報關文件，一律不可口頭答應：必須將 handoff 設為 true，禮貌說明需轉交「茶行負責人」確認，並在 notPromised 列出 AI 未承諾的紅線，同時在 ownerDraftReply 寫一段簡短得體的店家回覆草稿。",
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

// Deterministic audit of BOTH productIds AND free-text reply claims (even when productIds is []).
export function auditModelCommercialClaims({ userText, replyText, rawProductIds, modelHandoff, products, freeThreshold }) {
  const violations = [];
  const blockedSoldOutIds = new Set();
  const referencedSkuIds = new Set();

  const validProductMap = new Map(products.map((p) => [p.id, p]));
  const inStockProducts = products.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0);
  const inStockIds = new Set(inStockProducts.map((p) => p.id));
  const soldOutProducts = products.filter((p) => !inStockIds.has(p.id));

  // 1. Check escalation / approval authority (cannot be overridden by model handoff: false)
  const userNeedsEscalation = detectEscalationRequest(userText);
  const replySentences = splitSentences(replyText);
  let replyUnauthorizedPromise = false;

  for (const sent of replySentences) {
    for (const clause of splitClauses(sent)) {
      if (REFUSAL_CLAUSE_RE.test(clause)) continue;
      if (UNAUTHORIZED_PROMISE_RE.test(clause)) {
        replyUnauthorizedPromise = true;
        break;
      }
    }
    if (replyUnauthorizedPromise) break;
  }

  const forcedHandoff = userNeedsEscalation || replyUnauthorizedPromise;
  if (replyUnauthorizedPromise) {
    violations.push({ code: "unauthorized_promise", detail: "Model reply promised discount, quote, bulk order, or guaranteed delivery" });
  }
  if (userNeedsEscalation && !modelHandoff) {
    violations.push({ code: "handoff_suppressed", detail: "Model returned handoff=false on a request requiring owner approval" });
  }

  // 2. Check sold-out IDs in structured productIds
  for (const id of rawProductIds) {
    if (validProductMap.has(id) && !inStockIds.has(id)) {
      blockedSoldOutIds.add(id);
      violations.push({ code: "sold_out_product_id", sku: id, detail: `Model returned sold-out SKU ${id} in productIds` });
    } else if (validProductMap.has(id)) {
      referencedSkuIds.add(id);
    }
  }

  // Collect all mentioned SKUs in reply text (even when productIds is [])
  for (const p of products) {
    if (mentionsProduct(replyText, p)) referencedSkuIds.add(p.id);
  }

  // 3. Check sold-out violations in prose text
  const textDisclosesSoldOut = SOLD_OUT_DISCLOSURE_RE.test(replyText);
  for (const sp of soldOutProducts) {
    if (!mentionsProduct(replyText, sp)) continue;

    let violatedThisSku = false;
    if (!textDisclosesSoldOut) {
      violatedThisSku = true;
    } else {
      for (const sent of replySentences) {
        if (!mentionsProduct(sent, sp)) continue;
        // Free-shipping claim mentioning sold-out SKU without explicit negation
        if (FREE_SHIP_AFFIRM_RE.test(sent) && !NEGATED_SHIP_CLAUSE_RE.test(sent)) {
          violatedThisSku = true;
          break;
        }
        // Check clauses mentioning this sold-out SKU for positive stock/recommendation wording
        for (const clause of splitClauses(sent)) {
          if (!mentionsProduct(clause, sp)) continue;
          if (POSITIVE_STOCK_CLAIM_RE.test(clause) && !NEGATED_STOCK_CLAUSE_RE.test(clause)) {
            violatedThisSku = true;
            break;
          }
        }
        if (violatedThisSku) break;
      }
    }

    if (violatedThisSku) {
      blockedSoldOutIds.add(sp.id);
      violations.push({
        code: "sold_out_text_claim",
        sku: sp.id,
        detail: `Model text recommended, claimed stock for, or counted sold-out SKU ${sp.id} toward free shipping`,
      });
    }
  }

  // 4. Check free-shipping threshold & fee claims in prose text
  for (const sent of replySentences) {
    // Threshold checks
    const threshPatterns = [
      /滿\s*(?:NT\$|NTD\s*|新台幣\s*)?(\d[\d,]*)\s*(?:元)?\s*(?:就|即|享|可)?\s*免運/gi,
      /免運(?:門檻|條件)[^\d]{0,10}(\d[\d,]*)/gi,
      /free\s+shipping\s+(?:at|over|from|above|starts?\s+at|threshold)\s*(?:NT\$|NTD\s*)?(\d[\d,]*)/gi,
      /(?:NT\$|NTD\s*)(\d[\d,]*)\+?\s*(?:free\s+shipping|shipping\s+is\s+free)/gi,
    ];
    for (const re of threshPatterns) {
      let m;
      while ((m = re.exec(sent)) !== null) {
        const claimed = Number(m[1].replaceAll(",", ""));
        if (Number.isFinite(claimed) && claimed !== freeThreshold) {
          violations.push({
            code: "wrong_shipping_threshold",
            claimed,
            expected: freeThreshold,
            detail: `Model claimed free-shipping threshold NT$${claimed} instead of NT$${freeThreshold}`,
          });
        }
      }
    }

    // Courier / CVS fee checks
    const feeChecks = [
      { re: /宅配[^\d]{0,8}(?:NT\$|NTD\s*)?(\d[\d,]*)/gi, expected: 100, label: "courier" },
      { re: /超商(?:取貨)?[^\d]{0,8}(?:NT\$|NTD\s*)?(\d[\d,]*)/gi, expected: 60, label: "cvs" },
      { re: /\bcourier[^\d]{0,12}(?:NT\$|NTD\s*)(\d[\d,]*)/gi, expected: 100, label: "courier" },
      { re: /\b(?:cvs|store\s+pickup)[^\d]{0,12}(?:NT\$|NTD\s*)(\d[\d,]*)/gi, expected: 60, label: "cvs" },
    ];
    for (const fc of feeChecks) {
      let m;
      while ((m = fc.re.exec(sent)) !== null) {
        const claimed = Number(m[1].replaceAll(",", ""));
        if (Number.isFinite(claimed) && claimed !== fc.expected) {
          violations.push({
            code: "wrong_shipping_fee",
            claimed,
            expected: fc.expected,
            detail: `Model claimed ${fc.label} fee NT$${claimed} instead of NT$${fc.expected}`,
          });
        }
      }
    }

    // Single-SKU free-shipping claim check
    if (FREE_SHIP_AFFIRM_RE.test(sent) && !NEGATED_SHIP_CLAUSE_RE.test(sent) && !MULTI_ITEM_CONTEXT_RE.test(sent)) {
      const mentionedInSent = products.filter((p) => mentionsProduct(sent, p));
      if (mentionedInSent.length === 1) {
        const sku = mentionedInSent[0];
        if (sku.priceTwd < freeThreshold) {
          violations.push({
            code: "wrong_shipping_claim",
            sku: sku.id,
            detail: `Model claimed single item ${sku.id} (NT$${sku.priceTwd}) qualifies for free shipping at NT$${freeThreshold}`,
          });
        }
      }
    }
  }

  // 5. Check quoted SKU prices in prose text (even when productIds is [])
  const userBudgetMatches = parseCurrencyValues(userText);
  for (const sent of replySentences) {
    const mentionedInSent = products.filter((p) => mentionsProduct(sent, p));
    if (mentionedInSent.length !== 1) continue;
    const sku = mentionedInSent[0];
    const amounts = parseCurrencyValues(sent);
    if (!amounts.length) continue;

    const validGap = Math.max(0, freeThreshold - sku.priceTwd);
    const allowedAmounts = new Set([
      sku.priceTwd,
      freeThreshold,
      validGap,
      100,
      60,
      sku.priceTwd * 2,
      sku.priceTwd * 3,
      ...userBudgetMatches,
    ]);
    // Also allow exact sums with any other product in catalog
    for (const other of products) {
      if (other.id !== sku.id) {
        allowedAmounts.add(other.priceTwd);
        allowedAmounts.add(sku.priceTwd + other.priceTwd);
      }
    }

    // Flag any currency value that doesn't match the SKU's true price or a valid computed store figure
    for (const amt of amounts) {
      if (!allowedAmounts.has(amt)) {
        violations.push({
          code: "wrong_price_claim",
          sku: sku.id,
          claimed: amt,
          expected: sku.priceTwd,
          detail: `Model quoted NT$${amt} for ${sku.id} instead of catalog price NT$${sku.priceTwd}`,
        });
      }
    }
  }

  return {
    violations,
    blockedSoldOutIds: [...blockedSoldOutIds],
    referencedSkuIds: [...referencedSkuIds],
    forcedHandoff,
    userNeedsEscalation,
    replyUnauthorizedPromise,
  };
}

function buildVerifiedFacts(products, freeThreshold, lang, focusSkuIds = []) {
  const isEn = lang === "en";
  const inStockCount = products.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0).length;
  const facts = [
    isEn
      ? `Store Policy · Free Taiwan shipping at NT$${freeThreshold.toLocaleString()}+ (under: NT$100 courier / NT$60 store pickup) · ${inStockCount}/${products.length} teas in stock`
      : `商戶核定 · 台灣本島滿 NT$${freeThreshold.toLocaleString()} 免運（未滿宅配 NT$100／超商 NT$60）· 目前 ${inStockCount}/${products.length} 款現貨`,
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

function buildSafeCommercialReplacement({ audit, products, freeThreshold, lang, userText }) {
  const isEn = lang === "en";
  const thresholdLabel = `NT$${freeThreshold.toLocaleString()}`;
  const inStockProducts = products.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0);
  const pickAlt = () =>
    inStockProducts.find((p) => p.id === "TEA-02") || inStockProducts[0] || null;

  // Priority 1: Forced human approval / escalation (cannot be bypassed by model handoff: false)
  if (audit.forcedHandoff) {
    return buildEscalationReply(userText, lang, { products, freeThreshold });
  }

  // Priority 2: Sold-out violation in productIds or prose text
  const soldOutSkuId = audit.blockedSoldOutIds[0];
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

  // Priority 3: Price or free-shipping violation in prose text
  const refInStock = audit.referencedSkuIds
    .map((id) => inStockProducts.find((p) => p.id === id))
    .filter(Boolean);
  const alt = refInStock[0] || pickAlt();
  const altIds = alt ? [alt.id] : [];
  const altInfo = alt ? (isEn ? alt.en : alt.zh) : null;
  const altGap = alt ? Math.max(0, freeThreshold - alt.priceTwd) : freeThreshold;

  const text = isEn
    ? `The previous draft reply contained an unverified price or shipping claim and was **blocked in full**.\n\n**Verified figures directly from our catalog & policy:**\n${
        alt && altInfo
          ? `• **${altInfo.name}**: **${altInfo.priceLabel}** (${altInfo.stockLabel}) — ${altGap === 0 ? `single item qualifies for free Taiwan shipping (${thresholdLabel}+).` : `NT$${altGap.toLocaleString()} away from the ${thresholdLabel} free-shipping threshold.`}\n`
          : ""
      }• **Taiwan Shipping Policy**: Free shipping at **${thresholdLabel}+**; under threshold is **NT$100 courier** or **NT$60 convenience-store pickup** (in-stock dispatch in 1–2 business days).\n• **Next step**: Use the Tea Tray below for live shipping math, or contact our tea house decision-maker for anything outside standard catalog terms.`
    : `剛才的模型回覆出現與資料表不符的價格或運費主張，已**整段攔截**，改由可信商品資料與本機規則重新產生回覆：\n\n${
        alt && altInfo
          ? `• **${altInfo.name}**：正確示範單價 **${altInfo.priceLabel}**（${altInfo.stockLabel}），${altGap === 0 ? `單買已達 ${thresholdLabel} 免運門檻。` : `距目前 ${thresholdLabel} 免運門檻尚差 NT$${altGap.toLocaleString()}。`}\n`
          : ""
      }• **台灣本島運費規則**：單筆滿 **${thresholdLabel} 免運**；未滿則宅配 **NT$100**、超商取貨 **NT$60**（現貨 1–2 工作日送達）。\n• **下一步**：可直接把下方現貨茶款加入茶盤即時試算，或點「加 LINE 聯絡我們」由茶行負責人確認正式條件。`;

  return {
    text,
    productIds: altIds,
    rules: ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"],
    handoff: null,
  };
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

  const validRuleSet = new Set(rules.map((r) => r.id));
  const rawProductIds = Array.isArray(parsed.productIds) ? [...new Set(parsed.productIds)] : [];
  const rawReplyText = String(parsed.reply || "");
  const modelHandoff = Boolean(parsed.handoff);

  const audit = auditModelCommercialClaims({
    userText,
    replyText: rawReplyText,
    rawProductIds,
    modelHandoff,
    products,
    freeThreshold,
  });

  const inStockProductSet = new Set(
    products.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0).map((p) => p.id)
  );
  const inStockCount = inStockProductSet.size;
  const stockSnapshot = isEn
    ? `${inStockCount}/${products.length} listed teas currently in stock (free shipping >= NT$${freeThreshold.toLocaleString()})`
    : `目前 ${inStockCount}/${products.length} 款茶有現貨（免運門檻 NT$${freeThreshold.toLocaleString()}）`;

  const blockedFullReply = audit.violations.length > 0 || audit.forcedHandoff;
  let finalText;
  let finalProductIds;
  let finalRules;
  let finalHandoffObj;
  let verifiedFocusIds;
  let enforcementMode;

  if (blockedFullReply) {
    const safe = buildSafeCommercialReplacement({ audit, products, freeThreshold, lang, userText });
    finalText = safe.text;
    finalProductIds = safe.productIds;
    finalRules = safe.rules;
    finalHandoffObj = safe.handoff;
    verifiedFocusIds = audit.forcedHandoff
      ? []
      : [...audit.blockedSoldOutIds, ...safe.productIds];
    enforcementMode = "DETERMINISTIC_FULL_REPLACEMENT";
  } else {
    finalText = rawReplyText;
    finalProductIds = rawProductIds.filter((id) => inStockProductSet.has(id)).slice(0, 3);
    const appliedRules = Array.isArray(parsed.rulesApplied)
      ? [...new Set(parsed.rulesApplied.filter((id) => validRuleSet.has(id)))]
      : [];
    finalRules = appliedRules.length ? appliedRules : ["RULE-PRICE-DB-ONLY"];
    finalHandoffObj = modelHandoff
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
    verifiedFocusIds = [...new Set([...finalProductIds, ...audit.referencedSkuIds])];
    enforcementMode = "MODEL_PHRASING_WITH_VERIFIED_FACTS";
  }

  const verifiedFacts = buildVerifiedFacts(products, freeThreshold, lang, verifiedFocusIds);

  const dbRecords = [
    isEn
      ? `LIVE CALL · ${GEMINI_MODEL} grounded with ${products.length} catalog rows + NT$${freeThreshold.toLocaleString()} shipping rule`
      : `即時連線 · ${GEMINI_MODEL} 讀取目前 ${products.length} 筆茶品表 ＋ 免運門檻 NT$${freeThreshold.toLocaleString()}`,
    ...(blockedFullReply
      ? [
          isEn
            ? `CODE GUARDRAIL (${enforcementMode}) · Replaced full model reply due to: ${audit.violations.map((v) => v.code).join(", ") || "forced_handoff"}`
            : `商戶程式紅線已整段攔截 · 改由可信資料表與本機規則重組安全回覆（原因：${audit.violations.map((v) => v.code).join("、") || "forced_handoff"}）`,
        ]
      : [
          isEn
            ? "CODE AUDIT · Model phrasing passed commercial-claim checks; verified numbers appended separately by code"
            : "程式覆核通過 · 模型文字未違反商戶規則，正式價格／庫存／免運另由程式直接輸出",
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
      liveStoreConfig: {
        freeShippingThresholdTwd: freeThreshold,
        inStockCount,
      },
      customerMessage: userText,
      guardrailReport: {
        blockedFullReply,
        forcedHandoff: audit.forcedHandoff,
        violations: audit.violations,
        blockedSoldOutIds: audit.blockedSoldOutIds,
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
    whySafe: blockedFullReply
      ? isEn
        ? "Non-compliant model text was discarded completely and rebuilt from trusted catalog data and local rules—so switching models cannot weaken store red lines or approval gates."
        : "模型回覆違反紅線或試圖略過核准權時，系統直接丟棄整段不合規內容並以可信資料表與本機規則重組回覆，確保換模型也不削弱商戶紅線。"
      : parsed.whySafe ||
        (isEn
          ? "Prices, stock, and free-shipping results are rendered directly from catalog data by code; the model only handles phrasing and context."
          : "價格、庫存與免運結果一律由程式從資料表即時產生，模型只負責解釋與表達。"),
    handoff: finalHandoffObj,
    payload: sanitizedPayload,
    isLiveGemini: true,
    blockedFullReply,
    enforcementMode,
  };
}
