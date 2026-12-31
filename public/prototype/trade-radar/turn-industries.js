import {snapshot} from './deal-model.js?v=auto'
import {wheelCosts} from './negotiation/terms.js?v=auto'

export const paths={
 de:[['maker',1],['b',1],['event',1]],
 us:[['a',0],['maker',1],['a',1],['event',1]],
 sg:[['maker',0],['b',1],['event',1]],
 au:[['b',1],['b',2],['event',1]],
 'tools-us':[['maker',1],['event',1]]
}
export function experiment(id,s,t){
 switch(id){
 case 'de':return ['a',s.a===1?0:1,t('改試縮率','Change shrinkage')]
 case 'us':return ['a',s.a===0?1:0,t('換補件案數','Change claim count')]
 case 'sg':return ['event',1-s.event,t('切換試裝結果','Toggle fit test')]
 case 'au':return ['maker',1-s.maker,t('改用另一款蓋','Switch lids')]
 case 'tools-us':return ['b',s.b===1?0:1,t('重談稅費分攤','Change duty split')]
 }
}
export function industry(id,s,t){
 const {a,b,maker:m,event:e}=s
 const {label,metric,bars}=snapshot(id,s,t)
 const state={label,metric}
 if(id==='de'){
   const length=+bars[0].toFixed(2),out=Math.abs(length-270)>2
   const cut=m?279:270,rate=[1,3,5][a]
   return {...state,length,cut,rate,key:[out,b,e].join('/'),
    title:cut+' cm · '+t('縮率 ','Shrinkage ')+rate+'%',
    note:(b?t('整片試洗','Full panel'):t('布樣','Swatch'))+' · '+(e?t('烘法已改','Dryer changed'):out?t('超出公差','Out of tolerance'):t('估算在公差內','Within range on paper')),
    action:e?t('按買方洗標重做整片測試，記錄烘法、量測點與批次。','Retest a full panel per care label. Record drying, measurement points and lot.'):out?t('重算裁長，先試縫一片。','Recalculate the cut and sew a pilot panel.'):t('索取整片洗後尺寸與洗程紀錄，請買方簽認。','Get full-panel measurements and cycle records signed off.')}
 }
 if(id==='us'){
   const n=[1,10,25][a],direct=wheelCosts(0,n),batch=wheelCosts(1,n)
   const cost=x=>x.parts+x.shipping
   return {...state,n,direct:cost(direct),batch:cost(batch),key:[n===1,b,e].join('/'),
    title:t(n+' 案',n+' claims')+' · '+(m?t('合寄到倉','Batch to hub'):t('逐案寄','Direct')),
    note:(b?t('試談買方付郵資','Buyer postage proposed'):t('我方付國際郵資','We pay overseas postage'))+(e?t(' · 少一孔',' · Hole missing'):''),
    action:e?t('先停寄。按出貨批號找孔距圖，請維修端試裝。','Hold dispatch. Match the mounting drawing to the lot and trial-fit it.'):b?t('請買方書面確認承擔郵資。','Get the freight agreement in writing.'):t('先核對輪座版本，再談誰負責當地分寄與工時。','Check the plate revision, then allocate local postage and labour.')}
 }
 if(id==='sg'){
   const [qty,min]=bars,blocked=!m&&!b
   return {...state,qty,min,blocked,key:[blocked,qty<min,e].join('/'),
    title:(m?t('海外打版','New pattern'):t('現貨加印','Stock print'))+' · '+qty+' / '+min,
    note:(b?t('現成袋型','Stock pocket'):t('客製內袋','Custom pocket'))+' · '+(e?t('加套卡住','Sleeve jams'):blocked?t('不能改袋型','Cannot recut'):t('待試裝','Fit pending')),
    action:e?t('暫停印刷。拿帶套實機複測拉鍊轉角，另詢可拆內袋。','Hold printing. Test a sleeved device at the zip and request an insert quote.'):blocked?t('先確認能否接受原袋型。','Check if the stock pocket is acceptable.'):qty<min?t('先談試單或共用版型，不代客承擔餘量。','Ask about a pilot or a shared pattern before carrying surplus.'):t('印刷前用帶套實機簽樣。','Sign off the sleeved device fit before printing.')}
 }
 if(id==='au'){
   const [,spare,cover]=bars,loss=spare*.8-cover
   return {...state,spare,cover,loss,key:[m,loss>0,e&&spare>0&&b>0].join('/'),
    title:(m?t('通用蓋','Standard lid'):t('專色蓋','Custom lid'))+' · '+t('讓價 ','Discount ')+a*5+'%',
    note:t('試談回收 ','Proposed recovery ')+'US$'+cover+(e?t(' · 品牌換色',' · Rebrand'):''),
    action:m?t('重簽標準色樣，另核換樣費。','Sign off the standard colour and price resampling.'):t('寫明餘蓋所有權、付款人及換色結清日。','Name the lid owner, payer and settlement date on a colour change.')}
 }
 const [rate,floor]=bars,spot=[32,30.5,29.5][a],fx=m&&!e?32:spot
 return {...state,rate,floor,fx,spot,key:[rate<floor,m&&e].join('/'),
  title:(m?(e?t('鎖價到期','Lock expired'):t('美元鎖價','USD lock')):t('台幣成本','TWD basis'))+' · '+fx,
  note:t('我方吸收 ','Our share ')+b*50+'% · '+(rate<floor?t('低於示範底線','Below demo floor'):t('達示範底線','Meets demo floor')),
  action:t('重核報價期限、進口責任及稅率。24% 僅為壓測假設，鎖價費未計。','Verify expiry, import responsibility and duty. 24% is illustrative. Lock costs excluded.')}
}
export function explain(id,s,a,b,t){
 switch(id){
 case 'de':return s.event?t('烘法一換就不能沿用上次的驗收，即使尺寸落在公差內也要重測。','A different dryer invalidates the comparison, even inside tolerance.'):b.note+' · '+b.action
 case 'us':return s.event?t('少一個固定孔，整批都可能裝不上。先核相容性，再省郵資。','One missing hole can invalidate the whole batch. Check fit before freight.'):s.b?b.action:t('只計輪組與國際郵資，較省的是','Lower cost before local delivery: ')+(b.direct<b.batch?t('逐案寄','direct'):t('合寄到倉','batch'))
 case 'sg':return s.event?t('達到起訂量也不能保證放得下。先用買方實機驗收。','Meeting the lot minimum does not establish fit. Test the actual device.'):b.note+' · '+b.action
 case 'au':return t('未收回的餘蓋成本 ','Unrecovered lid cost ')+'US$'+a.loss+' → US$'+b.loss+t('。代存不抵貨款。',' · Storage is not payment.')
 default:return a.metric+' → '+b.metric+' · '+(b.rate<b.floor?t('跌破示範底線，暫緩原報價。','Below the demo floor. Hold the quote.'):t('仍須核實有效期，不能直接放行。','Verify validity before any commitment.'))
 }
}