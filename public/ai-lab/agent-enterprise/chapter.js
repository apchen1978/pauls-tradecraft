import { evaluateColorQuantities, resolveHandoffScenario } from "../../prototype/trade-radar/moq-rules.js?v=3";

const COPY = {
  zh: {
    skip: "跳至內容", back: "返回 AI Lab", kicker: "AI Lab · 2027 特別章節",
    title: "企業如何把工作交給 Agent？",
    lead: "先拿一筆訂單試手：客戶要 300 個摺疊寵物水碗，三色各 100 個。你手上有兩份資料，但起訂量寫得不一樣。",
    demo: "示範／合成資料，成效未驗證。不叫用即時模型，不寄信、不下單。",
    evidenceStep: "01 · 看證據", caseTitle: "同一個品項，兩種起訂量",
    docA: "A · 商品目錄 v1", ruleA: "混色合計 300 個", calcA: "100 + 100 + 100 = 300，照這份文件可以往下查。",
    docB: "B · 報價附件 v2", ruleB: "每色至少 300 個", calcB: "3 × 300 = 900，照這份文件每色都不夠。",
    question: "02 · 換你判斷：現在怎麼回客戶？",
    accept: "先答應客戶", review: "標待查，先核對", reject: "直接拒單",
    decisionStep: "Agent 的建議", status: "待查 · 先不要承諾",
    reasoning: {
      accept: "目錄看起來可行，但附件的條件不一樣。直接答應，可能把每色 100 個當成工廠已同意。",
      review: "先核對是對的。保留兩份文件及版本，不能只看數字，也不能只因 v2 比較新就當它適用這筆訂單。",
      reject: "還不必拒單。附件寫每色 300，但目錄容許混色；先查清哪一條適用，才不會錯過可做的單。"
    },
    draftTitle: "交業務覆核的查證問題",
    draft: "這個摺疊水碗，三色各 100 個能合併成一筆 300 個試單嗎？目前適用的是混色合計，還是每色分開計算？請提供適用版本及生效日。",
    followTitle: "03 · 試看工廠怎麼回",
    total: "書面確認：混色合計 300 個", color: "書面確認：每色至少 150 個",
    human: "留給人覆核",
    answers: {
      total: ["起訂量符合，還不能接單", "三色各 100 個，共 300 個，符合這份書面條件。業務還要確認價格、產能和交期，經負責人核准才能承諾。"],
      color: ["起訂量不符，請業務改提案", "每色需要至少 150 個，現有三色各 100 個，最低得改成 450 個。交業務和買家討論調整顏色或數量，不自動改單。"]
    },
    reset: "重做一次", principlesTitle: "把這次試玩變成團隊的五個工作規則",
    principles: [
      ["重設工作", "把比對文件交給 Agent，把對外承諾留給業務。"],
      ["固定查核", "每筆詢價都檢查品項、顏色、數量和適用版本。"],
      ["備好資料", "把詢價、目錄、報價附件和適用日期放在同一份交接單。"],
      ["委派與驗收", "讓另一位同事只看交接單就能說出衝突、下一個要問的問題，以及誰要接手。"],
      ["治理與最小權限", "Agent 只讀指定資料、只擬問題；業務核對後才對外發訊，負責人核准後才承諾。"]
    ],
    radar: "回 TradeRadar 日本水碗試算其他供貨條件 →",
    modeDark: "深色", modePaper: "暖紙",
    handoff: {
      stamp: "示範／合成資料 · 未送出 · 未核准",
      kicker: "COMMERCIAL DECISION HANDOFF · 下一班業務交接單",
      headingTotal: "摺疊寵物水碗｜混色合計 300 件（僅數量達標）",
      headingColor: "摺疊寵物水碗｜每色最低 150 件（待與買方重議方案）",
      statusLabel: "本案狀態",
      statusHold: "暫緩 · 不可對外承諾",
      nextOwnerLabel: "下一位負責人",
      ownerTotal: "經辦業務補齊報價／產能／交期 → 負責人核准",
      ownerColor: "經辦業務先問買方（方案 A／B／C）→ 負責人核准",
      layersTitle: "三層原始紀錄（原單不變）",
      layer1Title: "① 原始詢單",
      layer1Body: "摺疊寵物水碗，三色各 100 件（合計 300 件）。原單維持 300 件，系統不得自動改單。",
      layer2Title: "② 兩份衝突文件",
      layer2Body: "商品目錄 v1（混色合計 300 件）與報價附件 v2（每色至少 300 件，三色需 900 件）條款衝突；不可僅因 v2 較新即視為適用。",
      layer3Title: "③ 供應商書面回覆（目前分支）",
      layer3Total: "書面確認允許混色合計 300 件。三色各 100 件僅數量達標，未涵蓋單價、產能、交期與顏色限制。",
      layer3Color: "書面確認每色最低 150 件。原單三色各 100 件全數不足；維持三色至少需 450 件，不可自動變更買方訂單。",
      aiLabel: "AI 查證建議",
      aiTotal: "維持暫緩；請業務逐項索取正式單價、可排產能、交期、生效版本及現貨色／客製色限制。",
      aiColor: "維持原單 300 件不變；由業務先向買方確認能否增量或減色，若評估我方備庫存則須轉交負責人審核。",
      managerLabel: "主管決策與核准界線",
      managerTotal: "僅數量過關不足以放行；須待價格、產能、交期與適用版本書面齊全後，由負責人決定是否核准對外承諾。",
      managerColor: "業務不得自行改單、不得承諾買方未同意的數量或顏色，亦不得自行批准承擔 150 件剩餘庫存。",
      optionsTitle: "三個待議方案（須先詢問買方或呈負責人核准）",
      options: [
        {
          code: "方案 A",
          title: "三色各 150 件 · 買方收 450 件",
          summary: "保留原訂三色，每色提高至 150 件，總量由 300 件增為 450 件。",
          gate: "前置條件：須先問買方能否接受增量 150 件；確認前不可改單。",
          costNote: "450 件對應單價、產能與交期：待核。",
        },
        {
          code: "方案 B",
          title: "兩色各 150 件 · 買方收 300 件",
          summary: "維持原訂總量 300 件不變，改為集中下單兩個顏色、每色 150 件。",
          gate: "前置條件：須先問買方能否接受減為兩色；確認前不可改單。",
          costNote: "兩色 300 件對應單價、產能與交期：待核。",
        },
        {
          code: "方案 C",
          title: "生產 450 件 · 買方收原訂 300 件，我方承擔剩餘 150 件庫存",
          summary: "依每色 150 件投產 450 件，交給買方原訂三色各 100 件（300 件），其餘三色各 50 件（合計 150 件）由我方留存。",
          gate: "高風險提示：不得自行批准、不得自動改單，亦不得假設剩餘 150 件可轉售。",
          isInventory: true,
          risks: [
            ["剩餘庫存", "150 件（三色各 50 件）須自行安排倉儲與盤點；倉儲費用：待核。"],
            ["客製標誌", "若碗身或包裝印有買方客製標誌，剩餘 150 件無法直接轉售他客；標誌規格：待核。"],
            ["轉售限制", "不可假設能轉售其他客戶；品牌授權、區域排他與通路限制：待核。"],
            ["資金占用", "須先行墊付 150 件貨款並承擔庫存週轉期；單位成本與占用金額：待核。"],
            ["核准責任", "超出一般業務權限，須補齊成本與轉售條件後，由負責人書面核准。"],
          ],
        },
      ],
      missingTitle: "尚缺依據與解除暫緩條件",
      missingTotal: [
        "正式單價、幣別與有效期限（待核）",
        "工廠可排產能與大貨交期（待核）",
        "適用文件版本與生效日（待核）",
        "是否限現貨色或含客製色條件（待核）",
        "解除暫緩條件：上述四項書面齊全，且經負責人書面核准",
      ],
      missingColor: [
        "買方對方案 A（增量至 450）或方案 B（減為兩色 300）之書面意向（待核）",
        "各方案對應之正式單價、產能與交期（待核）",
        "若評估方案 C：單位成本、倉儲費、客製標誌與轉售限制（全數待核）",
        "適用文件版本與生效日（待核）",
        "解除暫緩條件：買方確認方案＋工廠確認報價產能交期＋負責人書面核准",
      ],
      auditSummary: "逐色驗算檢核（總量達標不等於每色達標）",
      auditTextHeading: "目前逐色驗算結果（測試假設與原詢單分列）",
      auditBaseLabel: "原始詢單基準",
      auditBaseValue: "100 / 100 / 100（合計 300 件，維持原單不變）",
      auditActiveLabel: "目前驗算對象",
      auditScopeOriginal: "原詢單基準，非待議方案",
      auditScopeTest: "不均分測試假設，原詢單仍維持 300 件，非待議方案",
      auditVerdictLabel: "驗算判定",
      auditPresetOriginal: "原詢單：100 / 100 / 100（總量 300）",
      auditPresetSkewed: "測試不均分：100 / 150 / 200（總量 450）",
      auditTotalPass: "總量達標",
      auditTotalFail: "總量不足",
      auditColorPass: "每色皆達標",
      auditColorFail: "逐色不達標",
      auditColorPrefix: "第",
      auditColorUnit: "色",
      auditPieceUnit: "件",
      auditRequired: "每色門檻",
      auditShortfall: "尚缺",
      auditMixNote: "本分支允許混色合計 300 件（無單色底量限制），三色合計 300 件僅代表總量過關。",
      auditSkewWarning: "雖然總量達 450 件，但逐色驗算顯示部分顏色仍低於每色最低 150 件，不可放行。",
      compareSummaryTotal: "按需比較：若工廠改回「每色最低 150 件」會有哪三個方案？",
      compareSummaryColor: "按需比較：對照另一分支「混色合計 300 件」",
      compareBodyTotal: "若書面確認為每色最低 150 件，原單三色各 100 件不符條件，不可自動改單；須改由業務與買方討論方案 A（三色各 150＝450 件）、方案 B（兩色各 150＝300 件），或由負責人評估方案 C（投產 450、我方承擔 150 件庫存與轉售風險）。",
      compareBodyColor: "若書面確認允許混色合計 300 件，三色各 100 件在「數量」上達標，但仍處於暫緩狀態，業務須補齊價格、產能、交期與適用版本後，由負責人核准才可承諾。",
      limits: "資料來源與侷限：本交接單為合成案例演練，僅呈現文件比對與核准邊界；總起訂量、可否混色與假設買方上限皆不能替代每色最低量。未經真人實測，不宣稱節省工時。",
      copyBtn: "複製交接單",
      printBtn: "列印／存成 A4 PDF",
      copied: "已複製交接單（示範內容，未送出、未核准）。",
      copyFallback: "無法自動複製，請手動選取下方交接文字。",
      signoff: "核准紀錄（未簽核）：經辦業務 ____________　／　負責人核准 ____________　／　日期 ____________",
    },
  },
  en: {
    skip: "Skip to content", back: "Back to AI Lab", kicker: "AI Lab · 2027 special chapter",
    title: "How should a business hand work to an agent?",
    lead: "Try one order first. A buyer wants 300 collapsible pet bowls: 100 in each of three colours. You have two documents, and they give different minimums.",
    demo: "Demo · Synthetic data · Outcomes unverified. No live model, emails or orders.",
    evidenceStep: "01 · Read the evidence", caseTitle: "One product, two minimum order rules",
    docA: "A · Product catalogue v1", ruleA: "300 total, mixed colours", calcA: "100 + 100 + 100 = 300. Under this rule, the order clears this check.",
    docB: "B · Quote attachment v2", ruleB: "At least 300 per colour", calcB: "3 × 300 = 900. Under this rule, each colour falls short.",
    question: "02 · Your call: What would you tell the buyer?",
    accept: "Say yes now", review: "Hold and verify", reject: "Decline the order",
    decisionStep: "Agent recommendation", status: "Pending verification · Don’t commit",
    reasoning: {
      accept: "The catalogue looks promising, but the attachment gives another rule. Saying yes treats 100 per colour as an arrangement the factory has already accepted.",
      review: "Right call. Keep both documents and their version numbers. The newer attachment does not automatically apply to this order.",
      reject: "It is too early to decline. The attachment says 300 per colour, but the catalogue allows mixed colours. Verify which rule applies before turning the buyer away."
    },
    draftTitle: "Verification question for sales to review",
    draft: "Can we combine 100 units of each of three colours into a trial order of 300 for this bowl? Does the current minimum apply across all colours or to each colour separately? Please confirm the applicable version and effective date.",
    followTitle: "03 · Try two possible factory replies",
    total: "Written confirmation: 300 mixed", color: "Written confirmation: 150 per colour",
    human: "For a person to review",
    answers: {
      total: ["Minimum met. The order is not approved.", "100 in each of three colours makes 300 and meets the written minimum. Sales still checks price, capacity, and delivery before a decision-maker authorizes a commitment."],
      color: ["Minimum not met. Ask sales to revise the proposal.", "The factory requires 150 in each colour. With three colours, the minimum is 450, not 300. Sales can discuss fewer colours or a different quantity with the buyer. The agent does not change the order."]
    },
    reset: "Try again", principlesTitle: "Turn this exercise into five team rules",
    principles: [
      ["Redesign the task", "Give the agent document comparison, not authority to make commitments."],
      ["Make the check routine", "Check the item, colours, quantities, and applicable version on each enquiry."],
      ["Prepare the evidence", "Keep the enquiry, catalogue, quote attachment, and effective dates in one handoff."],
      ["Delegate and verify", "A colleague should be able to name the conflict, the next question, and who takes over from the handoff alone."],
      ["Limit access and authority", "Let the agent read approved documents and draft questions only. Sales reviews before sending; a decision-maker approves commitments."]
    ],
    radar: "Try other Japan bowl supply terms in TradeRadar →",
    modeDark: "Dark", modePaper: "Paper",
    handoff: {
      stamp: "DEMO · SYNTHETIC DATA · NOT SENT · UNAPPROVED",
      kicker: "COMMERCIAL DECISION HANDOFF · NEXT-SHIFT SALES BRIEF",
      headingTotal: "Collapsible Pet Bowl · 300 Mixed Total (Quantity Met Only)",
      headingColor: "Collapsible Pet Bowl · 150 Per Colour Minimum (Revision Required)",
      statusLabel: "Case status",
      statusHold: "On hold · Do not commit",
      nextOwnerLabel: "Next owner",
      ownerTotal: "Sales confirms price, capacity & delivery → Decision-maker approval",
      ownerColor: "Sales checks buyer options (A / B / C) → Decision-maker approval",
      layersTitle: "Three-layer evidence record (original enquiry preserved)",
      layer1Title: "1. Original enquiry",
      layer1Body: "Collapsible pet bowl, 100 units in each of three colours (300 total). Original enquiry remains 300 units; never auto-modified.",
      layer2Title: "2. Conflicting documents",
      layer2Body: "Product catalogue v1 (300 total mixed colours) conflicts with quote attachment v2 (300 per colour, 900 total). Newer version does not automatically govern.",
      layer3Title: "3. Written supplier reply (active branch)",
      layer3Total: "Written confirmation allows 300 total mixed colours. Quantity clears this check only; price, capacity, delivery, and colour restrictions remain unverified.",
      layer3Color: "Written confirmation requires 150 units per colour. All three requested colours (100 each) fall short; three colours require at least 450 units. Original order stays 300.",
      aiLabel: "AI verification guidance",
      aiTotal: "Keep on hold; collect written unit price, capacity slot, lead time, effective version, and stock vs. custom colour scope.",
      aiColor: "Keep the original 300-unit order intact; sales must ask the buyer before increasing quantity or reducing colours, and escalate any inventory carry to a decision-maker.",
      managerLabel: "Decision-maker gate",
      managerTotal: "Clearing MOQ alone does not authorize a quote or shipment promise. A decision-maker reviews complete written terms before approval.",
      managerColor: "Sales cannot alter the enquiry automatically, promise unconfirmed terms, or self-approve carrying 150 leftover units in inventory.",
      optionsTitle: "Three negotiable options (verify with buyer or decision-maker first)",
      options: [
        {
          code: "Option A",
          title: "150 per colour × 3 colours · Buyer takes 450 units",
          summary: "Keep all three colours and lift each colour to 150 units (450 total).",
          gate: "Prerequisite: Ask the buyer first whether a 150-unit increase is acceptable. Do not alter the order automatically.",
          costNote: "Unit price, capacity, and lead time for 450 units: To verify.",
        },
        {
          code: "Option B",
          title: "150 per colour × 2 colours · Buyer takes 300 units",
          summary: "Keep the total at 300 units by consolidating into two colours at 150 units each.",
          gate: "Prerequisite: Ask the buyer first whether reducing to two colours is acceptable. Do not alter the order automatically.",
          costNote: "Unit price, capacity, and lead time for two-colour 300 units: To verify.",
        },
        {
          code: "Option C",
          title: "Produce 450 units · Buyer takes original 300, we carry 150 in stock",
          summary: "Manufacture 150 per colour (450 total), ship the buyer's requested 300 units (100 × 3), and retain the remaining 150 units (50 × 3) on our books.",
          gate: "High-risk boundary: Cannot self-approve, cannot auto-modify the order, and cannot assume the 150 units can be resold.",
          isInventory: true,
          risks: [
            ["Remaining stock", "150 units (50 per colour) require warehousing and inventory tracking. Storage cost: To verify."],
            ["Custom branding", "If the bowl or packaging carries the buyer's custom logo, leftover units cannot be resold freely. Branding terms: To verify."],
            ["Resale limits", "Do not assume resale is permitted. Channel, brand, and exclusivity limits: To verify."],
            ["Working capital", "150 units tie up cash flow across production and holding time. Unit cost and capital tied up: To verify."],
            ["Approval authority", "Outside routine sales discretion; requires written decision-maker approval after costs and resale rules are verified."],
          ],
        },
      ],
      missingTitle: "Missing evidence & conditions to lift hold",
      missingTotal: [
        "Written unit price, currency, and quote validity (To verify)",
        "Available factory capacity and production lead time (To verify)",
        "Applicable document version and effective date (To verify)",
        "Stock colour vs. custom colour scope (To verify)",
        "Lift-hold condition: All four written items verified and approved by the decision-maker",
      ],
      missingColor: [
        "Buyer's written preference between Option A (450 units) or Option B (two colours, 300 units) (To verify)",
        "Written unit price, capacity, and lead time for the selected option (To verify)",
        "If considering Option C: unit cost, storage cost, custom logo rules, and resale limits (All to verify)",
        "Applicable document version and effective date (To verify)",
        "Lift-hold condition: Buyer confirms option + supplier confirms price/capacity/lead time + decision-maker approves in writing",
      ],
      auditSummary: "Per-colour verification check (total volume does not guarantee every colour clears minimum)",
      auditTextHeading: "Active per-colour verification (test assumption kept separate from original enquiry)",
      auditBaseLabel: "Original enquiry baseline",
      auditBaseValue: "100 / 100 / 100 (300 total — original request unchanged)",
      auditActiveLabel: "Active audit input",
      auditScopeOriginal: "Original enquiry baseline, not a negotiable option",
      auditScopeTest: "Uneven-split test assumption only — original enquiry stays 300; not a negotiable option",
      auditVerdictLabel: "Audit verdict",
      auditPresetOriginal: "Original enquiry: 100 / 100 / 100 (total 300)",
      auditPresetSkewed: "Uneven split test: 100 / 150 / 200 (total 450)",
      auditTotalPass: "Total volume met",
      auditTotalFail: "Total volume short",
      auditColorPass: "Every colour clears minimum",
      auditColorFail: "Per-colour minimum failed",
      auditColorPrefix: "Colour ",
      auditColorUnit: "",
      auditPieceUnit: " units",
      auditRequired: "min",
      auditShortfall: "short by",
      auditMixNote: "Under this branch, 300 total mixed colours is accepted without a separate per-colour minimum; quantity clears on paper only.",
      auditSkewWarning: "Even though total volume reaches 450 units, checking colour-by-colour shows a colour still falls below 150 units — hold must remain.",
      compareSummaryTotal: "Compare on demand: What if the factory replies 150 per colour?",
      compareSummaryColor: "Compare on demand: Alternate branch (300 mixed total)",
      compareBodyTotal: "If written confirmation sets a 150 per-colour minimum, the original 100 × 3 order fails and cannot be auto-modified. Sales must review Option A (150 × 3 = 450), Option B (150 × 2 = 300), or escalate Option C (produce 450, carry 150 stock with resale and capital risks) to a decision-maker.",
      compareBodyColor: "If written confirmation allows 300 mixed total, quantity clears this check only. The order remains on hold until price, capacity, lead time, and effective version are confirmed and approved by a decision-maker.",
      limits: "Sources & limits: Synthetic demonstration only. Total MOQ, mixed-colour eligibility, and assumed buyer limits cannot replace per-colour minimums. No time savings are claimed without real user testing.",
      copyBtn: "Copy handoff",
      printBtn: "Print / Save A4 PDF",
      copied: "Handoff copied (demo record — not sent, not approved).",
      copyFallback: "Copy blocked by browser; select the text below manually.",
      signoff: "Approval record (unsigned): Sales ____________  /  Decision-maker ____________  /  Date ____________",
    },
  },
};

const initialParams = new URL(location.href).searchParams;
const initialScenario = resolveHandoffScenario(initialParams.get("handoff"));

const state = {
  lang: initialParams.get("lang") === "en" ? "en" : "zh",
  choice: initialScenario ? "review" : null,
  answer: initialScenario ? initialScenario.answer : null,
  auditPreset: "original",
  auditOpen: false,
  theme: "paper",
};
try {
  if (localStorage.getItem("ailab.reading.theme") === "dark") state.theme = "dark";
} catch {
  // Storage can be disabled; the exercise still works.
}

const byId = (id) => document.getElementById(id);
const setText = (id, value) => { byId(id).textContent = value; };
const langButtons = [...document.querySelectorAll("[data-lang]")];
const choiceButtons = [...document.querySelectorAll("[data-choice]")];
const answerButtons = [...document.querySelectorAll("[data-answer]")];

function activeHandoffId() {
  if (state.answer === "total") return "bowl-mix300";
  if (state.answer === "color") return "bowl-color150";
  return null;
}

function syncUrl() {
  const url = new URL(location.href);
  url.searchParams.set("lang", state.lang);
  const hid = activeHandoffId();
  if (hid) url.searchParams.set("handoff", hid);
  else url.searchParams.delete("handoff");
  history.replaceState(null, "", url);
}

function updateRadarHref() {
  const hid = activeHandoffId();
  const base = "/prototype/trade-radar/?lang=" + state.lang + "&product=jp";
  byId("radar").href = hid ? base + "&handoff=" + hid : base;
}

function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function computeActiveAudit(copy) {
  const h = copy.handoff;
  const isColor = state.answer === "color";
  const isSkewed = state.auditPreset === "skewed";
  const quantities = isSkewed ? [100, 150, 200] : [100, 100, 100];
  const presetLabel = isSkewed ? h.auditPresetSkewed : h.auditPresetOriginal;
  const scopeNote = isSkewed ? h.auditScopeTest : h.auditScopeOriginal;
  const res = evaluateColorQuantities({
    totalMoq: 300,
    perColourMoq: isColor ? 150 : null,
    mixed: true,
    colourQuantities: quantities,
  });
  return { isColor, isSkewed, quantities, presetLabel, scopeNote, res };
}

function formatColourAuditStatus(c, h) {
  if (c.met === null) return h.auditTotalPass;
  if (c.met) return "✓ ≥ " + c.required;
  return "✕ " + h.auditRequired + " " + c.required + "（" + h.auditShortfall + " " + c.shortfall + "）";
}

function buildHandoffPlainText(copy) {
  const h = copy.handoff;
  const isColor = state.answer === "color";
  const audit = computeActiveAudit(copy);
  const res = audit.res;
  const colon = state.lang === "zh" ? "：" : ": ";
  const lines = [
    "[" + h.stamp + "]",
    isColor ? h.headingColor : h.headingTotal,
    "",
    h.statusLabel + colon + h.statusHold,
    h.nextOwnerLabel + colon + (isColor ? h.ownerColor : h.ownerTotal),
    "",
    h.layersTitle,
    "- " + h.layer1Title + colon + h.layer1Body,
    "- " + h.layer2Title + colon + h.layer2Body,
    "- " + h.layer3Title + colon + (isColor ? h.layer3Color : h.layer3Total),
    "",
    h.aiLabel + colon + (isColor ? h.aiColor : h.aiTotal),
    h.managerLabel + colon + (isColor ? h.managerColor : h.managerTotal),
    "",
    h.auditTextHeading,
    "- " + h.auditBaseLabel + colon + h.auditBaseValue,
    "- " + h.auditActiveLabel + colon + audit.presetLabel + "（" + audit.scopeNote + "）",
    "- " + h.auditVerdictLabel + colon +
      (res.totalMoqMet ? h.auditTotalPass : h.auditTotalFail) + " (" + res.total + ") / " +
      (res.allColoursMet === false ? h.auditColorFail : h.auditColorPass),
  ];
  for (const c of res.perColourResults) {
    const name = h.auditColorPrefix + c.colourNumber + h.auditColorUnit;
    lines.push("  - " + name + colon + c.qty + h.auditPieceUnit + " — " + formatColourAuditStatus(c, h));
  }
  if (!isColor) {
    lines.push("  * " + h.auditMixNote);
  } else if (res.total >= 450 && res.allColoursMet === false) {
    lines.push("  * " + h.auditSkewWarning);
  }
  if (isColor) {
    lines.push("", h.optionsTitle);
    for (const opt of h.options) {
      lines.push("* " + opt.code + " — " + opt.title);
      lines.push("  " + opt.summary);
      lines.push("  " + opt.gate);
      if (opt.costNote) lines.push("  " + opt.costNote);
      if (opt.risks) {
        for (const [k, v] of opt.risks) lines.push("  - " + k + colon + v);
      }
    }
  }
  lines.push("", h.missingTitle);
  for (const item of (isColor ? h.missingColor : h.missingTotal)) lines.push("- " + item);
  lines.push("", h.limits, h.signoff);
  return lines.join("\n");
}

function renderAuditResult(container, copy) {
  const h = copy.handoff;
  const audit = computeActiveAudit(copy);
  const { isColor, presetLabel, scopeNote, res } = audit;
  const colon = state.lang === "zh" ? "：" : ": ";

  container.replaceChildren();
  const activeLine = makeEl("p", "handoff-audit-active");
  activeLine.append(
    makeEl("strong", "", h.auditActiveLabel + colon),
    presetLabel + " — " + scopeNote
  );
  container.append(activeLine);

  const badges = makeEl("div", "handoff-audit-badges");
  badges.append(
    makeEl("span", "handoff-pill " + (res.totalMoqMet ? "is-ok" : "is-warn"), (res.totalMoqMet ? h.auditTotalPass : h.auditTotalFail) + " (" + res.total + ")"),
    makeEl(
      "span",
      "handoff-pill " + (res.allColoursMet === false ? "is-fail" : "is-ok"),
      res.allColoursMet === false ? h.auditColorFail : h.auditColorPass
    )
  );
  container.append(badges);

  const list = makeEl("ul", "handoff-colour-list");
  for (const c of res.perColourResults) {
    const li = makeEl("li", c.met === false ? "is-fail" : "is-ok");
    const name = h.auditColorPrefix + c.colourNumber + h.auditColorUnit;
    const qtyText = c.qty + h.auditPieceUnit;
    li.append(makeEl("strong", "", name), makeEl("span", "", qtyText), makeEl("em", "", formatColourAuditStatus(c, h)));
    list.append(li);
  }
  container.append(list);

  if (!isColor) {
    container.append(makeEl("p", "handoff-audit-note", h.auditMixNote));
  } else if (res.total >= 450 && res.allColoursMet === false) {
    container.append(makeEl("p", "handoff-audit-note is-warn", h.auditSkewWarning));
  }
}

function renderHandoffCard() {
  const card = byId("handoff-card");
  if (!state.answer) {
    card.replaceChildren();
    card.hidden = true;
    return;
  }
  card.hidden = false;
  const copy = COPY[state.lang];
  const h = copy.handoff;
  const isColor = state.answer === "color";
  card.replaceChildren();

  // Header band (deep navy + champagne gold)
  const head = makeEl("header", "handoff-head");
  const stamp = makeEl("p", "handoff-stamp", h.stamp);
  const kicker = makeEl("p", "handoff-kicker", h.kicker);
  const heading = makeEl("h4", "handoff-title", isColor ? h.headingColor : h.headingTotal);
  heading.id = "handoff-heading";
  head.append(stamp, kicker, heading);

  const metaStrip = makeEl("div", "handoff-meta");
  const statusBox = makeEl("div", "handoff-meta-item");
  statusBox.append(makeEl("span", "handoff-label", h.statusLabel), makeEl("strong", "handoff-status-hold", h.statusHold));
  const ownerBox = makeEl("div", "handoff-meta-item");
  ownerBox.append(makeEl("span", "handoff-label", h.nextOwnerLabel), makeEl("strong", "", isColor ? h.ownerColor : h.ownerTotal));
  metaStrip.append(statusBox, ownerBox);
  head.append(metaStrip);

  const body = makeEl("div", "handoff-body");

  // 3-layer record
  const layersWrap = makeEl("section", "handoff-section");
  layersWrap.append(makeEl("h5", "handoff-sub", h.layersTitle));
  const layersGrid = makeEl("div", "handoff-layers");
  for (const [title, text] of [
    [h.layer1Title, h.layer1Body],
    [h.layer2Title, h.layer2Body],
    [h.layer3Title, isColor ? h.layer3Color : h.layer3Total],
  ]) {
    const item = makeEl("div", "handoff-layer");
    item.append(makeEl("strong", "", title), makeEl("p", "", text));
    layersGrid.append(item);
  }
  layersWrap.append(layersGrid);
  body.append(layersWrap);

  // AI recommendation vs Manager decision
  const split = makeEl("div", "handoff-split");
  const aiBox = makeEl("div", "handoff-panel");
  aiBox.append(makeEl("h5", "handoff-sub", h.aiLabel), makeEl("p", "", isColor ? h.aiColor : h.aiTotal));
  const mgrBox = makeEl("div", "handoff-panel handoff-panel-mgr");
  mgrBox.append(makeEl("h5", "handoff-sub", h.managerLabel), makeEl("p", "", isColor ? h.managerColor : h.managerTotal));
  split.append(aiBox, mgrBox);
  body.append(split);

  // Branch B: 3 negotiable options (A, B, C with inventory risk block)
  if (isColor) {
    const optSec = makeEl("section", "handoff-section");
    optSec.append(makeEl("h5", "handoff-sub", h.optionsTitle));
    const optGrid = makeEl("div", "handoff-options");
    for (const opt of h.options) {
      const box = makeEl("div", "handoff-opt" + (opt.isInventory ? " handoff-opt-risk" : ""));
      box.append(
        makeEl("span", "handoff-opt-code", opt.code),
        makeEl("strong", "handoff-opt-title", opt.title),
        makeEl("p", "", opt.summary),
        makeEl("p", "handoff-opt-gate", opt.gate)
      );
      if (opt.costNote) box.append(makeEl("p", "handoff-opt-cost", opt.costNote));
      if (opt.risks) {
        const ul = makeEl("ul", "handoff-risk-list");
        for (const [rk, rv] of opt.risks) {
          const li = makeEl("li");
          li.append(makeEl("strong", "", rk + (state.lang === "zh" ? "：" : ": ")), rv);
          ul.append(li);
        }
        box.append(ul);
      }
      optGrid.append(box);
    }
    optSec.append(optGrid);
    body.append(optSec);
  }

  // Per-colour audit drawer (reuses shared evaluateColorQuantities)
  const auditDetails = makeEl("details", "handoff-audit");
  auditDetails.id = "handoff-audit";
  auditDetails.open = state.auditOpen;
  auditDetails.addEventListener("toggle", () => {
    state.auditOpen = auditDetails.open;
  });
  auditDetails.append(makeEl("summary", "", h.auditSummary));
  const auditBar = makeEl("div", "handoff-audit-controls");
  const btnOrig = makeEl("button", "handoff-chip", h.auditPresetOriginal);
  btnOrig.type = "button";
  btnOrig.dataset.auditPreset = "original";
  btnOrig.setAttribute("aria-pressed", String(state.auditPreset === "original"));
  const btnSkew = makeEl("button", "handoff-chip", h.auditPresetSkewed);
  btnSkew.type = "button";
  btnSkew.dataset.auditPreset = "skewed";
  btnSkew.setAttribute("aria-pressed", String(state.auditPreset === "skewed"));
  const auditOut = makeEl("div", "handoff-audit-out");
  auditOut.id = "handoff-audit-out";
  btnOrig.onclick = () => {
    state.auditPreset = "original";
    btnOrig.setAttribute("aria-pressed", "true");
    btnSkew.setAttribute("aria-pressed", "false");
    renderAuditResult(auditOut, copy);
  };
  btnSkew.onclick = () => {
    state.auditPreset = "skewed";
    btnOrig.setAttribute("aria-pressed", "false");
    btnSkew.setAttribute("aria-pressed", "true");
    renderAuditResult(auditOut, copy);
  };
  auditBar.append(btnOrig, btnSkew);
  auditDetails.append(auditBar, auditOut);
  renderAuditResult(auditOut, copy);
  body.append(auditDetails);

  // Missing items & lift-hold checklist
  const missSec = makeEl("section", "handoff-section");
  missSec.append(makeEl("h5", "handoff-sub", h.missingTitle));
  const missUl = makeEl("ul", "handoff-missing");
  for (const m of (isColor ? h.missingColor : h.missingTotal)) {
    missUl.append(makeEl("li", "", m));
  }
  missSec.append(missUl);
  body.append(missSec);

  // On-demand comparison with alternate branch
  const compare = makeEl("details", "handoff-compare");
  compare.append(
    makeEl("summary", "", isColor ? h.compareSummaryColor : h.compareSummaryTotal),
    makeEl("p", "", isColor ? h.compareBodyColor : h.compareBodyTotal)
  );
  body.append(compare);

  // Action bar: Copy handoff + Print / Save A4 PDF
  const actions = makeEl("div", "handoff-actions");
  const copyBtn = makeEl("button", "handoff-btn handoff-btn-primary", h.copyBtn);
  copyBtn.type = "button";
  copyBtn.id = "handoff-copy";
  const printBtn = makeEl("button", "handoff-btn", h.printBtn);
  printBtn.type = "button";
  printBtn.id = "handoff-print";
  const copyStatus = makeEl("span", "handoff-copy-status");
  copyStatus.setAttribute("role", "status");
  copyBtn.onclick = async () => {
    const plain = buildHandoffPlainText(copy);
    try {
      await navigator.clipboard.writeText(plain);
      copyStatus.textContent = h.copied;
    } catch {
      copyStatus.textContent = h.copyFallback;
      let fallback = card.querySelector(".handoff-fallback");
      if (!fallback) {
        fallback = makeEl("textarea", "handoff-fallback");
        fallback.readOnly = true;
        fallback.rows = 8;
        body.append(fallback);
      }
      fallback.value = plain;
      fallback.focus();
      fallback.select();
    }
  };
  printBtn.onclick = () => window.print();
  actions.append(copyBtn, printBtn, copyStatus);
  body.append(actions);

  const foot = makeEl("footer", "handoff-foot");
  foot.append(makeEl("p", "", h.limits), makeEl("p", "handoff-signoff", h.signoff));
  body.append(foot);

  card.append(head, body);
}

function renderAnswers() {
  const copy = COPY[state.lang];
  byId("feedback").hidden = state.choice === null;
  byId("followup").hidden = state.choice === null;
  byId("reply").hidden = state.answer === null;
  choiceButtons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.choice === state.choice)));
  answerButtons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.answer === state.answer)));
  setText("feedback-text", state.choice ? copy.reasoning[state.choice] : "");
  const reply = state.answer ? copy.answers[state.answer] : ["", ""];
  setText("reply-title", reply[0]);
  setText("reply-body", reply[1]);
  updateRadarHref();
  renderHandoffCard();
}

function renderTheme() {
  const dark = state.theme === "dark";
  document.documentElement.dataset.theme = state.theme;
  byId("mode").setAttribute("aria-pressed", String(dark));
  const copy = COPY[state.lang];
  setText("mode", dark ? copy.modePaper : copy.modeDark);
  byId("mode").setAttribute("aria-label", state.lang === "en" ? "Dark theme" : "深色閱讀模式");
}

function renderLanguage() {
  const copy = COPY[state.lang];
  document.documentElement.lang = state.lang === "en" ? "en" : "zh-Hant";
  document.title = copy.title + " | AI Lab";
  for (const el of document.querySelectorAll("[data-copy]")) {
    if (Object.hasOwn(copy, el.dataset.copy)) el.textContent = copy[el.dataset.copy];
  }
  langButtons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
  byId("languages").setAttribute("aria-label", state.lang === "en" ? "Language" : "語言");
  byId("lab-return").href = "../?lang=" + state.lang + "#agent-enterprise-entry";
  byId("principles-list").replaceChildren(...copy.principles.map(([label, body]) => {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = label + (state.lang === "zh" ? "：" : ": ");
    li.append(strong, body);
    return li;
  }));
  renderTheme();
  renderAnswers();
}

langButtons.forEach(button => button.addEventListener("click", () => {
  state.lang = button.dataset.lang;
  syncUrl();
  renderLanguage();
}));
choiceButtons.forEach(button => button.addEventListener("click", () => {
  state.choice = button.dataset.choice;
  state.answer = null;
  state.auditPreset = "original";
  state.auditOpen = false;
  syncUrl();
  renderAnswers();
}));
answerButtons.forEach(button => button.addEventListener("click", () => {
  if (!state.choice) return;
  state.answer = button.dataset.answer;
  state.auditPreset = "original";
  state.auditOpen = false;
  syncUrl();
  renderAnswers();
}));
byId("reset").addEventListener("click", () => {
  state.choice = null;
  state.answer = null;
  state.auditPreset = "original";
  state.auditOpen = false;
  syncUrl();
  renderAnswers();
  choiceButtons[0].focus();
});
let auditWasOpenBeforePrint = false;
window.addEventListener("beforeprint", () => {
  const audit = byId("handoff-audit");
  if (!audit) return;
  auditWasOpenBeforePrint = audit.open;
  audit.open = true;
});
window.addEventListener("afterprint", () => {
  const audit = byId("handoff-audit");
  if (!audit) return;
  audit.open = auditWasOpenBeforePrint;
});
byId("mode").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "paper" : "dark";
  try { localStorage.setItem("ailab.reading.theme", state.theme); } catch {}
  renderTheme();
});

renderLanguage();
byId("choices").hidden = false;
