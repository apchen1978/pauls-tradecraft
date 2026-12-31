// Wording for the first-visit guide. Pairs follow the page's [English, Traditional Chinese] order.
export const guide = {
  open:['New here? Read this page in 30 seconds','第一次來？30 秒看懂這頁'],
  kicker:['TradeRadar 6.3　/　Guidebook','TradeRadar 6.3　/　使用導覽'],
  title:['Read this page in 30 seconds','30 秒看懂這頁'],
  answer:['AI can suggest buyers. You decide which lead deserves a call, what evidence would change your mind and whether the order still works after costs.',
    'AI 能幫你找線索。你來判斷先找誰、什麼證據會讓你改判，以及這筆生意算完還值不值得接。'],
  trialTitle:['From a lead to a one-page decision','從一條商機，走到一頁決策'],
  trial:[
    ['Change one supply term. Check who moves up, who drops out and why.','改一項供貨條件，看誰排到前面、誰被暫緩，讀懂原因。'],
    ['Open the opportunity card. Compare two suppliers, then take your plans to Well Said for five rounds.','從商機卡進入模擬詢單。保留 A，換供應方案做 B，到 Well Said 談五回合。'],
    ['Take C to funding and FX. Try a discount, return to negotiate or save the executive brief as a PDF.','帶方案 C 算墊款、試匯率與讓價。回去再談，或把主管簡報存成 PDF。'],
  ],
  insight:['What evidence would change my mind?','什麼證據會讓我改變判斷？'],
  outcome:['Preview the brief','先看主管簡報'],
  practice:['No sign-in or API key needed · Simulated cases','模擬練習 · 免登入、免金鑰'],
  entry:['Try a different term','試改一個條件'],
  lesson:['Open the deal brief at each stage to see what to check and when to reconsider. The buyer in the rehearsal may differ from your top lead.','每站展開「交易摘要」，看該查哪份資料、何時改判。模擬買家可能與雷達首選不同。'],
  real:['Try your own product →','換成我的產品 →'],
  trialPick:['Pick a product','選商品試試'],
  trialStory:['Play a story instead →','也可以從故事開始 →'],
  productsTitle:['Eight products to try','八大產品範本'],
  stepsTitle:['How to use it','怎麼用'],
  steps:[
    ['Choose a product. The answer card says who to look for and what to ask first.','選一個產品，最上面的卡片會說先找誰、第一句問什麼。'],
    ['Change one supply term and the first company may change. The card says why.','改一項供貨條件，第一家可能會換，卡片會說明原因。'],
    ['Practise with the simulated buyer before you quote.','報價前，先和模擬買家練習一次。'],
  ],
  nextTitle:['What to do after that','接著可以做'],
  afterTalk:['Use Product DNA to research buyers and factories against the same specifications. The six-stage simulation uses the eight examples.','換成自己的產品，在 Product DNA 填規格，分頭查買家與工廠。六站談判與試算使用這八款示範商品。'],
  ownList:['Have companies in mind already? Paste up to 20 names and see who to contact first.','手上已經有公司？貼上名稱，最多 20 家，看先聯絡誰。'],
  ownOpen:['Use my list','換成我的名單'],
  caseTitle:['Try this example','用這一案試試看'],
  // Names and limits match the default terms and the "Try" button of each product.
  cases:{
    sg:[
      ['You have a backpack that can carry a client’s logo. The Singapore route takes a small lot of 100; the UAE routes take 500.','你有一款可以加印標誌的背包。新加坡這條通路收 100 件小單，阿聯那兩條收 500 件。'],
      ['With an MOQ of 100, start with Quay Trail in Singapore. Raise it to 500 and Creek Parcel in the UAE comes first.','起訂量 100 件，先找新加坡的 Quay Trail。改成 500 件，第一家會換成阿聯的 Creek Parcel。'],
      ['Ask the first question on the card, then practise with Marcus from Quay Trail.','問卡片上的第一句，再和 Quay Trail 的 Marcus 練習。']],
    ae:[
      ['You want to sell wallpaper in the UAE. Décor dealers look at quantity; hotel projects look at 106 cm width and the fire report.','你想把壁紙賣進阿聯。裝潢經銷商看數量，飯店工程看 106 公分寬幅和防火報告。'],
      ['If you supply both widths, start with Saffron Arch. Offer 106 cm only and Dune Meridian, a hotel supplier, comes first.','兩種寬幅都能供，先找 Saffron Arch。只供 106 公分，第一家會換成做飯店案的 Dune Meridian。'],
      ['Ask the first question on the card, then practise with Layla from Dune Meridian, the hotel supplier. She cares most about the finished wall.','問卡片上的第一句，再和 Layla 練習。她在做飯店案的 Dune Meridian，最在意貼好以後的牆面。']],
    de:[
      ['The same factory can sell curtain fabric or finished curtains. The first buyer to look for is not the same.','同一家工廠，可以賣窗簾布，也可以賣做好的窗簾，先找的買家不一樣。'],
      ['If you supply both, start with Linden Fold, a fabric dealer. Sell finished curtains only and Birken Haus, a shop, comes first.','兩種都供，先找布料經銷商 Linden Fold。只供成品簾，第一家會換成零售店 Birken Haus。'],
      ['Ask the first question on the card, then practise with Jens from Havel Day.','問卡片上的第一句，再和 Havel Day 的 Jens 練習。']],
    au:[
      ['An annual forecast is not an order. Check the first 300 bottles separately.','年預估不是訂單，先看首批 300 支。'],
      ['Complete sets lead to Harbourline Merch. Keeping only spare lids moves Wattle Dispatch up.','整瓶同色先查 Harbourline Merch，只多做蓋改查 Wattle Dispatch。'],
      ['Ask Mia who pays if the brand colour changes.','問 Mia，品牌換色誰付餘貨的錢。']],
    us:[
      ['After a suitcase is sold, a wheel may break. Who takes care of it decides which buyer to look for.','行李箱賣出去以後，輪子可能會壞。誰來負責，決定先找哪種買家。'],
      ['Tested and shipped with spare parts, start with Juniper Route. Without spare parts, Mesa Roam, a travel-kit supplier, comes first.','有測試又附備品，先找經銷商 Juniper Route。不附備品，第一家會換成做商旅套組的 Mesa Roam。'],
      ['Ask the first question on the card, then practise with Ray from Aster Reach.','問卡片上的第一句，再和 Aster Reach 的 Ray 練習。']],
    jp:[
      ['A pet boutique wants a small trial in mixed colours. A chain looks at listing and replenishment.','寵物選物店想少量混色試賣，連鎖店看的是上架和補貨。'],
      ['With an MOQ of 100, start with Pebble Paw Select. Raise it to 300 and Daypack Tails Retail, a chain, comes first.','起訂量 100 件，先找 Pebble Paw Select。改成 300 件，第一家會換成連鎖店 Daypack Tails Retail。'],
      ['Haruka’s separate 300-unit enquiry is a rehearsal. Check the colour split before treating it as a commitment.','佐藤試問 300 件是另一封模擬詢單。先核對每色數量，還不能當成承購。']],
    uk:[
      ['A client wants an umbrella and a laptop backpack as one welcome gift. You can print on stock, or make a new umbrella.','客戶想把傘和電腦背包做成一份歡迎禮。傘可以現貨加印，也可以整把新做。'],
      ['Start with Alder Quay Gifts. The supply choice changes the talk, not the ranking.','先找 Alder Quay Gifts。供貨方式只改變對話，不改變排名。'],
      ['Ask the first question on the card, then practise with Eleanor from Alder Quay Gifts.','問卡片上的第一句，再和 Alder Quay Gifts 的 Eleanor 練習。']],
    'tools-us':[
      ['A US regional wholesaler asks for 500 Taiwan-made (MIT) 42-pc CR-V socket wrench sets on a 50/50 duty split.','美國區域五金批發商詢價 500 組台灣製造（MIT）42 件鉻釩鋼套筒扳手組，希望關稅對半分攤。'],
      ['At 50% duty share and FX 32.0, contribution is 17.21% and Cascadia Fastener & Pro leads; if TWD rises to 29.5, contribution drops to 12.77% below the 15% floor. Big-box chains over your cap stay off the priority list.','分攤 50%、匯率 32.0 時邊際貢獻率 17.21%，先查 Cascadia Fastener & Pro；台幣升到 29.5 降至 12.77% 跌破紅線。超量大型量販不列優先推薦。'],
      ['Ask who is Importer of Record, practise with Dave Miller, or open the Diagnostic Engine for screws and faucets too.','先問進口商身分、和 Dave Miller 練習，或打開實戰診斷引擎連同螺絲與水龍頭一起試算。']],
  },
  labelsTitle:['What the labels mean','標籤怎麼讀'],
  tiers:[
    ['A','Research first: the product, buyer type and channel all match','優先研究：產品、客戶類型、通路都對得上'],
    ['B','Worth a closer look: some parts match, others still need checking','值得再查：部分對得上，還有幾項要查'],
    ['C','Reference only: weak match or a supply conflict','先當參考：對得不多，或供貨條件有衝突'],
    ['?','Too little data to rank','資料不足，無法排序'],
  ],
  terms:['EXW is the price at the factory gate, before freight. MOQ is the minimum order. "Two sources" means two records are on file; it does not mean they are independent.',
    'EXW＝出廠價，不含運費；起訂量＝最少要訂多少件；「雙來源」＝有兩筆紀錄，不代表互相獨立；「單一來源」＝只有一筆。'],
  demo:['The eight simulations use synthetic data. Rankings do not confirm intent to buy. No automatic outreach. Results are unverified.',
    '八款示範採用合成資料，排名不能證明採購意願。系統不會自動聯絡買家，成效未驗證。'],
  start:['Explore the current case','回到本案試試看'],
  go:['Start reading','開始看'],
  list:['Go straight to the list','直接看名單'],
  close:['Close guide','關閉導覽'],
}

// Research tiers shown in place of a bare 0–100 number. The score itself still drives ranking.
export const tier = score => score===null ? '?' : score>=80 ? 'A' : score>=50 ? 'B' : 'C'
