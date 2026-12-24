import {test} from "node:test";
import assert from "node:assert/strict";
import {calculate,presets} from "../public/prototype/after-rate-decision/model.js";
test("earnings +20%, P/E 30 to 22, price -12%",()=>{let x=calculate({growth:20,...presets.hike});assert.equal(x.eps,12);assert.equal(x.price,264);assert.ok(Math.abs(x.change+12)<1e-9)});
test("hold and cut change price",()=>{assert.equal(calculate({growth:20,...presets.hold}).price,324);assert.equal(calculate({growth:20,...presets.cut}).price,384)});
test("FX and loan independently adjustable; 90-day interest",()=>{const x=calculate({growth:20,...presets.hike});assert.equal(x.revenue,3350000);assert.equal(x.interest,20959);assert.equal(x.profit,729041);assert.equal(x.revenueDelta,50000);assert.equal(x.interestDelta,1233);assert.equal(x.profitDelta,48767)});
test("baseline differences are zero",()=>{const x=calculate({growth:0,pe:30,fx:33,loan:4});assert.equal(x.change,0);assert.equal(x.profitDelta,0);assert.equal(x.interestDelta,0);assert.equal(x.revenueDelta,0)});

test("buyer burden does not lower seller profit unless separately conceded",()=>{const x=calculate({growth:20,...presets.hike,tariff:10,share:0,discount:0});assert.equal(x.buyerTariffUSD,10000);assert.equal(x.sellerTariff,0);assert.equal(x.profit,729041)});
test("seller absorption and independent concession are explicit, effects sum",()=>{const x=calculate({growth:20,...presets.hike,tariff:10,share:100,discount:0});assert.equal(x.sellerTariff,335000);assert.equal(x.buyerTariffUSD,0);assert.equal(x.profit,394041);assert.equal(x.profitDelta,-286233);assert.equal(Object.values(x.drivers).reduce((a,b)=>a+b,0),x.profitDelta);const split=calculate({growth:20,...presets.hike,tariff:10,share:50,discount:5});assert.equal(split.sellerTariff,167500);assert.equal(split.discountCost,167500);assert.equal(split.profit,x.profit);assert.equal(split.buyerTariffUSD,5000);assert.equal(Object.values(split.drivers).reduce((a,b)=>a+b,0),split.profitDelta)});

import {base,invalidOrder,protectMargin} from "../public/prototype/after-rate-decision/model.js";
import {negotiationPrompt} from "../public/prototype/after-rate-decision/negotiation.js";
const astra={growth:20,pe:22,fx:33.5,loan:4.25,tariff:10,share:50,discount:3,order:{...base,target:500000}};
test("Astra case reconciles; safe maxima and minimum reproduce target",()=>{
 const x=calculate(astra),p=protectMargin(astra);
 assert.equal(x.baseProfit,680274);assert.equal(x.profit,461041);assert.equal(x.profitDelta,-219233);assert.equal(p.headroom,-38959);
 assert.equal(p.discount.value,1.83);assert.equal(p.share.value,38.37);assert.equal(p.minFx.value,33.93);
 for(const [key,l] of [["discount",p.discount],["share",p.share],["fx",p.minFx]]){
   assert.equal(l.status,"ok");assert.equal(calculate({...astra,[key]:l.value}).profit,l.checkedProfit);assert.ok(l.checkedProfit>=500000)
 }
 assert.ok(calculate({...astra,discount:1.84}).profit<500000);
});
test("one-variable limits never compound; changing own order changes both base and scenario",()=>{
 const s={...astra,order:{...base,usdSales:200000,localCosts:5000000,debt:0,days:90,target:500000}};
 const x=calculate(s),p=protectMargin(s);assert.equal(x.baseProfit,1600000);assert.equal(x.interest,0);assert.equal(x.tariffUSD,20000);assert.equal(Object.values(x.drivers).reduce((a,b)=>a+b,0),x.profitDelta);
 for(const [key,l] of [["discount",p.discount],["share",p.share],["fx",p.minFx]])if(l.status==="ok")assert.ok(calculate({...s,[key]:l.value}).profit>=s.order.target)
});
test("unreachable, zero tariff/loan, zero net proceeds, out-of-range and input guards",()=>{
 const no={...astra,order:{...base,target:1000000000}};let p=protectMargin(no);assert.equal(p.discount.status,"no-solution");assert.equal(p.share.status,"no-solution");assert.equal(p.minFx.status,"out-of-range");
 p=protectMargin({...astra,tariff:0,order:{...base,debt:0,days:0}});assert.equal(p.share.status,"not-applicable");assert.equal(calculate({...astra,tariff:0,order:{...base,debt:0,days:0}}).interest,0);
 assert.equal(protectMargin({...astra,discount:100,tariff:0}).minFx.status,"no-solution");
 for(const [key,val] of [["usdSales",0],["usdSales",NaN],["localCosts",-1],["days",731],["fx",0],["loan",31],["target",-1]]){const order={...base,[key]:val};assert.ok(invalidOrder(order).includes(key));assert.throws(()=>calculate({...astra,order}),RangeError)}
 const zero={...astra,discount:100,tariff:0,share:0,loan:0,order:{...base,localCosts:0,debt:0,target:0}};assert.equal(protectMargin(zero).minFx.value,10);
});
test("prompt includes exact current computed results and mandatory boundaries in each language",()=>{
 const result=calculate(astra),limits=protectMargin(astra);
 for(const lang of ["zh","en"]){const text=negotiationPrompt({scenario:astra,result,limits,lang});for(const n of ["461,041","680,274","219,233","38,959","1.83","38.37","33.93","500,000"])assert.ok(text.includes(n),n);assert.ok(text.includes(lang==="zh"?"不得透露":"never disclose"));assert.ok(text.includes(lang==="zh"?"不得疊加":"never stack"));assert.ok(text.includes(lang==="zh"?"不要替我發送":"Do not send"))}
});
test("bounded grid reverse results always satisfy the original money model",()=>{
 for(const usdSales of [1,123.45,100000,10000000])for(const tariff of [0,10,100])for(const share of [0,50,100])for(const discount of [0,3,100]){
   const s={...astra,tariff,share,discount,order:{...base,usdSales,localCosts:Math.round(usdSales*20),debt:0,target:Math.round(usdSales*5)}};const p=protectMargin(s);
   for(const [key,l] of [["discount",p.discount],["share",p.share],["fx",p.minFx]])if(l.status==="ok"){assert.equal(calculate({...s,[key]:l.value}).profit,l.checkedProfit);assert.ok(l.checkedProfit>=s.order.target)}
 }
});
