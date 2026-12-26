// US luggage desk: what happens when a wheel breaks? The answer changes who to check first.
import {clearNext,firstOf,nextHtml,nextClick} from './next-answer.js?v=2'
import {compareLuggage,SPARES} from './luggage-routes.js?v=1'
import {luggageBuyer} from './luggage-buyer.js?v=3'

export const luggageDefaults=Object.freeze({size:true,test:true,spares:'with'})
const presets={
  ready:luggageDefaults,
  large:{size:false,test:true,spares:'with'},
  bare:{size:true,test:true,spares:'none'},
  untested:{size:true,test:false,spares:'with'}
}
const offer={...luggageDefaults}

export function resetLuggage(spares){
  Object.assign(offer,luggageDefaults)
  if(SPARES.includes(spares))offer.spares=spares
  clearNext('luggage');luggageBuyer.clear()
}
export const clearLuggageBuyer=luggageBuyer.clear

// One line for research prompts.
export function luggageAssumption(t){
  if(!compareLuggage(offer)) return ''
  return [
    offer.size?t('within 22 × 14 × 9 in','22 × 14 × 9 吋以內'):t('over 22 × 14 × 9 in','超過 22 × 14 × 9 吋'),
    offer.test?t('wheel and handle test report ready','已備輪子和拉桿測試報告'):t('no wheel and handle test report','未備輪子和拉桿測試報告'),
    {with:t('spare parts shipped with the goods','備品隨貨附上'),request:t('spare parts on request','備品壞了再寄'),none:t('no spare parts','沒有備品')}[offer.spares]
  ].join(t(' | ','｜'))+t(' (scenario assumption, not buyer-confirmed)','（試算假設，未經買方確認）')
}

export function luggageDesk(el,zh,onCompare,excluded=[]){
  const t=(en,cn)=>zh?cn:en
  const label=pair=>t(...pair)
  el.innerHTML=`<div class="supply">
    <small>${t('Synthetic data · United States · No live buyer search','全合成資料 · 美國 · 未連接即時買家搜尋')}</small>
    <div class="heading"><h2>${t('When a wheel breaks, who takes care of it?','輪子壞了，誰來負責？')}</h2></div>
    <p>${t('A suitcase is really tested after it is sold. Choose what you can back up and see who to check first.','行李箱賣出去以後，才開始考驗。選你真正做得到的，看看先查誰。')}</p>
    <img class="luggage-art" src="carryon-1200.webp?v=3" srcset="carryon-800.webp?v=3 800w, carryon-1200.webp?v=3 1200w" sizes="(max-width:800px) 100vw, 530px" width="1200" height="800" alt="${t('Red ribbed carry-on with twin wheels, a plane luggage tag and a three-dial lock','紅色直紋雙輪登機箱，提把掛著飛機圖案吊牌，側面有三碼鎖')}">
    <div class="desk-controls"><div class="presets">
      <button type="button" data-luggage-preset="ready">${t('Tested, spares included','有測試，附備品')}</button>
      <button type="button" data-luggage-preset="large">${t('Larger case','大尺寸箱子')}</button>
      <button type="button" data-luggage-preset="bare">${t('No spare parts','沒有備品')}</button>
      <button type="button" data-luggage-preset="untested">${t('No test report','沒有測試報告')}</button>
    </div>
    <div class="inputs">
      <label class="wide">${t('If a wheel or handle breaks','輪子或拉桿壞了')}<select id="luggageSpares">
        <option value="with">${t('Spare parts ship with the goods','備品隨貨附上')}</option>
        <option value="request">${t('Parts are sent on request','壞了再寄零件')}</option>
        <option value="none">${t('No spare parts','沒有備品')}</option>
      </select></label>
      <label class="check"><input id="luggageSize" type="checkbox">${t('Within 22 × 14 × 9 in, wheels and handle included','含輪子和把手，在 22 × 14 × 9 吋以內')}</label>
      <label class="check"><input id="luggageTest" type="checkbox">${t('Wheel and handle test report ready','已備輪子和拉桿測試報告')}</label>
    </div></div>
    <section class="buyer-rehearsal" id="luggageRehearsal" aria-labelledby="luggageRehearsalTitle"></section>
    <p class="rh-live" id="luggageRehearsalLive" aria-live="polite"></p>
    <div id="luggageOutcome" aria-live="polite"></div>
  </div>`
  let ctx={}
  const controls=el.querySelector('.desk-controls')
  const $=s=>el.querySelector(s)
  const size=$('#luggageSize'), test=$('#luggageTest'), spares=$('#luggageSpares'), outcome=$('#luggageOutcome')
  function fill(){
    size.checked=offer.size
    test.checked=offer.test
    spares.value=offer.spares
  }
  function draw(){
    for(const b of controls.querySelectorAll('[data-luggage-preset]')){
      b.setAttribute('aria-pressed',String(Object.entries(presets[b.dataset.luggagePreset]).every(([k,v])=>offer[k]===v)))
    }
    const all=compareLuggage(offer)
    const rows=all.filter(r=>!excluded.includes(r.buyer))
    const best=firstOf('luggage',rows,r=>r.company)
    ctx={company:best?.company??''}
    const gap={size:t('Over the carry-on limit','超出登機尺寸'),test:t('Wheel and handle test required','缺少輪子和拉桿測試'),
      spares:offer.spares==='none'?t('Spare parts required','需要備品'):t('Spare parts must ship with the goods','備品需隨貨附上')}
    const status=r=>r.gaps.map(k=>gap[k]).join(' · ')||(r.signoff?t('Fits so far · Test sign-off to confirm','目前符合 · 測試由誰簽核待確認'):t('Fits scenario','符合試算條件'))
    const fits=rows.filter(r=>!r.gaps.length).length
    outcome.innerHTML=`<div class="winner" data-pick="${best?.id??'none'}">
      <small>${t('FIRST CHECK','優先查證')}　/　${t(`${fits} of ${rows.length} routes fit the terms`,`${rows.length} 條通路中有 ${fits} 條符合試算`)}</small>
      <h2>${best?label(best.title)+' · '+best.company:t('No route fits yet','暫無符合通路')}</h2>
      <p>${best?label(best.use):t('Review the size, the test report or the spare parts before quoting.','先檢查尺寸、測試報告或備品，暫不報價。')}</p>
    </div>${nextHtml('luggage',ctx,zh)}
      <a class="walk-door" href="walk/?buyer=us&lang=${zh?'zh':'en'}"><b>${t('Is this client worth going after?','這位客戶，值得積極聯絡嗎？')}</b> ${t('Eight steps with Ray, who only asks what happens when it breaks','走八步，看 Ray 為什麼一直問輪子壞了怎麼辦')} →</a>
    <details class="luggage-review"><summary>${t(`Compare all ${rows.length} routes`,`對照 ${rows.length} 條通路`)}</summary>
      <ul>${rows.map(r=>`<li><b>${r.company}</b><span>${label(r.title)}</span><em>${status(r)}</em></li>`).join('')}</ul>
    </details>
    <p class="fine">${t('Companies and their requirements are synthetic. American, Delta and United publish a 22 × 14 × 9 in carry-on limit; other airlines may differ.','公司名稱與各項要求皆為合成示範。American、Delta、United 公布的登機箱上限為 22 × 14 × 9 吋，其他航空公司可能不同。')}</p>`
    luggageBuyer.render($('#luggageRehearsal'),{zh,offer:{...offer},excluded,best})
    return all
  }
  el.oninput=e=>{
    if(!e.target.matches('#luggageSize,#luggageTest,#luggageSpares')) return
    Object.assign(offer,{size:size.checked,test:test.checked,spares:spares.value})
    onCompare(draw())
  }
  el.onclick=e=>{
    if(luggageBuyer.click(e.target)||nextClick(e.target,'luggage',ctx,zh,draw,el)) return
    const next=presets[e.target.closest('[data-luggage-preset]')?.dataset.luggagePreset]
    if(!next) return
    Object.assign(offer,next)
    fill()
    onCompare(draw())
  }
  fill()
  return draw()
}
