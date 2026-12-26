import { $, esc, lessonDesk } from '../lesson/desk.js?v=1'
import { TERMS, START, good, compare, whose } from './terms.js?v=1'
import { FOLLOW, instruction } from './prompt.js?v=1'
import { load, save, has, dependent } from '../lesson/deal.js?v=1'

const params=new URLSearchParams(location.search)
let zh=(params.get('lang')||navigator.language).startsWith('zh'),term='fob',guess='',friend='',spot=-1
const t=(a,b)=>zh?a:b,two=p=>p[zh?0:1]
const usd=n=>(n<0?'−':'')+'US$'+Math.abs(Math.round(n)).toLocaleString('en-US')
const form={product:t('遮光窗簾','blackout curtains'),from:t('基隆','Keelung'),to:t('漢堡','Hamburg')}
const nums={...START},mine=new Set()
// Only the visitor's own words and numbers go to and from the card. The examples on this page never do.
const deal=load(),own=new Set()
const linked=has(deal)||dependent(deal)
for(const k of ['product','from','to']) if(deal[k]){form[k]=deal[k];own.add(k)}
for(const [k,v] of Object.entries(deal.known)) if(good(k,v)){nums[k]=v;mine.add(k)}
friend=deal.friend

const STOP=[['工廠','Factory'],['出口港','Port of loading'],['海上','At sea'],['進口港','Port of arrival'],['客戶倉庫','Client’s warehouse']]
const ICON=['M4 40V22l10 6v-6l10 6v-6l10 6V8h6v32zM10 34h5M20 34h5M30 34h5','M6 40h32M14 40V8h6v32M20 12h18v6M38 18v6M34 24h8v7h-8z','M4 28h36l-6 11H11zM12 28V17h18v11M20 17V9h5v8M4 42q5-4 9 0t9 0 9 0 9 0','M38 40H6M30 40V8h-6v32M24 12H6v6M6 18v6M2 24h8v7H2z','M4 40V18L22 7l18 11v22zM13 40V26h18v14M13 33h18']
const SOURCE='https://iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/',FOBSOURCE='https://academy.iccwbo.org/incoterms/article/incoterms-2020-fca-or-fob/'
const link=(u,s)=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${s} ↗</a>`

const FRIEND={
  yes:{name:['有，他有自己的貨代','Yes, they have a forwarder'],do:['先報 FOB。運費由他自己談，漲價也不關你的事。','Quote FOB first. They deal with the freight, and with any rise in it.'],say:['請給我貨代的聯絡方式，我們安排交貨。','Please send us your forwarder’s contact so we can arrange delivery.']},
  no:{name:['沒有，要我們安排','No, they want us to arrange it'],do:['報 CIF，但運費一定要寫保留到哪一天。','Quote CIF, and always write how long the freight price holds.'],say:['這個價格含海運和最低保險，運費保留到（日期）。','This price includes sea freight and minimum insurance. The freight holds until (date).']},
  unknown:{name:['還不知道','Not known yet'],do:['先問。問之前不要報 CIF，不然運費你先扛。','Ask first. Until you know, do not quote CIF, or you carry the freight.'],say:['你們平常用自己的貨代，還是要我們安排到港口？','Do you use your own forwarder, or shall we arrange shipping to the port?']}}
const SHOW={
  forwarder:l=>['../../one-container-12-steps/?lang='+l,['一個貨櫃離港前，每一步在做什麼','What happens at every step before one container leaves'],['出海前的 12 步','12 Steps Before One Container Ships']],
  change:l=>['../../concession-map/?lang='+l,['客戶要求讓步時，守住哪一條','When a client wants more, which line do you hold?'],['讓到哪裡','How Far to Bend']],
  damage:l=>['../../the-unanswered-email/?lang='+l,['客戶說貨有問題，沒人回，後來怎麼了','A client reported a problem and nobody replied. What happened next?'],['那封沒有回的信','The Email Nobody Answered']],
  container:l=>['../../before-sailing/?lang='+l,['一張 FOB 基隆的訂單，從談判走到離港','One order, FOB Keelung, from the talks to the sailing'],['離港之前','Before Sailing']]}
const desk=lessonDesk({zh:()=>zh,prompt:()=>instruction(state(),zh),title:()=>t('FOB 還是 CIF：','FOB or CIF: ')+form.product,follow:FOLLOW,show:SHOW,mustSearch:false,
  start:['請 AI 想一想','Ask the AI'],unchecked:['寫的。還沒有人核對。運費和保險費，以貨代給你的報價為準。','wrote this. Nobody has checked it yet. For freight and insurance, go by what your forwarder quotes.'],
  last:['這不是法律或保險意見。答應客戶之前，由你決定。','This is not legal or insurance advice. You decide before anything is agreed.'],
  fields:{reply:['客戶怎麼說？（可以不填。先刪掉姓名和電話）','What did they say? (Optional. Remove names and phone numbers first)','textarea']}})
const state=()=>({...form,known:Object.fromEntries([...mine].filter(k=>k!=='rise').map(k=>[k,nums[k]]))})

// Touch a place on the way and see whose loss it would be. The answer is the same under both terms: that is the point.
const spotText=()=>spot<0?t('點上面任何一個地方，假裝貨在那裡出事，看算誰的。','Touch any place above. Imagine something goes wrong there, and see whose loss it is.')
  :`${t('貨在','Something goes wrong: ')}<b>${two(STOP[spot])}</b>${t('出事：',' → ')}<strong class="${whose(term,spot)}">${whose(term,spot)==='you'?t('算你的。','your loss.'):t('算客戶的。','the client’s loss.')}</strong> ${spot===1?t('還沒裝上船，兩種都一樣。','Not on board yet. The same under both terms.'):spot===0?t('還在你手上，兩種都一樣。','Still in your hands. The same under both terms.'):t('已經裝上船了，FOB 和 CIF 都一樣。','Already on board. The same under FOB and CIF.')}`
function route(){const x=TERMS[term];return `<div class="pickterm" role="group" aria-label="${t('看哪一種','Which term')}">${['fob','cif'].map(k=>`<button type="button" data-term="${k}" aria-pressed="${k===term}">${k.toUpperCase()}</button>`).join('')}</div>
  <div class="route" data-term-now="${term}"><ol>${STOP.map((s,i)=>`<li><button type="button" data-spot="${i}" aria-pressed="${i===spot}" class="${i===2?'sea':''}"><svg viewBox="0 0 44 46" aria-hidden="true"><path d="${ICON[i]}"/></svg><span>${two(s)}</span></button></li>`).join('')}</ol><div class="lanes"><em class="aboard"><span>${t('裝上船','On board')}</span></em>
  ${[['pay',t('運費你付','You pay'),t('客戶付','Client pays')],['risk',t('出事算你的','Your risk'),t('算客戶的','Client’s risk')]].map(([k,s,o])=>`<div class="lane ${k} to${x[k]}"><i></i><b>${s}</b><u>${o}</u></div>`).join('')}</div></div>
  <p class="spot" role="status">${spotText()}</p>
  <p class="says" role="status">${term==='fob'?t('<b>FOB：</b>兩條線停在同一個地方。貨裝上船，運費和風險都交給客戶。','<b>FOB:</b> both lines stop at the same place. Once the goods are on board, freight and risk are the client’s.'):t('<b>CIF：</b>錢你付到進口港，還要幫他買保險。<strong>但是風險，還是停在裝上船那一刻。</strong>','<b>CIF:</b> you pay all the way to the port of arrival and buy the insurance. <strong>But the risk still stops the moment the goods are on board.</strong>')} <small>${link(term==='fob'?FOBSOURCE:SOURCE,t('來源：國際商會','Source: ICC'))}</small></p>`}
const QUIZ={you:[['不是。很多人都會這樣想，因為運費是你付的。','No. Many people think so, because you paid the freight.'],0],client:[['對。貨裝上船以後，損失是客戶的。','Right. Once the goods are on board, the loss is the client’s.'],1]}
const quiz=()=>`<h2>${t('考考你','A quick question')}</h2><p class="q">${t('你報 CIF。船在海上遇到風浪，貨泡了水。這是誰的損失？','You quoted CIF. The ship meets a storm and the goods get wet. Whose loss is it?')}</p>
  <div class="chips big" role="group">${[['you',['我的','Mine']],['client',['客戶的','The client’s']]].map(([k,n])=>`<button type="button" data-guess="${k}" aria-pressed="${k===guess}">${two(n)}</button>`).join('')}</div>
  <div class="reply" role="status">${guess?`<p><b>${two(QUIZ[guess][0])}</b></p><p>${t('但是保險是你買的，他要靠你給的保單去理賠。CIF 只要求買最低的保險，泡水不一定賠。客戶拿不到錢，還是會回來找你。','But you bought the insurance, and they need your policy to claim. CIF only asks for the minimum cover, which may not pay for water damage. If they get nothing, they will come back to you.')}</p><p class="lesson">${t('<b>所以報 CIF 之前，先跟客戶說清楚：</b>保的是哪一種，要不要加錢保多一點。','<b>So before you quote CIF, tell the client</b> which cover it is, and ask if they want to pay for more.')}</p>`:''}</div>`
const field=(k,label)=>`<label><span>${label}</span><input id="${k}" type="number" inputmode="decimal" min="0" step="any" value="${nums[k]}"></label>`
const sums=()=>{const c=compare(nums),lose=c.cif.left<0;return `<table><thead><tr><td></td><th>FOB</th><th>CIF</th></tr></thead><tbody>
  <tr><th>${t('你要報的價','What you quote')}</th><td>${usd(c.fob.quote)}</td><td>${usd(c.cif.quote)}</td></tr>
  <tr><th>${t(`運費漲 ${nums.rise}%，誰多付`,`Freight up ${nums.rise}%: who pays`)}</th><td>${t('客戶','The client')}</td><td>${t('你，','You, ')}${usd(c.extra)}</td></tr>
  <tr class="end"><th>${t('邊際貢獻剩下','This order leaves')}</th><td>${usd(c.fob.left)}</td><td class="${lose?'bad':''}">${usd(c.cif.left)}</td></tr></tbody></table>
  <p>${c.even===null?t('運費是 0，兩種沒有差別。','With no freight there is no difference.'):t(`報 CIF 以後，運費只要漲超過 <b>${c.even}%</b>，這批的邊際貢獻就被運費吃光了。`,`After a CIF quote, a rise in freight of more than <b>${c.even}%</b> takes the whole profit.`)}</p>`}
const friendBox=()=>`<div class="chips big" role="group" aria-label="${t('客戶怎麼說','What the client says')}">${Object.entries(FRIEND).map(([k,x])=>`<button type="button" data-friend="${k}" aria-pressed="${k===friend}">${two(x.name)}</button>`).join('')}</div>
  <div class="reply" role="status">${friend?`<p><b>${two(FRIEND[friend].do)}</b></p><p class="line">${two(FRIEND[friend].say)}</p><button type="button" id="copySay" class="plain">${t('複製這句，拿去跟客戶說','Copy this line for the client')}</button>`:''}</div>`
const marked=()=>{let s=esc(instruction(state(),zh));for(const v of [form.product,form.from,form.to]){const x=esc(v.trim());if(x) s=s.replace('【'+x+'】',`【<mark>${x}</mark>】`).replace('['+x+']',`[<mark>${x}</mark>]`)}return s}

function draw(){
  document.documentElement.lang=zh?'zh-Hant':'en';document.title=t('FOB 還是 CIF？','FOB or CIF?')+' | Paul’s Tradecraft'
  const l=zh?'zh':'en'
  $('#app').innerHTML=`<nav class="top"><a href="../?lang=${l}">← ${t('海外商機雷達','TradeRadar')}</a><span>${t('示範 · 成效未驗證','Demo · Results not proven')}</span><button type="button" id="lang">${t('English','中文')}</button></nav>
  <header class="lead"><div><h1>${t('FOB 還是 CIF？','FOB or CIF?')}</h1><p>${t('運費誰付，和貨出事算誰的，是<b>兩件事</b>。','Who pays the freight and who carries the risk are <b>two different things</b>.')}</p><blockquote>${t('「報 CIF，運費是我們付，海上的風險不是。要分開看。」','“With CIF we pay the freight, but the risk at sea is not ours. Look at them one at a time.”')}<cite>${t('秀琴姐','Xiuqin')}</cite></blockquote></div>
    <img src="../story/10-new-client.webp" alt="${t('新客戶來了，負責人和年輕同事很高興，秀琴姐低頭準備寫下要問的事。','A new client. The owner and the young colleague are delighted while Xiuqin gets ready to write down what to ask.')}" width="1200" height="1500"></header>
  <section class="part"><h2>${t('先看懂：一張圖','First, one picture')}</h2><div id="route">${route()}</div></section>
  <section class="part quiz" id="quiz">${quiz()}</section>
  <section class="part"><h2>${t('再算算看：運費漲了，誰多付？','Then the sums: freight goes up, who pays?')}</h2>
    <div class="calc"><form autocomplete="off">${field('goods',t('這批貨的 FOB 價（US$）','FOB value of the goods (US$)'))}${field('freight',t('海運費（US$）','Sea freight (US$)'))}${field('insurance',t('保險費（US$）','Insurance (US$)'))}${field('profit',t('這批的邊際貢獻（US$）','Expected profit (US$)'))}
      <label class="slide"><span>${t('報價以後，運費漲了','After you quote, freight rises by')} <output id="riseNow">${nums.rise}%</output></span><input id="rise" type="range" min="0" max="200" step="5" value="${nums.rise}"></label></form><div id="sums" aria-live="polite">${sums()}</div></div>
    <p class="note">${t('數字是範例，請換成貨代（海運承攬運送業者，幫你訂艙、安排出貨的公司）給你的報價。港口雜費、報關費和稅都還沒算。運費常常在變，可以請 agent 收到新報價就重算，你看過再報給客戶。','Example numbers. Replace them with what your forwarder quotes. Port charges, customs fees and taxes are not included. Freight changes often: an agent can redo the sums when a new price comes in, and you check them before the client sees a quote.')}</p></section>
  <section class="part"><h2>${t('最後問一句：客戶有自己的貨代嗎？','Last, one question: does the client have a forwarder?')}</h2><div id="friend">${friendBox()}</div></section>
  <section class="part box"><h2>${t('用貨櫃出？再多看一眼','Shipping in a container? One more look')}</h2><p>${t('貨櫃通常在碼頭或貨櫃場就交出去，還沒上船。FOB 是從「裝上船」那一刻算的，中間那一段容易說不清楚。國際商會的文章認為，貨櫃運輸更適合用 <b>FCA</b>（貨交承運人：在約定地點把貨交給買方指定的承運人，就算交貨）。','A container is usually handed over at a terminal or depot, before it is on the ship. FOB counts from the moment the goods are on board, so the part in between is easily left unclear. An ICC article says <b>FCA</b> (Free Carrier: delivery is done once the goods are handed to the buyer’s carrier at the agreed place) suits container transport better.')} <small>${link(FOBSOURCE,t('來源','Source'))}</small></p><p>${t('很多人還是習慣寫 FOB。先問貨代一句就好：<b>「貨在哪裡、哪一天交給你？」</b>','Many people still write FOB. One question to the forwarder is enough: <b>“Where and on which day do we hand the goods to you?”</b>')}</p></section>
  <section class="part"><h2>${t('換成你的貨，問你的 AI','Now with your goods, and your AI')}</h2><div class="work"><form autocomplete="off">
      <label><b>1</b><span>${t('你賣什麼？','What do you sell?')}</span><input id="product" ${linked?'readonly':''} maxlength="60" value="${esc(form.product)}">${linked?`<a href="../deal/?lang=${zh?'zh':'en'}">${t('回小卡更換產品','Change product on card')}</a>`:''}</label>
      <div class="ports"><label><span>${t('從哪個港出？','From which port?')}</span><input id="from" maxlength="40" value="${esc(form.from)}"></label><label><span>${t('到哪個港？','To which port?')}</span><input id="to" maxlength="40" value="${esc(form.to)}"></label></div>
      <p class="tip">${t('上面算式裡你改過的數字，也會一起放進去。沒改過的範例數字不會。','Numbers you changed in the sums above go in too. The example numbers do not.')}</p>
      <div class="go"><b>2</b><button type="button" id="copy">${t('複製這段話','Copy this')}</button></div>
      <p class="paste"><b>3</b><span>${t('打開 ChatGPT、Gemini、DeepSeek、豆包，或你平常用的 AI，貼上，送出。','Open ChatGPT, Gemini, DeepSeek or the AI you use. Paste it and send.')}</span></p>
    </form><pre id="text" tabindex="0" aria-label="${t('要貼給 AI 的話','The text for your AI')}">${marked()}</pre></div></section>
  ${desk.own()}
  <section class="after"><h2>${t('拿到答案，還有問題？','Got the answer, and more questions?')}</h2><p>${t('在<b>同一個對話</b>裡接著問，你的 AI 記得剛才說過什麼。','Go on in the <b>same conversation</b>. Your AI remembers what was said.')}</p>${desk.follow()}
    <div class="carry"><p><b>${t('算好了？','Worked it out?')}</b> ${t('把你改過的產品、港口和數字，放回「這筆生意」小卡。範例數字不會放進去。','Put the product, ports and numbers you changed on your deal card. The example numbers stay here.')}</p><button type="button" id="carry">${t('放回小卡','Put it on the card')} →</button></div>
    <p><a href="../find/?lang=${l}">${t('還沒有客戶？先看「換一個詞，就能找你的客戶」','No client yet? Start with “Change one word, find your buyers”')} →</a></p></section>`
}
const fresh=()=>{$('#text').innerHTML=marked();$('#copy').textContent=t('複製這段話','Copy this')}
document.addEventListener('submit',e=>e.preventDefault())
document.addEventListener('input',e=>{
  if(desk.input(e)) return
  const k=e.target.id
  if(k in form){form[k]=e.target.value;own.add(k);return fresh()}
  if(k in nums){const v=Number(e.target.value);if(e.target.value.trim()===''||!good(k,v)) return;nums[k]=v;mine.add(k);if(k==='rise') $('#riseNow').textContent=v+'%';$('#sums').innerHTML=sums();fresh()}
})
document.addEventListener('change',e=>{const k=e.target.id;if(k in nums&&(e.target.value.trim()===''||!good(k,Number(e.target.value)))) e.target.value=nums[k]})
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||desk.click(b)) return
  const d=b.dataset,again=(box,html,sel)=>{$(box).innerHTML=html;$(sel).focus({preventScroll:true})}
  if(d.term){term=d.term
    // Move the lanes in place, so the eye sees which line grows and which one stays.
    const x=TERMS[term];for(const k of ['pay','risk']) $('.lane.'+k).className=`lane ${k} to${x[k]}`
    for(const y of document.querySelectorAll('[data-term]')) y.setAttribute('aria-pressed',String(y.dataset.term===term))
    const s=document.createElement('div');s.innerHTML=route();$('.says').innerHTML=s.querySelector('.says').innerHTML;$('.spot').innerHTML=spotText();return}
  if(d.spot){spot=Number(d.spot);for(const y of document.querySelectorAll('[data-spot]')) y.setAttribute('aria-pressed',String(y.dataset.spot===d.spot));$('.spot').innerHTML=spotText();return}
  if(d.guess){guess=d.guess;return again('#quiz',quiz(),`[data-guess=${guess}]`)}
  if(d.friend){friend=d.friend;return again('#friend',friendBox(),`[data-friend=${friend}]`)}
  if(b.id==='carry'){if(!save({...Object.fromEntries([...own].map(k=>[k,form[k]])),known:state().known,friend},deal)) return alert(t('小卡已更換或無法儲存，請重開小卡。','Card changed or unavailable. Reopen the card.'));location.href=`../deal/?lang=${zh?'zh':'en'}`;return}
  if(b.id==='copy') return desk.copy(b,instruction(state(),zh),'#text')
  if(b.id==='copySay') return navigator.clipboard.writeText(two(FRIEND[friend].say)).then(()=>{b.textContent=t('✓ 已複製','✓ Copied')},()=>getSelection().selectAllChildren($('.line')))
  if(b.id==='lang') desk.switching(()=>{const P={product:['遮光窗簾','blackout curtains'],from:['基隆','Keelung'],to:['漢堡','Hamburg']};for(const k in P) if(!own.has(k)&&P[k].includes(form[k])) form[k]=P[k][zh?1:0];zh=!zh;const u=new URL(location);u.searchParams.set('lang',zh?'zh':'en');history.replaceState(null,'',u);draw()})
})
draw()
