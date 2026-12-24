import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import de from '../public/prototype/trade-radar/walk/curtain.js'
import us from '../public/prototype/trade-radar/walk/luggage.js'
import jp from '../public/prototype/trade-radar/walk/petbowl.js'
import { DIMS, play, ending, verdict } from '../public/prototype/trade-radar/walk/score.js'
import { packPrompt } from '../public/prototype/trade-radar/walk/pack.js'

const HAN=/[\u3400-\u9fff]/
const GOOD={de:['ready','label','who','before','check','fewer','deposit'],us:['ready','label','who','before','check','page','split'],jp:['mix','shop','one','help','check','before','split']}
// Every [中文, English] pair inside a script: the English side has no Chinese, and neither side is empty.
const pairs=(x,out=[])=>{if(Array.isArray(x)&&x.length===2&&x.every(y=>typeof y==='string')) out.push(x);else if(x&&typeof x==='object') Object.values(x).forEach(y=>pairs(y,out));return out}
for(const c of [de,us,jp]){
  const run=p=>play(c.STEPS,p,c.START),every=[]
  ;(function go(p){if(p.length===c.STEPS.length){every.push(p);return}for(const x of c.STEPS[p.length].picks(run(p))) go([...p,x.id])})([])
  test(`${c.id}: every path ends, and a promise made too early is never rewarded`,()=>{
    assert.equal(every.length,3**7)
    const seen=new Set()
    for(const p of every){
      const s=run(p),e=ending(s);seen.add(e)
      assert.ok(c.END[e]);assert.equal(s.done.length,7)
      if(s.debts.length) assert.notEqual(e,'up',p.join())
      if(s.causes.length) assert.notEqual(e,'up',p.join())
      if(e==='up') assert.equal(verdict(s.score).kind,'go')
      for(const d of s.debts){assert.equal(c.DEBT[d](s).length,2);assert.ok(c.DEBTCAUSE[d])}
      for(const [k,x] of Object.entries(s.score)){assert.ok(DIMS.some(d=>d.id===k));assert.ok(x.v>=1&&x.v<=5&&x.why.length===2)}
      const f=c.facts(s);assert.equal(f.length,5);for(const [k,by,v] of f){assert.ok(['known','guess','none'].includes(by));for(const q of [k,v]){assert.equal(q.length,2);assert.doesNotMatch(q[1],HAN)}}
      const g=c.gear(s);assert.ok(g.length>=3&&g.at(-1).id==='quote');assert.equal(new Set(g.map(x=>x.name[0])).size,g.length)
    }
    assert.deepEqual([...seen].sort(),['stop','up','wait'])
    assert.equal(ending(run(GOOD[c.id])),'up')
    const good=every.filter(p=>ending(run(p))==='up').length;assert.ok(good>0&&good<every.length*.05,String(good))
    for(const o of c.OTHERS) assert.notEqual(verdict(Object.fromEntries(Object.entries(o.score).filter(([,v])=>v!==null).map(([k,v])=>[k,{v}]))).kind,'go')
  })
  test(`${c.id}: both languages everywhere, and nobody ever orders`,()=>{
    const all=[c.BUYER,c.END,c.OTHERS,c.SELF,c.last,c.DEBTCAUSE].flatMap(x=>pairs(x))
    for(const p of every.filter((_,i)=>i%7===0)){const s=run(p);all.push(...s.done.flatMap(d=>pairs([d.p,d.he,{n:d.step.name,a:d.step.ask,w:d.step.why}])))}
    assert.ok(all.length>60)
    for(const [zh,en] of all){if(DIMS.length&&!zh&&!en) continue;assert.ok(zh&&en);assert.doesNotMatch(en,HAN);assert.doesNotMatch(zh+en,/虛構|老闆|undefined|NaN/);assert.doesNotMatch(zh,/我下單|這是訂單/)}
  })
  test(`${c.id}: the templates exist and the text for the AI names them`,()=>{
    for(const p of [GOOD[c.id],every.at(-1)]){const g=c.gear(run(p));for(const x of g) if(x.file) for(const l of ['zh','en']) assert.ok(existsSync(new URL(`../public/prototype/trade-radar/walk/files/${x.file}.${l}.txt`,import.meta.url)),x.file)
      const zh=packPrompt(g,true),en=packPrompt(g,false);for(const x of g.filter(x=>x.who==='ai')){assert.ok(zh.includes(x.name[0]));assert.ok(en.includes(x.name[1]))}assert.doesNotMatch(en,HAN)}
  })
}
test('the bag follows the client: his old trouble comes first, and a missing report is called missing',()=>{
  const at=(c,p)=>play(c.STEPS,p,c.START)
  assert.deepEqual(de.gear(at(de,GOOD.de)).map(x=>x.id),['lot','sample','report','spec','director','quote'])
  const poor=de.gear(at(de,['later','label','skip','boast','promise','yes','open']));assert.equal(poor[0].id,'report');assert.equal(poor[0].missing,true);assert.ok(!poor.some(x=>['lot','director'].includes(x.id)))
  assert.equal(us.gear(at(us,GOOD.us))[0].missing,false);assert.equal(us.gear(at(us,['later','label','who','before','check','wont','split']))[0].missing,true)
  assert.equal(jp.gear(at(jp,GOOD.jp))[0].id,'restock')
})
test('a corner nobody asked about has no score and is never counted as good',()=>{
  const s=play(de.STEPS,['ready','label','skip','boast','check','fewer','deposit']);assert.equal(s.score.power,undefined);assert.equal(s.score.reorder,undefined)
  assert.equal(verdict(s.score).kind,'ask');assert.deepEqual(verdict(s.score).open,['power','reorder'])
  const full=Object.fromEntries(DIMS.map(d=>[d.id,{v:5}]));assert.equal(verdict({}).kind,'ask');assert.equal(verdict(full).kind,'go');assert.equal(verdict({...full,pay:{v:1}}).kind,'hold')
})
