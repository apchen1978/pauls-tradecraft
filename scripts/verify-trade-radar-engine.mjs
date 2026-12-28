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
import { DEMO_REFERENCE_DATE } from '../public/prototype/trade-radar/services/dataConnectors/mock-provider.js'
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
  hasSubstantiveSpecEvidence,
} from '../public/prototype/trade-radar/engine/reorder-radar-engine.js'
import {
  PROFILE_SCHEMA_VERSION,
  checkVolumeDimensionCompatibility,
  getIndustryProfile,
  normalizeIndustryId,
} from '../public/prototype/trade-radar/engine/industry-profiles.js'
import {
  DEFAULT_WALLPAPER_CASE,
  WALLPAPER_DEMO_BUYERS,
  WALLPAPER_DEMO_ORDERS,
  WALLPAPER_DEMO_REFERENCE_DATE,
  annotateWallpaperReorderCadence,
  evaluateWallpaperReserve,
  scoreWallpaperBuyers,
  validateWallpaperReserveInput,
} from '../public/prototype/trade-radar/engine/wallpaper-reserve-engine.js'
import {
  SAMPLE_WALLPAPER_BUYERS_CSV,
  SAMPLE_WALLPAPER_ORDERS_CSV,
} from '../public/prototype/trade-radar/services/dataConnectors/local-file-provider.js'

test('Schema JSON parses cleanly and defines ERP order fields & core contracts', () => {
  const schemaPath = resolve('public/prototype/trade-radar/schemas/diagnostic.schema.json')
  const schema = JSON.parse(readFileSync(schemaPath, 'utf8'))
  for (const key of ['OwnerThresholds', 'TariffMarginInput', 'BuyerDiagnosticRecord', 'HistoricalOrderRecord', 'ExternalAPIConfig']) {
    assert.ok(schema.$defs?.[key], `Missing $defs.${key}`)
  }
  const orderProps = schema.$defs.HistoricalOrderRecord.properties
  assert.ok(orderProps.orderDate && orderProps.lineNo && orderProps.shipmentId)
})

test('MockProvider returns Taiwan hardware demo products, buyers, fixed DEMO_REFERENCE_DATE, tariffs, FX, and orders', async () => {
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
  assert.equal(bundle.defaultReferenceDate, DEMO_REFERENCE_DATE)
  assert.ok(buyers.length >= 6)
  assert.ok(orders.length >= 17)
  assert.equal(fx.rate, 32.0)
  const screwTariff = await bundle.tariff.getRates('7318.14.10')
  assert.equal(screwTariff.antiDumpingFlag, true)
})

test('Module 1 — Socket Wrench Set & Screws: hypothetical split separates total duty delta vs seller actual benefit & TWD FX erosion', async () => {
  const bundle = resolveConnector('mock')
  const products = await bundle.market.listProducts()
  const wrench = products.find((p) => p.skuId === 'socket-wrench-set')
  const screws = products.find((p) => p.skuId === 'ss-self-tapping-screws')

  const baseRes = evaluateTariffMargin(wrench, { minContributionRatePct: 15, warningMarginBufferPct: 3 })
  assert.equal(baseRes.standardMode.adjustedContributionRatePct, 17.21)
  assert.equal(baseRes.splitMode.requiresBrokerReview, true)
  assert.equal(baseRes.splitMode.totalDutyDeltaUsd, 456)
  assert.equal(baseRes.splitMode.sellerActualBenefitUsd, 228)

  const buyerPaysAll = evaluateTariffMargin({ ...wrench, sellerDutySharePct: 0 })
  assert.equal(buyerPaysAll.splitMode.totalDutyDeltaUsd, 456)
  assert.equal(buyerPaysAll.splitMode.sellerActualBenefitUsd, 0)

  const strongTwdRes = evaluateTariffMargin({ ...wrench, fxRateTwdPerUsd: 29.5 })
  assert.equal(strongTwdRes.active.adjustedContributionRatePct, 12.77)
  assert.equal(strongTwdRes.status, 'red')

  const screwRes = evaluateTariffMargin(screws, { minContributionRatePct: 15 })
  assert.equal(screwRes.antiDumpingWarning, true)
  assert.equal(screwRes.status, 'red')
  assert.equal(screwRes.splitMode.totalDutyDeltaUsd, 748.8)
  assert.equal(screwRes.splitMode.sellerActualBenefitUsd, 374.4)
})

test('Module 2 — Buyer Scoring excludes whales and NEVER fabricates blank buyer fields', async () => {
  const bundle = resolveConnector('mock')
  const buyers = await bundle.market.listBuyers('socket-wrench-set')

  const allOverCap = scoreBuyers(buyers, { thresholds: { maxAnnualContainers: 5 } })
  assert.equal(pickTopEligibleBuyer(allOverCap), null)

  const incompleteCsv = [
    'buyerId,companyAlias,region,channelRole,chinaImportSharePct,chinaImportTrend,estAnnualContainers,avgReorderCycleDays,categoryOverlapPct,priceTolerance,skuTags',
    'inc-1,Sparse Hardware LLC,US South,,,,,,,,socket-wrench-set',
  ].join('\n')
  const parsed = parseLocalImport(incompleteCsv, 'buyers')
  assert.equal(parsed.records.length, 1)
  assert.equal(parsed.records[0].chinaImportSharePct, null)
  assert.equal(parsed.records[0].avgReorderCycleDays, null)
  assert.equal(parsed.records[0].categoryOverlapPct, null)
  assert.equal(validateBuyerRecord(parsed.records[0], { allowIncomplete: true }).complete, false)

  const scored = scoreBuyers(parsed.records)
  assert.equal(scored[0].incomplete, true)
  assert.equal(scored[0].totalScore, null)
  assert.equal(pickTopEligibleBuyer(scored), null)
})

test('Module 3 (Round 3 #1 & #2) — Same PO split across 2 consecutive days counts as ONE purchase (no 1-day cycle or fake overdue); orderDate vs estimated first shipDate; lineNo/shipmentId kept', () => {
  // Counter-example 1: ONE PO split across 2026-09-01 & 2026-09-02 (1 day apart!)
  const singlePoSplit = [
    { orderId: 'PO-700', shipmentId: 'SHP-A', lineNo: '1', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-09-01', quantity: 200, unitPriceUsd: 28 },
    { orderId: 'PO-700', shipmentId: 'SHP-B', lineNo: '1', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-09-02', quantity: 300, unitPriceUsd: 28 },
  ]
  const meta1 = analyzeReordersWithMeta(singlePoSplit, { overdueAlertDays: 15 }, '2026-12-28')
  assert.equal(meta1.items.length, 1)
  assert.equal(meta1.items[0].shipmentLineCount, 2, 'Both split shipment lines must be preserved')
  assert.equal(meta1.items[0].totalQuantity, 500, 'Total quantity sums both split shipments')
  assert.equal(meta1.items[0].poCount, 1, 'Same PO must count as ONE purchase event')
  assert.equal(meta1.items[0].avgCycleDays, null, 'Single PO split across 2 days MUST NOT create a 1-day reorder cycle')
  assert.equal(meta1.items[0].overdueDays, 0, 'Single PO split across 2 days MUST NOT trigger fake overdue alert')
  assert.equal(meta1.items[0].priority, 'baseline')

  // Counter-example 2: Same PO + same SKU + same shipDate with DIFFERENT lineNo / shipmentId -> BOTH retained (not conflict!)
  const sameDaySubLines = [
    { orderId: 'PO-701', lineNo: '10', shipmentId: 'C1', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-09-01', quantity: 100, unitPriceUsd: 28 },
    { orderId: 'PO-701', lineNo: '20', shipmentId: 'C2', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-09-01', quantity: 150, unitPriceUsd: 27.5 },
  ]
  const dedupedSub = dedupeOrderRecords(sameDaySubLines)
  assert.equal(dedupedSub.records.length, 2)
  assert.equal(dedupedSub.conflicts.length, 0)

  // Counter-example 3: Distinct POs WITH orderDate -> exact order_date cadence (cycleEstimated: false)
  const withOrderDate = [
    { orderId: 'PO-801', orderDate: '2026-07-01', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-07-20', quantity: 200, unitPriceUsd: 28 },
    { orderId: 'PO-801', orderDate: '2026-07-01', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-07-25', quantity: 300, unitPriceUsd: 28 },
    { orderId: 'PO-802', orderDate: '2026-09-01', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-09-18', quantity: 500, unitPriceUsd: 28 },
  ]
  const metaOrderDate = analyzeReordersWithMeta(withOrderDate, { overdueAlertDays: 15 }, '2026-12-28')
  assert.equal(metaOrderDate.items[0].poCount, 2)
  assert.equal(metaOrderDate.items[0].shipmentLineCount, 3)
  assert.equal(metaOrderDate.items[0].cycleBasis, 'order_date')
  assert.equal(metaOrderDate.items[0].cycleEstimated, false)
  assert.equal(metaOrderDate.items[0].avgCycleDays, 62) // 2026-07-01 -> 2026-09-01

  // Counter-example 4: Distinct POs WITHOUT orderDate -> estimated from each PO's FIRST shipDate (cycleEstimated: true)
  const noOrderDate = [
    { orderId: 'PO-811', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-08-01', quantity: 200, unitPriceUsd: 28 },
    { orderId: 'PO-811', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-08-05', quantity: 300, unitPriceUsd: 28 },
    { orderId: 'PO-812', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-10-01', quantity: 500, unitPriceUsd: 28 },
  ]
  const metaEst = analyzeReordersWithMeta(noOrderDate, { overdueAlertDays: 15 }, '2026-12-28')
  assert.equal(metaEst.items[0].poCount, 2)
  assert.equal(metaEst.items[0].cycleBasis, 'estimated_from_first_ship')
  assert.equal(metaEst.items[0].cycleEstimated, true)
  assert.equal(metaEst.items[0].avgCycleDays, 61) // 2026-08-01 -> 2026-10-01
})

test('Module 3 (Round 3 #3) — Rows missing PO number are quarantined in missingPoRows[] and NEVER auto-numbered into fake POs', () => {
  const missingPoCsv = [
    'orderId,buyerId,buyerAlias,skuId,productName,shipDate,quantity,unitPriceUsd',
    ',b1,Alpha,socket-wrench-set,Wrench,2026-07-01,200,28',
    ',b1,Alpha,socket-wrench-set,Wrench,2026-09-01,250,28',
    'PO-REAL-1,b1,Alpha,socket-wrench-set,Wrench,2026-10-01,300,28',
  ].join('\n')

  const parsed = parseLocalImport(missingPoCsv, 'orders')
  assert.equal(parsed.records.length, 1, 'Only the row with a real PO enters formal records')
  assert.equal(parsed.records[0].orderId, 'PO-REAL-1')
  assert.equal(parsed.missingPoRows.length, 2, 'Two blank-PO rows must be held for manual review')

  // Even if passed directly to reorder engine, blank-PO rows are still quarantined
  const directMeta = analyzeReordersWithMeta(
    [
      { orderId: '', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-07-01', quantity: 200, unitPriceUsd: 28 },
      { orderId: '', buyerId: 'b1', buyerAlias: 'Alpha', skuId: 'socket-wrench-set', productName: 'Wrench', shipDate: '2026-09-01', quantity: 250, unitPriceUsd: 28 },
    ],
    { overdueAlertDays: 15 },
    '2026-12-28'
  )
  assert.equal(directMeta.items.length, 0)
  assert.equal(directMeta.missingPoRows.length, 2)
})

test('Module 3 (Round 3 #4) — Cross-sell enforces evidence gate: missing channel/spec/buyer fields => lead_to_verify (never Ready to pitch)', () => {
  const orders = [
    { orderId: 'PO-1', buyerId: 'b-sparse', buyerAlias: 'Sparse Buyer', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: '', shipDate: '2026-09-01', quantity: 200, unitPriceUsd: 28, specNotes: '' },
    { orderId: 'PO-2', buyerId: 'b-peer', buyerAlias: 'Peer Buyer', skuId: 'ss-self-tapping-screws', productName: 'Screws', specGroup: '', shipDate: '2026-09-10', quantity: 500, unitPriceUsd: 18.5, specNotes: '' },
  ]
  const buyers = [
    { buyerId: 'b-sparse', companyAlias: 'Sparse Buyer', region: 'US', channelRole: null, chinaImportSharePct: null, chinaImportTrend: null, estAnnualContainers: null, avgReorderCycleDays: null, categoryOverlapPct: null, priceTolerance: null, skuTags: ['socket-wrench-set', 'ss-self-tapping-screws'], specGroups: [] },
    { buyerId: 'b-peer', companyAlias: 'Peer Buyer', region: 'US', channelRole: null, chinaImportSharePct: 60, chinaImportTrend: 'declining', estAnnualContainers: 10, avgReorderCycleDays: 60, categoryOverlapPct: 80, priceTolerance: 'high', skuTags: ['ss-self-tapping-screws'], specGroups: [] },
  ]
  const products = [
    { skuId: 'socket-wrench-set', productName: 'Wrench', productNameZh: '套筒扳手組', specGroup: 'G1' },
    { skuId: 'ss-self-tapping-screws', productName: 'Screws', productNameZh: '不鏽鋼螺絲', specGroup: 'G2' },
  ]

  const leads = detectCrossSellOpportunities(orders, buyers, products, { maxAnnualContainers: 24 }, '2026-12-28')
  assert.equal(leads.length, 1)
  assert.equal(leads[0].evidenceTier, 'lead_to_verify')
  assert.ok(leads[0].missingEvidence.includes('buyer_profile'))
  assert.ok(leads[0].missingEvidence.includes('channel_role'))
  assert.ok(leads[0].missingEvidence.includes('spec_evidence'))
  assert.doesNotMatch(leads[0].rationale.zh, /高度重疊|已驗證規格/)
  assert.doesNotMatch(leads[0].rationale.en, /Ready to pitch|proven export specs/i)

  // Contrast with complete MockProvider buyers & orders -> qualified proposals
  const mock = resolveConnector('mock')
  return Promise.all([mock.market.listProducts(), mock.market.listBuyers(), mock.orders.listOrders()]).then(
    ([mProds, mBuyers, mOrders]) => {
      const mCross = detectCrossSellOpportunities(mOrders, mBuyers, mProds, { maxAnnualContainers: 24 }, DEMO_REFERENCE_DATE)
      assert.ok(mCross.some((c) => c.evidenceTier === 'qualified'))
    }
  )
})

test('Module 3 — Shipments AFTER referenceDate are isolated into scheduled[] and NEVER mask overdue alerts or enter cross-sell', () => {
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
  assert.equal(meta.items.length, 1)
  assert.equal(meta.scheduled.length, 2)
  assert.equal(meta.items[0].lastShipDate, '2026-10-01')
  assert.equal(meta.items[0].totalQuantity, 1200)
  assert.equal(meta.items[0].overdueDays, 27)
  assert.equal(meta.items[0].priority, 'high')

  const cross = detectCrossSellOpportunities(orders, buyers, products, { maxAnnualContainers: 24 }, '2026-12-28')
  assert.equal(cross.length, 0)
  assert.equal(isValidIsoCalendarDate(todayIsoDate()), true)
  assert.throws(() => analyzeReordersWithMeta(orders, {}, '2026-02-30'), RangeError)
  assert.equal(analyzeReorders(orders, { overdueAlertDays: 15 }, '2026-12-28').length, 1)
})

test('Module 4 — Strict LocalFileProvider isolation, PO conflict quarantine, invalid orderDate rejection & ExternalAPIProvider adapter', async () => {
  const parsedOrders = parseLocalImport(SAMPLE_ORDERS_CSV, 'auto')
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

  // Validate invalid orderDate is rejected
  assert.equal(
    validateOrderRecord({
      orderId: 'PO-1',
      orderDate: '2026-02-30',
      buyerId: 'b1',
      buyerAlias: 'Alpha',
      skuId: 's1',
      productName: 'Wrench',
      shipDate: '2026-03-10',
      quantity: 100,
      unitPriceUsd: 28,
    }).valid,
    false
  )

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

test('Module 3 (Round 4 #1) — orderDate > shipDate and conflicting PO orderDates are quarantined and NEVER erase an 89-day RED overdue alert', () => {
  // Baseline buyer has 2 clean historical POs: 2026-06-02 -> 2026-08-01 (60-day cycle).
  // On 2026-12-28: 149 days elapsed - 60 = EXACTLY 89 days overdue (RED / high priority).
  const ordersWithAnomalies = [
    { orderId: 'PO-1', orderDate: '2026-06-02', buyerId: 'b89', buyerAlias: 'Overdue89 Corp', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-06-12', quantity: 400, unitPriceUsd: 28 },
    { orderId: 'PO-2', orderDate: '2026-08-01', buyerId: 'b89', buyerAlias: 'Overdue89 Corp', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-08-12', quantity: 400, unitPriceUsd: 28 },
    // Corrupted PO-3: orderDate (2026-12-20) > shipDate (2026-10-15) -> MUST BE QUARANTINED!
    { orderId: 'PO-3', orderDate: '2026-12-20', buyerId: 'b89', buyerAlias: 'Overdue89 Corp', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-10-15', quantity: 400, unitPriceUsd: 28 },
    // Conflicting orderDate on same buyer + same PO-4 across two shipment lines -> MUST BE QUARANTINED!
    { orderId: 'PO-4', orderDate: '2026-12-10', lineNo: '1', buyerId: 'b89', buyerAlias: 'Overdue89 Corp', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-12-25', quantity: 200, unitPriceUsd: 28 },
    { orderId: 'PO-4', orderDate: '2026-12-20', lineNo: '2', buyerId: 'b89', buyerAlias: 'Overdue89 Corp', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'G1', shipDate: '2026-12-25', quantity: 200, unitPriceUsd: 28 },
  ]

  const meta = analyzeReordersWithMeta(ordersWithAnomalies, { overdueAlertDays: 15 }, '2026-12-28')
  assert.equal(meta.dateAnomalies.length, 2)
  assert.ok(meta.dateAnomalies.some((a) => a.kind === 'order_after_ship' && a.orderId === 'PO-3'))
  assert.ok(meta.dateAnomalies.some((a) => a.kind === 'conflicting_order_dates' && a.orderId === 'PO-4'))
  assert.equal(meta.items.length, 1)
  assert.equal(meta.items[0].poCount, 2)
  assert.equal(meta.items[0].avgCycleDays, 60)
  assert.equal(meta.items[0].overdueDays, 89, 'Corrupted orderDate rows must NEVER erase the 89-day overdue alert')
  assert.equal(meta.items[0].status, 'red')
  assert.equal(meta.items[0].priority, 'high')
})

test('Module 3 (Round 4 #2) — Cross-sell requires ONE single qualified peer, rejects placeholder specs, and downgrades specGroup conflicts', () => {
  // Placeholder spec tokens must all fail substantive check
  for (const bad of ['', 'N/A', 'n/a', 'unknown', 'TBD', 'tbc', '待查', '無資料', '無', '—', 'pending']) {
    assert.equal(hasSubstantiveSpecEvidence(bad), false, `Placeholder "${bad}" must be rejected`)
  }
  assert.equal(hasSubstantiveSpecEvidence('AISI 304 passivated, 500h salt spray'), true)

  const products = [
    { skuId: 'socket-wrench-set', productName: 'Wrench', productNameZh: '套筒組', specGroup: 'CRV-HandTools-Pro' },
    { skuId: 'ss-self-tapping-screws', productName: 'Screws', productNameZh: '不鏽鋼螺絲', specGroup: '304SS-Fasteners-Pro' },
  ]
  const targetBuyer = {
    buyerId: 'b-target',
    companyAlias: 'Target SME Supply',
    region: 'US Midwest',
    channelRole: 'regional_wholesaler',
    chinaImportSharePct: 68,
    chinaImportTrend: 'declining',
    estAnnualContainers: 10,
    avgReorderCycleDays: 60,
    categoryOverlapPct: 92,
    priceTolerance: 'high',
    skuTags: ['socket-wrench-set', 'ss-self-tapping-screws'],
    specGroups: ['CRV-HandTools-Pro', '304SS-Fasteners-Pro'],
  }

  // Counter-example A: Stitched evidence across TWO peers — Peer A has SME channel/volume but placeholder spec ("TBD");
  // Peer B is a 68-container big-box whale with valid specNotes -> MUST NOT stitch into qualified!
  const stitchedBuyers = [
    targetBuyer,
    { ...targetBuyer, buyerId: 'b-peer-a', companyAlias: 'SME NoSpec Co', estAnnualContainers: 8 },
    { ...targetBuyer, buyerId: 'b-peer-b', companyAlias: 'Whale Spec Co', channelRole: 'national_big_box', estAnnualContainers: 68 },
  ]
  const stitchedOrders = [
    { orderId: 'PO-T1', buyerId: 'b-target', buyerAlias: 'Target SME Supply', skuId: 'socket-wrench-set', productName: 'Wrench', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-09-01', quantity: 500, unitPriceUsd: 28, specNotes: '72-tooth CR-V' },
    { orderId: 'PO-PA', buyerId: 'b-peer-a', buyerAlias: 'SME NoSpec Co', skuId: 'ss-self-tapping-screws', productName: 'Screws', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-09-05', quantity: 500, unitPriceUsd: 18.5, specNotes: 'TBD' },
    { orderId: 'PO-PB', buyerId: 'b-peer-b', buyerAlias: 'Whale Spec Co', skuId: 'ss-self-tapping-screws', productName: 'Screws', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-09-08', quantity: 5000, unitPriceUsd: 17.0, specNotes: 'AISI 304 passivated 500h' },
  ]
  const stitchedRes = detectCrossSellOpportunities(stitchedOrders, stitchedBuyers, products, { maxAnnualContainers: 24 }, '2026-12-28')
  const targetCrossA = stitchedRes.find((c) => c.targetBuyerId === 'b-target' && c.recommendedSkuId === 'ss-self-tapping-screws')
  assert.ok(targetCrossA)
  assert.equal(targetCrossA.evidenceTier, 'lead_to_verify', 'Must NOT stitch channel/volume from Peer A with specNotes from Whale Peer B')
  assert.ok(targetCrossA.missingEvidence.includes('peer_unified_evidence'))

  // Counter-example B: Single SME peer with placeholder specNotes ("無資料" / "N/A") -> lead_to_verify
  const placeholderOrders = [
    stitchedOrders[0],
    { orderId: 'PO-PA2', buyerId: 'b-peer-a', buyerAlias: 'SME NoSpec Co', skuId: 'ss-self-tapping-screws', productName: 'Screws', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-09-05', quantity: 500, unitPriceUsd: 18.5, specNotes: '無資料' },
  ]
  const placeholderRes = detectCrossSellOpportunities(placeholderOrders, [targetBuyer, stitchedBuyers[1]], products, { maxAnnualContainers: 24 }, '2026-12-28')
  const targetCrossB = placeholderRes.find((c) => c.targetBuyerId === 'b-target' && c.recommendedSkuId === 'ss-self-tapping-screws')
  assert.ok(targetCrossB)
  assert.equal(targetCrossB.evidenceTier, 'lead_to_verify')
  assert.equal(targetCrossB.specEvidence, '')

  // Counter-example C: Shipment specGroup conflicts with product's defined specGroup -> downgraded to lead_to_verify
  const conflictSpecOrders = [
    stitchedOrders[0],
    { orderId: 'PO-CONF', buyerId: 'b-peer-a', buyerAlias: 'SME NoSpec Co', skuId: 'ss-self-tapping-screws', productName: 'Screws', specGroup: 'WRONG-SPEC-GROUP', shipDate: '2026-09-05', quantity: 500, unitPriceUsd: 18.5, specNotes: 'AISI 304 passivated 500h' },
  ]
  const conflictSpecRes = detectCrossSellOpportunities(conflictSpecOrders, [targetBuyer, stitchedBuyers[1]], products, { maxAnnualContainers: 24 }, '2026-12-28')
  const targetCrossC = conflictSpecRes.find((c) => c.targetBuyerId === 'b-target' && c.recommendedSkuId === 'ss-self-tapping-screws')
  assert.ok(targetCrossC)
  assert.equal(targetCrossC.evidenceTier, 'lead_to_verify')
  assert.ok(targetCrossC.missingEvidence.includes('spec_group_conflict'))
})

test('Module 3 (Round 5 Mixed 5-row Counter-Example @ refDate 2026-06-01) — PO-first validation quarantines entire tainted PO so sibling lines never mask 89-day RED overdue', () => {
  // Exact 5-row mixed CSV:
  // Row 1: PO-1 (2026-01-01, qty 100)
  // Row 2: PO-2 (2026-02-01, qty 100) => 2 POs, total qty 200, cycle 31 days; on 2026-06-01 => 120 - 31 = 89d overdue (RED!)
  // Row 3: PO-3 line 1 — orderDate (2026-05-20) > shipDate (2026-05-01) [order_after_ship]
  // Row 4: PO-3 line 2 — normal-looking sibling row with conflicting orderDate (2026-05-01 <= 2026-05-10)
  // Row 5: PO-3 line 3 — normal-looking sibling row with blank orderDate (shipDate 2026-05-15)
  const mixed5Csv = [
    'orderId,orderDate,lineNo,shipmentId,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
    'PO-1,2026-01-01,1,,b-mix,MixedEdge Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-01-05,100,28,72-tooth CR-V',
    'PO-2,2026-02-01,1,,b-mix,MixedEdge Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-02-05,100,28,72-tooth CR-V',
    'PO-3,2026-05-20,1,,b-mix,MixedEdge Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-05-01,50,28,anomalous orderDate',
    'PO-3,2026-05-01,2,,b-mix,MixedEdge Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-05-10,50,28,sibling conflicting orderDate',
    'PO-3,,3,,b-mix,MixedEdge Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-05-15,50,28,sibling blank orderDate',
  ].join('\n')

  // 1) Import layer quarantines ALL 3 lines of PO-3 and retains BOTH original anomaly reasons
  const parsed = parseLocalImport(mixed5Csv, 'orders')
  assert.equal(parsed.records.length, 2, 'Only PO-1 and PO-2 may survive into verified records')
  assert.ok(parsed.dateAnomalies.some((a) => a.kind === 'order_after_ship' && a.orderId === 'PO-3' && a.rows.length === 3))
  assert.ok(parsed.dateAnomalies.some((a) => a.kind === 'conflicting_order_dates' && a.orderId === 'PO-3' && a.rows.length === 3))

  // 2) Direct engine call on raw rows produces the EXACT same verified outcome
  const rawRows = [
    { orderId: 'PO-1', orderDate: '2026-01-01', lineNo: '1', buyerId: 'b-mix', buyerAlias: 'MixedEdge Supply', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-01-05', quantity: 100, unitPriceUsd: 28, specNotes: '72-tooth CR-V' },
    { orderId: 'PO-2', orderDate: '2026-02-01', lineNo: '1', buyerId: 'b-mix', buyerAlias: 'MixedEdge Supply', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-02-05', quantity: 100, unitPriceUsd: 28, specNotes: '72-tooth CR-V' },
    { orderId: 'PO-3', orderDate: '2026-05-20', lineNo: '1', buyerId: 'b-mix', buyerAlias: 'MixedEdge Supply', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-05-01', quantity: 50, unitPriceUsd: 28, specNotes: 'anomalous' },
    { orderId: 'PO-3', orderDate: '2026-05-01', lineNo: '2', buyerId: 'b-mix', buyerAlias: 'MixedEdge Supply', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-05-10', quantity: 50, unitPriceUsd: 28, specNotes: 'sibling conflict' },
    { orderId: 'PO-3', orderDate: '', lineNo: '3', buyerId: 'b-mix', buyerAlias: 'MixedEdge Supply', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-05-15', quantity: 50, unitPriceUsd: 28, specNotes: 'sibling blank' },
  ]
  const meta = analyzeReordersWithMeta(rawRows, { overdueAlertDays: 15 }, '2026-06-01')
  assert.equal(meta.items.length, 1)
  assert.equal(meta.items[0].poCount, 2)
  assert.equal(meta.items[0].totalQuantity, 200)
  assert.equal(meta.items[0].avgCycleDays, 31)
  assert.equal(meta.items[0].overdueDays, 89)
  assert.equal(meta.items[0].status, 'red')
  assert.equal(meta.items[0].priority, 'high')

  // 3) Also test PO with ONLY order_after_ship + normal blank-orderDate sibling (no second orderDate):
  //    normal sibling STILL must NOT escape to create PO-3!
  const afterShipOnlyRaw = [
    rawRows[0],
    rawRows[1],
    rawRows[2],
    rawRows[4], // blank orderDate, normal shipDate 2026-05-15
  ]
  const metaAfterOnly = analyzeReordersWithMeta(afterShipOnlyRaw, { overdueAlertDays: 15 }, '2026-06-01')
  assert.equal(metaAfterOnly.items[0].poCount, 2)
  assert.equal(metaAfterOnly.items[0].totalQuantity, 200)
  assert.equal(metaAfterOnly.items[0].overdueDays, 89)
  assert.equal(metaAfterOnly.items[0].status, 'red')

  // 4) Cross-sell uses the EXACT same verified dataset: a tainted-PO-only peer SKU cannot leak into cross-sell!
  const taintedCrossRaw = [
    ...rawRows,
    { orderId: 'PO-TAINT', orderDate: '2026-05-25', lineNo: '1', buyerId: 'b-peer', buyerAlias: 'Tainted Peer', skuId: 'ss-self-tapping-screws', productName: 'SS Screws', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-05-01', quantity: 500, unitPriceUsd: 18.5, specNotes: 'AISI 304 passivated' },
    { orderId: 'PO-TAINT', orderDate: '', lineNo: '2', buyerId: 'b-peer', buyerAlias: 'Tainted Peer', skuId: 'ss-self-tapping-screws', productName: 'SS Screws', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-05-10', quantity: 500, unitPriceUsd: 18.5, specNotes: 'AISI 304 passivated' },
  ]
  const crossBuyers = [
    { buyerId: 'b-mix', companyAlias: 'MixedEdge Supply', region: 'US', channelRole: 'regional_wholesaler', chinaImportSharePct: 68, chinaImportTrend: 'declining', estAnnualContainers: 10, avgReorderCycleDays: 31, categoryOverlapPct: 92, priceTolerance: 'high', skuTags: ['socket-wrench-set', 'ss-self-tapping-screws'], specGroups: ['CRV-HandTools-Pro', '304SS-Fasteners-Pro'] },
    { buyerId: 'b-peer', companyAlias: 'Tainted Peer', region: 'US', channelRole: 'regional_wholesaler', chinaImportSharePct: 68, chinaImportTrend: 'declining', estAnnualContainers: 10, avgReorderCycleDays: 31, categoryOverlapPct: 92, priceTolerance: 'high', skuTags: ['ss-self-tapping-screws'], specGroups: ['304SS-Fasteners-Pro'] },
  ]
  const crossProds = [
    { skuId: 'socket-wrench-set', productName: 'Socket Wrench Set', specGroup: 'CRV-HandTools-Pro' },
    { skuId: 'ss-self-tapping-screws', productName: 'SS Screws', specGroup: '304SS-Fasteners-Pro' },
  ]
  const crossRes = detectCrossSellOpportunities(taintedCrossRaw, crossBuyers, crossProds, { maxAnnualContainers: 24 }, '2026-06-01')
  assert.equal(crossRes.length, 0, 'Tainted PO sibling line must NOT leak into cross-sell evidence')
})

test('P12-A — Versioned cross-industry profiles enforce strict unit boundaries & schema definitions', () => {
  const schemaPath = resolve('public/prototype/trade-radar/schemas/diagnostic.schema.json')
  const schema = JSON.parse(readFileSync(schemaPath, 'utf8'))
  assert.ok(schema.$defs?.IndustryProfile, 'Missing $defs.IndustryProfile')
  assert.ok(schema.$defs?.WallpaperReserveInput, 'Missing $defs.WallpaperReserveInput')

  const hw = getIndustryProfile('hardware-us')
  const wp = getIndustryProfile('wallpaper-ae')
  assert.equal(hw.version, PROFILE_SCHEMA_VERSION)
  assert.equal(wp.version, PROFILE_SCHEMA_VERSION)
  assert.equal(normalizeIndustryId('unknown-industry'), 'hardware-us')
  assert.equal(normalizeIndustryId('wallpaper-ae'), 'wallpaper-ae')

  // Market-specific features stay strictly isolated
  assert.equal(hw.features.usTariff, true)
  assert.equal(hw.features.usWarehouseSplit, true)
  assert.equal(wp.features.usTariff, false)
  assert.equal(wp.features.usWarehouseSplit, false)
  assert.equal(wp.features.antiDumping, false)
  assert.equal(wp.features.reserveStock, true)

  // Incompatible volume dimensions (containers/yr vs rolls/yr) must NEVER silently compare
  const compat = checkVolumeDimensionCompatibility(hw.volumeDimension, wp.volumeDimension)
  assert.equal(compat.compatible, false)
  assert.equal(checkVolumeDimensionCompatibility(wp.volumeDimension, wp.volumeDimension).compatible, true)
})

test('P12-C — UAE Wallpaper dye-lot reserve math (100+10 @ US$30/US$18), zero double-deduction, and quantity/unit validation', () => {
  const res = evaluateWallpaperReserve(DEFAULT_WALLPAPER_CASE, { minContributionRatePct: 15 })
  assert.equal(res.producedQty, 110)
  assert.equal(res.totalMfgOutlayUsd, 1980)
  assert.equal(res.revenueGapUsd, 300)
  assert.equal(res.unitSpec.linearMetersPerRoll, 10)
  assert.equal(res.unitSpec.sqmPerRoll, 5.3)
  assert.equal(res.buyerCommits.producedLinearMeters, 1100)
  assert.equal(res.buyerCommits.producedAreaSqm, 583)

  // Option A: Buyer commits all 110 rolls
  assert.equal(res.buyerCommits.soldQty, 110)
  assert.equal(res.buyerCommits.heldReserveQty, 0)
  assert.equal(res.buyerCommits.recognizedRevenueUsd, 3300)
  assert.equal(res.buyerCommits.soldCogsUsd, 1980)
  assert.equal(res.buyerCommits.orderContributionUsd, 1320)
  assert.equal(res.buyerCommits.adjustedContributionRatePct, 40)
  assert.equal(res.buyerCommits.inventoryTieUpUsd, 0)
  assert.equal(res.buyerCommits.netCashAfterProductionUsd, 1320)

  // Option B: Supplier holds 10 reserve rolls (NO double-deduction, NOT booked as realized loss)
  assert.equal(res.supplierHolds.soldQty, 100)
  assert.equal(res.supplierHolds.heldReserveQty, 10)
  assert.equal(res.supplierHolds.recognizedRevenueUsd, 3000)
  assert.equal(res.supplierHolds.soldCogsUsd, 1800)
  assert.equal(res.supplierHolds.orderContributionUsd, 1200)
  assert.equal(res.supplierHolds.adjustedContributionRatePct, 40)
  assert.equal(res.supplierHolds.inventoryTieUpUsd, 180)
  assert.equal(res.supplierHolds.inventoryNotRealizedLoss, true)
  assert.equal(res.supplierHolds.netCashAfterProductionUsd, 1020)
  assert.equal(res.approvalStatus, 'pending_written_confirmation')

  // Quantity & roll dimension validation rejects invalid inputs and enforces UI-aligned min/max bounds
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, baseOrderQty: 0 }).valid, false)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, baseOrderQty: 10.5 }).valid, false)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, reserveQty: -1 }).valid, false)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, rollWidthCm: 0 }).valid, false)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, rollWidthCm: 9.9 }).valid, false)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, rollWidthCm: 10 }).valid, true)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, rollWidthCm: 300 }).valid, true)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, rollWidthCm: 301 }).valid, false)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, rollLengthM: -5 }).valid, false)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, rollLengthM: 0.9 }).valid, false)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, rollLengthM: 1 }).valid, true)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, rollLengthM: 100 }).valid, true)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, rollLengthM: 101 }).valid, false)
  assert.equal(validateWallpaperReserveInput({ ...DEFAULT_WALLPAPER_CASE, unitPriceUsd: 0 }).valid, false)
  assert.throws(() => evaluateWallpaperReserve({ ...DEFAULT_WALLPAPER_CASE, rollWidthCm: 301 }))
  assert.throws(() => evaluateWallpaperReserve({ ...DEFAULT_WALLPAPER_CASE, rollLengthM: 101 }))
})

test('P12-A/C — UAE Wallpaper buyer scoring (rolls/yr), project-milestone cadence, and cross-industry data isolation', async () => {
  const scored = scoreWallpaperBuyers(WALLPAPER_DEMO_BUYERS, { maxAnnualRolls: 5000 })
  const top = pickTopEligibleBuyer(scored)
  assert.ok(top && top.buyerId === 'ae-b1')

  // Over-cap mega developer (14,000 > 5,000 rolls/yr) excluded from priority
  const mega = scored.find((b) => b.buyerId === 'ae-b4')
  assert.equal(mega.overCapacityCap, true)
  assert.equal(mega.eligibleForPriority, false)

  // Tight cap excludes all buyers cleanly
  const allOver = scoreWallpaperBuyers(WALLPAPER_DEMO_BUYERS, { maxAnnualRolls: 1000 })
  assert.equal(pickTopEligibleBuyer(allOver), null)

  // Incomplete showroom NEVER auto-filled with 0
  const incomplete = scored.find((b) => b.buyerId === 'ae-b5')
  assert.equal(incomplete.incomplete, true)
  assert.equal(incomplete.totalScore, null)
  assert.deepEqual(incomplete.missingFields, ['estAnnualRolls', 'priceTolerance'])

  // Project-based buyer with 1 PO shows milestone tracking instead of fake fixed reorder cycle
  const reorderMeta = analyzeReordersWithMeta(WALLPAPER_DEMO_ORDERS, { overdueAlertDays: 15 }, WALLPAPER_DEMO_REFERENCE_DATE)
  const annotated = annotateWallpaperReorderCadence(reorderMeta.items, WALLPAPER_DEMO_BUYERS)
  const projectRow = annotated.find((r) => r.buyerId === 'ae-b2')
  assert.ok(projectRow)
  assert.equal(projectRow.avgCycleDays, null)
  assert.equal(projectRow.isProjectMilestoneTrack, true)
  assert.ok(projectRow.milestoneGuidance?.zh.includes('工程節點'))

  // Cross-industry mock bundles & local CSV parsing stay strictly isolated
  const wpBundle = resolveConnector('mock', { industryId: 'wallpaper-ae' })
  const hwBundle = resolveConnector('mock', { industryId: 'hardware-us' })
  const [wpProds, hwProds] = await Promise.all([wpBundle.market.listProducts(), hwBundle.market.listProducts()])
  assert.ok(wpProds.every((p) => p.skuId.startsWith('ae-')))
  assert.ok(hwProds.every((p) => !p.skuId.startsWith('ae-')))

  const parsedWpOrders = parseLocalImport(SAMPLE_WALLPAPER_ORDERS_CSV, 'orders', { industryId: 'wallpaper-ae' })
  assert.equal(parsedWpOrders.records.length, 3)
  const parsedWpBuyers = parseLocalImport(SAMPLE_WALLPAPER_BUYERS_CSV, 'buyers', { industryId: 'wallpaper-ae' })
  assert.equal(parsedWpBuyers.records.length, 2)
  assert.equal(parsedWpBuyers.incompleteBuyerCount, 0)

  // Blank fields in wallpaper buyer CSV stay null (never fabricated as 0)
  const sparseWpCsv = [
    'buyerId,companyAlias,region,channelRole,switchingPressurePct,supplyFitTrend,estAnnualRolls,specMatchPct,priceTolerance,cadenceType,skuTags',
    'ae-sparse,Sparse Decor LLC,Dubai,boutique_showroom,60,flat,,,,project,ae-nonwoven-project-roll',
  ].join('\n')
  const parsedSparse = parseLocalImport(sparseWpCsv, 'buyers', { industryId: 'wallpaper-ae' })
  assert.equal(parsedSparse.records[0].estAnnualRolls, null)
  assert.equal(parsedSparse.records[0].priceTolerance, null)
  assert.equal(parsedSparse.incompleteBuyerCount, 1)
})
