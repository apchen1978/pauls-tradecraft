import { evaluate, products } from '../negotiation/terms.js?v=auto'
import { bottleTrial } from '../trial-model.js?v=auto'

// Only two products have complete industry datasets. The other checks use
// the existing negotiation and trial models without opening a data connector.
const covers = {
  'hardware-us': ['tools', 'tools-us', '五金工具', 'Tools'],
  'wallpaper-ae': ['wallpaper', 'ae', '壁紙', 'Wallpaper'],
  de: ['curtain', 'de', '窗簾', 'Curtains'],
  us: ['carryon', 'us', '登機箱', 'Carry-on'],
  sg: ['backpack', 'sg', '背包', 'Backpack'],
  jp: ['bowl', 'jp', '寵物水碗', 'Pet bowl'],
  uk: ['umbrella', 'uk', '摺疊傘', 'Umbrella'],
  au: ['flask', 'au', '保溫瓶', 'Bottle'],
}
export const isQuick = id => Object.hasOwn(covers, id) && covers[id][1] === id
export const isProduct = id => Object.hasOwn(covers, id)

export function productPicker(id, zh) {
  return Object.entries(covers).map(([key, [image, code, cn, en]]) =>
    `<button type="button" data-diag-industry="${key}" aria-pressed="${key === id}" title="${products[code][zh ? 0 : 1]}">
      <img src="${image}-800.webp" alt="" width="64" height="48"><span>${zh ? cn : en}</span>
    </button>`).join('')
}

export function cover(id, zh) {
  const [image, code] = covers[id]
  const title = id === 'hardware-us' ? (zh ? 'MIT 五金銷美' : 'Taiwan-made tools · USA') : products[code][zh ? 0 : 1]
  return `<figure class="check-cover"><img src="${image}-800.webp" srcset="${image}-800.webp 800w, ${image}-1200.webp 1200w" sizes="(max-width:760px) 100vw, 360px" alt="${title}">
    <figcaption>${title}</figcaption></figure>`
}

function scenario(id, l) {
  const pair = (question, options, a, b, reason, next) => ({question, options, a, b, reason, next})
  const run = (mode, value) => evaluate(id, mode, value, l)
  switch (id) {
    case 'de':
      return pair(l('洗後要有 270 公分，洗前要做多長？','How long should the curtain be before washing?'),
        ['270 cm','279 cm'], run(0,3), run(2,3),
        l('假設縮水 3%，洗後須在 268–272 公分內。','Allow for 3% shrinkage. The finished panel must measure 268–272 cm.'),
        l('請買方簽認洗法，再請工廠整片試洗。','Agree on the wash method with the buyer and have the factory test a full panel.'))
    case 'us':
      return pair(l('補寄 10 組輪子，怎麼寄才划算？','How should we ship 10 replacement wheel kits?'),
        [l('逐組寄','Ship separately'),l('整批寄','Ship together')],run(0,10),run(1,10),
        l('每組 US$2。分寄每組運費 US$12，合寄整批 US$20，未計當地分送和工資。','Each kit costs US$2. Postage is US$12 each or US$20 together, before local delivery and labour.'),
        l('問經銷商能否收整批，並確認誰付當地分送費。','Ask the distributor who can receive the batch and cover local delivery.'))
    case 'sg':
      return {
        question: l('同規格的確認訂單，夠開工嗎？','Do confirmed orders for the same specification cover the factory minimum?'),
        options: [l('單筆 100 個','100 units'), l('併單 500 個','Pool to 500'), l('併單 600 個','Pool to 600')],
        a: run(1, 100), b: run(1, 500), c: run(1, 600),
        reason: l('海外新製至少 500 個。只合併同規格的書面訂單，預估量另計。','The factory needs 500 units. Count only written orders for the same specification. Exclude forecasts.'),
        next: l('核對書面訂單、進口人與買方的新廠核准，再交負責人確認。','Verify written orders, the importer and buyer approval of the factory before sign-off.')
      }
    case 'jp':
      return pair(l('訂 300 個水碗，配幾色才不會多做？','How many colours avoid overproduction on 300 bowls?'),
        [l('三色各 100','3 × 100'),l('兩色各 150','2 × 150')],run(0,150),run(1,150),
        l('每色至少做 150 個，顏色間不能互抵。','The 150-unit minimum applies to each colour separately.'),
        l('請買方簽認配色，再請負責人核准多做的數量。','Confirm colours in writing with the buyer. Get approval for any extra units.'))
    case 'uk':
      return pair(l('傘和背包一起出，50 天來得及嗎？','Can the umbrella and bag ship together in 50 days?'),
        [l('先簽背包','Bag first'),l('先簽雨傘','Umbrella first')],run(0,50),run(2,50),
        l('傘做 45 天、包做 30 天。第二件晚 7 天開工，兩件到齊再合包 2 天。','The umbrella takes 45 days and the bag 30. The second starts 7 days later. Allow 2 days to pack both.'),
        l('跟買方敲定簽樣日，再請工廠確認出貨日。','Agree on sample sign-off with the buyer, then confirm dispatch with the factory.'))
    case 'au': {
      const bottle = route => {
        const lot = bottleTrial(route,300)
        return {heldCost: lot.heldCost, metric:'US$'+(lot.heldCost/100).toLocaleString('en-US'),label:l('備料占用','Inventory tied up'),
          delta:lot.parts ? l(`多備 ${lot.parts} 個蓋子`,`${lot.parts} spare lids`) : l('按單生產','Made to order')}
      }
      return pair(l('首批 300 瓶，瓶蓋要跟瓶身同色嗎？','Do 300 bottles need matching lids?'),
        [l('同色蓋','Matching lids'),l('現貨黑蓋','Black lids')],bottle('lids'),bottle('stock'),
        l('同色蓋最少做 1,000 個，每個 US$0.80。黑蓋可按單配，差額是庫存占用。','Matching lids require 1,000 at US$0.80 each. Black lids are available to order. The difference is cash tied up in stock.'),
        l('請買方簽認蓋色，若要同色，談妥餘蓋承購期限再送核准。','Confirm the colour with the buyer and agree a purchase deadline for spare lids before sign-off.'))
    }
  }
}

export const stockDefaults = {
  sg: { target: 120, limit: 100 },
  jp: { target: 0, limit: 10 },
  au: { target: 0, limit: 300 },
}

function stockMeasure(id, current, l) {
  if (id === 'sg') {
    const { confirmedQty, minimumQty } = current
    return {
      value: confirmedQty / minimumQty * 100,
      title: l('確認訂單占最低訂量（MOQ）','Confirmed orders / factory minimum (MOQ)'),
      detail: l(`已確認 ${confirmedQty} 個，最低訂量 ${minimumQty} 個`, `${confirmedQty} confirmed, ${minimumQty} minimum`),
    }
  }
  if (id === 'jp') {
    const { extraQty, orderedQty } = current
    return {
      value: extraQty / orderedQty * 100,
      title: l('額外生產比例','Extra production'),
      detail: l(`訂單 ${orderedQty} 個，多做 ${extraQty} 個`, `${extraQty} extra on an order of ${orderedQty}`),
    }
  }
  return {
    value: current.heldCost / 100,
    title: l('備料資金占用','Cash tied up in spare lids'),
    detail: l('只計多備的瓶蓋，按成本計價','Spare lids only, valued at cost'),
  }
}

function stockPanel(id, current, settings, l) {
  const { target, limit } = settings
  const { title, value, detail } = stockMeasure(id, current, l)
  const volume = id === 'sg'
  const cash = id === 'au'
  const format = n => cash ? 'US$' + n.toLocaleString('en-US') : n + '%'
  const breached = volume ? value < limit : value > limit
  const reached = volume ? value >= target : value <= target
  const status = breached ? 'red' : reached ? 'green' : 'yellow'
  const boundary = volume ? l('底線','Floor') : l('上限','Limit')
  let verdict = l('達標，待核准','On target · approval pending')
  if (volume && !reached) {
    const needed = Math.ceil(current.minimumQty * Math.round(target * 100) / 10000) - current.confirmedQty
    verdict = breached ? l('低於底線，暫緩開工','Below floor · hold production')
      : l(`距目標還差 ${needed} 個`, `${needed} short of target`)
  } else if (!reached) {
    verdict = breached ? l('超過上限，先重談','Over limit · renegotiate')
      : l('上限內，待覆核','Within limit · review terms')
  }
  const unit = cash ? 'US$' : '%'
  const minimum = volume ? 100 : 0
  const maximum = cash ? 1000000 : volume ? 1000 : 100
  return `<details class="order-floor product-budget stock-budget">
    <summary>
      <b>${title} · ${format(value)}</b>
      <span class="stock-line" role="status" data-stock-status="${status}">
        <span class="diag-pill diag-pill--${status}">${verdict}</span>
        <span>${l('目標','Target')} ${format(target)} · ${boundary} ${format(limit)}</span>
      </span>
      <small>${detail} · ${l('調整門檻','Edit thresholds')}</small>
    </summary>
    <form class="floor-edit" data-stock-form="${id}">
      <label>${l('目標','Target')} (${unit})
        <input name="target" type="number" inputmode="decimal" min="${minimum}" max="${maximum}" step="0.01" required value="${target}">
      </label>
      <label>${boundary} (${unit})
        <input name="limit" type="number" inputmode="decimal" min="${minimum}" max="${maximum}" step="0.01" required value="${limit}">
      </label>
      <button type="submit" data-apply-stock>${l('套用','Apply')}</button>
      <small role="alert" hidden>${volume ? l('目標須高於底線，底線至少為最低訂量的 100%。','Set the target above the floor, with a floor of at least 100% of MOQ.') : l('上限須高於目標。','The limit must exceed the target.')}</small>
    </form>
  </details>`
}

export function quickCheck(id, variant, zh, budgetHtml = '', settings = stockDefaults[id]) {
  const l = (cn, en) => zh ? cn : en
  const {question,options,a,b,c,reason,next} = scenario(id,l)
  const current = [a, b, c][variant]
  let action = next
  if (id === 'sg' && current.confirmedQty < current.minimumQty) {
    action = l('請業務找同規格的已確認訂單。湊足數量後，先取得新廠核准。','Ask sales for confirmed orders to the same specification. Secure factory approval before starting.')
  }
  if (id === 'jp' && current.extraQty === 0) {
    action = l('請買方簽認兩色配比，確認工廠接受後再送核准。','Get written approval of the colour mix and confirm it with the factory before sign-off.')
  }
  if (id === 'au' && current.heldCost === 0) {
    action = l('先請買方簽認黑蓋，向工廠確認庫存後再送核准。','Get written acceptance of black lids and confirm availability before sign-off.')
  }
  const units = id === 'jp' || id === 'sg' ? l(' 個', ' units') : ''
  return `<section class="diag-quick-card" data-diag-quick-card="${id}">
    <div class="diag-quick-top"><div><span class="diag-quick-eyebrow">${l('改一個條件','Change one term')}</span><h3>${question}</h3></div></div>
    <div class="diag-quick-actions">${options.map((text,i)=>`<button class="diag-chip" type="button" data-choice="${i}" aria-pressed="${i === variant}">${text}</button>`).join('')}</div>
    <div role="status" class="check-result"><span>${id === 'sg' ? l('距工廠最低訂量還差','Units short of factory minimum') : current.label}</span>
      <strong>${variant ? `<s>${a.metric}${units}</s> → ` : ''}${current.metric}${units}</strong>
      <b>${current.delta}</b></div>
    <p>${reason}</p>
    ${settings ? stockPanel(id, current, settings, l) : ''}
    <p class="check-next"><b>${l('下一步','Next')}</b> ${action}</p>
    ${budgetHtml}
    ${id === 'us' ? `<a class="carry-on-case" href="/prototype/carry-on-service/?lang=${zh ? 'zh' : 'en'}" target="_blank" rel="noopener noreferrer">${l('五幕案例 · 兩美元的輪子','Five-act case · The two-dollar wheel')} ↗</a>` : ''}
  </section>`
}
