import {proofLens} from './turn-proof.js?v=auto'
import {scene,script} from './turn-scenes.js?v=auto'
import {experiment,paths} from './turn-industries.js?v=auto'
import {example,turning,applyTurn} from './turn-model.js?v=auto'
import {invitation} from './deal-invitation.js?v=auto'
import {saveLesson,showLessons} from './find/counter-notes.js?v=auto'

const action=(key,label)=>`<button data-tp="${key}">${label}</button>`
export function modes(t,mode){
 return `<div class="tp-modes">${[['guide',t('先看示範','See example')],['own',t('自己判斷','My decision')],['story',t('交易復盤','The Deal Story')],['beyond',t('本案決策會議','Deal review')]].map(([k,label])=>`<button data-tp="${k}" aria-pressed="${k===mode}">${label}</button>`).join('')}</div>`
}
function visual(id,s,r,t){
 if(Object.hasOwn(paths,id))return scene(id,s,r,t)
 if(id==='jp')return `<div class="tp-colours">${r.qty.map((n,i)=>`<div><b>${[t('藍色','Blue'),t('珊瑚','Coral'),t('鼠尾草','Sage')][i]}</b><div class="tp-stack"><svg viewBox="0 0 100 160" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="stripe${i}" patternUnits="userSpaceOnUse" width="12" height="12"><path d="M-3 3L3-3M0 12L12 0M9 15L15 9" stroke="currentColor" stroke-width="4"/></pattern></defs><rect y="${160-n}" width="100" height="${n}" fill="currentColor"/><rect y="${160-n-r.extra[i]}" width="100" height="${r.extra[i]}" fill="url(#stripe${i})"/></svg></div>${n} + ${r.extra[i]}</div>`).join('')}</div><p>${t('實色為詢量，斜紋為多做的數量。只看藍色還能補幾件？','Solid = requested. Stripes = extra units. How much blue can cover a reorder?')}</p>`
 if(id==='uk'){
   const start=s.b?[0,0]:s.maker?[0,7]:[7,0],scale=62
   return `<div class="tp-gantt">${[ [t('製傘','Umbrella'),start[0],45],[t('背包','Bag'),start[1],30],[t('合包','Pack'),r.finish-2-4*s.event,2],...(s.event?[[t('複驗','Recheck'),r.finish-4,4]]:[]) ].map(([name,d,n])=>`<div><span>${name}</span><svg viewBox="0 0 ${scale} 10" preserveAspectRatio="none" aria-hidden="true"><rect x="${d}" y="3" width="${n}" height="4" rx=".5"/><path d="M${r.limit} 0v10" stroke="#b13925" stroke-width=".6"/></svg><strong>D${d+n}</strong></div>`).join('')}</div><p>${t('紅線為第 '+r.limit+' 天出貨期限。兩廠並行，等較慢的那一廠完成才合包。','Red line = day '+r.limit+' dispatch. Packing starts after both suppliers finish.')}</p>`
 }
 return `<div class="tp-wall ${s.fault?'tp-fault':''}">${[1,2,3,4,5].map(i=>`<div><b>0${i}</b></div>`).join('')}</div><p>${s.fault?t('03 偏深 · 隔離待驗，先核批號與留樣。','03 is darker · Hold for lot and sample checks.'):t('同牆五幅 · 色差示意，實際驗收以簽樣和批號為準。','Five drops on one wall. Verify real batches against the signed sample.')}</p>`
}
export function turnView(host,{id,zh,t,lens,history,mode,index,what}){
 const guided=mode==='guide',demo=guided||history.length===1
 const path=demo?example(id):history
 const end=guided?index:path.length-1
 const active=path.slice(0,end+1)
 if(what){
   const last=active.at(-1)
   const [k,n]=experiment(id,last,t)??(id==='jp'?['b',1-last.b]:id==='uk'?(last.b?['b',0]:['maker',1-last.maker]):['fault',1-last.fault])
   active.push(applyTurn(id,last,k,n))
 }
 const s=active.at(-1)
 const {rows,i,why}=turning(id,active,t),r=rows.at(-1),v=invitation(id,lens,zh)
 const content={
 jp:[t('東京','Tokyo'),t('第三種顏色','The third colour'),t('第一批三色各 100 件，下一次只補藍色，還接得下來嗎？','100 in each colour. What if the next order is blue only?'),
  [t('先逐色算。每色最低 150，多出的 150 件由誰承擔？','At 150 per colour, who takes the extra 150?'),t('改為兩色，剛好做 300 件。先問買方是否肯放棄第三色。','Two colours fit 300. Will the buyer drop a shade?'),t('買方堅持三色。把第三色放回來，庫存也回來了。','The buyer insists on all three. The surplus returns.'),t('假設我方留貨，先把存貨預算送審。','Assume we keep the surplus. Submit the inventory budget for review.'),t('佐藤只要補藍色 50 件。多做的 50 件藍碗可以用嗎？','Sato needs 50 blue bowls. Can we use the extra blue stock?')],
  t('混色先拆每色底量，補單前核對庫存所有權、色號和可用數。','Check each colour minimum, stock ownership, shade and unallocated quantities before reordering.')],
 uk:[t('倫敦','London'),t('兩份簽樣','Two approvals'),t('兩家工廠，只有一個出貨日。先簽哪一份？','Two suppliers, one dispatch date. Which sample goes first?'),
  [t('先簽背包，雨傘晚七天開工。離第 50 天還差幾天？','Bag first delays the umbrella by seven days. Can the set ship by day 50?'),t('先簽雨傘，不必加班就能換回七天。三天餘裕夠嗎？','Umbrella first recovers seven days without overtime. Is a three-day buffer enough?'),t('合包複驗多用四天。還能承諾原出貨日嗎？','Rechecking adds four days. Can we keep the dispatch promise?')],
  t('先排最長工序，合包前留出複驗時間。出貨日和活動到貨日分開談。','Release the longest job first. Reserve recheck time and separate dispatch from event arrival.')],
 ae:[t('杜拜','Dubai'),t('第三卷的顏色','The third roll'),t('同一面飯店走廊，能接受一卷顏色不同嗎？','Would a single darker roll pass on the same hotel wall?'),
  [t('詢單只有 300 卷。單價較低的工廠要做 350 卷，誰墊付多出的 50 卷？','The lower unit price requires 350 rolls. Who funds the extra 50?'),t('換短單廠。單價從 18 升到 20 美元，為什麼墊款反而減少？','The short-run mill charges $20 instead of $18. Why does funding fall?'),t('試談預付四成。資金壓力降低，還缺什麼才能交貨？','Model a 40% advance. What else is required before delivery?'),t('現場發現第三卷偏深。先停哪一步？','The third roll is darker. What must stop first?')],
  t('按同牆分配染批，留存卷號與簽樣，先約定補卷及重貼責任。','Map dye lots to walls. Keep roll IDs and samples, and agree replacement and rehanging costs.')]
 }[id]
 const [city,name,question,steps,rule]=content??script(id,t)
 const label=guided?t('先看示範','WORKED EXAMPLE'):t('交易復盤','THE DEAL STORY')
 const advance=guided&&end<path.length-1
 const nav=advance?action('next',t('下一步','Next')+' '+(end+1)+'/'+path.length+' →'):`<small>${label}</small>`
 host.innerHTML=`<div class="tp-top"><button data-tp="back">← ${t('回交易實戰','Back to deal')}</button>${nav}<button data-tp="language">${t('English','中文')}</button></div>
 <article class="tp-card">
 <header><div><small>${city}　 /　 ${v.buyer}　 ·　 ${what?t('另試假設，未套用','What if · not applied'):demo?t('獨立示範','Worked example'):t('本次操作','Your decisions')}</small>
 <h2 tabindex="-1">${name}</h2><p>${question}</p></div><img src="${v.face}-neutral-480.webp" alt=""></header>
 <div class="tp-origin">${v.different?t('雷達首選','Radar lead')+' · '+v.radar+'　 /　 ':''}${t('模擬詢單','Practice')} · ${v.firm}　 ·　 ${v.different?v.note:v.title}<br>${v.rule}</div>
 <div class="tp-layout"><section class="tp-figure"><small>${r.label}</small><strong>${r.metric}</strong><b>${r.title}</b><p>${r.note}</p>
 ${visual(id,s,r,t)}
 <div class="tp-stamp">${t('下一步','Next step')}　${r.action}</div>${Object.hasOwn(paths,id)?proofLens(id,s,r,t):''}</section>
 <section class="tp-log"><small>${guided?t('先看示範','WORKED EXAMPLE'):t('交易復盤','THE DEAL STORY')}　 /　 ${active.length} · ${path.length+Number(what)}</small>
 <h3>${guided?steps[index]:t('哪一步改變了判斷？','Where did the decision change?')}</h3>
 ${rows.length>6?`<small>${t('列印只列起點、轉折前後和最後條件。','Print includes opening, turning point and final terms.')}</small>`:''}
 <ol class="${rows.length>6?'tp-long':''}">${rows.map((row,n)=>`<li class="${n===i?'turn':''} ${n===0||n===i-1||n===i||n===end||n===rows.length-1?'key-frame':''}"><span>${String(n+1).padStart(2,'0')}</span><div><b>${row.title}</b><p>${row.note}</p></div><strong>${row.metric}</strong></li>`).join('')}</ol>
 ${advance?'':`<div class="tp-insight"><small>${t('轉折點','THE TURNING POINT')}　${i>0?' / '+String(i+1).padStart(2,'0'):''}</small><p>${why}</p></div>`}
 </section></div>
 <div class="tp-actions">${guided&&end?action('prev',t('上一步','Previous')):''}${!guided&&!what&&demo?action('practice',t('帶示範 A／B 試談 ↗','Rehearse demo A/B ↗')):''}${!guided?action('what',what?t('還原假設','Restore'):experiment(id,s,t)?.[2]??(id==='jp'?t('換餘貨歸屬','Change ownership'):id==='uk'?t('換簽樣順序','Swap sign-offs'):t('切換色差情境','Toggle shade issue'))):''}${guided?(end===path.length-1?action('beyond',t('召開本案決策會議','Open deal review')):'')+action('recap',t('看完整復盤','Full story')):(what?'':action('beyond',t('召開本案決策會議','Open deal review')))+action('print',t('列印主管摘要','Print decision note'))}${action('own',t('自己判斷 →','My decision →'))}${!demo&&!what?action('talk',t('帶目前方案去 Well Said ↗','Take my plan to Well Said ↗')):''}</div>
 ${!guided?`<div class="tp-reflect"><label>My Trade Playbook　·　${t('下次先談什麼？只記通用準則。','What comes first next time? Keep a general rule only.')}<textarea maxlength="360"></textarea></label>${action('save',t('只存準則到本機','Save rule on device'))}<span role="status"></span><details><summary>${t('查看已存準則','Saved rules')}</summary><div></div></details></div>`:''}
 <footer>${t('八種產品，八場抉擇，八堂國際貿易實戰課。','Eight products. Eight decisions. Eight lessons in international trade.')}<br>${t('合成示範 · 未核准、未承諾交貨。財務壓測與正式送審另行核對。','Simulation · No approval or delivery promise. Verify financial exposure separately.')}</footer></article>`
 if(!guided){
   const box=host.querySelector('.tp-reflect'),notes=box.querySelector('details div')
   box.querySelector('textarea').oninput=e=>{host.lesson=e.target.value}
   box.querySelector('textarea').value=host.lesson??rule
   box.querySelector('[data-tp=save]').onclick=()=>{
     box.querySelector('[role=status]').textContent=saveLesson(box.querySelector('textarea').value,t)
     showLessons(notes,t)
   }
   showLessons(notes,t)
 }
}