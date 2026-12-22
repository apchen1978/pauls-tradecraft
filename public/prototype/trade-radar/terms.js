// Supply terms beside the list: a remote control for the one or two fields that move each market most.
// It owns no terms and no arithmetic. Every edit goes to the field on the trial desk below, so there is one
// state and one calculation. It also explains, in place, who to check first, what caused it and what is next.
const fields={
  ae:[['#wallWidth','Roll width','卷寬'],['#wallFire','Fire report','防火報告']],
  de:[['#curtainSupply','Supply','供貨形式'],['#curtainWash','Wash report','洗滌報告']],
  us:[['#luggageSpares','Spare parts','備品'],['#luggageTest','Wheel and handle test','輪子和拉桿測試']],
  sg:[['#moq','MOQ','起訂量'],['#days','Days to ex-works','出廠天數']],
  jp:[['#petMoq','MOQ','起訂量'],['#petMixed','Mixed colours','可混色']],
  uk:[['[data-umbrella-supply]','Supply','供貨方式']]
}
const resets={ae:'[data-wall-preset=standard]',de:'[data-curtain-preset=both]',us:'[data-luggage-preset=ready]',sg:'.supply [data-example="0"]',jp:'[data-pet-reset]',uk:'[data-umbrella-supply=unsure]'}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const ownText=label=>[...label.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()

let shown='', known=null, base=null, change=null, last=0

// Every control on the desk, short names first, so an edit made there is explained here too.
function read(desk,market,zh){
  const list=fields[market].map(([sel,en,cn])=>({sel,name:zh?cn:en}))
  if(market==='uk'){
    const all=[...desk.querySelectorAll(list[0].sel)]
    const on=all.find(b=>b.getAttribute('aria-pressed')==='true')
    return [{...list[0],raw:on?.dataset.umbrellaSupply??'',options:all.map(b=>[b.dataset.umbrellaSupply,b.textContent])}]
  }
  const named=new Map(list.map(f=>[f.sel,f.name]))
  return [...desk.querySelectorAll('.inputs input,.inputs select')].map(el=>{
    const sel='#'+el.id, options=el.tagName==='SELECT'?[...el.options].map(o=>[o.value,o.textContent]):null
    return {sel,name:named.get(sel)??ownText(el.closest('label')),raw:el.type==='checkbox'?el.checked:el.value,options}
  })
}
function say(f,raw,zh){
  if(raw===true) return zh?'有':'yes'
  if(raw===false) return zh?'沒有':'no'
  return f.options?.find(o=>o[0]===raw)?.[1]??(raw===''?(zh?'未填':'blank'):raw)
}

export const termsChanged=()=>!!change?.edited.length
export function forgetChange(){known=base=change=null}

// state: {market, desk, zh, applied, complete, lead:{id,name,next}|null, excluded:[], gapsOf(id), nameOf(id)}
export function renderTerms(host,state){
  const {market,desk,zh}=state, t=(en,cn)=>zh?cn:en
  if(!market||!desk){host.hidden=true;host.innerHTML='';shown='';forgetChange();return}
  host.hidden=false
  const all=read(desk,market,zh), quick=fields[market].map(([sel])=>all.find(f=>f.sel===sel)).filter(Boolean)
  const key=market+zh
  if(shown!==key){
    if(!shown.startsWith(market)) forgetChange()
    shown=key
    const open=host.open
    host.innerHTML=`<summary><b>${t('Supply terms','供貨條件')}</b><span class="terms-now"></span></summary>
      <div class="terms-body">${quick.map((f,i)=>`<label class="${typeof f.raw==='boolean'?'check':''}">${f.options?
        `${esc(f.name)}<select data-term="${i}">${f.options.map(([v,n])=>`<option value="${esc(v)}">${esc(n)}</option>`).join('')}</select>`:
        typeof f.raw==='boolean'?`<input type="checkbox" data-term="${i}">${esc(f.name)}`:
        `${esc(f.name)}<input type="number" min="1" step="1" inputmode="numeric" data-term="${i}">`}</label>`).join('')}
      <div class="terms-links"><button type="button" data-terms-reset>${t('Reset','還原預設')}</button><button type="button" data-terms-jump>${t('All terms and buyer','完整條件與買家')} ↓</button></div></div>
      <div class="terms-result" role="status"></div>`
    host.open=open
  }
  for(const [i,f] of quick.entries()){
    const el=host.querySelector(`[data-term="${i}"]`)
    if(el.type==='checkbox') el.checked=f.raw
    else if(document.activeElement!==el&&el.value!==f.raw) el.value=f.raw
  }
  host.querySelector('.terms-now').textContent=quick.map(f=>f.name+' '+say(f,f.raw,zh)).join(' · ')

  const now={raw:Object.fromEntries(all.map(f=>[f.sel,f.raw])),lead:state.lead?.id??null,out:state.excluded.join()}
  if(!state.applied) forgetChange()
  else if(!known) known=now
  else{
    const edited=Object.keys(now.raw).filter(k=>known.raw[k]!==undefined&&known.raw[k]!==now.raw[k])
    if(edited.length||known.out!==now.out){
      // Typing 3, 30, 300 is one change, so keep comparing with the value before the first key.
      const same=change&&Date.now()-last<1500&&edited.length===1&&change.edited.join()===edited.join()
      if(!same) base=known
      last=Date.now()
      change={edited:Object.keys(now.raw).filter(k=>base.raw[k]!==now.raw[k]),from:base.lead,raw:base.raw,out:base.out}
    }
    known=now
  }
  const {html,why}=result(state,all,t,zh)
  const box=host.querySelector('.terms-result')
  if(box.innerHTML!==html) box.innerHTML=html
  // Beside the full form only the cause is repeated; that desk already names the company and the next step.
  const panel=desk.querySelector('.buyer-rehearsal')
  if(panel){
    let echo=desk.querySelector('.terms-echo')
    if(!echo){echo=document.createElement('div');echo.className='terms-result terms-echo';panel.before(echo)}
    const cause=change&&why?`<p><b>${t('Why','原因')}</b> ${why}</p>`:''
    if(echo.innerHTML!==cause) echo.innerHTML=cause
    echo.hidden=!cause
  }
}

function result(state,all,t,zh){
  const {lead,market}=state
  if(!state.applied) return {html:`<p>${t('Your search or saved list does not use these terms. Choose the product above to apply them.','目前的搜尋或儲存名單沒有套用這組條件。點上方產品即可套用。')}</p>`}
  if(!state.complete) return {html:`<p><b>${t('Hold for now.','先暫緩。')}</b> ${t('Fill in the missing number to see who to check first.','補上空白的數字，才知道先查誰。')}</p>`}
  const line=(k,v)=>`<dt>${k}</dt><dd>${v}</dd>`
  const who=lead?`<b>${esc(lead.name)}</b>`:`<b>${t('Nobody yet. It is fine to hold.','目前沒有合適的對象，可以先暫緩。')}</b>`
  let why=''
  if(market==='uk') why=t('This choice only changes the conversation below. The ranking stays the same.','這組選項只改變下方對話，排名不變。')
  else if(change){
    const diff=change.edited.map(k=>{const f=all.find(x=>x.sel===k);return `${esc(f.name)} ${esc(say(f,change.raw[k],zh))} → ${esc(say(f,f.raw,zh))}`}).join(zh?'；':'; ')
    const now=state.excluded, before=change.out?change.out.split(','):[]
    const gone=now.filter(id=>!before.includes(id)).map(state.nameOf), back=before.filter(id=>!now.includes(id)).map(state.nameOf)
    const cause=[diff,gone.length?t('You excluded ','你排除了 ')+esc(gone.join('、')):'',back.length?t('You restored ','你還原了 ')+esc(back.join('、')):''].filter(Boolean).join(zh?'；':'; ')
    const from=change.from&&change.from!==lead?.id?change.from:null, gaps=from?state.gapsOf(from):''
    if(cause) why=cause+(zh?'。':'. ')+(from?`${esc(state.nameOf(from))}${gaps?(zh?'：':': ')+esc(gaps):gone.includes(state.nameOf(from))?t(' is off the list',' 已離開名單'):t(' still fits, but is no longer the first to check',' 仍符合，但不再是第一家')}${zh?'。':'.'}`
      :lead?t('The first company to check stays the same.','先查的對象沒有變。'):'')
  }
  if(!why&&lead) why=t('Fits every term you set.','符合你設定的每一項條件。')
  const next=lead?esc(lead.next):t('Change one term, or keep the lead and wait. Do not quote yet.','改一項條件，或先留著線索。暫時不要報價。')
  return {why,html:`<dl>${line(t('Check first','先查誰'),who)}${why?line(t('Why','原因'),why):''}${line(t('Next','下一步'),next)}</dl>
    <small>${t('Trial assumptions, not confirmed by any buyer.','試算假設，未經買方確認。')}</small>`}
}

export function bindTerms(host,deskOf,jump){
  const market=()=>shown.slice(0,2)
  // Used by the step guide: set one quick field exactly as a visitor would, or put everything back.
  const api={
    set(i,value){const el=host.querySelector(`[data-term="${i}"]`);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))},
    reset(){deskOf()?.querySelector(resets[market()])?.click()}
  }
  host.addEventListener('input',e=>{
    const i=e.target.dataset.term, desk=deskOf()
    if(i===undefined||!desk) return
    e.stopPropagation()
    const [sel]=fields[market()][i]
    if(market()==='uk'){desk.querySelector(`[data-umbrella-supply="${e.target.value}"]`).click();return}
    const source=desk.querySelector(sel)
    if(source.type==='checkbox') source.checked=e.target.checked
    else source.value=e.target.value
    source.dispatchEvent(new Event('input',{bubbles:true}))
  })
  host.addEventListener('click',e=>{
    if(e.target.closest('[data-terms-jump]')) return jump()
    const b=e.target.closest('[data-terms-reset]')
    if(!b) return
    api.reset()
    host.querySelector('[data-terms-reset]').focus({preventScroll:true})
  })
  return api
}
