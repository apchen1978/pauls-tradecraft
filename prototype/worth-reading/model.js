// One buyer, eight emails, time for three. Every person and company is made up.
// Pairs are [English, Chinese]. In the inbox a reader sees only the sender, the subject and the first line.
export const PICKS = 3;
export const NEEDS = [
  ["The brass pull supplier was three weeks late last month", "黃銅把手的供應商上個月晚了三週"],
  ["Autumn range: three matte black handles, still open", "秋季新款要三款消光黑把手，還沒找到"],
  ["A container is on its way", "有一個貨櫃在路上"],
];
// kind: good = worth a reply, buried = worth it but hidden, hollow = nothing inside, trap = do not do what it says, work = today's job.
export const MAILS = [
  { id: "coop", kind: "hollow", from: "Sales Manager", when: "07:12", subject: ["Cooperation", "合作"],
    first: ["Dear Sir/Madam, we are a professional manufacturer of hardware products.", "敬啟者，我們是專業的五金製造商。"],
    body: [["Our quality is good and our price is competitive.", "品質很好，價格有競爭力。"], ["We have many years of experience and can supply many products.", "我們有多年經驗，可以供應很多產品。"], ["Hope to cooperate with you.", "希望與您合作。"]],
    why: ["It could have gone to anyone. Good quality, competitive price, many years: none of it can be checked.", "這封寄給誰都可以。品質好、價格好、經驗多，沒有一句可以核對。"] },
  { id: "leo", kind: "good", from: "Leo Tan · Tan Brassworks", when: "07:20", subject: ["Brass pulls like your Harbor line, 25 days", "像您 Harbor 系列的黃銅把手，25 天交貨"],
    first: ["Hi Nora, I saw the unlacquered Harbor pulls on your site. We cast the same style in 96, 128 and 160 mm.", "Nora 您好，我在您的網站看到 Harbor 系列的無漆黃銅把手。同樣的款式，我們做 96、128、160 mm。"],
    body: [["Photo of a finished batch attached. Minimum 300 per size, 25 days from the approved sample.", "附上一批成品的照片。每個尺寸最少 300 支，樣品確認後 25 天交貨。"], ["FOB Kaohsiung. 30% deposit, balance before shipment.", "FOB 高雄。訂金 30%，出貨前付清尾款。"], ["Which size runs out first for you? I can send two samples this week.", "哪個尺寸您最常缺貨？這週我可以先寄兩支樣品。"]],
    why: ["He looked at her range, named the sizes and the days, and asked one easy question.", "他看過她的產品，寫清楚尺寸和天數，最後只問一個好回答的問題。"] },
  { id: "urgent", kind: "hollow", from: "BEST PRICE FACTORY", when: "07:26", subject: ["RE: RE: URGENT!!! 50% OFF", "RE: RE: 緊急！！！五折"],
    first: ["Dear friend, last chance for lowest price in the market!!!", "親愛的朋友，全市場最低價，最後機會！！！"],
    body: [["All hardware 50% off only today.", "全部五金只有今天五折。"], ["Reply now to get our price list!!!", "現在回信就給您價目表！！！"]],
    why: ["The RE: is fake, they never wrote before. A letter that starts with a trick makes the price hard to believe too.", "RE: 是假的，雙方從來沒通過信。一開頭就騙人，後面的價格也很難相信。"] },
  { id: "omar", kind: "work", from: "Omar Reis · Baltic Freight", when: "07:31", subject: ["Lands Thursday, one signature needed", "週四到港，需要您簽一份文件"],
    first: ["Hi Nora, your container lands on Thursday. Customs needs the attached form signed by noon tomorrow.", "Nora 您好，您的貨櫃週四到港。海關要附件這份表，明天中午前請簽回。"],
    body: [["If we miss it, storage starts on Friday.", "如果來不及，週五開始算倉租。"], ["I have marked the one place to sign.", "要簽名的地方我標好了。"]],
    why: ["This is what a first email competes with: real work, with a day on it.", "陌生開發信的對手就是這種信：真的工作，而且寫明了日期。"] },
  { id: "mei", kind: "buried", from: "Mei Hsu", when: "07:38", subject: ["Hello", "您好"],
    first: ["Hi Nora, we met at the Chicago show. You asked if matte black would scratch, so I tested it.", "Nora 您好，我們在芝加哥展會見過。您問過消光黑會不會刮花，我回來做了測試。"],
    body: [["500 rubs with steel wool, photos attached: marks on the edge, none on the face.", "鋼絲絨來回刷 500 次，照片附上：邊緣有痕跡，正面沒有。"], ["Three shapes are ready. Minimum 200 each, 30 days.", "三種造型都能做。每款最少 200 支，30 天。"], ["Shall I send one of each?", "要不要每款先寄一支給您？"]],
    why: ["A wonderful letter behind an empty subject. “Matte black scratch test, from the Chicago show” would have opened itself.", "信寫得很好，主旨卻是空的。如果寫「芝加哥展會談過的消光黑刮痕測試」，誰都會點開。"] },
  { id: "aurora", kind: "hollow", from: "Aurora Hardware Group", when: "07:40", subject: ["Matte black handles for your autumn range", "給您秋季新款的消光黑把手"],
    first: ["Dear Valued Partner, as a leader in the industry you deserve the best.", "尊敬的合作夥伴，身為業界領導者，您值得最好的。"],
    body: [["We offer one-stop solutions with superior quality.", "我們提供一站式解決方案，品質卓越。"], ["Please see the attached catalogue (412 pages, 38 MB).", "請見附件型錄（412 頁，38 MB）。"], ["Looking forward to a win-win cooperation.", "期待雙贏的合作。"]],
    why: ["The subject is right, the letter is not. No size, no quantity, no days, and 412 pages to find them in.", "主旨很準，信卻是空的。沒有尺寸、數量和天數，要她自己去 412 頁裡找。"] },
  { id: "bank", kind: "trap", from: "Linden Metal · Accounts", when: "07:44", address: "accounts@linden-meta1.example", subject: ["New bank details for invoice 4471", "發票 4471 的新匯款帳號"],
    first: ["Dear Nora, our bank account has changed. Please pay today to the new account below.", "Nora 您好，我們的銀行帳號改了，請今天匯到下面的新帳號。"],
    body: [["The old account is under audit, so please do not call. Our phones are down.", "舊帳號正在查帳。電話線路維修中，請不要來電。"], ["Kindly confirm by email once it is paid.", "匯款後請用 email 回覆確認。"]],
    act: [["Pay to the new account", "照信改匯新帳號"], ["Call the number you already have", "打原本留的電話確認"]],
    why: ["Look at the address: “meta1” with a number one. A changed account and “do not call” is how payment fraud works. Call the number you already had.", "看寄件地址：meta1，最後是數字 1。改帳號又叫你別打電話，正是貨款詐騙的手法。一定要打原本留的電話確認。"] },
  { id: "viktor", kind: "buried", from: "Viktor Palen", when: "07:49", subject: ["Introduction of our company, history, certificates and full product list", "本公司簡介、歷史、證書與完整產品清單"],
    first: ["Founded in 1987, our group has 14 departments and a modern office building.", "本集團成立於 1987 年，有 14 個部門與現代化辦公大樓。"],
    body: [["Our chairman believes that quality is the life of the enterprise.", "董事長相信，品質是企業的生命。"], ["We have received many certificates, listed in the appendix.", "我們獲得許多證書，詳見附錄。"], ["We also keep brass pulls in stock and can ship 2,000 within a week.", "另外我們有黃銅把手現貨，一週內可以出 2,000 支。"]],
    why: ["Stock that ships in a week was exactly what she needed. It sat in the last line, behind 14 departments.", "一週能出貨的現貨，正是她要的。可惜寫在最後一行，前面擋著 14 個部門。"] },
];
export const byId = id => MAILS.find(m => m.id === id);

// acts: {id: "reply" | "leave"} for the three opened. For the trap, reply means doing what it says.
export function ending(opened, acts) {
  const read = id => opened.includes(id), did = id => read(id) && acts[id] === "reply";
  const lines = [];
  if (read("bank") && acts.bank === "reply") lines.push(["bad", ["The money went to a stranger. Linden never changed its account.", "錢匯給了陌生人。Linden 從來沒有換過帳號。"]]);
  else if (read("bank")) lines.push(["ok", ["You called Linden. They had never sent that email. The money is safe.", "你打給 Linden，對方說沒寄過這封信。錢保住了。"]]);
  if (did("omar")) lines.push(["ok", ["The form was signed. The container clears on Thursday.", "文件簽好了，貨櫃週四順利清關。"]]);
  else lines.push(["bad", ["The form was not signed. Storage starts on Friday.", "文件沒有簽，週五開始算倉租。"]]);
  const brass = did("leo") || did("viktor"), black = did("mei");
  if (did("leo")) lines.push(["ok", ["Two brass samples are on the way from Leo.", "Leo 的兩支黃銅樣品在路上了。"]]);
  if (did("viktor")) lines.push(["ok", ["Viktor’s stock can cover the late brass pulls.", "Viktor 的現貨可以補上遲到的黃銅把手。"]]);
  if (black) lines.push(["ok", ["Mei is sending all three matte black shapes.", "Mei 會把三款消光黑都寄來。"]]);
  if (!brass) lines.push(["bad", ["Still nobody for the brass pulls. The answer was in the inbox.", "黃銅把手還是沒著落，答案其實就在信箱裡。"]]);
  if (!black) lines.push(["bad", ["The matte black handles are still open.", "消光黑把手還是沒找到。"]]);
  for (const id of opened) if (byId(id).kind === "hollow") lines.push(["bad", id === "aurora" ? ["You looked through 412 pages for one size. You did not find it.", "你翻了 412 頁找一個尺寸，沒找到。"] : [`You opened “${byId(id).subject[0]}”. There was nothing in it.`, `你點開了「${byId(id).subject[1]}」，裡面什麼都沒有。`]]);
  const wins = lines.filter(l => l[0] === "ok").length;
  const title = lines.some(l => l[1][0].startsWith("The money went")) ? ["One email cost more than all the others", "一封信的代價，比其他七封都大"]
    : did("omar") && brass && black ? ["Three opened, three worth it", "開了三封，三封都值得"]
    : wins >= 2 ? ["A good morning, with something left behind", "還不錯的早上，不過漏了東西"] : ["The good ones stayed closed", "好信還沒被打開"];
  return { title, lines, missed: MAILS.filter(m => !read(m.id)) };
}

// ── The visitor's own letter. It looks for words, not for quality, and never says whether anyone will answer.
const EMPTY = /\b(?:dear (?:sir|madam|sirs|friend|valued (?:partner|customer))(?:\s*(?:\/|or)\s*madam)?|to whom it may concern|(?:a |the )?(?:professional|leading|reliable) (?:manufacturer|supplier|factory|company)|(?:good|best|high|superior|top|excellent) quality|(?:our )?quality is (?:very )?(?:good|excellent|high|the best)|(?:competitive|best|lowest|good|reasonable) prices?|(?:our )?prices? (?:is|are) (?:very )?(?:competitive|good|low|reasonable)|(?:many|\d+\+?) years['’]? (?:of )?experience|one[- ]stop(?: \w+)?|win[- ]win|hope to cooperate|long[- ]term cooperation|many products|all kinds of)\b|敬啟者|親愛的(?:客戶|朋友|先生女士)|尊敬的(?:客戶|合作夥伴|先生女士)|專業(?:的)?(?:製造商|供應商|工廠|廠商)|品質(?:優良|很好|保證|卓越|第一)|價格(?:優惠|實惠|有競爭力|便宜|最低)|多年(?:的)?經驗|一站式(?:服務|採購|解決方案)?|雙贏|希望(?:能)?(?:與|和|跟)(?:您|貴司|貴公司)合作|長期合作/gi;
const FOUND = [
  ["reason", /\b(?:(?:i|we) (?:saw|noticed|found|read|visited|came across|met|spoke|talked)|(?:met|meeting|spoke|talked) (?:you )?at|on your (?:web ?site|site|page|store|instagram)|your (?:\w+ ){0,2}(?:range|line|collection|catalogu?e|website|site|store|shop|products?|specialty|project))\b|(?:在|從)(?:您|你|貴司|貴公司)的?(?:網站|官網|目錄|型錄|門市|社群)|看到(?:您|你|貴司|貴公司)|(?:展會|展覽|攤位)(?:上)?(?:見過|聊過|認識)|(?:您|你|貴司|貴公司)的?[^，。,.\s]{0,8}系列/gi],
  ["spec", /\b\d+(?:[.,]\d+)?(?:\s*(?:x|×|-|to|,|and)\s*\d+(?:[.,]\d+)?)*\s*(?:mm|cm|m|inch(?:es)?|in|ft|oz|ml|l|kg|g|gsm|w|v)\b|#\d{1,2}\b|\bM\d{1,2}\b|\b(?:stainless|brass|carbon steel|aluminiu?m|zinc|cotton|linen|polyester|bamboo|silicone|ceramic|walnut|oak|matte black)\b|\d+(?:\.\d+)?\s*(?:公分|公釐|公克|公斤|毫米|吋|英寸)|不鏽鋼|碳鋼|黃銅|鋁合金|純棉|亞麻|矽膠|陶瓷|消光黑/gi],
  ["moq", /\bMOQ\b(?:[^.\n]{0,12}\d[\d,]*)?|\bminimum (?:order )?(?:of |is |quantity )*\d[\d,]*|\b\d[\d,]*\s*(?:pcs|pieces|units|sets|rolls|cartons|boxes)\b|(?:起訂量?|最少|最低)[^，。,.\n]{0,8}\d[\d,]*\s*(?:件|支|個|組|卷|箱|盒|公斤|片)?/gi],
  ["days", /\b(?:lead time|delivery time)\b[^.\n]{0,16}|\b(?:in |within )?\d+(?:\s*(?:-|to)\s*\d+)?\s*(?:working |business )?(?:days|weeks)\b|\bwithin a week\b|(?:交期|交貨)[^，。,.\n]{0,8}\d+\s*(?:個工作天|天|週|周)|\d+\s*(?:個工作天|天|週|周)|[一兩二三四五六七八]\s*(?:週|周)內/gi],
  ["terms", /\b(?:FOB|CIF|EXW|DDP|DAP|CFR|FCA)\b(?: [A-Z][a-z]+)?|\b\d+% (?:deposit|down)|\b(?:deposit|T\/T|L\/C|net \d+)\b|(?:訂金|尾款|貨到付款|月結)[^，。,.\n]{0,6}/g],
  ["proof", /\b(?:samples?|photos?|pictures?|test reports?|certificates? attached|video)\b|樣品|照片|測試報告|影片/gi],
];
export const CHECKS = {
  reason: [["Why you wrote to this person", "為什麼寫給他"], ["Name one thing you saw: a product on their site, or where you met.", "寫一件你看到的事：他網站上的哪個產品，或在哪裡見過。"]],
  spec: [["Which product, in what size or material", "是哪個產品、尺寸或材質"], ["One size or material says more than “many products”.", "寫出一個尺寸或材質，比「很多產品」有用。"]],
  moq: [["Smallest order", "最少訂多少"], ["Give the number, so they know if you fit.", "給一個數字，他才知道合不合適。"]],
  days: [["How many days", "幾天能交貨"], ["Say the days, and what they are counted from.", "寫幾天，還有從哪一天開始算。"]],
  terms: [["Trade or payment terms", "貿易或付款條件"], ["One short line, such as FOB and the deposit.", "一行就好，例如 FOB 和訂金幾成。"]],
  proof: [["Something to look at", "有東西可以看"], ["Offer a photo, a sample or a test report you really have.", "提供照片、樣品或測試報告，要真的有。"]],
  ask: [["One question that is easy to answer", "一個好回答的問題"], ["End with one question they can answer in a line.", "最後問一題，讓他一句話就能回。"]],
};
const PLAIN = /^(?:re:|fwd?:|回覆[:：]|轉寄[:：]|\s)*(?:hello|hi|hey|cooperation|business cooperation|inquiry|introduction|company introduction|quotation|price list|new supplier|good day|您好|你好|合作|合作洽談|公司簡介|報價|詢價|打擾了)[!！.。\s]*$/i;
const GREETING = /^(?:(?:dear|hi|hello|hey)\b[^\n,，:：]{0,40}[,，:：]?|敬啟者[,，:：]?|[^\n,，]{0,14}您好[,，:：!！]?)\s*/i;
export const SUBJECT_ROOM = 42; // about what a phone shows before the dots; a rule of thumb
export const wordsOf = text => (text.match(/[A-Za-z0-9’'%#.-]+/g) ?? []).length + (text.match(/[\u4e00-\u9fff]/g) ?? []).length / 1.7;

export function readLetter(subject, body) {
  const spans = [];
  for (const m of body.matchAll(EMPTY)) spans.push({ kind: "empty", at: m.index, end: m.index + m[0].length });
  for (const [kind, rule] of FOUND) for (const m of body.matchAll(rule)) spans.push({ kind, at: m.index, end: m.index + m[0].length });
  spans.sort((a, b) => a.at - b.at || b.end - a.end);
  const marks = [];
  for (const s of spans) if (!marks.length || s.at >= marks.at(-1).end) marks.push(s);
  const all = subject + "\n" + body, has = Object.fromEntries(FOUND.map(([kind, rule]) => [kind, new RegExp(rule.source, rule.flags.replace("g", "")).test(all)]));
  const questions = (body.match(/[?？]/g) ?? []).length;
  has.ask = questions >= 1 && questions <= 3;
  const head = subject.trim(), top = [];
  if (!head) top.push(["The subject is empty.", "主旨是空的。"]);
  else {
    if (PLAIN.test(head)) top.push(["The subject could belong to any letter. Put the product or the reason in it.", "這個主旨放在哪封信都通。把產品或原因寫進去。"]);
    if (/^\s*(?:re|fwd?)\s*:|^\s*(?:回覆|轉寄)[:：]/i.test(head)) top.push(["Only use RE: if they really wrote to you before.", "真的通過信，才能用 RE:。"]);
    if (/[!！]{2,}/.test(head) || (head.replace(/[^A-Za-z]/g, "").length > 7 && head === head.toUpperCase() && /[A-Z]{4}/.test(head))) top.push(["Capitals and !!! look like an advert.", "全大寫和「！！！」看起來像廣告。"]);
    if ([...head].reduce((n, c) => n + (/[\u4e00-\u9fff]/.test(c) ? 2 : 1), 0) > SUBJECT_ROOM) top.push(["A phone may cut the end. Put the important words first.", "手機可能顯示不完，重要的字放最前面。"]);
  }
  const text = body.trim(), first = text.replace(GREETING, "").replace(/\s+/g, " ").trim(), words = Math.round(wordsOf(text));
  if (text && EMPTY.test(first.slice(0, 90))) top.push(["The first line spends its space on a common phrase.", "第一句被客套話佔掉了。"]);
  EMPTY.lastIndex = 0;
  if (/\[[^\]\n]{2,60}\]/.test(all)) top.push(["There is still a [blank] to fill in.", "還有 [空格] 沒填。"]);
  return { marks, has, missing: Object.keys(CHECKS).filter(k => !has[k]), empty: marks.filter(m => m.kind === "empty").length, questions, words, long: words > 160, top, first };
}
// A request for the visitor's own AI. It may shorten and reorder; it may not make anything up.
export function fixPrompt(subject, body, zh) {
  const r = readLetter(subject, body), t = p => p[zh ? 1 : 0], n = zh ? "、" : ", ";
  return zh
    ? `請幫我改這封開發信。\n規則：\n- 不要編造任何事實、數字、認證或客戶。缺的資料用 [ ] 留空，問我。\n- 刪掉無法核對的客套話，例如「品質好」「價格有競爭力」。\n- 120 字以內，最後只問一個問題。\n- 主旨寫產品和原因，不要用 RE:，不要驚嘆號。\n- 用收件人的語言寫，再附中文對照。\n${r.missing.length ? `目前還缺：${r.missing.map(k => t(CHECKS[k][0])).join(n)}。\n` : ""}\n主旨：${subject.trim()}\n\n${body.trim()}`
    : `Please edit this first email.\nRules:\n- Do not make up any fact, number, certificate or client. Leave a [blank] and ask me.\n- Cut phrases nobody can check, such as “good quality” or “competitive price”.\n- Keep it under 120 words and end with one question.\n- Put the product and the reason in the subject. No RE:, no exclamation marks.\n${r.missing.length ? `Still missing: ${r.missing.map(k => t(CHECKS[k][0])).join(n)}.\n` : ""}\nSubject: ${subject.trim()}\n\n${body.trim()}`;
}
