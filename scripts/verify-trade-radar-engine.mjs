import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import {
  dedupeOrderRecords,
  isValidIsoCalendarDate,
  todayIsoDate,
  validateBuyerRecord,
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
  analyzeReordersWithMeta,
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

  const baseRes = evaluateTariffMargin(wrench, { minContributionRatePct: 15, warningMarginBufferPct: 3 })
  assert.equal(baseRes.effectiveDutyRatePct, 24)
  assert.equal(baseRes.standardMode.adjustedContributionRatePct, 17.21)
  assert.equal(baseRes.standardMode.orderContributionUsd, 2410)
  assert.equal(baseRes.status, 'yellow')
  assert.equal(baseRes.splitMode.requiresBrokerReview, true)
  assert.equal(baseRes.splitMode.totalDutyDeltaUsd, 456)
  assert.equal(baseRes.splitMode.sellerActualBenefitUsd, 228)
  assert.equal(baseRes.splitMode.buyerDutyBenefitUsd, 228)
  assert.equal(baseRes.splitMode.adjustedContributionRatePct, 18.84)

  // Buyer pays 100% duty (0/100): total duty delta is still $456, seller actual benefit MUST be $0
  const buyerPaysAll = evaluateTariffMargin({ ...wrench, sellerDutySharePct: 0 })
  assert.equal(buyerPaysAll.splitMode.totalDutyDeltaUsd, 456)
  assert.equal(buyerPaysAll.splitMode.sellerActualBenefitUsd, 0)
  assert.equal(buyerPaysAll.splitMode.contributionLiftPct, 0)

  const splitRes = evaluateTariffMargin(
    { ...wrench, usWarehouseSplit: { ...wrench.usWarehouseSplit, enabled: true } },
    { minContributionRatePct: 15, warningMarginBufferPct: 3 }
  )
  assert.equal(splitRes.activeModeKey, 'split')
  assert.equal(splitRes.active.adjustedContributionRatePct, 18.84)
  assert.equal(splitRes.status, 'green')

  // TWD appreciation (32.0 -> 29.5)
  const strongTwdRes = evaluateTariffMargin(
    { ...wrench, fxRateTwdPerUsd: 29.5 },
    { minContributionRatePct: 15, warningMarginBufferPct: 3 }
  )
  assert.equal(strongTwdRes.twdCostAnchor.mfgCostTwd, 432)
  assert.equal(strongTwdRes.twdCostAnchor.preExportCostTwd, 38.4)
  assert.equal(strongTwdRes.active.adjustedContributionRatePct, 12.77)
  assert.equal(strongTwdRes.status, 'red')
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

test('Module 2 — Buyer Scoring reacts to tariff escalation, excludes whales, and NEVER fabricates blank buyer fields', async () => {
  const bundle = resolveConnector('mock')
  const buyers = await bundle.market.listBuyers('socket-wrench-set')

  const baseScores = scoreBuyers(buyers, {
    thresholds: { minContributionRatePct: 15, maxAnnualContainers: 24 },
    tariffContext: { extraDutyPct: 15, activeContributionRatePct: 18, sellerDutySharePct: 50, splitEnabled: false },
  })
  const topEligible = pickTopEligibleBuyer(baseScores)
  assert.ok(topEligible && ['hw-b1', 'hw-b2'].includes(topEligible.buyerId))

  // All over SME cap => pickTopEligibleBuyer MUST return null
  const allOverCap = scoreBuyers(buyers, {
    thresholds: { minContributionRatePct: 15, maxAnnualContainers: 5 },
    tariffContext: { extraDutyPct: 15, activeContributionRatePct: 18, sellerDutySharePct: 50, splitEnabled: false },
  })
  assert.equal(pickTopEligibleBuyer(allOverCap), null)

  // Round-2 Counter-example: Blank buyer fields in CSV MUST stay null (NEVER 0, 60, 75, flat, or medium)
  const incompleteCsv = [
    'buyerId,companyAlias,region,channelRole,chinaImportSharePct,chinaImportTrend,estAnnualContainers,avgReorderCycleDays,categoryOverlapPct,priceTolerance,skuTags',
    'inc-1,Sparse Hardware LLC,US South,,,,,,,,socket-wrench-set',
  ].join('\n')
  const parsed = parseLocalImport(incompleteCsv, 'buyers')
  assert.equal(parsed.records.length, 1)
  assert.equal(parsed.incompleteBuyerCount, 1)
  assert.equal(parsed.records[0].chinaImportSharePct, null)
  assert.equal(parsed.records[0].estAnnualContainers, null)
  assert.equal(parsed.records[0].avgReorderCycleDays, null)
  assert.equal(parsed.records[0].categoryOverlapPct, null)
  assert.equal(parsed.records[0].chinaImportTrend, null)
  assert.equal(parsed.records[0].priceTolerance, null)
  assert.equal(parsed.records[0].channelRole, null)

  const check = validateBuyerRecord(parsed.records[0], { allowIncomplete: true })
  assert.equal(check.valid, true)
  assert.equal(check.complete, false)
  assert.equal(check.missingFields.length, 7)

  const scoredIncomplete = scoreBuyers(parsed.records)
  assert.equal(scoredIncomplete[0].incomplete, true)
  assert.equal(scoredIncomplete[0].totalScore, null, 'Incomplete buyer MUST NOT receive an official numeric score')
  assert.equal(scoredIncomplete[0].eligibleForPriority, false)
  assert.equal(pickTopEligibleBuyer(scoredIncomplete), null)
})

test('Module 3 — Unified PO/SKU/date dedupe keeps multi-SKU & split shipments, quarantines conflicts, and enforces calendar dates', () => {
  assert.equal(isValidIsoCalendarDate('2026-02-30'), false)
  assert.equal(isValidIsoCalendarDate('2026-04-31'), false)
  assert.equal(isValidIsoCalendarDate('2024-02-29'), true)
  assert.equal(isValidIsoCalendarDate('2026-02-29'), false)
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

  // Round-2 Counter-example 1: Same PO with TWO different SKUs + split shipment on different dates + exact duplicate + content conflict
  const multiPoOrders = [
    // Same PO, SKU A, split shipment 1
    { orderId: 'PO-900', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-08-01', quantity: 200, unitPriceUsd: 28, specNotes: 'lot 1' },
    // Exact duplicate of above -> collapsed to 1
    { orderId: 'PO-900', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-08-01', quantity: 200, unitPriceUsd: 28, specNotes: 'lot 1' },
    // Same PO, SKU A, split shipment 2 (45 days later) -> MUST BE KEPT!
    { orderId: 'PO-900', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-09-15', quantity: 300, unitPriceUsd: 28, specNotes: 'lot 2' },
    // Same PO, SKU B on same date -> MUST BE KEPT!
    { orderId: 'PO-900', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'ss-self-tapping-screws', productName: 'Screws', specGroup: 'G2', shipDate: '2026-08-01', quantity: 500, unitPriceUsd: 18.5, specNotes: '304SS' },
    // Conflicting duplicate on PO-901 (same PO/buyer/SKU/date, DIFFERENT qty & price) -> QUARANTINED!
    { orderId: 'PO-901', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'bathroom-faucet', productName: 'Faucet', specGroup: 'G3', shipDate: '2026-09-01', quantity: 100, unitPriceUsd: 46, specNotes: 'v1' },
    { orderId: 'PO-901', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'bathroom-faucet', productName: 'Faucet', specGroup: 'G3', shipDate: '2026-09-01', quantity: 150, unitPriceUsd: 44, specNotes: 'v2' },
  ]

  const deduped = dedupeOrderRecords(multiPoOrders)
  assert.equal(deduped.records.length, 3, 'Must keep both SKUs and split shipment while quarantining conflict')
  assert.equal(deduped.exactDuplicates.length, 1)
  assert.equal(deduped.conflicts.length, 1)
  assert.equal(deduped.conflicts[0].orderId, 'PO-901')

  // Verify Reorder engine uses the exact same dedupe & produces true 45-day cycle on split shipments
  const meta = analyzeReordersWithMeta(multiPoOrders, { overdueAlertDays: 15 }, '2026-12-28')
  assert.equal(meta.conflicts.length, 1)
  assert.equal(meta.items.length, 2) // wrench + screws (faucet quarantined due to conflict!)
  const wrenchRow = meta.items.find((i) => i.skuId === 'socket-wrench-set')
  assert.equal(wrenchRow.avgCycleDays, 45)
  assert.equal(wrenchRow.totalQuantity, 500)
  const screwRow = meta.items.find((i) => i.skuId === 'ss-self-tapping-screws')
  assert.ok(screwRow, 'Second SKU under same PO must be preserved')

  // Same-day distinct POs NEVER fabricate a 1-day cycle
  const sameDay = [
    { orderId: 'SD-1', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 's1', productName: 'Wrench', shipDate: '2026-10-01', quantity: 100, unitPriceUsd: 20 },
    { orderId: 'SD-2', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 's1', productName: 'Wrench', shipDate: '2026-10-01', quantity: 200, unitPriceUsd: 20 },
  ]
  const sdRes = analyzeReorders(sameDay, { overdueAlertDays: 15 }, '2026-12-28')
  assert.equal(sdRes[0].avgCycleDays, null)
  assert.equal(sdRes[0].overdueDays, 0)
  assert.equal(sdRes[0].priority, 'baseline')
})

test('Module 3 — Shipments AFTER referenceDate are isolated into scheduled[] and NEVER mask overdue alerts or enter cross-sell', () => {
  // Buyer b1 has historical 60-day cadence (2026-06-01 -> 2026-08-01 -> 2026-10-01 => 88d elapsed on 2026-12-28 => 27d OVERDUE RED!)
  // PLUS a future scheduled shipment on 2027-02-01.
  // Buyer b2 has ONLY a future scheduled shipment on 2027-02-10 for SKU B (must NOT become cross-sell evidence!).
  const orders = [
    { orderId: 'H-1', buyerId: 'b1', buyerAlias: 'Overdue Corp', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-06-01', quantity: 400, unitPriceUsd: 28, specNotes: 'hist 1' },
    { orderId: 'H-2', buyerId: 'b1', buyerAlias: 'Overdue Corp', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-08-01', quantity: 400, unitPriceUsd: 28, specNotes: 'hist 2' },
    { orderId: 'H-3', buyerId: 'b1', buyerAlias: 'Overdue Corp', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-10-01', quantity: 400, unitPriceUsd: 28, specNotes: 'hist 3' },
    { orderId: 'FUT-1', buyerId: 'b1', buyerAlias: 'Overdue Corp', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2027-02-01', quantity: 999, unitPriceUsd: 28, specNotes: 'planned' },
    { orderId: 'FUT-2', buyerId: 'b2', buyerAlias: 'Future Peer', skuId: 'ss-self-tapping-screws', productName: 'Screws', specGroup: 'G2', shipDate: '2027-02-10', quantity: 800, unitPriceUsd: 18.5, specNotes: 'future only' },
  ]
  const buyers = [
    { buyerId: 'b1', companyAlias: 'Overdue Corp', region: 'US', channelRole: 'regional_wholesaler', chinaImportSharePct: 60, chinaImportTrend: 'declining', estAnnualContainers: 10, avgReorderCycleDays: 60, categoryOverlapPct: 90, priceTolerance: 'high', skuTags: ['socket-wrench-set', 'ss-self-tapping-screws'], specGroups: ['G1', 'G2'] },
    { buyerId: 'b2', companyAlias: 'Future Peer', region: 'US', channelRole: 'regional_wholesaler', chinaImportSharePct: 60, chinaImportTrend: 'declining', estAnnualContainers: 10, avgReorderCycleDays: 60, categoryOverlapPct: 90, priceTolerance: 'high', skuTags: ['ss-self-tapping-screws'], specGroups: ['G2'] },
  ]
  const products = [
    { skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1' },
    { skuId: 'ss-self-tapping-screws', productName: 'Screws', specGroup: 'G2' },
  ]

  const meta = analyzeReordersWithMeta(orders, { overdueAlertDays: 15 }, '2026-12-28')
  // Only b1 historical row appears in items; future-only b2 is strictly in scheduled[]
  assert.equal(meta.items.length, 1)
  assert.equal(meta.scheduled.length, 2)
  assert.equal(meta.items[0].lastShipDate, '2026-10-01', 'Future shipDate must NOT overwrite lastShipDate')
  assert.equal(meta.items[0].totalQuantity, 1200, 'Future quantity (999) must NOT enter historical totalQuantity')
  assert.equal(meta.items[0].avgCycleDays, 61, 'Future date must NOT alter historical reorder cadence')
  assert.equal(meta.items[0].overdueDays, 27, 'Future scheduled shipment must NOT mask overdue alert')
  assert.equal(meta.items[0].priority, 'high')
  assert.equal(meta.items[0].status, 'red')
  assert.equal(meta.items[0].nextScheduledDate, '2027-02-01')

  // Cross-sell MUST NOT use FUT-2 (after referenceDate) as peer evidence!
  const cross = detectCrossSellOpportunities(orders, buyers, products, { maxAnnualContainers: 24 }, '2026-12-28')
  assert.equal(cross.length, 0, 'Future shipment must NEVER generate cross-sell evidence')

  // Dynamic default referenceDate works without error
  assert.equal(isValidIsoCalendarDate(todayIsoDate()), true)
  assert.throws(() => analyzeReordersWithMeta(orders, {}, '2026-02-30'), RangeError)
})

test('Module 4 — LocalFileProvider strict isolation, shared CSV conflict detection & ExternalAPIProvider adapter', async () => {
  const parsedOrders = parseLocalImport(SAMPLE_ORDERS_CSV, 'auto')
  assert.equal(parsedOrders.kind, 'orders')
  assert.equal(parsedOrders.records.length, 4)

  const ordersOnlyBundle = resolveConnector('local-file', {
    localData: { orders: parsedOrders.records, fileName: 'orders-only.csv' },
  })
  assert.equal(ordersOnlyBundle.sourceMeta.buyers, 'missing')
  assert.deepEqual(await ordersOnlyBundle.market.listBuyers(), [])

  const parsedBuyers = parseLocalImport(SAMPLE_BUYERS_CSV, 'auto')
  const buyersOnlyBundle = resolveConnector('local-file', {
    localData: { buyers: parsedBuyers.records, fileName: 'buyers-only.csv' },
  })
  assert.equal(buyersOnlyBundle.sourceMeta.orders, 'missing')
  assert.deepEqual(await buyersOnlyBundle.orders.listOrders(), [])

  // CSV with same PO multi-SKU + exact duplicate + conflicting row + invalid date
  const mixedCsv = [
    'orderId,buyerId,buyerAlias,skuId,productName,shipDate,quantity,unitPriceUsd',
    'PO-1,b1,Alpha,sku-a,Wrench,2026-08-01,100,28',
    'PO-1,b1,Alpha,sku-b,Screws,2026-08-01,200,18.5', // same PO, different SKU -> KEEP
    'PO-1,b1,Alpha,sku-a,Wrench,2026-08-01,100,28', // exact duplicate -> COLLAPSE
    'PO-2,b1,Alpha,sku-a,Wrench,2026-09-01,100,28',
    'PO-2,b1,Alpha,sku-a,Wrench,2026-09-01,120,27', // conflict -> QUARANTINE
    'PO-3,b1,Alpha,sku-a,Wrench,2026-02-30,100,28', // invalid date -> REJECT
  ].join('\n')
  const parsedMixed = parseLocalImport(mixedCsv, 'orders')
  assert.equal(parsedMixed.records.length, 2)
  assert.equal(parsedMixed.exactDuplicates.length, 1)
  assert.equal(parsedMixed.conflicts.length, 1)
  assert.equal(parsedMixed.conflicts[0].orderId, 'PO-2')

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
