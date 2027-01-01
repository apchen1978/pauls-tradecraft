import {test,expect} from '@playwright/test'
import {assess,example,turning,applyTurn} from '../public/prototype/trade-radar/turn-model.js'
import {paths,experiment} from '../public/prototype/trade-radar/turn-industries.js'
import {snapshot,opening} from '../public/prototype/trade-radar/deal-model.js'
import {deskCopy} from '../public/prototype/trade-radar/deal-book.js'
const en=(_,s)=>s,zh=s=>s
test('five distinct trade-offs match the original commercial model',()=>{
 const sequence=id=>example(id).map(s=>assess(id,s,en).metric)
 expect(sequence('de')).toEqual(['261.9 cm','270.63 cm','270.63 cm','270.63 cm'])
 expect(sequence('us')).toEqual(['US$140','US$14','US$22','US$40','US$40'])
 expect(sequence('sg')).toEqual(['400','0','0','0'])
 expect(sequence('au')).toEqual(['US$725','US$445','US$165','US$725'])
 expect(sequence('tools-us')).toEqual(['14.63%','17.21%','14.63%'])
 for(const id of Object.keys(paths)){
  const trail=example(id)
  expect(turning(id,trail,en).i).toBe(trail.length-1)
  const [a,b]=deskCopy(id,en).groups
  for(let x=0;x<a.length-1;x++)for(let y=0;y<b.length-1;y++)
   for(const maker of [0,1])for(const event of [0,1]){
    const s={...opening(id),maker,event,a:x,b:y}
    for(const t of [zh,en]){
     const [k,v]=experiment(id,s,t)
     const alt=applyTurn(id,s,k,v)
     expect(alt).not.toEqual(s)
     expect(assess(id,s,t).metric).toBe(snapshot(id,s,t).metric)
     expect(turning(id,[s,alt],t).why).not.toMatch(/NaN|undefined/)
    }
   }
 }
})
for(const l of ['zh','en'])test('Five new stories, live graphics and reversible assumptions '+l,async({page})=>{
 await page.setViewportSize({width:l==='en'?1440:390,height:844})
 await page.goto('/prototype/trade-radar/?lang='+l)
 for(const [n,id] of [[1,'de'],[2,'us'],[3,'sg'],[6,'au'],[7,'tools-us']]){
  await page.click('#markets [data-market="'+n+'"]')
  await page.evaluate(()=>document.querySelectorAll('#dealJourney .tp-more').forEach(d=>d.open=true)) // the other ways in sit behind one line
  await page.click('#dealJourney [data-tp=story]')
  const d=page.locator('.tp-player[open]')
  await expect(d.locator('.tp-art')).toBeVisible()
  await expect(d.locator('li')).toHaveCount(example(id).length)
  await expect(d.locator('.tp-insight')).toContainText(l==='zh'?'轉折點':'THE TURNING POINT')
  const initial=await d.locator('ol').innerText()
  await d.locator('[data-tp=what]').click()
  await expect(d.locator('[data-tp=practice]')).toHaveCount(0)
  await d.locator('[data-tp=what]').click()
  expect(await d.locator('ol').innerText()).toEqual(initial)
  await d.locator('.tp-proof summary').click()
  await expect(d.locator('.tp-proof p').first()).toBeVisible()
  await expect(d).not.toContainText(/NaN|undefined/)
  await d.locator('[data-tp=back]').click()
  await page.click('.dx-room [data-exit]')
 }
})