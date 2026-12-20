import test from 'node:test';
import assert from 'node:assert/strict';
import { model, ceiling, quoteAllowed, buffer, dye, outstanding } from '../public/prototype/before-sailing/economics.js';

const quote=(price=1240, split=true, credit=false, calls=['buy','site'])=>({price,split,credit,calls});
const tuple=m=>[m.net,m.peak,m.ok];
test('The opening offer earns a contribution but exceeds the cash limit',()=>{
  assert.deepEqual(tuple(model(quote(1150,false,false,[]))),[5400,22200,false]);
});
test('Same deal, different clock. Day 90 vs day 110',()=>{
  const q=quote();
  assert.ok(quoteAllowed(q));
  const bl=model(q),po=model(q,true);
  assert.equal(bl.sales,29760);
  assert.deepEqual(tuple(bl),[6960,11400,true]);
  assert.deepEqual(tuple(po),[6960,22800,false]);
  assert.deepEqual(bl.flows.map(x=>[x.day,x.cash]),[[0,-11400],[90,3480],[105,-7920],[195,6960]]);
  assert.deepEqual(po.flows.map(x=>[x.day,x.cash]),[[0,-11400],[105,-22800],[110,-7920],[215,6960]]);
  assert.deepEqual(tuple(model(q,false,30)),[6960,22800,false]);
});
test('Price limits reflect only the calls made and the options kept',()=>{
  assert.equal(ceiling(quote()),1240);
  assert.ok(!quoteAllowed(quote(1245)));
  assert.ok(!quoteAllowed(quote(1240,false)));
  assert.ok(!quoteAllowed(quote(1180,true,true)));
  assert.ok(!quoteAllowed(quote(1180,false,false,['buy','buy'])));
  assert.ok(!quoteAllowed(quote(1239)));
  assert.ok(!quoteAllowed(quote(1170,true,false,['buy','mill'])));
  assert.ok(!quoteAllowed(quote(1145)));
});
test('Factory credit charges the $300 fee only once',()=>{
  const a=quote(1180,false,true,['buy','mill']),b=quote(1210,true,true,['site','mill']);
  assert.ok(quoteAllowed(a)&&quoteAllowed(b));
  assert.deepEqual(tuple(model(a)),[5820,13860,true]);
  assert.deepEqual(tuple(model(a,true)),[5820,22500,false]);
  assert.deepEqual(tuple(model(b)),[5940,7230,true]);
  assert.deepEqual(tuple(model(b,true)),[5940,18780,false]);
  assert.equal(model(b).fee,300);
  assert.deepEqual(model(b).flows.map(e=>e.day),[0,90,100,105,195,205]);
});
test('All ordered pairs, unlocked options, prices and receipt schedules',()=>{
  const actors=['buy','site','mill'];
  let proposals=0,eligible=0,passing=0,highest=-Infinity;
  for(const first of actors) for(const second of actors){
    if(first===second)continue;
    const pair=[first,second];
    for(const split of pair.includes('site')?[false,true]:[false]){
      for(const credit of pair.includes('mill')?[false,true]:[false]){
        for(let price=1150;price<=1250;price+=5){
          const q=quote(price,split,credit,pair);
          const maxBudget=27600+(pair.includes('buy')?720:0)+(split?1440:0);
          const accepted=24*price<=maxBudget;
          proposals++;
          assert.equal(quoteAllowed(q),accepted);
          const net=24*price-21600-(split?1200:600)-(credit?300:0);
          if(accepted)eligible++;
          for(const site of [true,false])for(const delay of [0,30]){
            const m=model(q,site,delay);
            const expectedPeak=site||delay?(split?(credit?18780:22800):(credit?22500:22200)):(split?(credit?7230:11400):(credit?13860:22200));
            assert.equal(m.net,net);
            assert.equal(m.peak,expectedPeak);
            assert.equal(m.flows.at(-1).cash,net);
            assert.ok(m.flows.every((x,i,rows)=>!i||x.day>=rows[i-1].day));
            assert.equal(m.ok,net>=5000&&expectedPeak<=15000);
            if(accepted&&!site&&!delay&&m.ok){
              passing++; highest=Math.max(highest,net);
            }
          }
        }
      }
    }
  }
  assert.deepEqual([proposals,eligible,passing,highest],[336,136,88,6960]);
});

test('Day 105 exposes the funding gap, not a different contribution',()=>{
  const q=quote();
  assert.equal(outstanding(model(q),105),7920);
  assert.equal(outstanding(model(q,true),105),22800);
  assert.equal(outstanding(model(q),90),0);
  assert.equal(outstanding(model(q),195),0);
  assert.equal(buffer(q),14);
  assert.equal(model(q,false,14).peak,11400);
  assert.equal(model(q,false,15).peak,22800);
  assert.equal(buffer(quote(1180,false,true,['buy','mill'])),9);
  assert.equal(buffer(quote(1150,false,false)),-1);
});
test('Next-day exercise is isolated from the first offer',()=>{
  assert.deepEqual(tuple(dye('full')),[6960,22200,false]);
  assert.deepEqual(tuple(dye('lock')),[6660,13860,true]);
  assert.deepEqual(tuple(dye('lock',30)),[6660,23100,false]);
  assert.deepEqual(dye('lock').flows.map(e=>e.cash),[-13860,1020,-8220,6660]);
  assert.deepEqual(dye('hold').flows,[]);
  assert.deepEqual(tuple(dye('hold')),[0,0,false]);
});
test('Story depth helpers classify all endings and react to quote ceiling without altering economics', async()=>{
  const {classifyEnding,quoteMood,ENDING_IDS}=await import('../public/prototype/before-sailing/story.js');
  assert.deepEqual(ENDING_IDS,['gatekeeper','crunch','missed','walkaway','dye']);
  assert.equal(classifyEnding('edited',true,22800,15000),'gatekeeper');
  assert.equal(classifyEnding('signed',true,22800,15000),'crunch');
  assert.equal(classifyEnding('edited',false,22200,15000),'missed');
  assert.equal(classifyEnding('decline',false,22200,15000),'walkaway');
  const rate=p=>'$'+(p/100).toFixed(2);
  assert.equal(quoteMood(1250,1240,rate,false).tone,'over');
  assert.equal(quoteMood(1240,1240,rate,false).tone,'edge');
  assert.equal(quoteMood(1200,1240,rate,false).tone,'room');
  assert.equal(quoteMood(1150,1240,rate,true).tone,'low');
});
