import {test,expect} from '@playwright/test'
import {acceptContext,decisionData} from '../public/prototype/before-sailing/decision-data.js'
import {scenario,calculate} from '../public/prototype/before-sailing/routes.js'
import {firstLot,simulate} from '../public/prototype/after-rate-decision/receivable.js'

const p={a:1,b:0,event:0,maker:0}
const ticket={type:'route:lot',id:'uk',base:'A',v:1,p,x:7,y:4}
const context={type:'brief:review',v:1,rounds:5,fromRadar:true,drafted:true,risk:false,
  room:{version:1,id:'uk',A:p,B:{...p,maker:1},primary:'A'}}
test('Review cannot silently attach a different case or a different selected plan',()=>{
  expect(acceptContext(ticket,context).room.A).toEqual(p)
  for(const edit of [{id:'jp'},{primary:'B'},{A:{...p,a:0}},{version:0}]){
    expect(acceptContext(ticket,{...context,room:{...context.room,...edit}})).toBeNull()
  }
  expect(acceptContext(ticket,{...context,rounds:3})).toBeNull()
  expect(acceptContext(ticket,{...context,risk:0})).toBeNull()
})
function build(t,d=ticket){
  const s=scenario(d,t),stage=2
  const input={cash:3500,days:60,apr:5,fees:0,price:s.price,cost:s.cost,stress:false}
  const r=calculate(s,input)[stage]
  const state={base:32,fx:30.5,discount:3,target:20800,event:true}
  const result=simulate(firstLot(d.id,s,r,input,stage),state)
  return decisionData({ticket:d,input,stage,review:acceptContext(d,context),fx:{state,result,second:true},spoken:true},t)
}
test('London contribution, funding gap and revised cut stay distinct in both languages',()=>{
  for(const t of [(z,e)=>z,(z,e)=>e]){
    const a=build(t)
    expect(a).toMatchObject({initial:500,peak:3350,gap:0,advance:650,open:5850,base:80000,pnl:20122,room:-678,offer:2,max:2.62,min:30.67})
    expect(a.base+a.shifts.reduce((x,y)=>x+y,0)).toBe(a.pnl)
    expect(a.line).toContain('21,907')
    const late=build(t,{...ticket,y:0})
    expect(late.hold).toBe(true)
    expect(late.offer).toBeNull()
  }
})
test('No brief can be requested with URL parameters alone',async({page})=>{
  await page.goto('/prototype/before-sailing/orders.html?lang=en&stage=2&brief=1')
  await expect(page.locator('#openBrief,#eb-preview')).toHaveCount(0)
})