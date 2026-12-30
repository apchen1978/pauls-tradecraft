const cases = {
  'tools-us': [
    ['買家要你分攤一半關稅，先核什麼？','The buyer wants a 50/50 duty split. What do you verify first?'],
    ['美國區域五金批發商自中國大陸進口占比高且下滑，正在詢價 500 組台灣製造（Made in Taiwan，MIT）套筒扳手組。','A US regional tool wholesaler shows a high, declining China mainland import share and requests 500 Taiwan-made (MIT) socket wrench sets.'],
    ['自中國大陸進口占比只是轉單線索，不是台灣產品的適用稅率。分開核對 HTS 8204.12.00 實際稅率、進口商身分、台幣升值對邊際貢獻率的影響，並排除超出中小廠承接量的巨型量販。','China mainland import share is a switching clue, not the duty rate for Taiwan-made goods. Separate actual HTS 8204.12.00 rates, Importer of Record, TWD FX impact and SME volume caps before quoting.'],
    ['若改報台灣 FOB 或 50/50 DDP，美國進口商由哪一方掛名？報價有效期間內台幣波動超過區間時如何調整？','On FOB Taiwan versus 50/50 DDP, who acts as Importer of Record, and how do we handle TWD/USD FX moves beyond the quote band?']
  ],
  au: [
    ['能分批出貨，誰來承購餘量？','Split deliveries. Who commits to the balance?'],
    ['同一款保溫瓶 250 支起，指定色瓶蓋卻要 1,000 個。','One bottle listing starts at 250 units. A matched lid requires 1,000.'],
    ['分開查瓶身和蓋子的門檻。倉庫可以代發，不能據此認定它會買貨。','Check both minimums. A warehouse can release stock without buying it.'],
    ['若明年換品牌色，誰核准處理剩下的蓋子？','Who signs off on leftover lids if the brand colour changes?']
  ],
  ae: [
    ['牆飾經銷商也賣壁紙嗎？','Does this wall décor dealer sell wallpaper?'],
    ['兩份經銷名錄都列出同一家店。','Two dealer directories list the same shop.'],
    ['追到原廠，兩份名錄來自同一體系，型錄裡是石膏牆板。先查有沒有成卷壁紙，卷寬不同仍可追問。','Both listings trace back to one supplier network selling gypsum panels. Look for wallpaper rolls first. A different width can still be a lead.'],
    ['哪幾款住宅壁紙按卷補貨？誰能決定引進新系列？','Which residential rolls do you reorder, and who approves new collections?']
  ],
  sg: [
    ['小量能印，工廠也能接單嗎？','Does a small print run mean a small factory order?'],
    ['禮贈品商接受小量訂單，可在現有背包上加印標誌。','A gift supplier offers small runs of logo printing on stocked backpacks.'],
    ['加印可能只用本地庫存。換成目錄外的版型，要另查選廠、打樣和起訂量。','Printing may use local stock. A design outside the catalogue needs a separate check on sourcing, samples and minimums.'],
    ['若改用新工廠的現成版型，誰負責批樣？首批要訂多少件？','For an existing design from a new factory, who approves samples and what is the first order minimum?']
  ],
  de: [
    ['門市有貨，誰決定上架？','Who decides which curtains to stock?'],
    ['德國零售頁列出成品遮光簾的款號、包裝數量和海外生產工廠。','A German retailer lists an item number, pack size and overseas factory for a ready-made curtain.'],
    ['產地能說明在哪裡製造。門市可能只負責銷售，由集團統一選品。','The factory tells you where the curtain was made. A central buying team may choose the range for every store.'],
    ['哪個團隊核准新款成品簾？首批上架要準備哪些測試文件？','Which team approves new ready-made curtains? What test reports does it need before listing a new style?']
  ],
  us: [
    ['負責換輪，也能批准新款嗎？','Can the team replacing wheels approve a new suitcase?'],
    ['硬殼登機箱有保固，品牌也提供替換輪。','A carry-on brand offers a warranty and replacement wheels.'],
    ['售後條款能看出誰處理維修。要判斷有沒有成品訂單機會，還得查是自家組裝或向外採購。','The warranty identifies the service provider. Check whether the brand assembles cases itself or buys finished luggage.'],
    ['誰核准新款和代工廠？保固期內，零件、人工和運費由誰負擔？','Who approves new models and factories? Who covers parts, labour and shipping under warranty?']
  ],
  uk: [
    ['能替現貨印標，誰能採購整傘？','Who buys the umbrella before the logo goes on?'],
    ['英國禮贈品商把摺疊傘與背包列成套組，也接受小量加印。','A UK gift distributor offers a backpack and folding umbrella set with small print runs.'],
    ['先分清現貨印刷量與新製整傘的每色底量。套組同頁展示，兩種商品可能分開採購。','Separate the print minimum from the factory minimum per colour. The two products may have different buyers.'],
    ['誰能批准新傘廠？若與背包搭售，兩個品類能一起批樣嗎？','Who approves new umbrella suppliers? Can the same team sign off both samples for a travel set?']
  ],
  jp: [
    ['能混色試賣，就能決定採購嗎？','Does a mixed-colour trial mean the retailer has buying authority?'],
    ['示範選物店販售多色寵物外出用品，示範連鎖通路則有常態外出水碗系列。','A sample pet boutique lists travel accessories in several colours, while a sample retail chain carries a regular travel-bowl range.'],
    ['多色商品不代表接受混色試單。先查供應商申請資訊，再向採購單位確認每色最低數量、採購權、上架核准流程及補貨能力。','Multiple colours do not prove that mixed-colour trials are accepted. Check supplier onboarding information, then confirm minimum quantities per colour, buying authority, listing approval and replenishment capacity with the purchasing team.'],
    ['首批能否混色？總共能收幾件？每色最低訂量是多少？誰核准採購？誰核准上架？試賣成功後，通常如何安排補貨？','Can the first order include mixed colours? How many units in total, and what is the minimum per colour? Who approves the purchase? Who approves the listing? How would replenishment work if the trial sells well?'],
    ['確認誰核准採購、誰核准上架，且首批總量與每色訂量都達到最低要求，才談混色試單。長期供貨前，須確認買方的補貨量、頻率與交期。我方能否配合還沒核實，就先不承諾。','Discuss a mixed-colour trial only after confirming who approves each step and that the order meets both minimums. Check the buyer’s reorder quantities, frequency and required lead times. Commit to ongoing supply only if we can meet all three.']
  ]
}

export function showMethod(panel, market, zh) {
  const example = cases[market?.id]
  panel.hidden = !example
  if (!example) {
    panel.open = false
    panel.replaceChildren()
    return
  }
  const pick = pair => pair[zh ? 0 : 1]
  const [title, clue, check, question, gate] = example.map(pick)
  const labels = zh ? ['看到的線索','還要查什麼','下一句怎麼問'] : ['The clue','What to verify','What to ask']
  panel.innerHTML = `<summary>${zh?'雷達如何判斷':'How TradeRadar thinks'}<span>${title}</span></summary>
    <div class="reasoning">
      ${[clue, check, question].map((text,i)=>`<div><h3>${labels[i]}</h3><p>${text}</p>${i===2&&gate?`<p><strong>${zh?'何時能談試單？':'When to discuss a trial order?'}</strong> ${gate}</p>`:''}</div>`).join('')}
    </div>
    <p class="method-case"><strong>${zh?'相關，不等於值得追。':'Relevant does not mean worth pursuing.'}</strong> ${zh?'先前研究美國市場，第一輪找到 6 家相關公司。查證後，沒有一家有足夠證據算可能買家，只留下 4 條還要人查的通路。':'An earlier study of the US market found 6 relevant companies. After checking, none had enough evidence to count as a possible buyer. Four channels were left for a person to verify.'} <span>${zh?'示範供應商，真實公開資料，不是成交紀錄。':'Demo supplier, real public information. Not a record of deals.'}</span></p>
    <small>${zh?'匿名示範。切換上方品項，比較查證方式。採購意願仍待確認。':'Illustrative examples. Switch products above to compare checks. Buying intent remains unknown.'}</small>`
}
