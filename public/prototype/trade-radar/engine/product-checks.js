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
        l('按縮水 3% 試算。洗後太長或太短，都要看偏差多少。','Assume 3% shrinkage. Check both oversize and undersize panels.'),
        l('請買方書面簽認洗法、量法和公差。工廠整片試洗後，交負責人核准。','Get written agreement on washing, measurement and tolerance. Test a full panel before sign-off.'))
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
      return pair(l('傘和背包一起出，第 50 天能出貨嗎？','Can the umbrella and bag ship together by day 50?'),
        [l('先簽背包','Bag first'),l('先簽雨傘','Umbrella first')],run(0,50),run(2,50),
        l('傘做 45 天、包做 30 天。第二件晚 7 天開工，兩件到齊再合包 2 天。','The umbrella takes 45 days and the bag 30. The second starts 7 days later. Allow 2 days to pack both.'),
        l('跟買方敲定簽樣日，向工廠確認合包日，經負責人核准再承諾出貨。','Agree on sample sign-off with the buyer. Confirm packing with the factory and get approval before promising dispatch.'))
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
  de: { target: 1, limit: 2 },
  uk: { target: 7, limit: 0 },
  sg: { target: 120, limit: 100 },
  jp: { target: 0, limit: 10 },
  au: { target: 0, limit: 300 },
}

export const usesFloor = id => id === 'sg' || id === 'uk'

function stockMeasure(id, current, limit, l) {
  if (id === 'de') {
    const low = Number((current.requiredLength - limit).toFixed(2))
    const high = Number((current.requiredLength + limit).toFixed(2))
    return {
      value: Math.abs(current.deviationCm),
      title: l('洗後偏差','Deviation after washing'),
      detail: l(`試算允收 ${low}–${high} 公分`, `Proposed range: ${low}–${high} cm`),
    }
  }
  if (id === 'uk') {
    const latest = current.dispatchDays - limit
    return {
      value: current.bufferDays,
      title: l('出貨緩衝','Dispatch buffer'),
      detail: l(`依底線最晚第 ${latest} 天合包完成`, `Pack by day ${latest} to keep the minimum buffer`),
    }
  }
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
  const { title, value, detail } = stockMeasure(id, current, limit, l)
  const volume = id === 'sg'
  const floor = usesFloor(id)
  const timing = id === 'uk'
  const quality = id === 'de'
  const days = n => n + l(' 天', n === 1 ? ' day' : ' days')
  function format(n) {
    if (timing) return days(n)
    if (quality) return n + ' cm'
    if (id === 'au') return 'US$' + n.toLocaleString('en-US')
    return n + '%'
  }
  const breached = floor ? value < limit : value > limit
  const reached = floor ? value >= target : value <= target
  const status = breached ? 'red' : reached ? 'green' : 'yellow'
  const boundary = floor ? l('底線','Floor') : l('上限','Limit')
  const threshold = n => (quality ? '±' : '') + format(n)
  const measurement = timing && value < 0
    ? l(`晚 ${days(-value)}`, `${days(-value)} late`)
    : format(value)
  let verdict = l('達標，待核准','On target · approval pending')
  if (timing && !reached) {
    verdict = breached ? l('低於底線，重排交期','Below floor · reschedule')
      : l(`距目標差 ${days(target - value)}`, `${days(target - value)} short of target`)
  } else if (quality && breached) {
    verdict = l('超出公差，先調整','Outside tolerance · revise')
  } else if (volume && !reached) {
    const needed = Math.ceil(current.minimumQty * Math.round(target * 100) / 10000) - current.confirmedQty
    verdict = breached ? l('低於底線，暫緩開工','Below floor · hold production')
      : l(`距目標還差 ${needed} 個`, `${needed} short of target`)
  } else if (!reached) {
    verdict = breached ? l('超過上限，先重談','Over limit · renegotiate')
      : l('上限內，待覆核','Within limit · review terms')
  }
  const unit = { de: '±cm', uk: l('天','days'), au: 'US$' }[id] || '%'
  const minimum = volume ? 100 : 0
  const maximum = { sg: 1000, au: 1000000, de: current.requiredLength, uk: current.dispatchDays }[id] ?? 100
  const step = timing ? 1 : 0.01
  const inputMode = timing ? 'numeric' : 'decimal'
  let error = l('上限須高於目標。','The limit must exceed the target.')
  if (timing) error = l('目標天數須高於最低緩衝天數。','Set the target above the minimum buffer.')
  if (volume) error = l('目標須高於底線，底線至少為最低訂量的 100%。','Set the target above the floor, with a floor of at least 100% of MOQ.')
  return `<details class="order-floor product-budget stock-budget">
    <summary>
      <b>${title} · ${measurement}</b>
      <span class="stock-line" role="status" data-stock-status="${status}">
        <span class="diag-pill diag-pill--${status}">${verdict}</span>
        <span>${l('目標','Target')} ${threshold(target)} · ${boundary} ${threshold(limit)}</span>
      </span>
      <small>${detail} · ${l('調整門檻','Edit thresholds')}</small>
    </summary>
    <form class="floor-edit" data-stock-form="${id}">
      <label>${l('目標','Target')} (${unit})
        <input name="target" type="number" inputmode="${inputMode}" min="${minimum}" max="${maximum}" step="${step}" required value="${target}">
      </label>
      <label>${boundary} (${unit})
        <input name="limit" type="number" inputmode="${inputMode}" min="${minimum}" max="${maximum}" step="${step}" required value="${limit}">
      </label>
      <button type="submit" data-apply-stock>${l('套用','Apply')}</button>
      <small role="alert" hidden>${error}</small>
    </form>
  </details>`
}

export function quickCheck(id, variant, zh, budgetHtml = '', settings = stockDefaults[id]) {
  const l = (cn, en) => zh ? cn : en
  const {question,options,a,b,c,reason,next} = scenario(id,l)
  const current = [a, b, c][variant]
  let action = next
  let delta = current.delta
  if (id === 'de') {
    const deviation = Math.abs(current.deviationCm)
    const direction = current.deviationCm < 0 ? l('短','shorter') : l('長','longer')
    delta = l(`比要求${direction} ${deviation} 公分`, `${deviation} cm ${direction} than requested`)
    if (deviation > settings.limit) {
      action = l('先調整裁長，請買方簽認公差與洗法。整片試洗後再送核准。','Adjust the cut length and agree on tolerance and washing with the buyer. Test a full panel before sign-off.')
    }
  }
  if (id === 'uk' && current.bufferDays < settings.limit) {
    action = l('請買方提前簽樣，或協商延後出貨。工廠重排後再送核准。','Ask for earlier sample approval or a later dispatch date. Get sign-off on the revised schedule.')
  }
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
      <b>${delta}</b></div>
    <p>${reason}</p>
    ${settings ? stockPanel(id, current, settings, l) : ''}
    <p class="check-next"><b>${l('下一步','Next')}</b> ${action}</p>
    ${budgetHtml}
    ${id === 'us' ? `<a class="carry-on-case" href="/prototype/carry-on-service/?lang=${zh ? 'zh' : 'en'}" target="_blank" rel="noopener noreferrer">${l('五幕案例 · 兩美元的輪子','Five-act case · The two-dollar wheel')} ↗</a>` : ''}
  </section>`
}
