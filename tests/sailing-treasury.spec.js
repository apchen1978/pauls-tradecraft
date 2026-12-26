import {test,expect} from '@playwright/test'
import {funding,minimumDeposit} from '../public/prototype/before-sailing/treasury.js'
import {model} from '../public/prototype/before-sailing/economics.js'
import {model as boxes} from '../public/prototype/before-sailing-food/economics.js'

test('Deposit threshold, interest, same-day peak and balance settlement',()=>{
  for(const [run,price,shortfall,min] of [[model,1150,7200,26.1],[boxes,92,7300,26.5]]){
    const order=run({price})
    expect(minimumDeposit(order,15000)).toBe(min)
    expect(funding(order,15000,2.236).interest).toBeCloseTo(shortfall*90*.02236/365,6)
    expect(funding(order,15000,2.236,30).shortfall).toBe(0)
    expect(funding(order,15000,2.236,100).after).toBe(order.net)
    expect(funding(order,15000,0).interest).toBe(0)
  }
  const same=funding(model({split:true,price:1240},false,15),15000,5)
  expect(same.shortfall).toBe(7800)
  expect(same.interest).toBe(0)
})

for(const width of [390,1440]){
  test('Cash desk changes independently of the original thresholds '+width,async({page})=>{
    await page.setViewportSize({width,height:844})
    for(const suffix of ['','-food']){
      await page.goto('/prototype/before-sailing'+suffix+'/?lang=zh')
      if(width===390)await page.locator('#treasury > details > summary').click()
      await expect(page.locator('.fd-min b')).toHaveText(suffix?'26.5%':'26.1%')
      await page.locator('#fund-cash').fill('0')
      await page.locator('#fund-apr').fill('0')
      await expect(page.locator('#fund-status')).toContainText(suffix?'22,300':'22,200')
      await expect(page.locator('.pt-stakes')).toContainText(suffix?'7,300':'7,200')
      await page.locator('#fund-deposit').fill('101')
      await expect(page.locator('#fund-results table')).toHaveCount(0)
      await page.locator('#fund-deposit').fill('100')
      await expect(page.locator('#fund-results table')).toBeVisible()
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  })
}

test('Finance compares internal cash and credit without granting sales authority',async({page})=>{
  const m=model({price:1150})
  const mixed=funding(m,15000,2.236,0,4000,1)
  expect(mixed.bank).toBe(3200)
  expect(mixed.used).toBe(4000)
  expect(mixed.interest).toBeCloseTo(3200*.02236*90/365,6)
  expect(mixed.internalCost).toBeCloseTo(4000*.01*90/365,6)
  expect(funding(m,15000,2.236,0,4000).after).toBeNull()
  await page.goto('/prototype/before-sailing/?lang=zh')
  await page.locator('#fund-deposit').fill('0')
  await page.locator('#fund-transfer').fill('4000')
  await expect(page.locator('#fund-results')).toContainText('內調成本未定')
  await page.locator('#fund-internal').fill('1')
  await expect(page.locator('#fund-results')).toContainText('業務不得自行簽約')
  await expect(page.locator('#fund-results textarea')).toHaveValue(/短借 \$3,200/)
  await page.locator('[data-do=language]').click()
  await expect(page.locator('#fund-transfer')).toHaveValue('4000')
  await expect(page.locator('#fund-results')).toContainText('Sales must renegotiate')
})

test('Mobile management desk opens from the whole bar and keeps the scenario',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.goto('/prototype/before-sailing/?lang=zh')
  const bar=page.locator('#treasury > details > summary')
  const cash=page.locator('#fund-cash')
  await expect(bar).toHaveText(/主管決策台/)
  await expect(bar.getByText('點開試算')).toBeVisible()
  expect((await bar.boundingBox()).height).toBeGreaterThanOrEqual(72)
  await bar.click({position:{x:8,y:36}})
  await expect(bar.getByText('收合')).toBeVisible()
  await cash.fill('10000')
  await page.locator('[data-do=language]').click()
  await bar.getByText('Collapse').click()
  await expect(cash).toBeHidden()
  await expect(bar.getByText('Expand')).toBeVisible()
  await bar.press('Enter')
  await expect(cash).toBeVisible()
  await expect(cash).toHaveValue('10000')
  await bar.press('Space')
  await expect(cash).toBeHidden()
})

for(const width of [390,1440])for(const lang of ['zh','en'])test('cash comparison '+width+lang,async({page})=>{
  await page.setViewportSize({width,height:width===390?844:900})
  await page.goto('/prototype/before-sailing/?lang='+lang)
  if(width===390)await page.locator('#treasury summary').first().press('Enter')
  const pos=page.locator('.fd-balance')
  await expect(pos).toHaveText(lang==='zh'?['缺口 $7,200','餘裕 $1,080']:['Gap $7,200','Surplus $1,080'])
  await page.fill('#fund-cash','13920')
  await page.locator('#fund-apply').press('Enter')
  await expect(pos.last()).toHaveText(lang==='zh'?'剛好足夠':'Exactly covered')
  await page.fill('#fund-deposit','0')
  await expect(pos.last()).toContainText('8,280')
  await page.fill('#fund-deposit','101')
  await expect(pos).toHaveCount(0)
  await page.click('#fund-reset')
  await expect(pos.last()).toContainText('1,080')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
})
