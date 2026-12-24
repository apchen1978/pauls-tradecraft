import { TRACKS, TOOLS, WHO, RAN, recipe } from './stages.js?v=3'
import { SHAPES, USED, play } from './shapes.js?v=1'

const params=new URLSearchParams(location.search),$=s=>document.querySelector(s)
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
let zh=(params.get('lang')||navigator.language).startsWith('zh'),track=params.get('track')==='local'?'local':'trade',at=0,tool='n8n'
let shape=SHAPES.find(s=>s.id===params.get('shape'))??SHAPES[0],picks=[],shown=0,timer=0,running=false
const t=(a,b)=>zh?a:b,two=p=>p[zh?0:1],lang=()=>zh?'zh':'en',list=()=>TRACKS[track].stages,now=()=>list()[at]
const ext=(href,s)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${s} ↗</a>`
const count=w=>list().filter(s=>s.who===w).length

const loop=()=>`<ol class="loop">${list().map((s,i)=>`<li><button type="button" data-at="${i}" class="${s.who}" aria-pressed="${i===at}"><b>${i+1}</b><span>${two(s.name)}</span><small>${two(WHO[s.who])}</small></button></li>`).join('')}</ol>
  <p class="back">↺ ${t('每一次的結果，寫回下一次的規則。','What you learn each time goes into the rules for next time.')}</p>`
const LAW=()=>`<p class="law"><b>${t('寄之前先看清楚：','Check before you send: ')}</b>${t(`德國的法律規定，用電子郵件做廣告要先得到對方同意，公司之間也一樣，只有老客戶在特定條件下例外（${ext('https://www.gesetze-im-internet.de/englisch_uwg/englisch_uwg.html','第 7 條')}）。美國的商業信件要寫明是誰寄的、附上實際地址，也要讓對方可以退訂（${ext('https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business','FTC 說明')}）。這不是法律意見。`,`German law requires prior consent for advertising by email, between companies too, with a limited exception for existing customers (${ext('https://www.gesetze-im-internet.de/englisch_uwg/englisch_uwg.html','section 7')}). US commercial email must say who sent it, give a real postal address and let people opt out (${ext('https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business','FTC guide')}). This is not legal advice.`)}</p>`
function detail(){
  const s=now(),l=lang(),[h,n]=s.show
  return `<header><h2 tabindex="-1">${at+1}. ${two(s.name)}</h2><p class="who ${s.who}">${two(WHO[s.who])}</p></header>
  <div class="split"><div><h3>${t('用現成的','Use what exists')}</h3><p>${two(s.ready)}</p>${s.tools.length?`<p class="eg">${t('例如','Such as')} ${s.tools.map(k=>ext(TOOLS[k].href,TOOLS[k].name)).join(t('、',', '))}</p>`:''}</div>
    <div><h3>${t('交給 agent','Give to an agent')}</h3><p>${two(s.agent)}</p></div>
    <div class="mine"><h3>${t('你來做','You do')}</h3><p>${two(s.you)}</p></div></div>
  ${s.id==='write'?LAW():''}
  <p class="used">${t('用到的形態：','Shapes used: ')}${USED[s.id].map(k=>`<button type="button" data-shape="${k}">${two(SHAPES.find(x=>x.id===k).name)}</button>`).join(' ')}</p>
  <a class="show" href="${h}?lang=${l}"><small>${t('看我們做一次','See it done once')}</small> ${two(n)} →</a>`
}
const build=()=>`<h2>${t(`把「${now().name[0]}」接起來`,`Connect “${now().name[1]}”`)}</h2><p>${t('選一個工具，複製這段話，貼給會幫你操作的 agent，或你平常用的 AI。它會一步一步帶你接。','Choose a tool, copy the text, and give it to an agent that can work for you, or to the AI you use. It will guide you step by step.')}</p>
  <div class="tools2" role="group" aria-label="${t('用哪個工具','Which tool')}">${[['n8n','n8n'],['make','Make'],['none',t('還沒決定','Not decided')]].map(([k,s])=>`<button type="button" data-tool="${k}" aria-pressed="${k===tool}">${s}</button>`).join('')}</div>
  <pre id="text" tabindex="0" aria-label="${t('要貼給 AI 的話','The text for your AI')}">${esc(recipe(now(),tool,zh))}</pre><button type="button" id="copy">${t('複製這段話','Copy this')}</button>`
const OTHERS=[
  [['補習班老師','A tutor'],['講義和考卷有範本，排課有現成軟體','Templates for handouts and tests, software for timetables'],['出題初稿、整理錯題、通知家長','Draft questions, sort mistakes, notify parents'],['看出這個孩子卡在哪裡','See where this child is stuck']],
  [['會計師','An accountant'],['記帳軟體、電子發票','Bookkeeping software and e-invoices'],['對帳、找缺件、整理問題','Match records, find missing papers, list questions'],['判斷、簽名、跟客戶解釋','Judge, sign, and explain it to the client']],
  [['作家','A writer'],['排版、出版平台','Layout tools and publishing platforms'],['查資料、對時間線、挑錯字','Look things up, check the timeline, find typos'],['故事和每一個字的取捨','The story, and which words stay']]]

// ── The six scenes ───────────────────────────────────────────
const ICON={in:'M3 6h18v12H3zM3 7l9 7 9-7',clock:'M12 5v7l5 3M12 2a10 10 0 100 20 10 10 0 000-20z',rule:'M5 3h14v18H5zM8.5 8h7M8.5 12h7M8.5 16h4',agent:'M12 3v3M6 8h12v10H6zM9.5 12v1.5M14.5 12v1.5M3 12v3M21 12v3',you:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-5 4-7 8-7s7 2 8 7'}
const ROLE={in:['外面來的','From outside'],clock:['時間','Time'],rule:['規則','Rule'],agent:['agent','Agent'],you:['人','Person']}
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function scene(){
  const p=play(shape,picks),seen=p.seen.slice(0,shown),last=seen.at(-1),waiting=p.ask&&shown>=p.seen.length,over=p.done&&shown>=p.seen.length,here=waiting?p.ask.at:last?.at??0
  const tone=over?(p.bad?'bad':'ok'):waiting?'wait':last?.tone??''
  return `<header class="scene-head"><div><p class="scene-kicker">${t("互動示範","Interactive scene")} · ${String(SHAPES.indexOf(shape)+1).padStart(2,"0")} / 06</p><h2 tabindex="-1">${two(shape.name)}</h2><p>${two(shape.line)}</p></div><span class="scene-status ${tone}">${waiting?t("等你決定","Your decision"):over?t("示範結束","Scene complete"):running?t("流程進行中","In progress"):t("準備開始","Ready to start")}</span></header>
  <ol class="nodes ${tone}" data-n="${shape.nodes.length}">${shape.nodes.map(([w,n],i)=>`<li class="${w} ${shown&&i===here?'on':''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[w]}"/></svg><b>${two(n)}</b><small>${two(ROLE[w])}</small></li>`).join('')}</ol>
  ${shape.id==="loop"?`<p class="loop-return"><span aria-hidden="true">↶</span> ${t("人的回饋 → 下一輪規則","Human feedback → next round of rules")}</p>`:""}
  <ol class="log ${seen.length?"":"empty"}" aria-live="polite">${seen.map(b=>`<li class="${b.mine?'mine':''} ${b.tone??''}"><small>${b.mine?t('你','You'):b.answer?t('後來','Then'):two(shape.nodes[b.at][1])}</small><span>${two(b.say)}</span></li>`).join('')}</ol>
  ${waiting?`<div class="turn"><p>${two(p.ask.ask)}</p><div class="picks" role="group">${p.ask.picks.map((x,i)=>`<button type="button" data-pick="${i}">${two(x.say)}</button>`).join('')}</div></div>`
    :over?`<div class="over ${p.bad?'bad':'ok'}"><p><b>${p.bad?t('它有停下來問。差別在人怎麼決定。','It did stop and ask. What the person decided made the difference.'):t(`它跑完整條，只叫了你 ${p.decided} 次。`,p.decided===1?'It ran the whole way and called you once.':`It ran the whole way and called you ${p.decided} times.`)}</b></p><dl><div><dt>${t('適合','Good for')}</dt><dd>${two(shape.fit)}</dd></div><div><dt>${t('不適合','Not for')}</dt><dd>${two(shape.not)}</dd></div></dl><button type="button" data-replay>${t('再玩一次','Play again')}</button>${SHAPES.indexOf(shape)<SHAPES.length-1?`<button type="button" class="next" data-shape="${SHAPES[SHAPES.indexOf(shape)+1].id}">${t('下一種：','Next: ')}${two(SHAPES[SHAPES.indexOf(shape)+1].name)} →</button>`:`<a class="next" href="#whole">${t('六種放在一起','All six together')} ↓</a>`}</div>`
    :`<div class="turn start-turn">${!running?`<p>${t("看看流程如何運作，輪到你時會停下來。","Watch the workflow. It pauses when it needs you.")}</p>`:""}<button type="button" class="next" data-start>${running?t('一次看完','Show it all'):t('開始','Start')}</button></div>`}`
}
const tabs=()=>SHAPES.map((s,i)=>`<button type="button" data-shape="${s.id}" aria-pressed="${s===shape}"><b>${i+1}</b><span>${two(s.name)}</span></button>`).join('')
function show(focus){$('#scene').innerHTML=scene();if(focus) $(focus)?.focus({preventScroll:true})}
// One line at a time, so the visitor sees the card move. It always stops at a question.
const keep=()=>$('.turn,.over')?.scrollIntoView({block:'nearest'})
function run(){clearTimeout(timer);const p=play(shape,picks);if(shown>=p.seen.length){running=false;show(p.ask?'.turn [data-pick]':'.over button');return keep()}
  if(calm()){shown=p.seen.length;running=false;show(p.ask?'.turn [data-pick]':'.over button');return keep()}
  running=true;shown++;show();keep();timer=setTimeout(run,shown===1?900:1250)}
function choose(id){clearTimeout(timer);running=false;shape=SHAPES.find(s=>s.id===id);picks=[];shown=0;$('#tabs').innerHTML=tabs();show()}

function draw(focus){
  document.documentElement.lang=zh?'zh-Hant':'en';document.title=t('自動化，長什麼樣子？','What does automation look like?')+' | Paul’s Tradecraft'
  const l=lang(),n=list().length
  $('#app').innerHTML=`<nav class="top"><a href="/?lang=${l}">← ${t('回到作品集','Portfolio')}</a><span>${t('示範 · 劇情預先寫好','Demo · Scripted scenes')}</span><button type="button" id="lang">${t('English','中文')}</button></nav>
  <header class="head"><div class="head-kicker">${t("人的判斷 × 自動化","Human judgment × automation")}</div><h1>${t('自動化，長什麼樣子？','What does automation look like?')}</h1><p>${t('不是一個大按鈕，是六種小形態。每一種玩一次，你坐「人」的位子。','Not one big button, but six small shapes. Play one and make the decisions.')}</p><nav class="section-links" aria-label="${t("作品導覽","Explore this work")}"><a href="#tabs">${t("六種互動","Six shapes")} ↓</a><a href="#whole">${t("一筆生意怎麼接","Whole deal")} ↓</a><a class="proof-link" href="#tried"><span class="proof-dot" aria-hidden="true"></span>${t("看本機實測","Local test")} ↓</a></nav></header>
  <div class="tabs" id="tabs" role="group" aria-label="${t('六種形態','Six shapes')}">${tabs()}</div>
  <section class="scene2" id="scene">${scene()}</section>
  <section class="plain-part" id="whole"><h2>${t('放在一起：一個人，把一筆生意做完','Together: one person finishes a whole deal')}</h2><p class="lead">${t('以前做不完，只能請人。現在可以先分清楚：哪些買現成的，哪些交給 agent，哪些一定要你自己來。','It used to mean hiring people. Now you can sort the work first: what to buy ready-made, what to give an agent, and what only you can do.')}</p>
  <div class="tracks" role="group" aria-label="${t('你做哪一種生意','What kind of business')}">${Object.entries(TRACKS).map(([k,x])=>`<button type="button" data-track="${k}" aria-pressed="${k===track}">${two(x.name)}</button>`).join('')}</div>
  <p class="sum">${t(`${n} 步裡，<b class="auto">${count('auto')} 步可以放手</b>，<b class="draft">${count('draft')} 步等你點頭</b>，<b class="you">${count('you')} 步你親自做</b>。點一步看看。`,`Of ${n} steps, <b class="auto">${count('auto')} can run alone</b>, <b class="draft">${count('draft')} wait for your yes</b> and <b class="you">${count('you')} are yours</b>. Touch a step.`)}</p>
  <div id="loop">${loop()}</div>
  <section id="detail" class="detail" aria-live="polite">${detail()}</section>
  <section id="build" class="ask">${build()}</section></section>
  <section class="plain-part"><h2>${t('這五件事，不要自動化','Five things not to automate')}</h2><ul class="never"><li>${t('答應價格、交期和付款條件','Agreeing to a price, a date or payment terms')}</li><li>${t('付款，或更改收款帳號','Paying, or changing an account')}</li><li>${t('第一次寫給新客戶的信','The first message to a new client')}</li><li>${t('客訴、退款和賠償','Complaints, refunds and compensation')}</li><li>${t('見面、握手、簽字','Meeting, shaking hands and signing')}</li></ul></section>
  <section class="plain-part"><h2>${t('先用現成的，不要重做一個','Use what exists. Do not build it again')}</h2><ul class="have">${Object.values(TOOLS).map(x=>`<li>${ext(x.href,`<b>${x.name}</b>`)}<span>${two(x.what)}</span></li>`).join('')}</ul>
    <p class="fine">${t('這些只是例子，我們和它們沒有合作，也還沒有把這一整條流程接起來跑過。功能是 2026 年 12 月 24 日看各家官網寫的，費用和規定請以官網為準。','These are examples only. We have no ties with them and have not yet run this whole flow with them. What they do was read on their own sites on 24 December 2026. Check their sites for prices and rules.')}</p></section>
  <section class="plain-part ran" id="tried" aria-labelledby="tried-title"><header class="proof-head"><div class="proof-kicker"><span class="proof-dot" aria-hidden="true"></span>${t("本機實測 · 固定規則","Local test · Fixed rules")}</div><h2 id="tried-title">${t('真的跑過的一小段','One small part, really run')}</h2></header><p class="proof-intro">${t('2026 年 12 月 25 日，我們在本機 n8n 用固定規則讀取模擬信件。流程停在「追、先補問、先放下」的人工選擇；未使用 AI，也未寄信。','On 25 December 2026, local n8n read simulated emails using fixed rules. It paused for a human to choose follow up, ask more or set aside. No AI used; no emails sent.')}</p>
    <div class="proof-verdict"><span class="proof-number" aria-label="${t("七封之中七封都停住","Seven of seven emails paused")}">7<span>/7</span></span><div><strong>${t("試了七封，每封都停住等人決定","Every email paused for a human")}</strong><p>${t("不是七封都判得準，而是沒有人的同意就不繼續。","That does not mean all seven were classified correctly. None continues without human approval.")}</p></div></div>
    <ol class="proof-cases">${RAN.map((r,i)=>`<li><div class="proof-mail"><small class="case-tag">${t("模擬來信","Simulated email")} 0${i+1}</small><q>${two(r.mail).replace(/^[「“]|[」”]$/g,'')}</q></div><div class="proof-result"><small class="result-tag ${r.case}">${two(({sample:["付款風險・人工確認","Payment risk · Review"],polite:["沒有確定進展","No confirmed progress"],bank:["停止・另行核實","Stop · Verify separately"]})[r.case])}</small><span>${two(r.got)}</span></div></li>`).join('')}</ol>
    <p class="lesson proof-lesson">${t('<b>仍會看漏，因此一直沒有人按，就當作不同意。</b>第一版連換個說法的換帳號都認不出來，補過規則，還是漏了一封。所以不管它怎麼判斷，都要停下來等人。','<b>It can still miss things, so no answer counts as no.</b> The first rules did not notice a change of bank account in other words. We improved them, and one still slipped by. That is why every email waits for a person, whatever the rules say.')}</p>
    <p class="fine proof-limits">${t('還沒有接真的信箱、LINE 或 AI 模型，也還沒把人的決定寫回規則。沒有用到真的客戶資料。','Not yet connected to a real inbox, LINE or an AI model. The person’s decision does not go back into the rules yet either. No real client data was used.')}</p><div class="proof-sources"><span>${t("檢視實測紀錄","View the test records")}</span><a href="n8n-check.json" target="_blank">${t('第一次的結果','First result')}</a> · <a href="n8n-approval-check.json" target="_blank">${t('停住等人的結果','Result with the stop')}</a></div></section>
  <section class="plain-part"><h2>${t('不是做貿易？一樣可以這樣拆','Not in trade? Sort your work the same way')}</h2><table class="jobs"><thead><tr><th></th><th>${t('用現成的','Use what exists')}</th><th>${t('交給 agent','Give to an agent')}</th><th>${t('你來做','You do')}</th></tr></thead><tbody>${OTHERS.map(([a,...r])=>`<tr><th scope="row">${two(a)}</th>${r.map((x,i)=>`<td data-h="${[t('用現成的','Use what exists'),t('交給 agent','Give to an agent'),t('你來做','You do')][i]}">${two(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></section>
  <section class="yours"><h2>${t('先接一步就好','Connect just one step first')}</h2><p>${t('挑一件你每星期都在重複、出錯也不嚴重的事。跑順了，再接下一步。','Pick something you repeat every week, where a mistake does little harm. When it runs well, connect the next one.')}</p><a href="../trade-radar/find/?lang=${l}">${t('從找客戶開始','Start with finding buyers')} →</a></section>`
  if(focus) $(focus)?.focus({preventScroll:true})
}
const url=()=>{const u=new URL(location);u.searchParams.set('lang',lang());u.searchParams.set('track',track);history.replaceState(null,'',u)}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b) return
  const d=b.dataset
  if('start' in d){if(running){clearTimeout(timer);running=false;const p=play(shape,picks);shown=p.seen.length;return show(p.ask?'.turn [data-pick]':'.over button')}return run()}
  if(d.pick!==undefined){picks.push(Number(d.pick));return run()}
  if('replay' in d){choose(shape.id);return run()}
  if(d.shape){choose(d.shape);const u=new URL(location);u.searchParams.set('shape',d.shape);history.replaceState(null,'',u);$('#tabs').scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'});return $('#scene h2').focus({preventScroll:true})}
  if(d.at!==undefined){at=Number(d.at);for(const x of document.querySelectorAll('[data-at]')) x.setAttribute('aria-pressed',String(x===b));$('#detail').innerHTML=detail();$('#build').innerHTML=build();$('#detail').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});return}
  if(d.track){track=d.track;at=0;url();return draw(`[data-track=${track}]`)}
  if(d.tool){tool=d.tool;$('#build').innerHTML=build();return $(`[data-tool=${tool}]`).focus({preventScroll:true})}
  if(b.id==='copy') return navigator.clipboard.writeText(recipe(now(),tool,zh)).then(()=>{b.textContent=t('✓ 已複製，去貼給你的 agent','✓ Copied. Now give it to your agent')},()=>{getSelection().selectAllChildren($('#text'));b.textContent=t('已選取，請手動複製','Selected. Please copy it by hand')})
  if(b.id==='lang'){clearTimeout(timer);running=false;zh=!zh;url();draw('#lang')}
})
draw()
// The page is drawn after it loads, so a link to a part of it has to be followed here.
document.getElementById(location.hash.slice(1))?.scrollIntoView()
