// A perspective on the same deal, separate from the visitor's decisions and Paul's account.
const labels=[['工廠','Factory'],['貿易商','Trader'],['品牌商','Brand']]
const wallpaper=[
 [
  ['拿留樣對批號，先查同批貨是否也有色差。','Match the lot to retained samples and check other rolls from that run.'],
  ['請工班停貼留證，同時向原廠查可補貨時間。','Pause installation, preserve evidence and ask the mill for a replacement date.'],
  ['拿原核准色樣到現場，在飯店實際燈光下比對。','Compare the approved swatch under the hotel’s actual lighting.']
 ],[
  ['盤點同批餘料，再確認重印能否趕上工期。','Count matching stock and check the earliest possible reprint.'],
  ['先保公共區域，替代花色請設計師和業主簽認。','Protect public areas and get designer and owner approval for substitutions.'],
  ['換花色前，先看相鄰牆面和房型能否維持同一套設計。','Check continuity across adjoining walls and room types before changing patterns.']
 ],[
  ['派品保查根因，技術支援和賠償授權分開。','Send quality staff to investigate. Keep technical support separate from authority to settle.'],
  ['先拿書面估價再墊款，留好工單向原廠追償。','Get a written estimate before advancing funds. Retain work orders for recovery.'],
  ['確認誰能核准對客補救，再跟代工廠分清重製責任。','Confirm authority for customer remedies and agree who funds remakes with the mill.']
 ],[
  ['核對不良批次與返工憑證，再決定貸項範圍。','Check affected lots and rework records before issuing credit.'],
  ['下張發票能抵多少？確認有訂單才談貸項。','Check the next confirmed invoice before accepting credit.'],
  ['原有推廣預算不能再算一次，另問補助能否抵實際修復支出。','Separate existing promotion funds from reimbursement for actual remediation.']
 ],[
  ['對照客訴和排產紀錄，查哪些訂單確因品質延後。','Match claims to production records to identify delays caused by defects.'],
  ['排除市場因素，追回的訂單不能再列入考核加回。','Separate market effects and reverse recovered orders out of the allowance.'],
  ['保留通路前，先談下一批驗色標準和改善期限。','Before renewing distribution rights, agree colour checks and corrective deadlines.']
 ]]
const luggage=[
 [
  ['先核對輪座、固定孔與批號，確認能否安全換輪。','Check the mount, attachment points and lot before clearing a wheel repair.'],
  ['先問誰有現貨，救急費用和最終責任分開談。','Find local stock and negotiate emergency costs separately from liability.'],
  ['對照保固範圍與設計規格，確認能給顧客什麼承諾。','Check warranty coverage and design specifications before promising a remedy.']
 ],[
  ['七件通報是否用了同一批輪座？先隔離再追查。','Do the reports share a mount batch? Isolate suspect stock and trace it.'],
  ['先查 35 美元包到哪一步，額外費用要另行確認。','Confirm what the $35 covers and require approval for extras.'],
  ['能否沿用原設計？替代件要先核對相容性與耐用度。','Check compatibility and durability before approving a substitute part.']
 ],[
  ['核對退回樣品與製程紀錄，再判定哪些維修由工廠負擔。','Check returned units and process records before accepting repair costs.'],
  ['逐張勾稽工單與扣款單，避免墊款後再被扣一次。','Match job IDs to debit notes so advances are not deducted twice.'],
  ['核對服務站費率及保固範圍，分清顧客補救與供應商追償。','Verify service rates and warranty coverage separately from supplier recovery.']
 ],[
  ['用故障紀錄估備輪量，先算良率和備品成本再答應免費供應。','Use failure records to size the spare lot and cost it before offering free kits.'],
  ['用四倍訂量談免費備品，換對方承接當地服務。','Use the larger order to negotiate free kits in exchange for local service.'],
  ['哪些輪組能跨款共用？設計標準化能減少長期備料。','Which models can share a wheel assembly to reduce spare stock?']
 ],[
  ['只把可追溯的製造問題送核，另訂停線和復運條件。','Trace production defects and define when to stop and release shipments.'],
  ['先查扣款權，再談發票上限與折讓是否互斥。','Check deduction authority before agreeing a cap or an exclusive allowance.'],
  ['分開看品牌對客保固和向工廠追償，別把兩份責任混在一起。','Separate what the brand owes its customers from what it can recover from the factory.']
 ]]
export function sellerNote(topic,act,role,t){
 const rows=topic==='luggage'?luggage:wallpaper
 return t(...labels[role])+' · '+t(...rows[act][role])
}
export function sellerView(topic,act,role,t){
 return `<div class="seller-view">
  <b>${t('換個位置看，先確認什麼？','What would you check in this role?')}</b>
  <div class="chips">${labels.map((pair,k)=>`<button type="button" data-seller="${k}" aria-pressed="${role===k}">${t(...pair)}</button>`).join('')}</div>
  <p aria-live="polite">${sellerNote(topic,act,role,t)}</p>
 </div>`
}
