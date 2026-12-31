import {test,expect} from '@playwright/test'
import {baseRow,propose,combine,delta,redlines,evaluate,bookFor,restoreBook} from '../public/prototype/trade-radar/find/counter-model.js'
import {checkReply} from '../public/prototype/trade-radar/find/counter-wire.js'
const p={ticket:{qty:500,proof:'unknown'},terms:{moq:600,unit:1372,extra:40000,make:22,transit:10,days:38,price:1980}}
const f={quote:19,cash:2000,deposit:30,supplier:30,credit:0,collection:30,apr:5}
test('Dutch order · cost, timing and working capital have different deltas',()=>{
 const c=baseRow(p,f)
 const d=propose(c,{code:'premium',unit:1450,moq:500})
 const e={...d,setup:15000,moq:550,make:27}
 const g=combine(e,{...c,deposit:5000})
 const results=[c,d,e,g].map(r=>evaluate(p,f,r))
 expect(results.map(m=>m.spend)).toEqual([863200,765000,852500,852500])
 expect(results.map(m=>m.bank)).toEqual([378200,280000,367500,177500])
 expect(delta(results[0],results[3])).toMatchObject({spend:10700,bank:200700,tied:64700,slack:-5})
 const limits={bank:'3000',slack:'3',quality:true,tied:'800',net:'900'}
 expect(redlines(results[2],limits)).toEqual(['bank','slack','proof'])
 expect(redlines(results[3],limits)).toEqual(['slack','proof'])
 expect(redlines(results[3],{slack:'-1'})).toEqual(['invalid'])
 expect(redlines(evaluate(p,f,{...e,spec:1}),{})).toContain('proof')
 expect(p.terms.extra).toBe(40000)
})
test('Reject wrong-side edits, missing figures and rewritten history',()=>{
 const s=bookFor(p,f),c=s.rows[0].terms
 const ask={parent:0,type:'ask',side:'factory',terms:{...c,moq:500}}
 s.rows.push(ask)
 expect(restoreBook(s)).toEqual(s)
 expect(restoreBook({...s,right:4})).toBeNull()
 ask.terms.deposit=9000
 expect(restoreBook(s)).toBeNull()
 expect(checkReply({terms:{...c,moq:0},source:'guided',move:'trade'},'factory')).toBeNull()
 expect(checkReply({terms:c,source:'guided',move:'trade'},'buyer').terms).not.toHaveProperty('unit')
})