import { FOLLOW, instruction } from './prompt.js?v=2'
import { $, esc, lessonDesk } from '../lesson/desk.js?v=1'
import { load, save, isCurrent, same, has, dependent, replaceDeal } from '../lesson/deal.js?v=1'

const params=new URLSearchParams(location.search)
let zh=(params.get('lang')||navigator.language).startsWith('zh'),copied=false
const t=(a,b)=>zh?a:b
const PRODUCTS=[['旅行背包','travel backpacks'],['茶葉','tea'],['毛巾','towels'],['陶瓷杯','ceramic mugs']],MARKETS=[['新加坡','Singapore'],['日本','Japan'],['中國大陸','mainland China'],['德國','Germany'],['美國','the United States']]
// After each question: one work where the same thing is done from start to finish.
const SHOW={
  trust:l=>['../?lang='+l,['一家公司要查哪些事，看六個市場怎麼做','What to check about a company, in six markets'],['海外商機雷達','TradeRadar']],
  profile:l=>['../walk/?lang='+l,['走八步，看一位客戶的六個角怎麼長出來','Eight steps: watch the six corners of one client take shape'],['這位客戶，值得積極聯絡嗎？','Is this client worth going after?']],
  first:l=>['../../trade-show-samples/?lang='+l,['手上三張名片，先聯絡誰','Three business cards. Who comes first?'],['展後送樣決策','The Sample Decision']],
  reply:l=>['../../the-unanswered-email/?lang='+l,['客戶問了一句，沒人回，後來怎麼了','A client asked, nobody answered. What happened next?'],['那封沒有回的信','The Email Nobody Answered']],
  profit:l=>['../../after-rate-decision/?lang='+l,['成本、匯率、關稅變了，利潤還剩多少','Costs, exchange rates and tariffs move. What profit is left?'],['一碼之後','After the Rate Decision']]}
const deal=load(),form={product:deal.product||PRODUCTS[0][zh?0:1],market:deal.market||MARKETS[0][zh?0:1],special:deal.special}
const going=()=>`${form.product.trim()||'…'} → ${form.market.trim()||'…'}`
// A real run on 2026-12-24. We opened the pages it cited; what each page really says is written here in our own words.
const RUN=[
  {name:'Tealife',href:'https://japanesetea.sg/to-suppliers/',what:['官網寫著歡迎日本茶的供應商來談，不過茶一定要是日本產的。','Its site welcomes suppliers of Japanese tea, but the tea must come from Japan.'],ask:['第一次最少要進多少？','What is the smallest first order?']},
  {name:'A.muse Projects',href:'https://amuseprojects.com/pages/wholesale-tea',what:['自己進口、自己調配，再批發給飯店和咖啡店。','Imports and blends tea, then sells it wholesale to hotels and cafés.'],ask:['會不會買別人做好的茶，還是只買原料？','Do you buy finished tea, or only leaf for your own blends?']},
  {name:'Winter Honey',href:'https://www.winterhoney.com/tea',what:['一個網站賣好幾個牌子的茶。','One shop selling several brands of tea.'],ask:['要不要進新牌子，由誰決定？','Who decides whether to take on a new brand?']}]
const SIFT=[
  [1,['官網對得上，先問它。','The website matches. Ask first.'],['','']],
  [1,['有賣背包，但看起來是零售網店。','Sells backpacks, but looks like a retail shop.'],['要問有沒有批發或進貨。',' Ask if they buy in or sell wholesale.']],
  [1,['方向相反：它自己也在找客戶。','Wrong way round: it is looking for customers too.'],['查的是供應商平台，不是買家。',' The page was a supplier listing, not a buyer.']],
  [1,['今年 1 月才登記，沒有官網。','Registered only this January, with no website.'],['先不要談放帳。',' Do not offer credit yet.']],
  [1,['只有一個非官方的商場介紹頁。','Only an unofficial shopping-mall page.'],['要自己打電話確認。',' You would have to call and check.']],
  [3,['我們沒有查到，或網頁打不開。','We could not check, or the page would not open.'],['不能算對，也不能算錯。',' Neither right nor wrong.']]]
const TALLY=[['8',['找到的公司','companies found']],['8',['打開它引用的主要網頁，內容對得上','match the main pages it cited, which we opened']],['1',['公開寫著歡迎新供應商','says in public that it welcomes suppliers']],['0',['確定會買，這要你自己去問','known to be buying. That is for you to ask']]]

const chips=(k,l)=>`<div class="chips" role="group" aria-label="${t('換一個試試','Try another')}">${l.map(x=>`<button type="button" data-${k}="${x[zh?0:1]}" aria-pressed="${form[k]===x[zh?0:1]}">${x[zh?0:1]}</button>`).join('')}</div>`
// The visitor's own words are marked, so the change is seen inside the text.
const marked=()=>{let s=esc(instruction(form,zh));for(const v of [form.product,form.market,form.special]){const x=esc(v.trim());if(x) s=s.replace(x,`<mark>${x}</mark>`)}return s}
const desk=lessonDesk({zh:()=>zh,prompt:()=>instruction(form,zh),title:()=>form.product+' → '+form.market,follow:FOLLOW,show:SHOW,mustSearch:true,first:params.get('ask'),
  start:['開始查','Search now'],unchecked:['上網查的。還沒有人核對，每一條都要自己點開看。','looked this up online. Nobody has checked it yet, so open every link yourself.'],
  last:['有賣類似的東西，不等於會跟你買。付款和更改帳號，永遠由人來做。','Selling something similar does not mean they will buy from you. Payments and account changes are always done by people.'],
  fields:{company:['哪一家？（可以不填）','Which company? (optional)','input'],reply:['他怎麼說？先刪掉姓名、電話和帳號','What did they say? Remove names, phone numbers and account details first','textarea']}})
function draw(){
  document.documentElement.lang=zh?'zh-Hant':'en';document.title=t('換一個詞，就能找你的客戶','Change one word, find your buyers')+' | Paul’s Tradecraft'
  $('#app').innerHTML=`<nav class="top"><a href="../?lang=${zh?'zh':'en'}">← ${t('海外商機雷達','TradeRadar')}</a><span>${t('示範 · 成效未驗證','Demo · Results not proven')}</span><button type="button" id="lang">${t('English','中文')}</button></nav>
  <header><h1>${t('換一個詞，<br>就能找你的客戶','Change one word,<br>find your buyers')}</h1><p>${t('用你平常的 AI 就可以。不用金鑰，不用裝軟體。','Use the AI you already have. No key, nothing to install.')}</p></header>
  <section class="work"><form autocomplete="off">
      <label><b>1</b><span>${t('你賣什麼？','What do you sell?')}</span><input id="product" maxlength="60" value="${esc(form.product)}"></label>${chips('product',PRODUCTS)}
      <label><span>${t('想賣去哪裡？','Where to?')}</span><input id="market" maxlength="40" value="${esc(form.market)}"></label>${chips('market',MARKETS)}
      <label><span>${t('你的產品有什麼特別？（可以不填）','What is special about it? (optional)')}</span><input id="special" maxlength="120" value="${esc(form.special)}" placeholder="${t('例如：台灣高山烏龍，自有茶園','Such as: high-mountain oolong from our own farm in Taiwan')}"></label>
      <div class="go"><b>2</b><button type="button" id="copy">${t('複製這段話','Copy this')}</button></div>
      <p class="paste"><b>3</b><span>${t('打開 ChatGPT、Gemini、DeepSeek、豆包，或你平常用的 AI，貼上，送出。','Open ChatGPT, Gemini, DeepSeek or the AI you use. Paste it and send.')}</span></p>
    </form><pre id="text" tabindex="0" aria-label="${t('要貼給 AI 的話','The text for your AI')}">${marked()}</pre></section>
  ${desk.own()}
  <section class="run"><h2>${t('真的試過：茶葉，賣到新加坡','A real try: tea to Singapore')}</h2>
    <p>${t('2026 年 12 月 24 日，我們選了「茶葉、新加坡」，複製這段話，貼給 DeepSeek。這是其中三家：','On 24 December 2026 we chose tea and Singapore, copied the text and pasted it into DeepSeek. Three of the companies it found:')}</p>
    <ol>${RUN.map(r=>`<li><h3>${r.name}</h3><p>${r.what[zh?0:1]} <a href="${r.href}" target="_blank" rel="noopener noreferrer">${t('看原網頁','See the page')} ↗</a></p><p class="q">${t('先問：','Ask first: ')}<strong>${r.ask[zh?0:1]}</strong></p></li>`).join('')}</ol>
    <h3 class="checkh">${t('AI 說的，我們也打開網頁查過','We opened the pages it cited')}</h3>
    <ul class="tally">${TALLY.map(([n,x],i)=>`<li class="n${i}"><b>${n}</b><span>${x[zh?0:1]}</span></li>`).join('')}</ul>
    <p class="note">${t('有賣茶，不代表會跟你買。這些公司和我們沒有合作，也沒有人聯絡過他們。「先問」那一句是我們改寫的。另有一個備用的名錄網頁打不開，沒有查到。試完以後，上面那段話又改過幾句。','Selling tea does not mean they will buy from you. We have no ties with these companies and nobody has contacted them. The “ask first” lines are in our words. One extra directory page would not open, so we could not check it. The text above has been improved since this run.')}</p></section>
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
}
const fresh=()=>{$('#text').innerHTML=marked();$('#going').textContent=going();if(copied){copied=false;$('#copy').textContent=t('複製這段話','Copy this')}
  for(const k of ['product','market']) for(const b of document.querySelectorAll(`[data-${k}]`)) b.setAttribute('aria-pressed',String(b.dataset[k]===form[k]))}
document.addEventListener('input',e=>{if(desk.input(e)) return
  if(e.target.id in form){form[e.target.id]=e.target.value;fresh()}})
document.addEventListener('submit',e=>e.preventDefault())
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||desk.click(b)) return
  for(const k of ['product','market']) if(b.dataset[k]!==undefined){form[k]=b.dataset[k];$('#'+k).value=form[k];return fresh()}
  if(b.id==='carry'){
    const part={product:form.product,market:form.market,special:form.special,client:$('#company')?.value.trim()||''}
    if(!isCurrent(deal)) return alert(t('小卡已變更，請重新載入再操作。','The card changed. Reload before continuing.'))
    const current=load()
    const changed=!same(current,part)&&(has(current)||dependent(current))
    if(changed&&!confirm(t('換新案件會清掉先前的查證和報價。確定換新案件？如只更正名稱，請取消並回小卡修改。','Start a new deal and clear previous checks and quotes? For spelling corrections cancel and edit the card.'))) return
    if(!(changed?replaceDeal({...part,special:part.special===deal.special?'':part.special},deal):save(part,deal))) return alert(t('無法儲存，請重新核對小卡。','Could not save. Check your card again.'))
    location.href=`../deal/?lang=${zh?'zh':'en'}`;return
  }
  if(b.id==='copy'){copied=true;return desk.copy(b,instruction(form,zh),'#text')}
  if(b.id==='lang') desk.switching(()=>{const swap=(l,v)=>{const x=l.find(y=>y.includes(v));return x?x[zh?1:0]:v};if(form.product!==deal.product) form.product=swap(PRODUCTS,form.product);if(form.market!==deal.market) form.market=swap(MARKETS,form.market);zh=!zh;copied=false;const u=new URL(location);u.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',u);draw()})
})
draw()
if(params.get('ask')) $('#follow')?.scrollIntoView({block:'center'})
