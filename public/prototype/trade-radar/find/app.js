import { FOLLOW, follow, instruction } from './prompt.js?v=1'
import { AI, ask, html } from './run.js?v=1'

const params=new URLSearchParams(location.search)
let zh=(params.get('lang')||navigator.language).startsWith('zh'),copied=false
const t=(a,b)=>zh?a:b,$=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const PRODUCTS=[['旅行背包','travel backpacks'],['茶葉','tea'],['毛巾','towels'],['陶瓷杯','ceramic mugs']],MARKETS=[['新加坡','Singapore'],['日本','Japan'],['中國大陸','mainland China'],['德國','Germany'],['美國','the United States']]
// After each question: one work where the same thing is done from start to finish.
const SHOW={
  trust:l=>['../?lang='+l,['一家公司要查哪些事，看六個市場怎麼做','What to check about a company, in six markets'],['海外商機雷達','TradeRadar']],
  first:l=>['../../trade-show-samples/?lang='+l,['手上三張名片，先聯絡誰','Three business cards. Who comes first?'],['展後送樣決策','The Sample Decision']],
  reply:l=>['../../the-unanswered-email/?lang='+l,['客戶問了一句，沒人回，後來怎麼了','A client asked, nobody answered. What happened next?'],['那封沒有回的信','The Email Nobody Answered']],
  profit:l=>['../../after-rate-decision/?lang='+l,['成本、匯率、關稅變了，利潤還剩多少','Costs, exchange rates and tariffs move. What profit is left?'],['一碼之後','After the Rate Decision']]}
let next='trust';const words={company:'',reply:''}
const form={product:PRODUCTS[0][zh?0:1],market:MARKETS[0][zh?0:1],special:''}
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
// Way B: the visitor's own key. One conversation, kept only while this page is open.
let talk=[],pages=[],busy=null,tick=0
const today=()=>new Date().toLocaleDateString(zh?'zh-TW':'en-GB',{year:'numeric',month:'long',day:'numeric'})
let who='deepseek'
const keyBox=()=>{const a=AI[who];return `<summary>${t('有自己的金鑰？可以在這裡直接跑','Have your own API key? Run it right here')}</summary>
  <div class="chips" role="group" aria-label="${t('用哪一家','Which AI')}">${Object.entries(AI).map(([k,x])=>`<button type="button" data-who="${k}" aria-pressed="${k===who}">${x.name}</button>`).join('')}</div>
  <p>${t(`<b>我們收不到你的金鑰：</b>它從你的瀏覽器直接送到 ${a.name}。關掉這一頁就清掉。可能計費，試完到 ${a.name} 把這把金鑰刪掉，最放心。`,`<b>We never receive your key:</b> it goes straight from your browser to ${a.name}. Close this page and it is gone. Charges may apply. When you are done, delete the key at ${a.name} to be safest.`)}${a.note?` <b>${a.note[zh?0:1]}</b>`:''}</p>
  <p class="tried">${who==='deepseek'?t('這一家我們用真的金鑰跑過。','We have run this one with a real key.'):t(`${a.name} 是照官方說明做的，還沒有用真的金鑰跑過。跑不動，就用上面的複製貼上。`,`${a.name} follows the official documentation but has not been run with a real key yet. If it fails, copy and paste as above.`)}</p>
  <label><span>${a.name} ${t('金鑰','key')}</span><input id="key" type="password" autocomplete="off" spellcheck="false" maxlength="300" placeholder="${a.hint}"></label>
  <div class="go"><button type="button" id="run">${t('開始查','Search now')}</button><button type="button" id="stop" hidden>${t('停止','Stop')}</button></div><p id="state" role="status"></p>
  <p class="get"><a href="${a.keys}" target="_blank" rel="noopener noreferrer">${t(`到 ${a.name} 申請或刪除金鑰`,`Get or delete a key at ${a.name}`)} ↗</a></p>`}
const report=()=>pages.length?`<div class="bar"><b>${t('你的報告','Your report')}</b><button type="button" id="pdf">${t('列印，或存成 PDF','Print, or save as PDF')}</button><button type="button" id="copyReport">${t('複製文字','Copy the text')}</button></div>
  <article class="sheet"><h2>${esc(form.product)} → ${esc(form.market)}</h2><p class="meta">${today()} · ${pages[0].by} ${t('上網查的。還沒有人核對，每一條都要自己點開看。','looked this up online. Nobody has checked it yet, so open every link yourself.')}</p>
  ${pages.map((p,i)=>`<section>${i?`<h3>${esc(p.title)}</h3>`:''}${p.searches&&p.pages===0?`<p class="warn">${t('它只看了搜尋結果的摘要，沒有打開網頁。下面的公司要特別小心核對。','It only read search summaries and did not open the pages. Check these companies with extra care.')}</p>`:''}${p.searches?'':`<p class="warn">${t('這次它沒有上網查，內容可能是憑記憶寫的，先不要相信。','It did not search the web this time and may be writing from memory. Do not rely on it.')}</p>`}${p.cut?`<p class="warn">${t('回答太長，後面被截掉了。','The answer was too long and the end is missing.')}</p>`:''}${html(p.text)}${p.links.length?`<h4>${t('它引用的網頁','Pages it cited')}</h4><ol class="links">${p.links.map(x=>`<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.title)}</a> <small>${esc(x.url)}</small></li>`).join('')}</ol>`:''}<p class="meta">${t(`${p.by}：上網搜尋 ${p.searches} 次${p.pages===null?'':`，打開 ${p.pages} 個網頁`}。`,`${p.by}: ${p.searches} web searches${p.pages===null?'':`, ${p.pages} pages opened`}.`)}</p>${p.suggest?`<iframe class="suggest" sandbox="allow-popups allow-popups-to-escape-sandbox" title="Google" srcdoc="${esc('<base target="_blank">'+p.suggest)}"></iframe>`:''}</section>`).join('')}
  <p class="meta">${t('有賣類似的東西，不等於會跟你買。付款和更改帳號，永遠由人來做。','Selling something similar does not mean they will buy from you. Payments and account changes are always done by people.')} paulstradecraft.com</p></article>`:''
async function run(text,title){
  const key=$('#key').value.trim(),state=x=>{if($('#state')) $('#state').textContent=x}
  if(!key){$('#own').open=true;$('#key').focus();return state(t('先貼上金鑰。沒有的話，用上面的複製貼上就好。','Paste a key first. If you have none, copy and paste as above.'))}
  if(busy) return
  busy=new AbortController();const from=Date.now(),mine=busy;let limit=setTimeout(()=>mine.abort(),480000)
  const lock=on=>{for(const id of ['#run','#runFollow']) if($(id)) $(id).disabled=on;if($('#stop')) $('#stop').hidden=!on}
  lock(true);const beat=()=>state(t(`正在上網查，通常要一到三分鐘。已經 ${Math.round((Date.now()-from)/1000)} 秒…`,`Searching the web. This usually takes one to three minutes. ${Math.round((Date.now()-from)/1000)} seconds so far…`));beat();tick=setInterval(beat,1000)
  $('#own').scrollIntoView({block:'nearest'})
  const next_=[...(title?talk:[]),{role:'user',text}]
  try{const a=await ask(who,key,next_,zh,mine.signal);talk=[...next_,{role:'assistant',text:a.text,raw:a.raw}];pages=title?[...pages,{...a,title}]:[{...a}]
    $('#report').innerHTML=report();$('#follow').innerHTML=followBox();state(t('查好了，報告在下面。','Done. The report is below.'));$('#report').scrollIntoView({block:'start'})}
  catch(e){state(e.message)}
  finally{clearTimeout(limit);clearInterval(tick);busy=null;lock(false)}
}
const followText=()=>{const f=FOLLOW.find(x=>x.id===next);return follow(next,words[f.ask]??'',zh)}
const followBox=()=>{const f=FOLLOW.find(x=>x.id===next);return `<div class="chips big" role="group" aria-label="${t('你想問什麼？','What do you want to ask?')}">${FOLLOW.map(x=>`<button type="button" data-follow="${x.id}" aria-pressed="${x.id===next}">${x.name[zh?0:1]}</button>`).join('')}</div>
  ${f.ask==='company'?`<label><span>${t('哪一家？（可以不填）','Which company? (optional)')}</span><input id="company" maxlength="80" value="${esc(words.company)}"></label>`:f.ask==='reply'?`<label><span>${t('他怎麼說？先刪掉姓名、電話和帳號','What did they say? Remove names, phone numbers and account details first')}</span><textarea id="reply" rows="3" maxlength="2000">${esc(words.reply)}</textarea></label>`:''}
  <pre id="followText" tabindex="0" aria-label="${t('接著貼給 AI 的話','What to paste next')}">${esc(followText())}</pre><div class="go"><button type="button" id="copyFollow">${t('複製這段，接著問','Copy this and go on')}</button>${talk.length?`<button type="button" id="runFollow">${t('在這裡直接問','Ask right here')}</button>`:''}</div>${(([h,q,n])=>`<a class="show" href="${h}"><small>${t('看我們做一次','See it done once')}</small><b>${n[zh?0:1]} →</b><span>${q[zh?0:1]}</span></a>`)(SHOW[next](zh?'zh':'en'))}`}
function draw(){
  document.documentElement.lang=zh?'zh-Hant':'en';document.title=t('換一個詞，就能找你的客戶','Change one word, find your buyers')+' | Paul’s Tradecraft'
  $('#app').innerHTML=`<nav class="top"><a href="../?lang=${zh?'zh':'en'}">← ${t('海外商機雷達','TradeRadar')}</a><span>${t('示範 · 成效未驗證','Demo · Results not proven')}</span><button type="button" id="lang">${t('English','中文')}</button></nav>
  <header><h1>${t('換一個詞，<br>就能找你的客戶','Change one word,<br>find your buyers')}</h1><p>${t('用你平常的 AI 就可以。不用金鑰，不用裝軟體。','Use the AI you already have. No key, nothing to install.')}</p></header>
  <section class="work"><form autocomplete="off">
      <label><b>1</b><span>${t('你賣什麼？','What do you sell?')}</span><input id="product" maxlength="60" value="${esc(form.product)}"></label>${chips('product',PRODUCTS)}
      <label><span>${t('想賣去哪裡？','Where to?')}</span><input id="market" maxlength="40" value="${esc(form.market)}"></label>${chips('market',MARKETS)}
      <label><span>${t('你的產品有什麼特別？（可以不填）','What is special about it? (optional)')}</span><input id="special" maxlength="120" value="${esc(form.special)}" placeholder="${t('例如：台灣高山烏龍，自有茶園','Such as: high-mountain oolong from our own farm in Taiwan')}"></label>
      <div class="go"><b>2</b><button type="button" id="copy">${t('複製這段話','Copy this')}</button></div>
      <p class="paste"><b>3</b><span>${t('打開 DeepSeek、豆包、ChatGPT、Gemini，或你平常用的 AI，貼上，送出。','Open ChatGPT, Gemini, DeepSeek or the AI you use. Paste it and send.')}</span></p>
    </form><pre id="text" tabindex="0" aria-label="${t('要貼給 AI 的話','The text for your AI')}">${marked()}</pre></section>
  <section class="own"><details id="own">${keyBox()}</details><div id="report">${report()}</div></section>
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
    <div class="follow" id="follow">${followBox()}</div>
    <ul><li>${t('先點開它給的網頁，看是不是真的這樣寫。','Open the pages it gives you and see if they really say so.')}</li>
      <li>${t('不要貼上客戶名單、底價和銀行帳號。','Do not paste in client lists, your lowest price or bank details.')}</li></ul>
    <p><a href="../story/${zh?'':'en/'}">${t('找到客戶以後呢？看《秀琴姐的雷達》','And after you find a client? Read Xiuqin’s Radar')} →</a></p></section>`
}
const fresh=()=>{$('#text').innerHTML=marked();if(copied){copied=false;$('#copy').textContent=t('複製這段話','Copy this')}
  for(const k of ['product','market']) for(const b of document.querySelectorAll(`[data-${k}]`)) b.setAttribute('aria-pressed',String(b.dataset[k]===form[k]))}
document.addEventListener('input',e=>{if(e.target.id in words){words[e.target.id]=e.target.value;$('#followText').textContent=followText();$('#copyFollow').textContent=t('複製這段，接著問','Copy this and go on');return}
  if(e.target.id in form){form[e.target.id]=e.target.value;fresh()}})
document.addEventListener('submit',e=>e.preventDefault())
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b) return
  for(const k of ['product','market']) if(b.dataset[k]!==undefined){form[k]=b.dataset[k];$('#'+k).value=form[k];return fresh()}
  if(b.dataset.who){if(busy||b.dataset.who===who) return;who=b.dataset.who;talk=[];$('#own').innerHTML=keyBox();$('#follow').innerHTML=followBox();$(`[data-who=${who}]`).focus();return}
  if(b.id==='run') return run(instruction(form,zh))
  if(b.id==='runFollow') return run(followText(),FOLLOW.find(f=>f.id===next).name[zh?0:1])
  if(b.id==='stop') return busy?.abort()
  if(b.id==='pdf') return print()
  if(b.id==='copyReport'){try{await navigator.clipboard.writeText($('.sheet').innerText);b.textContent=t('✓ 已複製','✓ Copied')}catch{getSelection().selectAllChildren($('.sheet'))}return}
  if(b.dataset.follow){next=b.dataset.follow;$('.follow').innerHTML=followBox();$(`[data-follow="${next}"]`).focus();return}
  if(b.id==='copy'||b.id==='copyFollow'){const one=b.id==='copy';try{await navigator.clipboard.writeText(one?instruction(form,zh):followText());b.textContent=t('✓ 已複製，去貼給你的 AI','✓ Copied. Now paste it into your AI')}catch{getSelection().selectAllChildren($(one?'#text':'#followText'));b.textContent=t('已選取，請手動複製','Selected. Please copy it by hand')}if(one) copied=true;return}
  if(b.id==='lang'){if(busy) return;const k=$('#key').value,o=$('#own').open;const swap=(l,v)=>{const x=l.find(y=>y.includes(v));return x?x[zh?1:0]:v};form.product=swap(PRODUCTS,form.product);form.market=swap(MARKETS,form.market);zh=!zh;copied=false;const u=new URL(location);u.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',u);draw();$('#key').value=k;$('#own').open=o;$('#lang').focus()}
})
draw()
addEventListener('pagehide',()=>{busy?.abort();const k=$('#key');if(k) k.value=''})
