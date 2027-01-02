import {TODAY,FILES,file} from './files.js?v=auto'
import {RUN,ANSWER} from './answer.js?v=auto'
import {more,FOUND,MORE_RUN} from './more.js?v=auto'
import {defaults,customers,signals,buckets,rules,daysLeft,place,costUp,squeeze,blank,plan,shortfall,verifyBy,active,suggest,needsReason,needsDate} from './model.js?v=auto'
import {titles,talks,letter} from './cases.js?v=auto'

const $=id=>document.getElementById(id)
const KEY='ptc-price-rise-1'
const esc=v=>String(v).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))
const wan=n=>{const v=Math.abs(n)/1e4;return `${n<0?'−':''}US$${v>=100?String(+v.toFixed(1)):v>=1||!v?v.toFixed(1):v.toFixed(2)} 萬`}
const pct=n=>(n*100).toFixed(1).replace('-','−')+'%'
const bucketName=id=>buckets.find(b=>b[0]===id)[1]
const by=id=>customers.find(c=>c.id===id)
const limits={rise:[0,60],weight:[0,100],rate:[0,30]}
const tabs=[['facts','情報'],['sums','試算與決定'],['against','AI 反方'],['talk','談判演練']]

const fresh=()=>({s:{...defaults},rejected:[],drafts:Object.fromEntries(customers.map(c=>[c.id,{terms:blank(c),bucket:null,reason:'',date:''}])),done:{},said:{}})
let state=fresh(), sel=null, tab='facts', open=null, message='', folds={}

// Saved work is only taken back where it still has the shape this page expects.
const inside=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b
function cleanTerms(c,t) {
  return t&&inside(t.price,0,15)&&dayChoices(c).includes(t.days)&&inside(t.freeze,0,6)&&inside(t.lighter,0,15)?{price:t.price,days:t.days,freeze:t.freeze,lighter:t.lighter,risk:!!t.risk}:null
}
const cleanDate=d=>/^\d{4}-\d\d-\d\d$/.test(d)?d:''
function dayChoices(c){return [...new Set([0,30,60,90,c.terms])].filter(d=>d<=c.terms).sort((a,b)=>a-b)}
function load() {
  try {
    const old=JSON.parse(localStorage.getItem(KEY)); if(!old)return
    for(const k in limits)if(inside(old.s?.[k],...limits[k]))state.s[k]=old.s[k]
    if(old.s?.target==='percent')state.s.target='percent'
    state.s.cash=!!old.s?.cash
    state.rejected=signals.map(x=>x.id).filter(id=>old.rejected?.includes(id))
    for(const c of customers)for(const part of ['drafts','done']){
      const d=old[part]?.[c.id], terms=cleanTerms(c,d?.terms)
      if(!terms)continue
      const bucket=buckets.some(b=>b[0]===d.bucket)?d.bucket:null
      if(part==='done'&&!bucket)continue
      state[part][c.id]={terms,bucket,reason:String(d.reason??'').slice(0,200),date:cleanDate(d.date),mark:String(d.mark??''),batch:!!d.batch}
    }
  } catch {state=fresh()}
}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}

const at=c=>place(c,state.rejected)
const chosen=c=>state.drafts[c.id].bucket??at(c).bucket
// What a decision rested on. If any of it changes, the decision asks to be looked at again.
const mark=c=>JSON.stringify([state.s,at(c).bucket,at(c).fired.map(f=>f.id),active(c,state.rejected).map(x=>x.id)])
const dateOf=(c,b)=>state.drafts[c.id].date||(b==='check'?verifyBy:'')
const stale=c=>!!state.done[c.id]&&state.done[c.id].mark!==mark(c)
const quiet=c=>at(c).quiet&&!state.drafts[c.id].bucket
// The rules may decide these together. A customer somebody has already handled is left alone.
const ready=()=>customers.filter(c=>quiet(c)&&(!state.done[c.id]||state.done[c.id].batch&&stale(c)))
const shown=c=>state.done[c.id]?.bucket??at(c).bucket

function renderTop() {
  for(const k in limits)if(document.activeElement!==$(k))$(k).value=state.s[k]
  $('cash').checked=state.s.cash
  document.querySelectorAll('[data-target]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.target===state.s.target))
  const sum=f=>customers.reduce((a,c)=>a+f(c),0)
  const need=sum(c=>squeeze(c,state.s).need)
  const back=sum(c=>state.done[c.id]?plan(c,state.s,state.done[c.id].terms).total:0)
  const count=Object.keys(state.done).length
  $('up').textContent=pct(costUp(state.s))
  $('lost').textContent=wan(sum(c=>squeeze(c,state.s).lost))
  $('back-label').textContent=count?`已決定 ${count} 家，若都談成可補回`:'還沒有決定，可補回'
  $('back').textContent=`${wan(back)}／需要 ${wan(need)}`
  $('bar').value=need?Math.min(1,back/need):0
}

function renderBoard() {
  $('heads').innerHTML=`<th scope="col">客戶</th><th scope="col" class="money">一年少賺</th>${rules.map((r,i)=>`<th scope="col" class="rule">${i+1}<br>${r.name.replace(/關聯／|法律|客訴|基石|策略|帳期|規模/,'<wbr>$&<wbr>')}</th>`).join('')}<th scope="col">狀態</th>`
  const row=c=>{
    const p=at(c), d=state.done[c.id]
    const cells=rules.map(r=>{
      const i=p.fired.findIndex(f=>f.id===r.id), f=p.fired[i]
      return `<td class="rule${f?'':' none'}" data-rule="${r.name}">${f?`<i class="cell ${f.push}${i?'':' first'}" title="${esc(f.why)}">${f.push==='raise'?'漲':'等'}</i>`:''}</td>`
    }).join('')
    const status=stale(c)?'<em class="stale">條件變了，請重看</em>':d?`<em class="ok">${d.batch?'整批決定':'已決定'}</em>`:p.outside?'<em class="new">規則沒涵蓋</em>':p.bucket==='check'?'<em>48 小時內查證</em>':p.fired.length<2&&p.conflict?'<em>對方有提議</em>':p.conflict?'<em>規則衝突</em>':'<em>待決定</em>'
    const news=active(c,state.rejected)[0]
    return `<tr class="row${sel===c.id?' on':''}" data-id="${c.id}"><th scope="row"><i class="tag">${c.id}</i><button type="button" data-k="row-${c.id}" data-pick="${c.id}" aria-expanded="${sel===c.id}" aria-controls="panel">${c.name}</button><small>${titles[c.id]??esc(news?.label??c.goods)}</small></th><td class="money">${wan(squeeze(c,state.s).lost)}</td>${cells}<td class="status">${status}</td></tr>`
  }
  $('rows').innerHTML=buckets.map(([id,name,note])=>{
    const here=customers.filter(c=>shown(c)===id).sort((a,b)=>squeeze(b,state.s).lost-squeeze(a,state.s).lost)
    const calm=here.filter(quiet), busy=here.filter(c=>!quiet(c)), lost=calm.reduce((a,c)=>a+squeeze(c,state.s).lost,0)
    const redo=calm.some(stale)?'，條件變了，請重看':calm.length&&calm.every(c=>state.done[c.id])?'，都決定了':''
    return `<tr class="group"><th colspan="10" scope="rowgroup"><b>${name}${here.length?` ${here.length} 家`:''}</b><span>${here.length?note:'目前沒有客戶'}</span></th></tr>`+busy.map(row).join('')
      +(calm.length?`<tr class="fold"><td colspan="10"><button type="button" data-fold="${id}" data-k="fold-${id}" aria-expanded="${!!folds[id]}">${busy.length?'另外 ':''}${calm.length} 家沒有特別情報，一年共少賺 ${wan(lost)}${redo}<span>${folds[id]?'收起':'展開'}</span></button></td></tr>`:'')+(folds[id]?calm.map(row).join(''):'')
  }).join('')
  const can=ready(), did=customers.filter(c=>state.done[c.id]?.batch), small=customers.filter(c=>quiet(c)&&c.gm<.1&&c.rev<1e5), left=small.reduce((a,c)=>a+squeeze(c,state.s).after,0)
  $('batch').innerHTML=can.length||did.length?`<p>${can.length?`<b>${can.length} 家沒有特別情報，可以照規則一次決定。</b>其餘的有情報或規則衝突，要逐家看。`:`<b>已照規則整批決定 ${did.length} 家。</b>想個別調整，點開那一家重新決定。`}${small.length?`<br>其中 ${small.length} 家低毛利小客戶，照舊價賣一年合計${left>0?`只剩 ${wan(left)} 毛利`:`倒賠 ${wan(-left)}`}。`:''}</p>${can.length?`<button type="button" class="main" id="batch-go" data-k="batch">整批決定 ${can.length} 家</button>`:'<button type="button" class="quiet" id="batch-undo" data-k="batch">取消整批決定</button>'}`:''
}

function paper(id,quote) {
  const f=file(id); let body=esc(f.text)
  if(quote)body=body.replace(esc(quote),m=>`<mark>${m}</mark>`)
  return `<figure class="paper"><figcaption>${esc(f.kind)} · ${esc(f.title)} · ${f.date}</figcaption><pre>${body}</pre></figure>`
}
const believe=s=>s?`<label class="tick"><input type="checkbox" data-k="sig-${s.id}" data-signal="${s.id}" ${state.rejected.includes(s.id)?'':'checked'}>採信，用來排序</label>`:''
const source=(key,id,quote)=>`<button type="button" class="link" data-k="${key}" data-open="${key}" aria-expanded="${open===key}">${open===key?'收起':'看'}原文：${esc(file(id).title)}</button>${open===key?paper(id,quote):''}`

function noteTab(c) {
  const i=FOUND.findIndex(f=>f.who===c.id), f=FOUND[i], p=at(c)
  let note=esc(c.note); if(f)note=note.replace(esc(f.quote),m=>`<mark>${m}</mark>`)
  return `<figure class="paper"><figcaption>業務備註 · ${c.goods}</figcaption><pre>${note}</pre></figure>
  <p class="ai">AI 真實輸出，文字未改。${MORE_RUN.model}，${MORE_RUN.date}，讀 ${more.length} 則備註用 ${MORE_RUN.seconds} 秒。</p>
  ${f?`<ul class="facts"><li><p><em class="${f.sure==='事實'?'fact':''}">${f.sure}</em>${esc(f.claim)}</p>${believe(signals.find(s=>s.found===i))}</li></ul><h3>下一步問什麼</h3><blockquote>${esc(f.ask)}</blockquote>`:'<p class="plain">AI 沒有找到會改變順序的情報。</p>'}
  ${p.outside?'<p class="warn">七條規則都沒有涵蓋這項情報。先暫放在「${bucketName(p.bucket)}」，請你決定，並留下理由給下次參考。</p>':''}
  ${p.fired.length?`<h3>觸發的規則</h3>${firedList(p)}`:''}
  <button type="button" class="quiet" data-go="sums" data-k="go-sums">去試算與決定</button>`
}
const firedList=p=>`<ol class="fired">${p.fired.map((f,i)=>`<li><i class="cell ${f.push}${i?'':' first'}">${f.push==='raise'?'漲':'等'}</i><div><b>${f.name}</b><span>${f.why}</span></div></li>`).join('')}</ol>`
function factsTab(c) {
  if(!titles[c.id])return noteTab(c)
  const links=ANSWER.links.map((l,i)=>({...l,i})).filter(l=>l.between.includes(c.id))
  return `<p class="ai">AI 真實輸出，文字未改。${RUN.model}，${RUN.date}，讀 ${FILES.length} 份文件用 ${RUN.seconds} 秒。</p>
  ${links.length?`<h3>跨文件的關聯</h3><ul class="facts">${links.map(l=>`<li class="cross"><p><em>${l.sure}</em>${esc(l.claim)}</p>${believe(signals.find(s=>s.link===l.i&&s.who===c.id))}${l.files.map(f=>source(`l${l.i}-${f}`,f)).join('')}</li>`).join('')}</ul>`:''}
  <h3>這家的情報</h3><ul class="facts">${ANSWER.facts.map((f,i)=>({...f,i})).filter(f=>f.who===c.id).map(f=>`<li><p><em class="${f.sure==='事實'?'fact':''}">${f.sure}</em>${esc(f.claim)}</p>${believe(signals.find(s=>s.fact===f.i))}${source('f'+f.i,f.file,f.quote)}</li>`).join('')}</ul>
  <p class="small">取消「採信」，矩陣會立刻重排。</p>`
}

const warnings={
  term:'只縮短帳期，補不回漲價。要搭配漲價，或寫下理由再決定。',
  shield:'帳期單獨補不回漲價。你標記了信用風險或現金流吃緊，所以可以把它當成保護。',
  lighter:'減料要先有測試結果和客戶的書面同意。'
}
function resultHtml(c) {
  const t=state.drafts[c.id].terms, p=plan(c,state.s,t)
  const line=(name,v)=>`<div><dt>${name}</dt><dd>${wan(v)}</dd></div>`
  return `<div class="cover"><span>這組條件補回</span><b class="${p.cover>=.995?'full':''}">${p.need?Math.round(p.cover*100)+'%':'不需補回'}</b><progress max="1" value="${Math.min(1,p.need?p.cover:1)}" aria-label="補回比例"></progress></div>
  <dl class="lines">${line('漲價',p.price)}${line('帳期縮短',p.term)}${line('減料',p.lighter)}<div class="gap"><dt>還差</dt><dd>${p.cover>=.99||!p.need?'已補足':wan(p.gap)}</dd></div></dl>
  ${t.price?`<p>${p.canLose>=1?'原紙漲後，這家照舊價賣已經不賺錢，少賣不會比不調價更差。':`漲 ${t.price.toFixed(1)}% 之後，銷量最多可以少 <b>${pct(p.canLose)}</b>。再多，就不如不漲。`}</p>`:''}
  ${p.warning?`<p class="warn ${p.warning}">${warnings[p.warning]}</p>`:''}`
}
function decideHtml(c) {
  const d=state.drafts[c.id], b=chosen(c), rule=at(c).bucket
  return `<fieldset class="choose"><legend>你要放在哪一區？</legend>${buckets.map(([id,name])=>`<label><input type="radio" name="bucket" value="${id}" data-k="b-${id}" ${b===id?'checked':''}><span>${name}${id===rule?'<small>規則建議</small>':''}</span></label>`).join('')}</fieldset>
  ${needsReason(c,state.s,d.terms,b,state.rejected)?`<label class="wide">為什麼這樣決定？<textarea id="reason" data-k="reason" rows="2" maxlength="200" placeholder="例：負責人已同意，先保住五月的新品案">${esc(d.reason)}</textarea></label>`:''}
  ${needsDate(d.terms,b)?`<label class="wide">${b==='check'?'哪一天前確認真偽？預設 48 小時內':'哪一天重談？'}<input id="date" data-k="date" type="date" min="${TODAY}" value="${dateOf(c,b)}"></label>`:''}
  <button type="button" class="main" id="decide" data-k="decide">${state.done[c.id]?'更新這個決定':'記下這個決定'}</button>
  <p id="said" class="said" role="status">${message}</p>`
}
function sumsTab(c) {
  const q=squeeze(c,state.s), t=state.drafts[c.id].terms
  return `<dl class="before"><div><dt>毛利率</dt><dd>${pct(c.gm)} → <b>${pct(q.afterGm)}</b></dd></div><div><dt>一年毛利</dt><dd>${wan(q.before)} → <b>${wan(q.after)}</b></dd></div><div><dt>只靠漲價，要漲</dt><dd><b>${pct(q.ask)}</b></dd></div><div><dt>平均未收帳款</dt><dd>${wan(q.exposure)}<small>${c.terms+c.late} 天${c.late?`，含平均晚付 ${c.late} 天`:''}</small></dd></div></dl>
  <div class="terms"><div class="terms-head"><h3>試一組條件</h3><button type="button" class="link" id="suggest" data-k="suggest">套用建議起點</button></div>
    <label>漲價 <output id="o-price">${t.price.toFixed(1)}%</output><input type="range" data-term="price" min="0" max="15" step="0.1" value="${t.price}"></label>
    <label>減少用料 <output id="o-lighter">${t.lighter.toFixed(1)}%</output><input type="range" data-term="lighter" min="0" max="15" step="0.5" value="${t.lighter}"></label>
    <label>付款天數<select data-term="days">${dayChoices(c).map(n=>`<option value="${n}" ${n===t.days?'selected':''}>${n?n+' 天':'預付'}${n===c.terms?'（現況）':''}</option>`).join('')}</select></label>
    <label>先凍漲<select data-term="freeze">${[0,1,2,3,4,5,6].map(n=>`<option value="${n}" ${n===t.freeze?'selected':''}>${n?n+' 個月':'不凍漲'}</option>`).join('')}</select></label>
    <label class="tick"><input type="checkbox" data-term="risk" ${t.risk?'checked':''}>這家有倒帳或信用惡化的風險</label></div>
  <div id="result" aria-live="polite">${resultHtml(c)}</div><div id="decision">${decideHtml(c)}</div>`
}
function againstTab(c) {
  const p=at(c)
  return `<h3>規則在哪裡打架</h3><ol class="fired">${p.fired.map((f,i)=>`<li><i class="cell ${f.push}${i?'':' first'}">${f.push==='raise'?'漲':'等'}</i><div><b>${f.name}</b><span>${f.why}</span></div></li>`).join('')}${c.id==='E'&&!state.rejected.includes('offer')?'<li><i class="cell wait">等</i><div><b>客戶的提議</b><span>用預付換今年不漲價</span></div></li>':''}</ol>
  <h3>AI 的反對意見</h3><blockquote>${esc(ANSWER.challenge[c.id])}</blockquote>
  <h3>AI 說它還不知道</h3><blockquote>${esc(ANSWER.unknown[c.id])}</blockquote>
  <p class="ai">AI 真實輸出，文字未改。${RUN.model}，${RUN.date}。它讀過你的調價原則，但沒有計算金額。</p>
  <button type="button" class="quiet" data-go="sums" data-k="go-sums">回到試算，改條件</button>`
}
const verdict={'signal-good':'這樣說比較好','signal-mid':'可以更好','signal-bad':'有風險'}
function talkTab(c) {
  const t=talks[c.id], said=state.said[c.id]
  return `<p class="ai">事先寫好的演練，不是即時 AI 對話。</p><div class="them"><b>${t.who}</b><p>${esc(t.line)}</p>${t.zh?`<small>${esc(t.zh)}</small>`:''}</div>
  <h3>你怎麼回？</h3><div class="replies">${t.options.map(([line,tone,note],i)=>`<button type="button" data-say="${i}" data-k="say-${i}" aria-pressed="${said===i}">${esc(line)}</button>${said===i?`<p class="coach ${tone}" role="status"><b>${verdict[tone]}</b>${esc(note)}</p>`:''}`).join('')}</div>`
}
const tabsOf=c=>titles[c.id]?tabs:tabs.slice(0,2)
function renderPanel() {
  const el=$('panel'), c=by(sel)
  el.hidden=!c; $('desk').classList.toggle('open',!!c); document.body.classList.toggle('reading',!!c)
  if(!c){el.innerHTML='';return}
  const p=at(c), first=p.fired[0]
  const why=p.outside?'有一項規則沒涵蓋的情報，請你判斷':first?`${first.name}：${first.why}`:'沒有規則成立，先用一般條件談'
  el.innerHTML=`<div class="panel-head"><div><h2 id="panel-title" tabindex="-1">${c.name}</h2><i class="tag">${c.id}</i><p>年營業額 ${wan(c.rev)} · 規則放在「${bucketName(p.bucket)}」<br>${why}</p></div><button type="button" id="close" data-k="close" aria-label="關閉 ${c.name}">✕</button></div>
  <div class="tabs" role="tablist" aria-label="${c.name}">${tabsOf(c).map(([id,name])=>`<button type="button" role="tab" id="tab-${id}" data-k="tab-${id}" data-tab="${id}" aria-selected="${tab===id}" aria-controls="tab-body" tabindex="${tab===id?0:-1}">${name}</button>`).join('')}</div>
  <div class="tab-body" id="tab-body" role="tabpanel" aria-labelledby="tab-${tab}">${({facts:factsTab,sums:sumsTab,against:againstTab,talk:talkTab})[tab](c)}</div>`
}

function termsText(c,t) {
  const list=[t.price?`漲 ${t.price.toFixed(1)}%`:'不漲價']
  if(t.freeze)list.push(`先凍漲 ${t.freeze} 個月`)
  if(t.days<c.terms)list.push(t.days?`付款 ${c.terms} 天改 ${t.days} 天`:'改為預付')
  if(t.lighter)list.push(`減料 ${t.lighter.toFixed(1)}%（待客戶同意）`)
  return list.join('，')
}
function renderSheet() {
  const done=customers.filter(c=>state.done[c.id])
  if(!done.length){
    $('sheet').innerHTML='<h2 id="sheet-title">會議決策單</h2><p>決定第一家之後，這裡會整理成可以列印的一頁。</p>'
    $('letters').innerHTML='';$('letters').hidden=true;return
  }
  const left=customers.filter(c=>!state.done[c.id]), single=done.filter(c=>!state.done[c.id].batch), batch=done.filter(c=>state.done[c.id].batch)
  const gaps=done.map(c=>({c,...shortfall(c,state.s,state.done[c.id].terms,state.rejected)}))
  const total=k=>gaps.reduce((a,g)=>a+g[k],0), names=k=>gaps.filter(g=>g[k]>=50).map(g=>`${g.c.name} ${wan(g[k])}`).join('、')
  const short=total('strategic')+total('complaint')+total('contract')+total('open')
  const gapLines=[['strategic','換取基石客與新品獨供的策略性過渡吸收成本'],['complaint','客訴結案前先不漲的成本'],['contract','合約鎖價期間不能調整的成本'],['open','條件還沒補足，需要再談']].filter(([k])=>total(k)>=50).map(([k,t])=>`<li><b>${wan(total(k))}</b>${t}（${names(k)}）</li>`).join('')
  const told=single.filter(c=>state.done[c.id].reason), rest=single.filter(c=>!state.done[c.id].reason)
  const kept=told.map(c=>{
    const d=state.done[c.id], p=at(c)
    return `<li><b>${c.name}</b>${p.outside?'七條規則沒涵蓋。':d.bucket===p.bucket?'':`規則放「${bucketName(p.bucket)}」，改放「${bucketName(d.bucket)}」。`}理由：${esc(d.reason)}</li>`
  }).join('')+(rest.length?`<li><b>照規則處理</b>${rest.map(c=>c.name).join('、')}</li>`:'')+state.rejected.map(id=>signals.find(s=>s.id===id)).filter(s=>state.done[s.who]).map(s=>`<li><b>${by(s.who).name}</b>沒有採信「${s.label}」。</li>`).join('')
  $('sheet').innerHTML=`<div class="sheet-head"><h2 id="sheet-title">會議決策單</h2><button type="button" class="quiet" id="print">列印這一頁</button></div>
  <p class="small">${TODAY} · 原紙漲 ${state.s.rise}%，佔成本 ${state.s.weight}% · 守${state.s.target==='percent'?'毛利率':'毛利額'} · 示範資料</p>
  <table><thead><tr><th scope="col">客戶</th><th scope="col">分區</th><th scope="col">條件</th><th scope="col">若談成補回</th><th scope="col">下一個日期</th></tr></thead><tbody>${single.map(c=>{const d=state.done[c.id],p=plan(c,state.s,d.terms);return `<tr><th scope="row">${c.name}</th><td data-label="分區">${bucketName(d.bucket)}${stale(c)?'（條件變了，請重看）':''}</td><td data-label="條件">${termsText(c,d.terms)}</td><td data-label="若談成補回">${wan(p.total)}${p.need?`（${Math.round(p.cover*100)}%）`:''}</td><td data-label="下一個日期">${d.date?d.date+(d.bucket==='check'?' 前確認':' 重談'):'—'}</td></tr>`}).join('')}${buckets.map(([id,name])=>{const g=batch.filter(c=>state.done[c.id].bucket===id);return g.length?`<tr><th scope="row">整批 ${g.length} 家</th><td data-label="分區">${name}${g.some(stale)?'（條件變了，請重看）':''}</td><td data-label="條件">照規則調整：${g.map(c=>c.name).join('、')}</td><td data-label="若談成補回">${wan(g.reduce((a,c)=>a+plan(c,state.s,state.done[c.id].terms).total,0))}</td><td data-label="下一個日期">—</td></tr>`:''}).join('')}</tbody></table>
  ${left.length?`<p>還有 ${left.length} 家沒決定：${left.slice(0,6).map(c=>c.name).join('、')}${left.length>6?'等':''}</p>`:''}
  ${gapLines?`<h3>${left.length?'已決定的客戶，':''}還有 ${wan(short)} 沒補回</h3><ul id="gaps">${gapLines}</ul>`:''}
  <h3>這次留下的判斷，下次先看</h3><ul>${kept}${batch.length?`<li><b>整批 ${batch.length} 家</b>沒有特別情報，照規則處理。</li>`:''}</ul>`
  $('letters').hidden=false
  $('letters').innerHTML=`<h2 id="letters-title">信件草稿</h2><p class="small">程式依你的決定套入範本，不會寄出。寄出前請自己讀過、改過。</p>${single.map(draft).join('')}${batch.length?`<details class="nest" data-letter="batch"><summary>整批決定的 ${batch.length} 家</summary>${batch.map(draft).join('')}</details>`:''}`
}
function draft(c) {
  const d=state.done[c.id], none=text=>`<details data-letter="${c.id}"><summary>${c.name}</summary><p>${text}</p></details>`
  if(d.bucket==='hold'&&!'AB'.includes(c.id))return none('你決定暫不動，先不寄調價信。')
  if(!titles[c.id]&&!d.terms.price)return none('這次不漲價，不用寄調價信。')
  return `<details data-letter="${c.id}"><summary>${c.name}${d.bucket==='check'?'（查證後才用）':''}</summary><pre>${esc(letter(c,d.terms))}</pre><button type="button" class="quiet" data-copy="${c.id}">複製草稿</button><span role="status"></span></details>`
}

function render() {
  const k=document.activeElement?.dataset?.k, scroll=$('tab-body')?.scrollTop
  const opened=[...document.querySelectorAll('[data-letter][open]')].map(d=>d.dataset.letter)
  renderTop();renderBoard();renderPanel();renderSheet();save()
  opened.forEach(id=>document.querySelector(`[data-letter="${id}"]`)?.setAttribute('open',''))
  if(scroll&&$('tab-body'))$('tab-body').scrollTop=scroll
  if(k)document.querySelector(`[data-k="${k}"]`)?.focus({preventScroll:true})
}
function pick(id) {
  sel=id;tab='facts';open=null;message='';render()
  $('tab-body').scrollTop=0;$('panel-title').focus({preventScroll:true})
}
function close(){const id=sel;sel=null;render();document.querySelector(`[data-k="row-${id}"]`)?.focus()}
function show(id){tab=id;message='';render();$('tab-body').scrollTop=0;$('tab-'+id).focus({preventScroll:true})}
const allDone=()=>{const n=customers.length-Object.keys(state.done).length;return n?`還有 ${n} 家沒決定。`:'30 家都決定了。<a href="#sheet" id="to-sheet">看會議決策單</a>'}
function decide() {
  const c=by(sel), d=state.drafts[sel], b=chosen(c)
  const reason=needsReason(c,state.s,d.terms,b,state.rejected), date=needsDate(d.terms,b)
  if(reason&&!d.reason.trim()){message=at(c).outside?'規則沒有涵蓋這項情報，請寫下你的判斷。':'這個決定和規則不同，請先寫下理由。';render();$('reason').focus();return}
  const when=dateOf(c,b)
  if(date&&(!when||when<TODAY)){message='請選一個日期，今天或之後都可以。';render();$('date').focus();return}
  state.done[sel]={terms:{...d.terms},bucket:b,reason:reason?d.reason.trim():'',date:date?when:'',mark:mark(c)}
  const next=customers.find(x=>!state.done[x.id]&&!quiet(x)), rest=ready().length
  message=next?`已記下。<button type="button" class="link" data-pick="${next.id}">下一家：${next.name}</button>`:rest?`需要逐家看的都決定了。剩下 ${rest} 家沒有特別情報，<button type="button" class="link" id="batch-go">照規則整批決定</button>`:allDone()
  render()
}

document.addEventListener('click',e=>{
  const b=e.target.closest('button,a'), row=e.target.closest('tr.row')
  if(!b){if(row)pick(row.dataset.id);return}
  const d=b.dataset
  if(d.pick)d.pick===sel?close():pick(d.pick)
  else if(d.target){state.s.target=d.target;render()}
  else if(d.tab)show(d.tab)
  else if(d.go)show(d.go)
  else if(d.open){open=open===d.open?null:d.open;render()}
  else if(d.say){state.said[sel]=+d.say;render()}
  else if(d.copy){
    const out=b.nextElementSibling
    Promise.resolve().then(()=>navigator.clipboard.writeText(b.previousElementSibling.textContent)).then(()=>out.textContent='已複製',()=>out.textContent='無法自動複製，請選取文字複製')
  }
  else if(b.id==='close')close()
  else if(b.id==='to-sheet'){e.preventDefault();close();$('sheet').scrollIntoView()}
  else if(b.id==='suggest'){Object.assign(state.drafts[sel],suggest(by(sel),state.s,state.rejected));message='';render()}
  else if(d.fold){folds[d.fold]=!folds[d.fold];render()}
  else if(b.id==='batch-go'){
    for(const c of ready())state.done[c.id]={...suggest(c,state.s,state.rejected),bucket:at(c).bucket,reason:'',mark:mark(c),batch:true}
    message=sel?allDone():'';render()
  }
  else if(b.id==='batch-undo'){for(const id in state.done)if(state.done[id].batch)delete state.done[id];render()}
  else if(b.id==='decide')decide()
  else if(b.id==='print')print()
  else if(b.id==='reset'){state=fresh();sel=null;folds={};message='';render();scrollTo(0,0)}
})
document.addEventListener('input',e=>{
  const el=e.target, c=by(sel)
  if(limits[el.id]){
    const [a,b]=limits[el.id], ok=el.value!==''&&+el.value>=a&&+el.value<=b
    el.setAttribute('aria-invalid',!ok)
    if(ok){state.s[el.id]=+el.value;render()}
  } else if(el.id==='cash'){state.s.cash=el.checked;render()}
  else if(el.dataset.signal){
    const id=el.dataset.signal
    state.rejected=el.checked?state.rejected.filter(x=>x!==id):[...state.rejected,id];render()
  } else if(el.dataset.term){
    const k=el.dataset.term, t=state.drafts[sel].terms
    t[k]=k==='risk'?el.checked:+el.value
    if($('o-'+k))$('o-'+k).textContent=t[k].toFixed(1)+'%'
    // Only the answer is redrawn, so a slider keeps the finger that is on it.
    message='';$('result').innerHTML=resultHtml(c);$('decision').innerHTML=decideHtml(c);save()
  } else if(el.name==='bucket'){state.drafts[sel].bucket=el.value;message='';render()}
  else if(el.id==='reason'){state.drafts[sel].reason=el.value;save()}
  else if(el.id==='date'){state.drafts[sel].date=el.value;save()}
})
document.addEventListener('focusout',e=>{if(limits[e.target.id]){e.target.value=state.s[e.target.id];e.target.removeAttribute('aria-invalid')}})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&sel)close()
  const t=e.target.closest?.('[role=tab]')
  if(t&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
    e.preventDefault()
    const mine=tabsOf(by(sel)), i=mine.findIndex(x=>x[0]===tab);show(mine[(i+(e.key==='ArrowRight'?1:mine.length-1))%mine.length][0])
  }
})
$('run').textContent=`${RUN.model} 在 ${RUN.date} 讀完 ${FILES.length} 份文件，用 ${RUN.seconds} 秒找出情報、關聯和反對意見。這裡是那一次的真實輸出，情報和關聯都能點回原文。另外 ${more.length} 家的業務備註，它用 ${MORE_RUN.seconds} 秒讀完，挑出 ${FOUND.length} 家要你親自看。`
load();render()
