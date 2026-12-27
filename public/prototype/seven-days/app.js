import { BUYERS, BOOKS, BUDGET, freight, outcome, nextDay, spent, summary, CLUES, WARN, MOST, rank, asText } from "./model.js";

const root = document.getElementById("app");
const usd = n => "US$" + (Number.isInteger(n) ? n : n.toFixed(1));
const PAY = { buyer: "用他的快遞帳號", factory: "工廠出運費" };
const KIND = { deal: "談試單", next: "有下一步", shelf: "收下了", none: "沒有下文" };
let plan = {}, open = null, draft = {}, day = 0, mine = [{ name: "", has: [] }, { name: "", has: [] }];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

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
    <div class="cards">${BUYERS.map(card).join("")}</div><button class="plain" data-mine>手上有自己的名片？直接排順序 →</button></section>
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
    <button class="go" data-mine>換成你的名片，排一次</button>
    <button class="go calm" data-again>換個寄法，再玩一次</button>
    <p class="fine">八位買家、公司與結果都是虛構的示意情境。寫信、快遞帳號與樣本本數的做法來自個人經驗，不是通則。運費為示意算法：起收 US$12，每公斤加 US$8。不儲存任何內容。</p></section>`;
  focusTitle();
}

function order() {
  const rows = rank(mine.map(c => ({ ...c, name: c.name.trim() }))), ready = mine.some(c => c.has.length), n = rows.filter(r => !r.how && r.known === CLUES.length).length;
  document.getElementById("order").innerHTML = ready ? `<h2>先聯絡的順序</h2><ol class="order">${rows.map(r => `<li class="${r.how ? "wait" : ""}"><b>${esc(r.name) || `第 ${r.at + 1} 張`}</b><small>${r.how ? "只問做法，先放後面" : `四件事知道 ${r.known} 件`}</small><p>${r.next}</p><p lang="en">${r.ask}</p></li>`).join("")}</ol>
    <p class="lead">${n ? `有 ${n} 張已經說得夠清楚，今天就能寄樣品。` : "還沒有一張說齊四件事。先寄信問，比先寄樣品省錢。"}</p><button class="go" data-copy>複製這份清單</button>` : '<p class="still">勾選你知道的事，順序就會出來。</p>';
}
function myCards() {
  const clue = (c, i, [k, label]) => `<label class="tick ${k === WARN[0] ? "warn" : ""}"><input type="checkbox" data-clue="${k}" data-at="${i}" ${c.has.includes(k) ? "checked" : ""}><span>${label}</span></label>`;
  root.innerHTML = `<section class="mine"><p class="kicker">換成你的</p><h1>你的名片，先聯絡誰？</h1><p class="lead">寫個代號就好，不用寫公司全名。知道的事打勾，不知道就留白。</p>
    ${mine.map((c, i) => `<fieldset class="own"><legend>第 ${i + 1} 張</legend><input type="text" maxlength="24" data-name="${i}" value="${esc(c.name)}" placeholder="代號，例如：穿藍西裝的" aria-label="第 ${i + 1} 張的代號">${[...CLUES, WARN].map(x => clue(c, i, x)).join("")}</fieldset>`).join("")}
    ${mine.length < MOST ? '<button class="ask" data-add>＋ 再加一張</button>' : ""}<div id="order" aria-live="polite"></div>
    <button class="go calm" data-again>玩一次展後七天</button>
    <p class="fine">只照你打勾的項目數來排，不是評分，也不代表對方會下單。內容只留在這一頁，不儲存也不送出。</p></section>`;
  order();
}
root.addEventListener("input", e => { if (e.target.dataset.name) { mine[e.target.dataset.name].name = e.target.value; order(); } });
root.addEventListener("change", e => {
  const { clue, at } = e.target.dataset;
  if (!clue) return;
  mine[at].has = e.target.checked ? [...mine[at].has, clue] : mine[at].has.filter(k => k !== clue);
  order();
});
root.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset, box = document.getElementById("sheet");
  if ("mine" in d) { myCards(); return focusTitle(); }
  if ("add" in d) { mine.push({ name: "", has: [] }); const y = scrollY; myCards(); scrollTo(0, y); return root.querySelector(`[data-name="${mine.length - 1}"]`).focus(); }
  if ("copy" in d) { navigator.clipboard.writeText(asText(rank(mine.map(c => ({ ...c, name: c.name.trim() }))))).then(() => { b.textContent = "已複製"; }, () => { b.textContent = "請長按文字複製"; }); setTimeout(() => { b.textContent = "複製這份清單"; }, 1800); return; }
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
location.hash === "#mine" ? myCards() : desk();
