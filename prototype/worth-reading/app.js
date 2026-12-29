import { MAILS, NEEDS, PICKS, byId, ending, readLetter, CHECKS, fixPrompt } from "./model.js";

const root = document.getElementById("app"), params = new URLSearchParams(location.search);
let zh = params.get("lang") !== "en", stage = location.hash === "#mine" ? "own" : "start";
let picks = [], at = 0, acts = {}, mine = { subject: "", body: "" };
const t = (en, cn) => zh ? cn : en, p = pair => pair[zh ? 1 : 0];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// English is what really arrives in the inbox; Chinese readers get it line by line underneath.
const both = ([en, cn], cls = "") => `<span class="${cls}" lang="en">${esc(en)}</span>${zh ? `<span class="${cls} cn">${esc(cn)}</span>` : ""}`;
const seal = n => `<i class="seal" aria-hidden="true">${n}</i>`;
const mark = from => from.replace(/[^A-Za-z ]/g, "").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();

const views = {
  start: () => `<section class="cover"><img src="/images/creative-worth-reading.webp?v=3" width="800" height="600" alt="">
    <div><p class="kicker">${t("7:50 in the morning. You are the buyer today.", "早上 7:50，今天換你當採購")}</p>
    <h1>${t("Eight emails.<br>Time for three.", "八封信，<wbr>只有時間開三封")}</h1>
    <p>${t("You see the sender, the subject and the first line. That is all any first email gets.", "你只看得到寄件人、主旨和第一句。每封開發信，也只有這一點點機會。")}</p>
    <button class="go" data-go="inbox">${t("Open the inbox", "打開信箱")}</button>
    <button class="plain" data-go="own">${t("I have my own letter. Check it now →", "我有自己的開發信，直接檢查 →")}</button></div></section>`,

  inbox: () => `<section class="desk"><h1>${t("Which three do you open?", "你要開哪三封？")}</h1>
    <aside class="note"><b>${t("On Nora’s mind this morning", "Nora 今天早上在想的事")}</b><ul>${NEEDS.map(n => `<li>${esc(p(n))}</li>`).join("")}</ul></aside>
    <ol class="list">${MAILS.map(m => { const n = picks.indexOf(m.id) + 1; return `<li><button data-pick="${m.id}" aria-pressed="${!!n}" ${!n && picks.length === PICKS ? "data-full" : ""}>
      ${n ? seal(n) : `<i class="who" aria-hidden="true">${mark(m.from)}</i>`}<span class="row"><span class="from">${esc(m.from)}</span><time>${m.when}</time></span>
      <b>${both(m.subject)}</b><span class="first">${esc(p(m.first))}</span></button></li>`; }).join("")}</ol></section>
    <div class="bar"><span role="status">${t(`${picks.length} of ${PICKS} chosen`, `已選 ${picks.length} / ${PICKS} 封`)}</span><button class="go" data-go="letter" ${picks.length === PICKS ? "" : "disabled"}>${t("Open them", "拆開來看")}</button></div>`,

  letter: () => { const m = byId(picks[at]); return `<section class="desk"><p class="kicker">${t(`Letter ${at + 1} of ${PICKS}`, `第 ${at + 1} 封，共 ${PICKS} 封`)}</p>
    <article class="paper">${seal(at + 1)}<p class="from">${esc(m.from)}${m.address ? `<small>${m.address}</small>` : ""}</p><h1>${both(m.subject)}</h1>
      ${[m.first, ...m.body].map(x => `<p>${both(x)}</p>`).join("")}</article>
    <div class="acts">${(m.act ?? [["Reply", "回信"], ["Leave it", "先放著"]]).map((x, i) => `<button data-act="${i ? "leave" : "reply"}">${esc(p(x))}</button>`).join("")}</div></section>`; },

  end: () => { const e = ending(picks, acts); return `<section class="desk"><p class="kicker">${t("Going home", "下班前")}</p><h1>${esc(p(e.title))}</h1>
    <ul class="day">${e.lines.map(([kind, x]) => `<li class="${kind}">${esc(p(x))}</li>`).join("")}</ul>
    <h2>${t("What each letter showed in three seconds", "三秒鐘裡，每封信露出了什麼")}</h2>
    <div class="all">${[...picks.map(byId), ...e.missed].map(m => `<details ${picks.includes(m.id) ? "" : "class=shut"}><summary><span>${both(m.subject)}</span><em class="k-${m.kind}">${{ good: t("Worth it", "值得回"), buried: t("Well hidden", "寫得好，藏太深"), hollow: t("Empty", "空的"), trap: t("A trap", "詐騙"), work: t("Today’s work", "今天的正事") }[m.kind]}</em></summary>
      <p>${esc(p(m.why))}</p><p class="gist">${esc(p(m.first))} ${m.body.map(x => esc(p(x))).join(" ")}</p></details>`).join("")}</div>
    <section class="rule"><h2>${t("Before you press send", "按下寄出之前")}</h2><ol>
      <li><b>${t("Why this person?", "為什麼是他？")}</b>${t("Name something you saw, so it can be checked.", "寫一件你看到的事，讓他可以回頭核對。")}</li>
      <li><b>${t("What, how many, how soon?", "什麼東西、最少多少、幾天？")}</b>${t("One product and two numbers beat “many products”.", "一個產品加兩個數字，勝過「很多產品」。")}</li>
      <li><b>${t("Which question ends it?", "最後問哪一題？")}</b>${t("One question they can answer in a line.", "只問一題，讓他一句話就能回。")}</li></ol></section>
    <button class="go" data-go="own">${t("Now check your own letter", "換成你自己的開發信")}</button><button class="go calm" data-go="again">${t("Open three others", "重來，換三封開")}</button>
    <p class="fine">${t("Everyone here is made up. The reading comes from one person’s experience and is no promise of replies or orders. Nothing is stored.", "人物、公司和結果都是虛構的。讀法來自一個人的經驗，不代表回覆率或成交。不儲存任何內容。")}</p></section>`; },

  own: () => `<section class="desk own"><p class="kicker">${t("Your turn", "換成你的")}</p><h1>${t("Would you open this one?", "這封信，你自己會打開嗎？")}</h1>
    <label for="subject">${t("Subject", "主旨")}<input id="subject" maxlength="160" autocomplete="off" value="${esc(mine.subject)}" placeholder="${t("Brass pulls like your Harbor line, 25 days", "例如：Brass pulls like your Harbor line, 25 days")}"></label>
    <label for="body">${t("The letter. Leave out names, phone numbers and your lowest price", "信件內容，英文、中文都可以。先拿掉個人電話和底價")}<textarea id="body" rows="9" maxlength="3000">${esc(mine.body)}</textarea></label>
    <div class="tries"><button data-try="coop">${t("Try an empty one", "試一封空的")}</button><button data-try="leo">${t("Try a clear one", "試一封清楚的")}</button></div>
    <div id="reading" aria-live="polite"></div>
    <button class="go calm" data-go="inbox">${t("Play the inbox", "玩一次八封信")}</button>
    <p class="fine">${t("It looks for words and is not AI, so it can miss things. A full list does not mean they will answer. Your letter stays on this page and is not stored or sent.", "只照字面找關鍵字，不是 AI，也可能漏看。寫齊了，也不代表對方會回信。內容只留在這一頁，不儲存也不送出。")}</p></section>`,
};
const KIND = { empty: ["empty phrase", "空話"], reason: ["why them", "為什麼是他"], spec: ["product", "產品"], moq: ["quantity", "數量"], days: ["days", "天數"], terms: ["terms", "條件"], proof: ["to look at", "看得到"] };
function reading() {
  const out = document.getElementById("reading"), { subject, body } = mine;
  if (!body.trim()) { out.innerHTML = `<p class="hint">${t("Paste a letter and it will be marked here.", "貼上內容，下面就會標出來。")}</p>`; return; }
  const r = readLetter(subject, body);
  let i = 0, text = "";
  for (const m of r.marks) { text += esc(body.slice(i, m.at)) + `<mark class="${m.kind === "empty" ? "empty" : ""}">${esc(body.slice(m.at, m.end))}<small>${p(KIND[m.kind])}</small></mark>`; i = m.end; }
  text += esc(body.slice(i));
  const keys = Object.keys(CHECKS), more = r.questions > 3 ? t(`You ask ${r.questions} questions. One is easier to answer.`, `你問了 ${r.questions} 個問題。只問一個，比較好回。`) : "";
  out.innerHTML = `<h2>${t("In their inbox it looks like this", "在他的信箱裡，看起來是這樣")}</h2>
    <div class="peek"><i class="who" aria-hidden="true">${t("ME", "我")}</i><span class="row"><span class="from">${t("You", "你")}</span><time>07:52</time></span><b>${esc(subject.trim()) || t("(no subject)", "（沒有主旨）")}</b><span class="first">${esc(r.first.slice(0, 120))}</span></div>
    ${r.top.length ? `<ul class="top">${r.top.map(x => `<li>${esc(p(x))}</li>`).join("")}</ul>` : `<p class="fineline">${t("The subject and the first line are not wasted.", "主旨和第一句都沒有浪費。")}</p>`}
    <h2>${t("Inside", "拆開以後")}</h2><div class="marked">${text}</div>
    <p class="count">${[r.empty ? t(`${r.empty} empty ${r.empty > 1 ? "phrases" : "phrase"}. Take them out and read it again.`, `有 ${r.empty} 句空話。拿掉以後再讀一次。`) : t("No stock phrases found.", "沒有看到常見的空話。"), r.long ? t("It is long for a phone. The best line may never be reached.", "用手機看會很長，最好的那句可能沒人讀到。") : "", more].filter(Boolean).join(" ")}</p>
    <ul class="checks">${keys.map(k => `<li class="${r.has[k] ? "has" : ""}"><b>${p(CHECKS[k][0])}</b>${r.has[k] ? `<small>${t("found", "有寫")}</small>` : `<p>${p(CHECKS[k][1])}</p>`}</li>`).join("")}</ul>
    <h2>${t("Let your own AI help, without inventing", "請你的 AI 幫忙改，但不准編")}</h2><pre id="ask" tabindex="0">${esc(fixPrompt(subject, body, zh))}</pre><button class="go" data-copy>${t("Copy this for your AI", "複製這段，貼給你的 AI")}</button>`;
}
function draw(move = true) {
  document.documentElement.lang = zh ? "zh-Hant" : "en";
  document.title = t("Worth Reading", "哪一封值得讀下去 · Worth Reading") + " — Paul's Tradecraft";
  document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.lang === "zh") === zh)));
  const back = document.querySelector(".portfolio-return");
  back.textContent = t("← Back to the Garage", "← 回創意孵化"); back.href = `/?lang=${zh ? "zh" : "en"}#garage-worth-reading`;
  root.className = "at-" + stage; root.innerHTML = views[stage]();
  if (stage === "own") reading();
  if (move) { const h = root.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); }
}
function go(next) {
  if (next === "again" || (next === "inbox" && stage !== "inbox")) { picks = []; acts = {}; at = 0; next = "inbox"; }
  if (next === "letter") at = 0;
  stage = next; draw();
}
addEventListener("click", async e => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.lang) { zh = d.lang === "zh"; const u = new URL(location.href); u.searchParams.set("lang", d.lang); history.replaceState(null, "", u); const y = scrollY; draw(false); scrollTo(0, y); return; }
  if (d.go) return go(d.go);
  if (d.pick) {
    if (picks.includes(d.pick)) picks = picks.filter(x => x !== d.pick); else if (picks.length < PICKS) picks.push(d.pick); else { root.querySelector(".bar").classList.remove("nudge"); void b.offsetWidth; root.querySelector(".bar").classList.add("nudge"); return; }
    const y = scrollY; draw(false); scrollTo(0, y); root.querySelector(`[data-pick="${d.pick}"]`).focus({ preventScroll: true }); return;
  }
  if (d.act) { acts[picks[at]] = d.act; if (at < PICKS - 1) { at++; draw(); } else { stage = "end"; draw(); } return; }
  if (d.try) { const m = byId(d.try); mine = { subject: m.subject[0], body: [m.first, ...m.body].map(x => x[0]).join("\n") }; draw(false); document.getElementById("reading").scrollIntoView({ block: "start" }); return; }
  if ("copy" in d) {
    const say = b.textContent;
    try { await navigator.clipboard.writeText(document.getElementById("ask").textContent); b.textContent = t("Copied", "已複製"); }
    catch { getSelection().selectAllChildren(document.getElementById("ask")); b.textContent = t("Selected. Copy it by hand", "已選取，請手動複製"); }
    setTimeout(() => { b.textContent = say; }, 1800);
  }
});
addEventListener("input", e => { if (e.target.id in mine) { mine[e.target.id] = e.target.value; reading(); } });
draw(false);
