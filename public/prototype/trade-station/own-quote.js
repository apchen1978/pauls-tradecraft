import { createStandards } from './own-standards.js?v=auto'
import { showChecks, validPair, recommend, canReviewException } from './own-checks.js?v=auto'
import { openProductPage } from '../trade-radar/product-link.js?v=auto'
import {optionsPanel,showOptions,toggleOption,optionError,showEffects} from './own-options.js?v=auto'
import {quote, units, measured} from './own-model.js?v=auto'

const usd = n => (n<0?'−':'')+'US$'+(Math.abs(n)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const sample = zh => ({product:zh?'不鏽鋼保鮮盒':'Steel lunch boxes',market:zh?'加拿大':'Canada',
  unit:'set',qty:'2000',price:'12.00',cost:'8.50',cut:'0'})

export function ownQuote(dialog,openResearch) {
  let zh, example=true, draft, values
  const get = sel=>dialog.querySelector(sel)
  const t = (cn,en)=>zh?cn:en

  const standards = createStandards(t, applyStandard)
  function identity() {
    // The two translated sample labels identify the same example.
    const original = sample(zh)
    if (values.product === original.product && values.market === original.market) {
      return {...sample(false),family: values.family}
    }
    return values
  }

  function draw(){
    const expanded=get('#oq-options')?.open
    const input=(key,label,limit=20,mode='decimal')=>`<label>${label}<input data-q="${key}" inputmode="${mode}" maxlength="${limit}" autocomplete="off" spellcheck="false"></label>`
    dialog.innerHTML=`<div class="oq-top">
      <div><small>MY BUSINESS　/　${t('本機試算','LOCAL ESTIMATE')}</small>
        <h2 id="oq-title">${t('客戶要折 5%，還剩多少？','What’s left after a 5% discount?')}</h2></div>
      <div><button type="button" data-q-lang>${t('EN','中文')}</button>
      <button type="button" data-q-close aria-label="${t('關閉','Close')}">×</button></div></div>
      <div class="oq-main">
        <div class="oq-form">
          <div class="oq-switch"><b id="oq-mode"></b>
            <button type="button" data-q-find>${t('找買家','Find buyers')} ↗</button>
            <button type="button" data-q-switch></button>
          </div>
          <div class="oq-fields">
            ${input('product',t('產品','Product'),80,'text')}
            ${input('market',t('目標市場','Market'),40,'text')}
            <label>${t('計價單位','Pricing unit')}<select data-q="unit">${Object.entries(units).map(([id,pair])=>`<option value="${id}">${t(...pair)}</option>`).join('')}</select></label>
            ${input('qty',t('訂單數量','Quantity'))}
            ${input('price',t('每單位售價 · USD','Unit price · USD'))}
            ${input('cost',t('每單位成本 · USD','Unit cost · USD'))}
          </div>
          <label class="oq-family">${t('品類（選填）','Category (optional)')}
            <input data-q="family" maxlength="40" autocomplete="off" placeholder="${t('如帆布袋，留空按品名比對','e.g. Totes, or match by name')}">
          </label>
          <p class="oq-note">${t('售價與成本用同一單位。「找買家」只帶產品與市場。離開本頁即清除試算。','Use the same unit for price and cost. Find buyers carries only the product and market. Leaving clears the quote.')}</p>
          ${optionsPanel(t)}
          <button type="button" data-show-standards aria-haspopup="dialog">
            ${t('我的標準與結案回顧','My limits & order review')}<span aria-hidden="true">→</span>
          </button>
        </div>
        <div class="oq-result" tabindex="-1">
          <div class="oq-offer" role="group" aria-label="${t('折扣試算','Discount comparison')}">
            <button type="button" data-quote-cut="0">${t('原價','List price')}</button>
            <button type="button" data-quote-cut="5">${t('折 5%','5% off')}</button>
            ${input('cut',t('自訂 %','Other %'),6)}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <p id="oq-error" hidden></p>
            <div id="oq-totals">
              <small>${t('預估訂單貢獻','Estimated order contribution')}</small>
              <div class="oq-amount"><strong id="quote-now"></strong><b id="oq-percent"></b></div>
              <div id="oq-reminder" hidden></div>
              <div id="oq-verdict"></div>
              <p id="oq-change"></p>
              <dl>${[['offer',t('試算單價','Quoted unit price')],['sales',t('訂單金額','Order value')],['listed',t('已列成本','Listed costs')],['rate',t('貢獻率','Contribution margin')]].map(([k,label])=>`<div><dt>${label}</dt><dd id="oq-${k}"></dd></div>`).join('')}</dl>
              <dl id="oq-breakdown" hidden></dl>
              <section id="oq-checks"></section>
              <a id="oq-judgment" href="judgment/?lang=${zh?'zh':'en'}" target="_blank" rel="noopener noreferrer">${t('獨立案例 · 便宜 30 美分，值得換廠嗎？','Separate case · Switch for 30¢ less?')} ↗</a>
            </div>
          </div>
        </div>
      </div>
      <div class="oq-foot"><p>${t('示範試算，成效未驗證。未填的運費、關稅及資金成本未計入，報價須由負責人確認。','Illustrative estimate. Results unverified. Unlisted freight, duty and financing are excluded. Confirm terms before quoting.')}</p>
        <button type="button" data-q-research>${t('另開 AI 找買家與六站流程','Open AI buyer research & six stops')} ↗</button></div>`
    get('#oq-options').open=!!expanded
    showOptions(dialog,values,t,example && draft)
    for(const el of dialog.querySelectorAll('[data-q]')) {
      el.value=values[el.dataset.q]??''
      // Preserve the visitor's draft while comparing it with the original example.
      el.disabled=!!(example && draft && el.dataset.q!=='cut')
    }
    update()
  }

  function update(){
    get('#oq-mode').textContent=example?t('範例資料','Sample data'):values.fromSample?t('修改範例','Edited example'):t('我的產品','My product')
    get('[data-q-switch]').textContent=example?(draft?t('回我的試算','Resume my quote'):t('換我的產品','Use my product')):t('看範例','View example')
    get('#oq-judgment').hidden=!example
    const result=quote(values)
    showEffects(dialog,values,result,t,usd)
    showChecks(get('#oq-checks'),result,values.standards ?? {},t,values.exceptions)
    const verdict = get('#oq-verdict')
    const reminder = get('#oq-reminder')
    if (get('.oq-state')?.closest('[data-level="3"]')) verdict.after(reminder)
    else verdict.before(reminder)
    verdict.replaceChildren(...dialog.querySelectorAll('#oq-checks .oq-decision, #oq-checks .oq-action'))
    standards.sync(identity(), result, reminder)
    get('[data-q-jump]').textContent=(result.error?t('檢查輸入','Check inputs'):t('預估貢獻 ','Contribution ')+usd(result.now))+' ↓'
    get('#oq-title').textContent=+values.cut>0 && result.error!=='cut'
      ? t(`折 ${+values.cut}% 後，還剩多少？`,`What’s left after ${+values.cut}% off?`)
      : t('客戶要折 5%，還剩多少？','What’s left after a 5% discount?')
    for(const el of dialog.querySelectorAll('[data-q]')) el.setAttribute('aria-invalid',String(result.error===el.dataset.q || (result.error==='partCostExceedsUnit' && el.dataset.q==='partCost')))
    for(const btn of dialog.querySelectorAll('[data-quote-cut]'))btn.setAttribute('aria-pressed',String(result.error!=='cut' && values.cut!=='' && +values.cut===+btn.dataset.quoteCut))
    const error = get('#oq-error')
    error.hidden=!result.error
    get('#oq-totals').hidden=!!result.error
    if(result.error) get('#quote-now').textContent=''
    if(result.error){
      const messages={
        product:t('先填產品名稱。','Enter a product name.'),
        market:t('請填目標市場。','Enter the destination market.'),
        qty:measured(values.unit)?t('數量須大於零，最多三位小數。','Use a positive quantity with up to three decimals.'):t('這個單位請填正整數。','Use a whole number greater than zero for this unit.'),
        price:t('售價最多兩位小數，折後金額須大於零。','Enter a price with up to two decimals. The discounted amount must be positive.'),
        cost:t('成本不能留白或為負，最多兩位小數。','Enter a nonnegative unit cost with up to two decimals.'),
        cut:t('折扣請填 0 到 99.99。','Enter a discount from 0 to 99.99.')
      }
      error.textContent=messages[result.error]||optionError(values,result.error,t)||t('請檢查輸入。','Check the highlighted value.')
      return
    }
    const {offer,price,now,gap,base,sales,listed,rate}=result
    get('#quote-now').textContent=usd(now)
    get('#oq-change').textContent=gap?t(`原本 ${usd(base)}，少了 ${usd(gap)}`,`Down ${usd(gap)} from ${usd(base)}`):
      +values.cut?t('單價取到美分，金額不變。','No change after rounding to cents.'):t('試按「折 5%」比較。','Try 5% off to compare.')
    get('#oq-offer').textContent=(price!==offer?usd(price)+' → ':'')+usd(offer)
    get('#oq-sales').textContent=usd(sales)
    get('#oq-listed').textContent=usd(listed)
    get('#oq-rate').textContent=rate.toFixed(2)+'%'
    get('#oq-percent').textContent=rate.toFixed(2)+'%'
  }

  function applyStandard(id, pair) {
    values.exceptions = {}
    values.standards ??= {}
    if (pair) values.standards[id] = pair
    else delete values.standards[id]
    refreshCheck(id)
  }

  function refreshCheck(id) {
    update()
    const row = get(`[data-check="${id}"]`)
    const more = row.closest('.oq-more')
    if (more) more.open = true
    row.open = true
    row.querySelector('summary').focus()
  }

  // Reveal the controls only when the newly opened panel extends past the dialog.
  dialog.addEventListener('toggle', event => {
    const panel = event.target
    if (!panel.open || !panel.matches('details[data-check], details.oq-review')) return
    const bounds = panel.getBoundingClientRect()
    const frame = dialog.getBoundingClientRect()
    if (bounds.bottom <= frame.bottom && bounds.top >= frame.top) return
    panel.scrollIntoView({block: bounds.height > frame.height ? 'start' : 'nearest', behavior: 'instant'})
  }, true)

  dialog.onsubmit = event => {
    event.preventDefault()
    const form = event.target
    const exception = form.dataset.exception
    if (exception) {
      const reason = form.elements.reason.value.trim()
      const result = quote(values)
      const row = recommend(result, values.standards).find(item => item.id === exception)
      if (!reason || !values.standards?.[exception] || !canReviewException(row, result)) return
      values.exceptions ??= {}
      values.exceptions[exception] = reason
      refreshCheck(exception)
      return
    }
    const id = form.dataset.standard
    const goal = form.elements.goal.valueAsNumber
    const limit = form.elements.limit.valueAsNumber
    if (!validPair(id, goal, limit)) {
      form.querySelector('[role=alert]').hidden = false
      form.elements.limit.focus()
      return
    }
    const previous = values.standards?.[id]
    const edited = Array.from(form.querySelectorAll('input')).some(field => field.valueAsNumber !== Number(field.defaultValue))
    const choice = edited ? 'changed' : previous?.choice ?? 'adopted'
    applyStandard(id, {goal, limit, choice})
  }

  dialog.oninput=e=>{
    const standard = e.target.closest('[data-standard]')
    if (standard) {
      const detail = standard.closest('.oq-detail')
      const review = detail.querySelector('details.oq-review')
      if (review) review.hidden = true
      standard.querySelector('button').textContent = t('套用門檻','Apply limits')
      return
    }
    const {q}=e.target.dataset
    if(!q)return
    if(example && q!=='cut'){
      if(draft)return
      example=false
      // Mark edits to a prefilled example separately from a blank, user-entered quote.
      values.fromSample=true
    }
    if(q==='unit' && e.target.value!==values.unit) {
      for(const k of ['reserve','minimum','per','length','width','mix','colorMin','customPer','partMin','partCost'])delete values[k]
    }
    values.exceptions = {}
    if (['product','market','family'].includes(q)) {
      for (const [id, pair] of Object.entries(values.standards ?? {})) {
        if (pair.choice === 'saved') delete values.standards[id]
      }
    }
    values[q]=e.target.value
    if(q==='unit')showOptions(dialog,values,t,false)
    if(!example)draft=values
    update()
  }
  dialog.onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    if (btn.hasAttribute('data-show-standards') || btn.dataset.saveForNext) {
      standards.open(btn.dataset.saveForNext)
      return
    }
    if (btn.hasAttribute('data-q-find')) return openProductPage('../trade-radar/find/', zh, values)
    if (btn.dataset.revoke) {
      delete values.exceptions[btn.dataset.revoke]
      return refreshCheck(btn.dataset.revoke)
    }
    if (btn.dataset.default) return applyStandard(btn.dataset.default, null)
    if(btn.hasAttribute('data-q-jump')){
      const target=get('.oq-result')
      target.focus({preventScroll:true})
      target.scrollIntoView({block:'start'})
      return
    }
    if(btn.dataset.trait || btn.hasAttribute('data-q-clear')){
      values.exceptions = {}
      toggleOption(values,btn.dataset.trait||'clear',example)
      showOptions(dialog,values,t,example && draft)
      update()
      if(!btn.dataset.trait)get('#oq-options summary').focus()
      return
    }
    if(btn.hasAttribute('data-q-close'))dialog.close()
    if(btn.hasAttribute('data-q-research')){dialog.close();openResearch()}
    if(btn.hasAttribute('data-q-lang')){
      zh=!zh
      if(example)values={...values,product:sample(zh).product,market:sample(zh).market}
      dialog.lang=zh?'zh-Hant':'en'
      draw()
      get('[data-q-lang]').focus()
    }
    if(btn.hasAttribute('data-q-switch')){
      get('#oq-options').open=false
      example=!example
      values=example?sample(zh):draft??{product:'',market:'',unit:'piece',qty:'',price:'',cost:'',cut:'0'}
      if(!example)draft=values
      draw()
      get(example?'[data-quote-cut="5"]':'[data-q=product]').focus()
    }
    if(btn.dataset.quoteCut!==undefined){
      values.exceptions = {}
      values.cut=btn.dataset.quoteCut
      get('[data-q=cut]').value=values.cut
      update()
    }
  }
  return (language, incoming)=>{
    if (incoming && !draft) draft = {...incoming,unit:'piece',qty:'',price:'',cost:'',cut:'0'}

    zh=language
    dialog.lang=zh?'zh-Hant':'en'
    example=!draft
    values=draft??sample(zh)
    draw()
    dialog.showModal()
    if (incoming) get('[data-q=' + (!values.product ? 'product' : !values.market ? 'market' : 'qty') + ']').focus()
    dialog.scrollTop=0
  }
}
