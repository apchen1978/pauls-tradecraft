import curtain from './curtain.js?v=2'
import luggage from './luggage.js?v=1'
import petbowl from './petbowl.js?v=1'
import { DIMS, verdict, play as replay, ending } from './score.js?v=2'
import { hexSvg, values, grow } from './hex.js?v=2'
import { packPrompt } from './pack.js?v=2'

const params=new URLSearchParams(location.search),$=s=>document.querySelector(s)
let zh=(params.get('lang')||navigator.language).startsWith('zh'),picks=[],at=0,before=Array(6).fill(0)
// Three buyers, one page. Each script has its own troubles; the corners and the rules are the same.
const CASES={de:curtain,us:luggage,jp:petbowl}
let CASE=CASES[params.get('buyer')]??curtain,{BUYER,STEPS,DEBT,DEBTCAUSE,END,OTHERS}=CASE,LAST=STEPS.length
const choose=k=>{CASE=CASES[k];({BUYER,STEPS,DEBT,DEBTCAUSE,END,OTHERS}=CASE);LAST=STEPS.length;picks=[];at=0;before=Array(6).fill(0)}
const play=(steps,p)=>replay(steps,p,CASE.START),gear=s=>CASE.gear(s)
const t=(a,b)=>zh?a:b,two=p=>p[zh?0:1]
const nameOf=b=>zh?b.name:b.en??b.name,TA=()=>BUYER.she?'她':'他',him=()=>BUYER.she?'her':'him',he_=()=>BUYER.she?'she':'he',his=()=>BUYER.she?'her':'his'
const BY={known:['問到的','Told'],guess:['推測的','Guess'],none:['還沒問','Not asked']}
const VERDICT={go:['積極聯絡','Go after them'],ask:['先補問，再決定','Ask more first'],hold:['先放下','Set aside for now']}
const tag=k=>`<i class="by ${k}">${two(BY[k])}</i>`
const face=(f,big)=>`<img class="face" src="${BUYER.portrait}-${f}-480.webp" ${big?`srcset="${BUYER.portrait}-${f}-480.webp 480w, ${BUYER.portrait}-${f}-800.webp 800w" sizes="(max-width:820px) 40vw, 230px"`:''} alt="${nameOf(BUYER)}" width="480" height="480">`
const bubble=(f,line)=>`<div class="he">${face(f,1)}<div><b>${nameOf(BUYER)}</b><p>${two(line)}</p></div></div>`

const nav=s=>`<ol class="steps">${[...STEPS.map(x=>x.name),['客戶畫像','Client profile']].map((n,i)=>{const done=i<s.done.length||(i===LAST&&at===LAST),open=i<=s.done.length;return `<li><button type="button" data-go="${i}" ${open?'':'disabled'} aria-current="${i===at?'step':'false'}" class="${done&&i!==at?'done':''}"><b>${i+1}</b><span>${two(n)}</span></button></li>`}).join('')}</ol>`
const board=s=>{const have=DIMS.filter(d=>s.score[d.id]).length;return `<aside class="board"><h2>${t('這位客戶現在的樣子','This client so far')}</h2>${hexSvg(s.score,zh,{name:nameOf(BUYER)})}
  <p class="legend"><span><svg viewBox="0 0 16 16"><circle class="dot known" cx="8" cy="8" r="6"/></svg>${two(BY.known)}</span><span><svg viewBox="0 0 16 16"><circle class="dot guess" cx="8" cy="8" r="6"/></svg>${two(BY.guess)}</span><span><b>?</b>${two(BY.none)}</span></p>
  <p class="count">${t(`六個角，問到或推測出 ${have} 個。沒問到的不給分。`,`${have} of six corners so far. A corner nobody asked about gets no score.`)}</p></aside>`}
const table=(s,full)=>`<table class="scores"><thead><tr><th>${t('看哪一點','What we look at')}</th><th>${t('分數','Score')}</th><th>${t('為什麼','Why')}</th></tr></thead><tbody>${DIMS.map(d=>{const x=s.score[d.id];return `<tr data-row="${d.id}"><th>${two(d.name)}</th><td>${x?`<b>${x.v}</b><small>/5</small>`:'<b class="q">?</b>'}</td><td>${tag(x?x.by:'none')} ${x?two(x.why):two(d.ask)}</td></tr>`}).join('')}</tbody></table>${full?`<details class="how"><summary>${t('分數怎麼來的？','How are the scores set?')}</summary><table><thead><tr><th></th><th>5</th><th>1</th></tr></thead><tbody>${DIMS.map(d=>`<tr><th>${two(d.name)}</th><td>${two(d.five)}</td><td>${two(d.one)}</td></tr>`).join('')}</tbody></table>
  <p>${t('<b>積極聯絡：</b>產品 4 分以上，量和決定權 3 分以上，平均 3.5 以上，最多一個角還沒問。<b>先放下：</b>產品、量、付錢，任何一個只有 1 分。其他都是先補問。規則是預先寫好的，不是 AI 打的分數，也不預測會不會下單。','<b>Go after them:</b> fit 4 or more, size and decision 3 or more, an average of 3.5, and no more than one corner not asked. <b>Set aside:</b> fit, size or payment scores 1. Anything else means ask more. The rules were written in advance. No AI sets the scores, and they do not predict an order.')}</p></details>`:''}`

function talk(s){
  const step=STEPS[at],done=s.done[at],pre=play(STEPS,picks.slice(0,at)),he=step.he?.(pre),p=done?.p
  return `<section class="scene"><p class="stepno">${t(`第 ${at+1} 步，共 ${LAST+1} 步`,`Step ${at+1} of ${LAST+1}`)}</p><h1 tabindex="-1">${two(step.ask)}</h1><p class="why">${two(step.why)}</p>
  ${he?bubble(he[0],he[1]):''}
  <div class="picks" role="group" aria-label="${t('你怎麼做','What you do')}">${step.picks(pre).map(x=>`<button type="button" data-pick="${x.id}" aria-pressed="${x.id===p?.id}">${two(x.say)}</button>`).join('')}</div>
  <div class="after" role="status">${p?`${p.he?bubble(p.face,p.he):''}<p class="lesson">${two(p.then)}</p><button type="button" class="next" data-next>${at+1<LAST?t(`下一步：${STEPS[at+1].name[0]}`,`Next: ${STEPS[at+1].name[1]}`):t(`看結局，還有${TA()}的畫像`,`See how it ends, and ${his()} profile`)} →</button>`:''}</div></section>`
}
function facts(s){
  const x=s.score,[cares,fears,buys,never,letgo]=CASE.facts(s).map(([k,by,v])=>[two(k),by,two(v)])
  return [
    [t(`${TA()}是誰`,BUYER.she?'Who she is':'Who he is'),'known',`${two(BUYER.role)}${t('。','.')} ${BUYER.company}${t(`，${BUYER.kind[0]}。`,`. ${BUYER.kind[1]}.`)}`],
    [t('誰拍板','Who decides'),x.power?.by??'none',x.power?two(x.power.why):t('還不知道。下次問：「除了您，還有誰會看樣品？」','Not known. Next time ask: “Besides you, who else will look at the sample?”')],
    buys,cares,fears,
    [t('怎麼付錢',BUYER.she?'How she pays':'How he pays'),x.pay?.by??'none',x.pay?two(x.pay.why):t('還沒談。','Not discussed.')],
    [t('下一句問什麼','What to ask next'),'none',(()=>{const v=verdict(x),d=DIMS.find(d=>v.open.includes(d.id))??DIMS.find(d=>v.weak?.includes(d.id));return two(d?d.ask:CASE.last)})()],
    never,letgo]
}
function profile(s){
  const e=END[ending(s)],v=verdict(s.score),back=s.debts.map(d=>DEBT[d](s)).filter(x=>x[0]),strong=DIMS.filter(d=>(s.score[d.id]?.v??0)>=4)
  const causes=[...s.debts.map(d=>DEBTCAUSE[d]),...s.causes.map(([i,c])=>[`第 ${i+1} 步：${c[0]}`,`Step ${i+1}: ${c[1]}`])].sort((a,b)=>a[1].localeCompare(b[1]))
  const holds=DIMS.filter(d=>v.low.includes(d.id)||v.open.includes(d.id)||v.weak?.includes(d.id))
  return `<section class="scene end"><p class="stepno">${t('結局','How it ends')}</p><h1 tabindex="-1">${two(e.title)}</h1>${bubble(e.face,back.length?[back.map(x=>x[0]).join(' ')+' '+e.he[0],back.map(x=>x[1]).join(' ')+' '+e.he[1]]:e.he)}<p class="why">${two(e.note)}</p>
    ${causes.length?`<div class="causes"><h2>${t('是哪一步造成的','Which step caused it')}</h2><ul>${causes.map(c=>`<li>${two(c)}</li>`).join('')}</ul></div>`:''}
    <button type="button" class="again" data-restart>${t('從頭再走一次','Walk it again')}</button></section>
  <section class="card" id="card"><header><div>${face(e.face)}<div><h2>${nameOf(BUYER)}</h2><p>${BUYER.company} · ${two(BUYER.role)}</p></div></div><p class="verdict ${v.kind}">${two(VERDICT[v.kind])}</p></header>
    <div class="reason"><div>${hexSvg(s.score,zh,{name:nameOf(BUYER)})}</div><div><h3>${v.kind==='go'?t(`為什麼該積極聯絡${TA()}`,`Why go after ${him()}`):v.kind==='hold'?t('為什麼先放下',`Why set ${him()} aside`):t('還差什麼，才值得積極聯絡',`What is missing before you go after ${him()}`)}</h3><ul>${(v.kind==='go'?[...strong].sort((a,b)=>s.score[b.id].v-s.score[a.id].v).slice(0,3):holds).map(d=>`<li><b>${two(d.name)}</b>${t('：',': ')}${s.score[d.id]?two(s.score[d.id].why):two(d.ask)}</li>`).join('')||`<li>${t('單看分數都可以，卡在談的過程。看上面是哪一步。','The scores are fine. The talk is what got stuck. See the step above.')}</li>`}</ul></div></div>
    ${table(s,1)}
    <h3 class="fh">${t(`${TA()}是什麼樣的客戶`,`What kind of client ${he_()} is`)}</h3><dl class="facts">${facts(s).map(([k,by,x])=>`<div><dt>${k}</dt><dd>${tag(by)} ${x}</dd></div>`).join('')}</dl>
    <p class="fine">${t('示範人物，內容都是預先寫好的，成效未驗證。只寫公司職務和採購習慣，不寫個人隱私。','A made-up person with a prepared script. Results not proven. It covers the job and buying habits only, nothing private.')}</p></section>
  <div class="tools"><button type="button" data-print>${t('列印，或存成 PDF','Print, or save as PDF')}</button></div>
  ${bag(s,v)}
  <section class="others"><h2>${v.kind==='go'?t(`同一次找到的三家，為什麼先找${TA()}`,`Three from the same search, and why ${he_()} comes first`):t('同一次找到的三家，放在一起看','Three from the same search, side by side')}</h2><div class="three">${[{name:BUYER.company,role:BUYER.kind,full:s.score,why:CASE.SELF[v.kind]},...OTHERS.map(o=>({...o,full:Object.fromEntries(Object.entries(o.score).filter(([,x])=>x!==null).map(([k,x])=>[k,{v:x,by:'guess'}]))}))].map(o=>`<figure>${hexSvg(o.full,zh,{small:true,name:o.name})}<figcaption><b>${o.name}</b><small>${two(o.role)} · ${two(VERDICT[verdict(o.full).kind])}</small><p>${two(o.why)}</p></figcaption></figure>`).join('')}</div>
    <p class="fine">${t('另外兩家只看過名單上的資料，還沒有談過，所以都是空心的推測，問號也多。','The other two are scored from the sample list only. Nobody has talked to them, so their dots are guesses and more corners are open.')}</p></section>
  <section class="yours"><h2>${t('換成你真正的客戶','Now with a real client of yours')}</h2><p>${t('回答六題，畫出你手上那位客戶的六個角，再看現在先做哪一件事。','Answer six questions, see the six corners of your own client, and the one thing to do now.')}</p><a href="../deal/?lang=${zh?'zh':'en'}">${t('換我的客戶來評','Score my own client')} →</a><p>${t('還不認識這位客戶？請你的 AI 先上網查。查不到的，一樣要寫「還沒問」。','Do not know them yet? Let your AI look them up first. Whatever it cannot find must say “not asked”.')}</p><a href="../find/?lang=${zh?'zh':'en'}&ask=profile#follow">${t('拿這段話，去問你的 AI','Get the text for your AI')} →</a></section>`
}
// After the verdict: what goes in the bag, in the order that matters to him.
function bag(s,v){const l=zh?'zh':'en',g=gear(s);return `<section class="bag" id="bag"><h2>${v.kind==='hold'?t('如果以後還要談，包包裡先補這幾樣','If you talk again later, get these ready first'):t(`去見${TA()}之前，包包裡放這幾樣`,`Before you see ${him()}, pack these`)}</h2><p>${t(`順序照${TA()}最在意、最怕的事排。換一位客戶，順序就不一樣。`,`In the order that matters to ${him()}. Another client, another order.`)}</p>
  <ol>${g.map(x=>`<li><div><h3>${two(x.name)}</h3><p>${two(x.why)}</p></div><p class="get">${x.missing?`<b class="miss">${t('還缺','Missing')}</b>`:`<b class="${x.who}">${x.who==='ai'?t('AI 可以先寫草稿','AI can draft it'):t('你或工廠準備','You or the factory')}</b>`}${x.file?`<a href="files/${x.file}.${l}.txt" download="${two(x.name)}.txt">${t('下載範本','Download the template')}</a>`:''}${x.link?`<a href="${x.link(l)}">${two(x.linkName)} →</a>`:''}</p></li>`).join('')}</ol>
  <div class="ask"><h3>${t('請 AI 幫你準備草稿','Ask AI for the drafts')}</h3><pre id="packText" tabindex="0">${packPrompt(g,zh).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c])}</pre><button type="button" data-copypack>${t('複製，貼給你的 AI','Copy for your AI')}</button><a href="/commercial-pack/?lang=${l}">${t('看我們做好的一份：商務交付包','See a finished one: Commercial Pack')} →</a></div></section>`}
function draw(focus){
  const s=play(STEPS,picks);document.documentElement.lang=zh?'zh-Hant':'en';document.title=t('這位客戶，值得積極聯絡嗎？','Is this client worth going after?')+' | Paul’s Tradecraft'
  const end=at===LAST
  $('#app').innerHTML=`<nav class="top"><a href="../?lang=${zh?'zh':'en'}">← ${t('海外商機雷達','TradeRadar')}</a><span>${t('示範人物 · 成效未驗證','Sample buyer · Results not proven')}</span><button type="button" id="lang">${t('English','中文')}</button></nav>
  <p class="case">${t('這位客戶，值得積極聯絡嗎？','Is this client worth going after?')} <span>${two(BUYER.product)}</span></p>
  <div class="buyers" role="group" aria-label="${t('換一位客戶','Choose a client')}">${Object.entries(CASES).map(([k,c])=>`<button type="button" data-buyer="${k}" aria-pressed="${c===CASE}"><img src="${c.BUYER.portrait}-neutral-480.webp" alt="" width="480" height="480"><span><b>${nameOf(c.BUYER)}</b>${two(c.BUYER.product)}</span></button>`).join('')}</div>${nav(s)}
  ${end?profile(s):`<div class="stage">${talk(s)}${board(s)}</div>${s.done.length?`<section class="sofar"><h2>${t('分數從哪裡來','Where the scores come from')}</h2>${table(s)}</section>`:''}`}`
  const now=values(s.score);if(!end) grow($('.board .hex'),before,now);before=now
  if(focus) $(focus)?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b) return
  const d=b.dataset
  // Choosing again throws away everything after this step: he only knows what was really said.
  if(d.buyer){choose(d.buyer);const u=new URL(location);u.searchParams.set('buyer',d.buyer);history.replaceState(null,'',u);return draw(`[data-buyer=${d.buyer}]`)}
  if(d.pick){picks=[...picks.slice(0,at),d.pick];draw(`[data-pick="${d.pick}"]`);$('.after').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
  if('next' in d||d.go!==undefined||'restart' in d){if('restart' in d){picks=[];at=0}else at='next' in d?at+1:Number(d.go);draw('h1');scrollTo(0,Math.max(0,$('.steps').getBoundingClientRect().top+scrollY-10));return}
  if('print' in d) return print()
  if('copypack' in d) return navigator.clipboard.writeText(packPrompt(gear(play(STEPS,picks)),zh)).then(()=>{b.textContent=t('✓ 已複製，去貼給你的 AI','✓ Copied. Now paste it into your AI')},()=>{getSelection().selectAllChildren($('#packText'));b.textContent=t('已選取，請手動複製','Selected. Please copy it by hand')})
  if(b.id==='lang'){zh=!zh;const u=new URL(location);u.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',u);draw('#lang')}
})
for(const [on,add] of [['pointerover',true],['pointerout',false]]) document.addEventListener(on,e=>{const r=e.target.closest?.('[data-row]');if(r) for(const c of document.querySelectorAll(`[data-dot="${r.dataset.row}"]`)) c.classList.toggle('lit',add)})
draw()
