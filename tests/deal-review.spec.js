import { test, expect } from '@playwright/test'

const station = '/prototype/trade-station/?case=jp-pet-bowl&lang='
const action = name => '[data-review-action="' + name + '"]'
const keys = () => Object.keys(localStorage).filter(k => k.startsWith('trade-station.review.v1/'))
const noOverflow = async page => expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

async function edit(page, field, value) {
  const input = page.locator('[data-in=' + field + ']')
  await input.fill(String(value))
  await input.press('Tab')
}

async function risk(page) {
  await page.click('nav [data-stop=make]')
  await page.click('#lot-open')
  for (const [name, value] of Object.entries({ fx: 31, localCosts: 30000, debt: 0, days: 0, loan: 0, target: 0 })) {
    await page.fill('#lot-review [name=' + name + ']', String(value))
  }
  await page.click('#lot-apply')
}

for (const width of [390, 1440]) for (const lang of ['zh','en']) {
  test('sample cost review, FX return, adoption, next quote and rollback ' + lang + ' ' + width, async ({ page }) => {
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    await page.goto('/?lang=' + lang)
    await page.click('#four-decisions a[href*="trade-station"]')
    const totals = page.locator('.review-totals')
    const active = page.locator('.review-applied')
    await expect(page.locator('.review-start')).toContainText(lang === 'zh' ? '成本多 10%' : 'costs rise 10%')
    await page.click('.review-start')
    await expect(totals).toContainText('US$140.00')
    await expect(totals).toContainText('−US$6.00')
    await expect(page.locator('.review-gap')).toBeInViewport()
    await noOverflow(page)
    await expect(page.locator('#review-shock')).toHaveAttribute('aria-pressed', 'true')
    await page.click('#review-shock')
    await expect(page.locator('#review-cost')).toHaveValue('1460')
    await page.click('#review-shock')
    await expect(page.locator('#review-cost')).toHaveValue('1606')
    await page.click('#review-reset')
    await expect(page.locator('.review-gap')).toContainText(lang === 'zh' ? '與預估相同' : 'On plan')
    await page.click('[data-outcome=repeat]')
    await expect(page.locator('#review-cost')).toHaveValue('1160')
    await expect(totals).toContainText('US$440.00')
    await page.fill('#review-cost','')
    await expect(page.locator(action('save'))).toHaveCount(0)
    expect(await page.evaluate(keys)).toEqual([])
    await page.click('nav [data-stop=deal]')
    await edit(page, 'qty', 1200)
    await risk(page)
    await page.click('#lot-back')
    await expect(active).toContainText('NT$29,520')
    expect(new URL(page.url()).hash).toBe('')
    expect(await page.evaluate(() => sessionStorage.getItem('trade-station.return.v1'))).toBeNull()
    await page.click('nav [data-stop=deal]')
    await expect(page.locator('[data-in=qty]')).toHaveValue('1200')
    await page.click('.review-start')
    await expect(totals).toContainText('US$282.00')
    await expect(totals).toContainText('US$118.20')
    await expect(totals).toContainText('US$163.80')
    await page.click(action('save'))
    await expect(page.locator(action('save'))).toHaveCount(0)
    await expect(page.locator('.review-quote')).toBeHidden()
    expect(await page.evaluate(keys)).toHaveLength(1)
    await noOverflow(page)
    await page.click(action('adopt'))
    await expect(active).toContainText('10%')
    await page.click(action('next'))
    await expect(active).not.toContainText('NT$')
    await expect(page.locator('[data-in=price]')).toHaveValue('1.6')
    await edit(page, 'qty', 1000)
    await expect(page.locator('.review-quote')).toContainText('−US$6.00')
    await page.click('#lang')
    await expect(active).toContainText('−US$6.00')
    await page.click('.review-start')
    await page.click('[data-outcome=lost]')
    await page.selectOption('#review-reason','timing')
    await expect(totals).not.toContainText('US$')
    await page.click(action('save'))
    await page.click(action('adopt'))
    await expect(active).toContainText(lang === 'zh' ? 'production slot' : '工廠確認檔期')
    await page.click('.review-history summary')
    await page.click(action('original'))
    await expect(active).toBeHidden()
    await page.click(action('restore-0'))
    await expect(active).toContainText('10%')
    await expect(active).not.toContainText(lang === 'zh' ? 'production slot' : '工廠確認檔期')
    await noOverflow(page)
    const download = page.waitForEvent('download')
    await page.click(action('export'))
    const data = JSON.parse(await (await download).createReadStream().then(async stream => {
      let json = ''
      for await (const chunk of stream) json += chunk
      return json
    }))
    expect(data.rows.map(row => row.status)).toEqual(['paid', 'lost'])
    expect(data.versions.map(v => v.source)).toEqual([1,2,0,1])
    await page.goto(station + lang)
    await expect(active).toContainText('10%')
    await page.click('nav [data-stop=make]')
    await page.click('[data-pick=route][data-v=plain]')
    await expect(active).toBeHidden()
    expect(errors).toEqual([])
  })
}

test('preview works with storage blocked and a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw Error('blocked') } }))
  await page.goto(station + 'en')
  await page.click('.review-start')
  await expect(page.locator('.review-totals')).toContainText('−US$6.00')
  await expect(page.locator(action('save'))).toBeDisabled()
  await expect(page.locator('#review-message')).toContainText('Preview only')
  await noOverflow(page)
})

test('a stale tab cannot silently overwrite a saved order', async ({ page, context }) => {
  const second = await context.newPage()
  for (const tab of [page, second]) {
    await tab.goto(station + 'en')
    await tab.click('.review-start')
  }
  await page.click(action('save'))
  await second.click(action('save'))
  await expect(second.locator('#review-message')).toContainText('another tab')
  await expect(second.locator(action('adopt'))).toHaveCount(0)
})

test('a changed USD order cannot bring an unrelated FX result back', async ({ page }) => {
  await page.goto(station + 'en')
  await risk(page)
  await page.fill('#order-usdSales', '5000')
  await page.click('#lot-back')
  await expect(page.locator('.review-applied')).toContainText('No FX estimate applied')
  await expect(page.locator('.review-applied')).not.toContainText('NT$')
})

test('expired return cannot overwrite the station or grant approval', async ({ page }) => {
  await page.goto(station + 'en')
  await risk(page)
  await page.evaluate(() => sessionStorage.removeItem('trade-station.return.v1'))
  await page.click('#lot-back')
  await expect(page.locator('#lot-source')).toContainText('unavailable')
  await expect(page).toHaveURL(/after-rate-decision/)
})

test('sample approval only comes back with its lot and never carries to a new order', async ({ page }) => {
  await page.goto(station + 'zh')
  await page.click('nav [data-stop=find]')
  await page.click('[data-co="0"]')
  await page.click('nav [data-stop=sample]')
  await page.click('[data-pick=sample][data-v=answer]')
  await page.click('nav [data-stop=make]')
  const approval = page.locator('[data-approved]')
  await approval.check()
  await risk(page)
  await page.click('#language')
  await page.click('#lot-back')
  await expect(approval).toBeChecked()
  await page.click('.review-start')
  await page.click('[data-outcome=declined]')
  await expect(page.locator('.review-totals')).not.toContainText('US$')
  await page.click(action('save'))
  await page.click(action('adopt'))
  await page.click(action('next'))
  await page.click('nav [data-stop=make]')
  await expect(approval).not.toBeChecked()
  await expect(approval).toBeDisabled()
  await page.click('nav [data-stop=find]')
  await page.click('[data-co="1"]')
  await expect(page.locator('.review-applied')).toBeHidden()
})


test('an edited return snapshot cannot approve a different buyer', async ({ page }) => {
  await page.goto(station + 'en')
  await risk(page)
  await page.evaluate(() => {
    const key = 'trade-station.return.v1'
    const record = JSON.parse(sessionStorage.getItem(key))
    Object.assign(record.state, { buyer: 1, sample: 'answer', approved: true })
    sessionStorage.setItem(key, JSON.stringify(record))
  })
  await page.click('#lot-back')
  await expect(page.locator('#say')).toContainText('Draft unavailable')
  await expect(page.locator('[data-approved]')).not.toBeChecked()
  await expect(page.locator('.review-applied')).toBeHidden()
})
