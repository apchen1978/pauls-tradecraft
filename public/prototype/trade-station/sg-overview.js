import { SG, overview } from './sg-order.js?v=auto'

const number = n => n.toLocaleString('en-US', { maximumFractionDigits: 4 })
const usd = n => (n < 0 ? '−' : '') + 'US$' + Math.abs(n).toLocaleString('en-US', {
  minimumFractionDigits: 2, maximumFractionDigits: 2
})

export function sgOverview(c, { zh, relay, invalidOffer, headline, approvalNote, escape, toolResults }) {
  const t = (cn,en) => zh ? cn : en
  const order = overview(c)
  const { quantity, unitPrice, current, timing, issue, step } = order
  const loss = current < 0
  const priceIssue = issue === 'loss' || issue === 'quantity'
  const fundingLoss = toolResults.profit?.balance < 0
  const reviewRequired = step.key === 'done' && !c.sgFactory && !c.sgPending && !c.sgChecks && (toolResults.desk || c.sgPayment)
  const action = !priceIssue && fundingLoss ? t('計入資金成本會虧損，先重談','Hold the quote. Funding turns this into a loss.')
    : reviewRequired ? t('請負責人覆核試談條件','Review the proposed terms before committing')
    : issue === 'quantity' ? t('先確認工廠能否接小單','Check the minimum order first')
    : loss ? t('先別答應，這個價會賠','Hold the quote. This price loses money.')
    : headline[0]
  const why = !priceIssue && fundingLoss ? t('試談較早收款，再試算一次。','Ask for earlier payment and recalculate.')
    : reviewRequired ? t('核對買方書面、付款保障與交期。','Check written terms, payment security and delivery.')
    : issue === 'quantity'
    ? t(`離起訂量還差 ${number(order.minimum - quantity)} 件。先問工廠小量加價多少。`,
        `Short of the minimum by ${number(order.minimum - quantity)} units. Ask the factory for a small-lot price.`)
    : loss ? t(`依已列成本，每件 ${usd(order.breakEvenPrice)} 才能打平。先重談單價，再確認最晚到貨日。`,
        `At current costs, break-even is ${usd(order.breakEvenPrice)} per unit. Renegotiate the price and check the delivery deadline.`)
    : headline[1]
  const source = invalidOffer ? t('連結版本或折扣有誤，未套用試談價。請重新核對。','Invalid revision or offer. Check the price again.')
    : relay && unitPrice === relay.unit
      ? t(`雷達試談 · 讓價 ${relay.cut}%`,`TradeRadar offer · ${relay.cut}% off`)
      : unitPrice === SG.unitPrice ? t('示範原價','Sample list price') : t('本站調整價','Edited price')
  const comparison = order.difference
    ? t(`同數量、同成本，按原價 ${usd(SG.unitPrice)}，剩 ${usd(order.originalBalance)}，差額 ${usd(order.difference)}`,
        `At ${usd(SG.unitPrice)} per unit the balance is ${usd(order.originalBalance)}. The difference is ${usd(order.difference)}.`)
    : t(`已列成本的打平價為每件 ${usd(order.breakEvenPrice)}。`, `Break-even is ${usd(order.breakEvenPrice)} per unit at listed costs.`)
  const fields = [
    [t('訂單金額','Order value'),usd(order.sales)],
    [t('已列成本','Listed costs'),usd(order.cost)],
    [t('打樣到抵達','Sample to arrival'),number(timing.total)+t(' 天',' days')]
  ]
  const target = priceIssue || fundingLoss || reviewRequired ? 'deal' : step.stop
  const open = order.outstanding.map(o=>`<li><button type="button" data-stop="${o.stop}">
    <strong>${escape(o.t)} ↗</strong><span>${escape(o.who)}</span></button></li>`).join('')
  const times = {
    mould:t('開模','Tooling'),sample:t('打樣','Sampling'),approve:t('核樣','Approval'),
    make:t('生產','Production'),sea:t('海運','Sea freight')
  }
  return `<section class="sg-overview" aria-labelledby="sg-title">
    <div class="sg-cover">
      <div class="sg-summary">
        <div class="sg-meta">${t('示範案件','Sample case')}　${SG.code} · v${SG.revision}</div>
        <h1 id="sg-title" tabindex="-1">${t('新加坡商務背包','Singapore business backpacks')}</h1>
        <p>${escape(order.buyer || t('買方待選','Choose a buyer'))} · ${escape(order.method)}</p>
        <div class="sg-price">${number(quantity)} ${t('件','units')} × ${usd(unitPrice)} <span>${source}</span></div>
        <div class="sg-balance" data-loss="${loss}"><span>${loss?t('首批預估虧損','Estimated lot loss'):t('首批預估剩下','Estimated lot balance')}</span>
          <strong>${usd(Math.abs(current))}</strong></div>
        <p class="sg-change">${comparison}</p>
      </div>
      <img src="${escape(c.product.image)}" alt="${escape(c.product.name)}" width="1200" height="900">
    </div>
    <div class="sg-next"><div><strong>${escape(action)}</strong><p>${escape(why)}</p></div>
      <button type="button" data-stop="${target}">${priceIssue?t('調整價格與數量','Edit price and quantity'):t('處理下一步','Take the next step')} →</button>
    </div>
    ${c.choices.recheck ? `<p class="review-note" role="status">${approvalNote()}</p>` : ''}
    <dl>${fields.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <details><summary>${t('核對訂單條件與待辦','Review terms and open items')} · ${order.outstanding.length}</summary>
      <p>${t('工廠最低訂量','Factory minimum')} ${number(order.minimum)} ${t('件。單價含海運到新加坡，差額僅計已列成本。','units. Price includes sea freight to Singapore. Only listed costs are included.')}</p>
      <p>${timing.legs.map(([key,value])=>times[key]+' '+number(value)).join(' + ')} = ${number(timing.total)} ${t('天（預估抵達時間）','days to estimated arrival')}</p>
      <p>${order.approved?t('此方案已勾選買方核樣。','Sample approval marked for this route.'):t('買方核樣待確認。','Buyer sample approval pending.')} ${t('另請核對工廠書面條件。交付包中的起訂量與出廠日屬另一份範例。','Verify written factory terms. The delivery pack has its own sample minimum and ex-factory date.')}</p>
      <ul>${open}</ul>
    </details>
  </section>`
}
