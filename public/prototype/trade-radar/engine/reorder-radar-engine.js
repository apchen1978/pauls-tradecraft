// Module 3: PO-Based Reorder Cycle & Evidence-Gated Cross-Customer Radar
// - Uses unified `dedupeOrderRecords` (supports multi-SKU POs, split shipments, optional orderDate/lineNo/shipmentId;
//   quarantines missing-PO rows and conflicting rows for manual review).
// - Computes reorder cadence across DISTINCT POs (`orderId`): split shipments of the SAME PO across multiple days
//   keep all shipment lines and total quantity, but count as ONE purchase event (never fabricating a 1-day cycle or fake overdue).
// - Uses PO `orderDate` when available; when absent, estimates cadence from each PO's earliest shipDate and explicitly flags `estimated: true`.
// - Strictly isolates shipments AFTER `referenceDate` into `scheduled[]`.
// - Applies explicit evidence gates to Cross-Sell: when channel, spec, or required buyer fields are missing,
//   marks the pair strictly as `lead_to_verify` (never claiming high overlap, verified specs, or "Ready to pitch").

import {
  dedupeOrderRecords,
  isValidIsoCalendarDate,
  normalizeThresholds,
  todayIsoDate,
  validateBuyerRecord,
} from '../services/dataConnectors/interfaces.js?v=auto'

const MS_PER_DAY = 86_400_000

function parseUtcDate(isoDate) {
  const [y, m, d] = String(isoDate).split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

function diffDays(earlierIso, laterIso) {
  return Math.round((parseUtcDate(laterIso) - parseUtcDate(earlierIso)) / MS_PER_DAY)
}

const normPo = (id) => String(id ?? '').trim().toLowerCase()

const CROSS_SELL_MISSING_LABELS = {
  buyer_profile: { zh: '完整買家輪廓欄位', en: 'complete buyer profile fields' },
  channel_role: { zh: '買家／同業通路角色佐證', en: 'verified channel-role alignment' },
  spec_evidence: { zh: '出貨規格與群組紀錄', en: 'historical spec / specGroup evidence' },
  category_overlap: { zh: '足額品類重疊度證據（≥75%）', en: 'sufficient category overlap (>=75%)' },
}

/**
 * Full PO-based reorder analysis with strict separation of historical shipments (<= referenceDate),
 * scheduled future shipments (> referenceDate), missing-PO rows, exact duplicates, and manual-review conflicts.
 * @param {import('../services/dataConnectors/interfaces.js').HistoricalOrderRecord[]} orders
 * @param {Partial<import('../services/dataConnectors/interfaces.js').OwnerThresholds>} [rawThresholds]
 * @param {string} [referenceDate] - Strict ISO YYYY-MM-DD; defaults dynamically to todayIsoDate()
 */
export function analyzeReordersWithMeta(orders, rawThresholds = {}, referenceDate = todayIsoDate()) {
  if (!isValidIsoCalendarDate(referenceDate)) {
    throw new RangeError(`Invalid referenceDate: "${referenceDate}"`)
  }
  const thresholds = normalizeThresholds(rawThresholds)
  const { records, exactDuplicates, conflicts, missingPoRows, invalidCount } = dedupeOrderRecords(orders)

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
    const latestLine = list[list.length - 1]
    const totalQty = list.reduce((sum, o) => sum + o.quantity, 0)
    const avgUnitPriceUsd =
      Math.round((list.reduce((sum, o) => sum + o.unitPriceUsd, 0) / list.length) * 100) / 100

    // Group shipment lines by distinct PO (`orderId`) so split shipments of the SAME PO
    // across different days remain in totalQty & line count, but count as ONE purchase event.
    const poMap = new Map()
    for (const line of list) {
      const poKey = normPo(line.orderId)
      if (!poMap.has(poKey)) {
        poMap.set(poKey, {
          orderId: line.orderId,
          orderDates: [],
          shipDates: [],
          lines: [],
        })
      }
      const entry = poMap.get(poKey)
      entry.lines.push(line)
      entry.shipDates.push(line.shipDate)
      if (line.orderDate && isValidIsoCalendarDate(line.orderDate)) {
        entry.orderDates.push(line.orderDate)
      }
    }

    const poEvents = [...poMap.values()].map((po) => {
      po.shipDates.sort((a, b) => parseUtcDate(a) - parseUtcDate(b))
      po.orderDates.sort((a, b) => parseUtcDate(a) - parseUtcDate(b))
      const hasOrderDate = po.orderDates.length > 0
      const anchorDate = hasOrderDate ? po.orderDates[0] : po.shipDates[0]
      return {
        orderId: po.orderId,
        anchorDate,
        firstShipDate: po.shipDates[0],
        lastShipDate: po.shipDates[po.shipDates.length - 1],
        hasOrderDate,
        lineCount: po.lines.length,
      }
    })
    poEvents.sort((a, b) => parseUtcDate(a.anchorDate) - parseUtcDate(b.anchorDate))

    const poCount = poEvents.length
    const allHaveOrderDate = poEvents.every((p) => p.hasOrderDate)
    const anyHasOrderDate = poEvents.some((p) => p.hasOrderDate)
    const cycleBasis = allHaveOrderDate
      ? 'order_date'
      : anyHasOrderDate
        ? 'mixed_estimated'
        : 'estimated_from_first_ship'
    const cycleEstimated = !allHaveOrderDate

    // Consolidate distinct PO anchor dates so even two distinct POs placed on the exact same date
    // never fabricate a 0-day or 1-day interval.
    const distinctPoAnchorDates = []
    for (const ev of poEvents) {
      if (distinctPoAnchorDates[distinctPoAnchorDates.length - 1] !== ev.anchorDate) {
        distinctPoAnchorDates.push(ev.anchorDate)
      }
    }

    let avgCycleDays = null
    if (distinctPoAnchorDates.length >= 2) {
      let gapSum = 0
      for (let i = 1; i < distinctPoAnchorDates.length; i++) {
        gapSum += diffDays(distinctPoAnchorDates[i - 1], distinctPoAnchorDates[i])
      }
      avgCycleDays = Math.round(gapSum / (distinctPoAnchorDates.length - 1))
    }

    const latestPo = poEvents[poEvents.length - 1]
    const daysSinceLastShip = Math.max(0, diffDays(latestLine.shipDate, referenceDate))
    const daysSinceLastPoAnchor = Math.max(0, diffDays(latestPo.anchorDate, referenceDate))
    const overdueDays =
      avgCycleDays === null ? 0 : Math.max(0, daysSinceLastPoAnchor - avgCycleDays)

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
      buyerId: latestLine.buyerId,
      buyerAlias: latestLine.buyerAlias,
      skuId: latestLine.skuId,
      productName: latestLine.productName,
      specGroup: latestLine.specGroup || '',
      poCount,
      orderCount: list.length,
      shipmentLineCount: list.length,
      distinctPoDateCount: distinctPoAnchorDates.length,
      cycleBasis,
      cycleEstimated,
      lastPurchaseAnchorDate: latestPo.anchorDate,
      lastShipDate: latestLine.shipDate,
      lastQuantity: latestLine.quantity,
      totalQuantity: totalQty,
      avgUnitPriceUsd,
      avgCycleDays,
      daysSinceLastShip,
      daysSinceLastPoAnchor,
      overdueDays,
      scheduledCount: upcoming.length,
      nextScheduledDate: upcoming[0]?.shipDate || null,
      status,
      priority,
      latestSpecNotes: latestLine.specNotes || '',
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
    missingPoRows,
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
 * after unified PO/SKU/date deduplication & quarantine.
 *
 * Evidence Gate:
 * - `qualified`: complete buyer profile + verified SME channel alignment + substantive peer spec/specGroup
 *   evidence + categoryOverlapPct >= 75.
 * - `lead_to_verify`: missing any required evidence (never claims high overlap, verified specs, or "Ready to pitch").
 *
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
  const historicalRecords = records.filter((o) => parseUtcDate(o.shipDate) <= refMs)
  if (!historicalRecords.length) return []

  const productMap = new Map((products || []).map((p) => [p.skuId, p]))
  const buyerMap = new Map((buyers || []).map((b) => [b.buyerId, b]))
  const buyerPurchasedSkus = new Map()
  const skuPeers = new Map()

  for (const order of historicalRecords) {
    if (!buyerPurchasedSkus.has(order.buyerId)) buyerPurchasedSkus.set(order.buyerId, new Set())
    buyerPurchasedSkus.get(order.buyerId).add(order.skuId)

    if (!skuPeers.has(order.skuId)) skuPeers.set(order.skuId, new Map())
    const existingPeer = skuPeers.get(order.skuId).get(order.buyerId)
    const specNotes = String(order.specNotes ?? '').trim()
    const specGroup = String(order.specGroup ?? '').trim()
    skuPeers.get(order.skuId).set(order.buyerId, {
      buyerId: order.buyerId,
      buyerAlias: order.buyerAlias,
      channelRole: buyerMap.get(order.buyerId)?.channelRole || null,
      specNotes: specNotes || existingPeer?.specNotes || '',
      specGroup: specGroup || existingPeer?.specGroup || '',
    })
  }

  const opportunities = []

  for (const buyer of buyers) {
    // Strictly exclude known national big-box or known over-SME-cap buyers
    const knownOverCap =
      typeof buyer.estAnnualContainers === 'number' &&
      buyer.estAnnualContainers > thresholds.maxAnnualContainers
    if (buyer.channelRole === 'national_big_box' || knownOverCap) {
      continue
    }

    const owned = buyerPurchasedSkus.get(buyer.buyerId) || new Set()
    if (!owned.size) continue

    const buyerCheck = validateBuyerRecord(buyer, { allowIncomplete: true })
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

      const peers = [...peersMap.values()].filter((p) => p.buyerId !== buyer.buyerId)
      if (!peers.length) continue

      const prod = productMap.get(skuId)
      const ownedNames = [...owned].map((id) => productMap.get(id)?.productName || id)
      const ownedNamesZh = [...owned].map(
        (id) => productMap.get(id)?.productNameZh || productMap.get(id)?.productName || id
      )
      const peerNames = peers.map((p) => p.buyerAlias)
      const sharedSpecHint = peers.find((p) => p.specNotes)?.specNotes || ''
      const matchedSpecGroup = prod?.specGroup || peers.find((p) => p.specGroup)?.specGroup || ''

      // Evaluate explicit evidence gates
      const missingEvidence = []
      if (!buyerCheck.complete) missingEvidence.push('buyer_profile')

      const targetChannelOk = Boolean(buyer.channelRole && buyer.channelRole !== 'national_big_box')
      const peerChannelOk = peers.some(
        (p) => Boolean(p.channelRole && p.channelRole !== 'national_big_box')
      )
      if (!targetChannelOk || !peerChannelOk) missingEvidence.push('channel_role')

      const buyerHasSpecGroup =
        Boolean(matchedSpecGroup) &&
        Array.isArray(buyer.specGroups) &&
        buyer.specGroups.includes(matchedSpecGroup)
      const peerHasSpecEvidence = Boolean(sharedSpecHint && matchedSpecGroup)
      if (!buyerHasSpecGroup || !peerHasSpecEvidence) missingEvidence.push('spec_evidence')

      const overlapOk =
        typeof buyer.categoryOverlapPct === 'number' && buyer.categoryOverlapPct >= 75
      if (!overlapOk) missingEvidence.push('category_overlap')

      const evidenceTier = missingEvidence.length === 0 ? 'qualified' : 'lead_to_verify'

      const prodNameEn = prod?.productName || skuId
      const prodNameZh = prod?.productNameZh || prodNameEn

      let rationale
      if (evidenceTier === 'qualified') {
        rationale = {
          zh: `該買家已採購「${ownedNamesZh.join('、')}」，同級通路（${peerNames.join('、')}）具「${prodNameZh}」歷史出貨與規格紀錄，且買家輪廓與品類重疊度達標，可依既有規格準備延伸提案。`,
          en: `Already buys ${ownedNames.join(', ')}; peer SME accounts (${peerNames.join(', ')}) have historical shipments and spec records for ${prodNameEn}. Evidence supports preparing a cross-sell proposal.`,
        }
      } else {
        const missZh = missingEvidence.map((k) => CROSS_SELL_MISSING_LABELS[k]?.zh || k).join('、')
        const missEn = missingEvidence.map((k) => CROSS_SELL_MISSING_LABELS[k]?.en || k).join(', ')
        rationale = {
          zh: `僅列為待查線索：該買家曾購「${ownedNamesZh.join('、')}」，另有買家（${peerNames.join('、')}）有「${prodNameZh}」歷史出貨，但目前缺少${missZh}，尚未構成可正式提案依據，請先核對規格與通路適配。`,
          en: `Lead to verify only: buys ${ownedNames.join(', ')} and peer shipment(s) exist for ${prodNameEn}, but ${missEn} is missing. Confirm channel fit and spec requirements before proposing.`,
        }
      }

      opportunities.push({
        targetBuyerId: buyer.buyerId,
        targetBuyerAlias: buyer.companyAlias,
        currentSkuIds: [...owned],
        recommendedSkuId: skuId,
        recommendedProductName: prodNameEn,
        recommendedProductNameZh: prodNameZh,
        matchedSpecGroup,
        peerBuyerAliases: peerNames,
        specEvidence: sharedSpecHint,
        evidenceTier,
        missingEvidence,
        rationale,
      })
    }
  }

  return opportunities.sort(
    (a, b) => (a.evidenceTier === 'qualified' ? 0 : 1) - (b.evidenceTier === 'qualified' ? 0 : 1)
  )
}
