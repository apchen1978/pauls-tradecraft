import {esc} from '../trade-radar/lesson/desk.js?v=auto'
import {summary as industrySummary} from '../trade-radar/find/industry-model.js?v=auto'
import {tag} from '../trade-radar/find/counter-model.js?v=auto'
import {saveLesson,showLessons} from '../trade-radar/find/counter-notes.js?v=auto'
import {nt,cash,headline} from './final-paper.js?v=auto'

// Walk only ancestors of the selected branch. Parallel replies are not cumulative gains.
export function lineage(rows,index){
 const seen=new Set()
 const visit=i=>{
   if(seen.has(i)||!Number.isInteger(i)||!rows[i])return
   seen.add(i)
   visit(rows[i].parent)
   visit(rows[i].partner)
 }
 visit(index)
 return [...seen].filter(i=>i===index||rows[i].type!=='ask').sort((a,b)=>a-b)
}
export function story(book,b,plan,t){
 const rows=book.rows
 const line=i=>{
   const r=rows[i],m=plan(i),o=r.terms
   const names={base:t('原始方案','Opening terms'),ask:t('我方提案','Our offer'),
    reply:r.side==='buyer'?t('買方還價','Buyer reply'):t('工廠還價','Factory reply'),
    both:t('合併兩桌','Combined terms'),revision:'One More Move'}
   const ref=r.type==='reply'?rows[r.parent].parent:r.parent
   const source=r.type==='both'?tag(r.parent)+' + '+tag(r.partner):ref==null?'':tag(ref)
   const parent=rows[ref]?.terms
   const parts=[]
   if(!parent||r.type==='both'){
     parts.push(t('備貨 ','Lot ')+Math.max(b.deal.ticket.qty,o.moq)+t(' 件',' units'),t('預付 ','Advance ')+o.deposit/100+'%',t('交期餘裕 ','Buffer ')+m.m.slack+t(' 天','d'))
   }else{
     for(const [k,name,fmt] of [
      ['moq',t('起訂量','MOQ')],['unit',t('廠價','Unit'),cash],['setup',t('另費增額','Setup'),cash],
      ['make',t('備貨天數','Production days')],['credit',t('廠款帳期','Supplier days')],
      ['deposit',t('預付','Advance'),v=>v/100+'%'],['days',t('到貨期限','Deadline')],['collection',t('收款天數','Collection days')]
     ])if(o[k]!==parent[k])parts.push(name+' '+(fmt?fmt(parent[k]):parent[k])+' → '+(fmt?fmt(o[k]):o[k]))
     if(o.spec!==parent.spec)parts.push(t('規格改動，重查證據','Spec change · recheck evidence'))
     if(r.action==='cut'){
       const old=plan(ref)?.fx?.cut
       parts.push(t('尾款折讓 ','Balance cut ')+(old==null?'':old+'% → ')+r.value/100+'%')
     }
   }
   return `<li ${i===b.i?'class="gd-selected"':''}><span>${tag(i)}</span><div><b>${names[r.type]} ${source?' · '+source+' → '+tag(i):''}</b>
    <p>${parts.join('　·　')||t('條件與提案相同，仍待確認。','Terms match the offer. Confirmation pending.')}</p></div>
    <div><b>${cash(m.l.bank)}</b><small>${m.result?nt(m.result.value):t('匯率待核','Review FX')}</small></div></li>`
 }
 const first=plan(0),gap=first.l.bank-b.l.bank
 const delta=b.result.value-b.fx.target
 const rule=delta<0?t('減少借款後，還要核對匯率變動和折讓是否讓貢獻低於目標。','After reducing borrowing, check whether FX and discounts still leave contribution below target.'):b.m.slack<3?t('談小批量時，先留足驗貨時間，再決定是否接受加價。','Leave time for inspection before agreeing to a premium for a smaller lot.'):b.l.bank?t('提高預付後，還要重算尾款入帳前的資金缺口。','After raising the advance, check funding until the balance clears.'):t('即使試算達標，仍須核對書面規格、付款日與核准權。','Even when the numbers work, verify specifications, payment dates and approval authority.')
 return `<section class="gd-story" aria-labelledby="gd-story-title">
  <div class="gd-heading"><small>THE DEAL STORY　 /　 ${t('交易復盤','REVIEW')}</small><b>${headline(b.status,t)}</b></div>
  <h3 id="gd-story-title">${t('這筆生意，怎麼走到今天？','How did the deal change?')}</h3>
  <p>${b.i?t('相較 C，資金缺口','Compared with C, the funding gap ')+(gap===0?t('不變','is unchanged'):(gap>0?t('減少 ','fell by '):t('增加 ','rose by '))+cash(Math.abs(gap))):t('目前只評估 C 案','Evaluating C only')} · ${delta>=0?t('達標餘裕 ','Target cushion '):t('距目標還差 ','Short of target by ')}${nt(Math.abs(delta))}</p>
  ${b.deal.industry?`<p class="ii-trace">${esc(industrySummary(b.deal.industry,b.deal.ticket,b.l.spend,t,b.m.arrival))}</p>`:''}
  <div class="gd-key">${t('按目前假設重算，分支不可相加。','Current assumptions. Do not add branches.')}<b>${t('最高缺口 / 壓測貢獻','Peak gap / stress contribution')}</b></div>
  <ol>${lineage(rows,b.i).map(line).join('')}</ol>
  <details class="gd-learn"><summary>My Trade Playbook　·　${t('下次先談哪個條件？','What would you negotiate first?')}</summary>
   <label>${t('只存通用準則，請勿輸入客戶或交易數字。','Save a general lesson only. Omit names and figures.')}<textarea maxlength="360">${rule}</textarea></label>
   <button id="gd-save-rule">${t('只將準則存到此裝置','Save this rule on this device')}</button> <span role="status"></span><div id="gd-notes"></div></details>
  <p class="gd-quote">${t('好的商業判斷，來自每一次看懂取捨。','Great business decisions are built one trade-off at a time.')}</p></section>`
}
export function bindLesson(el,t){
 const host=el.querySelector('#gd-notes')
 const notes=()=>showLessons(host,t)
 el.querySelector('#gd-save-rule').onclick=()=>{
   el.querySelector('.gd-learn [role=status]').textContent=saveLesson(el.querySelector('.gd-learn textarea').value,t)
   notes()
 }
 notes()
}