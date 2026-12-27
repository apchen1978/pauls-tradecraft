import { BUYERS, BOOKS, BUDGET, freight, outcome, nextDay, spent, summary } from "./model.js";

const root = document.getElementById("app");
const usd = n => "US$" + (Number.isInteger(n) ? n : n.toFixed(1));
const PAY = { buyer: "用他的快遞帳號", factory: "工廠出運費" };
const KIND = { deal: "談試單", next: "有下一步", shelf: "收下了", none: "沒有下文" };
let plan = {}, open = null, draft = {}, day = 0;

const by = id => BUYERS.find(b => b.id === id);
const chosen = id => plan[id]?.book ? `${BOOKS[plan[id].book].name}・${plan[id].pay === "factory" ? "工廠出" : "他的帳號"}` : plan[id] ? "先寫信問" : "";
const card = (b, i) => `<button class="card c${i}" data-open="${b.id}" ${plan[b.id] ? "data-set" : ""}>
  <b lang="en">${b.company}</b><span lang="en">${b.person}</span><small>${b.role} · <i lang="en">${b.city}</i></small>
  <em>${chosen(b.id) || "還沒決定"}</em></button>`;
const cover = book => `<span class="cover ${book}" aria-hidden="true"></span>`;
const focusTitle = () => { const h = root.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); };

function desk() {
  const used = spent(plan), left = BUDGET - used, n = Object.keys(plan).length;
  root.innerHTML = `<section class="desk"><p class="kicker">展會結束，第 1 天</p><h1>八張名片，先寄給誰？</h1>
    <p class="lead">每一張都會寫信。難的是樣本冊：很重，運費也不便宜。</p>
    <div class="cards">${BUYERS.map(card).join("")}</div></section>
    <div class="bar"><div><small>工廠還能出的運費</small><b>${usd(left)}</b><span class="meter"><i style="width:${Math.max(0, left / BUDGET * 100)}%"></i></span></div>
    <button class="go" data-start>${n === BUYERS.length ? "寄出，看這一週" : `寄出（${n} / ${BUYERS.length}）`}</button></div>
    <dialog id="sheet"></dialog>`;
}
function sheet(id) {
  open = id; draft = { ...(plan[id] ?? {}) };
  const box = document.getElementById("sheet");
  drawSheet();
  if (!box.open) box.showModal();
  box.oncancel = () => { open = null; };
  box.onclick = e => { if (e.target === box) box.close(); };
}
function drawSheet() {
  const b = by(open), others = spent({ ...plan, [open]: {} });
  const cost = draft.book ? freight(draft.book) : 0, afford = !draft.book || others + cost <= BUDGET;
  const ready = draft.pay === "mail" || (draft.book && draft.pay);
  document.getElementById("sheet").innerHTML = `<div class="sheet"><button class="x" data-close aria-label="關閉">✕</button>
    <p class="kicker">${b.role} · <span lang="en">${b.city}</span></p><h2 lang="en">${b.company}</h2><p class="note"><small>展會筆記</small>${b.note}</p>
    <h3>寄哪一種？</h3><div class="books">${Object.entries(BOOKS).map(([k, v]) => `<button data-book="${k}" aria-pressed="${draft.book === k}">${cover(k)}<b>${v.name}</b><small>${v.kg} kg</small></button>`).join("")}</div>
    <h3>運費誰出？</h3><div class="pays"><button data-pay="buyer" aria-pressed="${draft.pay === "buyer"}" ${draft.book ? "" : "disabled"}>${PAY.buyer}<small>寫信向他要</small></button>
    <button data-pay="factory" aria-pressed="${draft.pay === "factory"}" ${draft.book && afford ? "" : "disabled"}>${PAY.factory}<small>${draft.book ? (afford ? usd(cost) : `要 ${usd(cost)}，不夠了`) : "先選樣本"}</small></button></div>
    <button class="ask" data-pay="mail" aria-pressed="${draft.pay === "mail"}">先不寄，寫信問清楚</button>
    <button class="go" data-save ${ready ? "" : "disabled"}>就這樣決定</button></div>`;
}
const mark = b => b.company.split(/[ &]+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("");
function week() {
  const events = BUYERS.flatMap(b => outcome(b, plan[b.id]).events.map(([d, text], i, list) => ({ d, b, text, last: i === list.length - 1, kind: outcome(b, plan[b.id]).kind }))).filter(e => e.d <= day);
  const today = events.filter(e => e.d === day);
  const said = { 1: "八封信都寄出去了。", 2: "回信來了。", 4: "工廠出運費的包裹到了。", 5: "用客人帳號寄的包裹到了。", 6: "先收到的人開始回覆。", 7: today.length ? "收到樣本的人回信了。" : "這一週就這樣結束了。" }[day];
  root.innerHTML = `<section class="week"><ol class="days" aria-label="第 ${day} 天，共 7 天">${[1, 2, 3, 4, 5, 6, 7].map(d => `<li class="${d < day ? "past" : d === day ? "now" : ""}">${d}</li>`).join("")}</ol>
    <h1>第 ${day} 天</h1><p class="lead">${said}</p>
    <div class="mail">${today.map((e, i) => `<article class="${e.last ? e.kind : ""}" style="--i:${i}"><span class="mono" lang="en" aria-hidden="true">${mark(e.b)}</span><div><b lang="en">${e.b.person}</b><p>${e.text}</p></div></article>`).join("") || `<p class="still">${day === 1 ? "先等等。看展回來的人，多半也剛下飛機。" : "沒有新的信。沒寄樣本，對方也沒東西可以回。"}</p>`}</div>
    <button class="go" data-next>${day < 7 ? "往下看" : "看這一週的結果"}</button></section>`;
  focusTitle();
}
function result() {
  const s = summary(plan);
  root.innerHTML = `<section class="end"><p class="kicker">第 7 天，晚上</p><h1>${s.title}</h1>
    <div class="stats"><div><b>${s.deals}</b><small>在談試單</small></div><div><b>${s.next}</b><small>有下一步</small></div><div><b>${usd(s.spent)}</b><small>工廠付的運費</small></div></div>
    ${s.quiet ? `<p class="lead">其中 ${usd(s.quiet)} 寄給了沒有下文的人。</p>` : ""}
    <h2>名片上，其實看得出來</h2>
    <div class="reads">${s.rows.map(r => `<details class="${r.kind}"><summary><span><b lang="en">${r.buyer.company}</b><small>${r.choice.book ? `${BOOKS[r.choice.book].name}・${PAY[r.choice.pay]}` : "先寫信問"}</small></span><em>${KIND[r.kind]}</em></summary><p class="note">${r.buyer.note}</p><p>${r.buyer.clue}</p>${r.stuck ? `<p><b>這次卡在：</b>${r.buyer.accountReply}</p>` : ""}</details>`).join("")}</div>
    <div class="rule"><h2>帶走三個問題</h2><ol><li><b>一個系列，你想要幾本？</b>本數大約就是他下面有幾家店。</li><li><b>用在哪裡、什麼時候要？</b>說得出案子和日期的人，先處理。</li><li><b>方便給快遞帳號嗎？</b>樣本免費，運費走客人的帳號。確定是大公司，再由工廠吸收。</li></ol></div>
    <button class="go" data-again>換個寄法，再玩一次</button>
    <p class="fine">八位買家、公司與結果都是虛構的示意情境。寫信、快遞帳號與樣本本數的做法來自個人經驗，不是通則。運費為示意算法：起收 US$12，每公斤加 US$8。不儲存任何內容。</p></section>`;
  focusTitle();
}

root.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset, box = document.getElementById("sheet");
  if (d.open) return sheet(d.open);
  if ("close" in d) return box.close();
  if (d.book) { draft.book = d.book; if (draft.pay === "mail" || (draft.pay === "factory" && spent({ ...plan, [open]: {} }) + freight(d.book) > BUDGET)) draft.pay = null; }
  if (d.pay) { draft.pay = d.pay; if (d.pay === "mail") draft.book = null; }
  if (d.book || d.pay) { drawSheet(); box.querySelector(d.book ? `[data-book="${d.book}"]` : `[data-pay="${d.pay}"]`)?.focus({ preventScroll: true }); return; }
  if ("save" in d) { const id = open; plan[id] = { book: draft.book, pay: draft.pay }; box.close(); const y = scrollY; desk(); scrollTo(0, y); root.querySelector(`[data-open="${id}"]`).focus({ preventScroll: true }); return; }
  if ("start" in d) { day = 1; return week(); }
  if ("next" in d) { if (day < 7) { day = nextDay(plan, day); return week(); } return result(); }
  if ("again" in d) { plan = {}; day = 0; desk(); focusTitle(); }
});
desk();
