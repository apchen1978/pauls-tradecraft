// Each pair identifies evidence and the decision it changes. No inferred approvals.
const evidence={
 ae:[
 ['誰能簽那張採購單？','Who can sign the order?','看飯店的採購授權書。若 Layla 只負責選材，請她引薦簽單人，先不寄整套樣冊。','Check the hotel’s authority letter. If Layla selects finishes only, ask for the signatory before sending the full set.'],
 ['卷寬相同就能補貨嗎？','Can a matching width cover a shortage?','請工廠列出可保留的同染批卷號。若只能跨批補貨，先改排產，再確認整條走廊的色差。','Ask for reserved roll IDs by dye lot. If replenishment crosses lots, reschedule and compare shades before release.'],
 ['誰決定分批提貨？','Who controls the releases?','看採購簽回的提貨表。若第二批只有預估日，先談保留期限和逾期處置。','Check the signed release schedule. If the second date is tentative, negotiate an expiry and disposal terms.'],
 ['預留款真的能少墊錢嗎？','Does a reserve advance fund production?','對照入帳日和付廠日。若款項晚到，重算原先要墊的金額。預留款不增加銷售收入。','Match bank credit to the mill due date. If it arrives later, recalculate the draw. The reserve is not extra revenue.'],
 ['延收一個月會多付利息嗎？','Does a delay add interest?','查借款餘額與驗收條款。若沒有短借，延收不增加本案利息，未結匯的尾款仍受匯率影響。','Check loan balances and inspection terms. No borrowing means no extra loan interest, but the open USD balance remains exposed.'],
 ['哪一卷會讓你暫停出貨？','What would stop shipment?','若現場簽認色樣和留樣不符，隔離該批。等補料與重驗日期都落實，再送審。','Quarantine the lot if the site swatch differs from the retained sample. Resubmit after arranging replacement and reinspection.']],
 jp:[
 ['300 件是詢問，還是承購量？','Is 300 a question or a commitment?','看採購簽回的逐色數量。若只有選品意向，仍按原試算上限評估，不把詢問算成訂單。','Look for a signed colour breakdown. Until purchasing confirms it, retain the screening cap and treat 300 as an enquiry.'],
 ['工廠願意把三色合計嗎？','Does the minimum apply across colours?','請工廠寫明每色最低量。若每色 150 件，三色各 100 件就要做 450 件。可改談庫存色或先賣兩色。','Get the minimum per colour in writing. At 150 each, three lots of 100 require 450 units. Try stock colours or launch two.'],
 ['第三色一定要現在做嗎？','Does mint need to ship now?','若買方書面同意先展示第三色，改談兩色首批。預購可取消時，不先替買方備貨。','With written display-only approval, negotiate two launch colours. Do not stock mint against cancellable preorders.'],
 ['訂金可以抵掉哪筆支出？','When can the deposit reduce the draw?','核對銀行入帳和工廠付款日期。若兩色訂金晚於付廠日，先用零預付重算缺口。','Compare bank receipt and supplier payment dates. If the deposit arrives later, retest the gap with no advance.'],
 ['薄荷色預購能抵美元支出嗎？','Can preorders cover mint stock?','查看不可取消的承購單和收款日。若預購仍可退，先把備貨列為美元支出，不增加收入。','Check for a firm order and payment date. If customers can cancel, count the mint outlay without adding sales.'],
 ['誰承擔少賣的那一色？','Who carries unsold colours?','若雙方沒簽餘量歸屬，先暫緩第三色。即使高於目標，也要另核補貨頻率與交期。','Hold mint until surplus ownership is signed. Even above target, verify reorder frequency and lead time.']],
 sg:[
 ['會印標，就能改版型嗎？','Can the printer change the pattern?','看過往打樣單上的委託方。若窗口只能安排印刷，轉找能選廠、核版的專案負責人。','Check who commissioned a previous prototype. If the contact handles printing only, ask for the project lead who selects factories.'],
 ['100 只能做哪一種？','Which route works for 100 bags?','拆看現貨印標與海外新製的報價。若新製要 500 只，先試可拆內袋，另核內袋起訂量。','Separate stock printing from custom manufacturing. If a new bag needs 500, trial an insert and verify its own minimum.'],
 ['客戶會接受可拆內袋嗎？','Will a removable insert work?','看帶保護套的實機試裝和客戶簽樣。若拉鍊卡住，先改袋口，不排印刷。','Check device fit with the sleeve and signed sample. If the zip catches, revise the opening before printing.'],
 ['樣費是真的額外收入嗎？','Is the sample fee extra income?','核對形式發票的抵扣欄。若樣費會抵首單，只提前入帳一次，尾款要扣回。','Check the pro forma credit line. If the sample fee offsets the first invoice, collect it once and reduce the balance.'],
 ['客戶再改尺寸，誰付第二次樣費？','Who pays for the revision?','若變更單沒有另列費用，試算我方再付一輪樣費後的餘款，再決定能讓多少。','If the change order has no separate charge, model another prototype against the USD balance before offering a discount.'],
 ['可以開始印標了嗎？','Is the artwork ready to print?','客戶若未簽尺寸凍結和量產版樣，先停印。確認修改責任後再核交期。','Hold printing until dimensions and the production sample are signed. Recheck lead time once revision liability is clear.']],
 uk:[
 ['Eleanor 能同時簽包和傘嗎？','Can Eleanor sign off both items?','先看品牌方的簽樣權限表。若圖稿另由設計部核准，就分開約兩個確認日。','Check the brand’s approval matrix. If design owns the artwork, book two separate sign-offs.'],
 ['哪一廠先開工才有用？','Which factory should start first?','看兩廠書面排程。若傘廠不能先做無印材料，取消重疊天數，重算第 50 天能否出貨。','Compare both production schedules. If blank umbrellas cannot start early, remove the overlap and check day 50 again.'],
 ['能先簽材料、晚點簽圖稿嗎？','Can materials precede artwork?','若設計方接受分開簽樣，先鎖無印工序。若沒人承擔改稿費，就不要承諾出貨日。','If design agrees, release blank materials separately. Keep dispatch open until someone accepts rework costs.'],
 ['材料訂金什麼時候才能動用？','When is the materials deposit usable?','對照訂金水單與兩廠請款日。若訂金晚於第一筆付廠款，先按零預付測算。','Match the bank credit to both factory invoices. If the first bill falls due earlier, retest without an advance.'],
 ['空運差額真的要我方付嗎？','Who actually pays the air uplift?','看訂艙報價和客戶簽回的費用分攤。若客戶只口頭答應，先按我方全付測算再談折扣。','Check the freight quote and signed cost split. If the buyer only agreed verbally, test the full uplift before conceding.'],
 ['趕得上出貨，就趕得上活動嗎？','Will dispatch meet the event date?','同時取得工廠備妥日和貨代到倉時程。若活動前無法到倉，重談交付方式或日期。','Compare factory readiness with the forwarder’s warehouse ETA. If it misses the event, revise delivery terms or timing.']],
 de:[
 ['買布的團隊也採購成品嗎？','Does the fabric buyer source finished panels?','看成品系列的採購規格書。若對方只收布卷，改找成品選品人，先不送整片樣。','Request a finished-panel buying specification. If the contact buys rolls only, find the category buyer before sampling.'],
 ['布樣數字能決定裁長嗎？','Can a swatch set cutting length?','請工廠用同批布試洗整片。若整片縮率偏離布樣，重算裁長再排大貨。','Request a full panel from the same lot. If shrinkage differs from the swatch, recalculate length before cutting.'],
 ['平均合格就能簽樣嗎？','Is the average length enough?','看最短與最長兩筆實測。若任一端超出 268–272 公分，先確認洗程、重測和返工責任。','Check both extremes. If either falls outside 268–272 cm, agree the wash cycle, retest and rework responsibility.'],
 ['洗測過關就收到訂金嗎？','Does a passed test release cash?','對照報告簽收日和預付款條款。若驗收後才付款，先預留試洗與改樣費。','Compare the signed report date with the payment trigger. If funds follow inspection, budget for testing and revisions first.'],
 ['品質扣款後還要再打折嗎？','Does the discount follow the credit?','查折讓單的計算基數。若已扣瑕疵品金額，就只在剩餘未收款上試讓，避免重扣。','Check the credit note. If defective units are already credited, test a discount only on the remaining receivable.'],
 ['換了烘法，原報告還能用嗎？','Does the report cover the drying method?','若洗標和測試條件不同，重測整片。收到同洗程報告與簽樣後才送覆核。','If the care label and test differ, retest the panel. Submit only with matching test conditions and sample approval.']],
 us:[
 ['誰有權決定備件預算？','Who owns the service budget?','先查保固條款的責任主體。若通路只代收維修，另找承擔費用的品牌售後主管。','Check the warranty provider. If the retailer only collects returns, find the brand team that funds service.'],
 ['備一批輪子就能修嗎？','Will stocked kits actually fit?','用輪座圖和孔距實測對版號。若不合，先停寄並重配，便宜的備件也沒有用。','Match the mount drawing and measured spacing to the revision. Stop dispatch if the kit does not fit.'],
 ['一件保固到底包哪些費用？','What does a warranty claim cover?','看維修商工單。若人工和退件另計，先拆開約定工資、急件上限與責任人。','Read a repair work order. If labour and returns are extra, agree rates, rush limits and ownership separately.'],
 ['服務預收款能動用嗎？','Can the service advance fund the lot?','查專款用途和抵扣條款。若只能用於維修，不能把它當可付廠的現金。','Check restrictions and invoice credits. If funds are reserved for repairs, exclude them from factory funding.'],
 ['臨時直寄會吃掉多少尾款？','How much cash goes to emergency postage?','查海外倉庫存和急件帳單。若欠件需要直寄，先扣同日美元郵資，再看能換回多少台幣。','Verify hub stock and courier bills. If kits must ship directly, net the USD postage before converting proceeds.'],
 ['換輪承諾可以落地嗎？','Can the service promise be fulfilled?','若當地維修商不接此輪座，暫停承諾。先取得試裝紀錄與可承修據點。','If the local shop rejects the mount, hold the promise. Obtain fit records and a confirmed service location.']],
 au:[
 ['年度預估能當訂單嗎？','Is the annual forecast binding?','請看已簽分批提貨單。若只有 300 支確定，先用 300 支算成本，不把全年預估當收入。','Check signed releases. If only 300 are firm, cost the first 300 and leave forecast sales out.'],
 ['起訂量卡在瓶子還是蓋子？','Is the minimum on bottles or lids?','把瓶身和專色蓋報價拆開。若只有蓋子要做千個，先比較通用蓋加品牌套環。','Separate body and lid quotations. If only the lid needs a thousand, compare standard lids with branded sleeves.'],
 ['願意代存就代表願意買嗎？','Does storage transfer ownership?','看換色或取消時的付款條款。若沒寫誰付、何時付，先不拿代存交換降價。','Check the cancellation and colour-change clauses. Do not trade a discount for storage without a payer and due date.'],
 ['舊蓋訂單可以取消嗎？','Can the legacy order be cancelled?','查工廠接單與取消確認。若 700 個蓋已投產且須付款，另列這筆現金需求。','Check the factory acceptance and cancellation record. Include the extra cash if 700 lids are already payable.'],
 ['年度返利什麼時候才應付？','When is the rebate earned?','對照提貨明細和返利門檻。若只有年度預估，先試算提前折讓會少收多少。','Compare actual releases with the rebate schedule. If all you have is a forecast, test the cost of paying early.'],
 ['通用蓋改套環就能交貨嗎？','Can the sleeve design ship?','先看洗測與品牌核色紀錄。若套環鬆脫或顏色未簽，保留改樣時間再核交期。','Review wash tests and colour approval. If the sleeve slips or the colour is unsigned, allow for another sample.']],
 'tools-us':[
 ['誰能改交貨條件？','Who can change delivery terms?','看詢價單上的採購與進口責任人。若 Dave 只能比價，請他引薦合約簽署人。','Check the RFQ for procurement and import responsibility. If Dave only compares quotes, ask for the signatory.'],
 ['美元鎖價鎖到哪一天？','When does the USD lock expire?','核對工廠報價幣別、有效期與付款日。若鎖價先到期，改用未鎖價情境重算。','Match quote currency and expiry to payment. If the lock lapses first, recalculate without it.'],
 ['兩張報價送到同一地點嗎？','Are both quotes priced to the same place?','把貨代明細與買方落地費用攤開。若交付地點不同，先對齊口徑再比 FOB 和 DDP。','Align freight and local charges. Compare FOB and DDP only after matching destinations.'],
 ['加價能補眼前缺口嗎？','Can a higher price fund production?','比對付廠與收款日。若貨款全在出貨後才收，加價只改善收益，先談預付或短借。','Compare payment dates. If all proceeds arrive after dispatch, a price rise will not fund production. Seek a deposit or credit.'],
 ['報價多保留七天，誰扛匯差？','Who bears another week of FX risk?','查結匯安排與報價到期日。若尚未鎖匯，換一個收款匯率試算，不把效期當融資天數。','Check settlement cover and quote expiry. Without cover, stress the collection rate. Quote validity is not a loan term.'],
 ['可以直接答應再讓價嗎？','Can you authorise another discount?','核對最新匯率、授權價和目標貢獻。只要一項失守，先重報或送主管核准。','Check current FX, pricing authority and contribution target. If any limit fails, requote or escalate.']]
}
export function note(id,stage,zh){
  const row=evidence[id]?.[stage-1]
  if(!row)return null
  return {question:row[zh?0:1],answer:row[zh?2:3]}
}