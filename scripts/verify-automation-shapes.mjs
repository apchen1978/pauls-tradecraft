import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { TRACKS, TOOLS, WHO, RAN, recipe } from '../public/prototype/automation-shapes/stages.js'
import { SHAPES, USED, play } from '../public/prototype/automation-shapes/shapes.js'

const HAN=/[㐀-鿿]/,all=Object.values(TRACKS).flatMap(t=>t.stages)
const pair=p=>{assert.equal(p.length,2);assert.ok(p[0]&&p[1]);assert.match(p[0],HAN);assert.doesNotMatch(p[1],HAN);assert.doesNotMatch(p.join(),/老闆|虛構|保證|guarantee|ROI/i)}
test('every step says what exists, what the agent does, what you do, where it stops and what it learns',()=>{
  for(const s of all){assert.ok(WHO[s.who]);for(const k of ['name','ready','agent','you','start','stop','learn']) pair(s[k]);assert.equal(s.steps.length,3);s.steps.forEach(pair);s.tools.forEach(k=>assert.ok(TOOLS[k],k))
    const dir=s.show[0].replace(/^\.\.\//,'');assert.ok(['../public/prototype/trade-radar/','../public/prototype/','../prototype/'].some(b=>existsSync(new URL(b+dir,import.meta.url))),s.show[0])}
  for(const t of Object.values(TRACKS)) for(const w of Object.keys(WHO)) assert.ok(t.stages.some(s=>s.who===w))
})
test('money, prices, first messages and signing are never left to run alone',()=>{
  const who=id=>all.find(s=>s.id===id).who
  assert.equal(who('money'),'you');assert.equal(who('sign'),'you');assert.equal(who('big'),'you');assert.equal(who('write'),'draft');assert.equal(who('quote'),'draft')
  for(const s of all.filter(s=>s.who!=='auto')) assert.match(s.stop[0],/^要/)
})
test('the text for the agent carries the stop and the limits in both languages',()=>{
  for(const s of all) for(const tool of ['n8n','make','none']) for(const zh of [true,false]){const x=recipe(s,tool,zh);assert.ok(x.includes(s.stop[zh?0:1]));assert.match(x,zh?/不能替我付款/:/may not pay/);assert.doesNotMatch(x,/undefined|null/);if(!zh) assert.doesNotMatch(x,HAN);if(tool==='none') assert.match(x,/n8n.*Make/)}
})
test('tools are linked to their own sites, dated, and named as examples without ties',()=>{
  for(const x of Object.values(TOOLS)) assert.match(x.href,/^https:/)
  const app=readFileSync(new URL('../public/prototype/automation-shapes/app.js',import.meta.url),'utf8');assert.match(app,/沒有合作/);assert.match(app,/2026 年 12 月 24 日/);assert.match(app,/還沒有把這一整條流程接起來跑過/)
})
test('six scenes: every choice reaches an end, a careless one shows its cost, and a person always decides',()=>{
  assert.deepEqual(SHAPES.map(s=>s.id),['clock','relay','gate','desk','dog','loop'])
  for(const s of SHAPES){
    for(const k of ['name','line','fit','not']) pair(s[k]);s.nodes.forEach(([w,n])=>{assert.ok(['clock','in','rule','agent','you'].includes(w));pair(n)})
    let ends=0,bad=0,good=0;(function go(c){const p=play(s,c);p.seen.forEach(b=>{pair(b.say);assert.ok(s.nodes[b.at])});if(p.ask){pair(p.ask.ask);assert.ok(p.ask.picks.length>=2);p.ask.picks.forEach((_,i)=>go([...c,i]));return}ends++;assert.ok(p.done&&p.decided>0);p.bad?bad++:good++})([])
    assert.ok(ends>=2&&good>0,s.id);if(['gate','desk','dog','loop'].includes(s.id)) assert.ok(bad>0,s.id)
  }
  assert.ok(!SHAPES.find(s=>s.id==='relay').nodes.some(([w])=>w==='agent'))
})
test('every step of a deal names the shapes it uses',()=>{for(const s of all){assert.ok(USED[s.id]?.length,s.id);USED[s.id].forEach(k=>assert.ok(SHAPES.some(x=>x.id===k)))}})
test('the part we really ran matches its result file, and the page says what is not connected',()=>{
  const at=f=>readFileSync(new URL('../public/prototype/'+f,import.meta.url),'utf8'),r=JSON.parse(at('automation-shapes/n8n-check.json'))
  assert.equal(r.status,'success');assert.deepEqual(RAN.map(x=>[x.case,x.route]),r.cases.map(x=>[x.case,x.route]))
  for(const c of r.cases){assert.equal(c.assertion,'PASS');assert.equal(c.sendEmail,false);assert.equal(c.requiresHuman,true)}
  RAN.forEach(x=>{pair(x.mail);pair(x.got)})
  assert.doesNotMatch(JSON.stringify(r),/token|key|@|C:\\\\/i)
  const app=at('automation-shapes/app.js'),deal=at('trade-radar/deal/app.js')
  assert.match(app,/還沒有接真的信箱、LINE 或 AI 模型，也還沒把人的決定寫回規則/);assert.match(app,/Not yet connected to a real inbox, LINE or an AI model/);assert.match(deal,/還沒接真的信箱和 AI/)
})
test('the approval run stopped at every email, and the page admits the one it missed',()=>{
  const at=f=>readFileSync(new URL('../public/prototype/automation-shapes/'+f,import.meta.url),'utf8'),r=JSON.parse(at('n8n-approval-check.json')),app=at('app.js')
  assert.equal(r.cases.length,7);for(const c of r.cases){assert.equal(c.statusBeforeAnswer,'waiting');assert.equal(c.emailSent,false);assert.equal(c.paid,false)}
  assert.equal(r.cases.filter(c=>!c.recognised).length,1);assert.match(app,/試了七封/);assert.match(app,/還是漏了一封/);assert.match(app,/one still slipped by/)
})
