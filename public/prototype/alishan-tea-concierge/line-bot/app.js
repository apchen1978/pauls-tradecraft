import bot from "./worker.js?v=3";

const $ = (id) => document.getElementById(id);
const make = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text ?? "", className: cls || "" });
const products = bot.parseCsv(bot.samples.products);
const faq = bot.parseCsv(bot.samples.faq);
const BY = { table: "程式查表", human: "留給負責人", ai: "AI" };

function bubble(text, who, note) {
  const box = make("div", "", `msg ${who}`);
  box.append(make("p", text));
  if (note) box.append(make("small", note));
  $("log").append(box);
  $("log").scrollTop = $("log").scrollHeight;
}

async function ask(question) {
  bubble(question, "me");
  const result = await bot.answer(question, { products, faq });
  bubble(result.text, "shop", `${BY[result.by]}：${result.why}`);
  if (result.human && result.why.startsWith("表裡沒有")) addGap(question);
}

function addGap(question) {
  if ([...$("gaps").children].some((li) => li.dataset.q === question)) return;
  $("gaps-empty").hidden = true;
  const li = make("li");
  li.dataset.q = question;
  const form = make("form");
  const input = Object.assign(make("input"), { maxLength: 200, placeholder: "您會怎麼回答？" });
  input.setAttribute("aria-label", `「${question}」的答案`);
  form.append(input, make("button", "補進表裡", "btn"));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!input.value.trim()) return input.focus();
    faq.push({ keywords: question.replace(/[\s？?。！!]/g, ""), answer: input.value.trim() });
    li.remove();
    $("gaps-empty").hidden = $("gaps").children.length > 0;
    ask(question);
  });
  li.append(make("span", question), form);
  $("gaps").append(li);
}

for (const p of products) {
  const row = make("tr");
  const name = make("th", p.name);
  name.scope = "row";
  row.append(name);
  for (const [field, label] of [["price", "價格"], ["stock", "庫存"]]) {
    const cell = make("td");
    const input = Object.assign(make("input"), { type: "number", min: 0, max: 99999, value: p[field] });
    input.setAttribute("aria-label", `${p.name}${label}`);
    input.addEventListener("input", () => { p[field] = String(Math.max(0, Math.floor(Number(input.value) || 0))); });
    cell.append(input);
    row.append(cell);
  }
  $("goods").append(row);
}

for (const q of ["冬片還有嗎？", "金萱兩罐多少？", "可以算便宜一點嗎？", "可以刷卡嗎？"]) {
  const chip = make("button", q);
  chip.type = "button";
  chip.addEventListener("click", () => ask(q));
  $("chips").append(chip);
}
$("ask").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = $("q").value.trim();
  if (!q) return;
  $("q").value = "";
  ask(q);
});
bubble("您好，我是雲霧茶室的 AI 小幫手。想找什麼茶？", "shop");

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
    button.textContent = "已複製";
  } catch {
    button.textContent = "沒有複製成功，請打開程式手動複製";
  }
  setTimeout(() => { button.textContent = label; }, 2500);
}
let code = "";
fetch("worker.js?v=3").then((r) => r.text()).then((t) => { code = t; });
$("copy-code").addEventListener("click", (e) => copy(code, e.currentTarget));
$("copy-prompt").addEventListener("click", (e) => copy(`${$("prompt").value}\n\n程式：\n${code}`, e.currentTarget));
