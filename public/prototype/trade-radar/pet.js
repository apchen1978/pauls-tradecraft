// Synthetic case: quantities are scenario assumptions, not real buyer terms.
const routes=[
  {id:'pet-boutique',buyer:'pet0',company:'Pebble Paw Select',title:['Pet boutique','寵物選物店'],qty:120,
    use:['Test which colours sell before stocking up.','先小量試賣，看看哪個顏色賣得動。'],
    next:['Can you trial a mixed-colour order, and how many units can you take per colour?','首批能不能混色試賣？每色最多能收幾件？']},
  {id:'pet-chain',buyer:'pet1',company:'Daypack Tails Retail',title:['Pet supply chain','寵物用品連鎖'],qty:600,
    use:['Plan a launch across several stores with room for replenishment.','先評估幾家門市同時上架，以及後續怎麼補貨。'],
    next:['Who approves shelf placement, and what barcode, packaging and replenishment schedule would the chain need?','誰能核准上架？需要什麼條碼、包裝與補貨週期？']},
]
export function comparePet(moq,mixed){
  if(!Number.isInteger(moq)||moq<1||moq>1000000) return null
  return routes.map((r,i)=>({...r,gaps:[
    ...(moq>r.qty?['moq']:[]),
    ...(!i&&!mixed?['mix']:[]),
  ]})).sort((a,b)=>Number(!!a.gaps.length)-Number(!!b.gaps.length)||a.qty-b.qty)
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
    <p>${t('A light bowl clips onto a bag for walks and folds flat afterward. Can shops test a few colours, or is the lot large enough for a chain?','出門散步，輕巧水碗掛在包上，用完就能收平。首批是讓小店試幾個顏色，還是適合多家門市一起上架？')}</p>
    <img class="bowl-art" src="bowl-1200.webp" srcset="bowl-800.webp 800w, bowl-1200.webp 1200w" sizes="(max-width:800px) 100vw, 530px" width="1200" height="676" alt="${t('Water in the open bowl and the same bowl folded flat and clipped to a bag','裝水的摺疊碗與收平後掛在包上的同款水碗')}">
    <div class="presets"><button type="button" data-pet-moq="100">${t('Small trial · 100 units','小量試賣 · 100 件')}</button><button type="button" data-pet-moq="300">${t('Larger lot · 300 units','量產起訂 · 300 件')}</button></div>
    <div class="inputs">
      <label>${t('Factory MOQ · units','工廠最低訂量 · 件')}<input id="petMoq" type="number" min="1" max="1000000" step="1" inputmode="numeric" required value="${Number.isFinite(offer.moq)?offer.moq:''}"></label>
      <label class="check"><input id="petMixed" type="checkbox" ${offer.mixed?'checked':''}>${t('Can mix colours in one order','同一張訂單可混色')}</label>
    </div>
    <div id="petOutcome" aria-live="polite"></div>
  </div>`
  const moq=el.querySelector('#petMoq'), mixed=el.querySelector('#petMixed'), outcome=el.querySelector('#petOutcome')
  function draw(){
    const rows=comparePet(offer.moq,offer.mixed)
    const best=rows?.find(r=>!r.gaps.length)
    if(!rows) outcome.textContent=t('Enter a whole number from 1 to 1,000,000.','請輸入 1 到 1,000,000 的整數。')
    else {
      const skip=best&&excluded.includes(best.buyer)
      const gap={moq:t('MOQ exceeds this route','起訂量超出此通路'),mix:t('Mixed colours required','需可混色')}
      outcome.innerHTML=`<div class="winner" data-pick="${best?.id??'none'}"><small>${t('SCENARIO · FIRST CHECK','試算結果 · 優先查證')}</small><h2>${best?label(best.title):t('Neither route fits','兩條通路皆未符合')}</h2>
      ${best?`<p><strong>${best.company}</strong> · ${label(best.use)}</p><p><b>${t('Ask next: ','下一步先問：')}</b>${label(best.next)}</p>`:''}
      ${skip?`<p>${t('You excluded this buyer. Restore it from Excluded to show it again.','你已排除此買家；如需重新顯示，可從排除名單還原。')}</p>`:''}</div>
      <ul>${rows.map(r=>`<li><b>${label(r.title)}</b> · ${t('Assumed lot limit','假設單批上限')} ${r.qty} · ${r.gaps.map(k=>gap[k]).join(' · ')||t('Fits scenario','符合試算條件')}</li>`).join('')}</ul>
      <p class="fine">${t('All names and order terms are fictional. A channel fit does not establish buying interest or approval.','公司名稱及訂量皆為合成示範；通路符合試算，不代表有採購意願或已核准。')}</p>`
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
