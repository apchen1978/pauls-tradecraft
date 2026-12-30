// Money in integer USD cents; no conversion, financing or speculative resale.
export function readNumber(raw,money=false,allowZero=false){
  const s=String(raw??'').trim()
  if(!(money?/^\d{1,7}(?:\.\d{1,2})?$/:/^\d{1,6}$/).test(s))return null
  const [whole,part='']=s.split('.')
  const n=money?Number(whole)*100+Number(part.padEnd(2,'0')):Number(whole)
  return n||allowZero?n:null
}
export function compare(order,bid){
  const q=readNumber(order.qty),price=readNumber(order.price,true),days=readNumber(order.days)
  const moq=readNumber(bid.moq),unit=readNumber(bid.unit,true),extra=readNumber(bid.extra,true,true)
  const make=readNumber(bid.make,false,true),transit=readNumber(bid.transit,false,true)
  const over=q&&moq?Math.max(0,moq-q):null
  const tied=over!==null&&unit?over*unit:null
  const spend=tied!==null&&extra!==null?(q+over)*unit+extra:null
  const delta=spend!==null&&price&&bid.basis===true?q*price-spend:null
  const lead=make!==null&&transit!==null?make+transit:null
  const slack=days&&lead!==null?days-lead:null
  const proof=order.spec?.trim()&&bid.offer?.trim()?bid.proof:'unknown'
  const issues=[]
  if(proof==='fail')issues.push('mismatch')
  if(slack<0)issues.push('late')
  if(delta<0)issues.push('short')
  if(over>0)issues.push('stock')
  if(proof!=='pass'&&proof!=='fail')issues.push('proof')
  if(delta===null)issues.push('basis')
  if(slack===null)issues.push('timing')
  if(delta===0)issues.push('flat')
  return {over,tied,spend,delta,lead,slack,proof,issues}
}

// Standalone teaching scenarios. Never attach these figures to a real lead.
export function exercise(index,zh){
  const t=(a,b)=>zh?a:b
  const data=[
    [300,16,35,t('同款 90°C 洗後防水','Waterproof after 90°C washing'),
     [500,10,200,21,9,'fail'],[300,12,240,32,10,'unknown']],
    [800,5,40,t('台灣烏龍茶包 · 批次可追溯','Taiwan oolong bags · traceable lots'),
     [1000,3.1,320,25,8,'unknown'],[800,3.8,260,22,10,'pass']],
    [600,9,50,t('竹漿黏膠混棉 · 600 g/m²','Bamboo viscose blend · 600 g/m²'),
     [600,6.5,600,34,12,'unknown'],[600,7,400,32,15,'pass']]
  ][index]
  const [qty,price,days,spec,...rows]=data
  const offers=[
   [t('僅耐 60°C','60°C only'),t('90°C 防水貼膜','90°C laminate')],
   [t('原葉批次追溯','Leaf lot traceability'),t('分裝批號相符','Packing lot verified')],
   [t('竹棉混紡','Bamboo blend'),t('成分與克重相符','Blend and GSM verified')]
  ][index]
  return {order:{qty,price,days,spec},bids:rows.map(([moq,unit,extra,make,transit,proof],i)=>({offer:offers[i],moq,unit,extra,make,transit,proof,basis:true}))}
}