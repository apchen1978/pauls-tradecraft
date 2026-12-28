import {test,expect} from '@playwright/test'

const cases = [
  ['jp-pet-bowl','1.60','矽膠','silicone'],
  ['de-curtain','6.50','縮率','shrinkage'],
  ['ae-wallpaper','8.90','染批','dye lot'],
  ['us-carryon','28.50','備輪','spare wheels'],
  ['uk-umbrella','6.20','傘面','canopy'],
  ['au-flask','11.00','密封圈','seals'],
  ['us-tools','22.00','扭力','torque']
]
const path='/prototype/trade-station/?case='
for(const [id,price,cn,en] of cases) for(const lang of ['zh','en']){
  test(`${id} · close a lot and choose only the next checks · ${lang}`,async({page})=>{
    const zh=lang==='zh', width=zh?390:1440
    await page.setViewportSize({width,height:zh?844:900})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const at=s=>page.locator(s)
    const click=s=>at(s).first().click()
    const step=name=>click('nav [data-stop='+name+']')
    const fill=(key,value)=>page.fill('[data-ledger="'+key+'"]',value)
    const repeats='input[data-close^="repeat-"]'
    await page.goto(path+id+'&lang='+lang)
    await at('[data-lesson-demo]').press('Enter')
    await expect(at('#order-lessons')).toContainText(zh?cn:en)
    await expect(at('[data-lesson]')).toHaveCount(2)
    await expect(at('[data-lesson]:checked')).toHaveCount(0)
    await at('[data-lesson]').first().check()
    await step('ship')
    await expect(at(repeats)).toHaveCount(0)
    await at('[data-lesson]').first().check()
    await click('[data-adopt-lessons]')
    await click('[data-lesson-open]')
    await expect(at(repeats)).toBeFocused()
    await expect(at(repeats)).not.toBeChecked()
    await click('[data-undo-lessons]')
    await expect(at(repeats)).toHaveCount(0)
    await step('find')
    for(const k of ['buyer','category','imports','asia','source']){
      const answer=at('[data-ans='+k+'][data-v=YES]')
      if(await answer.count()) await answer.click()
    }
    await step('contact')
    await click('[data-pick=contact]')
    await step('sample')
    await click('[data-pick=sample]')
    await step('deal')
    await expect(at('[data-in=price]')).toHaveValue(String(Number(price)))
    const complete=async()=>{for(const box of await at('input[data-close]').all())await box.check()}
    await complete()
    await step('make')
    await complete()
    await step('ship')
    await complete()
    await click('#order-close > details > summary')
    await click('[data-balance-payment]')
    await expect(at('[data-outstanding]')).toHaveText('US$0.00')
    await expect(at('[data-post]')).toBeDisabled()
    await fill('dueOn','2026-03-10')
    await click('.settle-adjust summary')
    await fill('returned','1')
    await expect(at('[data-outstanding]')).toHaveText('US$'+price)
    await fill('refund',price)
    await fill('refundedOn','2026-08-01')
    await page.selectOption('[data-ledger=complaint]','open')
    await page.check('[data-proof-match]')
    await expect(at('[data-post]')).toBeDisabled()
    await page.selectOption('[data-ledger=complaint]','resolved')
    await page.check('[data-proof-match]')
    await expect(at('[data-post]')).toBeDisabled()
    await step('make')
    await page.check('[data-approved]')
    await expect(at('[data-post]')).toBeEnabled()
    await click('[data-post]')
    await click('[data-review-action=next]')
    await expect(at('[data-source]')).toContainText(zh?'結案 #1':'Closed order #1')
    await expect(at('[data-lesson]')).toHaveCount(4)
    await expect(at('[data-lesson]:checked')).toHaveCount(0)
    await expect(at('.settle-receipt')).toHaveCount(0)
    await expect(at('[data-ledger=signed]')).toHaveValue('')
    await expect(at('[data-ledger=dueOn]')).toHaveValue('')
    await page.check('[data-lesson=payment]')
    await page.check('[data-lesson=returns]')
    await click('[data-adopt-lessons]')
    await click('#lang')
    await expect(at('[data-lesson]:checked')).toHaveCount(2)
    await click('[data-lesson-open]')
    await expect(at(repeats)).toHaveCount(2)
    await expect(at('input[data-close]:checked')).toHaveCount(0)
    await at(repeats).first().check()
    await step('make')
    await expect(at('[data-approved]')).not.toBeChecked()
    await step('find')
    await click('[data-co="1"]')
    await expect(at('[data-lesson]')).toHaveCount(0)
    await step('ship')
    await expect(at(repeats)).toHaveCount(0)
    await step('find')
    await click('[data-co="0"]')
    await click('[data-lesson-open]')
    await expect(at(repeats+':checked')).toHaveCount(0)
    await click('[data-undo-lessons]')
    await expect(at(repeats)).toHaveCount(0)
    await expect(at('input[data-close]').first()).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(errors).toEqual([])
  })
}
