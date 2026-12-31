import {test,expect} from '@playwright/test'
import {assess,example,turning,applyTurn} from '../public/prototype/trade-radar/turn-model.js'
const t=(_,en)=>en
test('turns react to inventory rights, dispatch limits and shade holds',()=>{
 const jp=example('jp'),uk=example('uk'),ae=example('ae')
 expect(jp.map(s=>assess('jp',s,t).metric)).toEqual(['450 units','300 units','450 units','450 units','450 units'])
 expect(assess('jp',jp.at(-1),t).short).toBe(0)
 expect(assess('jp',applyTurn('jp',jp.at(-1),'b',0),t).short).toBe(50)
 expect(uk.map(s=>assess('uk',s,t).slack)).toEqual([-4,3,-1])
 expect(ae.map(s=>assess('ae',s,t).bridge)).toEqual([5460,5160,3720,3720])
 for(const [id,path] of Object.entries({jp,uk,ae})){
  expect(turning(id,path,t).i).toBe(path.length-1)
  expect(turning(id,[path[0],path[0]],t).i).toBe(-1)
 }
})
for(const [lang,width] of [['zh',390],['en',1440]])test('Story isolates examples, shows actual changes and restores baseline '+lang,async({page})=>{
 await page.setViewportSize({width,height:844})
 await page.goto('/prototype/trade-radar/?lang='+lang)
 const hit=s=>page.locator(s).first().click()
 for(const [n,id] of [[4,'jp'],[5,'uk'],[0,'ae']]){
  await hit('#markets [data-market="'+n+'"]')
  await page.evaluate(()=>document.querySelectorAll('#dealJourney .tp-more').forEach(d=>d.open=true)) // the other ways in sit behind one line
  await hit('#dealJourney [data-tp=story]')
  const panel=page.locator('.tp-player[open]')
  await expect(panel.locator('.turn')).toHaveCount(1)
  const copy=await panel.locator('ol').innerText()
  await hit('.tp-player [data-tp=what]')
  expect(await panel.locator('ol').innerText()).not.toBe(copy)
  await hit('.tp-player [data-tp=what]')
  expect(await panel.locator('ol').innerText()).toBe(copy)
  await hit('.tp-player [data-tp=own]')
  await hit('[data-pick='+(id==='ae'?'mill':'maker')+'][data-value="1"]')
  await hit('.dx-room [data-tp=story]')
  await expect(panel.locator('li')).toHaveCount(2)
  await hit('.tp-player [data-tp=back]')
  await hit('.dx-room [data-reset]')
  await hit('.dx-room [data-exit]')
 }
})