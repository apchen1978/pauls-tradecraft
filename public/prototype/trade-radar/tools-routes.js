import { MOCK_PRODUCTS, MOCK_BUYERS } from './services/dataConnectors/mock-provider.js?v=auto'
import { evaluateTariffMargin } from './engine/tariff-margin-engine.js?v=auto'
import { scoreBuyers } from './engine/buyer-scoring-engine.js?v=auto'
import { DEFAULT_OWNER_THRESHOLDS } from './services/dataConnectors/interfaces.js?v=auto'

// Synthetic Taiwan-made hardware export case (Made in Taiwan, MIT) for the US market.
// Reuses the live socket-wrench-set product, buyer IDs (hw-b1..hw-b6), and diagnostic engines.
export const WRENCH_BASE = MOCK_PRODUCTS[0]

export const TOOLS_DEFAULTS = Object.freeze({
  sellerDutySharePct: 50,
  fxRateTwdPerUsd: 32.0,
})

const VALID_SHARES = [0, 50, 100]
const VALID_FX = [32, 30.5, 29.5]

export function validToolsOffer(offer) {
  if (!offer || typeof offer !== 'object') return false
  const share = Number(offer.sellerDutySharePct)
  const fx = Number(offer.fxRateTwdPerUsd)
  return Number.isFinite(share) && share >= 0 && share <= 100 &&
    Number.isFinite(fx) && fx >= 20 && fx <= 45
}

export function evaluateToolsOffer(offer = TOOLS_DEFAULTS) {
  if (!validToolsOffer(offer)) return null
  const input = {
    ...WRENCH_BASE,
    sellerDutySharePct: Number(offer.sellerDutySharePct),
    fxRateTwdPerUsd: Number(offer.fxRateTwdPerUsd),
    usWarehouseSplit: { ...WRENCH_BASE.usWarehouseSplit },
  }
  const tariff = evaluateTariffMargin(input, DEFAULT_OWNER_THRESHOLDS)
  const active = tariff.active
  const scoring = scoreBuyers(
    MOCK_BUYERS,
    {
      extraDutyPct: input.extraDutyPct,
      activeContributionRatePct: active.adjustedContributionRatePct,
      sellerDutySharePct: input.sellerDutySharePct,
      splitEnabled: Boolean(input.usWarehouseSplit.enabled),
    },
    DEFAULT_OWNER_THRESHOLDS
  )
  return { input, tariff, active, scoring, thresholds: DEFAULT_OWNER_THRESHOLDS }
}

const channelMeta = {
  'hw-b1': {
    type: 'wholesaler',
    size: '50–249',
    channel: ['Regional wholesaler', '區域五金批發'],
    inbox: 'buying',
    refs: ['catalogue', 'association'],
    title: ['Regional tool wholesaler', '區域五金批發'],
    observation: [
      'US Midwest regional tool wholesaler (~10 containers/yr, 60-day cycle). Public import clues show 68% China mainland sourcing trending down. Buying authority and Taiwan-made duty split terms are unverified.',
      '美國中西部區域五金批發商（預估年採購 10 櫃、約 60 天返單）。線索顯示自中國大陸進口占比約 68% 且下滑；實際採購權與台灣製造（Made in Taiwan，MIT）關稅分攤條件仍待查。',
    ],
    use: [
      'Fits SME annual capacity and carries 42-pc CR-V socket sets. Confirm importer of record, duty sharing and MIT origin paperwork before quoting.',
      '年採購量適合中小廠承接，品類涵蓋 42 件鉻釩鋼套筒組。報價前先核進口商身分、關稅分攤與台灣製造產地文件。',
    ],
    next: [
      'Who acts as US Importer of Record on DDP vs FOB trials, and what target landed price do you need for a 500-set CR-V socket run?',
      '若以 DDP 或 FOB 試單，美國進口商由哪一方掛名？500 組鉻釩鋼套筒組的目標到岸價是多少？',
    ],
  },
  'hw-b2': {
    type: 'distributor',
    size: '50–249',
    channel: ['Pro contractor supply', '專業承包商通路'],
    inbox: 'sourcing',
    refs: ['catalogue', 'fair'],
    title: ['Pro contractor supply', '專業承包商通路'],
    observation: [
      'US Pacific Northwest contractor distributor (~8 containers/yr, 45-day cycle). Clues show 74% China mainland share declining; carries both sockets and 304SS fasteners. New factory approval unverified.',
      '美國西北岸專業承包商通路（預估年採購 8 櫃、約 45 天返單）。自中國大陸進口占比約 74% 且下滑，涵蓋套筒與不鏽鋼螺絲；新廠准入流程待核。',
    ],
    use: [
      'Strong replenishment pace and SME-sized volume. Verify whether hand tools and fasteners share one buyer or separate approvals.',
      '返單節奏快且量體適中。先核手工具與螺絲扣件是否由同一位採購核准，以及能否接受 FOB 或對半分攤。',
    ],
    next: [
      'Does one purchasing desk approve both CR-V hand tools and 304SS fasteners, and can you receive a 500-set trial on FOB terms?',
      '鉻釩鋼手工具與 304 不鏽鋼螺絲是否由同一位採購核准？首批 500 組試單能否以 FOB 條件切入？',
    ],
  },
  'hw-b4': {
    type: 'wholesaler',
    size: '50–249',
    channel: ['Regional wholesaler', '區域五金批發'],
    inbox: 'imports',
    refs: ['catalogue'],
    title: ['Great Lakes trade depot', '五大湖批發通路'],
    observation: [
      'US Great Lakes hardware depot (~16 containers/yr, 90-day cycle). Self-reported 45% China mainland share is flat with medium price tolerance. Switching urgency and DDP margin headroom are unverified.',
      '美國五大湖區五金批發（預估年採購 16 櫃、約 90 天返單）。自中國大陸進口占比約 45% 且持平，價格容忍度中等；轉單急迫性與 DDP 讓利空間待查。',
    ],
    use: [
      'Viable when buyer covers import duty (FOB / 0% seller share). Medium price tolerance leaves thin buffer if seller absorbs 50% duty.',
      '在買方自理進口關稅（FOB／賣方 0% 分攤）時具開發條件；價格容忍度偏中，若要求賣方分攤一半關稅，讓利緩衝偏薄。',
    ],
    next: [
      'Are you quoting US warehouse delivery (DDP) or comparing Taiwan FOB quotes directly against your current suppliers?',
      '你們比價時需要美國倉交貨（DDP），還是直接以台灣 FOB 報價與現有供應商對照？',
    ],
  },
  'hw-b5': {
    type: 'retailer',
    size: '250+',
    channel: ['National big-box chain', '全美大型量販通路'],
    inbox: null,
    refs: ['association'],
    title: ['National big-box (over cap)', '大型量販（超過承接量）'],
    observation: [
      'US nationwide big-box retail chain (~68 containers/yr vs 25-container SME cap) with low price tolerance. Exceeds small-factory volume and payment-term capacity; keep on watch list only unless reviewed by management.',
      '全美大型連鎖量販通路（預估年採購 68 櫃，超過中小廠 25 櫃上限），壓價力道高。量體與帳期風險超出承接門檻，不列優先推薦，須交負責人人工覆核。',
    ],
    use: [
      'Exceeds the 25-container SME annual cap (~68 containers/yr). Excluded from priority outreach unless volume, chargebacks and terms are reviewed.',
      '年採購量遠高於 25 櫃承接上限（約 68 櫃），且壓價風險高；未經負責人核准產能與扣款條款前，不列優先開發。',
    ],
    next: [
      'Do not pitch direct container volume yet. Verify whether a regional consolidator supplies this chain under separate terms.',
      '暫不直接報整櫃主力單。先核查是否須透過區域整合商供貨，並由負責人確認風險上限。',
    ],
  },
  'hw-b3': {
    type: 'distributor',
    size: '50–249',
    channel: ['Hardware distributor', '五金衛浴經銷'],
    inbox: 'buying',
    refs: ['catalogue'],
    title: ['Bath & plumbing distributor', '衛浴五金經銷（延伸品項）'],
    observation: [
      'US Southeast hardware distributor (~12 containers/yr, 75-day cycle). Matches extension SKUs (lead-free brass faucets and 304SS screws) in the Diagnostic Engine rather than socket wrench sets.',
      '美國東南部五金衛浴經銷商（預估年採購 12 櫃、約 75 天返單）。對應實戰診斷引擎中的延伸品項（無鉛水龍頭與 304 不鏽鋼螺絲），非套筒扳手主力買家。',
    ],
    use: [
      'Extension-SKU buyer for brass faucets and 304SS screws. Open the Diagnostic Engine to evaluate faucet or fastener margins separately.',
      '屬無鉛水龍頭與不鏽鋼螺絲的延伸品項買家，可進實戰診斷引擎分開試算對應 SKU。',
    ],
    next: [
      'Besides plumbing fixtures and 304SS screws, does your hardware desk also source CR-V mechanic hand-tool sets?',
      '除衛浴水龍頭與 304 不鏽鋼螺絲外，貴公司五金部門是否也採購鉻釩鋼手工具套組？',
    ],
  },
  'hw-b6': {
    type: 'contractor',
    size: '1–49',
    channel: ['Pro contractor supply', '專業承包商通路'],
    inbox: null,
    refs: ['fair'],
    title: ['Builders fastener supply', '建材扣件通路（延伸品項）'],
    observation: [
      'US Southwest builders hardware supplier (~6 containers/yr, 120-day cycle). China mainland share (22%) is rising; carries 304SS screws rather than socket wrench sets.',
      '美國西南部建材五金通路（預估年採購 6 櫃、約 120 天返單）。自中國大陸進口占比（22%）仍在上行，品類偏不鏽鋼螺絲，轉單動機較弱。',
    ],
    use: [
      'Low switching signal and focused on fasteners. Keep as secondary backup lead for 304SS screws in the Diagnostic Engine.',
      '轉單訊號偏弱且品類偏扣件，先列為診斷引擎中不鏽鋼螺絲品項的次要備援線索。',
    ],
    next: [
      'Do you experience seasonal shortages on 304SS contractor screws where a Taiwan backup supplier could cover urgent lots?',
      '304 不鏽鋼工程螺絲在旺季是否曾有缺貨，需要台灣備援廠承接急單補貨？',
    ],
  },
}

const sourceLabels = {
  catalogue: ['Product catalogue', '產品目錄'],
  association: ['Trade directory', '同業名錄'],
  fair: ['Exhibitor list', '展商清單'],
}

export const toolsMarket = {
  id: 'tools-us',
  country: ['United States', '美國'],
  aliases: ['US', 'USA', 'United States of America', '美國市場'],
  product: ['Taiwan-made Tools', 'MIT 五金工具'],
  synonyms: [
    'socket wrench', 'socket wrench set', 'hand tools', 'hardware tools', 'CR-V', 'MIT', 'Made in Taiwan',
    '套筒扳手', '套筒扳手組', '手工具', '五金工具', '台灣五金', '台灣製造',
  ],
  who: [
    'Who buys: US regional tool wholesalers and pro-contractor distributors. Check duty sharing, importer of record and annual volume fit.',
    '誰會買：美國區域五金批發與專業承包商通路。先核關稅分攤、進口商身分與年採購量上限。',
  ],
  niche: ['42-pc CR-V socket wrench sets', '42 件鉻釩鋼套筒扳手組'],
  adjacent: ['304SS screws & brass faucets', '不鏽鋼螺絲與無鉛水龍頭'],
  entry: [
    'Confirm US importer of record, duty sharing and MIT origin documents before quoting DDP.',
    '報 DDP 前先核美國進口商身分、關稅分攤與台灣製造（Made in Taiwan，MIT）產地文件。',
  ],
}

export const toolsRecords = MOCK_BUYERS.map((buyer) => {
  const meta = channelMeta[buyer.buyerId]
  const domain = buyer.companyAlias.toLowerCase().replace(/[^a-z0-9]/g, '') + '.example'
  const isCore = buyer.skuTags.includes('socket-wrench-set')
  return {
    id: buyer.buyerId,
    name: buyer.companyAlias,
    domain,
    country: toolsMarket.country,
    aliases: toolsMarket.aliases,
    categories: isCore
      ? [toolsMarket.product, toolsMarket.niche]
      : [toolsMarket.adjacent],
    type: meta.type,
    observation: meta.observation,
    size: meta.size,
    channel: meta.channel,
    signal: buyer.channelRole === 'national_big_box' ? 0.4 : isCore ? (buyer.chinaImportTrend === 'declining' ? 1 : 0.6) : 0.4,
    core: isCore,
    tags: [...toolsMarket.product, ...toolsMarket.synonyms],
    contact: meta.inbox ? `${meta.inbox}@${domain}` : null,
    entry: meta.next,
    evidence: meta.refs.map((k) => ({ label: sourceLabels[k], ref: `${domain}/${k}` })),
  }
})

// The four buyers carrying 42-pc CR-V socket wrench sets (hw-b1, hw-b2, hw-b4, hw-b5).
// hw-b3 and hw-b6 carry extension SKUs (screws/faucets) and stay visible in the list as related leads.
export function compareTools(offer = TOOLS_DEFAULTS) {
  const evaluated = evaluateToolsOffer(offer)
  if (!evaluated) return null
  const { active, scoring, thresholds, input } = evaluated
  const belowFloor = active.adjustedContributionRatePct < thresholds.minContributionRatePct
  const scoreMap = new Map(scoring.map((r) => [r.buyerId, r]))
  const wrenchBuyers = MOCK_BUYERS.filter((b) => b.skuTags.includes('socket-wrench-set'))

  return wrenchBuyers
    .map((buyer) => {
      const meta = channelMeta[buyer.buyerId]
      const scored = scoreMap.get(buyer.buyerId)
      const gaps = []
      if (scored?.whaleWarning || scored?.overCapacityCap) gaps.push('capacity')
      if (belowFloor) gaps.push('margin')
      else if (buyer.priceTolerance === 'medium' && input.sellerDutySharePct >= 50) gaps.push('dutyShare')
      return {
        id: 'tools-' + buyer.buyerId,
        buyer: buyer.buyerId,
        company: buyer.companyAlias,
        region: [buyer.region, buyer.regionZh],
        containers: buyer.estAnnualContainers,
        maxContainers: thresholds.maxAnnualContainers,
        chinaSharePct: buyer.chinaImportSharePct,
        chinaTrend: buyer.chinaImportTrend,
        score: scored?.totalScore ?? null,
        whaleWarning: Boolean(scored?.whaleWarning),
        title: meta.title,
        observation: meta.observation,
        use: meta.use,
        next: meta.next,
        gaps,
        contributionPct: active.adjustedContributionRatePct,
        minFloorPct: thresholds.minContributionRatePct,
        sellerDutySharePct: input.sellerDutySharePct,
        fxRateTwdPerUsd: input.fxRateTwdPerUsd,
      }
    })
    .sort((a, b) => a.gaps.length - b.gaps.length || (b.score ?? -1) - (a.score ?? -1))
}

export { VALID_SHARES, VALID_FX }
