// The first minute for someone who has never seen the radar: what it is for, why each company stays or waits,
// and one real search. It owns no terms and no scores; the verdict rows come from the desk's own comparison.
import {RUN,TALLY} from './find/tea-run.js?v=auto'
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const glide=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
const put=(host,html)=>{if(host.dataset.html===html) return false;host.dataset.html=html;host.innerHTML=html;return true}

export function renderPitch(host,zh,many){
  const t=(en,cn)=>zh?cn:en
  if(!put(host,`<div><h2 id="pitchTitle">${t('Who buys this?','先找哪位買家？')}</h2>
    <p>${t('Try one case or bring your product. Compare quotes, negotiate and take away a one-page decision.','先試一筆，或帶自己的產品來。找買家、比廠價、談條件，帶走一頁主管簡報。')}</p></div>
    <button class="director-open" type="button" aria-haspopup="dialog">${t('3 min · Run a deal','3 分鐘當業務總監')} →</button>
    <div class="fl-ways"><button type="button">${t(`Find buyers`,`找海外買家`)}</button><a href="find/?lang=${zh?'zh':'en'}">${t('Use my own product','換成我的產品')} →</a></div>`)) return
  host.querySelector('.director-open').onclick=()=>document.querySelector('#dealJourney [data-tp=director]')?.click()
  host.querySelector('.fl-ways button').onclick=()=>{
    const strip=document.getElementById('markets')
    strip.scrollIntoView({block:'start',behavior:glide()})
    strip.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
  }
}

// v: {total, routes, rows:[{name,mark,ok,lead,needs,regain,cap}], cap: the first quantity, when that is all that stands in the way}
export function verdictHtml(v,zh){
  if(!v) return ''
  const t=(en,cn)=>zh?cn:en, held=v.rows.filter(r=>!r.ok), rest=v.total-v.rows.length
  const key=`<p class="fl-key">${t('Letters are initials. A: research first, B: look closer, C: reference only, dashed: too little data.','圓點是公司名縮寫。A 優先研究、B 值得再查、C 先當參考，虛線是資料不足。')}</p>`
  const box=(head,body)=>`<div class="ans-verdict"><dt>${head}</dt><dd>${body}${key}</dd></div>`
  if(!v.rows.length) return box(t(`${v.total} sample companies on the radar`,`雷達上有 ${v.total} 家示範企業`),`<p>${t('This product has no company-by-company supply test. The choice changes the questions, not the order.','這款沒有逐家試算。換做法只改變要問的問題，不改排名。')}</p>`)
  const scope=v.routes
    ?t(`${v.total} sample companies on the radar, tested as ${v.rows.length} sales channels`,`雷達上有 ${v.total} 家示範企業，分成 ${v.rows.length} 條通路試算`)
    :t(`${v.total} sample companies on the radar, ${v.rows.length} tested on supply`,`雷達上有 ${v.total} 家示範企業，其中 ${v.rows.length} 家做了供貨試算`)
  const mark=r=>r.mark?`<i aria-hidden="true">${esc(r.mark)}</i>`:''
  const fits=v.rows.filter(r=>r.ok).sort((a,b)=>b.lead-a.lead)
  const list=(fits.length?`<ul class="fl-fits" aria-label="${t('Fit your terms','符合條件')}">${fits.map(r=>`<li>${mark(r)}${esc(r.name)}${r.lead?` <em>${t('check first','優先查證')}</em>`:''}</li>`).join('')}</ul>`:'')
    +(held.length?`<ul class="fl-held" aria-label="${t('On hold','暫緩')}">${held.map(r=>`<li><b>${mark(r)}${esc(r.name)}</b><span>${t('Hold: ','暫緩：')}${esc(r.needs)}</span></li>`).join('')}</ul>`:'')
  // Companies that wait for the same thing share one line. When only the first quantity differs, two steps say it all.
  const ways=new Map(), and=names=>zh?names.join('、'):names.length<3?names.join(' and '):names.slice(0,-1).join(', ')+' and '+names.at(-1)
  for(const r of held) ways.set(r.regain,[...(ways.get(r.regain)??[]),r])
  const line=(way,back)=>`<p class="fl-back">${t(`If you ${esc(way)}, ${esc(back)}.`,`如果${esc(way)}，${esc(back)}。`)}</p>`
  const again=ways.size>2&&held.every(r=>r.cap)?(()=>{
      const by=[...held].sort((a,b)=>b.cap-a.cap)
      return line(by[0].regain,t(`look again at ${by[0].name}`,`${by[0].name} 就值得重新評估`))+line(by.at(-1).regain,t(`look again at all ${held.length}`,`這 ${held.length} 家都值得重新評估`))
    })():[...ways].map(([way,rs])=>line(way,t(`look again at ${and(rs.map(r=>r.name))}`,`${and(rs.map(r=>r.name))} 就值得重新評估`))).join('')
  const others=!v.routes&&rest>0?`<p>${t(`The other ${rest} are not tested on supply. Only the search ranks them.`,`另外 ${rest} 家還沒做供貨試算，只依搜尋條件排名。`)}</p>`:''
  return box(scope,list+again+others)
}

export function renderRealRun(host,{zh,on}){
  host.hidden=!on
  if(!on) return
  const t=(en,cn)=>zh?cn:en, l=zh?'zh':'en'
  put(host,`<div class="rr-lead"><small>${t('FIELD NOTES · A real search','實查手記 · 一次真實的市場探索')}</small>
      <h2 id="realRunTitle">${t('AI found eight companies. Why not email them all today?','AI 找到八家公司，為什麼還不能直接寄開發信？')}</h2>
      <p>${t('We asked: who in Singapore might buy our tea?','我們問的是：茶葉賣到新加坡，可以找誰？')}</p></div>
    <ul class="rr-tally">${TALLY.map(([n,x])=>`<li><b>${n}</b><span>${esc(x[zh?0:1])}</span></li>`).join('')}</ul>
    <div class="rr-turn"><p><b>${t('If your tea is from Taiwan, put this one on hold.','如果你供的是台灣茶，這家先暫緩。')}</b>
      ${t('Only one of the eight, a Japanese tea shop, openly welcomes suppliers, and its page says the tea must come from Japan. Send no samples or quotes. Move to the next company, and look again if that rule changes or you add tea from Japan.','八家裡只有一家日本茶專賣店公開歡迎供應商，但它寫明茶要日本產。先別寄樣、別報價，把時間留給下一家。哪天它放寬產地，或你也供日本茶，再回來談。')}</p>
      <p class="rr-src">${t('Three of the companies whose pages we opened: ','打開看過網頁的其中三家：')}${RUN.map(r=>esc(zh?r.name[0]:r.name[1].replace(/^A /,'a '))).join(zh?'、':', ')}${t('. Names and links are left out.','。名稱和網址不放上來。')}</p>
      <div class="fl-ways"><a class="rr-go" href="find/?lang=${l}">${t('Use my own product','換成我的產品')} →</a><a href="find/?lang=${l}#tea-run">${t('Read the full record','看完整紀錄')}</a></div>
      <small>${t('Run with DeepSeek on 24 December 2026. The tea shop’s supplier page read again on 27 December. This rests on public pages only, and terms can change, so check the page before you act. No ties with these companies, and nobody has contacted them. Not proof of sales.','2026 年 12 月 24 日用 DeepSeek 查，12 月 27 日再看過那家日本茶專賣店的供應商頁。只依公開網頁判斷，條件可能會變，行動前請再看一次。和這些公司沒有合作，也沒有人聯絡過他們。成效未驗證。')}</small></div>`)
}

// On a phone a choice can push the next step off the screen. Bring the whole answer back, once it has been redrawn.
export function keepAnswerInView(steps){
  setTimeout(()=>{
    const next=steps.querySelector('[data-step-do]')?.getBoundingClientRect()
    if(!next||next.bottom<=innerHeight)return
    const choices=steps.querySelector('.ez-pick')
    const anchor=choices&&steps.querySelector('#dealJourney')&&next.bottom-steps.getBoundingClientRect().top>innerHeight?choices:steps
    anchor.scrollIntoView({block:'start',behavior:glide()})
  },120)
}
