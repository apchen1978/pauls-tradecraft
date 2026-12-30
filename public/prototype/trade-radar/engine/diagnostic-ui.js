import { wheelCosts } from '../negotiation/terms.js?v=auto'
import { isQuick, quickCheck, stockDefaults, usesFloor, cover, productPicker } from './product-checks.js?v=auto'
// Module 4 + Cross-Industry Diagnostic UI Layer (P12-A / P12-B / P12-C)
// Parameter-driven, bilingual (zh/en) TradeRadar Diagnostic Desk bound to decoupled engines,
// versioned industry profiles (Hardware Tools · USA + Wallpaper & Building Materials · UAE),
// and strictly isolated DataConnectorBundles per industry.

import {
  DEFAULT_OWNER_THRESHOLDS,
  isValidIsoCalendarDate,
  todayIsoDate,
} from '../services/dataConnectors/interfaces.js?v=auto'
import { DEMO_REFERENCE_DATE } from '../services/dataConnectors/mock-provider.js?v=auto'
import { resolveConnector } from '../services/dataConnectors/registry.js?v=auto'
import {
  parseLocalImport,
  SAMPLE_BUYERS_CSV,
  SAMPLE_ORDERS_CSV,
  SAMPLE_WALLPAPER_BUYERS_CSV,
  SAMPLE_WALLPAPER_ORDERS_CSV,
} from '../services/dataConnectors/local-file-provider.js?v=auto'
import {
  loadExternalApiSettings,
  saveExternalApiSettings,
  setSessionApiKey,
  clearSessionApiKey,
  hasSessionApiKey,
} from '../services/dataConnectors/external-api-provider.js?v=auto'
import { evaluateTariffMargin } from './tariff-margin-engine.js?v=auto'
import {
  BUYER_FIELD_LABELS,
  pickTopEligibleBuyer,
  scoreBuyers,
} from './buyer-scoring-engine.js?v=auto'
import {
  analyzeReordersWithMeta,
  detectCrossSellOpportunities,
} from './reorder-radar-engine.js?v=auto'
import {
  AED_PER_USD_PEG,
  DEFAULT_INDUSTRY_ID,
  WALLPAPER_ROLL_SPECS,
  getIndustryProfile,
  normalizeIndustryId,
} from './industry-profiles.js?v=auto'
import {
  DEFAULT_MAX_ANNUAL_ROLLS,
  WALLPAPER_BOUNDS,
  WALLPAPER_BUYER_FIELD_LABELS,
  WALLPAPER_DEMO_REFERENCE_DATE,
  WALLPAPER_ROLE_LABELS,
  annotateWallpaperReorderCadence,
  evaluateWallpaperReserve,
  scoreWallpaperBuyers,
  validateWallpaperReserveInput,
} from './wallpaper-reserve-engine.js?v=auto'

const esc = (v) =>
  String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const fmtNum = (n, d = 2) =>
  Number.isFinite(Number(n))
    ? Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
    : '—'

const fmtInt = (n) => (Number.isFinite(Number(n)) ? Math.round(Number(n)).toLocaleString('en-US') : '—')

const ROLE_LABELS = {
  regional_wholesaler: ['Regional wholesaler', '區域批發商'],
  pro_contractor_supply: ['Pro contractor supply', '專業工程承包商通路'],
  hardware_distributor: ['Hardware distributor', '五金經銷商'],
  national_big_box: ['National big-box chain', '全國性大型連鎖通路'],
  ...WALLPAPER_ROLE_LABELS,
}

const TREND_LABELS = {
  declining: ['↓ Declining', '↓ 下滑（轉單訊號）'],
  flat: ['→ Flat', '→ 持平'],
  rising: ['↑ Rising', '↑ 上升'],
}

const TOLERANCE_LABELS = {
  high: ['High tolerance', '價格容忍度高'],
  medium: ['Medium tolerance', '價格容忍度中'],
  low: ['Low (price-driven)', '價格敏感／壓價風險'],
}

const STATUS_LABELS = {
  green: ['Healthy', '綠燈・達標'],
  yellow: ['Watch', '黃燈・接近紅線'],
  red: ['Risk Alert', '紅燈・低於門檻'],
}

const DRIVER_LABELS = {
  tariff: ['Seller duty share', '賣方負擔關稅'],
  fx: ['TWD FX appreciation', '台幣升值匯率侵蝕'],
  freight: ['Intl freight & insurance', '國際海運與保險'],
  us_service: ['US local fulfillment', '美國本地倉儲派送'],
  none: ['Within target', '無顯著侵蝕'],
}

const SOURCE_LABELS = {
  mock: ['Built-in Demo', '內建範例'],
  'mock-baseline': ['Editable Demo Baseline', '範例參數模板（可手動修改）'],
  'local-import': ['Local CSV / JSON Import', '本機匯入資料'],
  'external-api': ['External API Adapter', '外部 API 接口'],
  missing: ['Not imported (analysis paused)', '尚未匯入（已停用對應分析）'],
}

const emptyImportState = () => ({
  buyers: null,
  orders: null,
  fileName: '',
  statusMsg: null,
  errors: [],
  conflicts: [],
  missingPoRows: [],
  dateAnomalies: [],
})

/**
 * Mounts the self-contained Cross-Industry TradeRadar Diagnostic Engine inside `container`.
 * @param {HTMLElement} container
 * @param {{ getZh: () => boolean, onExit: () => void, onIndustryChange?: (id: string) => void }} host
 */
export function createDiagnosticDesk(container, host) {
  let activeIndustry = DEFAULT_INDUSTRY_ID // 'hardware-us' | 'wallpaper-ae'
  let fullOpen = false
  let activeTab = 'tariff' // 'tariff' | 'buyers' | 'reorder' | 'connectors'

  // Strict per-industry connector & import isolation (switching industries NEVER mixes data)
  const connectorModeByIndustry = {
    'hardware-us': 'mock',
    'wallpaper-ae': 'mock',
  }
  const sourceMetaByIndustry = {
    'hardware-us': { products: 'mock', buyers: 'mock', orders: 'mock', fileName: '' },
    'wallpaper-ae': { products: 'mock', buyers: 'mock', orders: 'mock', fileName: '' },
  }
  const localImportByIndustry = {
    'hardware-us': emptyImportState(),
    'wallpaper-ae': emptyImportState(),
  }
  const refDateByIndustry = {
    'hardware-us': DEMO_REFERENCE_DATE,
    'wallpaper-ae': WALLPAPER_DEMO_REFERENCE_DATE,
  }
  const refDateManualByIndustry = {
    'hardware-us': false,
    'wallpaper-ae': false,
  }
  const productsByIndustry = {
    'hardware-us': [],
    'wallpaper-ae': [],
  }
  const buyersByIndustry = {
    'hardware-us': [],
    'wallpaper-ae': [],
  }
  const ordersByIndustry = {
    'hardware-us': [],
    'wallpaper-ae': [],
  }
  const selectedSkuByIndustry = {
    'hardware-us': 'socket-wrench-set',
    'wallpaper-ae': 'ae-nonwoven-project-roll',
  }
  const workingInputsByIndustry = {
    'hardware-us': {},
    'wallpaper-ae': {},
  }
  const displayCurrencyByIndustry = {
    'hardware-us': 'USD',
    'wallpaper-ae': 'USD',
  }
  const initializedByIndustry = {
    'hardware-us': false,
    'wallpaper-ae': false,
  }
  const loadSeqByIndustry = {
    'hardware-us': 0,
    'wallpaper-ae': 0,
  }
  const importEpochByIndustry = {
    'hardware-us': 0,
    'wallpaper-ae': 0,
  }
  const importSeqByIndustry = {
    'hardware-us': 0,
    'wallpaper-ae': 0,
  }
  const lastAppliedImportSeqByIndustry = {
    'hardware-us': { orders: 0, buyers: 0 },
    'wallpaper-ae': { orders: 0, buyers: 0 },
  }
  const thresholdsByIndustry = {
    'hardware-us': { ...DEFAULT_OWNER_THRESHOLDS },
    'wallpaper-ae': { ...DEFAULT_OWNER_THRESHOLDS },
  }

  let apiSettings = loadExternalApiSettings()
  let apiProbeMessage = null
  let buyerScope = 'sku' // 'sku' | 'all'
  let maxAnnualRolls = DEFAULT_MAX_ANNUAL_ROLLS
  let wallpaperValidationError = ''
  let firstTimeOpen = false

  const curThresholds = () => thresholdsByIndustry[activeIndustry]
  const beginImportToken = (industryId) => {
    const id = normalizeIndustryId(industryId)
    return {
      industryId: id,
      epoch: importEpochByIndustry[id],
      seq: ++importSeqByIndustry[id],
    }
  }
  const invalidatePendingImports = (industryId) => {
    const id = normalizeIndustryId(industryId)
    importEpochByIndustry[id] += 1
    lastAppliedImportSeqByIndustry[id] = { orders: 0, buyers: 0 }
  }
  const isImportTokenFresh = (token, kind = null) => {
    if (!token) return true
    const id = token.industryId
    if (token.epoch !== importEpochByIndustry[id]) return false
    if (kind === 'orders' || kind === 'buyers') {
      return token.seq > lastAppliedImportSeqByIndustry[id][kind]
    }
    return true
  }
  const restoreFocus = (selector) => {
    if (!selector) return
    container.querySelector(selector)?.focus({ preventScroll: true })
  }

  const zh = () => Boolean(host.getZh())
  const t = (en, cn) => (zh() ? cn : en)
  const isWallpaper = () => activeIndustry === 'wallpaper-ae'
  const profile = () => getIndustryProfile(activeIndustry)
  const curConnectorMode = () => connectorModeByIndustry[activeIndustry]
  const curSourceMeta = () => sourceMetaByIndustry[activeIndustry]
  const curLocalImport = () => localImportByIndustry[activeIndustry]
  const curProducts = () => productsByIndustry[activeIndustry]
  const curBuyers = () => buyersByIndustry[activeIndustry]
  const curOrders = () => ordersByIndustry[activeIndustry]
  const curCurrency = () => displayCurrencyByIndustry[activeIndustry]

  const money = (usd, fxRate = 32) => {
    const c = curCurrency()
    if (c === 'TWD') return `NT$${fmtInt(usd * fxRate)}`
    if (c === 'AED') return `AED ${fmtNum(usd * AED_PER_USD_PEG, 2)}`
    return `US$${fmtNum(usd, 2)}`
  }
  const signedSaving = (usd, fxRate = 32) => (usd > 0 ? `+${money(usd, fxRate)}` : money(0, fxRate))
  const sourceBadgeText = (state) => {
    const pair = SOURCE_LABELS[state] || SOURCE_LABELS.missing
    return t(pair[0], pair[1])
  }

  async function loadFromConnector(mode = curConnectorMode(), industryId = activeIndustry) {
    const id = normalizeIndustryId(industryId)
    const seq = ++loadSeqByIndustry[id]
    connectorModeByIndustry[id] = mode
    const bundle = resolveConnector(mode, {
      industryId: id,
      localData: localImportByIndustry[id],
      apiSettings,
    })
    const [prodList, buyerList, orderList] = await Promise.all([
      bundle.market.listProducts(),
      bundle.market.listBuyers(),
      bundle.orders.listOrders(),
    ])
    if (seq !== loadSeqByIndustry[id]) return
    sourceMetaByIndustry[id] = bundle.sourceMeta || { products: mode, buyers: mode, orders: mode }
    if (!refDateManualByIndustry[id]) {
      refDateByIndustry[id] =
        mode === 'mock'
          ? bundle.defaultReferenceDate || (id === 'wallpaper-ae' ? WALLPAPER_DEMO_REFERENCE_DATE : DEMO_REFERENCE_DATE)
          : todayIsoDate()
    }
    productsByIndustry[id] = prodList
    buyersByIndustry[id] = buyerList
    ordersByIndustry[id] = orderList

    const working = workingInputsByIndustry[id]
    for (const p of prodList) {
      if (!working[p.skuId]) {
        working[p.skuId] = p.usWarehouseSplit
          ? { ...p, usWarehouseSplit: { ...p.usWarehouseSplit } }
          : { ...p }
      }
    }
    if (!working[selectedSkuByIndustry[id]] && prodList[0]) {
      selectedSkuByIndustry[id] = prodList[0].skuId
    }
    initializedByIndustry[id] = true
  }

  function currentInput() {
    const working = workingInputsByIndustry[activeIndustry]
    const skuId = selectedSkuByIndustry[activeIndustry]
    const base = working[skuId] || curProducts()[0]
    if (isWallpaper()) return { ...base }
    return { ...base, currency: curCurrency() === 'TWD' ? 'TWD' : 'USD' }
  }

  function computeSnapshot() {
    const input = currentInput()
    const thresholds = curThresholds()
    const sourceMeta = curSourceMeta()
    const localState = curLocalImport()
    const connectorMode = curConnectorMode()
    const products = curProducts()
    const buyers = curBuyers()
    const orders = curOrders()

    const tariffResult = isWallpaper() ? null : evaluateTariffMargin(input, thresholds)
    const reserveResult = isWallpaper() ? evaluateWallpaperReserve(input, thresholds) : null

    const buyersAvailable = sourceMeta.buyers !== 'missing'
    const ordersAvailable = sourceMeta.orders !== 'missing'

    const scopedBuyers = !buyersAvailable
      ? []
      : buyerScope === 'sku'
        ? buyers.filter((b) => !b.skuTags?.length || b.skuTags.includes(input.skuId))
        : buyers

    const scoredBuyers = !buyersAvailable
      ? []
      : isWallpaper()
        ? scoreWallpaperBuyers(scopedBuyers, {
            maxAnnualRolls,
            reserveResult,
          })
        : scoreBuyers(scopedBuyers, {
            thresholds,
            tariffContext: {
              extraDutyPct: input.extraDutyPct,
              activeContributionRatePct: tariffResult.active.adjustedContributionRatePct,
              sellerDutySharePct: input.sellerDutySharePct,
              splitEnabled: input.usWarehouseSplit.enabled && input.incoterm === 'DDP',
            },
          })

    const defaultDemoDate = isWallpaper() ? WALLPAPER_DEMO_REFERENCE_DATE : DEMO_REFERENCE_DATE
    const safeRefDate = isValidIsoCalendarDate(refDateByIndustry[activeIndustry])
      ? refDateByIndustry[activeIndustry]
      : connectorMode === 'mock'
        ? defaultDemoDate
        : todayIsoDate()

    const reorderMeta = ordersAvailable
      ? analyzeReordersWithMeta(orders, thresholds, safeRefDate)
      : {
          items: [],
          scheduled: [],
          conflicts: [],
          missingPoRows: [],
          dateAnomalies: [],
          exactDuplicates: [],
          invalidCount: 0,
          referenceDate: safeRefDate,
        }

    const reorders = isWallpaper()
      ? annotateWallpaperReorderCadence(reorderMeta.items, buyers)
      : reorderMeta.items

    const mergedConflicts = [
      ...(connectorMode === 'local-file' ? localState.conflicts || [] : []),
      ...reorderMeta.conflicts,
    ]
    const uniqueConflicts = [...new Map(mergedConflicts.map((c) => [c.lineKey, c])).values()]

    const mergedMissingPo = [
      ...(connectorMode === 'local-file' ? localState.missingPoRows || [] : []),
      ...(reorderMeta.missingPoRows || []),
    ]
    const uniqueMissingPo = [
      ...new Map(
        mergedMissingPo.map((m) => [`${m.buyerId}::${m.skuId}::${m.shipDate}::${m.quantity}::${m.unitPriceUsd}`, m])
      ).values(),
    ]

    const mergedDateAnomalies = [
      ...(connectorMode === 'local-file' ? localState.dateAnomalies || [] : []),
      ...(reorderMeta.dateAnomalies || []),
    ]
    const uniqueDateAnomalies = [
      ...new Map(
        mergedDateAnomalies.map((d) => [
          `${d.kind}::${d.buyerId}::${d.orderId}::${d.orderDate || (d.orderDates || []).join('|')}::${d.shipDate || ''}`,
          d,
        ])
      ).values(),
    ]

    const crossSell =
      buyersAvailable && ordersAvailable
        ? detectCrossSellOpportunities(orders, buyers, products, thresholds, safeRefDate, {
            industryId: activeIndustry,
            maxAnnualRolls,
          })
        : []

    return {
      input,
      tariffResult,
      reserveResult,
      buyersAvailable,
      ordersAvailable,
      scoredBuyers,
      reorders,
      scheduled: reorderMeta.scheduled,
      orderConflicts: uniqueConflicts,
      missingPoRows: uniqueMissingPo,
      dateAnomalies: uniqueDateAnomalies,
      crossSell,
      safeRefDate,
    }
  }

  function statusBadge(status, customLabel) {
    const pair = STATUS_LABELS[status] || STATUS_LABELS.yellow
    const text = customLabel || t(pair[0], pair[1])
    return `<span class="diag-pill diag-pill--${esc(status)}"><i class="diag-dot" aria-hidden="true"></i>${esc(text)}</span>`
  }

  // Short scenarios have no connector, threshold or imported evidence of their own.
  let shortCase = null
  const choices = new Map()
  const stockSettings = new Map()
  const budgets = { us: {target: 1, limit: 2, extra: 0}, 'wallpaper-ae': {target: 0, limit: 10} }

  function budgetCheck(id, cost, base) {
    const bag = id === 'us'
    const {target, limit, extra = 0} = budgets[id]
    const rate = base > 0 ? Math.round((cost + extra) / base * 10000) / 100 : null
    const status = rate === null ? 'yellow' : rate > limit ? 'red' : rate > target ? 'yellow' : 'green'
    const verdict = rate === null ? t('Enter a production cost to compare', '填入製造成本後才能比較')
      : status === 'red' ? t('Above limit · seek approval', '超過上限・送負責人核准')
      : status === 'yellow' ? t('Within limit · review terms', '上限內・先確認條件')
        : t('Target met · confirm terms', '達標・仍須確認條件')
    const usd = value => 'US$' + fmtNum(value, 2)
    return `<details class="order-floor product-budget">
      <summary>
        <b>${bag ? t('After-sales cost / order revenue', '售後費用／原單營收') : t('Reserve inventory / original production cost', '預留存貨／原單製造成本')}</b>
        <span data-budget-status="${status}" role="status">
          ${statusBadge(status, verdict)}
          ${rate === null ? '' : `<strong>${usd(cost + extra)} / ${usd(base)} = ${fmtNum(rate, 2)}%</strong>`}
        </span>
      </summary>
      <div>
        <small>${bag
          ? t('Demo: 2,000 cases × US$28.50. Add local labour, delivery or other costs below.', '示範：2,000 箱 × US$28.50。當地工資、分送等費用可在下方補入。')
          : t('Only extra rolls held by the supplier count as inventory tied up.', '只計我方先備的額外卷數，這筆金額占用存貨資金。')}</small>
      </div>
      <form class="floor-edit" data-budget-form="${id}">
        <label>${t('Target (%)', '目標 (%)')}
          <input name="target" type="number" min="0" max="100" step="0.01" required value="${target}">
        </label>
        <label>${t('Limit (%)', '上限 (%)')}
          <input name="limit" type="number" min="0" max="100" step="0.01" required value="${limit}">
        </label>
        ${bag ? `<label>${t('Other costs (US$)', '其他費用 (US$)')}
          <input name="extra" type="number" min="0" max="1000000" step="0.01" required value="${extra}">
        </label>` : ''}
        <button type="submit" data-apply-budget>${t('Apply', '套用')}</button>
        <small role="alert" hidden>${t('Set the limit above the target.', '上限須高於目標。')}</small>
      </form>
      ${bag ? `<small>${t('Confirm defect evidence and written responsibility. No unilateral deductions or unlimited retail-price claims. The decision-maker approves exceptions.', '先核對瑕疵證據與書面責任。不接受買方自行扣款或無上限零售價求償。例外須由負責人核准。')}</small>` : ''}
    </details>`
  }


  function renderFirstTimeGuide() {
    return `<details class="diag-first-time" data-diag-first-time${firstTimeOpen ? ' open' : ''}>
      <summary>${t('First time here?', '第一次用？')}</summary>
      <p>${t('Pick a product, change one term and compare the result. Get written approval before committing.', '選商品，改一個條件，看差多少。對外承諾前仍須書面核准。')}</p>
      <p>${t('Future APS planning could check capacity, materials and delivery dates. No production is scheduled here.', '之後可接 APS 排程系統，核對產能、備料與交期。這裡只做試算。')}</p>
      <p class="diag-micro">${t('30 seconds is a design goal, not yet tested with users.', '30 秒看懂是設計目標，尚待真人測試。')}</p>
    </details>`
  }

  function productHeader(id) {
    return `<div class="diag-header">
      <div><span class="diag-kicker">TRADE RADAR · ${t('Sample data · Results unverified', '示範資料 · 成效未驗證')}</span>
      <h2>${t('What happens if we change the deal?', '換個條件，這筆生意差多少？')}</h2></div>
      <div class="diag-header-actions">
        <button type="button" data-diag-reset-all>${t('Reset', '還原預設')}</button>
        <button type="button" class="primary" data-diag-exit>${t('← Back to radar', '← 返回名單雷達')}</button>
      </div>
    </div>
    <section class="check-picker" role="group" aria-label="${t('Choose a product', '選擇商品')}" data-diag-industry-bar>
      ${productPicker(id, zh())}
    </section>`
  }

  function featuredCheck(id, card) {
    return `<div class="check-spread">${cover(id, zh())}${card}</div>${renderFirstTimeGuide()}`
  }

  function targetRate(thresholds) {
    return Number((thresholds.minContributionRatePct + thresholds.warningMarginBufferPct).toFixed(2))
  }

  function contributionBadge(status) {
    const label = status === 'green' ? t('Target met', '綠燈・達到目標')
      : status === 'yellow' ? t('Watch · below target', '黃燈・守住底線，未達目標')
        : t('Risk Alert · below floor', '紅燈・低於底線')
    return statusBadge(status, label)
  }

  function companyControls(thresholds, full = false) {
    const prefix = full ? 'full' : 'company'
    return `<div class="floor-edit" role="group" aria-label="${t('Adjusted contribution rate', '調整後邊際貢獻率')}">
      <label>${t('Target (%)', '經營目標 (%)')}
        <input id="${prefix}Target" data-rate-target type="number" inputmode="decimal" required min="0.01" max="100" step="0.01" value="${targetRate(thresholds)}">
      </label>
      <label>${t('Floor (%)', '接單底線 (%)')}
        <input id="${prefix}Floor" data-rate-floor type="number" inputmode="decimal" required min="0" max="80" step="0.01" value="${thresholds.minContributionRatePct}">
      </label>
      <button type="button" data-apply-floor>${t('Apply', '套用')}</button>
      <small role="alert" hidden></small>
    </div>`
  }

  function applyCompanyRates(group) {
    const target = group.querySelector('[data-rate-target]')
    const floor = group.querySelector('[data-rate-floor]')
    const error = group.querySelector('[role="alert"]')
    error.hidden = true
    if (!target.reportValidity() || !floor.reportValidity()) return
    const gap = Number((target.valueAsNumber - floor.valueAsNumber).toFixed(2))
    if (gap <= 0 || gap > 30) {
      error.textContent = gap <= 0
        ? t('Set the target above the floor.', '經營目標要高於接單底線。')
        : t('Keep the gap within 30 percentage points.', '目標與底線最多相差 30 個百分點。')
      error.hidden = false
      target.focus()
      return
    }
    thresholdsByIndustry[activeIndustry] = {
      ...curThresholds(), minContributionRatePct: floor.valueAsNumber,
      minNetMarginPct: floor.valueAsNumber, warningMarginBufferPct: gap,
    }
    const focusId = group.querySelector('input:focus')?.id || target.id
    render()
    restoreFocus('#' + focusId)
  }

  function renderHardwareQuickCard(input, res) {
    const thresholds = curThresholds()
    const fxRate = input.fxRateTwdPerUsd
    const baseInput = curProducts().find((p) => p.skuId === input.skuId) || input
    const baseRes = evaluateTariffMargin(baseInput, thresholds)
    const baseline = input.baselineFxRate
    const rateLabel = rate => rate.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 })
    const change = (fxRate / baseline - 1) * 100
    const percent = Math.abs(change).toLocaleString('en-US', {
      minimumFractionDigits: 1, maximumFractionDigits: Math.abs(change) < 0.1 ? 2 : 1
    }) + '%'
    const impact = change === 0
      ? t(`Baseline · US$1 buys NT$${rateLabel(baseline)}`, `基準 · 每美元可換 ${rateLabel(baseline)} 元台幣`)
      : change < 0
        ? t(`Stronger TWD · ${percent} less TWD per US dollar vs ${rateLabel(baseline)}`, `台幣升值 · 每美元比 ${rateLabel(baseline)} 少換 ${percent} 台幣`)
        : t(`Weaker TWD · ${percent} more TWD per US dollar vs ${rateLabel(baseline)}`, `台幣貶值 · 每美元比 ${rateLabel(baseline)} 多換 ${percent} 台幣`)
    const split = `${input.sellerDutySharePct}/${100 - input.sellerDutySharePct}`
    const factors = [
      `USD/TWD ${rateLabel(fxRate)}`,
      t(`Duty ${split} seller/buyer`, `關稅 賣／買 ${split}`),
      input.incoterm !== baseInput.incoterm && input.incoterm,
      res.activeModeKey === 'split' && t('Split pricing', '拆分試算'),
      ['unitPriceUsd','unitMfgCostUsd','preExportCostPerUnitUsd','intlFreightInsPerUnitUsd','baseDutyPct','extraDutyPct','moq']
        .some(key => input[key] !== baseInput[key]) && t('Edited terms', '條件已調整')
    ].filter(Boolean)
    const diffPts = res.active.adjustedContributionRatePct - baseRes.active.adjustedContributionRatePct
    const driverPair = DRIVER_LABELS[res.primaryErosionDriver] || DRIVER_LABELS.none
    const belowRedline = res.active.adjustedContributionRatePct < thresholds.minContributionRatePct
    const target = targetRate(thresholds)
    const floor = thresholds.minContributionRatePct
    const rate = res.active.adjustedContributionRatePct
    const distance = fmtNum(Math.abs(rate - (belowRedline ? floor : target)), 2)
    const floorResult = belowRedline
      ? t(`${distance} pts below the floor`, `低於底線 ${distance} 個百分點`)
      : rate < target
        ? t(`${distance} pts short of target`, `距目標還差 ${distance} 個百分點`)
        : rate === target ? t('Exactly on target', '剛好達標')
          : t(`${distance} pts above target`, `高於目標 ${distance} 個百分點`)
    const nextAction = res.antiDumpingWarning || res.valuationGuardWarning
      ? t('Hold the quote. Ask a US customs broker to check duty and valuation first.', '先暫緩報價，請美國報關行核對稅率與申報貨值。')
      : belowRedline
        ? t('Hold the price. Check duty with the broker and ask the buyer to cover more of it.', '先別鎖價。請報關行核對稅率，再跟買方談多分攤一些關稅。')
        : t('Confirm the importer with the buyer, the duty rate with the broker and the 30-day exchange rate window before quoting.', '先跟買方確認誰進口、匯率能否只保留 30 天，再請報關行核對稅率。')

    return `
      <section class="diag-quick-card" data-diag-quick-card="hardware-us">
        <div class="diag-quick-top">
          <div>
            <span class="diag-quick-eyebrow">${esc(zh() ? input.productNameZh : input.productName)}</span>
            <h3>${t(`Can this order still hit our ${target}% target at this exchange rate?`, `匯率變動後，這筆訂單還能達到 ${target}% 的目標嗎？`)}</h3>
          </div>
          ${contributionBadge(res.status)}
        </div>
        <div class="fx-controls" role="group" aria-labelledby="fxPair">
          <div class="fx-caption">
            <b id="fxPair">${t('FX', '匯率')} · USD/TWD</b>
            <button type="button" data-fx-help aria-label="${t('Why FX matters', '匯率為什麼會影響報價')}" aria-controls="fxHelp" aria-expanded="false">?</button>
            <button type="button" data-diag-reset-all>${t('Reset', '還原預設')}</button>
          </div>
          <p id="fxHelp" hidden>${t('With a USD quote and costs in TWD, a lower rate means fewer Taiwan dollars per US dollar and less contribution, all else equal.', '美元報價、台幣成本。其他條件相同時，匯率越低，每美元換回的台幣越少，邊際貢獻也越低。')}</p>
          <div class="fx-options">
            <button type="button" class="diag-chip" data-diag-quick-fx="32" aria-pressed="${fxRate === 32}">${t('Base 32.0', '基準 32.0')}</button>
            <button type="button" class="diag-chip" data-diag-quick-fx="29.5" aria-pressed="${fxRate === 29.5}">${t('Stress 29.5', '升值 29.5')}</button>
            <div class="fx-custom">
              <input type="number" data-custom-fx inputmode="decimal" min="20" max="45" step="0.01" required
                aria-label="${t('Custom USD/TWD rate', '自訂美元兌台幣匯率')}" placeholder="${t('Custom', '自訂')}" value="${fxRate === 32 || fxRate === 29.5 ? '' : esc(fxRate)}">
              <button type="button" data-apply-fx>${t('Apply', '套用')}</button>
            </div>
          </div>
          <p class="fx-impact" role="status">${impact}</p>
        </div>
        <div class="order-floor">
          <div>
            <b>${t('What does your company need to earn?', '你的公司，接單底線是多少？')}</b>
            <small>${t(`Per $100 of sales, aim to keep $${target}. Below $${floor}, renegotiate or seek approval.`, `每 100 元營收，目標留 ${target} 元。低於 ${floor} 元，先重談或請負責人核准。`)}</small>
          </div>
          ${companyControls(thresholds)}
        </div>
        <div class="diag-quick-diff">
          <div>
            <small>${t('Sample → now · adjusted contribution rate', '原範例 → 目前（調整後邊際貢獻率）')}</small>
            <strong>${fmtNum(baseRes.active.adjustedContributionRatePct, 2)}% → ${fmtNum(res.active.adjustedContributionRatePct, 2)}% <em class="diag-diff-tag">${diffPts >= 0 ? '+' : ''}${fmtNum(diffPts, 2)} ${t('pts','個百分點')}</em></strong>
            <span class="floor-result" role="status">${floorResult}</span>
            <div class="fx-factors">${factors.map(factor=>`<span>${esc(factor)}</span>`).join('')}</div>
          </div>
          <div>
            <small>${t('Estimated order contribution', '這筆預計留下多少（預估邊際貢獻）')}</small>
            <strong data-diag-order-value>${money(res.active.orderContributionUsd, fxRate)}</strong>
            <small>${t('Largest cost pressure', '主要成本壓力')} · ${esc(t(driverPair[0], driverPair[1]))}</small>
          </div>
          <div>
            <small>${t('Next Step (Who to Ask)', '下一步先問誰')}</small>
            <p>${esc(nextAction)}</p>
          </div>
        </div>
        <a class="tools-case" href="/prototype/tools-us-deal/?lang=${zh() ? 'zh' : 'en'}" target="_blank" rel="noopener noreferrer">
          ${t('Five-act case · Half of which duty?', '五幕案例 · 五五分，分的是哪一筆？')} ↗
        </a>
      </section>
    `
  }

  function renderWallpaperQuickCard(res) {
    const isCommit = res.active.arrangement === 'buyer_commits'
    const bc = res.buyerCommits
    const sh = res.supplierHolds
    const badgeLabel = isCommit
      ? t('Buyer takes all · confirm in writing', '買方全數承購・仍須書面確認')
      : t('Supplier holds stock · cash tied up', '我方先備存貨・有墊款占用待核')

    return `
      <section class="diag-quick-card" data-diag-quick-card="wallpaper-ae">
        <div class="diag-quick-top">
          <div>
            <h3>${t('Who pays for the extra rolls from the same dye lot?', profile().scenarioPrompt.zh)}</h3>
          </div>
          ${statusBadge(res.status, badgeLabel)}
        </div>
        <div class="diag-quick-actions" role="group" aria-label="${t('Compare reserve arrangements', '比較預留備貨方案')}">
          <button type="button" class="diag-chip" data-diag-reserve-mode="buyer_commits" aria-pressed="${isCommit}">
            ${t(`Buyer takes ${bc.soldQty}`, `買方買 ${bc.soldQty} 卷`)}
          </button>
          <button type="button" class="diag-chip" data-diag-reserve-mode="supplier_holds" aria-pressed="${!isCommit}">
            ${t(`We hold ${sh.heldReserveQty}`, `我方留 ${sh.heldReserveQty} 卷`)}
          </button>
          <button type="button" class="diag-chip" data-diag-reset-all>${t('Reset', '還原預設')}</button>
        </div>
        <div class="diag-quick-diff">
          <div>
            <small>${t('Order revenue · selected option', '依目前選擇，這筆訂單收入')}</small>
            <strong data-diag-wp-quick-rev>${money(res.active.recognizedRevenueUsd)}
              <em class="diag-diff-tag">${isCommit ? '+' : '−'}${money(res.revenueGapUsd)} ${t('vs other option', '相較另一案')}</em>
            </strong>
          </div>
          <div>
            <small>${t('Cash outlay & inventory', '目前生產墊款與存貨占用')}</small>
            <strong data-diag-wp-quick-tieup>${t('Outlay', '生產墊款')} ${money(res.totalMfgOutlayUsd)} · ${t('Inventory tie-up', '存貨占用')} ${money(res.active.inventoryTieUpUsd)}</strong>
          </div>
          <div>
            <small>${t('Next step', '下一步先問誰（試算與核准分開）')}</small>
            <p>${t('Confirm stock with the mill. Get the quantity, hold period and leftover terms in writing from the buyer before approval.', '先問工廠同批貨夠不夠。請買方書面確認買幾卷、留多久、剩貨怎麼辦，再送核准。')}</p>
          </div>
        </div>
        ${budgetCheck('wallpaper-ae', res.active.inventoryTieUpUsd, res.input.baseOrderQty * res.input.unitMfgCostUsd)}
        <a class="wallpaper-case" href="/prototype/wallpaper-seven-days/?lang=${zh() ? 'zh' : 'en'}" target="_blank" rel="noopener noreferrer">
          ${t('Five-act case · Seven days to opening', '五幕案例 · 飯店開幕倒數七天')} ↗
        </a>
      </section>
    `
  }

  function renderConflictBanner(conflicts) {
    if (!conflicts?.length) return ''
    const items = conflicts
      .map(
        (c) =>
          `<li><strong>PO ${esc(c.orderId)}</strong> · ${esc(c.buyerAlias)} · ${esc(c.skuId)} · ${esc(c.shipDate)} — ${t(
            `${c.rows.length} conflicting rows (${c.rows.map((r) => `qty ${r.quantity} @ US$${r.unitPriceUsd}`).join(' vs ')})`,
            `共 ${c.rows.length} 列內容衝突（${c.rows.map((r) => `數量 ${r.quantity}・單價 US$${r.unitPriceUsd}`).join(' vs ')}）`
          )}</li>`
      )
      .join('')
    return `
      <div class="diag-alert diag-alert--red" role="alert" data-diag-order-conflicts>
        <strong>${t(
          `Manual Review Required: ${conflicts.length} Conflicting Order Line(s) Quarantined`,
          `須人工核對：發現 ${conflicts.length} 筆同單同品項同日內容衝突（已暫時排除於自動計算）`
        )}</strong>
        <p>${t(
          'Same PO, buyer, SKU, and shipDate appeared with different quantity, unit price, or spec notes. Resolve the source records before counting them in reorder cycles or cross-sell.',
          '相同 PO、買家、SKU 與出貨日出現不同數量、單價或規格備註，系統不自動覆蓋或猜測，已隔離待人工核對。'
        )}</p>
        <ul class="diag-conflict-list">${items}</ul>
      </div>
    `
  }

  function renderMissingPoBanner(missingPoRows) {
    if (!missingPoRows?.length) return ''
    const items = missingPoRows
      .map(
        (m) =>
          `<li><strong>${esc(m.buyerAlias)}</strong> · ${esc(m.skuId)} · ${esc(m.shipDate)} · ${fmtInt(m.quantity)} · US$${fmtNum(m.unitPriceUsd, 2)}</li>`
      )
      .join('')
    return `
      <div class="diag-alert diag-alert--yellow" role="alert" data-diag-missing-po>
        <strong>${t(
          `Manual Review Required: ${missingPoRows.length} Shipment Line(s) Missing PO Number`,
          `須人工核對：${missingPoRows.length} 筆出貨明細缺少 PO 編號（不納入正式返單週期）`
        )}</strong>
        <p>${t(
          'Rows without a PO number are held for manual review and are never auto-numbered into separate purchase orders.',
          '缺少 PO 編號的明細已隔離待人工核對，系統不會以流水號偽裝成不同採購訂單納入正式返單分析。'
        )}</p>
        <ul class="diag-conflict-list">${items}</ul>
      </div>
    `
  }

  function renderDateAnomaliesBanner(dateAnomalies) {
    if (!dateAnomalies?.length) return ''
    const items = dateAnomalies
      .map((d) => {
        const countTag =
          d.rows?.length > 1
            ? t(` (entire PO: ${d.rows.length} lines quarantined)`, `（整張 PO 共 ${d.rows.length} 筆明細已隔離）`)
            : ''
        if (d.kind === 'order_after_ship') {
          return `<li><strong>PO ${esc(d.orderId)}</strong> · ${esc(d.buyerAlias)} · ${esc(d.skuId)} — ${t(
            `orderDate (${d.orderDate}) is later than shipDate (${d.shipDate})`,
            `訂購日（${d.orderDate}）晚於出貨日（${d.shipDate}）`
          )}${esc(countTag)}</li>`
        }
        return `<li><strong>PO ${esc(d.orderId)}</strong> · ${esc(d.buyerAlias)} — ${t(
          `conflicting orderDate values (${(d.orderDates || []).join(' vs ')})`,
          `同一買家同 PO 出現互相矛盾的訂購日（${(d.orderDates || []).join(' vs ')}）`
        )}${esc(countTag)}</li>`
      })
      .join('')
    return `
      <div class="diag-alert diag-alert--red" role="alert" data-diag-date-anomalies>
        <strong>${t(
          `Manual Review Required: ${dateAnomalies.length} Order Date Consistency Anomaly(ies) Quarantined`,
          `須人工核對：發現 ${dateAnomalies.length} 筆訂單日期不一致（已隔離，不納入返單計算）`
        )}</strong>
        <p>${t(
          'Records where orderDate > shipDate or the same buyer/PO carries conflicting orderDates are excluded from automatic reorder calculations so corrupted dates never erase real overdue alerts.',
          '訂購日晚於出貨日，或同一買家同 PO 出現多個矛盾訂購日的紀錄，已隔離待人工核對，避免錯誤日期沖銷既有的逾期紅燈。'
        )}</p>
        <ul class="diag-conflict-list">${items}</ul>
      </div>
    `
  }

  function renderTariffTab(input, res) {
    const sourceMeta = curSourceMeta()
    const products = curProducts()
    const fxRate = input.fxRateTwdPerUsd
    const isDdp = input.incoterm === 'DDP'
    const std = res.standardMode
    const spl = res.splitMode
    const sellerSharePct = Math.round(input.sellerDutySharePct)
    const buyerSharePct = 100 - sellerSharePct
    const fxDelta = res.twdCostAnchor.fxContributionDeltaPct
    const fxDeltaText =
      fxDelta < 0
        ? t(`${fmtNum(fxDelta, 2)} pts (TWD appreciation erosion)`, `${fmtNum(fxDelta, 2)} 個百分點（台幣升值侵蝕）`)
        : fxDelta > 0
          ? t(`+${fmtNum(fxDelta, 2)} pts (FX tailwind)`, `+${fmtNum(fxDelta, 2)} 個百分點（匯率順風）`)
          : t('0.00 pts (at baseline)', '0.00 個百分點（基準匯率）')

    const productPills = products
      .map((p) => {
        const active = p.skuId === input.skuId
        const name = zh() ? p.productNameZh || p.productName : p.productName
        return `<button type="button" class="diag-sku-btn" data-diag-sku="${esc(p.skuId)}" aria-pressed="${active}">
          <strong>${esc(name)}</strong>
          <small>HTS ${esc(p.htsCode)}${p.antiDumpingFlag ? ` · ${t('AD/CVD watch', '反傾銷預警')}` : ''}</small>
        </button>`
      })
      .join('')

    const presets = [
      [0, '0 / 100'],
      [40, '40 / 60'],
      [50, '50 / 50'],
      [60, '60 / 40'],
      [100, '100 / 0'],
    ]
      .map(
        ([pct, label]) =>
          `<button type="button" class="diag-chip" data-diag-share="${pct}" aria-pressed="${sellerSharePct === pct}">${label}</button>`
      )
      .join('')

    const erosionRows = res.erosionFactors
      .map((item) => {
        const val = Math.min(35, Math.max(0, item.contributionImpactPct))
        const isPrimary = item.factor === res.primaryErosionDriver && res.status === 'red'
        return `<div class="diag-erosion-row${isPrimary ? ' is-primary' : ''}">
          <div class="diag-erosion-head">
            <span>${esc(zh() ? item.label.zh : item.label.en)}${isPrimary ? ` <b>${t('Primary erosion driver', '最大邊際貢獻侵蝕因子')}</b>` : ''}</span>
            <strong class="diag-num">-${fmtNum(item.contributionImpactPct, 2)}%</strong>
          </div>
          <progress class="diag-progress" max="35" value="${val.toFixed(2)}" aria-label="${esc(zh() ? item.label.zh : item.label.en)}"></progress>
        </div>`
      })
      .join('')

    return `
      <div class="diag-sku-bar" role="group" aria-label="${t('Taiwan hardware demo SKUs', '台灣五金銷美範例品項')}">
        ${productPills}
      </div>

      <div class="diag-two-col">
        <section class="diag-card">
          <div class="diag-card-head">
            <h3>${t('Trade, FX & Tariff Parameters', '交易、匯率與關稅參數')}</h3>
            <span class="diag-tag">HTS ${esc(input.htsCode)} · ${esc(sourceBadgeText(sourceMeta.products))}</span>
          </div>

          <div class="diag-form-grid">
            <label>
              <span>${t('Incoterm', '貿易條件')}</span>
              <select data-diag-field="incoterm">
                ${['FOB', 'CIF', 'DDP']
                  .map((term) => `<option value="${term}"${input.incoterm === term ? ' selected' : ''}>${term}</option>`)
                  .join('')}
              </select>
            </label>

            <label>
              <span>${t('MOQ (units)', '最小訂購量 MOQ')}</span>
              <input type="number" min="1" step="50" data-diag-field="moq" value="${esc(input.moq)}">
            </label>

            <label>
              <span>${t('Unit Quote (USD)', '報價單價（USD）')}</span>
              <input type="number" min="0.5" step="0.5" data-diag-field="unitPriceUsd" value="${esc(input.unitPriceUsd)}">
            </label>

            <label>
              <span>${t('Unit Mfg Cost (USD @ baseline FX)', '單位製造成本（基準匯率 USD）')}</span>
              <input type="number" min="0" step="0.2" data-diag-field="unitMfgCostUsd" value="${esc(input.unitMfgCostUsd)}">
            </label>

            <label>
              <span>${t('Pre-export Expenses / unit (USD)', '出口前費用／件（USD）')}</span>
              <input type="number" min="0" step="0.1" data-diag-field="preExportCostPerUnitUsd" value="${esc(input.preExportCostPerUnitUsd)}">
            </label>

            <label>
              <span>${t('Intl Freight & Ins. / unit (USD)', '國際海運與保險／件（USD）')}</span>
              <input type="number" min="0" step="0.1" data-diag-field="intlFreightInsPerUnitUsd" value="${esc(input.intlFreightInsPerUnitUsd)}">
            </label>

            <label>
              <span>${t('Base Duty (%)', '基準關稅（%）')}</span>
              <input type="number" min="0" max="200" step="0.5" data-diag-field="baseDutyPct" value="${esc(input.baseDutyPct)}">
            </label>

            <label>
              <span>${t('Extra Tariff: Sec 301 / 232 (%)', '加徵關稅 301 / 232（%）')}</span>
              <input type="number" min="0" max="300" step="1" data-diag-field="extraDutyPct" value="${esc(input.extraDutyPct)}">
            </label>
          </div>

          <div class="diag-slider-block">
            <div class="diag-slider-head">
              <label for="diagFxRange">${t('Simulated FX Rate (USD/TWD)', '模擬匯率（USD/TWD）')}</label>
              <strong class="diag-num">${fmtNum(input.fxRateTwdPerUsd, 2)} <small>(${t('Baseline', '基準')} ${fmtNum(input.baselineFxRate, 1)})</small></strong>
            </div>
            <input id="diagFxRange" type="range" min="20" max="45" step="0.01" data-diag-field="fxRateTwdPerUsd" value="${esc(input.fxRateTwdPerUsd)}">
            <p class="diag-micro">
              ${t(
                `TWD-anchored cost: NT$${fmtNum(res.twdCostAnchor.mfgCostTwd + res.twdCostAnchor.preExportCostTwd, 1)}/unit → effective US$${fmtNum(res.twdCostAnchor.effectiveMfgUsd + res.twdCostAnchor.effectivePreExportUsd, 2)}/unit · FX impact: `,
                `台幣固定成本基數（製造＋出口前費用）：NT$${fmtNum(res.twdCostAnchor.mfgCostTwd + res.twdCostAnchor.preExportCostTwd, 1)}／件 → 折合 US$${fmtNum(res.twdCostAnchor.effectiveMfgUsd + res.twdCostAnchor.effectivePreExportUsd, 2)}／件 · 匯率影響：`
              )}<strong>${esc(fxDeltaText)}</strong>
            </p>
          </div>

          <div class="diag-slider-block">
            <div class="diag-slider-head">
              <label for="diagShareRange">${t('Tariff Sharing (Seller / Buyer %)', '關稅共擔比例（賣方 / 買方 %）')}</label>
              <strong class="diag-num">${sellerSharePct}% / ${buyerSharePct}%</strong>
            </div>
            <input id="diagShareRange" type="range" min="0" max="100" step="5" data-diag-field="sellerDutySharePct" value="${esc(input.sellerDutySharePct)}">
            <div class="diag-chip-row">${presets}</div>
          </div>

          <div class="diag-toggle-row">
            <label class="diag-check">
              <input type="checkbox" data-diag-field="antiDumpingFlag"${input.antiDumpingFlag ? ' checked' : ''}>
              <span>${t('Anti-dumping / CVD scrutiny alert', '反傾銷／反補貼稅預警標記')}</span>
            </label>

            <label class="diag-check">
              <input type="checkbox" data-diag-field="usSplitEnabled"${input.usWarehouseSplit.enabled ? ' checked' : ''}${!isDdp ? ' disabled' : ''}>
              <span>${t('Enable US Warehouse Split Hypothesis (DDP · pending broker & tax review)', '啟用「海外倉後段服務拆分」假設情境（DDP・待報關行與稅務顧問個案核認）')}</span>
            </label>
          </div>

          <div class="diag-inline-input">
            <label>
              <span>${t('US Post-Importation Service Fee / unit (USD · hypothetical exclusion subject to professional review)', '美國境內後段服務費／件（USD，假設經報關行／稅務顧問核認分列排除）')}</span>
              <input type="number" min="0" step="0.2" data-diag-field="usLocalServiceFeePerUnitUsd" value="${esc(input.usWarehouseSplit.usLocalServiceFeePerUnitUsd)}">
            </label>
            ${!isDdp ? `<p class="diag-micro diag-warn-note">${t('US warehouse split hypothesis applies to DDP quotes. Switch Incoterm to DDP above to compare scenarios.', '海外倉拆分假設情境僅適用於 DDP 含美段服務報價；請將上方貿易條件切為 DDP 以檢視對照試算。')}</p>` : ''}
          </div>
        </section>

        <section class="diag-card">
          <div class="diag-card-head">
            <h3>${t('Tariff & Order Contribution Verdict', '關稅與邊際貢獻風控診斷')}</h3>
            ${contributionBadge(res.status)}
          </div>

          ${res.antiDumpingWarning ? `<div class="diag-alert diag-alert--red" role="alert">
            <strong>${t('Anti-Dumping / CVD Alert Active', '反傾銷／反補貼稅預警生效')}</strong>
            <p>${t('This HTS / category carries AD/CVD review risk. Cash deposit rates can exceed standard Section 301/232 duties; verify scope ruling with a licensed US customs broker before binding DDP pricing.', '此稅則／品類具反傾銷或反補貼審查風險，保證金稅率可能遠高於一般 301/232 關稅；簽訂 DDP 報價前須由美國報關行核實裁定。')}</p>
          </div>` : ''}

          ${res.valuationGuardWarning ? `<div class="diag-alert diag-alert--yellow" role="alert">
            <strong>${t('Customs Valuation Guardrail', '海關估價紅線提醒')}</strong>
            <p>${t('Hypothetical customs value fell below effective manufacturing cost. Service-fee separation must never understate true goods value.', '假設拆分後報關貨值低於實際製造成本，請核查服務費金額；不可將貨價低報轉列服務費。')}</p>
          </div>` : ''}

          <div class="diag-table-wrap">
            <table class="diag-compare-table">
              <thead>
                <tr>
                  <th>${t('Metric (per MOQ order)', '整批試算指標（依 MOQ）')}</th>
                  <th class="${res.activeModeKey === 'standard' ? 'is-active' : ''}">${t('Standard Declared', '一般合併報關')}</th>
                  <th class="${res.activeModeKey === 'split' ? 'is-active' : ''}">${t('US Split Hypothesis (Pending Review)', '海外倉拆單假設（待專業確認）')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${t('Dutiable Customs Value', '計稅報關貨值')}</td>
                  <td class="diag-num">${money(std.dutiableValueTotalUsd, fxRate)}</td>
                  <td class="diag-num">${money(spl.dutiableValueTotalUsd, fxRate)}</td>
                </tr>
                <tr>
                  <td>${t(`Total Import Duty (${res.effectiveDutyRatePct}%)`, `整批進口關稅總額（${res.effectiveDutyRatePct}%）`)}</td>
                  <td class="diag-num">${money(std.totalDutyUsd, fxRate)}</td>
                  <td class="diag-num" data-diag-cell="split-total-duty">${money(spl.totalDutyUsd, fxRate)}${spl.totalDutyDeltaUsd > 0 ? ` <em class="diag-save" data-diag-cell="total-duty-delta">${t('Duty', '關稅')} -${money(spl.totalDutyDeltaUsd, fxRate)}</em>` : ''}</td>
                </tr>
                <tr>
                  <td>${t(`Seller Duty Share (${sellerSharePct}%)`, `賣方負擔關稅（${sellerSharePct}%）`)}</td>
                  <td class="diag-num">${money(std.sellerDutyUsd, fxRate)}</td>
                  <td class="diag-num" data-diag-cell="split-seller-duty">${money(spl.sellerDutyUsd, fxRate)} <em class="diag-save diag-save--seller" data-diag-cell="seller-benefit">${t('Est. seller saving', '賣方預估節省')} ${signedSaving(spl.sellerActualBenefitUsd, fxRate)}</em></td>
                </tr>
                <tr>
                  <td>${t('Estimated Order Contribution', '預估邊際貢獻')}</td>
                  <td class="diag-num">${money(std.orderContributionUsd, fxRate)}</td>
                  <td class="diag-num">${money(spl.orderContributionUsd, fxRate)}</td>
                </tr>
                <tr class="diag-row-em">
                  <td>${t('Adjusted Contribution Rate (%)', '調整後邊際貢獻率（%）')}</td>
                  <td class="diag-num">${fmtNum(std.adjustedContributionRatePct, 2)}%</td>
                  <td class="diag-num">${fmtNum(spl.adjustedContributionRatePct, 2)}%${spl.contributionLiftPct > 0 ? ` <em class="diag-save">+${fmtNum(spl.contributionLiftPct, 2)}%</em>` : ''}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p class="diag-micro">
            ${t(
              'Accounting scope: Estimated Order Contribution deducts manufacturing, pre-export expenses, freight/insurance, US fulfillment, and seller duty share only; fixed company SG&A overhead and income taxes are excluded.',
              '財務口徑說明：「預估邊際貢獻」與「調整後邊際貢獻率」僅扣除製造、出口前費用、國際運保、美段服務及賣方分攤關稅，尚未計入公司固定管銷費用與所得稅。'
            )}
          </p>

          <div class="diag-erosion-box">
            <h4>${t('Contribution Erosion Attribution (Active Mode)', '邊際貢獻侵蝕因子歸因（目前模式）')}</h4>
            ${erosionRows}
          </div>

          <p class="diag-compliance-note">
            ${t(
              'Hypothetical scenario notice (19 U.S.C. §1401a): US warehousing, labeling, and local dispatch fees are NOT automatically duty-exempt. Whether specific post-importation charges can be excluded from customs valuation depends on contract terms, independent invoicing, and CBP rulings, and MUST be confirmed case-by-case by a licensed customs broker and tax counsel. Illustrative simulation only.',
              '假設情境合規提醒（美國海關估價法 19 U.S.C. §1401a）：倉儲、本地貼標與境內派送費「並非必然免計關稅」；是否符合進口後境內服務排除條件，須視合約結構、獨立發票舉證及美國海關實務認定，報價前務必由持照報關行與稅務顧問個案核認。本試算僅供情境假設參考。'
            )}
          </p>
        </section>
      </div>
    `
  }

  function renderWallpaperReserveTab(input, res) {
    const products = curProducts()
    const sourceMeta = curSourceMeta()
    const bc = res.buyerCommits
    const sh = res.supplierHolds
    const isCommit = res.active.arrangement === 'buyer_commits'
    const dutyRef = profile().dutyReference

    const productPills = products
      .map((p) => {
        const active = p.skuId === input.skuId
        const name = zh() ? p.productNameZh || p.productName : p.productName
        return `<button type="button" class="diag-sku-btn" data-diag-sku="${esc(p.skuId)}" aria-pressed="${active}">
          <strong>${esc(name)}</strong>
          <small>${esc(p.rollWidthCm)} cm × ${esc(p.rollLengthM)} m · ${t('Base', '原單')} ${fmtInt(p.baseOrderQty)} + ${t('Reserve', '預留')} ${fmtInt(p.reserveQty)} ${t('rolls', '卷')}</small>
        </button>`
      })
      .join('')

    const specOptions = WALLPAPER_ROLL_SPECS.map((s) => {
      const selected = res.unitSpec.presetMatch?.id === s.id
      return `<option value="${esc(s.id)}"${selected ? ' selected' : ''}>${esc(zh() ? s.labelZh : s.labelEn)}</option>`
    }).join('')

    return `


      <div class="diag-sku-bar diag-sku-bar--two" role="group" aria-label="${t('UAE wallpaper demo SKUs', '阿聯壁紙工程範例品項')}">
        ${productPills}
      </div>

      ${wallpaperValidationError ? `<div class="diag-alert diag-alert--red" role="alert" data-diag-wp-error>
        <strong>${t('Check Quantity or Roll Dimensions', '請先核對數量或卷規數值')}</strong>
        <p>${esc(wallpaperValidationError)}</p>
      </div>` : ''}

      <div class="diag-two-col">
        <section class="diag-card">
          <div class="diag-card-head">
            <h3>${t('Same Dye-Lot Reserve & Roll Spec Parameters', '同染批預留與卷規換算參數')}</h3>
            <span class="diag-tag">${t('Independent Synthetic Simulation', '獨立合成試算')} · ${esc(sourceBadgeText(sourceMeta.products))}</span>
          </div>

          <div class="diag-form-grid">
            <label>
              <span>${t('Base Confirmed Order (rolls)', '原單確認數量（卷）')}</span>
              <input type="number" min="1" step="10" data-diag-wp-field="baseOrderQty" value="${esc(input.baseOrderQty)}">
            </label>

            <label>
              <span>${t('Extra Same-Dye-Lot Reserve (rolls)', '同染批預留補貨（卷）')}</span>
              <input type="number" min="0" step="5" data-diag-wp-field="reserveQty" value="${esc(input.reserveQty)}">
            </label>

            <label>
              <span>${t('Unit Selling Price (USD / roll)', '每卷售價（USD／卷）')}</span>
              <input type="number" min="1" step="1" data-diag-wp-field="unitPriceUsd" value="${esc(input.unitPriceUsd)}">
            </label>

            <label>
              <span>${t('Unit Manufacturing Cost (USD / roll)', '每卷製造成本（USD／卷）')}</span>
              <input type="number" min="0" step="1" data-diag-wp-field="unitMfgCostUsd" value="${esc(input.unitMfgCostUsd)}">
            </label>

            <label class="diag-span-2">
              <span>${t('Roll Dimension Preset (Width × Length)', '常用卷規預設（卷寬 × 卷長）')}</span>
              <select data-diag-wp-spec>
                ${specOptions}
                ${!res.unitSpec.presetMatch ? `<option value="custom" selected>${t('Custom roll dimensions', '自訂卷寬與卷長')}</option>` : ''}
              </select>
            </label>

            <label>
              <span>${t('Roll Width (cm)', '卷寬（cm）')}</span>
              <input type="number" min="${WALLPAPER_BOUNDS.minRollWidthCm}" max="${WALLPAPER_BOUNDS.maxRollWidthCm}" step="0.1" data-diag-wp-field="rollWidthCm" value="${esc(input.rollWidthCm)}">
            </label>

            <label>
              <span>${t('Roll Length (linear m)', '卷長（直米／m）')}</span>
              <input type="number" min="${WALLPAPER_BOUNDS.minRollLengthM}" max="${WALLPAPER_BOUNDS.maxRollLengthM}" step="0.1" data-diag-wp-field="rollLengthM" value="${esc(input.rollLengthM)}">
            </label>
          </div>

          <div class="diag-spec-summary" data-diag-wp-unit-basis>
            <strong>${t('Roll Unit Conversion Basis', '卷數・直米・面積換算基準')}</strong>
            <p>
              ${t(
                `1 roll = ${fmtNum(res.unitSpec.rollWidthCm, 1)} cm × ${fmtNum(res.unitSpec.rollLengthM, 1)} m = ${fmtNum(res.unitSpec.linearMetersPerRoll, 1)} linear m = ${fmtNum(res.unitSpec.sqmPerRoll, 2)} m². Total run (${fmtInt(res.producedQty)} rolls) = ${fmtNum(bc.producedLinearMeters, 1)} linear m (${fmtNum(bc.producedAreaSqm, 2)} m²).`,
                `每 1 卷 = ${fmtNum(res.unitSpec.rollWidthCm, 1)} cm × ${fmtNum(res.unitSpec.rollLengthM, 1)} m = ${fmtNum(res.unitSpec.linearMetersPerRoll, 1)} 直米 = ${fmtNum(res.unitSpec.sqmPerRoll, 2)} m²。本次實際生產 ${fmtInt(res.producedQty)} 卷，合計 ${fmtNum(bc.producedLinearMeters, 1)} 直米（${fmtNum(bc.producedAreaSqm, 2)} m²）。`
              )}
            </p>
          </div>

          <p class="diag-compliance-note" data-diag-wp-duty-note>
            ${esc(zh() ? dutyRef.noteZh : dutyRef.noteEn)}
          </p>
          <p class="diag-micro">
            ${t(
              'Independent calculation notice: This US$30 / US$18 dye-lot reserve case is an independent synthetic project simulation, separate from the TradeRadar Station ae-wallpaper residential lot (US$8.90/roll CIF).',
              '獨立試算說明：此組每卷 US$30／成本 US$18 為同染批預留獨立試算範例，與雷達站 ae-wallpaper 住宅卷示範單（CIF US$8.90／卷）分開計算，不混用數字。'
            )}
          </p>
        </section>

        <section class="diag-card">
          <div class="diag-card-head">
            <h3>${t('Side-by-Side Comparison: Buyer Commits vs Supplier Holds', '兩方案對照：買方全數承購 vs 供應商自行先備')}</h3>
            ${statusBadge(res.status, isCommit ? t('Buyer Commits', '買方承購') : t('Reserve Held · Pending Sign-Off', '自行先備・待書面確認'))}
          </div>

          <div class="diag-table-wrap">
            <table class="diag-compare-table" data-diag-wp-table>
              <thead>
                <tr>
                  <th>${t('Commercial Line Item', '試算項目')}</th>
                  <th class="${isCommit ? 'is-active' : ''}">${t('Buyer takes all', '方案 A：買方按原價承購全部')}</th>
                  <th class="${!isCommit ? 'is-active' : ''}">${t('Supplier holds', '我方先備')}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>${t('Sold Volume (rolls / linear m)', '已售量（卷／直米）')}</td>
                  <td class="diag-num" data-diag-wp-cell="bc-sold">${fmtInt(bc.soldQty)} ${t('rolls', '卷')} <small>(${fmtNum(bc.soldLinearMeters, 1)} ${t('lm', '直米')})</small></td>
                  <td class="diag-num" data-diag-wp-cell="sh-sold">${fmtInt(sh.soldQty)} ${t('rolls', '卷')} <small>(${fmtNum(sh.soldLinearMeters, 1)} ${t('lm', '直米')})</small></td>
                </tr>
                <tr>
                  <td>${t('Unsold Reserve Held (rolls)', '預留未售量（卷）')}</td>
                  <td class="diag-num" data-diag-wp-cell="bc-reserve">${fmtInt(bc.heldReserveQty)} ${t('rolls', '卷')}</td>
                  <td class="diag-num" data-diag-wp-cell="sh-reserve">${fmtInt(sh.heldReserveQty)} ${t('rolls', '卷')}</td>
                </tr>
                <tr>
                  <td>${t('Actual Production Run (rolls)', '實際生產量（卷）')}</td>
                  <td class="diag-num" data-diag-wp-cell="bc-produced">${fmtInt(bc.producedQty)} ${t('rolls', '卷')}</td>
                  <td class="diag-num" data-diag-wp-cell="sh-produced">${fmtInt(sh.producedQty)} ${t('rolls', '卷')}</td>
                </tr>
                <tr>
                  <td>${t('Total Manufacturing Outlay (paid upfront)', '實際生產墊款（全批製造成本）')}</td>
                  <td class="diag-num" data-diag-wp-cell="bc-outlay">${money(bc.totalMfgOutlayUsd)}</td>
                  <td class="diag-num" data-diag-wp-cell="sh-outlay">${money(sh.totalMfgOutlayUsd)}</td>
                </tr>
                <tr class="diag-row-em">
                  <td>${t('Recognized Sales Revenue', '可計收入')}</td>
                  <td class="diag-num" data-diag-wp-cell="bc-revenue">${money(bc.recognizedRevenueUsd)}</td>
                  <td class="diag-num" data-diag-wp-cell="sh-revenue">${money(sh.recognizedRevenueUsd)}${res.revenueGapUsd > 0 ? ` <em class="diag-warn-pill" data-diag-wp-cell="rev-gap">${t('Gap', '差額')} -${money(res.revenueGapUsd)}</em>` : ''}</td>
                </tr>
                <tr>
                  <td>${t('Estimated Order Contribution (on sold rolls)', '已售部分預估邊際貢獻（調整後邊際貢獻率）')}</td>
                  <td class="diag-num" data-diag-wp-cell="bc-contrib">${money(bc.orderContributionUsd)} <small>(${fmtNum(bc.adjustedContributionRatePct, 2)}%)</small></td>
                  <td class="diag-num" data-diag-wp-cell="sh-contrib">${money(sh.orderContributionUsd)} <small>(${fmtNum(sh.adjustedContributionRatePct, 2)}%)</small></td>
                </tr>
                <tr>
                  <td>${t('Inventory Working-Capital Tie-Up (unsold reserve cost)', '存貨資金占用（預留未售成本，非已實現損失）')}</td>
                  <td class="diag-num" data-diag-wp-cell="bc-tieup">${money(bc.inventoryTieUpUsd)}</td>
                  <td class="diag-num" data-diag-wp-cell="sh-tieup"><strong>${money(sh.inventoryTieUpUsd)}</strong></td>
                </tr>
                <tr>
                  <td>${t('Immediate Cash Position (Revenue − Full Outlay)', '本期收付現金差（收入 − 全批生產墊款）')}</td>
                  <td class="diag-num" data-diag-wp-cell="bc-cash">${money(bc.netCashAfterProductionUsd)}</td>
                  <td class="diag-num" data-diag-wp-cell="sh-cash">${money(sh.netCashAfterProductionUsd)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p class="diag-micro" data-diag-wp-accounting-note>
            ${t(
              `Accounting boundary: Under Option B, the ${money(sh.inventoryTieUpUsd)} reserve manufacturing cost is tracked separately as inventory working-capital tie-up—it is NOT deducted a second time from the ${money(sh.orderContributionUsd)} sold contribution and is NOT booked immediately as a realized loss. It turns into a loss only if the reserve rolls remain unsold or scrapped.`,
              `會計口徑提醒：方案 B 的 ${money(sh.inventoryTieUpUsd)} 屬「存貨資金占用」，不從已售邊際貢獻 ${money(sh.orderContributionUsd)} 重複扣除，也不直接認列為已實現損失；唯有逾期滯銷或報廢時才轉為損失。`
            )}
          </p>

          <div class="diag-next-box" data-diag-wp-next>
            <h4>${t('Next Step & Human Approval Gate (Pending Written Confirmation)', '下一步與人工核准閘門（未取得書面確認前維持待查）')}</h4>
            <ul>
              <li>${t('Sales: obtain written buyer sign-off on committed roll quantity, hold window (e.g. 60/90 days), and disposal terms for leftover rolls.', '業務窗口：向買方取得書面確認——實際承購卷數、保留期限（如 60／90 天）及逾期餘貨處置方式。')}</li>
              <li>${t('Factory: verify actual same-dye-lot production capacity and exact batch quantity before locking schedule.', '工廠端：確認同一染批實際可供生產與預留卷數。')}</li>
              <li>${t('Decision-maker: calculation and approval stay separate—do not authorize extra reserve production without written terms.', '負責人把關：本試算僅供條件比較，不代表已核准備貨或報價。')}</li>
            </ul>
          </div>
        </section>
      </div>
    `
  }

  function renderBuyersTab(input, tariffRes, reserveRes, buyersAvailable, scoredBuyers, topBuyer) {
    const thresholds = curThresholds()
    const sourceMeta = curSourceMeta()
    if (!buyersAvailable) {
      return `
        <section class="diag-card diag-disabled-state" data-diag-disabled="buyers">
          <div class="diag-card-head">
            <h3>${t('Buyer Scoring Paused — No Buyer Dataset Imported', '買家轉單評分已停用 — 尚未匯入買家資料')}</h3>
            <span class="diag-tag">${esc(sourceBadgeText(sourceMeta.buyers))}</span>
          </div>
          <p class="diag-micro">
            ${t(
              'Strict data isolation is active: LocalFileProvider never mixes built-in demo buyers or other industries into your imported session. Import a buyer CSV/JSON file in Tab 4 or restore the built-in demo.',
              '已啟用嚴格資料隔離：本機匯入模式不會混入內建範例買家或其他產業名單。請至「4. 資料來源與 API 接口」匯入買家 CSV／JSON，或還原內建範例。'
            )}
          </p>
          <div class="diag-btn-row">
            <button type="button" class="primary" data-diag-tab="connectors">${t('Go to Data Connectors', '前往匯入買家資料')}</button>
          </div>
        </section>
      `
    }

    const incompleteCount = scoredBuyers.filter((b) => b.incomplete).length
    const overCapCount = scoredBuyers.filter((b) => b.whaleWarning && !b.incomplete).length
    const wp = isWallpaper()

    const scopeSummary = wp
      ? t(
          `Source: ${sourceBadgeText(sourceMeta.buyers)} · Volume unit: rolls/yr (cap <= ${fmtInt(maxAnnualRolls)} rolls/yr) · Universal demo weights 40/35/25`,
          `資料來源：${sourceBadgeText(sourceMeta.buyers)} · 量體單位：卷／年（年承接上限 ≤ ${fmtInt(maxAnnualRolls)} 卷／年）· 沿用示範權重 40 / 35 / 25`
        )
      : t(
          `Source: ${sourceBadgeText(sourceMeta.buyers)} · Extra tariff ${input.extraDutyPct}% · Share ${Math.round(input.sellerDutySharePct)}/${100 - Math.round(input.sellerDutySharePct)} · Contribution ${fmtNum(tariffRes.active.adjustedContributionRatePct, 2)}% (Redline ${thresholds.minContributionRatePct}%)`,
          `資料來源：${sourceBadgeText(sourceMeta.buyers)} · 加徵關稅 ${input.extraDutyPct}% · 分攤 ${Math.round(input.sellerDutySharePct)}/${100 - Math.round(input.sellerDutySharePct)} · 調整後邊際貢獻率 ${fmtNum(tariffRes.active.adjustedContributionRatePct, 2)}%（紅線 ${thresholds.minContributionRatePct}%）`
        )

    const scopeBtns = `
      <div class="diag-scope-bar">
        <div class="diag-chip-row" role="group" aria-label="${t('Buyer filter scope', '買家顯示範圍')}">
          <button type="button" class="diag-chip" data-diag-buyer-scope="sku" aria-pressed="${buyerScope === 'sku'}">${t('Matched to active SKU', '對應目前品項買家')}</button>
          <button type="button" class="diag-chip" data-diag-buyer-scope="all" aria-pressed="${buyerScope === 'all'}">${t('All buyers in pool', '顯示全部買家')}</button>
        </div>
        <span class="diag-micro">${esc(scopeSummary)}</span>
      </div>`

    const capDescEn = wp ? `<= ${fmtInt(maxAnnualRolls)} rolls/yr` : `<= ${thresholds.maxAnnualContainers} containers/yr`
    const capDescZh = wp ? `≤ ${fmtInt(maxAnnualRolls)} 卷／年` : `≤ ${thresholds.maxAnnualContainers} 櫃`

    const noEligibleBanner =
      scoredBuyers.length > 0 && !topBuyer
        ? `<div class="diag-alert diag-alert--red" role="alert" data-diag-no-eligible>
            <strong>${t('No Eligible Priority Buyers Available', '無符合條件的優先推薦買家')}</strong>
            <p>${t(
              `None of the ${scoredBuyers.length} buyers qualify for priority recommendation (${overCapCount} exceed ${capDescEn} cap or enterprise guardrail; ${incompleteCount} missing required scoring evidence).`,
              `目前篩選範圍共 ${scoredBuyers.length} 家買家，均不符合優先推薦門檻（${overCapCount} 家超過 SME 年量體上限 ${capDescZh} 或屬大型通路；${incompleteCount} 家缺少關鍵證據欄位尚未正式評分）。`
            )}</p>
          </div>`
        : ''

    const fieldLabels = wp ? WALLPAPER_BUYER_FIELD_LABELS : BUYER_FIELD_LABELS
    const pillarLabels = profile().buyerPillars.labels

    const cards = scoredBuyers
      .map((b) => {
        const role = b.channelRole
          ? ROLE_LABELS[b.channelRole] || [b.channelRole, b.channelRole]
          : ['Channel role pending', '通路角色待補']
        const tol = b.priceTolerance
          ? TOLERANCE_LABELS[b.priceTolerance] || [b.priceTolerance, b.priceTolerance]
          : ['Tolerance pending', '價格容忍度待補']

        const badgeText = b.incomplete
          ? t('Incomplete — Score Paused', '待補證據・暫不正式評分')
          : b.whaleWarning
            ? b.overCapacityCap
              ? t('Over SME Cap (Excluded)', '超量體上限・不優先推薦')
              : t('Big-Box / Mega Risk (Excluded)', '大型通路壓價・不優先推薦')
            : wp && b.cadenceType === 'project'
              ? t('Project Buyer — Track Milestones', '工程型買家・追蹤工程節點')
              : b.status === 'green'
                ? t('Priority Target', '優先開發')
                : b.status === 'yellow'
                  ? t('Secondary', '次要觀察')
                  : t('Low Fit', '暫緩')

        const missingHtml = b.incomplete
          ? `<div class="diag-missing-box" data-diag-missing-fields="${esc(b.buyerId)}">
              <strong>${t('Missing required fields:', '待補關鍵欄位：')}</strong>
              ${b.missingFields
                .map((f) => `<span class="diag-missing-chip">${esc(zh() ? fieldLabels[f]?.zh || f : fieldLabels[f]?.en || f)}</span>`)
                .join('')}
            </div>`
          : ''

        let metricsHtml
        if (wp) {
          const cadenceLabel =
            b.cadenceType === 'project'
              ? t('Project-based (no fixed cycle)', '工程案型（無固定補貨週期）')
              : b.cadenceType === 'recurring'
                ? t('Recurring stockist', '常態返單通路')
                : t('Pattern pending', '採購型態待補')
          metricsHtml = `
            <div class="diag-metrics-strip">
              <div>
                <small>${esc(zh() ? pillarLabels.switchingMotivation.zh : pillarLabels.switchingMotivation.en)}</small>
                <strong>${b.breakdown.switchingMotivation !== null ? `${b.breakdown.switchingMotivation}/100` : t('Pending', '待補')}</strong>
                <span>${b.switchingPressurePct !== null && b.switchingPressurePct !== undefined ? t(`Dye-lot / lead-time signal ${b.switchingPressurePct}%`, `交期／色差痛點 ${b.switchingPressurePct}%`) : t('Signal pending', '動機待補')}</span>
              </div>
              <div>
                <small>${esc(zh() ? pillarLabels.supplyFit.zh : pillarLabels.supplyFit.en)}</small>
                <strong>${b.breakdown.supplyFit !== null ? `${b.breakdown.supplyFit}/100` : t('Pending', '待補')}</strong>
                <span>${b.estAnnualRolls !== null && b.estAnnualRolls !== undefined ? t(`~${fmtInt(b.estAnnualRolls)} rolls/yr`, `年約 ${fmtInt(b.estAnnualRolls)} 卷`) : t('Annual rolls pending', '年採購卷數待補')}${b.whaleWarning ? ` · ${t(`>${fmtInt(maxAnnualRolls)} cap`, `超上限 ${fmtInt(maxAnnualRolls)} 卷`)}` : ''}</span>
              </div>
              <div>
                <small>${esc(zh() ? pillarLabels.longTermValue.zh : pillarLabels.longTermValue.en)}</small>
                <strong>${b.breakdown.longTermValue !== null ? `${b.breakdown.longTermValue}/100` : t('Pending', '待補')}</strong>
                <span>${esc(cadenceLabel)} · ${esc(t(tol[0], tol[1]))}</span>
              </div>
            </div>
          `
        } else {
          const trend = b.chinaImportTrend
            ? TREND_LABELS[b.chinaImportTrend] || [b.chinaImportTrend, b.chinaImportTrend]
            : ['Trend pending', '趨勢待補']
          metricsHtml = `
            <div class="diag-metrics-strip">
              <div>
                <small>${t('Tariff-Pain Signal (40%)', '關稅痛點訊號（40%）')}</small>
                <strong>${b.breakdown.tariffPain !== null ? `${b.breakdown.tariffPain}/100` : t('Pending', '待補')}</strong>
                <span>${b.chinaImportSharePct !== null ? t(`China ${b.chinaImportSharePct}%`, `自中國大陸進口 ${b.chinaImportSharePct}%`) : t('China share pending', '自大陸占比待補')} · ${esc(t(trend[0], trend[1]))}</span>
              </div>
              <div>
                <small>${t('SME Volume Fit (35%)', '量體適配度（35%）')}</small>
                <strong>${b.breakdown.volumeFit !== null ? `${b.breakdown.volumeFit}/100` : t('Pending', '待補')}</strong>
                <span>${b.estAnnualContainers !== null ? t(`~${b.estAnnualContainers} containers/yr`, `年約 ${b.estAnnualContainers} 櫃`) : t('Annual volume pending', '年採購量待補')}${b.whaleWarning ? ` · ${t(`>${thresholds.maxAnnualContainers} cap`, `超上限 ${thresholds.maxAnnualContainers} 櫃`)}` : ''}</span>
              </div>
              <div>
                <small>${t('Reorder & Price Fit (25%)', '返單與價格容忍（25%）')}</small>
                <strong>${b.breakdown.reorderPriceFit !== null ? `${b.breakdown.reorderPriceFit}/100` : t('Pending', '待補')}</strong>
                <span>${b.avgReorderCycleDays !== null ? t(`Every ${b.avgReorderCycleDays}d`, `每 ${b.avgReorderCycleDays} 天返單`) : t('Cycle pending', '返單週期待補')} · ${esc(t(tol[0], tol[1]))}</span>
              </div>
            </div>
          `
        }

        return `
          <article class="diag-buyer-card${b.whaleWarning ? ' is-whale' : ''}${b.incomplete ? ' is-incomplete' : ''}" data-diag-buyer-id="${esc(b.buyerId)}">
            <div class="diag-buyer-top">
              <div>
                <h4>${esc(b.companyAlias)}</h4>
                <small>${esc((zh() ? b.regionZh : b.region) || t('Region pending', '地區待補'))} · ${esc(t(role[0], role[1]))}</small>
              </div>
              <div class="diag-score-box">
                <span class="diag-score-num" data-diag-buyer-score="${esc(b.buyerId)}">${b.totalScore !== null ? b.totalScore : t('Pending', '待補')}</span>
                ${statusBadge(b.status, badgeText)}
              </div>
            </div>

            ${missingHtml}
            ${metricsHtml}

            <p class="diag-pitch-line">
              <b>${t('Next Step:', '處理建議：')}</b>
              ${esc(zh() ? b.entryRecommendation.zh : b.entryRecommendation.en)}
            </p>
          </article>
        `
      })
      .join('')

    return `${scopeBtns}${noEligibleBanner}<div class="diag-buyer-list">${cards || `<p class="diag-empty">${t('No buyers match the active filter.', '目前篩選無符合買家。')}</p>`}</div>`
  }

  function renderReorderTab(ordersAvailable, buyersAvailable, reorders, scheduled, orderConflicts, missingPoRows, dateAnomalies, crossSell, safeRefDate) {
    const thresholds = curThresholds()
    const sourceMeta = curSourceMeta()
    const connectorMode = curConnectorMode()
    if (!ordersAvailable) {
      return `
        ${renderConflictBanner(orderConflicts)}
        ${renderDateAnomaliesBanner(dateAnomalies)}
        ${renderMissingPoBanner(missingPoRows)}
        <section class="diag-card diag-disabled-state" data-diag-disabled="orders">
          <div class="diag-card-head">
            <h3>${t('Reorder & Cross-Sell Radar Paused — No Order Dataset Imported', '返單與跨客戶雷達已停用 — 尚未匯入歷史出貨資料')}</h3>
            <span class="diag-tag">${esc(sourceBadgeText(sourceMeta.orders))}</span>
          </div>
          <p class="diag-micro">
            ${t(
              'Strict data isolation is active: LocalFileProvider never mixes built-in demo orders or other industries into your imported session. Import an order CSV/JSON file in Tab 4 or restore the built-in demo.',
              '已啟用嚴格資料隔離：本機匯入模式不會混入內建範例訂單或其他產業紀錄。請至「4. 資料來源與 API 接口」匯入歷史出貨 CSV／JSON，或還原內建範例。'
            )}
          </p>
          <div class="diag-btn-row">
            <button type="button" class="primary" data-diag-tab="connectors">${t('Go to Data Connectors', '前往匯入歷史訂單')}</button>
          </div>
        </section>
      `
    }

    const refModeHint = refDateManualByIndustry[activeIndustry]
      ? t('Manual date', '手動調整')
      : connectorMode === 'mock'
        ? t('Fixed demo date', '示範固定基準日')
        : t('Default today', '匯入預設今日')

    const rows = reorders
      .map((r) => {
        const badgeLabel = r.isProjectMilestoneTrack
          ? t('Project Buyer — Track Milestones', '工程型買家・追蹤工程節點')
          : r.priority === 'high'
            ? t(`Overdue +${r.overdueDays}d`, `高優先・逾期 ${r.overdueDays} 天`)
            : r.priority === 'watch'
              ? t(`Due +${r.overdueDays}d`, `觀察・逾期 ${r.overdueDays} 天`)
              : r.priority === 'baseline'
                ? r.poCount === 1 && r.shipmentLineCount > 1
                  ? t('Single PO (split shipments) — no cycle yet', '單一 PO 分批出貨・尚無跨單返單週期')
                  : t('Single PO / date — no cycle yet', '單筆採購・尚無跨單返單週期')
                : t('On schedule', '週期正常')
        const scheduledNote = r.nextScheduledDate
          ? `<small class="diag-sched-hint">${t(`Scheduled shipment on ${r.nextScheduledDate} (excluded from history)`, `另有排程出貨 ${r.nextScheduledDate}（不影響逾期判斷）`)}</small>`
          : ''
        const milestoneNote = r.milestoneGuidance
          ? `<small class="diag-sched-hint" data-diag-project-milestone>${esc(zh() ? r.milestoneGuidance.zh : r.milestoneGuidance.en)}</small>`
          : ''
        const cycleLabel = r.isProjectMilestoneTrack
          ? t('Project milestone (no fixed cycle)', '改追工程節點（無固定週期）')
          : r.avgCycleDays !== null
            ? r.cycleEstimated
              ? t(`${r.avgCycleDays}d (est. from 1st ship)`, `${r.avgCycleDays} 天（首出貨日推估）`)
              : t(`${r.avgCycleDays}d (by orderDate)`, `${r.avgCycleDays} 天（依 PO 訂購日）`)
            : '—'
        const qtyUnit = isWallpaper() ? t(' rolls', ' 卷') : ''
        return `
          <tr class="diag-reorder-row diag-reorder-row--${esc(r.status)}" data-diag-reorder-pair="${esc(r.buyerId)}::${esc(r.skuId)}">
            <td><strong>${esc(r.buyerAlias)}</strong><small>${esc(r.productName)}</small>${milestoneNote}${scheduledNote}</td>
            <td class="diag-num">${esc(r.lastShipDate)}<small>${t(`${r.daysSinceLastShip}d ago · Qty ${fmtInt(r.totalQuantity)}${qtyUnit}`, `距今 ${r.daysSinceLastShip} 天・累計 ${fmtInt(r.totalQuantity)}${qtyUnit}`)}</small></td>
            <td class="diag-num" data-diag-cycle>${esc(cycleLabel)}<small>${t(`${r.poCount} PO(s) / ${r.shipmentLineCount} line(s)`, `共 ${r.poCount} 張 PO・${r.shipmentLineCount} 筆明細`)}</small></td>
            <td class="diag-num" data-diag-overdue>${r.overdueDays > 0 ? `+${r.overdueDays}${t('d', ' 天')}` : '0'}</td>
            <td>${statusBadge(r.status, badgeLabel)}</td>
            <td class="diag-spec-cell">${esc(r.latestSpecNotes || '—')}</td>
          </tr>`
      })
      .join('')

    const scheduledSection = scheduled.length
      ? `
        <section class="diag-card diag-mt" data-diag-scheduled>
          <div class="diag-card-head">
            <h3>${t(`Scheduled Shipments After ${safeRefDate} (Excluded from History & Cross-Sell)`, `預定／未來出貨排程（晚於 ${safeRefDate}・不計入歷史返單、採購量與交叉銷售）`)}</h3>
            <span class="diag-tag">${scheduled.length} ${t('scheduled lines', '筆排程明細')}</span>
          </div>
          <div class="diag-table-wrap">
            <table class="diag-data-table">
              <thead>
                <tr>
                  <th>PO</th>
                  <th>${t('Buyer / SKU', '買家／品項')}</th>
                  <th>${t('Planned Ship Date', '預定出貨日')}</th>
                  <th>${t('Qty / Unit Price', '數量／單價')}</th>
                  <th>${t('Spec Notes', '備註規格')}</th>
                </tr>
              </thead>
              <tbody>
                ${scheduled
                  .map(
                    (s) => `<tr>
                    <td class="diag-num">${esc(s.orderId)}</td>
                    <td><strong>${esc(s.buyerAlias)}</strong><small>${esc(s.productName)}</small></td>
                    <td class="diag-num">${esc(s.shipDate)}</td>
                    <td class="diag-num">${fmtInt(s.quantity)} · US$${fmtNum(s.unitPriceUsd, 2)}</td>
                    <td class="diag-spec-cell">${esc(s.specNotes || '—')}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </section>`
      : ''

    const crossSection = !buyersAvailable
      ? `<p class="diag-micro" data-diag-disabled="cross-sell">${t(
          'Cross-sell matching is paused because buyer profile data has not been imported yet (no demo buyers mixed in).',
          '跨客戶交叉銷售配對已暫停：目前僅匯入歷史訂單、尚未匯入買家資料（不混入範例買家）。'
        )}</p>`
      : `<div class="diag-cross-grid">${
          crossSell
            .map((c) => {
              const isLead = c.evidenceTier !== 'qualified'
              const tierTag = isLead
                ? `<span class="diag-pill diag-pill--yellow">${t('Lead to Verify', '待查線索（證據不足）')}</span>`
                : `<span class="diag-pill diag-pill--green">${t('Evidence-Backed Proposal', '證據齊備・可提案')}</span>`
              return `
          <article class="diag-cross-card${isLead ? ' diag-cross-card--lead' : ''}" data-diag-cross-tier="${esc(c.evidenceTier)}">
            <div class="diag-cross-head">
              <strong>${esc(c.targetBuyerAlias)}</strong>
              ${tierTag}
            </div>
            <p class="diag-cross-sku">${isLead ? t('Candidate SKU to Verify:', '待查品項：') : t('Proposal SKU:', '延伸提案品項：')} <strong>${esc(zh() ? c.recommendedProductNameZh : c.recommendedProductName)}</strong></p>
            <p class="diag-cross-body">${esc(zh() ? c.rationale.zh : c.rationale.en)}</p>
            ${c.specEvidence ? `<small>${t('Peer shipment spec note:', '同業歷史出貨規格備註：')} ${esc(c.specEvidence)}</small>` : `<small>${t('Peer shipment spec note: missing (verify before quoting)', '同業歷史出貨規格備註：缺漏（須先核對規格）')}</small>`}
          </article>`
            })
            .join('') ||
          `<p class="diag-empty">${t('No cross-sell gaps detected from verified historical shipments.', '依基準日前歷史實績無額外交叉銷售配對。')}</p>`
        }</div>`

    return `
      ${renderConflictBanner(orderConflicts)}
      ${renderDateAnomaliesBanner(dateAnomalies)}
      ${renderMissingPoBanner(missingPoRows)}
      <section class="diag-card">
        <div class="diag-card-head">
          <h3>${isWallpaper()
            ? t(`PO-Based Reorder & Project-Milestone Radar (<= ${safeRefDate} · Alert >= ${thresholds.overdueAlertDays}d)`, `跨 PO 返單與工程節點雷達（基準日 ${safeRefDate} 前・逾期 ≥ ${thresholds.overdueAlertDays} 天高優先）`)
            : t(`PO-Based Historical Reorder Radar (<= ${safeRefDate} · Alert >= ${thresholds.overdueAlertDays}d)`, `跨 PO 歷史返單週期與逾期預警（基準日 ${safeRefDate} 前・逾期 ≥ ${thresholds.overdueAlertDays} 天高優先）`)}</h3>
          <div class="diag-ref-wrap">
            <span class="diag-tag">${esc(sourceBadgeText(sourceMeta.orders))}</span>
            <label class="diag-ref-label">
              <span>${t('Reference Date', '分析基準日')} <small data-diag-ref-mode>(${esc(refModeHint)})</small></span>
              <input type="date" data-diag-ref-date value="${esc(safeRefDate)}">
            </label>
          </div>
        </div>
        <div class="diag-table-wrap">
          <table class="diag-data-table">
            <thead>
              <tr>
                <th>${t('Buyer / SKU', '買家／品項')}</th>
                <th>${t('Last Historical Ship', '最後歷史出貨')}</th>
                <th>${t('PO Reorder Cycle', '跨 PO 返單週期')}</th>
                <th>${t('Overdue', '逾期天數')}</th>
                <th>${t('Follow-up Status', '跟進優先度')}</th>
                <th>${t('Spec Notes', '備註規格')}</th>
              </tr>
            </thead>
            <tbody>${rows || `<tr><td colspan="6" class="diag-empty">${t('No historical shipments on or before reference date.', '基準日（含）以前無有效 PO 歷史出貨紀錄。')}</td></tr>`}</tbody>
          </table>
        </div>
      </section>

      ${scheduledSection}

      <section class="diag-card diag-mt">
        <div class="diag-card-head">
          <h3>${t('Cross-Customer Cross-Sell Radar (Evidence-Gated)', '跨客戶交叉銷售雷達（依證據門檻分級）')}</h3>
          <span class="diag-tag">${buyersAvailable ? `${crossSell.length} ${t('items', '筆')}` : t('Paused', '待匯入買家')}</span>
        </div>
        ${crossSection}
      </section>
    `
  }

  function renderConnectorsTab(orderConflicts, missingPoRows, dateAnomalies) {
    const connectorMode = curConnectorMode()
    const sourceMeta = curSourceMeta()
    const localImportState = curLocalImport()
    const wp = isWallpaper()
    const mockDesc = wp
      ? t('2 UAE wallpaper SKUs, 5 synthetic buyers (rolls/yr), 6 historical PO lines.', '內建阿聯工程不織布與飯店寬幅壁紙 2 品項、5 家示範買家（卷／年）與 6 筆歷史訂單。')
      : t('3 hardware SKUs, 6 synthetic US buyers, 17 shipment rows.', '內建套筒組／不鏽鋼螺絲／水龍頭 3 品項、6 家範例買家與 17 筆歷史出貨。')

    const modeCards = [
      ['mock', wp ? t('MockProvider (UAE Wallpaper Demo)', 'MockProvider（內建阿聯壁紙工程範例）') : t('MockProvider (Built-in Demo)', 'MockProvider（內建台灣五金銷美範例）'), mockDesc],
      ['local-file', t('LocalFileProvider (Strict CSV / JSON)', 'LocalFileProvider（嚴格本機匯入 CSV / JSON）'), t('Strict isolation per industry: never mixes demo data or other industries, quarantines conflicts & date anomalies.', '跨產業嚴格隔離：不混入範例資料或其他產業紀錄，支援同 PO 分批出貨並隔離異常。')],
      ['external-api', t('ExternalAPIProvider (Adapter)', 'ExternalAPIProvider（外部 API 接口骨架）'), t('Standardized endpoints for Customs B/L, Duty Rates, FX, and ERP.', '預留海關提單 B/L、稅率、匯率與 ERP／CRM 接入介面。')],
    ]
      .map(
        ([id, title, desc]) => `
        <button type="button" class="diag-provider-card" data-diag-connector="${id}" aria-pressed="${connectorMode === id}">
          <strong>${esc(title)}</strong>
          <small>${esc(desc)}</small>
        </button>`
      )
      .join('')

    return `
      <div class="diag-provider-grid">${modeCards}</div>

      ${renderConflictBanner(orderConflicts)}
      ${renderDateAnomaliesBanner(dateAnomalies)}
      ${renderMissingPoBanner(missingPoRows)}

      <section class="diag-card diag-mt">
        <div class="diag-card-head">
          <h3>${t('Active Industry & Dataset Provenance', '目前產業與各模組資料來源標示')}</h3>
          <span class="diag-tag" data-diag-active-industry-tag>${esc(zh() ? profile().label.zh : profile().label.en)} · v${esc(profile().version)}</span>
        </div>
        <div class="diag-provenance-grid">
          <div><small>${t('SKU & Commercial Parameters', '產品與商業參數')}</small><strong>${esc(sourceBadgeText(sourceMeta.products))}</strong></div>
          <div><small>${t('Buyer Scoring Pool', '買家評分名單')}</small><strong data-diag-source="buyers">${esc(sourceBadgeText(sourceMeta.buyers))}</strong></div>
          <div><small>${t('Historical Orders', '歷史出貨紀錄')}</small><strong data-diag-source="orders">${esc(sourceBadgeText(sourceMeta.orders))}</strong></div>
        </div>
        <p class="diag-micro diag-mt-sm">
          ${t(
            'Cross-industry isolation: Switching between Hardware Tools (USA) and Wallpaper & Building Materials (UAE) keeps imported files, buyers, and historical shipments strictly separate.',
            '跨產業資料隔離：在「五金工具銷美」與「壁紙與建材・阿聯」之間切換時，匯入的買家與歷史訂單各自獨立，絕不把其他產業紀錄當成本案證據。'
          )}
        </p>
      </section>

      <div class="diag-two-col diag-mt">
        <section class="diag-card">
          <div class="diag-card-head">
            <h3>${t('Local CSV / JSON Import (LocalFileProvider)', '本機 CSV / JSON 匯入（LocalFileProvider）')}</h3>
            <div class="diag-chip-row">
              <button type="button" class="diag-chip" data-diag-load-sample-csv>${t('Load Sample Orders CSV', '載入範例訂單 CSV')}</button>
              <button type="button" class="diag-chip" data-diag-load-sample-buyers>${t('Load Sample Buyers CSV', '載入範例買家 CSV')}</button>
            </div>
          </div>
          <label class="diag-file-label">
            <span>${t('Upload .csv or .json file (orders or buyers)', '選擇 .csv 或 .json 檔案（歷史訂單或買家清單）')}</span>
            <input type="file" accept=".csv,.json,text/csv,application/json" data-diag-file-input>
          </label>
          <label class="diag-mt-sm">
            <span>${t('Or paste CSV / JSON directly', '或直接貼上 CSV / JSON 內容')}</span>
            <textarea rows="5" data-diag-paste-area placeholder="orderId,buyerId,buyerAlias,skuId,productName,specGroup,shipDate,quantity,unitPriceUsd,specNotes"></textarea>
          </label>
          <div class="diag-btn-row">
            <button type="button" class="primary" data-diag-apply-paste>${t('Validate & Apply Import', '驗證並套用匯入資料')}</button>
            <button type="button" data-diag-reset-mock>${t('Restore Built-in Demo', '還原內建範例')}</button>
          </div>
          ${localImportState.statusMsg ? `<p class="diag-import-ok">${esc(localImportState.statusMsg)}</p>` : ''}
          ${localImportState.errors.length ? `<ul class="diag-import-err">${localImportState.errors.slice(0, 6).map((e) => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}
        </section>

        <section class="diag-card">
          <div class="diag-card-head">
            <h3>${t('ExternalAPIProvider Adapter Settings', 'ExternalAPIProvider 接口設定')}</h3>
            <span class="diag-tag">${hasSessionApiKey() ? t('Key in RAM', '金鑰已暫存於記憶體') : t('No key stored', '未填金鑰')}</span>
          </div>
          <div class="diag-api-form">
            <label><span>MarketDataProvider Endpoint (B/L & Buyers)</span><input type="url" data-diag-api="marketEndpoint" value="${esc(apiSettings.marketEndpoint)}" placeholder="https://api.example.com/v1/market"></label>
            <label><span>TariffRateProvider Endpoint (Duty Schedule)</span><input type="url" data-diag-api="tariffEndpoint" value="${esc(apiSettings.tariffEndpoint)}" placeholder="https://api.example.com/v1/tariff"></label>
            <label><span>FXRateProvider Endpoint (FX Spot)</span><input type="url" data-diag-api="fxEndpoint" value="${esc(apiSettings.fxEndpoint)}" placeholder="https://api.example.com/v1/fx"></label>
            <label><span>CustomerOrderProvider Endpoint (ERP / CRM)</span><input type="url" data-diag-api="ordersEndpoint" value="${esc(apiSettings.ordersEndpoint)}" placeholder="https://api.example.com/v1/orders"></label>
            <div class="diag-form-grid">
              <label><span>${t('Auth Header', '驗證標頭')}</span><input type="text" data-diag-api="authHeader" value="${esc(apiSettings.authHeader)}"></label>
              <label><span>${t('API Key (RAM only)', 'API 金鑰（僅存記憶體）')}</span><input type="password" autocomplete="off" data-diag-api-key placeholder="${hasSessionApiKey() ? '•••••••• (RAM)' : t('Optional — never persisted', '選填・關閉分頁即清除')}"></label>
            </div>
            <div class="diag-btn-row">
              <button type="button" class="primary" data-diag-save-api>${t('Save Adapter Config', '儲存接口設定')}</button>
              <button type="button" data-diag-clear-key>${t('Clear Key', '清除金鑰')}</button>
            </div>
            ${apiProbeMessage ? `<p class="diag-micro">${esc(apiProbeMessage)}</p>` : ''}
            <p class="diag-compliance-note">
              ${t(
                'Security & CSP boundary: API keys stay in browser RAM only (never URL or localStorage). On this static portfolio site, external hosts are restricted by CSP; enterprise deployments connect via an internal proxy or custom CSP allowlist.',
                '安全與連線邊界：API 金鑰僅存在瀏覽器記憶體（不寫入網址或 localStorage）。本公開示範站受嚴格 CSP 保護僅允許受控端點；企業導入時透過內部代理伺服器即可無縫接軌四個 Provider 接口。'
              )}
            </p>
          </div>
        </section>
      </div>
    `
  }

  function render(openFull = false) {
    // A fast input can cause a redraw before the browser dispatches toggle.
    fullOpen = openFull || (container.querySelector('[data-diag-more]')?.open ?? fullOpen)
    firstTimeOpen = container.querySelector('[data-diag-first-time]')?.open ?? firstTimeOpen
    if (shortCase) {
      const choice = choices.get(shortCase) ?? 0
      const wheels = shortCase === 'us' ? wheelCosts(choice, 10) : null
      const check = wheels ? budgetCheck('us', wheels.parts + wheels.shipping, 2000 * 28.50) : ''
      const card = quickCheck(shortCase, choice, zh(), check, stockSettings.get(shortCase))
      container.innerHTML = productHeader(shortCase) + featuredCheck(shortCase, card)
      return
    }
    if (!initializedByIndustry[activeIndustry]) return
    const {
      input,
      tariffResult,
      reserveResult,
      buyersAvailable,
      ordersAvailable,
      scoredBuyers,
      reorders,
      scheduled,
      orderConflicts,
      missingPoRows,
      dateAnomalies,
      crossSell,
      safeRefDate,
    } = computeSnapshot()

    const wp = isWallpaper()
    const thresholds = curThresholds()
    const prof = profile()
    const connectorMode = curConnectorMode()
    const fxRate = wp ? 32 : input.fxRateTwdPerUsd
    const topBuyer = buyersAvailable ? pickTopEligibleBuyer(scoredBuyers) : null
    const whaleCount = scoredBuyers.filter((b) => b.whaleWarning && !b.incomplete).length
    const incompleteBuyerCount = scoredBuyers.filter((b) => b.incomplete).length
    const overdueCount = reorders.filter((r) => r.priority === 'high').length
    const projectTrackCount = reorders.filter((r) => r.isProjectMilestoneTrack).length

    const activeLabel =
      connectorMode === 'local-file'
        ? t('Local Import (Strict Isolation)', '本機匯入（嚴格隔離）')
        : connectorMode === 'external-api'
          ? t('External API Adapter', '外部 API 骨架')
          : wp
            ? t('Built-in Demo (UAE Wallpaper & Materials)', '內建範例（阿聯壁紙與建材）')
            : t('Built-in Demo (TW Hardware → US)', '內建範例（台灣五金銷美）')

    const tabItems = [
      [
        'tariff',
        wp
          ? t('1. Dye-Lot Reserve & Margin', '1. 同染批預留與邊際貢獻')
          : t('1. Tariff & Contribution Risk', '1. 關稅與邊際貢獻風控'),
      ],
      ['buyers', wp ? t('2. Buyer Scoring (Rolls)', '2. 買家評分（卷數）') : t('2. Buyer Scoring', '2. 買家轉單評分')],
      [
        'reorder',
        wp
          ? t('3. Reorder & Project Milestones', '3. 返單與工程節點雷達')
          : t('3. Reorder & Cross-Sell', '3. 返單與跨客戶雷達'),
      ],
      ['connectors', t('4. Data & API Connectors', '4. 資料來源與 API 接口')],
    ]
      .map(
        ([id, label]) =>
          `<button type="button" class="diag-tab" data-diag-tab="${id}" role="tab" aria-selected="${activeTab === id}">${esc(label)}</button>`
      )
      .join('')

    let bodyHtml = ''
    if (activeTab === 'tariff') {
      bodyHtml = wp ? renderWallpaperReserveTab(input, reserveResult) : renderTariffTab(input, tariffResult)
    } else if (activeTab === 'buyers') {
      bodyHtml = renderBuyersTab(input, tariffResult, reserveResult, buyersAvailable, scoredBuyers, topBuyer)
    } else if (activeTab === 'reorder') {
      bodyHtml = renderReorderTab(
        ordersAvailable,
        buyersAvailable,
        reorders,
        scheduled,
        orderConflicts,
        missingPoRows,
        dateAnomalies,
        crossSell,
        safeRefDate
      )
    } else {
      bodyHtml = renderConnectorsTab(orderConflicts, missingPoRows, dateAnomalies)
    }

    const topBuyerKpiClass = !buyersAvailable ? 'yellow' : topBuyer ? topBuyer.status : 'red'
    const topBuyerKpiVal = !buyersAvailable
      ? t('Paused', '待匯入')
      : topBuyer
        ? `${topBuyer.totalScore}/100`
        : t('No eligible buyer', '無符合條件')
    const topBuyerKpiFoot = !buyersAvailable
      ? t('Import buyer CSV/JSON to score', '請匯入買家資料（不混用範例）')
      : topBuyer
        ? `${topBuyer.companyAlias}${whaleCount ? ` · ${t(`${whaleCount} over-cap flagged`, `${whaleCount} 家超限預警`)}` : ''}${incompleteBuyerCount ? ` · ${t(`${incompleteBuyerCount} incomplete`, `${incompleteBuyerCount} 家待補`)}` : ''}`
        : incompleteBuyerCount && !whaleCount
          ? t(`${incompleteBuyerCount} buyer(s) missing required fields`, `${incompleteBuyerCount} 家買家缺關鍵欄位，暫不正式評分`)
          : t(`All ${scoredBuyers.length} ineligible (${whaleCount} over cap, ${incompleteBuyerCount} incomplete)`, `目前 ${scoredBuyers.length} 家均不符門檻（${whaleCount} 家超限・${incompleteBuyerCount} 家待補）`)

    const overdueKpiClass = !ordersAvailable ? 'yellow' : overdueCount > 0 ? 'red' : 'green'
    const overdueKpiVal = !ordersAvailable ? t('Paused', '待匯入') : String(overdueCount)
    const overdueKpiFoot = !ordersAvailable
      ? t('Import orders CSV/JSON to analyze', '請匯入訂單資料（不混用範例）')
      : t(
          `>= ${thresholds.overdueAlertDays}d overdue · ${buyersAvailable ? `${crossSell.length} cross-sell` : 'cross-sell paused'}${projectTrackCount ? ` · ${projectTrackCount} project-track` : ''}${scheduled.length ? ` · ${scheduled.length} scheduled` : ''}`,
          `逾期 ≥ ${thresholds.overdueAlertDays} 天 · ${buyersAvailable ? `${crossSell.length} 組交叉銷售` : '交叉銷售待匯入買家'}${projectTrackCount ? ` · ${projectTrackCount} 家工程節點` : ''}${scheduled.length ? ` · ${scheduled.length} 筆未來排程` : ''}`
        )

    let firstTwoKpis
    if (wp) {
      const act = reserveResult.active
      firstTwoKpis = `
        <article class="diag-kpi diag-kpi--${esc(reserveResult.status)}">
          <small>${t('Recognized Revenue / Contrib.', '可計收入／調整後邊際貢獻率')}</small>
          <strong class="diag-kpi-val" data-diag-kpi="margin">${money(act.recognizedRevenueUsd)}</strong>
          <div class="diag-kpi-foot">
            ${statusBadge(reserveResult.status, act.arrangement === 'buyer_commits' ? t('Buyer Commits', '買方承購') : t('Supplier Holds', '我方先備'))}
            <span>${t('Sold contrib.:', '已售邊際貢獻率：')} ${fmtNum(act.adjustedContributionRatePct, 2)}%</span>
          </div>
        </article>

        <article class="diag-kpi diag-kpi--${act.inventoryTieUpUsd > 0 ? 'yellow' : 'green'}">
          <small>${t('Reserve Inventory Tie-Up', '預留存貨資金占用')}</small>
          <strong class="diag-kpi-val" data-diag-kpi="reserve">${money(act.inventoryTieUpUsd)}</strong>
          <div class="diag-kpi-foot">
            <span data-diag-kpi="reserve-note">${t('Outlay:', '生產墊款：')} <b>${money(reserveResult.totalMfgOutlayUsd)}</b> · ${t('Not realized loss', '非已實現損失')}</span>
          </div>
        </article>
      `
    } else {
      const driverPair = DRIVER_LABELS[tariffResult.primaryErosionDriver] || DRIVER_LABELS.none
      firstTwoKpis = `
        <article class="diag-kpi diag-kpi--${esc(tariffResult.status)}">
          <small>${t('Adjusted Contribution Rate', '調整後邊際貢獻率')}</small>
          <strong class="diag-kpi-val" data-diag-kpi="margin">${fmtNum(tariffResult.active.adjustedContributionRatePct, 2)}%</strong>
          <div class="diag-kpi-foot">
            ${contributionBadge(tariffResult.status)}
            <span>${t('Top driver:', '主侵蝕因子：')} ${esc(t(driverPair[0], driverPair[1]))}</span>
          </div>
        </article>

        <article class="diag-kpi">
          <small>${t(`Order Duty (${tariffResult.effectiveDutyRatePct}%)`, `整批關稅總額（${tariffResult.effectiveDutyRatePct}%）`)}</small>
          <strong class="diag-kpi-val" data-diag-kpi="duty">${money(tariffResult.active.totalDutyUsd, fxRate)}</strong>
          <div class="diag-kpi-foot">
            <span data-diag-kpi="split-delta">${t('Split duty diff (hyp.):', '拆單假設差額：')} <b>${money(tariffResult.splitMode.totalDutyDeltaUsd, fxRate)}</b> · ${t('Est. seller saving:', '賣方預估節省：')} <b>${signedSaving(tariffResult.splitMode.sellerActualBenefitUsd, fxRate)}</b></span>
          </div>
        </article>
      `
    }

    const capacityThresholdHtml = wp
      ? `<label>
          <span>${t('Max Rolls/yr', '年量體上限（卷）')}</span>
          <input type="number" min="100" max="100000" step="100" data-diag-wp-threshold="maxAnnualRolls" value="${esc(maxAnnualRolls)}">
        </label>`
      : `<label>
          <span>${t('Max Containers/yr', '年量體上限（櫃）')}</span>
          <input type="number" min="1" max="500" step="1" data-diag-threshold="maxAnnualContainers" value="${esc(thresholds.maxAnnualContainers)}">
        </label>`

    const currencyButtons = prof.supportedDisplayCurrencies
      .map(
        (cur) =>
          `<button type="button" class="diag-chip" data-diag-currency="${cur}" aria-pressed="${curCurrency() === cur}">${cur}</button>`
      )
      .join('')

    container.innerHTML = `
      ${productHeader(activeIndustry)}
      ${featuredCheck(activeIndustry, wp ? renderWallpaperQuickCard(reserveResult) : renderHardwareQuickCard(input, tariffResult))}
      ${wp && wallpaperValidationError ? `<p class="diag-brief-warning">${esc(wallpaperValidationError)}</p>` : ''}
      ${!wp && (tariffResult.antiDumpingWarning || tariffResult.valuationGuardWarning) ? `<p class="diag-brief-warning">${t('Check before quoting', '報價前須核對')} · ${[
        tariffResult.antiDumpingWarning && t('Anti-dumping and countervailing duties', '反傾銷與反補貼稅'),
        tariffResult.valuationGuardWarning && t('Customs valuation', '海關估價')
      ].filter(Boolean).join(' / ')}</p>` : ''}
      ${connectorMode !== 'mock' ? `<p class="check-source">${esc(activeLabel)}</p>` : ''}
      <details class="diag-more" data-diag-more${fullOpen ? ' open' : ''}>
      <summary><span>${t('Full calculation', '完整試算')}<small>${wp ? t('Reserve costs, buyers, repeat orders and imports', '預留成本、買家、返單與資料匯入') : t('Duty split, buyers, repeat orders and imports', '關稅分攤、買家、返單與資料匯入')}</small></span>
        <b>${t('Show', '展開')} ＋</b><b>${t('Hide', '收合')} −</b>
      </summary>
      <div class="diag-full">
      <p class="check-source">${esc(activeLabel)} · ${esc(zh() ? prof.dataSourceNote.zh : prof.dataSourceNote.en)}</p>
      <section class="diag-kpi-grid" aria-label="${t('Key diagnostic indicators', '關鍵風控指標')}">
        ${firstTwoKpis}

        <article class="diag-kpi diag-kpi--${esc(topBuyerKpiClass)}">
          <small>${t('Top Eligible SME Buyer', '優先推薦適配買家')}</small>
          <strong class="diag-kpi-val" data-diag-kpi="topBuyer">${esc(topBuyerKpiVal)}</strong>
          <div class="diag-kpi-foot">
            <span>${esc(topBuyerKpiFoot)}</span>
          </div>
        </article>

        <article class="diag-kpi diag-kpi--${esc(overdueKpiClass)}">
          <small>${t('Overdue Reorders', '高優先逾期返單')}</small>
          <strong class="diag-kpi-val" data-diag-kpi="overdue">${esc(overdueKpiVal)}</strong>
          <div class="diag-kpi-foot">
            <span>${esc(overdueKpiFoot)}</span>
          </div>
        </article>
      </section>

      <section class="diag-thresholds" aria-label="${t('Decision-maker thresholds', '負責人核心門檻設定')}">
        <span class="diag-thresholds-title">${t('Decision-Maker Thresholds', '負責人核心門檻')}</span>
        ${wp ? `<label>
          <span>${t('Contribution Redline (%)', '調整後邊際貢獻率紅線（%）')}</span>
          <input type="number" min="0" max="80" step="0.01" required data-diag-threshold="minContributionRatePct" value="${esc(thresholds.minContributionRatePct)}">
        </label>` : companyControls(thresholds, true)}
        <label>
          <span>${t('Overdue Alert (days)', '逾期預警（天）')}</span>
          <input type="number" min="1" max="365" step="1" data-diag-threshold="overdueAlertDays" value="${esc(thresholds.overdueAlertDays)}">
        </label>
        ${capacityThresholdHtml}
        <div class="diag-currency-pick" role="group" aria-label="${t('Display currency', '顯示幣別')}">
          ${currencyButtons}
        </div>
      </section>

      <nav class="diag-tabs" role="tablist">${tabItems}</nav>
      <div class="diag-panel" role="tabpanel">${bodyHtml}</div>
      </div>
      </details>
    `
  }

  function applyInputChange(field, el) {
    const working = workingInputsByIndustry[activeIndustry]
    const skuId = selectedSkuByIndustry[activeIndustry]
    const target = working[skuId]
    if (!target) return
    if (field === 'incoterm') {
      target.incoterm = el.value
    } else if (field === 'antiDumpingFlag') {
      target.antiDumpingFlag = Boolean(el.checked)
    } else if (field === 'usSplitEnabled') {
      target.usWarehouseSplit = { ...target.usWarehouseSplit, enabled: Boolean(el.checked) }
    } else if (field === 'usLocalServiceFeePerUnitUsd') {
      const n = Number(el.value)
      if (Number.isFinite(n) && n >= 0) {
        target.usWarehouseSplit = { ...target.usWarehouseSplit, usLocalServiceFeePerUnitUsd: n }
      }
    } else {
      const n = Number(el.value)
      if (!Number.isFinite(n)) return
      if (field === 'moq' && n < 1) return
      if ((field === 'unitPriceUsd' || field === 'fxRateTwdPerUsd') && n <= 0) return
      if (n < 0) return
      target[field] = n
    }
    render()
    const selector = `[data-diag-field="${field}"]`
    const nextEl = container.querySelector(selector)
    if (nextEl && (el.type === 'range' || el.type === 'number' || el.tagName === 'SELECT')) {
      nextEl.focus({ preventScroll: true })
    }
  }

  function applyWallpaperInputChange(field, el) {
    const working = workingInputsByIndustry['wallpaper-ae']
    const skuId = selectedSkuByIndustry['wallpaper-ae']
    const target = working[skuId]
    if (!target) return
    const n = Number(el.value)
    const candidate = { ...target, [field]: n }
    const check = validateWallpaperReserveInput(candidate)
    if (!check.valid) {
      wallpaperValidationError = t(
        `Invalid ${field}: ${check.errors.join('; ')}. Previous valid value kept.`,
        `欄位輸入無效（${check.errors.join('；')}），已維持原有效數值。`
      )
      render()
      container.querySelector(`[data-diag-wp-field="${field}"]`)?.focus({ preventScroll: true })
      return
    }
    wallpaperValidationError = ''
    target[field] = n
    render()
    container.querySelector(`[data-diag-wp-field="${field}"]`)?.focus({ preventScroll: true })
  }

  async function switchIndustry(nextIndustryId, { notifyHost = true } = {}) {
    const id = normalizeIndustryId(nextIndustryId)
    activeIndustry = id
    wallpaperValidationError = ''
    if (!initializedByIndustry[id]) {
      await loadFromConnector(connectorModeByIndustry[id], id)
    }
    if (notifyHost && typeof host.onIndustryChange === 'function') {
      host.onIndustryChange(id)
    }
    render()
  }

  async function handleImportText(rawText, fileName = '', targetIndustry = activeIndustry, importToken = null) {
    const id = normalizeIndustryId(importToken?.industryId || targetIndustry)
    const token = importToken || beginImportToken(id)
    if (!isImportTokenFresh(token)) return
    const localImportState = localImportByIndustry[id]
    const parsed = parseLocalImport(rawText, 'auto', { industryId: id })
    const kind = parsed.kind === 'buyers' ? 'buyers' : 'orders'
    if (!isImportTokenFresh(token, kind)) return
    if (
      parsed.records.length === 0 &&
      parsed.conflicts.length === 0 &&
      parsed.missingPoRows.length === 0 &&
      parsed.dateAnomalies.length === 0
    ) {
      localImportByIndustry[id] = {
        ...localImportState,
        statusMsg: null,
        errors: parsed.errors.length ? parsed.errors : [t('No valid records found.', '找不到有效資料列。')],
        conflicts: [],
        missingPoRows: [],
        dateAnomalies: [],
      }
      if (activeIndustry === id) render()
      return
    }
    lastAppliedImportSeqByIndustry[id][kind] = token.seq
    if (kind === 'orders') {
      localImportState.orders = parsed.records
      localImportState.conflicts = parsed.conflicts
      localImportState.missingPoRows = parsed.missingPoRows
      localImportState.dateAnomalies = parsed.dateAnomalies
    } else {
      localImportState.buyers = parsed.records
    }
    localImportState.fileName = fileName || 'pasted-data'
    localImportState.errors = parsed.errors

    const partsZh = [`已載入 ${parsed.records.length} 筆${kind === 'orders' ? '有效出貨明細' : '買家資料'}`]
    const partsEn = [`Loaded ${parsed.records.length} valid ${kind === 'orders' ? 'order line(s)' : 'buyer record(s)'}`]
    if (parsed.exactDuplicates?.length) {
      partsZh.push(`略過 ${parsed.exactDuplicates.length} 列完全重複`)
      partsEn.push(`${parsed.exactDuplicates.length} exact duplicate(s) collapsed`)
    }
    if (parsed.missingPoRows?.length) {
      partsZh.push(`${parsed.missingPoRows.length} 筆缺少 PO 編號列為待核對`)
      partsEn.push(`${parsed.missingPoRows.length} missing-PO line(s) held for review`)
    }
    if (parsed.dateAnomalies?.length) {
      partsZh.push(`隔離 ${parsed.dateAnomalies.length} 筆日期不一致待人工核對`)
      partsEn.push(`${parsed.dateAnomalies.length} date anomaly(ies) quarantined for manual review`)
    }
    if (parsed.conflicts?.length) {
      partsZh.push(`隔離 ${parsed.conflicts.length} 筆內容衝突待人工核對`)
      partsEn.push(`${parsed.conflicts.length} conflicting line(s) quarantined for manual review`)
    }
    if (parsed.incompleteBuyerCount) {
      partsZh.push(`${parsed.incompleteBuyerCount} 家缺少關鍵欄位暫不正式評分`)
      partsEn.push(`${parsed.incompleteBuyerCount} buyer(s) missing key fields (score paused)`)
    }
    localImportState.statusMsg = t(
      `${partsEn.join(' · ')}. Unimported datasets remain paused.`,
      `${partsZh.join('；')}；未匯入模組維持停用，不混入內建範例。`
    )
    refDateManualByIndustry[id] = false
    await loadFromConnector('local-file', id)
    if (activeIndustry === id && isImportTokenFresh(token)) render()
  }

  container.addEventListener('submit', (e) => {
    const form = e.target
    const product = form.dataset.stockForm
    if (product && Object.hasOwn(stockDefaults, product)) {
      e.preventDefault()
      const target = form.elements.target.valueAsNumber
      const limit = form.elements.limit.valueAsNumber
      const invalid = usesFloor(product) ? target <= limit : target >= limit
      if (invalid) {
        form.querySelector('[role="alert"]').hidden = false
        form.elements.limit.focus()
        return
      }
      stockSettings.set(product, {target, limit})
      render()
      container.querySelector('.stock-budget').open = true
      restoreFocus('[data-apply-stock]')
      return
    }
    const id = form.dataset.budgetForm
    if (!id) return
    e.preventDefault()
    const target = form.elements.target.valueAsNumber
    const limit = form.elements.limit.valueAsNumber
    if (limit <= target) {
      form.querySelector('[role="alert"]').hidden = false
      form.elements.limit.focus()
      return
    }
    budgets[id] = {target, limit, extra: form.elements.extra?.valueAsNumber ?? 0}
    render()
    container.querySelector('.product-budget').open = true
    restoreFocus('[data-apply-budget]')
  })

  container.addEventListener('click', async (e) => {
    const btn = e.target.closest('button')
    if (!btn) return

    if (btn.hasAttribute('data-diag-exit')) {
      host.onExit()
      return
    }
    if (btn.dataset.diagIndustry) {
      const id = btn.dataset.diagIndustry
      if (isQuick(id)) {
        shortCase = id
        host.onIndustryChange?.(id)
        render()
      } else {
        if (shortCase) activeTab = 'tariff'
        shortCase = null
        await switchIndustry(id)
      }
      restoreFocus(`[data-diag-industry="${id}"]`)
      return
    }
    if (shortCase) {
      const reset = btn.hasAttribute('data-diag-reset-all')
      if (reset || btn.hasAttribute('data-choice')) {
        if (reset && shortCase === 'us') budgets.us = {target: 1, limit: 2, extra: 0}
        if (reset) stockSettings.delete(shortCase)
        choices.set(shortCase, reset ? 0 : Number(btn.dataset.choice))
        render()
        restoreFocus(reset ? '[data-diag-reset-all]' : `[data-choice="${btn.dataset.choice}"]`)
      }
      return
    }
    if (btn.hasAttribute('data-diag-reset-all')) {
      const id = activeIndustry
      const resetFocusSel = btn.closest('.diag-header')
        ? '.diag-header [data-diag-reset-all]'
        : '.diag-quick-card [data-diag-reset-all]'
      workingInputsByIndustry[id] = {}
      thresholdsByIndustry[id] = { ...DEFAULT_OWNER_THRESHOLDS }
      if (id === 'wallpaper-ae') {
        budgets['wallpaper-ae'] = {target: 0, limit: 10}
        maxAnnualRolls = DEFAULT_MAX_ANNUAL_ROLLS
        wallpaperValidationError = ''
      }
      displayCurrencyByIndustry[id] = 'USD'
      refDateManualByIndustry[id] = false
      const curMode = connectorModeByIndustry[id]
      await loadFromConnector(curMode === 'external-api' ? 'mock' : curMode, id)
      if (activeIndustry === id) {
        render()
        restoreFocus(resetFocusSel)
      }
      return
    }
    if (btn.dataset.diagTab) {
      activeTab = btn.dataset.diagTab
      render()
      restoreFocus(`[data-diag-tab="${activeTab}"]`)
      return
    }
    if (btn.dataset.diagSku) {
      selectedSkuByIndustry[activeIndustry] = btn.dataset.diagSku
      if (activeIndustry === 'wallpaper-ae') wallpaperValidationError = ''
      render()
      restoreFocus(`[data-diag-sku="${btn.dataset.diagSku}"]`)
      return
    }
    if (btn.hasAttribute('data-apply-floor')) {
      applyCompanyRates(btn.closest('.floor-edit'))
      return
    }
    if (btn.hasAttribute('data-fx-help')) {
      const help = container.querySelector('#fxHelp')
      help.hidden = !help.hidden
      btn.setAttribute('aria-expanded', String(!help.hidden))
      return
    }
    if (btn.dataset.diagQuickFx !== undefined || btn.hasAttribute('data-apply-fx')) {
      const custom = btn.hasAttribute('data-apply-fx')
      const field = container.querySelector('[data-custom-fx]')
      if (custom && !field.reportValidity()) return
      const target = workingInputsByIndustry['hardware-us'][selectedSkuByIndustry['hardware-us']]
      if (target) {
        target.fxRateTwdPerUsd = custom ? field.valueAsNumber : Number(btn.dataset.diagQuickFx)
        render()
        restoreFocus(custom ? '[data-custom-fx]' : `[data-diag-quick-fx="${btn.dataset.diagQuickFx}"]`)
      }
      return
    }
    if (btn.dataset.diagReserveMode) {
      const target = workingInputsByIndustry['wallpaper-ae'][selectedSkuByIndustry['wallpaper-ae']]
      if (target && ['buyer_commits', 'supplier_holds'].includes(btn.dataset.diagReserveMode)) {
        target.reserveArrangement = btn.dataset.diagReserveMode
        render()
        restoreFocus(`[data-diag-reserve-mode="${btn.dataset.diagReserveMode}"]`)
      }
      return
    }
    if (btn.dataset.diagShare !== undefined) {
      const val = btn.dataset.diagShare
      const target = workingInputsByIndustry['hardware-us'][selectedSkuByIndustry['hardware-us']]
      if (target) {
        target.sellerDutySharePct = Number(val)
        render()
        restoreFocus(`[data-diag-share="${val}"]`)
      }
      return
    }
    if (btn.dataset.diagCurrency) {
      if (profile().supportedDisplayCurrencies.includes(btn.dataset.diagCurrency)) {
        displayCurrencyByIndustry[activeIndustry] = btn.dataset.diagCurrency
        render()
        restoreFocus(`[data-diag-currency="${btn.dataset.diagCurrency}"]`)
      }
      return
    }
    if (btn.dataset.diagBuyerScope) {
      buyerScope = btn.dataset.diagBuyerScope
      render()
      restoreFocus(`[data-diag-buyer-scope="${btn.dataset.diagBuyerScope}"]`)
      return
    }
    if (btn.dataset.diagConnector) {
      const id = activeIndustry
      const nextMode = btn.dataset.diagConnector
      if (nextMode === 'external-api') {
        invalidatePendingImports(id)
        connectorModeByIndustry[id] = 'external-api'
        sourceMetaByIndustry[id] = { products: 'external-api', buyers: 'external-api', orders: 'external-api' }
        apiProbeMessage = t(
          'ExternalAPIProvider adapter selected. Configure HTTPS endpoints below and run via an internal proxy or allowed CSP origin.',
          '已切換為 ExternalAPIProvider 接口骨架；請於下方填寫企業自有端點（實際跨網域連線須經內部代理伺服器或調整 CSP）。'
        )
        render()
        restoreFocus(`[data-diag-connector="${nextMode}"]`)
      } else {
        if (nextMode === 'mock') invalidatePendingImports(id)
        refDateManualByIndustry[id] = false
        await loadFromConnector(nextMode, id)
        if (activeIndustry === id) {
          render()
          restoreFocus(`[data-diag-connector="${nextMode}"]`)
        }
      }
      return
    }
    if (btn.hasAttribute('data-diag-load-sample-csv')) {
      const id = activeIndustry
      const csvText = id === 'wallpaper-ae' ? SAMPLE_WALLPAPER_ORDERS_CSV : SAMPLE_ORDERS_CSV
      const area = container.querySelector('[data-diag-paste-area]')
      if (area) area.value = csvText
      await handleImportText(csvText, id === 'wallpaper-ae' ? 'sample-wallpaper-orders.csv' : 'sample-orders.csv', id)
      if (activeIndustry === id) restoreFocus('[data-diag-load-sample-csv]')
      return
    }
    if (btn.hasAttribute('data-diag-load-sample-buyers')) {
      const id = activeIndustry
      const csvText = id === 'wallpaper-ae' ? SAMPLE_WALLPAPER_BUYERS_CSV : SAMPLE_BUYERS_CSV
      const area = container.querySelector('[data-diag-paste-area]')
      if (area) area.value = csvText
      await handleImportText(csvText, id === 'wallpaper-ae' ? 'sample-wallpaper-buyers.csv' : 'sample-buyers.csv', id)
      if (activeIndustry === id) restoreFocus('[data-diag-load-sample-buyers]')
      return
    }
    if (btn.hasAttribute('data-diag-apply-paste')) {
      const id = activeIndustry
      const area = container.querySelector('[data-diag-paste-area]')
      await handleImportText(area?.value || '', 'pasted-input', id)
      if (activeIndustry === id) restoreFocus('[data-diag-apply-paste]')
      return
    }
    if (btn.hasAttribute('data-diag-reset-mock')) {
      const id = activeIndustry
      invalidatePendingImports(id)
      localImportByIndustry[id] = emptyImportState()
      refDateManualByIndustry[id] = false
      await loadFromConnector('mock', id)
      if (activeIndustry === id) {
        render()
        restoreFocus('[data-diag-reset-mock]')
      }
      return
    }
    if (btn.hasAttribute('data-diag-save-api')) {
      const next = { ...apiSettings }
      container.querySelectorAll('[data-diag-api]').forEach((inputEl) => {
        next[inputEl.dataset.diagApi] = inputEl.value.trim()
      })
      apiSettings = saveExternalApiSettings(next)
      const keyInput = container.querySelector('[data-diag-api-key]')
      if (keyInput?.value.trim()) setSessionApiKey(keyInput.value.trim())
      apiProbeMessage = t(
        'Adapter settings saved to current tab session (key held in RAM only).',
        '接口端點已儲存於目前分頁暫存（金鑰僅存於記憶體）。'
      )
      render()
      restoreFocus('[data-diag-save-api]')
      return
    }
    if (btn.hasAttribute('data-diag-clear-key')) {
      clearSessionApiKey()
      apiProbeMessage = t('API key cleared from memory.', '已從記憶體清除 API 金鑰。')
      render()
      restoreFocus('[data-diag-clear-key]')
    }
  })

  container.addEventListener('keydown', e => {
    const budgetForm = e.target.closest('[data-budget-form], [data-stock-form]')
    if (budgetForm && e.key === 'Enter' && e.target.matches('input')) {
      e.preventDefault()
      budgetForm.requestSubmit()
      return
    }

    if (e.key === 'Enter' && e.target.matches('.floor-edit input')) {
      e.preventDefault()
      applyCompanyRates(e.target.closest('.floor-edit'))
      return
    }
    if (e.key === 'Enter' && e.target.hasAttribute('data-custom-fx')) {
      e.preventDefault()
      container.querySelector('[data-apply-fx]').click()
    }
    if (e.key === 'Escape' && e.target.closest('.fx-controls')) {
      const help = container.querySelector('[data-fx-help][aria-expanded=true]')
      if (help) { help.click(); help.focus() }
    }
  })

  container.addEventListener('input', (e) => {
    const el = e.target
    if (el.dataset.diagField && el.type === 'range') {
      applyInputChange(el.dataset.diagField, el)
    } else if (el.dataset.diagThreshold) {
      const n = Number(el.value)
      if (Number.isFinite(n) && n >= 0) {
        const keyName = el.dataset.diagThreshold
        const nextThresholds = { ...curThresholds(), [keyName]: n }
        if (keyName === 'minContributionRatePct') nextThresholds.minNetMarginPct = n
        thresholdsByIndustry[activeIndustry] = nextThresholds
        render()
        restoreFocus(`[data-diag-threshold="${keyName}"]`)
      }
    } else if (el.dataset.diagWpThreshold === 'maxAnnualRolls') {
      const n = Number(el.value)
      if (Number.isFinite(n) && n >= 100) {
        maxAnnualRolls = Math.round(n)
        render()
        restoreFocus('[data-diag-wp-threshold="maxAnnualRolls"]')
      }
    }
  })

  container.addEventListener('change', async (e) => {
    const el = e.target
    if (el.dataset.diagField) {
      applyInputChange(el.dataset.diagField, el)
    } else if (el.dataset.diagWpField) {
      applyWallpaperInputChange(el.dataset.diagWpField, el)
    } else if (el.hasAttribute('data-diag-wp-spec')) {
      const spec = WALLPAPER_ROLL_SPECS.find((s) => s.id === el.value)
      const target = workingInputsByIndustry['wallpaper-ae'][selectedSkuByIndustry['wallpaper-ae']]
      if (spec && target) {
        target.specId = spec.id
        target.rollWidthCm = spec.widthCm
        target.rollLengthM = spec.lengthM
        wallpaperValidationError = ''
        render()
        restoreFocus('[data-diag-wp-spec]')
      }
    } else if (el.hasAttribute('data-diag-ref-date')) {
      if (isValidIsoCalendarDate(el.value)) {
        refDateByIndustry[activeIndustry] = el.value
        refDateManualByIndustry[activeIndustry] = true
        render()
        restoreFocus('[data-diag-ref-date]')
      }
    } else if (el.hasAttribute('data-diag-file-input')) {
      const file = el.files?.[0]
      if (!file) return
      const token = beginImportToken(activeIndustry)
      const text = await file.text()
      await handleImportText(text, file.name, token.industryId, token)
    }
  })

  return {
    async open(opts = null) {
      shortCase = isQuick(opts?.industry) ? opts.industry : null
      if (shortCase) {
        container.hidden = false
        render()
        return
      }
      const requestedTab = ['tariff', 'buyers', 'reorder', 'connectors'].includes(opts?.tab)
      if (opts?.industry && !opts.tab) activeTab = 'tariff'
      const requestedIndustry =
        opts && typeof opts === 'object' && opts.industry
          ? normalizeIndustryId(opts.industry)
          : activeIndustry
      activeIndustry = requestedIndustry
      if (!initializedByIndustry[activeIndustry]) {
        await loadFromConnector(connectorModeByIndustry[activeIndustry], activeIndustry)
      }
      if (opts && typeof opts === 'object') {
        const working = workingInputsByIndustry[activeIndustry]
        if (opts.skuId && working[opts.skuId]) {
          selectedSkuByIndustry[activeIndustry] = opts.skuId
        }
        const target = working[selectedSkuByIndustry[activeIndustry]]
        if (target && activeIndustry === 'hardware-us') {
          const patch = { ...target, usWarehouseSplit: { ...target.usWarehouseSplit } }
          if (Number.isFinite(Number(opts.sellerDutySharePct))) {
            patch.sellerDutySharePct = Math.min(100, Math.max(0, Number(opts.sellerDutySharePct)))
          }
          if (Number.isFinite(Number(opts.fxRateTwdPerUsd)) && Number(opts.fxRateTwdPerUsd) > 0) {
            patch.fxRateTwdPerUsd = Number(opts.fxRateTwdPerUsd)
          }
          working[selectedSkuByIndustry[activeIndustry]] = patch
        }
        if (requestedTab) activeTab = opts.tab
      }
      container.hidden = false
      render(requestedTab)
    },
    close() {
      container.hidden = true
    },
    getIndustry() {
      return shortCase || activeIndustry
    },
    refreshLanguage() {
      if (!container.hidden && (shortCase || initializedByIndustry[activeIndustry])) render()
    },
  }
}
