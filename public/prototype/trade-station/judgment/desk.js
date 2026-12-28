import { judgmentCase, verdict } from './cases.js?v=auto'

// Keep only the published sample, captured before a relay, quote edits or a restored lot.
// No private case, selected supplier, payment or approval enters this exercise.
const published=new Map()
export function rememberExercise(c){
  published.set(c.id,structuredClone(c))
}

const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function addExercise(element,id,zh){
  const sample=published.get(id)
  if(!sample)return
  const exercise=judgmentCase(sample,zh)
  if(!exercise)return
  const button=document.createElement('button')
  button.type='button'
  button.className='challenge-start'
  button.setAttribute('aria-haspopup','dialog')
  button.innerHTML=`<small>${zh?'換你判斷':'Your call'}</small><strong>${esc(exercise.question)}</strong><span>${zh?'看反例':'Test a case'} ↗</span>`
  button.onclick=()=>play(exercise,zh)
  element.after(button)
  const entry={
    'ae-wallpaper':['hotel-story','wallpaper-seven-days','inspection','飯店開幕倒數七天','Seven days to opening'],
    'us-carryon':['carry-on-story','carry-on-service','01-wheel','兩美元的輪子','The two-dollar wheel'],
    'us-tools':['tools-story','tools-us-deal','call','五五分，分的是哪一筆？','Half of which duty?']
  }[id]
  if(!entry)return
  const [className,folder,art,cn,en]=entry
  const story=document.createElement('a')
  story.className='case-story '+className
  story.href=`../${folder}/?lang=${zh?'zh':'en'}`
  story.target='_blank'
  story.rel='noopener noreferrer'
  story.innerHTML=`<img width="88" height="62" loading="lazy" alt="" src="../${folder}/${art}-800.webp">
    <span><small>${zh?'進階案例 · 五幕演練':'Advanced · Five acts'}</small>
    <strong>${zh?cn:en}</strong></span><b>↗</b>`
  button.after(story)
}

function play(x,zh){
  const t=(cn,en)=>zh?cn:en
  const dlg=document.createElement('dialog')
  dlg.className='challenge'
  dlg.setAttribute('aria-labelledby','challenge-title')
  const get=selector=>dlg.querySelector(selector)
  const stages=[t('原條件','Original'),t('反例','Counterexample'),t('再談一次','Revised')]
  const rules=[t('先交人覆核','Review the numbers first'),x.rule]
  const labels={
    hold:t('暫緩，先重談','Hold and renegotiate'),
    check:t('待補證據','Evidence needed'),
    review:t('送人工覆核','Human review')
  }
  const responses=[t('待覆核','Pending review'),t('記下，先補證據','Keep for verification'),t('保留原判斷','Keep my decision')]
  const base=x.rows[0]
  let first=null,index=1,rule=null,applied=null
  const evidence=t('演練用原案條件，不修改訂單。AI 文字預先撰寫。','Original sample only. No order changes. AI text is prewritten.')
  const disclosure=t('合成資料 · 成效未驗證','Sample data · Results unverified')
  const cue=t('若條件不合，先暫緩。條件合適也須人工核准。','Hold if the terms fail. Human approval is always required.')
  const head=`<div class="challenge-top"><small>${esc(x.name)}</small>
    <button type="button" data-exit aria-label="${t('關閉','Close')}">×</button></div>`
  const hero=`<div class="challenge-hero"><img src="${esc(x.image)}" width="230" height="180" alt="">
    <div><small>${esc(x.basis)}</small><h2 id="challenge-title" tabindex="-1">${esc(x.question)}</h2></div></div>`
  const foot=`<p class="challenge-foot">${disclosure} · ${evidence}</p>`
  const button=(attr,text,pressed)=>`<button type="button" ${attr} ${pressed===undefined?'':'aria-pressed="'+pressed+'"'}>${esc(text)}</button>`
  function intro(){
    dlg.innerHTML=head+hero+`<div class="challenge-body">
      <div class="challenge-fact"><span>${esc(x.measure)} · ${esc(base.title)}</span><b>${esc(base.value)}</b></div>
      <p>${esc(base.details)}</p>
      <div class="challenge-ask"><small>${t('AI 初判 · 預寫','AI DRAFT · PREPARED')}</small><p>${esc(x.draft)}</p></div>
      <h3>${t('你會先做哪一步？','What would you do first?')}</h3>
      <div class="challenge-picks">${x.choices.map((s,i)=>button('data-first="'+i+'"',s+' ↗')).join('')}</div>
      ${foot}</div>`
    dlg.scrollTop=0
  }

  function compare(){
    dlg.innerHTML=head+`<div class="challenge-body">
      <small>${t('你選了','Your call')}「${esc(x.choices[first])}」 · ${t('AI 反問（預寫）','Prepared AI challenge')}</small>
      <h2 id="challenge-title" tabindex="-1">${esc(x.challenge[first])}</h2>
      <div class="challenge-picks" role="group" aria-label="${t('比較條件','Compare terms')}">
        ${stages.map((s,i)=>button('data-scenario="'+i+'"',s,i===index)).join('')}
      </div>
      <div class="challenge-result" aria-live="polite"></div>
      <p class="challenge-ask">${esc(x.ask)}</p>
      <h3>${t('下一單，這份證據要多早查？','When should the next order require evidence?')}</h3>
      <div class="challenge-picks">${rules.map((s,i)=>button('data-rule="'+i+'"',s,false)).join('')}</div>
      <p class="challenge-help">${t('選一條，對照三種情況。兩種都不能自動放行。','Choose a rule to replay all three cases. Neither grants approval.')}</p>
      <div id="challenge-replay" aria-live="polite"></div>
      <details><summary>${t('寫下例外或請 AI 再查','Record an exception or ask another AI')}</summary>
        <label>${t('什麼條件會讓你改變決定？（選填）','What would change your mind? (optional)')}<textarea rows="2" maxlength="320" id="challenge-note"></textarea></label>
        <p>${t('複製題目到慣用的 AI 聊天室，不含你的筆記或選擇。','Copy the case to your AI chat. Your choices and notes are excluded.')}</p>
        ${button('data-copy',t('複製覆核題','Copy review prompt'))}
        <span role="status" data-copied></span>
        <textarea readonly hidden aria-label="${t('覆核題','Review prompt')}" id="challenge-prompt"></textarea>
        <label>${t('貼回一句 AI 的反例（選填，請勿填機密）','One AI objection, optional. Omit confidential details.')}<textarea id="challenge-reply" rows="2" maxlength="600"></textarea></label>
        <label>${t('如何處理？只記入下載筆記。','Your response, recorded only in the note')}<select id="challenge-response">${responses.map(r=>`<option>${r}</option>`).join('')}</select></label>
      </details>
      <div class="challenge-actions">${button('data-back',t('← 重選','← Start over'))}
      ${button('data-download disabled',t('下載判斷筆記 ↓','Download note ↓'))}</div>
      ${foot}</div>`
    refresh()
    dlg.scrollTop=0
    get('h2').focus({preventScroll:true})
  }

  function refresh(){
    const r=x.rows[index]
    const state=verdict(r,applied===1)
    for(const el of dlg.querySelectorAll('[data-scenario]'))el.setAttribute('aria-pressed',String(+el.dataset.scenario===index))
    get('.challenge-result').innerHTML=`<small>${esc(x.measure)}</small>
      <div class="challenge-values">${index?'<span>'+esc(base.value)+' → </span>':''}<b>${esc(r.value)}</b></div>
      <p>${esc(r.title)} · ${esc(r.math)}</p>
      <p>${esc(r.details)}</p>
      <strong data-state="${state}">${labels[state]}</strong>`
    for(const el of dlg.querySelectorAll('[data-rule]'))el.setAttribute('aria-pressed',String(+el.dataset.rule===rule))
    get('[data-download]').disabled=applied===null
    const area=get('#challenge-replay')
    if(rule===null){area.replaceChildren();return}
    area.innerHTML=`<div class="challenge-table">
      ${x.rows.map((item,i)=>`<div><span>${esc(item.title)}</span><b>${esc(item.value)}</b>
        <strong>${labels[verdict(item,rule===1)]}</strong></div>`).join('')}</div>
      <p>${rule===1?t('原條件改為待補證據。請先取得文件，再送審。','The original case now waits for evidence before review.'):
        t('原條件可先送審，文件仍須在承諾前核對。','The original terms can go to review. Check the documents before committing.')}</p>
      ${applied===null?button('data-apply',t('採用這條試算規則','Use this rule in the exercise')):
        button('data-undo',t('撤回規則','Withdraw rule'))}`
  }

  function prompt(){
    return [disclosure,x.name,x.question,x.basis,x.measure,...x.rows.map(r=>[r.title,r.details,r.math].join(' · ')),
      t('請獨立核算，提出會使結論翻轉的反例、缺少的證據與應該找誰。資料不足請直接指出，不代為核准。',
        'Check the figures independently. Give one reversal, the missing evidence and who should provide it. Flag insufficient inputs. Do not approve.')].join('\n')
  }

  function download(){
    const lines=[x.name+' · '+x.id+' / v1',disclosure,x.question,x.basis,x.measure,
      t('我的第一步','My first step')+' · '+x.choices[first],t('AI 反問（預寫）','Prepared AI challenge')+' · '+x.challenge[first],
      t('本次規則','Rule')+' · '+rules[applied],cue,x.ask,'',
      ...x.rows.map((r,i)=>[stages[i],r.title,r.details,r.math,r.value,labels[verdict(r,applied===1)]].join(' | ')),
      '',t('我的例外筆記（未自動執行）','Personal exception (not executed)'),get('#challenge-note').value]
    const reply=get('#challenge-reply').value.trim()
    if(reply)lines.push(t('外部反例','External objection'),reply,get('#challenge-response').value)
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')],{type:'text/plain;charset=utf-8'}))
    link.download=x.id+'-judgment-'+(zh?'zh':'en')+'.txt'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }

  dlg.onclick=async e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    const d=btn.dataset
    if('exit' in d){dlg.close();return}
    if('first' in d){first=+d.first;compare();return}
    if('back' in d){
      if((get('#challenge-note').value || get('#challenge-reply').value) && !confirm(t('清除這次筆記並重新選擇？','Clear your note and restart?')))return
      rule=applied=null;index=1;intro();get('[data-first]').focus();return
    }
    if('scenario' in d){index=+d.scenario;refresh();return}
    if('rule' in d){rule=+d.rule;applied=null;refresh();get('#challenge-replay').scrollIntoView({block:'nearest'});return}
    if('apply' in d){applied=rule;refresh();get('[data-undo]').focus({preventScroll:true});return}
    if('undo' in d){rule=applied=null;refresh();get('[data-rule]').focus();return}
    if('download' in d && applied!==null)download()
    if('copy' in d){
      try{await navigator.clipboard.writeText(prompt());get('[data-copied]').textContent=t('已複製','Copied')}
      catch{const area=get('#challenge-prompt');area.hidden=false;area.value=prompt();area.select()}
    }
  }
  dlg.oninput=e=>{if(e.target.id==='challenge-reply')get('#challenge-response').selectedIndex=0}
  dlg.onclose=()=>dlg.remove()
  intro()
  document.body.append(dlg)
  dlg.showModal()
}
