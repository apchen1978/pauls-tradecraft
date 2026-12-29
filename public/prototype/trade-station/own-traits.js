// Fields in [label, label, precision, maximum, allowZero] order.
// Empty enabled fields need explicit input. Disabled options contribute nothing.
export const traits = {
  print: {title:['客製印標','Branding'], fields:{
    minimum:['最低訂量','Minimum quantity',0,1000000],
    setup:['整批開版費 · USD','Setup per order · USD',2,1000000,true]
  }},
  size: {title:['依尺寸計價','Dimensions'], fields:{
    width:['幅寬 · 公分','Width · cm',2,10000],
    length:['每單位長度 · 直米','Length per unit · m',3,10000],
    extra:['另備材料 %','Extra material %',2,100,true]
  }},
  batch: {title:['同批預留','Same-lot reserve'], fields:{
    reserve:['另外預留數量','Extra quantity to hold',0,1000000]
  }},
  parts: {title:['零件組裝','Assembly'], fields:{
    per:['每單位用幾個零件','Parts per unit',0,100000],
    stock:['零件可用數量','Parts available',0,100000000000,true]
  }},
  event: {title:['活動交期','Event deadline'], fields:{
    make:['生產天數','Production days',0,3650,true],
    transit:['運送天數','Transit days',0,3650,true],
    limit:['幾天內要到貨','Days to deadline',0,3650]
  }},
  warranty: {title:['售後保固','Warranty'], fields:{
    service:['整批備品與補寄費 · USD','Parts and shipping per order · USD',2,1000000,true]
  }},
  freight: {title:['運費與關稅','Freight & duty'], fields:{
    shipping:['我方運費 · USD','Our freight · USD',2,10000000,true],
    duty:['我方關稅 · USD','Our duty · USD',2,10000000,true]
  }},
  credit: {title:['付款帳期','Payment terms'], fields:{
    days:['墊款天數','Days financed',0,3650,true],
    rate:['年利率 %','Annual rate %',2,100,true]
  }},
  colors: {title:['多色起訂量','Colour minimums'], fields:{
    mix:['各色訂量（空格分開）','Units by colour (space-separated)',0,1000000],
    colorMin:['每色最低訂量','Minimum per colour',0,1000000]
  }},
  quality: {title:['品質公差','Tolerance'], fields:{
    nominal:['指定尺寸 · cm','Required size · cm',2,100000],
    actual:['樣品實測 · cm','Sample size · cm',2,100000],
    tolerance:['買方允收 ± cm','Buyer tolerance ± cm',2,100000,true]
  }},
  custom: {title:['客製零件','Custom parts'], fields:{
    customPer:['每單位用幾個','Parts per unit',0,100000],
    partMin:['每批最低採購量','Supplier minimum',0,1000000],
    partCost:['每個零件 · USD','Cost per part · USD',2,1000000]
  }},
  fx: {title:['匯率曝險','FX exposure'], fields:{
    twd:['報價匯率 · USD/TWD','Quote rate · USD/TWD',4,1000],
    stress:['試算匯率 · USD/TWD','Test rate · USD/TWD',4,1000],
    share:['單位成本中台幣占比 %','TWD share of unit cost %',2,100,true]
  }}
}

export const areaUnits=['piece','panel','roll','bag','metre','sqm']
export const lengthNeeded=unit=>!['metre','sqm'].includes(unit)
export function traitFields(id,unit,fraction){
  return Object.entries(traits[id].fields).filter(([k])=>k!=='length'||lengthNeeded(unit))
    .map(([key,[cn,en,precision,max,zero]])=>({
      key,cn,en,max,zero,precision:fraction && ['minimum','reserve'].includes(key)?3:precision
    }))
}

function financing(cash, values) {
  return Number((BigInt(cash)*BigInt(values.rate)*BigInt(values.days)+1825000n)/3650000n)
}

// Reprice the TWD share of the goods line once, rounding the change to cents.
function reprice(goodsCost, {twd, stress, share}) {
  const numerator = BigInt(goodsCost) * (BigInt(10000 - share) * BigInt(stress) + BigInt(share) * BigInt(twd))
  const denominator = 10000n * BigInt(stress)
  return Number((numerator + denominator / 2n) / denominator)
}

export function adjustments(d,q,cost,scaled,extend,fraction){
  const active=d.traits||{}
  const values={}
  const testFx = active.fx && [d.stress,d.share].some(value => String(value ?? '').trim())
  for(const id of Object.keys(traits)){
    if(!active[id])continue
    if(id==='size'&&!areaUnits.includes(d.unit))return {error:'size'}
    if (fraction && ['parts','colors','custom'].includes(id)) return {error:id}
    for(const {key,precision,max,zero} of traitFields(id,d.unit,fraction)){
      if (key === 'mix' || (key === 'customPer' && active.parts)) continue
      if (!testFx && ['stress','share'].includes(key)) continue
      values[key]=scaled(d[key],precision,max,zero)
      if(values[key]===null)return {error:key}
    }
  }
  const extra={}
  const multiplier=fraction?1:1000
  const ordered = q / 1000
  const reserve = active.batch ? values.reserve * multiplier : 0
  if (active.colors) {
    const quantities = String(d.mix ?? '').trim().split(/\s+/).map(n => /^\d+$/.test(n) ? scaled(n,0,1000000) : null)
    if (quantities.length < 2 || quantities.includes(null) || quantities.reduce((sum,n) => sum+n,0) !== ordered) {
      return {error:'mix'}
    }
    const excess = quantities.reduce((sum,n) => sum + Math.max(0, values.colorMin - n),0)
    extra.colors = {excess, held:extend(cost,excess*1000)}
    if (!Number.isSafeInteger(extra.colors.held)) return {error:'colorMin'}
  }
  const production = (q + reserve) / 1000 + (extra.colors?.excess ?? 0)
  if (active.quality) {
    const deviation = values.actual - values.nominal
    extra.quality = {deviation:deviation/100, tolerance:values.tolerance/100, outside:Math.abs(deviation) > values.tolerance}
  }
  if(active.print) extra.short=Math.max(0,values.minimum*multiplier-q)/1000
  if(active.batch) extra.tied=extend(cost,values.reserve*multiplier)
  if(active.size){
    const width=values.width/10000
    const metres=d.unit==='sqm'?q/1000/width:d.unit==='metre'?q/1000:q/1000*values.length/1000
    extra.metres=metres
    extra.area=metres*width
    extra.productionArea=extra.area * production / ordered
    extra.prepared=extra.productionArea*(1+values.extra/10000)
  }
  if(active.parts){
    extra.parts=production*values.per
    extra.missing=Math.max(0,extra.parts-values.stock)
  }
  if (active.custom) {
    const per = active.parts ? values.per : values.customPer
    if (per * values.partCost > cost) return {error:'partCostExceedsUnit'}
    const needed = active.parts ? extra.missing : production * per
    const purchase = needed ? Math.max(needed, values.partMin) : 0
    const unused = purchase - needed
    extra.custom = {needed, purchase, unused, tied:unused * values.partCost}
  }
  if(active.event) extra.buffer=values.limit-values.make-values.transit
  const fees=(values.setup??0)+(values.service??0)+(values.shipping??0)+(values.duty??0)
  const goodsCost = extend(cost,q)
  const cash=goodsCost+fees
  if(active.credit){
    // Simple interest on listed order costs. No financing charge on unsold reserve stock.
    extra.interest=financing(cash, values)
  }
  if(active.fx)extra.twd=values.twd/10000
  if (testFx) {
    const stressedCash = reprice(goodsCost, values) + fees
    const stressedListed = stressedCash + (active.credit ? financing(stressedCash, values) : 0)
    if (!Number.isSafeInteger(stressedListed)) return {error:'stress'}
    extra.fxTest = {listed:stressedListed, rate:values.stress/10000, share:values.share/100}
  }
  const measures = {
    goodsCost,
    ordered: q / 1000,
    minimum: active.print ? values.minimum * multiplier / 1000 : undefined,
    available: values.stock,
    service: values.service,
    days: values.days
  }
  return {extra,fees,listed:cash+(extra.interest??0),measures}
}
