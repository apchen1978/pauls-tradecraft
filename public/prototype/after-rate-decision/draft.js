import { samples, routes, costs, validLot, takeLot } from '../trade-station/lot.js?v=auto'
import { orderLimits, invalidOrder } from './model.js'

const fmt = n => n.toLocaleString('en-US',{maximumFractionDigits:6})
const fields = {
  fx:['基準匯率 · USD/TWD','Baseline · USD/TWD'],
  localCosts:['本地成本合計 · NT$','Total local costs · NT$'],
  debt:['融資金額 · NT$','Borrowing · NT$'],
  days:['融資天數','Financing days'],
  loan:['基準年利率 · %','Baseline annual rate · %'],
  target:['最低目標貢獻 · NT$','Minimum contribution · NT$']
}

export async function reviewLot(language,apply,skip){
  const hash=location.hash
  if(!hash.startsWith('#lot-')) return
  const host=document.createElement('section')
  host.id='lot-review'
  document.querySelector('.mast').after(host)
  document.body.classList.add('reviewing')
  history.replaceState(null,'',location.pathname+location.search)
  const lot=await takeLot(hash)
  let expiry
  function close(){
    clearTimeout(expiry)
    document.body.classList.remove('reviewing')
    host.remove()
  }
  function draw(){
    if(!host.isConnected) return
    const lang=language(), en=lang==='en', t=(zh,eng)=>en?eng:zh
    const link='../trade-station/?lang='+lang+(lot?'&case='+lot.id+'&stop=make':'')
    const back=`<a href="${link}">${t('← 返回雷達站（重開示範）','← Station · reopen sample')}</a>`
    const prev=host.querySelector('form')
    const saved=prev?new FormData(prev):null
    const priorManual=prev?.querySelector('[name=localCosts]')?.dataset.manual
    const cancel=`<button type="button" id="lot-cancel">${t('取消，回原示範','Cancel and open original demo')}</button>`
    if(!validLot(lot)){
      host.innerHTML=`<h2>${t('草稿已失效或不完整，未帶入訂單。','Expired or invalid draft. No order imported.')}</h2>${cancel} ${back}`
      host.querySelector('button').onclick=()=>{close();skip()}
      return
    }
    const source=samples.find(([id])=>id===lot.id)[en?2:1]+' · '+routes.get(lot.route)[+en]
    const input=k=>{
      const [min,max,step]=orderLimits[k]
      return `<label>${t(...fields[k])}<input required autocomplete="off" name="${k}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}"></label>`
    }
    host.innerHTML=`<div class="lot-summary">
      <small>${t('貿易雷達站　/　第 5 站　·　示範草稿','TRADERADAR STATION　/　05　·　SAMPLE DRAFT')}</small>
      <h1>${t('核對第一批訂單','Review the first lot')}</h1>
      <p>${source}</p>
      ${lot.id==='au-flask'?`<p>${t('這張單按黑蓋基準試算。未計額外備蓋或報廢損失，若要納入，請先與主管核對再手填成本。','Black-lid baseline only. Extra lids and write-offs are excluded. Confirm any adjustment with a manager before entering costs manually.')}</p>`:''}
      <div class="lot-money">
        <div>${t('營收','Sales')} · USD<strong>${fmt(lot.sales)}</strong>${fmt(lot.qty)} × USD ${fmt(lot.price)}</div>
        <div>${t('已列首批成本','Included first-lot costs')} · USD<strong>${fmt(lot.cost)}</strong>${t('已含一次性費用','Setup included')}</div>
      </div>
      <p>${t('零值可能是尚未估價，不等於免費。若有未列費用，請改用手動輸入，將費用補入台幣成本合計。','Zero may mean not yet estimated, not free. To include unlisted costs, enter the full local cost manually.')}</p>
      <details><summary>${t('查看首批成本明細 · USD','First-lot breakdown · USD')}</summary>
      ${lot.lines.map(([k,v])=>`<div>${t(...costs[k])}<b>${fmt(v)}</b></div>`).join('')}</details>
      <p>${t('這是試算快照，未確認前不計算議價底線。草稿限本分頁使用一次，10 分鐘內有效。','No negotiation limits until you confirm. This one-use sample expires after 10 minutes.')}</p>
      ${back}
    </div>
    <form autocomplete="off">
      <h2>${t('這筆訂單能讓多少？','How much room is there to negotiate?')}</h2>
      <p>${t('先填台幣成本，或勾選換算。市場匯率、進口稅與抵達天數均未帶入。','Enter local costs or opt into conversion. Market FX, duty and transit time stay at the station.')}</p>
      <div class="lot-inputs">${input('fx')}${input('localCosts')}</div>
      <label class="lot-check"><input type="checkbox" name="convert">${t('示範：把這些美元成本依基準匯率折算為固定台幣成本','Demo: convert these USD costs to fixed TWD costs at the baseline rate')}</label>
      <output id="lot-math" aria-live="polite"></output>
      <div class="lot-inputs">${['debt','days','loan','target'].map(input).join('')}</div>
      <p>${t('無融資可填 0。折算取整元，後續匯率只改變收入。額外關稅與讓價從零開始，扣除利息後的貢獻可能與雷達站不同。','Enter 0 for no borrowing. Converted costs stay fixed to the nearest NT dollar. Extra tariff and discount start at zero. Interest and rounding can change the result.')}</p>
      <div id="lot-note" role="status"></div>
      <button id="lot-apply" type="submit">${t('確認並試算 →','Confirm and calculate →')}</button>${cancel}
    </form>`
    const form=host.querySelector('form'), f=form.elements
    if(saved){
      for(const k of Object.keys(fields)) f[k].value=saved.get(k)??''
      f.convert.checked=saved.has('convert')
    }
    function update(){
      const fx=f.fx.valueAsNumber
      f.localCosts.readOnly=f.convert.checked
      if(f.convert.checked) f.localCosts.value=f.fx.validity.valid?Math.round(lot.cost*fx):''
      const cost=f.localCosts.valueAsNumber
      host.querySelector('output').textContent=f.convert.checked && Number.isFinite(cost)?
        `USD ${fmt(lot.cost)} × ${fx} ≈ NT$ ${fmt(cost)}`:''
      const order={usdSales:Math.round(lot.sales*100)/100}
      for(const k of Object.keys(fields)) order[k]=f[k].valueAsNumber
      const missing=invalidOrder(order)
      const bad=missing.find(k=>f[k].value!=='' || f[k].validity.badInput)
      const ok=!missing.length && cost>0 && (!order.debt||order.days>0)
      let message=''
      if(bad){
        const [min,max,step]=orderLimits[bad]
        message=t(...fields[bad])+' · '+min+'–'+fmt(max)+(step===1?t('（整數）',' (whole numbers)'):t('（最多兩位小數）',' (up to two decimals)'))
      }else if(cost===0) message=t('本地成本須大於零。','Local cost must be positive.')
      else if(order.debt>0 && order.days===0) message=t('有融資時請填至少 1 天。','Enter at least one day when borrowing.')
      else if(missing.length) message=t('還需填寫','Still needed')+' · '+missing.map(k=>t(...fields[k]).split(' · ')[0]).join(en?', ':'、')
      host.querySelector('#lot-note').textContent=message
      host.querySelector('#lot-apply').disabled=!ok
      return ok?order:null
    }
    let manual=priorManual??(f.convert.checked?'':f.localCosts.value)
    f.localCosts.dataset.manual=manual
    f.convert.onchange=()=>{if(!f.convert.checked) f.localCosts.value=manual;update()}
    f.localCosts.oninput=()=>{manual=f.localCosts.value;f.localCosts.dataset.manual=manual}
    form.oninput=update
    update()
    host.querySelector('#lot-cancel').onclick=()=>{close();skip()}
    form.onsubmit=e=>{
      e.preventDefault()
      if(!validLot(lot)) return draw()
      const order=update()
      if(!order) return
      close()
      apply(order,lot)
    }
  }
  draw()
  if(lot) expiry=setTimeout(draw,Math.max(0,lot.at+600001-Date.now()))
  return {draw}
}
