export const labels = {
  air:['緊急空運','Rush freight'], cost:['原料與人工','Materials & wages'], fx:['匯率變動','Exchange rates'],
  quality:['品質與重工','Defects & rework'], late:['逾期融資','Late payment'], promo:['市場開發','Market entry'],
  forecast:['原本估得太高','Overestimate'], unknown:['還不確定','Uncertain'],
  buyer:['買方','Buyer'], self:['我方','Our team'], mill:['工廠','Factory'], outside:['不可抗力','Force majeure'],
  pricing:['更新成本基準','Update cost basis'], terms:['調整合約條件','Review terms'],
  process:['改善內部流程','Fix the process'], credit:['調整客戶信用','Review buyer credit'],
  invest:['策略性投資','Market investment'], watch:['繼續觀察','Monitor'],
  once:['一次性事件','One-off'], recurring:['持續發生','Recurring'], strategy:['策略性投入','Planned investment'], verify:['還要查證','Unverified']
}
export const routes = ['pricing','terms','process','credit','invest','watch']
export const patterns = ['once','recurring','strategy','verify']
export const defaults = {air:'once',cost:'recurring',fx:'recurring',quality:'verify',late:'recurring',promo:'strategy',forecast:'once',unknown:'verify'}
export function propose(id, pattern, owner, t) {
  const answer = (route,cn,en) => ({route,tip:t(cn,en)})
  if(id==='unknown'||pattern==='verify')return answer('watch','先找到單據與負責窗口。下季若樣本太少，延長觀察。','Find the records and the person responsible. Extend the review if next quarter has too few orders.')
  if(pattern==='strategy')return answer('invest','先核准預算上限與里程碑，按實際投入核銷，下一季看首單及回購。','Approve a cap and milestones. Reimburse documented spending and track first orders and repeats next quarter.')
  if(id==='air') {
    if(owner==='buyer')return answer('terms','先查截關日。事前談妥簽樣期限、順延和加急差額，書面約定後再分攤。','Verify the cut-off. Agree sample deadlines, extensions and extra freight in writing before allocating the bill.')
    if(owner==='mill')return answer('terms','請工廠交排程紀錄，核對出貨承諾，再協商運費分攤與改善期限。','Get production records. Check the dispatch commitment and negotiate sharing and corrective dates with the factory.')
    if(owner==='self')return answer('process','請業務和物流一起倒排簽樣、訂艙與截關日，指定逾時通知人。','Have sales and logistics work back from cut-off to booking and approval. Assign an escalation owner.')
    if(owner==='outside')return answer('terms','保留停航等證明，核對合約與替代運輸條件，再協商順延。','Keep cancellation notices. Review the contract and alternate routes before negotiating an extension.')
    return answer('watch','核對電郵、完工日和截關時間，先確認哪一方造成延誤。','Compare emails, completion records and the cargo cut-off to establish responsibility.')
  }
  if(id==='late')return answer('credit','查應收帳齡與信用額度，依付款紀錄重談訂金、帳期或銀行保障。','Review receivables and credit limits. Negotiate deposits, terms or bank protection using the payment record.')
  if(id==='forecast')return answer('process','把原估的用量、單價與實際單據對照，修正估算假設並排除已列差額。','Compare quantities and unit rates with invoices. Correct the assumptions and exclude gaps already counted.')
  if(id==='quality')return answer('process','核對瑕疵批號與工單，驗證原廠改善成效，同時請備援工廠打樣。','Trace lots and work orders, verify the factory fix and request a backup sample.')
  if(id==='fx')return answer('terms','確認美元收付淨額、到期日和避險成本，再跟銀行討論鎖匯。','Confirm net USD exposure, dates and hedging costs before discussing a forward with the bank.')
  if(id==='cost' && pattern==='recurring')return answer('pricing','人工與原料分開核實。更新已確認的長期人工成本，約定原料漲跌雙向調整。','Separate wages from materials. Update verified ongoing wages and agree two-way material price adjustments.')
  if(id==='promo')return answer('invest','核對活動是否事先同意、費用歸屬、憑證和後續銷售，再決定下一期預算。','Check prior approval, cost allocation, receipts and sales before renewing the budget.')
  return answer('watch','分開記錄這次的費用，核對失效日，下季再看是否持續。','Track this cost separately, check its expiry and review recurrence next quarter.')
}

export const references = [
  [
    "ITA · Export pricing",
    "https://www.trade.gov/pricing-strategy"
  ],
  [
    "ITA · Foreign exchange",
    "https://www.trade.gov/foreign-exchange-risk"
  ],
  [
    "Harvard PON · Contingent agreements",
    "https://www.pon.harvard.edu/daily/dispute-resolution/in-contract-negotiations-agree-on-how-youll-disagree/"
  ],
  [
    "ASQ · 8D",
    "https://asq.org/quality-resources/eight-disciplines-8d"
  ],
  [
    "ACCA · Planning and operational variances",
    "https://www.accaglobal.com/content/dam/acca/global/PDF-students/acca/p5/exampapers/p5_2014_jun_a.pdf"
  ],
  [
    "ACCA · Cost–volume–profit",
    "https://www.accaglobal.com/pk/en/student/exam-support-resources/fundamentals-exams-study-resources/f5/technical-articles/CVP-analysis.html"
  ],
  [
    "ITA · Payment methods",
    "https://www.trade.gov/methods-payment"
  ],
  [
    "The power of pricing",
    "https://www.mckinsey.com/capabilities/growth-marketing-and-sales/our-insights/the-power-of-pricing"
  ]
]
