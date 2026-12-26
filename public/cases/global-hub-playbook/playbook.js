const COPY = {
  zh: {
    docTitle: "從 0 到 1 建置跨區業務中心｜跨區營運與特助治理 · Paul's Tradecraft",
    crumbHome: "Paul's Tradecraft",
    crumbCurrent: "跨區業務中心營運框架",
    eyebrow: "CROSS-BORDER OPERATING PLAYBOOK · 跨區營運與特助治理",
    h1: "從 0 到 1 建置跨區業務中心",
    lede:
      "把一個新設的海外據點，做成總部看得見、管得住、接得上全球生意的業務中心。從實務經驗提煉的匿名治理框架：讓前線有速度、讓總部有視野、讓每一筆採購與報價承諾都在財務與證據的邊界內落地。",
    pills: [
      "0 → 1 據點落地與團隊骨架",
      "台北總部採購支援 × 跨區供應鏈對齊",
      "業務行銷 × 財會風控 × AI 協作",
    ],
    ctaSim: "操作特助決策沙盤 ↓",
    ctaHome: "回到作品集首頁",
    layersEyebrow: "OPERATING ARCHITECTURE · 四層治理結構",
    layersH2: "總部 ↔ 跨區中心的 4 層營運骨架",
    layersSub:
      "籌設跨區辦公室最容易失控的，不是單一業務做不出來，而是團隊、採購、財會與總部期待各自跑在不同的節奏上。",
    layers: [
      {
        num: "LAYER 01 · FOUNDATION",
        title: "0→1 據點定位與團隊骨架",
        body: "先定義據點不是被動接單的辦事處，而是能開發國際市場的 Global Business Hub。拆清前線業務、業務支援與供應鏈協調的權責邊界，讓團隊成長時仍接得起來。",
        gate: "核心閘門：權責邊界與週報證據口徑先定，再放手擴編",
      },
      {
        num: "LAYER 02 · HQ SOURCING",
        title: "總部採購支援與跨區供應鏈對齊",
        body: "解決「總部看規格與成本、產地供應商資訊不對稱」的落差。建立供應商初篩、打樣規格對齊、報價與交期確認的雙向流程，把口頭回報收斂成可追溯的單頁底稿。",
        gate: "核心閘門：已確認事實與未驗證交期風險分欄呈報總部",
      },
      {
        num: "LAYER 03 · COMMERCIAL × FINANCE",
        title: "業務開發、行銷敘事與財會風控",
        body: "向外以產品敘事與品牌體驗開啟海外 B2B 對話；向內用會計思維把關毛利、現金流節奏與付款集中度——確保每一張簽下來的單，現金流都扛得住。",
        gate: "核心閘門：利潤、現金流與付款條款同時過關，才對外承諾",
      },
      {
        num: "LAYER 04 · AI GOVERNANCE",
        title: "AI 應用導入與人機責任邊界",
        body: "不為了導入 AI 而堆疊工具，而是把重複的買家情報蒐集、報價試算初稿與資料整理交給 AI，將對外承諾、採購拍板與財務核准保留給人（Owner Gate）。",
        gate: "核心閘門：低風險流程先試點，所有對外承諾一律由人簽核",
      },
    ],
    simEyebrow: "INTERACTIVE SIMULATOR · 特助決策沙盤",
    simH2: "四個真實跨區難題，怎麼拆解與治理？",
    simSub:
      "點選下方任一營運情境，檢視常見失控點、特助／總監視角的拆解步驟，以及這個網站上對應的實作工具。",
    labelRisk: "常見失控做法",
    labelPlay: "特助／總監治理拆解",
    labelHandover: "總部 ↔ 據點交接物",
    labelProof: "站內對應實作（點擊可體驗）",
    scenarios: [
      {
        id: "launch",
        kicker: "情境 A · 0→1 落地",
        tabTitle: "新據點第 1–90 天籌設",
        context: "總部剛決定成立跨區業務中心，前線急著找客戶、招人，但流程全靠口頭，總部開始擔心失控。",
        risk: "一上來就盲目衝業績、各自寫自己的報表；三個月後客戶名單散在業務手機裡，總部看不清哪些單真的能成、哪些只是口頭樂觀。",
        steps: [
          "第 1–30 天先立三條紅線：報價與付款核准權限、統一客戶／供應商紀錄格式、每週固定一頁決策匯報。",
          "把「已開發名單、推進中機會、待總部支援事項」分開追蹤，避免前線報喜不報憂。",
          "將業務開發拆成可交接的步驟，確保新人加入或跨區補位時，不用從頭猜上一手的進度。",
        ],
        handover: "一份 90 天據點落地節奏表、權限邊界清單，與每週固定格式的進度追蹤底稿。",
        proofs: [
          { label: "七頁看懂我怎麼做判斷", href: "/deck-viewer/" },
          { label: "Pilot 追蹤器與證據頁", href: "/pilot-evidence/#tracker" },
          { label: "我的工作方法", href: "/cases/how-i-run-ai-agents/" },
        ],
      },
      {
        id: "sourcing",
        kicker: "情境 B · 採購協調",
        tabTitle: "總部緊急跨區採購支援",
        context: "台北總部需要跨區找供應商報價與打樣，但各家工廠報價口徑不一、交期與規格細節都在即時通訊裡來回傳話。",
        risk: "只看最低單價就回報總部，漏掉包裝、驗貨標準、最小訂購量（MOQ）與交期緩衝；等要出貨才發現規格落差，兩邊互相推責。",
        steps: [
          "先統一詢價口徑：把規格、交期、付款條件、樣品與驗貨責任攤在同一個比對框架裡。",
          "明確拆分「供應商書面確認的事實」與「仍待打樣／現場確認的未知風險」，不替工廠口頭擔保。",
          "產出單頁供應商比較與風險摘要送交總部拍板，讓採購決定有據可查、也能快速換備案。",
        ],
        handover: "供應商多維度比價與條件檢核表（含風險紅旗與待確認清單），供總部核准簽核。",
        proofs: [
          { label: "貿易交易工作台 (Trade Deal Desk)", href: "https://apchen1978.github.io/ai-trade-deal-desk-demo/", external: true },
          { label: "第一櫃實務拆解 (First Container)", href: "/cases/first-container/" },
        ],
      },
      {
        id: "commercial",
        kicker: "情境 C · 財會風控",
        tabTitle: "海外大單簽約前評估",
        context: "業務談下一張金額誘人的海外訂單，但對方要求拉長帳期，同時據點本身還有一筆資本支出正在評估。",
        risk: "只看帳面毛利率就急著簽約，忽略現金流入時間差與同週期付款集中度；訂單愈大，短期現金流壓力反而愈危險。",
        steps: [
          "先用「利潤 × 現金流」雙視角試算，看清帳面賺錢與實際資金回籠的時間落差。",
          "檢查未來 7–30 天的付款集中高峰，確認這張單會不會把營運資金壓到警戒線。",
          "將大額支出拆成現金、效益時間與證據三件事，提早整理好問題與財會／CPA 團隊對齊。",
        ],
        handover: "交易前毛利與現金流風險簡報（Deal Brief），以及給財會／會計師的會前事實清單。",
        proofs: [
          { label: "Quote Lens：賺錢不等於現金夠用", href: "https://apchen1978.github.io/quote-lens-demo/", external: true },
          { label: "付款集中度分析", href: "https://apchen1978.github.io/payment-concentration-demo/", external: true },
          { label: "企業支出決策啟發", href: "https://apchen1978.github.io/sme-business-spending-insight-demo/", external: true },
          { label: "商務決策工作台", href: "https://apchen1978.github.io/commercial-decision-desk/#mode-sample", external: true },
        ],
      },
      {
        id: "ai",
        kicker: "情境 D · AI 與行銷",
        tabTitle: "導入 AI 與品牌敘事升級",
        context: "公司想用 AI 加速海外開發、簡報與品牌呈現，但管理層擔心團隊各自亂用工具、產出空泛或誤把猜測當成事實。",
        risk: "買了一堆帳號卻沒有工作流與驗證標準；AI 產出大量看似流暢、實則沒有證據支撐的開發信與報告，反而拉低品牌信任度。",
        steps: [
          "先挑高重複、低風險的環節試點：海外買家初篩、公開情報整理、產品與空間敘事原型。",
          "導入固定四步制：人類定義問題與邊界 → AI 並行草擬與整理 → 證據核對 → 人類拍板交付。",
          "把高單價產品的溝通難題轉化為可體驗的數位展示（如 3D 空間與互動 Brief），讓行銷與業務共用同一套說服工具。",
        ],
        handover: "企業 AI 導入路線圖、人機責任邊界規範，以及可實際操作的行銷／業務原型。",
        proofs: [
          { label: "AI Lab：個人實作 × 企業治理 × 公司導入", href: "/ai-lab/" },
          { label: "海外 B2B 客戶開發系統", href: "https://apchen1978.github.io/overseas-lead-discovery-demo/", external: true },
          { label: "ROOMVERSE 3D 品牌空間敘事", href: "/#showcase" },
        ],
      },
    ],
    briefEyebrow: "EXECUTIVE CADENCE · 特助匯報節奏",
    briefH2: "給董事長與總部的「1 頁決策匯報」結構",
    briefSub:
      "跨區管理不需要每天開兩小時視訊會。把雜訊收斂成固定三欄，讓高層三分鐘看懂全局、只做真正需要他拍板的決定。",
    briefTitle: "週／月跨區營運決策摘要（匿名結構示範）",
    briefTag: "ONE-PAGE HQ BRIEF",
    briefCols: [
      {
        title: "01 · Known Facts（已確認事實）",
        body: "本週已驗證的海外買家推進、已完成打樣與書面報價的供應商清單、實際已入帳或已鎖定的關鍵節點。",
      },
      {
        title: "02 · Risks & Unknowns（風險與未決項）",
        body: "尚未書面確認的交期緩衝、帳期拉長對下月現金流的影響、或跨區採購仍待補齊的規格文件——不美化、不猜測。",
      },
      {
        title: "03 · Decision Needed（需要總部拍板的 1 件事）",
        body: "清楚列出 2 個可行選項、各自的成本／風險取捨與建議方向，讓董事長與總部團隊能快速做決定，而不是被動追問細節。",
      },
    ],
    boundaryEyebrow: "SCOPE & HONESTY · 邊界與說明",
    boundaryP1:
      "本頁為從跨區業務中心籌設、總部採購協調、業務行銷、財會風控與 AI 治理與決策支援實務中所提煉的匿名治理框架。為遵守商業保密與證據紀律，本頁不揭露任何特定企業名稱、客戶資訊或未經公開驗證之財務數字。",
    boundaryP2:
      "互動沙盤與匯報格式為結構示範，用於清楚呈現我的跨部門工作方式與決策邏輯；正式稅務、法務與合約條款仍由相應專業人士把關。",
    footerNote: "Paul's Tradecraft · 判斷在人，證據先行。",
    footerCta: "回到作品集",
    footerMethod: "閱讀姊妹篇：品牌行銷與 GTM 轉譯框架",
  },
  en: {
    docTitle: "Building a Global Business Hub from Zero · Paul's Tradecraft",
    crumbHome: "Paul's Tradecraft",
    crumbCurrent: "Global Hub Operating Playbook",
    eyebrow: "CROSS-BORDER OPERATING PLAYBOOK · DIRECTOR & SPECIAL ASSISTANT VIEW",
    h1: "Building a Global Business Hub from Zero",
    lede:
      "Turning a newly launched regional office into a Global Business Hub that headquarters can see, govern, and scale—keeping frontline execution fast while holding sourcing, quoting, and AI adoption inside clear financial and evidence boundaries.",
    pills: [
      "0 → 1 Regional Hub & Team Architecture",
      "HQ Sourcing Support × Supply-Chain Alignment",
      "BD & Marketing × Finance × AI Rollout",
    ],
    ctaSim: "Explore the Executive Gate Simulator ↓",
    ctaHome: "Back to Portfolio",
    layersEyebrow: "OPERATING ARCHITECTURE · FOUR GOVERNANCE LAYERS",
    layersH2: "The 4-Layer Operating Backbone Between HQ and a Regional Hub",
    layersSub:
      "New cross-border offices rarely stall from a lack of effort. They stall when frontline sales, sourcing, finance, and headquarters run on different clocks and assumptions.",
    layers: [
      {
        num: "LAYER 01 · FOUNDATION",
        title: "0→1 Hub Charter & Team Structure",
        body: "Define the office not as a passive outpost, but as a Global Business Hub capable of independent international development. Set clear handoffs across frontline BD, sales support, and coordination roles before scaling headcount.",
        gate: "Core Gate: Lock decision rights and weekly reporting standards before expanding.",
      },
      {
        num: "LAYER 02 · HQ SOURCING",
        title: "HQ Product Sourcing & Supply Alignment",
        body: "Close the classic information gap between Taipei headquarters and regional suppliers. Standardize supplier screening, sample/spec confirmation, lead times, and terms into a single auditable brief.",
        gate: "Core Gate: Separate confirmed supplier facts from unverified delivery risks.",
      },
      {
        num: "LAYER 03 · COMMERCIAL × FINANCE",
        title: "BD, Marketing Narrative & Financial Risk",
        body: "Outwardly, translate product value into crisp brand storytelling and targeted B2B outreach. Inwardly, apply accounting discipline to margin, cash timing, and payment concentration before any commitment.",
        gate: "Core Gate: Margin, cash flow, and payment terms must clear together.",
      },
      {
        num: "LAYER 04 · AI GOVERNANCE",
        title: "AI Rollout & Human Accountability",
        body: "Deploy AI where it removes repetitive drag—buyer research, first-pass quote checks, and structured summaries—while keeping external commitments, sourcing sign-off, and financial decisions strictly human-owned.",
        gate: "Core Gate: Pilot low-risk workflows first; every external commitment passes an Owner Gate.",
      },
    ],
    simEyebrow: "INTERACTIVE SIMULATOR · EXECUTIVE GATE SANDBOX",
    simH2: "How Four Real Cross-Border Dilemmas Are Governed",
    simSub:
      "Select any scenario below to compare common failure modes against the Director / Special Assistant operating play—and jump directly to the live tools built on this site.",
    labelRisk: "Common Failure Mode",
    labelPlay: "Director & Special Assistant Play",
    labelHandover: "HQ ↔ Hub Handover Artifact",
    labelProof: "Connected Proof-of-Work (Live)",
    scenarios: [
      {
        id: "launch",
        kicker: "SCENARIO A · 0→1 LAUNCH",
        tabTitle: "First 90 Days of a New Hub",
        context: "Headquarters approves a new regional hub. Frontline hires want to chase deals immediately, but informal updates leave HQ blind to real progress.",
        risk: "Chasing top-line activity with scattered spreadsheets and chat threads; three months in, HQ cannot tell which opportunities are real versus optimistic talk.",
        steps: [
          "Set three guardrails in Days 1–30: approval thresholds for price/terms, a shared account & supplier log, and a fixed one-page weekly brief.",
          "Track pipeline, active blockers, and HQ support requests separately so frontline teams surface friction early.",
          "Document repeatable workflows so new hires or HQ counterparts can pick up any thread without starting from zero.",
        ],
        handover: "A 90-day hub rollout cadence, approval-authority matrix, and standardized weekly evidence tracker.",
        proofs: [
          { label: "7-Slide Judgment Deck", href: "/deck-viewer/" },
          { label: "Pilot Tracker & Evidence", href: "/pilot-evidence/#tracker" },
          { label: "How I Work", href: "/cases/how-i-run-ai-agents/#en" },
        ],
      },
      {
        id: "sourcing",
        kicker: "SCENARIO B · HQ SOURCING",
        tabTitle: "Urgent Cross-Border Sourcing",
        context: "Headquarters needs rapid regional sourcing and sampling, but supplier quotes use inconsistent terms and critical spec details are buried in chat messages.",
        risk: "Forwarding the lowest unit price while missing packaging, QC criteria, MOQ, or lead-time buffers—triggering costly rework and finger-pointing right before shipment.",
        steps: [
          "Normalize every supplier quote onto one side-by-side matrix covering spec, MOQ, lead time, payment terms, and QC ownership.",
          "Explicitly separate written supplier commitments from unverified assumptions still awaiting samples or factory checks.",
          "Deliver a one-page sourcing comparison with clear red flags and a backup option for HQ sign-off.",
        ],
        handover: "A normalized multi-supplier comparison sheet with explicit unknowns and risk flags for HQ approval.",
        proofs: [
          { label: "Trade Deal Desk", href: "https://apchen1978.github.io/ai-trade-deal-desk-demo/", external: true },
          { label: "First Container Breakdown", href: "/cases/first-container/" },
        ],
      },
      {
        id: "commercial",
        kicker: "SCENARIO C · FINANCE GATE",
        tabTitle: "Pre-Commitment Deal Review",
        context: "Sales lands a promising international order requesting extended payment terms, just as the office is weighing a significant operational spend.",
        risk: "Approving on headline gross margin alone while overlooking cash-conversion lag and overlapping supplier payables—turning a big win into a liquidity squeeze.",
        steps: [
          "Run a joint margin-and-cash check to see when cash leaves versus when receivables actually land.",
          "Stress-test 7-to-30-day payment concentration peaks before locking in delivery or payment promises.",
          "Structure major spend into cash, timing, and required evidence so Finance and CPAs start from complete facts.",
        ],
        handover: "A pre-commitment Deal & Cash Brief plus a structured pre-meeting fact sheet for Finance / CPA review.",
        proofs: [
          { label: "Quote Lens (Profit vs. Cash)", href: "https://apchen1978.github.io/quote-lens-demo/", external: true },
          { label: "Payment Concentration", href: "https://apchen1978.github.io/payment-concentration-demo/", external: true },
          { label: "Business Spending Insight", href: "https://apchen1978.github.io/sme-business-spending-insight-demo/", external: true },
          { label: "Commercial Decision Desk", href: "https://apchen1978.github.io/commercial-decision-desk/#mode-sample", external: true },
        ],
      },
      {
        id: "ai",
        kicker: "SCENARIO D · AI & GTM",
        tabTitle: "Controlled AI & GTM Upgrade",
        context: "Leadership wants AI to accelerate international outreach and brand presentation, without unverified claims or ad-hoc tool sprawl hurting credibility.",
        risk: "Buying licenses without workflow governance—producing fluent but ungrounded emails and decks that erode buyer trust.",
        steps: [
          "Start with bounded, high-leverage pilots: overseas buyer qualification, public-evidence briefs, and interactive product storytelling.",
          "Enforce a 4-step operating rhythm: human problem framing → AI drafting → evidence verification → human sign-off.",
          "Turn complex, high-value products into interactive web experiences (such as 3D spaces and guided briefs) shared by both marketing and sales.",
        ],
        handover: "An enterprise AI rollout path, human-in-the-loop governance rules, and working GTM/BD prototypes.",
        proofs: [
          { label: "AI Lab (Practice · Governance · Rollout)", href: "/ai-lab/" },
          { label: "Overseas Lead Discovery", href: "https://apchen1978.github.io/overseas-lead-discovery-demo/?lang=en", external: true },
          { label: "ROOMVERSE 3D Brand Spaces", href: "/#showcase" },
        ],
      },
    ],
    briefEyebrow: "EXECUTIVE CADENCE · REPORTING TO HQ",
    briefH2: "The 1-Page Decision Brief for the Chairman & HQ",
    briefSub:
      "Effective cross-border governance does not require two-hour daily status calls. Distilling noise into three fixed blocks lets executives scan reality in three minutes and act on what truly requires their sign-off.",
    briefTitle: "Weekly / Monthly Hub Decision Summary (Anonymized Template)",
    briefTag: "ONE-PAGE HQ BRIEF",
    briefCols: [
      {
        title: "01 · Known Facts",
        body: "Verified buyer movement, suppliers with written quotes and confirmed samples, and locked operational milestones from the past cycle.",
      },
      {
        title: "02 · Risks & Unknowns",
        body: "Unconfirmed lead-time buffers, cash-flow pressure from extended terms, or missing spec documents—reported plainly without spin.",
      },
      {
        title: "03 · Decision Needed from HQ",
        body: "One concrete decision framed as 2 clear options with explicit cost/risk tradeoffs and a recommendation—never raw noise dumped upward.",
      },
    ],
    boundaryEyebrow: "SCOPE & HONESTY",
    boundaryP1:
      "This page presents an anonymized operating framework distilled from hands-on cross-border hub setup, HQ sourcing coordination, BD/marketing, financial risk review, and AI management decision support. In keeping with confidentiality and evidence discipline, no specific company names, client identities, or unverified financial metrics are disclosed.",
    boundaryP2:
      "The interactive scenarios and brief template are structural demonstrations of how I organize cross-functional decisions. Formal tax, legal, and contractual sign-off always remains with qualified professionals.",
    footerNote: "Paul's Tradecraft · Judgment defines the boundary. Evidence determines action.",
    footerCta: "Back to the portfolio",
    footerMethod: "Companion Playbook: Brand & B2B GTM",
  },
};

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
