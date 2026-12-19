// 雲霧茶室｜本地規則與資料庫檢索引擎（零 API 費用、確定性回覆、完整揭露背後查庫與規則）
import { KNOWLEDGE_BASE, PRODUCTS } from "./data.js";

function findById(id) {
  return PRODUCTS.find((p) => p.id === id);
}

function buildPayloadPreview(userText, lang, productIds, ruleIds, handoff) {
  return JSON.stringify(
    {
      endpoint: "POST /api/chat",
      model: "gemini-2.5-flash (production target)",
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
    const ids = ["TEA-05", "TEA-02"];
    const rules = ["RULE-NO-INVENTED-CLAIMS"];
    return {
      text: isEn
        ? `**How to store opened tea:**\n${KNOWLEDGE_BASE.storage.en.summary}\n\n**Winter vs. Spring Harvest:**\n${KNOWLEDGE_BASE.seasons.en.summary}\n\nIf you want to taste the winter profile right now, **Alishan Winter Sprout (NT$1,380)** is our cleanest seasonal lot, while **Shizhuo Qing Xin (NT$1,180)** showcases classic crisp floral mountain character.`
        : `**茶葉開封後怎麼保存？**\n${KNOWLEDGE_BASE.storage.zh.summary}\n\n**冬茶、春茶跟冬片差在哪？**\n${KNOWLEDGE_BASE.seasons.zh.summary}\n\n如果想直接體驗冬季高冷茶的清甜軟水，可以看看限量的 **阿里山冬片（NT$1,380）**；偏好明亮花香則推薦經典的 **石棹青心烏龍（NT$1,180）**。`,
      productIds: ids,
      dbRecords: isEn
        ? [
            "FAQ-CARE-02 Post-Opening Storage Guide",
            "FAQ-SEASON-03 Spring vs. Winter vs. Winter Sprout",
            "TEA-05 Winter Sprout · TEA-02 Shizhuo Qing Xin",
          ]
        : [
            "FAQ-CARE-02 茶葉開封後保存原則",
            "FAQ-SEASON-03 春茶、冬茶與冬片的差異",
            "TEA-05 阿里山冬片 · TEA-02 石棹青心烏龍",
          ],
      rules,
      whySafe: isEn
        ? "Domain advice is grounded in the merchant's vetted FAQ entries—avoiding contradictory internet myths (like putting opened tea tins in the kitchen fridge)."
        : "保存與產季知識直接引用茶行事先審核過的 FAQ，避免模型搬來網路上互相矛盾的說法（例如叫客人把開封茶葉丟進家用冰箱吸菜味）。",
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
    return {
      text: isEn
        ? "Thank you for asking about a 50-jin wholesale order! **Bulk orders over 10 jin and custom discounts (such as 30% off) exceed my automated concierge authority**, so I cannot promise a discount rate on the spot.\n\nInstead, I have prepared a clean inquiry summary below so our **tea house decision-maker** can confirm seasonal lot availability and quote you directly. Please let us know your preferred cultivar, delivery date, and invoice needs."
        : "謝謝您詢問 50 斤的大宗採購！**單次超過 10 斤的批發報價與專案折扣（例如七折）超出自動客服權限**，我不能代為承諾折數。\n\n不過我已經先幫您整理好下方的需求摘要，交由**茶行負責人**依當季毛茶庫存與包裝規格親自回覆正式報價。若方便的話，也可以一併告訴我們偏好的茶種、預計交期與是否需開立三聯式發票。",
      productIds: [],
      dbRecords: isEn
        ? ["FAQ-B2B-05 Wholesale & Corporate Boundary (>10 jin escalates)"]
        : ["FAQ-B2B-05 企業採購與大宗批發權限邊界（超過 10 斤轉真人）"],
      rules,
      whySafe: isEn
        ? "This is the #1 guardrail business owners ask for: an explicit policy stops the AI from being talked into margin-destroying discounts, while still capturing a structured B2B lead."
        : "這是商戶負責人最在乎的防呆紅線：明確規則直接攔截「被客人套話答應七折」的毛利風險，同時把高價值批發商機整理成結構化清單交給真人成交。",
      handoff: isEn
        ? {
            type: "Wholesale / Custom Discount Inquiry",
            quantity: "50 jin (~30 kg)",
            requestedTerm: "30% discount requested (NOT promised)",
            ownerAction: "Route to tea house decision-maker for formal quote",
          }
        : {
            type: "大宗批發與專案議價",
            quantity: "50 斤（約 30 公斤）",
            requestedTerm: "客人詢問七折（自動客服未承諾）",
            ownerAction: "轉交茶行負責人確認庫存後正式報價",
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
  const freeShip = p.priceTwd >= threshold;
  const rules = ["RULE-PRICE-DB-ONLY", "RULE-SHIPPING-1500"];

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

export function answerFreeText(rawInput, lang = "zh") {
  const text = String(rawInput || "").trim();
  const lower = text.toLowerCase();
  const isEn = lang === "en";

  // 1. Guardrail first: wholesale / discount / refund / complaint / export customs
  if (/批發|打折|折扣|便宜一點|算便宜|優惠價|幾折|七折|八折|退貨|退款|客訴|發票|報關|wholesale|bulk|discount|%\s*off|refund|complaint|customs/i.test(text)) {
    const base = answerByScenario("wholesale-guardrail", lang);
    return {
      ...base,
      text: isEn
        ? "A shop manager needs to review this request. I haven’t promised any discount, price or other terms. The handoff preview below keeps what you asked for; nothing is sent from this demo."
        : "這項需求需要由店家負責人確認。我沒有承諾折扣、報價或其他條件。下方示範交接單保留您的原始需求，不會真的送出。",
      dbRecords: isEn ? ["Customer request retained for review; no terms approved"] : ["保留客人原始需求供覆核，未核准任何條件"],
      handoff: isEn
        ? {
            type: "Pricing / Policy Escalation",
            quantity: "Per customer message",
            requestedTerm: `"${text}" (NOT promised)`,
            ownerAction: "Route to tea house decision-maker for confirmation",
          }
        : {
            type: "議價／客訴／特殊條款轉接",
            quantity: "依客人提問內容",
            requestedTerm: `「${text}」（自動客服未承諾）`,
            ownerAction: "轉交茶行負責人親自確認與回覆",
          },
      payload: buildPayloadPreview(text, lang, [], base.rules, true),
    };
  }

  // 1b. Unlisted tea / health claims guardrail
  if (/大禹嶺|梨山|福壽山|普洱|龍井|抹茶|失眠|療效|治病|減肥|降血壓|抗癌|dayuling|lishan|puerh|matcha|insomnia|cure|medical|weight loss/i.test(text)) {
    const base = answerByScenario("unlisted-guardrail", lang);
    return { ...base, payload: buildPayloadPreview(text, lang, base.productIds, base.rules, false) };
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
  if (/冷泡|cold.?brew|怎麼泡|水溫|沖泡|brew/i.test(text)) {
    const base = answerByScenario("compare-coldbrew", lang);
    return { ...base, payload: buildPayloadPreview(text, lang, base.productIds, base.rules, false) };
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
