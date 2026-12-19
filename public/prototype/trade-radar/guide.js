import { guide, tier } from './guide-copy.js?v=2'

const seenKey = 'trade-radar.guide.seen'
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

// Keep the guide's product buttons synced with the main preset navigation.
export function renderGuide(dialog, zh, inWalkthrough, onWalkthrough, markets, onPreset) {
  const t = pair => esc(pair[zh ? 1 : 0])
  dialog.setAttribute('aria-labelledby','guideTitle')
  dialog.innerHTML = `<div class="guide-body">
    <button class="guide-x" data-guide="close" aria-label="${t(guide.close)}">×</button>
    <small class="guide-kicker">${t(guide.kicker)}</small>
    <h2 id="guideTitle">${t(guide.title)}</h2>
    <p class="guide-answer">${t(guide.answer)}</p>
    <h3 id="guideProductsTitle">${t(guide.productsTitle)}</h3>
    <div class="guide-products" role="group" aria-labelledby="guideProductsTitle">
      ${markets.map((market,i)=>`<button type="button" data-guide-preset="${i}">
        <strong>${t(market.product)}</strong><small>${t(market.country)}</small><span class="who">${t(market.who)}</span>
      </button>`).join('')}
    </div>
    <h3>${t(guide.stepsTitle)}</h3>
    <ol class="guide-steps">${guide.steps.map(s=>`<li>${t(s)}</li>`).join('')}</ol>
    <h3>${t(guide.labelsTitle)}</h3>
    <ul class="guide-tiers">${guide.tiers.map(([k,en,cn])=>`<li><b class="score ${tierClass(k)}">${k==='?'?(zh?'未知':'Unknown'):k}</b><span>${esc(zh?cn:en)}</span></li>`).join('')}</ul>
    <p class="guide-terms">${t(guide.terms)}</p>
    <p class="guide-demo">${t(guide.demo)}</p>
    <div class="guide-actions">
      <button class="guide-go" data-guide="${inWalkthrough?'close':'walkthrough'}">${t(inWalkthrough?guide.go:guide.start)}</button>
      ${inWalkthrough?'':`<button class="guide-list" data-guide="close">${t(guide.list)}</button>`}
    </div></div>`
  dialog.onclick = e => {
    const preset = e.target.closest('[data-guide-preset]')?.dataset.guidePreset
    if (preset !== undefined && markets[Number(preset)]) {
      dialog.close()
      onPreset(Number(preset))
      return
    }
    const action = e.target.closest('[data-guide]')?.dataset.guide
    if (e.target===dialog || action==='close') dialog.close()
    if (action==='walkthrough') { dialog.close(); onWalkthrough() }
  }
}

export const tierClass = k => ({A:'high',B:'mid',C:'low','?':'na'})[k]
export { tier }

// Opens once per browser session on a first visit. ?guide=0 skips it for the rest of the session,
// since the page rewrites its own address and a reload would otherwise lose the flag.
export function autoOpen(dialog, params) {
  try {
    const seen = sessionStorage.getItem(seenKey)
    sessionStorage.setItem(seenKey,'1')
    if (seen || params.get('guide')==='0') return
  } catch { return }
  dialog.showModal()
}
