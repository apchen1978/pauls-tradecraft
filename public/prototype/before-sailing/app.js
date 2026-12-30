import { treasury } from './treasury.js?v=auto';
import { tide } from './tide.js?v=auto';
import { harbor } from './harbor.js?v=auto';
import { goal,limit,ceiling,quoteAllowed,model,buffer,dye,outstanding } from './economics.js?v=auto';
import { renderDeskPing,renderCrossCall,renderProbe,quoteMood,renderTrapInspector,renderCastDossier,loadCodex,recordEnding,classifyEnding,renderCodex } from './story.js?v=auto';

const $ = selector => document.querySelector(selector);
const water = tide($('#tide'));
const sunset = harbor($('canvas'));
let en = new URLSearchParams(location.search).get('lang') === 'en';
const t = (zh,english) => en ? english : zh;
const money = n => (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US');
const rate = p => '$'+(p/100).toFixed(2);
const dayText = day => t('第 '+day+' 天','Day '+day);
const times = ['17:40','17:47','17:53','17:58','18:00'];
const beats = [
  ['來電','Incoming'],
  ['第一通','Call 1'],
  ['開價','Offer'],
  ['條款','PO clause'],
  ['拍板','Outcome']
];
const initial = () => ({step:0,calls:[],split:false,credit:false,price:1150,decision:'',delay:0,day:105,batch:'',translated:false,pin:'receipt',rv:0,probed:{},trap:''});
let s = initial();
const past = [];
let playTimer = 0;
let copyFeedback = '';
let copyFeedbackTimer = 0;

const signed = () => s.decision==='signed';
const held = () => s.decision==='decline';
const line = (heading,sub='') => `<div class="pt-line"><span class="pt-question">${heading}</span><span class="pt-caption">${sub}</span></div>`;
const button = (key,text,cls='pt-action') => `<button type="button" data-do="${key}" class="${cls}">${text}</button>`;
const choice = (id,name,txt) => button(id,`<span class="pt-who">${name}</span><span>${txt}</span><span class="pt-arrow" aria-hidden="true">›</span>`,'pt-choice');
const glyph = {buy:['採','B'],site:['工','S'],mill:['廠','M']};
const callCard = (k,name,txt) => button(k,`<span class="pt-avatar" aria-hidden="true">${en?glyph[k][1]:glyph[k][0]}<i></i></span><span class="pt-callbody"><span class="pt-who">${name}</span><span>${txt}</span></span><span class="pt-ring" aria-hidden="true">${t('撥出','Call')} ›</span>`,'pt-choice pt-call');
const callsLeft = () => `<div class="pt-tokens" role="img" aria-label="${t('剩餘通話','Calls left')} ${2-s.calls.length}">${[0,1].map(i=>`<i class="${i<s.calls.length?'is-used':''}"></i>`).join('')}<span>${t('剩 '+(2-s.calls.length)+' 通','Calls left: '+(2-s.calls.length))}</span></div>`;
const toggle = (id,label) => `<label class="pt-tick pt-switch"><input type="checkbox" id="${id}" ${s[id]?'checked':''}><span class="pt-sw-body"><b>${label}</b><small class="pt-fx" data-fx="${id}"></small></span></label>`;

const phone = {
  intro: {
    name:['Mia Tan','Mia Tan'], job:['新加坡 · 飯店採購經理','Singapore · Purchasing manager'],
    voice:['Paul，第一間飯店的東、西兩翼要 2,400 m² 壁布。每平方公尺從 $12.50 降到 $11.50，免訂金，裝船後 90 天付。六點前你點頭，我就下單。後面還有四間。', 'Paul, we need 2,400 m² of wallcovering for both wings of our first hotel. Can you do $11.50 per m² instead of $12.50, with no deposit and 90 days from shipment? Say yes by six and the order is yours. Four more hotels could follow.']
  },
  buy:{
    name:['Mia Tan','Mia Tan'], job:['採購經理','Buyer'],
    ask:['先不算後面四間，這一間還有多少預算？','Leaving the other four hotels aside, how much room is there in this budget?'],
    voice:['老實說，後面四間還沒核准。這一間我還有 $720 可以調度。工程部省下的錢也可以全數轉進壁布預算。','The other four hotels haven’t been approved. I can add $720 to this order. Any savings on site can go toward the wallcovering too.'],
    memo:['本單預算可加 $720（+$0.30/m²），後續四館未定。','Extra $720 for this order (+$0.30/m²). Four hotels still unconfirmed.'],
    unchecked:['尚未向採購確認預算上限與後續四館狀態。','Extra budget and the four follow-on hotels remain unchecked.']
  },
  site:{
    name:['林主任','Ms Lin'], job:['工地主任','Site manager'],
    ask:['東翼和西翼，真的要同一天到貨嗎？','Do both wings really need delivery on the same day?'],
    voice:['西翼要晚 105 天才開工。分兩批、各出 1,200 m²，剛好能省下 $1,440 倉租。採購同意把這筆錢加進壁布預算。','The west wing starts 105 days later. Two shipments of 1,200 m² each, 105 days apart, save us $1,440 in storage. Purchasing can put that toward the order.'],
    memo:['分兩批相隔 105 天，省下 $1,440 倉租（+$0.60/m²）。','Two shipments 105 days apart free up $1,440 in storage (+$0.60/m²).'],
    unchecked:['尚未向工地確認是否能分批出貨。','Split-shipment schedule on site remains unchecked.']
  },
  mill:{
    name:['許先生','Mr Hsu'], job:['布廠負責人','Mill director'],
    ask:['這批布款，能留一部分等我收款再付嗎？','Could part of my payment wait until the buyer pays me?'],
    voice:['交情歸交情，我也要發薪水。每批裝船先付六成布款，四成留到裝船後第 100 天。整單多收 $300，按出貨量分攤。','I have a payroll to meet too, Paul. Pay 60% of each lot on shipment and 40% on day 100. The $300 fee for the whole order is payable in proportion to each shipment.'],
    memo:['六成裝船現付，四成第 100 天付；整單加 $300。','60% on shipment, 40% on day 100; total fee $300.'],
    unchecked:['尚未向布廠詢問延期付款方案。','Mill credit terms remain unchecked.']
  },
  po:{
    name:['Mia Tan','Mia Tan'], job:['採購單 · 付款條款','Purchase order · Payment terms'],
    voice:['買方應於每批貨物送達工地並簽收之日起第 90 天，全額支付該批貨款。','Payment in full is due 90 days from the date each shipment is received and signed for at the project site.']
  }
};

function stopPlayback(){
  if(playTimer){
    clearInterval(playTimer);
    playTimer=0;
  }
}

function progressRail(){
  const el=$('#progress');
  if(!el)return;
  el.setAttribute('aria-label',t('談判進度','Negotiation timeline'));
  el.innerHTML=beats.map((b,i)=>{
    const cls=i<s.step?'is-done':i===s.step?'is-now':'';
    return `<div class="pt-step ${cls}"${i===s.step?' aria-current="step"':''}><i></i><b>${times[i]}</b><span>${t(b[0],b[1])}</span></div>`;
  }).join('');
}

function meterSvg(val, max, mark, isGood, dangerAfterMark){
  const clamped=Math.max(0,Math.min(max,val));
  const fillW=(clamped/max*200).toFixed(1);
  const markX=(mark/max*200).toFixed(1);
  const dangerW=(200-mark/max*200).toFixed(1);
  return `<svg class="pt-meter" viewBox="0 0 200 10" aria-hidden="true">
    <rect class="pt-meter-track" x="0" y="3" width="200" height="4" rx="2"/>
    ${dangerAfterMark?`<rect class="pt-meter-danger" x="${markX}" y="3" width="${dangerW}" height="4" rx="2"/>`:''}
    <rect class="pt-meter-fill ${isGood?'is-good':'is-bad'}" x="0" y="3" width="${fillW}" height="4" rx="2"/>
    <line class="pt-meter-mark" x1="${markX}" y1="0.5" x2="${markX}" y2="9.5"/>
  </svg>`;
}

function pinUI(){
  const ship=s.pin==='ship';
  const a=model(s,false), b=model(s,true);
  return `<div class="pt-pin" id="pt-pin" data-pin="${s.pin}">
    <div class="pt-pin-head">${t('拖曳「起算點」，看收款日怎麼移動','Drag the pin to choose when the 90 days start')}</div>
    <div class="pt-pin-track" id="pt-pin-track">
      <i class="pt-pin-line"></i>
      <i class="pt-pin-travel"></i>
      <button type="button" class="pt-pin-end is-left" data-do="pin-ship"><b>${dayText(0)}</b>${t('裝船日（提單上的日期）','On-board date (on the bill of lading)')}</button>
      <button type="button" class="pt-pin-end is-right" data-do="pin-receipt"><b>+20 ${t('天','days')}</b>${t('工地簽收日','Site receipt')}</button>
      <button type="button" class="pt-pin-thumb" role="slider" aria-valuemin="0" aria-valuemax="1" aria-valuenow="${ship?0:1}" aria-valuetext="${ship?t('裝船日','On-board date'):t('簽收日','Receipt date')}" aria-label="${t('付款起算點','Payment clock start')}"></button>
    </div>
    <div class="pt-pin-read" role="status">${pinRead(a,b)}</div>
  </div>`;
}
function pinRead(a,b){
  const column=(m,label,key)=>`<div class="pt-route" data-active="${s.pin===key}">
    <span>${label}</span>
    <strong>${dayText(m.flows.find(e=>e.kind==='in').day)}</strong>
    <strong class="${m.peak>limit?'pt-bad':'pt-good'}">${money(m.peak)}</strong>
    <span>${m.peak>limit?t('超額','Over limit'):t('額度內','Within limit')}</span>
  </div>`;
  const due=a.flows.find(e=>e.day>0&&e.kind!=='in');
  const pivot=due ? t(`${dayText(due.day)}要付${due.kind==='mill'?'布款尾款':'第二批出貨款'}。第一筆錢趕得上嗎？`,
    `${due.kind==='mill'?'Mill balance':'Second shipment'} due on day ${due.day}. Will the first payment arrive in time?`) :
    t('貨款全數先付。改起算日，能降低最高墊款嗎？','You pay in full up front. Can an earlier receipt reduce peak funding?');
  return `<div class="pt-routes">
    <div class="pt-route"><span>${t('起算日','Start')}</span><span>${t('首筆收款','First receipt')}</span><span>${t('最高墊款','Peak cash')}</span><span>${t('額度','Limit')} ${money(limit)}</span></div>
    ${column(a,t('裝船','Shipment'),'ship')}${column(b,t('工地簽收','Site receipt'),'receipt')}
  </div><div class="pt-pivot">${pivot}</div>`;
}
function setPin(pin){
  if(s.step!==3||s.pin===pin)return;
  s.pin=pin;
  updateLedger();
  $('#scene').innerHTML=message();
  document.querySelectorAll('#turn .pt-choice').forEach(el=>el.classList.toggle('is-suggested',(pin==='ship'&&el.dataset.do==='edited')||(pin==='receipt'&&el.dataset.do==='signed')));
  $('#pt-pin-track .pt-pin-thumb')?.focus({preventScroll:true});
}
function message() {
  const c=phone[s.step===0?'intro':s.step===3?'po':s.calls.at(-1)];
  const english=s.step===3 ? !s.translated : en!==s.translated;
  if(s.step===3){
    const raw=english?c.voice[1]:c.voice[0];
    const target=english?'received and signed for at the project site':'送達工地並簽收之日起第 90 天';
    const ship=english?'on board, as shown on the bill of lading':'提單所載裝船日起第 90 天';
    const marked=raw.replace(target,`<mark class="pt-clause-mark${s.pin==='ship'?' is-fixed':''}">${s.pin==='ship'?ship:target}</mark>`);
    return `${renderDeskPing(3,s.calls,en)}<div class="pt-head"><div class="pt-name">${t(...c.name)}<span>${t(...c.job)}</span></div>
      ${button('translate',english?'中文':'EN','pt-flat')}</div>
      <div class="pt-po-sheet">
        <div class="pt-po-stamp"><span>PO #SG-01 · ${t('付款條款草稿','PAYMENT CLAUSE DRAFT')}</span><span>${t('注意起算日','CHECK TRIGGER DATE')}</span></div>
        <div class="pt-voice" lang="${english?'en':'zh-Hant'}">${english?'“'+marked+'”':'「'+marked+'」'}</div>
        ${pinUI()}
        ${renderTrapInspector(s.trap,model(s,false),model(s,true),money,en)}
      </div>`;
  }
  const activeCall=s.calls.at(-1);
  return `${s.step===1?renderDeskPing(1,s.calls,en):''}<div class="pt-head"><div class="pt-name">${t(...c.name)}<span>${t(...c.job)}</span></div>
    ${button('translate',english?'中文':'EN','pt-flat')}</div>
    <div class="pt-voice" lang="${english?'en':'zh-Hant'}">${english?'“'+c.voice[1]+'”':'「'+c.voice[0]+'」'}</div>
    ${s.step?decisionNote():''}
    ${s.step===1?renderProbe(activeCall,s.probed,en):''}`;
}

function renderDossier(){
  const el=$('#dossier');
  if(!el)return;
  if(s.step===0||s.step===4){ el.innerHTML=''; return; }
  const verified=s.calls.map(k=>`<li><span class="pt-badge is-fact">${t('已查證','Verified')}</span><span><strong>${t(...phone[k].name)}</strong> · ${t(...phone[k].memo)}</span></li>`).join('');
  const missed=['buy','site','mill'].filter(k=>!s.calls.includes(k)).map(k=>`<li class="is-unknown"><span class="pt-badge is-open">${t('未確認','Unknown')}</span><span>${t(...phone[k].unchecked)}</span></li>`).join('');
  const ceilingBadge=s.step===2?`<span class="pt-ceiling-pill">${t('目前可談上限','Unlocked ceiling')} ${rate(ceiling(s))}/m²</span>`:'';
  el.innerHTML=`<section class="pt-dossier" aria-label="${t('桌上談判筆記','Desk notes')}">
    <div class="pt-dossier-head"><span class="pt-dossier-title">${t('桌上筆記 · 事實與未知','DESK NOTES · VERIFIED VS UNKNOWN')}</span>${ceilingBadge}</div>
    <ul class="pt-dossier-list">${verified}${missed}</ul>
  </section>`;
}

function decisionNote(){
  if(!s.step){
    const m=model(s);
    return `<div class="pt-stakes">
      <div>${t('邊際貢獻已達標','Contribution meets target')}<b>${money(m.net)}</b></div>
      <div>${t('但資金還差','Funding shortfall')}<b>${money(m.peak-limit)}</b></div>
    </div>`;
  }
  // Reconstruct the terms unlocked by the calls, independent of later option toggles.
  const before=past[s.step-1];
  const after={...s,split:s.calls.includes('site'),credit:s.calls.includes('mill')};
  const delta=ceiling(after)-ceiling(before);
  const freed=model(before).peak-model(after).peak;
  const key=s.calls.at(-1);
  const effect=key==='buy'
    ?t(`可談單價提高 ${rate(delta)}/m²，最高墊款沒變。`,`Price ceiling up ${rate(delta)}/m². Peak funding is unchanged.`)
    :key==='site'
    ?t(`分批少墊 ${money(freed)}，多付一次出貨費。可談單價提高 ${rate(delta)}/m²。`,`Splitting saves ${money(freed)} in peak funding but adds a shipment fee. Price ceiling up ${rate(delta)}/m².`)
    :t(`多付 ${money(model(after).fee)} 延期費，最高墊款減少 ${money(freed)}。`,`A ${money(model(after).fee)} credit fee cuts peak funding by ${money(freed)}.`);
  return `<div class="pt-impact"><b>${t('這通電話','This call')}</b> ${effect}</div>`;
}

function options(){
  if(s.step<2){
    const title=s.step?t('下一個談判窗口','Next contact'):t('談判窗口','Negotiation contacts');
    return line(title,s.step?t('六點前要回覆','Reply by six'):t('18:00 前回覆','Reply by 18:00'))+
      callsLeft()+'<div class="pt-choices pt-callgrid">'+['buy','site','mill'].filter(k=>!s.calls.includes(k)).map(k=>callCard(k,t(...phone[k].job),t(...phone[k].ask))).join('')+'</div>';
  }
  if(s.step===2){
    return line(t('開出你的條件','Make your offer'),t('免訂金 · 每批裝船後 90 天','No deposit · 90 days from shipment'))+
      `<div class="pt-split"><label for="pt-cost">${t('每平方公尺報價','Unit price')}</label><span class="pt-price"><output for="pt-cost" id="quote"></output> <small>/ m²</small></span></div>
       <div class="pt-track" id="pt-track" aria-hidden="true"><i class="pt-track-fill"></i><i class="pt-track-over"></i><i class="pt-track-mark"></i><i class="pt-track-thumb"></i></div>
       <div class="pt-track-legend" aria-hidden="true"><span>${t('Mia 開價','Mia’s ask')} $11.50</span><span id="pt-track-cap"></span><span>$12.50</span></div>
       <p class="pt-hint">${t('拖曳圖上的圓點，或用下方滑桿、± 按鈕。','Drag the dot above, or use the slider and ± buttons.')}</p>
       <div class="pt-slide"><button type="button" data-do="minus" aria-label="${t('減五美分','Minus five cents')}">−</button>
       <input type="range" min="1150" max="1250" step="5" value="${s.price}" id="pt-cost">
       <button type="button" data-do="plus" aria-label="${t('加五美分','Plus five cents')}">+</button></div>
       <div class="pt-mood" id="pt-mood" role="status" aria-live="polite"></div>
       ${s.calls.includes('site')?toggle('split',t('分兩批出貨，每批出口前費用 $600','Two shipments, $600 in pre-export costs each')):''}
       ${s.calls.includes('mill')?toggle('credit',t('採用布廠的延期付款方案，加 $300','Take the mill’s credit terms for $300')):''}
       <div role="alert" class="pt-bad" id="reject"></div>
       <div class="pt-rack">${button('bid',t('向 Mia 模擬報價','Simulate offer to Mia'),'pt-action pt-primary')}</div>
       ${renderCrossCall(s.calls,en)}
       ${renderProbe(s.calls.at(-1),s.probed,en)}
       ${renderDeskPing(2,s.calls,en)}`;
  }
  if(s.step===3){
    return line(t('採購單來了。你簽嗎？','Would you sign this order?'),t('裝船到工地簽收需 20 天','Site receipt is 20 days after shipment'))+
      '<div class="pt-choices">'+
      choice('signed',t('照單簽回','Sign'),t('確認單價與數量，接受採購單條款。','Confirm the price and volume and accept the terms.'))+
      choice('edited',t('改一行字','Amend'),t('請改為每批提單所載裝船日起算 90 天。','Ask for 90 days from the on-board date on each bill of lading.'))+
      choice('decline',t('暫不接單','Hold'),t('先不承諾，保留下一次合作機會。','Leave room for another conversation.'))+'</div>';
  }
  return '';
}

function book(m){
  const text={ship:t('裝船付款','Shipping day'),mill:t('布款尾款','Mill balance'),in:t('收款','Receipt')};
  const tag=[t('全案','Order'),t('東翼','East'),t('西翼','West')];
  return `<table aria-label="${t('現金收支明細','Cash movements')}"><thead><tr>${[t('天數','Day'),t('事件','Event'),t('收支','Flow'),t('累計','Balance')].map(l=>'<th scope="col">'+l+'</th>').join('')}</tr></thead>
     <tbody>${m.flows.map(e=>`<tr><td>${e.day}</td><td>${tag[e.lot]} · ${text[e.kind]}</td><td>${e.n>0?'+':''}${money(e.n)}</td><td class="${e.cash===-m.peak?'pt-bad':''}">${money(e.cash)}</td></tr>`).join('')}</tbody></table>`;
}

const pct = p => Math.max(0,Math.min(100,(p-1150)));
function updateTrack(){
  const el=$('#pt-track');
  if(!el)return;
  const c=ceiling(s);
  el.style.setProperty('--pos',pct(s.price)+'%');
  el.style.setProperty('--cap',pct(c)+'%');
  el.classList.toggle('is-over',s.price>c);
  $('#pt-track-cap').textContent=t('目前可談上限 ','Unlocked ceiling ')+rate(c);
}
function updateFx(){
  document.querySelectorAll('.pt-fx').forEach(el=>{
    const id=el.dataset.fx;
    const on=model({...s,[id]:true}), off=model({...s,[id]:false});
    const dPeak=on.peak-off.peak, dNet=on.net-off.net;
    const sign=n=>(n>0?'+':n<0?'−':'±')+'$'+Math.abs(n).toLocaleString('en-US');
    el.textContent=t(`打開：最高墊款 ${sign(dPeak)} · 邊際貢獻 ${sign(dNet)}`,`Switch on: peak funding ${sign(dPeak)} · contribution ${sign(dNet)}`);
    el.classList.toggle('is-good',dPeak<0);
    el.classList.toggle('is-bad',dPeak>0);
  });
}
function trackPointer(e){
  const el=$('#pt-track');
  const r=el.getBoundingClientRect();
  const raw=1150+Math.round(((e.clientX-r.left)/r.width)*100/5)*5;
  s.price=Math.max(1150,Math.min(1250,raw));
  refresh();
}
function updateLedger(){
  const m=model(s,s.step===3?s.pin==='receipt':signed(),s.delay);
  const drop=held();
  const ok=m.net>=goal, safe=m.peak<=limit;
  const stat=(label,n,good,sub,meter)=>`<div class="pt-metric"><span class="pt-label">${label}</span><div class="pt-metrics ${good?'pt-good':'pt-bad'}"><b class="pt-val">${money(n)}</b><span class="pt-goal">${sub}</span></div>${meter}</div>`;
  const stage=[t('買方條件','Buyer’s terms'),t('暫估','Estimate'),t('試算','Your offer'),s.pin==='ship'?t('預覽 · 裝船日起算','Preview · Shipment'):t('預覽 · 簽收日起算','Preview · Site receipt'),drop?t('暫緩','On hold'):s.delay?t('壓力測試','Stress test'):t('訂單試算','Order')][s.step];
  const summary=[stage,rate(s.price)+'/m²',s.split?t('分兩批','Two lots'):t('單批','One lot'),s.credit?t('布廠放帳','Mill credit'):t('布款現付','Cash to mill')].join(' · ');
  water(s.step===4?null:m.peak,limit,money,t);
  treasury(drop?model(s,true,s.delay):m,limit,goal,en,drop,summary);
  $('#ledger').innerHTML=`<div class="pt-caption pt-assumed">${summary}</div><div class="pt-grid">
    ${stat(t('邊際貢獻','Contribution'),drop?0:m.net,!drop&&ok,drop?t('未接單','On hold'):(ok?t('達標','Met'):t('未達','Below'))+' · ≥ $5,000',meterSvg(drop?0:m.net,8000,goal,!drop&&ok,false))}
    ${stat(t('最高墊款','Peak funding'),drop?0:m.peak,drop||safe,drop?t('未接單','On hold'):(safe?t('額度內','Within'):t('超額','Over'))+' · ≤ $15,000',meterSvg(drop?0:m.peak,25000,limit,drop||safe,true))}</div>
    <div class="pt-terms">${t('本局設定 · FOB 基隆（貨裝上船前由我方負責），海運由買方負擔。門檻僅供示範。','FOB Keelung (we are responsible until the goods are on board) · Buyer pays ocean freight. Illustrative limits only.')}</div>`;
  renderDossier();
  if(s.step===2){
    $('#quote').textContent=rate(s.price);
    $('#pt-cost').value=s.price;
    $('#pt-cost').setAttribute('aria-valuetext',rate(s.price)+' / m²');
    $('#reject').textContent='';
    updateTrack();
    updateFx();
    const moodEl=$('#pt-mood');
    if(moodEl){
      const mood=quoteMood(s.price,ceiling(s),rate,en);
      moodEl.dataset.tone=mood.tone;
      moodEl.innerHTML=`<b>${mood.tag}</b><span>${mood.text}</span>`;
    }
  }
  const cash=drop?model(s,true,s.delay):m;
  $('#cash').innerHTML=`<div class="pt-fine">
   ${drop?t('以下推演照簽原單的結果。','Hypothetical acceptance of the original PO. '):''}
   ${t(`收入 ${money(cash.sales)}，布款 $21,600（每平方公尺 $9），出口前費用 ${money(cash.handling)}，延期費 ${money(cash.fee)}。邊際貢獻 ${money(cash.net)}，未扣固定費用、稅及資金成本。`,
      `Revenue ${money(cash.sales)} less $21,600 for material ($9/m²), ${money(cash.handling)} for pre-export costs and ${money(cash.fee)} in credit fees leaves ${money(cash.net)} before overhead, tax and financing costs.`)}
   <p>${s.credit?t('各批裝船日付六成布款及按量分攤的延期費，四成布款於該批第 100 天付。','60% of material and the pro rata fee are due at shipment, 40% on day 100 of each lot.'):t('每批裝船日付清該批布款。','The mill is paid in full as each lot ships.')}
   ${t('每批裝船日另付 $600。從首批裝船日算起，同日先付款再收款。未簽約的四館不計入收入。','Each shipment also costs $600. Day 0 is the first shipment. Pay before collecting on the same day. Four unconfirmed hotels are excluded.')}</p>
   ${book(cash)}
   ${t('資金需求最高點','Peak funding')} · ${dayText(cash.worst)} · ${money(cash.peak)}</div>`;
}

function verdictParts(){
  const d=s.delay;
  const a=model(s,false,d),b=model(s,true,d);
  const diff=money(b.peak-a.peak);
  const shortage=money(b.peak-limit);
  let title,why;
  if(held()){
    title=t('你決定先保留現金。','You held the order.');
    why=t(`如果照簽，資金缺口會超出額度 ${shortage}。`,`Signing would have put you ${shortage} over your funding limit. `)+
      (a.ok?t('改以裝船日為準，則兩道門檻都能守住。','Switching to the shipment date meets both targets.'):t('只改起算日仍無法同時達標。','Changing the date alone would not meet both targets.'));
  }else if(d>0){
    // Late payment: the headline follows the same model as the chart, ledger and status line.
    const cap=money(limit);
    if(a.peak>limit&&b.peak>limit) title=t(`晚收 ${d} 天：兩種條款都超出 ${cap} 的資金額度。`,`${d} days late: both clauses exceed the ${cap} funding limit.`);
    else if(a.peak<=limit&&b.peak<=limit) title=t(`晚收 ${d} 天：兩種條款都在 ${cap} 的資金額度內。`,`${d} days late: both clauses stay within the ${cap} funding limit.`);
    else title=a.peak<=limit
      ?t(`晚收 ${d} 天：裝船日起算仍在 ${cap} 額度內，簽收日起算超額。`,`${d} days late: the on-board date clause stays within ${cap}; the receipt clause exceeds it.`)
      :t(`晚收 ${d} 天：簽收日起算在 ${cap} 額度內，裝船日起算超額。`,`${d} days late: the receipt clause stays within ${cap}; the on-board date clause exceeds it.`);
    why=t(`最高墊款：裝船日起算 ${money(a.peak)}，簽收日起算 ${money(b.peak)}。兩者差 ${diff}。`,`Peak funding: ${money(a.peak)} from the on-board date, ${money(b.peak)} from site receipt. The gap is ${diff}.`);
  }else if(signed()){
    title=t(`簽到了訂單，周轉金卻差 ${shortage}。`,`Order secured. Funding falls ${shortage} short.`);
    why=b.peak>a.peak?t(`工地簽收晚了 20 天。邊際貢獻沒變，最高墊款卻增加 ${diff}。`,`Site receipt adds 20 days. Contribution stays the same, but peak funding rises by ${diff}.`):
        t('收款前就要付清布款和出口前費用。可以試著分批或向布廠爭取帳期。','All costs fall due before payment. Try split shipments or credit from the mill.');
  }else if(!a.ok){
    title=t('Mia 同意改約，條件仍未達標。','Mia agreed. The order still misses a target.');
    why=a.peak>limit?t('在第一筆收款前就得付清整筆成本。再試試分批或布廠放帳。','You pay all costs before the first receipt. Try two lots or mill credit.'):
        t('分批多付了一筆出口前費用。試著把省下的倉租談回單價裡。','You pay a second export charge. Try negotiating a share of the storage savings.');
  }else{
    title=t(`成交。準時收款：改一行條款，少墊 ${diff}。`,`Deal. With on-time payment, one change to the clause frees up ${diff}.`);
    why=s.split?t('東翼第 90 天收款，西翼第 105 天才出貨。若從簽收日起算，第一筆款要到第 110 天才來。','The east wing pays on day 90, before the west wing ships on day 105. From site receipt, the first payment arrives on day 110.'):
      t('第 90 天收到客戶付款，第 100 天才付布廠尾款。若從簽收日起算，先後順序就反過來了。','You collect on day 90 and pay the mill balance on day 100. Starting at site receipt reverses that order.');
  }
  const room=ceiling(s)-s.price;
  if(!held() && !d && room>0) why+=t(`這次問到的預算還有每平方公尺 ${rate(room)} 的空間。`,` The budget you uncovered allows another ${rate(room)} per m².`);
  const mode=d?t(`晚收 ${d} 天情境`,`${d} days late`):t('按期收款情境','On-time scenario');
  return {title,why,mode};
}
function updateVerdict(){
  const v=verdictParts();
  const h=$('.pt-end'); if(h)h.textContent=v.title;
  const w=$('.pt-summary'); if(w)w.textContent=v.why;
  const m=$('.pt-mode'); if(m)m.textContent=v.mode;
  const on=$('[data-do="stress"]'),off=$('[data-do="clear"]');
  if(on){on.classList.toggle('is-on',s.delay===30);on.setAttribute('aria-pressed',String(s.delay===30));}
  if(off){off.classList.toggle('is-on',s.delay===0);off.setAttribute('aria-pressed',String(s.delay===0));}
}
function testBoundary(){
  const n=buffer(s);
  if(held()||n<1||n>=30)return '';
  const pick=d=>button('late-'+d,t(`晚 ${d} 天`,`${d} days late`),'pt-when-btn');
  return `<div class="pt-boundary"><strong>${t('裝船日起算，差一天會怎樣？','From shipment, what difference does one day make?')}</strong>
    <div class="pt-when">${pick(n)}${pick(n+1)}</div>
    <small>${t(`最多可晚收 ${n} 天。第 ${90+n+1} 天先付款再收款，日內墊款會超額。`,`Up to ${n} days late stays within the limit. On day ${90+n+1}, cash goes out before the receipt clears, breaching the limit.`)}</small></div>`;
}
function verdict(){
  const v=verdictParts();
  return `<div class="pt-head"><div class="pt-name">${held()?t('暫緩承諾','On hold'):signed()?t('照單簽回','Signed as written'):t('Mia 同意改約','Mia accepted the change')}<span class="pt-mode">${v.mode}</span></div></div>
   <h2 class="pt-end">${v.title}</h2>
   <div class="pt-when" role="group" aria-label="${t('收款情境','Payment scenario')}"><span class="pt-when-label">${t('客戶怎麼付？','When does the customer pay?')} <output id="wait" for="delay"></output></span>
     ${button('clear',t('準時收款','On time'),'pt-when-btn')}${button('stress',t('晚收 30 天','30 days late'),'pt-when-btn')}</div>
   <p id="funding-status" class="pt-comment" role="status"></p>
   <div class="pt-summary">${v.why}</div>${testBoundary()}`;
}

function milestonesFor(b){
  const list=[
    {day:0, label:t('第 0 天 · 首批裝船','Day 0 · Ship 1')},
    {day:90+s.delay, label:t(`第 ${90+s.delay} 天 · 提單收款`,`Day ${90+s.delay} · B/L paid`)}
  ];
  if(s.credit) list.push({day:100, label:t('第 100 天 · 布廠尾款','Day 100 · Mill due')});
  if(s.split) list.push({day:105, label:t('第 105 天 · 西翼出貨','Day 105 · Ship 2')});
  list.push({day:110+s.delay, label:t(`第 ${110+s.delay} 天 · 簽收收款`,`Day ${110+s.delay} · Site paid`)});
  const end=b.flows.at(-1).day;
  return list.filter((m,i,arr)=>m.day<=end && arr.findIndex(x=>x.day===m.day)===i).sort((a,b)=>a.day-b.day);
}

function fundingStatus(a,b){
  const prefix=s.delay?t(`晚收 ${s.delay} 天：`,`Payment ${s.delay} days late: `):t('準時收款：','On-time payment: ');
  const cap=money(limit);
  if(a.peak>limit && b.peak>limit) return prefix+t(`兩案都超出 ${cap} 額度。`,`Both options exceed the ${cap} funding limit.`);
  if(a.peak<=limit && b.peak<=limit) return prefix+t(`兩案都在 ${cap} 額度內。`,`Both options stay within the ${cap} funding limit.`);
  return prefix+(a.peak<=limit
    ?t(`裝船日起算在 ${cap} 額度內；簽收日起算超額。`,`Shipment-based terms stay within the ${cap} limit; receipt-based terms exceed it.`)
    :t(`簽收日起算在 ${cap} 額度內；裝船日起算超額。`,`Receipt-based terms stay within the ${cap} limit; shipment-based terms exceed it.`));
}

function comparison(){
  const a=model(s,false,s.delay), b=model(s,true,s.delay);
  const end=b.flows.at(-1).day;
  const max=1.08*Math.max(limit,a.peak,b.peak);
  const x=d=>8+304*d/end, y=cash=>6+90*Math.max(0,-cash)/max;
  function trace(m) {
    return m.flows.reduce((d,e)=>d+' H'+x(e.day)+' V'+y(e.cash),'M8 6')+' H312';
  }
  const aa=outstanding(a,s.day),bb=outstanding(b,s.day),n=buffer(s);
  const explanation=n<0?t('即使按裝船日準時收款，墊款也會超額。','Even on-time payment from shipment exceeds your funding limit.'):
    t(`按裝船日起算，最多能晚收 ${n} 天。再晚一天，即使當日收到款，先付後收也會在日間超額。`,`From shipment you can absorb ${n} days of delay. One more day breaches the limit before that day’s receipt clears.`);
  $('#pt-day').max=end;
  $('#pt-day').value=s.day;
  $('#pt-day').setAttribute('aria-valuetext',dayText(s.day));
  const info=(name,amount,m,pattern)=>`<div><span class="${pattern}"></span>${name}<b>${money(amount)}</b><small>${t('最高','Peak')} ${money(m.peak)}</small></div>`;
  $('#compare').innerHTML=`<div class="pt-graph-key">
    ${info(t('裝船日起算','Shipment'),aa,a,'pt-solid')}
    ${info(t('簽收日起算','Site receipt'),bb,b,'pt-dash')}</div>
    <svg class="pt-cashchart" role="img" aria-label="${t('兩種起算日的墊款變化。線越低，墊款越多。','Funding under both clauses. Lower lines mean more cash tied up.')}" viewBox="0 0 320 103">
     <rect class="pt-chart-danger" x="8" y="${y(-limit)}" width="304" height="${99-y(-limit)}"/>
     <path d="M8 6 H312" stroke="currentColor" opacity=".28" stroke-width="1"/>
     <path class="pt-chart-limit" d="M8 ${y(-limit)} H312"/>
     <text class="pt-chart-tag" x="310" y="${(y(-limit)-3).toFixed(1)}" text-anchor="end">$15k</text>
     <path class="pt-bl-line" d="${trace(a)}"/><path class="pt-po-line" d="${trace(b)}"/>
     <path d="M${x(s.day)} 2 V100" stroke="currentColor" stroke-width="1" opacity=".6"/>
     <circle cx="${x(s.day)}" cy="${y(-aa)}" r="6.5" fill="#80e8d0" opacity=".24"/>
     <circle cx="${x(s.day)}" cy="${y(-aa)}" r="3.6" fill="#80e8d0"/>
     <rect x="${x(s.day)-5.5}" y="${y(-bb)-5.5}" width="11" height="11" rx="2" fill="#ffb471" opacity=".22"/>
     <rect x="${x(s.day)-3}" y="${y(-bb)-3}" width="6" height="6" fill="#ffb471"/>
    </svg>
    <div class="pt-rail"><span>${dayText(0)}</span><span>${t('陰影區超過 $15,000','Shaded > $15,000')}</span><span>${dayText(end)}</span></div>
    <div class="pt-delta" role="status">${dayText(s.day)} · ${t('日終墊款差額','End-of-day gap')} ${money(Math.abs(bb-aa))}</div>
    <div class="pt-comment">${explanation}</div>`;
  const chips=$('#milestones');
  if(chips){
    chips.innerHTML=milestonesFor(b).map(m=>`<button type="button" data-do="jump-${m.day}" class="pt-chip${s.day===m.day?' is-active':''}">${m.label}</button>`).join('');
  }
  const status=$('#funding-status');
  const funding=fundingStatus(a,b);
  if(status){
    if(status.textContent!==funding) status.textContent=funding;
    const bothOver=a.peak>limit && b.peak>limit;
    status.classList.toggle('is-breach',bothOver);
    status.classList.toggle('is-safe',!bothOver);
  }
  const playBtn=$('[data-do="play"]');
  if(playBtn){
    playBtn.textContent=playTimer?t('⏸ 暫停回放','⏸ Pause'):t('▶ 播放現金流','▶ Play timeline');
    playBtn.setAttribute('aria-pressed',String(Boolean(playTimer)));
  }
}

function buildReplies(){
  const intro = held() ? 'Thank you for considering us. Please hold the order for now. We can revisit it if there is flexibility on payment terms.' :
    `Thank you for your order for 2,400 m² of wallcovering at US${rate(s.price)} per m² (US${money(s.price*24)} total, FOB Keelung), with no deposit. Ocean freight is for your account. ${s.split?'We will ship 1,200 m² for each wing, 105 days apart, starting with the east wing.':'We will ship the entire order in one lot.'}`;
  const terms=held()?'I hope we can work together on this project.':signed()?'Payment is due in full 90 days after each shipment is signed for at the project site.':
    'Please amend the clause to read “Payment for each shipment is due 90 days from the on-board date shown on the corresponding bill of lading.” We can confirm upon receipt of the revised PO.';
  const enLetter=`Dear Mia,\n\n${intro}\n\n${terms}\n\nBest regards,\nPaul`;
  const zhSummary=held()?'謝謝您考慮與我們合作。這份訂單請先暫緩，若付款條件有調整空間，我們很樂意再談。':
    `謝謝訂購 2,400 m² 壁布，每平方公尺 ${rate(s.price)}，總價 ${money(s.price*24)}。FOB 基隆，免訂金，海運由貴方負擔。${s.split?'東翼先出，105 天後出西翼，各 1,200 m²。':'本單一次出貨。'}${signed()?'每批工地簽收後 90 天付清。':'請將付款條件改為每批提單所載裝船日起算 90 天付清。收到修訂版採購單後，我們即可確認。'}`;
  return {enLetter, zhSummary};
}

function letter(){
  const {enLetter, zhSummary}=buildReplies();
  return `<details><summary>${t('看中英回覆範例','Sample reply in English and Chinese')}</summary>
   <div class="pt-copy-row">
     ${button('copy-en',t('複製英文信','Copy English email'),'pt-copy-btn')}
     ${button('copy-zh',t('複製中文摘要','Copy Chinese summary'),'pt-copy-btn')}
     <span class="pt-copy-msg" id="copy-msg" role="status">${copyFeedback}</span>
   </div>
   <div lang="en" class="pt-letter">${enLetter}</div><p lang="zh-Hant">${zhSummary}</p><p class="pt-caption">${t('預寫情境對話，不會寄出。','Scripted exercise. No message is sent.')}</p></details>`;
}

function strategyMatrix(){
  const pairs=[
    {calls:['buy','site'], split:true, credit:false, name:t('採購 + 工地','Buyer + Site')},
    {calls:['site','mill'], split:true, credit:true, name:t('工地 + 布廠','Site + Mill')},
    {calls:['buy','mill'], split:false, credit:true, name:t('採購 + 布廠','Buyer + Mill')}
  ];
  const played=new Set(s.calls);
  const rows=pairs.map(p=>{
    const price=ceiling(p);
    const q={...p, price};
    const m=model(q);
    const buf=buffer(q);
    const isYours=p.calls.every(c=>played.has(c));
    return `<tr class="${isYours?'is-yours':''}">
      <td>${p.name}${isYours?' ★':''}</td>
      <td>${rate(price)}</td>
      <td class="${m.net>=goal?'pt-good':'pt-bad'}">${money(m.net)}</td>
      <td class="${m.peak<=limit?'pt-good':'pt-bad'}">${money(m.peak)}</td>
      <td>${buf}${t(' 天','d')}</td>
    </tr>`;
  }).join('');
  return `<details class="pt-matrix-box"><summary><span class="pt-kicker">03　/　${t('覆盤筆記 · 三組兩通電話比較','DEBRIEF · ALL THREE CALL PAIRS')}</span>
    <b>${t('哪一對電話最賺，哪一對最省周轉金？','Which pair earns more, and which ties up less cash?')}</b></summary>
    <p class="pt-caption">${t('★ 為本局組合。皆以改約為「裝船日起算 90 天」且報滿上限試算。','★ Marks your pair. Calculated at each pair’s unlocked price ceiling under “90 days from shipment”.')}</p>
    <table class="pt-matrix-table" aria-label="${t('三組電話策略比較','Comparison of all three two-call pairs')}">
      <thead><tr><th>${t('電話組合','Call pair')}</th><th>${t('上限','Max')}</th><th>${t('邊際貢獻','Contrib.')}</th><th>${t('墊款','Peak')}</th><th>${t('緩衝','Buffer')}</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="pt-unknowns">
      <strong>${t('本局仍屬未知（上線前不會假裝知道）','WHAT STAYS UNKNOWN IN THIS EXERCISE')}</strong>
      <ul>
        <li>${t('買方實際付款紀律與信用評等（若延遲超過緩衝天數仍會擊穿額度）。','The buyer’s real payment track record (delays past the buffer still breach cash).')}</li>
        <li>${t('後續四間飯店尚未核准，不計入本單獲利依據。','The four follow-on hotels are unapproved and excluded from this deal’s economics.')}</li>
        <li>${t('匯率波動、船期延誤、以及同染批之書面封樣與允收色差標準。','FX moves, vessel delays, and written dye-lot shade tolerances.')}</li>
      </ul>
    </div>
  </details>`;
}

function encore(){
  const m=s.batch?dye(s.batch,s.delay):null;
  const option=(key,txt)=>`<button type="button" class="pt-dye-option" data-do="dye-${key}" aria-pressed="${key===s.batch}">${txt}</button>`;
  const note=s.batch==='hold'?t('先確認批號、封樣、保留數量與期限，再談允收色差。','Get the batch ID, approved sample, reserved quantity, holding period and color tolerance in writing.'):
    s.batch==='lock'?t('用 $300 換取延後支付 $8,640 的空間。若第一筆款晚到，第二批出貨前仍可能缺現金。','The $300 fee defers $8,640. If the first receipt slips, the second shipment can still strain cash.'):
    t('兩批布款 $21,600 都在第一天付清，還要加上第一筆出口前費用 $600。','Both lots cost $21,600 up front, plus $600 in pre-export costs on day zero.');
  $('#batch').innerHTML=`<div class="pt-act2-call"><b>${t('08:15 · 許先生急電','08:15 · Urgent call from Mr Hsu')}</b><span>${t('「Paul，染缸正準備排料——剛確認東、西兩翼大廳牆面是直接相接的。」','“Paul, the dye house is queueing the run—just flagged that both wings join in the main lobby.”')}</span></div>
    <p class="pt-linequote">${t('「兩翼的牆在大廳接起來。你能保證兩批壁布來自同一染批嗎？」','“The two wings meet in the lobby. Can you reserve one dye lot for both?”')}</p>
    <div class="pt-swatch" aria-hidden="true"></div>
    <p>${t('獨立加演。布廠同意同批生產、分批交貨。每平方公尺 $12.40，兩批各 1,200 m²，相隔 105 天。每批出口前費用 $600，裝船後 90 天收款。前一局布廠條件不沿用。','Separate exercise. The mill will make one dye lot for two shipments of 1,200 m² each at $12.40/m², 105 days apart. Each costs $600 before export. Payment is due 90 days from shipment. The previous mill terms do not apply.')}</p>
    <p class="pt-caption">${t('沿用上方收款延遲設定','Same payment delay as above')} · ${s.delay} ${t('天','days')}</p>
    <div class="pt-options">
    ${option('full',t('一次付清兩批布款，免保留費','Pay for both lots now, with no reservation fee'))}
    ${option('lock',t('首批付清，第二批先付兩成，另付 $300 保留費','Pay for the first lot plus 20% of the second and a $300 fee'))}
    ${option('hold',t('先不承諾，要求書面確認','Wait for written confirmation'))}</div>
    <div role="status">${m?`<div class="pt-newresult"><strong>${s.batch==='hold'?t('暫緩接單','On hold'):m.ok?t('兩項門檻都達標','Both targets met'):t('超出額度 ','Over the limit by ')+money(m.peak-limit)}</strong>
      <div>${t('邊際貢獻','Contribution')} ${money(m.net)} · ${t('最高墊款','Peak funding')} ${money(m.peak)}</div>
      <p>${note}</p>${m.flows.length?book(m):''}</div>`:''}</div>
    <p class="pt-caption">${t('同染批仍須確認樣品和允收色差。','Even one dye lot needs an approved sample and agreed color tolerance.')}</p>`;
}

function reviewSteps(){
  const picks=(n)=>{ // what you knew after the first n calls
    const calls=s.calls.slice(0,n);
    return {calls,price:1150+(calls.includes('buy')?30:0),split:calls.includes('site'),credit:calls.includes('mill')};
  };
  const nums=(o)=>{ const m=model(o); return `<div class="pt-rv-nums"><span>${t('邊際貢獻','Contribution')} <b class="${m.net>=goal?'pt-good':'pt-bad'}">${money(m.net)}</b></span><span>${t('最高墊款','Peak funding')} <b class="${m.peak<=limit?'pt-good':'pt-bad'}">${money(m.peak)}</b></span></div>`; };
  const quote=(k)=>`<p class="pt-rv-quote">${en?'“'+phone[k].voice[1]+'”':'「'+phone[k].voice[0]+'」'}</p><p class="pt-rv-memo"><span class="pt-badge is-fact">${t('已查證','Verified')}</span> ${t(...phone[k].memo)}</p>`;
  const unasked=['buy','site','mill'].find(k=>!s.calls.includes(k));
  const a=model(s),b=model(s,true);
  const room=ceiling(s)-s.price;
  const call=(i)=>{const k=s.calls[i];return {title:t(`第 ${i+1} 通 · ${phone[k].job[0]}`,`Call ${i+1} · ${phone[k].job[1]}`),sum:t(...phone[k].ask),body:quote(k)+nums(picks(i+1))+`<p class="pt-caption">${t('只用這一通以前知道的事試算。','Calculated with only what you knew by this call.')}</p>`};};
  const offer={title:t('開價 · '+rate(s.price)+'/m²','Offer · '+rate(s.price)+'/m²'),
    sum:[s.split?t('分兩批','Two lots'):t('單批','One lot'),s.credit?t('布廠放帳','Mill credit'):t('布款現付','Cash to mill')].join(' · '),
    body:`<p>${t(`你報 ${rate(s.price)}，Mia 同意；這次問到的上限是 ${rate(ceiling(s))}，${room>0?`還剩每平方公尺 ${rate(room)} 沒談。`:'已經談到頂。'}`,`You quoted ${rate(s.price)} and Mia accepted. The ceiling you uncovered was ${rate(ceiling(s))}${room>0?`, so ${rate(room)} per m² was left on the table.`:', and you reached it.'}`)}</p>`+nums(s)};
  const clause={title:t('條款 · '+(held()?'暫不接單':signed()?'照單簽回':'改一行字'),'Clause · '+(held()?'Held':signed()?'Signed as written':'Amended')),
    sum:t('起算日決定收款日','The start date sets the payment date'),
    body:`<div class="pt-rv-compare"><div><span>${t('裝船日起算','From shipment')}</span><b>${t('第 90 天收款','Paid on day 90')}</b><small>${t('最高墊款','Peak')} ${money(a.peak)} · ${a.peak<=limit?t('額度內','within'):t('超額','over')}</small></div>
      <div><span>${t('簽收日起算','From site receipt')}</span><b>${t('第 110 天收款','Paid on day 110')}</b><small>${t('最高墊款','Peak')} ${money(b.peak)} · ${b.peak<=limit?t('額度內','within'):t('超額','over')}</small></div></div>
      <p>${held()?t('你選擇先不承諾，兩種起算日的墊款差異仍在上面。','You held the order; the gap between the two start dates is shown above.'):signed()?t(`照單簽回，付款從簽收日起算，多墊 ${money(b.peak-a.peak)}。`,`You signed as written; payment starts at receipt, tying up ${money(b.peak-a.peak)} more.`):t(`改成裝船日起算，少墊 ${money(b.peak-a.peak)}。`,`You moved the start to the on-board date and freed up ${money(b.peak-a.peak)}.`)}</p>`};
  const miss=unasked?{title:t('沒打的電話 · '+phone[unasked].job[0],'Unasked · '+phone[unasked].job[1]),sum:t('如果打了，會問到什麼','What it would have told you'),
    body:quote(unasked).replace('is-fact">'+t('已查證','Verified'),'is-open">'+t('你沒問','Unasked'))+`<p class="pt-caption">${t('此局只夠打兩通電話；三組組合的比較在下方「覆盤筆記」。','Only two calls fit this round; all three pairs are compared in the debrief below.')}</p>`}:null;
  return [call(0),call(1),offer,clause,miss].filter(Boolean);
}
function reviewHtml(){
  const steps=reviewSteps();
  if(s.rv>=steps.length)s.rv=0;
  return `<div class="pt-kicker">00　/　${t('你的 20 分鐘 · 逐步回顧','YOUR 20 MINUTES · STEP BY STEP')}</div>
   <h2 class="pt-rv-h">${t('點開每一步，看當時知道什麼、算出什麼','Open each step to see what you knew and what it meant')}</h2>
   <ol class="pt-rv-list">${steps.map((st,i)=>`<li class="${i===s.rv?'is-open':''}"><button type="button" data-do="rv-${i}" class="pt-rv-item" aria-expanded="${i===s.rv}"><span class="pt-rv-n">${i+1}</span><span class="pt-rv-t"><b>${st.title}</b><small>${st.sum}</small></span><span class="pt-rv-chev" aria-hidden="true">▾</span></button>${i===s.rv?`<div class="pt-rv-body">${st.body}</div>`:''}</li>`).join('')}</ol>`;
}
function endPanel(){
  const endingId=classifyEnding(s.decision,model(s,false).ok,model(s,true).peak,limit);
  const unlocked=recordEnding(endingId);
  return `${renderCodex(endingId,unlocked,en)}<aside class="pt-craft"><b>${t('Paul × AI · 這一局怎麼做','Paul × AI · Behind the negotiation')}</b>
    <p>${t('Paul 把一筆訂單拆成兩個問題：價格談得攏嗎？錢來得及回來嗎？AI 協助把每次選擇變成一張能逐日核對的收支表。','Paul asks two questions. Can we agree on a price? Will the cash arrive in time? AI helped turn each choice into a day-by-day ledger you can check.')}</p></aside>
    <section class="pt-review" id="review">${reviewHtml()}</section><div class="pt-contract">
      <p>${t('買方原文','Buyer’s PO')} · <strong>${t('工地簽收日','Signed receipt on site')}</strong> + 90</p>
      <p>${t('改約版本','Amendment')} · <strong>${t('提單所載裝船日','On-board date')}</strong> + 90</p>
    </div>
    <div class="pt-rack">${button('reprice',t('回到報價','Revise offer'))}${button('again',t('重新談判','Play again'),'pt-action pt-primary')}</div>
    <section class="pt-film">
      <div class="pt-kicker">01　/　THE PAYMENT CLAUSE</div>
      <h2>${t('同一張單，兩種收款日','One order, two payment dates')}</h2>
      <p>${t('在圖上滑動或拖曳，也可點擊播放，看當天還墊著多少錢。線越低，墊款越多。','Hover or drag across the chart, or press play, to see how much cash is tied up that day. Lower lines mean more cash tied up.')}</p>
      <div id="compare"></div>
      <div class="pt-replay-bar">
        <label for="pt-day">${t('回放日期','Replay date')}</label>
        ${button('play',t('▶ 播放現金流','▶ Play timeline'),'pt-play-btn')}
      </div>
      <input id="pt-day" type="range" min="0" step="1">
      <div id="milestones" class="pt-milestones" aria-label="${t('關鍵時間點','Key milestones')}"></div>
      <div class="pt-split"><label for="delay">${t('收款延遲（也可在此拖曳）','Days late (you can also drag here)')}</label></div>
      <input id="delay" type="range" min="0" max="30" value="${s.delay}">
      <details><summary>${t('核對兩份收支表','Compare both ledgers')}</summary><div id="both"></div></details>
    </section>
    ${letter()}
    <details class="pt-act"><summary><span class="pt-kicker">02　/　${t('翌日 08:15 · 加演','Next day 08:15 · Encore')}</span>
    <b>${t('兩翼相連，不能有色差。','Two wings, one dye lot.')}</b></summary><div id="batch"></div></details>
    ${strategyMatrix()}
    <div class="pt-contract" id="sailing-next">
      <p>${t('剛才是獨立的付款條款案例。換成你自己的海外訂單，你會先查哪一關？','That was a standalone exercise in payment terms. On your own export order, what would you check first?')}</p>
      <div class="pt-more"><a href="/?lang=${t('zh','en')}#one-deal">${t('看一筆訂單的四個商務決定','Explore one order, four decisions')} →</a></div>
    </div>
    <div class="pt-more">${t('試試其他獨立範例','Explore other sample orders')}
    <a href="https://apchen1978.github.io/commercial-decision-desk/${en?'?lang=en':''}#mode-sample">${t('檢查能否承諾','Check readiness')} ↗</a>
    <a href="https://apchen1978.github.io/trade-profit-navigator-demo/?case=gulf-001${en?'&amp;lang=en':''}">${t('試算另一筆訂單','Test another order')} ↗</a></div>`;
}

function refresh(){
  updateLedger();
  if(s.step!==4)return;
  s.day=Math.min(s.day,model(s,true,s.delay).flows.at(-1).day);
  $('#wait').textContent=s.delay+t(' 天',' days');
  $('#delay').value=s.delay;
  updateVerdict();
  document.querySelectorAll('.pt-boundary button').forEach(el=>{
    const active=el.dataset.do==='late-'+s.delay;
    el.classList.toggle('is-on',active);
    el.setAttribute('aria-pressed',String(active));
  });
  comparison();
  $('#both').innerHTML=t('裝船日起算','From shipment')+book(model(s,false,s.delay))+t('簽收日起算','From signed receipt')+book(model(s,true,s.delay));
  encore();
}

function glossary(){
  const rows=[
    ['最高墊款','Peak funding','收到客戶的錢之前，你最多要先掏出多少現金。','The most cash you have to put in before the customer pays.'],
    ['邊際貢獻','Contribution margin','營業收入扣掉貨款、出口前費用等變動成本後剩下的錢，還沒扣固定費用。','Sales minus goods, pre-export costs and other variable costs, before fixed costs.'],
    ['FOB','FOB','貨裝上船以前由賣方負責，海運費由買方付。','The seller is responsible until the goods are on board; the buyer pays ocean freight.'],
    ['提單 B/L','Bill of lading (B/L)','貨交給船公司時拿到的收據，上面寫著裝船日。','The receipt from the shipping line; it shows the on-board date.'],
    ['採購單 PO','Purchase order (PO)','客戶正式下單的文件，付款條件寫在裡面。','The customer’s formal order; the payment terms are written in it.'],
    ['起算日','Start date','「90 天內付款」從哪一天開始算：裝船那天，還是客戶收到貨那天。','The day the “90 days” start counting: when the goods ship, or when the customer receives them.'],
  ];
  return `<details class="pt-gloss"><summary>${t('名詞小字典（點開看意思）','Plain-words glossary')}</summary><dl>${rows.map(r=>`<dt>${t(r[0],r[1])}</dt><dd>${t(r[2],r[3])}</dd>`).join('')}</dl></details>`;
}
function render(){
  stopPlayback();
  const lang=t('zh','en');
  document.documentElement.lang=t('zh-Hant','en');
  document.title=t('離港之前','Before Sailing')+' | Paul’s Tradecraft';
  $('#back').href='/?lang='+lang+'#before-sailing';
  $('#back').textContent=t('← 返回作品集','← Back to Portfolio');
  $('[data-do="language"]').textContent=t('English','繁體中文');
  $('.pt-brand').textContent='PAUL’S TRADECRAFT  /  '+t('人機協作','HUMAN × AI');
  $('.pt-title').textContent=t('離港之前','Before Sailing');
  $('time').textContent=times[s.step];
  $('#route').textContent=t('基隆 → 新加坡','Keelung → Singapore');
  $('.pt-room').dataset.step=s.step;
  progressRail();
  $('#scene').innerHTML=s.step===4?verdict():message();
  $('#stakes').innerHTML=s.step?'':decisionNote();
  $('#turn').innerHTML=options();
  $('#tools').innerHTML=`<div class="pt-tool-row">${s.step?button('undo',t('上一步','Back one step'),'pt-flat'):''}
    <details><summary>${held()?t('若照簽的收支','If accepted'):t('看收支明細','Cash ledger')}</summary><div id="cash"></div></details></div>${s.step>0&&s.step<4?renderCastDossier(s.calls,s.probed,en):''}`;
  $('#ending').innerHTML=s.step===4?endPanel():'';
  $('.pt-foot').innerHTML=glossary()+`<a href="../before-sailing-food/?lang=${lang}">${t('換個行業看：食品包材版（紙餐盒）','Another trade: paper food boxes')}</a><a href="/?lang=${lang}#before-sailing">${t('回作品集','Portfolio')}</a><span>${t('示範／成效未驗證 · 美元','Demo · Outcomes unverified · USD')}</span>`;
  refresh();
  sunset(s.step,s.decision==='edited'&&model(s).ok);
}

function next(){
  past.push({...s,calls:[...s.calls],probed:{...s.probed}});
  s.step++;
  s.translated=false;
  s.trap='';
}

async function copyText(kind){
  const {enLetter, zhSummary}=buildReplies();
  const payload=kind==='en'?enLetter:zhSummary;
  const el=$('#copy-msg');
  clearTimeout(copyFeedbackTimer);
  try{
    await navigator.clipboard.writeText(payload);
    copyFeedback=kind==='en'?t('已複製英文信','English email copied'):t('已複製中文摘要','Chinese summary copied');
  }catch{
    copyFeedback=t('瀏覽器未允許剪貼簿，請手動選取','Clipboard blocked; please select manually');
  }
  if(el) el.textContent=copyFeedback;
  copyFeedbackTimer=setTimeout(()=>{ copyFeedback=''; const m=$('#copy-msg'); if(m)m.textContent=''; },2400);
}

function togglePlayback(){
  if(playTimer){ stopPlayback(); comparison(); return; }
  const end=model(s,true,s.delay).flows.at(-1).day;
  if(s.day>=end) s.day=0;
  playTimer=setInterval(()=>{
    const limitEnd=model(s,true,s.delay).flows.at(-1).day;
    s.day=Math.min(limitEnd,s.day+3);
    comparison();
    if(s.day>=limitEnd){ stopPlayback(); comparison(); }
  },60);
  comparison();
}

function act(key) {
  if(key==='language'){
    const open=Array.from(document.querySelectorAll('details'),el=>el.open);
    en=!en;
    history.replaceState(null,'',location.pathname+'?lang='+t('zh','en'));
    render();
    document.querySelectorAll('details').forEach((el,i)=>el.open=!!open[i]);
    return;
  }
  if(key==='translate'){
    s.translated=!s.translated;
    $('#scene').innerHTML=message();
    $('[data-do="translate"]').focus({preventScroll:true});
    return;
  }
  if(key==='plus'||key==='minus'){
    s.price=Math.max(1150,Math.min(1250,s.price+(key==='plus'?5:-5)));
    refresh();return;
  }
  if(key.startsWith('rv-')){
    s.rv=Number(key.slice(3));
    $('#review').innerHTML=reviewHtml();
    $('[data-do="'+key+'"]')?.focus({preventScroll:true});return;
  }
  if(key==='pin-ship'||key==='pin-receipt'){
    setPin(key.slice(4));return;
  }
  if(key==='stress'||key==='clear'||key.startsWith('late-')){
    stopPlayback();
    s.delay=key==='stress'?30:key==='clear'?0:Number(key.slice(5));
    refresh();return;
  }
  if(key==='play'){
    togglePlayback();return;
  }
  if(key.startsWith('jump-')){
    stopPlayback();
    s.day=Number(key.slice(5));
    comparison();return;
  }
  if(key==='copy-en'||key==='copy-zh'){
    copyText(key.slice(5));return;
  }
  if(key.startsWith('probe-')){
    const k=key.slice(6);
    s.probed={...s.probed,[k]:!s.probed[k]};
    const castBox=$('.pt-cast-box');
    const castOpen=castBox?.open;
    if(s.step===2) { $('#turn').innerHTML=options(); updateLedger(); }
    else $('#scene').innerHTML=message();
    if(castBox){
      castBox.outerHTML=renderCastDossier(s.calls,s.probed,en);
      if(castOpen!==undefined)$('.pt-cast-box').open=castOpen;
    }
    $('[data-do="'+key+'"]')?.focus({preventScroll:true});
    return;
  }
  if(key.startsWith('trap-')){
    const k=key.slice(5);
    s.trap=s.trap===k?'':k;
    $('#scene').innerHTML=message();
    $('[data-do="'+key+'"]')?.focus({preventScroll:true});
    return;
  }
  if(key.startsWith('dye-')){
    s.batch=key.slice(4);
    encore();
    if(s.batch==='lock'||s.batch==='hold'){
      const unlocked=recordEnding('dye');
      const host=$('#codex');
      if(host) host.outerHTML=renderCodex('dye',unlocked,en);
    }
    $('[data-do="'+key+'"]').focus({preventScroll:true});return;
  }
  if(key==='undo' && past.length) s=past.pop();
  else if(key==='again'){s=initial();past.length=0}
  else if(key==='reprice'){while(s.step>2)s=past.pop()}
  else if(['buy','site','mill'].includes(key)&&s.step<2&&!s.calls.includes(key)){
    next();s.calls.push(key);
    if(key==='buy')s.price=1180;
    if(key==='site')s.split=true;
    if(key==='mill')s.credit=true;
  }else if(key==='bid'&&s.step===2){
    if(!quoteAllowed(s)){
      const delta=money((s.price-ceiling(s))*24);
      $('#reject').textContent=t(`Mia 回覆「這比預算高了 ${delta}，還能調一下嗎？」`,`Mia replies “That’s ${delta} over budget. Can you adjust it?”`);
      return;
    }
    next();
  }else if(s.step===3&&['signed','edited','decline'].includes(key)){
    next();s.decision=key;s.day=s.split?105:s.credit?100:90;
  }else return;
  render();
  $('#scene').focus({preventScroll:true});
  window.scrollTo(0,0);
}

document.addEventListener('click',e=>{
  const key=e.target.closest('button[data-do]')?.dataset.do;
  if(key)act(key);
});
/* Direct manipulation: price track, payment-clock pin and the cash chart all answer to pointer drag. */
let drag='';
const pinFrom=e=>{
  const r=$('#pt-pin-track').getBoundingClientRect();
  setPin((e.clientX-r.left)/r.width<.5?'ship':'receipt');
};
const dayFrom=e=>{
  const svg=document.querySelector('#compare .pt-cashchart');
  if(!svg)return;
  const r=svg.getBoundingClientRect();
  const end=model(s,true,s.delay).flows.at(-1).day;
  const vx=(e.clientX-r.left)/r.width*320;
  s.day=Math.max(0,Math.min(end,Math.round((vx-8)/304*end)));
  stopPlayback();comparison();
};
document.addEventListener('pointerdown',e=>{
  if(e.target.closest('#pt-track')){drag='track';e.target.closest('#pt-track').setPointerCapture?.(e.pointerId);trackPointer(e);e.preventDefault();}
  else if(e.target.closest('.pt-pin-thumb,.pt-pin-line,.pt-pin-travel')){drag='pin';e.preventDefault();pinFrom(e);}
  else if(e.target.closest('.pt-cashchart')){drag='chart';dayFrom(e);}
});
document.addEventListener('pointermove',e=>{
  if(drag==='track')trackPointer(e);
  else if(drag==='pin')pinFrom(e);
  else if(drag==='chart')dayFrom(e);
  else if(e.pointerType==='mouse'&&e.target.closest?.('.pt-cashchart'))dayFrom(e);
});
const endDrag=()=>{drag='';};
document.addEventListener('pointerup',endDrag);
document.addEventListener('pointercancel',endDrag);
document.addEventListener('keydown',e=>{
  if(!e.target.closest?.('.pt-pin-thumb'))return;
  if(['ArrowLeft','ArrowDown','Home'].includes(e.key)){e.preventDefault();setPin('ship');}
  if(['ArrowRight','ArrowUp','End'].includes(e.key)){e.preventDefault();setPin('receipt');}
});
document.addEventListener('input',({target:el})=>{
  if(el.id==='pt-day'){stopPlayback();s.day=Number(el.value);comparison();return}
  if(el.id==='pt-cost')s.price=Number(el.value);
  else if(el.id==='delay'){stopPlayback();s.delay=Number(el.value);}
  else if(['split','credit'].includes(el.id))s[el.id]=el.checked;
  else return;
  refresh();
});
render();
