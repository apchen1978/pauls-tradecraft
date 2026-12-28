// Module 3: PO-Based Reorder Cycle & Evidence-Gated Cross-Customer Radar
// - Uses unified `dedupeOrderRecords` (supports multi-SKU POs, split shipments, optional orderDate/lineNo/shipmentId;
//   quarantines missing-PO rows, conflicting rows, orderDate > shipDate rows, and conflicting PO orderDates).
// - Computes reorder cadence across DISTINCT POs (`orderId`): split shipments of the SAME PO across multiple days
//   keep all shipment lines and total quantity, but count as ONE purchase event.
// - Strictly isolates shipments AFTER `referenceDate` into `scheduled[]`.
// - Applies unified per-peer evidence consistency gates to Cross-Sell:
//   - At least ONE single peer buyer must simultaneously satisfy SME channel role, SME volume cap,
//     historical shipment (<= referenceDate), non-conflicting specGroup, AND substantive specNotes.
//   - Never stitches partial evidence from different peers into `qualified`.
//   - Rejects placeholder strings (N/A, unknown, TBD, 待查, 無資料, etc.) as spec evidence.
//   - Downgrades to `lead_to_verify` if any shipment specGroup conflicts with the product's defined specGroup.

import {
  dedupeOrderRecords,
  isValidIsoCalendarDate,
  normalizeThresholds,
  todayIsoDate,
  validateBuyerRecord,
} from '../services/dataConnectors/interfaces.js?v=auto'
import {
  DEFAULT_MAX_ANNUAL_ROLLS,
  validateWallpaperBuyerRecord,
} from './wallpaper-reserve-engine.js?v=auto'

const MS_PER_DAY = 86_400_000

function parseUtcDate(isoDate) {
  const [y, m, d] = String(isoDate).split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

function diffDays(earlierIso, laterIso) {
  return Math.round((parseUtcDate(laterIso) - parseUtcDate(earlierIso)) / MS_PER_DAY)
}

const normPo = (id) => String(id ?? '').trim().toLowerCase()

const PLACEHOLDER_SPEC_TOKENS = new Set([
  'na', 'n/a', 'none', 'nil', 'null', 'undefined', 'unknown', 'tbd', 'tbc',
  'pending', 'unverified', 'nodata', 'noinfo', 'nospec', 'nospecs', 'blank',
  '待查', '待確認', '待核', '待補', '無', '無資料', '無紀錄', '無規格',
  '未知', '不詳', '不清楚', '未提供', '未揭露', '暫無', '沒有', '查無',
])

/**
 * Returns true only when `raw` carries substantive specification detail
 * (rejects blanks, punctuation-only tokens, and placeholders like N/A, unknown, TBD, 待查, 無資料).
 * @param {string} raw
 * @returns {boolean}
 */
export function hasSubstantiveSpecEvidence(raw) {
  const s = String(raw ?? '').trim()
  if (!s) return false
  const compact = s
    .toLowerCase()
    .replace(/[\s\-–—_.,;:!?/\\'"()[\]{}。，、；：！？（）「」『』]/g, '')
  if (!compact || compact.length < 2) return false
  if (PLACEHOLDER_SPEC_TOKENS.has(compact)) return false
  const normalized = s.toLowerCase().replace(/\s+/g, ' ').replace(/[。.!！?？]+$/g, '').trim()
  if (PLACEHOLDER_SPEC_TOKENS.has(normalized)) return false
  return true
}

const CROSS_SELL_MISSING_LABELS = {
  buyer_profile: { zh: '完整買家輪廓欄位', en: 'complete buyer profile fields' },
  channel_role: { zh: '目標買家通路角色佐證', en: 'target buyer channel-role evidence' },
  spec_evidence: { zh: '實質規格與群組紀錄', en: 'substantive spec / specGroup evidence' },
  spec_group_conflict: { zh: '出貨規格群組與商品定義一致（目前有衝突）', en: 'consistent shipment vs product specGroup (conflict detected)' },
  peer_unified_evidence: { zh: '單一同業買家同時具備通路、量體、歷史出貨與實質規格證據', en: 'a single peer buyer satisfying channel, SME volume, history, and spec evidence simultaneously' },
  category_overlap: { zh: '足額品類重疊度證據（≥75%）', en: 'sufficient category overlap (>=75%)' },
}

/**
 * Full PO-based reorder analysis with strict separation of historical shipments (<= referenceDate),
 * scheduled future shipments (> referenceDate), missing-PO rows, date anomalies, exact duplicates, and conflicts.
 * @param {import('../services/dataConnectors/interfaces.js').HistoricalOrderRecord[]} orders
 * @param {Partial<import('../services/dataConnectors/interfaces.js').OwnerThresholds>} [rawThresholds]
 * @param {string} [referenceDate] - Strict ISO YYYY-MM-DD; defaults dynamically to todayIsoDate()
 */
export function analyzeReordersWithMeta(orders, rawThresholds = {}, referenceDate = todayIsoDate()) {
  if (!isValidIsoCalendarDate(referenceDate)) {
    throw new RangeError(`Invalid referenceDate: "${referenceDate}"`)
  }
  const thresholds = normalizeThresholds(rawThresholds)
  const {
    records,
    exactDuplicates,
    conflicts,
    missingPoRows,
    dateAnomalies,
    invalidCount,
  } = dedupeOrderRecords(orders)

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
    dateAnomalies,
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
 * after unified PO/SKU/date deduplication & date-consistency quarantine.
 *
 * Strict Per-Peer Consistency Gate:
 * - At least ONE single peer buyer must simultaneously satisfy:
 *   1. Valid SME channel role (not null, not national_big_box)
 *   2. Valid SME annual volume (known number <= thresholds.maxAnnualContainers)
 *   3. Verified historical shipment (<= referenceDate) for the recommended SKU
 *   4. Spec group consistent with product definition (zero specGroup conflict)
 *   5. Substantive specNotes (rejects N/A, unknown, TBD, 待查, 無資料, etc.)
 * - Never stitches separate partial attributes from different peers into `qualified`.
 * - Any shipment specGroup conflict against the product's defined specGroup downgrades to `lead_to_verify`.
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
  referenceDate = todayIsoDate(),
  options = {}
) {
  if (!Array.isArray(orders) || !orders.length || !Array.isArray(buyers) || !buyers.length) {
    return []
  }
  if (!isValidIsoCalendarDate(referenceDate)) {
    throw new RangeError(`Invalid referenceDate: "${referenceDate}"`)
  }
  const industryId = options?.industryId === 'wallpaper-ae' ? 'wallpaper-ae' : 'hardware-us'
  const isWallpaper = industryId === 'wallpaper-ae'
  const maxAnnualRolls = Math.max(
    100,
    Math.round(Number(options?.maxAnnualRolls ?? DEFAULT_MAX_ANNUAL_ROLLS) || DEFAULT_MAX_ANNUAL_ROLLS)
  )
  const thresholds = normalizeThresholds(rawThresholds)
  const { records } = dedupeOrderRecords(orders)
  const refMs = parseUtcDate(referenceDate)
  const historicalRecords = records.filter((o) => parseUtcDate(o.shipDate) <= refMs)
  if (!historicalRecords.length) return []

  const productMap = new Map((products || []).map((p) => [p.skuId, p]))
  const buyerMap = new Map((buyers || []).map((b) => [b.buyerId, b]))
  const buyerPurchasedSkus = new Map()
  // Map: skuId -> Map(peerBuyerId -> HistoricalOrderRecord[])
  const skuPeerLines = new Map()

  for (const order of historicalRecords) {
    if (!buyerPurchasedSkus.has(order.buyerId)) buyerPurchasedSkus.set(order.buyerId, new Set())
    buyerPurchasedSkus.get(order.buyerId).add(order.skuId)

    if (!skuPeerLines.has(order.skuId)) skuPeerLines.set(order.skuId, new Map())
    const perPeer = skuPeerLines.get(order.skuId)
    if (!perPeer.has(order.buyerId)) perPeer.set(order.buyerId, [])
    perPeer.get(order.buyerId).push(order)
  }

  const isExcludedChannel = (role) =>
    isWallpaper ? role === 'mega_developer_procurement' : role === 'national_big_box'

  const isOverCap = (b) =>
    isWallpaper
      ? typeof b?.estAnnualRolls === 'number' && b.estAnnualRolls > maxAnnualRolls
      : typeof b?.estAnnualContainers === 'number' && b.estAnnualContainers > thresholds.maxAnnualContainers

  const hasValidPeerVolume = (b) =>
    isWallpaper
      ? Boolean(b && typeof b.estAnnualRolls === 'number' && b.estAnnualRolls <= maxAnnualRolls)
      : Boolean(b && typeof b.estAnnualContainers === 'number' && b.estAnnualContainers <= thresholds.maxAnnualContainers)

  const opportunities = []

  for (const buyer of buyers) {
    if (isExcludedChannel(buyer.channelRole) || isOverCap(buyer)) {
      continue
    }

    const owned = buyerPurchasedSkus.get(buyer.buyerId) || new Set()
    if (!owned.size) continue

    const buyerCheck = isWallpaper
      ? validateWallpaperBuyerRecord(buyer, { allowIncomplete: true })
      : validateBuyerRecord(buyer, { allowIncomplete: true })
    const candidateSkus = new Set(buyer.skuTags || [])
    for (const prod of products || []) {
      if (prod.specGroup && (buyer.specGroups || []).includes(prod.specGroup)) {
        candidateSkus.add(prod.skuId)
      }
    }

    for (const skuId of candidateSkus) {
      if (owned.has(skuId)) continue
      const peerMap = skuPeerLines.get(skuId)
      if (!peerMap || !peerMap.size) continue

      const peerEntries = [...peerMap.entries()].filter(([peerId]) => peerId !== buyer.buyerId)
      if (!peerEntries.length) continue

      const prod = productMap.get(skuId)
      const prodSpecGroup = String(prod?.specGroup ?? '').trim()

      // Evaluate EACH peer buyer atomically (never stitch attributes across different peers)
      let anySpecGroupConflict = false
      const qualifiedPeers = []
      const allPeerAliases = []
      let qualifiedSpecEvidence = ''

      for (const [peerId, lines] of peerEntries) {
        const peerAlias = lines[0]?.buyerAlias || buyerMap.get(peerId)?.companyAlias || peerId
        allPeerAliases.push(peerAlias)
        const peerProfile = buyerMap.get(peerId)

        // Detect specGroup conflict against product definition on ANY historical shipment line
        const peerHasSpecConflict = Boolean(
          prodSpecGroup &&
            lines.some((l) => {
              const g = String(l.specGroup ?? '').trim()
              return g && g !== prodSpecGroup
            })
        )
        if (peerHasSpecConflict) anySpecGroupConflict = true

        const peerChannelOk = Boolean(
          peerProfile &&
            peerProfile.channelRole &&
            !isExcludedChannel(peerProfile.channelRole)
        )
        const peerVolumeOk = hasValidPeerVolume(peerProfile)

        // At least one line from THIS SAME peer must match specGroup & carry substantive specNotes
        const matchingSpecLine = lines.find((l) => {
          const lineGroup = String(l.specGroup ?? '').trim()
          const groupMatches = prodSpecGroup ? lineGroup === prodSpecGroup : Boolean(lineGroup)
          return groupMatches && hasSubstantiveSpecEvidence(l.specNotes)
        })

        if (peerChannelOk && peerVolumeOk && !peerHasSpecConflict && matchingSpecLine) {
          qualifiedPeers.push({ peerId, peerAlias, specNotes: String(matchingSpecLine.specNotes).trim() })
          if (!qualifiedSpecEvidence) qualifiedSpecEvidence = String(matchingSpecLine.specNotes).trim()
        }
      }

      const missingEvidence = []
      if (!buyerCheck.complete) missingEvidence.push('buyer_profile')

      const targetChannelOk = Boolean(buyer.channelRole && !isExcludedChannel(buyer.channelRole))
      if (!targetChannelOk) missingEvidence.push('channel_role')

      if (anySpecGroupConflict) missingEvidence.push('spec_group_conflict')

      const targetSpecGroupOk =
        Boolean(prodSpecGroup) &&
        Array.isArray(buyer.specGroups) &&
        buyer.specGroups.includes(prodSpecGroup)

      if (!targetSpecGroupOk || !qualifiedSpecEvidence) {
        missingEvidence.push('spec_evidence')
      }

      if (qualifiedPeers.length === 0) {
        missingEvidence.push('peer_unified_evidence')
      }

      const overlapMetric = isWallpaper ? buyer.specMatchPct : buyer.categoryOverlapPct
      const overlapOk = typeof overlapMetric === 'number' && overlapMetric >= 75
      if (!overlapOk) missingEvidence.push('category_overlap')

      const evidenceTier =
        missingEvidence.length === 0 && qualifiedPeers.length >= 1 && !anySpecGroupConflict
          ? 'qualified'
          : 'lead_to_verify'

      const ownedNames = [...owned].map((id) => productMap.get(id)?.productName || id)
      const ownedNamesZh = [...owned].map(
        (id) => productMap.get(id)?.productNameZh || productMap.get(id)?.productName || id
      )
      const prodNameEn = prod?.productName || skuId
      const prodNameZh = prod?.productNameZh || prodNameEn
      const displayPeers =
        evidenceTier === 'qualified'
          ? qualifiedPeers.map((p) => p.peerAlias)
          : allPeerAliases

      let rationale
      if (evidenceTier === 'qualified') {
        rationale = {
          zh: `該買家已採購「${ownedNamesZh.join('、')}」，同級中小企業通路（${displayPeers.join('、')}）同時具備「${prodNameZh}」歷史出貨、相符規格群組與實質規格紀錄，且買家輪廓與品類重疊度達標，可依既有規格準備延伸提案。`,
          en: `Already buys ${ownedNames.join(', ')}; qualified SME peer(s) (${displayPeers.join(', ')}) satisfy channel, volume, historical shipment, specGroup, and substantive spec evidence for ${prodNameEn}, supporting a cross-sell proposal.`,
        }
      } else {
        const missZh = missingEvidence.map((k) => CROSS_SELL_MISSING_LABELS[k]?.zh || k).join('、')
        const missEn = missingEvidence.map((k) => CROSS_SELL_MISSING_LABELS[k]?.en || k).join(', ')
        rationale = {
          zh: `僅列為待查線索：該買家曾購「${ownedNamesZh.join('、')}」，另有買家（${displayPeers.join('、')}）有「${prodNameZh}」歷史出貨，但因缺少${missZh}，尚未構成可正式提案依據，請先核對規格與通路適配。`,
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
        matchedSpecGroup: prodSpecGroup,
        peerBuyerAliases: displayPeers,
        qualifiedPeerAliases: qualifiedPeers.map((p) => p.peerAlias),
        specEvidence: evidenceTier === 'qualified' ? qualifiedSpecEvidence : '',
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
