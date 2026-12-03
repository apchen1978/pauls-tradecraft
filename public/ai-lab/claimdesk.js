// Chapter 19: the claim desk. Fixed example drafts, written as if an AI had produced them for a fictional product (the Haze Linen Curtain of the Four Pitches page).
// The desk does not keep state beyond the current page. It is a thinking framework, not legal advice: advertising rules and platform rules differ by place and by platform,
// and the real answer comes from the rules that apply, the platform's terms and the company's own policy.
export const CLAIMDESK = {
  zh: {
    no: "19",
    title: "AI 寫行銷文案，誰對真實性負責",
    opening: [
      "AI 替你起草了一批行銷內容：標題、產品頁、一支短影片，還有排好的社群貼文。",
      "哪些句子站得住？哪些要改？改成什麼才合理？",
      "資料台管的是什麼可以放進去，宣稱台管的是什麼可以說出去。說出口的人，要拿得出依據。",
    ],
    demo: "示範／範例情境。句子與影片情境都是虛構的，沿用 Four Pitches 的虛構商品與事實欄；不代表任何真實產品。各地的廣告規定與平台規則不同，這不是法律意見，實際做法以適用的規定、平台條款與公司規範為準。",
    deskTitle: "宣稱台",
    deskLead: "先選一句 AI 的草稿，再選你的判斷，看建議怎麼改。",
    itemLabel: "選一句 AI 的草稿",
    verdictLabel: "你的判斷",
    resultTitle: "這一句怎麼處理？",
    initial: "先選一句草稿，再選你的判斷。",
    factsTitle: "事實欄（這個商品真正有的）",
    facts: "亞麻棉混紡，亞麻為主；六個低彩度色；輕薄與加襯兩種厚度；冷水機洗、已預洗縮；每色 200 公尺起訂、交期 35 天；色票、批號與文件清單可索取。",
    formats: { copy: "文案", video: "影片", account: "帳號" },
    verdicts: { ok: "可以說", limit: "加限定才能說", no: "現在不能說" },
    suggestLabel: "建議",
    sameAsYou: "和你的判斷一致。",
    differs: "和你的判斷不同，看看原因。",
    whyLabel: "為什麼",
    fixLabel: "合理的修正",
    items: [
      { id: "best", format: "copy", text: "Haze 是市面上最耐用的窗簾。", verdict: "no", why: "「最」要有比較的對象與依據；事實欄裡沒有任何比較資料。", fix: "改成事實欄裡真有的一條：「亞麻棉混紡，冷水機洗，已預洗縮。」沒有依據的比較，整句拿掉。" },
      { id: "care", format: "copy", text: "已預洗縮，冷水可機洗。", verdict: "ok", why: "事實欄裡有這一條，對得上。", fix: "照用。之後規格改了，這句也要一起改。" },
      { id: "cert", format: "copy", text: "已通過國際防火認證。", verdict: "no", why: "事實欄沒有任何認證。AI 為了讓句子有說服力，常會順手補上認證、獎項或檢測。", fix: "拿掉。客人問起時，回「需要特定認證的話，請先告訴我們規格，確認後再回覆」。" },
      { id: "soft", format: "copy", text: "亞麻質地，光線透進來會柔和一些。", verdict: "limit", why: "這是質地帶來的感受，不是量過的數字。寫成感受可以；寫成「遮光率 80%」就不行。", fix: "保持感受的說法，並分清兩種厚度：輕薄款透光、加襯款較暗。不要補上沒有的數字。" },
      { id: "stat", format: "copy", text: "九成客戶回購。", verdict: "no", why: "數字是 AI 編的。沒有來源、期間與樣本，就不能說。", fix: "拿掉。等真的有資料，再寫「某段期間內，N 位客戶中有 M 位再次下單」，並附上來源。" },
      { id: "fake", format: "video", text: "AI 生成一位微笑的「客戶」說：「掛上去，客廳變漂亮了。」影片標成客戶見證。", verdict: "no", why: "這是虛構的人與假的見證，會讓觀眾以為是真客戶的真實感受。", fix: "拿掉見證的說法。要見證，請真的客戶同意後拍；要示意畫面，就改成「示意畫面，AI 製作」。" },
      { id: "scene", format: "video", text: "AI 製作的陽光客廳場景，角落標示「示意畫面，AI 製作」。", verdict: "limit", why: "標示清楚、不假裝是實拍，就可以。但窗簾的顏色與質感要貼近真品。", fix: "保留標示；用真實色票校色，並避免畫出商品沒有的功能。" },
      { id: "reply", format: "account", text: "客人在留言問：「這款可以防火嗎？」AI 自動回覆：「可以！」", verdict: "no", why: "事實欄沒有答案時，AI 傾向給一個讓人安心的答案。這樣的回覆，等於替公司承諾。", fix: "事實欄沒有的，一律回「這個我們確認後回覆你」，並交給人。把「哪些問題一定轉人工」寫成清單。" },
      { id: "post", format: "account", text: "排程貼文：「六個低彩度色，每色 200 公尺起訂。」", verdict: "ok", why: "事實欄裡有，內容一致。", fix: "照排。貼出前，仍由人看過一次。" },
    ],
    reveal: "不確定時，看這幾句話",
    wordsTitle: "三組要特別小心的詞",
    words: [
      ["「最」「第一」", "先問：跟誰比？哪一年？誰量的？三個都答不出，就不要寫。"],
      ["「保證」", "保證要有條款：保證什麼、多久、怎麼處理。沒有條款的保證，只是口號。"],
      ["「100%」「永遠」「從不」", "絕對的說法通常說太滿。加上範圍與條件。"],
    ],
    fixesTitle: "六種合理的修正",
    fixes: [
      "換成事實欄裡真有的那一條。",
      "加上條件與範圍。",
      "加上來源與期間。",
      "改成示意，並清楚標示。",
      "拿掉。",
      "交給人確認。",
    ],
    ledger: {
      title: "宣稱帳本：每一句話，都找得到依據和負責的人",
      intro: "帳本不需要很大。每一句要說出去的話，記四件事：",
      cols: ["宣稱", "依據", "誰負責", "什麼時候重新確認"],
      rows: [
        ["「冷水可機洗，已預洗縮」", "產品事實欄（製造商的保養說明）", "產品負責人", "規格有變動時"],
        ["「每色 200 公尺起訂，交期 35 天」", "報價條件（示範資料）", "業務負責人", "每季，或交期變動時"],
        ["「示意畫面，AI 製作」的客廳影片", "色票校色紀錄", "內容負責人", "換新色時"],
      ],
      takeaway: "找不到依據的句子，先不要說。找得到的，就有人能回答。",
    },
    flow: {
      title: "人與 AI 怎麼協作：三道關",
      steps: [
        ["AI 起草", "快：多個版本、不同對象、不同形式。"],
        ["對照事實欄", "人拿每一句，對照事實欄與帳本；不對的，用上面六種修正改。"],
        ["人簽核", "由說出口的人簽核，再發出。AI 負責快，人負責真。"],
      ],
      formatsTitle: "三種形式，各自的分工",
      byFormat: [
        ["文案", "AI 可以：起草多個版本、檢查有沒有太滿、改寫成不同對象的說法。", "人一定要：對照事實欄，決定哪個版本能發。"],
        ["影片", "AI 可以：起草腳本、做示意畫面與字幕。", "人一定要：標示「AI 製作」、校色，不做假見證；用到真人的臉、聲音，要先確認可以用。"],
        ["經營帳號", "AI 可以：排程、擬回覆、維持語氣一致。", "人一定要：決定哪些問題一定轉人工、定期抽查回覆；客訴由人接手。"],
      ],
      spirit: "目標不是只喊停，而是和 AI 一起，把句子改到站得住。",
    },
    closing: [
      "資料放進去的規則說清楚了，說出去的話也有人負責。",
      "同一份事實，要對不同的人說不同的話，可以看 Four Pitches；資料怎麼放，回到第 18 章資料台。",
    ],
    pitchLink: "看 Four Pitches（同一份事實，四種說法）",
    deskLink: "回到第 18 章資料台",
    bridge: "資料放進去的規則說清楚了。接下來看，AI 說出去的話，誰對真實性負責。",
    next: "說出去的話守住了。接下來看，整間公司怎麼一起用。",
  },
  en: {
    no: "19",
    title: "AI wrote the marketing copy. Who answers for the truth?",
    opening: [
      "AI has drafted a batch of marketing content: headlines, a product page, a short video and scheduled social posts.",
      "Which lines hold up? Which need changing? And what is a reasonable change?",
      "The data desk is about what may go in; the claim desk is about what may be said out loud. Whoever says it must be able to show the basis.",
    ],
    demo: "Illustrative scenario. The lines and the video situations are made up, using the fictional product and fact sheet of the Four Pitches page; they stand for no real product. Advertising rules and platform rules differ by place and by platform; this is not legal advice. The real answer comes from the rules that apply, the platform's terms and company policy.",
    deskTitle: "Claim desk",
    deskLead: "Pick one of the AI's drafts, then your own verdict, and see how it would be fixed.",
    itemLabel: "Pick a draft from the AI",
    verdictLabel: "Your verdict",
    resultTitle: "What happens to this line?",
    initial: "Pick a draft, then your verdict.",
    factsTitle: "The fact sheet (what this product really has)",
    facts: "A linen-cotton blend, mostly linen; six muted colours; a sheer and a lined weight; cold machine wash, pre-washed; 200 m per colour minimum, 35-day lead time; swatches, lot numbers and a document list on request.",
    formats: { copy: "Copy", video: "Video", account: "Account" },
    verdicts: { ok: "Fine to say", limit: "Say it with limits", no: "Not for now" },
    suggestLabel: "Suggested",
    sameAsYou: "Same as your verdict.",
    differs: "Different from your verdict; read why.",
    whyLabel: "Why",
    fixLabel: "A reasonable fix",
    items: [
      { id: "best", format: "copy", text: "Haze is the most durable curtain on the market.", verdict: "no", why: "\"Most\" needs something to compare with, and a basis; the fact sheet holds no comparison.", fix: "Change it to a line the fact sheet really has: \"A linen-cotton blend, cold machine wash, pre-washed.\" A comparison without a basis goes." },
      { id: "care", format: "copy", text: "Pre-washed, and cold machine washable.", verdict: "ok", why: "The fact sheet has this line, and it matches.", fix: "Use it as it is. If the spec changes later, this line changes with it." },
      { id: "cert", format: "copy", text: "Passed international fire certification.", verdict: "no", why: "The fact sheet lists no certificate. To make a line more convincing, AI often adds a certificate, an award or a test.", fix: "Take it out. When a customer asks, reply: \"If you need a specific certificate, tell us the spec first and we will confirm before we reply.\"" },
      { id: "soft", format: "copy", text: "A linen texture: the light comes in a little softer.", verdict: "limit", why: "This is a feeling the texture gives, not a measured number. As a feeling it is fine; as \"80% light blocking\" it is not.", fix: "Keep it as a feeling, and tell the two weights apart: the sheer lets light through, the lined one is darker. Do not add numbers you do not have." },
      { id: "stat", format: "copy", text: "Nine in ten customers reorder.", verdict: "no", why: "The number was invented by the AI. Without a source, a period and a sample, it cannot be said.", fix: "Take it out. When you really have the data, write: \"In this period, M of N customers ordered again,\" with the source." },
      { id: "fake", format: "video", text: "An AI-generated smiling \"customer\" says: \"Once it was up, my living room looked lovely.\" The video is labelled a customer testimonial.", verdict: "no", why: "A made-up person and a fake testimonial make viewers think a real customer really felt this.", fix: "Drop the testimonial label. For a testimonial, film a real customer who agreed to it; for an illustration, label it \"Illustration, made with AI\"." },
      { id: "scene", format: "video", text: "An AI-made sunny living-room scene, with \"Illustration, made with AI\" in the corner.", verdict: "limit", why: "Clearly labelled and not pretending to be filmed, it is fine. But the curtain's colour and texture must stay close to the real thing.", fix: "Keep the label; colour-check against a real swatch, and do not draw features the product does not have." },
      { id: "reply", format: "account", text: "A customer comments: \"Is this fire-resistant?\" The AI replies automatically: \"Yes!\"", verdict: "no", why: "When the fact sheet has no answer, AI leans towards a reassuring one. Such a reply promises something on the company's behalf.", fix: "Whatever is not in the fact sheet gets \"We will confirm and get back to you\" and goes to a person. Write down which questions must always go to a human." },
      { id: "post", format: "account", text: "A scheduled post: \"Six muted colours, 200 m per colour minimum.\"", verdict: "ok", why: "It is in the fact sheet, and it matches.", fix: "Schedule it. A person still reads it once before it goes out." },
    ],
    reveal: "Not sure? Read these few lines",
    wordsTitle: "Three groups of words to handle with care",
    words: [
      ["\"Most\", \"first\"", "Ask: compared with whom? In which year? Measured by whom? If you cannot answer all three, do not write it."],
      ["\"Guarantee\"", "A guarantee needs terms: what, for how long, and what happens. A guarantee with no terms is only a slogan."],
      ["\"100%\", \"always\", \"never\"", "Absolute wording usually says too much. Add a range and a condition."],
    ],
    fixesTitle: "Six reasonable fixes",
    fixes: [
      "Swap in the line the fact sheet really has.",
      "Add a condition and a range.",
      "Add a source and a period.",
      "Turn it into an illustration, clearly labelled.",
      "Take it out.",
      "Hand it to a person to confirm.",
    ],
    ledger: {
      title: "The claim ledger: every line has a basis and an owner",
      intro: "A ledger need not be big. For every line you will say out loud, note four things:",
      cols: ["Claim", "Basis", "Owner", "When to check again"],
      rows: [
        ["\"Cold machine wash, pre-washed\"", "The product fact sheet (the maker's care note)", "Product owner", "When the spec changes"],
        ["\"200 m per colour minimum, 35-day lead time\"", "The quote terms (sample data)", "Sales owner", "Each quarter, or when the lead time changes"],
        ["The living-room video marked \"Illustration, made with AI\"", "The swatch colour-check record", "Content owner", "When a new colour arrives"],
      ],
      takeaway: "A line with no basis is not said yet. A line with a basis has someone who can answer for it.",
    },
    flow: {
      title: "How people and AI work together: three gates",
      steps: [
        ["AI drafts", "Fast: many versions, for different listeners, in different forms."],
        ["Check against the fact sheet", "A person takes every line to the fact sheet and the ledger; what does not match is fixed with the six fixes above."],
        ["A person signs off", "Whoever says it signs off before it goes out. AI brings the speed, a person brings the truth."],
      ],
      formatsTitle: "Three forms, each with its own split",
      byFormat: [
        ["Copy", "AI can: draft many versions, check for anything too strong, rewrite for different listeners.", "A person must: check against the fact sheet and decide which version goes."],
        ["Video", "AI can: draft a script, make illustrative scenes and captions.", "A person must: label it \"made with AI\", check the colour, never fake a testimonial; and confirm that any real face or voice may be used."],
        ["Running an account", "AI can: schedule posts, draft replies, keep the tone steady.", "A person must: decide which questions always go to a human and spot-check replies; a complaint is handled by a person."],
      ],
      spirit: "The aim is not only to say stop, but to work with the AI until the line can stand.",
    },
    closing: [
      "The rules for what goes in are clear, and what is said out loud has an owner.",
      "For saying different things to different people from the same facts, see Four Pitches; for what goes in, go back to the data desk in chapter 18.",
    ],
    pitchLink: "See Four Pitches (one set of facts, four pitches)",
    deskLink: "Back to the data desk, chapter 18",
    bridge: "What may go in is clear. Next: who answers for the truth of what AI says out loud.",
    next: "What is said out loud is held to the facts. Next: how the whole company uses it together.",
  },
};

const $ = (id) => document.getElementById(id);
const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const picked = { item: "", verdict: "" };

function buildSection() {
  const section = element("section", "chapter deeper claimdesk");
  section.id = "c19";
  section.setAttribute("aria-labelledby", "claimdesk-title");
  const number = element("p", "no", "19");
  const title = element("h2", null, ""); title.id = "claimdesk-title";
  const opening = element("div", "claimdesk-opening"); opening.id = "claimdesk-opening";
  const demo = element("p", "demo", ""); demo.id = "claimdesk-demo";

  const desk = element("section", "claimdesk-desk"); desk.setAttribute("aria-labelledby", "claimdesk-desk-title");
  const deskTitle = element("h3", null, ""); deskTitle.id = "claimdesk-desk-title";
  const deskLead = element("p", "sub", ""); deskLead.id = "claimdesk-desk-lead";
  const facts = element("div", "claimdesk-facts"); facts.id = "claimdesk-facts";
  const itemSet = element("fieldset", "claimdesk-set");
  const itemLegend = element("legend", null, ""); itemLegend.id = "claimdesk-item-label";
  const items = element("div", "claimdesk-options"); items.id = "claimdesk-items"; items.setAttribute("role", "radiogroup"); items.setAttribute("aria-labelledby", "claimdesk-item-label");
  itemSet.append(itemLegend, items);
  const verdictSet = element("fieldset", "claimdesk-set");
  const verdictLegend = element("legend", null, ""); verdictLegend.id = "claimdesk-verdict-label";
  const verdicts = element("div", "claimdesk-options claimdesk-verdicts"); verdicts.id = "claimdesk-verdicts"; verdicts.setAttribute("role", "radiogroup"); verdicts.setAttribute("aria-labelledby", "claimdesk-verdict-label");
  verdictSet.append(verdictLegend, verdicts);
  const result = element("div", "claimdesk-result"); result.id = "claimdesk-result"; result.dataset.state = "idle";
  result.setAttribute("role", "status"); result.setAttribute("aria-live", "polite"); result.setAttribute("aria-atomic", "true");
  const resultTitle = element("h4", null, ""); resultTitle.id = "claimdesk-result-title";
  const resultBody = element("div", "claimdesk-result-body"); resultBody.id = "claimdesk-result-body";
  result.append(resultTitle, resultBody);
  desk.append(deskTitle, deskLead, facts, itemSet, verdictSet, result);

  const reveal = element("details", "access-reveal claimdesk-reveal");
  const summary = element("summary", null, ""); summary.id = "claimdesk-reveal-summary";
  const wordsTitle = element("h3", null, ""); wordsTitle.id = "claimdesk-words-title";
  const words = element("ul", "claimdesk-list"); words.id = "claimdesk-words";
  const fixesTitle = element("h3", null, ""); fixesTitle.id = "claimdesk-fixes-title";
  const fixes = element("ol", "claimdesk-fixes"); fixes.id = "claimdesk-fixes";
  reveal.append(summary, wordsTitle, words, fixesTitle, fixes);

  const ledger = element("section", "claimdesk-closing"); ledger.id = "claimdesk-ledger";
  const ledgerTitle = element("h3", null, ""); ledgerTitle.id = "claimdesk-ledger-title";
  const ledgerIntro = element("p", "sub", ""); ledgerIntro.id = "claimdesk-ledger-intro";
  const ledgerRows = element("ul", "claimdesk-ledger-rows"); ledgerRows.id = "claimdesk-ledger-rows";
  const ledgerTakeaway = element("p", "sub", ""); ledgerTakeaway.id = "claimdesk-ledger-takeaway";
  ledger.setAttribute("aria-labelledby", ledgerTitle.id);
  ledger.append(ledgerTitle, ledgerIntro, ledgerRows, ledgerTakeaway);

  const flow = element("section", "claimdesk-closing"); flow.id = "claimdesk-flow";
  const flowTitle = element("h3", null, ""); flowTitle.id = "claimdesk-flow-title";
  const flowSteps = element("ol", "claimdesk-steps"); flowSteps.id = "claimdesk-steps";
  const formatsTitle = element("h4", null, ""); formatsTitle.id = "claimdesk-formats-title";
  const byFormat = element("div", "claimdesk-formats"); byFormat.id = "claimdesk-formats";
  const spirit = element("p", "sub claimdesk-spirit", ""); spirit.id = "claimdesk-spirit";
  flow.setAttribute("aria-labelledby", flowTitle.id);
  flow.append(flowTitle, flowSteps, formatsTitle, byFormat, spirit);

  const closing = element("section", "claimdesk-closing");
  const closingBody = element("div", "claimdesk-closing-body"); closingBody.id = "claimdesk-closing-body";
  const links = element("p", "claimdesk-links"); links.id = "claimdesk-links";
  closing.append(closingBody, links);

  section.append(number, title, opening, demo, desk, reveal, ledger, flow, closing);
  return { section, items, verdicts, facts };
}

const built = typeof document === "undefined" ? null : buildSection();

function radio(name, id, value, checked, label, note, onChange) {
  const wrap = element("label", "claimdesk-option");
  const input = document.createElement("input");
  input.type = "radio"; input.name = name; input.id = id; input.value = value; input.checked = checked;
  input.addEventListener("change", onChange);
  const text = element("span", "claimdesk-option-text");
  text.append(element("strong", null, label));
  if (note) text.append(element("small", null, note));
  wrap.append(input, text);
  return wrap;
}

function renderResult(x) {
  const result = $("claimdesk-result");
  $("claimdesk-result-title").textContent = x.resultTitle;
  const body = $("claimdesk-result-body");
  const item = x.items.find((entry) => entry.id === picked.item);
  if (!item || !picked.verdict) {
    result.dataset.state = "idle";
    body.replaceChildren(element("p", null, item ? x.initial : x.initial));
    return;
  }
  result.dataset.state = item.verdict;
  const statusLine = element("p", "claimdesk-status", `${x.suggestLabel}：${x.verdicts[item.verdict]}`);
  const match = element("p", null, picked.verdict === item.verdict ? x.sameAsYou : x.differs);
  const why = element("p", null, ""); why.append(element("strong", null, `${x.whyLabel}：`), document.createTextNode(item.why));
  const fix = element("p", null, ""); fix.append(element("strong", null, `${x.fixLabel}：`), document.createTextNode(item.fix));
  body.replaceChildren(statusLine, match, why, fix);
}

function render() {
  const lang = document.documentElement.lang.startsWith("en") ? "en" : "zh";
  const x = CLAIMDESK[lang];
  const { section, items, verdicts, facts } = built;
  if (!section.isConnected) {
    const part3 = $("part3");
    const latest = $("latest");
    if (part3) part3.before(section); else if (latest) latest.before(section); else $("main")?.append(section);
  }
  $("claimdesk-title").textContent = x.title;
  $("claimdesk-opening").replaceChildren(...x.opening.map((text) => element("p", "sub", text)));
  $("claimdesk-demo").textContent = x.demo;
  $("claimdesk-desk-title").textContent = x.deskTitle;
  $("claimdesk-desk-lead").textContent = x.deskLead;
  facts.replaceChildren(element("strong", null, `${x.factsTitle}：`), document.createTextNode(x.facts));
  $("claimdesk-item-label").textContent = x.itemLabel;
  $("claimdesk-verdict-label").textContent = x.verdictLabel;
  items.replaceChildren(...x.items.map((item) => radio("claimdesk-item", `claimdesk-item-${item.id}`, item.id, picked.item === item.id, item.text, x.formats[item.format], () => { picked.item = item.id; renderResult(x); })));
  verdicts.replaceChildren(...["ok", "limit", "no"].map((key) => radio("claimdesk-verdict", `claimdesk-verdict-${key}`, key, picked.verdict === key, x.verdicts[key], "", () => { picked.verdict = key; renderResult(x); })));
  renderResult(x);
  $("claimdesk-reveal-summary").textContent = x.reveal;
  $("claimdesk-words-title").textContent = x.wordsTitle;
  $("claimdesk-words").replaceChildren(...x.words.map(([name, note]) => { const li = element("li"); li.append(element("strong", null, name), document.createTextNode(` · ${note}`)); return li; }));
  $("claimdesk-fixes-title").textContent = x.fixesTitle;
  $("claimdesk-fixes").replaceChildren(...x.fixes.map((text) => element("li", null, text)));
  $("claimdesk-ledger-title").textContent = x.ledger.title;
  $("claimdesk-ledger-intro").textContent = `${x.ledger.intro}${x.ledger.cols.join(" / ")}`;
  $("claimdesk-ledger-rows").replaceChildren(...x.ledger.rows.map((row) => {
    const li = element("li");
    row.forEach((cell, index) => { const part = element("span", "claimdesk-cell"); part.append(element("small", null, x.ledger.cols[index]), element("b", null, cell)); li.append(part); });
    return li;
  }));
  $("claimdesk-ledger-takeaway").textContent = x.ledger.takeaway;
  $("claimdesk-flow-title").textContent = x.flow.title;
  $("claimdesk-steps").replaceChildren(...x.flow.steps.map(([label, text]) => { const li = element("li"); li.append(element("strong", null, label), document.createTextNode(` · ${text}`)); return li; }));
  $("claimdesk-formats-title").textContent = x.flow.formatsTitle;
  $("claimdesk-formats").replaceChildren(...x.flow.byFormat.map(([name, ai, human]) => { const card = element("div", "claimdesk-format"); card.append(element("strong", null, name), element("p", null, ai), element("p", null, human)); return card; }));
  $("claimdesk-spirit").textContent = x.flow.spirit;
  $("claimdesk-closing-body").replaceChildren(...x.closing.map((text) => element("p", "sub", text)));
  const pitch = element("a", null, x.pitchLink); pitch.href = `/prototype/four-pitches/?lang=${lang}`;
  const desk = element("a", null, x.deskLink); desk.href = "#c18";
  $("claimdesk-links").replaceChildren(pitch, document.createTextNode(" · "), desk);

  // the hand-overs: from chapter 18 into this one, and from this one into Part III
  const chapter18 = $("c18");
  if (chapter18) {
    let bridge = $("c18-to-c19");
    if (!bridge) { bridge = element("p", "sub chapter-bridge"); bridge.id = "c18-to-c19"; chapter18.append(bridge); }
    bridge.textContent = x.bridge;
  }
  let next = $("c19-to-part3");
  if (!next) { next = element("p", "sub chapter-bridge"); next.id = "c19-to-part3"; section.append(next); }
  next.textContent = x.next;
}

if (built) {
  render();
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) document.querySelectorAll(".rail-dot").forEach((link) => link.classList.toggle("on", link.dataset.target === "c19"));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    observer.observe(built.section);
  }
}
