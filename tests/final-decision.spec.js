import {test,expect} from '@playwright/test'
import {baseRow,combine,moved,restoreBook} from '../public/prototype/trade-radar/find/counter-model.js'
import {computePlan,cleanReview,trail,parseMove,proposed,pointSeries,discountAt} from '../public/prototype/before-sailing/final-model.js'
import {settle} from '../public/prototype/after-rate-decision/order-fx.js'

const packet={ticket:{qty:500,proof:'unknown',kind:'custom'},terms:{moq:600,unit:1372,extra:40000,make:22,transit:10,days:38,price:1980}}
const f={quote:19,cash:2000,deposit:30,supplier:30,credit:0,collection:30,apr:5}
const stress={base:33,rate:31,cut:2,target:20000,floating:0}
const c=baseRow(packet,f)
const e={...c,moq:550,unit:1450,setup:15000,make:27}
const g={...c,deposit:5000,collection:25}
function offers(){
 const rows=[{type:'base',terms:c},
   {type:'ask',terms:{...c,unit:1450,moq:500},side:'factory',parent:0},
   {type:'reply',side:'factory',parent:1,terms:e,move:'trade',source:'guided'},
   {type:'ask',side:'buyer',parent:0,terms:{...c,deposit:6000}},
   {type:'reply',side:'buyer',parent:3,terms:g,move:'trade',source:'guided'},
   {type:'both',parent:2,partner:4,terms:combine(e,g)}]
 rows.push(moved(rows[5],5,'cut',150))
 return rows
}
const run=(i,changes={},limits={})=>computePlan(packet,f,offers(),i,{...stress,...changes},limits)

test('cash and FX use the chosen version without charging a fee twice',()=>{
 const [original,factory,combined,again]=[0,2,5,6].map(i=>run(i))
 expect([original,factory,combined,again].map(p=>p.l.bank)).toEqual([378200,367500,177500,177500])
 expect([original,factory,combined,again].map(p=>p.result.value)).toEqual([10537,14087,19449,20185])
 expect(again.l).toMatchObject({days:35,interest:851,spend:550*1450+55000,cut:7125})
 expect(again.m.slack).toBe(1)
 expect(again.status).toBe('conditional')
 expect(combined.status).toBe('hold')
 expect(again.flags).toMatchObject({fx:'ok',delivery:'buffer',proof:'evidence',terms:'inventory'})
 expect(proposed(combined,'cut')).toBe(1.5)
 expect(combined.result).toMatchObject({quote:1904,discount:1.62,bound:31.1183})
 for(const p of [original,combined,again]){
   const points=pointSeries(p.l)
   expect(Math.max(...points.map(x=>x.need))).toBe(p.l.peak)
   const at=cut=>settle(p.deal,p.f,{...p.fx,cut}).value
   if(p===original){
     expect(p.result.discount).toBeNull()
     expect(at(0)).toBe(14660)
     continue
   }
   expect(at(p.result.discount)).toBeGreaterThanOrEqual(stress.target)
   expect(at(p.result.discount+.01)).toBeLessThan(stress.target)
 }
})
test('revisions validate ancestry and only the buyer branch carries a concession',()=>{
 const rows=offers()
 rows.push(moved(rows[6],6,'credit',45))
 rows.push(moved(rows[7],7,'deposit',6500))
 rows.push({type:'both',parent:8,partner:4,terms:combine(rows[8].terms,g)})
 const state={left:0,right:9,rows}
 expect(restoreBook(state)).toEqual(state)
 expect(trail(rows,6)).toBe('C → E → G → H → I')
 expect(discountAt(rows,8)).toBe(1.5)
 expect(discountAt(rows,9)).toBeNull()
 expect(rows[5].terms.deposit).toBe(5000)
 for(const corrupt of [{parent:6},{action:'price'},{value:10001},{value:null},{terms:{...rows[6].terms,unit:1}}]){
   const cloned=structuredClone(state)
   Object.assign(cloned.rows[6],corrupt)
   expect(restoreBook(cloned)).toBeNull()
 }
})
test('missing or invalid assumptions cannot become a decision',()=>{
 for(const raw of [{floating:''},{floating:9000},{base:0},{rate:-1},{target:'?'}])expect(run(5,raw).status).toBe('incomplete')
 expect(run(5,{quote:21})).toBeNull()
 expect(run(6,{}, {slack:3}).status).toBe('hold')
 expect(run(6,{}, {net:900}).issues).toContain('net')
 expect(parseMove('credit','365.1')).toBeNull()
 expect(parseMove('deposit','100.01')).toBeNull()
 expect(parseMove('cut','0')).toBe(0)
 expect(parseMove('cut','0.001')).toBeNull()
 const rows=offers()
 rows.push(moved(rows[6],6,'deposit',10000))
 expect(computePlan(packet,f,rows,7,stress).fx.cut).toBe(0)
})
test('saved review keeps numeric assumptions only, never a stale verdict or private limits',()=>{
 const data={stage:6,base:0,chosen:6,raw:{...stress,secret:'never'},limits:{net:900},status:'approved'}
 const restored=cleanReview(data,7)
 expect(restored.raw.rate).toBe('31')
 expect(JSON.stringify(restored)).not.toMatch(/private|never|approved|limits/)
 for(const bad of [{chosen:7},{stage:7},{base:-1},{raw:{quote:'1..9'}}])
   expect(cleanReview({...data,...bad},7)).toBeNull()
})
