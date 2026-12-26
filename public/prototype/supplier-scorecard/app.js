import { setupPerformance } from "./performance-ui.js?v=auto";
import { applyHistory } from "./performance.js?v=auto";
import { setupReview } from "./review.js?v=auto";
import { copy, profiles, suppliers } from "./content.js?v=auto";
import { decide, naiveRank, normalizeWeights, preOrderChecks, rankSuppliers, sensitivity, levers } from "./model.js?v=auto";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const state = {
  lang: ["zh", "en"].includes(params.get("lang")) ? params.get("lang") : (navigator.language.startsWith("zh") ? "zh" : "en"),
  profileId: profiles[0].id,
  weights: { ...profiles[0].weights },
  evidenceOverrides: new Map(),
  confirmed: false,
};
const SHOW_PAUL_JUDGMENT = true;
const judgment = {
  zh: {
    title: "Paul 的經驗判斷",
    label: "經驗判斷，不是數據",
    statements: [
      "品質、交期、價格是基本面，缺一不用談；其中品質放最前面，因為我最怕退換貨和賠償。",
    ],
  },
  en: {
    title: "Paul's judgment",
    label: "Experience-based judgment, not data",
    statements: [
      "Quality, delivery and price are the baseline; if one is missing, there is nothing to discuss. Quality comes first, because returns and compensation are what I fear most.",
    ],
  },
};
const v2Copy = {
  zh: { position: "你的市場定位", channel_or_high_end: "通路或高精尖", mid_low_end: "中低階", premium: "能把較高的價格賣出去嗎？", irreplaceable: "示範：目前領先來源不可替代", brand: "品牌力", strong: "強", standard: "一般", unknown: "待補證據", brandNote: "品牌力不另外計分：它把品質、交期、價格全包進去、再往上一層，這裡只用來決定要押多重。", differentiation: "功能與特色", track: "長期品質與支援", vision: "開創能力", commitment: "押注程度", heavy: "重押", baseline: "只看基本面" },
  en: { position: "Your market position", channel_or_high_end: "Channel or high-end", mid_low_end: "Mid-to-low-end", premium: "Can you pass a higher price on to buyers?", irreplaceable: "Demo: current leader is irreplaceable", brand: "Brand strength", strong: "Strong", standard: "Standard", unknown: "Evidence pending", brandNote: "Brand strength is not scored separately: it builds on quality, delivery and price, then looks beyond them. Here it only guides the level of commitment.", differentiation: "Functional difference", track: "Long-term quality and support", vision: "Pioneering capability", commitment: "Commitment", heavy: "Heavy", baseline: "Baseline only" },
};
const locales = {
  zh: {
    skip:"跳至內容",storyHome:"← 回作品集",storyPos:"挑廠評估 · 這筆單交給哪家工廠？",storyPrev:"← 上一個：邊際貢獻真的撐得住嗎？",storyNext:"回到作品集 →",projectName:"供應商評級台 · Supplier Scorecard",sample:"示範情境 · 示範資料 · 成效未驗證",headline:"這筆單交給哪家工廠？",lead:"價格只是起點：先過資格、看證據，才決定誰能當主力。",contrastEyebrow:"先看差別",contrastTitle:"便宜，能直接當主力嗎？",naiveLabel:"只看價格與分數",naiveWinner:"新廠 · 只看分數排第一",naiveReason:"報價最低，待核實資料暫以中間值代入。",formalLabel:"先判資格、看證據",formalWinner:"C · 待補證據",formalReason:"認證與交付證據未齊；暫不能列為主廠。",defaultScenario:"目前情境：穩定補貨型（預設）",currentScenario:"目前情境：",defaultSuffix:"（預設）",supplierContact:"回到作品集",defaultTitle:"目前建議",answerHint:"上方對比以價格敏感型為例；這裡是預設情境。換一個情境，建議會跟著變 ↓",answerHintOther:"上方對比以價格敏感型為例；這裡是你選的情境，所以建議不同。再換一個，建議會再變 ↓",answerHintSame:"你選的就是價格敏感型，和上方對比是同一個情境。換一個，建議會跟著變 ↓",undecided:"尚未定案",primaryLabel:"主力",backupLabel:"備援",conditionalLabel:"有條件",step1Label:"買方情境",step1Title:"這次最在乎什麼？",weightsSummary:"自己調各項比重",weightsHint:"調整後會自動換算，各項加起來仍是 100%。",step2Label:"資格與證據",step2Title:"先確認能不能比",evidenceHint:"點資料標籤，可查看這筆範例證據。",customCompareSummary:"帶入你手上的 2–3 家工廠實測看看（本機試算，不取代上方範例）",step3Label:"互動核心",step3Title:"排名為什麼會翻盤？",flipHint:"區間越寬，待核實資料越多。試著核實一項證據，看看第一名如何改變。",rangeTitle:"分數可能範圍",sensitivityTitle:"先查這項，可能改變第一名",sensitivityIntro:"這裡只模擬分數變化。即使排名第一，也要另行核實資格。再按一次可還原。",step4Label:"交辦決策",step4Title:"一頁決策紀錄",reevaluateTitle:"哪些證據到手後重評",checksTitle:"下單前要查",leversTitle:"三個議價點",humanGate:"人決定",humanCopy:"AI 只整理與提醒；最後由人確認排序。",confirmButton:"我決定採用這個排序",confirmed:"已由人決定（示範，未對外送出）",paulTitle:"Paul 的經驗判斷",paulPending:"待 Paul 口述後填入。",suppliersEyebrow:"三家範例工廠",suppliersTitle:"同一需求，不同取捨",boundary:"示範情境 · 示範資料 · 成效未驗證 · 不構成採購建議。",home:"回作品集首頁",evidenceDialogLabel:"範例證據",noReevaluation:"目前情境沒有會改變第一名的待補證據。",close:"關閉",eligible:"可比較",conditional:"有條件",excluded:"不進比較",pass:"通過",path:"辦理中",unknown:"待核實",fail:"未通過",verified:"已驗證",claimed:"供應商自述",unknownLevel:"待核實",noEvidence:"待核實",noEvidenceDetail:"請核對範例紀錄。",score:"分數",worst:"最壞",best:"最好",mid:"中點",overlap:"現在分不出高下。",clearLead:"區間下限高於其他來源上限。",pending:"待補證據",primary:"主力",backup:"備援",trial:"先試單",notConsidered:"暫不考慮",checksGate:"門檻查核",checksEvidence:"證據查核",owner:"負責",procurement:"採購",qualityOwner:"品保",finance:"財務",business:"業務",decisionMaker:"負責人",sampleOnly:"此處只做打樣與驗證，不下正式採購單。",tryScope:"試單範圍",sensitivityGood:"假設補到較好的證據",sensitivityBad:"假設證據偏弱",flipChange:"這項證據會改變第一名。",flipNoChange:"在目前情境下，這項證據不會改變第一名。",assumption:"這是情境推演，不是已取得的證據。",scoreUnit:"／100",profileCustom:"自訂權重",relatedOverseas:"海外客戶開發",relatedCDD:"商務決策工作台",relatedProfit:"利潤導航",relatedGarage:"第二貨源課",gateFirst:"門檻先於分數",evidenceScale:"證據等級",scenarioSummary:"排序依本次權重與目前證據；最後由人決定。",judge:"目前不能指定主力。",noBackup:"沒有合適備援來源。",primaryReason:"排序中點最高且門檻通過。",trialEligibleScope:"先小量試單並查驗品質、交付與付款條件。",language:"語言",expand:"展開",collapse:"收合",low:"低",high:"高"
  },
  en: {
    skip:"Skip to content",storyHome:"← Back to portfolio",storyPos:"Factory selection · Which factory gets this order?",storyPrev:"← Previous: does the contribution margin hold?",storyNext:"Back to the portfolio →",projectName:"供應商評級台 · Supplier Scorecard",sample:"Sample scenario · Example data · Outcomes unverified",headline:"Which factory gets this order?",lead:"Price is only a starting point: check eligibility and evidence before naming a primary supplier.",contrastEyebrow:"See the difference",contrastTitle:"Can the lowest quote become the primary?",naiveLabel:"Price and scores only",naiveWinner:"New factory · #1 on score alone",naiveReason:"Lowest quote; pending items are temporarily treated as midpoint values.",formalLabel:"Eligibility and evidence first",formalWinner:"C · Evidence pending",formalReason:"Certification and delivery evidence are incomplete; C cannot yet be the primary.",defaultScenario:"Current scenario: Steady replenishment (default)",currentScenario:"Current scenario: ",defaultSuffix:" (default)",supplierContact:"Back to the portfolio",defaultTitle:"Current recommendation",answerHint:"The contrast above shows the price-sensitive case; this is the default scenario. Pick another scenario and the recommendation changes ↓",answerHintOther:"The contrast above shows the price-sensitive case; this is the scenario you picked, so the recommendation differs. Pick another and it changes again ↓",answerHintSame:"You picked the price-sensitive scenario, the same one as the contrast above. Pick another and the recommendation changes ↓",undecided:"Undecided",primaryLabel:"Primary",backupLabel:"Backup",conditionalLabel:"Conditional",step1Label:"Buyer profile",step1Title:"What matters most this time?",weightsSummary:"Adjust the shares",weightsHint:"Changes are rescaled automatically; the shares still add up to 100%.",step2Label:"Gates and evidence",step2Title:"Check eligibility first",evidenceHint:"Select an evidence label to inspect its sample reference.",customCompareSummary:"Try your own 2–3 factories (local calculator, does not replace sample above)",step3Label:"Interactive core",step3Title:"Why can the ranking change?",flipHint:"Wider ranges mean more to verify. Test one piece of evidence and see how the leader changes.",rangeTitle:"Possible score ranges",sensitivityTitle:"Check this first; it may change the leader",sensitivityIntro:"These switches simulate scores only. Even the top scorer needs separate eligibility checks. Select again to reset.",step4Label:"Decision handoff",step4Title:"One-page decision record",reevaluateTitle:"Evidence that triggers a new review",checksTitle:"Check before ordering",leversTitle:"Three negotiation topics",humanGate:"Human decision",humanCopy:"AI organizes and reminds; the decision-maker makes the final decision.",confirmButton:"I decide to use this ranking",confirmed:"Decision recorded by a person (sample; not sent externally)",paulTitle:"Paul's judgment card",paulPending:"To be filled after Paul provides his own wording.",suppliersEyebrow:"Three example factories",suppliersTitle:"One brief, different trade-offs",boundary:"Sample scenario · Example data · Outcomes unverified · Not purchasing advice.",home:"Portfolio home",evidenceDialogLabel:"Sample evidence",noReevaluation:"No pending evidence changes the leader in this scenario.",close:"Close",eligible:"Eligible",conditional:"Conditional",excluded:"Excluded",pass:"Pass",path:"In progress",unknown:"Pending review",fail:"Fail",verified:"Verified",claimed:"Supplier-reported",unknownLevel:"Pending review",noEvidence:"Pending review",noEvidenceDetail:"Check the sample record.",score:"Score",worst:"Worst case",best:"Best case",mid:"Midpoint",overlap:"The current evidence cannot separate these suppliers.",clearLead:"The lower bound is above every other supplier's upper bound.",pending:"Evidence pending",primary:"Primary",backup:"Backup",trial:"Trial first",notConsidered:"Not prioritized",checksGate:"Gate check",checksEvidence:"Evidence check",owner:"Owner",procurement:"Procurement",qualityOwner:"Quality assurance",finance:"Finance",business:"Business",decisionMaker:"Decision-maker",sampleOnly:"Samples and verification only; place no formal purchase order.",tryScope:"Trial scope",sensitivityGood:"Assume stronger evidence",sensitivityBad:"Assume weaker evidence",flipChange:"This evidence can change the top-ranked supplier.",flipNoChange:"This evidence does not change the top-ranked supplier in this scenario.",assumption:"This is a scenario, not evidence already obtained.",scoreUnit:"/100",profileCustom:"Custom weights",relatedOverseas:"Overseas customer development",relatedCDD:"Commercial decision workbench",relatedProfit:"Profit navigation",relatedGarage:"Second-source lesson",gateFirst:"Gates before scores",evidenceScale:"Evidence levels",scenarioSummary:"Rankings reflect current weights and evidence; the decision-maker makes the final decision.",judge:"No primary can be named yet.",noBackup:"No suitable backup source is available.",primaryReason:"Highest midpoint among sources that pass the gates.",trialEligibleScope:"Start with a small trial; check quality, delivery and payment terms.",language:"Language",expand:"Expand",collapse:"Collapse",low:"Low",high:"High"
  },
};
const dimKeys = ["quality", "delivery", "cost", "compliance", "finance", "cooperation"];
const gateKeys = ["certification", "capacity", "traceability"];
const gateLabels = { zh: { certification:"認證", capacity:"產能", traceability:"可查證" }, en: { certification:"Certification", capacity:"Capacity", traceability:"Traceability" } };
const $t = () => locales[state.lang];
const supplierName = (id) => suppliers.find((item) => item.id === id)?.type[state.lang] ?? id;
const activeProfile = () => profiles.find((item) => item.id === state.profileId) ?? profiles[0];
const profileForMath = () => ({ ...activeProfile(), weights: state.weights });
const displayEvidence = (supplier) => ({ ...supplier, data: Object.fromEntries(dimKeys.map((dim) => {
  const override = state.evidenceOverrides.get(`${supplier.id}:${dim}`);
  return [dim, override === undefined ? supplier.data[dim] : { score: override, level: "verified", assumed: true, note: { zh: "互動假設，不是新證據。", en: "Interactive assumption, not new evidence." }, evidenceRef: supplier.data[dim].evidenceRef }];
})) });
const currentSuppliers = () => suppliers.map(displayEvidence);
const historyReview = setupPerformance(suppliers, () => { state.confirmed = false; render(); });
const withHistory = decision => applyHistory(decision, historyReview.records);
const currentDecision = () => withHistory(decide(profileForMath(), currentSuppliers()));
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);

function setLanguage(lang) {
  state.lang = lang;
  const url = new URL(location.href); url.searchParams.set("lang", lang); history.replaceState(null, "", url);
  render();
}

function renderStaticCopy() {
  const t = $t();
  document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
  document.title = `${t.projectName} · Paul's Tradecraft`;
  document.querySelectorAll("[data-copy]").forEach((node) => {
    const value = t[node.dataset.copy]; if (value !== undefined) node.textContent = value;
  });
  document.querySelectorAll("[data-lang]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.lang === state.lang)));
  document.querySelector(".contrast-card.naive .winner-id").textContent = naiveRank(profiles[2], suppliers)[0].id;
  $("contrast-context").textContent = state.lang === "zh" ? "（以價格敏感型為例）" : "(Price-sensitive scenario shown)";
  $("portfolio").href = `/?lang=${state.lang}`; $("footer-home").href = `/?lang=${state.lang}`;
  $("supplier-contact-link").href = `/?lang=${state.lang}#selected-works`;
  $("story-home").href = `/?lang=${state.lang}#selected-works`;
  $("story-prev").href = `https://apchen1978.github.io/trade-profit-navigator-demo/?case=gulf-001${state.lang === "en" ? "&lang=en" : ""}`;
  $("story-next").href = `/?lang=${state.lang}#selected-works`;
  $("portfolio-nav").setAttribute("aria-label", state.lang === "zh" ? "作品集導覽" : "Portfolio navigation");
  $("brand-scoring-note").textContent = t.gateFirst;
  $("judgment-teaser").innerHTML = state.lang === "zh"
    ? `「${escapeHTML(judgment.zh.statements[0])}」 <a href="#paul-judgment">↓ 看 Paul 的經驗判斷</a>`
    : `“${escapeHTML(judgment.en.statements[0])}” <a href="#paul-judgment">↓ Read Paul’s judgment note</a>`;
}

function updateDefaultAnswer() {
  historyReview.render(state.lang, decide(profileForMath(), currentSuppliers()).primary?.id);
  const decision = currentDecision();
  const scenario = state.profileId === "custom" ? $t().profileCustom : activeProfile().name[state.lang];
  document.querySelector("[data-copy=defaultScenario]").textContent = `${$t().currentScenario}${scenario}${state.profileId === profiles[0].id ? $t().defaultSuffix : ""}`;
  const pendingId = decision.pendingEvidence?.supplierId;
  $("hero-primary").textContent = decision.performanceHold
    ? decision.performanceHold + (state.lang === "zh" ? " · 履約待複核，暫不定案" : " · On hold for review")
    : decision.primary ? `${decision.primary.id} · ${supplierName(decision.primary.id)}` : (pendingId ? `${$t().undecided} · ${pendingId} ${$t().pending}` : $t().pending);
  const hint = document.querySelector("[data-copy=answerHint]");
  if (hint) hint.textContent = state.profileId === profiles[0].id ? $t().answerHint : state.profileId === "price-sensitive" ? $t().answerHintSame : $t().answerHintOther;
  $("hero-backup").textContent = decision.backup ? `${decision.backup.id} · ${supplierName(decision.backup.id)}` : $t().noBackup;
  const conditional = (decision.performanceHold ? null : decision.pendingEvidence?.supplierId) ?? decision.ranking.find((entry) => entry.eligibility === "conditional")?.id;
  $("hero-conditional").textContent = conditional ? `${conditional} · ${$t().pending}` : $t().eligible;
}

function renderProfiles() {
  const t = $t(); const root = $("profile-controls"); root.replaceChildren();
  for (const profile of profiles) {
    const button = document.createElement("button"); button.type = "button"; button.className = "profile-button";
    button.textContent = profile.name[state.lang]; button.setAttribute("aria-pressed", String(profile.id === state.profileId));
    button.addEventListener("click", () => { state.profileId = profile.id; state.weights = { ...profile.weights }; state.evidenceOverrides.clear(); state.confirmed = false; render(); });
    root.append(button);
  }
  const result = currentDecision();
  $("scenario-result").textContent = result.pendingEvidence ? result.pendingEvidence.reason[state.lang] : `${t.scenarioSummary} ${result.primary?.id ?? "—"} · ${supplierName(result.primary?.id)}`;
  const weights = $("weight-controls"); weights.replaceChildren();
  const normalized = normalizeWeights(state.weights);
  for (const dim of dimKeys) {
    const row = document.createElement("label"); row.className = "weight-row";
    const name = document.createElement("span"); name.textContent = copy.dimensions[dim][state.lang];
    const input = document.createElement("input"); input.type = "range"; input.min = "0"; input.max = "50"; input.step = "1"; input.value = String(state.weights[dim]); input.setAttribute("aria-label", name.textContent);
    const value = document.createElement("output"); value.textContent = `${Math.round(normalized[dim] * 100)}%`;
    input.addEventListener("input", () => { state.weights[dim] = Number(input.value); state.profileId = "custom"; state.evidenceOverrides.clear(); state.confirmed = false; render(); document.querySelector(".weights").open = true; });
    row.append(name, input, value); weights.append(row);
  }
}

function evidenceControl(supplier, dim, datum) {
  const t = $t(); const button = document.createElement("button"); button.type = "button"; button.className = `evidence-tag ${datum.level}`;
  const label = datum.assumed ? t.assumption : datum.level === "unknown" ? t.unknownLevel : datum.level === "claimed" ? t.claimed : t.verified;
  button.textContent = label; button.setAttribute("aria-label", `${copy.dimensions[dim][state.lang]}: ${label}`);
  button.addEventListener("click", () => showEvidence(datum.assumed ? null : datum.evidenceRef, datum.note[state.lang], datum.assumed ? "assumed" : datum.level)); return button;
}

function showEvidence(reference, note, level) {
  const t = $t();
  $("evidence-dialog-title").textContent = reference?.description[state.lang] ?? (level === "assumed" ? t.assumption : t.noEvidence);
  $("evidence-dialog-copy").textContent = reference?.record[state.lang] ?? note;
  document.querySelector("#evidence-dialog [data-copy=evidenceDialogLabel]").textContent = level === "unknown"
    ? (state.lang === "zh" ? "待核實紀錄 · 示範資料" : "Review-pending record · Example data")
    : (state.lang === "zh" ? "範例紀錄 · 示範資料" : "Sample record · Example data");
  $("evidence-dialog").showModal();
}

function renderEvidenceCards() {
  const root = $("evidence-cards"); root.replaceChildren(); const t = $t();
  for (const supplier of currentSuppliers()) {
    const original = suppliers.find((item) => item.id === supplier.id);
    const gate = gateStatusLabel(original);
    const article = document.createElement("article"); article.className = "supplier-card";
    const heading = document.createElement("div"); heading.className = "supplier-card-heading";
    heading.innerHTML = `<span class="supplier-letter">${supplier.id}</span><div><h3>${escapeHTML(supplierName(supplier.id))}</h3><span class="eligibility ${gate.kind}">${escapeHTML(gate.text)}</span></div>`;
    const portrait = document.createElement("img");
    const art = `supplier-${supplier.id.toLowerCase()}`;
    portrait.loading = "lazy";
    portrait.alt = "";
    portrait.onerror = () => portrait.remove();
    portrait.sizes = "(max-width: 700px) calc(100vw - 48px), 340px";
    portrait.srcset = `${art}-800.webp 480w, ${art}.webp 800w`;
    portrait.src = `${art}.webp`;
    const gateList = document.createElement("ul"); gateList.className = "gate-list";
    for (const key of gateKeys) {
      const item = original.gates[key]; const li = document.createElement("li");
      const statusClass = item.status; li.innerHTML = `<span>${escapeHTML(gateLabels[state.lang][key])}</span><button class="gate-status ${statusClass}" type="button">${escapeHTML(t[item.status])}</button>`;
      li.querySelector("button").addEventListener("click", () => showEvidence(item.evidenceRef, item.note[state.lang], item.status === "path" || item.status === "unknown" ? "unknown" : "verified"));
      gateList.append(li);
    }
    const dims = document.createElement("dl"); dims.className = "dimension-list";
    for (const dim of dimKeys) {
      const datum = supplier.data[dim]; const dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = copy.dimensions[dim][state.lang]; dd.append(document.createTextNode(datum.score === null ? "—" : `${datum.score}/5 `), evidenceControl(supplier, dim, datum)); dims.append(dt, dd);
    }
    article.append(heading, portrait, gateList, dims); root.append(article);
  }
}
function gateStatusLabel(supplier) {
  return { text: $t()[gateEligibility(supplier)], kind: gateEligibility(supplier) };
}
function gateEligibility(supplier) {
  return supplier.gates.certification.status === "fail" || Object.values(supplier.gates).some((item) => item.status === "fail") ? "excluded" : Object.values(supplier.gates).some((item) => item.status === "path" || item.status === "unknown") ? "conditional" : "eligible";
}

function renderRankBars() {
  const t = $t(); const root = $("rank-bars"); root.replaceChildren();
  const { ranked, excluded } = rankSuppliers(profileForMath(), currentSuppliers());
  for (const result of ranked) {
    const row = document.createElement("div"); row.className = "rank-row";
    const title = document.createElement("div"); title.className = "rank-label"; title.innerHTML = `<strong>${result.id} · ${escapeHTML(supplierName(result.id))}</strong><span>${Math.round(result.low)}–${Math.round(result.high)} ${t.scoreUnit}</span>`;
    const track = document.createElement("div"); track.className = "range-track"; track.setAttribute("role", "img"); track.setAttribute("aria-label", `${result.id}: ${Math.round(result.low)}–${Math.round(result.high)} ${t.scoreUnit}`);
    const span = document.createElement("span"); span.className = "range-span"; span.style.left = `${result.low}%`; span.style.width = `${Math.max(1, result.high - result.low)}%`;
    const mid = document.createElement("span"); mid.className = "range-mid"; mid.style.left = `${result.mid}%`; track.append(span, mid); row.append(title, track); root.append(row);
  }
  for (const result of excluded) { const row = document.createElement("p"); row.className = "excluded-row"; row.textContent = `${result.id} · ${supplierName(result.id)} · ${t.excluded}`; root.append(row); }
  const hasOverlap = ranked.some((item) => item.tie);
  $("overlap-note").textContent = hasOverlap ? t.overlap : (ranked[0]?.clearLead ? t.clearLead : "");
}

function sensitivityMessage() {
  const zh = state.lang === "zh";
  const original = rankSuppliers(profileForMath(), suppliers).ranked[0]?.id ?? "—";
  const decision = currentDecision();
  const leader = decision.ranking[0]?.id ?? "—";
  if (!state.evidenceOverrides.size) return zh
    ? `目前分數第一名為 ${leader}。試試兩種假設，權重不變。`
    : `${leader} leads on score. Test both assumptions at the same weights.`;
  const change = original === leader
    ? (zh ? `分數第一名仍是 ${leader}。` : `${leader} still leads on score. `)
    : (zh ? `分數第一名從 ${original} 變成 ${leader}。` : `Score leader changed from ${original} to ${leader}. `);
  return change + (decision.pendingEvidence
    ? (zh ? "資格待確認，主廠暫不定案。這項假設只影響分數。" : "Eligibility pending. No lead supplier yet. This assumption only affects scores.")
    : $t().assumption);
}

function renderSensitivity() {
  const t = $t(); const root = $("sensitivity-list"); root.replaceChildren();
  const options = sensitivity(profileForMath(), suppliers);
  const items = options.filter(item => item.flipsTop).slice(0, 4);
  // Keep the certification experiment available even when the current buyer would not switch.
  if (!items.length) {
    const certification = options.find(item => item.supplierId === "C" && item.dim === "compliance");
    if (certification) items.push(certification);
  }
  const scenario = state.profileId === "custom" ? t.profileCustom : activeProfile().name[state.lang];
  document.querySelector("[data-copy=sensitivityTitle]").textContent = state.lang === "zh"
    ? `保持「${scenario}」權重，試換證據` : `Test evidence with ${scenario} weights`;
  for (const item of items) {
    const row = document.createElement("article"); row.className = "sensitivity-item";
    const title = document.createElement("h4"); title.textContent = `${item.supplierId} · ${copy.dimensions[item.dim][state.lang]}`;
    const reason = document.createElement("p"); reason.textContent = item.evidence[state.lang];
    const switches = document.createElement("div"); switches.className = "scenario-switches";
    const key = `${item.supplierId}:${item.dim}`;
    for (const [kind, score] of [["good", 5], ["bad", 0]]) {
      const label = document.createElement("label"); label.className = "assumption-switch";
      const input = document.createElement("input"); input.type = "checkbox"; input.checked = state.evidenceOverrides.get(key) === score; input.setAttribute("aria-label", `${item.supplierId}: ${t[kind === "good" ? "sensitivityGood" : "sensitivityBad"]}`);
      input.addEventListener("change", () => {
        if (input.checked) state.evidenceOverrides.set(key, score);
        else state.evidenceOverrides.delete(key);
        state.confirmed = false;
        // Update the workbench in place so neither the active control nor the exercise changes.
        for (const other of switches.querySelectorAll("input")) if (other !== input) other.checked = false;
        updateDefaultAnswer(); renderProfiles(); renderEvidenceCards(); renderRankBars(); renderDecision();
        for (const message of root.querySelectorAll(".flip-result")) message.textContent = sensitivityMessage();
      });
      label.append(input, document.createTextNode(t[kind === "good" ? "sensitivityGood" : "sensitivityBad"])); switches.append(label);
    }
    const result = document.createElement("p"); result.className = "flip-result";
    result.setAttribute("aria-live", "polite");
    result.textContent = sensitivityMessage();
    const ref = document.createElement("button"); ref.type = "button"; ref.className = "evidence-link"; ref.textContent = item.evidenceRef?.description[state.lang] ?? t.noEvidence; ref.addEventListener("click", () => showEvidence(item.evidenceRef, item.evidence[state.lang], item.evidenceRef?.level ?? "unknown"));
    row.append(title, reason, switches, result, ref); root.append(row);
  }
}

function roleCard(title, id, reason, refs = []) {
  const article = document.createElement("article"); article.className = "role-card";
  const h = document.createElement("h3"); h.textContent = title;
  const name = document.createElement("p"); name.className = "role-name"; name.textContent = id ? `${id} · ${supplierName(id)}` : $t().pending;
  const body = document.createElement("p"); body.textContent = reason;
  article.append(h, name, body);
  const validRefs = refs.filter(Boolean);
  if (validRefs.length) {
    const details = document.createElement("details"); details.className = "role-refs";
    const summary = document.createElement("summary");
    summary.textContent = state.lang === "zh" ? `查看證據紀錄明細（${validRefs.length} 筆）` : `View evidence records (${validRefs.length})`;
    const list = document.createElement("div"); list.className = "role-refs-list";
    for (const ref of validRefs) { const link = document.createElement("button"); link.type = "button"; link.className = "evidence-link"; link.textContent = ref.description[state.lang]; link.addEventListener("click", () => showEvidence(ref, ref.description[state.lang], ref.level)); list.append(link); }
    details.append(summary, list); article.append(details);
  }
  return article;
}
function renderDecision() {
  const t = $t(); const decision = currentDecision(); const root = $("decision-summary"); root.replaceChildren();
  if (decision.pendingEvidence) root.append(roleCard(t.primary, null, decision.pendingEvidence.reason[state.lang], decision.pendingEvidence.missing.map((item) => item.evidenceRef)));
  else if (decision.primary) root.append(roleCard(t.primary, decision.primary.id, decision.primary.reason[state.lang], Object.values(decision.primary.evidenceRefs)));
  if (decision.trial) {
    const trial = roleCard(t.trial, decision.trial.supplierId, decision.trial.reason[state.lang], Object.values(decision.trial.evidenceRefs));
    const scope = document.createElement("p"); scope.className = "trial-scope"; scope.textContent = decision.trial.scope[state.lang]; trial.append(scope); root.append(trial);
  }
  if (decision.backup) root.append(roleCard(t.backup, decision.backup.id, decision.backup.reason[state.lang], Object.values(decision.backup.evidenceRefs)));
  else { const p = document.createElement("p"); p.textContent = decision.backupPlan?.[state.lang] ?? decision.backupReason?.[state.lang] ?? t.noBackup; root.append(p); }
  for (const entry of decision.notConsidered) root.append(roleCard(t.notConsidered, entry.id, entry.reason[state.lang], Object.values(entry.evidenceRefs)));
  const reevaluate = $("reevaluate-list"); reevaluate.replaceChildren();
  for (const item of decision.reevaluateWhen) {
    const li = document.createElement("li"); const text = document.createElement("span"); text.textContent = item.condition[state.lang]; li.append(text);
    if (item.evidenceRef) { const ref = document.createElement("button"); ref.type = "button"; ref.className = "evidence-link"; ref.textContent = item.evidenceRef.description[state.lang]; ref.addEventListener("click", () => showEvidence(item.evidenceRef, item.condition[state.lang], item.evidenceRef.level)); li.append(ref); }
    else { const missing = document.createElement("span"); missing.className = "no-evidence"; missing.textContent = t.noEvidence; li.append(missing); }
    reevaluate.append(li);
  }
  if (!decision.reevaluateWhen.length) {
    const li = document.createElement("li"); li.textContent = t.noReevaluation; reevaluate.append(li);
  }
  const checks = $("checks-list"); checks.replaceChildren();
  for (const item of preOrderChecks(profileForMath(), currentSuppliers())) {
    const li = document.createElement("li"); const task = document.createElement("span"); task.textContent = `${item.task[state.lang]} ${t.owner}: ${item.owner[state.lang]}.`; li.append(task);
    if (item.evidenceRef) { const ref = document.createElement("button"); ref.type = "button"; ref.className = "evidence-link"; ref.textContent = item.evidenceRef.description[state.lang]; ref.addEventListener("click", () => showEvidence(item.evidenceRef, item.task[state.lang], item.evidenceRef.level)); li.append(ref); }
    else { const missing = document.createElement("span"); missing.className = "no-evidence"; missing.textContent = t.noEvidence; li.append(missing); }
    checks.append(li);
  }
  const leversRoot = $("levers-list"); leversRoot.replaceChildren();
  const leadId = decision.primary?.id ?? decision.backup?.id ?? decision.pendingEvidence?.supplierId ?? decision.ranking[0]?.id;
  const leadSupplier = suppliers.find((supplier) => supplier.id === leadId);
  if (leadSupplier) {
    const group = document.createElement("div"); const title = document.createElement("h4"); title.textContent = `${leadSupplier.id} · ${supplierName(leadSupplier.id)}`;
    const list = document.createElement("ul");
    for (const entry of levers(leadSupplier)) { const li = document.createElement("li"); li.textContent = entry.topic[state.lang]; list.append(li); }
    group.append(title, list); leversRoot.append(group);
  }
  const pending = decision.pendingEvidence;
  $("human-confirm").textContent = pending
    ? (state.lang === "zh" ? "確認先補證據" : "Confirm evidence follow-up") : t.confirmButton;
  $("confirm-status").hidden = !state.confirmed;
  $("confirm-status").textContent = pending
    ? (state.lang === "zh" ? "已由人決定先補證據，尚未指定主廠（示範，未對外送出）" : "Evidence follow-up confirmed. No primary supplier appointed (demo only).")
    : t.confirmed;
}
function renderRelatedLinks() {
  const labels = $t(); const links = [
    [labels.relatedOverseas, "https://apchen1978.github.io/overseas-lead-discovery-demo/"],
    [labels.relatedCDD, "https://apchen1978.github.io/commercial-decision-desk/#mode-sample"],
    [labels.relatedProfit, "https://apchen1978.github.io/trade-profit-navigator-demo/?case=gulf-001"],
    [labels.relatedGarage, `/prototype/second-source-light-lesson/?lang=${state.lang}`],
  ];
  const root = $("related-links"); root.replaceChildren();
  for (const [text, href] of links) { const link = document.createElement("a"); link.textContent = text; link.href = href; root.append(link); }
}

function renderJudgment() {
  const card = $("paul-judgment");
  card.hidden = !SHOW_PAUL_JUDGMENT;
  if (card.hidden) return;
  const selected = judgment[state.lang];
  $("paul-judgment-title").textContent = selected.title;
  $("paul-judgment-label").textContent = selected.label;
  const list = $("paul-judgment-statements"); list.replaceChildren();
  for (const statement of selected.statements) {
    const item = document.createElement("li"); item.textContent = statement; list.append(item);
  }
}

// ---- Custom 2-3 supplier quick compare (local only; reuses model.js gates & range math) ----
const customRows = [
  { id: "F1", name: "工廠甲", cert: "pass", cap: "pass", qScore: 4, qLvl: "verified", dScore: 4, dLvl: "verified", cScore: 3, cLvl: "verified" },
  { id: "F2", name: "工廠乙（低價）", cert: "unknown", cap: "pass", qScore: 5, qLvl: "claimed", dScore: 5, dLvl: "claimed", cScore: 5, cLvl: "verified" },
  { id: "F3", name: "工廠丙", cert: "pass", cap: "unknown", qScore: 3, qLvl: "verified", dScore: 3, dLvl: "claimed", cScore: 4, cLvl: "verified" },
];
const toCustomSupplier = (row) => {
  const datum = (score, lvl) => lvl === "unknown" ? { score: null, level: "unknown" } : { score: Number(score), level: lvl };
  return {
    id: row.id,
    gates: { certification: { status: row.cert }, capacity: { status: row.cap }, traceability: { status: "pass" } },
    data: {
      quality: datum(row.qScore, row.qLvl),
      delivery: datum(row.dScore, row.dLvl),
      cost: datum(row.cScore, row.cLvl),
      compliance: { score: row.cert === "pass" ? 4 : null, level: row.cert === "pass" ? "verified" : "unknown" },
      finance: { score: 3, level: "claimed" },
      cooperation: { score: 4, level: "claimed" },
    },
  };
};
const updateReview = setupReview();
function renderCustomCompare() {
  const scenario = state.profileId === "custom" ? $t().profileCustom : activeProfile().name[state.lang];
  const weights = Object.entries(normalizeWeights(state.weights))
    .map(([key,value]) => copy.dimensions[key][state.lang] + " " + Math.round(value * 100) + "%").join(", ");
  updateReview({ lang: state.lang, scenario, weights, rows: customRows });
  const root = $("custom-compare-body");
  if (!root) return;
  const zh = state.lang === "zh";
  const rowText = (r, i) => `
    <div class="custom-row" data-custom-i="${i}">
      <label><span>${r.id} · ${zh ? "工廠名稱" : "Factory name"}</span><input type="text" maxlength="40" data-cf="name" value="${escapeHTML(r.name)}"></label>
      <label><span>${zh ? "認證" : "Cert"}</span><select data-cf="cert"><option value="pass"${r.cert==="pass"?" selected":""}>${zh?"通過":"Pass"}</option><option value="unknown"${r.cert==="unknown"?" selected":""}>${zh?"待核實":"Pending"}</option><option value="fail"${r.cert==="fail"?" selected":""}>${zh?"未通過":"Fail"}</option></select></label>
      <label><span>${zh ? "產能" : "Cap"}</span><select data-cf="cap"><option value="pass"${r.cap==="pass"?" selected":""}>${zh?"通過":"Pass"}</option><option value="unknown"${r.cap==="unknown"?" selected":""}>${zh?"待核實":"Pending"}</option><option value="fail"${r.cap==="fail"?" selected":""}>${zh?"未通過":"Fail"}</option></select></label>
      <label><span>${zh ? "品質" : "Quality"}</span><div class="custom-pair"><select data-cf="qScore">${[1,2,3,4,5].map(n=>`<option value="${n}"${r.qScore==n?" selected":""}>${n}/5</option>`).join("")}</select><select data-cf="qLvl"><option value="verified"${r.qLvl==="verified"?" selected":""}>${zh?"已驗證":"Verified"}</option><option value="claimed"${r.qLvl==="claimed"?" selected":""}>${zh?"自述":"Reported"}</option><option value="unknown"${r.qLvl==="unknown"?" selected":""}>${zh?"待查":"Unknown"}</option></select></div></label>
      <label><span>${zh ? "交期" : "Delivery"}</span><div class="custom-pair"><select data-cf="dScore">${[1,2,3,4,5].map(n=>`<option value="${n}"${r.dScore==n?" selected":""}>${n}/5</option>`).join("")}</select><select data-cf="dLvl"><option value="verified"${r.dLvl==="verified"?" selected":""}>${zh?"已驗證":"Verified"}</option><option value="claimed"${r.dLvl==="claimed"?" selected":""}>${zh?"自述":"Reported"}</option><option value="unknown"${r.dLvl==="unknown"?" selected":""}>${zh?"待查":"Unknown"}</option></select></div></label>
      <label><span>${zh ? "成本" : "Cost"}</span><div class="custom-pair"><select data-cf="cScore">${[1,2,3,4,5].map(n=>`<option value="${n}"${r.cScore==n?" selected":""}>${n}/5</option>`).join("")}</select><select data-cf="cLvl"><option value="verified"${r.cLvl==="verified"?" selected":""}>${zh?"已驗證":"Verified"}</option><option value="claimed"${r.cLvl==="claimed"?" selected":""}>${zh?"自述":"Reported"}</option><option value="unknown"${r.cLvl==="unknown"?" selected":""}>${zh?"待查":"Unknown"}</option></select></div></label>
    </div>`;
  const models = customRows.map(toCustomSupplier);
  const nameOf = (id) => customRows.find((r) => r.id === id)?.name || id;
  const naiveTop = naiveRank(profileForMath(), models)[0];
  const formal = rankSuppliers(profileForMath(), models);
  const formalEligible = formal.ranked.filter((x) => x.eligibility === "eligible");
  const formalTop = formalEligible[0] || formal.ranked[0];
  const rowsListHtml = formal.ranked.map((r) => `<li><strong>${escapeHTML(nameOf(r.id))}</strong> · ${r.eligibility === "eligible" ? (zh ? "合格可為主力" : "Eligible") : (zh ? "有條件（須先補證據）" : "Conditional (verify first)")} · ${Math.round(r.low)}–${Math.round(r.high)} ${$t().scoreUnit}</li>`).join("")
    + formal.excluded.map((r) => `<li><strong>${escapeHTML(nameOf(r.id))}</strong> · ${zh ? "不進比較（門檻未過）" : "Excluded (gate fail)"}</li>`).join("");
  root.innerHTML = `
    <p class="custom-note">${zh ? "依上方買方情境權重與「門檻先於分數」規則即時重算；資料只留在本機瀏覽器。" : "Recalculates locally with your buyer weights and gates-before-scores rules."}</p>
    <div class="custom-grid">${customRows.map(rowText).join("")}</div>
    <div class="custom-out">
      <div><span>${zh ? "只看分數第一名" : "Score-only #1"}</span><strong>${escapeHTML(nameOf(naiveTop.id))} (${Math.round(naiveTop.score)})</strong></div>
      <div><span>${zh ? "門檻＋證據建議主力" : "Evidence-based primary"}</span><strong>${formalEligible.length ? `${escapeHTML(nameOf(formalTop.id))} (${Math.round(formalTop.low)}–${Math.round(formalTop.high)})` : (zh ? "暫無全過門檻工廠（需先補證據）" : "None fully verified yet")}</strong></div>
    </div>
    <ul class="custom-rank-list">${rowsListHtml}</ul>
    <div class="custom-actions"><button type="button" class="secondary" id="custom-copy-btn">${zh ? "複製自訂比價紀錄" : "Copy comparison"}</button><span id="custom-copy-status" class="custom-copy-status"></span></div>`;
  root.querySelectorAll("[data-cf]").forEach((el) => {
    const ev = el.tagName === "INPUT" ? "input" : "change";
    el.addEventListener(ev, (e) => {
      const i = Number(e.target.closest("[data-custom-i]").dataset.customI);
      customRows[i][e.target.dataset.cf] = e.target.value;
      renderCustomCompare();
      if (e.target.tagName === "INPUT") {
        const ref = root.querySelector(`[data-custom-i="${i}"] input[data-cf="name"]`);
        if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
      }
    });
  });
  $("custom-copy-btn")?.addEventListener("click", async () => {
    const lines = [
      `[Supplier Scorecard] ${activeProfile().name[state.lang]}`,
      `- Score-only #1: ${nameOf(naiveTop.id)} (${Math.round(naiveTop.score)})`,
      `- Formal primary: ${formalEligible.length ? `${nameOf(formalTop.id)} (${Math.round(formalTop.low)}-${Math.round(formalTop.high)})` : "None eligible yet"}`,
      ...formal.ranked.map((r) => `- ${nameOf(r.id)}: ${r.eligibility} (${Math.round(r.low)}-${Math.round(r.high)})`),
    ];
    try { await navigator.clipboard.writeText(lines.join("\n")); $("custom-copy-status").textContent = zh ? "已複製" : "Copied"; }
    catch { $("custom-copy-status").textContent = zh ? "複製受阻" : "Blocked"; }
  });
}

const roundCopy = {
  zh: {
    badge: "供應商評級台　／　30 秒採購挑戰", skip: "直接進工作台 ↓", reset: "重新選廠",
    intro: "報價最低，能當主廠嗎？",
    brief: "每月補貨，最怕斷貨。先選主廠，再看證據。",
    pitch: ["產能充足，交期穩定", "品質出色，產能偏緊", "報價最低，認證辦理中"],
    facts: ["交期與產能 5/5，已有交付紀錄佐證。", "品質 5/5 已核實，交期仍是廠方自述。", "成本 5/5 已核實，認證與交付仍待查。"],
    reconsider: "看過證據，你還選原來那家嗎？",
    picked: id => "你先選了 " + id + "。現在決定要維持原選，還是換一家。",
    keep: "維持", change: "改選", choose: "選",
    result: (first,last) => first === last ? "你保留了 " + last + " 廠" : "你從 " + first + " 廠改選了 " + last + " 廠",
    verdict: id => "穩定補貨型的建議主力為 " + id + " 廠",
    reasons: ["下單前，再確認本月能保留多少產能。","B 廠品質出色。若要它負責每月補貨，先索取近期準時出貨紀錄。","C 廠有價格優勢。先查核認證文件和出貨紀錄，再考慮交付主力訂單。"],
    takeaway: "這筆單最怕缺貨。A 廠的交期有紀錄可查，B 廠的交期只有自述，C 廠則有兩項資料待補。",
    open: "到工作台試換證據 ↓", desk: "評級工作台", note: "練習採用穩定補貨型，工作台保留你自己的設定。",
  },
  en: {
    badge: "Supplier Scorecard   /   30-second challenge", skip: "Go to workbench ↓", reset: "Start over",
    intro: "Can the lowest bidder be your lead supplier?",
    brief: "Restock monthly. Pick a supplier to avoid shortages, then check the evidence.",
    pitch: ["Reliable delivery at scale", "High quality, tight capacity", "Lowest quote, certification in progress"],
    facts: ["Delivery and capacity score 5/5, backed by records.", "Quality is verified at 5/5. Delivery is self-reported.", "Cost scores 5/5. Certification and delivery still need checking."],
    reconsider: "Does the evidence change your pick?",
    picked: id => "You picked " + id + ". Keep your choice or switch suppliers.",
    keep: "Keep", change: "Switch to", choose: "Pick",
    result: (first,last) => first === last ? "You stayed with " + last : "You switched from " + first + " to " + last,
    verdict: id => "Recommended for steady replenishment · " + id,
    reasons: ["Delivery records support your pick. Confirm how much capacity the factory can reserve this month.","B has strong quality. Ask for recent on-time shipment records before committing to monthly orders.","C offers the lowest quote. Check certificates and shipping records before making it your lead."],
    takeaway: "A has documented delivery performance. B relies on its own claims and C still has two gaps in the evidence.",
    open: "Test evidence below ↓", desk: "Scoring workbench", note: "The exercise uses steady replenishment. Your workbench settings stay separate.",
  },
};

let firstPick, finalPick;
// Isolate the rehearsal from both the evidence records and the editable workbench.
let priceFirst = false, certificate = null;
function renderRoundTest() {
  const panel = $("round-test");
  panel.hidden = !firstPick;
  if (panel.hidden) return;
  const zh = state.lang === "zh";
  const profile = priceFirst ? profiles.find(p => p.id === "price-sensitive") : profiles[0];
  const scenario = certificate ? suppliers.map(s => s.id !== "C" ? s : {
    ...s, gates: { ...s.gates, certification: { ...s.gates.certification, status: certificate } },
  }) : suppliers;
  const decision = withHistory(decide(profile, scenario));
  const lead = decision.primary?.id;
  const result = lead ? (zh ? "主廠建議 · " : "Proposed lead · ") + lead
    : (zh ? "主廠暫不定案" : "No lead supplier yet");
  const reasons = zh ? {
    pass: "這次假設 C 通過認證門檻，才有主廠資格。實際仍須核對證書、適用廠址、效期與交貨紀錄。",
    fail: "假設 C 認證未通過，不能進入比較。先向備選廠確認可供數量。",
    pending: "C 分數排名第一，但價格偏好只改變權重。認證仍待查，先索取核准文件，只打樣與驗證，不下正式採購單。",
    steady: "每月補貨重視交期與產能。A 有交付紀錄，C 報價最低但缺認證。先核對 C 的核准文件。"
  } : {
    pass: "C qualifies only under the assumed certification pass. Check the certificate, site, expiry and delivery records.",
    fail: "C fails the assumed certification check and drops out. Confirm available capacity with the alternative.",
    pending: "C ranks first on score. Price preference changes weights only. Certification is pending. Request approval documents. Samples and checks only, no purchase order.",
    steady: "Monthly replenishment favors delivery and capacity. A has delivery records. C is cheapest but still needs certification. Request the approval document."
  };
  const control = (key, label, active) => '<button type="button" data-test-case="' + key + '" aria-pressed="' + active + '">' + label + '</button>';
  const controls = [
    control("steady", profiles[0].name[state.lang], !priceFirst),
    control("price", profiles.find(p => p.id === "price-sensitive").name[state.lang], priceFirst)
  ];
  const gates = priceFirst ? [
    control("pending", zh ? "待查" : "Pending", !certificate),
    control("pass", zh ? "假設通過" : "Assume pass", certificate === "pass"),
    control("fail", zh ? "假設未通過" : "Assume fail", certificate === "fail")
  ] : [];
  panel.innerHTML = `<div class="round-options">${controls.join("")}</div>
    ${priceFirst ? '<div class="round-options"><b>' + (zh ? "C 認證" : "C certification") + '</b>' + gates.join("") + '</div>' : ""}
    <div id="round-outcome" role="status">
      <strong>${zh ? "模擬 · " : "Simulation · "}${result}</strong>
      <p>${decision.performanceHold ? decision.pendingEvidence.reason[state.lang] : reasons[certificate || (priceFirst ? "pending" : "steady")]}</p>
      <small>${zh ? "只試算這一幕，未查驗文件。下方工作台維持原設定。" : "No documents verified. This test leaves the workbench unchanged."}</small>
    </div>`;
}
$("round-test").addEventListener("click", event => {
  const key = event.target.closest("button")?.dataset.testCase;
  if (!key) return;
  priceFirst = key !== "steady";
  certificate = ["pass","fail"].includes(key) ? key : null;
  renderRoundTest();
  $("round-test").querySelector('[data-test-case="' + key + '"]').focus({preventScroll:true});
  $("round-test").scrollIntoView({block:"nearest",behavior:"instant"});
});

function renderRound() {
  renderRoundTest();
  const t = roundCopy[state.lang], done = Boolean(finalPick);
  $("desk-title").textContent = t.desk;
  $("round").dataset.stage = done ? "result" : firstPick ? "review" : "pick";
  $("round-badge").textContent = t.badge;
  $("page-title").textContent = done ? t.result(firstPick, finalPick) : firstPick ? t.reconsider : t.intro;
  $("round-brief").textContent = done ? t.note : firstPick ? t.picked(firstPick) : t.brief;
  $("round-skip").href = done ? "#flip" : "#workbench";
  $("round-skip").textContent = done ? t.open : t.skip;
  $("round-reset").hidden = !firstPick;
  $("round-reset").textContent = t.reset;
  const cards = $("round-cards");
  if (done) {
    const verdict = withHistory(decide(profiles[0], suppliers));
    const lead = verdict.primary?.id ?? verdict.performanceHold;
    cards.innerHTML = `<div class="round-verdict"><img alt="" src="supplier-${lead.toLowerCase()}-800.webp">
      <div><h2>${verdict.performanceHold ? (state.lang === "zh" ? "主廠暫不定案" : "No lead supplier yet") : t.verdict(lead)}</h2><p>${verdict.performanceHold ? verdict.pendingEvidence.reason[state.lang] : t.takeaway}</p>${verdict.performanceHold ? "" : "<p>" + t.reasons[suppliers.findIndex(s => s.id === finalPick)] + "</p>"}</div></div>`;
    return;
  }
  cards.innerHTML = suppliers.map(({id}, i) => {
    const art = "supplier-" + id.toLowerCase();
    const action = firstPick ? firstPick === id ? t.keep : t.change : t.choose;
    return `<button type="button" data-pick="${id}" class="factory-pick ${id === firstPick ? "initial-pick" : ""}">
      <img alt="" src="${art}-800.webp" srcset="${art}-800.webp 480w, ${art}.webp 800w" sizes="(max-width:760px) 26vw, 360px">
      <span class="factory-details"><strong>${id} · ${supplierName(id)}</strong>
      <span>${firstPick ? t.facts[i] : t.pitch[i]}</span>
      <b>${action} ${id}　→</b></span></button>`;
  }).join("");
}

function advanceRound() {
  renderRound();
  $("page-title").focus({preventScroll:true});
  if ($("round").getBoundingClientRect().top < 0) $("round").scrollIntoView({behavior:"instant"});
}
$("round-cards").addEventListener("click", event => {
  const card = event.target.closest("[data-pick]");
  if (!card) return;
  if (firstPick) finalPick = card.dataset.pick;
  else firstPick = card.dataset.pick;
  advanceRound();
});
$("round-reset").addEventListener("click", () => {
  firstPick = finalPick = null;
  priceFirst = false; certificate = null;
  advanceRound();
});

function render() {
  renderStaticCopy(); renderRound(); updateDefaultAnswer(); renderProfiles(); renderEvidenceCards(); renderRankBars(); renderSensitivity(); renderDecision(); renderCustomCompare(); renderJudgment(); renderRelatedLinks();
}
document.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click", () => setLanguage(button.dataset.lang)));
$("human-confirm").addEventListener("click", () => { state.confirmed = true; renderDecision(); });
render();
