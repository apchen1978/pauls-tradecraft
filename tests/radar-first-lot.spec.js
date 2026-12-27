import { test, expect } from '@playwright/test'
import { assessLot, bottleTrial } from '../public/prototype/trade-radar/trial-model.js'
import { flaskReaction } from '../public/prototype/trade-radar/flask-buyer.js'
import { flaskConversation } from '../public/prototype/trade-radar/flask-dialogue.js'

const base='/prototype/trade-radar/'

test('Mia checks the figures, challenges an unsupported promise and recognises a correction',()=>{
  const keys=new Set()
  for(const route of ['bottle','lids','stock'])for(const firm of [0,300,1200]){
    const re=flaskReaction({offer:{route,firm},excluded:[]})
    keys.add(re.key)
    const start=flaskConversation(re)
    if(route==='bottle') expect(start.mood).toBe('review')
    expect(flaskConversation(re,['promise']).mood).toBe('skeptical')
    expect(flaskConversation(re,['promise','correct']).mood).toBe('open')
    for(const first of Object.keys(start.options)){
      const next=flaskConversation(re,[first])
      for(const second of Object.keys(next.options)){
        const end=flaskConversation(re,[first,second])
        expect(end.done).toBe(true)
        expect(end.turns).toHaveLength(5)
        for(const turn of end.turns)for(const [en,zh] of turn.text){
          expect(en).toBeTruthy()
          expect(zh).toMatch(/[㐀-鿿]/)
        }
      }
    }
  }
  expect(keys.size).toBe(5)
  expect(flaskReaction({excluded:['au0']}).state).toBe('excluded')
})

test('switching from the first release to an annual order requires new terms evidence, but preserves entity checks',async({page})=>{
  await page.goto(base+'?lang=en&product=au&view=full')
  const panel=page.locator('#panel')
  await page.locator('#list [data-open=au2]').click()
  const tab=panel.locator('[data-dossier=qualification]')
  const terms=panel.locator('[data-gate-check=terms]')
  const entity=panel.locator('[data-gate-check=entity]')
  await tab.click()
  await entity.check()
  await terms.check()
  await expect(terms).toBeChecked()
  await page.locator('#flaskFirm').selectOption('1200')
  await expect(page.locator('#flaskOutcome .winner')).toContainText('US$0')
  await tab.click()
  await expect(terms).not.toBeChecked()
  await expect(entity).toBeChecked()
})

test('preview remains independent until applied, then leads to the matching practice and six-stop case',async({page})=>{
  await page.goto(base+'?lang=zh&product=au&view=easy')
  await page.locator('[data-step-do=trial]').click()
  await page.locator('[data-route=lids]').click()
  await expect(page.locator('.ans-who strong')).toHaveText('Harbourline Merch')
  await page.locator('[data-lt=apply]').click()
  await expect(page.locator('.ans-who strong')).toHaveText('Wattle Dispatch')
  await page.locator('#steps [data-step-do=talk]').click()
  await expect(page.locator('#flaskRehearsal .rh-line')).toContainText('舊蓋算誰的')
  await page.locator('[data-rh-reply=ask]').click()
  await page.locator('[data-rh-reply=date]').click()
  await expect(page.locator('.rh-door .door-answer')).toContainText('560')
  await page.locator('.rh-door .door-station').click()
  await expect(page.locator('[data-case=au-flask]')).toHaveAttribute('aria-pressed','true')
})
test('production units, excess lids and the committed balance are counted once',()=>{
  for(const [firm,costs] of [[0,[6000,2360,1800]],[300,[4200,560,0]],[1200,[0,0,0]]]){
    const lots=['bottle','lids','stock'].map(route=>bottleTrial(route,firm))
    expect(lots.map(l=>l.exposure)).toEqual(costs.map(cost=>cost*100))
    expect(lots.map(l=>l.heldUnits)).toEqual([700,0,0])
    expect(lots.map(l=>l.parts)).toEqual([0,700,0])
    expect(lots.map(l=>l.heldCost)).toEqual([420000,56000,0])
  }
  expect(bottleTrial('bad',300)).toBeNull()
  expect(bottleTrial('stock',900)).toBeNull()
  const terms={first:300,minimum:250,firm:850,costCents:600,partMinimum:1000,partCents:80}
  expect(assessLot(terms)).toMatchObject({exposure:12000,openUnits:0,openParts:150})
  for(const bad of [{first:0},{minimum:-1},{firm:1.2},{costCents:NaN},{first:1000001},{firm:'5'},{partCents:0}]){
    expect(assessLot({...terms,...bad})).toBeNull()
  }
})

for(const [width,lang] of [[320,'en'],[390,'zh'],[390,'en'],[1440,'zh'],[1440,'en']]){
  test('Australian trial, research handoff and return to the selected desk · '+width+' '+lang,async({page})=>{
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setViewportSize({width,height:width===320?700:width===390?844:900})
    const use=s=>page.locator(s).press('Enter')
    await page.goto(base+'?product=jp&lang='+lang+'&view=easy')
    await page.locator('[data-ez="300"]').click()
    const first=await page.locator('.ans-who strong').innerText()
    await use('[data-market="6"]')
    await use('#cardLaunch .lot-link')
    const result=page.locator('#lotTrial .lt-result')
    await expect(result).toContainText('US$4,200')
    await use('[data-route=lids]')
    await expect(result).toContainText('US$560')
    await expect(page.locator('.lt-next')).toContainText('Wattle Dispatch')
    await use('[data-firm="1200"]')
    await expect(result).toContainText('US$0')
    await expect(result).toContainText('700')
    await use('[data-firm="0"]')
    await expect(result).toContainText('US$2,360')
    await use('[data-lt=lang]')
    await expect(result).toContainText('US$2,360')
    await use('[data-lt=reset]')
    await expect(result).toContainText('US$4,200')
    await use('[data-route=stock]')
    await expect(result).toContainText('US$0')
    await use('.lt-research summary')
    const brief=page.locator('.lt-research textarea')
    expect((await brief.inputValue()).split('|')).toHaveLength(9)
    expect(await brief.inputValue()).not.toMatch(/Harbourline|Cove Imprint|Wattle Dispatch|US\$/)
    const [lab]=await Promise.all([page.waitForEvent('popup'),page.locator('[data-research-link]').click()])
    await expect(lab.locator('#rd-task')).toContainText(lang==='en'?'現貨蓋':'stock lids')
    await expect(lab.locator('#rd-raw')).toHaveValue('')
    await lab.close()
    expect(await page.locator('#lotTrial').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
    await page.keyboard.press('Escape')
    await expect(page.locator('.lot-link')).toBeFocused()
    await use('[data-market="4"]')
    await expect(page.locator('.ans-who strong')).toHaveText(first)
    await expect(page.locator('[data-ez="300"]')).toHaveAttribute('aria-pressed','true')
    await page.locator('#viewPick [data-view=full]').click()
    await page.locator('[data-market="6"]').click()
    await expect(page.locator('#list [data-open]').first()).toHaveAttribute('data-open','au2')
    const list=await page.locator('#list').innerText()
    await page.locator('#cardLaunch .lot-link').click()
    await use('[data-lt=close]')
    expect(await page.locator('#list').innerText()).toBe(list)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    expect(errors).toEqual([])
  })
}

test('local inputs fail closed, do not cross companies or enter the AU prompt',async({page})=>{
  await page.goto(base+'?lang=zh&view=easy')
  for(let i=0;i<6;i++){
    await page.locator('[data-market="'+i+'"]').click()
    await page.locator('[data-ez][aria-pressed=false]').first().click()
    const name=await page.locator('.ans-who strong').innerText()
    await page.locator('#cardLaunch .lot-link').click()
    await expect(page.locator('.lt-tag')).toContainText(name)
    const input=k=>page.locator('#lotTrial [name='+k+']')
    await expect(input('first')).toHaveValue('')
    for(const [key,value] of Object.entries({first:'100',firm:'150',minimum:'300',cost:'7.31'}))await input(key).fill(value)
    await expect(page.locator('.lt-result')).toContainText('US$1,096.50')
    await page.locator('[data-lt=switch]').click()
    expect(await page.locator('.lt-research textarea').inputValue()).not.toContain('7.31')
    await page.locator('[data-lt=switch]').click()
    await expect(input('cost')).toHaveValue('7.31')
    await input('firm').fill('-1')
    await expect(page.locator('.lt-result strong')).toHaveCount(0)
    await page.locator('[data-lt=reset]').click()
    await expect(input('cost')).toHaveValue('')
    await page.keyboard.press('Escape')
    expect(page.url()).not.toContain('7.31')
  }
})
