const COPY = {
  zh: {
    docTitle: "跨區業務中心怎麼從零開始？設點與採購實務｜Paul’s Tradecraft",
    crumbHome: "Paul's Tradecraft",
    crumbCurrent: "跨區業務中心營運框架",
    eyebrow: "跨區營運實務 · 從籌設到採購",
    h1: "跨區業務中心，怎麼從零開始？",
    lede: "海外客戶想訂 500 件印有商標的背包，問能不能趕上活動。工廠只給了預計出廠日。今天怎麼回客戶？誰來確認到貨時間？如果這樣的需求愈來愈多，值得派人常駐嗎？",
    pills: [
      "合成案例 · 成效未驗證",
      "台北總部與海外通路",
      "企業禮贈品試單"
    ],
    ctaSim: "看這筆訂單怎麼處理 ↓",
    ctaHome: "回到作品集首頁",
    layersEyebrow: "營運框架",
    layersH2: "設點前，我會先問四個問題",
    layersSub: "我會先挑一個市場，請現有團隊跟完一筆訂單，從詢價一路記到收款。再對照其他客戶的需求，找出哪些事經常需要人在現場，哪些事由總部處理就夠了。",
    layers: [
      {
        num: "01 · 市場與通路",
        title: "哪些工作值得留在當地？",
        body: "總部直接服務、找當地經銷商、自設團隊，三種做法各要花多少錢？比較回覆速度、能否到場看樣與處理客訴，再算人事、差旅、租金與通路費用。",
        gate: "現有通路能做好，就繼續合作。若經常需要到場，再估算常駐能多接多少生意、節省多少費用。"
      },
      {
        num: "02 · 分工與授權",
        title: "誰能回覆，誰能承諾？",
        body: "前線確認用途、數量和到貨地。採購查規格與產能，品保訂驗收標準，物流估到貨日，財務查付款風險。專案負責人彙整結果，依公司授權表送核。",
        gate: "前線可先約定下次回覆時間。報價、交期和付款條件要由誰核准、誰能代理，都要事先寫清楚。"
      },
      {
        num: "03 · 採購與驗收",
        title: "兩家工廠報的是同一件事嗎？",
        body: "請兩家按同一版規格、數量、幣別和交貨地報價。先查必要條件，再比總成本、品質與交貨能力。下單時寫明簽樣版本、驗貨方式與不合格品處理辦法。",
        gate: "樣品核准只涵蓋指定版本。換料、換廠或改交期，都要重新確認受影響的條件。"
      },
      {
        num: "04 · 收款與續單",
        title: "這一單做完，還值得再接嗎？",
        body: "接單前，分開看預估毛利與收款前最多要墊多少錢。交貨後，把實際成本、準時到貨、驗收結果和收款日逐項對回原先約定。",
        gate: "續單前先查上次的差異有沒有解決。需要修正的地方，寫回下一份詢價單或付款條件。"
      }
    ],
    simEyebrow: "第一張訂單 · 情境演練",
    simH2: "一筆試單，四個決定",
    simSub: "「工廠已提供預計出廠日。我們正在核對簽樣期限和運送時間，會在今天下午 5 點（台北時間）前回覆進度。」這是我會先給客戶的答覆。選一個情境，看看接下來誰負責什麼。",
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
          "前 30 天，總部指定窗口、試行預算和檢討日。訪談幾位買家，記下他們對看樣、報價和售後服務的要求。",
          "第 31 至 60 天，追蹤經銷商與總部合作的情況。每次延誤都查原因。若卡在總部遲遲沒核價，先改核價流程。",
          "第 61 至 90 天，比較三種方案。若需求持續、通路補不上，且預估增加的毛利與省下的費用足以負擔常駐成本，再提報增員。否則維持合作或停止試行。"
        ],
        handover: "把需求紀錄、各方案的成本和服務差距交給總部。若核准設點，先指定當地負責人和總部支援窗口，約定何時檢查回覆時間、準時到貨率與實際費用。",
        proofs: [
          { label: "用產品條件找買家", href: "/prototype/trade-radar/" },
          { label: "評估一筆生意", href: "/prototype/trade-radar/deal/" }
        ]
      },
      {
        id: "sourcing",
        kicker: "B · 採購",
        tabTitle: "哪一家值得打樣？",
        context: "兩家工廠都能按圖印標。甲廠單價較低，報的是出廠價。乙廠報價含驗貨和送到客戶倉庫的費用。客戶還沒看過兩家的實樣。",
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
        ]
      },
      {
        id: "commercial",
        kicker: "C · 接單",
        tabTitle: "客戶想晚付，能接嗎？",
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
        ]
      },
      {
        id: "afterSales",
        kicker: "D · 交貨後",
        tabTitle: "客訴還沒結案，能談續單嗎？",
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
        ]
      }
    ],
    briefEyebrow: "總部決策摘要 · 合成示範",
    briefH2: "總部這次要決定一件事",
    briefSub: "回到選廠當天。這份摘要讓主管知道，今天花多少錢能保留什麼選擇。平時每週追蹤，遇到交期或費用超出授權，就立即提報。",
    briefTitle: "500 件印標背包｜要不要花 160 美元，請兩家同時打樣？",
    briefTag: "僅申請打樣費",
    briefCols: [
      {
        title: "01　兩家都能打樣",
        body: "買方 7 天內要看樣。甲、乙兩廠打樣費各 80 美元，製作各需 5 天。兩廠都已書面確認，今天收到通知就能如期送樣。"
      },
      {
        title: "02　只做一家的風險",
        body: "只做一家可省 80 美元。萬一第 5 天發現印標不合格，再找另一家從頭打樣，就趕不上買方看樣。甲廠的送倉總成本也還沒確認。"
      },
      {
        title: "03　建議兩家同時做",
        body: "請採購主管在今天下午 3 點（台北時間）前決定是否核准 160 美元打樣費。核准後才通知兩廠打樣，並向甲廠確認運費。選廠、量產和到貨日另行確認。"
      }
    ],
    boundaryEyebrow: "方法與適用範圍",
    boundaryP1: "這是我整理跨區營運與採購工作的方式。背包訂單、金額與時程皆為合成示範，成效未驗證。90 天是這次試行的安排，實際長短取決於買方採購週期與可取得的資料。",
    boundaryP2: "各公司可依規模調整分工與核准權限。AI 可協助整理紀錄，對客承諾、採購、授信和補償仍由獲授權的人員決定。設立據點前，另請當地專業人士確認聘僱、稅務與合約要求。",
    footerNote: "Paul's Tradecraft · 判斷在人，證據先行。",
    footerCta: "回到作品集",
    footerMethod: "延伸閱讀｜品牌行銷與市場進入策略",
    refsTitle: "參考資料與採用方式",
    refsNote: "以下指引用來檢查通路選擇、供應商評估、付款風險和履約分工。公共採購的做法僅供企業設計流程時參考。"
  },
  en: {
    docTitle: "Starting a Regional Sales Hub | Local Presence and Sourcing | Paul’s Tradecraft",
    crumbHome: "Paul's Tradecraft",
    crumbCurrent: "Global Hub Operating Playbook",
    eyebrow: "Cross-border operations · Setup and sourcing",
    h1: "How would you start a regional sales hub?",
    lede: "An overseas buyer wants 500 branded backpacks for an event. The factory has given us an estimated dispatch date. What can we tell the buyer today? Who checks the arrival date? If more requests come in, when would a local team make sense?",
    pills: [
      "Illustrative case · Outcomes unverified",
      "Taipei HQ and local partners",
      "Corporate gifts"
    ],
    ctaSim: "Follow the order ↓",
    ctaHome: "Back to Portfolio",
    layersEyebrow: "Operating framework",
    layersH2: "Four questions I ask before opening an office",
    layersSub: "I start in one market and have the current team follow an order from inquiry to payment. I then compare that experience with what other buyers need. Which tasks regularly call for someone on site? Which can HQ handle?",
    layers: [
      {
        num: "01 · Sales channels",
        title: "What needs a local presence?",
        body: "Compare direct service from HQ, a local distributor and an in-house team. Look at response times, sample reviews and complaints alongside payroll, travel, rent and channel fees.",
        gate: "Keep the existing channel if it works. If visits are frequent, estimate the extra business and savings a local hire could bring."
      },
      {
        num: "02 · Authority",
        title: "Who can make a commitment?",
        body: "Sales confirms use, quantity and destination. Sourcing checks specifications and capacity. Quality sets acceptance criteria, logistics estimates arrival and finance checks credit. The project lead requests the necessary approvals.",
        gate: "Sales can agree on the next update. Name the people and deputies who can approve prices, delivery dates and payment terms."
      },
      {
        num: "03 · Sourcing",
        title: "Do the quotes cover the same work?",
        body: "Request the same specification, quantity, currency and delivery point. Check mandatory requirements before comparing total costs, quality and delivery capability. Record the approved sample version, inspection method and remedies in the purchase order.",
        gate: "Approval covers that sample version. Recheck affected terms if the material, factory or schedule changes."
      },
      {
        num: "04 · Payment and repeat orders",
        title: "Would we take this order again?",
        body: "Before accepting, estimate both gross profit and the peak cash needed before payment. After delivery, compare actual costs, arrival, acceptance and payment dates with the plan.",
        gate: "Review unresolved issues before the next order. Update the next request for quotes or payment terms as needed."
      }
    ],
    simEyebrow: "A trial order · Four scenarios",
    simH2: "One order, four decisions",
    simSub: "“The factory has shared an estimated dispatch date. We’re checking the deadline for sample approval and the transit time. I’ll update you by 5 pm Taipei time today.” Choose a scenario to see who follows up.",
    labelRisk: "What can go wrong",
    labelPlay: "How I would handle it",
    labelHandover: "What to hand over",
    labelProof: "Related exercises",
    scenarios: [
      {
        kicker: "A · Local presence",
        tabTitle: "Do we need local staff?",
        context: "A distributor brings in the inquiry. The buyer wants someone there to review samples. The distributor joins this review while HQ tracks how often this need arises over a 90-day trial.",
        risk: "One visit is easy to justify. It tells us little about the recurring workload needed to pay for staff and rent.",
        steps: [
          "Days 1–30. HQ names a lead, sets a budget and schedules a review. Ask several buyers what they expect for samples, quotes and after-sales service.",
          "Days 31–60. Track handoffs between HQ and the distributor. Investigate delays. If quotes sit at HQ awaiting approval, fix that process first.",
          "Days 61–90. Compare all three options. Propose a hire if demand persists, the channel cannot meet it and additional gross profit plus savings can cover the cost. Otherwise, keep the partner arrangement or end the trial."
        ],
        handover: "Give HQ a record of requests, costs and service gaps for each option. If the office is approved, name a local lead and an HQ contact. Set a date to review response times, on-time arrivals and actual costs.",
        proofs: [
          { label: "Explore buyer fit", href: "/prototype/trade-radar/" },
          { label: "Assess a deal", href: "/prototype/trade-radar/deal/" }
        ],
        id: "launch"
      },
      {
        kicker: "B · Sourcing",
        tabTitle: "Whose samples should we order?",
        context: "Both factories can print the logo from the artwork. Factory A quotes a lower price at the factory gate. B includes inspection and delivery to the buyer’s warehouse. The buyer has seen neither sample.",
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
        id: "sourcing"
      },
      {
        kicker: "C · Payment",
        tabTitle: "Can we offer credit?",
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
        id: "commercial"
      },
      {
        kicker: "D · After delivery",
        tabTitle: "Can we discuss a repeat order?",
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
        id: "afterSales"
      }
    ],
    briefEyebrow: "HQ decision brief · Illustrative example",
    briefH2: "One decision for HQ today",
    briefSub: "Back to the day we choose samples. What does the extra cost buy us? Review progress weekly and escalate any timing or cost outside the team’s authority immediately.",
    briefTitle: "500 branded backpacks | Spend US$160 to sample both factories?",
    briefTag: "Sample fees only",
    briefCols: [
      {
        title: "01　Both can deliver samples",
        body: "The buyer needs samples within seven days. Each factory quotes US$80 and five days for production. Both have confirmed in writing that samples will arrive on time if commissioned today."
      },
      {
        title: "02　The risk of sampling one",
        body: "Choosing one saves US$80. If the logo fails inspection on day five, starting over at the other factory will miss the review. We still need A’s total delivered cost."
      },
      {
        title: "03　Sample both in parallel",
        body: "Ask the sourcing manager to decide on US$160 by 3 pm Taipei time today. Sourcing will commission samples after approval and confirm A’s freight cost. Supplier selection, production and the delivery date require separate decisions."
      }
    ],
    boundaryEyebrow: "Scope and references",
    boundaryP1: "This is how I organize cross-border operations and sourcing. The order, amounts and timeline are illustrative. Outcomes are unverified. The trial lasts 90 days in this example. Adapt it to the buying cycle and the evidence available.",
    boundaryP2: "Adjust roles and approval limits to the business. AI can help organize records. Authorized staff decide on commitments, purchases, credit and compensation. Consult local specialists on employment, taxes and contracts before opening an office.",
    footerNote: "Paul's Tradecraft · Judgment defines the boundary. Evidence determines action.",
    footerCta: "Back to the portfolio",
    footerMethod: "Related reading · Brand and go-to-market strategy",
    refsTitle: "Sources and how they apply",
    refsNote: "These guides inform channel selection, supplier evaluation, payment risk and contract management. Public procurement guidance is included as a process reference for businesses."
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

function renderLayers(t) {
  const host = document.getElementById("layers-grid");
  host.innerHTML = "";
  t.layers.forEach((layer) => {
    const card = document.createElement("article");
    card.className = "layer-card";

    const num = document.createElement("span");
    num.className = "layer-num";
    num.textContent = layer.num;

    const h3 = document.createElement("h3");
    h3.textContent = layer.title;

    const p = document.createElement("p");
    p.textContent = layer.body;

    const gate = document.createElement("div");
    gate.className = "layer-gate";
    gate.textContent = layer.gate;

    card.append(num, h3, p, gate);
    host.appendChild(card);
  });
}

function renderScenarioPanel(t) {
  const s = t.scenarios.find((item) => item.id === currentScenarioId) || t.scenarios[0];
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

    const kicker = document.createElement("span");
    kicker.className = "sim-tab-kicker";
    kicker.textContent = s.kicker;

    const title = document.createElement("span");
    title.className = "sim-tab-title";
    title.textContent = s.tabTitle;

    btn.append(kicker, title);
    btn.addEventListener("click", () => {
      currentScenarioId = s.id;
      tabsHost.querySelectorAll(".sim-tab").forEach((el) => {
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

function renderBrief(t) {
  document.getElementById("brief-title").textContent = t.briefTitle;
  document.getElementById("brief-tag").textContent = t.briefTag;
  const host = document.getElementById("brief-grid");
  host.innerHTML = "";
  t.briefCols.forEach((col) => {
    const div = document.createElement("div");
    div.className = "brief-col";
    const h3 = document.createElement("h3");
    h3.textContent = col.title;
    const p = document.createElement("p");
    p.textContent = col.body;
    div.append(h3, p);
    host.appendChild(div);
  });
}

function renderPage() {
  const t = COPY[currentLang];
  document.documentElement.lang = currentLang === "en" ? "en" : "zh-Hant";
  document.title = t.docTitle;

  document.getElementById("crumb-home").textContent = t.crumbHome;
  document.getElementById("crumb-current").textContent = t.crumbCurrent;
  document.getElementById("hero-eyebrow").textContent = t.eyebrow;
  document.getElementById("hero-h1").textContent = t.h1;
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
  for (const id of ["crumb-home", "cta-home"]) document.getElementById(id).href = inLang("/");
  document.getElementById("footer-cta").href = inLang("/#selected-works");

  document.getElementById("layers-eyebrow").textContent = t.layersEyebrow;
  document.getElementById("layers-h2").textContent = t.layersH2;
  document.getElementById("layers-sub").textContent = t.layersSub;
  renderLayers(t);

  document.getElementById("sim-eyebrow").textContent = t.simEyebrow;
  document.getElementById("sim-h2").textContent = t.simH2;
  document.getElementById("sim-sub").textContent = t.simSub;
  renderSimulator(t);

  document.getElementById("brief-eyebrow").textContent = t.briefEyebrow;
  document.getElementById("brief-h2").textContent = t.briefH2;
  document.getElementById("brief-sub").textContent = t.briefSub;
  renderBrief(t);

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
