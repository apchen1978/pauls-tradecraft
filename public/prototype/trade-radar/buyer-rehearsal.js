// Buyer reaction rehearsal for the Japan pet-bowl trial (scripted, not live AI).
// One simulated buyer, Haruka Sato, tied to the synthetic account Pebble Paw Select (pet0).
// It only reads pet0's assumed lot limit and mixed-colour need, plus the current trial terms.
// The expression is illustrative: it never feeds scores, evidence, intent, handoffs or exports.
import {petRoutes} from './pet-routes.js'
import {conversation} from './buyer-dialogue.js?v=1'

const ACCOUNT='pet0'
// Portraits by Codex (2026-12-22): sato-{neutral,skeptical,open}-{480,800}.webp, loaded only inside the Japan bowl desk.
const PORTRAIT_READY=true
const rehearsal={active:false,mood:null,terms:'',picks:[],restarted:false}
let view=null

export function clearRehearsal(){Object.assign(rehearsal,{active:false,mood:null,terms:'',picks:[],restarted:false})}

const route=()=>petRoutes.find(r=>r.buyer===ACCOUNT)

// Pure: what Sato's reaction is for the given terms. Numbers come from pet-routes.js, never hard-coded.
export function petBuyerReaction(moq,mixed,excluded=[]){
  const r=route()
  if(!r) return {state:'missing'}
  if(excluded.includes(ACCOUNT)) return {state:'excluded',route:r}
  if(!Number.isInteger(moq)||moq<1||moq>1000000) return {state:'invalid',route:r}
  const gaps=[...(moq>r.qty?['moq']:[]),...(r.mixed&&!mixed?['mix']:[])]
  return {state:gaps.length?'skeptical':'open',gaps,route:r,moq,mixed:Boolean(mixed)}
}

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])

function copy(zh){
  const t=(en,cn)=>zh?cn:en
  return {
    t,
    title:t('Buyer reaction rehearsal','買方反應預演'),
    tag:t('Simulated buyer · Scripted reaction','模擬買家・預寫反應'),
    name:t('Haruka Sato','佐藤 遥'),
    altName:t('佐藤 遥','Haruka Sato'),
    role:t('Category buyer · Pet boutique, Tokyo','東京 · 寵物選物店品類買手'),
    authority:t('Can propose an order. Final approval: unverified.','可提案；最終核准權待查。'),
    intro:t('Before you quote, rehearse what this buyer is likely to ask first under the trial terms above.','報價前，先用上方試算條件，預演這位買手可能先問什麼。'),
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
  }
}

function lines(re,zh){
  const {t}=copy(zh)
  const q=re.route.qty
  const check=[], unknown=[]
  if(re.state==='open'){
    check.push(t('Check the per-colour minimum and restock cycle with the factory before sending samples.','先向工廠確認每色最低量與補貨週期，再決定是否寄樣。'))
  }
  if(re.gaps?.includes('moq')){
    check.push(t('Ask the factory whether split shipments are possible and at what cost. Do not promise the buyer a split until it is confirmed.','先問工廠能否分批出貨、是否另計費用；確認前不對買方承諾拆批。'))
    unknown.push(t('Whether the factory can split the lot (to check)','工廠能否拆批（待核）'))
  }
  if(re.gaps?.includes('mix')){
    check.push(t('Ask the factory for its single-colour minimum and work out how many units a two-colour trial needs before replying.','先問工廠單色最低量，算出兩色試賣需要幾件，再回覆買方。'))
  }
  unknown.push(
    t('Minimum per colour (to check)','每色最低量（待核）'),
    t('Who gives final approval (unverified)','最終核准權（待查）'),
    t('Actual buying intent (unknown; a rehearsal is not an order)','實際採購意願（未知；預演不代表會下單）')
  )
  const basis=[
    [t('Channel assumption','通路假設'),t(`First lot up to about ${q} units${re.route.mixed?', mixed colours needed':''} (synthetic, unverified)`,`首批上限約 ${q} 件${re.route.mixed?'、需可混色':''}（合成假設，未核實）`)],
    [t('Known clue','已知線索'),t(...re.route.observation)]
  ]
  return {check,unknown,basis}
}

function portrait(mood,c){
  if(PORTRAIT_READY){
    const f=`sato-${mood}`
    return `<img class="rh-photo" src="${f}-480.webp" srcset="${f}-480.webp 480w, ${f}-800.webp 800w" sizes="112px" width="480" height="480" loading="lazy" decoding="async" alt="">`
  }
  return `<div class="rh-photo rh-placeholder" aria-hidden="true"><span>${c.zhInitials}</span><small>${esc(c.placeholder)}</small></div>`
}

function turnHtml(turn,latest,c){
  const text=turn.text.map(p=>`<p>${esc(c.t(...p))}</p>`).join('')
  if(turn.who==='you') return `<li class="rh-you"><b>${esc(c.you)}</b>${text}</li>`
  const said=`<b>${esc(c.name)}</b> <small>${esc(c.mood[turn.mood])}</small>${text}`
  // Her newest line carries a small portrait, so the expression stays in view on a phone.
  if(!latest) return `<li class="rh-said">${said}</li>`
  return `<li class="rh-line" tabindex="-1"><img class="rh-face" src="sato-${turn.mood}-480.webp" width="44" height="44" alt=""><div>${said}</div></li>`
}

// Renders into host. ctx: {zh, moq, mixed, excluded, best, conflictHref}
export function renderRehearsal(host,ctx,byClick=false){
  if(!host) return
  view={host,ctx}
  const c={...copy(ctx.zh),zhInitials:ctx.zh?'佐藤':'HS'}
  const {t}=c
  const re=petBuyerReaction(ctx.moq,ctx.mixed,ctx.excluded)
  if(re.state==='missing'){host.hidden=true;host.innerHTML='';return}
  host.hidden=false
  if(re.state==='excluded') clearRehearsal()
  const live=rehearsal.active&&(re.state==='open'||re.state==='skeptical')
  // New terms mean a new conversation; a language switch keeps it.
  const terms=live?`${re.moq}|${re.mixed}`:''
  if(rehearsal.terms!==terms){
    rehearsal.restarted=Boolean(live&&rehearsal.picks.length)
    rehearsal.terms=terms
    rehearsal.picks=[]
  }
  const talk=live?conversation({gaps:re.gaps,moq:re.moq,limit:re.route.qty},rehearsal.picks):null
  const mood=talk?.mood??'neutral'
  // Read her line aloud when the terms changed; after a click, focus moves there instead.
  const say=host.ownerDocument.getElementById('petRehearsalLive')
  if(say) say.textContent=talk&&!byClick?`${c.mood[mood]}. ${talk.turns.at(-1).text.map(p=>t(...p)).join(' ')}`:''
  const swap=rehearsal.mood&&rehearsal.mood!==mood
  rehearsal.mood=mood
  const account=`<span class="rh-account">Pebble Paw Select</span>`
  let body=''
  if(re.state==='excluded'){
    body=`<p class="rh-note">${t('Pebble Paw Select is excluded, so the rehearsal is paused. Restore it from Excluded to rehearse again.','Pebble Paw Select 已被排除，預演暫停。從排除名單還原後可重新預演。')}</p>`
  }else if(!rehearsal.active){
    body=`<p class="rh-intro">${esc(c.intro)}</p><button type="button" class="rh-start" data-rh="start">${esc(c.start)}</button>`
  }else if(re.state==='invalid'){
    body=`<p class="rh-note">${t('Enter a valid factory MOQ (1 to 1,000,000) to continue the rehearsal.','請先輸入有效的工廠最低訂量（1 到 1,000,000），預演暫停。')}</p>
      <div class="rh-actions"><button type="button" data-rh="neutral">${esc(c.neutral)}</button></div>`
  }else{
    const L=lines(re,ctx.zh)
    const other=ctx.best&&ctx.best.buyer!==ACCOUNT
      ?`<p class="rh-compare">${t(`Still comparing Pebble Paw Select (pet boutique). Under these terms the radar’s first check is ${esc(ctx.best.company)}; this rehearsal does not speak for that company.`,`對照對象仍是 Pebble Paw Select（寵物選物店）。目前條件下，雷達優先查證的是 ${esc(ctx.best.company)}；本預演不代表那家公司。`)}</p>`
      :!ctx.best?`<p class="rh-compare">${t('Still comparing Pebble Paw Select (pet boutique). No route fits these terms yet.','對照對象仍是 Pebble Paw Select（寵物選物店）。目前條件下沒有符合的通路。')}</p>`:''
    body=`${other}
      ${rehearsal.restarted?`<p class="rh-changed">${esc(c.changed)}</p>`:''}
      <ol class="rh-talk">${talk.turns.map((turn,i)=>turnHtml(turn,i===talk.turns.length-1,c)).join('')}</ol>
      ${talk.done?`<div class="rh-after"><b>${esc(c.after)}</b><ul>${[...talk.follow.map(p=>t(...p)),...L.check].map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>`
        :`<div class="rh-replies" role="group" aria-label="${esc(c.choose)}"><b>${esc(c.choose)}</b>${Object.entries(talk.options).map(([id,p])=>`<button type="button" data-rh="reply" data-rh-reply="${id}">${esc(t(...p))}</button>`).join('')}</div>`}
      <details class="rh-notes"><summary>${esc(c.notes)}</summary>
      <div class="rh-grid">
        <div><b>${esc(c.basis)}</b><ul>${L.basis.map(([k,v])=>`<li><em>${esc(k)}</em>${esc(v)}</li>`).join('')}</ul></div>
        <div><b>${esc(c.next)}</b><p>${L.check.map(esc).join(' ')}</p></div>
        <div><b>${esc(c.open)}</b><p>${L.unknown.map(esc).join(ctx.zh?'、':'; ')}</p></div>
      </div>
      <p class="rh-handoff">${t('Brief research with “Prepare AI brief” below, or see the ','交辦查證用下方「產生 AI 查證任務」，或看')}<a href="${esc(ctx.conflictHref)}">${t('bowl MOQ conflict handoff','水碗起訂量衝突交接單')}</a>${t('.','。')}</p></details>
      <div class="rh-actions"><button type="button" data-rh="neutral">${esc(c.neutral)}</button>${rehearsal.picks.length?`<button type="button" data-rh="start">${esc(c.retry)}</button>`:''}</div>`
  }
  host.innerHTML=`<div class="rh-head"><h3 id="petRehearsalTitle">${esc(c.title)}</h3><span class="rh-tag">${esc(c.tag)}</span></div>
    <div class="rh-who${swap?' rh-swap':''}" data-mood="${mood}">
      ${portrait(mood,c)}
      <div class="rh-id"><b>${esc(c.name)}</b> <span class="rh-alt" lang="${ctx.zh?'en':'ja'}">${esc(c.altName)}</span>
        <small>${esc(c.role)} · ${account}</small>
        <small>${esc(c.authority)}</small>
        <span class="rh-mood" role="status">${esc(c.mood[mood])}</span></div>
    </div>
    <div class="rh-body">${body}</div>
    <p class="rh-fine">${esc(c.fine)}</p>`
}

// Click handling for the rehearsal buttons; true when handled. Only this panel redraws, so the trial
// results, the ranking and an open research brief stay exactly as they were.
export function rehearsalClick(target){
  const b=target.closest?.('[data-rh]')
  if(!b||!view) return false
  const action=b.dataset.rh
  rehearsal.restarted=false
  if(action==='reply') rehearsal.picks=[...rehearsal.picks,b.dataset.rhReply]
  else{rehearsal.active=action==='start';rehearsal.picks=[]}
  renderRehearsal(view.host,view.ctx,true)
  // Move to what she just said; after "back to neutral", to the start button.
  const next=view.host.querySelector(action==='neutral'?'.rh-start':'.rh-line')
  next?.focus({preventScroll:true})
  next?.scrollIntoView({block:'nearest'})
  return true
}
