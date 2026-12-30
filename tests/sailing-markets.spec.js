import {test,expect} from '@playwright/test'
import {scenario,calculate} from '../public/prototype/before-sailing/routes.js'
import {quote} from '../public/prototype/before-sailing/mia-model.js'
import {firstLot,sydney,simulate} from '../public/prototype/after-rate-decision/receivable.js'
const terms={base:32,fx:31,discount:3,target:20800,event:false}
function deal(id,stress=false,stage=2){
  const p=id==='ae'?{qty:300,mill:0,deposit:20,price:24,delay:0,fault:0}:{maker:0,a:1,b:0,event:0}
  const s=scenario({id,p,x:id==='uk'?7:1,y:id==='uk'?4:1,base:'A',type:'route:lot',v:1},(z,e)=>e)
  const i={cash:s.cash,days:s.days,price:s.price,cost:s.cost,apr:5,fees:0,stress}
  return firstLot(id,s,calculate(s,i)[stage],i,stage)
}
const stress={...terms,event:true}
test('London converted advance, collection costs, and cash shock reconcile',()=>{
  const uk=deal('uk'),base=simulate(uk,terms),a=simulate(uk,stress)
  expect(uk.collected).toBe(650)
  expect(base.open).toBe(5850)
  expect(base.afterFX-base.baseProfit).toBe(-5850)
  expect(a.afterEvent-a.afterFX).toBe(-46500)
  expect(a.net).toBeCloseTo(4174.5)
  expect(simulate(deal('uk',true),stress).extra).toBe(0)
  expect(simulate(uk,{...stress,fx:30.5}).profit).toBeLessThan(terms.target)
})
test('Dubai advances, Japan colour stock, sample credit, claims and courier costs stay distinct',()=>{
  const ae=deal('ae',false,0),a=simulate(ae,stress)
  expect(ae.earmarked).toBe(270)
  expect(a.open).toBe(5760)
  expect(a.fixed).toBeCloseTo(390*.05*30/365)
  expect(simulate(deal('jp'),stress).extra).toBe(240)
  expect(simulate(deal('jp',true),stress).extra).toBe(0)
  const sg=deal('sg')
  expect(simulate(sg,stress).open).toBe(sg.sales-60)
  expect(simulate(sg,stress).extra).toBe(120)
  const de=simulate(deal('de'),stress)
  expect(de.free).toBe(4800-480-240)
  expect(simulate(deal('us'),stress).extra).toBe(60)
})
test('Sydney excludes credited discounts and handles fully paid invoices',()=>{
  const lot={v:1,id:'au',base:'A',cut:5,cents:80,qty:500,maker:0}
  const input={cash:1500,days:60,rate:5,extra:0,lids:false,pct:100}
  const x=simulate(sydney(lot,quote(lot,input),input),stress)
  expect(x.open).toBe(0)
  expect(x.baseProfit).toBe(935*32)
  expect(x.extra).toBe(0)
  expect(x.minimum).toBeNull()
  expect(x.maximum).toBeNull()
})
test('Limits reproduce and fail one tick beyond, hold and invalid rates never yield offers',()=>{
  for(const id of ['uk','us','jp','sg','de','ae']){
    const d=deal(id)
    for(const event of [true,false]){
      const i={...terms,event,target:Math.floor(d.sales*3.2)}
      const r=simulate(d,i)
      if(r.minimum!==null){
        expect(simulate(d,{...i,fx:r.minimum}).profit).toBeGreaterThanOrEqual(i.target)
        if(r.minimum>10)expect(simulate(d,{...i,fx:+(r.minimum-.01).toFixed(2)}).profit).toBeLessThan(i.target)
      }
      if(r.maximum!==null){
        expect(simulate(d,{...i,discount:r.maximum}).profit).toBeGreaterThanOrEqual(i.target)
        if(r.maximum<100)expect(simulate(d,{...i,discount:+(r.maximum+.01).toFixed(2)}).profit).toBeLessThan(i.target)
      }
      expect(simulate({...d,hold:true},i).offer).toBeNull()
    }
    for(const fx of [null,9,100.001,NaN])expect(simulate(d,{...terms,fx})).toBeNull()
  }
})