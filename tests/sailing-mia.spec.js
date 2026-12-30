import {test,expect} from '@playwright/test'
import {quote} from '../public/prototype/before-sailing/mia-model.js'
const lot={id:'au',v:1,cut:5,base:'A',maker:0,qty:500,cents:80}
const inputs={pct:30,cash:1500,days:60,rate:5,extra:0,lids:false}
test('Mia pays a deposit before factory payment, a forecast never funds the order',()=>{
  const q=quote(lot,inputs)
  expect([q.sales,q.spend,q.net,q.min,q.base.shortfall,q.trial.interest]).toEqual([3135,2200,935,22.4,700,0])
  expect(q.trial.peak).toBeCloseTo(1259.5)
  const r=quote(lot,{...inputs,pct:15}).trial
  expect(r.shortfall).toBeCloseTo(229.75)
  expect(r.interest).toBeCloseTo(229.75*60*.05/365)
  expect(quote(lot,{...inputs,lids:true}).trial.shortfall).toBeCloseTo(319.5)
  expect(quote(lot,{...inputs,cash:0,extra:2000}).min).toBeNull()
  expect(quote(lot,{...inputs,pct:22.3}).trial.shortfall).toBeGreaterThan(0)
  expect(quote(lot,{...inputs,pct:22.4}).trial.shortfall).toBe(0)
})
test('Reject incomplete and out-of-scope inputs',()=>{
  for(const change of [{cut:7},{qty:100},{base:'C'},{id:'jp'},{v:2},{cents:0}]){
    expect(quote({...lot,...change},inputs)).toBeNull()
  }
  for(const change of [{pct:100.5},{rate:-1},{days:null},{cash:NaN},{extra:Infinity}]){
    expect(quote(lot,{...inputs,...change})).toBeNull()
  }
})
test('A URL alone cannot inject a deal',async({page})=>{
  await page.goto('/prototype/before-sailing/mia.html?lang=en&cash=1500&qty=500')
  await expect(page.locator('h1')).toContainText('Start with Plan C')
  await expect(page.locator('#comparison')).toHaveCount(0)
})