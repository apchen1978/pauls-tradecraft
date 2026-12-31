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
    await desk.locator('[data-diag-more] > summary').click()

    // SITE_RULES + Codex financial wording audit
    const initialText = await desk.innerText()
    expect(initialText).not.toMatch(/老闆|虛構|淨貢獻|紙上毛利|淨毛利率|預估淨利|免計入關稅基數/)
    expect(initialText).toContain('負責人')
    expect(initialText).toContain('預估邊際貢獻')
    expect(initialText).toContain('調整後邊際貢獻率')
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
      const tabs = page.locator('#diagnosticEngine .diag-tabs')
      await page.locator('[data-diag-more] > summary').click()
      await tabs.locator('[data-diag-tab="reorder"]').click()
      await expect(page.locator('[data-diag-reorder-pair]').first()).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
      await tabs.locator('[data-diag-tab="connectors"]').click()
      await expect(page.locator('[data-diag-paste-area]')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
    }
    expect(errors).toEqual([])
  })

  test('Round 4 guardrails (zh & en): orderDate anomalies never erase 89-day RED overdue, and cross-sell rejects stitched peers, placeholder specs & specGroup conflicts', async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/prototype/trade-radar/?lang=zh&mode=engine')
    const desk = page.locator('#diagnosticEngine')
    await expect(desk).toBeVisible()
    await desk.locator('[data-diag-more] > summary').click()

    // Import orders with:
    // - b-t: 2 clean historical POs (2026-06-02 -> 2026-08-01 => 60d cycle => 89d overdue on 2026-12-28!)
    // - PO-BAD-AFTER: orderDate 2026-12-20 > shipDate 2026-10-15 (must quarantine, NOT erase 89d RED!)
    // - PO-BAD-CONF: conflicting orderDate 2026-12-10 vs 2026-12-20 on same buyer/PO (must quarantine!)
    // - b-pa (SME peer) has placeholder specNotes 'TBD' & b-pb (big-box whale) has valid specNotes (must NOT stitch!)
    // - b-pc (SME peer) has conflicting specGroup 'WRONG-GROUP' (must downgrade to lead_to_verify!)
    await desk.locator('[data-diag-tab="connectors"]').click()
    const ordersCsv = [
      'orderId,orderDate,lineNo,shipmentId,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
      'PO-1,2026-06-02,1,,b-t,Overdue89 Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-06-12,400,28,72-tooth CR-V',
      'PO-2,2026-08-01,1,,b-t,Overdue89 Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-08-12,400,28,72-tooth CR-V',
      'PO-BAD-AFTER,2026-12-20,1,,b-t,Overdue89 Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-10-15,400,28,bad orderDate',
      'PO-BAD-CONF,2026-12-10,1,,b-t,Overdue89 Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-12-25,200,28,conf 1',
      'PO-BAD-CONF,2026-12-20,2,,b-t,Overdue89 Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-12-25,200,28,conf 2',
      'PO-PA,2026-08-20,1,,b-pa,SME Placeholder Peer,ss-self-tapping-screws,SS Screws,304SS-Fasteners-Pro,2026-09-01,500,18.5,TBD',
      'PO-PB,2026-08-20,1,,b-pb,Whale Spec Peer,ss-self-tapping-screws,SS Screws,304SS-Fasteners-Pro,2026-09-02,5000,17.0,AISI 304 passivated 500h',
      'PO-PC,2026-08-20,1,,b-pc,Conflict Group Peer,bathroom-faucet,Bathroom Faucet,WRONG-GROUP,2026-09-03,300,46.0,CUPC certified brass',
    ].join('\n')
    await desk.locator('[data-diag-paste-area]').fill(ordersCsv)
    await desk.locator('[data-diag-apply-paste]').click()

    await expect(desk.locator('[data-diag-date-anomalies]')).toContainText('PO-BAD-AFTER')
    await expect(desk.locator('[data-diag-date-anomalies]')).toContainText('PO-BAD-CONF')

    const buyersCsv = [
      'buyerId,companyAlias,region,channelRole,chinaImportSharePct,chinaImportTrend,estAnnualContainers,avgReorderCycleDays,categoryOverlapPct,priceTolerance,skuTags,specGroups',
      'b-t,Overdue89 Supply,US Midwest,regional_wholesaler,68,declining,10,60,92,high,socket-wrench-set|ss-self-tapping-screws|bathroom-faucet,CRV-HandTools-Pro|304SS-Fasteners-Pro|CUPC-Brass-Plumbing',
      'b-pa,SME Placeholder Peer,US West,pro_contractor_supply,65,declining,8,45,88,high,ss-self-tapping-screws,304SS-Fasteners-Pro',
      'b-pb,Whale Spec Peer,US National,national_big_box,80,declining,68,30,85,low,ss-self-tapping-screws,304SS-Fasteners-Pro',
      'b-pc,Conflict Group Peer,US South,hardware_distributor,60,declining,12,75,90,medium,bathroom-faucet,CUPC-Brass-Plumbing',
    ].join('\n')
    await desk.locator('[data-diag-paste-area]').fill(buyersCsv)
    await desk.locator('[data-diag-apply-paste]').click()

    await desk.locator('[data-diag-tab="reorder"]').click()
    await desk.locator('[data-diag-ref-date]').fill('2026-12-28')
    await desk.locator('[data-diag-ref-date]').dispatchEvent('change')

    // ZH verification: 89-day RED overdue preserved + date anomalies banner + ZERO qualified cross-sell cards
    const row89 = desk.locator('[data-diag-reorder-pair="b-t::socket-wrench-set"]')
    await expect(row89).toHaveClass(/diag-reorder-row--red/)
    await expect(row89.locator('[data-diag-overdue]')).toHaveText('+89 天')
    await expect(desk.locator('[data-diag-date-anomalies]')).toBeVisible()
    await expect(desk.locator('[data-diag-cross-tier="qualified"]')).toHaveCount(0)
    await expect(desk.locator('[data-diag-cross-tier="lead_to_verify"]')).toHaveCount(2)

    // Switch to EN and verify bilingual parity!
    await page.locator('#language').click()
    await expect(row89.locator('[data-diag-overdue]')).toHaveText('+89d')
    await expect(desk.locator('[data-diag-date-anomalies]')).toContainText('Order Date Consistency Anomaly')
    await expect(desk.locator('[data-diag-cross-tier="qualified"]')).toHaveCount(0)
    await expect(desk.locator('[data-diag-cross-tier="lead_to_verify"]')).toHaveCount(2)
    expect(errors).toEqual([])
  })

  test('Round 5 mixed 5-row PO-first counter-example (zh & en @ 2026-06-01): PO=2, Qty=200, Cycle=31d, Overdue=89d RED', async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/prototype/trade-radar/?lang=zh&mode=engine')
    const desk = page.locator('#diagnosticEngine')
    await expect(desk).toBeVisible()
    await desk.locator('[data-diag-more] > summary').click()

    await desk.locator('[data-diag-tab="connectors"]').click()
    const mixed5Csv = [
      'orderId,orderDate,lineNo,shipmentId,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
      'PO-1,2026-01-01,1,,b-mix,MixedEdge Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-01-05,100,28,72-tooth CR-V',
      'PO-2,2026-02-01,1,,b-mix,MixedEdge Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-02-05,100,28,72-tooth CR-V',
      'PO-3,2026-05-20,1,,b-mix,MixedEdge Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-05-01,50,28,anomalous orderDate',
      'PO-3,2026-05-01,2,,b-mix,MixedEdge Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-05-10,50,28,sibling conflict',
      'PO-3,,3,,b-mix,MixedEdge Supply,socket-wrench-set,Socket Wrench Set,CRV-HandTools-Pro,2026-05-15,50,28,sibling blank',
    ].join('\n')
    await desk.locator('[data-diag-paste-area]').fill(mixed5Csv)
    await desk.locator('[data-diag-apply-paste]').click()

    await expect(desk.locator('[data-diag-date-anomalies]')).toContainText('PO-3')
    await expect(desk.locator('[data-diag-date-anomalies]')).toContainText('2026-05-01 vs 2026-05-20')

    await desk.locator('[data-diag-tab="reorder"]').click()
    await desk.locator('[data-diag-ref-date]').fill('2026-06-01')
    await desk.locator('[data-diag-ref-date]').dispatchEvent('change')

    // ZH checks: PO=2, Qty=200, Cycle=31d, Overdue=89d RED
    const row = desk.locator('[data-diag-reorder-pair="b-mix::socket-wrench-set"]')
    await expect(row).toHaveClass(/diag-reorder-row--red/)
    await expect(row).toContainText('累計 200')
    await expect(row.locator('[data-diag-cycle]')).toContainText('31 天')
    await expect(row.locator('[data-diag-cycle]')).toContainText('2 張 PO')
    await expect(row.locator('[data-diag-overdue]')).toHaveText('+89 天')
    await expect(desk.locator('[data-diag-kpi="overdue"]')).toHaveText('1')

    // Switch to EN and verify identical metrics + bilingual anomaly banner
    await page.locator('#language').click()
    await expect(row).toContainText('Qty 200')
    await expect(row.locator('[data-diag-cycle]')).toContainText('31d')
    await expect(row.locator('[data-diag-cycle]')).toContainText('2 PO(s)')
    await expect(row.locator('[data-diag-overdue]')).toHaveText('+89d')
    await expect(desk.locator('[data-diag-date-anomalies]')).toContainText('entire PO: 3 lines quarantined')
    expect(errors).toEqual([])
  })

  for (const lang of ['zh', 'en']) {
    for (const width of [390, 1440]) {
      test(`P12 Batch 2 Cross-Industry (Hardware <-> UAE Wallpaper) from homepage, reserve math, isolation, share & reset · ${width} ${lang}`, async ({ page, context }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write'])
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))
        page.on('console', (m) => {
          if (m.type() === 'error') errors.push(m.text())
        })

        const zh = lang === 'zh'
        const height = width === 390 ? 844 : 900
        await page.setViewportSize({ width, height })

        // 1. Enter from homepage -> TradeRadar -> Diagnostic Engine
        await page.goto(`/?lang=${lang}`)
        await page.locator('#trade-radar a').first().click()
        await page.waitForURL(/\/prototype\/trade-radar\//)
        if (width === 390) {
          await page.locator('#easyMore [data-open-diagnostic]').click()
        } else {
          await page.locator('#diagnosticHero').click()
        }

        const desk = page.locator('#diagnosticEngine')
        await expect(desk).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

        // 2. Verify Hardware default + quick single-term FX toggle + collapsible first-time guide
        await expect(desk.locator('[data-diag-kpi="margin"]')).toHaveText('17.21%')
        const full = desk.locator('[data-diag-more] > summary')
        await expect(full).toBeVisible()
        await expect(desk.locator('.diag-tabs')).toBeHidden()
        await expect(desk.locator('[data-diag-order-value]')).toContainText('US$')
        const initialAmount = await desk.locator('[data-diag-order-value]').innerText()
        await expect(desk.locator('[data-diag-first-time]')).not.toHaveAttribute('open', '')
        await desk.locator('[data-diag-first-time] summary').click()
        await expect(desk.locator('[data-diag-first-time]')).toHaveAttribute('open', '')
        await desk.locator('[data-diag-quick-fx="29.5"]').click()
        await expect(desk.locator('[data-diag-kpi="margin"]')).toHaveText('12.77%')
        await expect(desk.locator('.diag-quick-diff')).toContainText('12.77%')
        await expect(desk.locator('[data-diag-order-value]')).not.toHaveText(initialAmount)
        await expect(desk.locator('.diag-tabs')).toBeHidden()
        await full.press('Enter')
        await expect(desk.locator('.diag-tabs')).toBeVisible()
        await desk.locator('[data-diag-quick-card="hardware-us"] [data-diag-reset-all]').click()
        await expect(desk.locator('[data-diag-kpi="margin"]')).toHaveText('17.21%')

        // 3. Switch to UAE Wallpaper & Building Materials (wallpaper-ae)
        await desk.locator('[data-diag-industry="wallpaper-ae"]').click()
        await expect(desk.locator('[data-diag-quick-card="wallpaper-ae"]')).toBeVisible()
        expect(page.url()).toContain('industry=wallpaper-ae')
        await expect(desk.locator('.diag-tabs')).toBeVisible()
        await full.click()
        await expect(desk.locator('.diag-kpi-grid')).toBeHidden()
        await desk.locator('[data-diag-reserve-mode="buyer_commits"]').click()
        await expect(desk.locator('[data-diag-wp-quick-tieup]')).toContainText('US$0.00')
        await expect(desk.locator('[data-diag-wp-quick-rev]')).toContainText('US$3,300.00')
        await desk.locator('[data-diag-reserve-mode="supplier_holds"]').click()
        await expect(desk.locator('[data-diag-wp-quick-tieup]')).toContainText('US$180.00')
        await expect(desk.locator('[data-diag-wp-quick-rev]')).toContainText('US$3,000.00')
        await full.press('Space')
        await expect(desk.locator('.diag-kpi-grid')).toBeVisible()

        // US-only assumptions MUST NOT appear in UAE Wallpaper mode
        const wpText = await desk.innerText()
        expect(wpText).not.toMatch(/301 \/ 232|19 U\.S\.C\.|海外倉後段服務|反傾銷|Anti-dumping|containers\/yr/i)
        expect(wpText).toContain(zh ? '直米' : 'linear m')
        expect(wpText).toContain('5%')

        // Exact hand-verifiable math: 100 base + 10 reserve @ US$30 / US$18
        await expect(desk.locator('[data-diag-wp-cell="bc-outlay"]')).toContainText('US$1,980.00')
        await expect(desk.locator('[data-diag-wp-cell="sh-outlay"]')).toContainText('US$1,980.00')
        await expect(desk.locator('[data-diag-wp-cell="bc-revenue"]')).toContainText('US$3,300.00')
        await expect(desk.locator('[data-diag-wp-cell="sh-revenue"]')).toContainText('US$3,000.00')
        await expect(desk.locator('[data-diag-wp-cell="rev-gap"]')).toContainText('US$300.00')
        await expect(desk.locator('[data-diag-wp-cell="sh-contrib"]')).toContainText('US$1,200.00')
        await expect(desk.locator('[data-diag-wp-cell="sh-tieup"]')).toContainText('US$180.00')
        await expect(desk.locator('[data-diag-wp-cell="sh-cash"]')).toContainText('US$1,020.00')
        await expect(desk.locator('[data-diag-kpi="margin"]')).toHaveText('US$3,000.00')
        await expect(desk.locator('[data-diag-kpi="reserve"]')).toHaveText('US$180.00')

        // Toggle Option A (Buyer Commits All) -> US$3,300.00 revenue & US$0.00 tie-up
        await desk.locator('[data-diag-reserve-mode="buyer_commits"]').click()
        await expect(desk.locator('[data-diag-kpi="margin"]')).toHaveText('US$3,300.00')
        await expect(desk.locator('[data-diag-kpi="reserve"]')).toHaveText('US$0.00')

        // Quantity validation rejects 0 rolls cleanly without crashing
        await desk.locator('[data-diag-wp-field="baseOrderQty"]').fill('0')
        await desk.locator('[data-diag-wp-field="baseOrderQty"]').dispatchEvent('change')
        await expect(desk.locator('[data-diag-wp-error]')).toBeVisible()
        await full.click()
        await expect(desk.locator('.diag-brief-warning')).toBeVisible()
        await full.click()
        await expect(desk.locator('[data-diag-kpi="margin"]')).toHaveText('US$3,300.00')

        // Reset restores Option B defaults
        await desk.locator('.diag-header [data-diag-reset-all]').click()
        await expect(desk.locator('[data-diag-kpi="margin"]')).toHaveText('US$3,000.00')
        await expect(desk.locator('[data-diag-kpi="reserve"]')).toHaveText('US$180.00')
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

        // 4. Tab 2: UAE Buyers in rolls/yr (over-cap excluded, incomplete paused)
        await desk.locator('[data-diag-tab="buyers"]').click()
        await expect(desk.locator('[data-diag-buyer-id="ae-b4"]')).toHaveClass(/is-whale/)
        await expect(desk.locator('[data-diag-buyer-id="ae-b5"]')).toHaveClass(/is-incomplete/)
        await expect(desk.locator('[data-diag-missing-fields="ae-b5"]')).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

        // 5. Tab 3: Project-based buyer displays milestone tracking (never fake fixed cycle), 390px no overflow
        await desk.locator('[data-diag-tab="reorder"]').click()
        await expect(desk.locator('[data-diag-project-milestone]')).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

        // 6. Tab 4: Cross-industry import isolation (import wallpaper CSV -> switch back to Hardware -> zero bleed!)
        await desk.locator('[data-diag-tab="connectors"]').click()
        await desk.locator('[data-diag-load-sample-csv]').click()
        await expect(desk.locator('[data-diag-source="orders"]')).toContainText(zh ? '本機匯入' : 'Local CSV')
        await expect(desk.locator('[data-diag-source="buyers"]')).toContainText(zh ? '尚未匯入' : 'Not imported')
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

        // Switch back to Hardware -> Hardware retains its own built-in demo & exact 17.21% / 3 overdue
        await desk.locator('[data-diag-industry="hardware-us"]').click()
        await expect(desk.locator('[data-diag-kpi="margin"]')).toHaveText('17.21%')
        await expect(desk.locator('[data-diag-kpi="overdue"]')).toHaveText('3')
        await expect(desk.locator('[data-diag-source="orders"]')).toContainText(zh ? '內建範例' : 'Built-in Demo')

        // 7. Switch back to Wallpaper, copy Share URL, reopen cleanly directly into UAE Wallpaper
        await desk.locator('[data-diag-industry="wallpaper-ae"]').click()
        await page.locator('#share').click()
        const shared = await page.evaluate(() => navigator.clipboard.readText())
        expect(shared).toContain(`lang=${lang}`)
        expect(shared).toContain('mode=engine')
        expect(shared).toContain('industry=wallpaper-ae')

        await page.goto(shared)
        await expect(desk).toBeVisible()
        await expect(desk.locator('[data-diag-industry="wallpaper-ae"]')).toHaveAttribute('aria-pressed', 'true')
        await expect(desk.locator('[data-diag-kpi="margin"]')).toHaveText('US$3,000.00')
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

        expect(errors).toEqual([])
      })
    }
  }

  test('P12 Batch 2 Codex Round 1 guardrails: async cross-industry file-import race (orders & buyers), per-industry reset isolation, roll dimension bounds, clean wallpaper copy, and keyboard focus restoration', async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })

    // Simulate slow File.prototype.text() to reproduce async cross-industry import race deterministically
    await page.addInitScript(() => {
      const origText = File.prototype.text
      File.prototype.text = function delayedText() {
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            origText.call(this).then(resolve, reject)
          }, 300)
        })
      }
    })

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/prototype/trade-radar/?lang=zh&mode=engine')
    const desk = page.locator('#diagnosticEngine')
    await expect(desk).toBeVisible()
    await desk.locator('[data-diag-more] > summary').click()

    // --- 1. P1: Bidirectional async file-import race (Wallpaper Orders -> Hardware, then Hardware Buyers -> Wallpaper) ---
    await desk.locator('[data-diag-industry="wallpaper-ae"]').click()
    await desk.locator('[data-diag-tab="connectors"]').click()

    const wpOrderCsv = [
      'orderId,orderDate,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
      'AE-RACE-1,2026-07-01,ae-race-b1,Race Wallpaper Co.,ae-nonwoven-project-roll,Non-Woven Project Wallpaper,UAE-NonWoven-53cm-Project,2026-07-10,110,30,53cm x 10m race test',
    ].join('\n')

    await desk.locator('[data-diag-file-input]').setInputFiles({
      name: 'wp-orders-race.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(wpOrderCsv, 'utf8'),
    })
    // Immediately switch to Hardware BEFORE delayed file.text() resolves!
    await desk.locator('[data-diag-industry="hardware-us"]').click()
    await page.waitForTimeout(550)

    // Hardware MUST stay on its own mock orders (zero wallpaper bleed!)
    await desk.locator('[data-diag-tab="reorder"]').click()
    await expect(desk.locator('.diag-panel')).not.toContainText('Race Wallpaper Co.')
    await expect(desk.locator('.diag-panel')).toContainText('Heartland Tool Supply')
    await expect(desk.locator('[data-diag-kpi="overdue"]')).toHaveText('3')

    // Switching back to Wallpaper shows the async-imported Wallpaper order cleanly inside Wallpaper!
    await desk.locator('[data-diag-industry="wallpaper-ae"]').click()
    await expect(desk.locator('.diag-panel')).toContainText('Race Wallpaper Co.')
    await desk.locator('[data-diag-tab="connectors"]').click()
    await desk.locator('[data-diag-reset-mock]').click()

    // Reverse direction: start slow Hardware Buyers upload, immediately switch to Wallpaper!
    await desk.locator('[data-diag-industry="hardware-us"]').click()
    await desk.locator('[data-diag-tab="connectors"]').click()
    const hwBuyerCsv = [
      'buyerId,companyAlias,region,channelRole,chinaImportSharePct,chinaImportTrend,estAnnualContainers,avgReorderCycleDays,categoryOverlapPct,priceTolerance,skuTags,specGroups',
      'hw-race-b1,Race Hardware Supply,US Midwest,regional_wholesaler,70,declining,10,60,92,high,socket-wrench-set,CRV-HandTools-Pro',
    ].join('\n')
    await desk.locator('[data-diag-file-input]').setInputFiles({
      name: 'hw-buyers-race.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(hwBuyerCsv, 'utf8'),
    })
    await desk.locator('[data-diag-industry="wallpaper-ae"]').click()
    await page.waitForTimeout(550)

    // Wallpaper Buyers MUST stay clean (zero hardware buyer bleed!)
    await desk.locator('[data-diag-tab="buyers"]').click()
    await expect(desk.locator('.diag-panel')).not.toContainText('Race Hardware Supply')
    await expect(desk.locator('.diag-panel')).toContainText('Saffron Arch Interiors')

    // Switching back to Hardware shows the async-imported Hardware buyer cleanly inside Hardware!
    await desk.locator('[data-diag-industry="hardware-us"]').click()
    await expect(desk.locator('.diag-panel')).toContainText('Race Hardware Supply')
    await desk.locator('[data-diag-tab="connectors"]').click()
    await desk.locator('[data-diag-reset-mock]').click()

    // --- 2. P1: Per-industry Reset isolation (Wallpaper cap 1200 survives Hardware reset & vice versa) ---
    await desk.locator('[data-diag-industry="wallpaper-ae"]').click()
    await desk.locator('[data-diag-tab="buyers"]').click()
    await desk.locator('[data-diag-wp-threshold="maxAnnualRolls"]').fill('1200')
    await desk.locator('[data-diag-wp-threshold="maxAnnualRolls"]').dispatchEvent('input')
    await desk.locator('[data-diag-threshold="minContributionRatePct"]').fill('25')
    await desk.locator('[data-diag-threshold="minContributionRatePct"]').dispatchEvent('input')
    await expect(desk.locator('[data-diag-kpi="topBuyer"]')).toHaveText('無符合條件')

    await desk.locator('[data-diag-industry="hardware-us"]').click()
    await desk.locator('.diag-header [data-diag-reset-all]').click()
    await expect(desk.locator('[data-diag-threshold="maxAnnualContainers"]')).toHaveValue('24')
    await expect(desk.locator('#fullFloor')).toHaveValue('15')
    await expect(desk.locator('#fullTarget')).toHaveValue('18')

    await desk.locator('[data-diag-industry="wallpaper-ae"]').click()
    await expect(desk.locator('[data-diag-wp-threshold="maxAnnualRolls"]')).toHaveValue('1200')
    await expect(desk.locator('[data-diag-threshold="minContributionRatePct"]')).toHaveValue('25')
    await expect(desk.locator('[data-diag-kpi="topBuyer"]')).toHaveText('無符合條件')

    // Restore Wallpaper and verify clean copy (P2: zero hardware/container wording on Wallpaper Buyers tab in ZH & EN)
    await desk.locator('.diag-header [data-diag-reset-all]').click()
    await expect(desk.locator('[data-diag-wp-threshold="maxAnnualRolls"]')).toHaveValue('5000')
    await expect(desk.locator('.diag-panel')).not.toContainText(/五金|櫃數|containers/i)
    await page.locator('#language').click()
    await expect(desk.locator('.diag-panel')).not.toContainText(/hardware|containers/i)
    await page.locator('#language').click()

    // --- 3. P2: Unified roll width/length bounds (10..300 cm, 1..100 m) retain previous valid value ---
    await desk.locator('[data-diag-tab="tariff"]').click()
    const widthInput = desk.locator('[data-diag-wp-field="rollWidthCm"]')
    const lengthInput = desk.locator('[data-diag-wp-field="rollLengthM"]')

    await widthInput.fill('301')
    await widthInput.dispatchEvent('change')
    await expect(desk.locator('[data-diag-wp-error]')).toBeVisible()
    await expect(widthInput).toHaveValue('53')

    await widthInput.fill('9')
    await widthInput.dispatchEvent('change')
    await expect(desk.locator('[data-diag-wp-error]')).toBeVisible()
    await expect(widthInput).toHaveValue('53')

    await widthInput.fill('300')
    await widthInput.dispatchEvent('change')
    await expect(desk.locator('[data-diag-wp-error]')).toHaveCount(0)
    await expect(widthInput).toHaveValue('300')

    await lengthInput.fill('101')
    await lengthInput.dispatchEvent('change')
    await expect(desk.locator('[data-diag-wp-error]')).toBeVisible()
    await expect(lengthInput).toHaveValue('10')

    await lengthInput.fill('0.5')
    await lengthInput.dispatchEvent('change')
    await expect(desk.locator('[data-diag-wp-error]')).toBeVisible()
    await expect(lengthInput).toHaveValue('10')

    await lengthInput.fill('100')
    await lengthInput.dispatchEvent('change')
    await expect(desk.locator('[data-diag-wp-error]')).toHaveCount(0)
    await expect(lengthInput).toHaveValue('100')

    // --- 4. P2: Keyboard focus restoration on Reset & Tab switching + Tab / Shift+Tab navigation ---
    const headerReset = desk.locator('.diag-header [data-diag-reset-all]')
    await headerReset.focus()
    await page.keyboard.press('Enter')
    expect(await page.evaluate(() => document.activeElement?.getAttribute('data-diag-reset-all'))).toBe('')
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.diag-header')))).toBe(true)

    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement?.hasAttribute('data-diag-exit'))).toBe(true)
    await page.keyboard.press('Shift+Tab')
    expect(await page.evaluate(() => document.activeElement?.hasAttribute('data-diag-reset-all'))).toBe(true)

    const buyersTab = desk.locator('[data-diag-tab="buyers"]')
    await buyersTab.focus()
    await page.keyboard.press('Enter')
    expect(await page.evaluate(() => document.activeElement?.getAttribute('data-diag-tab'))).toBe('buyers')

    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement?.getAttribute('data-diag-tab'))).toBe('reorder')
    await page.keyboard.press('Shift+Tab')
    expect(await page.evaluate(() => document.activeElement?.getAttribute('data-diag-tab'))).toBe('buyers')

    expect(errors).toEqual([])
  })

  test('P12 Batch 2 Codex Round 2 guardrails: same-industry async import ordering (stale A never overwrites B, reset invalidates pending A, buyers & orders coexist)', async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })

    // Deterministic per-filename delay on File.prototype.text()
    await page.addInitScript(() => {
      const origText = File.prototype.text
      File.prototype.text = function delayedByName() {
        const delayMs = this.name.includes('slow-') ? 400 : 30
        return new Promise((resolve, reject) => {
          setTimeout(() => {
            origText.call(this).then(resolve, reject)
          }, delayMs)
        })
      }
    })

    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/prototype/trade-radar/?lang=zh&mode=engine&industry=wallpaper-ae')
    const desk = page.locator('#diagnosticEngine')
    await expect(desk).toBeVisible()
    await desk.locator('[data-diag-more] > summary').click()
    await desk.locator('[data-diag-tab="connectors"]').click()

    // --- 1. Counter-example 1: Slow old orders A starts before fast new orders B -> B MUST stay, A MUST NOT overwrite B ---
    const oldOrdersCsv = [
      'orderId,orderDate,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
      'AE-OLD-A,2026-06-01,ae-old,Old Order A Co.,ae-nonwoven-project-roll,Non-Woven Project Wallpaper,UAE-NonWoven-53cm-Project,2026-06-15,100,30,53cm x 10m old A',
    ].join('\n')
    const newOrdersCsv = [
      'orderId,orderDate,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
      'AE-NEW-B,2026-09-01,ae-new,New Order B Co.,ae-nonwoven-project-roll,Non-Woven Project Wallpaper,UAE-NonWoven-53cm-Project,2026-09-15,150,30,53cm x 10m new B',
    ].join('\n')

    await desk.locator('[data-diag-file-input]').setInputFiles({
      name: 'slow-orders-a.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(oldOrdersCsv, 'utf8'),
    })
    await desk.locator('[data-diag-file-input]').setInputFiles({
      name: 'fast-orders-b.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(newOrdersCsv, 'utf8'),
    })

    // Wait until both fast B (30ms) and slow A (400ms) have resolved
    await page.waitForTimeout(700)
    await desk.locator('[data-diag-tab="reorder"]').click()
    await expect(desk.locator('.diag-panel')).toContainText('New Order B Co.')
    await expect(desk.locator('.diag-panel')).not.toContainText('Old Order A Co.')

    // --- 2. Counter-example 2: Slow orders A starts, user clicks "還原內建範例" before A finishes -> stays on built-in demo ---
    await desk.locator('[data-diag-tab="connectors"]').click()
    await desk.locator('[data-diag-file-input]').setInputFiles({
      name: 'slow-orders-reset.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(oldOrdersCsv, 'utf8'),
    })
    await desk.locator('[data-diag-reset-mock]').click()
    await expect(desk.locator('[data-diag-source="orders"]')).toContainText('內建範例')

    // Wait past the slow file delay to confirm A never resurrects local-import mode
    await page.waitForTimeout(700)
    await expect(desk.locator('[data-diag-source="orders"]')).toContainText('內建範例')
    await desk.locator('[data-diag-tab="reorder"]').click()
    await expect(desk.locator('.diag-panel')).toContainText('Saffron Arch Interiors')
    await expect(desk.locator('.diag-panel')).not.toContainText('Old Order A Co.')

    // --- 3. Normal coexistence: slow Buyers A + fast Orders B MUST NOT cancel each other ---
    await desk.locator('[data-diag-tab="connectors"]').click()
    const buyersACsv = [
      'buyerId,companyAlias,region,channelRole,switchingPressurePct,supplyFitTrend,estAnnualRolls,specMatchPct,priceTolerance,cadenceType,skuTags,specGroups',
      'ae-co-b1,Coexist Decor LLC,Dubai,regional_decor_distributor,76,active,2200,92,high,recurring,ae-nonwoven-project-roll,UAE-NonWoven-53cm-Project',
    ].join('\n')
    const ordersBCsv = [
      'orderId,orderDate,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes',
      'AE-CO-1,2026-08-01,ae-co-b1,Coexist Decor LLC,ae-nonwoven-project-roll,Non-Woven Project Wallpaper,UAE-NonWoven-53cm-Project,2026-08-15,120,30,53cm x 10m coexist',
    ].join('\n')

    await desk.locator('[data-diag-file-input]').setInputFiles({
      name: 'slow-buyers-a.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(buyersACsv, 'utf8'),
    })
    await desk.locator('[data-diag-file-input]').setInputFiles({
      name: 'fast-orders-b.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(ordersBCsv, 'utf8'),
    })

    await page.waitForTimeout(700)
    await expect(desk.locator('[data-diag-source="orders"]')).toContainText('本機匯入')
    await expect(desk.locator('[data-diag-source="buyers"]')).toContainText('本機匯入')

    await desk.locator('[data-diag-tab="buyers"]').click()
    await expect(desk.locator('.diag-panel')).toContainText('Coexist Decor LLC')
    await desk.locator('[data-diag-tab="reorder"]').click()
    await expect(desk.locator('.diag-panel')).toContainText('Coexist Decor LLC')

    expect(errors).toEqual([])
  })
})

const quickResults = {
  de: ['261.9 cm', '270.63 cm'],
  us: ['US$140', 'US$40'],
  sg: ['400', '0'],
  jp: ['450', '300'],
  uk: ['54', '47'],
  au: ['US$560', 'US$0'],
}

for (const width of [390, 1440]) for (const lang of ['zh', 'en']) {
  test(`Eight product checks from the homepage · ${width} ${lang}`, async ({ page, context }) => {
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    await page.goto('/?lang=' + lang)
    await page.locator('#trade-radar a').first().click()
    await page.locator(width === 390 ? '#easyMore [data-open-diagnostic]' : '#diagnosticHero').click()
    const desk = page.locator('#diagnosticEngine')
    const choose = id => desk.locator(`[data-diag-industry="${id}"]`)
    const covers = new Set()
    await expect(desk.locator('[data-diag-industry]')).toHaveCount(8)
    for (const id of ['hardware-us', 'wallpaper-ae', ...Object.keys(quickResults)]) {
      await choose(id).click()
      await expect(choose(id)).toBeFocused()
      const cover = desk.locator('.check-cover img')
      covers.add(await cover.evaluate(async img => { await img.decode(); return img.currentSrc }))
      const card = desk.locator(`[data-diag-quick-card="${id}"]`)
      await expect(card).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      if (!quickResults[id]) continue
      const [before, after] = quickResults[id]
      const result = card.locator('.check-result strong')
      await expect(result).toContainText(before)
      await expect(desk.locator('[data-diag-file-input], [data-diag-kpi], .diag-tabs')).toHaveCount(0)
      const other = card.locator('[data-choice="1"]')
      await other.press('Enter')
      await expect(other).toBeFocused()
      await expect(result).toContainText('→ ' + after)
      await expect(card.locator('.check-next')).toContainText(lang === 'zh' ? '下一步' : 'Next')
      await desk.locator('.diag-header [data-diag-reset-all]').click()
      await expect(card.locator('[data-choice="0"]')).toHaveAttribute('aria-pressed', 'true')
      await expect(result).toContainText(before)
      await expect(result.locator('s')).toHaveCount(0)
    }
    expect(covers.size).toBe(8)
    await page.locator('#share').click()
    const link = await page.evaluate(() => navigator.clipboard.readText())
    expect(new URL(link).searchParams.get('industry')).toBe('au')
    await page.goto(link)
    await expect(choose('au')).toHaveAttribute('aria-pressed', 'true')
    await page.locator('#language').click()
    await expect(desk.locator('.check-cover')).toContainText(lang === 'zh' ? 'Bottle' : '保溫瓶')
    await choose('hardware-us').click()
    await expect(desk.locator('[data-diag-kpi="margin"]')).toHaveText('17.21%')
    await desk.locator('[data-diag-exit]').click()
    await expect(desk).toBeHidden()
    await expect(page.locator('#markets')).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('Explicit radar picks open the corresponding check, including both US products', async ({ page }) => {
  await page.goto('/prototype/trade-radar/?lang=zh')
  const ids = ['wallpaper-ae', 'de', 'us', 'sg', 'jp', 'uk', 'au', 'hardware-us']
  for (const [index, id] of ids.entries()) {
    await page.locator(`#markets [data-market="${index}"]`).click()
    await page.locator('#diagnosticHero').click()
    await expect(page.locator('[data-diag-industry][aria-pressed="true"]')).toHaveAttribute('data-diag-industry', id)
    await expect(page.locator('.field-launch')).not.toBeVisible()
    await page.locator('[data-diag-exit]').click()
  }
})

test('Immediate edits preserve the disclosure state before the queued toggle event', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/prototype/trade-radar/?lang=zh&mode=engine&industry=wallpaper-ae')
  const details = page.locator('[data-diag-more]')
  await expect(details.locator(':scope > summary')).toBeVisible()
  // Reproduce both actions in the same browser task, without waiting for toggle.
  await details.evaluate(el => {
    el.querySelector('summary').click()
    const qty = el.querySelector('[data-diag-wp-field="baseOrderQty"]')
    qty.value = '0'
    qty.dispatchEvent(new Event('change', { bubbles: true }))
  })
  await expect(details).toHaveJSProperty('open', true)
  await expect(page.locator('[data-diag-wp-error]')).toBeVisible()
  await details.evaluate(el => {
    el.querySelector('summary').click()
    document.querySelector('[data-diag-reserve-mode="buyer_commits"]').click()
  })
  await expect(details).toHaveJSProperty('open', false)
  await expect(page.locator('.diag-brief-warning')).toBeVisible()
  await expect(page.locator('[data-diag-wp-quick-rev]')).toContainText('US$3,300.00')
})

for (const lang of ['zh', 'en']) {
  test(`Story labels, compact mode bar and wallpaper case entry · ${lang}`, async ({page,context}) => {
    const url = '/prototype/trade-radar/?lang=' + lang
    const widths = [1440,1180,1081,390]
    const resize = width => page.setViewportSize({width,height:width === 390 ? 844 : 900})
    const fit = async width => expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await resize(1440)
    await page.goto(url)
    await expect(page.locator('.story-count:visible')).toHaveText(lang === 'zh' ? '4 個故事' : '4 stories')
    await expect(page.locator('.story-door:visible')).toHaveCount(4)
    for(const link of await page.locator('.story-door').all()) await expect(link).toHaveAccessibleName(/看故事|read the story/)
    for(const width of widths){
      await resize(width)
      if(width > 390){
        const title = await page.locator('#hero h1').boundingBox()
        const controls = await page.locator('#hero .radar-actions').boundingBox()
        expect(controls.x).toBeGreaterThanOrEqual(title.x + title.width - 1)
        expect(controls.y).toBeLessThan(title.y + title.height)
        await expect(page.locator('#hero #guideOpen')).toBeInViewport({ratio:1})
      }else{
        await expect(page.locator('.story-count:visible')).toHaveCount(0)
        await expect(page.locator('.ans-ask dd')).toBeInViewport({ratio:1})
      }
      await fit(width)
    }
    await resize(1440)
    await page.goto(url+'&mode=engine&industry=wallpaper-ae')
    const pick = page.locator('.check-picker button')
    const link = page.locator('.wallpaper-case')
    await expect(pick).toHaveCount(8)
    await expect(link).toHaveAttribute('href','/prototype/wallpaper-seven-days/?lang='+lang)
    for(const width of widths){
      await resize(width)
      if(width > 390){
        expect(await pick.evaluateAll(els=>new Set(els.map(el=>el.offsetTop)).size)).toBe(1)
        for(const sel of ['.diag-quick-card h3','[data-diag-reserve-mode]','[data-diag-wp-quick-rev]','.diag-quick-diff p','.wallpaper-case','.diag-first-time summary','.diag-more > summary']){
          const items = page.locator(sel)
          expect(await items.count()).toBeGreaterThan(0)
          for(const item of await items.all())await expect(item).toBeInViewport({ratio:1})
        }
      }
      await fit(width)
    }
    await page.click('[data-diag-reserve-mode=buyer_commits]')
    const [story] = await Promise.all([context.waitForEvent('page'),link.click()])
    await expect(story).toHaveURL(new RegExp('/wallpaper-seven-days/[?]lang='+lang+'$'))
    await expect(story.locator('html')).toHaveAttribute('lang',lang==='zh'?'zh-Hant':'en')
    await expect(story.locator('h1')).toBeVisible()
    await story.close()
    await expect(page.locator('[data-diag-wp-quick-rev]')).toContainText('3,300.00')
    await page.click('[data-diag-industry=hardware-us]')
    await expect(link).toHaveCount(0)
  })
}

for(const [width,lang] of [[390,'zh'],[390,'en'],[1440,'zh'],[1440,'en']]){
  test(`Hardware quick FX: direction, custom rate, duty split and reset · ${width} ${lang}`,async({page})=>{
    await page.setViewportSize({width,height:width===390?844:900})
    await page.goto('/prototype/trade-radar/?mode=engine&industry=hardware-us&lang='+lang)
    const zh=lang==='zh'
    const quick=page.locator('[data-diag-quick-card="hardware-us"]')
    const field=quick.locator('[data-custom-fx]')
    const metric=quick.locator('.diag-quick-diff')
    const help=quick.locator('[data-fx-help]')
    const impact=quick.locator('.fx-impact')
    const factors=quick.locator('.fx-factors')
    const rate=page.locator('#diagFxRange')
    await expect(quick.locator('#fxPair')).toContainText('USD/TWD')
    await expect(impact).toContainText('32.0')
    await help.click()
    await expect(quick.locator('#fxHelp')).toBeVisible()
    await help.press('Escape')
    await expect(quick.locator('#fxHelp')).toBeHidden()
    await quick.locator('[data-diag-quick-fx="29.5"]').click()
    await expect(impact).toContainText(zh?'台幣升值':'Stronger TWD')
    await expect(impact).toContainText('7.8%')
    await expect(factors).toContainText('USD/TWD 29.5')
    await expect(factors).toContainText('50/50')
    await expect(metric).toContainText('17.21% → 12.77%')
    await expect(metric).toContainText('-4.44')
    await field.fill('31.37')
    await field.press('Enter')
    await expect(metric).toContainText('16.16%')
    await expect(rate).toHaveValue('31.37')
    await expect(quick.locator('[data-diag-quick-fx][aria-pressed=true]')).toHaveCount(0)
    await field.fill('0')
    await quick.locator('[data-apply-fx]').click()
    await expect(rate).toHaveValue('31.37')
    await expect(metric).toContainText('16.16%')
    await field.fill('33')
    await quick.locator('[data-apply-fx]').click()
    await expect(impact).toContainText(zh?'台幣貶值':'Weaker TWD')
    await expect(metric).toContainText('18.81%')
    await page.locator('[data-diag-more] > summary').click()
    await rate.fill('30.5')
    await expect(field).toHaveValue('30.5')
    await expect(metric).toContainText('14.63%')
    await expect(page.locator('.diag-kpi').first()).toHaveClass(/diag-kpi--red/)
    await page.locator('[data-diag-share="0"]').click()
    await expect(factors).toContainText('0/100')
    await quick.locator('[data-diag-reset-all]').click()
    await expect(rate).toHaveValue('32')
    await expect(field).toHaveValue('')
    await expect(factors).toContainText('50/50')
    await page.locator('[data-diag-industry="wallpaper-ae"]').click()
    await expect(field).toHaveCount(0)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}

for (const lang of ['zh','en']) for (const width of [390,1440]) {
  test(`Company target and floor change alerts without changing the quote · ${lang} ${width}`, async ({page}) => {
    const zh = lang === 'zh'
    await page.setViewportSize({width,height:width === 390 ? 844 : 900})
    await page.goto('/?lang=' + lang, {waitUntil:'domcontentloaded'})
    await page.locator('#trade-radar a').first().click()
    // On wide screens the header link is the one way in; the simple view repeats it only on phones.
    await page.locator(width === 390 ? '#easyMore [data-open-diagnostic]' : '#diagnosticHero').click()
    await page.locator('[data-diag-industry="hardware-us"]').click()
    const card = page.locator('[data-diag-quick-card="hardware-us"]')
    const field = card.locator('#companyFloor')
    const target = card.locator('#companyTarget')
    const full = page.locator('#fullFloor')
    const fullTarget = page.locator('#fullTarget')
    const result = card.locator('.floor-result')
    const alert = card.locator('.diag-quick-top .diag-pill')
    const apply = card.locator('[data-apply-floor]')
    const check = async (goal, floor, status, gap) => {
      await expect(target).toHaveValue(goal)
      await expect(field).toHaveValue(floor)
      await expect(fullTarget).toHaveValue(goal)
      await expect(full).toHaveValue(floor)
      await expect(card.locator('h3')).toContainText(goal + '%')
      await expect(alert).toHaveClass(new RegExp('pill--' + status))
      await expect(result).toContainText(gap)
      await expect(card.locator('.diag-quick-diff')).toContainText('17.21% → 17.21%')
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await check('18','15','yellow','0.79')
    for (const bad of ['', '-1', '81','15.555','18','19']) {
      await field.fill(bad)
      await apply.click()
      await expect(full).toHaveValue('15')
      await expect(alert).toHaveClass(/pill--yellow/)
    }
    await expect(card.locator('[role=alert]')).toContainText(zh ? '高於' : 'above')
    await field.fill('15')
    await target.fill('46')
    await apply.click()
    await expect(card.locator('[role=alert]')).toContainText('30')
    await expect(fullTarget).toHaveValue('18')
    await target.fill('17.21')
    await target.press('Enter')
    await check('17.21','15','green',zh ? '剛好達標' : 'Exactly on target')
    await target.fill('21')
    await field.fill('17.21')
    await apply.click()
    await check('21','17.21','yellow','3.79')
    await page.locator('[data-diag-more] > summary').click()
    await full.fill('18')
    await full.press('Enter')
    await check('21','18','red','0.79')
    await fullTarget.fill('20')
    await page.locator('.diag-thresholds [data-apply-floor]').click()
    await check('20','18','red','0.79')
    await card.locator('[data-diag-quick-fx="29.5"]').click()
    await expect(result).toContainText('5.23')
    await page.locator('[data-diag-industry="wallpaper-ae"]').click()
    await expect(field).toHaveCount(0)
    await expect(page.locator('[data-diag-threshold="minContributionRatePct"]')).toHaveValue('15')
    await page.locator('[data-diag-industry="hardware-us"]').click()
    await expect(field).toHaveValue('18')
    await expect(target).toHaveValue('20')
    await card.locator('[data-diag-reset-all]').click()
    await check('18','15','yellow','0.79')
  })
}

for (const lang of ['zh', 'en']) {
  test(`Service and reserve budgets leave approval with people · ${lang}`, async ({page}) => {
    await page.setViewportSize({width:390,height:844})
    await page.goto('/prototype/trade-radar/?mode=engine&industry=us&lang=' + lang)
    const card = page.locator('.diag-quick-card')
    const status = card.locator('[data-budget-status]')
    const form = card.locator('[data-budget-form]')
    const edit = () => card.locator('.product-budget summary').click()
    const apply = () => form.getByRole('button').click()
    const field = name => form.locator(`[name="${name}"]`)
    await expect(status).toContainText('140.00')
    await card.locator('[data-choice="1"]').click()
    await expect(status).toContainText('40.00')
    await edit()
    await field('limit').fill('1')
    await apply()
    await expect(form.getByRole('alert')).toBeVisible()
    await expect(status).toHaveAttribute('data-budget-status','green')
    await field('target').fill('0.5')
    await field('limit').fill('1.5')
    await field('extra').fill('1000')
    await field('extra').press('Enter')
    await expect(status).toHaveAttribute('data-budget-status','red')
    await expect(status).toContainText('1,040.00')
    await expect(card).toContainText(lang === 'zh' ? '自行扣款' : 'unilateral deductions')
    await page.locator('[data-diag-industry="wallpaper-ae"]').click()
    await page.locator('[data-diag-reserve-mode="supplier_holds"]').click()
    await expect(status).toHaveAttribute('data-budget-status','yellow')
    await expect(status).toContainText('1,800.00')
    await edit()
    await field('target').fill('4')
    await field('limit').fill('5')
    await apply()
    await expect(status).toHaveAttribute('data-budget-status','red')
    await page.locator('[data-diag-reserve-mode="buyer_commits"]').click()
    await expect(status).toHaveAttribute('data-budget-status','green')
    await expect(card).toContainText(lang === 'zh' ? '書面確認' : 'in writing')
    await page.locator('[data-diag-industry="us"]').click()
    await expect(status).toHaveAttribute('data-budget-status','red')
    await page.locator('.diag-header [data-diag-reset-all]').click()
    await expect(status).toContainText('140.00')
    await page.locator('[data-diag-industry="wallpaper-ae"]').click()
    await card.locator('[data-diag-reset-all]').click()
    await page.locator('[data-diag-more] > summary').click()
    const cost = page.locator('[data-diag-wp-field="unitMfgCostUsd"]')
    await cost.fill('0')
    await cost.press('Tab')
    await expect(status).toContainText(lang === 'zh' ? '填入製造成本' : 'Enter a production cost')
    await expect(status).not.toContainText(/NaN|Infinity/)
    await edit()
    await expect(field('target')).toHaveValue('0')
    await expect(field('limit')).toHaveValue('10')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  })
}

for (const lang of ['zh', 'en']) {
  test(`Confirmed volume, extra units and lid inventory have independent thresholds · ${lang}`, async ({page}) => {
    await page.setViewportSize({width:390, height:844})
    await page.goto('/prototype/trade-radar/?mode=engine&industry=sg&lang=' + lang)
    const card = page.locator('[data-diag-quick-card]')
    const field = name => card.locator(`[name="${name}"]`)
    const choose = index => card.locator(`[data-choice="${index}"]`).click()
    const product = id => page.locator(`[data-diag-industry="${id}"]`).click()
    const status = card.locator('[data-stock-status]')
    const check = color => expect(status).toHaveAttribute('data-stock-status', color)
    const apply = async (target, limit) => {
      await field('target').fill(target)
      await field('limit').fill(limit)
      await field('limit').press('Enter')
    }
    await check('red')
    await choose(1)
    await check('yellow')
    await choose(2)
    await check('green')
    await expect(card.locator('.check-next')).toContainText(lang === 'zh' ? '核准' : 'approval')
    await card.locator('summary').click()
    await apply('110','90')
    expect(await field('limit').evaluate(el => el.validity.rangeUnderflow)).toBe(true)
    await apply('110','110')
    await expect(card.getByRole('alert')).toBeVisible()
    await check('green')
    await apply('130','110')
    await check('yellow')
    await choose(1)
    await check('red')
    for (const [id, amount, exact, limit] of [['jp','50%', '50','10'], ['au','US$560','560','300']]) {
      await product(id)
      await check('red')
      await expect(card.locator('summary b')).toContainText(amount)
      await card.locator('summary').click()
      await apply('5','4')
      await expect(card.getByRole('alert')).toBeVisible()
      await check('red')
      await apply('5',exact)
      await check('yellow')
      await expect(card.locator('[data-apply-stock]')).toBeFocused()
      await apply(exact, String(Number(exact) + 1))
      await check('green')
      await choose(1)
      await check('green')
      await page.locator('.diag-header [data-diag-reset-all]').click()
      await expect(field('limit')).toHaveValue(limit)
      await expect(field('target')).toHaveValue('0')
      await check('red')
    }
    await product('sg')
    await page.locator('#language').click()
    await expect(field('target')).toHaveValue('130')
    await expect(field('limit')).toHaveValue('110')
    await check('red')
    await product('de')
    await expect(field('target')).toHaveValue('1')
    await expect(field('limit')).toHaveValue('2')
    await product('us')
    await expect(status).toHaveCount(0)
  })
}

for (const lang of ['zh', 'en']) {
  test(`Wash tolerance and dispatch buffer use opposite boundaries · ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/prototype/trade-radar/?mode=engine&industry=de&lang=' + lang)
    const card = page.locator('[data-diag-quick-card]')
    const result = card.locator('.check-result')
    const field = name => card.locator(`[name="${name}"]`)
    const check = color => expect(card.locator('[data-stock-status]')).toHaveAttribute('data-stock-status', color)
    const select = id => page.locator(`[data-diag-industry="${id}"]`).click()
    const choose = index => card.locator(`[data-choice="${index}"]`).click()
    const edit = () => card.locator('summary').click()
    const apply = async (target, limit) => {
      await field('target').fill(target)
      await field('limit').fill(limit)
      await field('limit').press('Enter')
    }
    await check('red')
    await expect(result).toContainText('261.9 cm')
    await expect(card.locator('summary')).toContainText('8.1 cm')
    await choose(1)
    await check('green')
    await expect(result).toContainText('270.63 cm')
    await expect(card.locator('.check-next')).toContainText(lang === 'zh' ? '書面' : 'written')
    await edit()
    await apply('0.63', '1.25')
    await expect(card.locator('summary')).toContainText('268.75–271.25')
    await check('green')
    await apply('0.3', '0.63')
    await check('yellow')
    await apply('0.3', '0.62')
    await check('red')
    await expect(card.locator('[data-apply-stock]')).toBeFocused()
    await apply('1', '1')
    await expect(card.getByRole('alert')).toBeVisible()
    await check('red')
    await select('uk')
    await check('red')
    await expect(result).toContainText('54')
    await choose(1)
    await check('yellow')
    await expect(result).toContainText('47')
    await expect(card.locator('.check-next')).toContainText(lang === 'zh' ? '核准' : 'approval')
    await edit()
    await apply('3','1')
    await check('green')
    await apply('5','3')
    await check('yellow')
    await apply('5','4')
    await check('red')
    await expect(card.locator('summary')).toContainText('46')
    await apply('2','4')
    await expect(card.getByRole('alert')).toBeVisible()
    await apply('5','-1')
    expect(await field('limit').evaluate(el => el.validity.rangeUnderflow)).toBe(true)
    await apply('5','0.5')
    expect(await field('limit').evaluate(el => el.validity.stepMismatch)).toBe(true)
    await page.locator('#language').click()
    await expect(field('limit')).toHaveValue('4')
    await select('de')
    await expect(field('limit')).toHaveValue('0.62')
    await page.locator('.diag-header [data-diag-reset-all]').click()
    await expect(field('target')).toHaveValue('1')
    await expect(field('limit')).toHaveValue('2')
    await select('uk')
    await expect(field('target')).toHaveValue('5')
    await expect(field('limit')).toHaveValue('4')
    await page.locator('.diag-header [data-diag-reset-all]').click()
    await expect(field('target')).toHaveValue('7')
    await expect(field('limit')).toHaveValue('0')
  })
}
