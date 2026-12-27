import { GATE_ITEMS, evaluatePackGate } from './pack-data.js?v=auto'
import { deliveryGate, selectedChecks } from './delivery.js?v=auto'

const documents = [
  ['goods','採購 · 工廠正式報價與排程確認書','Purchasing · Factory quote and signed schedule'],
  ['logo','業務 · 買方標誌樣品核准單','Sales · Buyer’s logo sample approval'],
  ['date','業務 · 最晚到貨日書面確認','Sales · Written delivery deadline'],
  ['pay','財務 · 訂金與尾款到期日確認書','Finance · Deposit and balance schedule'],
  ['freight','物流 · 貨代有效報價單','Logistics · Current forwarder quote'],
  ['docs','出貨 · 發票、裝箱單與提單核對紀錄','Shipping · Invoice, packing list and bill of lading check']
]

export const packKey = 'commercial-pack.delivery.v1/backpack/distributor'

export function checklist(lang, completed, incidents, factory, approved) {
  const zh = lang==='zh'
  const base = evaluatePackGate(completed,lang)
  const extra = selectedChecks(incidents)
  const gate = deliveryGate(base,extra,completed,lang)
  const pending = documents.filter(([id])=>!completed.includes(id))
  const ready = !!factory && approved && gate.level==='ready' && !pending.length
  return {
    ready,
    basic:GATE_ITEMS.map(item=>[item.id,item.label[zh?1:0]]),
    lessons:extra.map(item=>[item.id,[item.owner,item.when,item.check].map(pair=>pair[zh?0:1]).join(' · ')]),
    documents:documents.map(([id,cn,en])=>[id,zh?cn:en]),
    pending:pending.map(([id,cn,en])=>[id,zh?cn:en]),
    total:gate.total+documents.length, done:gate.done+documents.length-pending.length
  }
}
