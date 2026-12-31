import {finalDecision} from '../../before-sailing/final-decision.js?v=auto'
import {esc} from '../lesson/desk.js?v=1'
import {baseRow,propose,combine,evaluate,redlines,tag,maxVersions,bookFor,matchesRoot,delta} from './counter-model.js?v=auto'
import {factory,buyer,fields64,readTerm,printTerm} from './counter-wire.js?v=auto'
import {launch} from './counter-bridge.js?v=auto'
import {usd} from './triangle-model.js?v=auto'
import {report} from './counter-brief.js?v=auto'
import {saveLesson,showLessons} from './counter-notes.js?v=auto'

export function counterLab({packet,values:f,t,selected,store}){
 const x=packet.ticket
 const book=matchesRoot(store.book,packet,f)?store.book:bookFor(packet,f)
 const {rows}=book
 const limits=store.limits??={}
 const modal=document.createElement('dialog')
 modal.className='lab64'
 modal.setAttribute('aria-labelledby','lab-title')
 document.body.append(modal)
 const $=q=>modal.querySelector(q)
 const labels={revision:t('再談一步','One more move'),base:t('原案','Baseline'),ask:t('我方提案','Our ask'),reply:t('模擬還價','Counter'),both:t('組合案','Combined')}
 const guards={bank:t('最高缺口 USD','Max gap USD'),net:t('最低扣息差額 USD','Min balance USD'),slack:t('最少緩衝天數','Min buffer days'),tied:t('最高餘貨 USD','Max stock USD'),proof:t('規格證據','Specification'),invalid:t('請修正底線欄位','Check your limits')}
 const title=i=>tag(i)+' · '+labels[rows[i].type]+(rows[i].side==='buyer'?t('／買家',' · Buyer'):rows[i].side?t('／工廠',' · Factory'):'')
 const select=(name,i)=>`<select aria-label="${name}" id="${name}">${rows.map((_,j)=>`<option value="${j}" ${i===j?'selected':''}>${title(j)}</option>`).join('')}</select>`
 const button=(id,name,primary=false)=>`<button id="cl-${id}" class="${primary?'cl-primary':''}">${name}</button>`
 const numbers=(r)=>evaluate(packet,f,r)
 const type=k=>t(...fields64[k])
 let side,offer,parent,stop,reply
 const released=()=>{stop?.();stop=null}
 const persist=()=>{store.book=book;document.dispatchEvent(new Event('roomchange'))}
 const extra=t('新增費用以原案另費為基礎，僅計一次。比較未含匯率、尾款折讓與未列費用。','Fees are incremental to the original lot. Before FX, balance discounts and unlisted costs.')
 function render(){
   released()
   modal.classList.remove('composing','received')
   reply=null
   const l=book.left,r=book.right
   const left=rows[l].terms,right=rows[r].terms
   const unit=n=>'$'+(n/100).toFixed(2)
   const a=numbers(left),b=numbers(right),diff=delta(a,b)
   const pair=(name,v,w,good)=>`<tr><th>${name}</th><td>${v}</td><td class="${v===w?'':good?'cl-up':'cl-down'}">${w}</td></tr>`
   const table=[
    pair(t('起訂量','MOQ'),left.moq,right.moq,right.moq<left.moq),
    pair(t('廠價','Unit price'),unit(left.unit),unit(right.unit),right.unit<left.unit),
    pair(t('新增費用','Added fee'),usd(left.setup),usd(right.setup),right.setup<left.setup),
    pair(t('到貨天數','Arrival day'),a.arrival,b.arrival,b.arrival<a.arrival),
    pair(t('買方預付','Advance'),left.deposit/100+'%',right.deposit/100+'%',right.deposit>left.deposit),
    pair(t('到貨期限','Delivery limit'),left.days,right.days,right.days>left.days),
    pair(t('到貨後收款','Collect in days'),left.collection,right.collection,right.collection<left.collection),
    pair(t('廠款帳期','Credit days'),left.credit,right.credit,right.credit>left.credit),
    pair(t('首批支出','Lot spend'),usd(a.spend),usd(b.spend),diff.spend>0),
    pair(t('資金缺口','Funding gap'),usd(a.bank),usd(b.bank),diff.bank>0),
    pair(t('餘貨占款','Stock'),usd(a.tied),usd(b.tied),diff.tied>0),
    pair(t('到貨餘裕','Buffer'),a.slack+' d',b.slack+' d',diff.slack>0),
    pair(t('扣息差額','Balance'),usd(a.net),usd(b.net),diff.net>0)
   ].join('')
   const bottleneck=b.proof==='changed'?t('規格已變，原報告不可沿用。','Spec changed. Revalidate the evidence.'):b.proof!=='pass'?t('規格證據仍待核對。','Verify matching specifications.'):t('仍須書面核准。','Written approval pending.')
   modal.innerHTML=`<header>
   <div class="cl-line"><small>TRADE RADAR　 /　 WELL SAID</small><div><button data-room-save>${t('儲存版本','Save versions')}</button> ${button('close',t('回原案','Back')+' ×')}</div></div>
   <h2 id="lab-title">The Counteroffer Lab</h2>
   <p>${esc(x.label)} · ${x.qty} ${t('件','units')}　/　${t('模擬比較，未核准','Rehearsal only · No approval')}</p>
   <div class="cl-nav">${rows.map((o,i)=>`<button data-pick="${i}" aria-pressed="${r===i}">${title(i)}</button>`).join('')}</div></header>
   <main><section><div class="cl-select">${select('from64',l)}<span>→</span>${select('to64',r)}</div>
   <table><thead><tr><th>USD</th><th>${tag(l)}</th><th>${tag(r)}</th></tr></thead><tbody>${table}</tbody></table>
   <p class="cl-muted">${extra}</p>
   <div class="cl-line">${button('mill',t('跟工廠談','Factory table'))}${button('buyer',t('跟買家談','Buyer table'))}${button('combine',t('組合兩桌','Combine'))}</div>
   <div id="cl-mix"></div>
   </section><section><div class="cl-analysis"><small>${tag(l)} → ${tag(r)}　/　${t('條件變動','DELTA')}</small>
   <h3>${diff.spend>=0?t('首批少付 ','Spend down '):t('首批多付 ','Spend up ')}${usd(Math.abs(diff.spend))}</h3>
   <p>${t('資金缺口','Cash gap')} ${usd(a.bank)} → ${usd(b.bank)}　·　${t('交期餘裕','Buffer')} ${a.slack} → ${b.slack} d</p>
   <p>${bottleneck}</p><div id="cl-verdict" role="status"></div></div>
   <div class="cl-private"><b>◇　${t('私人談判底線','Private limits')}</b>
   <p>${t('只在本頁，留白不評。未傳給對手，也不列入檔案。','Memory only. Blanks not rated. Not shared or exported.')}</p>
   <div class="cl-fields">${['bank','net','slack','tied'].map(k=>`<label>${guards[k]}<input inputmode="decimal" maxlength="12" data-guard="${k}" value="${esc(limits[k]||'')}" placeholder="—"></label>`).join('')}</div>
   <label><input type="checkbox" data-guard="quality" ${limits.quality?'checked':''}> ${t('同款證據未核，暫緩','Hold until evidence is verified')}</label></div>
   ${button('assess',t('帶入完整財務評估','Evaluate this deal')+' · '+tag(r)+' →',true)}
   ${button('report',t('僅比較條件（未含匯率與折讓）','Terms only · before FX and discounts')+'　'+tag(l)+' → '+tag(r),true)}
   </section></main>
   <div class="cl-bottom"><p>${t('看懂讓步的代價，才知道這場談判究竟贏了什麼。','A concession is only valuable when you understand what it costs.')}</p>
   <p class="cl-muted">${t('從右側版本繼續談。每案最多 24 版。','Continue from the right version. Up to 24 versions.')} ${packet.market?t('回上一頁儲存草稿可保留版本。','Save a draft on the previous screen to retain versions.'):t('快速比較版本可隨交易草稿儲存。','Quick versions can be saved with your deal draft.')}</p></div>
   <section id="cl-work"></section><div id="cl-review"></div><div id="cl-paper"></div>`
   $('#from64').onchange=e=>{book.left=+e.target.value;persist();render()}
   $('#to64').onchange=e=>{book.right=+e.target.value;persist();render()}
   for(const btn of modal.querySelectorAll('[data-pick]'))btn.onclick=()=>{book.right=+btn.dataset.pick;persist();render()}
   $('#cl-close').onclick=()=>modal.close()
   $('#cl-assess').onclick=()=>{
     persist()
     finalDecision({packet,values:f,book,limits,zh:t(true,false),back:render,defaults:store.fx})
   }
   $('#cl-report').disabled=l===r
   $('#cl-mill').onclick=()=>compose('factory')
   $('#cl-buyer').onclick=()=>compose('buyer')
   $('#cl-combine').onclick=()=>{
     $('#cl-mix').innerHTML=`<p>${t('選擇要保留的兩組條件。合併不代表雙方接受。','Choose the terms to keep. Neither party has approved the combination.')}</p>
     <label>${t('工廠條件','Factory terms')}${select('factory64',l)}</label><label>${t('買方條件','Buyer terms')}${select('buyer64',r)}</label>${button('mix',t('另存組合案','Save combination'),true)}`
     $('#cl-mix').scrollIntoView({block:'nearest'})
     $('#cl-mix button').onclick=()=>{
       const i=+$('#factory64').value,j=+$('#buyer64').value
       append({terms:combine(rows[i].terms,rows[j].terms),type:'both',parent:i,partner:j})
     }
   }
   function guard(){
     const bad=redlines(b,limits)
     const impact={bank:t('缺口超限 ','Gap over by ')+usd(b.bank-Number(limits.bank)*100),tied:t('餘貨超限 ','Stock over by ')+usd(b.tied-Number(limits.tied)*100),net:t('差額不足 ','Below target by ')+usd(Number(limits.net)*100-b.net),slack:t('交期少 ','Short by ')+((Number(limits.slack)||0)-b.slack)+t(' 天',' days')}
     const set=['bank','slack','net','tied'].some(k=>limits[k])||limits.quality
     $('#cl-verdict').textContent=bad.length?t('暫緩 · ','Hold · ')+bad.map(k=>impact[k]||guards[k]).join(' / '):set?t('未越過已填底線，仍需核准。','Within entered limits. Not approved.'):t('尚未設定私人底線','No private limits set')
     $('#cl-paper').replaceChildren()
   }
   for(const e of modal.querySelectorAll('[data-guard]'))e.oninput=()=>{limits[e.dataset.guard]=e.type==='checkbox'?e.checked:e.value;guard()}
   guard()
   $('#cl-report').onclick=()=>{
     const target=$('#cl-paper')
     target.innerHTML=button('print',t('列印 / 存 PDF','Print / Save PDF'),true)+report(packet,f,t,book,l,r,a,b,redlines(b,limits).length>0)
     target.scrollIntoView({block:'start'})
     $('#cl-print').onclick=()=>{
       document.getElementById('fd-printout')?.remove()
       const clone=$('.lab-paper').cloneNode(true)
       clone.id='fd-printout';if(x.label.length+(packet.market||'').length>72)clone.classList.add('dense')
       document.body.append(clone)
       window.addEventListener('afterprint',()=>clone.remove(),{once:true})
       window.print()
     }
   }
   recap(rows[r],diff)
   const nav=$('.cl-nav'),active=nav.querySelector('[aria-pressed=true]')
   nav.scrollLeft=Math.max(0,active.offsetLeft-nav.offsetLeft-65)
 }
 function recap(row,diff){
   const section=$('#cl-review')
   const note=row.move==='promise'?t('先確認授權，再用 subject to approval 改寫。','Check authority. Use “subject to approval”.'):row.move==='trade'?t('保留 if 條件，下一句問清誰付另費。','Keep the “if” clause and ask who pays extras.'):t('把要求改成具體的條件交換。','Ask for a specific exchange.')
   const rule=diff.slack<0?t('縮小批量時，先核對新增費用與驗貨餘裕，再答應單價。','Check setup fees and inspection buffer before trading a higher price for a smaller lot.'):t('預付改善的是現金流。把價格、餘貨和交期分別重算。','An advance helps cash flow. Recheck price, stock and timing separately.')
   section.innerHTML=`<details ${row.type==='reply'||row.type==='both'?'open':''}><summary>${t('雙教練復盤','Coach debrief')}　/　My Trade Playbook</summary><p><b>${t('英文','English')}</b>　${note}</p>
     <p><b>${t('商務','Commercial')}</b>　${rule}</p>
     <textarea maxlength="360" aria-label="My Trade Playbook">${rule}</textarea>
     ${button('save',t('只儲存這條準則','Save this lesson'))}<span role="status" id="cl-msg"></span><div id="cl-notes"></div></details>`
   const notes=()=>showLessons($('#cl-notes'),t)
   notes()
   $('#cl-save').onclick=()=>{$('#cl-msg').textContent=saveLesson($('#cl-review textarea').value,t);notes()}
 }
 function append(row){
   if(rows.length>=maxVersions){alert(t('已達本案版本上限。','Version limit reached.'));return false}
   rows.push(row);book.right=rows.length-1
   persist();render();modal.scrollTop=0
   return true
 }
 function compose(who,initial){
   released()
   side=who;parent=book.right
   const draft=initial||rows[parent].terms
   const list=side==='buyer'?buyer:factory
   const host=$('#cl-work')
   modal.classList.add('composing')
   modal.insertBefore(host,$('main'))
   $('#cl-paper').replaceChildren()
   $('#cl-mix').replaceChildren()
   host.innerHTML=`<small>WELL SAID　/　${side==='buyer'?t('買家桌','BUYER'):t('工廠桌','FACTORY')}</small>
    <h3>${t('從版本 ','From ')}${tag(parent)} · ${t('先核對要說出口的條件','Review what you disclose')}</h3>
    <p>${t('只帶品類、承購量與下方勾選或填寫的本桌條件。底線、其他報價及對話留在本頁。','Only category, quantity and this table’s terms travel. No limits, competing quote or chat.')}</p>
    <div class="cl-fields">${list.map(k=>`<label>${type(k)}${k==='spec'?`<select data-offer="spec"><option value="0">${t('維持','Keep')}</option><option value="1" ${draft.spec?'selected':''}>${t('改規格','Change')}</option></select>`:`<input inputmode="decimal" maxlength="12" data-offer="${k}" value="${printTerm(k,draft[k])}">`}</label>`).join('')}</div>
    ${side==='factory'?`<label><input type="checkbox" id="cl-price"> ${t('向工廠揭露本次單價（預設不揭露）','Share this unit price with the factory (off by default)')}</label>`:''}
    <p class="cl-muted">${extra}</p><div class="cl-line">${button('start',t('另存提案，開啟談判桌','Keep offer & open table')+' ↗',true)}${button('abandon',t('取消','Cancel'))}</div>
    <p id="cl-status" role="status"></p>`
   modal.scrollTop=0
   $('#cl-abandon').onclick=()=>{render();modal.scrollTop=0}
   $('#cl-start').onclick=()=>{
     const terms={...rows[parent].terms}
     for(const k of list){
       const n=readTerm(k,$('[data-offer="'+k+'"]').value)
       if(n===null){$('#cl-status').textContent=t('請檢查','Check ')+type(k);return}
       terms[k]=n
     }
     const hidden=side==='factory'&&!$('#cl-price').checked
     if(rows.length+2>maxVersions){$('#cl-status').textContent=t('已達版本上限。','Version limit reached.');return}
     offer={terms,side,type:'ask',parent}
     const base=book.left
     rows.push(offer);book.right=rows.length-1;persist()
     const at=book.right
     for(const control of modal.querySelectorAll('main button,.cl-nav button,main select,main input'))control.disabled=true
     for(const control of host.querySelectorAll('input,select,#cl-start'))control.disabled=true
     $('#cl-status').textContent=t('請在新分頁練習，再回來核對。','Rehearse in the new tab, then return.')
     const reset=()=>{render();$('#cl-work').textContent=t('連線已結束，提案保留。可重新開桌。','Session closed. Your offer is retained.')}
     $('#cl-abandon').onclick=()=>{released();reset()}
     stop=launch({side,kind:x.kind,qty:x.qty,terms,hidden,zh:t(true,false)},answer=>{
       if(!modal.open||rows[at]!==offer)return
       reply={terms:{...terms,...answer.terms},type:'reply',side,move:answer.move,source:answer.source,parent:at}
       const m=numbers(reply.terms)
       const risk=redlines(m,limits)
       const value=(k,v)=>k==='spec'?(v?t('改規格','Change'):t('維持','Keep')):printTerm(k,v)
       host.innerHTML=`<small>${t('收到模擬還價，未套用','COUNTER RECEIVED · NOT APPLIED')}</small>
        <h3>${tag(base)} → ${tag(at)} → ${tag(rows.length)}</h3>
        <p>${hidden?t('單價目標未向工廠揭露。','Unit target was not disclosed.'):''} ${t('與比較基準相比，首批支出','Lot spend vs reference')} ${usd(numbers(rows[base].terms).spend)} → ${usd(m.spend)}</p>
        <table><thead><tr><th>USD</th><th>${t('比較基準','Reference')}</th><th>${t('我方目標','Our ask')}</th><th>${t('還價','Counter')}</th></tr></thead>
        <tbody>${list.map(k=>`<tr><th>${type(k)}</th>${[rows[base],offer,reply].map(row=>`<td>${value(k,row.terms[k])}</td>`).join('')}</tr>`).join('')}
        ${['spend','bank','slack'].map((k,i)=>`<tr><th>${[t('支出','Spend'),t('缺口','Gap'),t('餘裕','Buffer')][i]}</th>${[rows[base],offer,reply].map(row=>`<td>${k==='slack'?numbers(row.terms)[k]+' d':usd(numbers(row.terms)[k])}</td>`).join('')}</tr>`).join('')}</tbody></table>
        <p>${risk.length?t('暫緩 · ','Hold · ')+risk.map(k=>guards[k]).join(' / '):t('仍需人工核對。','Human review required.')}</p>
        ${button('accept',t('保留還價版本','Keep counteroffer'),true)} ${button('reject',t('放棄還價','Discard'))}`
       $('#cl-accept').onclick=()=>append(reply)
       $('#cl-reject').onclick=render
       modal.scrollTop=0;modal.classList.add('received')
     },reset)
   }
 }
 modal.addEventListener('close',()=>{released();modal.remove();store.refresh?.()},{once:true})
 render();modal.showModal()
 if(selected){
   book.right=0;book.left=0;render()
   compose(selected.code==='advance'?'buyer':'factory',propose(baseRow(packet,f),selected))
 }
}