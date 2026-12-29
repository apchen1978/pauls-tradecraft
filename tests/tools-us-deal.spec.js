import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {quote,comparison,terms,fresh,revise} from '../public/prototype/tools-us-deal/model.js'
import {quotes} from '../public/prototype/tools-us-deal/quotes.js'

test('Duty, exchange and package calculations keep their denominators',()=>{
  expect(quote('all')).toMatchObject({duty:1590,refund:1590,contribution:2410,rate:17.21})
  expect(quote('extra')).toMatchObject({duty:2186.25,refund:993.75,contribution:1813.75,rate:12.96})
  expect(quote('included')).toMatchObject({duty:3180,refund:0,contribution:820,rate:5.86})
  expect(quote('all',30.5)).toMatchObject({rate:14.63,buffer:-51.48})
  expect(quote('all',29.5)).toMatchObject({rate:12.77,buffer:-312.88})
  expect(comparison('box').gap).toBe(675)
  expect(comparison('all').gap).toBe(-100)
  expect(comparison('sku').gap).toBeNull()
  expect(()=>quote('all',0)).toThrow()
})

test('Working capital uses actual loan size and term, independent of payment protection',()=>{
  const x=fresh()[4]
  expect(terms(x)).toMatchObject({sales:26000,deposit:2600,balance:23400,due:120,launch:520,fee:750,interest:147.95})
  for(const deposit of [10,20,30])for(const days of [30,60,90])for(const lag of [15,30,45]){
    const m=terms({...x,deposit,days,lag})
    expect(m.deposit+m.balance).toBe(26000)
    expect(m.due).toBe(lag+days)
    expect(m.interest).toBe(147.95)
    expect(m.missing.includes('cover')).toBe(days===90)
  }
  expect(terms({...x,principal:0,cover:true}).interest).toBe(0)
  expect(terms({...x,term:120}).interest).toBe(197.26)
  expect(()=>terms({...x,lag:-15})).toThrow()
  let a=fresh()
  for(const [n,v] of ['all','protect','box','conditional','counter'].entries())a=revise(a,n,'choice',v)
  const b=revise(a,0,'choice','extra')
  expect(b.slice(1)).toEqual(fresh().slice(1))
  expect(a[4].choice).toBe('counter')
})

for(const width of [390,1440])for(const lang of ['zh','en']){
  test(`Five tools decisions, scenario changes and download · ${width} ${lang}`,async({page:home,context})=>{
    const zh=lang==='zh',errors=[]
    context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
    context.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    const view={width,height:width===390?844:900}
    await home.setViewportSize(view)
    async function enter(radar){
      await home.goto('/?lang='+lang,{waitUntil:'domcontentloaded'})
      await home.locator(radar?'#trade-radar a':'#four-decisions a[href*="trade-station"]').first().click()
      if(radar){
        await home.locator(width===390?'#easyMore [data-open-diagnostic]':'#diagnosticHero').click()
        await home.click('[data-diag-industry=wallpaper-ae]')
        await expect(home.locator('.tools-case')).toHaveCount(0)
        await home.click('[data-diag-industry=hardware-us]')
      }else{
        await expect(home.locator('.tools-story')).toHaveCount(0)
        await home.click('[data-case=us-tools]')
      }
      const link=home.locator(radar?'.tools-case':'.tools-story')
      await expect(link).toBeVisible()
      await expect(link).toHaveAccessibleName(/五五分|Half of which duty/)
      expect(await home.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if(process.env.CASE_SHOTS){
        await link.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
        if(!radar)await link.locator('img').evaluate(img=>img.decode())
        await home.screenshot({path:process.env.CASE_SHOTS+'/'+lang+width+'-'+(radar?'radar':'station')+'.png'})
      }
      const [child]=await Promise.all([home.waitForEvent('popup'),link.click()])
      await child.setViewportSize(view)
      await child.waitForURL('**/prototype/tools-us-deal/?lang='+lang)
      await expect(child.locator('html')).toHaveAttribute('lang',zh?'zh-Hant':'en')
      await expect(child.locator('h1')).toBeVisible()
      return child
    }
    const first=await enter(true)
    await first.click('[data-choice=all]')
    await expect(first.locator('#metric')).toHaveText('17.21%')
    await first.close()
    await expect(home.locator('[data-diag-industry=hardware-us]')).toHaveAttribute('aria-pressed','true')
    const page=await enter(false)
    const at=s=>page.locator(s)
    const choose=k=>page.click('[data-choice='+k+']')
    const set=(k,v)=>at('[data-key='+k+']').selectOption(String(v))
    const fit=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const snap=async name=>{
      if(!process.env.CASE_SHOTS)return
      await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
      await page.screenshot({path:process.env.CASE_SHOTS+'/'+lang+width+'-'+name+'.png',fullPage:true,animations:'disabled'})
    }
    const images=new Set()
    await expect(at('#rail [data-go="4"]')).toBeDisabled()
    for(const [i,k] of ['all','protect','box','partner','counter'].entries()){
      images.add(await at('figure img').evaluate(async img=>{await img.decode();return img.currentSrc}))
      await expect(at('figure img')).toHaveAttribute('alt',/.+/)
      await expect(at('blockquote')).toHaveCount(0)
      await fit()
      await snap('intro'+i)
      await choose(k)
      await expect(at('blockquote')).toHaveText(quotes[i][zh?0:1])
      if(i===0){
        await expect(at('.split-impact')).toContainText(zh?'B 比 A 少留 US$596.25':'B leaves US$596.25 less than A')
        await expect(at('.barrow strong')).toHaveText(['17.21%','12.96%','5.86%'])
        await choose('extra');await expect(at('#metric')).toHaveText('12.96%')
        await choose('included');await expect(at('#metric')).toHaveText('5.86%')
        await choose(k)
      }
      if(i===1){
        await expect(at('#metric')).toHaveText('12.77%')
        await set('fx',30.5);await expect(at('#metric')).toHaveText('14.63%')
        await set('fx',29.5)
      }
      if(i===2)await expect(at('#metric')).toContainText('675')
      if(i===3)await expect(at('#metric')).toContainText('1,000')
      if(i===4){
        await expect(at('.timeline')).toContainText('23,400')
        await expect(at('#metric')).toContainText('120')
        await set('deposit',30);await set('lag',15)
        await expect(at('.timeline')).toContainText('18,200')
        await expect(at('#metric')).toContainText('105')
        await set('deposit',10);await set('lag',30)
        await at('.finance summary').click()
        await set('principal',0);await expect(at('.rate-note')).toContainText('US$0')
        await set('principal',10000);await expect(at('.rate-note')).toContainText('147.95')
        await at('.finance summary').click()
        await at('.approvals summary').click()
        for(const key of ['credit','promo','pricing','service'])await at('[data-key='+key+']').check()
        await expect(at('.result')).toContainText(zh?'90 天帳期的保險或銀行保障':'Insurance or bank support for 90 days')
        await at('[data-key=cover]').check()
        await expect(at('.result')).toContainText(zh?'尚未核准':'No approval yet')
        await at('[data-key=cover]').uncheck()
        await page.click('#lang');await page.click('#lang')
        await expect(at('[data-key=pricing]')).toBeChecked()
      }
      const metric=await at('#metric').innerText()
      for(const n of [0,1,2])await page.click('[data-role="'+n+'"]')
      await expect(at('#metric')).toHaveText(metric)
      await expect(at('.basis')).not.toHaveAttribute('open','')
      await at('.basis summary').press('Enter')
      await expect(at('.basis a').first()).toHaveAttribute('href',/^https:/)
      await fit();await snap('act'+(i+1))
      await page.click('.actions .primary')
    }
    expect(images.size).toBe(5)
    await fit();await snap('summary')
    await expect(page.locator('.case-links a').nth(1)).toHaveAttribute('href','../carry-on-service/?lang='+lang)
    const [download]=await Promise.all([page.waitForEvent('download'),page.click('#save')])
    const text=await readFile(await download.path(),'utf8')
    for(const s of [quotes[4][zh?0:1],'23,400','147.95','ACT/365','12.77%'])expect(text).toContain(s)
    if(!zh)expect(text).not.toMatch(/[\u3400-\u9fff]/)
    if(process.env.CASE_SHOTS)await download.saveAs(process.env.CASE_SHOTS+'/'+lang+width+'.txt')
    await page.click('#rail [data-go="0"]')
    page.once('dialog',d=>d.accept())
    await choose('extra')
    await expect(at('#rail [data-go="4"]')).toBeDisabled()
    page.once('dialog',d=>d.accept());await page.click('#reset')
    await expect(at('.basis')).toHaveCount(0)
    await page.close()
    await expect(home.locator('[data-case=us-tools]')).toHaveAttribute('aria-pressed','true')
    expect(errors).toEqual([])
  })
}
