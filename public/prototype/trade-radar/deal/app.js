import {openCard} from '../opportunity.js?v=auto'
import { DIMS } from '../walk/score.js?v=2'
import { hexSvg, values, grow } from '../walk/hex.js?v=2'
import { load, isCurrent, replaceDeal, dependent, identity, changesDeal, forget, has, clean } from '../lesson/deal.js?v=1'
import { SIX, ORDER, now, dealText } from './rules.js?v=2'

const params=new URLSearchParams(location.search),$=s=>document.querySelector(s)
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
let zh=(params.get('lang')||navigator.language).startsWith('zh'),deal=load(),kept=true,sure=false,demo=false
const t=(a,b)=>zh?a:b,two=p=>p[zh?0:1],lang=()=>zh?'zh':'en'
// One made-up client who looks ready, with one thing that should stop you. It is never saved, so it cannot replace the visitor's own card.
const words=()=>({product:t('寵物摺疊水碗','Folding pet bowls'),market:t('日本','Japan'),client:t('東京 A（範例）','Tokyo A (example)')})
const example=()=>({...clean({six:{reach:{v:5,by:'known'},fit:{v:5,by:'known'},volume:{v:3,by:'known'},power:{v:3,by:'known'},reorder:{v:3,by:'guess'},pay:{v:1,by:'known'}}}),...words()})
let saved=clean(deal)
function reloadCard(){
  review(false)
  sure=false
  deal=load()
  saved=clean(deal)
  kept=true
  draw()
}
function stale(){
  if(demo||isCurrent(saved)) return false
  reloadCard()
  alert(t('其他頁面改過這張卡。已重新載入，請核對後再操作。','This card changed in another tab. Review the reloaded card before continuing.'))
  return true
}
function orderButton(){
  if(!has(deal)||demo){$('#repeat-order')?.remove();return}
  $('#demo')?.remove()
  if(!$('#repeat-order')) $('.who').insertAdjacentHTML('afterend',`<button type="button" class="plain" id="repeat-order">${t('同一客戶，另開新訂單','New order for this client')}</button>`)
}
const keep=()=>{if(demo) return;orderButton();kept=replaceDeal(deal,saved);if(kept) saved=clean(deal);const x=$('#kept');if(x) x.textContent=store()}
const store=()=>kept?t('只存在這台裝置的瀏覽器，我們收不到。','Kept in this browser on this device only. We never receive it.'):t('這個瀏覽器不讓網頁記住資料，關掉就沒有了。要留的話，請先列印或複製。','This browser will not keep the card. Print or copy it before you close the page.')
const dim=k=>DIMS.find(d=>d.id===k)
const LABEL={new:['先從第一封信開始','Start with the first message'],go:['積極聯絡','Go after them'],ask:['先問清楚，再決定','Ask more first'],hold:['先停一下，別急著答應','Stop here before you agree to more']}

const question=(k,i)=>{const x=SIX[k],a=deal.six[k];return `<fieldset data-six="${k}"><legend><b>${i+1}</b>${two(x.q)}</legend><div class="opts">${x.picks.map(([v,s])=>`<button type="button" data-set="${v}" aria-pressed="${a?.v===v}">${two(s)}</button>`).join('')}<button type="button" data-set="0" class="none" aria-pressed="${!a}">${two(x.none??['還沒問','Not asked yet'])}</button></div>
  ${a&&k!=='reach'?`<label class="sure"><input type="checkbox" data-known="${k}" ${a.by==='known'?'checked':''}> <span>${t('這是他親口說的，或我查到的','They told me this, or I checked it')}</span></label>`:''}</fieldset>`}
// Who does what, said once, where the work is.
const HAND={ask:['草稿可以請 agent 先寫，你看過再寄。','An agent can write the draft. You read it before it goes.'],fix:['這一件要你自己談，不要交出去。','This one is yours to settle. Do not hand it over.'],pack:['規格和樣品卡請 agent 先填，價格和日期留給你。','Let an agent fill in the spec and sample cards. Leave the price and dates to you.']}
function todo(n){
  const x=n.on&&SIX[n.on],name=n.on&&two(dim(n.on).name)
  return n.do==='fix'?[two(x.low),t(`因為「${name}」這一角太低，先處理它，其他的可以等。`,`“${name}” is too low. Deal with it first. The rest can wait.`)]
    :n.do==='check'?[t('把猜的，變成問到的','Turn a guess into an answer'),t(`看起來不錯，但有 ${n.guessed.length} 個重要的角是你猜的。先問「${name}」這一角。`,`It looks good, but ${n.guessed.length===1?'one important corner is a guess':`${n.guessed.length} important corners are guesses`}. Start with “${name}”.`)]
    :n.do==='pack'?[t('可以準備資料，約他談了','Get the papers ready and set a date'),t('重要的都問到了。順序照他最在意的事排，報價單最後才拿出來。','You have asked what matters. Put first what they care about most, and bring out the price last.')]
    :[t(`先問一題：${name}`,`Ask one thing: ${name}`),deal.six[n.on]?t('這一角只問到一半，再問深一點。','You have half of this corner. Ask a little more.'):t('這一角還是空的。一次只問一題，他比較願意回。','This corner is still empty. One question at a time gets more replies.')]
}
// Only the three fields already visible to the visitor and rule-generated advice.
function takeDeal(){
  const n=now(deal.six), [action,why]=todo(n)
  const verified=ORDER.filter(k=>deal.six[k]?.by==='known').length
  const waiting=ORDER.filter(k=>deal.six[k]?.by!=='known').map(k=>two(dim(k).name))
  openCard({id:'deal',zh,company:deal.client,where:deal.market,product:deal.product,
    flag:two(LABEL[n.kind]),why,action,
    terms:progress()+t(' · 已確認 ',' · Confirmed ')+verified+'/6',
    pending:waiting.join(t('、',', ')),
    ask:n.on&&n.do!=='fix'?two(SIX[n.on].say):''})
}
function next(){
  const n=now(deal.six),x=n.on&&SIX[n.on],l=lang(),[title,why]=todo(n)
  return `<p class="verdict ${n.kind==='new'?'ask':n.kind}">${two(LABEL[n.kind])}</p><h2>${t('現在先做這一件','The one thing to do now')}</h2><p class="do">${title}</p><p>${why}</p>
  ${n.do==='ask'||n.do==='check'?`<blockquote class="line">${zh?'「':'“'}${two(x.say)}${zh?'」':'”'}</blockquote><button type="button" data-copyline>${t('複製這一句','Copy this line')}</button>`:''}
  ${!demo&&deal.product&&deal.market&&deal.client&&Object.keys(deal.six).length?`<button id="takeDeal" type="button" class="take-opportunity">${t('帶走我的海外商機卡','Get my export card')} ↓</button>`:''}
  <p class="hand">${HAND[n.do==='fix'?'fix':n.do==='pack'?'pack':'ask'][zh?0:1]}</p>
  ${n.do==='pack'?`<ul class="files">${[['spec',['規格卡','Spec card']],['sample',['樣品卡','Sample card']],['director',['給拍板的人看的一頁','One page for the person who decides']],['quote',['報價單','Quotation']]].map(([f,s])=>`<li><a href="../walk/files/${f}.${l}.txt" download="${two(s)}.txt">${two(s)}</a></li>`).join('')}</ul>`:''}`
}
const progress=()=>{const n=ORDER.filter(k=>deal.six[k]).length;return t(`已填 ${n} / 6`,`${n} / 6 answered`)}
const peek=()=>{const n=now(deal.six);return `<b class="${n.kind==='new'?'ask':n.kind}">${two(LABEL[n.kind])}</b><span>${todo(n)[0]}</span><i aria-hidden="true">↓</i>`}
const board=()=>`${hexSvg(deal.six,zh,{name:deal.client||t('這位客戶','This client')})}
  <p class="legend"><span><svg viewBox="0 0 16 16"><circle class="dot known" cx="8" cy="8" r="6"/></svg>${t('問到的','Told')}</span><span><svg viewBox="0 0 16 16"><circle class="dot guess" cx="8" cy="8" r="6"/></svg>${t('我猜的','My guess')}</span><span><b>?</b>${t('還沒問','Not asked')}</span></p>`
const FRIEND={yes:['他有自己的貨代，先報 FOB','They have a forwarder: quote FOB first'],no:['他要我們安排，報 CIF，寫明運費保留到哪一天','We arrange it: quote CIF and say how long the freight holds'],unknown:['先問他有沒有自己的貨代','Ask first if they have a forwarder']}
const NUM={goods:['FOB 貨價','FOB value'],freight:['海運費','Sea freight'],insurance:['保險費','Insurance'],profit:['邊際貢獻','Expected profit']}
const ship=()=>{const rows=[[t('港口','Ports'),esc([deal.from,deal.to].filter(Boolean).join(' → '))],[t('怎麼報','How to quote'),deal.friend?two(FRIEND[deal.friend]):''],...Object.keys(NUM).filter(k=>deal.known[k]!==undefined).map(k=>[two(NUM[k]),'US$'+deal.known[k].toLocaleString('en-US')])].filter(x=>x[1])
  return rows.length?`<dl class="facts">${rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:`<p>${t('還沒算。他問價錢之前，先弄清楚運費誰付、風險誰扛。','Not worked out yet. Before they ask for a price, know who pays the freight and who carries the risk.')}</p>`}
const input=(k,label,max,hint='')=>`<label><span>${label}</span><input id="${k}" maxlength="${max}" value="${esc(deal[k])}" placeholder="${hint}" autocomplete="off"></label>`

// What comes out of the printer: one sheet, with the answers in words.
const paper=()=>`<h2>${esc([deal.product,deal.market].filter(Boolean).join(' → ')||t('這筆生意','This deal'))}</h2>${deal.client?`<p>${esc(deal.client)}</p>`:''}<div class="reason"><div>${board()}</div><div class="now">${next()}</div></div>
  <dl class="facts">${ORDER.map(k=>{const a=deal.six[k];return `<div><dt>${two(dim(k).name)}</dt><dd>${a?`<i class="by ${a.by}">${a.by==='known'?t('問到的','Told'):t('我猜的','My guess')}</i> ${two(SIX[k].picks.find(p=>p[0]===a.v)[1])}`:`<i class="by none">${two(SIX[k].none??['還沒問','Not asked yet'])}</i>`}</dd></div>`}).join('')}</dl><h3 class="fh">${t('運費和報價','Freight and quote')}</h3>${ship()}<p class="fine">${new Date().toLocaleDateString(zh?'zh-TW':'en-GB',{year:'numeric',month:'long',day:'numeric'})} · ${t('規則是預先寫好的，不預測成交。','The rules were written in advance and do not forecast an order.')} paulstradecraft.com</p>`

function draw(focus){
  document.documentElement.lang=zh?'zh-Hant':'en';document.title=t('這筆生意，現在先做哪一件？','This deal: what comes first?')+' | Paul’s Tradecraft'
  const l=lang()
  $('#app').innerHTML=`<nav class="top"><a href="../?lang=${l}">← ${t('海外商機雷達','TradeRadar')}</a><span>${t('不預測成交','No forecast of an order')}</span><button type="button" id="lang">${t('English','中文')}</button></nav>
  <header class="head"><h1>${t('這筆生意，現在先做哪一件？','This deal: what comes first?')}</h1><p>${t('想一位你手上的客戶，回答六題。不知道的，就選「還沒問」。','Think of one client you have now and answer six questions. If you do not know, choose “Not asked yet”.')}</p>${demo?`<p class="demo" role="status">${t('這是範例，改了也不會存。','This is an example. Changes are not saved.')} <button type="button" id="mine" class="plain">${t('換成我的客戶','Use my own client')}</button></p>`:has(deal)?'':`<button type="button" id="demo" class="plain">${t('先看一個範例','Show me an example first')}</button>`}</header>
  <form class="who" autocomplete="off">${input('product',t('你賣什麼？','What do you sell?'),60,t('例如：毛巾','Such as: towels'))}${input('market',t('賣到哪裡？','Where to?'),40,t('例如：日本','Such as: Japan'))}${input('client',t('哪一位客戶？（寫代號就好）','Which client? (a nickname is fine)'),60,t('例如：東京 A','Such as: Tokyo A'))}</form>
  <div class="stage"><div class="qs" id="questions"><header class="qs-head"><h2>${t('六題，找出下一步','Six questions, one next step')}</h2><span id="progress">${progress()}</span></header>${ORDER.map(question).join('')}<a class="peek" href="#next">${peek()}</a></div>
    <aside class="board"><div id="next" class="now" role="status">${next()}</div><a class="back" href="#questions">↑ ${t('回到六題','Back to the questions')}</a><div id="hex">${board()}</div></aside></div>
  <section class="ship"><h2>${t('運費和報價','Freight and quote')}</h2>${ship()}<a href="../fob-or-cif/?lang=${l}">${t('FOB 還是 CIF？算好再放回這裡','FOB or CIF? Work it out and bring it back')} →</a></section>
  <section class="ask"><h2>${t('整張帶走，交給你的 AI 接著想','Take the whole card to your own AI')}</h2><p>${t('它會看到你填的每一格，也知道哪些還沒問、哪些是你猜的。','It sees every box you filled, and knows what you have not asked and what you guessed.')}</p><pre id="text" tabindex="0" aria-label="${t('要貼給 AI 的話','The text for your AI')}">${esc(dealText(deal,zh))}</pre><button type="button" id="copy">${t('複製，貼給你的 AI','Copy for your AI')}</button><button type="button" id="print" class="plain">${t('列印，或存成 PDF','Print, or save as PDF')}</button><p class="tried">${t('「讀回信、停住等你決定」這一段，我們用模擬信件在 n8n 跑過，用的是固定規則，還沒接真的信箱和 AI。','We have run “read the reply, then stop until you decide” in n8n with made-up emails and fixed rules. It is not connected to a real inbox or AI yet.')} <a href="../../automation-shapes/?lang=${l}#tried">${t('看結果','See the result')}</a></p></section>
  <section class="more"><p><span id="kept">${store()}</span> ${t('用別人的電腦，走之前請清掉。','On a shared computer, clear it before you leave.')}</p>${demo?'':`<button type="button" id="clear" class="plain">${sure?t('確定清掉？再按一次','Clear it? Press again'):t('清掉這張卡','Clear this card')}</button>`}
    <ul><li><a href="../find/?lang=${l}">${t('還沒有客戶？換一個詞，就能找你的客戶','No client yet? Change one word, find your buyers')} →</a></li><li><a href="../walk/?lang=${l}">${t('不知道怎麼問？看一次示範，八步認識一位客戶','Not sure how to ask? Watch one client in eight steps')} →</a></li></ul></section><article class="card" id="paper">${paper()}</article>`
  orderButton()
  existing=new Set(identity.filter(k=>deal[k]))
  if(demo) for(const field of document.querySelectorAll('.who input')) field.readOnly=true
  if(focus) $(focus)?.focus({preventScroll:true})
}
// Only the parts that changed are redrawn, so typing and tapping never jump.
function fresh(before){$('#progress').textContent=progress();$('#text').textContent=dealText(deal,zh);$('#copy').textContent=t('複製，貼給你的 AI','Copy for your AI');$('#next').innerHTML=next();$('.peek').innerHTML=peek();$('#paper').innerHTML=paper();$('#hex').innerHTML=board();if(before) grow($('#hex .hex'),before,values(deal.six))}
const copy=(b,text,from)=>navigator.clipboard.writeText(text).then(()=>{b.textContent=t('✓ 已複製','✓ Copied')},()=>{getSelection().selectAllChildren($(from));b.textContent=t('已選取，請手動複製','Selected. Please copy it by hand')})
document.addEventListener('submit',e=>e.preventDefault())
let pending=false,repeat=false
let existing=new Set(identity.filter(k=>deal[k]))
document.addEventListener('focusout',e=>{
  if(!pending&&identity.includes(e.target.id)&&clean(deal)[e.target.id]) existing.add(e.target.id)
})
const draft=()=>Object.fromEntries(identity.map(k=>[k,$('#'+k).value]))
function review(active){
  pending=active
  if(!active) repeat=false
  $('#identity-review')?.remove()
  document.body.classList.toggle('editing-deal',active)
  if(!active) return
  $('.who').insertAdjacentHTML('afterend',`<section id="identity-review">
    <strong>${t('這還是同一筆生意嗎？','Is this still the same deal?')}</strong>
    <p>${t('新案件只保留上方三欄。原有六題、查證、港口、貨代與報價都會清除。確認前不儲存。','A new deal keeps only the three fields above. It clears answers, checks, ports, forwarder and quote. Nothing is saved until you choose.')}</p>
    <button id="replace-deal">${t('確認換新案件','Start a new deal')}</button>
    <button class="plain" id="correct-deal" ${repeat?'hidden':''}>${t('只更正名稱，保留資料','Correct spelling only · keep answers')}</button>
    <button class="plain" id="undo-edit">${t('取消','Cancel')}</button>
  </section>`)
}
document.addEventListener('input',e=>{
  if(demo||!identity.includes(e.target.id)||stale()) return
  if(repeat) return
  const fields=draft()
  // A first client code can take several keystrokes, even on a card with answers or a quote.
  const firstClient=e.target.id==='client'&&!existing.has('client')
  const original=firstClient?{...deal,client:''}:deal
  if((pending||existing.has(e.target.id)||dependent(deal))&&changesDeal(original,fields)) return review(true)
  if(pending) review(false)
  Object.assign(deal,fields)
  keep()
  fresh()
})
window.addEventListener('pageshow',event=>{
  if(event.persisted&&!demo) reloadCard()
})
document.addEventListener('keydown',e=>{
  if(pending&&e.key==='Escape'&&!e.isComposing) $('#undo-edit').click()
})
document.addEventListener('change',e=>{const k=e.target.dataset?.known;if(k&&!pending&&!stale()){deal.six[k].by=e.target.checked?'known':'guess';keep();fresh()}})
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||stale()) return
  if(b.id==='repeat-order'&&!pending){
    repeat=true
    review(true)
    return $('#undo-edit').focus()
  }
  if(pending){
    if(b.id==='lang'){
      const fields=draft()
      zh=!zh
      const u=new URL(location);u.searchParams.set('lang',lang());history.replaceState(null,'',u)
      draw()
      for(const k of identity) $('#'+k).value=fields[k]
      review(true)
      return
    }
    if(!['replace-deal','correct-deal','undo-edit'].includes(b.id)) return
    if(b.id!=='undo-edit'){
      const next=clean(b.id==='replace-deal'?draft():{...deal,...draft()})
      if(!replaceDeal(next,saved)){
        alert(t('無法儲存，原卡未被取代。請重試或取消。','Could not save. The original card was not replaced. Retry or cancel.'))
        return
      }
      deal=next
      saved=clean(next)
      kept=true
    }
    review(false);sure=false;return draw('#client')
  }
  if(b.id!=='clear'&&sure){sure=false;$('#clear').textContent=t('清掉這張卡','Clear this card')}
  if(b.dataset.set!==undefined){const k=b.closest('[data-six]').dataset.six,v=Number(b.dataset.set),before=values(deal.six)
    // "They told me" was said about the old answer. A different answer starts as a guess again.
    if(v) deal.six[k]={v,by:k==='reach'?'known':deal.six[k]?.v===v?deal.six[k].by:'guess'};else delete deal.six[k]
    keep();b.closest('fieldset').outerHTML=question(k,ORDER.indexOf(k));$(`[data-six=${k}] [data-set="${v}"]`).focus({preventScroll:true});return fresh(before)}
  if(b.id==='takeDeal')return takeDeal()
  if('copyline' in b.dataset) return copy(b,two(SIX[now(deal.six).on].say),'#next .line')
  if(b.id==='demo'){demo=true;deal=example();return draw('#mine')}
  if(b.id==='mine'){demo=false;reloadCard();return $('#product').focus()}
  if(b.id==='copy') return copy(b,$('#text').textContent,'#text')
  if(b.id==='print') return print()
  if(b.id==='clear'){if(!sure){sure=true;b.textContent=t('確定清掉？再按一次','Clear it? Press again');return}if(!forget(saved)) return alert(t('無法清除，請重新核對小卡。','Could not clear. Check the card again.'))
    reloadCard();return scrollTo(0,0)}
  if(b.id==='lang'){const was=words();zh=!zh;if(demo) for(const [k,v] of Object.entries(words())) if(deal[k]===was[k]) deal[k]=v;const u=new URL(location);u.searchParams.set('lang',lang());history.replaceState(null,'',u);draw('#lang')}
})
draw()
