import { test, expect } from '@playwright/test'

const radar = '/prototype/trade-radar/'

// Some controls use transforms for positioning. Check the actual hit box.
async function hover(page, button) {
  await page.mouse.move(0, 0)
  await button.evaluate(el => el.scrollIntoView({block:'center', behavior:'instant'}))
  const before = await button.boundingBox()
  // A lift on hover can repeatedly move the bottom edge past a stationary pointer.
  await page.mouse.move(before.x + before.width / 2, before.y + before.height - 1)
  const stable = await button.evaluate(async (el, box) => {
    for (let frame = 0; frame < 3; frame++) {
      await new Promise(requestAnimationFrame)
      const rect = el.getBoundingClientRect()
      if (!el.matches(':hover') || rect.x !== box.x || rect.y !== box.y ||
          rect.width !== box.width || rect.height !== box.height) return false
    }
    return true
  }, before)
  expect(stable, button.toString()).toBe(true)
}

for (const lang of ['zh','en']) for (const width of [390,1440]) {
  test.describe(`Reduced motion · ${lang} ${width}`, () => {
    test.use({ viewport: { width, height: 844 }, reducedMotion: 'reduce' })

    test('panel buttons stay in place after opening dialogs and company tabs', async ({page}) => {
      await page.goto(radar+'?view=full&lang='+lang)
      for (const [open, dialog] of [
        ['#guideOpen','#guide'], ['#apiBlueprintOpen','#apiDialog'],
        ['#ownListOpen','#ownList'], ['#marketLaunch','#marketField'],
        ['#executive-open','#research']
      ]) {
        await page.locator(open).click()
        const panel = page.locator(dialog)
        await expect(panel).toBeVisible()
        const buttons = panel.locator('button:enabled:visible')
        await expect(buttons.first()).toBeVisible()
        for (const button of await buttons.all()) await hover(page, button)
        await page.keyboard.press('Escape')
        await expect(panel).toBeHidden()
      }
      await page.locator('#list [data-open]').first().click()
      const company = page.locator(width===390?'#drawer':'#panel')
      for (const name of ['overview','evidence','qualification','contact']) {
        const tab = company.locator('#tab-'+name)
        await hover(page, tab)
        await tab.click()
        const pane = company.locator('#pane-'+name)
        await expect(pane).toBeVisible()
        for (const button of await pane.locator('button:enabled:visible').all()) await hover(page, button)
      }
    })

    test('all seven buyers keep both rounds of reply buttons stable', async ({page}) => {
      await page.goto(radar+'?view=full&lang='+lang)
      const talk = page.locator('.buyer-rehearsal:visible')
      const start = talk.locator('[data-rh=start]')
      const replies = talk.locator('[data-rh-reply]')
      for (let i=0; i<7; i++) {
        await page.locator(`[data-market="${i}"]`).click()
        await start.click()
        await expect(replies).toHaveCount(3)
        // Promising first opens a different set of follow-ups.
        for (let j=0; j<3; j++) {
          if (j) await start.click()
          await hover(page, replies.nth(j))
          await replies.nth(j).click()
          await expect(replies).toHaveCount(3)
          for (const reply of await replies.all()) await hover(page, reply)
          await replies.nth(j).click()
          await expect(talk.locator('.rh-after')).toBeVisible()
        }
      }
    })
  })
}
