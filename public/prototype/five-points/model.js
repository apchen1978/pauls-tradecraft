// Money uses hundredths of the selected currency. The story uses USD. Example orders are independent of the annual totals.
export function parseNumber(raw, maximum = 1e9, minimum = 0) {
  const s = String(raw ?? '').trim()
  if (!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(s)) return null
  const v = Number(s.replaceAll(',',''))
  return Number.isFinite(v) && v >= minimum && v <= maximum ? Math.round(v*100) : null
}

export const causes = ['air','cost','fx','quality','late','promo','forecast','unknown']
export const parties = ['buyer','self','mill','outside']
export const deductions = [8000,12000,15000,5000,3000,7000]

export function book(demo = false) {
  const amounts = demo ? Object.fromEntries(deductions.map((n,i)=>[causes[i],String(n)])) : {}
  return {
    sales:demo?'1000000':'', plan:demo?'25':'', actual:demo?'20':'',
    amounts, split:demo?{buyer:'4800'}:{}, drafts:{}, decisions:{}
  }
}

function contribution(cents,bps) {
  const total = BigInt(cents)*BigInt(bps)
  return Number((total + (total < 0n ? -5000n : 5000n))/10000n)
}

export function audit(data) {
  const sales = parseNumber(data.sales,1e9,0.01)
  const plan = parseNumber(data.plan,100,-1000)
  const actual = parseNumber(data.actual,100,-1000)
  if ([sales,plan,actual].includes(null)) return {error:'input'}
  const expected = contribution(sales,plan)
  const realized = contribution(sales,actual)
  const shortfall = expected-realized
  const result = {sales,plan,actual,expected,realized,shortfall,points:plan-actual}
  if (shortfall <= 0) return {...result,error:'noGap'}
  const amounts = {}
  for (const id of causes) {
    if (!Object.hasOwn(data.amounts,id)) continue
    const n = parseNumber(data.amounts[id],11e9,0.01)
    if (n === null) return {...result,error:'cause',id}
    amounts[id] = n
  }
  const total = Object.values(amounts).reduce((a,b)=>a+b,0)
  const explained = total - (amounts.unknown ?? 0)
  const split = {}
  if (amounts.air) for (const key of parties) {
    if (!String(data.split[key] ?? '').trim()) continue
    const n = parseNumber(data.split[key],11e9)
    if (n === null) return {...result,error:'split',id:key}
    split[key] = n
  }
  const pending = (amounts.air ?? 0)-Object.values(split).reduce((a,b)=>a+b,0)
  const error = total>shortfall?'excess':pending<0?'overSplit':null
  return {...result,amounts,split,explained,remaining:shortfall-explained,unassigned:shortfall-total,pending,error}
}

// Act I: only an actual recovery changes realized contribution.
export function rush(recovered) {
  if (!Number.isInteger(recovered)||recovered<0||recovered>190000) throw RangeError('recovery')
  const sales = 2000*1900
  const original = sales-2000*1425
  const net = original-190000+recovered
  return {sales,original,net,margin:net/sales*100}
}

export function mill(cotton,energy) {
  const unit = 1425 + 35 - 30 + (cotton?80:0) + (energy?25:0)
  return {unit,total:(1900-unit)*5000,margin:(1900-unit)/19}
}

export function channel(qty) {
  if (!Number.isInteger(qty)||qty<0||qty>40000) throw RangeError('quantity')
  const gross = qty*365
  const rate = qty>=20000?5:qty>=10000?3:qty>=5000?1:0
  const retro = qty*19*rate
  // Marginal bands: first 5,000 free, next 5,000 at 1%, next 10,000 at 3%.
  const stepped = 19*(Math.min(5000,Math.max(0,qty-5000)) +
    3*Math.min(10000,Math.max(0,qty-10000)) + 5*Math.max(0,qty-20000))
  return {gross,retro,stepped,cut:gross-qty*100,grant:gross-1000000,
    annual:gross-retro,bands:gross-stepped}
}

export function agency(basis) {
  const target = 90000000
  const nominated = 4500000
  const thisYear = 81000000+4500000+(basis==='po'?nominated:0)
  return {thisYear,percent:thisYear/target*100,remaining:target-thisYear,
    next:basis==='po'?0:nominated}
}

export function receivable(offset,topUp) {
  const credit = 20*1900+40*500
  const old = 1900000-1000000-credit
  const deposit = 4750000-(offset?old:0)+(offset && topUp?old:0)
  const cost = 5000*1425
  return {credit,old,open:offset?0:old,deposit,needed:4750000-deposit,
    coverage:deposit/cost*100,advance:cost-deposit}
}

export function quarter(date) {
  const day = date.getDate()
  const result = new Date(date.getFullYear(),date.getMonth()+3,1)
  result.setDate(Math.min(day,new Date(result.getFullYear(),result.getMonth()+1,0).getDate()))
  return [result.getFullYear(),String(result.getMonth()+1).padStart(2,'0'),String(result.getDate()).padStart(2,'0')].join('-')
}
