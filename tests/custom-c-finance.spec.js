import {test,expect} from '@playwright/test'
import {readFunding,ledger,minimum} from '../public/prototype/before-sailing/order-funding.js'
import {readFx,settle,protection} from '../public/prototype/after-rate-decision/order-fx.js'

const packet={ticket:{qty:300},terms:{price:1600,unit:1240,moq:300,extra:24000,make:27,transit:10}}
const v={quote:15.60,cash:1500,deposit:30,supplier:30,credit:0,collection:30,apr:5}
const fx={base:33,rate:31,cut:2,target:15000,floating:0}
test('Quote stays under buyer cap, and unpaid or unknown terms never become free',()=>{
 expect(readFunding(v,1600)).toEqual(v)
 for(const key of Object.keys(v)){
   for(const value of ['',undefined,null,-1,'1e2'])expect(readFunding({...v,[key]:value},1600)).toBeNull()
 }
 expect(readFunding({...v,quote:16.01},1600)).toBeNull()
 expect(readFunding({...v,collection:10.5},1600)).toBeNull()
 for(const key of Object.keys(fx))expect(readFx({...fx,[key]:''},ledger(packet,v))).toBeNull()
 expect(readFx({...fx,floating:2604.01},ledger(packet,v))).toBeNull()
 expect(readFx(fx,ledger(packet,{...v,deposit:100}))).toBeNull()
})
test('Count C once and charge only actual days drawn',()=>{
 const a=ledger(packet,v)
 expect(a).toMatchObject({sales:468000,spend:396000,advance:140400,payable:260400,peak:255600,bank:105600,interest:579,days:40})
 expect(a.flows.map(f=>f.day)).toEqual([0,0,27,27,67])
 expect(minimum(packet,v)).toBe(52.57)
 expect(ledger(packet,{...v,deposit:52.56}).bank).toBeGreaterThan(0)
 expect(ledger(packet,{...v,deposit:55})).toMatchObject({interest:0,bank:0,peak:138600})
 expect(ledger(packet,{...v,credit:40})).toMatchObject({interest:0,bank:105600})
 expect(ledger(packet,{...v,credit:41}).bank).toBe(0)
 const excess={...packet,terms:{...packet.terms,moq:500}}
 expect(ledger(excess,v).spend).toBe(644000)
 expect(minimum(excess,v)).toBeNull()
})
test('Discount only unpaid USD. Open payables can reverse FX exposure.',()=>{
 const f={...v,deposit:55}
 const out=protection(packet,f,fx)
 expect(out).toMatchObject({value:18242,gross:23760,funded:23760,stressed:19548,exposure:210600,net:206388,quote:1527})
 for(const floating of [0,2063.88,2400]){
   const input={...fx,floating}
   const r=protection(packet,f,input)
   if(r.net===0){expect(r.bound).toBeNull();continue}
   expect(settle(packet,f,{...input,rate:r.bound}).value).toBeGreaterThanOrEqual(fx.target)
   const next=r.bound-(r.net>0?1:-1)*.0001
   expect(settle(packet,f,{...input,rate:next}).value).toBeLessThan(fx.target)
   expect(settle(packet,f,{...input,cut:r.discount}).value).toBeGreaterThanOrEqual(fx.target)
   expect(settle(packet,f,{...input,cut:r.discount+.01}).value).toBeLessThan(fx.target)
   expect(settle(packet,{...f,quote:r.quote/100},input).value).toBeGreaterThanOrEqual(fx.target)
   expect(settle(packet,{...f,quote:(r.quote-1)/100},input).value).toBeLessThan(fx.target)
 }
 expect(protection(packet,f,{...fx,target:1000000}).quote).toBeNull()
})
test('Finance cannot be manufactured from query parameters',async({page})=>{
 await page.goto('/prototype/trade-radar/find/?lang=en&plan=C&credit=41&quote=15')
 await page.click('[data-dna="0"]')
 await page.click('#quick-match')
 await expect(page.locator('#tri-finance')).toBeHidden()
 await expect(page.locator('.fund62')).toHaveCount(0)
})
for(const [lang,width] of [['zh',390],['en',1440]])test('Finance desk preserves language switches and invalidates stale figures '+lang,async({page})=>{
 await page.setViewportSize({width,height:844})
 await page.goto('/prototype/trade-radar/find/?lang='+lang)
 await page.evaluate(async({packet,lang})=>{
   const {workspace}=await import('/prototype/before-sailing/finance-desk.js')
   const base={...packet.terms,unit:1200,make:32,days:35}
   const ticket={...packet.ticket,base,kind:'hotel',label:'Hotel',spec:'90°C',lane:'B',offer:'Sample',proof:'unknown'}
   workspace({...packet,ticket,market:'AU'},lang==='zh',location.origin).open()
 },{packet,lang})
 const at=s=>page.locator(s)
 await expect(at('#fd-next')).toBeDisabled()
 await at('#fd-sample').click()
 await expect(at('#fd-data')).toContainText('1,056')
 await at('[data-k=deposit]').fill('55')
 await expect(at('#fd-data')).toContainText('114')
 await at('#fd-next').click()
 await expect(at('#fd-next')).toBeDisabled()
 await at('#fd-sample').click()
 await expect(at('#fd-data')).toContainText('18,242')
 await at('#fd-open').click()
 await expect(at('[data-k=floating]')).toHaveValue('2604')
 await at('#fd-locked').click()
 await at('#fd-next').click()
 await expect(at('.fd-sheet')).toContainText('18,242')
 await at('#fd-lang').click()
 await expect(at('.fd-sheet')).toContainText('18,242')
 await at('[data-page="4"]').click()
 await at('[data-k=quote]').fill('')
 await expect(at('[data-page="6"]')).toBeDisabled()
 await expect(at('.fd-sheet')).toHaveCount(0)
 await at('#fd-reset').click()
 await expect(at('[data-k=deposit]')).toHaveValue('')
})
