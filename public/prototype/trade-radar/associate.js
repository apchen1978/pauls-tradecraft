import { sampleTerms } from './freight.js'
import { compare, defaults, routes } from './supply.js'

const labChapter='#company-context-kit'

// Scripted replies and a temporary manager policy. Nothing is sent or saved.
export function associate(host, zh, state, lead) {
  const t=(cn,en)=>zh?cn:en
  const action=(key,text,cls='')=>`<button type="button" data-day="${key}" class="${cls}">${text}</button>`
  const [primary,backup]=compare(defaults,routes).filter(r=>!r.gaps.length)
  const usd=n=>'US$'+n.toFixed(2)
  const terms=`${defaults.moq} ${t('件起','min.')} · ${usd(defaults.price)} ${t('出廠價','EXW')} · ${defaults.days} ${t('天','days')}`
  const {cost,freight,count,budget}=sampleTerms
  const options={
    verify:{
      title:t('先確認誰能批樣','Verify the approver first'),
      rule:t('先確認能否直接採購、誰能批樣、何時選品。缺一項就先提供電子型錄，三項齊全再提一件現貨送審。','Offer a digital catalogue until direct buying authority, sample approver and review date are confirmed. Then propose one stock sample for approval.'),
      units:1
    },
    pair:{
      title:t('只借兩款，先談歸還條件','Lend two, subject to return terms'),
      rule:t('先核對批樣人。最多借兩款，先談妥歸還日、往返運費與損壞責任。','Identify the reviewer. Lend at most two styles after agreeing on the return date, shipping both ways and damage liability.'),
      units:2
    },
    review:{
      title:t('整套送審，由我決定是否破例','Bring the full set to me for review'),
      rule:t('整套免費樣須列明用途、預計訂量、評選日期與我方支出，逐案交我審核。','Bring me the purpose, expected quantity, review date and cost of every full-set request for an individual decision.'),
      units:count
    }
  }
  const rule=options[state.pick]
  const step=state.phase
  const stage=['08:45','09:00','09:10','DAY 02'][step]
  const chapter=[t('交辦','ASSIGN'),t('晨報','BRIEF'),t('覆核','REVIEW'),t('再驗一次','RETEST')][step]
  const h=(title)=>`<h1 tabindex="-1">${title}</h1>`
  const file=`<details class="day-file"><summary>${t('查看助理的工作依據','Inspect the working context')}</summary>
    <dl><dt>${t('公司背景','Company')}</dt><dd>${t('有現成版型的小型出口商，先爭取一張能交付的試單。','A small exporter wants a feasible trial order using an existing design.')}</dd>
    <dt>${t('產品資料','Product')}</dt><dd>${t('筆電背包，可加印標誌。','Laptop backpack with optional branding.')} ${terms}</dd>
    <dt>${t('客戶紀錄','Account')}</dt><dd>${t('示範名單未見成交紀錄，先按新客處理。','No prior order shown in the sample file. Treat as a new account.')}</dd>
    <dt>${t('工作規則','Policy')}</dt><dd>${t('每案先墊上限 US$50。超額送審。助理只準備建議，不能自行聯絡或寄件。','Escalate outlays above US$50. Prepare recommendations only. No outreach or shipments.')}</dd></dl></details>`
  let content
  if(step===0){
    content=`${h(t('今天，部門來了一位<br>AI 海外業務夥伴。','Meet your new<br>AI sales partner.'))}
      <p>${t('你帶海外業務團隊。新同事已讀過公司資料、產品條件和寄樣規則。今天，你只交代一句話。','You lead export sales. Your assistant has the company brief, product sheet and sample policy. Give one assignment.')}</p>
      <blockquote>${t('「這款背包，哪個海外市場值得先試？幫我找出第一個該問的人。」','“Where should we try selling this backpack first, and who should we speak to?”')}</blockquote>
      ${action('brief',t('交辦，看看助理怎麼做 →','Give the brief →'),'day-primary')}${file}`
  }else if(step===1){
    content=`${h(t('先查新加坡。<br>六款樣品，先別寄。','Start in Singapore.<br>Hold the six samples.'))}
      <p>${t(`先找 ${lead.name} 的禮贈品採購主管。兩地條件都符合，新加坡試單假設 ${primary.qty} 件，比阿聯的 ${backup.qty} 件更容易小量起步。`,`Ask for the gift category buyer at ${lead.name}. Both routes fit. Start with the smaller trial of ${primary.qty} units in Singapore versus ${backup.qty} in the UAE.`)}</p>
      <details class="day-file"><summary>${t('助理查了什麼？','What did the assistant check?')}</summary>
      <ol><li>${t('供貨','Supply')} · ${terms}</li><li>${t('通路上限','Route limits')} · SG ${usd(primary.cap)} / ${primary.days}d · UAE ${usd(backup.cap)} / ${backup.days}d</li>
      <li>${t('型錄與同業名錄','Catalogue and directory')} · ${lead.observation[zh?1:0]}</li>
      <li>${t('名錄沒有列出誰能引進新工廠，買方預算也還待核。','Supplier approval and budget are unverified.')}</li></ol></details>
      <blockquote><b>${lead.name} · ${t('模擬來信','Simulated email')}</b>${t('「可以把六款都免費寄來嗎？我們想先看看。」','“Could you send all six styles for free? We’d like to take a look.”')}</blockquote>
      <div class="day-sum">${t('樣品','Samples')} ${count} × $15 ＋ ${t('運費','freight')} $${freight} <b>${usd(count*cost+freight)}</b></div>
      <p>${t('超出示範額度 US$130。建議先問誰批樣、哪天選品。你怎麼回覆助理？','US$130 over the example limit. Ask who approves samples and when. What would you tell your assistant?')}</p>
      ${Object.entries(options).map(([key,o])=>action(key,o.title+' →','day-option')).join('')}`
  }else if(step===2){
    content=`${h(t('下次也這樣處理嗎？','Use this rule next time?'))}
      <p>${t('你選了','Your call')} · <b>${rule.title}</b></p>
      <blockquote><b>${t('助理反問','Your assistant asks')}</b>${t('「如果對方願付運費，卻沒說誰批樣，我可以直接安排嗎？」','“If they pay shipping but won’t name the approver, can I send the samples?”')}</blockquote>
      <p>${t('建議補上這條規則','Proposed rule')}</p>
      <div class="day-rule">${rule.rule} ${t('運費到付不等於採購授權。任何寄件仍須由人核准。','Freight collect does not establish purchasing authority. A person must authorize every shipment.')}</div>
      ${action('accept',t('本次演練採用，試下一封信 →','Apply for this exercise →'),'day-primary')}
      ${action('decline',t('不採用，沿用原規則','Keep the original policy'),'day-option')}`
  }else{
    const units=state.accepted?rule.units:count
    const amount=units*cost
    const result=!state.accepted?t('沿用原規則。運費由買方出，六款仍超出額度，送主管覆核。','Original policy. Even with freight covered, the set exceeds the limit. Escalate.'):
      state.pick==='verify'?t('先傳電子型錄，現在支出 US$0。問清批樣人和日期後，再評估一件現貨。','Offer a catalogue. Spend US$0 now. Verify the approver and date before considering a stock sample.'):
      state.pick==='pair'?t('兩款在額度內。仍缺批樣人、歸還日和退回運費安排，暫不寄出。','Two fit the limit. The approver, return date and return freight are unresolved. Hold shipment.'):
      t('整套仍超額。用途、預計訂量和評選日期未齊，先補件，再交主管審核。','The set still exceeds the limit. Collect purpose, volume and review date before escalating.')
    content=`${h(t('客戶願付運費了。','They’ll pay shipping.'))}
      <blockquote><b>${lead.name} · ${t('次日模擬回信','Next simulated reply')}</b>${t('「國際運費走我們的帳號，六款今天能出嗎？」','“Use our courier account. Can all six go out today?”')}</blockquote>
      <p>${t('假設已確認到付。若按原要求寄六款，我方仍負擔 US$90。','Assume freight collect is confirmed. All six would still cost us US$90.')}</p>
      <div class="day-rule"><b>${state.accepted?t('套用你核准的規則','Your approved rule'):t('沿用原規則','Original policy')} · ${t('樣品成本試算','Sample cost')} ${units} × $15 = $${amount}</b>${result}</div>
      ${state.accepted && state.pick==='verify' ? handoff(t,cost,budget) : ''}
      <p>${t('交給下一位同事的工作指令 · 可改寫','Edit the handoff for the next rep')}</p>
      <textarea aria-label="${t('工作交代','Reusable brief')}" rows="5" maxlength="2000"></textarea>
      ${action('copy',t('複製工作指令','Copy handoff'),'day-primary')}<span role="status"></span>
      ${action('back',t('換一條規則再測','Test another rule'),'day-option')}
      <a class="day-lab" href="/ai-lab/?lang=${zh?'zh':'en'}${labChapter}" target="_blank" rel="noopener">
        <span>AI LAB · ${t('另開分頁','NEW TAB')}</span>
        <strong>${t('上班前，你會先給 AI 哪些公司資料？','What company context should you give an AI assistant?')} ↗</strong>
      </a>`
  }
  host.innerHTML=`<div class="day-board">
    <div class="day-product"><div class="day-mark">TRADERADAR　/　PAUL × AI</div>
    <img src="backpack-800.webp?v=5" alt="${t('有白馬徽章與折傘側袋的琥珀色筆電背包','Amber laptop backpack with a white horse emblem and a side pocket holding a folding umbrella')}" width="800" height="800">
    <div class="day-spec"><b>${t('旅行背包　／　企業禮贈品','Travel backpack · Corporate gifts')}</b>${terms}</div></div>
    <section class="day-content"><div class="day-line"><b>${stage}　/　${chapter}</b>${step?action('reset',t('重新開始','Restart')):''}</div>
      ${content}
    </section>
    </div><div class="day-foot">${t('情境演練 · 合成資料與預寫對話，無即時 AI 或搜尋。選擇只在本頁生效。','Simulation · Synthetic data and scripted dialogue. No live AI or search. Choices last on this page only.')}</div>
    <div class="day-links"><button data-co="start">${t('幕後 · Paul 怎麼教 AI 找買家','Behind the scenes · How Paul briefs AI')}</button>
    <button data-case="replay">${t('試做自己的寄樣規則','Design your sample policy')}</button>
    <button data-case="help">${t('使用導覽','Guide')}</button><button data-case="desk">${t('直接進工作台 →','Open workspace →')}</button></div>`
  if(step!==3)return
  const check=host.querySelector('#handoff-check')
  if(check){
    const controls=check.querySelectorAll('button')
    const answers=check.querySelectorAll('[data-answer]')
    controls.forEach((button,i)=>{
      button.onclick=()=>{
        controls.forEach((choice,j)=>choice.setAttribute('aria-pressed',String(i===j)))
        answers.forEach((answer,j)=>{answer.hidden=i!==j})
      }
    })
  }
  const box=host.querySelector('textarea')
  const draftKey=[state.accepted?state.pick:'original',zh].join('-')
  box.value=state.drafts[draftKey]??[
    t('替現有筆電背包研究海外禮贈品買家，先評估 100 件試單。區分本地印刷和直接採購，列出證據與未知。','Research gift buyers for a 100-unit laptop backpack trial. Separate printing from direct buying. Report evidence and gaps.'),
    t('每案先墊上限 US$50，超額須送審。','Escalate any outlay above US$50.'),
    state.accepted?rule.rule:'',
    t('運費到付不能證明採購權。只提建議，不自行聯絡、寄樣或承諾。','Freight collect does not prove authority. Advise only. Never contact, ship or commit on my behalf.')
  ].filter(Boolean).join('\n')
  box.oninput=()=>{state.drafts[draftKey]=box.value;host.querySelector('[role=status]').textContent=''}
}

// Compare two policies on one unchanged request, then add the missing evidence.
function handoff(t,cost,budget){
  const cases=[
    [t('原額度','Limit only'),
      t(`US$${cost} 低於 US$${budget}。費用過關，但原規則沒說要先問誰。仍須由人核准寄件。`,`US$${cost} is below US$${budget}. The limit says nothing about who can buy. A person must still approve shipment.`)],
    [t('新規則','New rule'),
      t('先準備電子型錄，支出 US$0。請買家確認能否直接向新廠採購、由誰批樣、何時選品。','Prepare a digital catalogue. Spend US$0. Ask about direct purchasing, who approves samples and when the review takes place.')],
    [t('補齊資料','With proof'),
      t(`買家已確認能直採，採購主管下週三批樣。可提一件現貨送審，列明我方負擔 US$${cost}。等主管核准再寄。`,`The buyer confirms direct sourcing. The purchasing lead reviews samples next Wednesday. Request approval for one US$${cost} sample. Wait for a manager before shipping.`)]
  ]
  return `<section id="handoff-check" aria-labelledby="handoff-title">
    <h2 id="handoff-title">${t('第三封信，換同事接手','A colleague takes the third email')}</h2>
    <p>${t('「改寄黑色一款就好，運費到付，今天能出嗎？」','“Just one black sample, freight collect. Can it go out today?”')}</p>
    <p class="handoff-price">${t('我方樣品成本','Our sample cost')} · US$${cost}　/　${t('模擬來信','Simulated email')}</p>
    <div class="handoff-controls" role="group" aria-labelledby="handoff-title">
      ${cases.map(([label],i)=>`<button type="button" aria-pressed="${i===1}">${label}</button>`).join('')}
    </div>
    <div aria-live="polite" aria-atomic="true">${cases.map(([,answer],i)=>`<p data-answer ${i===1?'':'hidden'}>${answer}</p>`).join('')}</div>
  </section>`
}
