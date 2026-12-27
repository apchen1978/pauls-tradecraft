import assert from "node:assert/strict";
import test from "node:test";
import { copy, profiles, suppliers } from "../public/prototype/supplier-scorecard/content.js";
import {
  BRAND_SIGNALS, DIMS, GATES, brandTier, commitment, decide, dimensionRange, gateStatus, levers, naiveRank, normalizeWeights,
  preOrderChecks, rankSuppliers, scoreSupplier, sensitivity,
} from "../public/prototype/supplier-scorecard/model.js";

const [stable, trial, price] = profiles;
const [a, b, c] = suppliers;
const freeze = (value) => {
  if (value && typeof value === "object") {
    for (const nested of Object.values(value)) freeze(nested);
    Object.freeze(value);
  }
  return value;
};
const assertLocales = (value) => {
  if (!value || typeof value !== "object") return;
  if (Object.hasOwn(value, "zh") || Object.hasOwn(value, "en")) {
    assert.deepEqual(Object.keys(value).sort(), ["en", "zh"]);
    assert.equal(typeof value.zh, "string");
    assert.equal(typeof value.en, "string");
    assert.ok(value.zh.length && value.en.length);
    return;
  }
  for (const nested of Object.values(value)) assertLocales(nested);
};

test("example data has six dimensions, three suppliers and three buyer profiles with paired language", () => {
  assert.deepEqual(suppliers.map((supplier) => supplier.id), ["A", "B", "C"]);
  assert.equal(profiles.length, 3);
  for (const supplier of suppliers) {
    assert.deepEqual(Object.keys(supplier.data), DIMS);
    assert.deepEqual(Object.keys(supplier.gates), GATES);
    for (const datum of Object.values(supplier.data)) {
      if (datum.level === "unknown") {
        assert.equal(datum.evidenceRef.level, "unknown");
        assert.match(datum.evidenceRef.record.zh, /示範紀錄/);
        assert.match(datum.note.zh, /尚無.*證據/);
        assert.match(datum.note.en, /no .*(evidence|history)/i);
      } else {
        assert.match(datum.evidenceRef.id, /^R-/);
      }
      assert.equal(datum.evidenceRef.sourceType, "synthetic");
      assertLocales(datum.evidenceRef.description);
      assertLocales(datum.evidenceRef.record);
    }
    assertLocales(supplier);
  }
  for (const profile of profiles) {
    assert.deepEqual(Object.keys(profile.weights), DIMS);
    assertLocales(profile);
  }
  const referenceIds = suppliers.flatMap((supplier) => [
    ...Object.values(supplier.data).map((datum) => datum.evidenceRef?.id),
    ...Object.values(supplier.gates).map((gate) => gate.evidenceRef?.id),
    ...Object.values(supplier.brand).map((datum) => datum.evidenceRef?.id),
  ]).filter(Boolean);
  assert.equal(referenceIds.length, 36, "every dimension, gate and brand signal needs a synthetic record");
  assert.equal(new Set(referenceIds).size, referenceIds.length, "sample evidence IDs must be unique");
  assert.equal(suppliers.flatMap((supplier) => [...Object.values(supplier.data), ...Object.values(supplier.brand)]).filter((datum) => datum.level === "unknown").length, 3, "only three sample data points may remain unresolved");
  assert.match(suppliers[2].data.delivery.evidenceRef.record.zh, /20–25 天/);
  assert.match(suppliers[2].data.compliance.evidenceRef.record.en, /submission/);
  assert.match(suppliers[2].brand.track.evidenceRef.record.zh, /首批抽檢/);
  for (const supplier of suppliers) for (const item of [...Object.values(supplier.gates), ...Object.values(supplier.brand)]) {
    assert.equal(item.evidenceRef.sourceType, "synthetic");
    assertLocales(item.evidenceRef.record);
  }
  assertLocales(copy);
  assert.match(copy.notice.zh, /示範.*成效未驗證/);
  assert.match(copy.notice.en, /example data/i);
});

test("brand datums are paired, synthetic and independent of scoring", () => {
  assert.deepEqual(suppliers.map((supplier) => brandTier(supplier).tier), ["strong", "standard", "unknown"]);
  for (const supplier of suppliers) {
    assert.deepEqual(Object.keys(supplier.brand), BRAND_SIGNALS);
    for (const datum of Object.values(supplier.brand)) {
      assertLocales(datum.note);
      assert.match(datum.evidenceRef.id, /^B-/);
      if (datum.level === "unknown") assert.match(datum.evidenceRef.record.en, /not independently verified or passing evidence/);
    }
  }
  for (const profile of profiles) {
    assert.deepEqual(rankSuppliers(profile, suppliers), rankSuppliers(profile, suppliers.map(({ brand, ...supplier }) => supplier)));
  }
  const claims = structuredClone(a);
  for (const datum of Object.values(claims.brand)) datum.level = "claimed";
  assert.equal(brandTier(claims).tier, "standard");
  assert.equal(brandTier(claims).claimedOnly, true);
  assert.ok(brandTier(c).missingEvidence.some((item) => item.key === "track"));
});

test("commitment matrix covers all six cells and premium pass-through", () => {
  const high = { kind: "channel_or_high_end", premiumPassThrough: false };
  const low = { kind: "mid_low_end", premiumPassThrough: false };
  const premium = { kind: "mid_low_end", premiumPassThrough: true };
  assert.deepEqual(commitment(stable, suppliers, high).map((item) => item.level), ["heavy", "standard", "baseline"]);
  assert.deepEqual(commitment(stable, suppliers, low).map((item) => item.level), ["standard", "standard", "baseline"]);
  assert.deepEqual(commitment(stable, suppliers, premium).map((item) => item.level), ["heavy", "standard", "baseline"]);
  for (const item of commitment(stable, suppliers, low)) { assertLocales(item.reason); assert.ok(Array.isArray(item.evidenceRef)); }
});

test("irreplaceable leader gets an inventory and alternatives plan, not a second supplier", () => {
  const example = structuredClone(suppliers);
  example[0].irreplaceable = true;
  const decision = decide(stable, example);
  assert.equal(decision.backup, null);
  assert.match(decision.backupPlan.zh, /庫存與替代方案/);
  assert.match(decision.backupPlan.en, /stock and alternatives/);
  assert.equal(decide(stable, suppliers).backup.id, "B");
});

test("public copy avoids banned language, percentage claims and email addresses", () => {
  const text = JSON.stringify({ suppliers, profiles, copy });
  assert.doesNotMatch(text, /ROI|老闆|前職|中間層|A2A|延米|%|％|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
  assert.doesNotMatch(text, /\b(?:Apple|Microsoft|Google|OpenAI|Samsung|Nvidia|TSMC|Intel|Sony)\b|蘋果|微軟|谷歌|三星|台積電/i);
  assert.match(text, /出口前費用/);
  assert.match(text, /負責人/);
  assert.doesNotMatch(text, /Paul 的判斷|Paul 會先看/);
});

test("gates take precedence over scores; path and unknown remain conditional", () => {
  assert.equal(gateStatus(c).eligibility, "conditional");
  assert.deepEqual(gateStatus(c).conditionalGates, ["certification"]);
  const unknown = structuredClone(c);
  unknown.gates.certification.status = "unknown";
  assert.equal(gateStatus(unknown).eligibility, "conditional");
  const failed = structuredClone(c);
  failed.gates.certification.status = "fail";
  assert.equal(gateStatus(failed).eligibility, "excluded");
  assert.deepEqual(rankSuppliers(price, [a, b, failed]).ranked.map((entry) => entry.id), ["A", "B"]);
  assert.deepEqual(rankSuppliers(price, [a, b, failed]).excluded.map((entry) => entry.id), ["C"]);
});

test("evidence levels produce exact, bounded and unknown intervals without imputing a point", () => {
  assert.deepEqual(dimensionRange({ level: "verified", score: 4 }), { low: 4, high: 4 });
  assert.deepEqual(dimensionRange({ level: "claimed", score: 4 }), { low: 3, high: 4 });
  assert.deepEqual(dimensionRange({ level: "claimed", score: 0.4 }), { low: 0, high: 0.4 });
  assert.deepEqual(dimensionRange({ level: "unknown", score: null }), { low: 0, high: 5 });
  assert.throws(() => dimensionRange({ level: "unknown", score: 0 }));
  assert.throws(() => dimensionRange({ level: "unknown", score: 2.5 }));
  assert.throws(() => dimensionRange({ level: "verified", score: 6 }));
});

test("weights normalize and total score retains interval bounds on a 0–100 scale", () => {
  const weights = normalizeWeights({ quality: 1, delivery: 1, cost: 1, compliance: 1, finance: 1, cooperation: 1 });
  assert.ok(Math.abs(Object.values(weights).reduce((sum, value) => sum + value, 0) - 1) < 1e-12);
  assert.throws(() => normalizeWeights(Object.fromEntries(DIMS.map((dim) => [dim, 0]))));
  const scored = scoreSupplier(stable, a);
  assert.equal(scored.low, scored.high);
  assert.equal(scored.mid, scored.low);
  assert.ok(scored.low >= 0 && scored.high <= 100);
  const uncertain = scoreSupplier(price, c);
  assert.ok(uncertain.low < uncertain.mid && uncertain.mid < uncertain.high);
  assert.deepEqual(uncertain.ranges.compliance, { low: 0, high: 5 });
  assert.match(uncertain.evidenceRefs.compliance.id, /^R-C-/);
  assert.equal(uncertain.evidenceRefs.compliance.level, "unknown");
  assert.match(scored.evidenceRefs.quality.id, /^R-A-/);
});

test("ranking uses midpoint order but calls overlapping intervals unresolved", () => {
  const stableRanking = rankSuppliers(stable, suppliers).ranked;
  assert.deepEqual(stableRanking.map((entry) => entry.id), ["A", "B", "C"]);
  const priceRanking = rankSuppliers(price, suppliers).ranked;
  assert.equal(priceRanking[0].id, "C");
  assert.equal(priceRanking[0].tie, true);
  assert.equal(priceRanking[0].clearLead, false);
  assert.ok(priceRanking[0].low <= priceRanking[1].high);
  const nonAdjacent = rankSuppliers(stable, suppliers).ranked;
  assert.equal(nonAdjacent[0].tie, true, "A overlaps C even though B is between them by midpoint");
});

test("sensitivity puts certification first for price-sensitive buyer and identifies a possible first-place change", () => {
  const list = sensitivity(price, suppliers);
  assert.deepEqual([list[0].supplierId, list[0].dim], ["C", "compliance"]);
  assert.deepEqual(list[0].evidence, { zh: "認證證據", en: "certification evidence" });
  assert.equal(list[0].flipsTop, true);
  assert.equal(list[0].winnerIfWorst, "A");
  assert.equal(list[0].winnerIfBest, "C");
  assert.ok(list.every((entry, index) => index === 0 || list[index - 1].impact >= entry.impact));
});

test("scenario decisions match the requested primary and backup roles", () => {
  const replenishment = decide(stable, suppliers);
  assert.equal(replenishment.primary.id, "A");
  assert.equal(replenishment.backup.id, "B");
  assert.equal(replenishment.ranking.find((entry) => entry.id === "C").eligibility, "conditional");
  assert.equal(decide(trial, suppliers).primary.id, "B");
  assert.equal(decide(price, suppliers).primary, null);
  assert.equal(decide(price, suppliers).pendingEvidence.status, "pending-evidence");
  assert.equal(decide(price, suppliers).backup.id, "A");
  assertLocales(replenishment.primary.reason);
  assertLocales(replenishment.backup.reason);
  assert.ok(replenishment.notConsidered.some((entry) => entry.id === "C"));
});

test("verified high values can promote the new factory; this is not a large-factory preference", () => {
  const improved = structuredClone(suppliers);
  for (const datum of Object.values(improved[2].data)) {
    if (datum.level === "unknown") { datum.level = "verified"; datum.score = 5; }
  }
  improved[2].gates.certification.status = "pass";
  assert.equal(decide(stable, improved).primary.id, "C");
});

test("naive ranking promotes C on price while the formal decision withholds a primary pending certification evidence", () => {
  assert.equal(naiveRank(price, suppliers)[0].id, "C");
  const formal = decide(price, suppliers);
  assert.equal(formal.ranking[0].id, "C", "the midpoint ranking still shows C and its uncertainty");
  assert.equal(formal.primary, null);
  assert.equal(formal.pendingEvidence.supplierId, "C");
  assert.match(formal.pendingEvidence.reason.zh, /新廠的認證尚無足夠證據/);
  assert.doesNotMatch(formal.pendingEvidence.reason.zh, /證據尚無足夠證據/);
  assert.doesNotMatch(formal.pendingEvidence.reason.en, /evidence evidence/i);
  assert.match(formal.pendingEvidence.reason.en, /certification evidence.*lacks|lacks.*certification evidence/i);
  assert.equal(formal.pendingEvidence.missing[0].evidenceRef.level, "unknown");
  assert.equal(formal.trial.supplierId, "C");
  assert.match(formal.trial.reason.zh, /條件式門檻.*不下正式採購單/);
  assert.match(formal.trial.reason.en, /conditional gates.*no formal purchase order/);
  assert.match(formal.trial.scope.zh, /只做打樣.*不下正式採購單/);
  assert.match(formal.trial.scope.en, /Limit this step to samples.*no formal purchase order/);
  assert.equal(formal.backup.id, "A");
  assertLocales(formal.trial.reason);
  assertLocales(formal.trial.scope);
  assert.ok(formal.reevaluateWhen.some((item) => item.supplierId === "C" && item.dim === "compliance" && item.evidenceRef?.level === "unknown"));
  formal.reevaluateWhen.forEach((item) => assertLocales(item.condition));
});

test("all three scenarios retain naive/formal rankings for a reviewable contrast table", () => {
  assert.deepEqual(profiles.map((profile) => naiveRank(profile, suppliers)[0].id), ["A", "B", "C"]);
  assert.deepEqual(profiles.map((profile) => decide(profile, suppliers).primary?.id ?? null), ["A", "B", null]);
});

test("backup avoids the primary's tight-capacity or single-source flag, or reports no independent option", () => {
  const trialDecision = decide(trial, suppliers);
  assert.equal(trialDecision.primary.id, "B");
  assert.equal(trialDecision.backup.id, "A");
  const onlySharedRisk = structuredClone(suppliers);
  onlySharedRisk[0].flags.push("capacityTight");
  onlySharedRisk[2].flags.push("capacityTight");
  assert.equal(decide(trial, onlySharedRisk).backup, null);
  assert.match(decide(trial, onlySharedRisk).backupReason.en, /same risk/);
});

test("pre-order checks cover conditional gates and rank-changing evidence with bilingual owners", () => {
  const checks = preOrderChecks(price, suppliers);
  assert.ok(checks.some((item) => item.supplierId === "C" && item.kind === "gate" && item.key === "certification"));
  assert.ok(checks.some((item) => item.supplierId === "C" && item.kind === "evidence" && item.key === "compliance"));
  for (const item of checks) { assertLocales(item.owner); assertLocales(item.task); assert.equal(item.evidenceRef.sourceType, "synthetic"); }
});

test("each supplier has three negotiation topics with no invented deal outcome", () => {
  for (const supplier of suppliers) {
    const topics = levers(supplier);
    assert.deepEqual(topics.map((item) => item.id), ["moq", "payment", "tooling"]);
    topics.forEach((item) => assertLocales(item.topic));
    assert.doesNotMatch(JSON.stringify(topics), /成交|agreed|secured|discounted/i);
  }
});

test("rules are deterministic and do not mutate frozen inputs", () => {
  const frozenSuppliers = freeze(structuredClone(suppliers));
  const frozenProfile = freeze(structuredClone(price));
  const run = () => ({
    decision: decide(frozenProfile, frozenSuppliers),
    sensitivity: sensitivity(frozenProfile, frozenSuppliers),
    checks: preOrderChecks(frozenProfile, frozenSuppliers),
    levers: levers(frozenSuppliers[0]),
  });
  assert.deepEqual(run(), run());
});

test("a fixed score cannot promote a conditional leader, even without rank-changing evidence", () => {
  for (const key of GATES) {
    for (const status of ["path", "unknown", "fail", "pass"]) {
      const rows = structuredClone(suppliers);
      const candidate = rows.find(row => row.id === "C");
      for (const gate of GATES) candidate.gates[gate].status = "pass";
      candidate.gates[key].status = status;
      for (const datum of Object.values(candidate.data)) Object.assign(datum, { level:"verified", score:5 });
      const outcome = decide(price, rows);
      if (status === "fail") {
        assert.ok(!outcome.ranking.some(row => row.id === "C"));
        assert.equal(outcome.primary.id, "A");
      } else if (status === "pass") {
        assert.equal(outcome.primary.id, "C");
        assert.equal(outcome.primary.eligibility, "eligible");
      } else {
        assert.equal(outcome.ranking[0].id, "C");
        assert.equal(outcome.primary, null);
        assert.deepEqual(outcome.pendingEvidence.missing.map(g => g.key), [key]);
        assert.equal(outcome.pendingEvidence.missing[0].evidenceRef, candidate.gates[key].evidenceRef);
        assert.ok(outcome.reevaluateWhen.some(item => item.gate === key));
        assert.match(outcome.trial.scope.en, /no formal purchase order/);
        assertLocales(outcome.pendingEvidence.reason);
      }
    }
  }
});

import { applyHistory, assess, clean, example, reviewFlags } from "../public/prototype/supplier-scorecard/performance.js";

test("three batches are validated and each performance trigger works independently", () => {
  assert.deepEqual(assess(clean()), []);
  assert.deepEqual(assess(example()), ["quality", "late", "complaints"]);
  const rows = clean();
  rows[2] = [2, 2, 0];
  assert.deepEqual(assess(rows), []);
  rows[1][0] = 1;
  assert.deepEqual(assess(rows), ["late"]);
  rows[1][0] = 0;
  rows[2][1] = 2.01;
  assert.deepEqual(assess(rows), ["quality"]);
  rows[2][1] = 2;
  rows[0][2] = 1;
  assert.deepEqual(assess(rows), ["complaints"]);
  for (const row of [[null,0,0],[1.5,0,0],[0,101,0],[0,0,-1],[0,0,NaN]]) {
    assert.equal(assess([row, ...clean().slice(1)]), null);
  }
});

test("a hold never promotes a runner-up or clears an eligibility gate", () => {
  for (const profile of profiles) {
    const initial = decide(profile, suppliers);
    const reviewed = applyHistory(initial, {A:example(), B:example(), C:clean()});
    assert.equal(reviewed.primary, null);
    assert.deepEqual(reviewed.ranking, initial.ranking);
    assert.equal(applyHistory(initial, {A:clean(),B:clean()}).primary?.id, initial.primary?.id);
  }
  const pending = decide(price, suppliers);
  assert.deepEqual(applyHistory(pending, {C:clean()}).pendingEvidence, pending.pendingEvidence);
  assert.equal(applyHistory(decide(stable, suppliers), {B:example()}).backup, null);
  assert.equal(applyHistory(decide(stable, suppliers), {A:example()}).performanceHold, "A");
});

test("earlier complaints survive a clean window and never override other holds or eligibility", () => {
  const lots = clean();
  lots[0][2] = 1;
  assert.deepEqual(reviewFlags({A:lots}, "A"), ["complaints"]);
  const rows = [lots[1], lots[2], [0, 2, 0]];
  const saved = freeze({A:rows, B:clean(), C:clean(), pendingClosure:{A:true}});
  assert.deepEqual(assess(rows), []);
  assert.deepEqual(reviewFlags(saved, "A"), ["complaints"]);
  assert.deepEqual(reviewFlags(saved, "B"), []);
  assert.deepEqual(assess(example(), true), ["quality", "late", "complaints"]);
  assert.equal(assess([], true), null);
  const initial = decide(stable, suppliers);
  const held = applyHistory(initial, saved);
  assert.equal(held.primary, null);
  assert.equal(held.performanceHold, "A");
  assert.deepEqual(held.ranking, initial.ranking);
  assert.deepEqual(held.backup, initial.backup);
  const second = applyHistory(decide(trial, suppliers), saved);
  assert.equal(second.primary.id, "B");
  assert.equal(second.backup, null);
  assert.equal(second.trial, null);
  const conditional = decide(price, suppliers);
  const blocked = applyHistory(conditional, {...saved, pendingClosure:{C:true}});
  assert.equal(blocked.trial, null);
  assert.deepEqual(blocked.pendingEvidence, conditional.pendingEvidence);
  const closed = {...saved, pendingClosure:{}};
  assert.deepEqual(applyHistory(conditional, closed), conditional);
  assert.deepEqual(applyHistory(initial, closed), initial);
  const lateAndDefective = [[0,0,0],[1,0,0],[1,2.01,0]];
  assert.deepEqual(assess(lateAndDefective), ["quality","late"]);
  assert.equal(applyHistory(initial, {...closed, A:lateAndDefective}).performanceHold, "A");
});
