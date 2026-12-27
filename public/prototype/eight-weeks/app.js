import { OPENING, events, balance, lowest, profit, verdict, own, playScript } from "./model.js";
const root = document.getElementById("app");
const fresh = () => ({ take: false, deposit: 0, batch: false, supplier: false, late: false });
let plan = fresh(), stage = "now", week = null;
let mine = { cash: 200, monthly: 60, order: 300, cost: 160, deposit: 30, payWeek: 8 };
const wan = n => `${n < 0 ? "−" : ""}${Math.abs(Math.round(n * 10) / 10)} 萬`;

function chart(levels, tap = true, play = false) {
  const top = Math.max(...levels, 40), low = Math.min(...levels, 0), span = top - low, zero = top / span * 100, min = lowest(levels);
  return `<div class="river" style="--zero:${zero}%"><div class="shore"></div>${levels.map((v, i) => {
    const h = Math.abs(v) / span * 100, body = `<i style="${v >= 0 ? `bottom:${100 - zero}%` : `top:${zero}%`};height:${h}%"></i><b style="${v >= 0 ? `bottom:calc(${100 - zero + h}% + 3px)` : `top:calc(${zero + h}% + 3px)`}">${Math.round(v)}</b>`;
    const cls = `col ${v < 0 ? "dry" : ""} ${i + 1 === min.week ? "min" : ""}`;
    return tap ? `<button class="${cls}" data-week="${i + 1}" aria-pressed="${week === i + 1}" aria-label="第 ${i + 1} 週，剩 ${wan(v)}">${body}</button>` : `<div class="${cls}">${body}</div>`;
  }).join("")}</div><div class="weeks" aria-hidden="true">${levels.map((_, i) => `<span>${i + 1} 週</span>`).join("")}</div>${play ? `<button class="play" data-play>▶ 播放這八週</button><div class="narr" id="narr" aria-live="polite" hidden></div>` : ""}`;
}
function detail(list) {
  if (!week) return `<p class="hint">點一根水柱，看那一週誰來收錢。</p>`;
  const rows = list.filter(e => e[0] === week);
  return `<div class="detail" role="status"><b>第 ${week} 週</b>${rows.map(([, label, amount]) => `<p><span>${label}</span><em class="${amount < 0 ? "out" : "in"}">${amount > 0 ? "＋" : ""}${wan(amount)}</em></p>`).join("")}</div>`;
}
const option = (key, value, on, title, note) => `<button data-set="${key}" data-value="${value}" aria-pressed="${on}"><b>${title}</b><small>${note}</small></button>`;

// Play the eight weeks: the bars rise one week at a time while a caption says who pays and who gets paid.
let run = null;
function stopPlay(keepClosing) {
  if (!run) return;
  run.timers.forEach(clearTimeout);
  const closing = run.closing;
  root.querySelectorAll(".col").forEach(c => c.classList.remove("hold", "now"));
  root.querySelector(".river")?.classList.remove("playing");
  const narr = document.getElementById("narr"), btn = root.querySelector("[data-play]");
  if (narr) { narr.innerHTML = keepClosing ? `<p class="closing">${closing}</p>` : ""; narr.hidden = !keepClosing; }
  if (btn) btn.textContent = "▶ 播放這八週";
  run = null;
}
const noteFor = p => !p.take ? "" : p.batch ? "另一半貨款要到第 14 週才收得到。" : "大單的貨款要到第 14 週才收得到。";
function startPlay() {
  const cols = [...root.querySelectorAll(".col")], narr = document.getElementById("narr"), btn = root.querySelector("[data-play]");
  if (!cols.length || !narr) return;
  const list = events(stage === "end" ? { ...plan, late: false } : plan), script = playScript(list, balance(list), noteFor(stage === "end" ? { ...plan, late: false } : plan)), timers = [];
  run = { timers, closing: script.closing };
  cols.forEach(c => c.classList.add("hold"));
  root.querySelector(".river").classList.add("playing");
  narr.hidden = false; narr.innerHTML = "";
  btn.textContent = "■ 跳過，直接看結果";
  let t = 500;
  script.steps.forEach((s, i) => {
    timers.push(setTimeout(() => {
      cols.forEach((c, j) => c.classList.toggle("now", j === i));
      cols[i].classList.remove("hold");
      narr.innerHTML = `<b>第 ${s.week} 週</b><p>${s.text}</p><em>${s.level < 0 ? `水位見底，缺 ${wan(-s.level)}` : `水位剩 ${wan(s.level)}`}</em>`;
    }, t));
    t += s.dwell;
  });
  timers.push(setTimeout(() => {
    cols.forEach((c, j) => c.classList.toggle("now", j === script.low.week - 1));
    narr.innerHTML = `<p class="closing">${script.closing}</p>`;
  }, t));
  t += script.closingDwell;
  timers.push(setTimeout(() => stopPlay(true), t));
}

function draw(move = false) {
  if (run) { run.timers.forEach(clearTimeout); run = null; }
  const list = events(plan), levels = balance(list), low = lowest(levels);
  let html = "";
  if (stage === "now") html = `<p class="kicker">一家小工廠的八週</p><h1>錢，像水位一樣。</h1><p class="lead">現在手上有 ${OPENING} 萬。房租、薪水、貨款都排好日期了。</p>${chart(levels, true, true)}${detail(list)}<button class="go" data-stage="order">有人敲門：一張 300 萬的單</button>`;
  if (stage === "order") html = `<p class="kicker">紐約客戶，窗簾一批</p><h1>300 萬的單，接不接？</h1><p class="lead">成本 160 萬，毛利 140 萬。客戶說：「出貨後 60 天付款。」也就是第 14 週才收得到。</p>
    <div class="pair"><button class="go" data-take="1">接</button><button class="go calm" data-take="0">先不接</button></div>${chart(levels)}${detail(list)}`;
  if (stage === "plan") html = `<p class="kicker">你接了</p><h1>${low.amount < 0 ? `第 ${low.week} 週，會缺 ${-low.amount} 萬。` : `最低的一週，還有 ${low.amount} 萬。`}</h1>
    ${chart(levels, true, true)}${detail(list)}
    <div class="nums"><div><small>這張單賺</small><b>${wan(profit(plan))}</b></div><div class="${low.amount < 0 ? "bad" : ""}"><small>最低水位</small><b>${wan(low.amount)}</b></div></div>
    <h2>三招，每一招都有代價</h2>
    <h3>要訂金</h3><div class="three">${option("deposit", 0, plan.deposit === 0, "不要", "客戶最開心")}${option("deposit", 30, plan.deposit === 30, "30%", "他要求折 6 萬")}${option("deposit", 50, plan.deposit === 50, "50%", "他要求折 12 萬")}</div>
    <h3>分批出貨、分批收款</h3><div class="two">${option("batch", 0, !plan.batch, "一次出完", "60 天後收款")}${option("batch", 1, plan.batch, "先出一半", "多花 8 萬，第 7 週收款")}</div>
    <h3>跟布料廠商談晚付</h3><div class="two">${option("supplier", 0, !plan.supplier, "照原約付", "關係最好")}${option("supplier", 1, plan.supplier, "一半延後", "補貼 3 萬，欠一次人情")}</div>
    <button class="test" data-late aria-pressed="${plan.late}">${plan.late ? "✓ 正在測試：" : "壓力測試："}舊客戶晚兩週付款</button>
    <button class="go" data-stage="end">就這樣決定</button>`;
  if (stage === "end") {
    const [mood, title, text] = verdict({ ...plan, late: false });
    html = `<p class="kicker">你的決定</p><h1>${title}</h1><p class="lead">${text}</p>${chart(balance(events({ ...plan, late: false })), false, true)}
    <div class="nums"><div><small>這張單賺</small><b>${wan(profit(plan))}</b></div><div class="${mood === "broke" ? "bad" : ""}"><small>最低水位</small><b>${wan(lowest(balance(events({ ...plan, late: false }))).amount)}</b></div></div>
    <button class="go calm" data-stage="plan" data-force>回去換個接法</button>
    <section class="own"><h2>換成你的單</h2><p>填幾個大概的數字就好，單位是萬元。只在這一頁計算，不會儲存或送出。</p>
      <form id="own">${[["cash", "手上現金"], ["monthly", "每月固定支出"], ["order", "這張單的金額"], ["cost", "這張單的成本"], ["deposit", "訂金 %"], ["payWeek", "尾款第幾週收到"]].map(([k, label]) => `<label for="f-${k}">${label}<input id="f-${k}" name="${k}" type="number" inputmode="decimal" min="0" value="${mine[k]}"></label>`).join("")}</form><div id="mine" aria-live="polite"></div></section>
    <section class="ask"><h2>接單前，先問三句</h2><ol><li>哪一週的水位最低？剩多少？</li><li>如果有一個客戶晚兩週付，還撐得住嗎？</li><li>訂金要收幾成，才夠付布料？</li></ol></section>
    <p class="fine">工廠、客戶與金額都是虛構的示意情境，已簡化稅金、匯率與利息，不是財務建議。真的要決定時，請和會計一起看實際帳款。</p>`;
  }
  const y = scrollY; root.innerHTML = html;
  if (stage === "end") result();
  if (move) { const h = root.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); } else scrollTo(0, y);
}
function result() {
  const out = document.getElementById("mine"), values = Object.values(mine);
  if (values.some(v => !Number.isFinite(v) || v < 0) || mine.deposit > 100 || mine.payWeek < 1 || !mine.order) { out.innerHTML = "<p>每一格都填上數字，就會算給你看。</p>"; return; }
  const r = own({ ...mine, payWeek: Math.round(mine.payWeek) });
  const tail = r.need === null ? "就算先收全額也會見底，問題不在這張單，要先看固定支出和手上現金。" : r.amount < 0 ? `訂金至少要收 ${r.need}%，這八週才不會見底。` : r.need === 0 ? "不收訂金也撐得過去，不過先想想有人晚付的時候。" : `訂金收到 ${r.need}% 以上，水位都還在。`;
  out.innerHTML = `${chart(r.levels, false)}<p class="answer">${r.amount < 0 ? `第 ${r.week} 週會缺 ${wan(-r.amount)}。` : `最低在第 ${r.week} 週，還有 ${wan(r.amount)}。`}${tail}</p>${mine.payWeek > 8 ? "<p>尾款在八週之後才進來，所以圖上看不到。</p>" : ""}`;
}
root.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if ("play" in d) { if (run) stopPlay(true); else startPlay(); return; }
  if (d.week) { const w = Number(d.week); week = week === w ? null : w; draw(); root.querySelector(`[data-week="${w}"]`).focus({ preventScroll: true }); return; }
  if (d.stage) { stage = d.stage; if ("force" in d) plan.take = true; if (stage === "end") plan.late = false; week = null; return draw(true); }
  if (d.take) { plan.take = d.take === "1"; stage = plan.take ? "plan" : "end"; week = null; return draw(true); }
  if (d.set) { plan[d.set] = d.set === "deposit" ? Number(d.value) : d.value === "1"; draw(); root.querySelector(`[data-set="${d.set}"][data-value="${d.value}"]`).focus({ preventScroll: true }); return; }
  if ("late" in d) { plan.late = !plan.late; draw(); root.querySelector("[data-late]").focus({ preventScroll: true }); }
});
root.addEventListener("input", e => { if (e.target.form?.id !== "own") return; mine[e.target.name] = e.target.value === "" ? NaN : Number(e.target.value); result(); });
root.addEventListener("submit", e => e.preventDefault());
draw();
