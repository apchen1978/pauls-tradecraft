import {test,expect} from '@playwright/test'
import {example} from '../public/prototype/trade-radar/turn-model.js'
const radar='/prototype/trade-radar/'
const keys=['ae','de','us','sg','jp','uk','au','tools-us']
for(const [width,lang] of [[390,'zh'],[390,'en'],[1440,'zh'],[1440,'en']]){
 test('Two starting points, one set of tools and a visible next decision · '+lang+width,async({browser})=>{
  test.setTimeout(145000)
  const mobile=width===390
  const p=await browser.newPage({viewport:{width,height:mobile?844:900},hasTouch:mobile,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const hit=s=>mobile?p.locator(s).tap():p.locator(s).press('Enter')
  await p.goto(radar+'?lang='+lang)
  await expect(p.locator('#desk-motto')).toContainText(lang==='zh'?'容易上手':'Simple to enter')
  for(const [i,id] of keys.entries()){
   await hit('#markets [data-market="'+i+'"]')
   await hit('#viewPick [data-view='+(i%2?'full':'easy')+']')
   const card=p.locator('#dealJourney')
   await expect(card.locator('button:visible')).toHaveCount(2)
   await expect(card.locator('[data-tp=director]')).toBeVisible()
   await hit('#dealJourney [data-tp=guide]')
   const count=example(id).length
   for(let j=1;j<count;j++){
    const next=p.locator('.tp-player [data-tp=next]')
    await expect(next).toHaveText(new RegExp(j+'/'+count))
    await expect(next).toBeInViewport({ratio:1})
    await hit('.tp-player [data-tp=next]')
   }
   await expect(p.locator('.tp-insight')).toBeVisible()
   await hit('.tp-player [data-tp=prev]')
   await expect(p.locator('.tp-player [data-tp=next]')).toBeInViewport()
   await hit('.tp-player [data-tp=back]')
   await hit('.dx-room [data-exit]')
   await hit('#dealJourney summary')
   await expect(card.locator('.tp-more-list button:visible')).toHaveCount(4)
   await hit('#dealJourney [data-dj-go]')
   await hit('.dx-room [data-dx-step="1"]')
   if(id==='uk'){
    await hit('.dx-room [data-blocked]')
    await expect(p.locator('.bo .bo-options')).toBeVisible()
    await hit('.bo [data-bo=close]')
   }
   await hit('.dx-room [data-exit]')
   await hit('#dealJourney summary')
   await hit('#dealJourney [data-tp=director]')
   await hit('[data-ad=pick1]')
   await hit('[data-ad=call1]')
   await expect(p.locator('[data-ad=meet]')).toBeInViewport({ratio:1})
   await expect(p.locator('[data-ad=guide]')).toBeHidden()
   await hit('.ad-extra > summary')
   await expect(p.locator('[data-ad=guide]')).toBeVisible()
   await hit('[data-ad=exit]')
   await hit('.dx-room [data-exit]')
   expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  }
  await p.goto(radar+'find/?lang='+lang)
  await expect(p.locator('[data-start]')).toHaveCount(4)
  await expect(p.locator('#ii-launch')).toBeHidden()
  await hit('[data-start=buy]')
  await p.locator('#product').fill('Ceramic travel mug')
  await expect(p.locator('.room63-focus')).toBeVisible()
  await hit('.dr-tools summary')
  await expect(p.locator('#dr-open')).toBeVisible()
  await expect(p.locator('#ii-launch')).toBeVisible()
  await expect(p.locator('#product')).toHaveValue('Ceramic travel mug')
  expect(errors).toEqual([])
  await p.close()
 })
}

for(const lang of ['zh','en'])test('Floating return leaves reset accessible at the end · '+lang,async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto(radar+'?lang='+lang)
 for(const mode of ['easy','full']){
  await page.locator('#viewPick [data-view='+mode+']').click()
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight))
  const reset=page.locator('#reset'),back=page.locator('#toSteps')
  await expect(back).toBeVisible()
  await expect(reset).toBeInViewport({ratio:1})
  const r=await reset.boundingBox(),b=await back.boundingBox()
  expect(r.y+r.height).toBeLessThanOrEqual(b.y)
  await reset.click({trial:true})
  await back.click()
  await expect(back).toBeHidden()
 }
})