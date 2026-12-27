// The supply terms live in one place. Each desk renders one block of controls; this puts that very block beside
// the list, so there is no second copy to keep in step. It also explains what the last change did.
const names={
  au:[['#flaskRoute','Production method','生產方式'],['#flaskFirm','Firm quantity','承購量']],
  ae:[['#wallMoq','MOQ','起訂量','rolls','卷'],['#wallWidth','Width','卷寬'],['#wallFire','Fire report','防火報告']],
  de:[['#curtainSupply','Supply','供貨形式'],['#curtainMetres','Fabric MOQ','布料起訂量','m','直米'],['#curtainPieces','Finished MOQ','成品起訂量','pcs','片'],['#curtainWash','Wash report','洗滌報告']],
  us:[['#luggageSpares','Spare parts','備品'],['#luggageSize','Carry-on size','登機尺寸'],['#luggageTest','Test report','測試報告']],
  sg:[['#moq','MOQ','起訂量','pcs','件'],['#price','Ex-works price US$','出廠價 US$'],['#days','Lead time','交期','days','天'],['#audit','Factory audit','工廠稽核']],
  jp:[['#petMoq','MOQ','起訂量','pcs','件'],['#petMixed','Mixed colours','可混色']],
  uk:[['[data-umbrella-supply]','Supply','供貨方式']],
  'tools-us':[['#toolsDutyShare','Seller duty share','賣方分攤關稅'],['#toolsFx','FX TWD/USD','模擬匯率']]
}
const resets={au:'[data-flask-reset]',ae:'[data-wall-preset=standard]',de:'[data-curtain-preset=both]',us:'[data-luggage-preset=ready]',sg:'[data-example="0"]',jp:'[data-pet-reset]',uk:'[data-umbrella-supply=unsure]','tools-us':'[data-tools-reset]'}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])

let shown='', currentMarket='', known=null, base=null, change=null, last=0
export function forgetChange(){known=base=change=null}
export const termsChanged=()=>!!change?.edited.length

function read(controls,market,zh){
  return names[market].flatMap(([sel,en,cn,ue,uc])=>{
    const name=zh?cn:en, unit=zh?uc:ue
    if(market==='uk'){
      const all=[...controls.querySelectorAll(sel)], on=all.find(b=>b.getAttribute('aria-pressed')==='true')
      return [{sel,name,raw:on?.dataset.umbrellaSupply??'',options:all.map(b=>[b.dataset.umbrellaSupply,b.textContent])}]
    }
    const el=controls.querySelector(sel)
    if(!el||el.closest('[hidden]')) return []
    return [{sel,name,unit,raw:el.type==='checkbox'?el.checked:el.value,options:el.tagName==='SELECT'?[...el.options].map(o=>[o.value,o.textContent]):null}]
  })
}
function say(f,raw,zh){
  if(raw===true) return zh?'有':'yes'
  if(raw===false) return zh?'沒有':'no'
  return f.options?.find(o=>o[0]===raw)?.[1]??(raw===''?(zh?'未填':'blank'):f.unit?`${raw}${zh?' ':' '}${f.unit}`:raw)
}

// state: {market, desk, zh, applied, complete, lead:{id}|null, excluded:[], fit:{ok,of}|null, gapsOf(id), nameOf(id)}
// Returns {now, why, was}: the terms in one line, trusted HTML for what the last change did ('' when nothing changed),
// and how many companies fitted before that change (null when nothing changed).
export function renderTerms(host,state){
  const {market,desk,zh}=state, t=(en,cn)=>zh?cn:en
  if(!market||!desk){host.hidden=true;host.innerHTML='';shown='';currentMarket='';forgetChange();return {now:'',why:'',brief:''}}
  if(shown!==market+zh){
    if(currentMarket!==market) forgetChange()
    shown=market+zh
    currentMarket=market
    host.innerHTML=`<summary><b>${t('Supply terms','供貨條件')}</b><span class="terms-now"></span></summary><div class="terms-body"></div>
      <button type="button" class="terms-jump" data-terms-jump>${t('See the trial and the buyer','看試算與買家')} ↓</button>`
  }
  host.hidden=false
  const body=host.querySelector('.terms-body'), fresh=desk.querySelector('.desk-controls')
  if(fresh){
    // A remounted desk brings a new block. The handlers stay where the desk put them.
    const owner=fresh.closest('.supply').oninput?fresh.closest('.supply'):desk
    fresh.oninput=e=>owner.oninput?.(e)
    fresh.onclick=e=>owner.onclick?.(e)
    body.replaceChildren(fresh)
  }
  const controls=body.firstElementChild
  if(!controls) return {now:'',why:'',brief:''}
  const all=read(controls,market,zh)
  const line=all.map(f=>f.name+' '+say(f,f.raw,zh)).join(' · ')
  host.querySelector('.terms-now').textContent=line

  const now={raw:Object.fromEntries(all.map(f=>[f.sel,f.raw])),lead:state.lead?.id??null,out:state.excluded.join(),fit:state.fit?.ok??null}
  if(!state.applied) forgetChange()
  else if(!known) known=now
  else{
    const keys=[...new Set([...Object.keys(now.raw),...Object.keys(known.raw)])]
    const edited=keys.filter(k=>known.raw[k]!==undefined&&now.raw[k]!==undefined&&known.raw[k]!==now.raw[k])
    if(edited.length||known.out!==now.out){
      // Typing 3, 30, 300 is one change, so keep comparing with the value before the first key.
      const same=change&&Date.now()-last<1500&&edited.length===1&&change.edited.join()===edited.join()
      if(!same) base=known
      last=Date.now()
      change={edited:Object.keys(now.raw).filter(k=>base.raw[k]!==undefined&&base.raw[k]!==now.raw[k]),from:base.lead,raw:base.raw,out:base.out,fit:base.fit}
    }
    known=now
  }
  // brief leaves out what was changed, for a card where the choice itself is in view.
  const [what,then]=state.applied&&state.complete&&change?cause(state,all,t,zh):['',''], why=what+then, brief=what&&then
  // Repeat only the cause beside the buyer; that desk already names the company and the next step.
  const panel=desk.querySelector('.buyer-rehearsal')
  if(panel){
    let echo=desk.querySelector('.terms-echo')
    if(!echo){echo=document.createElement('div');echo.className='terms-echo';panel.before(echo)}
    echo.innerHTML=why?`<b>${t('Why','原因')}</b> ${why}`:''
    echo.hidden=!why
  }
  return {now:line,why,brief,was:why?change.fit:null}
}

function cause({lead,market,excluded,nameOf,gapsOf},all,t,zh){
  const stop=zh?'。':'. ', and=zh?'；':'; '
  // One plain sentence: what you changed, then what it did to the first company.
  const diff=change.edited.map(k=>{const f=all.find(x=>x.sel===k);const was=esc(say(f,change.raw[k],zh)),now=esc(say(f,f.raw,zh)),brief=was.length+now.length<(zh?16:26)
    // Two long option names in one line bury the point, so only short ones show what it was before.
    return zh?`${esc(f.name)}${brief?`從「${was}」`:''}改成「${now}」`:`${esc(f.name)}${brief?` from “${was}”`:''} to “${now}”`}).join(zh?'，':', ')
  if(market==='uk') return [diff?t('You changed ','你把')+diff+stop:'',t('Only the talk changes. The ranking stays the same.','只改變對話，排名不變。')]
  const before=change.out?change.out.split(','):[]
  const gone=excluded.filter(id=>!before.includes(id)).map(nameOf), back=before.filter(id=>!excluded.includes(id)).map(nameOf)
  const what=[diff?t('You changed ','你把')+diff:'',gone.length?t('You excluded ','你排除了 ')+esc(gone.join('、')):'',back.length?t('You restored ','你還原了 ')+esc(back.join('、')):''].filter(Boolean).join(and)
  if(!what) return ['','']
  const from=change.from&&change.from!==lead?.id?change.from:null, gaps=from?gapsOf(from):''
  return [what+stop,from?`${esc(nameOf(from))}${gaps?t(' is no longer first. ',' 不再排第一：')+esc(gaps):gone.includes(nameOf(from))?t(' is off the list',' 已離開名單'):t(' still fits, but is no longer the first to check',' 仍符合，但不再是第一家')}${zh?'。':'.'}`
    :lead?t('The first company to check stays the same.','先查的對象沒有變。'):'']
}

export function bindTerms(host,jump){
  host.addEventListener('click',e=>{ if(e.target.closest('[data-terms-jump]')) jump() })
  // Used by the steps: change one field exactly as a visitor would, or put everything back.
  return {
    set(sel,value){
      const el=host.querySelector(sel.startsWith('#')?sel:`${sel.slice(0,-1)}="${value}"]`)
      if(!sel.startsWith('#')) return el.click()
      el.value=value
      el.dispatchEvent(new Event('input',{bubbles:true}))
    },
    reset(){host.querySelector(resets[currentMarket])?.click()}
  }
}
