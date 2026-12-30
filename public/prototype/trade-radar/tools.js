import { clearNext, firstOf, nextHtml, nextClick } from './next-answer.js?v=auto'
import {
  TOOLS_DEFAULTS,
  evaluateToolsOffer,
  compareTools,
  validToolsOffer,
} from './tools-routes.js?v=auto'
import { toolsBuyer } from './tools-buyer.js?v=auto'

const offer = { ...TOOLS_DEFAULTS }

export function resetTools() {
  Object.assign(offer, TOOLS_DEFAULTS)
  clearNext('tools')
  toolsBuyer.clear()
}

export const clearToolsBuyer = toolsBuyer.clear
export const toolsScope = () => `${offer.sellerDutySharePct}|${offer.fxRateTwdPerUsd}`
export const toolsOffer = () => ({ ...offer })

export function toolsAssumption(t) {
  const evald = evaluateToolsOffer(offer)
  if (!evald) return ''
  const rate = evald.active.adjustedContributionRatePct.toFixed(2)
  const fx = Number(offer.fxRateTwdPerUsd).toFixed(1)
  return t(
    `500-set DDP demo · Seller duty share ${offer.sellerDutySharePct}% · FX NT$${fx} · Contribution ${rate}% (sample)`,
    `500 組 DDP 示範 · 賣方分攤關稅 ${offer.sellerDutySharePct}% · 匯率 ${fx} · 調整後邊際貢獻率 ${rate}%（試算）`
  )
}

export function toolsRisk(t) {
  const evald = evaluateToolsOffer(offer)
  if (!evald) return ''
  const rate = evald.active.adjustedContributionRatePct
  const floor = evald.thresholds.minContributionRatePct
  const contribUsd = evald.active.orderContributionUsd.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  const fx = Number(offer.fxRateTwdPerUsd).toFixed(1)
  if (rate < floor) {
    return t(
      `Adjusted contribution ${rate.toFixed(2)}% (US$${contribUsd} on 500 demo sets at FX ${fx}) falls below the ${floor}% floor. Hold DDP quote and negotiate FOB or lower duty share.`,
      `調整後邊際貢獻率 ${rate.toFixed(2)}%（500 組試算預估邊際貢獻 US$${contribUsd}，匯率 ${fx}）已低於 ${floor}% 紅線。暫緩報 DDP，先改談 FOB 或調降關稅分攤。`
    )
  }
  return t(
    `Adjusted contribution ${rate.toFixed(2)}% (US$${contribUsd} on 500 demo sets at FX ${fx}) stays above the ${floor}% floor. Verify actual HTS duty for Made in Taiwan (MIT) origin and Importer of Record.`,
    `調整後邊際貢獻率 ${rate.toFixed(2)}%（500 組試算預估邊際貢獻 US$${contribUsd}，匯率 ${fx}）守住 ${floor}% 紅線。仍須核對台灣製造（Made in Taiwan，MIT）實際稅率與美國進口商身分。`
  )
}

export function toolsDesk(el, zh, onCompare, excluded = [], onOpenEngine = null) {
  const t = (en, cn) => (zh ? cn : en)
  const label = (pair) => t(...pair)

  el.innerHTML = `<div class="supply">
    <small>${t(
      'United States · Made in Taiwan (MIT) synthetic case · Sample data · No live search',
      '美國 · 台灣製造（Made in Taiwan，MIT）合成案例 · 示範資料 · 非即時搜尋'
    )}</small>
    <div class="heading"><h2>${t(
      'The US buyer wants you to cover half the duty. Can you take the order?',
      '美國買家要你分攤一半關稅，這筆還能接嗎？'
    )}</h2></div>
    <p>${t(
      '42-pc CR-V socket wrench set (500-set sample MOQ, DDP US$28/set, 24% synthetic demo duty). Made in Taiwan (MIT) is the origin setting for this synthetic case — no official mark or certificate is claimed. Adjust duty share or FX to see order contribution, why it shifts and who to ask first.',
      '主打 42 件鉻釩鋼套筒扳手組（500 組試算起訂量、示範 DDP US$28／組、示範總關稅率 24%）。台灣製造（Made in Taiwan，MIT）為此合成案例的產地設定，未使用官方標章亦未宣稱已取得產地證明。只改關稅分攤或匯率，立即看邊際貢獻、原因與下一步。'
    )}</p>
    <img class="luggage-art" src="tools-1200.webp" srcset="tools-800.webp 800w, tools-1200.webp 1200w" sizes="(max-width:800px) 100vw, 530px" width="1200" height="1200" alt="${t(
      'Unbranded 42-piece chrome-vanadium socket wrench set neatly arranged in a dark charcoal tool case',
      '無品牌 42 件鉻釩鋼套筒扳手組，整齊收納於深色工具盒內'
    )}">
    <div class="desk-controls">
      <div class="presets">
        <button type="button" data-tools-reset>${t('Reset terms', '還原條件')}</button>
      </div>
      <div class="inputs">
        <label class="wide">${t('Seller duty share (DDP scenario)', '賣方關稅分攤比例（DDP 假設）')}
          <select id="toolsDutyShare">
            <option value="0">${t('0% (Buyer covers duty / FOB-like)', '0%（買方負擔／類 FOB）')}</option>
            <option value="50">${t('50% (50/50 split)', '50%（買賣對半）')}</option>
            <option value="100">${t('100% (Seller covers full duty)', '100%（賣方全額吸收）')}</option>
          </select>
        </label>
        <label class="wide">${t('FX rate (TWD per USD)', '模擬匯率（台幣／美元）')}
          <select id="toolsFx">
            <option value="32">${t('32.0 (Baseline)', '32.0（基準匯率）')}</option>
            <option value="30.5">${t('30.5 (TWD firmer)', '30.5（台幣微升）')}</option>
            <option value="29.5">${t('29.5 (TWD appreciates)', '29.5（台幣升值壓力）')}</option>
          </select>
        </label>
      </div>
    </div>
    <section class="buyer-rehearsal" id="toolsRehearsal" aria-labelledby="toolsRehearsalTitle"></section>
    <p class="rh-live" id="toolsRehearsalLive" aria-live="polite"></p>
    <div id="toolsOutcome" aria-live="polite"></div>
  </div>`

  const $ = (s) => el.querySelector(s)
  const shareEl = $('#toolsDutyShare')
  const fxEl = $('#toolsFx')
  const outcome = $('#toolsOutcome')
  let ctx

  function draw() {
    const evald = evaluateToolsOffer(offer)
    const all = compareTools(offer)
    const rows = all.filter((r) => !excluded.includes(r.buyer))
    const best = firstOf('tools', rows, (r) => r.company)
    const active = evald.active
    const floor = evald.thresholds.minContributionRatePct
    const rateStr = active.adjustedContributionRatePct.toFixed(2) + '%'
    const contribUsd = active.orderContributionUsd.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    const sellerDutyUsd = active.sellerDutyUsd.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    const belowFloor = active.adjustedContributionRatePct < floor
    const fxErosionUsd = evald.tariff.erosionFactors.find((f) => f.factor === 'fx')?.amountUsd ?? 0

    ctx = { company: best?.company ?? '', ask: best?.next }

    outcome.innerHTML = `<div class="winner" data-pick="${best?.id ?? 'hold'}">
      <small>${belowFloor ? t('HOLD BEFORE QUOTING', '低於紅線 · 暫緩報價') : t('FIRST CHECK', '優先查證')}　/　${toolsAssumption(t)}</small>
      <h2>${best ? `${label(best.title)} · ${best.company}` : t('Contribution below 15% floor — renegotiate before quoting', '邊際貢獻率跌破 15% 底線 — 先重談條件再報價')}</h2>
      <p>${t(
        `Sample 500-set lot (US$14,000): Adjusted contribution ${rateStr} (Est. order contribution US$${contribUsd}; seller duty share US$${sellerDutyUsd}; FX cost impact US$${fxErosionUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}).`,
        `示範 500 組試算（總額 US$14,000）：調整後邊際貢獻率 ${rateStr}（預估邊際貢獻 US$${contribUsd}；賣方分攤關稅 US$${sellerDutyUsd}；台幣匯率成本變動 US$${fxErosionUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}）。`
      )}</p>
      <p>${best ? label(best.use) : t('Lower seller duty share (for example FOB / 0% duty share) or adjust unit price with management approval before quoting.', '請降低賣方關稅分攤（例如改報 FOB 由買方自理關稅）或調整報價並經負責人核准，再對外報價。')}</p>
    </div>${nextHtml('tools', ctx, zh)}
    <button type="button" class="walk-door" data-open-tools-engine>${t(
      'Open in Diagnostic Engine with these terms (incl. 304SS screws & brass faucets) →',
      '帶目前條件進實戰診斷引擎（含螺絲與無鉛水龍頭延伸品項）→'
    )}</button>
    <details class="luggage-review"><summary>${t(
      'Compare channels (incl. over-capacity watch list)',
      '對照各通路（含超過承接量觀察名單）'
    )}</summary>
      <ul>${rows
        .map((r) => {
          const note = r.whaleWarning
            ? t(
                `Exceeds SME cap (~${r.containers} > ${r.maxContainers} containers/yr) · Manual review`,
                `超過中小廠年上限（約 ${r.containers} > ${r.maxContainers} 櫃）· 須人工覆核`
              )
            : r.gaps.includes('margin')
              ? t(
                  `Below ${floor}% contribution floor (${rateStr}) · Renegotiate terms`,
                  `低於 ${floor}% 邊際貢獻率紅線（${rateStr}）· 先重談條件`
                )
              : r.gaps.includes('dutyShare')
                ? t(
                    'Medium price tolerance · Fits better on FOB / 0% seller duty share',
                    '價格容忍度中等 · 較適合 FOB／賣方 0% 關稅分攤'
                  )
                : t(
                    `Fits sample terms · China mainland import clue ${r.chinaSharePct}%`,
                    `符合試算條件 · 自中國大陸進口線索 ${r.chinaSharePct}%`
                  )
          return `<li><b>${r.company}</b><span>${label(r.title)}</span><em>${note}</em></li>`
        })
        .join('')}</ul>
    </details>
    <p class="fine">${t(
      'All figures are synthetic examples. The 24% combined duty is a stress-test placeholder — not the current official US tariff for Taiwan products. Buyer China mainland import share is a prospecting signal kept separate from Taiwan-origin duty rates. Importer of Record, MIT origin proof and final quotes require human verification.',
      '所有金額均為示範範例。24% 示範總關稅率僅供壓力測試，並非台灣產品銷美現行法定稅率；買家自中國大陸進口占比僅為開發線索，與台灣產品適用稅率分開評估。進口商身分、原產地文件與正式報價均須人工查核。'
    )}</p>`

    toolsBuyer.render($('#toolsRehearsal'), { zh, offer: { ...offer }, excluded, best })
    return all
  }

  function change() {
    const nextOffer = {
      sellerDutySharePct: Number(shareEl.value),
      fxRateTwdPerUsd: Number(fxEl.value),
    }
    if (!validToolsOffer(nextOffer)) return
    if (
      offer.sellerDutySharePct !== nextOffer.sellerDutySharePct ||
      offer.fxRateTwdPerUsd !== nextOffer.fxRateTwdPerUsd
    ) {
      clearNext('tools')
    }
    Object.assign(offer, nextOffer)
    onCompare(draw())
  }

  el.oninput = (e) => {
    if (e.target === shareEl || e.target === fxEl) change()
  }
  el.onclick = (e) => {
    if (toolsBuyer.click(e.target) || nextClick(e.target, 'tools', ctx, zh, draw, el)) return
    if (e.target.closest('[data-open-tools-engine]')) {
      onOpenEngine?.({
        skuId: 'socket-wrench-set',
        sellerDutySharePct: offer.sellerDutySharePct,
        fxRateTwdPerUsd: offer.fxRateTwdPerUsd,
      })
      return
    }
    if (e.target.closest('[data-tools-reset]')) {
      resetTools()
      shareEl.value = String(offer.sellerDutySharePct)
      fxEl.value = String(offer.fxRateTwdPerUsd)
      change()
    }
  }

  shareEl.value = String(offer.sellerDutySharePct)
  fxEl.value = String(offer.fxRateTwdPerUsd)
  return draw()
}
