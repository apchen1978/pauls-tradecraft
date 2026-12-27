import { bottleTrial } from './trial-model.js?v=auto'

// All counterparties and capabilities below are synthetic. A channel fit is not order approval.
const profiles = [
  ['au2','Harbourline Merch','bottle',
    ['Import buyer','整批進口'],
    ['The trade catalogue offers matching bottles and lids for annual programmes.','型錄提供年度專案的同色整瓶。'],
    ['Check a bulk importer first for an assembled run of 1,000. No balance commitment is established.','整瓶同色要做 1,000 支，先找能整批進口的窗口，另查餘量誰承購。'],
    ['Who signs for the uncollected balance if the programme ends?','專案中止時，未提貨的餘量由誰簽收付款？']],
  ['au0','Wattle Dispatch','lids',
    ['Programme distributor','專案經銷'],
    ['Its catalogue lists component storage and quarterly kit assembly.','型錄列出零件代管及每季組裝入職禮。'],
    ['This distributor handles components. Check storage, ownership and whether later bottles fit the lids.','這家能管理零件。先查瓶蓋保管、所有權和後批相容性。'],
    ['Who pays for spare lids if the client changes colours?','客戶換品牌色時，多做的蓋子誰付錢？']],
  ['au1','Cove Imprint','stock',
    ['Local decoration','在地加印'],
    ['The exhibitor lists welcome kits with stock black lids.','展商資料列出搭配現貨黑蓋的入職禮。'],
    ['Ask the local decorator whether it sources blank bottles overseas or buys locally.','先查在地加印商的空白瓶是海外直採還是本地補貨。'],
    ['Who approves a black lid instead of a colour match?','用黑蓋代替同色蓋，誰能簽樣？']],
  ['au8','Tidal Workdays','any',
    ['Private label','自有品牌'],
    ['Its catalogue shows several lid colours. The factory is not identified.','品牌型錄有多種蓋色，未標出工廠。'],
    ['Check whether its own range can take the same specification. No external sourcing is confirmed.','查自有品牌能否採用同規格，尚未證實向外採購。'],
    ['Can you approve a new bottle supplier for your own range?','自有品牌能自行核准新的保溫瓶供應商嗎？']]
]
export const flaskRoutes=profiles.map(([buyer,company,method,title,observation,use,next])=>({
  id:'flask-'+method,buyer,company,method,title,observation,use,next
}))
export function compareFlask({route,firm}){
  if(!bottleTrial(route,firm))return null
  return flaskRoutes.map(r=>({...r,gaps:r.method==='any'||r.method===route?[]:['lid']}))
    .sort((a,b)=>a.gaps.length-b.gaps.length)
}

export const flaskMarket={
  id:'au',country:['Australia','澳洲'],aliases:['AU','澳大利亞','Sydney','雪梨'],
  product:['Insulated bottles','白馬保溫瓶'],synonyms:['vacuum bottle','drinkware','insulated flask','保溫杯','保溫瓶','水壺'],
  who:['Who buys: merchandise importers and staff kit distributors. Check who buys the balance if colours change.','誰會買：禮贈品進口商與入職禮經銷商。先查指定色的門檻與換色後的餘貨責任。'],
  niche:['Custom drinkware','企業訂製水具'],adjacent:['Replacement lids','替換瓶蓋'],giftChannel:['Staff welcome kits','員工入職禮'],
  entry:['Check factory approval, lid minimum and who owns the stock.','先核選廠權、瓶蓋底量及餘貨歸屬。'],
  names:['Wattle Dispatch','Cove Imprint','Harbourline Merch','Gumtrail Retail','Claybank Works','Inlet Studio','Dune Spares','Quartz Mosaic','Tidal Workdays','Banksia Welcome'],
  notes:{
    ...Object.fromEntries(flaskRoutes.map(r=>[r.buyer.slice(2),r.observation])),
    3:['An online shop offers individual bottles. No bulk orders are shown.','網店只見單支零售，未見整批採購。'],
    4:['The workshop makes lids in house. No external bottle order is listed.','工坊自製瓶蓋，未列出整瓶採購。'],
    6:['A trade directory lists spare lids, with no matching bottle model.','同業名錄列出替換蓋，未見適用瓶型。'],
    9:['The exhibitor packs staff kits. The party buying bottles is unclear.','展商代組入職禮，保溫瓶由誰採購仍待查。']
  },
  entries:{
    ...Object.fromEntries(flaskRoutes.map(r=>[r.buyer.slice(2),r.next])),
    3:['Does a central buyer order these bottles in bulk?','保溫瓶由總部集中採購嗎？'],
    4:['Do you source complete bottles or make only the lids?','你們會外購整瓶，還是只生產蓋子？'],
    5:['Verify the business identity and bottle range before discussing samples.','先查交易主體和產品線，再談保溫瓶樣品。'],
    7:['No bottle line is documented. Check the product category first.','未見保溫瓶系列，先核對品類。'],
    6:['Which bottle necks fit your replacement lids?','替換蓋適用於哪些瓶口？'],
    9:['Who buys the bottles you pack in welcome kits?','入職禮的保溫瓶由誰採購？']
  }
}
