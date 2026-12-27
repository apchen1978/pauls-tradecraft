import { test, expect } from '@playwright/test'

test.describe('TradeRadar Parameter-Driven Diagnostic Engine', () => {
  test('Core engine, positive saving signs, FX erosion, whale cap, strict isolation, PO conflicts, incomplete buyers & future scheduled shipments (zh/en, 1440 & 390)', async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })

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

    // Positive saving sign (+US$228.00) vs 0/100 (US$0.00)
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

    // TWD appreciation FX erosion (32.0 -> 29.5) breaches 15% redline (RED)
    await desk.locator('[data-diag-field="fxRateTwdPerUsd"]').fill('29.5')
    await desk.locator('[data-diag-field="fxRateTwdPerUsd"]').dispatchEvent('input')
    await expect(marginKpi).toHaveText('12.77%')
    await expect(desk.locator('.diag-kpi').first()).toHaveClass(/diag-kpi--red/)

    // Stainless Steel Self-Tapping Screws: AD/CVD alert + split hypothesis recovery
    await desk.locator('[data-diag-sku="ss-self-tapping-screws"]').click()
    await expect(desk.locator('.diag-alert--red')).toContainText('反傾銷')
    await expect(marginKpi).toHaveText('14.73%')
    await desk.locator('[data-diag-field="usSplitEnabled"]').check()
    await expect(marginKpi).toHaveText('16.75%')

    // Buyer Scoring: SME cap = 5 excludes ALL buyers -> 無符合條件
    await desk.locator('[data-diag-tab="buyers"]').click()
    await expect(desk.locator('[data-diag-buyer-id="hw-b5"]')).toHaveClass(/is-whale/)
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').fill('5')
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').dispatchEvent('input')
    await expect(desk.locator('[data-diag-kpi="topBuyer"]')).toHaveText('無符合條件')
    await expect(desk.locator('[data-diag-no-eligible]')).toBeVisible()
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').fill('24')
    await desk.locator('[data-diag-threshold="maxAnnualContainers"]').dispatchEvent('input')

    // Built-in demo uses fixed reference date 2026-12-28 (editable)
    await desk.locator('[data-diag-tab="reorder"]').click()
    await expect(desk.locator('[data-diag-ref-date]')).toHaveValue('2026-12-28')
    await expect(desk.locator('[data-diag-ref-mode]')).toContainText('示範固定基準日')
    await expect(desk.locator('[data-diag-kpi="overdue"]')).toHaveText('3')

    // Round-3 Counter-examples in BOTH ZH and EN:
    // (a) Single PO split across 2 consecutive days -> 1 PO, NO 1-day cycle, NO fake overdue!
    // (b) Missing PO rows -> quarantined in [data-diag-missing-po], NEVER auto-numbered!
    // (c) Conflicting PO line -> quarantined in [data-diag-order-conflicts]!
    // (d) Future scheduled shipment -> isolated in [data-diag-scheduled], NEVER masks real overdue!
    // (e) Real import defaults refDate to today (editable)!
    await desk.locator('[data-diag-tab="connectors"]').click()
    const round3OrdersCsv = [
      'orderId,orderDate,lineNo,shipmentId,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
      // Single PO split across 2 consecutive days -> MUST NOT become 1-day cycle or overdue
      'PO-SPLIT,2026-08-20,1,SHP-1,b-split,Split PO Buyer,socket-wrench-set,Socket Wrench Set,G1,2026-09-01,200,28,lot A',
      'PO-SPLIT,2026-08-20,1,SHP-2,b-split,Split PO Buyer,socket-wrench-set,Socket Wrench Set,G1,2026-09-02,300,28,lot B',
      // Missing PO row -> MUST be quarantined, NEVER auto-numbered
      ',,, ,b-split,Split PO Buyer,socket-wrench-set,Socket Wrench Set,G1,2026-07-01,100,28,no PO',
      // Real overdue buyer with 3 distinct POs + future scheduled PO-4
      'PO-H1,2026-05-20,1,,b-over,Overdue Buyer,socket-wrench-set,Socket Wrench Set,G1,2026-06-01,400,28,hist 1',
      'PO-H2,2026-07-20,1,,b-over,Overdue Buyer,socket-wrench-set,Socket Wrench Set,G1,2026-08-01,400,28,hist 2',
      'PO-H3,2026-09-20,1,,b-over,Overdue Buyer,socket-wrench-set,Socket Wrench Set,G1,2026-10-01,400,28,hist 3',
      'PO-FUT,2026-12-20,1,,b-over,Overdue Buyer,socket-wrench-set,Socket Wrench Set,G1,2027-02-15,999,28,future scheduled',
      // Peer shipment with NO specNotes/specGroup (tests cross-sell lead_to_verify gate)
      'PO-PEER,,1,,b-peer,Peer NoSpec,ss-self-tapping-screws,SS Screws,,2026-09-10,500,18.5,',
      // Conflicting PO-9
      'PO-9,,1,,b-over,Overdue Buyer,bathroom-faucet,Bathroom Faucet,G3,2026-09-01,100,46,v1',
      'PO-9,,1,,b-over,Overdue Buyer,bathroom-faucet,Bathroom Faucet,G3,2026-09-01,150,44,v2 conflict',
    ].join('\n')
    await desk.locator('[data-diag-paste-area]').fill(round3OrdersCsv)
    await desk.locator('[data-diag-apply-paste]').click()

    await expect(desk.locator('[data-diag-order-conflicts]')).toContainText('PO-9')
    await expect(desk.locator('[data-diag-missing-po]')).toContainText('Split PO Buyer')

    // Also import sparse buyers (missing channelRole & fields) to verify Cross-Sell Lead-to-Verify gate!
    const sparseBuyersCsv = [
      'buyerId,companyAlias,region,channelRole,chinaImportSharePct,chinaImportTrend,estAnnualContainers,avgReorderCycleDays,categoryOverlapPct,priceTolerance,skuTags',
      'b-split,Split PO Buyer,US South,,,,,,,,socket-wrench-set|ss-self-tapping-screws',
      'b-peer,Peer NoSpec,US West,,,,,,,,ss-self-tapping-screws',
    ].join('\n')
    await desk.locator('[data-diag-paste-area]').fill(sparseBuyersCsv)
    await desk.locator('[data-diag-apply-paste]').click()

    await desk.locator('[data-diag-tab="reorder"]').click()
    await expect(desk.locator('[data-diag-ref-mode]')).toContainText('匯入預設今日')
    await desk.locator('[data-diag-ref-date]').fill('2026-12-28')
    await desk.locator('[data-diag-ref-date]').dispatchEvent('change')

    // Split PO row: 1 PO / 2 lines, cycle '—', overdue '0' (NO 1-day cycle or fake overdue!)
    const splitRow = desk.locator('[data-diag-reorder-pair="b-split::socket-wrench-set"]')
    await expect(splitRow.locator('[data-diag-cycle]')).toContainText('—')
    await expect(splitRow.locator('[data-diag-cycle]')).toContainText('1 張 PO')
    await expect(splitRow.locator('[data-diag-overdue]')).toHaveText('0')

    // Overdue row still RED (1 overdue) & future PO-FUT in [data-diag-scheduled]
    await expect(desk.locator('[data-diag-kpi="overdue"]')).toHaveText('1')
    await expect(desk.locator('[data-diag-scheduled]')).toContainText('2027-02-15')

    // Cross-sell card for sparse buyer MUST be lead_to_verify (NEVER 高度重疊 / 已驗證規格)
    const leadCard = desk.locator('[data-diag-cross-tier="lead_to_verify"]').first()
    await expect(leadCard).toBeVisible()
    const leadZhText = await leadCard.innerText()
    expect(leadZhText).toContain('待查線索')
    expect(leadZhText).not.toMatch(/高度重疊|已驗證規格/)

    // Switch to English and verify Round-3 guardrails in EN as well!
    await page.locator('#language').click()
    await expect(desk.locator('[data-diag-missing-po]')).toContainText('Missing PO Number')
    await expect(desk.locator('[data-diag-order-conflicts]')).toContainText('PO-9')
    const leadEnText = await desk.locator('[data-diag-cross-tier="lead_to_verify"]').first().innerText()
    expect(leadEnText).toContain('Lead to Verify')
    expect(leadEnText).not.toMatch(/Ready to pitch|proven export specs/i)

    // Restore built-in demo -> refDate resets to fixed demo date 2026-12-28
    await desk.locator('[data-diag-tab="connectors"]').click()
    await desk.locator('[data-diag-reset-mock]').click()
    await desk.locator('[data-diag-tab="reorder"]').click()
    await expect(desk.locator('[data-diag-ref-date]')).toHaveValue('2026-12-28')
    await expect(desk.locator('[data-diag-ref-mode]')).toContainText('Fixed demo date')

    // Verify EN positive saving sign on Tariff tab
    await desk.locator('[data-diag-tab="tariff"]').click()
    await desk.locator('[data-diag-sku="socket-wrench-set"]').click()
    await expect(desk.locator('[data-diag-cell="seller-benefit"]')).toContainText('+US$228.00')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1440)

    // Mobile 390px check
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(desk).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    expect(
      await page.evaluate(
        () => document.querySelectorAll('[id]').length === new Set([...document.querySelectorAll('[id]')].map((x) => x.id)).size
      )
    ).toBe(true)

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
