import {expect,test} from '@playwright/test'
import {objects} from '../public/prototype/trade-radar/negotiation/table-model.js'
import {storyLinks,stories} from '../public/prototype/trade-radar/object-stories.js'
import {markets} from '../public/prototype/trade-radar/providers.js'

for(const width of [390,1440])for(const lang of ['zh','en']){
  test('Collection exits and object identity '+width+' '+lang,async({browser,baseURL})=>{
    test.setTimeout(180000)
    const p=await browser.newPage({baseURL,viewport:{width,height:width===390?844:900},hasTouch:width===390,reducedMotion:'reduce'})
    const go=async el=>width===390?el.tap():el.press('Enter')
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto('/prototype/trade-radar/?lang='+lang)
    const guide=p.locator('#objectGuide')
    const check=async obj=>{
      const links=storyLinks(obj,lang==='zh')
      await expect(guide).toBeVisible()
      await expect(guide.locator('a').nth(0)).toHaveAttribute('href',links.story)
      await expect(guide.locator('a').nth(1)).toHaveAttribute('href',new RegExp('lang='+lang+'&buyer='+obj.id+'$'))
      await expect(guide.locator('a').nth(2)).toHaveAttribute('href',links.music)
      await guide.scrollIntoViewIfNeeded()
      await guide.locator('img').evaluate(el=>el.decode())
      expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    }
    for(const view of ['easy','full']){
      await go(p.locator('#viewPick [data-view="'+view+'"]'))
      for(const obj of objects){
        const index=markets.findIndex(m=>m.id===obj.id)
        await go(p.locator('#markets [data-market="'+index+'"]'))
        await check(obj)
      }
    }
    const umbrella=objects.find(o=>o.id==='uk')
    await go(p.locator('#markets [data-market="'+markets.findIndex(m=>m.id==='uk')+'"]'))
    await check(umbrella)
    await p.evaluate(()=>sessionStorage.setItem('trade.objects.v1',JSON.stringify({v:1,id:'de',start:[0,1],now:[1,1],at:Date.now()})))
    await go(guide.locator('.og-story'))
    await expect(p.locator('.sig-shelf [aria-pressed=true]')).toHaveText(lang==='zh'?umbrella.zh:umbrella.en)
    await expect(p.locator('.sig-study')).toHaveAttribute('data-scene','2')
    await expect(p.locator('.sig-picture img')).toHaveAttribute('src',new RegExp(stories.uk[1][0][0]))
    await go(p.locator('.sig-tabs button').first())
    await go(p.locator('.sig-choice button').first())
    await expect(p.locator('.sig-outcome strong')).toContainText('54')
    await go(p.locator('.sig-tabs button').last())
    await go(p.locator('.sig-pairing a').last())
    await expect(guide.locator('.og-story')).toHaveAttribute('href',storyLinks(umbrella,lang==='zh').story)
    expect(errors).toEqual([])
    await p.close()
  })
}

test('Unrecognised object stays with default trial, not a saved quote',async({page})=>{
  await page.goto('/')
  await page.evaluate(()=>sessionStorage.setItem('trade.objects.v1',JSON.stringify({v:1,id:'jp',start:[0,1],now:[1,1],at:Date.now()})))
  await page.goto('/?lang=en&object=__proto__&lens=art#signature-story')
  await page.locator('.sig-choice button').first().click()
  await expect(page.locator('.sig-outcome')).toContainText('261.9 cm')
  await expect(page.locator('.sig-memory')).toHaveCount(0)
})
