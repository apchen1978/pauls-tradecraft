const COPY = {
  zh: {
    title: "AI Orchestrator · 人機編排 · AI Lab", skip: "跳至內容", kicker: "AI LAB · 工作方法", subtitle: "人機編排",
    dek: "我設定各 AI 的分工、安排交叉覆核、判斷證據夠不夠；報價、暫緩或要求補件，由我決定。",
    badges: ["一項能力，不是職稱", "真實做法＋範例演示", "成效未驗證"],
    decisions: { title: "我決定什麼", intro: "AI 可以整理和比對；做出承諾之前，人要判斷證據和核准點。以下商務案例使用範例資料。",
      cards: [
        ["詢價", "報價、暫緩或要求補件，由我決定。", "看 90 秒詢價案例", "/prototype/rfq-90-seconds/"],
        ["供應商", "證據沒齊時，不指定主廠；先打樣與驗證。", "看供應商評級台", "/prototype/supplier-scorecard/"],
        ["對外訊息", "任何對外送出的訊息，核准後才寄出。", "看 RFQ 交接紀錄", "/prototype/garage-rfq-workflow-001/"]
      ] },
    roles: { title: "誰做什麼", intro: "兩種不同的證據：作品集的實際製作過程，以及 Orchestration Lab 的公開多 agent 流水線。",
      portfolio: "這個作品集 · 真實做法", lab: "Orchestration Lab · 公開流程",
      people: [
        ["Paul", "定方向與品味，最後決定是否合併與上線。"],
        ["Claude Code", "把想法寫成任務卡，查證資料、檢查截圖與測試，有問題就退件。"],
        ["Codex", "照任務卡畫圖、建模、寫程式。"],
        ["Antigravity", "照任務卡畫插畫，例如 Garage 作品的水彩圖。"]
      ],
      agents: [
        ["researcher", "從公開網頁找符合產品類別、市場和角色的公司；每項公司資料附來源。"],
        ["enricher", "補上公司規模、產品線和產品匹配理由，標明信心與來源。"],
        ["writer", "只替已核准的公司起草英文初次接觸信；不寄出。"],
        ["qa", "獨立打開來源，檢查主張與信件草稿的事實；給出 PASS 或 REJECT。"],
        ["orchestrator", "由我分派與決定。"]
      ] },
    check: { title: "怎麼交叉覆核", intro: "qa 沒有參與產出，也不依賴產出者的推理；它逐筆打開引用來源，對每項主張給 PASS 或 REJECT，退件時附原因代碼。",
      evidence: "Orchestration Lab 公開了已去識別的執行紀錄，可逐步查看研究、覆核與退件。", view: "看公開執行紀錄",
      codes: [
        ["url_unreachable", "來源頁打不開，不能當成已核實。"],
        ["claim_not_on_page", "頁面能開，但找不到該主張。"],
        ["page_contradicts", "頁面內容與主張相反。"],
        ["overstated", "來源只支持較弱的說法。"],
        ["wrong_entity", "來源說的是別家公司或國家。"],
        ["inference_as_fact", "把推測寫成事實。"],
        ["personal_data", "資料含不應保留的個人聯絡資訊。"],
        ["invented_in_letter", "信件中的事實找不到依據。"]
      ] },
    boundary: { title: "誠實的邊界", text: "詢價與供應商評級使用範例資料，只演示判斷流程；不是企業正式導入或實際成交，也沒有量化成果。案例沒有記錄哪個具名 AI 工具負責範例中的哪一步，因此不替它們分配工作。未知的事就寫未知。" },
    links: { title: "延伸看看", items: [
      ["Orchestration Lab", "/ai-lab/orchestration/"], ["這是怎麼做出來的", "/ai-lab/how-made/"],
      ["90 秒詢價案例", "/prototype/rfq-90-seconds/"], ["供應商評級台", "/prototype/supplier-scorecard/"],
      ["我的工作方法", "/cases/how-i-run-ai-agents/"]
    ] }
  },
  en: {
    title: "AI Orchestrator · Human–AI orchestration · AI Lab", skip: "Skip to content", kicker: "AI LAB · WORKING METHOD", subtitle: "Human–AI orchestration",
    dek: "I assign each AI its part, set up cross-checks, judge whether the evidence is enough, and decide whether to quote, hold, or ask for more.",
    badges: ["A capability, not a job title", "Real practice + example demos", "Results unverified"],
    decisions: { title: "What I decide", intro: "AI can organize and compare. Before a commitment, a person judges the evidence and the approval point. The business cases below use example data.",
      cards: [
        ["Enquiry", "I decide whether to quote, hold, or ask for more.", "See the 90-second RFQ example", "/prototype/rfq-90-seconds/"],
        ["Supplier", "If evidence is incomplete, name no primary supplier; start with samples and verification.", "See the supplier scorecard", "/prototype/supplier-scorecard/"],
        ["Outbound message", "Any external message is sent only after approval.", "See the RFQ handover record", "/prototype/garage-rfq-workflow-001/"]
      ] },
    roles: { title: "Who does what", intro: "Two different kinds of evidence: how this portfolio was actually made, and the published multi-agent pipeline in Orchestration Lab.",
      portfolio: "This portfolio · real practice", lab: "Orchestration Lab · published process",
      people: [
        ["Paul", "Sets direction and taste; makes the final decision to merge and publish."],
        ["Claude Code", "Turns ideas into task cards, verifies facts, checks screenshots and tests, and sends flawed work back."],
        ["Codex", "Follows task cards to draw, model, and write code."],
        ["Antigravity", "Follows task cards to paint illustrations, including watercolors for Garage works."]
      ],
      agents: [
        ["researcher", "Finds companies by product category, market, and role using public sources; cites each company-level fact."],
        ["enricher", "Adds company size, product lines, and a fit rationale, each with confidence and source."],
        ["writer", "Drafts first-contact English business letters only for approved companies; never sends them."],
        ["qa", "Independently opens sources to check claims and draft facts; returns PASS or REJECT."],
        ["orchestrator", "I assign and decide."]
      ] },
    check: { title: "How the work is cross-checked", intro: "qa did not produce the work it checks and does not rely on the producer's reasoning. It opens each cited source and marks each claim PASS or REJECT, with a reason code for rejections.",
      evidence: "Orchestration Lab publishes a de-identified run log so you can inspect the sequence of sourcing, checks, and rejections.", view: "Inspect the public run log",
      codes: [
        ["url_unreachable", "The cited page could not be opened."],
        ["claim_not_on_page", "The page opens but does not state the claim."],
        ["page_contradicts", "The page says something different."],
        ["overstated", "The source supports a weaker statement."],
        ["wrong_entity", "The source concerns another company or country."],
        ["inference_as_fact", "A guess was presented as a fact."],
        ["personal_data", "The claim includes personal contact data that must not be kept."],
        ["invented_in_letter", "A factual statement in the draft has no basis."]
      ] },
    boundary: { title: "The honest boundary", text: "The enquiry and supplier scorecard use example data to demonstrate a decision process. They are not a company rollout or actual deals, and there are no quantified results. The cases do not record which named AI tool did each example step, so no tool is assigned a step here. Unknowns remain unknown." },
    links: { title: "Explore the evidence", items: [
      ["Orchestration Lab", "/ai-lab/orchestration/"], ["How this was made", "/ai-lab/how-made/"],
      ["90-second RFQ example", "/prototype/rfq-90-seconds/"], ["Supplier scorecard", "/prototype/supplier-scorecard/"],
      ["How I work", "/cases/how-i-run-ai-agents/"]
    ] }
  }
};

const $ = (selector) => document.querySelector(selector);
const h = (tag, className, value) => { const node = document.createElement(tag); if (className) node.className = className; if (value !== undefined) node.textContent = value; return node; };
const link = (label, path, lang) => { const a = h("a", null, label); a.href = `${path}?lang=${lang}`; return a; };
const section = (title) => { const node = h("section", "orchestrator-section"); node.append(h("h2", null, title)); return node; };
let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "zh";

function render() {
  const c = COPY[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.title = c.title;
  $("#skip-link").textContent = c.skip;
  $("#brand-link").href = `/ai-lab/?lang=${lang}`;
  document.querySelectorAll("[data-language-link]").forEach((a) => a.setAttribute("aria-current", a.dataset.languageLink === lang ? "page" : "false"));

  const hero = h("header", "orchestrator-hero");
  const title = h("h1", null, "AI Orchestrator"); title.append(h("span", null, c.subtitle));
  const badges = h("ul", "orchestrator-badges"); c.badges.forEach((item) => badges.append(h("li", null, item)));
  hero.append(h("p", "orchestrator-kicker", c.kicker), title, h("p", "orchestrator-dek", c.dek), badges);

  const decisions = section(c.decisions.title); decisions.id = "decisions";
  decisions.append(h("p", null, c.decisions.intro));
  const decisionGrid = h("div", "orchestrator-grid");
  c.decisions.cards.forEach(([heading, body, label, path]) => { const card = h("article", "orchestrator-card"); card.append(h("h3", null, heading), h("p", null, body), link(label, path, lang)); decisionGrid.append(card); });
  decisions.append(decisionGrid);

  const roles = section(c.roles.title); roles.id = "roles"; roles.append(h("p", null, c.roles.intro));
  const roleGrid = h("div", "orchestrator-two");
  [[c.roles.portfolio, c.roles.people], [c.roles.lab, c.roles.agents]].forEach(([heading, list]) => {
    const panel = h("div", "orchestrator-panel"); const ul = h("ul");
    list.forEach(([name, job]) => { const li = h("li"); li.append(h("strong", null, name), document.createTextNode(` — ${job}`)); ul.append(li); });
    panel.append(h("h3", null, heading), ul); roleGrid.append(panel);
  });
  roles.append(roleGrid);

  const check = section(c.check.title); check.id = "cross-check";
  check.append(h("p", null, c.check.intro));
  const evidence = h("p", "orchestrator-evidence", c.check.evidence + " "); evidence.append(link(c.check.view, "/ai-lab/orchestration/", lang)); check.append(evidence);
  const codes = h("ul", "orchestrator-codes");
  c.check.codes.forEach(([code, meaning]) => { const li = h("li"); li.append(h("code", null, code), document.createTextNode(meaning)); codes.append(li); }); check.append(codes);

  const boundary = section(c.boundary.title); boundary.id = "boundary"; boundary.classList.add("orchestrator-boundary"); boundary.append(h("p", null, c.boundary.text));
  const more = section(c.links.title); const moreList = h("ul", "orchestrator-links"); c.links.items.forEach(([label, path]) => { const li = h("li"); li.append(link(label, path, lang)); moreList.append(li); }); more.append(moreList);
  $("#main").replaceChildren(hero, decisions, roles, check, boundary, more);
}

document.querySelectorAll("[data-language-link]").forEach((a) => a.addEventListener("click", (event) => {
  event.preventDefault(); lang = a.dataset.languageLink;
  const url = new URL(location.href); url.searchParams.set("lang", lang); history.replaceState(null, "", url);
  render();
}));
render();
