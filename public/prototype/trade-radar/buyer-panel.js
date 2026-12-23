// Shared "buyer reaction rehearsal" panel. Each simulated buyer brings a profile; the panel owns the state,
// the conversation, the keyboard focus and the portrait. Scripted, not live AI. The expression is
// illustrative: it never feeds scores, evidence, intent, handoffs or exports.
//
// profile: {
//   titleId, liveId, portrait (file prefix), portraitReady, account, altLang(zh),
//   text(t)            name, altName, role, authority, intro, initials
//   react(ctx)         {state:'open'|'skeptical'|'invalid'|'excluded'|'missing', terms, ...}
//   talk(re,picks)     result of runScript
//   notes(re,t)        {basis:[[label,text]], check:[], unknown:[]}
//   door               key in doors.js: the sum and the link shown once the talk is over
//   compare(ctx,t), excluded(t), invalid(t)   plain text; handoff(ctx,t) trusted HTML
// }
import {renderDoor} from './doors.js?v=1'

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])

const shared=t=>({
  title:t('Buyer reaction rehearsal','買方反應預演'),
  tag:t('Simulated buyer · Scripted reaction','模擬買家・預寫反應'),
  start:t('Rehearse with current terms','用目前條件預演'),
  retry:t('Start over','重新談一次'),
  you:t('You','你'),
  choose:t('How would you reply?','你會怎麼回？'),
  changed:t('The terms changed, so the conversation starts again.','條件改了，對話從頭開始。'),
  after:t('After this conversation','談完之後，要處理的事'),
  notes:t('AI basis · Next check · Still unconfirmed','AI 依據・主管下一問・仍未確認'),
  neutral:t('Back to neutral','回到中性'),
  mood:{neutral:t('Expression: listening','神情：專注聆聽'),skeptical:t('Expression: politely doubtful','神情：禮貌存疑'),open:t('Expression: open to talk','神情：願意多談')},
  placeholder:t('Portrait placeholder · Art pending','肖像佔位 · 待出圖'),
  basis:t('AI basis','AI 依據'),
  next:t('Manager’s next check','主管下一問'),
  open:t('Still unconfirmed','仍未確認'),
  fine:t('Scripted lines for practice. Not live AI, not an emotion prediction, and not used in scoring or handoffs.','預寫台詞，供練習用；不是即時 AI，也不是情緒預測，不列入評分或交接。')
})

export function createBuyerPanel(profile){
  const blank=()=>({active:false,mood:null,terms:'',picks:[],restarted:false})
  let state=blank(), view=null

  function clear(){state=blank()}

  function photo(mood,c){
    if(profile.portraitReady){
      const f=`${profile.portrait}-${mood}`
      return `<img class="rh-photo" src="${f}-480.webp" srcset="${f}-480.webp 480w, ${f}-800.webp 800w" sizes="112px" width="480" height="480" loading="lazy" decoding="async" alt="">`
    }
    return `<div class="rh-photo rh-placeholder" aria-hidden="true"><span>${esc(c.initials)}</span><small>${esc(c.placeholder)}</small></div>`
  }

  function turnHtml(turn,latest,c,t){
    const text=turn.text.map(p=>`<p>${esc(t(...p))}</p>`).join('')
    if(turn.who==='you') return `<li class="rh-you"><b>${esc(c.you)}</b>${text}</li>`
    const said=`<b>${esc(c.name)}</b> <small>${esc(c.mood[turn.mood])}</small>${text}`
    // The newest line carries a small portrait, so the expression stays in view on a phone.
    if(!latest) return `<li class="rh-said">${said}</li>`
    if(!profile.portraitReady) return `<li class="rh-line rh-faceless" tabindex="-1"><div>${said}</div></li>`
    return `<li class="rh-line" tabindex="-1"><img class="rh-face" src="${profile.portrait}-${turn.mood}-480.webp" width="44" height="44" alt=""><div>${said}</div></li>`
  }

  function render(host,ctx,byClick=false){
    if(!host) return
    view={host,ctx}
    const t=(en,cn)=>ctx.zh?cn:en
    const c={...shared(t),...profile.text(t)}
    const re=profile.react(ctx)
    if(re.state==='missing'){host.hidden=true;host.innerHTML='';return}
    host.hidden=false
    if(re.state==='excluded') clear()
    const live=state.active&&(re.state==='open'||re.state==='skeptical')
    // New terms mean a new conversation; a language switch keeps it.
    const terms=live?re.terms:''
    if(state.terms!==terms){
      state.restarted=Boolean(live&&state.picks.length)
      state.terms=terms
      state.picks=[]
    }
    const talk=live?profile.talk(re,state.picks):null
    const mood=talk?.mood??'neutral'
    // Read the line aloud when the terms changed; after a click, focus moves there instead.
    const say=host.ownerDocument.getElementById(profile.liveId)
    if(say) say.textContent=talk&&!byClick?`${c.mood[mood]}. ${talk.turns.at(-1).text.map(p=>t(...p)).join(' ')}`:''
    const swap=state.mood&&state.mood!==mood
    state.mood=mood
    let body=''
    if(re.state==='excluded'){
      body=`<p class="rh-note">${esc(profile.excluded(t))}</p>`
    }else if(!state.active){
      body=`<p class="rh-intro">${esc(c.intro)}</p><button type="button" class="rh-start" data-rh="start">${esc(c.start)}</button>`
    }else if(re.state==='invalid'){
      body=`<p class="rh-note">${esc(profile.invalid(t))}</p>
        <div class="rh-actions"><button type="button" data-rh="neutral">${esc(c.neutral)}</button></div>`
    }else{
      const L=profile.notes(re,t), other=profile.compare(ctx,t)
      body=`${other?`<p class="rh-compare">${esc(other)}</p>`:''}
        ${state.restarted?`<p class="rh-changed">${esc(c.changed)}</p>`:''}
        <ol class="rh-talk">${talk.turns.map((turn,i)=>turnHtml(turn,i===talk.turns.length-1,c,t)).join('')}</ol>
        ${talk.done?`<div class="rh-after"><b>${esc(c.after)}</b><ul>${[...talk.follow.map(p=>t(...p)),...L.check].map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>${profile.door?'<div class="rh-door"></div>':''}`
          :`<div class="rh-replies" role="group" aria-label="${esc(c.choose)}"><b>${esc(c.choose)}</b>${Object.entries(talk.options).map(([id,p])=>`<button type="button" data-rh="reply" data-rh-reply="${id}">${esc(t(...p))}</button>`).join('')}</div>`}
        <details class="rh-notes"><summary>${esc(c.notes)}</summary>
        <div class="rh-grid">
          <div><b>${esc(c.basis)}</b><ul>${L.basis.map(([k,v])=>`<li><em>${esc(k)}</em>${esc(v)}</li>`).join('')}</ul></div>
          <div><b>${esc(c.next)}</b><p>${L.check.map(esc).join(' ')}</p></div>
          <div><b>${esc(c.open)}</b><p>${L.unknown.map(esc).join(ctx.zh?'、':'; ')}</p></div>
        </div>
        <p class="rh-handoff">${profile.handoff(ctx,t)}</p></details>
        <div class="rh-actions"><button type="button" data-rh="neutral">${esc(c.neutral)}</button>${state.picks.length?`<button type="button" data-rh="start">${esc(c.retry)}</button>`:''}</div>`
    }
    host.innerHTML=`<div class="rh-head"><h3 id="${profile.titleId}">${esc(c.title)}</h3><span class="rh-tag">${esc(c.tag)}</span></div>
      <div class="rh-who${swap?' rh-swap':''}" data-mood="${mood}">
        ${photo(mood,c)}
        <div class="rh-id"><b>${esc(c.name)}</b>${c.altName?` <span class="rh-alt" lang="${profile.altLang(ctx.zh)}">${esc(c.altName)}</span>`:''}
          <small>${esc(c.role)} · <span class="rh-account">${esc(profile.account)}</span></small>
          <small>${esc(c.authority)}</small>
          <span class="rh-mood" role="status">${esc(c.mood[mood])}</span></div>
      </div>
      <div class="rh-body">${body}</div>
      <p class="rh-fine">${esc(c.fine)}</p>`
    const door=host.querySelector('.rh-door')
    if(door) renderDoor(door,profile.door,re,ctx.zh)
  }

  // True when handled. Only this panel redraws, so the trial results, the ranking and an open research
  // brief stay exactly as they were.
  function click(target){
    const b=target.closest?.('[data-rh]')
    if(!b||!view) return false
    const action=b.dataset.rh
    state.restarted=false
    if(action==='reply') state.picks=[...state.picks,b.dataset.rhReply]
    else{state.active=action==='start';state.picks=[]}
    render(view.host,view.ctx,true)
    // Move to what was just said; after "back to neutral", to the start button.
    const next=view.host.querySelector(action==='neutral'?'.rh-start':'.rh-line')
    next?.focus({preventScroll:true})
    next?.scrollIntoView({block:'nearest'})
    return true
  }

  return {clear,render,click}
}
