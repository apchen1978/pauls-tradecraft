export const acts = [
  {
    nav:['空運','Freight'], scene:['桃園 · 貨運站','Taoyuan · Cargo terminal'],
    alt:['夕陽下的帆布提袋與剛起飛的貨機','A canvas tote by the runway as a cargo plane takes off at sunset'],
    title:['多付的空運費，誰來扛？','Who pays for airfreight?'],
    setup:['新加坡客戶的活動趕上了。買方晚 5 天簽樣，工廠又晚 4 天完工。現在，客戶要你照原價再接 5,000 個。','Singapore got its bags in time. The buyer signed five days late, the mill lost four more. Now they want 5,000 at the same price.'],
    ask:['客戶今天等你回覆。你會怎麼開口？','What do you tell the buyer today?'],
    picks:[
      ['這次我吸收，下次也維持原條件','We’ll cover it and keep the same terms.'],
      ['依延誤天數，請買方和工廠按 5 比 4 分攤','Split the bill 5 to 4 by days of delay.'],
      ['先對船期和簽樣紀錄，再談分攤','Check the sailing cut-off and approvals first.']
    ],
    result:[
      ['首單少留 US$1,900。若照舊承諾，下一次誰負擔加急費仍然說不清楚。','The pilot loses US$1,900 in contribution. Nobody has agreed who pays for the next rush.'],
      ['天數算得出來，但真正錯過截關的時間點仍待查。先調出電郵與訂艙紀錄。','Counting days is easy. Check the emails and booking record to find which delay actually cost the sailing.'],
      ['把簽樣日、完工日和截關日放在一起。書面談妥分攤前，先照全額墊付看現金。','Line up approval, completion and cut-off dates. Budget for the full outlay until the split is agreed in writing.']
    ],
    ai:['買方晚簽那天，原訂船班還趕得上嗎？請貨代拿出最後收貨時間。','Could the shipment still have sailed when the buyer signed? Ask the forwarder for the cargo cut-off.'],
    paul:['我會先查清楚是哪一方的延誤造成趕不上原訂船期，再憑往來Email跟工廠及客戶協調分攤。','I would first find out whose delay made us miss the sailing, then use the email trail to negotiate a split with the factory and the customer.'],
    term:['正式採購單和訂金到位才排產。簽樣後起算交期，買方延誤產生的空運差額事先寫清楚。','Schedule production after a firm PO and deposit. Start the clock at sample approval. Agree in writing who pays for airfreight caused by late approval.'],
    source:[0,2], basis:['報價要看運輸成本；合約可先寫明什麼事件觸發哪項費用。這筆責任仍須看原約和時間紀錄。','Allow for freight in the quote and agree in advance which event triggers a charge. The specific contract and timeline govern this case.']
  },
  {
    nav:['成本','Cost'],scene:['台灣 · 織布廠','Taiwan · Textile mill'],
    alt:['生產主管在織布廠比對棉帆布的織法','A production manager examines canvas swatches in a textile mill'],
    title:['每個多 US$1.10，以後都照算嗎？','Will the US$1.10 increase stick?'],
    setup:['5,000 個的訂單和訂金都到了，單價已答應 US$19。原廠要漲價，另一家願意把帆布從 12 盎司換成 10 盎司來省錢。','The 5,000 bags and deposit are confirmed at US$19 each. The mill wants more. A rival offers to keep costs flat by switching from 12 oz canvas to 10 oz.'],
    ask:['採購明早要更新成本表。你怎麼批？','Purchasing updates the cost sheet tomorrow. What goes in?'],
    picks:[
      ['照原廠提案，整筆漲幅列入長期成本','Make the whole increase permanent.'],
      ['守住規格，逐項核價並設定期限','Keep the specification. Review each cost and its expiry.'],
      ['本單先採用較薄的帆布','Use the lighter fabric on this order.']
    ],
    result:[
      ['原料回跌或能源附加費到期時，成本表可能仍然偏高。記下重議日。','The sheet may overstate cost when yarn prices fall or the surcharge ends. Set review dates.'],
      ['人工查證後更新。棉紗漲跌雙向連動，能源附加費六個月後重談。','Update verified wages. Index yarn in both directions and review the energy surcharge after six months.'],
      ['薄料偏離簽樣規格。先停下來，另案打樣並取得買方書面核准。','The lighter fabric departs from the approved sample. Hold the change for a separate sample and written acceptance.']
    ],
    ai:['訂量增加，新設備也上了線。工廠提供的效率折讓反映了多少節省？','Volume is up and new equipment is running. How much of that saving is reflected in the allowance?'],
    paul:['這筆已承諾的價格我會先守住，同時請B廠打樣作為備援，C廠降低規格我不接受。','I would honour the committed price, ask Factory B for a backup sample and reject Factory C’s lower specification.'],
    term:['索取進料及調薪依據，確認產量折讓；成本持續上升才憑資料談下一單。','Request purchase and wage records. Check the volume discount and document lasting changes before repricing the next order.'],
    basis:['成本差異可拆成估算與實際執行因素。六個月是本案協商期限，須另查報價有效期。','Separate changes in planning assumptions from operating performance. Six months is the negotiated review period in this exercise.'],
    source:[4,5]
  },
  {
    nav:['通路','Channel'],scene:['新加坡 · 禮贈品展','Singapore · Gifts fair'],
    alt:['新加坡禮贈品展，採購與代理商查看帆布提袋','A buyer and a distributor inspect the bag at a Singapore gifts fair'],
    title:['預估兩萬個，值得先付錢嗎？','What is a forecast of 20,000 worth?'],
    setup:['通路商預估一年採購 20,000 個，還想拿新加坡與馬來西亞兩年獨家。你在馬來西亞已有兩家客戶打樣。','A distributor forecasts 20,000 bags a year and wants two years of exclusivity in Singapore and Malaysia. Two Malaysian buyers are already sampling.'],
    ask:['明天談年度合作，你拿什麼交換？','What will you put on the table tomorrow?'],
    picks:[
      ['每個永久降 US$1','Cut US$1 off every bag permanently.'],
      ['先付 US$10,000 行銷補助','Pay US$10,000 in marketing support upfront.'],
      ['先拿書面訂單，達量再分段回饋','Require firm orders and pay rebates by band.']
    ],
    result:[
      ['每筆都讓價，採購量卻還是預估。要恢復原價時，你準備怎麼談？','Every unit costs you a dollar while volume remains uncertain. How would you restore the old price?'],
      ['款先付，銷量還要等。先談核銷上限、活動證明及後續銷售報告。','You pay before seeing sales. Negotiate spending caps, proof of activity and sell-through reports.'],
      ['維持單價，回饋隨已付採購量走。合約要寫明起算日、退貨扣回和是否追溯。','Keep the unit price and tie rebates to paid volume. Document the start date, returns and whether rates apply retroactively.']
    ],
    ai:['若第 20,000 個讓全年回饋率跳到 5%，多賣一個，反而會少留多少？','If the 20,000th bag triggers a 5% rebate on the entire year, what does that one bag cost?'],
    paul:['我可以給六個月的市場培育期，但要有具體的行銷計畫、投入預算及首批正式訂單。','I can allow six months to develop the market, provided there is a concrete marketing plan, a budget and a firm initial order.'],
    term:['獨家限企業禮贈品通路，排除已打樣的兩家，按季檢查年度承諾。放棄既有品牌的代價也要算。','Limit exclusivity to corporate gifts, carve out both existing prospects and check annual commitments quarterly. Include the cost of giving up other brands.'],
    basis:['用可驗證的採購量交換資源。回饋與獨家權須分開估價；表內金額未含失去其他客戶的代價。','Tie concessions to verifiable purchases. Price exclusivity separately. The illustration excludes lost opportunities.'],
    source:[2,7]
  },
  {
    nav:['收款','Payment'],scene:['新加坡 · 售後查驗','Singapore · Service review'],
    alt:['放大鏡下的綠色提帶和鬆脫車線','A magnifier reveals loose stitches on the green handle'],
    title:['新訂金到了，舊帳清了嗎？','Does a new deposit settle the old bill?'],
    setup:['另一筆訂單查驗後，雙方同意折讓 US$580，舊帳仍欠 US$8,420。客戶說能立刻匯 US$47,500，想用來啟動下一批 5,000 個。','On a separate order, both sides agreed to a US$580 credit. US$8,420 is still due. The buyer offers US$47,500 today to start 5,000 more bags.'],
    ask:['工廠今天要排產。你怎麼回？','The factory wants to book capacity today. Your call?'],
    picks:[
      ['收新訂金就開工，舊帳再等 60 天','Start on receipt and give the old debt 60 more days.'],
      ['先書面抵舊帳，補足新訂金才排產','Agree the offset in writing and wait for the top-up.'],
      ['抵完舊帳，餘額先拿來排產','Offset the debt and start with the balance.']
    ],
    result:[
      ['全額作新訂金時，舊帳仍在。先問下游客戶的付款紀錄和還款計畫。','The old balance remains due. Ask for downstream payment records and a repayment plan.'],
      ['抵扣需雙方書面同意。先核對兩筆入帳，再由負責人決定是否放行。','Get written consent and verify both receipts. The owner decides whether to release production.'],
      ['抵扣後只剩 US$39,080，相當於新單的 41.14%。未補足約定訂金，先暫緩。','Only US$39,080 remains, or 41.14% of the new order. Hold production until the agreed deposit is complete.']
    ],
    ai:['新訂金夠付工廠嗎？如果買方中途取消，印上商標的袋子還能轉賣嗎？','Will the deposit pay the factory? If the buyer cancels, can you resell bags carrying its logo?'],
    paul:['既然客戶有能力馬上匯US$47,500，為什麼不能先把US$8,420的舊帳結清？','If the buyer can send US$47,500 today, why can’t they first settle the US$8,420 already owed?'],
    term:['舊帳先清，新單補足 50% 訂金才排產。尾款出貨前付清；要帳期，先確認銀行付款保障。','Clear the old balance and collect the full 50% deposit before production. Collect the balance before shipment or verify bank payment protection for credit.'],
    basis:['品質查證與無爭議款催收可同時進行。銀行是否允許展期及其費用仍須確認。','Investigate quality while collecting the undisputed amount. Check any extension and its cost with the bank.'],
    source:[3,6]
  },
  {
    nav:['檢討','Review'],scene:['高雄 · 季度會議','Kaohsiung · Quarterly review'],
    alt:['港邊會議室，主管與同事對照年度數字','A director and a colleague review annual figures overlooking the port'],
    title:['下一張單，你會改哪條規則？','Which rule changes on the next order?'],
    setup:['獨立年度演練。全年營收 US$1,000,000，原估貢獻率 25%，實際 20%。原經營目標 18%，接單底線 15%。','Separate annual exercise. On US$1,000,000 in sales, contribution came in at 20% against a 25% estimate. The operating target was 18% and the floor 15%.'],
    ask:['AI 草案建議全面漲價 5%。你批准嗎？','The AI draft suggests a 5% price rise across the board. Do you approve?'],
    picks:[
      ['全面漲價 5%，先補回差額','Raise every price by 5% to recover the gap.'],
      ['永久把接單底線提高到 20%','Permanently lift the order floor to 20%.'],
      ['先拆原因，逐項決定，下一季再看','Trace each cause and review the decisions next quarter.']
    ],
    result:[
      ['漲價會改變成交條件。先問哪些支出還會再發生，避免把同一筆成本又加一次。','Higher prices can change demand. Check which costs will recur and which are already in the quote.'],
      ['去年的平均值可能掩蓋產品差異。先確認新門檻會擋掉哪些值得接的訂單。','An annual average can hide product differences. Which worthwhile orders would the new floor reject?'],
      ['先核對 25% 的估算。實際 20% 仍高於 18% 目標，逐筆確認原因再決定。','Test the original 25% assumption. Actual performance still beat the 18% target. Verify the causes before acting.']
    ],
    ai:['如果人工調漲已更新在成本表，再提高底線，會不會把同一筆風險算兩次？','If higher wages are already in the cost sheet, would raising the floor count the same risk twice?'],
    paul:['每季檢討一次，再決定哪些要變成長期規則。','Review each quarter before deciding which changes should become long-term rules.'],
    term:['原因已查證、會持續發生、流程仍無法改善、且已排除重複計算，才考慮調整長期標準。','Before changing a lasting rule, verify the cause, recurrence, limits of process fixes and possible double counting.'],
    basis:['用相同營收比較兩個期間口徑一致的貢獻率。金額減幅以原估貢獻為分母。','Compare planned and actual contribution on the same sales base and cost definition. The relative decrease uses planned contribution as its denominator.'],
    source:[4,5]
  }
]
export const closing = ['我一直堅持，交情再好，重要的承諾都要白紙黑字寫清楚。客戶口頭說會下單、原廠說會給補助，都要有書面確認才能算數。寧可少做一筆生意，也不要為了營業額拿公司的現金流去冒險。','I’ve always insisted on putting important commitments in writing, however close the relationship. A customer’s promise to order or a supplier’s offer of support only counts once it’s confirmed in writing. I’d rather walk away from a deal than put the company’s cash flow at risk for the sake of sales.']
