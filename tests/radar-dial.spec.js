import {expect,test} from '@playwright/test'
import { fullDesk } from './radar-full-desk.js'

test.use(fullDesk)

const home='/prototype/trade-radar/?guide=0&lang='
// Import the very file the page loaded (its version code changes with its content); any other address is a second, empty copy.
const dots=page=>page.evaluate(async()=>{const m=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/radar-dial.js')).name);return m.spots()})
const rested=page=>expect(page.locator('.dial')).toHaveAttribute('data-state','rest',{timeout:9000})

for(const [width,lang] of [[1440,'zh'],[390,'en']]) test(`The radar stands where the list stands, and moves when a term changes · ${width} ${lang}`,async({page})=>{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.setViewportSize({width,height:width===390?844:900})
  await page.goto(home+lang)
  await expect(page.locator('.dial')).toHaveAttribute('data-state','playing')
  await rested(page)
  const closest=async()=>{
    const all=await dots(page), order=[...all].sort((a,b)=>a.r-b.r).map(d=>d.id)
    expect(all).toHaveLength(await page.locator('#list .lead').count())
    // The company on the answer card, the first row and the closest dot are one and the same.
    expect(order[0]).toBe(await page.locator('#list [data-open]').first().getAttribute('data-open'))
    // Grades never cross: every A is inside every B, and so on.
    const grade=await page.locator('#list .lead').evaluateAll(l=>Object.fromEntries(l.map(r=>[r.querySelector('[data-open]').dataset.open,'ABC'.indexOf(r.querySelector('.score').lastChild.textContent)])))
    const ranks=order.map(id=>grade[id]<0?3:grade[id])
    expect(ranks).toEqual([...ranks].sort((a,b)=>a-b))
    return order[0]
  }
  expect(await closest()).toBe('ae0')
  await page.locator('#steps [data-step-do=try]').click()
  await expect(page.locator('#steps .ans-who strong')).toHaveText('Dune Meridian')
  await rested(page)
  expect(await closest()).toBe('ae1')
  // A dot opens its company.
  const spot=(await dots(page)).find(d=>d.id==='ae2')
  await page.locator('.dial canvas').click({position:{x:spot.x,y:spot.y}})
  await expect(page.locator(width===390?'#drawer':'#panel')).toContainText('Oriel Bay')
  if(width===390) await page.locator('#close').click()
  // It can be watched again, and stopped.
  await page.locator('.dial button').click()
  await expect(page.locator('.dial')).toHaveAttribute('data-state','playing')
  await page.locator('.dial button').click()
  await rested(page)
  // Without an answer nobody stands in gold.
  if(width===1440){
    await page.locator('#wallMoq').fill('5000')
    await expect(page.locator('#steps .ans-who strong')).not.toHaveText('Dune Meridian')
    await rested(page)
    await expect(page.locator('.dial canvas')).not.toHaveAttribute('aria-label',/最靠近的是/)
  }
  // Every product has its own radar, and it agrees with its own list before and after the change.
  for(const i of [1,2,3,4,5]){
    await page.locator(`[data-market="${i}"]`).click()
    await expect(page.locator('.dial')).toHaveAttribute('data-state','playing')
    await rested(page)
    const all=await dots(page)
    for(const a of all) for(const b of all) if(a.id<b.id) expect(Math.hypot(a.x-b.x,a.y-b.y),`${i} ${a.id} ${b.id}`).toBeGreaterThan(14)
    await closest()
    await page.locator('#steps [data-step-do=try]').click()
    await expect(page.locator('#steps .ans-why')).toContainText(lang==='zh'?'改成「':' to “')
    await rested(page)
    await closest()
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  expect(errors).toEqual([])
})

test('Reduced motion: the radar is simply there, with nothing to replay',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(home+'zh')
  await expect(page.locator('.dial')).toHaveAttribute('data-state','rest')
  await expect(page.locator('.dial button')).toBeHidden()
  await page.locator('#steps [data-step-do=try]').click()
  await expect(page.locator('.dial canvas')).toHaveAttribute('aria-label',/Dune Meridian/)
  await expect(page.locator('.dial')).toHaveAttribute('data-state','rest')
})

for(const width of [500,1440]) test(`The answer is readable from the first moment, while the radar plays beside it · ${width}`,async({page})=>{
  await page.setViewportSize({width,height:900})
  await page.goto(home+'zh')
  const seen=()=>page.locator('#steps dl').evaluate(d=>Number(getComputedStyle(d).opacity))
  await expect(page.locator('.dial')).toHaveAttribute('data-state','playing')
  expect(await seen()).toBe(1)
  await page.locator('#steps [data-step-do=try]').click()
  await expect(page.locator('#steps .ans-who strong')).toHaveText('Dune Meridian')
  expect(await seen()).toBe(1)
})

for(const [width,least] of [[1440,3],[500,2],[390,2]]) test(`The front-runners carry their full names, and no name covers another or the caption · ${width}`,async({page})=>{
  await page.setViewportSize({width,height:900})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(home+'zh')
  const look=()=>page.evaluate(async()=>{
    const m=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/radar-dial.js')).name), at=s=>{const e=document.querySelector(s);return {x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}}
    return {names:m.names(),caption:at('.dial p'),wide:document.querySelector('.dial canvas').clientWidth}
  })
  for(let i=0;i<6;i++){
    await page.locator(`[data-market="${i}"]`).click()
    await expect(page.locator('.dial')).toBeVisible()
    for(const change of [false,true]){
      if(change) await page.locator('#steps [data-step-do=try]').click()
      await page.waitForTimeout(150)
      const {names,caption,wide}=await look()
      expect(names[0].id).toBe(await page.locator('#list [data-open]').first().getAttribute('data-open'))
      if(!change) expect(names.length,`product ${i}`).toBeGreaterThanOrEqual(least)
      const all=[...names,caption]
      for(const [n,a] of all.entries()) for(const b of all.slice(n+1)) expect(a.x+a.w<=b.x+1||b.x+b.w<=a.x+1||a.y+a.h<=b.y+1||b.y+b.h<=a.y+1,`product ${i} ${change}: ${JSON.stringify([a,b])}`).toBe(true)
      for(const a of names){expect(a.x).toBeGreaterThanOrEqual(0);expect(a.x+a.w).toBeLessThanOrEqual(wide)}
    }
  }
})

test('The reason names what the company needs and what you now offer, from the data',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const [lang,first,second] of [['zh','這裡假設它要 53 公分，你現在只供 106 公分','這裡假設它首批最多收 250 卷、要 53 公分，你的起訂量是 300 卷、現在只供 106 公分'],['en','We assume it needs 53 cm; you supply only 106 cm','takes at most 250 rolls at first and needs 53 cm']]){
    await page.goto(home+lang)
    const why=page.locator('#steps .ans-why')
    await page.locator('#steps [data-step-do=try]').click()
    await expect(why).toContainText(first)
    await page.waitForTimeout(1600) // changes made within a second and a half count as one
    await page.locator('[data-wall-preset=standard]').click()
    await expect(why).toContainText('Dune Meridian')
    await page.locator('[data-wall-preset=contract]').click()
    await expect(why).toContainText(second)
    // Both story links are written the same way.
    for(const id of ['storyDoor','storyDoor2','storyCard','storyCard2']) expect(await page.locator('#'+id).getAttribute('href')).not.toMatch(/^https?:/)
  }
})
