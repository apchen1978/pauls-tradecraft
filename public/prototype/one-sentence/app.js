import { ASK, HANDS, FACTORY, secondClear, SILENT, BOSS, ending, PHRASES } from "./model.js";
const root = document.getElementById("app");
let picks = [];
const show = html => { root.innerHTML = html; const h = root.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); };
const grace = (mood = "") => `<img class="face" src="grace${mood ? "-" + mood : ""}.webp" width="320" height="320" alt="">`;
const tag = (text, step, cls = "") => `<div class="tag ${cls}"><i class="hole"></i><small>${step}</small><p>${text}</p></div>`;
const said = (who, [en, zh], face = "") => `<div class="said">${face}<div><b>${who}</b>${en ? `<p lang="en">${en}</p>` : ""}<p>${zh}</p></div></div>`;
const steps = at => `<ol class="hands" aria-label="第 ${at + 1} 手，共 3 手">${[0, 1, 2].map(i => `<li class="${i < at ? "past" : i === at ? "now" : ""}">第 ${i + 1} 手</li>`).join("")}</ol>`;
const line = (hand, kind) => hand === 0 ? ["", HANDS[0].options[kind]] : hand === 1 ? (HANDS[1].options[kind] ?? secondClear(picks[0])) : (HANDS[2].options[kind] ?? ["", SILENT]);

function start() {
  picks = [];
  show(`<p class="kicker">你是業務，三次傳話都經過你</p><h1>一句話，<wbr>傳到最後<wbr>會變成什麼？</h1>
    ${said("Grace Thompson · 品管經理，Toronto", ASK, grace())}
    ${tag("<mark>希望</mark> 10 月底前收到確認樣", "樣品上的標籤")}
    <button class="go" data-go>開始傳話</button><p class="fine">三個選擇，大約 2 分鐘。</p>`);
}
function hand(i) {
  const h = HANDS[i];
  const before = i === 0 ? said("Grace 說", ASK, grace())
    : i === 1 ? said("工廠回你", ["", FACTORY[picks[0]]])
    : `${said("Grace 寫給主管", ["", BOSS[picks[1]](picks[0])], grace())}${said("工廠打來", ["", "顏色要重打一次，大概晚四天。"])}`;
  show(`${steps(i)}<p class="kicker">${h.day}</p><h1>${["你怎麼轉給工廠？", "你怎麼回 Grace？", "要告訴 Grace 嗎？"][i]}</h1>${before}
    <div class="choices">${Object.keys(h.options).map(kind => { const [en, zh] = line(i, kind); return `<button data-pick="${kind}">${en ? `<span lang="en">${en}</span>` : ""}<span class="zh">${zh}</span></button>`; }).join("")}</div>`);
}
const NOTE = [
  { clear: "「希望」還在，「收到」也還在。", loud: "「希望」變成了「一定要」。", vague: "日期不見了，要哪一種樣品也不見了。" },
  { clear: "說清楚哪些確定、哪些還沒。", loud: "「希望」變成了你的「一定」。", vague: "「應該可以」，聽起來就是可以。" },
  { clear: "壞消息當天就說，附上新日期。", loud: "你沒說，她就當作一切照舊。", vague: "「很快」不是日期。" },
];
function end() {
  const e = ending(picks);
  show(`<p class="kicker">11 月 1 日</p><h1>${e.title.replaceAll("，", "，<wbr>")}</h1>${said("Grace", e.message, grace(e.mood))}${e.side ? `<p class="side">${e.side}</p>` : ""}
    <h2>這句話走過的路</h2><div class="trail">${tag("<mark>希望</mark> 10 月底前收到確認樣", "Grace 的原話")}
    ${picks.map((kind, i) => `<div class="thread ${i === e.slip ? "snap" : ""}">${i === e.slip ? "從這裡開始走樣" : ""}</div>${tag(line(i, kind)[1], `第 ${i + 1} 手 · ${["給工廠", "給 Grace", "10 月 23 日"][i]}`, kind === "clear" ? "" : "bent")}<p class="note">${NOTE[i][kind]}</p>`).join("")}</div>
    <h2>帶走三句不會走樣的話</h2><div class="phrases">${PHRASES.map(([when, zh, en], i) => `<article><b>${when}</b><p>${zh}</p><p lang="en">${en}</p><button data-copy="${i}">複製</button></article>`).join("")}</div>
    <button class="go" data-go>${e.drift ? "再傳一次，把「希望」守住" : "再傳一次，試試別的說法"}</button>
    <p class="fine">人物、日期與結果都是虛構的示意情境，肖像為合成。不代表標準交接流程。不儲存任何內容。</p>`);
}
root.addEventListener("click", async e => {
  const b = e.target.closest("button");
  if (!b) return;
  if ("go" in b.dataset) { picks = []; hand(0); }
  else if (b.dataset.pick) { picks.push(b.dataset.pick); picks.length < 3 ? hand(picks.length) : end(); }
  else if (b.dataset.copy) {
    const [, zh, en] = PHRASES[b.dataset.copy];
    try { await navigator.clipboard.writeText(`${zh}\n${en}`); b.textContent = "已複製"; } catch { b.textContent = "請長按文字複製"; }
    setTimeout(() => { b.textContent = "複製"; }, 1800);
  }
});
start();
