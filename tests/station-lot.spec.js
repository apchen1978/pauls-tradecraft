import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {money} from '../public/prototype/trade-station/case.js'
import {validLot} from '../public/prototype/trade-station/lot.js'
import {calculate} from '../public/prototype/after-rate-decision/model.js'

const station='/prototype/trade-station/', rate='/prototype/after-rate-decision/'
const sample=id=>JSON.parse(readFileSync('public'+station+'cases/'+id+'.json'))
const key='trade-station.lot.v1'

test('reject broken, expired and unbounded lots',()=>{
  const {qty,sales,cost,lines}=money(sample('jp-pet-bowl'))
  const x={v:1,at:Date.now(),id:'jp-pet-bowl',route:'label',qty,price:1.6,sales,cost,lines}
  expect(validLot(x)).toBe(true)
  for(const change of [{qty:0},{qty:1e7},{price:-1},{price:NaN},{cost:cost+1},{sales:0},{lines:lines.slice(1)},
    {lines:null},{route:'other'},{at:x.at-600001},{v:2},{buyer:'private'},{id:'local-jp-pet-bowl'}]){
    expect(validLot({...x,...change})).toBe(false)
  }
})
for(const width of [390,1440]) for(const lang of ['zh','en']){
  test('first lot to contribution '+lang+' '+width,async({page,baseURL})=>{
    const bad=[]
    page.on('pageerror',e=>bad.push(e.message))
    page.on('request',r=>{if(!r.url().startsWith(baseURL))bad.push(r.url())})
    await page.setViewportSize({width,height:900})
    const [id,qty,price,route]=width===390?['jp-pet-bowl',1200,2.5,'plain']:['us-carryon',600,52,'new']
    const m=money(sample(id),{qty,price,route})
    expect(m.lines.reduce((s,l)=>s+l[1],0)).toBe(m.cost)
    await page.goto(station+'?lang='+lang+'&case='+id)
    await page.click('nav [data-stop=deal]')
    for(const [k,v] of Object.entries({qty,price})){
      const input=page.locator('[data-in='+k+']')
      await input.fill(String(v))
      await input.press('Tab')
    }
    await page.click('nav [data-stop=make]')
    await page.click('[data-pick=route][data-v='+route+']')
    await page.click('#lot-open')
    await expect(page.locator('#lot-review form')).toBeVisible()
    await expect(page.locator('.lot-money')).toContainText(lang==='zh'?'已列首批成本':'Included first-lot costs')
    await expect(page.locator('.lot-summary p').filter({hasText:lang==='zh'?'不等於免費':'not free'})).toBeVisible()
    expect(new URL(page.url()).search).toBe('?lang='+lang)
    await expect(page.locator('#current-contribution')).not.toBeVisible()
    await expect(page.locator('#ai-prompt')).toHaveValue('')
    await expect(page.locator('#order-usdSales')).toHaveValue('100000')
    await expect(page.locator('#lot-apply')).toBeDisabled()
    expect(await page.evaluate(k=>sessionStorage.getItem(k),key)).toBeNull()
    const set=(k,v)=>page.fill('#lot-review [name='+k+']',String(v))
    await set('fx',32)
    await page.check('[name=convert]')
    await page.click('#language')
    await expect(page.locator('[name=localCosts]')).toHaveValue(String(Math.round(m.cost*32)))
    await page.click('#language')
    for(const [k,v] of Object.entries({debt:12000,days:60,loan:5,target:1000}))await set(k,v)
    await page.click('#lot-apply')
    const order={usdSales:qty*price,localCosts:Math.round(m.cost*32),debt:12000,days:60,loan:5,fx:32,target:1000}
    for(const [k,v] of Object.entries(order))await expect(page.locator('#order-'+k)).toHaveValue(String(v))
    const expected=calculate({order,fx:32,loan:5,growth:20,pe:27,tariff:0,share:0,discount:0})
    await expect(page.locator('#current-contribution')).toContainText(expected.profit.toLocaleString('en-US'))
    await expect(page.locator('#tariff')).toHaveValue('0')
    await expect(page.locator('#copy-prompt')).toBeDisabled()
    await page.click('#order-reset')
    await expect(page.locator('#lot-origin')).toBeHidden()
    await expect(page.locator('#order-usdSales')).toHaveValue('100000')
    expect(bad).toEqual([])
  })
}
test('cancel, manual cost, invalid entry and direct demo',async({page})=>{
  await page.goto(rate+'?lang=en#lot-invalid')
  await expect(page.locator('#lot-review')).toContainText('Expired')
  await page.click('#lot-cancel')
  await expect(page.locator('#my-order')).toBeVisible()
  await page.goto(station+'?case=jp-pet-bowl&lang=en')
  await page.click('nav [data-stop=make]')
  await page.click('#lot-open')
  await page.fill('[name=fx]','31')
  await page.fill('[name=localCosts]','30000')
  for(const k of ['debt','days','loan','target'])await page.fill('[name='+k+']','0')
  await page.click('#lot-apply')
  await expect(page.locator('#current-contribution')).toContainText('19,600')
  await page.click('#lot-back')
  await expect(page.locator('#lot-open')).toBeVisible()
  await page.click('#lot-open')
  await page.click('#lot-cancel')
  await expect(page.locator('#order-target')).toHaveValue('500000')
  await page.goto(rate)
  await expect(page.locator('#lot-review')).toHaveCount(0)
})

test('a file matching a demo ID stays private',async({page})=>{
  const x=sample('jp-pet-bowl')
  x.title='Private quotation'
  await page.goto(station+'?lang=en')
  await page.waitForSelector('nav [data-stop=make]')
  await page.setInputFiles('#file',{name:'jp-pet-bowl.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(x))})
  await expect(page.locator('.answer')).toContainText(x.title)
  await page.click('nav [data-stop=make]')
  await expect(page.locator('#lot-open')).toHaveCount(0)
  await expect(page.getByText('Enter figures manually',{exact:false})).toHaveAttribute('href', '../after-rate-decision/?lang=en')
  expect(await page.evaluate(k=>sessionStorage.getItem(k),key)).toBeNull()
})

test('modified storage cannot override terms, expired review cannot submit',async({page})=>{
  await page.goto(station+'?lang=en')
  await page.click('nav [data-stop=make]')
  await page.addInitScript(k=>{
    const raw=sessionStorage.getItem(k)
    if(raw) sessionStorage.setItem(k,raw.replace('"route":"label"','"route":"plain"'))
  },key)
  await page.click('#lot-open')
  await expect(page.locator('#lot-review')).toContainText('Expired')
  await expect(page.locator('#lot-apply')).toHaveCount(0)
})
test('reject invalid fields, time out while editing',async({page})=>{
  await page.clock.install()
  await page.goto(station+'?lang=en')
  await page.click('nav [data-stop=make]')
  await page.click('#lot-open')
  await page.fill('[name=fx]','0')
  await expect(page.locator('#lot-note')).toContainText('10–100')
  await page.fill('[name=fx]','33')
  await page.fill('[name=localCosts]','-1')
  await expect(page.locator('#lot-apply')).toBeDisabled()
  await page.clock.fastForward(601000)
  await expect(page.locator('#lot-review')).toContainText('Expired')
  await expect(page.locator('#lot-apply')).toHaveCount(0)
})
