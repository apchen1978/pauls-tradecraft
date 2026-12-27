import {test,expect} from '@playwright/test'
import {briefForMia,reviewForMia} from '../public/prototype/trade-radar/negotiation/mia-bridge.js'

const brief={when:'Forecast',check:'Release',hold:'Approval',question:'Who pays?',cut:'5',share:0}

test('Mia accepts one AU snapshot and only the reviewed fields',()=>{
  expect(briefForMia({...brief,id:'private',netCents:2500,notes:'private'})).toEqual(brief)
  for(const patch of [{caseId:'jp'},{caseId:'au'},{when:' '},{check:null},{hold:'x'.repeat(361)},{question:{}},{cut:5},{share:10.5},{share:-1},{share:101}]){
    expect(briefForMia({...brief,...patch})).toBeNull()
  }
  const review={type:'mia:review',v:1,question:'',hold:' Ask first ',when:'changed',share:100}
  expect(reviewForMia(review)).toEqual({question:'',hold:'Ask first'})
  for(const patch of [{v:2},{type:'mia:cancel'},{hold:'  '},{question:5},{hold:'x'.repeat(361)}]){
    expect(reviewForMia({...review,...patch})).toBeNull()
  }
})

test('Wrong source, origin and version cannot receive a handoff. Review is acknowledged once.',async({page})=>{
  await page.goto('/prototype/trade-radar/negotiation/?lang=en')
  await page.evaluate(()=>{
    window.transfers=[]
    window.open=(url)=>{
      window.opened=url
      window.room={closed:false,postMessage:(payload,origin,[port])=>{
        window.transfers.push({payload,origin})
        window.channel=port
        port.onmessage=e=>window.ack=e.data
      }}
      return window.room
    }
  })
  await page.fill('#question','Private draft')
  await page.click('#miaDraft')
  expect(await page.evaluate(()=>window.opened)).toBeUndefined()
  await page.click('#miaOpen')
  await page.evaluate(()=>{
    window.readyMia=(origin,source,v=1)=>{
      const e=new MessageEvent('message',{origin,data:{type:'mia:ready',v}})
      Object.defineProperty(e,'source',{value:source})
      window.dispatchEvent(e)
    }
    const origin=new URL(window.opened).origin
    window.readyMia('https://unrelated.example',window.room)
    window.readyMia(origin,window)
    window.readyMia(origin,window.room,0)
  })
  expect(await page.evaluate(()=>window.transfers.length)).toBe(0)
  const result=await page.evaluate(()=>{
    const origin=new URL(window.opened).origin
    window.readyMia(origin,window.room)
    window.readyMia(origin,window.room)
    window.channel.postMessage({type:'mia:review',v:1,question:'New question',hold:'Do not promise',cut:'0'})
    return {sent:window.transfers,url:window.opened}
  })
  expect(result.url).toMatch(/\/codex\/mia\.html\?lang=en$/)
  expect(result.sent).toHaveLength(1)
  expect(result.sent[0].origin).toBe(new URL(result.url).origin)
  expect(Object.keys(result.sent[0].payload.brief).sort()).toEqual(Object.keys(brief).sort())
  await expect(page.locator('#miaQuestion')).toHaveValue('New question')
  await expect.poll(()=>page.evaluate(()=>window.ack)).toEqual({type:'mia:received',v:1})
  await expect(page.locator('#count')).toHaveText('0')
  await page.click('#miaSave')
  await expect(page.locator('#entries article')).toHaveCount(1)
  await page.click('#closeBook')
  await expect(page.locator('#question')).toHaveValue('Private draft')
})
