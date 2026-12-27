import { guide, tier } from './guide-copy.js?v=auto'

const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

// Keep the guide's product buttons synced with the main preset navigation.
export function renderGuide(dialog, zh, inWalkthrough, onWalkthrough, markets, current, onPreset) {
  const t = pair => esc(pair[zh ? 1 : 0])
  dialog.setAttribute('aria-labelledby','guideTitle')
  dialog.innerHTML = `<div class="guide-body">
    <button class="guide-x" data-guide="close" aria-label="${t(guide.close)}">×</button>
    <small class="guide-kicker">${t(guide.kicker)}</small>
    <h2 id="guideTitle">${t(guide.title)}</h2>
    <p class="guide-answer">${t(guide.answer)}</p>
    <div class="guide-trial">
      <h3>${t(guide.trialTitle)}</h3>
      <ol>${guide.trial.map(step=>`<li>${t(step)}</li>`).join('')}</ol>
      <div class="trial-links">
        <button type="button" data-guide="pick">${t(guide.trialPick)}</button>
        <a href="play/?lang=${zh?'zh':'en'}">${t(guide.trialStory)}</a>
      </div>
    </div>
    <h3>${t(current?guide.caseTitle:guide.stepsTitle)}</h3>
    <ol class="guide-steps">${(guide.cases[current]??guide.steps).map(s=>`<li>${t(s)}</li>`).join('')}</ol>
    <h3>${t(guide.nextTitle)}</h3>
    <ul class="guide-next"><li>${t(guide.afterTalk)}</li><li>${t(guide.ownList)} <button type="button" class="guide-own" data-guide="close" data-own-list aria-haspopup="dialog">${t(guide.ownOpen)}</button></li></ul>
    <h3 id="guideProductsTitle">${t(guide.productsTitle)}</h3>
    <div class="guide-products" role="group" aria-labelledby="guideProductsTitle">
      ${markets.map((market,i)=>`<button type="button" data-guide-preset="${i}">
        <strong>${t(market.product)}</strong><small>${t(market.country)}</small><span class="who">${t(market.who)}</span>
      </button>`).join('')}
    </div>
    <h3>${t(guide.labelsTitle)}</h3>
    <ul class="guide-tiers">${guide.tiers.map(([k,en,cn])=>`<li><b class="score ${tierClass(k)}">${k==='?'?(zh?'未知':'Unknown'):k}</b><span>${esc(zh?cn:en)}</span></li>`).join('')}</ul>
    <p class="guide-terms">${t(guide.terms)}</p>
    <p class="guide-demo">${t(guide.demo)}</p>
    <div class="guide-actions">
      <button class="guide-go" data-guide="${inWalkthrough?'close':'walkthrough'}">${t(inWalkthrough?guide.go:guide.start)}</button>
      ${inWalkthrough?'':`<button class="guide-list" data-guide="close" data-view="full">${t(guide.list)}</button>`}
    </div></div>`
  dialog.onclick = e => {
    const preset = e.target.closest('[data-guide-preset]')?.dataset.guidePreset
    if (preset !== undefined && markets[Number(preset)]) {
      dialog.close()
      onPreset(Number(preset))
      return
    }
    const action = e.target.closest('[data-guide]')?.dataset.guide
    if (action==='pick') {
      dialog.close()
      const product=document.querySelector('#markets [aria-pressed="true"]') || document.querySelector('#markets button')
      product?.focus({preventScroll:true})
      product?.scrollIntoView({block:'center',inline:'nearest'})
      return
    }
    if (e.target===dialog || action==='close') dialog.close()
    if (action==='walkthrough') { dialog.close(); onWalkthrough() }
  }
}

export const tierClass = k => ({A:'high',B:'mid',C:'low','?':'na'})[k]
export { tier }
