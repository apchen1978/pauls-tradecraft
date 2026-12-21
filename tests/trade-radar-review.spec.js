import { test, expect } from '@playwright/test'

test('Gemini handoff keeps new claims unverified and skips refuted entities',async({page})=>{
  await page.route('https://generativelanguage.googleapis.com/**',route=>{
    const item={company:'Sample only',country:'UAE',website:'https://test-fixture.ae',sourceUrls:['https://test-fixture.ae/shop'],identified:'Y',evidence:'Product listing in sample',firstQuestion:'Who approves a new product?'}
    const text=JSON.stringify([item,{...item,company:'Refuted entry',identified:'REFUTED'}])
    return route.fulfill({json:{candidates:[{content:{parts:[{text}]}}]}})
  })
  await page.goto('/prototype/trade-radar/?lang=en')
  await page.click('#apiBlueprintOpen')
  await page.click('[data-api-mode=byok]')
  await page.fill('#apiGeminiKey','mock-test')
  await page.click('#apiRunLive')
  await page.click('#rd-live')
  await expect(page.locator('#rd-list button')).toHaveCount(1)
  await expect(page.locator('#rd-list')).not.toContainText('Refuted entry')
  await expect(page.locator('#rd-checks input:checked')).toHaveCount(0)
  await expect(page.locator('#rd-source')).toContainText('check attribution')
})

for(const lang of ['zh','en'])test('Buyer review '+lang+' · merge, local exclusions, print and CSV',async({page})=>{
  await page.setViewportSize({width:lang==='zh'?390:1440,height:940})
  await page.goto('/prototype/trade-radar/?lang='+lang)
  const el=id=>page.locator('#'+id)
  await el('apiBlueprintOpen').click()
  await el('rd-open').click()
  const line='Test | UAE | https://fixture.invalid | distributor | catalogue | https://fixture.invalid/item | unknown | authority | Who buys?'
  await el('rd-raw').fill(line)
  await el('rd-load').click()
  await expect(el('rd-error')).not.toBeEmpty()
  const row=line.replaceAll('fixture.invalid','demo-fixture.ae')
  await el('rd-raw').fill([row,row.replace('/item','/second'),row.replaceAll('demo-fixture','prior').replace('Test','Known')].join('\n'))
  await el('rd-known').fill('prior.ae')
  await el('rd-load').click()
  await expect(page.locator('#rd-list button')).toHaveCount(1)
  await expect(page.locator('#rd-source a')).toHaveCount(2)
  await expect(page.locator('#rd-checks input').first()).toBeDisabled()
  await page.locator('#rd-source input').first().check()
  await el('rd-note').fill('=test')
  await page.locator('#rd-checks input').first().check()
  await expect(page.locator('#rd-checks input:checked')).toHaveCount(1)
  await el('rd-star').click()
  await el('rd-close').click()
  await el('rd-open').click()
  await expect(page.locator('#rd-checks input:checked')).toHaveCount(1)
  await expect(el('rd-star')).toContainText('★')
  const dl=page.waitForEvent('download')
  await el('rd-csv').click()
  const csv=await (await (await dl).createReadStream()).toArray()
  expect(Buffer.concat(csv).toString()).toContain("'=test")
  await page.evaluate(()=>{window.print=()=>{}})
  await el('rd-pdf').click()
  await expect(el('companyReport')).toContainText('Challenge This Lead')
  expect(await el('research').evaluate(n=>n.scrollWidth<=n.clientWidth)).toBe(true)
})

test('URL columns accept a single Markdown link using only the target URL and reject spoofed or invalid targets',async({page})=>{
  await page.goto('/prototype/trade-radar/?lang=zh')
  const el=id=>page.locator('#'+id)
  await el('apiBlueprintOpen').click()
  await el('rd-open').click()
  page.on('dialog',d=>d.accept())

  // Valid single Markdown link: resolves to actual target URL (including ?utm_source=chatgpt.com), ignores display text
  const mdRow='Sample Co | 日本 | [https://display-text-ignored.jp/](https://actual-target.jp/?utm_source=chatgpt.com) | 零售商（推測） | 入口方向：收供應商提案 | [官方頁](https://actual-target.jp/maker/?utm_source=chatgpt.com) | 未知 | 買斷與採購權待核 | 是否接受試單？'
  await el('rd-raw').fill(mdRow)
  await el('rd-load').click()
  await expect(el('rd-error')).toBeEmpty()
  await expect(page.locator('#rd-list button')).toHaveCount(1)
  await expect(page.locator('#rd-checks input:checked')).toHaveCount(0)
  await expect(page.locator('#rd-checks input:disabled')).toHaveCount(5)
  await expect(page.locator('#rd-source a').first()).toHaveAttribute('href','https://actual-target.jp/maker/?utm_source=chatgpt.com')

  // Reject counterexamples: display text looks valid HTTPS, actual target is invalid / HTTP / demo / multi-link
  const badRows=[
    'Spoof Invalid | 日本 | [https://looks-valid.jp/](https://fixture.invalid/home) | 零售商 | 線索 | https://looks-valid.jp/p | 未知 | 待核 | 問題？',
    'Spoof HTTP | 日本 | https://looks-valid.jp/ | 零售商 | 線索 | [https://looks-valid.jp/p](http://looks-valid.jp/p) | 未知 | 待核 | 問題？',
    'Spoof Demo | 日本 | https://looks-valid.jp/ | 零售商 | 線索 | [https://looks-valid.jp/p](https://demo.example/p) | 未知 | 待核 | 問題？',
    'Two Links | 日本 | [a](https://a.jp/) [b](https://b.jp/) | 零售商 | 線索 | https://a.jp/p | 未知 | 待核 | 問題？',
  ]
  await page.locator('#rd-in summary').click()
  for(const bad of badRows){
    await el('rd-raw').fill(bad)
    await el('rd-load').click()
    await expect(el('rd-error')).not.toBeEmpty()
  }
})
