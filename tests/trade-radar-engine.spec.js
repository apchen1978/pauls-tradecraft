import { test, expect } from '@playwright/test'

test.describe('TradeRadar Parameter-Driven Diagnostic Engine', () => {
  test('Direct ?mode=engine, contribution wording, split benefit separation, FX erosion, whale cap, strict CSV isolation & dynamic refDate (zh/en, 1440 & 390)', async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })

    // 1. Desktop ZH direct entry via ?mode=engine
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/prototype/trade-radar/?lang=zh&mode=engine')
    const desk = page.locator('#diagnosticEngine')
    await expect(desk).toBeVisible()

    // SITE_RULES + Codex financial wording audit:
    // Must use 預估訂單貢獻 / 調整後貢獻率, never 淨利 / 淨毛利率 / 淨貢獻 / 紙上毛利 / 老闆 / 虛構,
    // and never assert warehouse/labeling fees are automatically duty-free.
    const initialText = await desk.innerText()
    expect(initialText).not.toMatch(/老闆|虛構|淨貢獻|紙上毛利|淨毛利率|預估淨利|免計入關稅基數/)
    expect(initialText).toContain('負責人')
    expect(initialText).toContain('預估訂單貢獻')
    expect(initialText).toContain('調整後貢獻率')
    expect(initialText).toContain('待專業確認')
    expect(initialText).toContain('19 U.S.C. §1401a')

    // 2. Socket Wrench Set: separate Total Duty Delta (-US$456.00) vs Seller Actual Benefit (-US$228.00 at 50/50)
    const marginKpi = desk.locator('[data-diag-kpi="margin"]')
    await expect(marginKpi).toHaveText('17.21%')
    await expect(desk.locator('[data-diag-cell="total-duty-delta"]')).toContainText('US$456.00')
    await expect(desk.locator('[data-diag-cell="seller-benefit"]')).toContainText('US$228.00')

    // Counter-example: Set Seller Share to 0/100 (buyer pays all) -> Seller Actual Benefit becomes US$0.00
    await desk.locator('[data-diag-share="0"]').click()
    await expect(desk.locator('[data-diag-cell="total-duty-delta"]')).toContainText('US$456.00')
    await expect(desk.locator('[data-diag-cell="seller-benefit"]')).toContainText('US$0.00')
    await desk.locator('[data-diag-share="50"]').click()

    // Enable US Warehouse Split Hypothesis -> 17.21% -> 18.84%
    await desk.locator('[data-diag-field="usSplitEnabled"]').check()
    await expect(marginKpi).toHaveText('18.84%')
    await desk.locator('[data-diag-field="usSplitEnabled"]').uncheck()
    await expect(marginKpi).toHaveText('17.21%')

    // 3. TWD appreciation FX erosion (32.0 -> 29.5) breaches 15% contribution redline (RED)
    await desk.locator('[data-diag-field="fxRateTwdPerUsd"]').fill('29.5')
    await desk.locator('[data-diag-field="fxRateTwdPerUsd"]').dispatchEvent('input')
    await expect(marginKpi).toHaveText('12.77%')
    await expect(desk.locator('.diag-kpi').first()).toHaveClass(/diag-kpi--red/)

    // 4. Switch to Stainless Steel Self-Tapping Screws: AD/CVD alert + split hypothesis recovery
    await desk.locator('[data-diag-sku="ss-self-tapping-screws"]').click()
    await expect(desk.locator('.diag-alert--red')).toContainText('反傾銷')
    await expect(marginKpi).toHaveText('14.73%')
    await desk.locator('[data-diag-field="usSplitEnabled"]').check()
    await expect(marginKpi).toHaveText('16.75%')

    // 5. Buyer Scoring: lowering SME cap to 5 excludes ALL buyers -> Top KPI shows 無符合條件 (no whale promoted!)
    await desk.locator('[data-diag-tab="buyers"]').click()
    await expect(desk.locator('[data-diag-buyer-id="hw-b5"]')).toHaveClass(/is-whale/)
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').fill('5')
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').dispatchEvent('input')
    await expect(desk.locator('[data-diag-kpi="topBuyer"]')).toHaveText('無符合條件')
    await expect(desk.locator('[data-diag-no-eligible]')).toBeVisible()
    // Restore cap to 24
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').fill('24')
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').dispatchEvent('input')

    // 6. Reorder tab: editable Reference Date dynamically recalculates overdue status
    await desk.locator('[data-diag-tab="reorder"]').click()
    await desk.locator('[data-diag-ref-date]').fill('2026-12-28')
    await desk.locator('[data-diag-ref-date]').dispatchEvent('change')
    await expect(desk.locator('[data-diag-kpi="overdue"]')).toHaveText('3')
    await desk.locator('[data-diag-threshold="overdueAlertDays"]').fill('7')
    await desk.locator('[data-diag-threshold="overdueAlertDays"]').dispatchEvent('input')
    await expect(desk.locator('[data-diag-kpi="overdue"]')).toHaveText('4')

    // 7. Strict LocalFileProvider isolation + nonexistent date rejection:
    await desk.locator('[data-diag-tab="connectors"]').click()
    // Paste nonexistent date 2026-02-30 -> must fail validation with explicit error
    await desk.locator('[data-diag-paste-area]').fill(
      'orderId,buyerId,skuId,productName,shipDate,quantity,unitPriceUsd\nBAD-1,b1,s1,Test,2026-02-30,100,15'
    )
    await desk.locator('[data-diag-apply-paste]').click()
    await expect(desk.locator('.diag-import-err')).toContainText('2026-02-30')

    // Load Sample Orders CSV ONLY -> Buyer Scoring & Cross-Sell MUST pause (no MockProvider buyers mixed in!)
    await desk.locator('[data-diag-load-sample-csv]').click()
    await expect(desk.locator('[data-diag-source="orders"]')).toContainText('本機匯入')
    await expect(desk.locator('[data-diag-source="buyers"]')).toContainText('尚未匯入')
    await expect(desk.locator('[data-diag-kpi="topBuyer"]')).toHaveText('待匯入')
    await desk.locator('[data-diag-tab="buyers"]').click()
    await expect(desk.locator('[data-diag-disabled="buyers"]')).toBeVisible()
    await desk.locator('[data-diag-tab="reorder"]').click()
    await expect(desk.locator('[data-diag-disabled="cross-sell"]')).toBeVisible()

    // Restore built-in demo
    await desk.locator('[data-diag-tab="connectors"]').click()
    await desk.locator('[data-diag-reset-mock]').click()

    // 8. Language toggle ZH -> EN updates Diagnostic Desk cleanly
    await page.locator('#language').click()
    await expect(desk.locator('h2')).toContainText('TradeRadar Diagnostic Desk')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440)

    // 9. Mobile 390px check (zero horizontal overflow & unique IDs)
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(desk).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    expect(
      await page.evaluate(
        () => document.querySelectorAll('[id]').length === new Set([...document.querySelectorAll('[id]')].map((x) => x.id)).size
      )
    ).toBe(true)

    // 10. Exit back to Lead Desk
    await desk.locator('[data-diag-exit]').click()
    await expect(desk).toBeHidden()
    expect(page.url()).not.toContain('mode=engine')
    expect(errors).toEqual([])
  })

  test('Mobile Simple View (390px, zh & en) provides a discoverable Diagnostic Engine entry without overflowing', async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })

    for (const lang of ['zh', 'en']) {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.goto(`/prototype/trade-radar/?lang=${lang}&view=easy`)
      const entryBtn = page.locator('#easyMore [data-open-diagnostic]')
      await expect(entryBtn).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)

      await entryBtn.click()
      await expect(page.locator('#diagnosticEngine')).toBeVisible()
      expect(page.url()).toContain('mode=engine')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    }
    expect(errors).toEqual([])
  })
})
