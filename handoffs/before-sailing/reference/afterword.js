// The two payment clauses share a cash scale and clock. This feature is local only.
(()=>{
  'use strict';
  const {model,limit,goal}=globalThis.BeforeSailingMath;
  const usd=v=>(v<0?'−':'')+'$'+Math.abs(v).toLocaleString('en-US');
  const figure=m=>m.flows.map(e=>e.cash);
  const outstanding=(m,day)=>Math.max(0,-(m.flows.filter(e=>e.day<=day).at(-1)?.cash??0));
  function buffer(q){
    if(model(q).peak>limit)return -1;
    for(let d=1;d<=30;d++)if(model(q,false,d).peak>limit)return d-1;
    return 30;
  }
  // Independent next-day exercise. No supplier credit from the first exercise carries over.
  function dye(option,delay=0){
    if(option==='hold')return {net:0,peak:0,flows:[],ok:false};
    if(!['full','lock'].includes(option))throw new RangeError('Unknown dye-lot option');
    const lock=option==='lock';
    const flows=[
      {day:0,n:-(10800+600+(lock?2160+300:10800))},
      {day:105,n:-(600+(lock?8640:0))},
      {day:90+delay,n:14880},
      {day:195+delay,n:14880}
    ].sort((a,b)=>a.day-b.day||a.n-b.n);
    let net=0,peak=0;
    for(const f of flows){net+=f.n;f.cash=net;peak=Math.max(peak,-net)}
    return {net,peak,flows,ok:net>=goal&&peak<=limit};
  }
  function compare(q,day){
    const a=model(q,false,q.slow?30:0),b=model(q,true,q.slow?30:0);
    const last=b.flows.at(-1).day;
    const ceil=Math.max(limit,...figure(a).map(n=>-n),...figure(b).map(n=>-n))*1.08;
    const x=d=>8+304*d/last,y=n=>6+90*Math.max(0,-n)/ceil;
    const curve=m=>{
      let p='M8 6';
      for(const e of m.flows)p+=' H'+x(e.day)+' V'+y(e.cash);
      return p+' H312';
    };
    const ab=outstanding(a,day),bb=outstanding(b,day),n=buffer(q);
    const reason=n<0?'即使準時收款，按裝船日起算也會超出墊款上限。':
      '按裝船日起算，這單最多能晚收 '+n+' 天。再晚一天，當天先付款、後收款，就會超過額度。';
    const path=(m,style)=>'<path class="'+style+'" d="'+curve(m)+'" />';
    return `<div class="pt-graph-key">
       <div><span class="pt-solid"></span>裝船日起算<b>${usd(ab)}</b></div>
       <div><span class="pt-dash"></span>簽收日起算<b>${usd(bb)}</b></div>
      </div>
      <svg class="pt-cashchart" role="img" aria-label="每日日終墊款，從零向下代表墊款增加。第 ${day} 天按裝船日為 ${usd(ab)}，按簽收日為 ${usd(bb)}。" viewBox="0 0 320 103">
        <rect x="8" y="${y(-limit)}" width="304" height="${99-y(-limit)}" fill="currentColor" opacity=".065"/>
        <path d="M8 6 H312 M8 ${y(-limit)} H312" stroke="currentColor" opacity=".4" stroke-width="1"/>
        ${path(b,'pt-po-line')}${path(a,'pt-bl-line')}
        <path d="M${x(day)} 2 V100" stroke="currentColor" stroke-width="1" opacity=".65"/>
        <circle cx="${x(day)}" cy="${y(-ab)}" r="3.6" fill="#80e8d0"/>
        <rect x="${x(day)-3}" y="${y(-bb)-3}" width="6" height="6" fill="#ffb471"/>
      </svg>
      <div class="pt-rail"><span>第 0 天</span><span>陰影區超過 $15,000</span><span>第 ${last} 天</span></div>
      <div class="pt-delta" role="status">第 ${day} 天，兩種寫法的日終墊款相差 ${usd(Math.abs(bb-ab))}。</div>
      <div class="pt-comment">${reason}</div>`;
  }
  function replay(q,day){
    const last=model(q,true,q.slow?30:0).flows.at(-1).day;
    return `<section class="pt-film" aria-label="條款回放">
      <div class="pt-kicker">01　／　THE PAYMENT CLAUSE</div>
      <h2>同一張單，兩種收款日</h2>
      <p>拖曳日期看當天還墊著多少錢。線越低，墊款越多。</p>
      <div id="pt-comparison">${compare(q,day)}</div>
      <label for="pt-day">回放日期</label>
      <input class="cursor-interaction" id="pt-day" type="range" min="0" max="${last}" step="1" value="${day}" aria-valuetext="第 ${day} 天">
    </section>`;
  }
  function dyePanel(q,selection){
    const item=(k,txt)=>`<button class="cursor-interaction pt-dye-option" type="button" data-do="dye-${k}" aria-pressed="${selection===k}">${txt}</button>`;
    const m=selection&&dye(selection,q.slow?30:0);
    const note=selection==='hold'?'暫緩承諾，收支為零。可先要求布廠書面確認保留數量、批號及保存期限。':
       selection==='lock'?'第二批先付 $2,160，另付 $300 保留費。西翼裝船時再付 $8,640 布款。':
       '兩批布款 $21,600 都在第 0 天付清。第一筆出口前費用另計 $600。';
    const days=m?.flows?.map(e=>'<div><span>第 '+e.day+' 天</span><b>'+usd(e.cash)+'</b></div>').join('')||'';
    return `<section class="pt-act" aria-label="進階篇同一染批">
      <div class="pt-kicker">02　／　翌日 08:15　·　獨立加演</div>
      <h2>兩翼相連，不能有色差。</h2>
      <p class="pt-linequote">「兩邊的牆在大廳接起來。你能保證兩批壁布用的是同一染批嗎？」</p>
      <p>本題重新設定條件。每平方公尺 $12.40，兩批各 1,200 m²，相隔 105 天。各批裝船後 90 天收款，每批出口前費用 $600。布廠同意一次生產，分批出貨，另給你兩個付款選項。</p>
      <div class="pt-swatch" aria-hidden="true"></div>
      <div class="pt-options">
       ${item('full','一次付清兩批布款，免保留費')}
       ${item('lock','首批付清，第二批先付兩成，另付 $300 保留費')}
       ${item('hold','先不承諾，要求書面確認')}
      </div>
      <div role="status">${m?`<div class="pt-newresult">
        <strong>${selection==='hold'?'暫緩接單':m.ok?'符合本局兩項門檻':'墊款超出額度 '+usd(m.peak-limit)}</strong>
        <div>訂單貢獻 ${usd(m.net)}　最高墊款 ${usd(m.peak)}</div>
        <p>${note}</p>
        ${days?'<div class="pt-caption">累計收支 · '+(q.slow?'每筆款晚收 30 天':'按期收款')+'</div><div class="pt-dyetable">'+days+'</div>':''}
       </div>`:''}</div>
      <p class="pt-caption">獨立示範，沿用上方延遲收款設定。保留同一染批仍需確認批號、樣品和允收色差。</p>
    </section>`;
  }
  globalThis.BeforeSailingReplay=Object.freeze({buffer,dye,outstanding,replay,dyePanel,compare});
})();
