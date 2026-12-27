// Seven days after the show. Eight fictional cards, one small freight budget.
// Every card gets an email, whatever you choose: that is how it was really done.
export const BUDGET = 80;
export const BOOKS = {
  paper: { name: "純紙", art: "玉蘭", kg: 0.8 },
  vinyl: { name: "PVC", art: "金扇", kg: 1.4 },
  nonwoven: { name: "不織布", art: "山嵐", kg: 1.1 },
  swatch: { name: "剪樣", art: "A5 小片", kg: 0.1 },
  all: { name: "三本都寄", art: "整套", kg: 3.3 },
};
export const freight = book => 12 + 8 * BOOKS[book].kg;

// kind: deal = asks for a trial order, next = a clear next step, shelf = polite but nothing, none = silence.
export const BUYERS = [
  { id: "alder", company: "Alder & Vale", person: "Eleanor Reed", role: "大型經銷商", city: "Portland",
    note: "「我們有 140 家門市，下季選樣月底截止。想看深色幾何紋的 PVC。」", want: "vinyl", account: false,
    accountReply: "公司要先把你們登記成供應商，才能用快遞帳號，大約兩週。月底的選樣趕不上了。",
    hit: "樣本進了月底的選樣會。如果選上，一家門市一本，她先問 140 本樣本冊怎麼算。",
    mail: "可以，但月底前沒看到樣本，這一季就先不排了。", mailKind: "next",
    clue: "門市數、品類、截止日都講得出來。這種規模的公司，運費由工廠吸收是禮遇，也搶到了時間。" },
  { id: "kinu", company: "Kinu Atelier", person: "Hana Mori", role: "室內設計事務所", city: "Kyoto",
    note: "「12 間客房想用紙質花鳥圖案，業主下週要看。」", want: "paper", account: true,
    accountReply: "沒問題，這是我們的快遞帳號。", hit: "業主選了玉蘭，先訂一間樣品房的量。",
    mail: "玉蘭那本可以寄嗎？快遞帳號附在信裡。", mailKind: "next",
    clue: "規模小，可是房間數、圖案、日期都有了。小案子也能很快成單。" },
  { id: "dune", company: "Dune Archive", person: "Rami Noor", role: "新買家", city: "Dubai",
    note: "「三本都好漂亮，可以把全系列寄給我嗎？」", want: null, account: false,
    accountReply: "（沒有回信）", hit: "「收到了，很漂亮，謝謝！」之後就沒有消息了。", hitKind: "shelf",
    mail: "其實是一間咖啡館的一面牆，大概 20 平方公尺。", mailKind: "next",
    clue: "他什麼都要，卻沒說要用在哪裡。先問一句用途，比寄三本更快知道答案。" },
  { id: "menon", company: "Menon Traders", person: "Priya Menon", role: "批發", city: "Chennai",
    note: "「素色不織布，一個系列先拿 180 本，分給下面的店。」", want: "nonwoven", account: true,
    accountReply: "帳號給你，今天就可以寄。", hit: "「素色這本可以。180 本什麼時候能到？」她同時問了第一批的箱數。",
    mail: "不織布那本先寄來，帳號在這裡。", mailKind: "next",
    clue: "名片最樸素，訊號卻最強：一個系列要幾本樣本冊，大約就是他下面有幾家店。" },
  { id: "nordhaus", company: "Nordhaus Hotels", person: "Lukas Brandt", role: "飯店集團採購", city: "Hamburg",
    note: "「我們集團有 60 間飯店。目前沒有案子，先看看。」", want: null, account: false,
    accountReply: "抱歉，公司規定不提供快遞帳號。", hit: "「已收到，放進資料室了。」", hitKind: "shelf",
    mail: "明年三月有兩間要翻新，那時候再寄最好。", mailKind: "next",
    clue: "公司很大，但現在沒有案子。名氣不等於需求，先問到時間點就好。" },
  { id: "marques", company: "Casa Marques", person: "Sofia Marques", role: "網路零售", city: "Lisbon",
    note: "「我只要拍照用的小片，不用整本。」", want: "swatch", account: true,
    accountReply: "帳號給你，小片就好，謝謝。", hit: "照片拍好了，她先上架三款，問 30 捲能不能出。",
    mail: "剪三款小片給我就好，帳號附上。", mailKind: "next",
    clue: "她已經說清楚要什麼了。照著寄最省錢，也最快。" },
  { id: "whitlock", company: "Whitlock & Co.", person: "Tom Whitlock", role: "未註明", city: "Melbourne",
    note: "「這款 PVC 底材多少克？是哪一家工廠做的？」", want: null, account: false,
    accountReply: "你們出吧，寄整套來。", hit: "他又來信問底材克重和工廠地址，還是沒說要賣到哪裡。", hitKind: "none",
    mail: "他只回了一句：底材到底多少克？", mailKind: "none",
    clue: "他問的都是怎麼做，不是怎麼賣。先弄清楚他是誰，再決定給多少資料。" },
  { id: "duarte", company: "Duarte Interiores", person: "Ana Duarte", role: "進口商", city: "São Paulo",
    note: "兩天來了攤位兩次。「不織布的交期要多久？能不能混款裝櫃？」", want: "nonwoven", account: true,
    accountReply: "當然，我都飛了一整天來看展了。帳號在這裡。", hit: "她挑了六款，請你報混款一櫃的價格。",
    mail: "我記得你！不織布那本請寄給我，帳號附上。", mailKind: "next",
    clue: "專程飛來、又回來第二次，還問到交期和裝櫃。她花的旅費就是誠意。" },
];

// What happens to one card. pay: mail (ask first, send nothing), buyer (their courier account), factory.
export function outcome(buyer, { book = null, pay = "mail" } = {}) {
  if (pay === "mail" || !book) return { kind: buyer.mailKind, cost: 0, events: [[2, buyer.mail]] };
  if (pay === "buyer" && !buyer.account) return { kind: "none", cost: 0, stuck: true, events: [[2, buyer.accountReply]] };
  const own = pay === "buyer";
  const cost = own ? 0 : freight(book);
  const events = [...(own ? [[2, buyer.accountReply]] : []), [own ? 5 : 4, `（${BOOKS[book].name === "三本都寄" ? "三本樣本冊" : BOOKS[book].name === "剪樣" ? "剪樣" : BOOKS[book].name + "樣本冊"}送到 ${buyer.city}）`]];
  const day = own ? 7 : 6;
  if (!buyer.want) return { kind: buyer.hitKind, cost, events: [...events, [day, buyer.hit]] };
  if (book === buyer.want) return { kind: "deal", cost, events: [...events, [day, buyer.hit]] };
  if (book === "all" && buyer.want !== "swatch") return { kind: "deal", cost, extra: true, events: [...events, [day, `${buyer.hit}另外兩本沒有翻開。`]] };
  const wrong = book === "swatch" ? "小片看不出整面牆的樣子。可以寄那本樣本冊嗎？"
    : buyer.want === "swatch" ? "整本太多了，我只要小片。可以重寄嗎？"
    : `這本不是我要的，我說的是${BOOKS[buyer.want].name}。可以重寄嗎？`;
  return { kind: "next", cost, wrong: true, events: [...events, [day, wrong]] };
}
// Days with nothing to read are skipped.
export const nextDay = (plan, day) => { for (let d = day + 1; d < 7; d++) if (BUYERS.some(b => outcome(b, plan[b.id]).events.some(([at]) => at === d))) return d; return 7; };
export const spent = plan => BUYERS.reduce((sum, b) => sum + outcome(b, plan[b.id]).cost, 0);

export function summary(plan) {
  const rows = BUYERS.map(buyer => ({ buyer, choice: plan[buyer.id] ?? {}, ...outcome(buyer, plan[buyer.id]) }));
  const count = kind => rows.filter(r => r.kind === kind).length;
  const quiet = rows.filter(r => r.cost && (r.kind === "shelf" || r.kind === "none")).reduce((s, r) => s + r.cost, 0);
  const deals = count("deal");
  const title = deals >= 5 ? "五筆試單的機會，都留住了" : deals >= 3 ? `${deals} 筆試單在談，還有漏掉的` : deals ? `只有 ${deals} 筆往前走` : count("next") >= 4 ? "問清楚了，可是樣本還沒出門" : "大家都客氣，沒有人往前走";
  return { rows, deals, next: count("next"), silent: count("none") + count("shelf"), spent: spent(plan), quiet, title };
}

// The visitor's own cards. Four things the good cards in the game had in common, and one warning.
// It counts what is known; it does not say who will buy.
export const CLUES = [
  ["use", "知道用在哪裡、賣給誰", "Where will it be used, or who do you sell to?", "先問用途"],
  ["date", "說得出時間", "When do you need it?", "先問時間"],
  ["amount", "說得出數量或門市數", "How many would you need for a first order?", "先問數量"],
  ["pays", "願意出樣品運費", "The samples are free. Could you share your courier account?", "先問快遞帳號"],
];
export const WARN = ["how", "只問怎麼做、誰做的", "Which market do you sell to, and through which channel?", "先弄清楚他是誰"];
export const MOST = 8;
export function rank(cards) {
  return cards.map((card, at) => {
    const known = CLUES.filter(([k]) => card.has.includes(k)).length, gap = CLUES.find(([k]) => !card.has.includes(k));
    const how = card.has.includes(WARN[0]);
    const [, , ask, next] = how ? WARN : gap ?? ["", "", "Shall we prepare a quotation for a trial order?", "寄樣品，直接談試單"];
    return { ...card, at, known, how, next, ask };
  }).sort((a, b) => a.how - b.how || b.known - a.known || b.has.includes("date") - a.has.includes("date") || a.at - b.at);
}
export const asText = rows => rows.map((r, i) => `${i + 1}. ${r.name || `第 ${r.at + 1} 張`}：${r.next}\n   ${r.ask}`).join("\n");
