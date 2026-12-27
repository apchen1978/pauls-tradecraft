import {ranges,evaluate,products} from './terms.js?v=auto'
import {brief} from './briefs.js?v=auto'

export function describe(row,t){
  const {caseId:id,mode,value}=row
  const c=brief(id,t),r=evaluate(id,mode,value,t)
  return [t(...products[id]),c.modes[mode],c.slider+' '+value+c.unit,r.label+' '+r.metric,r.delta].join(' · ')
}

export function sceneHtml(id,c,t){
  const range=ranges[id]
  const labels=[t('來信要點','Request'),t('仍待確認','Open points'),t('要防的風險','Exposure')]
  return `<section class="hero">
    <img src="${id}-800.webp" srcset="${id}-800.webp 800w, ${id}-1254.webp 1254w" sizes="(max-width: 1280px) 100vw,1240px" width="1254" height="416" alt="">
    <div class="hero-text">
      <small>${c.city.toUpperCase()}　 /　 ${t(...products[id])}</small>
      <h1>${t('談判的第二步','The Counteroffer')}</h1>
      <p>${c.hook}</p>
    </div>
  </section>
  <div class="facts">
    ${c.facts.map(([k,v])=>`<span>${k} <b>${v}</b></span>`).join('')}
    <small>${t('合成示範 · 成效未驗證','Simulation · Outcomes unverified')}</small>
  </div>
  <div class="spread">
    <section class="inbox">
      <small>01　/　${t('買方來信','BUYER MESSAGE')}</small>
      <div class="buyer"><img id="face" width="68" height="68" src="../${c.face}-neutral-480.webp" alt=""><div><h2>${c.buyer}</h2><p>${c.firm}　·　${t('模擬買家','Simulated buyer')}</p></div></div>
      <blockquote lang="en">“${c.mail}”</blockquote>
      ${t('<p class="translation">'+c.zh+'</p>','')}
      <div class="analysis">
        <h3>${t('AI 讀信筆記','AI reading notes')} <span>${t('預寫示範','Scripted example')}</span></h3>
        <dl>${c.notes.map((note,i)=>`<div><dt>${labels[i]}</dt><dd>${note}</dd></div>`).join('')}</dl>
      </div>
      <div class="row letter-links"><button id="asWritten">${t('按來信試算','Try the request')}</button>
        <a href="#practice" class="text-link">${t('練習一句追問','Practise a follow-up')} ↓</a></div>
    </section>
    <section class="ledger scenario">
      <small>02　/　${t('獨立情境試算','SCENARIO LAB')}</small>
      <h2>${c.title}</h2>
      <p class="sub">${c.intro}</p>
      <div class="modes" role="group" aria-label="${c.title}">${c.modes.map((title,i)=>`<button data-mode="${i}">${title}</button>`).join('')}</div>
      <div class="slide"><label for="recovery">${c.slider}</label><output id="percentage" for="recovery"></output>
        <input type="range" id="recovery" min="${range.min}" max="${range.max}" step="${range.step}">
        <div>${c.stops.map(v=>`<button data-val="${v}">${v}${c.unit}</button>`).join('')}</div>
      </div>
      <div class="outcome" id="outcome" role="status"></div>
      <div id="comparison"></div>
      <p id="lesson"></p>
      <div class="row"><a class="primary" href="#practice">${t('用一句話談條件','Practise my question')} ↓</a>
        <button id="reset">${t('重設試算','Reset figures')}</button></div>
    </section>
  </div>`
}

export function showFigures(id,c,mode,value,t){
  const r=evaluate(id,mode,value,t)
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(+b.dataset.mode===mode))
  for(const b of document.querySelectorAll('[data-val]'))b.setAttribute('aria-pressed',String(+b.dataset.val===value))
  const slider=document.getElementById('recovery')
  slider.value=value
  slider.setAttribute('aria-valuetext',value+c.unit)
  document.getElementById('percentage').textContent=value+c.unit
  document.getElementById('outcome').innerHTML=`<div><span>${r.label}</span><strong>${r.metric}</strong></div><div><b>${r.delta}</b><p>${r.math}</p></div>`
  document.getElementById('comparison').innerHTML=r.rows.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')
  document.getElementById('lesson').textContent=r.lesson
}

export function match(c,question){
  const q=question.trim()
  if(!q)return 'empty'
  if(/we (?:guarantee|confirm|promise)|no problem|我們保證|沒問題|我方承諾/i.test(q))return 'promise'
  const exact=c.lines.findIndex(line=>line[2]===q)
  const i=exact>=0?exact:c.lines.findIndex(line=>line[1].test(q))
  return i<0?'unsure':String(i)
}

export function respond(c,reply,box,t){
  const line=c.lines[Number(reply)]
  const face=reply==='promise'?'skeptical':line?'open':'neutral'
  const img='../'+c.face+'-'+face+'-480.webp'
  document.getElementById('face').src=img
  if(!reply)return
  if(reply==='empty'||reply==='unsure'){
    box.textContent=reply==='empty'?t('請先輸入一句追問。','Write a question first.'):t('這句超出預演範圍。請參考範例問法，或自己記下判斷。','Outside this rehearsal. Try a sample question or write your own rule.')
    return
  }
  const en=line?line[3]:'Is that approved? Can I share it with my team?'
  const cn=line?line[4]:'已經核准了嗎？我可以轉告團隊嗎？'
  const tip=line?line[6]+' '+line[7]:t('這句可能被視為承諾。先確認權限，再改寫成有條件的提案。','This could sound binding. Check authority and rephrase it as a conditional offer.')
  box.innerHTML=`<div class="reply"><img src="${img}" width="54" height="54" alt=""><div><b>${c.buyer} · ${t('模擬回應','Simulation')}</b><p lang="en">${en}</p>${t('<p>'+cn+'</p>','')}</div></div><p>${tip}</p>`
}

export function promptFor(c,t){
  return [t('模擬英文談判。請扮演買方 ','Rehearse in English as the buyer ')+c.buyer+'.',
    c.mail.replaceAll(/<\/?mark>/g,''),c.intro,
    t('等我追問，用一句英文回答，再以教練身分指出以下缺口及可能的過度承諾。','Wait for my question. Reply in one sentence, then coach me on the following gap and any premature commitments.'),
    c.notes[1],t('試算僅是假設。未知項保持待核，不代為承諾或發信。','Treat figures as hypothetical. Keep unknowns open. Do not commit or send.')].join('\n')
}
