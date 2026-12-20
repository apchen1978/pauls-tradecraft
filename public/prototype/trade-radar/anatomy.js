// Shared 3-axis Buyer Anatomy model aligned with public trade/channel standards
// (OpenStax / Kotler, US Census NAICS 42 title vs non-title, ICC agency vs distributorship,
// WTO entrepot/re-export vs showroom, Contract/Spec-led, and Off-price/Closeout channels).
// Strictly separates confirmed facts, reasonable hypotheses (inference), and human-only unknowns.
// Never infers title ownership, authorized agency, OEM outsourcing, sub-distribution,
// re-export status, MOQ, channel power, or credit/stock terms from company type, signal, or catalogue alone.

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
  TYPED: ['Confirmed role', '已證實角色'],
  NEEDS_HUMAN: ['Ask a human', '待人工確認'],
  UNKNOWN: ['Role unknown', '角色未知'],
})

export const EVIDENCE_LEVELS = Object.freeze({
  confirmed: ['Confirmed', '已證實'],
  inferred: ['Inference', '合理推測'],
  unknown: ['Needs verification', '待人工確認'],
})

export const TRADE_POSITIONS = Object.freeze({
  importer_master: { label: ['Importer / master wholesaler', '進口／一級批發'], short: ['Importer?', '進口批發候選'], takesTitle: 'unknown' },
  authorized_distributor: { label: ['Authorized distributor', '授權區域經銷'], short: ['Auth. dist.', '授權經銷'], takesTitle: 'unknown' },
  distributor_candidate: { label: ['Distributor / channel candidate', '經銷候選（層級待核）'], short: ['Dist. clue', '經銷候選'], takesTitle: 'unknown' },
  sub_distributor: { label: ['Sub-distributor / dealer', '二級區域經銷'], short: ['Sub-dist.', '二級經銷'], takesTitle: 'unknown' },
  wholesaler_candidate: { label: ['Wholesale candidate', '批發候選（層級待核）'], short: ['Wholesale clue', '批發候選'], takesTitle: 'unknown' },
  retailer_showroom: { label: ['Retailer / showroom candidate', '零售／展示候選'], short: ['Retail clue', '零售候選'], takesTitle: 'unknown' },
  brand_operator: { label: ['Brand operator (channel role TBD)', '品牌營運方（通路角色待核）'], short: ['Brand clue', '品牌候選'], takesTitle: 'unknown' },
  commercial_agent: { label: ['Commercial agent / broker', '代理／撮合（佣金）'], short: ['Agent', '佣金代理'], takesTitle: false },
  purchasing_agent: { label: ['Purchasing agent', '專案採購代辦'], short: ['Buyer agent', '採購代辦'], takesTitle: false },
  project_contractor: { label: ['Project contractor candidate', '工程承包候選'], short: ['Contractor clue', '工程候選'], takesTitle: 'unknown' },
  specifier_influencer: { label: ['Specifier (non-buyer?)', '規格影響者（未必買方）'], short: ['Specifier clue', '規格影響者'], takesTitle: 'n/a' },
  maker_end: { label: ['Manufacturer (maker)', '製造端候選'], short: ['Maker clue', '製造端'], takesTitle: 'n/a' },
  unknown: { label: ['Position pending', '位置待核'], short: ['Role TBD', '位置待核'], takesTitle: 'unknown' },
})

export const DEMAND_ENGINES = Object.freeze({
  channel_led: { label: ['Stock & resell clue', '通路補貨線索'], short: ['Stock clue', '補貨線索'] },
  project_led: { label: ['Project / spec-led clue', '專案規格線索'], short: ['Spec clue', '專案線索'] },
  hybrid: { label: ['Hybrid / dual-track clue', '雙軌並行線索'], short: ['Hybrid clue', '雙軌線索'] },
  unknown: { label: ['Driver pending', '驅動待核'], short: ['Driver TBD', '驅動待核'] },
})

export const SOURCING_TAGS = Object.freeze({
  oem_private_label: ['OEM / private label', '貼牌／委外補線'],
  maker_buyer: ['Maker-buyer?', '製造兼採購？'],
  off_price_closeout: ['Closeout / surplus', '次級清倉'],
})

const TITLE_LABELS = {
  true: {
    confirmed: ['Takes title (confirmed)', '已證實買斷'],
    inferred: ['Title inferred', '推測買斷（待核）'],
    unknown: ['Title TBD', '買斷待核'],
  },
  false: {
    confirmed: ['No title (confirmed)', '已證實不買斷'],
    inferred: ['No-title inferred', '推測佣金／不買斷'],
    unknown: ['Title TBD', '買斷待核'],
  },
  unknown: {
    confirmed: ['Title TBD', '買斷待核'],
    inferred: ['Title TBD', '買斷待核'],
    unknown: ['Title TBD', '買斷待核'],
  },
  'n/a': {
    confirmed: ['Non-merchant', '非買賣主體'],
    inferred: ['Non-merchant clue', '可能非買賣主體'],
    unknown: ['Non-merchant TBD', '買賣主體待核'],
  },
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

export function titleDisplayLabel(anatomy, zh = true) {
  const i = zh ? 1 : 0
  const rawVal = anatomy?.takesTitle
  const key = rawVal === true ? 'true' : rawVal === false ? 'false' : rawVal === 'n/a' ? 'n/a' : 'unknown'
  const status = anatomy?.titleStatus === 'confirmed'
    ? 'confirmed'
    : (anatomy?.titleStatus === 'inferred' ? 'inferred' : 'unknown')
  return (TITLE_LABELS[key]?.[status] ?? TITLE_LABELS.unknown.unknown)[i]
}

export function deriveAnatomy(row) {
  const channelEn = Array.isArray(row?.channel) ? String(row.channel[0] ?? '') : ''
  const evidenceCount = Array.isArray(row?.evidence) ? row.evidence.length : 0
  const hasDomain = Boolean(row?.domain)
  const type = row?.type || ''

  const identified = (!hasDomain && evidenceCount === 0)
    ? 'NOT_IDENTIFIED_THIS_ROUND'
    : (row?.score === null || !type ? 'PARTIAL' : 'Y')

  // Only accept explicitly verified overrides (never inferred from company type, signal score, or catalogue alone).
  const verified = row?.verifiedAnatomy && typeof row.verifiedAnatomy === 'object' ? row.verifiedAnatomy : null
  const confirmedTitle = verified?.takesTitle === true || verified?.takesTitle === false
    ? verified.takesTitle
    : 'unknown'
  const titleStatus = confirmedTitle !== 'unknown' ? 'confirmed' : 'unknown'

  let tradePosition = 'unknown'
  let demandEngine = CHANNEL_ENGINE[channelEn] ?? 'unknown'
  const confirmedSourcingTags = Array.isArray(verified?.sourcingTags)
    ? verified.sourcingTags.filter(t => Object.hasOwn(SOURCING_TAGS, t))
    : []
  const inferredHypotheses = []
  const observedFacts = []

  if (row?.domain) observedFacts.push('domain_listed')
  if (evidenceCount > 0) observedFacts.push('directory_or_catalogue_record')
  if (channelEn) observedFacts.push(`channel_label:${channelEn}`)

  if (channelEn === 'Design studio') {
    tradePosition = 'specifier_influencer'
    demandEngine = 'project_led'
    inferredHypotheses.push('specifier_not_buyer')
  } else if (row?.id === 'sg1') {
    // Local printing workshop clue: do not infer dealer tier or overseas factory sourcing.
    tradePosition = 'unknown'
    demandEngine = 'project_led'
    inferredHypotheses.push('local_print_only_possible')
  } else if (type === 'importer') {
    tradePosition = 'importer_master'
    inferredHypotheses.push('direct_import_unverified')
  } else if (type === 'distributor') {
    // Do NOT infer authorized_distributor or sub_distributor from signal score or catalogue alone.
    tradePosition = 'distributor_candidate'
    inferredHypotheses.push('distributor_tier_and_title_unverified')
  } else if (type === 'wholesaler') {
    // Do NOT infer sub-distributor tier without supplier/import-chain evidence.
    tradePosition = 'wholesaler_candidate'
    if (demandEngine === 'unknown') demandEngine = 'channel_led'
    inferredHypotheses.push('wholesale_tier_unverified')
  } else if (type === 'retailer') {
    tradePosition = 'retailer_showroom'
    if (demandEngine === 'unknown') demandEngine = 'channel_led'
  } else if (type === 'brand') {
    // Do NOT map brand to authorized_distributor or confirmed OEM outsourcing.
    tradePosition = 'brand_operator'
    if (demandEngine === 'unknown') demandEngine = 'hybrid'
    inferredHypotheses.push('oem_possible_not_confirmed')
  } else if (type === 'manufacturer') {
    // Do NOT assume a manufacturer buys externally without procurement evidence.
    tradePosition = 'maker_end'
    inferredHypotheses.push('maker_external_buying_unconfirmed')
  } else if (type === 'contractor') {
    tradePosition = 'project_contractor'
    demandEngine = 'project_led'
    inferredHypotheses.push('contractor_title_unverified')
  }

  const posMeta = TRADE_POSITIONS[tradePosition] ?? TRADE_POSITIONS.unknown
  const takesTitle = confirmedTitle !== 'unknown'
    ? confirmedTitle
    : (posMeta.takesTitle === 'n/a' ? 'n/a' : 'unknown')
  const effectiveTitleStatus = confirmedTitle !== 'unknown'
    ? 'confirmed'
    : (takesTitle === 'n/a' ? 'inferred' : 'unknown')

  const hasVerifiedRole = Boolean(verified?.roleConfirmed === true && type)
  const roleStatus = identified === 'NOT_IDENTIFIED_THIS_ROUND' || !type
    ? 'UNKNOWN'
    : (hasVerifiedRole ? 'TYPED' : 'NEEDS_HUMAN')

  const evidenceLevels = {
    tradePosition: verified?.tradePositionConfirmed ? 'confirmed' : (tradePosition === 'unknown' ? 'unknown' : 'inferred'),
    takesTitle: effectiveTitleStatus,
    demandEngine: verified?.demandEngineConfirmed ? 'confirmed' : (demandEngine === 'unknown' ? 'unknown' : 'inferred'),
    sourcingTags: confirmedSourcingTags.length ? 'confirmed' : (inferredHypotheses.length ? 'inferred' : 'unknown'),
    reexportHub: verified?.reexportHubConfirmed ? 'confirmed' : 'unknown',
    channelPower: 'unknown',
    serviceTerms: 'unknown',
    moq: 'unknown',
  }

  // Public web pages rarely disclose title transfer, agency exclusivity, OEM outsourcing,
  // re-export status, MOQ, channel power, or stock/credit terms.
  return {
    identified,
    roleStatus,
    tradePosition: verified?.tradePositionConfirmed && Object.hasOwn(TRADE_POSITIONS, verified.tradePosition)
      ? verified.tradePosition
      : tradePosition,
    takesTitle,
    titleStatus: effectiveTitleStatus,
    demandEngine,
    sourcingTags: confirmedSourcingTags,
    observedFacts,
    inferredHypotheses,
    evidenceLevels,
    reexportHub: verified?.reexportHubConfirmed && ['yes', 'no'].includes(verified.reexportHub)
      ? verified.reexportHub
      : 'unknown',
    channelPower: 'unknown',
    serviceTerms: 'unknown',
    moqStatus: 'unknown',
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

  const titleConfirmed = anatomy.titleStatus === 'confirmed' && (anatomy.takesTitle === true || anatomy.takesTitle === false)

  if (anatomy.tradePosition === 'specifier_influencer') {
    q.push(zh
      ? '你們只負責選品設計，還是也直接開單採購？實際下單的是哪一方？'
      : 'Do you specify materials only, or also issue purchase orders directly?')
  } else if (anatomy.tradePosition === 'maker_end') {
    q.push(zh
      ? '自家工廠不做的互補品類，是否對外向海外工廠採購？'
      : 'Do you source complementary lines externally from overseas factories?')
  } else if (anatomy.tradePosition === 'brand_operator') {
    q.push(zh
      ? '哪些品線維持既有廠／自留，哪些補線開放新工廠 OEM 試單？'
      : 'Which lines stay with current makers, and which open to new OEM suppliers?')
  } else if (titleConfirmed) {
    // Never ask whether they take title when title transfer is already confirmed.
    q.push(zh
      ? (anatomy.takesTitle === true
        ? '已確認買斷條件下，目前是直接從海外工廠進口，還是透過區域進口商供貨？試單 MOQ 為何？'
        : '已確認不買斷（佣金／代辦）模式下，實際簽發採購單與決定 MOQ 的買方是誰？')
      : (anatomy.takesTitle === true
        ? 'Given confirmed title transfer, do you import directly from factories or buy via a regional importer, and what is your trial MOQ?'
        : 'Given confirmed non-title/agency terms, who issues the purchase order and sets trial MOQ?'))
  } else if (anatomy.tradePosition === 'project_contractor') {
    q.push(zh
      ? '材料是由你們買斷備料，還是由業主或採購代辦指定後再下單？'
      : 'Do you purchase material under your own title, or order only what the owner specifies?')
  } else if (['authorized_distributor', 'distributor_candidate', 'sub_distributor', 'wholesaler_candidate', 'importer_master'].includes(anatomy.tradePosition)) {
    q.push(zh
      ? '這條線是你們買斷直接進口、向本地總代理取貨，還是佣金代理？是否具官方授權？'
      : 'Do you import and take title directly, buy from a local master distributor, or act on commission—and is there official authorization?')
  } else {
    q.push(zh
      ? '這條線由誰買斷下單？你們扮演進口、經銷、零售還是代辦角色？'
      : 'Who takes title and issues the PO—importer, distributor, retailer, or purchasing agent?')
  }

  if (anatomy.demandEngine === 'project_led' || anatomy.demandEngine === 'hybrid' || anatomy.demandEngine === 'unknown') {
    q.push(zh
      ? '這類產品是常規備貨補貨為主還是專案報價？起訂量（MOQ）、庫存與帳期由誰決定？'
      : 'Is this mostly stock-and-resell or project-quoted, and who sets MOQ, stock, and credit terms?')
  } else {
    q.push(zh
      ? '是否備庫存並提供下游帳期，還是按單採購？試單起訂量（MOQ）為何？'
      : 'Do you hold stock and extend trade credit, or order back-to-back? What is your trial MOQ?')
  }

  return q.slice(0, 2)
}

const HYPOTHESIS_LABELS = {
  specifier_not_buyer: ['Likely specifier (verify PO owner)', '推測為規格影響者（須核買方）'],
  local_print_only_possible: ['Local print only? (verify direct import)', '可能僅本地加工（須核直採）'],
  direct_import_unverified: ['Direct import unverified', '是否直接進口待核'],
  distributor_tier_and_title_unverified: ['Tier & authorization unverified', '經銷層級與授權待核'],
  wholesale_tier_unverified: ['Primary vs sub-wholesale unverified', '一級／二級批發待核'],
  oem_possible_not_confirmed: ['OEM / private label unverified', '是否貼牌／OEM 待核'],
  maker_external_buying_unconfirmed: ['External buying unconfirmed', '是否對外採購待核'],
  contractor_title_unverified: ['Owner-specified vs title TBD', '業主指定或自購待核'],
}

export function formatAnatomyChips(anatomy, zh = true) {
  const i = zh ? 1 : 0
  const pos = TRADE_POSITIONS[anatomy.tradePosition] ?? TRADE_POSITIONS.unknown
  const eng = DEMAND_ENGINES[anatomy.demandEngine] ?? DEMAND_ENGINES.unknown
  const chips = [titleDisplayLabel(anatomy, zh), pos.short[i], eng.short[i]]
  for (const tag of anatomy.sourcingTags || []) {
    if (SOURCING_TAGS[tag]) chips.push(SOURCING_TAGS[tag][i])
  }
  return chips
}

function levelBadge(level, zh) {
  const meta = EVIDENCE_LEVELS[level] ?? EVIDENCE_LEVELS.unknown
  return `<span class="ev-tag ev-${esc(level)}">${esc(meta[zh ? 1 : 0])}</span>`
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
      <summary>${zh ? '待人工確認 · 留給人問' : 'Ask a human (unverified)'}</summary>
      <ul>${qs.map(q => `<li>${esc(q)}</li>`).join('')}</ul>
    </details>`
}

export function renderAnatomyBlock(anatomy, zh = true) {
  const i = zh ? 1 : 0
  const pos = TRADE_POSITIONS[anatomy.tradePosition] ?? TRADE_POSITIONS.unknown
  const eng = DEMAND_ENGINES[anatomy.demandEngine] ?? DEMAND_ENGINES.unknown
  const idLabel = (IDENTIFIED_STATES[anatomy.identified] ?? IDENTIFIED_STATES.PARTIAL)[i]
  const roleLabel = (ROLE_STATUS[anatomy.roleStatus] ?? ROLE_STATUS.UNKNOWN)[i]
  const tags = (anatomy.sourcingTags || []).map(t => SOURCING_TAGS[t]?.[i]).filter(Boolean)
  const hypText = (anatomy.inferredHypotheses || []).map(h => HYPOTHESIS_LABELS[h]?.[i]).filter(Boolean)
  const qs = anatomyQuestions(anatomy, zh)
  const lv = anatomy.evidenceLevels || {}

  return `<section class="anatomy-card" aria-label="${zh ? '買家三軸解剖' : '3-axis buyer anatomy'}">
    <div class="anatomy-head">
      <strong>${zh ? '買家三軸解剖 · 已證實 vs 推測 vs 待問' : '3-Axis Buyer Anatomy'}</strong>
      <span class="anat-chip anat-status-${esc(anatomy.roleStatus.toLowerCase())}">${esc(roleLabel)}</span>
    </div>
    <dl class="anatomy-grid">
      <div><dt>${zh ? '1. 貨物流位置' : '1. Trade position'} ${levelBadge(lv.tradePosition, zh)}</dt><dd>${esc(pos.label[i])} <small>(${esc(titleDisplayLabel(anatomy, zh))})</small></dd></div>
      <div><dt>${zh ? '2. 需求驅動' : '2. Demand engine'} ${levelBadge(lv.demandEngine, zh)}</dt><dd>${esc(eng.label[i])}</dd></div>
      <div><dt>${zh ? '3. 策略／次級標籤' : '3. Sourcing tags'} ${levelBadge(lv.sourcingTags, zh)}</dt><dd>${esc(tags.length ? tags.join(' · ') : (hypText.length ? hypText.join('；') : (zh ? '無已證實訊號' : 'None confirmed')))}</dd></div>
      <div><dt>${zh ? '識別／轉口狀態' : 'Identity / re-export'} ${levelBadge(lv.reexportHub, zh)}</dt><dd>${esc(idLabel)} · ${anatomy.reexportHub === 'yes' ? (zh ? '已證實轉口' : 'Confirmed re-export') : anatomy.reexportHub === 'no' ? (zh ? '非轉口' : 'Non-re-export') : (zh ? '轉口待核' : 'Re-export TBD')}</dd></div>
    </dl>
    <div class="anatomy-ask">
      <b>${zh ? '待人工確認（MOQ／買斷／授權／庫存／帳期／議價權）：' : 'Needs human verification (MOQ, title, authorization, stock, credit, channel power):'}</b>
      <ul>${qs.map(q => `<li>${esc(q)}</li>`).join('')}</ul>
    </div>
    <small class="anatomy-fine">${zh
      ? '嚴格區分已證實、合理推測與待人工確認；不依公司類型、示範分數或型錄單獨推定買斷、授權經銷、二級經銷、OEM 或轉口。'
      : 'Separates confirmed facts, inferences, and unknowns. Title, authorization, sub-distribution, OEM, and re-export are never inferred from type, score, or catalogue alone.'}</small>
  </section>`
}

export function anatomyPromptSchema() {
  return {
    identified: 'Y | PARTIAL | NOT_IDENTIFIED_THIS_ROUND | REFUTED',
    roleStatus: 'TYPED | NEEDS_HUMAN | UNKNOWN',
    tradePosition: 'importer_master | authorized_distributor | distributor_candidate | sub_distributor | wholesaler_candidate | retailer_showroom | brand_operator | commercial_agent | purchasing_agent | project_contractor | specifier_influencer | maker_end | unknown',
    takesTitle: 'true | false | unknown (must default to unknown without direct contract/customs/policy proof)',
    titleStatus: 'confirmed | inferred | unknown',
    reexportHub: 'yes | no | unknown (never infer solely from port city or showroom count)',
    demandEngine: 'channel_led | project_led | hybrid | unknown',
    sourcingTags: ['oem_private_label', 'maker_buyer', 'off_price_closeout'],
    humanOnlyFields: ['moq', 'channelPower', 'stocking', 'assortmentCuration', 'tradeCreditTerms', 'advanceFinancing', 'buyingAuthority', 'switchingIntent'],
  }
}
