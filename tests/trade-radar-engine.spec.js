import { test, expect } from '@playwright/test'

test.describe('TradeRadar Parameter-Driven Diagnostic Engine', () => {
  test('Core engine, positive saving signs, FX erosion, whale cap, strict isolation, PO conflicts, incomplete buyers & future scheduled shipments (zh/en, 1440 & 390)', async ({ page }) => {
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

    // SITE_RULES + Codex financial wording audit
    const initialText = await desk.innerText()
    expect(initialText).not.toMatch(/老闆|虛構|淨貢獻|紙上毛利|淨毛利率|預估淨利|免計入關稅基數/)
    expect(initialText).toContain('負責人')
    expect(initialText).toContain('預估訂單貢獻')
    expect(initialText).toContain('調整後貢獻率')
    expect(initialText).toContain('待專業確認')
    expect(initialText).toContain('19 U.S.C. §1401a')

    // 2. Socket Wrench Set: positive saving sign (+US$228.00) vs 0/100 (US$0.00)
    const marginKpi = desk.locator('[data-diag-kpi="margin"]')
    await expect(marginKpi).toHaveText('17.21%')
    await expect(desk.locator('[data-diag-cell="total-duty-delta"]')).toContainText('-US$456.00')
    await expect(desk.locator('[data-diag-cell="seller-benefit"]')).toContainText('+US$228.00')
    await expect(desk.locator('[data-diag-kpi="split-delta"]')).toContainText('+US$228.00')

    await desk.locator('[data-diag-share="0"]').click()
    await expect(desk.locator('[data-diag-cell="seller-benefit"]')).toContainText('US$0.00')
    await expect(desk.locator('[data-diag-cell="seller-benefit"]')).not.toContainText('-US$')
    await desk.locator('[data-diag-share="50"]').click()

    await desk.locator('[data-diag-field="usSplitEnabled"]').check()
    await expect(marginKpi).toHaveText('18.84%')
    await desk.locator('[data-diag-field="usSplitEnabled"]').uncheck()
    await expect(marginKpi).toHaveText('17.21%')

    // 3. TWD appreciation FX erosion (32.0 -> 29.5) breaches 15% redline (RED)
    await desk.locator('[data-diag-field="fxRateTwdPerUsd"]').fill('29.5')
    await desk.locator('[data-diag-field="fxRateTwdPerUsd"]').dispatchEvent('input')
    await expect(marginKpi).toHaveText('12.77%')
    await expect(desk.locator('.diag-kpi').first()).toHaveClass(/diag-kpi--red/)

    // 4. Stainless Steel Self-Tapping Screws: AD/CVD alert + split hypothesis recovery
    await desk.locator('[data-diag-sku="ss-self-tapping-screws"]').click()
    await expect(desk.locator('.diag-alert--red')).toContainText('反傾銷')
    await expect(marginKpi).toHaveText('14.73%')
    await desk.locator('[data-diag-field="usSplitEnabled"]').check()
    await expect(marginKpi).toHaveText('16.75%')

    // 5. Buyer Scoring: SME cap = 5 excludes ALL buyers -> 無符合條件
    await desk.locator('[data-diag-tab="buyers"]').click()
    await expect(desk.locator('[data-diag-buyer-id="hw-b5"]')).toHaveClass(/is-whale/)
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').fill('5')
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').dispatchEvent('input')
    await expect(desk.locator('[data-diag-kpi="topBuyer"]')).toHaveText('無符合條件')
    await expect(desk.locator('[data-diag-no-eligible]')).toBeVisible()
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').fill('24')
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').dispatchEvent('input')

    // 6. Round-2 Counter-examples via Connectors tab:
    //    (a) Conflicting PO line quarantined for manual review + multi-SKU preserved + future shipment isolated without masking overdue alert!
    await desk.locator('[data-diag-tab="connectors"]').click()
    const complexOrdersCsv = [
      'orderId,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
      'PO-1,b1,Overdue Buyer,socket-wrench-set,Socket Wrench Set,G1,2026-06-01,400,28,hist 1',
      'PO-2,b1,Overdue Buyer,socket-wrench-set,Socket Wrench Set,G1,2026-08-01,400,28,hist 2',
      'PO-3,b1,Overdue Buyer,socket-wrench-set,Socket Wrench Set,G1,2026-10-01,400,28,hist 3',
      'PO-3,b1,Overdue Buyer,ss-self-tapping-screws,SS Screws,G2,2026-10-01,500,18.5,same PO 2nd SKU',
      'PO-4,b1,Overdue Buyer,socket-wrench-set,Socket Wrench Set,G1,2027-02-15,999,28,future scheduled',
      'PO-9,b1,Overdue Buyer,bathroom-faucet,Bathroom Faucet,G3,2026-09-01,100,46,v1',
      'PO-9,b1,Overdue Buyer,bathroom-faucet,Bathroom Faucet,G3,2026-09-01,150,44,v2 conflict',
    ].join('\n')
    await desk.locator('[data-diag-paste-area]').fill(complexOrdersCsv)
    await desk.locator('[data-diag-apply-paste]').click()

    // Strict isolation: buyers not imported => paused; conflict banner visible!
    await expect(desk.locator('[data-diag-source="buyers"]')).toContainText('尚未匯入')
    await expect(desk.locator('[data-diag-order-conflicts]')).toContainText('PO-9')

    // Switch to Reorder tab with refDate 2026-12-28:
    // Historical overdue alert MUST STILL BE RED (1 overdue) despite PO-4 scheduled on 2027-02-15!
    await desk.locator('[data-diag-tab="reorder"]').click()
    await desk.locator('[data-diag-ref-date]').fill('2026-12-28')
    await desk.locator('[data-diag-ref-date]').dispatchEvent('change')
    await expect(desk.locator('[data-diag-order-conflicts]')).toBeVisible()
    await expect(desk.locator('[data-diag-kpi="overdue"]')).toHaveText('1')
    await expect(desk.locator('[data-diag-scheduled]')).toContainText('2027-02-15')
    await expect(desk.locator('[data-diag-disabled="cross-sell"]')).toBeVisible()

    //    (b) Incomplete buyer CSV (blank numeric/enum fields) -> NO fabricated score, shows 待補 fields
    await desk.locator('[data-diag-tab="connectors"]').click()
    const incompleteBuyersCsv = [
      'buyerId,companyAlias,region,channelRole,chinaImportSharePct,chinaImportTrend,estAnnualContainers,avgReorderCycleDays,categoryOverlapPct,priceTolerance,skuTags',
      'inc-1,Sparse Hardware LLC,US South,,,,,,,,socket-wrench-set|ss-self-tapping-screws',
    ].join('\n')
    await desk.locator('[data-diag-paste-area]').fill(incompleteBuyersCsv)
    await desk.locator('[data-diag-apply-paste]').click()
    await desk.locator('[data-diag-tab="buyers"]').click()
    await expect(desk.locator('[data-diag-buyer-score="inc-1"]')).toHaveText('待補')
    await expect(desk.locator('[data-diag-missing-fields="inc-1"]')).toBeVisible()
    await expect(desk.locator('[data-diag-kpi="topBuyer"]')).toHaveText('無符合條件')

    // Restore built-in demo
    await desk.locator('[data-diag-tab="connectors"]').click()
    await desk.locator('[data-diag-reset-mock]').click()

    // 7. Language toggle ZH -> EN verifies positive saving sign (+US$228.00) in EN as well
    await desk.locator('[data-diag-tab="tariff"]').click()
    await desk.locator('[data-diag-sku="socket-wrench-set"]').click()
    await page.locator('#language').click()
    await expect(desk.locator('h2')).toContainText('TradeRadar Diagnostic Desk')
    await expect(desk.locator('[data-diag-cell="seller-benefit"]')).toContainText('+US$228.00')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440)

    // 8. Mobile 390px check
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(desk).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    expect(
      await page.evaluate(
        () => document.querySelectorAll('[id]').length === new Set([...document.querySelectorAll('[id]')].map((x) => x.id)).size
      )
    ).toBe(true)

    // 9. Exit back to Lead Desk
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
