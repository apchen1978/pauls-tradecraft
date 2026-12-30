// Illustration only. Finance the excess over cash on hand, not the entire order.
// Preserve the ledger's same-day pay-before-collect convention for peak draw.
// Only balances carried to the following day accrue simple interest.
export function funding(m,cash,apr,deposit=0,transfer=0,internalRate=null){
  let balance=m.sales*deposit/100, peak=0, area=0, days=0, previous=0
  let internalArea=0
  const points=[]
  for(const e of m.flows){
    const need=Math.max(0,-balance-cash)
    const internal=Math.min(need,transfer)
    const drawn=need-internal
    const span=e.day-previous
    internalArea+=internal*span
    if(drawn>1e-7){area+=span*drawn;days+=span}
    balance+=e.kind==='in'?e.n*(1-deposit/100):e.n
    previous=e.day
    peak=Math.max(peak,-balance)
    points.push({day:e.day,amount:Math.max(0,-balance)})
  }
  const interest=area*apr/36500
  const shortfall=Math.max(0,peak-cash)
  const used=Math.min(transfer,shortfall)
  const bank=Math.max(0,shortfall-used)
  const internalCost=internalArea===0?0:internalRate===null?null:internalArea*internalRate/36500
  const after=internalCost===null?null:m.net-interest-internalCost
  return {peak,shortfall,used,bank,days,interest,internalCost,after,points}
}

// Smallest tenth of a percentage point whose full cash schedule fits.
export function minimumDeposit(m,cash){
  let lo=0,hi=1000
  while(lo<hi){
    const mid=Math.floor((lo+hi)/2)
    if(funding(m,cash,0,mid/10).shortfall<1e-7)hi=mid
    else lo=mid+1
  }
  return funding(m,cash,0,lo/10).shortfall<1e-7?lo/10:null
}

let drawn='',due=false,watch
export function treasury(m,limit,goal,en,held,terms){
  const host=document.getElementById('treasury')
  const t=(cn,english)=>en?english:cn
  const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})
  const defaults=[limit,2.236,30,30,0,'']
  const field=(id,label,value,max,step,optional=false)=>{
    const percent=max===100
    return `<label>${label}<span class="fd-field${percent?' fd-field-percent':''}"><input type="number" id="fund-${id}" inputmode="decimal" min="0" max="${max}" ${optional?'':'required'} step="${step}" value="${value}">${percent?'<span class="fd-unit" aria-hidden="true">%</span>':''}</span></label>`
  }
  if(host.dataset.lang!==String(en)){
    const prior=Array.from(host.querySelectorAll('input'),el=>el.value)
    const old=host.querySelector('details')?.open
    host.dataset.lang=String(en)
    host.innerHTML=`<details ${old??matchMedia('(min-width:1050px)').matches?'open':''}>
      <summary>
        <span>${t('主管決策台','Management desk')} <span class="fd-currency">· USD</span></span>
        <strong id="fund-status"></strong>
        <span class="fd-toggle">
          <span class="fd-expand">${t('點開試算','Expand')}</span>
          <span class="fd-collapse">${t('收合','Collapse')}</span>
        </span>
      </summary>
      <div class="fd-body">
      <p class="fd-role">${t('公司策略參考 · 業務提案 → 財務覆核 → 主管核決','Strategy review · Sales proposes → Finance checks → Management decides')}</p>
      <p id="fund-basis"></p>
      <div class="fd-inputs">${field('cash',t('可動用自有資金','Cash available'),limit,10000000,1)}${field('apr',t('短借年息 %','Loan APR %'),2.236,100,.001)}${field('deposit',t('試談預付 %','Ask upfront %'),30,100,.1)}</div>
      <div class="fd-inputs fd-policy">
      ${field('floor',t('預付底線 %','Min. deposit %'),30,100,.1)}
      ${field('transfer',t('可內調資金','Internal pool'),0,10000000,1)}
      ${field('internal',t('內調年率 %','Internal APR %'),'',100,.001,true)}</div>
      <p class="fd-assume">${t('底線為示範公司內規，可修改。內調年率留空表示成本待核。','Illustrative company policy. Leave internal rate blank if unknown.')}</p>
      <div class="fd-actions"><button type="button" id="fund-reset">${t('重置','Reset')}</button><button type="button" id="fund-apply">${t('確認試算','Confirm calculation')}</button></div>
      <p id="fund-feedback" role="status"></p>
      <div id="fund-results" aria-live="polite"></div>
      <details class="fd-source"><summary>${t('利率來源與計算方式','Rate source and calculation')}</summary>
        <p><a target="_blank" rel="noopener" href="https://www.cbc.gov.tw/tw/cp-302-194209-e9729-1.html">${t('台灣央行 · 2026 年 10 月附表 ↗','Taiwan central bank · Oct 2026 table ↗')}</a></p>
        <p>${t('五大銀行新承做週轉金貸款年息 2.236%，為新台幣統計。美元訂單僅作等值敏感度試算，請換成實際融資利率。不是銀行報價或授信承諾。','The 2.236% working capital benchmark covers new TWD loans at five banks. This USD illustration holds currency values constant. Enter your actual borrowing rate. No credit approval or bank quote is implied.')}</p>
        <p>${t('先用本案自有資金，再從可內調額度動用，剩餘缺口才試算短借。內調成本按同一日數基礎計算，原有資金未計機會成本。逐日按日終借款餘額 × 年息 ÷ 365 單利計算。同日先付再收可能仍需日間額度。假設預付款在首批出貨前收齊，各批尾款按比例扣回。最低比例以 0.1% 為一檔。未計匯差、銀行費用、稅及固定費用。','Use allocated cash, then internal funds, then borrow the residual. Apply the same day basis to internal funds. No opportunity cost on allocated cash. Simple interest on overnight balances uses actual days / 365. Same-day payments precede receipts and may need intraday credit. Assume a deposit before shipment and a proportional deduction from each receipt. Deposit threshold uses 0.1% increments. Excludes FX, fees, tax and overhead.')}</p>
      </details></div></details>`
    host.querySelectorAll('input').forEach((el,i)=>{if(prior[i]!==undefined)el.value=prior[i]})
  }
  const [cash,apr,deposit,floor,transfer,internal]=host.querySelectorAll('input')
  const status=host.querySelector('#fund-status'),results=host.querySelector('#fund-results')
  host.querySelector('#fund-basis').textContent=(held?t('暫緩中 · 以下假設照簽','On hold · If signed'):terms)+' · '+t('獨立試算，不改原案門檻','Scenario only. Original limits unchanged.')
  function draw(){
    if(![cash,apr,deposit,floor,transfer,internal].every(x=>x.validity.valid)){
      status.textContent=t('檢查輸入','Check inputs')
      results.textContent=t('請輸入有效金額，百分比介於 0 和 100。','Enter valid cash and percentages from 0 to 100.')
      return
    }
    const c=cash.valueAsNumber,r=apr.valueAsNumber,d=deposit.valueAsNumber
    const pool=transfer.valueAsNumber, hurdle=floor.valueAsNumber
    const inside=internal.value===''?null:internal.valueAsNumber
    const a=funding(m,c,r,0,pool,inside),b=funding(m,c,r,d,pool,inside)
    const dollars=x=>x===null?t('待核','Pending'):money(x)
    const margin=v=>v.after===null?t('待核','Pending'):(100*v.after/m.sales).toFixed(2)+'%'
    const base=funding(m,c,r)
    const escalate=d<hurdle
    const proposed=Math.max(hurdle,d,minimumDeposit(m,c+pool)??0)
    const authority=escalate?t('低於預付底線，業務不得自行簽約。請改談或提報例外。','Below the deposit floor. Sales must renegotiate or request an exception.'):
      t('試談比例符合預付底線，仍須確認書面條件與資金來源。','The proposed deposit meets the floor. Confirm written terms and available funds.')
    const finance=b.bank>0?t(`請核實短借額度 ${money(b.bank)}、幣別、費率與可動用日。`,`Check ${money(b.bank)} in credit, currency, fees and draw date.`):
      b.used>0?t(`需調度 ${money(b.used)}。先確認是否排擠薪資、備料與其他已承諾支出。`,`Reserve ${money(b.used)} internally. Check payroll and committed purchases first.`):
      t('試談情境不需額外資金。先確認預付款入帳，再安排出貨。','No extra funding in this scenario. Verify receipts before shipment.')
    const decision=b.after===null?t('內調成本未定，先請財務補齊。','Request the internal rate before deciding.'):
      b.after<goal?t('扣資金成本後低於示範目標，優先重談價格。','Below the illustrative target after funding costs. Revisit the price.'):
      t('扣資金成本後仍達示範目標，可送審。須由有權主管核決。','The modeled contribution meets target. Refer for management review.')
    const memo=[terms,t(`試談預付 ${d}%，內規 ${hurdle}%。`,`Proposed deposit ${d}%, policy ${hurdle}%.`),authority,
      t(`預計內調 ${money(b.used)}，短借 ${money(b.bank)}，估息 ${money(b.interest)}，內調成本 ${dollars(b.internalCost)}，調整後邊際貢獻率 ${margin(b)}。`,`Internal ${money(b.used)}, loan ${money(b.bank)}, interest ${money(b.interest)}, internal cost ${dollars(b.internalCost)}, adjusted contribution ${margin(b)}.`),
      finance,decision,t('僅供策略討論，未核准。','For discussion only. Not approved.')].join('\n')
    const minimum=minimumDeposit(m,c)
    // Step curves preserve exact event-day balances rather than inventing gradual cash moves.
    const maxNeed=Math.max(1,c,a.peak,b.peak),end=Math.max(1,m.flows.at(-1)?.day??1)
    const power=10**Math.floor(Math.log10(maxNeed))
    const hi=([1,1.5,2,2.5,3,4,5,6,8,10].find(n=>n*power>=maxNeed)??10)*power
    const x=day=>+(38+294*day/end).toFixed(2)
    const y=n=>+(130-116*n/hi).toFixed(2)
    const path=v=>v.points.reduce((s,p)=>s+' H'+x(p.day)+' V'+y(p.amount),'M38 130')+' H332'
    const tick=n=>n>=1000000?'$'+(n/1000000).toLocaleString('en-US',{maximumFractionDigits:2})+'m':n>=1000?'$'+(n/1000).toLocaleString('en-US',{maximumFractionDigits:2})+'k':money(n)
    const peakPoint=v=>v.points.find(p=>p.amount===v.peak)
    const marker=(v,cls)=>{const p=peakPoint(v);return p&&v.peak>0?`<circle class="${cls}" cx="${x(p.day)}" cy="${y(p.amount)}" r="3.3"><title>${t('第 '+p.day+' 天','Day '+p.day)} · ${money(p.amount)}</title></circle>`:''}
    const grid=[hi,hi/2,0].map(n=>`<path class="fd-chart-grid" d="M38 ${y(n)} H332"/><text class="fd-chart-tick" x="32" y="${y(n)+3}" text-anchor="end">${tick(n)}</text>`).join('')
    // What lies above the cash available has to come from somewhere else: same red as the water in tide.js.
    const over=a.shortfall>0?`<clipPath id="fd-over"><rect x="38" y="0" width="294" height="${y(c)}"/></clipPath>`:''
    const gap=a.shortfall>0?`<path class="fd-chart-over" clip-path="url(#fd-over)" d="${path(a)} V130 H38 Z"/>`:''
    // The picture runs in once for each new shape, and only when it is in front of the visitor:
    // on a phone the desk is folded, so it waits until it is opened and scrolled to.
    const shape=path(a)+path(b)+hi+c
    if(shape!==drawn)due=true
    drawn=shape
    const wait=due?' is-due':''
    const dayLabel=t('第 '+end+' 天','Day '+end)
    const hasIntermediateChange=v=>v.points.some((p,i)=>p.day>0&&p.day<end&&p.amount!==(v.points[i-1]?.amount??0))
    const showTimeline=hasIntermediateChange(a)||hasIntermediateChange(b)
    const pct=n=>Math.max(0,Math.min(100,100*n/maxNeed)).toFixed(2)
    const peakBar=(label,v,cls)=>`<div class="fd-peak-row" aria-label="${label} · ${money(v.peak)}"><span>${label}</span><svg class="fd-peak-track" viewBox="0 0 100 15" preserveAspectRatio="none" aria-hidden="true"><rect class="fd-track-bg" width="100" height="9" y="3" rx="1.5"/><g class="fd-run"><rect class="${cls}" width="${pct(v.peak)}" height="9" y="3" rx="1.5"/>${v.shortfall>0?`<rect class="fd-chart-over" x="${pct(c)}" width="${(pct(v.peak)-pct(c)).toFixed(2)}" height="9" y="3"/>`:''}</g><line class="fd-peak-limit" x1="${pct(c)}" x2="${pct(c)}" y1="0" y2="15" vector-effect="non-scaling-stroke"/></svg></div>`
    const fundingCost=v=>v.internalCost===null?null:v.interest+v.internalCost
    const costs=[fundingCost(a),fundingCost(b)]
    const costMax=Math.max(1,...costs.map(v=>v??0))
    const costRow=(label,value,cls)=>`<div class="fd-cost-row"><span>${label}</span><b>${dollars(value)}</b><svg class="fd-cost-track" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect class="fd-track-bg" width="100" height="6" rx="1.5"/>${value===null?'':`<rect class="${cls}" width="${Math.min(100,value/costMax*100).toFixed(2)}" height="6" rx="1.5"/>`}</svg></div>`
    const eventPoints=(v,cls)=>v.points.map(p=>`<circle class="${cls}" cx="${x(p.day)}" cy="${y(p.amount)}" r="2.3"><title>${t('第 '+p.day+' 天','Day '+p.day)} · ${money(p.amount)}</title></circle>`).join('')
    const position=v=>{
      const cents=Math.round((c-v.peak)*100)
      if(!cents) return t('剛好足夠','Exactly covered')
      return (cents<0?t('缺口 ','Gap '):t('餘裕 ','Surplus '))+money(Math.abs(cents)/100)
    }
    status.textContent=t('原案 ','Original ')+position(a)
    const row=(label,x,z)=>`<tr><th scope="row">${label}</th><td>${x}</td><td>${z}</td></tr>`
    results.innerHTML=`${hurdle>0?`<div class="fd-stop">${t("原案免訂金，低於內規。業務須先提報。","Original offer has no deposit. Escalate before signing.")}</div>`:""}<section class="fd-chart-panel" aria-labelledby="fund-chart-title">
      <h3 id="fund-chart-title">${showTimeline?t('墊款走勢','Funding over time'):t('最高墊款與自有資金','Peak funding vs. available cash')}</h3>
      <div class="fd-key"><span><i class="fd-dot fd-dot-current" aria-hidden="true"></i>${t('原條件最高墊款','Current peak')}<b>${money(a.peak)}</b><strong class="fd-balance">${position(a)}</strong></span><span><i class="fd-dot fd-dot-proposed" aria-hidden="true"></i>${t('試談預付 '+d+'% 最高墊款','Proposed '+d+'% peak')}<b>${money(b.peak)}</b><strong class="fd-balance">${position(b)}</strong></span></div>
      <p class="fd-assumption">${t('以自有資金 '+money(c)+' 比較，未計內調或短借。試談預付尚未承諾。','Against '+money(c)+' cash before transfers or loans. The proposed deposit is not agreed.')}</p>
      <p class="fd-peak-insight">${b.peak<a.peak?t('最高墊款減少 '+money(a.peak-b.peak),'Peak funding reduced by '+money(a.peak-b.peak)):t('最高墊款與原條件相同。','Peak funding unchanged.')}</p>
      <div class="fd-chart-cash"><i aria-hidden="true"></i>${t('自有資金','Cash available')} · ${money(c)}</div>
      ${showTimeline?`<svg class="fd-chart${wait}" viewBox="0 0 342 154" role="img" aria-label="${t('墊款隨時間變化，越高代表墊款越多；原條件最高墊款 ','Funding over time: higher means more funding; current peak ')}${money(a.peak)} · ${t('試談預付最高墊款 ','Deposit peak ')}${money(b.peak)}">
        <defs>
          <linearGradient id="fd-current-fill" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0" stop-color="#ffc584" stop-opacity=".32"/><stop offset="1" stop-color="#ffc584" stop-opacity=".03"/></linearGradient>
          <linearGradient id="fd-proposed-fill" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0" stop-color="#63ded0" stop-opacity=".28"/><stop offset="1" stop-color="#63ded0" stop-opacity=".03"/></linearGradient>
          ${over}
        </defs>
        ${grid}
        <g class="fd-run">
        <path fill="url(#fd-current-fill)" d="${path(a)} V130 H38 Z"/>
        <path fill="url(#fd-proposed-fill)" d="${path(b)} V130 H38 Z"/>
        ${gap}</g>
        <path class="fd-chart-limit" d="M38 ${y(c)} H332"/>
        <g class="fd-run"><path class="fd-path-current" d="${path(a)}"/><path class="fd-path-proposed" d="${path(b)}"/>
        ${eventPoints(a,'fd-peak-current')}${eventPoints(b,'fd-peak-proposed')}
        ${marker(a,'fd-peak-current')}${marker(b,'fd-peak-proposed')}</g>
        <text class="fd-chart-tick" x="38" y="148">${t('裝船日','Shipment')}</text>
        <text class="fd-chart-tick" x="332" y="148" text-anchor="end">${dayLabel}</text>
      </svg><p class="fd-chart-note">${t('線越高，墊款越多；於實際收付款日升降。','Higher means more funding; the line changes on cash movement days.')}</p>`:`<div class="fd-peak-bars${wait}">
        ${peakBar(t('原條件','Current'),a,'fd-cost-current')}
        ${peakBar(t('試談預付','Upfront'),b,'fd-cost-proposed')}
      </div><p class="fd-chart-note">${t('超過虛線即代表自有資金不足。單批出貨期間墊款持平，以額度比較呈現。','Past the dashed line means a cash shortfall. Single-batch funding stays level, so the comparison shows peak needs.')}</p>`}
      <div class="fd-cost" aria-label="${t('預估資金成本','Estimated funding cost')}">
        <h4>${t('預估資金成本','Estimated funding cost')} <span>USD</span></h4>
        ${costRow(t('原條件','Current'),costs[0],'fd-cost-current')}
        ${costRow(t('試談預付','Upfront'),costs[1],'fd-cost-proposed')}
        <p class="fd-chart-note">${costs.some(v=>v===null)?t('內調年率待核；未確定的成本不顯示為零。','Internal rate pending; unconfirmed costs are not treated as zero.'):t('利息與內調成本合計，隨利率及資金條件即時更新。','Loan interest plus internal funding cost; updates as rates and funding change.')}</p>
      </div></section>
      <table><thead><tr><th>USD</th><th>${t('原條件','Current')}</th><th>${t('預付','Upfront')} ${d}%</th></tr></thead><tbody>
      ${row(t('最高墊款','Peak need'),money(a.peak),money(b.peak))}
      ${row(t('內部調度','Internal draw'),money(a.used),money(b.used))}
      ${row(t('需借額度','Credit needed'),money(a.bank),money(b.bank))}
      ${row(t('借款天數','Days drawn'),a.days,b.days)}
      ${row(t('估計利息','Interest'),money(a.interest),money(b.interest))}
      ${row(t('內調成本','Internal cost'),dollars(a.internalCost),dollars(b.internalCost))}
      ${row(t('調整後邊際貢獻','After funding'),dollars(a.after),dollars(b.after))}
      ${row(t('邊際貢獻率','Contribution %'),margin(a),margin(b))}
      </tbody></table>
      <p>${t('調整後邊際貢獻 ÷ 營業收入。未扣固定費用，不是毛利率，也不是淨利率。','Contribution after funding / sales. Not a gross or net profit margin.')}</p>
      ${minimum>0?`<div class="fd-min">${t('只用自有資金所需預付','Upfront using allocated cash only')} <b>${minimum}%</b></div>`:''}
      <div class="fd-next"><b>${held?t('暫緩中 · 假設重談','On hold · What if'):t('送審前 · 試談方案','Proposed terms · Not approved')}</b>
      <div>${authority}</div><div>${t('財務','Finance')} · ${finance}</div><div>${t('主管','Management')} · ${decision}</div></div>
      <details class="fd-source"><summary>${t('財務交接摘要 · 可複製','Finance handoff · Select to copy')}</summary><textarea readonly rows="7" aria-label="${t('送審摘要','Finance memo')}"></textarea>
      <p>${t('原案若全靠短借補缺口，估息','Original gap funded by bank alone')} ${money(base.interest)}</p></details>
      ${!held&&proposed>0?`<details class="fd-source"><summary>${t('Paul × AI · 談判草稿','Paul × AI · Negotiation draft')}</summary><p>${t(
        `「為安排備料，建議首批裝船前預付 ${proposed}%（${money(m.sales*proposed/100)}），按每批金額比例抵扣。請確認起算日和各批付款日期。」`,
        `“To schedule materials, we propose a ${proposed}% advance (${money(m.sales*proposed/100)}) before shipment, credited against invoices proportionally. Please confirm payment dates and triggers.”`)}</p><p>${t('按試談比例、內規與免短借條件取高值。須覆核，未發送。','Uses the highest of proposed deposit, policy and no-loan threshold. Draft only.')}</p></details>`:''}
      <p>${t('利率參考台灣新台幣統計，非美元貸款報價。','TWD reference rate, not a USD loan quote.')}</p>`
    results.querySelector('textarea').value=memo
    watch?.disconnect()
    if(due){
      const chart=results.querySelector('.fd-chart,.fd-peak-bars')
      watch=new IntersectionObserver(news=>{
        if(news.at(-1).intersectionRatio<.6)return
        watch.disconnect();due=false
        chart.classList.replace('is-due','is-fresh')
      },{threshold:[0,.6]})
      watch.observe(chart)
    }
  }
  const fields=[cash,apr,deposit,floor,transfer,internal]
  const feedback=host.querySelector('#fund-feedback')
  host.oninput=event=>{if(fields.includes(event.target)){feedback.textContent='';draw()}}
  function confirm(){
    const invalid=fields.find(el=>!el.validity.valid)
    if(invalid){invalid.reportValidity();draw();return}
    if(fields.includes(document.activeElement))document.activeElement.blur()
    draw()
    feedback.textContent=t('試算已更新','Calculation updated')
  }
  host.querySelector('#fund-apply').onclick=confirm
  host.onkeydown=event=>{if(event.key==='Enter'&&fields.includes(event.target)){event.preventDefault();confirm()}}
  host.querySelector('#fund-reset').onclick=()=>{
    fields.forEach((el,i)=>{el.value=defaults[i]})
    draw()
    feedback.textContent=t('已恢復示範數值','Demo values restored')
  }
  draw()
}
