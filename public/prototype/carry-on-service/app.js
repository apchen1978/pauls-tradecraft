import {relatedCases} from '../decision-room/cases.js?v=auto'
import {basis} from '../wallpaper-seven-days/basis.js?v=auto'
import {comparison,wheelDiagram} from './visuals.js?v=auto'
import {sellerView,sellerNote} from '../wallpaper-seven-days/seller.js?v=auto'
import {acts,fresh,revise,canEnter,model} from './model.js?v=auto'
import {story} from './story.js?v=auto'
import {feedback,usd} from './analysis.js?v=auto'
import {quotes} from './quotes.js?v=auto'
let seller=1,wholesale=false
const $=id=>document.getElementById(id)
let zh=new URLSearchParams(location.search).get('lang')!=='en',a=fresh(),i=0
const t=(x,y)=>zh?x:y
const quote=n=>quotes[n][zh?0:1]
const rows=pairs=>'<dl>'+pairs.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>'
const name=n=>story(t,wholesale)[n].options[acts[n].choices.indexOf(a[n].choice)]
function inputs(){
 const chips=(k,label,values,fn)=>'<b>'+label+'</b><div class="chips">'+values.map(v=>'<button data-key="'+k+'" data-v="'+v+'" aria-pressed="'+(a[i][k]===v)+'">'+fn(v)+'</button>').join('')+'</div>'
 const tick=(k,l)=>'<label class="tick"><input type="checkbox" data-tick="'+k+'" '+(a[i][k]?'checked':'')+'>'+l+'</label>'
 if(i===1)return chips('extra',wholesale?t('總倉分送另收多少？','Onward fee from depot'):t('升級帳單怎麼寫？','What does the bill say?'),[0,9999],v=>wholesale?usd(v):v?'$99.99 + $35':t('只付 $35','$35 total'))+
 tick('writing',wholesale?t('批發商書面承擔分送費','Wholesaler covers onward freight in writing'):t('門市書面確認為一次性例外','Store confirms a one-time exception in writing'))+
 tick('hold',t('追查七件批號，隔離同批並暫緩下批裝櫃','Check the lot codes on all seven reports, isolate matching stock and hold loading'))
 if(i===2&&a[i].choice==='advance')return tick('rate',t('已核實工資合理','Local rate verified'))+tick('terms',t('書面確認墊款不認責，未經雙方同意不得扣款','Written terms preserve liability review and bar unilateral deductions'))
 if(i===3)return chips('jobs',t('假設維修件數','Repair scenario'),[30,40],String)+(a[i].choice==='trade'?tick('free',t('假設工廠同意隨櫃 FOC（免費）提供 120 組','Assume 120 free kits (FOC) from the factory'))+tick('local',t('假設買方負責分送及工資','Assume the buyer covers distribution and labour')):'')
 if(i===4)return chips('returns',t('總退貨量','All returns'),[20,60,100],v=>v/20+'% · '+v)+chips('verified',t('其中雙方已確認的製造瑕疵','Jointly verified manufacturing defects'),[0,10,20],String)+
 chips('bps',t('試算折讓率（假設按本單發票總額）','Allowance scenario (% of invoice)'),[50,100,200],v=>v/100+'%')+
 (a[i].choice==='allowance'?tick('history',t('有歷史製造瑕疵率支持','Supported by historical defects'))+tick('exclusive',t('書面排除另行逐件追扣','Written exclusion of per-item deductions'))+tick('report',t('定期回報原因及批號','Regular reason and lot reports'))+tick('consent',t('不得單方扣款','No unilateral deductions')):'')
 return ''
}
function report(){
 const text=[wholesale?t('大批發商 · 通路演練','Wholesale scenario'):t('零售商 · 直接售後','Retail scenario'),t('LG-01 · 談判備忘｜合成演練，未核准','LG-01 · Negotiation brief | Illustrative, unapproved')]
 for(const [n,s] of story(t,wholesale).entries()){
  const f=feedback(n,a,t,wholesale)
  text.push('',(n+1)+' · '+s.name+' / '+name(n),f.label+' '+f.value,f.text,...f.rows.map(r=>r.join(' · ')),t('AI 反問 · ','AI challenge · ')+f.ai,sellerNote('luggage',n,seller,t),t('Paul 的經驗判斷 · 零售原案節錄（文字整理） · ','Paul’s judgment · edited retail excerpt · ')+quote(n))
  const yn=v=>v?t('是','Yes'):t('否','No')
  if(n===1)text.push(t('書面確認 / 隔離及暫緩出貨','Written terms / lot hold')+' · '+[a[1].writing,a[1].hold].map(yn).join(' / '))
  if(n===3){
    text.push(t('假設維修件數','Repair jobs')+' · '+a[3].jobs)
    if(a[3].choice==='trade')text.push(t('工廠免費備輪 / 買方承擔當地服務','Factory FOC / buyer covers local service')+' · '+[a[3].free,a[3].local].map(yn).join(' / '))
  }
  if(n===4&&a[4].choice==='allowance')text.push(t('有歷史依據 / 書面禁止逐件追扣 / 定期原因及批號 / 禁止單方扣款','Defect history / no per-item charges / regular reasons and lots / no unilateral offsets')+' · '+[a[4].history,a[4].exclusive,a[4].report,a[4].consent].map(yn).join(' / '))
 }
 const x=a[4]
 text.push('',t('末幕假設（退貨、核實瑕疵、折讓率）','Returns / verified / allowance'),[x.returns,x.verified,x.bps/100+'%'].join(' / '),quote(5))
 return text.join('\n')
}
const compact=matchMedia('(max-width:900px)')
function placeComparison(){
 const chart=document.querySelector('.remedies')
 if(!chart)return
 document.querySelector(compact.matches?'.live':'.visual').after(chart)
}
compact.addEventListener('change',placeComparison)

function render(){
 const inspectionOpen=$('inspection')?.open && !!a[0].choice

 const all=story(t,wholesale),m=model(a,wholesale),s=all[i]
 document.documentElement.lang=zh?'zh-Hant':'en'
 relatedCases('LG-01',t('zh','en'),i===5)
 document.title=t('兩美元的輪子 · 美國登機箱','The two-dollar wheel · US carry-ons')
 $('lang').textContent=t('English','中文')
 $('series').textContent=t('LG-01　美國登機箱','LG-01　US CARRY-ONS')
 $('reset').textContent=t('重來','Restart')
 $('disclosure').textContent=t('示範／成效未驗證 · AI 反問預寫 · 費率為假設，須人工核准','Demo · Outcomes unverified · Prepared AI prompts · Illustrative rates require approval')
 $('exit').textContent=t('回雷達站 · 登機箱','TradeRadar Station · Carry-ons')
 $('exit').href='../trade-station/?case=us-carryon&lang='+t('zh','en')
 $('channel').innerHTML=`<small>${t('買家是誰？','Buyer')}</small><button data-channel="retail" aria-pressed="${!wholesale}">${t('零售商','Retailer')}</button><button data-channel="wholesale" aria-pressed="${wholesale}">${t('大批發商','Wholesaler')}</button>`
 $('rail').innerHTML=all.map((v,n)=>'<button data-go="'+n+'" aria-current="'+(n===i?'step':'false')+'" '+(canEnter(a,n)?'':'disabled')+'><i>0'+(n+1)+'</i>'+v.name+'</button>').join('')
 if(i===5){
 $('play').innerHTML='<div class="final-title"><small class="eyebrow">LG-01 / '+t('談判備忘','Negotiation brief')+'</small><h1>'+t('這張單，你怎麼回？','What will you tell the buyer?')+'</h1><p>'+t('各幕為不同範圍，金額不可累加。點任一幕重新檢視。','Amounts have different scopes. Review each decision separately.')+'</p></div>'+all.map((v,n)=>{const f=feedback(n,a,t,wholesale);return '<button class="review-row" data-go="'+n+'"><span class="letter">'+(n+1)+'</span><span><b>'+name(n)+'</b><small>'+f.label+' · '+f.value+' · '+f.text+'</small></span><span>↗</span></button>'}).join('')+'<div class="paul"><small>PAUL CHEN</small><blockquote>'+quote(5)+'</blockquote></div><button class="primary" data-save>'+t('下載談判備忘','Download brief')+'</button>';return
 }
 const f=a[i].choice?feedback(i,a,t,wholesale):null
 const carry=['',t('上一幕','Previously')+' · '+name(0),t('上幕處理費另列','Prior remedy, tracked separately')+' · '+(m.alternative===null?t('未授權','Pending'):usd(m.alternative)),t('首批擬墊款，與新單分開','Advance on first lot, separate from repeat order')+' · '+usd(m.advance),t('上幕報價','Previous offer')+' · '+usd(m.unit)+' × 2,000 = '+usd(m.invoice)][i]
 const extra=f?inputs():''
 $('play').innerHTML=`<div class="spread"><div class="lg-left"><div class="visual"><figure data-art="${i}"><img src="../trade-radar/story-zhe/${s.art}.webp" srcset="${s.art}-800.webp 800w, ../trade-radar/story-zhe/${s.art}.webp 1200w" sizes="(max-width:900px) 92vw, 610px" width="1200" height="1500" alt=""><span class="time">${s.time}</span><figcaption><small>${s.voice}</small><p>${s.line}</p></figcaption></figure>
 <div class="stats">${s.stats.map(([v,k])=>'<div><b>'+v+'</b><span>'+k+'</span></div>').join('')}</div>
 </div>${i===4&&f?comparison(m,a[4],wholesale,t):''}</div>
 <div class="decision"><small class="eyebrow">${t("兩美元的輪子","The two-dollar wheel")}　/　0${i+1}　${s.name}</small><h1>${s.title}</h1><p class="lead">${s.lead}</p><p class="carry">${carry}</p>
 <h2>${s.ask}</h2><div class="choices">${s.options.map((o,n)=>'<button data-choice="'+n+'" aria-pressed="'+(a[i].choice===acts[i].choices[n])+'"><span class="letter">'+'ABCD'[n]+'</span><b>'+o+'</b></button>').join('')}</div>
 ${extra?'<div class="options">'+(i===4?'<b class="live" aria-live="polite">'+f.label+' · '+f.value+'</b>':'')+extra+'</div>':''}
 <p class="hint">${f?t('下方可看試算、AI 反問與 Paul 的判斷。','See the figures, AI challenge and Paul’s judgment below.'):t('先選一個做法，再看試算與反例。','Choose first to reveal the figures and a counterexample.')}</p></div></div>
 ${i===0?wheelDiagram(t,inspectionOpen):''}
 ${f?`<div class="insights"  id="insights"><section class="result" aria-live="polite"><small>${f.label}</small><strong id="metric">${f.value}</strong><p>${f.text}</p>${rows(i===4?f.rows.slice(0,1):f.rows)}
 ${i===4?'<p class="fine">'+t('三種求償方式分開比較，不重複計算。假設比例非 Paul 的報價。','Alternative terms only. Do not add them. Rates are illustrative.')+'</p>':''}</section>
 <aside class="advice"><div class="challenge"><small>${t('AI 反問 · 預寫','PREPARED AI CHALLENGE')}</small><p>${f.ai}</p></div>
 ${sellerView('luggage',i,seller,t)}
 <div class="paul"><small>${t('Paul 的經驗判斷 · 零售原案節錄（文字整理）','PAUL’S JUDGMENT · ORIGINAL RETAIL CASE')}</small><blockquote>${quote(i)}</blockquote>${i===4?'<p class="motto">'+quote(5)+'</p>':''}</div>${basis('LG',i,t)}</aside></div>`:''}
 <div class="actions"><button data-go="${i-1}" ${i?'':'disabled'}>← ${t('上一幕','Back')}</button><button class="primary" data-go="${i+1}" ${f?'':'disabled'}>${i===4?t('整理談判備忘','Review brief'):t('下一幕','Next')} →</button></div>`
 placeComparison()
}
function start(){render();window.scrollTo(0,0)}
function change(k,v){
 const next=revise(a,i,k,v)
 if(next===a)return
 if(a.slice(i+1).some(x=>x.choice)&&!confirm(t('修改後需重選後續各幕。繼續嗎？','Reset later decisions and continue?'))){render();return}
 const first=!a[i].choice
 a=next;render()
 if(first)document.querySelector('.options,#insights')?.scrollIntoView({block:'start'})
 else document.querySelector('[data-key="'+k+'"][data-v="'+v+'"],[data-tick="'+k+'"],[data-choice="'+acts[i].choices.indexOf(v)+'"]')?.focus({preventScroll:true})
}
document.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.channel){
   const next=d.channel==='wholesale'
   if(next===wholesale)return
   if(a.some(x=>x.choice)&&!confirm(t('換買家會從第一幕重新演練。繼續嗎？','Changing buyers restarts the case. Continue?')))return
   wholesale=next;a=fresh();i=0;start()
   document.querySelector(`[data-channel="${d.channel}"]`).focus({preventScroll:true})
 }else if(d.seller!==undefined){
   seller=Number(d.seller)
   b.closest('.seller-view').outerHTML=sellerView('luggage',i,seller,t)
   document.querySelector(`[data-seller="${seller}"]`).focus({preventScroll:true})
 }else if(b.id==='lang'){zh=!zh;render()}
 else if(b.id==='reset'){if(confirm(t('清除本次演練？','Clear this session?'))){seller=1;a=fresh();i=0;start()}}
 else if(d.go!==undefined&&canEnter(a,+d.go)){i=+d.go;start()}
 else if(d.choice!==undefined)change('choice',acts[i].choices[+d.choice])
 else if(d.key)change(d.key,+d.v)
 else if(d.save!==undefined){const l=document.createElement('a');l.download='LG-01-'+t('zh','en')+'.txt';l.href=URL.createObjectURL(new Blob(['\ufeff'+report()],{type:'text/plain;charset=utf-8'}));l.click();setTimeout(()=>URL.revokeObjectURL(l.href),2000)}
}
document.onchange=e=>{if(e.target.dataset.tick)change(e.target.dataset.tick,e.target.checked)}
start()
