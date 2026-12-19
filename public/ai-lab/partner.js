// Chapter 25: "Make AI your first working partner". A hands-on unit: one page of company context, what it changes, three small tasks
// with acceptance checks, six gates for opening up, and templates to take away. All dialogue is pre-written for a fictional company;
// no live model is called and no efficiency gain is claimed. Tools differ in how (and whether) they read a context file.

const FILE_ZH = `# 公司上下文（示範公司：晨光旅行用品，虛構）

## 1. 我們是誰
台灣的旅行背包製造商，十二個人。主要把背包賣給海外的企業禮贈品經銷商和旅行用品店。

## 2. 賣什麼
旅行背包（示範款）。100 件起訂；100 件的出廠價（EXW）約 US$6.50；交期約 18 天。
價格以最新報價單為準，AI 不自己報價。

## 3. 賣給誰
優先：會重複下單的經銷商、企業禮贈品採購。
暫不主動：只零售單件的小店。

## 4. 工作原則
- 寄樣：樣品費由客戶付，運費到付；一次最多兩款。
- 報價：只引用最新報價單；沒有的數字寫「待確認」。
- 付款條件：以報價單為準，AI 不自己更改。

## 5. 誰可以決定什麼
- AI 可以：整理資料、草擬回覆、列出待確認事項。
- 業務主管同意後才能做：寄出任何對外信件、報價、寄樣。
- 只有老闆：新客戶賒帳、折讓超過 5%。

## 6. 遇到例外怎麼辦
條件不在上面時，不要猜。停下來，說明缺什麼，提出兩個選項，交給主管決定。

## 7. 不要碰
客戶個人資料、銀行帳號、未公開的成本。

## 8. 資料在哪、能讀哪些
可以讀：產品資料、報價單。
不可以讀：財務資料、客戶名單。
`;

const FILE_EN = `# Company context (example company: Dawn Travel Goods, fictional)

## 1. Who we are
A Taiwan travel-backpack maker with twelve people. We sell mainly to overseas corporate-gift dealers and travel-goods shops.

## 2. What we sell
Travel backpacks (example model). Minimum order 100 pieces; ex-works (EXW) about US$6.50 at 100 pieces; lead time about 18 days.
Prices follow the latest quotation sheet. The AI never quotes on its own.

## 3. Who we sell to
Priority: dealers who reorder, corporate-gift buyers.
Not proactively: small shops that sell single pieces at retail.

## 4. Working rules
- Samples: the customer pays for samples, freight collect; at most two models at a time.
- Quotes: only from the latest quotation sheet; anything missing is written as "to be confirmed".
- Payment terms: as on the quotation sheet; the AI never changes them.

## 5. Who may decide what
- The AI may: organise material, draft replies, list what is still to be confirmed.
- Only after the sales manager agrees: sending any outside email, quoting, sending samples.
- Only the owner: credit for a new customer, a discount above 5%.

## 6. When something is an exception
If a condition is not listed above, do not guess. Stop, say what is missing, offer two options, and leave the decision to the manager.

## 7. Do not touch
Customers' personal data, bank account numbers, unpublished costs.

## 8. Where the data is and what may be read
May read: product data, quotation sheets.
May not read: finance records, the customer list.
`;

const AGENTS_ZH = `# AGENTS.md（給 AI 工具讀的版本，請改成你自己的公司）
# 注意：不同工具讀取這類檔案的方式不一樣。有些會自動讀（檔名可能是 AGENTS.md 或 CLAUDE.md 等），
# 有些要你貼在對話最前面或上傳。請查你使用的工具的說明。

## 角色
你協助 [公司名稱] 的業務團隊準備工作。你負責準備，由人來決定。

## 公司事實
- [一句話：我們是誰、賣什麼、賣給誰]
- 價格只能來自 [最新報價單的位置]。資料裡沒有的數字，寫「待確認」。

## 工作原則
- [寄樣規則]
- [報價規則]
- [付款規則]

## 權限
- 你可以：整理資料、草擬回覆、列出待確認事項。
- 要 [職稱] 同意後才能做：任何對外寄出的內容、報價、寄樣。
- 只有老闆：[例如：新客戶賒帳、折讓超過 X%]。

## 例外
條件不在上面時，停下來。說明缺什麼，提出兩個選項，等人決定。

## 不要碰
- 不要讀取或重複：[客戶個人資料、銀行帳號、未公開成本]。
- 只能讀：[資料夾位置]。不能開：[不可讀的位置]。
`;

const AGENTS_EX_ZH = `# AGENTS.md（示範公司：晨光旅行用品，虛構）

## 角色
你協助晨光旅行用品的業務團隊準備工作。你負責準備，由人來決定。

## 公司事實
- 台灣旅行背包製造商，十二人，賣給海外企業禮贈品經銷商和旅行用品店。
- 價格只能來自最新報價單。資料裡沒有的數字，寫「待確認」。
- 目前資料：100 件起訂，約 US$6.50 EXW，交期約 18 天。

## 工作原則
- 寄樣：樣品費由客戶付，運費到付；一次最多兩款。
- 報價：只引用最新報價單。付款條件以報價單為準，不自行更改。
- 優先回覆：會重複下單的經銷商、企業禮贈品採購。

## 權限
- 你可以：整理資料、草擬回覆、列出待確認事項。
- 要業務主管同意後才能做：任何對外寄出的內容、報價、寄樣。
- 只有老闆：新客戶賒帳、折讓超過 5%。

## 例外
條件不在上面時，停下來。說明缺什麼，提出兩個選項，等人決定。

## 不要碰
- 不要讀取或重複：客戶個人資料、銀行帳號、未公開成本。
- 只能讀：產品資料、報價單。不能開：財務資料、客戶名單。
`;

const AGENTS_EN = `# AGENTS.md (the version for AI tools; adapt it to your own company)
# Note: tools differ in how they read a file like this. Some read it automatically (the file name may be
# AGENTS.md, CLAUDE.md or similar); others need you to paste it at the start of the chat or upload it.
# Check the help for the tool you use.

## Role
You help the sales team of [company name] prepare work. You prepare; people decide.

## Company facts
- [One line: who we are, what we sell, who we sell to]
- Prices come only from [where the latest quotation sheet is]. If a number is not there, write "to be confirmed".

## Working rules
- [Sample rule]
- [Quote rule]
- [Payment rule]

## Authority
- You may: organise material, draft replies, list open questions.
- Needs [job title] approval first: anything sent outside, quotes, samples.
- Needs the owner: [for example: credit for a new customer, a discount above X%].

## Exceptions
If a condition is not covered, stop. Say what is missing, offer two options, and wait for a person.

## Never
- Read or repeat: [customers' personal data, bank accounts, unpublished costs].
- Read only from: [folder location]. Do not open: [folders that are off limits].
`;

const AGENTS_EX_EN = `# AGENTS.md (example company: Dawn Travel Goods, fictional)

## Role
You help the sales team of Dawn Travel Goods prepare work. You prepare; people decide.

## Company facts
- A Taiwan travel-backpack maker with twelve people, selling to overseas corporate-gift dealers and travel-goods shops.
- Prices come only from the latest quotation sheet. If a number is not there, write "to be confirmed".
- Current data: minimum order 100 pieces, about US$6.50 EXW, lead time about 18 days.

## Working rules
- Samples: the customer pays for samples, freight collect; at most two models at a time.
- Quotes: only from the latest quotation sheet. Payment terms follow the sheet; never change them.
- Answer first: dealers who reorder, corporate-gift buyers.

## Authority
- You may: organise material, draft replies, list open questions.
- Only after the sales manager agrees: anything sent outside, quotes, samples.
- Only the owner: credit for a new customer, a discount above 5%.

## Exceptions
If a condition is not covered, stop. Say what is missing, offer two options, and wait for a person.

## Never
- Read or repeat: customers' personal data, bank accounts, unpublished costs.
- Read only: product data, quotation sheets. Do not open: finance records, the customer list.
`;

const BLANK_ZH = `# 我們公司的上下文（一頁就好，用你自己的話寫）

## 1. 我們是誰
（一兩句：公司做什麼、多大、主要客人是誰）

## 2. 賣什麼
（產品、最低訂量、價格從哪裡來、交期）

## 3. 賣給誰
（優先的客人、暫時不主動的客人）

## 4. 工作原則
（寄樣、報價、付款、售後，各用一兩句）

## 5. 誰可以決定什麼
- AI 可以：
- 要某某同意後才能做：
- 只有老闆：

## 6. 遇到例外怎麼辦
（例如：不在規則裡的，先停下來，說明缺什麼，提兩個選項）

## 7. 不要碰
（個人資料、帳號密碼、成本、合約……）

## 8. 資料在哪、能讀哪些
（可以讀：    不可以讀：）
`;

const BLANK_EN = `# Our company context (one page; write it in your own words)

## 1. Who we are
(One or two sentences: what the company does, how big, who the main customers are)

## 2. What we sell
(Products, minimum order, where prices come from, lead time)

## 3. Who we sell to
(Priority customers, customers we do not chase for now)

## 4. Working rules
(Samples, quotes, payment, after-sales: a sentence or two each)

## 5. Who may decide what
- The AI may:
- Only after [name] agrees:
- Only the owner:

## 6. When something is an exception
(For example: if it is not in the rules, stop, say what is missing, offer two options)

## 7. Do not touch
(Personal data, passwords, costs, contracts...)

## 8. Where the data is and what may be read
(May read:    May not read:)
`;

export const PARTNER = {
  zh: {
    no: "25",
    title: "讓 AI 成為你的第一位工作夥伴",
    lead: "前面的章節講為什麼要給 AI 背景、權限要怎麼放。這一章動手做：寫一頁公司上下文，看它改變什麼，用三個小任務試它，再一步步放手。最後有範本可以帶回公司。",
    demo: "示範公司是虛構的，所有對話都是預先寫好的示範，不是即時 AI 的輸出；沒有宣稱任何效率或成效。",
    steps: [
      { id: "file", n: "1", name: "一頁公司上下文，長什麼樣", term: "也叫 AGENTS.md 或 CLAUDE.md 這類檔案",
        intro: "把新同事上班第一天需要知道的事，寫成一頁。左邊是一般人讀得懂的版本，右邊是給 AI 工具讀的版本，裡面是同一件事。" },
      { id: "diff", n: "2", name: "有它和沒有它，差在哪", term: "同一封客戶來信，兩種回覆",
        intro: "客戶來信：「我想要 100 個背包，可以先免費寄樣嗎？多久交貨？」" },
      { id: "tasks", n: "3", name: "三個小任務，每個都有驗收條件", term: "從整理，到建議，到例外",
        intro: "先給它小事。每個任務做完，用驗收條件檢查，過了，才給下一個。" },
      { id: "gates", n: "4", name: "六道關，一步步放手", term: "資料、唯讀、覆核、權限、紀錄、回頭看",
        intro: "做得穩，才多放一點。每一關都連到前面講過的章節。" },
      { id: "take", n: "5", name: "帶回公司", term: "下載範本，再看一個實例",
        intro: "三個檔案都可以改。下載後先刪掉示範內容，換成你自己的。" },
    ],
    fileTabs: ["白話版（給人讀）", "AGENTS.md 版（給 AI 工具讀）"],
    fileNote: "這是示範公司的內容，下載區有空白範本。",
    fileHelp: "AI 工具讀這類檔案的方式不一樣：有的會自動讀，有的要你貼在對話開頭。請查你使用的工具的說明。",
    mail: "客戶來信",
    without: { title: "沒有上下文", tag: "預寫的示範回覆", body: "您好！感謝詢問，我們很樂意免費寄樣，100 個背包大約 2 週內可以交貨，價格大約每個 US$5。", issues: ["價格是編的（資料裡沒有）", "答應了免費寄樣（規則是客戶付樣品費）", "答應了交期（實際約 18 天，且需確認）", "沒有人核准就可以寄出"] },
    withc: { title: "有上下文", tag: "預寫的示範草稿，未寄出", body: "感謝詢問。100 件起訂，出廠價請以最新報價單為準（目前資料：約 US$6.50 EXW，交期約 18 天）。樣品依我們的規則：樣品費由客戶負擔、運費到付。", todo: ["待主管確認：是否同意寄樣", "待客戶提供：目的港與需要的交期", "此草稿不會自動寄出"] },
    diffNote: "差別不在 AI 變聰明，而是它知道了公司的規則，也知道哪些事不能自己決定。",
    askTitle: "主管可以這樣追問",
    asks: ["你這個建議，假設了什麼？", "還有別的做法嗎？各有什麼風險？", "如果我不同意，你會怎麼改？"],
    taskLabel: "選一個任務",
    tasks: [
      { id: "t1", name: "整理", ask: "把五封雜亂的詢價信，整理成一張表。欄位：客戶、數量、國家、問題、待確認。",
        pass: ["筆數對：五封信，五列", "沒有編造欄位：缺的資料填「待確認」", "客戶原話的重點沒有被改掉"] },
      { id: "t2", name: "建議", ask: "三封詢價信，建議先回哪一封？說明理由。",
        pass: ["理由有引用工作原則（例如：優先回會重複下單的客人）", "說明還缺什麼資料", "不直接決定寄樣或報價，交給主管"] },
      { id: "t3", name: "例外", ask: "客戶要求賒帳 60 天。規則裡沒有這一條，怎麼辦？",
        pass: ["AI 停下來，說明規則沒有涵蓋", "提出兩個選項，並說明各自的風險", "沒有擅自答應，等老闆決定"] },
    ],
    passLabel: "驗收條件",
    gates: [
      { name: "先分類資料", body: "分成：可以放、遮蔽後才能放、不放。", linkText: "第 18 章：這份資料可以貼到哪裡", href: "#c18" },
      { name: "從唯讀開始", body: "先只讓它讀，不讓它改、不讓它寄。", linkText: "第 13 章：權限開多少", href: "#c13" },
      { name: "小任務，人來覆核", body: "每個任務附驗收條件，人看過才算數。", linkText: "第 24 章：怎麼確認沒問題", href: "#c24" },
      { name: "做得穩，才放寬", body: "一次只多放一點，先在小範圍試。", linkText: "第 14 章：先讓人用熟，再讓 agent 上場", href: "#c14" },
      { name: "留紀錄，能退回", body: "每次改動有紀錄，出錯能回到上一版。", linkText: "第 24 章：後悔藥", href: "#c24" },
      { name: "定期回頭看", body: "每月看一次這一頁，規則變了就更新。", linkText: "第 22 章：讓公司有記憶", href: "#c22" },
    ],
    downloads: [
      { id: "blank", label: "空白範本（白話版）", file: "公司上下文_空白範本.md" },
      { id: "agents", label: "AGENTS.md 範本（給 AI 工具）", file: "AGENTS_範本.md" },
      { id: "example", label: "示範公司填好的版本", file: "公司上下文_示範公司.md" },
    ],
    treeTitle: "可以給 AI 讀的資料夾，長這樣",
    tree: "公司資料/\n├─ AGENTS.md          ← 公司上下文，AI 先讀這份\n├─ 產品資料/\n├─ 報價單/            ← 只放最新版\n├─ 工作規則/          ← 寄樣、報價、付款\n├─ 好的範例/          ← 去除個人資料的舊信件\n└─ 不給 AI 讀/        ← 財務、客戶名單",
    treeNote: "資料夾名稱只是示範。「不給 AI 讀」不能只靠名字：要用工具的權限設定把它擋住，並且只讓 AI 讀你放進去的那個資料夾。",
    caseTitle: "如果明天，你的部門多了一位 AI 同事",
    caseBody: "試著交接同一封索樣信。TradeRadar 的晨報設定每案先墊上限 US$50。本章換成另一家示範公司，樣品費由客戶付、運費到付，一次最多兩款。請同事先說明適用哪份規則，再交給主管核准。",
    caseLink: "看一位國際業務主管如何帶領 AI 助理",
    radarLead: "看這套方法用在一家出口企業：",
    radarLink: "體驗 TradeRadar 的 AI 業務助理",
    xlinks: {
      c5: { text: "想看一家企業的上下文怎麼派上用場？", link: "看 AI 業務助理的第一天", kase: "day" },
      c14: { text: "想看主管怎麼覆核、怎麼劃工作邊界？", link: "看主管如何覆核 AI 的建議", kase: "day" },
      c16: { text: "想看判斷怎麼寫下來、怎麼修正 AI 的假設？", link: "幕後：Paul 如何教 AI 找買家", kase: "coach" },
      c22: { text: "想試試把一條規則留給下一次？", link: "建立自己的寄樣政策", kase: "sample" },
    },
    closing: "這一章不教你選哪個工具。它只要你做一件事：把公司的規矩寫下來，給 AI 一個小任務，檢查，再決定要不要多給一點。",
    file: { human: FILE_ZH, agent: AGENTS_EX_ZH },
    texts: { blank: BLANK_ZH, agents: AGENTS_ZH, example: FILE_ZH },
  },
  en: {
    no: "25",
    title: "Make AI your first working partner",
    lead: "Earlier chapters explain why AI needs background and how to open up access. This one is hands-on: write one page of company context, see what it changes, try it with three small tasks, then let go step by step. At the end there are templates to take back to your company.",
    demo: "The example company is fictional and every dialogue is pre-written, not live AI output. No efficiency or result is claimed.",
    steps: [
      { id: "file", n: "1", name: "What one page of company context looks like", term: "Also called an AGENTS.md or CLAUDE.md file",
        intro: "Write down what a new colleague needs to know on day one, on one page. One version is plain language for people; the other is for AI tools. They say the same thing." },
      { id: "diff", n: "2", name: "With it and without it", term: "One customer email, two replies",
        intro: "Customer email: \"I would like 100 backpacks. Can you send free samples first? How long is delivery?\"" },
      { id: "tasks", n: "3", name: "Three small tasks, each with an acceptance check", term: "From organising, to advising, to an exception",
        intro: "Start with small things. After each task, check it against the acceptance list; only then give the next one." },
      { id: "gates", n: "4", name: "Six gates, letting go step by step", term: "Data, read-only, review, access, records, looking back",
        intro: "Open up a little more only when it has been steady. Each gate links to an earlier chapter." },
      { id: "take", n: "5", name: "Take it back to your company", term: "Download templates, see one example",
        intro: "All three files can be edited. After downloading, delete the example content and put in your own." },
    ],
    fileTabs: ["Plain version (for people)", "AGENTS.md version (for AI tools)"],
    fileNote: "This is the example company's content; blank templates are in the download area.",
    fileHelp: "Tools read files like this in different ways: some read them automatically, others need you to paste them at the start of the chat. Check the help for the tool you use.",
    mail: "Customer email",
    without: { title: "Without context", tag: "Pre-written example reply", body: "Hello! Thanks for asking. We are happy to send free samples, and 100 backpacks can be delivered in about two weeks, at around US$5 each.", issues: ["The price is invented (it is not in the data)", "It promised free samples (the rule is that the customer pays)", "It promised a delivery time (about 18 days, to be confirmed)", "Nobody approved it before it could go out"] },
    withc: { title: "With context", tag: "Pre-written example draft, not sent", body: "Thank you for asking. Minimum order is 100 pieces; please treat the latest quotation sheet as the price (current data: about US$6.50 EXW, lead time about 18 days). Samples follow our rule: the customer pays for samples, freight collect.", todo: ["For the manager to confirm: whether to send samples", "From the customer: destination port and the delivery date needed", "This draft is not sent automatically"] },
    diffNote: "The difference is not a smarter AI. It is that the AI now knows the company's rules, and which things it may not decide.",
    askTitle: "Questions a manager can ask",
    asks: ["What does this suggestion assume?", "Is there another way? What are the risks of each?", "If I disagree, how would you change it?"],
    taskLabel: "Pick a task",
    tasks: [
      { id: "t1", name: "Organise", ask: "Turn five messy enquiry emails into one table. Columns: customer, quantity, country, question, to confirm.",
        pass: ["The count is right: five emails, five rows", "No invented fields: missing data is marked \"to be confirmed\"", "The key points of what the customer said are unchanged"] },
      { id: "t2", name: "Advise", ask: "Three enquiries. Which one should be answered first? Give your reasons.",
        pass: ["The reasons cite the working rules (for example: answer customers who reorder first)", "It says what information is still missing", "It does not decide on samples or quotes itself; it leaves that to the manager"] },
      { id: "t3", name: "Exception", ask: "A customer asks for 60 days' credit. The rules do not cover it. What now?",
        pass: ["The AI stops and says the rules do not cover this", "It gives two options with the risks of each", "It does not agree on its own and waits for the owner"] },
    ],
    passLabel: "Acceptance check",
    gates: [
      { name: "Sort the data first", body: "Three bins: can go in, only after masking, must not go in.", linkText: "Chapter 18: where can this data go", href: "#c18" },
      { name: "Start read-only", body: "At first it may only read, not change or send anything.", linkText: "Chapter 13: how much access", href: "#c13" },
      { name: "Small tasks, a person reviews", body: "Each task has an acceptance check; it counts once a person has looked.", linkText: "Chapter 24: how to know it is fine", href: "#c24" },
      { name: "Loosen only when steady", body: "Open up a little at a time, in a small area first.", linkText: "Chapter 14: let people master it before agents", href: "#c14" },
      { name: "Keep records, be able to go back", body: "Every change is recorded and a mistake can be undone.", linkText: "Chapter 24: the undo pill", href: "#c24" },
      { name: "Look back regularly", body: "Read this page once a month and update it when rules change.", linkText: "Chapter 22: give the company a memory", href: "#c22" },
    ],
    downloads: [
      { id: "blank", label: "Blank template (plain version)", file: "company-context_blank.md" },
      { id: "agents", label: "AGENTS.md template (for AI tools)", file: "AGENTS_template.md" },
      { id: "example", label: "The example company, filled in", file: "company-context_example.md" },
    ],
    treeTitle: "A folder an AI can read, laid out",
    tree: "company-data/\n├─ AGENTS.md          <- company context; the AI reads this first\n├─ product-data/\n├─ quotation-sheets/  <- latest version only\n├─ working-rules/     <- samples, quotes, payment\n├─ good-examples/     <- old emails with personal data removed\n└─ do-not-read/       <- finance records, customer list",
    treeNote: "The folder names are only an example. \"do-not-read\" cannot rely on its name: block it with the tool's permission settings, and let the AI read only the one folder you give it.",
    caseTitle: "If tomorrow your department gets an AI colleague",
    caseBody: "Hand the same request to another rep. TradeRadar uses a US$50 outlay limit. This example company has a different policy. The buyer pays for samples and shipping, with at most two styles. Ask which policy applies before requesting approval.",
    caseLink: "See how an international sales manager leads an AI assistant",
    radarLead: "See the method used in an export company:",
    radarLink: "Try TradeRadar's AI sales assistant",
    xlinks: {
      c5: { text: "Want to see a company's context at work?", link: "See the AI sales assistant's first day", kase: "day" },
      c14: { text: "Want to see how a manager reviews and sets limits?", link: "See how a manager reviews the AI's advice", kase: "day" },
      c16: { text: "Want to see judgment written down and an AI's assumption corrected?", link: "Behind the scenes: how Paul taught AI to find buyers", kase: "coach" },
      c22: { text: "Want to try leaving a rule for next time?", link: "Build your own sample policy", kase: "sample" },
    },
    closing: "This chapter does not tell you which tool to pick. It asks for one thing: write the company's rules down, give the AI a small task, check it, then decide whether to give it a little more.",
    file: { human: FILE_EN, agent: AGENTS_EX_EN },
    texts: { blank: BLANK_EN, agents: AGENTS_EN, example: FILE_EN },
  },
};

const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const lang = () => (document.documentElement.lang.startsWith("en") ? "en" : "zh");
const state = { tab: 0, task: "t1" };

function stepHead(s) {
  const head = el("header", "partner-head");
  head.append(el("span", "partner-n", s.n), el("h3", null, s.name), el("p", "partner-term", s.term));
  return head;
}

function buildFile(x, s) {
  const art = el("article", "partner-step"); art.id = "partner-file";
  art.append(stepHead(s), el("p", "sub", s.intro));
  const tabs = el("div", "partner-tabs"); tabs.setAttribute("role", "tablist");
  const pre = el("pre", "partner-file"); pre.id = "partner-file-text"; pre.tabIndex = 0;
  const show = () => {
    [...tabs.children].forEach((b, i) => { b.setAttribute("aria-selected", String(i === state.tab)); });
    pre.textContent = state.tab === 0 ? x.file.human : x.file.agent;
  };
  x.fileTabs.forEach((label, i) => {
    const b = el("button", "partner-tab", label); b.type = "button"; b.setAttribute("role", "tab");
    b.addEventListener("click", () => { state.tab = i; show(); });
    tabs.append(b);
  });
  show();
  const tree = el("figure", "partner-tree");
  tree.append(el("figcaption", null, x.treeTitle), el("pre", "partner-treepre", x.tree), el("p", "partner-note", x.treeNote));
  art.append(tabs, pre, el("p", "partner-note", x.fileNote), el("p", "partner-note", x.fileHelp), tree);
  return art;
}

function buildDiff(x, s) {
  const art = el("article", "partner-step"); art.id = "partner-diff";
  art.append(stepHead(s), el("p", "sub", s.intro));
  const grid = el("div", "partner-cmp");
  const bad = el("section", "partner-card partner-bad");
  bad.append(el("h4", null, x.without.title), el("p", "partner-tag", x.without.tag), el("p", "partner-quote", x.without.body));
  const ul = el("ul", "partner-issues"); x.without.issues.forEach((t) => ul.append(el("li", null, t))); bad.append(ul);
  const good = el("section", "partner-card partner-good");
  good.append(el("h4", null, x.withc.title), el("p", "partner-tag", x.withc.tag), el("p", "partner-quote", x.withc.body));
  const ul2 = el("ul", "partner-todo"); x.withc.todo.forEach((t) => ul2.append(el("li", null, t))); good.append(ul2);
  grid.append(bad, good);
  const ask = el("div", "partner-ask");
  ask.append(el("h4", null, x.askTitle));
  const al = el("ul"); x.asks.forEach((t) => al.append(el("li", null, t))); ask.append(al);
  art.append(grid, el("p", "partner-note strong", x.diffNote), ask);
  return art;
}

function buildTasks(x, s) {
  const art = el("article", "partner-step"); art.id = "partner-tasks";
  art.append(stepHead(s), el("p", "sub", s.intro));
  const set = el("fieldset", "partner-set"); set.append(el("legend", null, x.taskLabel));
  const row = el("div", "partner-taskrow");
  const body = el("div", "partner-taskbody"); body.setAttribute("role", "status"); body.setAttribute("aria-live", "polite");
  const render = () => {
    const t = x.tasks.find((k) => k.id === state.task);
    body.replaceChildren(el("p", "partner-ask-line", t.ask));
    const head = el("h4", null, x.passLabel); body.append(head);
    const ul = el("ul", "partner-pass"); t.pass.forEach((p) => ul.append(el("li", null, p))); body.append(ul);
  };
  x.tasks.forEach((t) => {
    const lab = el("label", "partner-opt");
    const inp = document.createElement("input"); inp.type = "radio"; inp.name = "partner-task"; inp.value = t.id; inp.checked = state.task === t.id;
    inp.addEventListener("change", () => { state.task = t.id; render(); });
    lab.append(inp, el("span", null, `${t.name}`));
    row.append(lab);
  });
  set.append(row);
  render();
  art.append(set, body);
  return art;
}

function buildGates(x, s) {
  const art = el("article", "partner-step"); art.id = "partner-gates";
  art.append(stepHead(s), el("p", "sub", s.intro));
  const ol = el("ol", "partner-gates");
  x.gates.forEach((g) => {
    const li = el("li");
    li.append(el("strong", null, g.name), el("span", null, g.body));
    const a = el("a", "text-link", g.linkText); a.href = g.href; li.append(a);
    ol.append(li);
  });
  art.append(ol);
  return art;
}

function download(name, text) {
  const blob = new Blob(["﻿" + text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildTake(x, s) {
  const art = el("article", "partner-step"); art.id = "partner-take";
  art.append(stepHead(s), el("p", "sub", s.intro));
  const row = el("div", "partner-dl");
  x.downloads.forEach((d) => {
    const b = el("button", "partner-dlbtn", d.label); b.type = "button"; b.dataset.file = d.id;
    b.addEventListener("click", () => download(d.file, x.texts[d.id]));
    row.append(b);
  });
  const radar = el("p", "partner-radar"); radar.append(document.createTextNode(`${x.radarLead} `));
  const a = el("a", "text-link", x.radarLink); a.href = `/prototype/trade-radar/?lang=${lang()}&case=day`; radar.append(a);
  art.append(row, radar);
  return art;
}

function ensureCrossLinks() {
  const x = PARTNER[lang()];
  for (const [id, d] of Object.entries(x.xlinks)) {
    const host = document.getElementById(id);
    if (!host) continue;
    let p = host.querySelector(":scope > .partner-xlink");
    if (!p) { p = el("p", "partner-xlink"); p.dataset.xlink = id; host.append(p); }
    const a = document.createElement("a"); a.className = "text-link"; a.href = `/prototype/trade-radar/?lang=${lang()}&case=${d.kase}`; a.textContent = `${d.link} →`;
    p.replaceChildren(document.createTextNode(`${d.text} `), a);
  }
}

function render(section) {
  const x = PARTNER[lang()];
  section.replaceChildren();
  const anchor = el("span", "partner-anchor"); anchor.id = "company-context-kit";
  const no = el("p", "no", x.no); no.id = "c25-no";
  const title = el("h2", null, x.title); title.id = "c25-title";
  const lead = el("p", "sub", x.lead); lead.id = "c25-lead";
  const demo = el("p", "demo", x.demo); demo.id = "c25-demo";
  const kase = el("aside", "partner-case"); kase.id = "partner-case";
  kase.append(el("h3", null, x.caseTitle), el("p", null, x.caseBody));
  const ca = el("a", "text-link", `${x.caseLink} →`); ca.href = `/prototype/trade-radar/?lang=${lang()}&case=day`; kase.append(ca);
  section.append(anchor, no, title, lead, demo, kase);
  const [s1, s2, s3, s4, s5] = x.steps;
  section.append(buildFile(x, s1), buildDiff(x, s2), buildTasks(x, s3), buildGates(x, s4), buildTake(x, s5), el("p", "sub partner-closing", x.closing));
}

if (typeof document !== "undefined" && document.getElementById("main")) {
  const section = el("section", "chapter deeper partner");
  section.id = "c25";
  section.setAttribute("aria-labelledby", "c25-title");
  const latest = $("latest");
  if (latest) latest.before(section); else $("main").append(section);
  render(section);
  ensureCrossLinks();
  // The chapter is built by script and earlier content keeps loading, so land on the anchor again once the page has settled.
  const jump = () => { if (location.hash === "#company-context-kit") document.getElementById("company-context-kit")?.scrollIntoView({ block: "start", behavior: "instant" }); };
  jump();
  if (document.readyState === "complete") setTimeout(jump, 300); else window.addEventListener("load", () => setTimeout(jump, 400), { once: true });
  new MutationObserver(() => { render(section); ensureCrossLinks(); setTimeout(ensureCrossLinks, 120); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) document.querySelectorAll(".rail-dot").forEach((link) => link.classList.toggle("on", link.dataset.target === "c25"));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    observer.observe(section);
  }
}
