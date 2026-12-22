import { profile, advice } from './profile.js'
import {compare, defaults, routes} from './supply.js'

// A self-contained decision. Changing the trial lot never edits the visitor's saved search.
export function updateCost(host,zh){
  const field=k=>host.querySelector(`[data-fee="${k}"]`)
  const freight=field('freight'), collect=field('collect').checked
  freight.disabled=collect
  const valid=[...host.querySelectorAll('input[type=number]')].every(el=>el.disabled||el.validity.valid)
  const cost=field('sample').valueAsNumber*(field('count')?.valueAsNumber??1)
  const shipping=collect?0:freight.valueAsNumber
  const fee=field('paid')?.checked?cost:0
  const usd=x=>'US$'+x.toFixed(2)
  const t=(cn,en)=>zh?cn:en
  host.querySelector('output').textContent=valid?usd(cost+shipping-fee):t('請檢查金額','Check amounts')
  const note=host.querySelector('.fo-exposure')
  if(!note)return
  advice(host,zh,valid?Math.round((cost+shipping-fee)*100):null)
  if(!valid){ note.textContent=''; return }
  const time=field('days')?.valueAsNumber
  const effort=time?t(` · 佔用 ${time} 個工作天`,` · ${time} working days`):''
  const detail=fee?t(`已收打樣費 ${usd(fee)}。日後若全額抵貨款，這筆費用就不能再當收入。`,`Fee collected: ${usd(fee)}. If fully credited later, deduct it from the invoice.`):t('尚未收取樣品費。','No sample fee collected.')
  note.textContent=t(`樣品 ${usd(cost)} ＋ 我方運費 ${usd(shipping)}`,`Samples ${usd(cost)} + our freight ${usd(shipping)}`)+effort+' · '+detail
}

export function firstOrder(host,lead,zh,choice,moq,trial,kind,reply){
  const t=(cn,en)=>zh?cn:en
  const route=compare({...defaults,moq},routes).find(r=>!r.gaps.length)
  const labels={
    sample:t('先寄樣品','Send a sample'),
    quote:t('先報正式價格','Send a firm quote'),
    ask:t('先確認採購權','Check buying authority'),
    hold:t('暫緩，查其他線索','Hold and research others')
  }
  const feedback={
    profile:t('這家公司，替誰買貨？','Who buys the bags?'),
    sample:t('樣品到了，誰有權批樣？','Who can approve the sample when it arrives?'),
    quote:t('報哪個量？印 100 件，可能只用本地庫存。','What quantity are you quoting? A print run of 100 could use local stock.'),
    ask:t('問對了人，才知道這批貨誰能買。','Find out who can place the order.'),
    hold:t('先留著這條線索。還差哪項證據？','Keep the lead. What evidence is missing?')
  }
  const factors={product:t('產品','Product'),type:t('角色','Role'),market:t('市場','Market'),channel:t('通路','Channel'),contact:t('聯絡','Contact'),evidence:t('來源','Sources')}
  const button=(id,label)=>`<button type="button" data-case="${id}">${label}</button>`
  const display=pair=>pair[zh?0:1]
  const custom=kind==='custom',series=kind==='series'
  const field=(key,label,min=0,step='0.01')=>`<label>${label}<input type="number" data-fee="${key}" required min="${min}" step="${step}" inputmode="${step===1?'numeric':'decimal'}"></label>`
  const cost=`<div class="fo-cost">
    ${choice?`<div class="fo-kinds">${[['one',t('現貨一件','One sample')],['series',t('全系列免費','Full set FOC')],['custom',t('客規打樣','Custom build')]].map(([id,label])=>`<button data-kind="${id}" aria-pressed="${kind===id}">${label}</button>`).join('')}</div>`:''}
    <div><b>${t('我方先負擔','Our outlay')}</b><output aria-live="polite"></output></div>
    <div>${field('sample',custom?t('打樣成本','Prototype'):t('每件成本','Cost each'))}${field('freight',t('整票運費','Freight'))}</div>
    ${series?field('count',t('免費寄送件數','Units sent free'),1,1):''}
    ${custom?`${field('days',t('打樣工作天','Working days'),1,1)}<label><input type="checkbox" data-fee="paid" ${trial.paid?'checked':''}>${t('已收等額打樣費，下單可抵貨款','Matching sample fee received, creditable on order')}</label>`:''}
    <label><input type="checkbox" data-fee="collect" ${trial.collect?'checked':''}>${t('客戶提供 FedEx 帳號，已確認運費到付','Buyer’s FedEx account confirmed for freight collect')}</label>
    ${choice?'<div class="fo-exposure"></div>':''}
    <small>${t('美元試算假設，可改。未計稅費，不需帳號。','Editable USD assumptions. Excludes taxes. No account details.')}</small>
  </div>`
  const question=custom?t('「規格和預計訂量能先書面確認嗎？誰批樣、什麼時候決定？」','“Can you confirm specs and expected volume in writing? Who approves the sample, and when?”'):
    series?t('「能先從圖冊選兩款嗎？哪幾款會進選品會議？」','“Could you shortlist two styles from the catalogue for your range review?”'):
    t('「這 100 件能直接向海外新廠採購嗎？首批樣品由誰核准？」','“Can you source 100 units directly from a new overseas factory? Who approves the first sample?”')
  const intro=`<div class="fo-file">
    <div class="fo-label">TRADERADAR　 /　${t('第一張訂單之前','BEFORE THE FIRST ORDER')}</div>
    <img src="backpack-800.webp?v=4" width="800" height="800" alt="${t('有白馬徽章與折傘側袋的琥珀色筆電背包','Amber laptop backpack with a white horse emblem and a side pocket holding a folding umbrella')}">
    <div class="fo-terms"><b>${t('工廠條件','Factory terms')}</b> ${defaults.moq} ${t('件起','min.')} · US$${defaults.price.toFixed(2)} ${t('出廠價','EXW')} · ${defaults.days} ${t('天','days')}</div>
  </div>
  <div class="fo-pick">
    <div class="fo-label">${t('新加坡　/　企業禮贈品','SINGAPORE　/　CORPORATE GIFTS')}</div>
    <h1>${t(`適配度 ${lead.score} 分。<br>你會直接寄樣嗎？`,`A ${lead.score}-point match.<br>Send a sample?`)}</h1>
    <p>${t('你決定哪些客戶值得打樣。先看 AI 整理的線索，再用你的經驗訂出寄樣規則。','Review the AI profile, then turn your own sampling judgment into a rule you can test.')}</p>
    <div class="fo-lead"><div><b>${lead.name}</b><span>${t('型錄可加印標誌 · 同業名錄列為經銷商','Logo printing available · Listed as a distributor')}</span></div><strong>${lead.score}<small>/100</small></strong></div>
    <button class="fo-investigate" data-case="profile">${t('先看 AI 客戶畫像 →','Check the AI buyer profile →')}</button>
    ${cost}
    <h2>${t('你的第一步？','Your first move?')}</h2>
    <div class="fo-actions">${Object.entries(labels).map(([k,v])=>button(k,v)).join('')}</div>
  </div>`
  const answer=`<div class="fo-proof">
    <div class="fo-label">TRADERADAR　/　${labels[choice]??t("背景調查","Background check")}</div>
    <h1>${feedback[choice]}</h1>
    <p>${t('能接 100 件印刷單，不代表會向海外新廠買 100 個背包。','Taking a 100-piece print job does not establish that the dealer will buy 100 bags from a new overseas factory.')}</p>
    ${profile(lead,zh,reply)}
    <details class="fo-breakdown"><summary> ${t('拆開適配分數','Explain the fit score')}</summary><b>${lead.name} · ${lead.score}/100</b><div>${lead.parts.map(f=>`<span>${factors[f.key]} <strong>${f.points}</strong></span>`).join('')}</div></details>
    <div class="fo-question"><b>${t('只看買家回覆與訂量','Buyer reply and volume only')}</b><span class="fo-advice" role="status"></span></div>
    ${choice==='profile'?`<div class="fo-actions">${Object.entries(labels).map(([k,v])=>button(k,v)).join('')}</div>`:''}
  </div>
  <div class="fo-pick">
    <div class="fo-label">${t('人機共創　/　你的工作台','HUMAN × AI　/　YOUR WORKSPACE')}</div>
    <h2 class="fo-title">${t('換你訂規則','Set your own rules')}</h2>
    <p>${t('Paul 先問「誰能批樣？」你再決定，最多願意投入多少錢和時間。改一個數字，試著推翻原先的建議。','Paul asks who approves the sample. You set the limits on cash and time. Change one number and challenge the recommendation.')}</p>
    <div class="fo-policy fo-cost">
      <b>${t('我的上限 · 可改的示範值','My limits · Editable examples')}</b>
      <div>${field('budget',t('墊付 US$','Outlay US$'))}${field('capacity',t('工作天','Workdays'),0,1)}</div>
    </div>
    ${cost}
    <b class="fo-verdict">${t('加入我的限制後','After applying my limits')}</b>
    <div class="fo-review" role="status"></div>
    <fieldset class="fo-exception">
      <legend>${t('AI 反問 · 換一個客戶呢？','AI counterexample · A different buyer')}</legend>
      <p>${t('一家連鎖店已排定選品會，制度卻不允許付樣品費。你要怎麼教助理處理？','A chain has scheduled a range review but cannot pay for samples. What should your assistant do?')}</p>
      ${[['firm',t('先給電子稿，維持收費原則','Send a digital proof, keep the fee policy')],['loan',t('提議借一件，先談歸還與運費','Propose one loan sample and agree return costs')],['review',t('備妥資料，交主管核准例外','Document the exception for management review')]].map(([id,text])=>`<label><input type="radio" name="exception" value="${id}" ${trial.exception===id?'checked':''}>${text}</label>`).join('')}
      <small>${t('選擇會寫入下方指令，不改動上面的試算。','Your choice updates the brief, not the calculation above.')}</small>
    </fieldset>
    ${button('brief',t('複製我的 AI 協作指令','Copy my AI brief'))}
    <textarea class="fo-prompt" rows="7" readonly hidden aria-label="${t('AI 協作指令','AI brief')}"></textarea>
    <div class="fo-label fo-second">${t('換個條件　/　通路試算','CHANGE ONE TERM　/　ROUTE TEST')}</div>
    <h2>${t('同一只背包，換誰先談？','Same bag. Who comes first?')}</h2>
    <p>${t('只改工廠起訂量。單價與交期固定在','Change only the factory minimum. Keep')} US$${defaults.price.toFixed(2)} ${t('出廠價','EXW')} · ${defaults.days} ${t('天。','days.')}</p>
    <div class="fo-actions">${[100,500].map(n=>`<button data-case="${n}" aria-pressed="${moq===n}">${n} ${t('件起','units min.')}</button>`).join('')}</div>
    <div class="fo-route" role="status"><small>${t('優先查證 · 示範假設','Research first · Illustrative')}</small><b>${display(route.market)} · ${display(route.name)}</b>
    ${moq===100?t('兩地都能試，先查較小的 100 件訂單。','Both routes fit. Start with the smaller 100-unit trial.'):t('新加坡的 100 件低於工廠起訂量。改查阿聯能否引進目錄外款式。','The Singapore trial is below the minimum. Ask UAE buyers if they can add a design outside their catalogue.')}</div>
    <p class="fo-credit"><b>Paul × AI</b> ${t('AI 協助整理證據、設計試算。由你核實資料、決定例外。這裡用預製畫像與本機規則，未連接即時 AI。','AI helped organize evidence and build the model. You verify the facts and decide exceptions. Prewritten profile and local rules, no live AI.')}</p>
    ${reply==='none'?`<p class="fo-warning">${question}</p>`:''}
    ${custom?`<p class="fo-warning">${t('若規格、批樣人或付款方式未定，先送電子稿，暫不排實樣。','If specs, approval or fees are unsettled, send a digital proof before booking a prototype.')}</p>`:''}
    <div class="fo-more">${button('retry',t('再選一次','Choose again'))}${button('walk',t('完整六步推演 →','Six-step walkthrough →'))}</div>
  </div>`
  host.innerHTML=`<div class="fo-card">${choice?answer:intro}</div>
    <div class="fo-foot"><span>${t('合成資料 · 無即時搜尋 · 成效未驗證','Synthetic data · No live search · Outcomes unverified')}</span>
    <div>${button('help',t('使用導覽','Guide'))}${button('desk',t('直接進工作台 →','Open workspace →'))}</div></div>`
  for(const input of host.querySelectorAll('input[type=number]'))input.value=trial[input.dataset.fee]
  updateCost(host,zh)

}
