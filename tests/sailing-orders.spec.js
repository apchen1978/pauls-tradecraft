import {test,expect} from '@playwright/test'
import {valid,scenario,calculate} from '../public/prototype/before-sailing/routes.js'
const base={maker:0,a:1,b:0,event:0}
const dubai={mill:0,qty:300,price:24,deposit:20,delay:0,fault:0}
const lot=(id,p=base,x=1,y=1)=>({id,p,x,y,base:'A',type:'route:lot',v:1})
const terms=d=>scenario(d,(z,e)=>e)
const input=s=>({cash:s.cash,price:s.price,cost:s.cost,fees:0,days:s.days,apr:5,stress:false})
test('Dubai advance reduces cash needs but cannot increase pre-interest contribution',()=>{
  const s=terms(lot('ae',dubai))
  const a=calculate(s,input(s))
  expect(a.map(r=>r.peak)).toEqual([5190,3750,4470])
  expect(a.map(r=>r.sales-r.spent)).toEqual([300,300,300])
  expect(terms(lot('ae',{...dubai,fault:1})).hold).toBe(true)
})
test('Tokyo counts colour minima separately and never books mint preorders as revenue',()=>{
  const s=terms(lot('jp')),i=input(s)
  expect(calculate(s,i)[0].spent).toBeCloseTo(330*1.6)
  const a=calculate(s,{...i,stress:true})[0]
  expect(a.spent).toBeCloseTo(480*1.6)
  expect(a.sales).toBeCloseTo(300*2.8)
})
test('Singapore credits sample advances only once and blocks failed fit',()=>{
  const s=terms(lot('sg',{...base,a:0},0,2))
  expect(s.hold).toBe(true)
  const a=calculate(s,input(s))
  expect(a.map(r=>r.peak)).toEqual([1920,1800,1860])
  expect(a.every(r=>r.sales===2100)).toBe(true)
})
test('Berlin endpoints, London dispatch and wheel compatibility still gate funded deals',()=>{
  expect(terms(lot('de')).hold).toBe(false)
  expect(terms(lot('de',base,1,2)).hold).toBe(true)
  expect(terms(lot('de',{...base,event:1})).hold).toBe(true)
  expect(terms(lot('uk',base,7,4)).hold).toBe(false)
  expect(terms(lot('uk',base,7,3)).hold).toBe(true)
  const s=terms(lot('us',{...base,event:1}))
  expect(s.risk).toBe(70)
  expect(calculate(s,{...input(s),cash:50000})[1].hold).toBe(true)
})
test('Ohio FOB changes margin, not outlay. Buyer charges stay on their side',()=>{
  const s=terms(lot('tools-us')),a=calculate(s,input(s))
  expect(a[0].spent).toBeCloseTo(500*470.4/30.5)
  expect(a[2].sales).toBe(10250)
  expect(a[1].shortfall).toBe(a[0].shortfall)
  const low=terms(lot('tools-us',{...base,a:2},0))
  expect(calculate(low,input(low))[0].hold).toBe(true)
})
test('Reject unknown fields, bad choices, incomplete and invalid amounts',()=>{
  for(const d of [lot('au'),lot('uk'),lot('ae',base),lot('de',base,-1),lot('jp',{...base,key:'private'}),{...lot('jp'),v:2}])expect(valid(d)).toBe(false)
  const s=terms(lot('us'))
  for(const n of [null,NaN,-1,Infinity])expect(calculate(s,{...input(s),cash:n})).toBeNull()
})