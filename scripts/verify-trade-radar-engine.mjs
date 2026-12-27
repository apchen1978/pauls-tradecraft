import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import {
  isValidIsoCalendarDate,
  todayIsoDate,
  validateOrderRecord,
} from '../public/prototype/trade-radar/services/dataConnectors/interfaces.js'
import { resolveConnector } from '../public/prototype/trade-radar/services/dataConnectors/registry.js'
import {
  parseLocalImport,
  SAMPLE_BUYERS_CSV,
  SAMPLE_ORDERS_CSV,
} from '../public/prototype/trade-radar/services/dataConnectors/local-file-provider.js'
import {
  setSessionApiKey,
  hasSessionApiKey,
  clearSessionApiKey,
} from '../public/prototype/trade-radar/services/dataConnectors/external-api-provider.js'
import { evaluateTariffMargin } from '../public/prototype/trade-radar/engine/tariff-margin-engine.js'
import {
  pickTopEligibleBuyer,
  scoreBuyers,
} from '../public/prototype/trade-radar/engine/buyer-scoring-engine.js'
import {
  analyzeReorders,
  detectCrossSellOpportunities,
} from '../public/prototype/trade-radar/engine/reorder-radar-engine.js'

test('Schema JSON parses cleanly and defines all five core contracts', () => {
  const schemaPath = resolve('public/prototype/trade-radar/schemas/diagnostic.schema.json')
  const schema = JSON.parse(readFileSync(schemaPath, 'utf8'))
  for (const key of ['OwnerThresholds', 'TariffMarginInput', 'BuyerDiagnosticRecord', 'HistoricalOrderRecord', 'ExternalAPIConfig']) {
    assert.ok(schema.$defs?.[key], `Missing $defs.${key}`)
  }
})

test('MockProvider returns Taiwan hardware demo products, buyers, tariffs, FX, and orders', async () => {
  const bundle = resolveConnector('mock')
  const [products, buyers, orders, fx] = await Promise.all([
    bundle.market.listProducts(),
    bundle.market.listBuyers(),
    bundle.orders.listOrders(),
    bundle.fx.getSpotRate(),
  ])
  assert.equal(products.length, 3)
  assert.deepEqual(
    products.map((p) => p.skuId),
    ['socket-wrench-set', 'ss-self-tapping-screws', 'bathroom-faucet']
  )
  assert.ok(buyers.length >= 6)
  assert.ok(orders.length >= 17)
  assert.equal(fx.rate, 32.0)
  assert.equal(bundle.sourceMeta.buyers, 'mock')
  assert.equal(bundle.sourceMeta.orders, 'mock')
  const screwTariff = await bundle.tariff.getRates('7318.14.10')
  assert.equal(screwTariff.antiDumpingFlag, true)
})

test('Module 1 — Socket Wrench Set: hypothetical split separates total duty delta vs seller actual benefit & TWD FX erosion', async () => {
  const bundle = resolveConnector('mock')
  const products = await bundle.market.listProducts()
  const wrench = products.find((p) => p.skuId === 'socket-wrench-set')

  // Baseline FX 32.0, DDP, 50/50 duty share, standard mode
  const baseRes = evaluateTariffMargin(wrench, { minContributionRatePct: 15, warningMarginBufferPct: 3 })
  assert.equal(baseRes.effectiveDutyRatePct, 24)
  assert.equal(baseRes.standardMode.adjustedContributionRatePct, 17.21)
  assert.equal(baseRes.standardMode.orderContributionUsd, 2410)
  assert.equal(baseRes.status, 'yellow') // 15 <= 17.21 < 18
  // Hypothetical split: total duty delta = $456, seller actual benefit (50%) = $228
  assert.equal(baseRes.splitMode.requiresBrokerReview, true)
  assert.equal(baseRes.splitMode.totalDutyDeltaUsd, 456)
  assert.equal(baseRes.splitMode.sellerActualBenefitUsd, 228)
  assert.equal(baseRes.splitMode.buyerDutyBenefitUsd, 228)
  assert.equal(baseRes.splitMode.adjustedContributionRatePct, 18.84)

  // Counter-example: when buyer pays 100% duty (sellerDutySharePct = 0), total duty delta is still $456,
  // but seller actual benefit MUST be $0 and contribution lift MUST be 0%!
  const buyerPaysAll = evaluateTariffMargin({ ...wrench, sellerDutySharePct: 0 })
  assert.equal(buyerPaysAll.splitMode.totalDutyDeltaUsd, 456)
  assert.equal(buyerPaysAll.splitMode.sellerActualBenefitUsd, 0)
  assert.equal(buyerPaysAll.splitMode.contributionLiftPct, 0)

  // Enabling US Warehouse Split hypothesis lifts adjusted contribution rate into GREEN at 50/50
  const splitRes = evaluateTariffMargin(
    { ...wrench, usWarehouseSplit: { ...wrench.usWarehouseSplit, enabled: true } },
    { minContributionRatePct: 15, warningMarginBufferPct: 3 }
  )
  assert.equal(splitRes.activeModeKey, 'split')
  assert.equal(splitRes.active.adjustedContributionRatePct, 18.84)
  assert.equal(splitRes.status, 'green')

  // TWD appreciation (32.0 -> 29.5): TWD-anchored mfg + pre-export costs expand in USD and breach 15% redline
  const strongTwdRes = evaluateTariffMargin(
    { ...wrench, fxRateTwdPerUsd: 29.5 },
    { minContributionRatePct: 15, warningMarginBufferPct: 3 }
  )
  assert.equal(strongTwdRes.twdCostAnchor.mfgCostTwd, 432)
  assert.equal(strongTwdRes.twdCostAnchor.preExportCostTwd, 38.4)
  assert.ok(strongTwdRes.twdCostAnchor.fxErosionPerUnitUsd > 1.2)
  assert.equal(strongTwdRes.active.adjustedContributionRatePct, 12.77)
  assert.equal(strongTwdRes.status, 'red')
  const fxFactor = strongTwdRes.erosionFactors.find((f) => f.factor === 'fx')
  assert.ok(fxFactor && fxFactor.contributionImpactPct > 4)

  // TWD depreciation (32.0 -> 34.0): FX tailwind raises contribution rate
  const weakTwdRes = evaluateTariffMargin({ ...wrench, fxRateTwdPerUsd: 34.0 })
  assert.ok(weakTwdRes.active.adjustedContributionRatePct > baseRes.active.adjustedContributionRatePct)
  assert.ok(weakTwdRes.twdCostAnchor.fxContributionDeltaPct > 0)
})

test('Module 1 — Stainless Steel Self-Tapping Screws: AD/CVD warning, RED contribution, and split recovery', async () => {
  const bundle = resolveConnector('mock')
  const products = await bundle.market.listProducts()
  const screws = products.find((p) => p.skuId === 'ss-self-tapping-screws')

  const stdRes = evaluateTariffMargin(screws, { minContributionRatePct: 15 })
  assert.equal(stdRes.antiDumpingWarning, true)
  assert.equal(stdRes.effectiveDutyRatePct, 31.2)
  assert.equal(stdRes.status, 'red')
  assert.equal(stdRes.standardMode.adjustedContributionRatePct, 14.73)
  assert.equal(stdRes.splitMode.totalDutyDeltaUsd, 748.8)
  assert.equal(stdRes.splitMode.sellerActualBenefitUsd, 374.4)

  const splitRes = evaluateTariffMargin(
    { ...screws, usWarehouseSplit: { ...screws.usWarehouseSplit, enabled: true } },
    { minContributionRatePct: 15, warningMarginBufferPct: 3 }
  )
  assert.equal(splitRes.active.adjustedContributionRatePct, 16.75)
  assert.equal(splitRes.status, 'yellow')
  assert.equal(splitRes.antiDumpingWarning, true)
})

test('Module 2 — Buyer Scoring reacts to tariff escalation & NEVER promotes over-SME-cap buyers', async () => {
  const bundle = resolveConnector('mock')
  const buyers = await bundle.market.listBuyers('socket-wrench-set')

  const baseScores = scoreBuyers(buyers, {
    thresholds: { minContributionRatePct: 15, maxAnnualContainers: 24 },
    tariffContext: { extraDutyPct: 15, activeContributionRatePct: 18, sellerDutySharePct: 50, splitEnabled: false },
  })
  const topEligible = pickTopEligibleBuyer(baseScores)
  assert.ok(topEligible && ['hw-b1', 'hw-b2'].includes(topEligible.buyerId))
  assert.equal(topEligible.eligibleForPriority, true)

  const whale = baseScores.find((b) => b.buyerId === 'hw-b5')
  assert.equal(whale.whaleWarning, true)
  assert.equal(whale.eligibleForPriority, false)
  assert.equal(whale.status, 'red')

  // Counter-example: When ALL buyers exceed maxAnnualContainers (e.g. cap = 5),
  // ZERO buyer may be eligible for priority recommendation (pickTopEligibleBuyer returns null)!
  const allOverCap = scoreBuyers(buyers, {
    thresholds: { minContributionRatePct: 15, maxAnnualContainers: 5 },
    tariffContext: { extraDutyPct: 15, activeContributionRatePct: 18, sellerDutySharePct: 50, splitEnabled: false },
  })
  assert.equal(allOverCap.every((b) => b.whaleWarning && !b.eligibleForPriority), true)
  assert.equal(pickTopEligibleBuyer(allOverCap), null)

  // Escalating tariff & breaching contribution redline shifts tariffPain and pitch
  const highTariff = scoreBuyers(buyers, {
    thresholds: { minContributionRatePct: 15, maxAnnualContainers: 24 },
    tariffContext: { extraDutyPct: 35, activeContributionRatePct: 11, sellerDutySharePct: 60, splitEnabled: true },
  })
  const b1Base = baseScores.find((b) => b.buyerId === 'hw-b1')
  const b1High = highTariff.find((b) => b.buyerId === 'hw-b1')
  assert.ok(b1High.breakdown.tariffPain > b1Base.breakdown.tariffPain)
  assert.match(b1High.entryRecommendation.zh, /低於調整後貢獻率紅線/)
})

test('Module 3 — Strict calendar date validation, duplicate orderId dedup, same-day shipment guardrail & dynamic refDate', () => {
  // Nonexistent calendar dates MUST fail validation
  assert.equal(isValidIsoCalendarDate('2026-02-30'), false)
  assert.equal(isValidIsoCalendarDate('2026-04-31'), false)
  assert.equal(isValidIsoCalendarDate('2026-13-01'), false)
  assert.equal(isValidIsoCalendarDate('2024-02-29'), true) // leap year valid
  assert.equal(isValidIsoCalendarDate('2026-02-29'), false) // non-leap year invalid
  assert.equal(
    validateOrderRecord({
      orderId: 'BAD-1',
      buyerId: 'b1',
      buyerAlias: 'Test',
      skuId: 's1',
      productName: 'Test',
      shipDate: '2026-02-30',
      quantity: 100,
      unitPriceUsd: 10,
    }).valid,
    false
  )

  // Duplicate orderIds AND same-day distinct shipments MUST NEVER fabricate a 1-day reorder cycle!
  const edgeOrders = [
    { orderId: 'DUP-1', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 's1', productName: 'Wrench', shipDate: '2026-10-01', quantity: 100, unitPriceUsd: 20 },
    { orderId: 'DUP-1', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 's1', productName: 'Wrench', shipDate: '2026-10-01', quantity: 100, unitPriceUsd: 20 }, // exact duplicate
    { orderId: 'SAME-2', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 's1', productName: 'Wrench', shipDate: '2026-10-01', quantity: 200, unitPriceUsd: 20 }, // same day, different order
    { orderId: 'BAD-DATE', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 's1', productName: 'Wrench', shipDate: '2026-02-30', quantity: 100, unitPriceUsd: 20 }, // nonexistent date
  ]
  const res = analyzeReorders(edgeOrders, { overdueAlertDays: 15 }, '2026-12-28')
  assert.equal(res.length, 1)
  assert.equal(res[0].orderCount, 2) // DUP-1 deduplicated, BAD-DATE ignored
  assert.equal(res[0].distinctShipDateCount, 1)
  assert.equal(res[0].avgCycleDays, null, 'Same-day shipments must NEVER fabricate a 1-day reorder cycle')
  assert.equal(res[0].overdueDays, 0)
  assert.equal(res[0].priority, 'baseline')

  // Same-day shipments + a second distinct date 60 days later => true 60-day cycle (not skewed by same-day orders!)
  const mixedDates = [
    ...edgeOrders.slice(0, 3),
    { orderId: 'NEXT-3', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 's1', productName: 'Wrench', shipDate: '2026-11-30', quantity: 150, unitPriceUsd: 20 },
  ]
  const res2 = analyzeReorders(mixedDates, { overdueAlertDays: 15 }, '2026-12-28')
  assert.equal(res2[0].distinctShipDateCount, 2)
  assert.equal(res2[0].avgCycleDays, 60)
  assert.equal(res2[0].overdueDays, 0)

  // Dynamic default referenceDate works without hardcoding & rejects invalid referenceDate
  assert.throws(() => analyzeReorders(mixedDates, {}, '2026-02-30'), RangeError)
  const dynamicRes = analyzeReorders(mixedDates, { overdueAlertDays: 15 })
  assert.equal(dynamicRes.length, 1)
  assert.equal(isValidIsoCalendarDate(todayIsoDate()), true)
})

test('Module 3 — MockProvider baseline reorder overdue sensitivity & cross-sell radar', async () => {
  const bundle = resolveConnector('mock')
  const [products, buyers, orders] = await Promise.all([
    bundle.market.listProducts(),
    bundle.market.listBuyers(),
    bundle.orders.listOrders(),
  ])

  const reorders15 = analyzeReorders(orders, { overdueAlertDays: 15 }, '2026-12-28')
  assert.equal(reorders15.filter((r) => r.priority === 'high').length, 3)

  const reorders7 = analyzeReorders(orders, { overdueAlertDays: 7 }, '2026-12-28')
  assert.equal(reorders7.filter((r) => r.priority === 'high').length, 4)

  const crossSell = detectCrossSellOpportunities(orders, buyers, products, { maxAnnualContainers: 24 })
  assert.ok(crossSell.some((c) => c.targetBuyerId === 'hw-b2' && c.recommendedSkuId === 'socket-wrench-set'))
  assert.equal(crossSell.some((c) => c.targetBuyerId === 'hw-b5'), false)
})

test('Module 4 — LocalFileProvider strict isolation (NEVER falls back to MockProvider) & CSV edge cases', async () => {
  // Orders-only import MUST NOT fall back to MockProvider buyers
  const parsedOrders = parseLocalImport(SAMPLE_ORDERS_CSV, 'auto')
  assert.equal(parsedOrders.kind, 'orders')
  assert.equal(parsedOrders.records.length, 4)
  assert.equal(parsedOrders.errors.length, 0)

  const ordersOnlyBundle = resolveConnector('local-file', {
    localData: { orders: parsedOrders.records, fileName: 'orders-only.csv' },
  })
  assert.equal(ordersOnlyBundle.sourceMeta.orders, 'local-import')
  assert.equal(ordersOnlyBundle.sourceMeta.buyers, 'missing')
  assert.deepEqual(await ordersOnlyBundle.market.listBuyers(), [])
  assert.equal((await ordersOnlyBundle.orders.listOrders()).length, 4)

  // Buyers-only import MUST NOT fall back to MockProvider orders
  const parsedBuyers = parseLocalImport(SAMPLE_BUYERS_CSV, 'auto')
  assert.equal(parsedBuyers.kind, 'buyers')
  assert.equal(parsedBuyers.records.length, 2)
  const buyersOnlyBundle = resolveConnector('local-file', {
    localData: { buyers: parsedBuyers.records, fileName: 'buyers-only.csv' },
  })
  assert.equal(buyersOnlyBundle.sourceMeta.buyers, 'local-import')
  assert.equal(buyersOnlyBundle.sourceMeta.orders, 'missing')
  assert.deepEqual(await buyersOnlyBundle.orders.listOrders(), [])
  assert.equal((await buyersOnlyBundle.market.listBuyers()).length, 2)

  // Reject nonexistent date & duplicate orderId in CSV import
  const badCsv = [
    'orderId,buyerId,skuId,productName,shipDate,quantity,unitPriceUsd',
    'O-1,b1,s1,Test,2026-02-30,100,15',
    'O-2,b1,s1,Test,2026-08-01,100,15',
    'O-2,b1,s1,Test,2026-08-01,100,15',
  ].join('\n')
  const parsedBad = parseLocalImport(badCsv, 'orders')
  assert.equal(parsedBad.records.length, 1)
  assert.equal(parsedBad.errors.length, 2)
  assert.deepEqual(parsedBad.duplicateOrderIds, ['O-2'])

  // ExternalAPIProvider adapter with injected fetchImpl and RAM-only API key
  setSessionApiKey('demo-token-123')
  assert.equal(hasSessionApiKey(), true)
  const calls = []
  const ext = resolveConnector('external-api', {
    apiSettings: {
      marketEndpoint: 'https://api.example.test/v1/market',
      tariffEndpoint: 'https://api.example.test/v1/tariff',
      fxEndpoint: 'https://api.example.test/v1/fx',
      ordersEndpoint: 'https://api.example.test/v1/orders',
      authHeader: 'Authorization',
      timeoutMs: 3000,
    },
    fetchImpl: async (url, init) => {
      calls.push({ url, auth: init.headers.Authorization })
      return { ok: true, json: async () => ({ pair: 'USD/TWD', rate: 31.5, asOf: '2026-12-28', isDemo: false }) }
    },
  })
  const fx = await ext.fx.getSpotRate()
  assert.equal(fx.rate, 31.5)
  assert.equal(calls[0].auth, 'Bearer demo-token-123')
  clearSessionApiKey()
  assert.equal(hasSessionApiKey(), false)
})
