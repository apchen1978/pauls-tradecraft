import {test,expect} from '@playwright/test'
import {example} from '../public/prototype/trade-radar/turn-model.js'
import {alternatives} from '../public/prototype/trade-radar/beyond-cases.js'
import {proposal,detail,explore,impact} from '../public/prototype/trade-radar/beyond-model.js'
const en=(_,e)=>e
test('Every alternative is bilingual and its stress controls preserve the original',()=>{
 let count=0
 for(const id of ['ae','de','us','sg','jp','uk','au','tools-us']){
  const cases=alternatives(id,en),zh=alternatives(id,a=>a)
  const s=example(id)[0],copy=JSON.stringify(s)
  cases.forEach((a,i)=>{
   count++
   expect(a.name).not.toEqual(zh[i].name)
   expect(a.ask).toEqual(zh[i].ask)
   const p=proposal(id,s,i)
   for(const v of detail(id,p,i,en).values){
    const trial=explore(id,p,i,v,en)
    expect(trial.figure).not.toMatch(/NaN|undefined|Infinity/)
    expect(typeof trial.stop).toBe('boolean')
   }
  })
  expect(JSON.stringify(s)).toBe(copy)
 }
 expect(count).toBe(27)
})
test('Costs need explicit inputs and use incremental borrowing only',()=>{
 const fees={gain:350,out:240,own:100,days:60,apr:5}
 expect(impact({})).toBeNull()
 expect(impact({...fees,days:-1})).toBeNull()
 expect(impact(fees).gap).toBe(140)
 expect(impact(fees).net).toBeCloseTo(110-140*.05*60/365,2)
 expect(impact({...fees,own:240}).net).toBe(110)
})
for(const [lang,width] of [['zh',390],['en',1440]])test('Defence stays private, holds prevent rehearsal and changes invalidate assumptions '+lang,async({page:p})=>{
 await p.setViewportSize({width,height:844})
 await p.goto('/prototype/trade-radar/?lang='+lang)
 await p.locator('#markets [data-market="4"]').first().click()
 await p.evaluate(()=>document.querySelectorAll('#dealJourney .tp-more').forEach(d=>d.open=true)) // the other ways in sit behind one line
 await p.locator('#dealJourney [data-tp=beyond]').first().click()
 const hit=k=>p.locator('.bo [data-bo='+k+']').first().click()
 await hit('alt')
 await hit('defend')
 const talk=p.locator('.bo [data-bo=talk]')
 await expect(talk).toBeDisabled()
 await p.fill('#bo-reason','PRIVATE rationale')
 await p.fill('#bo-reply','PRIVATE limit')
 await p.check('#bo-confirm')
 await p.check('#bo-hold')
 await expect(talk).toBeDisabled()
 expect(await p.inputValue('.bo-ai textarea')).not.toContain('PRIVATE')
 await p.locator('.bo [data-page-bo="1"]').click()
 await p.locator('.bo [data-val="100"]').click()
 await hit('defend')
 await expect(p.locator('#bo-confirm')).not.toBeChecked()
 await expect(p.locator('#bo-hold')).toBeChecked()
})
