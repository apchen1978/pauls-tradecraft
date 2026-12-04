// Decision rules for a synthetic supplier comparison. No browser or storage dependencies.
export const DIMS = Object.freeze(["quality", "delivery", "cost", "compliance", "finance", "cooperation"]);
export const LEVELS = Object.freeze(["verified", "claimed", "unknown"]);
export const GATES = Object.freeze(["certification", "capacity", "traceability"]);

const evidenceNames = {
  quality: { zh: "品質紀錄", en: "quality records" },
  delivery: { zh: "交期與產能紀錄", en: "delivery and capacity records" },
  cost: { zh: "出口前費用明細", en: "pre-export cost breakdown" },
  compliance: { zh: "認證證據", en: "certification evidence" },
  finance: { zh: "付款條件證據", en: "payment-term evidence" },
  cooperation: { zh: "配合與溝通紀錄", en: "cooperation records" },
};
const gateNames = {
  certification: { zh: "認證路徑", en: "certification path" },
  capacity: { zh: "最低可交付量", en: "minimum deliverable capacity" },
  traceability: { zh: "資料可查證性", en: "record traceability" },
};
const owners = {
  quality: { zh: "品保", en: "Quality assurance" },
  delivery: { zh: "採購", en: "Procurement" },
  cost: { zh: "採購", en: "Procurement" },
  compliance: { zh: "品保", en: "Quality assurance" },
  finance: { zh: "財務", en: "Finance" },
  cooperation: { zh: "負責人", en: "Decision-maker" },
  certification: { zh: "品保", en: "Quality assurance" },
  capacity: { zh: "採購", en: "Procurement" },
  traceability: { zh: "品保", en: "Quality assurance" },
};

export function normalizeWeights(weights) {
  const values = DIMS.map((dim) => weights?.[dim]);
  if (values.some((value) => !Number.isFinite(value) || value < 0)) throw new TypeError("Every dimension needs a nonnegative finite weight");
  const total = values.reduce((sum, value) => sum + value, 0);
  if (total <= 0) throw new RangeError("At least one weight must be positive");
  return Object.fromEntries(DIMS.map((dim, index) => [dim, values[index] / total]));
}

export function dimensionRange(datum) {
  if (!LEVELS.includes(datum?.level)) throw new TypeError("Invalid evidence level");
  if (datum.level === "unknown") {
    if (datum.score !== null) throw new TypeError("Unknown evidence must have a null score");
    return { low: 0, high: 5 };
  }
  if (!Number.isFinite(datum.score) || datum.score < 0 || datum.score > 5) throw new RangeError("Score must be between 0 and 5");
  return datum.level === "verified"
    ? { low: datum.score, high: datum.score }
    : { low: Math.max(0, datum.score - 1), high: datum.score };
}

export function gateStatus(supplier) {
  const conditionalGates = [];
  for (const gate of GATES) {
    const status = supplier.gates?.[gate]?.status;
    if (!["pass", "path", "unknown", "fail"].includes(status)) throw new TypeError(`Invalid ${gate} gate`);
    if (status === "fail") return { eligibility: "excluded", conditionalGates: [], failedGate: gate };
    if (status === "path" || status === "unknown") conditionalGates.push(gate);
  }
  return { eligibility: conditionalGates.length ? "conditional" : "eligible", conditionalGates, failedGate: null };
}

export function scoreSupplier(profile, supplier) {
  const weights = normalizeWeights(profile.weights);
  const gates = gateStatus(supplier);
  const ranges = Object.fromEntries(DIMS.map((dim) => [dim, dimensionRange(supplier.data[dim])]));
  const low = DIMS.reduce((sum, dim) => sum + weights[dim] * ranges[dim].low, 0) * 20;
  const high = DIMS.reduce((sum, dim) => sum + weights[dim] * ranges[dim].high, 0) * 20;
  const evidenceRefs = Object.fromEntries(DIMS.map((dim) => [dim, supplier.data[dim].evidenceRef]));
  return { id: supplier.id, ...gates, low, high, mid: (low + high) / 2, ranges, evidenceRefs };
}

// Deliberately simplistic comparison for teaching: gates and evidence quality are ignored.
export function naiveRank(profile, suppliers) {
  const weights = normalizeWeights(profile.weights);
  return suppliers.map((supplier) => ({
    id: supplier.id,
    score: DIMS.reduce((sum, dim) => sum + weights[dim] * (supplier.data[dim].score ?? 3), 0) * 20,
    evidenceRefs: Object.fromEntries(DIMS.map((dim) => [dim, supplier.data[dim].evidenceRef])),
  })).sort((left, right) => right.score - left.score || left.id.localeCompare(right.id));
}

export function rankSuppliers(profile, suppliers) {
  const scored = suppliers.map((supplier) => scoreSupplier(profile, supplier));
  const ranked = scored.filter((entry) => entry.eligibility !== "excluded")
    .sort((left, right) => right.mid - left.mid || left.id.localeCompare(right.id));
  return {
    ranked: ranked.map((entry, index) => ({
      ...entry,
      clearLead: index < ranked.length - 1 ? ranked.slice(index + 1).every((other) => entry.low > other.high) : null,
      tie: index < ranked.length - 1 ? ranked.slice(index + 1).some((other) => entry.low <= other.high) : false,
    })),
    excluded: scored.filter((entry) => entry.eligibility === "excluded"),
  };
}

export function sensitivity(profile, suppliers) {
  const weights = normalizeWeights(profile.weights);
  const baseline = rankSuppliers(profile, suppliers).ranked[0]?.id ?? null;
  const entries = [];
  for (const supplier of suppliers) {
    if (gateStatus(supplier).eligibility === "excluded") continue;
    for (const dim of DIMS) {
      const datum = supplier.data[dim];
      if (datum.level === "verified") continue;
      const range = dimensionRange(datum);
      const winnerAt = (score) => {
        const varied = suppliers.map((candidate) => candidate.id === supplier.id
          ? { ...candidate, data: { ...candidate.data, [dim]: { ...datum, level: "verified", score } } }
          : candidate);
        return rankSuppliers(profile, varied).ranked[0]?.id ?? null;
      };
      entries.push({
        supplierId: supplier.id,
        dim,
        evidence: evidenceNames[dim],
        evidenceRef: datum.evidenceRef,
        impact: weights[dim] * (range.high - range.low),
        flipsTop: winnerAt(range.low) !== baseline || winnerAt(range.high) !== baseline,
        winnerIfWorst: winnerAt(range.low),
        winnerIfBest: winnerAt(range.high),
      });
    }
  }
  return entries.sort((left, right) => right.impact - left.impact || left.supplierId.localeCompare(right.supplierId) || DIMS.indexOf(left.dim) - DIMS.indexOf(right.dim));
}

function roleReason(supplier, scored, role) {
  const label = supplier.type;
  const caveat = scored.eligibility === "conditional";
  if (role === "primary") return {
    zh: `${label.zh}在這次權重下的區間中點最高${caveat ? "；門檻仍待查證" : "；仍須由人確認"}。`,
    en: `${label.en} has the highest interval midpoint under these weights${caveat ? "; a gate still needs verification" : "; a person must still confirm"}.`,
  };
  if (role === "backup") return {
    zh: `${label.zh}是可列入排名的另一個來源${caveat ? "，門檻仍待查證" : "，可作第二貨源比較"}。`,
    en: `${label.en} is another rankable source${caveat ? ", with a gate still to verify" : " for a second-source comparison"}.`,
  };
  return {
    zh: scored.eligibility === "excluded" ? `${label.zh}有未過的必備門檻，暫不列入排名。` : `${label.zh}這次的區間中點低於已選來源，暫不列為優先。`,
    en: scored.eligibility === "excluded" ? `${label.en} has a failed required gate and is outside the ranking.` : `${label.en} has a lower interval midpoint than the selected sources for this scenario.`,
  };
}

export function decide(profile, suppliers) {
  const { ranked, excluded } = rankSuppliers(profile, suppliers);
  const byId = new Map(suppliers.map((supplier) => [supplier.id, supplier]));
  const midpointLeader = ranked[0] ?? null;
  const unresolved = sensitivity(profile, suppliers).filter((entry) => entry.supplierId === midpointLeader?.id && entry.flipsTop);
  const pendingEvidence = midpointLeader?.eligibility === "conditional" && unresolved.length ? {
    supplierId: midpointLeader.id,
    status: "pending-evidence",
    missing: unresolved.map(({ dim, evidence, evidenceRef }) => ({ dim, evidence, evidenceRef })),
    reason: {
      zh: `${byId.get(midpointLeader.id).type.zh}的${unresolved.map((entry) => entry.evidence.zh.replace(/證據$/, "")).join("、")}尚無足夠證據，且必備門檻仍待查證；暫不能定為主廠。`,
      en: `${byId.get(midpointLeader.id).type.en} lacks sufficient ${unresolved.map((entry) => entry.evidence.en).join(" and ")}, and a required gate still needs verification; it cannot yet be named the primary.`,
    },
  } : null;
  const primaryScore = pendingEvidence ? null : midpointLeader;
  const primary = primaryScore ? { ...primaryScore, reason: roleReason(byId.get(primaryScore.id), primaryScore, "primary") } : null;
  const risks = ["capacityTight", "singleSource"].filter((flag) => byId.get(midpointLeader?.id)?.flags.includes(flag));
  const candidates = ranked.slice(1);
  const backupScore = risks.length ? candidates.find((entry) => risks.every((flag) => !byId.get(entry.id).flags.includes(flag))) : candidates[0];
  const backup = backupScore ? { ...backupScore, reason: roleReason(byId.get(backupScore.id), backupScore, "backup") } : null;
  const notConsidered = [...ranked.filter((entry) => entry.id !== primary?.id && entry.id !== backup?.id && entry.id !== pendingEvidence?.supplierId), ...excluded]
    .map((entry) => ({ ...entry, reason: roleReason(byId.get(entry.id), entry, "other") }));
  const backupReason = backup ? null : {
    zh: risks.length ? "沒有能避開主力相同風險的第二來源。" : "沒有其他通過必備門檻的來源。",
    en: risks.length ? "No second source avoids the primary's same risk flag." : "No other source passes the required gates.",
  };
  const trialScore = pendingEvidence ? midpointLeader : (backupScore ?? primaryScore);
  const trial = trialScore ? {
    supplierId: trialScore.id,
    evidenceRefs: trialScore.evidenceRefs,
    reason: trialScore.eligibility === "conditional"
      ? { zh: `${byId.get(trialScore.id).type.zh}仍有條件式門檻；先打樣與驗證，不下正式採購單。`, en: `${byId.get(trialScore.id).type.en} still has conditional gates; sample and verify first, with no formal purchase order.` }
      : { zh: `先以${byId.get(trialScore.id).type.zh}小量試單，查驗品質與交付紀錄。`, en: `Use a small trial order with ${byId.get(trialScore.id).type.en} to check quality and delivery records.` },
    scope: trialScore.eligibility === "conditional"
      ? { zh: "只做打樣與證據查核；門檻轉為通過前不下正式採購單。", en: "Limit this step to samples and evidence checks; place no formal purchase order until the gates pass." }
      : { zh: "先小量試單；核對品質、交期與付款條件，不推定量產結果。", en: "Start with a small trial order; check quality, delivery and payment terms without assuming production outcomes." },
  } : null;
  const reevaluateWhen = sensitivity(profile, suppliers).filter((entry) => entry.flipsTop).map((entry) => ({
    supplierId: entry.supplierId,
    dim: entry.dim,
    evidenceRef: entry.evidenceRef,
    condition: { zh: `取得${byId.get(entry.supplierId).type.zh}的${entry.evidence.zh}後重新評分。`, en: `Rescore after obtaining ${byId.get(entry.supplierId).type.en}'s ${entry.evidence.en}.` },
  }));
  return { primary, backup, backupReason, trial, reevaluateWhen, pendingEvidence, notConsidered, ranking: ranked };
}

export function preOrderChecks(profile, suppliers) {
  const relevant = new Set(rankSuppliers(profile, suppliers).ranked.map((entry) => entry.id));
  const checks = [];
  for (const supplier of suppliers) {
    if (!relevant.has(supplier.id)) continue;
    for (const gate of gateStatus(supplier).conditionalGates) checks.push({
      supplierId: supplier.id, kind: "gate", key: gate, owner: owners[gate], evidence: gateNames[gate], evidenceRef: supplier.gates[gate].evidenceRef,
      task: { zh: `查證${supplier.type.zh}的${gateNames[gate].zh}。`, en: `Verify ${supplier.type.en}'s ${gateNames[gate].en}.` },
    });
  }
  for (const entry of sensitivity(profile, suppliers).filter((item) => item.flipsTop)) {
    const supplier = suppliers.find((item) => item.id === entry.supplierId);
    checks.push({
      supplierId: entry.supplierId, kind: "evidence", key: entry.dim, owner: owners[entry.dim], evidence: entry.evidence, evidenceRef: entry.evidenceRef,
      task: { zh: `補齊${supplier.type.zh}的${entry.evidence.zh}，再確認排序。`, en: `Obtain ${supplier.type.en}'s ${entry.evidence.en}, then review the ranking.` },
    });
  }
  return checks;
}

export function levers(supplier) {
  return [
    { id: "moq", topic: { zh: `與${supplier.type.zh}談最小訂量與試單安排。`, en: `Discuss minimum order quantity and trial-order terms with ${supplier.type.en}.` } },
    { id: "payment", topic: { zh: `與${supplier.type.zh}談付款條件。`, en: `Discuss payment terms with ${supplier.type.en}.` } },
    { id: "tooling", topic: { zh: `與${supplier.type.zh}確認模具歸屬。`, en: `Clarify tooling ownership with ${supplier.type.en}.` } },
  ];
}
