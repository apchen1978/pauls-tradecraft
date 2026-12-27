// ExternalAPIProvider: Adapter skeleton for connecting customer-owned Customs B/L,
// USITC Tariff, FX, and ERP/CRM APIs.
// Security invariant: API keys are kept ONLY in memory (or optional sessionStorage),
// never written into URLs, source code, or localStorage.

const SESSION_CONFIG_KEY = 'traderadar.externalApi.meta.v1'
// Use a non-enumerable global Symbol slot so RAM-only key stays consistent across
// query-versioned ESM imports (e.g. ?v=auto vs bare path in Node tests) without touching storage.
const RAM_KEY_SYM = Symbol.for('traderadar.externalApi.ramKey')
const getRamKey = () => String(globalThis[RAM_KEY_SYM] ?? '')

/**
 * @typedef {Object} ExternalAPISettings
 * @property {string} marketEndpoint
 * @property {string} tariffEndpoint
 * @property {string} fxEndpoint
 * @property {string} ordersEndpoint
 * @property {string} authHeader
 * @property {number} timeoutMs
 */

export const DEFAULT_EXTERNAL_API_SETTINGS = Object.freeze({
  marketEndpoint: '',
  tariffEndpoint: '',
  fxEndpoint: '',
  ordersEndpoint: '',
  authHeader: 'Authorization',
  timeoutMs: 8000,
})

export function setSessionApiKey(key) {
  globalThis[RAM_KEY_SYM] = String(key ?? '').trim()
}

export function hasSessionApiKey() {
  return getRamKey().length > 0
}

export function clearSessionApiKey() {
  delete globalThis[RAM_KEY_SYM]
}

export function loadExternalApiSettings() {
  try {
    if (typeof sessionStorage === 'undefined') return { ...DEFAULT_EXTERNAL_API_SETTINGS }
    const raw = JSON.parse(sessionStorage.getItem(SESSION_CONFIG_KEY) || 'null')
    if (!raw || typeof raw !== 'object') return { ...DEFAULT_EXTERNAL_API_SETTINGS }
    return {
      ...DEFAULT_EXTERNAL_API_SETTINGS,
      marketEndpoint: String(raw.marketEndpoint ?? '').trim(),
      tariffEndpoint: String(raw.tariffEndpoint ?? '').trim(),
      fxEndpoint: String(raw.fxEndpoint ?? '').trim(),
      ordersEndpoint: String(raw.ordersEndpoint ?? '').trim(),
      authHeader: String(raw.authHeader || 'Authorization').trim(),
      timeoutMs: Math.min(60000, Math.max(1000, Number(raw.timeoutMs) || 8000)),
    }
  } catch {
    return { ...DEFAULT_EXTERNAL_API_SETTINGS }
  }
}

export function saveExternalApiSettings(settings) {
  const clean = {
    marketEndpoint: String(settings?.marketEndpoint ?? '').trim(),
    tariffEndpoint: String(settings?.tariffEndpoint ?? '').trim(),
    fxEndpoint: String(settings?.fxEndpoint ?? '').trim(),
    ordersEndpoint: String(settings?.ordersEndpoint ?? '').trim(),
    authHeader: String(settings?.authHeader || 'Authorization').trim(),
    timeoutMs: Math.min(60000, Math.max(1000, Number(settings?.timeoutMs) || 8000)),
  }
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(SESSION_CONFIG_KEY, JSON.stringify(clean))
    }
  } catch {
    // Non-fatal in private browsing or Node test environments
  }
  return clean
}

function isValidHttpsOrLocalUrl(url) {
  if (!url) return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'))
  } catch {
    return false
  }
}

async function fetchJsonWithTimeout(url, authHeader, timeoutMs, fetchImpl = globalThis.fetch) {
  if (!isValidHttpsOrLocalUrl(url)) {
    throw new Error(`Invalid or empty API endpoint: "${url}". Use https:// or http://localhost.`)
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('fetch API unavailable in current runtime')
  }
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null
  const headers = { Accept: 'application/json' }
  const ramKey = getRamKey()
  if (ramKey) {
    headers[authHeader || 'Authorization'] =
      (authHeader || 'Authorization').toLowerCase() === 'authorization' && !ramKey.startsWith('Bearer ')
        ? `Bearer ${ramKey}`
        : ramKey
  }
  try {
    const res = await fetchImpl(url, {
      method: 'GET',
      headers,
      signal: controller?.signal,
    })
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`)
    return await res.json()
  } finally {
    if (timer) clearTimeout(timer)
  }
}

/**
 * Creates an ExternalAPIProvider bundle conforming to DataConnectorBundle.
 * Designed for seamless swap-in when a client connects proprietary B/L, HTS, FX, or ERP APIs.
 * @param {Partial<ExternalAPISettings>} settings
 * @param {{ fetchImpl?: typeof fetch }} [options]
 * @returns {import('./interfaces.js').DataConnectorBundle}
 */
export function createExternalApiProvider(settings = loadExternalApiSettings(), options = {}) {
  const cfg = { ...DEFAULT_EXTERNAL_API_SETTINGS, ...settings }
  const fetchImpl = options.fetchImpl

  return {
    id: 'external-api',
    label: {
      zh: '外部 API 連接器（海關 B/L・關稅・匯率・ERP 預留接口）',
      en: 'External API Connector (Customs B/L · Tariff · FX · ERP Adapter)',
    },
    isDemo: false,
    sourceMeta: {
      products: 'external-api',
      buyers: 'external-api',
      orders: 'external-api',
    },
    config: cfg,
    market: {
      async listProducts() {
        const data = await fetchJsonWithTimeout(`${cfg.marketEndpoint}/products`, cfg.authHeader, cfg.timeoutMs, fetchImpl)
        return Array.isArray(data) ? data : data.products || []
      },
      async listBuyers(skuId) {
        const qs = skuId ? `?skuId=${encodeURIComponent(skuId)}` : ''
        const data = await fetchJsonWithTimeout(`${cfg.marketEndpoint}/buyers${qs}`, cfg.authHeader, cfg.timeoutMs, fetchImpl)
        return Array.isArray(data) ? data : data.buyers || []
      },
    },
    tariff: {
      async getRates(htsCode) {
        return fetchJsonWithTimeout(`${cfg.tariffEndpoint}?hts=${encodeURIComponent(htsCode)}`, cfg.authHeader, cfg.timeoutMs, fetchImpl)
      },
    },
    fx: {
      async getSpotRate() {
        return fetchJsonWithTimeout(cfg.fxEndpoint, cfg.authHeader, cfg.timeoutMs, fetchImpl)
      },
    },
    orders: {
      async listOrders() {
        const data = await fetchJsonWithTimeout(cfg.ordersEndpoint, cfg.authHeader, cfg.timeoutMs, fetchImpl)
        return Array.isArray(data) ? data : data.orders || []
      },
    },
  }
}
