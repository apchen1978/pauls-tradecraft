import {evaluate} from './negotiation/terms.js?v=auto'
import {bottleTrial} from './trial-model.js?v=auto'
import {evaluateToolsOffer} from './tools-routes.js?v=auto'

const start={de:[0,1,0],us:[0,1,0],sg:[1,0,0],jp:[0,0,0],uk:[0,1,0],au:[0,1,0],'tools-us':[0,1,1]}
export function opening(id){
  const [maker,a,b]=start[id]
  return {maker,a,b,contact:0,event:0,proof:[]}
}

// A price or allocation change reopens the commercial checks. Switching production
// routes, product variants or operating assumptions also reopens technical evidence.
export function change(id,s,key,n){
  if(key==='proof')return {...s,proof:s.proof.includes(n)?s.proof.filter(x=>x!==n):[...s.proof,n]}
  if(s[key]===n)return s
  if(key==='contact')return {...s,contact:n}
  const commercial=(key==='b'&&['jp','us','tools-us'].includes(id)) || (id==='au'&&['a','b'].includes(key))
  return {...s,[key]:n,proof:commercial?s.proof.filter(x=>x===0):[]}
}

const usd=n=>'US$'+Number(n.toFixed(2)).toLocaleString('en-US')
export function snapshot(id,s,t){
  const {a,b,maker:m,event}=s
  const days=n=>n+t(' 天',' days')
  // label, metric, comparison rows, transparent calculation, action, hard stop, visual quantities
  const result=(label,metric,rows,math,action,stop,bars)=>({label,metric,rows,math,action,stop,bars})
  switch(id){
    case 'de':{
      const shrink=[1,3,5][a],r=evaluate(id,m*2,shrink,t)
      const out=Math.abs(r.deviationCm)>2
      return result(r.label,r.metric,r.rows,r.math,
        out?t('先改試縫長度，再用同洗程複測。','Adjust the pilot length and retest on the same cycle.'):r.lesson,
        out?r.delta:!b?t('還缺成品試洗','Panel test missing'):'',[270+r.deviationCm])
    }
    case 'us':{
      const n=[1,10,25][a],r=evaluate(id,b?2:m,n,t)
      const direct=evaluate(id,0,n,t),batch=evaluate(id,1,n,t)
      return result(r.label,r.metric,r.rows,r.math,
        b?r.lesson:t('先比國際郵資。逐件寄 '+direct.metric+'，合寄到倉 '+batch.metric+'，再問誰負擔當地分寄。','Before local dispatch, direct costs '+direct.metric+' against '+batch.metric+' to the warehouse. Agree the last mile.'),
        '',[2*n,12*n,20])
    }
    case 'sg':{
      const qty=[100,500][a],r=evaluate(id,m*2,qty,t)
      const custom=!m&&!b
      return result(r.label,r.metric,[[t('首批詢量','Proposed order'),qty],[t('供應門檻','Run minimum'),r.minimumQty],[t('口袋','Pocket'),custom?t('無法改版','Cannot modify'):t('待試裝','Trial fit')]],r.math,
        custom?t('現貨可加印，平板袋無法改版。先請客戶試裝，或改找海外打版廠。','Stock can take a logo but not a pocket change. Trial fit or select the pattern room.'):r.lesson,
        custom?t('袋型不符','Pocket mismatch'):+r.metric?t('未達起訂','Below minimum'):'',[qty,r.minimumQty])
    }
    case 'jp':{
      const min=m?100:150,r=evaluate(id,a,min,t)
      const volumes=[[100,100,100],[150,150],[150,100,50]][a]
      const blue=b?Math.max(0,min-volumes[0]):0
      return result(r.label,r.metric,r.rows,r.math,
        event?t(`假設可動用已分配的餘量，藍色可用 ${blue} 件，這次補 50 件還缺 ${Math.max(0,50-blue)} 件。先核色號與庫存歸屬。`,`If usable and held by us, ${blue} spare blue bowls leave ${Math.max(0,50-blue)} of the 50 to source. Verify ownership and shade.`):
        r.extraQty&&b?t('把餘量另列在庫存預算裡。買方仍只收 300 件，先取主管核准。','Budget the surplus separately. The buyer takes just 300. Obtain internal approval.'):r.lesson,
        r.extraQty&&!b?t('餘貨待分配','Surplus unassigned'):'',[min,...volumes])
    }
    case 'uk':{
      const target=[45,50,60][a],mode=b?1:m*2,r=evaluate(id,mode,target,t)
      const finish=target-r.bufferDays+event*4
      return result(t('合包備妥','Packed by'),t('第 '+finish+' 天','Day '+finish),r.rows,
        r.math+(event?t(' ＋ 複驗 4 天',' + 4 for recheck'):''),
        t(`距出貨日${finish>target?'晚':'餘'} ${Math.abs(target-finish)} 天。`,`${Math.abs(target-finish)} days ${finish>target?'late':'in reserve'}. `)+r.lesson,
        finish>target?t('重談出貨日','Revise dispatch'):'',[mode===0?52:45,mode===2?37:30,finish,target])
    }
    case 'au':{
      const lids=bottleTrial(m?'stock':'lids',300),cut=a*5
      const concession=300*11*cut/100,spare=lids.exposure/100,cover=event?0:spare*b/2
      const burden=spare-cover+concession
      return result(t('讓價及未收回的餘蓋成本','Discount + unrecovered lids'),usd(burden),
        [[t('首批折讓','Price concession'),usd(concession)],[t('餘蓋成本','Spare lids'),usd(spare)],[t('試談補償','Proposed recovery'),usd(cover)]],
        `300 × US$11 × ${cut}% + ${lids.parts} × US$0.80 − ${usd(cover)} = ${usd(burden)}`,
        m?t('改用通用色要重簽樣。未計重新打樣費。','Obtain new colour approval. Resampling costs excluded.'):t('買方代存不抵貨款。要另寫補償額、付款人與換色結清日。','Storage does not offset the bill. Name the payer, amount and settlement date on a rebrand.'),
        '',[300,lids.parts,cover])
    }
    case 'tools-us':{
      const fx=m&&!event?32:[32,30.5,29.5][a],share=b*50
      const {active,thresholds}=evaluateToolsOffer({sellerDutySharePct:share,fxRateTwdPerUsd:fx})
      const r=evaluate(id,[32,30.5,29.5].indexOf(fx),share,t)
      const floor=thresholds.minContributionRatePct
      return result(r.label,r.metric,r.rows,t('成本折算匯率 ','Cost FX ')+fx+' · '+t('分攤 ','share ')+share+'% · '+usd(active.orderContributionUsd),
        t('24% 是假設壓力值，並非現行稅率。分攤只改變成本負擔，不改變進口責任。','24% is a stress assumption, not a current tariff. Splitting costs leaves import responsibilities open.'),
        active.adjustedContributionRatePct<floor?t('低於示範底線','Below demo floor'):'',[active.adjustedContributionRatePct,floor])
    }
  }
}
