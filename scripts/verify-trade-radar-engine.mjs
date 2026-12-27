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
} from '../public/prototype/trade-radar/engine/reorder-radar-engine.js'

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
