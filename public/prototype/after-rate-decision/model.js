export const presets={hike:{rate:0.25,pe:22,fx:33.5,loan:4.25},hold:{rate:0,pe:27,fx:33,loan:4},cut:{rate:-0.25,pe:32,fx:32.5,loan:3.75}};
export const base=Object.freeze({eps:10,pe:30,usdSales:100000,fx:33,localCosts:2600000,debt:2000000,loan:4,days:90,target:500000});
export const orderLimits=Object.freeze({usdSales:[1,10000000,0.01],localCosts:[0,1000000000,1],debt:[0,1000000000,1],days:[0,730,1],fx:[10,100,0.01],loan:[0,30,0.01],target:[0,1000000000,1]});
const inRange=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
export function invalidOrder(order){
  return Object.entries(orderLimits).filter(([key,[min,max,step]])=>{const v=order?.[key];return !inRange(v,min,max)||Math.abs(v/step-Math.round(v/step))>1e-5}).map(([key])=>key);
}
const money=v=>Math.round(v);
export function calculate({growth,pe,fx,loan,tariff=10,share=0,discount=0,order=base}){
  if(invalidOrder(order).length||!inRange(fx,10,100)||!inRange(loan,0,30)||!inRange(tariff,0,100)||!inRange(share,0,100)||!inRange(discount,0,100)||!inRange(growth,-20,40)||!inRange(pe,15,40))throw new RangeError("Invalid scenario or order");
  const eps=base.eps*(1+growth/100),price=eps*pe,initial=base.eps*base.pe;
  const grossRevenue=money(order.usdSales*fx),discountCost=money(order.usdSales*discount/100*fx),revenue=grossRevenue-discountCost,tariffUSD=order.usdSales*tariff/100,sellerTariff=money(tariffUSD*share/100*fx),buyerTariffUSD=tariffUSD*(1-share/100),interest=money(order.debt*loan/100*order.days/365);
  const baseRevenue=money(order.usdSales*order.fx),baseInterest=money(order.debt*order.loan/100*order.days/365);
  const profit=revenue-order.localCosts-interest-sellerTariff,baseProfit=baseRevenue-order.localCosts-baseInterest;
  return {eps,price,grossRevenue,discountCost,tariffUSD,sellerTariff,buyerTariffUSD,drivers:{fx:grossRevenue-baseRevenue,interest:baseInterest-interest,tariff:-sellerTariff,discount:-discountCost},change:(price/initial-1)*100,revenue,interest,profit,baseProfit,revenueDelta:revenue-baseRevenue,interestDelta:interest-baseInterest,profitDelta:profit-baseProfit};
}
const floor2=v=>Math.floor(v*100+1e-8)/100;
const ceil2=v=>Math.ceil(v*100-1e-8)/100;
const none=()=>({status:"no-solution"});
export function protectMargin(scenario){
  const order=scenario.order??base,x=calculate(scenario),target=order.target,headroom=x.profit-target;
  const check=(key,v)=>calculate({...scenario,[key]:v}).profit;
  function maxLimit(key,raw,cap){
    if(check(key,0)<target)return none();
    let ticks=Math.min(Math.round(cap*100),Math.max(0,Math.round(floor2(raw)*100)));
    // A conservative analytic bound, rounded down. Verify against the same rounded money model.
    while(ticks>0&&check(key,ticks/100)<target)ticks--;
    const value=ticks/100,checkedProfit=check(key,value);
    return checkedProfit>=target?{status:"ok",value,checkedProfit}:none();
  }
  const discount=maxLimit("discount",(x.grossRevenue-order.localCosts-x.interest-x.sellerTariff-target)/(order.usdSales*scenario.fx)*100,100);
  const pool=x.tariffUSD*scenario.fx;
  const share=pool===0?{status:"not-applicable"}:maxLimit("share",(x.revenue-order.localCosts-x.interest-target)/pool*100,100);
  const netUSD=order.usdSales*(1-(scenario.discount??0)/100-(scenario.tariff??10)/100*(scenario.share??0)/100);
  let minFx;
  if(netUSD<=0)minFx=check("fx",10)>=target?{status:"ok",value:10,checkedProfit:check("fx",10)}:none();
  else {
    let ticks=Math.max(1000,Math.round(ceil2((order.localCosts+x.interest+target)/netUSD)*100));
    // FX changes all USD-linked legs. Verify the rounded model; round up if required.
    while(ticks<=10000&&check("fx",ticks/100)<target)ticks++;
    minFx=ticks>10000?{status:"out-of-range"}:{status:"ok",value:ticks/100,checkedProfit:check("fx",ticks/100)};
  }
  return {profit:x.profit,baseProfit:x.baseProfit,target,headroom,discount,share,minFx};
}
