import {caseNote} from '../trade-radar/deal-guide.js?v=auto'
import {note} from '../trade-radar/evidence-notes.js?v=auto'
import {progress} from '../trade-radar/deal-progress.js?v=auto'
import {acceptContext,decisionData,number,signed,usd,twd} from './decision-data.js?v=auto'

function waterfall(d,t){
  const [fx,event,cut]=d.shifts
  const totals=[d.base,d.base+fx,d.base+fx+event,d.pnl,d.pnl]
  const labels=[t('原案','Base'),t('匯率','FX'),d.tools?t('其他','Other'):d.eventName,t('讓價','Cut'),t('結果','Net')]
  const hi=Math.max(1,...totals),lo=Math.min(0,...totals)
  const y=v=>21+(hi-v)*70/(hi-lo)
  const bars=totals.map((end,i)=>{
    const x=6+77*i,start=i&&i!==4?totals[i-1]:0,v=end-start
    const top=Math.min(y(end),y(start))
    const fill=i===0?'#506f86':v<0||i===4&&d.room<0?'#ae4f32':v===0?'#acbac2':'#087161'
    const label=i===0||i===4?(v<0?'−':'')+number(v):signed(v)
    return `<rect x="${x}" y="${top}" width="56" height="${Math.max(1,Math.abs(y(end)-y(start)))}" fill="${fill}" rx="1.5"/>
      ${i<4?'<path d="M'+(x+56)+' '+y(end)+'h21" stroke="#8294a0" stroke-dasharray="3 2"/>':''}
      <text x="${x+28}" y="${top-6}" font-size="${Math.min(13,107/label.length)}" font-weight="600" fill="${fill}">${label}</text>
      <text x="${x+28}" y="109" font-size="12" fill="#254158">${labels[i]}</text>`
  }).join('')
  return `<svg viewBox="0 0 380 117" text-anchor="middle" role="img" aria-label="${labels.map((l,i)=>l+' '+[d.base,fx,event,cut,d.pnl][i]).join(' / ')}">
    <path d="M0 ${y(0)}H380" stroke="#aabbc4"/>${bars}
    ${d.target<=hi?'<path d="M0 '+y(d.target)+'H380" stroke="#bb8d40" stroke-dasharray="4 3"/>':''}</svg>`
}

export function sheet(d,t,date){
  const metric=(k,v,n)=>`<div><span>${k}</span><strong>${v}</strong><small>${n}</small></div>`
  const row=(k,v)=>`<div><span>${k}</span><b>${v}</b></div>`
  const heading=(no,title)=>`<h3><i>${no}</i>${title}</h3>`
  const next=(role,action)=>`<li><b>${role}</b><span>${action}</span></li>`
  const negative=d.room<0
  const spread=t('目標差額 ','vs target ')+(negative?'−':d.room>0?'+':'')+twd(d.room).replace('−','')
  const cashNext=d.needsFunds?t('先核短借額度、利率和尾款日。','Confirm credit, rate and collection date.'):
    d.self?t('確認追加自有資金可動用。','Confirm the extra cash is available.'):t('確認訂金入帳與尾款日期。','Verify deposit receipt and balance date.')
  const nextStep=d.risk?t('先複核可能過度承諾的措辭。','Review possible overcommitment first.'):
    d.hold?t('解除原案限制後重算。','Resolve the original hold and recalculate.'):
    d.below?t('重談後再核目標與效期。','Recheck target and validity after negotiation.'):t('核准前不承諾價格或交期。','Clear price and delivery before committing.')
  const dealStatus=d.spoken?t('已演練反提案','Counter rehearsed'):d.counter?t('已測買方追問','Buyer request tested'):t('試算草稿','What-if draft')
  const termLine=d.au?t('通用蓋試算','Standard lids'):t('談判歷程','Negotiation')
  const max=d.max==null?t('無可用解','N/A'):d.max.toFixed(2)+'%'
  const min=d.min==null?t('無可用解','N/A'):d.min.toFixed(2)
  const assumptions=d.tools?t('台幣成本固定，買方費用另計。','Fixed TWD costs. Buyer charges excluded.'):
    t('已收款與首批支出按基準匯率固定。','Advances and first-lot costs fixed at base FX.')
  return `<article class="eb-sheet">
    <div class="eb-mast"><b>PAUL’S TRADECRAFT</b><span>EXECUTIVE DECISION BRIEF</span><span>${date}</span></div>
    <section class="eb-cover">
      <img alt="" src="../trade-radar/${d.art}-800.webp">
      <div><small>${t('決策摘要','ORDER REVIEW')}　 /　${d.market}　 ·　${dealStatus}</small>
      <h2>${d.product}</h2>
      <p>${d.reason}</p></div>
    </section>
    <div class="eb-metrics ${negative?'eb-short':''}">
      ${metric(t('本輪讓價前','Order before cut'),usd(d.sales),number(d.qty)+t(' 件 · 方案 C',' units · Plan C'))}
      ${metric(t('最高資金缺口','Peak funding gap'),usd(d.gap),d.funding)}
      ${metric(t('情境邊際貢獻','Scenario contribution'),twd(d.pnl),spread)}
    </div>
    <section class="eb-buyer">
      <img alt="" src="../trade-radar/${d.lead.face}-neutral-480.webp">
      <div><small>${t('模擬買家','SIMULATED BUYER')} · ${d.origin}</small><h3>${d.lead.buyer}</h3><p>${d.lead.firm}</p></div>
      <div><b>${t('為什麼先談這一家','Why this lead')}</b><p>${d.fit}</p></div>
    </section>
    <section class="eb-options">
      ${heading('01',t('從選案到談判','From shortlist to negotiation'))}
      <div class="eb-plans">${d.plans.map((v,i)=>'<div><b>'+('AB'[i])+(d.primary==='AB'[i]?t(' · 主案',' · Lead'):'')+'</b><p>'+v+'</p></div>').join('')}
      <div><b>C · ${d.stageName}</b><p>${d.costPlan}</p></div></div>
      <p class="eb-term"><b>${termLine}</b>　${d.term}　·　${d.status}</p>
    </section>
    <div class="eb-grid">
      <section>${heading('02',t('墊款與回收','Funding & collection'))}
      <div class="eb-list">${row(t('首批支出','Outlay'),usd(d.spent))}
      ${row(t('先收貨款','Invoice advance'),usd(d.advance))}
      ${d.earmarked?row(t('預留款 · 非收入','Reserve · not sales'),usd(d.earmarked)):''}
      ${row(t('最高墊款','Peak draw'),usd(d.peak))}
      ${row(t('原自有資金','Cash available'),usd(d.cash))}
      ${row(t('缺口 · 原案 → 現案','Gap · initial → now'),usd(d.initial)+' → '+usd(d.gap))}
      ${row(t('短借利息','Loan interest'),usd(d.interest))}</div>
      <p>${d.apr}% × ${d.days}${t(' 天，按 365 天單利。',' days · simple / 365. ')}${d.self?t('匯率情境改用自有資金。','FX case assumes self-funding.'):d.stress?t('含加計支出。','Includes stress costs.'):''}</p></section>
      <section>${heading('03',t('邊際貢獻變動 · NT$','Contribution bridge · NT$'))}
      <p>USD/TWD ${d.baseFx.toFixed(2)} → ${d.fx.toFixed(2)}　·　${d.tools?t('原單讓價','Invoice cut'):t('餘款讓價','Balance cut')} ${d.discount}%</p>
      ${waterfall(d,t)}
      <div class="eb-list">${row(t('情境項目','Scenario'),d.eventLine)}${row(t('未收貨款','Receivable'),usd(d.open))}
      ${row(t('示範目標','Illustrative target'),twd(d.target))}
      ${row(t('讓價上限／匯率下限','Max cut / min FX'),max+' / '+min)}</div>
      <p>${t('分別反推。','Separate limits. ')}${assumptions}</p></section>
    </div>
    <section class="eb-actions">
      ${heading('04',t('下一步與核准責任','Decision & ownership'))}
      <p class="eb-call"><b>${t('試談建議','Proposed terms')}</b>　${d.line}　/　${d.condition}</p>
      <ul>${next(t('業務','Sales'),d.next)}${next(t('財務','Finance'),cashNext)}${next(t('主管','Manager'),nextStep)}</ul>
    </section>
    <div class="eb-foot"><span>${t('合成示範 · 成效未驗證 · 僅計已列費用 · 未核准或承諾','Simulation · Outcomes unverified · Listed costs only · No approval or commitment')}</span><b>01 / 01</b></div>
  </article>`
}

export function createBrief(ticket,active){
  let review=null,view=null,focus,title,reading,lang
  function close(){
    if(!view)return
    view.remove()
    view=null
    document.querySelector('main').hidden=false
    document.title=title
    document.documentElement.lang=lang
    document.removeEventListener('keydown',escape)
    focus?.focus({preventScroll:true})
    window.scrollTo(0,reading)
  }
  function escape(e){if(e.key==='Escape')close()}
  function open(data,spoken=false){
    if(!active()||!data)return
    if(view)close()
    focus=document.activeElement
    reading=window.scrollY
    title=document.title
    lang=document.documentElement.lang
    let en=lang==='en'
    const stamp=new Date(),date=[stamp.getFullYear(),stamp.getMonth()+1,stamp.getDate()].map(v=>String(v).padStart(2,'0')).join('.')
    const snap={...data,ticket,review,spoken}
    document.querySelector('main').hidden=true
    view=document.createElement('div')
    view.id='eb-preview'
    document.body.append(view)
    document.addEventListener('keydown',escape)
    function render(){
      const t=(z,e)=>en?e:z
      const d=decisionData(snap,t)
      document.documentElement.lang=t('zh-Hant','en')
      document.title='Tradecraft – '+d.product+' – '+t('主管決策簡報','Executive Decision Brief')
      view.innerHTML=`<div class="eb-nav"><button id="eb-back">← ${t('回試算','Worksheet')}</button><span>TRADE RADAR　/　${t('主管決策簡報','EXECUTIVE BRIEF')}</span>
        <button id="eb-lang">${t('English','中文')}</button><button id="eb-print">${t('列印／存 PDF','Print / save PDF')} ↗</button></div>`+progress(6,!en)+sheet(d,t,date)
      const holder=document.createElement('div')
      holder.className='dg-sheet-note'
      view.querySelector('.eb-sheet').before(holder)
      caseNote(holder,{id:d.id,stage:6,zh:!en,identity:d.lead.buyer+' · C',headline:d.reason,
        action:{label:t('回試算調整條件','Revise the scenario'),find:()=>view.querySelector('#eb-back'),open:true},
        proof:note(d.id,6,!en),rows:[
          [t('模擬公司','Company'),d.lead.firm+' · '+d.product],
          [t('交易條件','Terms'),d.term],
          [t('資金缺口','Cash gap'),usd(d.gap)],
          [t('情境貢獻','Contribution'),twd(d.pnl)+' · USD/TWD '+d.fx.toFixed(2)],
          [t('仍待確認','Still open'),d.next]
        ]})
      view.querySelector('#eb-back').onclick=close
      view.querySelector('#eb-lang').onclick=()=>{en=!en;render();view.querySelector('#eb-lang').focus()}
      const print=view.querySelector('#eb-print')
      print.onclick=async()=>{
        print.disabled=true
        await Promise.allSettled([document.fonts.ready,...Array.from(view.querySelectorAll('img'),im=>im.decode())])
        if(print.isConnected&&active()){print.disabled=false;window.print()}
      }
      window.scrollTo(0,0)
    }
    render()
    view.querySelector('#eb-back').focus({preventScroll:true})
  }
  return {review:()=>review,accept:d=>Boolean(review??=acceptContext(ticket,d)),close,open}
}