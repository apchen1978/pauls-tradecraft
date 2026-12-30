import {test,expect} from '@playwright/test'
import {calc,amounts,parse,readTicket} from '../public/prototype/trade-radar/find/triangle-model.js'
import {compare,exercise} from '../public/prototype/trade-radar/find/match-model.js'

test('Both factory lanes agree to the cent with Deal Match, and the bridge drops company fields',()=>{
 for(let i=0;i<3;i++)for(const zh of [true,false]){
  const {order,bids}=exercise(i,zh)
  for(const bid of bids){
   const m=compare(order,bid)
   const base=Object.fromEntries(['price','days','unit','extra','moq','make','transit'].map(k=>[k,parse(k,order[k]??bid[k])]))
   const ticket=readTicket({base,qty:order.qty,label:'anonymous',kind:'custom',lane:'B',spec:order.spec,offer:bid.offer,proof:bid.proof,company:'DROPPED'})
   expect(JSON.stringify(ticket)).not.toContain('DROPPED')
   expect(calc(ticket.qty,ticket.base)).toEqual({arrival:m.lead,slack:m.slack,tied:m.tied,balance:m.delta})
   for(const v of [-1,0,NaN,0.01,1000000])expect(amounts({...base,days:v})).toBeNull()
  }
 }
})
test('Handoff needs a real comparison and has a non-destructive preview',async({page})=>{
 await page.goto('/prototype/trade-radar/find/?lang=zh')
 await page.click('[data-dna="0"]')
 await page.click('#quick-match')
 await page.click('[data-studio=B]')
 await expect(page.locator('.handover')).toBeVisible()
 await expect(page.locator('.handover')).toContainText('12.00')
 await expect(page.locator('.handover')).not.toContainText('10.00')
 await page.click('#tri-back')
 await page.click('[data-tab=live]')
 await page.click('[data-studio=B]')
 await expect(page.locator('#tri-status')).toContainText('補齊')
 await expect(page.locator('.handover')).toBeHidden()
})