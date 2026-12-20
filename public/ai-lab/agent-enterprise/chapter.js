const COPY = {
  zh: {
    skip: "跳至內容", back: "返回 AI Lab", kicker: "AI Lab · 2027 特別章節",
    title: "企業如何把工作交給 Agent？",
    lead: "先拿一筆訂單試手：客戶要 300 個摺疊寵物水碗，三色各 100 個。你手上有兩份資料，但起訂量寫得不一樣。",
    demo: "示範／合成資料，成效未驗證。不叫用即時模型，不寄信、不下單。",
    evidenceStep: "01 · 看證據", caseTitle: "同一個品項，兩種起訂量",
    docA: "A · 商品目錄 v1", ruleA: "混色合計 300 個", calcA: "100 + 100 + 100 = 300，照這份文件可以往下查。",
    docB: "B · 報價附件 v2", ruleB: "每色至少 300 個", calcB: "3 × 300 = 900，照這份文件每色都不夠。",
    question: "02 · 換你判斷：現在怎麼回客戶？",
    accept: "先答應客戶", review: "標待查，先核對", reject: "直接拒單",
    decisionStep: "Agent 的建議", status: "待查 · 先不要承諾",
    reasoning: {
      accept: "目錄看起來可行，但附件的條件不一樣。直接答應，可能把每色 100 個當成工廠已同意。",
      review: "先核對是對的。保留兩份文件及版本，不能只看數字，也不能只因 v2 比較新就當它適用這筆訂單。",
      reject: "還不必拒單。附件寫每色 300，但目錄容許混色；先查清哪一條適用，才不會錯過可做的單。"
    },
    draftTitle: "交業務覆核的查證問題",
    draft: "這個摺疊水碗，三色各 100 個能合併成一筆 300 個試單嗎？目前適用的是混色合計，還是每色分開計算？請提供適用版本及生效日。",
    followTitle: "03 · 試看工廠怎麼回",
    total: "書面確認：混色合計 300 個", color: "書面確認：每色至少 150 個",
    human: "留給人覆核",
    answers: {
      total: ["起訂量符合，還不能接單", "三色各 100 個，共 300 個，符合這份書面條件。業務還要確認價格、產能和交期，經負責人核准才能承諾。"],
      color: ["起訂量不符，請業務改提案", "每色需要至少 150 個，現有三色各 100 個，最低得改成 450 個。交業務和買家討論調整顏色或數量，不自動改單。"]
    },
    reset: "重做一次", principlesTitle: "把這次試玩變成團隊的五個工作規則",
    principles: [
      ["重設工作", "把比對文件交給 Agent，把對外承諾留給業務。"],
      ["固定查核", "每筆詢價都檢查品項、顏色、數量和適用版本。"],
      ["備好資料", "把詢價、目錄、報價附件和適用日期放在同一份交接單。"],
      ["委派與驗收", "讓另一位同事只看交接單就能說出衝突、下一個要問的問題，以及誰要接手。"],
      ["治理與最小權限", "Agent 只讀指定資料、只擬問題；業務核對後才對外發訊，負責人核准後才承諾。"]
    ], radar: "回 TradeRadar 試其他供貨條件 →", modeDark: "深色", modePaper: "暖紙",
  },
  en: {
    skip: "Skip to content", back: "Back to AI Lab", kicker: "AI Lab · 2027 special chapter",
    title: "How should a business hand work to an agent?",
    lead: "Try one order first. A buyer wants 300 collapsible pet bowls: 100 in each of three colours. You have two documents, and they give different minimums.",
    demo: "Demo · Synthetic data · Outcomes unverified. No live model, emails or orders.",
    evidenceStep: "01 · Read the evidence", caseTitle: "One product, two minimum order rules",
    docA: "A · Product catalogue v1", ruleA: "300 total, mixed colours", calcA: "100 + 100 + 100 = 300. Under this rule, the order clears this check.",
    docB: "B · Quote attachment v2", ruleB: "At least 300 per colour", calcB: "3 × 300 = 900. Under this rule, each colour falls short.",
    question: "02 · Your call: What would you tell the buyer?",
    accept: "Say yes now", review: "Hold and verify", reject: "Decline the order",
    decisionStep: "Agent recommendation", status: "Pending verification · Don’t commit",
    reasoning: {
      accept: "The catalogue looks promising, but the attachment gives another rule. Saying yes treats 100 per colour as an arrangement the factory has already accepted.",
      review: "Right call. Keep both documents and their version numbers. The newer attachment does not automatically apply to this order.",
      reject: "It is too early to decline. The attachment says 300 per colour, but the catalogue allows mixed colours. Verify which rule applies before turning the buyer away."
    },
    draftTitle: "Verification question for sales to review",
    draft: "Can we combine 100 units of each of three colours into a trial order of 300 for this bowl? Does the current minimum apply across all colours or to each colour separately? Please confirm the applicable version and effective date.",
    followTitle: "03 · Try two possible factory replies",
    total: "Written confirmation: 300 mixed", color: "Written confirmation: 150 per colour",
    human: "For a person to review",
    answers: {
      total: ["Minimum met. The order is not approved.", "100 in each of three colours makes 300 and meets the written minimum. Sales still checks price, capacity, and delivery before a decision-maker authorizes a commitment."],
      color: ["Minimum not met. Ask sales to revise the proposal.", "The factory requires 150 in each colour. With three colours, the minimum is 450, not 300. Sales can discuss fewer colours or a different quantity with the buyer. The agent does not change the order."]
    },
    reset: "Try again", principlesTitle: "Turn this exercise into five team rules",
    principles: [
      ["Redesign the task", "Give the agent document comparison, not authority to make commitments."],
      ["Make the check routine", "Check the item, colours, quantities, and applicable version on each enquiry."],
      ["Prepare the evidence", "Keep the enquiry, catalogue, quote attachment, and effective dates in one handoff."],
      ["Delegate and verify", "A colleague should be able to name the conflict, the next question, and who takes over from the handoff alone."],
      ["Limit access and authority", "Let the agent read approved documents and draft questions only. Sales reviews before sending; a decision-maker approves commitments."]
    ], radar: "Try other supply conditions in TradeRadar →", modeDark: "Dark", modePaper: "Paper",
  },
};

const state = {
  lang: new URL(location.href).searchParams.get("lang") === "en" ? "en" : "zh",
  choice: null,
  answer: null,
  theme: "paper",
};
try {
  if (localStorage.getItem("ailab.reading.theme") === "dark") state.theme = "dark";
} catch {
  // Storage can be disabled; the exercise still works.
}

const byId = (id) => document.getElementById(id);
const setText = (id, value) => { byId(id).textContent = value; };
const langButtons = [...document.querySelectorAll("[data-lang]")];
const choiceButtons = [...document.querySelectorAll("[data-choice]")];
const answerButtons = [...document.querySelectorAll("[data-answer]")];

function renderAnswers() {
  const copy = COPY[state.lang];
  byId("feedback").hidden = state.choice === null;
  byId("followup").hidden = state.choice === null;
  byId("reply").hidden = state.answer === null;
  choiceButtons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.choice === state.choice)));
  answerButtons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.answer === state.answer)));
  setText("feedback-text", state.choice ? copy.reasoning[state.choice] : "");
  const reply = state.answer ? copy.answers[state.answer] : ["", ""];
  setText("reply-title", reply[0]);
  setText("reply-body", reply[1]);
}

function renderTheme() {
  const dark = state.theme === "dark";
  document.documentElement.dataset.theme = state.theme;
  byId("mode").setAttribute("aria-pressed", String(dark));
  const copy = COPY[state.lang];
  setText("mode", dark ? copy.modePaper : copy.modeDark);
  byId("mode").setAttribute("aria-label", state.lang === "en" ? "Dark theme" : "深色閱讀模式");
}

function renderLanguage() {
  const copy = COPY[state.lang];
  document.documentElement.lang = state.lang === "en" ? "en" : "zh-Hant";
  document.title = copy.title + " | AI Lab";
  for (const el of document.querySelectorAll("[data-copy]")) {
    if (Object.hasOwn(copy, el.dataset.copy)) el.textContent = copy[el.dataset.copy];
  }
  langButtons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
  byId("languages").setAttribute("aria-label", state.lang === "en" ? "Language" : "語言");
  byId("lab-return").href = "../?lang=" + state.lang + "#agent-enterprise-entry";
  byId("radar").href = "/prototype/trade-radar/?lang=" + state.lang;
  byId("principles-list").replaceChildren(...copy.principles.map(([label, body]) => {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = label + (state.lang === "zh" ? "：" : ": ");
    li.append(strong, body);
    return li;
  }));
  renderTheme();
  renderAnswers();
}

langButtons.forEach(button => button.addEventListener("click", () => {
  state.lang = button.dataset.lang;
  const url = new URL(location.href);
  url.searchParams.set("lang", state.lang);
  history.replaceState(null, "", url);
  renderLanguage();
}));
choiceButtons.forEach(button => button.addEventListener("click", () => {
  state.choice = button.dataset.choice;
  state.answer = null;
  renderAnswers();
}));
answerButtons.forEach(button => button.addEventListener("click", () => {
  if (!state.choice) return;
  state.answer = button.dataset.answer;
  renderAnswers();
}));
byId("reset").addEventListener("click", () => {
  state.choice = null;
  state.answer = null;
  renderAnswers();
  choiceButtons[0].focus();
});
byId("mode").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "paper" : "dark";
  try { localStorage.setItem("ailab.reading.theme", state.theme); } catch {}
  renderTheme();
});

renderLanguage();
byId("choices").hidden = false;
