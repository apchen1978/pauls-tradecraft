// Four calls and one phone that stays silent. You are the sales director with a limit;
// anything above it goes to the owner. The judgments follow one person's experience.
export const LIMIT = 3000;
// option: [id, label, how to say it, cost, needs the owner, reply (en), reply (zh), half a year later, lesson kind]
export const CLIENTS = [
  { id: "amelie", name: "Amélie Laurent", role: "品牌客戶 · Paris", voice: "fr-FR-VivienneMultilingualNeural",
    facts: ["國際品牌，標準很高", "合作四年，你的型錄第一頁就是她的店", "這批 300 捲，色差肉眼看得出來"],
    ask: ["The color is off, and our customers can see it. I need all three hundred rolls remade.", "顏色不對，客人一眼就看得出來。三百捲全部要重做。"],
    options: [
      ["remake", "全部補做，舊貨請她在當地銷毀", "We’ll remake all of them. Please dispose of the old rolls locally.", 4200, true, "Thank you. That’s why we work with you.", "謝謝。這就是我們跟你們合作的原因。", "這一單虧了。但她把你們介紹給另一個品牌。", "hold"],
      ["credit", "不補做，下一單折 8%", "We can take eight percent off your next order.", 900, false, "A discount doesn’t fix what’s on our customers’ walls.", "折扣救不了已經貼在客人牆上的東西。", "折扣她沒有用。下一季的訂單，她找了別家。", "lose"],
      ["return", "請她把貨全部寄回來再判斷", "Please send everything back so we can check.", 1800, false, "Send it all back? Who pays for that?", "全部寄回去？這筆運費誰出？", "光是回運就花掉一筆，最後還是得補做，而且晚了六週。", "cost"],
    ],
    why: "品牌客戶的口碑比這一單大。明知會虧，也補做。舊貨在當地銷毀，因為回運也是一筆錢。" },
  { id: "oscar", name: "Oscar Lindqvist", role: "新創品牌 · Stockholm", voice: "en-GB-ThomasNeural",
    facts: ["第二次下單，一次 20 捲", "還沒有固定的店", "每次都會多問一點折扣"],
    ask: ["We’re still small, so could you give us fifteen percent off, and free shipping?", "我們還很小，可以打八五折、再免運費嗎？"],
    options: [
      ["give", "都答應，當作扶持新客戶", "Okay, fifteen percent off, and we’ll cover shipping.", 700, false, "Amazing! Could we do the same next time?", "太棒了！下次也可以一樣嗎？", "他又下了三次小單，每次都從八五折開始談。", "cost"],
      ["swap", "價格不變，給他小量現貨可選", "I can’t change the price, but I can offer small quantities from stock.", 0, false, "Oh, stock is actually easier for us. Send me the list.", "喔，現貨其實更適合我們。把清單寄給我。", "他固定從現貨挑，量不大，但不占用你的產線。", "hold"],
      ["no", "直接說沒辦法", "I’m afraid we can’t do that.", 0, false, "Okay. I’ll look around, then.", "好吧，那我再看看別家。", "他沒有再下單。少了一個小客戶，你的時間也省了下來。", "stall"],
    ],
    why: "小客戶幾乎不讓價，因為每一次讓步都會變成下一次的起點。可以換成不花成本的方式。" },
  { id: "rahul", name: "Rahul Mehta", role: "中型進口商 · Mumbai", voice: "en-IN-PrabhatNeural",
    facts: ["往來兩年，量穩定", "上一筆貨款晚了 45 天，還有一半沒付", "這次想放帳 120 天"],
    ask: ["Business is slow. Ship this one now, and I’ll pay you in one hundred and twenty days.", "最近生意慢。這批你先出，我 120 天後付款。"],
    options: [
      ["open", "同意放帳 120 天，先保住訂單", "All right, we’ll ship now on a hundred and twenty days.", 0, false, "Excellent. You are a true partner.", "太好了，你真是好夥伴。", "120 天過了，他還在說下週付。兩批貨款都卡著，原料錢得自己先墊。", "lose"],
      ["clear", "先結清舊款，再談這一批的訂金", "Let’s settle the last invoice first, and then we can talk about a deposit.", 0, false, "Hmm. Give me until Friday. I’ll clear the old one.", "嗯，給我到週五。舊的我先結掉。", "舊款收齊了。之後每一批都先付三成訂金才排產。", "hold"],
      ["stop", "停止出貨，等他全部付清", "We’ll stop all shipments until everything is paid.", 0, false, "After two years? Fine. Do what you want.", "合作兩年了，你這樣？好，隨便你。", "錢最後收回來了，但他把訂單轉走一半。", "stall"],
    ],
    why: "賒帳是風險最高的一種讓。今天不用花錢，所以最容易答應，也最容易拖垮帳期。" },
  { id: "elena", name: "Elena García", role: "專案客戶 · Mexico City", voice: "en-US-EmmaMultilingualNeural",
    facts: ["旗艦店三週後開幕", "晚了十天，是因為她中途改過一次花色", "整批空運要 US$2,600"],
    ask: ["We open in three weeks! Can you air freight the whole order and cover the cost?", "我們三週後就開幕！整批改空運，費用你們吸收，可以嗎？"],
    options: [
      ["all", "整批空運，工廠全出", "We’ll fly the whole order and cover the cost.", 2600, false, "You saved me! Thank you, thank you!", "你救了我！謝謝，謝謝！", "開幕很順利。後來的兩個案子，她也都等到最後一刻才確認。", "cost"],
      ["split", "先空運開幕要用的 40 捲，運費各半", "Let’s fly the forty rolls you need for the opening, and share the cost.", 450, false, "Forty is enough for the front wall. Okay, let’s share it.", "正面那道牆，四十捲夠了。好，一人一半。", "正門那面牆準時完工。她後來會提早一個月給確認稿。", "hold"],
      ["sea", "照原計畫走海運", "I’m sorry, we have to keep it on the ship.", 0, false, "Then I’ll have empty walls on opening day.", "那開幕那天，我的牆就是空的。", "開幕照片裡有一面空牆。下一間店，她沒有找你。", "lose"],
    ],
    why: "趕專案的人才真的需要空運。先問開幕那天非有不可的是哪些，通常不是全部。" },
];
export const SILENT = { id: "kenji", name: "Kenji Mori", role: "最大的客戶 · Osaka",
  facts: ["佔你全年業績三成", "合作十一年，從不抱怨", "已經四個月沒有下單，也沒有來電"],
  options: [
    ["call", "主動打給他，帶一個為他開發的新系列", "I’ve been working on a new collection with you in mind.", 600, "我正想著，你們怎麼還沒打來。下週過來談吧。", "新系列成了他今年的主力。原來另一家工廠也正在找他。", "hold"],
    ["wait", "先不打擾，等他有需要再說", "", 0, "（電話還是沒有響）", "半年後你才聽說，他換了供應商。他沒有抱怨過，也沒有說再見。", "lose"],
  ],
  why: "大客戶不是等他開口才讓，而是主動提案。會吵的客人你都記得，安靜的那位最容易忘。" };

const pick = (client, id) => client.options.find(o => o[0] === id);
export const spent = plan => CLIENTS.reduce((sum, c) => { const o = pick(c, plan[c.id]); return sum + (o && !o[4] ? o[3] : 0); }, 0);
export function read(plan) {
  const rows = [...CLIENTS.map(c => { const o = pick(c, plan[c.id]); return { client: c, label: o[1], cost: o[3], owner: o[4], later: o[7], kind: o[8] }; }),
    (() => { const o = pick(SILENT, plan.kenji); return { client: SILENT, label: o[1], cost: o[3], owner: false, later: o[5], kind: o[6] }; })()];
  const n = kind => rows.filter(r => r.kind === kind).length;
  const quiet = plan.kenji === "wait";
  const title = n("hold") === 5 ? "五位都留住了，你也知道自己為什麼讓" : quiet ? "會吵的你都處理了，安靜的那位走了" : n("cost") >= 2 ? "客人都很開心，錢也花得很快" : n("lose") >= 2 ? "省下了今天，丟了後面的生意" : "大致守住了，有幾位還能換個方式";
  return { rows, title, held: n("hold"), lost: n("lose"), total: rows.reduce((s, r) => s + r.cost, 0) };
}
