export const presets={hike:{rate:0.25,pe:22,fx:33.5,loan:4.25},hold:{rate:0,pe:27,fx:33,loan:4},cut:{rate:-0.25,pe:32,fx:32.5,loan:3.75}};
export const base={eps:10,pe:30,usdSales:100000,fx:33,localCosts:2600000,debt:2000000,loan:4,days:90};
const money=(v)=>Math.round(v);
export function calculate({growth,pe,fx,loan,tariff=10,share=0,discount=0}){
  const eps=base.eps*(1+growth/100),price=eps*pe,initial=base.eps*base.pe;
  const grossRevenue=money(base.usdSales*fx),discountCost=money(base.usdSales*discount/100*fx),revenue=grossRevenue-discountCost,tariffUSD=base.usdSales*tariff/100,sellerTariff=money(tariffUSD*share/100*fx),buyerTariffUSD=tariffUSD*(1-share/100),interest=money(base.debt*loan/100*base.days/365);
  const baseRevenue=money(base.usdSales*base.fx),baseInterest=money(base.debt*base.loan/100*base.days/365);
  const profit=revenue-base.localCosts-interest-sellerTariff,baseProfit=baseRevenue-base.localCosts-baseInterest;
  return {eps,price,grossRevenue,discountCost,tariffUSD,sellerTariff,buyerTariffUSD,drivers:{fx:grossRevenue-baseRevenue,interest:baseInterest-interest,tariff:-sellerTariff,discount:-discountCost},change:(price/initial-1)*100,revenue,interest,profit,revenueDelta:revenue-baseRevenue,interestDelta:interest-baseInterest,profitDelta:profit-baseProfit};
}