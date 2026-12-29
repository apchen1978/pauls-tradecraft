import {relatedCases} from '../decision-room/cases.js?v=auto'
import {acts,fresh,revise,canEnter,terms} from './model.js?v=auto'
import {story} from './story.js?v=auto'
import {quotes} from './quotes.js?v=auto'
import {decision,usd,gates,dutyChart,timeline} from './analysis.js?v=auto'
import {basis} from '../wallpaper-seven-days/basis.js?v=auto'

let zh=new URLSearchParams(location.search).get('lang')!=='en'
let a=fresh(),i=0,role=1
const $=s=>document.querySelector(s)
const t=(z,e)=>zh?z:e
const num=n=>String(n+1).padStart(2,'0')
const labels=()=>t(['工廠','貿易商','品牌商'],['Factory','Trader','Brand'])
const chosen=n=>story(t)[n].options[acts[n].choices.indexOf(a[n].choice)]
const field=(k,label,unit='')=>`<label>${label}<select data-key="${k}">${acts[i].inputs[k].map(v=>`<option value="${v}" ${v===a[i][k]?'selected':''}>${v.toLocaleString('en-US')}${unit}</option>`).join('')}</select></label>`

function fields(){
 if(i===1)return field('fx',t('每美元換多少台幣？','Taiwan dollars per US dollar'))
 if(i!==4)return ''
 const x=a[4]
 return field('deposit',t('訂金','Deposit'),'%')+field('lag',t('出貨到驗收（天）','Days to acceptance'))+
   field('days',t('驗收後帳期（天）','Days after acceptance'))+
   field('share',t('我方分攤服務費','Our share of service costs'),'%')+
   `<details class="finance"><summary>${t('借款成本怎麼算？','How much does borrowing cost?')}</summary>
   ${field('principal',t('假設實借美元','Assumed loan in USD'))}
   ${field('apr',t('假設年利率','Illustrative annual rate'),'%')}
   ${field('term',t('假設借款天數','Assumed days funded'))}
   <p>${t('ACT/365 固定制：實借本金 × 年利率 × 實際借款天數 ÷ 365。利息不含手續費。','ACT/365 Fixed: principal × annual rate × actual days ÷ 365. Fees excluded.')}</p></details>
   <details class="approvals"><summary>${t('哪些條件有書面依據？','Which terms are documented?')}</summary>
   <p>${t('勾選只模擬已備齊，沒有真的核准。','Simulated checks only. No approval is granted.')}</p>
   ${Object.entries(gates(t)).map(([k,l])=>`<label class="tick"><input type="checkbox" data-key="${k}" ${x[k]?'checked':''}>${l}</label>`).join('')}</details>`
}
function financing(x){
 const m=terms(x)
 return t(`借款 ${usd(x.principal)}，年利率 ${x.apr}%，借 ${x.term} 天，利息 ${usd(m.interest)}（ACT/365 固定制）。`,
          `Borrow ${usd(x.principal)} at ${x.apr}% for ${x.term} days: ${usd(m.interest)} interest (ACT/365 Fixed).`)
}
function verdict(n){
 const f=decision(n,a,t)
 return `<small>${f.label}</small><strong id="metric">${f.value}</strong>
   <p>${f.text}</p><dl>${f.rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
   ${n===4?`<p class="rate-note">${financing(a[4])}</p>`:''}`
}
function seller(s){
 return `<b>${t('換個位置看，先確認什麼？','What would you check in this role?')}</b>
 <div class="chips">${labels().map((l,k)=>`<button data-role="${k}" aria-pressed="${role===k}">${l}</button>`).join('')}</div>
 <p aria-live="polite">${s.roles[role]}</p>`
}
function context(){
 if(!i)return t('合成試算 · 基本稅 9% ＋ 加徵 15% · 報價匯率 32','Scenario · 9% base + 15% extra · NT$32 / US$1')
 if(i===1)return t('上一幕：','Previous terms: ')+chosen(0)
 if(i===2)return t('上一筆的貢獻率 ','Previous contribution rate ')+decision(1,a,t).value
 if(i===3)return t('比價時你選了：','Your specification choice: ')+chosen(2)
 return t('上一幕：','Your allocation: ')+chosen(3)
}
function act(s){
 const answered=!!a[i].choice,extra=answered?fields():''
 return `<div class="spread">
 <div class="left"><figure class="visual" data-scene="${i}">
 <img src="${s.art}.webp" srcset="${s.art}-800.webp 800w, ${s.art}.webp 1440w" sizes="(max-width:900px) 94vw, 580px" width="1440" height="960" alt="${s.alt}">
 <figcaption><small>${s.who}</small><p>${s.line}</p></figcaption></figure>
 <div id="plot">${answered&&i===0?dutyChart(a,t):answered&&i===4?timeline(a[4],t):''}</div></div>
 <div class="decision"><small class="eyebrow">TL-01　/　${num(i)}　${s.name}</small>
 <h1 tabindex="-1">${s.title}</h1><p class="lead">${s.lead}</p>
 <p class="carry">${context()}</p><h2>${s.ask}</h2>
 <div class="choices">${s.options.map((label,k)=>`<button data-choice="${acts[i].choices[k]}" aria-pressed="${a[i].choice===acts[i].choices[k]}"><span class="letter">${(i===2?'123':'ABC')[k]}</span><b>${label}</b></button>`).join('')}</div>
 ${extra?`<div class="options">${extra}<a href="#insights" class="jump"></a></div>`:''}
 ${answered?'':`<p class="hint">${t('選一項，看試算、AI 反問與 Paul 的經驗判斷。','Choose to see the figures, AI challenge and Paul’s judgment.')}</p>`}</div></div>
 ${answered?`<div class="insights" id="insights" tabindex="-1">
   <div class="result" aria-live="polite"></div>
   <aside class="advice">
    <div class="challenge"><small>${t('AI 反問 · 預寫示範','PREPARED AI CHALLENGE')}</small><p>${s.ai}</p></div>
    ${i===3?`<a class="zhou" href="../trade-radar/story-zhou/?lang=${t('zh','en')}&amp;from=tl01" target="_blank" rel="noopener noreferrer">
      <img src="../trade-radar/story-zhou/01-800.webp" width="76" height="60" loading="lazy" alt="">
      <span>${t('延伸短篇 · 老周的雷達','Short read · Zhou’s Radar')}<b>${t('那支空掛鉤','The empty hook')} ↗</b></span>
    </a>`:''}
    <div class="seller-view">${seller(s)}</div>
    <div class="paul"><small>${t('Paul 的經驗判斷','PAUL’S JUDGMENT · TRANSLATED')}</small>
    <blockquote>${quotes[i][zh?0:1]}</blockquote></div>${basis('TL',i,t)}
   </aside></div>`:''}
 <div class="actions"><button data-go="${i-1}" ${!i?'disabled':''}>← ${t('上一幕','Back')}</button>
 <button class="primary" data-go="${i+1}" ${answered?'':'disabled'}>${i===4?t('整理決策筆記','Review decisions'):t('下一幕','Next act')} →</button></div>`
}
const mobile=matchMedia('(max-width:900px)')
function positionPlot(){
 if(!$('#plot .plot'))return
 if(mobile.matches)$('#insights').before($('#plot'))
 else if(i===0)$('.decision').append($('#plot'))
 else $('.left').append($('#plot'))
}
mobile.addEventListener('change',positionPlot)
function update(){
 const f=decision(i,a,t)
 $('.result').innerHTML=verdict(i)
 $('.result').dataset.warn=f.warn?'true':'false'
 if(i===4)$('#plot').innerHTML=timeline(a[4],t)
 if($('.jump'))$('.jump').textContent=f.label+' · '+f.value+' ↓'
}
function notes(){
 const x=a[4],m=terms(x)
 return [t('模擬新單 1,000 組 × US$26','New scenario: 1,000 sets × US$26'),
  t(`訂金 ${x.deposit}%（${usd(m.deposit)}），出貨後 ${x.lag} 天到倉驗收，付服務費的 ${x.share}%。驗收後 ${x.days} 天尾款 ${usd(m.balance)} 到期。`,
    `${x.deposit}% deposit (${usd(m.deposit)}). Accept on arrival ${x.lag} days after shipment and pay ${x.share}% of the service fee. Balance of ${usd(m.balance)} due ${x.days} days after acceptance.`),
  financing(x),...Object.entries(gates(t)).map(([k,v])=>v+' · '+(x[k]?t('假設備齊','Assumed documented'):t('未勾選','Unchecked')))]
}
function brief(){
 const lines=[document.title,t('合成試算，未核准。首單與專屬款分開核算。','Simulated and unapproved. The two orders are separate.')]
 story(t).forEach((s,n)=>{
  const f=decision(n,a,t)
  lines.push('',num(n)+' · '+s.title,t('你的選擇 · ','Your choice · ')+chosen(n),f.label+' · '+f.value,f.text)
  if(n===0)lines.push(t('合成稅率 9% + 15%，匯率 32。不得作為報關依據。','Assumed duty 9% + 15%, FX 32. Not a customs determination.'))
  if(n===1)lines.push('USD/TWD '+a[1].fx)
  for(const r of f.rows)lines.push(r.join(' · '))
  if(n===4)lines.push(...notes())
  lines.push(t('AI 反問（預寫） · ','Prepared AI challenge · ')+s.ai,labels()[role]+' · '+s.roles[role],
   t('Paul 的經驗判斷 · ','Paul’s judgment · ')+quotes[n][zh?0:1])
 })
 lines.push('',t('下次報價前：對照實際稅單、匯兌成本、付款日及終端銷售。','Before requoting, reconcile actual duty, FX costs, payment date and sell-through.'))
 return lines.join('\n')
}
function closing(){
 return `<section class="closing"><small class="eyebrow">TL-01　/　${t('決策筆記','DECISION BRIEF')}</small>
 <h1 tabindex="-1">${t('簽字前，再看一次。','Before you sign')}</h1>
 <p>${t('點一幕回看。首單和量販新提案分開計算，不能相加。','Open any act to revisit it. Do not add the pilot and new retail proposal together.')}</p>
 ${a.map((x,n)=>{const f=decision(n,a,t);return `<button class="review-row" data-go="${n}"><i class="letter">${num(n)}</i><span><b>${chosen(n)}</b><small>${f.label} · ${f.value}　${f.text}</small></span><span>↗</span></button>`}).join('')}
 <p>${t('下一次報價，先核對實際稅單、換匯成本、到款日和終端銷售。','Reconcile duty, FX costs, payment dates and sell-through before the next quote.')}</p>
 <div class="actions"><button data-go="4">← ${t('回到條件','Review terms')}</button><button class="primary" id="save">${t('下載決策筆記','Download brief')} ↓</button></div></section>`
}
function draw(){
 const all=story(t)
 document.documentElement.lang=zh?'zh-Hant':'en'
 relatedCases('TL-01',t('zh','en'),i===5)
 document.title=t('TL-01 · 五五分，分的是哪一筆？','TL-01 · Half of which duty?')
 $('#series').textContent=t('MIT 台灣手工具銷美','TAIWAN TOOLS · US RETAIL')
 $('#reset').textContent=t('重來','Restart')
 $('#lang').textContent=t('English','中文')
 $('#rail').setAttribute('aria-label',t('五幕進度','Act navigation'))
 $('#rail').innerHTML=all.map((s,n)=>`<button data-go="${n}" aria-current="${i===n?'step':'false'}" ${canEnter(a,n)?'':'disabled title="'+t('請先完成前一幕','Complete the preceding act first')+'"'}><i>${num(n)}</i>${s.name}</button>`).join('')
 $('#play').innerHTML=i===5?closing():act(all[i])
 if(i<5&&a[i].choice){update();positionPlot()}
 $('#disclosure').textContent=t('示範／成效未驗證 · 稅率、匯率與交易條件為演練，AI 反問預寫，承諾須人工核准。','Demo · Outcomes unverified. Illustrative rates and terms. AI prompts are prewritten. Commitments require human approval.')
 $('#exit').textContent=t('回雷達站 · 五金','TradeRadar Station · Tools')
 $('#exit').href='../trade-station/?case=us-tools&lang='+t('zh','en')
}
function navigate(n){
 if(!canEnter(a,n))return
 i=n;draw();$('h1').focus({preventScroll:true});scrollTo(0,0)
}
function reviseField(k,v){
 const next=revise(a,i,k,v)
 if(next===a)return
 if(a.slice(i+1).some(x=>x.choice)&&!confirm(t('修改會清除後續決策，繼續嗎？','Changing this clears later decisions. Continue?'))){draw();return}
 const first=!a[i].choice
 a=next
 if(k!=='choice'){update();return}
 draw()
 $('[data-choice="'+v+'"]').focus({preventScroll:true})
 if(first){
   const target=$('.options')||$('.plot')||$('#insights')
   target.scrollIntoView({block:'nearest',behavior:'instant'})
 }
}
document.addEventListener('change',e=>{
 const el=e.target
 if(el.dataset.key)reviseField(el.dataset.key,el.type==='checkbox'?el.checked:Number(el.value))
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.go!==undefined)navigate(+d.go)
 else if(d.choice)reviseField('choice',d.choice)
 else if(d.role!==undefined){
  role=+d.role
  $('.seller-view').innerHTML=seller(story(t)[i])
  $('[data-role="'+role+'"]').focus({preventScroll:true})
 }else if(b.id==='lang'){zh=!zh;draw()}
 else if(b.id==='reset'){
  if(a.some(x=>x.choice)&&!confirm(t('清除本次演練？','Reset this exercise?')))return
  a=fresh();role=1;navigate(0)
 }else if(b.id==='save'){
  const l=document.createElement('a')
  l.href=URL.createObjectURL(new Blob(['\ufeff'+brief()],{type:'text/plain;charset=utf-8'}))
  l.download='TL-01-'+t('zh','en')+'.txt'
  l.click();setTimeout(()=>URL.revokeObjectURL(l.href),2000)
 }
})
draw()
