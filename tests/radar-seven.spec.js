import {test,expect} from '@playwright/test'
import {evaluate,validScenario} from '../public/prototype/trade-radar/negotiation/terms.js'
import {evaluateToolsOffer} from '../public/prototype/trade-radar/tools-routes.js'
import {brief} from '../public/prototype/trade-radar/negotiation/briefs.js'
import {match} from '../public/prototype/trade-radar/negotiation/scene.js'

const root='/prototype/trade-radar/'
const cases=[
  ['ae','Layla','US$108','US$108'],['de','Jens','261.9 cm','266.75 cm'],
  ['us','Ray','US$140','US$40'],['sg','Marcus','0','400'],
  ['jp','Sato','450','300'],['uk','Eleanor','54','47'],
  ['tools-us','Dave','17.21%','14.63%']
]

test('Independent assumptions, boundaries and scripted follow-ups',()=>{
  const en=(_,s)=>s
  expect(evaluate('jp',2,150,en).rows.map(r=>r[1])).toEqual(['Meets minimum','Short 50','Short 100'])
  expect(evaluate('uk',2,50,en).metric).toBe('47 days')
  expect(evaluate('de',2,3,en).metric).toBe('270.63 cm')
  expect(evaluate('us',1,0,en).metric).toBe('US$0')
  expect(evaluate('ae',0,2,en).delta).toBe('Budget left US$14')
  expect(evaluate('sg',2,500,en).metric).toBe('0')
  expect(evaluate('tools-us',0,50,en).metric).toBe('17.21%')
  expect(evaluate('tools-us',2,50,en).metric).toBe('12.77%')
  for(const [m,fx] of [[0,32],[1,30.5],[2,29.5]]) for(const share of [0,25,50,75,100]){
    const engine=evaluateToolsOffer({sellerDutySharePct:share,fxRateTwdPerUsd:fx})
    expect(evaluate('tools-us',m,share,en).metric).toBe(engine.active.adjustedContributionRatePct.toFixed(2)+'%')
  }
  for(const [id] of cases){
    const c=brief(id,en)
    c.lines.forEach((line,i)=>expect(match(c,line[2])).toBe(String(i)))
    expect(match(c,'We guarantee delivery')).toBe('promise')
    expect(match(c,'?')).toBe('unsure')
    for(const v of [-1,0.001,9999,'100',null])expect(validScenario({caseId:id,mode:1,value:v})).toBe(false)
  }
  expect(validScenario({caseId:'constructor',mode:1,value:2})).toBe(false)
})

for(const lang of ['zh','en'])for(const width of [390,1440]){
  test('Radar to a mixed playbook · '+lang+' '+width,async({page})=>{
    test.setTimeout(150000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setViewportSize({width,height:width===390?844:900})
    await page.goto(root+'negotiation/?lang='+lang)
    await page.click('#saveRule')
    await page.click('#closeBook')
    for(const [id,buyer,first,second] of cases){
      await page.goto(root+'?lang='+lang+'&product='+id+'&view=easy')
      const link=page.locator('.re-negotiate')
      await expect(link).toHaveAttribute('href','negotiation/?lang='+lang+'&case='+id)
      const extras=page.locator('#easyExtras:not([open]) > summary')
      if(await extras.isVisible())await extras.click()
      await expect(link).toBeVisible()
      const popup=page.waitForEvent('popup')
      await link.click()
      const p=await popup
      p.on('pageerror',e=>errors.push(e.message))
      await p.setViewportSize(page.viewportSize())
      await expect(p.locator('.buyer h2')).toContainText(id==='jp'&&lang==='zh'?'佐藤':buyer)
      const metric=p.locator('#outcome strong')
      await expect(metric).toContainText(first)
      await p.click('[data-mode="1"]')
      await expect(metric).toContainText(second)
      await p.locator('#recovery').press('ArrowLeft')
      await p.click('#reset')
      await expect(metric).toContainText(first)
      await p.click('[data-mode="1"]')
      await p.click('.practice details:not(#partner) summary')
      await p.click('[data-example="2"]')
      await p.click('#rehearse')
      await expect(p.locator('#response img')).toHaveAttribute('src',/open/)
      await p.click('#takeQuestion')
      await expect(p.locator('[data-topic="2"]')).toHaveAttribute('aria-pressed','true')
      expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()
      await p.click('#saveRule')
      await expect(p.locator('#entries article').first()).toBeVisible()
      await p.close()
    }
    await page.goto(root+'negotiation/?lang='+lang)
    await page.click('#library')
    await expect(page.locator('#entries article')).toHaveCount(8)
    await expect(page.locator('#exportText')).toHaveValue(/US\$585/)
    await expect(page.locator('#exportText')).toHaveValue(/266\.75 cm/)
    await page.click('[data-format="agent"]')
    await expect(page.locator('#exportText')).not.toHaveValue(/266\.75 cm|US\$585/)
    await page.locator('[data-replay]').first().click()
    await expect(page.locator('#casePick')).toHaveValue('tools-us')
    await expect(page.locator('#outcome strong')).toContainText('14.63%')
    await page.fill('#question','personal draft')
    await page.selectOption('#casePick','au')
    await expect(page.locator('#question')).toHaveValue('')
    await page.selectOption('#casePick','tools-us')
    await page.click('#lang')
    await expect(page.locator('#question')).toHaveValue('personal draft')
    expect(page.url()).not.toContain('personal')
    expect(errors).toEqual([])
  })
}
