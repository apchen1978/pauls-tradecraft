// Bilingual scenario assumptions only. Neither the evidence nor the lot limits are live offers.
export const petRoutes = [
  {
    id:'pet-boutique', buyer:'pet0', company:'Pebble Paw Select', type:'retailer', qty:120, mixed:true,
    title:['Pet boutique','寵物選物店'],
    observation:['The shop lists travel accessories in several colours. Its buying terms are unpublished.','選物店販售多色外出用品，未列混色採購條件。'],
    use:['Check whether the first trial can test several colours.','先核對首批能否用幾個顏色測試銷路。'],
    next:['Can you trial a mixed-colour order, and how many units can you take per colour?','首批能不能混色試賣？每色最多能收幾件？']
  },
  {
    id:'pet-chain', buyer:'pet1', company:'Daypack Tails Retail', type:'retailer', qty:600,
    title:['Pet supply chain','寵物用品連鎖'],
    observation:['The chain carries a regular travel-bowl range. Listing and reorder terms are missing.','連鎖門市有常態外出水碗系列，上架與補貨條件未列。'],
    use:['Separate listing approval from the authority to place replenishment orders.','分開查誰核准新品上架、誰能下補貨單。'],
    next:['Who approves shelf placement, and what barcode, packaging and replenishment schedule would the chain need?','誰能核准上架？需要什麼條碼、包裝與補貨週期？']
  },
  {
    id:'pet-trail', buyer:'pet2', company:'Cedar Loop Outdoors', type:'retailer', qty:180, mixed:true,
    title:['Outdoor retailer','戶外用品店'],
    observation:['The shop displays clip-on bowls with dog hiking packs. The packs carry another label.','店內把掛扣碗與犬用登山背包一起陳列，背包標示別的品牌。'],
    use:['Find out whether one buyer selects both trail accessories and packs.','同架陳列可能是跨品牌搭配，先查誰採購外掛配件。'],
    next:['Can your accessories buyer trial the bowl separately from the pack range?','配件買手能把水碗和背包分開採購、單獨試賣嗎？']
  },
  {
    id:'pet-import', buyer:'pet3', company:'Harbour Whisker Imports', type:'importer', qty:480,
    title:['Pet goods importer','寵物用品進口商'],
    observation:['The catalogue lists imported travel bowls under existing agencies.','型錄列有進口旅行碗，品牌均在既有代理組合內。'],
    use:['Check whether agency terms leave room for an independent factory.','先核對代理範圍，釐清能否引進代理名單外的新廠。'],
    next:['Who can approve a new overseas maker outside your current agency agreements?','現有代理合約之外，誰能核准引進新的海外製造商？']
  },
  {
    id:'pet-wholesale', buyer:'pet4', company:'Pinebridge Pet Supply', type:'wholesaler', qty:420,
    title:['Regional wholesaler','區域批發商'],
    observation:['A trade list offers cartons of bowls to independent shops. No factory terms are shown.','批發目錄有整箱供貨給個店的水碗，未列工廠端條件。'],
    use:['Distinguish downstream carton sizes from upstream purchasing quantities.','把下游一箱起批和上游向工廠採購的數量分開。'],
    next:['Do you consolidate store orders into one factory order or buy through a local importer?','你們會合併門市需求向工廠下單，還是向本地進口商補貨？']
  },
  {
    id:'pet-label', buyer:'pet5', company:'Mori Muzzle Studio', type:'brand', qty:360,
    title:['Private label','自有品牌'],
    observation:['A branded silicone bowl appears in a seasonal range. Tooling ownership is unclear.','季節系列有自有品牌矽膠碗，模具歸屬待查。'],
    use:['Check whether a standard mould is acceptable before budgeting development.','先問能否沿用現有模具，再評估是否投入打樣。'],
    next:['Can you approve a stock mould with custom colours, and who funds any tooling changes?','能否用現有模具改色？若要改模，開發費由誰負擔？']
  },
  {
    id:'pet-gift', buyer:'pet6', company:'Pawprint Welcome Kits', type:'distributor', qty:300,
    title:['Gift distributor','禮贈品經銷商'],
    observation:['The gift range offers logo printing on stocked bowls. The production source is unclear.','贈品型錄提供現貨水碗加印，未列成品供貨來源。'],
    use:['Check who buys the unprinted bowls before quoting a production run.','先查素面碗由誰採購，再談整批生產。'],
    next:['Can you source finished bowls from a new factory, or only print on local stock?','你們能向新廠採購成品碗，還是只替本地庫存加印？']
  },
  {
    id:'pet-stay', buyer:'pet7', company:'Hillside Paw Inns', type:'other', qty:80,
    title:['Pet-friendly hotels','寵物友善旅宿'],
    observation:['Guest guides show a collapsible bowl in the welcome kit. The pack supplier is unnamed.','入住指南有摺疊碗迎賓套組，未標示套組供應商。'],
    use:['Trace the purchase order beyond the hotel that uses the product.','旅宿是使用端，查清哪方發採購單。'],
    next:['Does the hotel group buy bowls directly or specify them for a kit supplier?','旅宿集團自己買碗，還是指定規格交給套組商採購？']
  },
  {
    id:'pet-box', buyer:'pet8', company:'Wag Monthly Club', type:'distributor', qty:250, mixed:true,
    title:['Subscription box','寵物訂閱盒'],
    observation:['A summer box features a travel bowl. No repeats are listed.','夏季訂閱盒曾搭配旅行碗，尚未看到第二次收錄。'],
    use:['Check whether this is a single campaign or a recurring purchase.','先分清單月活動與常態補貨。'],
    next:['When does the next box close for selection, and do you reorder popular items?','下一期何時截止選品？熱賣品會再次採購嗎？']
  }
]
