import { takeProduct } from '../trade-radar/product-link.js?v=auto'
import {addExercise,rememberExercise} from './judgment/desk.js?v=auto'
import { ownQuote } from './own-quote.js?v=auto'
import {cycleProfile} from './cycle-profiles.js?v=auto'
import { renderLessons, lessonChecks } from './sg-lessons.js?v=auto'
import { renderClose } from './sg-close.js?v=auto'
import { SG, caseFile, matchesBaseline, currentRevision } from './sg-order.js?v=auto'
import { fulfilmentDialog, fulfilmentPanel, reviewStatus, clearFactory, setFactory } from './sg-fulfilment.js?v=auto'
import { openTool, toolsPanel } from './sg-tools.js?v=auto'
import { sgOverview } from './sg-overview.js?v=auto'
import { renderReview } from './review.js?v=auto'
import { startRelay, stationScene, frameScene } from '../trade-radar/relay.js?v=auto'
import { snapshot, restore } from './review-model.js?v=auto'
import { samples, validLot, sendLot, rememberStation, takeReturn, costs as LINE } from './lot.js?v=auto'
import { approved, setApproval, setExtraItems, caseItems, reconcile, STOPS, val, check, ranked, picked, blocking, route, money, breakEven, ceiling, days, compareRoutes, openItems, next, short, goodsPrice } from './case.js?v=auto'
import { instruction, read, ask } from './run.js?v=2'

const incomingProduct = takeProduct()
const params=new URLSearchParams(location.search)
let zh=(params.get('lang')||navigator.language).startsWith('zh')
const t=(cn,en)=>zh?cn:en
const say2=pair=>pair[zh?0:1]
const $=s=>document.querySelector(s)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const usd=n=>(n<0?'−':'')+'US$'+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:0})
const usd2=n=>(n<0?'−':'')+'US$'+Math.abs(n).toFixed(2)
const left=n=>(n<0?t('賠 ','loses '):t('剩 ','leaves '))+usd(Math.abs(n))
const count=n=>n.toLocaleString('en-US')
const units=n=>count(n)+' '+esc(c.product.unit)
const join=a=>a.join(t('、',', '))
const NAME={find:['找客戶','Find buyers'],contact:['初次接觸','First contact'],sample:['樣品','Samples'],deal:['談條件','Terms'],make:['打樣與生產','Production'],ship:['離港之前','Before sailing']}
const ASKS={find:['先問哪一家？','Which company first?'],contact:['第一次怎麼開口？','What do we say first?'],sample:['樣品什麼時候寄？','When do samples go out?'],deal:['這個價能答應嗎？','Can we agree to this price?'],make:['用哪一種做法？','Which way do we make it?'],ship:['出貨前還要確認什麼？','What is left to check before it ships?']}
const TIER={ENGAGE:['先聯絡','Contact'],VERIFY:['先查證','Check first'],HOLD:['先放著','Set aside'],EXCLUDE:['不用找','Skip']}
const MISS={buyer:['會不會自己下單','places its own orders'],category:['產品合不合','sells this kind of product'],imports:['會不會進口','imports'],asia:['買不買亞洲貨','buys from Asia'],source:['有沒有官網資料','has its own public page']}
const LEG={mould:['開模','Mould'],sample:['打樣','Sample'],approve:['買方核准','Approval'],make:['生產','Production'],sea:['海運','Sea']}
const BASIS={found:['查到','Found'],assumed:['先估','Guess'],yours:['你定的','Yours']}
const PIC={find:'/images/cover-biz-lead-800.webp',contact:'/images/cover-biz-decision-800.webp',sample:'/images/interlude-sample.webp',deal:'/images/cover-biz-profit-800.webp',make:'/images/cover-biz-supplier-800.webp',ship:'/prototype/before-sailing/harbor-800.webp'}
const caseArt={
  'jp-pet-bowl':'bowl','de-curtain':'curtain','ae-wallpaper':'wallpaper','us-carryon':'carryon',
  'sg-backpack':'backpack','uk-umbrella':'umbrella','au-flask':'flask','us-tools':'tools'
}
const CASES=samples.map(([id,...name])=>[id,caseArt[id],name])
const MORE={
  find:l=>[[`/prototype/trade-radar/?lang=${l}${c.market.radar?'&product='+c.market.radar:''}`,'TradeRadar',t('改供貨條件，看先找誰；再和模擬買家練習','Change your supply terms, see who comes first, then practise with a simulated buyer')]],
  contact:l=>[[`/commercial-pack/?lang=${l}`,'Commercial Pack',t('把產品整理成買家看得懂的簡報和規格卡','Turn the product into a deck and a spec card a buyer can use')]],
  sample:l=>[[`/prototype/trade-show-samples/?lang=${l}`,t('展後送樣決策','The Sample Decision'),t('三張名片，樣本該寄給誰','Three business cards. Who gets the samples?')]],
  deal:l=>[[`https://apchen1978.github.io/trade-profit-navigator-demo/?case=gulf-001${l==='en'?'&lang=en':''}`,t('貿易利潤導航','Trade Profit Navigator'),t('付款晚、運費漲，哪一項最先吃掉利潤','Late payment or higher freight: which one eats the profit first')],[`/prototype/concession-map/?lang=${l}`,t('讓到哪裡','How Far to Bend'),t('客戶要求讓步時，守住哪一條','When a client wants more, which line do you hold')]],
  make:l=>[[`/prototype/supplier-scorecard/?lang=${l}`,t('供應商評級台','Supplier Scorecard'),t('三家工廠，誰能當主力','Three factories. Who can be the main one?')],[`/prototype/match-the-approved-lamp/?lang=${l}`,t('說好的那一盞','Match the Approved Lamp'),t('量產和核准樣不一樣，怎麼辦','What to do when production does not match the approved sample')]],
  ship:l=>[[`/prototype/before-sailing/?lang=${l}`,t('離港之前','Before Sailing'),t('晚收錢 30 天，要多墊多少','Paid 30 days late: how much more do you put up?')],[`/prototype/one-container-12-steps/?lang=${l}`,t('出海前的 12 步','12 Steps Before One Container Ships'),t('一個貨櫃離港前的每一步','Every step before one container leaves')]]
}
let c,stop='find',shown=''
let orderId, fxEstimate
let toolResults = {}

function recheckTerms() {
  delete c.sgChecks
  toolResults = {}
  fxEstimate = null
  c.choices.closed = []
  // Further edits must not dismiss a pending reapproval.
  const mustRecheck = approved(c) || c.choices.recheck === true
  setApproval(c,false)
  c.choices.recheck = mustRecheck
}

function applyTerms(tool, proposal, value) {
  if (proposal.qty !== c.inputs.qty.v || proposal.price !== c.inputs.price.v ||
      proposal.payment !== (c.sgPayment ?? 'pending')) recheckTerms()
  if (proposal.qty !== c.inputs.qty.v) clearFactory(c)
  c.inputs.qty = {v:proposal.qty,basis:'yours',note:''}
  c.inputs.price = {v:proposal.price,basis:'yours',note:''}
  c.sgPayment = proposal.payment
  toolResults[tool] = value
  draw()
  const section = $('#sg-tools')
  section.querySelector('[data-tool="'+tool+'"]').focus({preventScroll:true})
  section.scrollIntoView({block:'center'})
}
let relay=null, writeOff=false, invalidOffer=false

function nextOrder() {
  if(shown===SG.id) {
    clearFactory(c)
    delete c.sgChecks
  }
  if(cycleProfile(shown)) c.sgNewOrder=true
  toolResults = {}
  relay=null
  invalidOffer=false
  writeOff=false
  orderId = crypto.randomUUID()
  fxEstimate = null
  c.choices.closed = []
  setApproval(c, false)
  c.choices.sample = null
  c.choices.contact = null
  stop = 'deal'
  draw()
  const target=$('#lesson-title') || $('.review-start')
  target.focus({ preventScroll: true })
  const section=$('.lesson-panel') || target
  section.scrollIntoView({ block: 'start' })
  const note = document.createElement('p')
  note.className = 'review-next'
  note.textContent = t('下一筆先沿用原條件。試著改單價或數量，再看預留後剩多少。買方與樣品須重新確認。','The next order starts with the same terms. Try another price or quantity. Recheck buyer and sample approvals.')
  $('#review-host').append(note)
}

const src=id=>c.sources.find(s=>s.id===id)
const cite=id=>{const s=src(id);return s&&id!=='masked'?`<a class="cite" target="_blank" rel="noopener noreferrer" href="${esc(s.url)}" title="${esc(s.title)}">${t('來源','source')} ↗</a>`:''}
const tag=k=>`<i class="b-${c.inputs[k].basis}">${say2(BASIS[c.inputs[k].basis])}</i>`
const field=(k,label,unit)=>`<label>${label} ${tag(k)}<span><input type="number" inputmode="decimal" min="0" step="any" data-in="${k}" value="${k==='goods'?goodsPrice(c):val(c,k)}"><em>${unit}</em></span>${c.inputs[k].note?`<small>${esc(c.inputs[k].note)} ${c.inputs[k].src?cite(c.inputs[k].src):''}</small>`:''}</label>`
const pick=(k,list,now)=>`<div class="picks" role="group">${list.map(o=>`<button type="button" data-pick="${k}" data-v="${esc(o.id)}" aria-pressed="${o.id===now}"><b>${esc(o.name)}</b>${o.means?`<span>${esc(o.means)}</span>`:''}<small>${esc(o.note)}</small></button>`).join('')}</div>`
const items=at=>{const l=caseItems(c).filter(o=>o.stop===at);return l.length?`<ul class="todo">${l.map(o=>`<li><label><input type="checkbox" data-close="${o.id}" ${o.blocked?'disabled':''} ${c.choices.closed.includes(o.id)?'checked':''}><span><b>${esc(o.t)}</b><small>${esc(o.who)}${o.src?' · '+cite(o.src):''}</small></span></label></li>`).join('')}</ul>`:''}
const three=(ai,sum,you)=>`<div class="three"><section><h3>${t('AI 查了什麼','What AI looked up')}</h3>${ai}</section><section><h3>${t('程式算了什麼','What the program worked out')}</h3>${sum}</section><section class="you"><h3>${t('要你決定','What you decide')}</h3>${you}</section></div>`
const list=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`
const missing=l=>join(l.map(k=>say2(MISS[k])))

// One common zero-centred scale for all routes, not a forecast or a second scoring model.
function currentLot(){
  const {qty,sales,cost,lines}=money(c)
  return {v:1,at:Date.now(),id:shown,route:c.choices.route,qty,price:val(c,'price'),sales,cost,lines}
}
function riskLink(){
  if(!samples.some(([id])=>id===shown)) return `<p>${t('自訂案件不傳送資料。','Custom cases stay here. ')}<a href="../after-rate-decision/?lang=${zh?'zh':'en'}">${t('前往《一碼之後》手動輸入','Enter figures manually in After the Rate Decision')}</a></p>`
  if(!validLot(currentLot())) return `<p role="alert">${t('請核對首批成本、數量和單價。單價須為正數，最多兩位小數，訂單金額為 1 至 1,000 萬美元。','Check costs and quantity. Use a positive price with up to two decimals and USD 1–10,000,000 in sales.')}</p>`
  return `<div class="lot-link"><button type="button" id="lot-open">${t('拿這筆訂單試算議價與匯率風險','Test negotiation and FX risk for this order')} →</button>
    <small>${t('只帶首批數字和方案。示範訂單在這個分頁暫存 10 分鐘，套用後可帶回匯率試算。','Only the lot figures and route travel. Return with the FX scenario within 10 minutes in this tab.')}</small></div>`
}
function productionCompare(){
  const rows=compareRoutes(c)
  const scale=Math.max(1,...rows.filter(r=>Number.isFinite(r.left)).map(r=>Math.abs(r.left)))
  const bar=n=>{
    if(!Number.isFinite(n))return ''
    const w=Math.abs(n)/scale*100
    return `<rect class="${n<0?'route-loss':'route-gain'}" x="${n<0?100-w:100}" y="3" width="${w}" height="8" rx="1.5"/>`
  }
  return `<div class="route-comparison">
    <h4>${t('第一批盈虧 × 抵達天數','First-lot result × days to arrival')}</h4>
    <div class="route-scale" aria-hidden="true"><span>${t('虧損','Loss')}</span><span>US$0</span><span>${t('剩餘','Surplus')}</span></div>
    <ol class="route-results">${rows.map((r,i)=>{
      const selected=r.id===c.choices.route
      // A small nonzero result must not read as break-even after whole-dollar rounding.
      const result=!Number.isFinite(r.left)?t('待核','Check input'):r.left!==0&&Math.abs(r.left)<.005?(r.left>0?'+':'−')+'<US$0.01':(r.left>0?'+':'')+(r.left!==0&&Math.abs(r.left)<.5?usd2(r.left):usd(r.left))
      const duration=Number.isFinite(r.total)?r.total+' '+t('天','days'):t('待核','Check input')
      return `<li data-route-result="${esc(r.id)}"${selected?' aria-current="true" class="route-selected"':''}>
        <b class="route-name">${esc(c.routes[i].name)}</b>${selected?`<span class="route-choice">${t('已選','Selected')}</span>`:''}
        <div class="route-result-meta"><strong class="route-result-value ${r.left<0?'is-loss':''}">${esc(result)}</strong><span class="route-result-days">${duration}</span></div>
        <svg class="route-result-track" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><rect class="route-track-bg" width="200" height="14" rx="2"/>${bar(r.left)}<line class="route-zero" x1="100" x2="100" y1="0" y2="14" vector-effect="non-scaling-stroke"/></svg>
      </li>`
    }).join('')}</ol>
    <small>${t('依目前數量、單價與費用試算。續單不重複計一次性費用。','Uses current quantity, price and costs. Repeat orders skip the one-off costs.')}</small>
  </div>`
}

function headline(){
  const n=next(c),x=n.x
  if (shown===SG.id && n.key==='done' && (c.sgFactory || c.sgPending || c.sgChecks || lessonChecks(c,zh)?.length)) {
    return [reviewStatus(c,zh), t('由負責人確認放行。','Manager release required.')]
  }
  return {
    pick:()=>{const r=ranked(c)[0];return [t(`先問 ${r.x.name}`,`Ask ${r.x.name} first`),r.why.length?t(`${c.companies.length} 家裡，它只差 ${r.why.length} 題沒有答案。`,`Of ${c.companies.length} companies, it has the fewest open questions: ${r.why.length}.`):t('五題都有答案，可以聯絡。','All five questions have an answer. You can contact them.')]},
    ask:()=>[t(`先別報價，先問 ${x.name}：${x.ask}`,`No quote yet. Ask ${x.name}: ${x.ask}`),t(`還差 ${n.why.length} 題：${missing(n.why)}。`,`${n.why.length} still unknown: whether it ${missing(n.why)}.`)],
    other:()=>[t(`${x.name} 不適合，換一家`,`${x.name} is not a fit. Try another`),t('它的答案過不了關。回到第 1 站選下一家。','Its answers rule it out. Go back to stop 1 and choose the next one.')],
    contact:()=>[t(`可以聯絡 ${x.name} 了`,`You can contact ${x.name}`),t('選一個方式，開口時只問一個問題。','Choose how, and ask only one question.')],
    sample:()=>[t('決定樣品什麼時候寄','Decide when samples go out'),t('樣品要花錢，寄給會下單的人才值得。','Samples cost money. Send them to someone who can order.')],
    moq:()=>[t(`數量不夠：工廠最少要 ${units(c.product.moq)}`,`Too few: the factory needs at least ${units(c.product.moq)}`),t('提高數量，或問工廠小量加多少錢。','Raise the quantity, or ask what a smaller order would cost.')],
    loss:()=>[t(`先別答應：這批會賠 ${usd(-n.m.left)}`,`Do not agree yet: this order loses ${usd(-n.m.left)}`),t('調數量或價格，看到哪裡才打平。','Change the quantity or the price and see where it breaks even.')],
    open:()=>[t(`先確認：${n.o.t}`,`Check this first: ${n.o.t}`),n.stop==='ship'?t(`出貨前還有 ${n.n} 件事沒有答案。`,`Still open before shipping: ${n.n}.`):t(`答應前還有 ${n.n} 件事沒有答案。`,`Still open before you say yes: ${n.n}.`)],
    approve:()=>[t('條件齊了，等買方核准樣品','The terms are set. Wait for the sample to be approved'),t('核准前不要開始生產。','Do not start production before that.')],
    done:()=>[t('可以出貨了','Ready to ship'),t('每一項都有答案。真正的出貨仍由你拍板。','Every item has an answer. The final word is still yours.')]
  }[n.key]()
}

const VIEW={
  find:()=>{const x=picked(c);return three(
    `<ul class="cos">${ranked(c).map(r=>`<li><button type="button" data-co="${r.at}" aria-pressed="${c.choices.company===r.x.name}"><b>${esc(r.x.name)}</b><span class="t-${r.tier}">${say2(TIER[r.tier])}</span><small>${esc(r.x.role)}</small></button><p>${r.x.facts.map(f=>esc(f.t)+' '+cite(f.src)).join('<br>')}</p></li>`).join('')}</ul>${c.masked?`<small>${t('公開版用代號，背後是查得到的公司。','Names are hidden here. Each one stands for a real company we looked up.')}</small>`:''}`,
    `<p>${t('每家問五題，看哪家已經有最多答案：','Five questions for each company. Who already has the most answers?')}</p><ul class="known">${ranked(c).map(r=>`<li><b>${esc(r.x.name)}</b><span aria-hidden="true">${Object.keys(MISS).map(k=>`<i class="${r.why.includes(k)?'':'on'}"></i>`).join('')}</span><em>${r.why.length?t(`差 ${r.why.length} 題`,`${r.why.length} unknown`):t('五題都有答案','all five answered')}</em>${r.why.length?`<small>${missing(r.why)}</small>`:''}</li>`).join('')}</ul><small>${t('查不到就算沒有答案，不會當成「是」。','If we cannot find it, it counts as unknown, never as a yes.')}</small>`,
    x?`<p>${t('你選了','You chose')} <b>${esc(x.name)}</b>${t('。要問的是：','. Ask them:')}</p><blockquote>${esc(x.ask)}</blockquote>${blocking(x).map(k=>`<fieldset><legend>${t(say2(MISS[k])+'？','Does it '+{buyer:'place its own orders',category:'sell this kind of product',imports:'import',asia:'buy from Asia',source:'have its own public page'}[k]+'?')}</legend>${[['YES',t('問到了：是','They said yes')],['NO',t('不是','They said no')]].map(([v,w])=>`<button type="button" data-ans="${k}" data-v="${v}">${w}</button>`).join('')}</fieldset>`).join('')||`<p class="ok">${t('五題都有答案，可以聯絡。','All five are answered. You can contact them.')}</p>`}`:(r=>`<p>${t(`建議先問 <b>${esc(r.x.name)}</b>，它缺的答案最少。你也可以從名單選別家。`,`We suggest <b>${esc(r.x.name)}</b>: it has the fewest answers missing. You can choose another from the list.`)}</p><button type="button" class="gold" data-co="${r.at}">${t('就問這一家','Ask this one')}</button>`)(ranked(c)[0]))},
  contact:()=>three(
    `<p>${t('開口時說這三件事：','Say these three things:')}</p>${list(c.contact.say.map(esc))}`,
    picked(c)?`<p>${t('第一個問題只問這一句：','Then ask only this:')}</p><blockquote>${esc(picked(c).ask)}</blockquote>`:`<p>${t('先到第 1 站選一家公司。','Choose a company at stop 1 first.')}</p>`,
    pick('contact',c.contact.ways,c.choices.contact)+`<small>${t('這裡不寫信，也不代寄。','This page writes no letters and sends nothing.')}</small>`),
  sample:()=>three(
    `<p>${t('一份樣品要有：','A sample pack needs:')}</p>${list(c.sample.pack.map(esc))}`,
    `<p>${t('打樣約','A sample takes about')} <b>${route(c).sampleDays} ${t('天','days')}</b>${t('，用的是','. The route is ')}「${esc(route(c).name)}」${t('。','.')} ${cite(route(c).src)}</p>`,
    pick('sample',c.sample.ways,c.choices.sample)),
  deal:()=>{const m=money(c),again=money(c,{repeat:true}),q=breakEven(c),cap=ceiling(c),d=t('美元','US dollars');return three(
    `<div class="fields">${field('goods',t('工廠單價','Factory price'),d)}${field('freightPerCbm',t('每立方米海運','Sea freight per m³'),d)}${field('test',t('檢驗報告','Test report'),d)}${field('shelf',t(esc(c.market.name)+'零售價','Shelf price in '+esc(c.market.name)),esc(c.market.currency))}</div>`,
    `<p class="big ${m.left<0?'bad':''}">${left(m.left)[0].toUpperCase()+left(m.left).slice(1)}</p><table>${m.lines.filter(l=>l[1]).map(l=>`<tr><td>${say2(LINE[l[0]])}</td><td>${usd(l[1])}</td></tr>`).join('')}<tr><th>${t('賣','Sell')} ${units(m.qty)}</th><th>${usd(m.sales)}</th></tr></table>
     ${list([short(c)?`<b class="low">${t(`低於工廠最少訂量 ${units(c.product.moq)}`,`Below the factory minimum of ${units(c.product.moq)}`)}</b>`:'',q?t(`打平要 <b>${units(q)}</b>`,`Breaks even at <b>${units(q)}</b>`):t('這個單價，賣再多也不會打平','At this price no quantity breaks even'),
      m.lines.find(l=>l[0]==='setup')[1]?t(`第二批不用再付一次性費用，${left(again.left)}`,`A repeat order skips the one-off costs and ${left(again.left)}`):'',
      t(`照零售 ${val(c,'shelf')} ${esc(c.market.currency)}往回推，對方最多付得起 <b>${usd2(cap)}</b>${val(c,'price')>cap?'，你開的價太高了':''}`,`Working back from ${val(c,'shelf')} ${esc(c.market.currency)} on the shelf, the buyer can pay at most <b>${usd2(cap)}</b>${val(c,'price')>cap?'. Your price is too high':''}`)].filter(Boolean))}`,
    `<div class="fields">${field('price',t('你開的單價','Your unit price'),d)}${field('qty',t('這批數量','Quantity'),esc(c.product.unit))}</div><p class="review-quote" hidden></p>${items('deal')}`)},
  make:()=>{const d=days(c);return three(
    `<p>${t('三種做法的費用和時間','Cost and time for three routes')} ${cite(c.routes[0].src)}</p>${list(c.routes.map(r=>`<b>${esc(r.name)}</b>${t('：開頭費用',': ')} ${usd(r.setup)}${t('',' up front')}${r.perUnit?t(`，每${esc(c.product.unit)}多 ${usd2(r.perUnit)}`,`, plus ${usd2(r.perUnit)} each`):''}`))}`,
    `${productionCompare()}${riskLink()}<p class="route-timeline-label">${t('已選方案的時程','Selected route timeline')}</p><p class="big">${d.total} ${t('天','days')}</p><ol class="legs">${d.legs.map(l=>`<li data-grow="${l[1]}"><b>${l[1]}</b><small>${say2(LEG[l[0]])}</small></li>`).join('')}</ol><small>${t(`從打樣到抵達${esc(c.market.port)}。清關和內陸運送還沒算。`,`From the first sample to arrival in ${esc(c.market.port)}. Customs and local delivery are not included.`)}</small>`,
    pick('route',c.routes,c.choices.route)+items('make')+`<label class="ok-box"><input type="checkbox" data-approved ${approved(c)?'checked':''} ${!picked(c)||!c.choices.sample?'disabled':''}> ${t('買方已核准樣品，可以開始生產','The buyer has approved the sample. Production can start')}</label>${c.choices.recheck||!picked(c)||!c.choices.sample?'<p class="review-note">'+approvalNote()+'</p>':''}`)},
  ship:()=>{const m=money(c),n=openItems(c).length;return three(
    c.ship.facts.length?list(c.ship.facts.map(f=>esc(f.t)+' '+cite(f.src))):`<p>${t('還沒有查到進口規定。','No import rules found yet.')}</p>`,
    `<p>${t(`還有 <b>${n}</b> 件事沒有答案。`,`Still open: <b>${n}</b>.`)}</p><p>${t(`這批 ${units(m.qty)}，約 ${m.cbm.toFixed(2)} 立方米${m.cbm<1?'，不到 1 立方米也收 1 立方米的錢':''}。`,`${units(m.qty)} take up about ${m.cbm.toFixed(2)} m³${m.cbm<1?'. Under 1 m³ is still charged as 1 m³':''}.`)}</p>`,
    items('ship'))}
}
const approvalNote=()=>c.choices.recheck
  ? t('原核准與目前條件不符或缺少紀錄。請重新向買方確認樣品，並覆核付款與產品文件。','Approval missing or out of date. Reconfirm the sample with the buyer and review payment and product documents.')
  : t('請先選買方與送樣方式，再確認核准。','Choose a buyer and sample method before confirming approval.')
const settled=s=>{
  if(s==='find') return !!picked(c)&&!blocking(picked(c)).length
  if(s==='contact'||s==='sample') return !!c.choices[s]
  return caseItems(c).filter(o=>o.stop===s).every(o=>!o.blocked && c.choices.closed.includes(o.id))&&(s!=='make'||approved(c))&&(s!=='deal'||money(c).left>=0)
}
const arrow=(s,dir)=>`<button type="button" data-stop="${s}">${dir<0?'← ':''}${say2(NAME[s])}${dir>0?' →':''}</button>`

function draw(keep){
  const sg=shown===SG.id
  const standard=!sg && shown===c.id && !!cycleProfile(shown)
  const reconcileOrder=sg || (standard && !!picked(c))
  if(standard) {
    const checks=lessonChecks(c,zh)
    const owner=t('前單提醒 · 由負責人核對','Prior order · Manager review')
    setExtraItems(c,checks===null
      ? [{id:'history-unavailable',t:t('無法取得前單紀錄，請重新開啟核對。','Prior checks unavailable. Reopen to verify.'),who:owner,stop:'ship',blocked:true}]
      : checks.map(([id,text])=>({id,t:text,who:owner,stop:'ship'})))
  }
  const n=next(c),[h,why]=headline(),m=money(c),i=STOPS.indexOf(stop),l=zh?'zh':'en'
  const summary = shown === SG.id ? sgOverview(c, {
    zh, relay, invalidOffer, headline:[h,why], approvalNote, escape:esc, toolResults
  }) : `<section class="answer"><div class="say"><small>${esc(c.title)} · ${t('全案下一步','Next for this case')}</small><h1>${esc(h)}</h1><p>${esc(why)}</p>${c.choices.recheck?`<p class="review-note" role="status">${approvalNote()}</p>`:''}${n.stop!==stop?`<button type="button" class="gold" data-stop="${n.stop}">${t(`到第 ${STOPS.indexOf(n.stop)+1} 站處理`,`Go to stop ${STOPS.indexOf(n.stop)+1}`)}</button>`:''}</div>
    <img src="${esc(c.product.image)}" alt="${esc(c.product.name)}" width="1200" height="900">
    <dl><div><dt>${t(m.left<0?'第一批會賠':'第一批剩下',m.left<0?'First order loses':'First order leaves')}</dt><dd>${usd(Math.abs(m.left))}</dd></div><div><dt>${t('打樣到抵達','Sample to arrival')}</dt><dd>${days(c).total} ${t('天','days')}</dd></div><div><dt>${t('還沒有答案','Still open')}</dt><dd>${openItems(c).length} ${t('件事','items')}</dd></div></dl></section>`
  $('#app').innerHTML=`${summary}
    ${sg ? '<div id="sg-lessons"></div><div id="sg-close"></div>' :
      standard ? '<div id="order-lessons"></div><div id="order-close"></div>' : ''}
    <div id="review-host"></div>
    <nav aria-label="${t('六站','Six stops')}">${STOPS.map((s,k)=>`<button type="button" data-stop="${s}" aria-current="${s===stop?'step':'false'}" class="${settled(s)?'is-done':''}"><i>${settled(s)?'✓':k+1}</i>${say2(NAME[s])}</button>`).join('')}</nav>
    <article data-at="${stop}"><div class="head"><h2 tabindex="-1"><small>${t('目前位置 · ','Viewing · ')}${t(`第 ${i+1} 站`,`Stop ${i+1}`)} · ${say2(NAME[stop])}</small>${say2(ASKS[stop])}</h2><img src="${PIC[stop]}" alt="" width="800" height="356" loading="lazy"></div>${VIEW[stop]()}<div class="more"><b>${t('想看深一點','Look closer')}</b>${MORE[stop](l).map(([href,name,what])=>`<a href="${href}"${href.startsWith('https')?' target="_blank" rel="noopener noreferrer"':''}><strong>${name} ${href.startsWith('https')?'↗':'→'}</strong><span>${what}</span></a>`).join('')}</div><footer>${i?arrow(STOPS[i-1],-1):'<span></span>'}${i<5?arrow(STOPS[i+1],1):''}</footer></article>
    <details class="sources"><summary>${t('這個案子怎麼跑出來的','How this case was made')}</summary><p>${esc(c.run.date)}${t('，',', ')}${esc(c.run.by)}${t('。','.')} ${c.run.searches?t(`搜尋 ${c.run.searches} 次，逐頁讀了 ${c.run.pages} 頁，其他來自搜尋摘要。`,`${c.run.searches} searches and ${c.run.pages} pages read in full. The rest comes from search summaries.`):''}</p><p><i class="b-found">${say2(BASIS.found)}</i> ${t('有來源','has a source')}　<i class="b-assumed">${say2(BASIS.assumed)}</i> ${t('還沒有人確認','nobody has confirmed it')}　<i class="b-yours">${say2(BASIS.yours)}</i> ${t('由你決定','your call')}</p><ol>${c.sources.filter(s=>s.id!=='masked').map(s=>`<li><a target="_blank" rel="noopener noreferrer" href="${esc(s.url)}">${esc(s.title)}</a> <small>${esc(s.kind)}</small></li>`).join('')}</ol></details>`
  if (shown === SG.id) {
    $('.sg-overview dl').insertAdjacentHTML('afterend',toolsPanel(c,zh,toolResults))
    $('#sg-tools').insertAdjacentHTML('beforeend',fulfilmentPanel(c,zh))
    for (const link of document.querySelectorAll('article .more a[href*="supplier-scorecard"],article .more a[href*="commercial-pack"]')) {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.flow = link.href.includes('supplier-scorecard') ? 'supplier' : 'pack'
      button.textContent = link.querySelector('strong').textContent
      link.replaceWith(button)
    }
    for (const link of document.querySelectorAll('article .more a[href*="trade-profit-navigator-demo"]')) {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.tool = 'profit'
      button.textContent = t('用這筆背包訂單試算利潤','Check this backpack order’s margin')
      link.replaceWith(button)
    }
    const back = document.createElement('button')
    back.type = 'button'
    back.className = 'sg-return'
    back.textContent = t('↑ 回案件總覽','↑ Case overview')
    back.addEventListener('click', () => {
      $('#sg-title').focus({ preventScroll: true })
      $('.sg-overview').scrollIntoView({ block:'start' })
    })
    $('#app article .head').after(back)
  }
  if(stop==='make'&&relay){
    const head=$('#app article .head')
    frameScene(head,shown)
    head.insertAdjacentHTML('afterend',stationScene(c,relay,zh,writeOff))
  }
  for(const x of document.querySelectorAll('[data-grow]')) x.style.flexGrow=x.dataset.grow
  if(sg || standard) addExercise($(sg ? '.sg-next' : '.answer'),shown,zh)
  const review = renderReview($('#review-host'), { c, id: shown, zh, orderId, fx: fxEstimate, startNext: nextOrder, reconcile:reconcileOrder })
  if((sg || standard) && !invalidOffer && !review?.saved) {
    renderLessons($('#sg-lessons, #order-lessons'),c,zh,()=>{
      draw('#lesson-title')
      $('#sg-lessons, #order-lessons').scrollIntoView({block:'nearest'})
    })
  }
  if(reconcileOrder) renderClose($('#sg-close, #order-close'),{c,zh,orderId,review,invalidOffer})
  if(keep) document.querySelector(keep)?.focus({preventScroll:true})
}
const say=x=>{$('#say').textContent=x;clearTimeout(say.t);say.t=setTimeout(()=>{$('#say').textContent=''},4000)}
function locate(){
  $('article').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function go(s){
  stop=s
  draw('article h2')
  locate()
}

$('#app').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b) return
  const d=b.hasAttribute('data-lesson-demo') ? {co:'0'} : b.dataset
  if(d.flow && shown===SG.id) {
    const current = c
    return fulfilmentDialog(c,zh,d.flow, value=>{
      if (c!==current) return false
      if (d.flow==='supplier') {
        if (value.pending) {
          clearFactory(c)
          c.sgPending=value.pending
        } else if (!setFactory(c,value)) return false
        recheckTerms()
      } else {
        const docs = new Set(c.open.map(o=>o.id))
        c.choices.closed = value.filter(id=>docs.has(id))
        c.sgChecks = value.filter(id=>!docs.has(id))
      }
      draw()
      return true
    })
  }
  if(d.tool && shown===SG.id) {
    return openTool(d.tool,c,zh,(proposal,value)=>applyTerms(d.tool,proposal,value))
  }
  if(b.hasAttribute('data-scrap')){
    writeOff=!writeOff
    return draw('[data-scrap]')
  }
  if(b.id==='lot-open'){
    b.disabled=true
    const lot = currentLot()
    try {
      const saved=snapshot(c,orderId)
      if(relay) saved.relay={offer:relay.cut,scene:relay.scene}
      if(cycleProfile(shown)) saved.newOrder=c.sgNewOrder===true
      if(shown===SG.id) {
        saved.revision=SG.revision
        saved.payment=c.sgPayment
        saved.pending=c.sgPending
        saved.factory=c.sgFactory
        saved.checks=c.sgChecks
      }
      await rememberStation(lot,saved)
      await sendLot(lot, zh ? 'zh' : 'en')
    } catch {
      b.disabled=false
      say(t('無法開啟草稿，請確認分頁儲存權限或手動輸入。','Draft unavailable. Check tab storage or enter manually.'))
    }
    return
  }
  if(b.hasAttribute('data-lesson-open') && d.stop==='ship'){
    go('ship')
    const first=$('input[data-close^="repeat-"]')
    first?.focus({preventScroll:true})
    first?.scrollIntoView({block:'center'})
    return
  }
  if(d.stop) return go(d.stop)
  if(cycleProfile(shown) && ((d.pick==='route' && d.v!==c.choices.route) ||
    (d.co && c.companies[d.co].name!==c.choices.company))) {
    if(shown===SG.id)clearFactory(c)
    recheckTerms()
    if(d.co) delete c.sgPayment
  }
  if(cycleProfile(shown) && d.pick==='sample' && d.v!==c.choices.sample) {
    c.choices.closed=c.choices.closed.filter(id=>id!=='logo' && !id.startsWith('repeat-'))
    delete c.sgChecks
  }
  if(d.co || d.pick) {fxEstimate = null;writeOff=false}
  if(d.co){
    c.choices.company=c.companies[d.co].name
    reconcile(c)
    if(b.hasAttribute('data-lesson-demo')){
      draw('#lesson-title')
      $('#sg-lessons, #order-lessons').scrollIntoView({block:'start'})
      return
    }
    return draw(`[data-co="${d.co}"]`)
  }
  if(d.ans){picked(c)[d.ans]=d.ans==='category'?(d.v==='YES'?'STRONG':'WEAK'):d.ans==='source'?(d.v==='YES'?'YES':'UNKNOWN'):d.v;return draw(`[data-co="${c.companies.indexOf(picked(c))}"]`)}
  if(d.pick){c.choices[d.pick]=d.v;reconcile(c);draw(`[data-pick="${d.pick}"][data-v="${d.v}"]`)}
})
$('#app').addEventListener('change',e=>{
  const x=e.target
  if(x.dataset.close){const s=new Set(c.choices.closed);x.checked?s.add(x.dataset.close):s.delete(x.dataset.close);c.choices.closed=[...s];return draw(`[data-close="${x.dataset.close}"]`)}
  if('approved' in x.dataset){setApproval(c,x.checked);return draw('[data-approved]')}
  const k=x.dataset.in;if(!k) return
  writeOff=false
  const v=Number(x.value),bad=x.value.trim()===''||!Number.isFinite(v)||v<0||(k==='qty'&&(!Number.isInteger(v)||v<1||v>1e6))
  if(bad){x.value=val(c,k);return say(k==='qty'?t('數量要是 1 以上的整數。','The quantity must be a whole number of 1 or more.'):t('請填 0 以上的數字。','Enter a number of 0 or more.'))}
  fxEstimate = null
  if(v!==(k==='goods'?goodsPrice(c):val(c,k))) {
    if(cycleProfile(shown)) {
      if (k==='qty'||k==='goods') clearFactory(c)
      recheckTerms()
    }
    c.inputs[k]={v,basis:'yours',note:k==='price'||k==='qty'?'':t('你改過的數字','You changed this')}
  }
  draw(`[data-in="${k}"]`)
})

const mark=name=>{shown=name;for(const b of document.querySelectorAll('[data-case]')){const on=name===b.dataset.case||name==='local-'+b.dataset.case;b.setAttribute('aria-pressed',String(on));if(on) b.parentElement.scrollLeft=b.offsetLeft-b.parentElement.offsetLeft-16}}
function load(x, at, name = '', keepOrder = false, context=null) {
  const bad = check(x)
  if (bad.length) throw Error(bad.slice(0,3).join(', '))
  relay=context
  writeOff=false
  if (!keepOrder) {
    toolResults = {}
    orderId = crypto.randomUUID()
    fxEstimate = null
  }
  reconcile(x)
  c = x
  mark(name)
  stop = at ?? next(c).stop
  draw()
}
$('#open').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f) return
  try{if(f.size>1e6) throw Error(t('檔案太大','the file is too big'));load(JSON.parse(await f.text()));$('#backupNotice').hidden=true;say(t('已打開。檔案只留在這一頁，不會上傳。','Opened. The file stays on this page and is not uploaded.'))}catch(err){say(t('打不開這個案件檔：','This case file did not open: ')+(err instanceof SyntaxError?t('格式不對','wrong format'):err.message))}}
function backupMessage(){
  $('#backupMessage').textContent=t(
    '已開始下載案件備份（.json）。這不是一般報表，而是供日後繼續操作用的檔案。下次回到本工具，點選「匯入案件備份」並選取下載的檔案。若需要閱讀或分享報表，請點「列印／PDF」，在列印視窗選擇另存 PDF。備份可能包含你輸入的資料，請妥善保管。',
    'Your case backup (.json) is downloading. This is a file for continuing your work, not a report to read. Return to this tool, select “Import backup” and choose the downloaded file. To read or share a report, choose “Print / PDF” and save as PDF in the print dialog. Keep your backup private if it contains information you entered.'
  )
}
$('#backupDismiss').onclick=()=>{$('#backupNotice').hidden=true;$('#save').focus({preventScroll:true})}
$('#save').onclick=()=>{
  if(!c){say(t('請先開啟一個案件。','Open a case first.'));return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,1)],{type:'application/json'}));a.download=c.id+'-'+c.run.date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  $('#backupNotice').hidden=false
  backupMessage()
}

const LABEL={goods:['工廠單價（美元）','factory price (US$)'],price:['你開的單價（美元）','your price (US$)'],qty:['數量','quantity'],packing:['每件包裝（美元）','packing each (US$)'],cbmPerUnit:['每件體積（立方米）','volume each (m³)'],freightPerCbm:['每立方米海運（美元）','sea freight per m³ (US$)'],papers:['文件和報關（美元）','papers and customs (US$)'],test:['檢驗（美元）','testing (US$)'],shelf:['零售價','shelf price'],tax:['當地稅（%）','local tax (%)'],shopShare:['零售商毛利（%）','shop margin (%)'],importerShare:['進口商毛利（%）','importer margin (%)'],duty:['關稅（%）','duty (%)'],fx:['匯率','exchange rate'],approveDays:['買方核准（天）','approval (days)'],seaDays:['海運（天）','sea (days)']}
$('#print').onclick=()=>{
  const [h,why]=headline(),m=money(c),d=days(c),x=picked(c),p=document.createElement('article');p.id='report'
  const w=(k,id)=>esc(c[k].ways.find(o=>o.id===id)?.name??t('還沒決定','Not decided')),row=(k,v)=>`<tr><th>${k}</th><td>${v}</td></tr>`
  p.innerHTML=`<p class="k">${t('貿易雷達站 · 案件報表','TradeRadar Station · Case report')} · ${esc(c.run.date)}</p><h1>${esc(c.title)}</h1><p class="lead">${esc(h)}<br><small>${esc(why)}</small></p>
   <table>${row(t('樣品核准','Sample approval'),approved(c)?t('已核准','Approved'):c.choices.recheck?approvalNote():t('待核准','Pending'))}${row(say2(NAME.find),x?esc(x.name)+t('：',': ')+(blocking(x).length?t('還差 ','unknown: ')+missing(blocking(x)):t('五題都有答案','all five answered')):t('還沒選','Not chosen'))}${row(say2(NAME.contact),w('contact',c.choices.contact))}${row(say2(NAME.sample),w('sample',c.choices.sample))}
   ${row(say2(NAME.deal),`${units(m.qty)}, ${usd2(val(c,'price'))} ${t('一件','each')}, ${left(m.left)}. ${t('成本：','Costs: ')}${join(m.lines.filter(l=>l[1]).map(l=>say2(LINE[l[0]])+' '+usd(l[1])))}`)}
   ${row(say2(NAME.make),`${esc(route(c).name)}, ${d.total} ${t('天：','days: ')}${join(d.legs.map(l=>say2(LEG[l[0]])+' '+l[1]))}`)}${row(t('還沒有答案','Still open'),openItems(c).map(o=>esc(o.t)).join('<br>')||t('沒有','None'))}</table>
   <h2>${t('先估、還沒確認的數字','Guesses nobody has confirmed')}</h2><p>${join(Object.entries(c.inputs).filter(([,i])=>i.basis==='assumed').map(([k,i])=>say2(LABEL[k])+' '+(k==='goods'?goodsPrice(c):i.v)))}</p>
   <h2>${t('來源','Sources')}</h2><ol>${c.sources.filter(s=>s.id!=='masked').map(s=>`<li>${esc(s.title)} (${esc(s.kind)})</li>`).join('')}</ol><p class="k">${t('示範，成效未驗證。答應、寄樣和出貨都由你決定。','Demo, results not proven. You decide what to agree to, what to send and when to ship.')}</p>`
  document.body.append(p);addEventListener('afterprint',()=>p.remove(),{once:true});print()
}

async function show(name,keep,entry=false){
  try {
    const r = await fetch(caseFile(name,zh))
    if (!r.ok) throw Error()
    const x = await r.json()
    if (name === SG.id && !matchesBaseline(x)) throw Error()
    if(name===x.id && cycleProfile(name)) rememberExercise(x)
    if (keep) keep(x)
    const at = keep ? stop : params.get('stop') === 'make' && name === params.get('case') ? 'make' : undefined
    const incoming=entry && name===x.id && !location.hash
    if (!keep && location.hash.startsWith('#resume-')) {
      const record = await takeReturn(location.hash, name)
      history.replaceState(null, '', location.pathname + location.search)
      const compatible = name !== SG.id || record?.state?.revision === SG.revision
      const restored = record && compatible && restore(x, record)
      if (restored) {
        if (name===SG.id && ['pending','advance','net30','net90'].includes(record.state.payment)) restored.sgPayment=record.state.payment
        if (cycleProfile(name)) restored.sgNewOrder=record.state.newOrder===true
        if (name===SG.id) {
          restored.sgPending=record.state.pending
          if (record.state.factory) {
            restored.sgFactory=record.state.factory
            route(restored).makeDays=restored.sgFactory.days
          }
          restored.sgChecks=record.state.checks
        }
        orderId = record.state.orderId
        const result = record.result
        fxEstimate = Number.isFinite(result?.fx) && Number.isFinite(result?.profit) ? result : {}
        const saved=record.state.relay
        const context=saved&&startRelay(structuredClone(x),new URLSearchParams({
          case:name,stop:'make',offer:saved.offer,...(name===SG.id?{rev:record.state.revision}:{}),...(saved.scene?{scene:saved.scene}:{})
        }))
        load(restored, 'make', name, true,context)
        return
      }
      say(t('暫存已失效，已開啟原始範例。','Draft unavailable. Showing the original sample.'))
    }
    const context=keep?relay:incoming?startRelay(x,params):null
    if (!keep) invalidOffer = incoming && name === SG.id &&
      (!currentRevision(params) || (params.has('offer') && !context))
    load(x, at, name, Boolean(keep),context)
  }
  catch{mark('');$('#app').innerHTML=`<p>${t('這個案件檔打不開。','This case did not open.')} <a href="./?lang=${zh?'zh':'en'}">${t('看示範案件','See the sample cases')}</a></p>`}
}

// Page text outside the case. Each marked element carries its English in data-en.
function words(){
  document.documentElement.lang=zh?'zh-Hant':'en'
  document.title=t('貿易雷達站 · TradeRadar Station | Paul’s Tradecraft','TradeRadar Station | Paul’s Tradecraft')
  for(const e of document.querySelectorAll('[data-en]')){e.dataset.zh??=e.textContent;e.textContent=zh?e.dataset.zh:e.dataset.en}
  for(const e of document.querySelectorAll('[data-hint-en]')){e.dataset.hintZh??=e.placeholder;e.placeholder=zh?e.dataset.hintZh:e.dataset.hintEn}
  for(const e of document.querySelectorAll('[data-value-en]')){e.dataset.valueZh??=e.defaultValue;if([e.dataset.valueZh,e.dataset.valueEn].includes(e.value)) e.value=zh?e.dataset.valueZh:e.dataset.valueEn}
  $('#file').setAttribute('aria-label',t('案件備份','Case backup'))
  if(!$('#backupNotice').hidden) backupMessage()
  $('#annual-case').href='../five-points/?lang='+t('zh','en')
  $('#home').href='/?lang='+(zh?'zh':'en')+'&view=business'
  $('#lang').textContent=t('English','中文')
  $('#cases').innerHTML=CASES.map(([id,img,name])=>`<button type="button" data-case="${id}" aria-pressed="false"><img src="../trade-radar/${img}-800.webp?v=4" alt="" width="48" height="34">${say2(name)}</button>`).join('')
  for(const b of document.querySelectorAll('[data-case]')) b.onclick=()=>show((priv?'local-':'')+b.dataset.case)
  mark(shown)
}
$('#lang').onclick=async()=>{
  zh=!zh;const old=c,name=shown;words()
  const u=new URL(location);u.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',u)
  if(!name) return draw('#lang')
  // Same case in the other language, with everything the visitor has decided so far.
  await show(name,x=>{
    const at=old.companies.findIndex(y=>y.name===old.choices.company)
    if (cycleProfile(name)) x.sgNewOrder=old.sgNewOrder
    if (name===SG.id) {
      x.sgPayment=old.sgPayment
      x.sgChecks=old.sgChecks
      x.sgPending=old.sgPending
      x.sgFactory=old.sgFactory
      if (old.sgFactory) x.routes.find(r=>r.id===old.choices.route).makeDays=old.sgFactory.days
    }
    x.choices={...old.choices,company:at<0?null:x.companies[at].name}
    if(approved(old)) setApproval(x,true)
    x.companies.forEach((y,i)=>{for(const k of ['buyer','category','imports','asia','source']) y[k]=old.companies[i][k]})
    for(const k in old.inputs) if(old.inputs[k].basis==='yours'||old.inputs[k].v!==x.inputs[k].v) x.inputs[k]={v:old.inputs[k].v,basis:'yours',note:''}
  })
  $('#lang').focus({preventScroll:true})
}

// A visitor's own product. No key is needed: any AI can answer, and the answer is pasted back.
const mine=$('#mine'),f=mine.querySelector('form'),given=()=>Object.fromEntries([...new FormData(f)].filter(([k])=>['product','market','from','price','goods'].includes(k)))
const tell=x=>{$('#mineSay').textContent=x}
f.addEventListener('submit',e=>e.preventDefault())
const openQuote=ownQuote($('#own-quote'),()=>{tell('');mine.showModal()})
$('#new').onclick=()=>openQuote(zh)
$('#new').disabled=false
mine.querySelector('[data-shut]').onclick=()=>mine.close()
mine.addEventListener('close',()=>{f.elements.key.value=''})
const take=answer=>{const r=read(answer,given(),zh);load(r.c);mine.close()
  say(t(`完成。${r.dropped?`有 ${r.dropped} 家沒附來源，沒有放進來。`:''}公司和數字都要再查證。`,`Done. ${r.dropped?`Left out for having no source: ${r.dropped}. `:''}Check every company and number yourself.`))}
$('#copy').onclick=async()=>{if(!f.reportValidity()) return
  const x=instruction(given(),zh);$('#prompt').value=x;$('#prompt').hidden=false
  try{await navigator.clipboard.writeText(x);tell(t('已複製。貼到你平常用的 AI，記得打開上網搜尋。','Copied. Paste it into the AI you use, with web search on.'))}catch{$('#prompt').select();tell(t('請手動複製上面的文字。','Please copy the text above by hand.'))}}
$('#take').onclick=()=>{if(!f.reportValidity()) return;try{take(f.elements.answer.value)}catch(e){tell(e.message)}}
$('#go').onclick=async e=>{if(!f.reportValidity()) return
  const key=f.elements.key.value.trim();if(!key) return tell(t('先貼上金鑰，或用上面不用金鑰的方法。','Paste a key first, or use the way above that needs none.'))
  e.target.disabled=true;tell(t('AI 正在查資料，可能要一兩分鐘…','The AI is looking things up. This may take a minute or two…'))
  try{const a=await ask(key,f.elements.model.value.trim(),instruction(given(),zh),zh);f.elements.answer.value=a;take(a)}catch(x){tell(x.message)}
  finally{f.elements.key.value='';e.target.disabled=false}}

const want=params.get('case')??'',priv=want.startsWith('local-')
words()
await show(/^[a-z0-9-]{1,60}$/.test(want)?want:'jp-pet-bowl',null,true)

if (fxEstimate) $('#review-host').scrollIntoView({ block: 'start' })
else if (shown === SG.id && (relay || invalidOffer)) $('.sg-overview').scrollIntoView({block:'start'})
else if (params.get('stop') === 'make' && stop === 'make') locate()

if (incomingProduct) openQuote(zh, await incomingProduct)
