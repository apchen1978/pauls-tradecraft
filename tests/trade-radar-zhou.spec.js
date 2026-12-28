import {test,expect} from '@playwright/test'

for(const lang of ['zh','en'])for(const width of [390,1440]){
 test(`Zhou’s Radar · reveal and keep the negotiation · ${lang} ${width}`,async({page:home,context})=>{
  const view={width,height:width===390?844:900}
  await context.grantPermissions(['clipboard-read','clipboard-write'])
  const errors=[]
  context.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
  await home.setViewportSize(view)
  await home.goto('/?lang='+lang,{waitUntil:'domcontentloaded'})
  const radar=width===390
  await home.locator(radar?'#trade-radar a':'#four-decisions a[href*="trade-station"]').first().click()
  if(radar){
    await home.locator('#easyMore [data-open-diagnostic]').click()
    await home.click('[data-diag-industry=hardware-us]')
  }else await home.click('[data-case=us-tools]')
  const [page]=await Promise.all([home.waitForEvent('popup'),home.locator(radar?'.tools-case':'.tools-story').click()])
  await page.setViewportSize(view)
  await page.waitForURL('**/prototype/tools-us-deal/?lang='+lang)
  for(const k of ['all','protect','box']){
   await expect(page.locator('.zhou')).toHaveCount(0)
   await page.click('[data-choice='+k+']')
   if(k==='protect')await page.selectOption('[data-key=fx]','30.5')
   await page.click('.actions .primary')
  }
  await page.click('[data-choice=partner]')
  if(process.env.ZHOU_SHOTS)await page.screenshot({path:process.env.ZHOU_SHOTS+'/'+lang+width+'-entry.png',fullPage:true,animations:'disabled'})
  const [p]=await Promise.all([page.waitForEvent('popup'),page.locator('.zhou').click()])
  await p.setViewportSize(view)
  await p.waitForURL('**/story-zhou/?lang='+lang+'&from=tl01')
  const at=s=>p.locator(s)
  const fit=async()=>expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  const snap=async n=>{
   if(process.env.ZHOU_SHOTS){
    await p.evaluate(()=>{window.scrollTo(0,0);document.activeElement.blur()})
    await p.screenshot({path:process.env.ZHOU_SHOTS+'/'+lang+width+'-'+n+'.png',animations:'disabled',fullPage:true})
   }
  }
  await at('#hero').evaluate(im=>im.decode())
  await expect(at('#reveal')).toBeHidden()
  await fit();await snap('arrive')
  const replies=new Set()
  for(const k of [0,1,2]){
   await at('[data-pick="'+k+'"]').press('Enter')
   await expect(at('#answer')).toBeFocused()
   await expect(at('#stock')).toBeVisible()
   await at('#stock').evaluate(im=>im.decode())
   await expect(at('#answer')).toContainText(lang==='zh'?'八個':'eight')
   replies.add(await at('#response').innerText())
   await fit()
   if(k===1)await snap('reveal')
   if(k!==2)await at('#again').click()
  }
  expect(replies.size).toBe(3)
  await at('#lang').click()
  await expect(at('[data-pick="2"]')).toHaveAttribute('aria-pressed','true')
  await at('#lang').click()
  await at('summary').click()
  await at('#copy').click()
  expect(await p.evaluate(()=>navigator.clipboard.readText())).toBe(await at('#prompt').textContent())
  await expect(at('#tools')).toHaveText(lang==='zh'?'返回原試算 →':'Return to my scenario →')
  await Promise.all([p.waitForEvent('close'),at('#tools').click()])
  await expect(page.locator('[data-choice=partner]')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('#metric')).toContainText('1,000')
  await page.click('#rail [data-go="1"]')
  await expect(page.locator('[data-key=fx]')).toHaveValue('30.5')
  await expect(page.locator('#metric')).toHaveText('14.63%')
  await page.close()
  await home.goto('/prototype/trade-radar/story-zhou/?lang='+lang)
  await expect(home.locator('#tools')).toHaveAttribute('href','../../tools-us-deal/?lang='+lang)
  expect(errors).toEqual([])
 })
}
