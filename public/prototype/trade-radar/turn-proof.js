// An editable Playbook lesson stays separate from these scripted buyer questions.
export function proofLens(id,s,r,t){
 const lines={
  de:()=>[
   t('距 270 cm','From 270 cm'),(r.length>270?'+':'')+Number((r.length-270).toFixed(2))+' cm',
   t('能否在相同洗程、烘法下，以整片窗簾複測？','Could we repeat the test on a finished panel using the same wash and drying cycle?'),
   t('請品管在同一張表記錄洗前、洗後長度與烘乾方式。布樣報告只供估算。','Ask QA to log both lengths and the drying method on one report. Swatch tests are indicative only.')],
  us:()=>[
   t('合寄的成本空間','Batch headroom'),'US$'+(r.direct-r.batch),
   t('當地分寄、人工和退件，哪幾項由倉庫負擔？','Which local delivery, labour and return costs will the warehouse cover?'),
   r.batch<r.direct?t('合寄比直寄少 US$'+(r.direct-r.batch)+'。若新增的末端成本吃掉這筆差額，優勢就消失。先核輪座孔距。','Batching saves US$'+(r.direct-r.batch)+' before local costs. That is the break-even allowance. Verify hole spacing first.'):t('合寄已較貴。先核對輪座孔距，再問能否隨下批貨補寄。','Batching already costs more. Match the plate and ask whether the next shipment can carry spares.')],
  sg:()=>[
   t('試裝狀態','Fit test'),s.event?t('卡住','Blocked'):t('待驗','Pending'),
   t('如果改用可拆內袋，能否先用實機試裝，再決定要不要改版？','Could we test a removable insert with the actual device before changing the pattern?'),
   t('可拆內袋是待詢價的第三案。要求樣品、費用及交期，不能當成已能量產。','An insert is a third proposal. Obtain a sample, cost and lead time before assuming feasibility.')],
  au:()=>[
   t('首批讓價','First-lot discount'),'US$'+(300*11*s.a*5/100),
   t('如果下季換色，剩餘瓶蓋由誰在何時買斷？','If the colour changes next season, who buys the remaining lids and when?'),
   t('首批讓價和餘蓋分列。要求寫明買斷數量、金額及結清日期。','Separate the discount from spare stock. Record buyout quantity, amount and settlement date.')],
  'tools-us':()=>[
   t('距示範底線','Vs demo floor'),(r.rate>=r.floor?'+':'')+(r.rate-r.floor).toFixed(2)+t(' 個百分點',' pp'),
   t('如果簽回日超過鎖價期，能否按當日成本重報？','May we requote at current cost if acceptance falls outside the lock period?'),
   t('先對照鎖價截止日與客戶簽回日。稅費怎麼分攤、由誰報關，要分開確認。','Match the lock expiry to the acceptance date. Confirm cost sharing separately from importer obligations.')]
 }
 const [label,value,question,check]=lines[id]()
 return `<details class="tp-proof"><summary><span>${t('帶回談判桌','Negotiation note')}</span> ${label} · ${value}</summary>
 <p>${question}</p><p>${check}</p></details>`
}