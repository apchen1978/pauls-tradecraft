import {cycleProfile} from './cycle-profiles.js?v=auto'
import { SG } from './sg-order.js?v=auto'
import { days, money } from './case.js?v=auto'
import { buyerIndex } from './review-model.js?v=auto'

const day = 86400000
const date = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) &&
  Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s
const add = (s,n) => new Date(Date.parse(s) + n * day).toISOString().slice(0,10)
const cents = n => Math.round(n * 100)
const amount = n => typeof n === 'string' && /^\d+(\.\d{1,2})?$/.test(n) && Number(n) <= 1e9
const count = n => typeof n === 'string' && /^\d+$/.test(n) && Number(n) <= 1e6

export function orderBasis(c, orderId) {
  const profile = cycleProfile(c.id)
  const lot = money(c)
  const shipDays = days(c).total - c.inputs.seaDays.v
  const key = JSON.stringify([orderId,c.id,profile?.revision,buyerIndex(c),c.choices.route,c.sgFactory?.id,
    c.sgPending,lot.qty,c.inputs.price.v,lot.lines,shipDays,c.inputs.seaDays.v,c.sgPayment])
  return { key, qty:lot.qty, price:c.inputs.price.v, sales:cents(lot.sales), cost:cents(lot.cost),
    shipDays, seaDays:c.inputs.seaDays.v, payment:c.id===SG.id ? (c.sgPayment || 'pending') : 'written',
    valid:!!profile && (c.id!==SG.id || c.revision===SG.revision) && lot.sales > 0 && lot.sales <= 1e9 &&
      lot.cost > 0 && lot.cost <= 1e9 && amount(String(c.inputs.price.v)) &&
      [shipDays,c.inputs.seaDays.v].every(n=>Number.isInteger(n) && n >= 0 && n <= 3650) }
}

export function example(b) {
  const start = '2026-03-02'
  const planned = add(start,b.shipDays)
  const shipped = add(planned,2)
  return { planned, shipped, dueOn:'', signed:add(shipped,b.seaDays), delivered:String(b.qty),
    receipts:[{on:start, usd:(Math.round(b.sales * .3)/100).toFixed(2)}],
    returned:'0', allowance:'0', refund:'0', refundedOn:'', complaint:'none', spent:(b.cost/100).toFixed(2), proof:false }
}

// All monetary totals are integer USD cents. The invoice covers the original lot.
// A short delivery must be resolved before posting, never inferred as a return.
export function reconcileLot(b,d) {
  if (!b.valid || !date(d.planned) || (d.shipped && !date(d.shipped)) ||
      (d.signed && (!date(d.signed) || !d.shipped || d.signed < d.shipped))) return {error:'dates'}
  if (!count(d.delivered) || !count(d.returned) || +d.delivered>b.qty || +d.returned>+d.delivered ||
      (!d.signed && +d.returned)) return {error:'qty'}
  if (!amount(d.allowance) || !amount(d.spent) || !Array.isArray(d.receipts) ||
      d.receipts.some(r=>!date(r.on) || !amount(r.usd) || +r.usd<=0)) return {error:'amount'}
  const credit = +d.returned * cents(b.price)
  const net = b.sales - credit - cents(+d.allowance)
  if (net<0) return {error:'credit'}
  const gross = d.receipts.reduce((sum,r)=>sum+cents(+r.usd),0)
  if (!Number.isSafeInteger(gross)) return {error:'amount'}
  if (!amount(d.refund)) return {error:'refundProof'}
  const refund = cents(+d.refund)
  if (refund && (!date(d.refundedOn) || refund > d.receipts
      .filter(r=>r.on<=d.refundedOn).reduce((sum,r)=>sum+cents(+r.usd),0))) return {error:'refundProof'}
  const received = gross - refund
  const spent = cents(+d.spent)
  const balance = net - received
  if (b.payment==='written' && d.dueOn && !date(d.dueOn)) return {error:'dates'}
  const due = b.payment==='written' ? d.dueOn || '' : b.payment==='advance' ? d.shipped : ['net30','net90'].includes(b.payment) && d.signed
    ? add(d.signed,b.payment==='net30'?30:90) : ''
  const shippedLate = d.shipped ? (Date.parse(d.shipped)-Date.parse(d.planned))/day : null
  const lastReceipt = d.receipts.map(r=>r.on).sort().at(-1)
  const advanceShort = b.payment==='advance' && d.shipped &&
    d.receipts.filter(r=>r.on<d.shipped).reduce((n,r)=>n+cents(+r.usd),0)<Math.round(b.sales*.3)
  const hold = !d.signed || +d.delivered!==b.qty ? 'delivery'
    : balance>0 ? 'collect' : balance<0 ? 'refund' : !['none','resolved'].includes(d.complaint) ? 'complaint'
    : !due ? 'terms' : d.proof!==true ? 'proof' : null
  return {credit,net,gross,refund,received,balance,spent,delta:spent-b.cost,cash:received-spent,due,shippedLate,
    late:!!(due && lastReceipt && lastReceipt>due),advanceShort,hold}
}
