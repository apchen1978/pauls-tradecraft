// A record of one real run, with company names removed. It shows what happened, including the failures, and claims no outcome.
// The trace is read from trace.jsonl and the four specs from agents/*.md, as used in the run.
// First-visit reading order (Paul 2026-12-19, same pattern as the other four top works): a short guide,
// the 30-second result up front, plain role names, and the raw English specs kept for technical readers at the end.
import { buildReplay } from "./replay.js?v=3";

const LEAD_URL = "https://apchen1978.github.io/overseas-lead-discovery-demo/";
const AGENTS = ["researcher", "enricher", "qa", "writer"];
const GUIDE_SEEN_KEY = "orch-guide-seen";
// Anthropic, 2026-10-22: when to fold subagents into the main agent loop. Section 06 applies it to this run (Paul 2026-12-19).
const FOLD_URL = "https://www.claude.com/resources/articles/building-agents-when-to-fold-subagents-into-your-main-agent-loop";

export const COPY = {
  zh: {
    title: "多 agent 實錄：四個 AI 分工找海外經銷商 · AI 協作實驗室",
    skip: "跳至內容",
    hero: {
      kicker: "AI 協作實驗室 · 多 agent 實錄",
      title: "多 agent 實錄：讓四個 AI 分工找海外經銷商",
      dek: "四個 AI 助手（agent）各管一段：找公司、補資料、查核、寫信草稿。每一句說法都要附來源網址，查核不過就退回重做；名單由人確認，信一封都沒寄。這一頁照實記錄這一次發生的事，包含失敗的地方。",
      brief: "這次的題目：品類是工業用 LED 照明，市場是阿聯酋，目標是 8 家經銷商或系統整合商。",
      badges: ["真實執行的紀錄，不是示範", "公司名稱已匿名", "不代表任何成效"],
      summaryTitle: "30 秒看結論",
      summary: [
        "8 家通過資料查核，負責人只留下有買方角色證據的 6 家。",
        "第一輪有 12 條說法被退，大多是把公司寫成「經銷商」，卻沒有任何網頁這樣說。",
        "6 封首次聯絡信都只是草稿，由人確認名單後才寫，最後一封也沒有寄出。",
      ],
    },
    guide: {
      open: "第一次來？30 秒看懂這頁",
      kicker: "使用導覽",
      title: "30 秒看懂這頁",
      answer: "這頁回答一個問題：讓幾個 AI 分工幫你找海外客戶，結果能信到什麼程度？哪些事一定要人自己決定？答案來自一次真的跑過的紀錄，不是示範。",
      stepsTitle: "照這 5 段看",
      steps: [
        "01 分工圖：四個 AI 助手各做一段，人站在哪一關。",
        "02 一步一步看：它怎麼被退件、重做，最後停下來等人確認。",
        "03 抓錯實例：一句看似合理的話，打開來源才發現是 12 年前的舊聞。",
        "04、05 數字與反思：哪些交給 AI，哪些留給人。",
        "06 如果重做一次：為什麼 AI 助手不是越多越好，哪些角色該合併、哪些該留著。",
      ],
      termsTitle: "幾個名詞",
      terms: [
        ["AI 助手（agent）", "會自己搜尋、讀網頁，照一份規格書做事的 AI。"],
        ["總管", "把工作按順序交給各個助手、決定要不要退回重做的那一個 AI。"],
        ["查核（QA）", "逐條打開來源網頁，核對它是否真的支持那句話。"],
        ["人工關卡", "流程在這裡停下來，等負責人確認才往下走。"],
      ],
      note: "這是一次真實執行的紀錄，公司名稱已匿名。數字只描述這一次，不代表成效。信件只是草稿，沒有寄出。",
      start: "從分工圖開始",
      timeline: "直接看一步一步",
      close: "關閉導覽",
    },
    arch: {
      no: "01", title: "分工圖：誰做什麼、人在哪一關",
      lead: "一個總管 AI 按順序把工作交給四個 AI 助手，並在每一步留下紀錄。",
      lane1: [
        ["題目", "品類、市場、要找幾家"],
        ["搜尋員", "找出公司，每條說法都附來源網址。"],
        ["補充員", "補上規模、產品線和適不適合，並標出有多確定。"],
        ["查核員", "逐條打開來源，核對它是否真的支持那句話。"],
      ],
      loop: "查核沒過 → 退回搜尋員重做，最多 2 次；通過才往下。",
      lane2: [
        ["人工關卡", "負責人確認短名單，才往下走。"],
        ["撰稿員", "只用查核通過的事實，寫英文首次聯絡信草稿。"],
        ["查核員", "逐句核對信裡的事實。"],
        ["草稿", "不寄出。"],
      ],
      legend: ["AI 助手", "人", "退回重做"],
    },
    rethink: {
      no: "06", title: "如果重做一次：五個 AI 角色，收成一個主助手加一個查核員",
      lead: "這次用了五個 AI 角色：總管加四個助手。讀了 Anthropic 2026 年 10 月的建議後，我們重新檢查哪些該拆開、哪些該收回同一個主 AI 助手。這是下一版的調整方向，還沒有實際跑過。",
      myTitle: "Paul 的經驗：AI 助手開得多，不等於比較厲害",
      my: "網路上常把「一個人能調度多少個 agent」當成 AI 實力的指標。我同時與多家廠牌的 agent 協作過，體會是：agent 可以平行產出，人的判斷卻是單線的，每多一個 agent，就多一份交代、審閱與確認可信度的工作。一線工程師的經驗也相近，能同時看住的大約三、四條，真正拉開差距的是先讓一個 agent 的產出值得信任，再談擴張。因此我更認同 Anthropic 的做法：一個主 agent 帶著技能從頭做到尾，只在平行搜尋、獨立查核這類真正需要的地方才拆出去。",
      ruleTitle: "怎麼判斷要不要拆",
      rule: "Anthropic 的建議是：先讓一個主 AI 助手從頭做到尾，各段做法寫成需要時才打開的「技能」。只有三種情況值得另外分出一個助手：好幾條搜尋可以同時進行、某一段和其他部分幾乎不用互相交代、需要從外面獨立查核。常常前後接力、碰同一份資料的角色，最先該合併。",
      tableTitle: "這次的五個角色，各自怎麼調",
      labels: { keep: "保留拆開", fold: "併入主助手", become: "變成主助手" },
      roles: [
        ["總管", "become", "它本來就在按順序交辦、決定要不要退回重做。下一版由它直接做完各段，少掉每一次的交接。"],
        ["搜尋員", "fold", "三輪都是搜尋員一做完，馬上交給補充員，兩邊處理同一份公司名單。併成主助手的「找公司」技能。例外：一次要找好幾個市場時，每個市場可以各開一個搜尋助手同時找，各自交回一份精簡名單。"],
        ["補充員", "fold", "永遠緊接在搜尋後面，改的是同一份名單；搜尋重做一次，它也得跟著重補一次。併成「補資料」技能。"],
        ["查核員", "keep", "查核要從外面看：它只拿到說法和來源網址，不知道前面是怎麼寫出來的，比較不會被說服。這次第一輪被退的 12 條，就是它抓到的。"],
        ["撰稿員", "fold", "它只能用查核通過的事實，而這份清單主助手手上本來就有；拆開只是多一次交接。併成「寫信草稿」技能，信件還是交給獨立的查核員逐句核對。"],
      ],
      toolsTitle: "硬規則交給系統守，不只靠交代",
      toolsLead: "這次的邊界主要靠規格書和指令約束（見第 07 段）。下一版改成：",
      tools: ["沒有來源網址的說法，存不進名單。", "最多退回重做 2 次，花費也設上限；到了就停下來回報。", "負責人確認名單之前，寫信的功能不開放；寄信的功能根本不給。"],
      testTitle: "怎麼確認改了沒有變差",
      test: ["先準備約 10 個題目（不同品類和市場，包含這次的阿聯酋照明），每題至少跑兩次。", "記下每次的結果：被退的說法有幾條、站得住的公司有幾家、有沒有違反任何規則。", "一次只併一個角色，先把補充員併進搜尋；結果沒有變差才保留，變差就維持拆開。"],
      note: "建議出自 Anthropic 的文章，說法來自 AI 公司本身，請一併納入判斷。這一段只是把它套到這一次的紀錄上；新版本還沒有跑過，不代表成效。",
      source: "讀 Anthropic 原文（英文）",
    },
    specs: {
      no: "07", title: "給技術人看：四個 AI 助手的規格書",
      lead: "這次實際使用的規格檔，英文原文照錄。每個助手只拿到完成工作需要的工具。",
      toggle: "展開四份規格書（英文原文）",
      tabs: { researcher: "搜尋員", enricher: "補充員", qa: "查核員", writer: "撰稿員" },
      tools: "工具", description: "職責",
      note: "這次的邊界主要靠規格與指令約束，不是系統強制。",
      loading: "讀取中…", failed: "這份規格暫時讀不到。",
    },
    timeline: {
      no: "02", title: "一步一步看：這次實際發生了什麼",
      lead: "資料來自這次執行的紀錄檔（已匿名），共 18 步。點一步，看發生了什麼。",
      list: "步驟", prev: "上一步", next: "下一步",
      step: (n) => `第 ${n} 步`, round: (n) => `第 ${n} 輪`,
      at: (s) => `開始後 ${s}`, took: (s) => `AI 用了 ${s} 秒`, calls: (n) => `${n} 次工具操作`,
      rejected: (n) => `${n} 條被退`, result: { pass: "通過", reject: "退件", na: "完成", human: "人工" },
      agents: { orchestrator: "總管", researcher: "搜尋員", enricher: "補充員", qa: "查核員", "qa-letter": "信件查核", writer: "撰稿員", human: "負責人" },
      codes: {
        inference_as_fact: "把推測當成事實", page_contradicts: "頁面與說法不符", overstated: "說得比來源更強",
        claim_not_on_page: "頁面上找不到", invented_in_letter: "信裡憑空加的說法",
        placeholder_presupposes_fact: "占位符預設了不存在的事實", target_not_met: "目標還沒達到",
      },
      steps: [
        ["開始", "給定題目，載入四個 AI 助手的規格書。"],
        ["搜尋員找出候選", "找出 12 家候選公司，每條說法附來源網址。"],
        ["補充員補資料", "補上規模、產品線與適不適合，並標出有多確定。"],
        ["第一次查核", "逐條打開來源：12 條說法被退。其中 10 條是同一類：把公司寫成「經銷商」，但沒有任何頁面這樣說。"],
        ["總管退回重做", "「經銷商或整合商」正是選取條件，不能因為其他欄位都過就放行。退回搜尋員重做（第 1 次）。"],
        ["搜尋員重做", "丟掉只靠目錄頁的候選，改找有自家官網的公司，並要求每家都要有一條「角色」說法出自公司自己的頁面。"],
        ["補充員重新補資料", "依公司官網重新補充規模與產品線。"],
        ["第二次查核", "4 家公司被退，原因包括日期、措辭，以及適配等級（見下方實例）。"],
        ["總管再退回", "目標還差：有角色證據的買方型公司只有 5 家。進入最後一次重做。"],
        ["搜尋員最後一次重做", "修正被退的說法，再找新的公司；只找到 3 家新的。"],
        ["補充員更新", "更新受影響的公司，並降低一家的適配等級：它自稱製造商，較像競爭者而不是買家。"],
        ["第三次查核", "8 家全部通過。"],
        ["人工關卡：暫停", "把短名單交給負責人確認。目標 8 家，實際有角色證據的是 6 家。"],
        ["負責人確認", "6 家進入下一步；其餘因角色不明或自稱製造商而排除。"],
        ["撰稿員寫草稿", "為 6 家各寫一封英文首次聯絡信草稿，只能用查核通過的事實。本頁不展示信件內容。"],
        ["查核信件", "2 封信各有一句沒有依據的說法被退；另外所有信件的占位符，預設了我們有某種文件。"],
        ["撰稿員修改", "刪掉沒有依據的句子，把占位符改成不預設任何事實的寫法。"],
        ["信件複查", "6 封全部通過。仍然只是草稿，沒有寄出。"],
      ],
    },
    qa: {
      no: "03", title: "查核抓到的錯：一個前後對照",
      lead: "同一句話，在搜尋員、查核員、修正後三個階段看起來是這樣。",
      before: ["搜尋員寫的", "Company A 曾為兩個隧道工程供應照明。來源：一篇貿易新聞，標為 2026 年。"],
      check: ["查核員打開來源看到", "頁面日期是 2014 年 12 月。網址裡的「2026/09」只是網站的路徑，不是發布日期。"],
      after: ["修正後", "一篇 2014 年的貿易新聞提過它供應隧道照明；這是約 12 年前的紀錄，不能證明現在仍在供應。"],
      lesson: "來源的日期要看頁面本身，不要看網址。如果這句直接寫進公司的知識庫，之後每次被引用都會再錯一次。",
      second: ["另一個例子（信件階段）", "撰稿員在兩封信裡各加了一句描述收信公司怎麼做生意的話，不在任何已核實的事實裡。查核員逐句對照事實清單把它們挑出來，刪掉之後才通過。"],
    },
    cards: {
      no: "04", title: "這一次的數字",
      lead: "8 家通過資料查核，負責人只留下有買方角色證據的 6 家。以下數字只描述這次執行，不代表普遍成效。",
      items: [
        ["13", "次 AI 助手執行", "搜尋員 3、補充員 3、資料查核 3、撰稿員 2、信件查核 2。"],
        ["約 13 分鐘", "AI 實際工作時間", "共 781 秒、178 次工具操作（搜尋、開網頁等）。從開始到結束約 67 分鐘，包含等待與人工關卡。"],
        ["27", "個不同的來源網址", "其中有些是目錄與自行發布的頁面，證據力弱，也是被退件的原因之一。"],
        ["12 → 7 → 0", "資料查核被退的說法", "三輪依序被退 12、7、0 條。第一輪有 10 條屬同一類：把公司寫成經銷商，但沒有頁面這樣說。"],
        ["2 / 6", "封信被退", "第一次核對 6 封中 2 封被退，修改後 6 封全過。"],
        ["6 / 8", "家：短名單對目標", "目標 8 家，有角色證據的買方型公司只有 6 家，沒有湊滿。"],
      ],
    },
    reflect: {
      no: "05", title: "反思：哪些交給 AI，哪些留給人",
      agentTitle: "交給 AI 助手",
      agent: ["搜尋並閱讀大量網頁", "把每個說法連到來源網址", "比對說法與頁面", "依核實過的事實起草"],
      humanTitle: "留給自己",
      human: ["決定題目與目標", "判斷一家公司值不值得談（我方有沒有相關認證，資料裡沒有，就是未知）", "確認短名單", "任何寄出的動作：寄出就收不回來"],
      why: "可以被來源核對的，交給 AI；需要判斷、或做了就收不回來的，留給人。",
      lessonsTitle: "這次學到三件事",
      lessons: [
        "「角色」要有頁面佐證：不能從公司名稱或目錄分類推出「經銷商」。",
        "查核員也會判斷錯誤，所以最後要有人把關，也要能二次核對。",
        "把選取條件寫進流程：它必須是查核一定要檢查的欄位，不能因為其他欄位都過就放行。",
      ],
      limits: "這次沒有達成目標，也沒有證明這套流程會帶來更好的結果。它展示的是：分工、查核與人工關卡，讓錯誤在寄出之前就被看見。",
    },
    links: { title: "接著看", items: [["回作品集", "/?lang=zh#multi-agent-run"], ["回到 AI 協作實驗室", "/ai-lab/?lang=zh"], ["第三部：整間公司怎麼一起導入", "/ai-lab/?lang=zh#part3"], ["看另一個作品：搜尋海外客戶的引擎", LEAD_URL]] },
  },
  en: {
    title: "Multi-agent run: four AI agents split the search for overseas distributors · AI Lab",
    skip: "Skip to content",
    hero: {
      kicker: "AI LAB · A REAL MULTI-AGENT RUN",
      title: "A multi-agent run: four AI agents split the search for overseas distributors",
      dek: "Four AI agents each take one part: find companies, add detail, check, draft a letter. Every claim needs a source address, and anything that fails the check goes back to be redone. A person confirms the shortlist, and not one letter was sent. This page records what actually happened this time, failures included.",
      brief: "The task this time: industrial LED lighting, in the UAE, aiming for 8 distributors or system integrators.",
      badges: ["A record of a real run, not a demo", "Company names removed", "Not a claim about results"],
      summaryTitle: "The result in 30 seconds",
      summary: [
        "Eight companies passed the data checks. The decision-maker kept the six with evidence of a buying role.",
        "12 claims were rejected in the first round, mostly companies called a “distributor” when no web page says so.",
        "The 6 first-contact letters are drafts only, written after a person confirmed the shortlist, and none was sent.",
      ],
    },
    guide: {
      open: "New here? Read this page in 30 seconds",
      kicker: "Quick guide",
      title: "Read this page in 30 seconds",
      answer: "This page answers one question: if a few AI agents split the work of finding overseas customers, how far can you trust the result, and what must a person still decide? The answer comes from one run that really happened, not a demo.",
      stepsTitle: "Read it in 5 parts",
      steps: [
        "01 Who does what: four AI agents each do one part, and where the person sits.",
        "02 Step by step: how the work was rejected, redone, and finally stopped to wait for a person.",
        "03 A real catch: a claim that looked fine turned out, once the source was opened, to be 12-year-old news.",
        "04 and 05 Numbers and reflection: what goes to AI, what stays with a person.",
        "06 If we ran it again: why more agents isn't better, and which roles should merge or stay separate.",
      ],
      termsTitle: "A few terms",
      terms: [
        ["AI agent", "An AI that searches, reads web pages and works to a written spec on its own."],
        ["Orchestrator", "The AI that hands the work to each agent in order and decides whether to send it back."],
        ["Check (QA)", "Opening each source page to see whether it really supports the claim."],
        ["Human gate", "The run stops here until the decision-maker confirms."],
      ],
      note: "This is a record of one real run, with company names removed. The numbers describe this one run, not results. The letters are drafts only; nothing was sent.",
      start: "Start with who does what",
      timeline: "Go straight to step by step",
      close: "Close guide",
    },
    arch: {
      no: "01", title: "Who does what, and where the person sits",
      lead: "An orchestrator AI hands the work to four AI agents in order, and keeps a record at every step.",
      lane1: [
        ["The task", "Category, market, how many to find"],
        ["Researcher", "Finds companies; every claim carries a source address."],
        ["Enricher", "Adds size, product lines and fit, with how sure it is."],
        ["Checker", "Opens each source and checks it really supports the claim."],
      ],
      loop: "Fails the check → back to the researcher, up to 2 times; only passes move on.",
      lane2: [
        ["Human gate", "The decision-maker confirms the shortlist before anything continues."],
        ["Writer", "Drafts a first-contact email in English, using only checked facts."],
        ["Checker", "Checks the facts in each letter, sentence by sentence."],
        ["Drafts", "Not sent."],
      ],
      legend: ["AI agent", "person", "sent back"],
    },
    rethink: {
      no: "06", title: "If we ran it again: five AI roles, folded into one main agent plus one checker",
      lead: "This run used five AI roles: an orchestrator and four agents. After reading Anthropic's October 2026 guidance, we checked again which roles should stay separate and which should fold back into one main AI agent. This is the direction for the next version; it has not been run yet.",
      myTitle: "Paul's experience: more agents doesn't mean more capable",
      my: "Online, how many agents one person can orchestrate is often treated as the measure of AI skill. I have worked with agents from several vendors at the same time, and what I learned is this: agents can produce in parallel, but human judgment runs one thing at a time. Every extra agent adds more briefing, more reviewing and more checking whether its output can be trusted. Front-line engineers report much the same: about three or four streams is what one person can keep an eye on. What really sets people apart is first making one agent's output worth trusting, and only then scaling up. That is why I lean toward Anthropic's approach: one main agent with skills that works from start to finish, splitting work off only where it is truly needed, such as parallel search or an independent check.",
      ruleTitle: "How to decide whether to split",
      rule: "Anthropic's advice: start with one main agent that works from start to finish, with each part of the method written as a skill it opens only when needed. Only three cases justify a separate agent: several searches that can run at the same time, a part that needs almost nothing from the rest, or a check that has to come from outside. Roles that keep handing work to each other, or touch the same data, are the first to merge.",
      tableTitle: "The five roles in this run, and what changes",
      labels: { keep: "Stays separate", fold: "Folds into the main agent", become: "Becomes the main agent" },
      roles: [
        ["Orchestrator", "become", "It already hands out the work in order and decides what goes back. In the next version it does each part itself, and every hand-off disappears."],
        ["Researcher", "fold", "In all three rounds the researcher handed straight to the enricher, and both worked on the same company list. It becomes the main agent's “find companies” skill. The exception: when several markets are searched at once, each market can get its own search agent running at the same time, each returning a short list."],
        ["Enricher", "fold", "It always runs right after the search and edits the same list; every time the search is redone, it has to redo its part too. It becomes the “add detail” skill."],
        ["Checker", "keep", "A check has to come from outside: it gets only the claim and the source address, not how the claim was written, so it is harder to talk round. It caught the 12 claims rejected in the first round."],
        ["Writer", "fold", "It may use only checked facts, and the main agent already holds that list; a separate writer only adds a hand-off. It becomes the “draft a letter” skill, and the letters still go to the independent checker, sentence by sentence."],
      ],
      toolsTitle: "Hard rules held by the system, not just by instructions",
      toolsLead: "In this run the boundaries were held mainly by the specs and instructions (see section 07). In the next version:",
      tools: ["A claim without a source address cannot be saved to the list.", "At most 2 rounds of rework, and a spending cap; when either is reached, it stops and reports.", "Until the decision-maker confirms the list, letter drafting stays locked; there is no sending tool at all."],
      testTitle: "How we'll check the change doesn't make it worse",
      test: ["Prepare about 10 tasks (different products and markets, including this run's UAE lighting), and run each at least twice.", "Record each result: how many claims were rejected, how many companies held up, and whether any rule was broken.", "Fold one role at a time, starting with the enricher into the search; keep the change only if results don't get worse, otherwise keep the roles separate."],
      note: "The advice comes from Anthropic's article; it is the AI maker's own view, so weigh that accordingly. This section only applies it to this one run; the new version hasn't been run, and this is not a claim about results.",
      source: "Read Anthropic's article",
    },
    specs: {
      no: "07", title: "For technical readers: the four agents’ specs",
      lead: "These are the spec files actually used, reproduced as they are. Each agent gets only the tools its job needs.",
      toggle: "Show the four spec files",
      tabs: { researcher: "researcher", enricher: "enricher", qa: "qa", writer: "writer" },
      tools: "Tools", description: "Job",
      note: "In this run the boundaries were held mainly by the specs and instructions, not enforced by the system.",
      loading: "Loading…", failed: "This spec cannot be read right now.",
    },
    timeline: {
      no: "02", title: "Step by step: what actually happened",
      lead: "The data comes from the log of this run (names removed), 18 steps in all. Pick a step to see what happened.",
      list: "Steps", prev: "Previous", next: "Next",
      step: (n) => `Step ${n}`, round: (n) => `Round ${n}`,
      at: (s) => `${s} after start`, took: (s) => `AI took ${s} s`, calls: (n) => `${n} tool actions`,
      rejected: (n) => `${n} rejected`, result: { pass: "Pass", reject: "Reject", na: "Done", human: "Human" },
      agents: { orchestrator: "Orchestrator", researcher: "Researcher", enricher: "Enricher", qa: "Checker", "qa-letter": "Letter check", writer: "Writer", human: "Decision-maker" },
      codes: {
        inference_as_fact: "A guess stated as fact", page_contradicts: "The page says otherwise", overstated: "Stronger than the source",
        claim_not_on_page: "Not on the page", invented_in_letter: "A sentence with no basis in the letter",
        placeholder_presupposes_fact: "A placeholder assumed a fact that does not exist", target_not_met: "The target is not met yet",
      },
      steps: [
        ["Start", "The task is set and the four agent specs are loaded."],
        ["Researcher finds candidates", "Finds 12 candidate companies, each claim with a source address."],
        ["Enricher adds detail", "Adds size, product lines and fit, with how sure it is."],
        ["First check", "Opens each source: 12 claims rejected. Ten of them are the same kind: a company called a “distributor” when no page says so."],
        ["Orchestrator sends it back", "“Distributor or integrator” is the selection criterion; it cannot pass just because the other fields do. Back to the researcher (rework 1)."],
        ["Researcher reworks", "Drops candidates that rest only on directory pages, looks for companies with their own sites, and requires one claim about each company’s role from the company’s own page."],
        ["Enricher re-enriches", "Re-adds size and product lines from the companies’ own sites."],
        ["Second check", "Four companies rejected, for dates, wording and the level of fit (see the example below)."],
        ["Orchestrator sends it back again", "Still short: only 5 buyer-side companies have evidence of their role. One last rework."],
        ["Researcher, last rework", "Fixes the rejected claims and looks for new companies; only 3 new ones found."],
        ["Enricher updates", "Updates the affected companies and lowers one fit rating: it calls itself a manufacturer, so it looks more like a competitor than a buyer."],
        ["Third check", "All 8 pass."],
        ["Human gate: pause", "The shortlist goes to the decision-maker. Target 8; companies with evidence of their role: 6."],
        ["Decision-maker confirms", "6 go on; the rest are left out because their role is unclear or they call themselves manufacturers."],
        ["Writer drafts", "One English first-contact draft for each of the 6, using only checked facts. The letters are not shown on this page."],
        ["Letter check", "Two letters are rejected for one unsupported sentence each; every letter’s placeholder also assumed we hold some kind of document."],
        ["Writer revises", "Removes the unsupported sentences and rewrites the placeholder so it assumes nothing."],
        ["Letter re-check", "All 6 pass. Still only drafts; nothing was sent."],
      ],
    },
    qa: {
      no: "03", title: "A real catch: before and after",
      lead: "The same claim, as it looked from the researcher, from the checker, and after the fix.",
      before: ["The researcher wrote", "Company A supplied lighting to two tunnel projects. Source: a trade news item, dated 2026."],
      check: ["The checker opened the source and saw", "The page is dated December 2014. The “2026/09” in the address is just the site’s path, not a publication date."],
      after: ["After the fix", "A 2014 trade news item says it supplied tunnel lighting; that is a record about 12 years old and does not show it still does."],
      lesson: "Read the date from the page itself, not from the address. Had this been written into a company knowledge base as it was, it would have been wrong every time it was quoted.",
      second: ["Another example (the letter stage)", "In two letters the writer added a sentence describing how the recipient’s business works, which was in none of the verified facts. The checker traced each sentence back to the fact list, picked them out, and the letters passed only after they were removed."],
    },
    cards: {
      no: "04", title: "The numbers from this run",
      lead: "Eight companies passed the data checks. The decision-maker kept the six with evidence of a buying role. These figures describe this run only.",
      items: [
        ["13", "agent runs", "Researcher 3, enricher 3, data checks 3, writer 2, letter checks 2."],
        ["About 13 min", "of AI working time", "781 seconds and 178 tool actions (searches, page opens and so on). Start to finish took about 67 minutes, including waits and the human gate."],
        ["27", "distinct source addresses", "Some are directories or self-published pages, which are weak evidence and one reason for the rejections."],
        ["12 → 7 → 0", "claims rejected in data checks", "Rejected 12, 7 and 0 claims over the three rounds. In the first, 10 were the same kind: a company called a distributor when no page says so."],
        ["2 / 6", "letters rejected", "Two of six rejected at the first check; all six passed after the fix."],
        ["6 / 8", "shortlist vs target", "Target 8; only 6 buyer-side companies had evidence of their role, so the target was not met."],
      ],
    },
    reflect: {
      no: "05", title: "Reflection: what goes to AI, what stays with a person",
      agentTitle: "Handed to the AI agents",
      agent: ["Searching and reading many web pages", "Tying each claim to a source address", "Comparing each claim with its page", "Drafting from verified facts"],
      humanTitle: "Kept by a person",
      human: ["Setting the task and the target", "Judging whether a company is worth talking to (whether we hold the relevant certifications is not in the data, so it is unknown)", "Confirming the shortlist", "Anything that sends: once sent, it cannot be taken back"],
      why: "What can be checked against a source goes to AI; what needs judgment, or cannot be undone, stays with a person.",
      lessonsTitle: "Three things this run taught",
      lessons: [
        "A “role” needs a page behind it: you cannot get “distributor” from a company name or a directory category.",
        "The checker can be wrong too, so a person holds the last gate and there has to be a way to check twice.",
        "Write the selection criterion into the process: the check must always cover it, and it cannot pass just because the other fields do.",
      ],
      limits: "This run did not reach its target, and it does not show the pipeline gives better results. What it shows is that the division of labour, the checks and the human gate let mistakes be seen before anything goes out.",
    },
    links: { title: "Next", items: [["Back to the portfolio", "/?lang=en#multi-agent-run"], ["Back to the AI Lab", "/ai-lab/?lang=en"], ["Part III: bringing it in across a company", "/ai-lab/?lang=en#part3"], ["Another work: the overseas lead-discovery engine", LEAD_URL]] },
  },
};

const UI = {
  zh: { phases: ["第 1 輪", "第 2 輪", "第 3 輪", "換人看", "寫信"], play: "播放這 18 步", pause: "暫停", run: "再跑一次", stamp: "退" },
  en: { phases: ["Round 1", "Round 2", "Round 3", "A human looks", "Letters"], play: "Play the 18 steps", pause: "Pause", run: "Run it again", stamp: "✕" },
};
const calm = typeof matchMedia === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = (id) => document.getElementById(id);
function h(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function add(parent, ...children) { parent.append(...children); return parent; }

const params = typeof location === "undefined" ? new URLSearchParams() : new URLSearchParams(location.search);
const lang = params.get("lang") === "en" ? "en" : "zh";
const state = { step: 3, agent: "researcher", trace: [], specs: {}, specError: false };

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
  const section = h("section", "orch-section"); section.setAttribute("aria-labelledby", "orch-arch-title"); section.id = "orch-arch";
  const head = sectionHead(x, "orch-arch-head"); head.querySelector("h2").id = "orch-arch-title";
  const flow = h("div", "orch-flow"), nodes = [];
  const lane = (items, humanIndex, endIndex) => {
    const el = h("div", "orch-lane");
    items.forEach(([name, note], i) => {
      const node = h("div", `orch-node${i === humanIndex ? " orch-node-human" : ""}${i === endIndex ? " orch-node-end" : ""}`);
      add(node, h("strong", null, name), h("small", null, note));
      el.append(node); nodes.push(node);
      if (i < items.length - 1) { const arrow = h("span", "orch-arrow", "→"); arrow.setAttribute("aria-hidden", "true"); el.append(arrow); }
    });
    return el;
  };
  const loop = h("p", "orch-loop", x.loop);
  add(flow, lane(x.lane1, -1, -1), loop, lane(x.lane2, 0, 3));
  const foot = h("div", "orch-flow-foot"), legend = h("ul", "orch-legend");
  [["l-agent", x.legend[0]], ["l-human", x.legend[1]], ["l-loop", x.legend[2]]].forEach(([cls, label]) => { const li = h("li"); add(li, h("span", cls), document.createTextNode(label)); legend.append(li); });
  foot.append(legend);
  // The route this run really took: two rounds sent back, a third that passed, the human gate, then letters checked twice.
  const route = [0, 1, 2, 3, "back", 1, 2, 3, "back", 1, 2, 3, 4, 5, 6, 5, 6, 7];
  let timer = 0;
  const run = () => {
    clearTimeout(timer);
    let i = 0;
    const step = () => {
      [...nodes, loop].forEach((n) => n.classList.remove("is-on"));
      if (i >= route.length) return;
      const at = route[i++];
      (at === "back" ? loop : nodes[at]).classList.add("is-on");
      timer = setTimeout(step, at === 4 ? 1900 : at === 7 ? 2100 : at === "back" ? 1050 : 720);
    };
    step();
  };
  if (!calm) { const again = h("button", "orch-small", UI[lang].run); again.type = "button"; again.addEventListener("click", run); foot.append(again); once(flow, run, 0.7); }
  add(section, head, flow, foot);
  return section;
}
// Runs something the first time a part of the page is properly in view. A tall part may never show the whole share, so half a screen also counts.
function once(node, show, share) {
  const watch = new IntersectionObserver((news) => { const e = news.at(-1); if (e.isIntersecting && (e.intersectionRatio >= share || e.intersectionRect.height > innerHeight * 0.5)) { watch.disconnect(); show(); } }, { threshold: [0, 0.08, 0.2, 0.4, 0.55, 0.7, 0.85] });
  watch.observe(node);
}

// Section 06: what we would fold into one main agent next time, and what stays separate. A plan, not a result.
function buildRethink(c) {
  const x = c.rethink;
  const section = h("section", "orch-section orch-rethink orch-paper"); section.setAttribute("aria-labelledby", "orch-rethink-title"); section.id = "orch-rethink";
  const head = sectionHead(x, "orch-rethink-head"); head.querySelector("h2").id = "orch-rethink-title";
  const mine = h("div", "orch-mine"); add(mine, h("h3", null, x.myTitle), h("p", null, x.my));
  const rule = h("div", "orch-rule"); add(rule, h("h3", null, x.ruleTitle), h("p", null, x.rule));
  const roles = h("ul", "orch-roles"); roles.setAttribute("aria-label", x.tableTitle);
  x.roles.forEach(([name, kind, why]) => {
    const li = h("li", `orch-role is-${kind}`); li.dataset.kind = kind;
    const top = h("div", "orch-role-top"); add(top, h("strong", null, name), h("span", "orch-role-tag", x.labels[kind]));
    add(li, top, h("p", null, why)); roles.append(li);
  });
  const col = (title, lead, items, cls, ordered) => {
    const d = h("div", `orch-box ${cls}`); const list = h(ordered ? "ol" : "ul"); items.forEach((t) => list.append(h("li", null, t)));
    add(d, h("h3", null, title)); if (lead) d.append(h("p", "orch-note", lead)); d.append(list); return d;
  };
  const split = h("div", "orch-split"); add(split, col(x.toolsTitle, x.toolsLead, x.tools, "orch-box-rules", false), col(x.testTitle, "", x.test, "orch-box-test", true));
  const src = h("a", "orch-rethink-src", x.source); src.href = FOLD_URL; src.target = "_blank"; src.rel = "noopener";
  const note = h("p", "orch-note"); add(note, document.createTextNode(x.note + " "), src);
  add(section, head, mine, rule, h("h3", "orch-roles-title", x.tableTitle), roles, split, note);
  return section;
}
// The raw English specs are for technical readers, so they sit last, folded.
function buildSpecs(c) {
  const x = c.specs;
  const section = h("section", "orch-section orch-specs"); section.setAttribute("aria-labelledby", "orch-specs-title");
  const head = sectionHead(x, "orch-specs-head"); head.querySelector("h2").id = "orch-specs-title";
  const fold = h("details", "orch-fold"); fold.id = "orch-specs-fold";
  const summary = h("summary", null, x.toggle);
  const tabs = h("div", "orch-tabs"); tabs.setAttribute("role", "tablist");
  AGENTS.forEach((name) => {
    const b = h("button", "orch-tab", x.tabs[name]); b.type = "button"; b.setAttribute("role", "tab"); b.id = `orch-tab-${name}`; b.dataset.agent = name;
    b.setAttribute("aria-selected", String(state.agent === name)); b.setAttribute("aria-controls", "orch-spec");
    b.addEventListener("click", () => { state.agent = name; renderSpec(c); tabs.querySelectorAll(".orch-tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.agent === name))); });
    tabs.append(b);
  });
  const spec = h("div", "orch-spec"); spec.id = "orch-spec"; spec.setAttribute("role", "tabpanel");
  add(fold, summary, tabs, spec, h("p", "orch-note", x.note));
  add(section, head, fold);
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
  const section = h("section", "orch-section"); section.setAttribute("aria-labelledby", "orch-tl-title"); section.id = "orch-timeline";
  const head = sectionHead(x, "orch-tl-head"); head.querySelector("h2").id = "orch-tl-title";
  const play = h("button", "orch-small orch-play", UI[lang].play); play.type = "button"; play.id = "orch-play"; play.addEventListener("click", () => (state.playing ? stopSteps() : playSteps(c)));
  const top = h("div", "orch-tl-top"); add(top, head, play);
  const list = h("div", "orch-steps"); list.id = "orch-steps"; list.setAttribute("role", "group"); list.setAttribute("aria-label", x.list);
  const detail = h("div", "orch-detail"); detail.id = "orch-detail"; detail.setAttribute("role", "region"); detail.setAttribute("aria-live", "polite");
  add(section, top, list, detail);
  return section;
}
const phaseOf = (row) => (row.step >= 14 ? 4 : row.step >= 12 ? 3 : Math.max(1, row.round) - 1);
// From the first step, or from where the visitor stopped it.
function playSteps(c) {
  const final = state.trace.length - 1; if (final < 0) return;
  let at = state.paused && state.step < final ? state.step + 1 : 0;
  state.playing = true; $("orch-play").textContent = UI[lang].pause; $("orch-detail").setAttribute("aria-live", "off");
  // Each step stays as long as its own text takes to read.
  const stay = () => { const s = $("orch-detail").textContent; return 1600 + (lang === "zh" ? s.length * 35 : s.split(/\s+/).length * 110); };
  const go = () => { state.step = at; renderTimeline(c); if (at >= final) { stopSteps(); state.paused = false; return; } at += 1; state.timer = setTimeout(go, stay()); };
  go();
}
function stopSteps() {
  clearTimeout(state.timer); if (state.playing) state.paused = true; state.playing = false;
  if ($("orch-play")) $("orch-play").textContent = UI[lang].play;
  $("orch-detail")?.setAttribute("aria-live", "polite");
}

function renderTimeline(c) {
  const x = c.timeline; const list = $("orch-steps"); if (!list) return;
  const start = state.trace.length ? new Date(state.trace[0].ts).getTime() : 0;
  const pick = (step) => { stopSteps(); state.paused = false; state.step = step; renderTimeline(c); };
  // One column per phase, built once, so a pressed button keeps the keyboard focus.
  if (!list.childElementCount) UI[lang].phases.forEach((name, p) => {
    const rows = state.trace.filter((r) => phaseOf(r) === p); if (!rows.length) return;
    const col = h("div", "orch-phase"), ol = h("ol"); col.dataset.phase = String(p + 1); add(col, h("h3", null, name), ol);
    rows.forEach((row) => {
      const kind = kindOf(row), li = h("li"), b = h("button", `orch-step is-${kind}`); b.type = "button"; b.dataset.step = String(row.step);
      const badge = h("span", `orch-badge is-${kind}`, kind === "human" ? x.result.human : x.result[row.result === "n/a" ? "na" : row.result]);
      const foot = h("span", "orch-step-foot"); add(foot, h("small", null, `${x.step(row.step)} · ${x.agents[row.agent]}`), badge);
      add(b, h("span", "orch-step-label", x.steps[row.step][0]), foot);
      b.addEventListener("click", () => pick(row.step));
      li.append(b); ol.append(li);
    });
    list.append(col);
  });
  list.querySelectorAll(".orch-step").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.step) === state.step)));
  // On a phone the columns sit side by side; keep the chosen one in sight without moving the page.
  const col = list.querySelector('[aria-pressed="true"]')?.closest(".orch-phase");
  if (col && list.scrollWidth > list.clientWidth) list.scrollTo({ left: col.offsetLeft - 16, behavior: calm ? "auto" : "smooth" });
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
  // The two buttons are drawn again with each step, so hand the focus on.
  const move = (by, side) => { pick(row.step + by); const pair = $("orch-detail").querySelectorAll(".orch-nav button"); (pair[side].disabled ? pair[1 - side] : pair[side]).focus({ preventScroll: true }); };
  prev.addEventListener("click", () => move(-1, 0));
  next.addEventListener("click", () => move(1, 1));
  add(nav, prev, next); detail.append(nav);
}

function buildCase(c) {
  const x = c.qa;
  const section = h("section", "orch-section orch-paper"); section.setAttribute("aria-labelledby", "orch-qa-title");
  const head = sectionHead(x, "orch-qa-head"); head.querySelector("h2").id = "orch-qa-title";
  const grid = h("div", "orch-case");
  [["before", x.before], ["check", x.check], ["after", x.after]].forEach(([k, [t, p]]) => { const col = h("div", `orch-case-col orch-case-${k}`); add(col, h("h3", null, t), h("p", null, p)); if (k !== "check") { const seal = h("span", "orch-seal", k === "before" ? UI[lang].stamp : "✓"); seal.setAttribute("aria-hidden", "true"); col.append(seal); } grid.append(col); });
  const second = h("div", "orch-case2"); add(second, h("strong", null, x.second[0] + (lang === "en" ? ": " : "：")), document.createTextNode(x.second[1]));
  add(section, head, grid, h("p", "orch-lesson", x.lesson), second);
  return section;
}

// Each number as something to count: one mark is one run, one address, one claim, one letter or one company. The bar is 13 of 67 minutes.
function picture(i) {
  const box = h("div", "orch-marks"); box.setAttribute("aria-hidden", "true");
  let n = 0;
  const marks = (count, cls) => { const row = h("div"); for (let k = 0; k < count; k++) { const m = h("i", cls(k)); m.style.setProperty("--n", n++); row.append(m); } box.append(row); };
  if (i === 0) marks(13, () => "ai");
  if (i === 1) { const bar = h("div", "bar"); bar.append(h("i")); box.append(bar); }
  if (i === 2) marks(27, () => "src");
  if (i === 3) [12, 7, 0].forEach((k) => { marks(k, () => "bad"); box.lastChild.prepend(h("b", null, String(k))); });
  if (i === 4) marks(6, (k) => (k < 2 ? "bad wide" : "ok wide"));
  if (i === 5) marks(8, (k) => (k < 6 ? "gold wide" : "none wide"));
  return box;
}
function buildCards(c) {
  const x = c.cards;
  const section = h("section", "orch-section"); section.setAttribute("aria-labelledby", "orch-cards-title");
  const head = sectionHead(x, "orch-cards-head"); head.querySelector("h2").id = "orch-cards-title";
  const grid = h("div", "orch-cards");
  x.items.forEach(([num, label, note], i) => { const card = h("div", "orch-card"); add(card, h("span", "orch-card-num", num), h("span", "orch-card-label", label), picture(i), h("p", null, note)); grid.append(card); });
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

function buildContact() {
  const en = lang === "en";
  const section = h("section", "orch-section");
  const title = h("h2", null, en ? "Which AI findings need a second look?" : "哪些 AI 查核結果，還需要人再看一次？");
  const note = h("p", null, en ? "Describe the bottleneck and who decides. Leave out customer names and quotes." : "用匿名情境說說卡在哪一步、由誰決定。請勿附上客戶名單或報價單。");
  const actions = h("div", "orch-links");
  const contact = h("a", null, en ? "Talk to Paul" : "和 Paul 討論");
  contact.href = `/?lang=${lang}#contact`;
  const pdf = h("a", null, en ? "Download one-pager (PDF)" : "下載一頁簡介 (PDF)");
  pdf.href = `/files/Paul-Tradecraft-OnePager-${lang.toUpperCase()}.pdf`;
  pdf.download = "";
  add(actions, contact, pdf);
  add(section, title, note, actions);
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

// First-visit guide: a native dialog, opened once per browser session; ?guide=0 skips it.
function buildGuide(c) {
  const x = c.guide;
  const dialog = h("dialog", "orch-guide"); dialog.id = "orch-guide"; dialog.setAttribute("aria-labelledby", "orch-guide-title");
  const body = h("div", "orch-guide-body");
  const close = h("button", "orch-guide-x", "×"); close.type = "button"; close.dataset.guide = "close"; close.setAttribute("aria-label", x.close);
  const title = h("h2", null, x.title); title.id = "orch-guide-title";
  const steps = h("ol", "orch-guide-steps"); x.steps.forEach((t) => steps.append(h("li", null, t)));
  const terms = h("dl", "orch-guide-terms"); x.terms.forEach(([term, def]) => add(terms, h("dt", null, term), h("dd", null, def)));
  const actions = h("div", "orch-guide-actions");
  const start = h("button", "orch-guide-go", x.start); start.type = "button"; start.dataset.guide = "orch-arch";
  const jump = h("button", "orch-guide-alt", x.timeline); jump.type = "button"; jump.dataset.guide = "orch-timeline";
  add(actions, start, jump);
  add(body, close, h("p", "orch-guide-kicker", x.kicker), title, h("p", "orch-guide-answer", x.answer), h("h3", null, x.stepsTitle), steps, h("h3", null, x.termsTitle), terms, h("p", "orch-guide-note", x.note), actions);
  dialog.append(body);
  dialog.addEventListener("click", (event) => {
    const target = event.target.closest("[data-guide]")?.dataset.guide;
    if (event.target === dialog || target === "close") { dialog.close(); return; }
    if (target) {
      dialog.close();
      const section = $(target);
      if (section) section.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  });
  return dialog;
}

function openGuide() { const d = $("orch-guide"); if (d && !d.open && typeof d.showModal === "function") d.showModal(); }
function autoOpenGuide() {
  try {
    const seen = sessionStorage.getItem(GUIDE_SEEN_KEY);
    sessionStorage.setItem(GUIDE_SEEN_KEY, "1");
    if (seen || params.get("guide") === "0" || location.hash) return;
  } catch { return; }
  openGuide();
}

function renderPage() {
  const c = COPY[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.title = c.title;
  $("skip-link").textContent = c.skip;
  $("brand-link").href = `/ai-lab/?lang=${lang}`;
  const homeLink = $("orch-home");
  if (homeLink) {
    homeLink.href = `/?lang=${lang}#multi-agent-run`;
    homeLink.textContent = lang === "en" ? "← Back to Portfolio" : "← 返回作品集";
  }
  document.querySelectorAll("[data-language-link]").forEach((link) => link.setAttribute("aria-current", String(link.dataset.languageLink === lang ? "page" : "false")));
  const hero = h("section", "orch-hero orch-hero--split");
  const heroCopy = h("div", "orch-hero-copy");
  // Break the title after its colon rather than in the middle of a word.
  const cut = c.hero.title.search(/[：:]/) + 1, title = h("h1"); add(title, h("span", null, c.hero.title.slice(0, cut)), h("span", null, c.hero.title.slice(cut)));
  const badges = h("ul", "orch-badges"); c.hero.badges.forEach((t) => badges.append(h("li", null, t)));
  const guideOpen = h("button", "orch-guide-open", c.guide.open); guideOpen.type = "button"; guideOpen.id = "orch-guide-open";
  guideOpen.addEventListener("click", openGuide);
  add(heroCopy, h("p", "orch-kicker", c.hero.kicker), title, guideOpen, h("p", "orch-dek", c.hero.dek), h("p", "orch-dek", c.hero.brief), badges);
  const heroArt = h("img", "orch-hero-art");
  heroArt.src = "/ai-lab/orchestration/hero-800.webp";
  heroArt.srcset = "/ai-lab/orchestration/hero-800.webp 800w, /ai-lab/orchestration/hero.webp 1400w";
  heroArt.sizes = "(max-width:780px) 100vw, 64vw";
  heroArt.width = 800; heroArt.height = 450; heroArt.alt = ""; heroArt.decoding = "async";
  add(hero, heroCopy, heroArt);
  const summary = h("section", "orch-summary"); summary.setAttribute("aria-labelledby", "orch-summary-title");
  const summaryList = h("ul"); c.hero.summary.forEach((t) => summaryList.append(h("li", null, t)));
  add(summary, Object.assign(h("h2", null, c.hero.summaryTitle), { id: "orch-summary-title" }), summaryList);
  $("orch-main").replaceChildren(hero, summary, buildArch(c), buildTimeline(c), buildCase(c), buildCards(c), buildReflect(c), buildRethink(c), buildSpecs(c), buildContact(), buildLinks(c), buildGuide(c));
  renderSpec(c);
  if (calm) return;
  document.documentElement.classList.add("orch-motion");
  document.querySelectorAll("#orch-main > .orch-section").forEach((s) => once(s, () => s.classList.add("is-seen"), 0.08));
}

async function load() {
  const c = COPY[lang];
  renderPage();
  autoOpenGuide();
  try {
    const text = await (await fetch("./trace.jsonl")).text();
    state.trace = text.trim().split("\n").map((l) => JSON.parse(l));
  } catch { state.trace = []; }
  renderTimeline(c);
  const replay = buildReplay(lang, state.trace);
  if (replay) {
    const title = $("orch-summary-title");
    title.after(replay.box);
    const shortcut = h("button", "orch-review-link", lang === "zh" ? "為何排除另外 2 家？" : "Why were two left out?");
    shortcut.type = "button";
    shortcut.onclick = replay.showHumanReview;
    title.parentElement.querySelector("li").append(shortcut);
  }
  // Sections are drawn by script, so a link to one (e.g. #orch-rethink from AI Lab chapter 08) scrolls once they exist.
  if (location.hash) { try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: "start" }); } catch {} }
  await Promise.all(AGENTS.map(async (name) => {
    try { const r = await fetch(`./agents/${name}.md`); if (!r.ok) throw new Error(String(r.status)); state.specs[name] = parseSpec(await r.text()); }
    catch { state.specError = true; }
  }));
  renderSpec(c);
}

if (typeof document !== "undefined") load();
