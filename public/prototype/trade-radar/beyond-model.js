import {assess,applyTurn} from './turn-model.js?v=auto'
import {evaluateToolsOffer} from './tools-routes.js?v=auto'
import {funding} from '../before-sailing/treasury.js?v=auto'
import {wheelCosts} from './negotiation/terms.js?v=auto'
import {plan} from './negotiation/deal-ticket.js?v=auto'
export const money=n=>(n<0?'−':'')+'US$'+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:2})
export const code=i=>String(i+1).padStart(2,'0')
export function compareBase(id,s,pinned){
 const key=id==='ae'?'mill':'maker'
 return pinned?{A:pinned,B:s}:{A:s,B:applyTurn(id,s,key,1-s[key])}
}
// Only map terms supported by the native worksheet. Hypotheses never clear an incident.
export function proposal(id,s,i){
 let p={...s,proof:[]}
 const set=(k,v)=>{p=applyTurn(id,p,k,v)}
 if(id==='jp'){
  if(i===0)set('a',1)
  if(i===1)set('b',1)
  if(i===2)set('maker',1)
 }
 if(id==='uk'&&i===0)set('b',1)
 if(id==='de'&&i===0)set('b',1)
 if(id==='sg'&&i<2){set('maker',0);set('b',1)}
 if(id==='au'&&i===3)set('maker',1)
 if(id==='us'&&i===0){set('maker',1);set('b',0)}
 return p
}
export function gate(id,s,t){
 const r=assess(id,s,t)
 if(id==='ae')return s.fault?t('色差隔離','Shade hold'):r.slack<0?t('備貨逾期','Readiness late'):''
 if(id==='uk')return r.slack<0?t('超出出貨期限','Dispatch missed'):''
 if(id==='de')return s.event?t('烘法已改，須重測','Retest after dryer change'):Math.abs(r.length-270)>2?t('洗後超差','Outside tolerance'):!s.b?t('缺整片洗測','Panel test missing'):''
 if(id==='sg')return s.event?t('拉鍊卡住，停印','Zip blocked'):r.blocked?t('現貨無法改版','Stock cannot be recut'):r.qty<r.min?t('未達開版量','Below minimum'):''
 if(id==='us')return s.event?t('輪座孔距不符','Plate mismatch'):''
 if(id==='jp')return s.event&&r.short?t('藍色補貨不足','Blue shortage'):r.extra.some(Boolean)&&!s.b?t('餘貨歸屬待議','Surplus unassigned'):''
 if(id==='au')return s.event&&!s.maker?t('品牌換色，補償失效','Rebrand · recovery lapsed'):''
 return r.rate<r.floor?t('低於示範底線','Below demo floor'):s.event&&s.maker?t('鎖價到期','Lock expired'):''
}
export function detail(id,s,i,t){
 const r=assess(id,s,t)
 const pair=(name,unit,values,init)=>({name,unit,values,init})
 switch(id){
 case 'ae':return pair(t('同批備用卷','Same-lot reserve'),t('卷','rolls'),[0,10,30,50],10)
 case 'jp':return pair(t('藍色補單','Blue reorder'),t('件','units'),[0,25,50,100],50)
 case 'uk':return pair(t('額外複驗','Additional inspection'),t('天','d'),[0,2,4,7],0)
 case 'us':return pair(t('當地分寄／件','Local dispatch / claim'),'USD',[0,3,6,10,12],3)
 case 'de':return pair(t('測試縮率','Test shrinkage'),' %',[1,2,3,4,5],r.rate)
 case 'sg':return pair(t('內袋淨寬','Clear width'),'cm',[25,26,28],26)
 case 'au':return pair(t('假設已收補償','Assumed recovery'),' %',[0,50,100],0)
 default:return pair(t('我方負擔稅費','Seller duty share'),' %',[0,50,100],s.b*50)
 }
}
export function explore(id,s,i,v,t){
 const r=assess(id,s,t)
 const result=(figure,note,stop=false,data={})=>({figure,note,stop,data})
 switch(id){
 case 'ae':{
   const additional=Math.max(0,v-r.stock),rate=s.mill?20:18
   return result(money(r.bridge+additional*rate),t('預留含原餘貨，另做 '+additional+' 卷。未收預留款，備用卷不能抵銷偏色。','Reserve includes excess stock. '+additional+' additional rolls, no reserve payment. Shade hold still applies.'),false,{v,additional})
 }
 case 'jp':{
   const covered=Math.min(v,r.available)
   return result(t('仍缺 ','Short ')+(v-covered),t('只抵可動用藍色 '+covered+' 件。承購維持 300 件，其餘色不能替代。','Only '+covered+' usable blue units offset the reorder. Initial order stays at 300.'),v>covered,{v,covered})
 }
 case 'uk':{
   const due=r.finish+v
   return result('D'+due,t('距第 '+r.limit+' 天出貨，','Against D'+r.limit+', ')+(due>r.limit?t('晚 ','late '):t('餘 ','spare '))+Math.abs(due-r.limit)+t(' 天。未含抵達活動現場的時間。','d. Check onward transit separately.'),due>r.limit,{due,v})
 }
 case 'de':{
   const len=Number((r.cut*(1-v/100)).toFixed(2))
   return result(len+' cm',t('假設裁長 ','Cut ')+r.cut+t(' cm。允收 268–272 cm，需同洗程實測。',' cm. Accept 268–272 cm, subject to the same cycle.'),Math.abs(len-270)>2,{len})
 }
 case 'us':{
   const direct=wheelCosts(0,r.n),batch=wheelCosts(1,r.n)
   const sum=batch.parts+batch.shipping+v*r.n
   return result(money(sum),t('合寄含分寄，對照直寄 ','Batch with local delivery vs direct ')+money(direct.parts+direct.shipping)+t('。假設賣方付郵資，未計工時與退件。',' · seller postage, labour and returns excluded.'),false,{sum,ref:direct.parts+direct.shipping})
 }
 case 'sg':return result((v>25.5?'+':'')+(v-25.5)+' cm',t('以帶套寬 25.5 cm 試算。正餘量也要實測轉角。','Assumed sleeve 25.5 cm. Check zip corners even with clearance.'),v<=25.5,{v})
 case 'au':{
   const recovery=s.event?0:r.spare*0.8*v/100
   return result(money(s.a*165+r.spare*0.8-recovery),t('折讓加未收回餘蓋。代存不算付款，換色時口頭補償歸零。','Discount plus unrecovered lids. Storage pays nothing. Verbal recovery lapses on rebrand.'),false,{recovery})
 }
 default:{
   const matrix=[32,30.5,29.5].map(fx=>[0,50,100].map(share=>evaluateToolsOffer({sellerDutySharePct:share,fxRateTwdPerUsd:fx}).active.adjustedContributionRatePct))
   const rate=matrix[[32,30.5,29.5].indexOf(r.fx)][v/50]
   return result(rate.toFixed(2)+'%',t('DDP 壓測，24% 稅率與 15% 底線均為示範。FOB 須另核買方到岸成本。','DDP stress only. 24% duty and 15% floor are assumptions. Reconcile FOB landed cost separately.'),rate<r.floor,{matrix,v})
 }}
}
// Incremental USD only. No comparison of amounts from different scopes.
export function impact(v){
 const keys=['gain','out','own','days','apr']
 if(keys.some(k=>!/^\d{1,7}(\.\d{1,2})?$/.test(v[k]??'')))return null
 const [gain,out,own,days,apr]=keys.map(k=>Number(v[k]))
 if(!Number.isInteger(days)||days>365||apr>100)return null
 const f=funding({sales:gain,net:gain-out,flows:[{day:0,kind:'out',n:-out},{day:days,kind:'in',n:gain}]},own,apr)
 return {gap:f.bank,interest:f.interest,net:f.after,limit:out+f.interest}
}
export function selection(id,base,i){return plan(id,proposal(id,base,i))}
