// Commercial Pack Studio data & generator engine.
// Pure deterministic transforms across 3 export products x 3 buyer channels.
// Outputs the exact schema consumed by both the web A4 print view and Phase 2 local CLI (PPTX / PDF / Video).

export const PRODUCTS = Object.freeze([
  {
    id: 'backpack',
    code: 'PACK-15L',
    image: '/prototype/trade-radar/backpack-1200.webp',
    imageAlt: ['Structured minimalist commuter laptop backpack in warm studio light', '暖調光影下結構俐落的商務通勤筆電背包'],
    // Cut out of the same photo. Only parts a visitor can see in the picture are pointed at; `at` is the spot in the 1200 px square.
    // The left pocket and the unbranded steel flask are painted in (Paul 2026-12-24): the photo only shows the right side.
    cutout: 'backpack-cutout',
    cutoutAlt: ['Orange backpack with navy trim, a steel flask in the left side pocket and a folding umbrella in the right', '橘色背包配深藍滾邊，左側袋放不鏽鋼保溫瓶，右側袋放折傘'],
    callouts: [
      { id: 'patch', side: 'left', at: [388, 372], label: ['Brand patch', '品牌標'], text: ['Yours, woven or debossed', '可換成你的織標或壓印'] },
      { id: 'cloth', side: 'left', at: [262, 880], label: ['Fabric', '布面'], text: ['Water-repellent 900D weave', '防潑水 900D 耐磨織布'] },
      { id: 'pocket', side: 'right', at: [905, 800], label: ['Two side pockets', '雙側袋'], text: ['Umbrella on one side, flask on the other', '一邊折傘，一邊保溫瓶'] }
    ],
    // A finished deck, built by scripts/build-backpack-deck.py. Titles and notes repeat what is on its slides.
    deck: [
      { rhythm: ['Cover', '封面'], title: ['One bag for the whole working day', '一只背包，陪客人走完一整天'], note: ['Open on the picture. Say the product name once, then move on.', '先讓畫面說話，品名講一次就往下。'] },
      { rhythm: ['Stance', '立場'], title: ['Hands first. Specifications second.', '客人會先伸手，才會看規格。'], note: ['One line. Pause. Then go to the bag itself.', '只念這一句，停一下，再翻到背包本身。'] },
      { rhythm: ['Outside', '外觀'], title: ['Everything sits within reach', '東西都放在順手的地方'], note: ['Point at the parts in this order: patch, left pocket, fabric, right pocket.', '照這個順序指：品牌標、左側袋、布面、右側袋。'] },
      { rhythm: ['Inside', '內裝'], title: ['The laptop hangs clear of the floor', '筆電懸空放，不碰到包底'], note: ['The sleeve is stitched above the floor of the bag. Show it on the real sample.', '夾層車縫的位置高於包底，用實際樣品指給對方看。'] },
      { rhythm: ['Travel', '出差'], title: ['At the airport, it rides on your case', '到了機場，直接套上行李箱'], note: ['Only for buyers whose customers travel. Skip it otherwise.', '客人常出差才講這頁，不然跳過。'] },
      { rhythm: ['Your mark', '品牌標'], title: ['Put your mark on it', '標，換成你的'], note: ['Ask what their logo looks like. Fine lines suit a woven label; a simple shape suits debossing.', '問對方的標長什麼樣子：細線條適合織標，簡單圖形適合壓印。'] },
      { rhythm: ['Terms', '條件'], title: ['From 100 units, 21 days ex-factory', '100 件起，21 天出廠'], note: ['These are indicative demo terms. Day 0 starts when the swatch is approved and the deposit arrives.', '這些是示範條件。色樣確認、定金到位那天，才算第 0 天。'] },
      { rhythm: ['Next step', '下一步'], title: ['3 items to confirm before a quote', '報價前，還有 3 項要確認'], note: ['Do not quote until the three items are settled. End on the question and wait for the answer.', '三項沒談清楚之前不報價。停在最後那個問題，等對方回答。'] }
    ],
    name: ['Structured Corporate Laptop Backpack', '商務訂製筆電背包'],
    market: ['Singapore & Gulf Corporate', '新加坡與中東企業採購'],
    moq: ['100 units (existing pattern)', '100 件（現成版型）'],
    leadTime: ['21 days ex-factory', '21 天出廠'],
    incoterm: ['EXW / FOB Shenzhen', 'EXW／FOB 深圳'],
    specSummary: [
      'Water-repellent 900D ballistic weave; suspended 16" laptop sleeve; luggage pass-through; subtle woven or debossed branding.',
      '防潑水 900D 耐磨織布；懸浮防震 16 吋筆電夾層；行李箱拉桿帶；支援低調織標或壓印標誌。'
    ],
    certNeeds: [
      'Supplier to provide: REACH material report and 10 kg strap-load test; BSCI audit if the channel requires one.',
      '須由供應商提供：REACH 材質報告與 10 公斤背帶負重測試；通路要求驗廠時另附 BSCI 報告。'
    ],
    tactileProof: [
      'Clean architectural silhouette that holds its shape empty and elevates corporate onboarding kits.',
      '空包依然挺括不塌陷，讓企業迎新與高階禮贈品呈現精品配件而非消耗贈品感。'
    ]
  },
  {
    id: 'wallcovering',
    code: 'WALL-106',
    image: '/prototype/trade-radar/wallpaper-1200.webp',
    imageAlt: ['Textured commercial vinyl wallcovering roll in warm architectural light', '暖光下展開的壓紋膠面工程壁布卷'],
    name: ['Textured Contract Wallcovering', '壓紋膠面工程壁布'],
    market: ['UAE & Southeast Asia', '阿聯與東南亞'],
    moq: ['100 rolls / colour', '100 卷／色'],
    leadTime: ['28 days ex-factory', '28 天出廠'],
    incoterm: ['FOB Keelung', 'FOB 基隆'],
    specSummary: [
      '106 cm contract vinyl & 53 cm residential rolls; fabric-backed embossing; washable Type II surface.',
      '提供 106 cm 工程寬幅與 53 cm 住宅寬幅；布底壓紋結構、Type II 耐擦洗膠面。'
    ],
    // What the spec sheet, slide 05 and the JSON say: this is a demo product, so no report exists yet and none may read as confirmed.
    certNeeds: [
      'Supplier to provide: ASTM E84 Class A or EN 13501-1 B-s1,d0 flame-spread test report.',
      '須由供應商提供：ASTM E84 Class A 或 EN 13501-1 B-s1,d0 防火測試報告。'
    ],
    tactileProof: [
      'Deep embossed botanical & woven reliefs that absorb corridor glare and survive luggage scuffs.',
      '立體壓紋在暖光走廊能柔化反光，並承受高頻率行李碰撞與清潔擦拭。'
    ]
  },
  {
    id: 'curtain',
    code: 'CURT-BLK',
    image: '/prototype/trade-radar/curtain-1200.webp?v=4',
    imageAlt: ['Mist-blue curtains meet the parquet floor as morning light filters through ivory sheers in a Berlin apartment', '柏林公寓的霧藍灰厚窗簾垂至木地板，晨光穿過旁邊的米白紗簾'],
    name: ['Blackout Linen Ready-Made Curtains', '機能遮光成品窗簾'],
    market: ['Germany & Western Europe', '德國與西歐'],
    moq: ['300 pairs / colourway', '300 對／色'],
    leadTime: ['35 days ex-factory', '35 天出廠'],
    incoterm: ['FOB Shanghai / Ningbo', 'FOB 上海／寧波'],
    specSummary: [
      'Triple-weave linen-look blackout (85–95% light block); 280 cm wide fabric; concealed eyelet or wave header.',
      '三層織造亞麻感遮光布（85–95% 遮光）；280 cm 寬幅布料；支援打孔與蛇形簾頭。'
    ],
    certNeeds: [
      'Supplier to provide: OEKO-TEX Standard 100 certificate and ISO wash-shrinkage report.',
      '須由供應商提供：OEKO-TEX Standard 100 證書與 ISO 水洗縮率報告。'
    ],
    tactileProof: [
      'Natural dry-hand linen drape without the stiff plastic backing common in low-cost blackout curtains.',
      '保有天然亞麻垂墜與乾爽手感，去除低價塗層遮光簾常見的塑膠硬挺感。'
    ]
  }
]);

export const CHANNELS = Object.freeze([
  {
    id: 'showroom',
    name: ['Brand Retail & Showroom', '品牌專賣與展間'],
    buyerRole: ['Range & Merchandising Director', '品牌選品與陳列總監'],
    coreAngle: [
      'Lead with space atmosphere, tactile curation, and display storytelling—not factory FOB sheets.',
      '以空間氛圍、觸感策展與門市陳列說服力開場，而非直接丟出工廠比價表。'
    ],
    thesis: [
      'Showroom buyers pay for the confidence their own end-clients feel the moment they touch the sample.',
      '展間買家願意付高價，買的是終端客人摸到樣品那一秒的信任感與成交把握。'
    ],
    metricFocus: [
      'Display conversion, swatch-book presentation, cohesive palette breadth, and reliable reorder lead times.',
      '展間轉換率、樣本冊質感、色系完整度，以及暢銷款穩定補貨交期。'
    ],
    firstAsk: [
      'Which colours or textures move fastest in your showrooms, and who approves adding a new collection?',
      '你們展間最常被點選的質地與色系是什麼？新系列引進由哪個窗口核定？'
    ]
  },
  {
    id: 'distributor',
    name: ['Regional Distributor & Importer', '區域批發與進口商'],
    buyerRole: ['Head of Purchasing / Sourcing Manager', '採購主管／進口部經理'],
    coreAngle: [
      'Lead with sell-through structure, pack/MOQ discipline, replenishment cadence, and protected margin.',
      '以動銷結構、單色起訂彈性、補貨節奏與利潤空間切入，證明你是好配合的長期供應夥伴。'
    ],
    thesis: [
      'Distributors do not want the cheapest quote; they want stock that turns cleanly without tying up working capital.',
      '區域進口商要的不是最低單價，而是能穩定週轉、不壓死庫存與現金流的可靠產品線。'
    ],
    metricFocus: [
      'Per-SKU MOQ, landed-cost predictability, catalogue readiness, and consistent batch-to-batch quality.',
      '單色起訂門檻、到岸成本可控性、型錄配套完整度，以及跨批品質一致性。'
    ],
    firstAsk: [
      'What first-order MOQ per colourway fits your upcoming catalogue cycle, and who owns new-supplier onboarding?',
      '下一季型錄引進新供應商時，每色試單門檻落在哪裡？由誰負責供應商導入審核？'
    ]
  },
  {
    id: 'hospitality',
    name: ['Hospitality & Contract Fit-Out', '大型飯店與工程專案'],
    buyerRole: ['Project Procurement & Specification Lead', '專案採購與規範審批主管'],
    coreAngle: [
      'Lead with compliance documentation, phased wing delivery, dye-lot continuity, and zero-delay handover.',
      '以合規測試報告、分區分批交貨能力、同批色差管控與準時交付紀律建立工程信任。'
    ],
    thesis: [
      'Contract buyers reject unverified specs before looking at patterns; documentation and delivery control win the submittal.',
      '工程買家先核對測報與交付風險才看花色；能把文件與批次控住的供應商才能進專案名單。'
    ],
    metricFocus: [
      'Mandatory test certificates, commercial width/durability specs, dye-lot reservation, and B/L payment clarity.',
      '合規測報齊備度、商用耐久規格、同染批保留機制，以及提單起算的清晰付款條款。'
    ],
    firstAsk: [
      'Which test reports and sample submittals does your project consultant require before reviewing a range?',
      '你們專案顧問在審核新系列前，最優先要求哪份測試報告與送審樣冊格式？'
    ]
  }
]);

export const GATE_ITEMS = Object.freeze([
  {
    id: 'entity',
    label: ['Verified buyer entity and channel role (not a broker or unrelated shop)', '已核對買方主體與真實通路角色（非同名空殼或跨業店家）']
  },
  {
    id: 'compliance',
    label: ['Confirmed spec width/size and required test reports before sampling', '寄樣前已核對規格尺寸與目標市場合規測報要求']
  },
  {
    id: 'approver',
    label: ['Identified the named approver and upcoming range review window', '已確認批樣核定人與下一輪選品／送審時間點']
  },
  {
    id: 'boundary',
    label: ['Agreed sample outlay cap, freight responsibility, and no unapproved price quotes', '已確認寄樣預算上限與運費歸屬，未經核准不先承諾報價或交期']
  }
]);

export function evaluatePackGate(checkedIds = [], lang = 'zh') {
  const valid = GATE_ITEMS.map(i => i.id).filter(id => checkedIds.includes(id));
  const done = valid.length;
  const total = GATE_ITEMS.length;
  const zh = lang === 'zh';
  const level = done === 0 ? 'hold' : done < total ? 'catalogue' : 'ready';
  const badge = {
    hold: zh ? '先停 · 僅供內部覆核（US$0）' : 'Hold · Internal review only ($0)',
    catalogue: zh ? '可發電子提案包 · 暫不寄實品樣（US$0）' : 'Send digital pack only · Hold physical samples ($0)',
    ready: zh ? '達標 · 可提報主管核准寄樣與正式送審' : 'Ready · Request manager approval for sample dispatch'
  }[level];
  const note = {
    hold: zh ? '四項查核尚未勾選。先完成買家主體與測報確認，不對外發出報價或樣品。' : 'No checks completed yet. Verify account basics and compliance before sending quotes or samples.',
    catalogue: zh ? '可先寄出「提案簡報 PDF ＋ 規格條件卡 ＋ 關鍵一問」建立專業印象，等其餘門檻補齊再討論寄樣。' : 'Share the digital deck PDF and spec sheet with one qualifying question ($0 outlay) while closing remaining gaps.',
    ready: zh ? '四項前置把關皆已確認，可附完整 Commercial Pack 向主管提報單件送審或試單條件。' : 'All four pre-commitment gates verified. Submit the complete Commercial Pack for manager sign-off.'
  }[level];
  return { level, done, total, badge, note, valid };
}

export function buildPack(productId, channelId, custom = {}, lang = 'zh') {
  const product = PRODUCTS.find(p => p.id === productId) ?? PRODUCTS[0];
  const channel = CHANNELS.find(c => c.id === channelId) ?? CHANNELS[0];
  const zh = lang === 'zh';
  const pick = pair => pair[zh ? 1 : 0];

  const brand = (custom.brand || '').trim() || (zh ? '示範品牌 · Atelier Meridian' : 'Sample Brand · Atelier Meridian');
  const market = (custom.market || '').trim() || pick(product.market);
  const moq = (custom.moq || '').trim() || pick(product.moq);
  const leadTime = (custom.leadTime || '').trim() || pick(product.leadTime);
  const prodName = pick(product.name);
  const chanName = pick(channel.name);

  const heroTitle = zh
    ? `${prodName}：為${chanName}打造的空間與商務提案`
    : `${prodName}: Built for ${chanName}`;

  const heroSub = pick(channel.coreAngle);

  const slides = product.deck ? product.deck.map((slide, i) => ({ no: String(i + 1).padStart(2, '0'), rhythm: pick(slide.rhythm), title: pick(slide.title), note: pick(slide.note) })) : [
    {
      no: '01',
      rhythm: zh ? '暗調空間開場' : 'Dark Cinematic Hero',
      title: heroTitle,
      note: zh ? '第一頁不放規格表與價格，用真實空間與材質光影把對話拉高到合作層級。' : 'Open with architectural atmosphere rather than FOB tables to set an executive tone.'
    },
    {
      no: '02',
      rhythm: zh ? '留白單句立論' : 'Minimal Thesis',
      title: pick(channel.thesis),
      note: zh ? '整頁只放一句話，讓對方 3 秒內點頭認同你懂他的生意痛點。' : 'One single sentence on warm ivory so the buyer recognizes their real commercial pressure immediately.'
    },
    {
      no: '03',
      rhythm: zh ? '觸感與實拍證據' : 'Tactile Proof',
      title: pick(product.tactileProof),
      note: zh ? '近拍細節＋實景比例，證明產品價值在視覺與手感本身，而非口頭形容。' : 'Macro material detail paired with real-world proportion—evidence over adjectives.'
    },
    {
      no: '04',
      rhythm: zh ? '通路專屬價值' : 'Channel Fit',
      title: zh ? `對準${chanName}最在意的四項指標` : `Aligned to what ${chanName} measures`,
      note: pick(channel.metricFocus)
    },
    {
      no: '05',
      rhythm: zh ? '合規與測報門檻' : 'Compliance Gate',
      title: zh ? '先備妥測試文件，不讓專案卡在送審' : 'Compliance documented before submittal',
      note: pick(product.certNeeds)
    },
    {
      no: '06',
      rhythm: zh ? '供貨與起訂結構' : 'Supply Readiness',
      title: zh ? `試單基準：${moq} · ${leadTime}` : `Trial baseline: ${moq} · ${leadTime}`,
      note: zh ? `基準貿易條件 ${pick(product.incoterm)}，並於下頁清楚區分已確認規格與待核條件。` : `Reference basis ${pick(product.incoterm)}; separate confirmed specs from unverified commercial terms.`
    },
    {
      no: '07',
      rhythm: zh ? '風險與未知邊界' : 'Evidence Boundary',
      title: zh ? '合作前先說清：哪些已知、哪些須雙方核實' : 'Transparent boundary: confirmed specs vs. open items',
      note: zh ? '明確標示單價、信用帳期、色差允收與檢驗標準須依實單確認，建立長期信任。' : 'Explicitly mark pricing, payment clock, and tolerance standards as pending formal verification.'
    },
    {
      no: '08',
      rhythm: zh ? '清晰下一步' : 'Decision Next Step',
      title: zh ? '低風險啟動：先看電子簡報與關鍵一問，再定樣冊寄送' : 'Low-risk start: align on one question before shipping samples',
      note: pick(channel.firstAsk)
    }
  ];

  const specRows = [
    { label: zh ? '產品品項' : 'Product line', value: `${prodName} (${product.code})`, status: 'fact' },
    { label: zh ? '目標市場與通路' : 'Market & channel', value: `${market} · ${chanName}`, status: 'fact' },
    { label: zh ? '核心結構規格' : 'Core specification', value: pick(product.specSummary), status: 'fact' },
    { label: zh ? '試單參考起訂與交期' : 'Indicative trial MOQ & lead time', value: `${moq} · ${leadTime} (${pick(product.incoterm)})`, status: 'inference' },
    { label: zh ? '測報與合規文件' : 'Test reports & compliance', value: pick(product.certNeeds), status: 'unknown' },
    { label: zh ? '正式報價、付款起算日與色差允收' : 'Firm quote, payment clock & tolerances', value: zh ? '核實買方目標量、測試版本與交付條件後，另行報價。' : 'Confirm target volume, test standard, and delivery terms before quoting.', status: 'unknown' },
    { label: zh ? '買方採購權與批樣時程' : 'Buying authority & review date', value: zh ? '首次接洽時，確認誰核准新供應商及下一季選品日期。' : 'On first contact, ask who approves new suppliers and when the next range review is.', status: 'unknown' }
  ];

  // The sheet reads in three steps: what is set, what is an estimate, what still has to be settled before a quote.
  const specGroups = [
    ['fact', zh ? '已知條件（示範設定）' : 'Known (demo settings)'],
    ['inference', zh ? '試算基準' : 'Indicative'],
    ['unknown', zh ? '待確認' : 'To confirm']
  ].map(([status, label]) => ({ status, label, rows: specRows.filter(r => r.status === status) }));

  // A first-contact checklist instead of a letter: no outreach draft before there is a real client (docs/SITE_RULES.md), the same choice as in TradeRadar.
  const firstContact = [
    { label: zh ? '找對人' : 'Reach the right person', value: zh ? `${pick(channel.buyerRole)}。先確認由誰核准新供應商。` : `${pick(channel.buyerRole)}. First find out who approves new suppliers.` },
    { label: zh ? '先問清楚' : 'Ask this first', value: pick(channel.firstAsk) },
    { label: zh ? '備好文件' : 'Have the papers ready', value: pick(product.certNeeds) },
    { label: zh ? '先不承諾' : 'Hold back promises', value: zh ? '單價、交期與測試結果；規格卡上的待確認項目談清楚後再說。' : 'Price, lead time, and test results, until the open items on the spec sheet are settled.' }
  ];

  const followUp = zh
    ? [
        '第 0 天｜確認窗口，帶著簡報與上面的問題開口；不報最低價，也不先寄樣品。',
        '第 4 天｜沒有回覆，只補一項對方在乎的測報或規格，不催下單。',
        '第 10 天｜知道誰批樣、何時選品後，才進「試單把關表」。'
      ]
    : [
        'Day 0 | Confirm the contact, then open with the deck and that question. No lowest price, no samples yet.',
        'Day 4 | No reply: add one test report or spec detail they care about. Do not push for an order.',
        'Day 10 | Once you know who approves samples and when, move to the Sample Gate.'
      ];

  const jsonExport = {
    schemaVersion: 'commercial-pack.v1',
    demo: true,
    generatedAt: new Date().toISOString().slice(0, 10),
    lang,
    brand,
    product: {
      id: product.id,
      code: product.code,
      name: prodName,
      image: product.image,
      market,
      moq,
      leadTime,
      incoterm: pick(product.incoterm),
      specSummary: pick(product.specSummary),
      certs: pick(product.certNeeds),
      tactileProof: pick(product.tactileProof)
    },
    channel: {
      id: channel.id,
      name: chanName,
      buyerRole: pick(channel.buyerRole),
      thesis: pick(channel.thesis),
      metricFocus: pick(channel.metricFocus),
      firstAsk: pick(channel.firstAsk)
    },
    deckStoryboard: slides,
    specSheet: specRows,
    outreach: {
      firstContact,
      followUpCadence: followUp
    }
  };

  return {
    product,
    channel,
    brand,
    market,
    moq,
    leadTime,
    heroTitle,
    heroSub,
    slides,
    specRows,
    specGroups,
    firstContact,
    followUp,
    jsonExport
  };
}
