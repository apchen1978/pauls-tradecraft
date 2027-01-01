import {supported,signature,example} from './turn-model.js?v=auto'
import {gate} from './beyond-model.js?v=auto'
import {turnView,modes} from './turn-view.js?v=auto'
import {note} from './evidence-notes.js?v=auto'
import {caseNote,metricLabel} from './deal-guide.js?v=auto'
import {caseOrigin,nextCard} from './deal-invitation.js?v=auto'
import {progress} from './deal-progress.js?v=auto'
import {mills, offers, checks, deadline, inspection, exportCost, initial, position, revise, review} from './corridor-model.js?v=auto'

import {prepare} from './negotiation/prepare.js?v=auto'
import {markets,deskCopy} from './deal-book.js?v=auto'
import {deskView} from './deal-view.js?v=auto'
import {opening,change} from './deal-model.js?v=auto'

const money=n=>(n<0?'−':'')+'US$'+Math.abs(n).toLocaleString('en-US')
const portrait=state=>'haddad-'+state+'-480.webp'
const queries=['Dubai hotel wallcoverings distributor project references','Dubai hotel fit-out contractor wallcovering submittal','Dubai residential wallpaper showroom 53 cm']
const arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const pick=(key,value,selected,html)=>`<button type="button" data-pick="${key}" data-value="${value}" aria-pressed="${selected===value}">${html}</button>`

// Keep the phone's list on the first screen in Standard view.
const phone=matchMedia('(max-width:760px)')
function placeEntry(host,btn){
  const action=host.querySelector('.ans-do')
  if(phone.matches && action && host.querySelector('.study-entry ol'))action.append(btn)
  else host.querySelector('#tradeStudy')?.after(btn)
}
phone.addEventListener('change',()=>{
  const btn=document.querySelector('.dx-open')
  if(btn)placeEntry(btn.closest('#steps'),btn)
})
export function corridorEntry(host,zh,id,rows,held,lens){
  const study=host.querySelector('#tradeStudy')
  let btn=host.querySelector('.dx-open')
  const active=id==='ae'||markets.includes(id)
  if(!active||!study){btn?.remove();document.getElementById('dealJourney')?.remove();return}
  if(!btn){
    btn=document.createElement('button')
    btn.className='dx-open'
    btn.type='button'
    btn.setAttribute('aria-haspopup','dialog')
  }
  const desk=id==='ae'?null:deskCopy(id,(cn,en)=>zh?cn:en)
  btn.id=desk?'deal-open':'corridor-open'
  const name=desk?desk.name:(zh?'杜拜飯店案':'Dubai hotel deal')
  const action=zh?'交易實戰':'Try a deal'
  btn.title=name
  btn.setAttribute('aria-label',action+' · '+name)
  btn.innerHTML=`<img alt="" width="26" height="26" src="${desk?desk.face+'-neutral-480.webp':portrait('neutral')}"><span>${action}</span><span>${action}</span>${arrow}`
  placeEntry(host,btn)
  const start=(mode)=>openRoom(zh,rows?.find(r=>r.buyer==='ae1'),held,id,lens,mode)
  btn.onclick=start
  const wire=(root,leave=()=>{})=>{
    root.querySelector('[data-dj-go]').onclick=()=>{leave();start()}
    if(supported(id)){
      const box=root.querySelector('.dj-invite')
      if(!box.querySelector('.tp-modes')){
        const go=box.querySelector('[data-dj-go]'),preview=box.querySelector('[data-dj-preview]')
        const actions=box.querySelector('.dj-actions')
        const row=document.createElement('div')
        row.className='tp-modes'
        row.innerHTML=`<details class="tp-more"><summary>${zh?'完整實戰、決策會議與簡報':'Full deal, review & brief'}</summary>
          <div class="tp-more-list"><button type="button" data-tp="beyond">${zh?'本案決策會議':'Deal review'}</button>
          <button type="button" data-tp="story">${zh?'交易復盤':'Deal story'}</button></div></details>`
        const list=row.querySelector('.tp-more-list')
        list.prepend(go)
        list.lastElementChild.before(preview)
        actions.innerHTML=`<button type="button" data-tp="director">${zh?'我來決定 · 約 3 分鐘':'Your call · 3 min'} →</button>
          <button type="button" data-tp="guide">${zh?'先看示範':'See example'}</button>`
        box.append(row)
        for(const entry of box.querySelectorAll('[data-tp]'))entry.setAttribute('aria-haspopup','dialog')
        const kicker=box.querySelector('.dj-kicker span')
        if(kicker)kicker.textContent=zh?'交易實戰':'THE GUIDED DEAL'
      }
      for(const btn of box.querySelectorAll('[data-tp]'))btn.onclick=()=>{leave();start(btn.dataset.tp)}
    }
    const example=root.querySelector('[data-dj-preview]')
    example.onclick=async()=>{
      if(example.hasAttribute('aria-busy'))return
      example.setAttribute('aria-busy','true')
      try{
        const {preview}=await import('./brief-sample.js?v=auto')
        if(!example.isConnected||example.closest('dialog:not([open])'))return
        example.focus({preventScroll:true})
        preview(id,zh,()=>{leave();start()})
      }catch{
        example.textContent=zh?'重試載入範例':'Retry preview'
      }finally{example.removeAttribute('aria-busy')}
    }
  }
  return {
    card(dialog){
      const block=document.createElement('div')
      block.innerHTML=nextCard(id,lens,zh,true)
      block.className='dj-dock'
      dialog.append(block)
      wire(block,()=>dialog.close())
    },
    place(easy){
      let block=document.getElementById('dealJourney')
      const tag=easy?'DIV':'SECTION'
      if(block&&block.tagName!==tag){block.remove();block=null}
      if(!block){
        block=document.createElement(tag)
        block.id='dealJourney'
      }
      const html=nextCard(id,lens,zh)
      if(block.dataset.current!==html){
        block.innerHTML=easy?'<dt class="sr">TradeRadar</dt><dd>'+html+'</dd>':html
        block.dataset.current=html
      }
      if(easy){
        const after=host.querySelector('.ans-peek')||host.querySelector('.ans-verdict')||host.querySelector('.ans-why')||host.querySelector('.ans-ask')
        if(after.nextElementSibling!==block)after.after(block)
      }else{
        const card=document.getElementById('cardLaunch')
        if(card.nextElementSibling!==block)card.after(block)
      }
      wire(block)
    }
  }
}

function openRoom(zh,route,held,id,lens,mode) {
  const room=document.createElement('dialog')
  room.className='dx-room'
  room.setAttribute('aria-labelledby','dx-title')
  const extra=id!=='ae'
  const start=()=>extra?opening(id):initial()
  let s=start(),step=0,world,pinned,comparison=''
  if(extra)room.classList.add('dg', 'dg-'+id)
  const t=(cn,en)=>zh?cn:en
  const $=sel=>room.querySelector(sel)
  const labels=()=>[t('找買家','Buyer'),t('找工廠','Mill'),t('談條件','Terms'),t('履約風險','Delivery')]
  const millName=i=>t(['長單廠','短單廠'][i],['Volume mill','Short-run mill'][i])
  const unit=n=>t(n+' 卷',n+' rolls')
  const facts=()=>({
    order:t('採購簽核人與書面訂單相符，量、價、付款條件一致','Authorised PO matches volume, price and payment terms'),
    report:t('顧問接受本款 106 公分膠面結構的防火報告','Consultant accepts the fire report for this 106 cm vinyl SKU'),
    shade:t('核色樣已簽，同染批卷號、留樣及補貨辦法已核對','Signed shade sample, lot IDs, retained sample and replacement plan match'),
    funds:t('訂金已入帳，墊款及餘貨處理已獲內部核准','Deposit cleared and funding and residual stock approved internally'),
    slot:t('排產與驗貨日已書面確認，船期另核','Run and inspection dates confirmed in writing, sailing checked separately'),
    late:t('超出備貨期限，須重談日期或另核產能','Readiness deadline missed. Renegotiate the date or recheck capacity')
  })
  function radarNote(){
    if(held)return t('雷達上這家已暫緩。這裡只推演，不解除暫緩。','On hold in Radar. This rehearsal cannot remove the hold.')
    if(!route)return t('原試算的數量待修正。以下另用工程案條件演練。','Check the quantity in Radar. This exercise uses its own project terms.')
    const reasons={moq:t('起訂量超出通路上限','minimum above channel limit'),width:t('缺 106 公分','106 cm unavailable'),fire:t('未備防火報告','missing fire report')}
    if(route.gaps.length)return t('原試算仍有缺口，','Still open in Radar — ')+route.gaps.map(k=>reasons[k]).join(' · ')+t('。本案另找工程廠。','. Explore a different supplier here.')
    return t('雷達試算每色上限 '+route.qty+' 卷。符合通路條件，採購權仍待查。','Radar assumes up to '+route.qty+' rolls per colour. Channel fit alone leaves authority open.')
  }
  function buyer(){
    const leads=[
      ['Dune Meridian',t('工程經銷','Project dealer'),t('先請 Layla 引薦採購，確認誰簽單。設計師選了顏色，款項由誰付？','Ask Layla for a purchasing introduction. Once design selects a shade, who signs the order and pays?')],
      ['Tamar Court',t('裝修承包','Fit-out contractor'),t('先向承包商要顧問的送審清單，再查材料由誰採購。不要把同一案算成兩張訂單。','Get the consultant’s submittal list, then identify who buys materials. Two contacts on one project still represent one enquiry.')],
      ['Saffron Arch',t('住宅經銷','Showroom distributor'),t('這條通路主力是 53 公分住宅卷。本案指定 106 公分，先回工程端確認圖面。','A 53 cm showroom range is a weak fit. Return to the project team for the 106 cm drawing.')]
    ]
    return `<div class="dx-voice"><img src="${portrait('neutral')}" alt="Layla Haddad">
      <div><small>LAYLA HADDAD　/　DUNE MERIDIAN</small><blockquote>${t('「第三卷要是深了一點，走廊上的客人都看得見。」','“If the third roll is a shade darker, every guest will notice.”')}</blockquote>
      <p>${t('她替飯店挑壁布，想看整套樣冊，願意付快遞費。她能簽這 300 卷嗎？','She will cover courier charges for the full collection. Can she authorise 300 rolls?')}</p></div></div>
      <h3>${t('同一張圖面，先查誰？','One drawing. Who would you check first?')}</h3>
      <div class="dx-leads">${leads.map(([name,role],i)=>pick('contact',i,s.contact,`<b>${name}</b><span>${role}</span>`)).join('')}</div>
      <p class="dx-tip" role="status">${leads[s.contact][2]}</p>
      <p class="dx-note">${radarNote()}</p>
      <details><summary>${t('怎麼找出這類窗口？','How do I find this kind of contact?')}</summary>
        <code>${queries[s.contact]}</code>
        <p>${t('從飯店完工案例回查選材人、承包商與經銷商。比對同一專案、同款壁布，再查誰能簽單。','Trace completed hotel projects to the specifier, contractor and dealer. Match the project and wallcovering, then verify signing authority.')}</p>
      </details>`
  }
  function mill(){
    const delta=mills.map((m,mill)=>position({...s,mill}).spend)
    const extra=position({...s,mill:0}).stock
    return `<small>${t('製程比對　/　同款同色','MILL ENQUIRY　/　ONE COLOUR')}</small>
      <h2>${extra?t('每卷省 2 美元，為什麼反而多付 300？','US$2 less per roll. Why pay US$300 more?'):t('如果買方也收 350 卷呢？','What if the buyer takes all 350?')}</h2>
      <p>${t('找能做 106 公分壓紋膠面壁布的印花、壓紋和分切廠。兩份回價都要追到實際廠址與同款測報。','Look for printing, embossing and slitting for 106 cm vinyl wallcovering. Trace both offers to the plant and the exact test article.')}</p>
      <div class="dx-mills">${mills.map((m,i)=>pick('mill',i,s.mill,`<span><b>${millName(i)}</b><em>${t('每色起做 ','Min. ')}${unit(m.minimum)}</em></span><span>${money(m.unit)} × ${Math.max(s.qty,m.minimum)}<em>${m.days} ${t('天生產','production days')}</em></span><strong>${money(delta[i])}</strong>`)).join('')}</div>
      <p class="dx-tip" role="status">${extra?t('長單廠多做 50 卷，成本 US$900。買家若只收 300 卷，這批貨由誰留、誰付？','The extra 50 rolls tie up US$900 at cost. If the buyer takes only 300, who holds and pays for the rest?'):t('兩廠都做 350 卷時，長單廠少付 US$700，但多用 5 天。要先取得買方書面增量。','At 350 rolls the volume mill costs US$700 less but takes five more days. Get the higher quantity in writing first.')}</p>
      <details><summary>${t('拿什麼證據才值得打樣？','What would justify sampling?')}</summary><p>${t('追問實際生產線、淨幅公差、壓紋與底材、報告款號、同批留樣及重印色差處理。先拿走廊燈下的並排實樣給顧問核色。','Request line details, width tolerance, emboss and backing, report SKU, retained samples and a reprint policy. Review adjacent drops under corridor lighting.')}</p>
      <code>106 cm embossed vinyl hotel wallcovering manufacturer printing slitting dye lot</code></details>`
  }
  function terms(){
    const p=position(s)
    const groups=[['qty',t('買方收貨量','Buyer takes'),unit],['price',t('FOB 單價／卷','FOB per roll'),money],['deposit',t('買方預付','Buyer deposit'),n=>n+'%']]
    const reply=s.price===26
      ? s.deposit===40?t('「價格跟預付都提高了。你能替我們留同染批的補料嗎？」','“More per roll and more upfront. Could you hold matching stock for repairs?”')
        :t('「單價高了兩美元。這個價包含哪些驗貨安排？」','“Two dollars more per roll. What inspection does that include?”')
      : s.deposit===40?t('「四成訂金要送財務審。能先看到排產表嗎？」','“Finance would have to approve 40%. Can we see the production schedule?”')
        :t('「每卷 24 美元，只付兩成，行嗎？」','“US$24 a roll and 20% down. Can you do it?”')
    return `<div class="dx-voice dx-compact"><img src="${portrait(s.price===24?'open':'skeptical')}" alt="Layla Haddad"><div><small>${t('買方還價　/　模擬','BUYER COUNTEROFFER　/　SIMULATION')}</small><h2>${reply}</h2></div></div>
      <div class="dx-terms">${groups.map(([key,label,format])=>`<div><b>${label}</b><div>${offers[key].map(n=>pick(key,n,s[key],format(n))).join('')}</div></div>`).join('')}</div>
      <p class="dx-tip" role="status">${s.qty===350?t('增量 50 卷須寫入訂單。','Get the extra 50 in writing. '):''}${s.deposit===40?t(`四成預付比兩成少墊 ${money(p.sales/5)}，整批收支差不變。`,`40% down cuts funding by ${money(p.sales/5)} versus 20%, with no change in the batch balance. `):t(`若改談四成預付，可少墊 ${money(p.sales/5)}。`,`40% down would reduce funding by ${money(p.sales/5)}. `)}${s.price===24?t(`每卷讓 2 美元，少收 ${money(2*s.qty)}。`,`The US$2 concession costs ${money(2*s.qty)}.`):t('先談對價，別先答應留貨。','Agree on scope before promising reserves.')}</p>
      <p class="dx-note">${t('先簽樣、收訂金，再投產。工廠出貨前付清，買方見裝船單據付尾款。以上皆為試談。','Proposed sequence: signed sample and deposit before production, mill paid before dispatch, buyer balance against shipping documents.')}</p>`
  }
  function release(){
    const {slack}=review(s)
    const m=mills[s.mill]
    const elapsed=m.days+inspection+s.delay
    return `<small>${t('原訂第 30 天備妥　/　不含海運','READY BY DAY 30　/　BEFORE OCEAN TRANSIT')}</small>
      <h2>${t('核色晚五天，還趕得上嗎？','Can we absorb a five-day shade delay?')}</h2>
      <div class="dx-time"><div>${[0,5].map(n=>pick('delay',n,s.delay,n?t('晚 5 天','5 days late'):t('準時簽樣','On time'))).join('')}</div>
      <strong role="status">${slack<0?t(`晚 ${-slack} 天`,`${-slack} days late`):t(`餘裕 ${slack} 天`,`${slack} days spare`)}</strong></div>
      <svg class="dx-track" aria-hidden="true" viewBox="0 0 ${Math.max(deadline,elapsed)} 1" preserveAspectRatio="none">
        <rect width="${s.delay}" height="1" fill="#ba6139"/>
        <rect x="${s.delay}" width="${m.days}" height="1" fill="#185955"/>
        <rect x="${s.delay+m.days}" width="${inspection}" height="1" fill="#cca05b"/>
        <path d="M${deadline} 0v1" stroke="#512912" stroke-width=".15"/>
      </svg>
      <p class="dx-note">${t(`等簽樣 ${s.delay} 天 ＋ 生產 ${m.days} 天 ＋ 驗貨 ${inspection} 天 ＝ ${elapsed} 天。假設訂金準時入帳。`,`${s.delay} days waiting + ${m.days} production + ${inspection} inspection = ${elapsed} days, assuming the deposit arrives on time.`)}</p>
      <div class="dx-samples">
        <div aria-hidden="true" class="dx-cuts ${s.fault?'dx-dark':''}"><i>01</i><i>02</i><i>03</i></div>
        <button data-pick="fault" data-value="${1-s.fault}">${s.fault?t('換卷後重驗','Recheck replacement'):t('試試第三卷偏深','Simulate a darker roll 03')}</button>
      </div>
      <p class="dx-note" role="status">${s.fault?t('先隔離第三卷。按簽樣、卷號和走廊燈光比對，再核換卷及驗貨日。','Isolate roll 03. Compare against the signed sample under corridor lighting. Recheck the replacement and inspection date.'):t('色樣僅作示意。實際須在指定光源下並排驗色。','Illustrative swatches only. Check physical drops side by side under specified lighting.')}</p>
      <h3>${t('假設補齊了哪些證據？','Which checks would be complete?')}</h3>
      <div class="dx-checks">${checks.map(k=>`<label><input type="checkbox" ${k==='shade'&&s.fault?'disabled':''} value="${k}" ${s.proof.includes(k)?'checked':''}>${facts()[k]}</label>`).join('')}</div>
      <p class="dx-note">${t('勾選只供推演。換廠須重查，換條件會清除受影響的項目。','Simulation only. Changing a mill resets evidence. Revised terms reopen affected checks.')}</p>`
  }

  function ledger(){
    const p=position(s), m=mills[s.mill], {missing}=review(s)
    const amount=(label,n)=>`<div><dt>${label}</dt><dd>${money(n)}</dd></div>`
    const retry=t('交負責人覆核，尚未放行','Ready for human review only')
    const verdict=s.fault?t('先隔離第三卷','Hold roll 03'):missing.includes('late')?t('先重談備貨日','Renegotiate the ready date'):missing.length?t(`尚有 ${missing.length} 項待核`,`${missing.length} checks open`):retry
    const action=[t('比較兩家工廠','Compare the mills'),t('換你開條件','Build a counteroffer'),t('看履約風險','Check delivery risk'),t('查看交接單','View handover')]
    return `<small>${t('本案試算','WORKING TERMS')} <span>FOB　/　USD</span></small>
      <h3>${millName(s.mill)} · ${money(m.unit)} × ${unit(p.made)}</h3>
      <dl>${amount(t('買方收 ','Buyer takes ')+unit(s.qty)+' × '+money(s.price),p.sales)}
      ${amount(t('整批付廠','Full mill bill'),p.spend)}${amount(t('出口前費用','Pre-export expenses'),p.local)}
      ${amount(t('整批收支差','Batch cash balance'),p.balance)}</dl>
      <div class="dx-total"><span>${t('收到尾款前，要先墊','Cash needed before final payment')}</span>
        <strong>${money(p.bridge)}</strong>
        <p>${t('先收 ','Receive ')}${s.deposit}% ${t('訂金','upfront')} · ${money(p.advance)}</p>
      </div>
      <p class="dx-stock">${p.stock?t(`多做 ${unit(p.stock)}，占用 ${money(p.stockCost)}，已含在付廠款。`,`${unit(p.stock)} left over tie up ${money(p.stockCost)}, included in the mill bill.`):t('按試談量，無多做的庫存。','No surplus at this proposed quantity.')}</p>
      <details class="dx-calc"><summary>${t('看計算依據','Show calculations')}</summary>
        <p>${t(`FOB 由買方負擔海運。每出一卷，出口前費用 ${money(exportCost)}。整批收支差＝貨款－整批付廠－出口前費用，餘貨未計轉售，未扣樣冊、利息及其他費用，不代表淨利。`,`FOB, ocean freight for the buyer. Pre-export expenses are ${money(exportCost)} per roll shipped. Batch balance deducts the full mill run and export expenses from sales. No resale proceeds, swatches, interest or overheads included. Not net profit.`)}</p>
        <p>${t('先墊','Funding')} = ${p.spend} + ${p.local} − ${p.advance} = ${money(p.bridge)}</p>
      </details>
      <div class="dx-verdict" role="status">${verdict}</div>
      <div class="dx-dock"><span role="status">${step===3?verdict:t('先墊款 · 試算','Cash needed · Demo')}<b>${money(p.bridge)}</b></span>
        <button class="dx-next" data-next>${action[step]} ${arrow}</button></div>`
  }
  function memo(){
    const p=position(s), {missing,slack}=review(s)
    const names=['Dune Meridian','Tamar Court','Saffron Arch']
    const actions={
      order:t('業務先確認採購權與書面條件。','Sales to verify authority and the written terms.'),
      report:t('請工程顧問核對本款測報。','Ask the consultant to check the SKU report.'),
      shade:t('品管先封樣，依染批分卷。','Quality to seal a sample and separate rolls by lot.'),
      funds:t('財務核對到帳、墊款及餘貨。','Finance to verify funds and surplus stock.'),
      slot:t('請工廠回書面排程。','Request the mill schedule in writing.'),
      late:t('業務重談備貨日，工廠重排產能。','Sales to reset the ready date with the mill.')
    }
    return [
      t('杜拜飯店案｜合成示範 · 成效未驗證','Dubai hotel | Synthetic exercise · Outcomes unverified'),
      t('選材窗口 Layla Haddad · Dune Meridian，優先查證 ','Specifier Layla Haddad · Dune Meridian. Check first — ')+names[s.contact],
      t('走廊 40 公尺 · 106 公分壓紋膠面 · 單色','40 m corridor · 106 cm embossed vinyl · One colour'),
      t('試談，買方收 ','Proposed buyer volume ')+unit(s.qty)+' × '+money(s.price)+' FOB · '+s.deposit+'% '+t('預付','deposit'),
      millName(s.mill)+' · '+unit(p.made)+' × '+money(mills[s.mill].unit)+' · '+t('餘貨 ','Surplus ')+unit(p.stock)+' ('+money(p.stockCost)+')',
      t('付廠 ','Mill ')+money(p.spend)+' + '+t('出口前費用 ','pre-export ')+money(p.local)+' − '+t('買方訂金 ','deposit ')+money(p.advance)+' = '+t('先墊 ','funding ')+money(p.bridge),
      t('整批收支差，未扣樣冊、利息及其他費用 ','Batch balance before samples, interest and overheads ')+money(p.balance),
      t(`備貨第 ${deadline-slack} 天／原訂 ${deadline} 天，另核船期。`,`Ready day ${deadline-slack} against day ${deadline}. Verify sailing separately.`),
      ...checks.map(k=>(s.proof.includes(k)?t('假設已核','Assumed checked'):t('待核','Open'))+' · '+facts()[k]),
      ...(s.fault?[t('第三卷偏深，隔離後重新核色並確認驗貨日。','Roll 03 on hold. Recheck shade and inspection date after replacement.')]:[]),
      t('下一步　','Next — ')+(actions[slack<0?'late':missing[0]]||t('交負責人覆核。','Decision-maker review.')),
      t('本次不構成報價、交期承諾或出貨核准。','No quotation, delivery commitment or release authorised.')
    ].join('\n')
  }

  function summary(state){
    if(extra)return deskView(id,state,t,held,step,arrow,pick).summary
    const {bridge}=position(state)
    const {missing}=review(state)
    return {amount:money(bridge),status:state.fault?t('隔離第三卷','Hold roll 03'):missing.includes('late')?t('備貨逾期','Ready date missed'):
      missing.length?t('待核 '+missing.length+' 項',missing.length+' checks open'):t('送主管覆核','Human review only'),
      condition:[millName(state.mill),unit(state.qty),money(state.price)+' FOB',state.deposit+'%',t('核色延遲 ','Shade delay ')+state.delay+t(' 天','d')].join(' · ')}
  }
  function comparePanel(){
    comparison=''
    if(!pinned)return ''
    const plans=[summary(pinned),world?.summary??summary(s)]
    const title=t('方案比較 · 僅本次推演','Compare · This rehearsal only')
    const line=i=>i?'B':'A'
    comparison=[title,...plans.map((p,i)=>line(i)+'  '+p.condition+' · '+p.amount+' · '+p.status)].join('\n')
    return `<div class="dg-compare" role="status" aria-label="${title}">${plans.map((p,i)=>
      `<div><strong>${line(i)}</strong><div><b>${p.amount}</b> <em>${p.status}</em><p>${p.condition}</p></div></div>`).join('')}</div>`
  }

  let history=[s],cache={},loading=false
  async function decision(demo=false,pick,showOptions=false){
    if(loading)return
    loading=true
    try{
      const {beyond}=await import('./beyond.js?v=auto')
      if(room.open){
        const route=demo?example(id):null
        beyond({id,zh,lens,held,showOptions,current:route?route.at(-1):s,pinned:route?(pick??route[0]):pinned,cache:demo?(cache.demo??={}):cache,demo})
      }
    }catch(e){console.error(e);alert(t('請重新開啟決策會議。','Please reopen the decision room.'))}
    finally{loading=false}
  }
  const enabled=supported(id)
  const player=document.createElement('dialog')
  player.className='tp-player'
  player.setAttribute('aria-label','TradeRadar · The Guided Deal')
  function play(which){
    let index=0,current=which,what=false
    const paint=()=>{
      player.lang=zh?'zh-Hant':'en'
      turnView(player,{id,zh,t,lens,history:current==='recap'?[start()]:history,mode:current,index,what})
      player.scrollTop=0
      player.querySelector('h2').focus({preventScroll:true})
    }
    player.onclick=e=>{
      const k=e.target.closest('[data-tp]')?.dataset.tp
      if(k==='beyond'){player.close();return decision(current==='guide'||current==='recap'||history.length===1)}
      if(k==='practice'){
        const path=example(id)
        player.close()
        return prepare(room,id,zh,path.at(-1),path[0],{source:lens.lead,held,alternate:false})
      }
      if(k==='print')return window.print()
      if(k==='back'||k==='own'||k==='talk'){
        player.close()
        if(k==='talk')$('[data-prepare]').click()
        if(k==='own')go(1)
        return
      }
      if(k==='language'){zh=!zh;draw()}
      else if(k==='next')index++
      else if(k==='what')what=!what
      else if(k==='prev')index--
      else if(k==='recap')current=k
      else return
      paint()
    }
    document.body.append(player)
    player.showModal()
    paint()
  }
  function draw(focus){
    if(enabled&&signature(s)!==signature(history.at(-1)))history.push(s)
    const wasOpen=$('.dj-room .dg-note')?.open
    const expanded=$('.dx-calc')?.open
    const info=$('.dx-main details')?.open
    if(extra)world=deskView(id,s,t,held,step,arrow,pick)
    const hero=id==='au'?'desk':id
    const heroWidth=id==='au'?1600:1254
    room.lang=t('zh-Hant','en')
    room.innerHTML=`<div class="dx-wrap">
      <div class="dx-top"><button data-exit>← TradeRadar</button><span>TRADE<span>RADAR</span>　/　DEAL ROOM</span>
      <button data-pin aria-pressed="${!!pinned}">${pinned?t('清除對照','Clear A'):t('保留方案 A','Pin A')}</button>
      <button data-reset>${t('重新試算','Reset')}</button><button data-lang>${t('English','中文')}</button></div>
      <div class="dx-cover">
        ${extra?`<img class="dg-art" alt="" src="negotiation/${hero}-800.webp" srcset="negotiation/${hero}-800.webp 800w, negotiation/${hero}-${heroWidth}.webp ${heroWidth}w" sizes="(max-width:760px) 100vw, 840px">
        <small>${world.c.code}　/　0${markets.indexOf(id)+2}　　<span>${world.c.market} · ${t('示範','DEMO')}</span></small>
        <h1 id="dx-title" tabindex="-1" autofocus>${world.c.title}</h1>
        <p>${world.c.spec}</p>`:`<small>DXB　/　01　　<span>${t('阿聯 · 飯店工程示範','UAE · HOSPITALITY DEMO')}</span></small>
        <h1 id="dx-title" tabindex="-1" autofocus>${t('杜拜，四十公尺的走廊','The Dubai corridor')}</h1>
        <p>${t('106 公分壓紋膠面壁布　·　單色 300 卷詢單','106 cm embossed vinyl　·　300 rolls requested in one colour')}</p>`}
      </div>
      <div class="dx-sheet">
        ${enabled?modes(t,'own'):''}
        <div class="dj-room">${progress(step===0?1:step===1?2:3,zh)}
          ${step===0?caseOrigin(id,lens,zh):''}</div>
        <nav aria-label="${t('本案進度','Deal stages')}">${labels().map((name,i)=>`<button data-dx-step="${i}" ${i===step?'aria-current="step"':''}><span>0${i+1}</span>${name}</button>`).join('')}</nav>
        ${comparePanel()}
        <div class="deal-relay">${id==='uk'&&!pinned&&s.maker===0&&s.a===1&&!s.b&&!s.event&&!s.proof.length?`<button class="pre-demo" data-compare-uk>${t('試比兩種簽法','Compare approvals')}</button>`:'<span>'+ (pinned?step===0?t('下一步：比較供應方案。','Next: compare suppliers.'):t('選主案，帶去談條件。','Choose a lead plan to negotiate.'):t('保留 A，再換工廠比較。','Pin A, then switch suppliers.'))+'</span>'}
          <button data-prepare aria-haspopup="dialog">${t('帶方案去 Well Said','Take plans to Well Said')} ↗</button></div>
        <div class="dx-desk">
          <section class="dx-main">${extra?world.content:[buyer,mill,terms,release][step]()}</section>
          <aside>${extra?world.ledger:ledger()}</aside>
        </div>
        <div class="dx-foot">${t('合成示範 · 成效未驗證。條件僅供推演，未報價、未下單或核准出貨。','Simulated enquiry · Outcomes unverified. No quote, order or shipment authorised.')}
        <a class="dg-studio" href="negotiation/?lang=${t('zh','en')}&case=${id}" target="_blank" rel="noopener">${t('到《談判的第二步》另練一輪','Open a separate counteroffer drill')} ↗</a></div>
      </div></div>`
    const route=step===0?1:step===1?2:3
    // Keep the same meeting entry. If terms fail, lead with the obstruction and a route to alternatives.
    const obstacle=enabled&&step>0&&gate(id,s,t)
    if(obstacle){
      const button=$('[data-tp=beyond]')
      button.dataset.blocked='true'
      button.textContent=t('另找出路 →','Find another way →')
      button.title=obstacle
    }
    const host=document.createElement('div')
    $('.dj-room').append(host)
    const now=world?.summary??summary(s)
    const figure=plan=>metricLabel(id,plan.amount,t,true)
    const contactName=extra?world.c.buyer:'Layla Haddad'
    const firm=extra?world.c.firm:'Dune Meridian'
    const a=pinned?summary(pinned):null
    caseNote(host,{id,stage:route,zh,identity:contactName,headline:(a?'B · ':'')+figure(now)+' · '+now.status,
      action:step===0?{label:t('查看查證方法','See where to check'),find:()=>$('.dx-main details summary')}:
        step===1?{label:t('比較另一條供應路線','Compare the alternative'),find:()=>$('.dx-mills button[aria-pressed=false]')}:
        {label:t('核對帶入的方案','Check the handoff'),find:()=>$('[data-prepare]')},
      proof:note(id,route,zh),rows:[
        [t('雷達首選','Radar lead'),lens.lead||t('尚無合適對象','No match')],
        [t('模擬詢單','Practice'),firm+' · '+(extra?world.c.spec:t('106 公分壁布','106 cm wallcovering'))],
        a&&[t('保留 A','Pinned A'),a.condition+' · '+figure(a)],
        [a?t('方案 B','Plan B'):t('目前方案','Current'),now.condition+' · '+figure(now)],
        [t('下一步','Next'),step===0?t('比較兩條供應路線。','Compare both supply routes.'):t('選主案到 Well Said 談。新分頁開啟，請保留此頁。','Choose a plan for Well Said. Keep this tab open.')]
      ]})
    if(wasOpen&&focus&&!focus.includes('data-dx-step'))host.firstElementChild.open=true
    if(expanded)$('.dx-calc').open=true
    if(info&&$('.dx-main details'))$('.dx-main details').open=true
    if(focus)$(focus)?.focus({preventScroll:true})
  }
  function go(i){
    step=i
    draw('[data-dx-step="'+i+'"]')
    room.scrollTop=0
  }
  function handover(){
    const d=document.createElement('dialog')
    d.className='dx-memo'
    d.setAttribute('aria-labelledby','dx-label')
    d.innerHTML=`<h2 id="dx-label" tabindex="-1" autofocus>${t('這一單，下一位接手','Deal handover')}</h2><textarea readonly aria-labelledby="dx-label"></textarea>
      <div role="status"></div><button data-copy>${t('複製交接單','Copy handover')}</button><button data-close>${t('回到本案','Back to case')}</button>`
    room.append(d)
    const field=d.querySelector('textarea')
    field.value=[extra?world.memo():memo(),comparison].filter(Boolean).join('\n\n')
    d.querySelector('[data-copy]').onclick=async()=>{
      try{await navigator.clipboard.writeText(field.value);d.querySelector('div').textContent=t('已複製','Copied')}
      catch{field.focus();field.select();d.querySelector('div').textContent=t('請手動複製選取文字。','Copy the selected text manually.')}
    }
    d.querySelector('[data-close]').onclick=()=>d.close()
    d.onclose=()=>d.remove()
    d.showModal()
    field.scrollTop=0
  }
  room.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const d=b.dataset
    if(d.tp==='beyond')return decision(false,undefined,!!d.blocked)
    if(d.tp==='own')return go(1)
    if(d.tp)return play(d.tp)
    if('compareUk' in d){
      pinned=s;s=change(id,s,'maker',1);go(1);return
    }
    if('prepare' in d)return prepare(room,id,zh,s,pinned,{source:lens.lead,held,alternate:!!s.contact})
    if('exit' in d)return room.close()
    if('lang' in d){zh=!zh;return draw('[data-lang]')}
    if('pin' in d){pinned=pinned?null:s;return draw('[data-pin]')}
    if('reset' in d){s=start();history=[s];cache={};player.lesson=undefined;pinned=null;return go(0)}
    if('next' in d)return step===3?handover():go(step+1)
    if('dxStep' in d)return go(+d.dxStep)
    if(d.pick){
      s=extra?change(id,s,d.pick,+d.value):revise(s,d.pick,+d.value)
      draw(d.pick==='fault'?'[data-pick="fault"]':`[data-pick="${d.pick}"][data-value="${d.value}"]`)
    }
  }
  room.onchange=e=>{
    const k=e.target.value
    if(extra&&['0','1','2'].includes(k)){s=change(id,s,'proof',+k);draw('input[value="'+k+'"]');return}
    if(checks.includes(k)){s=revise(s,'proof',k);draw('input[value="'+k+'"]')}
  }
  room.onclose=()=>{player.remove();room.remove()}
  document.body.append(room)
  draw()
  room.showModal()
  if(mode==='director'){
    import('./art-deal.js?v=auto').then(({direct})=>{
      if(room.open)direct(id,lens,zh,(lang,pick)=>{zh=lang;draw();decision(true,pick)},lang=>{zh=lang;draw();play('guide')})
    }).catch(()=>{if(room.open)play('guide')})
  }
  if(mode==='beyond')decision()
  if(enabled&&['story','guide'].includes(mode))play(mode)
}
