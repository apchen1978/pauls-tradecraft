import {routes,audits,defaults,compare} from './supply.js'

import {journey,restart} from './journey.js?v=12'
import {backpackBuyer} from './backpack-buyer.js?v=4'
const examples=[defaults,{moq:500,price:7.5,days:26,audit:'unknown'},{moq:500,price:8.5,days:32,audit:'BSCI'}]
const offer={...defaults}
const briefs=routes.map(r=>({...r}))
// Set while the desk is mounted, so excluding a company can redraw the buyer alone.
let drawBuyer=null
export const refreshSupplyBuyer=()=>drawBuyer?.()
export function clearSupplyBuyer(){drawBuyer=null;backpackBuyer.clear()}
export function resetSupply(moq=defaults.moq){
  restart()
  backpackBuyer.clear()
  Object.assign(offer,defaults,{moq})
  briefs.forEach((b,i)=>Object.assign(b,routes[i]))
}

// excluded: () => ids of the companies the visitor ruled out
export function supplyDesk(pool,zh,notify,onCompare,excluded=()=>[]){
  const t=(cn,en)=>zh?cn:en
  const tr=pair=>pair[zh?0:1]
  const unit=t('件','units'), day=t('天','days')
  const field=(id,label,value,price=false)=>`<label>${label}<input id="${id}" type="number" min="${price ? 0.01 : 1}" step="${price ? 0.01 : 1}" inputmode="${price?'decimal':'numeric'}" required value="${Number.isFinite(value)?value:''}"></label>`
  pool.innerHTML=`<article id="journey"></article><div class="supply">
    <small>${t('旅行背包 · 通路試算 · 示範資料','Travel backpacks · Route simulator · Sample data')}</small>
    <div class="heading"><h2>${t('這批貨，走哪條通路？','Which route fits this supply?')}</h2></div>
    <p class="desk-intro">${t('同一款背包，新加坡收 100 件小單，阿聯從 500 件談起。調整條件，看看先走哪一條。','The same backpack: Singapore takes a small lot of 100, the UAE starts from 500. Change the terms and see which route comes first.')}</p>
    <div class="art-side"><img class="backpack-art" src="backpack-1200.webp?v=5" srcset="backpack-800.webp?v=5 800w, backpack-1200.webp?v=5 1200w" sizes="(max-width:800px) 100vw, 530px" width="1200" height="1200" alt="${t('有白馬徽章與折傘側袋的琥珀色旅行背包','Amber travel backpack with a white horse emblem and a side pocket holding a folding umbrella')}"></div>
    <div class="desk-controls"><div class="presets"><button data-example="0">${t('小量試單','Small trial')}</button><button data-example="1">${t('量產訂單','Volume order')}</button><button data-example="2">${t('驗廠範例','Audit example')}</button></div>
    <div class="inputs">
    ${field('moq',t('起訂量 · 件','MOQ · units'),offer.moq)}
    ${field('price',t('出廠價 · 美元／件','EXW · USD/unit'),offer.price,true)}
    ${field('days',t('交期（樣品確認後幾天出廠）','Lead time (days to ex-works after sample approval)'),offer.days)}
    <label>${t('工廠認證／稽核','Factory audit')}<select id="audit">${[['unknown',t('待確認','Unknown')],['none',t('無有效報告','None current')],...audits.map(a=>[a,a])].map(([id,label])=>`<option value="${id}" ${offer.audit===id?'selected':''}>${label}</option>`).join('')}</select></label></div>
    <button id="restore">${t('還原範例','Reset demo')}</button></div>
    <a class="startWalk" href="?lang=${zh?'zh':'en'}&task=P">${t('想一步一步看？走一次六步推演 →','Prefer it step by step? Take the six-step walkthrough →')}</a>
    <button class="reviewTerms">${t('帶入條件，回到推演 ↑','Use these terms in the walkthrough ↑')}</button>
    <section class="buyer-rehearsal" id="backpackRehearsal" aria-labelledby="backpackRehearsalTitle"></section>
    <p class="rh-live" id="backpackRehearsalLive" aria-live="polite"></p>
    <div id="choice" aria-live="polite"></div>
    <details class="limits"><summary>${t('調整假設的價格與交期上限','Edit assumed price and time limits')}</summary>
    ${briefs.map(b=>`<div class="inputs"><b>${tr(b.name)} · ${b.qty} ${unit}</b>${field(b.id+'-cap',t('美元／件','USD/unit'),b.cap,true)}${field(b.id+'-days',day,b.days)}</div>`).join('')}</details>
    <p class="fine">${t('數字是試算假設，未經買方確認。先選能承接的最小批量，同量先查限制較少的通路。未計運費和稅費。','Illustrative limits only. Prefer the smallest feasible lot, then fewer restrictions. Freight and taxes excluded.')}</p>
    </div><div id="comparison"></div>`
  const host=pool.querySelector('#comparison')
  const controls=pool.querySelector('.desk-controls')
  const pick=id=>controls.querySelector('#'+id)??pool.querySelector('#'+id)
  function update(){
    const rows=compare(offer,briefs)
    for(const b of controls.querySelectorAll('[data-example]'))b.setAttribute('aria-pressed',String(Object.keys(offer).every(k=>examples[b.dataset.example][k]===offer[k])))
    onCompare(rows)
    drawBuyer=()=>backpackBuyer.render(pick('backpackRehearsal'),{zh,offer,briefs,excluded:excluded(),best:rows?.find(r=>!r.gaps.length)})
    drawBuyer()
    journey(pick('journey'),zh,offer,rows,{
      matches:i=>Object.keys(offer).every(k=>offer[k]===examples[i][k]),
      choose:i=>{
        restart()
        Object.assign(offer,examples[i])
        for(const k of Object.keys(offer))pick(k).value=offer[k]
        update()
      }
    },notify)
    if(!rows){
      pick('choice').textContent=t('請填正數。數量及天數須為整數，天數最多 365，美元最多兩位小數。','Enter positive values. Use whole units and days (up to 365), prices to two decimals.')
      host.innerHTML=''
      return
    }
    const best=rows.find(r=>!r.gaps.length)
    const money=v=>'US$'+v.toLocaleString('en-US',{maximumFractionDigits:2})
    const reason = !best ? '' : rows[1].gaps.length
      ? t('只有這條通路符合本次假設。','Only this route fits the trial assumptions.')
      : best.qty<rows[1].qty
        ? t('兩地皆符合假設，先問小批量。','Both markets fit. Check the smaller Singapore trial first.')
        : t('同為 500 件，先查未列驗廠前提的通路。','Both lots are 500 units. Check the route with fewer assumed prerequisites first.')
    pick('choice').innerHTML=`<div class="winner" data-pick="${best?.id||'none'}"><small>${t('試算結果 · 優先查證','SCENARIO · FIRST CHECK')}</small>
    <h2>${best?tr(best.market)+' · '+tr(best.name):t('先調整供貨條件','Revisit supply terms')}</h2>
    <p>${best?`${best.qty} ${unit} × ${money(offer.price)} = ${money(offer.price*best.qty)}${t('（出廠價）',' EXW')}`:t('三條通路皆有缺口，先看通路比較。','Every route has a gap. Review the comparisons.')}</p><div class="explain">${reason}</div></div>`
    const question=best?t(`你們接受新海外供應商用現有版型加印標誌，先試做 ${best.qty} 件筆電背包嗎？目標出廠價和確認樣品後的交期是多少？${best.id==='audit'?'目前的 '+offer.audit+' 報告是否符合要求？':''}`,`Would you consider a new overseas supplier for ${best.qty} laptop backpacks with your logo on an existing design? What EXW price and production time after sample approval do you require?${best.id==='audit'?' Would a current '+offer.audit+' report qualify?':''}`):''
    host.innerHTML=`<div class="route-list"><h2>${t('通路比較','Route comparison')}</h2>
      <p class="fine">${t('以下為假設訂量、出廠價與交期上限。','Illustrative lots, EXW ceilings and lead times.')}</p>
      ${rows.map(b=>{
        const why={moq:t('起訂量超出試單','MOQ exceeds trial'),price:t('單價超出','Over by')+' '+money(offer.price-b.cap),days:t('交期超出','Late by')+' '+(offer.days-b.days)+' '+day,audit:offer.audit==='unknown'?t('先查驗廠報告','Check audit'):t('缺有效稽核','Audit required')}
        return `<details ${best===b?'open':''}><summary><strong>${tr(b.market)} · ${tr(b.name)}</strong>
        <em>${b.qty} ${unit} · ≤ ${money(b.cap)} · ≤ ${b.days} ${day}</em>
        <b class="${b.gaps.length?'gap':'ok'}">${b.gaps.map(k=>why[k]).join(' · ')||t('符合試算條件','Fits scenario')}</b></summary>
        <p>${tr(b.fact)}</p>
        </details>`
      }).join('')}
      ${best?`<div class="question"><b>${t('下一步先問','Ask next')}</b><p id="trialQuestion">${question}</p>
        <button id="copyTrial">${t('複製問題','Copy question')}</button></div>`:''}</div>`
    if(best) pick('copyTrial').onclick=async()=>{
      try {
        await navigator.clipboard.writeText(question)
        notify(t('已複製問題','Question copied'))
      } catch {
        window.getSelection().selectAllChildren(pick('trialQuestion'))
        notify(t('請手動複製選取文字','Copy selected text manually'))
      }
    }
  }
  const form=pool.querySelector('.supply')
  form.oninput=()=>{
    restart()
    for(const k of ['moq','price','days'])offer[k]=pick(k).valueAsNumber
    offer.audit=pick('audit').value
    for(const b of briefs)for(const k of ['cap','days'])b[k]=pick(b.id+'-'+k).valueAsNumber
    update()
  }
  form.onclick=e=>{
    const button=e.target.closest('button')
    if(!button)return
    e.stopPropagation()
    if(backpackBuyer.click(button))return
    if(button.classList.contains('reviewTerms')){
      restart()
      update()
      pick('journey').querySelector('h2').focus({preventScroll:true})
      pick('journey').scrollIntoView({block:'start'})
      return
    }
    if(button.id==='restore')briefs.forEach((b,i)=>Object.assign(b,routes[i]))
    const preset=examples[button.dataset.example]||defaults
    restart()
    Object.assign(offer,preset)
    // Filled in place: the controls may be sitting beside the list, not inside this desk.
    for(const k of Object.keys(offer))pick(k).value=offer[k]
    for(const b of briefs)for(const k of ['cap','days'])pick(b.id+'-'+k).value=b[k]
    update()
    button.focus({preventScroll:true})
  }
  update()
}
