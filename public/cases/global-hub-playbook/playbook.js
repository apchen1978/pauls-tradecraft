const COPY = {
  zh: {
    docTitle: "跨區業務中心｜從第一張訂單到帶團隊營運 · Paul’s Tradecraft",
    crumbHome: "Paul's Tradecraft",
    crumbCurrent: "跨區業務中心營運框架",
    eyebrow: "跨區業務中心營運框架",
    h1: "從第一張訂單，帶出一支在地團隊",
    lede: "海外客戶想訂 500 件活動背包，還希望有人到場看樣。這一趟誰去？下次還得出差嗎？跟著台北總部和當地夥伴，看看團隊如何接單、分工，決定何時值得增員。",
    pills: [
      "合成案例 · 成效未驗證"
    ],
    ctaSim: "看決策示範 ↓",
    ctaHome: "回到作品集首頁",
    simEyebrow: "04　試單與經營決策",
    simH2: "同一筆訂單，主管怎麼做決定？",
    simSub: "選一個情境，先看建議，再展開分工和處理步驟。",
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
        }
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
        }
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
          title: "先談訂金，暫緩答應延後付款",
          points: [
            "工廠要訂金，買方要求驗收後 30 天付款。同期還有另一批貨要付尾款。",
            "財務按日期列出每筆收支，模擬晚驗收時最多要墊多少，並查剩餘信用額度。",
            "報價前由授信主管核准。若資金不足，改談分批收款。未核准前只約下次回覆時間。"
          ]
        }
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
        }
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
    ctaPlan: "看前 90 天",
    ctaReport: "看營運月報",
    marketLabel: "01　市場開發",
    marketTitle: "第一張訂單，從哪裡找？",
    marketLead: "先選一個市場，從企業活動的贈品需求出發。請當地經銷商引薦採購窗口，問清楚誰選樣、誰下單、哪一天前必須到倉。再用一批試單驗證，看有沒有下一場活動能續訂。",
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
    reportLead: "本月先處理核價延誤，增員留到下次檢討。展開每一列，看原因、負責人和回報時間。",
    reportAction: "回看設點決定 ↑",
    report: [
      [
        "市場開發",
        "4 個有效商機，1 筆試單",
        "另 3 案還沒約到看樣。業務週五前確認下單人與日期，月底回報是否有續單。"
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
        "試行費用 820 美元，預算 1,000 美元",
        "本月尚餘 180 美元。區域負責人月底分列差旅和看樣費，再與派駐成本比較。"
      ]
    ]
  },
  en: {
    docTitle: "Running a Regional Sales Hub · From First Order to Local Team | Paul’s Tradecraft",
    crumbHome: "Paul's Tradecraft",
    crumbCurrent: "Global Hub Operating Playbook",
    eyebrow: "Regional sales hub playbook",
    h1: "From a first order to a local team",
    lede: "A buyer needs 500 backpacks for an event and wants to review samples in person. Who should go? Follow Taipei HQ and a local partner as they share the work and decide when to hire.",
    pills: [
      "Illustrative case · Outcomes unverified"
    ],
    ctaSim: "Four decisions ↓",
    ctaHome: "Back to Portfolio",
    simEyebrow: "04　Trial order and business decisions",
    simH2: "One order, four decisions",
    simSub: "Choose a situation for the recommendation. Expand the steps to see how the team follows through.",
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
            "The regional lead reviews monthly. On day 90 the general manager decides on a trial posting. Office space needs separate approval."
          ]
        }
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
        }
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
          title: "Seek a deposit before offering credit",
          points: [
            "The factory needs a deposit. The buyer wants 30 days after acceptance. Another shipment’s balance is due in the same period.",
            "Finance maps payment dates, checks available credit and estimates peak funding needs if acceptance slips.",
            "Get credit approval before quoting. Negotiate staged payments if cash falls short. Until then, commit only to the next update."
          ]
        }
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
        }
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
    ctaPlan: "First 90 days",
    ctaReport: "Monthly review",
    marketLabel: "01　Sales development",
    marketTitle: "Where could the first order come from?",
    marketLead: "Pick one market and a use for the product, such as corporate event gifts. Ask a local distributor to introduce the buyer. Find out who approves samples, who orders and when the goods must arrive. Start with a trial order and ask about the next event.",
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
    reportLead: "Fix pricing delays first. Revisit staffing at the next review. Open a row for the cause, owner and deadline.",
    reportAction: "Review the staffing decision ↑",
    report: [
      [
        "Sales pipeline",
        "4 qualified leads, 1 trial order",
        "Three reviews are unscheduled. Sales confirms buyers and dates by Friday and checks for repeat business at month-end."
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
        "US$820 spent of US$1,000",
        "US$180 remains. At month-end the regional lead separates travel and sample review expenses for comparison with posting a representative."
      ]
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

function renderOperations(t) {
  for (const id of [
    "ctaPlan", "ctaReport", "marketLabel", "marketTitle", "marketLead", "marketMore", "radarLink",
    "planLabel", "planTitle", "teamLabel", "teamTitle", "teamLead", "rolesMore", "roleNote",
    "stepsLabel", "briefLabel", "investmentMore", "reportLabel", "reportTitle", "reportLead", "reportAction",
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
