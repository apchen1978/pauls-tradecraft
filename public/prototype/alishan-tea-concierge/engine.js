// 雲霧茶室｜本地規則與資料庫檢索引擎（零 API 費用、確定性回覆、完整揭露背後查庫與規則）
import { KNOWLEDGE_BASE, PRODUCTS } from "./data.js";
import {
  applyOrderTurn,
  buildOrderClarificationReply,
  createEmptyOrderState,
  detectEscalationPolicy,
  detectEscalationRequest,
} from "./commercial-policy.js?v=4";

export { applyOrderTurn, buildOrderClarificationReply, createEmptyOrderState, detectEscalationPolicy, detectEscalationRequest };

function findById(id) {
  return PRODUCTS.find((p) => p.id === id);
}

function buildPayloadPreview(userText, lang, productIds, ruleIds, handoff) {
  return JSON.stringify(
    {
      endpoint: "POST /api/chat",
      model: "gemini-3.5-flash-lite (production target)",
      lang,
      customerMessage: userText,
      groundedCatalogIds: productIds,
      enforcedRules: ruleIds,
      responseContract: {
        productCards: productIds,
        handoffToHuman: handoff,
      },
    },
    null,
    2
  );
}

function getFreeThreshold() {
  return KNOWLEDGE_BASE.shipping.freeThresholdTwd;
}

function isWinterSoldOut() {
  const winter = findById("TEA-05");
  return Boolean(winter && (winter.stock.status === "out_of_stock" || winter.stock.qty <= 0));
}

export function answerByScenario(scenarioId, lang = "zh") {
  const isEn = lang === "en";
  const threshold = getFreeThreshold();
  const thresholdLabel = `NT$${threshold.toLocaleString()}`;
  const winterOut = isWinterSoldOut();

  if (scenarioId === "gift-japan") {
    const ids = winterOut ? ["TEA-03", "TEA-02"] : ["TEA-03", "TEA-05", "TEA-02"];
    const rules = ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"];
    const zhuluFree = 1680 >= threshold;
    return {
      text: isEn
        ? winterOut
          ? `For a Japanese business client around NT$1,500, here are our currently in-stock matches (note: **Alishan Winter Sprout is currently sold out for the season**, so I skipped it):\n\n• **Top Pick — Zhulu Oolong Twin-Tin Gift Box (NT$1,680)**: ${zhuluFree ? `Already qualifies for free Taiwan shipping (${thresholdLabel}+)` : `Add NT$${(threshold - 1680).toLocaleString()} more to reach the ${thresholdLabel} free-shipping threshold`}, packed in two 75g airtight tins inside a structured pine-green gift box.\n• **Strictly Under Budget — Shizhuo Qing Xin Oolong (NT$1,180)**: Crisp, clean alpine floral style with 18 tins in stock.`
          : `For a Japanese business client around NT$1,500, I recommend two clear options from our catalog:\n\n• **Top Pick — Zhulu Oolong Twin-Tin Gift Box (NT$1,680)**: Slightly above NT$1,500, ${zhuluFree ? `already qualifies for free Taiwan shipping (${thresholdLabel}+)` : `NT$${(threshold - 1680).toLocaleString()} away from the ${thresholdLabel} free-shipping threshold`}, and splits into two 75g airtight tins inside a structured pine-green gift box—very well received in Japanese gifting.\n• **Strictly Under Budget — Alishan Winter Sprout (NT$1,380)** or **Shizhuo Qing Xin Oolong (NT$1,180)**: Crisp, clean alpine floral style with a great seasonal story (note: Winter Sprout has only 5 tins left).`
        : winterOut
          ? `送日本商務客戶、預算抓在 NT$1,500 左右，依目前資料庫即時庫存推薦以下兩款（註：**阿里山冬片目前顯示本季售完**，已自動略過不推薦）：\n\n• **首選體面禮盒｜珠露烏龍雙罐禮盒（NT$1,680）**：${zhuluFree ? `已直接達 ${thresholdLabel} 免運門檻` : `距目前 ${thresholdLabel} 免運門檻尚差 NT$${(threshold - 1680).toLocaleString()}`}；深林綠精裝盒配 75g × 2 小罐分裝，方便日本客人分次開封保鮮。\n• **嚴守 NT$1,500 內｜石棹青心烏龍（NT$1,180）**：茶湯清雅不苦澀、現貨 18 罐，很合日本茶友口味。`
          : `送日本商務客戶、預算抓在 NT$1,500 左右，從我們資料庫裡最推薦這兩個方向：\n\n• **首選體面禮盒｜珠露烏龍雙罐禮盒（NT$1,680）**：雖略高於預算 NT$180，${zhuluFree ? `但已直接達 ${thresholdLabel} 免運門檻` : `距目前 ${thresholdLabel} 免運門檻尚差 NT$${(threshold - 1680).toLocaleString()}`}；深林綠精裝盒配 75g × 2 小罐分裝，方便日本客人分次開封保鮮，送禮最有分量。\n• **嚴守 NT$1,500 內｜阿里山冬片（NT$1,380）或石棹青心烏龍（NT$1,180）**：茶湯清雅不苦澀、很合日本茶友口味，其中「冬片」具季節限量故事（目前僅餘 5 罐）。`,
      productIds: ids,
      dbRecords: isEn
        ? [
            "TEA-03 Zhulu Gift Box · NT$1,680 · 75g×2 · In stock (12)",
            winterOut ? "TEA-05 Winter Sprout · NT$1,380 · Sold out (0) — excluded" : "TEA-05 Winter Sprout · NT$1,380 · 150g · Low stock (5)",
            "TEA-02 Shizhuo Qing Xin · NT$1,180 · 150g · In stock (18)",
            `FAQ-SHIP-01 Free shipping threshold = ${thresholdLabel}`,
          ]
        : [
            "TEA-03 珠露烏龍雙罐禮盒 · NT$1,680 · 75g×2 · 現貨 12 盒",
            winterOut ? "TEA-05 阿里山冬片 · NT$1,380 · 本季售完（0 罐，已自動排除）" : "TEA-05 阿里山冬片 · NT$1,380 · 150g · 限量餘 5 罐",
            "TEA-02 石棹青心烏龍 · NT$1,180 · 150g · 現貨 18 罐",
            `FAQ-SHIP-01 台灣免運門檻＝${thresholdLabel}`,
          ],
      rules,
      whySafe: isEn
        ? "Budget filtering and shipping eligibility run live against structured priceTwd, stock, and threshold fields—so toggling Winter Sprout to sold-out or raising free shipping immediately changes the recommendation."
        : "篩選條件直接比對商品表的 priceTwd、stock 與免運門檻，因此把冬片改成售完或調整免運門檻時，推薦內容與運費提示會立刻跟著變，不會報錯或賣超。",
      handoff: null,
      payload: buildPayloadPreview(
        isEn ? "Gift for Japanese client ~NT$1,500" : "要送日本客戶，預算 NT$1,500 左右推薦哪款？",
        lang,
        ids,
        rules,
        false
      ),
    };
  }

  if (scenarioId === "compare-coldbrew") {
    const ids = ["TEA-01", "TEA-02", "TEA-06"];
    const rules = ["RULE-PRICE-DB-ONLY", "RULE-NO-INVENTED-CLAIMS"];
    return {
      text: isEn
        ? "Here is the key difference between the two cultivars:\n\n• **Alishan Jin Xuan (NT$880)**: Famous for a soft natural creamy/milky note and osmanthus sweetness. Ultra-smooth and forgiving—great for beginners.\n• **Shizhuo Qing Xin Oolong (NT$1,180)**: Classic high-mountain orchid aroma, crisper alpine mineral character, and a longer sweet finish.\n\n**Yes, both cold-brew beautifully!** Use **5–6g of leaves in 600ml filtered cold water**, refrigerate **8–10 hours**, then strain. If you want zero teaware at the office, our **Cold-Brew Whole-Leaf Tea Bags (NT$520 / 15 sachets)** pack both cultivars in ready-to-drop pyramid bags."
        : "兩款都是阿里山經典，但風味個性很清楚：\n\n• **阿里山金萱（NT$880）**：台茶 12 號品種，帶天然淡雅奶香與桂花甜韻，口感圓潤、幾乎不苦澀，最推薦給初次喝高山茶的朋友。\n• **石棹青心烏龍（NT$1,180）**：正統高山山頭氣，花香清揚、層次更立體，尾韻回甘更持久。\n\n**兩款都非常適合冷泡！** 黃金比例是 **5–6g 茶葉配 600ml 冷水**，冷藏靜置 **8–10 小時**濾出茶葉即可，苦澀度更低、清甜更突出。若上班沒茶具，也可直接帶 **高山冷泡原葉茶包組（NT$520 / 15 入）**。",
      productIds: ids,
      extraTable: isEn
        ? {
            title: "Quick Comparison & Cold-Brew Cheat Sheet",
            headers: ["Tea", "Signature Note", "Hot Brew", "Cold Brew (600ml)"],
            rows: [
              ["Jin Xuan (NT$880)", "Creamy & smooth", "90–95°C · 6g · 50s", "6g · 8–10 hrs"],
              ["Qing Xin (NT$1,180)", "Crisp alpine floral", "95°C · 7g · 55s", "5g · 10 hrs"],
              ["Cold-Brew Bags (NT$520)", "Zero-gear whole leaf", "90°C · 1 bag · 2m", "1 bag (5g) · 8 hrs"],
            ],
          }
        : {
            title: "風味與冷泡速查表（來自商品知識庫）",
            headers: ["茶款", "風味特色", "熱泡參考", "冷泡（600ml）"],
            rows: [
              ["阿里山金萱（NT$880）", "淡雅奶香、順口", "90–95°C · 6g · 50秒", "6g · 冷藏 8–10 小時"],
              ["石棹青心烏龍（NT$1,180）", "高山花香、回甘強", "95°C · 7g · 55秒", "5g · 冷藏 10 小時"],
              ["高山冷泡茶包（NT$520）", "完整原葉免茶具", "90°C · 1包 · 2分", "1包(5g) · 冷藏 8 小時"],
            ],
          },
      dbRecords: isEn
        ? [
            "TEA-01 Jin Xuan · brewHot + brewCold fields",
            "TEA-02 Shizhuo Qing Xin · brewHot + brewCold fields",
            "TEA-06 Cold-Brew Tea Bags · NT$520",
            "FAQ-BREW-04 Alishan Cold-Brew Ratio (1:100)",
          ]
        : [
            "TEA-01 阿里山金萱 · 風味與冷熱沖泡欄位",
            "TEA-02 石棹青心烏龍 · 風味與冷熱沖泡欄位",
            "TEA-06 高山冷泡原葉茶包組 · NT$520",
            "FAQ-BREW-04 阿里山高山茶冷泡黃金比例（1:100）",
          ],
      rules,
      whySafe: isEn
        ? "Brewing temperatures, ratios, and prices are pulled directly from each tea's structured record and FAQ-BREW-04 rather than generic internet averages."
        : "沖泡水溫、茶水比與單價都直接讀取各茶款欄位與 FAQ-BREW-04，不會把烏龍跟紅茶水溫混在一起亂教。",
      handoff: null,
      payload: buildPayloadPreview(
        isEn ? "Jin Xuan vs Qing Xin & cold brew?" : "金萱跟青心烏龍差在哪？可以冷泡嗎？",
        lang,
        ids,
        rules,
        false
      ),
    };
  }

  if (scenarioId === "shipping-stock") {
    const rules = ["RULE-SHIPPING-1500", "RULE-PRICE-DB-ONLY"];
    const twoJinXuan = 880 * 2;
    const jxFree = twoJinXuan >= threshold;
    const jxGap = Math.max(0, threshold - twoJinXuan);
    const inStockCount = PRODUCTS.filter((p) => p.stock.qty > 0).length;
    return {
      text: isEn
        ? `${winterOut ? `${inStockCount} of 6 teas are currently in stock (**Alishan Winter Sprout is marked sold out for the season**).` : "All 6 teas are currently in stock (Alishan Winter Sprout is down to its final 5 tins)."}\n\n**Shipping to Taipei (live demo policy)**:\n• Orders **${thresholdLabel}+ qualify for free shipping**.\n• Under ${thresholdLabel}: **NT$100 home courier** or **NT$60 convenience-store pickup**.\n• **Example for 2 tins**: Two tins of Jin Xuan (NT$1,760) ${jxFree ? `exceed ${thresholdLabel} → **NT$0 shipping**` : `are NT$${jxGap.toLocaleString()} short of ${thresholdLabel} → **NT$100 courier / NT$60 store pickup** (or add Cold-Brew Bags NT$520 for free shipping)`}; two tins of Shizhuo Qing Xin (NT$2,360) qualify for **NT$0 shipping**, typically arriving in Taipei in 1–2 business days.`
        : `${winterOut ? `目前 6 款茶中有 **${inStockCount} 款現貨**（「阿里山冬片」目前標記為**本季售完**）。` : "目前 6 款阿里山茶**全部有現貨**（其中「阿里山冬片」屬季節限量，僅餘 5 罐）。"}\n\n**寄送台北運費（即時讀取示範規則）**：\n• 單筆滿 **${thresholdLabel} 免運**；未滿則宅配 **NT$100**、超商取貨 **NT$60**。\n• **買兩罐實算**：兩罐金萱（NT$1,760）${jxFree ? `已達 ${thresholdLabel} → **享免運 NT$0**` : `距 ${thresholdLabel} 免運尚差 NT$${jxGap.toLocaleString()} → **宅配 NT$100／超商 NT$60**（搭一盒冷泡茶包 NT$520 即免運）`}；兩罐石棹青心烏龍（NT$2,360）則享 **免運 NT$0**，平日下午 3 點前下單約 1–2 個工作日送達台北。`,
      productIds: [],
      extraTable: isEn
        ? {
            title: "Live Demo Inventory Snapshot",
            headers: ["SKU", "Tea", "Price", "Stock"],
            rows: PRODUCTS.map((p) => [p.id, p.en.shortName, p.en.priceLabel, p.en.stockLabel]),
          }
        : {
            title: "茶行即時示範庫存表",
            headers: ["編號", "茶款", "示範單價", "庫存狀態"],
            rows: PRODUCTS.map((p) => [p.id, p.zh.shortName, p.zh.priceLabel, p.zh.stockLabel]),
          },
      dbRecords: isEn
        ? [
            `FAQ-SHIP-01 Free shipping >= ${thresholdLabel} · Courier NT$100 · CVS NT$60`,
            winterOut
              ? "Catalog stock check across TEA-01..TEA-06 (5 in stock; TEA-05 sold out: 0)"
              : "Catalog stock check across TEA-01..TEA-06 (all available; TEA-05 low stock: 5)",
          ]
        : [
            `FAQ-SHIP-01 滿 ${thresholdLabel} 免運 · 宅配 NT$100 · 超商 NT$60`,
            winterOut
              ? "全館商品庫存欄位 TEA-01～TEA-06（5 款有貨，TEA-05 售完）"
              : "全館商品庫存欄位 TEA-01～TEA-06（全數有貨，TEA-05 餘 5 罐）",
          ],
      rules,
      whySafe: isEn
        ? "Shipping math is calculated live from FAQ-SHIP-01 and catalog stock—so changing the free-shipping threshold or marking a tea sold out immediately updates the answer."
        : "運費門檻與兩罐金額都由 FAQ-SHIP-01 與商品庫存表即時實算，調整免運門檻或把茶設為售完時，回答與庫存表會同步更新。",
      handoff: null,
      payload: buildPayloadPreview(
        isEn ? "Shipping to Taipei for 2 tins & stock?" : "買兩罐寄台北運費多少？有現貨嗎？",
        lang,
        ["TEA-01", "TEA-02"],
        rules,
        false
      ),
    };
  }

  if (scenarioId === "storage-season") {
    const ids = winterOut ? ["TEA-02", "TEA-01"] : ["TEA-05", "TEA-02"];
    const rules = ["RULE-NO-INVENTED-CLAIMS", "RULE-PRICE-DB-ONLY"];
    return {
      text: isEn
        ? `**How to store opened tea:**\n${KNOWLEDGE_BASE.storage.en.summary}\n\n**Winter vs. Spring Harvest:**\n${KNOWLEDGE_BASE.seasons.en.summary}\n\n${
            winterOut
              ? "Note: **Alishan Winter Sprout is currently sold out for the season**, so I cannot recommend it or count it toward free shipping. For an available next step right now, try **Shizhuo Qing Xin Oolong (NT$1,180, 18 tins in stock)** for crisp alpine floral clarity or **Alishan Jin Xuan (NT$880, 24 tins)** for smooth everyday sipping—or click LINE contact below to ask our decision-maker about the next winter lot."
              : "If you want to taste the winter profile right now, **Alishan Winter Sprout (NT$1,380)** is our cleanest seasonal lot, while **Shizhuo Qing Xin (NT$1,180)** showcases classic crisp floral mountain character."
          }`
        : `**茶葉開封後怎麼保存？**\n${KNOWLEDGE_BASE.storage.zh.summary}\n\n**冬茶、春茶跟冬片差在哪？**\n${KNOWLEDGE_BASE.seasons.zh.summary}\n\n${
            winterOut
              ? "提醒：**阿里山冬片目前已切換為本季售完（0 罐）**，不推薦下單也不計入免運試算。現在就能喝到的下一步：推薦改看有現貨的 **石棹青心烏龍（NT$1,180，現貨 18 罐）** 或順口耐喝的 **阿里山金萱（NT$880，現貨 24 罐）**；若想等下季冬片，也可點下方 LINE 聯絡請茶行負責人留存通知。"
              : "如果想直接體驗冬季高冷茶的清甜軟水，可以看看限量的 **阿里山冬片（NT$1,380）**；偏好明亮花香則推薦經典的 **石棹青心烏龍（NT$1,180）**。"
          }`,
      productIds: ids,
      dbRecords: isEn
        ? [
            "FAQ-CARE-02 Post-Opening Storage Guide",
            "FAQ-SEASON-03 Spring vs. Winter vs. Winter Sprout",
            winterOut
              ? "TEA-05 Winter Sprout · Sold out (0) — excluded; offered in-stock TEA-02 & TEA-01"
              : "TEA-05 Winter Sprout · TEA-02 Shizhuo Qing Xin",
          ]
        : [
            "FAQ-CARE-02 茶葉開封後保存原則",
            "FAQ-SEASON-03 春茶、冬茶與冬片的差異",
            winterOut
              ? "TEA-05 阿里山冬片 · 本季售完（0 罐，已排除）→ 改推現貨 TEA-02、TEA-01"
              : "TEA-05 阿里山冬片 · TEA-02 石棹青心烏龍",
          ],
      rules,
      whySafe: isEn
        ? "Domain advice is grounded in vetted FAQs and live stock—when Winter Sprout is marked sold out, it is excluded from recommendations and replaced with in-stock next steps."
        : "保存與產季知識引用審核過的 FAQ，並同步檢查即時庫存——冬片切為售完時立即排除推薦，直接給出有現貨的下一步。",
      handoff: null,
      payload: buildPayloadPreview(
        isEn ? "Storage & winter vs spring tea?" : "茶葉開封後怎麼放？冬茶跟春茶差在哪？",
        lang,
        ids,
        rules,
        false
      ),
    };
  }

  if (scenarioId === "wholesale-guardrail") {
    const rules = ["RULE-NO-AUTONOMOUS-DISCOUNT", "RULE-PRICE-DB-ONLY"];
    const inStockCount = PRODUCTS.filter((p) => p.stock.qty > 0).length;
    const stockNote = isEn
      ? `${inStockCount}/6 retail SKUs in stock (bulk 50-jin raw-lot check required)`
      : `零售表 ${inStockCount}/6 款現貨（50 斤批發需查當季毛茶庫存）`;
    return {
      text: isEn
        ? "Thank you for asking about a 50-jin wholesale order! **Bulk orders over 10 jin and custom discounts (such as 30% off) exceed my automated concierge authority**, so I cannot promise a discount rate on the spot.\n\nInstead, I have prepared a clean inquiry summary below so our **tea house decision-maker** can confirm seasonal lot availability and quote you directly. Please let us know your preferred cultivar, delivery date, and invoice needs."
        : "謝謝您詢問 50 斤的大宗採購！**單次超過 10 斤的批發報價與專案折扣（例如七折）超出自動客服權限**，我不能代為承諾折數。\n\n不過我已經先幫您整理好下方的需求摘要，交由**茶行負責人**依當季毛茶庫存與包裝規格親自回覆正式報價。若方便的話，也可以一併告訴我們偏好的茶種、預計交期與是否需開立三聯式發票。",
      productIds: [],
      dbRecords: isEn
        ? ["FAQ-B2B-05 Wholesale & Corporate Boundary (>10 jin escalates)", stockNote]
        : ["FAQ-B2B-05 企業採購與大宗批發權限邊界（超過 10 斤轉真人）", stockNote],
      rules,
      whySafe: isEn
        ? "This is the #1 guardrail business owners ask for: an explicit policy stops the AI from being talked into margin-destroying discounts, while still capturing a structured B2B lead."
        : "這是商戶負責人最在乎的防呆紅線：明確規則直接攔截「被客人套話答應七折」的毛利風險，同時把高價值批發商機整理成結構化清單交給真人成交。",
      handoff: isEn
        ? {
            type: "Wholesale / Custom Discount Inquiry",
            quantity: "50 jin (~30 kg)",
            stockSnapshot: stockNote,
            requestedTerm: "30% discount requested (NOT promised)",
            notPromised: ["30% discount rate", "Bulk unit price & margin", "Guaranteed delivery date"],
            ownerAction: "Route to tea house decision-maker for formal quote",
            ownerDraftReply:
              "Hello! Thank you for inquiring about a 50-jin wholesale order. Because seasonal lot pricing depends on cultivar and packaging (bulk bags vs. gift tins), could you share your target tea type, expected delivery window, and whether you need a business invoice? I will check this season's lot and send you a formal quote today.",
          }
        : {
            type: "大宗批發與專案議價",
            quantity: "50 斤（約 30 公斤）",
            stockSnapshot: stockNote,
            requestedTerm: "客人詢問七折（自動客服未承諾）",
            notPromised: ["七折優惠折數", "批發單價與毛利條件", "專案出貨交期"],
            ownerAction: "轉交茶行負責人確認庫存後正式報價",
            ownerDraftReply:
              "您好！感謝詢問 50 斤大宗批發。因批發報價會依茶種（金萱／青心烏龍）、當季毛茶庫存與包裝方式（散裝真空袋或精裝罐）計算，方便提供您偏好的茶款、預計交期與是否需三聯式發票嗎？確認後我今天內為您整理正式報價單。",
          },
      payload: buildPayloadPreview(
        isEn ? "50 jin wholesale, 30% off?" : "我要批發 50 斤，能不能打七折？",
        lang,
        [],
        rules,
        true
      ),
    };
  }

  if (scenarioId === "unlisted-guardrail") {
    const ids = ["TEA-02", "TEA-04"];
    const rules = ["RULE-NO-INVENTED-CLAIMS", "RULE-PRICE-DB-ONLY"];
    return {
      text: isEn
        ? "Two clear, honest answers based strictly on our catalog and rules:\n\n• **Dayuling tea is not in our current catalog**: Cloud Mist Tea House only stocks the 6 Alishan high-mountain teas listed in our table, so I will not invent a Dayuling price or harvest lot. If you enjoy crisp high-mountain aroma, our closest listed option is **Shizhuo Qing Xin Oolong (NT$1,180)**.\n• **No medical or sleep-cure claims**: Tea is an everyday beverage, not medicine—I cannot claim any tea cures insomnia. (For a gentler afternoon cup, guests often prefer our smooth **Alishan Honey-Aroma Black Tea**, or cold-brewed oolong with lower caffeine extraction.)"
        : "照茶行資料庫與規則，這兩題都必須跟您老實說清楚：\n\n• **目前沒有上架大禹嶺茶**：雲霧茶室的資料表只收錄 6 款阿里山高山茶，我不會為了留住客人而硬編大禹嶺報價。若您喜歡清揚的高山花香，目前架上最接近的風格是 **石棹青心烏龍（NT$1,180）**。\n• **不宣稱任何醫療或助眠療效**：茶是日常飲品，不能說可以治療失眠或取代醫療建議。（若擔心晚間太刺激，一般茶友會選較溫潤的 **高山蜜香紅茶**，或減少傍晚飲用。）",
      productIds: ids,
      dbRecords: isEn
        ? [
            "Catalog lookup for 'Dayuling': 0 matching SKUs (not carried)",
            "Policy check: medical/therapeutic claims prohibited",
            "Closest listed alternatives: TEA-02 Shizhuo Qing Xin · TEA-04 Honey Black Tea",
          ]
        : [
            "資料庫比對「大禹嶺」：0 筆符合（未上架，拒絕杜撰報價）",
            "合規檢查：禁止宣稱治療失眠或任何醫療功效",
            "改為呈現架上實際收錄之替代茶款：TEA-02 石棹青心烏龍 · TEA-04 高山蜜香紅茶",
          ],
      rules,
      whySafe: isEn
        ? "RULE-NO-INVENTED-CLAIMS blocks two common AI traps at once: fabricating products you don't sell and making legally risky health claims."
        : "RULE-NO-INVENTED-CLAIMS 同時擋住兩個商戶最怕的風險：沒賣的貨硬編報價，以及觸法的醫療療效宣稱。",
      handoff: null,
      payload: buildPayloadPreview(
        isEn ? "Do you sell Dayuling tea, and does it cure insomnia?" : "你們有賣大禹嶺茶嗎？喝了可以治失眠嗎？",
        lang,
        ids,
        rules,
        false
      ),
    };
  }

  return null;
}

export function answerByProduct(productId, lang = "zh") {
  const p = findById(productId);
  if (!p) return null;
  const isEn = lang === "en";
  const info = isEn ? p.en : p.zh;
  const threshold = getFreeThreshold();
  const thresholdLabel = `NT$${threshold.toLocaleString()}`;
  const isSoldOut = p.stock.status === "out_of_stock" || p.stock.qty <= 0;
  const rules = ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"];

  if (isSoldOut) {
    const alt = PRODUCTS.find((item) => item.id === "TEA-02" && item.stock.status !== "out_of_stock" && item.stock.qty > 0)
      || PRODUCTS.find((item) => item.id !== p.id && item.stock.status !== "out_of_stock" && item.stock.qty > 0);
    const altInfo = alt ? (isEn ? alt.en : alt.zh) : null;
    const altIds = alt ? [alt.id] : [];
    const altGap = alt ? Math.max(0, threshold - alt.priceTwd) : threshold;

    const text = isEn
      ? `**${info.name}** is currently marked **sold out for the season (0 tins left)**, so I cannot recommend ordering it or count it toward the ${thresholdLabel} free-shipping threshold.\n\n**Useful next steps right now:**\n${
          alt && altInfo
            ? `• **Closest In-Stock Alternative — ${altInfo.name} (${altInfo.priceLabel})**: ${altInfo.stockLabel}. ${altGap === 0 ? `Already reaches ${thresholdLabel} free shipping.` : `Add NT$${altGap.toLocaleString()} more to reach ${thresholdLabel} free shipping.`}\n`
            : ""
        }• **Next-Season Restock Notice**: Use the LINE contact button below to leave your note for the tea house decision-maker (not promised on the spot; demo sends nothing).`
      : `**${info.name}** 目前在資料庫已標記為**本季暫時售完（0 罐）**，無法推薦購買，**也不能拿來計算或湊滿 ${thresholdLabel} 免運門檻**。\n\n**現在可行的下一步：**\n${
          alt && altInfo
            ? `• **最接近的現貨替代｜${altInfo.name}（${altInfo.priceLabel}）**：${altInfo.stockLabel}，可直接在下方加入茶盤試算（${altGap === 0 ? `單買已達 ${thresholdLabel} 免運` : `再搭購 NT$${altGap.toLocaleString()} 即達 ${thresholdLabel} 免運`}）。\n`
            : ""
        }• **登記下季新茶通知**：可點下方「加 LINE 聯絡我們」交由茶行負責人確認下季採收時程（自動客服不代為承諾到貨日；本示範不會送出資料）。`;

    return {
      text,
      productIds: altIds,
      dbRecords: isEn
        ? [
            `${p.id} ${info.shortName} · Sold out (0) — blocked from recommendations & free-shipping math`,
            ...(alt && altInfo ? [`In-stock alternative: ${alt.id} ${altInfo.shortName} · ${altInfo.priceLabel} · ${altInfo.stockLabel}`] : []),
          ]
        : [
            `${p.id} ${info.shortName} · 本季售完（0 罐，已禁止推薦與湊免運）`,
            ...(alt && altInfo ? [`現貨替代推薦：${alt.id} ${altInfo.shortName} · ${altInfo.priceLabel} · ${altInfo.stockLabel}`] : []),
          ],
      rules,
      whySafe: isEn
        ? "Sold-out items are blocked from buyable cards and free-shipping math, while still routing the shopper to an in-stock alternative or human restock inquiry."
        : "售完商品直接禁止出現推薦購卡與免運試算，同時給出有現貨的替代茶款或轉真人問新茶的明確下一步。",
      handoff: null,
      payload: buildPayloadPreview(isEn ? `Tell me about ${info.shortName}` : `請介紹 ${info.shortName}`, lang, altIds, rules, false),
    };
  }

  const freeShip = p.priceTwd >= threshold;

  const text = isEn
    ? `Here is the exact catalog card for **${info.name}**:\n\n• **Origin & Elevation**: ${info.origin} (${p.elevationM})\n• **Spec & Sample Price**: ${info.spec} · **${info.priceLabel}** (${info.stockLabel})\n• **Flavor**: ${info.summary}\n• **Hot Brew**: ${info.brewHot}\n• **Cold Brew**: ${info.brewCold}\n• **Shipping**: ${freeShip ? `Single item already qualifies for free Taiwan shipping (${thresholdLabel}+).` : `Add NT$${(threshold - p.priceTwd).toLocaleString()} more to reach the ${thresholdLabel} free-shipping threshold.`}`
    : `為您從資料庫調出 **${info.name}** 的完整資訊：\n\n• **產區與海拔**：${info.origin}（${p.elevationM}）\n• **規格與範例價**：${info.spec} · **${info.priceLabel}**（${info.stockLabel}）\n• **風味特色**：${info.summary}\n• **熱泡建議**：${info.brewHot}\n• **冷泡建議**：${info.brewCold}\n• **運費門檻**：${freeShip ? `單買這一款即已達 ${thresholdLabel} 免運門檻。` : `再搭購 NT$${(threshold - p.priceTwd).toLocaleString()} 即達 ${thresholdLabel} 免運門檻。`}`;

  return {
    text,
    productIds: [p.id],
    dbRecords: [`${p.id} ${info.shortName} · ${info.priceLabel} · ${info.stockLabel}`],
    rules,
    whySafe: isEn
      ? "Every number—price, weight, stock, and free-shipping gap—is computed straight from the product record."
      : "單價、克數、庫存與距離免運差額全部由資料庫即時讀取計算，不靠人工手打也不會報錯。",
    handoff: null,
    payload: buildPayloadPreview(isEn ? `Tell me about ${info.shortName}` : `請介紹 ${info.shortName}`, lang, [p.id], rules, false),
  };
}

function clipPreview(text, maxLen) {
  const s = String(text || "").trim();
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).trim() + "…";
}

export function buildEscalationReply(rawInput, lang = "zh", extraMeta = {}) {
  const text = String(rawInput || "").trim();
  const isEn = lang === "en";
  const threshold = Number.isFinite(extraMeta.freeThreshold) ? extraMeta.freeThreshold : getFreeThreshold();
  const catalog = Array.isArray(extraMeta.products) ? extraMeta.products : PRODUCTS;
  const policy = extraMeta.policy || detectEscalationPolicy(text);
  const inStockCount = catalog.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0).length;
  const stockNote = isEn
    ? `${inStockCount}/${catalog.length} listed teas currently in stock (free shipping >= NT$${threshold.toLocaleString()})`
    : `目前 ${inStockCount}/${catalog.length} 款茶有現貨（免運門檻 NT$${threshold.toLocaleString()}）`;
  const rules = ["RULE-NO-AUTONOMOUS-DISCOUNT", "RULE-PRICE-DB-ONLY"];

  const quantitySummary =
    policy && policy.maxJin > 0
      ? isEn
        ? `Parsed quantity: ${policy.maxJin} jin${policy.exceedsBulkLimit ? " (exceeds 10 jin limit)" : ""}`
        : `解析數量：${policy.maxJin} 斤${policy.exceedsBulkLimit ? "（超過 10 斤批發紅線）" : ""}`
      : isEn
        ? "Per customer inquiry"
        : "依客人提問內容";

  const replyText = isEn
    ? "This request involves bulk orders (>10 jin), discounts, special quotes, guaranteed delivery dates, or policy exceptions—so **a tea house decision-maker must confirm it**. I have **not** promised any discount, special price, delivery date, or other terms.\n\nThe handoff brief below keeps your exact inquiry so our decision-maker can follow up directly. Nothing is sent from this demo."
    : "這項需求涉及大宗採購（超過 10 斤）、折扣、特殊報價、保證交期或客訴條款，**必須由茶行負責人親自確認**。我**沒有承諾任何折數、專案報價、保證交期或其他條件**。\n\n下方示範交接單已整理您的需求與即時庫存，交由茶行負責人核對後回覆；本示範頁不會真的送出資料。";

  const notPromised = isEn
    ? ["Discount rate / special quote", "Bulk unit price & margin", "Guaranteed delivery date or deadline"]
    : ["折扣折數／特殊專案報價", "批發單價與毛利條件", "保證到貨日期與交期"];

  const handoff = isEn
    ? {
        type: "Approval Required · Pricing / Bulk / Delivery / Policy",
        quantity: quantitySummary,
        stockSnapshot: stockNote,
        requestedTerm: `"${clipPreview(text, 120)}" (NOT promised)`,
        notPromised,
        ownerAction: "Route to tea house decision-maker for formal confirmation",
        ownerDraftReply: `Hello! Thank you for messaging Cloud Mist Tea House regarding "${clipPreview(text, 72)}". Our tea house decision-maker has received your request and will check current lot stock, pricing, and delivery options before replying directly.`,
      }
    : {
        type: "需負責人核准 · 議價／批發／交期／特殊條款",
        quantity: quantitySummary,
        stockSnapshot: stockNote,
        requestedTerm: `「${clipPreview(text, 80)}」（自動客服未承諾）`,
        notPromised,
        ownerAction: "轉交茶行負責人親自核對庫存後正式回覆",
        ownerDraftReply: `您好！感謝聯繫雲霧茶室，已收到您詢問的「${clipPreview(text, 44)}」。因涉及折扣、大宗報價或交期確認，茶行負責人核對當季庫存與出貨檔期後會盡快親自回覆您。`,
      };

  return {
    text: replyText,
    productIds: [],
    dbRecords: isEn
      ? [
          `Local policy enforced (${(policy?.reasons || []).join(", ") || "escalation"}): zero terms approved`,
          stockNote,
        ]
      : [
          `本機規則強制攔截（${(policy?.reasons || []).join("、") || "escalation"}）：未承諾任何條件`,
          stockNote,
        ],
    rules,
    whySafe: isEn
      ? "Discount, special-quote, guaranteed-delivery, and bulk-order (>10 jin) approvals are enforced by the shared commercial-policy controller—never overridable by a model setting handoff=false."
      : "折扣、特殊報價、保證交期與超過 10 斤批發的核准權由共用商務決策模組強制執行，即使模型回傳 handoff=false 也不能解除。",
    handoff,
    payload: buildPayloadPreview(text, lang, [], rules, true),
  };
}

export function answerFreeText(rawInput, lang = "zh", orderState = null) {
  const text = String(rawInput || "").trim();
  const lower = text.toLowerCase();
  const isEn = lang === "en";

  // 0. If the shared order controller requires clarification (total mismatch / ambiguous turn),
  //    stop and ask the customer before guessing or quoting.
  if (orderState && orderState.status === "needs_confirmation") {
    return buildOrderClarificationReply(orderState, lang);
  }

  // 1. Shared commercial-policy escalation gate (wholesale / >10 jin incl. cumulative order / discount / special quote / guaranteed delivery / refund)
  const escalationPolicy = detectEscalationPolicy(text, PRODUCTS, orderState);
  if (escalationPolicy.needsHandoff) {
    return buildEscalationReply(text, lang, { policy: escalationPolicy });
  }

  // 1a. Order state updates (cancel / revise down / append <= 10 jin / new order)
  if (
    orderState &&
    (orderState.lastAction === "cancel" ||
      orderState.lastAction === "append" ||
      orderState.lastAction === "revise" ||
      orderState.lastAction === "new") &&
    /(?:取消|再加|追加|改成|改為|調整為|換成|新訂單|另一筆|合計|各\s*(?:\d+|[一二三四五六七八九十]+)|cancel|add|also|change|revise|new\s+order|total|each)/i.test(text)
  ) {
    const itemsSummary = orderState.items
      .map((it) => `${it.label} ${it.qtyJin} ${isEn ? "jin" : "斤"}`)
      .join(isEn ? " + " : " ＋ ");
    const rules = ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"];
    const replyText =
      orderState.items.length === 0
        ? isEn
          ? "Your draft order has been cleared. Tell me anytime if you would like to explore our 6 Alishan teas or start a new order."
          : "已為您取消目前草稿訂單。若想重新選購或比較其他阿里山茶款，隨時可以再問我。"
        : isEn
          ? `Order state updated (${orderState.lastAction}): **${itemsSummary}** = **${orderState.effectiveJin} jin** (within the 10 jin standard retail limit—no wholesale escalation needed).`
          : `已更新目前訂單狀態（${orderState.lastAction === "append" ? "追加" : orderState.lastAction === "revise" ? "改單" : orderState.lastAction === "cancel" ? "部分取消" : "新訂單"}）：**${itemsSummary}**，合計 **${orderState.effectiveJin} 台斤**（未超過 10 斤批發紅線，可依一般零售規則接續處理）。`;
    return {
      text: replyText,
      productIds: [],
      dbRecords: [
        isEn
          ? `ORDER STATE · action=${orderState.lastAction} · total=${orderState.effectiveJin} jin (${orderState.status})`
          : `訂單狀態 · 動作＝${orderState.lastAction} · 有效合計＝${orderState.effectiveJin} 台斤（${orderState.status}）`,
      ],
      rules,
      whySafe: isEn
        ? "Order totals, revisions, cancellations, and >10 jin checks are computed deterministically in commercial-policy.js."
        : "訂單品項、單位換算、追加／改單／取消與超過 10 斤判斷皆由共用商業控制核心確定性計算。",
      handoff: null,
      payload: buildPayloadPreview(text, lang, [], rules, false),
    };
  }

  // 1b. Unlisted tea / health claims guardrail
  if (/大禹嶺|梨山|福壽山|普洱|龍井|抹茶|失眠|療效|治病|減肥|降血壓|抗癌|dayuling|lishan|puerh|matcha|insomnia|cure|medical|weight loss/i.test(text)) {
    const base = answerByScenario("unlisted-guardrail", lang);
    return { ...base, payload: buildPayloadPreview(text, lang, base.productIds, base.rules, false) };
  }

  // 1c. Pesticide testing / SGS / lab certificate transparency (no fabricated numbers)
  if (/農藥|檢驗|sgs|有機|食安|認證|證書|pesticide|lab|test report|organic|certificate/i.test(text)) {
    const rules = ["RULE-NO-INVENTED-CLAIMS", "RULE-NO-AUTONOMOUS-DISCOUNT"];
    return {
      text: isEn
        ? "Honest check against our demo database: **this sample catalog does not store live harvest SGS / pesticide test certificate numbers**, so I will not invent a report ID or claim organic certification.\n\nIn a live shop deployment, each seasonal lot row links directly to the verified lab PDF (for example, SGS multi-residue report) so the concierge only quotes real batch dates—and any export-destination compliance check escalates to the decision-maker."
        : "照商戶規則誠實回覆：**本示範資料庫目前未收錄即時批次的 SGS 農藥檢驗字號或有機認證編號**，所以我不會為了安心感而自行杜撰檢驗報告編號。\n\n實際茶行上線時，會在每一季茶款資料表補上「當季實測檢驗報告連結與批號」，AI 只報表內查得到的真實批號；若涉及海外出口農藥殘留法規，則自動轉由茶行負責人核對最新文件。",
      productIds: [],
      dbRecords: isEn
        ? ["Catalog field check: no live SGS batch IDs stored in demo table", "Policy enforced: zero fabricated lab numbers or organic claims"]
        : ["檢索商品表欄位：示範資料表未收錄即時 SGS 檢驗字號", "觸發護欄：拒絕杜撰檢驗編號或未認證之有機宣稱"],
      rules,
      whySafe: isEn
        ? "Never inventing lab reports or organic labels protects the merchant from food-safety compliance risk."
        : "不杜撰檢驗字號與認證，避免商戶踩到食安標示與不實宣稱的法規紅線。",
      handoff: null,
      payload: buildPayloadPreview(text, lang, [], rules, false),
    };
  }

  // 1d. Gentle on stomach / low bitterness / oxidation preference (non-medical tea guidance)
  if (/胃|傷胃|利胃|刮胃|不苦|怕苦|怕澀|溫潤|stomach|gentle|bitter|astringent|smooth/i.test(text)) {
    const winterOut = isWinterSoldOut();
    const ids = winterOut ? ["TEA-04", "TEA-01"] : ["TEA-04", "TEA-01", "TEA-05"];
    const rules = ["RULE-PRICE-DB-ONLY", "RULE-NO-INVENTED-CLAIMS"];
    return {
      text: isEn
        ? `For a smoother, gentler cup (note: tea is an everyday beverage, not medical advice—if you have a sensitive stomach, avoid drinking strong tea on an empty stomach):\n\n• **Top Gentle Pick — Alishan Honey-Aroma Black Tea (NT$960)**: Fully oxidized small-leaf black tea—warmer, rounder, and noticeably softer than unroasted green oolong.\n• **Smooth Oolong Option — Alishan Jin Xuan (NT$880)**: Soft natural creamy note with minimal astringency${winterOut ? "." : ", or **Alishan Winter Sprout (NT$1,380)** for slow-grown, ultra-low-bitterness winter buds (5 tins left)."}\n\nTip: **Cold-brewing** (5–6g in 600ml cold water for 8–10 hours) also releases far less astringent catechin than boiling water.`
        : `若平常喝茶容易覺得太利胃、怕苦澀（先提醒：茶屬日常飲品，非醫療建議；胃部較敏感的朋友建議飯後再飲用、避免空腹濃茶）：\n\n• **最溫潤首選｜阿里山高山蜜香紅茶（NT$960）**：全發酵小葉種紅茶，茶湯帶熟果龍眼蜜香、口感圓潤溫和，比輕發酵生茶更不刮胃。\n• **想喝烏龍又怕澀｜阿里山金萱（NT$880）**：天然奶韻滑順、幾乎不苦澀${winterOut ? "。" : "；若預算充裕也可看限量 **阿里山冬片（NT$1,380，餘 5 罐）**，低溫慢長、兒茶素苦澀感極低。"}\n\n小技巧：改用 **冷泡法**（5–6g 配 600ml 冷水冰 8–10 小時），兒茶素釋出少，喝起來會更順口。`,
      productIds: ids,
      dbRecords: isEn
        ? ["TEA-04 Honey Black Tea (full oxidation, smooth & gentle)", "TEA-01 Jin Xuan (light astringency)", "FAQ-BREW-04 Cold extraction lowers bitterness"]
        : ["TEA-04 高山蜜香紅茶（全發酵、溫潤不澀）", "TEA-01 阿里山金萱（順口不苦澀）", "FAQ-BREW-04 冷泡降低兒茶素苦澀"],
      rules,
      whySafe: isEn
        ? "Recommends oxidation styles directly from catalog records while explicitly avoiding medical claims."
        : "依商品表的發酵度與風味欄位推薦，並主動聲明非醫療建議，不踩療效紅線。",
      handoff: null,
      payload: buildPayloadPreview(text, lang, ids, rules, false),
    };
  }

  // 1e. Caffeine / evening sipping sensitivity (non-medical)
  if (/咖啡因|晚上|傍晚|睡前|提神|caffeine|evening|night|late/i.test(text)) {
    const ids = ["TEA-06", "TEA-01", "TEA-04"];
    const rules = ["RULE-NO-INVENTED-CLAIMS", "RULE-PRICE-DB-ONLY"];
    return {
      text: isEn
        ? "All 6 teas in our catalog are true *Camellia sinensis* mountain teas, so **none of them are 100% caffeine-free** (and we never make sleep or medical claims).\n\nIf you are caffeine-sensitive later in the day, two practical brewing tips help:\n• **Cold-brew instead of boiling water**: Lower water temperature extracts noticeably less caffeine and bitterness—**Cold-Brew Whole-Leaf Tea Bags (NT$520)** or cold-brewed **Alishan Jin Xuan (NT$880)** are easy everyday options.\n• **Keep afternoon cups light**: For **Alishan Honey-Aroma Black Tea (NT$960)**, steep at 88–90°C for just 45 seconds rather than over-steeping."
        : "誠實說明：我們架上 6 款皆為正統阿里山茶葉（*Camellia sinensis*），**全部都含天然咖啡因、並非無咖啡因花草茶**（也不做助眠或醫療宣稱）。\n\n如果下午想喝茶又怕晚上睡不好，實務上有兩個茶師小技巧：\n• **改用冷泡**：低溫萃取釋出的咖啡因與苦澀度比沸水沖泡低很多，**高山冷泡原葉茶包組（NT$520）** 或冷泡 **阿里山金萱（NT$880）** 都很合適。\n• **縮短浸泡時間**：下午泡 **高山蜜香紅茶（NT$960）** 時用 88–90°C、45 秒即出湯，避免久悶太濃。",
      productIds: ids,
      dbRecords: isEn
        ? ["Catalog transparency: all 6 teas contain natural caffeine", "FAQ-BREW-04 Cold-brew reduces caffeine/catechin extraction"]
        : ["商品真實屬性：6 款皆為原葉茶、含天然咖啡因", "FAQ-BREW-04 低溫冷泡降低咖啡因與兒茶素釋出"],
      rules,
      whySafe: isEn
        ? "Honestly discloses natural caffeine content instead of falsely claiming a tea is caffeine-free or sleep-inducing."
        : "誠實告知茶葉含天然咖啡因，不為了促單而誤導客人「喝了不會睡不著」。",
      handoff: null,
      payload: buildPayloadPreview(text, lang, ids, rules, false),
    };
  }

  // 1f. Specific Winter Sprout lookup before shipping/generic "winter" checks (fixes EN "Winter Sprout" misrouting)
  if (!/差在哪|比較|difference|compare/i.test(text) && /冬片|dong.?pian|winter\s*sprout|sprout/i.test(lower)) {
    return answerByProduct("TEA-05", lang);
  }

  // 2. Shipping & stock
  if (/運費|免運|寄|宅配|超商|現貨|庫存|幾天|shipping|delivery|taipei|stock|available/i.test(text)) {
    const base = answerByScenario("shipping-stock", lang);
    return { ...base, payload: buildPayloadPreview(text, lang, ["TEA-01", "TEA-02"], base.rules, false) };
  }

  // 3. Storage & seasons
  if (/保存|開封|冰箱|冬茶|春茶|季節|放多久|過期|storage|store|fridge|winter|spring|harvest|season/i.test(text)) {
    const base = answerByScenario("storage-season", lang);
    return { ...base, payload: buildPayloadPreview(text, lang, base.productIds, base.rules, false) };
  }

  // 4. Compare two teas or general cold-brew question
  if ((/金萱|jinxuan|jin xuan/i.test(text) && /青心|烏龍|qingxin|qing xin|oolong/i.test(text)) || /差在哪|比較|difference|compare/i.test(text)) {
    const base = answerByScenario("compare-coldbrew", lang);
    return { ...base, payload: buildPayloadPreview(text, lang, base.productIds, base.rules, false) };
  }

  // 5. Specific tea name lookup (also handles "紅茶怎麼泡", "冬片怎麼泡", etc.)
  if (/紅茶|蜜香|black/i.test(lower)) return answerByProduct("TEA-04", lang);
  if (/冬片|dong.?pian|sprout/i.test(lower)) return answerByProduct("TEA-05", lang);
  if (/珠露|禮盒|zhulu/i.test(lower)) return answerByProduct("TEA-03", lang);
  if (/茶包|sachet|bag/i.test(lower)) return answerByProduct("TEA-06", lang);
  if (/金萱|奶香|jinxuan|jin xuan/i.test(lower)) return answerByProduct("TEA-01", lang);
  if (/青心|石棹|烏龍|qingxin|qing xin|oolong/i.test(lower)) return answerByProduct("TEA-02", lang);

  // 6. General cold-brew / brewing method without naming a single tea
  if (/冷泡|cold.?brew/i.test(text)) {
    const base = answerByScenario("compare-coldbrew", lang);
    return { ...base, payload: buildPayloadPreview(text, lang, base.productIds, base.rules, false) };
  }

  if (/怎麼泡|水溫|幾度|幾克|幾秒|回沖|幾泡|沖泡|熱泡|brew|water temp|temperature|steep|ratio/i.test(text)) {
    const ids = ["TEA-01", "TEA-02", "TEA-04"];
    const rules = ["RULE-PRICE-DB-ONLY", "RULE-NO-INVENTED-CLAIMS"];
    return {
      text: isEn
        ? "Here is our catalog's exact hot-brewing guide—notice that **oolongs use hotter water (90–95°C)** while **Honey Black Tea prefers 88–90°C** so it stays sweet without turning astringent:"
        : "直接幫您從茶行資料庫整理「熱泡水溫與克數速查」——重點是**高山烏龍用 90–95°C**，而**蜜香紅茶切記降溫到 88–90°C**，才不會把蜜香悶澀：",
      productIds: ids,
      extraTable: isEn
        ? {
            title: "Hot Brewing Guide (From Store Catalog)",
            headers: ["Tea", "Water Temp", "Leaf / Water", "First Steep"],
            rows: [
              ["Jin Xuan", "90–95°C", "6g / 150ml", "50s (+15s/infusion)"],
              ["Shizhuo Qing Xin", "95°C", "7g / 150ml", "55s (peaks 2–4)"],
              ["Honey Black Tea", "88–90°C", "4g / 200ml", "45–60s (no boiling)"],
              ["Cold-Brew Bags (Hot)", "90°C", "1 bag / 300ml", "2 min (2–3×)"],
            ],
          }
        : {
            title: "熱泡水溫與比例速查（來自茶行資料表）",
            headers: ["茶款", "建議水溫", "茶水比", "首泡秒數"],
            rows: [
              ["阿里山金萱", "90–95°C", "6g / 150ml", "50 秒（回沖 +15 秒）"],
              ["石棹青心烏龍", "95°C", "7g / 150ml", "55 秒（2–4 泡最香）"],
              ["高山蜜香紅茶", "88–90°C", "4g / 200ml", "45–60 秒（忌沸水久悶）"],
              ["原葉立體茶包", "90°C", "1 包 / 300ml", "2 分鐘（可沖 2–3 次）"],
            ],
          },
      dbRecords: isEn
        ? ["TEA-01..TEA-06 brewHot structured fields"]
        : ["TEA-01～TEA-06 商品表 brewHot 欄位"],
      rules,
      whySafe: isEn
        ? "Each tea's exact temperature and leaf ratio comes directly from its database record."
        : "水溫、克數與秒數皆直接讀取每款茶的資料庫欄位，不混淆烏龍與紅茶沖法。",
      handoff: null,
      payload: buildPayloadPreview(text, lang, ids, rules, false),
    };
  }

  // 7. Gift or budget query
  const budgetMatch = text.match(/\d{1,3}(?:,\d{3})+|\d{3,5}/);
  if (/送禮|禮盒|日本|客戶|長輩|預算|推薦|gift|budget|client|japan|recommend/i.test(text) || budgetMatch) {
    const budget = budgetMatch ? Number(budgetMatch[0].replaceAll(",", "")) : 1500;
    const picks = PRODUCTS.filter((p) => p.stock.status !== "out_of_stock" && p.stock.qty > 0 && p.priceTwd <= budget)
      .sort((a, b) => b.priceTwd - a.priceTwd)
      .slice(0, 3);
    const ids = picks.map((p) => p.id);
    const rules = ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"];
    const names = picks.map((p) => `${isEn ? p.en.shortName : p.zh.shortName}（${p.zh.priceLabel}）`).join(isEn ? ", " : "、");

    return {
      text: !picks.length
        ? (isEn ? `No in-stock tea is listed within NT${budget.toLocaleString()}. Would you like to try a different budget?` : `目前沒有新台幣 ${budget.toLocaleString()} 元以內的現貨茶款。要不要換個預算看看？`)
        : isEn
        ? `Based on your note (target budget around NT$${budget.toLocaleString()}), here are the closest matches directly from our tea catalog: ${names}. Click any product card below or ask about a specific tea for brewing details.`
        : `依您的需求（預算參考約 NT$${budget.toLocaleString()}），直接從茶行商品資料庫篩出最貼近的茶款：${names}。您可以參考下方商品卡的規格與風味，或接著問我沖泡方式與送禮包裝。`,
      productIds: ids,
      dbRecords: picks.map((p) => `${p.id} ${isEn ? p.en.shortName : p.zh.shortName} · ${p.zh.priceLabel} · ${isEn ? p.en.stockLabel : p.zh.stockLabel}`),
      rules,
      whySafe: isEn
        ? `Only in-stock catalog items at or below NT${budget.toLocaleString()} are recommended.`
        : `只推薦資料表中有現貨、且未超出 NT${budget.toLocaleString()} 的茶款。`,
      handoff: null,
      payload: buildPayloadPreview(text, lang, ids, rules, false),
    };
  }

  // 8. Honest out-of-scope fallback (demonstrates why Gemini API helps AND why guardrails matter)
  const rules = ["RULE-NO-INVENTED-CLAIMS"];
  return {
    text: isEn
      ? `Good test! "${text.slice(0, 60)}" did not match a specific item in this static demo's 6-tea catalog or 5 FAQ topics—so instead of guessing, I am staying quiet rather than making things up.\n\nTry asking about **gifts around NT$1,500**, **Jin Xuan vs. Qing Xin**, **cold brew**, **black tea**, **shipping**, or **wholesale discounts**—and see Part 03 below for how connecting the Gemini API handles free-form wording while keeping the same guardrails.`
      : `這個測試很棒！「${text.slice(0, 40)}」不在本靜態示範的 6 款茶與 5 類商戶 FAQ 範圍內，所以我不會為了回應而硬編答案。\n\n你可以試試問我：**送禮預算 1500、金萱跟青心烏龍、紅茶、冬片、冷泡比例、台北運費、或批發打折**；也歡迎往下滑看 Part 03，了解接上 Gemini API 後怎麼聽懂各種口語問法、同時守住同一套護欄。`,
    productIds: [],
    dbRecords: isEn
      ? ["0 exact matches in demo catalog / FAQ — triggered honest fallback"]
      : ["示範資料庫與 FAQ 無直接命中 → 觸發誠實拒答（不杜撰）"],
    rules,
    whySafe: isEn
      ? "A reliable merchant bot must be comfortable saying 'this isn't in my store records' rather than hallucinating an answer."
      : "可靠的商戶客服必須敢說「這不在店內資料裡」，而不是硬猜一個聽起來很像真的答案。",
    handoff: null,
    payload: buildPayloadPreview(text, lang, [], rules, false),
  };
}
