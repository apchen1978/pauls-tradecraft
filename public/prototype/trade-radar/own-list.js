// "My list": the visitor's own companies, sorted by the same rules every time. Answer first, then the one
// question that would change it. The list lives in this tab only and is gone after a reload.
import { MARKETS, marketFor } from './own-markets.js?v=1'
import { OPTIONS, DECIDING, ANGLE, UNKNOWN, MAX, company, judge, rank, addNames, samples } from './own-rules.js?v=1'

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const PRODUCTS=[['wallcoverings','壁紙、壁材','Wallpaper'],['windowTreatments','窗簾、布料','Curtains, fabric'],['flooring','地板','Flooring'],['other','其他產品','Something else']]
const START={au:['other','AU'],ae:['wallcoverings','AE'],de:['windowTreatments','DE'],us:['other','US'],jp:['other','JP'],uk:['other','GB'],sg:['other','']}
const TIER={ENGAGE:['先聯絡','Contact first'],VERIFY:['先查證','Check first'],HOLD:['先放著','Set aside'],EXCLUDE:['不用找','Skip']}
const ASK={
  buyer:['它自己會下單買成品嗎？','Does it place orders for finished goods itself?'],
  category:['它賣的東西，和你的產品合嗎？','Does what it sells fit your product?'],
  imports:['它會從國外進貨嗎？','Does it import?'],
  asia:['它買亞洲做的貨嗎？','Does it buy goods made in Asia?'],
  source:['以上答案，有它自己的公開資料可以對嗎？','Is there public material from the company itself to back this up?'],
  barrier:['找到對的人，有多難？','How hard is it to reach the right person?'],
  supplierChange:['最近在換供應商嗎？','Is it changing suppliers?'],
  peopleChange:['採購或主管換人了嗎？','Any change of buyer or manager?'],
  need:['它需要的是整套，還是換新款？','Does it need a full set, or an updated product?']
}
const HINT={buyer:['知名品牌和設計公司常常只選材，不下單。','Well-known brands and design firms often choose the material but never place the order.']}
const SHORT={buyer:['會不會自己下單','whether it places orders'],category:['產品合不合','product fit'],imports:['會不會進口','whether it imports'],asia:['買不買亞洲貨','whether it buys from Asia'],source:['找一份它自己的公開資料','a public source from the company itself'],sanctioned:['在制裁或禁運地區','it sits under sanctions or an embargo']}
const STOP={buyer:['它不下單','it does not place orders'],imports:['它不進口','it does not import'],category:['產品不合','the products do not fit'],asia:['它不買亞洲貨','it does not buy from Asia'],sanctioned:['在制裁或禁運地區','it sits under sanctions or an embargo']}
const WORD={
  YES:['是','Yes'],NO:['不是','No'],PARTIAL:['一部分','Partly'],STRONG:['合','Fits'],WEAK:['不合','Does not fit'],
  LOW:['容易','Easy'],MEDIUM:['普通','Average'],HIGH:['很難','Hard'],BUNDLE:['整套','Full set'],UPDATE:['換新款','Update'],BOTH:['都要','Both'],UNKNOWN:['查不到','Not found']
}
const OWN_WORD={imports:{YES:['會','Yes'],NO:['不會','No']},buyer:{YES:['會','Yes'],NO:['不會','No']},asia:{YES:['有買','Yes'],NO:['不買','No']},source:{YES:['有','Yes'],UNKNOWN:['還沒找到','Not yet']},supplierChange:{YES:['有','Yes'],NO:['沒有','No']},peopleChange:{YES:['有','Yes'],NO:['沒有','No']}}

let own=null, dialog=null, zh=true, message=''
const t=(cn,en)=>zh?cn:en
const say=pair=>pair[zh?0:1]
const word=(k,v)=>say(OWN_WORD[k]?.[v]??WORD[v])
const join=list=>zh?list.join('、'):list.length>1?list.slice(0,-1).join(', ')+' and '+list.at(-1):list[0]

export const forgetOwnList=()=>{own=null}

function reason(r){
  if(r.tier==='ENGAGE') return t('五個條件都有答案，也都過關。','All five checks have an answer, and all of them pass.')
  if(r.tier==='VERIFY') return t(`還差 ${r.why.length} 題：`,`${r.why.length} still to check: `)+join(r.why.map(k=>say(SHORT[k])))+t('。','.')
  const s=join(r.why.map(k=>say(STOP[k])))
  return t(s+'。',s[0].toUpperCase()+s.slice(1)+'.')
}

function answer(rows){
  const top=rows[0]
  if(!top) return {title:t('先貼上你的公司','Add your companies'),why:t('一行一家，最多 20 家。貼上就會排出先後。','One per line, up to 20. They are put in order as soon as you add them.'),next:''}
  const engage=rows.filter(r=>r.tier==='ENGAGE'),close=rows.find(r=>r.tier==='VERIFY')
  if(engage.length) return {name:top.c.name,label:t('先聯絡','Contact first'),why:reason(top),
    next:engage.length===1&&close&&close.why.length===1?t(`${close.c.name} 只差 1 題：${say(SHORT[close.why[0]])}。查到了，它也能聯絡。`,`${close.c.name} is one answer away: ${say(SHORT[close.why[0]])}. Find that and you can contact it too.`):
      t('先問清楚誰能批准新供應商，再談價格。','Ask who approves new suppliers before you talk about price.')}
  if(top.tier==='VERIFY'){
    const best=rows.filter(r=>r.tier==='VERIFY').sort((a,b)=>a.why.length-b.why.length)[0]
    return {name:best.c.name,label:t('先別寄信，先查這家','Hold the email. Check this one first'),why:reason(best),next:t('查不到就留著「查不到」，不要用猜的。','If you cannot find it, leave it as “Not found”. Do not guess.')}
  }
  return {title:t('這份名單，現在沒有要先聯絡的','Nobody on this list to contact yet'),why:t('每一家都有過不去的條件。再找幾家，或回頭確認答案。','Every company fails at least one check. Add more, or go back over the answers.'),next:''}
}

const choice=(k,c,blocked)=>`<fieldset class="ol-q${blocked?' is-blocking':''}" data-q="${k}"><legend>${say(ASK[k])}${blocked?` <span class="ol-tag">${t('差這題','Needed')}</span>`:''}</legend>
  ${HINT[k]?`<p>${say(HINT[k])}</p>`:''}<div class="ol-chips">${OPTIONS[k].map(v=>`<label><input type="radio" name="ol-${k}" value="${v}" ${c[k]===v?'checked':''}><span>${word(k,v)}</span></label>`).join('')}</div></fieldset>`

function checks(){
  const plan=own.country&&MARKETS[own.country]?marketFor({market:{country:own.country}},own.product==='other'?[]:[own.product]):null
  if(!plan) return `<p>${t('選一個國家，就會列出要查的項目。','Choose a country to see what to check.')}</p>`
  return `${plan.checksToVerify.length?`<ul>${plan.checksToVerify.map(x=>`<li>${esc(x[zh?'zh':'en'])}</li>`).join('')}</ul>`:
    `<p>${t('這類產品沒有研究過，所以不列檢查項目。','We have not studied this product, so no checks are listed.')}</p>`}
    <p><b>${t('付款','Payment')}</b> ${esc(plan.payment[zh?'zh':'en'])}</p><p><b>${t('關稅','Trade duties')}</b> ${esc(plan.remedyWatch[zh?'zh':'en'])}</p>
    <small>${t('這是查證方向，不是法規結論。報價前請逐項確認最新規定。','These are things to look up, not legal conclusions. Confirm the current rules before you quote.')}</small>`
}

const heading=a=>a.name??a.title
function answerHtml(rows){
  const a=answer(rows)
  return `<div><small>${a.label??t('你的名單','Your list')}</small><h3>${esc(heading(a))}</h3></div>
    <div><small>${t('為什麼','Why')}</small><p>${esc(a.why)}</p></div>${a.next?`<div><small>${t('下一步','Next')}</small><p>${esc(a.next)}</p></div>`:''}`
}
function listHtml(rows){
  return rows.map(r=>`<li><button type="button" data-own="${r.at}" aria-pressed="${r.at===own.open}"><b>${esc(r.c.name)}</b><span class="ol-tier t-${r.tier}">${say(TIER[r.tier])}</span><small>${esc(r.tier==='VERIFY'&&r.why.length>2?t(`還差 ${r.why.length} 題。`,`${r.why.length} still to check.`):reason(r))}</small></button></li>`).join('')
}
function editHtml(){
  const c=own.list[own.open]
  if(!c) return `<p class="ol-empty">${t('貼上公司後，從左邊選一家回答問題。','Add companies, then pick one to answer the questions.')}</p>`
  const why=judge(c)
  return `<div class="ol-edit-head"><div><h3 tabindex="-1">${esc(c.name)}</h3><p aria-live="polite"><span class="ol-tier t-${why.tier}">${say(TIER[why.tier])}</span></p></div><button type="button" data-own-remove>${t('移除','Remove')}</button></div>
    ${DECIDING.map(k=>choice(k,c,why.tier==='VERIFY'&&why.why.includes(k))).join('')}
    <label class="ol-check"><input type="checkbox" data-own-sanctioned ${c.sanctioned?'checked':''}> ${t('它在制裁或禁運地區','It sits under sanctions or an embargo')}</label>
    <details data-own-more ${own.more?'open':''}><summary>${t('找開口的理由（選填）','Find a reason to write (optional)')}</summary>
      ${choice('barrier',c)}<p>${t('同一級裡，容易找到人的排前面。下面三題不影響排序。','Within a group, companies that are easier to reach come first. The three below do not change the order.')}</p>${ANGLE.map(k=>choice(k,c)).join('')}</details>`
}

function sync(){
  const rows=rank(own.list)
  dialog.querySelector('.ol-answer').innerHTML=answerHtml(rows)
  dialog.querySelector('.ol-list').innerHTML=listHtml(rows)
  dialog.querySelector('.ol-count').textContent=own.sample?t('這 3 家是範例。貼上你的公司就會換掉。','These 3 are examples. Add your own and they are replaced.'):t(`${own.list.length} / ${MAX} 家`,`${own.list.length} of ${MAX}`)
  dialog.querySelector('.ol-note').textContent=message
  for(const b of dialog.querySelectorAll('[data-own-print],[data-own-text],[data-own-clear]')) b.disabled=!own.list.length
}
function edit(){dialog.querySelector('.ol-edit').innerHTML=editHtml()}

function brief(){
  const rows=rank(own.list),a=answer(rows)
  const place=own.country?MARKETS[own.country].name[zh?'zh':'en']:t('未選擇','Not chosen')
  const product=say(PRODUCTS.find(p=>p[0]===own.product).slice(1))
  const angle=c=>ANGLE.filter(k=>c[k]!==UNKNOWN).map(k=>say(ASK[k]).replace(/[？?]$/,'')+t('：',': ')+word(k,c[k])).join(t('；','; '))
  return {title:t('先聯絡誰：名單簡報','Who to contact first: list brief'),meta:`${product} · ${place} · ${new Date().toLocaleDateString(zh?'zh-TW':'en-GB')}${own.sample?t(' · 範例名單',' · Example list'):''}`,
    lead:[a.label,heading(a)].filter(Boolean).join(t('：',': ')),why:[a.why,a.next].filter(Boolean),
    rows:rows.map(r=>[r.c.name,say(TIER[r.tier]),reason(r),angle(r.c)]),
    note:t('公司和答案由使用者輸入，沒有經過查證。先後只是研究順序，不代表對方會回覆或下單。','The companies and answers were typed in by the user and have not been verified. The order is a reading order, not a sign that anyone will reply or buy.')}
}
function print(){
  const b=brief(),node=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e}
  document.getElementById('companyReport')?.remove()
  const page=document.createElement('article');page.id='companyReport';page.className='buyer-print'
  page.append(node('p','TRADE RADAR   /   '+b.meta),node('h1',b.lead),...b.why.map(x=>node('p',x)),node('h3',t('名單與原因','The list and the reasons')))
  for(const [name,tier,why,angle] of b.rows) page.append(node('p',`${name} · ${tier} · ${why}${angle?' '+angle:''}`))
  page.append(node('small',b.note))
  document.body.append(page)
  window.addEventListener('afterprint',()=>page.remove(),{once:true})
  window.print()
}
function text(){
  const b=brief(),line=s=>String(s).replace(/\s+/g,' ')
  const body=['# '+b.title,b.meta,'','**'+line(b.lead)+'**',...b.why,'',...b.rows.map(r=>`- ${line(r[0])} · ${r[1]} · ${r[2]}${r[3]?' '+r[3]:''}`),'',b.note,''].join('\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/markdown;charset=utf-8'}));a.download='TradeRadar-my-list.md';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}

function clear(){own.list=[];own.open=-1;own.sample=false}
function add(){
  const box=dialog.querySelector('#ol-names')
  if(!box.value.trim()){box.focus();return}
  const before=own.sample?[]:own.list,from=before.length
  const r=addNames(before,box.value)
  if(r.added){own.list=r.list;own.sample=false;own.open=from;box.value=''}
  message=[r.added?t(`加入 ${r.added} 家。`,`Added ${r.added}.`):'',r.repeated?t(`${r.repeated} 家重複，沒有加入。`,`${r.repeated} already listed.`):'',r.over?t(`超過 ${MAX} 家，${r.over} 家沒有加入。`,`Limit is ${MAX}. ${r.over} left out.`):''].join(' ').trim()
  sync();edit()
}

export function openOwnList({zh:chinese,market}){
  const relang=own?.sample&&zh!==chinese
  zh=chinese;message=''
  const [product,country]=START[market]??['other','']
  if(!own||own.sample&&own.market!==market||relang) own={list:samples(zh),open:0,sample:true,more:false,market,product,country}
  dialog?.remove()
  dialog=document.createElement('dialog')
  dialog.id='ownList';dialog.setAttribute('aria-labelledby','ol-title')
  dialog.innerHTML=`<header><div><small>TRADE RADAR</small><h2 id="ol-title">${t('我的名單，先聯絡誰？','My list: who do I contact first?')}</h2></div><button type="button" data-own-close>${t('關閉','Close')} ×</button></header>
    <section class="ol-answer" aria-live="polite"></section>
    <div class="ol-body"><section class="ol-side">
      <label for="ol-names">${t('貼上公司名稱，一行一家','Company names, one per line')}</label>
      <textarea id="ol-names" rows="2" maxlength="2000"></textarea>
      <div class="ol-tools"><button type="button" class="ol-main" data-own-add>${t('加入名單','Add to list')}</button><button type="button" data-own-clear>${t('清空','Clear')}</button><span class="ol-count"></span></div>
      <p class="ol-note" role="status"></p><ol class="ol-list"></ol></section>
      <section class="ol-edit" aria-label="${t('這家公司的答案','Answers for this company')}"></section></div>
    <details class="ol-market"><summary>${t('報價前，這個市場要先查什麼','What to check in this market before you quote')}</summary>
      <div class="ol-tools"><label>${t('產品','Product')} <select data-own-product>${PRODUCTS.map(p=>`<option value="${p[0]}" ${p[0]===own.product?'selected':''}>${say(p.slice(1))}</option>`).join('')}</select></label>
      <label>${t('國家','Country')} <select data-own-country><option value="">${t('請選擇','Choose')}</option>${Object.entries(MARKETS).filter(([,m])=>m.region!=='restricted').map(([k,m])=>`<option value="${k}" ${k===own.country?'selected':''}>${esc(m.name[zh?'zh':'en'])}</option>`).join('')}</select></label></div>
      <div class="ol-checks">${checks()}</div></details>
    <footer><button type="button" data-own-print>${t('列印 / PDF','Print / PDF')}</button><button type="button" data-own-text>${t('下載文字檔','Download text')}</button>
      <a target="_blank" rel="noopener noreferrer" href="https://apchen1978.github.io/commercial-decision-desk/?lang=${zh?"zh":"en"}&amp;guide=0#mode-sample">${t('對方有興趣了？看能不能答應 ↗','They are interested? See if you can say yes ↗')}</a>
      <p>${t('名單只留在這一頁，重新整理就消失，不會上傳。請只填公司名稱，不要填個人資料。','The list stays on this page, is gone after a reload and is never uploaded. Company names only, no personal data.')}</p></footer>`
  document.body.append(dialog)
  dialog.addEventListener('close',()=>{const d=dialog;dialog=null;d.remove()},{once:true})
  dialog.addEventListener('click',e=>{
    if(e.target===dialog){dialog.close();return}
    const b=e.target.closest('button');if(!b) return
    if('ownClose' in b.dataset) dialog.close()
    else if('ownAdd' in b.dataset) add()
    else if('ownClear' in b.dataset){clear();message='';sync();edit();dialog.querySelector('#ol-names').focus()}
    else if('ownPrint' in b.dataset) print()
    else if('ownText' in b.dataset) text()
    else if('ownRemove' in b.dataset){own.list.splice(own.open,1);own.sample=false;own.open=rank(own.list)[0]?.at??-1;message='';sync();edit();(dialog.querySelector('.ol-list [aria-pressed=true]')??dialog.querySelector('#ol-names')).focus()}
    else if(b.dataset.own){
      own.open=Number(b.dataset.own);sync();edit()
      const h=dialog.querySelector('.ol-edit h3')
      h.focus({preventScroll:true})
      if(matchMedia('(max-width: 760px)').matches) h.scrollIntoView({block:'start'})
    }
  })
  dialog.addEventListener('change',e=>{
    const x=e.target,c=own.list[own.open]
    if(x.matches('[data-own-product]')){own.product=x.value;dialog.querySelector('.ol-checks').innerHTML=checks()}
    else if(x.matches('[data-own-country]')){own.country=x.value;dialog.querySelector('.ol-checks').innerHTML=checks()}
    else if(c&&(x.type==='radio'||x.matches('[data-own-sanctioned]'))){
      const next=x.type==='radio'?{...c,[x.name.slice(3)]:x.value}:{...c,sanctioned:x.checked}
      own.list[own.open]=company(next)
      const focus=x.type==='radio'?`[name="${x.name}"][value="${x.value}"]`:'[data-own-sanctioned]'
      message='';sync();edit();dialog.querySelector(focus).focus({preventScroll:true})
    }
  })
  dialog.addEventListener('toggle',e=>{if(e.target.matches('[data-own-more]')) own.more=e.target.open},true)
  sync();edit()
  dialog.showModal()
}
