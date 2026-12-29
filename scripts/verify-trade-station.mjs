import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { setApproval, approved, reconcile, check, money, breakEven, ceiling, days, compareRoutes, ranked, next, openItems } from '../public/prototype/trade-station/case.js'
const load=()=>JSON.parse(readFileSync(new URL('../public/prototype/trade-station/cases/jp-pet-bowl.json',import.meta.url),'utf8'))
const near=(a,b,d=.01)=>assert.ok(Math.abs(a-b)<d,a+' vs '+b)

test('the case is complete, and a number called found names its source',()=>{
  const c=load(); assert.deepEqual(check(c),[])
  assert.ok(check({...c,companies:[{name:'X',facts:[]}]}).includes('company.X'))
  assert.ok(check({...c,inputs:{...c.inputs,fx:{v:161,basis:'found'}}}).includes('source.fx'))
  assert.ok(check({...c,inputs:{...c.inputs,qty:{v:NaN,basis:'yours'}}}).includes('inputs.qty'))
  assert.deepEqual(check({}),['schema'])
})
test('money, worked by hand',()=>{
  const c=load(),m=money(c)
  // 1,600 - (740 + 150 + 300 + 90 + 180) = 140. A repeat order has no logo mould: 440. 3,000 pieces: 1.68 m3.
  near(m.left,140); near(money(c,{repeat:true}).left,440); near(money(c,{qty:3000}).left,4800-2220-450-300-151.2-180)
  near(money(c,{test:250}).left,-110)
  const q=breakEven(c); assert.ok(money(c,{qty:q}).left>=0&&money(c,{qty:q-1}).left<0); assert.equal(q,803)
  // 980/1.1 x .6 x .75 / 1.039 / 161.6
  near(ceiling(c),2.388,.005); near(ceiling(c,498),1.213,.005)
  c.inputs.price.v=.8; assert.equal(breakEven(c),null)
})
test('days follow the route',()=>{
  const c=load(); assert.equal(days(c).total,43)
  c.choices.route='new'; assert.equal(days(c).total,109); near(money(c).left,-1360)
})
test('production comparisons use current inputs and do not change the selected route',()=>{
  const c=load(),before=JSON.stringify(c)
  const rows=compareRoutes(c)
  assert.deepEqual(rows.map(r=>r.id),['plain','label','new'])
  assert.deepEqual(rows.map(r=>r.total),[25,43,109])
  rows.forEach((r,i)=>near(r.left,[440,140,-1360][i]))
  assert.equal(JSON.stringify(c),before)
  c.choices.route='new';assert.deepEqual(compareRoutes(c),rows)
  c.inputs.price.v=1.8
  compareRoutes(c).forEach((r,i)=>near(r.left,[640,340,-1160][i]))
  c.inputs.price.v=1.16
  assert.equal(compareRoutes(c)[0].left,0)
  c.inputs.qty.v=1001;near(compareRoutes(c)[0].left,.27)
  c.inputs.qty.v=999;near(compareRoutes(c)[0].left,-.27)
})
test('the next step moves in the order of a deal and never skips an unknown',()=>{
  const c=load(); assert.equal(next(c).key,'pick')
  assert.equal(ranked(c)[0].at,0); assert.deepEqual(ranked(c)[0].why,['asia'])
  c.choices.company=c.companies[0].name; assert.deepEqual([next(c).key,next(c).why],['ask',['asia']])
  c.companies[0].asia='NO'; assert.equal(next(c).key,'other')
  c.companies[0].asia='YES'; assert.equal(next(c).key,'contact')
  c.choices.contact='site'; assert.equal(next(c).key,'sample')
  c.choices.sample='answer'; assert.equal(next(c).key,'open'); assert.equal(next(c).n,5)
  c.inputs.qty.v=999; assert.equal(next(c).key,'moq'); c.inputs.qty.v=1000
  c.inputs.test.v=250; assert.equal(next(c).key,'loss'); c.inputs.test.v=0
  c.choices.closed=c.open.filter(o=>o.stop!=='ship').map(o=>o.id); assert.equal(next(c).key,'approve')
  setApproval(c,true); assert.deepEqual([next(c).stop,openItems(c).length],['ship',3])
  c.choices.closed=c.open.map(o=>o.id); assert.equal(next(c).key,'done')
})
const IDS=['jp-pet-bowl','de-curtain','ae-wallpaper','us-carryon','sg-backpack','uk-umbrella','au-flask','us-tools']
const each=(id,l='')=>JSON.parse(readFileSync(new URL(`../public/prototype/trade-station/cases/${id}${l}.json`,import.meta.url),'utf8'))
test('eight cases: complete, same numbers in both languages, no real company, no forbidden words',()=>{
  for(const id of IDS){
    const a=each(id),b=each(id,'.en')
    for(const c of [a,b]){assert.deepEqual(check(c),[],id);assert.ok(c.product.moq>0&&c.inputs.qty.v>=c.product.moq,id);assert.equal(c.masked,true);assert.ok(money(c).left>0,id);assert.ok(c.inputs.price.v<=ceiling(c),id+' price is above what the buyer can pay')}
    const same=c=>JSON.stringify([Object.entries(c.inputs).map(([k,i])=>[k,i.v,i.basis,i.src,i.tiers]),c.routes.map(r=>[r.id,r.setup,r.perUnit,r.mouldDays,r.sampleDays,r.makeDays]),c.companies.map(x=>[x.buyer,x.category,x.imports,x.asia,x.source,x.barrier]),c.open.map(o=>[o.id,o.stop]),c.sources.map(s=>s.url)])
    assert.equal(same(a),same(b),id)
    const before=JSON.stringify(a),rows=compareRoutes(a)
    assert.deepEqual(rows,compareRoutes(b),id)
    for(const r of rows){
      const scenario={...a,choices:{...a.choices,route:r.id}}
      assert.equal(r.left,money(scenario).left,id)
      assert.equal(r.total,days(scenario).total,id)
      assert.ok(Number.isFinite(r.left)&&Number.isFinite(r.total),id)
    }
    assert.equal(JSON.stringify(a),before,id)
    assert.doesNotMatch(JSON.stringify({...b,sources:b.sources.map(s=>({...s,url:''}))}),/[\u3400-\u9fff]/,id)
    assert.doesNotMatch(JSON.stringify(a)+JSON.stringify(b),/japell|doggyman|petio|richell|petsara|acus|b&d textiles|curtaincy|deconovo|nafees|design library|design-library|ebarza|ricardo|traveler.s choice|travelerchoice|aquaholic|gift ?market|premium.marketing|gopromotional|fulton|umbrella ?heaven|虛構|老闆|延米|貴司/i,id)
  }
})

import { instruction, read } from '../public/prototype/trade-station/run.js'
test('the second case works with the same sums',()=>{
  const c=JSON.parse(readFileSync(new URL('../public/prototype/trade-station/cases/de-curtain.json',import.meta.url),'utf8'))
  assert.deepEqual(check(c),[])
  // 600 x 6.5 - 600 x 4.5 - 600 x (.15 + .45) - 2.4 x 95 - 180 = 432
  near(money(c).left,432); assert.equal(days(c).total,76)
  // 21.5/1.19 x .527 x .75 / 1.12 / .9354. At 34.99 a pair the buyer cannot pay 6.50.
  near(ceiling(c),6.816,.01); assert.ok(ceiling(c,17.5)<c.inputs.price.v)
  assert.doesNotMatch(JSON.stringify(c),/acus|b&d|bd-textiles|curtaincy|deconovo|虛構|老闆|延米|貴司/i)
})
const answer=()=>({title:'摺疊傘，賣到英國',unit:'把',port:'費利克斯托',currency:'英鎊',inputs:{goods:{v:3,basis:'found',src:'s1'},price:{v:5,basis:'found',src:'nope'},cbmPerUnit:{v:.002},shelf:{v:20},tax:{v:20},duty:{v:6.5},fx:{v:.78},seaDays:{v:32}},
  companies:[{name:'Has source',buyer:'YES',category:'STRONG',imports:'YES',asia:'maybe',facts:[{t:'x',src:'s1'}]},{name:'No source',buyer:'YES',facts:[{t:'y',src:'zz'}]}],sources:[{id:'s1',title:'<img src=x>',url:'https://example.com/a'},{id:'s2',url:'javascript:alert(1)'}]})
test('any AI answer becomes a case, but a claim without a source never counts as found',()=>{
  const {c,dropped}=read('好的，以下是結果：\n```json\n'+JSON.stringify(answer())+'\n```',{market:'英國',goods:'2.5',price:''},true,'2026-12-23')
  assert.deepEqual(check(c),[]); assert.equal(dropped,1); assert.equal(c.companies.length,1); assert.equal(c.companies[0].asia,'UNKNOWN')
  assert.deepEqual([c.inputs.goods.v,c.inputs.goods.basis],[2.5,'yours']); assert.equal(c.inputs.price.basis,'assumed'); assert.equal(c.sources.length,1)
  assert.equal(next(c).key,'pick')
  const none=answer(); none.companies=[none.companies[1]]; assert.throws(()=>read(JSON.stringify(none)),/來源/)
  const gap=answer(); delete gap.inputs.shelf; assert.throws(()=>read(JSON.stringify(gap)),/零售價/)
  assert.throws(()=>read('抱歉，我不能上網'),/JSON/); assert.throws(()=>read('{"a":'),/JSON/)
})
test('the instruction asks for sources and leaves the sums to the program',()=>{
  const t=instruction({product:'傘',market:'英國',goods:3}); for(const w of ['https','UNKNOWN','不要計算利潤','不要收集個人姓名']) assert.ok(t.includes(w),w)
})
test('the page can reach only this site and the one AI address, and never stores a key',()=>{
  const at=f=>readFileSync(new URL('../public/prototype/trade-station/'+f,import.meta.url),'utf8')
  assert.match(at('index.html'),/connect-src 'self' https:\/\/generativelanguage\.googleapis\.com;/)
  assert.equal(at('index.html').match(/script-src [^;]+;/)?.[0],
    "script-src 'self' https://static.cloudflareinsights.com/beacon.min.js https://static.cloudflareinsights.com/beacon.min.js/;")
  assert.doesNotMatch(at('app.js')+at('run.js')+at('case.js'),/localStorage|sessionStorage|document\.cookie|sendBeacon/)
})

test('the factory price follows the quantity until the visitor types a price',()=>{
  const c=each('sg-backpack')
  // 300 x (20.5 - 15 - 1.3) - 180 - 4.2 x 150 - 180 = 270; at 500 the unit price drops to 14
  near(money(c).left,270); near(money(c,{qty:500}).lines[0][1],7000); near(money(c,{qty:299}).lines[0][1],8970); near(money(c,{qty:10}).lines[0][1],300)
  c.inputs.goods={v:12,basis:'yours'}; near(money(c,{qty:500}).lines[0][1],6000)
  assert.ok(check({...c,inputs:{...c.inputs,goods:{v:1,basis:'yours',tiers:[[5,1],[2,1]]}}}).includes('tiers.goods'))
  for(const id of IDS){const x=each(id),t=x.inputs.goods.tiers;if(t){assert.equal(x.inputs.goods.v,money(x).lines[0][1]/x.inputs.qty.v,id);assert.ok(t[0][0]<=x.inputs.qty.v)}}
})

test('approval follows its context, including stored cases',()=>{
  for(const [field,v] of [['company',load().companies[1].name],['sample','send'],['route','plain']]){
    const c=load()
    c.companies.slice(0,2).forEach(x=>Object.assign(x,{buyer:'YES',category:'STRONG',imports:'YES',asia:'YES',source:'YES'}))
    Object.assign(c.choices,{company:c.companies[0].name,contact:'site',sample:'answer',closed:c.open.map(o=>o.id)})
    setApproval(c,true)
    assert.equal(next(c).key,'done')
    const old=c.choices[field]
    c.choices[field]=v
    assert.ok(money(c).left>0)
    assert.equal(next(c).key,'approve')
    reconcile(c)
    c.choices[field]=old
    assert.equal(approved(c),false)
    assert.equal(next(c).key,'approve')
    c.choices.approved=true;delete c.choices.approval;reconcile(c)
    assert.equal(c.choices.recheck,true)
    assert.equal(next(c).key,'approve')
  }
})

import { snapshot, restore, proposal, variance, stress, ruleAt, validBook, validRecord } from '../public/prototype/trade-station/review-model.js'
import { samples } from '../public/prototype/trade-station/lot.js'
import { randomUUID } from 'node:crypto'

const outcome = (extra = {}) => ({
  id: randomUUID(), time: Date.now(), qty: 1200, status: 'paid', sales: 1920, cost: 1638,
  received: 1920, spent: 1801.80, reason: null, ...extra
})

test('review uses the same lot costs and keeps receipts separate from overruns', () => {
  const plan = money(load(), { qty: 1200 })
  const row = outcome({ sales: plan.sales, cost: plan.cost })
  assert.deepEqual(variance(row), { plan: 282, actual: 118.2, gap: -163.8, salesChange: 0, costChange: 163.8 })
  assert.deepEqual(stress(plan, proposal([row])), { reserve: 163.8, left: 118.2 })
  const repeat = outcome({ status: 'repeat', spent: 1500, received: 1900 })
  const lost = outcome({ status: 'lost', spent: null, received: null, reason: 'timing' })
  assert.deepEqual(proposal([row, repeat, lost]), { rate: .05, shortReceipts: 1, count: 2, reason: 'timing' })
  assert.equal(variance(lost), null)
  assert.equal(proposal([{ ...lost, status: 'declined', reason: 'unclear' }]).count, 0)
})

test('only approved review versions affect the reserve and earlier versions can be restored', () => {
  const book = { v: 1, rows: [outcome()], versions: [] }
  assert.equal(ruleAt(book), null)
  book.versions.push({ source: 1, end: 1 })
  book.rows.push(outcome({ spent: 1000 }))
  assert.equal(ruleAt(book).rate, .1)
  book.versions.push({ source: 2, end: 2 })
  assert.equal(ruleAt(book).rate, .05)
  book.versions.push({ source: 0, end: 2 })
  assert.equal(ruleAt(book), null)
  book.versions.push({ source: 1, end: 1 })
  assert.equal(ruleAt(book).rate, .1)
  assert.ok(validBook(book))
  for (const patch of [{ received: null }, { spent: -1 }, { cost: 0 }, { spent: 2.333 }, { qty: 0 }, { status: 'lost' }])
    assert.equal(validRecord(outcome(patch)), false)
  assert.equal(validBook({ ...book, versions: [{ source: 2, end: 1 }] }), false)
  assert.equal(validBook({ ...book, rows: [book.rows[0], book.rows[0]] }), false)
})

test('six localized samples restore inputs, route and choices only against the same lot', () => {
  for (const [id] of samples) {
    const sample = lang => JSON.parse(readFileSync(new URL('../public/prototype/trade-station/cases/' + id + lang + '.json', import.meta.url)))
    const c = sample('')
    c.inputs.qty = { v: 1200, basis: 'yours', note: '' }
    c.choices.company = c.companies[0].name
    c.choices.sample = c.sample.ways[0].id
    c.choices.contact = c.contact.ways[0].id
    setApproval(c, true)
    const state = snapshot(c, randomUUID())
    const lot = { ...money(c), price: c.inputs.price.v, route: c.choices.route }
    const localized = sample('.en')
    const result = restore(localized, { lot, state })
    assert.equal(result.choices.company, localized.companies[0].name)
    assert.equal(approved(result), true)
    assert.equal(result.inputs.qty.v, 1200)
    assert.equal(restore(localized, { lot: { ...lot, cost: 123 }, state }), null)
    assert.equal(restore(localized, { lot, state: { ...state, buyer: 99 } }), null)
    assert.equal(restore(localized, { lot, state: { ...state, edits: { qty: 1200, extra: 1 } } }), null)
  }
})

import { SG, matchesBaseline, overview } from '../public/prototype/trade-station/sg-order.js'
import { relayUrl, startRelay } from '../public/prototype/trade-radar/relay.js'

test('SG order revision has identical economics, routes and gate references in both languages', () => {
  const cn = each(SG.id), en = each(SG.id,'.en')
  for (const sample of [cn,en]) {
    const c = structuredClone(sample)
    assert.ok(matchesBaseline(c))
    assert.deepEqual(c.choices,cn.choices)
    assert.deepEqual(c.open.map(o=>[o.id,o.stop]),cn.open.map(o=>[o.id,o.stop]))
    for (const [key,input] of Object.entries(cn.inputs)) {
      const other = c.inputs[key]
      for (const k of ['v','basis','src','tiers']) assert.deepEqual(other[k],input[k],key)
    }
    assert.deepEqual(compareRoutes(c),compareRoutes(cn))
    assert.deepEqual(days(c),days(cn))
    const incoming = new URL(relayUrl('sg',sample===cn,'5'), 'https://example.org/radar/')
    assert.equal(incoming.searchParams.get('rev'),SG.revision)
    assert.equal(startRelay(c,incoming.searchParams).unit,19.48)
    const result = overview(c)
    assert.deepEqual([result.sales,result.cost,result.current,result.originalBalance,result.difference],[5844,5880,-36,270,-306])
    assert.equal(result.timing.total,58)
    assert.equal(result.breakEvenPrice,19.60)
    assert.ok(money(c,{price:result.breakEvenPrice}).left >= 0)
    assert.ok(money(c,{price:result.breakEvenPrice-.01}).left < 0)
    assert.equal(result.issue,'loss')
    assert.deepEqual(c.choices,sample.choices)
    c.inputs.qty.v=100
    assert.equal(overview(c).issue,'quantity')
    c.inputs.qty.v=300
    c.choices.route='plain'
    assert.equal(overview(c).current,444)
    assert.equal(overview(c).timing.total,55)
  }
})

test('SG rejects stale or ambiguous offers and retains legacy version-one links', () => {
  for (const suffix of ['&rev=0','&rev=2','&rev=1&rev=1','&offer=10','&case=jp-pet-bowl','&stop=find']) {
    const c = each(SG.id)
    assert.equal(startRelay(c,new URLSearchParams('case=sg-backpack&stop=make&offer=5'+suffix)),null)
    assert.equal(overview(c).current,270)
  }
  const c=each(SG.id)
  assert.equal(startRelay(c,new URLSearchParams('case=sg-backpack&stop=make&offer=5')).unit,19.48)
})

import {preview as sgToolPreview} from '../public/prototype/trade-station/sg-tools.js'

test('SG cross-site preview reprices from the current route and sends only sample figures',()=>{
  const c=each('sg-backpack')
  const before=structuredClone(c)
  assert.deepEqual(sgToolPreview(c,300,19.48,'pending'),{
    qty:300,price:19.48,payment:'pending',moq:200,cost:5880,sales:5844,goods:4500,shipDays:46,arrivalDays:58
  })
  assert.equal(sgToolPreview(c,500,20.5,'advance').goods,7000)
  for(const args of [[0,20,'pending'],[300,19.485,'advance'],[200,20,'signed'],[1.5,20,'net90']])
    assert.equal(sgToolPreview(c,...args),null)
  assert.deepEqual(c,before)
})

import { orderBasis, example, reconcileLot } from '../public/prototype/trade-station/sg-close-model.js'

test('SG reconciliation uses the active price, partial receipts and separate credits in cents',()=>{
  const c=each('sg-backpack')
  c.inputs.price.v=19.48
  const b=orderBasis(c,'lot-1'), d=example(b)
  assert.equal(b.sales,584400)
  assert.equal(b.cost,588000)
  assert.equal(reconcileLot(b,d).balance,409080)
  d.receipts.push({on:d.signed,usd:'1000.00'})
  d.returned='2'
  d.allowance='50.00'
  d.spent='5900.00'
  const r=reconcileLot(b,d)
  assert.equal(r.credit,3896)
  assert.equal(r.net,575504)
  assert.equal(r.balance,300184)
  assert.equal(r.delta,2000)
  assert.equal(r.cash,-314680)
  assert.equal(r.hold,'collect')
  d.receipts.push({on:d.signed,usd:'3001.85'})
  assert.equal(reconcileLot(b,d).hold,'refund')
  const refunded=reconcileLot(b,{...d,refund:'0.01',refundedOn:d.signed})
  assert.equal(refunded.balance,0)
  assert.equal(refunded.received,575504)
  assert.equal(refunded.gross,575505)
  assert.equal(reconcileLot(b,{...d,refund:'0.01',refundedOn:'2026-02-01'}).error,'refundProof')
  d.receipts.at(-1).usd='3001.84'
  assert.equal(reconcileLot(b,d).hold,'terms')
  assert.equal(reconcileLot(b,d).due,'')
  assert.equal(reconcileLot({...b,payment:'net30'},d).hold,'proof')
  d.proof=true
  const paid=reconcileLot({...b,payment:'net30'},d)
  assert.equal(paid.hold,null)
  assert.equal(paid.cash,-14496)
  assert.equal(paid.due,'2026-05-31')
  assert.equal(paid.shippedLate,2)
  assert.equal(reconcileLot({...b,payment:'net90'},d).due,'2026-07-30')
  assert.equal(reconcileLot({...b,payment:'advance'},d).late,true)
  assert.equal(reconcileLot(b,{...d,complaint:'open'}).hold,'complaint')
  assert.equal(reconcileLot(b,{...d,delivered:'299'}).hold,'delivery')
  assert.notEqual(orderBasis(c,'lot-2').key,b.key)
  c.inputs.qty.v=500
  assert.notEqual(orderBasis(c,'lot-1').key,b.key)
})

test('SG missing evidence, bad dates and impossible returns do not reconcile',()=>{
  const b=orderBasis(each('sg-backpack'),'lot'),d=example(b)
  for(const patch of [{planned:''},{shipped:'2026-02-30'},{signed:'2026-01-12'},{returned:'301'},
    {returned:'1.5'},{delivered:'-1'},{allowance:'6150.01'},{spent:''},{spent:'0.003'},
    {receipts:[{on:'',usd:'3'}]},{receipts:[{on:d.signed,usd:'-5'}]}]){
    assert.ok(reconcileLot(b,{...d,...patch}).error)
  }
  assert.equal(reconcileLot(b,{...d,receipts:[]}).balance,b.sales)
  assert.equal(reconcileLot(b,{...d,signed:'',shipped:''}).hold,'delivery')
})

import {planFor,signals} from '../public/prototype/trade-station/sg-lessons.js'
import {reviewKey} from '../public/prototype/trade-station/review.js'

test('SG lessons require a reconciled prior order and never infer a return from a credit',()=>{
  const c=each('sg-backpack')
  const b=orderBasis(c,'sample')
  const s={...example(b),caseCode:'SG-BP-001',revision:'1',currency:'USD',factory:'B',
    terms:'net30',proof:true,complaint:'resolved',returned:'1',price:20.5,refund:'20.50',refundedOn:'2026-06-09'}
  s.receipts.push({on:'2026-06-03',usd:'4305'})
  const row={id:'lot-1',qty:300,sales:6150,cost:5880,received:6129.50,spent:5880,status:'paid',settlement:s}
  assert.deepEqual(signals(row),[{id:'delivery',value:2},{id:'payment',value:3},{id:'returns',value:1},{id:'complaint'}])
  for(const patch of [{status:'lost'},{received:6150},{settlement:null}]){
    assert.deepEqual(signals({...row,...patch}),[])
  }
  for(const patch of [{channel:'retail'},{revision:'2'},{currency:'SGD'},{proof:false},{complaint:'open'},{signed:''},{receipts:[null]}]){
    assert.deepEqual(signals({...row,settlement:{...s,...patch}}),[])
  }
  const clean={...s,planned:s.shipped,returned:'0',allowance:'20.50',complaint:'none',receipts:[{on:'2026-05-31',usd:'6150'}]}
  assert.deepEqual(signals({...row,settlement:clean}),[])
  c.choices.company=c.companies[0].name
  const book={rows:[row],lessonVersions:[{source:row.id,selected:['delivery','payment','returns','complaint']}]}
  assert.equal(planFor(c,book).selected.length,4)
  assert.equal(planFor(c,{...book,lessonVersions:[]}).selected.length,0)
  c.sgFactory={id:'A'}
  assert.deepEqual(planFor(c,book).selected.map(item=>item.id),['payment'])
  assert.equal(planFor(c,{...book,rows:[row,{...row,id:'lot-2'}]}).selected.length,0)
  const key=reviewKey(c,c.id)
  c.choices.company=c.companies[1].name
  assert.notEqual(reviewKey(c,c.id),key)
  c.choices.company=c.companies[0].name
  c.choices.route='plain'
  assert.notEqual(reviewKey(c,c.id),key)
  assert.equal(planFor(each('jp-pet-bowl'),book),null)
})

test('SG example is isolated from real history and never preselects a reminder',()=>{
  const c=each('sg-backpack')
  c.choices.company=c.companies[0].name
  const plan=planFor(c,{rows:[]})
  assert.equal(plan.demo,true)
  assert.equal(plan.available.length,4)
  assert.equal(plan.selected.length,0)
  assert.equal(planFor(c,{rows:[{status:'paid'}]}),null)
  assert.equal(planFor(c,{rows:[],lessonVersions:[{source:'x',selected:['forged']}]}).error,true)
})

import {cycleProfile} from '../public/prototype/trade-station/cycle-profiles.js'
import {caseItems,setExtraItems} from '../public/prototype/trade-station/case.js'

test('Seven product loops use Station terms, isolated records and an explicit due date',()=>{
  const codes=new Set()
  const keys=new Set()
  for(const [id] of samples){
    const p=cycleProfile(id)
    assert.ok(p && !codes.has(p.code))
    codes.add(p.code)
    if(id==='sg-backpack')continue
    const c=each(id), en=each(id,'.en')
    c.choices.company=c.companies[0].name
    en.choices.company=en.companies[0].name
    const b=orderBasis(c,'order'), plan=money(c), key=reviewKey(c,id)
    assert.ok(!keys.has(key))
    keys.add(key)
    assert.equal(key,reviewKey(en,id))
    assert.equal(b.payment,'written')
    assert.equal(b.sales,Math.round(plan.sales*100))
    assert.equal(b.cost,Math.round(plan.cost*100))
    assert.equal(b.key,orderBasis(en,'order').key)
    const sample=planFor(c,{rows:[]})
    assert.equal(sample.demo,true)
    assert.equal(sample.available.length,2)
    assert.equal(sample.selected.length,0)
    const d=example(b)
    d.receipts.push({on:d.signed,usd:(reconcileLot(b,d).balance/100).toFixed(2)})
    d.proof=true
    assert.equal(reconcileLot(b,d).hold,'terms')
    assert.equal(reconcileLot(b,{...d,dueOn:'2026-02-30'}).error,'dates')
    d.dueOn='2026-03-10'
    d.returned='1'
    d.refund=String(b.price)
    d.refundedOn=d.signed
    d.complaint='resolved'
    const result=reconcileLot(b,d)
    assert.equal(result.hold,null)
    const row={status:'paid',id:'last',qty:b.qty,sales:b.sales/100,cost:b.cost/100,
      received:result.received/100,spent:result.spent/100,settlement:{...d,price:b.price,
        currency:'USD',caseCode:p.code,revision:p.revision,channel:p.channel,terms:b.payment}}
    const ids=signals(row,id).map(s=>s.id)
    assert.deepEqual(ids,['delivery','payment','returns','complaint'])
    for(const k of ids)assert.ok(p[k].length===2 && p[k].every(s=>s.length>10))
    for(const [other] of samples)if(other!==id)assert.deepEqual(signals(row,other),[])
    assert.deepEqual(signals({...row,settlement:{...row.settlement,terms:'pending'}},id),[])
    assert.deepEqual(signals({...row,settlement:{...row.settlement,channel:'other'}},id),[])
    assert.deepEqual(planFor(c,{rows:[row],lessonVersions:[{source:'last',selected:['returns']}]}).selected.map(i=>i.id),['returns'])
    const original=c.open.length
    setExtraItems(c,[{id:'repeat-1-returns',stop:'ship'}])
    assert.equal(caseItems(c).length,original+1)
    assert.equal(JSON.parse(JSON.stringify(c)).open.length,original)
    assert.equal(caseItems(en).length,original)
  }
  assert.equal(codes.size,8)
  assert.equal(keys.size,7)
  assert.equal(cycleProfile('private-case'),null)
})

import {quote} from '../public/prototype/trade-station/own-model.js'
const own={product:'Lunch boxes',market:'Canada',unit:'set',qty:'2000',price:'12',cost:'8.5',cut:'5'}
test('Local six-field quote uses the displayed price and rounds once per line',()=>{
  const r=quote(own)
  assert.deepEqual([r.baseSales,r.listed,r.base,r.sales,r.now,r.gap],[2400000,1700000,700000,2280000,580000,120000])
  assert.equal(quote({...own,cut:'0'}).rate.toFixed(2),'29.17')
  assert.equal(quote({...own,qty:'300',price:'20.50',cost:'19.60'}).now,-3600)
  assert.equal(quote({...own,unit:'kg',qty:'0.125',cost:'0'}).sales,143)
  for(const [key,value] of [['qty','2.1'],['qty','0'],['qty','1e5'],['qty','1,0'],['qty','1000001'],
    ['price','0'],['price','1.006'],['cost',''],['cost','-1'],['cut','100'],['unit','unknown'],['market',' '],['product','']]){
    assert.equal(quote({...own,[key]:value}).error,key)
  }
})

test('Custom traits charge once, keep inventory separate and combine discrete constraints',()=>{
  const traits={print:true,batch:true,parts:true,event:true,freight:true,warranty:true,credit:true,fx:true}
  const d={...own,traits,minimum:'2500',setup:'200',reserve:'100',per:'2',stock:'3800',make:'28',transit:'12',limit:'35',
    service:'120',shipping:'300',duty:'0',rate:'8',days:'60',twd:'32'}
  const r=quote(d)
  assert.deepEqual(r.extra,{short:500,tied:85000,parts:4200,missing:400,buffer:-5,interest:23172,twd:32})
  assert.equal(r.listed,1785172)
  assert.equal(r.now,494828)
  assert.equal(r.gap,120000)
  assert.equal(quote({...d,traits:{batch:true}}).now,580000)
  assert.equal(quote({...d,traits:{}}).now,580000)
  assert.equal(quote({...d,unit:'kg'}).error,'parts')
  assert.equal(quote({...d,days:''}).error,'days')
  assert.equal(quote({...d,reserve:'0.1'}).error,'reserve')
  assert.equal(quote({...d,limit:'30.5'}).error,'limit')
  assert.equal(quote({...d,twd:'0'}).error,'twd')
  assert.equal(quote({...d,duty:'-1'}).error,'duty')
})

test('Dimensions use the selected unit without equating rolls, length, area or weight',()=>{
  const d={...own,unit:'roll',qty:'100',price:'30',cost:'18',cut:'0',traits:{size:true,batch:true},width:'53',length:'10',extra:'5',reserve:'10'}
  const r=quote(d)
  assert.deepEqual([r.extra.metres,r.extra.area,Math.round(r.extra.productionArea),Math.round(r.extra.prepared*100),r.extra.tied,r.now],[1000,530,583,61215,18000,120000])
  assert.equal(quote({...d,unit:'metre',qty:'1000'}).extra.area,530)
  assert.equal(quote({...d,unit:'sqm',qty:'530'}).extra.metres,1000)
  assert.equal(quote({...d,unit:'kg'}).error,'size')
  assert.equal(quote({...d,unit:'box'}).error,'size')
  assert.equal(quote({...d,width:'0'}).error,'width')
  assert.equal(quote({...d,length:''}).error,'length')
  assert.equal(quote({...d,extra:'101'}).error,'extra')
})

import {recommend, validPair} from '../public/prototype/trade-station/own-checks.js'

test('An attractive quote cannot offset late delivery, missing parts or short orders', () => {
  const d = {...own, traits:{print:true, parts:true, event:true, warranty:true, credit:true, batch:true, fx:true, freight:true},
    minimum:'2500', setup:'200', per:'2', stock:'3800', reserve:'100', make:'28', transit:'12',
    limit:'35', service:'120', days:'60', rate:'8', shipping:'300', duty:'0', twd:'32'}
  const result = quote(d)
  const rows = recommend(result)
  assert.deepEqual(rows.slice(0,3).map(row => [row.id, row.severity]), [['event',3],['parts',3],['print',3]])
  const byId = Object.fromEntries(rows.map(row => [row.id, row]))
  assert.equal(byId.margin.severity,0)
  assert.equal(byId.event.value,-5)
  assert.equal(byId.parts.value,3800/4200*100)
  assert.equal(byId.print.value,80)
  assert.equal(byId.credit.severity,1)
  assert.equal(byId.batch.value,5)
  assert.equal(byId.warranty.value,120/22800*100)
  assert.equal(rows.length,7)
  assert.deepEqual(recommend(quote({...d,rate:''})),[])
  assert.equal(recommend(quote({...d,cost:'0'})).find(r=>r.id==='batch').value,null)
  assert.equal(recommend(result,{margin:{goal:40,limit:35}}).filter(r=>r.severity===3).length,4)
})

test('Quote limits respect physical minima, threshold direction and equality', () => {
  const flat = quote({...own, price:'8.50', cut:'0'})
  assert.equal(recommend(flat,{margin:{goal:1,limit:0}})[0].severity,3)
  assert.equal(validPair('parts',105,99),false)
  assert.equal(validPair('print',100,90),false)
  assert.equal(validPair('margin',15,15),false)
  assert.equal(validPair('credit',61,60),false)
  assert.equal(validPair('event',7.5,0),false)
  assert.equal(validPair('event',7,0),true)
  assert.equal(validPair('warranty',0.5,2),true)
  const d={...own,traits:{event:true, warranty:true},make:'2',transit:'3',limit:'5',service:'456'}
  const level=(limit,service,id)=>recommend(quote({...d,limit,service})).find(r=>r.id===id).severity
  assert.equal(level('5','456','event'),1)
  assert.equal(level('12','456','event'),0)
  assert.equal(level('5','456','warranty'),1)
  assert.equal(level('5','456.01','warranty'),3)
  assert.equal(level('5','228','warranty'),0)
})

test('Colour minima apply separately and feed assembly, material and spare-part quantities once', () => {
  const order = {...own,unit:'piece',qty:'300',cost:'8',traits:{colors:true,custom:true},
    mix:'100 100 100',colorMin:'150',customPer:'1',partCost:'0.80',partMin:'1000'}
  const r = quote(order)
  assert.deepEqual(r.extra.colors,{excess:150,held:120000})
  assert.deepEqual(r.extra.custom,{needed:450,purchase:1000,unused:550,tied:44000})
  assert.equal(r.listed,240000)
  assert.equal(r.now,quote({...order,traits:{}}).now)
  assert.equal(recommend(r).find(c=>c.id==='colors').value,50)
  assert.equal(quote({...order,mix:'200 100'}).extra.colors.excess,50)
  assert.equal(quote({...order,mix:'150 150'}).extra.colors.excess,0)
  const d = {...order,traits:{...order.traits,batch:true,parts:true,size:true},reserve:'10',
    per:'2',stock:'20',width:'100',length:'1',extra:'0'}
  const combined = quote(d)
  assert.equal(combined.extra.parts,920)
  assert.equal(combined.extra.productionArea,460)
  assert.equal(combined.extra.custom.needed,900)
  assert.equal(combined.extra.custom.tied,8000)
  assert.equal(quote({...d,stock:'920'}).extra.custom.purchase,0)
  assert.equal(quote({...order,partCost:'8.01'}).error,'partCostExceedsUnit')
  for(const mix of ['100 100','100 0 200','100 99.5 100.5','300','-1 301','100,200','']) {
    assert.equal(quote({...order,mix}).error,'mix')
  }
  assert.equal(quote({...order,unit:'kg'}).error,'colors')
  assert.equal(quote({...order,traits:{custom:true},unit:'metre'}).error,'custom')
  assert.equal(quote({...order,traits:{custom:true}}).extra.custom.tied,56000)
})

test('A buyer tolerance is binding even if the company relaxes its limits',()=>{
  const d={...own,traits:{quality:true},nominal:'270',actual:'270.63',tolerance:'0.63'}
  const check = actual => recommend(quote({...d,actual}),{quality:{goal:5,limit:10}}).find(c=>c.id==='quality')
  assert.equal(check('270.63').severity,0)
  assert.equal(check('269.37').severity,0)
  assert.equal(check('270.64').severity,3)
  assert.equal(check('269.36').severity,3)
  assert.equal(quote({...d,tolerance:''}).error,'tolerance')
  assert.equal(quote({...d,actual:'100.004'}).error,'actual')
  assert.equal(quote({...d,actual:'270',tolerance:'0'}).extra.quality.outside,false)
})

test('Only exposed unit costs move with USD/TWD, with financing recalculated on the revised costs',()=>{
  const d={...own,qty:'100',cost:'8',price:'10',cut:'0',traits:{fx:true,freight:true},
    duty:'10',shipping:'20',twd:'32',stress:'25.6',share:'50'}
  const r=quote(d)
  assert.equal(r.now,17000)
  assert.equal(r.extra.fxTest.contribution,7000)
  assert.equal(r.extra.fxTest.margin,7)
  assert.equal(recommend(r).find(c=>c.id==='fx').severity,3)
  assert.equal(quote({...d,stress:'40'}).extra.fxTest.contribution,25000)
  assert.equal(quote({...d,share:'0'}).extra.fxTest.contribution,r.now)
  assert.equal(quote({...d,stress:'32'}).extra.fxTest.contribution,r.now)
  assert.equal(quote({...d,share:'100'}).extra.fxTest.contribution,-3000)
  assert.equal(quote({...d,traits:{...d.traits,credit:true},days:'365',rate:'10'}).extra.fxTest.contribution,-2300)
  assert.equal(quote({...d,stress:'0'}).error,'stress')
  assert.equal(quote({...d,share:''}).error,'share')
  assert.equal(quote({...d,share:'101'}).error,'share')
  assert.equal(quote({...d,stress:'',share:''}).extra.fxTest,undefined)
  assert.equal(quote({...d,traits:{freight:true}}).now,r.now)
})

import {canReviewException} from '../public/prototype/trade-station/own-checks.js'
import {caseEvidence} from '../public/prototype/trade-station/own-evidence.js'

test('Every suggested check refers to a bilingual public exercise and a counterexample', () => {
  const keys=['event','parts','print','colors','quality','custom','fx','warranty','batch','credit','margin']
  for (const lang of ['zh','en']) {
    const t=(cn,en)=>lang==='zh'?cn:en
    for(const key of keys) {
      const evidence=caseEvidence(key,t)
      assert.match(evidence,lang==='zh'?/為什麼看這項/:/Why it matters/)
      assert.match(evidence,lang==='zh'?/換個條件/:/What if\?/)
      assert.ok(evidence.includes('lang='+lang))
      assert.ok(evidence.includes('rel="noopener noreferrer"'))
      if(lang==='en')assert.doesNotMatch(evidence,/[\u3400-\u9fff]/)
    }
  }
})

test('Owner discretion cannot resolve missing supply, a missed deadline, buyer specifications or losses',()=>{
  const d={...own,traits:{quality:true,parts:true,print:true,event:true,custom:true,fx:true},
    nominal:'270',actual:'272.01',tolerance:'2',stock:'100',per:'1',minimum:'2500',setup:'0',
    make:'30',transit:'10',limit:'39',partMin:'4000',partCost:'1',twd:'32',stress:'16',share:'100'}
  const r=quote(d)
  const rows=recommend(r,{quality:{goal:4,limit:5}})
  for(const id of ['quality','print','parts','event','fx']){
    const row=rows.find(x=>x.id===id)
    assert.equal(row.severity,3,id)
    assert.equal(canReviewException(row,r),false,id)
  }
  assert.equal(canReviewException(rows.find(x=>x.id==='custom'),r),true)
  const loss=quote({...own,cost:'20'})
  assert.equal(canReviewException(recommend(loss)[0],loss),false)
})

import { reviewLimits, readStandard, writeStandard, standardKey } from '../public/prototype/trade-station/own-standards-model.js'
import { rules } from '../public/prototype/trade-station/own-checks.js'

test('A closed order can propose stricter limits without compounding or relaxing good results', () => {
  const check=(id,planned,actual)=>reviewLimits(id,rules[id],planned,actual)
  assert.deepEqual(check('margin',25,20),{variance:5,suggested:{goal:23,limit:20}})
  assert.deepEqual(check('event',3,-2).suggested,{goal:12,limit:5})
  assert.deepEqual(check('credit',30,40).suggested,{goal:20,limit:50})
  assert.deepEqual(check('warranty',0.1,0.3).suggested,{goal:0.8,limit:1.8})
  assert.deepEqual(check('custom',50,100).suggested,{goal:0,limit:250})
  assert.equal(check('margin',20,25).suggested,null)
  assert.equal(check('batch',1,20).suggested,null)
  assert.equal(check('credit',1.5,2),null)
  assert.equal(check('margin',101,2),null)
  assert.equal(check('quality',0.01,-1),null)
  assert.equal(check('fx',0,NaN),null)
  for (const [id,rule] of Object.entries(rules)) {
    const result=check(id,5,rule.higher?4:6)
    assert.equal(result.variance,1)
    if (result.suggested) assert.equal(validPair(id,result.suggested.goal,result.suggested.limit),true)
  }
})

test('Browser limits persist only numbers, reject stale updates and isolate invalid records', t => {
  const map = new Map()
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>map.get(key)??null, setItem:(key,value)=>map.set(key,value), removeItem:key=>map.delete(key)
  }})
  t.after(()=>{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage})
  const initial=readStandard('margin')
  assert.equal(writeStandard('margin',initial,{goal:23,limit:20,notes:'private',exception:true},5),null)
  const [entry]=JSON.parse(map.get(standardKey('margin'))).versions
  assert.deepEqual(entry,{goal:23,limit:20,variance:5,time:entry.time,order:1,restore:null})
  assert.equal(typeof entry.time,'number')
  assert.equal(writeStandard('margin',initial,{goal:19,limit:16}),'stale')
  assert.equal(writeStandard('margin',initial,null),'stale')
  assert.equal(writeStandard('parts',readStandard('parts'),{goal:110,limit:90}),'invalid')
  for(const raw of ['not JSON','null','{"limit":1,"goal":1}','{"limit":-1,"goal":6}']){
    map.set(standardKey('event'),raw)
    assert.equal(readStandard('event').error,'invalid')
  }
  assert.equal(readStandard('margin').pair.limit,20)
  assert.equal(writeStandard('event',readStandard('event'),null),null)
  assert.equal(map.size,1)
  assert.equal(readStandard('constructor').error,'invalid')
})

test('Scoped limits prefer a specific market and correct a closeout without adding its gap twice', async t => {
  const {scopesFor,matchingStandard,ordersOf,duplicateOrder}=await import('../public/prototype/trade-station/own-standards-model.js')
  const map=new Map()
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)
  }})
  t.after(()=>{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage})
  const bag={product:'Tote',market:'SG',family:' Private bags '}
  const scopes=await scopesFor(bag)
  const exact=scopes[0], family=scopes[1]
  const read=()=>readStandard('margin',family)
  const match=async d=>matchingStandard('margin',await scopesFor(d))
  map.set(standardKey('margin'),JSON.stringify({goal:19,limit:16,variance:1}))
  assert.equal((await match(bag)).scope,'company')
  assert.equal(duplicateOrder((await match(bag)),1).order,1)
  const limits={goal:23,limit:20},base={goal:18,limit:15}
  assert.equal(writeStandard('margin',read(),limits,5,{base}),null)
  assert.equal((await match({...bag,product:'Duffel',family:'PRIVATE BAGS'})).scope,family)
  assert.equal((await match({...bag,family:'Ceramics'})).scope,'company')
  assert.equal(writeStandard('margin',read(),{goal:28,limit:25},5,{base:limits}),'duplicate')
  assert.equal(read().versions.length,1)
  const corrected=reviewLimits('margin',duplicateOrder(read(),5).base,25,22)
  assert.equal(writeStandard('margin',read(),corrected.suggested,3,{order:1}),null)
  assert.deepEqual(read().pair,{goal:21,limit:18})
  assert.equal(ordersOf(read()).size,1)
  assert.equal(duplicateOrder(read(),3).order,1)
  assert.equal(writeStandard('margin',read(),limits,null,{restore:1}),null)
  assert.equal(read().versions.length,3)
  assert.equal(ordersOf(read()).size,1)
  assert.deepEqual(read().pair,limits)
  assert.equal(writeStandard('margin',read(),limits,3,{distinct:true,base}),null)
  assert.equal(ordersOf(read()).size,2)
  assert.equal(writeStandard('margin',readStandard('margin',exact),{goal:27,limit:24}),null)
  assert.equal((await match(bag)).scope,exact)
  assert.equal((await match({...bag,market:'UK'})).scope,family)
  assert.equal((await match({product:'Mug',market:'CA'})).scope,'company')
  assert.doesNotMatch(JSON.stringify([...map]),/Tote|Private bags|private bags/)
})
