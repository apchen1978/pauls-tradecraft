// Module 3: Reorder Cycle & Cross-Customer Demand Radar
// - Strictly validates calendar dates (rejects nonexistent dates such as 2026-02-30).
// - Deduplicates duplicate orderIds before cycle analysis.
// - Consolidates multiple shipments on the same shipDate so same-day orders NEVER fabricate a 1-day cycle.
// - Defaults referenceDate dynamically to current date (todayIsoDate) when not explicitly specified.

import {
  isValidIsoCalendarDate,
  normalizeThresholds,
  todayIsoDate,
  validateOrderRecord,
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
 * Analyze historical shipments to compute average reorder cadence & overdue risk per (buyer, SKU).
 * @param {import('../services/dataConnectors/interfaces.js').HistoricalOrderRecord[]} orders
 * @param {Partial<import('../services/dataConnectors/interfaces.js').OwnerThresholds>} [rawThresholds]
 * @param {string} [referenceDate] - Strict ISO YYYY-MM-DD; defaults dynamically to todayIsoDate()
 */
export function analyzeReorders(orders, rawThresholds = {}, referenceDate = todayIsoDate()) {
  if (!isValidIsoCalendarDate(referenceDate)) {
    throw new RangeError(`Invalid referenceDate: "${referenceDate}"`)
  }
  const thresholds = normalizeThresholds(rawThresholds)
  const groups = new Map()
  const seenOrderIds = new Set()

  for (const order of orders || []) {
    const check = validateOrderRecord(order)
    if (!check.valid) continue
    const idKey = String(order.orderId ?? '').trim()
    if (idKey) {
      if (seenOrderIds.has(idKey)) continue // Deduplicate duplicate orderIds
      seenOrderIds.add(idKey)
    }
    const key = `${order.buyerId}::${order.skuId}`
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(order)
  }

  const results = []
  for (const [, list] of groups) {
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

    const rawElapsed = diffDays(latest.shipDate, referenceDate)
    const futureDated = rawElapsed < 0
    const daysSinceLastShip = Math.max(0, rawElapsed)
    const overdueDays =
      avgCycleDays === null || futureDated ? 0 : Math.max(0, daysSinceLastShip - avgCycleDays)

    let status = 'green'
    let priority = 'normal'
    if (avgCycleDays === null || futureDated) {
      status = 'yellow'
      priority = 'baseline'
    } else if (overdueDays >= thresholds.overdueAlertDays) {
      status = 'red'
      priority = 'high'
    } else if (overdueDays > 0) {
      status = 'yellow'
      priority = 'watch'
    }

    results.push({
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
      futureDated,
      status,
      priority,
      latestSpecNotes: latest.specNotes || '',
    })
  }

  const rankWeight = { high: 0, watch: 1, baseline: 2, normal: 3 }
  return results.sort(
    (a, b) =>
      rankWeight[a.priority] - rankWeight[b.priority] ||
      b.overdueDays - a.overdueDays ||
      b.daysSinceLastShip - a.daysSinceLastShip
  )
}

/**
 * Detect cross-customer cross-sell pairs:
 * Finds SME-eligible buyers whose catalog/channel aligns with a SKU actively purchased by peer buyers
 * (via shared specGroups or overlapping SKU tags) that the buyer has not yet ordered.
 * Respects strict data isolation: returns [] if either orders or buyers is empty.
 * @param {import('../services/dataConnectors/interfaces.js').HistoricalOrderRecord[]} orders
 * @param {import('../services/dataConnectors/interfaces.js').BuyerDiagnosticRecord[]} buyers
 * @param {import('../services/dataConnectors/interfaces.js').TariffMarginInput[]} products
 * @param {Partial<import('../services/dataConnectors/interfaces.js').OwnerThresholds>} [rawThresholds]
 */
export function detectCrossSellOpportunities(orders, buyers, products, rawThresholds = {}) {
  if (!Array.isArray(orders) || !orders.length || !Array.isArray(buyers) || !buyers.length) {
    return []
  }
  const thresholds = normalizeThresholds(rawThresholds)
  const productMap = new Map((products || []).map((p) => [p.skuId, p]))
  const buyerPurchasedSkus = new Map()
  const skuPeers = new Map()
  const seenOrderIds = new Set()

  for (const order of orders) {
    if (!validateOrderRecord(order).valid) continue
    const idKey = String(order.orderId ?? '').trim()
    if (idKey) {
      if (seenOrderIds.has(idKey)) continue
      seenOrderIds.add(idKey)
    }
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
    // Exclude big-box or over-SME-cap buyers from priority cross-sell queue
    if (buyer.channelRole === 'national_big_box' || buyer.estAnnualContainers > thresholds.maxAnnualContainers) {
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
