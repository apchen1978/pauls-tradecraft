// Company panel in four tabs. All four panes stay in the page, so switching a tab never drops a tick or a
// draft, and printing can read every part. Only the panel itself scrolls; each tab remembers its position.
export const TABS=['overview','evidence','qualification','contact']
const names={overview:['Overview','總覽'],evidence:['Evidence','證據'],qualification:['Qualification','查核'],contact:['Contact','聯絡']}

let company=null, tab='overview', places={}, folds={}

// foot: optional markup kept in reach at the bottom, on every tab.
export function renderDossier(panel,id,head,panes,zh,foot=''){
  const same=company===id
  if(!same){company=id;tab='overview';places={};folds={}}
  else if(panel.querySelector('.dossier-head')) places[tab]=panel.scrollTop
  const name=k=>names[k][zh?1:0]
  panel.innerHTML=`<div class="dossier-head">${head}
    <div class="dossier-tabs" role="tablist" aria-label="${zh?'企業資料':'Company details'}">${TABS.map(k=>
      `<button type="button" role="tab" id="tab-${k}" data-dossier="${k}" aria-controls="pane-${k}">${name(k)}</button>`).join('')}</div></div>
    ${TABS.map(k=>`<section role="tabpanel" id="pane-${k}" aria-labelledby="tab-${k}" tabindex="0">${panes[k]}</section>`).join('')}${foot?`<div class="dossier-foot">${foot}</div>`:''}`
  for(const d of panel.querySelectorAll('details[data-fold]')){
    d.open=!!folds[d.dataset.fold]
    d.ontoggle=()=>{folds[d.dataset.fold]=d.open}
  }
  show(panel)
}

function show(panel){
  for(const k of TABS){
    const b=panel.querySelector('#tab-'+k), on=k===tab
    b.setAttribute('aria-selected',String(on))
    b.tabIndex=on?0:-1
    panel.querySelector('#pane-'+k).hidden=!on
  }
  panel.scrollTop=places[tab]??0
}

export function openTab(panel,next){
  if(!TABS.includes(next)||!panel.querySelector('.dossier-tabs')) return
  if(next!==tab){places[tab]=panel.scrollTop;tab=next;show(panel)}
}

// A company opened from the list always starts at Overview, even when it is the one already shown.
export function resetDossier(){company=null}

export function bindDossier(panel){
  panel.addEventListener('click',e=>{
    const b=e.target.closest('[data-dossier]')
    if(b) openTab(panel,b.dataset.dossier)
  })
  panel.addEventListener('keydown',e=>{
    if(!e.target.matches?.('[data-dossier]')) return
    const i=TABS.indexOf(e.target.dataset.dossier)
    const next={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[e.key]
    if(next===undefined) return
    e.preventDefault()
    openTab(panel,TABS[next])
    panel.querySelector('#tab-'+TABS[next]).focus({preventScroll:true})
  })
}
