export function story(t,wholesale=false){const scenes=[
{art:'01-wheel',name:t('來電','Call'),time:t('週五下午','Friday afternoon'),
title:t('輪子掉了，週一就要飛。','A broken wheel. A Monday flight.'),
voice:t('美國零售商','US retailer'),line:t('「你今天能確認由你們出錢換新嗎？」','“Can you confirm today that you’ll pay for a replacement?”'),
lead:t('你出口了 500 個登機箱。買家只傳來一張掉輪照片。離旅客出發只剩一個週末。','You exported 500 carry-ons. The buyer sends one photo of a detached wheel. The traveller flies in two days.'),
stats:[['500',t('首批箱數','First order')],['US$1.46',t('每箱預估貢獻','Contribution per case')]],
ask:t('第一通電話，你先答應什麼？','What do you promise on the call?'),
options:[t('先答應我方出錢換新','Commit to paying for a new case'),t('一邊查損因，一邊找當地現貨','Check the damage and local stock in parallel'),t('等原廠判定再安排替代箱','Wait for the factory before arranging a replacement')]},
{art:'02-carton',name:t('調貨','Stock'),time:t('週五傍晚','Friday evening'),title:t('多付 35 美元，總共要付多少？','What does “just $35 more” cover?'),
voice:t('採購補了一句','The buyer adds'),line:t('「還有六個人，這週也說輪子有問題。」','“Six other customers reported wheel problems this week.”'),
lead:t('同款售罄，箱殼看來完整。最後一組備輪週六能裝，工資 60 美元，加急另收 40。門市有高一階的現貨。','The same model is sold out. The shell looks intact. A shop can fit the last kit on Saturday for $60 plus a $40 rush fee. A higher model is in stock.'),
stats:[['US$100',t('急修','Rush repair')],['7',t('一週通報','Reports this week')]],
ask:t('你授權門市怎麼做？','What do you authorize?'),
options:[t('保留最後一組給旅客，安排急修','Use the last kit for a rush repair'),t('先讓旅客升級，之後再對帳','Upgrade now and reconcile later'),t('只接受書面確認的一次性總額 35 美元','Require a written, one-time $35 total')]},
{art:'03-warranty',name:t('對帳','Audit'),time:t('兩週後','Two weeks later'),title:t('十張工單，能直接扣款嗎？','Ten repair charges. Can the buyer deduct them?'),
voice:t('買家財務','Buyer finance'),line:t('「我們已經處理完客訴，這 600 美元下次付款扣掉。」','“We handled the complaints. We’ll take $600 off our next payment.”'),
lead:t('每列工資 60 美元。六列有完修紀錄，費率未核准。一列涉及首件，一列重複，兩列缺批號與完修證明。','Each line bills $60. Six have completion records but no approved rate. One concerns the first traveller, one is duplicated and two lack lot and repair records.'),
stats:[['US$600',t('請款','Billed')],['6 / 10',t('可進入核價','Ready for rate review')]],
ask:t('哪一筆錢可以先動？','Which payment can move now?'),
options:[t('同意買家扣掉整張帳單','Accept the full deduction'),t('只核對六列，符合條件才墊款','Review six jobs for a conditional advance'),t('暫緩全額，等原廠回覆','Hold all charges pending investigation')]},
{art:'05-fit',name:t('交換','Trade'),time:t('第二筆詢價','Repeat inquiry'),title:t('多送輪子，還是永遠少收一美元？','Extra wheels or a permanent $1 cut?'),
voice:t('採購','Buyer'),line:t('「你降一美元，我們就負責當地分送和安裝。」','“Cut a dollar per case and we’ll handle local delivery and fitting.”'),
lead:t('訂量變成四倍。備輪每組 2 美元，工資每件 60 美元，假設隨櫃不增加運費。原報價每箱 28.50 美元。','Volume quadruples. A spare kit costs $2, labour is $60 per job and kits ship with the order at no extra freight in this exercise. Your quote is $28.50.'),
stats:[['2,000',t('新單箱數','Cases')],['US$2,000',t('每批少收','Revenue lost per lot')]],
ask:t('你拿什麼交換？','What would you trade?'),
options:[t('守價，送 80 組，我方付工資','Hold price, supply 80 kits and pay labour'),t('降一美元，送 120 組，買方付工資','Cut $1, supply 120 kits, buyer pays labour'),t('守價，向工廠爭取免費備品（FOC），換取責任上限與回報','Keep price and negotiate free (FOC) kits for capped service and reporting')]},
{art:'06-reply',name:t('底線','Terms'),time:t('簽約前','Before signing'),title:t('退貨就扣零售價，這張單要接嗎？','Full retail on every return. Would you sign?'),
voice:t('採購合約草案','Draft buying terms'),line:t('「不論原因，每退一只箱子，我們自行扣 99.99 美元。」','“We’ll deduct $99.99 for each return, regardless of reason.”'),
lead:t('客戶不喜歡顏色、航空碰撞和製造瑕疵都可能退貨。試著把退貨數和雙方確認的瑕疵數分開。','A change of mind, airline damage and manufacturing defects can all generate returns. Separate total returns from jointly verified defects.'),
stats:[['US$99.99',t('零售價','Retail')],['1–5%',t('假設退貨率','Return scenarios')]],
ask:t('哪一條才值得繼續談？','Which terms would you pursue?'),
options:[t('照原案，接受單方扣零售價','Accept unilateral retail deductions'),t('只賠雙方核實的製造瑕疵，每件以發票價為限','Cap jointly verified defects at invoice price'),t('固定瑕疵折讓，取代逐件求償','Offer an allowance in place of individual claims'),t('買方堅持原條款，離席','Walk away if the buyer insists')]}
]
 if(!wholesale)return scenes
 // Alternative distribution terms for the same product, not attributed to Paul.
 const buyer=t('美國大批發商','US wholesaler')
 Object.assign(scenes[0],{
  title:t('七家門市報修，整批都要退？','Seven stores report damage. Take back the lot?'),
  line:t('「下游客戶退貨了。這批 500 個，你們先收回去吧。」','“Our dealers have returns. Take all 500 units back.”'),
  voice:buyer,
  lead:t('批發商買斷後分銷，門市直接服務旅客。你收到七張掉輪照片，沒有出貨批號，也不知道有幾只不同的箱子。','The wholesaler bought the stock for resale. Dealers serve travellers. Seven wheel photos arrive without lot numbers or a count of distinct cases.'),
  ask:t('先給哪一種回覆？','How do you respond?'),
  options:[t('接受整批退貨','Accept the full return'),t('先要門市明細，隔離可疑庫存','Request dealer records and isolate suspect stock'),t('等工廠回覆，暫不處理','Wait for the factory to respond')]
 })
 Object.assign(scenes[1],{
  title:t('備輪送到倉庫，誰送到門市？','Who gets the kits from depot to store?'),voice:buyer,
  time:t('調度備品','Dispatch'),line:t('「送到總倉只要 35 美元，分送再結算。」','“It’s $35 to our depot. We’ll settle distribution later.”'),
  lead:t('直送七家門市運費共 100 美元。總倉報價只列首段 35 美元。請切換末段費用，看看哪個方案值得談。','Direct delivery to seven stores costs $100. The depot quoted $35 for the first leg. Test the cost of onward delivery.'),
  stats:[['US$100',t('直送門市','Direct')],['US$35',t('送到總倉','To depot')]],
  ask:t('你會怎麼安排？','Which route do you choose?'),
  options:[t('直送七家門市','Ship directly to stores'),t('送總倉，另付實際分送費','Use the depot and pay onward costs'),t('只在批發商書面包分送時付 35 美元','Pay $35 only if onward delivery is included in writing')]
 })
 Object.assign(scenes[2],{
  voice:buyer,title:t('月結單上出現十筆維修費','Ten repair charges on one statement'),
  line:t('「門市已經扣我們的款，我們也要從你們的貨款扣。」','“The stores charged us. We’ll deduct it from your invoice.”'),
  lead:t('每筆 60 美元。六筆附完工證明但未議價，兩筆工單重複，兩筆缺門市與批號。下游請款是否可轉嫁，要回到你與批發商的合約。','Each job costs $60. Six have proof but no agreed rate, two are duplicates and two lack dealer and lot IDs. Check whether your agreement permits pass-through charges.')
 })
 Object.assign(scenes[3],{voice:buyer,
  line:t('「我們願意管區域備品庫，但每個箱子要少一美元。」','“We can stock regional parts, but we want a dollar off each case.”'),
  lead:scenes[3].lead+t(' 先釐清代管庫存是否包含分送、工資及各店回報。',' Does warehousing include distribution, labour and dealer reports?')})
 Object.assign(scenes[4],{voice:buyer,title:t('賣不完的庫存，也算瑕疵嗎？','Does slow stock count as a defect?'),
  line:t('「季末賣不掉的、門市退回來的，都按你們發票價扣回。」','“We’ll deduct unsold stock and dealer returns at your invoice price.”'),
  lead:t('這次不是按零售價扣。即使按發票價，若退貨原因不限，滯銷庫存也可能由你買單。先把庫存輪換和製造瑕疵拆開。','Even at invoice price, an unrestricted clause shifts unsold stock back to you. Separate stock rotation from manufacturing defects.'),
  stats:[['2,000',t('批發訂量','Wholesale units')],['1–5%',t('假設申退率','Return scenarios')]],
  options:[t('接受全部退回，任由買家按發票價扣款','Allow deductions for all returns at invoice price'),...scenes[4].options.slice(1)]})
 return scenes
}
