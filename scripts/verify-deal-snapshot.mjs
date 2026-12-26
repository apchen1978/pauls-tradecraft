import test from 'node:test'
import assert from 'node:assert/strict'
import {clean,load,replaceDeal,save,forget} from '../public/prototype/trade-radar/lesson/deal.js'
const A=clean({client:'Tokyo A',product:'Tea',market:'Japan',special:'Old',friend:'no',from:'Port A',known:{freight:451},six:{pay:{v:5,by:'known'}}})
const B=clean({client:'Tokyo B'})
for(const evidence of [{six:A.six},{known:A.known}]) test('first client with only '+Object.keys(evidence)[0]+' keeps evidence and guards other identity fields',()=>{
  const blank=clean(evidence)
  let raw=JSON.stringify(blank)
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_,v)=>{raw=v}}})
  for(const change of [{product:'Tea'},{market:'Japan'}]){
    assert.equal(save({client:'Tokyo A',...change},blank),false)
    assert.deepEqual(load(),blank)
  }
  assert.ok(save({client:'Tokyo A'},blank))
  assert.deepEqual(load(),{...blank,client:'Tokyo A'})
  assert.equal(save({client:'Tokyo B'},load()),false)
})
for(const [label,next] of [['other client',B],['same names, new order',clean({...A,six:{},known:{},friend:'',special:'',from:''})],['different freight',clean({...A,known:{freight:0}})]]){
  for(const action of ['replace','quote','clear']) test(label+' rejects stale '+action,()=>{
    let raw=JSON.stringify(A)
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_,v)=>{raw=v},removeItem:()=>{raw=null}}})
    const old=load()
    assert.equal(replaceDeal(next,old),true)
    const result=action==='replace'?replaceDeal(A,old):action==='quote'?save({known:{goods:100}},old):forget(old)
    assert.deepEqual(load(),next)
    assert.equal(result,false)
  })
}
test('same card quote update, zero and storage rejection',()=>{
  let raw=JSON.stringify(A)
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_,v)=>{raw=v}}})
  assert.ok(save({known:{freight:0}},A))
  assert.deepEqual(load(),{...A,known:{freight:0}})
  localStorage.setItem=()=>{throw Error('full')}
  assert.equal(replaceDeal(B,load()),false)
  assert.equal(load().client,A.client)
})
