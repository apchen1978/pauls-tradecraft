// Data Connector Contracts, Strict Validators & Shared Order Deduplication
// Zero-dependency ES module using JSDoc @typedefs aligned with schemas/diagnostic.schema.json.

/**
 * @typedef {Object} OwnerThresholds
 * @property {number} minContributionRatePct     - Decision-maker adjusted contribution rate redline (e.g. 15)
 * @property {number} [minNetMarginPct]          - Legacy alias normalized into minContributionRatePct
 * @property {number} warningMarginBufferPct     - Yellow-light buffer above redline (e.g. 3)
 * @property {number} overdueAlertDays           - Reorder overdue threshold in days (e.g. 15)
 * @property {number} maxAnnualContainers        - Max annual containers before SME-capacity warning (e.g. 24)
 */

/**
 * @typedef {Object} TariffMarginInput
 * @property {string} skuId
 * @property {string} productName
 * @property {string} [productNameZh]
 * @property {string} htsCode
 * @property {'FOB'|'CIF'|'DDP'} incoterm
 * @property {'USD'|'TWD'} currency
 * @property {number} fxRateTwdPerUsd
 * @property {number} baselineFxRate
 * @property {number} unitPriceUsd
 * @property {number} unitMfgCostUsd
 * @property {number} preExportCostPerUnitUsd
 * @property {number} intlFreightInsPerUnitUsd
 * @property {number} moq
 * @property {number} baseDutyPct
 * @property {number} extraDutyPct
 * @property {boolean} antiDumpingFlag
 * @property {number} sellerDutySharePct
 * @property {{ enabled: boolean, usLocalServiceFeePerUnitUsd: number }} usWarehouseSplit
 * @property {string} [specGroup]
 */

/**
 * @typedef {Object} BuyerDiagnosticRecord
 * @property {string} buyerId
 * @property {string} companyAlias
 * @property {string} region
 * @property {string} [regionZh]
 * @property {'regional_wholesaler'|'pro_contractor_supply'|'national_big_box'|'hardware_distributor'|null} channelRole
 * @property {number|null} chinaImportSharePct
 * @property {'declining'|'flat'|'rising'|null} chinaImportTrend
 * @property {number|null} estAnnualContainers
 * @property {number|null} avgReorderCycleDays
 * @property {number|null} categoryOverlapPct
 * @property {'high'|'medium'|'low'|null} priceTolerance
 * @property {string[]} skuTags
 * @property {string[]} [specGroups]
 */

/**
 * @typedef {Object} HistoricalOrderRecord
 * @property {string} orderId
 * @property {string} [orderDate]   - Optional PO order date (strict ISO YYYY-MM-DD)
 * @property {string|number} [lineNo]     - Optional ERP line number
 * @property {string} [shipmentId]  - Optional split-shipment / packing-list ID
 * @property {string} buyerId
 * @property {string} buyerAlias
 * @property {string} skuId
 * @property {string} productName
 * @property {string} [specGroup]
 * @property {string} shipDate      - Strict calendar ISO YYYY-MM-DD
 * @property {number} quantity
 * @property {number} unitPriceUsd
 * @property {string} [specNotes]
 */

/**
 * @typedef {Object} OrderConflictRecord
 * @property {string} lineKey
 * @property {string} orderId
 * @property {string} buyerId
 * @property {string} buyerAlias
 * @property {string} skuId
 * @property {string} shipDate
 * @property {HistoricalOrderRecord[]} rows
 * @property {string} reason
 */

/**
 * @typedef {Object} ConnectorSourceMeta
 * @property {'mock'|'mock-baseline'|'local-import'|'external-api'|'missing'} products
 * @property {'mock'|'local-import'|'external-api'|'missing'} buyers
 * @property {'mock'|'local-import'|'external-api'|'missing'} orders
 * @property {string} [fileName]
 */

/**
 * @typedef {Object} MarketDataProvider
 * @property {() => Promise<TariffMarginInput[]>} listProducts
 * @property {(skuId?: string) => Promise<BuyerDiagnosticRecord[]>} listBuyers
 */

/**
 * @typedef {Object} TariffRateProvider
 * @property {(htsCode: string) => Promise<{ htsCode: string, baseDutyPct: number, extraDutyPct: number, antiDumpingFlag: boolean, sourceNote: string }>} getRates
 */

/**
 * @typedef {Object} FXRateProvider
 * @property {() => Promise<{ pair: string, rate: number, asOf: string, isDemo: boolean }>} getSpotRate
 */

/**
 * @typedef {Object} CustomerOrderProvider
 * @property {() => Promise<HistoricalOrderRecord[]>} listOrders
 */

/**
 * @typedef {Object} DataConnectorBundle
 * @property {string} id
 * @property {{ zh: string, en: string }} label
 * @property {boolean} isDemo
 * @property {ConnectorSourceMeta} sourceMeta
 * @property {MarketDataProvider} market
 * @property {TariffRateProvider} tariff
 * @property {FXRateProvider} fx
 * @property {CustomerOrderProvider} orders
 */

export const DEFAULT_OWNER_THRESHOLDS = Object.freeze({
  minContributionRatePct: 15,
  minNetMarginPct: 15,
  warningMarginBufferPct: 3,
  overdueAlertDays: 15,
  maxAnnualContainers: 24,
})

export const VALID_INCOTERMS = Object.freeze(['FOB', 'CIF', 'DDP'])
export const VALID_CURRENCIES = Object.freeze(['USD', 'TWD'])
export const VALID_CHANNEL_ROLES = Object.freeze([
  'regional_wholesaler',
  'pro_contractor_supply',
  'national_big_box',
  'hardware_distributor',
])
export const VALID_TRENDS = Object.freeze(['declining', 'flat', 'rising'])
export const VALID_PRICE_TOLERANCES = Object.freeze(['high', 'medium', 'low'])

export const BUYER_KEY_FIELDS = Object.freeze([
  'channelRole',
  'chinaImportSharePct',
  'chinaImportTrend',
  'estAnnualContainers',
  'avgReorderCycleDays',
  'categoryOverlapPct',
  'priceTolerance',
])

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const isFiniteNum = (v) => typeof v === 'number' && Number.isFinite(v)
const isMissingVal = (v) => v === null || v === undefined || (typeof v === 'string' && v.trim() === '')

/**
 * Strictly validates an ISO YYYY-MM-DD calendar date (rejects e.g. 2026-02-30 or 2026-04-31).
 * @param {string} raw
 * @returns {boolean}
 */
export function isValidIsoCalendarDate(raw) {
  const s = String(raw ?? '').trim()
  if (!ISO_DATE_RE.test(s)) return false
  const [y, m, d] = s.split('-').map(Number)
  if (m < 1 || m > 12 || d < 1 || d > 31) return false
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
}

/**
 * Returns current local date formatted as ISO YYYY-MM-DD.
 * @param {Date} [now]
 * @returns {string}
 */
export function todayIsoDate(now = new Date()) {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * @param {Partial<OwnerThresholds>} raw
 * @returns {OwnerThresholds}
 */
export function normalizeThresholds(raw = {}) {
  const clamp = (val, fallback, min, max) => {
    const n = Number(val)
    if (!Number.isFinite(n)) return fallback
    return Math.min(max, Math.max(min, n))
  }
  const redlineRaw =
    raw.minContributionRatePct !== undefined ? raw.minContributionRatePct : raw.minNetMarginPct
  const minContributionRatePct = clamp(
    redlineRaw,
    DEFAULT_OWNER_THRESHOLDS.minContributionRatePct,
    0,
    80
  )
  return {
    minContributionRatePct,
    minNetMarginPct: minContributionRatePct,
    warningMarginBufferPct: clamp(
      raw.warningMarginBufferPct,
      DEFAULT_OWNER_THRESHOLDS.warningMarginBufferPct,
      0,
      30
    ),
    overdueAlertDays: Math.round(
      clamp(raw.overdueAlertDays, DEFAULT_OWNER_THRESHOLDS.overdueAlertDays, 1, 365)
    ),
    maxAnnualContainers: Math.round(
      clamp(raw.maxAnnualContainers, DEFAULT_OWNER_THRESHOLDS.maxAnnualContainers, 1, 500)
    ),
  }
}

/**
 * @param {TariffMarginInput} item
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateTariffInput(item) {
  const errors = []
  if (!item || typeof item !== 'object') return { valid: false, errors: ['Input must be an object'] }
  if (!String(item.skuId ?? '').trim()) errors.push('skuId is required')
  if (!String(item.productName ?? '').trim()) errors.push('productName is required')
  if (!String(item.htsCode ?? '').trim()) errors.push('htsCode is required')
  if (!VALID_INCOTERMS.includes(item.incoterm)) errors.push(`incoterm must be one of ${VALID_INCOTERMS.join('/')}`)
  if (!VALID_CURRENCIES.includes(item.currency)) errors.push(`currency must be one of ${VALID_CURRENCIES.join('/')}`)
  if (!isFiniteNum(item.fxRateTwdPerUsd) || item.fxRateTwdPerUsd <= 0) errors.push('fxRateTwdPerUsd must be > 0')
  if (!isFiniteNum(item.baselineFxRate) || item.baselineFxRate <= 0) errors.push('baselineFxRate must be > 0')
  if (!isFiniteNum(item.unitPriceUsd) || item.unitPriceUsd <= 0) errors.push('unitPriceUsd must be > 0')
  if (!isFiniteNum(item.unitMfgCostUsd) || item.unitMfgCostUsd < 0) errors.push('unitMfgCostUsd must be >= 0')
  if (!isFiniteNum(item.preExportCostPerUnitUsd) || item.preExportCostPerUnitUsd < 0) errors.push('preExportCostPerUnitUsd must be >= 0')
  if (!isFiniteNum(item.intlFreightInsPerUnitUsd) || item.intlFreightInsPerUnitUsd < 0) errors.push('intlFreightInsPerUnitUsd must be >= 0')
  if (!isFiniteNum(item.moq) || item.moq < 1) errors.push('moq must be >= 1')
  if (!isFiniteNum(item.baseDutyPct) || item.baseDutyPct < 0 || item.baseDutyPct > 200) errors.push('baseDutyPct must be 0..200')
  if (!isFiniteNum(item.extraDutyPct) || item.extraDutyPct < 0 || item.extraDutyPct > 300) errors.push('extraDutyPct must be 0..300')
  if (!isFiniteNum(item.sellerDutySharePct) || item.sellerDutySharePct < 0 || item.sellerDutySharePct > 100) errors.push('sellerDutySharePct must be 0..100')
  const split = item.usWarehouseSplit
  if (!split || typeof split !== 'object' || !isFiniteNum(split.usLocalServiceFeePerUnitUsd) || split.usLocalServiceFeePerUnitUsd < 0) {
    errors.push('usWarehouseSplit.usLocalServiceFeePerUnitUsd must be >= 0')
  }
  return { valid: errors.length === 0, errors }
}

/**
 * Inspects a BuyerDiagnosticRecord without silently fabricating missing values.
 * Separates hard format/range `errors` from `missingFields` (evidence gaps that pause scoring).
 * @param {BuyerDiagnosticRecord} row
 * @param {{ allowIncomplete?: boolean }} [options]
 * @returns {{ valid: boolean, complete: boolean, missingFields: string[], errors: string[] }}
 */
export function validateBuyerRecord(row, options = {}) {
  const errors = []
  const missingFields = []
  if (!row || typeof row !== 'object') {
    return { valid: false, complete: false, missingFields: [...BUYER_KEY_FIELDS], errors: ['Buyer must be an object'] }
  }
  if (!String(row.buyerId ?? '').trim()) errors.push('buyerId is required')
  if (!String(row.companyAlias ?? '').trim()) errors.push('companyAlias is required')

  if (isMissingVal(row.channelRole)) missingFields.push('channelRole')
  else if (!VALID_CHANNEL_ROLES.includes(row.channelRole)) errors.push(`channelRole invalid: ${row.channelRole}`)

  if (isMissingVal(row.chinaImportSharePct)) missingFields.push('chinaImportSharePct')
  else if (!isFiniteNum(row.chinaImportSharePct) || row.chinaImportSharePct < 0 || row.chinaImportSharePct > 100) {
    errors.push('chinaImportSharePct must be 0..100')
  }

  if (isMissingVal(row.chinaImportTrend)) missingFields.push('chinaImportTrend')
  else if (!VALID_TRENDS.includes(row.chinaImportTrend)) errors.push(`chinaImportTrend invalid: ${row.chinaImportTrend}`)

  if (isMissingVal(row.estAnnualContainers)) missingFields.push('estAnnualContainers')
  else if (!isFiniteNum(row.estAnnualContainers) || row.estAnnualContainers < 0) {
    errors.push('estAnnualContainers must be >= 0')
  }

  if (isMissingVal(row.avgReorderCycleDays)) missingFields.push('avgReorderCycleDays')
  else if (!isFiniteNum(row.avgReorderCycleDays) || row.avgReorderCycleDays < 1) {
    errors.push('avgReorderCycleDays must be >= 1')
  }

  if (isMissingVal(row.categoryOverlapPct)) missingFields.push('categoryOverlapPct')
  else if (!isFiniteNum(row.categoryOverlapPct) || row.categoryOverlapPct < 0 || row.categoryOverlapPct > 100) {
    errors.push('categoryOverlapPct must be 0..100')
  }

  if (isMissingVal(row.priceTolerance)) missingFields.push('priceTolerance')
  else if (!VALID_PRICE_TOLERANCES.includes(row.priceTolerance)) errors.push(`priceTolerance invalid: ${row.priceTolerance}`)

  if (!Array.isArray(row.skuTags)) errors.push('skuTags must be an array')

  const complete = missingFields.length === 0
  const valid = errors.length === 0 && (options.allowIncomplete ? true : complete)
  return { valid, complete, missingFields, errors }
}

/**
 * @param {HistoricalOrderRecord} row
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateOrderRecord(row) {
  const errors = []
  if (!row || typeof row !== 'object') return { valid: false, errors: ['Order must be an object'] }
  if (!String(row.buyerId ?? '').trim()) errors.push('buyerId is required')
  if (!String(row.skuId ?? '').trim()) errors.push('skuId is required')
  if (!String(row.productName ?? '').trim()) errors.push('productName is required')
  if (!isValidIsoCalendarDate(row.shipDate)) {
    errors.push(`shipDate must be a real calendar date YYYY-MM-DD (got "${row.shipDate}")`)
  }
  const rawOrderDate = String(row.orderDate ?? '').trim()
  if (rawOrderDate && !isValidIsoCalendarDate(rawOrderDate)) {
    errors.push(`orderDate must be a real calendar date YYYY-MM-DD (got "${row.orderDate}")`)
  }
  if (!isFiniteNum(row.quantity) || row.quantity <= 0) errors.push('quantity must be > 0')
  if (!isFiniteNum(row.unitPriceUsd) || row.unitPriceUsd <= 0) errors.push('unitPriceUsd must be > 0')
  return { valid: errors.length === 0, errors }
}

/**
 * Unified order-line deduplication & PO-first date-consistency guard shared by
 * LocalFileProvider, Reorder Engine, and Cross-Sell Engine.
 *
 * Validation order (PO-level BEFORE line dedupe & conflict exclusion):
 * 1. Validate each row and quarantine blank-PO rows into `missingPoRows[]`.
 * 2. Collect ALL raw valid-PO rows per `(buyerId, orderId)` BEFORE line dedupe:
 *    - If any row has `orderDate > shipDate`, quarantine the ENTIRE PO (`kind: 'order_after_ship'`)
 *      so normal sibling lines on that PO cannot form a new purchase event.
 *    - If the PO carries multiple conflicting `orderDate` values across any of its raw lines,
 *      quarantine the ENTIRE PO (`kind: 'conflicting_order_dates'`).
 * 3. Run line-level dedupe on `(orderId, buyerId, skuId, shipDate, lineNo, shipmentId)` to record
 *    `exactDuplicates[]` and preserve original line-level payload `conflicts[]`.
 * 4. Emit verified `records[]` strictly excluding all conflicted lines and all date-anomalous POs.
 *
 * @param {HistoricalOrderRecord[]} orders
 * @returns {{
 *   records: HistoricalOrderRecord[],
 *   exactDuplicates: HistoricalOrderRecord[],
 *   conflicts: OrderConflictRecord[],
 *   missingPoRows: HistoricalOrderRecord[],
 *   dateAnomalies: Array<{ kind: 'order_after_ship'|'conflicting_order_dates', orderId: string, buyerId: string, buyerAlias: string, skuId?: string, orderDate?: string, shipDate?: string, orderDates?: string[], rows: HistoricalOrderRecord[], reason: string }>,
 *   invalidCount: number,
 * }}
 */
export function dedupeOrderRecords(orders) {
  const validPoRows = []
  const missingPoRows = []
  const dateAnomalies = []
  let invalidCount = 0

  const normKeyPart = (v) => String(v ?? '').trim().toLowerCase()
  const payloadSignature = (o) =>
    [
      Number(o.quantity),
      Number(o.unitPriceUsd),
      String(o.specGroup ?? '').trim(),
      String(o.specNotes ?? '').trim(),
      String(o.orderDate ?? '').trim(),
    ].join('|')

  // Phase 0: Validate raw rows & separate missing-PO lines
  for (const order of orders || []) {
    if (!validateOrderRecord(order).valid) {
      invalidCount++
      continue
    }
    const orderId = String(order.orderId ?? '').trim()
    if (!orderId) {
      missingPoRows.push(order)
      continue
    }
    validPoRows.push(order)
  }

  // Phase 1: Collect ALL raw valid date info per (buyerId, orderId) BEFORE line dedupe / conflict exclusion
  const poBuckets = new Map()
  for (const order of validPoRows) {
    const poKey = `${normKeyPart(order.buyerId)}::${normKeyPart(order.orderId)}`
    if (!poBuckets.has(poKey)) {
      poBuckets.set(poKey, { rows: [], orderDates: new Set(), afterShipRows: [] })
    }
    const bucket = poBuckets.get(poKey)
    bucket.rows.push(order)
    const od = String(order.orderDate ?? '').trim()
    const sd = String(order.shipDate).trim()
    if (od) {
      bucket.orderDates.add(od)
      if (od > sd) bucket.afterShipRows.push(order)
    }
  }

  const taintedPoKeys = new Set()
  for (const [poKey, bucket] of poBuckets) {
    const first = bucket.rows[0]
    if (bucket.afterShipRows.length > 0) {
      taintedPoKeys.add(poKey)
      for (const bad of bucket.afterShipRows) {
        const od = String(bad.orderDate).trim()
        const sd = String(bad.shipDate).trim()
        dateAnomalies.push({
          kind: 'order_after_ship',
          orderId: bad.orderId,
          buyerId: bad.buyerId,
          buyerAlias: bad.buyerAlias || bad.buyerId,
          skuId: bad.skuId,
          orderDate: od,
          shipDate: sd,
          rows: [...bucket.rows],
          reason: `orderDate (${od}) is later than shipDate (${sd}); all ${bucket.rows.length} line(s) of PO "${bad.orderId}" quarantined for manual review`,
        })
      }
    }
    if (bucket.orderDates.size > 1) {
      taintedPoKeys.add(poKey)
      const sortedDates = [...bucket.orderDates].sort()
      dateAnomalies.push({
        kind: 'conflicting_order_dates',
        orderId: first.orderId,
        buyerId: first.buyerId,
        buyerAlias: first.buyerAlias || first.buyerId,
        orderDates: sortedDates,
        rows: [...bucket.rows],
        reason: `Conflicting orderDate values (${sortedDates.join(' vs ')}) for buyer "${first.buyerAlias || first.buyerId}" PO "${first.orderId}"; all ${bucket.rows.length} line(s) quarantined`,
      })
    }
  }

  // Phase 2: Line-level dedupe & payload conflict preservation across all valid-PO rows
  const byKey = new Map()
  const exactDuplicates = []
  const conflictMap = new Map()

  for (const order of validPoRows) {
    const orderId = String(order.orderId).trim()
    const shipDate = String(order.shipDate).trim()
    const lineKey = [
      normKeyPart(orderId),
      normKeyPart(order.buyerId),
      normKeyPart(order.skuId),
      shipDate,
      normKeyPart(order.lineNo),
      normKeyPart(order.shipmentId),
    ].join('::')

    const sig = payloadSignature(order)

    if (conflictMap.has(lineKey)) {
      const entry = conflictMap.get(lineKey)
      if (!entry.sigs.has(sig)) {
        entry.sigs.add(sig)
        entry.rows.push(order)
      }
      continue
    }

    if (!byKey.has(lineKey)) {
      byKey.set(lineKey, { order, sig })
      continue
    }

    const existing = byKey.get(lineKey)
    if (existing.sig === sig) {
      exactDuplicates.push(order)
    } else {
      byKey.delete(lineKey)
      conflictMap.set(lineKey, {
        lineKey,
        orderId,
        buyerId: order.buyerId,
        buyerAlias: order.buyerAlias || existing.order.buyerAlias || order.buyerId,
        skuId: order.skuId,
        shipDate,
        lineNo: order.lineNo ?? '',
        shipmentId: order.shipmentId ?? '',
        rows: [existing.order, order],
        sigs: new Set([existing.sig, sig]),
        reason: 'Same PO, buyer, SKU, shipDate, lineNo, and shipmentId with conflicting quantity, price, orderDate, or spec details',
      })
    }
  }

  // Phase 3: Verified records strictly exclude both line-conflicted keys and PO-tainted date anomalies
  const records = [...byKey.values()]
    .map((v) => v.order)
    .filter((rec) => !taintedPoKeys.has(`${normKeyPart(rec.buyerId)}::${normKeyPart(rec.orderId)}`))
  const conflicts = [...conflictMap.values()].map(({ sigs: _sigs, ...rest }) => rest)
  return { records, exactDuplicates, conflicts, missingPoRows, dateAnomalies, invalidCount }
}

/**
 * Validates that a DataConnectorBundle implements all four required providers.
 * @param {DataConnectorBundle} bundle
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateConnectorBundle(bundle) {
  const errors = []
  if (!bundle || typeof bundle !== 'object') return { valid: false, errors: ['Connector bundle must be an object'] }
  if (typeof bundle.market?.listProducts !== 'function') errors.push('market.listProducts() missing')
  if (typeof bundle.market?.listBuyers !== 'function') errors.push('market.listBuyers() missing')
  if (typeof bundle.tariff?.getRates !== 'function') errors.push('tariff.getRates() missing')
  if (typeof bundle.fx?.getSpotRate !== 'function') errors.push('fx.getSpotRate() missing')
  if (typeof bundle.orders?.listOrders !== 'function') errors.push('orders.listOrders() missing')
  return { valid: errors.length === 0, errors }
}
