// Deal Room v1 · one market, bounded scenario choices only. No approval flags or free text.
export function plan(id,s){
  if(!s||typeof s!=='object')return null
  const valid=(fields)=>Object.entries(fields).every(([key,values])=>values.includes(s[key]))
  if(id==='ae'){
    if(!valid({mill:[0,1],qty:[300,350],price:[24,26],deposit:[20,40],delay:[0,5],fault:[0,1]}))return null
    const {mill,qty,price,deposit,delay,fault}=s
    return {mill,qty,price,deposit,delay,fault}
  }
  const two=[0,1],three=[0,1,2]
  if(!['uk','sg','de','jp','us','tools-us','au'].includes(id)||
    !valid({maker:two,a:id==='sg'?two:three,b:['tools-us','au'].includes(id)?three:two,event:two}))return null
  const {maker,a,b,event}=s
  return {maker,a,b,event}
}
export function checkedRoom(id,raw){
  if(raw?.version!==1||id!==raw.id||!['A','B'].includes(raw.primary))return null
  const A=raw.A===null?null:plan(id,raw.A), B=plan(id,raw.B)
  if(!B||(!A&&(raw.A!==null||raw.primary==='A')))return null
  return {version:1,id,primary:raw.primary,A,B}
}
export function worksheetTerms(id,p){
  const {maker:m,a,b,event}=p
  switch(id){
    case 'au':return {cut:String(a*5),share:m||event?0:b*50}
    case 'uk':return {caseId:id,mode:b?1:m*2,value:[45,50,60][a]}
    case 'tools-us':return {caseId:id,mode:m&&!event?0:a,value:b*50}
    case 'de':return {caseId:id,mode:m*2,value:[1,3,5][a]}
    case 'sg':return {caseId:id,mode:m*2,value:[100,500][a]}
    case 'jp':return {caseId:id,mode:a,value:m?100:150}
    case 'us':return {caseId:id,mode:b?2:m,value:[1,10,25][a]}
    // Dubai is a project enquiry. Never project it onto a sample-book offer.
    case 'ae':return {caseId:id,mode:0,value:0}
  }
}
export function ukWork(p){
  const {mode,value}=worksheetTerms('uk',p)
  const bag=30+(mode===2?7:0), canopy=45+(mode===0?7:0), pack=2+p.event*4
  const ready=Math.max(bag,canopy)+pack
  return {bag,canopy,pack,ready,target:value,slack:value-ready}
}

export function summary(id,p,t){
  const {maker:m,a,b,event}=p
  const terms=worksheetTerms(id,p)
  const late=event?t(' · 異常情境',' · Stress test'):''
  const dollars=n=>'US$'+Number(n.toFixed(2)).toLocaleString('en-US')
  switch(id){
    case 'uk':{
      const v=ukWork(p)
      return {label:[t('先簽包','Bag first'),t('同日簽','Together'),t('先簽傘','Umbrella first')][terms.mode],
        value:t('第 '+v.ready+' 天','Day '+v.ready),note:t('出貨目標第 '+v.target+' 天','Target day '+v.target)+(p.event?t(' · 複驗 +4 天',' · Recheck +4 days'):'')+
        (v.slack<0?t(' · 晚 '+(-v.slack)+' 天',' · '+(-v.slack)+' days late'):t(' · 餘 '+v.slack+' 天',' · '+v.slack+' days spare'))}
    }
    case 'ae':{
      const advance=p.price*p.qty*p.deposit/100
      const cost=p.mill?20*p.qty:350*18
      return {label:(p.mill?t('短單廠','Short run'):t('長單廠','Volume run'))+' · '+p.qty+' × US$'+p.price+' · '+p.deposit+'%',
        value:dollars(cost+2*p.qty-advance),note:t('尾款前墊款 · 核色等 ','Funding · Shade delay ')+p.delay+'d'+(p.fault?t(' · 偏色',' · Shade issue'):'')}
    }
    case 'de':return {label:(m?279:270)+' cm · '+terms.value+'%',value:Number(((m?279:270)*(100-terms.value)/100).toFixed(2))+' cm',note:(b?t('成品試洗','Full panel'):t('布樣','Swatch'))+late}
    case 'us':return {label:(m?t('合寄','Bulk'):t('逐件寄','Direct'))+' × '+terms.value,value:dollars(terms.value*2+(b?0:m?20:12*terms.value)),note:(b?t('買方郵資','Buyer postage'):t('我方郵資','Our postage'))+late}
    case 'sg':return {label:terms.value+' / '+(m?500:50),value:t('差 ','Short ')+Math.max(0,(m?500:50)-terms.value),note:(b?t('現成口袋','Stock pocket'):t('客製口袋','Custom pocket'))+late}
    case 'jp':{
      const mix=[[100,100,100],[150,150],[150,100,50]][a]
      return {label:mix.join('/')+' · MOQ '+terms.value,value:t('生產 ','Make ')+mix.reduce((sum,x)=>sum+Math.max(terms.value,x),0),note:(b?t('我方留庫','We hold'):t('餘量另議','Surplus open'))+late}
    }
    case 'au':return {label:(m?t('通用色','Stock'):t('專色','Custom'))+' · −'+terms.cut+'%',value:dollars(165*a+(m?0:560*(1-terms.share/100))),note:t('折讓及餘蓋 · 補償 ','Discount + lids · Recovery ')+terms.share+'%'+late}
    case 'tools-us':{
      const fx=[32,30.5,29.5][terms.mode]
      return {label:(m?t('美元鎖價','USD lock'):t('台幣成本','TWD cost'))+' · FX '+[32,30.5,29.5][a],value:((28-470.4/fx-1.5-3.8-6.36*terms.value/100)/28*100).toFixed(2)+'%',note:t('分攤 ','Duty share ')+terms.value+'% · '+t('折算 ','cost FX ')+fx+late}
    }
  }
}
export function caption(room,t){
  return ['A','B'].filter(k=>room[k]).map(k=>{
    const x=summary(room.id,room[k],t)
    return k+(room.primary===k?' ★ ':' ')+x.label+' · '+x.value+' · '+x.note
  }).join(' / ')
}
