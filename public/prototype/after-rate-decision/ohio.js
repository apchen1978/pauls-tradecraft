import {linkNext} from '../trade-radar/deal-progress.js?v=auto'
import {stressTest} from './ohio-model.js?v=auto'

const n=v=>Math.abs(v).toLocaleString('en-US')
const amount=v=>(v<0?'−':'')+n(v)
const sign=v=>(v>0?'+':'')+amount(v)
const $=id=>document.getElementById(id)

export function waterfall(r,target,t){
  const a=r.baseProfit,b=a+r.drivers.fx,c=r.profit
  const high=Math.max(1,0,a,b,c),low=Math.min(0,a,b,c)
  const y=v=>42+155*(high-v)/(high-low)
  const labels=[t('原案','Base'),t('匯率','FX'),t('讓價','Discount'),t('試算後','Scenario')]
  const values=[a,b-a,c-b,c],from=[0,a,b,0],to=[a,b,c,c]
  const desc=labels.map((k,i)=>k+' '+amount(values[i])).join(' · ')
  const bars=values.map((v,i)=>{
    const x=21+i*118,top=Math.min(y(from[i]),y(to[i])),h=Math.abs(y(from[i])-y(to[i]))
    const color=v<0||i===3&&c<target?'#b45235':i===0?'#627b88':'#08756a'
    return `<g><rect x="${x}" y="${top}" width="76" height="${Math.max(h,0.8)}" rx="${Math.min(3,h/3)}" fill="${color}"/>
      ${i<3?'<path d="M'+(x+76)+' '+y(to[i])+'h42" stroke="#869a9b" stroke-dasharray="3 3"/>':''}
      <text x="${x+38}" y="${top-10}" fill="${color}" font-size="${n(v).length>7?14:18}" font-weight="650">${i===1||i===2?sign(v):amount(v)}</text>
      <text x="${x+38}" y="225" fill="#3a5260" font-size="16">${labels[i]}</text></g>`
  }).join('')
  return `<svg viewBox="0 0 472 242" role="img" aria-label="${desc}" text-anchor="middle">
    <path d="M4 ${y(0)}H468" stroke="#a9b5b5"/>
    ${target<=high?'<path d="M4 '+y(target)+'H468" stroke="#ad7a32" stroke-dasharray="6 4"/>':''}
    ${bars}
  </svg>`
}

export function desk(deal,t,{back,send,invalidate,connected,preview,guide}){
  const initial={fx:deal.order.fx-1,discount:3,target:deal.order.target,self:false}
  let state={...initial},counter=false
  const sequence=()=>[t('原案','Initial'),t('試提','Offer'),t('模擬還價','Counter')][deal.stage]
  function field(id,label,min,max,step){
    return `<label>${label}<input id="oh-${id}" type="number" min="${min}" max="${max}" step="${step}" value="${state[id]??''}"></label>`
  }
  function mount(){
    document.title=t('一碼之後','After the Rate Decision')+' · Dave Miller'
    document.body.classList.add('oh-mode')
    $('home').textContent=t('← 回資金試算','← Back to funding')
    document.querySelector('header div').textContent='OHIO　 /　 TWD'
    $('home').onclick=e=>{e.preventDefault();back()}
    $('desk').innerHTML=`<div id="ohio">
      <section class="oh-lead">
        <img src="../trade-radar/tools-800.webp" alt="">
        <small>OHIO　 /　 DAVE MILLER　 ·　 PLAN C</small>
        <h1>${t('再讓一點，還剩多少？','How much can we concede?')}</h1>
        <p>${sequence()} · 500 × US$${deal.unit.toFixed(2)} FOB　 /　US$${n(deal.order.usdSales)}</p>
      </section>
      <div class="oh-layout">
      <div class="oh-card oh-bridge">
        <div class="oh-line"><small>${t('一碼之後','AFTER THE RATE DECISION')}　/　${t('邊際貢獻變動','WATERFALL')}</small><span>NT$</span></div>
        <div id="oh-fig"></div>
        <div id="oh-chart"></div>
        <div id="oh-reason" role="status"></div>
      </div>
      <div class="oh-card oh-control">
        <div class="oh-line"><small>${t('壓力測試','STRESS TEST')}　 /　 USD · TWD</small><button id="oh-reset">${t('還原','Reset')} ↺</button></div>
        <div class="oh-inputs">${field('fx',t('收款匯率','Collection FX'),10,100,0.01)}
        ${field('discount',t('額外讓價 %','Extra discount %'),0,100,0.01)}</div>
        <div class="oh-chips"><button id="oh-shift">${t('基準','Base')} ${deal.order.fx.toFixed(2)}</button>
        <button id="oh-less">${t('少讓 1 個百分點','Cut 1 pp')}</button></div>
        <label class="oh-track">${t('讓價試算','Discount')}<input id="oh-slider" type="range" min="0" max="10" step="0.01" value="${Math.min(10,state.discount)}"><span>10%</span></label>
        ${field('target',t('目標邊際貢獻 · 示範 NT$','Example target · NT$'),0,1000000000,1)}
        <label class="oh-check"><input type="checkbox" id="oh-self" ${state.self?'checked':''} ${deal.short?'':'disabled'}>${deal.short?t('假設自有資金補足，免借款','Assume enough cash to avoid borrowing'):t('本案無需借款','No borrowing in this case')}</label>
        <p id="oh-loan"></p>
      </div>
      <div class="oh-card oh-solve">
        <div class="oh-line"><small>${t('反向求解','FIND THE LIMITS')}　 /　 ${t('一次只改一項','ONE CHANGE AT A TIME')}</small></div>
        <div id="oh-limits"></div>
        <p>${t('兩條界線各自按台幣目標反推，已代回驗算。另查扣息前邊際貢獻率是否達到示範的 15%。','Each boundary meets the TWD target with the other input held fixed. Also check the separate 15% pre-interest floor.')}</p>
      </div>
      <div class="oh-card oh-ask"><small>WELL SAID　 /　${t('私人教練','PRIVATE COACH')}</small>
        <div id="oh-advice"></div>
        <button id="oh-send"></button><button id="openBrief">${t('主管決策簡報 · 一頁 PDF','Executive brief · One-page PDF')} →</button><p id="oh-status"  role="status"></p>
      </div></div>
      <details><summary>${t('核對帶入條件與計算方式','Review inputs and assumptions')}</summary>
        <p>${t('以《離港之前》選定的 FOB 為起點。買方另付每組 US$','Starting from the selected FOB price. Buyer extras of US$')+deal.extras+t(' 不計入賣方成本。製造及出口前費用 500 × NT$470.40，其他費用 US$',' per set are excluded. Production and export: 500 × NT$470.40. Other costs: US$')+n(deal.fees)+t('。成本視為已按基準匯率支付，只有未收的美元貨款隨匯率變動。',' paid at base FX. Only the unpaid USD invoice moves with FX.')}</p>
        <p>${deal.locked?t('原案美元成本鎖價，按 32 結清的示範假設，不代表未來匯率。','Locked USD costs assumed settled at 32, not a forecast.'):''}
        ${t('成本合計 NT$','Fixed costs NT$')+n(deal.order.localCosts)+t('。借款本金按基準匯率折為台幣，365 天單利只扣一次。收款與讓價分別四捨五入到元。','; loan principal translated at base FX. Simple interest on 365 days, charged once. Sales and discount rounded separately to whole NT$.')}</p></details>
      <footer>${t('合成示範，成效未驗證。邊際貢獻僅扣已列成本及利息，未含公司其他開銷。報價與匯率均待核。','Simulated exercise. Results unverified. Contribution covers listed costs and interest only. Prices and FX require confirmation.')}</footer>
    </div>`
    for(const k of ['target','fx','discount','self']){
      const f=$('oh-'+k)
      f.oninput=()=>{
        state[k]=k==='self'?f.checked:f.validity.valid&&f.value!==''?f.valueAsNumber:null
        update()
      }
    }
    function apply(key,v){state[key]=v;$('oh-'+key).value=v;update()}
    if(counter){
      $('oh-shift').textContent=t('再跌 0.50','FX −0.50')
      $('oh-shift').onclick=()=>apply('fx',Math.max(10,+(state.fx-0.5).toFixed(2)))
    }else $('oh-shift').onclick=()=>apply('fx',deal.order.fx)
    $('oh-less').onclick=()=>apply('discount',Math.max(0,+(state.discount-1).toFixed(2)))
    $('oh-slider').oninput=e=>apply('discount',e.target.valueAsNumber)
    $('oh-reset').onclick=()=>{invalidate();counter=false;state={...initial};mount();$('oh-reset').focus()}
    $('openBrief').onclick=present
    $('oh-send').onclick=()=>{
      const c=stressTest(deal,state)
      if(!connected()||!c)return
      send({kind:'ohio',offer:c.offer,requested:state.discount,delta:c.result.profitDelta,
        pass:c.passes,review:counter})
      $('oh-status').textContent=t('請回到 Well Said 查看私人教練。','Review with your coach in Well Said.')
    }
    paint()
  }
  function update(){
    invalidate()
    paint()
  }
  function present(){
    const result=stressTest(deal,state)
    if(result&&connected())preview({result,state:{...state},second:counter})
  }
  function paint(){
    const c=stressTest(deal,state)
    $('openBrief').disabled=$('oh-send').disabled=!connected()||!c
    linkNext($('openBrief'),document.documentElement.lang!=='en')
    guide?.(c,state)
    $('oh-send').textContent=t('帶回私人教練','Return to my coach')+' →'
    $('oh-status').textContent=connected()?t('底線、利率和成本不會交給買家。','Your target, rate and costs stay private.'):t('連線已結束。請重新從復盤開啟。','Session ended. Reopen from your review.')
    $('oh-slider').disabled=state.discount===null||state.discount>10
    $('oh-shift').disabled=counter&&(state.fx===null||state.fx<=10)
    $('oh-less').disabled=state.discount===null||state.discount<=0
    $('oh-slider').value=Math.min(10,state.discount??0)
    if(!c){
      for(const k of ['fig','chart','limits','loan','advice'])$('oh-'+k).replaceChildren()
      $('oh-reason').textContent=t('請填完整。匯率 10–100，讓價 0–100%，最多兩位小數。目標為 0 至 10 億整數。','Check FX (10–100) and discount (0–100%), up to two decimals. Target: whole NT$0–1 billion.')
      return
    }
    const {result:r,guard:g,offer,passes,margin,order:o}=c
    const v=g.headroom
    $('oh-fig').innerHTML=`<div><span>${t('扣息後邊際貢獻','Contribution after interest')}</span><b>${amount(r.profit)}</b></div>
      <div class="${v<0?'oh-down':'oh-up'}"><span>${v<0?t('距目標尚差','Below target'):v===0?t('剛好達標','On target'):t('超出目標','Headroom')}</span><b>${sign(v)}</b></div>`
    $('oh-chart').innerHTML=waterfall(r,state.target,t)+'<p class="oh-key">'+(state.target>Math.max(r.baseProfit,r.grossRevenue-r.interest-o.localCosts,r.profit)?t('目標超出圖表 ','Target above chart '):t('目標線 ','Target '))+n(state.target)+'　·　'+t('扣息前邊際貢獻率 ','Pre-interest margin ')+(r.revenue>0?(margin*100).toFixed(2)+'%':'—')+'</p>'
    $('oh-reason').textContent=t('從 ','From ')+o.fx.toFixed(2)+' → '+state.fx.toFixed(2)+t('，匯率影響 ',' · FX ')+sign(r.drivers.fx)+t(' 元。按新匯率再讓 ',' NT$. At this rate, a ')+state.discount+t('%，再少 ','% discount costs ')+n(r.discountCost)+t(' 元。',' NT$.')
    $('oh-loan').textContent=t('借款 NT$','Debt NT$')+n(o.debt)+' · '+o.loan+'% × '+o.days+t(' 天，利息 NT$',' days · interest NT$')+n(r.interest)
    const limit=(k,title,bound,caption,suffix)=>`<button id="oh-set-${k}" ${bound.status==='ok'?'':'disabled'}><span>${title}</span>
      <b>${bound.status==='ok'?bound.value.toFixed(2)+suffix:t('無可用解','No solution')}</b><span>${caption} ${bound.status==='ok'?t(' · 套用',' · Apply')+' ↗':''}</span></button>`
    $('oh-limits').innerHTML=limit('discount',t('最多再讓','Max extra discount'),g.discount,t('匯率固定 ','FX fixed at ')+state.fx,'%')+
      limit('fx',t('最低收款匯率','Minimum FX'),g.minFx,t('讓價固定 ','Discount fixed at ')+state.discount+'%','')
    for(const [k,b] of [['discount',g.discount],['fx',g.minFx]])$('oh-set-'+k).onclick=()=>{
      if(b.status!=='ok')return
      state[k]=b.value;$('oh-'+k).value=b.value;update();$('oh-'+k).focus()
    }
    const lead=offer===null?t('先重報價格','Requote first'):passes?t('保留條件再談','Proceed conditionally'):offer===0?t('守住原報價','Hold the price'):t('試回提 ','Try ')+offer+'%'
    const why=offer===null?t('不讓價也未過兩道門檻。先談規格、數量或成本。','Even full price misses a floor. Revisit cost, volume or specifications.'):(offer===0?t('維持原價，扣息後約 NT$','At full price, contribution ≈ NT$'):t('若額外讓 ','At ')+offer+t('%，扣息後約 NT$','% off, contribution ≈ NT$'))+amount(c.revised.profit)+t('。先限定七天效期，逾期重核。',' after interest. Review after seven days.')
    $('oh-advice').innerHTML='<h2>'+lead+'</h2><p>'+why+'</p>'
    if(counter)$('oh-advice').innerHTML='<h2>'+t('Dave 想延長到 14 天','Dave wants 14 days')+'</h2><p>'+t('這是假設匯率，效期不會自動改變融資天數。請調整匯率再決定。','Test another rate. Quote validity does not change loan days.')+'</p><p>'+why+'</p>'
  }
  mount()
  window.scrollTo(0,0)
  return {preview:present,render:mount,paint,review:()=>{
    const c=stressTest(deal,state)
    if(c?.offer==null)return
    counter=true;state.discount=c.offer
    invalidate();mount();$('oh-fx').focus();$('oh-fx').scrollIntoView({block:'center'})
  }}
}