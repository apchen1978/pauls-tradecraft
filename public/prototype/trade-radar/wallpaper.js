import {clearNext,firstOf,nextHtml,nextClick} from './next-answer.js?v=2'
import { wallBuyer } from './wallpaper-buyer.js?v=3'

// Synthetic case: roll minimums, width preferences and fire-rating gates are scenario assumptions, not real buyer terms.
const routes = [
  {
    id: 'wall-dealer',
    buyer: 'ae0',
    company: 'Saffron Arch',
    title: ['Regional décor distributor', '區域裝潢經銷網'],
    qty: 250,
    widths: ['53', 'both'],
    needsFire: false,
    use: [
      'Stock showroom sample books and reorder fast-moving residential or light-commercial rolls.',
      '以展間樣本冊鋪貨，針對住宅與輕商用暢銷款按卷補貨。'
    ],
    next: [
      'Which roll width (53 cm or 106 cm) moves fastest in your showrooms, and who approves new collections?',
      '你們展間主力補貨是 53 公分還是 106 公分卷寬？由誰決定引進新系列？'
    ]
  },
  {
    id: 'wall-hotel',
    buyer: 'ae1',
    company: 'Dune Meridian',
    title: ['Hospitality project distributor', '飯店工程專案經銷'],
    qty: 450,
    widths: ['106', 'both'],
    needsFire: true,
    use: [
      'Specify heavy textured vinyl (106 cm) with documented flame-spread ratings for Gulf hotel fit-outs.',
      '供應中東飯店工程用 106 公分寬幅壓紋膠面壁布，須先附合規防火測試報告才能進樣冊。'
    ],
    next: [
      'Which fire standard (ASTM E84 Class A or EN 13501-1) does your hotel specifier require before reviewing a 106 cm sample book?',
      '你們飯店專案顧問在看 106 公分樣冊前，要求哪一份防火測報（ASTM E84 Class A 或 EN 13501-1）？'
    ]
  },
  {
    id: 'wall-import',
    buyer: 'ae2',
    company: 'Oriel Bay',
    title: ['Wholesale catalogue importer', '批發目錄進口商'],
    qty: 500,
    widths: ['53', '106', 'both'],
    needsFire: false,
    use: [
      'Consolidate full-colourway runs into regional trade catalogues across both standard and wide widths.',
      '整合多規格系列進區域批發目錄，對單色起訂量的承接空間較大。'
    ],
    next: [
      'Do you import textured vinyl lines directly for your next trade catalogue, and what MOQ per colourway fits a first run?',
      '下一季批發目錄是否直接向海外採購壓紋膠面壁紙？首批每色可承接多少卷？'
    ]
  },
  {
    id: 'wall-contractor',
    buyer: 'ae9',
    company: 'Tamar Court',
    title: ['Hotel fit-out contractor', '飯店裝修工程承包商'],
    qty: 450,
    widths: ['106', 'both'],
    needsFire: true,
    use: [
      'Quote room-by-room commercial wallcovering packages once technical submittals pass consultant review.',
      '依飯店房間數量打包報價，技術送審（含寬幅與防火報告）過關後才進入採購。'
    ],
    next: [
      'Who signs the technical submittal for corridor and guest-room vinyl, and who issues the final purchase order?',
      '走廊與客房膠面壁布的技術送審由誰簽核？最後由哪個單位開立採購單？'
    ]
  }
]

const WIDTHS = ['both', '53', '106']

export function compareWall(moq, width, fire) {
  if (!Number.isInteger(moq) || moq < 1 || moq > 1000000) return null
  if (!WIDTHS.includes(width)) return null
  return routes.map(r => {
    const gaps = [
      ...(moq > r.qty ? ['moq'] : []),
      ...(!r.widths.includes(width) ? ['width'] : []),
      ...(r.needsFire && !fire ? ['fire'] : [])
    ]
    return { ...r, gaps }
  }).sort((a, b) => Number(!!a.gaps.length) - Number(!!b.gaps.length) || a.qty - b.qty)
}

export const clearWallBuyer = wallBuyer.clear
export const wallDefaults = Object.freeze({ moq: 100, width: 'both', fire: true })
const offer = { ...wallDefaults }

export function resetWall() {
  Object.assign(offer, wallDefaults)
  clearNext('wall')
  wallBuyer.clear()
}

export function wallDesk(el, zh, onCompare, excluded = []) {
  const t = (en, cn) => zh ? cn : en
  const label = pair => t(...pair)

  el.innerHTML = `<div class="supply">
    <small>${t('Synthetic data · UAE · Commercial wallpaper spec simulator', '全合成資料 · 阿聯 · 壁紙外銷規格試算')}</small>
    <div class="heading"><h2>${t('Which UAE channel fits your wallpaper specs first?', '這批壁紙的規格條件，適合先切阿聯哪條通路？')}</h2></div>
    <p>${t('Gulf hotel buyers check roll width (53 cm residential vs. 106 cm contract vinyl) and fire test reports before looking at patterns. Adjust your factory terms to see which buyer routes open or close.', '中東建材與飯店買家先看卷寬（53 公分住宅 vs. 106 公分工程寬幅）與防火測報，再挑花色。調整工廠供貨規格，立即看哪條通路可行、哪條會卡關。')}</p>
    <img class="wall-art" src="wallpaper-1200.webp" srcset="wallpaper-800.webp 800w, wallpaper-1200.webp 1200w" sizes="(max-width:800px) 100vw, 530px" width="1200" height="676" alt="${t('Textured vinyl wallpaper roll with botanical embossing in warm light', '暖光下展開的壓紋膠面壁紙卷與細緻紋理')}">
    <div class="desk-controls"><div class="presets">
      <button type="button" data-wall-preset="standard">${t('Dual width · 100 rolls · Fire cert', '雙寬幅 · 100 卷 · 有防火測報')}</button>
      <button type="button" data-wall-preset="residential">${t('53 cm only · No fire cert', '僅 53 公分 · 無防火測報')}</button>
      <button type="button" data-wall-preset="contract">${t('106 cm contract · 300 rolls · Fire cert', '106 公分工程寬 · 300 卷 · 有測報')}</button>
    </div>
    <div class="inputs">
      <label>${t('MOQ per colour · rolls', '每色起訂量 · 卷')}<input id="wallMoq" type="number" min="1" max="1000000" step="1" inputmode="numeric" required value="${Number.isFinite(offer.moq) ? offer.moq : ''}"></label>
      <label>${t('Available roll width', '可供應卷寬')}<select id="wallWidth">
        <option value="both" ${offer.width === 'both' ? 'selected' : ''}>${t('53 cm & 106 cm (both)', '53 公分 ＆ 106 公分皆可供')}</option>
        <option value="53" ${offer.width === '53' ? 'selected' : ''}>${t('53 cm residential only', '僅 53 公分住宅寬幅')}</option>
        <option value="106" ${offer.width === '106' ? 'selected' : ''}>${t('106 cm contract vinyl only', '僅 106 公分工程寬幅')}</option>
      </select></label>
      <label class="check"><input id="wallFire" type="checkbox" ${offer.fire ? 'checked' : ''}>${t('Commercial fire test report ready (ASTM E84 / EN 13501)', '已備妥商用防火測試報告（ASTM E84 / EN 13501）')}</label>
    </div></div>
    <section class="buyer-rehearsal" id="wallRehearsal" aria-labelledby="wallRehearsalTitle"></section>
    <p class="rh-live" id="wallRehearsalLive" aria-live="polite"></p>
    <div id="wallOutcome" aria-live="polite"></div>
  </div>`

  let ctx = {}
  const moq = el.querySelector('#wallMoq')
  const width = el.querySelector('#wallWidth')
  const fire = el.querySelector('#wallFire')
  const outcome = el.querySelector('#wallOutcome')

  const presets = {
    standard: { moq: 100, width: 'both', fire: true },
    residential: { moq: 100, width: '53', fire: false },
    contract: { moq: 300, width: '106', fire: true }
  }
  const controls = el.querySelector('.desk-controls')

  function draw() {
    for (const b of controls.querySelectorAll('[data-wall-preset]')) b.setAttribute('aria-pressed', String(Object.entries(presets[b.dataset.wallPreset]).every(([k, v]) => offer[k] === v)))
    const all = compareWall(offer.moq, offer.width, offer.fire)
    const rows = all?.filter(r => !excluded.includes(r.buyer)) ?? null
    const best = firstOf('wall', rows, r => r.company)
    ctx = { company: best?.company ?? '', width: offer.width, hotel: !!best && !best.widths.includes('53') }
    if (!rows) {
      outcome.textContent = t('Enter a whole number from 1 to 1,000,000 rolls.', '請輸入 1 到 1,000,000 卷的整數。')
    } else {
      const gapText = {
        moq: t('MOQ exceeds this route', '起訂量超出此通路'),
        width: t('Roll width mismatch', '卷寬規格未符合'),
        fire: t('Fire test report required', '缺少商用防火測報')
      }
      outcome.innerHTML = `<div class="winner" data-pick="${best?.id ?? 'none'}">
        <small>${t('SCENARIO · FIRST CHECK', '試算結果 · 優先查證')}</small>
        <h2>${best ? label(best.title) : t('No sample route fits', '目前規格無相符示範通路')}</h2>
        ${best
          ? `<p><strong>${best.company}</strong> · ${label(best.use)}</p>`
          : `<p>${offer.moq <= 500 ? t('Change the width, the fire report or the quantity, or hold for now. Do not quote yet.', '先調整卷寬、防火測報或數量，或先暫緩，暫不報價。') : t('Per-colour MOQ exceeds every sample route ceiling (500 rolls). Consider splitting colours or negotiating a framework contract before quoting.', '每色起訂卷數超出所有示範通路上限（500 卷）。建議先評估拆色機制或改談年度框架合約，再對外報價。')}</p>`}
      </div>${nextHtml('wall', ctx, zh)}
      <ul>${rows.map(r => `<li><b>${label(r.title)}</b>${t(` (${r.company}) `, `（${r.company}）`)}· ${t('Assumed cap', '假設上限')} ${r.qty} ${t('rolls', '卷')} · ${r.gaps.map(k => gapText[k]).join(' · ') || t('Fits scenario', '符合試算條件')}</li>`).join('')}</ul>
      <p class="fine">${t('All names, roll ceilings and compliance rules are synthetic assumptions. A spec fit does not prove buying intent or consultant approval.', '公司名稱、單色上限與測報門檻皆為合成示範；符合試算不代表對方有採購意願或已通過專案審批。')}</p>`
    }
    wallBuyer.render(el.querySelector('#wallRehearsal'), { zh, offer: { ...offer }, rows: all, excluded, best })
    return all
  }

  el.oninput = () => {
    offer.moq = moq.valueAsNumber
    offer.width = width.value
    offer.fire = fire.checked
    onCompare(draw())
  }

  el.onclick = e => {
    if (wallBuyer.click(e.target) || nextClick(e.target, 'wall', ctx, zh, draw, el)) return
    const button = e.target.closest('[data-wall-preset]')
    if (!button) return
    const next = presets[button.dataset.wallPreset]
    if (!next) return
    Object.assign(offer, next)
    moq.value = offer.moq
    width.value = offer.width
    fire.checked = offer.fire
    onCompare(draw())
  }

  return draw()
}
