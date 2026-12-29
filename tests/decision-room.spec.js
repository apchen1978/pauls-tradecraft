import {test, expect} from '@playwright/test'

const cases = [
  ['MG-01','five-points','[data-pick]'],
  ['TL-01','tools-us-deal','[data-choice]'],
  ['LG-01','carry-on-service','[data-choice]'],
  ['WP-01','wallpaper-seven-days','[data-value=stop]']
]
const room = '/prototype/decision-room/'
const radar = '/prototype/trade-radar/'
const fit = async page => expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0)

for(const width of [390,1440]) {
  test.describe('Decision Room at '+width,()=>{
    const mobile=width===390
    test.use({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile})
    for(const lang of ['zh','en']){
      const query='?lang='+lang
      const activate=locator=>mobile?locator.tap():locator.press('Enter')
      for(const [base,door] of [['/','#home-play a'],[radar,'#playStories']]){
        test(lang+' · two actions from '+base+' reach each case',async({page})=>{
          const errors=[]
          page.on('pageerror',e=>errors.push(e.message))
          page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
          for(const [code,folder,control] of cases) {
            await page.goto(base+query,{waitUntil:'domcontentloaded'})
            const entry=page.locator(door)
            await expect(entry).toBeInViewport({ratio:1})
            expect((await entry.boundingBox()).height).toBeGreaterThanOrEqual(44)
            await activate(entry)
            await expect(page).toHaveURL(room+query)
            const links=page.locator('#cases a')
            await expect(links).toHaveCount(4)
            expect(await links.evaluateAll(a=>a.map(n=>n.dataset.code))).toEqual(cases.map(c=>c[0]))
            await expect(links.last()).toBeInViewport({ratio:1})
            await links.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())))
            await fit(page)
            if(lang==='en')expect(await page.locator('main').innerText()).not.toMatch(/[\u3400-\u9fff]/)
            const card=page.locator('[data-code="'+code+'"]')
            await activate(card)
            await expect(page).toHaveURL('/prototype/'+folder+'/'+query)
            await expect(page.locator('html')).toHaveAttribute('lang',lang==='zh'?'zh-Hant':'en')
            await expect(page.locator(control).first()).toBeEnabled()
            await expect(page.locator('.case-links a')).toHaveCount(1)
            await expect(page.locator('.case-links a')).toHaveAttribute('href','../decision-room/'+query)
            await fit(page)
          }
          expect(errors).toEqual([])
        })
      }

      test(lang+' · direct annual review, translation, stories and quick exercise',async({page})=>{
        await page.goto('/prototype/trade-station/'+query)
        await expect(page.locator('#new')).toBeEnabled()
        const shortcut=page.locator('#annual-case')
        await expect(shortcut).toBeInViewport({ratio:1})
        const [mg]=await Promise.all([page.waitForEvent('popup'),activate(shortcut)])
        await expect(mg).toHaveURL('/prototype/five-points/'+query)
        await expect(mg.locator('[data-pick]').first()).toBeEnabled()
        await mg.close()
        await activate(page.locator('#lang'))
        const other='?lang='+(lang==='zh'?'en':'zh')
        await expect(shortcut).toHaveAttribute('href','../five-points/'+other)
        await fit(page)
        await page.goto(room+query)
        await activate(page.locator('#lang'))
        await expect(page).toHaveURL(room+other)
        for(const [id,url] of [['home','/'],['back','/'],['radar','../trade-radar/'],['quick','../four-decisions/'],['play','../trade-radar/play/']]){
          await expect(page.locator('#'+id)).toHaveAttribute('href',url+other)
        }
        for(const [code,folder] of cases){
          await expect(page.locator('[data-code="'+code+'"]')).toHaveAttribute('href','../'+folder+'/'+other)
        }
        await activate(page.locator('#quick'))
        await expect(page).toHaveURL('/prototype/four-decisions/'+other)
      })
    }
  })
}

test('smaller phones and intermediate screen sizes',async({page})=>{
  for (const width of [320,360,768,820,1024,1280]) for (const lang of ['zh','en']){
    await page.setViewportSize({width,height:800})
    await page.goto(room+'?lang='+lang)
    await expect(page.locator('.case')).toHaveCount(4)
    await fit(page)
    expect(await page.locator('.case').evaluateAll(cards=>cards.every(c=>c.scrollWidth<=c.clientWidth&&c.scrollHeight<=c.clientHeight))).toBeTruthy()
  }
})
