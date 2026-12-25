// SIMULATION. Runs the LINE bot in Node: LINE is a stand-in, the D1 database is a real SQLite in memory.
// No network, no keys. This is not a real LINE test.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import bot from '../public/prototype/alishan-tea-concierge/line-bot/worker.js'

let n=0
// fail(sql) -> true makes that database call fail; down = LINE paths that fail; lose = writes are accepted but not kept
function shop({env={},without=[],down=[]}={}){
  const db=new DatabaseSync(':memory:'),log=[],calls=[],s={fail:()=>false,lose:()=>false,down}
  const stmt=(sql,a=[])=>({bind:(...x)=>stmt(sql,x),
    run:async()=>{if(s.fail(sql)) throw Error('D1 is down');calls.push('db:'+sql.split(' ')[0]);if(s.lose(sql)) return {success:true,meta:{changes:1}};return {success:true,meta:{changes:Number(db.prepare(sql).run(...a).changes)}}},
    first:async()=>{if(s.fail(sql)) throw Error('D1 is down');return db.prepare(sql).get(...a)??null}})
  const e={LINE_CHANNEL_SECRET:'test',LINE_ACCESS_TOKEN:'test',OWNER_USER_ID:'OWNER',MEMORY:{prepare:sql=>stmt(sql)},...env};for(const k of without) delete e[k]
  const during=async f=>{const F=globalThis.fetch,E=console.error;console.error=(...x)=>log.push(x.join(' '))
    globalThis.fetch=async(u,i)=>{const path=u.split('bot/')[1],bad=s.down.includes(path);calls.push(path);const b=JSON.parse(i.body);if(!bad&&path==='message/reply') out.replies.push(b.messages[0].text);if(!bad&&path==='message/push') out.pushes.push(b);return new Response('{}',{status:bad?500:200})}
    const out={replies:[],pushes:[]};try{out.status=(await f()).status;return out}finally{globalThis.fetch=F;console.error=E}}
  const send=(text,{user='U1',secret='test',id='e'+n++,type='text'}={})=>{const jobs=[],body=JSON.stringify({events:[{type:'message',mode:'active',webhookEventId:id,replyToken:'r',source:{type:'user',userId:user},message:{type,text}}]})
    return bot.fetch(new Request('http://x/',{method:'POST',body,headers:{'x-line-signature':createHmac('sha256',secret).update(body).digest('base64')}}),e,{waitUntil:p=>jobs.push(p)}).then(async r=>{await Promise.all(jobs);return r})}
  return {say:(t,o)=>during(()=>send(t,o)),both:(...l)=>during(async()=>(await Promise.all(l.map(x=>send(...x))))[0]),status:async()=>(await bot.fetch(new Request('http://x/'),e,{})).text(),s,log,calls,db}
}
const cases=[
  ['金萱多少錢？',/× 1：NT\$880/],['金萱兩罐',/× 2：NT\$1,760\n合計 NT\$1,760（已免運）/],['我要2罐金萱',/× 2：NT\$1,760/],['金萱一罐',/合計 NT\$980（含運費 NT\$100）/],
  ['金萱兩罐，青心烏龍一罐',/金萱 150g × 2[\s\S]*青心烏龍 150g × 1[\s\S]*合計 NT\$2,940/],['一罐青心烏龍跟兩罐金萱',/青心烏龍 150g × 1[\s\S]*金萱 150g × 2/],['金萱和青心烏龍各兩罐',/× 2[\s\S]*× 2[\s\S]*合計 NT\$4,120/],
  ['金萱十二罐',/× 12：NT\$10,560/],['金萱三十罐',/只剩 24 份，不夠 30 份/],['兩個人喝，金萱好嗎',/× 1：NT\$880/],['金萱跟青心烏龍兩罐',/確認數量/],['金萱0罐',/確認數量/],['冬片兩罐',/目前售完/]]
const BARGAIN='可以算便宜一點嗎？'
test('the price follows the quantity, and an unclear quantity is asked, not guessed',async()=>{for(const [q,re] of cases) assert.match((await shop().say(q)).replies[0],re,q)})
test('a wrong signature is refused and nothing is sent',async()=>{const x=shop(),r=await x.say('金萱',{secret:'other'});assert.equal(r.status,401);assert.equal(x.calls.length,0)})
for(const k of ['MEMORY','OWNER_USER_ID']) test(`without ${k} it never serves customers`,async()=>{
  const x=shop({without:[k]}),r=await x.say('金萱兩罐');assert.match(r.replies[0],/^【測試】已經接通了。還缺/);assert.doesNotMatch(r.replies[0],/NT\$/);assert.match(await x.status(),new RegExp('NOT READY.*'+k))
  const y=shop({without:[k],env:{BOT_MODE:'live'}}),q=await y.say('金萱兩罐');assert.deepEqual(q.replies,[]);assert.match(y.log.join(),/NOT_READY/)
})
test('MEMORY bound to KV instead of D1 counts as missing',async()=>{const x=shop({env:{MEMORY:{get(){},put(){}}}});assert.match(await x.status(),/NOT READY.*MEMORY/);assert.doesNotMatch((await x.say('金萱')).replies[0],/NT\$/)})
test('test mode is marked on every line; only live is not',async()=>{assert.match((await shop().say('金萱')).replies[0],/^【測試】/);assert.equal(await shop().status(),'READY (test)');const y=shop({env:{BOT_MODE:'live'}});assert.doesNotMatch((await y.say('金萱')).replies[0],/測試/);assert.equal(await y.status(),'READY (live)')})
test('handoff order: pause saved, then the owner, then the customer; then silence for that customer only',async()=>{
  const x=shop(),r=await x.say(BARGAIN),seq=x.calls.filter(c=>/INSERT|push|reply/.test(c))
  assert.deepEqual(seq,['db:INSERT','db:INSERT','message/push','message/reply']);assert.equal(r.pushes[0].to,'OWNER');assert.doesNotMatch(JSON.stringify(r.pushes),/便宜/);assert.match(r.replies[0],/負責人親自回覆/)
  const quiet=await x.say('金萱兩罐');assert.deepEqual([quiet.replies,quiet.pushes],[[],[]])
  assert.match((await x.say('金萱兩罐',{user:'U2'})).replies[0],/1,760/)
  const real=Date.now;try{Date.now=()=>real()+2*3600e3+1000;assert.match((await x.say('金萱兩罐')).replies[0],/1,760/)}finally{Date.now=real}
})
test('the notice fails: still paused, logged, and tried again when the customer writes',async()=>{
  const x=shop({down:['message/push']}),r=await x.say(BARGAIN);assert.match(x.log.join(),/NOTIFY_FAILED/);assert.doesNotMatch(r.replies[0],/已通知/)
  assert.deepEqual((await x.say('金萱')).replies,[]);x.s.down=[];const again=await x.say('在嗎');assert.equal(again.pushes.length,1);assert.deepEqual(again.replies,[]);assert.equal((await x.say('哈囉')).pushes.length,0)
})
test('the reply fails: still paused and the owner is told',async()=>{const x=shop({down:['message/reply']}),r=await x.say(BARGAIN);assert.equal(r.pushes.length,1);assert.match(x.log.join(),/REPLY_FAILED/);x.s.down=[];assert.deepEqual((await x.say('金萱')).replies,[])})
for(const [name,set] of [['is refused',s=>{s.fail=q=>q.startsWith('INSERT INTO people')}],['is accepted but not kept',s=>{s.lose=q=>q.startsWith('INSERT INTO people')}]]) test(`the pause ${name}: no answer, no claim of a handoff, logged`,async()=>{
  const x=shop();set(x.s);const r=await x.say(BARGAIN);assert.equal(r.replies.length,1);assert.match(r.replies[0],/還沒有轉給任何人/);assert.doesNotMatch(r.replies[0],/負責人親自回覆/);assert.match(x.log.join(),/PAUSE_FAILED/);assert.doesNotMatch(JSON.stringify(r.pushes),/已對這位客人暫停/)
})
test('the database is down: it stops answering everyone and logs it, then recovers',async()=>{const x=shop();x.s.fail=()=>true;for(const user of ['U1','U2']) assert.deepEqual((await x.say('金萱兩罐',{user})).replies,[]);assert.match(x.log.join(),/STATE_READ_FAILED/);x.s.fail=()=>false;assert.match((await x.say('金萱兩罐')).replies[0],/1,760/)})
test('a normal answer that cannot be recorded is not sent',async()=>{const x=shop();x.s.fail=q=>q.startsWith('INSERT INTO people');assert.deepEqual((await x.say('金萱')).replies,[]);assert.match(x.log.join(),/STATE_WRITE_FAILED/)})
test('the same event twice, one after another or together, is handled once',async()=>{
  const x=shop();assert.equal((await x.say('金萱',{id:'a'})).replies.length,1);assert.equal((await x.say('金萱',{id:'a'})).replies.length,0)
  const r=await x.both([BARGAIN,{id:'b'}],[BARGAIN,{id:'b'}]);assert.equal(r.pushes.length,1);assert.equal(r.replies.length,1)
})
test('pictures are handed over the same way',async()=>{const x=shop(),r=await x.say(undefined,{type:'image'});assert.equal(r.pushes.length,1);assert.deepEqual((await x.say('金萱')).replies,[])})
// LINE_SHOW=1 also prints every question and answer, after the tests above have finished.
if(process.env.LINE_SHOW) test('questions and answers',async()=>{for(const q of [...cases.map(x=>x[0]),BARGAIN]) console.log(`客人：${q}\n回覆：${(await shop().say(q)).replies[0]}\n`)})
