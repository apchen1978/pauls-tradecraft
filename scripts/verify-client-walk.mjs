import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { STEPS, OTHERS } from '../public/prototype/trade-radar/walk/curtain.js'
import { DIMS, play, ending, verdict } from '../public/prototype/trade-radar/walk/score.js'
import { gear, packPrompt } from '../public/prototype/trade-radar/walk/pack.js'

const every=[];(function go(p){if(p.length===STEPS.length){every.push(p);return}for(const x of STEPS[p.length].picks(play(STEPS,p))) go([...p,x.id])})([])
const at=p=>play(STEPS,p)

test('every path reaches an end, and a promise made too early is never rewarded',()=>{
  assert.equal(every.length,3**7)
  for(const p of every){
    const s=at(p),e=ending(s); assert.equal(s.done.length,7); assert.ok(['up','wait','stop'].includes(e))
    if(e==='up'){assert.equal(verdict(s.score).kind,'go');assert.deepEqual([s.debts,s.causes],[[],[]]);assert.ok(s.report)}
  }
  const good=every.filter(p=>ending(at(p))==='up').length; assert.ok(good>0&&good<every.length*.05)
})
test('a corner nobody asked about has no score and is never counted as good',()=>{
  const s=at(['ready','label','skip','boast','check','fewer','deposit']); assert.equal(s.score.power,undefined); assert.equal(s.score.reorder,undefined)
  assert.equal(verdict(s.score).kind,'ask'); assert.deepEqual(verdict(s.score).open,['power','reorder'])
  assert.equal(verdict({}).kind,'ask'); assert.equal(verdict(Object.fromEntries(DIMS.map(d=>[d.id,{v:5}]))).kind,'go')
  assert.equal(verdict({...Object.fromEntries(DIMS.map(d=>[d.id,{v:5}])),pay:{v:1}}).kind,'hold')
  for(const o of OTHERS) assert.notEqual(verdict(Object.fromEntries(Object.entries(o.score).filter(([,v])=>v!==null).map(([k,v])=>[k,{v}]))).kind,'go')
})
test('the bag follows the client: his old trouble comes first, and a missing report is called missing',()=>{
  const best=at(['ready','label','who','before','check','fewer','deposit']); assert.deepEqual(gear(best).map(x=>x.id),['lot','sample','report','spec','director','quote'])
  const poor=at(['later','label','skip','boast','promise','yes','open']); assert.equal(gear(poor)[0].id,'report'); assert.equal(gear(poor)[0].missing,true); assert.ok(!gear(poor).some(x=>['lot','director'].includes(x.id)))
  for(const x of gear(best)) if(x.file) for(const l of ['zh','en']) assert.ok(existsSync(new URL(`../public/prototype/trade-radar/walk/files/${x.file}.${l}.txt`,import.meta.url)))
  for(const zh of [true,false]) assert.doesNotMatch(packPrompt(best,zh),/undefined|null/)
})
