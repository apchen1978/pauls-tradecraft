import {model} from './model.js?v=auto'
export const usd=n=>'US$'+(n/100).toLocaleString('en-US',{minimumFractionDigits:n%100?2:0,maximumFractionDigits:2})
export function feedback(i,a,t,wholesale=false){
 const m=model(a,wholesale),x=a[i],c=x.choice
 const result=(label,value,text,ai,rows=[])=>({label,value,text,ai,rows})
 if(wholesale&&i===0)return result(t('退貨授權','Return authorization'),
 c==='replace'?t('同意整批退回','Full return accepted'):c==='parallel'?t('待核對批號','Trace lots first'):t('等待回覆','Awaiting reply'),
 c==='replace'?t('你已接受 500 個退回，實際故障數仍未核實。','You accepted all 500 back before verifying failures.'):c==='parallel'?t('向各店收集原發票、工單、批號和損壞照片，查重後才談退貨範圍。','Match dealer invoices, work orders, lots and photos before defining the return.'):t('先請倉庫隔離可疑批次，以免繼續配貨。','Ask the depot to isolate suspect stock before further distribution.'),
 t('七張照片能否對到七個不同序號？誰能核發退貨授權編號？','Do seven photos represent seven distinct serial numbers? Who can issue a return authorization?'))
 if(wholesale&&i===1)return result(t('本次運費','Dispatch cost'),m.alternative===null?t('尚未授權','Pending'):usd(m.alternative),
 (c==='rush'?t('直送由我方安排。','You arrange direct delivery.'):t('總倉簽收後，請逐店回報實際到貨和領用。','Ask for dealer receipts and usage after depot delivery.'))+' '+(x.hold?t('可疑批次暫停出貨。','Suspect stock held.'):t('隔離待確認。','Hold not confirmed.')),
 t('若批發商只代收，超過 65 美元的分送費就讓直送更省。備品放半年沒用掉，歸誰？','Above $65 in onward freight, direct delivery costs less. Who owns unused stock after six months?'),
 [[t('經總倉','Via depot'),usd(m.upgrade)],[t('直送','Direct'),usd(10000)]])
 if(i===0)return result(t('你在電話中承擔了什麼','Your commitment'),
 c==='replace'?t('我方承擔換新費','Replacement at our cost'):c==='parallel'?t('先救行程，費用待議','Protect the trip first'):t('等待判定','Waiting for inspection'),
 c==='replace'?t('你已經答應負擔費用，原廠卻還沒確認損因。','You have accepted the cost before the factory has seen the damage.'):c==='parallel'?t('請門市查可取件時間，同時索取輪座、箱殼內外照片及批號。','Ask the store for pickup times and photos of the mount and both sides of the shell, plus the lot number.'):t('根因未明，但旅客週一就要出發。先問門市能否保留替代箱。','The flight will not wait. Ask the store to hold an alternative.'),
 t('如果照片顯示輪座連著箱殼裂開，寄輪子還有用嗎？曾交運的箱子，有沒有行李條及損壞紀錄？','Would a wheel kit help if the shell tore at the mount? If checked, is there a baggage tag and a damage report?'))
 if(i===1)return result(t('本次旅客處理費','Traveller remedy'),m.alternative===null?t('先取得書面總價','Get terms in writing'):usd(m.alternative),
 (c==='rush'?t('用掉最後一組，保留舊件供檢驗。','The last kit is used. Keep the failed part.'):m.alternative===null?t('未授權升級，先保留急修時段，別等到門市關門。','No upgrade authorized yet. Hold the repair slot before closing.'):t('留存原箱送原廠分析，回運費另談。','Retain the case for inspection and price the return separately.'))+' '+(x.hold?t('已選暫緩裝櫃，復運待核。','Loading on hold pending review.'):t('尚未選擇批次隔離。','Lot isolation still open.')),
 t('七件通報足以追查，但能證明是同批、同一根因嗎？請工廠品保查批號，提出改善與備輪空運安排。','Do seven reports share a lot or cause? Ask factory QA for a lot trace, corrective action and an airfreight plan.'),
 [[t('升級總價','Upgrade total'),usd(m.upgrade)],[t('急修','Rush repair'),usd(10000)]])
 if(i===2){
 const upgraded=wholesale||a[1].choice!=='rush'&&m.alternative!==null
 return result(t('本次擬先墊付','Proposed advance'),usd(m.advance),
 c==='deduct'?t('若接受扣款，本期少收 US$600，包含未核及重複項。','This would reduce receipts by US$600 including disputed charges.'):c==='freeze'?t('沒有付款。請通知買家核對期限，避免無限期等待。','No payment. Agree a review deadline with the buyer.'):m.advance?t('六筆工資通過假設審查。保留追償權，原廠尚未開立貸項。','Six charges pass the assumed review. No factory credit has been issued.'):t('須先確認當地工資合理，書面保留責任及禁止單方扣款。','Verify local rates and document no admission of liability or unilateral deductions.'),
 t('如果已經墊付，買家又從下期扣款，如何對回同一張工單？原廠確認製造瑕疵後，貸項在哪一張發票抵用？','How will you catch a second deduction for the same repair? Once the factory confirms a defect, which invoice will it credit?'),
 [[t('剔除重複或未修項','Duplicate or unperformed'),usd(upgraded?12000:6000)],[t('補件或核對首件','Missing proof or first case'),usd(upgraded?12000:18000)],[t('六筆待核或墊付','Six jobs for review'),usd(36000)],[t('此選擇允許買方扣款','Deduction allowed by choice'),usd(c==='deduct'?60000:0)]])
 }
 if(i===3)return result(c==='trade'&&m.trade===0?t('工廠免費供備輪、買方承擔當地服務時，我方備輪與工資合計','Kits and labour with factory FOC and buyer-paid local service'):t('本案列計成本與讓價','Modelled costs and concessions'),usd(c==='trade'?m.trade:c==='cut'?m.cut:m.labour),
 c==='trade'?t(`120 組備輪我方負擔 ${usd(m.kits)}，工資 ${usd(m.wages)}。不含退運、換箱等其他費用。責任上限與回報仍待簽認。`,`Your share for 120 kits: ${usd(m.kits)}. Labour: ${usd(m.wages)}. Return freight and replacements excluded. Caps and reporting still need signatures.`):t('每批降價成本固定，工資跟件數變。只比較本批列出的費用，不含退運、換箱或後續折讓。','The price concession is fixed per lot. Labour varies with repairs. Returns, replacements and allowances are outside this comparison.'),
 t('維修從 40 件降到 30 件，哪個方案反而更貴？買方願不願意交回批號、故障部位與工單紀錄？','What changes when repairs fall from 40 to 30? Will the buyer report lots, failed parts and job IDs?'),
 [[t('守價，自付工資','Hold price and pay labour'),usd(m.labour)],[t('降價加備品','Discount plus kits'),usd(m.cut)],[t('下幕採用單價','Unit price carried forward'),usd(m.unit)]])
 const missing=[!x.history&&t('歷史瑕疵率','defect history'),!x.exclusive&&t('書面禁止逐件追扣','written ban on further per-item charges'),!x.report&&t('定期回報原因及批號','regular cause and lot reports'),!x.consent&&t('禁止單方扣款','no unilateral deductions')].filter(Boolean)
 return result(c==='exit'?t('放棄的訂單營收','Sales declined'):c==='cap'?t('逐件賠償上限合計','Combined claim ceiling'):c==='retail'?t('買方原案扣款','Buyer deduction'):t('假設固定折讓','Illustrative allowance'),
 usd(c==='exit'?m.invoice:c==='retail'?m.exposure:c==='cap'?m.cap:m.allowance),
 c==='exit'?t('這是放棄的營收，不能視為損失同額利潤。','Revenue declined is not profit lost.'):c==='retail'&&wholesale?t('買斷後仍可把滯銷品轉回給你。庫存輪換要另談額度、期限與品況，不得單方扣款。','Slow stock can come back to you. Negotiate a separate stock rotation limit, window and condition. No unilateral offsets.'):c==='retail'?t('無論原因都可扣，買家把零售政策的成本轉給了你。超出 Paul 的底線。','All causes qualify. You absorb the retailer’s policy costs, outside Paul’s limits.'):c==='cap'?t('僅限雙方核實的製造瑕疵，逐件核准，不得自行扣款。上限不代表應付金額。','Only jointly verified manufacturing defects qualify. Each charge needs agreement. A cap is not an amount due.'):m.ready?t('可送人工協商。固定折讓取代涵蓋範圍內的逐件請款，比例及基數須雙方簽認。','Ready for human review. The allowance replaces covered claims. Both parties must sign off on the rate and base.'):t('先不簽。尚缺：','Hold. Still missing: ')+missing.join(t('、',', ')),
 wholesale?t('同一筆退貨是否已在門市與總倉各報一次？庫存輪換有沒有獨立的書面額度？','Did the dealer and depot submit the same claim? Is there a separate written cap on stock rotation?'):t('退貨量增加，製造瑕疵件數沒變，哪個方案仍會讓你付更多？若扣了固定折讓又寄來工單，誰核對？','If returns rise but verified defects do not, which proposal costs more? Who checks a claim filed after the allowance?'),
 [[t('發票總額','Invoice'),usd(m.invoice)],[wholesale?t('含滯銷品扣款','Including slow stock'):t('零售價扣款','Retail deductions'),usd(m.exposure)],[t('逐件賠償上限','Verified cap'),usd(m.cap)],[t('替代折讓試算','Alternative allowance'),usd(m.allowance)]])
}
