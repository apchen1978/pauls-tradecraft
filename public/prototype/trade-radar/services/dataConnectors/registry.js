// Connector Registry: Decouples the diagnostic engines from the underlying data source.
import { validateConnectorBundle } from './interfaces.js?v=auto'
import { createMockProvider } from './mock-provider.js?v=auto'
import { createLocalFileProvider } from './local-file-provider.js?v=auto'
import { createExternalApiProvider, loadExternalApiSettings } from './external-api-provider.js?v=auto'
import {
  WALLPAPER_DEMO_BUYERS,
  WALLPAPER_DEMO_ORDERS,
  WALLPAPER_DEMO_PRODUCTS,
  WALLPAPER_DEMO_REFERENCE_DATE,
} from '../../engine/wallpaper-reserve-engine.js?v=auto'
import { AED_PER_USD_PEG } from '../../engine/industry-profiles.js?v=auto'

function createWallpaperMockProvider() {
  return {
    id: 'mock',
    industryId: 'wallpaper-ae',
    label: {
      zh: '內建範例（阿聯壁紙工程：同染批預留與工程買家）',
      en: 'Built-in Demo (UAE Wallpaper & Building Materials: Dye-Lot Reserve)',
    },
    isDemo: true,
    defaultReferenceDate: WALLPAPER_DEMO_REFERENCE_DATE,
    sourceMeta: {
      products: 'mock',
      buyers: 'mock',
      orders: 'mock',
    },
    market: {
      async listProducts() {
        return WALLPAPER_DEMO_PRODUCTS.map((p) => ({ ...p }))
      },
      async listBuyers(skuId) {
        const list = skuId
          ? WALLPAPER_DEMO_BUYERS.filter((b) => b.skuTags.includes(skuId))
          : WALLPAPER_DEMO_BUYERS
        return list.map((b) => ({ ...b, skuTags: [...b.skuTags], specGroups: [...(b.specGroups || [])] }))
      },
    },
    tariff: {
      async getRates(code) {
        return {
          htsCode: code || '4814.20',
          baseDutyPct: 5,
          extraDutyPct: 0,
          antiDumpingFlag: false,
          sourceNote: 'UAE 5% CIF demo reference only (unverified; confirm with Dubai customs broker)',
        }
      },
    },
    fx: {
      async getSpotRate() {
        return { pair: 'USD/AED', rate: AED_PER_USD_PEG, asOf: WALLPAPER_DEMO_REFERENCE_DATE, isDemo: true }
      },
    },
    orders: {
      async listOrders() {
        return WALLPAPER_DEMO_ORDERS.map((o) => ({ ...o }))
      },
    },
  }
}

/**
 * Resolve a validated DataConnectorBundle by mode and optional industryId.
 * Defaults to 'hardware-us' so existing callers remain 100% backward-compatible.
 * @param {'mock'|'local-file'|'external-api'} mode
 * @param {{ industryId?: 'hardware-us'|'wallpaper-ae', localData?: any, apiSettings?: any, fetchImpl?: typeof fetch }} [options]
 * @returns {import('./interfaces.js').DataConnectorBundle}
 */
export function resolveConnector(mode = 'mock', options = {}) {
  const industryId = options?.industryId === 'wallpaper-ae' ? 'wallpaper-ae' : 'hardware-us'
  let bundle
  if (mode === 'local-file') {
    bundle = createLocalFileProvider({ ...(options.localData || {}), industryId })
  } else if (mode === 'external-api') {
    bundle = createExternalApiProvider(options.apiSettings || loadExternalApiSettings(), {
      fetchImpl: options.fetchImpl,
    })
  } else {
    bundle = industryId === 'wallpaper-ae' ? createWallpaperMockProvider() : createMockProvider()
  }
  const check = validateConnectorBundle(bundle)
  if (!check.valid) {
    throw new Error(`Invalid DataConnectorBundle (${mode}): ${check.errors.join('; ')}`)
  }
  return bundle
}
