import {test,expect} from '@playwright/test'
const selected={'adagio':'de','rain-at-the-shikumen':'uk','lights-at-the-landing':'us'}
for(const [width,height,lang] of [[390,844,'zh'],[1440,900,'en']]){
  test.describe('Object reading · '+width,()=>{
    test.use({viewport:{width,height},hasTouch:width===390,reducedMotion:'reduce'})
    const tap=el=>width===390?el.tap():el.press('Enter')
    test('Only three notes, all scenes, no autoplay and original player survives',async({page})=>{
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto('/music-lounge/?lang='+lang)
      await expect(page.locator('.listening-note')).toHaveCount(3)
      const dialog=page.locator('.listening-folio')
      for(const [key,id] of Object.entries(selected)){
        const card=page.locator('#'+key)
        const trigger=card.locator('.listening-note')
        await tap(card.locator('.notes summary'))
        await tap(trigger)
        await expect(page.locator('#player-stop')).toBeHidden()
        for(const button of await dialog.locator('.folio-choices button').all()){
          await tap(button)
          await dialog.locator('img').evaluate(i=>i.decode())
          await expect(button).toHaveAttribute('aria-pressed','true')
          await expect(dialog.locator('a')).toHaveAttribute('href',new RegExp('lang='+lang+'&object='+id+'&lens=art&piece='))
          expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth)).toBeTruthy()
        }
        await page.keyboard.press('Escape')
        await expect(trigger).toBeFocused()
        await tap(card.locator('.notes summary'))
      }
      const item=page.locator('#adagio')
      await tap(item.locator('.play-button').first())
      await expect(page.locator('#player-pause')).toBeVisible({timeout:30000})
      await tap(item.locator('.notes summary'))
      await tap(item.locator('.listening-note'))
      const popup=page.waitForEvent('popup')
      await tap(dialog.locator('a'))
      const art=await popup
      await expect(art.locator('.sig-picture img')).toHaveAttribute('src',/room01-taipei-window-101/)
      await art.close()
      await tap(dialog.locator('.folio-back'))
      await expect(item.locator('.play-button').first()).toHaveAttribute('aria-pressed','true')
      await expect(page.locator('#player-pause')).toBeVisible()
      await tap(page.locator('#player-stop'))
      expect(errors).toEqual([])
    })
    test('Room 01 materials appear by choice and survive a reading',async({page})=>{
      test.setTimeout(180000)
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto('/prototype/roomverse-3d/?lang='+lang+'&mood=golden&curtain=linen&wall=sagewash')
      await tap(page.locator('#enter'))
      await page.waitForFunction(()=>window.__room)
      const panel=page.locator('#panel')
      if(!await panel.isVisible())await tap(page.locator('#panelToggle'))
      const notes=panel.locator('.listening-note')
      await expect(notes).toHaveCount(0)
      await tap(panel.locator('[data-key="linen"]').last())
      await expect(notes).toHaveCount(0)
      await tap(panel.locator('[data-key="botanical"]'))
      await tap(panel.locator('.opts:has([data-key="rose"]) [data-key="mist"]'))
      await expect(notes).toHaveCount(2)
      const url=page.url()
      expect(new URL(url).searchParams.get('wall')).toBe('botanical')
      expect(new URL(url).searchParams.get('curtain')).toBe('mist')
      for(const [key,id] of [['curtain','de'],['wall','ae']]){
        const trigger=panel.locator('[data-reading="'+key+'"]')
        await tap(trigger)
        await expect(page.locator('.folio-grid a')).toHaveAttribute('href',new RegExp('object='+id+'&lens=art'))
        await page.keyboard.press('Escape')
        await expect(panel).toBeVisible()
        await expect(trigger).toBeFocused()
        await expect(page).toHaveURL(url)
      }
      expect(await page.evaluate(()=>window.__room.musicState().playing)).toBe(false)
      await tap(panel.locator('[data-key="sagewash"]'))
      await expect(notes).toHaveCount(1)
      await expect(panel.locator('[data-reading="wall"]')).toHaveCount(0)
      expect(errors).toEqual([])
    })
  })
}
