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
