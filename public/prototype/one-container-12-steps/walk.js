import { SAMPLE, START, schedule, slip, shift, show, valid, gap, calendar } from "./plan.js";

// The page's own script holds the twelve steps in both languages; this walks through them and counts back from a sailing.
const $ = id => document.getElementById(id), now = () => window.containerSteps;
const zh = () => now().lang === "zh", t = (en, cn) => zh() ? cn : en;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ── The walk. The painting has twelve marks on its road, one for each step.
const MARKS = [[187, 420], [286, 420], [386, 423], [481, 418], [583, 418], [687, 422], [797, 416], [906, 421], [1010, 420], [1123, 418], [1233, 418], [1333, 419]], ART = [1600, 686];
// What the step asks of you, read from its own "what you prepare or decide".
const TURN = ["decide", "decide", "decide", "decide", "prepare", "decide", "prepare", "wait", "wait", "wait", "decide", "decide"];
const TURNS = { decide: ["Your turn: decide", "輪到你：做決定"], prepare: ["Your turn: have it ready", "輪到你：備好資料和貨"], wait: ["Others at work: stay reachable", "別人在做：保持聯絡"] };
let at = 0, all = false;
function place() {
  const scene = $("scene"), img = scene.querySelector("img"), box = scene.querySelector(".box"), w = scene.clientWidth, h = scene.clientHeight;
  if (!w) return;
  const wide = w * (w < 560 ? 2.7 : 1.55), k = wide / ART[0], [x, y] = MARKS[at];
  const left = Math.min(0, Math.max(w - wide, w * .46 - x * k)), top = Math.min(0, Math.max(h - ART[1] * k, h * .72 - y * k));
  img.style.width = wide + "px"; img.style.transform = `translate(${left}px,${top}px)`;
  box.style.transform = `translate(${left + x * k}px,${top + y * k}px)`;
}
function walk(move) {
  const { copy } = now(), n = copy.steps.length;
  $("walk").innerHTML = `<div class="scene" id="scene"><img src="/prototype/one-container-12-steps/route.webp" width="1600" height="686" alt="${t("A road from the factory to the ship, with twelve stops", "一條從工廠到船邊的路，上面有十二站")}"><i class="box" aria-hidden="true"></i></div>
    <div class="where"><p id="stepNo" role="status"><b>${t(`Step ${at + 1} of ${n}`, `第 ${at + 1} / ${n} 步`)}</b><span class="turn ${TURN[at]}">${TURNS[TURN[at]][zh() ? 1 : 0]}</span></p><i class="track" aria-hidden="true">${copy.steps.map((_, i) => `<u class="${i < at ? "past" : i === at ? "now" : ""}"></u>`).join("")}</i></div>`;
  $("walk").hidden = all;
  $("steps-list").classList.toggle("one", !all);
  document.querySelectorAll(".step").forEach((s, i) => s.classList.toggle("on", i === at));
  $("walkNav").innerHTML = all ? `<button type="button" class="btn" data-all="0">${t("Walk one step at a time", "一次走一步")}</button>`
    : `<button type="button" class="btn ghost" data-step="-1" ${at ? "" : "disabled"}>← ${t("Back", "上一步")}</button>${at < n - 1 ? `<button type="button" class="btn" data-step="1">${t("Next: ", "下一步：")}${esc(copy.steps[at + 1].t)} →</button>` : `<a class="btn" href="#plan">${t("Now count back from your sailing ↓", "走完了，填開船日倒推 ↓")}</a>`}<button type="button" class="text" data-all="1">${t("Show all 12 at once", "一次看完 12 步")}</button>`;
  // Start where the last picture stood, then let the picture and the container travel.
  if (!all) { const to = at; if (move) { at = move.from; $("scene").classList.add("still"); place(); void $("scene").offsetWidth; $("scene").classList.remove("still"); } at = to; place(); }
}
$("walkNav").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.all) { all = b.dataset.all === "1"; walk(); $("steps").scrollIntoView({ block: "start" }); return; }
  const from = at; at = Math.max(0, Math.min(now().copy.steps.length - 1, at + Number(b.dataset.step)));
  walk({ from });
  // The new step begins at its picture, not halfway down the last one.
  if ($("walk").getBoundingClientRect().top < 0) $("walk").scrollIntoView({ block: "start" });
  ($("walkNav").querySelector(`[data-step="${b.dataset.step}"]:not(:disabled)`) ?? $("walkNav").querySelector(".btn:not(:disabled)")).focus({ preventScroll: true });
});
addEventListener("resize", () => { if (!all) { $("scene").classList.add("still"); place(); } });

// ── The dates.
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), today = iso(new Date());
const plan = { sail: shift(today, 35), ...START, typed: [] };
const refill = () => { for (const k in SAMPLE) if (!plan.typed.includes(k) && valid(plan.sail)) plan[k] = shift(plan.sail, -SAMPLE[k]); };
refill();
let late = 0;
const DATES = { sail: ["Ship sails", "開船日"], docs: ["Document cut-off", "截單"], customs: ["Customs cut-off", "截關（結關）"], port: ["Port cut-off", "截港"] };
const DAYS = { haul: ["Factory to port, days", "工廠到碼頭，要幾天"], buffer: ["Spare days before each cut-off", "每個截止日前，多留幾天"], lead: ["Book how many days ahead", "提早幾天訂艙"], transit: ["Days at sea", "海上幾天"] };
const ROWS = { book: ["Book the space", "向貨代訂艙"], ready: ["Goods finished and packed", "貨全部做好、包好"], load: ["Empty container arrives, load it", "空櫃到工廠，裝櫃"], docs: ["Bill of lading and packing details final", "提單和裝箱資料定稿"], gate: ["Full container into the port", "重櫃進港"], customs: ["Everything to the customs broker", "報關資料交齊"], sail: ["Ship sails", "開船"], papers: ["Bill with the buyer, or telex release done", "提單到買家手上，或辦好電放"], arrive: ["Ship due at the buyer’s port", "預計到買家的港口"] };
const name = r => ROWS[r.id][zh() ? 1 : 0];
function form() {
  const two = p => p[zh() ? 1 : 0];
  $("plan").innerHTML = `<h2>${t("When must your goods be ready?", "這班船，貨最晚哪天要做好？")}</h2><p class="block-lede">${t("Type in the dates your forwarder gave you. The rest counts back by itself.", "填上貨代給你的日期，其他自動往回推。")}</p>
    <form id="planForm" class="fields"><fieldset><legend>${t("From your forwarder", "貨代給你的")}</legend>${Object.entries(DATES).map(([k, v]) => `<label for="p-${k}"><span>${two(v)}${k === "sail" ? "" : ` <em data-tag="${k}"></em>`}</span><input id="p-${k}" name="${k}" type="date" value="${plan[k] ?? ""}"></label>`).join("")}</fieldset>
    <fieldset><legend>${t("Your own numbers", "你自己的")}</legend>${Object.entries(DAYS).map(([k, v]) => `<label for="p-${k}"><span>${two(v)}</span><input id="p-${k}" name="${k}" type="number" inputmode="numeric" min="0" step="1" value="${Number.isNaN(plan[k]) ? "" : plan[k]}"></label>`).join("")}</fieldset></form><div id="planOut"></div>`;
  result();
}
function result() {
  document.querySelectorAll("[data-tag]").forEach(e => { const mine = plan.typed.includes(e.dataset.tag); e.textContent = mine ? t("yours", "你填的") : t("sample", "示範"); e.className = mine ? "mine" : ""; });
  const s = schedule(plan, today), out = $("planOut");
  if (!s) { out.innerHTML = `<p class="alert">${t("Fill in every date, and whole numbers for the days.", "每個日期都要填，天數請填整數。")}</p>`; return; }
  const d = x => show(x, zh()), samples = s.rows.some(r => r.sample), left = gap(today, s.ready);
  const head = left < 0 ? t(`The goods had to be ready on ${d(s.ready)}. Ask about the next sailing.`, `貨應該在 ${d(s.ready)} 就做好了，先問下一班船。`) : t(`Goods ready by ${d(s.ready)}`, `貨最晚 ${d(s.ready)} 做好`);
  out.innerHTML = `<div class="answer ${left < 0 ? "bad" : ""}" role="status"><p>${head}</p><small>${left < 0 ? "" : left ? t(`${left} days from today. `, `離今天還有 ${left} 天。`) : t("That is today. ", "就是今天。")}${samples ? t("Some cut-offs are still samples. Replace them with your forwarder’s dates.", "還有截止日是示範數字，請換成貨代給你的。") : t("Worked out from the dates you typed.", "照你填的日期推算。")}</small></div>
    ${s.odd.length ? `<p class="alert">${t("A cut-off falls after the ship sails. Check it with your forwarder.", "有截止日比開船還晚，請和貨代再核對一次。")}</p>` : ""}
    <div class="late"><label for="late">${t("What if the factory is late?", "如果工廠晚了呢？")}<output id="lateSay"></output></label><input id="late" type="range" min="0" max="${plan.buffer + 3}" step="1" value="${Math.min(late, plan.buffer + 3)}"><p id="lateOut" role="status"></p></div>
    <ol class="dates">${s.rows.map(r => `<li class="${r.id === "sail" ? "ship" : ""} ${r.past ? "past" : ""}"><time datetime="${r.on}">${d(r.on)}</time><div><b>${name(r)}</b><small>${[t(`Step ${r.step}`, `第 ${r.step} 步`), r.cut ? t(`cut-off ${d(r.cut)}`, `截止 ${d(r.cut)}`) : "", r.sample ? t("sample", "示範") : ""].filter(Boolean).join(" · ")}</small>${r.past ? `<em>${r.id === "book" ? t("Already past. Ask today if there is space.", "已經過了，今天就問還有沒有艙位。") : t("Already past.", "已經過了。")}</em>` : r.weekend ? `<em>${t("A weekend. Ask who is working.", "遇到週末，先問有沒有人上班。")}</em>` : ""}</div></li>`).join("")}</ol>
    <div class="row take"><button type="button" class="btn" data-copy>${t("Copy the list", "複製這份日期表")}</button><button type="button" class="btn ghost" data-ics>${t("Save to calendar", "存成行事曆檔")}</button></div>
    <p class="countdown-note">${t("Public holidays are not checked. Dates are counted in calendar days. Your forwarder’s written notice always wins. Nothing is stored or sent.", "沒有算國定假日，天數是日曆天。一律以貨代書面通知為準。不儲存也不送出。")}</p>`;
  lateness();
}
function lateness() {
  const r = slip(plan, late), out = $("lateOut");
  if (!out) return;
  $("lateSay").textContent = t(`${late} ${late === 1 ? "day" : "days"}`, `${late} 天`);
  out.className = r.missed ? "miss" : "";
  out.textContent = r.missed ? t(`${r.over} ${r.over === 1 ? "day" : "days"} past the port cut-off. This ship leaves without you.`, `超過截港 ${r.over} 天，這班船趕不上了。`) : late ? r.left ? t(`Still in time. ${r.left} spare ${r.left === 1 ? "day" : "days"} left.`, `還趕得上，緩衝剩 ${r.left} 天。`) : t("You just make it, with nothing to spare.", "剛好趕上，一天緩衝都不剩。") : t(`On time, with ${plan.buffer} spare ${plan.buffer === 1 ? "day" : "days"}.`, `準時，還有 ${plan.buffer} 天緩衝。`);
}
$("plan").addEventListener("input", e => {
  const { name: k, value, id } = e.target;
  if (id === "late") { late = Number(value); return lateness(); }
  if (k in DAYS) plan[k] = value === "" ? NaN : Number(value);
  else if (k in DATES) { plan[k] = value; if (k !== "sail") { if (!plan.typed.includes(k)) plan.typed.push(k); } else { refill(); for (const x in SAMPLE) $("p-" + x).value = plan[x] ?? ""; } }
  late = Math.min(late, (plan.buffer || 0) + 3);
  result();
});
$("plan").addEventListener("submit", e => e.preventDefault());
$("plan").addEventListener("click", async e => {
  const b = e.target.closest("button"), s = schedule(plan, today); if (!b || !s) return;
  if ("copy" in b.dataset) {
    const text = s.rows.map(r => `${show(r.on, zh())}  ${name(r)}${r.cut ? t(` (cut-off ${show(r.cut, zh())})`, `（截止 ${show(r.cut, zh())}）`) : ""}${r.sample ? t(" [sample]", "［示範］") : ""}`).join("\n") + "\n" + t("Go by the forwarder’s written notice.", "以貨代書面通知為準。"), say = b.textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = t("Copied", "已複製"); } catch { getSelection().selectAllChildren(document.querySelector(".dates")); b.textContent = t("Selected. Copy it by hand", "已選取，請手動複製"); }
    setTimeout(() => { b.textContent = say; }, 1800);
  } else if ("ics" in b.dataset) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([calendar(s.rows, r => name(r) + (r.sample ? t(" [sample]", "［示範］") : ""), zh())], { type: "text/calendar" })); a.download = "container-dates.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
});
document.addEventListener("steps:render", () => { walk(); form(); });
walk(); form();
