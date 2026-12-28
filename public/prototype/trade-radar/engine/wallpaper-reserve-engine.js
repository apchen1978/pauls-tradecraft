// P12-C: UAE Wallpaper & Building Materials Diagnostic Engine
// - Hand-verifiable dye-lot reserve stock simulation ("Who pays for extra same-dye-lot rolls?").
// - Strict accounting separation: unsold reserve rolls are tracked as Inventory Working-Capital Tie-Up,
//   NEVER double-deducted from sold contribution and NEVER booked immediately as realized loss.
// - Explicit roll geometry (width cm × length m => linear metres [直米] and area m²).
// - Industry-specific UAE buyers (in rolls/yr, never containers/yr) with universal 3-pillar demo scoring
//   (40/35/25), SME roll-cap exclusion, zero-fabrication missing-field pause, and project-milestone awareness.

import { normalizeThresholds } from '../services/dataConnectors/interfaces.js?v=auto'
import { WALLPAPER_ROLL_SPECS } from './industry-profiles.js?v=auto'

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100
const round4 = (n) => Math.round((n + Number.EPSILON) * 10000) / 10000
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

export const WALLPAPER_DEMO_REFERENCE_DATE = '2026-12-28'
export const DEFAULT_MAX_ANNUAL_ROLLS = 5000

export const WALLPAPER_BOUNDS = Object.freeze({
  minRollWidthCm: 10,
  maxRollWidthCm: 300,
  minRollLengthM: 1,
  maxRollLengthM: 100,
})

/**
 * Independent synthetic project reserve case from AG-P12.md (P12-C):
 * - Base order: 100 rolls @ US$30/roll, mfg cost US$18/roll
 * - Extra same-dye-lot reserve: 10 rolls
 * - Both options produce 110 rolls => mfg outlay US$1,980
 * - Buyer commits all 110 rolls => revenue US$3,300
 * - Supplier holds 10 rolls => revenue US$3,000 (diff US$300) + US$180 inventory tie-up (NOT realized loss)
 */
export const DEFAULT_WALLPAPER_CASE = Object.freeze({
  skuId: 'ae-nonwoven-project-roll',
  productName: 'Non-Woven Project Wallpaper (Same Dye-Lot Reserve)',
  productNameZh: '阿聯工程用不織布壁紙（同染批預留補貨）',
  specId: '53cm-10m',
  rollWidthCm: 53,
  rollLengthM: 10,
  baseOrderQty: 100,
  reserveQty: 10,
  unitPriceUsd: 30,
  unitMfgCostUsd: 18,
  reserveArrangement: 'supplier_holds', // 'buyer_commits' | 'supplier_holds'
  uaeDutyRefPct: 5,
  uaeDutyVerified: false,
  specGroup: 'UAE-NonWoven-53cm-Project',
})

export const WALLPAPER_DEMO_PRODUCTS = Object.freeze([
  {
    ...DEFAULT_WALLPAPER_CASE,
  },
  {
    skuId: 'ae-hospitality-wide-roll',
    productName: 'Hospitality Wide Vinyl-Backed Wallpaper (106 cm Contract)',
    productNameZh: '飯店工程寬幅防焰壁紙（106 cm 工程卷）',
    specId: '106cm-15.6m',
    rollWidthCm: 106,
    rollLengthM: 15.6,
    baseOrderQty: 120,
    reserveQty: 15,
    unitPriceUsd: 54,
    unitMfgCostUsd: 32,
    reserveArrangement: 'supplier_holds',
    uaeDutyRefPct: 5,
    uaeDutyVerified: false,
    specGroup: 'UAE-Hospitality-106cm-FR',
  },
])

export const WALLPAPER_ROLE_LABELS = Object.freeze({
  regional_decor_distributor: ['Regional wallcovering distributor', '區域建材與壁紙經銷商'],
  hospitality_project_contractor: ['Hospitality fit-out contractor', '飯店與商辦工程承包商'],
  interior_wholesaler: ['Interior materials wholesaler', '室內裝修材料批發商'],
  mega_developer_procurement: ['Mega-developer procurement (over SME cap)', '大型開發商集採（超過承接量）'],
  boutique_showroom: ['Boutique showroom', '選品展間／零售通路'],
})

export const WALLPAPER_BUYER_FIELD_LABELS = Object.freeze({
  channelRole: { zh: '通路角色', en: 'Channel role' },
  switchingPressurePct: { zh: '交期／色差轉換動機（%）', en: 'Lead-time / dye-lot switch pressure (%)' },
  estAnnualRolls: { zh: '預估年採購卷數（卷／年）', en: 'Est. annual volume (rolls/yr)' },
  specMatchPct: { zh: '卷寬與防火規格吻合度（%）', en: 'Width & fire-spec match (%)' },
  priceTolerance: { zh: '價格容忍度', en: 'Price tolerance' },
  cadenceType: { zh: '採購型態（返單／工程案）', en: 'Buying pattern (repeat / project)' },
})

export const WALLPAPER_DEMO_BUYERS = Object.freeze([
  {
    buyerId: 'ae-b1',
    companyAlias: 'Saffron Arch Interiors',
    region: 'Dubai (Al Quoz / Design District)',
    regionZh: '阿聯杜拜（設計區與建材批發）',
    channelRole: 'regional_decor_distributor',
    switchingPressurePct: 78,
    supplyFitTrend: 'active',
    estAnnualRolls: 2400,
    volumeDimension: 'rolls_per_year',
    specMatchPct: 94,
    priceTolerance: 'high',
    cadenceType: 'recurring',
    avgReorderCycleDays: 75,
    skuTags: ['ae-nonwoven-project-roll', 'ae-hospitality-wide-roll'],
    specGroups: ['UAE-NonWoven-53cm-Project', 'UAE-Hospitality-106cm-FR'],
  },
  {
    buyerId: 'ae-b2',
    companyAlias: 'Dune Meridian Hospitality',
    region: 'Abu Dhabi (Hospitality Fit-Out)',
    regionZh: '阿聯阿布達比（飯店工程承包）',
    channelRole: 'hospitality_project_contractor',
    switchingPressurePct: 82,
    supplyFitTrend: 'active',
    estAnnualRolls: 1800,
    volumeDimension: 'rolls_per_year',
    specMatchPct: 90,
    priceTolerance: 'high',
    cadenceType: 'project',
    avgReorderCycleDays: null,
    skuTags: ['ae-nonwoven-project-roll', 'ae-hospitality-wide-roll'],
    specGroups: ['UAE-NonWoven-53cm-Project', 'UAE-Hospitality-106cm-FR'],
  },
  {
    buyerId: 'ae-b3',
    companyAlias: 'Oriel Bay Decor Trading',
    region: 'Sharjah / Northern Emirates',
    regionZh: '阿聯沙迦（區域批發）',
    channelRole: 'interior_wholesaler',
    switchingPressurePct: 62,
    supplyFitTrend: 'flat',
    estAnnualRolls: 1500,
    volumeDimension: 'rolls_per_year',
    specMatchPct: 84,
    priceTolerance: 'medium',
    cadenceType: 'recurring',
    avgReorderCycleDays: 90,
    skuTags: ['ae-nonwoven-project-roll'],
    specGroups: ['UAE-NonWoven-53cm-Project'],
  },
  {
    buyerId: 'ae-b4',
    companyAlias: 'Gulf Mega-Developer Supply',
    region: 'UAE Nationwide (Mega Projects)',
    regionZh: '阿聯大型開發商集採（範例超限買家）',
    channelRole: 'mega_developer_procurement',
    switchingPressurePct: 85,
    supplyFitTrend: 'active',
    estAnnualRolls: 14000,
    volumeDimension: 'rolls_per_year',
    specMatchPct: 88,
    priceTolerance: 'low',
    cadenceType: 'project',
    avgReorderCycleDays: null,
    skuTags: ['ae-nonwoven-project-roll', 'ae-hospitality-wide-roll'],
    specGroups: ['UAE-NonWoven-53cm-Project', 'UAE-Hospitality-106cm-FR'],
  },
  {
    buyerId: 'ae-b5',
    companyAlias: 'Al Noor Boutique Showroom',
    region: 'Dubai (Jumeirah)',
    regionZh: '阿聯杜拜（選品展間・資料待補）',
    channelRole: 'boutique_showroom',
    switchingPressurePct: 64,
    supplyFitTrend: 'flat',
    estAnnualRolls: null,
    volumeDimension: 'rolls_per_year',
    specMatchPct: 80,
    priceTolerance: null,
    cadenceType: 'project',
    avgReorderCycleDays: null,
    skuTags: ['ae-nonwoven-project-roll'],
    specGroups: ['UAE-NonWoven-53cm-Project'],
  },
])

export const WALLPAPER_DEMO_ORDERS = Object.freeze([
  // Saffron Arch Interiors: recurring distributor (3 distinct POs, ~75d cycle; last ship 2026-09-20 => 99d ago on 2026-12-28 => 24d overdue RED)
  {
    orderId: 'AE-PO-101',
    orderDate: '2026-04-08',
    buyerId: 'ae-b1',
    buyerAlias: 'Saffron Arch Interiors',
    skuId: 'ae-nonwoven-project-roll',
    productName: 'Non-Woven Project Wallpaper (53 cm × 10 m)',
    specGroup: 'UAE-NonWoven-53cm-Project',
    shipDate: '2026-04-22',
    quantity: 120,
    unitPriceUsd: 30,
    specNotes: '53cm x 10m (10 linear m/roll), Batch #DL-2604, residential matte non-woven',
  },
  {
    orderId: 'AE-PO-102',
    orderDate: '2026-06-22',
    buyerId: 'ae-b1',
    buyerAlias: 'Saffron Arch Interiors',
    skuId: 'ae-nonwoven-project-roll',
    productName: 'Non-Woven Project Wallpaper (53 cm × 10 m)',
    specGroup: 'UAE-NonWoven-53cm-Project',
    shipDate: '2026-07-06',
    quantity: 110,
    unitPriceUsd: 30,
    specNotes: '53cm x 10m (10 linear m/roll), Batch #DL-2607, buyer committed 10 reserve rolls',
  },
  {
    orderId: 'AE-PO-103',
    orderDate: '2026-09-05',
    buyerId: 'ae-b1',
    buyerAlias: 'Saffron Arch Interiors',
    skuId: 'ae-nonwoven-project-roll',
    productName: 'Non-Woven Project Wallpaper (53 cm × 10 m)',
    specGroup: 'UAE-NonWoven-53cm-Project',
    shipDate: '2026-09-20',
    quantity: 100,
    unitPriceUsd: 30,
    specNotes: '53cm x 10m (10 linear m/roll), Batch #DL-2609, requested 10 same-dye-lot hold rolls',
  },
  // Dune Meridian Hospitality: single project lot (NO repeat procurement history => MUST show Project Milestone guidance, never fake fixed reorder cycle!)
  {
    orderId: 'AE-PRJ-201',
    orderDate: '2026-10-01',
    buyerId: 'ae-b2',
    buyerAlias: 'Dune Meridian Hospitality',
    skuId: 'ae-hospitality-wide-roll',
    productName: 'Hospitality Wide Vinyl-Backed Wallpaper (106 cm × 15.6 m)',
    specGroup: 'UAE-Hospitality-106cm-FR',
    shipDate: '2026-10-18',
    quantity: 120,
    unitPriceUsd: 54,
    specNotes: '106cm x 15.6m (15.6 linear m/roll), ASTM E84 Class A, Phase-1 tower lobby mockup',
  },
  // Oriel Bay Decor Trading: recurring wholesaler (2 POs, 88d cycle, on schedule)
  {
    orderId: 'AE-PO-301',
    orderDate: '2026-08-01',
    buyerId: 'ae-b3',
    buyerAlias: 'Oriel Bay Decor Trading',
    skuId: 'ae-nonwoven-project-roll',
    productName: 'Non-Woven Project Wallpaper (53 cm × 10 m)',
    specGroup: 'UAE-NonWoven-53cm-Project',
    shipDate: '2026-08-14',
    quantity: 100,
    unitPriceUsd: 29.5,
    specNotes: '53cm x 10m (10 linear m/roll), standard retail pack',
  },
  {
    orderId: 'AE-PO-302',
    orderDate: '2026-10-28',
    buyerId: 'ae-b3',
    buyerAlias: 'Oriel Bay Decor Trading',
    skuId: 'ae-nonwoven-project-roll',
    productName: 'Non-Woven Project Wallpaper (53 cm × 10 m)',
    specGroup: 'UAE-NonWoven-53cm-Project',
    shipDate: '2026-11-10',
    quantity: 100,
    unitPriceUsd: 30,
    specNotes: '53cm x 10m (10 linear m/roll), standard retail pack',
  },
])

const isFiniteNum = (v) => typeof v === 'number' && Number.isFinite(v)
const isMissing = (v) => v === null || v === undefined || (typeof v === 'string' && v.trim() === '')

/**
 * Validates wallpaper reserve quantities, unit prices, and roll dimensions.
 * Rejects zero/negative base order, negative reserve, non-integer rolls, or invalid roll dimensions.
 * @param {typeof DEFAULT_WALLPAPER_CASE} input
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateWallpaperReserveInput(input) {
  const errors = []
  if (!input || typeof input !== 'object') return { valid: false, errors: ['Input must be an object'] }
  if (!isFiniteNum(input.baseOrderQty) || !Number.isInteger(input.baseOrderQty) || input.baseOrderQty < 1) {
    errors.push('baseOrderQty must be a positive integer >= 1 roll')
  }
  if (!isFiniteNum(input.reserveQty) || !Number.isInteger(input.reserveQty) || input.reserveQty < 0) {
    errors.push('reserveQty must be an integer >= 0 rolls')
  }
  if (!isFiniteNum(input.unitPriceUsd) || input.unitPriceUsd <= 0) {
    errors.push('unitPriceUsd must be > 0')
  }
  if (!isFiniteNum(input.unitMfgCostUsd) || input.unitMfgCostUsd < 0) {
    errors.push('unitMfgCostUsd must be >= 0')
  }
  if (
    !isFiniteNum(input.rollWidthCm) ||
    input.rollWidthCm < WALLPAPER_BOUNDS.minRollWidthCm ||
    input.rollWidthCm > WALLPAPER_BOUNDS.maxRollWidthCm
  ) {
    errors.push(
      `rollWidthCm must be between ${WALLPAPER_BOUNDS.minRollWidthCm} and ${WALLPAPER_BOUNDS.maxRollWidthCm} cm`
    )
  }
  if (
    !isFiniteNum(input.rollLengthM) ||
    input.rollLengthM < WALLPAPER_BOUNDS.minRollLengthM ||
    input.rollLengthM > WALLPAPER_BOUNDS.maxRollLengthM
  ) {
    errors.push(
      `rollLengthM must be between ${WALLPAPER_BOUNDS.minRollLengthM} and ${WALLPAPER_BOUNDS.maxRollLengthM} m`
    )
  }
  if (input.reserveArrangement && !['buyer_commits', 'supplier_holds'].includes(input.reserveArrangement)) {
    errors.push('reserveArrangement must be buyer_commits or supplier_holds')
  }
  return { valid: errors.length === 0, errors }
}

/**
 * Evaluates both dye-lot reserve scenarios (Buyer Commits All vs Supplier Holds Reserve) side-by-side.
 * Zero double-counting: unsold reserve manufacturing cost is presented strictly as inventory working-capital
 * tie-up, NEVER deducted a second time from sold contribution and NEVER treated as an immediate realized loss.
 *
 * @param {Partial<typeof DEFAULT_WALLPAPER_CASE>} rawInput
 * @param {Partial<import('../services/dataConnectors/interfaces.js').OwnerThresholds>} [rawThresholds]
 */
export function evaluateWallpaperReserve(rawInput = {}, rawThresholds = {}) {
  const input = {
    ...DEFAULT_WALLPAPER_CASE,
    ...rawInput,
    baseOrderQty: Number(rawInput.baseOrderQty ?? DEFAULT_WALLPAPER_CASE.baseOrderQty),
    reserveQty: Number(rawInput.reserveQty ?? DEFAULT_WALLPAPER_CASE.reserveQty),
    unitPriceUsd: Number(rawInput.unitPriceUsd ?? DEFAULT_WALLPAPER_CASE.unitPriceUsd),
    unitMfgCostUsd: Number(rawInput.unitMfgCostUsd ?? DEFAULT_WALLPAPER_CASE.unitMfgCostUsd),
    rollWidthCm: Number(rawInput.rollWidthCm ?? DEFAULT_WALLPAPER_CASE.rollWidthCm),
    rollLengthM: Number(rawInput.rollLengthM ?? DEFAULT_WALLPAPER_CASE.rollLengthM),
    reserveArrangement: rawInput.reserveArrangement || DEFAULT_WALLPAPER_CASE.reserveArrangement,
  }

  const check = validateWallpaperReserveInput(input)
  if (!check.valid) {
    throw new Error(`Invalid WallpaperReserveInput: ${check.errors.join('; ')}`)
  }
  const thresholds = normalizeThresholds(rawThresholds)

  const linearMetersPerRoll = round2(input.rollLengthM)
  const sqmPerRoll = round4((input.rollWidthCm / 100) * input.rollLengthM)
  const producedQty = input.baseOrderQty + input.reserveQty
  const totalMfgOutlayUsd = round2(producedQty * input.unitMfgCostUsd)

  const calcScenario = (arrangement) => {
    const isBuyerCommit = arrangement === 'buyer_commits'
    const soldQty = isBuyerCommit ? producedQty : input.baseOrderQty
    const heldReserveQty = isBuyerCommit ? 0 : input.reserveQty

    const recognizedRevenueUsd = round2(soldQty * input.unitPriceUsd)
    const soldCogsUsd = round2(soldQty * input.unitMfgCostUsd)
    const orderContributionUsd = round2(recognizedRevenueUsd - soldCogsUsd)
    const adjustedContributionRatePct =
      recognizedRevenueUsd > 0 ? round2((orderContributionUsd / recognizedRevenueUsd) * 100) : 0

    // Unsold reserve rolls sit in inventory at manufacturing cost — working-capital tie-up, NOT realized loss.
    const inventoryTieUpUsd = round2(heldReserveQty * input.unitMfgCostUsd)
    // Immediate cash position after paying full 110-roll production outlay (revenue - total production outlay).
    const netCashAfterProductionUsd = round2(recognizedRevenueUsd - totalMfgOutlayUsd)
    const cashMarginOnRecognizedSalesPct =
      recognizedRevenueUsd > 0 ? round2((netCashAfterProductionUsd / recognizedRevenueUsd) * 100) : 0
    const potentialReserveRecoveryUsd = round2(heldReserveQty * input.unitPriceUsd)

    const redline = thresholds.minContributionRatePct
    let status = 'green'
    if (adjustedContributionRatePct < redline || netCashAfterProductionUsd < 0) {
      status = 'red'
    } else if (
      heldReserveQty > 0 ||
      adjustedContributionRatePct < redline + thresholds.warningMarginBufferPct ||
      cashMarginOnRecognizedSalesPct < redline
    ) {
      status = 'yellow'
    }

    return {
      arrangement,
      soldQty,
      heldReserveQty,
      producedQty,
      soldLinearMeters: round2(soldQty * linearMetersPerRoll),
      heldReserveLinearMeters: round2(heldReserveQty * linearMetersPerRoll),
      producedLinearMeters: round2(producedQty * linearMetersPerRoll),
      soldAreaSqm: round2(soldQty * sqmPerRoll),
      heldReserveAreaSqm: round2(heldReserveQty * sqmPerRoll),
      producedAreaSqm: round2(producedQty * sqmPerRoll),
      recognizedRevenueUsd,
      soldCogsUsd,
      totalMfgOutlayUsd,
      orderContributionUsd,
      adjustedContributionRatePct,
      inventoryTieUpUsd,
      inventoryNotRealizedLoss: true,
      netCashAfterProductionUsd,
      cashMarginOnRecognizedSalesPct,
      potentialReserveRecoveryUsd,
      status,
    }
  }

  const buyerCommits = calcScenario('buyer_commits')
  const supplierHolds = calcScenario('supplier_holds')
  const active = input.reserveArrangement === 'buyer_commits' ? buyerCommits : supplierHolds

  const revenueGapUsd = round2(buyerCommits.recognizedRevenueUsd - supplierHolds.recognizedRevenueUsd)

  return {
    industryId: 'wallpaper-ae',
    skuId: input.skuId,
    input,
    unitSpec: {
      rollWidthCm: input.rollWidthCm,
      rollLengthM: input.rollLengthM,
      linearMetersPerRoll,
      sqmPerRoll,
      presetMatch: WALLPAPER_ROLL_SPECS.find(
        (s) => Math.abs(s.widthCm - input.rollWidthCm) < 0.05 && Math.abs(s.lengthM - input.rollLengthM) < 0.05
      ) || null,
    },
    producedQty,
    totalMfgOutlayUsd,
    revenueGapUsd,
    buyerCommits,
    supplierHolds,
    active,
    status: active.status,
    thresholds,
    approvalStatus: 'pending_written_confirmation',
    nextStep: {
      zh: '請業務向買方取得書面確認：1) 實際承購卷數、2) 同染批保留期限、3) 逾期餘貨處置方式；同時請工廠確認同染批實際可供數量。未取得書面確認前維持「待查」，試算結果與人工核准分開。',
      en: 'Ask sales to obtain written buyer sign-off on: (1) committed roll quantity, (2) dye-lot hold window, and (3) unsold-balance disposal; ask the factory to confirm available same-dye-lot run capacity. Keep status pending until written confirmation—calculation is separate from approval.',
    },
  }
}

/**
 * Validates a UAE wallpaper buyer record without silently fabricating missing fields.
 * @param {any} row
 * @param {{ allowIncomplete?: boolean }} [options]
 */
export function validateWallpaperBuyerRecord(row, options = {}) {
  const errors = []
  const missingFields = []
  if (!row || typeof row !== 'object') {
    return {
      valid: false,
      complete: false,
      missingFields: Object.keys(WALLPAPER_BUYER_FIELD_LABELS),
      errors: ['Buyer must be an object'],
    }
  }
  if (!String(row.buyerId ?? '').trim()) errors.push('buyerId is required')
  if (!String(row.companyAlias ?? '').trim()) errors.push('companyAlias is required')
  if (row.volumeDimension && row.volumeDimension !== 'rolls_per_year') {
    errors.push(`Incompatible volumeDimension "${row.volumeDimension}": wallpaper buyers require rolls_per_year`)
  }

  if (isMissing(row.channelRole)) missingFields.push('channelRole')
  if (isMissing(row.switchingPressurePct)) missingFields.push('switchingPressurePct')
  else if (!isFiniteNum(Number(row.switchingPressurePct)) || Number(row.switchingPressurePct) < 0 || Number(row.switchingPressurePct) > 100) {
    errors.push('switchingPressurePct must be 0..100')
  }

  if (isMissing(row.estAnnualRolls)) missingFields.push('estAnnualRolls')
  else if (!isFiniteNum(Number(row.estAnnualRolls)) || Number(row.estAnnualRolls) < 0) {
    errors.push('estAnnualRolls must be >= 0')
  }

  if (isMissing(row.specMatchPct)) missingFields.push('specMatchPct')
  else if (!isFiniteNum(Number(row.specMatchPct)) || Number(row.specMatchPct) < 0 || Number(row.specMatchPct) > 100) {
    errors.push('specMatchPct must be 0..100')
  }

  if (isMissing(row.priceTolerance)) missingFields.push('priceTolerance')
  else if (!['high', 'medium', 'low'].includes(row.priceTolerance)) {
    errors.push(`priceTolerance invalid: ${row.priceTolerance}`)
  }

  if (isMissing(row.cadenceType)) missingFields.push('cadenceType')
  else if (!['recurring', 'project'].includes(row.cadenceType)) {
    errors.push(`cadenceType invalid: ${row.cadenceType}`)
  }

  const complete = missingFields.length === 0
  const valid = errors.length === 0 && (options.allowIncomplete ? true : complete)
  return { valid, complete, missingFields, errors }
}

/**
 * Scores UAE wallpaper buyers using the same universal 3-pillar structure (40 / 35 / 25 demo weights)
 * on rolls/yr (never containers/yr), excluding over-cap buyers and pausing incomplete profiles.
 * @param {any[]} buyers
 * @param {{ maxAnnualRolls?: number, reserveResult?: ReturnType<typeof evaluateWallpaperReserve> | null }} [options]
 */
export function scoreWallpaperBuyers(buyers, options = {}) {
  const maxRolls = Math.max(100, Math.round(Number(options.maxAnnualRolls ?? DEFAULT_MAX_ANNUAL_ROLLS) || DEFAULT_MAX_ANNUAL_ROLLS))
  const reserveHeld = Boolean(options.reserveResult && options.reserveResult.active.heldReserveQty > 0)

  return (buyers || [])
    .map((buyer) => {
      const check = validateWallpaperBuyerRecord(buyer, { allowIncomplete: true })
      if (!check.valid) {
        throw new Error(`Invalid Wallpaper Buyer (${buyer?.buyerId}): ${check.errors.join('; ')}`)
      }

      if (!check.complete) {
        const missingZh = check.missingFields.map((f) => WALLPAPER_BUYER_FIELD_LABELS[f]?.zh || f).join('、')
        const missingEn = check.missingFields.map((f) => WALLPAPER_BUYER_FIELD_LABELS[f]?.en || f).join(', ')
        const knownOverCap =
          !isMissing(buyer.estAnnualRolls) && Number(buyer.estAnnualRolls) > maxRolls
        const knownWhale = knownOverCap || buyer.channelRole === 'mega_developer_procurement'
        return {
          ...buyer,
          volumeDimension: 'rolls_per_year',
          totalScore: null,
          status: 'yellow',
          incomplete: true,
          missingFields: check.missingFields,
          overCapacityCap: knownOverCap,
          whaleWarning: knownWhale,
          eligibleForPriority: false,
          breakdown: {
            switchingMotivation: null,
            supplyFit: null,
            longTermValue: null,
          },
          entryRecommendation: {
            zh: `關鍵證據不足，暫不產生正式評分。請先補齊：${missingZh}。`,
            en: `Key evidence missing — official score paused. Complete before scoring: ${missingEn}.`,
          },
        }
      }

      const annualRolls = Number(buyer.estAnnualRolls)
      const overCapacityCap = annualRolls > maxRolls
      const whaleWarning = overCapacityCap || buyer.channelRole === 'mega_developer_procurement'

      const switchingMotivation = Math.round(
        clamp(Number(buyer.switchingPressurePct) + (buyer.supplyFitTrend === 'active' ? 10 : 0), 0, 100)
      )

      let volScore = 76
      if (annualRolls >= 400 && annualRolls <= maxRolls) volScore = 94
      else if (annualRolls < 400) volScore = 72
      else if (annualRolls <= maxRolls * 1.5) volScore = 52
      else volScore = 24
      const supplyFit = Math.round(clamp(volScore * 0.55 + Number(buyer.specMatchPct) * 0.45, 0, 100))

      const tolScore = buyer.priceTolerance === 'high' ? 94 : buyer.priceTolerance === 'medium' ? 72 : 30
      const cadenceScore = buyer.cadenceType === 'recurring' ? 90 : 74
      const reservePenalty = reserveHeld && buyer.priceTolerance === 'low' ? -10 : 0
      const longTermValue = Math.round(clamp(tolScore * 0.55 + cadenceScore * 0.45 + reservePenalty, 0, 100))

      // Universal 40 / 35 / 25 demo weights
      const totalScore = Math.round((switchingMotivation * 40 + supplyFit * 35 + longTermValue * 25) / 100)
      const eligibleForPriority = !whaleWarning
      const status = !eligibleForPriority || totalScore < 55 ? 'red' : totalScore >= 75 ? 'green' : 'yellow'

      let entryRecommendation
      if (whaleWarning) {
        entryRecommendation = {
          zh: `超過中小廠年承接上限（年約 ${annualRolls.toLocaleString('en-US')} 卷 > 上限 ${maxRolls.toLocaleString('en-US')} 卷）— 不列優先推薦；須交負責人評估產能、押款與帳期風險。`,
          en: `Exceeds SME annual cap (~${annualRolls.toLocaleString('en-US')} > ${maxRolls.toLocaleString('en-US')} rolls/yr) — excluded from priority recommendation pending capacity and credit review.`,
        }
      } else if (buyer.cadenceType === 'project') {
        entryRecommendation = {
          zh: `工程型買家（年約 ${annualRolls.toLocaleString('en-US')} 卷）— 無固定返單週期，建議優先追蹤工程節點（防火報告、樣板房試貼、同染批預留書面承購條款）。`,
          en: `Project-based buyer (~${annualRolls.toLocaleString('en-US')} rolls/yr) — no fixed reorder cycle; track project milestones (fire-rating proof, mockup approval, written dye-lot reserve sign-off).`,
        }
      } else {
        entryRecommendation = {
          zh: `適配區域通路（年約 ${annualRolls.toLocaleString('en-US')} 卷）— 建議先確認 53 / 68.6 / 106 cm 主力卷寬，並在報價前取得同染批預留的書面承購量與保留期。`,
          en: `Strong SME regional fit (~${annualRolls.toLocaleString('en-US')} rolls/yr) — verify core roll width (53 / 68.6 / 106 cm) and confirm written dye-lot reserve terms before production.`,
        }
      }

      return {
        ...buyer,
        estAnnualRolls: annualRolls,
        volumeDimension: 'rolls_per_year',
        totalScore,
        status,
        incomplete: false,
        missingFields: [],
        overCapacityCap,
        whaleWarning,
        eligibleForPriority,
        breakdown: {
          switchingMotivation,
          supplyFit,
          longTermValue,
        },
        entryRecommendation,
      }
    })
    .sort((a, b) => {
      const rank = (x) => (x.eligibleForPriority ? 0 : x.incomplete ? 1 : 2)
      return rank(a) - rank(b) || (b.totalScore ?? -1) - (a.totalScore ?? -1)
    })
}

/**
 * Classifies reorder items for wallpaper buyers so project-based buyers without repeat orders
 * are explicitly directed to track project milestones instead of forcing a fixed reorder cycle.
 * @param {any[]} reorderItems
 * @param {any[]} buyers
 */
export function annotateWallpaperReorderCadence(reorderItems, buyers) {
  const buyerMap = new Map((buyers || []).map((b) => [b.buyerId, b]))
  return (reorderItems || []).map((item) => {
    const buyer = buyerMap.get(item.buyerId)
    const isProjectNoRepeat =
      (buyer?.cadenceType === 'project' || item.poCount < 2) && item.avgCycleDays === null
    return {
      ...item,
      isProjectMilestoneTrack: Boolean(isProjectNoRepeat && buyer?.cadenceType === 'project'),
      milestoneGuidance: isProjectNoRepeat && buyer?.cadenceType === 'project'
        ? {
            zh: '工程型買家（無重複採購證據）：不套用固定補貨週期，改追蹤工程節點（樣板房驗收、分期交屋、同染批追加單）。',
            en: 'Project buyer (no repeat-order history): do not apply a fixed reorder cycle — track project milestones (mockup sign-off, phase handover, dye-lot top-up).',
          }
        : null,
    }
  })
}
