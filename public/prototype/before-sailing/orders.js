import {guideFor,fxNote} from './case-guide.js?v=auto'
import {progress,linkNext} from '../trade-radar/deal-progress.js?v=auto'
import {createBrief} from './decision-brief.js?v=auto'
let report,spoken=false
import {firstLot} from '../after-rate-decision/receivable.js?v=auto'
import {markets} from '../after-rate-decision/markets.js?v=auto'
import {exposure} from '../after-rate-decision/ohio-model.js?v=auto'
import {desk} from '../after-rate-decision/ohio.js?v=auto'
let screen
import {scenario,calculate,valid} from './routes.js?v=auto'
const $=k=>document.getElementById(k)
const openerWindow=window.opener
const origin=location.origin==='http://127.0.0.1:49741'?'http://127.0.0.1:49742':'https://apchen1978.github.io'
const usd=v=>(v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:Number.isInteger(v)?0:2})
let en=new URLSearchParams(location.search).get('lang')==='en'
const t=(z,e)=>en?e:z
const updateSummary=guideFor(t,()=>report?.review())
function currentLot(){
  const s=scenario(ticket,t),r=calculate(s,input)?.[stage]
  const amount=r?(s.fixed?usd(r.value):r.value+'%'):''
  return {id:ticket.id,line:s.line,term:s.label+' '+amount,valid:!!r,sales:r?.sales,gap:r?.shortfall}
}

let ticket,port,clock,input,revision=0,stage=1
function defaults(s){
  return {cash:s.cash,days:s.days,apr:5,price:s.price,cost:s.cost,fees:0,stress:false}
}
function render(){
  const s=scenario(ticket,t)
  $('home').textContent='← '+t('離港之前','Before Sailing')
  $('home').href='./?lang='+t('zh','en')
  $('lang').textContent=t('EN','中文')
  document.documentElement.lang=t('zh-Hant','en')
  $('fund-route').hidden=!ticket
  $('fund-route').innerHTML=progress(screen?5:4,!en)
  if(screen){
    document.title=t('一碼之後','After the Rate Decision')+' · Dave Miller'
    screen.render()
    return
  }
  if(!s){
    $('desk').innerHTML='<section class="hero"><small>WELL SAID / PLAN C</small><h1>'+t('回到復盤，選一筆方案 C','Choose Plan C in your review')+'</h1><p>'+t('請從原談判分頁開啟。','Open this page from your original negotiation tab.')+'</p></section>'
    return
  }
  document.title=s.name+' · '+t('離港之前','Before Sailing')
  input??=defaults(s)
  const field=(k,label,step=1,max=1000000)=>`<label>${label}<input type="number" id="${k}" value="${input[k]??''}" min="${k==='days'?1:['cost','price'].includes(k)?0.01:0}" step="${step}" max="${max}"></label>`
  const art={ae:'wallpaper',jp:'bowl',uk:'umbrella',de:'curtain',us:'carryon',sg:'backpack','tools-us':'tools'}[ticket.id]
  const custom=!['ae','tools-us'].includes(ticket.id)
  const fields=field('cash',t('可動用資金 $','Available cash $'))+field('days',t('尾款入帳日','Balance due · day'),1,365)+
    (custom?field('price',t('售價／件 $','Sale per unit $'),0.01,500)+field('cost',t('基本成本／件 $','Base cost per unit $'),0.01,500):'')+
    field('apr',t('短借年息 %','Loan APR %'),0.01,100)+field('fees',t('其他首批支出 $','Other costs $'),1,100000)
  $('desk').innerHTML=`<section class="hero case"><img alt="" src="../trade-radar/${art}-800.webp"><small>${s.city.toUpperCase()}　/　${s.name.toUpperCase()}　 ·　${ticket.base} → C</small>
    <h1>${s.title}</h1><p>${s.line}</p><div id="numbers" class="numbers"></div></section>
    <div class="columns"><section class="sheet"><small>USD　 /　${t('首批風險','EXPOSURE')}</small>
    <h2>${t('錢押在哪裡？','Where is cash tied up?')}</h2>
    <p>${s.detail}</p>
    <div class="fields">${fields}</div>
    ${s.stress?'<label class="check"><input id="stress" type="checkbox" '+(input.stress?'checked':'')+'>'+s.stress+'</label>':''}
    <div id="basis"></div><p class="assumed">${t('新增財務數字均為示範假設。先收預付款，再付首批支出，尾款一次收回。天數自付款日起算。','Added financial figures are illustrative. Collect advances first, fund costs on day zero, then collect the balance once.')}</p>
    <button id="reset">${t('重設試算','Reset')}</button></section>
    <section class="sheet right"><small>PLAN C　 /　${t('談判籌碼','TRADE-OFF')}</small>
    <h2>${s.label}</h2>
    <div class="pick"></div><div id="comparison" aria-live="polite"></div>
    <button id="fxDesk">${t('進入《一碼之後》試匯率與讓價','Test FX & discounts in After the Rate Decision')} →</button>
    <button class="action" id="return">${t('回到談判桌','Back to the buyer')} →</button>
    <p id="msg" role="status"></p></section></div>
    <footer>${t('合成案例，成效未驗證。金額為美元，年息以 365 天單利計。只計已列費用，未取得訂單或核准。','Simulated case. Outcomes unverified. USD, 365-day simple interest. Listed costs only. No order or approval.')}</footer>`
  for(const k of Object.keys(input)){
    if(!$(k))continue
    $(k).oninput=()=>{
      input[k]=k==='stress'?$(k).checked:$(k).validity.valid&&$(k).value!==''?$(k).valueAsNumber:null
      change()
    }
  }
  $('reset').onclick=()=>{input=defaults(s);stage=1;change();render();$('reset').focus()}
  $('return').onclick=send
  if($('fxDesk'))$('fxDesk').onclick=()=>{
    const r=calculate(s,input)?.[stage],deal=ticket.id==='tools-us'?exposure(s,r,input,stage):firstLot(ticket.id,s,r,input,stage)
    if(!deal||!port)return
    invalidate()
    $('fund-route').innerHTML=progress(5,!en)
    screen=(ticket.id==='tools-us'?desk:markets)(deal,t,{
      guide:fxNote(updateSummary,currentLot),
      preview:fx=>report.open({ticket,input,stage,fx},spoken),
      invalidate,connected:()=>!!port,
      back(){
        invalidate();screen=null
        document.body.classList.remove('oh-mode')
        $('home').onclick=null
        document.querySelector('header div').textContent='TRADE　 /　 USD'
        render();$('fxDesk').focus()
      },
      send:summary=>{
        if(!port)return
        port.postMessage({v:1,type:ticket.id==='tools-us'?'ohio':'market',revision,stage,...summary})
        openerWindow.focus()
      }
    })
  }
  draw()
}
function invalidate(){
  spoken=false;report?.close()
  port?.postMessage({type:'invalidate',revision:++revision,v:1})
}
function change(){
  invalidate()
  draw()
}
function draw(){
  const s=scenario(ticket,t),list=calculate(s,input),r=list?.[stage],start=list?.[0]
  const labels=[t('原案','Initial'),t('我方試提','Offer'),t('模擬還價','Counter')]
  const word=v=>s.fixed?usd(v):v+'%'
  const pick=document.querySelector('.pick')
  if(!pick.children.length){
    pick.innerHTML=s.terms.map((v,i)=>`<button aria-pressed="false">${labels[i]}<b>${word(v)}</b></button>`).join('')
    Array.from(pick.children).forEach((b,i)=>b.onclick=()=>{stage=i;change()})
  }
  Array.from(pick.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)))
  if($('fxDesk'))$('fxDesk').disabled=!port||!r||(ticket.id==='tools-us'&&!exposure(s,r,input,stage))
  linkNext($('fxDesk'),!en)
  updateSummary(ticket.id,4,currentLot())
  $('return').disabled=!r||!port
  $('msg').textContent=port?t('僅把選項與試算結果帶給私人教練。買家看不到資金底線。','Only your coach sees the funding result. Cash limits stay private.'):t('交接已結束，請從復盤重開。','Connection ended. Reopen from your review.')
  if(ticket.id==='tools-us'&&port&&r&&input.apr>30)$('msg').textContent=t('《一碼之後》支援年息 0–30%。請先核對利率。','After the Rate Decision accepts 0–30% APR. Check the rate first.')
  if(!r){
    $('numbers').replaceChildren();$('basis').replaceChildren()
    $('comparison').textContent=t('請核對所有數字與單位，預收不可超過收入。天數 1–365。','Check amounts and units. Advance cannot exceed sales. Days: 1–365.')
    return
  }
  const row=(label,n)=>'<div>'+label+'<b>'+usd(n)+'</b></div>'
  const main=s.qty*input.cost
  $('basis').innerHTML=row(t('首批基本成本','Base cost')+' · '+s.qty+(s.extras?' × NT$470.40':' × '+usd(input.cost)),main)+
    row(t('餘量、專案及其他支出','Surplus, project & other costs'),Math.max(0,r.spent-main))
  $('numbers').innerHTML=row(t('訂單收入','Sales'),r.sales)+row(t('首批支出','Outlay'),r.spent)+row(t('扣息後邊際貢獻','After interest'),r.after)
  const bar=(label,q)=>`<div class="bar"><div>${label}<strong class="${q.shortfall?'amber':''}">${q.shortfall?t('缺 ','Gap ')+usd(q.shortfall):t('餘 ','Free ')+usd(input.cash-q.peak)}</strong></div>
    <meter min="0" max="${q.spent}" value="${q.peak}"></meter><p>${t('最高墊款 ','Peak ')+usd(q.peak)+t(' ／ 自有 ',' / Available ')+usd(input.cash)}</p></div>`
  const floor=r.min===null?t('全額預付仍不足','Even 100% falls short'):t('免借款至少預付 ','Minimum to avoid borrowing: ')+r.min+'%'
  $('comparison').innerHTML=bar(labels[0]+' · '+word(start.value),start)+(stage?bar(labels[stage]+' · '+word(r.value),r):'')+
    (s.extras?row(t('買方每組落地估算','Landed per set'),r.value+s.extras)+'<div>'+t('我方扣息前邊際貢獻率','Pre-interest margin')+'<b>'+r.margin.toFixed(2)+'%</b></div>':row(t('投產前收款','Collected up front'),r.advance+s.advance))+
    row(t('預估利息','Interest')+' · '+r.days+t(' 天',' days'),r.interest)+row(t('扣息後邊際貢獻','After interest'),r.after)+
    '<p class="floor">'+floor+t(' · 只看資金',' · Cash only')+'</p>'+
    '<aside><b>'+(r.hold?t('暫緩，先重核條件','Hold for review'):r.shortfall?t('仍有缺口，先問財務','Funding gap · consult finance'):t('資金足夠，仍待核准','Funded · approval pending'))+'</b><br>'+s.guard+'</aside>'
}
function send(){
  const s=scenario(ticket,t),r=calculate(s,input)?.[stage]
  if(!port||!r)return
  port.postMessage({v:1,type:'result',revision,stage,gap:r.shortfall,hold:!!r.hold,after:r.after})
  $('msg').textContent=t('回原 Well Said 分頁看雙教練。','Switch back to Well Said for coaching.')
  openerWindow.focus()
}
function close(){
  report?.close()
  clearTimeout(clock)
  window.removeEventListener('message',start)
  port?.close();port=null
  if(screen)screen.paint()
  else if(ticket)draw()
}
function start(e){
  if(e.origin!==origin||e.source!==openerWindow||!valid(e.data)||e.ports.length!==1)return
  window.removeEventListener('message',start)
  clearTimeout(clock)
  window.opener=null
  ticket=e.data;port=e.ports[0]
  report=createBrief(ticket,()=>!!port)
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
    if(d.type==='end')return close()
    if(screen){
      if(d.type==='extend'&&d.revision===revision)screen.review()
      return
    }
    if(d.type==='counter'&&d.revision===revision&&stage===1){
      stage=2;revision++;draw();send()
    }
  }
  clock=setTimeout(close,1200000)
  render()
}
$('lang').onclick=()=>{en=!en;render()}
render()
if(openerWindow){
  window.addEventListener('message',start)
  openerWindow.postMessage({type:'route:ready',v:1},origin)
  clock=setTimeout(close,10000)
}
window.addEventListener('pagehide',()=>{port?.postMessage({type:'end',v:1});close()})