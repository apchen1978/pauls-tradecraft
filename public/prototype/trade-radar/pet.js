import {clearNext,firstOf,nextHtml,nextClick} from './next-answer.js?v=2'
import {petRoutes} from './pet-routes.js'
import {resolveHandoffScenario} from './moq-rules.js?v=3'
import {renderRehearsal,rehearsalClick} from './buyer-rehearsal.js?v=6'

export function comparePet(moq,mixed){
  if(!Number.isInteger(moq)||moq<1||moq>1000000) return null
  return petRoutes.map(r=>({...r,gaps:[
    ...(moq>r.qty?['moq']:[]),
    ...(r.mixed&&!mixed?['mix']:[]),
  ]})).sort((a,b)=>Number(!!a.gaps.length)-Number(!!b.gaps.length)||Number(b.type==='retailer')-Number(a.type==='retailer')||a.qty-b.qty)
}

const defaults={moq:100,mixed:true}
const storageKey='traderadar.pet.trial.v1'

function readSavedOffer(){
  try{
    if(typeof sessionStorage==='undefined') return null
    const raw=JSON.parse(sessionStorage.getItem(storageKey))
    if(!raw||typeof raw!=='object'||Array.isArray(raw)) return null
    if(typeof raw.mixed!=='boolean') return null
    if(raw.moq!==null&&(!Number.isInteger(raw.moq)||raw.moq<1||raw.moq>1000000)) return null
    return {moq:raw.moq===null?NaN:raw.moq,mixed:raw.mixed}
  }catch{
    return null
  }
}

function writeSavedOffer(state){
  try{
    if(typeof sessionStorage==='undefined') return
    if(state.moq===defaults.moq&&state.mixed===defaults.mixed){
      sessionStorage.removeItem(storageKey)
      return
    }
    const validMoq=Number.isInteger(state.moq)&&state.moq>=1&&state.moq<=1000000?state.moq:null
    sessionStorage.setItem(storageKey,JSON.stringify({moq:validMoq,mixed:Boolean(state.mixed)}))
  }catch{
    // Storage can be disabled; the simulator still works in memory.
  }
}

function clearSavedOffer(){
  try{
    if(typeof sessionStorage!=='undefined') sessionStorage.removeItem(storageKey)
  }catch{}
}

const offer=readSavedOffer()??{...defaults}

export function resetPet(){
  Object.assign(offer,defaults)
  clearNext('pet')
  clearSavedOffer()
}

export function petDesk(el,zh,onCompare,excluded=[],handoffKey=null){
  const t=(en,cn)=>zh?cn:en
  const label=pair=>t(...pair)
  const scenario=resolveHandoffScenario(handoffKey)
  const langCode=zh?'zh':'en'
  const conflictHref=`/ai-lab/agent-enterprise/?lang=${langCode}&from=jp${scenario?'&handoff='+scenario.id:''}`
  const rulesHref=`/ai-lab/?lang=${langCode}#company-context-kit`
  let justReset=false
  const refBanner=scenario?`<aside class="pet-handoff-note" role="note" aria-label="${t('AI Lab handoff reference','AI Lab 交接對照')}">
    <div class="pet-handoff-head">
      <small>${t('AI Lab handoff reference · Read-only · Your settings below are unchanged','AI Lab 交接對照 · 僅供參考 · 未覆寫下方試算設定')}</small>
      <button type="button" class="pet-handoff-dismiss" aria-label="${t('Dismiss reference note','關閉對照提示')}">×</button>
    </div>
    <p><strong>${scenario.id==='bowl-color150'
      ? t('Supplier reply: 150 units minimum per colour (3 colours need 450; original enquiry stays 300).','供應商書面回覆：每色最低 150 件（三色至少 450 件；原詢單維持 300 件不自動改單）。')
      : t('Supplier reply: 300 total mixed colours allowed (quantity met only; price, capacity and lead time still pending).','供應商書面回覆：混色合計 300 件可接（僅數量達標；價格、產能與交期仍待核）。')}</strong></p>
    <p class="pet-handoff-limit">${t('Note: The simulator below checks total MOQ, mixed-colour eligibility and assumed buyer limits only. Meeting total volume does not satisfy a per-colour minimum — verify each colour separately.','注意：下方試算僅比較總起訂量、可否混色與假設買方上限，不能替代每色最低量；總量符合不等於每色符合，需另行逐色驗算。')}</p>
    <div class="pet-handoff-links">
      <a href="${conflictHref}">${t('Return to the bowl conflict handoff →','回到水碗起訂量衝突交接單 →')}</a>
      <a href="${rulesHref}" target="_blank" rel="noopener">${t('AI Lab · Chapter 25 & team rules ↗','AI Lab · 第 25 章與團隊規則 ↗')}</a>
    </div>
  </aside>`:''
  el.innerHTML=`<div class="supply">
    ${refBanner}
    <small>${t('Synthetic data · Japan · No live buyer search','全合成資料 · 日本 · 未連接即時買家搜尋')}</small>
    <div class="heading"><h2>${t('Where could this collapsible pet bowl sell first?','這個寵物摺疊水碗，第一單賣去哪裡？')}</h2></div>
    <p>${t('Change the factory minimum or colour policy to see which of nine sample accounts to check first.','從選物店到進口商，調整起訂量與混色條件，看看九家示範企業該先查誰。')}</p>
    <img class="bowl-art" src="bowl-1200.webp?v=4" srcset="bowl-800.webp?v=4 800w, bowl-1200.webp?v=4 1200w" sizes="(max-width:800px) 100vw, 530px" width="1200" height="676" alt="${t('Sky-blue bowl with an embossed Shiba Inu face, open with water and folded flat on a bag','天藍色摺疊水碗帶有柴犬浮雕，左側盛水，右側摺平掛包')}">
    <div class="desk-controls"><div class="presets"><button type="button" data-pet-moq="100">${t('Small trial · 100 units','小量試賣 · 100 件')}</button><button type="button" data-pet-moq="300">${t('Larger lot · 300 units','量產起訂 · 300 件')}</button><button type="button" class="pet-reset" data-pet-reset="1">${t('Reset trial','重設試算')}</button></div>
    <div class="inputs">
      <label>${t('MOQ · units','起訂量 · 件')}<input id="petMoq" type="number" min="1" max="1000000" step="1" inputmode="numeric" required value="${Number.isFinite(offer.moq)?offer.moq:''}"></label>
      <label class="check"><input id="petMixed" type="checkbox" ${offer.mixed?'checked':''}>${t('Can mix colours in one order','同一張訂單可混色')}</label>
    </div>
    <p class="pet-trial-status" id="petTrialStatus" role="status" aria-live="polite"></p></div>
    <section class="buyer-rehearsal" id="petRehearsal" aria-labelledby="petRehearsalTitle"></section>
    <p class="rh-live" id="petRehearsalLive" aria-live="polite"></p>
    <div id="petOutcome" aria-live="polite"></div>
  </div>`
  const controls=el.querySelector('.desk-controls')
  let ctx={}
  const moq=el.querySelector('#petMoq'), mixed=el.querySelector('#petMixed'), outcome=el.querySelector('#petOutcome'), trialStatus=el.querySelector('#petTrialStatus')
  function draw(){
    const rows=comparePet(offer.moq,offer.mixed)?.filter(r=>!excluded.includes(r.buyer))??null
    const best=firstOf('pet',rows,r=>r.company)
    ctx={company:best?.company??'',mixed:offer.mixed,moq:offer.moq}
    const isCustom=offer.moq!==defaults.moq||offer.mixed!==defaults.mixed
    for(const b of controls.querySelectorAll('[data-pet-moq]'))b.setAttribute('aria-pressed',Number(b.dataset.petMoq)===offer.moq&&offer.mixed)
    const resetBtn=controls.querySelector('[data-pet-reset]')
    if(resetBtn) resetBtn.disabled=!isCustom
    if(trialStatus){
      trialStatus.textContent=justReset
        ? t('Trial terms reset to default (100 units · mixed colours).','已重設為預設試算條件（100 件 · 可混色）。')
        : isCustom
          ? t('Your trial terms are saved in this browser tab only. Use Reset trial anytime.','試算條件僅暫存於目前分頁，隨時可按「重設試算」還原。')
          : ''
      trialStatus.hidden=!trialStatus.textContent
    }
    if(!rows) outcome.textContent=t('Enter a whole number from 1 to 1,000,000.','請輸入 1 到 1,000,000 的整數。')
    else {
      const gap={moq:t('MOQ exceeds this route','起訂量超出此通路'),mix:t('Mixed colours required','需可混色')}
      const fits=rows.filter(r=>!r.gaps.length).length
      const summary=rows.length?t(`${fits} of ${rows.length} meet the trial terms`,`${rows.length} 家中有 ${fits} 家符合試算`):t('All leads excluded','全部已排除')
      outcome.innerHTML=`<div class="winner" data-pick="${best?.id??'none'}">
        <small>${t('FIRST CHECK','優先查證')}　/　${summary}</small>
        <h2>${best?label(best.title)+' · '+best.company:t('No eligible route','暫無符合通路')}</h2>
        <p>${best?label(best.use):rows.length?t('Review the minimum or mixed-colour terms before quoting.','先檢查起訂量與混色條件，暫不報價。'):t('Restore a lead from Excluded.','請從排除名單還原企業。')}</p>
      </div>${nextHtml('pet',ctx,zh)}
      <a class="walk-door" href="walk/?buyer=jp&lang=${zh?'zh':'en'}"><b>${t('Is this client worth going after?','這位客戶，值得積極聯絡嗎？')}</b> ${t('Eight steps with Haruka Sato, who never says no','走八步，聽懂佐藤小姐的客氣話')} →</a>
      ${rows.length?`<details class="pet-review"><summary>${t('Compare trial limits and evidence','對照各家試單上限與證據')}</summary>
        <p>${t('Check eligible retailers first, then other channels. Start with the smallest feasible lot limit in each group.','先看符合條件的零售通路，再看其他通路。同組先查單批上限較小、適合試單的對象。')}</p>
        <ul>${rows.map(r=>`<li><b>${r.company}</b><span>${label(r.title)} · ${t('Assumed limit','假設上限')} ${r.qty}</span>
          <em>${r.gaps.map(k=>gap[k]).join(' · ')||t('Fits scenario','符合試算條件')}</em><p>${label(r.observation)}</p></li>`).join('')}</ul>
      </details>`:''}
      <p class="fine">${t('Synthetic companies and lot limits. Verify buying authority and intent separately.','公司名稱及訂量皆為合成示範，採購權與意願仍須查證。')}</p>
      ${best?`<div class="pet-team"><div><b>${t('What the evidence says','AI 整理線索')}</b><p>${label(best.observation)}</p></div>
        <div><b>${t('Manager review','主管覆核')}</b><p>${t('Confirm who issues the order before committing samples or replenishment.','先查誰能下單，再決定是否寄樣或承諾補貨。')}</p></div>
        <div class="pet-actions"><button type="button" class="pet-prepare" aria-expanded="false" aria-controls="petTask">${t('Prepare AI brief','產生 AI 查證任務')}</button>
        <a class="pet-conflict-link" href="${conflictHref}">${t('Bowl MOQ conflict handoff →','水碗起訂量衝突交接單 →')}</a>
        <a href="${rulesHref}" target="_blank" rel="noopener">${t('AI Lab · Chapter 25 & team rules','AI Lab · 第 25 章與團隊規則')} ↗</a></div></div>
        <div id="petTask" hidden><textarea readonly rows="5" aria-label="${t('AI research brief','AI 查證任務')}"></textarea>
        <button type="button">${t('Copy task','複製任務')}</button> <span role="status"></span></div>`:`<div class="pet-team pet-team-empty">
        <div><b>${t('Cross-case handoff','跨案例交接對照')}</b><p>${t('Review how conflicting MOQ documents are verified before making any commitment.','檢視面對兩份衝突起訂量文件時，AI 查證與主管核准如何分工。')}</p></div>
        <div class="pet-actions"><a class="pet-conflict-link" href="${conflictHref}">${t('Bowl MOQ conflict handoff →','水碗起訂量衝突交接單 →')}</a>
        <a href="${rulesHref}" target="_blank" rel="noopener">${t('AI Lab · Chapter 25 & team rules','AI Lab · 第 25 章與團隊規則')} ↗</a></div></div>` }`
      if(best){
        const open=outcome.querySelector('.pet-prepare'), task=outcome.querySelector('#petTask')
        const box=task.querySelector('textarea'), status=task.querySelector('span')
        box.value=[
          t('Synthetic exercise only. Do not look up or contact this company.','合成案例演練，請勿搜尋或聯絡這家示範企業。'),
          t('Japan · Collapsible pet bowls','日本 · 寵物摺疊水碗')+' / '+best.company+' / '+label(best.title),
          t('Factory MOQ','工廠起訂量')+' '+offer.moq+' · '+(offer.mixed?t('Mixed colours allowed','可混色'):t('One colour only','僅單色')),
          t('Assumed buyer limit (unconfirmed)','買方單批上限假設（未核實）')+' '+best.qty,
          label(best.observation),label(best.next),
          t('Separate the clue from assumptions. Give one reason to reconsider the lead, then identify who can buy, approve a listing and authorise a sample. Leave unknowns open. No offers or shipment commitments.','分開列出線索與假設，提出一項可能推翻推薦的反證。釐清採購、上架和寄樣各由誰核准。未知保留待核，不報價、不承諾出貨。')
        ].join('\n')
        open.onclick=()=>{
          task.hidden=!task.hidden
          open.setAttribute('aria-expanded',String(!task.hidden))
          if(!task.hidden)box.focus()
        }
        task.querySelector('button').onclick=async()=>{
          try{await navigator.clipboard.writeText(box.value);status.textContent=t('Copied. Nothing sent.','已複製，未送出。')}
          catch{box.focus();box.select();status.textContent=t('Copy the selection manually.','請手動複製已選取的內容。')}
        }
      }
    }
    renderRehearsal(el.querySelector('#petRehearsal'),{zh,moq:offer.moq,mixed:offer.mixed,excluded,best,conflictHref})
    return rows
  }
  el.oninput=()=>{
    justReset=false
    offer.moq=moq.valueAsNumber
    offer.mixed=mixed.checked
    writeSavedOffer(offer)
    onCompare(draw())
  }
  el.onclick=e=>{
    if(nextClick(e.target,'pet',ctx,zh,draw,el)) return
    // Rehearsal buttons only change the simulated buyer, never the trial terms or the ranking.
    if(rehearsalClick(e.target)) return
    if(e.target.closest('.pet-handoff-dismiss')){
      el.querySelector('.pet-handoff-note')?.remove()
      return
    }
    if(e.target.closest('[data-pet-reset]')){
      resetPet()
      justReset=true
      moq.value=defaults.moq
      mixed.checked=defaults.mixed
      onCompare(draw())
      return
    }
    const button=e.target.closest('[data-pet-moq]')
    if(!button) return
    justReset=false
    offer.moq=Number(button.dataset.petMoq)
    offer.mixed=true
    moq.value=offer.moq
    mixed.checked=true
    writeSavedOffer(offer)
    onCompare(draw())
  }
  return draw()
}
