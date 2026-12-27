import { compareFlask } from './flask-routes.js?v=auto'
import { assessLot, bottleTrial, commitments, routes } from './trial-model.js?v=auto'

const fmt = n => n.toLocaleString('en-US')
const usd = cents => 'US$' + (cents / 100).toLocaleString('en-US', {minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2})
const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const paths = Object.keys(routes)

export function routeNames(t) {
  return {
    bottle:t('Custom sets','整瓶同色'),
    lids:t('Bank spare lids','只多做蓋'),
    stock:t('Stock lid','現貨黑蓋')
  }
}

export function researchTask(zh, route) {
  const t = (en,cn) => zh ? cn : en
  const target = {
    bottle:t('custom drinkware importers with overseas sourcing','海外訂製水具進口商'),
    lids:t('merchandise distributors managing component stock','能管理零件庫存的禮品經銷商'),
    stock:t('promotional suppliers offering short runs with stock lids','可搭現貨蓋的小量禮品通路')
  }
  return {
    product:t('Insulated bottles for employee welcome kits','員工入職禮用保溫瓶'),
    country:t('Australia','澳洲'),
    trial:Object.hasOwn(target,route) ? target[route] : target.bottle
  }
}

// The example and the visitor's numbers stay separate. Only the example can build an AI task.
export function openTrial({zh, current, manual=false, initial, apply, excluded=[]}) {
  const dialog = document.createElement('dialog')
  dialog.id='lotTrial'
  dialog.setAttribute('aria-labelledby','lotTitle')
  document.body.append(dialog)
  const find = selector => dialog.querySelector(selector)
  const t = (en,cn) => zh ? cn : en
  let firm=initial?.firm??300, route=initial?.route??'bottle'
  const draft = { first:'', firm:'', minimum:'', cost:'' }
  const reset = () => {
    if (manual) for (const key of Object.keys(draft)) draft[key]=''
    else { firm=300;route='bottle' }
  }
  function render() {
    const names=routeNames(t)
    dialog.lang=zh?'zh-Hant':'en'
    dialog.innerHTML=`
      <div class="lt-bar">
        <b>TRADE<span>RADAR</span>　/　${t('First lot','首批試算')}</b>
        <button data-lt="lang">${t('中文','EN')}</button>
        <button data-lt="reset">${t('Reset','重設')}</button>
        <button data-lt="close" autofocus aria-label="${t('Close','關閉')}">×</button>
      </div>
      ${manual ? manualPanel() : `
      <div class="lt-main">
        <div class="lt-scene">
          <img src="flask-800.webp" srcset="flask-800.webp 800w, flask-1200.webp 1200w" sizes="(max-width:720px) 100vw, 380px" width="800" height="800" alt="${t('Teal insulated bottle with a matching lid and a black spare','青綠保溫瓶搭同色蓋，旁邊是現貨黑蓋')}">
          <div><small>AU　/　SYDNEY</small><b>${t('White Horse · Insulated bottle','白馬保溫瓶')}</b></div>
        </div>
        <div class="lt-brief">
          <p class="lt-tag">${t('Australia　/　Bottles · Simulation','澳洲　/　保溫瓶 · 試單示範')}</p>
          <h2 id="lotTitle">${t('1,200 a year. How many are firm?','年用量 1,200 支，買方承諾幾支？')}</h2>
          <p>${t('Four deliveries of 300. The buyer wants a matching lid. What happens if the next call never comes?','客戶預計分四次提貨，每次 300 支，瓶蓋要跟瓶身同色。萬一下季沒再叫貨呢？')}</p>
          <fieldset><legend>${t('What has the buyer committed to?','買方承諾到哪裡？')}</legend>
            <div class="lt-options">${commitments.map((n,i)=>`<button data-firm="${n}">${t(['Forecast only','300 firm','1,200 firm'][i],['只有預估','只訂 300','承購 1,200'][i])}</button>`).join('')}</div>
          </fieldset>
          <fieldset><legend>${t('Production options','工廠怎麼做？')} <small>${t('Uncovered cost · estimate','未承購成本試算')}</small></legend>
            <div class="lt-options">${paths.map(key=>`<button data-route="${key}">${names[key]}<strong></strong></button>`).join('')}</div>
          </fieldset>
          <div class="lt-result" aria-live="polite"></div>
        </div>
      </div>
      <section class="lt-next"></section>
      <details class="lt-basis"><summary>${t('Where the figures come from','看依據與試算假設')}</summary>
        <p>${t('Public listing · One Australian seller offers a custom bottle body from 250 units and a matched lid from 1,000. These are customer-facing terms for one item. No factory quote or buying intent has been verified.','公開線索 · 澳洲一款保溫瓶的客製瓶身從 250 支起，指定色蓋從 1,000 個起。這是單一品項的對客條件，工廠報價與採購意願皆待查。')}</p>
        <p>${t('Simulation · We test those quantities as factory minimums for one colour. Make the smallest possible run for the first 300. Assume US$6 per finished bottle including lid, US$0.80 per loose lid. Banking lids and substituting black require separate approval.','示範假設 · 暫將兩個數字當成單色生產門檻，只做足以交首批 300 支的最小批量。整瓶含蓋 US$6，額外單蓋 US$0.80。分開備蓋及改用黑蓋都須另行確認。')}</p>
        <p>${t('A firm quantity assumes the buyer must take that same specification even if the programme stops. Held stock is what stays after a hypothetical first delivery. Uncovered cost includes any first delivery still unconfirmed. No freight, storage, credit or margin calculation.','承購指即使專案停止，買方仍須接下相同規格的約定數量。留庫按假設首批已交計算。未承購成本也包含首批尚未確定的部分。未計運費、倉租、帳期或毛利。')}</p>
      </details>
      <details class="lt-research"><summary>${t('Find real prospects with AI','用 AI 找真實買家')}</summary>
        <p>${t('Preview the brief. Copy it into a web-enabled AI chat, then paste the nine columns into Buyer Research. No automatic search or data transfer.','先看指令，複製給能上網的 AI，再把九欄結果貼回買家研究室。這裡不會自動搜尋或傳送資料。')}</p>
        <textarea readonly rows="5" aria-label="${t('Research brief','研究指令')}"></textarea>
        <div class="lt-actions"><button data-lt="copy">${t('Copy brief','複製指令')}</button><a target="_blank" rel="noopener noreferrer" data-research-link></a><span role="status"></span></div>
      </details>`}
      <div class="lt-foot">
        <span>${t('Simulation · Results unverified · No order approval','合成示範／成效未驗證 · 未核准下單')}</span>
        ${apply ? `<button data-lt="apply">${t('Apply to shortlist','套用到名單')} →</button>` : ''}
        ${current ? `<button data-lt="switch">${manual?t('Try the Australian bottle','試試澳洲保溫瓶'):t('Try with ','換成')+escapeText(current.product[zh?1:0])+t('','試算')} →</button>` : ''}
      </div>`
    if (manual) {
      for (const input of dialog.querySelectorAll('input')) {
        input.value=draft[input.name]
        input.oninput=()=>{ draft[input.name]=input.value; updateManual() }
      }
      updateManual()
    } else update()
  }
  function update(){
    const batch=bottleTrial(route,firm)
    const names=routeNames(t)
    for(const b of dialog.querySelectorAll('[data-firm]')) b.setAttribute('aria-pressed',Number(b.dataset.firm)===firm)
    for(const b of dialog.querySelectorAll('[data-route]')){
      b.setAttribute('aria-pressed',b.dataset.route===route)
      b.querySelector('strong').textContent=usd(bottleTrial(b.dataset.route,firm).exposure)
    }
    const held=batch.parts?fmt(batch.parts)+t(' lids',' 個蓋'):batch.heldUnits?fmt(batch.heldUnits)+t(' bottles',' 支整瓶'):t('None','無')
    const what=route==='bottle'?t('Make 1,000 complete sets.','整批製作 1,000 支。'):route==='lids'?t('Make 300 bodies and 1,000 lids.','做 300 支瓶身、1,000 個蓋。'):t('Fit 300 stock lids to 300 bodies.','做 300 支瓶身，配現貨黑蓋。')
    const equation=[
      batch.openUnits && fmt(batch.openUnits)+t(' bottles × ',' 支 × ')+usd(routes[route].costCents),
      batch.openParts && fmt(batch.openParts)+t(' lids × ',' 個蓋 × ')+usd(routes[route].partCents)
    ].filter(Boolean).join(' + ')
    const gap=firm===0?t('The first 300 are not ordered either. Hold production.','首批 300 支也未下單，暫不投產。'):
      firm===1200?t('Check that the order covers this exact version and the outstanding balance.','須確認承購文件涵蓋此規格與未提餘量。'):
      batch.exposure?t('The remaining 900 in the forecast do not cover this stock.','餘下 900 支預估量不能抵這筆庫存。'):t('The buyer must approve the lid change in writing.','先取得買方的書面換色同意。')
    const detail=equation || (batch.heldCost?t('Still held at cost · ','留庫成本仍有 ')+usd(batch.heldCost):t('No excess units at this quantity.','此數量不需超量生產。'))
    find('.lt-result').innerHTML=`<div>${metric(t('Uncovered cost','未承購成本'),usd(batch.exposure))}${metric(t('After first release','首批交後留庫'),held)}</div><p><b>${detail}</b> · ${what} ${gap}</p>`
    const candidate=compareFlask({route,firm}).find(r=>!r.gaps.length&&!excluded.includes(r.buyer))
    const name=candidate?.company??t('Hold for now','暫緩')
    const role=candidate?t(...candidate.title):''
    const clue=candidate?t(...candidate.next):t('No matching candidate left. Check exclusions.','暫無合適對象，請檢查排除名單。')
    const change = route==='lids'?t('Get the factory to confirm split production, storage charges and that the next batch will fit.','工廠先確認可分批組裝、保管費及後批相容性。'):
      route==='stock'?t('Ask the buyer to sign off on a black-lid sample before changing the specification.','改黑蓋前，先讓買方簽回樣品。'):
      t('Confirm the minimum applies to assembled bottles, not just the lids.','向工廠查清楚，門檻適用於整瓶還是只有蓋子。')
    const action=firm===0?t('Sales · Request a firm first order.','業務先取首批正式訂單。'):
      firm===1200?t('Sales · Check collection dates, payment and cancellation terms.','業務核對提貨日、付款及取消條款。'):
      batch.exposure?t('Manager · Review excess stock before production.','主管先審餘貨責任，再決定是否投產。'):t('Sales · Confirm the revised specification.','業務確認規格變更。')
    find('.lt-next').innerHTML=`<div><small>${t('First to check · Synthetic','優先查證 · 合成候選')}</small>
      <h3>${name}</h3><b>${role}</b><p>${clue}</p></div>
      <div><small>${t('Next decision','下一步誰接手')}</small><h3>${action}</h3><p>${change}</p>
      <p class="lt-warning">${t('Warehousing does not establish who pays for leftovers.','能代存代發，不代表願意買下餘貨。')}</p></div>`
    const task=researchTask(zh,route)
    const brief=t(
      `Find up to three Australian prospects for insulated bottles for employee welcome kits. Target ${task.trial}. Seller scenario only: ${names[route]}, first release 300, annual forecast 1,200. ${firm} units assumed firm in the simulation only. Check official product and sourcing pages. Distinguish stock printing from direct imports, body from lid minimums, and storage services from purchase liability. Identify the approval role, evidence against fit and unknowns. Do not infer demand. Only public sources, no personal data or outreach. Zero matches is valid. One line per claim, no header. Company|Market|Website HTTPS|Role|Claim|Source HTTPS|Access date|Gap|First question`,
      `請找最多三家澳洲企業，方向為${task.trial}，用途是員工入職禮保溫瓶。示範條件：${names[route]}、首提 300、年預估 1,200、假設承購 ${firm}，不代表真實需求。打開官方商品頁及採購頁，區分在地加印與直接進口、瓶身與瓶蓋門檻、代管與承購。找核准角色、反證及缺口。只查公開資料，不含個資、不聯絡，未知寫待查，可交零家。每項主張一行，不要表頭。公司|市場|官網 HTTPS|角色|線索|來源 HTTPS|查閱日期|缺口|第一問`)
    find('textarea').value=brief
    const link=find('[data-research-link]')
    link.href='?research=au&lang='+(zh?'zh':'en')+'&route='+route
    link.textContent=t('Open Buyer Research in a new tab ↗','另開買家研究室 ↗')
    find('[role=status]').textContent=''
  }
  function metric(label,value) {
    return `<div><small>${label}</small><strong>${value}</strong></div>`
  }
  function manualPanel(){
    const fields=[
      ['first',t('First release','首批提貨量')],['firm',t('Firm total incl. first','承購總量（含首批）')],
      ['minimum',t('Production minimum','整批起訂量')],['cost',t('Unit cost · USD','單位成本 · 美元')]
    ]
    return `<section class="lt-manual">
      <p class="lt-tag">${escapeText(current.product[zh?1:0])}　/　${escapeText(current.company)}</p>
      <h2 id="lotTitle">${t('Who bears the remaining stock?','剩下的庫存，誰承接？')}</h2>
      <p>${t('Use one specification, one colour and one unit throughout. Model the minimum finished lot. Exclude forecasts and unconfirmed replenishment. Use zero if nothing is firm.','同規格、同色、同單位，按成品最小投產量試算。預估量與未確認補貨不計入承購。若無承購，填 0。')}</p>
      <div class="lt-fields">${fields.map(([key,title])=>`<label>${title}<input name="${key}" type="text" inputmode="${key==='cost'?'decimal':'numeric'}" autocomplete="off" maxlength="12"></label>`).join('')}</div>
      <div class="lt-result" aria-live="polite"></div>
      <p>${t('Uncovered cost = units not covered by a firm order × unit cost. It excludes storage, financing and freight. Local calculation only. Closing clears these numbers. Rankings stay unchanged.','未承購成本＝未承購數量 × 單位成本。未含倉租、資金及運費。只在本頁計算，關閉即清除，不改排名。')}</p>
    </section>`
  }
  function updateManual(){
    const out=find('.lt-result')
    const n=key=>/^\d+$/.test(draft[key])?Number(draft[key]):NaN
    const amount=/^\d+(\.\d{1,2})?$/.test(draft.cost)?Math.round(Number(draft.cost)*100):NaN
    const result=assessLot({first:n('first'),firm:n('firm'),minimum:n('minimum'),costCents:amount})
    if(!result){
      out.textContent=t('Enter whole quantities from 1 to 1,000,000 (firm may be zero), and a cost of US$0.01–10,000.00 without commas.','數量請填 1 至 1,000,000 的整數（承購可為 0），單位成本 US$0.01 至 10,000.00。請勿輸入千分位。')
      return
    }
    const next=result.shortFirst?t('Sales · The first release is not fully covered. Obtain the order first.','業務先確認首批訂單，承購不足以涵蓋首批。'):
      result.openUnits?t('Manager · Confirm who takes the excess before approving the run.','主管核定餘貨責任後，再決定是否投產。'):
      t('Sales · Confirm specifications, payment and collection dates.','業務核對規格、付款和提貨日期。')
    out.innerHTML=`<div>${metric(t('Uncovered cost','未承購成本'),usd(result.exposure))}${metric(t('Held after release','首批交後留庫'),fmt(result.heldUnits))}</div>
      <p>${t('Production','投產')} ${fmt(result.units)} · ${t('Uncovered','未承購')} ${fmt(result.openUnits)} × ${usd(amount)}</p><p>${next}</p>`
  }
  dialog.addEventListener('click',async event=>{
    const button=event.target.closest('button')
    if(!button)return
    const {firm:choice,route:path,lt}=button.dataset
    if(choice!==undefined || path){
      if(choice!==undefined)firm=Number(choice)
      if(path)route=path
      update()
      return
    }
    if(lt==='apply'){
      dialog.close()
      apply({firm,route})
      return
    }
    if(lt==='close'){dialog.close();return}
    if(lt==='copy'){
      const area=find('textarea'), value=area.value, status=find('[role=status]')
      try{
        await navigator.clipboard.writeText(value)
        if(area.value===value) status.textContent=t('Copied. Paste into a web-enabled AI chat.','已複製，請貼給能上網的 AI。')
      }catch{
        if(area.value===value){area.focus();area.select();status.textContent=t('Select and copy the text manually.','請手動複製選取的文字。')}
      }
      return
    }
    if(lt==='reset')reset()
    if(lt==='lang')zh=!zh
    if(lt==='switch')manual=!manual
    render()
    dialog.scrollTop=0
    find(lt==='switch'?'[data-lt=close]':'[data-lt='+lt+']').focus({preventScroll:true})
  })
  dialog.onclose=()=>dialog.remove()
  render()
  dialog.showModal()
}
