// Part III. Fixed example scenarios. These are design models, not statistics, and no claim about results is made.
// The chapters keep no state beyond the current page, and nothing is sent anywhere.
export const PART_THREE = {
  zh: {
    part: {
      kicker: "PART III · ADOPTION",
      title: "第三部・導入篇",
      intro: [
        "第三部是負責人的入口：先看整間公司怎麼一起導入，以及怎麼把用出來的經驗留下來。權限與資料的細節，在第二部。",
        "這是設計推演，不是任何一家公司的案例。它適合一般性的中小型企業；有專職 IT 與公司治理要求的大型企業，或專利、配方這類高度機密的業務，會有各自的做法。",
        "先把 AI 放進一件小事，讓大家看得見，再讓它慢慢累積。",
      ],
      scope: {
        title: "這一篇適合誰",
        alt: "示意圖：橫軸是公司規模，縱軸是資料的特殊程度。左下角的一般性中小型企業是本篇適用範圍；上方是高度機密的業務，右側是大型企業，兩者各有自己的做法。",
        x: "公司規模 →", y: "資料的特殊程度 →",
        inside: "本篇適用", insideNote: "一般性的中小型企業",
        top: "高度機密", topNote: "專利、配方：有自己的做法",
        right: "大型企業", rightNote: "有專職 IT 與治理要求",
      },
    },
    art: {
      alt: "一盞光慢慢連成一條由六個節點串起的鏈，中間有兩個人把關的記號，右邊是一圈人，底下一層層累積的是公司的記憶。",
      caption: "一個人的光，慢慢連成一群人的星圖；每一次交接，都在底下留下一層記憶。",
    },
    entry: {
      kicker: "COMPANY-LEVEL AI · 整間公司一起用",
      title: "一個人用 AI，和一整間公司一起用，差在哪裡？",
      lead: "一個人用，公司只看到成果；一起用，做法被看見、經驗被留下，有機會慢慢長成公司自己的資產。這一部講導入怎麼走、會卡在哪。",
      cta: "走進導入篇",
      run: "看一次真實的多 agent 流水線",
    },
    c20: {
      no: "20",
      title: "一個人用 AI，公司看見了什麼？",
      demo: "範例情境；設計模型，不是統計，成效未驗證。",
      opening: [
        "員工自己用 AI，報表快了、簡報漂亮了。負責人看到的是結果，看不到做法。",
        "於是 AI 變成「某個人的好工具」：做法留在他的視窗裡，換人就斷了，同事也學不到。",
        "公司級的用法，除了讓同一件事變快，還有兩件事：補上一個人做不到的能力，以及讓職能之間的交接接得起來。",
      ],
      chainTitle: "同一條交接鏈，兩種狀態",
      roles: ["採購", "商品資料", "型錄編排", "設計", "業務", "客服"],
      modeA: { label: "各做各的", note: "每個人有自己的做法，交接靠口頭和檔案，格式各不相同。" },
      modeB: { label: "串起來", note: "上游的產出格式固定，直接成為下游的輸入；關鍵的交接點由人把關。", gate: "人把關" },
      leversTitle: "公司級用法帶來三件事",
      levers: [
        { h: "變快", p: "同一個流程，花的時間比較少。" },
        { h: "補短板", p: "不擅長英文的業務，也能先有一份像樣的海外回信草稿，由人確認後再寄出。" },
        { h: "串起來", p: "採購整理好的商品資料，型錄編排的人可以直接接上，不用重新問一遍。" },
      ],
      reflect: "一個人一天能回的海外信有限；有 agent 起草、人確認，能處理的量可能增加。實際差多少，要試了才知道，這裡不預設數字。",
      bridge: "看得見，才談得上串起來。接下來看，這條路要經過哪幾關。",
    },
    c21: {
      no: "21",
      title: "導入的階段，與每一關的卡點",
      lead: "從一個人用，到整間公司一起用、還能累積下來，通常會經過幾關。點一關看看。",
      demo: "範例情境；設計模型，不是統計，成效未驗證。",
      startTitle: "怎麼開始：先走一個小迴圈",
      start: "不必一次導入整間公司。先挑一件又痛又重複的事，走完一輪五步，再決定下一件。",
      startLink: "看企業導入五步",
      stageLegend: "選一個階段",
      stageLabels: { state: "做法", sees: "公司看得到", snag: "常見的卡點" },
      stages: [
        { n: "0", name: "各用各的", state: "員工自己用，或公司補貼。", sees: "只看到成果變好。", snag: "做法無法複製、無法交接。" },
        { n: "1", name: "共享做法", state: "有分享會、共用的提示詞、基本規則。", sees: "知道誰在用、怎麼用。", snag: "分享變成形式，沒人維護。" },
        { n: "2", name: "部門流程", state: "一個部門把固定流程做成範本，並訂好人把關的點。", sees: "流程有步驟、有紀錄。", snag: "品質不穩，責任不清。" },
        { n: "3", name: "跨職能串連", state: "上游產出格式統一，成為下游的輸入。", sees: "職能之間不再各做各的。", snag: "格式不一致，不知道誰簽核。" },
        { n: "4", name: "累積成資產", state: "經驗寫回知識庫，做出內部小工具，甚至對客戶的服務介面。", sees: "看得到累積的上下文與成效。", snag: "人員流動、維護，以及舊資料變成錯誤的記憶。" },
      ],
      later: "更後面：自己的模型",
      laterLink: "見第 23 章",
      sandboxTitle: "沙盤：推演你的下一步",
      sandboxLead: "選你有哪些職能、現在在哪一關。結果只是推演，不會送出任何資料。",
      funcsLegend: "你的公司有哪些職能？",
      funcs: [
        { id: "purchasing", name: "採購" }, { id: "data", name: "商品資料" }, { id: "catalog", name: "型錄編排" },
        { id: "design", name: "設計" }, { id: "sales", name: "業務" }, { id: "service", name: "客服" }, { id: "admin", name: "行政財務" },
      ],
      nowLegend: "你現在在哪一關？",
      idle: "選一個現況，看推演結果。",
      resultLabels: { next: "你的下一關", handoff: "先串哪個交接點", pilot: "建議的第一個試點", gate: "人把關放哪裡", snags: "這一關常遇到" },
      sheet: {
        title: "第一個 AI 試點：一頁決策單",
        context: "示範填寫 · 製造業 Rev B 詢價 · 範例資料，成效未驗證；不是真實客戶或訂單。",
        lead: "會議先定試什麼、誰負責、怎樣算過，再決定第一筆預算與是否擴大。",
        summary: [
          ["試什麼", "從收到 Rev B 詢價，到人能判斷「報價／暫緩」。"],
          ["誰負責", "業務主責；工程、生產、財務交證據；負責人核准試點範圍、預算與日後的正式承諾。"],
          ["怎樣算過", "先記原本作業時間與漏項；再看判斷時間、缺件、越權阻擋，以及第二位同事能否獨立跑完。"],
        ],
        handoffTitle: "四個交接點",
        handoffs: [
          ["業務", "記下詢價與 Rev B 變更，彙整待決問題；不自行發正式報價。"],
          ["工程", "確認 Rev B 規格、認證要求與試樣驗收方式；結果仍待實際查證。"],
          ["生產", "回覆產能與交期是否可行，不把估算當承諾。"],
          ["財務", "核對付款條件與成本假設；買方確認帳期不等於我方接受。"],
        ],
        ai: "AI 整理 Rev A／Rev B 差異、比對缺件、留下交接紀錄；不代替工程確認、付款接受或商務拍板。",
        budgetTitle: "第一筆預算怎麼花",
        budget: [
          "先盤點公司現有 Microsoft 365、Google Workspace 或混合工具環境，不預設換平台。",
          "員工席位：只買跑完試點需要的席位。",
          "Agent 用量：另列執行用量與上限。",
          "系統串接：單獨估算；第一輪不接 ERP。",
          "三筆分開核准；不把席位月費當成全部成本，也不在這張單填易變動的價格。",
        ],
        reviewTitle: "驗收、暫停與擴大",
        review: "試前記錄原本作業時間與漏項。試後看判斷所需時間、缺件是否浮現、未授權動作是否被擋下；再請第二位同事在無導入人員盯場下跑完。業務試點主責或工程／生產／財務關卡負責人發現缺件或越權時可暫停；負責人決定修正後是否重啟、是否擴大。沒過就先修流程，不加席位、不接 ERP。",
        boundary: "第一輪只用範例資料；沒有寄信、改系統或正式報價權限。",
        rfqLink: "看 Rev B 詢價示範", dataLink: "權限與資料細節：第 18 章資料台",
        blankTitle: "可複製的空白版", blankHint: "沿用同一張單，填入自己的流程與責任人。",
        copy: "複製空白版", copied: "已複製空白版", copyFailed: "無法自動複製，請選取下方文字。",
        blank: "第一個 AI 試點：一頁決策單\n試什麼／流程起點與終點：＿＿＿＿\n誰負責與誰核准：＿＿＿＿\n業務交付：＿＿＿＿\n工程交付：＿＿＿＿\n生產交付：＿＿＿＿\n財務交付：＿＿＿＿\nAI 只整理與比對什麼：＿＿＿＿\n現有工具環境（Microsoft 365／Google Workspace／混合）：＿＿＿＿\n員工席位預算：＿＿＿＿\nAgent 用量預算與上限：＿＿＿＿\n系統串接預算：＿＿＿＿\n試前作業時間與漏項：＿＿＿＿\n合格門檻（時間／缺件／越權／接手）：＿＿＿＿\n試後判斷時間、缺件與越權阻擋：＿＿＿＿\n第二位同事獨立跑完了嗎：＿＿＿＿\n誰可暫停、誰決定重啟／擴大：＿＿＿＿\n第一輪資料與權限邊界：＿＿＿＿\n沒過時先修什麼：＿＿＿＿",
      },
      next: [
        { title: "共享做法", pilot: "挑一件大家都常做的小事（例如整理詢價），請兩三位同事各自試，再開一次十五分鐘的分享。", gate: "對外送出前，由負責人或指定的人看過。", snags: ["分享變成形式：指定一個人整理成一頁。", "大家用的方式不同：把共用的提示詞放在同一個地方。", "不知道什麼資料能放：先看第 18 章資料台。"] },
        { title: "部門流程", pilot: "選一個部門的一段固定流程，做成範本，寫下輸入、輸出與人把關的點。", gate: "範本上線前，與每次改版後，由部門負責人確認。", snags: ["品質不穩：用幾份舊案例當測試。", "責任不清：每個範本指定一位維護者。", "範本越做越多：定期回頭看哪些還有人用（第 17 章）。"] },
        { title: "跨職能串連", pilot: "挑一個交接點，把上游的輸出格式固定，讓下游直接接上。", gate: "格式變更與跨部門交接，由雙方確認。", snags: ["格式不一致：先統一一份欄位清單。", "誰簽核不清楚：在交接點指定簽核的人。", "一個環節出錯，後面都跟著錯：在交接點加一道查核。"] },
        { title: "累積成資產", pilot: "把常被問到的問題與處理經驗，寫進共享的知識庫，從一個主題開始。", gate: "寫進知識庫之前，由指定的人看過。", snags: ["舊資料變成錯誤的記憶：定期清理，標明日期與來源。", "維護沒人做：指定負責人與回看的時間。", "人員流動：流程寫成文件，至少兩人會維護。"] },
        { title: "治理與維護", pilot: "每季回看一次知識庫與範本：哪些還在用、哪些過期、哪些該交給新人。", gate: "知識庫的每次大改，由指定的人確認。", snags: ["舊資料變成錯誤的記憶：定期清理，標明日期與來源。", "維護沒人做：指定負責人與回看的時間。", "人員流動：流程寫成文件，至少兩人會維護。"] },
      ],
      handoffEarly: "現階段先不急著串：先在一個職能裡，挑一件固定的小事。",
      handoffFew: "選兩個以上相鄰的職能，才看得出交接點。",
      handoffNone: "你選的職能彼此不相鄰：先從單一職能的流程開始，或補上中間的職能。",
      handoffFirst: (a, b, tip) => `先從「${a} → ${b}」開始：${tip}`,
      pairTips: {
        "purchasing-data": "採購整理的資料格式固定，讓商品資料的人直接接上。",
        "data-catalog": "商品資料整理好的欄位，讓型錄編排直接使用。",
        "catalog-design": "編排好的組合與文案，成為設計的輸入。",
        "design-sales": "設計出的素材，業務可以直接拿去用。",
        "sales-service": "業務與客戶談過的內容，客服接得上，不用重問。",
      },
      bridge: "每一關都有人把關；累積到後面，最值錢的是公司的記憶。",
    },
    c22: {
      no: "22",
      title: "讓公司有記憶",
      demo: "範例情境；設計模型，不是統計，成效未驗證。",
      opening: [
        "新人報到，會先讀公司手冊、看前輩留下的案例。agent 也一樣：開工前先讀公司的資料，才知道你賣什麼、做什麼服務、過去踩過什麼雷。",
        "員工每次用 AI，如果把經驗寫回去，公司的上下文就一點一點累積起來。這是導入最大的價值：數位資產。",
      ],
      termsReveal: "名詞對照",
      terms: [
        ["企業知識庫", "公司把產品、流程、案例放在一處，供人與 agent 查閱。"],
        ["RAG（檢索增強生成）", "agent 回答前，先到你的資料裡查，再寫答案。"],
        ["向量資料庫", "把文件切成片段，按「意思」而不是關鍵字來找資料的存放方式。"],
        ["「企業大腦」", "常見的比喻，指的就是上面這些合起來。"],
      ],
      ladderTitle: "三個層次，由簡到難",
      ladderLabels: { fit: "適合", limit: "限制" },
      ladder: [
        { h: "共享資料夾放文件", p: "產品說明、流程、案例、常見問答，存成一般文件或 Markdown。「公用文件夾」可以是雲端硬碟，也可以是公司的 NAS。", fit: "起步，資料量小。", limit: "要有人維護，檔案多了會找不到。" },
        { h: "平台內建的共享知識庫", p: "許多 AI 服務提供團隊共享的知識庫，名稱與做法各家不同。", fit: "小團隊，想少管理一些系統。", limit: "綁在該平台；功能與限制要看你用的服務。" },
        { h: "自建檢索系統（向量資料庫）", p: "把文件切片、建索引、按意思檢索。", fit: "資料量大、要跨多個系統。", limit: "需要技術維護與成本，起步通常不需要。" },
      ],
      ladderNote: "設計建議：從第一層開始，量大了再往上。",
      wheelTitle: "數位資產的飛輪",
      wheel: ["員工使用 AI", "把經驗寫回知識庫", "agent 更懂公司", "做出內部小工具", "對客戶的服務介面", "累積更多上下文"],
      wheelLoop: "回到第一步",
      putTitle: "放什麼",
      put: ["產品與服務說明", "作業流程", "過往案例與教訓", "常見問答", "客戶處理原則", "術語表與範本"],
      keepTitle: "先不放",
      keep: ["客戶個人資料", "有保密約定的內容", "專利、配方這類真正獨特的東西"],
      governTitle: "記憶也要治理",
      govern: "一篇舊文章被當成最新消息，寫進知識庫後，就會被反覆引用。所以寫進去之前要有人看，標明日期與來源，也要有人定期清理。",
      dataTitle: "資料可以放進去嗎？記住五類、五條原則",
      dataLead: "不用先弄懂資料分級。先看你所用服務的資料條款，再照下面五類決定。",
      dataClasses: [
        ["公開", "已經對外發布的資料。可以直接用。"],
        ["內部", "還沒對外，但外洩影響不大。一般可以用。"],
        ["機密", "價格、成本、合約、客戶往來。先遮蔽或不放，按公司規則。"],
        ["個人資料", "客戶或員工的姓名、聯絡方式、薪資。先遮蔽或不放。"],
        ["帳號密碼與金鑰", "密碼、API 金鑰、登入連結、驗證碼。沒有例外：任何地方都不貼。"],
      ],
      dataPrinciples: [
        "規則依資料分類訂，不依工具訂。工具會換，分類不會。",
        "用公司帳號，不用個人帳號：離職時收得回來，有紀錄，有條款。",
        "先改寫，再分類：看剩下的細節合在一起，會不會指向特定客戶或訂單。",
        "只下禁令，員工會偷偷用；給一條核准的路，比貼公告有用。",
        "密碼與金鑰，不管放在哪裡都不行；只有「不放」是對的。",
      ],
      maskTitle: "拿掉客戶名，還認得出是哪一筆嗎？",
      mask: "「A 公司要一批規格特殊的產品，十一月送到港區新開的飯店。」特殊規格、地點和時間合在一起，同事可能認得出是哪筆訂單。如果只是請 AI 整理待確認事項，可以寫成「一位客戶詢問有特殊要求的產品，交貨時間待確認」。",
      dataLink: "想看更細的分法：第 18 章資料台",
      bridge: "有了記憶，就會有人問：萬一這些放在別人的系統裡呢？",
    },
    c23: {
      no: "23",
      title: "萬一？先想好 Plan A 和 Plan B",
      demo: "範例情境；設計模型，不是統計，成效未驗證。",
      lead: "負責人常問：「我的資料和經驗，放在別人的系統裡怎麼辦？」不用等出事才想，先把常見的情境排一排。",
      legend: "選一個情境",
      labels: { a: "Plan A：先做的預防", b: "Plan B：發生後怎麼辦", limit: "限制" },
      scenarios: [
        { id: "tool", name: "工具停用或改版", a: "知識與流程範本存在公司自己的儲存空間，用一般的文件格式；AI 服務只是讀取者。", b: "事先演練過：同一批檔案，可以交給另一個工具接手。", limit: "換工具後效果會有差，要重新校正。" },
        { id: "price", name: "價格或條款改變", a: "不綁死席位數；每季回看一次用量與費用。", b: "切換方案或工具，資料已經在自己手上。", limit: "條款會變，要有人定期看。" },
        { id: "people", name: "關鍵同事離開", a: "流程寫成文件，至少兩人會維護。", b: "由第二位維護者接手，並補上交接。", limit: "小公司最容易卡在這裡。" },
        { id: "wrong", name: "資料放錯了地方", a: "先訂一頁簡單的規則：什麼可以放、什麼先遮蔽、什麼不放。", b: "刪除、通知相關的人、補上規則。", limit: "規則要讓同事記得住，越短越好。" },
      ],
      laterTitle: "更後面：自己的模型",
      later: [
        "等上下文累積得夠豐富，有些企業會想要更專屬的做法，例如在自己的機器上跑模型，或用自己的資料訓練。",
        "這是下一個更難的題目，不是導入的起點：一開始連雲端都還沒用上，不需要先想這裡。",
        "自己訓練的專屬模型，會比直接用雲端大模型更好嗎？目前不確定，這裡不下結論。",
      ],
      closing: "先把 AI 放進一件小事，讓大家看得見，再讓它慢慢累積。",
      dataLink: "回到第 18 章資料台",
      leadLink: "看一個 AI 補短板的例子：海外客戶開發",
      orchLink: "看一次真實的多 agent 實錄：四個 AI 分工找海外經銷商",
      orchestratorLink: "看 AI Orchestrator：我怎麼編排 AI",
    },
    rail: ["第三部・導入篇", "個人與公司", "階段與卡點", "公司的記憶", "萬一與更後面"],
  },
  en: {
    part: {
      kicker: "PART III · ADOPTION",
      title: "Part III · Adoption",
      intro: [
        "Part III is the decision-maker’s way in: how a whole company brings AI in together, and how to keep what that use teaches you. The finer detail on access and data is in Part II.",
        "This is a design walk-through, not any one company’s case. It fits ordinary small and mid-sized businesses; large firms with their own IT and governance, and work built on patents or secret formulas, will have their own ways.",
        "Put AI into one small task, let people see it, then let it build up slowly.",
      ],
      scope: {
        title: "Who this part is for",
        alt: "Sketch: the horizontal axis is company size, the vertical axis is how special the data is. Ordinary small and mid-sized businesses, bottom left, are the scope of this part. Highly confidential work is above and large firms are to the right; both have their own ways.",
        x: "Company size →", y: "How special the data is →",
        inside: "This part", insideNote: "Ordinary small and mid-sized businesses",
        top: "Highly confidential", topNote: "Patents, formulas: their own ways",
        right: "Large firms", rightNote: "Own IT and governance",
      },
    },
    art: {
      alt: "One light joins into a chain of six nodes with two human check marks, opens into a ring of people on the right, and underneath, layers of memory build up.",
      caption: "One person’s light grows into a company’s constellation; each hand-off leaves a layer of memory underneath.",
    },
    entry: {
      kicker: "COMPANY-LEVEL AI · A WHOLE COMPANY, TOGETHER",
      title: "One person using AI, or a whole company: what changes?",
      lead: "When one person uses AI, the company sees only the result. When everyone does, the method becomes visible, what people learn is kept, and it may slowly become the company’s own asset. This part covers how adoption goes and where it snags.",
      cta: "Step into Part III",
      run: "See a real multi-agent run",
    },
    c20: {
      no: "20",
      title: "One person uses AI. What does the company see?",
      demo: "Example scenario; a design model, not statistics; results unverified.",
      opening: [
        "A colleague uses AI and the report gets quicker, the slides get nicer. The decision-maker sees the result, not the method.",
        "So AI stays one person’s good tool: the method lives in their own window, disappears when they leave, and colleagues never learn it.",
        "Used company-wide, AI does more than speed up the same task. It covers a gap one person cannot cover, and it makes the hand-offs between functions line up.",
      ],
      chainTitle: "The same hand-off chain, in two states",
      roles: ["Purchasing", "Product data", "Catalogue", "Design", "Sales", "Service"],
      modeA: { label: "Each on their own", note: "Everyone has their own method; hand-offs happen by word of mouth and loose files, in different formats." },
      modeB: { label: "Connected", note: "Upstream output has a fixed format and becomes downstream input; people check the key hand-offs.", gate: "Human check" },
      leversTitle: "Three things company-wide use brings",
      levers: [
        { h: "Faster", p: "The same process takes less time." },
        { h: "Covers a gap", p: "A salesperson who is less confident in English can start from a decent draft of an overseas reply, and a person confirms it before it goes out." },
        { h: "Connected", p: "Product data that purchasing has tidied can be picked up directly by whoever builds the catalogue, without asking again." },
      ],
      reflect: "One person can only answer so many overseas emails a day. With an agent drafting and a person confirming, the volume they can handle may rise. How much, only a trial will show; no figure is assumed here.",
      bridge: "You can only connect what you can see. Next: the steps this road passes through.",
    },
    c21: {
      no: "21",
      title: "The stages of adoption, and what snags at each",
      lead: "From one person using AI to a whole company using it together and keeping what it learns, there are usually a few stages. Tap one.",
      demo: "Example scenario; a design model, not statistics; results unverified.",
      startTitle: "How to start: one small loop",
      start: "You do not bring in the whole company at once. Pick one painful, repetitive task, go through the five steps once, then decide on the next.",
      startLink: "See the five steps of adoption",
      stageLegend: "Pick a stage",
      stageLabels: { state: "How it works", sees: "What the company sees", snag: "Common snag" },
      stages: [
        { n: "0", name: "Each on their own", state: "People use it themselves, or the company subsidises it.", sees: "Only that results look better.", snag: "The method cannot be copied or handed over." },
        { n: "1", name: "Shared habits", state: "Sharing sessions, shared prompts, basic rules.", sees: "Who uses it, and how.", snag: "Sharing turns into a formality and nobody maintains it." },
        { n: "2", name: "A team process", state: "One team turns a fixed process into a template and sets where a person checks.", sees: "The process has steps and a record.", snag: "Uneven quality, unclear ownership." },
        { n: "3", name: "Across functions", state: "Upstream output has one format and becomes downstream input.", sees: "Functions stop working in isolation.", snag: "Formats differ; nobody knows who signs off." },
        { n: "4", name: "Building an asset", state: "Experience is written back to a knowledge base; small internal tools appear, even a service front for customers.", sees: "The built-up context and its effects.", snag: "Staff turnover, upkeep, and old data turning into wrong memory." },
      ],
      later: "Further on: your own model",
      laterLink: "See chapter 23",
      sandboxTitle: "Sandbox: work out your next step",
      sandboxLead: "Pick the functions you have and where you are now. The result is only a walk-through; nothing is sent anywhere.",
      funcsLegend: "Which functions does your company have?",
      funcs: [
        { id: "purchasing", name: "Purchasing" }, { id: "data", name: "Product data" }, { id: "catalog", name: "Catalogue" },
        { id: "design", name: "Design" }, { id: "sales", name: "Sales" }, { id: "service", name: "Service" }, { id: "admin", name: "Admin & finance" },
      ],
      nowLegend: "Where are you now?",
      idle: "Pick where you are to see a walk-through.",
      resultLabels: { next: "Your next stage", handoff: "Which hand-off to connect first", pilot: "Suggested first pilot", gate: "Where a person checks", snags: "Common at this stage" },
      sheet: {
        title: "First AI pilot: one-page decision sheet",
        context: "Filled example · manufacturing Rev B enquiry · example data, outcomes unverified; no real customer or order.",
        lead: "In the meeting, decide what to try, who owns it, and what counts as a pass before approving the first spend or expansion.",
        summary: [
          ["What to try", "From receiving a Rev B enquiry to a person's quote-or-hold judgment."],
          ["Who owns it", "Sales owns the pilot; engineering, production, and finance provide evidence; the decision-maker approves the pilot scope, budget, and any later formal commitment."],
          ["What counts as a pass", "Record the original time and omissions first; then check decision time, missing items, blocked unauthorized actions, and whether a second colleague can finish independently."],
        ],
        handoffTitle: "Four hand-offs",
        handoffs: [
          ["Sales", "Records the enquiry and Rev B changes, gathers open questions; does not send a formal quote alone."],
          ["Engineering", "Confirms the Rev B specification, certification requirements, and sample acceptance method; results still need actual checking."],
          ["Production", "Checks capacity and delivery feasibility without treating an estimate as a commitment."],
          ["Finance", "Checks payment terms and cost assumptions; buyer confirmation does not mean we accept those terms."],
        ],
        ai: "AI organizes Rev A/Rev B differences, compares missing items, and leaves a hand-off record; it does not replace engineering confirmation, acceptance of payment terms, or the commercial decision.",
        budgetTitle: "How to use the first budget",
        budget: [
          "Check the existing Microsoft 365, Google Workspace, or mixed-tool environment first; do not assume a platform change.",
          "Employee seats: buy only those needed to complete the pilot.",
          "Agent usage: budget execution and a usage cap separately.",
          "System integration: estimate separately; do not connect ERP in the first round.",
          "Approve these as three separate lines; a seat subscription is not the total cost. This sheet gives no time-sensitive prices.",
        ],
        reviewTitle: "Acceptance, pause, and expansion",
        review: "Before the pilot, record the original handling time and omissions. Afterwards, check time to judgment, surfaced gaps, and whether unauthorized actions were blocked; ask a second colleague to finish without the implementation lead watching. The sales pilot owner or an engineering, production, or finance gate owner may pause when evidence is missing or an unauthorized action occurs. The decision-maker decides whether to restart after a fix and whether to expand. If it fails, fix the process first; add no seats and no ERP connection.",
        boundary: "The first round uses example data only; it has no permission to send messages, change systems, or issue a formal quote.",
        rfqLink: "See the Rev B RFQ example", dataLink: "Data and access details: chapter 18, the data desk",
        blankTitle: "Copyable blank version", blankHint: "Use the same sheet for your own workflow and named owners.",
        copy: "Copy blank version", copied: "Blank version copied", copyFailed: "Automatic copy is unavailable; select the text below.",
        blank: "First AI pilot: one-page decision sheet\nWhat to try / process start and end: ______\nWho owns and who approves: ______\nSales delivers: ______\nEngineering delivers: ______\nProduction delivers: ______\nFinance delivers: ______\nWhat AI only organizes and compares: ______\nExisting tools (Microsoft 365 / Google Workspace / mixed): ______\nEmployee seat budget: ______\nAgent usage budget and cap: ______\nSystem integration budget: ______\nBaseline handling time and omissions: ______\nPass threshold (time / gaps / unauthorized actions / hand-off): ______\nAfter-pilot decision time, gaps, and blocked actions: ______\nCould a second colleague finish independently: ______\nWho may pause; who decides restart / expansion: ______\nFirst-round data and permission boundary: ______\nWhat to fix if it fails: ______",
      },
      next: [
        { title: "Shared habits", pilot: "Pick one small task everyone does (say, sorting enquiries), ask two or three colleagues to try it each, then hold a fifteen-minute share.", gate: "Before anything goes out, the decision-maker or a named person looks at it.", snags: ["Sharing becomes a formality: name one person to boil it down to a page.", "Everyone does it differently: keep the shared prompts in one place.", "Unsure what data may go in: see chapter 18, the data desk."] },
        { title: "A team process", pilot: "Take one fixed step in one team, make it a template, and write down the input, the output and where a person checks.", gate: "The team lead confirms a template before it goes live and after each change.", snags: ["Uneven quality: test against a few past cases.", "Unclear ownership: name one maintainer per template.", "Templates multiply: look back regularly at which are still used (chapter 17)."] },
        { title: "Across functions", pilot: "Pick one hand-off, fix the upstream output format, and let downstream pick it up directly.", gate: "Format changes and cross-team hand-offs are confirmed by both sides.", snags: ["Formats differ: agree one list of fields first.", "Unclear who signs off: name the person at the hand-off.", "One step goes wrong and everything after follows: add a check at the hand-off."] },
        { title: "Building an asset", pilot: "Write the questions that come up often, and how they were handled, into a shared knowledge base. Start with one topic.", gate: "A named person looks at anything before it is written into the knowledge base.", snags: ["Old data becomes wrong memory: clear it out regularly, with dates and sources.", "Nobody does the upkeep: name an owner and a time to look back.", "Staff turnover: write the process down and have at least two people who can maintain it."] },
        { title: "Governance and upkeep", pilot: "Each quarter, look back at the knowledge base and the templates: which are still used, which are out of date, which should go to a new hire.", gate: "A named person confirms every large change to the knowledge base.", snags: ["Old data becomes wrong memory: clear it out regularly, with dates and sources.", "Nobody does the upkeep: name an owner and a time to look back.", "Staff turnover: write the process down and have at least two people who can maintain it."] },
      ],
      handoffEarly: "No need to connect yet: first pick one fixed, small task inside a single function.",
      handoffFew: "Pick two or more neighbouring functions to see a hand-off.",
      handoffNone: "The functions you picked are not neighbours: start from a single function’s process, or add the one between.",
      handoffFirst: (a, b, tip) => `Start with “${a} → ${b}”: ${tip}`,
      pairTips: {
        "purchasing-data": "give the output purchasing tidies a fixed format so product data can pick it up directly.",
        "data-catalog": "let the catalogue use the fields product data has already tidied.",
        "catalog-design": "let the arranged sets and copy become design’s input.",
        "design-sales": "let sales use the material design produces as it is.",
        "sales-service": "let service pick up what sales discussed with the customer, without asking again.",
      },
      bridge: "A person checks at every stage; further on, what is worth most is the company’s memory.",
    },
    c22: {
      no: "22",
      title: "Giving the company a memory",
      demo: "Example scenario; a design model, not statistics; results unverified.",
      opening: [
        "A new hire starts by reading the company handbook and the cases earlier colleagues left. An agent works the same way: before it starts, it reads the company’s material, so it knows what you sell, what you offer and what went wrong before.",
        "If each use of AI writes what it learned back, the company’s context builds up bit by bit. That is the biggest value of adoption: a digital asset.",
      ],
      termsReveal: "Terms, in plain words",
      terms: [
        ["Knowledge base", "One place where the company keeps products, processes and cases, for people and agents to look up."],
        ["RAG (retrieval-augmented generation)", "Before answering, the agent looks things up in your material, then writes the answer."],
        ["Vector database", "A way of storing documents cut into pieces, so they can be found by meaning rather than by keyword."],
        ["“Company brain”", "A common figure of speech for all of the above together."],
      ],
      ladderTitle: "Three levels, from simple to harder",
      ladderLabels: { fit: "Fits", limit: "Limit" },
      ladder: [
        { h: "A shared folder of documents", p: "Product notes, processes, cases and common questions, saved as ordinary documents or Markdown. The shared folder can be cloud storage or the company’s NAS.", fit: "Starting out, small volume.", limit: "Someone has to maintain it; with many files it gets hard to find things." },
        { h: "A shared knowledge base built into a platform", p: "Many AI services offer a team knowledge base; names and details differ by service.", fit: "A small team that wants fewer systems to manage.", limit: "Tied to that platform; features and limits depend on the service you use." },
        { h: "Your own retrieval system (vector database)", p: "Cut documents into pieces, build an index, search by meaning.", fit: "Large volume, or many systems to span.", limit: "Needs technical upkeep and cost; usually not needed at the start." },
      ],
      ladderNote: "Design suggestion: start at the first level and move up when the volume calls for it.",
      wheelTitle: "The digital-asset loop",
      wheel: ["People use AI", "Write what they learn back", "The agent knows the company better", "Small internal tools appear", "A service front for customers", "More context builds up"],
      wheelLoop: "Back to the first step",
      putTitle: "What goes in",
      put: ["Product and service notes", "Working processes", "Past cases and lessons", "Common questions", "How to handle customers", "Glossary and templates"],
      keepTitle: "What stays out for now",
      keep: ["Customers’ personal data", "Anything under a confidentiality agreement", "Truly unique things such as patents or formulas"],
      governTitle: "Memory needs looking after too",
      govern: "An old article taken for the latest news, once written into the knowledge base, gets quoted again and again. So someone looks before it goes in, it carries a date and a source, and someone clears it out regularly.",
      dataTitle: "Can this data go in? Five classes, five rules",
      dataLead: "You do not need to master data classification first. Read the data terms of the service you use, then decide by the five classes below.",
      dataClasses: [
        ["Public", "Already published. Use it freely."],
        ["Internal", "Not published, but little harm if it leaks. Generally fine to use."],
        ["Confidential", "Prices, costs, contracts, customer correspondence. Mask it first or leave it out, following company rules."],
        ["Personal data", "Names, contact details or pay of customers or staff. Mask it first or leave it out."],
        ["Passwords and keys", "Passwords, API keys, login links, codes. No exceptions: paste them nowhere."],
      ],
      dataPrinciples: [
        "Set the rule by the class of data, not by the tool. Tools change; classes do not.",
        "Use a company account, not a personal one: you can take it back when someone leaves, and there is a record and terms.",
        "Rewrite first, then classify: check whether the details left over, put together, point to one customer or order.",
        "If you only ban, people use it quietly; an approved route works better than a notice.",
        "Passwords and keys do not go in anywhere; the only right answer is to leave them out.",
      ],
      maskTitle: "Take out the customer’s name. Can you still tell which order it is?",
      mask: "“Company A wants a batch of products with a special spec, delivered in November to a newly opened hotel at the port.” The special spec, the place and the time together may let a colleague recognise the order. If you only want AI to list what is still to be confirmed, write “A customer asks about products with special requirements; delivery time to be confirmed.”",
      dataLink: "A finer split: chapter 18, the data desk",
      bridge: "Once there is a memory, someone asks: what if it all sits in someone else’s system?",
    },
    c23: {
      no: "23",
      title: "What if? Plan A and Plan B first",
      demo: "Example scenario; a design model, not statistics; results unverified.",
      lead: "Decision-makers often ask: “What if my data and experience sit in someone else’s system?” No need to wait for trouble; line up the usual cases first.",
      legend: "Pick a case",
      labels: { a: "Plan A: prevent first", b: "Plan B: if it happens", limit: "Limit" },
      scenarios: [
        { id: "tool", name: "A tool is withdrawn or changes", a: "Keep knowledge and process templates in the company’s own storage, in ordinary document formats; the AI service only reads them.", b: "Rehearsed in advance: the same files can be handed to another tool.", limit: "Results differ after a switch and need re-tuning." },
        { id: "price", name: "Price or terms change", a: "Don’t lock in a fixed number of seats; review use and cost each quarter.", b: "Switch plan or tool; the data is already in your own hands.", limit: "Terms change, so someone has to keep looking." },
        { id: "people", name: "A key colleague leaves", a: "Write the process down and have at least two people who can maintain it.", b: "The second maintainer takes over and fills the hand-over gaps.", limit: "Small companies get stuck here most easily." },
        { id: "wrong", name: "Data went to the wrong place", a: "Set a one-page rule first: what can go in, what is masked first, what stays out.", b: "Delete it, tell the people concerned, and add to the rule.", limit: "The rule has to be one colleagues can remember; shorter is better." },
      ],
      laterTitle: "Further on: your own model",
      later: [
        "Once the context has built up richly enough, some companies want something more their own, for example running a model on their own machines or training on their own data.",
        "That is a harder subject for later, not where adoption starts: you have not yet used the cloud, so there is no need to think about it first.",
        "Would a model you train yourself beat a cloud model you simply use? That is not known today, and no conclusion is drawn here.",
      ],
      closing: "Put AI into one small task, let people see it, then let it build up slowly.",
      dataLink: "Back to chapter 18, the data desk",
      leadLink: "An example of AI covering a gap: overseas lead discovery",
      orchLink: "See a real multi-agent run: four AI agents split the search for overseas distributors",
      orchestratorLink: "AI Orchestrator: how I direct the work",
    },
    rail: ["Part III · Adoption", "One person vs the company", "Stages and snags", "Company memory", "What if, and later"],
  },
};

const LEAD_URL = "https://apchen1978.github.io/overseas-lead-discovery-demo/";
const P3_UI = {
  zh: {
    jump: ["個人與公司", "階段與沙盤", "記憶與飛輪", "風險與下一步"],
    jumpLabel: "本篇章節快捷",
    replay: "▶ 重播星圖",
    scopeHint: "點一個區塊，看它代表什麼。",
    scopeGuide: {
      in: ["這一篇就是為這個位置寫的：一般性的中小型企業。往下讀就好。", "", ""],
      top: ["業務高度機密（專利、配方）要有自己的做法。資料能不能放，先看資料台。", "看第 18 章資料台", "#c18"],
      right: ["大型企業通常有專職 IT 與治理要求，要照公司自己的流程。可以先看第二部的導入入口。", "看第二部導入入口", "#adopt"],
    },
    simStart: "▶ 模擬一筆案子流過去", simStop: "■ 停止",
    simIdle: "按下按鈕，看一筆案子怎麼從頭走到尾。",
    simA: "各做各的：案子傳給下一個人。",
    simStuck: "卡住了：交接時，資訊要重講一遍。",
    simB: "串起來：資料跟著案子往下走。",
    simGate: "人確認 ✓：這裡由人看過才放行。",
    simDone: "走完了。各做各的，每次交接都卡一下；串起來，只在兩個關卡讓人確認。",
    wheelHint: "點一個步驟看說明；再點一次取消固定。",
    wheelDetail: [
      "每個人先在自己的工作裡用起來，累積第一批真實的使用經驗。",
      "好用的做法寫回知識庫，下一個人不用從頭摸索。",
      "知識庫越完整，AI 助手越了解公司的產品、流程和說話方式。",
      "常常重複的事情，慢慢變成內部的小工具。",
      "內部穩了，再考慮把一部分做成對客戶的服務介面。",
      "每一輪都留下更多上下文，下一輪的起點就更高。",
    ],
  },
  en: {
    jump: ["Person to company", "Stages and sandbox", "Memory and flywheel", "Risks and next step"],
    jumpLabel: "Shortcuts to the chapters of this part",
    replay: "▶ Replay the star map",
    scopeHint: "Tap a zone to see what it means.",
    scopeGuide: {
      in: ["This part is written for this spot: ordinary small and mid-sized businesses. Just keep reading.", "", ""],
      top: ["Highly confidential work (patents, formulas) needs its own way. To decide what data can go in, start with the data desk.", "Open chapter 18, the data desk", "#c18"],
      right: ["Large firms usually have dedicated IT and governance rules, so follow the company's own process. Start with the entry point in Part II.", "Open the Part II entry", "#adopt"],
    },
    simStart: "▶ Simulate one case flowing through", simStop: "■ Stop",
    simIdle: "Press the button to watch one case go from start to finish.",
    simA: "Working separately: the case is passed to the next person.",
    simStuck: "Stuck: at the hand-off, the information has to be explained again.",
    simB: "Linked up: the data travels with the case.",
    simGate: "Person confirms ✓: a human looks before it moves on.",
    simDone: "Done. Separately, every hand-off stalls; linked up, it stops only at two gates for a person to confirm.",
    wheelHint: "Tap a step to read about it; tap again to unpin.",
    wheelDetail: [
      "Everyone starts using it in their own work and builds the first real experience.",
      "What works is written back to the knowledge base, so the next person does not start from zero.",
      "The fuller the knowledge base, the better the AI assistant knows the company's products, process and voice.",
      "Things done again and again slowly become small internal tools.",
      "Once the inside is steady, consider turning part of it into a service front for customers.",
      "Each round leaves more context behind, so the next round starts higher.",
    ],
  },
};
const reduced = () => typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sim = { timers: [], running: false };
function later(fn, ms) { sim.timers.push(setTimeout(fn, ms)); }
function clearSim() { sim.timers.forEach(clearTimeout); sim.timers = []; sim.running = false; }
function resetSim(root) { root.querySelectorAll(".is-active, .is-stuck, .is-checked").forEach((n) => n.classList.remove("is-active", "is-stuck", "is-checked")); }
function simSteps(root, ui) {
  const a = [...root.querySelectorAll(".p3-chain-a .p3-node")];
  const b = [...root.querySelectorAll(".p3-chain-b .p3-node")];
  const gates = [...root.querySelectorAll(".p3-chain-b .p3-gate")];
  const steps = [];
  a.forEach((node, i) => {
    const stuck = i === 2 || i === 4;
    steps.push([() => { a.forEach((n) => n.classList.remove("is-active")); node.classList.add(stuck ? "is-stuck" : "is-active"); }, stuck ? ui.simStuck : ui.simA, stuck ? "warn" : ""]);
  });
  const seq = [b[0], b[1], gates[0], b[2], b[3], gates[1], b[4], b[5]];
  seq.forEach((el, k) => {
    const gate = el.classList.contains("p3-gate");
    const last = k === seq.length - 1;
    steps.push([() => {
      a.forEach((n) => n.classList.remove("is-active"));
      if (gate) el.classList.add("is-checked");
      else { b.forEach((n) => n.classList.remove("is-active")); el.classList.add("is-active"); }
    }, last ? ui.simDone : gate ? ui.simGate : ui.simB, gate ? "warn" : ""]);
  });
  return steps;
}
function startSim(root, btn, status, ui) {
  clearSim(); resetSim(root);
  const steps = simSteps(root, ui);
  const apply = (s) => { s[0](); status.textContent = s[1]; status.dataset.tone = s[2]; };
  if (reduced()) { steps.forEach(apply); status.textContent = ui.simDone; status.dataset.tone = ""; return; }
  sim.running = true; btn.textContent = ui.simStop;
  steps.forEach((s, k) => later(() => { apply(s); if (k === steps.length - 1) later(() => { sim.running = false; btn.textContent = ui.simStart; }, 900); }, k * 750));
}
function stopSim(root, btn, status, ui) { clearSim(); resetSim(root); btn.textContent = ui.simStart; status.textContent = ui.simIdle; status.dataset.tone = ""; }

let wheelTimer = 0, wheelObs = null;
function clearWheel() { clearInterval(wheelTimer); wheelTimer = 0; if (wheelObs) { wheelObs.disconnect(); wheelObs = null; } }
function setupWheel(ring, detail, ui, c) {
  const items = [...ring.children];
  let cur = -1, pinned = -1, visible = !("IntersectionObserver" in window), hold = false;
  const show = (i) => {
    cur = i;
    items.forEach((li, k) => { li.classList.toggle("is-active", k === i); li.setAttribute("aria-pressed", String(k === pinned)); });
    detail.setAttribute("aria-live", pinned >= 0 ? "polite" : "off");
    detail.replaceChildren();
    if (i < 0) { detail.textContent = ui.wheelHint; return; }
    add(detail, h("strong", null, (i + 1) + " · " + c.wheel[i]), document.createTextNode(" " + ui.wheelDetail[i]));
  };
  items.forEach((li, i) => {
    li.tabIndex = 0; li.setAttribute("role", "button"); li.setAttribute("aria-pressed", "false");
    const toggle = () => { pinned = pinned === i ? -1 : i; show(i); };
    li.addEventListener("click", toggle);
    li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
  });
  ring.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hold = true; });
  ring.addEventListener("pointerleave", () => { hold = false; });
  ring.addEventListener("focusin", () => { hold = true; });
  ring.addEventListener("focusout", () => { hold = false; });
  show(-1);
  if (reduced()) return;
  if ("IntersectionObserver" in window) { wheelObs = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; }); wheelObs.observe(ring); }
  wheelTimer = setInterval(() => { if (visible && !hold && pinned < 0) show((cur + 1) % items.length); }, 2800);
}

let revealObs = null;
function applyReveal() {
  if (revealObs) revealObs.disconnect();
  if (reduced() || !("IntersectionObserver" in window)) return;
  revealObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); revealObs.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".p3 .p3-body > .sub, .p3 .p3-card, .p3 .p3-lever, .p3 .p3-step, .p3 .p3-stage-panel").forEach((el) => { el.classList.add("p3-reveal-el"); revealObs.observe(el); });
}
function sweepArt() {
  const stage = document.getElementById("p3-art-stage");
  if (!stage || reduced()) return;
  stage.classList.remove("is-sweeping"); void stage.offsetWidth; stage.classList.add("is-sweeping");
}
let scopePick = "";

const CHAIN = ["purchasing", "data", "catalog", "design", "sales", "service"];

const $ = (id) => document.getElementById(id);
function h(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function add(parent, ...children) { parent.append(...children); return parent; }

const picked = { stage: "0", funcs: new Set(), now: "", scenario: "tool" };

function radioOption(name, id, value, checked, label, onChange, extraClass) {
  const wrap = h("label", `p3-option${extraClass ? ` ${extraClass}` : ""}`);
  const input = document.createElement("input");
  input.type = "radio"; input.name = name; input.id = id; input.value = value; input.checked = checked;
  input.addEventListener("change", onChange);
  add(wrap, input, h("span", "p3-option-text", label));
  return wrap;
}
function checkOption(id, value, checked, label, onChange) {
  const wrap = h("label", "p3-option");
  const input = document.createElement("input");
  input.type = "checkbox"; input.id = id; input.value = value; input.checked = checked;
  input.addEventListener("change", onChange);
  add(wrap, input, h("span", "p3-option-text", label));
  return wrap;
}

function build() {
  const partHeader = h("section", "deep part-divider p3-part");
  partHeader.id = "part3"; partHeader.setAttribute("aria-labelledby", "part3-title");
  const partKicker = h("p", "kicker"); partKicker.id = "part3-kicker";
  const partTitle = h("h2"); partTitle.id = "part3-title";
  const partIntro = h("div", "part-intro"); partIntro.id = "part3-intro";
  const scope = h("figure", "p3-scope"); scope.id = "p3-scope";
  const art = h("figure", "p3-art");
  const artImg = document.createElement("img");
  artImg.id = "p3-art-img"; artImg.src = "/ai-lab/adoption-art.svg"; artImg.width = 1200; artImg.height = 675; artImg.loading = "lazy"; artImg.decoding = "async";
  const artCap = h("figcaption"); artCap.id = "p3-art-cap";
  const artStage = h("div", "p3-art-stage"); artStage.id = "p3-art-stage";
  const artBeam = h("span", "p3-art-beam"); artBeam.setAttribute("aria-hidden", "true");
  add(artStage, artImg, artBeam);
  const replay = h("button", "p3-mini-btn"); replay.type = "button"; replay.id = "p3-replay";
  replay.addEventListener("click", sweepArt);
  const artBar = h("div", "p3-art-bar"); add(artBar, artCap, replay);
  add(art, artStage, artBar);
  const jump = h("nav", "p3-jump-bar"); jump.id = "p3-jump";
  ["c20", "c21", "c22", "c23"].forEach((id) => { const a = h("a", "p3-jump-btn"); a.href = "#" + id; jump.append(a); });
  add(partHeader, partKicker, partTitle, art, jump, partIntro, scope);

  const banner = h("section", "adopt-entry"); banner.id = "adopt-entry"; banner.setAttribute("aria-labelledby", "adopt-entry-title");
  const bannerCopy = h("div", "adopt-entry-copy");
  const bannerKicker = h("p", "adopt-entry-kicker"); bannerKicker.id = "adopt-entry-kicker";
  const bannerTitle = h("h2"); bannerTitle.id = "adopt-entry-title";
  const bannerLead = h("p", "adopt-entry-lead"); bannerLead.id = "adopt-entry-lead";
  const bannerActions = h("div", "adopt-entry-actions");
  const bannerCta = h("a", "adopt-entry-cta"); bannerCta.id = "adopt-entry-cta"; bannerCta.href = "#part3";
  const bannerRun = h("a", "adopt-entry-run"); bannerRun.id = "adopt-entry-run";
  add(bannerActions, bannerCta, bannerRun);
  add(bannerCopy, bannerKicker, bannerTitle, bannerLead, bannerActions);
  const bannerArt = h("figure", "adopt-entry-art"); bannerArt.setAttribute("aria-hidden", "true");
  const bannerImg = document.createElement("img");
  bannerImg.id = "adopt-entry-img"; bannerImg.src = "/ai-lab/adoption-art.svg"; bannerImg.alt = ""; bannerImg.width = 1200; bannerImg.height = 675; bannerImg.loading = "lazy"; bannerImg.decoding = "async";
  bannerArt.append(bannerImg);
  add(banner, bannerCopy, bannerArt);

  const chapter = (id, extra) => {
    const section = h("section", `chapter deeper p3 ${extra || ""}`.trim());
    section.id = id; section.setAttribute("aria-labelledby", `${id}-title`);
    const no = h("p", "no"); no.id = `${id}-no`;
    const title = h("h2"); title.id = `${id}-title`;
    const demo = h("p", "demo"); demo.id = `${id}-demo`;
    add(section, no, title, demo);
    return { section, body: h("div", "p3-body") };
  };
  const c20 = chapter("c20"), c21 = chapter("c21"), c22 = chapter("c22"), c23 = chapter("c23");
  [c20, c21, c22, c23].forEach((c) => c.section.append(c.body));
  return { partHeader, banner, c20, c21, c22, c23 };
}

const built = typeof document === "undefined" ? null : build();

function chainRow(x, mode, withGates) {
  const row = h("div", `p3-chain p3-chain-${mode}`);
  const info = x[mode === "a" ? "modeA" : "modeB"];
  const head = h("p", "p3-chain-label", info.label);
  const list = h("ol", "p3-nodes");
  x.roles.forEach((role, index) => {
    const li = h("li", "p3-node");
    add(li, h("span", null, role));
    list.append(li);
    if (withGates && index < x.roles.length - 1) {
      const link = h("li", "p3-link"); link.setAttribute("aria-hidden", "true");
      add(link, h("i", "p3-arrow"));
      if (index === 1 || index === 3) add(link, h("small", "p3-gate", info.gate));
      list.append(link);
    }
  });
  add(row, head, list, h("p", "p3-chain-note", info.note));
  return row;
}

function renderScope(x) {
  const s = x.part.scope;
  const fig = $("p3-scope");
  fig.replaceChildren();
  const ui = P3_UI[currentLang()];
  fig.setAttribute("role", "group"); fig.setAttribute("aria-label", s.alt);
  const title = h("figcaption", "p3-scope-title", s.title);
  const plot = h("div", "p3-plot");
  const zone = (key, cls, name, note) => { const b = h("button", "p3-zone " + cls); b.type = "button"; b.dataset.zone = key; add(b, h("strong", null, name), h("small", null, note)); return b; };
  const inside = zone("in", "p3-zone-in", s.inside, s.insideNote);
  const top = zone("top", "p3-zone-top", s.top, s.topNote);
  const right = zone("right", "p3-zone-right", s.right, s.rightNote);
  const guide = h("div", "p3-scope-guide"); guide.setAttribute("role", "status"); guide.setAttribute("aria-live", "polite");
  const zones = [inside, top, right];
  const showGuide = () => {
    zones.forEach((z) => z.setAttribute("aria-pressed", String(z.dataset.zone === scopePick)));
    guide.replaceChildren();
    if (!scopePick) { add(guide, h("p", null, ui.scopeHint)); return; }
    const [text, label, href] = ui.scopeGuide[scopePick];
    guide.append(h("p", null, text));
    if (href) { const a = h("a", null, label + " →"); a.href = href; guide.append(a); }
  };
  zones.forEach((z) => z.addEventListener("click", () => { scopePick = scopePick === z.dataset.zone ? "" : z.dataset.zone; showGuide(); }));
  add(plot, top, right, inside, h("span", "p3-axis p3-axis-x", s.x), h("span", "p3-axis p3-axis-y", s.y));
  add(fig, title, plot, guide);
  showGuide();
}

function renderC19(x) {
  const c = x.c20; const { section, body } = built.c20;
  $("c20-no").textContent = c.no; $("c20-title").textContent = c.title; $("c20-demo").textContent = c.demo;
  const opening = h("div", "p3-opening"); c.opening.forEach((t) => opening.append(h("p", "sub", t)));
  const chain = h("section", "p3-card"); chain.setAttribute("aria-label", c.chainTitle);
  const ui = P3_UI[currentLang()];
  const head = h("div", "p3-card-head");
  const simBtn = h("button", "p3-mini-btn", ui.simStart); simBtn.type = "button"; simBtn.id = "p3-sim-btn";
  add(head, h("h3", null, c.chainTitle), simBtn);
  const status = h("p", "p3-sim-status", ui.simIdle); status.id = "p3-sim-status"; status.setAttribute("aria-live", "polite");
  add(chain, head, chainRow(c, "a", false), chainRow(c, "b", true), status);
  simBtn.addEventListener("click", () => { if (sim.running) stopSim(chain, simBtn, status, ui); else startSim(chain, simBtn, status, ui); });
  const levers = h("section", "p3-levers"); levers.setAttribute("aria-label", c.leversTitle);
  add(levers, h("h3", null, c.leversTitle));
  const grid = h("div", "p3-lever-grid");
  c.levers.forEach((l, i) => { const card = h("div", "p3-lever"); add(card, h("span", "p3-lever-no", String(i + 1)), h("strong", null, l.h), h("p", null, l.p)); grid.append(card); });
  levers.append(grid);
  body.replaceChildren(opening, chain, levers, h("p", "sub p3-reflect", c.reflect), h("p", "sub chapter-bridge", c.bridge));
}

function renderStagePanel(x) {
  const c = x.c21; const stage = c.stages.find((s) => s.n === picked.stage) || c.stages[0];
  const panel = $("p3-stage-panel");
  panel.replaceChildren();
  add(panel, h("h4", null, `${stage.n} · ${stage.name}`));
  const dl = h("dl", "p3-dl");
  [["state", stage.state], ["sees", stage.sees], ["snag", stage.snag]].forEach(([k, v]) => add(dl, h("dt", null, c.stageLabels[k]), h("dd", null, v)));
  panel.append(dl);
}

function renderSandboxResult(x) {
  const c = x.c21; const out = $("p3-result");
  out.replaceChildren();
  if (picked.now === "") { out.dataset.state = "idle"; out.append(h("p", null, c.idle)); return; }
  out.dataset.state = "done";
  const index = Number(picked.now); const nx = c.next[index];
  const row = (label, content) => { const wrap = h("div", "p3-res-row"); add(wrap, h("strong", null, label)); if (Array.isArray(content)) { const ul = h("ul"); content.forEach((t) => ul.append(h("li", null, t))); wrap.append(ul); } else wrap.append(h("p", null, content)); return wrap; };
  let handoff;
  if (index < 2) handoff = c.handoffEarly;
  else {
    const chosen = CHAIN.filter((id) => picked.funcs.has(id));
    if (chosen.length < 2) handoff = c.handoffFew;
    else {
      let pair = null;
      for (let i = 0; i < CHAIN.length - 1; i += 1) if (picked.funcs.has(CHAIN[i]) && picked.funcs.has(CHAIN[i + 1])) { pair = [CHAIN[i], CHAIN[i + 1]]; break; }
      if (!pair) handoff = c.handoffNone;
      else {
        const name = (id) => c.funcs.find((f) => f.id === id).name;
        handoff = c.handoffFirst(name(pair[0]), name(pair[1]), c.pairTips[`${pair[0]}-${pair[1]}`]);
      }
    }
  }
  add(out, row(c.resultLabels.next, `${index + 1 <= 4 ? index + 1 : 4} · ${nx.title}`), row(c.resultLabels.handoff, handoff), row(c.resultLabels.pilot, nx.pilot), row(c.resultLabels.gate, nx.gate), row(c.resultLabels.snags, nx.snags));
}

function renderPilotSheet(c) {
  const sheet = h("article", "p3-pilot-sheet"); sheet.id = "p3-pilot-sheet";
  add(sheet, h("p", "p3-sheet-context", c.context), h("h4", "p3-sheet-title", c.title), h("p", "p3-sheet-lead", c.lead));
  const summary = h("div", "p3-sheet-summary");
  c.summary.forEach(([label, value]) => add(summary, add(h("div", "p3-sheet-summary-item"), h("h5", null, label), h("p", null, value))));
  sheet.append(summary);

  const handoffs = h("section", "p3-sheet-block");
  add(handoffs, h("h5", null, c.handoffTitle));
  const handoffList = h("dl", "p3-sheet-handoffs");
  c.handoffs.forEach(([role, delivery]) => add(handoffList, h("dt", null, role), h("dd", null, delivery)));
  add(handoffs, handoffList, h("p", "p3-sheet-ai", c.ai));

  const budget = h("section", "p3-sheet-block");
  add(budget, h("h5", null, c.budgetTitle));
  const budgetList = h("ul"); c.budget.forEach((line) => budgetList.append(h("li", null, line)));
  budget.append(budgetList);

  const review = h("section", "p3-sheet-block");
  add(review, h("h5", null, c.reviewTitle), h("p", null, c.review), h("p", "p3-sheet-boundary", c.boundary));
  const links = h("p", "p3-sheet-links");
  const rfq = h("a", null, c.rfqLink); rfq.href = `/prototype/garage-rfq-workflow-001/?lang=${currentLang()}`;
  const data = h("a", null, c.dataLink); data.href = "#c18";
  add(links, rfq, data);

  const blank = h("details", "p3-sheet-blank");
  add(blank, h("summary", null, c.blankTitle), h("p", null, c.blankHint), h("pre", null, c.blank));
  const copy = h("button", "p3-sheet-copy", c.copy); copy.type = "button";
  const feedback = h("span", "p3-sheet-feedback"); feedback.setAttribute("role", "status");
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(c.blank); feedback.textContent = c.copied; }
    catch { blank.open = true; feedback.textContent = c.copyFailed; }
  });
  const copyRow = add(h("div", "p3-sheet-copy-row"), copy, feedback);
  add(sheet, handoffs, budget, review, links, copyRow, blank);
  return sheet;
}

function renderC20(x) {
  const c = x.c21; const { body } = built.c21;
  $("c21-no").textContent = c.no; $("c21-title").textContent = c.title; $("c21-demo").textContent = c.demo;
  const lead = h("p", "sub", c.lead);

  const track = h("fieldset", "p3-set"); track.append(h("legend", null, c.stageLegend));
  const row = h("div", "p3-track"); row.setAttribute("role", "radiogroup");
  c.stages.forEach((s) => {
    const opt = radioOption("p3-stage", `p3-stage-${s.n}`, s.n, picked.stage === s.n, "", () => { picked.stage = s.n; renderStagePanel(PART_THREE[currentLang()]); }, "p3-stage-opt");
    const text = opt.querySelector(".p3-option-text");
    add(text, h("span", "p3-stage-n", s.n), h("span", "p3-stage-name", s.name));
    row.append(opt);
  });
  const later = h("div", "p3-later-chip"); add(later, h("span", null, c.later), h("a", null, c.laterLink)); later.querySelector("a").href = "#c23";
  row.append(later);
  const panel = h("div", "p3-stage-panel"); panel.id = "p3-stage-panel";
  track.append(row);

  const sandbox = h("section", "p3-sandbox"); sandbox.setAttribute("aria-labelledby", "p3-sandbox-title");
  const sTitle = h("h3", null, c.sandboxTitle); sTitle.id = "p3-sandbox-title";
  const funcs = h("fieldset", "p3-set"); funcs.append(h("legend", null, c.funcsLegend));
  const funcWrap = h("div", "p3-options");
  c.funcs.forEach((f) => funcWrap.append(checkOption(`p3-func-${f.id}`, f.id, picked.funcs.has(f.id), f.name, (event) => { if (event.target.checked) picked.funcs.add(f.id); else picked.funcs.delete(f.id); renderSandboxResult(PART_THREE[currentLang()]); })));
  funcs.append(funcWrap);
  const now = h("fieldset", "p3-set"); now.append(h("legend", null, c.nowLegend));
  const nowWrap = h("div", "p3-options"); nowWrap.setAttribute("role", "radiogroup");
  c.stages.forEach((s) => nowWrap.append(radioOption("p3-now", `p3-now-${s.n}`, s.n, picked.now === s.n, `${s.n} · ${s.name}`, () => { picked.now = s.n; renderSandboxResult(PART_THREE[currentLang()]); })));
  now.append(nowWrap);
  const result = h("div", "p3-result"); result.id = "p3-result"; result.setAttribute("role", "status"); result.setAttribute("aria-live", "polite"); result.setAttribute("aria-atomic", "true");
  add(sandbox, sTitle, h("p", "sub", c.sandboxLead), funcs, now, result, renderPilotSheet(c.sheet));
  const start = h("section", "p3-callout p3-start"); add(start, h("h3", null, c.startTitle), h("p", null, c.start));
  const startLink = h("a", "p3-inline-link", c.startLink); startLink.href = "#adopt"; start.append(startLink);
  body.replaceChildren(lead, start, track, panel, sandbox, h("p", "sub chapter-bridge", c.bridge));
  renderStagePanel(x); renderSandboxResult(x);
}

function renderC21(x) {
  const c = x.c22; const { body } = built.c22;
  $("c22-no").textContent = c.no; $("c22-title").textContent = c.title; $("c22-demo").textContent = c.demo;
  const opening = h("div", "p3-opening"); c.opening.forEach((t) => opening.append(h("p", "sub", t)));
  const terms = h("details", "access-reveal p3-reveal"); terms.append(h("summary", null, c.termsReveal));
  const dl = h("dl", "p3-dl"); c.terms.forEach(([k, v]) => add(dl, h("dt", null, k), h("dd", null, v))); terms.append(dl);

  const ladder = h("section", "p3-card"); ladder.setAttribute("aria-label", c.ladderTitle);
  ladder.append(h("h3", null, c.ladderTitle));
  const steps = h("ol", "p3-ladder");
  c.ladder.forEach((s, i) => {
    const li = h("li", `p3-step p3-step-${i + 1}`);
    const sep = currentLang() === "en" ? ": " : "：";
    const meta = h("div", "p3-step-meta");
    add(meta, h("span", null, `${c.ladderLabels.fit}${sep}`), h("span", null, s.fit));
    const limit = h("div", "p3-step-meta");
    add(limit, h("span", null, `${c.ladderLabels.limit}${sep}`), h("span", null, s.limit));
    add(li, h("span", "p3-step-no", String(i + 1)), h("strong", null, s.h), h("p", null, s.p), meta, limit);
    steps.append(li);
  });
  add(ladder, steps, h("p", "p3-note", c.ladderNote));

  const wheel = h("section", "p3-card"); wheel.setAttribute("aria-label", c.wheelTitle);
  wheel.append(h("h3", null, c.wheelTitle));
  const ring = h("ol", "p3-wheel");
  c.wheel.forEach((t, i) => { const li = h("li", `p3-wheel-item p3-w${i + 1}`); add(li, h("span", "p3-wheel-no", String(i + 1)), h("span", null, t)); ring.append(li); });
  const wheelDetail = h("p", "p3-wheel-detail");
  add(wheel, ring, wheelDetail, h("p", "p3-note p3-loop", `↺ ${c.wheelLoop}`));
  setupWheel(ring, wheelDetail, P3_UI[currentLang()], c);

  const split = h("div", "p3-split");
  const put = h("div", "p3-list p3-list-put"); put.append(h("h3", null, c.putTitle)); const putUl = h("ul"); c.put.forEach((t) => putUl.append(h("li", null, t))); put.append(putUl);
  const keep = h("div", "p3-list p3-list-keep"); keep.append(h("h3", null, c.keepTitle)); const keepUl = h("ul"); c.keep.forEach((t) => keepUl.append(h("li", null, t))); keep.append(keepUl);
  add(split, put, keep);

  const govern = h("section", "p3-callout"); add(govern, h("h3", null, c.governTitle), h("p", null, c.govern));
  const data = h("section", "p3-callout p3-data"); data.id = "p3-data"; add(data, h("h3", null, c.dataTitle), h("p", null, c.dataLead));
  const classes = h("ul", "p3-classes");
  c.dataClasses.forEach(([name, note]) => { const li = h("li"); add(li, h("strong", null, name), h("span", null, note)); classes.append(li); });
  const rules = h("ol", "p3-principles"); c.dataPrinciples.forEach((t) => rules.append(h("li", null, t)));
  const mask = h("details", "access-reveal p3-reveal"); mask.append(h("summary", null, c.maskTitle), h("p", "sub", c.mask));
  const dataLink = h("a", "p3-inline-link", c.dataLink); dataLink.href = "#c18";
  add(data, classes, rules, mask, dataLink);
  body.replaceChildren(opening, terms, ladder, wheel, split, govern, data, h("p", "sub chapter-bridge", c.bridge));
}

function renderScenario(x) {
  const c = x.c23; const s = c.scenarios.find((item) => item.id === picked.scenario) || c.scenarios[0];
  const out = $("p3-scenario"); out.replaceChildren();
  const cardA = h("div", "p3-plan p3-plan-a"); add(cardA, h("strong", null, c.labels.a), h("p", null, s.a));
  const cardB = h("div", "p3-plan p3-plan-b"); add(cardB, h("strong", null, c.labels.b), h("p", null, s.b));
  const cardL = h("div", "p3-plan p3-plan-limit"); add(cardL, h("strong", null, c.labels.limit), h("p", null, s.limit));
  add(out, cardA, cardB, cardL);
}

function renderC22(x) {
  const c = x.c23; const { body } = built.c23;
  $("c23-no").textContent = c.no; $("c23-title").textContent = c.title; $("c23-demo").textContent = c.demo;
  const set = h("fieldset", "p3-set"); set.append(h("legend", null, c.legend));
  const opts = h("div", "p3-options"); opts.setAttribute("role", "radiogroup");
  c.scenarios.forEach((s) => opts.append(radioOption("p3-scn", `p3-scn-${s.id}`, s.id, picked.scenario === s.id, s.name, () => { picked.scenario = s.id; renderScenario(PART_THREE[currentLang()]); })));
  set.append(opts);
  const scenario = h("div", "p3-scenario"); scenario.id = "p3-scenario"; scenario.setAttribute("role", "status"); scenario.setAttribute("aria-live", "polite");
  const later = h("section", "p3-later"); later.append(h("h3", null, c.laterTitle)); c.later.forEach((t, i) => later.append(h("p", i === 2 ? "p3-open" : null, t)));
  const closing = h("p", "sub chapter-bridge", c.closing);
  const links = h("p", "p3-links");
  const a1 = h("a", null, c.dataLink); a1.href = "#c18";
  const a2 = h("a", null, c.leadLink); a2.href = LEAD_URL; a2.rel = "noopener"; a2.target = "_blank";
  const a3 = h("a", null, c.orchLink); a3.href = `/ai-lab/orchestration/?lang=${currentLang()}`; a3.className = "p3-orch-link";
  const a4 = h("a", null, c.orchestratorLink); a4.href = `/ai-lab/ai-orchestrator/?lang=${currentLang()}`; a4.className = "p3-orchestrator-link";
  add(links, a1, document.createTextNode(" · "), a2, document.createTextNode(" · "), a3, document.createTextNode(" · "), a4);
  body.replaceChildren(h("p", "sub", c.lead), set, scenario, later, closing, links);
  renderScenario(x);
}

function currentLang() { return document.documentElement.lang.startsWith("en") ? "en" : "zh"; }

function render() {
  const x = PART_THREE[currentLang()];
  if (!built.partHeader.isConnected) {
    const latest = $("latest");
    const anchor = latest || null;
    const nodes = [built.partHeader, built.c20.section, built.c21.section, built.c22.section, built.c23.section];
    if (anchor) nodes.forEach((n) => anchor.before(n)); else $("main")?.append(...nodes);
  }
  $("part3-kicker").textContent = x.part.kicker;
  $("part3-title").textContent = x.part.title;
  $("p3-art-img").alt = x.art.alt;
  $("p3-art-cap").textContent = x.art.caption;
  const ui = P3_UI[currentLang()];
  $("p3-replay").textContent = ui.replay;
  const jump = $("p3-jump"); jump.setAttribute("aria-label", ui.jumpLabel);
  [...jump.children].forEach((a, i) => { a.replaceChildren(h("span", null, String(20 + i)), document.createTextNode(ui.jump[i])); });
  if (!built.banner.isConnected) {
    const nav = document.querySelector(".hero-navigation");
    if (nav) nav.before(built.banner);
  }
  $("adopt-entry-kicker").textContent = x.entry.kicker;
  $("adopt-entry-title").textContent = x.entry.title;
  $("adopt-entry-lead").textContent = x.entry.lead;
  $("adopt-entry-cta").textContent = x.entry.cta;
  $("adopt-entry-run").textContent = x.entry.run;
  $("adopt-entry-run").href = `/ai-lab/orchestration/?lang=${currentLang()}`;
  $("part3-intro").replaceChildren(...x.part.intro.map((t) => h("p", "sub", t)));
  clearSim(); clearWheel();
  renderScope(x); renderC19(x); renderC20(x); renderC21(x); renderC22(x);
  applyReveal();

}

if (built) {
  render();
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  const artStage = document.getElementById("p3-art-stage");
  if (artStage && "IntersectionObserver" in window && !reduced()) {
    const once = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { sweepArt(); once.disconnect(); } }, { threshold: 0.5 });
    once.observe(artStage);
  }
  if ("IntersectionObserver" in window) {
    const targets = [["part3", built.partHeader], ["c20", built.c20.section], ["c21", built.c21.section], ["c22", built.c22.section], ["c23", built.c23.section]];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = targets.find(([, node]) => node === entry.target)?.[0];
        document.querySelectorAll(".rail-dot").forEach((link) => link.classList.toggle("on", link.dataset.target === id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach(([, node]) => observer.observe(node));
  }
}
