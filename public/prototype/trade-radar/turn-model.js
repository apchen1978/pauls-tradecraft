import {paths,industry,explain} from './turn-industries.js?v=auto'
import {initial,position,revise,review} from './corridor-model.js?v=auto'
import {opening,snapshot,change} from './deal-model.js?v=auto'

export const supported=id=>['jp','uk','ae'].includes(id)||Object.hasOwn(paths,id)
export const applyTurn=(id,s,k,n)=>id==='ae'?revise(s,k,n):change(id,s,k,n)
export const signature=s=>JSON.stringify({...s,proof:undefined,contact:undefined})
export function example(id){
 const changes={...paths,
  jp:[['a',1],['a',0],['b',1],['event',1]],
  uk:[['maker',1],['event',1]],
  ae:[['mill',1],['deposit',40],['fault',1]]
 }
 const history=[id==='ae'?initial():opening(id)]
 for(const [k,v] of changes[id])history.push(applyTurn(id,history.at(-1),k,v))
 return history
}
const usd=n=>'US$'+n.toLocaleString('en-US')
export function assess(id,s,t){
 if(Object.hasOwn(paths,id))return industry(id,s,t)
 if(id==='ae'){
   const p=position(s),{slack}=review(s)
   return {...p,slack,metric:usd(p.bridge),label:t('尾款前墊款','Before collection'),
    key:[s.fault,slack<0,p.stock>0].join('/'),
    title:t((s.mill?'短單廠':'長單廠')+' · '+s.qty+' 卷',(s.mill?'Short run':'Volume mill')+' · '+s.qty+' rolls'),
    note:usd(s.price)+t('／卷 · 預付 ','/roll · Advance ')+s.deposit+'% · '+t('餘貨 ','Stock ')+p.stock+' · '+t('餘裕 ','Buffer ')+slack+t(' 天','d')+(s.fault?t(' · 色差隔離',' · Shade hold'):''),
    action:s.fault?t('先隔離第三卷。核對染批、卷號與簽樣，換卷複驗後再議放行。','Isolate roll 03. Match lot IDs and the signed sample, then retest replacements.'):slack<0?t('先重談排產或出貨日。','Revisit production or dispatch.'):t('先核同款防火報告和染批，確認補卷責任。','Verify fire evidence, lot and replacement terms.')}
 }
 const r=snapshot(id,s,t)
 if(id==='jp'){
   const [min,...qty]=r.bars,extra=qty.map(n=>Math.max(0,min-n))
   const available=s.b?extra[0]:0,short=Math.max(0,50-available)
   return {qty,min,extra,available,short,metric:r.metric+t(' 件',' units'),label:t('至少生產','Minimum run'),
    key:[r.metric>300,r.metric>300&&s.b,s.event?short>0?'short':'covered':'initial'].join('/'),
    title:t(s.maker?'庫存色':'專色',s.maker?'House shades':'Custom shades')+' · '+qty.join(' / '),
    note:t('每色至少 ','Per shade ')+min+' · '+t('餘量 ','Surplus ')+(Number(r.metric)-300)+(s.b?t(' · 假設我方留存',' · Held by us'):t(' · 歸屬待議',' · Ownership open'))+(s.event?t(' · 藍色缺 ',' · Blue short ')+short:''),
    action:s.event?(short?t('藍色還缺 '+short+' 件。追問單色補產門檻、交期及原色號。','Short by '+short+' blue bowls. Check the reorder minimum, lead time and shade.'):t('先確認這 50 件藍碗可動用、色號相符，再答覆補貨日期。','Confirm the 50 blue bowls are available and match the shade before promising a date.')):r.stop||r.action}
 }
 const limit=[45,50,60][s.a],finish=r.bars[2],slack=limit-finish
 return {limit,finish,slack,metric:r.metric,label:t('合包備妥','Packed by'),key:String(slack<0),
   title:s.b?t('兩廠同日簽','Same-day approvals'):s.maker?t('先簽傘樣','Umbrella first'):t('先簽背包','Bag first'),
   note:t('限期 ','Deadline ')+limit+t(' 天','d')+' · '+(slack<0?t('晚 ','Late '):t('餘 ','Buffer '))+Math.abs(slack)+t(' 天','d')+(s.event?t(' · 含複驗 4 天',' · 4d recheck'):''),
   action:(slack<0?t('先重談出貨日，或核准分批。','Reopen dispatch or agree a split.'):t('確認簽樣時間並保留複驗餘裕。','Confirm sign-offs and reserve recheck time.'))+t('活動到貨日另核運程。',' Verify transit to the event separately.')}
}
// The latest change in a decision constraint, never a ranking by dollars alone.
export function turning(id,history,t){
 const rows=history.map(s=>assess(id,s,t))
 for(let i=rows.length-1;i>0;i--){
   const a=rows[i-1],b=rows[i],prev=history[i-1],s=history[i]
   if(a.key===b.key)continue
   let why
   if(Object.hasOwn(paths,id))why=explain(id,s,a,b,t)
   else if(id==='uk')why=t(b.slack<0?'原本餘 '+a.slack+' 天，現在晚 '+(-b.slack)+' 天。先重談出貨日。':'從晚 '+(-a.slack)+' 天變成餘 '+b.slack+' 天。仍須核實到場時間。','Dispatch buffer moved from '+a.slack+'d to '+b.slack+'d. '+(b.slack<0?'The schedule is late.':'Back within deadline. Check transit.'))
   else if(id==='jp')why=s.event?t('只補藍色 50 件。若庫存可用，能抵 '+Math.min(50,b.available)+' 件，仍缺 '+b.short+' 件。其他顏色無法替代。','A 50-unit blue reorder. Eligible stock covers '+Math.min(50,b.available)+', leaving '+b.short+'. Other colours cannot substitute.'):t('買方仍收 300 件，生產餘量 '+(Number(a.metric)-300)+' → '+(Number(b.metric)-300)+' 件。要另核配色和餘貨歸屬。','Buyer quantity stays at 300. Surplus '+(Number(a.metric)-300)+' → '+(Number(b.metric)-300)+'. Recheck shades and ownership.')
   else why=prev.fault!==s.fault?(s.fault?t('第三卷偏深。先暫停鋪貼，避免把單卷問題變成整條走廊的重工。','Roll 03 is darker. Stop installation before one roll turns into a corridor-wide rework.'):t('換卷後仍要重核色差與排程。','Recheck shade and schedule after replacement.')):t('餘貨從 '+a.stock+' 卷變成 '+b.stock+' 卷，交期餘裕 '+a.slack+' → '+b.slack+' 天。','Stock '+a.stock+' → '+b.stock+' rolls. Buffer '+a.slack+' → '+b.slack+' days.')
   return {rows,i,why}
 }
 return {rows,i:-1,why:t('目前還沒有讓判斷反轉的變動。試一次履約異常，再看哪些承諾要收回。','No decision threshold crossed yet. Stress the order and check which promises need to change.')}
}