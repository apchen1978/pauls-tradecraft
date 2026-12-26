import test from 'node:test'
import assert from 'node:assert/strict'
import { clean } from '../public/prototype/trade-radar/lesson/deal.js'
import { SIX, ORDER, now, dealText } from '../public/prototype/trade-radar/deal/rules.js'
import { DIMS } from '../public/prototype/trade-radar/walk/score.js'

const answers=[null,...[1,3,5].flatMap(v=>['known','guess'].map(by=>({v,by})))]
const all=[];(function go(i,six){if(i===6){all.push(six);return}for(const a of answers) go(i+1,a?{...six,[ORDER[i]]:a}:six)})(0,{})

test('every mix of answers gives one thing to do, and never cheers a guess or a bad corner',()=>{
  assert.equal(all.length,7**6)
  assert.deepEqual([...ORDER].sort(),DIMS.map(d=>d.id).sort())
  for(const six of all){
    const n=now(six),bad=ORDER.filter(k=>six[k]?.v===1)
    assert.ok(n.do==='pack'?n.on===null:SIX[n.on],JSON.stringify(six))
    if(bad.length){assert.equal(n.do,'fix');assert.ok(bad.includes(n.on));assert.notEqual(n.kind,'go')}
    if(n.kind==='go') for(const k of ['fit','volume','power','pay']) assert.ok(six[k]?.by==='known'&&six[k].v>=3)
    if(n.do==='pack') assert.equal(Object.keys(six).length,6)
  }
})
test('what comes back from the browser is cleaned: wrong types, long text, odd scores and marks',()=>{
  for(const x of [null,'x',7,[],{six:'a',known:null},{six:{fit:{v:4}},friend:'maybe'}]) assert.deepEqual(clean(x),clean({}))
  const d=clean({product:'a'.repeat(99),client:'【A】\n B',known:{freight:-1,goods:'3',profit:Infinity,insurance:15},six:{fit:{v:5,by:'x'},evil:{v:5}},extra:1})
  assert.equal(d.product.length,60);assert.equal(d.client,'A B');assert.deepEqual(d.known,{insurance:15});assert.deepEqual(d.six,{fit:{v:5,by:'guess'}});assert.ok(!('extra' in d))
})
test('the text for an AI says what is not asked and what is a guess, in one language',()=>{
  const d=clean({product:'X',market:'Y',known:{freight:300},friend:'yes',six:{fit:{v:5,by:'guess'},pay:{v:1,by:'known'}}})
  const zh=dealText(d,true),en=dealText(d,false)
  assert.equal(zh.match(/：還沒問/g).length,3);assert.match(zh,/找得到人嗎：還沒聯絡/);assert.match(zh,/我猜的/);assert.match(zh,/海運費 US\$300/);assert.equal(en.match(/: not asked/g).length,3);assert.doesNotMatch(en,/[㐀-鿿]/)
  for(const s of [zh,en]) assert.doesNotMatch(s,/undefined|NaN|null/)
})

import './verify-deal-snapshot.mjs'

test('unanswered payment blocks go without overriding a hold or blocking a known payment',()=>{
  const five=Object.fromEntries(ORDER.filter(k=>k!=='pay').map(k=>[k,{v:5,by:'known'}]))
  assert.deepEqual(now(five),{kind:'ask',do:'ask',on:'pay'})
  assert.equal(now({...five,fit:{v:1,by:'known'}}).kind,'hold')
  assert.equal(now({...five,pay:{v:5,by:'guess'}}).kind,'ask')
  assert.equal(now({...five,pay:{v:1,by:'known'}}).kind,'hold')
  const checked={...five,pay:{v:5,by:'known'}}
  assert.deepEqual(now(checked),{kind:'go',do:'pack',on:null})
  const {reorder,...rest}=checked
  assert.deepEqual(now(rest),{kind:'go',do:'ask',on:'reorder'})
})
