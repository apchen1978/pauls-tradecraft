import { test, expect } from '@playwright/test'

const radar = '/prototype/trade-radar/'
const stories = [['story','xiu'], ['story-xiaoqing','qing'], ['story-zhe','zhe']]

for (const lang of ['zh','en']) {
  test('Original stories link directly to play in '+lang, async ({page}) => {
    for (const [folder, id] of stories) {
      await page.goto(radar+folder+(lang==='en'?'/en/':'/'))
      const play = page.locator('.play-this')
      await play.press('Enter')
      await expect(page).toHaveURL(new RegExp('play/\\?lang='+lang+'#'+id+'$'))
      await expect(page.locator('body')).toHaveClass(id)
      await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'en':'zh-Hant')
      await expect(page.locator('nav [aria-current]')).toHaveCount(1)
      await expect(page.locator('nav button:not(:disabled)')).toHaveCount(0)
    }
  })

  for (const [width,reduce] of [[390],[1440],[390,true],[1440,true]]) test('Radar to all three stories · '+lang+width+(reduce?' reduced motion':''), async ({page,baseURL}) => {
    if (reduce) await page.emulateMedia({reducedMotion:'reduce'})
    const errors = []
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
    page.on('request',r=>{if(!r.url().startsWith(baseURL)||r.method()!=='GET') errors.push(r.url())})
    await page.setViewportSize({width,height:844})
    const click = s=>page.locator(s).click()
    const act = key=>click('[data-act="'+key+'"]')
    const checkHover = async (selector,count) => {
      const buttons = page.locator(selector)
      await expect(buttons).toHaveCount(count)
      for (const button of await buttons.all()) {
        await button.hover()
        await expect(button).toHaveCSS('transform','none')
      }
    }
    const fits = async () => {
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if (lang==='en') expect(await page.locator('main').innerText()).not.toMatch(/[\u3400-\u9fff]/)
    }
    await page.goto(radar+'?lang='+lang)
    await expect(page.locator('#playStories')).toBeInViewport()
    await click('#language')
    await expect(page.locator('#playStories')).toHaveAttribute('href','../decision-room/?lang='+(lang==='en'?'zh':'en'))
    await click('#language')
    await page.locator('#playStories').press('Enter')
    await expect(page.locator('#play')).toHaveAttribute('href','../trade-radar/play/?lang='+lang)
    await page.locator('#play').press('Enter')
    await expect(page.locator('.book')).toHaveCount(4)
    await expect(page.locator('[data-book]')).toHaveCount(3)
    await expect(page.locator('#mayaStory')).toHaveAttribute('href','../story-maya/'+(lang==='en'?'en/':''))
    if (reduce) await checkHover('.book',4)
    await fits()
    for (const [,id] of stories) {
      await click('[data-book='+id+']')
      await expect(page.locator('body')).toHaveClass(id)
      await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','false')
      await fits()
      if (id==='xiu') {
        if (reduce) await checkHover('.files button',3)
        await click('[data-doc="1"]')
        await expect(page.locator('.ink')).toContainText('187')
        await act('cloth')
        await page.locator('#draw').press('End')
        await expect(page.locator('#compareResult')).toBeVisible()
        await act('rule')
        await click('[data-rule=never]')
        await expect(page.locator('[data-act=market]')).toHaveCount(0)
        await click('[data-rule=verify]')
        await act('market')
        await expect(page.locator('.ticket')).toContainText('Linden Fold')
        await click('[data-supply=finished]')
        await expect(page.locator('.ticket')).toContainText('Birken Haus')
        await page.selectOption('#pieces','300')
        await page.uncheck('#wash')
        await act('chat')
      } else if (id==='qing') {
        await click('[data-person=watch]')
        await act('canopy')
        await act('fold')
        await expect(page.locator('#fold')).toHaveAttribute('aria-pressed','true')
        await click('[data-logo=inside]')
        await act('dates')
        await expect(page.locator('[data-act=offerSplit]')).toHaveCount(0)
        await click('[data-box="4"]')
        await expect(page.locator('#early')).toContainText('400')
        await expect(page.locator('#late')).toContainText('200')
        await act('offerSplit')
        await act('market')
        await click('[data-gift=made]')
        await act('chat')
        await expect(page.locator('.quote')).toContainText('100')
        if (reduce) {
          // The preceding click can leave the pointer just inside the reply's bottom edge.
          await checkHover('[data-reply=promise]',1)
        }
      } else {
        await page.locator('#spinner').press('Enter')
        await click('[data-choice=read]')
        await click('[data-probe=old]')
        await click('[data-fit=measure]')
        await act('radar')
        for(const [term,count] of [['request',4],['with',6],['none',2]]){
          await click('[data-spare='+term+']')
          expect(await page.locator('#desk').evaluate(a=>new URL(a.href).searchParams.get('spares'))).toBe(term)
          await expect(page.locator('#dial .hit')).toHaveCount(count)
        }
        await expect(page.locator('#match')).toContainText('Mesa Roam')
        await act('talk')
      }
      await expect(page.locator('.buyerCaption')).toContainText(({xiu:'Jens',qing:'Eleanor',zhe:'Ray'})[id])
      if (reduce) {
        await page.locator('[data-reply]:not([data-reply=promise])').first().click()
        await click('details.log summary')
        await checkHover('[data-reply]',3)
        await act(id==='zhe'?'retry':'chat')
      }
      await click('[data-reply=promise]')
      if (reduce) await checkHover('[data-reply]',3)
      await click('[data-reply=correct]')
      await fits()
      await act('finish')
      await expect(page.locator('.notebook li')).toHaveCount(id==='zhe'?3:4)
      if (reduce) {
        await click('#prompt summary')
        await checkHover('[data-act=promptCopy]',1)
      }
      await fits()
      const link = page.locator('#desk')
      if (id==='zhe') await expect(page.locator('#stage a.link')).toHaveAttribute('href',await link.evaluate(a=>a.href))
      const [desk] = await Promise.all([page.waitForEvent('popup'), link.press('Enter')])
      await desk.setViewportSize({width,height:844})
      await expect(desk.locator('html')).toHaveAttribute('lang',lang==='en'?'en':'zh-Hant')
      const terms = desk.locator('#terms')
      await expect(terms).toBeVisible()
      if (!await terms.evaluate(el=>el.open)) await terms.locator('summary').click()
      if (id==='xiu') {
        await expect(desk.locator('#curtainSupply')).toHaveValue('finished')
        await expect(desk.locator('#curtainPieces')).toHaveValue('300')
        await expect(desk.locator('#curtainWash')).not.toBeChecked()
        await expect(desk.locator('#curtainOutcome .winner')).toContainText('Elbe Loom')
      } else if (id==='qing') {
        await expect(desk.locator('[data-umbrella-supply=made]')).toHaveAttribute('aria-pressed','true')
      } else {
        await expect(desk.locator('#luggageSpares')).toHaveValue('none')
        await expect(desk.locator('#luggageOutcome .winner')).toContainText('Mesa Roam')
      }
      expect(await desk.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await desk.close()
      await click('#home')
    }
    await click('[data-book=xiu]')
    await expect(page.locator('.notebook')).toBeVisible()
    await page.locator('nav [data-scene="3"]').press('Enter')
    await expect(page.locator('[data-supply=finished]')).toHaveAttribute('aria-pressed','true')
    await expect(page.locator('nav button:disabled')).toHaveCount(2)
    await click('#restart')
    await click('#ok')
    await expect(page.locator('[data-act=cloth]')).toHaveCount(0)
    expect(errors).toEqual([])
  })
}
