import {test,expect} from '@playwright/test'

const radar='/prototype/trade-radar/'
for(const [lang,width] of [['zh',390],['en',1440]]){
  test('First visit to export card · '+lang,async({page})=>{
    await page.setViewportSize({width,height:850})
    await page.goto(radar+'?lang='+lang)
    await page.locator('.ez-hint a').click()
    await expect(page.locator('#spinner')).toBeVisible()
    const click=s=>page.locator(s).click()
    for(const s of ['[data-choice=read]','[data-probe=old]','[data-fit=measure]','[data-act=radar]','[data-spare=none]','[data-act=talk]','[data-reply=promise]','[data-reply=correct]','[data-act=finish]'])await click(s)
    await page.reload()
    await expect(page.locator('.notebook')).toContainText('Mesa Roam')
    await expect(page.locator('.desk-link')).toHaveAttribute('href',/spares=none/)
    await click('.take-opportunity')
    const text=await page.locator('#opportunity textarea').inputValue()
    expect(text).toContain('Mesa Roam')
    expect(text).toContain('Ray · Aster Reach')
    expect(text).not.toContain('Juniper Route')
    const file=page.waitForEvent('download')
    await click('[data-oc=png]')
    expect((await file).suggestedFilename()).toBe('TradeRadar-us-'+lang+'.png')
    await page.keyboard.press('Escape')
    await click('#home')
    await expect(page.locator('#progressShelf')).toContainText('1 / 3')
    page.once('dialog',d=>d.accept())
    await click('[data-clear]')
    await expect(page.locator('#progressShelf')).toContainText('0 / 3')
    await page.reload()
    await expect(page.locator('#progressShelf')).toContainText('0 / 3')
  })
  test('Current terms only, no stale card · '+lang,async({page})=>{
    await page.setViewportSize({width,height:844})
    await page.goto(radar+'?lang='+lang+'&view=easy')
    for(const i of [0,1,2,3,4,5]){
      await page.locator('[data-market="'+i+'"]').click()
      await page.locator('[data-ez][aria-pressed=false]').first().click()
      const first=await page.locator('#steps .ans-who strong').innerText()
      await page.locator('#cardLaunch button').click()
      const text=await page.locator('#opportunity textarea').inputValue()
      expect(text).toContain(first)
      expect(text).toContain(lang==='zh'?'成效未驗證':'Outcomes unverified')
      await page.locator('[data-oc=close]').click()
    }
    await page.goto(radar+'?lang='+lang+'&view=full&product=us')
    await page.locator('#terms:not([open]) summary').first().evaluateAll(items=>items[0]?.click())
    await page.locator('#luggageSpares').selectOption('none')
    await expect(page.locator('#cardLaunch')).toContainText('Mesa Roam')
  })
}
test('First client code on a carried case and protected second client',async({page})=>{
  await page.goto(radar+'find/?lang=zh')
  await page.locator('[data-product="茶葉"]').click()
  await page.fill('#special','禮品用小包裝')
  await page.getByText('放進小卡',{exact:false}).last().click()
  await page.fill('#client','客戶甲')
  await page.locator('#client').blur()
  await expect(page.locator('#identity-review')).toHaveCount(0)
  await page.click('[data-six=pay] [data-set="1"]')
  await page.click('#takeDeal')
  const text=await page.locator('#opportunity textarea').inputValue()
  expect(text).toContain('客戶甲')
  expect(text).toContain('茶葉')
  expect(text).toContain('先不要出貨')
  expect(text).not.toContain('禮品用小包裝')
  await page.keyboard.press('Escape')
  await page.fill('#client','客戶乙')
  await expect(page.locator('#identity-review')).toBeVisible()
  await page.click('#undo-edit')
  await expect(page.locator('#client')).toHaveValue('客戶甲')
})

for(const lang of ['zh','en']){
  test('All 17 choices keep the opening question on the export card · '+lang,async({page})=>{
    await page.setViewportSize({width:390,height:844})
    await page.goto(radar+'?lang='+lang+'&view=easy')
    let count=0
    for(let i=0;i<6;i++){
      await page.locator('[data-market="'+i+'"]').click()
      for(const choice of await page.locator('[data-ez]').all()){
        await choice.click()
        const ask=await page.locator('.ans-ask dd').innerText()
        const leader=await page.locator('.ans-who strong').innerText()
        await page.locator('#steps .quick-card').click()
        const lines=(await page.locator('#opportunity textarea').inputValue()).split('\n')
        expect(lines).toContain((lang==='zh'?'第一句問':'Ask first')+' · '+ask)
        expect(lines.join(' ')).toContain(leader)
        expect(lines.join(' ')).toContain(lang==='zh'?'何時暫緩':'When to pause')
        expect(lines.join(' ')).toContain(lang==='zh'?'確認後追問':'Then ask')
        if(i===5)expect(lines.join(' ')).toContain(lang==='zh'?'排名不變':'not the ranking')
        else expect(lines.join(' ')).toContain(lang==='zh'?'家符合':'tested fit')
        await page.keyboard.press('Escape')
        count++
      }
    }
    expect(count).toBe(17)
  })
  test('Story hands off to company evidence instead of a repeat choice · '+lang,async({page})=>{
    for(const [width,query] of [[390,'us&story=zhe&spares=none'],[1440,'de&story=xiu&supply=finished&pieces=80&wash=1'],[390,'uk&story=qing&supply=made']]){
      await page.setViewportSize({width,height:844})
      await page.goto(radar+'?view=full&lang='+lang+'&product='+query)
      const first=await page.locator('.ans-who strong').innerText()
      const evidence=page.locator('[data-step-do=evidence]')
      await expect(evidence).toContainText(first)
      await evidence.press('Enter')
      await expect(page.locator('#company:visible')).toHaveText(first)
      await expect(page.locator('#tab-evidence:visible')).toHaveAttribute('aria-selected','true')
      await expect(page.locator('#pane-evidence:visible')).toHaveCount(1)
      await expect(evidence).toHaveCount(0)
    }
  })
}
