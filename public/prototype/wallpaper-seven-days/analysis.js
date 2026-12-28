import {facts as f, review} from './model.js?v=auto'

export const usd=n=>'US$'+n.toLocaleString('en-US')
const cash=n=>'$'+n.toLocaleString('en-US')
const pc=n=>(100*n).toFixed(2).replace(/\.00$/,'')+'%'
export const roll=(n,t)=>n+t(' 卷',' rolls')

export function highlights(index,a,t){
  const {inventory:s,funds}=review(a)
  return [
    [[f.rolls,t('總卷數','Total rolls')],[s.hung,t('已上牆','Installed')],[f.remakeDays,t('重做天數','Rerun days')]],
    [[f.retain,t('可保留','Keep in place')],[f.clean,t('同色新料','Matching stock')],[f.local,t('候選替代','Alternative')]],
    [[cash(funds.total),t('搶修估價','Repair estimate')],[s.remove,t('需拆卷數','Rolls to strip')]],
    [[cash(f.materialOffer),t('材料提案','Materials offer')],[cash(funds.claim),t('另待協商','To negotiate')]],
    [[cash(f.target),t('年度目標','Annual target')],[cash(f.target-f.booked-f.pipeline),t('預估缺口','Forecast gap')]]
  ][index]
}

export function breakdown(index,a,t){
  const {inventory:s,funds}=review(a)
  const lines=[
    [],
    [[t('原批已上牆，可保留','Installed and usable'),roll(f.retain,t)],
      [t('已上牆，需拆除','Installed, remove'),roll(s.remove,t)],
      [t('未上牆，同色可用','Unused and matching'),roll(f.clean,t)],
      [t('未上牆，先隔離','Unused, quarantine'),roll(s.quarantine,t)]],
    [t('替代壁紙','Replacement paper'),t('拆除與重貼','Removal and installation'),t('緊急運輸','Rush freight'),t('額外工程協調','Site coordination')].map((k,i)=>[k,usd(f.costs[i])]),
    [[t('成本估價','Estimated cost'),usd(funds.total)],
      [t('材料部分另談，尚未入帳','Materials offer, not received'),usd(f.materialOffer)],
      [t('本輪協商基礎','Balance under discussion'),usd(funds.claim)]],
    [[t('品質事件 · 取消','Quality · cancelled'),usd(f.cancelled)],
      [t('品質事件 · 減量','Quality · reduced'),usd(f.reduced)],
      [t('品質事件 · 遞延','Quality · delayed'),usd(f.delayed)],
      [t('市場因素，不列入免責','Market · not excluded'),usd(f.market)]]
  ][index]
  return lines
}


// Material evidence and commercial assumptions remain distinct from Paul's words.
export function feedback(index,a,t){
  const [site,rooms,cost,offer,year]=a
  const {inventory:s,funds,terms:o,performance:y,evidence,recoveryPlan}=review(a)
  const units=n=>roll(n,t)
  const pair=(name,value)=>[name,value]
  const result=(label,value,reason,ai,rows=[],alert=false)=>({label,value,reason,ai,rows,alert})
  if(index===0){
    if(site.choice==='wait')return result(t('只等重做，至少晚','Minimum delay if you wait'),t('23 天','23 days'),
      t('30 天重做期比開幕倒數多 23 天，還沒計入運輸。','A 30-day rerun exceeds the seven days available, before freight.'),
      t('先把「查責任」和「找替代品」分給兩個人同步做。誰能在今天盤點當地庫存？','Run the defect investigation and the search for stock in parallel. Who can check local stock today?'),[],true)
    if(site.choice==='finish')return result(t('需要逐卷複查','Rolls to inspect'),units(s.hung),
      t('已貼 80 卷，再貼 40 卷。若問題持續，拆除範圍也會擴大。','80 installed plus 40 more. If the defect continues, more paper may need stripping.'),
      t('補拍照之前，外包裝是否已經丟了？先請工班把每一卷對回牆面。','Are the wrappers still available? Ask the crew to match each roll to its wall before photos are taken.'),[],true)
    return result(t('暫停施工，未貼部分','Remaining stock on hold'),units(f.rolls-s.hung),
      t('先保留每一卷的包裝與批號。你可以阻止問題擴大，還不能斷定是原廠瑕疵。','Preserve the wrappers and batch codes. The pause limits exposure but does not establish a factory defect.'),
      t('若只是膠水還沒乾呢？標記施工方向、牆況與時間，等乾透後在同一光源下複查。','Could the adhesive still be wet? Record direction, wall condition and time, then recheck under the same light once dry.'))
  }
  if(index===1){
    const text=rooms.choice==='rooms'?t('客房齊料，公區仍缺 140 卷。同一面牆不能直接換色。','The rooms are covered, but public areas are 140 rolls short. Keep one shade per wall.'):
      rooms.choice==='remake'?t('仍需等原廠 30 天，超過開幕期限。','The 30-day rerun misses opening.'):
      rooms.signed?t('公區全用原色。客房 160 卷原色、140 卷替代，分區施工。','Original shade throughout public areas. Separate guest zones use 160 original and 140 substitute rolls.'):
      t('公區已配齊。相近色尚未簽認，不能先算進客房。','Public areas are covered. Until sign-off the alternative cannot count toward guest rooms.')
    return result(t('用料缺口','Material shortfall'),units(s.short),text,
      s.short?t('先問設計師能否把相近色集中到獨立樓層，並請業主共同確認實樣。','Can the designer isolate the alternative on one floor and obtain the owner’s sign-off on a physical sample?'):
        t('數量已平。請工班再確認拆貼、乾燥和驗收能否排進剩下的時間。','Volumes balance. Can the crew fit removal, drying and inspection into the remaining time?'),[],s.short>0)
  }
  if(index===2){
    const support=cost.help==='site'?t('請原廠派員到場','Request a factory visit'):t('請原廠遠端會診','Request video support')
    return result(t('我方擬先墊付','Proposed advance'),usd(funds.advance),
      recoveryPlan?t('用料與墊款都有安排，仍須確認現場工期。','Materials and funding are covered in this plan. Confirm timing on site.'):
        t(`還缺 ${units(s.short)}，另有 ${usd(funds.unfunded)} 未安排資金。不能承諾開幕日。`,
          `${units(s.short)} unallocated and ${usd(funds.unfunded)} unfunded. Opening remains at risk.`),
      !evidence?t('補齊牆面與批號對照、書面費用授權和工班憑證。沒有當時的紀錄，請如實註記缺口。','Gather wall-to-batch photos, written spending authority and contractor receipts. Flag missing records honestly.'):
        t('把發票與原代理合約逐筆對照。請原廠品保或研發確認根因與處置，不讓技術紀錄代替賠償承諾。','Match invoices to the original agreement. Ask factory quality or R&D to confirm cause and remedy separately from compensation.'),
      [pair(t('技術支援 · 擬申請','Support request'),support),pair(t('追償文件','Claim evidence'),evidence?t('模擬備齊，待審','Assembled for review'):t('仍待補件','Incomplete'))],!recoveryPlan||!evidence)
  }
  if(index===3){
    const support=offer.choice==='support'
    const value=support?o.marketing:o.direct
    const msg=support?t('只計額外預算與可核銷的既定支出兩者較低者。這是可能省下的支出，不當作已收款。','Use the lesser of added budget and eligible planned spending. Potential savings are separate from receipts.'):
      offer.choice==='credit'? (o.unused
        ?t(`下月可抵 ${usd(o.applied)}，餘額 ${usd(o.unused)} 待協商。`,`Apply ${usd(o.applied)} next month. Terms for the remaining ${usd(o.unused)} are open.`)
        :t(`下月貨款足以抵扣全額 ${usd(o.applied)}。請財務核對發票與抵扣條件。`,`Next month’s invoice covers the full ${usd(o.applied)}. Have finance verify the invoice and terms.`)):
      t('留意付款日與和解範圍，別把口頭提議列為實收。','Confirm the payment date and scope of settlement before recording cash.')
    const challenge=o.unused
      ?t(`Paul 的案例有足額訂單。你下月只能抵 ${usd(o.applied)}，剩下 ${usd(o.unused)} 何時到期？能否展期或改付現金？`,
        `Paul had a confirmed order large enough to use the full credit. You can apply ${usd(o.applied)} next month. When does the remaining ${usd(o.unused)} expire? Could the mill extend it or pay cash?`)
      :offer.choice==='cash'
      ?t('下月貨款足夠抵扣，選現金就少了 US$2,000。對方願意多快付款？','With a full invoice to offset, cash gives up US$2,000. How soon would the mill actually pay?')
      :offer.choice==='credit'
      ?t('原廠有沒有另設最低採購量？若下月訂單取消，貸項還能用多久？','Does the mill require a minimum purchase? If the order falls through, how long is the credit valid?')
      :o.marketing>o.applied?t('補助額度比可抵貨款高。誰先墊款，哪些憑證能核銷，何時收回？','Support exceeds usable credit. Who advances cash, which receipts qualify, and when is reimbursement due?'):
        t('若是把原本就有的年度預算改名，你實際多拿到多少？','How much extra do you receive if the mill simply relabels your existing budget?')
    return result(support?t('新增可用補助上限','Potential extra support'):t('可直接補償或抵扣','Potential direct recovery'),usd(value),msg,
      challenge,
      [pair(t('現金提案','Cash offer'),usd(f.cash)),pair(t('下期可抵貨款','Credit usable next period'),usd(o.applied)),
        pair(t('新增可核銷上限','Extra eligible support'),usd(o.marketing)),
        pair(t('未由現金或貸項覆蓋','Not covered by cash or credit'),usd(o.gap))],value<funds.claim)
  }
  const extension=year.choice==='extend'
  const explanation=extension && y.deferred && !y.fresh
    ?t(`沒有新增採購，順延 60、75 或 90 天都是 ${pc(y.rate)}。追回多少遞延訂單，考核加回就減少多少。`,
      `Without new purchases, 60, 75 and 90 days all give ${pc(y.rate)}. Each dollar recovered reduces the allowance by a dollar.`)
    :''
  const status=y.gap
    ?t(`距考核門檻仍差 ${usd(y.gap)}。請另談獎金與獨家代理權。`,`Still ${usd(y.gap)} short. Negotiate bonus and exclusivity separately.`)
    :t('依提案剛好達標。原廠仍須書面確認獎金與獨家代理權。','Target met under the proposal. The mill must still confirm the bonus and exclusive rights in writing.')
  const challenge=!extension
    ?t('請先剔除市場因素 US$50,000。若遞延訂單回流，要在事件清單逐筆沖回。','Exclude US$50,000 of market effects. Reverse delayed orders individually if recovered.')
    :!y.deferred
    ?t('遞延單尚未列入考核加回。哪些訂單有書面證據，能證明延後是品質事件造成的？','Delayed orders are outside the allowance. Which records link the delays to the quality issue?')
    :y.fresh
    ?t(`追回的 ${usd(y.recovered)} 已從加回額扣除。哪幾筆訂單能證明另外 ${usd(y.fresh)} 是新增採購？`,
      `The allowance already excludes ${usd(y.recovered)} in recovered orders. Which orders support the extra ${usd(y.fresh)} in new purchases?`)
    :t('哪些訂單能補上缺口？原廠補償不能當成新增採購。','Which new orders could close the gap? Compensation does not count as a purchase.')
  return result(t('試算達標率','Illustrative attainment'),pc(y.rate),
    [explanation,status].filter(Boolean).join(' '),challenge,[],y.gap>0)
}
