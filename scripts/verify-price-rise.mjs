// The paper-price desk: sums, rule order, and that every quote the AI gives is really in the file it names.
import test from 'node:test'
import assert from 'node:assert/strict'
import {FILES,file} from '../public/prototype/price-rise/files.js'
import {ANSWER} from '../public/prototype/price-rise/answer.js'
import {customers,defaults,signals,rules,place,squeeze,plan,blank,suggest,needsReason,daysLeft,shortfall,verifyBy} from '../public/prototype/price-rise/model.js'
import {more,FOUND} from '../public/prototype/price-rise/more.js'
import {talks,letter} from '../public/prototype/price-rise/cases.js'

const five=customers.slice(0,5), start=id=>suggest(by(id),defaults).terms
const by=id=>customers.find(c=>c.id===id)
const near=(a,b,d=.06)=>assert.ok(Math.abs(a-b)<=d,`${a} is not ${b}`)

test('a 12% rise in paper is a 7.8% rise in cost, not 12%',()=>{
  near(squeeze(by('A'),defaults).up*100,7.8,1e-9)
  const want={A:[170.4,1.9,7.1],B:[52.3,15.9,6.1],C:[72.1,9.4,6.6],D:[2.8,-.3,7.3],E:[99.5,8.4,6.6]}
  for(const c of five){
    const q=squeeze(c,defaults)
    near(q.lost/1000,want[c.id][0]);near(q.afterGm*100,want[c.id][1]);near(q.ask*100,want[c.id][2])
    near(q.after,q.before-q.lost,1e-6)
  }
  assert.equal(squeeze(by('A'),{...defaults,weight:0}).lost,0)
})
test('each target is really kept by the increase it asks for',()=>{
  for(const c of customers)for(const target of ['amount','percent']){
    const s={...defaults,target}, q=squeeze(c,s), sales=c.rev*(1+q.ask), cost=c.rev*(1-c.gm)*(1+q.up)
    if(target==='amount')near(sales-cost,c.rev*c.gm,1e-6)
    else near((sales-cost)/sales,c.gm,1e-12)
  }
})
test('days alone do not pay for paper, except as protection',()=>{
  const e=by('E'), only={...blank(e),days:0}
  const p=plan(e,defaults,only)
  near(p.total/1000,25.9);near(p.cover*100,26,.1);assert.equal(p.warning,'term')
  assert.equal(needsReason(e,defaults,only,place(e).bucket,[]),true)
  for(const [s,t] of [[{...defaults,cash:true},only],[defaults,{...only,risk:true}]]){
    assert.equal(plan(e,s,t).warning,'shield')
    assert.equal(needsReason(e,s,t,place(e).bucket,[]),false)
  }
  near(plan(e,defaults,start('E')).cover,1,.01)
  near(plan(by('C'),defaults,blank(by('C'))).total,0,1e-9)
})
test('the order Paul set decides, and distrusting a paper moves the customer',()=>{
  assert.deepEqual(rules.map(r=>r.id),['legal','link','complaint','base','launch','credit','scale'])
  assert.deepEqual(five.map(c=>place(c).bucket),['now','hold','swap','check','cond'])
  assert.ok(five.every(c=>place(c).conflict))
  assert.equal(place(by('A'),['clause']).bucket,'swap')
  assert.equal(place(by('A'),['clause','base']).bucket,'cond')
  assert.equal(place(by('B'),['complaint']).bucket,'now')
  assert.equal(place(by('C'),['launch']).bucket,'cond')
  assert.equal(place(by('D'),['link']).bucket,'now')
  assert.equal(place(by('D'),['link']).conflict,false)
  assert.equal(place(by('D')).fired[0].id,'link');assert.equal(verifyBy,'2027-03-17')
  assert.equal(daysLeft('2027-03-24'),9)
})
test('what is not recovered is explained by its real cause',()=>{
  const g=id=>shortfall(by(id),defaults,start(id),[])
  near(g('A').strategic/1000,42.6);near(g('C').strategic/1000,6.4);near(g('B').complaint/1000,8.6)
  for(const id of ['A','B','C','D','E'])near(g(id).open,0,1e-6)
  const sum=five.reduce((a,c)=>a+g(c.id).strategic+g(c.id).complaint,0);near(sum/1e4,5.8,.05)
  // A price set too low is not a strategic cost.
  const low=shortfall(by('A'),defaults,{...start('A'),price:2,freeze:0},[]);assert.equal(low.strategic,0);assert.ok(low.open>0)
})
test('every quote the AI gives is in the paper it names',()=>{
  for(const f of ANSWER.facts){assert.ok(file(f.file).text.includes(f.quote),f.file+' '+f.quote);assert.ok([f.who,null].includes(file(f.file).who))}
  for(const l of ANSWER.links)for(const id of l.files)assert.ok(file(id))
  for(const s of signals.filter(s=>s.found===undefined))assert.ok(s.link===undefined?ANSWER.facts[s.fact].who===s.who:ANSWER.links[s.link].between.includes(s.who),s.id)
  assert.equal(new Set(FILES.map(f=>f.id)).size,14)
  const late=[...file('C1').text.matchAll(/晚 (\d+) 天/g)].map(m=>+m[1])
  assert.equal(late.reduce((a,b)=>a+b)/late.length,by('C').late)
})
test('the letters never promise what was not decided',()=>{
  for(const c of five){
    assert.equal(talks[c.id].options.filter(o=>o[1]==='signal-good').length,1)
    assert.doesNotMatch(letter(c,blank(c)),/undefined|NaN|\$\{|0\.0%/)
    assert.doesNotMatch(letter(c,start(c.id)),/undefined|NaN|\$\{/)
  }
  assert.doesNotMatch(letter(by('B'),start('B')),/price|%/i)
})
test('the starting points for the first five are the ones Paul saw',()=>{
  const want={A:[7.1,45,3],B:[6.1,60,2],C:[6.6,90,3],D:[7.3,30,0],E:[4.9,0,0]}
  for(const id in want){const t=start(id);assert.deepEqual([t.price,t.days,t.freeze],want[id],id)}
})
test('thirty customers: news is read by a person, the rest may be decided together',()=>{
  assert.equal(customers.length,30);assert.equal(new Set(customers.map(c=>c.id)).size,30)
  for(const f of FOUND){assert.ok(more.find(c=>c.id===f.who).note.includes(f.quote),f.who);assert.equal(place(by(f.who)).quiet,false,f.who)}
  const quiet=customers.filter(c=>place(c).quiet);assert.equal(quiet.length,15)
  for(const c of quiet){const p=plan(c,defaults,suggest(c,defaults).terms);assert.ok(p.cover>=.99,c.id);assert.equal(needsReason(c,defaults,suggest(c,defaults).terms,place(c).bucket,[]),false)}
  const at=id=>place(by(id))
  assert.equal(at('09').bucket,'hold');assert.equal(suggest(by('09'),defaults).date,'2027-08-31')
  const fixed=shortfall(by('09'),defaults,start('09'),[]);assert.ok(fixed.contract>0);near(fixed.open,0,500)
  assert.equal(at('12').bucket,'cond');assert.equal(start('12').risk,true);assert.equal(at('25').bucket,'check')
  for(const id of ['07','22','28']){assert.equal(at(id).outside,true);assert.equal(needsReason(by(id),defaults,start(id),at(id).bucket,[]),true)}
  assert.equal(place(by('07'),['07-other']).quiet,true)
  for(const c of more)assert.doesNotMatch(letter(c,start(c.id)),/undefined|NaN|\$\{/)
})
