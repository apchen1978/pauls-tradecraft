import {test,expect} from '@playwright/test'
import {scenario,calculate} from '../public/prototype/before-sailing/routes.js'
import {exposure,stressTest} from '../public/prototype/after-rate-decision/ohio-model.js'
const inputs={cash:6900,days:60,apr:5,fees:0,price:20,cost:470.4/30.5,stress:false}
const terms={fx:29.5,discount:3,target:60000,self:true}
function sample(changes={},stage=2,extra={}){
  const s=scenario({v:1,type:'route:lot',id:'tools-us',base:'A',p:{maker:0,a:1,b:0,event:0},x:1,y:1,...changes},(z,e)=>e)
  const i={...inputs,cost:s.cost,...extra}
  return exposure(s,calculate(s,i)[stage],i,stage)
}
test('FOB counter carries only invoice and credited seller costs, interest once',()=>{
  const d=sample()
  expect(d.order).toMatchObject({usdSales:10250,localCosts:235200,days:60,debt:24750})
  expect(sample({y:2}).order).toEqual(d.order)
  expect(sample({},1).order.usdSales).toBe(10500)
  expect(sample({},0,{fees:100}).order.localCosts).toBe(238250)
  expect(stressTest(d,{...terms,self:false}).result).toMatchObject({profit:57901,interest:203})
  expect(sample({p:{maker:1,a:1,b:1,event:0}}).order.fx).toBe(32)
})
test('Bridge and checked boundaries reproduce on both sides of the limit',()=>{
  const d=sample(),{result:r,guard:g,offer,revised}=stressTest(d,terms)
  expect(r.baseProfit).toBe(77425)
  expect(r.drivers.fx).toBe(-10250)
  expect(r.drivers.discount).toBe(-9071)
  expect(r.profit).toBe(58104)
  expect(g.discount.value).toBe(2.37)
  expect(g.minFx.value).toBe(29.7)
  expect(offer).toBe(2)
  expect(revised.profit).toBe(61127)
  for(const [key,n,pass] of [['discount',2.37,true],['discount',2.38,false],['fx',29.7,true],['fx',29.69,false]]){
    expect(stressTest(d,{...terms,[key]:n}).passes).toBe(pass)
  }
})
test('Invalid, loss making and below-margin cases cannot create a concession',()=>{
  const d=sample()
  for(const edit of [{fx:null},{discount:-1},{fx:101},{target:1.5},{discount:100.01},{self:0}])expect(stressTest(d,{...terms,...edit})).toBeNull()
  expect(stressTest(d,{...terms,target:1e9}).offer).toBeNull()
  expect(stressTest(d,{...terms,fx:25,target:0}).offer).toBeNull()
  expect(stressTest(d,{...terms,discount:100}).passes).toBe(false)
  expect(stressTest(d,{...terms,discount:0}).offer).toBe(0)
})