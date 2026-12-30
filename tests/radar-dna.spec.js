import {test,expect} from '@playwright/test'
import {profile,brief,examples} from '../public/prototype/trade-radar/find/dna.js'

test('Different gates lead to different questions on both sides, not fabricated qualifications',()=>{
 for(const zh of [true,false])for(const item of examples){
  const [product,market,special,origin]=item.map(x=>x[zh?0:1])
  const form={product,market,special,origin}
  for(const maker of [false,true]){
   const routes=[0,1,2].map(i=>profile(form,maker,i,0,zh))
   expect(new Set(routes.map(r=>r.ask)).size).toBe(3)
   for(const [i,r] of routes.entries()){
    const text=brief(form,maker,i,0,zh)
    for(const part of [product,market,special,r.ask,r.spec,r.query,'YYYY-MM-DD'])expect(text).toContain(part)
    if(maker)expect(r.query).not.toContain(market)
   }
  }
 }
})

for(const lang of ['zh','en'])for(const width of [390,1440])test('Product DNA from Radar · '+lang+width,async({page,context})=>{
 const errors=[],outbound=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(r.method()==='POST')outbound.push(r.url())})
 await context.grantPermissions(['clipboard-read','clipboard-write'])
 await page.setViewportSize({width,height:width===390?844:900})
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('/prototype/trade-radar/?lang='+lang)
 await page.locator('a[href^="find/?lang="]:visible').first().click()
 const at=s=>page.locator(s)
 for(let i=0;i<3;i++){
  await at('[data-dna="'+i+'"]').click()
  await at('[data-side="0"]').click()
  await at('[data-gate="2"]').click()
  const product=await at('#product').inputValue()
  await expect(at('#field-note')).toBeVisible()
  const buyer=await at('#guide-ask').innerText()
  await at('#copy').click()
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain(buyer)
  await at('[data-side="1"]').press('Enter')
  expect(await at('#guide-ask').innerText()).not.toBe(buyer)
  await expect(at('#product')).toHaveValue(product)
  await expect(at('#text')).toContainText(lang==='zh'?'目的市場不是工廠所在地':'not by sales destination')
  await at('#copy-query').click()
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(await at('#query').innerText())
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
 }
 await at('.dna-review summary').click()
 const row='<b>Mill</b> | Loom | https://maker.example/ | MOQ? | 2026-10-01'
 await at('#leads').fill(row+'\n'+row+'\ninvalid')
 await at('#parse').click()
 await expect(at('#row-review article')).toHaveCount(1)
 await expect(at('#row-review article b b')).toHaveCount(0)
 await expect(at('.dna-bad')).toContainText('3')
 await at('[data-side="0"]').click()
 await expect(at('#leads')).toHaveValue('')
 await at('#sample-lead').click()
 await expect(at('#row-review article')).toHaveCount(1)
 await at('[data-side="1"]').click()
 await expect(at('#leads')).toHaveValue(row+'\n'+row+'\ninvalid')
 await at('#origin').fill('PrivateOrigin')
 await expect(at('#row-review article')).toHaveCount(0)
 await at('#product').fill('Test Custom Gizmo')
 await expect(at('#special')).toHaveValue('')
 await expect(at('#field-note')).toBeHidden()
 await at('[data-gate="2"]').click()
 await expect(at('#text')).toContainText('PrivateOrigin')
 await at('#lang').click()
 await expect(at('#product')).toHaveValue('Test Custom Gizmo')
 await expect(at('[data-side="1"]')).toHaveAttribute('aria-pressed','true')
 await at('#market').fill('')
 await expect(at('#copy')).toBeDisabled()
 expect(await page.evaluate(()=>JSON.stringify([location.href,localStorage,sessionStorage]))).not.toMatch(/PrivateOrigin|maker.example/)
 expect(errors).toEqual([])
 expect(outbound).toEqual([])
})
test('An optional model run stays on the factory side and never inherits pasted leads',async({page})=>{
  let message
  await page.route('https://api.deepseek.com/**',route=>{
    message=JSON.parse(route.request().postData()).messages[0].content
    return route.fulfill({headers:{'access-control-allow-origin':'*'},json:{
      choices:[{finish_reason:'stop',message:{role:'assistant',content:'Sample mill · check plant address'}}],
      usage:{server_tool_use:{tool_search:1,tool_fetch:1}}
    }})
  })
  await page.goto('/prototype/trade-radar/find/?lang=en')
  await page.click('[data-dna="1"]')
  await page.click('[data-side="1"]')
  await page.click('[data-gate="2"]')
  await page.click('.dna-review summary')
  await page.fill('#leads','LOCAL_ONLY')
  await page.click('#own summary')
  await page.fill('#key','test-only')
  await page.click('#run')
  await expect(page.locator('#report')).toContainText('Sample mill')
  expect(message).toContain('potential factories')
  expect(message).toContain('Private-label tea bags')
  expect(message).not.toContain('LOCAL_ONLY')
  await page.click('[data-side="0"]')
  await expect(page.locator('#report')).toBeHidden()
  await expect(page.locator('#prior')).toBeVisible()
  await page.click('[data-side="1"]')
  await expect(page.locator('.sheet')).toBeVisible()
  await page.fill('#origin','New region')
  await expect(page.locator('#report')).toBeHidden()
})
