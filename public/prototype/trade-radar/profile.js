export function profile(lead,zh,reply){
  const t=(cn,en)=>zh?cn:en
  const replies={
    none:[t('尚未回覆','No reply'),t('目前只有型錄和同業名錄。誰下單、誰批樣，都還不清楚。','Only catalogue and directory evidence. The buyer and sample approver are unknown.')],
    local:[t('本地加印','Local print'),t('「我們只接加印，背包由客戶指定的本地供應商提供。」','“We only print. The client’s local supplier provides the bags.”')],
    direct:[t('可海外直採','Direct sourcing'),t('「採購組可向海外新廠試訂 100 件。請寄一款現貨，兩週後由品類主管評樣。」','“Our team can trial 100 units from a new overseas factory. Our category manager reviews one stock sample in two weeks.”')]
  }
  return `<details class="fo-profile">
    <summary>${t('AI 客戶畫像','AI buyer profile')} · ${lead.name}<span>${t('合成示範','Demo')}</span></summary>
    <div class="fo-facts">
      <p>${t('新加坡 · 禮贈品經銷 · 示範規模','Singapore · Gift distributor · Sample size band')} ${lead.size} ${t('人','staff')}</p>
      <b>${t('資料能支持什麼？','What the records support')}</b>
      ${lead.evidence.map((source,i)=>`<p><strong>0${i+1}　${source.label[zh?1:0]}</strong> · ${source.ref.endsWith('/catalogue')?t('有可加印標誌的筆電背包。','Lists laptop bags with logo printing.'):t('提供經銷服務。','Lists distribution services.')}</p>`).join('')}
      <b>${t('AI 推論 · 兩種可能','AI interpretation · Two possibilities')}</b>
      <p>${t('可能直接採購整批背包，也可能只替客戶的現貨加印。兩者都能展示同一份型錄。','They may buy finished bags or just print on a client’s stock. Either business can show the same catalogue.')}</p>
      <b>${t('接洽前還要核對','Verify before committing')}</b>
      <p>${t('登記主體與下單公司是否一致？有無同類進口紀錄？付款信用、預算與新廠准入都待核。','Match the registered entity to the ordering party. Check comparable imports, credit, budget and vendor approval.')}</p>
      <small>${t('預製畫像，無即時徵信。下方回覆皆為模擬。','Prewritten profile. No live credit check. Replies below are simulated.')}</small>
    </div>
  </details>
  <fieldset class="fo-replies"><legend>${t('如果採購這樣回覆 · 模擬','Simulate a buyer reply')}</legend>
    ${Object.entries(replies).map(([k,[label]])=>`<button data-reply="${k}" aria-pressed="${reply===k}">${label}</button>`).join('')}
  </fieldset>
  <p class="fo-reply">${replies[reply][1]}</p>`
}

export function advice(host,zh,cents){
  const t=(cn,en)=>zh?cn:en
  const reply=host.querySelector('[data-reply][aria-pressed=true]').dataset.reply
  const moq=host.querySelector('[data-case][aria-pressed=true]').dataset.case
  const kind=host.querySelector('[data-kind][aria-pressed=true]').dataset.kind
  const asks={
    none:t('先確認誰能向海外新廠下單。運費到付或願付樣費，都不能代替採購授權。','Ask who can buy from a new overseas factory. Paying courier or sample fees does not establish authority.'),
    local:t('暫緩寄樣。請窗口引介指定供應商或真正選品的人，保留加印合作的可能。','Hold the sample. Ask for an introduction to the nominated supplier or category buyer. Keep the printing contact.'),
    direct:moq==='500'?t('先談數量。客戶只提到 100 件，工廠 500 件起。先確認能否合併需求，再排樣。','Resolve the gap first. The buyer mentioned 100 units, below the 500 minimum. Can they pool orders?'):
      kind==='custom'?t('只要求現貨，先不占打樣排程。確認規格、批樣期限與改樣費，再評估開版。','The request is for stock. Hold production time until specs, deadline and revision fees are agreed.'):
      kind==='series'?t('買方只要一款。先請對方圈選代表款，整套免費寄送的必要性還沒成立。','The buyer asked for one style. Shortlist one before offering a free set.'):
      t('可考慮一件現貨。先核實採購身分、收件地址和評樣日能否趕上。可試訂仍非正式訂單。','Consider one stock sample. Check identity, delivery address and review deadline. A possible trial is not a PO.')
  }
  const days=host.querySelector('[data-fee=days]')?.valueAsNumber
  const budget=host.querySelector('[data-fee=budget]').valueAsNumber
  const cap=host.querySelector('[data-fee=capacity]').valueAsNumber
  const gaps=[]
  if(cents===null)gaps.push(t('請先檢查金額、數量和天數。','Check amounts, quantities and days.'))
  else {
    const over=cents-Math.round(budget*100)
    if(over>0)gaps.push(t(`超出預算 US$${(over/100).toFixed(2)}，先談分攤費用。`,`US$${(over/100).toFixed(2)} over budget. Negotiate cost sharing first. `))
    if(days>cap)gaps.push(t(`超出排程 ${days-cap} 天，先提供電子稿。`,`${days-cap} working days over capacity. Offer a digital proof. `))
  }
  const result=gaps.join('')||t('在你設定的投入上限內。','Within your limits. ')
  const reason=asks[reply]
  host.querySelector('.fo-advice').textContent=reason
  host.querySelector('.fo-review').textContent=result+(gaps.length?t(' 暫緩承諾。',' Hold off on committing. '):'')+(gaps.length&&kind==='one'&&reply==='direct'&&moq==='100'?t('先和買方確認是否能分攤，並核實批樣人。','Verify the approver and cost sharing first.'):reason)
  const exception=host.querySelector('input[name=exception]:checked')?.value
  const rule={
    firm:t('遇到制度不付樣費的連鎖客戶，先提供電子稿，實樣維持收費。','For chains unable to pay sample fees, offer a digital proof first and retain physical sample charges.'),
    loan:t('遇到制度不付樣費的連鎖客戶，可提議借出一件。先確認歸還日、往返運費及損壞責任，等我核准。','For chains unable to pay sample fees, propose one loan sample. Check return date, round-trip freight and damage liability before seeking my approval.'),
    review:t('遇到制度不付樣費的連鎖客戶，列明評選日期、訂量依據、成本與機會成本，交主管核准例外。','For chains unable to pay sample fees, document review date, volume evidence, cost and displaced work for management approval.')
  }[exception]
  const brief=host.querySelector('[data-case=brief]')
  brief.disabled=cents===null
  brief.textContent=t('複製我的 AI 協作指令','Copy my AI brief')
  const area=host.querySelector('.fo-prompt')
  area.value=cents===null?'':t(
    `請協助審查海外客戶的寄樣要求。先分開可查證事實、推論和未知，核實採購權、預計訂量、批樣人及日期。比較單件、整套免費與客規樣，分列樣品成本、我方運費、已收費及日後可能抵扣的金額。工廠起訂量 ${moq} 件。我方每案最多先墊 US$${budget}，打樣最多 ${cap} 個工作天。任一超限，先提出替代方案。列出最能改變建議的一個問題和反證。資料不足就標待查，最後由我決定，不代寄信或排樣。`,
    `Review an overseas sample request. Separate supported facts, hypotheses and unknowns. Verify buying authority, expected volume, sample approver and review date. Compare one stock sample, a free set and a custom prototype. Separate cost, seller freight, fees received and future credits. Factory MOQ: ${moq}. Limit my outlay to US$${budget} and prototype lead time to ${cap} working days. If either limit is exceeded, propose alternatives. Give the one question and counterevidence that could change the recommendation. Flag missing facts. Leave the decision to me. Do not contact anyone or schedule work.`)
  if(rule&&area.value)area.value+='\n'+rule
}
