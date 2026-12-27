import { weights } from './model.js?v=14'
import { types } from './providers.js?v=10'
import { copy } from './copy.js?v=2'
import { tier, tierClass } from './guide.js?v=12'
import { deriveAnatomy, formatAnatomyChips, anatomyQuestions, renderAnatomyCompact, IDENTIFIED_STATES, ROLE_STATUS, titleDisplayLabel } from './anatomy.js?v=2'

const esc = v => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export const LENS_IDS = Object.freeze(['balanced', 'evidence', 'channel'])
export const CHECK_KEYS = Object.freeze(['entity', 'authority', 'terms'])

export const lenses = Object.freeze({
  balanced: {
    id: 'balanced',
    name: ['Balanced', '均衡探索'],
    hint: [
      'Default mix across product, role, market, channel, contact and source count.',
      '預設均衡配重，兼顧產品、角色、市場、通路、聯絡與來源數。'
    ],
    weights: weights
  },
  evidence: {
    id: 'evidence',
    name: ['Evidence-first', '證據優先'],
    hint: [
      'Source count rises to 40%: two-source leads overtake single-source role matches.',
      '來源權重拉高至 40%：雙來源企業會超前只有單一來源的目標角色。'
    ],
    weights: Object.freeze({ product: 20, type: 10, market: 10, channel: 10, contact: 10, evidence: 40 })
  },
  channel: {
    id: 'channel',
    name: ['Channel-first', '通路直攻'],
    hint: [
      'Role (35%) and channel signal (25%) lead: prioritizes direct buying channels over mixed roles.',
      '角色（35%）與通路訊號（25%）合計 60%：優先排序吻合目標通路的企業。'
    ],
    weights: Object.freeze({ product: 20, type: 35, market: 10, channel: 25, contact: 5, evidence: 5 })
  }
})

export function isLens(id) {
  return LENS_IDS.includes(id)
}

export function lensConfig(id) {
  return (lenses[id] ?? lenses.balanced).weights
}

export function normalizeChecks(list) {
  if (!Array.isArray(list)) return []
  return CHECK_KEYS.filter(k => list.includes(k))
}

export function marketCode(row) {
  const id = String(row?.id ?? '')
  if (id.startsWith('pet')) return 'jp'
  if (id.startsWith('pack-')) return 'sg'
  const prefix = id.slice(0, 2)
  return ['ae', 'de', 'us', 'sg', 'jp', 'uk', 'au'].includes(prefix) ? prefix : 'generic'
}

const checkCatalog = {
  ae: {
    entity: ['Verified company registry and active wallpaper range', '已核對公司登記與實際壁紙銷售品類'],
    authority: ['Confirmed direct import authority for new wallpaper lines', '已確認可直接向海外引進新系列壁紙'],
    terms: ['Confirmed roll width (53/106 cm), fire test reports and review timing', '已確認卷寬規格、防火／工程測報與選品時程']
  },
  de: {
    entity: ['Verified company registry and ready-made curtain lines', '已核對公司登記與成品窗簾銷售品項'],
    authority: ['Confirmed whether store or central buying approves new curtains', '已確認由門市或集團採購核准新款上架'],
    terms: ['Confirmed fabric/wash test reports and seasonal listing window', '已確認布料／水洗測試報告與換季上架時程']
  },
  au: {
    entity: ['Verified the operator and insulated bottle line','已核對交易主體和保溫瓶系列'],
    authority: ['Verified who approves suppliers and colour samples','已核對選廠與色樣核准權'],
    terms: ['Checked lid minimums and written liability for the balance','已核對蓋色底量與餘量承購文件']
  },
  us: {
    entity: ['Verified brand operator and finished carry-on range', '已核對品牌營運主體與硬殼登機箱產品線'],
    authority: ['Confirmed who approves new suitcase models and factories', '已確認誰核准新款登機箱與代工廠（非僅換輪維修）'],
    terms: ['Confirmed cabin size specs, wheel tests and warranty spare terms', '已確認登機尺寸、輪組測報與保固零件分攤']
  },
  sg: {
    entity: ['Verified company registry and corporate bag catalogue', '已核對公司登記與企業禮贈品背包業務'],
    authority: ['Confirmed direct factory sourcing (not local stock printing only)', '已確認可向新工廠直採（非僅本地現貨加印）'],
    terms: ['Confirmed sample approver, review date and 100-unit trial terms', '已確認批樣窗口、評選日期與 100 件試單條件']
  },
  jp: {
    entity: ['Verified the business and its pet travel range', '已核對企業主體與寵物外出用品'],
    authority: ['Identified who buys and who approves the range', '已確認實際採購方與選品核准單位'],
    terms: ['Confirmed mixed-colour MOQ per colour and replenishment cadence', '已確認混色試單每色最低量與補貨週期']
  },
  uk: {
    entity: ['Verified the trading entity and its finished umbrella range', '已核對交易主體與成品傘系列'],
    authority: ['Identified who approves new factories and umbrella samples', '已釐清新傘廠與傘樣的核准權'],
    terms: ['Checked factory minimum per colour, printing costs and lead time', '已分開核對整傘每色底量、印刷費與交期']
  },
  generic: {
    entity: ['Verified company registration and active product range', '已核對公司登記主體與實際販售品類'],
    authority: ['Confirmed direct purchasing and sample-approval authority', '已確認直接採購與批樣核准權限'],
    terms: ['Confirmed trial order specs, test reports and review schedule', '已確認試單規格、測報需求與評選時程']
  }
}

export function gateChecks(row, zh) {
  const pack = checkCatalog[marketCode(row)] ?? checkCatalog.generic
  return CHECK_KEYS.map(key => ({ key, label: pack[key][zh ? 1 : 0] }))
}

export function evaluateGate(row, checkedKeys = [], zh = false) {
  const clean = normalizeChecks(checkedKeys)
  const items = gateChecks(row, zh).map(item => ({ ...item, done: clean.includes(item.key) }))
  const done = items.filter(i => i.done).length
  const total = items.length
  const blocked = !!row?.supplyGaps?.length
  const unknown = row?.score === null

  let level = 'hold'
  if (blocked) level = 'blocked'
  else if (unknown || done === 0) level = 'hold'
  else if (done < total) level = 'catalogue'
  else level = 'ready'

  const meta = {
    blocked: {
      badge: zh ? '先停 · 供貨條件未符' : 'Hold · Supply gaps open',
      action: zh ? '供貨門檻尚未符合此通路；即使背景已查，仍須先解供貨缺口再談試單。' : 'Supply terms conflict with this route. Resolve supply gaps before proposing a trial.'
    },
    hold: {
      badge: zh ? '先停 · 背景待核（US$0）' : 'Hold · Verify basics ($0)',
      action: unknown
        ? (zh ? '品類與買家角色尚未確認；先核對主體與官網，不投入樣品或報價。' : 'Product and role are unconfirmed. Verify company basics first; spend $0.')
        : (zh ? '尚未完成任一查核；先補齊主體與採購權資訊，暫不寄樣。' : 'No checks completed yet. Verify basics and buying authority before spending on samples.')
    },
    catalogue: {
      badge: zh ? '可寄電子型錄 · 暫不寄樣（US$0）' : 'Catalogue only · Hold samples ($0)',
      action: zh ? '可先送電子型錄與關鍵一問（支出 US$0），待三項門檻全數確認再提送樣申請。' : 'Share a digital catalogue and verify remaining gaps ($0 outlay) before requesting a sample.'
    },
    ready: {
      badge: zh ? '達標 · 可提報單件送審' : 'Ready · Request 1-sample approval',
      action: zh ? '三項行前查核皆已勾選；可整理依據提報主管核准一件現貨送審（仍不自動寄出）。' : 'All three pre-outreach checks ticked. Escalate to manager to approve one stock sample (no auto-send).'
    }
  }[level]

  return {
    level,
    done,
    total,
    badge: meta.badge,
    action: meta.action,
    items,
    verified: items.filter(i => i.done).map(i => i.label),
    open: items.filter(i => !i.done).map(i => i.label)
  }
}

export function renderLensBar(activeLens, zh) {
  const current = lenses[activeLens] ?? lenses.balanced
  const buttons = LENS_IDS.map(id => {
    const item = lenses[id]
    return `<button type="button" data-lens="${id}" aria-pressed="${id === current.id}">${esc(item.name[zh ? 1 : 0])}</button>`
  }).join('')
  return `<div class="lens-bar" role="region" aria-label="${zh ? '商業評分視角' : 'Scoring priority lens'}">
    <div class="lens-row">
      <span class="lens-label">${zh ? '評分視角' : 'Priority lens'}</span>
      <div class="lens-group" role="group" aria-label="${zh ? '切換權重配置' : 'Weight profile'}">${buttons}</div>
    </div>
    <p class="lens-note" data-active-lens="${current.id}">${esc(current.hint[zh ? 1 : 0])}</p>
  </div>`
}

export function renderGateMarkup(row, checkedKeys, zh) {
  const gate = evaluateGate(row, checkedKeys, zh)
  const unknown = row?.score === null
  const checksHtml = gate.items.map(item => {
    const disabled = unknown && item.key !== 'entity'
    return `<label class="gate-item ${item.done ? 'is-done' : ''} ${disabled ? 'is-disabled' : ''}">
      <input type="checkbox" data-gate-check="${item.key}" ${item.done ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
      <span>${esc(item.label)}</span>
    </label>`
  }).join('')

  return `<section class="gate-card gate-${gate.level}" aria-labelledby="gate-heading">
    <div class="gate-head">
      <strong id="gate-heading">${zh ? '首次接觸前查核門檻' : 'Pre-outreach readiness gate'}</strong>
      <span class="gate-count">${gate.done} / ${gate.total}</span>
    </div>
    <div class="gate-badge" role="status">${esc(gate.badge)}</div>
    <p class="gate-action">${esc(gate.action)}</p>
    <div class="gate-list">${checksHtml}</div>
    <small class="gate-fine">${zh ? '由人手動勾選記錄查證進度；只存本機瀏覽器，不代表已自動核實。' : 'Manual verification log saved locally only; does not auto-verify accounts.'}</small>
  </section>`
}

export function renderCompareDeck(host, rows, options) {
  const { on = true, picked, zh, activeLens, getChecks, approach, extraProductQuestion, risk, selectedId } = options
  const t = (en, cn) => zh ? cn : en
  const label = pair => pair ? t(...pair) : t(...copy.unknown)
  const tr = k => label(copy[k])

  if (rows.length < 2) {
    const need = 2 - rows.length
    host.hidden = false
    host.innerHTML = `<div class="compare-empty">
      <strong>${t('Side-by-side decision matrix', '候選並排決策矩陣')}</strong>
      <p>${t(`Shortlist ${need} more ${need === 1 ? 'company' : 'companies'} to compare scores, evidence gaps and readiness gates side by side.`, `再加入 ${need} 家企業到候選名單，即可在此並排比對配分、證據缺口與出手門檻。`)}</p>
    </div>`
    return
  }

  const ids = picked ?? rows.slice(0, 4).map(r => r.id)
  const shown = rows.filter(r => ids.includes(r.id)).slice(0, 4)
  const mode = `<div class="compare-mode" role="group" aria-label="${t('Shortlist view', '候選檢視方式')}">
    <button type="button" data-compare-mode="off" aria-pressed="${!on}">${t('List', '名單')} ${rows.length}</button>
    <button type="button" data-compare-mode="on" aria-pressed="${on}">${t('Side by side', '並排比較')} ${shown.length} / ${rows.length}</button></div>`
  host.hidden = false
  host.classList.toggle('is-list', !on)
  if (!on) { host.innerHTML = mode; return }
  const full = shown.length >= 4
  const picker = `<fieldset class="compare-picker"><legend>${t(`Selected ${shown.length} of ${rows.length}. Up to four side by side.`, `已選 ${shown.length}／共 ${rows.length} 家，並排最多四家。`)}</legend>
    ${rows.map(r => { const c = shown.includes(r); return `<label class="${!c && full ? 'is-off' : ''}"><input type="checkbox" data-compare-pick="${esc(r.id)}" ${c ? 'checked' : ''} ${!c && full ? 'disabled' : ''}>${esc(r.name)}</label>` }).join('')}
    ${full && rows.length > 4 ? `<small>${t('Untick one to choose another.', '先取消一家，才能換另一家。')}</small>` : ''}</fieldset>`
  const topScore = Math.max(...shown.map(r => r.score ?? -1))
  const topSources = Math.max(...shown.map(r => r.evidence.length))
  const lensName = (lenses[activeLens] ?? lenses.balanced).name[zh ? 1 : 0]

  const cards = shown.map(r => {
    const gate = evaluateGate(r, getChecks(r.id), zh)
    const k = tier(r.score)
    const isTopFit = r.score !== null && r.score === topScore && shown.filter(x => x.score === topScore).length < shown.length
    const isTopEvidence = r.evidence.length > 0 && r.evidence.length === topSources && shown.filter(x => x.evidence.length === topSources).length < shown.length
    const tags = [
      isTopFit ? `<span class="cmp-tag cmp-fit">${t('Top fit', '目前最高分')}</span>` : '',
      isTopEvidence ? `<span class="cmp-tag cmp-ev">${t('Strongest sources', '來源最完整')}</span>` : '',
      r.supplyGaps?.length ? `<span class="cmp-tag cmp-warn">${t('Supply gap', '供貨缺口')}</span>` : ''
    ].filter(Boolean).join('')

    const dims = r.parts.map(p => {
      return `<div class="cmp-dim">
        <span>${esc(tr(p.key))}</span>
        <meter class="cmp-meter" min="0" max="${p.weight || 1}" value="${p.points}" aria-label="${esc(tr(p.key))}"></meter>
        <b>${p.factor === null ? '?' : Number(p.points.toFixed(1))}/${p.weight}</b>
      </div>`
    }).join('')

    return `<article class="cmp-card ${selectedId === r.id ? 'is-selected' : ''}" data-compare-id="${esc(r.id)}">
      <div class="cmp-top">
        <div>
          <h3>${esc(r.name)}</h3>
          <small>${esc(label(r.country))} · ${esc(label(types[r.type]))}</small>
        </div>
        <span class="score ${tierClass(k)}">${r.score === null ? tr('unknown') : k}</span>
      </div>
      ${tags ? `<div class="cmp-tags">${tags}</div>` : ''}
      ${renderAnatomyCompact(deriveAnatomy(r), zh)}
      <div class="cmp-gate gate-${gate.level}">
        <b>${esc(gate.badge)}</b>
        <span>${t('Checks', '查核')} ${gate.done}/${gate.total}</span>
      </div>
      <div class="cmp-dims">${dims}</div>
      <dl class="cmp-meta">
        <dt>${t('Evidence', '來源可信度')}</dt>
        <dd>${esc(tr(r.confidence))}（${r.evidence.length}）· ${esc(r.contact ?? t('No inbox', '無信箱'))}</dd>
        <dt>${t('Main risk', '主要風險')}</dt>
        <dd>${esc(risk(r))}</dd>
        <dt>${t('First question', '建議第一問')}</dt>
        <dd>${esc(approach(r))}</dd>
        ${extraProductQuestion?.(r) ? `<dt>${esc(tr('productQuestion'))}</dt><dd class="cmp-product-q">${esc(extraProductQuestion(r))}</dd>` : ''}
      </dl>
      <div class="cmp-actions">
        <button type="button" data-compare-open="${esc(r.id)}">${t('Inspect', '檢視詳情')}</button>
        <button type="button" data-compare-remove="${esc(r.id)}">${t('Remove', '移出候選')}</button>
      </div>
    </article>`
  }).join('')

  host.innerHTML = `${mode}${picker}<div class="compare-head">
    <div>
      <h2>${t('Shortlist decision matrix', '候選並排決策矩陣')} <span>(${shown.length}${rows.length > 4 ? ' / ' + rows.length : ''})</span></h2>
      <p>${t(`Lens: ${lensName} · Synthetic comparison for research priority only`, `目前視角：${lensName} · 僅用於排定研究與查證順序`)}</p>
    </div>
    <button type="button" id="comparePrint" ${shown.length < 2 ? 'disabled' : ''}>${t('Print comparison', '列印比較簡報')}</button>
  </div>
  ${shown.length < 2 ? `<p>${t('Choose at least two companies to compare.', '至少選兩家才能比較。')}</p>` : ''}
  <div class="compare-grid cols-${shown.length}">${cards}</div>`
}

export function buildComparePrint(rows, options) {
  const { all = rows, zh, activeLens, getChecks, approach, productQuestion, risk } = options
  const t = (en, cn) => zh ? cn : en
  const label = pair => pair ? t(...pair) : t(...copy.unknown)
  const tr = k => label(copy[k])
  const lensName = (lenses[activeLens] ?? lenses.balanced).name[zh ? 1 : 0]
  const shown = rows.slice(0, 4)

  const rest = all.filter(r => !shown.includes(r))
  const headerCells = shown.map(r => `<th>${esc(r.name)}<br><small>${esc(label(r.country))} · ${esc(label(types[r.type]))}</small></th>`).join('')
  const rowHtml = (title, fn) => `<tr><th>${esc(title)}</th>${shown.map(r => `<td>${esc(fn(r))}</td>`).join('')}</tr>`

  const table = `<table class="cmp-print-table">
    <thead><tr><th>${t('Dimension', '比較維度')}</th>${headerCells}</tr></thead>
    <tbody>
      ${rowHtml(t('Research tier', '研究等級'), r => r.score === null ? tr('unknown') : tier(r.score))}
      ${rowHtml(t('Buyer anatomy', '三軸解剖'), r => formatAnatomyChips(deriveAnatomy(r), zh).join(' · '))}
      ${rowHtml(t('Identity / role / title', '識別／角色／買斷'), r => { const a = deriveAnatomy(r); const i = zh ? 1 : 0; return `${(IDENTIFIED_STATES[a.identified] ?? IDENTIFIED_STATES.PARTIAL)[i]} · ${(ROLE_STATUS[a.roleStatus] ?? ROLE_STATUS.UNKNOWN)[i]} · ${titleDisplayLabel(a, zh)}` })}
      ${rowHtml(t('Readiness gate', '出手門檻'), r => { const g = evaluateGate(r, getChecks(r.id), zh); return `${g.badge} (${g.done}/${g.total})` })}
      ${rowHtml(t('Sources / contact', '來源數／示範信箱'), r => `${tr(r.confidence)} (${r.evidence.length}) · ${r.contact ?? tr('unknown')}`)}
      ${rowHtml(t('Ask a human', '留給人問'), r => anatomyQuestions(deriveAnatomy(r), zh).join('；'))}
      ${rowHtml(t('Verified checks', '已核實項目'), r => evaluateGate(r, getChecks(r.id), zh).verified.join('；') || t('None yet', '尚未勾選'))}
      ${rowHtml(t('Remaining gaps', '尚待確認'), r => evaluateGate(r, getChecks(r.id), zh).open.join('；') || t('All 3 ticked', '三項已勾選'))}
      ${rowHtml(t('Risk note', '風險提醒'), r => risk(r))}
      ${rowHtml(t('Recommended first question', '建議第一問'), r => approach(r))}
      ${productQuestion ? rowHtml(tr('productQuestion'), r => productQuestion(r) || t('Complete verification first', '先完成上述查核')) : ''}
    </tbody>
  </table>`

  return `<b>TRADERADAR　/　${t('SHORTLIST COMPARISON BRIEF · SYNTHETIC', '候選買家並排比較簡報 · 合成示範')}</b>
    <h1>${t('Shortlist Decision Matrix', '候選買家決策比較表')}</h1>
    <p>${t(`Priority lens: ${lensName}. Research priority only; example domains and inboxes are not for outreach.`, `評分視角：${lensName}。僅供內部研究排序與主管覆核；示範網域與信箱不可用於實際聯絡。`)}</p>
    <p>${t(`Comparing ${shown.length} of ${all.length} shortlisted companies.`, `候選共 ${all.length} 家，本表比較 ${shown.length} 家。`)}${rest.length ? ' ' + t('Not in this table: ', '未列入本表：') + esc(rest.map(r => r.name).join(zh ? '、' : ', ')) : ''}</p>
    ${table}`
}
