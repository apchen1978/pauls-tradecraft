// Keys refer to specific guidance or examples. Contract assumptions stay in the scenario.
const sources = {
  icc: ["ICC｜交貨條件","ICC · Delivery terms","https://academy.iccwbo.org/incoterms/article/incoterms-2020-dap-or-ddp/"],
  hts: ["美國稅則｜工具分類","USITC · Tool classification","https://hts.usitc.gov/search?query=820411"],
  sets: ["美國海關｜工具組案例","US Customs · Tool sets","https://rulings.cbp.gov/ruling/N262566"],
  forward: ["銀行實務｜遠期外匯","Bank guide · FX forwards","https://www.bankchb.com/frontend/mashup.jsp?funcId=40fccfb915"],
  supply: ["通路實例｜供應商要求","Retail example · Supplier requirements","https://corporate.walmart.com/suppliers/requirements"],
  onTime: ["通路實例｜準時足量交貨","Retail example · Delivery compliance","https://help.supplypike.com/en/articles/3448978-code-99-otif"],
  fx: ["美國商務部｜匯率風險","US ITA · Exchange risk","https://www.trade.gov/foreign-exchange-risk"],
  install: ["產品指引｜商用壁紙施工","Product guide · Wallcovering installation","https://www.tedlarwallcoverings.dupont.com/content/dam/dupont/amer/us/en/microsites/wallcoverings/public/documents/Product-Info-Installation-Instruction-for-Tedlar-Wallcoverings.pdf#page=1"],
  quality: ["ASQ｜8D 問題解決法","ASQ · 8D problem solving","https://asq.org/quality-resources/eight-disciplines-8d"],
  claims: ["ISO 10002｜客訴處理","ISO 10002 · Complaints","https://www.iso.org/standard/10002"],
  returns: ["通路實例｜瑕疵退貨扣款","Retail example · Return deductions","https://help.supplypike.com/en/articles/3448967-code-94-goods-returned-defective-merchandise"],
  batna: ["哈佛談判研究｜離席底線","Harvard PON · Walk-away point","https://www.pon.harvard.edu/tag/reservation-price/"],
  credit: ["輸出保險｜買方徵信","Export insurance · Credit checks","https://www.eximbank.com.tw/zh-tw/FAQ/ECI/COAECI/Pages/default.aspx"],
  finance: ["美國商務部｜貿易融資","US ITA · Trade finance","https://www.trade.gov/report/trade-finance-guide"],
  research: ["學術研究｜供應商信用","NBER · Trade credit","https://www.nber.org/papers/w5602"],
  fit: ["零件實例｜輪組適配","Parts example · Wheel fit","https://www.briggs-riley.com/products/repair-kits-baseline-small-spinner-wheel-repair-kit-front-wheels-acc-6163?variant=23741178249274"],
  baggage: ["美國運輸部｜行李損壞","US DOT · Baggage damage","https://www.transportation.gov/lost-delayed-or-damaged-baggage"],
  agreement: ["公開合約｜第 7 條退貨","Filed contract · Returns §7","https://www.sec.gov/Archives/edgar/data/1121785/000111650206000697/ex10-39.txt"],
  contingent: ["哈佛談判研究｜附條件協議","Harvard PON · Contingent agreements","https://www.pon.harvard.edu/daily/dealmaking-daily/contingent-contract/"],
  concessions: ["哈佛談判研究｜讓步與交換","Harvard PON · Concessions","https://www.pon.harvard.edu/daily/win-win-daily/four-strategies-for-making-concessions/"],
  channels: ["美國商務部｜銷售通路","US ITA · Sales channels","https://www.trade.gov/sales-channels"]
}
const notes = {
  WP: [
    [["發現色差先停貼，留下批號和已貼位置，方便比對。","Pause at a mismatch. Record roll numbers and where each strip was hung."],["施工指引依產品而異。停工留證不代表原廠有責。","Instructions vary by product. Pausing does not assign liability."],"install","quality"],
    [["依批號和鋪貼順序安排材料，先檢查視線連續的牆面。","Check run numbers and hanging sequence on walls seen together."],["先保公共區域是本案的調度選擇。替代花色仍待現場簽認。","Lobby priority is a case decision. Substitutes still need site approval."],"install"],
    [["把緊急處置、原因調查和費用授權分開記錄。","Separate immediate containment, root-cause investigation and spending authority."],["借用客訴處理與 8D 的部分步驟。誰先墊、誰賠仍看合約。","These are selected steps from complaint handling and 8D. The contract governs payment."],"claims","quality"],
    [["交換條件要寫明對方要做什麼、何時兌現。","Spell out what the other party will deliver and when."],["貸項與補助上限是本案試算，原有預算不算新增補償。","The credit and subsidy limits are scenario assumptions. Existing budgets add no compensation."],"concessions","contingent"],
    [["結果不確定時，可先約定事件發生後如何調整。","When outcomes are uncertain, agree in advance how to adjust for specific events."],["順延 60–90 天是談判提案。追回的遞延訂單在本案只計一次，代理權另議。","The 60–90 day extension is proposed. Recovered orders count once. Exclusivity is negotiated separately."],"contingent","batna"]
  ],
  LG: [
    [["先記錄受損位置與交接時間，再判斷哪一方應調查。","Record the damage and handover time before assigning the investigation."],["航空規則涉及託運期間的損害。旅客搭過飛機，不能單獨證明責任歸屬。","Airline guidance concerns checked baggage in custody. A flight alone does not establish responsibility."],"claims","baggage"],
    [["先確認零件與年款是否相容，並隔離可疑批次查原因。","Verify fit by model year and contain suspect lots while investigating."],["特定輪組只是例子。七件通報是本案警訊，沒有通用的七件停貨門檻。","The kit is an example. Seven reports trigger this exercise, not an industry stop rule."],"fit","quality"],
    [["逐件對回工單、原發票、退貨授權與已扣金額。","Match job records to invoices, return authorizations and prior deductions."],["通路合約各異。US$60 是本案假設工資，工單不等於扣款授權。","Retail terms vary. US$60 is assumed labour. A work order alone does not authorize a deduction."],"agreement","returns"],
    [["讓步前先談清楚交換條件，包括誰分送、誰安裝、誰回報。","Before conceding, agree who distributes, fits and reports on spares."],["免費備品的數量是試算。零支出也只限指定項目。","Free kit quantities are illustrative. A zero cost applies only to the stated items."],"concessions","channels"],
    [["先核對退貨定義、計價基準與是否允許另行扣款。","Verify the return definition, valuation basis and any additional deduction rights."],["通路實例不是統一規則。發票價上限是 Paul 的立場，折讓率仍待談。","Retail examples vary. The invoice cap is Paul’s position. Allowance rates remain open."],"returns","batna"]
  ],
  TL: [
    [["DDP 由賣方辦理進口及繳稅。買方願意回補多少，要另寫明。","Under DDP the seller clears the import and pays duty. Document any buyer reimbursement separately."],["9% 和 15% 是示範。請依組件、原產地及進口日核實稅則。","The 9% and 15% inputs are illustrative. Confirm classification, origin and entry date."],"icc","hts"],
    [["遠期外匯要對應金額和日期。先扣除同期間可抵銷的美元支出。","Match forwards to amounts and dates. Identify dollar outflows that offset receipts in the same window."],["3% 是 Paul 的重議條件，須另約基準和取價日。匯率為演練值。","Paul proposes a 3% review trigger. Agree on the benchmark and observation date. Rates are simulated."],"fx","forward"],
    [["核對逐件品項與組合，再比較報價。混合套組的歸類可能不同。","Compare the individual tools before comparing prices. Mixed sets can be classified differently."],["海關裁定只對應該案內容。未取得本套完整規格前不指定稅號。","The ruling concerns a specific set. No code is assigned to this kit without a full specification."],"sets","hts"],
    [["先比較可落實的替代訂單，再決定是否保留產能。","Compare executable alternatives before reserving capacity."],["68 櫃是買方年量假設，不是給你的訂單。服務分工須另議。","The 68 containers represent assumed annual buying, not your order. Service duties need separate terms."],"batna","channels"],
    [["帳期能讓買方向供應商取得資金。信用保障與週轉資金分開確認。","Trade credit lets buyers obtain financing from suppliers. Check credit protection separately from working capital."],["徵信不等於承保。保單或銀行文件須核對限額、效期、除外及請款條件。","A credit check is not coverage. Verify limits, expiry, exclusions and claim conditions."],"research","credit","finance"]
  ]
}

export function basis(topic,index,t){
  const [rule,scope,...keys]=notes[topic][index]
  const links=keys.map(key=>{
    const [zh,en,url]=sources[key]
    return `<a target="_blank" rel="noopener noreferrer" href="${url}">${t(zh,en)} ↗</a>`
  })
  return `<details class="basis">
    <summary>${t('看依據與適用範圍','Evidence and limits')}</summary>
    <p>${t(...rule)}</p><p><b>${t('本案界線','In this case')}</b>　${t(...scope)}</p>
    <div>${links.join('')}</div>
  </details>`
}
