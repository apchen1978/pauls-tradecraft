import {relatedCases} from '../decision-room/cases.js?v=auto'
import {basis} from '../wallpaper-seven-days/basis.js?v=auto'
import {sellerView,sellerNote} from './seller.js?v=auto'
import {acts,facts as f,windows,fresh,revise,review,canEnter,annual} from './model.js?v=auto'
import {story,reminders} from './story.js?v=auto'
import {highlights,breakdown,feedback,usd} from './analysis.js?v=auto'

const $=s=>document.querySelector(s)
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const number=n=>String(n).padStart(2,'0')
let zh=new URLSearchParams(location.search).get('lang')!=='en'
const t=(cn,en)=>zh?cn:en
let index=0, answers=fresh(), selected=new Set(), note='', objection=''
let pending=null,seller=1
const badge=t=>`<span class="badge">${t}</span>`
const rows=list=>`<dl>${list.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`
const end=acts.length
const options=(field,items)=>`<div class="chips">${items.map(([key,label])=>`<button data-field="${field}" data-value="${key}" aria-pressed="${answers[index][field]===key}">${label}</button>`).join('')}</div>`
const check=(field,text)=>`<label class="tick"><input type="checkbox" data-tick="${field}" ${answers[index][field]?'checked':''}><span>${text}</span></label>`
const button=(key,text,cls='')=>`<button class="${cls}" data-action="${key}">${text}</button>`
const selectedLabel=i=>story(t)[i].choices[acts[i].choices.indexOf(answers[i].choice)]?.[0]||''
const art=(i,scene)=>`<figure>
  <img src="${acts[i].art}.webp" srcset="${acts[i].art}-800.webp 800w, ${acts[i].art}.webp 1536w" sizes="(max-width:800px) 94vw, 560px" width="1536" height="1024" alt="${scene.alt}">
  <span class="time">${scene.time}</span>
  <figcaption><small>${scene.voice}</small><p>${scene.line}</p></figcaption>
</figure>`

function fields(){
  const a=answers[index]
  if(index===1 && a.choice==='lobby')return check('signed',t('假設設計師與業主已現場簽認替代花色','Assume the designer and owner signed off the substitute on site'))
  if(index===2)return `<b>${t('原廠品管、品保或研發支援','Factory quality or R&D assistance')}</b>
    ${options('help',[['video',t('視訊會診','Video call')],['site',t('派員到場','On-site visit')]])}
    ${check('records',t('假設已保留墊款授權、估價單、發票與現場紀錄','Assume spending authority, estimates, invoices and site records are on file'))}`
  if(index===3)return `<div class="terms">${[
    ['payable',t('下期可抵貨款','Eligible invoice next month'),[0,6000,10000]],
    ['increment',t('超出原年度預算的補助','Support above the existing budget'),[0,5000,15000]],
    ['usable',t('原計畫中可核銷的支出','Eligible planned spending'),[0,6000,15000]]
  ].map(([key,title,nums])=>`<div><b>${title}</b>${options(key,nums.map(n=>[n,usd(n)]))}</div>`).join('')}</div>`
  if(index===4){
    const slot=windows[a.days]
    return `<b>${t('假設已用訂單與客訴紀錄核對','Assume matched orders and complaint records')}</b>
      ${options('proof',[['none',t('尚未核對','None yet')],['direct',t('取消＋減量','Cancelled + reduced')],['all',t('再含遞延','Include delays')]])}
      ${a.choice==='extend'?`<b>${t('達標期限順延','Extension')}</b>
        ${options('days',[60,75,90].map(n=>[n,n+t(' 天',' days')]))}
        <p>${t(`假設期間追回原遞延單 ${usd(slot.recovered)}，同額不再重複加回。`,`Assume ${usd(slot.recovered)} in delayed orders is recovered. It cannot also count as an allowance.`)}</p>
        ${check('newSales',t(`另有真正新增的採購 ${usd(slot.fresh)}（情境假設）`,`Also assume ${usd(slot.fresh)} in new purchases`))}` : ''}
      <p class="hint">${t('目標調降與考核加回擇一。Carve-out 只排除已核對的事件影響，名義目標不變。','Use either a lower target or a performance allowance. A carve-out leaves the headline target intact.')}</p>`
  }
  return ''
}

function visualCheck({inventory:s,performance:y}){
  const bar=(label,total,segments)=>{
    const filled=segments.reduce((sum,[,amount])=>sum+amount,0)
    const parts=segments.filter(([,amount])=>amount>0)
    if(filled<total)parts.push([t('缺口','Gap'),total-filled,'gap'])
    let x=0
    const pieces=parts.map(([,amount,key])=>{
      const width=amount/total*1000
      const divider=key==='allowance'?`<line x1="${x}" x2="${x}" y1="0" y2="20" stroke="white" stroke-width="2" vector-effect="non-scaling-stroke"/>`:''
      const rect=`<rect class="${key}"${divider?' fill="url(#allowance-stripes)"':''} x="${x}" y="0" width="${width}" height="20"/>`
      x+=width
      return rect+divider
    }).join('')
    const pattern=parts.some(([,,key])=>key==='allowance')?`<defs>
      <pattern id="allowance-stripes" patternUnits="userSpaceOnUse" width="18" height="10">
        <rect width="18" height="10" fill="#ffdc9c"/>
        <path d="M-2 11L20 -1M-20 11L2 -1M16 11L38 -1" stroke="#98662c" stroke-width="3"/>
      </pattern></defs>`:''
    return `<div class="bar"><b>${label}</b>
      <svg aria-hidden="true" viewBox="0 0 1000 20" preserveAspectRatio="none">${pattern}${pieces}</svg>
      <div>${parts.map(([name,v,key])=>`<span><i class="${key}"></i>${name} ${index===4?usd(v):v}</span>`).join('')}</div></div>`
  }
  if(index===1)return bar(t('大廳與走廊 · 200 卷','Lobby and corridors · 200 rolls'),f.public,[
    [t('保留','Kept'),f.retain,'keep'],[t('同色','Matching'),s.publicOriginal,'original']])+
    bar(t('客房 · 300 卷','Guest rooms · 300 rolls'),f.rolls-f.public,[
      [t('同色','Matching'),s.guestOriginal,'original'],[t('替代','Substitute'),s.released,'alt']])
  if(index===4)return rows([[t('預估採購','Forecast purchases'),usd(y.purchases)],[t('考核金額 ÷ 目標','Assessed ÷ target'),usd(y.assessed)+' / '+usd(y.target)]])+bar(t('考核試算','Proposed assessment')+' / '+usd(y.target),y.target,[
    [t('已採購','Booked'),f.booked,'original'],[t('年底前預估','Forecast'),f.pipeline,'keep'],
    [t('追回','Recovered'),y.recovered,'back'],[t('新增','New'),y.fresh,'more'],
    [t('僅供考核加回','Assessment only'),y.allowance,'allowance']])
  return ''
}

function compareYears(){
  const terms=answers[4]
  const names=story(t)[4].choices
  const rates=acts[4].choices.map((choice,i)=>{
    const y=annual({...terms,choice})
    return [names[i][0]+(y.days?' · '+y.days+t(' 天',' days'):''),usd(y.assessed)+' / '+usd(y.target)+' · '+(y.rate*100).toFixed(2)+'%']
  })
  return `<details class="compare"><summary>${t('同一份證據，比較三案','Compare all three using the same evidence')}</summary>
    ${rows(rates)}
    <p>${t('上列為考核金額 / 目標。順延才計入延長期間的採購。實際待遇由雙方另議。','Assessed purchases / target. Only the extension includes purchases during the added days. Benefits require agreement.')}</p></details>`
}

function sceneView(){
  const scene=story(t)[index], item=acts[index], state=answers[index], decided=state.choice!==null
  const stats=highlights(index,answers,t)
  const sub=breakdown(index,answers,t)
  const info=feedback(index,answers,t)
  const extra=fields()
  const prior=review(answers)
  const context=[
    '',
    t(`上一幕已貼 ${prior.inventory.hung} 卷，其中 ${prior.inventory.remove} 卷要拆。`,`Of ${prior.inventory.hung} installed rolls, ${prior.inventory.remove} need removal.`),
    t(`上幕用料缺口 ${prior.inventory.short} 卷。超出估價的拆貼費須另報。`,`Stock gap from the last act: ${prior.inventory.short} rolls. Any extra stripping costs remain unquoted.`),
    t(`我方擬墊 ${usd(prior.funds.advance)}。${prior.evidence?'假設文件已備齊，尚待原廠確認。':'追償資料仍有缺口。'}`,`Proposed advance: ${usd(prior.funds.advance)}. ${prior.evidence?'Assume records are ready for review.':'Evidence still incomplete.'}`),
    t(`上幕選擇「${selectedLabel(3)}」。補償另列，不當作年度採購。`,`You chose “${selectedLabel(3)}”. Keep compensation out of annual purchases.`)
  ][index]
  const prices=index===2?[prior.funds.total,f.costs[0],0]:index===3?[f.cash,f.credit,f.support]:null
  const summary=index===1?t('500 卷盤點','Roll inventory'):index===2?t('搶修估價明細','Repair breakdown'):
    index===3?t('補償範圍','Claim scope'):t('US$150,000 缺口明細','US$150,000 breakdown')
  return `<div class="spread">
    <div class="visual">${art(index,scene)}
      <div class="stats">${stats.map(([v,k])=>`<div><b>${v}</b><span>${k}</span></div>`).join('')}</div>
      ${sub.length?`<details class="evidence" ${index===2||index===4?'open':''}><summary>${summary}</summary>${rows(sub)}</details>`:''}
    </div>
    <div class="decision"><small class="eyebrow">${t('第 '+['一','二','三','四','五'][index]+' 幕','ACT '+number(index+1))}　/　${scene.name}</small>
      <h1 tabindex="-1">${scene.title}</h1>
      <p class="subtitle">${scene.subtitle}</p>
      <p class="lead">${scene.lead}</p>
      ${context?`<p class="carry">${context}</p>`:''}
      <h2>${scene.ask}</h2>
      <div class="choices">${scene.choices.map(([name,caption],i)=>`<button data-field="choice" data-value="${item.choices[i]}" aria-pressed="${item.choices[i]===state.choice}">
        <span class="letter">${'ABC'[i]}</span><span><b>${name}</b><small>${caption}</small></span>
        ${prices?`<strong>${usd(prices[i])}</strong>`:'<span class="arrow">↗</span>'}</button>`).join('')}</div>
      ${decided && extra?`<div class="options">${extra}
          <button class="peek" data-action="result">${info.label}　${info.value} ↓</button></div>`:''}
      ${decided?'':`<p class="hint">${t('合成演練 · 先選一項，看 AI 反問與 Paul 的經驗判斷。','Sample case · Choose an action to reveal the AI challenge and Paul’s judgment.')}</p>`}
    </div></div>
    ${decided?`<div class="insights" id="insights">
      <div class="result" data-warn="${info.alert}" aria-live="polite">
        <small>${info.label}</small><strong id="metric">${info.value}</strong>
        <p>${info.reason}</p>${[1,4].includes(index)?visualCheck(prior):rows(info.rows)}
        ${index===4?compareYears():''}
      </div>
      <div class="advice">
        <div class="challenge"><small>${t('AI 反問 · 預寫示範','AI CHALLENGE · PREPARED')}</small><p>${info.ai}</p></div>
        ${sellerView('wallpaper',index,seller,t)}
        <div class="paul"><small>${t('PAUL CHEN　／　經驗判斷','PAUL CHEN　/　FIELD JUDGMENT')}</small>
        <blockquote>${scene.paul}</blockquote></div>
        ${basis('WP',index,t)}
        <details ${index===3?'open':''}><summary>${scene.evidence}</summary><p>${scene.source}</p></details>
      </div></div>`:''}
    <div class="actions">${index?button('back',t('← 上一幕','← Back')):badge(t('合成案例 · 成效未驗證','Illustrative case · Outcomes unverified'))}
      <button data-action="next" class="primary" ${decided?'':'disabled'}>${index===end-1?t('整理談判備忘','Review my brief'):t('下一幕 · ','Next · ')+story(t)[index+1].name} →</button></div>`
}

function recap(){
  const {inventory:s,funds,terms:o,performance:y,evidence,recoveryPlan}=review(answers)
  const a=answers
  return [
    t(`已貼 ${s.hung} 卷，需拆 ${s.remove} 卷。原包裝與批號${a[0].choice==='stop'?'列入保全。':'待核對。'}`,
      `${s.hung} installed, ${s.remove} to remove. Wrapper and lot records ${a[0].choice==='stop'?'included in the plan.':'still to check.'}`),
    t(`公區缺 ${s.lobbyGap} 卷，客房缺 ${s.guestGap} 卷。替代色計入 ${s.released} 卷。`,
      `Short by ${s.lobbyGap} rolls in public areas and ${s.guestGap} in rooms. ${s.released} substitutes counted.`),
    t(`搶修估價 ${usd(funds.total)}，擬墊 ${usd(funds.advance)}。申請${a[2].help==='site'?'到場':'遠端'}支援。${evidence?'假設文件已備齊，待原廠核對。':'追償文件待補。'}`,
      `Repair estimate ${usd(funds.total)}, proposed advance ${usd(funds.advance)}. Request ${a[2].help==='site'?'on-site':'remote'} support. ${evidence?'Records assembled in this scenario, pending review.':'Evidence incomplete.'}`),
    t(`材料款 ${usd(f.materialOffer)} 另列。其餘 ${usd(funds.claim)} 中，擬直接補償或抵扣 ${usd(o.direct)}，另有可用補助上限 ${usd(o.marketingOnly)}。均未入帳。`,
      `Materials ${usd(f.materialOffer)} separate. Of ${usd(funds.claim)} left, proposed cash or credit ${usd(o.direct)}. Additional usable support up to ${usd(o.marketingOnly)}. Nothing received yet.`),
    t(`提案目標 ${usd(y.target)}，順延 ${y.days} 天。追回 ${usd(y.recovered)}、新增 ${usd(y.fresh)}，預估採購 ${usd(y.purchases)}。考核加回 ${usd(y.allowance)}，還差 ${usd(y.gap)}。`,
      `Target ${usd(y.target)}, extension ${y.days} days. Recovered ${usd(y.recovered)}, new ${usd(y.fresh)}, projected purchases ${usd(y.purchases)}. Allowance ${usd(y.allowance)}, gap ${usd(y.gap)}.`)
  ]
}

function closing(){
  const x=review(answers)
  const summaries=recap()
  return `<div class="final-title"><small class="eyebrow">WP–01 / ${t('談判備忘','NEGOTIATION BRIEF')}</small>
    <h1 tabindex="-1">${t('從這面牆，談到下一份合約','From one wall to the next agreement')}</h1>
    <p>${t('以下是你的提案。開幕日、責任、補償、獎金與獨家代理權，仍須分別取得書面確認。','Your proposal only. Opening, liability, recovery, bonus and exclusivity require separate written confirmation.')}</p></div>
    <div class="summary-cards">
      <div><small>${t('開幕準備','Opening plan')}</small><strong>${x.recoveryPlan?t('待確認工期','Check timing'):t('仍有缺口','Gaps remain')}</strong><p>${t(`缺料 ${x.inventory.short} 卷 · 未籌 ${usd(x.funds.unfunded)}`,`${x.inventory.short} rolls short · ${usd(x.funds.unfunded)} unfunded`)}</p></div>
      <div><small>${t('直接補償提案，不含材料','Cash or credit, excluding materials')}</small><strong>${usd(x.terms.direct)}</strong><p>${t('行銷補助另計，最多 ','Marketing Support separately, up to ')}${usd(x.terms.marketingOnly)}</p></div>
      <div><small>${t('提案達標率','Proposed attainment')}</small><strong>${feedback(4,answers,t).value}</strong><p>${t('獎金與獨家權利待協商','Negotiate bonus and exclusive rights')}</p></div>
    </div>
    <div class="review-grid"><div><h2>${t('五次決定','Five decisions')}</h2>
      ${summaries.map((s,i)=>`<button data-act="${i}" class="review-row"><span>${number(i+1)}</span><span><b>${selectedLabel(i)}</b><small>${s}</small></span><span>↗</span></button>`).join('')}</div>
    <div class="learning"><h2>${t('下次合作，我要先查','For the next agreement')}</h2>
      <p>${t('只勾選你要帶進會議的提醒。','Select what you want to take to the meeting.')}</p>
      ${reminders(t).map((text,i)=>`<label class="tick"><input type="checkbox" data-reminder="${i}" ${selected.has(i)?'checked':''}><span>${text}</span></label>`).join('')}
      <label class="personal">${t('我的底線或例外（選填）','My limit or exception (optional)')}<textarea id="note" rows="2" maxlength="500">${escape(note)}</textarea></label>
      <details><summary>${t('請 AI 幫我找漏洞','Ask AI to challenge my plan')}</summary>
        <p>${t('只複製模擬提案，不含自由筆記。請自行貼到常用聊天室。','Copy the scenario without personal notes, then paste into your usual AI chat.')}</p>
        ${button('copy',t('複製反方提問','Copy challenge'))} <span role="status" id="notice"></span>
        <textarea id="prompt" aria-label="AI" hidden readonly rows="5"></textarea>
        <label class="personal">${t('值得再查的一句話（選填）','One point to verify (optional)')}<textarea id="objection" rows="2" maxlength="500">${escape(objection)}</textarea></label>
      </details>
      <p class="hint">${t('筆記只留在本頁，關頁前請下載。請勿填入機密。','Download before leaving. Notes stay on this page. Omit confidential details.')}</p>
    </div></div>
    <div class="actions">${button('back',t('← 調整提案','← Edit proposal'))}${button('save',t('下載談判備忘 ↓','Download brief ↓'),'primary')}</div>`
}

function brief(ai=false){
  const summaries=recap()
  const o=answers[3]
  const lines=[t('飯店開幕倒數七天 · 談判備忘','Seven days to opening · Negotiation brief'),
    'WP-01 / v1 · '+t('合成案例，非正式協議或核准。金額為美元。','Synthetic case, no agreement or approval. USD figures.')]
  for(const [i,s] of summaries.entries()){
    const r=feedback(i,answers,t)
    lines.push('',number(i+1)+' · '+selectedLabel(i),s,r.label+' · '+r.value,r.reason)
    for(const [key,value] of breakdown(i,answers,t))lines.push(key+' · '+value)
    if(i===3) lines.push(t('可抵發票 / 額外預算 / 可核銷支出','Invoice / incremental budget / eligible spend')+' · '+[o.payable,o.increment,o.usable].map(usd).join(' / '))
    if(i===4) lines.push(t('原目標 US$1,000,000，已採購 US$700,000，年底前再估 US$150,000。','Original target US$1,000,000. Booked US$700,000 plus US$150,000 forecast.'),t('已核對品質缺口（追回前）','Quality shortfall before reversals')+' · '+usd(review(answers).performance.direct+review(answers).performance.deferred))
    lines.push(sellerNote('wallpaper',i,seller,t))
    if(!ai)lines.push(story(t)[i].source,t('AI 反問（預寫）','Prepared AI challenge')+' · '+r.ai,
      t('Paul 的經驗判斷','Paul’s field judgment')+' · '+story(t)[i].paul)
  }
  lines.push('',t('逐項要求書面確認：開幕排程、責任分攤、補償方式、年度獎金與獨家代理權。','Get separate written confirmation of timing, liability, recovery, bonus and exclusive rights.'))
  if(ai)lines.push(t('你代表原廠。挑戰上述提案：列出最弱的證據、可能重複計算的金額，以及能讓雙方繼續合作的替代條件。不要替任何一方承諾。','Represent the manufacturer. Identify weak evidence, double counting and an alternative that preserves the partnership. Do not commit either party.'))
  else lines.push('',t('下次查核','Next checks'),...reminders(t).filter((_,i)=>selected.has(i)).map(x=>'□ '+x),
    t('個人筆記','Personal note')+' · '+(note||'—'),t('待查反例','Challenge to verify')+' · '+(objection||'—'))
  return lines.join('\n')
}

function render(){
  document.documentElement.lang=zh?'zh-Hant':'en'
  relatedCases('WP-01',t('zh','en'),index===end)
  document.title=story(t)[0].title+' · TradeRadar Station'
  $('#series').textContent=t('代理商決策實戰','DISTRIBUTOR CASEBOOK')
  $('#lang').textContent=t('English','中文')
  $('#reset').textContent=t('重來','Restart')
  $('#rail').setAttribute('aria-label',t('五幕進度','Five acts'))
  $('#rail').innerHTML=story(t).map((s,i)=>`<button data-act="${i}" aria-current="${i===index?'step':'false'}" ${!canEnter(answers,i)?'disabled':''}><i>${number(i+1)}</i>${s.name}</button>`).join('')
  $('#play').innerHTML=index===end?closing():sceneView()
  $('#disclosure').textContent=t('Paul 的判斷取自本人分享。人物、對白與金額為合成演練，AI 提示預寫，成效未驗證。','Paul’s judgments are translated from his account. People, dialogue and amounts are illustrative. AI prompts are prewritten. Outcomes unverified.')
  $('#exit').textContent=t('返回雷達站 · 壁紙 ↗','TradeRadar Station · Wallpaper ↗')
  $('#exit').href='../trade-station/?case=ae-wallpaper&lang='+t('zh','en')
}

function navigate(to){
  if(!canEnter(answers,to))return
  index=to
  render()
  $('h1').focus({preventScroll:true})
  window.scrollTo(0,0)
}

function confirmAction(action,reset){
  pending=action
  $('#confirm-title').textContent=reset?t('重新演練？','Start over?'):t('要改這一步嗎？','Change this decision?')
  $('#confirm-note').textContent=reset?t('這會清除本次選擇與未下載的筆記。','This clears your choices and unsaved notes.'):
    t('後面的選擇、提醒和筆記要重新核對，將一併清除。','Later decisions, reminders and notes will be cleared so you can review them again.')
  $('#cancel').textContent=t('取消','Cancel')
  $('#proceed').textContent=t('確定','Confirm')
  $('#confirm').showModal()
  $('#cancel').focus()
}

function change(field,value){
  if(answers[index][field]===value)return
  const changeIndex=index
  const apply=()=>{
    const initial=!answers[index].choice
    answers=revise(answers,changeIndex,field,value)
    selected.clear();note='';objection=''
    render()
    const el=field==='choice'?$('[data-value="'+value+'"]'):$('[data-field="'+field+'"][data-value="'+value+'"],[data-tick="'+field+'"]')
    el?.focus({preventScroll:true})
    if(initial){
      const anchor=$('.options') || $('#insights')
      const visible=window.innerHeight-90
      if($('#insights').getBoundingClientRect().bottom>visible){
        window.scrollBy({top:Math.max(0,Math.min(anchor.getBoundingClientRect().top-18,$('#insights').getBoundingClientRect().bottom-visible)),behavior:'instant'})
      }
    }
  }
  if(answers.slice(index+1).some(a=>a.choice)||selected.size||note||objection) confirmAction(apply,false)
  else apply()
}

$('#play').onclick=async e=>{
  const btn=e.target.closest('button')
  if(!btn)return
  const d=btn.dataset
  if(d.act!==undefined)return navigate(Number(d.act))
  if(d.seller!==undefined){
    seller=Number(d.seller)
    btn.closest('.seller-view').outerHTML=sellerView('wallpaper',index,seller,t)
    document.querySelector(`[data-seller="${seller}"]`).focus({preventScroll:true})
    return
  }
  if(d.field){
    const value=typeof answers[index][d.field]==='number'?Number(d.value):d.value
    return change(d.field,value)
  }
  if(d.action==='result'){
    const section=$('#insights')
    section.tabIndex=-1
    section.focus({preventScroll:true})
    section.scrollIntoView({block:'start'})
  }
  if(d.action==='back')navigate(index-1)
  if(d.action==='next')navigate(index+1)
  if(d.action==='save'){
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob(['\ufeff'+brief()],{type:'text/plain;charset=utf-8'}))
    link.download='WP-01-'+t('zh','en')+'.txt'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  if(d.action==='copy'){
    const prompt=brief(true)
    try{await navigator.clipboard.writeText(prompt);if($('#notice'))$('#notice').textContent=t('已複製','Copied')}
    catch{const area=$('#prompt');if(area){area.hidden=false;area.value=prompt;area.select()}}
  }
}
$('#play').onchange=e=>{
  const el=e.target
  if(el.dataset.tick){const value=el.checked;el.checked=!value;change(el.dataset.tick,value)}
  if(el.dataset.reminder!==undefined){
    const key=Number(el.dataset.reminder)
    if(el.checked)selected.add(key);else selected.delete(key)
  }
}
$('#play').oninput=e=>{
  if(e.target.id==='note')note=e.target.value
  if(e.target.id==='objection')objection=e.target.value
}
$('#rail').onclick=e=>{
  const btn=e.target.closest('button')
  if(btn)navigate(Number(btn.dataset.act))
}
$('#lang').onclick=()=>{zh=!zh;render()}
$('#reset').onclick=()=>{
  const clear=()=>{seller=1;answers=fresh();selected.clear();note='';objection='';navigate(0)}
  if(answers.some(a=>a.choice)||note||objection)confirmAction(clear,true)
  else clear()
}
$('#cancel').onclick=()=>$('#confirm').close()
$('#proceed').onclick=()=>{const action=pending;pending=null;$('#confirm').close();action?.()}
$('#confirm').onclose=()=>{pending=null}
render()
