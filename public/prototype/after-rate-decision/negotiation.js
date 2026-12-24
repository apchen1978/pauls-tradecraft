export function negotiationPrompt({scenario,result,limits,lang}){
  const o=scenario.order,n=v=>Number(v).toLocaleString("en-US",{maximumFractionDigits:2}),m=v=>"NT$ "+n(v),pct=v=>n(v)+"%",value=(r,unit)=>r.status==="ok"?n(r.value)+unit:r.status==="not-applicable"?(lang==="zh"?"不適用：無關稅":"N/A: no tariff"):(lang==="zh"?"無可採用解":"No usable solution");
  const stats=lang==="zh"?["訂單 USD "+n(o.usdSales)+"；台幣成本 "+m(o.localCosts)+"；融資 "+m(o.debt)+" / "+n(o.days)+" 天","基準匯率 "+n(o.fx)+"、年利率 "+pct(o.loan)+"；情境匯率 "+n(scenario.fx)+"、年利率 "+pct(scenario.loan),"額外關稅 "+pct(scenario.tariff)+"，賣方經濟分攤 "+pct(scenario.share)+"，獨立額外讓價 "+pct(scenario.discount),"程式已計算：基準貢獻 "+m(result.baseProfit)+"，情境貢獻 "+m(result.profit)+"，變動 "+m(result.profitDelta)+"，目標 "+m(o.target)+"，距目標差額（正為餘裕） "+m(limits.headroom),"四因素（NTD）：匯率 "+m(result.drivers.fx)+"；利息 "+m(result.drivers.interest)+"；賣方關稅 "+m(result.drivers.tariff)+"；額外讓價 "+m(result.drivers.discount),"其他條件不變、程式已驗算：總額外讓價上限 "+value(limits.discount,"%")+"（不是在現有讓價以外再加）；賣方最高關稅分攤 "+value(limits.share,"%")+"（占假設關稅金額）；最低 USD/TWD "+value(limits.minFx,"")]:["Order USD "+n(o.usdSales)+"; local cost "+m(o.localCosts)+"; loan "+m(o.debt)+" for "+n(o.days)+" days","Baseline FX "+n(o.fx)+", annual rate "+pct(o.loan)+"; scenario FX "+n(scenario.fx)+", annual rate "+pct(scenario.loan),"Additional tariff "+pct(scenario.tariff)+", seller economic share "+pct(scenario.share)+", separate price concession "+pct(scenario.discount),"Program-calculated: baseline contribution "+m(result.baseProfit)+", scenario contribution "+m(result.profit)+", change "+m(result.profitDelta)+", target "+m(o.target)+", signed headroom vs target "+m(limits.headroom),"Drivers (NTD): FX "+m(result.drivers.fx)+"; interest "+m(result.drivers.interest)+"; seller tariff "+m(result.drivers.tariff)+"; additional concession "+m(result.drivers.discount),"Verified one-variable limits: total separate concession cap "+value(limits.discount,"%")+" (not extra on top of current); max seller share of tariff amount "+value(limits.share,"%")+"; minimum USD/TWD "+value(limits.minFx,"")];
  return lang==="zh"?`請擔任國際貿易談判顧問。以下是內部試算（不是已確認的客戶條件），數字由程式計算：
${stats.join("\n")}
課稅價值暫以原額 USD 訂單計，未查證實際稅則、課稅基礎、進口責任及客戶承諾。勿將任何數字當成即時行情。
請先提供主要風險、三種可行的談判方案、各方案交換條件與風險、優先順序、必問客戶的三個問題：
A 維持價格，重新協商關稅分攤；
B 有條件讓價，交換訂購量或付款條件；
C 調整有效期、匯率條件或交付安排。
最後提供一封專業自然的英文議價信草稿，只提出待確認的條件式選項，不要承諾價格、折扣、數量、交期或付款。不要替我發送或聯絡客戶。
紅線：財務數字由程式計算；AI 不得捏造成本、行情、客戶承諾或稅率。反推一次只改一項，不得疊加上限；任何新方案須回試算模型重新計算才可說達標。買方可見的草稿不得透露內部成本、融資資料、最低貢獻、差額、讓價／關稅分攤上限或其他底線。主管最終批准。先確認資料權限，未授權的商業機密不要分享。`:`Act as an international trade negotiation adviser. These are internal scenario figures calculated by the program, not customer-confirmed terms:
${stats.join("\n")}
Assumed customs value equals the original USD order amount. Actual tariff classification, customs valuation, importer obligations and customer commitments are unverified. Do not treat figures as live quotes.
Give the principal risks, three feasible negotiation paths with trade-offs and risks, a recommended sequence, and three questions to confirm with the buyer:
A Maintain price and renegotiate tariff burden.
B Conditional concession in exchange for order quantity or payment terms.
C Revisit quote validity, FX terms or delivery arrangements.
Finish with a professional, natural English negotiation email draft using conditional proposals only. No binding promise of price, discount, quantity, delivery or payment. Do not send or contact anyone.
Rules: financial figures are program-calculated; never invent costs, market quotes, customer promises or tariff rates. Limits vary one condition at a time, never stack them. Recalculate any new proposal in the model before claiming it meets the target. In buyer-facing text never disclose internal costs, borrowing details, minimum contribution, gap, concession/tariff-sharing limits or other negotiation floors. Final approval belongs to the decision-maker. Confirm data permissions and do not share unauthorized business secrets.`;
}
