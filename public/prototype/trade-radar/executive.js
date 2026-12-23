import {actionQueue,decisionLabel,selectSources,evidenceLabel} from './judgement.js?v=3'
import {evaluateColorQuantities} from './moq-rules.js?v=3'

const storage='traderadar.profile.v1'
const el=(tag,cls,text)=>{
  const n=document.createElement(tag)
  if(cls)n.className=cls
  if(text!==undefined)n.textContent=text
  return n
}
const btn=(label,fn,cls='')=>{
  const b=el('button',cls,label)
  b.type='button';b.onclick=fn;return b
}
const ruleNames=['name','product','origin','moq','perColour','mix','days','samples','freight','payment','approval']
const numeric=new Set(['moq','perColour','days'])
function blank(){return Object.fromEntries(ruleNames.map(k=>[k,k==='mix'?'unknown':'']))}
function parse(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error()
  const p=blank()
  for(const k of Object.keys(raw)){
    if(!ruleNames.includes(k)||!['string','number'].includes(typeof raw[k]))throw Error()
    const v=String(raw[k]).trim()
    if(v.length>160||/[\r\n]/.test(v)||numeric.has(k)&&v&&!/^[1-9]\d{0,5}$/.test(v))throw Error()
    p[k]=v
  }
  if(!p.product||!['yes','no','unknown'].includes(p.mix))throw Error()
  return p
}
function profile(state,t){
  if(!state.dna)state.dna=state.training?{
    name:'Meridian Supply',product:state.trainingProduct||t('摺疊寵物水碗','Collapsible pet bowls'),origin:t('台灣','Taiwan'),moq:'100',perColour:'50',mix:'yes',days:'30',
    samples:t('標準樣可申請，客製另議','Standard samples on request. Review tooling separately.'),
    freight:t('運費由買方負擔','Buyer pays freight'),payment:t('訂金 30%，出貨前結清','30% deposit, balance before shipment'),
    approval:t('帳期及免費整套樣品須主管核准','Credit terms and full free sample sets require approval.'),
    ...state.trainingTerms
  }:blank()
  return state.dna
}
function meta(t){
  return {name:t('公司代號','Company alias'),product:t('產品 / 品類','Product'),origin:t('製造地','Production base'),moq:t('首批最低總量（件）','Order minimum (units)'),perColour:t('每色最低量（件）','Per-colour minimum'),mix:t('同單混色','Mixed colours'),days:t('生產交期（天）','Lead time (days)'),samples:t('樣品與打樣','Samples & tooling'),freight:t('樣品運費','Sample freight'),payment:t('付款條件','Payment terms'),approval:t('例外由誰核准','Approval policy')}
}
const mixes=t=>({unknown:t('待確認','Unknown'),yes:t('可以混色','Mixed colours allowed'),no:t('不可混色','Single colour only')})
export function contextLines(state,t){
  const p=profile(state,t)
  return Object.entries(meta(t)).filter(([k])=>p[k]&&p[k]!=='unknown').map(([k,v])=>v+' · '+(k==='mix'?mixes(t)[p[k]]:p[k]))
}
// Only explicitly entered trial assumptions are compared. Never parse quantities from a catalogue.
// When colourQuantities (per-colour array) is provided, verify every colour individually rather than assuming even splits.
// Factory production total and buyer accepted quantity are evaluated separately from buyer upper limits and inventory carry.
export function checkTrialTerms(g,p,t){
  const a=g.trial||{}
  const flags=[],gaps=[]
  const hasExplicitColours=Object.hasOwn(a,'colourQuantities')&&a.colourQuantities!==undefined&&a.colourQuantities!==null
  const evalResult=hasExplicitColours
    ? evaluateColorQuantities({
        totalMoq:p.moq?+p.moq:null,
        perColourMoq:p.perColour?+p.perColour:null,
        mixed:p.mix,
        colourQuantities:a.colourQuantities,
        declaredTotal:a.volume??null,
        buyerLimit:a.buyerLimit??null,
        buyerAcceptedQty:a.buyerAcceptedQty??null,
      })
    : null
  if(evalResult&&!evalResult.valid){
    flags.push(t('逐色明細異常，請重新確認','Verify colour breakdown'))
    if(!a.days||!p.days)gaps.push(t('交期','lead time'))
    else if(+p.days>+a.days)flags.push(t('交期超出','Lead time too long'))
    return {flags,gaps,evalResult,label:flags.join(' · ')}
  }
  const effVolume=evalResult?evalResult.productionTotal:(a.volume?+a.volume:0)
  const effColours=evalResult?evalResult.colourCount:(a.colours?+a.colours:0)
  if(!effVolume||!p.moq)gaps.push(t('首批總量','volume'))
  else if(+p.moq>effVolume)flags.push(t('首批低於起訂量','Below MOQ'))
  if(!effColours)gaps.push(t('色數','colour count'))
  else{
    if(effColours>1&&p.mix==='no')flags.push(t('不接受混色','No mixed lot'))
    if(effColours>1&&p.mix==='unknown')gaps.push(t('混色','mixing'))
    if(!p.perColour)gaps.push(t('每色底量','colour minimum'))
    else if(evalResult){
      if(evalResult.allColoursMet===false)flags.push(t('不足每色底量','Colour minimum not met'))
    }else if(effVolume&&effColours*+p.perColour>effVolume)flags.push(t('不足每色底量','Colour minimum not met'))
  }
  if(evalResult){
    if(evalResult.exceedsBuyerLimit)flags.push(t('超出買方上限','Exceeds buyer limit'))
    if(evalResult.requiresInventoryApproval)flags.push(t(`我方承擔 ${evalResult.inventoryCarry} 件庫存，須負責人核准`,`We carry ${evalResult.inventoryCarry} units stock — approval required`))
  }else if(effVolume){
    const rawBuyerTake=a.buyerAcceptedQty!==undefined&&a.buyerAcceptedQty!==null&&a.buyerAcceptedQty!==''?Number(a.buyerAcceptedQty):effVolume
    const rawBuyerLimit=a.buyerLimit!==undefined&&a.buyerLimit!==null&&a.buyerLimit!==''?Number(a.buyerLimit):null
    if(!Number.isInteger(rawBuyerTake)||rawBuyerTake<0||rawBuyerTake>effVolume){
      flags.push(t('買方承接量異常，請重新確認','Verify buyer intake quantity'))
    }else{
      if(rawBuyerLimit!==null&&Number.isInteger(rawBuyerLimit)&&rawBuyerLimit>0&&rawBuyerTake>rawBuyerLimit){
        flags.push(t('超出買方上限','Exceeds buyer limit'))
      }
      if(effVolume>rawBuyerTake){
        const carry=effVolume-rawBuyerTake
        flags.push(t(`我方承擔 ${carry} 件庫存，須負責人核准`,`We carry ${carry} units stock — approval required`))
      }
    }
  }
  if(!a.days||!p.days)gaps.push(t('交期','lead time'))
  else if(+p.days>+a.days)flags.push(t('交期超出','Lead time too long'))
  return {flags,gaps,evalResult,label:flags.length?flags.join(' · '):gaps.length?t('待補條件','Missing terms'):t('試算初符','Trial fits on paper')}
}
const check=checkTrialTerms
function assessments(state,rows,t){
  const p=profile(state,t)
  return actionQueue(rows).map(r=>({...r,fit:check(r.g,p,t),position:rows.indexOf(r)+1}))
}
export function meetingContext(state,rows,t){
  const lines=contextLines(state,t)
  const items=assessments(state,rows,t).filter(r=>r.fit.flags.length)
  return [lines.length?lines.join('　/　'):'',...items.map(r=>r.g.name+' · '+r.fit.label)].filter(Boolean)
}
const summary=(title,stat,desc)=>{const n=el('div','ex-stat');n.append(el('small','',title),el('strong','',String(stat).padStart(2,'0')),el('span','',desc));return n}
function routeButton(text,go){return btn(text+'　↗',go,'ex-link')}
function header(box,ctx,label,title,description){
  const banner=el('div','ex-banner')
  banner.append(el('small','',label),el('h2','',title),el('p','',description))
  box.append(banner)
}
export function overview(box,ctx){
  const {t,state,rows,inspect,go,why}=ctx
  const p=profile(state,t), queue=assessments(state,rows,t)
  const first=rows.find(r=>r.rank===0)
  const picks=queue.filter(r=>r.g.priority===1)
  const unresolved=queue.filter(r=>!r.g.sources.some(s=>s.checked)||r.g.priority===2)
  const blocked=queue.filter(r=>r.fit.flags.length)
  const next=queue.find(r=>!r.rank&&!r.fit.flags.length&&!r.fit.gaps.length&&r.g.priority!==2)
  header(box,ctx,'TRADE RADAR   /   '+t('總監戰情室','EXECUTIVE OVERVIEW'),t('今天，先跟進誰？','Who needs your attention?'),state.mode+'　/　'+state.task)
  const stats=el('div','ex-stats')
  stats.append(summary(t('研究企業','Companies'),rows.length,t('目前名單','Current batch')),summary(t('主管優先','Manager picks'),picks.length,t('優先追問','Ask first')),summary(t('缺證據','Evidence gaps'),unresolved.length,t('未查閱或待補','Unreviewed or flagged')),summary(t('供貨衝突','Supply gaps'),blocked.length,t('試算需重談','Revisit trial terms')))
  const body=el('div','ex-body'),left=el('div','ex-left'),side=el('div','ex-side')
  box.append(stats,body);body.append(left,side)
  const heads=el('div','ex-heads')
  for(const [label,name] of [[t('主管優先追問','Manager picks'),picks.map(r=>r.g.name).join(' · ')||t('未指定','None')],[t('雷達研究首選','Radar first'),first?.g.name||t('待補證','Hold')]]){
    const col=el('div');col.append(el('small','',label),el('b','',name));heads.append(col)
  }
  left.append(heads)
  if(picks.length&&(!first||picks[0].g!==first.g))left.append(el('p','ex-alert',picks[0].g.note||t('主管與雷達順位不同，請核對原因。','Different priorities. Review the reason for the override.')))
  left.append(el('h3','',t('行動清單','Action queue')),el('p','ex-fine',t('主管指定先列，# 為雷達順位。追問不代表核准。','Manager picks lead. # shows radar order. No approval implied.')))
  for(const r of queue){
    const g=r.g, line=el('div','ex-lead'),copy=el('div')
    const s=selectSources(g,ctx.rule)[0]
    copy.append(el('b','',g.name),el('small','',g.role+' · '+decisionLabel(g,t)),el('p','',r.fit.flags.length?t('先重談試單條件','Revisit trial terms'):r.rank?why[r.reason]:s.ask))
    const detail=el('div','ex-right')
    detail.append(el('span',r.fit.flags.length?'ex-warn':'ex-fit',r.fit.label),routeButton(t('查證','Review'),()=>inspect(g)))
    line.append(el('span','ex-num','#'+String(r.position).padStart(2,'0')),copy,detail)
    left.append(line)
  }
  const dna=el('div','ex-dna')
  dna.append(el('small','',t('公司條件','COMPANY DNA')),el('h3','',p.name||t('尚未設定','Not configured')),el('p','',p.product||t('設定自己的供貨條件','Define your supply terms')))
  dna.append(el('div','ex-terms','MOQ  '+(p.moq||'—')+'　 /　'+(p.days||'—')+t(' 天',' days')+'　 /　'+mixes(t)[p.mix]),routeButton(t('編輯供貨條件','Edit company terms'),()=>go(5)))
  const signal=el('div','ex-signal')
  signal.append(el('small','',t('下一步','NEXT MOVE')),el('h3','',next?.g.name||t('先補資料','Check terms first')),el('p','',t('雷達符合且試算未衝突的首家。未核實訂單或採購意願。','First radar match with comparable trial terms. No order or intent is verified.')))
  if(blocked.length)signal.append(el('p','ex-alert',blocked[0].g.name+' · '+blocked[0].fit.label))
  if(next){
    const s=selectSources(next.g,ctx.rule)[0]
    signal.append(el('p','',evidenceLabel(s,t)+' · '+s.claim))
  }
  signal.append(routeButton(t('查看主管簡報','Meeting brief'),()=>go(3)))
  side.append(dna,signal)
  const trial=el('details')
  trial.open=!state.training
  trial.append(el('summary','',t('設定各家試單假設','Model trial terms')))
  const selector=el('select');selector.setAttribute('aria-label',t('選擇企業','Company'))
  rows.forEach(({g},i)=>selector.add(new Option(g.name,i)))
  const inputs=el('div','ex-form')
  trial.append(selector,inputs,el('p','ex-fine',t('僅此批次試算，不會寫回證據。色數按平均分配。','Batch assumptions only. Even colour split. Evidence unchanged.')))
  const redraw=()=>{
    const g=rows[selector.value].g
    inputs.replaceChildren()
    const data={}
    for(const [k,label] of [['volume',t('總件數','Units')],['colours',t('色數','Colours')],['days',t('可等天數','Days')]]){
      const l=el('label','',label);data[k]=el('input');Object.assign(data[k],{type:'number',min:1,max:999999,value:g.trial?.[k]||''});l.append(data[k]);inputs.append(l)
    }
    inputs.append(btn(t('套用假設','Apply trial'),()=>{
      for(const n of Object.values(data))if(!n.reportValidity())return
      g.trial=Object.fromEntries(Object.entries(data).map(([k,n])=>[k,n.value]))
      go(4)
    }))
  }
  selector.onchange=redraw;redraw();side.append(trial)
}
export function dna(box,ctx){
  const {state,t,go}=ctx
  const p=profile(state,t),labels=meta(t)
  header(box,ctx,'TRADE RADAR   /   '+t('公司條件','COMPANY DNA'),t('我們能承諾什麼？','What can we commit to?'),t('明確設定公司的供貨條件與核准界線。','Define supply terms and approval limits.'))
  const form=el('form','ex-dna-grid'),fields={},left=el('div','ex-left'),right=el('div','ex-side')
  box.append(form);form.append(left,right)
  const msg=el('p','ex-fine');msg.setAttribute('role','status')
  const values=()=>parse(Object.fromEntries(ruleNames.map(k=>[k,fields[k].value])))
  function fill(obj){
    for(const k of ruleNames)fields[k].value=obj[k]
    feedback()
  }
  const terms=el('div','ex-form')
  left.append(el('h3','',t('供貨輪廓','Supply profile')),terms)
  for(const k of ruleNames){
    const l=el('label','',labels[k])
    const f=el(k==='mix'?'select':'input');f.id='dna-'+k
    if(k==='mix')for(const [value,label] of Object.entries(mixes(t)))f.add(new Option(label,value))
    else if(numeric.has(k))Object.assign(f,{type:'number',min:1,max:999999})
    else f.maxLength=160
    f.required=k==='product'
    fields[k]=f;l.append(f);terms.append(l)
    if(['approval','payment','freight','samples','product'].includes(k))l.className='ex-wide'
  }
  const output=el('div','ex-dna')
  const feedback=()=>{
    try{
      const next=values(),count=ctx.rows.filter(r=>check(r.g,next,t).flags.length).length
      output.replaceChildren(el('small','',t('影響試算','IMPACT PREVIEW')),el('h3','',count+' / '+ctx.rows.length+t(' 家有供貨衝突',' supply conflicts')),el('p','',t('只試算件數、混色及交期。樣品、運費和付款政策供人工核准。','Checks volume, colours and lead time only. People approve sample, freight and payment terms.')))
    }catch{output.textContent=t('請填產品並核對數字。','Check product and quantities.')}
  }
  const actions=el('div','rd-tools')
  function use(save){
    if(!form.reportValidity())return
    try{
      const next=values()
      if(save){
        if(!confirm(t('以本次內容取代瀏覽器內已存的公司設定？共用電腦請勿儲存。','Replace your saved local company profile? Avoid shared devices.')))return
        localStorage.setItem(storage,JSON.stringify(next))
      }
      state.dna=next;go(4)
    }catch{msg.textContent=t('請核對欄位與瀏覽器儲存權限。','Check fields and storage access.')}
  }
  actions.append(btn(t('套用並看總覽','Apply & review'),()=>use(false),'nx-gold'),btn(t('存到本機並套用','Save locally & apply'),()=>use(true)))
  left.append(actions,msg)
  form.onsubmit=e=>{e.preventDefault();use(false)}
  terms.oninput=feedback
  const tools=el('div','rd-tools')
  tools.append(btn(t('載入設定','Load'),()=>{
    try{fill(parse(JSON.parse(localStorage.getItem(storage))));msg.textContent=t('已載入草稿，尚未套用。','Draft loaded. Apply to use.')}catch{msg.textContent=t('無有效設定','No valid profile')}
  }),btn(t('刪除存檔','Delete saved'),()=>{
    if(!confirm(t('刪除本機存檔？目前設定仍生效。','Delete saved copy? Active settings remain.')))return
    try{localStorage.removeItem(storage);msg.textContent=t('存檔已刪，已套用條件仍有效。','Saved copy removed. Active terms unchanged.')}catch{msg.textContent=t('無法刪除','Delete failed')}
  }),btn(t('下載公司上下文','Export context'),()=>{
    if(!form.reportValidity())return
    let value
    try{value=values()}catch{msg.textContent=t('請核對欄位。','Check fields.');return}
    const a=el('a')
    a.download='My Company Context.md'
    a.href=URL.createObjectURL(new Blob([['# Company DNA · '+t('內部草稿','Internal draft'),state.mode,...contextLines({dna:value},t).map(s=>'- '+s)].join('\n')],{type:'text/markdown;charset=utf-8'}))
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }))
  const aid=el('div','ex-signal')
  aid.append(el('small','',t('AI 協作','AI CO-WORKER')),el('h3','',t('用自己的 AI 整理公司背景','Draft with your AI')),
    el('p','',t('複製空白指令，在慣用聊天室補充去識別的公司描述。將 JSON 貼回，核對後才套用。','Copy the blank prompt, add a sanitised description in your AI chat, then paste JSON here. Review before applying.')))
  const prompt=el('textarea')
  prompt.readOnly=true;prompt.rows=4;prompt.setAttribute('aria-label','Prompt')
  prompt.value=t('將下方公司描述整理為單一 JSON。只用給定欄位，缺資料留空，勿自行承諾。','Return one JSON object using only the following keys. Leave unknown values empty. No invented promises.')+'\n'+JSON.stringify(blank())+'\n'+Object.entries(labels).map(([k,v])=>k+' = '+v).join(' / ')+'\nmix: yes | no | unknown. MOQ, units per colour and days: positive integers or empty.\n'
  const answer=el('textarea');answer.rows=3;answer.placeholder=t('貼回 JSON','Paste JSON');answer.setAttribute('aria-label',answer.placeholder)
  const status=el('p');status.setAttribute('role','status')
  aid.append(prompt,btn(t('複製指令','Copy prompt'),async()=>{try{await navigator.clipboard.writeText(prompt.value);status.textContent=t('已複製空白指令。','Blank prompt copied.')}catch{prompt.select()}}),answer,
    btn(t('載入草稿','Preview draft'),()=>{
      try{const draft=parse(JSON.parse(answer.value));if(!confirm(t('覆蓋目前表單草稿供核對？尚不套用。','Replace draft fields for review only?')))return
        fill(draft);status.textContent=t('草稿已載入，請逐欄檢查。','Review the draft before applying.')}
      catch{status.textContent=t('請檢查 JSON、產品名稱和件數。原設定未變。','Invalid JSON, product or quantities. Settings unchanged.')}
    }),status)
  right.append(output,tools,aid,el('p','ex-fine',t('預設只用於目前名單。載入其他研究時請重新確認。未自動傳送給 AI。','Applies to this batch. Reconfirm for other lists. No automatic AI sharing.')))
  fill(p)
}
