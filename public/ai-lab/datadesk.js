// Fixed example scenarios. The rule follows the data class, not the tool. This chapter keeps no state beyond the current page.
// It is a thinking framework, not legal advice: company policy, vendor contracts and local rules decide the real answer.
export const DATADESK = {
  zh: {
    no: "18",
    title: "這份資料，可以貼到哪裡？",
    opening: [
      "員工正要把一份資料貼進 AI 工具。",
      "是哪一份資料？貼到哪裡才合適？",
      "這是資料分級的細版，給負責動手設規則的人。負責人想先看簡版，請看第 21 章。",
    ],
    demo: "示範／範例情境。預先寫好的回應，不代表任何實際公司、產品或法規；實際做法以公司規定、廠商合約與當地法規為準，這不是法律意見。",
    deskTitle: "資料台",
    deskLead: "先選一份資料，再選一個地方，結果會立刻出現。",
    itemLabel: "選一份資料",
    placeLabel: "選一個地方",
    resultTitle: "這個選擇會怎樣？",
    initial: "先選一份資料，再選一個地方。",
    classLabel: "資料等級",
    whyLabel: "為什麼",
    fixLabel: "怎麼做比較穩",
    classes: { public: "公開", internal: "內部", confidential: "機密", personal: "個人資料", secret: "帳號密碼與金鑰" },
    statuses: { ok: "可以・風險低", cond: "可以・有條件", better: "不建議・有更好的地方", no: "不可以" },
    places: [
      { id: "personal", name: "個人免費帳號", note: "員工自己註冊的" },
      { id: "company", name: "公司核准的商業帳號", note: "公司統一管理" },
      { id: "private", name: "公司自管的私有環境", note: "公司自己管的雲端或伺服器，不交給外面的公開服務" },
      { id: "none", name: "不放進 AI", note: "自己處理" },
    ],
    items: [
      { id: "spec", name: "已公開的壁布規格表", cls: "public", why: "本來就對外公開，沒有額外的外洩風險。", fix: "仍要核對 AI 的輸出有沒有錯。" },
      { id: "polish", name: "一段不含人名與數字的英文句子（請 AI 潤飾）", cls: "public", why: "沒有可辨識的人，也沒有價格。", fix: "貼上前再看一次，確認沒有夾帶名字或金額。" },
      { id: "minutes", name: "內部週會紀要（沒有客戶名）", cls: "internal", why: "不對外，但也不是公開資料。", fix: "用公司帳號，並把客戶名拿掉。" },
      { id: "newpattern", name: "尚未發布的新花色圖與命名", cls: "internal", why: "發布前外流，會影響上市安排。", fix: "只在公司帳號使用；對外發布後，才算公開資料。" },
      { id: "quote", name: "某客戶的窗簾報價單（含客戶名與價格）", cls: "confidential", why: "價格與客戶往來屬於商業機密。", fix: "先把客戶名換成代號、金額改成區間，只貼要處理的部分。" },
      { id: "cost", name: "工廠底價與成本表", cls: "confidential", why: "底價與成本，是最不該外流的資料。", fix: "預設不貼；要分析時，只貼去掉數字的結構，或放在私有環境。" },
      { id: "contacts", name: "展覽收來的客戶名單（姓名、信箱、電話）", cls: "personal", why: "含有可以辨識個人的資料。", fix: "預設不貼；需要時改用代號版本，並先確認公司規定與當地規定。" },
      { id: "masked", name: "只保留一般需求的詢盤練習版", cls: "internal", why: "這個練習版本已把客戶、價格與可辨認訂單的細節換成一般描述。", fix: "實際資料仍須按公司規則分類，並確認工具核准處理該類資料。" },
      { id: "contract", name: "合約草稿（含條款與金額）", cls: "confidential", why: "條款與金額是談判的籌碼，也是雙方的約定。", fix: "先拿掉當事人名稱與金額，只貼要潤飾或檢查的那幾段條文。" },
      { id: "transcript", name: "會議逐字稿（有客戶名，還談到報價）", cls: "confidential", why: "逐字稿常夾帶沒注意到的細節：客戶名、價格、內部的看法。", fix: "先刪掉客戶名與數字，再請 AI 整理重點。" },
      { id: "paysheet", name: "員工薪資與考績表", cls: "personal", why: "薪資與考績是員工的個人資料，也是公司裡最敏感的資料之一。", fix: "預設不貼；要做統計，只貼去掉姓名的數字或區間。" },
      { id: "enquiry", name: "客戶寄來的詢盤 email（有公司名、姓名與電話）", cls: "personal", why: "這是日常最容易不小心整封貼出去的一種。", fix: "把姓名、電話和公司名換成代號再貼，或只貼需求的那幾句。" },
      { id: "photos", name: "展覽現場拍的未發布樣品照片", cls: "internal", why: "圖片也是資料，而且樣品還沒公開。", fix: "只在公司帳號上傳，並避免拍到客戶、名牌或價格牌。" },
      { id: "complaint", name: "去識別後的客戶抱怨摘要（沒有姓名、沒有訂單號）", cls: "internal", why: "已經拿掉能指到特定人的資訊，風險低很多。", fix: "貼之前再看一次，確認沒有殘留的名字或訂單號。" },
      { id: "keys", name: "設定檔裡的密碼與 API 金鑰", cls: "secret", why: "密碼與金鑰就是鑰匙；貼出去，等於把鑰匙交給別人。", fix: "不要貼。需要幫忙時，把密碼換成「（密碼）」這樣的占位字再貼。" },
      { id: "login", name: "客戶系統的登入連結與一次性驗證碼", cls: "secret", why: "拿到登入連結與驗證碼的人，可以直接進去。", fix: "不要貼。只描述問題，不貼連結和驗證碼；已經貼出去，就立刻登出並換密碼。" },
    ],
    // The place-specific line for each data class: status and sentence.
    matrix: {
      public: {
        personal: ["ok", "可以。內容本來就公開，放在哪裡差別不大。"],
        company: ["ok", "可以。公司帳號同樣適用，還留下使用紀錄。"],
        private: ["ok", "可以，但用不到：這份資料不需要私有環境。"],
        none: ["ok", "不放也行；公開資料沒有特別保護的必要。"],
      },
      internal: {
        personal: ["better", "不建議。資料留在員工自己的帳號裡，離職後公司收不回來，也沒有使用紀錄。改用公司帳號。"],
        company: ["ok", "可以。公司帳號有統一管理、有紀錄，離職可以收回。"],
        private: ["ok", "可以，但對內部資料通常不必要。"],
        none: ["ok", "不放最保守，但內部資料用公司帳號就夠，不必放棄工具。"],
      },
      confidential: {
        personal: ["no", "不可以。價格、成本、合約與客戶往來，不該進個人帳號；貼出去之後，公司無法管理，也收不回來。"],
        company: ["cond", "有條件可以。先去掉客戶名與可辨識的數字，只貼完成任務必要的部分，並讓負責人知道。"],
        private: ["ok", "可以。資料留在公司掌握的範圍內；仍然只貼必要的部分。"],
        none: ["ok", "合理。想整理結構的話，可以先用代號改寫，再貼到公司帳號。"],
      },
      personal: {
        personal: ["no", "不可以。姓名、信箱、電話這類個人資料，不該進個人帳號。"],
        company: ["better", "不建議。預設不要貼進 AI。若確實需要，先確認公司規定與當地規定，並改用私有環境。"],
        private: ["cond", "有條件可以。先確認公司規定與當地規定，只貼必要欄位，並留下處理紀錄。"],
        none: ["ok", "合理，這是最穩的預設。要分析時，改用去識別的代號版本。"],
      },
      secret: {
        personal: ["no", "不可以。密碼與金鑰，不管貼到哪個 AI 都不行；貼出去，就等於把鑰匙交給別人。"],
        company: ["no", "不可以。就算是公司帳號，密碼與金鑰也不該貼進去；需要時，用公司的密碼管理工具。"],
        private: ["no", "不可以。即使是公司自己管的環境，也不要把密碼與金鑰貼進去。"],
        none: ["ok", "對，這是唯一正確的做法。如果已經貼出去，立刻換掉那組密碼或金鑰，並告訴負責人。"],
      },
    },
    classRows: [
      ["公開", "已對外發布的資料"],
      ["內部", "還沒對外，但外洩影響不大"],
      ["機密", "價格、成本、合約、客戶往來"],
      ["個人資料", "客戶或員工的姓名、聯絡方式、薪資"],
      ["帳號密碼與金鑰", "密碼、API 金鑰、登入連結、驗證碼。沒有例外：任何地方都不貼"],
    ],
    reveal: "不確定時怎麼想？看這幾句話",
    quickTitle: "不確定時，先問自己三句",
    quick: [
      "外面的人看到這份資料，會怎樣？（沒關係就是公開；會麻煩就是內部或機密）",
      "裡面有沒有人名、金額、電話，或密碼？（有，就先改寫或不要貼）",
      "這個帳號是公司的嗎？（不是，就不要貼公司的資料）",
    ],
    classesTitle: "五個資料等級",
    principlesTitle: "五句話",
    principles: [
      "規則依資料等級訂，不依工具訂。工具會換，等級不會。",
      "用公司帳號，不用個人帳號：離職能收回、有紀錄、有條款。",
      "先改寫，再分類：看看剩下的細節合在一起，會不會指向特定客戶或訂單。",
      "只下禁令，員工會偷偷用。給一條核准的路，比貼公告有用。",
      "密碼與金鑰，不管放在哪裡都不行；只有「不放」是對的。",
    ],
    masking: {
      title: "拿掉客戶名，還猜得出是哪筆訂單嗎？",
      prompt: "範例：「A 公司要一批深綠色防火窗簾，十一月送到港區新開幕的旅館。」如果是你，會先刪掉或改寫哪幾個細節？",
      reveal: "看看哪些線索合在一起會露出答案",
      answer: "特殊規格、交貨地點和時間合在一起，可能讓熟悉案子的同事認出訂單。若只想請 AI 整理待確認事項，可改成「旅宿客戶詢問有防火要求的窗簾，交貨時間待確認」。先確認剩下的內容能否辨認個案，再按公司規則決定能否分享。",
    },
    handoff: {
      title: "資料可以交給 AI，結論要怎麼交回來？",
      intro: "想像一封詢價只寫了「下個月需要一批窗簾」。在核准的環境裡，可以請 AI 先做一張給同事接手的摘要。",
      reveal: "看一張可接手的詢價摘要",
      steps: [
        ["已知", "來信提到窗簾，時間寫的是「下個月」。摘要保留原句，讓接手的人可以回查。"],
        ["待確認", "數量、尺寸、到貨地點，以及「下個月」指的是出貨還是到貨。"],
        ["由誰接手", "業務確認客戶需求，供應端查交期。兩邊都有依據後，再由負責人決定能承諾什麼。"],
      ],
      takeaway: "下次交辦時，可以多問一句：「如果換一位同事接手，他能看出哪些有依據、哪些還要查、下一步由誰負責嗎？」",
    },
    closing: [
      "資料等級定好，工具怎麼換，都不必重寫規則。",
      "接下來，可以回頭看五步：從一件又痛又重複的事開始。",
    ],
    adoptLink: "回到「給 AI 導入公司的五步」",
    accessLink: "回到權限台",
    bridge: "做好的工具有人用，還有一件事要先說清楚：什麼資料可以放進去？下一章。",
  },
  en: {
    no: "18",
    title: "Where can this data go?",
    opening: [
      "An employee is about to paste a document into an AI tool.",
      "Which document is it, and where should it go?",
      "This is the detailed version of data classes, for whoever sets the rules. Decision-makers who want the short version can read chapter 21.",
    ],
    demo: "Illustration only: an example, with pre-written responses. It does not describe any real company, product or law; company policy, vendor contracts and local rules decide the real answer, and this is not legal advice.",
    deskTitle: "Data desk",
    deskLead: "Pick a document, then a place. The result appears at once.",
    itemLabel: "Pick a document",
    placeLabel: "Pick a place",
    resultTitle: "What happens with this choice?",
    initial: "Pick a document first, then a place.",
    classLabel: "Data class",
    whyLabel: "Why",
    fixLabel: "A steadier way",
    classes: { public: "Public", internal: "Internal", confidential: "Confidential", personal: "Personal data", secret: "Passwords and keys" },
    statuses: { ok: "Fine, low risk", cond: "Fine, with a condition", better: "Not advised, a better place exists", no: "Not allowed" },
    places: [
      { id: "personal", name: "A personal free account", note: "signed up by the employee" },
      { id: "company", name: "A company-approved business account", note: "managed by the company" },
      { id: "private", name: "A company-managed private setup", note: "a cloud or server the company runs itself, not a public service" },
      { id: "none", name: "Do not put it in AI", note: "handle it yourself" },
    ],
    items: [
      { id: "spec", name: "A published wallcovering spec sheet", cls: "public", why: "It is already public, so nothing new leaks.", fix: "Still check the AI's output for mistakes." },
      { id: "polish", name: "An English sentence with no names or numbers (polish it)", cls: "public", why: "No identifiable person and no price.", fix: "Read it once more before pasting to be sure no name or amount slipped in." },
      { id: "minutes", name: "Internal weekly meeting notes (no customer names)", cls: "internal", why: "Not for outsiders, but not public either.", fix: "Use the company account and take the customer names out." },
      { id: "newpattern", name: "An unreleased new pattern image and its name", cls: "internal", why: "A leak before launch can disrupt the release plan.", fix: "Use it only in the company account; it becomes public data once released." },
      { id: "quote", name: "A curtain quote for one customer (customer name and price)", cls: "confidential", why: "Prices and customer dealings are business secrets.", fix: "Replace the customer with a code and the amounts with ranges, and paste only the part you need." },
      { id: "cost", name: "Factory floor prices and a cost sheet", cls: "confidential", why: "Floor prices and costs are the last thing to leak.", fix: "Do not paste by default; to analyse, paste the structure without numbers, or use a private setup." },
      { id: "contacts", name: "A customer list collected at a trade fair (names, emails, phone numbers)", cls: "personal", why: "It contains data that identifies people.", fix: "Do not paste by default; if needed, use a coded version and check company and local rules first." },
      { id: "masked", name: "A practice enquiry with only general requirements", cls: "internal", why: "This practice version replaces the customer, price and distinctive order details with general descriptions.", fix: "For real material, check your company’s data classification and whether the tool is approved for it." },
      { id: "contract", name: "A contract draft (terms and amounts)", cls: "confidential", why: "Terms and amounts are bargaining chips, and they bind both sides.", fix: "Remove the party names and amounts first, and paste only the clauses you want polished or checked." },
      { id: "transcript", name: "A meeting transcript (customer names, and a quote was discussed)", cls: "confidential", why: "Transcripts carry details nobody notices: customer names, prices, internal opinions.", fix: "Delete the customer names and numbers first, then ask the AI for the key points." },
      { id: "paysheet", name: "A staff pay and review sheet", cls: "personal", why: "Pay and reviews are personal data, and among the most sensitive records in a company.", fix: "Do not paste by default; for statistics, paste only numbers or ranges without names." },
      { id: "enquiry", name: "A customer enquiry email (company name, person and phone)", cls: "personal", why: "This is the kind people most easily paste whole without thinking.", fix: "Replace the name, phone and company with codes, or paste only the sentences that state the need." },
      { id: "photos", name: "Unreleased sample photos taken at a trade fair", cls: "internal", why: "Pictures are data too, and the samples are not public yet.", fix: "Upload only in the company account, and avoid capturing customers, name badges or price tags." },
      { id: "complaint", name: "A de-identified customer complaint summary (no names, no order numbers)", cls: "internal", why: "Anything that points to a specific person is gone, so the risk is much lower.", fix: "Read it once more before pasting to be sure no name or order number is left." },
      { id: "keys", name: "A config file with passwords and an API key", cls: "secret", why: "A password or key is a door key; pasting it hands the key to someone else.", fix: "Do not paste it. When you need help, replace the password with a placeholder such as (password) first." },
      { id: "login", name: "A customer system login link and a one-time code", cls: "secret", why: "Whoever holds the login link and code can walk straight in.", fix: "Do not paste them. Describe the problem only; if already pasted, log out at once and change the password." },
    ],
    matrix: {
      public: {
        personal: ["ok", "Fine. The content is already public, so the place matters little."],
        company: ["ok", "Fine. The company account works too and keeps a record."],
        private: ["ok", "Fine, but unnecessary: this data does not need a private setup."],
        none: ["ok", "Fine not to; public data needs no special protection."],
      },
      internal: {
        personal: ["better", "Not advised. The data stays in the employee's own account; the company cannot recover it after they leave and has no record. Use the company account."],
        company: ["ok", "Fine. The company account is managed, logged and can be recovered when someone leaves."],
        private: ["ok", "Fine, though usually unnecessary for internal data."],
        none: ["ok", "The most careful choice, but the company account is enough for internal data; you need not give up the tool."],
      },
      confidential: {
        personal: ["no", "Not allowed. Prices, costs, contracts and customer dealings do not belong in a personal account; once pasted, the company cannot manage or recover them."],
        company: ["cond", "Fine with a condition. Remove customer names and identifying numbers, paste only what the task needs, and let the person in charge know."],
        private: ["ok", "Fine. The data stays under company control; still paste only what is needed."],
        none: ["ok", "Reasonable. To organise the structure, rewrite it with codes first, then use the company account."],
      },
      personal: {
        personal: ["no", "Not allowed. Names, emails and phone numbers do not belong in a personal account."],
        company: ["better", "Not advised. Do not paste by default. If it is truly needed, check company and local rules first and use a private setup."],
        private: ["cond", "Fine with a condition. Check company and local rules first, paste only the needed fields, and keep a record of the handling."],
        none: ["ok", "Reasonable, and the steadiest default. To analyse, use a de-identified, coded version."],
      },
      secret: {
        personal: ["no", "Not allowed. Passwords and keys do not go into any AI; pasting one hands the key to someone else."],
        company: ["no", "Not allowed. Even in the company account, passwords and keys should not be pasted; use the company's password manager."],
        private: ["no", "Not allowed. Even in a company-managed setup, do not paste passwords or keys."],
        none: ["ok", "Right, this is the only correct choice. If it has already been pasted, change that password or key at once and tell the person in charge."],
      },
    },
    classRows: [
      ["Public", "Already published"],
      ["Internal", "Not outside yet, limited harm if it leaks"],
      ["Confidential", "Prices, costs, contracts, customer dealings"],
      ["Personal data", "Names, contact details or pay of customers or staff"],
      ["Passwords and keys", "Passwords, API keys, login links, one-time codes. No exceptions: paste them nowhere"],
    ],
    reveal: "Not sure? Read these few lines",
    quickTitle: "When unsure, ask yourself three questions",
    quick: [
      "What happens if an outsider sees it? (Nothing much: public. Trouble: internal or confidential.)",
      "Does it contain names, amounts, phone numbers or passwords? (If yes, rewrite it first or do not paste.)",
      "Is this account the company's? (If not, do not paste company data.)",
    ],
    classesTitle: "Five data classes",
    principlesTitle: "Five statements",
    principles: [
      "Rules follow the data class, not the tool. Tools change; classes do not.",
      "Use the company account, not a personal one: it can be recovered, it keeps a record, and it has terms.",
      "Rewrite, then classify: check if the remaining details together point to a particular buyer or order.",
      "A ban alone sends people underground. Give them an approved path; it works better than a notice.",
      "Passwords and keys do not go anywhere; the only right place is nowhere.",
    ],
    masking: {
      title: "With the buyer’s name removed, can you still recognize the order?",
      prompt: "Example: “Company A needs dark green fire-rated curtains delivered in November to the newly opened hotel near the port.” Which details would you remove or rewrite first?",
      reveal: "See which clues give the order away",
      answer: "A distinctive specification, delivery location and date can identify an order to a colleague who knows the business. If you only want AI to list open questions, try: “A hospitality buyer needs curtains with a fire-rating requirement. Delivery timing is unconfirmed.” Check whether the remaining detail still identifies the order, then apply your company’s rules before sharing.",
    },
    handoff: {
      title: "If AI can use the data, what should it hand back?",
      intro: "Imagine an enquiry that says only, “We need a batch of curtains next month.” In an approved environment, ask AI for a short brief a colleague can pick up.",
      reveal: "See a brief a colleague can pick up",
      steps: [
        ["Known", "The buyer asks for curtains and says “next month.” Keep the exact wording so the next reader can check it."],
        ["To confirm", "Quantity, dimensions, delivery destination, and whether “next month” means shipment or arrival."],
        ["Who takes it next", "Sales confirms the buyer’s needs and the supplier checks lead time. With evidence from both, the decision-maker can decide what to promise."],
      ],
      takeaway: "On your next task, ask: “Could a colleague tell what is supported, what still needs checking, and who owns the next step?”",
    },
    closing: [
      "Once the classes are set, the tools can change without rewriting the rules.",
      "Next, go back to the five steps: start with one painful, repetitive task.",
    ],
    adoptLink: "Back to the five steps for bringing AI into a company",
    accessLink: "Back to the access desk",
    bridge: "A tool that people use still needs one thing said clearly: what data may go into it? That is the next chapter.",
  },
};

const $ = (id) => document.getElementById(id);
const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const picked = { item: "", place: "" };

function buildSection() {
  const section = element("section", "chapter deeper datadesk");
  section.id = "c18";
  section.setAttribute("aria-labelledby", "datadesk-title");
  const number = element("p", "no", "18");
  const title = element("h2", null, ""); title.id = "datadesk-title";
  const opening = element("div", "datadesk-opening"); opening.id = "datadesk-opening";
  const demo = element("p", "demo", ""); demo.id = "datadesk-demo";

  const desk = element("section", "datadesk-desk"); desk.setAttribute("aria-labelledby", "datadesk-desk-title");
  const deskTitle = element("h3", null, ""); deskTitle.id = "datadesk-desk-title";
  const deskLead = element("p", "sub", ""); deskLead.id = "datadesk-desk-lead";
  const itemSet = element("fieldset", "datadesk-set");
  const itemLegend = element("legend", null, ""); itemLegend.id = "datadesk-item-label";
  const items = element("div", "datadesk-options"); items.id = "datadesk-items"; items.setAttribute("role", "radiogroup"); items.setAttribute("aria-labelledby", "datadesk-item-label");
  itemSet.append(itemLegend, items);
  const placeSet = element("fieldset", "datadesk-set");
  const placeLegend = element("legend", null, ""); placeLegend.id = "datadesk-place-label";
  const places = element("div", "datadesk-options datadesk-places"); places.id = "datadesk-places"; places.setAttribute("role", "radiogroup"); places.setAttribute("aria-labelledby", "datadesk-place-label");
  placeSet.append(placeLegend, places);
  const result = element("div", "datadesk-result"); result.id = "datadesk-result"; result.dataset.state = "idle";
  result.setAttribute("role", "status"); result.setAttribute("aria-live", "polite"); result.setAttribute("aria-atomic", "true");
  const resultTitle = element("h4", null, ""); resultTitle.id = "datadesk-result-title";
  const resultBody = element("div", "datadesk-result-body"); resultBody.id = "datadesk-result-body";
  result.append(resultTitle, resultBody);
  desk.append(deskTitle, deskLead, itemSet, placeSet, result);

  const reveal = element("details", "access-reveal datadesk-reveal"); reveal.id = "datadesk-reveal";
  const summary = element("summary", null, "");
  const quickTitle = element("h3", null, ""); quickTitle.id = "datadesk-quick-title";
  const quickList = element("ul", "datadesk-classes"); quickList.id = "datadesk-quick";
  const classesTitle = element("h3", null, ""); classesTitle.id = "datadesk-classes-title";
  const classList = element("ul", "datadesk-classes"); classList.id = "datadesk-classes";
  const principlesTitle = element("h3", null, ""); principlesTitle.id = "datadesk-principles-title";
  const principles = element("ul"); principles.id = "datadesk-principles";
  reveal.append(summary, quickTitle, quickList, classesTitle, classList, principlesTitle, principles);

  const masking = element("section", "datadesk-closing");
  const maskingTitle = element("h3"); maskingTitle.id = "datadesk-masking-title";
  masking.setAttribute("aria-labelledby", maskingTitle.id);
  const maskingPrompt = element("p", "sub");
  const maskingExample = element("details", "access-reveal datadesk-reveal");
  const maskingSummary = element("summary");
  const maskingAnswer = element("p", "sub");
  maskingExample.append(maskingSummary, maskingAnswer);
  masking.append(maskingTitle, maskingPrompt, maskingExample);

  const handoff = element("section", "datadesk-closing");
  const handoffTitle = element("h3"); handoffTitle.id = "datadesk-handoff-title";
  handoff.setAttribute("aria-labelledby", handoffTitle.id);
  const handoffIntro = element("p", "sub");
  const handoffExample = element("details", "access-reveal datadesk-reveal");
  const handoffSummary = element("summary");
  const handoffSteps = element("ul");
  const handoffTakeaway = element("p", "sub");
  handoffExample.append(handoffSummary, handoffSteps);
  handoff.append(handoffTitle, handoffIntro, handoffExample, handoffTakeaway);

  const closing = element("section", "datadesk-closing");
  const closingBody = element("div", "datadesk-closing-body"); closingBody.id = "datadesk-closing-body";
  const links = element("p", "datadesk-links"); links.id = "datadesk-links";
  closing.append(closingBody, links);

  section.append(number, title, opening, demo, desk, reveal, masking, handoff, closing);
  return { section, items, places, summary, maskingTitle, maskingPrompt, maskingSummary, maskingAnswer, handoffTitle, handoffIntro, handoffSummary, handoffSteps, handoffTakeaway };
}

const built = typeof document === "undefined" ? null : buildSection();

function radio(name, id, value, checked, label, note, onChange) {
  const wrap = element("label", "datadesk-option");
  const input = document.createElement("input");
  input.type = "radio"; input.name = name; input.id = id; input.value = value; input.checked = checked;
  input.addEventListener("change", onChange);
  const text = element("span", "datadesk-option-text");
  text.append(element("strong", null, label));
  if (note) text.append(element("small", null, note));
  wrap.append(input, text);
  return wrap;
}

function renderResult(x) {
  const result = $("datadesk-result");
  $("datadesk-result-title").textContent = x.resultTitle;
  const body = $("datadesk-result-body");
  const item = x.items.find((entry) => entry.id === picked.item);
  const place = x.places.find((entry) => entry.id === picked.place);
  if (!item || !place) {
    result.dataset.state = "idle";
    body.replaceChildren(element("p", null, x.initial));
    return;
  }
  const [status, line] = x.matrix[item.cls][place.id];
  result.dataset.state = status;
  const statusLine = element("p", "datadesk-status", x.statuses[status]);
  const classLine = element("p", "datadesk-class", `${x.classLabel}：${x.classes[item.cls]}`);
  const why = element("p", null, ""); why.append(element("strong", null, `${x.whyLabel}：`), document.createTextNode(`${item.why}`));
  const verdict = element("p", null, line);
  const nodes = [statusLine, classLine, verdict, why];
  if (status !== "ok" || item.cls !== "public") {
    const fix = element("p", null, ""); fix.append(element("strong", null, `${x.fixLabel}：`), document.createTextNode(item.fix));
    nodes.push(fix);
  }
  body.replaceChildren(...nodes);
}

function render() {
  const lang = document.documentElement.lang.startsWith("en") ? "en" : "zh";
  const x = DATADESK[lang];
  const { section, items, places, summary } = built;
  if (!section.isConnected) {
    const latest = $("latest");
    if (latest) latest.before(section); else $("main")?.append(section);
  }
  $("datadesk-title").textContent = x.title;
  $("datadesk-opening").replaceChildren(...x.opening.map((text) => element("p", "sub", text)));
  $("datadesk-demo").textContent = x.demo;
  $("datadesk-desk-title").textContent = x.deskTitle;
  $("datadesk-desk-lead").textContent = x.deskLead;
  $("datadesk-item-label").textContent = x.itemLabel;
  $("datadesk-place-label").textContent = x.placeLabel;
  items.replaceChildren(...x.items.map((item) => radio("datadesk-item", `datadesk-item-${item.id}`, item.id, picked.item === item.id, item.name, "", () => { picked.item = item.id; renderResult(x); })));
  places.replaceChildren(...x.places.map((place) => radio("datadesk-place", `datadesk-place-${place.id}`, place.id, picked.place === place.id, place.name, place.note, () => { picked.place = place.id; renderResult(x); })));
  renderResult(x);
  summary.textContent = x.reveal;
  $("datadesk-quick-title").textContent = x.quickTitle;
  $("datadesk-quick").replaceChildren(...x.quick.map((text) => element("li", null, text)));
  $("datadesk-classes-title").textContent = x.classesTitle;
  $("datadesk-classes").replaceChildren(...x.classRows.map(([name, note]) => { const li = element("li", null, ""); li.append(element("strong", null, name), document.createTextNode(` · ${note}`)); return li; }));
  $("datadesk-principles-title").textContent = x.principlesTitle;
  $("datadesk-principles").replaceChildren(...x.principles.map((text) => element("li", null, text)));
  built.maskingTitle.textContent = x.masking.title;
  built.maskingPrompt.textContent = x.masking.prompt;
  built.maskingSummary.textContent = x.masking.reveal;
  built.maskingAnswer.textContent = x.masking.answer;
  built.handoffTitle.textContent = x.handoff.title;
  built.handoffIntro.textContent = x.handoff.intro;
  built.handoffSummary.textContent = x.handoff.reveal;
  built.handoffSteps.replaceChildren(...x.handoff.steps.map(([label, text]) => {
    const item = element("li");
    item.append(element("strong", null, label), document.createTextNode(` · ${text}`));
    return item;
  }));
  built.handoffTakeaway.textContent = x.handoff.takeaway;
  $("datadesk-closing-body").replaceChildren(...x.closing.map((text) => element("p", "sub", text)));
  const adopt = element("a", null, x.adoptLink); adopt.href = "#adopt";
  const access = element("a", null, x.accessLink); access.href = "#c13";
  $("datadesk-links").replaceChildren(adopt, document.createTextNode(" · "), access);

  const chapter17 = $("c17");
  if (chapter17) {
    let bridge = $("c17-to-c18");
    if (!bridge) { bridge = element("p", "sub chapter-bridge"); bridge.id = "c17-to-c18"; chapter17.append(bridge); }
    bridge.textContent = x.bridge;
  }
}

if (built) {
  render();
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) document.querySelectorAll(".rail-dot").forEach((link) => link.classList.toggle("on", link.dataset.target === "c18"));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    observer.observe(built.section);
  }
}
