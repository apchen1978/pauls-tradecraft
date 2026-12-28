import { SG } from './sg-order.js?v=auto'

// These are Station cases, not the independent DDP and reserve-cost examples in Radar.
// Each pair in demo is a teaching example only. Saved orders derive signals from the ledger.
const profiles = {
  'ae-wallpaper': {
    code:'AE-WP-001', channel:'interiors', demo:[['delivery',4],['returns',2]],
    delivery:['採購請工廠先鎖定同染批卷數與補貨日。','Purchasing: reserve rolls from the same dye lot and confirm the replenishment date.'],
    payment:['業務確認同批預留卷由誰承購、何時付款。','Sales: confirm who pays for reserve rolls and when.'],
    returns:['品管核對退卷批號，請施工方先試貼比色。','Quality: trace returned rolls to their lot and ask the installer to check a test panel.'],
    complaint:['業務與施工方確認對花、接縫與驗收照片。','Sales: agree on pattern matching, seams and acceptance photos with the installer.']
  },
  'de-curtain': {
    code:'DE-CT-001', channel:'home-textiles', demo:[['returns',3],['complaint']],
    delivery:['採購把染整與整片試洗排進交期。','Purchasing: allow time for dyeing and a full-panel wash test.'],
    payment:['財務確認尾款依出貨日或尺寸驗收日起算。','Finance: agree whether the balance runs from dispatch or size acceptance.'],
    returns:['品管按買方洗法複測成品長度與縮率。','Quality: use the buyer’s wash cycle to recheck panel length and shrinkage.'],
    complaint:['業務請買方簽認遮光效果及長度公差。','Sales: get written acceptance of light blocking and length tolerance.']
  },
  'us-carryon': {
    code:'US-CO-001', channel:'luggage', demo:[['payment',5],['complaint']],
    delivery:['物流依外箱尺寸核對裝櫃量與截關日。','Logistics: check carton dimensions, container fit and the cargo cut-off.'],
    payment:['財務先確認保固補件費能否從尾款扣抵。','Finance: confirm whether warranty parts may be deducted from the balance.'],
    returns:['品管按退件紀錄抽驗輪組、拉桿與箱鎖。','Quality: check wheels, handles and locks against return records.'],
    complaint:['售後與買方寫清楚備輪、工資和補寄費誰付。','Service: agree who pays for spare wheels, labour and replacement shipping.']
  },
  'jp-pet-bowl': {
    code:'JP-PB-001', channel:'pet-supplies', demo:[['delivery',3],['returns',5]],
    delivery:['採購逐色確認起訂量與矽膠排產日。','Purchasing: verify minimums and production dates for each silicone colour.'],
    payment:['財務先拆清檢驗費與各色追加款的付款日。','Finance: confirm when test fees and extra colours are payable.'],
    returns:['品管依退貨批次抽測折疊回彈與扣環。','Quality: retest folding recovery and clips for the returned batch.'],
    complaint:['業務拿簽樣核對碗身氣味、顏色與包裝。','Sales: compare odour, colour and packaging with the approved bowl.']
  },
  'uk-umbrella': {
    code:'UK-UM-001', channel:'promotional-gifts', demo:[['delivery',7],['complaint']],
    delivery:['業務與買方倒推活動日，先鎖定傘面簽樣日。','Sales: work back from the event and confirm canopy artwork sign-off.'],
    payment:['財務確認印標訂金到帳日，再安排備料。','Finance: confirm the branding deposit date before reserving materials.'],
    returns:['品管抽測開收機構與傘骨，記錄測試次數。','Quality: test the opening mechanism and ribs and log the cycle count.'],
    complaint:['業務請買方確認抗風測法與傘面印色。','Sales: confirm the wind test and canopy print colour with the buyer.']
  },
  'au-flask': {
    code:'AU-FL-001', channel:'corporate-supplies', demo:[['payment',4],['returns',2]],
    delivery:['採購向工廠分別確認瓶身、瓶蓋的到料日。','Purchasing: confirm separate arrival dates for bottles and lids.'],
    payment:['業務先確認客製餘蓋由誰買單、何時付款。','Sales: agree who pays for unused custom lids and when.'],
    returns:['品管逐批檢查密封圈，倒置測漏。','Quality: inspect seals and run an inverted leak test on each batch.'],
    complaint:['業務請買方簽認蓋色與保溫測試條件。','Sales: agree on lid colour and heat-retention test conditions.']
  },
  'us-tools': {
    code:'US-TS-001', channel:'tool-wholesale', demo:[['payment',6],['complaint']],
    delivery:['採購確認套筒全數到齊，再鎖裝盒日。','Purchasing: confirm all sockets are available before booking assembly.'],
    payment:['財務核對 CIF 帳款，另查關稅分攤，避免重扣。','Finance: check the CIF invoice and reconcile duty separately to avoid double deductions.'],
    returns:['品管按清單逐盒點收 42 件，核對套筒尺寸。','Quality: count all 42 pieces per case and verify socket sizes.'],
    complaint:['品管與買方確認棘輪扭力測法及缺件補寄責任。','Quality: agree on ratchet torque testing and who replaces missing pieces.']
  }
}

const backpack = {code:SG.code,revision:SG.revision,channel:'corporate-gifts',demoRoute:SG.route}
export function cycleProfile(id) {
  if(id===SG.id) return backpack
  return Object.hasOwn(profiles,id) ? {revision:'1', demoRoute:'label', ...profiles[id]} : null
}
