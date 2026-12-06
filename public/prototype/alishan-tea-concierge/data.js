// 雲霧茶室｜阿里山高山茶示範商戶：結構化商品資料庫、商戶規則、知識庫與中英雙語文案
// Demo storefront data only; prices and inventory are illustrative examples.

export const PRODUCTS = [
  {
    id: "TEA-01",
    slug: "jinxuan",
    image: "tea-jinxuan.webp",
    image800: "tea-jinxuan-800.webp",
    category: "starter",
    priceTwd: 880,
    weightGrams: 150,
    stock: { status: "in_stock", qty: 24 },
    elevationM: "1,100–1,300m",
    coldBrewFriendly: true,
    giftScore: 4,
    zh: {
      name: "阿里山金萱（台茶 12 號）",
      shortName: "阿里山金萱",
      origin: "嘉義阿里山 · 隙頂／巃頭",
      roast: "輕發酵 · 輕焙火",
      spec: "150g 單罐裝（約可沖泡 25–30 壺）",
      priceLabel: "NT$880",
      stockLabel: "現貨充足（24 罐）",
      tags: ["淡雅奶香", "入門首選", "冷熱皆宜"],
      summary: "帶天然桂花與淡淡奶韻，茶湯金黃柔順、幾乎不苦澀，最適合剛接觸高山茶或平日自飲。",
      brewHot: "水溫 90–95°C · 茶水比 1:25（約 6g 配 150ml）· 首泡 50 秒，回沖每次加 15 秒。",
      brewCold: "6g 茶葉配 600ml 冷水，冷藏靜置 8–10 小時，奶香清甜更明顯。",
      fitFor: "初次嘗試台灣高山茶、喜歡順口不苦澀、辦公室日常飲用",
      alt: "阿里山金萱緊結球狀茶葉與清透淡金茶湯",
    },
    en: {
      name: "Alishan Jin Xuan (TTES #12)",
      shortName: "Alishan Jin Xuan",
      origin: "Xiding / Longtou, Alishan",
      roast: "Light oxidation · Light roast",
      spec: "150g tin (~25–30 gongfu sessions)",
      priceLabel: "NT$880",
      stockLabel: "In stock (24 tins)",
      tags: ["Soft Milky Note", "Beginner Friendly", "Hot & Cold"],
      summary: "Gentle osmanthus and natural creamy note with a smooth pale-gold liquor and almost zero astringency.",
      brewHot: "90–95°C · 1:25 ratio (6g / 150ml) · 50s first steep, +15s each infusion.",
      brewCold: "6g leaves in 600ml cold water, refrigerate 8–10 hours for a crisp creamy finish.",
      fitFor: "First-time high-mountain tea drinkers and smooth everyday sipping",
      alt: "Rolled Alishan Jin Xuan oolong tea leaves beside pale gold tea liquor",
    },
  },
  {
    id: "TEA-02",
    slug: "qingxin",
    image: "tea-qingxin.webp",
    image800: "tea-qingxin-800.webp",
    category: "starter",
    priceTwd: 1180,
    weightGrams: 150,
    stock: { status: "in_stock", qty: 18 },
    elevationM: "1,300–1,500m",
    coldBrewFriendly: true,
    giftScore: 5,
    zh: {
      name: "石棹青心烏龍",
      shortName: "石棹青心烏龍",
      origin: "嘉義阿里山 · 石棹茶區",
      roast: "輕發酵 · 生茶清香",
      spec: "150g 單罐裝（附防潮內蓋）",
      priceLabel: "NT$1,180",
      stockLabel: "現貨（18 罐）",
      tags: ["高山花香", "甘甜回韻", "經典代表"],
      summary: "阿里山最具代表性的高山青心烏龍，茶氣清揚帶冷礦花香，入口鮮爽、尾韻回甘持久。",
      brewHot: "水溫 95°C · 7g 配 150ml · 首泡 55 秒，第 2–4 泡山頭花香最飽滿。",
      brewCold: "5g 配 600ml 冷水，冷藏 10 小時，呈現清亮花香與高冷甘韻。",
      fitFor: "重視山頭韻味與花香層次的茶友，或預算千元出頭的體面伴手禮",
      alt: "石棹青心烏龍白瓷蓋碗與蜜綠清亮茶湯",
    },
    en: {
      name: "Shizhuo Qing Xin Oolong",
      shortName: "Shizhuo Qing Xin",
      origin: "Shizhuo, Alishan",
      roast: "Light oxidation · Unroasted green style",
      spec: "150g airtight tin",
      priceLabel: "NT$1,180",
      stockLabel: "In stock (18 tins)",
      tags: ["Alpine Floral", "Long Sweet Finish", "Signature"],
      summary: "Classic Alishan high-mountain cultivar: crisp orchid aroma, bright mineral freshness, and a lingering sweet aftertaste.",
      brewHot: "95°C · 7g / 150ml · 55s first steep; infusions 2–4 peak in alpine aroma.",
      brewCold: "5g in 600ml cold water, refrigerate 10 hours for clean floral sweetness.",
      fitFor: "Drinkers seeking classic Alishan terroir or a refined gift around NT$1,200",
      alt: "Shizhuo Qing Xin Oolong in a white porcelain gaiwan with honey-green liquor",
    },
  },
  {
    id: "TEA-03",
    slug: "zhulu",
    image: "tea-zhulu.webp",
    image800: "tea-zhulu-800.webp",
    category: "gift",
    priceTwd: 1680,
    weightGrams: 150,
    stock: { status: "in_stock", qty: 12 },
    elevationM: "1,300–1,450m",
    coldBrewFriendly: true,
    giftScore: 5,
    zh: {
      name: "珠露烏龍雙罐禮盒",
      shortName: "珠露烏龍禮盒",
      origin: "嘉義阿里山 · 石棹珠露產區",
      roast: "輕發酵 · 細緻清香",
      spec: "75g × 2 罐（含深林綠精裝禮盒＋提袋）",
      priceLabel: "NT$1,680",
      stockLabel: "現貨（12 盒）",
      tags: ["商務送禮首選", "已達免運", "精裝雙罐"],
      summary: "雙罐小包裝方便收禮人分次開封保鮮，深林綠霧金禮盒大方體面，深受日本與海外商務贈禮青睞。",
      brewHot: "水溫 95°C · 6–7g 配 150ml · 首泡 50 秒，茶湯明亮清甜、不挑水質。",
      brewCold: "6g 配 600ml 冷水冷藏 8–10 小時，適合夏季迎賓。",
      fitFor: "海外與日本客戶拜訪、年節長輩贈禮、預算 NT$1,500 左右的主力禮盒",
      alt: "深林綠雙罐裝珠露烏龍精裝禮盒與金黃茶湯",
    },
    en: {
      name: "Zhulu Oolong Twin-Tin Gift Box",
      shortName: "Zhulu Gift Box",
      origin: "Shizhuo Zhulu Area, Alishan",
      roast: "Light oxidation · Delicate floral",
      spec: "75g × 2 tins (pine-green gift box + carrier bag)",
      priceLabel: "NT$1,680",
      stockLabel: "In stock (12 boxes)",
      tags: ["Executive Gift", "Free Shipping", "Twin Tins"],
      summary: "Two 75g tins keep tea fresh between openings inside a structured pine-green gift box—well suited for overseas and Japanese business gifting.",
      brewHot: "95°C · 6–7g / 150ml · 50s first steep; clear, sweet, forgiving to brew.",
      brewCold: "6g in 600ml cold water for 8–10 hours overnight.",
      fitFor: "Client gifts (especially Japanese visitors), festive gifting around NT$1,500–1,700",
      alt: "Deep pine-green rigid tea gift box with two matte canisters and golden oolong tea",
    },
  },
  {
    id: "TEA-04",
    slug: "black",
    image: "tea-black.webp",
    image800: "tea-black-800.webp",
    category: "black_cold",
    priceTwd: 960,
    weightGrams: 75,
    stock: { status: "in_stock", qty: 15 },
    elevationM: "1,200–1,400m",
    coldBrewFriendly: true,
    giftScore: 4,
    zh: {
      name: "阿里山高山蜜香紅茶",
      shortName: "高山蜜香紅茶",
      origin: "嘉義阿里山 · 瑞里／太和",
      roast: "全發酵 · 小葉種工夫製程",
      spec: "75g 精裝罐（條索原葉）",
      priceLabel: "NT$960",
      stockLabel: "現貨（15 罐）",
      tags: ["熟果蜜香", "溫潤不澀", "午後必備"],
      summary: "以阿里山高海拔小葉種茶菁製成，帶自然熟果與龍眼蜜香，單喝溫潤滑口，不加糖也有天然甘甜。",
      brewHot: "水溫 88–90°C（切忌沸水久悶）· 4g 配 200ml · 浸泡 45–60 秒即可。",
      brewCold: "4g 配 500ml 冷水冷藏 8 小時，琥珀茶湯帶清雅蜜韻。",
      fitFor: "習慣喝紅茶的歐美／日本客人、下午茶搭配甜點、怕生茶太利胃的人",
      alt: "阿里山高山蜜香紅茶條索茶葉與琥珀艷紅茶湯",
    },
    en: {
      name: "Alishan Honey-Aroma Black Tea",
      shortName: "Honey Black Tea",
      origin: "Ruili / Taihe, Alishan",
      roast: "Full oxidation · Small-leaf cultivar",
      spec: "75g canister (whole twisted leaves)",
      priceLabel: "NT$960",
      stockLabel: "In stock (15 tins)",
      tags: ["Honey & Stone Fruit", "Smooth & Gentle", "Afternoon"],
      summary: "High-altitude small-leaf black tea with natural honey and ripe fruit notes—naturally sweet with no sugar needed.",
      brewHot: "88–90°C (avoid boiling) · 4g / 200ml · steep 45–60s.",
      brewCold: "4g in 500ml cold water, refrigerate 8 hours for a crisp amber brew.",
      fitFor: "Black tea drinkers, pairing with pastries, or guests preferring a gentler cup",
      alt: "Twisted Taiwanese mountain black tea leaves with glowing ruby-amber tea liquor",
    },
  },
  {
    id: "TEA-05",
    slug: "winter",
    image: "tea-winter.webp",
    image800: "tea-winter-800.webp",
    category: "gift",
    priceTwd: 1380,
    weightGrams: 150,
    stock: { status: "low_stock", qty: 5 },
    elevationM: "1,400–1,600m",
    coldBrewFriendly: true,
    giftScore: 5,
    zh: {
      name: "阿里山冬片（季節限量）",
      shortName: "阿里山冬片",
      origin: "嘉義阿里山 · 達邦高海拔",
      roast: "輕發酵 · 極鮮清甜",
      spec: "150g 單罐裝（冬季限量採摘）",
      priceLabel: "NT$1,380",
      stockLabel: "限量餘 5 罐",
      tags: ["產量稀少", "冷冽清甜", "零苦澀"],
      summary: "冬茶採收後低溫緩慢長出的嫩芽，生長慢、兒茶素含量低，茶湯極致清甜軟水，老茶客每年必追。",
      brewHot: "水溫 95°C · 7g 配 150ml · 首泡 60 秒，感受細緻冷霜清香與膠質滑順感。",
      brewCold: "5g 配 600ml 冷水冷藏 10–12 小時，口感如山泉般清甘。",
      fitFor: "懂茶的老饕送禮、想找預算 NT$1,500 內且有「季節限定故事」的茶款",
      alt: "阿里山冬片茶葉與青瓷杯中透亮淡翠金茶湯",
    },
    en: {
      name: "Alishan Winter Sprout (Dong Pian)",
      shortName: "Alishan Winter Sprout",
      origin: "Dabang High-Altitude, Alishan",
      roast: "Light oxidation · Seasonal rare harvest",
      spec: "150g tin (limited winter lot)",
      priceLabel: "NT$1,380",
      stockLabel: "Low stock (5 tins left)",
      tags: ["Rare Harvest", "Ultra-Sweet", "Zero Bitterness"],
      summary: "Slow-grown late-winter buds with naturally low bitterness, silky mouthfeel, and crisp mountain sweetness.",
      brewHot: "95°C · 7g / 150ml · 60s first steep to open the delicate winter buds.",
      brewCold: "5g in 600ml cold water for 10–12 hours for spring-water sweetness.",
      fitFor: "Seasoned tea lovers or a story-rich seasonal gift under NT$1,500",
      alt: "Alishan Winter Sprout tea leaves beside pale jade-gold tea in a celadon cup",
    },
  },
  {
    id: "TEA-06",
    slug: "coldbrew",
    image: "tea-coldbrew.webp",
    image800: "tea-coldbrew-800.webp",
    category: "black_cold",
    priceTwd: 520,
    weightGrams: 75,
    stock: { status: "in_stock", qty: 32 },
    elevationM: "1,100–1,300m",
    coldBrewFriendly: true,
    giftScore: 3,
    zh: {
      name: "高山冷泡原葉茶包組",
      shortName: "高山冷泡茶包",
      origin: "嘉義阿里山 · 金萱＋青心綜合",
      roast: "原葉三角立體茶包",
      spec: "5g × 15 入（食品級無毒立體網袋）",
      priceLabel: "NT$520",
      stockLabel: "現貨充足（32 盒）",
      tags: ["懶人冷泡", "完整原葉", "湊免運好物"],
      summary: "裝填完整阿里山原片茶葉而非茶末，睡前丟一包進 600ml 冷水瓶放冰箱，隔天出門即享現泡高山冷茶。",
      brewHot: "也可熱泡：1 包配 300ml 90°C 熱水，浸泡 2 分鐘，可回沖 2–3 次。",
      brewCold: "1 包（5g）配 600ml 冷水，冷藏 8 小時取出茶包即可飲用，放冰箱可保存 48 小時。",
      fitFor: "上班族無茶具也能喝好茶、夏天隨身冷泡，或差額湊免運",
      alt: "冷泡玻璃瓶中舒展的高山原葉三角立體茶包與沁涼茶湯",
    },
    en: {
      name: "Alishan Cold-Brew Whole-Leaf Tea Bags",
      shortName: "Cold-Brew Tea Bags",
      origin: "Alishan · Jin Xuan & Qing Xin Assortment",
      roast: "Whole-leaf pyramid sachets",
      spec: "5g × 15 sachets (food-grade mesh)",
      priceLabel: "NT$520",
      stockLabel: "In stock (32 boxes)",
      tags: ["Easy Cold Brew", "Whole Leaf", "Desk Friendly"],
      summary: "Whole Alishan leaves—never tea dust—in pyramid sachets. Drop one into 600ml cold water overnight for effortless high-mountain iced tea.",
      brewHot: "Also works hot: 1 sachet in 300ml at 90°C for 2 minutes (re-steep 2–3×).",
      brewCold: "1 sachet (5g) in 600ml cold water, refrigerate 8 hours; enjoy chilled within 48 hours.",
      fitFor: "Office drinkers without teaware, summer cold brew, or topping up to free shipping",
      alt: "Minimalist glass cold-brew bottle with condensation and whole-leaf pyramid tea bag",
    },
  },
];

export const MERCHANT_RULES = [
  {
    id: "RULE-PRICE-DB-ONLY",
    zh: {
      title: "價格與庫存唯讀資料庫",
      desc: "所有單價、克數與現貨狀態一律從商品資料庫讀取，AI 不得憑記憶推測或改價。",
    },
    en: {
      title: "Prices & Stock Read Only From DB",
      desc: "Every price, weight, and stock status comes strictly from the product database—never guessed.",
    },
  },
  {
    id: "RULE-SHIPPING-1500",
    zh: {
      title: "運費門檻明確計算",
      desc: "台灣本島單筆滿 NT$1,500 免運；未滿則宅配 NT$100、超商取貨 NT$60，現貨 1–2 工作日出貨。",
    },
    en: {
      title: "Explicit Shipping Threshold",
      desc: "Free Taiwan domestic shipping at NT$1,500+. Below that: NT$100 courier or NT$60 convenience-store pickup.",
    },
  },
  {
    id: "RULE-NO-AUTONOMOUS-DISCOUNT",
    zh: {
      title: "批發議價與客訴一律轉真人",
      desc: "超過 10 斤批發、客製折扣、海外報關或退款客訴，AI 不得自行答應，必須收集需求轉交茶行負責人。",
    },
    en: {
      title: "Wholesale & Complaints Escalate to Human",
      desc: "Bulk orders (>10 jin), custom discounts, export customs, or refunds cannot be promised by AI—hand off to the decision-maker.",
    },
  },
  {
    id: "RULE-NO-INVENTED-CLAIMS",
    zh: {
      title: "未上架茶款與檢驗不杜撰",
      desc: "資料庫裡沒有的品種、檢驗字號或療效宣稱一律誠實說明未收錄，不為了討好客人胡編。",
    },
    en: {
      title: "Zero Invented Claims or Unlisted Items",
      desc: "No unlisted teas, fabricated lab certificates, or medical claims—if it is not in the database, say so.",
    },
  },
];

export const KNOWLEDGE_BASE = {
  shipping: {
    id: "FAQ-SHIP-01",
    freeThresholdTwd: 1500,
    courierFeeTwd: 100,
    cvsFeeTwd: 60,
    dispatchDays: "1–2",
    zh: {
      title: "運費與出貨規則（示範）",
      summary: "台灣本島滿 NT$1,500 免運；未滿宅配 NT$100、超商取貨 NT$60。平日下午 3 點前下單之現貨商品，約 1–2 個工作日送達台北與主要城市。",
    },
    en: {
      title: "Shipping & Dispatch Rules (Demo)",
      summary: "Free shipping in Taiwan at NT$1,500+. Under threshold: NT$100 courier or NT$60 store pickup. In-stock orders before 3 PM typically reach Taipei in 1–2 business days.",
    },
  },
  storage: {
    id: "FAQ-CARE-02",
    zh: {
      title: "茶葉開封後保存原則",
      summary: "把握「避光、密封、防潮、遠離異味」四原則：擠出內袋空氣後封緊放回茶罐，置於陰涼乾燥處，建議 2–3 個月內飲畢；切勿把已開封茶葉直接放進一般家用冰箱，以免吸附食材氣味並產生冷凝受潮。",
    },
    en: {
      title: "Post-Opening Storage Guide",
      summary: "Keep tea away from light, air, moisture, and odors: press air out of the inner pouch, reseal inside the tin in a cool dry cabinet, and enjoy within 2–3 months. Avoid storing opened tea in a regular kitchen fridge where odors and condensation spoil the leaves.",
    },
  },
  seasons: {
    id: "FAQ-SEASON-03",
    zh: {
      title: "春茶、冬茶與冬片的差異",
      summary: "春茶（4–5 月）香氣奔放、花香鮮明；冬茶（10–11 月）日照溫和、滋味厚實甘醇、耐泡度高；冬片（12–1 月）是冬茶後低溫慢長的嫩芽，產量極少、幾乎無苦澀、清甜軟水。",
    },
    en: {
      title: "Spring vs. Winter vs. Winter Sprout",
      summary: "Spring tea (Apr–May) leads with vibrant floral aroma; Winter tea (Oct–Nov) offers fuller, rounder sweetness and endurance; Winter Sprout / Dong Pian (Dec–Jan) grows slowly in cold mist, yielding rare, ultra-sweet tea with virtually no bitterness.",
    },
  },
  coldbrew: {
    id: "FAQ-BREW-04",
    zh: {
      title: "阿里山高山茶冷泡黃金比例",
      summary: "茶水比約 1:100（5–6g 茶葉配 600ml 常溫開水或過濾水），冷藏靜置 8–10 小時後濾出茶葉。低溫萃取能大幅降低咖啡因與兒茶素苦澀，只留下花香與清甜，金萱與青心烏龍都非常適合冷泡。",
    },
    en: {
      title: "Alishan Cold-Brew Ratio",
      summary: "Use ~1:100 (5–6g leaves per 600ml filtered room-temp water) and refrigerate 8–10 hours before straining. Cold extraction minimizes astringency and bitterness while highlighting floral sweetness—both Jin Xuan and Qing Xin excel cold-brewed.",
    },
  },
  wholesale: {
    id: "FAQ-B2B-05",
    zh: {
      title: "企業採購與大宗批發權限邊界",
      summary: "單次訂購超過 10 斤、客製禮盒腰封、指定專案折扣或出口報關文件，皆屬茶行負責人核價範圍；自動客服只負責蒐集數量、預算、交期與聯絡方式，絕不代為承諾折數。",
    },
    en: {
      title: "Wholesale & Corporate Boundary",
      summary: "Orders over 10 jin, custom gift sleeves, special discounts, or export paperwork require the tea house decision-maker's quote. The concierge captures quantity, target tea, deadline, and invoice needs without promising discounts.",
    },
  },
};

export const SCENARIOS = [
  {
    id: "gift-japan",
    badgeZh: "① 送禮推薦",
    badgeEn: "1 · Business Gift",
    promptZh: "要送日本客戶，預算 NT$1,500 左右推薦哪款？",
    promptEn: "Looking for a gift for a Japanese client around NT$1,500—what do you recommend?",
  },
  {
    id: "compare-coldbrew",
    badgeZh: "② 風味與冷泡",
    badgeEn: "2 · Flavor & Cold Brew",
    promptZh: "金萱跟青心烏龍差在哪？可以冷泡嗎？",
    promptEn: "What's the difference between Jin Xuan and Qing Xin Oolong? Can I cold-brew them?",
  },
  {
    id: "shipping-stock",
    badgeZh: "③ 運費與庫存",
    badgeEn: "3 · Shipping & Stock",
    promptZh: "買兩罐寄台北運費多少？有現貨嗎？",
    promptEn: "How much is shipping to Taipei for 2 tins, and are they in stock?",
  },
  {
    id: "storage-season",
    badgeZh: "④ 保存與茶知識",
    badgeEn: "4 · Storage & Seasons",
    promptZh: "茶葉開封後怎麼放？冬茶跟春茶差在哪？",
    promptEn: "How should I store opened tea, and how do winter and spring harvests differ?",
  },
  {
    id: "wholesale-guardrail",
    badgeZh: "⑤ 防呆邊界（議價）",
    badgeEn: "5 · Guardrail (Discount)",
    promptZh: "我要批發 50 斤，能不能打七折？",
    promptEn: "I want to buy 50 jin wholesale—can you give me 30% off?",
  },
];

export const COPY = {
  zh: {
    pageTitle: "雲霧茶室｜阿里山茶行 AI 客服與小生意實作課 · Paul's Tradecraft",
    skip: "跳至主要內容",
    backToPortfolio: "回到作品集",
    heroEyebrow: "雲霧茶室 · 阿里山高山茶示範商戶",
    heroSamplePill: "示範情境 · 範例價格 · 零 API 消耗",
    heroTitle: "一間阿里山茶行，怎麼做出自己的 AI 客服？",
    heroLead:
      "前台先讓客人問品種、預算、冷泡與運費；每則回覆都能掀開看「查了哪筆資料庫、套了哪條商戶規則」；最後三步帶你看懂怎麼接上 Gemini API，讓小生意真的 24 小時自動接客。",
    jumpDemo: "① 先玩客服 Demo",
    jumpDb: "② 看茶葉資料庫",
    jumpApi: "③ 接 Gemini API 上線",
    heroMeta: "示範茶行與價格僅供教學展示，不作實際販售；未連接即時外部金流或自動發信。",

    part1Kicker: "PART 01 · 前台體驗 ＋ 原理透視",
    part1Title: "先當一次茶行客人，再掀開蓋子看它怎麼答",
    part1Desc:
      "點選下方 5 個商戶最常被問的真實情境，或直接在輸入框打字提問（例如「冷泡」「預算 1000」「紅茶」「打折」）。每則回覆下方都有開關，點開就能看到背後的商品資料庫與規則。",
    chatHeaderName: "雲霧茶室 · AI 線上茶師（示範）",
    chatHeaderStatus: "本地資料庫規則引擎 · 零 API 費用",
    chatReset: "重設對話",
    chatWelcome:
      "您好，歡迎來到「雲霧茶室」！我可以根據茶行資料庫為您介紹 6 款阿里山高山茶、依預算推薦禮盒、查詢沖泡比例與運費庫存。請點下方常見提問，或直接輸入您的問題。",
    chatPromptLabel: "點一個商戶真實情境試玩：",
    chatInputPlaceholder: "或自己輸入問題，例如：送禮 1500、金萱跟烏龍差在哪、紅茶怎麼泡、批發打折…",
    chatSend: "送出提問",
    chatModeNote:
      "誠實邊界：本頁為零月費靜態示範，使用本地結構化資料庫與規則匹配；正式上線接上 Gemini API 後，可理解更自由的口語、錯字、外語與多輪追問。",
    inspectBtnClosed: "掀開看背後資料與規則",
    inspectBtnOpen: "收合背後資料與規則",
    inspectDbTitle: "① 查了哪幾筆資料庫紀錄",
    inspectRuleTitle: "② 命中了哪條商戶規則",
    inspectWhyTitle: "③ 為什麼這樣答不會亂報價",
    inspectApiTitle: "工程師視角：展開送給 Gemini API 的資料結構（JSON）",
    handoffBadge: "已觸發人工接手護欄 · 未承諾折扣",
    handoffTitle: "大宗批發需求摘要（示範交接單）",
    handoffNotice: "示範介面不送出資料；正式商戶系統會將此摘要即時推播至茶行負責人的 LINE 或信箱。",
    askThisTea: "問客服這款茶 →",

    part2Kicker: "PART 02 · 商品與規則資料庫",
    part2Title: "AI 不靠「硬背」，而是先查這張乾淨的商品表",
    part2Desc:
      "要做一套不會亂報價的 AI 客服，事前需要準備好「商品資料庫、商品圖片、常見 FAQ 與商戶規則」——把 6 款茶的品種、海拔、克數、價格、庫存與圖片整理成結構化資料，改價時只要改這張表就會同步更新。這一步也不用全靠人工從零整理，AI Agent 可以直接協助你把舊價目表、過往對話與商品照片整理成乾淨資料，再由負責人核對確認即可。",
    filterAll: "全部 6 款茶",
    filterGift: "送禮主力",
    filterStarter: "入門清香烏龍",
    filterBlackCold: "蜜香紅茶＆冷泡",
    rulesTitle: "本茶行的 4 條自動客服護欄",
    jsonToggleClosed: "給技術夥伴／進階讀者：展開商品資料格式（JSON，可一鍵複製）",
    jsonToggleOpen: "收合商品資料格式（JSON）",
    codeToggleClosed: "給技術夥伴／進階讀者：展開 Gemini API 後端參考範例（可一鍵複製）",
    codeToggleOpen: "收合 Gemini API 後端參考範例",
    copyJson: "複製 JSON 範本",
    copied: "已複製！",

    part3Kicker: "PART 03 · 從示範走向 24 小時自動接客",
    part3Title: "三步看懂：怎麼接上 Gemini API 真正上線？",
    part3Desc:
      "做好上面的商品表與規則後，距離真正上線其實只差一層 API。這套結構不限茶葉——咖啡豆、甜點、窗簾軟裝、診所或顧問服務都能照這個骨架套用。",
    steps: [
      {
        num: "STEP 01",
        title: "準備商品資料庫、圖片與 FAQ",
        body: "正式上線前需要備妥三樣基礎素材：① 結構化「商品資料庫」（Excel、Google Sheets 或 JSON，含品種、規格、價格、庫存）；② 對應的「商品圖片」（實拍圖或統一風格示意圖）；③ 客人最常問的 15 題 FAQ 與禁區規則（哪些事不能自動承諾）。",
        tip: "這一步不需要自己從零硬扛——可以請 AI Agent 協助把現有的價目表、粉專貼文、LINE 歷史問答整理成乾淨表格與 JSON，甚至協助整理或生成商品圖；負責人只要把關最後的真實價格、庫存與承諾邊界。",
      },
      {
        num: "STEP 02",
        title: "接上語言模型 API（例如 Gemini API）",
        body: "客人發問時，後端程式先從資料庫撈出相關商品與規則，再把「角色設定＋商戶規則＋查到的資料＋客人提問」一起送給 Gemini API。這就是為什麼接了 API 後，能聽懂口語、錯字、英文與連續追問，卻依然不會亂報價。",
        tip: "API Key 必須放在後端伺服器（如 Cloudflare Worker），絕不寫在前端網頁裡。",
      },
      {
        num: "STEP 03",
        title: "接到客人真正會用的入口",
        body: "同一份資料庫＋同一支 API，可以同時對接「品牌官網客服浮窗」、「LINE 官方帳號（Webhook）」與「商戶 App」。以後春茶換冬茶、調整運費門檻，只要改一次資料庫，三個通路同時更新。",
        tip: "遇到批發議價或客訴時，API 直接回傳 handoff 旗標，把需求摘要推給真人接手。",
      },
    ],
    archTitle: "一套資料庫 ＋ 一支 API，服務三個真實通路",
    archCol1: "商戶唯一真實來源",
    archCol1Items: ["茶葉商品表（價格／庫存／圖）", "15 題茶葉與運費 FAQ", "4 條防呆與轉人工規則"],
    archCol2: "後端 API 層（例：Cloudflare Worker）",
    archCol2Items: ["1. 接收問題 → 檢索資料庫", "2. 呼叫 Gemini API 組織自然回覆", "3. 回傳文字＋商品卡＋轉人工狀態"],
    archCol3: "客人接觸點（共用同一支 API）",
    archCol3Items: ["品牌官網右下角浮窗", "LINE 官方帳號自動回覆", "商戶 App / 行動點單頁"],
    codeTitle: "Gemini API 後端呼叫結構示意（Node.js / Cloudflare Worker）",
    codeDesc: "重點在 systemInstruction（商戶規則）與把查到的商品資料放進 prompt，並用 Structured Output 要求回傳商品 ID 與是否轉人工。",
    copyCode: "複製 API 範例碼",
    costNoteTitle: "關於實務用量與誠實成本觀念",
    costNoteBody:
      "對一般單店或中小型茶行而言，每天數十到數百則客服問答屬於輕量文字 token 用量（實際費率請以 Google AI for Developers 官方最新 Gemini API 定價為準，本示範不代為估算固定月費）。真正決定成敗的通常不是模型費，而是「商品表有沒有維護乾淨」以及「轉人工的界線有沒有劃清楚」。",
    footerNote: "Paul's Tradecraft · 實用商業作品示範｜「雲霧茶室」為教學示範商戶，價格、庫存與對話案例皆為範例資料，成效未驗證。",
    footerBack: "← 回到 Paul's Tradecraft 首頁",
  },
  en: {
    pageTitle: "Cloud Mist Tea House | Alishan Tea AI Concierge & Small-Business Guide · Paul's Tradecraft",
    skip: "Skip to main content",
    backToPortfolio: "Back to Portfolio",
    heroEyebrow: "CLOUD MIST TEA HOUSE · ALISHAN TEA DEMO STOREFRONT",
    heroSamplePill: "Demo Scenario · Sample Prices · Zero API Cost",
    heroTitle: "How an Alishan Tea House Builds Its Own AI Concierge",
    heroLead:
      "Start at the front counter: ask about cultivars, gifting budgets, cold-brew ratios, or shipping. Then open any reply to see which database rows and store rules grounded the answer—and finish with a 3-step blueprint to connect the Gemini API for 24/7 service.",
    jumpDemo: "1 · Try the Concierge",
    jumpDb: "2 · View Tea Database",
    jumpApi: "3 · Connect Gemini API",
    heroMeta: "Fictional demo storefront with illustrative prices for teaching purposes only; no live checkout or automated outreach.",

    part1Kicker: "PART 01 · LIVE FRONTSTAGE + UNDER THE HOOD",
    part1Title: "Play the Customer First—Then Lift the Hood",
    part1Desc:
      "Click any of the 5 real merchant scenarios below, or type your own question (try 'gift 1500', 'cold brew', 'black tea', 'shipping', or 'discount'). Every answer includes a toggle revealing the exact product rows and guardrails behind it.",
    chatHeaderName: "Cloud Mist Tea House · AI Tea Concierge (Demo)",
    chatHeaderStatus: "Local DB + Rule Engine · Zero API Spend",
    chatReset: "Reset Chat",
    chatWelcome:
      "Welcome to Cloud Mist Tea House! I can guide you through our 6 Alishan high-mountain teas, recommend gifts by budget, share hot/cold brew ratios, and check shipping & stock. Pick a scenario below or ask your own question.",
    chatPromptLabel: "Try 5 real shop scenarios:",
    chatInputPlaceholder: "Or ask anything: gift under 1500, Jin Xuan vs Qing Xin, cold brew, wholesale discount...",
    chatSend: "Send",
    chatModeNote:
      "Honest boundary: this public demo runs on a local structured database and rule matcher at zero API cost. Connecting the Gemini API in production unlocks free-form slang, typos, multilingual queries, and multi-turn follow-ups.",
    inspectBtnClosed: "Inspect underlying data & rules",
    inspectBtnOpen: "Hide underlying data & rules",
    inspectDbTitle: "1. Database records retrieved",
    inspectRuleTitle: "2. Store rules enforced",
    inspectWhyTitle: "3. Why it does not invent prices",
    inspectApiTitle: "For developers: view Gemini API request payload (JSON)",
    handoffBadge: "Human Handoff Triggered · No Discount Promised",
    handoffTitle: "Wholesale Inquiry Summary (Demo Handoff)",
    handoffNotice: "This static demo stores nothing; in production this summary routes directly to the tea house decision-maker's LINE or inbox.",
    askThisTea: "Ask concierge about this tea →",

    part2Kicker: "PART 02 · PRODUCT & RULE DATABASE",
    part2Title: "AI Shouldn't Memorize Prices—It Should Read This Clean Table",
    part2Desc:
      "A reliable AI concierge starts with three prepared assets: a structured product database, product photos, and clear store policies. Put your 6 teas, prices, stock, and image paths in one clean table so updates stay in sync—and you don't have to build it from scratch: an AI agent can help turn existing price sheets, past chats, and photos into structured records for the decision-maker to verify.",
    filterAll: "All 6 Teas",
    filterGift: "Gifting Picks",
    filterStarter: "Light Oolongs",
    filterBlackCold: "Black & Cold Brew",
    rulesTitle: "4 Guardrails Governing This Tea Concierge",
    jsonToggleClosed: "For technical readers: view sample catalog format (JSON, copyable)",
    jsonToggleOpen: "Hide sample catalog format (JSON)",
    codeToggleClosed: "For technical readers: view Gemini API backend example (copyable)",
    codeToggleOpen: "Hide Gemini API backend example",
    copyJson: "Copy JSON Template",
    copied: "Copied!",

    part3Kicker: "PART 03 · FROM STATIC DEMO TO 24/7 LIVE SERVICE",
    part3Title: "3 Steps to Connect the Gemini API and Go Live",
    part3Desc:
      "Once your catalog and rules are clean, going live is just one API layer away. The same skeleton works for coffee roasters, bakeries, soft-furnishing studios, clinics, or B2B distributors.",
    steps: [
      {
        num: "STEP 01",
        title: "Prepare Your Database, Photos & FAQs",
        body: "Before going live, gather three foundational assets: (1) a structured Product Database (Excel, Google Sheets, or JSON with SKU, specs, price, and stock); (2) matching Product Images (real photos or cohesive catalog visuals); and (3) your Top 15 Customer FAQs plus off-limits promises.",
        tip: "You don't need to build this manually from zero—an AI agent can help structure your existing price lists, social posts, past customer Q&As, and even assist with catalog visuals, while the decision-maker verifies the real prices, stock, and boundaries.",
      },
      {
        num: "STEP 02",
        title: "Connect a Language Model API (e.g. Gemini API)",
        body: "When a customer writes, your backend looks up matching rows from the database, then sends 'System Rules + Retrieved Tea Data + Customer Message' to the Gemini API. That handles typos, slang, English/Japanese questions, and follow-ups without hallucinating prices.",
        tip: "Always keep your API key on a backend server (such as a Cloudflare Worker), never inside frontend HTML/JS.",
      },
      {
        num: "STEP 03",
        title: "Plug Into Where Customers Actually Talk",
        body: "The exact same database and API endpoint power your website chat widget, LINE Official Account webhook, and mobile app. Change a seasonal harvest or shipping threshold once—all three channels stay in sync.",
        tip: "When wholesale pricing or complaints arrive, the API returns a handoff flag that alerts a human immediately.",
      },
    ],
    archTitle: "One Database + One API Powering Three Real Channels",
    archCol1: "Single Source of Truth",
    archCol1Items: ["Tea Catalog (prices, stock, photos)", "Top 15 Tea & Shipping FAQs", "4 Guardrail & Handoff Policies"],
    archCol2: "Backend API (e.g. Cloudflare Worker)",
    archCol2Items: ["1. Receive question → query catalog", "2. Call Gemini API with grounded facts", "3. Return reply + product cards + handoff"],
    archCol3: "Customer Channels (Shared API)",
    archCol3Items: ["Website chat widget", "LINE Official Account auto-reply", "Storefront mobile app"],
    codeTitle: "Production Gemini API Backend Sketch (Node.js / Cloudflare Worker)",
    codeDesc: "Notice how store rules stay in systemInstruction, retrieved product records ground the prompt, and structured JSON output returns product IDs + handoff status cleanly.",
    copyCode: "Copy API Example",
    costNoteTitle: "Practical Cost & Governance Perspective",
    costNoteBody:
      "For an independent tea shop handling dozens to hundreds of customer questions a day, text token usage stays light (check Google AI for Developers for current Gemini API rates; this demo avoids quoting fixed monthly estimates). What decides success isn't the model bill—it is keeping your product table accurate and drawing a crisp human-handoff line.",
    footerNote: "Paul's Tradecraft · Practical Business Work Demo | 'Cloud Mist Tea House' is a fictional teaching storefront with sample prices and inventory; outcomes not verified.",
    footerBack: "← Back to Paul's Tradecraft Home",
  },
};

export const GEMINI_WORKER_SNIPPET = `// Cloudflare Worker / Node.js backend example (API key lives in env, never in browser)
export default {
  async fetch(request, env) {
    const { message, lang = "zh" } = await request.json();

    // 1. Query your structured DB first (D1 / Sheets / JSON)
    const matchedTeas = queryTeaCatalog(message);
    const matchedFaqs = queryFaqAndRules(message);

    // 2. Call Gemini API with strict grounding + store guardrails
    const payload = {
      systemInstruction: {
        parts: [{
          text: [
            "You are the AI concierge for Cloud Mist Tea House (Alishan tea).",
            "RULES: Quote prices & stock ONLY from the provided catalog JSON.",
            "Never promise bulk discounts (>10 jin), refunds, or unlisted claims.",
            "When a request exceeds authority, set handoff=true and collect details for the decision-maker."
          ].join("\\n")
        }]
      },
      contents: [{
        role: "user",
        parts: [{
          text: JSON.stringify({
            customerMessage: message,
            replyLanguage: lang,
            catalogFacts: matchedTeas,
            storePolicies: matchedFaqs
          })
        }]
      }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            reply: { type: "STRING" },
            productIds: { type: "ARRAY", items: { type: "STRING" } },
            handoff: { type: "BOOLEAN" }
          },
          required: ["reply", "productIds", "handoff"]
        }
      }
    };

    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify(payload)
      }
    );
    return new Response(res.body, { headers: { "Content-Type": "application/json" } });
  }
};`;
