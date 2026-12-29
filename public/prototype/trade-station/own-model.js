import {adjustments} from './own-traits.js?v=auto'
// USD amounts in cents, quantities in thousandths. Round the quoted unit
// price before multiplying, just as the Station's public offer does.
export const units = {
  piece:['件','Piece'], set:['組','Set'], box:['箱','Carton'], roll:['卷','Roll'],
  pair:['雙','Pair'], panel:['片','Panel'], bottle:['支','Bottle'], bag:['個','Item'],
  metre:['直米','Linear metre'], sqm:['平方公尺','Square metre'], kg:['公斤','Kilogram']
}
export const measured = unit => ['metre','sqm','kg'].includes(unit)
export function scaled(value, digits, max, zero=false) {
  const text = String(value ?? '').trim()
  const raw = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(text) ? text.replaceAll(',','') : text
  if (!/^\d+(\.\d+)?$/.test(raw)) return null
  const [whole,part=''] = raw.split('.')
  if (part.length>digits) return null
  const n = Number(whole + part.padEnd(digits,'0'))
  return Number.isSafeInteger(n) && n<=max*10**digits && (zero || n>0) ? n : null
}
export const extend = (cents,q) => Number((BigInt(cents)*BigInt(q)+500n)/1000n)

export function quote(d) {
  if (!d.product?.trim()) return {error:'product'}
  if (!d.market?.trim()) return {error:'market'}
  if (!Object.hasOwn(units,d.unit)) return {error:'unit'}
  const fraction = measured(d.unit)
  const qty = scaled(d.qty,fraction?3:0,1000000)
  if (qty===null) return {error:'qty'}
  const q = fraction ? qty : qty*1000
  const price = scaled(d.price,2,1000000)
  if (price===null) return {error:'price'}
  const cost = scaled(d.cost,2,1000000,true)
  if (cost===null) return {error:'cost'}
  const cut = scaled(d.cut,2,99.99,true)
  if (cut===null) return {error:'cut'}
  const offer = Math.floor((price*(10000-cut)+5000)/10000)
  const baseSales = extend(price,q), sales = extend(offer,q)
  if (!sales) return {error:'price'}
  const adjusted=adjustments(d,q,cost,scaled,extend,fraction)
  if(adjusted.error)return adjusted
  const {listed,extra}=adjusted
  if (extra.fxTest) {
    extra.fxTest.contribution = sales - extra.fxTest.listed
    extra.fxTest.margin = extra.fxTest.contribution * 100 / sales
  }
  return {...adjusted,price,offer,baseSales,sales,base:baseSales-listed,now:sales-listed,
    gap:baseSales-sales,rate:(sales-listed)/sales*100}
}
