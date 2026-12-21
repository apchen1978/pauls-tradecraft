import {petRoutes} from './pet-routes.js'

export function comparePet(moq,mixed){
  if(!Number.isInteger(moq)||moq<1||moq>1000000) return null
  return petRoutes.map(r=>({...r,gaps:[
    ...(moq>r.qty?['moq']:[]),
    ...(r.mixed&&!mixed?['mix']:[]),
  ]})).sort((a,b)=>Number(!!a.gaps.length)-Number(!!b.gaps.length)||Number(b.type==='retailer')-Number(a.type==='retailer')||a.qty-b.qty)
}
const defaults={moq:100,mixed:true}
const offer={...defaults}
export function resetPet(){Object.assign(offer,defaults)}
export function petDesk(el,zh,onCompare,excluded=[]){
  const t=(en,cn)=>zh?cn:en
  const label=pair=>t(...pair)
  el.innerHTML=`<div class="supply">
    <small>${t('Synthetic data · Japan · No live buyer search','全合成資料 · 日本 · 未連接即時買家搜尋')}</small>
    <div class="heading"><h2>${t('Where could this collapsible pet bowl sell first?','這個寵物摺疊水碗，第一單賣去哪裡？')}</h2></div>
    <p>${t('Change the factory minimum or colour policy to see which of nine sample accounts to check first.','從選物店到進口商，調整起訂量與混色條件，看看九家示範企業該先查誰。')}</p>
    <img class="bowl-art" src="bowl-1200.webp?v=3" srcset="bowl-800.webp?v=3 800w, bowl-1200.webp?v=3 1200w" sizes="(max-width:800px) 100vw, 530px" width="1200" height="676" alt="${t('Persimmon bowl with a navy rim, open with water and folded flat on a bag','柿橙色摺疊水碗與深藍碗緣，左側盛水，右側摺平掛包')}">
    <div class="presets"><button type="button" data-pet-moq="100">${t('Small trial · 100 units','小量試賣 · 100 件')}</button><button type="button" data-pet-moq="300">${t('Larger lot · 300 units','量產起訂 · 300 件')}</button></div>
    <div class="inputs">
      <label>${t('Factory MOQ · units','工廠最低訂量 · 件')}<input id="petMoq" type="number" min="1" max="1000000" step="1" inputmode="numeric" required value="${Number.isFinite(offer.moq)?offer.moq:''}"></label>
      <label class="check"><input id="petMixed" type="checkbox" ${offer.mixed?'checked':''}>${t('Can mix colours in one order','同一張訂單可混色')}</label>
    </div>
    <div id="petOutcome" aria-live="polite"></div>
  </div>`
  const moq=el.querySelector('#petMoq'), mixed=el.querySelector('#petMixed'), outcome=el.querySelector('#petOutcome')
  function draw(){
    const rows=comparePet(offer.moq,offer.mixed)?.filter(r=>!excluded.includes(r.buyer))??null
    const best=rows?.find(r=>!r.gaps.length)
    for(const b of el.querySelectorAll('[data-pet-moq]'))b.setAttribute('aria-pressed',Number(b.dataset.petMoq)===offer.moq&&offer.mixed)
    if(!rows) outcome.textContent=t('Enter a whole number from 1 to 1,000,000.','請輸入 1 到 1,000,000 的整數。')
    else {
      const gap={moq:t('MOQ exceeds this route','起訂量超出此通路'),mix:t('Mixed colours required','需可混色')}
      const fits=rows.filter(r=>!r.gaps.length).length
      const summary=rows.length?t(`${fits} of ${rows.length} meet the trial terms`,`${rows.length} 家中有 ${fits} 家符合試算`):t('All leads excluded','全部已排除')
      outcome.innerHTML=`<div class="winner" data-pick="${best?.id??'none'}">
        <small>${t('FIRST CHECK','優先查證')}　/　${summary}</small>
        <h2>${best?label(best.title)+' · '+best.company:t('No eligible route','暫無符合通路')}</h2>
        <p>${best?label(best.use):rows.length?t('Review the minimum or mixed-colour terms before quoting.','先檢查最低訂量與混色條件，暫不報價。'):t('Restore a lead from Excluded.','請從排除名單還原企業。')}</p>
        ${best?`<p><b>${t('Ask next: ','下一步先問：')}</b>${label(best.next)}</p>`:''}
      </div>
      ${rows.length?`<details class="pet-review"><summary>${t('Compare trial limits and evidence','對照各家試單上限與證據')}</summary>
        <p>${t('Check eligible retailers first, then other channels. Start with the smallest feasible lot limit in each group.','先看符合條件的零售通路，再看其他通路。同組先查單批上限較小、適合試單的對象。')}</p>
        <ul>${rows.map(r=>`<li><b>${r.company}</b><span>${label(r.title)} · ${t('Assumed limit','假設上限')} ${r.qty}</span>
          <em>${r.gaps.map(k=>gap[k]).join(' · ')||t('Fits scenario','符合試算條件')}</em><p>${label(r.observation)}</p></li>`).join('')}</ul>
      </details>`:''}
      <p class="fine">${t('Synthetic companies and lot limits. Verify buying authority and intent separately.','公司名稱及訂量皆為合成示範，採購權與意願仍須查證。')}</p>
      ${best?`<div class="pet-team"><div><b>${t('What the evidence says','AI 整理線索')}</b><p>${label(best.observation)}</p></div>
        <div><b>${t('Manager review','主管覆核')}</b><p>${t('Confirm who issues the order before committing samples or replenishment.','先查誰能下單，再決定是否寄樣或承諾補貨。')}</p></div>
        <div class="pet-actions"><button type="button" class="pet-prepare" aria-expanded="false" aria-controls="petTask">${t('Prepare AI brief','產生 AI 查證任務')}</button>
        <a href="/ai-lab/?lang=${zh?'zh':'en'}#company-context-kit" target="_blank" rel="noopener">${t('AI Lab · Set your team rules','AI Lab · 設定團隊規則')} ↗</a></div></div>
        <div id="petTask" hidden><textarea readonly rows="5" aria-label="${t('AI research brief','AI 查證任務')}"></textarea>
        <button type="button">${t('Copy task','複製任務')}</button> <span role="status"></span></div>`:'' }`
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
    return rows
  }
  el.oninput=()=>{
    offer.moq=moq.valueAsNumber
    offer.mixed=mixed.checked
    onCompare(draw())
  }
  el.onclick=e=>{
    const button=e.target.closest('[data-pet-moq]')
    if(!button) return
    offer.moq=Number(button.dataset.petMoq)
    offer.mixed=true
    moq.value=offer.moq
    mixed.checked=true
    onCompare(draw())
  }
  return draw()
}
