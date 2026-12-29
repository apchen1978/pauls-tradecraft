import {test,expect} from '@playwright/test'
import {fresh,revise,annual,stock,funding,compensation,acts,review,canEnter} from '../public/prototype/wallpaper-seven-days/model.js'
import {feedback,breakdown} from '../public/prototype/wallpaper-seven-days/analysis.js'
import {story,reminders} from '../public/prototype/wallpaper-seven-days/story.js'

test('Rework replaces quarantined rolls without counting them twice',()=>{
  for(const choice of acts[0].choices)for(const route of acts[1].choices)for(const signed of [true,false]){
    const s=stock({choice},{choice:route,signed})
    expect(s.hung).toBe(choice==='finish'?120:80)
    expect(s.hung+s.quarantine+300).toBe(500)
    expect(s.remove+s.quarantine).toBe(140)
    expect(s.lobbyGap+s.guestGap).toBe(s.short)
    expect(s.short).toBe(route==='lobby' && signed?0:140)
    expect(s.lobbyGap).toBe(route==='rooms'?140:0)
  }
  expect(funding({choice:'front'})).toEqual({total:18000,advance:18000,unfunded:0,claim:10000})
  expect(funding({choice:'partial'}).unfunded).toBe(10000)
  expect(funding({choice:'defer'}).unfunded).toBe(18000)
})

test('Existing budgets and unused offsets cannot become direct recovery',()=>{
  for(const choice of acts[3].choices)for(const payable of [0,6000,10000])
    for(const increment of [0,5000,15000])for(const usable of [0,6000,15000]){
      const o=compensation({choice,payable,increment,usable})
      expect(o.marketing).toBe(Math.min(increment,usable))
      expect(o.marketingOnly).toBe(choice==='support'?o.marketing:0)
      expect(o.direct).toBe(choice==='support'?0:choice==='cash'?8000:payable)
      expect(o.direct+o.gap).toBe(10000)
      expect(o.applied+o.unused).toBe(10000)
    }
  expect(()=>compensation({...fresh()[3],usable:-1})).toThrow()
})

test('A recovered order can never count as an event allowance as well',()=>{
  const y={choice:'extend',proof:'all',newSales:false,days:60}
  expect(annual(y)).toMatchObject({recovered:25000,eligible:75000,assessed:950000,gap:50000})
  expect(annual({...y,days:90})).toMatchObject({recovered:40000,eligible:60000,assessed:950000,gap:50000})
  expect(annual({...y,days:90,newSales:true})).toMatchObject({purchases:940000,allowance:60000,rate:1})
  expect(annual({...y,choice:'lower'})).toMatchObject({target:900000,allowance:0,gap:50000})
  expect(annual({...y,choice:'exclude'})).toMatchObject({target:1000000,purchases:850000,allowance:100000})
  for(const days of [60,75,90])for(const choice of acts[4].choices)for(const proof of ['none','direct','all'])for(const newSales of [true,false]){
    const v=annual({days,choice,proof,newSales})
    expect(v.allowance+1000000-v.target).toBe(v.eligible)
    expect(v.eligible+v.recovered).toBeLessThanOrEqual(100000)
    expect(v.assessed).toBe(v.purchases+v.allowance)
    if(choice!=='extend')expect(v.fresh+v.recovered).toBe(0)
  }
  expect(()=>annual({...y,days:120})).toThrow()
})

test('Earlier edits invalidate all dependent decisions, even on a complete path',()=>{
  expect(()=>revise(fresh(),4,'choice','extend')).toThrow()
  expect(canEnter(fresh(),5)).toBe(false)
  let paths=0
  function walk(a,i){
    if(i<acts.length){
      for(const k of acts[i].choices)walk(revise(a,i,'choice',k),i+1)
      return
    }
    paths++
    expect(canEnter(a,5)).toBe(true)
    expect(review(a).performance.gap).toBeGreaterThanOrEqual(0)
    const updated=revise(a,2,'records',true)
    expect(canEnter(updated,4)).toBe(false)
    expect(updated.slice(3)).toEqual(fresh().slice(3))
  }
  walk(fresh(),0)
  expect(paths).toBe(243)
})

test('Every branch has two-language evidence, a field judgment and a consequence',()=>{
  for(const zh of [true,false]){
    const t=(a,b)=>zh?a:b
    const chapters=story(t)
    expect(chapters).toHaveLength(5)
    expect(reminders(t)).toHaveLength(5)
    let a=fresh()
    for(const [i,act] of acts.entries()){
      expect(chapters[i].choices).toHaveLength(act.choices.length)
      for(const choice of act.choices){
        a=revise(a,i,'choice',choice)
        const response=feedback(i,a,t)
        expect(response.ai.length).toBeGreaterThan(12)
        const all=JSON.stringify([chapters[i],response,breakdown(i,a,t)])
        expect(all).not.toMatch(/undefined|NaN/)
        if(!zh)expect(all).not.toMatch(/[\u3400-\u9fff]/)
      }
    }
    expect(review(a).recoveryPlan).toBe(false)
    const next=revise(a,0,'choice','stop')
    expect(next.slice(1)).toEqual(fresh().slice(1))
    expect(a[4].choice).toBe('extend')
  }
})

for(const lang of ['zh','en'])for(const width of [390,1440]){
  test(`Homepage, five acts, negotiated carve-out and memo · ${lang} ${width}`,async({page,context})=>{
    const zh=lang==='zh'
    const view={width,height:width===390?844:900}
    await page.setViewportSize(view)
    await context.grantPermissions(['clipboard-read','clipboard-write'])
    const errors=[]
    context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
    context.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.goto('/?lang='+lang)
    await page.locator('#four-decisions a[href*="trade-station"]').first().click()
    await expect(page.locator('.hotel-story')).toHaveCount(0)
    await page.click('[data-case=ae-wallpaper]')
    const [p]=await Promise.all([context.waitForEvent('page'),page.click('.hotel-story')])
    await p.setViewportSize(view)
    const at=s=>p.locator(s)
    const pick=k=>at('[data-value="'+k+'"]').click()
    const next=()=>p.click('[data-action=next]')
    const fit=async()=>{
      expect(await p.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
    await expect(at('#rail [data-act="4"]')).toBeDisabled()
    await expect(at('[data-action=next]')).toBeDisabled()
    for(const [i,k] of ['stop','lobby','front','credit','extend'].entries()){
      await expect(at('#rail [aria-current=step]')).toHaveAttribute('data-act',String(i))
      await at('figure img').evaluate(el=>el.decode())
      await expect(at('.paul')).toHaveCount(0)
      await fit()
      if(i===0){
        await pick('finish')
        await expect(at('#metric')).toContainText('120')
        await pick('wait')
        await expect(at('#metric')).toContainText('23')
      }
      if(i===1)await pick('rooms')
      if(i===2){
        await pick('partial')
        await expect(at('#metric')).toHaveText('US$8,000')
        await pick('defer')
        await expect(at('#metric')).toHaveText('US$0')
      }
      if(i===3){
        await pick('cash')
        await expect(at('#metric')).toHaveText('US$8,000')
        await pick('support')
        await expect(at('#metric')).toHaveText('US$0')
        await p.click('[data-field=increment][data-value="15000"]')
        await expect(at('#metric')).toHaveText('US$15,000')
        await p.click('[data-field=usable][data-value="6000"]')
        await expect(at('#metric')).toHaveText('US$6,000')
      }
      if(i===4){
        await pick('lower');await pick('all')
        await expect(at('#metric')).toHaveText('94.44%')
        await pick('exclude')
        await expect(at('#metric')).toHaveText('95%')
      }
      await pick(k)
      await expect(at('.paul')).toBeVisible()
      await expect(at('.challenge')).toBeVisible()
      await expect(at('.basis')).not.toHaveAttribute('open','')
      await at('.basis summary').click()
      await expect(at('.basis p').first()).toBeVisible()
      await expect(at('.basis a').first()).toHaveAttribute('href',/^https:/)
      if(!zh)expect(await at('.basis').innerText()).not.toMatch(/[一-鿿]/)
      await fit()
      await at('.basis summary').click()
      const metric=await at('#metric').innerText()
      const notes=new Set()
      for(const role of [0,1,2]){
        await p.click(`[data-seller="${role}"]`)
        notes.add(await at('.seller-view p').innerText())
        await expect(at('#metric')).toHaveText(metric)
      }
      expect(notes.size).toBe(3)
      if(i===4 && process.env.LG_SHOTS)await p.screenshot({path:process.env.LG_SHOTS+'/'+lang+width+'-wp.png',fullPage:true,animations:'disabled'})
      if(i===1){
        await expect(at('#metric')).toContainText('140')
        await p.check('[data-tick=signed]')
        await expect(at('#metric')).toHaveText(zh?'0 卷':'0 rolls')
      }
      if(i===2){await pick('site');await p.check('[data-tick=records]')}
      if(i===3){
        const invoice=v=>p.click(`[data-field=payable][data-value="${v}"]`)
        for(const choice of ['cash','support','credit']){
          await pick(choice)
          await invoice(0)
          await expect(at('.challenge')).toContainText(/Paul.*US\$0.*US\$10,000/)
          if(choice==='credit')await expect(at('#metric')).toHaveText('US$0')
          await invoice(6000)
          await expect(at('.challenge')).toContainText(/Paul.*US\$6,000.*US\$4,000/)
          if(choice==='credit')await expect(at('#metric')).toHaveText('US$6,000')
          await invoice(10000)
          await expect(at('.challenge')).not.toContainText('Paul')
        }
        await expect(at('#metric')).toHaveText('US$10,000')
        await expect(at('.result > p')).not.toContainText('US$0')
        await expect(at('.paul')).toContainText('US$10,000 '+(zh?'的 ':'')+'Credit Note')
        await expect(at('.paul')).toContainText('Marketing Support')
      }
      if(i===4){
        await pick('none')
        await expect(at('.bar line')).toHaveCount(0)
        await expect(at('#metric')).toHaveText('87.50%')
        await pick('direct')
        await expect(at('#metric')).toHaveText('93.50%')
        await expect(at('.result > p')).not.toContainText('95%')
        await pick('all')
        for(const [d,allowance,rate] of [[60,'75,000','96%'],[75,'60,000','98%'],[90,'60,000','100%']]){
          await pick(String(d))
          await expect(at('[data-tick=newSales]')).not.toBeChecked()
          await expect(at('#metric')).toHaveText('95%')
          await expect(at('.result > p')).toContainText(/60.*75.*90.*95%.*50,000/)
          await expect(at('.bar line')).toHaveCount(1)
          await expect(at('.bar rect.allowance')).toHaveCSS('fill',/allowance-stripes/)
          await expect(at('.bar')).toContainText((zh?'僅供考核加回':'Assessment only')+' US$'+allowance)
          await p.check('[data-tick=newSales]')
          await expect(at('#metric')).toHaveText(rate)
          await expect(at('.result > p')).not.toContainText('95%')
        }
        await expect(at('.result')).toContainText('940,000')
        await expect(at('.result')).toContainText('60,000')
        await p.click('.compare summary')
        await expect(at('.compare dd')).toHaveCount(3)
        await expect(at('.compare dd').nth(0)).toContainText('94.44%')
        await expect(at('.compare dd').nth(1)).toContainText('95.00%')
        await expect(at('.compare dd').nth(2)).toContainText('100.00%')
      }
      await fit();await next()
    }
    await p.check('[data-reminder="0"]')
    await p.fill('#note','owner-private <x>')
    await p.click('.learning summary')
    await p.fill('#objection','other-private')
    await p.click('[data-action=copy]')
    expect(await p.evaluate(()=>navigator.clipboard.readText())).not.toContain('private')
    await p.click('#lang')
    await expect(at('#note')).toHaveValue('owner-private <x>')
    await expect(at('[data-reminder="0"]')).toBeChecked()
    await p.click('#lang')
    await fit()
    await expect(p.locator('.case-links a').nth(1)).toHaveAttribute('href','../five-points/?lang='+lang)
    const [download]=await Promise.all([p.waitForEvent('download'),p.click('[data-action=save]')])
    const text=Buffer.concat(await(await download.createReadStream()).toArray()).toString('utf8')
    expect(download.suggestedFilename()).toBe('WP-01-'+lang+'.txt')
    for(const s of ['US$18,000','US$10,000','Carve-out','90','US$940,000','US$60,000','100%','owner-private <x>','other-private'])expect(text).toContain(s)
    for(const term of ['Credit Note','Marketing Support',zh?'書面確認':'in writing',zh?'調降年度採購目標':'I’d ask the mill'])expect(text).toContain(term)
    expect(text).toContain(zh?'品牌商':'Brand')
    expect(text.match(/□ /g)).toHaveLength(1)
    if(!zh)expect(text).not.toMatch(/[\u3400-\u9fff]/)
    await p.click('#reset');await p.keyboard.press('Escape')
    await expect(at('#note')).toHaveValue('owner-private <x>')
    await p.click('#rail [data-act="1"]')
    await pick('remake')
    await p.click('#cancel')
    await expect(at('[data-tick=signed]')).toBeChecked()
    await pick('remake');await p.click('#proceed')
    await expect(at('#rail [data-act="4"]')).toBeDisabled()
    await expect(at('#metric')).toContainText('140')
    await p.click('#reset');await p.click('#proceed')
    await expect(at('[data-action=next]')).toBeDisabled()
    expect(errors).toEqual([])
    await p.close()
    await expect(page.locator('[data-case=ae-wallpaper]')).toHaveAttribute('aria-pressed','true')
  })
}
