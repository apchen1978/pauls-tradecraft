const COPY = {
  zh: {
    docTitle: "跨區業務中心｜從第一張訂單到帶團隊營運 · Paul’s Tradecraft",
    crumbHome: "Paul's Tradecraft",
    crumbCurrent: "跨區業務中心營運框架",
    eyebrow: "跨區業務中心營運框架",
    h1: "從第一張訂單，帶出一支在地團隊",
    lede: "只有一次出差機會，新人還沒開單，團隊又想增員。如果你負責這個市場，會先做哪個決定？選一題試試，做完選擇再看分析。",
    pills: [
      "合成案例 · 成效未驗證"
    ],
    ctaSim: "試單決策",
    ctaHome: "回到作品集首頁",
    simEyebrow: "04　試單與經營決策",
    simH2: "同一筆訂單，主管怎麼做決定？",
    simSub: "從詢價到交貨後，看看同一筆訂單的四個決定。付款條件由你先選。",
    labelRisk: "容易漏掉的事",
    labelPlay: "建議處理順序",
    labelHandover: "交給下一位同事",
    labelProof: "延伸練習",
    scenarios: [
      {
        id: "launch",
        kicker: "A · 籌設",
        tabTitle: "要不要派人常駐？",
        context: "當地經銷商帶來詢價，客戶希望有人到場一起看樣。這一單先請經銷商陪同，總部同時用 90 天觀察，這類需求有多頻繁。",
        risk: "第一筆詢價足以安排一次看樣，卻還不能證明每月都有足夠的工作量支撐固定人事與租金。",
        steps: [
          "業務把每次看樣的需求、等待時間和結果寫進同一份紀錄。沒接到的單也記下原因。",
          "若卡在總部遲遲沒核價，先改核價流程。下週由代理人試接一案，確認能否準時回覆。",
          "區域負責人把到場次數、錯失的訂單及差旅費放在一起看。比較三種安排，列出何時停下來。"
        ],
        handover: "把需求紀錄、各方案的成本和服務差距交給總部。若核准設點，先指定當地負責人和總部支援窗口，約定何時檢查回覆時間、準時到貨率與實際費用。",
        proofs: [
          { label: "用產品條件找買家", href: "/prototype/trade-radar/" },
          { label: "評估一筆生意", href: "/prototype/trade-radar/deal/" }
        ],
        brief: {
          title: "先和經銷商合作，暫緩增員",
          points: [
            "目前經銷商能陪看樣。這次報價慢，時間花在等總部核價。",
            "先安排核價代理人。若其他買家也反覆等人到場，再算派駐能多賺或省下多少錢。",
            "區域負責人每月追蹤。第 90 天交總經理決定是否試派一人，租辦公室另案評估。"
          ]
        },
        stage: "籌備期 · 收到詢價"
      },
      {
        id: "sourcing",
        kicker: "B · 採購",
        tabTitle: "要請幾家打樣？",
        context: "買方想在活動前收到 500 件印標背包。甲廠報出廠價，乙廠含驗貨和送倉。業務今天下午 5 點（台北時間）前先回覆查核進度。",
        risk: "如果直接比單價，甲廠看似便宜。若漏算印標、驗貨或運費，選廠結果可能改變。出廠日也不能直接當作到倉日。",
        steps: [
          "採購用同一份圖稿詢價，列明材質、印標位置與容許偏差、數量和到倉期限。請兩家寫明各項費用及報價有效期。",
          "採購把 500 件的成本都算到同一座倉庫。已含費用不重算，缺價就標待補。品保先查工廠能否按規格生產，再決定請誰打樣。",
          "打樣費核准後才能請工廠做樣品。等買方簽樣、工廠確認排程、物流核實運送時間，再連同付款條件送核。核准後才能下單並承諾到貨日。"
        ],
        handover: "附上兩份原始報價，列出送倉總成本、樣品版本、預計出廠日與到倉日。每個待確認項目都寫上負責人和回覆期限。",
        proofs: [
          { label: "比較供應商", href: "/prototype/supplier-scorecard/" },
          { label: "釐清報價與運費分工", href: "/prototype/trade-radar/fob-or-cif/" }
        ],
        brief: {
          title: "有條件保留兩家打樣，最多 160 美元",
          points: [
            "兩廠各收 80 美元，製作需 5 天。兩家都書面確認今天接單可在 7 天內送樣，等一家失敗再做就來不及。",
            "先查兩廠的量產檔期和送倉總成本。甲廠運費未明，不能只憑低單價當備案。",
            "今天下午 3 點前（台北時間）由採購主管核准。只請通過檢查的工廠打樣，每家 80 美元。量產和交期另核。"
          ]
        },
        stage: "看樣前 · 選廠"
      },
      {
        id: "commercial",
        kicker: "C · 接單",
        tabTitle: "能延後付款嗎？",
        context: "買方希望驗收後 30 天付款，工廠要求先付訂金。這段期間，總部還要支付另一批貨的尾款。",
        risk: "即使這筆訂單有毛利，客戶一旦延後驗收，回款也會跟著延後。到兩筆貨款都要付的那天，帳上可能沒有足夠的現金。",
        steps: [
          "業務確認由誰驗收、驗收期限和爭議處理方式。財務核對客戶信用與可用額度。",
          "按日期排出訂金、尾款、物流費與客戶回款，再試算買方延後付款時的最大資金缺口。把既有付款一起列入。",
          "若超出可用資金或授信權限，提出預收訂金、分批交付並分批收款等替代方案。條件未核准前，只回覆預計確認時間。"
        ],
        handover: "接單建議，並列原付款條件和替代方案，寫清楚各自的預估毛利、墊款高峰、核准人及最晚決定日。",
        proofs: [
          { label: "試算備貨與收款落差", href: "/prototype/before-sailing/" },
          { label: "檢查第一批訂單", href: "/prototype/trade-station/" }
        ],
        brief: {
          title: "付款和交期分開核准",
          points: [
            "工廠要訂金，買方要求驗收後 30 天付款。同期還有另一批貨要付尾款。",
            "財務按日期列出每筆收支，模擬晚驗收時最多要墊多少，並查剩餘信用額度。",
            "業務整理方案，財務核對資金。報價前由授信主管核准，未核准前只約下次回覆時間。"
          ]
        },
        stage: "接單前 · 談付款"
      },
      {
        id: "afterSales",
        kicker: "D · 客訴",
        tabTitle: "能談續單嗎？",
        context: "買方表示部分背包的印標位置有偏差，業務正在準備下一批提案。新接手的同事只看到一份寫著「已交貨」的週報。",
        risk: "已簽收、已驗收和已收款是三個不同進度。若直接沿用上次規格，第二批可能重複同樣的問題。",
        steps: [
          "前線請買方提供批號、件數與照片，協助把有疑慮的貨分開。品保對照簽樣與驗貨紀錄，查明偏差範圍和原因。",
          "可用 AI 整理去識別的往來紀錄，逐項附上原文和日期。經手人核對後，分開記錄驗收、補救安排及未收款項。",
          "主管核准補救方案後，由前線和客戶確認。可以先談下一批需求，等雙方確認改善方式，再把印標位置、首件確認與複驗要求寫進新訂單。"
        ],
        handover: "一份異常追蹤紀錄，列出責任人、回覆日、買方確認及結案依據。若仍未解決，續單提案須列明限制。",
        proofs: [
          { label: "從舊信找出未結事項", href: "/prototype/the-unanswered-email/" },
          { label: "看哪些決定要由人核准", href: "/prototype/automation-shapes/" }
        ],
        brief: {
          title: "可以談續單，先別承諾出貨",
          points: [
            "客戶已簽收，反映部分印標偏移。業務仍要逐項確認驗收和收款。",
            "品保比對簽樣、批號與照片，確認影響範圍。業務今天先約定下次回覆時間。",
            "主管依權限核准補救方案。下一批投產前，品保和買方要確認首件印標位置及複驗方式。"
          ]
        },
        stage: "交貨後 · 處理客訴"
      }
    ],
    boundaryEyebrow: "方法與適用範圍",
    boundaryP1: "這是跨區團隊的營運示範。訂單、金額、月報和時程皆為合成資料，成效未驗證。90 天是試行範例，可依採購週期和市場調整。",
    boundaryP2: "各公司可依規模調整分工與核准權限。AI 可協助整理紀錄，對客承諾、採購、授信和補償仍由獲授權的人員決定。設立據點前，另請當地專業人士確認聘僱、稅務與合約要求。",
    footerNote: "Paul's Tradecraft · 判斷在人，證據先行。",
    footerCta: "回到作品集",
    footerMethod: "延伸閱讀｜品牌行銷與市場進入策略",
    refsTitle: "參考資料與採用方式",
    refsNote: "以下指引用來檢查通路選擇、供應商評估、付款風險和履約分工。公共採購的做法僅供企業設計流程時參考。",
    ctaMarket: "選市場",
    ctaReport: "營運月報",
    marketLabel: "01　市場開發",
    marketTitle: "第一張訂單，從哪裡找？",
    marketLead: "企業客戶想訂 500 件活動背包。三地都有消息，但團隊這週只能出差一次。",
    marketMore: "換個通路，先找誰、查什麼？",
    radarLink: "用 TradeRadar 找買家",
    channels: [
      [
        "當地經銷商",
        "找品類採購，確認服務哪些企業、能否到場看樣。另找第二條客源，避免只靠一家。"
      ],
      [
        "品牌客戶",
        "和產品開發確認圖稿，再找能核准採購的人談數量和打樣費。先約定改樣次數。"
      ],
      [
        "工程專案",
        "向設計方確認規格，另向承包商確認下單人與付款節點。選材通過後仍需取得訂單。"
      ],
      [
        "零售通路",
        "找品類買手談試賣量、補貨與退貨。先確認賣不完的庫存由誰負擔。"
      ]
    ],
    planLabel: "02　籌設藍圖 · 90 天示範",
    planTitle: "先讓現有團隊跑完一次",
    phases: [
      [
        "第 1–30 天",
        "找出在地需求",
        "業務訪談買家，記下哪些事要到場。把客戶需求、通路選擇和試行預算交給總部。"
      ],
      [
        "第 31–60 天",
        "讓同事接得住",
        "經銷商陪看樣，總部支援報價。業務交出一張跟單表，請代理同事照表回覆下一次進度。"
      ],
      [
        "第 61–90 天",
        "找出延誤原因",
        "分開記錄等核價和等人到場的時間。主管把試單進度、費用與未解問題帶進檢討會。"
      ],
      [
        "第 90 天後",
        "決定下一筆投入",
        "比較維持合作、派駐一人和設點。需求未證實就限期再查，沒有後續機會就停止試行。"
      ]
    ],
    teamLabel: "03　帶人與授權",
    teamTitle: "誰能先做？誰能拍板？",
    org: [
      [
        "台北總部",
        "核預算、價格與信用額度"
      ],
      [
        "區域負責人",
        "分派案件、協調例外、每月檢討"
      ],
      [
        "當地業務與經銷商",
        "找買家、陪看樣、追蹤交貨"
      ]
    ],
    teamLead: "籌備期由總部指派區域負責人。每週請業務帶一個遇到困難的案子，說明已確認什麼、還缺什麼、下一次由誰回覆。代理人接手時，也要說得出哪些條件還不能答應。",
    rolesMore: "展開六項分工與核准權限",
    rolesHead: [
      "事項",
      "前線先做",
      "誰核准"
    ],
    roles: [
      [
        "客戶開發",
        "確認用途、決策人與下一步",
        "區域負責人排優先順序"
      ],
      [
        "供應商初選",
        "查工廠、收報價與樣品",
        "品保查規格，採購主管核定名單"
      ],
      [
        "標準報價",
        "核對有效價目表和交貨地",
        "授權業務可照表報價，超出範圍送主管"
      ],
      [
        "延後付款",
        "列出驗收日和預計收款日",
        "財務查額度，授信主管核准"
      ],
      [
        "大額採購",
        "列出送倉成本、交期和備案",
        "採購與財務複核，依金額送有權主管"
      ],
      [
        "客訴補償",
        "保留批號、照片和簽樣紀錄",
        "品保查原因，依補償額度送主管"
      ]
    ],
    roleNote: "負責人不在時，指定代理人按自己的授權處理。超過權限就向上提報，先告知客戶何時再回覆。",
    stepsLabel: "看團隊怎麼處理與交接",
    briefHeadings: [
      "已知情況",
      "還要確認",
      "誰來決定"
    ],
    briefLabel: "主管摘要",
    investmentMore: "三種投入怎麼選？",
    investment: [
      [
        "維持經銷合作",
        "固定支出少，依賴夥伴回報。看樣能安排、客訴有人接，就先沿用。"
      ],
      [
        "派駐一人",
        "反覆錯失到場機會時，先比較新增毛利與省下的差旅，能否負擔人事和駐地費。若主要卡在跟單，先補業務支援。"
      ],
      [
        "成立完整據點",
        "多個客戶有持續需求，一人已難兼顧開發與售後，才估算租金、人力和退出成本。訂單減少時也要付得起。"
      ]
    ],
    reportLabel: "05　營運月報 · 合成示範",
    reportTitle: "月會只追需要處理的事",
    reportLead: "交貨當月回顧。這筆試單已到倉，驗收和收款仍在追蹤。先改善核價速度，再檢討是否增員。",
    reportAction: "回看設點決定 ↑",
    report: [
      [
        "市場開發",
        "1 筆試單，3 條線索待確認",
        "另外 3 條線索還缺採購人或看樣日。業務週五前核實需求、下單人和時程，確認後才列為有效商機。"
      ],
      [
        "業務成果",
        "1 筆報價晚回，實際毛利待核",
        "延誤發生在總部核價。業務主管今天指定代理人，財務月底用實際成本核對毛利。"
      ],
      [
        "採購交期",
        "本月到倉 1 批，準時 1 批",
        "採購週五前核對運費帳單與原報價，若有差額，列出原因再談下一批價格。"
      ],
      [
        "品質",
        "1 件客訴未結案",
        "印標偏移的件數待查。品保明天回報受影響批次，補償超出權限就送主管。"
      ],
      [
        "財務",
        "1 筆貨款待驗收，尚未到期",
        "財務明天核對驗收紀錄、預計收款日和墊款高峰。若資金有缺口，送授信主管複核。"
      ],
      [
        "據點費用",
        "可用 60 美元，另有 120 美元待付",
        "本月預算 1,000 美元，已付 820 美元。帳面剩餘 180 美元，扣除已承諾未付的 120 美元差旅費，可再用 60 美元。區域負責人月底核對帳單。"
      ]
    ],
    market: {
      title: "三個市場，只能先選一個",
      intro: "選一個市場，再看分析。這些買家條件都是示範。",
      options: [
        {
          label: "新加坡",
          clue: "採購已約看樣",
          verdict: "優先安排這一站",
          reason: "買方確認了數量和看樣日期，現有款式也合用。出發前再確認誰能簽樣、誰能下單。若只有展示需求，就改成線上介紹。"
        },
        {
          label: "阿聯",
          clue: "詢量大，付款未定",
          verdict: "先談條件，保留差旅預算",
          reason: "數量大，但買方要求賒帳，信用資料還沒齊。請業務先談小額試單和訂金。若付款獲准、買方能定下看樣日，再比較兩案的毛利和服務成本。"
        },
        {
          label: "印尼",
          clue: "有經銷商，尚無買家",
          verdict: "先請夥伴安排引薦",
          reason: "經銷商願意介紹，還沒有具體採購案。先請對方約到使用單位和採購人。等用途、規格與時程明確，再決定要不要跑這一趟。"
        }
      ]
    },
    coach: {
      title: "新人兩個月沒接到訂單，怎麼帶？",
      intro: "你會先處理哪個問題？選一筆跟單紀錄，看看怎麼帶他走下一步。",
      options: [
        {
          label: "拜訪很多",
          clue: "需求很少",
          verdict: "一起重選客戶",
          reason: "挑最近三次拜訪，請他說明對方為何需要這項產品。一起換一批更合適的對象，週五檢查有幾位買家說得出用途和採購時間。"
        },
        {
          label: "客戶有興趣",
          clue: "沒有詢價",
          verdict: "陪他問出需求",
          reason: "下一次訪談由新人主談，主管示範怎麼追問數量、到貨日和決策人。當天一起看筆記，下週讓他獨立取得可報價的需求。"
        },
        {
          label: "詢價很多",
          clue: "沒有成交",
          verdict: "先查輸在哪一步",
          reason: "請他選兩筆沒成交的報價，向買方確認原因。下週找採購和物流一起比送倉價、規格與交期。若問題出在供貨，就由主管協調改善。"
        },
        {
          label: "案件有進展",
          clue: "紀錄接不上",
          verdict: "讓同事試接一案",
          reason: "今天一起寫清楚已承諾事項、待確認條件和下次回覆日。週五換同事照表接手，檢查能否準時回覆、避免重複承諾。"
        }
      ],
      note: "再過兩週，請新人帶同一份紀錄回來，說明做了什麼、結果如何。"
    },
    pay: {
      title: "這一單，怎麼兼顧業績和收款？",
      intro: "買方想驗收後 30 天再付，工廠要訂金才留產能。業務想留住客戶，總經理希望本季接單，財務卻還缺信用資料。你會提哪個方案？",
      options: [
        {
          label: "照原條件",
          clue: "驗收後 30 天付",
          verdict: "暫不承諾全額賒帳",
          reason: "有機會保留整筆訂單，但公司要先墊款。先確認驗收期限與爭議處理，財務試算最晚收款時的資金缺口。信用及資金都過關，再送授信主管核准。"
        },
        {
          label: "縮小首單",
          clue: "訂金加分批收款",
          verdict: "優先談這個方案",
          reason: "保留合作機會，代價是要重談數量、分批運費與到貨日。業務先問買方能否分批，採購確認工廠條件，財務重算毛利和墊款。若活動必須一次到齊，就改談整批預付訂金。"
        },
        {
          label: "暫緩接單",
          clue: "等信用資料",
          verdict: "給買方明確的回覆日",
          reason: "可以減少墊款風險，也可能錯過產能。財務今天列出缺件，業務明天回報進度。若來不及核准，就請工廠重估檔期，不能沿用原到貨日。"
        }
      ]
    },
    hire: {
      title: "多聘一名業務，划算嗎？",
      intro: "調整每月目標和成本，再選要不要聘人。只計新人帶來的額外訂單，金額為美元。",
      volume: "第 3 個月新增幾單",
      cost: "每月人事與駐地費",
      unit: "每單扣除變動成本後剩下",
      more: "第 3 個月損益",
      threshold: "打平需要",
      orders: " 單／月",
      loss: "還沒打平，先確認有多少訂單能持續。",
      even: "剛好打平。少一單就會出現缺口。",
      gain: "能負擔這筆月費。再試試少一單，並確認墊款夠不夠。",
      math: "新增訂單數 × 每單剩餘金額 − 新增月費。這裡未計一次性招募費用和收款時間。",
      reset: "重設試算",
      ask: "照這組條件，你會增員嗎？",
      votes: [
        "現在增員",
        "先等等"
      ],
      views: [
        "決定增員前，先看前兩個月的缺口。",
        "先看看每月要多接幾單，才值得重新討論。"
      ],
      open: "看前三個月的累計結果",
      model: "假設第 1 個月還在培訓，沒有新單。第 2 個月接到目標的一半，未滿一單捨去。第 3 個月達標。",
      months: [
        "第 1 個月",
        "第 2 個月",
        "第 3 個月"
      ],
      cols: [
        "月份",
        "新增單數",
        "當月損益"
      ],
      total: "三個月合計",
      warn: "累計仍有缺口。請先確認公司能否負擔這段培訓期。",
      zero: "三個月剛好打平，還要考慮招募費與回款時間。",
      plus: "這組假設下有結餘。再試少接一單，看看能否承受。"
    },
    badge: "試一試 · 合成情境",
    hireJump: "試算增員成本 ↓",
    ctaCoach: "帶團隊",
    ctaHire: "算損益",
    again: "重新選擇",
    meeting: "會議結論",
    second: "再決定一次",
    changes: {
      title: "新消息來了，這趟怎麼安排？",
      intro: "新加坡這次只有設計師出席。阿聯買方願付訂金，但金額還沒談妥。採購和財務今天都能協助確認。",
      options: [
        {
          label: "去新加坡",
          clue: "和設計師看樣",
          verdict: "先問設計師能否簽樣",
          reason: "若設計師有權定稿，這趟仍有價值。若只能看款式，改線上展示，另約採購。"
        },
        {
          label: "改去阿聯",
          clue: "跟進訂金",
          verdict: "先把意願變成可執行的條件",
          reason: "今天請業務取得書面金額和看樣日。等財務核對墊款、工廠確認交期，再比較兩案的收益與差旅費。"
        },
        {
          label: "暫不訂票",
          clue: "今天再確認",
          verdict: "保留今天的選擇權",
          reason: "下午 4 點前分別查清簽樣權和訂金。若兩邊都不能推進，先開視訊會議，請印尼夥伴繼續引薦。"
        }
      ]
    },
    coachUpdates: [
      "換過拜訪名單後，新人取得三份詢價，還沒有成交。",
      "陪訪後，新人獨立取得三份詢價，還沒有成交。",
      "兩筆失單都卡在交期，工廠還沒確認新排程。",
      "同事接手後準時回覆了客戶，卻少記了一項交期限制。"
    ],
    minutes: [
      "暫不放帳。財務明天中午前列出信用缺件和最大墊款，業務同步確認驗收期限。授信主管未核准前，先回報進度。",
      "先談小批試單。業務明天中午前確認能否分批，採購核對訂金和產能，財務重算運費與墊款。若要一次到齊，就改提整批訂金方案送核。",
      "暫緩接單。財務今天列缺件，採購今天查保留產能的期限。業務明天回覆買方，資料齊備後由授信主管再審。"
    ],
    followups: [
      {
        title: "兩週後，怎麼判斷進步？",
        options: [
          {
            label: "增加拜訪",
            clue: "多找客戶",
            verdict: "先認可他拿到了詢價",
            reason: "若三案都有具體需求，就先找出報價後卡在哪裡。若多數不符合產品條件，再調整名單和拜訪量。"
          },
          {
            label: "一起看報價",
            clue: "找出卡點",
            verdict: "先檢查一筆最有機會的案子",
            reason: "請新人問買方價格、交期或規格哪項還有疑慮。週五讓他自己提出下一步，主管協調需要其他部門處理的事。"
          },
          {
            label: "調整市場",
            clue: "換一批對象",
            verdict: "換市場前先驗證原因",
            reason: "若三份詢價都因同一項規格被拒，找產品團隊確認能否改善，再決定是否換客群。"
          }
        ]
      },
      {
        title: "兩週後，交期還是卡住了",
        options: [
          {
            label: "加強話術",
            clue: "再練一次",
            verdict: "先處理真正的限制",
            reason: "請新人練習說明能確認的條件。主管今天找工廠查排程，確認前只能約下次回覆時間。"
          },
          {
            label: "一起查產能",
            clue: "請採購加入",
            verdict: "主管負責排除障礙",
            reason: "採購明天前查替代產線和費用。新人向客戶核實最晚到貨日，週五一起比較可行方案。"
          }
        ]
      },
      {
        title: "兩週後，交接還少了什麼？",
        options: [
          {
            label: "主管接回",
            clue: "逐筆重看",
            verdict: "先把這筆風險處理好",
            reason: "今天先補上限制，查核有沒有對外誤承諾。下一筆仍讓新人交接，避免每一案都等主管。"
          },
          {
            label: "改交接表",
            clue: "請同事複述",
            verdict: "把限制寫進交接習慣",
            reason: "加上「還不能答應什麼」。今天補記交期限制，週五換一位同事接手，請他複述條件再回覆。"
          }
        ]
      }
    ]
  },
  en: {
    docTitle: "Running a Regional Sales Hub · From First Order to Local Team | Paul’s Tradecraft",
    crumbHome: "Paul's Tradecraft",
    crumbCurrent: "Global Hub Operating Playbook",
    eyebrow: "Regional sales hub playbook",
    h1: "From a first order to a local team",
    lede: "One trip left, a new rep with no orders and a request to hire. If you ran this market, what would you do? Choose a challenge and make your call before seeing the analysis.",
    pills: [
      "Illustrative case · Outcomes unverified"
    ],
    ctaSim: "Order decisions",
    ctaHome: "Back to Portfolio",
    simEyebrow: "04　Trial order and business decisions",
    simH2: "One order, four decisions",
    simSub: "Follow one order from inquiry to delivery. Choose payment terms before seeing the advice.",
    labelRisk: "What can go wrong",
    labelPlay: "How I would handle it",
    labelHandover: "What to hand over",
    labelProof: "Related exercises",
    scenarios: [
      {
        id: "launch",
        kicker: "A · Local presence",
        tabTitle: "Do we need local staff?",
        context: "A distributor brings in the inquiry. The buyer wants someone there to review samples. The distributor joins this review while HQ tracks how often this need arises over a 90-day trial.",
        risk: "One visit is easy to justify. It tells us little about the recurring workload needed to pay for staff and rent.",
        steps: [
          "Sales logs requests, wait times and outcomes for each sample review. Include the reasons for lost orders.",
          "If HQ approval delayed the quote, fix that first. Have a deputy take one case next week and check the response time.",
          "The lead reviews visits, lost opportunities and travel costs together. Compare all three options and set a stopping point."
        ],
        handover: "Give HQ a record of requests, costs and service gaps for each option. If the office is approved, name a local lead and an HQ contact. Set a date to review response times, on-time arrivals and actual costs.",
        proofs: [
          { label: "Explore buyer fit", href: "/prototype/trade-radar/" },
          { label: "Assess a deal", href: "/prototype/trade-radar/deal/" }
        ],
        brief: {
          title: "Keep the distributor for now",
          points: [
            "The partner can attend sample reviews. This quote was delayed by price approval at HQ.",
            "Assign a backup approver. If several buyers still wait for visits, estimate the extra profit and savings from hiring locally.",
            "The regional lead reviews monthly. On day 90 the GM decides on a trial posting. Office space needs separate approval."
          ]
        },
        stage: "Planning · Inquiry"
      },
      {
        id: "sourcing",
        kicker: "B · Sourcing",
        tabTitle: "Sample one or both?",
        context: "The buyer wants 500 branded backpacks before an event. A quotes at the factory gate. B includes inspection and delivery. Sales will give a progress update by 5 pm Taipei time today.",
        risk: "Printing, inspection or freight can reverse the price ranking. The buyer needs to know when the goods will reach the warehouse.",
        steps: [
          "Send both factories the same artwork. Specify fabric, logo placement and tolerance, quantity and required arrival date. Ask for itemized costs and quote expiry dates.",
          "Compare the cost of all 500 units at the same warehouse. Count each charge once and flag missing prices. Quality checks each factory’s capabilities before the team chooses whom to sample.",
          "Get sample fees approved first. Once the buyer approves the sample, the factory confirms production and logistics verifies transit time, submit the terms, including payment, for approval. Only then place the order and commit to arrival."
        ],
        handover: "Attach both quotes. List total delivered costs, sample versions, dispatch and arrival estimates. Assign an owner and due date to each open question.",
        proofs: [
          { label: "Compare suppliers", href: "/prototype/supplier-scorecard/" },
          { label: "Explore freight responsibilities", href: "/prototype/trade-radar/fob-or-cif/" }
        ],
        brief: {
          title: "Allow up to US$160 for samples, subject to checks",
          points: [
            "Each factory charges US$80 and needs five days. Both confirm in writing they can deliver samples in seven days if booked today. A second attempt would be late.",
            "Check production slots and delivered costs at both factories. A’s freight is unknown, so its lower unit price alone cannot qualify it as a backup.",
            "By 3 pm Taipei time today, the sourcing manager may approve US$80 per qualified factory. Production and delivery commitments need separate approval."
          ]
        },
        stage: "Before sampling · Suppliers"
      },
      {
        id: "commercial",
        kicker: "C · Payment",
        tabTitle: "Offer credit?",
        context: "The buyer wants to pay 30 days after acceptance. The factory wants a deposit. HQ also owes a final payment on another shipment in the same period.",
        risk: "This order may earn a gross profit. A delay in acceptance could still leave us short of cash when both supplier payments fall due.",
        steps: [
          "Sales confirms who accepts the goods, the deadline for acceptance and how disputes are handled. Finance checks the buyer’s credit and available limit.",
          "Map deposits, balances, freight and receipts by date. Include existing obligations and estimate the peak funding gap if the buyer pays late.",
          "If available cash or credit limits fall short, propose a deposit or staged deliveries with matching payments. Until approved, give the buyer a date for an update."
        ],
        handover: "Compare the requested terms and alternatives. Show gross profit, peak cash needs, the approver and the last day for a decision.",
        proofs: [
          { label: "Review cash timing", href: "/prototype/before-sailing/" },
          { label: "Check a first order", href: "/prototype/trade-station/" }
        ],
        brief: {
          title: "Approve payment and delivery separately",
          points: [
            "The factory needs a deposit. The buyer wants 30 days after acceptance. Another shipment’s balance is due in the same period.",
            "Finance maps payment dates, checks available credit and estimates peak funding needs if acceptance slips.",
            "Sales proposes terms and finance checks funding. Get credit approval before quoting. Until then, commit only to an update."
          ]
        },
        stage: "Before acceptance · Terms"
      },
      {
        id: "afterSales",
        kicker: "D · Complaint",
        tabTitle: "Discuss a repeat order?",
        context: "The buyer reports misplaced logos on some bags. Sales is preparing a repeat proposal. A new colleague sees only “delivered” in the weekly report.",
        risk: "Receipt, acceptance and payment are separate milestones. Reusing the specification without checking the complaint could repeat the defect.",
        steps: [
          "Sales collects lot numbers, quantities and photos. Quality checks the approved sample and inspection records and asks for suspect lots to be set aside while the team investigates.",
          "AI can organize redacted correspondence with source excerpts and dates. A colleague verifies each entry and records acceptance, remedies and unpaid amounts separately.",
          "An authorized manager approves the remedy and sales confirms it with the buyer. Discuss future needs now. Agree on corrective action before recording logo position, first-piece approval and reinspection in the new order."
        ],
        handover: "Track the owner, reply date, buyer confirmation and evidence of resolution. Flag any unresolved limits in the repeat proposal.",
        proofs: [
          { label: "Find open items in past emails", href: "/prototype/the-unanswered-email/" },
          { label: "Review human approvals", href: "/prototype/automation-shapes/" }
        ],
        brief: {
          title: "Discuss a repeat order, hold the delivery promise",
          points: [
            "The buyer received the bags and flagged misplaced logos. Sales must still verify acceptance and payment.",
            "Quality checks the signed sample, lot numbers and photos. Sales agrees on the next update with the buyer today.",
            "A manager approves the remedy within their authority. Quality and the buyer agree on first-piece logo placement and reinspection before the next production run."
          ]
        },
        stage: "After delivery · Complaint"
      }
    ],
    boundaryEyebrow: "Scope and references",
    boundaryP1: "The order, amounts, monthly report and timeline are illustrative. Outcomes are unverified. Adapt the 90-day trial to the market and buying cycle.",
    boundaryP2: "Adjust roles and approval limits to the business. AI can help organize records. Authorized staff decide on commitments, purchases, credit and compensation. Consult local specialists on employment, taxes and contracts before opening an office.",
    footerNote: "Paul's Tradecraft · Judgment defines the boundary. Evidence determines action.",
    footerCta: "Back to the portfolio",
    footerMethod: "Related reading · Brand and go-to-market strategy",
    refsTitle: "Sources and how they apply",
    refsNote: "These guides inform channel selection, supplier evaluation, payment risk and contract management. Public procurement guidance is included as a process reference for businesses.",
    ctaMarket: "Markets",
    ctaReport: "Monthly review",
    marketLabel: "01　Sales development",
    marketTitle: "Where could the first order come from?",
    marketLead: "A corporate buyer needs 500 backpacks for an event. Three markets are in play, but the team can make only one trip this week.",
    marketMore: "Who do we approach in each channel?",
    radarLink: "Explore buyers in TradeRadar",
    channels: [
      [
        "Local distributor",
        "Ask the category buyer which companies they serve and whether they can join sample reviews. Develop a second source of leads."
      ],
      [
        "Brand",
        "Check artwork with product development. Agree on volume, fees and revision limits with the purchasing decision-maker."
      ],
      [
        "Project",
        "Confirm specifications with the designer and purchasing authority and payment milestones with the contractor. A specification still needs an order."
      ],
      [
        "Retail",
        "Discuss trial quantities, replenishment and returns with the category buyer. Agree who carries unsold stock."
      ]
    ],
    planLabel: "02　An illustrative 90-day plan",
    planTitle: "Start with the team you have",
    phases: [
      [
        "Days 1–30",
        "Identify local needs",
        "Sales interviews buyers and records tasks that need a visit. Send HQ the requests, channel options and trial budget."
      ],
      [
        "Days 31–60",
        "Test a handover",
        "The distributor joins sample reviews. HQ supports quotes. Have a deputy use the order log to give the next update."
      ],
      [
        "Days 61–90",
        "Trace delays",
        "Separate time waiting for price approval from time waiting for visits. Bring order progress, costs and open issues to the review."
      ],
      [
        "After day 90",
        "Choose the next investment",
        "Compare the partner, one local hire and an office. Set a deadline for missing evidence. End the trial if there are no further opportunities."
      ]
    ],
    teamLabel: "03　Team and authority",
    teamTitle: "Who acts and who approves?",
    org: [
      [
        "Taipei HQ",
        "Budgets, prices and credit limits"
      ],
      [
        "Regional lead",
        "Assign cases, resolve exceptions and review results"
      ],
      [
        "Local sales and distributor",
        "Find buyers, review samples and track deliveries"
      ]
    ],
    teamLead: "HQ names a regional lead for the trial. Each week, sales brings one stalled order. What is confirmed? What is missing? Who replies next? A deputy should also know which promises remain off limits.",
    rolesMore: "See who approves six common decisions",
    rolesHead: [
      "Decision",
      "Frontline task",
      "Approval"
    ],
    roles: [
      [
        "Prospecting",
        "Confirm use, buyer and next step",
        "Regional lead sets priorities"
      ],
      [
        "Supplier shortlist",
        "Check factories, quotes and samples",
        "Quality checks specs. Sourcing manager approves the list."
      ],
      [
        "Standard quote",
        "Check current prices and delivery point",
        "Authorized sales staff can quote within limits. Escalate exceptions."
      ],
      [
        "Deferred payment",
        "List acceptance and expected payment dates",
        "Finance checks limits. Credit manager approves."
      ],
      [
        "Large purchase",
        "Compare delivered costs, timing and alternatives",
        "Sourcing and finance review. Route by spending limit."
      ],
      [
        "Compensation",
        "Keep lot numbers, photos and approved sample records",
        "Quality investigates. Route by compensation limit."
      ]
    ],
    roleNote: "Deputies act within their own authority. Escalate exceptions and tell the buyer when to expect an update.",
    stepsLabel: "Team actions and handover",
    briefHeadings: [
      "What we know",
      "What to check",
      "Who decides"
    ],
    briefLabel: "Decision brief",
    investmentMore: "Compare three levels of investment",
    investment: [
      [
        "Keep the distributor",
        "Low fixed costs, with reporting dependent on the partner. Continue if they can cover sample reviews and complaints."
      ],
      [
        "Post one person",
        "If missed visits recur, compare extra gross profit and travel savings with salary and local expenses. If follow-up is the issue, add sales support first."
      ],
      [
        "Open an office",
        "Consider rent, staffing and exit costs once several buyers need ongoing support beyond one person’s capacity. Check affordability if orders fall."
      ]
    ],
    reportLabel: "05　Monthly review · Illustrative data",
    reportTitle: "What needs attention this month?",
    reportLead: "Delivery month. The trial shipment has arrived. Acceptance and payment are pending. Fix pricing delays before reviewing staffing.",
    reportAction: "Review the staffing decision ↑",
    report: [
      [
        "Sales pipeline",
        "1 trial order, 3 unconfirmed leads",
        "Three leads lack a purchasing contact or a sample review date. Sales checks demand, ordering authority and timing by Friday before qualifying them."
      ],
      [
        "Sales results",
        "1 late quote, gross profit pending",
        "HQ approval held up the quote. The sales manager names a deputy today. Finance verifies gross profit against actual costs at month-end."
      ],
      [
        "Purchasing",
        "1 delivery, 1 on time",
        "Sourcing checks the freight invoice against the quote by Friday. Explain any variance before negotiating the next price."
      ],
      [
        "Quality",
        "1 open complaint",
        "The affected quantity is unknown. Quality reports the lots tomorrow and escalates compensation above its limit."
      ],
      [
        "Cash flow",
        "1 payment pending acceptance, not yet due",
        "Finance checks acceptance records, expected receipts and peak funding needs tomorrow. Refer any shortfall to the credit manager."
      ],
      [
        "Local costs",
        "US$60 available, US$120 committed",
        "Of the US$1,000 budget, US$820 has been paid. The US$180 balance includes US$120 in unpaid travel commitments, leaving US$60 available. The regional lead checks invoices at month-end."
      ]
    ],
    market: {
      title: "Three markets, one visit",
      intro: "Choose a market to see the analysis. All buyer details are illustrative.",
      options: [
        {
          label: "Singapore",
          clue: "Review booked",
          verdict: "Prioritize this visit",
          reason: "The buyer confirmed quantity and a date. The current design fits. Before travel, confirm who approves samples and who orders. If they only want a demonstration, offer a video call."
        },
        {
          label: "UAE",
          clue: "Large inquiry, terms open",
          verdict: "Discuss terms before spending on travel",
          reason: "The buyer wants credit and the file is incomplete. Propose a small trial with a deposit. Once terms are approved and a visit is possible, compare gross profit and service costs across both opportunities."
        },
        {
          label: "Indonesia",
          clue: "Partner, no buyer yet",
          verdict: "Ask for an introduction",
          reason: "The distributor offers contacts but has no specific order. Ask for a meeting with the user and the purchasing contact. Reconsider travel when use, specifications and timing are clear."
        }
      ]
    },
    coach: {
      title: "Two months in, no orders. How do you coach?",
      intro: "Which issue would you tackle first? Pick a sales record to guide your next coaching session.",
      options: [
        {
          label: "Many visits",
          clue: "Little need",
          verdict: "Revisit targeting together",
          reason: "Review three recent visits. Ask why each buyer needs the product. Pick better prospects together. On Friday, check how many can describe a use and buying date."
        },
        {
          label: "Buyer interest",
          clue: "No requests for quotes",
          verdict: "Join a buyer meeting",
          reason: "Let the new hire lead. Model how to ask about quantities, delivery and decision-making. Review notes that day. Next week have them gather enough detail for a quote independently."
        },
        {
          label: "Many quotes",
          clue: "No wins",
          verdict: "Find out where deals stall",
          reason: "Pick two lost quotes and ask buyers why. Next week compare delivered prices, specs and timing with sourcing and logistics. The manager coordinates any supply fixes."
        },
        {
          label: "Active deals",
          clue: "Missing records",
          verdict: "Test a handover",
          reason: "Record commitments, outstanding questions and the next reply date today. On Friday have a colleague take over. Can they reply on time without duplicating promises?"
        }
      ],
      note: "In two more weeks, ask the rep to bring the same record and show what changed."
    },
    pay: {
      title: "How can we protect both sales and cash?",
      intro: "The buyer wants 30 days after acceptance. The factory needs a deposit. Sales wants to keep the buyer, the GM wants the order this quarter and finance lacks credit records. Which terms would you propose?",
      options: [
        {
          label: "Original terms",
          clue: "30 days after acceptance",
          verdict: "Hold off on full credit",
          reason: "This may keep the full order but requires funding. Agree on acceptance deadlines and disputes. Finance models the gap under late payment. Seek credit approval once both funding and credit checks pass."
        },
        {
          label: "Smaller trial",
          clue: "Deposit and staged payments",
          verdict: "Negotiate this first",
          reason: "Keep the opportunity while renegotiating quantity, freight and timing. Sales checks whether split deliveries work. Sourcing checks factory terms. Finance recalculates margin and funding. If the event needs one delivery, seek a deposit on the full order."
        },
        {
          label: "Pause",
          clue: "Wait for credit details",
          verdict: "Set the next update",
          reason: "Less cash is at risk, but capacity might lapse. Finance lists missing documents today. Sales updates the buyer tomorrow. If approval slips, ask the factory for a new schedule before promising arrival."
        }
      ]
    },
    hire: {
      title: "Can an extra salesperson cover their cost?",
      intro: "Set the target and costs, then decide whether to hire. Count only extra orders attributable to this hire. All amounts in US dollars.",
      volume: "Extra orders in month 3",
      cost: "Monthly staff and local costs",
      unit: "Per order after variable costs",
      more: "Month 3 result",
      threshold: "Break-even volume",
      orders: " orders/month",
      loss: "Below break-even. Check how many orders can recur.",
      even: "Exactly break-even. One fewer order creates a shortfall.",
      gain: "The monthly cost is covered. Try one fewer order and check available cash.",
      math: "Extra orders × contribution per order − added monthly costs. Excludes one-time recruiting costs and payment timing.",
      reset: "Reset",
      ask: "Would you hire on these terms?",
      votes: [
        "Hire now",
        "Wait"
      ],
      views: [
        "Before hiring, check the first two months.",
        "Check how many extra orders would justify revisiting the decision."
      ],
      open: "See the first three months",
      model: "Assume training with no orders in month 1, half the target rounded down in month 2, and full target in month 3.",
      months: [
        "Month 1",
        "Month 2",
        "Month 3"
      ],
      cols: [
        "Period",
        "New orders",
        "Monthly result"
      ],
      total: "Three months combined",
      warn: "A cumulative gap remains. Check whether the business can fund training.",
      zero: "Exactly break-even over three months. Allow for recruiting costs and payment timing.",
      plus: "A surplus under these assumptions. Try one fewer order to check resilience."
    },
    badge: "Try it · Illustrative case",
    hireJump: "Check hiring costs ↓",
    ctaCoach: "Coaching",
    ctaHire: "Hiring",
    again: "Start over",
    meeting: "Meeting decision",
    second: "Make a second call",
    changes: {
      title: "New information. Where would you go now?",
      intro: "Only the designer can attend in Singapore. The UAE buyer offers a deposit but the amount is open. Sourcing and finance can check today.",
      options: [
        {
          label: "Singapore",
          clue: "Meet the designer",
          verdict: "Check approval authority",
          reason: "A visit may still help if the designer can approve the sample. Otherwise show the design online and arrange a separate buyer meeting."
        },
        {
          label: "UAE",
          clue: "Pursue the deposit",
          verdict: "Get specific terms first",
          reason: "Ask sales for a written amount and review date today. Check funding and production timing before comparing both opportunities and travel costs."
        },
        {
          label: "Hold off",
          clue: "Check today",
          verdict: "Keep the options open",
          reason: "By 4 pm confirm who signs samples and how much the deposit covers. If neither visit can move a deal forward, use video and continue introductions in Indonesia."
        }
      ]
    },
    coachUpdates: [
      "After changing prospects, the rep secured three requests for quotes but no orders.",
      "After the joint visit the rep secured three quote requests independently but no orders.",
      "Both deals were lost on timing. The factory has yet to confirm a new schedule.",
      "The deputy replied on time but missed a delivery constraint in the handover."
    ],
    minutes: [
      "Hold credit. By noon tomorrow finance lists missing records and peak funding. Sales confirms the acceptance deadline. Give progress updates only until credit approval.",
      "Propose a smaller trial. By noon tomorrow sales checks split delivery, sourcing confirms deposits and capacity, and finance recalculates freight and funding. For one delivery, submit a full-order deposit proposal for approval.",
      "Pause the order. Today finance lists missing records and sourcing checks the capacity deadline. Sales updates the buyer tomorrow. The credit manager reviews the complete file."
    ],
    followups: [
      {
        title: "Two weeks later, what counts as progress?",
        options: [
          {
            label: "More visits",
            clue: "Find new buyers",
            verdict: "Recognize the quote requests first",
            reason: "If all three have specific needs, trace the next obstacle. If most are a poor fit, adjust targeting and visit volume."
          },
          {
            label: "Review quotes",
            clue: "Look for obstacles",
            verdict: "Start with the strongest prospect",
            reason: "Have the rep ask which price, timing or specification concerns remain. On Friday ask them to propose next steps. The manager handles cross-team issues."
          },
          {
            label: "Change markets",
            clue: "Try new prospects",
            verdict: "Verify why before moving",
            reason: "If all three reject the same specification, check with the product team before switching segments."
          }
        ]
      },
      {
        title: "Two weeks later, timing is still an issue",
        options: [
          {
            label: "Practice the pitch",
            clue: "Rehearse again",
            verdict: "Check supply first",
            reason: "Practice explaining confirmed terms. The manager checks the schedule today. Promise only an update until timing is verified."
          },
          {
            label: "Check capacity",
            clue: "Bring in sourcing",
            verdict: "Remove the obstacle",
            reason: "Sourcing checks alternatives and costs by tomorrow. The rep confirms the latest arrival date with the buyer. Compare options together on Friday."
          }
        ]
      },
      {
        title: "Two weeks later, what did the handover miss?",
        options: [
          {
            label: "Take over",
            clue: "Review every case",
            verdict: "Contain this risk first",
            reason: "Record the constraint today and check for errors in promises. Let the rep handle the next handover to prevent a management bottleneck."
          },
          {
            label: "Fix the log",
            clue: "Ask for a readback",
            verdict: "Make constraints explicit",
            reason: "Add a field for promises still off limits. Correct the timing note today. On Friday ask a different colleague to repeat the conditions before replying."
          }
        ]
      }
    ]
  }
};

const REFERENCES = [
  {
    href: "https://www.trade.gov/sales-channels",
    zh: "美國商務部國際貿易署｜比較直銷與經銷通路",
    en: "U.S. International Trade Administration · Sales Channels"
  },
  {
    href: "https://asq.org/quality-resources/supplier-quality",
    zh: "美國品質學會｜如何評估供應商的品質、成本與交付能力",
    en: "American Society for Quality · Supplier Quality Management"
  },
  {
    href: "https://www.trade.gov/report/trade-finance-guide",
    zh: "美國商務部國際貿易署｜付款方式與出口商的資金風險",
    en: "U.S. International Trade Administration · Trade Finance Guide"
  },
  {
    href: "https://www.procurement.govt.nz/guides/guide-to-procurement/manage-the-contract/creating-a-contract-management-plan/",
    zh: "紐西蘭政府採購指引｜履約分工、績效追蹤與異常處理",
    en: "New Zealand Government Procurement · Creating a Contract Management Plan"
  }
];

function getInitialLang() {
  const params = new URLSearchParams(window.location.search);
  return params.get("lang") === "en" ? "en" : "zh";
}

let currentLang = getInitialLang();
// Links inside this site keep the language the visitor is reading.
const inLang = (href) => {
  if (!href.startsWith("/")) return href;
  const url = new URL(href, window.location.origin);
  if (!url.searchParams.has("lang")) url.searchParams.set("lang", currentLang);
  return url.pathname + url.search + url.hash;
};
let currentScenarioId = "launch";

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

// Keep the visitor's choices when switching languages or revisiting payment terms.
const selections = {};
const replay = {};
const defaults = { volume: 4, unit: 600, cost: 2400 };
const hiring = { ...defaults };

function exerciseHeader(t, exercise) {
  const badge = element("span", t.badge);
  badge.className = "eyebrow";
  return [badge, element("h3", exercise.title), element("p", exercise.intro)];
}

function optionGroup(label, options, selected, onSelect) {
  const choices = element("div");
  choices.className = "choices";
  choices.setAttribute("role", "group");
  choices.setAttribute("aria-label", label);
  options.forEach(({ label, clue }, index) => {
    const button = element("button");
    button.type = "button";
    button.setAttribute("aria-pressed", String(selected === index));
    button.appendChild(element("strong", label));
    if (clue) button.appendChild(element("span", clue));
    button.addEventListener("click", () => {
      for (const other of choices.children) other.setAttribute("aria-pressed", String(other === button));
      onSelect(index);
    });
    choices.appendChild(button);
  });
  return choices;
}

function showReason(host, option) {
  host.replaceChildren();
  if (!option) return;
  const answer = element("div");
  answer.className = "answer";
  answer.append(element("strong", option.verdict), element("p", option.reason));
  host.appendChild(answer);
}

function renderChoice(t, id) {
  const host = document.getElementById(id);
  const exercise = t[id];
  const feedback = element("div");
  feedback.setAttribute("role", "status");
  const follow = element("div");
  const reset = element("button", t.again);
  reset.type = "button";
  reset.className = "restart";
  const actions = optionGroup(exercise.title, exercise.options, selections[id], index => {
    if (index === selections[id]) return;
    selections[id] = index;
    delete replay[id];
    reveal();
  });

  function reveal() {
    const index = selections[id];
    reset.hidden = index === undefined;
    showReason(feedback, exercise.options[index]);
    follow.replaceChildren();
    if (id === "pay") syncPayment();
    if (index === undefined) return;
    if (id === "pay") {
      feedback.append(element("h4", t.meeting), element("p", t.minutes[index]));
      return;
    }
    // The first two coaching paths both lead to new quote requests.
    const next = id === "market" ? t.changes : t.followups[[0, 0, 1, 2][index]];
    const answer = element("div");
    answer.setAttribute("role", "status");
    function respond(choice) {
      replay[id] = choice;
      showReason(answer, next.options[choice]);
      if (exercise.note) answer.appendChild(element("p", exercise.note));
    }
    follow.className = "follow";
    follow.append(element("span", t.second), element("h4", next.title),
      element("p", id === "market" ? next.intro : t.coachUpdates[index]),
      optionGroup(next.title, next.options, replay[id], respond), answer);
    if (replay[id] !== undefined) respond(replay[id]);
  }

  reset.addEventListener("click", () => {
    delete selections[id];
    delete replay[id];
    for (const button of actions.children) button.setAttribute("aria-pressed", "false");
    reveal();
    actions.firstElementChild.focus();
  });
  host.replaceChildren(...exerciseHeader(t, exercise), actions, feedback, follow, reset);
  reveal();
}

function syncPayment() {
  const waiting = currentScenarioId === "commercial" && selections.pay === undefined;
  document.querySelector(".brief-card").hidden = waiting;
  document.getElementById("team-actions").hidden = waiting;
}

function renderHiring(t) {
  const host = document.getElementById("hire");
  const labels = t.hire;
  const fields = element("div");
  fields.className = "hire-fields";
  const output = element("div");
  output.className = "answer";
  output.setAttribute("role", "status");
  const money = n => (n < 0 ? "−" : "") + "US$" + Math.abs(n).toLocaleString("en-US");

  const voteLabel = element("h4", labels.ask);
  const formula = element("p", labels.math);
  const ramp = element("details");
  ramp.className = "fold";
  ramp.open = host.querySelector("details")?.open ?? false;
  const summary = element("summary", labels.open);
  const breakdown = element("div");
  ramp.append(summary, element("p", labels.model), breakdown);

  function updateRamp(volume, unit, cost) {
    const months = [0, Math.floor(volume / 2), volume];
    const table = element("table");
    const head = table.createTHead().insertRow();
    for (const name of labels.cols) head.appendChild(element("th", name));
    const body = table.createTBody();
    let total = 0;
    months.forEach((orders, index) => {
      const result = orders * unit - cost;
      total += result;
      const row = body.insertRow();
      row.append(element("th", labels.months[index]), element("td", orders), element("td", money(result)));
    });
    const sum = element("strong", labels.total + "　" + money(total));
    sum.className = "ramp-total";
    breakdown.replaceChildren(table, sum, element("p", total < 0 ? labels.warn : total === 0 ? labels.zero : labels.plus));
  }

  const votes = optionGroup(labels.ask, labels.votes.map(label => ({ label })), selections.hire, index => {
    selections.hire = index;
    update();
  });

  function update() {
    const waiting = selections.hire === undefined;
    output.hidden = formula.hidden = ramp.hidden = waiting;
    if (waiting) return;
    const { volume, unit, cost } = hiring;
    const net = volume * unit - cost;
    const minimum = Math.ceil(cost / unit);
    const line = element("div");
    line.className = "hire-results";
    for (const [name, value] of [[labels.more, money(net)], [labels.threshold, minimum + labels.orders]]) {
      const metric = element("div");
      metric.append(element("span", name), element("strong", value));
      line.appendChild(metric);
    }
    const equation = volume + " × " + money(unit) + " − " + money(cost) + " = " + money(net);
    updateRamp(volume, unit, cost);
    output.replaceChildren(element("strong", labels.views[selections.hire]), line, element("p", equation), element("p", net < 0 ? labels.loss : net === 0 ? labels.even : labels.gain));
  }

  const choices = { volume: Array.from({ length: 13 }, (_, i) => i), unit: [300, 500, 600, 800], cost: [1800, 2400, 3000, 3600] };
  for (const [key, values] of Object.entries(choices)) {
    const label = element("label", labels[key]);
    const select = element("select");
    select.name = key;
    for (const value of values) {
      select.add(new Option(key === "volume" ? String(value) : money(value), String(value)));
    }
    select.value = hiring[key];
    select.addEventListener("change", () => {
      hiring[key] = Number(select.value);
      update();
    });
    label.appendChild(select);
    fields.appendChild(label);
  }

  const reset = element("button", labels.reset);
  reset.type = "button";
  reset.className = "btn btn-secondary";
  reset.addEventListener("click", () => {
    Object.assign(hiring, defaults);
    delete selections.hire;
    ramp.open = false;
    for (const vote of votes.children) vote.setAttribute("aria-pressed", "false");
    for (const field of fields.querySelectorAll("select")) field.value = hiring[field.name];
    update();
  });
  update();
  host.replaceChildren(...exerciseHeader(t, labels), fields, voteLabel, votes, output, ramp, formula, reset);
}

function renderOperations(t) {
  for (const id of ["market", "coach", "pay"]) renderChoice(t, id);
  renderHiring(t);
  document.getElementById("hireJump").textContent = t.hireJump;
  for (const id of [
    "ctaMarket", "ctaCoach", "ctaHire", "ctaReport", "marketLabel", "marketTitle", "marketLead", "marketMore", "radarLink",
    "planLabel", "planTitle", "teamLabel", "teamTitle", "teamLead", "rolesMore", "roleNote",
    "stepsLabel", "investmentMore", "reportLabel", "reportTitle", "reportLead", "reportAction",
  ]) document.getElementById(id).textContent = t[id];

  document.getElementById("radarLink").href = inLang("/prototype/trade-radar/");
  for (const id of ["org", "channels", "investment"]) {
    document.getElementById(id).replaceChildren(...t[id].map(([name, description]) => {
      const row = element("div");
      row.append(element("dt", name), element("dd", description));
      return row;
    }));
  }

  document.getElementById("phases").replaceChildren(...t.phases.map(([period, title, body]) => {
    const step = element("li");
    step.append(element("span", period), element("h3", title), element("p", body));
    return step;
  }));

  document.getElementById("roles-head").replaceChildren(...t.rolesHead.map(label => element("th", label)));
  document.getElementById("roles-body").replaceChildren(...t.roles.map(([task, action, approval]) => {
    const row = element("tr");
    const heading = element("th", task);
    heading.scope = "row";
    row.append(heading, element("td", action), element("td", approval));
    return row;
  }));

  const report = document.getElementById("report");
  report.replaceChildren(...t.report.map(([name, result, followup], index) => {
    const row = element("details");
    row.open = report.children[index]?.open ?? false;
    const summary = element("summary");
    summary.append(element("strong", name), element("span", result));
    row.append(summary, element("p", followup));
    return row;
  }));
}

function renderScenarioPanel(t) {
  const s = t.scenarios.find((item) => item.id === currentScenarioId) || t.scenarios[0];
  const panel = document.getElementById("scenario-panel");
  panel.setAttribute("aria-labelledby", "tab-" + s.id);
  document.getElementById("investment-options").hidden = s.id !== "launch";
  document.getElementById("briefLabel").textContent = t.briefLabel + " · " + s.stage;
  document.getElementById("pay").hidden = s.id !== "commercial";
  document.getElementById("hireJump").hidden = s.id !== "launch";
  syncPayment();
  renderBrief(t, s.brief);
  document.getElementById("sim-context").textContent = s.context;
  document.getElementById("label-risk").textContent = t.labelRisk;
  document.getElementById("sim-risk").textContent = s.risk;
  document.getElementById("label-play").textContent = t.labelPlay;

  const stepsEl = document.getElementById("sim-steps");
  stepsEl.innerHTML = "";
  s.steps.forEach((step) => {
    const li = document.createElement("li");
    li.textContent = step;
    stepsEl.appendChild(li);
  });

  document.getElementById("label-handover").textContent = t.labelHandover;
  document.getElementById("sim-handover").textContent = s.handover;
  document.getElementById("label-proof").textContent = t.labelProof;

  const linksEl = document.getElementById("sim-proofs");
  linksEl.innerHTML = "";
  s.proofs.forEach((proof) => {
    const a = document.createElement("a");
    a.className = "proof-chip";
    a.href = inLang(proof.href);
    a.textContent = proof.label + " →";
    if (proof.external) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    linksEl.appendChild(a);
  });
}

function renderSimulator(t) {
  const tabsHost = document.getElementById("sim-tabs");
  tabsHost.innerHTML = "";
  t.scenarios.forEach((s) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sim-tab";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(s.id === currentScenarioId));
    btn.dataset.scenario = s.id;
    btn.id = "tab-" + s.id;
    btn.setAttribute("aria-controls", "scenario-panel");
    btn.tabIndex = s.id === currentScenarioId ? 0 : -1;
    btn.addEventListener("keydown", (event) => {
      const tabs = [...tabsHost.children];
      const i = tabs.indexOf(btn);
      const targets = {
        ArrowLeft: i - 1, ArrowRight: i + 1,
        Home: 0, End: tabs.length - 1,
      };
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      const next = tabs[(targets[event.key] + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });

    const kicker = document.createElement("span");
    kicker.className = "sim-tab-kicker";
    kicker.textContent = s.kicker;

    const title = document.createElement("span");
    title.className = "sim-tab-title";
    title.textContent = s.tabTitle;

    btn.append(kicker, title);
    btn.addEventListener("click", () => {
      if (s.id !== currentScenarioId) {
        document.getElementById("team-actions").open = false;
        document.getElementById("investment-options").open = false;
      }
      currentScenarioId = s.id;
      tabsHost.querySelectorAll(".sim-tab").forEach((el) => {
        el.tabIndex = el === btn ? 0 : -1;
        el.setAttribute("aria-selected", String(el.dataset.scenario === currentScenarioId));
      });
      renderScenarioPanel(COPY[currentLang]);
      const panel = document.querySelector(".sim-panel");
      if (panel) {
        panel.classList.remove("is-switching");
        void panel.offsetWidth;
        panel.classList.add("is-switching");
      }
    });
    tabsHost.appendChild(btn);
  });
  renderScenarioPanel(t);
}

function renderBrief(t, brief) {
  document.getElementById("brief-title").textContent = brief.title;
  document.getElementById("brief-grid").replaceChildren(...brief.points.map((body, index) => {
    const col = element("div");
    col.className = "brief-col";
    col.append(element("h4", t.briefHeadings[index]), element("p", body));
    return col;
  }));
}

function renderPage() {
  const t = COPY[currentLang];
  document.documentElement.lang = currentLang === "en" ? "en" : "zh-Hant";
  document.title = t.docTitle;

  document.getElementById("crumb-home").textContent = t.crumbHome;
  document.getElementById("crumb-current").textContent = t.crumbCurrent;
  document.getElementById("hero-eyebrow").textContent = t.eyebrow;
  const title = document.getElementById("hero-h1");
  title.textContent = t.h1;
  if (currentLang === "zh") {
    const [lead, team] = t.h1.split("，");
    if (team) title.replaceChildren(lead + "，", element("br"), team);
  }
  document.getElementById("hero-lede").textContent = t.lede;

  const pillsHost = document.getElementById("hero-pills");
  pillsHost.innerHTML = "";
  t.pills.forEach((label) => {
    const span = document.createElement("span");
    span.className = "pill";
    span.textContent = label;
    pillsHost.appendChild(span);
  });

  document.getElementById("cta-sim").textContent = t.ctaSim;
  document.getElementById("cta-home").textContent = t.ctaHome;
  document.getElementById("sim-tabs").setAttribute("aria-label", t.simH2);
  for (const id of ["crumb-home", "cta-home"]) document.getElementById(id).href = inLang("/");
  document.getElementById("footer-cta").href = inLang("/#selected-works");

  renderOperations(t);
  document.getElementById("sim-eyebrow").textContent = t.simEyebrow;
  document.getElementById("sim-h2").textContent = t.simH2;
  document.getElementById("sim-sub").textContent = t.simSub;
  renderSimulator(t);

  document.getElementById("boundary-eyebrow").textContent = t.boundaryEyebrow;
  document.getElementById("boundary-p1").textContent = t.boundaryP1;
  document.getElementById("boundary-p2").textContent = t.boundaryP2;
  document.getElementById("refs-title").textContent = t.refsTitle;
  document.getElementById("refs-note").textContent = t.refsNote;
  const references = document.getElementById("refs-links");
  references.replaceChildren();
  for (const ref of REFERENCES) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = ref.href;
    link.textContent = ref[currentLang];
    item.appendChild(link);
    references.appendChild(item);
  }

  document.getElementById("footer-note").textContent = t.footerNote;
  document.getElementById("footer-cta").textContent = t.footerCta;
  const methodEl = document.getElementById("footer-method");
  methodEl.textContent = t.footerMethod;
  methodEl.href = currentLang === "en" ? "/cases/brand-gtm-playbook/?lang=en" : "/cases/brand-gtm-playbook/";

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === currentLang));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("reportAction").addEventListener("click", () => {
    const launch = document.getElementById("tab-launch");
    launch.click();
    launch.focus({ preventScroll: true });
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLang = btn.dataset.lang === "en" ? "en" : "zh";
      const url = new URL(window.location.href);
      if (currentLang === "en") {
        url.searchParams.set("lang", "en");
      } else {
        url.searchParams.delete("lang");
      }
      window.history.replaceState({}, "", url.toString());
      renderPage();
    });
  });

  renderPage();
});
