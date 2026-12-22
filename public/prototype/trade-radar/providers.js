import {petRoutes} from './pet-routes.js'
// All records are synthetic. Pairs are [English, Traditional Chinese].
export const types = {
  importer: ['Importer', '進口商'], distributor: ['Distributor', '經銷商'],
  wholesaler: ['Wholesaler', '批發商'], retailer: ['Retailer', '零售商'],
  brand: ['Brand owner', '品牌商'], manufacturer: ['Manufacturer', '製造商'],
  contractor: ['Project contractor', '工程承包商'], other: ['Other', '其他'],
}
export const sizes = ['1–49','50–249','250+']
export const markets = [
  {
    id:'ae', country:['United Arab Emirates','阿拉伯聯合大公國'], aliases:['UAE','阿聯酋','阿聯','杜拜','Dubai'],
    product:['Wallpaper','壁紙'], synonyms:['wallcovering','wall covering','壁布','牆紙'],
    who:['Who buys: décor dealers and hotel fit-out buyers. They ask about fire rating before the pattern.','誰會買：裝潢經銷商和飯店工程採購。他們先問防火規格，再看花色。'],
    niche:['Textured vinyl','壓紋膠面壁紙'], adjacent:['Decorative film','裝飾膜'],
    entry:['Check fire ratings before offering a hotel sample book.','先核對防火規格，再討論飯店用樣本冊。'],
    names:['Saffron Arch','Dune Meridian','Oriel Bay','Kite Arcade','Cedar Loom','Palm Atrium','Vale Paper','Ember Pier','Arch & Weft','Tamar Court'],
  },
  {
    id:'de', country:['Germany','德國'], aliases:['DE','Deutschland'],
    product:['Curtain','窗簾'], synonyms:['home textile','家紡','家用紡織品','窗飾'],
    who:['Who buys: home-textile importers and retailers. They ask about fabric width and wash tests first.','誰會買：家用紡織品的進口商和零售商。他們先問布幅和水洗要求。'],
    niche:['Blackout linen','遮光亞麻布'], adjacent:['Cushion covers','抱枕套'],
    entry:['Confirm fabric width and wash tests before offering blackout swatches.','先問布幅與水洗要求，再選遮光布樣。'],
    names:['Linden Fold','Fadenlicht','Elbe Loom','Birken Haus','Morgen Web','Nord Atelier','Kante Stoff','Feld Ware','Havel Day','Berg Hall'],
  },
  {
    id:'us', country:['United States','美國'], aliases:['US','USA','United States of America','美利堅合眾國'],
    product:['Luggage','行李箱'], synonyms:['travel accessories','旅行配件','箱包'],
    who:['Who buys: travel-goods brands and retailers. They check carry-on size and wheel testing first.','誰會買：旅行用品的品牌和通路。他們先核對登機尺寸和輪組測試。'],
    niche:['Cabin cases','登機箱'], adjacent:['Packing cubes','旅行收納袋'],
    entry:['Confirm carry-on size limits and wheel testing before quoting a pilot run.','先核對登機尺寸與輪組測試，再討論試單。'],
    names:['Juniper Route','Mesa Roam','Lake Circuit','Daybreak Mile','Pine Relay','Pacific Fold','Gate Thirty','Canyon Span','Aster Reach','Mesa Projects'],
  },
  {
    id:'sg', country:['Singapore','新加坡'], aliases:['SG','星加坡'],
    product:['Travel backpacks','旅行背包'], synonyms:['backpack','daypack','通勤包','後背包'],
    who:['Who buys: corporate-gift dealers. They want to add a logo to an existing design, so quantity and landed cost come first.','誰會買：做企業禮贈品的經銷商。他們想用現成版型加印標誌，先問數量和到岸價。'],
    niche:['Laptop backpacks','電腦背包'], adjacent:['Laptop sleeves','電腦內袋'],
    entry:['Can you trial an existing backpack with your logo? Confirm quantity, target landed cost and delivery date.','能用現有版型加印標誌試單嗎？先確認數量、目標到岸價和交期。'],
    names:['Quay Trail','Orchid Relay','Straits Carry','Bay Loop','Fern Stitch','Pier Lane','Arc Supply','Jade Wall','Tropic Fold','Grove Works'],
    giftChannel:['Corporate gifts','企業禮贈品'],
    notes:{
      0:['The dealer catalogue offers branded laptop backpacks. A directory lists distribution services. Overseas order sizes are unknown.','經銷型錄有可印標誌的電腦背包，同業名錄列有經銷服務。海外訂量待核。'],
      1:['The exhibitor offers small runs of local logo printing. Factory order quantities are undisclosed.','展商提供本地小量印刷，向工廠採購的數量待核。'],
      9:['The exhibitor assembles corporate welcome kits. The backpack buyer is unknown.','展商承接企業迎新禮盒，背包採購方待核。'],
    },
  },
  {
    id:'jp', country:['Japan','日本'], aliases:['JP','日本國'],
    product:['Collapsible pet bowls','寵物摺疊水碗'],
    who:['Who buys: pet boutiques and pet-supply chains. They ask whether a small mixed-colour trial is possible and what packaging shelves need.','誰會買：寵物選物店和用品連鎖。他們問能否混色小量試賣，以及上架需要什麼包裝。'],
    synonyms:['pet travel bowl','foldable pet bowl','collapsible pet bowl','寵物折疊水碗','摺疊水碗','折疊水碗','寵物外出用品','寵物水杯','宠物水杯','折叠水碗','pet water cup'],
  },
  {
    id:'uk', country:['United Kingdom','英國'], aliases:['UK','GB','GBR','Great Britain','英國市場'],
    product:['Premium folding umbrellas','白馬商務摺疊傘'],
    synonyms:['umbrella','compact umbrella','folding umbrella','travel umbrella','White Horse','摺疊傘','折疊傘','雨傘','白馬傘','折疊雨傘','摺疊雨傘'],
    who:['Who buys: UK corporate gift distributors. Check who sources finished umbrellas and who only prints logos on stock.','誰會買：英國商務禮贈品經銷商。先分清誰採購整傘、誰只替現貨印標。'],
    niche:['Executive travel umbrellas','商務旅行傘'], adjacent:['Travel accessories','旅行配件'],
    entry:['Who approves new umbrella factories, and what is the minimum per colour for a new run?','誰核准新傘廠？新做一批整傘，每色最低幾把？'],
    names:['Alder Quay Gifts','Thames Thread Studio','Greywick Imports','Bracken Gate Travel','Rainfold Works','Mistwell Lane','Oakmere Wholesale','Pearl Mill Studio','Westhaven Label','Cobalt Welcome'],
    giftChannel:['Corporate gifts','企業禮贈品'],
    notes:{
      0:['The catalogue pairs folding umbrellas with laptop bags. A trade directory lists distribution services. The two ranges may have different buyers.','型錄把摺疊傘與電腦背包配成套組，同業名錄列有經銷服務。兩個品類可能由不同買手負責。'],
      1:['The exhibitor prints logos on stocked umbrellas. No purchasing terms for new production are shown.','展商可替庫存傘印標，未列新製整傘的採購條件。'],
      2:['The importer lists finished umbrellas and an overseas sourcing desk. New factory approval is unclear.','進口商列出成品傘及海外採購窗口，新廠准入待核。'],
      3:['The travel shop sells folding umbrellas by the piece. Its supplier arrangements are unknown.','旅行用品店單把零售摺疊傘，供貨方式待核。'],
      8:['A private label offers several canopy colours. It does not identify the factory or minimum per colour.','自有品牌提供多種傘布顏色，未公開傘廠或每色底量。'],
      9:['The contractor assembles business travel kits. It may source umbrellas through a local wholesaler.','承包商組裝商旅禮盒，可能透過本地批發商取得雨傘。']
    },
  },
]
export const channels = {
  trade:['Dealer network','經銷網'], hotel:['Hotel projects','飯店專案'], online:['Online store','網路商店'],
  workshop:['Local workshop','在地工坊'], catalog:['Trade catalogue','批發目錄'], studio:['Design studio','設計工作室'],
}
const sources = {
  catalogue:['Product catalogue','產品目錄'], association:['Trade directory','同業名錄'],
  shop:['Store listing','商店頁面'], fair:['Exhibitor list','展商清單'],
}
const observations = [
  ['A dealer catalogue lists bulk pack sizes. A trade directory also lists the distribution network.','經銷型錄列出批量包裝規格，同業名錄也列出經銷網。'],
  ['An exhibitor profile mentions hotel supply. It does not list purchasing terms.','展商簡介提到飯店供貨，未列採購條件。'],
  ['The wholesale catalogue lists imported ranges. The exhibitor profile lists a sourcing desk.','批發目錄列出進口系列，展商簡介列有採購窗口。'],
  ['The shop lists single items at retail prices. No wholesale terms are shown.','商店按件標零售價，未列批發條件。'],
  ['The exhibitor lists in-house production only. No external sourcing is documented.','展商只列自製品，對外採購方式不明。'],
  null,
  ['A trade listing mentions wholesale supply in a related category. No current catalogue is attached.','同業名錄有相鄰品類的批發資料，缺少現行型錄。'],
  ['The exhibitor lists tile design services.','展商提供磁磚設計服務。'],
  ['A private-label catalogue lists multiple sizes but does not identify the factory.','自有品牌型錄列出多種尺寸，未標明製造廠。'],
  ['The exhibitor lists hotel fit-outs. The party responsible for procurement is unclear.','展商列有飯店裝修案，採購權責不明。'],
]
// type, staff band, channel, sourcing signal, business inbox, evidence, range
const profiles = [
  ['distributor',1,'trade',1,'buying',['catalogue','association'],'core'],
  ['distributor',2,'hotel',0.6,'projects',['fair'],'core'],
  ['importer',1,'catalog',1,'imports',['catalogue','fair'],'core'],
  ['retailer',0,'online',0.2,'shop',['shop'],'core'],
  ['manufacturer',0,'workshop',0,null,['fair'],'related'],
  [null,null,null,null,null,[],null],
  ['wholesaler',1,'catalog',0.6,null,['association'],'related'],
  ['other',0,'studio',0,null,['fair'],'unrelated'],
  ['brand',1,'online',0.6,'sourcing',['catalogue'],'core'],
  ['contractor',0,'hotel',0.6,null,['fair'],'core'],
]
export const scenarioBuyers = {sg:'sg0',ae:'pack-ae0',audit:'pack-ae0'}
const records = markets.filter(m=>m.id!=='jp').flatMap(m => {
  const rows = profiles.map(([type,size,channel,signal,inbox,refs,range],i) => {
    const id = m.id + i
    const domain = m.names[i].toLowerCase().replaceAll(' ','') + '.example'
    const categories = range === 'core' ? [m.product,m.niche] :
      range === 'related' ? [m.adjacent] : range ? [['Ceramic tiles','磁磚']] : []
    return {
      id, name:m.names[i], domain:range ? domain : null, country:m.country, aliases:m.aliases,
      categories, type, observation:m.notes?.[i] ?? observations[i], size:sizes[size] ?? null, channel:channel==='hotel' && m.giftChannel ? m.giftChannel : channels[channel], signal,
      // Directory keywords can retrieve a lead even when its product line is unconfirmed.
      core:range==='core', tags:range === 'unrelated' ? [] : [...m.product,...m.synonyms],
      contact:inbox ? inbox+'@'+domain : null, entry:m.entry,
      evidence:refs.map(key=>({label:sources[key], ref:domain+'/'+key})),
    }
  })
  return [...rows,{ ...rows[0], id:m.id+'-duplicate', domain:'www.'+rows[0].domain }]
})

const pack = markets.find(m=>m.id==='sg')
const emirates = markets.find(m=>m.id==='ae')
records.push({
  id:scenarioBuyers.ae, name:'Creek Parcel', domain:'creekparcel.example',
  country:emirates.country, aliases:emirates.aliases, type:'distributor', size:null,
  categories:[pack.product,pack.niche], tags:[...pack.product,...pack.synonyms],
  core:true, channel:['Custom sourcing','目錄外採購'], signal:0.6, contact:null,
  observation:['The sample catalogue invites custom backpack enquiries. The factory buyer is not identified.','示範型錄接受目錄外背包詢價，誰向工廠下單仍待核。'],
  entry:['Identify who can approve a new factory and samples before discussing a trial.','先確認誰能引進新工廠、誰能批樣，再談試單。'],
  evidence:[{label:sources.catalogue,ref:'creekparcel.example/catalogue'}],
})

const pet = markets.find(m=>m.id==='jp')
// Synthetic demo inboxes (.example) and paired source records for Japan collapsible pet bowl routes.
const petMeta = {
  pet0: { inbox: 'buying', refs: ['shop', 'association'] },
  pet1: { inbox: 'merchandising', refs: ['catalogue', 'association'] },
  pet2: { inbox: 'shop', refs: ['shop'] },
  pet3: { inbox: 'imports', refs: ['catalogue', 'fair'] },
  pet4: { inbox: 'wholesale', refs: ['catalogue', 'association'] },
  pet5: { inbox: 'sourcing', refs: ['catalogue'] },
  pet6: { inbox: null, refs: ['catalogue', 'fair'] },
  pet7: { inbox: null, refs: ['shop'] },
  pet8: { inbox: null, refs: ['shop'] },
}
for(const {buyer:id,company:name,type,title:channel,observation,next:entry,use} of petRoutes){
  const domain=name.toLowerCase().replaceAll(' ','')+'.example'
  const meta=petMeta[id] ?? { inbox: null, refs: ['catalogue'] }
  records.push({id,name,domain,type,channel,observation,entry,use,country:pet.country,aliases:pet.aliases,
    categories:[pet.product],tags:[...pet.product,...pet.synonyms],core:true,size:null,
    signal:0.6,contact:meta.inbox ? meta.inbox+'@'+domain : null,
    evidence:meta.refs.map(key=>({label:sources[key],ref:domain+'/'+key}))})
}

export const norm = s => String(s ?? '').normalize('NFKC').trim().toLowerCase()
const terms = s => norm(s).split(/[,，、;；/]+/).map(norm).filter(Boolean)
const includes = (fields,term) => fields.some(f=>norm(f).includes(term))
export function productMatch(row,product) {
  const keys = terms(product)
  if (!keys.length) return false
  if (keys.some(k=>includes(row.categories.flat(),k))) return 'direct'
  if (!keys.some(k=>includes(row.tags,k))) return false
  if (!row.categories.length) return 'unknown'
  return row.core ? 'direct' : 'related'
}

export function matches(row,q) {
  const fields = [row.name,row.domain,row.type,...(types[row.type] ?? []),...row.categories.flat(),...row.tags,...(row.channel ?? [])]
  return productMatch(row,q.product) &&
    (!norm(q.country) || [...row.country,...row.aliases].some(c=>norm(c)===norm(q.country))) &&
    (!q.size || row.size===q.size) && (!q.strict || !q.type || q.type===row.type) &&
    !terms(q.exclude).some(k=>includes(fields,k)) && terms(q.extra).every(k=>includes(fields,k))
}

// Independent async ports. Search returns opaque IDs. Resolve only matching candidates.
const byId = new Map(records.map(row=>[row.id,row]))
export const hasCompany = id => byId.has(id) && !id.endsWith('-duplicate')
export const mock = {
  search: { async find(query) { return records.filter(r=>matches(r,query)).map(r=>r.id) } },
  enrichment: { async company(id) {
    const {contact,evidence,...profile} = byId.get(id)
    return profile
  }},
  contacts: { async business(id) { return byId.get(id).contact } },
  evidence: { async sources(id) { return byId.get(id).evidence } },
}
