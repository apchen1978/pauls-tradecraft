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
    roles: { title: "誰做什麼", intro: "兩種不同的證據：作品集的實際製作過程，以及「多 agent 實錄」公開的一次真實執行。",
      portfolio: "這個作品集 · 真實做法", lab: "多 agent 實錄 · 公開流程",
      people: [
        ["Paul", "定方向、提出商務問題並訂驗收標準。合併與發布由我核准。"],
        ["Claude Code", "核心發想夥伴。和 Paul 推演做法，寫任務卡、查證資料，依截圖與測試結果提出修改。"],
        ["ChatGPT", "核心發想夥伴。從手機對話梳理商務情境，實作與測試原型。Paul 授權發布後，合併變更並檢查正式網站。"],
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
    check: { title: "怎麼交叉覆核",
      analogy: "新同事交來一份報告，你不會直接拿去用；會請另一個人自己查來源，對不上就退回重寫。AI 做的工作也一樣。",
      steps: ["AI 先整理，說出結論", "另一個 AI 獨立查來源；對不上就退回", "人看過，才使用"],
      exampleLabel: "這類錯誤長這樣 · 規格檔中的範例",
      example: "AI 寫「領先供應商」，來源頁只說「供應商」。這句話說得比證據更滿，所以要退回修改；這不是某次執行中的真實退件。",
      record: "一次真實執行：資料檢查退回兩輪（12 筆、7 筆）後才通過；寫信檢查退回一次（2 處）後通過。",
      closing: "每一次被退回，都是因為說得比證據更滿。",
      forYou: "你自己也可以這樣做：重要的結論，先找另一個人獨立核對。",
      detailLabel: "給想看細節的人",
      detailIntro: "獨立檢查者沒有參與產出，也不沿用產出者的推理；它逐筆打開引用來源。對得上才通過，對不上就退回，並附原因。",
      rounds: ["資料檢查第 1 輪：退回 12 筆。", "資料檢查第 2 輪：退回 7 筆；第 3 輪通過。", "寫信檢查第 1 輪：退回 2 處；第 2 輪通過。"],
      evidence: "「多 agent 實錄」公開了已去識別的執行紀錄，可逐步查看研究、覆核與退件。", view: "看公開執行紀錄",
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
    taskCard: { title: "需求寫清楚，是人的工作",
      intro: "很多事做不好，不是 AI 不夠強，是需求沒寫清楚。我的做法是先寫任務卡：要做什麼、範圍到哪、不要做什麼、怎樣才算完成，再交給 AI。",
      exampleTitle: "一張任務卡長什麼樣 · 公開作品的去識別範例",
      fields: [
        ["背景", "同一份示範採購需求，要比較三家範例供應商。"],
        ["要做什麼", "整理門檻、證據與排序，留下可交辦的決策紀錄。"],
        ["規則", "先過門檻再比較；未知保留未知，不替人拍板。"],
        ["驗收", "中英文都能讀懂，手機可用，既有情境結論不變。"],
        ["回報", "交代做了什麼、查過什麼，以及還不知道的事。"]
      ] },
    boundary: { title: "誠實的邊界", text: "詢價與供應商評級使用範例資料，只演示判斷流程；不是企業正式導入或實際成交，也沒有量化成果。案例沒有記錄哪個具名 AI 工具負責範例中的哪一步，因此不替它們分配工作。未知的事就寫未知。" },
    links: { title: "延伸看看", items: [
      ["多 agent 實錄", "/ai-lab/orchestration/"], ["這是怎麼做出來的", "/ai-lab/how-made/"],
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
    roles: { title: "Who does what", intro: "Two different kinds of evidence: how this portfolio was actually made, and the published multi-agent run.",
      portfolio: "This portfolio · real practice", lab: "Multi-agent run · published process",
      people: [
        ["Paul", "Sets the direction, frames the business question and defines the acceptance criteria. Approves merges and releases."],
        ["Claude Code", "Core brainstorming partner. Works through ideas with Paul, writes task cards, verifies facts and reviews screenshots and tests."],
        ["ChatGPT", "Core brainstorming partner. Turns a conversation on Paul’s phone into a working prototype and tests it. With Paul’s approval, merges the changes and checks the live site."],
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
    check: { title: "How the work is cross-checked",
      analogy: "When a new colleague hands you a report, you do not use it straight away. You ask someone else to check the sources independently and send back anything that does not match. AI work deserves the same check.",
      steps: ["One AI organizes the facts and states a conclusion", "Another AI checks the sources independently and sends back mismatches", "A person reviews it before use"],
      exampleLabel: "What this kind of mistake looks like · an example from the checking rules",
      example: "An AI writes “leading supplier”, but the source page only says “supplier”. The claim says more than the evidence supports, so it goes back for revision. This is an example in the checker specification, not an event from the run.",
      record: "In one real run, the data check sent work back twice (12 items, then 7) before passing; the letter check sent it back once (2 points) before passing.",
      closing: "Each rejection was for saying more than the evidence supported.",
      forYou: "You can use the same habit: ask another person to check an important conclusion independently before you use it.",
      detailLabel: "For those who want the detail",
      detailIntro: "The independent checker did not produce the work and does not reuse the producer's reasoning. It opens each cited source itself, accepts what matches, and returns mismatches with a reason.",
      rounds: ["Data check, round 1: 12 items sent back.", "Data check, round 2: 7 items sent back; round 3 passed.", "Letter check, round 1: 2 points sent back; round 2 passed."],
      evidence: "The multi-agent run page publishes a de-identified run log so you can inspect the sequence of research, checks, and rejections.", view: "Inspect the public run log",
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
    taskCard: { title: "Writing the requirement is a human job",
      intro: "Much goes wrong not because the AI is too weak, but because the requirement was never written down clearly. My habit is to write a task card first: what to do, how far it goes, what not to do, and what counts as done, and only then hand it to an AI.",
      exampleTitle: "What a task card looks like · a de-identified example for a public work",
      fields: [
        ["Context", "One sample purchasing brief calls for comparing three example suppliers."],
        ["What to do", "Organize gates, evidence, and ranking into a decision record someone can pick up."],
        ["Rules", "Check gates before comparison; keep unknowns unknown and leave the final call to a person."],
        ["Acceptance", "Readable in both languages and on a phone; existing scenario conclusions stay intact."],
        ["Report back", "Say what changed, what was checked, and what is still unknown."]
      ] },
    boundary: { title: "The honest boundary", text: "The enquiry and supplier scorecard use example data to demonstrate a decision process. They are not a company rollout or actual deals, and there are no quantified results. The cases do not record which named AI tool did each example step, so no tool is assigned a step here. Unknowns remain unknown." },
    links: { title: "Explore the evidence", items: [
      ["Multi-agent run", "/ai-lab/orchestration/"], ["How this was made", "/ai-lab/how-made/"],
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
  const homeLink = $("#lab-home");
  if (homeLink) {
    homeLink.href = `/?lang=${lang}`;
    homeLink.textContent = lang === "en" ? "← Home" : "← 回首頁";
  }
  document.querySelectorAll("[data-language-link]").forEach((a) => a.setAttribute("aria-current", a.dataset.languageLink === lang ? "page" : "false"));

  const hero = h("header", "orchestrator-hero");
  const heroCopy = h("div", "orchestrator-hero-copy");
  const title = h("h1", null, "AI Orchestrator"); title.append(h("span", null, c.subtitle));
  const badges = h("ul", "orchestrator-badges"); c.badges.forEach((item) => badges.append(h("li", null, item)));
  heroCopy.append(h("p", "orchestrator-kicker", c.kicker), title, h("p", "orchestrator-dek", c.dek), badges);
  const heroArt = h("img", "orchestrator-hero-art");
  heroArt.src = "/ai-lab/ai-orchestrator/hero-800.webp";
  heroArt.srcset = "/ai-lab/ai-orchestrator/hero-800.webp 800w, /ai-lab/ai-orchestrator/hero.webp 1400w";
  heroArt.sizes = "(max-width:760px) 92vw, 340px";
  heroArt.width = 800; heroArt.height = 450; heroArt.alt = ""; heroArt.decoding = "async";
  hero.append(heroCopy, heroArt);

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
  check.append(h("p", "orchestrator-analogy", c.check.analogy));
  const flow = h("ol", "orchestrator-flow");
  c.check.steps.forEach((step) => flow.append(h("li", null, step))); check.append(flow);
  const example = h("div", "orchestrator-example");
  example.append(h("h3", null, c.check.exampleLabel), h("p", null, c.check.example)); check.append(example);
  check.append(h("p", "orchestrator-run-record", c.check.record));
  check.append(h("p", "orchestrator-closing", c.check.closing), h("p", "orchestrator-for-you", c.check.forYou));
  const evidence = h("p", "orchestrator-evidence", c.check.evidence + " "); evidence.append(link(c.check.view, "/ai-lab/orchestration/", lang)); check.append(evidence);
  const details = h("details", "orchestrator-details"); details.append(h("summary", null, c.check.detailLabel), h("p", null, c.check.detailIntro));
  const rounds = h("ol", "orchestrator-rounds"); c.check.rounds.forEach((round) => rounds.append(h("li", null, round))); details.append(rounds);
  const codes = h("ul", "orchestrator-codes");
  c.check.codes.forEach(([code, meaning]) => { const li = h("li"); li.append(h("code", null, code), document.createTextNode(meaning)); codes.append(li); }); details.append(codes); check.append(details);

  const taskCard = section(c.taskCard.title); taskCard.id = "task-card";
  taskCard.append(h("p", null, c.taskCard.intro));
  const taskExample = h("div", "orchestrator-task-example"); taskExample.append(h("h3", null, c.taskCard.exampleTitle));
  const fields = h("dl"); c.taskCard.fields.forEach(([name, summary]) => { const row = h("div"); row.append(h("dt", null, name), h("dd", null, summary)); fields.append(row); });
  taskExample.append(fields); taskCard.append(taskExample);

  const boundary = section(c.boundary.title); boundary.id = "boundary"; boundary.classList.add("orchestrator-boundary"); boundary.append(h("p", null, c.boundary.text));
  const more = section(c.links.title); const moreList = h("ul", "orchestrator-links"); c.links.items.forEach(([label, path]) => { const li = h("li"); li.append(link(label, path, lang)); moreList.append(li); }); more.append(moreList);
  $("#main").replaceChildren(hero, decisions, roles, check, taskCard, boundary, more);
}

document.querySelectorAll("[data-language-link]").forEach((a) => a.addEventListener("click", (event) => {
  event.preventDefault(); lang = a.dataset.languageLink;
  const url = new URL(location.href); url.searchParams.set("lang", lang); history.replaceState(null, "", url);
  render();
}));
render();
