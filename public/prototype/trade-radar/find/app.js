import { openProductPage, takeProduct } from '../product-link.js?v=auto'
import {starts,walkthrough} from './guided.js?v=auto'
import { room } from './room.js?v=auto'
import { matchDesk } from './match.js?v=auto'
import { brief,examples,profile } from './dna.js?v=auto'
import { studio,demoBar,rail,gates,receipt } from './studio.js?v=auto'
import { FOLLOW } from './prompt.js?v=auto'
import { $, esc, lessonDesk } from '../lesson/desk.js?v=1'
import { RUN, TALLY } from './tea-run.js?v=auto'
import { load, save, isCurrent, changesDeal, replaceDeal } from '../lesson/deal.js?v=1'

const params=new URLSearchParams(location.search)
let entry='',copiedScope='',industryMemory={}
let angle=0,maker=false,choice=0
let zh=(params.get('lang')||navigator.language).startsWith('zh')
const t=(a,b)=>zh?a:b
const PRODUCTS=[['旅行背包','travel backpacks'],['茶葉','tea'],['毛巾','towels'],['陶瓷杯','ceramic mugs']],MARKETS=[['新加坡','Singapore'],['日本','Japan'],['中國大陸','mainland China'],['德國','Germany'],['美國','the United States']]
// After each question: one work where the same thing is done from start to finish.
const SHOW={
  trust:l=>['../?lang='+l,['一家公司要查哪些事，看八款產品怎麼做','What to check about a company, across eight products'],['海外商機雷達','TradeRadar']],
  profile:l=>['../walk/?lang='+l,['走八步，看一位客戶的六個角怎麼長出來','Eight steps: watch the six corners of one client take shape'],['這位客戶，值得積極聯絡嗎？','Is this client worth going after?']],
  first:l=>['../../trade-show-samples/?lang='+l,['手上三張名片，先聯絡誰','Three business cards. Who comes first?'],['展後送樣決策','The Sample Decision']],
  reply:l=>['../../the-unanswered-email/?lang='+l,['客戶問了一句，沒人回，後來怎麼了','A client asked, nobody answered. What happened next?'],['那封沒有回的信','The Email Nobody Answered']],
  profit:l=>['../../after-rate-decision/?lang='+l,['成本、匯率、關稅變了，利潤還剩多少','Costs, exchange rates and tariffs move. What profit is left?'],['一碼之後','After the Rate Decision']]}
const incoming = await takeProduct()
const deal=load(),form=incoming ? {...incoming, special:''} : {product:deal.product||PRODUCTS[0][zh?0:1],market:deal.market||MARKETS[0][zh?0:1],special:deal.special}
form.origin=""
const going=()=>`${form.product.trim()||'…'} → ${form.market.trim()||'…'}`
const SIFT=[
  [1,['官網對得上，先問它。','The website matches. Ask first.'],['','']],
  [1,['有賣背包，但看起來是零售網店。','Sells backpacks, but looks like a retail shop.'],['要問有沒有批發或進貨。',' Ask if they buy in or sell wholesale.']],
  [1,['方向相反：它自己也在找客戶。','Wrong way round: it is looking for customers too.'],['查的是供應商平台，不是買家。',' The page was a supplier listing, not a buyer.']],
  [1,['今年 1 月才登記，沒有官網。','Registered only this January, with no website.'],['先不要談放帳。',' Do not offer credit yet.']],
  [1,['只有一個非官方的商場介紹頁。','Only an unofficial shopping-mall page.'],['要自己打電話確認。',' You would have to call and check.']],
  [3,['我們沒有查到，或網頁打不開。','We could not check, or the page would not open.'],['不能算對，也不能算錯。',' Neither right nor wrong.']]]

const chips=(k,l)=>`<div class="chips" role="group" aria-label="${t('換一個試試','Try another')}">${l.map(x=>`<button type="button" data-${k}="${x[zh?0:1]}" aria-pressed="${form[k]===x[zh?0:1]}">${x[zh?0:1]}</button>`).join('')}</div>`
// The visitor's own words are marked, so the change is seen inside the text.
const keys=['product','market','special','origin']
function identity(){
 return keys.map((key,i)=>{
   const pair=[...(i===0?PRODUCTS:i===1?MARKETS:[]),...examples.map(x=>x[i])].find(p=>p?.includes(form[key]))
   return pair?pair[1]:form[key]
 })
}
const panel=studio(t,form,identity)
const match=matchDesk(form,t)
function info(){
 const data=profile(form,maker,choice,angle,zh)
 const sample=examples.findIndex(item=>keys.every((k,i)=>item[i]?item[i].includes(form[k]):!form[k]))
 const spec=[form.special,form.origin,data.spec].filter(Boolean).join(' · ')
 return {id:JSON.stringify([identity(),angle,choice]),sample,spec,angle,choice,product:form.product,market:form.market,zh}
}
function snapshot(){
 const leads=panel.leads(choice,angle)
 return {version:1,time:Date.now(),form:{...form},choice,angle,maker,raw:panel.raw(choice,angle),
   started:!!(form.product.trim()&&form.market.trim()&&(choice||form.special||form.origin||!PRODUCTS[0].includes(form.product))),counts:[leads.buy.length,leads.sell.length],match:match.snapshot(info().id,leads)}
}
function recover(d){
 industryMemory={}
 Object.assign(form,d.form);choice=d.choice;angle=d.angle;maker=d.maker
 panel.restore(d.raw,choice,angle)
 match.restore(info(),panel.leads(choice,angle),d.match)
 requested=reported=null;desk=makeDesk()
 draw()
}
const roomUI=room(t,snapshot,recover,incoming)
const task=()=>brief(form,maker,choice,angle,zh)
const action=()=>maker?t('複製找工廠指令','Copy factory brief'):t('複製找買家指令','Copy search brief')
function marked(){
  let rest=task(),text=''
  for(const raw of [form.product,form.market,form.special]){
    const v=raw.trim(),at=rest.indexOf(v)
    if(!v||at<0)continue
    text+=esc(rest.slice(0,at))+'<mark>'+esc(v)+'</mark>'
    rest=rest.slice(at+v.length)
  }
  return text+esc(rest)
}
function refreshGuide(){
  if(industryMemory.scope&&industryMemory.scope!==scope())industryMemory={}
  const path=panel.refresh(maker,choice,angle,zh)
  syncReport()
  $('#copy').textContent=action()
  $('.after').hidden=maker
  $('.product-path').hidden=maker
  $('#guide-title').textContent=path.target
  const request=maker?t('比較整廠、關鍵工序廠與分裝廠。誰能改規格？誰負責驗收？','Compare integrated plants, specialist processors and packers. Who controls the specification and inspection?'):t('先想三種常見買家、兩條容易漏掉的跨產業通路。誰用、誰買、誰簽字？','Suggest three likely buyer types and two overlooked sectors. Who uses, buys and signs?')
  $('#idea-text').textContent=going()+' · '+request+' '+t('提出一個反例，以及三項會改變搜尋方向的規格。分開列出假設、證據與查證方法，不聯絡企業。','Give a counterexample and three specifications that would change the search. Separate hypotheses, evidence and checks. No outreach.')
  $('#idea-copy').disabled=!(form.product.trim()&&form.market.trim())
  $('#guide-route').textContent=going()
  $('#jump-advice').textContent=maker?t('工廠建議 ↓','Factory ↓'):t('買家建議 ↓','Buyer ↓')
  $('#guide-warning').textContent=path.warning
  $('#guide-ask').textContent=path.ask
  $('#guide-type').textContent=maker?t('查製程與廠址','Process & site'):angle?t('自選方向','Your choice'):path.generic?t('通用起點','General route'):t('依品項建議','Category suggestion')
  $('#route-name').textContent=going()
  $('.work').classList.toggle('gd-order',entry==='quote')
  for(const button of document.querySelectorAll('[data-start]:not([data-start=tour])'))button.setAttribute('aria-pressed',String(entry===button.dataset.start))
  const taskbar=$('#gd-task')
  $('#dr-tip').textContent=entry==='quote'?t('兩份報價怎麼選？','Compare two quotes'):maker?t('哪些工序要再查？','Verify production steps'):entry==='buy'?t('誰能核准採購？','Check buying authority'):t('進階工具','Advanced')
  taskbar.hidden=!entry
  taskbar.querySelector('b').textContent=entry==='quote'?t('核對品名和市場，下一步貼詢價或報價。','Check the product and market, then paste your enquiry or quote.'):maker?t('填入需求和製造地，先查誰能做。','Describe what you need and where it can be made.'):t('填入產品和市場，先看誰有機會買。','Enter a product and market to identify buyers.')
  $('#gd-continue').textContent=entry==='quote'?t('帶入條件 →','Enter terms →'):maker?t('看工廠建議 ↓','Factory brief ↓'):t('看買家建議 ↓','Buyer brief ↓')
  if(copiedScope&&copiedScope!==task()){
    copiedScope=''
    $('.dna-review').open=false
    $('#gd-paste').hidden=true
  }
  const ready=!!(form.product.trim()&&form.market.trim())
  $('#gd-now').disabled=$('#gd-continue').disabled=$('#gd-example').disabled=$('#copy').disabled=!ready
  $('#quick-match').disabled=$('#match-open').disabled=!ready
  $('#copy-query').disabled=!ready
  $('#copy-query').textContent=t('複製關鍵字，自行搜尋','Copy terms to search yourself')
  $('#start-hint').hidden=ready
  for(const b of document.querySelectorAll('[data-angle]'))b.setAttribute('aria-pressed',String(+b.dataset.angle===angle))
}
// Keep the title attached to the completed run, even if inputs change while it is running.
let requested=null,reported=null
const scope=()=>JSON.stringify([form.product.trim(),form.market.trim(),form.special.trim(),form.origin.trim(),maker,choice,maker?0:angle])
function syncReport(){
  const stale=!!(reported&&reported.key!==scope()&&$('#report .sheet'))
  $('#report').hidden=stale
  $('#prior').hidden=!stale
}
function currentReport(){
  if(requested){reported=requested;requested=null}
  return reported?.label??going()
}
const makeDesk=()=>lessonDesk({zh:()=>zh,prompt:task,title:currentReport,follow:FOLLOW,show:SHOW,mustSearch:true,first:params.get('ask'),
  start:['開始查','Search now'],unchecked:['上網查的。還沒有人核對，每一條都要自己點開看。','looked this up online. Nobody has checked it yet, so open every link yourself.'],
  last:['有賣類似的東西，不等於會跟你買。付款和更改帳號，永遠由人來做。','Selling something similar does not mean they will buy from you. Payments and account changes are always done by people.'],
  fields:{company:['哪一家？（可以不填）','Which company? (optional)','input'],reply:['他怎麼說？先刪掉姓名、電話和帳號','What did they say? Remove names, phone numbers and account details first','textarea']}})
let desk=makeDesk()
const firstView=new IntersectionObserver(([item])=>$('.work')?.classList.toggle('gd-intro-visible',item.isIntersecting))
function draw(){
  document.documentElement.lang=zh?'zh-Hant':'en';document.title=t('你的產品，誰會買？誰能做？','Find buyers and factories')+' | Paul’s Tradecraft'
  $('#app').innerHTML=`<nav class="top"><a href="../?lang=${zh?'zh':'en'}">← ${t('海外商機雷達','TradeRadar')}</a><span>${t('示範 · 成效未驗證','Demo · Results not proven')}</span><button type="button" id="lang">${t('English','中文')}</button></nav>
  <header class="finder-cover">
    <picture><source media="(max-width:800px)" srcset="/gallery/assets/starry-departure-mobile.webp"><img src="/gallery/assets/starry-departure.webp" alt=""></picture>
    <div class="voyage" aria-hidden="true"></div>
    <div class="cover-note"><small>TRADE RADAR　 /　 PRODUCT DNA</small>
    <h1>${t('你的產品，<br>誰會買？誰能做？','Your product.<br>Who buys it? Who makes it?')}</h1>
    <p>${t('用自己的產品，從找買家到帶走一頁主管簡報。','Bring your product. Find buyers and factories, then take away a one-page decision brief.')}</p></div>
    <div class="passage" aria-hidden="true"><i></i><span id="route-name"></span></div>
  </header>
  ${starts(t)}
  <section id="room63" aria-label="My Deal Room"></section>
  <details class="dr-tools"><summary><b>${t('產業研究與決策室','Industry research & deal review')}</b><span id="dr-tip"></span></summary>
  <div class="dr-doors"><button id="ii-launch" aria-haspopup="dialog"><span><small>INDUSTRY INTELLIGENCE</small><b>Think Like an Insider</b></span><span>${t('試試自己的產品。哪個細節會讓你改選工廠？','What could make you switch suppliers? Try your product.')}</span><i>↗</i></button>
  <button id="dr-open" aria-haspopup="dialog"><small>LONDON　/　D30</small><b>${t('我的產品決策室','My Product Decision Room')} ↗</b><span>${t('省 250 美元，卻晚四天。這筆單怎麼救？','Save US$250 but arrive four days late. What’s the move?')}</span></button></div>
  </details>
  ${demoBar(t)}
  <section class="work">${rail(t)}<form autocomplete="off">
    <div id="gd-task" hidden><b></b><button type="button" id="gd-continue"></button></div>
    <div class="phase"><small>01　/　${t('產品畫像','PRODUCT DNA')}</small><button type="button" id="edit-own">${t('換成我的產品','Use my product')} ↘</button></div>
      <label><span>${t('你賣什麼？','What do you sell?')}</span><input id="product" maxlength="80" value="${esc(form.product)}"></label>${chips('product',PRODUCTS)}
      <label><span>${t('想賣去哪裡？','Where to?')}</span><input id="market" maxlength="40" value="${esc(form.market)}"></label>${chips('market',MARKETS)}
      <label><span>${t('產品特色（選填）','Details (optional)')}</span><input id="special" maxlength="120" value="${esc(form.special)}" placeholder="${t('例如：可少量貼牌、有現貨','For example, small batches or ready stock')}"></label>
      <label class="dna-origin"><span>${t('指定產地','Origin')}</span><input id="origin" maxlength="40" value="${esc(form.origin)}" placeholder="${t('不限，可填製造地','Optional country of production')}"></label>
      ${gates(t)}
      <div class="angle"><b>${t('想先找哪種買家？','Which buyer first?')}</b><div class="chips">
      ${[t('依產品','Auto'),t('經銷商','Distributor'),t('品牌商','Brand'),t('專案商','Projects')].map((v,i)=>`<button type="button" data-angle="${i}">${v}</button>`).join('')}</div></div>
    </form>
    <div class="brief-panel">
      <div class="phase"><small>02　/　<span id="strategy"></span></small><span id="guide-type"></span></div>
      <div class="guide-card" tabindex="-1" aria-live="polite"><div id="guide-route"></div>
        <p>${t('建議先查','Start with')}</p><h2 id="guide-title"></h2>
        <p id="guide-warning"></p><div><strong>${t('第一句怎麼問','First question')}</strong><p id="guide-ask"></p></div>
        <div class="dna-query"><strong>${t('搜尋關鍵字','Search terms')}</strong><p id="query"></p><button type="button" id="copy-query"></button></div>
      </div>
      <details class="idea63"><summary>Think With Me · ${t('換個角度找','Other routes')}</summary>
        <p id="idea-text"></p><button id="idea-copy">${t('複製探索指令','Copy research prompt')}</button></details>
      <aside id="field-note"  hidden><strong>${t('實查手記 · 匿名案例','Field note · Anonymous case')}</strong><p></p></aside>
      <div class="gd-return"><span>${t('複製指令　→　交給 AI 搜尋　→　貼回五欄','Copy brief　→　Run in your AI　→　Paste results')}</span>
       <button id="gd-example">${t('沒有 AI？試一行示範','No AI? Try a sample row')}</button></div>
      <div class="go"><button type="button" id="gd-now">${t('帶入詢價或報價 →','Use my enquiry or quote →')}</button><button type="button" id="jump-advice"></button><button type="button" id="copy">${action()}</button></div>
      <p id="start-hint">${t('請先填產品與市場。','Enter a product and market first.')}</p>
      <p class="paste">${t('預覽後複製到能上網的 AI，再貼回最後五欄。免金鑰，請勿填入底價或客戶資料。','Preview and copy to a web-enabled AI, then paste back the five columns. No key needed. Omit client data and private prices.')}</p>
      <details class="brief-details"><summary>${t('預覽完整指令','Preview the full brief')}</summary><pre id="text" tabindex="0" aria-label="${t('要貼給 AI 的話','The text for your AI')}">${marked()}</pre></details>
    </div></section>
    <section class="dna-in"><div class="phase"><small>03　/　${t("查核線索","VERIFY LEADS")} · <span id="row-role"></span></small></div>${receipt(t)}<button id="route63" hidden></button></section>
    <p class="quote63">${t('真正有價值的 AI，不只幫你把一筆生意算清楚，還能啟發你想到另一種做成這筆生意的方法。','The real value of AI goes beyond running the numbers. It can help you find another way to make the deal work.')}</p>
    <button id="match-open"><span><small>04　/　${t('供需匹配','DEAL MATCH')}</small>${t('把買方條件放在兩份報價旁邊','Compare two quotes against one order')}</span><i>→</i></button>
    <div class="product-path"><span>${t('找買家','Find buyers')}</span> → <button type="button" id="to-quote">${t('試算訂單','Check an order')} ↗</button>
    <small>${t('另開分頁，只帶產品和市場。','Opens a tab with just the product and market.')}</small></div>
  ${desk.own()}
  <p id="prior" hidden>${t('條件已改，上一份報告已收起。請重新查詢。','The brief changed. The earlier report is hidden. Run a new search.')}</p>
  <section class="run" id="tea-run"><h2>${t('真的試過：茶葉，賣到新加坡','A real try: tea to Singapore')}</h2>
    <p>${t('2026 年 12 月 24 日，我們選了「茶葉、新加坡」，複製這段話，貼給 DeepSeek。這是其中三家：','On 24 December 2026 we chose tea and Singapore, copied the text and pasted it into DeepSeek. Three of the companies it found:')}</p>
    <ol>${RUN.map(r=>`<li><h3>${r.name[zh?0:1]}</h3><p>${r.what[zh?0:1]}</p><p class="q">${t('先問：','Ask first: ')}<strong>${r.ask[zh?0:1]}</strong></p>${r.hold?`<p class="hold">${r.hold[zh?0:1]}</p>`:''}</li>`).join('')}</ol>
    <h3 class="checkh">${t('AI 說的，我們也打開網頁查過','We opened the pages it cited')}</h3>
    <ul class="tally">${TALLY.map(([n,x],i)=>`<li class="n${i}"><b>${n}</b><span>${x[zh?0:1]}</span></li>`).join('')}</ul>
    <p class="note">${t('有賣茶，不代表會跟你買。這些公司和我們沒有合作，也沒有人聯絡過他們，所以名稱和網址不放上來。「先問」那一句是我們改寫的。另有一個備用的名錄網頁打不開，沒有查到。試完以後，上面那段話又改過幾句。','Selling tea does not mean they will buy from you. We have no ties with these companies and nobody has contacted them, so their names and links are left out. The “ask first” lines are in our words. One extra directory page would not open, so we could not check it. The text above has been improved since this run.')}</p></section>
  <section class="pickout"><h2>${t('再試一次：旅行背包。它找到 8 家，我們只先問 1 家','A second try: travel backpacks. It found 8. We would ask 1 first')}</h2>
    <p>${t('同一天用金鑰直接跑的。它搜尋了 12 次，但一個網頁都沒有打開。我們自己打開來看，才發現差很多：','Run the same day with a key. It searched 12 times but opened no pages. We opened them ourselves, and it made a big difference:')}</p>
    <ul class="sift">${SIFT.map(([n,a,b])=>`<li><b>${n}</b><span><strong>${a[zh?0:1]}</strong>${b[zh?0:1]}</span></li>`).join('')}</ul>
    <p>${t('先問的那一家是 ','The one we would ask first is ')}<a href="https://www.seager.com.sg/pages/our-brands" target="_blank" rel="noopener noreferrer">Seager ↗</a>${t('：官網寫著它是新加坡的分銷商，代理多個旅行背包品牌。','. Its own site says it distributes several travel bag brands in Singapore.')}</p>
    <p class="lesson">${t('<b>學到的事：</b>AI 找得快，但要請它「先打開官網看過再寫」。我們已經把這一句加進上面那段話了。','<b>What we learned:</b> AI is quick to find names, but you must tell it to open the website before it writes. We have added that line to the text above.')}</p></section>
  <section class="after"><h2>${t('拿到答案，還有問題？','Got the answer, and more questions?')}</h2>
    <p>${t('不用貼回來給我們。在<b>同一個對話</b>裡接著問，你的 AI 記得剛才查過什麼。','No need to bring it back to us. Go on in the <b>same conversation</b>. Your AI remembers what it just looked up.')}</p>
    ${desk.follow()}
    <ul><li>${t('先點開它給的網頁，看是不是真的這樣寫。','Open the pages it gives you and see if they really say so.')}</li>
      <li>${t('要的家數多，就買現成的名單或進出口紀錄，讓 agent 每週比對一次。先聯絡誰，還是你挑。','Need many more? Buy a ready-made list or trade records and let an agent compare them each week. You still choose whom to contact.')}</li>
      <li>${t('不要貼上客戶名單、底價和銀行帳號。','Do not paste in client lists, your lowest price or bank details.')}</li></ul>
    <div class="carry"><p><b>${t('有想先問的那一家了？','Have one company to ask first?')}</b> ${t('放進「這筆生意」小卡，回答六題，看現在先做哪一件事。','Put it on your deal card, answer six questions and see the one thing to do now.')}</p><button type="button" id="carry"><span id="going">${esc(going())}</span> ${t('放進小卡','Put it on the card')} →</button></div>
    <p><a href="../fob-or-cif/?lang=${zh?'zh':'en'}">${t('客人有興趣，要報價了？看「FOB 還是 CIF？」','They are interested and want a price? See “FOB or CIF?”')} →</a></p>
    <p><a href="../story/${zh?'':'en/'}">${t('找到客戶以後呢？看《秀琴姐的雷達》','And after you find a client? Read Xiuqin’s Radar')} →</a></p></section>`
  firstView.disconnect()
  firstView.observe($('.gd-start'))
  new MutationObserver(syncReport).observe($('#report'),{childList:true})
  fresh()
}
const fresh=()=>{refreshGuide();$('#text').innerHTML=marked();$('#going').textContent=going()
  for(const k of ['product','market']) for(const b of document.querySelectorAll(`[data-${k}]`)) b.setAttribute('aria-pressed',String(b.dataset[k]===form[k]))}
function resetProduct(){
  choice=angle=0
  if(examples[1][0].includes(form.product)&&examples[1][3].includes(form.origin))form.origin=$('#origin').value=''
  if(examples.some(([p,,s])=>p.includes(form.product)&&s.includes(form.special)))form.special=$('#special').value=''
}
document.addEventListener('input',e=>{if(e.target.id==='leads')return panel.input()
  if(desk.input(e)) return
  if(e.target.id==='product')resetProduct()
  if(Object.hasOwn(form,e.target.id)){form[e.target.id]=e.target.value;fresh()}})
document.addEventListener('submit',e=>e.preventDefault())
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if((b.id==='run'||b.id==='copy')&&(!form.product.trim()||!form.market.trim())){
    $(form.product.trim()?'#market':'#product').focus()
    return
  }
  if(b.id==='ii-launch'||b.id==='dr-open'){
    b.disabled=true
    import('./industry.js?v=auto').then(({industryDesk})=>{
      if(!b.isConnected)return
      if(industryMemory.scope!==scope()||industryMemory.zh!==zh)industryMemory={scope:scope(),zh}
      industryDesk(form,t,(fields,demo,industry)=>{
        industryMemory={}
        Object.assign(form,fields)
        choice=angle=0;maker=false;entry='';copiedScope=''
        requested=reported=null
        desk=makeDesk()
        draw()
        const meta=info(),leads=panel.leads(choice,angle)
        match.restore(meta,leads,{real:{order:{spec:meta.spec},bids:[{},{}]},demo,trial:true,industry,idx:3,quick:{},plan:null})
        roomUI.paint()
        match(meta,leads)
        document.dispatchEvent(new Event('roomchange'))
      },industryMemory,b.id==='dr-open')
    }).catch(()=>alert(t('研究室載入失敗，請重試。','Please retry loading the lab.'))).finally(()=>b.disabled=false)
    return
  }
  if(b.dataset.start){
    if(b.dataset.start==='tour'){
      b.disabled=true
      walkthrough(zh).catch(()=>alert(t('示範載入失敗，請重試。','Could not load the example. Please retry.'))).finally(()=>{b.disabled=false})
      return
    }
    entry=b.dataset.start
    if(entry!=='quote')maker=entry==='make'
    fresh()
    $('#product').focus({preventScroll:true})
    $('#product').select()
    $('#gd-task').scrollIntoView({block:'start'})
    return
  }
  if(b.id==='gd-continue'||b.id==='gd-now'){
    if(entry==='quote')$('#quick-match').click()
    else $('#jump-advice').click()
    return
  }
  if(b.id==='gd-example'){
    $('.dna-review').open=true
    $('#sample-lead').click()
    $('#leads').focus({preventScroll:true})
    $('.dna-review').scrollIntoView({block:'start'})
    return
  }
  if(b.id==='runFollow'&&reported&&scope()!==reported.key){
    alert(t('產品、市場或搜尋方向已變更。請先重查，避免把上次的名單當成本案。','The brief has changed. Run a new search before following up on these results.'))
    return
  }
  if(b.id==='run'&&!b.disabled&&$('#key').value.trim())requested={key:scope(),label:$('#row-role').textContent+' · '+going()}
  if((b.id==='lang'||b.id==='runFollow')&&!$('#run').disabled)requested=null
  if(b.id==='match-open'||b.id==='quick-match'){
    return match(info(),panel.leads(choice,angle),b.dataset.resume==='yes')
  }
  if(b.dataset.dna!==undefined){
    entry=''
    const item=examples[+b.dataset.dna]
    for(const [i,k] of ['product','market','special'].entries())$('#'+k).value=form[k]=t(...item[i])
    $('#origin').value=form.origin=examples[+b.dataset.dna][3]?.[zh?0:1]||''
    angle=choice=0
    fresh()
    $('.work').scrollIntoView({block:'start'})
    return
  }
  if(b.dataset.side!==undefined){
    entry=''
    maker=!!+b.dataset.side
    fresh()
    if(matchMedia('(max-width:820px)').matches&&form.product.trim()&&form.market.trim())$('#jump-advice').click()
    return
  }
  if(b.dataset.gate!==undefined){choice=+b.dataset.gate;return fresh()}
  if(b.id==='idea-copy')return desk.copy(b,$('#idea-text').textContent,'#idea-text')
  if(b.id==='copy-query')return desk.copy(b,$('#query').textContent,'#query').then(()=>{
    if(b.textContent.includes('✓'))b.textContent=t('已複製，貼到搜尋引擎','Copied. Paste into a search engine.')
  })
  if(b.id==='sample-lead'||b.id==='parse')return panel.review(b.id==='sample-lead',maker,$('#guide-ask').textContent)
  if(desk.click(b)){if(b.dataset.who)refreshGuide();return}
  for(const k of ['product','market']) if(b.dataset[k]!==undefined){if(k==='product'&&form[k]!==b.dataset[k])resetProduct();form[k]=b.dataset[k];$('#'+k).value=form[k];return fresh()}
  if(b.id==='jump-advice'){
    const card=$('.guide-card')
    card.focus({preventScroll:true})
    card.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    return
  }
  if(b.id==='edit-own'){
    $('#product').focus()
    $('#product').select()
    return
  }
  if(b.dataset.angle!==undefined){angle=+b.dataset.angle;return fresh()}
  if (b.id === 'to-quote') return openProductPage('../../trade-station/', zh, form)
  if(b.id==='carry'){
    if (form.product.trim().length > 60) {
      alert(t('小卡的產品名最多 60 字，請先縮短名稱。','Shorten the product name to 60 characters to use the card.'))
      $('#product').focus()
      return
    }
    const part={product:form.product,market:form.market,special:form.special,client:$('#company')?.value.trim()||''}
    if(!isCurrent(deal)) return alert(t('小卡已變更，請重新載入再操作。','The card changed. Reload before continuing.'))
    const current=load()
    const changed=changesDeal(current,part)
    if(changed&&!confirm(t('換新案件會清掉先前的查證和報價。確定換新案件？如只更正名稱，請取消並回小卡修改。','Start a new deal and clear previous checks and quotes? For spelling corrections cancel and edit the card.'))) return
    if(!(changed?replaceDeal({...part,special:part.special===deal.special?'':part.special},deal):save(part,deal))) return alert(t('無法儲存，請重新核對小卡。','Could not save. Check your card again.'))
    location.href=`../deal/?lang=${zh?'zh':'en'}`;return
  }
  if(b.id==='copy'){
    const current=task()
    return desk.copy(b,current,'#text').then(()=>{
      if(!b.isConnected||current!==task())return
      copiedScope=current
      $('.dna-review').open=true
      $('#gd-paste').hidden=false
      if(b.textContent.includes('手動')||b.textContent.includes('by hand')){
        $('.brief-details').open=true
        getSelection().selectAllChildren($('#text'))
        $('#text').scrollIntoView({block:'nearest'})
      }else $('.dna-review').scrollIntoView({block:'start'})
    })
  }
  if(b.id==='lang') desk.switching(()=>{const swap=(l,v)=>{const x=l.find(y=>y.includes(v));return x?x[zh?1:0]:v};if(!incoming && form.product!==deal.product) form.product=swap(PRODUCTS,form.product);if(!incoming && form.market!==deal.market) form.market=swap(MARKETS,form.market);for(const item of examples)for(const [i,k] of ['product','market','special','origin'].entries())if(item[i]&&form[k]===t(...item[i]))form[k]=item[i][zh?1:0];zh=!zh;const u=new URL(location);u.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',u);draw()})
})
draw()
roomUI.init()
if(params.get('ask')) $('#follow')?.scrollIntoView({block:'center'})
else if(location.hash==='#tea-run') $('#tea-run').scrollIntoView()
