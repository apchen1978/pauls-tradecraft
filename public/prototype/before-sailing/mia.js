import {guideFor,fxNote} from './case-guide.js?v=auto'
import {progress,linkNext} from '../trade-radar/deal-progress.js?v=auto'
import {createBrief} from './decision-brief.js?v=auto'
let report,spoken=false
import {sydney} from '../after-rate-decision/receivable.js?v=auto'
import {markets} from '../after-rate-decision/markets.js?v=auto'
let screen
import {validLot,quote} from './mia-model.js?v=auto'
const $=id=>document.getElementById(id)
let en=new URLSearchParams(location.search).get('lang')==='en'
const t=(z,e)=>en?e:z
const updateSummary=guideFor(t,()=>report?.review())
function currentLot(){
  const q=quote(lot,state)
  return {id:'au',line:t('套環 ','Sleeves ')+lot.qty+' × US$'+(lot.cents/100).toFixed(2),
    term:t('預付 ','Deposit ')+state.pct+'%',valid:!!q,sales:q?.sales,gap:q?.trial.shortfall}
}

const usd=v=>(v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:Number.isInteger(v)?0:2})
const source=window.opener
const origin=location.origin==='http://127.0.0.1:49741'?'http://127.0.0.1:49742':'https://apchen1978.github.io'
let lot,port,until,reply=false,revision=0
const defaults={cash:1500,days:60,rate:5,extra:0,pct:30,lids:false}
let state={...defaults}
function language(){
  document.documentElement.lang=en?'en':'zh-Hant'
  $('fund-route').hidden=!lot
  $('fund-route').innerHTML=progress(screen?5:4,!en)
  $('lang').textContent=t('EN','中文')
  $('home').textContent='← '+t('離港之前','Before Sailing')
  $('home').href='./?lang='+t('zh','en')
  document.title=t('離港之前','Before Sailing')+' · Mia / Sydney'
  if(screen){screen.render();return}
  if(!lot){
    $('desk').innerHTML='<section class="hero"><small>WELL SAID　/　SYDNEY</small><h1>'+t('先到談判桌選方案 C','Start with Plan C')+'</h1><p>'+t('從 Mia 的復盤開啟試算。若交接已結束，請回原分頁重新開啟。','Open this worksheet from Mia’s review. If the link expired, reopen it there.')+'</p><a href="'+origin+(origin.includes('127.0')?'':'/well-said')+'/codex/mia.html?buyer=au&lang='+t('zh','en')+'">Well Said →</a></section>'
    return
  }
  const field=(key,label,maximum,step=1)=>'<label>'+label+'<input id="'+key+'" type="number" min="'+(key==='days'?1:0)+'" max="'+maximum+'" step="'+step+'" value="'+(state[key]??'')+'"></label>'
  $('desk').innerHTML=`
  <section class="hero"><small>WELL SAID　 /　 MIA LAWSON　 ·　 ${lot.base} → C</small>
  <h1>${t('有賺頭，墊得起嗎？','Profitable. But can we fund it?')}</h1>
  <p>${t('白馬保溫瓶 · 300 支　｜　通用蓋 ＋ 可換品牌套環','300 insulated bottles · Standard lids + removable branded sleeves')}</p>
  <div class="numbers" id="numbers"></div></section>
  <div class="columns"><section class="sheet"><small>USD　 /　 ${t('資金安排','CASH PLAN')}</small>
  <h2>${t('先看收付款的時間差','When does cash change hands?')}</h2>
  <p>${t('示範假設：先收預付，再全額付廠，尾款一次收回。','Illustration: collect deposit, pay all costs up front, collect the balance in one payment.')}</p>
  <div class="fields">${field('cash',t('自有資金 $','Cash available $'),1000000)}${field('days',t('尾款入帳日（第幾天）','Balance due · day'),365)}
  ${field('rate',t('短借年息 %','Loan APR %'),100,0.001)}${field('extra',t('其他首批費用 $','Other upfront costs $'),1000000)}</div>
  <label class="check"><input type="checkbox" id="lids" ${state.lids?'checked':''}>${t('另有 700 個舊蓋須付款（加 $560）','Also pay for 700 legacy lids (+$560)')}</label>
  <details><summary>${t('核對方案 C 的成本明細','Check the Plan C breakdown')}</summary><div id="breakdown"></div></details>
  <button id="reset">${t('重設試算','Reset illustration')}</button></section>
  <section class="sheet right"><small>MIA　 /　 ${t('試談條件','COUNTEROFFER')}</small>
  <h2 id="stage"></h2><div class="terms">${field('pct',t('試談預付 %','Deposit %'),100,0.1)}
  <button id="floor"></button></div>
  <div id="comparison" aria-live="polite"></div>
  <button id="fxDesk">${t('進入《一碼之後》試匯率與讓價','Test FX & discounts in After the Rate Decision')} →</button>
  <button class="action" id="return"></button>
  <p id="msg" role="status"></p></section></div>
  <footer>${t('示範資料 · 成效未驗證。美元計價，按實際缺口單利試算，全年 365 天。打樣、洗測及其他未列支出請另填。尚待品牌核色與主管核准。','Illustration only · outcomes unverified. USD, simple interest on the gap over 365 days. Add samples, wash tests and other missing costs. Brand and management sign-off pending.')}</footer>`
  for(const k of Object.keys(defaults))$(k).oninput=()=>{
    state[k]=k==='lids'?$(k).checked:$(k).validity.valid&&$(k).value!==''?$(k).valueAsNumber:null
    change()
  }
  $('floor').onclick=()=>{state.pct=quote(lot,state).min;$('pct').value=state.pct;change()}
  $('reset').onclick=()=>{state={...defaults};change();language();$('reset').focus()}
  $('return').onclick=send
  $('fxDesk').onclick=()=>{
    const deal=sydney(lot,quote(lot,state),state)
    if(!deal||!port)return
    invalidate()
    $('fund-route').innerHTML=progress(5,!en)
    screen=markets(deal,t,{
      guide:fxNote(updateSummary,currentLot),
      preview:fx=>report.open({ticket:lot,input:state,reply,fx},spoken),
      invalidate,connected:()=>!!port,
      back(){
        invalidate();screen=null
        document.body.classList.remove('oh-mode')
        $('home').onclick=null
        document.querySelector('header div').textContent='SYDNEY　 /　 USD'
        language();$('fxDesk').focus()
      },
      send(summary){
        if(!port)return
        port.postMessage({v:1,type:'market',revision,...summary})
        source.focus()
      }
    })
  }
  draw()
}
function invalidate(){
  spoken=false;report?.close()
  port?.postMessage({v:1,type:'invalidate',revision:++revision})
}
function change(){
  reply=false
  invalidate()
  draw()
}
function draw(){
  const q=quote(lot,state)
  const {cash,pct}=state
  $('stage').textContent=reply?t('Mia 的還價，夠嗎？','Does Mia’s counter work?'):t('把預付款當成談判條件','Negotiate the deposit')
  $('fxDesk').disabled=$('return').disabled=!q||!port
  linkNext($('fxDesk'),!en)
  updateSummary('au',4,currentLot())
  $('return').textContent=t('帶條件回去跟 Mia 談','Negotiate with Mia')+' →'
  $('msg').textContent=!port?t('連線已結束，請從復盤重新開啟。','Session ended. Reopen from the review.'):t('回傳試談比例、缺口與最低預付給私人教練。買家只看到你選的提案。','Send the rate, gap and minimum to your private coach. Mia sees only the proposal you choose.')
  $('floor').disabled=q?.min==null
  $('floor').textContent=q?.min==null?t('無可用比例','No rate available'):t('套用免借款最低預付 ','Use minimum to avoid borrowing ')+q.min+'%'
  if(!q){
    for(const id of ['numbers','breakdown'])$(id).replaceChildren()
    $('comparison').textContent=t('請補齊數字。金額填整數 0–1,000,000，天數 1–365，年息與預付 0–100%。預付最多一位小數。','Complete all fields. Whole dollars 0–1,000,000, 1–365 days, APR and deposit 0–100%. Deposit to one decimal.')
    return
  }
  const {sales,spend,net,base,trial}=q
  const amount=(label,n)=>'<div>'+label+'<b>'+usd(n)+'</b></div>'
  $('numbers').innerHTML=amount(t('折後訂單','Sales'),sales)+amount(t('首批支出','Upfront costs'),spend)+amount(t('扣息前邊際貢獻','Pre-interest'),net)
  $('breakdown').innerHTML=amount('300 × $11　− '+lot.cut+'%',sales)+amount(t('含蓋 300 × $6','Incl. lids · 300 × $6'),q.goods)+amount(lot.qty+' × '+usd(lot.cents/100),q.sleeves)+amount(t('舊蓋另付','Legacy lids'),q.old)+amount(t('其他費用','Other costs'),state.extra)+'<p>'+t('通用蓋假設同價。首批吸收全部套環成本，餘 ','Same price assumed for standard lids. All sleeves charged now. Unused: ')+(lot.qty-300)+t(' 個。預估量和代存都不抵貨款。',' units. Forecasts and storage do not count as payment.')+'</p>'
  const bar=(label,r)=>`<div class="bar"><div>${label}<strong class="${r.shortfall?'amber':''}">${r.shortfall?t('缺 ','Gap ')+usd(r.shortfall):t('餘 ','Free ')+usd(cash-r.peak)}</strong></div><meter min="0" max="${spend}" value="${r.peak}"></meter><p>${t('最高墊款 ','Peak ')+usd(r.peak)+' / '+t('首批支出 ','Upfront ')+usd(spend)+' · '+t('自有 ','Cash ')+usd(cash)}</p></div>`
  $('comparison').innerHTML=bar(t('未收預付','No deposit'),base)+bar((reply?'Mia · ':t('試談 ','Proposed '))+pct+'%',trial)+
    amount(t('先收預付','Deposit received first'),sales*pct/100)+amount(t('預估利息','Estimated interest')+' · '+trial.days+t(' 天',' days'),trial.interest)+amount(t('扣息後邊際貢獻','After interest'),trial.after)+
    '<aside>'+ (trial.after<=0?t('暫緩。預付能改善現金流，仍要重談價格或成本。','Hold. A deposit improves timing. Revisit price or costs.'):trial.shortfall?t('仍須籌資。先談提高預付，或請財務確認短借。','Funding needed. Seek a larger deposit or confirm financing.'):t('自有資金可支應。先確認套環報價與洗測，再送主管核決。','Cash covers this lot. Confirm sleeve pricing and wash tests before sign-off.'))+'</aside>'
}
function send(){
  const q=quote(lot,state)
  if(!port||!q)return
  port.postMessage({type:'coach',v:1,pct:state.pct,min:q.min,gap:q.trial.shortfall,revision})
  $('msg').textContent=t('已送回私人教練。請切回 Well Said 原分頁。','Sent. Switch to the original Well Said tab.')
  if(!reply)source.focus()
}
function end(){
  report?.close()
  port?.close();port=null
  window.removeEventListener('message',start)
  if(screen)screen.paint()
  else if(lot)draw()
}
function start(e){
  if(e.source!==source||e.origin!==origin||e.data?.type!=='mia:lot'||!validLot(e.data)||e.ports.length!==1)return
  window.removeEventListener('message',start)
  clearTimeout(until)
  lot=e.data;port=e.ports[0]
  window.opener=null
  report=createBrief(lot,()=>!!port)
  port.onmessage=({data:d})=>{
    if(d?.v!==1)return
    if(d.type==='brief:review'){
      if(report.accept(d)){
        port.postMessage({v:1,type:'brief:ready'})
        if(screen)screen.paint()
        else draw()
      }
      return
    }
    if(d.type==='brief:open'&&screen&&d.revision===revision&&typeof d.spoken==='boolean'){
      spoken=d.spoken;screen.preview();return
    }
    if(d.type==='end')return end()
    if(screen){
      if(d.type==='extend'&&d.revision===revision)screen.review()
      return
    }
    if(d.type!=='counter'||d.revision!==revision||!Number.isFinite(d.pct)||d.pct<0||d.pct>100)return
    state.pct=d.pct;reply=true;revision++;language()
    $('stage').scrollIntoView({block:'center'})
    send()
  }
  until=setTimeout(end,20*60*1000)
  language()
}
$('lang').onclick=()=>{en=!en;language()}
language()
if(source){
  window.addEventListener('message',start)
  source.postMessage({type:'mia:ready',v:1},origin)
  until=setTimeout(end,10000)
}
window.addEventListener('pagehide',()=>{port?.postMessage({v:1,type:'end'});end()})
