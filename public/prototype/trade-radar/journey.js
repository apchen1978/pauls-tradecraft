import { markets, scenarioBuyers, mock } from './providers.js?v=10'

const creek = await mock.enrichment.company(scenarioBuyers.ae)

const sg=markets.find(m=>m.id==='sg')
let step=0, lead=0, askBuyer=true
export function restart(){step=0;lead=0;askBuyer=true}

export function journey(el,zh,offer,rows,apply,notify){
  const t=(cn,en)=>zh?cn:en
  const tr=pair=>pair[zh?0:1]
  const route=rows?.find(r=>!r.gaps.length)
  const labels=zh?['產品','用途','通路','買家','證據','行動']:['Product','Use','Channel','Buyer','Evidence','Act']
  const button=(key,text,active)=>`<button data-move="${key}" ${active===undefined?'':'aria-pressed="'+active+'"'}>${text}</button>`
  const costs=rows?`${offer.moq} ${t('件起','min.')} · US$${offer.price} ${t('出廠價','EXW')} · ${offer.days} ${t('天','days')}`:''
  if(!route && step)restart()
  const steps=labels.map((label,i)=>`<li><button type="button" data-move="step${i}" ${i===step?'aria-current="step"':''} ${i>0&&!route?'disabled':''}><span class="step-number" aria-hidden="true">${i+1}</span><strong>${label}</strong></button></li>`).join('')
  let title, body='', action=''
  const lot=route?.qty
  const location=route?tr(route.market):''
  const audited=route?.id==='audit'
  const singapore=route?.id==='sg'
  const use=singapore?t('企業新人禮','staff welcome kits'):
    audited?t('須驗廠的企業背包採購','a corporate backpack order requiring a factory audit'):
    t('目錄外客製背包採購','a custom backpack order outside the catalogue')
  const prospects=singapore?[0,1].map(i=>[sg.names[i],sg.notes[i][zh?1:0]]):[
    [creek.name,audited?t('採購手冊列有背包和驗廠流程，未列接受的報告。','The buying guide lists backpacks and audits, but no accepted reports.'):t('企業禮品目錄接受目錄外背包詢價，未說明誰向工廠下單。','The catalogue invites custom backpack requests. It does not name the buyer.')],
    ['Palm Press',t('可在現貨背包上印製標誌，未列海外採購服務。','Offers logo printing on stock bags. Overseas sourcing is unlisted.')]
  ]
  const [name,proof]=prospects[lead]
  const gap=lead?t('加印標誌只證明有加工服務。背包可能由客戶自備。','Printing is a service. The client might supply the bags.'):
    audited?t('有驗廠流程，還需要確認報告是否適用。','An audit process does not establish that your report qualifies.'):
    singapore?t('型錄有背包，但看不出經銷商能否直接向海外工廠訂 100 件。','The catalogue lists backpacks. Can this distributor order 100 units directly from an overseas factory?'):
    t('接受目錄外詢價，仍看不出誰有權選廠、批樣。','Custom enquiries are welcome. Who can select a factory and approve samples?')
  const check=lead?t('查印刷服務條款。若空白背包由客戶自備，改查客戶的採購窗口。','Check the printing terms. If clients supply the blank bags, identify who buys for the client.'):
    audited?t(`查買方驗廠規範。確認接受 ${offer.audit}，且報告涵蓋生產工廠、仍在效期內，再談試單。`,`Check the buyer’s audit rules. Before discussing a trial, confirm that the buyer accepts ${offer.audit} and the report is current and covers the factory.`):
    singapore?t('查海外採購條款。若 100 件只適用於本地加印，先查向工廠下單的最低數量。','Check overseas sourcing terms. If 100 units applies only to local printing, find the minimum factory order.'):
    t('查目錄外採購流程。確認誰能引進新工廠、誰能批樣，再安排寄樣。','Review the custom sourcing process. Identify who approves new factories and samples before sending a sample.')
  const question=lead?t('你們自行採購空白背包，還是由客戶提供？若自行採購，誰負責選品？','Do you buy unbranded bags or does the client supply them? If you buy them, who selects the designs?'):
    audited?t(`首批 ${lot} 件，貴公司接受 ${offer.audit} 報告嗎？請問由誰確認有效期與工廠範圍？`,`For a ${lot}-unit trial, would you accept a ${offer.audit} report? Who verifies its validity and scope?`):
    t(`貴公司能向新海外工廠採購 ${lot} 件現有版型的筆電背包嗎？首批樣品由誰審批？`,`Can you source ${lot} laptop backpacks in an existing design from a new overseas factory? Who approves the first sample?`)
  switch(step){
    case 0:
      title=t('這只背包，第一單賣去哪裡？','Where could this backpack sell first?')
      body=t('一家工廠有現成的筆電背包版型，可以加印企業標誌。你接手海外業務，先選一組能承諾的供貨條件。','Your factory has a laptop backpack ready for a company logo. Pick the terms you can offer for a first order.')
      action=`<div class="lots">${[t('小量 100 件','100 units'),t('量產 500 件','500 units'),t('500 件＋驗廠','500 + audit')].map((s,i)=>button('lot'+i,s,apply.matches(i))).join('')}</div>
        <div class="terms">${costs} ${audited?'· '+offer.audit:''}</div>`
      if(!route)action+=`<p role="status">${rows?t('沒有通路符合假設。請先調整下方試算。','No route fits. Adjust the simulator below.'):t('請先補齊下方供貨條件。','Complete the supply terms below.')}</p>`
      break
    case 1:
      title=t(`先看${location}，為什麼？`,`Why start with ${location}?`)
      body=t(`以${use}為例，先比訂量、單價、交期與驗廠。能做的訂單中，先試數量較少的，同量再選限制較少的。`,`For ${use}, check quantity, price, lead time and audits. Prefer the smallest feasible trial, then fewer restrictions.`)
      body+= ' '+t(`這次供貨：${costs}。以下是示範上限。`,`Your offer: ${costs}. Trial limits below.`)
      action=rows.map(b=>`<div class="line"><span>${tr(b.market)} · ${tr(b.name)}<small>${b.qty} ${t('件','units')} · US$${b.cap} · ${b.days} ${t('天','days')}</small></span><b>${b.gaps.map(k=>({moq:t('起訂量過高','MOQ too high'),price:t('超出預算','Over budget'),days:t('交期太長','Too slow'),audit:t('驗廠待核','Audit open')})[k]).join(' / ')||(b===route?t('優先查證','First check'):t('可備選','Alternative'))}</b></div>`).join('')
      break
    case 2:
      title=t('誰會採購整批背包？','Who orders the bags?')
      body=singapore?t(`想像一家企業要準備 ${lot} 份新人禮。`,`Imagine a company ordering ${lot} onboarding kits.`):
        audited?t(`想像買方要採購 ${lot} 件背包，但新供應商須先通過驗廠。`,`Imagine an order for ${lot} backpacks that requires a factory audit before a new supplier can qualify.`):
        t(`想像買方要訂 ${lot} 件加印標誌的背包，但現有型錄沒有合適的款式。`,`Imagine an order for ${lot} branded backpacks when none of the catalogue designs fit.`)
      body+=' '+t(`沿著這筆訂單往回找，先看${location}的「${tr(route.name)}」通路。`,`Trace the order back through ${location} · ${tr(route.name)}.`)
      action=`<div class="note">${tr(route.fact)}</div>`
      break
    case 3:
      title=t('兩條線索，你會先查哪家？','Which lead would you check first?')
      body=t(`從「${location} × ${tr(route.name)} × 筆電背包」找到兩張示範資料卡。選一家，看現有證據能支持什麼。`,`Two sample leads for ${location} × ${tr(route.name)} × laptop backpacks. Pick one to examine the evidence.`)
      action=prospects.map(([n,p],i)=>button('lead'+i,`<b>${n}</b>${p}`,i===lead)).join('')
      break
    case 4:
      title=t('能接單，就會向你下單嗎？','Who actually places the order?')
      body=name+' · '+t('研究線索，尚非正式候選 · 買方 SKU 未知','Research lead only · Buyer SKU unknown')+' · '+proof
      action=`<div class="note">${t('適配','Fit')} · ${tr(route.name)} — ${gap}<br>${t('證據可信度有限 · 採購意願未知。','Limited confidence · Buying intent unknown.')}</div>
        <div class="lots">${button('ask',t('先問採購條件','Check sourcing'),askBuyer)}${button('hold',t('暫緩，先補證據','Hold for evidence'),!askBuyer)}</div>`
      break
    case 5:
      title=askBuyer?t('談試單前，先問清楚。','What to ask before a trial order'):t('先查清楚，再決定是否聯絡。','Check this before reaching out.')
      body=`${name} · ${location} · ${lot} ${t('件試單假設','units assumed')} · ${t('採購意願未知','Intent unknown')}`
      action=`<div class="note" id="takeaway">${askBuyer?question:check}</div>
        ${button('copy',askBuyer?t('複製問題','Copy question'):t('複製查證事項','Copy research note'))}
        <p class="future">${t('本次為合成資料示範。供貨條件符合試單假設，買方是否接受新供應商仍待查證。','Synthetic example. The offer fits the trial assumptions. Whether the buyer accepts new suppliers remains open.')}</p>`
  }
  const manifest=step?`<div class="manifest"><small>${t('試單推演','TRIAL BRIEF')}　/　${singapore?t('新加坡','SG'):t('阿聯','AE')}</small>
      <b>${step>=4?name:location+' · '+tr(route.name)}</b>
      <div>${lot} × US$${offer.price}　/　${offer.days} ${t('天','days')}</div>
      <strong>${step>=4?location+' · ':''}US$${(lot*offer.price).toLocaleString('en-US',{maximumFractionDigits:2})} ${t('出廠價','EXW')}</strong></div>`:''
  el.innerHTML=`<ol class="journey-steps" aria-label="${t('推演步驟','Walkthrough steps')}">${steps}</ol><div class="scene">
    <div class="pack ${step?'inflight':''}"><img src="backpack-1200.webp?v=5" srcset="backpack-800.webp?v=5 800w, backpack-1200.webp?v=5 1200w" sizes="(max-width:800px) 260px, 430px" width="1200" height="1200" alt="${t('有白馬徽章與折傘側袋的琥珀色旅行背包','Amber travel backpack with a white horse emblem and a side pocket holding a folding umbrella')}">${manifest||`<span>${t('旅行背包','TRAVEL PACK')}</span>`}</div>
    <div class="brief"><small>${t('旅行背包  /  示範','TRAVEL BACKPACK  /  DEMO')}　${step+1} / 6</small>
    <h2 tabindex="-1">${title}</h2><p>${body}</p>${action}
    <div class="advance">${step?button('back','← '+t('上一步','Back')):''}
    ${route?button('next',step===5?t('換條件再試 ↻','Start over ↻'):t('下一步 · ','Next · ')+labels[step+1]+' →'):''}
    ${step===0?button('edit',t('自訂條件','Edit terms')):''}</div></div></div>`
  // Lets the page open the buyer list once the walkthrough reaches step 4 (Buyer).
  el.dispatchEvent(new CustomEvent('journey-step',{bubbles:true,detail:step}))
  el.onclick=async e=>{
    const key=e.target.closest('button')?.dataset.move
    if(!key)return
    if(key==='copy'){
      const text=el.querySelector('#takeaway')
      try{await navigator.clipboard.writeText(t('示範 · ','Demo · ')+name+' · '+location+'\n'+text.textContent);notify(t('已複製，未發送','Copied, not sent'))}
      catch{window.getSelection().selectAllChildren(text);notify(t('請手動複製','Copy the selected text'))}
      return
    }
    if(key==='edit'){document.querySelector('#moq').focus();return}
    const jump=/^step[0-5]$/.test(key) ? Number(key.slice(-1)) : null
    if(jump!==null && (jump===step || (jump>0 && !route)))return
    const move=jump!==null||key==='back'||key==='next'
    if(key.startsWith('lot'))apply.choose(Number(key.slice(-1)))
    else {
      if(key.startsWith('lead')){lead=Number(key.slice(-1));askBuyer=true}
      else if(key==='ask'||key==='hold')askBuyer=key==='ask'
      else if(jump!==null)step=jump
      else if(key==='back')step=Math.max(0,step-1)
      else if(key==='next' && route){if(step===5)restart();else step++}
      else return
      journey(el,zh,offer,rows,apply,notify)
    }
    const root=document.querySelector('#journey')
    const target=root.querySelector(move?'h2':'[data-move="'+key+'"]')
    target?.focus({preventScroll:true})
    if(move)root.scrollIntoView({block:'nearest'})
  }
}
