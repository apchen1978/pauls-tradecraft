// MockProvider: Synthetic Taiwan-to-US hardware export datasets for TradeRadar Diagnostic Engine.
// All company aliases, tariff rates, and shipment records are synthetic demonstration data.

/** Fixed reference date for the built-in demonstration dataset (always editable by the user). */
export const DEMO_REFERENCE_DATE = '2026-12-28'

/** @type {import('./interfaces.js').TariffMarginInput[]} */
export const MOCK_PRODUCTS = Object.freeze([
  {
    skuId: 'socket-wrench-set',
    productName: 'Socket Wrench Set (42-pc CR-V)',
    productNameZh: '套筒扳手組（42 件鉻釩鋼）',
    htsCode: '8204.12.00',
    incoterm: 'DDP',
    currency: 'USD',
    fxRateTwdPerUsd: 32.0,
    baselineFxRate: 32.0,
    unitPriceUsd: 28.0,
    unitMfgCostUsd: 13.5,
    preExportCostPerUnitUsd: 1.2,
    intlFreightInsPerUnitUsd: 1.5,
    moq: 500,
    baseDutyPct: 9.0,
    extraDutyPct: 15.0,
    antiDumpingFlag: false,
    sellerDutySharePct: 50,
    usWarehouseSplit: {
      enabled: false,
      usLocalServiceFeePerUnitUsd: 3.8,
    },
    specGroup: 'CRV-HandTools-Pro',
  },
  {
    skuId: 'ss-self-tapping-screws',
    productName: 'Stainless Steel Self-Tapping Screws (#8x1" 1000/box)',
    productNameZh: '304 不鏽鋼自攻螺絲（#8×1" 千支盒裝）',
    htsCode: '7318.14.10',
    incoterm: 'DDP',
    currency: 'USD',
    fxRateTwdPerUsd: 32.0,
    baselineFxRate: 32.0,
    unitPriceUsd: 18.5,
    unitMfgCostUsd: 8.6,
    preExportCostPerUnitUsd: 0.75,
    intlFreightInsPerUnitUsd: 1.35,
    moq: 1000,
    baseDutyPct: 6.2,
    extraDutyPct: 25.0,
    antiDumpingFlag: true,
    sellerDutySharePct: 50,
    usWarehouseSplit: {
      enabled: false,
      usLocalServiceFeePerUnitUsd: 2.4,
    },
    specGroup: '304SS-Fasteners-Pro',
  },
  {
    skuId: 'bathroom-faucet',
    productName: 'Bathroom Faucet (Lead-Free Brass Single-Hole)',
    productNameZh: '無鉛黃銅單孔面盆龍頭（CUPC 等級）',
    htsCode: '8481.80.10',
    incoterm: 'CIF',
    currency: 'USD',
    fxRateTwdPerUsd: 32.0,
    baselineFxRate: 32.0,
    unitPriceUsd: 46.0,
    unitMfgCostUsd: 25.8,
    preExportCostPerUnitUsd: 1.9,
    intlFreightInsPerUnitUsd: 2.6,
    moq: 300,
    baseDutyPct: 4.0,
    extraDutyPct: 15.0,
    antiDumpingFlag: false,
    sellerDutySharePct: 0,
    usWarehouseSplit: {
      enabled: false,
      usLocalServiceFeePerUnitUsd: 5.2,
    },
    specGroup: 'CUPC-Brass-Plumbing',
  },
])

/** @type {import('./interfaces.js').BuyerDiagnosticRecord[]} */
export const MOCK_BUYERS = Object.freeze([
  {
    buyerId: 'hw-b1',
    companyAlias: 'Heartland Tool Supply',
    region: 'US Midwest (Ohio / Indiana)',
    regionZh: '美國中西部（俄亥俄／印第安納）',
    channelRole: 'regional_wholesaler',
    chinaImportSharePct: 68,
    chinaImportTrend: 'declining',
    estAnnualContainers: 10,
    avgReorderCycleDays: 60,
    categoryOverlapPct: 95,
    priceTolerance: 'high',
    skuTags: ['socket-wrench-set', 'ss-self-tapping-screws'],
    specGroups: ['CRV-HandTools-Pro', '304SS-Fasteners-Pro'],
  },
  {
    buyerId: 'hw-b2',
    companyAlias: 'Cascadia Fastener & Pro',
    region: 'US Pacific NW (Washington / Oregon)',
    regionZh: '美國西北岸（華盛頓／奧勒岡）',
    channelRole: 'pro_contractor_supply',
    chinaImportSharePct: 74,
    chinaImportTrend: 'declining',
    estAnnualContainers: 8,
    avgReorderCycleDays: 45,
    categoryOverlapPct: 90,
    priceTolerance: 'high',
    skuTags: ['ss-self-tapping-screws', 'socket-wrench-set'],
    specGroups: ['304SS-Fasteners-Pro', 'CRV-HandTools-Pro'],
  },
  {
    buyerId: 'hw-b3',
    companyAlias: 'Sunbelt Bath & Plumbing',
    region: 'US Southeast (Georgia / Carolinas)',
    regionZh: '美國東南部（喬治亞／南北卡）',
    channelRole: 'hardware_distributor',
    chinaImportSharePct: 58,
    chinaImportTrend: 'declining',
    estAnnualContainers: 12,
    avgReorderCycleDays: 75,
    categoryOverlapPct: 92,
    priceTolerance: 'medium',
    skuTags: ['bathroom-faucet', 'ss-self-tapping-screws'],
    specGroups: ['CUPC-Brass-Plumbing', '304SS-Fasteners-Pro'],
  },
  {
    buyerId: 'hw-b4',
    companyAlias: 'Great Lakes Trade Depot',
    region: 'US Great Lakes (Michigan / Illinois)',
    regionZh: '美國五大湖區（密西根／伊利諾）',
    channelRole: 'regional_wholesaler',
    chinaImportSharePct: 45,
    chinaImportTrend: 'flat',
    estAnnualContainers: 16,
    avgReorderCycleDays: 90,
    categoryOverlapPct: 78,
    priceTolerance: 'medium',
    skuTags: ['socket-wrench-set', 'bathroom-faucet'],
    specGroups: ['CRV-HandTools-Pro', 'CUPC-Brass-Plumbing'],
  },
  {
    buyerId: 'hw-b5',
    companyAlias: 'Apex National Retail Chain',
    region: 'US Nationwide (Big-Box HQ)',
    regionZh: '全美大型連鎖量販通路（範例大鯨魚）',
    channelRole: 'national_big_box',
    chinaImportSharePct: 82,
    chinaImportTrend: 'declining',
    estAnnualContainers: 68,
    avgReorderCycleDays: 30,
    categoryOverlapPct: 85,
    priceTolerance: 'low',
    skuTags: ['socket-wrench-set', 'ss-self-tapping-screws', 'bathroom-faucet'],
    specGroups: ['CRV-HandTools-Pro', '304SS-Fasteners-Pro', 'CUPC-Brass-Plumbing'],
  },
  {
    buyerId: 'hw-b6',
    companyAlias: 'Redrock Builders Hardware',
    region: 'US Southwest (Arizona / Nevada)',
    regionZh: '美國西南部（亞利桑那／內華達）',
    channelRole: 'pro_contractor_supply',
    chinaImportSharePct: 22,
    chinaImportTrend: 'rising',
    estAnnualContainers: 6,
    avgReorderCycleDays: 120,
    categoryOverlapPct: 60,
    priceTolerance: 'medium',
    skuTags: ['ss-self-tapping-screws'],
    specGroups: ['304SS-Fasteners-Pro'],
  },
])

/** @type {import('./interfaces.js').HistoricalOrderRecord[]} */
export const MOCK_ORDERS = Object.freeze([
  // Heartland Tool Supply — Socket Wrench Set (avg ~60d cycle; last ship 2026-10-07 => 82d ago on 2026-12-28 => 22d overdue!)
  { orderId: 'ORD-2601', buyerId: 'hw-b1', buyerAlias: 'Heartland Tool Supply', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set (42-pc CR-V)', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-04-10', quantity: 500, unitPriceUsd: 27.8, specNotes: '72-tooth ratchet, laser-etched metric/SAE' },
  { orderId: 'ORD-2602', buyerId: 'hw-b1', buyerAlias: 'Heartland Tool Supply', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set (42-pc CR-V)', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-06-09', quantity: 600, unitPriceUsd: 28.0, specNotes: '72-tooth ratchet, laser-etched metric/SAE' },
  { orderId: 'ORD-2603', buyerId: 'hw-b1', buyerAlias: 'Heartland Tool Supply', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set (42-pc CR-V)', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-08-08', quantity: 550, unitPriceUsd: 28.0, specNotes: '72-tooth ratchet, blow-mold case' },
  { orderId: 'ORD-2604', buyerId: 'hw-b1', buyerAlias: 'Heartland Tool Supply', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set (42-pc CR-V)', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-10-07', quantity: 600, unitPriceUsd: 28.0, specNotes: '72-tooth ratchet, US warehouse barcoded' },

  // Cascadia Fastener & Pro — Stainless Steel Self-Tapping Screws (avg ~45d cycle; last ship 2026-10-25 => 64d ago => 19d overdue!)
  { orderId: 'ORD-2605', buyerId: 'hw-b2', buyerAlias: 'Cascadia Fastener & Pro', skuId: 'ss-self-tapping-screws', productName: 'Stainless Steel Self-Tapping Screws (#8x1" 1000/box)', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-06-11', quantity: 1000, unitPriceUsd: 18.2, specNotes: 'AISI 304 passivated, hex washer head, salt-spray 500h' },
  { orderId: 'ORD-2606', buyerId: 'hw-b2', buyerAlias: 'Cascadia Fastener & Pro', skuId: 'ss-self-tapping-screws', productName: 'Stainless Steel Self-Tapping Screws (#8x1" 1000/box)', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-07-26', quantity: 1200, unitPriceUsd: 18.5, specNotes: 'AISI 304 passivated, hex washer head, salt-spray 500h' },
  { orderId: 'ORD-2607', buyerId: 'hw-b2', buyerAlias: 'Cascadia Fastener & Pro', skuId: 'ss-self-tapping-screws', productName: 'Stainless Steel Self-Tapping Screws (#8x1" 1000/box)', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-09-10', quantity: 1000, unitPriceUsd: 18.5, specNotes: 'AISI 304 passivated, contractor 1000/box' },
  { orderId: 'ORD-2608', buyerId: 'hw-b2', buyerAlias: 'Cascadia Fastener & Pro', skuId: 'ss-self-tapping-screws', productName: 'Stainless Steel Self-Tapping Screws (#8x1" 1000/box)', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-10-25', quantity: 1200, unitPriceUsd: 18.5, specNotes: 'AISI 304 passivated, contractor 1000/box' },

  // Sunbelt Bath & Plumbing — Bathroom Faucet (avg ~75d cycle; last ship 2026-10-05 => 84d ago => 9d overdue, yellow watch)
  { orderId: 'ORD-2609', buyerId: 'hw-b3', buyerAlias: 'Sunbelt Bath & Plumbing', skuId: 'bathroom-faucet', productName: 'Bathroom Faucet (Lead-Free Brass Single-Hole)', specGroup: 'CUPC-Brass-Plumbing', shipDate: '2026-05-08', quantity: 300, unitPriceUsd: 45.5, specNotes: 'CUPC/NSF-61 certified, brushed nickel, ceramic cartridge' },
  { orderId: 'ORD-2610', buyerId: 'hw-b3', buyerAlias: 'Sunbelt Bath & Plumbing', skuId: 'bathroom-faucet', productName: 'Bathroom Faucet (Lead-Free Brass Single-Hole)', specGroup: 'CUPC-Brass-Plumbing', shipDate: '2026-07-22', quantity: 350, unitPriceUsd: 46.0, specNotes: 'CUPC/NSF-61 certified, brushed nickel, ceramic cartridge' },
  { orderId: 'ORD-2611', buyerId: 'hw-b3', buyerAlias: 'Sunbelt Bath & Plumbing', skuId: 'bathroom-faucet', productName: 'Bathroom Faucet (Lead-Free Brass Single-Hole)', specGroup: 'CUPC-Brass-Plumbing', shipDate: '2026-10-05', quantity: 320, unitPriceUsd: 46.0, specNotes: 'CUPC/NSF-61 certified, matte black + brushed nickel' },

  // Great Lakes Trade Depot — Socket Wrench Set (avg ~90d cycle; last ship 2026-11-12 => 46d ago => on track)
  { orderId: 'ORD-2612', buyerId: 'hw-b4', buyerAlias: 'Great Lakes Trade Depot', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set (42-pc CR-V)', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-05-16', quantity: 500, unitPriceUsd: 28.0, specNotes: '72-tooth ratchet, retail sleeve packaging' },
  { orderId: 'ORD-2613', buyerId: 'hw-b4', buyerAlias: 'Great Lakes Trade Depot', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set (42-pc CR-V)', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-08-14', quantity: 500, unitPriceUsd: 28.0, specNotes: '72-tooth ratchet, retail sleeve packaging' },
  { orderId: 'ORD-2614', buyerId: 'hw-b4', buyerAlias: 'Great Lakes Trade Depot', skuId: 'socket-wrench-set', productName: 'Socket Wrench Set (42-pc CR-V)', specGroup: 'CRV-HandTools-Pro', shipDate: '2026-11-12', quantity: 600, unitPriceUsd: 28.2, specNotes: '72-tooth ratchet, mixed contractor pallet' },

  // Heartland Tool Supply also ordered 304SS Screws once (creates cross-sell overlap signal with Cascadia & Sunbelt)
  { orderId: 'ORD-2615', buyerId: 'hw-b1', buyerAlias: 'Heartland Tool Supply', skuId: 'ss-self-tapping-screws', productName: 'Stainless Steel Self-Tapping Screws (#8x1" 1000/box)', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-09-18', quantity: 800, unitPriceUsd: 18.6, specNotes: 'AISI 304 passivated, trial contractor pack' },

  // Redrock Builders Hardware — 304SS Screws (avg ~100d cycle; last ship 2026-08-15 => 135d ago => 35d overdue!)
  { orderId: 'ORD-2616', buyerId: 'hw-b6', buyerAlias: 'Redrock Builders Hardware', skuId: 'ss-self-tapping-screws', productName: 'Stainless Steel Self-Tapping Screws (#8x1" 1000/box)', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-05-07', quantity: 600, unitPriceUsd: 18.8, specNotes: 'AISI 304 outdoor deck & sheet-metal spec' },
  { orderId: 'ORD-2617', buyerId: 'hw-b6', buyerAlias: 'Redrock Builders Hardware', skuId: 'ss-self-tapping-screws', productName: 'Stainless Steel Self-Tapping Screws (#8x1" 1000/box)', specGroup: '304SS-Fasteners-Pro', shipDate: '2026-08-15', quantity: 600, unitPriceUsd: 18.8, specNotes: 'AISI 304 outdoor deck & sheet-metal spec' },
])

const TARIFF_TABLE = Object.fromEntries(
  MOCK_PRODUCTS.map((p) => [
    p.htsCode,
    {
      htsCode: p.htsCode,
      baseDutyPct: p.baseDutyPct,
      extraDutyPct: p.extraDutyPct,
      antiDumpingFlag: p.antiDumpingFlag,
      sourceNote: 'Synthetic demo schedule (verify against USITC HTSUS before quoting)',
    },
  ])
)

/**
 * Creates the built-in Mock DataConnectorBundle (Taiwan hardware-to-US demo).
 * @returns {import('./interfaces.js').DataConnectorBundle}
 */
export function createMockProvider() {
  return {
    id: 'mock',
    label: {
      zh: '內建範例（台灣五金銷美：套筒／螺絲／水龍頭）',
      en: 'Built-in Demo (Taiwan Hardware to US: Wrenches / Screws / Faucets)',
    },
    isDemo: true,
    defaultReferenceDate: DEMO_REFERENCE_DATE,
    sourceMeta: {
      products: 'mock',
      buyers: 'mock',
      orders: 'mock',
    },
    market: {
      async listProducts() {
        return MOCK_PRODUCTS.map((p) => ({
          ...p,
          usWarehouseSplit: { ...p.usWarehouseSplit },
        }))
      },
      async listBuyers(skuId) {
        const list = skuId
          ? MOCK_BUYERS.filter((b) => b.skuTags.includes(skuId))
          : MOCK_BUYERS
        return list.map((b) => ({ ...b, skuTags: [...b.skuTags], specGroups: [...(b.specGroups || [])] }))
      },
    },
    tariff: {
      async getRates(htsCode) {
        return (
          TARIFF_TABLE[htsCode] || {
            htsCode,
            baseDutyPct: 5.0,
            extraDutyPct: 15.0,
            antiDumpingFlag: false,
            sourceNote: 'Fallback synthetic estimate (verify with customs broker)',
          }
        )
      },
    },
    fx: {
      async getSpotRate() {
        return { pair: 'USD/TWD', rate: 32.0, asOf: '2026-12-28', isDemo: true }
      },
    },
    orders: {
      async listOrders() {
        return MOCK_ORDERS.map((o) => ({ ...o }))
      },
    },
  }
}
