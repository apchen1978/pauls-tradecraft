import {progress} from './deal-progress.js?v=auto'
import {note} from './evidence-notes.js?v=auto'
import {photos} from './opportunity.js?v=auto'
import { guide, tier } from './guide-copy.js?v=auto'

const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

// Keep the guide's product buttons synced with the main preset navigation.
export function renderGuide(dialog, zh, inWalkthrough, onWalkthrough, markets, current, onPreset) {
  const t = pair => esc(pair[zh ? 1 : 0])
  const product=markets.find(m=>m.id===current)
  const proof=current&&note(current,1,zh)
  const sample=product&&proof&&!inWalkthrough
  dialog.setAttribute('aria-labelledby','guideTitle')
  dialog.innerHTML = `<div class="guide-body">
    <button class="guide-x" data-guide="close" aria-label="${t(guide.close)}">×</button>
    <div class="gb-cover">
      <small class="guide-kicker">${t(guide.kicker)}</small>
      <h2 id="guideTitle">${t(guide.title)}</h2>
      <p class="guide-answer">${t(guide.answer)}</p>
      <small>${t(guide.practice)}</small>
    </div>
    <section class="gb-first">
      ${progress(1,zh)}
      <div class="gb-buttons">
        <button data-guide="${inWalkthrough?'close':'walkthrough'}">${t(inWalkthrough?guide.go:guide.entry)} →</button>
        ${sample?`<button data-guide="example" aria-haspopup="dialog">${t(guide.outcome)}</button>`:''}
      </div>
      ${sample?`<div class="gb-case">
        <img src="${photos[current]}-800.webp" width="106" height="94" alt="">
        <div><small>${t(product.country)}　/　${t(product.product)}</small><h3>${esc(proof.question)}</h3></div>
      </div>`:''}
      <ol class="guide-steps">${(guide.cases[current]??guide.steps).map(s=>`<li>${t(s)}</li>`).join('')}</ol>
      ${sample?`<details class="gb-proof"><summary>${t(guide.insight)}</summary><p>${esc(proof.answer)}</p></details>`:''}
    </section>
    <div class="guide-trial">
      <h3>${t(guide.trialTitle)}</h3>
      <ol>${guide.trial.map(step=>`<li>${t(step)}</li>`).join('')}</ol>
      <p>${t(guide.lesson)}</p>
      <div class="trial-links">
        <button type="button" data-guide="pick">${t(guide.trialPick)}</button>
        <a href="play/?lang=${zh?'zh':'en'}">${t(guide.trialStory)}</a>
      </div>
    </div>
    <h3>${t(guide.nextTitle)}</h3>
    <ul class="guide-next"><li>${t(guide.afterTalk)} <a class="gb-own" href="find/?lang=${zh?'zh':'en'}">${t(guide.real)}</a></li><li>${t(guide.ownList)} <button type="button" class="guide-own" data-guide="close" data-own-list aria-haspopup="dialog">${t(guide.ownOpen)}</button></li></ul>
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
      <button class="guide-go" data-guide="back">${t(guide.start)}</button>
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
    if(action==='example'){
      const entry=document.querySelector('#dealJourney [data-dj-preview]')
      if(entry){dialog.close();entry.click()}
      else{dialog.close();onWalkthrough()}
      return
    }
    if(action==='back'){dialog.close();return}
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
