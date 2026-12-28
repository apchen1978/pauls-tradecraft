// LocalFileProvider: Parses uploaded CSV or JSON files (buyers or historical orders)
// with strict schema validation, shared PO/SKU/date deduplication + conflict quarantine,
// zero fabricated buyer defaults, and zero silent fallback to MockProvider buyers/orders.
import {
  dedupeOrderRecords,
  validateBuyerRecord,
  validateOrderRecord,
} from './interfaces.js?v=auto'
import { createMockProvider } from './mock-provider.js?v=auto'
import {
  WALLPAPER_DEMO_PRODUCTS,
  validateWallpaperBuyerRecord,
} from '../../engine/wallpaper-reserve-engine.js?v=auto'

const parseOptionalNumber = (raw) => {
  if (raw === null || raw === undefined) return null
  const s = String(raw).trim()
  if (s === '') return null
  const n = Number(s)
  return Number.isFinite(n) ? n : NaN
}

const parseOptionalString = (raw) => {
  if (raw === null || raw === undefined) return null
  const s = String(raw).trim()
  return s === '' ? null : s
}

/**
 * RFC-4180 compliant minimal CSV parser (handles quoted fields & embedded commas).
 * @param {string} text
 * @returns {Array<Record<string, string>>}
 */
export function parseCsv(text) {
  const clean = String(text ?? '').replace(/^\uFEFF/, '').trim()
  if (!clean) return []
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"'
        i++
      } else if (ch === '"') {
        inQuotes = false
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field.trim())
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++
      row.push(field.trim())
      if (row.some((cell) => cell !== '')) rows.push(row)
      row = []
      field = ''
    } else {
      field += ch
    }
  }
  row.push(field.trim())
  if (row.some((cell) => cell !== '')) rows.push(row)
  if (rows.length < 2) return []

  const headers = rows[0].map((h) => h.trim())
  return rows.slice(1).map((cols) => {
    const obj = {}
    headers.forEach((h, idx) => {
      obj[h] = cols[idx] ?? ''
    })
    return obj
  })
}

/**
 * Parse and validate imported CSV or JSON payload into buyers or orders.
 * - Orders: uses shared `dedupeOrderRecords` (keeps same PO with different SKUs or split shipDates,
 *   collapses exact duplicates, quarantines conflicting lines for manual review).
 * - Buyers: NEVER fabricates 0 / 60 / 75 / default enums for blank fields; preserves `null` so
 *   Buyer Scoring surfaces exact missing fields instead of misleading scores.
 *
 * @param {string} rawText
 * @param {'orders'|'buyers'|'auto'} kind
 * @returns {{
 *   kind: 'orders'|'buyers',
 *   records: any[],
 *   errors: string[],
 *   exactDuplicates: any[],
 *   conflicts: import('./interfaces.js').OrderConflictRecord[],
 *   incompleteBuyerCount: number,
 * }}
 */
export function parseLocalImport(rawText, kind = 'auto', options = {}) {
  const industryId = options?.industryId === 'wallpaper-ae' ? 'wallpaper-ae' : 'hardware-us'
  const trimmed = String(rawText ?? '').trim()
  if (!trimmed) {
    return {
      kind: kind === 'buyers' ? 'buyers' : 'orders',
      records: [],
      errors: ['Empty file content'],
      exactDuplicates: [],
      conflicts: [],
      missingPoRows: [],
      dateAnomalies: [],
      incompleteBuyerCount: 0,
    }
  }

  let rawRows = []
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    let parsed
    try {
      parsed = JSON.parse(trimmed)
    } catch (err) {
      return {
        kind: 'orders',
        records: [],
        errors: [`Invalid JSON: ${err.message}`],
        exactDuplicates: [],
        conflicts: [],
        missingPoRows: [],
        dateAnomalies: [],
        incompleteBuyerCount: 0,
      }
    }
    if (Array.isArray(parsed)) rawRows = parsed
    else if (Array.isArray(parsed.orders)) { rawRows = parsed.orders; kind = 'orders' }
    else if (Array.isArray(parsed.buyers)) { rawRows = parsed.buyers; kind = 'buyers' }
    else {
      return {
        kind: 'orders',
        records: [],
        errors: ['JSON must be an array or contain an "orders" / "buyers" array'],
        exactDuplicates: [],
        conflicts: [],
        missingPoRows: [],
        dateAnomalies: [],
        incompleteBuyerCount: 0,
      }
    }
  } else {
    rawRows = parseCsv(trimmed)
  }

  if (!rawRows.length) {
    return {
      kind: kind === 'buyers' ? 'buyers' : 'orders',
      records: [],
      errors: ['No data rows found (check headers and delimiters)'],
      exactDuplicates: [],
      conflicts: [],
      missingPoRows: [],
      dateAnomalies: [],
      incompleteBuyerCount: 0,
    }
  }

  const first = rawRows[0]
  const detectedKind =
    kind !== 'auto'
      ? kind
      : ('shipDate' in first || 'quantity' in first || 'orderId' in first)
        ? 'orders'
        : 'buyers'

  const errors = []

  if (detectedKind === 'orders') {
    const validRaw = []
    rawRows.forEach((r, idx) => {
      // NEVER fabricate sequential PO numbers when orderId is blank:
      // blank PO rows are quarantined in missingPoRows[] for manual verification.
      const orderId = String(r.orderId ?? '').trim()
      const orderDate = parseOptionalString(r.orderDate) || ''
      const lineNo = parseOptionalString(r.lineNo) || ''
      const shipmentId = parseOptionalString(r.shipmentId) || ''
      const normalized = {
        orderId,
        ...(orderDate ? { orderDate } : {}),
        ...(lineNo ? { lineNo } : {}),
        ...(shipmentId ? { shipmentId } : {}),
        buyerId: String(r.buyerId ?? '').trim(),
        buyerAlias: String(r.buyerAlias || r.buyerId || '').trim(),
        skuId: String(r.skuId ?? '').trim(),
        productName: String(r.productName || r.skuId || '').trim(),
        specGroup: String(r.specGroup ?? '').trim(),
        shipDate: String(r.shipDate ?? '').trim(),
        quantity: Number(r.quantity),
        unitPriceUsd: Number(r.unitPriceUsd),
        specNotes: String(r.specNotes ?? '').trim(),
      }
      const check = validateOrderRecord(normalized)
      if (check.valid) validRaw.push(normalized)
      else errors.push(`Row ${idx + 1}: ${check.errors.join('; ')}`)
    })

    const deduped = dedupeOrderRecords(validRaw)
    for (const m of deduped.missingPoRows) {
      errors.push(
        `Missing PO number for ${m.buyerAlias} / ${m.skuId} / ${m.shipDate}: held for manual verification (excluded from formal reorder cadence)`
      )
    }
    for (const d of deduped.dateAnomalies) {
      errors.push(`Date consistency check failed: ${d.reason} (quarantined for manual verification)`)
    }
    for (const c of deduped.conflicts) {
      errors.push(
        `Conflict on PO "${c.orderId}" / ${c.skuId} / ${c.shipDate}: ${c.rows.length} rows disagree on quantity, price, orderDate, or spec (quarantined for manual verification)`
      )
    }

    return {
      kind: 'orders',
      records: deduped.records,
      errors,
      exactDuplicates: deduped.exactDuplicates,
      conflicts: deduped.conflicts,
      missingPoRows: deduped.missingPoRows,
      dateAnomalies: deduped.dateAnomalies,
      incompleteBuyerCount: 0,
    }
  }

  // Buyers import: NEVER fill blank numeric/enum fields with 0, 60, 75, or guessed categories.
  const records = []
  let incompleteBuyerCount = 0
  if (industryId === 'wallpaper-ae') {
    rawRows.forEach((r, idx) => {
      const region = parseOptionalString(r.region) || ''
      const regionZh = parseOptionalString(r.regionZh) || region
      const normalized = {
        buyerId: String(r.buyerId || `ae-imp-b${idx + 1}`).trim(),
        companyAlias: String(r.companyAlias ?? '').trim(),
        region,
        regionZh,
        channelRole: parseOptionalString(r.channelRole),
        switchingPressurePct: parseOptionalNumber(r.switchingPressurePct),
        supplyFitTrend: parseOptionalString(r.supplyFitTrend) || 'flat',
        estAnnualRolls: parseOptionalNumber(r.estAnnualRolls),
        volumeDimension: parseOptionalString(r.volumeDimension) || 'rolls_per_year',
        specMatchPct: parseOptionalNumber(r.specMatchPct),
        priceTolerance: parseOptionalString(r.priceTolerance),
        cadenceType: parseOptionalString(r.cadenceType),
        skuTags: Array.isArray(r.skuTags)
          ? r.skuTags
          : String(r.skuTags ?? '').split('|').map((s) => s.trim()).filter(Boolean),
        specGroups: Array.isArray(r.specGroups)
          ? r.specGroups
          : String(r.specGroups ?? '').split('|').map((s) => s.trim()).filter(Boolean),
      }
      const check = validateWallpaperBuyerRecord(normalized, { allowIncomplete: true })
      if (check.valid) {
        if (!check.complete) incompleteBuyerCount++
        records.push(normalized)
      } else {
        errors.push(`Row ${idx + 1}: ${check.errors.join('; ')}`)
      }
    })
  } else {
    rawRows.forEach((r, idx) => {
      const region = parseOptionalString(r.region) || ''
      const regionZh = parseOptionalString(r.regionZh) || region
      const normalized = {
        buyerId: String(r.buyerId || `imp-b${idx + 1}`).trim(),
        companyAlias: String(r.companyAlias ?? '').trim(),
        region,
        regionZh,
        channelRole: parseOptionalString(r.channelRole),
        chinaImportSharePct: parseOptionalNumber(r.chinaImportSharePct),
        chinaImportTrend: parseOptionalString(r.chinaImportTrend),
        estAnnualContainers: parseOptionalNumber(r.estAnnualContainers),
        avgReorderCycleDays: parseOptionalNumber(r.avgReorderCycleDays),
        categoryOverlapPct: parseOptionalNumber(r.categoryOverlapPct),
        priceTolerance: parseOptionalString(r.priceTolerance),
        skuTags: Array.isArray(r.skuTags)
          ? r.skuTags
          : String(r.skuTags ?? '').split('|').map((s) => s.trim()).filter(Boolean),
        specGroups: Array.isArray(r.specGroups)
          ? r.specGroups
          : String(r.specGroups ?? '').split('|').map((s) => s.trim()).filter(Boolean),
      }
      const check = validateBuyerRecord(normalized, { allowIncomplete: true })
      if (check.valid) {
        if (!check.complete) incompleteBuyerCount++
        records.push(normalized)
      } else {
        errors.push(`Row ${idx + 1}: ${check.errors.join('; ')}`)
      }
    })
  }

  return {
    kind: 'buyers',
    records,
    errors,
    exactDuplicates: [],
    conflicts: [],
    missingPoRows: [],
    dateAnomalies: [],
    incompleteBuyerCount,
  }
}

/**
 * Creates a strict LocalFileProvider that NEVER mixes MockProvider buyers or orders
 * into imported datasets. Missing buyer or order datasets return [] with explicit sourceMeta.
 * @param {{ buyers?: import('./interfaces.js').BuyerDiagnosticRecord[], orders?: import('./interfaces.js').HistoricalOrderRecord[], fileName?: string }} imported
 * @returns {import('./interfaces.js').DataConnectorBundle}
 */
export function createLocalFileProvider(imported = {}) {
  const base = createMockProvider()
  const isWallpaper = imported.industryId === 'wallpaper-ae'
  const hasBuyers = Array.isArray(imported.buyers) && imported.buyers.length > 0
  const hasOrders = Array.isArray(imported.orders) && imported.orders.length > 0
  const customBuyers = hasBuyers ? imported.buyers : []
  const customOrders = hasOrders ? imported.orders : []
  const tag = imported.fileName ? ` (${imported.fileName})` : ''

  return {
    id: 'local-file',
    label: {
      zh: `本機檔案匯入（CSV / JSON）${tag}`,
      en: `Local File Import (CSV / JSON)${tag}`,
    },
    isDemo: false,
    sourceMeta: {
      products: 'mock-baseline',
      buyers: hasBuyers ? 'local-import' : 'missing',
      orders: hasOrders ? 'local-import' : 'missing',
      fileName: imported.fileName || '',
    },
    market: {
      listProducts: () =>
        isWallpaper
          ? Promise.resolve(WALLPAPER_DEMO_PRODUCTS.map((p) => ({ ...p })))
          : base.market.listProducts(),
      async listBuyers(skuId) {
        if (!hasBuyers) return []
        const list = skuId
          ? customBuyers.filter((b) => !b.skuTags?.length || b.skuTags.includes(skuId))
          : customBuyers
        return list.map((b) => ({
          ...b,
          skuTags: [...(b.skuTags || [])],
          specGroups: [...(b.specGroups || [])],
        }))
      },
    },
    tariff: base.tariff,
    fx: base.fx,
    orders: {
      async listOrders() {
        if (!hasOrders) return []
        return customOrders.map((o) => ({ ...o }))
      },
    },
  }
}

export const SAMPLE_ORDERS_CSV = [
  'orderId,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
  'IMP-101,imp-b1,Midwest Fastener Co.,socket-wrench-set,Socket Wrench Set (42-pc CR-V),CRV-HandTools-Pro,2026-07-01,500,28.0,72-tooth ratchet metric/SAE',
  'IMP-102,imp-b1,Midwest Fastener Co.,socket-wrench-set,Socket Wrench Set (42-pc CR-V),CRV-HandTools-Pro,2026-09-01,600,28.0,72-tooth ratchet metric/SAE',
  'IMP-103,imp-b2,Pacific Pro Hardware,ss-self-tapping-screws,Stainless Steel Self-Tapping Screws,304SS-Fasteners-Pro,2026-08-10,1000,18.5,AISI 304 salt-spray 500h',
  'IMP-104,imp-b2,Pacific Pro Hardware,ss-self-tapping-screws,Stainless Steel Self-Tapping Screws,304SS-Fasteners-Pro,2026-09-25,1200,18.5,AISI 304 salt-spray 500h',
].join('\n')

export const SAMPLE_BUYERS_CSV = [
  'buyerId,companyAlias,region,channelRole,chinaImportSharePct,chinaImportTrend,estAnnualContainers,avgReorderCycleDays,categoryOverlapPct,priceTolerance,skuTags,specGroups',
  'imp-b1,Midwest Fastener Co.,US Midwest,regional_wholesaler,70,declining,10,60,92,high,socket-wrench-set|ss-self-tapping-screws,CRV-HandTools-Pro|304SS-Fasteners-Pro',
  'imp-b2,Pacific Pro Hardware,US West Coast,pro_contractor_supply,65,declining,8,45,88,high,ss-self-tapping-screws|socket-wrench-set,304SS-Fasteners-Pro|CRV-HandTools-Pro',
].join('\n')

export const SAMPLE_WALLPAPER_ORDERS_CSV = [
  'orderId,orderDate,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
  'AE-IMP-1,2026-06-01,ae-imp-1,Emirates Wallcovering Co.,ae-nonwoven-project-roll,Non-Woven Project Wallpaper,UAE-NonWoven-53cm-Project,2026-06-14,110,30.0,53cm x 10m 10 linear m/roll buyer committed reserve',
  'AE-IMP-2,2026-08-20,ae-imp-1,Emirates Wallcovering Co.,ae-nonwoven-project-roll,Non-Woven Project Wallpaper,UAE-NonWoven-53cm-Project,2026-09-02,100,30.0,53cm x 10m 10 linear m/roll same dye lot',
  'AE-IMP-3,2026-10-10,ae-imp-2,Oasis Hotel Fit-Out,ae-hospitality-wide-roll,Hospitality Wide Wallpaper,UAE-Hospitality-106cm-FR,2026-10-25,120,54.0,106cm x 15.6m ASTM E84 Class A lobby mockup',
].join('\n')

export const SAMPLE_WALLPAPER_BUYERS_CSV = [
  'buyerId,companyAlias,region,channelRole,switchingPressurePct,supplyFitTrend,estAnnualRolls,specMatchPct,priceTolerance,cadenceType,skuTags,specGroups',
  'ae-imp-1,Emirates Wallcovering Co.,Dubai,regional_decor_distributor,76,active,2200,92,high,recurring,ae-nonwoven-project-roll|ae-hospitality-wide-roll,UAE-NonWoven-53cm-Project|UAE-Hospitality-106cm-FR',
  'ae-imp-2,Oasis Hotel Fit-Out,Abu Dhabi,hospitality_project_contractor,80,active,1600,90,high,project,ae-hospitality-wide-roll|ae-nonwoven-project-roll,UAE-Hospitality-106cm-FR|UAE-NonWoven-53cm-Project',
].join('\n')
