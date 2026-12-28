import { lessonChecks } from './sg-lessons.js?v=auto'
import { scenarios, currentSelection, validOffer } from '../supplier-scorecard/sg-selection.js?v=auto'
import { checklist, packKey } from '../../commercial-pack/sg-checklist.js?v=auto'
import { money, days, route, goodsPrice, approved } from './case.js?v=auto'
import { SG } from './sg-order.js?v=auto'

const amount = n => (n<0?'−':'')+'US$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const language = zh => (cn,en) => zh?cn:en
export function missingProof(c,zh) {
  const id = c.sgPending ?? (c.sgFactory && !valid(c) ? c.sgFactory.id : null)
  if (!id) return ''
  if (id==='C') return zh ? 'C 廠 · 有效認證、適用廠址與效期' : 'C · Valid certificate, covered site and expiry'
  return zh ? id+' 廠 · 履約改善與客訴結案紀錄' : id+' · Corrective actions and complaint closure records'
}

function done(c) {
  return [...c.choices.closed,...(c.sgChecks || [])]
}

const valid = c => c.sgFactory && currentSelection(c.sgFactory.profile)?.lead === c.sgFactory.id

export function clearFactory(c) {
  delete c.sgPending
  if (!c.sgFactory) return
  c.inputs.goods = c.sgFactory.previous
  route(c).makeDays = c.sgFactory.previousDays
  delete c.sgFactory
  delete c.sgChecks
}

export function setFactory(c, offer) {
  if (!validOffer(offer) || currentSelection(offer.profile)?.lead !== offer.id) return false
  clearFactory(c)
  c.sgFactory = {...offer,previous:c.inputs.goods,previousDays:route(c).makeDays}
  c.inputs.goods = {v:offer.unit,basis:'yours',note:''}
  route(c).makeDays = offer.days
  return true
}

function pack(c,zh,checks) {
  let incidents
  try {
    incidents = JSON.parse(localStorage.getItem(packKey) || '[]')
    if (!Array.isArray(incidents)) return null
  } catch { return null }
  const report = checklist(zh?'zh':'en',checks,incidents,valid(c),approved(c))
  const reminders=lessonChecks(c,zh)
  if (!reminders) return null
  report.reminders=reminders
  report.total+=reminders.length
  report.done+=reminders.filter(([id])=>checks.includes(id)).length
  report.unchecked=reminders.filter(([id])=>!checks.includes(id))
  if(report.unchecked.length) report.ready=false
  const proof = missingProof(c,zh)
  if (proof) {
    report.pending.unshift(['proof',proof])
    report.total++
    report.ready=false
  }
  return report
}

function status(c,zh,report) {
  const t=language(zh)
  if (c.sgPending) return t('待補證據，暫緩指定主廠','Evidence pending. Hold the lead decision.')
  if (!valid(c)) return c.sgFactory?t('履約待複核，暫緩下單','Performance review required. Hold order.'):t('先確認候選工廠','Review the supplier first')
  if (!report) return t('無法讀取交付紀錄，暫緩','Delivery history unavailable. Hold.')
  if (report.unchecked.length) return t('先完成上筆帶來的查核，暫緩放行','Complete the prior-order checks before release')
  if (!report.ready) return t('先補文件與核樣，暫緩放行','Hold for documents and sample approval')
  return t('清單齊備，交負責人覆核','Checklist complete. Request manager approval.')
}

export function fulfilmentReady(c) {
  return !c.sgPending && !!pack(c,true,done(c))?.ready
}

export function reviewStatus(c,zh) {
  return status(c,zh,pack(c,zh,done(c)))
}

export function fulfilmentPanel(c,zh) {
  const t=language(zh)
  const report=pack(c,zh,done(c))
  const factory=c.sgFactory
  const choice=c.sgPending ? t('待補證據，暫不選廠','Waiting for evidence') : factory ? t(`候選 ${factory.id} 廠`,`Candidate ${factory.id}`) : t('這批交給誰？','Who can make this order?')
  const quote=c.sgPending ? missingProof(c,zh) : factory ? t(`每件 ${amount(factory.unit)} · 生產 ${factory.days} 天`,`${amount(factory.unit)} per unit · ${factory.days} days in production`) :
    t('先查資格，再試算成本和交期。','Verify eligibility, then test costs and timing.')
  return `<div class="sg-choices sg-handoff">
    <button type="button" data-flow="supplier"><small>${t('供應商評級台','Supplier Scorecard')} ↗</small>
      <strong>${choice}</strong>${quote}</button>
    <button type="button" data-flow="pack"><small>${t('商務交付包','Commercial Pack')} ↗</small>
      <strong>${report?t(`還缺 ${report.pending.length} 份文件`,`Documents pending · ${report.pending.length}`):t('待核對','Review required')}</strong>
      ${status(c,zh,report)}</button></div>
    ${(factory || c.sgPending || c.sgChecks) && report ? `<details class="sg-pending"><summary>${t('查看待補文件','Show pending documents')} · ${report.done}/${report.total}</summary>
      ${[...report.pending,...report.unchecked].map(([,label])=>`<p>${label}</p>`).join('')}</details>`:''}`
}

export function fulfilmentDialog(c,zh,tool,commit) {
  const t=language(zh), lang=zh?'zh':'en'
  const choosing=tool==='supplier'
  const dialog=document.createElement('dialog')
  dialog.id='sg-flow'
  dialog.setAttribute('aria-labelledby','sg-flow-title')
  const lot=money(c)
  dialog.innerHTML=`<header><div><small>${SG.code} · v${SG.revision} · ${t('新加坡背包示範','Singapore backpack sample')}</small>
    <h2 id="sg-flow-title">${choosing?t('供應商評級台','Supplier Scorecard'):t('商務交付包','Commercial Pack')}</h2></div>
    <button type="button" data-dismiss aria-label="${t('取消','Cancel')}">×</button></header>
    <div class="flow-body"><p class="flow-order">${lot.qty.toLocaleString('en-US')} × ${amount(c.inputs.price.v)} · ${t('訂單金額','Order value')} ${amount(lot.sales)}</p>
    <div class="flow-work"></div><p role="alert"></p>
    <button type="button" class="flow-apply"></button></div>`
  document.body.append(dialog)
  const get=s=>dialog.querySelector(s)
  const work=get('.flow-work'), apply=get('.flow-apply')
  get('[data-dismiss]').onclick=()=>dialog.close()
  dialog.onclose=()=>{
    dialog.remove()
    const button=document.querySelector('#sg-tools [data-flow="'+tool+'"]')
    button?.focus({preventScroll:true})
    button?.scrollIntoView({block:'center'})
  }
  function finish(value) {
    if (!commit(value)) {
      get('[role=alert]').textContent=t('條件已變更，請重新開啟核對。','Conditions changed. Reopen to review.')
      return
    }
    dialog.close()
  }
  if (choosing) {
    work.innerHTML=`<label>${t('這次採購最在乎什麼？','What matters most for this order?')}
      <select id="sg-profile">${scenarios.map(p=>`<option value="${p.id}">${p.name[lang]}</option>`).join('')}</select></label>
      <div class="flow-options"></div><div class="flow-verdict" role="status"></div>
      <button type="button" data-proof hidden></button>
      <div class="flow-terms"><p>${t('先用這筆訂單的數字試算，可改填工廠回覆。','Start with this lot’s estimates or enter the factory’s terms.')}</p>
      <div class="sg-inputs">
        <label>${t('工廠單價（美元）','Factory price (USD)')}<input id="sg-unit" type="number" min=".01" max="1000000" step=".01" required value="${goodsPrice(c,lot.qty)}"></label>
        <label>${t('生產天數','Production days')}<input id="sg-days" type="number" min="1" max="365" required value="${route(c).makeDays}"></label>
      </div><div class="flow-impact" aria-live="polite"></div></div>
      <p>${t('這次只記錄候選與試算條件。帶回後請重查文件、核樣與付款試算，再向負責人提報。','Applying a candidate resets document, sample and financial checks. Review them again before seeking approval.')}</p>`
    const profile=get('#sg-profile')
    if(c.sgFactory) profile.value=c.sgFactory.profile
    const unit=get('#sg-unit'), duration=get('#sg-days')
    let candidate
    function update() {
      const result=currentSelection(profile.value)
      const lead=result?.lead
      const labels={
        gate:t('認證待補','Certificate pending'),hold:t('履約待查','Performance hold'),
        lead:t('建議候選','Proposed'),other:t('可列入評估','Eligible for review')
      }
      get('.flow-options').innerHTML=(result?.options||[]).map(o=>`<div class="${o.status}">
        <strong>${o.id} · ${o.name[lang]}</strong><span>${o.low===o.high?o.low:o.low+'–'+o.high} ${t('分','pts')}</span><b>${labels[o.status]}</b></div>`).join('')
      const proof = get('[data-proof]')
      proof.hidden = !result || Boolean(lead)
      if (!proof.hidden) {
        proof.textContent=t('撤下候選，帶回待補文件','Clear candidate and carry back missing evidence')
        proof.onclick=()=>finish({pending:result.options[0].id,profile:profile.value})
      }
      get('.flow-terms').hidden=!lead
      get('.flow-verdict').textContent = !result?t('履約紀錄無法讀取，先暫緩。','History unavailable. Hold the decision.') :
        lead?t(`先核對 ${lead} 廠的書面報價與產能。分數沿用評級台的示範證據。`,`Check ${lead}’s written quote and capacity. Scores use the scorecard’s sample evidence.`) :
        result.options[0]?.status==='gate'?t('C 廠分數最高，認證仍待查。先索取有效證書，暫緩指定主廠。','C leads on score. Request a valid certificate before choosing a lead.') :
          t('履約警示待處理。先查改善與客訴結案紀錄。','Hold for corrective action and complaint closure records.')
      candidate={id:lead,profile:profile.value,unit:unit.valueAsNumber,days:duration.valueAsNumber}
      apply.disabled=!validOffer(candidate)
      apply.textContent=lead?t(`我已覆核，帶回候選 ${lead} 廠`,`Reviewed · Apply candidate ${lead}`):t('待補證據','Evidence required')
      if (apply.disabled) {
        get('.flow-impact').textContent=t('請填有效單價與 1 至 365 天的整數。','Enter a valid price and 1–365 whole days.')
        return
      }
      const revised=money(c,{goods:candidate.unit})
      const arrival=days(c).total-route(c).makeDays+candidate.days
      get('.flow-impact').innerHTML=`<span>${t('整批成本','Lot cost')}<b>${amount(lot.cost)} → ${amount(revised.cost)}</b></span>
        <span>${t('打樣到抵達','Sample to arrival')}<b>${days(c).total} → ${arrival} ${t('天','days')}</b></span>
        <span>${t('預估剩餘','Estimated balance')}<b>${amount(revised.left)}</b></span>`
    }
    profile.onchange=()=>{
      unit.value=goodsPrice(c,lot.qty)
      duration.value=route(c).makeDays
      update()
    }
    unit.oninput=duration.oninput=update
    apply.onclick=()=>{if (!apply.disabled) finish(candidate)}
    update()
  } else {
    const checks=new Set(done(c))
    const report=pack(c,zh,[...checks])
    apply.textContent=t('已核對，帶回清單進度','Apply reviewed checklist')
    apply.disabled=!report
    if (report) {
      const group=(name,rows)=>rows.length?`<fieldset><legend>${name}</legend>${rows.map(([id,title])=>`<label><input type="checkbox" value="${id}" ${checks.has(id)?'checked':''}>${title}</label>`).join('')}</fieldset>`:''
      work.innerHTML=`<div class="flow-impact">${c.sgFactory?t('候選工廠','Candidate')+' '+c.sgFactory.id:t('尚未選廠','No candidate')} · ${t('成本','Cost')} ${amount(lot.cost)} · ${days(c).total} ${t('天抵達','days to arrival')}</div>
        <div class="flow-verdict" role="status"></div>
        ${missingProof(c,zh) ? '<p class="flow-proof">'+missingProof(c,zh)+' · '+t('回評級台查核','Review in the scorecard')+'</p>' : ''}
        ${group(t('交付前要拿到的文件','Delivery documents'),report.documents)}
        ${group(t('試單基本查核','Sample checks'),report.basic)}
        ${group(t('負責人選用的前單查核','Prior-order checks selected by the manager'),report.reminders)}
        ${group(t('上次交付的提醒','Prior delivery checks'),report.lessons)}
        <p>${t('沿用背包經銷通路的補查提醒。本次勾選僅記錄示範查核進度，核樣與放行須分別由買方與負責人確認。','Includes prior backpack distributor checks. These demo checks still require buyer sample approval and manager release.')}</p>`
      function progress() {
        const latest=pack(c,zh,[...checks])
        apply.disabled=!latest
        get('.flow-verdict').textContent=(latest?latest.done+'/'+latest.total+' · ':'')+status(c,zh,latest)
      }
      work.onchange=e=>{
        if (e.target.checked) checks.add(e.target.value)
        else checks.delete(e.target.value)
        progress()
      }
      apply.onclick=()=>finish([...checks])
      progress()
    } else work.textContent=status(c,zh,null)
  }
  dialog.showModal()
}
