// Wording for the first-visit guide. Pairs follow the page's [English, Traditional Chinese] order.
export const guide = {
  open:['New here? Read this page in 30 seconds','第一次來？30 秒看懂這頁'],
  kicker:['Quick guide','使用導覽'],
  title:['Read this page in 30 seconds','30 秒看懂這頁'],
  answer:['Your factory wants its first overseas order, but the market is full of companies you have never heard of. TradeRadar ranks which ones to research first and what to ask them.',
    '你的工廠想拿到第一張海外訂單，但海外有一大堆沒聽過的公司。TradeRadar 幫你排出先研究哪幾家，以及第一句該問什麼。'],
  productsTitle:['Five products to try','五大產品範本'],
  stepsTitle:['Read it in 4 steps','照這 4 步看'],
  steps:[
    ['Choose a product above. Travel backpacks has a six-step walkthrough. For pet bowls, switch between 100 and 300 units to see which buyer moves to the top.',
      '從上方選一個產品。旅行背包有六步推演；寵物摺疊水碗可切換 100／300 件，看哪種買家排到第一。'],
    ['In the backpack walkthrough, the sample list opens at step 4 (Buyer). Other products show the list right away. A, B and C indicate research priority, not the odds of an order.',
      '背包推演走到第 4 步「買家」會打開示範名單，其他產品會直接顯示。A／B／C 是研究優先順序，不是成交機率。'],
    ['Open a company to see why it ranks there, what evidence is missing and what to do next.',
      '點開一家公司，可以看到它排在這裡的原因、還缺哪些證據、下一步做什麼。'],
    ['Favorites, Shortlist and Exclude stay in this browser only. Clear demo data starts again.',
      '「收藏」「加入候選」「排除」只存在這個瀏覽器，按頁尾「清除示範紀錄」就能重來。'],
  ],
  labelsTitle:['What the labels mean','標籤怎麼讀'],
  tiers:[
    ['A','Research first: the product, buyer type and channel all match (fit 80 or more)','優先研究：產品、客戶類型、通路都對得上（匹配度 80 以上）'],
    ['B','Worth a closer look: some parts match, others still need checking (50 to 79)','值得再查：部分對得上，還有幾項要查（50 到 79）'],
    ['C','Reference only: weak match or a supply conflict (under 50)','先當參考：對得不多，或供貨條件有衝突（50 以下）'],
    ['?','Too little data to rank','資料不足，無法排序'],
  ],
  terms:['EXW is the price at the factory gate, before freight. MOQ is the minimum order. "Two sources" means two separate records agree.',
    'EXW＝出廠價，不含運費；起訂量＝最少要訂多少件；「雙來源」＝有兩份資料互相印證，「單一來源」＝只有一份。'],
  demo:['This is a demo with synthetic data. Company names and websites are made up for the example. The page does not search the web and sends nothing.',
    '這是示範，用的是合成資料，公司名稱和網址都是範例。頁面不會上網搜尋，也不會寄出任何訊息。'],
  start:['Start the six-step walkthrough','從六步推演開始'],
  go:['Start reading','開始看'],
  list:['Go straight to the list','直接看名單'],
  close:['Close guide','關閉導覽'],
}

// Research tiers shown in place of a bare 0–100 number. The score itself still drives ranking.
export const tier = score => score===null ? '?' : score>=80 ? 'A' : score>=50 ? 'B' : 'C'
