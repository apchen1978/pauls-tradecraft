import {test,expect} from '@playwright/test'
import {evaluateToolsOffer} from '../public/prototype/trade-radar/tools-routes.js'
import {packDays} from '../public/prototype/trade-radar/negotiation/terms.js'

for(const [width,lang] of [[390,'zh'],[1440,'en']]){
  test('Two worked examples and no extra prompts on the other six '+lang,async({browser,baseURL})=>{
    const p=await browser.newPage({baseURL,viewport:{width,height:width===390?844:900},hasTouch:width===390,reducedMotion:'reduce'})
    const click=async locator=>width===390?locator.tap():locator.press('Enter')
    await p.goto('/?lang='+lang+'&object=uk#signature-story')
    const reveal=p.locator('.reveal-study')
    // No answer, no reasoning and no buyer's question before a first choice.
    await expect(p.locator('.sig-outcome')).not.toContainText(/\d/)
    await expect(reveal).toHaveCount(0)
    await expect(p.locator('.sig-next')).toHaveCount(0)
    await expect(p.locator('.sig-choice [aria-pressed=true]')).toHaveCount(0)
    await click(p.locator('.sig-choice button').first())
    await expect(p.locator('.sig-outcome strong')).toContainText('54')
    await expect(p.locator('.sig-memory')).toHaveCount(0)
    await expect(p.locator('.sig-next')).toBeVisible()
    await expect(reveal).not.toHaveAttribute('open','')
    await click(reveal.locator('summary'))
    for(const i of [0,1]){
      await click(p.locator('.sig-choice button').nth(2+i))
      await expect(reveal.locator('.reveal-bars strong')).toHaveText([0,2].map(m=>(packDays(m).finish+4*i)+(lang==='zh'?' 天':' days')))
    }
    await click(p.locator('.sig-shelf button').nth(7))
    await expect(p.locator('.sig-outcome')).not.toContainText(/\d/)
    await click(p.locator('.sig-choice').last().locator('button').nth(1))
    await expect(p.locator('.sig-outcome strong')).toHaveText('17.21%')
    await click(reveal.locator('summary'))
    const dollars=share=>evaluateToolsOffer({sellerDutySharePct:share,fxRateTwdPerUsd:32}).active.sellerDutyUsd.toLocaleString('en-US')
    await expect(reveal.locator('dd').last()).toHaveText('US$'+dollars(50))
    for(const i of [0,2]){
      await click(p.locator('.sig-choice').last().locator('button').nth(i))
      await expect(reveal.locator('.reveal-answer')).toContainText('US$'+dollars(50*i))
    }
    for(const i of [0,2,3,4,5,6]){
      await click(p.locator('.sig-shelf button').nth(i))
      await expect(reveal).toHaveCount(0)
    }
    await p.goto('/?lang='+lang+'&object=tools-us&piece=imagined-harbor&lens=art#signature-story')
    await click(p.locator('.sig-go button'))
    await expect(reveal.locator('dd').last()).toHaveText('US$1,590')
    await expect(reveal.locator('summary')).toBeInViewport()
    expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()
    await p.close()
  })
}
test('A matching Lounge source never offers another player or claims playback',async({page})=>{
  for(const [key,item,art] of [['adagio','de','room01-taipei-window-101'],['rain-at-the-shikumen','uk','london-rain'],['lights-at-the-landing','us','flight-tag']]){
    const path='/?lang=en&lens=art&object='+item+'&piece='+art+'&track='
    await page.goto(path+key+'#signature-story')
    await expect(page.locator('.sig-origin-track')).toContainText('From ')
    await expect(page.locator('.sig-pairing a[href*="music-lounge"]')).toHaveCount(0)
    await page.goto(path+'unknown#signature-story')
    await expect(page.locator('.sig-pairing a[href*="music-lounge"]')).toHaveAttribute('href','/music-lounge/?lang=en#'+key)
  }
})
