import {expect,test} from '@playwright/test'

const home='/prototype/trade-radar/?guide=0&lang='
const dots=page=>page.evaluate(async()=>{const m=await import(document.querySelector('script[src^="app.js"]').src.replace(/app\.js.*/,'radar-dial.js?v=1'));return m.spots()})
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
  await expect(page.locator('#steps')).not.toHaveClass(/dial-wait/)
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
