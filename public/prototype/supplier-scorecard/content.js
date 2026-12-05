// Synthetic example data and paired public copy for the supplier scorecard.
const supplierExamples = [
  {
    id: "A",
    type: { zh: "大廠", en: "Large manufacturer" },
    data: {
      quality: { score: 4, level: "verified", note: { zh: "有可查的品質紀錄。", en: "Quality records are available for review." } },
      delivery: { score: 5, level: "verified", note: { zh: "交期紀錄完整。", en: "Delivery records are complete." } },
      cost: { score: 3, level: "verified", note: { zh: "出口前費用明細可查；最小訂量較高。", en: "The pre-export cost breakdown is available; minimum order quantity is high." } },
      compliance: { score: 4, level: "verified", note: { zh: "認證資料可查。", en: "Certification records are available." } },
      finance: { score: 4, level: "verified", note: { zh: "付款條件已提供。", en: "Payment terms have been provided." } },
      cooperation: { score: 3, level: "verified", note: { zh: "溝通與配合紀錄可查。", en: "Cooperation records are available." } },
    },
    gates: {
      certification: { status: "pass", note: { zh: "認證路徑已查證。", en: "Certification path has been checked." } },
      capacity: { status: "pass", note: { zh: "最低可交付量已確認。", en: "Minimum deliverable capacity has been confirmed." } },
      traceability: { status: "pass", note: { zh: "資料來源可查。", en: "Source records can be traced." } },
    },
    flags: ["highMoq"],
    brand: {
      differentiation: { score: 4, level: "verified", note: { zh: "範例功能差異有可查的測試紀錄。", en: "Sample functional differences have test records." } },
      track: { score: 4, level: "verified", note: { zh: "長期品質與支援紀錄可查。", en: "Long-term quality and support records are available." } },
      vision: { score: 3, level: "claimed", note: { zh: "開創能力由供應商自述。", en: "Pioneering capability is supplier-reported." } },
    },
  },
  {
    id: "B",
    type: { zh: "中型專業廠", en: "Mid-sized specialist" },
    data: {
      quality: { score: 5, level: "verified", note: { zh: "品質紀錄完整。", en: "Quality records are complete." } },
      delivery: { score: 3, level: "claimed", note: { zh: "交期由供應商自述；產能偏緊。", en: "Delivery timing is supplier-reported; capacity is tight." } },
      cost: { score: 2, level: "verified", note: { zh: "出口前費用明細可查，價格中上。", en: "The pre-export cost breakdown is available; pricing is above average in this example." } },
      compliance: { score: 5, level: "verified", note: { zh: "認證資料可查。", en: "Certification records are available." } },
      finance: { score: 3, level: "verified", note: { zh: "付款條件已提供。", en: "Payment terms have been provided." } },
      cooperation: { score: 4, level: "verified", note: { zh: "溝通紀錄可查。", en: "Communication records are available." } },
    },
    gates: {
      certification: { status: "pass", note: { zh: "認證路徑已查證。", en: "Certification path has been checked." } },
      capacity: { status: "pass", note: { zh: "可達最低交付量，但產能偏緊。", en: "Minimum volume can be delivered, though capacity is tight." } },
      traceability: { status: "pass", note: { zh: "資料來源可查。", en: "Source records can be traced." } },
    },
    flags: ["capacityTight"],
    brand: {
      differentiation: { score: 4, level: "claimed", note: { zh: "特色差異僅供應商自述。", en: "Differentiation is supplier-reported only." } },
      track: { score: 4, level: "verified", note: { zh: "長期支援紀錄可查。", en: "Long-term support records are available." } },
      vision: { score: 3, level: "claimed", note: { zh: "開創能力由供應商自述。", en: "Pioneering capability is supplier-reported." } },
    },
  },
  {
    id: "C",
    type: { zh: "新廠", en: "New manufacturer" },
    data: {
      quality: { score: 4, level: "claimed", note: { zh: "品質由供應商自述，待打樣。", en: "Quality is supplier-reported and needs a sample check." } },
      delivery: { score: null, level: "unknown", note: { zh: "尚無可核實的交期實績證據。", en: "No independently checkable delivery history is available yet." } },
      cost: { score: 5, level: "verified", note: { zh: "本次示範報價最低，出口前費用明細可查。", en: "The sample quote is lowest; the pre-export cost breakdown is available." } },
      compliance: { score: null, level: "unknown", note: { zh: "認證仍在辦理，尚無正式證據。", en: "Certification is in progress; no formal evidence is available yet." } },
      finance: { score: 4, level: "claimed", note: { zh: "付款條件由供應商自述。", en: "Payment terms are supplier-reported." } },
      cooperation: { score: 4, level: "claimed", note: { zh: "配合度由供應商自述。", en: "Cooperation is supplier-reported." } },
    },
    gates: {
      certification: { status: "path", note: { zh: "認證辦理中，下單前要查證。", en: "Certification is in progress and needs verification before an order." } },
      capacity: { status: "pass", note: { zh: "最低可交付量已確認。", en: "Minimum deliverable capacity has been confirmed." } },
      traceability: { status: "pass", note: { zh: "現有資料來源可查。", en: "Available source records can be traced." } },
    },
    flags: ["dataGaps", "singleSource"],
    brand: {
      differentiation: { score: 4, level: "claimed", note: { zh: "特色差異僅供應商自述。", en: "Differentiation is supplier-reported only." } },
      track: { score: null, level: "unknown", note: { zh: "尚無長期品質與支援證據。", en: "No long-term quality and support evidence is available yet." } },
      vision: { score: 4, level: "claimed", note: { zh: "開創能力由供應商自述。", en: "Pioneering capability is supplier-reported." } },
    },
  },
];

// Fictional reference IDs make each displayed claim traceable without implying a real audit.
const evidenceLabels = {
  quality: { zh: "品質紀錄", en: "quality record" },
  delivery: { zh: "交期紀錄", en: "delivery record" },
  cost: { zh: "出口前費用明細", en: "pre-export cost record" },
  compliance: { zh: "認證資料", en: "certification record" },
  finance: { zh: "付款條件紀錄", en: "payment-term record" },
  cooperation: { zh: "溝通紀錄", en: "communication record" },
};
const evidenceCodes = { quality: "QUA", delivery: "DEL", cost: "CST", compliance: "CER", finance: "FIN", cooperation: "COO" };
const brandCodes = { differentiation: "DIF", track: "TRK", vision: "VIS" };
const brandLabels = { differentiation: { zh: "功能特色差異", en: "functional differentiation" }, track: { zh: "長期品質支援", en: "long-term quality and support" }, vision: { zh: "開創能力", en: "pioneering capability" } };
// These are synthetic record shapes, not documents from actual suppliers.
const recordFields = {
  quality: { zh: "批次代號、抽檢項目、異常處置、品保複核", en: "lot code, inspection item, exception action and QA review" },
  delivery: { zh: "承諾交日、實交日、最低可交付量", en: "promised date, actual date and minimum deliverable volume" },
  cost: { zh: "原料、加工、包裝與出口前費用明細", en: "materials, processing, packing and pre-export cost lines" },
  compliance: { zh: "認證類別、文件編號、發證單位與效期", en: "certificate type, document ID, issuing body and expiry" },
  finance: { zh: "付款條件草案、帳期與簽核紀錄", en: "draft payment terms, payment period and sign-off" },
  cooperation: { zh: "需求回覆、修改版次、回覆人與日期", en: "request response, revision, respondent and date" },
  differentiation: { zh: "同規格產品對照、功能測試與差異結論", en: "same-spec comparison, function test and difference finding" },
  track: { zh: "跨批次品質、客訴結案與持續支援紀錄", en: "cross-lot quality, complaint closure and continuing support" },
  vision: { zh: "產品路線圖、版本節點與研發驗證", en: "product roadmap, release milestones and development checks" },
  certification: { zh: "申請進度、核准文件與效期查核", en: "application progress, approval document and expiry check" },
  capacity: { zh: "最低可交付量、排程與緩衝", en: "minimum deliverable volume, schedule and buffer" },
  traceability: { zh: "批次追溯碼、來源文件與交接紀錄", en: "lot trace code, source document and handoff log" },
};
const pendingSamples = {
  "R-C-DEL": { zh: "範例詢價回覆寫預計交期 20–25 天；尚無完成出貨與簽收紀錄。", en: "The sample RFQ reply estimates 20–25 days; no completed shipment or receipt record is included." },
  "R-C-CER": { zh: "範例申請追蹤顯示文件已送審；核准文件與效期欄仍待正式文件。", en: "The sample application tracker shows a submission; approval and expiry still require the issued document." },
  "B-C-TRK": { zh: "範例檔只有首批抽檢與一次回覆；沒有跨批次品質與長期支援紀錄。", en: "The sample file contains an initial-lot check and one response, but no cross-lot quality or long-term support record." },
  "G-C-CER": { zh: "範例門檻表記錄申請已送審，核准文件欄待補；目前不能當作認證通過。", en: "The sample gate sheet records an application submission with the approval field pending; certification cannot be treated as passed." },
};
const reference = (id, label, level, note, fields, score = null) => ({
  id,
  sourceType: "synthetic",
  level,
  description: {
    zh: `${level === "unknown" ? "合成待核實紀錄" : level === "claimed" ? "供應商自述樣張" : "合成示範紀錄"}：${label.zh} ${id}`,
    en: `${level === "unknown" ? "Synthetic review-pending record" : level === "claimed" ? "Supplier-reported sample" : "Synthetic sample record"}: ${label.en} ${id}`,
  },
  record: {
    zh: level === "unknown"
      ? `合成紀錄 ${id}：${pendingSamples[id].zh} 應核對${fields.zh}。${note.zh} 此項尚待獨立核實，不能視為通過證據。`
      : `合成資料摘錄 ${id}：示範欄位含${fields.zh}。${note.zh}${Number.isFinite(score) ? ` 示範分數 ${score}/5。` : ""} ${level === "claimed" ? "來源為供應商自述，獨立複核欄待填。" : "範例複核欄標為已填；真實採購仍須核對原件。"}`,
    en: level === "unknown"
      ? `Synthetic record ${id}: ${pendingSamples[id].en} Check ${fields.en}. ${note.en} This is not independently verified or passing evidence.`
      : `Synthetic record excerpt ${id}: sample fields cover ${fields.en}. ${note.en}${Number.isFinite(score) ? ` Sample score ${score}/5.` : ""} ${level === "claimed" ? "The source is supplier-reported; independent review is pending." : "The sample review field is filled; check the original before a real purchase."}`,
  },
});
export const suppliers = supplierExamples.map((supplier) => ({
  ...supplier,
  data: Object.fromEntries(Object.entries(supplier.data).map(([dim, datum]) => [dim, {
    ...datum,
    evidenceRef: reference(`R-${supplier.id}-${evidenceCodes[dim]}`, evidenceLabels[dim], datum.level, datum.note, recordFields[dim], datum.score),
  }])),
  brand: Object.fromEntries(Object.entries(supplier.brand).map(([key, datum]) => [key, {
    ...datum,
    evidenceRef: reference(`B-${supplier.id}-${brandCodes[key]}`, brandLabels[key], datum.level, datum.note, recordFields[key], datum.score),
  }])),
  gates: Object.fromEntries(Object.entries(supplier.gates).map(([gate, value]) => [gate, {
    ...value,
    evidenceRef: reference(`G-${supplier.id}-${gate.slice(0, 3).toUpperCase()}`, { zh: `${gate === "certification" ? "認證路徑" : gate === "capacity" ? "最低交付量" : "資料來源"}`, en: `${gate === "certification" ? "certification path" : gate === "capacity" ? "minimum capacity" : "traceability"}` }, value.status === "pass" ? "verified" : "unknown", value.note, recordFields[gate]),
  }])),
}));

export const profiles = [
  {
    id: "stable-replenishment",
    name: { zh: "穩定補貨型", en: "Steady replenishment" },
    weights: { quality: 20, delivery: 30, cost: 10, compliance: 18, finance: 12, cooperation: 10 },
  },
  {
    id: "new-product-trial",
    name: { zh: "新品試單型", en: "New-product trial" },
    weights: { quality: 28, delivery: 12, cost: 10, compliance: 14, finance: 8, cooperation: 28 },
  },
  {
    id: "price-sensitive",
    name: { zh: "價格敏感型", en: "Price-sensitive" },
    weights: { quality: 12, delivery: 10, cost: 42, compliance: 17, finance: 10, cooperation: 9 },
  },
];

export const copy = {
  title: { zh: "供應商評級台", en: "Supplier Scorecard" },
  subtitle: { zh: "誰值得當第一家供應商？", en: "Which supplier deserves the first order?" },
  notice: { zh: "示範／成效未驗證；資料為合成範例，排序不是採購決定。", en: "Sample / outcomes unverified. Data is synthetic; the ranking is not a purchasing decision." },
  gatesFirst: { zh: "先看必備門檻，再看分數。", en: "Check required gates before scores." },
  evidence: { zh: "已驗證／供應商自述／未知", en: "Verified / supplier-reported / unknown" },
  overlap: { zh: "現在分不出高下。", en: "The current evidence cannot separate these suppliers." },
  humanDecision: { zh: "由負責人確認並決定。", en: "The decision-maker reviews and decides." },
  costBasis: { zh: "成本以出口前費用為準。", en: "Cost uses pre-export expenses." },
  dimensions: {
    quality: { zh: "品質穩定度", en: "Quality consistency" },
    delivery: { zh: "交期與產能", en: "Delivery and capacity" },
    cost: { zh: "成本結構", en: "Cost structure" },
    compliance: { zh: "合規與認證", en: "Compliance and certification" },
    finance: { zh: "財務與付款條件", en: "Finance and payment terms" },
    cooperation: { zh: "配合度與溝通", en: "Cooperation and communication" },
  },
};
