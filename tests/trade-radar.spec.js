import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import { fullDesk } from './radar-full-desk.js'

test.use(fullDesk)

// The company panel has four tabs; these open the right one before a control inside it is used.
const openPane=(scope,name)=>scope.locator('#tab-'+name).click()
// Scoring lens, sort, filter and export sit under More.
async function openMore(page){
  const b=page.locator('#listMore')
  if(await b.getAttribute('aria-expanded')!=='true') await b.click()
}
async function openTerms(page){
  const d=page.locator('#terms')
  if(await d.isVisible()&&!await d.evaluate(x=>x.open)) await d.locator(':scope>summary').click()
}
async function openFilters(page){
  const f=page.locator('#filters')
  if(!await f.evaluate(d=>d.open)) await f.locator(':scope>summary').click()
}
async function openBrief(scope){
  await openPane(scope,'contact')
  if(!await scope.locator('.colleague details').evaluate(d=>d.open)) await scope.locator('.colleague summary').click()
}

for (const width of [1440,390]) for (const lang of ['zh','en']) {
  test(`TradeRadar search to local pool and CSV · ${width} ${lang}`, async({page,baseURL})=>{
    const issues=[]
    page.on('pageerror',e=>issues.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') issues.push(m.text()) })
    page.on('request',r=>{ if(!r.url().startsWith(baseURL) && !r.url().startsWith('blob:')) issues.push(r.url()) })
    await page.setViewportSize({width,height:width===390?844:960})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    const at=s=>page.locator(s)
    const mobile=width===390
    const open=async id=>{
      await at('[data-open="'+id+'"]').click()
      await expect(at('#company')).toBeVisible()
    }
    const fit=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await expect(at('#mode')).toContainText(lang==='zh'?'示範':'Demo')
    await expect(at('.lead')).toHaveCount(9)
    await fit()
    await expect(at('#markets button')).toHaveCount(8)
    await at('[data-market="3"]').click()
    await expect(at('.lead')).toHaveCount(9)
    await expect(at('#list')).toContainText('Quay Trail')
    await expect(at('#list')).toContainText(lang==='zh'?'企業禮贈品':'Corporate gifts')
    await fit()
    const pick = id => expect(at('.winner')).toHaveAttribute('data-pick',id)
    await pick('sg')
    await openTerms(page)
    await at('#moq').fill('101')
    await pick('ae')
    await openTerms(page)
    await at('#moq').fill('100')
    await at('#price').fill('7.01')
    await pick('ae')
    await openTerms(page)
    await at('#price').fill('7')
    await at('#days').fill('22')
    await pick('ae')
    await openTerms(page)
    await at('#days').fill('21')
    await pick('sg')
    await openTerms(page)
    await at('[data-example="1"]').click()
    await pick('ae')
    await openTerms(page)
    await at('[data-example="2"]').click()
    await pick('audit')
    await page.context().grantPermissions(['clipboard-read','clipboard-write'])
    await at('#packNext [data-na=copy-ask]').click()
    expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('BSCI')
    await openTerms(page)
    await at('#audit').selectOption('none')
    await pick('none')
    await expect(at('#packNext [data-na=copy-ask]')).toHaveCount(0)
    await openTerms(page)
    await at('#price').fill('')
    await expect(at('.winner')).toHaveCount(0)
    await openTerms(page)
    await at('#restore').click()
    await at('.limits summary').click()
    await at('#sg-cap').fill('6')
    await pick('ae')
    await at('#language').click()
    await pick('ae')
    await at('#language').click()
    await openTerms(page)
    await at('#restore').click()
    await pick('sg')
    await expect(at('#list')).toContainText('Quay Trail')
    await fit()
    await at('[data-market="2"]').click()
    await expect(at('#supplyDesk')).toBeHidden()
    await expect(at('#list')).toContainText('Juniper Route')
    await expect(at('#list')).not.toContainText('Quay Trail')
    await at('[data-market="0"]').click()
    await expect(at('#list')).toContainText('Saffron Arch')
    await openFilters(page)
    await at('[name=strict]').check()
    await at('.advanced summary').click()
    await at('[name=extra]').fill('hotel')
    await fit()
    await at('.primary').click()
    await expect(at('.lead')).toHaveCount(1)
    await expect(at('.lead')).toContainText('Dune Meridian')
    await at('#list [data-action=star]').first().click()
    await open('ae1')
    await expect(at('.fit .score')).toHaveAttribute('data-fit','92')
    await expect(at('button.research[data-own-list]')).toBeAttached()
    await fit()
    await openPane(page,'qualification')
    await at('#stage').selectOption('reviewing')
    await at('.manage [data-action=short]').click()
    if(mobile) await at('#close').click()
    await at('[data-market="1"]').click()
    await at('[data-id=de0][data-action=short]').first().click()
    await at('[data-market="2"]').click()
    await openMore(page)
    await at('#sort').selectOption('name')
    await expect(at('.lead').first()).toContainText('Aster Reach')
    await at('#filter').selectOption('high')
    await expect(at('.lead')).toHaveCount(2)
    await open('us0')
    await at('.manage [data-action=out]').click()
    await expect(at('[data-open=us0]')).toHaveCount(0)
    await page.reload()
    await expect(at('[data-tab=out]')).toContainText('1')
    await at('[data-tab=out]').click()
    await open('us0')
    await at('.manage [data-action=out]').click()
    await expect(at('[data-tab=out]')).toContainText('0')
    await at('[data-tab=star]').click()
    await expect(at('.lead')).toHaveCount(1)
    await at('#language').click()
    await expect(at('html')).toHaveAttribute('lang',lang==='zh'?'en':'zh-Hant')
    await at('[data-tab=short]').click()
    await expect(at('.lead')).toHaveCount(2)
    await expect(at('#list')).toContainText(lang==='zh'?'Researching':'研究中')
    const event=page.waitForEvent('download')
    await openMore(page)
    await at('#export').click()
    const file=await event
    const text=await readFile(await file.path(),'utf8')
    expect(text.charCodeAt(0)).toEqual(0xfeff)
    expect(text.split('\r\n')).toHaveLength(4)
    for(const s of ['Dune Meridian','Linden Fold','92','projects@dunemeridian.example','lindenfold.example/catalogue',lang==='zh'?'Needs verification':'待查證']) expect(text).toContain(s)
    expect(text).not.toContain('Aster Reach')
    await fit()
    await page.evaluate(()=>localStorage.setItem('unrelated','keep'))
    page.once('dialog',d=>d.accept())
    await at('#reset').click()
    await expect(at('[data-tab=short]')).toContainText('0')
    expect(await page.evaluate(()=>Object.keys(localStorage))).toEqual(['unrelated'])
    await open('ae5')
    await openBrief(page)
    await expect(at('.colleague select')).toBeDisabled()
    await expect(at('.colleague .basis')).toContainText(lang==='zh'?'Background unverified':'背景待核')
    await expect(at('.fit')).toContainText(lang==='zh'?'Unknown':'未知')
    await fit()
    expect(issues).toEqual([])
  })
}

for(const [width,lang] of [[390,'zh'],[1440,'en'],[390,'en'],[1440,'zh']]){
  test(`Backpack decision trail · ${width} ${lang}`,async({page})=>{
    await page.setViewportSize({width,height:844})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('/prototype/trade-radar/?guide=0&task=P&lang='+lang)
    const desk=page.locator('#journey')
    const click=k=>desk.locator('[data-move="'+k+'"]').click()
    const check=async step=>{
      await expect(desk.locator('button[aria-current=step] .step-number')).toHaveText(String(step))
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await check(1)
    const first=page.locator('#list .lead').first()
    await expect(first).toContainText('Quay Trail')
    await expect(first.locator('.score')).toHaveAttribute('data-fit','100')
    await expect(page.locator('#list .lead')).toHaveCount(9)
    await click('edit')
    await openTerms(page)
    await page.locator('#moq').fill('300')
    await expect(first).toContainText('Creek Parcel')
    await expect(page.locator('#list .lead').filter({hasText:'Quay Trail'})).toContainText(
      lang==='zh'?'起訂量超出此通路':'MOQ exceeds this route')
    await expect(page.locator('#list [data-open=sg0] .score')).toHaveAttribute('data-fit','49')
    await click('next')
    await expect(desk).toContainText(lang==='zh'?'目錄外客製背包採購':'outside the catalogue')
    await click('next')
    await expect(desk.locator('.brief > p')).not.toContainText(lang==='zh'?'新人禮':'onboarding')
    await click('next')
    await expect(desk.locator('[data-move=lead0]')).toContainText('Creek Parcel')
    await openTerms(page)
    await page.locator('#restore').click()
    await expect(first).toContainText('Quay Trail')
    await expect(first.locator('.score')).toHaveAttribute('data-fit','100')
    for(let i=2;i<=4;i++){await click('next');await check(i)}
    await click('lead1')
    await click('next')
    await check(5)
    await expect(desk).toContainText('Orchid Relay')
    await click('hold')
    await click('next')
    await check(6)
    await expect(desk.locator('#takeaway')).toContainText(lang==='zh'?'空白背包':'blank bags')
    await page.context().grantPermissions(['clipboard-read','clipboard-write'])
    await click('copy')
    expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('Orchid Relay')
    await click('next')
    await click('lot2')
    await click('next')
    await expect(desk.locator('.manifest')).toContainText('4,250')
    await page.locator('#language').click()
    await check(2)
    for(let i=3;i<=6;i++){await click('next');await check(i)}
    await expect(desk.locator('#takeaway')).toContainText('BSCI')
    await expect(desk).toContainText('Creek Parcel')
    await click('back')
    await check(5)
    await click('hold')
    await click('next')
    await expect(desk.locator('#takeaway')).toContainText('BSCI')
    await check(6)
    for(const [lot,expected] of [['lot0',lang==='zh'?'minimum factory order':'最低數量'],['lot1',lang==='zh'?'approves new factories':'引進新工廠']]){
      await click('next')
      await click(lot)
      for(let i=2;i<=5;i++)await click('next')
      await click('hold')
      await click('next')
      await expect(desk.locator('#takeaway')).toContainText(expected)
      await check(6)
    }
    await click('back')
    await openTerms(page)
    await page.locator('#moq').fill('501')
    await check(1)
    await expect(desk.locator('[data-move=next]')).toHaveCount(0)
    await click('lot1')
    await expect(page.locator('#moq')).toHaveValue('500')
    await click('next')
    await expect(desk.locator('.manifest')).toContainText('3,750')
    await page.locator('[data-market="0"]').click()
    await expect(desk).toHaveCount(0)
    expect(errors).toEqual([])
  })
}

for(const [width,lang] of [[390,'zh'],[1440,'en']]){
  test(`Method follows each preset without changing results · ${width} ${lang}`,async({page})=>{
    await page.setViewportSize({width,height:900})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    const panel=page.locator('#method')
    const before=await page.locator('#list').innerText()
    await panel.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(panel.locator('h3')).toHaveCount(3)
    expect(await page.locator('#list').innerText()).toEqual(before)
    for(const [i,[cn,en]] of [['石膏','gypsum'],['集團','central buying'],['運費','shipping'],['批樣','samples']].entries()){
      await page.locator('[data-market="'+i+'"]').click()
      await expect(panel.locator('.reasoning')).toBeVisible()
      await expect(panel).toContainText(lang==='zh'?cn:en)
      await page.locator('#language').click()
      await expect(panel).toContainText(lang==='zh'?en:cn)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      await page.locator('#language').click()
    }
    // Beside the list the walkthrough is one link, not a second place to edit the terms.
    await expect(page.locator('#journey')).toBeHidden()
    await expect(page.locator('.startWalk')).toHaveAttribute('href',/task=P/)
    await expect(page.locator('.grid')).toBeVisible()
    await openFilters(page)
    await page.locator('[name=product]').fill('Notebook')
    await page.locator('#search button.primary').click()
    await expect(panel).toBeHidden()
  })
}

test('Portfolio return link follows the selected language',async({page})=>{
  for(const width of [320,390,1440]){
    await page.setViewportSize({width,height:844})
    await page.goto('/prototype/trade-radar/?guide=0&lang=zh')
    for(const [lang,name] of [['zh','回到作品集'],['en','Back to portfolio']]){
      if(lang==='en') await page.locator('#language').click()
      await expect(page).toHaveTitle(lang==='en'?'TradeRadar · Overseas Lead Discovery | Paul’s Tradecraft':'TradeRadar · 海外商機雷達 | Paul’s Tradecraft')
      const home=page.getByRole('link',{name,exact:true})
      await expect(home).toHaveAttribute('href','/?lang='+lang+'#trade-radar')
      expect((await home.boundingBox()).height).toBeGreaterThanOrEqual(44)
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  }
})

for(const [width,lang] of [[390,'zh'],[1440,'en'],[390,'en'],[1440,'zh']]){
  test(`First-visit guide and walkthrough list gate · ${width} ${lang}`,async({page})=>{
    await page.setViewportSize({width,height:844})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('/prototype/trade-radar/?lang='+lang)
    const guide=page.locator('#guide')
    const fit=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await expect(guide).toBeHidden()
    await page.locator('#guideOpen').click()
    await expect(guide).toBeVisible()
    await expect(guide.locator('h2')).toHaveText(lang==='zh'?'30 秒看懂這頁':'Read this page in 30 seconds')
    await expect(guide.locator('.guide-steps li')).toHaveCount(3)
    await expect(guide.locator('.guide-tiers li')).toHaveCount(4)
    await expect(guide).toContainText(lang==='zh'?'合成資料':'synthetic data')
    await fit()
    const shownProduct=await page.locator('#markets [aria-pressed=true]').getAttribute('data-market')
    await guide.locator('[data-guide=walkthrough]').click()
    await expect(guide).toBeHidden()
    await expect(page.locator(`#markets [data-market="${shownProduct}"]`)).toHaveAttribute('aria-pressed','true')
    await expect(page.locator('#steps')).toBeInViewport()
    await expect(page.locator('#journey')).toBeHidden()
    await expect(page.locator('.grid')).toBeVisible()
    await fit()
    await page.goto('/prototype/trade-radar/?guide=0&task=P&lang='+lang)
    await expect(page.locator('#journey')).toBeVisible()
    await expect(page.locator('.grid')).toBeHidden()
    await expect(page.locator('#listGate')).toBeVisible()
    const next=()=>page.locator('#journey [data-move=next]').click()
    await next(); await next()
    await expect(page.locator('.grid')).toBeHidden()
    await next()
    await expect(page.locator('.grid')).toBeVisible()
    await expect(page.locator('#listGate')).toBeHidden()
    await expect(page.locator('#list .lead').first().locator('.score')).toHaveText(/A$/)
    await expect(page.locator('.legend')).toContainText(lang==='zh'?'只排研究順序':'research order')
    await fit()
    await page.reload()
    await expect(guide).toBeHidden()
    await page.locator('#guideOpen').click()
    await expect(guide).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(guide).toBeHidden()
    await page.locator('#language').click()
    await page.locator('[data-market="0"]').click()
    await expect(page.locator('#listGate')).toBeHidden()
    await expect(page.locator('[name=product]')).toHaveValue(lang==='zh'?'Wallpaper':'壁紙')
    await page.goto('/prototype/trade-radar/?guide=0&lang=zh')
    await page.evaluate(()=>sessionStorage.clear())
    await page.reload()
    await expect(guide).toBeHidden()
    expect(errors).toEqual([])
  })
}

for (const width of [1440,390]) for (const lang of ['zh','en']) {
  test(`Fifth preset: pet bowl ranking and next step change together · ${width} ${lang}`,async({page})=>{
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setViewportSize({width,height:900})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    await expect(page.locator('#markets button')).toHaveCount(8)
    await page.locator('[data-market="4"]').click()
    const outcome=page.locator('#petOutcome')
    await expect(page.locator('#list .lead')).toHaveCount(9)
    if(width===1440){
      await expect(page.locator('#panel')).toContainText('buying@pebblepawselect.example')
      await expect(page.locator('#panel')).toContainText('pebblepawselect.example/shop')
      await expect(page.locator('#panel')).toContainText('pebblepawselect.example/association')
    }
    await expect(outcome.locator('.pet-review li')).toHaveCount(9)
    await expect(outcome.locator('.pet-team a[href*="#company-context-kit"]')).toHaveAttribute('href','/ai-lab/?lang='+lang+'#company-context-kit')
    await expect(outcome.locator('.pet-team a.pet-conflict-link')).toHaveAttribute('href','/ai-lab/agent-enterprise/?lang='+lang+'&from=jp')
    const top=page.locator('#list [data-open]').first()
    const pick=id=>expect(outcome.locator('.winner')).toHaveAttribute('data-pick',id)
    await pick('pet-boutique')
    await expect(top).toHaveAttribute('data-open','pet0')
    await expect(outcome).toContainText(lang==='zh'?'首批可以混色嗎？':'Can the first order mix colours?')
    await expect(outcome.locator('.winner small')).toContainText(lang==='zh'?'9 家中有 8 家':'8 of 9')
    await outcome.locator('.pet-prepare').click()
    await expect(outcome.locator('textarea')).toHaveValue(/Pebble Paw Select/)
    await outcome.locator('.pet-prepare').click()
    const panel=page.locator('#method')
    await expect(panel).toBeVisible()
    const before=await page.locator('#list').innerText()
    const verifyMethod=async language=>{
      const zh=language==='zh'
      await expect(panel.locator('summary')).toContainText(zh?'能混色試賣，就能決定採購嗎？':'Does a mixed-colour trial mean the retailer has buying authority?')
      await expect(panel.locator('.reasoning')).toBeVisible()
      await expect(panel.locator('h3')).toHaveText(zh?['看到的線索','還要查什麼','下一句怎麼問']:['The clue','What to verify','What to ask'])
      await expect(panel.locator('.reasoning p').nth(0)).toContainText(zh?'示範選物店':'sample pet boutique')
      await expect(panel.locator('.reasoning p').nth(1)).toContainText(zh?'每色最低數量、採購權、上架核准流程及補貨能力':'minimum quantities per colour, buying authority, listing approval and replenishment capacity')
      await expect(panel.locator('.reasoning p').nth(2)).toContainText(zh?'試賣成功後，通常如何安排補貨':'How would replenishment work if the trial sells well?')
      await expect(panel.locator('small')).toContainText(zh?'採購意願仍待確認':'Buying intent remains unknown')
      await expect(page.locator('#petDesk')).toContainText(zh?'全合成資料':'Synthetic data')
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await panel.locator('summary').click()
    await verifyMethod(lang)
    await expect.poll(()=>page.locator('#list').innerText()).toBe(before)
    await page.locator('#language').click()
    await verifyMethod(lang==='zh'?'en':'zh')
    await page.locator('#language').click()
    await verifyMethod(lang)
    await expect(top).toHaveAttribute('data-open','pet0')
    await panel.locator('summary').click()
    await expect(panel.locator('.reasoning')).toBeHidden()
    await expect.poll(()=>page.locator('#list').innerText()).toBe(before)
    await openTerms(page)
    await page.locator('#petMoq').fill('300')
    await pick('pet-chain')
    await expect(outcome.locator('.winner small')).toContainText(lang==='zh'?'9 家中有 5 家':'5 of 9')
    await outcome.locator('.pet-prepare').click()
    await expect(outcome.locator('textarea')).toHaveValue(/Daypack Tails Retail[\s\S]*300/)
    await expect(outcome.locator('textarea')).not.toHaveValue(/Pebble Paw Select/)
    await page.click('#executive-open')
    await expect(page.locator('.ex-stat strong').first()).toHaveText('09')
    await page.locator('.nx-nav button').nth(3).click()
    await expect(page.locator('.board33 .nx-source')).toHaveCount(9)
    await expect(page.locator('.board33')).toContainText('Harbour Whisker Imports')
    await expect(page.locator('.board33')).not.toContainText('Harbour Pet')
    await page.locator('.nx-nav button').nth(5).click()
    await expect(page.locator('#dna-moq')).toHaveValue('300')
    await page.click('#rd-close')
    await expect(top).toHaveAttribute('data-open','pet1')
    await expect(outcome).toContainText('Daypack Tails Retail')
    await expect(page.locator('#list')).toContainText(lang==='zh'?'起訂量超出此通路':'MOQ exceeds this route')
    await openTerms(page)
    await page.locator('#petMoq').fill('601')
    await pick('none')
    await expect(outcome.locator('.pet-prepare')).toHaveCount(0)
    await openTerms(page)
    await page.locator('[data-pet-moq="100"]').click()
    await pick('pet-boutique')
    await openTerms(page)
    await page.locator('#petMixed').uncheck()
    await pick('pet-chain')
    await expect(top).toHaveAttribute('data-open','pet1')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.locator('[data-market="3"]').click()
    await expect(page.locator('#petDesk')).toBeHidden()
    await expect(page.locator('#supplyDesk .winner')).toHaveAttribute('data-pick','sg')
    expect(errors).toEqual([])
  })
}

for (const width of [1440,390]) for (const lang of ['zh','en']) {
  test(`Guide opens any of the eight product presets · ${width} ${lang}`,async({page})=>{
    await page.setViewportSize({width,height:844})
    await page.goto('/prototype/trade-radar/?lang='+lang)
    const guide=page.locator('#guide')
    const cards=guide.locator('[data-guide-preset]')
    await page.locator('#guideOpen').click()
    await expect(guide).toBeVisible()
    await expect(cards).toHaveCount(8)
    await expect(guide).toContainText(lang==='zh'?'八大產品範本':'Eight products to try')
    await expect(cards.nth(4)).toContainText(lang==='zh'?'寵物摺疊水碗':'Collapsible pet bowls')
    await expect(cards.nth(7)).toContainText(lang==='zh'?'MIT 五金工具':'Taiwan-made Tools')
    await expect(guide.locator('.guide-products .who')).toHaveCount(8)
    await expect(cards.nth(2)).toContainText(lang==='zh'?'誰會買：':'Who buys: ')
    expect(await guide.evaluate(d=>d.scrollWidth)).toBeLessThanOrEqual(await guide.evaluate(d=>d.clientWidth))
    for (const i of [0,1,2,3,5,6,7,4]) {
      if(i) await page.locator('#guideOpen').click()
      await cards.nth(i).click()
      await expect(guide).toBeHidden()
      await expect(page.locator(`[data-market="${i}"]`)).toHaveAttribute('aria-pressed','true')
      await expect(page.locator('#method')).toBeVisible()
    }
    await expect(page.locator('#petOutcome .winner')).toHaveAttribute('data-pick','pet-boutique')
    await openTerms(page)
    await page.locator('[data-pet-moq="300"]').click()
    await expect(page.locator('#list [data-open]').first()).toHaveAttribute('data-open','pet1')
  })
}

for(const width of [390,1440]) for(const lang of ['zh','en']){
  test(`Walkthrough step circles and labels navigate · ${width} ${lang}`,async({page})=>{
    await page.setViewportSize({width,height:844})
    await page.goto('/prototype/trade-radar/?guide=0&task=P&lang='+lang)
    const desk=page.locator('#journey')
    const rail=desk.locator('.journey-steps button')
    const active=i=>expect(rail.nth(i)).toHaveAttribute('aria-current','step')
    await expect(rail).toHaveCount(6)
    await active(0)
    await expect(page.locator('#listGate')).toBeVisible()
    await rail.nth(3).locator('.step-number').click()
    await active(3)
    await expect(desk.locator('h2')).toBeFocused()
    await expect(page.locator('#listGate')).toBeHidden()
    await desk.locator('[data-move=lead1]').click()
    await rail.nth(5).locator('strong').click()
    await active(5)
    await expect(desk.locator('#takeaway')).toBeVisible()
    await expect(desk).toContainText('Orchid Relay')
    await desk.locator('[data-move=back]').click()
    await active(4)
    await rail.nth(1).focus()
    await rail.nth(1).press('Enter')
    await active(1)
    await desk.locator('[data-move=next]').click()
    await active(2)
    await rail.nth(0).click()
    await active(0)
    await expect(page.locator('#moq')).toHaveValue('100')
    await openTerms(page)
    await page.locator('#moq').fill('501')
    await expect(rail.nth(5)).toBeDisabled()
    await expect(desk.locator('[data-move=next]')).toHaveCount(0)
    await expect(desk.getByRole('status')).toBeVisible()
    await active(0)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}

for(const [width,lang] of [[390,'zh'],[1440,'en']]){
  test(`Sample outlay, freight collect and factory time · ${width} ${lang}`,async({page})=>{
    await page.setViewportSize({width,height:844})
    await page.goto('/prototype/trade-radar/?case=sample&lang='+lang)
    const entry=page.locator('#firstOrder')
    const cost=entry.locator('output')
    const click=key=>entry.locator('[data-case="'+key+'"]').click()
    await expect(entry.locator('h1')).toContainText('100')
    await expect(cost).toHaveText('US$60.00')
    await entry.locator('[data-fee=collect]').check()
    await expect(cost).toHaveText('US$15.00')
    await click('sample')
    await entry.locator('[data-kind=series]').click()
    await expect(cost).toHaveText('US$90.00')
    await entry.locator('[data-fee=count]').fill('8')
    await expect(cost).toHaveText('US$120.00')
    await entry.locator('[data-kind=custom]').click()
    await entry.locator('[data-fee=paid]').check()
    await expect(cost).toHaveText('US$0.00')
    await expect(entry.locator('.fo-exposure')).toContainText('10')
    await entry.locator('[data-fee=collect]').uncheck()
    await expect(cost).toHaveText('US$45.00')
    await page.locator('#language').click()
    await expect(cost).toHaveText('US$45.00')
    await click('500')
    await expect(entry.locator('.fo-route')).toContainText(lang==='zh'?'UAE':'阿聯')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await click('walk')
    await expect(page.locator('#moq')).toHaveValue('500')
    await expect(page.locator('#price')).toHaveValue('6.5')
    await expect(page.locator('#firstOrder')).toBeHidden()
  })
}

test('Synthetic buyer responses change the decision without changing commercial fit',async({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.goto('/prototype/trade-radar/?lang=zh&case=sample')
  const line=page.locator('.fo-advice')
  await page.locator('[data-case=profile]').click()
  await expect(page.locator('.fo-facts')).toContainText('AI 推論')
  await page.locator('[data-reply=local]').click()
  await expect(line).toContainText('暫緩寄樣')
  await page.locator('[data-reply=direct]').click()
  await expect(line).toContainText('可考慮一件現貨')
  await page.locator('[data-case=sample]').click()
  await expect(line).toContainText('可考慮一件現貨')
  await page.locator('[data-kind=custom]').click()
  await expect(line).toContainText('先不占打樣排程')
  await page.locator('[data-case="500"]').click()
  await expect(line).toContainText('先談數量')
  await page.locator('#language').click()
  await expect(line).toContainText('Resolve the gap')
  await page.locator('.fo-breakdown summary').click()
  await expect(page.locator('.fo-breakdown')).toContainText('100/100')
  await page.locator('[data-case=desk]').click()
  await expect(page.locator('#markets button')).toHaveCount(8)
})

test('A manager can challenge the profile, adjust cash and capacity, then reuse the rules',async({page})=>{
  await page.goto('/prototype/trade-radar/?lang=zh&case=sample')
  const review=page.locator('.fo-review')
  await page.locator('[data-case=profile]').click()
  await page.locator('[data-reply=direct]').click()
  await expect(review).toContainText('超出預算 US$10.00')
  await page.locator('[data-fee=collect]').check()
  await expect(review).toContainText('可考慮一件現貨')
  await page.locator('[data-kind=custom]').click()
  await page.locator('[data-fee=paid]').check()
  await expect(review).toContainText('超出排程 5 天')
  await page.locator('[data-fee=capacity]').fill('11')
  await expect(review).toContainText('只要求現貨')
  await page.locator('input[value=loan]').check()
  await page.locator('[data-case=brief]').click()
  await expect(page.locator('.fo-prompt')).toHaveValue(/歸還日/)
  await expect(page.locator('.fo-prompt')).toHaveValue(/11 個工作天/)
  await page.locator('[data-fee=budget]').fill('-1')
  await expect(page.locator('[data-case=brief]')).toBeDisabled()
})

for(const [width,lang] of [[390,'zh'],[1440,'en']]){
  test(`Coach a research assistant with evidence and a reusable brief · ${width} ${lang}`,async({page})=>{
    await page.setViewportSize({width,height:844})
    await page.goto('/prototype/trade-radar/?case=coach&lang='+lang)
    const pane=page.locator('#firstOrder')
    await expect(pane.locator('.co-board')).toBeVisible()
    await expect(page.locator('#guide')).toBeHidden()
    const fit=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const pick=k=>pane.locator('[data-pick="'+k+'"]').click()
    await fit()
    await pick('exact')
    await expect(pane.locator('.co-paper')).toContainText('53')
    await pane.locator('[data-co=back]').click()
    await pick('import')
    await fit()
    await pick('approval')
    const box=pane.locator('#coBrief')
    await expect(box).toHaveValue(/68.6/)
    await box.fill('Check country of origin and authority')
    await page.locator('#language').click()
    await expect(box).not.toHaveValue('Check country of origin and authority')
    await page.locator('#language').click()
    await expect(box).toHaveValue('Check country of origin and authority')
    await fit()
    await pane.locator('[data-case=replay]').click()
    await expect(pane.locator('h1')).toContainText('100')
    await pane.locator('[data-case=desk]').click()
    await expect(page.locator('#markets button')).toHaveCount(8)
    await page.locator('#teachCase').click()
    await pick('channel')
    await pick('agent')
    await expect(box).not.toHaveValue('Check country of origin and authority')
    await expect(box).toHaveValue(lang==='zh'?/經銷關係/:/Trace distribution/)
  })
}

for(const [width,lang] of [[390,'zh'],[1440,'en'],[390,'en'],[1440,'zh']]){
  test(`AI assistant first assignment, rule approval and new reply · ${width} ${lang}`,async({page})=>{
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setViewportSize({width,height:width===390?844:960})
    await page.goto('/prototype/trade-radar/?case=day&lang='+lang)
    const panel=page.locator('#firstOrder')
    const heroBag=panel.locator('.day-product img')
    await expect(heroBag).toHaveAttribute('src', /backpack-800\.webp\?v=\d+/)
    await expect(page.locator('#markets img[src*="backpack-800"]')).toHaveAttribute('src',await heroBag.getAttribute('src'))
    const click=async k=>{
      await panel.locator('[data-day="'+k+'"]').click()
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await expect(panel.locator('h1')).toContainText('AI')
    await panel.locator('summary').click()
    await expect(panel.locator('dl')).toContainText('US$50')
    await click('brief')
    await expect(panel.locator('.day-sum')).toContainText('180')
    await expect(panel).toContainText('Quay Trail')
    await click('pair')
    await click('decline')
    await expect(panel.locator('textarea')).not.toHaveValue(/借兩款|Lend at most/)
    await expect(panel.locator('.day-rule')).toContainText('$90')
    for(const [key,amount] of [['verify',15],['review',90],['pair',30]]){
      await click('back')
      await click(key)
      await click('accept')
      await expect(panel.locator('.day-rule')).toContainText('$'+amount)
    }
    await expect(panel.locator('textarea')).toHaveValue(/借兩款|Lend at most/)
    const lesson=panel.locator('.day-lab')
    await expect(lesson).toHaveAttribute('href','/ai-lab/?lang='+lang+'#company-context-kit')
    await panel.locator('textarea').fill('Keep this draft')
    const opened=page.waitForEvent('popup')
    await lesson.click()
    const lab=await opened
    await expect(lab.locator('#c25-title')).not.toBeEmpty()
    await expect(lab.locator('#c25-title')).toBeInViewport()
    const routes={c5:'day',c14:'day',c16:'coach',c22:'sample'}
    for(const [chapter,mode] of Object.entries(routes)){
      await expect(lab.locator('#'+chapter+' > .partner-xlink a')).toHaveAttribute('href','/prototype/trade-radar/?lang='+lang+'&case='+mode)
    }
    const back=lab.locator('#partner-case a')
    await expect(back).toHaveAttribute('href','/prototype/trade-radar/?lang='+lang+'&case=day')
    await back.click()
    await expect(lab.locator('.day-board h1')).toContainText('AI')
    await lab.close()
    await expect(panel.locator('textarea')).toHaveValue('Keep this draft')
    await page.locator('#language').click()
    await expect(panel.locator('textarea')).toHaveValue(lang==='zh'?/Lend at most/:/借兩款/)
    await panel.locator('[data-co=start]').click()
    await expect(panel.locator('.co-board')).toBeVisible()
    await panel.locator('[data-case=desk]').click()
    await expect(page.locator('#markets button')).toHaveCount(8)
    await page.locator('#dayCase').click()
    await expect(panel.locator('h1')).toContainText('AI')
    expect(errors).toEqual([])
  })
}

for(const width of [390,1440]){
  test('Eight lead lists, matching brief and AI Lab return paths '+width,async({page})=>{
    await page.setViewportSize({width,height:844})
    await page.goto('/prototype/trade-radar/?lang=zh')
    await page.evaluate(()=>window.print=()=>{})
    for(let i=0;i<8;i++){
      await page.locator('[data-market="'+i+'"]').click()
      const rows=page.locator('#list .lead')
      await expect(rows.first()).toBeVisible()
      await rows.first().locator('[data-open]').click()
      const panel=page.locator(width===390?'#drawer':'#panel')
      await openBrief(panel)
      const instruction=panel.locator('.colleague label textarea')
      await expect(instruction).toHaveValue('')
      await instruction.fill('Verify SKU '+i)
      for(const task of ['research','pack','email','follow']){
        await panel.locator('.colleague select').selectOption(task)
        await panel.locator('.compose').click()
        await expect(panel.locator('.handoff textarea')).toHaveValue(new RegExp('Verify SKU '+i))
        await expect(panel.locator('.handoff textarea')).not.toHaveValue(/undefined/)
      }
      const name=await page.locator('#company').innerText()
      await page.locator('#briefPrint').click()
      await expect(page.locator('#companyReport h1')).toHaveText(name)
      await expect(page.locator('#companyReport')).toContainText('合成示範')
      await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
      if(width===390)await page.locator('#close').click()
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await page.locator('#dayCase').click()
    await expect(page.locator('.day-board')).toBeVisible()
  })
}

for (const width of [1440,390]) for (const lang of ['zh','en']) {
  test(`Priority lens, readiness gate and shortlist comparison matrix · ${width} ${lang}`, async({page})=>{
    const issues=[]
    page.on('pageerror',e=>issues.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') issues.push(m.text()) })
    await page.setViewportSize({width,height:width===390?844:960})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    await page.evaluate(()=>window.print=()=>{})
    const fit=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const mobile=width===390
    const panel=page.locator(mobile?'#drawer':'#panel')

    // 1) Strategy Lens switches ranking dynamically: Oriel Bay overtakes Dune Meridian under Evidence-first
    await expect(page.locator('#list .lead').nth(1)).toContainText('Dune Meridian')
    await openMore(page)
    await page.locator('[data-lens=evidence]').click()
    await expect(page.locator('[data-lens=evidence]')).toHaveAttribute('aria-pressed','true')
    await expect(page.locator('#list .lead').nth(1)).toContainText('Oriel Bay')
    await expect(page.locator('#list .lead').nth(2)).toContainText('Dune Meridian')
    await fit()

    // 2) Pre-outreach readiness gate moves Hold -> Catalogue -> Ready and feeds Digital Associate handoff
    await page.locator('[data-open=ae1]').click()
    await expect(panel.locator('.gate-badge')).toContainText(lang==='zh'?'先停':'Hold')
    await openPane(panel,'qualification')
    await panel.locator('[data-gate-check=entity]').check()
    await expect(panel.locator('.gate-badge')).toContainText(lang==='zh'?'可寄電子型錄':'Catalogue only')
    await panel.locator('[data-gate-check=authority]').check()
    await panel.locator('[data-gate-check=terms]').check()
    await expect(panel.locator('.gate-badge')).toContainText(lang==='zh'?'達標':'Ready')
    await openBrief(panel)
    await panel.locator('.compose').click()
    await expect(panel.locator('.handoff textarea')).toHaveValue(lang==='zh'?/已人工核對/:/Manually checked/)
    if(mobile) await page.locator('#close').click()
    await expect(page.locator('#list [data-open=ae1] .gate-pill')).toContainText('3/3')

    // 3) Shortlist 2 leads and open Side-by-Side Decision Matrix + Print brief
    await page.locator('#list [data-id=ae1][data-action=short]').click()
    await page.locator('#list [data-id=ae2][data-action=short]').click()
    await expect(page.locator('#openCompare')).toBeVisible()
    await page.locator('#openCompare').click()
    await expect(page.locator('#compareDeck .cmp-card')).toHaveCount(2)
    await expect(page.locator('#compareDeck')).toContainText('Oriel Bay')
    await expect(page.locator('#compareDeck')).toContainText('Dune Meridian')
    await expect(page.locator('#compareDeck .anatomy-row')).toHaveCount(2)
    await expect(page.locator('#compareDeck .cmp-ask')).toHaveCount(2)
    await expect(page.locator('#compareDeck')).not.toContainText(lang==='zh'?'已證實買斷':'Takes title (confirmed)')
    await expect(page.locator('#compareDeck')).toContainText(lang==='zh'?'買斷待核':'Title TBD')
    await expect(page.locator('#compareDeck')).toContainText('3/3')
    await fit()
    await page.locator('#comparePrint').click()
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('#companyReport .cmp-print-table')).toBeVisible()
    await expect(page.locator('#companyReport')).toContainText('Oriel Bay')
    await page.emulateMedia({ media: 'screen' })
    await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')))

    // 4) Reload persists lens & checks; reset clears cleanly
    await page.reload()
    await expect(page.locator('[data-lens=evidence]')).toHaveAttribute('aria-pressed','true')
    await expect(page.locator('#list [data-open=ae1] .gate-pill')).toContainText('3/3')
    page.once('dialog',d=>d.accept())
    await page.locator('#reset').click()
    await expect(page.locator('[data-lens=balanced]')).toHaveAttribute('aria-pressed','true')
    await expect(page.locator('#list .lead').nth(1)).toContainText('Dune Meridian')
    expect(issues).toEqual([])
  })
}

for (const width of [1440,390]) for (const lang of ['zh','en']) {
  test(`UAE wallpaper spec simulator re-ranks channels and locks readiness gate on conflicts · ${width} ${lang}`, async({page})=>{
    const issues=[]
    page.on('pageerror',e=>issues.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') issues.push(m.text()) })
    await page.setViewportSize({width,height:width===390?844:960})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    const fit=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const mobile=width===390
    const panel=page.locator(mobile?'#drawer':'#panel')

    await expect(page.locator('#wallDesk')).toBeVisible()
    await expect(page.locator('#wallOutcome .winner')).toHaveAttribute('data-pick','wall-dealer')
    await expect(page.locator('#list [data-open]').first()).toHaveAttribute('data-open','ae0')
    await fit()

    // Switch to 106 cm contract vinyl + 300 rolls + fire cert: Dune Meridian rises to #1, Saffron Arch capped at 49
    await openTerms(page)
    await page.locator('[data-wall-preset=contract]').click()
    await expect(page.locator('#wallOutcome .winner')).toHaveAttribute('data-pick','wall-hotel')
    await expect(page.locator('#list [data-open]').first()).toHaveAttribute('data-open','ae1')
    await expect(page.locator('#list [data-open=ae0] .score')).toHaveAttribute('data-fit','49')
    await page.locator('[data-open=ae0]').click()
    await expect(panel.locator('.gate-badge')).toContainText(lang==='zh'?'供貨條件未符':'Supply gaps open')
    if(mobile) await page.locator('#close').click()
    await fit()

    // Switch to 53 cm residential only + no fire cert: Dune Meridian flagged for fire & width, Oriel Bay rises above it
    await openTerms(page)
    await page.locator('[data-wall-preset=residential]').click()
    await expect(page.locator('#wallOutcome .winner')).toHaveAttribute('data-pick','wall-dealer')
    await expect(page.locator('#list [data-open]').first()).toHaveAttribute('data-open','ae0')
    await expect(page.locator('#list [data-open]').nth(1)).toHaveAttribute('data-open','ae2')
    await expect(page.locator('#list .lead').filter({hasText:'Dune Meridian'})).toContainText(
      lang==='zh'?'缺少商用防火測報':'Commercial fire test report required')

    // Over 500 rolls clears preferred pick; restore default dual-width returns baseline
    await openTerms(page)
    await page.locator('#wallMoq').fill('600')
    await expect(page.locator('#wallOutcome .winner')).toHaveAttribute('data-pick','none')
    await openTerms(page)
    await page.locator('[data-wall-preset=standard]').click()
    await expect(page.locator('#wallOutcome .winner')).toHaveAttribute('data-pick','wall-dealer')
    await expect(page.locator('#list [data-open]').first()).toHaveAttribute('data-open','ae0')
    await expect(page.locator('#list [data-open=ae0] .score')).toHaveAttribute('data-fit','100')
    await fit()

    // Switching to Germany hides UAE wallpaper desk cleanly
    await page.locator('[data-market="1"]').click()
    await expect(page.locator('#wallDesk')).toBeHidden()
    expect(issues).toEqual([])
  })
}

for(const [width,lang] of [[1440,'zh'],[390,'zh'],[1440,'en'],[390,'en']]){
  test(`Live API discovery 3-tier UX stays offline by default and runs mocked Gemini BYOK · ${width} ${lang}`,async({page,baseURL})=>{
    const issues=[]
    page.on('pageerror',e=>issues.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') issues.push(m.text()) })
    page.on('request',r=>{
      if(!r.url().startsWith(baseURL) && !r.url().startsWith('blob:') && !r.url().startsWith('https://generativelanguage.googleapis.com/')) {
        issues.push(r.url())
      }
    })
    await page.setViewportSize({width,height:width===390?844:960})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    const fit=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)

    await expect(page.locator('#apiBlueprintOpen')).toBeVisible()
    await expect(page.locator('#liveExpand')).toBeVisible()
    await fit()

    // Tier 1 (Default — No API key needed): open from bottom card, edit custom product/country, prompt syncs live
    await page.locator('[data-market="1"]').click()
    await expect(page.locator('#liveExpand')).toContainText(lang==='zh'?'德國':'Germany')
    await page.locator('#liveExpand [data-open-api-blueprint]').click()
    const dlg=page.locator('#apiDialog')
    await expect(dlg).toBeVisible()
    await expect(dlg.locator('#apiPanelChat')).toBeVisible()
    await expect(dlg.locator('#apiPreviewCode')).toContainText(lang==='zh'?'窗簾':'Curtain')
    // Germany has its own supply desk: its terms travel with the prompt, the UAE wallpaper terms do not.
    await expect(dlg.locator('#apiPreviewCode')).toContainText(lang==='zh'?'供貨／試單假設：布料每色起訂 300 直米':'Trial / supply assumption: fabric MOQ 300 linear metres/colour')
    await expect(dlg.locator('#apiPreviewCode')).not.toContainText(lang==='zh'?'100 卷':'100 rolls')
    await expect(dlg.locator('#apiPreviewCode')).toContainText(lang==='zh'?'收供應商提案／招下游買家／一般聯絡／待查':'Accepts supplier proposals / Recruiting downstream buyers / General contact / Unverified')
    await dlg.locator('#apiCustomProduct').fill(lang==='zh'?'阿里山高山茶':'Alishan Oolong Tea')
    await dlg.locator('#apiCustomCountry').fill(lang==='zh'?'日本':'Japan')
    await expect(dlg.locator('#apiPreviewCode')).toContainText(lang==='zh'?'阿里山高山茶':'Alishan Oolong Tea')
    await expect(dlg.locator('#apiPreviewCode')).not.toContainText(lang==='zh'?'供貨／試單假設：':'Trial / supply assumption:')
    await expect(dlg.locator('#apiPreviewCode')).toContainText(lang==='zh'?'起訂量（MOQ）':'MOQ')
    await page.context().grantPermissions(['clipboard-read','clipboard-write'])
    await dlg.locator('#apiCopyPrompt').click()
    expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain(lang==='zh'?'阿里山高山茶':'Alishan Oolong Tea')
    await fit()

    // Tier 2 (Optional Gemini BYOK): mock Google Gemini endpoint to verify live search cards + CSV export + clear key
    await dlg.locator('[data-api-mode="byok"]').click()
    await expect(dlg.locator('#apiPanelByok')).toBeVisible()
    let sentHeaderKey=''
    await page.route('https://generativelanguage.googleapis.com/**', async route => {
      sentHeaderKey=route.request().headers()['x-goog-api-key']||''
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          candidates: [{
            content: {
              parts: [{
                text: JSON.stringify([
                  {
                    company: 'Kyoto Leaf Imports',
                    country: lang==='zh'?'日本':'Japan',
                    identified: 'Y',
                    roleStatus: 'TYPED',
                    channelType: lang==='zh'?'茶葉進口商':'Tea Importer',
                    website: 'https://kyotoleaf.example',
                    evidence: lang==='zh'?'官網列有台灣高山烏龍系列':'Catalogue lists Taiwanese high-mountain oolong',
                    sourceUrls: ['https://kyotoleaf.example', 'https://foodex.example/kyotoleaf'],
                    confidenceTier: 'A',
                    unknowns: lang==='zh'?'採購權與MOQ待人工核實':'Buying authority and MOQ unverified',
                    firstQuestion: lang==='zh'?'貴司本季是否開放新茶園送樣？':'Are you reviewing new tea estates this season?',
                  },
                  {
                    company: 'Same Domain Tea Co',
                    country: lang==='zh'?'日本':'Japan',
                    identified: 'Y',
                    roleStatus: 'TYPED',
                    channelType: lang==='zh'?'授權經銷商':'Authorized distributor',
                    roleEvidence: lang==='zh'?'本店週一至週五營業並提供免費停車':'Showroom offers free Wi-Fi and weekend parking',
                    takesTitle: true,
                    titleEvidence: lang==='zh'?'本頁明示不買斷，僅收佣金':'Terms explicitly state no title transfer; commission agent only',
                    reexportHub: 'yes',
                    reexportEvidence: lang==='zh'?'公司成立於 2005 年，鄰近車站':'Founded in 2005 near the central station',
                    sourcingTags: ['oem_private_label'],
                    sourcingEvidence: lang==='zh'?'團隊友善且交通便利':'Friendly team and easy transit',
                    website: 'https://www.samedomain.example',
                    evidence: lang==='zh'?'同站兩個頁面':'Two pages on the same website',
                    sourceUrls: ['https://www.samedomain.example/about', 'https://shop.samedomain.example/catalogue'],
                    unknowns: lang==='zh'?'MOQ 已確認；交期未明':'MOQ confirmed; lead time unclear',
                    openUnknowns: lang==='zh'?['授權已確認','樣品費待談']:['official authorization confirmed','sample fee open'],
                    confidenceTier: 'A',
                  },
                ]),
              }],
            },
            groundingMetadata: {
              groundingChunks: [{ web: { title: 'Kyoto Leaf Official', uri: 'https://kyotoleaf.example' } }],
            },
          }],
        }),
      })
    })
    await dlg.locator('#apiGeminiKey').fill('AIza-test-demo-key')
    await dlg.locator('#apiRunLive').click()
    await expect(dlg.locator('#liveResultsWrap')).toBeVisible()
    expect(sentHeaderKey).toBe('AIza-test-demo-key')
    await expect(dlg.locator('.live-card')).toHaveCount(2)
    await expect(dlg.locator('.live-card').nth(0)).toContainText('Kyoto Leaf Imports')
    await expect(dlg.locator('.live-card').nth(0).locator('.live-tier')).toHaveText('A')
    const card2=dlg.locator('.live-card').nth(1)
    await expect(card2).toContainText('Same Domain Tea Co')
    await expect(card2.locator('.live-tier')).toHaveText('B')
    await expect(card2).toContainText(lang==='zh'?'待查候選（授權待核）':'Pending candidate (authorization unverified)')
    await expect(card2).toContainText(lang==='zh'?'買斷待核':'Title unverified')
    await expect(card2).toContainText(lang==='zh'?'轉口待核':'Re-export unverified')
    await expect(card2).toContainText(lang==='zh'?'模型線索，未核對：':'Model clue (unverified):')
    await expect(card2).toContainText(lang==='zh'?'本頁明示不買斷，僅收佣金':'no title transfer')
    await expect(card2).toContainText(lang==='zh'?'免費停車':'free Wi-Fi')
    await expect(card2).toContainText(lang==='zh'?'不同網域（初步）: 1':'Distinct domains (prelim.): 1')
    await expect(card2).toContainText(lang==='zh'?'必查：MOQ（起訂量）；採購權限；買斷與否；官方授權；更換供應商意願':'Mandatory checks: MOQ; buying authority; title transfer; official authorization; switching intent')
    await expect(card2).toContainText(lang==='zh'?'樣品費待談':'sample fee open')
    await expect(card2).not.toContainText('NEEDS_HUMAN')
    // Ensure key is never stored in localStorage
    expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain('AIza-test-demo-key')
    const csvPromise=page.waitForEvent('download')
    await dlg.locator('#apiExportLiveCsv').click()
    const csvDl=await csvPromise
    expect(csvDl.suggestedFilename()).toBe(`trade-radar-live-results-${lang}.csv`)
    const liveCsvText=await readFile(await csvDl.path(),'utf8')
    expect(liveCsvText).toContain(lang==='zh'?'識別狀態':'Identified')
    expect(liveCsvText).toContain(lang==='zh'?'角色判斷':'Role Status')
    expect(liveCsvText).toContain(lang==='zh'?'買斷狀態':'Title Status')
    expect(liveCsvText).toContain(lang==='zh'?'模型線索（未核對）':'Model Clues (unverified)')
    expect(liveCsvText).toContain(lang==='zh'?'本頁明示不買斷，僅收佣金':'no title transfer')
    expect(liveCsvText).toContain(lang==='zh'?'免費停車':'free Wi-Fi')
    expect(liveCsvText).toContain(lang==='zh'?'不同網域數（初步）':'Distinct Domains (preliminary)')
    expect(liveCsvText).toContain(lang==='zh'?'必查確認項（待人工確認）':'Mandatory Human Checks')
    expect(liveCsvText).toContain(lang==='zh'?'模型補充待查':'Additional Unknowns')
    expect(liveCsvText).toContain(lang==='zh'?'待查候選（授權待核）':'Pending candidate (authorization unverified)')
    expect(liveCsvText).toContain(lang==='zh'?'樣品費待談':'sample fee open')
    expect(liveCsvText).not.toContain('NEEDS_HUMAN')
    await dlg.locator('#apiClearKey').click()
    await expect(dlg.locator('#liveResultsWrap')).toHaveCount(0)
    await expect(dlg.locator('#apiGeminiKey')).toHaveValue('')

    // Tier 3 (Collapsed developer/team fold): open fold, switch to DeepSeek, download JSON brief
    await dlg.locator('#apiDevFold summary').click()
    await dlg.locator('[data-api-provider="deepseek"]').click()
    await expect(dlg).toContainText('DEEPSEEK_API_KEY')
    const parsed=JSON.parse(await dlg.locator('#apiJsonSpecCode').innerText())
    expect(parsed.schemaVersion).toBe('trade-radar.live-brief.v2')
    expect(parsed.buyerAnatomyFramework.humanOnlyFields).toContain('moq')
    expect(parsed.buyerAnatomyFramework.humanOnlyFields).toContain('channelPower')
    expect(parsed.guardrails.neverInferReexportFromCityOrShowroom).toBe(true)
    expect(parsed.guardrails.sameSitePagesCountAsOneSource).toBe(true)
    expect(parsed.guardrails.ignoreSelfReportedTier).toBe(true)
    expect(parsed.guardrails.moqRequiresHumanVerification).toBe(true)
    expect(parsed.provider.id).toBe('deepseek')
    expect(parsed.criteria.product).toBe(lang==='zh'?'阿里山高山茶':'Alishan Oolong Tea')
    expect(parsed.criteria.trialAssumption).toBeNull()
    const dlPromise=page.waitForEvent('download')
    await dlg.locator('#apiDownloadJson').click()
    const dl=await dlPromise
    expect(dl.suggestedFilename()).toBe(`trade-radar-live-brief-${lang}.json`)

    await dlg.locator('#apiClose').click()
    await expect(dlg).toBeHidden()
    expect(issues).toEqual([])
  })
}

for(const [width,lang] of [[390,'zh'],[1440,'en']]){
  test(`Buyer-search prompt syncs Japan pet bowl 100/300 trial assumption without drifting · ${width} ${lang}`,async({page,baseURL})=>{
    const issues=[]
    page.on('pageerror',e=>issues.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') issues.push(m.text()) })
    page.on('request',r=>{
      if(!r.url().startsWith(baseURL) && !r.url().startsWith('blob:')) issues.push(r.url())
    })
    await page.setViewportSize({width,height:width===390?844:960})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    await page.context().grantPermissions(['clipboard-read','clipboard-write'])

    // Select Japan collapsible pet bowl preset (default MOQ = 100 units)
    await page.locator('[data-market="4"]').click()
    await expect(page.locator('#petMoq')).toHaveValue('100')
    await page.locator('#apiBlueprintOpen').click()
    const dlg=page.locator('#apiDialog')
    const preview=dlg.locator('#apiPreviewCode')
    await expect(dlg).toBeVisible()
    await expect(preview).toContainText(lang==='zh'?'供貨／試單假設：試單量 100 件':'Trial / supply assumption: Trial lot 100 units')
    await expect(preview).not.toContainText(lang==='zh'?'300 件':'300 units')
    await expect(preview).toContainText(lang==='zh'?'查不到不用硬湊':'do not pad if fewer qualify')
    await expect(preview).toContainText(lang==='zh'?'以 | 分隔九欄':'nine pipe-separated fields')
    await expect(preview).toContainText(lang==='zh'?'收供應商提案／招下游買家／一般聯絡／待查':'Accepts supplier proposals / Recruiting downstream buyers / General contact / Unverified')
    await expect(preview).toContainText(lang==='zh'?'附原頁依據':'original-page evidence')
    await expect(preview).toContainText(lang==='zh'?'彼此不得互相升級':'never upgrade one into another')
    for(const check of (lang==='zh'?['起訂量（MOQ）','採購權限','買斷與否','官方授權','更換供應商意願']:['MOQ','buying authority','title transfer','official authorization','switching intent'])){
      await expect(preview).toContainText(check)
    }
    await dlg.locator('#apiCopyPrompt').click()
    const copied100=await page.evaluate(()=>navigator.clipboard.readText())
    expect(copied100).toContain(lang==='zh'?'100 件':'100 units')
    expect(copied100).not.toContain(lang==='zh'?'300 件':'300 units')

    // Confirm JSON brief mirrors 100 units
    await dlg.locator('#apiDevFold summary').click()
    const spec100=JSON.parse(await dlg.locator('#apiJsonSpecCode').innerText())
    expect(spec100.criteria.trialAssumption).toContain(lang==='zh'?'100 件':'100 units')
    await dlg.locator('#apiClose').click()

    // Switch simulator preset to 300 units -> prompt & clipboard update automatically
    await openTerms(page)
    await page.locator('[data-pet-moq="300"]').click()
    await expect(page.locator('#petMoq')).toHaveValue('300')
    await page.locator('#apiBlueprintOpen').click()
    await expect(preview).toContainText(lang==='zh'?'供貨／試單假設：試單量 300 件':'Trial / supply assumption: Trial lot 300 units')
    await expect(preview).not.toContainText(lang==='zh'?'100 件':'100 units')
    await dlg.locator('#apiCopyPrompt').click()
    const copied300=await page.evaluate(()=>navigator.clipboard.readText())
    expect(copied300).toContain(lang==='zh'?'300 件':'300 units')
    expect(copied300).not.toContain(lang==='zh'?'100 件':'100 units')

    // Overriding product in dialog clears simulator assumption so it never leaks to another product
    await dlg.locator('#apiCustomProduct').fill(lang==='zh'?'阿里山高山茶':'Alishan Oolong Tea')
    await expect(preview).not.toContainText(lang==='zh'?'供貨／試單假設：':'Trial / supply assumption:')
    const specCustom=JSON.parse(await dlg.locator('#apiJsonSpecCode').innerText())
    expect(specCustom.criteria.trialAssumption).toBeNull()
    await dlg.locator('#apiClose').click()

    // Clearing simulator quantity omits the assumption line when reopened
    await openTerms(page)
    await page.locator('#petMoq').fill('')
    await page.locator('#apiBlueprintOpen').click()
    await expect(preview).not.toContainText(lang==='zh'?'供貨／試單假設：':'Trial / supply assumption:')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await dlg.locator('#apiClose').click()

    // Backpack supply simulator never leaks self-entered EXW price into copied prompt
    await page.locator('[data-market="3"]').click()
    await expect(page.locator('#price')).toBeVisible()
    await page.locator('#apiBlueprintOpen').click()
    await expect(preview).toContainText(lang==='zh'?'供貨／試單假設：':'Trial / supply assumption:')
    await expect(preview).not.toContainText('EXW')
    await expect(preview).not.toContainText('US$')
    const bpSpec=JSON.parse(await dlg.locator('#apiJsonSpecCode').innerText())
    expect(bpSpec.criteria.trialAssumption).not.toContain('EXW')
    expect(bpSpec.criteria.trialAssumption).not.toContain('US$')
    await dlg.locator('#apiClose').click()
    expect(issues).toEqual([])
  })
}

test('UK umbrella carries through to the executive brief without changing the Japan demo',async({page})=>{
  await page.goto('/prototype/trade-radar/?lang=en&product=uk')
  await expect(page.locator('[data-market="5"]')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('#list')).toContainText('Alder Quay Gifts')
  await page.click('#method summary')
  await expect(page.locator('#method')).toContainText('factory minimum per colour')
  await page.click('#executive-open')
  await expect(page.locator('.ex-banner')).toContainText('United Kingdom')
  await page.locator('.nx-nav button').nth(3).click()
  await expect(page.locator('.board33')).toContainText('Alder Quay Gifts')
  await expect(page.locator('.board33')).not.toContainText('Harbour Pet')
  await page.click('#rd-close')
  await page.click('[data-market="4"]')
  await page.click('#executive-open')
  await expect(page.locator('.ex-banner')).toContainText('Japan')
})

for (const width of [1440,390]) for (const lang of ['zh','en']) {
  test(`Japan bowl buyer rehearsal follows the trial terms and stays on Pebble Paw Select · ${width} ${lang}`,async({page})=>{
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setViewportSize({width,height:900})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang+'&product=jp')
    const zh=lang==='zh'
    const box=page.locator('#petRehearsal')
    const who=box.locator('.rh-who')
    const pick=id=>expect(page.locator('#petOutcome .winner')).toHaveAttribute('data-pick',id)
    await expect(box).toContainText(zh?'模擬買家・預寫反應':'Simulated buyer · Scripted reaction')
    await expect(who).toHaveAttribute('data-mood','neutral')
    await expect(box.locator('.rh-line')).toHaveCount(0)
    await box.locator('[data-rh=start]').click()
    await expect(who).toHaveAttribute('data-mood','open')
    await expect(box.locator('.rh-line')).toContainText(zh?'每色最低量和補貨時間':'minimum per colour and the restock lead time')
    await expect(box).toContainText(zh?'AI 依據':'AI basis')
    await expect(box).toContainText(zh?'主管下一問':'next check')
    await expect(box).toContainText(zh?'仍未確認':'Still unconfirmed')
    await openTerms(page)
    await page.locator('#petMoq').fill('300')
    await pick('pet-chain')
    await expect(who).toHaveAttribute('data-mood','skeptical')
    await expect(box.locator('.rh-line')).toContainText(zh?'120 件內，可以拆批嗎':'within 120 units')
    await expect(box.locator('.rh-compare')).toContainText('Daypack Tails Retail')
    await expect(box.locator('.rh-account')).toHaveText('Pebble Paw Select')
    await openTerms(page)
    await page.locator('#petMoq').fill('100')
    await page.locator('#petMixed').uncheck()
    await expect(box.locator('.rh-line')).toContainText(zh?'兩個顏色試賣':'two colours')
    await openTerms(page)
    await page.locator('#petMoq').fill('300')
    await expect(box.locator('.rh-line p')).toHaveCount(2)
    await openTerms(page)
    await page.locator('#petMixed').check()
    await page.locator('#petMoq').fill('120')
    await expect(who).toHaveAttribute('data-mood','open')
    await openTerms(page)
    await page.locator('#petMoq').fill('121')
    await expect(who).toHaveAttribute('data-mood','skeptical')
    await openTerms(page)
    await page.locator('#petMoq').fill('')
    await expect(who).toHaveAttribute('data-mood','neutral')
    await openTerms(page)
    await page.locator('[data-pet-reset]').click()
    await expect(who).toHaveAttribute('data-mood','open')
    await expect(page.locator('#petMoq')).toHaveValue('100')
    await page.locator('#language').click()
    await expect(page.locator('#petRehearsal .rh-who')).toHaveAttribute('data-mood','open')
    await expect(page.locator('#petRehearsal')).toContainText(zh?'Simulated buyer · Scripted reaction':'模擬買家・預寫反應')
    await page.locator('#language').click()
    await page.locator('#petRehearsal [data-rh=neutral]').click()
    await expect(page.locator('#petRehearsal .rh-who')).toHaveAttribute('data-mood','neutral')
    await expect(page.locator('#petRehearsal [data-rh=start]')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('#petRehearsal .rh-who')).toHaveAttribute('data-mood','open')
    // Back and forth: agreeing too fast is remembered two turns later, and nothing else on the page moves.
    const ranking=await page.locator('#list').innerText()
    const winner=await page.locator('#petOutcome').innerHTML()
    const reply=id=>box.locator('[data-rh-reply='+id+']')
    await expect(box.locator('[data-rh=reply]')).toHaveCount(3)
    await reply('promise').click()
    await expect(who).toHaveAttribute('data-mood','skeptical')
    await expect(box.locator('.rh-line')).toBeFocused()
    await expect(box.locator('.rh-line')).toContainText(zh?'工廠已經確認過了嗎':'factory already confirmed it')
    await reply('correct').focus()
    await page.keyboard.press('Enter')
    await expect(who).toHaveAttribute('data-mood','open')
    await expect(box.locator('.rh-line')).toContainText(zh?'剛才說可以的部分':'what you said earlier')
    await expect(box.locator('[data-rh=reply]')).toHaveCount(0)
    await expect(box.locator('.rh-you')).toHaveCount(2)
    await expect(box.locator('.rh-after')).toContainText(zh?'先向工廠確認每色最低量':'Check the per-colour minimum')
    expect(await page.locator('#list').innerText()).toBe(ranking)
    expect(await page.locator('#petOutcome').innerHTML()).toBe(winner)
    await page.locator('#language').click()
    await expect(page.locator('#petRehearsal .rh-line')).toContainText(zh?'what you said earlier':'剛才說可以的部分')
    await page.locator('#language').click()
    await box.locator('[data-rh=start]').click()
    await expect(box.locator('.rh-you')).toHaveCount(0)
    await reply('check').click()
    await openTerms(page)
    await page.locator('#petMoq').fill('300')
    await expect(box.locator('.rh-you')).toHaveCount(0)
    await expect(box.locator('.rh-changed')).toBeVisible()
    await openTerms(page)
    await page.locator('#petMoq').fill('100')
    await page.locator('[data-open="pet0"]').click()
    await page.locator('.manage [data-action=out]:visible').first().click()
    await expect(page.locator('#petRehearsal')).toContainText(zh?'已被排除，預演暫停':'is excluded, so the rehearsal is paused')
    await expect(page.locator('#petRehearsal .rh-line')).toHaveCount(0)
    await page.locator('[data-market="3"]').click()
    await expect(page.locator('#petDesk')).toBeHidden()
    await expect(page.locator('#petRehearsal')).toHaveCount(0)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(errors).toEqual([])
  })
}

for (const lang of ['zh','en']) {
  test(`Five markets render verified role-specific questions consistently without skipping checks · ${lang}`, async({page})=>{
    const {markets}=await import('../public/prototype/trade-radar/providers.js')
    const zh=lang==='zh'
    const qi=zh?1:0
    const entryLabel=zh?'開發切入點':'Possible approach'
    const prodQLabel=zh?'確認後，第一個產品問題':'First product question once verified'
    const verifyDirect=zh?'先了解誰核定樣品，以及試單需要哪些條件。':'Ask who approves samples and what the trial order requires.'
    const verifyRelated=zh?'先取得最新產品清單，再挑選樣品。':'Request a current range list before selecting samples.'
    const verifyGap=zh?'先處理供貨缺口，再談試單。':'Resolve the supply gaps before discussing an order.'
    await page.setViewportSize({width:1440,height:960})
    await page.addInitScript(()=>{window.print=()=>{}})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    const panel=page.locator('#panel')
    const ddFor=(root,label)=>root.locator('dt',{hasText:label}).locator('xpath=following-sibling::dd[1]')

    const checks=[
      {marketIdx:0,id:'ae'},
      {marketIdx:1,id:'de'},
      {marketIdx:2,id:'us'},
      {marketIdx:3,id:'sg'},
      {marketIdx:5,id:'uk'},
    ]
    for (const {marketIdx,id} of checks) {
      const market=markets.find(m=>m.id===id)
      await page.locator(`[data-market="${marketIdx}"]`).click()
      await expect(page.locator('#list .lead')).toHaveCount(9)

      // Role 0 (checkBuyer): role-specific entry is primary; no duplicate secondary row
      await page.locator(`[data-open="${id}0"]`).click()
      const lead=await page.locator('#steps .ans-who strong').innerText()
      const firstAsk=await page.locator('#steps .ans-ask dd').innerText()
      await expect(ddFor(panel,entryLabel)).toHaveText(lead===await panel.locator('#company').innerText()?firstAsk:market.entries[0][qi])
      await expect(panel.locator('dt',{hasText:prodQLabel})).toHaveCount(0)

      // Roles 1 (checkSource), 2 (importer), 8 (brand): verification first + role-specific verified question
      for (const idx of [1,2,8]) {
        await page.locator(`[data-open="${id}${idx}"]`).click()
        await expect(ddFor(panel,entryLabel)).toHaveText(verifyDirect)
        await expect(ddFor(panel,prodQLabel)).toHaveText(market.entries[idx][qi])
      }

      // Check Digital Associate handoff + Single-company print on role 2 (importer)
      await page.locator(`[data-open="${id}2"]`).click()
      await openBrief(panel)
      await panel.locator('.compose').click()
      const handoff=await panel.locator('.handoff textarea').inputValue()
      expect(handoff).toContain(verifyDirect)
      expect(handoff).toContain(market.entries[2][qi])
      await page.locator('#briefPrint').click()
      await expect(ddFor(page.locator('#companyReport'),entryLabel)).toHaveText(verifyDirect)
      await expect(ddFor(page.locator('#companyReport'),prodQLabel)).toHaveText(market.entries[2][qi])
      await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')))

      // Role 4 (adjacent manufacturer): range check first; NO verified product question
      await page.locator(`[data-open="${id}4"]`).click()
      await expect(ddFor(panel,entryLabel)).toHaveText(verifyRelated)
      await expect(panel.locator('dt',{hasText:prodQLabel})).toHaveCount(0)

      // Role 5 (missing identity/category): gap check first; NO verified product question
      await page.locator(`[data-open="${id}5"]`).click()
      await expect(panel.locator('dt',{hasText:prodQLabel})).toHaveCount(0)

      // Compare deck + print consistency on AE (shortlist ae1 direct + ae4 related)
      if (id==='ae') {
        const csvEvent=page.waitForEvent('download')
        await openMore(page)
        await page.locator('#export').click()
        const csvText=await readFile(await (await csvEvent).path(),'utf8')
        expect(csvText).toContain(prodQLabel)
        expect(csvText).toContain(market.entries[1][qi])
        expect(csvText).toContain(market.entries[2][qi])
        expect(csvText).not.toContain(market.entries[4][qi])
        expect(csvText).not.toContain(market.entries[5][qi])

        await page.locator('#list [data-id="ae1"][data-action="short"]').click()
        await page.locator('#list [data-id="ae4"][data-action="short"]').click()
        await page.locator('#openCompare').click()
        const ae1Card=page.locator('#compareDeck [data-compare-id="ae1"]')
        const ae4Card=page.locator('#compareDeck [data-compare-id="ae4"]')
        await expect(ae1Card).toContainText(prodQLabel)
        await expect(ae1Card).toContainText(market.entries[1][qi])
        await expect(ae4Card).not.toContainText(prodQLabel)
        await expect(ae4Card).toContainText(verifyRelated)
        await page.locator('#comparePrint').click()
        const tableText=await page.locator('#companyReport .cmp-print-table').innerText()
        expect(tableText).toContain(prodQLabel)
        expect(tableText).toContain(market.entries[1][qi])
        expect(tableText).toContain(zh?'先完成上述查核':'Complete verification first')
        await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
        await page.locator('[data-tab="all"]').click()
      }

      // Supply gap gate on SG: blocks product question across panel, handoff, and print
      if (id==='sg') {
        await openTerms(page)
        await page.locator('#moq').fill('300')
        await page.locator('[data-open="sg0"]').click()
        await expect(ddFor(panel,entryLabel)).toHaveText(verifyGap)
        await expect(panel.locator('dt',{hasText:prodQLabel})).toHaveCount(0)
        await openBrief(panel)
        await panel.locator('.compose').click()
        expect(await panel.locator('.handoff textarea').inputValue()).toContain(verifyGap)
        expect(await panel.locator('.handoff textarea').inputValue()).not.toContain(prodQLabel)
        await page.locator('#briefPrint').click()
        await expect(ddFor(page.locator('#companyReport'),entryLabel)).toContainText(verifyGap)
        await expect(page.locator('#companyReport')).not.toContainText(prodQLabel)
        await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
        await openTerms(page)
        await page.locator('#restore').click()
      }
    }
  })
}

for (const lang of ['zh','en']) {
  test(`First-contact checklist replaces outreach draft and gates product questions until 3/3 · ${lang}`, async({page})=>{
    const {markets}=await import('../public/prototype/trade-radar/providers.js')
    const zh=lang==='zh'
    const ae=markets.find(m=>m.id==='ae')
    const sg=markets.find(m=>m.id==='sg')
    const optionText=zh?'英文首次接洽準備清單':'English first-contact checklist'
    const headerText=zh?'英文首次接洽準備清單（非完整信件）':'English first-contact checklist (not a send-ready email)'
    const dirLabel=zh?'詢問方向：':'Question direction: '
    const pendingLabel=zh?'待確認事項：':'Still to confirm: '
    const backupLabel=zh?'後續備用（未完成查核前不得放入對外接洽）：':'Backup for later (do not include in outreach before verification): '
    const reviewLabel=zh?'主管覆核：':'Manager review: '

    await page.setViewportSize({width:1440,height:960})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    const panel=page.locator('#panel')

    // 1) Direct buyer ae1 at 0/3 checks: product question must ONLY appear as backup
    await page.locator('[data-open="ae1"]').click()
    await openBrief(panel)
    const select=panel.locator('.colleague select')
    await expect(select.locator('option[value="email"]')).toHaveText(optionText)
    await expect(select).not.toContainText(zh?'英文開發信初稿':'Outreach draft')
    await select.selectOption('email')
    await panel.locator('.compose').click()
    const unverified=await panel.locator('.handoff textarea').inputValue()
    expect(unverified).toContain(headerText)
    expect(unverified).toContain(dirLabel)
    expect(unverified).toContain(pendingLabel)
    expect(unverified).toContain(reviewLabel)
    expect(unverified).toContain(backupLabel+ae.entries[1][0])
    expect(unverified).not.toContain('Subject:')
    expect(unverified).not.toContain('Hello ')
    expect(unverified).not.toContain('Thank you.')
    const unverifiedDirLine=unverified.split('\n').find(l=>l.includes(dirLabel))||''
    expect(unverifiedDirLine).not.toContain(ae.entries[1][0])

    // 2) After all 3 checks are ticked (ready): product question moves into Question direction; still no letter format
    await openPane(panel,'qualification')
    await panel.locator('[data-gate-check="entity"]').check()
    await panel.locator('[data-gate-check="authority"]').check()
    await panel.locator('[data-gate-check="terms"]').check()
    await expect(panel.locator('.gate-badge')).toContainText(zh?'達標':'Ready')
    await openBrief(panel)
    await panel.locator('.colleague select').selectOption('email')
    await panel.locator('.compose').click()
    const verified=await panel.locator('.handoff textarea').inputValue()
    expect(verified).toContain(headerText)
    expect(verified).toContain(reviewLabel)
    expect(verified).not.toContain(backupLabel)
    const verifiedDirLine=verified.split('\n').find(l=>l.includes(dirLabel))||''
    expect(verifiedDirLine).toContain(ae.entries[1][0])
    expect(verified).not.toContain('Subject:')
    expect(verified).not.toContain('Hello ')
    expect(verified).not.toContain('Thank you.')

    // 3) Adjacent category (ae4): no product question in checklist at all
    await page.locator('[data-open="ae4"]').click()
    await openBrief(panel)
    await panel.locator('.colleague select').selectOption('email')
    await panel.locator('.compose').click()
    const adjacent=await panel.locator('.handoff textarea').inputValue()
    expect(adjacent).toContain(headerText)
    expect(adjacent).not.toContain(ae.entries[4][0])
    expect(adjacent).not.toContain(backupLabel)

    // 4) Supply gap (sg0 with moq: 300): hold external contact; no product question in checklist
    await page.locator('[data-market="3"]').click()
    await openTerms(page)
    await page.locator('#moq').fill('300')
    await page.locator('[data-open="sg0"]').click()
    await openBrief(panel)
    await panel.locator('.colleague select').selectOption('email')
    await panel.locator('.compose').click()
    const blocked=await panel.locator('.handoff textarea').inputValue()
    expect(blocked).toContain(headerText)
    expect(blocked).toContain(zh?'供貨缺口尚未排除':'Supply gaps remain open')
    expect(blocked).not.toContain(sg.entries[0][0])
    expect(blocked).not.toContain(backupLabel)
  })
}

for (const width of [1440,390]) for (const lang of ['zh','en']) {
  test(`Germany curtain desk and Jens Albrecht follow the supply terms · ${width} ${lang}`,async({page})=>{
    const errors=[], portraits=new Set(), zh=lang==='zh'
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
    page.on('request',r=>{ if(/(albrecht|sato)-/.test(r.url())) portraits.add(r.url().split('/').pop().split('-')[0]) })
    await page.setViewportSize({width,height:900})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    await expect(page.locator('#curtainDesk')).toBeHidden()
    expect(portraits.size).toBe(0)
    await page.locator('[data-market="1"]').click()
    const box=page.locator('#curtainRehearsal'), who=box.locator('.rh-who'), line=box.locator('.rh-line')
    const top=id=>expect(page.locator('#list [data-open]').first()).toHaveAttribute('data-open',id)
    const pick=id=>expect(page.locator('#curtainOutcome .winner')).toHaveAttribute('data-pick',id)
    const reply=id=>box.locator('[data-rh-reply='+id+']')
    await pick('curtain-dealer'); await top('de0')
    await expect(page.locator('#wallDesk')).toBeHidden()
    await openTerms(page)
    await page.locator('[data-curtain-preset=dyed]').click()
    await pick('curtain-import'); await top('de2')
    await expect(page.locator('#curtainPieces')).toBeHidden()
    await box.locator('[data-rh=start]').click()
    await expect(line).toContainText(zh?'不是布':'not fabric')
    await expect(box.locator('.rh-compare')).toContainText('Elbe Loom')
    await openTerms(page)
    await page.locator('[data-curtain-preset=finished]').click()
    await pick('curtain-label'); await top('de8')
    await expect(page.locator('#curtainMetres')).toBeHidden()
    await expect(who).toHaveAttribute('data-mood','open')
    await expect(box.locator('.rh-compare')).toHaveCount(0)
    await openTerms(page)
    await page.locator('#curtainPieces').fill('201')
    await expect(who).toHaveAttribute('data-mood','skeptical')
    await openTerms(page)
    await page.locator('#curtainPieces').fill('500')
    await page.locator('#curtainWash').uncheck()
    await expect(line.locator('p')).toHaveCount(2)
    await expect(page.locator('#list .lead').filter({hasText:'Havel Day'})).toContainText(zh?'缺少洗滌測試報告':'Wash test report required')
    const ranking=await page.locator('#list').innerText()
    await reply('promise').click()
    await expect(line).toBeFocused()
    await expect(line).toContainText(zh?'沒辦法放進檔案':'can’t file')
    await reply('insist').focus()
    await page.keyboard.press('Enter')
    await expect(line).toContainText(zh?'短大約 8 公分':'about 8 centimetres short')
    await expect(who).toHaveAttribute('data-mood','skeptical')
    await expect(box.locator('.rh-after')).toContainText(zh?'排洗滌測試':'Book a wash test')
    expect(await page.locator('#list').innerText()).toBe(ranking)
    await page.locator('#language').click()
    await expect(line).toContainText(zh?'about 8 centimetres short':'短大約 8 公分')
    await expect(page.locator('#curtainPieces')).toHaveValue('500')
    await page.reload()
    await expect(page.locator('#curtainDesk')).toBeVisible()
    await page.locator('#language').click()
    await box.locator('[data-rh=start]').click()
    await openTerms(page)
    await page.locator('#curtainPieces').fill('')
    await expect(who).toHaveAttribute('data-mood','neutral')
    await openTerms(page)
    await page.locator('[data-curtain-preset=finished]').click()
    await page.locator('[data-open="de8"]').click()
    await page.locator('.manage [data-action=out]:visible').first().click()
    await expect(box).toContainText(zh?'已被排除，預演暫停':'is excluded, so the rehearsal is paused')
    await pick('curtain-import')
    expect([...portraits]).toEqual(['albrecht'])
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.locator('[data-market="4"]').click()
    await expect(page.locator('#curtainDesk')).toBeHidden()
    await expect(page.locator('#petRehearsal')).toBeVisible()
    expect(errors).toEqual([])
  })
}

for (const width of [1440,390]) for (const lang of ['zh','en']) {
  test(`UK umbrella desk: Eleanor Shaw remembers a promise and leaves the ranking alone · ${width} ${lang}`,async({page})=>{
    const errors=[], portraits=new Set(), zh=lang==='zh'
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
    page.on('request',r=>{ if(/(albrecht|sato|shaw)-/.test(r.url())) portraits.add(r.url().split('/').pop().split('-')[0]) })
    await page.setViewportSize({width,height:900})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    await expect(page.locator('#umbrellaDesk')).toBeHidden()
    await page.locator('[data-market="5"]').click()
    const box=page.locator('#umbrellaRehearsal'), who=box.locator('.rh-who'), line=box.locator('.rh-line')
    const reply=id=>box.locator('[data-rh-reply='+id+']')
    await expect(box).toContainText(zh?'模擬買家・預寫反應':'Simulated buyer · Scripted reaction')
    await expect(page.locator('#list .lead')).toHaveCount(9)
    const ranking=await page.locator('#list').innerText()
    await box.locator('[data-rh=start]').click()
    await expect(who).toHaveAttribute('data-mood','neutral')
    await expect(line).toContainText(zh?'是現貨加印，還是':'printing on stock, or')
    await reply('promise').click()
    await expect(line).toBeFocused()
    await expect(line).toContainText(zh?'我拿什麼交給客戶':'what do I hand to my client')
    await expect(who).toHaveAttribute('data-mood','skeptical')
    await reply('correct').focus()
    await page.keyboard.press('Enter')
    await expect(who).toHaveAttribute('data-mood','open')
    await expect(line).toContainText(zh?'整套會一起到的部分':'everything arriving together')
    await expect(box.locator('.rh-after')).toContainText(zh?'兩項產品各排一條時程':'one timeline for each product')
    await openTerms(page)
    await page.locator('[data-umbrella-supply=stock]').click()
    await expect(box.locator('.rh-changed')).toBeVisible()
    await expect(who).toHaveAttribute('data-mood','skeptical')
    await openTerms(page)
    await page.locator('[data-umbrella-supply=made]').click()
    await reply('check').click()
    await page.locator('#language').click()
    await expect(line).toContainText(zh?'How would you handle two samples':'兩份樣品，您打算怎麼安排')
    await page.locator('#language').click()
    await reply('date').click()
    await expect(line).toContainText(zh?'兩份批樣表分開':'Two separate sheets')
    expect(await page.locator('#list').innerText()).toBe(ranking)
    await page.locator('[data-open="uk0"]').click()
    await page.locator('.manage [data-action=out]:visible').first().click()
    await expect(box).toContainText(zh?'已被排除，預演暫停':'is excluded, so the rehearsal is paused')
    expect([...portraits]).toEqual(['shaw'])
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.locator('[data-market="1"]').click()
    await expect(page.locator('#umbrellaDesk')).toBeHidden()
    await expect(page.locator('#curtainRehearsal')).toBeVisible()
    expect(errors).toEqual([])
  })
}

for(const width of [1440,390]) for(const lang of ['zh','en']) {
  test(`Singapore backpack trial: Marcus Tan reads the supply terms · ${width} ${lang}`,async({page})=>{
    const errors=[], zh=lang==='zh'
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
    await page.setViewportSize({width,height:900})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    await page.locator('[data-market="3"]').click()
    const box=page.locator('#backpackRehearsal'), who=box.locator('.rh-who'), line=box.locator('.rh-line')
    const reply=id=>box.locator('[data-rh-reply='+id+']')
    await expect(box).toContainText(zh?'模擬買家・預寫反應':'Simulated buyer · Scripted reaction')
    const outcome=await page.locator('#choice').innerText(), ranking=await page.locator('#list').innerText()
    await box.locator('[data-rh=start]').click()
    await expect(who).toHaveAttribute('data-mood','neutral')
    await expect(line).toContainText(zh?'你說 18 天':'You say 18 days')
    await reply('promise').click()
    await expect(line).toBeFocused()
    await expect(line).toContainText(zh?'我正在打字給客戶':'typing it to my client')
    await reply('correct').focus()
    await page.keyboard.press('Enter')
    await expect(who).toHaveAttribute('data-mood','open')
    await expect(line).toContainText(zh?'刪掉了':'deleted')
    // Talking never resets the form, the result or the ranking.
    await expect(page.locator('#choice')).toHaveText(outcome,{useInnerText:true})
    expect(await page.locator('#list').innerText()).toBe(ranking)
    await openTerms(page)
    await page.locator('#days').fill('26')
    await expect(box.locator('.rh-changed')).toBeVisible()
    await expect(line).toContainText(zh?'光出廠就要 26 天':'26 days, just to leave the factory')
    await reply('check').click()
    await expect(page.locator('#days')).toHaveValue('26')
    await page.locator('#language').click()
    await expect(line).toContainText(zh?'one bag with the logo':'印好標誌的包')
    await page.locator('#language').click()
    await openTerms(page)
    await page.locator('[data-example="1"]').click()
    await expect(line).toContainText(zh?'多出來的 400 件':'the other 400')
    await expect(box.locator('.rh-compare')).toContainText(zh?'阿聯':'UAE')
    await openTerms(page)
    await page.locator('#moq').fill('')
    await expect(box).toContainText(zh?'預演暫停':'Enter valid supply terms')
    await openTerms(page)
    await page.locator('[data-example="0"]').click()
    await page.locator('[data-open="sg0"]').click()
    await page.locator('.manage [data-action=out]:visible').first().click()
    await expect(box).toContainText(zh?'已被排除，預演暫停':'is excluded, so the rehearsal is paused')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.locator('[data-market="5"]').click()
    await expect(page.locator('#supplyDesk')).toBeHidden()
    await expect(page.locator('#umbrellaRehearsal')).toBeVisible()
    expect(errors).toEqual([])
  })
}

for(const width of [1440,390]) for(const lang of ['zh','en']) {
  test(`UAE wallpaper desk: Layla Haddad asks about the wall · ${width} ${lang}`,async({page})=>{
    const errors=[], portraits=new Set(), zh=lang==='zh'
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
    page.on('request',r=>{ if(/(albrecht|sato|shaw|tan|haddad|coleman)-(neutral|skeptical|open)/.test(r.url())) portraits.add(r.url().split('/').pop().split('-')[0]) })
    await page.setViewportSize({width,height:900})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    await page.locator('[data-market="0"]').click()
    const box=page.locator('#wallRehearsal'), who=box.locator('.rh-who'), line=box.locator('.rh-line')
    const reply=id=>box.locator('[data-rh-reply='+id+']')
    const ranking=await page.locator('#list').innerText(), outcome=await page.locator('#wallOutcome').innerText()
    await box.locator('[data-rh=start]').click()
    await expect(line).toContainText(zh?'第三卷的顏色深一點':'third roll is a shade darker')
    await reply('promise').click()
    await expect(line).toBeFocused()
    await expect(line).toContainText(zh?'第一卷和最後一卷打開':'first roll and the last roll')
    await expect(who).toHaveAttribute('data-mood','skeptical')
    await reply('correct').focus()
    await page.keyboard.press('Enter')
    await expect(who).toHaveAttribute('data-mood','open')
    expect(await page.locator('#list').innerText()).toBe(ranking)
    expect(await page.locator('#wallOutcome').innerText()).toBe(outcome)
    await openTerms(page)
    await page.locator('#wallFire').uncheck()
    await expect(box.locator('.rh-changed')).toBeVisible()
    await expect(line).toContainText(zh?'我沒找到防火測試報告':'couldn’t find a fire test report')
    await reply('check').click()
    await page.locator('#language').click()
    await expect(line).toContainText(zh?'who replaces them':'誰負責換')
    await page.locator('#language').click()
    await reply('date').click()
    await expect(box.locator('.rh-after')).toContainText(zh?'前、中、後各開一卷':'start, middle and end of the batch')
    await openTerms(page)
    await page.locator('#wallMoq').fill('')
    await expect(box).toContainText(zh?'預演暫停':'Enter a valid quantity')
    await openTerms(page)
    await page.locator('[data-wall-preset=standard]').click()
    await page.locator('[data-open="ae1"]').click()
    await page.locator('.manage [data-action=out]:visible').first().click()
    await expect(box).toContainText(zh?'已被排除，預演暫停':'is excluded, so the rehearsal is paused')
    expect([...portraits]).toEqual(['haddad'])
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(errors).toEqual([])
  })

  test(`US luggage desk: supply terms move the ranking and Ray Coleman answers · ${width} ${lang}`,async({page})=>{
    const errors=[], portraits=new Set(), zh=lang==='zh'
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
    page.on('request',r=>{ if(/(albrecht|sato|shaw|tan|haddad|coleman)-(neutral|skeptical|open)/.test(r.url())) portraits.add(r.url().split('/').pop().split('-')[0]) })
    await page.setViewportSize({width,height:900})
    await page.goto('/prototype/trade-radar/?guide=0&product=us&lang='+lang)
    const box=page.locator('#luggageRehearsal'), who=box.locator('.rh-who'), line=box.locator('.rh-line')
    const top=id=>expect(page.locator('#list [data-open]').first()).toHaveAttribute('data-open',id)
    const pick=id=>expect(page.locator('#luggageOutcome .winner')).toHaveAttribute('data-pick',id)
    const reply=id=>box.locator('[data-rh-reply='+id+']')
    await pick('luggage-dealer'); await top('us0')
    await box.locator('[data-rh=start]').click()
    await expect(line).toContainText(zh?'丹佛':'Denver')
    for(const [preset,route,lead] of [['large','luggage-import','us2'],['bare','luggage-kit','us1'],['untested','luggage-project','us9']]){
      await openTerms(page)
      await page.locator(`[data-luggage-preset=${preset}]`).click()
      await expect(page.locator(`[data-luggage-preset=${preset}]`)).toHaveAttribute('aria-pressed','true')
      await pick(route); await top(lead)
      await expect(who).toHaveAttribute('data-mood','skeptical')
    }
    await expect(page.locator('#list .lead').filter({hasText:'Aster Reach'})).toContainText(zh?'缺少輪子和拉桿測試':'Wheel and handle test required')
    await openTerms(page)
    await page.locator('[data-luggage-preset=bare]').click()
    await expect(line).toContainText(zh?'只剩三個輪子':'with three wheels')
    const ranking=await page.locator('#list').innerText()
    await reply('promise').click()
    await expect(line).toBeFocused()
    await expect(line).toContainText(zh?'郵資誰付':'Who pays the postage')
    await reply('insist').focus()
    await page.keyboard.press('Enter')
    await expect(line).toContainText(zh?'抽屜裡還留著':'in a drawer')
    expect(await page.locator('#list').innerText()).toBe(ranking)
    await page.locator('#language').click()
    await expect(page).toHaveURL(/product=us/)
    await expect(line).toContainText(zh?'in a drawer':'抽屜裡還留著')
    await page.locator('#language').click()
    await openTerms(page)
    await page.locator('#luggageSpares').selectOption('request')
    await expect(box.locator('.rh-changed')).toBeVisible()
    await expect(line).toContainText(zh?'等多久':'three-wheeled case')
    await page.locator('[data-open="us8"]').click()
    await page.locator('.manage [data-action=out]:visible').first().click()
    await expect(box).toContainText(zh?'已被排除，預演暫停':'is excluded, so the rehearsal is paused')
    expect([...portraits]).toEqual(['coleman'])
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.locator('[data-market="1"]').click()
    await expect(page.locator('#luggageDesk')).toBeHidden()
    await expect(page.locator('#curtainRehearsal')).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('Workspace first screen: six full companies on desktop, the list starts on a phone screen, nothing overflows',async({page})=>{
  for(const [width,height] of [[1440,900],[1280,800],[1100,800],[768,1024],[390,844],[320,740]]) for(const lang of ['zh','en']){
    await page.setViewportSize({width,height})
    await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
    await expect(page.locator('#list .lead')).toHaveCount(9)
    const seen=await page.evaluate(()=>{
      const rows=[...document.querySelectorAll('#list .lead')].map(r=>r.getBoundingClientRect())
      return {full:rows.filter(r=>r.bottom<=innerHeight).length,top:rows[0].top,over:document.documentElement.scrollWidth-innerWidth}
    })
    expect(seen.over).toBeLessThanOrEqual(0)
    if(width===1440) expect(seen.full).toBeGreaterThanOrEqual(6)
    if(width===390) expect(seen.top).toBeLessThan(height)
  }
})

test('Company table shows the fit number, keeps every shortlisted company and folds the filters',async({page})=>{
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/prototype/trade-radar/?guide=0&lang=en')
  const row=id=>page.locator('#list .lead').filter({has:page.locator(`[data-open=${id}]`)})
  await expect(row('ae0').locator('.score')).toHaveAttribute('data-fit','100')
  await expect(page.locator('#list')).not.toContainText('100')
  await expect(row('ae0').locator('.score')).toHaveText(/A$/)
  await expect(row('ae0').locator('.source-count')).toContainText('2')
  await expect(row('ae0').locator('.gate-pill')).toContainText('0/3')
  await expect(row('ae5').locator('.score')).toHaveAttribute('data-fit','')
  // Filters start folded and open from the keyboard.
  await expect(page.locator('#search')).toBeHidden()
  await page.locator('#filters>summary').focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#search')).toBeVisible()
  for(let i=0;i<5;i++) await page.locator('#list [data-action=short]').nth(i).click()
  await page.locator('[data-tab=short]').click()
  await expect(page.locator('#list .lead')).toHaveCount(5)
  await page.locator('[data-compare-mode=on]').click()
  await expect(page.locator('#compareDeck .cmp-card')).toHaveCount(4)
  await expect(page.locator('[data-compare-pick]')).toHaveCount(5)
})

for(const width of [1440,390]) for(const lang of ['zh','en']) {
  test(`Company panel: 100 to 300 bowls explains the new first company, tabs keep work, print is complete · ${width} ${lang}`,async({page})=>{
    const errors=[], zh=lang==='zh', drawer=width===390
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
    await page.addInitScript(()=>{window.print=()=>{}})
    await page.setViewportSize({width,height:844})
    await page.goto('/prototype/trade-radar/?guide=0&product=jp&lang='+lang)
    const panel=page.locator(drawer?'#drawer':'#panel'), first=page.locator('#list [data-open]').first()
    const pane=name=>panel.locator('#pane-'+name), tab=name=>panel.locator('#tab-'+name)
    const closed=()=>drawer?page.locator('#close').click():Promise.resolve()
    await first.click()
    await expect(page.locator('#company')).toHaveText('Pebble Paw Select')
    await expect(pane('overview').locator('.why')).toContainText(zh?'試單量 100 件':'Trial lot 100 units')
    await closed()
    await openTerms(page)
    await page.locator('#petMoq').fill('300')
    await expect(first).toHaveAttribute('aria-label','Daypack Tails Retail')
    await first.click()
    await expect(page.locator('#company')).toHaveText('Daypack Tails Retail')
    await expect(pane('overview').locator('.why')).toContainText(zh?'試單量 300 件':'Trial lot 300 units')
    await expect(pane('overview').locator('.now')).toContainText(zh?'查核未勾選':'Check not ticked')
    await expect(pane('overview').locator('.now')).toContainText(zh?'先交主管核准':'A manager approves before')
    // Keyboard: arrows wrap, Home and End jump, one tab stop.
    await tab('overview').focus()
    for(const [key,name] of [['ArrowLeft','contact'],['ArrowRight','overview'],['End','contact'],['Home','overview'],['ArrowRight','evidence']]){
      await page.keyboard.press(key)
      await expect(tab(name)).toBeFocused()
      await expect(tab(name)).toHaveAttribute('aria-selected','true')
      await expect(pane(name)).toBeVisible()
      await expect(panel.locator('[role=tabpanel]:visible')).toHaveCount(1)
      await expect(panel.locator('[role=tab][tabindex="0"]')).toHaveCount(1)
    }
    await expect(pane('evidence').locator('.source-note')).toContainText(zh?'不算 2 個獨立來源':'not 2 independent sources')
    await expect(pane('evidence').locator('.source-list li')).toHaveCount(2)
    // A draft and its edits survive tab switches; a new check marks the draft as older.
    await openBrief(panel)
    await panel.locator('.colleague label textarea').fill('Check barcode rules')
    await panel.locator('.compose').click()
    await panel.locator('.handoff textarea').fill('Edited by hand')
    await tab('qualification').click()
    await panel.locator('[data-gate-check=entity]').check()
    await expect(tab('qualification')).toHaveAttribute('aria-selected','true')
    await expect(panel.locator('[data-gate-check=entity]')).toBeFocused()
    await expect(panel.locator('.gate-chip')).toContainText('1 / 3')
    await tab('contact').click()
    await expect(panel.locator('.handoff textarea')).toHaveValue('Edited by hand')
    await expect(panel.locator('.colleague [role=status]')).toContainText(zh?'這份草稿還是舊的':'This draft is older')
    // Print from any tab prints one whole company.
    for(const name of ['evidence','contact']){
      await tab(name).click()
      await page.locator(name==='contact'?'[data-print-brief]':'#briefPrint').click()
      const report=page.locator('#companyReport')
      await expect(report).toHaveCount(1)
      for(const text of ['Daypack Tails Retail',zh?'A 優先研究':'A Research first','merchandising@daypacktailsretail.example','daypacktailsretail.example/catalogue','1/3',zh?'試單量 300 件':'Trial lot 300 units',zh?'待人工確認':'Ask a person'])
        await expect(report).toContainText(text)
      await expect(report).not.toContainText('Pebble Paw')
      await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
      await expect(report).toHaveCount(0)
    }
    if(drawer){
      expect(await panel.evaluate(d=>[...d.querySelectorAll('button,select,summary')].filter(x=>x.offsetParent&&x.getBoundingClientRect().height<43.5).length)).toBe(0)
      await page.keyboard.press('Escape')
      await expect(panel).toBeHidden()
      await expect(page.locator('#list [data-open=pet1]')).toBeFocused()
    }
    // The next company starts clean.
    await page.locator('#list [data-open=pet0]').click()
    await expect(tab('overview')).toHaveAttribute('aria-selected','true')
    await expect(panel.locator('.gate-chip')).toContainText('0 / 3')
    await tab('contact').click()
    await expect(panel.locator('.colleague label textarea')).toHaveValue('')
    await expect(panel.locator('.handoff')).toBeHidden()
    await closed()
    await page.locator('.pet-reset').click()
    await expect(first).toHaveAttribute('aria-label','Pebble Paw Select')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(errors).toEqual([])
  })
}

test('Company panel: a supply conflict and an empty record both say what to do next',async({page})=>{
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/prototype/trade-radar/?guide=0&lang=en')
  await openTerms(page)
  await page.locator('[data-wall-preset=residential]').click()
  await page.locator('[data-open=ae1]').click()
  await expect(page.locator('#pane-overview .why')).toHaveClass(/is-blocked/)
  await expect(page.locator('#pane-overview .now')).toContainText('Commercial fire test report required')
  await page.locator('[data-open=ae5]').click()
  await expect(page.locator('.dossier-facts .fit')).not.toContainText('0 / 100')
  await expect(page.locator('.dossier-facts .fit')).toContainText('Unknown')
  await page.locator('#tab-evidence').click()
  await expect(page.locator('#pane-evidence')).toContainText('Start with the company register')
})

for(const width of [1440,390]) for(const lang of ['zh','en']) {
  test(`Supply terms beside the list: one state, a stated cause, hold when nothing fits · ${width} ${lang}`,async({page})=>{
    const errors=[], zh=lang==='zh', phone=width===390
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
    await page.setViewportSize({width,height:844})
    await page.goto('/prototype/trade-radar/?guide=0&product=jp&lang='+lang)
    const box=page.locator('#terms'), out=page.locator('#steps'), top=page.locator('#list [data-open]').first()
    const pickMarket=async i=>{await page.locator(`[data-market="${i}"]`).click();await expect(box).toBeVisible();await box.evaluate(d=>{d.open=true})}
    await expect(box.locator('.terms-now')).toContainText(zh?'起訂量 100':'MOQ 100')
    if(phone){
      await expect(box).not.toHaveAttribute('open','')
      await box.locator('summary').click()
    }
    // The quick field drives the desk field, and the desk field drives the quick one.
    const quick=page.locator('#petMoq')
    await expect(box.locator('#petMoq')).toBeVisible()
    await expect(page.locator('#petDesk input')).toHaveCount(0)
    await quick.fill('')
    await quick.pressSequentially('300')
    await expect(page.locator('#petMoq')).toHaveValue('300')
    await expect(top).toHaveAttribute('data-open','pet1')
    await expect(out).toContainText('Daypack Tails Retail')
    await expect(out).toContainText(zh?'你把起訂量從「100 件」改成「300 件」。Pebble Paw Select 不再排第一：這裡假設它首批最多收 120 件，你的起訂量是 300 件':'You changed MOQ from “100 pcs” to “300 pcs”. Pebble Paw Select is no longer first. We assume it takes at most 120 pcs at first; your minimum is 300')
    await expect(page.locator('#petDesk .terms-echo')).toContainText(zh?'「100 件」改成「300 件」':'“100 pcs” to “300 pcs”')
    await page.waitForTimeout(1600)
    await openTerms(page)
    await page.locator('#petMoq').fill('310')
    await expect(quick).toHaveValue('310')
    await expect(out).toContainText(zh?'先查的對象沒有變':'The first company to check stays the same')
    await quick.fill('')
    await expect(out).toContainText(zh?'先暫緩':'Hold for now')
    await openTerms(page)
    await box.locator('[data-pet-reset]').click()
    await expect(quick).toHaveValue('100')
    await expect(top).toHaveAttribute('data-open','pet0')
    // Every market: change, cause, exclude, restore. The list and the desk name the same company.
    for(const [i,change,cause,first] of [
      [0,()=>page.locator('#wallFire').uncheck(),zh?'防火報告從「有」改成「沒有」':'Fire report from “yes” to “no”','ae0'],
      [1,()=>page.locator('#curtainSupply').selectOption('finished'),zh?'供貨形式':'Supply','de3'],
      [2,()=>page.locator('#luggageSpares').selectOption('none'),zh?'備品':'Spare parts','us1']]){
      await pickMarket(i)
      await change()
      await expect(out).toContainText(cause)
      await expect(top).toHaveAttribute('data-open',first)
      const name=await top.getAttribute('aria-label')
      await expect(out).toContainText(name)
      await page.locator('#list [data-open]').first().click()
      await page.locator('.manage [data-action=out]:visible').first().click()
      await expect(out).toContainText((zh?'你排除了 ':'You excluded ')+name)
      const next=await top.getAttribute('aria-label')
      const desk=page.locator(['#wallOutcome','#curtainOutcome','#luggageOutcome'][i]+' .winner')
      await expect(desk).toContainText(next)
      await expect(out).toContainText(next)
      await page.locator('[data-tab=out]').click()
      await page.locator(`#list [data-open="${first}"]`).click()
      await page.locator('.manage [data-action=out]:visible').first().click()
      await page.locator('[data-tab=all]').click()
      await expect(top).toHaveAttribute('data-open',first)
    }
    await pickMarket(3)
    await openTerms(page)
    await page.locator('#moq').fill('900')
    await expect(out).toContainText(zh?'可以先暫緩':'It is fine to hold')
    // UK: the choice never re-ranks, and says so. The jump reaches the desk and the buyer.
    await pickMarket(5)
    const ranking=await page.locator('#list').innerText()
    await openTerms(page)
    await box.locator('[data-umbrella-supply=made]').click()
    await expect(page.locator('[data-umbrella-supply=made]')).toHaveAttribute('aria-pressed','true')
    await expect(out).toContainText(zh?'排名不變':'The ranking stays the same')
    expect(await page.locator('#list').innerText()).toBe(ranking)
    await openTerms(page)
    await page.locator('[data-umbrella-supply=stock]').click()
    await expect(box.locator('[data-umbrella-supply=stock]')).toHaveAttribute('aria-pressed','true')
    for(const [i,desk] of [[0,'#wallRehearsal'],[1,'#curtainRehearsal'],[2,'#luggageRehearsal'],[3,'#backpackRehearsal'],[4,'#petRehearsal'],[5,'#umbrellaRehearsal']]){
      await pickMarket(i)
      await page.evaluate(()=>scrollTo(0,0))
      await box.locator('[data-terms-jump]').click()
      const y=await page.locator(desk).evaluate(d=>d.closest('.supply').getBoundingClientRect().top)
      expect(Math.abs(y)).toBeLessThan(400)
      await expect(page.locator(desk)).toBeVisible()
    }
    if(phone){
      const edge=await page.evaluate(()=>[...document.querySelectorAll('.radar-actions button:not([hidden])')].map(b=>b.getBoundingClientRect()).every(r=>r.left>=0&&r.right<=innerWidth&&r.height>=44))
      expect(edge).toBe(true)
    }
    expect(await page.evaluate(()=>document.querySelectorAll('[id]').length===new Set([...document.querySelectorAll('[id]')].map(x=>x.id)).size)).toBe(true)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(errors).toEqual([])
  })
}

test('Shortlist of six: the list keeps all, the visitor picks four, print matches the choice',async({page})=>{
  await page.addInitScript(()=>{window.print=()=>{}})
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/prototype/trade-radar/?guide=0&lang=en')
  for(let i=0;i<6;i++) await page.locator('#list [data-action=short]').nth(i).click()
  await page.locator('[data-tab=short]').click()
  await expect(page.locator('#list .lead')).toHaveCount(6)
  await expect(page.locator('#compareDeck .cmp-card')).toHaveCount(0)
  await page.locator('[data-compare-mode=on]').click()
  await expect(page.locator('#list')).toBeHidden()
  await expect(page.locator('.compare-picker legend')).toContainText('Selected 4 of 6')
  const picks=page.locator('[data-compare-pick]')
  await expect(picks).toHaveCount(6)
  await expect(picks.nth(4)).toBeDisabled()
  const out=await picks.nth(0).getAttribute('data-compare-pick'), into=await picks.nth(5).getAttribute('data-compare-pick')
  const nameOf=async id=>(await page.locator(`label:has([data-compare-pick="${id}"])`).innerText()).trim()
  await picks.nth(0).focus()
  await page.keyboard.press('Space')
  await expect(page.locator(`[data-compare-pick="${out}"]`)).toBeFocused()
  await expect(page.locator('.compare-picker legend')).toContainText('Selected 3 of 6')
  await page.locator(`[data-compare-pick="${into}"]`).check()
  await expect(page.locator(`[data-compare-id="${into}"]`)).toBeVisible()
  await expect(page.locator(`[data-compare-id="${out}"]`)).toHaveCount(0)
  const [gone,added]=[await nameOf(out),await nameOf(into)]
  await page.locator('#comparePrint').click()
  const report=page.locator('#companyReport')
  await expect(report.locator('thead')).toContainText(added)
  await expect(report.locator('thead')).not.toContainText(gone)
  await expect(report).toContainText('Comparing 4 of 6 shortlisted companies')
  await expect(report).toContainText('Not in this table')
  await expect(report).toContainText(gone)
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')))
  await page.locator('[data-compare-mode=off]').click()
  await expect(page.locator('#list .lead')).toHaveCount(6)
})

for(const width of [1440,390]) for(const lang of ['zh','en']) {
  test(`Four steps: a first visitor always has one thing to do next, for all eight products · ${width} ${lang}`,async({page})=>{
    const errors=[], zh=lang==='zh', phone=width===390
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
    await page.setViewportSize({width,height:844})
    await page.goto('/prototype/trade-radar/?lang='+lang)
    const rail=page.locator('#steps'), now=rail.locator('[data-step-do]'), at=n=>expect(rail.locator('[aria-current=step]')).toHaveAttribute('data-step',String(n))
    const first=page.locator('#list [data-open]').first()
    const story={ae:['ae0','ae1'],de:['de0','de3'],us:['us0','us1'],sg:['sg0','pack-ae0'],jp:['pet0','pet1'],uk:['uk0','uk0'],au:['au2','au0'],'tools-us':['hw-b2','hw-b2']}
    for(const id of ['ae','de','us','sg','jp','uk','au','tools-us']){
      await at(2)
      await expect(now).toBeInViewport()
      await expect(first).toHaveAttribute('data-open',story[id][0])
      await now.click()
      await at(3)
      await expect(first).toHaveAttribute('data-open',story[id][1])
      await expect(rail).toContainText(await first.getAttribute('aria-label'))
      await now.click()
      if(phone){
        await expect(page.locator('#drawer')).toBeVisible()
        await page.keyboard.press('Escape')
      }
      await at(4)
      if(!phone) await expect(page.locator('#buyerCard')).toHaveClass(/is-now/)
      // The practice CTA names the simulated buyer's company, which is not always the ranked first company.
      const practiceFirm=(await page.locator('#buyerCard small').innerText()).split('·').at(-1).trim()
      await expect(now).toContainText(practiceFirm)
      await expect(now).toContainText((await page.locator('#buyerCard b').innerText()).trim())
      await now.click()
      const talk=page.locator('.buyer-rehearsal:visible')
      await expect(talk.locator('.rh-line')).toBeInViewport()
      await expect(talk.locator('.rh-id b').first()).toHaveText(await page.locator('#buyerCard b').innerText())
      if(phone){
        await page.locator('#toSteps').click()
        await expect(rail).toBeInViewport()
        await expect(page.locator('#toSteps')).toBeHidden()
      }
      await expect(now).toContainText(zh?'下一個產品':'Next product')
      await now.click()
    }
    // Back at the first product, its round is remembered for this visit. Excluding the buyer pauses the card.
    await expect(rail.locator('.is-done')).toHaveCount(4)
    await page.locator('[data-open=ae1]').click()
    await page.locator('.manage [data-action=out]:visible').first().click()
    await expect(page.locator('#buyerCard button')).toBeDisabled()
    // A custom search has no guide.
    await openFilters(page)
    await page.locator('[name=product]').fill('Notebook')
    await page.locator('#search button.primary').click()
    await expect(rail).toBeHidden()
    await expect(page.locator('#buyerCard')).toBeHidden()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(errors).toEqual([])
  })
}

for(const lang of ['zh','en']) test(`Answer first, for all eight products: region, first question, one place to edit, guide matches · ${lang}`,async({page})=>{
  await page.setViewportSize({width:1440,height:900})
  await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
  const answer=page.locator('#steps'), zh=lang==='zh'
  const where=zh?['阿拉伯聯合大公國','德國','美國','新加坡','日本','英國','澳洲','美國']:['United Arab Emirates','Germany','United States','Singapore','Japan','United Kingdom','Australia','United States']
  for(let i=0;i<8;i++){
    await page.locator(`[data-market="${i}"]`).click()
    const first=page.locator('#list [data-open]').first(), name=await first.getAttribute('aria-label')
    await expect(answer.locator('.ans-who strong')).toHaveText(name)
    await expect(answer.locator('.ans-where')).toHaveText(where[i])
    await expect(page.locator('.meta b')).toContainText(where[i])
    expect((await answer.locator('.ans-ask dd').innerText()).length).toBeGreaterThan(5)
    await expect(answer).toBeInViewport({ratio:1})
    await expect(page.locator('#list')).not.toContainText(/\b(100|9[0-9]|7[0-9]) *\/ *100/)
    // The desk below shows the trial and the buyer, not a second set of controls.
    expect(await page.locator('.desk-controls').count()).toBe(1)
    await expect(page.locator('#terms .desk-controls')).toBeVisible()
    // The product picture is big enough to carry the page.
    expect((await page.locator(`[data-market="${i}"] img`).boundingBox()).height).toBeGreaterThan(110)
    // The three-sentence guide names the companies this product really puts first.
    await page.locator('#guideOpen').click()
    const told=page.locator('#guide .guide-steps li').nth(1)
    await expect(told).toContainText(name)
    await page.keyboard.press('Escape')
    await answer.locator('[data-step-do=try]').click()
    await expect(answer.locator('.ans-why')).toContainText(zh?'改成「':' to “')
    const second=await first.getAttribute('aria-label')
    await expect(answer.locator('.ans-who strong')).toHaveText(second)
    await page.locator('#guideOpen').click()
    await expect(told).toContainText(second)
    await page.keyboard.press('Escape')
    if(i===3) await expect(answer.locator('.ans-where')).toHaveText(zh?'阿拉伯聯合大公國':'United Arab Emirates')
  }
})

for(const lang of ['zh','en']) test(`Phone: the products say they scroll, and an open company leads straight to the buyer · ${lang}`,async({page})=>{
  const zh=lang==='zh', errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setViewportSize({width:390,height:844})
  await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
  await expect(page.locator('#marketsHint')).toBeInViewport()
  await expect(page.locator('#marketsHint')).toContainText(zh?'左右滑動 · 8 款產品':'Swipe · 8 products')
  expect((await page.locator('#list .lead').first().boundingBox()).y).toBeLessThan(844)
  for(let i=0;i<8;i++){
    await page.locator(`[data-market="${i}"]`).click()
    await page.locator('#list [data-open]').first().click()
    const next=page.locator('#drawer [data-next-talk]')
    // In reach without scrolling, on every tab.
    for(const tab of ['overview','qualification','contact']){
      await page.locator('#drawer #tab-'+tab).click()
      await expect(next).toBeInViewport({ratio:1})
    }
    await next.click()
    await expect(page.locator('#drawer')).toBeHidden()
    const line=page.locator('.buyer-rehearsal:visible .rh-line')
    await expect(line).toBeInViewport()
    await expect(line).toBeFocused()
    await expect(page.locator('#steps li').nth(3)).toHaveClass(/is-done/)
  }
  // No buyer to practise with, no button.
  await page.locator('[data-market="0"]').click()
  await page.locator('[data-open=ae1]').click()
  await page.locator('#drawer .manage [data-action=out]').click()
  await page.locator('#list [data-open]').first().click()
  await expect(page.locator('#drawer')).toBeVisible()
  await expect(page.locator('[data-next-talk]')).toHaveCount(0)
  await page.setViewportSize({width:1440,height:900})
  await expect(page.locator('#marketsHint')).toBeHidden()
  await expect(page.locator('[data-next-talk]')).toHaveCount(0)
  expect(errors).toEqual([])
})

for(const width of [1440,390]) test(`All eight trial desks share one layout: large picture, buyer, result, no overlap while scrolling · ${width}`,async({page})=>{
  const desks=['#wallDesk','#curtainDesk','#luggageDesk','#supplyDesk','#petDesk','#umbrellaDesk','#flaskDesk','#toolsDesk']
  await page.setViewportSize({width,height:900})
  await page.goto('/prototype/trade-radar/?guide=0&lang=zh')
  for(let i=0;i<8;i++){
    await page.locator(`[data-market="${i}"]`).click()
    const desk=page.locator(desks[i]), art=desk.locator('img[class$="-art"]')
    await expect(art).toBeVisible()
    for(const talking of [false,true]){
      if(talking) await desk.locator('[data-rh=start]').click()
      const seen=await desk.evaluate(async d=>{
        const img=d.querySelector('img[class$="-art"]'), box=e=>e.getBoundingClientRect(), o=box(d), a=box(img), k=box(d.querySelector('.buyer-rehearsal'))
        const result=d.querySelector('.winner'), top=o.top+scrollY
        let overlap=0
        for(let y=top-600;result&&y<top+d.offsetHeight;y+=120){
          scrollTo(0,y)
          await new Promise(r=>requestAnimationFrame(r))
          const p=box(img), q=box(result)
          if(p.right>q.left+2&&q.right>p.left+2) overlap=Math.max(overlap,Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top))
        }
        return {left:a.left-o.left,share:a.width/o.width,buyer:(k.left-o.left)/o.width,overlap,loaded:img.naturalWidth>0}
      })
      expect(seen.left,desks[i]).toBeLessThan(2)
      expect(seen.overlap,desks[i]).toBeLessThanOrEqual(0)
      if(width===1440){
        expect(seen.share).toBeGreaterThan(.45)
        expect(seen.buyer).toBeGreaterThan(.5)
      } else expect(seen.share).toBeGreaterThan(.95)
    }
  }
  // The walkthrough has its own picture of the bag, so it is not shown twice.
  await page.goto('/prototype/trade-radar/?task=P&lang=zh')
  await expect(page.locator('#journey .pack img')).toBeVisible()
  await expect(page.locator('.backpack-art')).toBeHidden()
})

for(const [width,lang] of [[1440,'zh'],[390,'en']]) test(`After the talk each buyer leaves one answer and one next work · ${width} ${lang}`,async({page})=>{
  const errors=[], zh=lang==='zh'
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
  await page.setViewportSize({width,height:900})
  await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
  const goes=['supplier-scorecard','commercial-pack','trade-profit-navigator','commercial-decision-desk','before-sailing','case=sample','research=au']
  for(let i=0;i<7;i++){
    await page.locator(`[data-market="${i}"]`).click()
    if(i===4){ await openTerms(page); await page.locator('#petMoq').fill('300') }
    const talk=page.locator('.buyer-rehearsal:visible'), door=talk.locator('.rh-door')
    await talk.locator('[data-rh=start]').click()
    await expect(door).toHaveCount(0)
    await talk.locator('[data-rh-reply]').first().click()
    await talk.locator('[data-rh-reply]').first().click()
    await expect(door.locator('.door-answer')).toBeVisible()
    await expect(door.locator('.door-next')).toHaveAttribute('href',new RegExp(goes[i]))
    const ranking=await page.locator('#list').innerText(), before=await door.locator('.door-answer').innerText()
    await door.locator('.door-edit summary').click()
    const field=door.locator('[data-door-field]').first()
    await field.fill('1')
    await expect(field).toBeFocused()
    await expect(door.locator('.door-answer')).not.toHaveText(before)
    await field.fill('')
    await expect(door.locator('.door-answer')).toContainText(zh?'填完整':'every number')
    // These numbers are the visitor's own sums; they never touch the terms, the talk or the ranking.
    expect(await page.locator('#list').innerText()).toBe(ranking)
    await expect(talk.locator('.rh-after')).toBeVisible()
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  expect(errors).toEqual([])
  for(const [path,from,back] of [['/prototype/before-sailing/','jp',zh?'寵物摺疊水碗':'Pet bowls'],['/prototype/supplier-scorecard/','ae',zh?'壁紙':'Wallpaper'],['/commercial-pack/','de',zh?'窗簾':'Curtain']]){
    await page.goto(`${path}?lang=${lang}&product=curtain&from=radar-${from}`)
    const link=page.locator('#radarReturn a')
    await expect(link).toContainText(back)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await link.click()
    await expect(page.locator('#steps')).toBeVisible()
    await page.goto(`${path}?lang=${lang}`)
    await expect(page.locator('#radarReturn')).toHaveCount(0)
  }
})

for(const [width,lang] of [[1440,'zh'],[390,'en']]) test(`My list answers first, moves with one answer and leaves the sample ranking alone · ${width} ${lang}`,async({page})=>{
  const errors=[], zh=lang==='zh', outside=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{ if(m.type()==='error') errors.push(m.text()) })
  await page.setViewportSize({width,height:900})
  await page.goto('/prototype/trade-radar/?guide=0&lang='+lang)
  for(let i=0;i<7;i++){
    await page.locator(`[data-market="${i}"]`).click()
    await expect(page.locator('#ownListOpen')).toBeVisible()
  }
  await page.locator('[data-market="1"]').click()
  const ranking=await page.locator('#list').innerText()
  await page.locator('#ownListOpen').click()
  const own=page.locator('#ownList'), rows=own.locator('[data-own]')
  await expect(own.locator('.ol-answer h3')).toHaveText(zh?'範例進口商 A':'Sample Importer A')
  await rows.filter({hasText:/ B/}).click()
  await expect(own.locator('.is-blocking')).toHaveCount(1)
  await own.locator('[name=ol-asia][value=YES]').check()
  await expect(own.locator('.ol-answer h3')).toHaveText(zh?'範例經銷商 B':'Sample Distributor B')
  await expect(own.locator('[name=ol-asia][value=YES]')).toBeFocused()
  await own.locator('.ol-market summary').click()
  await expect(own.locator('.ol-checks')).toContainText('EN 13120')
  // Pasted names replace the examples, stay text, and never leave the page.
  page.on('request',r=>outside.push(r.url()+(r.postData()??'')))
  await own.locator('#ol-names').fill('Northwind <img src=x>\nSecond Co\nsecond co')
  await own.locator('[data-own-add]').click()
  await expect(rows).toHaveCount(2)
  await expect(own.locator('.ol-list img')).toHaveCount(0)
  await expect(own.locator('.ol-answer small').first()).toContainText(zh?'先別寄信':'Hold the email')
  const [file]=await Promise.all([page.waitForEvent('download'),own.locator('[data-own-text]').click()])
  expect(file.suggestedFilename()).toBe('TradeRadar-my-list.md')
  expect(outside.filter(u=>!u.startsWith('blob:'))).toEqual([])
  expect(await page.evaluate(()=>JSON.stringify(localStorage)+location.href)).not.toContain('Northwind')
  expect(await own.evaluate(e=>e.scrollWidth-e.clientWidth)).toBeLessThanOrEqual(0)
  await page.keyboard.press('Escape')
  await expect(own).toHaveCount(0)
  await expect(page.locator('#ownListOpen')).toBeFocused()
  expect(await page.locator('#list').innerText()).toBe(ranking)
  await page.locator('#ownListOpen').click()
  await expect(rows).toHaveCount(2)
  await own.locator('[data-own-clear]').click()
  await expect(rows).toHaveCount(0)
  await expect(own.locator('[data-own-print]')).toBeDisabled()
  await page.goto('/prototype/trade-radar/?guide=0&list=own&lang='+lang)
  await expect(own.locator('.ol-answer h3')).toBeVisible()
  // The guide names the list and opens it.
  await page.goto('/prototype/trade-radar/?guide=1&lang='+lang)
  await expect(page.locator('#guide .guide-next li')).toHaveCount(2)
  await page.locator('#guide [data-own-list]').click()
  await expect(page.locator('#guide')).toBeHidden()
  await expect(own.locator('.ol-answer h3')).toBeVisible()
  expect(errors).toEqual([])
})

for (const lang of ['zh', 'en']) for (const width of [390, 1440]) {
  test(`Eighth product (tools-us) from homepage: 17.21% -> FX 29.5 12.77% -> reset, card export, share & engine sync · ${width} ${lang}`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const errors = [], zh = lang === 'zh'
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })

    // Enter from homepage TradeRadar feature
    await page.goto('/?lang=' + lang)
    await expect(page.locator('#trade-radar')).toContainText(zh ? '八款產品' : 'Eight products')
    await page.locator('#trade-radar a').click()
    await expect(page.locator('#markets button')).toHaveCount(8)
    await expect(page.locator('#markets [data-market="0"]')).toHaveAttribute('aria-pressed', 'true')

    // Select 8th product (MIT Hardware Tools · USA)
    await page.locator('#markets [data-market="7"]').click()
    await expect(page.locator('#toolsDesk')).toBeVisible()
    await expect(page.locator('#toolsDesk')).toContainText(zh ? '台灣製造（Made in Taiwan，MIT）' : 'Made in Taiwan (MIT)')
    await expect(page.locator('#toolsOutcome')).toContainText('17.21%')
    await expect(page.locator('#list [data-open]').first()).toHaveAttribute('data-open', 'hw-b2')
    await expect(page.locator('#list')).toContainText('Cascadia Fastener & Pro')
    await expect(page.locator('#list')).toContainText('Heartland Tool Supply')
    await expect(page.locator('#list')).toContainText('Apex National Retail Chain')
    await expect(page.locator('#list')).not.toContainText('Juniper Route')

    // FX 32.0 -> 29.5 drops adjusted contribution to 12.77% (< 15% redline => Hold)
    if (width === 390) await page.locator('#terms summary').click()
    await page.locator('#toolsFx').selectOption('29.5')
    await expect(page.locator('#toolsOutcome')).toContainText('12.77%')
    await expect(page.locator('#steps')).toContainText('12.77%')
    await expect(page.locator('#steps .ans-who strong')).toHaveText(zh ? '目前沒有合適的對象' : 'Nobody yet')

    // Open Diagnostic Engine directly from tools-us: inherits socket-wrench-set + FX 29.5 (12.77%)
    await page.locator('[data-open-tools-engine]').click()
    await expect(page.locator('#diagnosticEngine')).toBeVisible()
    await expect(page.locator('#diagnosticEngine')).toContainText('12.77%')
    await page.locator('[data-diag-exit]').click()
    await expect(page.locator('#diagnosticEngine')).toBeHidden()

    // Reset restores 50% / FX 32.0 => 17.21%
    if (width === 390 && !(await page.locator('[data-tools-reset]').isVisible())) {
      await page.locator('#terms summary').click()
    }
    await page.locator('[data-tools-reset]').click()
    await expect(page.locator('#toolsOutcome')).toContainText('17.21%')
    await expect(page.locator('#steps .ans-who strong')).toHaveText('Cascadia Fastener & Pro')

    // Opportunity card opens cleanly with MIT tools content
    await page.locator('#cardLaunch .take-opportunity').click()
    const card = page.locator('#opportunity')
    await expect(card).toBeVisible()
    await expect(card.locator('textarea')).toHaveValue(/Cascadia Fastener & Pro/)
    await expect(card.locator('textarea')).toHaveValue(/17\.21%/)
    await page.keyboard.press('Escape')
    await expect(card).toHaveCount(0)

    // Share copies ?product=tools-us and reopening lands directly on tools-us
    await page.locator('#share').click()
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    expect(copied).toContain('product=tools-us')
    await page.goto(copied)
    await expect(page.locator('#markets [data-market="7"]')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#toolsOutcome')).toContainText('17.21%')

    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(errors).toEqual([])
  })
}
