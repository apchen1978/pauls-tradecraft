// Standalone game mathematics. Unit prices are cents, all order amounts are USD.
(()=>{
'use strict';
const limit=15000,goal=5000;

function ceiling(o){return 1150+(o.calls.includes('buy')?30:0)+(o.split?60:0)}
function model(o,site=false,delay=0){
 const days=o.split?[0,105]:[0],qty=2400/days.length;
 const flows=[];
 for(const [i,day] of days.entries()){
  const tag=days.length===2?['東翼','西翼'][i]:'全案';
  const cloth=qty*9,fee=o.credit?300/days.length:0;
  flows.push({day,item:tag+'出貨',n:-(cloth*(o.credit ? 0.6 : 1)+600+fee)});
  if(o.credit)flows.push({day:day+100,item:tag+'付尾款',n:-cloth*.4});
  flows.push({day:day+90+(site?20:0)+delay,item:tag+'收款',n:o.price*qty/100});
 }
 flows.sort((a,b)=>a.day-b.day||a.n-b.n);
 let net=0,peak=0,worst=0;
 for(const e of flows){
   net+=e.n;e.cash=net;
   if(-net>peak){peak=-net;worst=e.day}
 }
 return {net,peak,worst,flows,qty,sales:o.price*24,handling:days.length*600,fee:o.credit?300:0,ok:net>=goal&&peak<=limit};
}
function quoteAllowed(o) {
  const calls = new Set(o.calls);
  return calls.size===2 && o.calls.length===2 && [...calls].every(k=>['buy','site','mill'].includes(k))
    && (!o.credit || calls.has('mill')) && (!o.split || calls.has('site'))
    && Number.isInteger(o.price) && o.price>=1150 && o.price<=1250 && o.price%5===0
    && o.price<=ceiling(o);
}
globalThis.BeforeSailingMath=Object.freeze({model,ceiling,quoteAllowed,goal,limit});
})();
