// Shared commercial MOQ & per-colour verification rules for TradeRadar and AI Lab.
// Pure functions only: no DOM, no network, no storage, no side effects.

export const HANDOFF_SCENARIOS = Object.freeze({
  'bowl-mix300': Object.freeze({
    id: 'bowl-mix300',
    answer: 'total',
    product: 'jp',
    originalPerColour: Object.freeze([100, 100, 100]),
    totalMoq: 300,
    perColourMoq: null,
    mixed: true,
  }),
  'bowl-color150': Object.freeze({
    id: 'bowl-color150',
    answer: 'color',
    product: 'jp',
    originalPerColour: Object.freeze([100, 100, 100]),
    totalMoq: 300,
    perColourMoq: 150,
    mixed: true,
  }),
})

export function resolveHandoffScenario(raw) {
  if (typeof raw !== 'string') return null
  const key = raw.trim()
  return Object.hasOwn(HANDOFF_SCENARIOS, key) ? HANDOFF_SCENARIOS[key] : null
}

function parseStrictNonNegativeInt(raw) {
  if (raw === null || raw === undefined || typeof raw === 'boolean') {
    return { ok: false, reason: 'non-numeric' }
  }
  if (typeof raw === 'string' && raw.trim() === '') {
    return { ok: false, reason: 'non-numeric' }
  }
  if (typeof raw === 'object' || typeof raw === 'symbol') {
    return { ok: false, reason: 'non-numeric' }
  }
  const n = Number(raw)
  if (!Number.isFinite(n)) return { ok: false, reason: 'non-numeric' }
  if (n < 0) return { ok: false, reason: 'negative' }
  if (!Number.isInteger(n)) return { ok: false, reason: 'non-integer' }
  return { ok: true, value: n }
}

function isProvided(raw) {
  return raw !== null && raw !== undefined && !(typeof raw === 'string' && raw.trim() === '')
}

/**
 * Evaluate total MOQ, per-colour MOQ (checked colour-by-colour), mixed-colour eligibility,
 * buyer upper limit, and separation between factory production total and buyer accepted quantity.
 *
 * Rules:
 * - Meeting total MOQ does NOT imply every individual colour meets perColourMoq.
 * - Invalid per-colour values (negative, non-numeric, non-integer) or declaredTotal mismatch
 *   NEVER drop bad entries and pass; they flag needsReconfirmation and fail overallQuantityPass.
 * - Exceeding buyerLimit fails overallQuantityPass.
 * - Carrying leftover stock (productionTotal > buyerAcceptedQty) flags requiresInventoryApproval
 *   and NEVER auto-passes overallQuantityPass.
 * - Multi-colour orders with unknown mixed-colour eligibility flag requiresMixedConfirmation
 *   and NEVER auto-pass overallQuantityPass.
 */
export function evaluateColorQuantities({
  totalMoq = null,
  perColourMoq = null,
  mixed = 'unknown',
  colourQuantities = [],
  declaredTotal = null,
  buyerLimit = null,
  buyerAcceptedQty = null,
} = {}) {
  const validationErrors = []
  const quantities = []

  if (!Array.isArray(colourQuantities) || colourQuantities.length === 0) {
    validationErrors.push('empty-colour-quantities')
  } else {
    for (let i = 0; i < colourQuantities.length; i++) {
      const parsed = parseStrictNonNegativeInt(colourQuantities[i])
      if (!parsed.ok) {
        validationErrors.push(`${parsed.reason}-colour-quantity`)
      } else {
        quantities.push(parsed.value)
      }
    }
  }

  let parsedDeclaredTotal = null
  if (isProvided(declaredTotal)) {
    const dt = parseStrictNonNegativeInt(declaredTotal)
    if (!dt.ok) validationErrors.push('invalid-declared-total')
    else parsedDeclaredTotal = dt.value
  }

  let parsedBuyerLimit = null
  if (isProvided(buyerLimit)) {
    const bl = parseStrictNonNegativeInt(buyerLimit)
    if (!bl.ok || bl.value <= 0) validationErrors.push('invalid-buyer-limit')
    else parsedBuyerLimit = bl.value
  }

  let parsedBuyerAccepted = null
  if (isProvided(buyerAcceptedQty)) {
    const ba = parseStrictNonNegativeInt(buyerAcceptedQty)
    if (!ba.ok) validationErrors.push('invalid-buyer-accepted-qty')
    else parsedBuyerAccepted = ba.value
  }

  const colourCount = validationErrors.length === 0 ? quantities.length : 0
  const productionTotal = validationErrors.length === 0
    ? quantities.reduce((sum, n) => sum + n, 0)
    : null

  if (productionTotal !== null && parsedDeclaredTotal !== null && parsedDeclaredTotal !== productionTotal) {
    validationErrors.push('declared-total-mismatch')
  }

  if (productionTotal !== null && parsedBuyerAccepted !== null && parsedBuyerAccepted > productionTotal) {
    validationErrors.push('buyer-exceeds-production')
  }

  const valid = validationErrors.length === 0
  const needsReconfirmation = !valid

  const hasTotalMoq = isProvided(totalMoq) && Number.isFinite(Number(totalMoq)) && Number(totalMoq) > 0
  const reqTotal = hasTotalMoq ? Number(totalMoq) : null

  const hasPerColour = isProvided(perColourMoq) && Number.isFinite(Number(perColourMoq)) && Number(perColourMoq) > 0
  const reqPerColour = hasPerColour ? Number(perColourMoq) : null

  const mixState = mixed === true || mixed === 'yes'
    ? 'yes'
    : mixed === false || mixed === 'no'
      ? 'no'
      : 'unknown'

  if (!valid) {
    return {
      valid: false,
      needsReconfirmation: true,
      validationErrors: [...new Set(validationErrors)],
      colourCount: 0,
      quantities: [],
      declaredTotal: parsedDeclaredTotal,
      productionTotal: null,
      total: null,
      buyerAcceptedQty: parsedBuyerAccepted,
      inventoryCarry: null,
      requiresInventoryApproval: false,
      totalMoq: reqTotal,
      totalMoqMet: null,
      perColourMoq: reqPerColour,
      perColourResults: [],
      failedColours: [],
      allColoursMet: null,
      mixed: mixState,
      mixedEligible: null,
      requiresMixedConfirmation: false,
      buyerLimit: parsedBuyerLimit,
      withinBuyerLimit: null,
      exceedsBuyerLimit: false,
      productionExceedsBuyerLimit: false,
      minimumForAllColours: null,
      overallQuantityPass: false,
    }
  }

  const totalMoqMet = reqTotal === null ? null : productionTotal >= reqTotal
  const mixedEligible = colourCount <= 1 ? true : mixState === 'yes' ? true : mixState === 'no' ? false : null
  const requiresMixedConfirmation = colourCount > 1 && mixedEligible === null

  const perColourResults = quantities.map((qty, index) => {
    const shortfall = reqPerColour === null ? 0 : Math.max(0, reqPerColour - qty)
    return {
      index,
      colourNumber: index + 1,
      qty,
      required: reqPerColour,
      shortfall,
      met: reqPerColour === null ? null : qty >= reqPerColour,
    }
  })

  const failedColours = perColourResults.filter(c => c.met === false)
  const allColoursMet = reqPerColour === null || colourCount === 0
    ? null
    : failedColours.length === 0

  const effectiveBuyerAccepted = parsedBuyerAccepted !== null ? parsedBuyerAccepted : productionTotal
  const inventoryCarry = productionTotal - effectiveBuyerAccepted
  const requiresInventoryApproval = inventoryCarry > 0

  const withinBuyerLimit = parsedBuyerLimit === null ? null : effectiveBuyerAccepted <= parsedBuyerLimit
  const exceedsBuyerLimit = withinBuyerLimit === false
  const productionExceedsBuyerLimit = parsedBuyerLimit !== null && productionTotal > parsedBuyerLimit

  const minimumForAllColours = reqPerColour === null ? reqTotal : Math.max(reqTotal || 0, colourCount * reqPerColour)

  return {
    valid: true,
    needsReconfirmation: false,
    validationErrors: [],
    colourCount,
    quantities,
    declaredTotal: parsedDeclaredTotal,
    productionTotal,
    total: productionTotal,
    buyerAcceptedQty: effectiveBuyerAccepted,
    inventoryCarry,
    requiresInventoryApproval,
    totalMoq: reqTotal,
    totalMoqMet,
    perColourMoq: reqPerColour,
    perColourResults,
    failedColours,
    allColoursMet,
    mixed: mixState,
    mixedEligible,
    requiresMixedConfirmation,
    buyerLimit: parsedBuyerLimit,
    withinBuyerLimit,
    exceedsBuyerLimit,
    productionExceedsBuyerLimit,
    minimumForAllColours,
    overallQuantityPass:
      totalMoqMet !== false &&
      allColoursMet !== false &&
      mixedEligible === true &&
      !requiresMixedConfirmation &&
      withinBuyerLimit !== false &&
      !requiresInventoryApproval,
  }
}
