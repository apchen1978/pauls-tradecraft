import {test,expect} from '@playwright/test'
import {PIECES} from '../public/gallery/pieces.js'
import {stories} from '../public/prototype/trade-radar/object-stories.js'
import {behind} from '../public/gallery/behind-the-object.js'

test('One bilingual note for every object frame, none for unrelated art',()=>{
  const frames=Object.entries(stories).flatMap(([id,[,scenes]])=>scenes.map(([key])=>[id,key]))
  expect(frames).toHaveLength(17)
  for(const lang of ['zh','en']){
    const paired=PIECES.filter(p=>behind(p.id,lang))
    expect(paired).toHaveLength(frames.length)
    expect(new Set(paired.map(p=>behind(p.id,lang).note)).size).toBe(frames.length)
    for(const [id,key] of frames){
      expect(paired.some(p=>p.id===key)).toBeTruthy()
      expect(behind(key,lang).url).toBe('/?lang='+lang+'&object='+id+'&lens=art&piece='+key+'#signature-story')
    }
  }
  expect(behind('__proto__','zh')).toBeNull()
})

for(const lang of ['zh','en'])for(const width of [390,1440]){
  test('Exact painting, navigation and memory '+lang+' '+width,async({browser,baseURL})=>{
    test.setTimeout(120000)
    const page=await browser.newPage({baseURL,viewport:{width,height:width===390?844:900},hasTouch:width===390,reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const go=async s=>width===390?page.locator(s).tap():page.locator(s).press('Enter')
    await page.goto('/?lang='+lang+'&object=uk#signature-story')
    await go('.sig-choice:has(+ .sig-choice) button:last-child')
    await expect(page.locator('.sig-outcome strong')).toContainText('47')
    await go('.sig-tabs button:last-child')
    await go('.sig-choice button:nth-of-type(2)')
    await go('.sig-go a')
    await expect(page.locator('#viewer[open] #behind-link')).toHaveAttribute('href',behind('ws-seoul',lang).url)
    await expect(page.locator('#viewer-room-link')).toHaveAttribute('href',/conversation.html#seoul/)
    await go('#behind-link')
    await expect(page.locator('.sig-picture img')).toHaveAttribute('src',/ws-seoul/)
    await expect(page.locator('.sig-go a')).toHaveAttribute('href','/gallery/?lang='+lang+'#ws-seoul')
    await go('.sig-tabs button:first-child')
    await expect(page.locator('.sig-outcome strong')).toContainText('47')
    await page.goto('/?lang='+lang+'&object=uk&via=buyer&lens=trade#signature-story')
    await expect(page.locator('.sig-outcome strong')).toContainText('54')
    await page.goto('/?lang='+lang+'&object=uk&lens=art&piece=ws-tokyo#signature-story')
    await expect(page.locator('.sig-picture img')).toHaveAttribute('src',/london-rain/)
    await page.goto('/gallery/?lang='+lang+'#london-rain')
    const pos=PIECES.findIndex(p=>p.id==='london-rain')
    const adjacent=PIECES.slice(pos+1).findIndex(p=>!behind(p.id,lang))
    expect(adjacent).toBeGreaterThanOrEqual(0)
    for(let i=0;i<=adjacent;i++)await go('#next')
    await expect(page.locator('#behind-object')).toBeHidden()
    await expect(page.locator('#behind-link')).not.toHaveAttribute('href',/.+/)
    expect(errors).toEqual([])
    await page.close()
  })
}
