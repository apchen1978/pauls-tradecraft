import test from 'node:test'
import assert from 'node:assert/strict'
import { TERMS, START, good, compare, whose } from '../public/prototype/trade-radar/fob-or-cif/terms.js'
import { instruction, FOLLOW } from '../public/prototype/trade-radar/fob-or-cif/prompt.js'

test('risk passes on board under both terms; only the freight goes further under CIF',()=>{
  assert.equal(TERMS.fob.risk,TERMS.cif.risk); assert.equal(TERMS.fob.pay,1); assert.equal(TERMS.cif.pay,3)
  for(const x of ['fob','cif']) assert.deepEqual([0,1,2,3,4].map(i=>whose(x,i)),['you','you','client','client','client'])
})
test('sums, worked by hand',()=>{
  // 3,600 + 300 + 15 = 3,915. Freight up 20% is 60. 400 - 60 = 340. 400 / 300 = 133%.
  const c=compare(START)
  assert.deepEqual([c.fob.quote,c.fob.left,c.cif.quote,c.extra,c.cif.left,c.even],[3600,400,3915,60,340,133])
  assert.equal(compare({...START,rise:200}).cif.left,-200); assert.equal(compare({...START,freight:0}).even,null)
  assert.ok(!good('goods',0)&&!good('rise',201)&&!good('freight',NaN)&&!good('freight',-1)&&good('insurance',0))
})
test('the text never carries the example numbers, and asks for no invented ones',()=>{
  for(const zh of [true,false]){
    const none=instruction({product:'A',from:'B',to:'C'},zh); assert.doesNotMatch(none,/3600|300|US\$\d/)
    const some=instruction({product:'A',from:'B',to:'C',known:{freight:480}},zh); assert.match(some,/US\$480/); assert.doesNotMatch(some,/3600/)
    assert.match(none,/Incoterms 2020/); assert.match(none,zh?/不要替我編/:/Do not make them up/)
    for(const f of FOLLOW) assert.doesNotMatch(f[zh?'zh':'en'](''),/undefined|null/)
  }
})
