import {linkNext} from '../trade-radar/deal-progress.js?v=auto'
import {simulate} from './receivable.js?v=auto'
const $=id=>document.getElementById(id)
const fmt=v=>Math.abs(v).toLocaleString('en-US',{maximumFractionDigits:2})
const money=v=>(v<0?'−':'')+fmt(v)
const change=v=>(v>0?'+':'')+money(v)
const profiles={
  ae:['wallpaper','同批先留，尾款晚到呢？','What if settlement slips?', '延收','Delay','尾款晚 30 天，原短借續借','Carry the same loan 30 days longer','預留款只抵墊款。核色延誤時，重談驗收後的付款期限。','Reserve advances fund inventory only. Set a payment deadline independent of shade approval.'],
  jp:['bowl','第三色，誰押這筆錢？','Who funds colour three?','備貨','Stock','尾款日先買一批薄荷色，暫無收入','Buy mint at settlement without a firm sale','預購不抵美元尾款。先核每色起訂量，另簽第三色承購。','Preorders cannot fund the balance. Confirm each colour minimum and get a separate mint order.'],
  sg:['backpack','改版費能抵幾次？','Another sample, at whose cost?','改版','Revision','買方再改版，收尾款時多付 US$120','One more revision at settlement · US$120','已抵貨款的樣費不算新收入。變更尺寸前另簽修改費。','Credited samples add no revenue. Quote each new size change separately.'],
  de:['curtain','驗收扣款，還能再讓嗎？','A claim and a discount?','扣款','Claim','假設品質折讓為原單 5%，最多扣至尾款','Quality credit: 5% of invoice, capped at balance','先釐清扣款基數。洗測偏差要看整片報告，別把索賠當一般折扣。','Agree the claim basis. Verify the panel test before negotiating a separate discount.'],
  us:['carryon','備件用完，誰付急件？','Who pays for rush repairs?','急寄','Express','另外五件由我方急寄，每件 US$12','Five extra emergency parcels at US$12 each','美元郵資會吃掉可結匯的尾款。先談件數上限，工資和運費分開。','USD postage reduces what you can convert. Cap parcels and separate labour.'],
  uk:['umbrella','快一班，還賺多少？','Can the margin fly?', '空運','Air','收款時我方吸收空運差額 US$1,500','Pay US$1,500 in air uplift at collection','外幣運費和尾款同日結算，先用美元收入支付。出貨日與到貨日要分開談。','Pay the USD uplift from receipts. Negotiate dispatch and arrival separately.'],
  au:['flask','年度預估，今天就折？','Rebate before volume?', '返利','Rebate','首批即給 2% 返利，上限為未收尾款','Give 2% of this invoice now, capped at the balance','首批已讓的價格不再重扣。年度回饋應綁實際提貨量，不綁預測。','Keep the original discount intact. Tie the rebate to actual releases, not a forecast.']
}
function bridge(r,target,t,label){
  const stops=[r.baseProfit,r.afterFX,r.afterEvent,r.profit]
  const hi=Math.max(1,...stops),lo=Math.min(0,...stops)
  const y=v=>44+130*(hi-v)/(hi-lo)
  const names=[t('原案','Base'),t('匯率','FX'),label,t('讓價','Price'),t('結果','Net')]
  const cols=names.map((name,i)=>{
    const x=i*102+9,start=i&&i<4?stops[i-1]:0,end=stops[Math.min(i,3)]
    const top=Math.min(y(start),y(end)),v=end-start
    const color=v<0||i===4&&end<target?'#ad472c':i===0||!v?'#647f8c':'#086859'
    const value=i===0||i===4?money(v):change(v)
    return `<g><rect x="${x}" y="${top}" width="78" height="${Math.max(1,Math.abs(y(start)-y(end)))}" fill="${color}" rx="2"/>
    ${i<4?'<path d="M'+(x+78)+' '+y(end)+'h24" stroke="#718b96" stroke-dasharray="3 2"/>':''}
    <text x="${x+39}" y="${top-10}" font-size="${Math.min(19,142/value.length)}" fill="${color}" font-weight="600">${value}</text>
    <text x="${x+39}" y="200" font-size="17" fill="#173846">${name}</text></g>`
  }).join('')
  return `<svg viewBox="0 0 510 213" text-anchor="middle" role="img" aria-label="${names.map((n,i)=>n+' '+money(i===0||i===4?stops[Math.min(i,3)]:stops[i]-stops[i-1])).join(' / ')}">
    <path d="M0 ${y(0)}h510" stroke="#a7b4b8"/>${cols}
    ${target<=hi?'<path d="M0 '+y(target)+'h510" stroke="#c38d43" stroke-dasharray="5 4"/>':''}</svg>`
}
export function markets(d,t,{back,send,connected,invalidate,preview,guide}){
  const [art,zh,en,lz,le,ez,ee,hz,he]=profiles[d.id]
  const included=d.stress&&['uk','jp'].includes(d.id)
  const initial={base:32,fx:31,discount:3,target:Math.round(d.sales*32*.1),event:false}
  let state={...initial},second=false
  const field=(k,label,min=0,max=100,step=0.01)=>`<label>${label}<input type="number" min="${min}" max="${max}" step="${step}" value="${state[k]??''}" id="mk-${k}"></label>`
  function mount(){
    document.title=d.name+' · '+t('一碼之後','After the Rate Decision')
    document.body.classList.add('oh-mode')
    $('home').onclick=e=>{e.preventDefault();back()}
    $('home').textContent=t('← 回資金試算','← Back to funding')
    document.querySelector('header div').textContent='USD　 /　 TWD'
    const step=d.stage===undefined?t('首批','First lot'):[t('原案','Initial'),t('試提','Offer'),t('模擬還價','Counter')][d.stage]
    $('desk').innerHTML=`<div id="ohio" class="market-fx"><section class="oh-lead">
      <img src="../trade-radar/${art}-800.webp" alt="">
      <small>${d.city.toUpperCase()}　 /　 ${d.name.toUpperCase()}　 ·　 PLAN C</small>
      <h1>${t(zh,en)}</h1><p>${step} · ${d.qty} ${t('件','units')} · US$${fmt(d.sales)}　 /　${t('已收並結匯 ','Converted ')}US$${fmt(d.collected)}</p>
    </section>
    <div class="oh-layout"><div class="oh-card oh-bridge">
      <div class="oh-line"><small>${t('一碼之後　 /　 邊際貢獻變動','AFTER THE RATE DECISION　 /　 WATERFALL')}</small><span>NT$</span></div>
      <div id="oh-fig"></div><div id="oh-chart"></div><div id="oh-reason" role="status"></div>
    </div>
    <div class="oh-card oh-control">
      <div class="oh-line"><small>${t('壓力測試　 /　 示範匯率','STRESS TEST　 /　 SAMPLE FX')}</small><button id="oh-reset">${t('還原','Reset')} ↺</button></div>
      <div class="oh-inputs">${field('base',t('基準匯率','Base FX'),10)}${field('fx',t('收款匯率','Collection FX'),10)}
      ${field('discount',t('餘款再讓 %','Balance cut %'))}${field('target',t('示範目標 NT$','Target NT$'),0,1e9,1)}</div>
      <div class="oh-chips"><button id="mk-down">${t('收款匯率跌 0.50','FX −0.50')}</button><button id="mk-less">${t('少讓 1 個百分點','Cut 1 pp')}</button></div>
      <label class="oh-check"><input id="mk-event" type="checkbox" ${included||state.event?'checked':''} ${included?'disabled':''}>${included?t('已列首批支出，不重扣：','Included in initial costs · ')+t(lz,le):t(ez,ee)}</label>
      <p id="mk-impact"></p>
    </div>
    <div class="oh-card oh-solve">
      <small>${t('反向求解　 /　 每次改一項','LIMITS　 /　 ONE CHANGE AT A TIME')}</small>
      <div id="oh-limits"></div><p>${t(hz,he)}</p>
    </div>
    <div class="oh-card oh-ask"><small>WELL SAID　 /　 ${t('私人教練','PRIVATE COACH')}</small>
      <div id="oh-advice"></div><button id="oh-send">${t('帶回私人教練','Return to my coach')} →</button><button id="openBrief">${t('主管決策簡報 · 一頁 PDF','Executive brief · One-page PDF')} →</button><p id="oh-status" ></p>
    </div></div>
    <details><summary>${t('訂單核對與試算假設','Check the order and assumptions')}</summary>
    <p>${t('首批支出與原借款利息按基準固定，分別為 ','Initial outlay and original interest fixed at base FX: ')}US$${fmt(d.spent)} + US$${fmt(d.interest)}. ${t('已收訂金視為已結匯。新增美元支出按收款匯率結算，讓價只作用在扣除返利或折讓後的未收貨款。','Advances assumed converted. New USD costs settle at collection FX. Discount applies to the unpaid balance after credits.')}</p>
    <p>${d.earmarked?t('另收預留款只抵墊款，不列收入。','Reserve payment is funding only. '):''}${d.id==='au'?t('首批原折讓已含 ','Existing discount included: ')+d.cut+'%. ':''}
    ${t('目標預填原單按 32 折算的 10%，可修改。逐步取整至台幣元。反推只驗證此目標，不取代品質或授權確認。','Editable target starts at 10% of sales translated at 32. Results in whole NT dollars. Limits test this target only. Quality and approvals remain open.')}</p></details>
    <footer>${t('合成示範，成效未驗證。僅計已列費用。未取得採購、履約或調價核准。','Simulation only. Outcomes unverified. Listed costs only. No terms approved.')}</footer></div>`
    const set=(k,v)=>{state[k]=v;invalidate();paint()}
    for(const k of ['base','fx','discount','target','event']){
      const f=$('mk-'+k)
      f.oninput=()=>set(k,k==='event'?f.checked:f.validity.valid&&f.value!==''?f.valueAsNumber:null)
    }
    $('mk-down').onclick=()=>apply('fx',Math.max(10,+(state.fx-.5).toFixed(2)))
    $('mk-less').onclick=()=>apply('discount',Math.max(0,+(state.discount-1).toFixed(2)))
    $('oh-reset').onclick=()=>{state={...initial};second=false;invalidate();mount();$('oh-reset').focus()}
    $('openBrief').onclick=present
    $('oh-send').onclick=()=>{
      const r=simulate(d,state)
      if(!r||!connected())return
      send({kind:'market',id:d.id,offer:r.offer,delta:r.delta,review:second,hold:!!d.hold,event:state.event||!!included})
      $('oh-status').textContent=t('請回 Well Said 查看私人教練。','See your coach in Well Said.')
    }
    paint()
  }
  function apply(k,v){
    state[k]=v;invalidate();$('mk-'+k).value=v;paint()
  }
  function present(){
    const result=simulate(d,state)
    if(result&&connected())preview({result,state:{...state},second})
  }
  function paint(){
    const r=simulate(d,state)
    $('mk-less').disabled=!(state.discount>0)
    $('mk-down').disabled=!(state.fx>10)
    $('openBrief').disabled=$('oh-send').disabled=!connected()||!r
    linkNext($('openBrief'),document.documentElement.lang!=='en')
    guide?.(r,state)
    $('oh-status').textContent=connected()?t('買家只看到你提出的條件。','Only your proposal reaches the buyer.'):t('交接已結束。','Session ended.')
    if(!r){
      for(const id of ['oh-fig','oh-chart','oh-limits','oh-advice','mk-impact'])$(id).replaceChildren()
      $('oh-reason').textContent=t('請補齊欄位。匯率 10–100，讓價 0–100%，目標填整數。','Complete all fields. FX 10–100, discount 0–100%, whole-dollar target.')
      return
    }
    const room=r.profit-state.target
    $('oh-fig').innerHTML=`<div><span>${t('扣息後邊際貢獻','After interest')}</span><b>${money(r.profit)}</b></div><div class="${room<0?'oh-down':'oh-up'}"><span>${t('與目標差額','Against target')}</span><b>${change(room)}</b></div>`
    $('oh-chart').innerHTML=bridge(r,state.target,t,t(lz,le))+'<p class="oh-key">'+t('目標 ','Target ')+fmt(state.target)+' · '+t('未收 ','Unpaid ')+'US$'+fmt(r.open)+'</p>'
    $('oh-reason').textContent=t('收款匯率每跌 1 元，','A one-point FX drop ')+(Math.abs(r.net)<1e-8?t('沒有淨曝險','has no effect'):r.net>0?t('少收約 NT$','costs NT$')+fmt(r.net):t('淨支出少約 NT$','saves NT$')+fmt(r.net))+t('。先看尾款和同日美元支出的差額。',' after offsetting USD outlays.')
    $('mk-impact').textContent=(included?t('已在上一頁列支。','Already booked. '):d.id==='ae'&&state.event&&!d.bank?t('原案免短借，延收未新增利息。','No loan, no additional interest.'):t('本項影響 NT$','Change NT$')+change(r.afterEvent-r.afterFX))+' · '+t('讓價基數 ','Discount base ')+'US$'+fmt(r.free)
    const btn=(k,label,n,caption)=>`<button id="apply-${k}" ${n===null?'disabled':''}><span>${label}</span><b>${n===null?t('不適用','N/A'):n.toFixed(2)+(k==='discount'?'%':'')}</b><span>${caption}${n===null?'':' ↗'}</span></button>`
    $('oh-limits').innerHTML=btn('discount',t('餘款最多可讓','Max balance cut'),r.maximum,t('匯率 ','FX ')+state.fx)+btn('fx',t('最低收款匯率','Minimum FX'),r.minimum,r.net<=1e-8?t('無正美元部位','No net USD inflow'):t('讓價 ','Cut ')+state.discount+'%')
    $('apply-discount').onclick=()=>{apply('discount',r.maximum);$('apply-discount').focus({preventScroll:true})}
    $('apply-fx').onclick=()=>{apply('fx',r.minimum);$('apply-fx').focus({preventScroll:true})}
    const title=d.hold?t('先解決履約風險','Resolve the hold first'):r.offer===null?t('暫緩讓價','Hold the discount'):r.offer===0?t('先維持原價','Hold the price'):t('餘款試讓 ','Try ')+r.offer+'%'
    const desc=d.hold?t('原案仍須重核，不能靠調價放行。','The original hold remains. Price cannot clear it.'):r.offer===null?t('沒有可讓餘款，或原價仍未達標。','No eligible balance or full price falls short.'):t('調整後約 NT$','Revised result: NT$')+money(r.adjusted)+t('。仍待主管核准。',' · Pending approval.')
    $('oh-advice').innerHTML='<h2>'+title+'</h2><p>'+desc+'</p>'
  }
  mount();window.scrollTo(0,0)
  return {preview:present,render:mount,paint,review(){
    const r=simulate(d,state)
    if(!r)return
    state.discount=r.offer??0
    if(!included)state.event=true
    second=true;invalidate();mount();$('mk-impact').scrollIntoView({block:'center'})
  }}
}
