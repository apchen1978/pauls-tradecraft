// Module 2: Buyer Scoring & Tariff-Pain Engine
// - Quantifies 0-100 buyer fit across Tariff-Pain Signal, SME Volume Fit, and Reorder & Price Fit.
// - Never fabricates missing evidence: buyers missing any key field receive `incomplete: true`,
//   `totalScore: null`, `eligibleForPriority: false`, and an explicit `missingFields` checklist.
// - Hard guardrail: buyers exceeding SME annual container cap (or national big-box) are NEVER eligible for priority recommendation.

import { normalizeThresholds, validateBuyerRecord } from '../services/dataConnectors/interfaces.js?v=auto'

export const DEFAULT_SCORING_WEIGHTS = Object.freeze({
  tariffPain: 40,
  volumeFit: 35,
  reorderPriceFit: 25,
})

export const BUYER_FIELD_LABELS = Object.freeze({
  channelRole: { zh: '通路角色', en: 'Channel role' },
  chinaImportSharePct: { zh: '自中進口占比（%）', en: 'China import share (%)' },
  chinaImportTrend: { zh: '自中進口趨勢', en: 'China import trend' },
  estAnnualContainers: { zh: '預估年採購貨櫃數', en: 'Est. annual containers' },
  avgReorderCycleDays: { zh: '平均返單週期（天）', en: 'Avg reorder cycle (days)' },
  categoryOverlapPct: { zh: '品類重疊度（%）', en: 'Category overlap (%)' },
  priceTolerance: { zh: '價格容忍度', en: 'Price tolerance' },
})

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

function scoreTariffPain(buyer, tariffContext) {
  const trendAdj =
    buyer.chinaImportTrend === 'declining'
      ? 22
      : buyer.chinaImportTrend === 'flat'
        ? 0
        : -24
  const extraDuty = Number(tariffContext?.extraDutyPct ?? 15)
  const tariffEscalationBoost =
    buyer.chinaImportSharePct >= 50
      ? clamp((extraDuty - 15) * 0.45, -8, 14)
      : clamp((extraDuty - 15) * 0.15, -4, 5)

  return Math.round(clamp(buyer.chinaImportSharePct + trendAdj + tariffEscalationBoost, 0, 100))
}

function scoreVolumeFit(buyer, thresholds) {
  const maxC = thresholds.maxAnnualContainers
  const c = buyer.estAnnualContainers
  const overCapacityCap = c > maxC
  const whaleWarning = overCapacityCap || buyer.channelRole === 'national_big_box'

  let sizeScore
  if (c >= 4 && c <= maxC) {
    sizeScore = 96
  } else if (c >= 1 && c < 4) {
    sizeScore = 72
  } else if (c > maxC && c <= maxC * 1.5) {
    sizeScore = 54
  } else {
    sizeScore = 24
  }

  const roleBonus =
    buyer.channelRole === 'regional_wholesaler' || buyer.channelRole === 'pro_contractor_supply'
      ? 4
      : buyer.channelRole === 'hardware_distributor'
        ? 0
        : -14

  return {
    score: Math.round(clamp(sizeScore + roleBonus, 0, 100)),
    overCapacityCap,
    whaleWarning,
  }
}

function scoreReorderPriceFit(buyer, tariffContext, thresholds) {
  const cycleScore =
    buyer.avgReorderCycleDays <= 60
      ? 95
      : buyer.avgReorderCycleDays <= 90
        ? 82
        : buyer.avgReorderCycleDays <= 120
          ? 64
          : 42

  const priceScore =
    buyer.priceTolerance === 'high'
      ? 96
      : buyer.priceTolerance === 'medium'
        ? 72
        : 30

  let combined = cycleScore * 0.35 + priceScore * 0.35 + buyer.categoryOverlapPct * 0.3

  if (tariffContext) {
    const activeRate = Number(
      tariffContext.activeContributionRatePct ??
        tariffContext.activeNetMarginPct ??
        thresholds.minContributionRatePct
    )
    const gap = activeRate - thresholds.minContributionRatePct
    const sellerShare = Number(tariffContext.sellerDutySharePct ?? 50)

    if (gap < 0) {
      if (buyer.priceTolerance === 'low') combined -= 16
      else if (buyer.priceTolerance === 'medium') combined -= 7
      else combined += 2
    } else if (gap >= 3 && buyer.priceTolerance !== 'low') {
      combined += 4
    }

    if (sellerShare < 30 && buyer.priceTolerance === 'low') combined -= 10
    else if (sellerShare <= 50 && buyer.priceTolerance === 'high') combined += 3
  }

  return Math.round(clamp(combined, 0, 100))
}

function buildEntryRecommendation(buyer, { tariffPain, whaleWarning, overCapacityCap }, tariffContext, thresholds) {
  const shareSeller = Math.round(Number(tariffContext?.sellerDutySharePct ?? 50))
  const shareBuyer = 100 - shareSeller
  const splitOn = Boolean(tariffContext?.splitEnabled)
  const activeRate = tariffContext?.activeContributionRatePct ?? tariffContext?.activeNetMarginPct
  const belowRedline =
    activeRate != null && Number(activeRate) < thresholds.minContributionRatePct

  if (whaleWarning) {
    const reasonZh = overCapacityCap
      ? `超過 SME 年量體上限（年約 ${buyer.estAnnualContainers} 櫃 > 上限 ${thresholds.maxAnnualContainers} 櫃）`
      : `大型連鎖量販壓價風險（年約 ${buyer.estAnnualContainers} 櫃）`
    const reasonEn = overCapacityCap
      ? `Exceeds SME annual cap (~${buyer.estAnnualContainers} > ${thresholds.maxAnnualContainers} containers/yr)`
      : `Big-box margin risk (~${buyer.estAnnualContainers} containers/yr)`
    return {
      zh: `${reasonZh} — 不列為優先推薦；建議先排除或僅列觀察名單，避免產能與帳期條款拖垮中小廠現金流。`,
      en: `${reasonEn} — excluded from priority recommendation; hold on watch list only unless volume and payment terms fit SME capacity.`,
    }
  }

  if (tariffPain >= 75 && buyer.chinaImportTrend === 'declining') {
    const splitPitchZh = splitOn ? '並與報關行確認美國境內後段服務拆分可行性，' : ''
    const splitPitchEn = splitOn ? 'and confirm US post-importation fee separation with a customs broker, ' : ''
    if (belowRedline) {
      return {
        zh: `高轉單動機（自中進口 ${buyer.chinaImportSharePct}% 且下滑）— 但目前條件低於調整後邊際貢獻率紅線，建議先將關稅分攤調整為買方承擔較高比例，再主打台灣穩定交期。`,
        en: `High switch motivation (${buyer.chinaImportSharePct}% China share, declining) — current terms breach contribution rate redline; rebalance duty share before pitching Taiwan lead-time stability.`,
      }
    }
    return {
      zh: `高轉單動機（自中進口 ${buyer.chinaImportSharePct}% 且下滑）— 建議主打 ${shareSeller}/${shareBuyer} 關稅共擔條款、${splitPitchZh}台灣產地證明與 ${buyer.avgReorderCycleDays} 天穩定返單交期。`,
      en: `High switch motivation (${buyer.chinaImportSharePct}% China share, declining) — lead with ${shareSeller}/${shareBuyer} tariff sharing, ${splitPitchEn}Taiwan origin proof, and ${buyer.avgReorderCycleDays}-day replenishment reliability.`,
    }
  }

  if (buyer.chinaImportTrend === 'rising') {
    return {
      zh: `轉單意願訊號偏弱（自中進口上升中）— 不建議搶價硬拼，改以特殊規格或短交期補貨備援身分切入。`,
      en: `Weak switching signal (China imports rising) — avoid price wars; position as a secondary fast-replenishment backup for specialty specs.`,
    }
  }

  return {
    zh: `中度適配區域通路（年約 ${buyer.estAnnualContainers} 櫃）— 建議先核對主力 SKU 規格與交期痛點，再決定是否投入打樣與 ${shareSeller}/${shareBuyer} 報價。`,
    en: `Solid regional fit (~${buyer.estAnnualContainers} containers/yr) — verify core SKU specs and lead-time friction first before offering ${shareSeller}/${shareBuyer} quotes.`,
  }
}

/**
 * Returns the highest-ranked buyer strictly eligible for SME priority recommendation,
 * or null if every buyer is incomplete, exceeds capacity cap, or carries big-box risk.
 * @param {Array<{ eligibleForPriority?: boolean, whaleWarning?: boolean, incomplete?: boolean, totalScore?: number|null }>} scoredBuyers
 */
export function pickTopEligibleBuyer(scoredBuyers) {
  if (!Array.isArray(scoredBuyers) || !scoredBuyers.length) return null
  return (
    scoredBuyers.find(
      (b) => b.eligibleForPriority && !b.whaleWarning && !b.incomplete && b.totalScore !== null
    ) || null
  )
}

/**
 * Score and rank buyers against decision-maker thresholds and active Tariff & Contribution context.
 * Incomplete buyers (missing key scoring fields) are NEVER auto-filled or assigned an official score.
 * @param {import('../services/dataConnectors/interfaces.js').BuyerDiagnosticRecord[]} buyers
 * @param {{
 *   thresholds?: Partial<import('../services/dataConnectors/interfaces.js').OwnerThresholds>,
 *   weights?: typeof DEFAULT_SCORING_WEIGHTS,
 *   tariffContext?: { extraDutyPct: number, activeContributionRatePct?: number, activeNetMarginPct?: number, sellerDutySharePct: number, splitEnabled: boolean } | null,
 * }} [options]
 */
export function scoreBuyers(buyers, options = {}) {
  const thresholds = normalizeThresholds(options.thresholds)
  const w = options.weights || DEFAULT_SCORING_WEIGHTS
  const weightSum = w.tariffPain + w.volumeFit + w.reorderPriceFit
  if (!weightSum) throw new RangeError('Scoring weights sum must be > 0')

  const tariffContext = options.tariffContext || null

  return (buyers || [])
    .map((buyer) => {
      const check = validateBuyerRecord(buyer, { allowIncomplete: true })
      if (!check.valid) {
        throw new Error(`Invalid BuyerDiagnosticRecord (${buyer?.buyerId}): ${check.errors.join('; ')}`)
      }

      if (!check.complete) {
        const missingZh = check.missingFields.map((f) => BUYER_FIELD_LABELS[f]?.zh || f).join('、')
        const missingEn = check.missingFields.map((f) => BUYER_FIELD_LABELS[f]?.en || f).join(', ')
        const knownOverCap =
          typeof buyer.estAnnualContainers === 'number' &&
          buyer.estAnnualContainers > thresholds.maxAnnualContainers
        const knownWhale = knownOverCap || buyer.channelRole === 'national_big_box'

        return {
          buyerId: buyer.buyerId,
          companyAlias: buyer.companyAlias,
          region: buyer.region || '',
          regionZh: buyer.regionZh || buyer.region || '',
          channelRole: buyer.channelRole,
          chinaImportSharePct: buyer.chinaImportSharePct,
          chinaImportTrend: buyer.chinaImportTrend,
          estAnnualContainers: buyer.estAnnualContainers,
          avgReorderCycleDays: buyer.avgReorderCycleDays,
          categoryOverlapPct: buyer.categoryOverlapPct,
          priceTolerance: buyer.priceTolerance,
          skuTags: buyer.skuTags,
          totalScore: null,
          status: 'yellow',
          incomplete: true,
          missingFields: check.missingFields,
          overCapacityCap: knownOverCap,
          whaleWarning: knownWhale,
          eligibleForPriority: false,
          breakdown: {
            tariffPain: null,
            volumeFit: null,
            reorderPriceFit: null,
          },
          entryRecommendation: {
            zh: `關鍵證據不足，暫不產生正式評分。請先補齊：${missingZh}。`,
            en: `Key evidence missing — official score paused. Complete before scoring: ${missingEn}.`,
          },
        }
      }

      const tariffPain = scoreTariffPain(buyer, tariffContext)
      const vol = scoreVolumeFit(buyer, thresholds)
      const reorderPriceFit = scoreReorderPriceFit(buyer, tariffContext, thresholds)

      const totalScore = Math.round(
        (tariffPain * w.tariffPain + vol.score * w.volumeFit + reorderPriceFit * w.reorderPriceFit) /
          weightSum
      )

      const eligibleForPriority = !vol.whaleWarning
      const status = !eligibleForPriority || totalScore < 55 ? 'red' : totalScore >= 75 ? 'green' : 'yellow'

      return {
        buyerId: buyer.buyerId,
        companyAlias: buyer.companyAlias,
        region: buyer.region,
        regionZh: buyer.regionZh || buyer.region,
        channelRole: buyer.channelRole,
        chinaImportSharePct: buyer.chinaImportSharePct,
        chinaImportTrend: buyer.chinaImportTrend,
        estAnnualContainers: buyer.estAnnualContainers,
        avgReorderCycleDays: buyer.avgReorderCycleDays,
        categoryOverlapPct: buyer.categoryOverlapPct,
        priceTolerance: buyer.priceTolerance,
        skuTags: buyer.skuTags,
        totalScore,
        status,
        incomplete: false,
        missingFields: [],
        overCapacityCap: vol.overCapacityCap,
        whaleWarning: vol.whaleWarning,
        eligibleForPriority,
        breakdown: {
          tariffPain,
          volumeFit: vol.score,
          reorderPriceFit,
        },
        entryRecommendation: buildEntryRecommendation(
          buyer,
          { tariffPain, whaleWarning: vol.whaleWarning, overCapacityCap: vol.overCapacityCap },
          tariffContext,
          thresholds
        ),
      }
    })
    .sort((a, b) => {
      const rank = (x) => (x.eligibleForPriority ? 0 : x.incomplete ? 1 : 2)
      return rank(a) - rank(b) || (b.totalScore ?? -1) - (a.totalScore ?? -1)
    })
}
