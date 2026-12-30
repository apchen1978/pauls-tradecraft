import {deskCopy} from './deal-book.js?v=auto'
import {snapshot} from './deal-model.js?v=auto'

const n=x=>Number(x.toFixed(2))
function graphic(id,values,t){
  // SVG sizes are driven by the same numeric results as the handover.
  const [x,y,z,end]=values
  function line(label,value,limit,tag,colour='teal',mark=0){
    return `<div class="dg-row"><span>${label}</span><svg viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">
      <rect width="200" height="10" fill="#dfe4db"/>
      <rect width="${200*value/limit}" height="10" fill="${colour==='teal'?'#14645d':'#b47a32'}"/>
      ${mark?`<path d="M${200*mark/limit} 0v10" stroke="#381c0e" stroke-width="2"/>`:''}</svg><b>${tag}</b></div>`
  }
  switch(id){
    case 'jp':return values.slice(1).map((q,i)=>line([t('天藍','Sky'),t('珊瑚','Coral'),t('薄荷','Mint')][i],q,175,q+' / '+x,q<x?'gold':'teal',x)).join('')
    case 'sg':return line(t('首批','Trial'),x,500,x)+line(t('起訂','Minimum'),y,500,y,x<y?'gold':'teal')
    case 'us':return line(t('直寄含輪','Direct'),x+y,Math.max(x+y,x+z),'US$'+(x+y),'gold')+line(t('到倉含輪','To hub'),x+z,Math.max(x+y,x+z),'US$'+(x+z))
    case 'uk':return [x,y,z].map((v,i)=>line([t('傘','Umbrella'),t('包','Bag'),t('合包完成','Packed')][i],v,64,t(v+' 天',v+' days'),v>end?'gold':'teal',end)).join('')
    case 'au':return line(t('已裝瓶','Fitted'),x,1000,x)+line(t('餘蓋','Surplus'),y,1000,y,'gold')+line(t('補償','Recovery'),z,560,'US$'+z)
    case 'tools-us':return line(t('邊際貢獻率','Contribution'),x,32,n(x)+'%',x<y?'gold':'teal',y)+line(t('示範底線','Floor'),y,32,y+'%','gold')
    case 'de':return `<div class="dg-ruler"><svg viewBox="0 0 300 25" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="8" width="300" height="9" fill="#dddcd0"/><rect x="180" width="40" y="8" height="9" fill="#338172"/>
      ${Array.from({length:31},(_,i)=>`<path d="M${10*i} 17v${i%5?3:7}" stroke="#b1ac99" stroke-width="1"/>`).join('')}
      <path d="M${(x-250)*10} 0v21" stroke="#9b4f21" stroke-width="3"/></svg>
      <span>250 cm</span><strong>${n(x)} cm</strong><span>280 cm</span></div>`
  }
}

function reply(id,s,r,t){
  switch(id){
    case 'de':return r.stop?t('「這是布樣的數字，還是整片洗過的？」','“Was that a swatch or a finished panel?”'):t('「把洗法和量尺照片放在同一頁，好嗎？」','“Can I have the wash method and ruler photo together?”')
    case 'us':return s.b?t('「郵資要我們付，誰先核准每一筆？」','“If we pay postage, who clears each claim?”'):s.maker?t('「送到倉後，誰把輪子送到客人手上？」','“Who ships the last mile from our warehouse?”'):t('「每一件都由你們直寄嗎？」','“Will you post every kit directly?”')
    case 'sg':return !s.maker?t('「口袋不改，平板加套還放得下嗎？」','“Will the stock pocket fit a sleeved tablet?”'):s.a?t('「五百只要我一次收完嗎？」','“Do I need to take all 500 at once?”'):t('「那另外四百只，誰買單？」','“Who pays for the other 400?”')
    case 'jp':return s.a===1?t('「先上兩色，第三色什麼時候能補？」','“Two colours first. When can we add a third?”'):r.metric!=='300'?t('「試單還是三百件，多的誰留？」','“Our trial is still 300. Who holds the extras?”'):t('「下次只補一色，也能照這個量嗎？」','“Does the minimum hold for a single-colour reorder?”')
    case 'uk':return r.stop?t('「哪份樣品需要我今天就簽？」','“Which sample do you need signed today?”'):t('「這是出貨日，還是到活動現場的日期？」','“Is that dispatch or arrival at the event?”')
    case 'au':return s.maker?t('「改標準色，我要給客戶再看一次。」','“I’ll need the client to see the stock colour.”'):s.b?t('「換色時，買斷費用怎麼結算？」','“How would a colour change be settled?”'):t('「我們可以保管。你問的是付款嗎？」','“We can store them. Are you asking us to pay?”')
    case 'tools-us':return r.stop?t('「如果改談 FOB，哪一段成本會移給我？」','“Which costs would move to us on FOB?”'):t('「這個美元報價能保留到哪一天？」','“When does the dollar quote expire?”')
  }
}

export function deskView(id,s,t,held,step,arrow,pick){
  const c=deskCopy(id,t),r=snapshot(id,s,t)
  const problem=s.event?c.fault:r.stop
  const pending=c.docs.filter((_,i)=>!s.proof.includes(i))
  const status=s.event?t('異常待處理','Exception open'):r.stop||(pending.length?t('待核 '+pending.length+' 項',pending.length+' checks open'):t('送主管覆核','Human review only'))
  const tone=problem?'skeptical':s.contact?'neutral':'open'
  const maker=c.makers[s.maker]
  const specs=c.groups.map(([label,...opts],i)=>[label,id==='au'&&i===1&&s.maker?t('無餘蓋','No surplus'):opts[s[i?'b':'a']]])
  const reference=snapshot(id,{...s,maker:1-s.maker},t)
  const tip=text=>`<p class="dx-tip" role="status">${text}</p>`
  const proof=(label,query,body)=>`<details><summary>${label}</summary><code>${query}</code><p>${body}</p></details>`
  const chart=`<div class="dg-chart"><small>${id==='us'?t('郵資與零件合計','POSTAGE + PARTS'):id==='jp'?t('詢量／每色門檻','REQUEST / MINIMUM'):id==='uk'?t('日程與出貨日','TIMELINE / DISPATCH'):t('條件試算','TERMS IN VIEW')}　/　${c.code}</small>${graphic(id,r.bars,t)}</div>`
  function buyer(){
    return `<div class="dx-voice"><img src="${c.face}-neutral-480.webp" alt="${c.buyer}">
      <div><small>${c.buyer}　/　${c.firm}</small><blockquote>${t('「','“')}${c.quote}${t('」','”')}</blockquote>
      <p>${c.market} · ${t('買方來訊示範','Simulated enquiry')}</p></div></div>
      <h3>${t('這件事，先找誰確認？','Who can settle this question?')}</h3>
      <div class="dx-leads">${c.contacts.map((name,i)=>pick('contact',i,s.contact,'<b>'+name+'</b>')).join('')}</div>
      ${tip(c.questions[s.contact])}
      ${held?`<p class="dx-note">${t('這家已在雷達暫緩。案例不會解除暫緩。','This lead stays on hold in Radar.')}</p>`:''}
      ${proof(t('怎麼找到這類窗口？','Find this kind of contact'),c.search[s.contact],t('核對公司官網、同品項案例與公開職務。先釐清選品、簽單及付款權。','Check the official site, product references and public roles. Identify who selects, signs and pays.'))}`
  }
  const summary={amount:r.metric,status,condition:[maker[0],...specs.map(([k,v])=>k+' '+v),...(s.event?[c.risk]:[])].join(' · ')}
  const difference=t('改選 ','Switch to ')+c.makers[1-s.maker][0]+t('，',' — ')+reference.label+' '+reference.metric+
    (reference.stop?' · '+reference.stop:'')
  function workshop(){
    return `<small>${t('供應路線　/　試談','SUPPLY ROUTES　/　PROPOSED')}</small><h2>${c.trade}</h2>
      <p>${c.request}</p><div class="dx-mills">${c.makers.map(([label,price,scope],i)=>pick('maker',i,s.maker,`<span><b>${label}</b><em>${scope}</em></span><strong>${price}</strong>`)).join('')}</div>
      ${tip(r.label+' '+r.metric+(r.stop?' · '+r.stop:'')+' → '+difference)}
      ${proof(t('找廠搜尋詞與查核重點','Search and verify a supplier'),c.process,t('請先查生產地址、同款製程與實際承製範圍，再向負責人確認打樣。','Check site, process and scope for this model before authorising a sample.'))}`
  }
  function terms(){
    return `<div class="dx-voice dx-compact"><img src="${c.face}-${tone}-480.webp" alt="${c.buyer}"><div><small>${c.buyer}　/　${t('模擬回應','SIMULATED REPLY')}</small><h2>${reply(id,s,r,t)}</h2></div></div>
       <div class="dx-terms">${c.groups.map(([label,...opts],i)=>id==='au'&&i===1&&s.maker?`<p class="dx-note">${t('通用色沒有餘蓋，毋須談補償。','No spare run, so there is no recovery to negotiate.')}</p>`:`<div><b>${label}</b><div>${opts.map((item,k)=>pick(i?'b':'a',k,s[i?'b':'a'],item)).join('')}</div></div>`).join('')}</div>
       ${chart}${tip(r.action)}`
  }
  function risk(){
    return `<small>${t('交付前　/　異常推演','BEFORE RELEASE　/　SIMULATION')}</small><h2>${c.risk}</h2>
      <div class="dx-time"><div>${pick('event',0,s.event,t('原條件','Planned'))}${pick('event',1,s.event,t('模擬異常','Stress test'))}</div><strong>${status}</strong></div>
      ${tip(s.event?c.fault+' '+(id==='jp'||id==='au'||id==='tools-us'?r.action:r.math)+(r.stop?' · '+r.stop:''):(r.stop||t('按現行條件逐項補證據。','Check each document against these terms.')))}
      <h3>${t('假設哪些已核對？','Assume these checks are complete')}</h3>
      <div class="dx-checks">${c.docs.map((doc,i)=>`<label><input type="checkbox" value="${i}" ${s.proof.includes(i)?'checked':''}>${doc}</label>`).join('')}</div>
      <p class="dx-note">${t('變更條件會重開相關檢查。勾選不能解除異常或代替人的批准。','Changed terms reopen checks. Ticks cannot override a conflict or authorise release.')}</p>`
  }
  function memo(){
    return [c.title+' · '+t('合成示範，成效未驗證','Simulation · Outcomes unverified'),
      c.buyer+' / '+c.firm+' · '+c.spec,
      c.contacts[s.contact]+' · '+c.questions[s.contact],
      maker.join(' · '),c.request,
      ...specs.map(x=>x.join(' · ')),...r.rows.map(x=>x.join(' · ')),r.label+' · '+r.metric,r.math,r.action,
      ...(s.event?[c.risk,c.fault]:[]),...(r.stop?[r.stop]:[]),
      ...c.docs.map((doc,i)=>(s.proof.includes(i)?t('假設已核','Assumed checked'):t('待核','Open'))+' · '+doc),
      ...(held?[t('原公司暫緩未解除','Lead still on hold')]:[]),
      status+' · '+(problem||pending[0]||t('送主管覆核','Submit for review')),
      t('未核准報價、採購、交期或出貨。','No pricing, purchase, delivery date or shipment authorised.')
    ].join('\n')
  }
  function ledger(){
    const actions=[t('比較供應方案','Compare routes'),t('試談條件','Test terms'),t('看履約風險','Review risks'),t('查看交接單','View handover')]
    const rows=[...specs,...r.rows]
    return `<small>${t('本案試算','WORKING TERMS')} <span>${c.code}　/　0${step+1}</span></small>
      <h3>${maker[0]} · ${maker[1]}</h3>
      <dl>${rows.map(([name,amt])=>`<div><dt>${name}</dt><dd>${amt}</dd></div>`).join('')}</dl>
      <div class="dx-total" role="status"><span>${r.label}</span><strong>${r.metric}</strong><p>${r.math}</p></div>
      <details class="dx-calc"><summary>${t('看取捨依據','Review trade-offs')}</summary><p>${r.action}</p><p>${t('此處只計畫面所列項目。','Only the listed items are modelled.')}</p></details>
      <div class="dx-verdict" role="status">${status}</div>
      <div class="dx-dock"><span role="status">${step===3?status:r.label}<b>${r.metric}</b></span>
      <button class="dx-next" data-next>${actions[step]} ${arrow}</button></div>`
  }
  return {c,summary,content:[buyer,workshop,terms,risk][step](),ledger:ledger(),memo}
}
