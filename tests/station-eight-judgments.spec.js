import {test,expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {judgmentCase,verdict} from '../public/prototype/trade-station/judgment/cases.js'
import {samples} from '../public/prototype/trade-station/lot.js'

const ids=samples.map(([id])=>id)
const root='/prototype/trade-station/'
function reference(zh){
 const expected={
   'jp-pet-bowl':['US$140','−US$40','US$50'],
   'de-curtain':['245 cm','240 cm','244.8 cm'],
   'ae-wallpaper':[500,480,500].map(v=>v+(zh?' 卷':' rolls')),
   'us-carryon':['US$590','−US$10','US$90'],
   'sg-backpack':['US$270','−US$36','US$680'],
   'uk-umbrella':zh?['剩 3 天','晚 4 天','剩 2 天']:['3 days left','4 days late','2 days left'],
   'au-flask':['US$0','US$560','US$0'],
   'us-tools':['US$1,920','−US$80','US$1,420']
 }
 const review=zh?'送人工覆核':'Human review',hold=zh?'暫緩，先重談':'Hold and renegotiate',check=zh?'待補證據':'Evidence needed'
 return {expected,review,hold,check}
}
test('Each exercise uses its own original lot, units, evidence and decision',()=>{
  expect(ids).toHaveLength(8)
  for(const zh of [true,false]){
    const questions=new Set()
    const {expected}=reference(zh)
    for(const id of ids){
      const c=JSON.parse(readFileSync('public/prototype/trade-station/cases/'+id+(zh?'':'.en')+'.json','utf8'))
      const before=structuredClone(c)
      const x=judgmentCase(c,zh)
      expect(c).toEqual(before)
      questions.add(x.question)
      expect(x.rows.map(r=>r.value)).toEqual(expected[id])
      expect(x.rows.map(r=>verdict(r,false))).toEqual(['review','hold','review'])
      expect(x.rows.map(r=>verdict(r,true))).toEqual(['check','hold','review'])
      expect(new Set(x.challenge).size).toBe(2)
      if(!zh)expect(JSON.stringify(x)).not.toMatch(/[\u3400-\u9fff]/)
    }
    expect(questions.size).toBe(8)
  }
})

for(const [i,id] of ids.entries())for(const lang of ['zh','en']){
 test(`Judgment · ${id} ${lang}`,async({page:p,context})=>{
 const zh=lang==='zh'
 const width=i%2===(zh?0:1)?390:1440
 await p.setViewportSize({width,height:width===390?844:900})
 const {expected,review,hold,check}=reference(zh)
 await context.grantPermissions(['clipboard-read','clipboard-write'])
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const at=s=>p.locator(s)
 await p.goto(root+'?case='+id+'&lang='+lang)
 const dialog=at('dialog.challenge')
 const assertFits=async()=>expect(await dialog.evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0)
 const get=s=>dialog.locator(s)
 const b=at('.challenge-start')
 const pickRule=i=>get('[data-rule="'+i+'"]').click()
 const result=async i=>{
   await get('[data-scenario="'+i+'"]').click()
   await expect(get('.challenge-values b')).toHaveText(expected[id][i])
   await expect(get('[data-state]')).toHaveAttribute('data-state',i===1?'hold':'review')
 }
 const storage=()=>p.evaluate(()=>JSON.stringify([localStorage,sessionStorage,location.href]))
 const prev=await storage()
 const pos=await at('nav [aria-current=step]').getAttribute('data-stop')
 await b.click()
 await expect(dialog).toBeVisible()
 await get('img').evaluate(im=>im.decode())
 await expect(get('.challenge-fact b')).toHaveText(expected[id][0])
 await assertFits()
 await get('[data-first="0"]').click()
 await result(1)
 await assertFits()
 await result(2);await result(0)
 await pickRule(0)
 await expect(get('[data-download]')).toBeDisabled()
 await get('[data-apply]').click()
 await expect(get('.challenge-table strong')).toHaveText([review,hold,review])
 await get('[data-undo]').click()
 await expect(get('[data-download]')).toBeDisabled()
 await expect(get('.challenge-table')).toHaveCount(0)
 await pickRule(1);await get('[data-apply]').click()
 await expect(get('.challenge-table strong')).toHaveText([check,hold,review])
 await expect(get('.challenge-table b')).toHaveText(expected[id])
 await expect(get('[data-state]')).toHaveAttribute('data-state','check')
 await get('.challenge-table').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await assertFits()
 await get('details summary').click()
 await get('#challenge-note').fill('Test '+id)
 await get('#challenge-reply').fill('Objection <b>abc</b>')
 await get('#challenge-response').selectOption({index:1})
 await get('[data-copy]').click()
 const prompt=await p.evaluate(()=>navigator.clipboard.readText())
 expect(prompt).not.toContain('Test '+id)
 expect(prompt).not.toContain('Objection <b>abc</b>')
 expect(prompt).toContain(await get('.challenge-top small').innerText())
 const [download]=await Promise.all([p.waitForEvent('download'),get('[data-download]').click()])
 expect(download.suggestedFilename()).toBe(id+'-judgment-'+lang+'.txt')
 const text=Buffer.concat(await (await download.createReadStream()).toArray()).toString('utf8')
 expect(text).toContain('Test '+id)
 for(const [i,v] of expected[id].entries())expect(text).toContain(v+' | '+[check,hold,review][i])
 expect(text).toContain('Test '+id)
 expect(text).toContain('Objection <b>abc</b>')
 expect(text).toContain(zh?'記下，先補證據':'Keep for verification')
 await get('[data-undo]').click()
 await expect(get('[data-download]')).toBeDisabled()
 await get('[data-exit]').click()
 await expect(dialog).toHaveCount(0)
 await b.click()
 await get('[data-first="1"]').click()
 await expect(get('[data-rule][aria-pressed=true]')).toHaveCount(0)
 await p.keyboard.press('Escape')
 await expect(dialog).toHaveCount(0)
 expect(await storage()).toEqual(prev)
 await expect(at('nav [aria-current=step]')).toHaveAttribute('data-stop',pos)
 await expect(b).toBeFocused()
 expect(errors).toEqual([])
 })
}

test('The comparison never reads edited prices, alters approvals or opens for imported files',async({page})=>{
  await page.goto(root+'?case=sg-backpack&lang=en&stop=make&offer=5&rev=1')
  const at=s=>page.locator(s)
  await expect(at('.sg-balance')).toContainText('36.00')
  await page.click('.challenge-start')
  await expect(at('.challenge-fact b')).toHaveText('US$270')
  await page.keyboard.press('Escape')
  await page.click('nav [data-stop=deal]')
  await page.fill('[data-in=price]','23.45')
  await page.press('[data-in=price]','Tab')
  await page.click('.challenge-start')
  await page.click('[data-first="1"]')
  await expect(at('.challenge-values b')).toHaveText('−US$36')
  await page.click('[data-exit]')
  await expect(at('[data-in=price]')).toHaveValue('23.45')
  await page.click('nav [data-stop=make]')
  await expect(at('[data-approved]')).not.toBeChecked()
  await page.setInputFiles('#file','public/prototype/trade-station/cases/sg-backpack.json')
  await expect(at('.challenge-start')).toHaveCount(0)
})
