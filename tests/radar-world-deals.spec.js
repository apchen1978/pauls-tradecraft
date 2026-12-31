import { test, expect } from '@playwright/test'
import {markets,deskCopy} from '../public/prototype/trade-radar/deal-book.js'
import {opening,change,snapshot} from '../public/prototype/trade-radar/deal-model.js'

const en=(_,s)=>s
const metric=(id,edits={})=>snapshot(id,{...opening(id),...edits},en).metric
test('Deal room · seven different trade-offs, including a reversal and a cost lock',()=>{
  expect(metric('de')).toBe('261.9 cm')
  expect(metric('de',{maker:1})).toBe('270.63 cm')
  expect(metric('de',{maker:1,a:0})).toBe('276.21 cm')
  expect(metric('us')).toBe('US$140')
  expect(metric('us',{maker:1})).toBe('US$40')
  expect(metric('us',{a:0})).toBe('US$14')
  expect(metric('us',{maker:1,a:0})).toBe('US$22')
  expect(metric('sg')).toBe('400')
  expect(snapshot('sg',{...opening('sg'),maker:0},en).stop).toMatch(/Pocket/)
  expect(metric('jp')).toBe('450')
  expect(metric('jp',{a:1})).toBe('300')
  expect(metric('jp',{a:2,maker:1})).toBe('350')
  expect(metric('uk')).toBe('Day 54')
  expect(metric('uk',{maker:1})).toBe('Day 47')
  expect(metric('uk',{maker:1,event:1})).toBe('Day 51')
  expect(metric('au')).toBe('US$725')
  expect(metric('au',{b:2})).toBe('US$165')
  expect(metric('au',{b:2,event:1})).toBe('US$725')
  expect(metric('tools-us')).toBe('14.63%')
  expect(metric('tools-us',{maker:1})).toBe('17.21%')
  expect(metric('tools-us',{maker:1,event:1})).toBe('14.63%')
})
test('Deal room · all bounded combinations agree across languages and reopen affected checks',()=>{
  for(const id of markets){
    const c=deskCopy(id,en),all={...opening(id),proof:[0,1,2]}
    expect(change(id,all,'contact',1).proof).toEqual(all.proof)
    expect(change(id,all,'maker',1-all.maker).proof).toEqual([])
    expect(change(id,all,'event',1).proof).toEqual([])
    for(const maker of [0,1])for(const event of [0,1])
    for(let a=0;a<c.groups[0].length-1;a++)for(let b=0;b<c.groups[1].length-1;b++){
      const options={maker,event,a,b}
      const r=snapshot(id,options,en),cn=snapshot(id,options,z=>z)
      expect(r.bars).toEqual(cn.bars)
      expect(!!r.stop).toEqual(!!cn.stop)
      expect(JSON.stringify(r)).not.toMatch(/NaN|undefined|[\u3400-\u9fff]/)
      expect(r.bars.every(Number.isFinite)).toBe(true)
    }
  }
})
test.use({hasTouch:true,reducedMotion:'reduce'})
const root='/prototype/trade-radar/'
for(const width of [390,1440])for(const lang of ['zh','en']){
  test('Deal room · buyer to handover and back '+width+' '+lang,async({page})=>{
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{
      window.violations=[]
      document.addEventListener('securitypolicyviolation',e=>window.violations.push(e.violatedDirective))
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{window.simulatedCopy=v}}})
    })
    await page.setViewportSize({width,height:width===390?844:900})
    await page.goto(root+'?lang='+lang)
    const click=async selector=>{
      const l=page.locator(selector)
      await (width===390?l.tap():l.press('Enter'))
    }
    for(const [i,id] of markets.entries()){
      await click('#markets [data-market="'+(i+1)+'"]')
      await click('#viewPick [data-view='+(i%2?'full':'easy')+']')
      const saved=()=>page.evaluate(()=>localStorage.getItem('trade-radar.demo.v1'))
      const original=await saved()
      const trigger=page.locator('#deal-open')
      await click('#deal-open')
      const sheet=page.locator('dialog.dg[open]')
      await expect(sheet).toContainText(deskCopy(id,en).firm)
      await click('[data-pick=contact][data-value="1"]')
      await click('.dx-next')
      await click('[data-pin]')
      const alt=1-opening(id).maker
      await click('[data-pick=maker][data-value="'+alt+'"]')
      await expect(sheet.locator('.dg-compare b').first()).toHaveText(snapshot(id,opening(id),lang==='zh'?z=>z:en).metric)
      await click('.dx-next')
      await expect(sheet.locator('.dx-total strong')).toHaveText(snapshot(id,{...opening(id),maker:alt},lang==='zh'?z=>z:en).metric)
      await click('[data-lang]')
      await expect(sheet.locator('[data-dx-step="2"]')).toHaveAttribute('aria-current','step')
      await click('[data-lang]')
      await click('.dx-next')
      for(const key of [0,1,2])await sheet.locator('input[value="'+key+'"]').check()
      await click('[data-pick=event][data-value="1"]')
      await expect(sheet.locator('input:checked')).toHaveCount(0)
      await expect(sheet.locator('.dx-verdict')).toHaveText(lang==='zh'?'異常待處理':'Exception open')
      await click('.dx-next')
      const memo=await sheet.locator('textarea').inputValue()
      expect(memo).toContain(deskCopy(id,en).firm)
      expect(memo).toContain(deskCopy(id,lang==='zh'?z=>z:en).risk)
      expect(memo).toContain(lang==='zh'?'方案比較':'Compare')
      expect(memo).toMatch(/\n\n(?:方案比較|Compare)[^\n]+\nA  [^\n]+\nB  [^\n]+$/)
      expect(memo).not.toContain('\\n')
      expect(memo).not.toMatch(/undefined|NaN/)
      if(lang==='en')expect(memo).not.toMatch(/[\u3400-\u9fff]/)
      await click('.dx-memo [data-copy]')
      expect(await page.evaluate(()=>window.simulatedCopy)).toEqual(memo)
      await page.keyboard.press('Escape')
      await click('.dg [data-reset]')
      await expect(sheet.locator('.dg-compare')).toHaveCount(0)
      await expect(sheet.locator('[data-dx-step="0"]')).toHaveAttribute('aria-current','step')
      expect(await sheet.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true)
      await page.keyboard.press('Escape')
      await expect(trigger).toBeFocused()
      expect(await saved()).toEqual(original)
    }
    expect(errors).toEqual([])
    expect(await page.evaluate(()=>window.violations)).toEqual([])
  })
}
test('Deal room · direct links are scoped to the named product and do not displace an active task',async({page})=>{
  for(const id of markets){
    await page.goto(root+'?lang=en&case=desk&product='+id)
    await expect(page.locator('.dg[open]')).toContainText(deskCopy(id,en).firm)
  }
  for(const params of ['&product=other','&product=jp&task=P','&product=uk&story=qing']){
    await page.goto(root+'?case=desk'+params)
    await expect(page.locator('.dg[open]')).toHaveCount(0)
  }
})

for(const [lang,width] of [['zh',390],['en',1440]]){
  test('Homepage · compare two UK approval sequences and carry both into the handover '+lang,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:900})
    await page.goto('/?lang='+lang)
    const feature=page.locator('#trade-radar')
    await expect(feature).toContainText(lang==='zh'?'八場交易':'all eight deals')
    await expect(feature).toContainText(lang==='zh'?'示範資料':'Sample data')
    await expect(feature).toContainText('The Guided Deal')
    await expect(feature).toContainText('The Deal Story')
    const act=sel=>width===390?page.locator(sel).tap():page.locator(sel).press('Enter')
    await act('.deal-entry')
    const sheet=page.locator('.dg-uk[open]')
    await expect(sheet).toContainText('Eleanor Shaw')
    await act('[data-pin]')
    await act('.dx-next')
    await act('[data-pick=maker][data-value="1"]')
    await expect(sheet.locator('.dg-compare b')).toHaveText(lang==='zh'?['第 54 天','第 47 天']:['Day 54','Day 47'])
    await act('[data-dx-step="3"]')
    await act('.dx-next')
    await expect(sheet.locator('textarea')).toHaveValue(/\nA  [^\n]*54[^\n]*\nB  [^\n]*47/)
  })
}
