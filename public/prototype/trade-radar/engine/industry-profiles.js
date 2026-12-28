// Versioned Cross-Industry Profile Registry (P12-A)
// Separates universal diagnostic methodology from industry-specific units, markets, risk flags, and demo assumptions.
// Strict unit boundary: different volume dimensions (e.g. containers/yr vs rolls/yr) can NEVER be silently converted or compared.

export const PROFILE_SCHEMA_VERSION = '1.0.0'
export const DEFAULT_INDUSTRY_ID = 'hardware-us'
export const VALID_INDUSTRY_IDS = Object.freeze(['hardware-us', 'wallpaper-ae'])

export const AED_PER_USD_PEG = 3.6725

export const WALLPAPER_ROLL_SPECS = Object.freeze([
  {
    id: '53cm-10m',
    widthCm: 53,
    lengthM: 10,
    linearMetersPerRoll: 10,
    sqmPerRoll: 5.3,
    labelZh: '53 cm × 10 m（每卷 10 直米・5.30 m²，住宅標準卷）',
    labelEn: '53 cm × 10 m (10 linear m · 5.30 m²/roll, standard residential)',
  },
  {
    id: '68.6cm-10m',
    widthCm: 68.6,
    lengthM: 10,
    linearMetersPerRoll: 10,
    sqmPerRoll: 6.86,
    labelZh: '68.6 cm × 10 m（每卷 10 直米・6.86 m²，中東／歐美寬幅）',
    labelEn: '68.6 cm × 10 m (10 linear m · 6.86 m²/roll, wide residential)',
  },
  {
    id: '106cm-15.6m',
    widthCm: 106,
    lengthM: 15.6,
    linearMetersPerRoll: 15.6,
    sqmPerRoll: 16.536,
    labelZh: '106 cm × 15.6 m（每卷 15.6 直米・16.54 m²，飯店工程寬幅）',
    labelEn: '106 cm × 15.6 m (15.6 linear m · 16.54 m²/roll, hospitality contract)',
  },
])

export const INDUSTRY_PROFILES = Object.freeze({
  'hardware-us': Object.freeze({
    id: 'hardware-us',
    version: PROFILE_SCHEMA_VERSION,
    label: Object.freeze({
      zh: '五金工具銷美',
      en: 'Hardware Tools · USA',
    }),
    market: Object.freeze({
      zh: '美國',
      en: 'United States',
    }),
    currency: 'USD',
    supportedDisplayCurrencies: Object.freeze(['USD', 'TWD']),
    pricingUnit: Object.freeze({
      zh: '組／盒／件',
      en: 'set / box / unit',
    }),
    volumePeriod: Object.freeze({
      zh: '年採購貨櫃數（櫃／年）',
      en: 'Annual containers (containers/yr)',
    }),
    volumeDimension: 'containers_per_year',
    capacityThresholdKey: 'maxAnnualContainers',
    defaultCapacityCap: 24,
    cadenceMode: 'recurring_po',
    buyerPillars: Object.freeze({
      weights: Object.freeze({
        switchingMotivation: 40,
        supplyFit: 35,
        longTermValue: 25,
      }),
      isDemoWeights: true,
      labels: Object.freeze({
        switchingMotivation: Object.freeze({ zh: '轉換動機・關稅痛點（40%）', en: 'Switching Motivation · Tariff Pain (40%)' }),
        supplyFit: Object.freeze({ zh: '供應適配・SME 量體（35%）', en: 'Supply Fit · SME Volume (35%)' }),
        longTermValue: Object.freeze({ zh: '長期價值・返單與價格（25%）', en: 'Long-Term Value · Reorder & Price (25%)' }),
      }),
    }),
    features: Object.freeze({
      usTariff: true,
      usWarehouseSplit: true,
      antiDumping: true,
      fxAnchor: true,
      reserveStock: false,
      projectMilestones: false,
    }),
    firstQuestion: Object.freeze({
      zh: '這筆訂單還守得住嗎？',
      en: 'Can this order still hold up?',
    }),
    scenarioPrompt: Object.freeze({
      zh: '美國買家要求對半分攤關稅，或台幣升值時，這批 500 組還能守住 15% 紅線嗎？',
      en: 'If the US buyer splits duty 50/50 or TWD strengthens, can this 500-set lot still hold your 15% floor?',
    }),
    dataSourceNote: Object.freeze({
      zh: '內建台灣五金銷美示範資料（套筒扳手組／304 不鏽鋼螺絲／無鉛黃銅水龍頭）；所有稅率與匯率皆為可調範例。',
      en: 'Built-in Taiwan hardware-to-US demo dataset (socket wrench set / 304SS screws / brass faucet); all tariff and FX inputs are editable demo defaults.',
    }),
  }),
  'wallpaper-ae': Object.freeze({
    id: 'wallpaper-ae',
    version: PROFILE_SCHEMA_VERSION,
    label: Object.freeze({
      zh: '壁紙與建材・阿聯',
      en: 'Wallpaper & Building Materials · UAE',
    }),
    market: Object.freeze({
      zh: '阿聯（杜拜）',
      en: 'UAE (Dubai)',
    }),
    currency: 'USD',
    supportedDisplayCurrencies: Object.freeze(['USD', 'AED']),
    pricingUnit: Object.freeze({
      zh: '卷（依卷寬 × 卷長標明直米與 m²）',
      en: 'roll (with linear-metre & m² conversion basis)',
    }),
    volumePeriod: Object.freeze({
      zh: '年採購或單案卷數（卷／年）',
      en: 'Annual or project roll volume (rolls/yr)',
    }),
    volumeDimension: 'rolls_per_year',
    capacityThresholdKey: 'maxAnnualRolls',
    defaultCapacityCap: 5000,
    cadenceMode: 'project_or_repeat',
    buyerPillars: Object.freeze({
      weights: Object.freeze({
        switchingMotivation: 40,
        supplyFit: 35,
        longTermValue: 25,
      }),
      isDemoWeights: true,
      labels: Object.freeze({
        switchingMotivation: Object.freeze({ zh: '轉換動機・交期與色差痛點（40% 示範）', en: 'Switching Motivation · Lead Time & Dye Lot (40% demo)' }),
        supplyFit: Object.freeze({ zh: '供應適配・卷數與規格（35% 示範）', en: 'Supply Fit · Roll Volume & Spec (35% demo)' }),
        longTermValue: Object.freeze({ zh: '長期價值・續案與價格（25% 示範）', en: 'Long-Term Value · Repeat Projects & Price (25% demo)' }),
      }),
    }),
    features: Object.freeze({
      usTariff: false,
      usWarehouseSplit: false,
      antiDumping: false,
      fxAnchor: false,
      reserveStock: true,
      projectMilestones: true,
    }),
    dutyReference: Object.freeze({
      demoRatePct: 5,
      basis: 'CIF',
      verified: false,
      noteZh: '阿聯進口關稅示範參考 5% CIF（待向杜拜報關行核實，絕不暗示免稅；飯店工程另須核對防火報告與防焰等級）。',
      noteEn: 'UAE import duty demo reference: 5% CIF (unverified — confirm with a Dubai customs broker; never implies duty-free; hospitality projects also require fire-rating documentation).',
    }),
    firstQuestion: Object.freeze({
      zh: '這筆訂單還守得住嗎？',
      en: 'Can this order still hold up?',
    }),
    scenarioPrompt: Object.freeze({
      zh: '客戶要求同染批預留補貨，這些貨由誰買單？',
      en: 'The buyer asks you to hold extra rolls from the same dye lot. Who pays for the reserve stock?',
    }),
    dataSourceNote: Object.freeze({
      zh: '獨立壁紙工程合成試算（與雷達站 ae-wallpaper 住宅卷示範單分開計算）；買家與歷史訂單皆為獨立示範資料，不與五金資料混用。',
      en: 'Independent synthetic wallpaper project calculation (separate from the TradeRadar Station ae-wallpaper residential lot); buyers and orders are strictly isolated from hardware data.',
    }),
  }),
})

/**
 * Normalizes a requested industry ID against the strict whitelist.
 * @param {string | null | undefined} raw
 * @returns {'hardware-us' | 'wallpaper-ae'}
 */
export function normalizeIndustryId(raw) {
  const s = String(raw ?? '').trim().toLowerCase()
  return VALID_INDUSTRY_IDS.includes(s) ? /** @type {'hardware-us'|'wallpaper-ae'} */ (s) : DEFAULT_INDUSTRY_ID
}

/**
 * Retrieves the versioned industry profile for `industryId`.
 * @param {string | null | undefined} industryId
 */
export function getIndustryProfile(industryId) {
  return INDUSTRY_PROFILES[normalizeIndustryId(industryId)]
}

/**
 * Prevents silent cross-dimension comparisons (e.g., containers/yr vs rolls/yr).
 * @param {string} dimA
 * @param {string} dimB
 * @returns {{ compatible: boolean, reason?: string }}
 */
export function checkVolumeDimensionCompatibility(dimA, dimB) {
  if (!dimA || !dimB || dimA !== dimB) {
    return {
      compatible: false,
      reason: `Incompatible volume dimensions (${dimA || 'unknown'} vs ${dimB || 'unknown'}): cannot convert or rank directly across different units.`,
    }
  }
  return { compatible: true }
}
