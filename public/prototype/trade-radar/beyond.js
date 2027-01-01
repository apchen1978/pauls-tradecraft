import {objection,prompt} from './beyond-coach.js?v=auto'
import {assess,signature} from './turn-model.js?v=auto'
import {alternatives} from './beyond-cases.js?v=auto'
import {art} from './beyond-art.js?v=auto'
import {code,compareBase,proposal,detail,explore,gate,impact,money} from './beyond-model.js?v=auto'
import {readBook,writeBook} from './negotiation/book.js?v=auto'
import {plan,worksheetTerms} from './negotiation/deal-ticket.js?v=auto'
import {invitation} from './deal-invitation.js?v=auto'
import {esc} from './lesson/desk.js?v=auto'
import {prepare} from './negotiation/prepare.js?v=auto'

const btn=(key,label,hot=false)=>`<button type="button" data-bo="${key}" class="${hot?'bo-hot':''}">${label}</button>`
const prompts={
 ae:['先隔離偏色卷。換卷後還能同批嗎？','Can replacements come from the same dye lot?','如果重貼整面牆，人工由誰承擔？','Who covers rehanging the entire wall?','哪一份同牆卷號表有設計方簽認？','Who signed the wall-by-wall roll map?'],
 de:['先試縫再放量，布耗增加多少？','How much cloth does the pilot add?','如果每片加長，能否仍按原箱規包裝？','Does a longer panel still fit the same carton?','烘法換了，拿哪份整片報告驗收？','Which full-panel test covers the changed dryer?'],
 us:['一箱備件能服務幾個地區？','Which service regions can one kit shipment cover?','倉庫分寄與二次到府會吃掉多少節省？','How much of the saving goes to dispatch and call-backs?','哪張孔距圖對得上出貨批號？','Which mounting drawing matches the shipped lot?'],
 sg:['先請客戶借一台帶套的平板。','Ask for the actual sleeved device.','為了首批訂單開版，另外的材料誰買？','Who pays for excess material on this trial?','只量淨寬不夠，拉鍊轉角會不會卡？','Width alone is insufficient. Does the zip clear the corners?'],
 jp:['先問買手哪兩色不能少。','Which two shades must stay on the shelf?','如果六個月沒有補單，存貨歸誰？','Who owns the surplus if no reorder arrives in six months?','跨批補藍色，用哪個簽樣核色？','Which approved blue is the match for the next run?'],
 uk:['先鎖定傘廠簽樣日。','Secure the umbrella approval slot first.','分開運輸要多付多少才能買回一天？','How much would one day saved cost in extra freight?','如果合包要重驗，誰保留了時間？','Where is the reinspection buffer?'],
 au:['先把瓶身和蓋子的採購量拆開。','Separate the body and lid commitments.','買方說代存，願意在哪一天付清？','The buyer offers storage. When will they pay?','品牌改色後，哪些零件還能用？','Which components survive a rebrand?'],
 'tools-us':['採購簽回日能早於鎖價截止嗎？','Can purchasing sign before the lock expires?','匯率變動時，哪一方補差額？','Who absorbs an FX move?','改交易條件後，誰核實產地和進口文件？','Who rechecks origin and import documents under new terms?']
}
const weak=x=>/^(我想試試看|不知道|不清楚|試試看|隨便|不知道怎麼辦|idk|not sure|i don.t know|just try|test)[。.!？?]*$/i.test(x.trim())
function challenge(id,t,a,focus){
 const p=prompts[id],q=t(p[focus*2],p[focus*2+1])
 return [q,t('你接受的代價是「'+a.cost+'」。如果「'+a.stop+'」，什麼證據會讓你撤回這個決定？','You accept '+a.cost+'. If this happens — '+a.stop+' — what evidence would make you withdraw?')]
}
export function beyond({id,zh,lens,held,current,pinned,cache,demo,showOptions=false}){
 const key=JSON.stringify([id,signature(current),pinned&&signature(pinned),current.contact])
 const base=compareBase(id,current,pinned)
 if(cache.key!==key)Object.assign(cache,{key,step:0,lane:pinned?'B':'A',idx:0,notes:{}})
 if(showOptions){cache.step=1;cache.lane=pinned?'B':'A'}
 const d=document.createElement('dialog')
 d.className='bo';d.setAttribute('aria-labelledby','bo-title')
 const t=(a,b)=>zh?a:b
 const one=s=>d.querySelector(s)
 const titles=()=>['The Decision Room','Find Another Way','Defend Your Decision']
 const roles=()=>[t('採購主管','Procurement'),t('財務主管','Finance'),t('品管主管','Quality')]
 const ask=()=>alternatives(id,t)[cache.idx]
 const state=()=>base[cache.lane]
 const data=()=>cache.notes[cache.lane+cache.idx]??={v:detail(id,state(),cache.idx,t).init,reason:'',reply:'',focus:1,fees:{},confirmed:false,held:false}
 function facts(){
   const original=state(),p=proposal(id,original,cache.idx),o=assess(id,original,t),r=assess(id,p,t)
   const n=data(),test=explore(id,p,cache.idx,n.v,t)
   const stop=gate(id,p,t)|| (test.stop?t('壓測未通過','Stress failed'):'')||(n.held?t('主管暫緩','Held'):'')
   const calc=impact(n.fees)
   const basis=signature(p)===signature(original)
   const scope=basis?t('原案壓測 · 新提案效果待核','Baseline stress · proposal unverified'):t('局部試算 · 其餘條件待核','Partial estimate · other terms unverified')
   const follow=basis&&id==='uk'&&cache.idx===2?t('等兩批到倉日、當地工時和運費報價，才能算新交期。','Await both warehouse dates, assembly time and freight quotes before estimating a new date.'):basis?t('先核對','Verify first')+' · '+ask().proof:t('另核成本與履約條件。','Verify costs and fulfilment separately.')
   const status=held?t('名單暫緩','Radar hold'):stop?t('暫緩承諾','Hold'):basis?t('新提案待核','Proposal unverified'):!n.confirmed?t('待驗證','Verify'):!calc?t('待詢價','Quote needed'):calc.net<0?t('重談成本','Reprice'):!n.reason.trim()||!n.reply.trim()||weak(n.reason)||weak(n.reply)?t('待答辯','Defence pending'):t('送審候選','For review')
   return {o,p,r,test,stop,calc,status,n,basis,scope,follow,a:ask()}
 }
 function card(f){
   const {r,p,test,n}=f
   const controls=detail(id,p,cache.idx,t)
   return `<section class="bo-panel"><small>${t('產業壓測','INDUSTRY TEST')} · ${controls.name}</small>
   <div class="bo-switch">${controls.values.map(v=>`<button data-val="${v}" aria-pressed="${n.v===v}">${v} ${controls.unit}</button>`).join('')}</div>
   <div class="ad-basis">${f.scope}<br>${f.follow}</div>
   ${art(id,p,r,test.data,t)}
   <div class="bo-value"><strong>${test.figure}</strong><p>${test.note}</p></div>
   <p class="bo-hint">${t('單項壓測不含新提案的未報費用。','One-factor test. Unquoted alternative costs excluded.')}</p></section>`
 }
 function gateLine(f){
   return `<div class="bo-gate"><b>${f.stop||t('待核對','Open checks')}</b>　${f.a.proof}</div>`
 }
 function debate(f){
   const p=prompts[id],o=assess(id,state(),t)
   return `<div class="bo-bases">${['A','B'].map(k=>{
     const z=assess(id,base[k],t)
     return `<button data-base="${k}" aria-pressed="${cache.lane===k}"><span>${k}　${z.title}</span><b>${z.metric}</b><em>${z.note}</em></button>`
   }).join('')}</div>
   <p class="bo-hint">${demo?t('A 是比較起點，B 是示範終局。','A is the reference. B is the worked ending.'):pinned?t('A 為你保留的方案，B 為目前條件。','A is pinned. B is current.'):t('A 是目前條件。B 只換供應路線，用作對照。','A is current. B tests the other supply route.')}</p>
   <div class="bo-people">${roles().map((role,i)=>`<section><div><i class="bo-face face${i}"></i><b>${role}</b></div>
   <p>${t(p[2*i],p[2*i+1])}</p><em>${[o.title,o.label+' · '+o.metric,gate(id,state(),t)||t('證據待核','Evidence due')][i]}</em></section>`).join('')}</div>
   <div class="bo-question"><small>${t('第二輪 · 交叉質疑','ROUND TWO · CHALLENGE')}</small><p>${t('財務問採購：為了「'+f.a.gain+'」，值得承擔「'+f.a.cost+'」嗎？','Finance to procurement · Does “'+f.a.gain+'” justify “'+f.a.cost+'”?')}</p>
   <p>${t('品管追問：若「'+f.a.stop+'」，先查哪份文件？','Quality · If “'+f.a.stop+'”, which record would settle it?')}</p></div>
   <div class="bo-actions">${btn('alt','Find Another Way →',true)}</div>`
 }
 function options(f){
   const {a}=f
   return `<div class="bo-options">${alternatives(id,t).map((item,j)=>`<button data-alt="${j}" aria-pressed="${cache.idx===j}"><small>ALT　${code(j)}</small>${item.name}</button>`).join('')}</div>
   <div class="bo-cols">${card(f)}<section class="bo-panel"><small>${t('以方案 ','BASE ')}${cache.lane}　 /　ALT ${code(cache.idx)}</small><h3>${a.name}</h3>
    ${[t('爭取','Gain'),t('代價','Cost'),t('何時停','Stop if'),t('先查','Verify')].map((k,i)=>`<div class="bo-pair"><b>${k}</b><span>${[a.gain,a.cost,a.stop,a.proof][i]}</span></div>`).join('')}
    <p class="bo-ask">${a.ask}</p>${gateLine(f)}
    <div class="bo-actions">${btn('defend',t('為選案辯護 →','Defend this decision →'),true)}</div></section></div>`
 }
 function review(f){
   const {a,n}=f
   const prompt=challenge(id,t,a,n.focus)
   return `<div class="bo-cols"><section class="bo-panel"><small>SELECTED PROPOSAL　 /　${cache.lane} + ALT ${code(cache.idx)}</small><h3>${a.name}</h3>
    <div class="ad-basis">${f.scope} · ${f.test.figure}<br>${f.test.note}</div>
    <label>${t('為什麼值得？請寫下你的理由。','Why is the trade-off worthwhile?')}<textarea id="bo-reason" maxlength="220" rows="3">${esc(n.reason)}</textarea></label>
    <div class="bo-switch">${roles().map((title,i)=>`<button data-role-bo="${i}" aria-pressed="${i===n.focus}">${title}</button>`).join('')}</div>
    <div class="bo-question"><b>${prompt[0]}</b><p>${prompt[1]}</p><p id="bo-objection"></p></div>
    <label>${t('反證與撤回條件','Evidence and withdrawal condition')}<textarea id="bo-reply" rows="2" maxlength="220">${esc(n.reply)}</textarea></label>
    <label><input type="checkbox" id="bo-confirm" ${n.confirmed?'checked':''}> ${t('模擬已取得所列文件，仍須核准','Assume the documents arrived. Approval pending.')}</label>
    <label><input type="checkbox" id="bo-hold" ${n.held?'checked':''}> ${t('暫緩本案','Put this offer on hold')}</label>
    </section><section class="bo-panel"><small>${t('相對基準案 · 美元增量試算','CHANGE FROM BASE · USD')}</small><h3>${t('值得付出多少？','What is it worth?')}</h3>
    <p>${a.gain}　/　${a.cost}</p>
    <div class="bo-inputs">${[['gain',t('預計少付或回收','Savings / recovery')],['out',t('新增支出','Added cost')],['own',t('可動用資金','Available cash')],['days',t('占款天數','Days tied up')],['apr',t('年息 %','APR %')]].map(([k,name])=>`<label>${name}<input inputmode="decimal" data-fee="${k}" maxlength="10" value="${esc(n.fees[k]??'')}" placeholder="—"></label>`).join('')}</div>
    <p class="bo-hint">${t('只計與原案不同的支出，先付後收，單利 365 天。空白待報價，非整單淨利。','Enter incremental amounts only. Pay first, collect later. Simple interest on 365 days. Blanks await quotes. Not order profit.')}</p>
    <div id="bo-result" aria-live="polite"></div>${gateLine(f)}
    <div class="bo-actions">${btn('print',t('主管摘要 PDF','Print / PDF'))}${btn('save',t('存入 My Trade Playbook','Save rule'))}${btn('talk',t('帶提案去 Well Said ↗','Rehearse in Well Said ↗'),true)}</div>
    <p class="bo-hint">${t('只交接可支援的原案與試談條件、英文問題及核對準則。私人理由、證據、金額不外送。回談後再確認方案 C。','Review the supported base terms and question before sharing. Private notes and incremental figures stay here. Plan C follows negotiation.')}</p>
    <p id="bo-msg" role="status"></p><div id="bo-round"></div>
   <details class="bo-ai"><summary>${t('請自己的 AI 找反例','Challenge this with your AI')}</summary>
   <p>${t('只有示範問題，不含你的理由與金額。手動複製後交給自己的 AI。','Only the simulated problem. No personal rationale or figures. Copy for use with your own AI.')}</p>
   <textarea aria-label="AI prompt" readonly rows="5">${esc(assistantText())}</textarea>${btn('copy',t('複製質疑指令','Copy challenge'))}</details></section></div>`
 }
 function assistantText(){
   return prompt(invitation(id,lens,zh),ask(),challenge(id,t,ask(),data().focus)[0],t)
 }
 function update(){
   const {n,status,calc}=facts()
   const ready=!!(n.reason.trim()&&n.reply.trim())
   one('#bo-objection').textContent=weak(n.reason)||weak(n.reply)?t('請再說具體一點。誰要在何時拿出哪份證據？拿不到，哪個承諾先停？','Be specific. Who owes what evidence by when? Which commitment stops without it?'):objection(id,n.reason,t)
   one('#bo-round').textContent=n.reviewed?t('已回談，仍須重核文件。','Rehearsal returned. Recheck the evidence.'):''
   one('#bo-result').innerHTML=`<strong>${status}</strong> · ${calc?t('扣息後變化 ','After interest ')+money(calc.net):t('缺少試算條件','Inputs pending')}<p>${calc?t('需借 ','Gap ')+money(calc.gap)+' · '+t('利息 ','Interest ')+money(calc.interest)+' · '+t('損平回收 ','Break-even ')+money(calc.limit):t('只想試談？寫完理由和撤回條件即可。','You can rehearse with a rationale and a stop condition.')}</p>`
   one('[data-bo=save]').disabled=!ready
   one('[data-bo=talk]').disabled=!ready||n.held||held
   one('#bo-msg').textContent=held?t('雷達已暫緩，僅作內部比較。','Radar hold. Internal comparison only.'):!ready?t('請先填理由和撤回條件。','Add your rationale and withdrawal condition.'):weak(n.reason)||weak(n.reply)?t('可繼續練習。補上具體證據前，答辯仍待完成。','Rehearsal is open. Add specific evidence before submitting.'):''
 }
 function paint(){
   const f=facts(),v=invitation(id,lens,zh)
   d.lang=zh?'zh-Hant':'en'
   d.innerHTML=`<div class="bo-bar">${btn('close','← TradeRadar')}<small>TRADE RADAR　 /　 BEYOND THE OBVIOUS</small>${btn('lang',t('English','中文'))}</div>
    <header><div><small>${v.buyer} · ${v.firm}　 /　 ${v.title}</small><h2 tabindex="-1" id="bo-title">${titles()[cache.step]}</h2>
    <p>${t('當兩個方案都不夠好，就創造一個更好的。','When neither offer works, create a better one.')}</p></div><img src="${v.face}-neutral-480.webp" alt=""></header>
    <div class="bo-content"><div class="bo-context">${demo?t('獨立示範 · ','Worked example · '):''}${v.rule}　·　${t('主管對話為情境推演，未核准。','Simulated perspectives. No approval.')}</div>
    <div class="bo-tabs">${[t('主管會議','Discuss'),t('另找出路','Alternatives'),t('選案辯護','Defend')].map((k,j)=>`<button data-page-bo="${j}" ${j===cache.step?'aria-current="step"':''}>0${j+1}　${k}</button>`).join('')}</div>
    ${[debate,options,review][cache.step](f)}</div>`
   if(cache.step===2)update()
   d.scrollTop=0
   one('h2').focus({preventScroll:true})
 }
 function rule(f){
   return {when:invitation(id,lens,zh).firm+' · '+f.a.name,check:f.a.proof,hold:f.a.stop,question:f.a.ask}
 }
 function record(){
   const {p}=facts(),action=rule(facts())
   const room={version:1,id,A:plan(id,state()),B:plan(id,p),primary:'B'}
   const row={...action,room,id:crypto.randomUUID(),lang:zh?'zh':'en',...worksheetTerms(id,room.B)}
   if(id==='au')Object.assign(row,{holdCents:19000,netCents:19000-Number(row.cut)*3300+row.share*560,exposureCents:56000})
   const book=readBook()
   if(book.rows.some(v=>v.when===row.when&&v.question===row.question))return t('已存過這條準則。','Rule already saved.')
   return writeBook(book,[row,...book.rows])==='ok'?t('已存核對準則，不含私人文字。','Saved the check without private notes.'):t('無法保存，請檢查容量與權限。','Could not save. Check storage.')
 }
 d.oninput=e=>{
   const b=e.target,n=data()
   if(b.dataset.fee)n.fees[b.dataset.fee]=b.value
   else if(b.id==='bo-reason')n.reason=b.value
   else if(b.id==='bo-reply')n.reply=b.value
   else if(b.id==='bo-confirm')n.confirmed=b.checked
   else if(b.id==='bo-hold')n.held=b.checked
   else return
   n.reviewed=false
   update()
 }
 d.onclick=e=>{
   const b=e.target.closest('button')
   if(!b||!b.closest('.bo')||b.closest('.pre-room'))return
   const k=b.dataset.bo,{n}=facts()
   if(k==='close')return d.close()
   if(k==='lang')zh=!zh
   else if(k==='alt')cache.step=1
   else if(k==='defend')cache.step=2
   else if(k==='copy'){
     const field=one('.bo-ai textarea')
     navigator.clipboard?.writeText(field.value).then(()=>b.textContent=t('已複製','Copied')).catch(()=>field.select())
     if(!navigator.clipboard)field.select()
     return
   }
   else if(k==='save'){one('#bo-msg').textContent=record();return}
   else if(k==='print')return memo(facts())
   else if(k==='talk'){
     const f=facts()
     prepare(d,id,zh,f.p,state(),{held,source:lens.lead,proposal:rule(f),scope:f.scope,stress:f.test.figure,onReview:()=>{n.reviewed=true;update();one('#bo-msg').textContent=t('已收到練習復盤。請重核條件，尚未承諾。','Rehearsal reviewed. Recheck terms. No commitment.')}})
     return
   }
   else if(b.dataset.pageBo!==undefined)cache.step=+b.dataset.pageBo
   else if(b.dataset.base)cache.lane=b.dataset.base
   else if(b.dataset.alt!==undefined)cache.idx=+b.dataset.alt
   else if(b.dataset.val!==undefined){if(n.v!==+b.dataset.val){n.v=+b.dataset.val;n.confirmed=false;n.reviewed=false;n.fees={}}}
   else if(b.dataset.roleBo!==undefined)n.focus=+b.dataset.roleBo
   else return
   const previous=d.scrollTop
   paint()
   if(b.dataset.roleBo!==undefined||b.dataset.val!==undefined){d.scrollTop=previous;one(b.dataset.val!==undefined?'[data-val][aria-pressed=true]':'[data-role-bo][aria-pressed=true]').focus({preventScroll:true})}
 }
 function memo(f){
   const {a,n,calc,status,r,o,test}=f
   const paper=document.createElement('article'),v=invitation(id,lens,zh)
   paper.id='bo-memo'
   if(n.reason.length+n.reply.length>160)paper.className='bo-dense'
   const item=(k,x)=>`<p><b>${k}</b>　${esc(x||t('待補','Pending'))}</p>`
   paper.innerHTML=`<div class="bo-cap"><small>TRADE RADAR　 /　 BEYOND THE OBVIOUS</small><h1>${a.name}</h1>
   ${v.buyer} · ${v.firm}　/　${cache.lane} → ALT ${code(cache.idx)}　·　${status}</div>
   <div class="bo-print-grid"><div>${art(id,f.p,r,test.data,t)}<strong>${test.figure}</strong><p>${test.note}</p></div>
   <div><h3>01　The Deal Story</h3>${item(t('基準','Base'),o.title+' · '+o.metric)}${item(f.scope,r.title+' · '+r.metric)}
   ${item(t('爭取','Gain'),a.gain)}${item(t('代價','Trade-off'),a.cost)}${item(t('暫緩條件','Hold if'),a.stop)}</div></div>
   <div class="bo-decision"><b>${t('決策依據','Decision check')}</b>　${held?t('名單暫緩','Radar hold'):f.stop||t('目前試算未觸及停損條件','Scenario within model limits')} · ${n.confirmed?t('假設文件齊全，仍待核准','Evidence assumed, approval pending'):t('文件尚待核實','Evidence unverified')}</div>
   <h3>02　${t('主管質疑與答辯','Challenge and defence')}</h3>
   ${item(roles()[n.focus],objection(id,n.reason,t)||challenge(id,t,a,n.focus)[0])}${item(t('選案理由','Rationale'),n.reason)}${item(t('撤回條件','Withdraw if'),n.reply)}
   <h3>03　${t('增量試算與交接','Incremental check and handover')}</h3>
   <p>${calc?t('預計回收 ','Recovery ')+money(+n.fees.gain)+' · '+t('支出 ','Spend ')+money(+n.fees.out)+' · '+t('自有 ','Cash ')+money(+n.fees.own)+' · '+t('需借 ','Borrow ')+money(calc.gap)+' · '+n.fees.days+'d @ '+n.fees.apr+'% · '+t('利息 ','Interest ')+money(calc.interest)+' · Δ '+money(calc.net):t('新增成本和回收尚待詢價。','Verify incremental costs and savings.')}</p>
   ${item(t('須核對','Check'),a.proof)}${item(t('下一問','Ask'),a.ask)}
   <p>${n.reviewed?t('已練習，仍待重核。','Rehearsed. Recheck terms.'):t('尚未回談。','Not rehearsed.')} ${t('模擬資料，非整單淨利，未核准。主管簽核','Simulation. Not order profit. No approval. Owner')} __________</p>
   <div class="bo-foot">${t('當兩個方案都不夠好，就創造一個更好的。','When neither offer works, create a better one.')}</div>`
   document.getElementById('bo-memo')?.remove()
   document.body.append(paper)
   window.addEventListener('afterprint',()=>paper.remove(),{once:true})
   window.print()
 }
 d.onclose=()=>d.remove()
 document.body.append(d);d.showModal();paint()
}