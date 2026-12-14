// A record of one real run, with company names removed. It shows what happened, including the failures, and claims no outcome.
// The trace is read from trace.jsonl and the four specs from agents/*.md, as used in the run.
const LEAD_URL = "https://apchen1978.github.io/overseas-lead-discovery-demo/";
const AGENTS = ["researcher", "enricher", "qa", "writer"];

export const COPY = {
  zh: {
    title: "Orchestration Lab：多 agent 研究流水線 · AI Lab",
    skip: "跳至內容",
    hero: {
      kicker: "AI LAB · ORCHESTRATION LAB",
      title: "多 agent 研究流水線：一次真實執行的紀錄",
      dek: "給定一個題目，由四位分工明確的 agent 接力完成：找公司、補資料、查核、寫草稿。中間有 QA 退件，也有一道人工關卡。這一頁記錄這次實際發生的事，包含失敗的地方。",
      brief: "這次的題目：品類是工業用 LED 照明，市場是阿聯酋，目標是 8 家經銷商或系統整合商。",
      badges: ["真實執行的紀錄，不是示範", "公司名稱已匿名", "不代表任何成效"],
    },
    arch: {
      no: "01", title: "架構：誰做什麼、資料怎麼走、人在哪裡",
      lead: "由主 session 擔任總管（orchestrator），按順序把工作交給四位 agent，並在每一步寫下紀錄。",
      lane1: [
        ["題目", "品類、市場、目標數量"],
        ["researcher", "找出公司，每條說法附來源網址。輸出 JSON。"],
        ["enricher", "補規模、產品線、適配理由，並標示信心高低。"],
        ["QA", "逐條打開來源，核對它是否真的支持那個說法。"],
      ],
      loop: "QA 退件 → 退回 researcher 重做，最多 2 輪；通過才往下。",
      lane2: [
        ["人工關卡", "負責人確認短名單，才往下走。"],
        ["writer", "只用 QA 通過的事實，寫英文首次聯絡草稿。"],
        ["QA", "逐句核對信裡的事實。"],
        ["草稿", "不寄出。"],
      ],
      legend: ["agent", "人", "退回重做"],
    },
    specs: {
      no: "02", title: "四位 agent 的規格書",
      lead: "以下是實際使用的規格檔，原文照錄（英文）。每位只給完成任務所需的工具。",
      tools: "工具", description: "職責",
      note: "這次的邊界主要靠規格與指令約束，不是系統強制。",
      loading: "讀取中…", failed: "這份規格暫時讀不到。",
    },
    timeline: {
      no: "03", title: "互動時間軸：一步一步看",
      lead: "資料來自這次執行的 trace.jsonl（已匿名）。點一步，看發生了什麼。",
      list: "步驟", prev: "上一步", next: "下一步",
      step: (n) => `第 ${n} 步`, round: (n) => `第 ${n} 輪`,
      at: (s) => `開始後 ${s}`, took: (s) => `agent 用時 ${s} 秒`, calls: (n) => `${n} 次工具呼叫`,
      rejected: (n) => `${n} 筆被退`, result: { pass: "通過", reject: "退件", na: "—", human: "人工" },
      agents: { orchestrator: "總管", researcher: "researcher", enricher: "enricher", qa: "QA 查核", "qa-letter": "QA 信件查核", writer: "writer", human: "負責人" },
      codes: {
        inference_as_fact: "把推測當成事實", page_contradicts: "頁面與說法不符", overstated: "說得比來源更強",
        claim_not_on_page: "頁面上找不到", invented_in_letter: "信裡憑空加的說法",
        placeholder_presupposes_fact: "占位符預設了不存在的事實", target_not_met: "目標還沒達到",
      },
      steps: [
        ["開始", "給定題目，載入四位 agent 的規格。"],
        ["researcher 找出候選", "找出 12 家候選公司，每條說法附來源網址。"],
        ["enricher 補資料", "補上規模、產品線與適配理由，並標示信心高低。"],
        ["QA 第一次核對", "逐條打開來源：12 條說法被退。其中 10 條是同一類：把公司寫成「經銷商」，但沒有任何頁面這樣說。"],
        ["總管退回重做", "「經銷商或整合商」正是選取條件，不能因為其他欄位都過就放行。退回 researcher 重做（第 1 次）。"],
        ["researcher 重做", "丟掉只靠目錄頁的候選，改找有自家官網的公司，並要求每家都要有一條「角色」說法出自公司自己的頁面。"],
        ["enricher 重新補資料", "依公司官網重新補充規模與產品線。"],
        ["QA 第二次核對", "4 家公司被退，原因包括日期、措辭，以及適配等級（見下方案例）。"],
        ["總管再退回", "目標還差：有角色證據的買方型公司只有 5 家。進入最後一次重做。"],
        ["researcher 最後一次重做", "修正被退的說法，再找新的公司；只找到 3 家新的。"],
        ["enricher 更新", "更新受影響的公司，並降低一家的適配等級：它自稱製造商，較像競爭者而不是買家。"],
        ["QA 第三次核對", "8 家全部通過。"],
        ["人工關卡：暫停", "把短名單交給負責人確認。目標 8 家，實際有角色證據的是 6 家。"],
        ["負責人確認", "6 家進入下一步；其餘因角色不明或自稱製造商而排除。"],
        ["writer 寫草稿", "為 6 家各寫一封英文首次聯絡草稿，只能用 QA 通過的事實。本頁不展示信件內容。"],
        ["QA 核對信件", "2 封信各有一句沒有依據的說法被退；另外所有信件的占位符，預設了我們有某種文件。"],
        ["writer 修改", "刪掉沒有依據的句子，把占位符改成不預設任何事實的寫法。"],
        ["QA 複查", "6 封全部通過。仍然只是草稿，沒有寄出。"],
      ],
    },
    qa: {
      no: "04", title: "QA 抓錯：一個前後對照",
      lead: "同一個說法，在 researcher、QA、修正後三個階段看起來是這樣。",
      before: ["researcher 說", "Company A 曾為兩個隧道工程供應照明。來源：一篇貿易新聞，標為 2026 年。"],
      check: ["QA 打開來源看到", "頁面日期是 2014 年 12 月。網址裡的「2026/09」只是網站的路徑，不是發布日期。"],
      after: ["修正後", "一篇 2014 年的貿易新聞提過它供應隧道照明；這是約 12 年前的紀錄，不能證明現在仍在供應。"],
      lesson: "來源的日期要看頁面本身，不要看網址。如果這句直接寫進公司的知識庫，之後每次被引用都會再錯一次。",
      second: ["另一個例子（信件階段）", "writer 在兩封信裡各加了一句描述收信公司怎麼做生意的話，不在任何已核實的事實裡。QA 逐句追溯事實清單把它們挑出來，刪掉之後才通過。"],
    },
    cards: {
      no: "05", title: "數據卡片",
      lead: "全部來自這次執行的紀錄。數字只描述這一次，不代表這套做法的成效。",
      items: [
        ["13", "次 agent 執行", "researcher 3、enricher 3、QA 資料查核 3、writer 2、QA 信件查核 2。"],
        ["約 13 分鐘", "agent 運算時間", "共 781 秒、178 次工具呼叫。整個過程約 67 分鐘，包含等待與人工關卡。"],
        ["27", "個不同的來源網址", "其中有些是目錄與自行發布的頁面，證據力弱，也是被退件的原因之一。"],
        ["12 → 7 → 0", "資料查核被退的說法", "三輪依序被退 12、7、0 條。第一輪有 10 條屬同一類：把公司寫成經銷商，但沒有頁面這樣說。"],
        ["2 / 6", "封信被退", "第一次核對 6 封中 2 封被退，修改後 6 封全過。"],
        ["6 / 8", "家：短名單對目標", "目標 8 家，有角色證據的買方型公司只有 6 家，沒有湊滿。"],
      ],
    },
    reflect: {
      no: "06", title: "反思：哪些交給 agent，哪些留給人",
      agentTitle: "交給 agent",
      agent: ["搜尋並閱讀大量網頁", "把每個說法連到來源網址", "比對說法與頁面", "依核實過的事實起草"],
      humanTitle: "留給自己",
      human: ["決定題目與目標", "判斷一家公司值不值得談（我方有沒有相關認證，資料裡沒有，就是未知）", "確認短名單", "任何寄出的動作：寄出就收不回來"],
      why: "可以被來源核對的，交給 agent；需要判斷、或做了就收不回來的，留給人。",
      lessonsTitle: "這次學到三件事",
      lessons: [
        "「角色」要有頁面佐證：不能從公司名稱或目錄分類推出「經銷商」。",
        "QA 也會判斷錯誤，所以最後要有人把關，也要能二次核對。",
        "把選取條件寫進流程：它必須是 QA 一定要檢查的欄位，不能因為其他欄位都過就放行。",
      ],
      limits: "這次沒有達成目標，也沒有證明這套流程會帶來更好的結果。它展示的是：分工、查核與人工關卡，讓錯誤在寄出之前就被看見。",
    },
    links: { title: "接著看", items: [["回到 AI Lab", "/ai-lab/?lang=zh"], ["第三部：整間公司怎麼一起導入", "/ai-lab/?lang=zh#part3"], ["看另一個作品：搜尋海外客戶的引擎", LEAD_URL]] },
  },
  en: {
    title: "Orchestration Lab: a multi-agent research pipeline · AI Lab",
    skip: "Skip to content",
    hero: {
      kicker: "AI LAB · ORCHESTRATION LAB",
      title: "A multi-agent research pipeline: a record of one real run",
      dek: "Given one task, four agents with clear roles hand it along: find companies, enrich, check, draft. There are QA rejections along the way, and one human gate. This page records what actually happened, failures included.",
      brief: "The task this time: industrial LED lighting, in the UAE, aiming for 8 distributors or system integrators.",
      badges: ["A record of a real run, not a demo", "Company names removed", "Not a claim about results"],
    },
    arch: {
      no: "01", title: "Architecture: who does what, how data flows, where the human sits",
      lead: "The main session acts as orchestrator, hands work to the four agents in order, and writes a record at every step.",
      lane1: [
        ["The task", "Category, market, target number"],
        ["researcher", "Finds companies; every claim carries a source URL. Outputs JSON."],
        ["enricher", "Adds size, product lines and fit, with a confidence level."],
        ["QA", "Opens each source and checks it really supports the claim."],
      ],
      loop: "QA rejects → back to the researcher, up to 2 rounds; only passes move on.",
      lane2: [
        ["Human gate", "The decision-maker confirms the shortlist before anything continues."],
        ["writer", "Drafts a first-contact email in English, using only QA-passed facts."],
        ["QA", "Checks the facts in each letter, sentence by sentence."],
        ["Drafts", "Not sent."],
      ],
      legend: ["agent", "human", "sent back"],
    },
    specs: {
      no: "02", title: "The four agents’ specs",
      lead: "These are the spec files actually used, reproduced as they are. Each agent gets only the tools its job needs.",
      tools: "Tools", description: "Job",
      note: "In this run the boundaries were held mainly by the specs and instructions, not enforced by the system.",
      loading: "Loading…", failed: "This spec cannot be read right now.",
    },
    timeline: {
      no: "03", title: "Interactive timeline: step by step",
      lead: "The data comes from the trace.jsonl of this run (names removed). Pick a step to see what happened.",
      list: "Steps", prev: "Previous", next: "Next",
      step: (n) => `Step ${n}`, round: (n) => `Round ${n}`,
      at: (s) => `${s} after start`, took: (s) => `agent took ${s} s`, calls: (n) => `${n} tool calls`,
      rejected: (n) => `${n} rejected`, result: { pass: "Pass", reject: "Reject", na: "—", human: "Human" },
      agents: { orchestrator: "Orchestrator", researcher: "researcher", enricher: "enricher", qa: "QA check", "qa-letter": "QA letter check", writer: "writer", human: "Decision-maker" },
      codes: {
        inference_as_fact: "A guess stated as fact", page_contradicts: "The page says otherwise", overstated: "Stronger than the source",
        claim_not_on_page: "Not on the page", invented_in_letter: "A sentence with no basis in the letter",
        placeholder_presupposes_fact: "A placeholder assumed a fact that does not exist", target_not_met: "The target is not met yet",
      },
      steps: [
        ["Start", "The task is set and the four agent specs are loaded."],
        ["researcher finds candidates", "Finds 12 candidate companies, each claim with a source URL."],
        ["enricher adds detail", "Adds size, product lines and fit, with a confidence level."],
        ["QA, first check", "Opens each source: 12 claims rejected. Ten of them are the same kind: a company called a “distributor” when no page says so."],
        ["Orchestrator sends it back", "“Distributor or integrator” is the selection criterion; it cannot pass just because the other fields do. Back to the researcher (rework 1)."],
        ["researcher reworks", "Drops candidates that rest only on directory pages, looks for companies with their own sites, and requires one claim about each company’s role from the company’s own page."],
        ["enricher re-enriches", "Re-adds size and product lines from the companies’ own sites."],
        ["QA, second check", "Four companies rejected, for dates, wording and the level of fit (see the case below)."],
        ["Orchestrator sends it back again", "Still short: only 5 buyer-side companies have evidence of their role. One last rework."],
        ["researcher, last rework", "Fixes the rejected claims and looks for new companies; only 3 new ones found."],
        ["enricher updates", "Updates the affected companies and lowers one fit rating: it calls itself a manufacturer, so it looks more like a competitor than a buyer."],
        ["QA, third check", "All 8 pass."],
        ["Human gate: pause", "The shortlist goes to the decision-maker. Target 8; companies with evidence of their role: 6."],
        ["Decision-maker confirms", "6 go on; the rest are left out because their role is unclear or they call themselves manufacturers."],
        ["writer drafts", "One English first-contact draft for each of the 6, using only QA-passed facts. The letters are not shown on this page."],
        ["QA checks the letters", "Two letters are rejected for one unsupported sentence each; every letter’s placeholder also assumed we hold some kind of document."],
        ["writer revises", "Removes the unsupported sentences and rewrites the placeholder so it assumes nothing."],
        ["QA re-checks", "All 6 pass. Still only drafts; nothing was sent."],
      ],
    },
    qa: {
      no: "04", title: "A QA catch: before and after",
      lead: "The same claim, as it looked from the researcher, from QA, and after the fix.",
      before: ["The researcher said", "Company A supplied lighting to two tunnel projects. Source: a trade news item, dated 2026."],
      check: ["QA opened the source and saw", "The page is dated December 2014. The “2026/09” in the address is just the site’s path, not a publication date."],
      after: ["After the fix", "A 2014 trade news item says it supplied tunnel lighting; that is a record about 12 years old and does not show it still does."],
      lesson: "Read the date from the page itself, not from the address. Had this been written into a company knowledge base as it was, it would have been wrong every time it was quoted.",
      second: ["Another example (the letter stage)", "In two letters the writer added a sentence describing how the recipient’s business works, which was in none of the verified facts. QA traced each sentence back to the fact list, picked them out, and the letters passed only after they were removed."],
    },
    cards: {
      no: "05", title: "Data cards",
      lead: "All from the record of this run. The numbers describe this one run, not how well the approach works.",
      items: [
        ["13", "agent runs", "researcher 3, enricher 3, QA data checks 3, writer 2, QA letter checks 2."],
        ["About 13 min", "of agent compute", "781 seconds and 178 tool calls in all. The whole run took about 67 minutes, including waits and the human gate."],
        ["27", "distinct source URLs", "Some are directories or self-published pages, which are weak evidence and one reason for the rejections."],
        ["12 → 7 → 0", "claims rejected in data checks", "Rejected 12, 7 and 0 claims over the three rounds. In the first, 10 were the same kind: a company called a distributor when no page says so."],
        ["2 / 6", "letters rejected", "Two of six rejected at the first check; all six passed after the fix."],
        ["6 / 8", "shortlist vs target", "Target 8; only 6 buyer-side companies had evidence of their role, so the target was not met."],
      ],
    },
    reflect: {
      no: "06", title: "Reflection: what goes to agents, what stays with a person",
      agentTitle: "Handed to the agents",
      agent: ["Searching and reading many web pages", "Tying each claim to a source URL", "Comparing each claim with its page", "Drafting from verified facts"],
      humanTitle: "Kept by a person",
      human: ["Setting the task and the target", "Judging whether a company is worth talking to (whether we hold the relevant certifications is not in the data, so it is unknown)", "Confirming the shortlist", "Anything that sends: once sent, it cannot be taken back"],
      why: "What can be checked against a source goes to the agent; what needs judgment, or cannot be undone, stays with a person.",
      lessonsTitle: "Three things this run taught",
      lessons: [
        "A “role” needs a page behind it: you cannot get “distributor” from a company name or a directory category.",
        "QA can be wrong too, so a person holds the last gate and there has to be a way to check twice.",
        "Write the selection criterion into the process: QA must always check it, and it cannot pass just because the other fields do.",
      ],
      limits: "This run did not reach its target, and it does not show the pipeline gives better results. What it shows is that the division of labour, the checks and the human gate let mistakes be seen before anything goes out.",
    },
    links: { title: "Next", items: [["Back to the AI Lab", "/ai-lab/?lang=en"], ["Part III: bringing it in across a company", "/ai-lab/?lang=en#part3"], ["Another work: the overseas lead-discovery engine", LEAD_URL]] },
  },
};

const $ = (id) => document.getElementById(id);
function h(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function add(parent, ...children) { parent.append(...children); return parent; }

const lang = typeof location === "undefined" ? "zh" : (new URLSearchParams(location.search).get("lang") === "en" ? "en" : "zh");
const state = { step: 0, agent: "researcher", trace: [], specs: {}, specError: false };

function parseSpec(text) {
  const m = text.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { name: "", description: "", tools: [], body: text };
  const meta = {};
  m[1].split("\n").forEach((line) => { const i = line.indexOf(":"); if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim(); });
  return { name: meta.name || "", description: meta.description || "", tools: (meta.tools || "").split(",").map((t) => t.trim()).filter(Boolean), body: m[2].trim() };
}
function clock(ms) { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
function kindOf(row) { return row.agent === "human" || row.step === 12 ? "human" : row.result === "reject" ? "reject" : row.result === "pass" ? "pass" : "na"; }

function sectionHead(x, id) {
  const wrap = h("div");
  add(wrap, h("p", "orch-no", x.no), h("h2", null, x.title), h("p", "orch-lead", x.lead));
  wrap.id = id;
  return wrap;
}

function buildArch(c) {
  const x = c.arch;
  const section = h("section", "orch-section"); section.setAttribute("aria-labelledby", "orch-arch-title");
  const head = sectionHead(x, "orch-arch-head"); head.querySelector("h2").id = "orch-arch-title";
  const flow = h("div", "orch-flow");
  const lane = (items, humanIndex, endIndex) => {
    const el = h("div", "orch-lane");
    items.forEach(([name, note], i) => {
      const node = h("div", `orch-node${i === humanIndex ? " orch-node-human" : ""}${i === endIndex ? " orch-node-end" : ""}`);
      add(node, h("strong", null, name), h("small", null, note));
      el.append(node);
      if (i < items.length - 1) { const arrow = h("span", "orch-arrow", "→"); arrow.setAttribute("aria-hidden", "true"); el.append(arrow); }
    });
    return el;
  };
  add(flow, lane(x.lane1, -1, -1), h("p", "orch-loop", x.loop), lane(x.lane2, 0, 3));
  const legend = h("ul", "orch-legend");
  [["l-agent", x.legend[0]], ["l-human", x.legend[1]], ["l-loop", x.legend[2]]].forEach(([cls, label]) => { const li = h("li"); add(li, h("span", cls), document.createTextNode(label)); legend.append(li); });
  add(section, head, flow, legend);
  return section;
}

function buildSpecs(c) {
  const x = c.specs;
  const section = h("section", "orch-section"); section.setAttribute("aria-labelledby", "orch-specs-title");
  const head = sectionHead(x, "orch-specs-head"); head.querySelector("h2").id = "orch-specs-title";
  const tabs = h("div", "orch-tabs"); tabs.setAttribute("role", "tablist");
  AGENTS.forEach((name) => {
    const b = h("button", "orch-tab", name); b.type = "button"; b.setAttribute("role", "tab"); b.id = `orch-tab-${name}`; b.dataset.agent = name;
    b.setAttribute("aria-selected", String(state.agent === name)); b.setAttribute("aria-controls", "orch-spec");
    b.addEventListener("click", () => { state.agent = name; renderSpec(c); tabs.querySelectorAll(".orch-tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.agent === name))); });
    tabs.append(b);
  });
  const spec = h("div", "orch-spec"); spec.id = "orch-spec"; spec.setAttribute("role", "tabpanel");
  add(section, head, tabs, spec, h("p", "orch-note", x.note));
  return section;
}

function renderSpec(c) {
  const x = c.specs; const panel = $("orch-spec"); if (!panel) return;
  panel.replaceChildren();
  const spec = state.specs[state.agent];
  if (!spec) { panel.append(h("p", "orch-spec-meta", state.specError ? x.failed : x.loading)); return; }
  add(panel, h("p", "orch-spec-meta", `${x.description}: ${spec.description}`), h("p", "orch-note", x.tools));
  const chips = h("ul", "orch-chips"); spec.tools.forEach((t) => chips.append(h("li", null, t)));
  const pre = h("pre", null, spec.body); pre.tabIndex = 0; pre.setAttribute("aria-label", `${state.agent}.md`);
  add(panel, chips, pre);
}

function buildTimeline(c) {
  const x = c.timeline;
  const section = h("section", "orch-section"); section.setAttribute("aria-labelledby", "orch-tl-title");
  const head = sectionHead(x, "orch-tl-head"); head.querySelector("h2").id = "orch-tl-title";
  const wrap = h("div", "orch-timeline");
  const list = h("ol", "orch-steps"); list.id = "orch-steps"; list.setAttribute("aria-label", x.list);
  const detail = h("div", "orch-detail"); detail.id = "orch-detail"; detail.setAttribute("role", "region"); detail.setAttribute("aria-live", "polite");
  add(wrap, list, detail);
  add(section, head, wrap);
  return section;
}

function renderTimeline(c) {
  const x = c.timeline; const list = $("orch-steps"); if (!list) return;
  const start = state.trace.length ? new Date(state.trace[0].ts).getTime() : 0;
  list.replaceChildren(...state.trace.map((row) => {
    const kind = kindOf(row);
    const li = h("li"); const b = h("button", "orch-step"); b.type = "button"; b.dataset.step = String(row.step);
    b.setAttribute("aria-pressed", String(row.step === state.step));
    const label = h("span", "orch-step-label"); add(label, document.createTextNode(x.steps[row.step][0]), h("small", null, `${x.step(row.step)} · ${x.agents[row.agent]}`));
    const badge = h("span", `orch-badge is-${kind === "na" ? "na" : kind}`, kind === "human" ? x.result.human : x.result[row.result === "n/a" ? "na" : row.result]);
    add(b, h("span", `orch-dot is-${kind}`), label, badge);
    b.addEventListener("click", () => { state.step = row.step; renderTimeline(c); });
    li.append(b);
    return li;
  }));
  const row = state.trace.find((r) => r.step === state.step) || state.trace[0]; if (!row) return;
  const kind = kindOf(row); const detail = $("orch-detail");
  detail.dataset.kind = kind; detail.replaceChildren();
  const [title, text] = x.steps[row.step];
  const facts = h("ul", "orch-facts");
  facts.append(h("li", null, x.agents[row.agent]));
  if (row.round) facts.append(h("li", null, x.round(row.round)));
  facts.append(h("li", null, x.at(clock(new Date(row.ts).getTime() - start))));
  if (row.seconds) facts.append(h("li", null, x.took(row.seconds)));
  if (row.toolCalls) facts.append(h("li", null, x.calls(row.toolCalls)));
  if (row.rejected) facts.append(h("li", null, x.rejected(row.rejected)));
  add(detail, h("h3", null, `${x.step(row.step)} · ${title}`), facts, h("p", null, text));
  if (row.codes?.length) { const codes = h("ul", "orch-codes"); row.codes.forEach((code) => codes.append(h("li", null, x.codes[code] || code))); detail.append(codes); }
  const nav = h("div", "orch-nav");
  const prev = h("button", null, x.prev); prev.type = "button"; prev.disabled = row.step <= state.trace[0].step;
  const next = h("button", null, x.next); next.type = "button"; next.disabled = row.step >= state.trace[state.trace.length - 1].step;
  prev.addEventListener("click", () => { state.step = Math.max(state.trace[0].step, row.step - 1); renderTimeline(c); });
  next.addEventListener("click", () => { state.step = Math.min(state.trace[state.trace.length - 1].step, row.step + 1); renderTimeline(c); });
  add(nav, prev, next); detail.append(nav);
}

function buildCase(c) {
  const x = c.qa;
  const section = h("section", "orch-section"); section.setAttribute("aria-labelledby", "orch-qa-title");
  const head = sectionHead(x, "orch-qa-head"); head.querySelector("h2").id = "orch-qa-title";
  const grid = h("div", "orch-case");
  [["before", x.before], ["check", x.check], ["after", x.after]].forEach(([k, [t, p]]) => { const col = h("div", `orch-case-col orch-case-${k}`); add(col, h("h3", null, t), h("p", null, p)); grid.append(col); });
  const second = h("div", "orch-case2"); add(second, h("strong", null, x.second[0] + (lang === "en" ? ": " : "：")), document.createTextNode(x.second[1]));
  add(section, head, grid, h("p", "orch-lesson", x.lesson), second);
  return section;
}

function buildCards(c) {
  const x = c.cards;
  const section = h("section", "orch-section"); section.setAttribute("aria-labelledby", "orch-cards-title");
  const head = sectionHead(x, "orch-cards-head"); head.querySelector("h2").id = "orch-cards-title";
  const grid = h("div", "orch-cards");
  x.items.forEach(([num, label, note]) => { const card = h("div", "orch-card"); add(card, h("span", "orch-card-num", num), h("span", "orch-card-label", label), h("p", null, note)); grid.append(card); });
  add(section, head, grid);
  return section;
}

function buildReflect(c) {
  const x = c.reflect;
  const section = h("section", "orch-section"); section.setAttribute("aria-labelledby", "orch-reflect-title");
  const wrapHead = h("div"); add(wrapHead, h("p", "orch-no", x.no), Object.assign(h("h2", null, x.title), { id: "orch-reflect-title" }));
  const split = h("div", "orch-split");
  const col = (title, items, cls) => { const d = h("div", `orch-list ${cls}`); const ul = h("ul"); items.forEach((t) => ul.append(h("li", null, t))); add(d, h("h3", null, title), ul); return d; };
  add(split, col(x.agentTitle, x.agent, "orch-list-agent"), col(x.humanTitle, x.human, "orch-list-human"));
  const lessons = h("ol", "orch-lessons"); x.lessons.forEach((t) => lessons.append(h("li", null, t)));
  add(section, wrapHead, split, h("p", "orch-why", x.why), h("h3", null, x.lessonsTitle), lessons, h("p", "orch-why", x.limits));
  return section;
}

function buildLinks(c) {
  const x = c.links;
  const section = h("section", "orch-section"); section.setAttribute("aria-label", x.title);
  const ul = h("ul", "orch-links");
  x.items.forEach(([label, href]) => { const li = h("li"); const a = h("a", null, label); a.href = href; if (href.startsWith("https://")) { a.target = "_blank"; a.rel = "noopener"; } li.append(a); ul.append(li); });
  add(section, h("p", "orch-kicker", x.title), ul);
  return section;
}

function renderPage() {
  const c = COPY[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.title = c.title;
  $("skip-link").textContent = c.skip;
  $("brand-link").href = `/ai-lab/?lang=${lang}`;
  document.querySelectorAll("[data-language-link]").forEach((link) => link.setAttribute("aria-current", String(link.dataset.languageLink === lang ? "page" : "false")));
  const hero = h("section", "orch-hero orch-hero--split");
  const heroCopy = h("div", "orch-hero-copy");
  const badges = h("ul", "orch-badges"); c.hero.badges.forEach((t) => badges.append(h("li", null, t)));
  add(heroCopy, h("p", "orch-kicker", c.hero.kicker), h("h1", null, c.hero.title), h("p", "orch-dek", c.hero.dek), h("p", "orch-dek", c.hero.brief), badges);
  const heroArt = h("img", "orch-hero-art");
  heroArt.src = "/ai-lab/orchestration/hero-800.webp";
  heroArt.srcset = "/ai-lab/orchestration/hero-800.webp 800w, /ai-lab/orchestration/hero.webp 1400w";
  heroArt.sizes = "(max-width:780px) 92vw, 350px";
  heroArt.width = 800; heroArt.height = 450; heroArt.alt = ""; heroArt.decoding = "async";
  add(hero, heroCopy, heroArt);
  $("orch-main").replaceChildren(hero, buildArch(c), buildSpecs(c), buildTimeline(c), buildCase(c), buildCards(c), buildReflect(c), buildLinks(c));
  renderSpec(c); renderTimeline(c);
}

async function load() {
  const c = COPY[lang];
  renderPage();
  try {
    const text = await (await fetch("./trace.jsonl")).text();
    state.trace = text.trim().split("\n").map((l) => JSON.parse(l));
  } catch { state.trace = []; }
  renderTimeline(c);
  await Promise.all(AGENTS.map(async (name) => {
    try { const r = await fetch(`./agents/${name}.md`); if (!r.ok) throw new Error(String(r.status)); state.specs[name] = parseSpec(await r.text()); }
    catch { state.specError = true; }
  }));
  renderSpec(c);
}

if (typeof document !== "undefined") load();
