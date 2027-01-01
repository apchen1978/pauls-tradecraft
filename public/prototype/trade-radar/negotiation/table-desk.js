import {storyLinks} from "../object-stories.js"
import {objects,initial,decision} from './table-model.js'
import {readDeal,remember,openBuyer,message} from './table-link.js'

// Keep the supplied trial separate from the larger desk's independent A/B presets.
export function tableDesk(id,zh,full){
  const t=(z,e)=>zh?z:e
  const obj=objects.find(o=>o.id===id)
  if(!obj)return
  const room=document.createElement('dialog')
  room.className='dx-room object-room'
  room.setAttribute('aria-labelledby','ot-title')
  document.body.append(room)
  let deal=readDeal(id),next=null,stop,state=''
  const $=s=>room.querySelector(s)
  const {home,story}=storyLinks(obj,zh)
  const render=()=>{
    const {start,now,before}=deal
    const d=decision(id,now,t), prev=decision(id,before||start,t)
    const compare=next&&decision(id,next,t)
    const tile=(label,x)=>`<section><small>${label}</small><strong>${x.metric}</strong><p>${x.line}</p></section>`
    room.innerHTML=`<header><span>TRADE<span>RADAR</span>　 /　 THE DEAL MEMORY</span><button data-ot-exit>${t('關閉','Close')} ×</button></header>
      <div class="ot-grid"><div>
      <small>${t(obj.region+' · '+obj.zh,obj.market+' · '+obj.en)}　／　${t('首頁示範 · 未核准','Homepage demo · Unapproved')}</small>
      <h2 id="ot-title">${d.title}</h2><p>${d.intro}</p>
      ${d.fields.map(([label,options],i)=>`<fieldset><legend>${label}</legend>${options.map((v,j)=>`<button data-ot-k="${i}-${j}" aria-pressed="${j===now[i]}">${v}</button>`).join('')}</fieldset>`).join('')}
      <div class="ot-pair" aria-live="polite">${tile(compare?t('目前','Current'):before?t('前案','Before'):t('原始示範','Baseline'),compare?d:prev)}
        ${tile(compare?t('待議提案','Proposal'):t('我的試算','My trial'),compare||d)}</div>
      <p class="ot-note">${(compare||d).note}</p>
      ${compare?`<button class="ot-gold" data-ot-apply>${t('採用並重算','Apply and recalculate')}</button><button data-ot-keep>${t('保留原案','Keep original')}</button>`:''}
      </div><aside>
      <img src="${obj.face}-neutral-800.webp" alt=""><small>THE BUYER’S NEXT QUESTION</small>
      <h3>${obj.buyer}</h3><blockquote lang="en">“${d.ask.en}”</blockquote>
      ${zh?`<p>${d.ask.zh}</p>`:''}
      <button class="ot-gold" data-ot-go>${t('帶這組條件去 Well Said','Negotiate in Well Said')} ↗</button>
      <p role="status">${message(state,t)}</p><p>${t('只傳示範選項。可從私人教練送回另一案，核對後再採用。','Only demo choices travel. Return an alternative from your coach and compare before applying.')}</p>
      </aside></div>
      <footer><a href="${home}">← ${t('回物件誌','Back to collection')}</a>
      <a href="${story}">${t('看美學故事','See the story')} ↗</a>
      <button data-ot-reset>${t('重設試算','Reset trial')}</button>
      <button data-ot-full>${t('另看完整獨立案例','Open separate full case')} →</button></footer>`
    $('[data-ot-go]').onclick=()=>{
      stop?.()
      stop=openBuyer(id,deal.now,t('zh','en'),(s,k)=>{
        state=s
        if(k){next=k;render();$('[data-ot-apply]').focus()}
        else $('[role=status]').textContent=message(s,t)
      })
    }
    room.querySelectorAll('[data-ot-k]').forEach(btn=>btn.onclick=()=>{
      const [i,j]=btn.dataset.otK.split('-').map(Number)
      if(now[i]===j)return
      change(now.map((v,n)=>i===n?j:v))
      $('[data-ot-k="'+i+'-'+j+'"]').focus({preventScroll:true})
    })
    if(next){
      $('[data-ot-apply]').onclick=()=>{change(next,'applied');$('[data-ot-go]').focus()}
      $('[data-ot-keep]').onclick=()=>{next=null;state='cancel';render();$('[data-ot-go]').focus()}
    }
    $('[data-ot-reset]').onclick=()=>{change(initial[id],'',true);$('[data-ot-reset]').focus()}
    $('[data-ot-exit]').onclick=()=>room.close()
    $('[data-ot-full]').onclick=()=>{room.close();full()}
  }
  function change(k,s='',reset=false){
    stop?.()
    next=null;state=s
    deal={id,now:k,start:initial[id],before:reset?null:deal.now}
    if(!remember(id,deal.start,k,deal.before))state='storage'
    render()
  }
  room.onclose=()=>{stop?.();room.remove()}
  if(!deal){
    room.innerHTML=`<h2 id="ot-title">${t('未收到有效條件','No current trial received')}</h2><p>${t('可能已過期，請回到物件誌重新選擇。','The trial may have expired. Choose again in the collection.')}</p><a href="${home}">← ${t('回物件誌','Back to collection')}</a>`
  }else render()
  room.showModal()
}
