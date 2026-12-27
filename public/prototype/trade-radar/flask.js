import {clearNext,firstOf,nextHtml,nextClick} from './next-answer.js?v=auto'
import {compareFlask} from './flask-routes.js?v=auto'
import {flaskBuyer} from './flask-buyer.js?v=auto'
import {bottleTrial} from './trial-model.js?v=auto'
import {openTrial,routeNames} from './trial.js?v=auto'

const defaults={route:'bottle',firm:300}
const offer={...defaults}
export function resetFlask(){
  Object.assign(offer,defaults)
  clearNext('flask')
  flaskBuyer.clear()
}
export const clearFlaskBuyer=flaskBuyer.clear
export const flaskScope=()=>offer.route+'|'+offer.firm
export function flaskAssumption(t){
  const cost=(bottleTrial(offer.route,offer.firm).exposure/100).toLocaleString('en-US')
  return routeNames(t)[offer.route]+t(' · First 300, firm '+offer.firm+' · Uncovered US$'+cost+' (simulation)',' · 首提 300，承購 '+offer.firm+' · 未承購成本 US$'+cost+'（試算）')
}
export function flaskRisk(t){
  const cost=(bottleTrial(offer.route,offer.firm).exposure/100).toLocaleString('en-US')
  const terms=t('Firm '+offer.firm+' · US$'+cost+' uncovered. ','假設承購 '+offer.firm+' 支，未承購成本 US$'+cost+'。')
  return terms+(!offer.firm?t('No order yet. Hold production.','尚無訂單，先不排產。'):
    offer.route==='stock'?t('Get black-lid approval.','黑蓋仍須簽樣。'):
    offer.firm===1200?t('Verify the balance clause.','核對餘量承購條款。'):
    t('Confirm who owns the surplus.','先查餘貨誰接。'))
}
export function exploreFlask(zh,excluded){
  openTrial({zh,excluded,initial:offer,apply:({firm,route})=>{
    const picker=document.getElementById('flaskRoute')
    if(!picker)return
    document.getElementById('flaskFirm').value=firm
    picker.value=route
    picker.dispatchEvent(new Event('input',{bubbles:true}))
  }})
}

export function flaskDesk(el,zh,onCompare,excluded=[]){
  const t=(en,cn)=>zh?cn:en
  const label=pair=>t(...pair)
  const names=routeNames(t)
  el.innerHTML=`<div class="supply">
    <small>${t('Australia · Synthetic buyers and terms · No live search','澳洲 · 合成名單與試算條件 · 非即時搜尋')}</small>
    <div class="heading"><h2>${t('What happens to the next 700?','多做的 700 件，算誰的？')}</h2></div>
    <p>${t('A staff gift programme forecasts 1,200 bottles in four releases. The first 300 need a decision today.','企業入職禮預估全年 1,200 支，分四次提貨。今天先談第一批 300 支。')}</p>
    <img class="luggage-art" src="flask-1200.webp" srcset="flask-800.webp 800w, flask-1200.webp 1200w" sizes="(max-width:800px) 100vw, 530px" width="1200" height="1200" alt="${t('Teal insulated bottle with a matching lid and an alternative black lid','青綠白馬保溫瓶、同色蓋與備選黑蓋')}">
    <div class="desk-controls">
      <div class="presets"><button type="button" data-flask-reset>${t('Reset terms','重設條件')}</button></div>
      <div class="inputs">
        <label class="wide">${t('Production method','生產方式')}<select id="flaskRoute">${Object.entries(names).map(([k,name])=>`<option value="${k}">${name}</option>`).join('')}</select></label>
        <label class="wide">${t('Assumed firm quantity, including first release','假設承購總量（含首批）')}<select id="flaskFirm">
          <option value="0">${t('Forecast only','只有預估')}</option><option value="300">${t('First 300 only','只訂 300 支')}</option>
          <option value="1200">${t('All 1,200 committed','承購 1,200 支')}</option>
        </select></label>
      </div>
    </div>
    <section class="buyer-rehearsal" id="flaskRehearsal" aria-labelledby="flaskRehearsalTitle"></section>
    <p class="rh-live" id="flaskRehearsalLive" aria-live="polite"></p>
    <div id="flaskOutcome" aria-live="polite"></div>
  </div>`
  const $=s=>el.querySelector(s)
  const route=$('#flaskRoute'),firm=$('#flaskFirm'),outcome=$('#flaskOutcome')
  let ctx
  function draw(){
    const all=compareFlask(offer)
    const rows=all.filter(r=>!excluded.includes(r.buyer))
    const best=firstOf('flask',rows,r=>r.company)
    ctx={company:best?.company??'',ask:best?.next}
    outcome.innerHTML=`<div class="winner" data-pick="${best?.id??'none'}">
      <small>${t('FIRST CHECK','優先查證')}　/　${flaskAssumption(t)}</small>
      <h2>${best?label(best.title)+' · '+best.company:t('No matching route','暫無符合通路')}</h2>
      <p>${best?label(best.use):t('Check terms and exclusions before promising stock.','查核供貨條件及排除名單，先不承諾備貨。')}</p>
    </div>${nextHtml('flask',ctx,zh)}
    <button type="button" class="walk-door" data-explore-flask>${t('Compare the cost of three ways to fill the first order →','比較三種生產方式，多做的貨要花多少錢？ →')}</button>
    <details class="luggage-review"><summary>${t('Compare channels','對照各通路')}</summary>
      <ul>${rows.map(r=>`<li><b>${r.company}</b><span>${label(r.title)}</span><em>${r.gaps.length?t('Requires ','需要')+names[r.method]:t('Fits the sample terms','符合試算條件')}</em></li>`).join('')}</ul>
    </details><p class="fine">${t('US$6 per bottle with lid, US$0.80 per extra lid. Illustrative costs. Confirm approvals, storage and cancellation terms.','假設整瓶含蓋 US$6，額外單蓋 US$0.80。核准、倉租及取消條件皆待查。')}</p>`
    flaskBuyer.render($('#flaskRehearsal'),{zh,offer:{...offer},excluded,best})
    return all
  }
  function change(){
    if(!bottleTrial(route.value,Number(firm.value)))return
    if(offer.route!==route.value||offer.firm!==Number(firm.value))clearNext('flask')
    Object.assign(offer,{route:route.value,firm:Number(firm.value)})
    onCompare(draw())
  }
  el.oninput=e=>{if(e.target===route||e.target===firm)change()}
  el.onclick=e=>{
    if(flaskBuyer.click(e.target)||nextClick(e.target,'flask',ctx,zh,draw,el))return
    if(e.target.closest('[data-explore-flask]'))exploreFlask(zh,excluded)
    if(e.target.closest('[data-flask-reset]')){
      resetFlask();route.value=offer.route;firm.value=offer.firm;change()
    }
  }
  route.value=offer.route;firm.value=offer.firm
  return draw()
}
