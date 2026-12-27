// Module 4 + Diagnostic UI Layer
// Parameter-driven, bilingual (zh/en) TradeRadar Diagnostic Desk bound to the decoupled engines
// and DataConnectorBundle (MockProvider / LocalFileProvider / ExternalAPIProvider).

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

/**
 * Mounts the self-contained TradeRadar Diagnostic Engine inside `container`.
 * @param {HTMLElement} container
 * @param {{ getZh: () => boolean, onExit: () => void }} host
 */
export function createDiagnosticDesk(container, host) {
  let activeTab = 'tariff' // 'tariff' | 'buyers' | 'reorder' | 'connectors'
  let connectorMode = 'mock' // 'mock' | 'local-file' | 'external-api'
  let sourceMeta = { products: 'mock', buyers: 'mock', orders: 'mock', fileName: '' }
  let localImportState = {
    buyers: null,
    orders: null,
    fileName: '',
    statusMsg: null,
    errors: [],
    conflicts: [],
    missingPoRows: [],
    dateAnomalies: [],
  }
  let apiSettings = loadExternalApiSettings()
  let apiProbeMessage = null

  let products = []
  let buyers = []
  let orders = []
  let selectedSkuId = 'socket-wrench-set'
  let buyerScope = 'sku' // 'sku' | 'all'
  let displayCurrency = 'USD'
  let referenceDate = DEMO_REFERENCE_DATE
  let refDateManual = false

  /** @type {import('../services/dataConnectors/interfaces.js').OwnerThresholds} */
  let thresholds = { ...DEFAULT_OWNER_THRESHOLDS }
  /** @type {Record<string, import('../services/dataConnectors/interfaces.js').TariffMarginInput>} */
  let workingInputs = {}
  let initialized = false

  const zh = () => Boolean(host.getZh())
  const t = (en, cn) => (zh() ? cn : en)
  const money = (usd, fxRate) => {
    if (displayCurrency === 'TWD') return `NT$${fmtInt(usd * fxRate)}`
    return `US$${fmtNum(usd, 2)}`
  }
  const signedSaving = (usd, fxRate) => (usd > 0 ? `+${money(usd, fxRate)}` : money(0, fxRate))
  const sourceBadgeText = (state) => {
    const pair = SOURCE_LABELS[state] || SOURCE_LABELS.missing
    return t(pair[0], pair[1])
  }

  async function loadFromConnector(mode = connectorMode) {
    connectorMode = mode
    const bundle = resolveConnector(mode, {
      localData: localImportState,
      apiSettings,
    })
    sourceMeta = bundle.sourceMeta || { products: mode, buyers: mode, orders: mode }
    if (!refDateManual) {
      referenceDate = mode === 'mock' ? bundle.defaultReferenceDate || DEMO_REFERENCE_DATE : todayIsoDate()
    }
    const [prodList, buyerList, orderList] = await Promise.all([
      bundle.market.listProducts(),
      bundle.market.listBuyers(),
      bundle.orders.listOrders(),
    ])
    products = prodList
    buyers = buyerList
    orders = orderList

    for (const p of products) {
      if (!workingInputs[p.skuId]) {
        workingInputs[p.skuId] = { ...p, usWarehouseSplit: { ...p.usWarehouseSplit } }
      }
    }
    if (!workingInputs[selectedSkuId] && products[0]) {
      selectedSkuId = products[0].skuId
    }
    initialized = true
  }

  function currentInput() {
    const base = workingInputs[selectedSkuId] || products[0]
    return { ...base, currency: displayCurrency }
  }

  function computeSnapshot() {
    const input = currentInput()
    const tariffResult = evaluateTariffMargin(input, thresholds)
    const buyersAvailable = sourceMeta.buyers !== 'missing'
    const ordersAvailable = sourceMeta.orders !== 'missing'

    const scopedBuyers = !buyersAvailable
      ? []
      : buyerScope === 'sku'
        ? buyers.filter((b) => !b.skuTags?.length || b.skuTags.includes(input.skuId))
        : buyers

    const scoredBuyers = buyersAvailable
      ? scoreBuyers(scopedBuyers, {
          thresholds,
          tariffContext: {
            extraDutyPct: input.extraDutyPct,
            activeContributionRatePct: tariffResult.active.adjustedContributionRatePct,
            sellerDutySharePct: input.sellerDutySharePct,
            splitEnabled: input.usWarehouseSplit.enabled && input.incoterm === 'DDP',
          },
        })
      : []

    const safeRefDate = isValidIsoCalendarDate(referenceDate)
      ? referenceDate
      : connectorMode === 'mock'
        ? DEMO_REFERENCE_DATE
        : todayIsoDate()
    const reorderMeta = ordersAvailable
      ? analyzeReordersWithMeta(orders, thresholds, safeRefDate)
      : { items: [], scheduled: [], conflicts: [], missingPoRows: [], dateAnomalies: [], exactDuplicates: [], invalidCount: 0, referenceDate: safeRefDate }

    const mergedConflicts = [
      ...(connectorMode === 'local-file' ? localImportState.conflicts || [] : []),
      ...reorderMeta.conflicts,
    ]
    const uniqueConflicts = [...new Map(mergedConflicts.map((c) => [c.lineKey, c])).values()]

    const mergedMissingPo = [
      ...(connectorMode === 'local-file' ? localImportState.missingPoRows || [] : []),
      ...(reorderMeta.missingPoRows || []),
    ]
    const uniqueMissingPo = [
      ...new Map(
        mergedMissingPo.map((m) => [`${m.buyerId}::${m.skuId}::${m.shipDate}::${m.quantity}::${m.unitPriceUsd}`, m])
      ).values(),
    ]

    const mergedDateAnomalies = [
      ...(connectorMode === 'local-file' ? localImportState.dateAnomalies || [] : []),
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
        ? detectCrossSellOpportunities(orders, buyers, products, thresholds, safeRefDate)
        : []

    return {
      input,
      tariffResult,
      buyersAvailable,
      ordersAvailable,
      scoredBuyers,
      reorders: reorderMeta.items,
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
            <span>${esc(zh() ? item.label.zh : item.label.en)}${isPrimary ? ` <b>${t('Primary erosion driver', '最大貢獻侵蝕因子')}</b>` : ''}</span>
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
              <label for="diagFxRange">${t('Simulated FX Rate (TWD / USD)', '模擬匯率（TWD / USD）')}</label>
              <strong class="diag-num">${fmtNum(input.fxRateTwdPerUsd, 2)} <small>(${t('Baseline', '基準')} ${fmtNum(input.baselineFxRate, 1)})</small></strong>
            </div>
            <input id="diagFxRange" type="range" min="27.0" max="36.0" step="0.1" data-diag-field="fxRateTwdPerUsd" value="${esc(input.fxRateTwdPerUsd)}">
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
            <h3>${t('Tariff & Order Contribution Verdict', '關稅與訂單貢獻風控診斷')}</h3>
            ${statusBadge(res.status)}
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
                  <td>${t('Estimated Order Contribution', '預估訂單貢獻')}</td>
                  <td class="diag-num">${money(std.orderContributionUsd, fxRate)}</td>
                  <td class="diag-num">${money(spl.orderContributionUsd, fxRate)}</td>
                </tr>
                <tr class="diag-row-em">
                  <td>${t('Adjusted Contribution Rate (%)', '調整後貢獻率（%）')}</td>
                  <td class="diag-num">${fmtNum(std.adjustedContributionRatePct, 2)}%</td>
                  <td class="diag-num">${fmtNum(spl.adjustedContributionRatePct, 2)}%${spl.contributionLiftPct > 0 ? ` <em class="diag-save">+${fmtNum(spl.contributionLiftPct, 2)}%</em>` : ''}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p class="diag-micro">
            ${t(
              'Accounting scope: Estimated Order Contribution deducts manufacturing, pre-export expenses, freight/insurance, US fulfillment, and seller duty share only; fixed company SG&A overhead and income taxes are excluded.',
              '財務口徑說明：「預估訂單貢獻」與「調整後貢獻率」僅扣除製造、出口前費用、國際運保、美段服務及賣方分攤關稅，尚未計入公司固定管銷費用與所得稅。'
            )}
          </p>

          <div class="diag-erosion-box">
            <h4>${t('Contribution Erosion Attribution (Active Mode)', '訂單貢獻侵蝕因子歸因（目前模式）')}</h4>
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

  function renderBuyersTab(input, tariffRes, buyersAvailable, scoredBuyers, topBuyer) {
    if (!buyersAvailable) {
      return `
        <section class="diag-card diag-disabled-state" data-diag-disabled="buyers">
          <div class="diag-card-head">
            <h3>${t('Buyer Scoring Paused — No Buyer Dataset Imported', '買家轉單評分已停用 — 尚未匯入買家資料')}</h3>
            <span class="diag-tag">${esc(sourceBadgeText(sourceMeta.buyers))}</span>
          </div>
          <p class="diag-micro">
            ${t(
              'Strict data isolation is active: LocalFileProvider never mixes built-in demo buyers into your imported session. Import a buyer CSV/JSON file in Tab 4 or restore the built-in demo to run Buyer Scoring.',
              '已啟用嚴格資料隔離：本機匯入模式不會自動混入內建範例買家。請至「4. 資料來源與 API 接口」匯入買家 CSV／JSON，或還原內建範例以檢視買家評分。'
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

    const scopeBtns = `
      <div class="diag-scope-bar">
        <div class="diag-chip-row" role="group" aria-label="${t('Buyer filter scope', '買家顯示範圍')}">
          <button type="button" class="diag-chip" data-diag-buyer-scope="sku" aria-pressed="${buyerScope === 'sku'}">${t('Matched to active SKU', '對應目前品項買家')}</button>
          <button type="button" class="diag-chip" data-diag-buyer-scope="all" aria-pressed="${buyerScope === 'all'}">${t('All buyers in pool', '顯示全部買家')}</button>
        </div>
        <span class="diag-micro">
          ${t(
            `Source: ${sourceBadgeText(sourceMeta.buyers)} · Extra tariff ${input.extraDutyPct}% · Share ${Math.round(input.sellerDutySharePct)}/${100 - Math.round(input.sellerDutySharePct)} · Contribution ${fmtNum(tariffRes.active.adjustedContributionRatePct, 2)}% (Redline ${thresholds.minContributionRatePct}%)`,
            `資料來源：${sourceBadgeText(sourceMeta.buyers)} · 加徵關稅 ${input.extraDutyPct}% · 分攤 ${Math.round(input.sellerDutySharePct)}/${100 - Math.round(input.sellerDutySharePct)} · 調整後貢獻率 ${fmtNum(tariffRes.active.adjustedContributionRatePct, 2)}%（紅線 ${thresholds.minContributionRatePct}%）`
          )}
        </span>
      </div>`

    const noEligibleBanner =
      scoredBuyers.length > 0 && !topBuyer
        ? `<div class="diag-alert diag-alert--red" role="alert" data-diag-no-eligible>
            <strong>${t('No Eligible Priority Buyers Available', '無符合條件的優先推薦買家')}</strong>
            <p>${t(
              `None of the ${scoredBuyers.length} buyers qualify for priority recommendation (${overCapCount} exceed <= ${thresholds.maxAnnualContainers} containers/yr cap or big-box guardrail; ${incompleteCount} missing required scoring evidence).`,
              `目前篩選範圍共 ${scoredBuyers.length} 家買家，均不符合優先推薦門檻（${overCapCount} 家超過 SME 年量體上限 ≤ ${thresholds.maxAnnualContainers} 櫃或屬大型連鎖通路；${incompleteCount} 家缺少關鍵證據欄位尚未正式評分）。`
            )}</p>
          </div>`
        : ''

    const cards = scoredBuyers
      .map((b) => {
        const role = b.channelRole
          ? ROLE_LABELS[b.channelRole] || [b.channelRole, b.channelRole]
          : ['Channel role pending', '通路角色待補']
        const trend = b.chinaImportTrend
          ? TREND_LABELS[b.chinaImportTrend] || [b.chinaImportTrend, b.chinaImportTrend]
          : ['Trend pending', '趨勢待補']
        const tol = b.priceTolerance
          ? TOLERANCE_LABELS[b.priceTolerance] || [b.priceTolerance, b.priceTolerance]
          : ['Tolerance pending', '價格容忍度待補']

        const badgeText = b.incomplete
          ? t('Incomplete — Score Paused', '待補證據・暫不正式評分')
          : b.whaleWarning
            ? b.overCapacityCap
              ? t('Over SME Cap (Excluded)', '超量體上限・不優先推薦')
              : t('Big-Box Risk (Excluded)', '大型連鎖壓價・不優先推薦')
            : b.status === 'green'
              ? t('Priority Target', '優先開發')
              : b.status === 'yellow'
                ? t('Secondary', '次要觀察')
                : t('Low Fit', '暫緩')

        const missingHtml = b.incomplete
          ? `<div class="diag-missing-box" data-diag-missing-fields="${esc(b.buyerId)}">
              <strong>${t('Missing required fields:', '待補關鍵欄位：')}</strong>
              ${b.missingFields
                .map((f) => `<span class="diag-missing-chip">${esc(zh() ? BUYER_FIELD_LABELS[f]?.zh || f : BUYER_FIELD_LABELS[f]?.en || f)}</span>`)
                .join('')}
            </div>`
          : ''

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

            <div class="diag-metrics-strip">
              <div>
                <small>${t('Tariff-Pain Signal (40%)', '關稅痛點訊號（40%）')}</small>
                <strong>${b.breakdown.tariffPain !== null ? `${b.breakdown.tariffPain}/100` : t('Pending', '待補')}</strong>
                <span>${b.chinaImportSharePct !== null ? t(`China ${b.chinaImportSharePct}%`, `自中進口 ${b.chinaImportSharePct}%`) : t('China share pending', '自中占比待補')} · ${esc(t(trend[0], trend[1]))}</span>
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
              'Strict data isolation is active: LocalFileProvider never mixes built-in demo orders into your imported session. Import an order CSV/JSON file in Tab 4 or restore the built-in demo.',
              '已啟用嚴格資料隔離：本機匯入模式不會自動混入內建範例訂單。請至「4. 資料來源與 API 接口」匯入歷史出貨 CSV／JSON，或還原內建範例。'
            )}
          </p>
          <div class="diag-btn-row">
            <button type="button" class="primary" data-diag-tab="connectors">${t('Go to Data Connectors', '前往匯入歷史訂單')}</button>
          </div>
        </section>
      `
    }

    const refModeHint = refDateManual
      ? t('Manual date', '手動調整')
      : connectorMode === 'mock'
        ? t('Fixed demo date', '示範固定基準日')
        : t('Default today', '匯入預設今日')

    const rows = reorders
      .map((r) => {
        const badgeLabel =
          r.priority === 'high'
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
        const cycleLabel =
          r.avgCycleDays !== null
            ? r.cycleEstimated
              ? t(`${r.avgCycleDays}d (est. from 1st ship)`, `${r.avgCycleDays} 天（首出貨日推估）`)
              : t(`${r.avgCycleDays}d (by orderDate)`, `${r.avgCycleDays} 天（依 PO 訂購日）`)
            : '—'
        return `
          <tr class="diag-reorder-row diag-reorder-row--${esc(r.status)}" data-diag-reorder-pair="${esc(r.buyerId)}::${esc(r.skuId)}">
            <td><strong>${esc(r.buyerAlias)}</strong><small>${esc(r.productName)}</small>${scheduledNote}</td>
            <td class="diag-num">${esc(r.lastShipDate)}<small>${t(`${r.daysSinceLastShip}d ago · Qty ${fmtInt(r.totalQuantity)}`, `距今 ${r.daysSinceLastShip} 天・累計 ${fmtInt(r.totalQuantity)}`)}</small></td>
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
          <h3>${t(`PO-Based Historical Reorder Radar (<= ${safeRefDate} · Alert >= ${thresholds.overdueAlertDays}d)`, `跨 PO 歷史返單週期與逾期預警（基準日 ${safeRefDate} 前・逾期 ≥ ${thresholds.overdueAlertDays} 天高優先）`)}</h3>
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
    const modeCards = [
      ['mock', t('MockProvider (Built-in Demo)', 'MockProvider（內建台灣五金銷美範例）'), t('3 hardware SKUs, 6 synthetic US buyers, 17 shipment rows.', '內建套筒組／不鏽鋼螺絲／水龍頭 3 品項、6 家範例買家與 17 筆歷史出貨。')],
      ['local-file', t('LocalFileProvider (Strict CSV / JSON)', 'LocalFileProvider（嚴格本機匯入 CSV / JSON）'), t('Strict isolation: never mixes demo data, preserves multi-SKU/split PO lines, quarantines conflicts.', '嚴格隔離：不混入範例資料、支援同 PO 多品項與分批出貨，內容衝突隔離待人工核對。')],
      ['external-api', t('ExternalAPIProvider (Adapter)', 'ExternalAPIProvider（外部 API 接口骨架）'), t('Standardized endpoints for Customs B/L, HTS Tariff, FX, and ERP.', '預留海關提單 B/L、關稅、匯率與 ERP／CRM 接入介面。')],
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
          <h3>${t('Active Dataset Provenance', '目前各模組資料來源標示')}</h3>
        </div>
        <div class="diag-provenance-grid">
          <div><small>${t('SKU & Tariff Parameters', '產品與稅則參數')}</small><strong>${esc(sourceBadgeText(sourceMeta.products))}</strong></div>
          <div><small>${t('Buyer Scoring Pool', '買家評分名單')}</small><strong data-diag-source="buyers">${esc(sourceBadgeText(sourceMeta.buyers))}</strong></div>
          <div><small>${t('Historical Orders', '歷史出貨紀錄')}</small><strong data-diag-source="orders">${esc(sourceBadgeText(sourceMeta.orders))}</strong></div>
        </div>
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
            <label><span>TariffRateProvider Endpoint (HTS / 301 / 232)</span><input type="url" data-diag-api="tariffEndpoint" value="${esc(apiSettings.tariffEndpoint)}" placeholder="https://api.example.com/v1/tariff"></label>
            <label><span>FXRateProvider Endpoint (USD/TWD Spot)</span><input type="url" data-diag-api="fxEndpoint" value="${esc(apiSettings.fxEndpoint)}" placeholder="https://api.example.com/v1/fx/usd-twd"></label>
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

  function render() {
    if (!initialized) return
    const {
      input,
      tariffResult,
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
    const fxRate = input.fxRateTwdPerUsd
    const topBuyer = buyersAvailable ? pickTopEligibleBuyer(scoredBuyers) : null
    const whaleCount = scoredBuyers.filter((b) => b.whaleWarning && !b.incomplete).length
    const incompleteBuyerCount = scoredBuyers.filter((b) => b.incomplete).length
    const overdueCount = reorders.filter((r) => r.priority === 'high').length
    const driverPair = DRIVER_LABELS[tariffResult.primaryErosionDriver] || DRIVER_LABELS.none
    const activeLabel =
      connectorMode === 'local-file'
        ? t('Local Import (Strict Isolation)', '本機匯入（嚴格隔離）')
        : connectorMode === 'external-api'
          ? t('External API Adapter', '外部 API 骨架')
          : t('Built-in Demo (TW Hardware → US)', '內建範例（台灣五金銷美）')

    const tabItems = [
      ['tariff', t('1. Tariff & Contribution Risk', '1. 關稅與訂單貢獻風控')],
      ['buyers', t('2. Buyer Scoring', '2. 買家轉單評分')],
      ['reorder', t('3. Reorder & Cross-Sell', '3. 返單與跨客戶雷達')],
      ['connectors', t('4. Data & API Connectors', '4. 資料來源與 API 接口')],
    ]
      .map(
        ([id, label]) =>
          `<button type="button" class="diag-tab" data-diag-tab="${id}" role="tab" aria-selected="${activeTab === id}">${esc(label)}</button>`
      )
      .join('')

    let bodyHtml = ''
    if (activeTab === 'tariff') bodyHtml = renderTariffTab(input, tariffResult)
    else if (activeTab === 'buyers') bodyHtml = renderBuyersTab(input, tariffResult, buyersAvailable, scoredBuyers, topBuyer)
    else if (activeTab === 'reorder') bodyHtml = renderReorderTab(ordersAvailable, buyersAvailable, reorders, scheduled, orderConflicts, missingPoRows, dateAnomalies, crossSell, safeRefDate)
    else bodyHtml = renderConnectorsTab(orderConflicts, missingPoRows, dateAnomalies)

    const topBuyerKpiClass = !buyersAvailable ? 'yellow' : topBuyer ? topBuyer.status : 'red'
    const topBuyerKpiVal = !buyersAvailable
      ? t('Paused', '待匯入')
      : topBuyer
        ? `${topBuyer.totalScore}/100`
        : t('No eligible buyer', '無符合條件')
    const topBuyerKpiFoot = !buyersAvailable
      ? t('Import buyer CSV/JSON to score', '請匯入買家資料（不混用範例）')
      : topBuyer
        ? `${topBuyer.companyAlias}${whaleCount ? ` · ${t(`${whaleCount} over-cap flagged`, `${whaleCount} 家超限／大鯨魚預警`)}` : ''}${incompleteBuyerCount ? ` · ${t(`${incompleteBuyerCount} incomplete`, `${incompleteBuyerCount} 家待補`)}` : ''}`
        : incompleteBuyerCount && !whaleCount
          ? t(`${incompleteBuyerCount} buyer(s) missing required fields`, `${incompleteBuyerCount} 家買家缺關鍵欄位，暫不正式評分`)
          : t(`All ${scoredBuyers.length} ineligible (${whaleCount} over cap, ${incompleteBuyerCount} incomplete)`, `目前 ${scoredBuyers.length} 家均不符門檻（${whaleCount} 家超限・${incompleteBuyerCount} 家待補）`)

    const overdueKpiClass = !ordersAvailable ? 'yellow' : overdueCount > 0 ? 'red' : 'green'
    const overdueKpiVal = !ordersAvailable ? t('Paused', '待匯入') : String(overdueCount)
    const overdueKpiFoot = !ordersAvailable
      ? t('Import orders CSV/JSON to analyze', '請匯入訂單資料（不混用範例）')
      : t(
          `>= ${thresholds.overdueAlertDays}d overdue · ${buyersAvailable ? `${crossSell.length} cross-sell` : 'cross-sell paused'}${scheduled.length ? ` · ${scheduled.length} scheduled` : ''}`,
          `逾期 ≥ ${thresholds.overdueAlertDays} 天 · ${buyersAvailable ? `${crossSell.length} 組交叉銷售` : '交叉銷售待匯入買家'}${scheduled.length ? ` · ${scheduled.length} 筆未來排程` : ''}`
        )

    container.innerHTML = `
      <div class="diag-header">
        <div>
          <span class="diag-kicker">${t('PARAMETER-DRIVEN DIAGNOSTIC ENGINE', '參數驅動實戰診斷底座')} · ${esc(activeLabel)}</span>
          <h2>${t('TradeRadar Diagnostic Desk', 'TradeRadar 實戰診斷引擎')}</h2>
          <p class="diag-sub">${t(
            'Synthetic demonstration data · Decision-maker thresholds and duty rates are editable defaults, not binding tax or pricing advice.',
            '示範資料（未驗證商業成效）· 預設貢獻率紅線與關稅率均為負責人可自訂範例門檻，實際報關與定價須由海關與會計核對。'
          )}</p>
        </div>
        <div class="diag-header-actions">
          <button type="button" data-diag-reset-all>${t('Reset Parameters', '重設範例參數')}</button>
          <button type="button" class="primary" data-diag-exit>${t('← Back to Lead Desk', '← 返回名單雷達')}</button>
        </div>
      </div>

      <section class="diag-kpi-grid" aria-label="${t('Key diagnostic indicators', '關鍵風控指標')}">
        <article class="diag-kpi diag-kpi--${esc(tariffResult.status)}">
          <small>${t('Adjusted Contribution Rate', '調整後貢獻率')}</small>
          <strong class="diag-kpi-val" data-diag-kpi="margin">${fmtNum(tariffResult.active.adjustedContributionRatePct, 2)}%</strong>
          <div class="diag-kpi-foot">
            ${statusBadge(tariffResult.status)}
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
        <label>
          <span>${t('Contribution Redline (%)', '調整後貢獻率紅線（%）')}</span>
          <input type="number" min="0" max="80" step="1" data-diag-threshold="minContributionRatePct" value="${esc(thresholds.minContributionRatePct)}">
        </label>
        <label>
          <span>${t('Overdue Alert (days)', '逾期預警（天）')}</span>
          <input type="number" min="1" max="365" step="1" data-diag-threshold="overdueAlertDays" value="${esc(thresholds.overdueAlertDays)}">
        </label>
        <label>
          <span>${t('Max Containers/yr', '年量體上限（櫃）')}</span>
          <input type="number" min="1" max="500" step="1" data-diag-threshold="maxAnnualContainers" value="${esc(thresholds.maxAnnualContainers)}">
        </label>
        <div class="diag-currency-pick" role="group" aria-label="${t('Display currency', '顯示幣別')}">
          <button type="button" class="diag-chip" data-diag-currency="USD" aria-pressed="${displayCurrency === 'USD'}">USD</button>
          <button type="button" class="diag-chip" data-diag-currency="TWD" aria-pressed="${displayCurrency === 'TWD'}">TWD</button>
        </div>
      </section>

      <nav class="diag-tabs" role="tablist">${tabItems}</nav>
      <div class="diag-panel" role="tabpanel">${bodyHtml}</div>
    `
  }

  function applyInputChange(field, el) {
    const target = workingInputs[selectedSkuId]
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

  async function handleImportText(rawText, fileName = '') {
    const parsed = parseLocalImport(rawText, 'auto')
    if (
      parsed.records.length === 0 &&
      parsed.conflicts.length === 0 &&
      parsed.missingPoRows.length === 0 &&
      parsed.dateAnomalies.length === 0
    ) {
      localImportState = {
        ...localImportState,
        statusMsg: null,
        errors: parsed.errors.length ? parsed.errors : [t('No valid records found.', '找不到有效資料列。')],
        conflicts: [],
        missingPoRows: [],
        dateAnomalies: [],
      }
      render()
      return
    }
    if (parsed.kind === 'orders') {
      localImportState.orders = parsed.records
      localImportState.conflicts = parsed.conflicts
      localImportState.missingPoRows = parsed.missingPoRows
      localImportState.dateAnomalies = parsed.dateAnomalies
    } else {
      localImportState.buyers = parsed.records
    }
    localImportState.fileName = fileName || 'pasted-data'
    localImportState.errors = parsed.errors

    const partsZh = [`已載入 ${parsed.records.length} 筆${parsed.kind === 'orders' ? '有效出貨明細' : '買家資料'}`]
    const partsEn = [`Loaded ${parsed.records.length} valid ${parsed.kind === 'orders' ? 'order line(s)' : 'buyer record(s)'}`]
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
    refDateManual = false
    await loadFromConnector('local-file')
    render()
  }

  container.addEventListener('click', async (e) => {
    const btn = e.target.closest('button')
    if (!btn) return

    if (btn.hasAttribute('data-diag-exit')) {
      host.onExit()
      return
    }
    if (btn.hasAttribute('data-diag-reset-all')) {
      workingInputs = {}
      thresholds = { ...DEFAULT_OWNER_THRESHOLDS }
      displayCurrency = 'USD'
      refDateManual = false
      await loadFromConnector(connectorMode === 'external-api' ? 'mock' : connectorMode)
      render()
      return
    }
    if (btn.dataset.diagTab) {
      activeTab = btn.dataset.diagTab
      render()
      return
    }
    if (btn.dataset.diagSku) {
      selectedSkuId = btn.dataset.diagSku
      render()
      return
    }
    if (btn.dataset.diagShare !== undefined) {
      if (workingInputs[selectedSkuId]) {
        workingInputs[selectedSkuId].sellerDutySharePct = Number(btn.dataset.diagShare)
        render()
      }
      return
    }
    if (btn.dataset.diagCurrency) {
      displayCurrency = btn.dataset.diagCurrency
      render()
      return
    }
    if (btn.dataset.diagBuyerScope) {
      buyerScope = btn.dataset.diagBuyerScope
      render()
      return
    }
    if (btn.dataset.diagConnector) {
      const nextMode = btn.dataset.diagConnector
      if (nextMode === 'external-api') {
        connectorMode = 'external-api'
        sourceMeta = { products: 'external-api', buyers: 'external-api', orders: 'external-api' }
        apiProbeMessage = t(
          'ExternalAPIProvider adapter selected. Configure HTTPS endpoints below and run via an internal proxy or allowed CSP origin.',
          '已切換為 ExternalAPIProvider 接口骨架；請於下方填寫企業自有端點（實際跨網域連線須經內部代理伺服器或調整 CSP）。'
        )
        render()
      } else {
        refDateManual = false
        await loadFromConnector(nextMode)
        render()
      }
      return
    }
    if (btn.hasAttribute('data-diag-load-sample-csv')) {
      const area = container.querySelector('[data-diag-paste-area]')
      if (area) area.value = SAMPLE_ORDERS_CSV
      await handleImportText(SAMPLE_ORDERS_CSV, 'sample-orders.csv')
      return
    }
    if (btn.hasAttribute('data-diag-load-sample-buyers')) {
      const area = container.querySelector('[data-diag-paste-area]')
      if (area) area.value = SAMPLE_BUYERS_CSV
      await handleImportText(SAMPLE_BUYERS_CSV, 'sample-buyers.csv')
      return
    }
    if (btn.hasAttribute('data-diag-apply-paste')) {
      const area = container.querySelector('[data-diag-paste-area]')
      await handleImportText(area?.value || '', 'pasted-input')
      return
    }
    if (btn.hasAttribute('data-diag-reset-mock')) {
      localImportState = { buyers: null, orders: null, fileName: '', statusMsg: null, errors: [], conflicts: [], missingPoRows: [], dateAnomalies: [] }
      refDateManual = false
      await loadFromConnector('mock')
      render()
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
      return
    }
    if (btn.hasAttribute('data-diag-clear-key')) {
      clearSessionApiKey()
      apiProbeMessage = t('API key cleared from memory.', '已從記憶體清除 API 金鑰。')
      render()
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
        thresholds = { ...thresholds, [keyName]: n }
        if (keyName === 'minContributionRatePct') thresholds.minNetMarginPct = n
        render()
        const restored = container.querySelector(`[data-diag-threshold="${keyName}"]`)
        restored?.focus({ preventScroll: true })
      }
    }
  })

  container.addEventListener('change', async (e) => {
    const el = e.target
    if (el.dataset.diagField) {
      applyInputChange(el.dataset.diagField, el)
    } else if (el.hasAttribute('data-diag-ref-date')) {
      if (isValidIsoCalendarDate(el.value)) {
        referenceDate = el.value
        refDateManual = true
        render()
        container.querySelector('[data-diag-ref-date]')?.focus({ preventScroll: true })
      }
    } else if (el.hasAttribute('data-diag-file-input')) {
      const file = el.files?.[0]
      if (!file) return
      const text = await file.text()
      await handleImportText(text, file.name)
    }
  })

  return {
    async open(opts = null) {
      if (!initialized) await loadFromConnector('mock')
      if (opts && typeof opts === 'object') {
        if (opts.skuId && workingInputs[opts.skuId]) {
          selectedSkuId = opts.skuId
        }
        const target = workingInputs[selectedSkuId]
        if (target) {
          const patch = { ...target, usWarehouseSplit: { ...target.usWarehouseSplit } }
          if (Number.isFinite(Number(opts.sellerDutySharePct))) {
            patch.sellerDutySharePct = Math.min(100, Math.max(0, Number(opts.sellerDutySharePct)))
          }
          if (Number.isFinite(Number(opts.fxRateTwdPerUsd)) && Number(opts.fxRateTwdPerUsd) > 0) {
            patch.fxRateTwdPerUsd = Number(opts.fxRateTwdPerUsd)
          }
          workingInputs[selectedSkuId] = patch
        }
        if (opts.tab && ['tariff', 'buyers', 'reorder', 'connectors'].includes(opts.tab)) {
          activeTab = opts.tab
        }
      }
      container.hidden = false
      render()
    },
    close() {
      container.hidden = true
    },
    refreshLanguage() {
      if (!container.hidden && initialized) render()
    },
  }
}
