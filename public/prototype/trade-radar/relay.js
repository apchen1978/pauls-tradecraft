// Only named public scenarios cross this link. No lead, personal terms or approval is passed.
import {SG,caseFile,currentRevision,matchesBaseline} from '../trade-station/sg-order.js?v=auto'
import {money,check} from '../trade-station/case.js?v=auto'
import {bottleTrial} from './trial-model.js?v=auto'
const cases={
  ae:['ae-wallpaper','wallpaper','haddad','Layla','同批色差還沒確認。降價後，還有多少空間重做？','If the next roll is a shade off, how much room is left for rework?'],
  de:['de-curtain','curtain','albrecht','Jens','洗過後短了八公分，重做一批誰出錢？','Who pays if the curtains shrink by eight centimetres?'],
  us:['us-carryon','carryon','coleman','Ray','換一組輪子，連郵資一起算了嗎？','Does the cost of a replacement wheel include postage?'],
  sg:[SG.id,'backpack','tan','Marcus','要趕上活動，改空運的差額誰吸收？','If we need air freight for the event, who covers the difference?'],
  jp:['jp-pet-bowl','bowl','sato','Haruka','三色都要上架。每色的起訂量也算過了嗎？','Have you checked the minimum for each of the three colours?'],
  uk:['uk-umbrella','umbrella','shaw','Eleanor','傘跟背包一起交。哪一份樣品要先簽？','One delivery for bags and umbrellas. Which sample needs approval first?'],
  au:['au-flask','flask','lawson','Mia','明年換了品牌色，剩下的蓋子誰買單？','If our brand colour changes, who pays for the spare lids?'],
  'tools-us':['us-tools','tools','miller','Dave','若這批 500 組改談 FOB 或對半分攤關稅，降價後還剩多少？','If we adjust price or split duty on 500 sets, what margin is left?']
}
const scenarios=['bottle','lids','stock']
const orders=['forecast','first','annual']
const cuts=['0','5','10']
const amount=n=>(n<0?'−':'')+'US$'+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:2})
// Find the first whole-cent cut that would take this lot below zero, not a quote floor.
export function tippingPoint(balance,qty,price,zh){
  const t=(cn,en)=>zh?cn:en
  if(!Number.isFinite(balance)||!Number.isSafeInteger(qty)||qty<1||!Number.isFinite(price)||price<=0)
    return t('先核對單價與數量。','Review the unit price and quantity.')
  if(balance<0)return t('已低於列入的成本。先換條件，暫緩報價。','Already below listed costs. Revisit terms before quoting.')
  const cut=(Math.floor((balance*100+1e-7)/qty)+1)/100
  if(cut>price)return t('先查是否漏列成本。','Check for missing costs.')
  return t(`每單位再降 ${amount(cut)} 就會轉虧。`,`Another ${amount(cut)} off each unit would put this lot in the red.`)
}
export function scenarioFor(scope){
  if(typeof scope!=='string')return ''
  const [lid,quantity,extra]=scope.split('|')
  const at=['0','300','1200'].indexOf(quantity)
  return scenarios.includes(lid)&&at>=0&&extra===undefined?lid+'-'+orders[at]:''
}
function parseScene(scene){
  if(typeof scene!=='string')return null
  const [lid,order,extra]=scene.split('-')
  const at=orders.indexOf(order)
  if(!scenarios.includes(lid)||at<0||extra!==undefined)return null
  const firm=[0,300,1200][at]
  return {lid,firm,...bottleTrial(lid,firm)}
}
export function relayUrl(id,zh,cut,scene){
  const url=new URLSearchParams({lang:zh?'zh':'en',case:cases[id][0],stop:'make',offer:cut})
  if(id==='sg')url.set('rev',SG.revision)
  if(id==='au'&&parseScene(scene))url.set('scene',scene)
  return '../trade-station/?'+url
}

// Round the unit offer to cents before calling the same lot calculation as the production stop.
export function quote(c,cut){
  if(!cuts.includes(cut))return null
  const price=Math.round(c.inputs.price.v*100)
  const unit=Math.round(price*(100-Number(cut))/100)/100
  const original=money(c),offer=money(c,{price:unit})
  return {original,offer,unit}
}

const cache=new Map()
let selection
let linked=globalThis.location?.hash==='#orderRelay'
export function showRelay(host,{id,zh,scope}){
  if(!Object.hasOwn(cases,id)){
    host.hidden=true
    host.replaceChildren()
    selection=null
    return
  }
  const scene=id==='au'?scenarioFor(scope):''
  if(selection?.id===id&&selection.zh===zh&&selection.scene===scene)return
  const state={id,zh,scene,cut:selection?.id===id?selection.cut:'5'}
  selection=state
  const t=(cn,en)=>zh?cn:en
  const [key,art,face,name,cn,en]=cases[id]
  const sampleLang=zh?'zh':'en'
  const file='../trade-station/'+caseFile(key,zh)
  host.hidden=false
  host.innerHTML=`<div class="re-shot">
    <img src="${art}-800.webp" alt="" width="800" height="800" loading="lazy">
    <div><small>01　 /　 ${t('海外商機雷達','TRADE RADAR')}</small><p>${t(cn,en)}</p>
      <span><img src="${face}-neutral-480.webp" alt="" width="36" height="36" loading="lazy">${name}　·　${t('模擬買家提問','Practice question')}</span>
    </div>
  </div>
  <div class="re-case">
    <small>02　 /　 ${t('貿易雷達站','TRADE RADAR STATION')}</small>
    <h2>${t('買家要你讓價，還接得下嗎？','Can you afford the buyer’s discount?')}</h2>
    <p class="re-terms"></p>
    <div class="re-pick" role="group" aria-label="${t('選擇讓價幅度','Price concession')}">${cuts.map(c=>`<button type="button" data-cut="${c}">${c==='0'?t('原價','List price'):t('降 ','−')+c+'%'}</button>`).join('')}</div>
    <div class="re-ledger" aria-live="polite"></div>
    <a class="re-negotiate" href="negotiation/?lang=${sampleLang}${id==='au'?'':'&case='+id}" target="_blank" rel="noopener noreferrer">${id==='au'?t('談判的第二步 · 和 Mia 談補償','The Counteroffer · Negotiate with Mia'):t('談判的第二步 · 和 '+name+' 談條件','The Counteroffer · Negotiate with '+name)} ↗</a>
    <a class="re-go" href="../trade-station/?lang=${sampleLang}&case=${key}">${t('打開貿易雷達站','Open TradeRadar Station')} →</a>
  </div>`
  const get=selector=>host.querySelector(selector)
  const controls=get('.re-pick')
  controls.hidden=true
  get('.re-go').hidden=true
  function render(c){
    const {original,offer,unit}=quote(c,state.cut)
    const cap=parseScene(scene)
    const quantity=offer.qty.toLocaleString('en-US')
    const basis=t('同品項的獨立示範單，不沿用買家或供貨承諾。','Separate sample for this product. No buyer or commitment is carried over.')
    const toolsBasis=t(
      '雷達站採 CIF US$22（不含美國進口關稅與美倉派送）；診斷引擎採 DDP US$28（含關稅分攤與美倉費用），兩者成本範圍不同，不沿用買家或供貨承諾。',
      'TradeRadar Station uses CIF US$22 (excluding US import duty & US local handling); Diagnostic Engine uses DDP US$28 (including duty share & US warehouse/dispatch). Cost scopes differ; no buyer or commitment is carried over.'
    )
    get('.re-terms').textContent=id==='sg'?SG.code+' · v'+SG.revision+' · '+basis:id==='tools-us'?toolsBasis:cap?t('黑蓋首批為比較基準。另帶入蓋色與承購情境，未核准下單。','Black-lid reference lot. Lid and commitment scenario shown separately. No order approved.'):basis
    for(const button of controls.children)button.setAttribute('aria-pressed',String(button.dataset.cut===state.cut))
    const cell=(k,v)=>`<div><span>${k}</span><b>${v}</b></div>`
    const left=offer.left
    get('.re-ledger').innerHTML=`<div class="re-grid">
      ${cell(t('首批 × 試談單價','Lot × offer'),quantity+' × '+amount(unit))}
      ${cell(t('原價邊際貢獻','Contribution at list price'),amount(original.left))}
      ${cell(t('讓價後邊際貢獻','Contribution after discount'),amount(left))}
    </div><p>${tippingPoint(left,offer.qty,unit,zh)} ${t('僅按已列成本估算，非核准底價。','Listed costs only. No price authorised.')}</p>`
    get('.re-go').href=relayUrl(id,zh,state.cut,scene)
    if(cap)get('.re-negotiate').href='negotiation/?lang='+sampleLang+'&offer='+state.cut
    get('.re-go').textContent=id==='sg'?t('帶試談價看案件總覽 →','View case at this price →'):t('帶這個價格去看三種做法 →','Compare three production routes at this price →')
  }
  async function load(){
    try{
      if(!cache.has(file)){
        const res=await fetch(file)
        if(!res.ok)throw Error()
        const c=await res.json()
        if(c.id!==key||check(c).length||(id==='sg'&&!matchesBaseline(c)))throw Error()
        cache.set(file,c)
      }
      if(selection!==state)return
      const c=cache.get(file)
      render(c)
      get('.re-go').hidden=false
      controls.hidden=false
      if(linked){
        linked=false
        host.scrollIntoView({block:'center'})
      }
      controls.onclick=e=>{
        const cut=e.target.dataset.cut
        if(cuts.includes(cut)){state.cut=cut;render(c)}
      }
    }catch{
      if(selection===state){
        get('.re-terms').textContent=t('未能讀取示範單，請到雷達站核對。','Sample unavailable. Check the figures at the station.')
        get('.re-go').hidden=false
      }
    }
  }
  load()
}

// Apply only to a fresh built-in sample opened from a deliberate price choice.
export function startRelay(c,params){
  if(c.id===SG.id && (!matchesBaseline(c) || !currentRevision(params) ||
    params.getAll('case').length!==1 || params.getAll('stop').length!==1)) return null
  const cut=params.get('offer'),scene=params.get('scene')
  if(params.get('stop')!=='make'||params.get('case')!==c.id||!Object.values(cases).some(([k])=>k===c.id)||
    params.getAll('offer').length!==1||!cuts.includes(cut)||params.getAll('scene').length>1||
    (c.id==='au-flask'?!parseScene(scene):scene!==null))return null
  const {unit}=quote(c,cut)
  const price=c.inputs.price.v
  c.inputs.price={v:unit,basis:'yours',note:''}
  return {cut,scene,price,unit}
}

export function stationScene(c,relay,zh,writeOff){
  if(!relay)return ''
  const t=(cn,en)=>zh?cn:en
  const m=money(c),cap=parseScene(relay.scene)
  const current=relay.unit===c.inputs.price.v
  const label=current?t('雷達試談價','Radar offer'):t('已在本站改價','Price edited here')
  const heading=t('從雷達帶來的試談','From TradeRadar')
  const intro=`<div class="re-prices"><small>${heading}　/　${t('示範','SAMPLE')}</small><span>${label}</span><b>${amount(relay.price)} → ${amount(c.inputs.price.v)}</b></div>`
  let story=''
  if(cap){
    const method={bottle:t('整瓶同色','Matching sets'),lids:t('只多做蓋','Spare lids'),stock:t('現貨黑蓋','Black stock lids')}[cap.lid]
    const matches=m.qty===300&&c.inputs.goods.v===6&&c.choices.route==='label'&&Number.isFinite(m.left)&&c.inputs.price.v>0
    const caution=!matches?t('批量、單位成本或做法已改。暫停比較，請重核餘貨。','Lot, cost or production changed. Recheck surplus before comparing.'):
      !cap.firm?t('只有預估，尚未承購。不能靠假設的銷售抵庫存。','Forecast only. No firm order. Do not offset stock against hypothetical sales.'):
      !cap.exposure?cap.heldCost?t('仍有庫存。確認取消條款是否保障未提餘量。','Stock remains. Verify that cancellation terms cover it.'):t('沒有超量生產。改黑蓋須先簽樣。','No excess. Get the black lid approved first.'):''
    const net=m.left-cap.exposure/100
    story=`<div class="re-stress"><strong>${method} · ${t('假設承購','Assumed firm')} ${cap.firm.toLocaleString('en-US')}</strong>
      ${caution?`<p>${caution}</p>`:`<p>${t('首批按黑蓋單價與成本試算。同成本下，若品牌換色，多做的','Using the black-lid lot as a cost baseline, what if a colour change leaves')} ${cap.parts||cap.heldUnits} ${cap.parts?t('個蓋子','lids'):t('支整瓶','bottles')}${t('全報廢呢？',' worthless?')}</p>
      <button type="button" data-scrap aria-pressed="${writeOff}">${t('假設全數報廢','Assume full write-off')}</button>
      <b role="status">${writeOff?amount(m.left)+' − '+amount(cap.exposure/100)+' = '+amount(net):t('未承購成本 ','Uncovered cost ')+amount(cap.exposure/100)}</b>
      ${writeOff?`<p class="re-decision">${tippingPoint(net,m.qty,c.inputs.price.v,zh)} ${t('讓價前，先請採購書面確認餘貨責任。','Before conceding, get written cover for surplus stock.')}</p>`:''}`}
      <p>${t('僅作壓力測試。未改首批損益或匯率草稿，不代表已核准。','Stress test only. Lot and FX draft exclude any write-off. No approval implied.')}</p></div>`
  }
  if(!cap)story=`<div class="re-stress"><strong>${tippingPoint(m.left,m.qty,c.inputs.price.v,zh)}</strong>
    <p>${t('換一種做法，看看交期和成本怎麼變。試算不代表核准。','Switch production routes to compare delivery time and cost. No approval implied.')}</p></div>`
  return `<div class="re-receipt">${intro}${story}</div>`
}

export function frameScene(head,id){
  const [_,art,face]=Object.values(cases).find(([key])=>key===id)
  const strip=document.createElement('div')
  strip.className='re-frames'
  strip.setAttribute('aria-hidden','true')
  const production=head.querySelector('img')
  production.replaceWith(strip)
  for(const file of [face+'-neutral-480',art+'-800']){
    const img=new Image()
    img.alt=''
    img.src='../trade-radar/'+file+'.webp'
    strip.append(img)
  }
  strip.append(production)
}
