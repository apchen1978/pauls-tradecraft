import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {acts,fresh,revise,model} from '../public/prototype/carry-on-service/model.js'
import {feedback} from '../public/prototype/carry-on-service/analysis.js'
import {quotes} from '../public/prototype/carry-on-service/quotes.js'

test('Both channels keep the invoice basis and gate the allowance independently',()=>{
  let paths=0
  function walk(a,i){
    if(i<5){
      for(const choice of acts[i].choices) walk(revise(a,i,'choice',choice),i+1)
      return
    }
    paths++
    const rate=a[3].choice==='cut'?2750:2850
    for(const wholesale of [true,false]){
      const m=model(a,wholesale)
      expect(m.invoice).toBe(rate*2000)
      expect(m.exposure).toBe(60*(wholesale?rate:9999))
      expect(m.cap).toBe(10*rate)
      expect(m.allowance).toBe(20*rate)
      expect(m.ready).toBe(false)
      for(const zh of [true,false]){
        const f=acts.map((_,index)=>feedback(index,a,(cn,en)=>zh?cn:en,wholesale))
        expect(JSON.stringify(f)).not.toMatch(/undefined|NaN/)
      }
    }
  }
  walk(fresh(),0)
  expect(paths).toBe(324)
  for(let mask=0;mask<16;mask++){
    const a=fresh()
    for(const [n,k] of ['history','exclusive','report','consent'].entries())a[4][k]=Boolean(mask & 1<<n)
    expect(model(a).ready).toBe(mask===15)
  }
})

for(const lang of ['zh','en']) for(const width of [390,1440]){
  test(`LG-01 from both homepage links, FOC, returns and memo · ${lang} ${width}`,async({page,context})=>{
    const zh=lang==='zh',view={width,height:width===390?844:900}
    const errors=[]
    context.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
    context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
    await page.setViewportSize(view)
    const fit=async p=>expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const capture=async(p,n)=>{
      if(process.env.LG_SHOTS)await p.screenshot({path:process.env.LG_SHOTS+'/'+lang+width+'-'+n+'.png',fullPage:true,animations:'disabled'})
    }
    for(const wholesale of [false,true]){
      await page.goto('/?lang='+lang,{waitUntil:'domcontentloaded'})
      if(wholesale){
        await page.locator('#four-decisions a[href*="trade-station"]').first().click()
        await page.click('[data-case=us-carryon]')
      }else{
        await page.locator('#trade-radar a').first().click()
        await page.locator(width===390?'#easyMore [data-open-diagnostic]':'#diagnosticHero').click()
        await page.click('[data-diag-industry=us]')
      }
      const entry=page.locator(wholesale?'.carry-on-story':'.carry-on-case')
      await expect(entry).toBeVisible()
      await fit(page)
      if(process.env.LG_SHOTS){
        await entry.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
        await page.screenshot({path:process.env.LG_SHOTS+'/'+lang+width+'-'+(wholesale?'station':'radar')+'.png'})
      }
      const [p]=await Promise.all([context.waitForEvent('page'),entry.click()])
      await p.setViewportSize(view)
      await p.waitForURL('**/prototype/carry-on-service/?lang='+lang)
      const at=s=>p.locator(s)
      const pick=k=>p.click('[data-choice="'+k+'"]')
      const tick=k=>p.check('[data-tick="'+k+'"]')
      const money=n=>expect(at('#metric')).toHaveText('US$'+n)
      if(wholesale)await p.click('[data-channel=wholesale]')
      const channel=wholesale?'wholesale':'retail'
      await expect(at('[data-channel='+channel+']')).toHaveAttribute('aria-pressed','true')
      for(const [i,k] of [1,2,1,2,2].entries()){
        await at('figure img').evaluate(img=>img.decode())
        await expect(at('.paul')).toHaveCount(0)
        await fit(p)
        if(!i){
          await capture(p,channel+'-start')
          const diagram=at('#inspection')
          await diagram.locator('summary').click()
          await diagram.locator('img').evaluate(img=>img.decode())
          await expect(diagram.locator('li')).toHaveCount(4)
          await expect(diagram.locator('p')).toContainText(zh?'非特定型號實拍':'not a photograph')
          const markers=diagram.locator('.markers text:visible')
          if(width===390)expect(await markers.allTextContents()).toEqual(['01','02','03','04'])
          else await expect(diagram.locator('.wheel > svg circle:visible')).toHaveCount(4)
          await fit(p)
          if(process.env.LG_SHOTS)await diagram.screenshot({path:process.env.LG_SHOTS+'/'+lang+width+'-diagram.png'})
          await diagram.locator('summary').click()
        }
        await pick(k)
        await expect(at('.paul')).toContainText(quotes[i][zh?0:1])
        await expect(at('.basis')).not.toHaveAttribute('open','')
        await at('.basis summary').click()
        await expect(at('.basis p').first()).toBeVisible()
        await expect(at('.basis a').first()).toHaveAttribute('href',/^https:/)
        if(!zh)expect(await at('.basis').innerText()).not.toMatch(/[一-鿿]/)
        await fit(p)
        await at('.basis summary').click()
        const initial=await at('#metric').innerText()
        const roles=new Set()
        for(const n of [0,1,2]){
          await p.click('[data-seller="'+n+'"]')
          roles.add(await at('.seller-view p').innerText())
          await expect(at('#metric')).toHaveText(initial)
        }
        expect(roles.size).toBe(3)
        if(i===1){
          await tick('writing');await tick('hold');await money(35)
          await p.click('[data-v="9999"]');await expect(at('#metric')).not.toHaveText('US$35')
          await p.click('[data-v="0"]')
        }
        if(i===2){await tick('rate');await money(0);await tick('terms');await money(360)}
        if(i===3){
          await money('2,640');await tick('free');await money('2,400')
          await tick('local');await money(0)
          await expect(at('.result')).toContainText(zh?'不含退運':'Return freight')
          await expect(at('.result')).toContainText(zh?'買方承擔':'buyer-paid')
          await p.click('[data-v="30"]');await expect(at('.result')).toContainText('1,960')
          await capture(p,channel+'-4')
        }
        if(i===4){
          const chart=at('.remedies')
          await expect(at('.allowance-units')).toContainText(zh?'等於 20 只':'value of 20 cases')
          await expect(at('.allowance-units')).toContainText('US$28.50')
          await expect(chart).toContainText(wholesale?'6.0':'21.1')
          await expect(chart.locator('.scale')).toContainText('10,000')
          if(process.env.LG_SHOTS)await chart.screenshot({path:process.env.LG_SHOTS+'/'+lang+width+'-'+channel+'-chart.png'})
          const combinations=await p.evaluate(isWholesale=>{
            let checked=0
            for(const returned of [20,60,100])for(const verified of [0,10,20])for(const bps of [50,100,200]){
              for(const [key,v] of Object.entries({returns:returned,verified,bps})){
                document.querySelector(`[data-key="${key}"][data-v="${v}"]`).click()
              }
              const bars=[...document.querySelectorAll('.remedies .amount')]
              const expected=[returned*(isWholesale?2850:9999),570*bps,verified*2850]
              if(bars.length!==3 || bars.some((bar,n)=>bar.ownerSVGElement.viewBox.baseVal.width!==10000 ||
                Math.round(Number(bar.getAttribute('width'))*100)!==expected[n]))throw Error('Bar amount or scale changed')
              const title=document.querySelector('.remedies h2').textContent
              if(verified===0 && /NaN|Infinity|倍數為|×/.test(title))throw Error(title)
              if(document.documentElement.scrollWidth>innerWidth)throw Error('chart overflow')
              checked++
            }
            return checked
          },wholesale)
          expect(combinations).toBe(27)
          const set=(key,v)=>p.click(`[data-key="${key}"][data-v="${v}"]`)
          await expect(at('.allowance-units')).toContainText(zh?'等於 40 只':'value of 40 cases')
          await set('verified',0)
          await expect(chart.locator('h2')).toContainText(zh?'不比較倍數':'No multiple')
          if(!wholesale)await expect(chart).toContainText('US$9,999')
          await set('returns',60);await set('verified',10);await set('bps',100)
          await pick(0);await money(wholesale?'1,710':'5,999.40')
          await pick(1);await money(285)
          await pick(2);await money(570)
          for(const key of ['history','exclusive','report','consent']){
            await expect(at('.result')).toContainText(zh?'先不簽':'Hold.')
            await tick(key)
          }
          await expect(at('.result')).toContainText(zh?'人工協商':'human review')
          await expect(at('.motto')).toHaveText(quotes[5][zh?0:1])
          await p.uncheck('[data-tick=exclusive]')
          await expect(at('.result')).toContainText(zh?'禁止逐件追扣':'per-item')
          await tick('exclusive')
          await pick(3);await money('57,000')
          await pick(2);await capture(p,channel+'-5')
        }
        await fit(p);await p.click('.actions .primary')
      }
      await fit(p);await capture(p,channel+'-end')
      await expect(p.locator('.case-links a').nth(1)).toHaveAttribute('href','../wallpaper-seven-days/?lang='+lang)
      const [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-save]')])
      const text=await readFile(await d.path(),'utf8')
      expect(d.suggestedFilename()).toBe('LG-01-'+lang+'.txt')
      for(const s of [quotes[5][zh?0:1],'US$570','US$285','FOC',wholesale?'US$1,710':'US$5,999.40',zh?'品牌商':'Brand'])expect(text).toContain(s)
      if(zh){
        for(const term of ['墊付 US$360','佐證文件','貸項通知單（Credit Note）','「售後責任上限＋數據回報」跟美國買家交換。'])expect(text).toContain(term)
        expect(text).not.toContain('我方成本與讓價合計 US$0')
      }
      if(!zh)expect(text).not.toMatch(/[\u3400-\u9fff]/)
      if(process.env.LG_SHOTS)await d.saveAs(process.env.LG_SHOTS+'/'+lang+width+'-'+channel+'.txt')
      await p.click('#rail [data-go="3"]')
      p.once('dialog',dialog=>dialog.accept())
      await pick(1);await p.click('.actions .primary');await pick(1);await money(275)
      await p.click('#lang');await money(275);await p.click('#lang')
      await p.close()
      await expect(entry).toBeVisible()
    }
    expect(errors).toEqual([])
  })
}
