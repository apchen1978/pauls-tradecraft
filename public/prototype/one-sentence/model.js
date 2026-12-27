// One sentence passes through three pairs of hands, and all three are yours.
// clear = keeps what was said, loud = turns a wish into a promise, vague = loses the point.
export const ASK = ["We’re hoping to have the approval sample by the end of October, if possible.", "我們希望 10 月底前收到確認樣，如果可以的話。"];
export const HANDS = [
  { day: "10 月 14 日", to: "轉給工廠", options: {
    loud: "客戶 10 月底一定要收到樣品，拜託趕一下。",
    clear: "客戶希望 10 月底前「收到」確認樣，還沒說是死線。最快哪天能寄出？",
    vague: "客戶在問樣品，盡快喔。" } },
  { day: "10 月 15 日", to: "回覆 Grace", options: {
    vague: ["The factory says it should be fine.", "工廠說應該可以。"],
    loud: ["No problem. You’ll have it by the end of October.", "沒問題，10 月底一定收到。"],
    clear: null } },
  { day: "10 月 23 日", to: "工廠說顏色要重打，會晚四天", options: {
    clear: ["The color needs another round. We’ll ship on the 31st, and you should have it around November 3. Here’s today’s photo.", "顏色要重打一次，改 31 日寄出，預計 11 月 3 日前後收到。附上今天的照片。"],
    vague: ["There’s a small issue, but it’ll be ready soon.", "有點小狀況，很快就好。"],
    loud: null } },
];
export const FACTORY = {
  clear: "染色排在 22 日。順利的話 27 日寄出，路上大約三天。",
  loud: "好啦，我先插單，別人的往後挪。應該可以。",
  vague: "應該可以，我看看。",
};
// What you can honestly tell the client depends on what you asked the factory.
export const secondClear = first => first === "clear"
  ? ["If dyeing goes well, we’ll ship on the 27th. That’s the shipping date, not arrival. I’ll confirm on the 23rd.", "順利的話 27 日寄出。這是寄出日，不是收到日。23 日我再跟你確認。"]
  : ["I don’t have a firm date yet. I’ll ask the factory and get back to you tomorrow.", "我還沒有確定的日期。我問清楚工廠，明天回覆你。"];
export const SILENT = "先不說，等寄出再告訴她";
export const BOSS = {
  clear: first => first === "clear" ? "供應商預計 27 日寄出，23 日會再確認。" : "供應商還沒有確定日期，明天會回覆。",
  loud: () => "供應商答應了，10 月底會到。",
  vague: () => "供應商說沒問題，10 月底會到。",
};

export function ending([first, second, third]) {
  const told = third === "clear";
  const mood = told && second === "clear" ? "open" : "skeptical";
  const message = second === "loud"
    ? told ? ["Thanks for telling me early. But you said I’d have it by October 31. I already told my manager.", "謝謝你早點說。可是你說過 10 月底一定會到，我已經跟主管報告了。"]
           : ["It’s November 1. Where is the sample you promised?", "今天 11 月 1 日了。你答應的樣品呢？"]
    : second === "vague"
    ? told ? ["Oh. I thought it was already settled. Could you give me a date next time?", "喔，我以為已經確定了。下次可以直接給我日期嗎？"]
           : ["You said it should be fine. So is it coming or not?", "你說應該可以。所以到底會不會來？"]
    : told ? ["Got the photo. November 3 works. I’ll move our meeting to the 4th.", "照片收到了。11 月 3 日可以，我把會議改到 4 日。"]
    : third === "vague" ? ["Soon? I need a day so I can book the meeting.", "很快是哪一天？我要排會議。"]
    : ["You said you’d confirm on the 23rd. I’ve been waiting.", "你說 23 日會確認，我一直在等。"];
  if (first !== "clear" && second === "clear" && third === "loud") message.splice(0, 2, "You said you’d get back to me. I’ve been waiting.", "你說會回覆我，我一直在等。");
  const side = first === "loud" ? "為了這句「一定要」，工廠插了單。另一位客人的貨晚了三天。"
    : first === "vague" ? "工廠只聽到「樣品」，先寄了一小塊色樣。Grace 要的是整幅的確認樣。" : "";
  // The first hand where the sentence changed.
  const slip = [first, second, third].findIndex(kind => kind !== "clear");
  const drift = [first, second, third].filter(kind => kind !== "clear").length;
  const title = drift === 0 ? "這句話，原封不動走到最後" : drift === 1 ? "只走樣了一次" : drift === 2 ? "「希望」，慢慢變成了別的意思" : "傳到最後，已經不是同一句話";
  return { mood, message, side, slip, drift, title };
}
export const PHRASES = [
  ["轉給工廠", "客戶「希望」＿月＿日前「收到」，還沒說是死線。最快哪天能寄出？", "The client is hoping to receive it by ___. It’s not a hard deadline yet. What’s the earliest you can ship?"],
  ["回覆客戶", "順利的話＿日寄出，預計＿日收到。＿日我再跟你確認。", "If all goes well, we’ll ship on ___ and you should have it around ___. I’ll confirm on ___."],
  ["情況變了", "今天先告訴你：原本＿日，現在改成＿日，原因是＿。", "I want to let you know today: the date has moved from ___ to ___, because ___."],
];

// The ending as a short film: one scene for each pair of hands, then what Grace writes.
// state says what is left of the wish in that scene.
const LEFT = [
  { clear: "「希望」還在", loud: "「希望」變成「一定要」", vague: "日期不見了" },
  { clear: "不確定的，就說不確定", loud: "「希望」變成了承諾", vague: "只剩「應該可以」" },
  { clear: "壞消息，當天就說", loud: "壞消息，沒說出口", vague: "「很快」不是日期" },
];
export const lineOf = (picks, hand) => {
  const kind = picks[hand];
  if (hand === 0) return HANDS[0].options[kind];
  if (hand === 1) return (HANDS[1].options[kind] ?? secondClear(picks[0]))[1];
  return HANDS[2].options[kind]?.[1] ?? SILENT;
};
export const readTime = text => Math.max(2600, 1300 + [...text].length * 95);
export function film(picks) {
  const e = ending(picks);
  const scenes = [
    { when: "一開始", who: "Grace 說", text: ASK[1], left: "「希望」", ok: true },
    ...picks.map((kind, i) => ({ when: HANDS[i].day, who: ["你轉給工廠", "你回覆 Grace", "工廠說會晚四天"][i], text: lineOf(picks, i), left: LEFT[i][kind], ok: kind === "clear" })),
    { when: "11 月 1 日", who: "Grace 說", text: e.message[1], left: e.drift ? `走樣 ${e.drift} 次` : "一路都在", ok: e.mood === "open" },
  ];
  return scenes.map(s => ({ ...s, dwell: readTime(s.who + s.text) }));
}

// The visitor's own sentence. It reads words, not minds: it marks what is written and asks about what is not.
const MONTH = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const DAY = "\\d{1,2}(?:st|nd|rd|th)?";
const RULES = [
  ["soon", /\b(?:as soon as possible|asap|a\.s\.a\.p\.?|soon|shortly|quickly|urgent(?:ly)?)\b|盡快|儘快|趕快|很快/gi],
  ["when", new RegExp(`\\b(?:end of |early |mid[- ]|late |beginning of )?${MONTH}\\b\\.?(?: ${DAY}\\b(?!:))?|\\b${DAY} (?:of )?${MONTH}\\b`, "g")],
  // "may" is usually a verb, so the month needs a day or a word such as "by" beside it.
  ["when", new RegExp(`\\bMay ${DAY}\\b|\\b${DAY} (?:of )?May\\b|\\b(?:end of|early|mid|late|by|before|in|until) May\\b`, "g")],
  ["when", /\b(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b|\b(?:next |this )?(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b|\b(?:end of )?(?:the |this |next )(?:week|month)\b|\b(?:today|tomorrow)\b|\b(?:in|within) (?:\d+|two|three|four|six) (?:days|weeks)\b|\d{1,2} ?月 ?(?:\d{1,2} ?[日號]|底|初|中旬?)|(?:下|這|本)(?:週|周|星期|禮拜)[一二三四五六日天]?|(?:下個?)?月底|今天|明天|後天/gi],
  ["firm", /\b(?:must|have to|has to|required|deadline|no later than|at the latest|cannot be late|can’t be late|can't be late)\b|一定要?|必須|務必|最晚|不能晚|死線/gi],
  ["need", /\bneed(?:s|ed)?\b|需要/gi],
  ["wish", /\b(?:hop(?:e|es|ing)|would (?:like|love|prefer)|we['’]d (?:like|love|prefer)|i['’]d (?:like|love|prefer)|if possible|if you can|ideally|preferably|would it be possible|could you|can you|aiming (?:for|to)|target(?:ing)?)\b|希望|如果可以|可以的話|方便的話|最好/gi],
  ["arrive", /\b(?:receiv(?:e|ed|ing)|arriv(?:e|es|al|ing)|deliver(?:ed|y)?|in hand|have (?:it|them|the)|get (?:it|them|the)|ETA)\b|收到|到貨|送到|抵達/gi],
  ["ship", /\b(?:ship(?:ped|ping|s)?|dispatch(?:ed)?|sent|ETD)\b|\bsend\b(?! (?:me|us)? ?(?:the|a|your)? ?(?:new |latest )?(?:price|quot|catalog|list|info|photo|invoice))|寄出|出貨|出港|發貨/gi],
];
const NOT = /(?:\b(?:not|no|never|don['’]t|doesn['’]t|isn['’]t|without|may|might|could)(?: (?:a|an|the|yet|really|any))*|不|沒有|不用|不是)\s*$/i;
export function readSentence(text) {
  const found = [];
  for (const [kind, rule] of RULES) for (const m of text.matchAll(rule)) {
    if ((kind === "firm" || kind === "need") && NOT.test(text.slice(0, m.index))) continue;
    found.push({ kind, at: m.index, end: m.index + m[0].length, word: m[0] });
  }
  // Where two rules meet, the one that starts first wins, then the longer one.
  found.sort((a, b) => a.at - b.at || b.end - a.end);
  const marks = [];
  for (const f of found) if (!marks.length || f.at >= marks.at(-1).end) marks.push(f);
  const has = kind => marks.some(m => m.kind === kind);
  const tone = has("firm") ? has("wish") ? "both" : "firm" : has("need") ? "need" : has("wish") ? "wish" : "none";
  const date = has("when") ? "date" : has("soon") ? "soon" : "none";
  const point = has("arrive") ? has("ship") ? "both" : "arrive" : has("ship") ? "ship" : "none";
  return { marks, tone, date, point };
}
export const READ = {
  tone: { wish: ["語氣是「希望」", "還不是死線，別替他說成一定要。"], firm: ["語氣是「一定要」", "先問工廠做不做得到，再答應。"], need: ["語氣是「需要」", "比希望重一點，還沒說是死線。"], both: ["有希望，也有一定要", "兩種語氣都在，要問清楚是哪一種。"], none: ["沒看到語氣", "不知道是希望，還是死線。"] },
  date: { date: ["有時間", "照他的原話轉，別自己換算。"], soon: ["只有「盡快」", "盡快不是日期，每個人想的都不一樣。"], none: ["沒看到時間", "沒有時間，工廠就排不進去。"] },
  point: { arrive: ["說的是「收到」", "扣掉路上的天數，才是寄出日。"], ship: ["說的是「寄出」", "他收到的日子還要再往後算。"], both: ["收到、寄出都提到", "要確認那個日期是哪一個。"], none: ["沒說是收到還是寄出", "兩個日期可以差好幾天。"] },
};
// What is still open becomes a question; what was said goes on in the client's own words.
export function passOn(text) {
  const r = readSentence(text), ask = [];
  if (r.date !== "date") ask.push(["Which date do you have in mind?", "你想的是哪一天？"]);
  if (r.date === "date" && (r.point === "none" || r.point === "both")) ask.push(["Is that the date you need it in hand, or the date we should ship it?", "這是你要收到的日子，還是我們寄出的日子？"]);
  if (r.tone !== "firm") ask.push(["Is it a fixed deadline, or a target?", "這是死線，還是希望的時間？"]);
  const tone = { wish: "他的語氣是希望，還沒說是死線。", need: "他說需要，還沒說是死線。", firm: "他說一定要，先看做不做得到，還沒答應他。", both: "語氣有希望也有一定要，我會再問清楚。", none: "他沒說是希望還是死線，我會再問清楚。" }[r.tone];
  const date = r.date === "date" ? { arrive: "他說的時間是收到，不是寄出。", ship: "他說的時間是寄出，不是收到。" }[r.point] ?? "還不確定是收到還是寄出的日子。" : "他還沒給日期。";
  return { ...r, ask, factory: `客戶原話：「${text.trim()}」\n${tone}${date}\n最快哪天能寄出？` };
}
export const TRY = [
  "We’d love to receive the samples by March 20, if possible.",
  "We need the goods ASAP. Please ship soon.",
  "The shipment must arrive no later than May 6.",
];
