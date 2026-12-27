import { test, expect } from '@playwright/test'

const cases=[
  ['ae','53','53 cm','Dubai'],
  ['de','finished',/成品簾|Finished only/,'Eigenmarke'],
  ['us','request',/需要時寄送|Parts on request/,'repair'],
  ['sg','500','500','Singapore'],
  ['uk','made',/整把新做|New build/,'UK'],
  ['au','lids',/只多做蓋|Bank spare lids/,'Australia']
]
for(const [width,lang] of [[390,'zh'],[1440,'zh'],[390,'en'],[1440,'en'],[320,'en']]){
  test(`Market notes • six desks • ${lang} ${width}`,async({page})=>{
    await page.setViewportSize({width,height:width===1440?900:844})
    const err=[]
    page.on('pageerror',e=>err.push(e.message))
    await page.goto('/prototype/trade-radar/?lang='+lang+'&view=easy')
    const dialog=page.locator('#marketField')
    for(const [i,[market,term,answer,query]] of cases.entries()){
      if(i)await page.locator('#markets [data-market="'+(market==='au'?6:market==='uk'?5:i)+'"]').click()
      await page.locator('[data-ez="'+term+'"]').click()
      const name=await page.locator('.ans-who strong').innerText()
      await page.locator('#marketLaunch').press('Enter')
      await expect(dialog).toBeVisible()
      await expect(dialog.locator('.bf-story strong')).toContainText(answer)
      await expect(dialog.locator('.bf-proof')).not.toHaveAttribute('open','')
      await expect(dialog.locator('[data-exclude]')).toHaveCount(0)
      const art=dialog.locator('.bf-cover img:not(.bf-wash)')
      await art.evaluate(img=>img.decode())
      expect(await art.evaluate(img=>img.naturalWidth)).toBe(800)
      await page.keyboard.press('Escape')
      await page.click('#viewPick [data-view=full]')
      await page.click('#marketLaunch')
      await expect(dialog.locator('.bf-proof')).toHaveAttribute('open','')
      for(const choice of [0,1,2]){
        await dialog.locator('[data-path="'+choice+'"]').click()
        const search=await dialog.locator('.bf-query span').innerText()
        await expect(dialog.locator('.bf-ai textarea')).toHaveValue(new RegExp(search))
        await expect(dialog.locator('.bf-story strong')).toContainText(answer)
        await expect(dialog.locator('.bf-proof ol li').first()).toBeVisible()
        expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth)).toBe(true)
      }
      await dialog.locator('[data-path="'+({ae:1,de:2,us:1,sg:0,uk:0,au:1}[market])+'"]').click()
      await expect(dialog.locator('.bf-query span')).toContainText(query)
      await dialog.locator('[data-research]').click()
      await expect(page.locator('#rd-task')).toContainText(answer)
      await expect(page.locator('#rd-raw')).toHaveValue('')
      await page.click('#rd-close')
      await expect(page.locator('.ans-who strong')).toHaveText(name)
      await page.click('#viewPick [data-view=easy]')
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    }
    expect(err).toEqual([])
  })
}
