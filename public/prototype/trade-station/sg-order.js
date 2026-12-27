import { money, days, openItems, approved, next, picked, route } from './case.js?v=auto'

// Shared by the public price relay and Station. The case revision describes the
// published terms. The private, per-order ID stays in Station's review flow.
export const SG = Object.freeze({
  id: 'sg-backpack', code: 'SG-BP-001', revision: '1', currency: 'USD',
  quantity: 300, unitPrice: 20.50, minimum: 200, route: 'label'
})

const revisedChineseCases = new Set(['ae-wallpaper', 'de-curtain', 'jp-pet-bowl', 'uk-umbrella', 'us-carryon'])

export function caseFile(id, zh) {
  const copyVersion = zh && revisedChineseCases.has(id) ? '2' : '1'
  const version = id === SG.id ? 'sg-' + SG.revision : copyVersion
  return 'cases/' + id + (zh ? '' : '.en') + '.json?v=' + version
}

export function matchesBaseline(c) {
  return c.id === SG.id && c.revision === SG.revision && c.schema === 'trade-case/1' &&
    c.product.moq === SG.minimum && c.inputs.qty.v === SG.quantity &&
    c.inputs.price.v === SG.unitPrice && c.choices.route === SG.route
}

export function currentRevision(params) {
  const revisions = params.getAll('rev')
  // Existing bookmarks predate revision 1.
  return (revisions.length === 0 && SG.revision === '1') || (revisions.length === 1 && revisions[0] === SG.revision)
}

export function overview(c) {
  const lot = money(c)
  const timing = days(c)
  const outstanding = openItems(c)
  const step = next(c)
  const original = money(c, { price: SG.unitPrice })
  // Round up the price per unit to the first cent covering the listed lot cost.
  const costCents = Math.round(lot.cost * 100)
  const breakEvenPrice = Math.ceil(costCents / lot.qty) / 100
  const current = Math.round(lot.left * 100) / 100
  const originalBalance = Math.round(original.left * 100) / 100
  return {
    buyer: picked(c)?.name, method: route(c).name, timing, outstanding, step,
    approved: approved(c), quantity: lot.qty, unitPrice: c.inputs.price.v,
    sales: lot.sales, cost: lot.cost, current, originalBalance, breakEvenPrice,
    difference: Math.round((current - originalBalance) * 100) / 100,
    minimum: c.product.moq, issue: lot.qty < c.product.moq ? 'quantity' :
      lot.left < 0 ? 'loss' : step.key
  }
}
