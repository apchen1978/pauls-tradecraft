import bot from "./worker.js?v=3";

const $ = (id) => document.getElementById(id);
const make = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls || "" });
const EN = () => document.documentElement.dataset.lang === "en";
const T = (zh, en) => (EN() ? en : zh);
const products = bot.parseCsv(bot.samples.products);
const faq = bot.parseCsv(bot.samples.faq);

// ── English view of the (Traditional Chinese) engine ─────────────────
// The engine only reads and writes Chinese. For English visitors we turn a few English phrases into the
// Chinese question it reads, and show its reply line by line in English. Numbers are copied, never recomputed.
const NAME = { "TEA-01": "Alishan Jin Xuan", "TEA-02": "Shizhuo Qingxin Oolong", "TEA-03": "Zhulu Twin-Tin Gift Box", "TEA-05": "Alishan Winter Tea" };
const nameEn = (zh) => NAME[products.find((p) => p.name === zh)?.id] || zh;
const NOTE = {
  "帶淡淡奶香，第一次喝高山茶也容易入口": "Light milky aroma; an easy first high-mountain tea",
  "花香清雅，適合平常自己喝": "Delicate floral notes, good for everyday drinking",
  "雙罐分裝附禮盒，適合送禮": "Two tins in a gift box, made for giving",
  季節限定: "Seasonal only",
  "熱泡：5 克茶配 150cc 熱水，水溫約 95 度，第一泡 50 秒，之後每泡加 10 秒。": "Hot: 5 g of tea to 150 cc of water at about 95 °C; 50 seconds for the first steep, then 10 seconds more each time.",
  "冷泡：5 克茶配 600cc 冷開水，放冰箱 6 到 8 小時。": "Cold brew: 5 g of tea to 600 cc of cooled boiled water, in the fridge for 6 to 8 hours.",
  "付款後 1 到 2 個工作天寄出；確切到貨日要看物流，沒辦法先保證。": "Ships 1 to 2 working days after payment; the exact arrival date depends on the courier and can't be promised.",
  "請避光、避潮、密封，開封後盡快喝完。": "Keep away from light and damp, sealed; finish soon after opening.",
};
const WHY = {
  這件事要由負責人決定: "This is the owner's decision",
  "表裡沒有答案，不用猜的": "Not in the table, so it doesn't guess",
  在商品表找到了: "Found in the catalog",
  "在商品表找到了，照數量計算": "Found in the catalog, calculated from the quantity",
  "數量對不起來，先問清楚": "Quantity unclear, so it asks first",
  在常見問題表找到了: "Found in the FAQ",
  照店裡的運費規則: "Applied the shop's shipping rule",
  列出商品表裡有貨的: "Listed what's in stock",
};
const whyEn = (w) => WHY[w] || w;
function toEnglish(text) {
  return String(text).split("\n").map((line) => {
    let m;
    if ((m = line.match(/^・(.+?) (\S+) × (\d+)：(NT\$[\d,]+)$/))) return `・${nameEn(m[1])} ${m[2]} × ${m[3]}: ${m[4]}`;
    if ((m = line.match(/^・(.+?)：目前售完$/))) return `・${nameEn(m[1])}: sold out right now`;
    if ((m = line.match(/^・(.+?)：目前只剩 (\d+) 份，不夠 (\d+) 份$/))) return `・${nameEn(m[1])}: only ${m[2]} left, not enough for ${m[3]}`;
    if ((m = line.match(/^・(.+?) (\S+) (NT\$[\d,]+)$/))) return `・${nameEn(m[1])} ${m[2]} ${m[3]}`;
    if ((m = line.match(/^合計 (NT\$[\d,]+)（含運費 (NT\$[\d,]+)）$/))) return `Total ${m[1]} (includes ${m[2]} shipping)`;
    if ((m = line.match(/^合計 (NT\$[\d,]+)（已免運）$/))) return `Total ${m[1]} (free shipping)`;
    if ((m = line.match(/^　(.+)$/))) return `　${NOTE[m[1]] || m[1]}`;
    if (line.startsWith("您好，我是雲霧茶室的 AI 小幫手。目前有貨")) return "Hello, I'm Cloud Mist Tea House's AI helper. In stock now:";
    if ((m = line.match(/^想跟您確認數量。請寫成「(.+?) 2 份」/))) return `Let me confirm the quantity. Please write it like “${m[1]} 2 份” (份 = portion), one item per line, and I'll calculate.`;
    if (line.startsWith("這一題要由負責人親自回覆")) return "This one needs the owner to answer personally, so I won't answer automatically. You can leave the items and quantity here.";
    if ((m = line.match(/^滿 (NT\$[\d,]+) 免運，未滿運費 (NT\$[\d,]+)。$/))) return `Free shipping from ${m[1]}; below that, shipping is ${m[2]}.`;
    return NOTE[line] || line;
  }).join("\n");
}
const DIGIT = { one: 1, a: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
const TEA_WORDS = [[/jin ?xuan|milk oolong/i, "金萱"], [/qing ?xin|shizhuo|floral oolong/i, "青心烏龍"], [/zhulu|gift/i, "珠露"], [/winter/i, "冬片"]];
const TOPICS = [
  [/cheaper|discount|bargain|haggle|best price|lower the price/i, "可以算便宜一點嗎？"], [/wholesale|bulk/i, "批發"], [/refund|return|exchange/i, "退貨"],
  [/allerg|pregnan|medic|insomnia|blood pressure/i, "過敏"], [/real person|human|owner|manager/i, "真人"],
  [/shipping|free ship/i, "運費"], [/cold ?brew/i, "冷泡"], [/brew|steep|water temp|make it/i, "怎麼泡"],
  [/deliver|arrive|how long|dispatch/i, "多久到貨"], [/store|storage|keep|shelf/i, "保存"], [/menu|what do you (sell|have)|recommend|^\s*(hi|hello|hey)\b/i, "你好"],
  [/credit card|pay by card|accept card/i, "可以刷卡嗎？"],
];
function englishToQuery(text) {
  const teas = TEA_WORDS.map(([re, zh]) => ({ zh, at: text.search(re) })).filter((t) => t.at >= 0).sort((a, b) => a.at - b.at);
  if (teas.length) {
    const qty = [...text.matchAll(/\b(\d+|one|a|two|three|four|five|six|seven|eight|nine|ten|twelve)\s+(?:tins?|cans?|boxes|box|packs?|sets?|pcs|pieces)/gi)].map((m) => DIGIT[m[1].toLowerCase()] || Number(m[1]));
    const each = /\beach\b/i.test(text) ? "各" : "";
    return teas.map((t, i) => `${t.zh}${qty.length ? ` ${each}${qty[Math.min(i, qty.length - 1)]}罐` : ""}`).join("，");
  }
  return TOPICS.find(([re]) => re.test(text))?.[1] || text;
}

// ── The simulated shop: engine answers, plus a pause that the page acts out ──
const state = { msgs: [], held: false, notices: [] };
const BY = { table: ["程式查表", "Looked up by the program"], human: ["留給負責人", "Left for the owner"], ai: ["AI", "AI"] };

function render() {
  const log = $("log");
  log.replaceChildren();
  for (const m of state.msgs) {
    const box = make("div", "", `msg ${m.who}`);
    if (m.who === "sys") box.append(make("p", T(m.zh, m.en)));
    else {
      if (m.who === "owner") box.append(make("small", T("負責人（模擬）", "Owner (simulated)")));
      box.append(make("p", T(m.zh, m.en)));
      if (m.noteZh) box.append(make("small", T(m.noteZh, m.noteEn)));
      if (m.sent && EN() && m.who === "me") box.append(make("small", `→ ${m.sent}`));
    }
    log.append(box);
  }
  log.scrollTop = log.scrollHeight;

  $("state").textContent = state.held
    ? T("機器人對這位客人：已暫停（模擬 2 小時），不會再回答。", "Assistant for this customer: paused (simulated 2 hours), will not answer.")
    : T("機器人對這位客人：回答中。", "Assistant for this customer: answering.");
  $("state").dataset.held = String(state.held);
  $("notice-empty").hidden = state.notices.length > 0;
  $("notice-empty").textContent = T("還沒有通知。問第三題（殺價）就會有。", "No notice yet. Ask step 3 (the bargain) to get one.");
  $("notices").replaceChildren(...state.notices.map((n) => {
    const li = make("li");
    li.append(make("b", T("模擬 LINE 通知", "Simulated LINE notice")), make("span", T(
      `有客人在等您親自回覆。\n原因：${n.why}\n請打開 LINE 官方帳號的聊天室。機器人已對這位客人暫停 2 小時。`,
      `A customer is waiting for you to reply personally.\nReason: ${whyEn(n.why)}\nPlease open your LINE Official Account chat. The assistant is paused for this customer for 2 hours.`)));
    return li;
  }));
  $("owner-reply").disabled = !state.held;
  $("skip").disabled = !state.held;
  $("hint").textContent = state.held
    ? T("負責人回覆和快轉時間，現在可以按。真實程式不會知道負責人已回話，暫停固定 2 小時。", "Owner reply and fast-forward are available now. The real program can't tell the owner has replied; the pause is a fixed 2 hours.")
    : T("負責人回覆和快轉時間，要等轉給真人（第三步）之後才能按。", "Owner reply and fast-forward unlock after the handoff (step 3).");

  chips.forEach(({ button, zh, en, needsHold }) => {
    button.textContent = T(zh, en);
    button.disabled = needsHold && !state.held;
    button.title = button.disabled ? T("先完成第三步", "Finish step 3 first") : "";
  });
  $("q-label").textContent = T("輸入訊息", "Type a message");
  $("q").placeholder = T("輸入訊息", "Type a message (a few English phrases work)");
  $("send").textContent = T("送出", "Send");
  $("owner-reply").textContent = T("負責人從手機回覆（模擬）", "Owner replies from phone (simulated)");
  $("skip").textContent = T("快轉 2 小時（模擬時鐘）", "Fast-forward 2 hours (simulated clock)");
  $("reset").textContent = T("重新開始", "Reset");
  $("gaps-empty").textContent = T("還沒有。試試問「可以刷卡嗎」。", "None yet. Try asking “Do you take credit cards?”");
  $("copy-code").textContent = T("複製整份程式", "Copy the whole program");
  $("copy-prompt").textContent = T("複製這段話和程式", "Copy the text and the program");
  for (const li of $("gaps").children) li.querySelector("span").textContent = li.dataset.q;
}

const push = (m) => { state.msgs.push(m); render(); };

async function ask(visible, query = visible) {
  const typed = typeof visible === "string" ? { zh: visible, en: visible } : visible;
  push({ who: "me", zh: typed.zh, en: typed.en, sent: query !== typed.en && query !== typed.zh ? query : "" });
  if (state.held) {
    return push({ who: "sys", zh: "機器人沒有回應：這位客人正在等負責人，已暫停（模擬）。", en: "The assistant stays silent: this customer is waiting for the owner, so it is paused (simulated)." });
  }
  const result = await bot.answer(query, { products, faq });
  const [byZh, byEn] = BY[result.by];
  push({ who: "shop", zh: result.text, en: toEnglish(result.text), noteZh: `${byZh}：${result.why}`, noteEn: `${byEn}: ${whyEn(result.why)}` });
  if (result.human) {
    state.held = true;
    state.notices.push({ why: result.why });
    push({ who: "sys", zh: "已通知負責人（模擬），並暫停回答這位客人。", en: "The owner has been notified (simulated) and the assistant is paused for this customer." });
    if (result.why.startsWith("表裡沒有")) addGap(query);
  }
}

function addGap(question) {
  if ([...$("gaps").children].some((li) => li.dataset.q === question)) return;
  $("gaps-empty").hidden = true;
  const li = make("li");
  li.dataset.q = question;
  const form = make("form");
  const input = Object.assign(make("input"), { maxLength: 200 });
  input.placeholder = T("您會怎麼回答？", "How would you answer?");
  input.setAttribute("aria-label", T(`「${question}」的答案`, `Answer for “${question}”`));
  form.append(input, make("button", T("補進表裡", "Add to FAQ"), "btn"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!input.value.trim()) return input.focus();
    const spaced = /[A-Za-z]/.test(question); // English: keep words (4+ letters); Chinese has no spaces to keep
    faq.push({ keywords: spaced ? question.replace(/[^\w\s]/g, "").split(/\s+/).filter((w) => w.length > 3).join(" ") || question : question.replace(/[\s？?。！!]/g, ""), answer: input.value.trim() });
    li.remove();
    $("gaps-empty").hidden = $("gaps").children.length > 0;
    reset();
    ask(question);
  });
  li.append(make("span", question), form);
  $("gaps").append(li);
  $("edit").open = true;
}

function reset() {
  state.msgs = [];
  state.held = false;
  state.notices = [];
  push({ who: "shop", zh: "您好，我是雲霧茶室的 AI 小幫手。想找什麼茶？", en: "Hello, I'm Cloud Mist Tea House's AI helper. Which tea are you after?" });
}

const chips = [
  { zh: "1 · 金萱兩罐多少？", en: "1 · How much for two tins of Jin Xuan?", ask: { zh: "金萱兩罐多少？", en: "How much for two tins of Jin Xuan?" }, query: "金萱兩罐多少？" },
  { zh: "2 · 冬片還有嗎？", en: "2 · Is there any winter tea left?", ask: { zh: "冬片還有嗎？", en: "Is there any winter tea left?" }, query: "冬片還有嗎？" },
  { zh: "3 · 可以算便宜一點嗎？", en: "3 · Could you do a better price?", ask: { zh: "可以算便宜一點嗎？", en: "Could you do a better price?" }, query: "可以算便宜一點嗎？" },
  { zh: "4 · 那金萱兩罐呢？（轉真人之後）", en: "4 · And two tins of Jin Xuan? (after the handoff)", ask: { zh: "那金萱兩罐呢？", en: "And two tins of Jin Xuan?" }, query: "金萱兩罐", needsHold: true },
].map((c) => {
  const button = make("button");
  button.type = "button";
  button.addEventListener("click", () => ask(c.ask, c.query));
  $("chips").append(button);
  return { ...c, button };
});

$("ask").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = $("q").value.trim();
  if (!q) return;
  $("q").value = "";
  ask(q, EN() ? englishToQuery(q) : q);
});
$("owner-reply").addEventListener("click", () => push({ who: "owner", zh: "您好，我是負責人，這題由我來回覆。（模擬回覆）", en: "Hi, this is the owner. I'll take this one. (simulated reply)" }));
$("skip").addEventListener("click", () => {
  state.held = false;
  push({ who: "sys", zh: "模擬時鐘快轉 2 小時：暫停結束，機器人會再開口。", en: "Simulated clock moved forward 2 hours: the pause is over and the assistant will answer again." });
});
$("reset").addEventListener("click", reset);

// ── The editable catalog ──────────────────────────────────────
for (const p of products) {
  const row = make("tr");
  const name = make("th", p.name);
  name.scope = "row";
  row.append(name);
  for (const [field, zh, en] of [["price", "價格", "price"], ["stock", "庫存", "stock"]]) {
    const cell = make("td");
    const input = Object.assign(make("input"), { type: "number", min: 0, max: 99999, value: p[field] });
    input.setAttribute("aria-label", `${p.name} ${zh}/${en}`);
    input.addEventListener("input", () => { p[field] = String(Math.max(0, Math.floor(Number(input.value) || 0))); });
    cell.append(input);
    row.append(cell);
  }
  $("goods").append(row);
}

// ── Language switch ───────────────────────────────────────────
function setLang(lang) {
  document.documentElement.dataset.lang = lang;
  document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState({}, "", url);
  $("back").href = `../?lang=${lang}`;
  document.title = T("LINE 客服模擬｜雲霧茶室 · Paul's Tradecraft", "LINE assistant simulation | Cloud Mist Tea House · Paul's Tradecraft");
  document.querySelectorAll(".lang-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.langSet === lang)));
  render();
}
document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.langSet)));

// A link to a step inside a closed section opens that section first.
function openTarget() {
  const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
  const box = target?.closest("details") || (target?.tagName === "DETAILS" ? target : null);
  if (box) box.open = true;
}
addEventListener("hashchange", openTarget);

$("prompt").value = `我開的是（水果團購）。附上的程式是一個 LINE 客服機器人，原本給茶行用。
請幫我改成適合我的店，一步一步來：

1. 先問我最多五個問題，弄清楚我賣什麼、怎麼出貨、哪些事一定要我親自決定。
2. 告訴我商品表需要哪些欄位，並用我的商品做三列範例。
3. 把程式改好，整份給我，並說明改了哪些地方。
4. 列出十句客人可能會問的話，包含故意刁難的，讓我上線前測試。

不要拿掉這三件事：確認訊息來自 LINE 的檢查、價錢由程式照表計算、沒把握就轉給真人。
不要叫我把任何密碼貼給你。`;

async function copy(text, button) {
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = T("已複製", "Copied");
  } catch {
    button.textContent = T("沒有複製成功，請打開程式手動複製", "Copy failed; open the program and copy it by hand");
  }
  setTimeout(() => { button.textContent = label; }, 2500);
}
let code = "";
fetch("worker.js?v=3").then((r) => r.text()).then((t) => { code = t; });
$("copy-code").addEventListener("click", (e) => copy(code, e.currentTarget));
$("copy-prompt").addEventListener("click", (e) => copy(`${$("prompt").value}\n\n程式：\n${code}`, e.currentTarget));

reset();
setLang(EN() ? "en" : "zh");
openTarget();
