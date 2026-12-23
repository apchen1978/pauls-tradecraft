// TradeRadar 3-Tier Live Discovery Engine (v2)
// Tier 1 (Default, zero key): Plain-language buyer-search prompt ready to paste into ChatGPT / Gemini / DeepSeek.
// Tier 2 (Optional BYOK): Direct browser-to-Google Gemini + Google Search Grounding (key stays in RAM only).
// Tier 3 (Collapsed for teams/devs): Multi-provider (Gemini / OpenAI / Claude / DeepSeek) architecture & JSON brief.
import { anatomyPromptSchema, IDENTIFIED_STATES, ROLE_STATUS, SOURCING_TAGS } from './anatomy.js?v=2'

const esc = value => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')

const MULTI_PART_TLDS = new Set([
  'co.uk', 'org.uk', 'gov.uk', 'ac.uk',
  'com.au', 'net.au', 'org.au', 'gov.au',
  'com.tw', 'org.tw', 'net.tw', 'gov.tw',
  'co.jp', 'ne.jp', 'or.jp', 'go.jp',
  'com.sg', 'com.my', 'com.hk', 'com.cn', 'com.br', 'co.nz', 'co.kr', 'co.in', 'co.za', 'co.ae',
])

export function sourceHostKey(raw) {
  const url = safeHttpUrl(raw)
  if (!url) return ''
  try {
    const host = new URL(url).hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '')
    const parts = host.split('.').filter(Boolean)
    if (parts.length <= 2) return host
    const lastTwo = parts.slice(-2).join('.')
    if (MULTI_PART_TLDS.has(lastTwo) && parts.length >= 3) {
      return parts.slice(-3).join('.')
    }
    return lastTwo
  } catch {
    return ''
  }
}

export function countIndependentSources(urls) {
  const hosts = new Set()
  for (const raw of Array.isArray(urls) ? urls : []) {
    const key = sourceHostKey(raw)
    if (key) hosts.add(key)
  }
  return hosts.size
}

const PLACEHOLDER_EVIDENCE = new Set([
  'unknown', 'n/a', 'na', 'none', 'nil', 'null', 'undefined', 'tbd', 'tbc',
  'pending', 'unverified', 'no info', 'no information', 'no data', 'no evidence',
  'not found', 'not available', 'not disclosed', 'not specified', 'not verified',
  '未知', '待查', '待核', '待確認', '無', '無資訊', '無資料', '無證據',
  '未提供', '未揭露', '未證實', '未查證', '不清楚', '不確定', '不詳', '暫無', '沒有', '查無',
])

const NON_EVIDENCE_CLAIM_RE = new RegExp([
  // English unknowns, negations, disclaimers, and hedging
  '\\b(?:unknown|unverified|unconfirmed|unclear|tbd|tbc|pending|n\\/a|none|nil|null|undefined)\\b',
  '\\b(?:not|never|cannot|can\'t|unable\\s+to)\\s+(?:be\\s+)?(?:confirmed|verified|determined|clear|stated|specified|disclosed|mentioned|available|found|known|supported|proven|evidenced|establish(?:ed)?)\\b',
  '\\bno\\s+(?:clear\\s+|public\\s+|direct\\s+|verified\\s+|official\\s+|explicit\\s+)?(?:evidence|confirmation|proof|mention|information|info|data|record|indication|source|disclosure)\\b',
  '\\b(?:may|might|could|possibly|presumably|probably|appears?\\s+to|seems?\\s+to)\\b',
  // Traditional/Simplified Chinese unknowns, negations, disclaimers, and hedging
  '(?:未知|待查|待核|待確認|不詳|不清楚|不確定|暫無|沒有|查無)',
  '(?:無法|無從|難以|不能|並未|尚未|未曾|沒有)(?:確認|判定|判斷|查證|核實|證明|證實|明確|說明|揭露|提及|提供|找到)',
  '(?:未|不)(?:確認|證實|核實|明確|明|揭露|提及|說明|提供|公開|成立)',
  '(?:無|缺乏|缺少)(?:證據|依據|明確|公開|資訊|資料|說明|紀錄)',
  '(?:仍待|須人工|需人工|請人工|待人工|可能|推測|疑似|似乎|大概)',
].join('|'), 'i')

export function hasSubstantiveEvidence(raw) {
  const s = String(raw ?? '').trim()
  if (!s) return false
  const stripped = s.replace(/[\s\-–—_.,;:!?/\\'"()\[\]{}。，、；：！？（）「」『』]/g, '').toLowerCase()
  if (!stripped || stripped.length < 2) return false
  const normalized = s.toLowerCase().replace(/\s+/g, ' ').replace(/[。.!！?？]+$/g, '').trim()
  if (PLACEHOLDER_EVIDENCE.has(normalized) || PLACEHOLDER_EVIDENCE.has(stripped)) return false
  // Short ASCII tokens without substantive detail (e.g., "yes", "ok", "no") are not verifiable evidence.
  if (/^[a-z0-9]+$/.test(stripped) && stripped.length < 4) return false
  // Reject unknown, negated, disclaimer, or hedged sentences as supporting evidence.
  if (NON_EVIDENCE_CLAIM_RE.test(s)) return false
  return true
}

const REQUIRED_UNKNOWN_CHECKS = Object.freeze([
  { zh: 'MOQ（起訂量）', en: 'MOQ' },
  { zh: '採購權限', en: 'buying authority' },
  { zh: '買斷與否', en: 'title transfer' },
  { zh: '官方授權', en: 'official authorization' },
  { zh: '更換供應商意願', en: 'switching intent' },
])

function splitUnknownItems(input) {
  const list = Array.isArray(input) ? input : [input]
  const out = []
  for (const entry of list) {
    if (entry === null || entry === undefined) continue
    for (const part of String(entry).split(/[；;。\n]+/)) {
      const clean = part.trim()
      if (clean) out.push(clean)
    }
  }
  return out
}

export function mergeUnknowns(rawUnknowns, rawOpenUnknowns = '', zh = true) {
  const required = REQUIRED_UNKNOWN_CHECKS.map(r => (zh ? r.zh : r.en))
  const requiredKeys = new Set(required.map(r => r.toLowerCase()))
  const seen = new Set()
  const notes = []

  for (const item of [...splitUnknownItems(rawUnknowns), ...splitUnknownItems(rawOpenUnknowns)]) {
    const key = item.toLowerCase().replace(/\s+/g, ' ')
    if (seen.has(key) || requiredKeys.has(key)) continue
    seen.add(key)
    notes.push(item)
  }

  const sep = zh ? '；' : '; '
  const reqText = required.join(sep)
  const noteText = notes.join(sep)
  const combined = noteText
    ? (zh ? `必查：${reqText}｜補充：${noteText}` : `Mandatory checks: ${reqText} | Notes: ${noteText}`)
    : (zh ? `必查：${reqText}` : `Mandatory checks: ${reqText}`)

  return { required, notes, noteText, combined }
}

const SOURCING_EVIDENCE_RE = {
  oem_private_label: /\boem\b|\bodm\b|private\s*label|contract\s*manufactur|outsourc|貼牌|代工|委外/i,
  maker_buyer: /external\s*sourc|third[-\s]*party\s*purchas|supplier\s*portal|procure|外購|對外採購|供應商入口|招標/i,
  off_price_closeout: /closeout|overstock|surplus|liquidat|discontinued|end[-\s]*of[-\s]*life|清倉|尾貨|淘汰|剩餘庫存|過季/i,
}

const AUTH_CLAIM_RE = /authorized|exclusive|official\s+agent|master\s+distributor|授權|獨家|總代理/i
const OEM_CLAIM_RE = /\boem\b|\bodm\b|private\s*label|貼牌|代工/i
const REEXPORT_CLAIM_RE = /re-?export|entrep[oô]t|轉口/i
const TITLE_CLAIM_RE = /take[s]?\s*title|買斷/i
const AFFIRMATIVE_ROLE_RE = /authorized|exclusive|official\s+agent|master\s+distributor|oem|private\s+label|re-?export|entrep[oô]t|授權|獨家|總代理|買斷|貼牌|轉口/i

const LIVE_IDENTIFIED_LABELS = {
  Y: ['Identified', '已識別'],
  PARTIAL: ['Partial match', '部分吻合'],
  NOT_IDENTIFIED_THIS_ROUND: ['Not identified this round', '本輪未識別'],
  REFUTED: ['Refuted', '已反證'],
}

const LIVE_ROLE_LABELS = {
  TYPED: ['Multi-domain clue (unverified)', '多網域初判（待核實）'],
  NEEDS_HUMAN: ['Pending candidate (human check)', '待查候選（待人工確認）'],
  UNKNOWN: ['Role unknown', '角色未知'],
}

const LIVE_ENGINE_LABELS = {
  channel_led: ['Stock-and-resell clue', '通路補貨線索'],
  project_led: ['Project / spec-led clue', '專案規格線索'],
  hybrid: ['Hybrid / dual-track clue', '雙軌並行線索'],
  unknown: ['Driver unverified', '驅動待核'],
}

export function formatLiveStatus(item, zh = true) {
  const i = zh ? 1 : 0
  const identified = (LIVE_IDENTIFIED_LABELS[item?.identified] ?? LIVE_IDENTIFIED_LABELS.PARTIAL)[i]
  const role = (LIVE_ROLE_LABELS[item?.roleStatus] ?? LIVE_ROLE_LABELS.NEEDS_HUMAN)[i]
  const title = item?.takesTitle === true
    ? (zh ? '推測買斷（待核）' : 'Title inferred (verify)')
    : item?.takesTitle === false
      ? (zh ? '推測不買斷（待核）' : 'No title inferred (verify)')
      : (zh ? '買斷待核' : 'Title unverified')
  const reexport = item?.reexportHub === 'yes'
    ? (zh ? '推測轉口（待核）' : 'Re-export inferred (verify)')
    : item?.reexportHub === 'no'
      ? (zh ? '推測非轉口（待核）' : 'Non-re-export inferred (verify)')
      : (zh ? '轉口待核' : 'Re-export unverified')
  const engine = (LIVE_ENGINE_LABELS[item?.demandEngine] ?? LIVE_ENGINE_LABELS.unknown)[i]
  const tags = (Array.isArray(item?.sourcingTags) ? item.sourcingTags : [])
    .map(t => SOURCING_TAGS[t]?.[i])
    .filter(Boolean)
  const tagText = tags.length ? tags.join(zh ? '、' : ', ') : (zh ? '無公開訊號' : 'None observed')
  return { identified, role, title, reexport, engine, tagText }
}

const VALID_DEMAND_ENGINES = new Set(['channel_led', 'project_led', 'hybrid', 'unknown'])
const VALID_IDENTIFIED = new Set(Object.keys(IDENTIFIED_STATES))
const VALID_ROLE_STATUS = new Set(Object.keys(ROLE_STATUS))
const VALID_SOURCING_TAGS = new Set(Object.keys(SOURCING_TAGS))

const safeHttpUrl = raw => {
  const s = String(raw ?? '').trim()
  if (!/^https?:\/\//i.test(s)) return ''
  try {
    const u = new URL(s)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : ''
  } catch {
    return ''
  }
}

const csvCell = value => {
  let s = String(value ?? '').replace(/\r?\n/g, ' ').trim()
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
  return `"${s.replaceAll('"', '""')}"`
}

export const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent'

export const PROVIDERS = Object.freeze([
  {
    id: 'gemini',
    name: 'Gemini API + Google Search',
    envVar: 'GEMINI_API_KEY',
    modelHint: 'gemini-3.5-flash-lite / gemini-3.8-flash',
    searchTool: 'google_search (Search Grounding)',
    noteZh: '直接啟用內建 Google Search Grounding，邊搜尋真實企業官網與展商頁、邊按下方 JSON 格式整理來源網址與待查項。',
    noteEn: 'Enable built-in Google Search Grounding to fetch live company websites and trade directories while outputting structured source URLs.',
  },
  {
    id: 'openai',
    name: 'OpenAI API + Web Search',
    envVar: 'OPENAI_API_KEY',
    modelHint: 'OpenAI Responses API',
    searchTool: 'web_search_preview + Structured Outputs',
    noteZh: '透過 Responses API 掛載 Web Search 與 Structured Outputs，強制每家候選公司附上至少兩個獨立來源網址才進短名單。',
    noteEn: 'Use the Responses API with Web Search and Structured Outputs to require two independent source URLs per shortlisted company.',
  },
  {
    id: 'claude',
    name: 'Claude API + Search / MCP',
    envVar: 'ANTHROPIC_API_KEY',
    modelHint: 'claude-sonnet-5-5 / claude-opus-5-5',
    searchTool: 'web_search tool or Trade Directory MCP',
    noteZh: '搭配內建 Web Search 工具或公司內部展商／海關名錄 MCP，將初篩名單交由同一套證據分級與人工審核門檻過濾。',
    noteEn: 'Pair Claude with built-in web search or an internal directory/customs MCP server, then apply the same evidence gates before outreach.',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek API + Search / MCP',
    envVar: 'DEEPSEEK_API_KEY',
    modelHint: 'deepseek-chat / deepseek-reasoner (OpenAI-compatible)',
    searchTool: 'Web Search API (Tavily/Brave) or Trade Directory MCP',
    noteZh: '相容 OpenAI SDK 格式且批量篩選成本低；外掛即時網路搜尋（Tavily／Brave）或展商名錄 MCP 後，適合大批量初篩，再交由人工核實採購權。',
    noteEn: 'OpenAI-compatible SDK with low batch-screening cost; pair with live web search (Tavily/Brave) or a directory MCP server for high-volume screening before human review.',
  },
])

const LENS_LABELS = {
  balanced: ['Balanced fit & evidence', '均衡考量（適配＋證據）'],
  evidence: ['Evidence-first (2+ sources required)', '證據優先（須雙來源佐證）'],
  channel: ['Channel-first (target buyer type)', '通路優先（鎖定目標買方類型）'],
}

export function buildChatPrompt({
  product = '',
  country = '',
  buyerType = '',
  strict = false,
  lens = 'balanced',
  mustInclude = '',
  exclude = '',
  trialAssumption = '',
  zh = true,
} = {}) {
  const prod = String(product || '').trim() || (zh ? '你的產品' : 'your product')
  const mkt = String(country || '').trim() || (zh ? '目標市場' : 'target country')
  const role = String(buyerType || '').trim() || (zh ? '進口商／經銷商／品牌通路' : 'importers, distributors, or retail buyers')
  const lensText = (LENS_LABELS[lens] ?? LENS_LABELS.balanced)[zh ? 1 : 0]
  const trial = String(trialAssumption || '').trim()

  if (zh) {
    return [
      `請開啟「連網搜尋」，幫我找出最多 8–10 家可能採購【${prod}】的【${mkt}】真實企業候選名單（優先找：${role}${strict ? '，限定此類型' : ''}；查不到不用硬湊）。`,
      ...(mustInclude ? [`必須相關關鍵字：${mustInclude}`] : []),
      ...(exclude ? [`請排除：${exclude}`] : []),
      `排序優先順序：${lensText}。`,
      ...(trial ? [`供貨／試單假設：${trial}`] : []),
      '',
      '先查官網品項、展商名錄及原廠經銷網絡。不要湊數。符合通路但規格不同，保留為待查線索。',
      '1. 只列你能查到真實官網或公開名錄網址的公司，不要憑空編造公司名稱或聯絡信箱；查不到不等於公司不存在，請標「本輪未識別（NOT_IDENTIFIED_THIS_ROUND）」。同一網站的不同頁面只算 1 個來源；不同網域數僅為初步來源數量（不代表已完成來源獨立性與內容查核）。',
      '2. 僅輸出純文字，以 | 分隔九欄，無表頭、無個人資料；欄位內勿用 | 或 ｜（改用；）。每條證據一行，找不到可回零家。公司名稱 | 市場 | 官網 HTTPS 網址 | 通路角色（推測） | 一項可核對線索（須標明入口方向：收供應商提案／招下游買家／一般聯絡／待查，並附原頁依據） | 支持這項線索的 HTTPS 原頁 | 來源日期或未知 | 待核缺口（含買斷狀態） | 第一問。',
      '3. 把「有賣同類產品」、「找得到供應商提案入口」與「已確認能採購」三件事分開列，彼此不得互相升級；例如批發／代理招募頁（招下游買家）或一般聯絡表單，不得寫成「收供應商提案」，有賣同類產品也不代表已確認能採購。',
      '4. 清楚區分「已證實事實（如上市資訊、官方 dealer 頁）」「合理推測」與「待人工確認」；五項必查事項：起訂量（MOQ）、採購權限、買斷與否、官方授權、更換供應商意願（以及議價權、備庫存、選品責任、帳期與墊款）一律標記「待人工確認」。',
      '5. 針對每家公司「缺失的那一軸」，寫 1 句寄樣或報價前最該先問清楚的問題（已證實項目不要重複提問）。',
    ].join('\n')
  }

  return [
    `Please turn on Web Search and find up to 8–10 real companies in [${mkt}] that could source [${prod}] (focus on: ${role}${strict ? ', strict match' : ''}; do not pad if fewer qualify).`,
    ...(mustInclude ? [`Must include terms: ${mustInclude}`] : []),
    ...(exclude ? [`Exclude: ${exclude}`] : []),
    `Ranking priority: ${lensText}.`,
    ...(trial ? [`Trial / supply assumption: ${trial}`] : []),
    '',
    'Follow these 5 strict verification rules:',
    '1. List only real companies with a live website or public directory URL—never invent names or emails. Missing results do not prove a company does not exist; mark "NOT_IDENTIFIED_THIS_ROUND." Multiple pages on the same website count as 1 source; distinct domain count is only a preliminary indicator (not verified independence or content review).',
    '2. Return plain text with exactly nine pipe-separated fields per evidence row (never use | or ｜ inside a field; use semicolons instead). No heading or personal data. Zero results acceptable. Company | Market | Official HTTPS website | Proposed role | One verifiable clue (label contact entry: Accepts supplier proposals / Recruiting downstream buyers / General contact / Unverified, with original-page evidence) | Supporting HTTPS page | Source date or unknown | Gap including title status | First question.',
    '3. Keep these three facts separate and never upgrade one into another: (a) carries similar products, (b) has a supplier-proposal entry, and (c) confirmed buying authority. Do not label a page recruiting downstream buyers/dealers or a general contact form as "Accepts supplier proposals," and do not treat carrying similar products as confirmed buying authority.',
    '4. Clearly separate confirmed facts (e.g., listing status, official dealer locator), reasonable inferences, and unknowns; mark all 5 mandatory checks—MOQ, buying authority, title transfer, official authorization, and switching intent—plus channel power, stocking, assortment curation, trade credit, and advance financing as "Unknown — ask a human."',
    '5. For each company, write one concise qualifying question targeting its missing axis before quoting or shipping samples (do not re-ask already confirmed facts).',
  ].join('\n')
}

export function buildLiveSearchBrief({
  query = {},
  lens = 'balanced',
  shownProduct = '',
  shownCountry = '',
  buyerTypeLabel = '',
  trialAssumption = '',
  providerId = 'gemini',
  zh = true,
} = {}) {
  const provider = PROVIDERS.find(p => p.id === providerId) ?? PROVIDERS[0]
  const product = String(shownProduct || query.product || '').trim() || (zh ? '未指定產品' : 'Unspecified product')
  const country = String(shownCountry || query.country || '').trim() || (zh ? '不限國家' : 'Any target market')
  const buyerType = String(buyerTypeLabel || query.type || '').trim() || (zh ? '不限客戶類型' : 'Any buyer type')
  const limit = Math.max(10, Math.min(100, Number(query.limit) || 30))
  const mustInclude = String(query.extra || '').trim()
  const exclude = String(query.exclude || '').trim()
  const trial = String(trialAssumption || '').trim()

  const promptText = buildChatPrompt({
    product,
    country,
    buyerType,
    strict: Boolean(query.strict),
    lens,
    mustInclude,
    exclude,
    trialAssumption: trial,
    zh,
  })

  const jsonSpec = {
    schemaVersion: 'trade-radar.live-brief.v2',
    mode: 'byok-private-deployment',
    securityNote: 'For team deployments, store API keys only in backend or local environment variables. In single-user browser BYOK mode (Gemini), the key stays in volatile memory only.',
    provider: {
      id: provider.id,
      name: provider.name,
      envVar: provider.envVar,
      modelHint: provider.modelHint,
      searchTool: provider.searchTool,
    },
    criteria: {
      product,
      country,
      buyerType,
      strictBuyerType: Boolean(query.strict),
      priorityLens: lens,
      mustInclude: mustInclude || null,
      exclude: exclude || null,
      trialAssumption: trial || null,
      targetBatchSize: limit,
    },
    buyerAnatomyFramework: anatomyPromptSchema(),
    outputFields: [
      'company', 'country', 'identified', 'roleStatus', 'channelType',
      'takesTitle', 'titleStatus', 'reexportHub', 'demandEngine', 'sourcingTags',
      'modelClues', 'modelCluesRaw', 'website', 'sourceUrls', 'independentSourceCount',
      'confidenceTier', 'evidence', 'requiredChecks', 'additionalUnknowns', 'unknowns', 'firstQuestion',
    ],
    guardrails: {
      requireLiveSearchGrounding: true,
      minIndependentSourcesForTierA: 2,
      sameSitePagesCountAsOneSource: true,
      distinctDomainsOnlyPreliminary: true,
      ignoreSelfReportedTier: true,
      moqRequiresHumanVerification: true,
      defaultBuyingIntent: 'unknown',
      defaultTakesTitle: 'unknown',
      neverInferReexportFromCityOrShowroom: true,
      autoOutreachAllowed: false,
    },
    prompt: promptText,
  }

  return { provider, promptText, jsonSpec }
}

export function parseLiveGeminiPayload(payload, zh = true) {
  const candidate = payload?.candidates?.[0]
  const parts = candidate?.content?.parts || []
  const rawText = parts.map(p => p?.text || '').join('\n').trim()
  const chunks = candidate?.groundingMetadata?.groundingChunks || []
  const groundingUrls = chunks
    .map(c => ({ title: String(c?.web?.title || '').trim(), url: safeHttpUrl(c?.web?.uri) }))
    .filter(c => c.url)

  // Extract JSON block if present
  let jsonCandidate = rawText
  const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fenced) jsonCandidate = fenced[1].trim()
  else {
    const start = rawText.indexOf('[')
    const end = rawText.lastIndexOf(']')
    if (start !== -1 && end > start) jsonCandidate = rawText.slice(start, end + 1)
  }

  let parsed = null
  try {
    const obj = JSON.parse(jsonCandidate)
    parsed = Array.isArray(obj) ? obj : (Array.isArray(obj?.companies) ? obj.companies : null)
  } catch {
    parsed = null
  }

  if (!parsed || !parsed.length) {
    return { items: [], groundingUrls, rawFallback: rawText }
  }

  const items = parsed
    .filter(x => x && typeof x === 'object' && String(x.company || x.name || '').trim())
    .slice(0, 12)
    .map(x => {
      const website = safeHttpUrl(x.website || x.url)
      const extraUrls = (Array.isArray(x.sourceUrls) ? x.sourceUrls : [])
        .map(safeHttpUrl)
        .filter(Boolean)
      const uniqueUrls = [...new Set([website, ...extraUrls].filter(Boolean))]
      const rawIdentified = String(x.identified || '').trim().toUpperCase()
      let identified
      if (rawIdentified === 'REFUTED') {
        // Never upgrade a refuted entity even if URLs are present.
        identified = 'REFUTED'
      } else if (rawIdentified === 'NOT_IDENTIFIED_THIS_ROUND') {
        // Never upgrade an unidentified entity solely because URLs were attached.
        identified = 'NOT_IDENTIFIED_THIS_ROUND'
      } else if (uniqueUrls.length === 0) {
        identified = 'NOT_IDENTIFIED_THIS_ROUND'
      } else if (VALID_IDENTIFIED.has(rawIdentified)) {
        identified = rawIdentified
      } else {
        identified = 'PARTIAL'
      }

      const unverifiedOrRefuted = uniqueUrls.length === 0 || identified === 'NOT_IDENTIFIED_THIS_ROUND' || identified === 'REFUTED'

      // Never trust a model's self-reported Tier A. Compute tier strictly from distinct root domains,
      // and never assign Tier A to unidentified or refuted records.
      const independentSourceCount = countIndependentSources(uniqueUrls)
      const tier = unverifiedOrRefuted
        ? 'C'
        : (independentSourceCount >= 2 ? 'A' : independentSourceCount === 1 ? 'B' : 'C')

      const rawRoleEvidence = String(x.roleEvidence || x.authorizationEvidence || '').trim()
      const rawSourcingEvidence = String(x.sourcingEvidence || '').trim()
      const rawTitleEvidence = String(x.titleEvidence || '').trim()
      const rawReexportEvidence = String(x.reexportEvidence || '').trim()
      const rawObservedEvidence = String(x.evidence || (Array.isArray(x.productEvidence) ? x.productEvidence.join('；') : '') || '').trim()
      const rawChannelType = String(x.channelType || x.tradePosition || x.type || '').trim()
      const rawEngine = String(x.demandEngine || '').trim().toLowerCase()
      const rawTags = Array.isArray(x.sourcingTags)
        ? x.sourcingTags
        : (typeof x.sourcingTags === 'string' && x.sourcingTags.trim() ? x.sourcingTags.split(/[,，;；·]+/) : [])
      const cleanModelTags = [...new Set(rawTags.map(t => String(t).trim()).filter(t => VALID_SOURCING_TAGS.has(t)))]
      const rawTitle = x.takesTitle
      const hasBoolTitle = rawTitle === true || rawTitle === false || rawTitle === 'true' || rawTitle === 'false'
      const rawReexport = String(x.reexportHub || '').trim().toLowerCase()

      // Do NOT auto-validate model claims or evidence text via keyword/regex matching.
      // Until a human reviews the linked source, official structured fields stay unverified/pending,
      // and any model assertions + quoted text are recorded separately as "Model clue (unverified)".
      const roleStatus = unverifiedOrRefuted ? 'UNKNOWN' : 'NEEDS_HUMAN'
      const takesTitle = 'unknown'
      const titleStatus = 'unknown'
      const reexportHub = 'unknown'
      const demandEngine = 'unknown'
      const sourcingTags = []

      let channelType
      if (unverifiedOrRefuted && (!rawChannelType || AFFIRMATIVE_ROLE_RE.test(rawChannelType))) {
        channelType = identified === 'REFUTED'
          ? (zh ? '已反證（不列買家）' : 'Refuted (not a buyer)')
          : (zh ? '待確認（未識別）' : 'Unverified (not identified)')
      } else if (!rawChannelType) {
        channelType = zh ? '待查候選' : 'Pending candidate'
      } else if (AUTH_CLAIM_RE.test(rawChannelType)) {
        channelType = zh ? '待查候選（授權待核）' : 'Pending candidate (authorization unverified)'
      } else if (OEM_CLAIM_RE.test(rawChannelType)) {
        channelType = zh ? '待查候選（OEM／貼牌待核）' : 'Pending candidate (OEM unverified)'
      } else if (REEXPORT_CLAIM_RE.test(rawChannelType)) {
        channelType = zh ? '待查候選（轉口待核）' : 'Pending candidate (re-export unverified)'
      } else if (TITLE_CLAIM_RE.test(rawChannelType)) {
        channelType = zh ? '待查候選（買斷待核）' : 'Pending candidate (title unverified)'
      } else {
        channelType = rawChannelType
      }

      const clueParts = []
      if (rawChannelType && rawChannelType !== channelType) {
        clueParts.push(zh ? `角色主張：${rawChannelType}` : `Role claim: ${rawChannelType}`)
      }
      if (rawRoleEvidence) {
        clueParts.push(zh ? `授權／角色附文：${rawRoleEvidence}` : `Role/auth note: ${rawRoleEvidence}`)
      }
      if (hasBoolTitle || rawTitleEvidence) {
        const val = hasBoolTitle ? String(rawTitle === true || rawTitle === 'true') : 'unspecified'
        clueParts.push(zh
          ? `買斷主張：${hasBoolTitle ? (val === 'true' ? '買斷' : '不買斷') : '未指明'}${rawTitleEvidence ? `（${rawTitleEvidence}）` : ''}`
          : `Title claim: ${val}${rawTitleEvidence ? ` (${rawTitleEvidence})` : ''}`)
      }
      if (['yes', 'no'].includes(rawReexport) || rawReexportEvidence) {
        const val = ['yes', 'no'].includes(rawReexport) ? rawReexport : 'unspecified'
        clueParts.push(zh
          ? `轉口主張：${val === 'yes' ? '轉口' : val === 'no' ? '非轉口' : '未指明'}${rawReexportEvidence ? `（${rawReexportEvidence}）` : ''}`
          : `Re-export claim: ${val}${rawReexportEvidence ? ` (${rawReexportEvidence})` : ''}`)
      }
      if (cleanModelTags.length || rawSourcingEvidence) {
        const tagText = cleanModelTags.map(t => SOURCING_TAGS[t][zh ? 1 : 0]).join(zh ? '、' : ', ')
        clueParts.push(zh
          ? `策略主張：${tagText || '未指明'}${rawSourcingEvidence ? `（${rawSourcingEvidence}）` : ''}`
          : `Sourcing claim: ${tagText || 'unspecified'}${rawSourcingEvidence ? ` (${rawSourcingEvidence})` : ''}`)
      }
      if (VALID_DEMAND_ENGINES.has(rawEngine) && rawEngine !== 'unknown') {
        clueParts.push(zh
          ? `需求主張：${LIVE_ENGINE_LABELS[rawEngine][1]}`
          : `Demand claim: ${LIVE_ENGINE_LABELS[rawEngine][0]}`)
      }
      const cluePrefix = zh ? '模型線索，未核對：' : 'Model clue (unverified): '
      const modelClues = clueParts.length ? cluePrefix + clueParts.join(zh ? '；' : '; ') : ''

      const modelCluesRaw = {
        channelTypeClaim: rawChannelType || null,
        roleEvidence: rawRoleEvidence || null,
        takesTitleClaim: hasBoolTitle ? (rawTitle === true || rawTitle === 'true') : null,
        titleEvidence: rawTitleEvidence || null,
        reexportHubClaim: ['yes', 'no'].includes(rawReexport) ? rawReexport : null,
        reexportEvidence: rawReexportEvidence || null,
        demandEngineClaim: VALID_DEMAND_ENGINES.has(rawEngine) && rawEngine !== 'unknown' ? rawEngine : null,
        sourcingTagsClaim: cleanModelTags,
        sourcingEvidence: rawSourcingEvidence || null,
      }

      const merged = mergeUnknowns(x.unknowns, x.openUnknowns, zh)

      return {
        company: String(x.company || x.name).trim(),
        country: String(x.country || '').trim(),
        identified,
        roleStatus,
        roleEvidence: '',
        channelType,
        takesTitle,
        titleStatus,
        titleEvidence: '',
        reexportHub,
        reexportEvidence: '',
        demandEngine,
        sourcingTags,
        sourcingEvidence: '',
        modelClues,
        modelCluesRaw,
        website,
        evidence: rawObservedEvidence,
        sourceUrls: uniqueUrls,
        independentSourceCount,
        tier,
        requiredChecks: merged.required,
        additionalUnknowns: merged.noteText,
        unknowns: merged.combined,
        firstQuestion: String(x.firstQuestion || '').trim(),
      }
    })

  return { items, groundingUrls, rawFallback: '' }
}

export async function runLiveGeminiSearch({ apiKey, product, country, buyerType, strict, lens, mustInclude, exclude, zh }) {
  const key = String(apiKey || '').trim()
  if (!key) {
    throw new Error(zh ? '請先貼上你的 Gemini API Key。' : 'Please paste your Gemini API key first.')
  }
  const prod = String(product || '').trim()
  const mkt = String(country || '').trim()
  if (!prod) {
    throw new Error(zh ? '請填寫想搜尋的產品名稱。' : 'Please enter a product keyword.')
  }

  const structuredPrompt = [
    `Use Google Search to find up to 10 real, verifiable B2B companies in "${mkt || 'global target market'}" that distribute, import, retail, or specify "${prod}".`,
    buyerType ? `Preferred buyer role: ${buyerType}${strict ? ' (strict match)' : ''}.` : '',
    mustInclude ? `Must relate to: ${mustInclude}.` : '',
    exclude ? `Exclude: ${exclude}.` : '',
    `Never pad the list. Search manufacturer directories, company product pages and trade show directories. Language for text fields: ${zh ? 'Traditional Chinese (繁體中文)' : 'English'}.`,
    'Rules: Never invent company names or emails. Only include companies grounded in real search results. Multiple pages on the same website count as 1 source; Tier A requires at least 2 independent domains/organizations. Never infer title ownership, official authorization, sub-distribution, OEM outsourcing, or re-export status from type, catalogue, city, or showroom count alone. Always mark MOQ, channel power, stocking, credit terms, buying authority, and intent as unverified.',
    'Return ONLY a valid JSON array (no extra prose) where each item has keys:',
    'company, country, identified ("Y"|"PARTIAL"|"NOT_IDENTIFIED_THIS_ROUND"|"REFUTED"), roleStatus ("TYPED"|"NEEDS_HUMAN"|"UNKNOWN"), channelType, takesTitle (true|false|"unknown"), titleStatus ("inferred"|"unknown"), titleEvidence, reexportHub ("yes"|"no"|"unknown"), reexportEvidence, demandEngine ("channel_led"|"project_led"|"hybrid"|"unknown"), sourcingTags (array), website, evidence, sourceUrls (array of https URLs), unknowns, firstQuestion.',
  ].filter(Boolean).join('\n')

  let res
  try {
    res = await fetch(GEMINI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: structuredPrompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.2 },
      }),
    })
  } catch {
    throw new Error(zh
      ? '無法連線至 Google Gemini API（可能為網路中斷或離線環境）。'
      : 'Could not reach Google Gemini API. Check your internet connection.')
  }

  if (!res.ok) {
    let detail = ''
    try {
      const errJson = await res.json()
      detail = errJson?.error?.message || ''
    } catch {}
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      throw new Error(zh
        ? `API Key 無效或權限不足（HTTP ${res.status}）。請確認已複製完整的 Google AI Studio 金鑰。`
        : `API key rejected (HTTP ${res.status}). Check that your Google AI Studio key is valid.`)
    }
    if (res.status === 429) {
      throw new Error(zh
        ? 'Google 沒有讓這把金鑰上網查（HTTP 429）。免費方案的金鑰不能用連網搜尋，要先在 Google 開通付費。不想開通，就用左邊的「複製貼回」。如果已經開通，等一分鐘再試。'
        : 'Google did not let this key search the web (HTTP 429). Free-plan keys cannot use web search until billing is turned on at Google. If you would rather not, use “Copy & paste”. If billing is on, wait a minute and try again.')
    }
    throw new Error(zh
      ? `Gemini 搜尋失敗（HTTP ${res.status}）${detail ? '：' + detail.slice(0, 120) : ''}`
      : `Gemini search failed (HTTP ${res.status})${detail ? ': ' + detail.slice(0, 120) : ''}`)
  }

  const data = await res.json()
  return parseLiveGeminiPayload(data, zh)
}

export function buildLiveCsv(items, zh = true) {
  const headers = zh
    ? ['公司名稱', '國家', '識別狀態', '角色判斷', '貨物流位置', '買斷狀態', '需求驅動', '策略標籤', '轉口狀態', '模型線索（未核對）', '初篩分級（僅供初步線索）', '不同網域數（初步）', '官網', '來源網址', '產品線索', '必查確認項（待人工確認）', '模型補充待查', '首次關鍵提問']
    : ['Company', 'Country', 'Identified', 'Role Status', 'Trade Position', 'Title Status', 'Demand Engine', 'Sourcing Tags', 'Re-export Hub', 'Model Clues (unverified)', 'Preliminary Tier (clue only)', 'Distinct Domains (preliminary)', 'Website', 'Source URLs', 'Observed Evidence', 'Mandatory Human Checks', 'Additional Unknowns', 'First Question']
  const rows = [
    headers.map(csvCell).join(','),
    ...items.map(it => {
      const label = formatLiveStatus(it, zh)
      const req = (Array.isArray(it.requiredChecks) && it.requiredChecks.length
        ? it.requiredChecks
        : REQUIRED_UNKNOWN_CHECKS.map(r => (zh ? r.zh : r.en))).join(zh ? '；' : '; ')
      const addl = it.additionalUnknowns !== undefined ? it.additionalUnknowns : (it.unknowns || '')
      return [
        it.company,
        it.country,
        label.identified,
        label.role,
        it.channelType,
        label.title,
        label.engine,
        label.tagText,
        label.reexport,
        it.modelClues || '',
        it.tier,
        String(it.independentSourceCount ?? countIndependentSources(it.sourceUrls)),
        it.website,
        (it.sourceUrls || []).join(' | '),
        it.evidence,
        req,
        addl,
        it.firstQuestion,
      ].map(csvCell).join(',')
    }),
  ]
  return '\uFEFF' + rows.join('\r\n')
}

export function renderLiveExpandCard(host, { shownProduct, shownCountry, count, zh }) {
  if (!host) return
  const title = zh
    ? '想找「你自己的產品」的真實海外公司？'
    : 'Want real overseas companies for your own product?'
  const body = zh
    ? `公開示範區先用 ${count} 家範例讓你體驗篩選與把關。想換成自己的產品與市場？免寫程式——直接帶走整理好的「找買家指令」貼進你平常用的 ChatGPT、Gemini 或 DeepSeek，或貼入自己的 Gemini API Key 在這裡直接搜「${shownProduct} × ${shownCountry}」的真實公司。`
    : `This demo uses ${count} sample leads so you can explore the workflow keyless. To search your own product: copy a ready-to-paste buyer prompt into ChatGPT, Gemini, or DeepSeek—or paste your own Gemini API key to search "${shownProduct} · ${shownCountry}" live right here.`
  const cta = zh ? '開啟三種找真實公司的方式' : 'See 3 ways to find real companies'
  const pill = zh ? '零程式上手 · 支援真實搜尋' : 'NO-CODE READY · LIVE DISCOVERY'

  host.hidden = false
  host.innerHTML = `<div class="live-expand-head">
      <span class="live-pill">${pill}</span>
      <h3>${esc(title)}</h3>
    </div>
    <p>${esc(body)}</p>
    <div class="live-expand-actions">
      <button type="button" class="live-expand-btn" data-open-api-blueprint="1">${esc(cta)} →</button>
      <small>${zh ? '示範區維持離線 · 金鑰絕不存檔或上傳至本站' : 'Demo stays offline · API keys are never saved or sent to this site'}</small>
    </div>`
}

function renderLiveResultsMarkup(liveState, zh) {
  if (liveState.loading) {
    return `<div class="live-loading" role="status">${zh
      ? '正在透過你的 Gemini API ＋ Google 搜尋即時整理真實企業，約需 6–12 秒…'
      : 'Searching live companies via your Gemini API + Google Search (about 6–12 seconds)…'}</div>`
  }
  if (liveState.error) {
    return `<div class="live-error" role="alert">${esc(liveState.error)}</div>`
  }
  if (!liveState.results) return ''

  const { items = [], groundingUrls = [], rawFallback = '' } = liveState.results
  if (!items.length && rawFallback) {
    return `<div class="live-results-wrap">
      <div class="live-results-head">
        <b>${zh ? 'Gemini 即時回覆（請人工核對網址）' : 'Live Gemini response (verify URLs manually)'}</b>
      </div>
      <pre class="api-code api-code-light">${esc(rawFallback)}</pre>
    </div>`
  }
  if (!items.length) {
    return `<div class="live-error" role="status">${zh ? '這次搜尋沒有整理出企業名單，試試放寬產品詞或國家名稱。' : 'No structured companies returned. Try broader product or market terms.'}</div>`
  }

  return `<div class="live-results-wrap" id="liveResultsWrap">
    <div class="live-results-head">
      <div>
        <span class="live-badge-ok">${zh ? `即時搜尋結果 · 共 ${items.length} 家` : `LIVE RESULTS · ${items.length} COMPANIES`}</span>
        <small>${zh ? '由你的 Gemini API 即時檢索；來源數與分級僅供初步線索，請以來源連結與人工核對為準。' : 'Fetched via your Gemini key. Source count and tier are preliminary clues only—verify linked sources manually.'}</small>
      </div>
      <button type="button" id="rd-live">${zh?"帶入研究室":"Review leads"}</button><button type="button" id="apiExportLiveCsv">${zh ? '下載即時名單 CSV' : 'Export live CSV'}</button>
    </div>
    <div class="live-cards">
      ${items.map(it => {
        const label = formatLiveStatus(it, zh)
        return `<article class="live-card">
        <div class="live-card-top">
          <div>
            <strong>${esc(it.company)}</strong>
            <small>${esc([it.channelType, it.demandEngine && it.demandEngine !== 'unknown' ? label.engine : '', Array.isArray(it.sourcingTags) && it.sourcingTags.length ? label.tagText : '', it.country].filter(Boolean).join(' · '))}</small>
            <small>${esc(`${label.identified} · ${label.role} · ${label.title} · ${label.reexport} · ${zh ? '不同網域（初步）' : 'Distinct domains (prelim.)'}: ${it.independentSourceCount ?? 0}`)}</small>
          </div>
          <span class="live-tier live-tier-${esc(it.tier.toLowerCase())}">${esc(it.tier)}</span>
        </div>
        ${it.evidence ? `<p class="live-card-ev">${esc(it.evidence)}</p>` : ''}
        ${it.modelClues ? `<p class="live-card-ev">${esc(it.modelClues)}</p>` : ''}
        <p class="live-card-unk"><b>${zh ? '待人工確認：' : 'Verify manually: '}</b>${esc(it.unknowns)}</p>
        ${it.firstQuestion ? `<p class="live-card-q"><b>${zh ? '首次提問：' : 'First ask: '}</b>${esc(it.firstQuestion)}</p>` : ''}
        ${it.sourceUrls.length ? `<div class="live-links">${it.sourceUrls.slice(0, 3).map((u, idx) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${idx === 0 && u === it.website ? (zh ? '官網 ↗' : 'Website ↗') : `${zh ? '來源' : 'Source'} ${idx + 1} ↗`}</a>`).join('')}</div>` : ''}
      </article>`
      }).join('')}
    </div>
    ${groundingUrls.length ? `<div class="live-grounding"><small><b>${zh ? 'Google 搜尋參考來源：' : 'Google Search grounding sources: '}</b>${groundingUrls.slice(0, 5).map(g => `<a href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">${esc(g.title || g.url)}</a>`).join(' · ')}</small></div>` : ''}
  </div>`
}

export function renderApiDialog(dialog, {
  query,
  lens,
  customProduct,
  customCountry,
  buyerTypeLabel,
  trialAssumption = '',
  modeTab = 'chat',
  providerId = 'gemini',
  devOpen = false,
  sessionKey = '',
  liveState = { loading: false, error: '', results: null },
  zh = true,
}) {
  if (!dialog) return
  const productVal = customProduct !== undefined ? customProduct : String(query?.product || '')
  const countryVal = customCountry !== undefined ? customCountry : String(query?.country || '')
  const brief = buildLiveSearchBrief({
    query,
    lens,
    shownProduct: productVal,
    shownCountry: countryVal,
    buyerTypeLabel,
    trialAssumption,
    providerId,
    zh,
  })
  const jsonText = JSON.stringify(brief.jsonSpec, null, 2)

  dialog.innerHTML = `<div class="api-head">
      <div>
        <span class="live-pill">${zh ? 'LIVE DISCOVERY · 找你自己的客戶' : 'LIVE DISCOVERY · YOUR OWN MARKET'}</span>
        <h2 id="apiDialogTitle">${zh ? '用自己的 AI 找海外買家' : 'Find buyers with your AI'}</h2>
      </div>
      <button id="apiClose" type="button" aria-label="${zh ? '關閉' : 'Close'}">✕</button>
    </div>

    <div class="api-mode-tabs" role="tablist" aria-label="${zh ? '選擇使用方式' : 'Choose how to search'}">
      <button type="button" role="tab" data-api-mode="chat" aria-selected="${modeTab === 'chat'}">
        <b>${zh ? '01　複製貼回 · 免金鑰' : '01　Copy & paste · No key'}</b>
        <span>${zh ? '複製指令，直接貼進 ChatGPT / Gemini / DeepSeek' : 'Copy prompt into ChatGPT, Gemini, or DeepSeek'}</span>
      </button>
      <button type="button" role="tab" data-api-mode="byok" aria-selected="${modeTab === 'byok'}">
        <b>${zh ? '02　連接 Gemini' : 'Option 2 · Live Search with Gemini Key'}</b>
        <span>${zh ? '自備金鑰，可能計費' : 'Search live companies right inside TradeRadar'}</span>
      </button>
    </div>

    <div class="api-quick-inputs">
      <label>${zh ? '想賣的產品' : 'Product to sell'}
        <input id="apiCustomProduct" type="text" maxlength="100" value="${esc(productVal)}" placeholder="${zh ? '例如：壓紋壁布、高山茶葉、遮光窗簾' : 'e.g. contract wallpaper, blackout curtains'}">
      </label>
      <label>${zh ? '目標國家／市場' : 'Target country / market'}
        <input id="apiCustomCountry" type="text" maxlength="100" value="${esc(countryVal)}" placeholder="${zh ? '例如：阿拉伯聯合大公國、德國、日本' : 'e.g. UAE, Germany, Japan'}">
      </label>
    </div>

    ${modeTab === 'chat' ? `
      <section class="api-panel" id="apiPanelChat">
        <p class="api-lead">${zh
          ? '先確認產品和市場，複製下方指令到能連網的 AI。把九欄回答帶回研究室，排除已知公司，再逐條開啟原頁查證。請移除機密。'
          : 'Check the brief. Run the prompt in a web-enabled AI chat, then bring the nine columns back for review. Remove confidential details first.'}</p>



        <div class="api-actions">
          <button type="button" class="primary" id="apiCopyPrompt">${zh ? '一鍵複製「找買家指令」' : 'Copy buyer-search prompt'}</button>
          <button type="button" id="rd-open">${zh?"貼回名單 · 買家研究室 ↗":"Paste results · Buyer research ↗"}</button>
          <span class="api-status" id="apiCopyStatus" role="status" aria-live="polite"></span>
        </div>
        <pre class="api-code api-code-light" id="apiPreviewCode">${esc(brief.promptText)}</pre>

        <ol class="api-steps">
          <li>${zh ? '點上方按鈕複製完整指令（上方改產品或國家，指令會同步更新）。' : 'Click copy above (editing product or country updates the prompt live).'}</li>
          <li>${zh ? '打開你平常用的 ChatGPT、Gemini 或 DeepSeek，確認開啟「連網搜尋 / Web Search」。' : 'Open ChatGPT, Gemini, or DeepSeek and ensure Web Search is turned on.'}</li>
          <li>${zh ? '將回答貼回研究室，網址與採購權仍須人工查證。' : 'Paste the results back and verify sources and buying authority.'}</li>
        </ol>
      </section>
    ` : `
      <section class="api-panel" id="apiPanelByok">
        <div class="api-trust">
          <h3>${zh ? '我們收不到你的金鑰。' : 'We never receive your key.'}</h3>
          <ul>
            <li>${zh ? '金鑰從你的瀏覽器直接送到 Google，不經過我們。這個網站也沒有存金鑰的地方。' : 'It goes straight from your browser to Google, not through us. This site has nowhere to store it.'}</li>
            <li>${zh ? '關掉這個視窗，金鑰就清掉。' : 'Close this window and the key is cleared.'}</li>
            <li>${zh ? '不用相信我們，可以自己查：按 F12，打開「網路」，看每一筆連線送去哪裡。' : 'You need not take our word for it. Press F12, open Network and see where every request goes.'}</li>
          </ul>
          <p>${zh ? '還是不放心，就用「複製貼回」，不需要金鑰。或開一把有用量上限的測試金鑰，試完到 Google 把它刪掉，最放心。Google 的免費方案不能連網搜尋，要先開通付費，費用由你的 Google 帳號支付。' : 'Still unsure? Use “Copy & paste”, which needs no key. Or make a test key with a spending limit, and delete it at Google when you are done. Google’s free plan cannot search the web, so billing must be on. Google bills your account.'}</p>
        </div>

        <div class="api-key-row">
          <label class="api-key-label">${zh ? '貼上你的 Gemini API Key' : 'Paste your Gemini API Key'}
            <input id="apiGeminiKey" type="password" autocomplete="off" spellcheck="false" value="${esc(sessionKey)}" placeholder="AIza...">
          </label>
          <div class="api-key-btns">
            <button type="button" class="primary" id="apiRunLive" ${liveState.loading ? 'disabled' : ''}>${liveState.loading ? (zh ? '搜尋中…' : 'Searching…') : (zh ? '立即搜尋真實公司' : 'Search live companies')}</button>
            <button type="button" id="apiClearKey">${zh ? '清除金鑰' : 'Clear key'}</button>
          </div>
        </div>

        <details class="api-howto">
          <summary>${zh ? '如何取得金鑰及確認額度？' : 'How to obtain a Gemini key'}</summary>
          <ol>
            <li>${zh ? '前往 Google AI Studio（aistudio.google.com）以 Google 帳號登入。' : 'Sign in to Google AI Studio (aistudio.google.com).'}</li>
            <li>${zh ? '點左側「Get API key」→「Create API key」，複製以 AIza 開頭的金鑰。' : 'Click "Get API key" → "Create API key" and copy the AIza... key.'}</li>
            <li>${zh ? '貼回上方欄位按下「立即搜尋真實公司」，即可用 Google 搜尋直接抓出真實名單卡片。' : 'Paste it above and click Search live companies to fetch real leads via Google Search.'}</li>
          </ol>
        </details>

        ${renderLiveResultsMarkup(liveState, zh)}
      </section>
    `}

    <details class="api-dev-fold" id="apiDevFold" ${devOpen ? 'open' : ''}>
      <summary>${zh
        ? '方法三｜公司團隊想長期自動跑？查看四家模型私有部署與 JSON 規格（Gemini / OpenAI / Claude / DeepSeek）'
        : 'Option 3 · Team deployment & developer JSON spec (Gemini / OpenAI / Claude / DeepSeek)'}</summary>
      <div class="api-dev-body">
        <p class="api-dev-note">${zh
          ? '給企業主管與工程師：正式導入公司團隊時，實務上由內部後端統一管理環境變數金鑰（支援 Gemini、OpenAI、Claude 與 DeepSeek 搭配搜尋工具或海關名錄），業務同仁登入就能直接跑，不需各自管理 API Key。'
          : 'For engineering & commercial leads: in production team deployments, API keys live on a private backend (supporting Gemini, OpenAI, Claude, and DeepSeek + web search/directory MCP) so sales reps never manage keys manually.'}</p>

        <div class="api-providers" role="tablist" aria-label="${zh ? '選擇大模型與搜尋架構' : 'Select LLM provider stack'}">
          ${PROVIDERS.map(p => `<button type="button" role="tab" data-api-provider="${p.id}" aria-selected="${p.id === brief.provider.id}">${esc(p.name)}</button>`).join('')}
        </div>

        <p class="api-provider-note"><code>${esc(brief.provider.envVar)}</code> · ${esc(brief.provider.modelHint)} — ${esc(zh ? brief.provider.noteZh : brief.provider.noteEn)}</p>

        <pre class="api-code" id="apiJsonSpecCode">${esc(jsonText)}</pre>

        <div class="api-actions">
          <button type="button" id="apiDownloadJson">${zh ? '下載任務規格 JSON' : 'Download brief JSON'}</button>
          <span class="api-status" id="apiDevStatus" role="status" aria-live="polite"></span>
        </div>
      </div>
    </details>`
}
