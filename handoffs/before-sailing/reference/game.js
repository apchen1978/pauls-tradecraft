(()=>{
'use strict';
const app=document.getElementById('pt-before-sailing');
const $=q=>app.querySelector(q);
const sea=$('canvas');
let phase=0,frame=0,won=false;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
function paint(t){
 const w=sea.clientWidth,h=sea.clientHeight;
 if(!w||!h)return;
 const px=Math.min(2.5,devicePixelRatio||1.5);
 if(sea.width!==Math.round(w*px)||sea.height!==Math.round(h*px)){sea.width=Math.round(w*px);sea.height=Math.round(h*px)}
 const g=sea.getContext('2d');
 const H=168, scale=h/H, W=w/scale;
 g.setTransform(sea.width/W,0,0,sea.height/H,0,0);
 let seed=307;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const blend=(a,b,v)=>{let va=parseInt(a,16),vb=parseInt(b,16);return 'rgb('+[16,8,0].map(k=>Math.round(((va>>k)&255)*(1-v)+((vb>>k)&255)*v)).join(',')+')'};
 const dusk=Math.min(1,t/4),d=(a,b)=>blend(a,b,dusk);
 function grad(x0,y0,x1,y1,points){const c=g.createLinearGradient(x0,y0,x1,y1);points.forEach(([p,k])=>c.addColorStop(p,k));return c}
 function box(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
 function path(c,a,b=0){g.beginPath();for(let i=0;i<a.length;i+=2){if(i)g.lineTo(a[i],a[i+1]);else g.moveTo(a[i],a[i+1])}if(b){g.strokeStyle=c;g.lineWidth=b;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}}
 function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
 const shore=118, sx=W*(W<510 ? 0.698 : 0.673),sy=60+13.4*t;
 const ink=d('102f3a','061729'),near=d('214654','0d2233'),pale=d('ffcf8c','f99264'),warm=d('ff914d','ffb85c');
 box(0,0,W,H,grad(0,0,0,shore,[[0,d('527786','102843')],[.32,d('de8d71','444465')],[.65,d('ffc47e','ad5960')],[1,d('ffe1a0','ff9568')]]));
 const back=g.createRadialGradient(sx,sy,1,sx,sy,147);
 back.addColorStop(0, 'rgba(255,210,105,.69)');back.addColorStop(1,'rgba(255,116,53,0)');
 box(0,0,W,shore,back);
 for(let j=0;j<50;j++){
   let x=rand()*W,y=rand()*70;g.globalAlpha=(.22+.64*rand())*Math.max(0,(dusk-.47)*1.88);dot(x,y,.35+rand()*.57,'#fff7d1');
 }
 g.globalAlpha=1;
 const r=Math.min(29,W*.059);
 dot(sx,sy,r,d('fff0ac','ffd180'));
 for(let j=0;j<38;j++){
   const x=rand()*W,y=rand()*82,l=12+rand()*110;
   g.globalAlpha=.06+.19*rand();
   path(j%4?pale:near,[x,y,x+l*.19,y-1,x+l*.45,y-2.5*rand(),x+l*.7,y-1,x+l,y+.1,x+l*.34,y+.5]);
 }
 g.globalAlpha=1;
 for(let j=0;j<3;j++){
   let pts=[0,shore];
   for(let i=0;i<=W+4;i+=3){
     const nx=i/W, z=nx-.69, height=(Math.min(1,Math.abs(z)*4.2))*(53-j*7);
     const y=97+7*j-height*.68+(4+height*.088)*(Math.sin(i*.031+j*9)+.46*Math.cos(i*.069-j*3))+.95*Math.cos(i*.21+j*4)+2*rand();
     pts.push(i,y);
   }
   pts.push(W+3,shore);
   path([d('b57c65','794055'),d('875e58','4a3650'),d('4d5660','29314a')][j],pts);
 }
 for(let i=0;i<W;){
   let high=rand()*14+2+Math.min(1,Math.abs(i/W-.67)*3)*7,len=4+rand()*8;
   let c=rand()>.4?near:d('665659','1e2b40');
   if(i/W>.58&&i/W<.76)high*=.4;
   box(i,shore-high,len,high,c);
   if(rand()>.7)box(i+1,shore-high-2,len*.43,3,c);
   for(let row=4;row<high;row+=3.6)for(let col=1;col<len-1;col+=3.2){let lit=rand();if(lit<.19+.36*dusk)box(i+col,shore-row,1.35,1.15,pale)}
   i+=len-.5;
 }
 function crane(x,sz,dir,fg){
   g.save();g.translate(x,shore);g.scale(sz*dir,sz);
   box(-16,-4,32,4,fg);
   path(fg,[-13,0,-7,-37,6,-37,14,0],3.7);
   path(fg,[-9,-6,7,-32,-6,-32,11,-6],1.5);
   box(-14,-17,28,3,fg);
   box(-25,-43,77,3.7,fg);box(-20,-49,15,6,fg);
   path(fg,[-6,-43,1,-69,7,-43],2.5);
   path(fg,[-23,-44,1,-69,49,-43],1.1);
   path(fg,[-15,-44,1,-69,29,-43],.85);
   box(4,-37,8,6,fg);
   box(33,-40,.85,20,fg);box(37,-40,.85,20,fg);box(31,-20,9,2,fg);
   dot(1,-70,1.1,'#ff8651');
   g.restore();
 }
 crane(W*.425,.68,1,near);crane(W*.363,.86,1,ink);
 crane(W*.975,1.35,-1,ink);crane(W*.906,.95,-1,near);
 if(W>530)crane(W*.86,.73,-1,near);
 for(let i=0;i<5;i++){
   const x=sx-54+13*i+7*t,y=30+Math.sin(i*1.3)*6-t*3.2,sz=i%2?2.3:3.3;
   path(near,[x-sz,y-1.4,x-.7,y-.7,x,y+.45,x+sz*.44,y-.8,x+sz*1.2,y-1.4],.88)
 }
 box(0,shore,W,H-shore,grad(0,shore,0,H,[[0,d('547784','293753')],[.52,d('285769','132c47')],[1,d('173748','061f37')]]));
 box(sx-136,shore,272,H-shore,grad(sx-136,0,sx+136,0,[[0,'#ffae6700'],[.42,'#ffac6780'],[.5,'#ffce83cc'],[.58,'#ffac6780'],[1,'#ffae6700']]));
 for(let i=0;i<710;i++){
   const y=shore+rand()*49,x=rand()*W,l=1+rand()*24;
   g.globalAlpha=.1+.22*rand();
   box(x+Math.sin(y+t*1.9)*2,y,l,rand()*1.3,i%3?ink:pale)
 }
 for(let i=0;i<145;i++){
   const y=shore+rand()*48,l=rand()*16, x=sx+(rand()-.5)*(19+(y-shore)*.87);
   g.globalAlpha=rand()*.75;
   box(x-l/2+Math.sin(y*1.3+t)*3,y,l,rand()*1.66,d('ffe591','ff9e55'));
 }
 g.globalAlpha=1;
 function freighter(x,y,sz){
   g.save();g.translate(x,y);g.scale(sz,sz);
   g.globalAlpha=.56;
   for(let i=0;i<54;i++){let xx=rand()*171-88,yy=rand()*19;box(xx,yy,rand()*19,1+rand()*1.7,ink)}
   g.globalAlpha=1;
   path(ink,[-94,-16,-77,-15,-61,-14,62,-14,79,-21,99,-21,89,-5,79,0,-80,0,-90,-7]);
   path('#b44e31',[-89,-5,89,-5,81,0,-81,0]);
   box(-79,-35,17,21,ink);box(-83,-38,26,5,'#f4c48b');box(-81,-38,23,3,ink);box(-79,-45,16,7,ink);
   box(-77,-48,1,-6,ink);box(-70,-43,1.3,-15,ink);box(-76,-54,12,1,ink);
   box(-87,-32,6,16,ink);box(-87,-32,6,3,'#bb512d');
   for(let j=0;j<4;j++){box(-79+5*j,-37,3,1.5,pale);box(-77+4*j,-28,2,1.55,warm)}
   const cl=[d('ce542e','7d3633'),d('236378','194551'),d('ec9a4f','9a5840'),d('8e4235','562e33'),d('487983','2b4c58'),ink];
   for(let j=0;j<7;j++){
     const n=[2,2,3,3,2,2,1][j];
     for(let k=0;k<n;k++){
       const a=j*18.3-56,b=-23-k*9;
       box(a,b,18.3,9.3,ink);box(a+.5,b+.55,17,8,cl[(k*3+j*5+Math.floor(j/3))%6]);
       for(let u=0;u<6;u++)box(a+u*2.8+1,b+1.4,.74,6.6,'#0b262d55');
       box(a+.5,b,17,.74,'#fed67e80')
     }
   }
   box(81,-38,1.2,18,ink);path(ink,[72,-21,81,-34,85,-21],.7);box(78,-34,6,1,ink);
   for(let i=0;i<5;i++)box(54+i*5,-11,2,1.3,pale);
   box(-95,-16,23,1,pale);
   dot(-70,-58,1.2,'#ffe495');dot(81,-38,1.4,'#ffee95');
   g.restore()
 }
 const sz=Math.min(.97,W*.00178),xx=W*(W<525 ? 0.731 : 0.645)+t*3+Math.max(0,t-3)*W*(won ? 0.072 : 0);
 freighter(xx,137+Math.sin(t*3)*.75,sz);
 path(ink,[0,132,W*.19,135,W*.305,161,W*.43,168,0,168]);
 path(ink,[W,144,W*.93,148,W*.87,168,W,168]);
 const mask=grad(0,0,W,0,[[0,'#082634f9'],[.18,'#0a2b37ed'],[W<515 ? 0.4 : 0.32,'#102f3bbc'],[W<515 ? 0.63 : 0.537,'#0b2b3800']]);
 box(0,0,W,H,mask);
 for(let i=0;i<2200;i++){const x=rand()*W,y=rand()*H;box(x,y,1,1,i%2?'#fff5c811':'#001a270d')}
}
function sunset(target){
 cancelAnimationFrame(frame);
 const old=phase,start=performance.now(),ms=target===4&&won?1350:670;
 if(calm.matches||old===target){phase=target;paint(phase);return}
 function tick(now){
   let t=Math.max(0,Math.min(1,(now-start)/ms));
   phase=old+(target-old)*t*t*(3-2*t);paint(phase);
   if(t<1)frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
new ResizeObserver(()=>paint(phase)).observe(sea);
const initial=()=>({calls:[],price:1150,split:false,credit:false,step:0,ending:'',english:false,slow:false});
let s=initial(),past=[],mail=false,day=105,dyeChoice='';
const {replay,dyePanel,compare}=globalThis.BeforeSailingReplay;
const who={
 intro:{name:'Mia Tan',job:'新加坡 · 飯店採購經理',
 zh:'Paul，第一間飯店的東、西兩翼要 2,400 m² 壁布。每平方公尺從 $12.50 降到 $11.50，免訂金，裝船後 90 天付。六點前你點頭，我就下單。後面還有四間。',en:'Paul, we need 2,400 m² of wallcovering for both wings of our first hotel. Can you do $11.50 per m² instead of $12.50, with no deposit and 90 days from shipment? Say yes by six and the order is yours. Four more hotels could follow.'},
 buy:{name:'Mia Tan',job:'採購經理',ask:'先不算後面四間，這一間還有多少預算？',
 zh:'老實說，後面四間還沒核准。這一間我還有 $720 可以調度。要是工程部能再省錢，也可以全數轉進壁布預算。',en:'Those four hotels haven’t been approved yet. I have another $720 I can put toward this order. If the site team finds any savings, we can apply those to the wallcovering budget too.',brief:'首館可追加 $720，後續四館未定。'},
 site:{name:'林主任',job:'工地主任',ask:'東翼和西翼，真的要同一天到貨嗎？',
 zh:'西翼要晚 105 天才開工。要是分兩批、各出 1,200 m²，剛好能省下 $1,440 倉租。採購同意把省下的錢加進壁布預算。',en:'Work on the west wing starts 105 days later. Two shipments of 1,200 m² each, 105 days apart, would save us $1,440 in storage. Procurement can add that amount to your budget.',brief:'分兩批相隔 105 天，可轉入 $1,440 倉租。'},
 mill:{name:'許先生',job:'布廠負責人',ask:'這批布款，能留一部分等我收款再付嗎？',
 zh:'交情歸交情，我也要發薪水。每批出貨先付六成布款，四成留到出貨後第 100 天。整單多收 $300，按出貨量分攤。',en:'I have a payroll to meet too, Paul. Pay 60% of each lot on shipment and the other 40% on day 100. There’s a $300 fee for the order, payable pro rata as each lot ships.',brief:'布款六成現付，四成延至第 100 天，整單加 $300。'},
 po:{name:'Mia Tan',job:'採購單 · 付款條款',zh:'買方應於每批貨物送達工地並簽收之日起 90 天內，全額支付該批貨款。',en:'Payment in full is due 90 days from the date each shipment is received and signed for at the project site.'}
};
const usd=n=> (n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US');
const rate=p=>'$'+(p/100).toFixed(2);
const {model,ceiling,quoteAllowed,goal,limit}=globalThis.BeforeSailingMath;
const has=id=>s.calls.includes(id);
const now=()=>model(s,s.ending==='signed'||s.ending==='decline',s.slow?30:0);
const line=(q,k='')=>`<div class="pt-line"><span class="pt-question">${q}</span><span class="pt-caption">${k}</span></div>`;
const choice=(id,name,txt)=>`<button type="button" data-do="${id}" class="pt-choice cursor-interaction"><span class="pt-who">${name}</span><span>${txt}</span><span class="pt-arrow" aria-hidden="true">›</span></button>`;
const action=(id,txt,primary=false)=>`<button type="button" data-do="${id}" class="pt-action cursor-interaction${primary?' pt-primary':''}">${txt}</button>`;
const check=(id,state,txt)=>`<label class="pt-tick cursor-interaction"><input type="checkbox" class="cursor-interaction" data-setting="${id}" ${state?'checked':''}>${txt}</label>`;
function message(){
 const id=s.step===0?'intro':s.step===3?'po':s.calls.at(-1),c=who[id];
 return `<div class="pt-head"><div class="pt-name">${c.name}<span>${c.job}</span></div><button type="button" data-do="lang" class="cursor-interaction" aria-label="${s.english?'切換至中文':'切換至英文'}">${s.english?'中文':'EN'}</button></div>
 <div class="pt-voice" lang="${s.english?'en':'zh-Hant'}">${s.english?'“'+c.en+'”':'「'+c.zh+'」'}</div>`
}
function panel(){
 if(s.step<2){
   return line(s.step===0?'第一通，你打給誰？':'最後一通，打給誰？',s.step===0?'六點前只能打兩通':'六點前要回覆')+
     '<div class="pt-choices">'+['buy','site','mill'].filter(k=>!has(k)).map(k=>choice(k,who[k].job,who[k].ask)).join('')+'</div>'
 }
 if(s.step===2){
   const old=who[s.calls[0]];
   return line('開出你的條件','免訂金 · 每批裝船後 90 天')+
     `<div class="pt-facts"><div><strong>${old.name}</strong>${old.brief}</div></div>
     <div class="pt-split"><label for="pt-cost">每平方公尺報價</label><span class="pt-price"><output for="pt-cost" id="pt-quote"></output> <small>/ m²</small></span></div>
     <div class="pt-slide"><button class="cursor-interaction" type="button" data-do="minus" aria-label="每平方公尺減五美分">−</button><input class="cursor-interaction" type="range" min="1150" max="1250" step="5" value="${s.price}" id="pt-cost"><button class="cursor-interaction" type="button" data-do="plus" aria-label="每平方公尺加五美分">+</button></div>
     ${has('site')?check('split',s.split,'分兩批出貨，每批出口前費用 $600'):''}
     ${has('mill')?check('credit',s.credit,'採用布廠的延期付款方案（加 $300）'):''}
     <div role="alert" class="pt-bad" id="pt-reject"></div>
     <div class="pt-rack">${action('bid','模擬報價給 Mia',true)}</div>`
 }
 if(s.step===3){
  return line('採購單來了。你簽嗎？','從裝船到工地簽收需 20 天')+
   '<div class="pt-choices">'+
   choice('signed','照單簽回','確認單價與數量，照這份採購單走。')+
   choice('edited','改一行字','請改為每批提單所載裝船日起算 90 天。')+
   choice('decline','暫不接單','保留下一次合作的機會。')+'</div>'
 }
 return finish()
}
function record(){
 const m=now(),drop=s.ending==='decline';
 const stat=(title,v,ok,desc)=>`<div class="pt-metric"><div class="pt-label">${title}</div><div class="pt-metrics ${ok?'pt-good':'pt-bad'}"><div class="pt-val">${usd(v)}</div><div class="pt-goal">${desc}</div></div></div>`;
 const good=m.net>=goal,ok=m.peak<=limit;
 let caption='';
 if(s.step>0){
   const mode=s.step===1?'暫估':s.step===2?'試算':s.step===3?'原報價試算':drop?'若照原單簽回':s.slow?'延遲情境':'成交';
   caption=`<div class="pt-caption pt-assumed">${mode} · ${rate(s.price)}/m² · ${s.split?'分兩批':'一批出完'} · ${s.credit?'布廠放帳':'布款現付'}</div>`;
 }
 const profit=stat('訂單貢獻',m.net,good,(good?'達標':'未達')+' · 目標 '+usd(goal));
 const cash=stat('最高墊款',m.peak,ok,(ok?'額度內':'超額')+' · 上限 '+usd(limit));
 $('#pt-ledger').innerHTML=caption+'<div class="pt-grid">'+profit+cash+'</div><div class="pt-terms">本局設定 · FOB 基隆，海運由買方負擔。門檻僅供示範。</div>';
 if(s.step===2){
   $('#pt-quote').textContent=rate(s.price);
   $('#pt-cost').value=s.price;
   $('#pt-cost').setAttribute('aria-valuetext',rate(s.price)+' 美元每平方公尺');
   $('#pt-reject').textContent='';
 }
 if(!$('#pt-book').hidden)book()
}
function book(){
 const m=now();
 const pct=s.credit?'在每批裝船日付六成，剩下四成在該批裝船後第 100 天付。':'各批裝船當天付清。';
 const base=s.ending==='signed'||s.ending==='decline';
 const offset=90+(base?20:0)+(s.slow?30:0);
 $('#pt-book').innerHTML=`<div class="pt-fine">
 <div class="pt-booktitle">${s.ending==='decline'?'若接受原採購單':'本單收支'} · 2,400 m²</div>
 <div>本例採 FOB 基隆，海運由買方負擔。收入 ${usd(m.sales)}，布款 $21,600（每平方公尺 $9），出口前費用 ${usd(m.handling)}${s.credit?'，延期費 $300':''}。訂單貢獻為 ${usd(m.net)}，未扣固定費用、稅與資金成本。</div>
 <div class="pt-note">${s.split?'兩批各 1,200 m²，相隔 105 天。':'全數一次出貨。'}布款${pct}出口前費用${s.credit?'和延期費按批':''}在裝船日支付。買方無訂金，每批裝船後第 ${offset} 天收款。</div>
 <table aria-label="以首批裝船日為第零天的累積現金收支"><thead><tr><th>天數</th><th>事件</th><th>收支</th><th>累計</th></tr></thead><tbody>${m.flows.map(e=>`<tr><td>${e.day}</td><td>${e.item}</td><td>${e.n>0?'+':''}${usd(e.n)}</td><td class="${e.cash===-m.peak?'pt-bad':''}">${usd(e.cash)}</td></tr>`).join('')}</tbody></table>
 由首批裝船日算起，累計收支在第 ${m.worst} 天最低，需墊付 ${usd(m.peak)}。只計本單，收到的貨款可用於下一批。後面四間未簽約，收入計為零。
 </div>`
}
function verdict(){
 const site=model(s,true),bill=model(s,false);
 const drop=s.ending==='decline',amend=s.ending==='edited';
 const a=amend?bill:site,diff=site.peak-bill.peak;
 const high=ceiling(s);
 let title,reason;
 if(drop){
   title='這一單，你決定先放手。';
   reason='如果照簽，最高墊款會超出額度 '+usd(site.peak-limit)+'。';
   if(bill.ok)reason+='其實只要把起算日改回每批裝船日，墊款就會降到 '+usd(bill.peak)+'，這單能做。';
   else reason+='即使改回裝船日起算，原報價還是無法同時達標。'
 }else if(!amend){
   title='拿到訂單，周轉金卻差了 '+usd(a.peak-limit)+'。';
   reason=diff>0?'簽收日比裝船日晚了 20 天。這 20 天讓你多墊 '+usd(diff)+'，訂單貢獻卻一塊錢都沒變。':'收款前就得付清布款和出口前費用。光改付款起算日，仍得先墊 '+usd(a.peak)+'。';
 }else if(!a.ok){
   title=a.peak>limit?'帳期談妥，現金仍然不夠。':'現金守住了，還少賺 '+usd(goal-a.net)+'。';
   reason=a.peak>limit?'第一次收款之前，你已經付出 '+usd(a.peak)+'。採用分批出貨或布廠放帳，能錯開收支。':'拆成兩批多付一筆出口前費用。可以把客戶省下的倉租，談回單價裡。'
 }else{
   title='成交。'+(diff?'改了一行，少墊 '+usd(diff)+'。':'兩道門檻都守住了。');
   reason=s.split?'第 90 天，東翼的錢先入帳。第 105 天，西翼才出貨。若從簽收日起算，第一筆款要到第 110 天才來。':'第 90 天，客戶先付款。第 100 天，你再付布廠尾款。若從簽收日起算，這兩筆錢的順序就反過來了。'
 }
 let extra='';
 if(!drop&&s.price<high)extra='以你問到的預算，單價還有 '+rate(high-s.price)+' 的空間，整單相差 '+usd((high-s.price)*24)+'。';
 else if(!drop&&a.ok&&s.credit&&s.split)extra='這次就算不用布廠放帳，墊款仍在額度內，還能省下 $300。';
 else if(!drop&&a.ok&&a.net===6960)extra='你把省下的倉租和可調度的預算都談進貨價，沒有把未簽約的四間算進來。';
 return `<div class="pt-head"><div class="pt-name">${drop?'暫緩接單':amend?'Mia 同意改約':'採購單已簽回'}<span>· 模擬結局</span></div></div><div class="pt-end">${title}</div>
 <div class="pt-summary">${reason}${extra?' '+extra:''}</div>`
}
function letter(){
 const qty=s.split?'We’ll ship 1,200 m² for the east wing first, followed by 1,200 m² for the west wing 105 days later.':'We’ll ship the full quantity in one lot.';
 const intro='Thank you for the order. We can supply 2,400 m² of wallcovering at US'+rate(s.price)+' per m² (US'+usd(24*s.price)+' in total, FOB Keelung), with no deposit. Ocean freight is for your account. '+qty;
 const terms=s.ending==='signed'?'We confirm that payment for each shipment is due 90 days after signed receipt at the project site.':'Please amend the payment clause to read “Payment for each shipment is due 90 days from the on-board date shown on the corresponding bill of lading.” We can release the order once we receive the revised PO.';
 const pass='Thank you for considering us for the first hotel. We can’t proceed on the payment terms in the current PO, so please hold the order for now. If there’s flexibility on the payment schedule, I’d be glad to take another look.';
 return `Dear Mia,

${s.ending==='decline'?pass:intro}

${s.ending==='decline'?'I hope we can work together on a future project.':terms}

Best regards,
Paul`
}
function finish(){
 const a=now();
 const drop=s.ending==='decline';
 const delayed=model(s,s.ending==='signed'||drop,30);
 const log=s.slow?'若晚付 30 天，第 '+delayed.worst+' 天要墊 '+usd(delayed.peak)+'，'+(delayed.peak>limit?'超額 '+usd(delayed.peak-limit)+'。':'仍在額度內。'):'';
 return `<div class="pt-note">${drop?'上方為照簽的假設數字，實際未接單，收支為零。':'每平方公尺 '+rate(s.price)+'，總價 '+usd(a.sales)+'。'+(s.ending==='signed'?'每批簽收後':'每批裝船後')+' 90 天付款。'}</div>
 ${check('slow',s.slow,'壓力測試 · 如果每筆貨款再晚 30 天')}
 <div class="pt-bad" role="status">${log}</div>
 ${replay(s,day)}
 <div class="pt-rack">${action('mail',mail?'收起英文回信':'看模擬英文回信',true)}${action('again','重新談判')}</div>
 ${mail?'<div lang="en" class="pt-letter">'+letter()+'</div><div class="pt-caption">情境對話範例 · 未寄送</div>':''}
 ${dyePanel(s,dyeChoice)}`
}
function draw(){
 won=s.ending==='edited'&&model(s).ok;
 $('time').textContent=['17:40','17:47','17:53','17:58','18:00'][s.step];
 $('#pt-scene').innerHTML=s.step===4?verdict():message();
 $('#pt-turn').innerHTML=panel();
 $('[data-do="undo"]').hidden=!past.length;
 record();
 sunset(s.step);
}
function next(){
 past.push({...s,calls:[...s.calls]});s.step++;mail=false;
 $('#pt-book').hidden=true;
 $('[data-do="book"]').setAttribute('aria-expanded','false');
 $('[data-do="book"]').textContent='看收支明細'
}
function change(cmd){
 if(cmd.startsWith('dye-')&&s.step===4){
   dyeChoice=cmd.slice(4);
   const module=$('.pt-act');
   module.outerHTML=dyePanel(s,dyeChoice);
   $('[data-do="'+cmd+'"]').focus({preventScroll:true});
   return
 }
 if(cmd==='book'){
  const open=$('#pt-book').hidden;
  $('#pt-book').hidden=!open;
  $('[data-do="book"]').setAttribute('aria-expanded',String(open));
  $('[data-do="book"]').textContent=open?'收起收支明細':'看收支明細';
  if(open)book();return
 }
 if(cmd==='lang'){
  s.english=!s.english;
  $('#pt-scene').innerHTML=message();
  return
 }
 if(cmd==='mail'){
  mail=!mail;$('#pt-turn').innerHTML=panel();return
 }
 if(cmd==='minus'||cmd==='plus'){
  s.price=Math.min(1250,Math.max(1150,s.price+(cmd==='minus'?-5:5)));record();return
 }
 if(cmd==='undo'&&past.length){s=past.pop();mail=false}
 else if(cmd==='again'){past=[];s=initial();mail=false;if(!$('#pt-book').hidden)change('book')}
 else if(['buy','site','mill'].includes(cmd)&&s.step<2&&!has(cmd)){
   next();s.calls.push(cmd);
   if(cmd==='site')s.split=true;
   if(cmd==='mill')s.credit=true;
   if(cmd==='buy')s.price=1180;
 }else if(cmd==='bid'&&s.step===2){
   if(!quoteAllowed(s)){
    $('#pt-reject').textContent='Mia 回覆「這比我們現在的預算高了 '+usd(24*(s.price-ceiling(s)))+'，能再調一下嗎？」';return
   }
   next();s.english=true
 }else if(['decline','edited','signed'].includes(cmd)&&s.step===3){
   next();s.ending=cmd;dyeChoice='';day=s.split?105:s.credit?100:90
 }else return;
 draw()
}
app.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]');if(!b)return;
 const id=b.dataset.do;
 change(id);
 if(e.detail===0&&!b.isConnected){
  const target=$('[data-do="'+id+'"]')||$('#pt-turn button')||$('#pt-scene button');
  if(target)target.focus({preventScroll:true})
 }
});
app.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='pt-day'){
   day=Number(el.value);el.setAttribute('aria-valuetext','第 '+day+' 天');
   $('#pt-comparison').innerHTML=compare(s,day);
 }else if(el.id==='pt-cost'){s.price=Number(el.value);record()}
 else if(el.dataset.setting==='slow'){
   s.slow=el.checked;day=s.split?105:s.credit?100:90;$('#pt-turn').innerHTML=finish();record();
   $('[data-setting="slow"]').focus({preventScroll:true})
 }else if(['split','credit'].includes(el.dataset.setting)){
   s[el.dataset.setting]=el.checked;record()
 }
});
draw();
})();
