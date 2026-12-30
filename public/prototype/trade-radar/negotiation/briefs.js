// Each rehearsal links the buyer’s reply to a specific check and a decision to hold.
export function brief(id,t){
  switch(id){
    case 'ae':return {
      buyer:'Layla Haddad',face:'haddad',firm:'Dune Meridian',city:'Dubai',
      hook:t('她願意付運費。六本樣冊都寄嗎？','She’ll cover freight. Send all six books?'),
      facts:[[t('索樣','Request'),t('6 本','6 books')],[t('每本','Per book'),'US$18'],[t('額度','Allowance'),'US$50']],
      mail:'Our designers would love to see the <mark>full collection</mark>. Can you send all six books on <mark>our courier account</mark>?',
      zh:'設計師想看完整系列。六本樣冊能用我們的快遞帳號寄嗎？',
      notes:[t('用對方帳號寄六本樣冊。','Six books on their courier account.'),t('誰簽採購單，誰付樣冊費。','Who signs the order or pays for the books.'),t('樣冊送進展廳，未必進得了採購名單。','A showroom display may never reach purchasing.')],
      title:t('運費有人付，樣冊呢？','Who pays for the books?'),
      intro:t('假設運費到付，每本由我方吸收 US$18。改變對方角色和寄送本數，分開判斷採購權與預算。','Assume freight collect and US$18 per book at our expense. Change the role and quantity to check authority and budget separately.'),
      modes:[t('角色待核','Unverified'),t('設計選材','Specifier'),t('採購簽核','Purchaser')],
      slider:t('寄送本數','Books to ship'),unit:'',stops:[0,2,6],
      lines:[
        [t('採購權','Authority'),/sign|order|buyer|授權|採購|下單/i,'Who signs the purchase order once the designer picks a pattern?','Our project buyer signs it. I can arrange an introduction.','專案採購簽單。我可以介紹你們認識。',t('索樣人只負責選材','A specifier requests samples'),t('查下單公司與簽核人。','Identify the ordering entity and signatory.'),t('尚未引薦採購時，先給電子花冊。','Offer digital samples until the buyer is introduced.')],
        [t('樣冊費','Book cost'),/cost|pay|charge|fee|費|付費/i,'Could you cover the books as well as freight?','I only have clearance for shipping.','我的權限只到運費。',t('對方提供快遞帳號','A courier account is offered'),t('分列樣冊成本與運費。','Separate sample costs from freight.'),t('超出額度須主管核准。','Escalate any excess over budget.')],
        [t('縮小範圍','Shortlist'),/two|swatch|shortlist|兩本|小樣|裁片/i,'Could we shortlist two books from a digital preview first?','Send me the warm neutrals. We can narrow it down on Friday.','先給我暖中性色系，週五可以縮小範圍。',t('一次索取整套樣冊','The full collection is requested'),t('先查專案需要的色系與選材日。','Check colours and the selection date.'),t('未選色前先不寄全套。','Hold the full set until colours are shortlisted.')]
      ] }
    case 'de':return {
      buyer:'Jens Albrecht',face:'albrecht',firm:'Havel Day',city:'Berlin',
      hook:t('他要的 270 公分，是洗前還是洗後？','270 cm. Before washing or after?'),
      facts:[[t('洗後','Washed'),'270 cm'],[t('公差','Tolerance'),'±2 cm'],[t('布樣縮率','Swatch'),'3%']],
      mail:'The sample looks right. Can you guarantee <mark>270 cm after washing</mark>, within two centimetres, on every panel?',
      zh:'樣品看起來不錯。每片都能保證洗後長 270 公分，誤差不超過兩公分嗎？',
      notes:[t('驗收的是洗後成品長度。','Acceptance is based on washed length.'),t('洗程、烘乾方式、丈量位置。','Wash cycle, drying method and measuring points.'),t('布樣報告無法證明整片窗簾合格。','Swatch data cannot certify a finished curtain.')],
      title:t('留長幾公分才夠？','How much extra length?'),
      intro:t('選洗前成品長度，再改假設縮率。只估算長度變化，未計縫份或批次差異。','Choose a finished length before washing and vary shrinkage. Seam allowances and batch variation are excluded.'),
      modes:['270 cm','275 cm','279 cm'],slider:t('假設經向縮率','Assumed length shrinkage'),unit:'%',stops:[1,3,5],
      lines:[
        [t('整片複測','Panel test'),/panel|report|成品|整片|報告/i,'Would you accept a swatch report or do you need a finished panel?','I need the finished panel. The lining behaves differently.','我要整片成品。裡布的反應不同。',t('買方要求洗後尺寸','Washed dimensions are requested'),t('核對送測的是布樣或整片成品。','Check whether the test used a swatch or a panel.'),t('只有布樣報告時不保證成品。','Do not guarantee finished goods from swatch data.')],
        [t('洗程','Wash cycle'),/cycle|dry|temperature|洗程|烘|溫度/i,'Which cycle and drying method should the lab use?','Use the care label and note how the curtains were dried.','照洗標做，註明怎麼乾燥。',t('比較兩份縮率報告','Comparing shrinkage reports'),t('核對洗程、乾燥方式和次數。','Compare wash cycles, drying and repetition.'),t('測試方法不同時暫不判定。','Hold judgement if methods differ.')],
        [t('量法','Measurement'),/measure|hem|量|誤差/i,'Where do we measure from, the top edge or the hook?','Top edge to hem, measured at both sides.','從上緣量到下襬，左右都量。',t('買方訂出尺寸公差','A buyer sets a tolerance'),t('列出丈量起訖點和允收範圍。','List measuring points and acceptance limits.'),t('雙方未簽認前不排量產。','Wait for both parties to sign before production.')]
      ]}
    case 'us':return {
      buyer:'Ray Coleman',face:'coleman',firm:'Aster Reach',city:'Aftercare',
      hook:t('兩美元的輪子，寄一次要十二美元。','A two-dollar wheel kit. Twelve dollars to post it.'),
      facts:[[t('首批','First lot'),t('500 箱','500 cases')],[t('輪組','Wheel kit'),'US$2'],[t('逐件寄','Per parcel'),'US$12']],
      mail:'If a wheel breaks, can you send a <mark>free replacement</mark> straight to the customer? We’d like to keep this simple.',
      zh:'輪子壞了，你們能直接免費補寄給消費者嗎？我們想把流程簡化。',
      notes:[t('要免費零件，直接寄到消費者手上。','Free parts delivered to the end customer.'),t('誰負擔運費、工資及退件。','Who covers postage, labour and returns.'),t('小零件的配送費可能遠高於料價。','Delivery can dwarf the cost of the part.')],
      title:t('免費補件，送到哪裡？','How far does “free” go?'),
      intro:t('假設每案補一組。逐件郵資 US$12，整批一次寄到買方倉庫 US$20。件數只供試算。','One kit per claim. Allow US$12 per parcel or US$20 for one consolidated shipment to the buyer. Claim counts are hypothetical.'),
      modes:[t('逐件直寄','Direct'),t('整批到倉','Bulk'),t('買方付運','Buyer pays freight')],slider:t('假設補件案數','Replacement claims'),unit:'',stops:[0,10,25],
      lines:[
        [t('配送範圍','Delivery'),/postage|freight|shipping|運費|郵資/i,'Does free replacement include postage to the customer?','That was my assumption. Can you price postage separately?','我本來以為有含。能把郵資拆開報嗎？',t('買方要求免費補件','Free parts are requested'),t('拆開料件、郵資與交付地點。','Separate parts, freight and destination.'),t('運費責任不清時不承諾到戶。','Hold doorstep delivery until postage is allocated.')],
        [t('備品庫存','Spare stock'),/warehouse|stock|bulk|倉|備品/i,'Can your warehouse stock a small batch of kits?','Yes, if you label them by wheel position and model.','可以，請標清輪位和型號。',t('提議一次補足備品','Offering bulk spares'),t('核對輪位、型號、庫位與補貨日。','Check wheel position, model, storage and reorder date.'),t('當地分寄人未定前不取消直寄預算。','Keep a postage reserve until local dispatch is assigned.')],
        [t('維修費','Labour'),/labou?r|repair|工資|維修/i,'Who covers labour at the repair shop?','Our service team needs to sign off on labour rates.','維修工資要由售後團隊核准。',t('維修點代客安裝','A service centre fits the part'),t('查工時、費率與索賠單據。','Check hours, rates and claim records.'),t('工資上限未核准前不包修。','Wait for a labour cap before covering repairs.')]
      ]}
    case 'sg':return {
      buyer:'Marcus Tan',face:'tan',firm:'Quay Trail',city:'Singapore',
      hook:t('五十只就能印標，為什麼工廠要五百只？','Print 50 locally. Why make 500 overseas?'),
      facts:[[t('詢單','Enquiry'),'100'],[t('現貨加印','Stock print'),'50'],[t('工廠新製','Factory run'),'500']],
      mail:'Our printer takes <mark>50 bags</mark>. I need <mark>100 with our own pocket design</mark>. Can you match that minimum?',
      zh:'本地印刷商五十只就接。我想要一百只，口袋按我們的設計做。起訂量可以比照嗎？',
      notes:[t('用現貨加印的門檻談新款。','A print minimum quoted for a redesign.'),t('口袋能否沿用、誰進口整包。','Whether the pocket can stay and who imports.'),t('改口袋要重新裁製，現貨未必能改。','A new pocket may require a fresh production run.')],
      title:t('這一百只，誰來做？','Who makes the first 100?'),
      intro:t('先選供貨路徑，再改數量。現貨只能加印；透過代理或直接向工廠新製，均假設至少 500 只。','Choose a route and quantity. Stock supports printing only. A new design needs 500 units, through an agent or directly.'),
      modes:[t('現貨印標','Stock print'),t('代理新製','Via agent'),t('直接進口','Direct')],slider:t('首批需求量','First lot size'),unit:'',stops:[50,100,500],
      lines:[
        [t('改版範圍','Design'),/pocket|design|口袋|版型/i,'Could we keep the stock pocket and change only the logo?','Only if the tablet fits. Send the inside dimensions first.','只要平板放得下。先給我內尺寸。',t('小單要求改版','A small order needs a redesign'),t('查真正要解決的用途及現貨尺寸。','Check the use case and stock dimensions.'),t('未確認功能前不承諾沿用現貨。','Check fit before offering stock.')],
        [t('進口角色','Importer'),/import|sourc|進口|選廠/i,'Who imports the finished bags when the stock runs out?','Our distributor does. I choose the design.','是經銷商。我選款式。',t('加印商報出低起訂量','A printer offers a low minimum'),t('查成品進口人和下次選廠時間。','Identify the importer and sourcing window.'),t('只有印標需求時不當作工廠訂單。','Keep print enquiries separate from factory orders.')],
        [t('確定數量','Firm volume'),/firm|forecast|confirmed|預估|確定/i,'How many units are firm rather than forecast?','Just the first hundred. Autumn is still open.','只有首批一百只。秋季還沒定。',t('買方用年量談底量','A forecast is offered against a minimum'),t('拆開確定數量與預估量。','Separate firm units from forecast volume.'),t('合併訂單未簽前不按年量排產。','Wait for signed releases before scheduling annual volume.')]
      ]}
    case 'jp':return {
      buyer:t('佐藤 遥','Haruka Sato'),face:'sato',firm:'Pebble Paw Select',city:'Tokyo',
      hook:t('三色共三百件，為什麼還差一百五十件？','Three colours. 300 bowls. Still 150 short?'),
      facts:[[t('詢單','Enquiry'),'300'],[t('顏色','Colours'),'3'],[t('每色起訂','Per colour'),'150']],
      mail:'We can trial <mark>300 bowls</mark>, a hundred in each colour. Your catalogue shows all three. Can we <mark>mix them</mark>?',
      zh:'我們能試賣三百件，每色一百。目錄有三色，可以混色嗎？',
      notes:[t('想用三色測試銷售。','A trial across three colours.'),t('工廠混色規則、買方能否改配色。','Factory mixing rules and flexibility on colours.'),t('工廠多做的量，買方未承諾接收。','No agreement to take excess production.')],
      title:t('總量夠，逐色也夠嗎？','Does every colour qualify?'),
      intro:t('試換三種配色，詢單都維持 300 件。假設可混色，每一色仍須各自達標。','Try three mixes for the same 300 units. Assume mixing is allowed, with a separate minimum per colour.'),
      modes:['100 / 100 / 100','150 / 150','150 / 100 / 50'],slider:t('工廠每色起訂量','Factory minimum per colour'),unit:'',stops:[50,100,150],
      lines:[
        [t('配色取捨','Mix'),/two|mix|colour|color|兩色|配色|混色/i,'Could you trial two colours at 150 each and keep the total at 300?','Possibly. I need to check the shelf plan with the stores.','有機會。我先跟門市核對陳列。',t('詢單允許混色','A buyer wants a mixed order'),t('逐色核對訂量，保留原始總量。','Check each colour against its minimum without changing the order.'),t('未取得書面同意不改配色。','Wait for written acceptance of any new mix.')],
        [t('留貨責任','Surplus'),/extra|surplus|hold|多出|庫存|留貨/i,'Would you commit to taking the extra 150 later?','We can review sell-through in June. I cannot commit now.','六月可以看銷售狀況，現在不能承諾。',t('工廠須多生產','Production exceeds the order'),t('列剩餘數量、資金占用和提貨期限。','List excess units, capital tied up and collection deadline.'),t('主管未核准前不代留庫存。','Obtain approval before carrying stock.')],
        [t('補貨節奏','Reorders'),/reorder|replenish|補貨|頻率/i,'How many would you reorder and how often?','Stores reorder weekly, but the quantity depends on sell-through.','門市每週補貨，數量要看賣況。',t('試賣後要求穩定供貨','A trial could lead to repeat orders'),t('查補貨量、頻率、交期及工廠產能。','Check reorder volume, frequency, lead time and capacity.'),t('供需未核實前不承諾長期供貨。','Verify both sides before promising continuity.')]
      ]}
    case 'uk':return {
      buyer:'Eleanor Shaw',face:'shaw',firm:'Alder Quay Gifts',city:'London',
      hook:t('兩份樣品隔週簽。先簽哪一份，能省七天？','Two approvals a week apart. Which goes first?'),
      facts:[[t('製傘','Umbrellas'),t('45 天','45 days')],[t('製包','Bags'),t('30 天','30 days')],[t('合包','Packing'),t('2 天','2 days')]],
      mail:'We can approve the <mark>bag today</mark> and the umbrella next week. Can the sets <mark>ship in 50 days</mark>?',
      zh:'今天可以簽背包樣，下週簽傘樣。整組能在五十天內出貨嗎？',
      notes:[t('兩件合包，兩次簽樣。','Two approvals for one gift set.'),t('傘樣是否能提前核准、工廠能否並行。','Earlier umbrella approval and parallel capacity.'),t('較早簽的那件，未必決定出貨日。','The first approval may not control dispatch.')],
      title:t('哪條產線決定交期？','Which line sets the pace?'),
      intro:t('今天起算，各自簽樣後平行生產。分開簽時相隔七天，兩件到齊再合包。未計運輸。','Start today. Production runs in parallel after each approval. Staggered approvals are seven days apart. Pack after both finish. Transit excluded.'),
      modes:[t('先簽包','Bag first'),t('同日簽','Together'),t('先簽傘','Umbrella first')],slider:t('距約定出貨日','Days to dispatch'),unit:t(' 天',' days'),stops:[45,50,60],
      lines:[
        [t('簽樣順序','Sequence'),/umbrella|first|先簽|傘樣/i,'Could we approve the umbrella first and the bag next week?','If you send the canopy proof today, I can bring the review forward.','今天給我傘面校樣，我就能提前審。',t('兩件合包交貨','Two items ship together'),t('按各自簽樣日倒推最晚開工日。','Work back to the latest start for each item.'),t('較長工期的樣品未簽前不保證出貨日。','Hold the dispatch promise until the longer job is approved.')],
        [t('交付地點','Delivery'),/arrival|dispatch|delivery|到貨|出貨/i,'Is day 50 for dispatch or arrival at your warehouse?','Dispatch. We still need to check the sailing date.','出貨日。船期還要再查。',t('收到指定日期','A deadline is given'),t('問清出貨或到貨，另核運程。','Clarify dispatch versus arrival and check transit.'),t('運程未定前不保證到貨。','Wait for confirmed transit before promising arrival.')],
        [t('分批方案','Split lots'),/split|separate|分批|分寄/i,'Would you accept split shipments if the set is late?','Only if our warehouse can assemble the kits.','要看倉庫能不能幫忙組套。',t('合包可能延誤','Packing could delay dispatch'),t('查分批費用及目的地組套能力。','Check split costs and local assembly capacity.'),t('買方未核准前不擅自拆單。','Get approval before splitting the shipment.')]
      ]}
    case 'tools-us':return {
      buyer:'Dave Miller',face:'miller',firm:'Heartland Tool Supply',city:'Ohio',
      hook:t('美國買家要你分攤一半關稅，台幣又升值時還接得下嗎？','Half the duty on DDP — what if the Taiwan dollar strengthens?'),
      facts:[[t('示範起訂','Sample MOQ'),t('500 組','500 sets')],[t('示範 DDP','Demo DDP'),'US$28'],[t('邊際貢獻底線','Floor'),'15%']],
      mail:'We are shifting 42-pc CR-V socket sets out of mainland China. Can you quote <mark>US$28 DDP</mark> on 500 sets and <mark>split the import duty 50/50</mark>?',
      zh:'我們正把 42 件鉻釩鋼套筒組轉出中國大陸。首批 500 組能報 DDP US$28，並且把進口關稅對半分攤嗎？',
      notes:[t('要求 DDP US$28 並對半分攤 24% 示範關稅。','Requests US$28 DDP with a 50/50 split of the 24% demo duty.'),t('美國進口商身分、台灣產地 HTS 8204.12.00 實際稅率與匯率效期。','US Importer of Record, actual Taiwan-origin HTS 8204.12.00 duty and FX validity.'),t('匯率從 32 升到 29.5 會直接把邊際貢獻率從 17.21% 壓到 12.77%。','TWD strengthening from 32.0 to 29.5 cuts contribution from 17.21% to 12.77%.')],
      title:t('關稅分攤＋匯率，還守得住 15% 嗎？','Duty split + FX: does 15% hold?'),
      intro:t('選匯率情境並調整賣方關稅分攤比例。24% 僅為示範壓力測試稅率，非台灣產品銷美現行法定稅率。','Pick an FX scenario and adjust seller duty share. The 24% duty is a stress-test placeholder, not the current official US tariff for Taiwan goods.'),
      modes:['FX 32.0','FX 30.5','FX 29.5'],slider:t('賣方關稅分攤比例','Seller duty share'),unit:'%',stops:[0,50,100],
      lines:[
        [t('進口商與稅率','IOR & HTS'),/importer|broker|hts|tariff|duty|進口商|報關|稅率/i,'Who acts as US Importer of Record, and can your broker confirm the actual HTS 8204.12.00 duty for Taiwan origin?','Our broker can confirm the Taiwan HTS rate this week and compare FOB versus DDP.','我們報關行這週可以核對台灣稅率，並同時比較 FOB 與 DDP。',t('買方要求 DDP 關稅對半','Buyer requests 50/50 DDP duty split'),t('區分台灣產地實際稅率與自中國大陸進口線索，並核進口商身分。','Separate actual Taiwan-origin duty from China import clues and verify IOR.'),t('稅率與進口商未確認前不鎖死 DDP。','Do not lock DDP before duty rate and IOR are confirmed.')],
        [t('匯率效期','FX band'),/fx|rate|exchange|twd|匯率|效期/i,'Could we quote FOB Taiwan alongside DDP with a 30-day FX band?','Yes—send both columns so our finance team sees freight and duty separately.','可以，請給兩欄報價讓財務分開看運費與關稅。',t('台幣升值侵蝕製造毛利','TWD appreciation erodes USD margin'),t('用台幣鎖定成本重算邊際貢獻率並附匯率區間。','Recompute contribution with TWD-locked costs and attach an FX validity band.'),t('邊際貢獻率跌破 15% 紅線須經負責人重核。','Escalate to the decision-maker if contribution drops below the 15% floor.')],
        [t('量體與續單','Volume & cycle'),/container|volume|reorder|500|櫃|補貨|年量/i,'How many containers per year do you plan after a 500-set trial?','Around 10 containers across hand tools on a 60-day cycle—well within a focused factory run.','手工具一年約 10 櫃、每 60 天補貨一次。',t('評估新買家量體是否適合中小廠','Check whether buyer volume fits SME capacity'),t('核對年貨櫃數、補貨週期與帳期條款。','Verify annual containers, reorder cycle and payment terms.'),t('超過 25 櫃大型量販不列優先推薦，須另核風險。','Keep chains over the 25-container cap off the priority list pending review.')]
      ]}
  }
}
