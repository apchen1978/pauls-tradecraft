// Rows are ordered oldest to newest. No score or evidence level is inferred.
export const example = () => [[0, 0.8, 0], [5, 1.5, 1], [12, 3.2, 2]];
export const clean = () => [[0, 0.8, 0], [0, 0.7, 0], [0, 0.5, 0]];

export function assess(rows, pendingClosure = false) {
  if (!Array.isArray(rows) || rows.length !== 3 || !rows.every(row =>
    Array.isArray(row) && row.length === 3 && row.every((n,i) =>
      Number.isFinite(n) && n >= 0 && (i === 1 ? n <= 100 : Number.isSafeInteger(n))))) return null;
  const issues = [];
  if (rows[2][1] > 2) issues.push("quality");
  if (rows[1][0] > 0 && rows[2][0] > 0) issues.push("late");
  if (pendingClosure || rows.some(row => row[2] > 0)) issues.push("complaints");
  return issues;
}

// Legacy records are still three rows per supplier. Only a pending closure
// outside those rows needs an extra flag. No case details or older lots.
export function reviewFlags(records, id) {
  return assess(records[id], records.pendingClosure?.[id] === true);
}

const tasks = {
  quality: ["請品管提供最新檢驗報告與改善後的複驗結果。","Ask quality control for the latest inspection and retest reports."],
  late: ["請工廠書面確認排程和可交貨日。","Ask the factory to confirm its production schedule and delivery date in writing."],
  complaints: ["請客服逐件核對客訴處理結果與結案紀錄。","Ask customer service to document how each complaint was resolved."]
};
export function followUp(issues, lang) {
  return issues.map(key => tasks[key][lang === "zh" ? 0 : 1]).join(" ");
}

export function applyHistory(decision, records) {
  const held = id => reviewFlags(records, id)?.length > 0;
  const id = decision.primary?.id;
  const backup = decision.backup && held(decision.backup.id) ? null : decision.backup;
  const trial = decision.trial && held(decision.trial.supplierId) ? null : decision.trial;
  const result = { ...decision, backup, trial };
  if (!id || !held(id)) return result;
  const issues = reviewFlags(records, id);
  const reason = {
    zh: `${id} 原先領先，履約待複核。主廠暫不定案。${followUp(issues, "zh")}`,
    en: `${id} led the assessment. Hold the lead decision for a performance review. ${followUp(issues, "en")}`
  };
  return { ...result, primary:null, performanceHold:id,
    pendingEvidence:{ supplierId:id, missing:[], reason },
    reevaluateWhen:[{ condition:reason }, ...decision.reevaluateWhen] };
}
