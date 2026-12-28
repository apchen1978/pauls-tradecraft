// Module 1: Tariff & Order Contribution Risk Engine
// Models real Taiwan export manufacturing cost structure:
// - Manufacturing cost and pre-export expenses are anchored in TWD at baselineFxRate.
// - FX fluctuations recalculate effective USD cost so TWD appreciation directly erodes USD contribution.
// - Supports FOB / CIF / DDP, Base + Section 301/232 duties, AD/CVD alert, tariff sharing %,
//   and a hypothetical US overseas warehouse service-exclusion scenario (subject to customs broker
//   & tax counsel review; explicitly separates total duty delta from seller actual benefit).
// - Uses "Estimated Order Contribution" and "Adjusted Contribution Rate" (excludes fixed company SG&A & tax).

import { normalizeThresholds, validateTariffInput } from '../services/dataConnectors/interfaces.js?v=auto'

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100
const round4 = (n) => Math.round((n + Number.EPSILON) * 10000) / 10000

function computeScenario({
  input,
  dutiableUnitUsd,
  effectiveMfgUsd,
  effectivePreExportUsd,
  sellerIntlFreightUnit,
  sellerUsServiceUnit,
  dutyRate,
  sellerShare,
}) {
  const moq = input.moq
  const totalDutyPerUnitUsd = dutiableUnitUsd * dutyRate
  const sellerDutyPerUnitUsd = totalDutyPerUnitUsd * sellerShare
  const buyerDutyPerUnitUsd = totalDutyPerUnitUsd - sellerDutyPerUnitUsd

  const totalSellerCostPerUnitUsd =
    effectiveMfgUsd +
    effectivePreExportUsd +
    sellerIntlFreightUnit +
    sellerUsServiceUnit +
    sellerDutyPerUnitUsd

  const contributionPerUnitUsd = input.unitPriceUsd - totalSellerCostPerUnitUsd
  const adjustedContributionRatePct = (contributionPerUnitUsd / input.unitPriceUsd) * 100
  const orderContributionUsd = round2(contributionPerUnitUsd * moq)
  const orderContributionTwd = round2(contributionPerUnitUsd * moq * input.fxRateTwdPerUsd)
  const roundedRate = round2(adjustedContributionRatePct)

  return {
    dutiableValuePerUnitUsd: round2(dutiableUnitUsd),
    dutiableValueTotalUsd: round2(dutiableUnitUsd * moq),
    totalDutyPerUnitUsd: round4(totalDutyPerUnitUsd),
    totalDutyUsd: round2(totalDutyPerUnitUsd * moq),
    sellerDutyPerUnitUsd: round4(sellerDutyPerUnitUsd),
    sellerDutyUsd: round2(sellerDutyPerUnitUsd * moq),
    buyerDutyUsd: round2(buyerDutyPerUnitUsd * moq),
    totalSellerCostPerUnitUsd: round2(totalSellerCostPerUnitUsd),
    totalSellerCostUsd: round2(totalSellerCostPerUnitUsd * moq),
    orderRevenueUsd: round2(input.unitPriceUsd * moq),
    contributionPerUnitUsd: round2(contributionPerUnitUsd),
    orderContributionUsd,
    orderContributionTwd,
    adjustedContributionRatePct: roundedRate,
  }
}

/**
 * Evaluate tariff, FX, Incoterm, sharing ratio, and hypothetical US warehouse service exclusion.
 * @param {import('../services/dataConnectors/interfaces.js').TariffMarginInput} input
 * @param {Partial<import('../services/dataConnectors/interfaces.js').OwnerThresholds>} [rawThresholds]
 */
export function evaluateTariffMargin(input, rawThresholds = {}) {
  const validation = validateTariffInput(input)
  if (!validation.valid) {
    throw new Error(`Invalid TariffMarginInput: ${validation.errors.join('; ')}`)
  }
  const thresholds = normalizeThresholds(rawThresholds)

  // Lock Taiwan manufacturing & pre-export expenses in TWD at baseline FX,
  // then translate to current simulated FX rate.
  const mfgCostTwd = input.unitMfgCostUsd * input.baselineFxRate
  const preExportCostTwd = input.preExportCostPerUnitUsd * input.baselineFxRate
  const effectiveMfgUsd = mfgCostTwd / input.fxRateTwdPerUsd
  const effectivePreExportUsd = preExportCostTwd / input.fxRateTwdPerUsd

  const baselineTwdBucketUsd = input.unitMfgCostUsd + input.preExportCostPerUnitUsd
  const currentTwdBucketUsd = effectiveMfgUsd + effectivePreExportUsd
  // Positive = TWD appreciation increased USD cost (eroded contribution); Negative = FX tailwind
  const fxErosionPerUnitUsd = currentTwdBucketUsd - baselineTwdBucketUsd
  const fxContributionDeltaPct = -(fxErosionPerUnitUsd / input.unitPriceUsd) * 100

  const effectiveDutyRatePct = round2(input.baseDutyPct + input.extraDutyPct)
  const dutyRate = effectiveDutyRatePct / 100
  const sellerShare = input.sellerDutySharePct / 100

  const isFob = input.incoterm === 'FOB'
  const isDdp = input.incoterm === 'DDP'

  const sellerIntlFreightUnit = isFob ? 0 : input.intlFreightInsPerUnitUsd
  const rawUsServiceUnit = input.usWarehouseSplit.usLocalServiceFeePerUnitUsd
  const sellerUsServiceUnit = isDdp ? rawUsServiceUnit : 0

  // Under US CBP FOB valuation principles, international freight/insurance is excluded from dutiable value.
  // In bundled DDP without confirmed separate post-importation billing, US local service remains inside declared value.
  const standardDutiableUnit = isFob
    ? input.unitPriceUsd
    : Math.max(0, input.unitPriceUsd - input.intlFreightInsPerUnitUsd)

  // Hypothetical post-importation US warehouse/labeling/local delivery exclusion scenario:
  // Subject to case-by-case customs broker & tax counsel verification under 19 U.S.C. §1401a.
  const splitApplicable = isDdp && rawUsServiceUnit > 0
  const splitDutiableUnit = splitApplicable
    ? Math.max(0, standardDutiableUnit - rawUsServiceUnit)
    : standardDutiableUnit

  const valuationGuardWarning = splitApplicable && splitDutiableUnit < effectiveMfgUsd

  const common = {
    input,
    effectiveMfgUsd,
    effectivePreExportUsd,
    sellerIntlFreightUnit,
    sellerUsServiceUnit,
    dutyRate,
    sellerShare,
  }

  const standardMode = computeScenario({ ...common, dutiableUnitUsd: standardDutiableUnit })
  const splitRaw = computeScenario({ ...common, dutiableUnitUsd: splitDutiableUnit })

  const totalDutyDeltaUsd = round2(Math.max(0, standardMode.totalDutyUsd - splitRaw.totalDutyUsd))
  const sellerActualBenefitUsd = round2(Math.max(0, standardMode.sellerDutyUsd - splitRaw.sellerDutyUsd))
  const buyerDutyBenefitUsd = round2(Math.max(0, totalDutyDeltaUsd - sellerActualBenefitUsd))

  const splitMode = {
    ...splitRaw,
    applicable: splitApplicable,
    requiresBrokerReview: true,
    scenarioAssumption: 'hypothetical_post_importation_exclusion',
    totalDutyDeltaUsd,
    sellerActualBenefitUsd,
    buyerDutyBenefitUsd,
    contributionLiftPct: round2(splitRaw.adjustedContributionRatePct - standardMode.adjustedContributionRatePct),
  }

  const activeModeKey = input.usWarehouseSplit.enabled && splitApplicable ? 'split' : 'standard'
  const active = activeModeKey === 'split' ? splitMode : standardMode

  const redline = thresholds.minContributionRatePct
  const status =
    active.adjustedContributionRatePct < redline
      ? 'red'
      : active.adjustedContributionRatePct < round2(redline + thresholds.warningMarginBufferPct)
        ? 'yellow'
        : 'green'

  // Contribution erosion attribution (percentage points of unit price consumed by each external driver)
  const erosionFactors = [
    {
      factor: 'tariff',
      label: { zh: '賣方負擔關稅', en: 'Seller duty share' },
      contributionImpactPct: round2((active.sellerDutyPerUnitUsd / input.unitPriceUsd) * 100),
      amountUsd: active.sellerDutyUsd,
    },
    {
      factor: 'fx',
      label: { zh: '台幣匯率侵蝕', en: 'TWD FX erosion' },
      contributionImpactPct: round2((Math.max(0, fxErosionPerUnitUsd) / input.unitPriceUsd) * 100),
      signedDeltaPct: round2(fxContributionDeltaPct),
      amountUsd: round2(fxErosionPerUnitUsd * input.moq),
    },
    {
      factor: 'freight',
      label: { zh: '國際海運與保險', en: 'Intl freight & ins.' },
      contributionImpactPct: round2((sellerIntlFreightUnit / input.unitPriceUsd) * 100),
      amountUsd: round2(sellerIntlFreightUnit * input.moq),
    },
    {
      factor: 'us_service',
      label: { zh: '美國本地倉儲派送', en: 'US local warehouse & dispatch' },
      contributionImpactPct: round2((sellerUsServiceUnit / input.unitPriceUsd) * 100),
      amountUsd: round2(sellerUsServiceUnit * input.moq),
    },
  ].sort((a, b) => b.contributionImpactPct - a.contributionImpactPct)

  const primaryErosionDriver =
    erosionFactors[0]?.contributionImpactPct > 0 ? erosionFactors[0].factor : 'none'

  return {
    skuId: input.skuId,
    incoterm: input.incoterm,
    currency: input.currency,
    fxRateTwdPerUsd: input.fxRateTwdPerUsd,
    baselineFxRate: input.baselineFxRate,
    effectiveDutyRatePct,
    activeModeKey,
    status,
    active,
    standardMode,
    splitMode,
    twdCostAnchor: {
      mfgCostTwd: round2(mfgCostTwd),
      preExportCostTwd: round2(preExportCostTwd),
      effectiveMfgUsd: round2(effectiveMfgUsd),
      effectivePreExportUsd: round2(effectivePreExportUsd),
      fxErosionPerUnitUsd: round2(fxErosionPerUnitUsd),
      fxContributionDeltaPct: round2(fxContributionDeltaPct),
    },
    erosionFactors,
    primaryErosionDriver,
    antiDumpingWarning: Boolean(input.antiDumpingFlag),
    valuationGuardWarning,
    thresholds,
  }
}
