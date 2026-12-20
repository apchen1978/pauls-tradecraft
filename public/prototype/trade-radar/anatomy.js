// Shared 3-axis Buyer Anatomy model aligned with public trade/channel standards
// (OpenStax / Kotler, US Census NAICS 42 title vs non-title, ICC Agency vs Distributorship,
// WTO entrepot/re-export vs showroom, Contract/Spec-led, and Off-price/Closeout channels).
// Purely illustrative classification and interview-question triggers; never claims verified intent.

const esc = v => String(v ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')

export const IDENTIFIED_STATES = Object.freeze({
  Y: ['Identified', '已識別'],
  PARTIAL: ['Partial match', '部分吻合'],
  NOT_IDENTIFIED_THIS_ROUND: ['Not identified', '本輪未識別'],
  REFUTED: ['Refuted', '已反證'],
})

export const ROLE_STATUS = Object.freeze({
  TYPED: ['Role clue paired', '雙來源初判'],
  NEEDS_HUMAN: ['Ask a human', '須人確認'],
  UNKNOWN: ['Role unknown', '角色未知'],
})

export const TRADE_POSITIONS = Object.freeze({
  importer_master: { label: ['Importer / master wholesaler', '進口／一級批發'], short: ['Importer', '進口批發'], takesTitle: true },
  authorized_distributor: { label: ['Authorized distributor', '授權區域經銷'], short: ['Distributor', '授權經銷'], takesTitle: true },
  sub_distributor: { label: ['Sub-distributor / dealer', '二級區域經銷'], short: ['Dealer', '二級經銷'], takesTitle: true },
  retailer_showroom: { label: ['Retailer / showroom', '零售／展示門市'], short: ['Retail', '零售展間'], takesTitle: true },
  commercial_agent: { label: ['Commercial agent / broker', '代理／撮合（佣金）'], short: ['Agent', '佣金代理'], takesTitle: false },
  purchasing_agent: { label: ['Purchasing agent', '專案採購代辦'], short: ['Buyer agent', '採購代辦'], takesTitle: false },
  project_contractor: { label: ['Project contractor', '工程承包商'], short: ['Contractor', '工程承包'], takesTitle: 'unknown' },
  specifier_influencer: { label: ['Specifier (non-buyer?)', '規格影響者'], short: ['Specifier', '規格影響者'], takesTitle: 'n/a' },
  maker_end: { label: ['Manufacturer (maker)', '製造端'], short: ['Maker', '製造端'], takesTitle: 'n/a' },
  unknown: { label: ['Position pending', '位置待核'], short: ['Role TBD', '位置待核'], takesTitle: 'unknown' },
})

export const DEMAND_ENGINES = Object.freeze({
  channel_led: { label: ['Stock & resell', '通路補貨'], short: ['Stock-led', '通路補貨'] },
  project_led: { label: ['Project / spec-led', '專案規格'], short: ['Spec-led', '專案規格'] },
  hybrid: { label: ['Hybrid / dual-track', '雙軌並行'], short: ['Hybrid', '雙軌並行'] },
  unknown: { label: ['Driver pending', '驅動待核'], short: ['Driver TBD', '驅動待核'] },
})

export const SOURCING_TAGS = Object.freeze({
  oem_private_label: ['OEM / private label', '貼牌／委外補線'],
  maker_buyer: ['Maker-buyer?', '製造兼採購？'],
  off_price_closeout: ['Closeout / surplus', '次級清倉'],
})

const TITLE_LABELS = {
  true: ['Takes title', '買斷'],
  false: ['No title', '不買斷'],
  unknown: ['Title TBD', '買斷待核'],
  'n/a': ['Non-merchant', '非買賣主體'],
}

const CHANNEL_ENGINE = {
  'Dealer network': 'channel_led',
  'Trade catalogue': 'channel_led',
  'Online store': 'channel_led',
  'Pet boutique': 'channel_led',
  'Pet supply chain': 'channel_led',
  'Hotel projects': 'project_led',
  'Corporate gifts': 'project_led',
  'Custom sourcing': 'project_led',
  'Design studio': 'project_led',
}

export function deriveAnatomy(row) {
  const channelEn = Array.isArray(row?.channel) ? String(row.channel[0] ?? '') : ''
  const evidenceCount = Array.isArray(row?.evidence) ? row.evidence.length : 0
  const hasDomain = Boolean(row?.domain)
  const type = row?.type || ''

  const identified = (!hasDomain && evidenceCount === 0)
    ? 'NOT_IDENTIFIED_THIS_ROUND'
    : (row?.score === null || !type ? 'PARTIAL' : 'Y')

  let tradePosition = 'unknown'
  let demandEngine = CHANNEL_ENGINE[channelEn] ?? 'unknown'
  const sourcingTags = []

  if (channelEn === 'Design studio') {
    tradePosition = 'specifier_influencer'
    demandEngine = 'project_led'
  } else if (row?.id === 'sg1') {
    // Local printing workshop clue: cannot assume overseas factory sourcing.
    tradePosition = 'sub_distributor'
    demandEngine = 'project_led'
  } else if (type === 'importer') {
    tradePosition = 'importer_master'
  } else if (type === 'distributor') {
    tradePosition = row?.signal === 1 ? 'authorized_distributor' : 'sub_distributor'
  } else if (type === 'wholesaler') {
    tradePosition = 'sub_distributor'
    if (demandEngine === 'unknown') demandEngine = 'channel_led'
  } else if (type === 'retailer') {
    tradePosition = 'retailer_showroom'
    if (demandEngine === 'unknown') demandEngine = 'channel_led'
  } else if (type === 'brand') {
    tradePosition = 'authorized_distributor'
    demandEngine = 'hybrid'
    sourcingTags.push('oem_private_label')
  } else if (type === 'manufacturer') {
    tradePosition = 'maker_end'
    sourcingTags.push('maker_buyer')
  } else if (type === 'contractor') {
    tradePosition = 'project_contractor'
    demandEngine = 'project_led'
  }

  const posMeta = TRADE_POSITIONS[tradePosition] ?? TRADE_POSITIONS.unknown
  const takesTitle = type === 'brand' ? 'true' : posMeta.takesTitle
  const ambiguous = (
    !type ||
    row?.score === null ||
    ['contractor', 'manufacturer', 'brand', 'other'].includes(type) ||
    ['Custom sourcing', 'Local workshop', 'Design studio'].includes(channelEn) ||
    row?.id === 'sg1' ||
    evidenceCount < 2
  )
  const roleStatus = identified === 'NOT_IDENTIFIED_THIS_ROUND' || !type
    ? 'UNKNOWN'
    : (ambiguous ? 'NEEDS_HUMAN' : 'TYPED')

  // Public web pages rarely disclose re-export status, channel power, or stock/credit terms.
  // Never infer entrepot/re-export solely from city/port location or showroom count.
  return {
    identified,
    roleStatus,
    tradePosition,
    takesTitle: takesTitle === 'true' ? true : takesTitle,
    demandEngine,
    sourcingTags,
    reexportHub: 'unknown',
    channelPower: 'unknown',
    serviceTerms: 'unknown',
  }
}

export function anatomyQuestions(anatomy, zh = true) {
  const q = []
  if (anatomy.identified === 'NOT_IDENTIFIED_THIS_ROUND') {
    q.push(zh
      ? '能否提供正式公司登記名或所在城市，再確認是否仍經營此品類？'
      : 'Confirm the registered legal name and city before assuming this entity is active in the category.')
    return q
  }
  if (anatomy.tradePosition === 'specifier_influencer') {
    q.push(zh
      ? '你們只負責選品設計，還是也直接開單採購？實際下單的是哪一方？'
      : 'Do you specify materials only, or also issue purchase orders directly?')
  } else if (anatomy.sourcingTags.includes('maker_buyer')) {
    q.push(zh
      ? '自家工廠不做的互補品類，是否對外向海外工廠採購？'
      : 'Do you source complementary lines externally from overseas factories?')
  } else if (anatomy.sourcingTags.includes('oem_private_label')) {
    q.push(zh
      ? '哪些品線維持既有廠／自留，哪些補線開放新工廠 OEM 試單？'
      : 'Which lines stay with current makers, and which open to new OEM suppliers?')
  } else if (anatomy.tradePosition === 'project_contractor') {
    q.push(zh
      ? '材料是由你們買斷備料，還是由業主或採購代辦指定後再下單？'
      : 'Do you purchase material under your own title, or order only what the owner specifies?')
  } else if (anatomy.tradePosition === 'authorized_distributor' || anatomy.tradePosition === 'sub_distributor' || anatomy.tradePosition === 'importer_master') {
    q.push(zh
      ? '這條線是你們買斷直接進口，還是向本地總代理取貨／只做佣金代理？'
      : 'Do you import and take title directly, buy from a local master distributor, or act on commission?')
  }

  if (anatomy.demandEngine === 'project_led' || anatomy.demandEngine === 'hybrid' || anatomy.demandEngine === 'unknown') {
    q.push(zh
      ? '這類產品是常規備貨補貨為主，還是按專案報價？實際由誰決定庫存與帳期？'
      : 'Is this category mostly stock-and-resell or project-quoted, and who carries stock and credit terms?')
  } else {
    q.push(zh
      ? '你們是否備庫存並提供下游帳期，還是按單採購由客戶付款？'
      : 'Do you hold stock and extend trade credit, or order back-to-back against client payment?')
  }

  return q.slice(0, 2)
}

export function formatAnatomyChips(anatomy, zh = true) {
  const i = zh ? 1 : 0
  const pos = TRADE_POSITIONS[anatomy.tradePosition] ?? TRADE_POSITIONS.unknown
  const eng = DEMAND_ENGINES[anatomy.demandEngine] ?? DEMAND_ENGINES.unknown
  const title = TITLE_LABELS[String(anatomy.takesTitle)] ?? TITLE_LABELS.unknown
  const chips = [title[i], pos.short[i], eng.short[i]]
  for (const tag of anatomy.sourcingTags) {
    if (SOURCING_TAGS[tag]) chips.push(SOURCING_TAGS[tag][i])
  }
  return chips
}

export function renderAnatomyCompact(anatomy, zh = true) {
  const chips = formatAnatomyChips(anatomy, zh)
  const qs = anatomyQuestions(anatomy, zh)
  const statusLabel = (ROLE_STATUS[anatomy.roleStatus] ?? ROLE_STATUS.UNKNOWN)[zh ? 1 : 0]
  return `<div class="anatomy-row" aria-label="${zh ? '三軸買家解剖' : 'Buyer anatomy'}">
      ${chips.map(c => `<span class="anat-chip">${esc(c)}</span>`).join('')}
      <span class="anat-chip anat-status-${esc(anatomy.roleStatus.toLowerCase())}">${esc(statusLabel)}</span>
    </div>
    <details class="cmp-ask">
      <summary>${zh ? '公開查不到 · 留給人問' : 'Ask a human (not public)'}</summary>
      <ul>${qs.map(q => `<li>${esc(q)}</li>`).join('')}</ul>
    </details>`
}

export function renderAnatomyBlock(anatomy, zh = true) {
  const i = zh ? 1 : 0
  const pos = TRADE_POSITIONS[anatomy.tradePosition] ?? TRADE_POSITIONS.unknown
  const eng = DEMAND_ENGINES[anatomy.demandEngine] ?? DEMAND_ENGINES.unknown
  const title = TITLE_LABELS[String(anatomy.takesTitle)] ?? TITLE_LABELS.unknown
  const idLabel = (IDENTIFIED_STATES[anatomy.identified] ?? IDENTIFIED_STATES.PARTIAL)[i]
  const roleLabel = (ROLE_STATUS[anatomy.roleStatus] ?? ROLE_STATUS.UNKNOWN)[i]
  const tags = anatomy.sourcingTags.map(t => SOURCING_TAGS[t]?.[i]).filter(Boolean)
  const qs = anatomyQuestions(anatomy, zh)

  return `<section class="anatomy-card" aria-label="${zh ? '買家三軸解剖' : '3-axis buyer anatomy'}">
    <div class="anatomy-head">
      <strong>${zh ? '買家三軸解剖 · 公開可見 vs 待問' : '3-Axis Buyer Anatomy'}</strong>
      <span class="anat-chip anat-status-${esc(anatomy.roleStatus.toLowerCase())}">${esc(roleLabel)}</span>
    </div>
    <dl class="anatomy-grid">
      <div><dt>${zh ? '1. 貨物流位置' : '1. Trade position'}</dt><dd>${esc(pos.label[i])} <small>(${esc(title[i])})</small></dd></div>
      <div><dt>${zh ? '2. 需求驅動' : '2. Demand engine'}</dt><dd>${esc(eng.label[i])}</dd></div>
      <div><dt>${zh ? '3. 策略／次級標籤' : '3. Sourcing tags'}</dt><dd>${esc(tags.length ? tags.join(' · ') : (zh ? '無公開訊號' : 'None observed'))}</dd></div>
      <div><dt>${zh ? '識別／轉口狀態' : 'Identity / re-export'}</dt><dd>${esc(idLabel)} · ${zh ? '轉口待核' : 'Re-export TBD'}</dd></div>
    </dl>
    <div class="anatomy-ask">
      <b>${zh ? '公開網頁查不到（庫存／帳期／通路權力），留給人問：' : 'Not observable online (stock, credit, channel power) — ask a human:'}</b>
      <ul>${qs.map(q => `<li>${esc(q)}</li>`).join('')}</ul>
    </div>
    <small class="anatomy-fine">${zh
      ? '依據公開通路與貿易慣例（買斷與否、補貨 vs 專案、外包／清倉）拆解；轉口與門市分開記錄，不從單一城市或展間推斷。'
      : 'Based on standard trade concepts (title vs commission, stock vs project, OEM/closeout). Re-export status is never inferred from city or showroom alone.'}</small>
  </section>`
}

export function anatomyPromptSchema() {
  return {
    identified: 'Y | PARTIAL | NOT_IDENTIFIED_THIS_ROUND | REFUTED',
    roleStatus: 'TYPED | NEEDS_HUMAN | UNKNOWN',
    tradePosition: 'importer_master | authorized_distributor | sub_distributor | retailer_showroom | commercial_agent | purchasing_agent | project_contractor | specifier_influencer | maker_end | unknown',
    takesTitle: 'true | false | unknown',
    reexportHub: 'yes | no | unknown (never infer solely from port city or showroom count)',
    demandEngine: 'channel_led | project_led | hybrid | unknown',
    sourcingTags: ['oem_private_label', 'maker_buyer', 'off_price_closeout'],
    humanOnlyFields: ['channelPower', 'stocking', 'assortmentCuration', 'tradeCreditTerms', 'advanceFinancing'],
  }
}
