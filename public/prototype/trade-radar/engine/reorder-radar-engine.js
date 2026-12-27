// Module 3: Reorder Cycle & Cross-Customer Demand Radar
// - Uses unified `dedupeOrderRecords` shared across import, reorder, and cross-sell:
//   - Preserves multi-SKU lines on the same PO and split shipments on different dates.
//   - Collapses exact duplicates and quarantines conflicting rows for manual review.
// - Strictly isolates shipments AFTER `referenceDate` into `scheduled[]` so future/planned
//   shipments NEVER contaminate historical reorder cadence, lastShipDate, totalQuantity,
//   cross-sell proof, or mask an existing overdue alert.
// - Consolidates multiple shipments on the same shipDate so same-day orders NEVER fabricate a 1-day cycle.

import {
  dedupeOrderRecords,
  isValidIsoCalendarDate,
  normalizeThresholds,
  todayIsoDate,
} from '../services/dataConnectors/interfaces.js?v=auto'

const MS_PER_DAY = 86_400_000

function parseUtcDate(isoDate) {
  const [y, m, d] = String(isoDate).split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

function diffDays(earlierIso, laterIso) {
  return Math.round((parseUtcDate(laterIso) - parseUtcDate(earlierIso)) / MS_PER_DAY)
}

/**
 * Full reorder analysis with strict separation of historical shipments (<= referenceDate),
 * scheduled future shipments (> referenceDate), exact duplicates, and manual-review conflicts.
 * @param {import('../services/dataConnectors/interfaces.js').HistoricalOrderRecord[]} orders
 * @param {Partial<import('../services/dataConnectors/interfaces.js').OwnerThresholds>} [rawThresholds]
 * @param {string} [referenceDate] - Strict ISO YYYY-MM-DD; defaults dynamically to todayIsoDate()
 */
export function analyzeReordersWithMeta(orders, rawThresholds = {}, referenceDate = todayIsoDate()) {
  if (!isValidIsoCalendarDate(referenceDate)) {
    throw new RangeError(`Invalid referenceDate: "${referenceDate}"`)
  }
  const thresholds = normalizeThresholds(rawThresholds)
  const { records, exactDuplicates, conflicts, invalidCount } = dedupeOrderRecords(orders)

  const refMs = parseUtcDate(referenceDate)
  const historical = []
  const scheduled = []

  for (const order of records) {
    if (parseUtcDate(order.shipDate) > refMs) {
      scheduled.push(order)
    } else {
      historical.push(order)
    }
  }

  scheduled.sort((a, b) => parseUtcDate(a.shipDate) - parseUtcDate(b.shipDate))

  // Index scheduled shipments purely as informational context (NEVER alters overdue or history metrics)
  const scheduledByPair = new Map()
  for (const s of scheduled) {
    const key = `${s.buyerId}::${s.skuId}`
    if (!scheduledByPair.has(key)) scheduledByPair.set(key, [])
    scheduledByPair.get(key).push(s)
  }

  const groups = new Map()
  for (const order of historical) {
    const key = `${order.buyerId}::${order.skuId}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(order)
  }

  const items = []
  for (const [key, list] of groups) {
    list.sort((a, b) => parseUtcDate(a.shipDate) - parseUtcDate(b.shipDate))
    const latest = list[list.length - 1]
    const totalQty = list.reduce((sum, o) => sum + o.quantity, 0)
    const avgUnitPriceUsd =
      Math.round((list.reduce((sum, o) => sum + o.unitPriceUsd, 0) / list.length) * 100) / 100

    // Consolidate same-day shipments into distinct calendar dates so same-day orders
    // NEVER produce an artificial 0-day or 1-day reorder interval.
    const distinctDates = []
    for (const o of list) {
      if (distinctDates[distinctDates.length - 1] !== o.shipDate) {
        distinctDates.push(o.shipDate)
      }
    }

    let avgCycleDays = null
    if (distinctDates.length >= 2) {
      let gapSum = 0
      for (let i = 1; i < distinctDates.length; i++) {
        gapSum += diffDays(distinctDates[i - 1], distinctDates[i])
      }
      avgCycleDays = Math.round(gapSum / (distinctDates.length - 1))
    }

    const daysSinceLastShip = Math.max(0, diffDays(latest.shipDate, referenceDate))
    const overdueDays =
      avgCycleDays === null ? 0 : Math.max(0, daysSinceLastShip - avgCycleDays)

    let status = 'green'
    let priority = 'normal'
    if (avgCycleDays === null) {
      status = 'yellow'
      priority = 'baseline'
    } else if (overdueDays >= thresholds.overdueAlertDays) {
      status = 'red'
      priority = 'high'
    } else if (overdueDays > 0) {
      status = 'yellow'
      priority = 'watch'
    }

    const upcoming = scheduledByPair.get(key) || []

    items.push({
      buyerId: latest.buyerId,
      buyerAlias: latest.buyerAlias,
      skuId: latest.skuId,
      productName: latest.productName,
      specGroup: latest.specGroup || '',
      orderCount: list.length,
      distinctShipDateCount: distinctDates.length,
      lastShipDate: latest.shipDate,
      lastQuantity: latest.quantity,
      totalQuantity: totalQty,
      avgUnitPriceUsd,
      avgCycleDays,
      daysSinceLastShip,
      overdueDays,
      scheduledCount: upcoming.length,
      nextScheduledDate: upcoming[0]?.shipDate || null,
      status,
      priority,
      latestSpecNotes: latest.specNotes || '',
    })
  }

  const rankWeight = { high: 0, watch: 1, baseline: 2, normal: 3 }
  items.sort(
    (a, b) =>
      rankWeight[a.priority] - rankWeight[b.priority] ||
      b.overdueDays - a.overdueDays ||
      b.daysSinceLastShip - a.daysSinceLastShip
  )

  return {
    items,
    scheduled,
    conflicts,
    exactDuplicates,
    invalidCount,
    referenceDate,
  }
}

/**
 * Convenience wrapper returning historical reorder items array.
 * @param {import('../services/dataConnectors/interfaces.js').HistoricalOrderRecord[]} orders
 * @param {Partial<import('../services/dataConnectors/interfaces.js').OwnerThresholds>} [rawThresholds]
 * @param {string} [referenceDate]
 */
export function analyzeReorders(orders, rawThresholds = {}, referenceDate = todayIsoDate()) {
  return analyzeReordersWithMeta(orders, rawThresholds, referenceDate).items
}

/**
 * Detect cross-customer cross-sell pairs using ONLY verified historical shipments (<= referenceDate)
 * after unified PO/SKU/date deduplication & conflict quarantine.
 * Respects strict data isolation: returns [] if either orders or buyers is empty.
 * @param {import('../services/dataConnectors/interfaces.js').HistoricalOrderRecord[]} orders
 * @param {import('../services/dataConnectors/interfaces.js').BuyerDiagnosticRecord[]} buyers
 * @param {import('../services/dataConnectors/interfaces.js').TariffMarginInput[]} products
 * @param {Partial<import('../services/dataConnectors/interfaces.js').OwnerThresholds>} [rawThresholds]
 * @param {string} [referenceDate]
 */
export function detectCrossSellOpportunities(
  orders,
  buyers,
  products,
  rawThresholds = {},
  referenceDate = todayIsoDate()
) {
  if (!Array.isArray(orders) || !orders.length || !Array.isArray(buyers) || !buyers.length) {
    return []
  }
  if (!isValidIsoCalendarDate(referenceDate)) {
    throw new RangeError(`Invalid referenceDate: "${referenceDate}"`)
  }
  const thresholds = normalizeThresholds(rawThresholds)
  const { records } = dedupeOrderRecords(orders)
  const refMs = parseUtcDate(referenceDate)
  // Exclude future/scheduled shipments from historical cross-sell evidence
  const historicalRecords = records.filter((o) => parseUtcDate(o.shipDate) <= refMs)
  if (!historicalRecords.length) return []

  const productMap = new Map((products || []).map((p) => [p.skuId, p]))
  const buyerPurchasedSkus = new Map()
  const skuPeers = new Map()

  for (const order of historicalRecords) {
    if (!buyerPurchasedSkus.has(order.buyerId)) buyerPurchasedSkus.set(order.buyerId, new Set())
    buyerPurchasedSkus.get(order.buyerId).add(order.skuId)

    if (!skuPeers.has(order.skuId)) skuPeers.set(order.skuId, new Map())
    skuPeers.get(order.skuId).set(order.buyerId, {
      buyerAlias: order.buyerAlias,
      specNotes: order.specNotes || '',
      specGroup: order.specGroup || '',
    })
  }

  const opportunities = []

  for (const buyer of buyers) {
    // Exclude big-box, over-SME-cap, or incomplete buyers (unknown volume) from priority cross-sell queue
    if (
      buyer.channelRole === 'national_big_box' ||
      buyer.estAnnualContainers === null ||
      buyer.estAnnualContainers === undefined ||
      buyer.estAnnualContainers > thresholds.maxAnnualContainers
    ) {
      continue
    }
    const owned = buyerPurchasedSkus.get(buyer.buyerId) || new Set()
    if (!owned.size) continue

    const candidateSkus = new Set(buyer.skuTags || [])
    for (const prod of products || []) {
      if (prod.specGroup && (buyer.specGroups || []).includes(prod.specGroup)) {
        candidateSkus.add(prod.skuId)
      }
    }

    for (const skuId of candidateSkus) {
      if (owned.has(skuId)) continue
      const peersMap = skuPeers.get(skuId)
      if (!peersMap || !peersMap.size) continue

      const peers = [...peersMap.entries()]
        .filter(([peerId]) => peerId !== buyer.buyerId)
        .map(([, info]) => info)
      if (!peers.length) continue

      const prod = productMap.get(skuId)
      const ownedNames = [...owned].map((id) => productMap.get(id)?.productName || id)
      const ownedNamesZh = [...owned].map((id) => productMap.get(id)?.productNameZh || productMap.get(id)?.productName || id)
      const peerNames = peers.map((p) => p.buyerAlias)
      const sharedSpecHint = peers.find((p) => p.specNotes)?.specNotes || prod?.specGroup || ''

      opportunities.push({
        targetBuyerId: buyer.buyerId,
        targetBuyerAlias: buyer.companyAlias,
        currentSkuIds: [...owned],
        recommendedSkuId: skuId,
        recommendedProductName: prod?.productName || skuId,
        recommendedProductNameZh: prod?.productNameZh || prod?.productName || skuId,
        matchedSpecGroup: prod?.specGroup || peers[0]?.specGroup || '',
        peerBuyerAliases: peerNames,
        specEvidence: sharedSpecHint,
        rationale: {
          zh: `該買家已採購「${ownedNamesZh.join('、')}」，品類與同級通路（${peerNames.join('、')}）高度重疊，可延伸提案「${prod?.productNameZh || skuId}」並沿用既有出貨規格參考。`,
          en: `Already buys ${ownedNames.join(', ')}; shares channel & spec overlap with ${peerNames.join(', ')}. Ready to pitch ${prod?.productName || skuId} using proven export specs.`,
        },
      })
    }
  }

  return opportunities
}
