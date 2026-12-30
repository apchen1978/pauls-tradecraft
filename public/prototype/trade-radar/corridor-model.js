import {assessLot} from './trial-model.js?v=auto'

// One simulated enquiry, one SKU, one colour. Amounts in whole USD, fixed choices only.
// Run size is a factory constraint. None of the buyer quantities are confirmed orders.
export const mills = [
  {minimum:350, unit:18, days:25},
  {minimum:300, unit:20, days:20}
]
export const offers = {qty:[300,350], price:[24,26], deposit:[20,40]}
export const startTerms = {mill:0, qty:300, price:24, deposit:20}
export const deadline = 30
export const inspection = 3
export const exportCost = 2

export function position({mill,qty,price,deposit}) {
  if (![0,1].includes(mill) || !offers.qty.includes(qty) ||
    !offers.price.includes(price) || !offers.deposit.includes(deposit)) return null
  const m=mills[mill]
  const lot=assessLot({first:qty,firm:0,minimum:m.minimum,costCents:m.unit*100})
  const spend=lot.exposure/100
  const sales=price*qty
  const advance=sales*deposit/100
  const local=qty*exportCost
  return {
    made:lot.units, stock:lot.heldUnits, stockCost:lot.heldCost/100, spend, sales, advance, local,
    // Assume full mill payment and export expenses precede collection of the buyer's balance.
    bridge:spend+local-advance, balance:sales-spend-local,
    buffer:deadline-m.days-inspection
  }
}

export const checks=['order','report','shade','funds','slot']
export const initial=()=>({...startTerms, proof:[], contact:0, delay:0, fault:0})

// An order amendment needs revised commercial evidence. Technical evidence
// for the same mill and article survives a price-only change.
export function revise(s,key,value){
  if (s[key]===value) return s
  if(key==='contact')return {...s,contact:value}
  if(key==='proof'&&s.fault&&value==='shade')return s
  if(key==='proof')return {...s,proof:s.proof.includes(value)?s.proof.filter(p=>p!==value):[...s.proof,value]}
  const reset=key==='mill'?checks:
    key==='fault'?['shade','slot']:key==='delay'?['slot']:key==='qty'?['order','shade','funds','slot']:['order','funds']
  return {...s,...(key==='mill'?{fault:0}:{}),[key]:value,proof:s.proof.filter(p=>!reset.includes(p))}
}

export function review(s){
  const {buffer}=position(s)
  const slack=buffer-s.delay
  const missing=checks.filter(k=>!s.proof.includes(k))
  if(slack<0)missing.push('late')
  return {slack,missing}
}
