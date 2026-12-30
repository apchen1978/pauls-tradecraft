import {test,expect} from '@playwright/test'
import {note} from '../public/prototype/trade-radar/evidence-notes.js'

const ids=['ae','uk','de','jp','au','sg','us','tools-us']
test('Each case has six distinct questions and a bilingual way to change the decision',()=>{
  for(const zh of [true,false]){
    const questions=new Set(),answers=new Set()
    for(const id of ids)for(let stage=1;stage<=6;stage++){
      const {question,answer}=note(id,stage,zh)
      expect(question).toMatch(/[?？]$/)
      expect(answer.length).toBeGreaterThan(16)
      questions.add(question)
      answers.add(answer)
    }
    expect(questions.size).toBe(48)
    expect(answers.size).toBe(48)
  }
  expect(note('custom',1,true)).toBeNull()
  expect(note('jp',7,false)).toBeNull()
})
for(const lang of ['zh','en'])test('Case guide follows the active route without writing terms · '+lang,async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/prototype/trade-radar/?product=uk&case=desk&lang='+lang)
  const guide=page.locator('.dx-room .dg-note')
  await expect(guide).toHaveAttribute('data-case','uk1')
  await guide.locator('summary').press('Enter')
  await expect(guide).toContainText(note('uk',1,lang==='zh').answer)
  await guide.locator('.dg-check').click()
  await expect(page.locator('.dx-main details')).toHaveJSProperty('open',true)
  await page.locator('[data-pin]').click()
  await page.locator('.dx-next').click()
  await expect(guide).toHaveAttribute('data-case','uk2')
  await guide.locator('summary').press('Enter')
  await guide.locator('.dg-check').click()
  const alt=page.locator('.dx-mills [aria-pressed=false]')
  await expect(alt).toBeFocused()
  await expect(guide.locator('summary')).toContainText('54')
  await alt.press('Enter')
  await expect(guide.locator('summary')).toContainText('47')
  await expect(guide.locator('.dg-lines')).toContainText('54')
  await page.locator('[data-lang]').click()
  await expect(guide).toContainText(note('uk',2,lang!=='zh').answer)
  await page.locator('[data-reset]').click()
  await expect(guide).toHaveAttribute('data-case','uk1')
  await expect(guide.locator('summary')).toContainText('54')
  await expect(guide.locator('.dg-lines')).not.toContainText('47')
})
test('No transaction means no case summary or shortcut',async({page})=>{
  for(const file of ['orders','mia']){
    await page.goto('/prototype/before-sailing/'+file+'.html?lang=en')
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('.dg-note,.dg-hint:visible')).toHaveCount(0)
  }
})
for(const lang of ['zh','en'])test('Guidebook uses current market and opens a read-only example · '+lang,async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.goto('/prototype/trade-radar/?lang='+lang)
  for(const [index,id] of ['ae','de','us','sg','jp','uk','au','tools-us'].entries()){
    await page.locator('#markets [data-market="'+index+'"]').click()
    await page.locator('#guideOpen').press('Enter')
    const guide=page.locator('#guide')
    await expect(guide.locator('.gb-case h3')).toHaveText(note(id,1,lang==='zh').question)
    await guide.locator('.gb-proof summary').click()
    await expect(guide.locator('.gb-proof p')).toHaveText(note(id,1,lang==='zh').answer)
    const snapshot=()=>page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))
    const before=await snapshot()
    await guide.locator('[data-guide=example]').click()
    await expect(page.locator('.dj-preview[open]')).toBeVisible()
    expect(await snapshot()).toBe(before)
    await page.keyboard.press('Escape')
    await expect(page.locator('#markets [aria-pressed=true]')).toHaveAttribute('data-market',String(index))
  }
})
