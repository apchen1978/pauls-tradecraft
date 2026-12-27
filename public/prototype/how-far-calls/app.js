import { CLIENTS, SILENT, LIMIT, spent, read } from "./model.js";

const root = document.getElementById("app");
const usd = n => "US$" + n.toLocaleString("en-US");
const PHONE = '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02z"/></svg>';
const TAG = { hold: "留得住", cost: "花得多", lose: "傷到了", stall: "停在這裡" };
const MOOD = { hold: "-open", cost: "-open", lose: "-skeptical", stall: "-skeptical" };
let plan = {}, at = 0, voice = null, run = 0;

const face = (id, mood = "") => `<img class="face" src="${id}${mood}.webp" width="360" height="360" alt="">`;
const show = (html, cls = "") => { root.className = cls; root.innerHTML = html; const h = root.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); };
const limit = () => { const left = LIMIT - spent(plan); return `<div class="limit"><span>這個月你能決定的額度</span><b>${usd(left)}</b><i><u style="width:${left / LIMIT * 100}%"></u></i></div>`; };
function hush() { run++; if (voice) { voice.onended = voice.onerror = null; voice.pause(); voice = null; } root.querySelectorAll("[data-say]").forEach(b => { b.textContent = "▶ 再聽一次"; }); }
function say(name) {
  hush();
  const mine = run, button = root.querySelector("[data-say]");
  const reset = text => { if (mine === run && button) button.textContent = text; };
  voice = new Audio(`audio/${name}.mp3`);
  if (button) button.textContent = "■ 停止";
  voice.onended = () => { reset("▶ 再聽一次"); voice = null; };
  voice.onerror = () => { reset("這段聲音播不出來，請看文字"); voice = null; };
  voice.play().catch(() => reset("▶ 聽他說"));
}

function start() {
  plan = {}; at = 0;
  show(`<p class="kicker">你是工廠的銷售總監</p><h1>四通電話，<wbr>都要你讓一點。</h1>
    <p class="lead">折扣、補做、運費、賒帳。額度內你可以決定，超過的要報給負責人。</p>
    <div class="phones">${CLIENTS.map(c => `<figure>${face(c.id)}<figcaption>${c.role.split(" · ")[0]}</figcaption></figure>`).join("")}</div>
    <div class="limit"><span>這個月你能決定的額度</span><b>${usd(LIMIT)}</b></div>
    <button class="go" data-ring>接第一通</button><p class="fine">有英文語音，也有字幕。大約 4 分鐘。</p>`, "intro");
}
function ring() {
  const c = CLIENTS[at];
  show(`<p class="kicker">第 ${at + 1} 通，共 4 通</p><div class="ring">${face(c.id)}</div><h1 lang="en">${c.name}</h1><p>${c.role}</p>
    <ul class="facts">${c.facts.map(f => `<li>${f}</li>`).join("")}</ul>
    <button class="answer" data-answer><span>${PHONE}</span>接聽</button>`, "ringing");
}
function options(c) {
  const left = LIMIT - spent(plan);
  return c.options.map(([id, label, , cost, owner]) => {
    const over = !owner && cost > left;
    const note = owner ? `${usd(cost)} · 超過額度，要報負責人` : over ? `${usd(cost)} · 額度不夠了` : cost ? usd(cost) : "今天不用花錢";
    return `<button data-pick="${id}" ${over ? "disabled" : ""}><b>${label}</b><small>${note}</small></button>`;
  }).join("");
}
function call() {
  const c = CLIENTS[at];
  show(`<div class="who">${face(c.id, "-skeptical")}<div><h1 lang="en">${c.name}</h1><p>${c.role}</p></div></div>
    <blockquote><p lang="en">${c.ask[0]}</p><p>${c.ask[1]}</p><button data-say="${c.id}-ask">▶ 聽他說</button></blockquote>
    ${limit()}<h2>你怎麼回？</h2><div class="options">${options(c)}</div>`, "call");
  say(`${c.id}-ask`);
}
function reply() {
  const c = CLIENTS[at], o = c.options.find(x => x[0] === plan[c.id]);
  show(`<div class="who">${face(c.id, MOOD[o[8]])}<div><h1 lang="en">${c.name}</h1><p>${c.role}</p></div></div>
    ${o[4] ? '<p class="owner"><b>負責人</b>這一筆會虧。不過她的口碑，我們丟不起。做吧。</p>' : ""}
    <blockquote class="mine"><small>你說</small><p lang="en">${o[2]}</p><p>${o[1]}。</p></blockquote>
    <blockquote><p lang="en">${o[5]}</p><p>${o[6]}</p><button data-say="${c.id}-${o[0]}">▶ 聽他說</button></blockquote>
    ${limit()}<button class="go" data-next>${at < CLIENTS.length - 1 ? "掛斷，接下一通" : "掛斷，今天結束"}</button>`, "call");
  say(`${c.id}-${o[0]}`);
}
function silent() {
  const s = SILENT;
  show(`<p class="kicker">下班前</p><h1>還有一位，<wbr>沒有打來。</h1><div class="who">${face(s.id)}<div><h2 lang="en">${s.name}</h2><p>${s.role}</p></div></div>
    <ul class="facts">${s.facts.map(f => `<li>${f}</li>`).join("")}</ul>
    <div class="options">${s.options.map(o => { const over = o[3] > LIMIT - spent(plan); return `<button data-silent="${o[0]}" ${over ? "disabled" : ""}><b>${o[1]}</b><small>${over ? `開發樣品 ${usd(o[3])} · 額度用完了` : o[3] ? `開發樣品 ${usd(o[3])}` : "今天不用花錢"}</small></button>`; }).join("")}</div>`, "quiet");
}
function later() {
  const r = read(plan);
  show(`<p class="kicker">半年後</p><h1>${r.title}</h1>
    <div class="stats"><div><b>${r.held} / 5</b><small>留得住</small></div><div><b>${usd(r.total)}</b><small>總共讓出去</small></div></div>
    <div class="after">${r.rows.map(x => `<article class="${x.kind}"><div class="who">${face(x.client.id, MOOD[x.kind])}<div><h2 lang="en">${x.client.name}</h2><em>${TAG[x.kind]}</em></div></div><p class="did">${x.label}</p><p>${x.later}</p><details><summary>這一種該怎麼看</summary><p>${x.client.why}</p></details></article>`).join("")}</div>
    <section class="own"><h2>換成你的客戶，先回答三題</h2><ol><li>你最常讓的是哪一種？哪一種代價最高？</li><li>讓到多少你能決定？超過的，報給誰？</li><li>哪一位客戶，已經很久沒有打來了？</li></ol></section>
    <button class="go" data-again>再接一次，換個讓法</button>
    <p class="fine">人物、公司、金額與結果都是虛構的示意情境，肖像與語音為合成。判斷方式來自一個人的經驗，不是通則。不儲存任何內容。</p>`, "later");
}

root.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.say) { if (voice) hush(); else say(d.say); return; }
  hush();
  if ("ring" in d) ring();
  else if ("answer" in d) call();
  else if (d.pick) { plan[CLIENTS[at].id] = d.pick; reply(); }
  else if ("next" in d) { at++; if (at < CLIENTS.length) ring(); else silent(); }
  else if (d.silent) { plan.kenji = d.silent; later(); }
  else if ("again" in d) start();
});
addEventListener("pagehide", hush);
document.addEventListener("visibilitychange", () => { if (document.hidden) hush(); });
start();
