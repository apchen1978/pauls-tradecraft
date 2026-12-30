import {test,expect} from '@playwright/test'
import {checkedRoom,plan,summary,worksheetTerms,ukWork} from '../public/prototype/trade-radar/negotiation/deal-ticket.js'
import {briefForMia} from '../public/prototype/trade-radar/negotiation/mia-bridge.js'
import {markets,deskCopy} from '../public/prototype/trade-radar/deal-book.js'
import {opening,snapshot} from '../public/prototype/trade-radar/deal-model.js'
import {initial,position} from '../public/prototype/trade-radar/corridor-model.js'
import {validRule} from '../public/prototype/trade-radar/negotiation/book.js'

test('Coach snapshots match the deal-room result across bounded options',()=>{
  const en=(_,e)=>e
  for(const id of markets){
    const c=deskCopy(id,en)
    for(const event of [0,1])for(const maker of [0,1])
    for(let a=0;a<c.groups[0].length-1;a++)for(let b=0;b<c.groups[1].length-1;b++){
      const options={maker,a,b,event}
      const original=snapshot(id,options,en)
      const result=summary(id,plan(id,options),en)
      expect(result.value.replace(/^(Make |Short )/,'')).toBe(original.metric)
      if(id==='uk')expect(ukWork(options).slack).toBe([45,50,60][a]-original.bars[2])
    }
  }
  for(const mill of [0,1])for(const qty of [300,350])for(const deposit of [20,40])for(const price of [24,26]){
    const state={...initial(),mill,qty,deposit,price}
    expect(summary('ae',state,en).value).toBe('US$'+position(state).bridge.toLocaleString('en-US'))
  }
})
test('Saved playbook · no other note or simulated approval moves with the selected plans',()=>{
  const A=opening('uk'),B={...A,maker:1,client:'do not include',proof:[1,2]}
  const room={version:1,id:'uk',A,B,primary:'B'}
  const row={id:'uk1',lang:'zh',when:'x',check:'y',question:'',hold:'z',...worksheetTerms('uk',B),room}
  expect(validRule(row)).toBe(true)
  const sent=briefForMia(row)
  expect(sent.mode).toBe(2)
  expect(Object.keys(sent.room.B)).toEqual(['maker','a','b','event'])
  expect(briefForMia({...row,mode:0})).toBeNull()
  for(const invalid of [{primary:'C'},{version:0},{id:'ae'},{B:null},{B:{...B,b:4}}]){
    expect(checkedRoom('uk',{...room,...invalid})).toBeNull()
    expect(validRule({...row,room:{...room,...invalid}})).toBe(false)
  }
})
test('Find · personal products and custom routes update the local brief without sending anything',async({page})=>{
  const calls=[]
  page.on('request',r=>{if(r.method()==='POST')calls.push(r.url())})
  await page.setViewportSize({width:390,height:844})
  await page.goto('/prototype/trade-radar/find/?lang=zh')
  await page.click('#edit-own')
  await expect(page.locator('#product')).toBeFocused()
  await page.fill('#product','露營燈')
  await page.click('[data-market="日本"]')
  await expect(page.locator('#guide-route')).toHaveText('露營燈 → 日本')
  await expect(page.locator('#guide-title')).toContainText('戶外用品')
  await page.click('[data-angle="2"]')
  await expect(page.locator('#guide-title')).toContainText('自有品牌')
  await expect(page.locator('#text')).toContainText('自有品牌')
  await page.click('[data-angle="0"]')
  await page.fill('#product','XYZ-800')
  await expect(page.locator('#guide-type')).toHaveText('通用起點')
  await page.fill('#product','')
  await expect(page.locator('#copy')).toBeDisabled()
  expect(calls).toEqual([])
})
