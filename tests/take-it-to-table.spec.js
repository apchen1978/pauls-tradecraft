import {test,expect} from '@playwright/test'
import {objects,initial,decision,validPick} from '../public/prototype/trade-radar/negotiation/table-model.js'

test('Deal memory accepts only bounded choices and recomputes without buyer approvals',()=>{
  for(const {id} of objects){
    for(const k of [null,[true,1],[-1,0],[0.2,0],[0,'0'],[0,1,'approval'],[0,1000]])expect(validPick(id,k)).toBe(false)
    const en=(_,s)=>s, zh=z=>z
    const trial=decision(id,initial[id],en)
    const asks=new Set()
    trial.fields[0][1].forEach((_,i)=>trial.fields[1][1].forEach((_,j)=>{
      const d=decision(id,[i,j],en)
      expect(d.ask).toEqual(decision(id,[i,j],zh).ask)
      expect(d.reply).toMatch(/\?$/)
      expect(d.line).not.toContain('undefined')
      asks.add(d.ask.en)
    }))
    expect(asks.size).toBeGreaterThan(1)
  }
})

for(const lang of ['zh','en'])test('Rehearsal and return · '+lang,async({browser,baseURL})=>{
  const ctx=await browser.newContext({baseURL,viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  const p=await ctx.newPage()
  await p.goto('/?lang='+lang)
  await p.locator('.sig-choice button').nth(1).tap()
  await p.locator('.sig-go a').tap()
  const modal=p.locator('.object-room')
  await expect(modal.locator('.ot-pair strong')).toHaveText(['261.9 cm','270.63 cm'])
  expect(p.url()).not.toMatch(/279|270\.63/)
  await modal.locator('[data-ot-k="1-2"]').tap()
  await expect(modal.locator('.ot-pair strong')).toHaveText(['270.63 cm','265.05 cm'])
  await modal.locator('[data-ot-reset]').tap()
  await expect(modal.locator('.ot-pair strong').last()).toHaveText('261.9 cm')
  await modal.locator('[data-ot-k="0-1"]').tap()
  const back=modal.locator('footer a:not([href*="lens="])')
  await expect(back).toHaveAttribute('href','/?lang='+lang+'&object=de#signature-story')
  await expect(modal.locator('footer a[href*="lens=art"]')).toHaveAttribute('href','/?lang='+lang+'&object=de&lens=art#signature-story')
  await back.tap()
  await expect(p.locator('.sig-outcome strong')).toHaveText('270.63 cm')
  await ctx.close()
})

test('Missing, stale, wrong case or malformed trials never open a default order',async({page})=>{
  await page.goto('/')
  const x={id:'de',v:1,at:Date.now(),now:[1,1],start:[0,1]}
  for(const data of [null,{...x,v:9},{...x,id:'jp'},{...x,at:Date.now()-1900000},{...x,now:[0,80]}]){
    await page.evaluate(d=>sessionStorage.setItem('trade.objects.v1',JSON.stringify(d)),data)
    await page.goto('/prototype/trade-radar/?lang=en&case=desk&product=de&table=1')
    await expect(page.locator('.object-room')).toContainText('No current trial received')
    await expect(page.locator('[data-ot-go]')).toHaveCount(0)
  }
})
