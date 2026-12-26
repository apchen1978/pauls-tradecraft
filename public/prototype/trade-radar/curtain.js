// Germany curtain desk: sell fabric or finished curtains? The answer changes who to check first.
import {clearNext,firstOf,nextHtml,nextClick} from './next-answer.js?v=2'
import {compareCurtain} from './curtain-routes.js?v=1'
import {curtainBuyer} from './curtain-buyer.js?v=3'

export const curtainDefaults=Object.freeze({supply:'both',metres:300,pieces:80,wash:true})
const presets={
  both:curtainDefaults,
  dyed:{supply:'fabric',metres:800,wash:true},
  finished:{supply:'finished',pieces:200,wash:true},
  untested:{supply:'finished',pieces:200,wash:false}
}
const offer={...curtainDefaults}

export function resetCurtain(supply,pieces,wash){
  Object.assign(offer,curtainDefaults)
  if(['fabric','finished'].includes(supply)&&['80','200','300'].includes(pieces)&&['0','1'].includes(wash)){
    Object.assign(offer,{supply,pieces:Number(pieces),wash:wash==='1'})
  }
  clearNext('curtain')
}
export const clearCurtainBuyer=curtainBuyer.clear

// One line for research prompts, or '' while a needed quantity is missing.
export function curtainAssumption(t){
  if(!compareCurtain(offer)) return ''
  const parts=[
    offer.supply!=='finished'&&t(`fabric MOQ ${offer.metres} linear metres/colour`,`布料每色起訂 ${offer.metres} 直米`),
    offer.supply!=='fabric'&&t(`finished curtain MOQ ${offer.pieces} pieces/colour`,`成品簾每色起訂 ${offer.pieces} 片`),
    offer.wash?t('wash test report ready','已備洗滌測試報告'):t('no wash test report','未備洗滌測試報告')
  ].filter(Boolean)
  return parts.join(t(' | ','｜'))+t(' (scenario assumption, not buyer-confirmed)','（試算假設，未經買方確認）')
}

export function curtainDesk(el,zh,onCompare,excluded=[]){
  const t=(en,cn)=>zh?cn:en
  const label=pair=>t(...pair)
  const number=n=>Number.isFinite(n)?n:''
  el.innerHTML=`<div class="supply">
    <small>${t('Synthetic data · Germany · No live buyer search','全合成資料 · 德國 · 未連接即時買家搜尋')}</small>
    <div class="heading"><h2>${t('Sell the fabric, or the finished curtain?','賣布料，還是賣做好的窗簾？')}</h2></div>
    <p>${t('The same factory meets different buyers. Choose what you can supply and see who to check first.','同一家工廠，供貨形式不同，該先談的買家就不同。調整條件，看看先查誰。')}</p>
    <img class="curtain-art" src="curtain-1200.webp?v=4" srcset="curtain-800.webp?v=4 800w, curtain-1200.webp?v=4 1200w" sizes="(max-width:800px) 100vw, 530px" width="1200" height="800" alt="${t('Mist-blue curtains meet the parquet floor as morning light filters through ivory sheers in a Berlin apartment','柏林公寓的霧藍灰厚窗簾垂至木地板，晨光穿過旁邊的米白紗簾')}">
    <div class="desk-controls"><div class="presets">
      <button type="button" data-curtain-preset="both">${t('Fabric and finished','布料、成品都供')}</button>
      <button type="button" data-curtain-preset="dyed">${t('Fabric · 800 m dyed','布料 · 訂染 800 直米')}</button>
      <button type="button" data-curtain-preset="finished">${t('Finished · 200 pcs','成品 · 200 片')}</button>
      <button type="button" data-curtain-preset="untested">${t('Finished · no wash report','成品 · 沒有洗滌報告')}</button>
    </div>
    <div class="inputs">
      <label class="wide">${t('What can you supply?','你能供什麼？')}<select id="curtainSupply">
        <option value="both">${t('Fabric and finished curtains','布料和成品簾都可以')}</option>
        <option value="fabric">${t('Fabric only','只有布料')}</option>
        <option value="finished">${t('Finished curtains only','只有成品簾')}</option>
      </select></label>
      <label data-kind="fabric">${t('Fabric MOQ per colour · linear metres','布料每色起訂量 · 直米')}<input id="curtainMetres" type="number" min="1" max="1000000" step="1" inputmode="numeric" required></label>
      <label data-kind="finished">${t('Finished MOQ per colour · pieces','成品簾每色起訂量 · 片')}<input id="curtainPieces" type="number" min="1" max="1000000" step="1" inputmode="numeric" required></label>
      <label class="check"><input id="curtainWash" type="checkbox">${t('Wash test report ready (change in length and width)','已備洗滌測試報告（長寬變化）')}</label>
    </div></div>
    <section class="buyer-rehearsal" id="curtainRehearsal" aria-labelledby="curtainRehearsalTitle"></section>
    <p class="rh-live" id="curtainRehearsalLive" aria-live="polite"></p>
    <div id="curtainOutcome" aria-live="polite"></div>
  </div>`
  let ctx={}
  const controls=el.querySelector('.desk-controls')
  const $=s=>el.querySelector(s)
  const supply=$('#curtainSupply'), metres=$('#curtainMetres'), pieces=$('#curtainPieces'), wash=$('#curtainWash'), outcome=$('#curtainOutcome')
  function fill(){
    supply.value=offer.supply
    metres.value=number(offer.metres)
    pieces.value=number(offer.pieces)
    wash.checked=offer.wash
  }
  function draw(){
    for(const box of controls.querySelectorAll('[data-kind]')) box.hidden=offer.supply!=='both'&&offer.supply!==box.dataset.kind
    for(const b of controls.querySelectorAll('[data-curtain-preset]')){
      b.setAttribute('aria-pressed',String(Object.entries(presets[b.dataset.curtainPreset]).every(([k,v])=>offer[k]===v)))
    }
    const all=compareCurtain(offer)
    const rows=all?.filter(r=>!excluded.includes(r.buyer))??null
    const best=firstOf('curtain',rows,r=>r.company)
    ctx={company:best?.company??'',kind:best?.kind,metres:offer.metres,pieces:offer.pieces}
    if(!rows) outcome.textContent=t('Enter a whole number from 1 to 1,000,000.','請輸入 1 到 1,000,000 的整數。')
    else{
      const unit=r=>r.kind==='fabric'?t('linear metres/colour','直米／每色'):t('pieces/colour','片／每色')
      const gap={form:t('Buys a different form','收的供貨形式不同'),moq:t('MOQ exceeds this route','起訂量超出此通路'),wash:t('Wash test report required','缺少洗滌測試報告')}
      const status=r=>r.gaps.map(k=>gap[k]).join(' · ')||(r.flame?t('Fits so far · Flame test to confirm','目前符合 · 阻燃測試待核'):t('Fits scenario','符合試算條件'))
      const fits=rows.filter(r=>!r.gaps.length).length
      outcome.innerHTML=`<div class="winner" data-pick="${best?.id??'none'}">
        <small>${t('FIRST CHECK','優先查證')}　/　${t(`${fits} of ${rows.length} routes fit the terms`,`${rows.length} 條通路中有 ${fits} 條符合試算`)}</small>
        <h2>${best?label(best.title)+' · '+best.company:t('No route fits yet','暫無符合通路')}</h2>
        <p>${best?label(best.use):t('Review the quantity or the test report before quoting.','先檢查數量或測試報告，暫不報價。')}</p>
      </div>${nextHtml('curtain',ctx,zh)}
      <a class="walk-door" href="walk/?lang=${zh?'zh':'en'}"><b>${t('Is this client worth going after?','這位客戶，值得積極聯絡嗎？')}</b> ${t('Eight steps with Jens, and six corners that take shape','走八步，看 Jens 的六個角怎麼長出來')} →</a>
      <details class="curtain-review"><summary>${t(`Compare all ${rows.length} routes`,`對照 ${rows.length} 條通路`)}</summary>
        <ul>${rows.map(r=>`<li><b>${r.company}</b><span>${label(r.title)} · ${t('Assumed cap','假設上限')} ${r.cap.toLocaleString('en-US')} ${unit(r)}</span><em>${status(r)}</em></li>`).join('')}</ul>
      </details>
      <p class="fine">${t('Companies, caps and document needs are synthetic. Natural fibres usually shrink more than polyester, so agree on the limit with the buyer.','公司名稱、上限與文件要求皆為合成示範。天然纖維通常比聚酯縮得多，縮率上限要和買方確認。')}</p>`
    }
    curtainBuyer.render($('#curtainRehearsal'),{zh,offer:{...offer},excluded,best})
    return all
  }
  el.oninput=e=>{
    if(!e.target.matches('#curtainSupply,#curtainMetres,#curtainPieces,#curtainWash')) return
    Object.assign(offer,{supply:supply.value,metres:metres.valueAsNumber,pieces:pieces.valueAsNumber,wash:wash.checked})
    onCompare(draw())
  }
  el.onclick=e=>{
    if(curtainBuyer.click(e.target)||nextClick(e.target,'curtain',ctx,zh,draw,el)) return
    const next=presets[e.target.closest('[data-curtain-preset]')?.dataset.curtainPreset]
    if(!next) return
    Object.assign(offer,next)
    fill()
    onCompare(draw())
  }
  fill()
  return draw()
}
