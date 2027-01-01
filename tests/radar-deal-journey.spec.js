import { test, expect } from '@playwright/test'
import { invitation } from '../public/prototype/trade-radar/deal-invitation.js'
import { sample } from '../public/prototype/trade-radar/brief-sample.js'

const markets=['ae','de','us','sg','jp','uk','au','tools-us']
const url='/prototype/trade-radar/?lang='
test('The eight worked examples reconcile and keep their own simulated buyer',()=>{
  for(const id of markets){
    const zh=sample(id,z=>z),en=sample(id,(z,e)=>e)
    expect(en.lead.firm).toEqual(zh.lead.firm)
    expect(en.pnl).toBe(zh.base+zh.shifts.reduce((sum,n)=>sum+n,0))
    expect(en.gap).toBeCloseTo(Math.max(0,en.peak-en.cash))
    const a=invitation(id,{terms:['x','y'],lead:en.lead.firm},true)
    expect(a.different).toBe(false)
    const b=invitation(id,{terms:['x','y'],held:true,lead:'<Other>'},false)
    expect(b.different).toBe(true)
    expect(b.note).toContain('on hold')
    expect(b.radar).not.toContain('<')
  }
})
for(const [lang,width] of [['zh',390],['en',1440],['en',320],['zh',1440]]){
  test('Journey · list to sample, deal and back · '+lang+width,async({page})=>{
    test.setTimeout(150000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setViewportSize({width,height:width===1440?900:844})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto(url+lang)
    const press=async sel=>page.locator(sel).press('Enter')
    const state=()=>page.evaluate(()=>localStorage.getItem('trade-radar.demo.v1'))
    for(const [i,id] of markets.entries()){
      await press('#markets [data-market="'+i+'"]')
      await press('#viewPick [data-view='+(i%2?'full':'easy')+']')
      if(id==='jp')await press('[data-ez="300"]')
      const lead=await page.locator('.ans-who strong').innerText()
      const saved=await state()
      const biz=sample(id,(a,b)=>lang==='zh'?a:b).lead.firm
      await expect(page.locator('#dealJourney')).toContainText(biz)
      await expect(page.locator('#dealJourney .dj-rail [role=listitem]')).toHaveCount(6)
      await press('#dealJourney .tp-more summary')
      await press('#dealJourney [data-dj-preview]')
      await expect(page.locator('.dj-preview .eb-buyer')).toContainText(biz)
      await press('.dj-preview [data-language]')
      await expect(page.locator('.dj-preview .eb-sheet')).not.toContainText('NaN')
      expect(await page.locator('.dj-preview').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true)
      await press('.dj-preview [data-start]')
      await expect(page.locator('.dx-room .dj-origin')).toContainText(lead)
      if(id==='jp'){
        expect(lead).toContain('Daypack')
        await expect(page.locator('.dj-origin')).toContainText('120')
        await expect(page.locator('.dj-origin')).toContainText('300')
      }
      await press('.dx-room [data-dx-step="1"]')
      await expect(page.locator('.dx-room .dj-rail [aria-current] b')).toHaveText('02')
      await press('.dx-room [data-lang]')
      await expect(page.locator('.dx-room .dj-rail [aria-current] b')).toHaveText('02')
      await press('.dx-room [data-exit]')
      expect(await state()).toBe(saved)
      expect(await page.locator('.ans-who strong').innerText()).toBe(lead)
      await expect(page.locator('#dealJourney [data-dj-preview]')).toBeFocused()
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    }
    expect(errors).toEqual([])
  })
}