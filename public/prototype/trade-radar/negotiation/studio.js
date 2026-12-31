import {showLessons} from '../find/counter-notes.js?v=auto'
import { compare, cuts, rehearsal, usd } from './model.js?v=auto'
import { readBook, writeBook, markdown, limit } from './book.js?v=auto'
import { relayUrl } from '../relay.js?v=auto'
import {brief} from './briefs.js?v=auto'
import {products,ranges} from './terms.js?v=auto'
import {sceneHtml,showFigures,match,respond,promptFor,describe} from './scene.js?v=auto'
import {presentMia} from './mia-desk.js?v=auto'

import {caption} from './deal-ticket.js?v=auto'
const $=id=>document.getElementById(id)
const query=new URLSearchParams(location.search)
let zh=query.get('lang')!=='en'
const t=(cn,en)=>zh?cn:en
const language=()=>zh?'zh':'en'
const auTemplates=[
  [
    ['買方用年度預估量要求首批折扣','A buyer asks for a first-order discount against a forecast'],
    ['核對首批訂單、餘貨承購數量與付款責任。','Check the first order, the committed balance and who pays for it.'],
    ['餘量沒有書面保障，先不承諾折扣，交主管複核。','Hold the discount until the balance is covered in writing and a manager has reviewed it.']
  ],[
    ['客戶願意代存訂製零件','A customer offers to store custom parts'],
    ['分開確認貨主、倉租與取消專案時的報廢成本。','Confirm ownership, storage fees and liability for disposal on cancellation.'],
    ['付款方與結清日不明，暫緩超量備貨。','Do not build excess stock until the payer and settlement date are clear.']
  ],[
    ['指定色配件起訂量高於整機','A custom component has a higher minimum than the finished product'],
    ['向工廠分別取得零件、成品起訂量和跨批相容性資料。','Get component and assembly minimums separately and verify fit across batches.'],
    ['尚未核准分批組裝或替代色，暫不排產。','Hold production until split assembly or an alternate colour is approved.']
  ]
]
const fields=['when','check','hold']
const fieldNames=()=>[t('遇到什麼情況','When this happens'),t('請 AI 先查什麼','Ask AI to check'),t('什麼情況要停下來，由人決定','When to stop for a human decision')]
const titles=()=>c?[...c.lines.map(line=>line[0]),t('自己寫','My own')]:[t('折扣交換','Discounts'),t('代存責任','Custody'),t('零件底量','Minimums'),t('自己寫','My own')]
const auQuestions=[
  'If the programme ends, who pays for the 700 unused lids, and when?',
  'Can you store the remaining 700 lids until our next delivery?',
  'Would you cover US$0.80 per unused lid if the brand colour changes?'
]
const book=readBook()
let sample, cut=cuts.includes(query.get('offer'))?query.get('offer'):'5', share=100
let draft={preset:0,edited:false}, question='', reply='', editing=null, deleting=null
let market=Object.hasOwn(ranges,query.get('case'))?query.get('case'):'au'
let c,questions,mode=0,value=ranges[market]?.start
const sessions=new Map()
function switchCase(id){
  if(id===market||!Object.hasOwn(products,id))return
  sessions.set(market,{draft,question,reply,mode,value})
  market=id
  const next=sessions.get(id)
  draft=next?.draft??{preset:0,edited:false}
  question=next?.question??''
  reply=next?.reply??''
  mode=next?.mode??0
  value=next?.value??ranges[id]?.start
  const url=new URL(location.href)
  url.search='?lang='+language()+(id==='au'?'':'&case='+id)
  url.hash=''
  history.replaceState(null,'',url)
  draw()
}
$('casePick').onchange=e=>{
  switchCase(e.target.value)
  window.scrollTo(0,0)
}
const calc=()=>compare(sample,cut,share)
const message=(key)=>({
  blocked:t('瀏覽器無法儲存，請複製或下載備份。','Browser storage unavailable. Copy or download a backup.'),
  broken:t('原存檔格式異常，已保留原檔並停用寫入。','Saved data could not be read. Writes disabled to protect it.'),
  conflict:t('另一分頁已修改手冊。請先複製草稿，再重新整理頁面。','The book changed in another tab. Copy your draft before reloading.'),
  limit:t('手冊已滿，請先匯出再整理。','Book full. Export before removing any entries.'),
  invalid:t('請完成三欄，每欄最多 360 字。','Fill all three fields, up to 360 characters each.')
})[key]||''
function blankFields(){
  if(c)return Object.fromEntries(fields.map((key,i)=>[key,c.lines[draft.preset]?.[5+i]||'']))
  const preset=auTemplates[draft.preset]
  return Object.fromEntries(fields.map((key,i)=>[key,preset?t(...preset[i]):'']))
}
function capture(){
  if(c)return {
    id:crypto.randomUUID(),lang:language(),...readFields($('ruleForm')),question:question.trim(),
    caseId:market,mode,value
  }
  const r=calc()
  return {
    id:crypto.randomUUID(),lang:language(),...readFields($('ruleForm')),question:question.trim(),
    cut,share,holdCents:r.hold,netCents:r.net,exposureCents:r.exposure
  }
}
const readFields=form=>Object.fromEntries(fields.map(k=>[k,form.elements[k].value.trim()]))
const inputs=()=>fields.map((k,i)=>`<label>${fieldNames()[i]}<textarea name="${k}" required maxlength="360" rows="2"></textarea></label>`).join('')
const fill=(form,r)=>fields.forEach(k=>{form.elements[k].value=r[k]})

function draw(){
  const l=language()
  document.documentElement.lang=zh?'zh-Hant':'en'
  document.title=t('談判的第二步','The Counteroffer')+' · TradeRadar'
  c=brief(market,t)
  questions=c?c.lines.map(line=>line[2]):auQuestions
  $('casePick').innerHTML=Object.entries(products).map(([id,label])=>`<option value="${id}">${t(...label)}</option>`).join('')
  $('casePick').value=market
  $('casePick').setAttribute('aria-label',t('切換談判情境','Switch negotiation'))
  $('back').href='../?product='+market+'&lang='+l
  $('lang').textContent=t('EN','中文')
  $('count').textContent=book.rows.length
  $('studio').innerHTML=`${c?sceneHtml(market,c,t):`
  <section class="hero">
    <img src="desk-800.webp" srcset="desk-800.webp 800w, desk-1600.webp 1600w" sizes="(max-width: 1280px) 100vw,1240px" width="1600" height="533" alt="">
    <div class="hero-text">
      <small>SYDNEY　 /　 ${t('白馬保溫瓶','WHITE HORSE DRINKWARE')}</small>
      <h1>${t('談判的第二步','The Counteroffer')}</h1>
      <p>${t('買方要你讓 5%，你想換回什麼？','They want 5% off. What do you ask for in return?')}</p>
    </div>
  </section>
  <div class="facts">
    <span>${t('首批','First lot')} <b>300 ${t('支','bottles')}</b></span>
    <span>${t('備蓋','Spare lids')} <b>700 ${t('個','units')}</b></span>
    <span>${t('每個蓋','Per lid')} <b>US$0.80</b></span>
    <small>${t('合成示範 · 成效未驗證','Simulation · Outcomes unverified')}</small>
  </div>
  <div class="spread">
    <section class="inbox">
      <small>01　/　${t('買方來信','BUYER MESSAGE')}</small>
      <div class="buyer"><img id="face" width="68" height="68" src="../lawson-review-480.webp" alt=""><div><h2>Mia Lawson</h2><p>Wattle Dispatch　·　${t('模擬採購主管','Simulated buyer')}</p></div></div>
      <blockquote lang="en">“We can <mark>store</mark> the remaining 700 lids in our Sydney warehouse. Can you confirm the <mark>5% discount</mark> today?”</blockquote>
      ${zh?'<p class="translation">雪梨倉庫能代存剩下的 700 個蓋子。今天能確認 5% 折扣嗎？</p>':''}
      <div class="analysis">
        <h3>${t('AI 讀信筆記','AI reading notes')} <span>${t('預寫示範','Scripted example')}</span></h3>
        <dl>
          <div><dt>${t('信中提出','Offered')}</dt><dd>${t('代存 700 個瓶蓋。','Storage for 700 lids.')}</dd></div>
          <div><dt>${t('尚未承諾','Not agreed')}</dt><dd>${t('誰承購、按什麼單價、何時付款。','Who buys them, at what price and when.')}</dd></div>
          <div><dt>${t('要防的風險','Exposure')}</dt><dd>${t('若明年換色，倉庫裡的蓋子可能全數報廢。','A colour change could leave every spare lid worthless.')}</dd></div>
        </dl>
      </div>
      <div class="row letter-links"><button type="button" id="asWritten">${t('按來信試算','Use Mia’s offer')}</button>
      <a href="#practice" class="text-link">${t('練習一句追問','Practise a follow-up')} ↓</a></div>
    </section>
    <section class="ledger">
      <small>02　/　${t('談判試算','DEAL ECONOMICS')}</small>
      <h2>${t('如果 700 個蓋子全報廢？','What if all 700 lids are scrapped?')}</h2>
      <p class="sub">${t('年預估 1,200 支，首批只訂 300 支。指定色蓋要做 1,000 個，Mia 只提議代存多出的 700 個。','The forecast is 1,200 bottles. Only 300 are on order. The lid minimum is 1,000. Mia offers storage for the extra 700.')}</p>
      <div class="switch"><b>${t('讓價幅度','Discount')}</b><div role="group" aria-label="${t('讓價幅度','Discount')}">${cuts.map(c=>`<button data-offer="${c}">${c==='0'?t('原價','List price'):c+'%'}</button>`).join('')}</div></div>
      <div class="slide"><label for="recovery">${t('買方補償比例（假設已收回）','Cost recovered from buyer · assumed')}</label>
        <output id="percentage" for="recovery"></output>
        <input type="range" id="recovery" min="0" max="100" step="1" value="${share}">
        <div><button data-pct="0">${t('只代存 · 0%','Storage only · 0%')}</button><button data-pct="50">${t('分攤 · 50%','Split · 50%')}</button><button data-pct="100">${t('全額補償 · 100%','Full cover · 100%')}</button></div>
      </div>
      <div class="outcome" id="outcome" role="status"></div>
      <div id="comparison"></div>
      <p id="lesson"></p>
      <details class="basis"><summary>${t('看計算依據','Inspect the calculation')}</summary><div id="math"></div>
        <a id="station" target="_blank" rel="noopener noreferrer">${t('核對雷達站的首批基準（不含補償）','Check the Station baseline without reimbursement')} ↗</a>
      </details>
      <div class="row"><a class="primary" href="#playbook">${t('寫進我的談判手冊','Write my rule')} ↓</a>
        <button id="reset">${t('重設試算','Reset figures')}</button></div>
    </section>
  </div>`}
  <section class="practice" id="practice">
    <div><small>03　/　${t('換你談','YOUR TURN')}</small>
    <h2>${c?t('你會怎麼追問'+c.buyer+'？','What would you ask '+c.buyer+'?'):t('你會怎麼追問 Mia？','What would you ask Mia?')}</h2>
    <p>${t('先寫一句，或參考下方問法。只做本機關鍵詞比對，回應為預寫示範，不會寄出訊息。','Write one question or borrow a line below. Local keyword matching and scripted replies only. Nothing is sent.')}</p>
    <details><summary>${t('參考三種英文問法','Three ways to ask')}</summary>
      ${questions.map((q,i)=>`<button class="example" data-example="${i}" lang="en">${q}</button>`).join('')}
    </details></div>
    <div><label for="question">${t('我的追問 · 中英文皆可','My question · English or Chinese')}</label>
    <textarea id="question" maxlength="360" rows="3" placeholder="${c?t('寫一句你會問買方的話…','Ask the buyer a question…'):t('如果專案取消，誰會……','If the programme is cancelled, who will…')}"></textarea>
    <div class="row"><button id="rehearse" class="primary">${t('預演買方回應','Rehearse reply')}</button><button id="copyQuestion">${t('複製追問','Copy question')}</button></div>
    <div id="response" role="status"></div>
    <button type="button" id="takeQuestion" hidden>${t('帶著這句追問寫準則','Turn this question into a rule')} ↓</button>
    <p class="fine" id="qNotice" role="status"></p>
    <button type="button" id="miaDraft" aria-haspopup="dialog">${t('用目前草稿與'+(c?c.buyer:' Mia')+'談判','Practise with '+(c?c.buyer:'Mia')+' using this draft')} <span>Well Said ↗</span></button>
    <details id="partner"><summary>${t('帶給自己的 AI，換一位對手練習','Practise with your own AI')}</summary>
      <p>${t('指令只含示範資料。複製到常用的 AI 聊天室，再自行貼上想練習的問句。','The prompt contains sample data only. Copy it into your AI chat, then add the question you want to practise.')}</p>
      <textarea id="prompt" readonly rows="6" aria-label="${t('角色練習指令','Role-play prompt')}"></textarea>
      <button id="copyPrompt">${t('複製練習指令','Copy practice prompt')}</button>
      <p id="promptStatus" role="status"></p>
    </details>
    </div>
  </section>
  <section class="notebook" id="playbook">
    <div class="jacket">
      <small>TRADE RADAR　 /　 ${t('個人談判手冊','FIELD NOTES')}</small>
      <h2>My Trade<br><i>Playbook</i></h2>
      <p>${c?t('下次遇到類似來信，你會請 AI 先查什麼？','What should your AI check next time this comes up?'):t('下次客戶再拿年量談折扣，你要讓 AI 先查什麼？','Next time someone trades a forecast for a discount, what should your AI check first?')}</p>
      <button id="shelfOpen" aria-haspopup="dialog"></button>
    </div>
    <form id="ruleForm">
      <small>04　/　${t('留給下次的準則','A RULE FOR NEXT TIME')}</small>
      <div class="row topics">${titles().map((title,i)=>`<button type="button" data-topic="${i}">${title}</button>`).join('')}</div>
      ${inputs()}
    <p class="fine" id="bind"></p>
      <p class="fine">${t('只在此瀏覽器儲存。請勿填寫機密或個資。','Saved in this browser only. Omit personal or confidential details.')}</p>
      <div class="row"><button type="submit" class="primary" id="saveRule">${t('收藏這條準則','Save rule')}</button><button type="button" id="copyDraft">${t('複製草稿','Copy draft')}</button></div>
      <p id="saveStatus" role="status"></p>
    </form>
  </section>
  <footer><a href="/ai-lab/?lang=${l}#company-context-kit">${t('AI Lab · 把準則寫進公司上下文','AI Lab · Add rules to your company context')} ↗</a>
    <span>${t('示範不構成報價、訂單或核准。','No quote, order or approval is issued.')}</span></footer>`
  fill($('ruleForm'),draft.edited?draft.values:blankFields())
  $('question').value=question
  $('prompt').value=c?promptFor(c,t):t(
    '進行英文談判模擬。你是雪梨禮贈品採購主管 Mia。保溫瓶年預估 1,200 支，首批訂 300 支，另有 700 個備蓋，每個 US$0.80。你只提出代存，要求首批降價 5%，沒有承諾補償或承購。等我提出追問後，用一句自然的商務英文回應。再以教練身分指出我有沒有釐清付款人、換色或取消的責任、金額和期限。指出一處可能過度承諾的用字，給我一個更準確的英文問法。沒有依據的條件留待主管核准。不要發信。',
    'Run a negotiation rehearsal in English. You are Mia, a Sydney merchandise buyer. Forecast 1,200 bottles, first order 300, 700 spare lids at US$0.80 each. You offered storage only and want 5% off the first lot. You have not agreed to reimburse or take the surplus. Wait for my question, then respond in one natural business sentence. As a coach, check whether I established the payer, liability on cancellation or a colour change, amount and due date. Flag any unsupported commitment and suggest one clearer question. Leave unapproved terms open. Do not send anything.')
  $('ruleForm').oninput=()=>{
    draft.edited=true
    draft.values=Object.fromEntries(fields.map(k=>[k,$('ruleForm').elements[k].value]))
    $('saveStatus').textContent=''
    $('draftBackup')?.remove()
  }
  $('ruleForm').onsubmit=e=>{e.preventDefault();saveNew()}
  $('question').oninput=()=>{
    question=$('question').value
    reply=''
    showReply()
    $('qNotice').textContent=''
    bindNote()
  }
  $('recovery').oninput=e=>{
    if(c)value=Number(e.target.value)
    else share=Number(e.target.value)
    update()
  }
  $('saveStatus').textContent=message(book.error)
  showReply()
  update()
  updateCount()
}

function updateCount(){
  $('count').textContent=book.rows.length
  $('shelfOpen').textContent=t('打開手冊','Open playbook')+'　'+book.rows.length+' →'
}
function bindNote(){
  $('draftBackup')?.remove()
  $('bind').textContent=t('同時保存試算快照','Include scenario')+' · '+(c?describe({caseId:market,mode,value},t):
    cut+'% '+t('讓價','discount')+' / '+share+'% '+t('補償','recovered'))+
    (question.trim()?t('，含上方追問草稿。',' and the question above.'):'')
  $('saveStatus').textContent=message(book.error)
}
function update(){
  for(const b of document.querySelectorAll('[data-topic]'))b.setAttribute('aria-pressed',String(+b.dataset.topic===draft.preset))
  if(c){showFigures(market,c,mode,value,t);bindNote();return}
  const r=calc()
  for(const b of document.querySelectorAll('[data-offer]'))b.setAttribute('aria-pressed',String(b.dataset.offer===cut))
  for(const b of document.querySelectorAll('[data-pct]'))b.setAttribute('aria-pressed',String(+b.dataset.pct===share))
  $('recovery').value=share
  $('percentage').textContent=share+'%'
  $('recovery').setAttribute('aria-valuetext',share+'% · '+usd(r.recovered))
  const change=r.delta===0?t('與原價自付相同','Level with list price, no cover'):
    t('比原價自付'+(r.delta>0?'多留 ':'少留 '),r.delta>0?'Ahead by ':'Behind by ')+usd(Math.abs(r.delta))+t('',' vs. list, no cover')
  $('outcome').innerHTML=`<div><span>${t('報廢後剩餘','After write-off')}</span><strong>${usd(r.net)}</strong></div><div><b>${change}</b>
    <p>${t('收回','Recovered')} ${usd(r.recovered)} − ${t('讓價','discount')} ${usd(r.concession)}</p></div>`
  const row=(label,value)=>`<div><span>${label}</span><strong>${usd(value)}</strong></div>`
  $('comparison').innerHTML=row(t('守原價，自己承擔','List price · no recovery'),r.hold)+
    row(t('讓價 '+cut+'%，自己承擔',cut+'% discount · no recovery'),r.alone)+
    row(t('讓價 '+cut+'%，收回 '+share+'%',cut+'% discount · '+share+'% recovered'),r.net)
  $('lesson').textContent=r.concession?t(
    `這次讓價值 ${usd(r.concession)}。實收補償超過這個金額，才比守原價、自己承擔划算。`,
    `This discount costs ${usd(r.concession)}. Recover more than that to beat the list-price offer with no reimbursement.`):
    t('即使守住原價，仍要確認誰付餘蓋的錢。','Even at list price, establish who pays for the spare lids.')
  $('math').innerHTML=`<p>${t('同一張示範單，按現貨黑蓋的已列成本比較，假設改為指定色時首批成本不變。','Same sample order, using the stock-lid cost baseline and assuming no change to the first lot for matched lids.')}</p>
    ${row(t('原價首批剩餘','First lot before discount'),r.gross)}
    <p>${r.qty} × US$${r.price.toFixed(2)} − ${usd(r.cost*100)} = ${usd(r.gross)}</p>
    <p>${t('試談單價','Offer per bottle')} US$${r.unit.toFixed(2)} · ${t('讓價成本','Concession')} ${usd(r.concession)}</p>
    <p>${t('假設備蓋全報廢','Spare lids written off')}　${r.parts} × US$0.80 = ${usd(r.exposure)}</p>
    <p>${usd(r.gross)} − ${usd(r.concession)} − ${usd(r.exposure)} + ${usd(r.recovered)} = ${usd(r.net)}</p>
    <p>${t('只計多做的蓋子。買方僅代存時，補償應設為零。未計倉租、融資或稅費。','Only the spare lids are counted. For storage alone set recovery to zero. Storage, financing and tax are excluded.')}</p>`
  $('station').href='../'+relayUrl('au',zh,cut,'lids-first')
  bindNote()
}
function showReply(){
  const box=$('response')
  box.replaceChildren()
  $('takeQuestion').hidden=!question.trim()||!reply
  if(c)return respond(c,reply,box,t)
  $('face').src='../lawson-review-480.webp'
  if(!reply)return
  const phrasing={
    liability:['You’re asking the right person to check, but I can only offer storage. Procurement would have to sign for the cost.','我可以幫忙查，但目前只能提供代存。要承擔成本，得由採購簽字。'],
    store:['Yes, we have room. Whose stock should we put it under?','可以，倉庫有空間。那要登記在誰的庫存名下？'],
    cost:['Which cost do you mean? Freight, storage or the lids themselves?','你說的是哪筆錢？運費、倉租，還是蓋子本身？'],
    promise:['Before I pass that on, has your manager approved those terms?','我轉給團隊之前，這些條件有主管核准嗎？']
  }[reply]
  const advice={
    liability:t('你提到了餘貨和成本。下一步把付款方、每蓋金額、觸發條件和期限寫清楚，再送主管。','You mentioned stock and cost. Specify the payer, amount per lid, trigger and deadline for review.'),
    store:t('只問了代存。試著加上專案取消後由誰付款。','Storage came up. Ask who pays if the programme ends.'),
    cost:t('把「費用」換成具體的 700 個備蓋。','Name the 700 spare lids in the question.'),
    promise:t('這句可能被讀成承諾。先確認授權，再問對方願意承擔什麼。','This may read like a commitment. Check authority and ask what the buyer will cover first.'),
    empty:t('請先輸入一句追問。','Write a question first.'),
    unsure:t('這句超出本機預演範圍。請人工檢查是否問到餘蓋、付款人及截止日。','Outside this rehearsal. Check manually for spare lids, payer and deadline.')
  }[reply]
  if(phrasing){
    const face=reply==='liability'?'open':reply==='store'?'neutral':'skeptical'
    $('face').src='../lawson-'+face+'-480.webp'
    box.innerHTML=`<div class="reply"><img src="../lawson-${face}-480.webp" width="54" height="54" alt=""><div><b>Mia · ${t('模擬回應','Simulation')}</b><p lang="en">${phrasing[0]}</p>${zh?'<p>'+phrasing[1]+'</p>':''}</div></div>`
  }
  const line=document.createElement('p')
  line.textContent=advice
  box.append(line)
}
async function copy(text,status,source){
  if(!text.trim()){status.textContent=t('請先輸入內容。','Enter text first.');source.focus();return}
  try{
    await navigator.clipboard.writeText(text)
    status.textContent=t('已複製。','Copied.')
  }catch{
    source.focus()
    source.select()
    status.textContent=t('無法自動複製，已選取文字，請手動複製。','Clipboard unavailable. Copy the selected text manually.')
  }
}
function previewDraft(){
  let area=$('draftBackup')
  if(!area){
    area=document.createElement('textarea')
    area.id='draftBackup'
    area.readOnly=true
    area.rows=6
    area.setAttribute('aria-label',t('草稿備份','Draft backup'))
    $('saveStatus').after(area)
  }
  area.value=markdown([capture()],zh)
  return area
}
function appendRule(r){
  if(book.rows.some(x=>fields.every(k=>x[k]===r[k])&&x.question===r.question&&x.caseId===r.caseId&&JSON.stringify(x.room)===JSON.stringify(r.room)&&
    (r.caseId?x.mode===r.mode&&x.value===r.value:x.share===r.share&&x.cut===r.cut))){
    return 'duplicate'
  }
  return writeBook(book,[r,...book.rows])
}
function openMia(row){
  presentMia({row,sample,t,language:language(),save:r=>{
    const result=appendRule(r)
    if(result==='duplicate')return t('這條準則已收藏。請先調整追問或暫緩條件。','Already saved. Revise the question or hold condition first.')
    return result==='ok'?'':message(result)
  },afterSave:()=>{
    updateCount()
    if($('shelf').open)renderShelf()
    else openShelf()
    $('bookStatus').textContent=t('已另存復盤準則，原筆記與草稿保留。','Review saved separately. Original notes and drafts kept.')
    $('shelf').scrollTop=0
    $('closeBook').focus()
  }})
}
function saveNew(){
  const status=$('saveStatus')
  const result=appendRule(capture())
  if(result==='duplicate'){
    status.textContent=t('手冊已收藏這條準則及試算。','This rule and scenario are already saved.')
    return
  }
  if(result!=='ok'){
    status.textContent=message(result)
    if(result!=='invalid')previewDraft()
    return
  }
  updateCount()
  $('draftBackup')?.remove()
  status.textContent=t('已收藏。打開手冊即可修改或匯出。','Saved. Open the playbook to edit or export.')
  openShelf()
}
function openShelf(){
  const dialog=$('shelf')
  if(!dialog.open){
    Object.assign(book,{error:null},readBook())
    editing=deleting=null
    updateCount()
    renderShelf()
    dialog.showModal()
    dialog.scrollTop=0
  }
}
let format='notes'
function renderShelf(){
  const rows=book.rows
  $('shelf').innerHTML=`<div class="shelf-top"><small>TRADE RADAR　/　${rows.length} · ${limit}</small><button id="closeBook" autofocus>${t('關閉','Close')} ×</button></div>
    <h2 id="shelf-title">My Trade Playbook</h2><div id="counter-lessons"></div>
    <p class="fine">${t('私人筆記，只存於目前瀏覽器。修改文字會保留原試算快照。','Private notes in this browser. Editing a rule preserves its original figures.')}</p>
    <p role="status" id="bookStatus"></p>
    <div id="entries"></div>
    <div id="export" ${!rows.length||editing?'hidden':''}>
      <div class="row" role="group" aria-label="${t('匯出格式','Export format')}">
        <button data-format="notes" aria-pressed="${format==='notes'}">${t('手冊全文','Full notes')}</button>
        <button data-format="agent" aria-pressed="${format==='agent'}">${t('AI 工作準則','AI instructions')}</button>
      </div>
      <p class="fine">${t('AI 工作準則僅含三欄文字。檢查後再手動加入 AGENTS.md，避免帶入機密。','AI instructions include only the three rule fields. Review for sensitive details before adding to AGENTS.md.')}</p>
      <textarea id="exportText" readonly aria-label="${t('匯出預覽','Export preview')}" rows="5"></textarea>
      <div class="row"><button class="primary" id="download">${t('下載 Markdown','Download Markdown')}</button><button id="copyBook">${t('複製','Copy')}</button><a href="/ai-lab/?lang=${language()}#company-context-kit" target="_blank" rel="noopener noreferrer">AI Lab ↗</a></div>
      <p id="exportStatus" role="status"></p>
    </div>
    <button id="newRule">${t('回到準則編輯區','Back to the rule editor')} →</button>`
  showLessons($('counter-lessons'),t)
  $('bookStatus').textContent=message(book.error)
  if(!rows.length)$('entries').textContent=t('還沒有收藏。從下方挑一條準則開始。','No saved rules yet. Start with a rule below.')
  rows.forEach((r,i)=>{
    const entry=document.createElement('article')
    entry.dataset.id=r.id
    const summary=document.createElement('small')
    summary.textContent=String(i+1).padStart(2,'0')+'　/　'+(r.room?caption(r.room,t):r.caseId?describe(r,t):
      t(...products.au)+' · '+r.cut+'% '+t('讓價','discount')+' · '+r.share+'% '+t('補償','recovery')+' · '+t('剩餘','left')+' '+usd(r.netCents))
    entry.append(summary)
    if(editing===r.id){
      const form=document.createElement('form')
      form.innerHTML=inputs()+`<label>${t('追問草稿','Question draft')}<textarea name="question" rows="3" maxlength="360"></textarea></label>
        <div class="row"><button type="submit" class="primary">${t('更新準則','Update rule')}</button><button type="button" data-cancel>${t('取消','Cancel')}</button></div><p role="status"></p>`
      fill(form,r)
      form.elements.question.value=r.question
      form.onsubmit=e=>{
        e.preventDefault()
        const patch={...r,...readFields(form),question:form.elements.question.value.trim()}
        const result=writeBook(book,rows.map(x=>x.id===editing?patch:x))
        if(result!=='ok'){form.querySelector('[role=status]').textContent=message(result);return}
        editing=null
        renderShelf()
        $('entries').children[i].querySelector('[data-edit]').focus()
      }
      entry.append(form)
    }else{
      fields.forEach((k,j)=>{
        const line=document.createElement(j?'p':'h3')
        line.textContent=(j?fieldNames()[j]+' · ':'')+r[k]
        entry.append(line)
      })
      if(r.question){
        const quote=document.createElement('q')
        quote.textContent=r.question
        entry.append(quote)
      }
      if(!editing)entry.insertAdjacentHTML('beforeend',deleting===r.id?
        `<div class="row"><b>${t('刪除此條？','Remove this rule?')}</b><button data-remove>${t('確認刪除','Confirm removal')}</button><button data-cancel>${t('取消','Cancel')}</button></div>`:
        `<div class="row"><button class="primary" data-mia aria-haspopup="dialog">${t('帶這條上談判桌','Practise this rule')} ↗</button><button data-replay>${t('重看這次試算','Replay figures')}</button><button data-edit>${t('修改','Edit')}</button><button data-delete>${t('刪除','Delete')}</button></div>`)
    }
    $('entries').append(entry)
  })
  $('exportText').value=markdown(rows,zh,format==='agent')
}

$('library').onclick=openShelf
$('lang').onclick=()=>{
  zh=!zh
  const url=new URL(location.href)
  url.searchParams.set('lang',language())
  history.replaceState(null,'',url)
  draw()
}
$('shelf').addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='closeBook'||b.id==='newRule'){
    $('shelf').close()
    if(b.id==='newRule')$('ruleForm').elements.when.focus()
    return
  }
  const item=b.closest('article')
  const id=item?.dataset.id
  if(b.hasAttribute('data-mia')){
    openMia(book.rows.find(x=>x.id===id))
    return
  }
  if(b.hasAttribute('data-replay')){
    const ticket=book.rows.find(x=>x.id===id)
    if(ticket?.room){openMia(ticket);return}
    const saved=book.rows.find(x=>x.id===id)
    switchCase(saved.caseId||'au')
    if(saved.caseId){mode=saved.mode;value=saved.value}
    else {cut=saved.cut;share=saved.share}
    update()
    $('shelf').close()
    $('recovery').focus({preventScroll:true})
    $('outcome').scrollIntoView({block:'center'})
    return
  }
  if(b.hasAttribute('data-edit')||b.hasAttribute('data-delete')||b.hasAttribute('data-cancel')){
    const i=Array.from($('entries').children).indexOf(item)
    editing=b.hasAttribute('data-edit')?id:null
    deleting=b.hasAttribute('data-delete')?id:null
    renderShelf()
    $('entries').children[i].querySelector('textarea,button').focus()
  }
  if(b.hasAttribute('data-remove')&&deleting===id){
    const result=writeBook(book,book.rows.filter(x=>x.id!==id))
    if(result!=='ok'){$('bookStatus').textContent=message(result);return}
    deleting=null
    updateCount()
    renderShelf()
    $('newRule').focus()
  }
  if(b.dataset.format){
    format=b.dataset.format
    $('exportText').value=markdown(book.rows,zh,format==='agent')
    for(const el of $('export').querySelectorAll('[data-format]'))el.setAttribute('aria-pressed',String(el===b))
    $('exportStatus').textContent=''
  }
  if(b.id==='copyBook')copy($('exportText').value,$('exportStatus'),$('exportText'))
  if(b.id==='download'){
    const link=document.createElement('a')
    const url=URL.createObjectURL(new Blob([$('exportText').value],{type:'text/markdown;charset=utf-8'}))
    link.href=url
    link.download=format==='agent'?'Trade-Playbook-AGENTS-draft.md':'My-Trade-Playbook.md'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),3000)
  }
})
$('studio').addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  const {offer,pct,topic,example}=button.dataset
  if(button.id==='miaDraft'){openMia(capture());return}
  if(c&&(button.dataset.mode!==undefined||button.dataset.val!==undefined||['reset','asWritten'].includes(button.id))){
    if(button.dataset.mode!==undefined)mode=Number(button.dataset.mode)
    else if(button.dataset.val!==undefined)value=Number(button.dataset.val)
    else {mode=0;value=ranges[market].start}
    update()
    if(button.id==='asWritten'){
      $('recovery').focus({preventScroll:true})
      $('outcome').scrollIntoView({block:'center'})
    }
    return
  }
  if(button.id==='asWritten'){
    cut='5'
    share=0
    update()
    $('recovery').focus({preventScroll:true})
    $('outcome').scrollIntoView({block:'center'})
  }
  if(offer!==undefined||pct!==undefined||button.id==='reset'){
    if(button.id==='reset'){cut='5';share=100}
    else if(offer!==undefined)cut=offer
    else share=Number(pct)
    update()
  }
  if(topic!==undefined){
    if(draft.edited&&!confirm(t('換範例會取代未收藏的準則文字。繼續嗎？','Replace the unsaved rule with this example?')))return
    draft={preset:Number(topic),edited:false}
    fill($('ruleForm'),blankFields())
    update()
  }
  if(example!==undefined){
    if(question.trim()&&!questions.includes(question)&&!confirm(t('用範例取代目前追問？','Replace your question with this example?')))return
    $('question').value=questions[example]
    $('question').oninput()
    $('question').focus()
  }
  if(button.id==='rehearse'){
    reply=c?match(c,question):rehearsal(question)
    showReply()
    $('response').scrollIntoView({block:'nearest'})
  }
  if(button.id==='takeQuestion'){
    if(!draft.edited){
      draft.preset=c?(/^[012]$/.test(reply)?Number(reply):3):(['store','liability','cost'].includes(reply)?1:0)
      fill($('ruleForm'),blankFields())
      update()
    }
    $('ruleForm').elements.when.focus({preventScroll:true})
    $('ruleForm').scrollIntoView({block:'center'})
  }
  if(button.id==='copyQuestion')copy(question,$('qNotice'),$('question'))
  if(button.id==='copyPrompt')copy($('prompt').value,$('promptStatus'),$('prompt'))
  if(button.id==='shelfOpen')openShelf()
  if(button.id==='copyDraft'){
    const area=previewDraft()
    copy(area.value,$('saveStatus'),area)
  }
})
async function init(){
  try{
    const res=await fetch('../../trade-station/cases/au-flask.json?v=1')
    if(!res.ok)throw Error()
    sample=await res.json()
    calc()
  }catch{
    $('loading').textContent=t('示範訂單讀取失敗，請重新整理。','Sample unavailable. Reload to try again.')
    $('lang').disabled=true
    return
  }
  draw()
  if(location.hash==='#playbook')$('playbook').scrollIntoView()
  if(location.hash==='#library')openShelf()
}
await init()
