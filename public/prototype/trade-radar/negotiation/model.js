import { quote } from '../relay.js?v=auto'
import { bottleTrial } from '../trial-model.js?v=auto'

// One controlled comparison. Receiving cash for unused lids is a scenario,
// never inferred from a warehouse offer, a rehearsal or a saved rule.
export const cuts = ['0','5','10']
export const validTerms = (cut,share) => cuts.includes(cut) && Number.isInteger(share) && share>=0 && share<=100
export function compare(c,cut,share){
  if(!validTerms(cut,share)||c.id!=='au-flask'||c.choices.route!=='label'||
    c.inputs.qty.v!==300||c.inputs.goods.v!==6) throw Error('Incompatible sample')
  const {original,offer,unit}=quote(c,cut)
  const lids=bottleTrial('lids',original.qty)
  const gross=Math.round(original.left*100)
  const concession=gross-Math.round(offer.left*100)
  const recovered=Math.round(lids.exposure*share/100)
  const hold=gross-lids.exposure
  const alone=hold-concession
  const net=alone+recovered
  return {gross,hold,alone,net,delta:net-hold,concession,recovered,
    unit,parts:lids.parts,exposure:lids.exposure,qty:original.qty,price:c.inputs.price.v,cost:original.cost}
}
export const usd=cents=>(cents<0?'−':'')+'US$'+(Math.abs(cents)/100).toLocaleString('en-US',{
  minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2
})

// This is a keyword rehearsal, not an intent classifier or business approval.
export function rehearsal(text){
  const q=text.toLowerCase().replace(/[’]/g,"'")
  if(!q.trim())return 'empty'
  if(/we (can |will )?(confirm|accept|agree|cover|guarantee)|discount (is )?(approved|confirmed)|我方(同意|負擔)|我們(同意|負責|承擔|答應)|折扣(沒問題|已確認)/.test(q))return 'promise'
  const pay=/\b(pay\w*|costs?|charg\w*|cover\w*|compensat\w*|liab\w*|reimburs\w*|purchase\w*|buy\w*)\b|付|買單|成本|承購|賠|費用|負擔|补偿/.test(q)
  const stock=/\b(700|lids?|caps?|surplus|stock|unused|excess|balance|leftover\w*|unsold|remain\w*)\b|蓋|盖|庫存|库存|餘貨|余货|剩下|700/.test(q)
  if(pay&&stock)return 'liability'
  if(pay)return 'cost'
  if(/stor(age|e|ing)|warehous|hold|存放|代存|倉|仓|保管/.test(q))return 'store'
  return 'unsure'
}
