// Read-only presentation. No history, permissions or stored deal data.
export function caseNote(host,{stage,id,zh,identity,headline,rows,proof,action}){
  if(!host)return
  if(!proof){host.replaceChildren();return}
  let box=host.querySelector('.dg-note')
  if(!box){
    host.innerHTML=`<details class="dg-note">
      <summary><span class="dg-tab"><svg aria-hidden="true" width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 1.5h10V16L8 12.6 3 16zM5.5 5h5M5.5 8h3"/></svg><b></b></span>
      <span class="dg-now"><span></span><em></em></span><span class="dg-reveal"></span></summary>
      <div class="dg-inside"><div class="dg-lines"></div><div class="dg-evidence"><b></b><h4></h4><p></p><button type="button" class="dg-check"></button></div></div>
    </details>`
    box=host.firstElementChild
  }
  if(box.dataset.case!==id+stage)box.open=false
  box.dataset.case=id+stage
  const put=(sel,value)=>{const el=box.querySelector(sel);if(el.textContent!==value)el.textContent=value}
  put('.dg-tab b',zh?'交易摘要':'Deal brief')
  put('.dg-now span',identity)
  put('.dg-now em',headline)
  put('.dg-reveal',zh?'什麼會讓我改判？':'What could change?')
  put('.dg-evidence b',zh?'什麼證據會讓我改變判斷？':'What evidence would change my mind?')
  put('.dg-evidence h4',proof.question)
  put('.dg-evidence p',proof.answer)
  const jump=box.querySelector('.dg-check')
  jump.hidden=!action
  if(action){
    jump.textContent=action.label+' →'
    jump.onclick=()=>{
      const target=action.find()
      if(!target||target.disabled)return
      if(action.open){target.click();return}
      if(target.tagName==='SUMMARY')target.parentElement.open=true
      target.scrollIntoView({block:'center',behavior:'instant'})
      target.focus({preventScroll:true})
    }
  }
  const lines=box.querySelector('.dg-lines')
  lines.replaceChildren(...rows.filter(row=>row&&row[1]).map(([label,detail])=>{
    const row=document.createElement('div'),title=document.createElement('b'),value=document.createElement('span')
    title.textContent=label;value.textContent=detail;row.append(title,value);return row
  }))
}

// Move the viewport to the existing action, never auto-send a message or approve a term.
export function mobileGuide(resolve){
  const m=matchMedia('(max-width: 760px)')
  const box=document.createElement('div')
  box.className='dg-hint'
  box.hidden=true
  box.innerHTML='<button type="button" class="dg-seek"></button><button type="button" class="dg-hide">×</button>'
  const [seek,hide]=box.children
  let muted,frame,pending
  const visible=el=>{
    if(!el?.isConnected||!el.getClientRects().length)return false
    const r=el.getBoundingClientRect()
    return r.bottom<=innerHeight+1&&r.top>=0&&r.width>0
  }
  function draw(){
    frame=null
    const item=m.matches&&!document.querySelector('dialog[open],#eb-preview')&&
      !document.activeElement?.matches('input,select,textarea,[contenteditable=true]')&&
      (!window.visualViewport||window.visualViewport.height>=innerHeight-120)&&resolve()
    pending=item?.target
    const anchor=item?.anchor
    if(!anchor||anchor.querySelector('.dg-note[open]')){box.hidden=true;return}
    if(!pending||pending.disabled||!pending.getClientRects().length||muted===item.key||
      visible(pending)||item.also?.some(visible)||pending.getBoundingClientRect().top<0){
      box.hidden=true;return
    }
    if(box.parentElement!==anchor)anchor.append(box)
    seek.textContent=item.text+' ↓'
    hide.setAttribute('aria-label',document.documentElement.lang==='en'?'Dismiss this hint':'關閉這則提示')
    box.hidden=false
  }
  const refresh=()=>{if(!frame)frame=requestAnimationFrame(draw)}
  seek.onclick=()=>{
    const el=pending
    box.hidden=true
    if(!el?.isConnected||el.disabled)return
    el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
    el.focus({preventScroll:true})
  }
  hide.onclick=()=>{muted=resolve()?.key;box.hidden=true}
  for(const event of ['resize','scroll','pageshow','focusin','focusout','input','click','toggle','close'])window.addEventListener(event,refresh,{capture:true,passive:true})
  window.visualViewport?.addEventListener('resize',refresh)
  refresh()
  return refresh
}
// The deal desk reports different measures. Carry the unit and basis with the number.
export function metricLabel(id,value,t,desk=false){
  switch(id){
    case 'ae':return t('墊款 ','Draw ')+value
    case 'sg':return desk?t('還差 '+value+' 只',value+' short'):value
    case 'jp':return desk?t('至少做 '+value+' 件','Make at least '+value):value
    case 'de':return t('洗後 ','Washed ')+value
    case 'uk':return t('備妥 ','Ready ')+value
    case 'us':return t('售後費用 ','Service ')+value
    case 'au':return t('讓價與餘蓋 ','Cut + lids ')+value
    case 'tools-us':return t('邊際貢獻率 ','Margin ')+value
  }
}
