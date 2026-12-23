import {test} from "node:test";
import assert from "node:assert/strict";
import {calculate,presets} from "../public/prototype/after-rate-decision/model.js";
test("earnings +20%, P/E 30 to 22, price -12%",()=>{let x=calculate({growth:20,...presets.hike});assert.equal(x.eps,12);assert.equal(x.price,264);assert.ok(Math.abs(x.change+12)<1e-9)});
test("hold and cut change price",()=>{assert.equal(calculate({growth:20,...presets.hold}).price,324);assert.equal(calculate({growth:20,...presets.cut}).price,384)});
test("FX and loan independently adjustable; 90-day interest",()=>{const x=calculate({growth:20,...presets.hike});assert.equal(x.revenue,3350000);assert.equal(x.interest,20959);assert.equal(x.profit,729041);assert.equal(x.revenueDelta,50000);assert.equal(x.interestDelta,1233);assert.equal(x.profitDelta,48767)});
test("baseline differences are zero",()=>{const x=calculate({growth:0,pe:30,fx:33,loan:4});assert.equal(x.change,0);assert.equal(x.profitDelta,0);assert.equal(x.interestDelta,0);assert.equal(x.revenueDelta,0)});

test("buyer burden does not lower seller profit unless separately conceded",()=>{const x=calculate({growth:20,...presets.hike,tariff:10,share:0,discount:0});assert.equal(x.buyerTariffUSD,10000);assert.equal(x.sellerTariff,0);assert.equal(x.profit,729041)});
test("seller absorption and independent concession are explicit, effects sum",()=>{const x=calculate({growth:20,...presets.hike,tariff:10,share:100,discount:0});assert.equal(x.sellerTariff,335000);assert.equal(x.buyerTariffUSD,0);assert.equal(x.profit,394041);assert.equal(x.profitDelta,-286233);assert.equal(Object.values(x.drivers).reduce((a,b)=>a+b,0),x.profitDelta);const split=calculate({growth:20,...presets.hike,tariff:10,share:50,discount:5});assert.equal(split.sellerTariff,167500);assert.equal(split.discountCost,167500);assert.equal(split.profit,x.profit);assert.equal(split.buyerTariffUSD,5000);assert.equal(Object.values(split.drivers).reduce((a,b)=>a+b,0),split.profitDelta)});
