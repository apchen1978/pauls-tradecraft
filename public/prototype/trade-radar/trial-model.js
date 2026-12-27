// One SKU, one colour. Commitments must cover the same specification and period.
// Count complete units first. A cap already on a bottle is never costed twice.
const limit = 1_000_000
const valid = n => Number.isSafeInteger(n) && n >= 0 && n <= limit

export function assessLot({first, firm, minimum, costCents, partMinimum=0, partCents=0}) {
  if (![first, firm, minimum, costCents, partMinimum, partCents].every(valid) ||
      !first || !minimum || !costCents || (!!partMinimum !== !!partCents) || partCents > costCents) return null
  const units = Math.max(first, minimum)
  const parts = Math.max(0, partMinimum - units)
  const openUnits = Math.max(0, units - firm)
  const openParts = Math.min(parts, Math.max(0, units + parts - firm))
  return {
    units, parts, openUnits, openParts,
    shortFirst: Math.max(0, first - firm),
    heldUnits: units - first,
    exposure: openUnits * costCents + openParts * partCents,
    heldCost: (units - first) * costCents + parts * partCents
  }
}

// Illustrative factory terms and internal unit costs, not quotations.
export const routes = {
  bottle: { minimum: 1000, costCents: 600 },
  lids: { minimum: 250, costCents: 600, partMinimum: 1000, partCents: 80 },
  stock: { minimum: 250, costCents: 600 }
}
export const commitments = [0, 300, 1200]
export function bottleTrial(route, firm) {
  if (!Object.hasOwn(routes, route) || !commitments.includes(firm)) return null
  return assessLot({first: 300, firm, ...routes[route]})
}
