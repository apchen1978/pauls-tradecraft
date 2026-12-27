import { test, expect } from '@playwright/test'
import {readFileSync} from 'node:fs'
import {quote, startRelay, tippingPoint} from '../public/prototype/trade-radar/relay.js'
import {money} from '../public/prototype/trade-station/case.js'
import {samples} from '../public/prototype/trade-station/lot.js'

const sample=id=>JSON.parse(readFileSync(new URL('../public/prototype/trade-station/cases/'+id+'.json',import.meta.url),'utf8'))
const radar='/prototype/trade-radar/'
test('All seven cases reprice the unit to cents before extending the lot',()=>{
  for(const [id] of samples)for(const cut of ['0','5','10']){
    const c=sample(id),before=structuredClone(c)
    const {unit,offer}=quote(c,cut)
    expect(c).toEqual(before)
    const query=new URLSearchParams({case:id,stop:'make',offer:cut})
    if(id==='au-flask')query.set('scene','lids-first')
    expect(startRelay(c,query).unit).toBe(unit)
    expect(money(c)).toEqual(offer)
    expect(offer.cost).toBe(money(before).cost)
    expect(c.choices).toEqual(before.choices)
  }
  expect(tippingPoint(25,300,10.45,false)).toContain('US$0.09')
  expect(tippingPoint(0,300,10.45,false)).toContain('US$0.01')
  for(const bad of ['scene=stock-first&offer=100','offer=5','offer=5&scene=unknown','offer=5&scene=bottle-annual&offer=0']){
    const c=sample('au-flask')
    expect(startRelay(c,new URLSearchParams('case=au-flask&stop=make&'+bad))).toBeNull()
    expect(c.inputs.price.v).toBe(11)
  }
})

for(const [lang,width] of [['zh',390],['en',1440]]){
  test('AU: spare lids, stress, then clean FX draft and return · '+lang,async({page})=>{
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setViewportSize({width,height:844})
    await page.goto(radar+'?product=au&view=easy&lang='+lang+'#orderRelay')
    await page.click('[data-ez=lids]')
    await page.click('[data-cut="5"]')
    const lead=page.locator('.ans-who strong')
    await expect(lead).toHaveText('Wattle Dispatch')
    await expect(page.locator('.re-ledger')).toContainText('US$585')
    await page.click('.re-go')
    await expect(page.locator('.re-stress')).toContainText('700')
    expect(page.url()).not.toMatch(/Wattle|10\.45|585|560/)
    await page.click('[data-scrap]')
    await expect(page.locator('.re-stress b')).toContainText('US$585 − US$560 = US$25')
    await expect(page.locator('.re-decision')).toContainText('0.09')
    await page.click('#lot-open')
    await expect(page.locator('#lot-review .lot-money')).toContainText('3,135')
    await expect(page.locator('#lot-review .lot-money')).toContainText('2,550')
    await expect(page.locator('#lot-apply')).toBeDisabled()
    await page.fill('[name=fx]','32')
    await page.check('[name=convert]')
    for(const k of ['debt','days','loan','target'])await page.fill('[name='+k+']','0')
    await page.click('#lot-apply')
    await expect(page.locator('#current-contribution')).toContainText('18,720')
    await page.click('#lot-back')
    await expect(page.locator('[data-scrap]')).toHaveAttribute('aria-pressed','false')
    await expect(page.locator('.re-prices')).toContainText('10.45')
    await page.click('[data-pick=route][data-v=plain]')
    await expect(page.locator('[data-scrap]')).toHaveCount(0)
    await page.click('[data-case=jp-pet-bowl]')
    await expect(page.locator('[data-case=jp-pet-bowl]')).toHaveAttribute('aria-pressed','true')
    await page.click('nav [data-stop=make]')
    await expect(page.locator('.re-receipt')).toHaveCount(0)
    expect(errors).toEqual([])
  })
}

test('Rapid switching keeps the right artwork, language, sample price and route',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.goto(radar+'?view=full&lang=en')
  for(const [i,id] of ['ae-wallpaper','de-curtain','us-carryon','sg-backpack','jp-pet-bowl','uk-umbrella','au-flask'].entries()){
    await page.click('[data-market="'+i+'"]')
    await page.click('[data-cut="10"]')
    await expect(page.locator('.re-go')).toHaveAttribute('href',new RegExp('case='+id+'&stop=make&offer=10'))
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  }
  await page.click('#language')
  await expect(page.locator('.re-go')).toHaveAttribute('href',/lang=zh.*offer=10.*scene=bottle-first/)
  await page.click('.re-go')
  await page.click('[data-scrap]')
  await expect(page.locator('.re-stress b')).toContainText('−US$3,780')
  await page.click('#lang')
  await expect(page.locator('.re-prices')).toContainText('US$9.9')
  await expect(page.locator('.re-stress')).toContainText('700 bottles')
})

for (const lang of ['zh','en']) for (const width of [390,1440]) {
  test('SG order overview follows the offer and the current lot · '+lang+' '+width, async({page})=>{
    await page.setViewportSize({width,height:width===390?844:900})
    const errors=[]
    page.on('pageerror', e=>errors.push(e.message))
    page.on('console', m=>{if(m.type()==='error') errors.push(m.text())})
    await page.goto(radar+'?product=sg&view=easy&lang='+lang+'#orderRelay')
    const at = s=>page.locator(s)
    await at('[data-cut="5"]').click()
    await expect(at('.re-terms')).toContainText('SG-BP-001 · v1')
    await expect(at('.re-go')).toHaveAttribute('href',/case=sg-backpack&stop=make&offer=5&rev=1/)
    await at('.re-go').click()
    const overview=at('.sg-overview')
    await expect(overview).toContainText('SG-BP-001 · v1')
    await expect(at('.sg-balance')).toBeInViewport()
    for (const text of ['300','US$19.48','US$5,844.00','US$5,880.00','58','US$36.00','−US$306.00','US$19.60']) {
      await expect(overview).toContainText(text)
    }
    await at('.sg-overview summary').click()
    await expect(at('.sg-overview li')).toHaveCount(6)
    await expect(at('.sg-overview details')).toContainText('200')
    await at('.sg-next button').press('Enter')
    await expect(at('article[data-at=deal] h2')).toBeFocused()
    const price=at('[data-in=price]')
    await price.fill('20.50')
    await price.press('Tab')
    await at('.sg-return').click()
    await expect(at('#sg-title')).toBeFocused()
    await expect(at('.sg-balance')).toContainText('US$270.00')
    await at('#lang').click()
    await expect(at('#sg-title')).toContainText(lang==='zh'?'Singapore':'新加坡')
    await expect(at('.sg-balance')).toContainText('US$270.00')
    await at('nav [data-stop=make]').click()
    await at('[data-pick=route][data-v=plain]').click()
    await expect(at('.sg-balance')).toContainText('US$750.00')
    await expect(at('.sg-overview dl')).toContainText('55')
    await at('[data-case=de-curtain]').click()
    await expect(overview).toHaveCount(0)
    await page.goto('/prototype/trade-station/?lang='+lang+'&case=sg-backpack&stop=make&offer=5&rev=99')
    await expect(at('.sg-price')).toContainText(lang==='zh'?'連結版本':'Invalid revision')
    await expect(at('.sg-balance')).toContainText('US$270.00')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
    expect(errors).toEqual([])
  })
}

test('SG keeps the versioned offer on FX return and reopens checks after switching routes',async({page})=>{
  const at = selector => page.locator(selector)
  await page.goto('/prototype/trade-station/?case=sg-backpack&stop=make&offer=5&rev=1&lang=en')
  await at('#lot-open').click()
  await at('[name=fx]').fill('31')
  await at('[name=convert]').check()
  for (const name of ['debt','days','loan','target']) await at('[name='+name+']').fill('0')
  await at('#lot-apply').click()
  await at('#lot-back').click()
  await expect(at('.sg-price')).toContainText('TradeRadar offer')
  await expect(at('.sg-balance')).toContainText('US$36.00')
  await at('nav [data-stop=find]').click()
  await at('[data-co="0"][aria-pressed]').click()
  await at('nav [data-stop=sample]').click()
  await at('[data-pick=sample]').first().click()
  await at('nav [data-stop=make]').click()
  await at('[data-approved]').check()
  await at('[data-pick=route][data-v=plain]').click()
  await expect(at('[data-approved]')).not.toBeChecked()
  await expect(at('.sg-overview .review-note')).toBeVisible()
})
