import { test, expect } from '@playwright/test'

const radar = '/prototype/trade-radar/'
const examples = [
  ['ae', 'wallpaper', /六幅|six drops/i],
  ['de', 'curtain', /一對|a pair/i],
  ['us', 'carryon', /量箱架|sizer/i],
  ['sg', 'backpack', /拉鍊|laptop/i],
  ['jp', 'bowl', /整箱|cartons/i],
  ['uk', 'umbrella', /禮盒|gift box/i],
  ['au', 'flask', /500 mL|pour in/i],
  ['tools-us', 'tools', /3\/8/]
]

test.use({ reducedMotion: 'reduce', storageState: { cookies: [], origins: [] } })

for (const [width, lang] of [[390, 'zh'], [390, 'en'], [1440, 'zh'], [1440, 'en'], [320, 'en']]) {
  test.describe('Product know-how '+width+' '+lang, () => {
    test.use({viewport: {width, height: width === 1440 ? 900 : 844}, hasTouch: width <= 390})
    for (const view of ['easy', 'full']) test(view+' · match each product, recalculate without changing the buyer', async ({page}) => {
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
      await page.goto(radar+'?view='+view+'&lang='+lang)
      const activate = loc => width <= 390 ? loc.tap() : loc.press('Enter')
      const trigger = page.locator('#tradeStudy')
      const dialog = page.locator('dialog.study-sheet[open]')
      const result = dialog.locator('.study-result')
      const button = (i,j) => dialog.locator('[data-option="'+i+'"][data-choice="'+j+'"]')
      const choose = async (i,j) => {
        const b=button(i,j)
        await activate(b)
        await expect(b).toHaveAttribute('aria-pressed','true')
      }
      const snapshot = () => page.evaluate(() => ({
        company: document.querySelector('#steps .ans-who strong').textContent,
        terms: ['wallWidth','curtainSupply','luggageSpares','petMoq','moq','flaskRoute','toolsDutyShare'].map(k=>document.getElementById(k)?.value),
        ranking: [...document.querySelectorAll('#list .lead')].map(row=>[row.querySelector('[data-open]')?.dataset.open,row.querySelector('.score')?.textContent])
      }))
      for (const [i,[id,image,title]] of examples.entries()) {
        await page.locator('#markets [data-market="'+i+'"]').click()
        await expect(page.locator('#steps')).toHaveAttribute('data-market',id)
        await expect(trigger).toHaveCount(1)
        expect((await trigger.boundingBox()).height).toBeGreaterThanOrEqual(44)
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
        const before = await snapshot()
        await activate(trigger)
        await expect(dialog.locator('h2')).toHaveText(title)
        await expect(dialog.locator('img')).toHaveAttribute('src', image+'-800.webp')
        await dialog.locator('img').evaluate(el=>el.decode())
        await expect(dialog.locator('dt')).toHaveCount(3)
        await expect(dialog.locator('footer')).toContainText(lang==='zh'?'成效未驗證':'Outcomes unverified')
        const text = await dialog.innerText()
        if(lang==='en') expect(text).not.toMatch(/[\u4e00-\u9fff]/)
        expect(text).not.toMatch(/undefined|NaN/)
        if (id === 'ae') {
          await expect(result).toContainText('8.4')
          await expect(dialog.locator('[data-option]')).toHaveText(['53','52.5','68.6','70','106','137'])
          for(const [j,drops] of [8,8,7,6,4,4].entries()){
            await choose(0,j)
            await expect(result.locator('strong')).toContainText(String(drops))
            await expect(result.locator('rect')).toHaveCount(drops)
          }
        } else if (id === 'de') {
          await expect(result.locator('strong')).toHaveText(/2 .*4/)
          await expect(result.locator('.spare')).toHaveCount(1)
          await choose(1,0)
          await expect(result.locator('strong')).toHaveText(/3 .*3/)
          await choose(0,0)
          await expect(result.locator('strong')).toHaveText(/2 .*2/)
          await choose(1,1)
          await expect(result.locator('strong')).toHaveText(/1 .*2/)
        } else if (id === 'us') {
          await expect(result).toContainText('22.5 × 14 × 9')
          await choose(1,1)
          await expect(result.locator('.over')).toHaveCount(2)
          await choose(0,0)
          await expect(result.locator('.over')).toHaveCount(1)
          await choose(1,0)
          await expect(result.locator('.over')).toHaveCount(0)
          await expect(result).toContainText(/壓線|At the limit/)
        } else if (id === 'sg') {
          await expect(result).toContainText('− 368 = -3')
          await choose(1,0)
          await expect(result).toContainText('− 358 = 7')
          await choose(0,1)
          await expect(result).toContainText('− 358 = 17')
        } else if (id === 'jp') {
          await expect(result).toContainText('27 × 12 = 324')
          await choose(0,1)
          await expect(result).toContainText('25 × 12 = 300')
        } else if (id === 'uk') {
          await expect(result).toContainText('304 mm')
          await choose(0,0)
          await expect(result).toContainText('296 mm')
        } else if (id === 'au') {
          await expect(result).toContainText('480 mL')
          await choose(0,0)
          await expect(result).toContainText('500 mL')
        } else {
          await expect(result).toContainText('9.525')
          await choose(0,0)
          await expect(result).toContainText(/方孔端與工作端|drive and opening/)
          await choose(1,1)
          await expect(result).toContainText(/方孔端不符|Mismatch on the drive/)
          await choose(0,1)
          await expect(result).toContainText(/兩端符合|Both ends match/)
        }
        expect(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth)).toBe(true)
        if(width===1440) await page.keyboard.press('Escape')
        else await activate(dialog.locator('[data-dismiss]'))
        await expect(dialog).toHaveCount(0)
        if(width===1440)await expect(trigger).toBeFocused()
        expect(await snapshot()).toEqual(before)
      }
      expect(errors).toEqual([])
    })
  })
}

test('Changed terms, mode and language survive a spec check', async ({page})=>{
  await page.goto(radar+'?view=easy&lang=zh')
  await page.locator('[data-ez="106"]').click()
  const name=await page.locator('.ans-who strong').innerText()
  await page.locator('#tradeStudy').click()
  await page.locator('[data-choice="3"]').click()
  await page.keyboard.press('Escape')
  await page.locator('#viewPick [data-view=full]').click()
  await page.locator('#language').click()
  await expect(page.locator('#tradeStudy')).toHaveText('Roll widths')
  await page.locator('#tradeStudy').click()
  await expect(page.locator('.study-result')).toContainText('7 drops')
  await page.keyboard.press('Escape')
  await expect(page.locator('#wallWidth')).toHaveValue('106')
  await expect(page.locator('.ans-who strong')).toHaveText(name)
})
