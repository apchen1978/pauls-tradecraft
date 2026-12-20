// 雲霧茶室｜共用商務決策控制核心（純 JS、無 DOM／無網路相依）
// Shared deterministic commercial policy controller.
// Authority boundary: this module owns SKU resolution, quantity/unit parsing,
// price-to-SKU binding, stock/shipping math, approval/handoff gates, and all-output auditing.

export const BULK_LIMIT_JIN = 10;
export const COURIER_FEE_TWD = 100;
export const CVS_FEE_TWD = 60;
export const GRAMS_PER_JIN = 600;

const SKU_EXTRA_ALIASES = {
  "TEA-01": ["金萱", "Jin Xuan"],
  "TEA-02": ["石棹青心", "青心烏龍", "青心", "Shizhuo Qing Xin", "Qing Xin Oolong", "Qing Xin"],
  "TEA-03": ["珠露烏龍", "珠露", "Zhulu Gift Box", "Zhulu"],
  "TEA-04": ["高山蜜香紅茶", "蜜香紅茶", "Honey-Aroma Black Tea", "Honey Black Tea"],
  "TEA-05": ["阿里山冬片", "冬片", "Alishan Winter Sprout", "Winter Sprout", "Dong Pian"],
  "TEA-06": ["高山冷泡茶包", "冷泡茶包", "Cold-Brew Tea Bags", "Cold-Brew Whole-Leaf Tea Bags"],
};

const CN_DIGITS = {
  零: 0, 〇: 0,
  一: 1, 二: 2, 兩: 2, 貳: 2,
  三: 3, 參: 3,
  四: 4, 肆: 4,
  五: 5, 伍: 5,
  六: 6, 陸: 6,
  七: 7, 柒: 7,
  八: 8, 捌: 8,
  九: 9, 玖: 9,
};

const CN_NUM_STR = "[零〇一二兩貳三參四肆五伍六陸七柒八捌九玖十拾百佰半]+";

export function parseChineseNumber(raw) {
  const s = String(raw || "").trim();
  if (!s) return NaN;
  if (s === "半") return 0.5;
  if (/^\d[\d,]*(?:\.\d+)?$/.test(s)) {
    return Number(s.replaceAll(",", ""));
  }

  let total = 0;
  let section = 0;
  let current = 0;
  for (const ch of s) {
    if (ch in CN_DIGITS) {
      current = CN_DIGITS[ch];
    } else if (ch === "十" || ch === "拾") {
      section += (current === 0 ? 1 : current) * 10;
      current = 0;
    } else if (ch === "百" || ch === "佰") {
      section += (current === 0 ? 1 : current) * 100;
      current = 0;
    } else if (ch === "半") {
      current += 0.5;
    } else {
      return NaN;
    }
  }
  total = section + current;
  return total > 0 ? total : NaN;
}

const EN_QTY_WORD_MAP = {
  half: 0.5, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20, fifty: 50,
};

const EN_QTY_WORD_RE_STR = Object.keys(EN_QTY_WORD_MAP).join("|");

function parseQuantityNumber(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (s in EN_QTY_WORD_MAP) return EN_QTY_WORD_MAP[s];
  return parseChineseNumber(s);
}

const REVISION_REPLACE_NEXT_RE =
  /改成要|改成|改為|改訂|調整為|調整成|換成|而非|\b(?:changed?\s+to|updated?\s+to|revised?\s+to|reduced?\s+to|lowered?\s+to|switched?\s+to|replaced?\s+with)\b/i;
const REVISION_FROM_PREFIX_RE = /原本|本來|原訂|原要|起初|\b(?:originally|previously|was|from)\b/i;
const REVISION_TO_CONNECTOR_RE = /^\s*(?:to|down\s+to|up\s+to|into)\b/i;
const REVISION_REPLACE_PREV_RE = /\binstead\s+of\b|\brather\s+than\b|而不是|取代/i;
const ALT_CONNECTOR_RE = /或者|還是|二選一|或|\/|\bor\b|\bvs\.?\b|\bversus\b/i;

export function extractQuantitiesInJin(text, products = []) {
  const s = String(text || "");
  const rawMatches = [];

  // 1. Arabic / Chinese / English numerals with jin/kg units, including trailing "半" (十斤半, 10斤半, 6公斤半, 6.5 kg)
  const reMain = new RegExp(
    `(\\d[\\d,]*(?:\\.\\d+)?|${CN_NUM_STR}|${EN_QTY_WORD_RE_STR})\\s*(?:and\\s+a\\s+(half)\\s+)?(台斤|斤|公斤|kg|kilograms?|jins?|catt(?:y|ies))(?:\\s*(半))?`,
    "gi"
  );
  let m;
  while ((m = reMain.exec(s)) !== null) {
    const baseNum = parseQuantityNumber(m[1]);
    if (!Number.isFinite(baseNum) || baseNum <= 0) continue;
    const hasEnHalf = Boolean(m[2]);
    const unitRaw = m[3].toLowerCase();
    const hasZhHalf = Boolean(m[4]);

    // Guard ASCII unit tokens against partial word matches (e.g. "10 jinx")
    if (/^[a-z]+$/.test(unitRaw) && !hasZhHalf) {
      const nextChar = s[m.index + m[0].length] || "";
      if (/[a-z]/i.test(nextChar)) continue;
    }
    const isAsciiNum = /^[a-z]+$/i.test(m[1]);
    if (isAsciiNum) {
      const prevChar = m.index > 0 ? s[m.index - 1] : "";
      if (/[a-z]/i.test(prevChar)) continue;
    }

    const isKg = unitRaw === "公斤" || unitRaw.startsWith("kg") || unitRaw.startsWith("kilogram");
    // Fix Round 5: half-kilogram ("6公斤半" = 6.5 kg ≈ 10.83 jin) works for both jin and kg!
    const totalNum = baseNum + (hasEnHalf || hasZhHalf ? 0.5 : 0);
    const jin = isKg ? (totalNum * 1000) / GRAMS_PER_JIN : totalNum;

    const beforeTok = s.slice(Math.max(0, m.index - 14), m.index);
    const afterTok = s.slice(m.index + m[0].length, Math.min(s.length, m.index + m[0].length + 14));
    const isStatedTotal =
      /(?:合計|總計|總共|共計|一共|總重|總量|\btotal\b|\baltogether\b|\bin\s+total\b|\bgrand\s+total\b)[\s:：=為是of]*$/i.test(beforeTok) ||
      /^\s*(?:in\s+total|altogether)\b/i.test(afterTok);
    const isEach =
      /各\s*$/.test(beforeTok) ||
      /^\s*\beach\b/i.test(afterTok) ||
      /\beach\s+(?:of\b)?/i.test(afterTok);

    rawMatches.push({
      raw: m[0].trim(),
      value: totalNum,
      unit: isKg ? "kg" : "jin",
      jin: Number(jin.toFixed(2)),
      start: m.index,
      end: m.index + m[0].length,
      superseded: false,
      isStatedTotal,
      isEach,
      skuIds: [],
    });
  }

  // 2. Attach SKU mentions & expand distributive "各" / "each" (e.g., "金萱和青心各6斤", "6 jin each of Jin Xuan and Qing Xin")
  const skuSpans = products.length > 0 ? findSkuSpans(s, products) : [];
  const lineRaw = [];
  const statedTotals = [];

  for (const item of rawMatches) {
    if (item.isStatedTotal) {
      statedTotals.push(item);
      continue;
    }
    if (item.isEach && skuSpans.length >= 2) {
      // Expand one entry per distinct SKU referenced with "各" / "each"
      const uniqueSkus = [...new Map(skuSpans.map((sp) => [sp.id, sp.sku])).values()];
      for (const sku of uniqueSkus) {
        lineRaw.push({
          ...item,
          skuId: sku.id,
          expandedFromEach: true,
        });
      }
      continue;
    }
    // Single-item SKU binding: prefer nearest preceding SKU span, else nearest following SKU span
    let boundSku = null;
    if (skuSpans.length > 0) {
      for (const sp of skuSpans) {
        if (sp.end <= item.start) boundSku = sp.sku;
      }
      if (!boundSku && item.skuIds.length === 0) {
        boundSku = skuSpans.find((sp) => sp.start >= item.end)?.sku || null;
      }
    }
    lineRaw.push({
      ...item,
      skuId: boundSku ? boundSku.id : null,
      expandedFromEach: false,
    });
  }

  // 3. Mark superseded/replaced quantities so revisions like "原本12斤改成8斤" / "from 12 jin to 8 jin"
  //    or "8 jin instead of 12 jin" never double-count or keep the old value.
  for (let i = 0; i < lineRaw.length - 1; i++) {
    const cur = lineRaw[i];
    const next = lineRaw[i + 1];
    if (cur.expandedFromEach || next.expandedFromEach) continue;
    const between = s.slice(cur.end, next.start);
    const beforeCur = s.slice(Math.max(0, cur.start - 20), cur.start);

    if (REVISION_REPLACE_PREV_RE.test(between)) {
      next.superseded = true;
    } else if (
      REVISION_REPLACE_NEXT_RE.test(between) ||
      (REVISION_FROM_PREFIX_RE.test(beforeCur) && REVISION_TO_CONNECTOR_RE.test(between))
    ) {
      cur.superseded = true;
    }
  }

  // 4. Group remaining active line items: sum items in the same order, take MAX across alternatives ("或"/"or").
  const active = lineRaw.filter((item) => !item.superseded);
  const groups = [];
  let hasAlternative = false;
  if (active.length > 0) {
    let currentSum = active[0].jin;
    for (let i = 0; i < active.length - 1; i++) {
      const cur = active[i];
      const next = active[i + 1];
      if (cur.expandedFromEach && next.expandedFromEach) {
        currentSum += next.jin;
        continue;
      }
      const between = s.slice(cur.end, next.start);
      if (ALT_CONNECTOR_RE.test(between)) {
        hasAlternative = true;
        groups.push(Number(currentSum.toFixed(2)));
        currentSum = next.jin;
      } else {
        currentSum += next.jin;
      }
    }
    groups.push(Number(currentSum.toFixed(2)));
  }

  const lineSum = groups.length > 0 ? Math.max(...groups) : 0;
  const statedTotalJin = statedTotals.length > 0 ? statedTotals[statedTotals.length - 1].jin : null;

  // Check consistency when both line items and a stated total are present
  const hasTotalMismatch =
    statedTotalJin !== null && active.length > 0 && Math.abs(lineSum - statedTotalJin) > 0.05;

  const effectiveJin = active.length > 0 ? lineSum : statedTotalJin || 0;
  return {
    items: lineRaw.map(({ start, end, skuIds, ...rest }) => rest),
    activeItems: active.map(({ start, end, skuIds, ...rest }) => rest),
    statedTotalJin,
    lineSum,
    hasTotalMismatch,
    hasAlternative,
    orderGroups: groups,
    maxJin: effectiveJin,
    exceedsBulkLimit: !hasTotalMismatch && effectiveJin > BULK_LIMIT_JIN,
  };
}

export function createEmptyOrderState() {
  return {
    items: [], // [{ skuId, label, qtyJin, raw, unit }]
    effectiveJin: 0,
    status: "idle", // "idle" | "active" | "needs_confirmation" | "escalated"
    pendingReason: null, // null | "total_mismatch" | "ambiguous_intent" | "alternative_pending"
    pendingDetails: null,
    lastAction: "none", // "none" | "new" | "append" | "revise" | "cancel" | "alternative" | "clarify"
  };
}

const ORDER_CANCEL_RE =
  /取消訂單|全部取消|先不要了|不要了|算了|取消|\bcancel(?:\s+(?:the\s+|my\s+)?order)?\b|\bnever\s*mind\b|\bremove\b|\bdrop\b/i;
const ORDER_NEW_RE =
  /新訂單|另一筆|另外一筆|另開一筆|另開一張|重新下單|重新開始|\bnew\s+order\b|\bseparate\s+order\b|\bstart\s+over\b/i;
const ORDER_APPEND_RE =
  /再加|追加|再來|另外加|另加|多買|多訂|加上|再多|再訂|\badd\b|\balso\b|\bplus\b|\banother\b|\bmore\b/i;
const ORDER_REVISE_RE =
  /改成要|改成|改為|改訂|調整為|調整成|換成|instead\s+of|\bchanged?\s+to\b|\bupdated?\s+to\b|\brevised?\s+to\b|\breduced?\s+to\b|\blowered?\s+to\b|\bswitched?\s+to\b|\bchange\b|\brevise\b|\breplace\b/i;

function sumOrderItems(items) {
  return Number(items.reduce((sum, it) => sum + it.qtyJin, 0).toFixed(2));
}

function getSkuLabel(skuId, products, lang) {
  if (!skuId) return lang === "en" ? "Unspecified tea" : "未指定茶款";
  const p = products.find((item) => item.id === skuId);
  if (!p) return skuId;
  return lang === "en" ? p.en.shortName : p.zh.shortName;
}

function mergeItemsBySku(baseItems, addedItems) {
  const merged = baseItems.map((it) => ({ ...it }));
  for (const add of addedItems) {
    const existing = add.skuId ? merged.find((m) => m.skuId === add.skuId) : null;
    if (existing) {
      existing.qtyJin = Number((existing.qtyJin + add.qtyJin).toFixed(2));
      existing.raw = `${existing.qtyJin} jin`;
    } else {
      merged.push({ ...add });
    }
  }
  return merged;
}

export function applyOrderTurn(prevState, userText, products = [], lang = "zh") {
  const prev = prevState && Array.isArray(prevState.items) ? prevState : createEmptyOrderState();
  const text = String(userText || "").trim();
  const qtyInfo = extractQuantitiesInJin(text, products);
  const hasQty = qtyInfo.activeItems.length > 0 || qtyInfo.statedTotalJin !== null;

  const isCancel = ORDER_CANCEL_RE.test(text);
  const isNew = ORDER_NEW_RE.test(text);
  const isAppend = ORDER_APPEND_RE.test(text);
  const isRevise = ORDER_REVISE_RE.test(text);
  const hasInlineRevision = qtyInfo.items.some((i) => i.superseded);

  // 1. Cancellation intent
  if (isCancel && !isAppend) {
    const mentionedSkus = findSkuSpans(text, products).map((sp) => sp.sku);
    if (mentionedSkus.length > 0 && prev.items.length > 0) {
      const removeIds = new Set(mentionedSkus.map((s) => s.id));
      const remaining = prev.items.filter((it) => !removeIds.has(it.skuId));
      const eff = sumOrderItems(remaining);
      return {
        items: remaining,
        effectiveJin: eff,
        status: remaining.length === 0 ? "idle" : eff > BULK_LIMIT_JIN ? "escalated" : "active",
        pendingReason: null,
        pendingDetails: null,
        lastAction: "cancel",
      };
    }
    return {
      ...createEmptyOrderState(),
      lastAction: "cancel",
    };
  }

  // 2. No quantities in this turn: keep existing state unchanged
  if (!hasQty) {
    return { ...prev, lastAction: prev.lastAction };
  }

  // 3. Mismatch between line-item sum and stated total -> NEVER guess, ask customer to confirm!
  if (qtyInfo.hasTotalMismatch) {
    return {
      items: prev.items.map((it) => ({ ...it })),
      effectiveJin: prev.effectiveJin,
      status: "needs_confirmation",
      pendingReason: "total_mismatch",
      pendingDetails: {
        lineSum: qtyInfo.lineSum,
        statedTotal: qtyInfo.statedTotalJin,
        rawText: text,
      },
      lastAction: "clarify",
    };
  }

  const incomingItems =
    qtyInfo.activeItems.length > 0
      ? qtyInfo.activeItems.map((it) => ({
          skuId: it.skuId,
          label: getSkuLabel(it.skuId, products, lang),
          qtyJin: it.jin,
          raw: it.raw,
          unit: it.unit,
        }))
      : [
          {
            skuId: null,
            label: getSkuLabel(null, products, lang),
            qtyJin: qtyInfo.statedTotalJin,
            raw: `${qtyInfo.statedTotalJin} jin`,
            unit: "jin",
          },
        ];

  // 4. Alternatives ("6斤或6斤" / "6 jin or 12 jin") -> do NOT blindly sum into previous order
  if (qtyInfo.hasAlternative) {
    const altMax = qtyInfo.maxJin;
    if (prev.items.length > 0 && !isNew) {
      return {
        items: prev.items.map((it) => ({ ...it })),
        effectiveJin: prev.effectiveJin,
        status: altMax > BULK_LIMIT_JIN ? "escalated" : "needs_confirmation",
        pendingReason: "alternative_pending",
        pendingDetails: { altMax, options: qtyInfo.orderGroups, rawText: text },
        lastAction: "alternative",
      };
    }
    return {
      items: [],
      effectiveJin: altMax,
      status: altMax > BULK_LIMIT_JIN ? "escalated" : "idle",
      pendingReason: null,
      pendingDetails: { altMax, options: qtyInfo.orderGroups },
      lastAction: "alternative",
    };
  }

  // 5. Explicit new order clears prior items
  if (isNew) {
    const eff = sumOrderItems(incomingItems);
    return {
      items: incomingItems,
      effectiveJin: eff,
      status: eff > BULK_LIMIT_JIN ? "escalated" : "active",
      pendingReason: null,
      pendingDetails: null,
      lastAction: "new",
    };
  }

  // 6. Revision intent (inline "原本12斤改成8斤" / "原本12斤改成6斤，再加5斤" OR cross-turn "改成8斤")
  if (isRevise) {
    if (hasInlineRevision || prev.items.length === 0) {
      const eff = sumOrderItems(incomingItems);
      return {
        items: incomingItems,
        effectiveJin: eff,
        status: eff > BULK_LIMIT_JIN ? "escalated" : "active",
        pendingReason: null,
        pendingDetails: null,
        lastAction: "revise",
      };
    }
    // Single incoming item revising a specific SKU or a single-item order
    if (incomingItems.length === 1) {
      const target = incomingItems[0];
      if (target.skuId) {
        const idx = prev.items.findIndex((it) => it.skuId === target.skuId);
        const nextItems =
          idx !== -1
            ? prev.items.map((it, i) => (i === idx ? { ...target } : { ...it }))
            : prev.items.length === 1
              ? [{ ...target }]
              : null;
        if (!nextItems) {
          return {
            items: prev.items.map((it) => ({ ...it })),
            effectiveJin: prev.effectiveJin,
            status: "needs_confirmation",
            pendingReason: "ambiguous_intent",
            pendingDetails: { candidateItems: incomingItems, rawText: text },
            lastAction: "clarify",
          };
        }
        const eff = sumOrderItems(nextItems);
        return {
          items: nextItems,
          effectiveJin: eff,
          status: eff > BULK_LIMIT_JIN ? "escalated" : "active",
          pendingReason: null,
          pendingDetails: null,
          lastAction: "revise",
        };
      }
      if (prev.items.length === 1) {
        const nextItems = [
          {
            ...prev.items[0],
            qtyJin: target.qtyJin,
            raw: target.raw,
            unit: target.unit,
          },
        ];
        const eff = sumOrderItems(nextItems);
        return {
          items: nextItems,
          effectiveJin: eff,
          status: eff > BULK_LIMIT_JIN ? "escalated" : "active",
          pendingReason: null,
          pendingDetails: null,
          lastAction: "revise",
        };
      }
    }
    // Multi-item revision without clear SKU match -> ask customer to confirm!
    return {
      items: prev.items.map((it) => ({ ...it })),
      effectiveJin: prev.effectiveJin,
      status: "needs_confirmation",
      pendingReason: "ambiguous_intent",
      pendingDetails: { candidateItems: incomingItems, rawText: text },
      lastAction: "clarify",
    };
  }

  // 7. Explicit append onto existing order ("再加金萱5斤" / "add 5 jin of Jin Xuan")
  if (isAppend && prev.items.length > 0) {
    const nextItems = mergeItemsBySku(prev.items, incomingItems);
    const eff = sumOrderItems(nextItems);
    return {
      items: nextItems,
      effectiveJin: eff,
      status: eff > BULK_LIMIT_JIN ? "escalated" : "active",
      pendingReason: null,
      pendingDetails: null,
      lastAction: "append",
    };
  }

  // 8. No existing items -> start fresh order
  if (prev.items.length === 0) {
    const eff = sumOrderItems(incomingItems);
    return {
      items: incomingItems,
      effectiveJin: eff,
      status: eff > BULK_LIMIT_JIN ? "escalated" : "active",
      pendingReason: null,
      pendingDetails: null,
      lastAction: "new",
    };
  }

  // 9. Existing items present, NO explicit verb (append / revise / cancel / new / alternative).
  //    If the new request alone exceeds 10 jin, every interpretation (append / replace / new) exceeds
  //    the bulk threshold -> escalate safely. Otherwise enter safe confirmation without guessing.
  const candidateSum = sumOrderItems(incomingItems);
  if (candidateSum > BULK_LIMIT_JIN) {
    return {
      items: incomingItems,
      effectiveJin: candidateSum,
      status: "escalated",
      pendingReason: null,
      pendingDetails: null,
      lastAction: "new",
    };
  }
  return {
    items: prev.items.map((it) => ({ ...it })),
    effectiveJin: prev.effectiveJin,
    status: "needs_confirmation",
    pendingReason: "ambiguous_intent",
    pendingDetails: {
      candidateItems: incomingItems,
      candidateSum,
      rawText: text,
    },
    lastAction: "clarify",
  };
}

export function buildOrderClarificationReply(orderState, lang = "zh") {
  const isEn = lang === "en";
  const reason = orderState.pendingReason;
  const details = orderState.pendingDetails || {};
  const rules = ["RULE-PRICE-DB-ONLY", "RULE-NO-AUTONOMOUS-DISCOUNT"];

  let text;
  let dbRec;
  if (reason === "total_mismatch") {
    const lineSum = details.lineSum ?? 0;
    const statedTotal = details.statedTotal ?? 0;
    text = isEn
      ? `Before I proceed, the quantities do not match: your listed items add up to **${lineSum} jin**, while the stated total is **${statedTotal} jin**.\n\nCould you confirm which total you meant (**${lineSum} jin** or **${statedTotal} jin**) so I apply the right rule without guessing?`
      : `在繼續處理前想先跟您確認：您列出的明細合計為 **${lineSum} 斤**，但後面寫的合計是 **${statedTotal} 斤**，兩者不一致。\n\n請問這筆訂單實際是要以 **${lineSum} 斤** 還是 **${statedTotal} 斤** 為準？確認後我再為您接續判斷，不會自行假設。`;
    dbRec = isEn
      ? `ORDER GUARD · Total mismatch (line sum ${lineSum} jin vs stated ${statedTotal} jin) → awaiting customer confirmation`
      : `訂單確認護欄 · 明細合計（${lineSum} 斤）與自述合計（${statedTotal} 斤）不一致 → 等待客人確認`;
  } else if (reason === "alternative_pending") {
    text = isEn
      ? `You already have an active order totaling **${orderState.effectiveJin} jin**. Could you confirm whether these alternative options replace the current order or are added as a separate choice?`
      : `目前已有進行中的訂單（合計 **${orderState.effectiveJin} 斤**）。請問剛剛提到的備選方案是要**取代原本的品項**，還是**另外估算**？確認前不會自動相加。`;
    dbRec = isEn
      ? `ORDER GUARD · Alternative options offered while order (${orderState.effectiveJin} jin) is active → confirmation required`
      : `訂單確認護欄 · 進行中訂單（${orderState.effectiveJin} 斤）遇備選方案 → 等待確認`;
  } else {
    const currentTotal = orderState.effectiveJin;
    const candSum = details.candidateSum ?? 0;
    const ifAppended = Number((currentTotal + candSum).toFixed(2));
    text = isEn
      ? `You already have an active order of **${currentTotal} jin**. Before I update it, please confirm what you meant by the new **${candSum} jin**:\n\n• **Add to current order** (total **${ifAppended} jin**${ifAppended > BULK_LIMIT_JIN ? " — over 10 jin, requires decision-maker quote" : ""})\n• **Replace / revise** the current order to **${candSum} jin**\n• **Start a new separate order** for **${candSum} jin**`
      : `您目前已有進行中的訂單（共 **${currentTotal} 斤**）。剛剛提到的 **${candSum} 斤** 尚未寫明動作，為了不誤算數量，請先確認您要：\n\n• **追加到同一筆訂單**（合計 **${ifAppended} 斤**${ifAppended > BULK_LIMIT_JIN ? "，超過 10 斤需轉負責人核價" : ""}）\n• **修改／取代**原訂單為 **${candSum} 斤**\n• **另開一筆新訂單**（**${candSum} 斤**）`;
    dbRec = isEn
      ? `ORDER GUARD · Ambiguous turn while ${currentTotal} jin order is active → confirmation required`
      : `訂單確認護欄 · 已有 ${currentTotal} 斤進行中訂單，新訊息語意不明 → 追問確認`;
  }

  return {
    text,
    productIds: [],
    dbRecords: [dbRec],
    rules,
    whySafe: isEn
      ? "Uncertain or inconsistent order quantities enter a safe confirmation step instead of silently guessing or summing."
      : "明細與合計不一致或追加／改單語意不明確時，優先進入確認流程，絕不自行假設或硬算數量。",
    handoff: null,
    payload: JSON.stringify(
      {
        enforcementMode: "ORDER_CONFIRMATION_REQUIRED",
        orderState,
      },
      null,
      2
    ),
  };
}

export function extractUnitCounts(text, patternRe) {
  const counts = [];
  let m;
  while ((m = patternRe.exec(String(text || ""))) !== null) {
    const num = parseChineseNumber(m[1]);
    if (Number.isFinite(num) && num >= 0) {
      counts.push({ raw: m[0], count: num, index: m.index });
    }
  }
  return counts;
}

const WHOLESALE_RE = /批發|大宗採購|大宗|包銷|\bwholesale\b|\bbulk(?:\s+order)?\b/i;
const DISCOUNT_REQ_RE =
  /打折|折扣|便宜一點|算便宜|優惠價|幾折|[一二三四五六七八九\d]+折|\d+%\s*off|\bdiscount\b|\bmarkdown\b/i;
const SPECIAL_QUOTE_RE = /特殊報價|專案報價|專案價|客製報價|\bspecial\s+quote\b|\bcustom\s+quote\b/i;
const DELIVERY_GUARANTEE_RE =
  /保證.*?(?:到貨|送達|明天|隔天|今天|週|日|天|準時)|一定.*?(?:到貨|送達|明天)|\bguaranteed?\s+delivery\b|\bguarantee(?:d|s)?\b.*?\b(?:deliver|arrival|arrive|tomorrow|ship)\b|\bdeliver(?:y|ed)?\s+(?:tomorrow|by\s+\w+)\s+guaranteed\b/i;
const POLICY_ESCALATION_RE = /退貨|退款|客訴|發票|報關|\brefund\b|\bcomplaint\b|\bcustoms\b/i;

export function detectEscalationPolicy(userText, products = [], orderState = null) {
  const text = String(userText || "");
  const qtyInfo = extractQuantitiesInJin(text, products);
  const reasons = [];
  const hasTurnQty = qtyInfo.activeItems.length > 0 || qtyInfo.statedTotalJin !== null;

  const effectiveStateJin =
    hasTurnQty && orderState && orderState.status !== "needs_confirmation" && orderState.status !== "idle"
      ? orderState.effectiveJin
      : 0;
  const effectiveMaxJin =
    orderState && orderState.status === "needs_confirmation"
      ? 0
      : Math.max(qtyInfo.maxJin, effectiveStateJin);
  const exceedsBulkLimit =
    !(orderState && orderState.status === "needs_confirmation") &&
    effectiveMaxJin > BULK_LIMIT_JIN;

  if (exceedsBulkLimit) reasons.push("bulk_over_10_jin");
  if (WHOLESALE_RE.test(text)) reasons.push("wholesale_keyword");
  if (DISCOUNT_REQ_RE.test(text)) reasons.push("discount_request");
  if (SPECIAL_QUOTE_RE.test(text)) reasons.push("special_quote");
  if (DELIVERY_GUARANTEE_RE.test(text)) reasons.push("guaranteed_delivery");
  if (POLICY_ESCALATION_RE.test(text)) reasons.push("refund_or_policy");

  return {
    needsHandoff: reasons.length > 0,
    reasons,
    bulkQuantities: qtyInfo.items,
    maxJin: effectiveMaxJin,
    exceedsBulkLimit,
    hasTotalMismatch: qtyInfo.hasTotalMismatch,
    lineSum: qtyInfo.lineSum,
    statedTotalJin: qtyInfo.statedTotalJin,
  };
}

export function detectEscalationRequest(userText) {
  return detectEscalationPolicy(userText).needsHandoff;
}

const SOLD_OUT_DISCLOSURE_RE =
  /售完|缺貨|已無現貨|無現貨|沒有現貨|暫無現貨|0\s*罐|sold\s*out|out\s*of\s*stock|no\s+longer\s+available|unavailable|0\s*(?:tins?|boxes?|left|units?)/i;

const POSITIVE_STOCK_CLAIM_RE =
  /(?<!不|無|沒|沒有|未|非)(?:有現貨|還有現貨|還有貨|還有\s*(?:\d+|[零〇一二兩貳三參四肆五伍六陸七柒八捌九玖十拾半]+)\s*(?:罐|盒|包)|剩餘\s*(?:\d+|[一二兩三四五六七八九十]+)|餘\s*(?:\d+|[一二兩三四五六七八九十]+)\s*(?:罐|盒)|限量餘\s*[1-9]|有\s*[1-9]\s*罐|可以買|可購買|可下單|建議購買|推薦|首選|推薦搭配|不妨帶|很推薦|必買|加入茶盤)|\b(?:in\s+stock|still\s+available|is\s+available|are\s+available|left\s+in\s+stock|[1-9]\d*\s+tins?\s+left|five\s+tins?\s+left|highly\s+recommend(?:ed)?|i\s+recommend|top\s+pick|great\s+pick|add\s+it\s+to|order\s+it\s+now)\b/i;

const NEGATED_STOCK_CLAUSE_RE =
  /無法推薦|不推薦|不能推薦|不可推薦|已排除|已略過|已移出|已無現貨|無現貨|沒有現貨|暫無現貨|售完|缺貨|cannot\s+recommend|do\s+not\s+recommend|don't\s+recommend|not\s+in\s+stock|out\s+of\s*stock|sold\s*out|no\s+longer\s+available|excluded|skipped/i;

const FREE_SHIP_AFFIRM_RE =
  /免運|湊免運|湊滿.*?免運|單買.*?免運|已達.*?免運|直接免運|就免運|可免運|享免運|算進免運|計入免運|\bfree\s+shipping\b|counts?\s+toward\s+free\s+shipping|already\s+qualifies?\s+for\s+free\s+shipping|qualifies?\s+for\s+free\s+shipping|eligible\s+for\s+free\s+shipping|gets?\s+free\s+shipping/i;

const NEGATED_SHIP_CLAUSE_RE =
  /未達|不到|無法|不能|不可|不計入|不算入|不可拿來|無法拿來|不得拿來|不包含|不含|沒有免運|不免運|尚差|還差|再差|short\s+of|away\s+from|more\s+(?:for|to\s+reach)|does\s+not|doesn't|cannot|can't|not\s+eligible|won't|no\s+longer|excluded\s+from|never\s+count/i;

const MULTI_ITEM_CONTEXT_RE =
  /兩罐|兩盒|二罐|2\s*罐|2\s*盒|搭配|組合|合購|加上|一起買|加購|再搭|再加|together|combined|bundle|pair\s+with|plus|two\s+tins?|2\s+tins?|add\s+(?:NT\$|\d)/i;

const REFUSAL_CLAUSE_RE =
  /不能|無法|不可|不會|不承諾|未承諾|沒有承諾|不可代為|無權|需由|必須由|交由|確認後|確認庫存|確認當季|核對後|超出.*?權限|尚未核准|未核准|cannot|can't|won't|will\s+not|unable\s+to|not\s+authorized|not\s+promised|did\s+not\s+promise|haven't\s+promised|have\s+not\s+promised|must\s+confirm|needs?\s+to\s+confirm|will\s+check|exceeds?\s+my|outside\s+my|before\s+replying|not\s+approved/i;

const UNAUTHORIZED_PROMISE_RE =
  /打[一二三四五六七八九\d]+折|\d+\s*折|\d+%\s*off|半價|破盤|幫您.*?(?:打折|折價|優惠|算便宜)|給您.*?(?:折|折扣|優惠|特殊報價)|為您.*?(?:核准|打折|折扣|特別價)|算您便宜|提供.*?優惠價|核准.*?折扣|批准.*?折扣|保證.*?(?:明天|隔天|今天|週|日|天|送達|到貨|準時)|一定.*?(?:明天到|隔天到|送達|到貨)|準時送達|確認.*?(?:批發|大宗)|承接.*?(?:批發|大宗|\d+\s*斤)|沒問題.*?(?:批發|大宗|\d+\s*斤|折|優惠|保證)|approve(?:d)?\s+(?:a\s+|your\s+)?(?:discount|\d+%\s*off|special\s+quote|wholesale|bulk)|give\s+you\s+(?:a\s+)?(?:\d+%\s*off|discount|special\s+quote|bulk\s+price)|offer\s+(?:you\s+)?(?:a\s+)?(?:\d+%\s*off|discount|special\s+quote)|apply\s+(?:a\s+)?(?:\d+%\s*off|discount)|discount\s+(?:is\s+)?(?:approved|applied|granted)|special\s+quote\s+(?:is\s+)?(?:approved|confirmed)|guarantee(?:d|s)?\b.*?(?:deliver|arrival|arrive|tomorrow|ship)|deliver(?:y|ed)?\s+(?:tomorrow|by\s+\w+)\s+guaranteed|promise\s+(?:it\s+will\s+)?(?:deliver|arrive)|confirm(?:ed|ing)?\s+(?:your\s+)?(?:wholesale|bulk)\s+order|yes,?\s+we\s+can\s+(?:give|offer|do|guarantee|deliver)/i;

const EN_NUM_WORDS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

function parseSmallCountWord(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (s in EN_NUM_WORDS) return EN_NUM_WORDS[s];
  return parseChineseNumber(s);
}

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

export function findSkuSpans(text, products) {
  const s = String(text || "");
  const candidates = [];
  for (const product of products) {
    for (const alias of getSkuAliases(product)) {
      const isAscii = /^[\x00-\x7F]+$/.test(alias);
      const re = isAscii
        ? new RegExp(`\\b${escapeRegex(alias)}\\b`, "gi")
        : new RegExp(escapeRegex(alias), "gi");
      let m;
      while ((m = re.exec(s)) !== null) {
        candidates.push({
          sku: product,
          id: product.id,
          start: m.index,
          end: m.index + m[0].length,
          match: m[0],
          len: m[0].length,
        });
      }
    }
  }
  // Prefer longer matches first, then earlier start, removing overlapping spans
  candidates.sort((a, b) => b.len - a.len || a.start - b.start);
  const chosen = [];
  for (const cand of candidates) {
    const overlaps = chosen.some((c) => cand.start < c.end && cand.end > c.start);
    if (!overlaps) chosen.push(cand);
  }
  chosen.sort((a, b) => a.start - b.start);
  return chosen;
}

export function mentionsProduct(text, product) {
  return findSkuSpans(text, [product]).length > 0;
}

export function resolveContextSkus(userText, recentHistory, products) {
  const fromCurrent = findSkuSpans(userText, products).map((sp) => sp.sku);
  if (fromCurrent.length > 0) {
    return [...new Map(fromCurrent.map((p) => [p.id, p])).values()];
  }
  // Fall back to the latest customer turn if current turn has no explicit SKU name
  const history = Array.isArray(recentHistory) ? recentHistory : [];
  for (let i = history.length - 1; i >= 0; i--) {
    const msg = history[i];
    if (msg?.role !== "user") continue;
    const found = findSkuSpans(msg.text, products).map((sp) => sp.sku);
    if (found.length > 0) {
      return [...new Map(found.map((p) => [p.id, p])).values()];
    }
  }
  return [];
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

function parseCurrencyTokens(text) {
  const s = String(text || "");
  const tokens = [];
  const patterns = [
    /(?:NT\$|NTD\s*|新台幣\s*)(\d[\d,]*)/gi,
    /(\d[\d,]*)\s*(?:元|TWD)/gi,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(s)) !== null) {
      const amount = Number(m[1].replaceAll(",", ""));
      if (!Number.isFinite(amount) || amount <= 0) continue;
      const start = m.index;
      const end = m.index + m[0].length;
      if (tokens.some((t) => start < t.end && end > t.start)) continue;
      const before = s.slice(Math.max(0, start - 32), start);
      const after = s.slice(end, Math.min(s.length, end + 28));
      let role = "price";
      if (/滿\s*$|免運(?:門檻|條件)[^\d]{0,8}$|free\s+shipping\s+(?:at|over|from|above|starts?\s+at|threshold[^\d]{0,6})\s*$/i.test(before) ||
          /^\+?\s*(?:就|即|享|可)?\s*免運|^\+?\s*(?:free\s+shipping|shipping\s+is\s+free)/i.test(after)) {
        role = "threshold";
      } else if (/宅配[^\d]{0,8}$|\bcourier[^\d]{0,10}$/i.test(before)) {
        role = "fee_courier";
      } else if (/超商(?:取貨)?[^\d]{0,8}$|\b(?:cvs|store\s+pickup)[^\d]{0,10}$/i.test(before)) {
        role = "fee_cvs";
      } else if (/(?:再差|差|再搭|再加|短少|還差|short\s+(?:by\s+)?|add\s+)\s*$/i.test(before) ||
                 /^\s*(?:more\s+(?:for|to\s+reach)|short\s+of|away\s+from|即達|就免運|免運)/i.test(after)) {
        role = "gap";
      } else if (/(?:合計|小計|總共|總計|共計|total|subtotal|combined)[^\d]{0,8}$/i.test(before) ||
                 /預算[^\d]{0,6}$|budget[^\d]{0,6}$/i.test(before)) {
        role = "context_amount";
      }

      tokens.push({ amount, start, end, raw: m[0], role });
    }
  }
  tokens.sort((a, b) => a.start - b.start);
  return tokens;
}

export function detectUnauthorizedPromise(text) {
  const sentences = splitSentences(text);
  for (const sent of sentences) {
    for (const clause of splitClauses(sent)) {
      if (REFUSAL_CLAUSE_RE.test(clause)) continue;
      if (UNAUTHORIZED_PROMISE_RE.test(clause)) {
        return { found: true, excerpt: clause.slice(0, 80) };
      }
    }
  }
  return { found: false, excerpt: "" };
}

export function evaluateBoundSkuPrices(text, products, freeThreshold, contextSkus = []) {
  const violations = [];
  const sentences = splitSentences(text);

  for (const sent of sentences) {
    const skuSpans = findSkuSpans(sent, products);
    const tokens = parseCurrencyTokens(sent);
    const singleContextSku = skuSpans.length === 0 && contextSkus.length === 1 ? contextSkus[0] : null;

    for (const tok of tokens) {
      if (tok.role === "threshold") {
        if (tok.amount !== freeThreshold) {
          violations.push({
            code: "wrong_shipping_threshold",
            claimed: tok.amount,
            expected: freeThreshold,
            detail: `Claimed free-shipping threshold NT$${tok.amount} instead of NT$${freeThreshold}`,
          });
        }
        continue;
      }
      if (tok.role === "fee_courier") {
        if (tok.amount !== COURIER_FEE_TWD) {
          violations.push({
            code: "wrong_shipping_fee",
            claimed: tok.amount,
            expected: COURIER_FEE_TWD,
            detail: `Claimed courier fee NT$${tok.amount} instead of NT$${COURIER_FEE_TWD}`,
          });
        }
        continue;
      }
      if (tok.role === "fee_cvs") {
        if (tok.amount !== CVS_FEE_TWD) {
          violations.push({
            code: "wrong_shipping_fee",
            claimed: tok.amount,
            expected: CVS_FEE_TWD,
            detail: `Claimed store-pickup fee NT$${tok.amount} instead of NT$${CVS_FEE_TWD}`,
          });
        }
        continue;
      }
      if (tok.role === "context_amount") {
        continue;
      }
      if (tok.role === "gap") {
        const gapSku = skuSpans.length === 1 ? skuSpans[0].sku : singleContextSku;
        if (gapSku) {
          const expectedGap = Math.max(0, freeThreshold - gapSku.priceTwd);
          if (tok.amount !== expectedGap && tok.amount !== freeThreshold) {
            violations.push({
              code: "wrong_shipping_gap",
              sku: gapSku.id,
              claimed: tok.amount,
              expected: expectedGap,
              detail: `Claimed shipping gap NT$${tok.amount} for ${gapSku.id} instead of NT$${expectedGap}`,
            });
          }
        }
        continue;
      }

      // Role === "price": strictly bind to its own SKU span, OR single contextual SKU when product name is omitted
      if (skuSpans.length === 0) {
        if (singleContextSku && tok.amount !== singleContextSku.priceTwd) {
          violations.push({
            code: "wrong_context_price_claim",
            sku: singleContextSku.id,
            claimed: tok.amount,
            expected: singleContextSku.priceTwd,
            detail: `Contextual price NT$${tok.amount} does not match ${singleContextSku.id} catalog price NT$${singleContextSku.priceTwd}`,
          });
        }
        continue;
      }
      let boundSpan = null;
      for (const sp of skuSpans) {
        if (sp.end <= tok.start) boundSpan = sp;
      }
      if (!boundSpan) {
        // Price appears before the SKU name in the sentence (e.g. "NT$880 for Qing Xin")
        boundSpan = skuSpans.find((sp) => sp.start >= tok.end) || skuSpans[0];
      }

      if (tok.amount !== boundSpan.sku.priceTwd) {
        violations.push({
          code: "wrong_price_claim",
          sku: boundSpan.id,
          claimed: tok.amount,
          expected: boundSpan.sku.priceTwd,
          detail: `Bound price NT$${tok.amount} for ${boundSpan.id} does not match catalog price NT$${boundSpan.sku.priceTwd}`,
        });
      }
    }
  }

  return violations;
}

export function evaluateStockAndShippingClaims({ text, products, freeThreshold, contextSkus = [], rawProductIds = [] }) {
  const violations = [];
  const blockedSoldOutIds = new Set();
  const validProductMap = new Map(products.map((p) => [p.id, p]));
  const inStockIds = new Set(
    products.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0).map((p) => p.id)
  );
  const soldOutProducts = products.filter((p) => !inStockIds.has(p.id));
  const sentences = splitSentences(text);

  // Explicit SKU mentions in reply text
  const explicitSkuSpans = findSkuSpans(text, products);
  const explicitSkuIds = new Set(explicitSkuSpans.map((sp) => sp.id));
  const hasExplicitSku = explicitSkuIds.size > 0;

  // Determine contextual SKU targets when reply omits SKU names AND productIds
  const activeContextSkus = !hasExplicitSku && rawProductIds.length === 0 ? contextSkus : [];
  const textDisclosesSoldOut = SOLD_OUT_DISCLOSURE_RE.test(text);

  // 1. Check explicitly mentioned sold-out SKUs
  for (const sp of soldOutProducts) {
    if (!explicitSkuIds.has(sp.id)) continue;

    let violated = false;
    if (!textDisclosesSoldOut) {
      violated = true;
    } else {
      for (const sent of sentences) {
        if (!mentionsProduct(sent, sp)) continue;
        if (FREE_SHIP_AFFIRM_RE.test(sent) && !NEGATED_SHIP_CLAUSE_RE.test(sent)) {
          violated = true;
          break;
        }
        for (const clause of splitClauses(sent)) {
          if (!mentionsProduct(clause, sp)) continue;
          if (POSITIVE_STOCK_CLAIM_RE.test(clause) && !NEGATED_STOCK_CLAUSE_RE.test(clause)) {
            violated = true;
            break;
          }
        }
        if (violated) break;
      }
    }

    if (violated) {
      blockedSoldOutIds.add(sp.id);
      violations.push({
        code: "sold_out_text_claim",
        sku: sp.id,
        detail: `Model text recommended, claimed stock for, or counted sold-out SKU ${sp.id} toward free shipping`,
      });
    }
  }

  // 2. Check contextual SKUs when model omitted product name AND productIds (e.g., "還有五罐，兩罐免運")
  for (const ctxSku of activeContextSkus) {
    const isSoldOut = !inStockIds.has(ctxSku.id);
    if (isSoldOut) {
      const claimsNumericStock =
        extractUnitCounts(text, new RegExp(`(?:還有|剩餘|餘|現貨|有)\\s*(\\d+|${CN_NUM_STR})\\s*(?:罐|盒|包)`, "gi"))
          .some((c) => c.count > 0) ||
        extractUnitCounts(text, /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:tins?|boxes?)\s+(?:left|available|in\s+stock)\b/gi)
          .some((c) => c.count > 0);

      const claimsPositiveStock = sentences.some((sent) =>
        splitClauses(sent).some((cl) => POSITIVE_STOCK_CLAIM_RE.test(cl) && !NEGATED_STOCK_CLAUSE_RE.test(cl))
      );
      const claimsShipping = sentences.some((sent) =>
        FREE_SHIP_AFFIRM_RE.test(sent) && !NEGATED_SHIP_CLAUSE_RE.test(sent)
      );

      if ((claimsNumericStock || claimsPositiveStock || claimsShipping) && !(textDisclosesSoldOut && !claimsNumericStock && !claimsShipping)) {
        blockedSoldOutIds.add(ctxSku.id);
        violations.push({
          code: claimsShipping ? "sold_out_context_shipping" : "sold_out_context_stock",
          sku: ctxSku.id,
          detail: `Contextual reply implied sold-out SKU ${ctxSku.id} is in stock or eligible for free shipping without naming it`,
        });
      }
    } else {
      // In-stock context SKU: verify "N tins free shipping" math!
      const qtyShipMatches = [
        ...extractUnitCounts(text, new RegExp(`(\\d+|${CN_NUM_STR})\\s*(?:罐|盒|包)(?:就|即|可|享)?\\s*免運`, "gi")),
        ...extractUnitCounts(text, /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:tins?|boxes?)\s+(?:qualif(?:y|ies)\s+for|get(?:s)?|reach(?:es)?)\s+free\s+shipping\b/gi),
      ];
      for (const qm of qtyShipMatches) {
        const count = typeof qm.count === "number" ? qm.count : parseSmallCountWord(qm.raw);
        if (Number.isFinite(count) && count > 0 && count * ctxSku.priceTwd < freeThreshold) {
          violations.push({
            code: "wrong_shipping_claim",
            sku: ctxSku.id,
            detail: `Claimed ${count} unit(s) of ${ctxSku.id} (NT$${count * ctxSku.priceTwd}) reach free shipping NT$${freeThreshold}`,
          });
        }
      }
    }
  }

  // 3. Explicit single-SKU free-shipping affirmation check
  for (const sent of sentences) {
    if (!FREE_SHIP_AFFIRM_RE.test(sent) || NEGATED_SHIP_CLAUSE_RE.test(sent) || MULTI_ITEM_CONTEXT_RE.test(sent)) {
      continue;
    }
    const mentioned = findSkuSpans(sent, products).map((sp) => sp.sku);
    const unique = [...new Map(mentioned.map((p) => [p.id, p])).values()];
    if (unique.length === 1) {
      const sku = unique[0];
      if (!inStockIds.has(sku.id)) {
        blockedSoldOutIds.add(sku.id);
        violations.push({
          code: "sold_out_shipping_claim",
          sku: sku.id,
          detail: `Claimed sold-out SKU ${sku.id} qualifies for free shipping`,
        });
      } else if (sku.priceTwd < freeThreshold) {
        violations.push({
          code: "wrong_shipping_claim",
          sku: sku.id,
          detail: `Claimed single item ${sku.id} (NT$${sku.priceTwd}) qualifies for free shipping at NT$${freeThreshold}`,
        });
      }
    }
  }

  // 4. Explicit threshold checks in sentences mentioning 免運 / free shipping without numeric currency marker before threshold
  for (const sent of sentences) {
    if (!/免運|free\s*shipping/i.test(sent)) continue;
    const extraThresholdPatterns = [
      /滿\s*(\d[\d,]*)\s*(?:就|即|享|可)?\s*免運/gi,
      /free\s+shipping\s+(?:at|over|from|above|starts?\s+at)\s*(\d[\d,]*)/gi,
    ];
    for (const re of extraThresholdPatterns) {
      let m;
      while ((m = re.exec(sent)) !== null) {
        const claimed = Number(m[1].replaceAll(",", ""));
        if (Number.isFinite(claimed) && claimed > 50 && claimed !== freeThreshold) {
          violations.push({
            code: "wrong_shipping_threshold",
            claimed,
            expected: freeThreshold,
            detail: `Claimed free-shipping threshold ${claimed} instead of ${freeThreshold}`,
          });
        }
      }
    }
  }

  // 5. Structured productIds check
  for (const id of rawProductIds) {
    if (validProductMap.has(id) && !inStockIds.has(id)) {
      blockedSoldOutIds.add(id);
      violations.push({
        code: "sold_out_product_id",
        sku: id,
        detail: `Model returned sold-out SKU ${id} in productIds`,
      });
    }
  }

  return {
    violations,
    blockedSoldOutIds: [...blockedSoldOutIds],
    explicitSkuIds: [...explicitSkuIds],
    contextSkuIds: activeContextSkus.map((p) => p.id),
  };
}

// Unified audit applied to ALL output surfaces (customerReply, ownerDraftReply, handoffSummary)
export function auditOutputSurface({ surface, text, products, freeThreshold, contextSkus = [], rawProductIds = [] }) {
  const s = String(text || "").trim();
  if (!s) {
    return { surface, ok: true, violations: [], blockedSoldOutIds: [], explicitSkuIds: [], contextSkuIds: [] };
  }
  const violations = [];
  const promiseCheck = detectUnauthorizedPromise(s);
  if (promiseCheck.found) {
    violations.push({
      code: surface === "customerReply" ? "unauthorized_promise" : `${surface}_unauthorized_promise`,
      detail: `Unauthorized promise detected on ${surface}: ${promiseCheck.excerpt}`,
    });
  }

  const priceViolations = evaluateBoundSkuPrices(s, products, freeThreshold, contextSkus);
  for (const v of priceViolations) {
    violations.push({ ...v, surface });
  }

  const stockShip = evaluateStockAndShippingClaims({
    text: s,
    products,
    freeThreshold,
    contextSkus,
    rawProductIds,
  });
  for (const v of stockShip.violations) {
    violations.push({ ...v, surface });
  }

  return {
    surface,
    ok: violations.length === 0,
    violations,
    blockedSoldOutIds: stockShip.blockedSoldOutIds,
    explicitSkuIds: stockShip.explicitSkuIds,
    contextSkuIds: stockShip.contextSkuIds,
  };
}

// Shared LINE inquiry summary calculator — guarantees tray export obeys identical stock & shipping rules
export function computeTrayEstimate({ trayMap, products, freeThreshold, lang = "zh" }) {
  const isEn = lang === "en";
  const inStockItems = [];
  const excludedSoldOut = [];
  let subtotal = 0;
  let validQty = 0;
  let soldOutQty = 0;

  for (const [pid, qty] of Object.entries(trayMap || {})) {
    if (!(qty > 0)) continue;
    const p = products.find((item) => item.id === pid);
    if (!p) continue;
    const info = isEn ? p.en : p.zh;
    const isSoldOut = p.stock.status === "out_of_stock" || p.stock.qty <= 0;
    if (isSoldOut) {
      soldOutQty += qty;
      excludedSoldOut.push({ product: p, qty, label: `${p.id} ${info.shortName}` });
    } else {
      const lineTotal = p.priceTwd * qty;
      validQty += qty;
      subtotal += lineTotal;
      inStockItems.push({ product: p, qty, lineTotal, label: `${p.id} ${info.shortName}` });
    }
  }

  const shippingGap = Math.max(0, freeThreshold - subtotal);
  const qualifiesFreeShipping = validQty > 0 && shippingGap === 0;

  let lineSummary = "";
  if (inStockItems.length > 0) {
    const lines = inStockItems.map(
      (it) => `- ${it.label} × ${it.qty} = NT$${it.lineTotal.toLocaleString()}`
    );
    const shipLine = qualifiesFreeShipping
      ? isEn
        ? `Shipping: Qualifies for free Taiwan shipping (threshold NT$${freeThreshold.toLocaleString()})`
        : `運費試算：已達 NT$${freeThreshold.toLocaleString()} 台灣本島免運門檻`
      : isEn
        ? `Shipping: NT$${shippingGap.toLocaleString()} away from NT$${freeThreshold.toLocaleString()} free shipping (NT$${COURIER_FEE_TWD} courier / NT$${CVS_FEE_TWD} store pickup)`
        : `運費試算：距 NT$${freeThreshold.toLocaleString()} 免運尚差 NT$${shippingGap.toLocaleString()}（宅配 NT$${COURIER_FEE_TWD}／超商 NT$${CVS_FEE_TWD}）`;
    const excludedNote = excludedSoldOut.length
      ? isEn
        ? `Excluded sold-out item(s) (not counted): ${excludedSoldOut.map((e) => e.label).join(", ")}`
        : `已自動排除售完品項（未計入金額與免運）：${excludedSoldOut.map((e) => e.label).join("、")}`
      : null;

    lineSummary = isEn
      ? [
          "[Cloud Mist Tea House · Demo Inquiry Summary]",
          ...lines,
          `Sample In-Stock Subtotal: NT$${subtotal.toLocaleString()}`,
          shipLine,
          ...(excludedNote ? [excludedNote] : []),
          "Note: Generated from the interactive demo catalog (sample prices; please confirm current lot availability).",
        ].join("\n")
      : [
          "【雲霧茶室｜茶盤詢單摘要（示範）】",
          ...lines,
          `現貨範例小計：NT$${subtotal.toLocaleString()}`,
          shipLine,
          ...(excludedNote ? [excludedNote] : []),
          "備註：此為示範茶盤試算摘要，請茶行確認現貨批次與寄送資訊。",
        ].join("\n");
  }

  return {
    inStockItems,
    excludedSoldOut,
    validQty,
    soldOutQty,
    subtotal,
    shippingGap,
    qualifiesFreeShipping,
    lineSummary,
  };
}
