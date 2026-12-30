// Local snapshot only. No company records, contact details or customer storage are read here.
export const photos={au:'flask',us:'carryon',de:'curtain',uk:'umbrella',jp:'bowl',ae:'wallpaper',sg:'backpack','tools-us':'tools'}
const destinations={au:['澳洲','Australia'],us:['美國','USA'],de:['德國','Germany'],uk:['英國','UK'],jp:['日本','Japan'],ae:['阿聯','UAE'],sg:['新加坡／阿聯','Singapore / UAE'],'tools-us':['美國','USA']}
const products={au:['保溫瓶','Insulated bottle'],us:['登機箱','Carry-on'],de:['遮光窗簾','Curtains'],uk:['摺疊傘','Umbrellas'],jp:['寵物摺疊水碗','Pet bowls'],ae:['壁紙','Wallpaper'],sg:['旅行背包','Backpacks'],'tools-us':['MIT 五金工具','Taiwan-made Tools']}
const evidence={
 au:['查瓶蓋起訂量與餘貨承購文件。','Check lid minimums and written commitments for surplus stock.'],
 us:['核對保固頁適用型號、備品責任及郵資。','Check eligible models, spare parts and who pays postage.'],
 de:['核對每色起訂量、染批和洗滌報告涵蓋的品項。','Check the minimum per colour, dye lots and what was wash-tested.'],
 uk:['分開核對傘和背包的樣品、批樣人及交期。','Check both samples, their approvers and separate delivery dates.'],
 ae:['核對同款卷寬、底材與用途，查清誰能引進新系列。','Check roll width, backing and use for the same item. Verify range approval.'],
 jp:['核對材質、混色起訂量及買方的補貨方式。','Verify material, mixed-colour minimums and how the buyer reorders.'],
 sg:['分清本地加印與海外採購，確認核樣人和到貨日。','Separate printing from overseas buying. Verify sample approval and arrival date.'],
 'tools-us':['請美國報關行核對台灣製造（MIT）HTS 8204.12.00 實際稅率與進口商身分。','Verify actual Taiwan-origin HTS 8204.12.00 duty and Importer of Record with a US customs broker.']
}
// A stop condition is a question to verify, not a finding about the buyer.
function pauseAt({id,spares,supply,gift},L){
 switch(id){
  case 'au':return L('餘貨責任、蓋色或批樣權未釐清前，不排產。','Hold production until stock liability, lid colour and sign-off are clear.')
  case 'us':return spares==='none'?L('若對方要求提供備品，先暫緩。','Pause if spare parts are required.'):
    spares==='request'?L('若備品必須隨貨附上，先暫緩。','Pause if parts must ship with the order.'):
    L('若保固或郵資責任未談妥，先不承諾。','Do not commit before agreeing coverage and postage.')
  case 'de':return supply==='fabric'?L('若對方只收成品簾，暫停布料提案。','Pause a fabric offer if only finished panels are accepted.'):
    supply==='finished'?L('若對方只收布料，暫停成品簾提案。','Pause a finished-panel offer if only fabric is accepted.'):
    L('尚未確認採購單位前，先不報價。','Confirm the buying unit before quoting.')
  case 'ae':return L('若指定卷寬無法供應，暫停這款提案。','Pause this offer if the required width is unavailable.')
  case 'jp':return L('若首批數量或混色條件不合，先不接單。','Hold if first-lot or colour terms do not match.')
  case 'sg':return L('若首批低於起訂量，先取得低量核准。','Get an exception before accepting a trial below the minimum.')
  case 'uk':return gift==='stock'?L('若現貨不符指定配件，先不承諾加印。','Hold printing if the stock item lacks the requested trim.'):
    L('兩件樣品的確認日未定，先不承諾整套到貨日。','Do not promise joint delivery before both approvals are scheduled.')
  case 'tools-us':return L('若調整後邊際貢獻率低於 15% 底線，或進口商與實際稅率未核清，先不報 DDP。','Hold any DDP quote if contribution falls below the 15% floor or Importer of Record and actual HTS duty remain unverified.')
 }
}

function secondQuestion(id,gift,L){
 if(id==='tools-us')return L('若台幣匯率波動超過 2%，這份報價是改用 FOB 還是設匯率調整條款？','If TWD moves beyond 2%, should we quote FOB Taiwan or set an FX adjustment clause?')
 if(id==='au')return L('首批過後，後續提貨日及付款條件由誰核准？','Who approves future releases and payment terms?')
 if(id==='uk'){
  if(gift==='stock')return L('現貨原本就有指定滾邊和拉鍊傘套嗎？','Does the stock item already have the trim and zipped sleeve?')
  if(gift==='made')return L('100 把是整批數量，還是每個顏色的起訂量？','Is 100 the total order or the minimum for each colour?')
  return L('哪些可以直接加印，哪些要重新打樣？','Which details need a new sample rather than printing on stock?')
 }
 return L('樣品要交給誰確認？最晚哪一天要到？','Who approves the sample and when does it need to arrive?')
}

function cardText(data){
 const {id,zh,where,company,terms,why,ask,practice,product,action,pending,flag,follow,fit,gift}=data
 const L=(cn,en)=>zh?cn:en
 const tr=a=>a[zh?0:1]
 const title=L('海外商機卡','Export opportunity')
 if(id==='deal')return {title,market:where,product,company,flag,
  facts:[[L('核對進度','Review'),terms],[L('為什麼','Why'),why],
   [L('先做這件事','Do this first'),action]],
  steps:[ask||L('跟負責人核對這項決定和所需文件。','Review this decision and its documents with the person responsible.'),
    pending?L('補查：','Verify: ')+pending:L('把已確認的條件和文件整理在一起。','Collect the confirmed terms and documents.'),
    L('記下誰負責、何時回覆。承諾前由人核准。','Name the owner and follow-up date. Get approval before committing.')],
  heading:L('下一步','Follow-up'),practice:'',
  disclaimer:L('依自行填答整理 · 未獨立核實 · 僅供內部使用','Based on your answers · Not independently verified · Internal use only')}
 const scope=fit?L(`試算 ${fit.of} 家，${fit.ok} 家符合`,`${fit.ok} of ${fit.of} tested fit`):L('供貨方式改變問法，排名不變','Terms change the conversation, not the ranking')
 const next=follow&&follow!==ask?follow:secondQuestion(id,gift,L)
 const steps=[tr(evidence[id]),L('向工廠確認可供規格、數量與出廠日。','Confirm specs, available quantity and EXW date with the factory.'),
  L('找有權核准的人，約定下一次確認時間。','Identify the approver and agree on a follow-up date.')]
 return {title,market:where||tr(destinations[id]),product:tr(products[id]),company,
  facts:[[L('供貨條件','Supply terms'),terms],[L('為什麼先查','Why check first'),why],
    [L('第一句問','Ask first'),ask],
    [L('確認後追問','Then ask'),next],
    [L('何時暫緩','When to pause'),pauseAt(data,L)]],
  steps,heading:L('明天上班，先做三件事','Three things to check next'),
  practice:practice?L('另場對話練習 · ','Separate rehearsal · ')+practice:'',
  disclaimer:L('合成示範 · 成效未驗證。採購權、意願與交易條件仍待查證。','Synthetic demo · Outcomes unverified. Verify authority, intent and terms.'),
  flag:L('優先查證','Check first')+'   /   '+scope}
}

// Measure the translated text before drawing. The same image is previewed, saved and printed.
function draw(canvas,card,photo){
 const ctx=canvas.getContext('2d')
 const ink='#123c37',red='#93411e',teal='#15594f',paper='#fffaf0'
 const face='system-ui, "Microsoft JhengHei", sans-serif'
 const font=(size,bold=false)=>(bold?'700 ':'500 ')+size+'px '+face
 const wrap=(str,width,size,bold=false)=>{
  ctx.font=font(size,bold)
  const lines=[]
  let line=''
  const words=str.match(/[A-Za-z0-9.%-]+|./gu)||[]
  for(const part of words.flatMap(word=>ctx.measureText(word).width>width?Array.from(word):[word])){
   if(line&&ctx.measureText(line+part).width>width&&!/^[。，？、！？：]/.test(part)){
     lines.push(line);line=''
   }
   line+=line?part:part.trimStart()
  }
  if(line)lines.push(line)
  return lines
 }
 const blocks=card.facts.map(([label,value],i)=>({label,lines:wrap(value,570,24,i===2)}))
 const tasks=card.steps.map(s=>wrap(s,520,23))
 const practice=wrap(card.practice,570,20)
 const fine=wrap(card.disclaimer,570,18)
 const name=wrap(card.company,photo?360:570,34,true)
 const location=wrap(card.market+' · '+card.product,photo?360:570,22)
 const offset=(location.length-1)*31
 const headH=Math.max(218,156+offset+name.length*40)
 const total=headH+blocks.reduce((h,b)=>h+63+34*b.lines.length,0)+94+
 tasks.reduce((h,t)=>h+16+33*t.length,0)+practice.length*29+fine.length*26+72
 canvas.width=1280;canvas.height=total*2;ctx.scale(2,2)
 function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function text(s,x,y,size,color=ink,bold=false){
  ctx.fillStyle=color;ctx.font=font(size,bold);ctx.fillText(s,x,y)
 }
 rect(0,0,640,total,paper);rect(0,0,640,headH,ink)
 if(photo){
  const side=Math.min(photo.naturalWidth,photo.naturalHeight)
  ctx.save();ctx.beginPath();ctx.roundRect(418,28,194,headH-56,13);ctx.clip()
  const h=headH-56,sw=side*Math.min(1,194/h),sh=side*Math.min(1,h/194)
  ctx.drawImage(photo,(photo.naturalWidth-sw)/2,(photo.naturalHeight-sh)/2,sw,sh,418,28,194,h)
  ctx.restore()
 }
 text('TradeRadar   /   '+card.title,34,46,21,'#ffda90',true)
 location.forEach((s,i)=>text(s,34,87+31*i,22,'#fffaf0'))
 ctx.font=font(18,true)
 const flagSize=Math.min(18,(photo?364:566)*18/Math.max(1,ctx.measureText(card.flag).width))
 text(card.flag,34,123+offset,flagSize,'#ffda90',true)
 name.forEach((s,i)=>text(s,34,165+offset+i*40,34,'white',true))
 let y=headH
 rect(0,y,640,5,'#dda053')
 for(const [i,block] of blocks.entries()){
  if(i===2)rect(0,y,640,63+34*block.lines.length,'#f8e9c8')
  if(i===4)rect(0,y,640,63+34*block.lines.length,'#f9e2d8')
  text(block.label,34,y+31,19,red,true)
  y+=66
  for(const s of block.lines){text(s,34,y,24,ink,i===2);y+=34}
  y-=3;rect(34,y,572,1,'#d6c9ac')
 }
 text(card.heading,34,y+44,26,teal,true);y+=86
 tasks.forEach((lines,i)=>{
  text('0'+(i+1),34,y,22,red,true)
  for(const s of lines){text(s,86,y,23);y+=33}
  y+=16
 })
 rect(34,y-11,572,1,'#b4bfae');y+=21
 for(const s of practice){text(s,34,y,20,teal,true);y+=29}
 for(const s of fine){text(s,34,y+4,18,'#556359');y+=26}
}

export function openCard(data){
 const {id,zh}=data
 if((!photos[id]&&id!=='deal')||!data.company||!data.terms)return
 const L=(cn,en)=>zh?cn:en
 const card=cardText(data)
 const plain=['TradeRadar · '+card.title,card.market+' · '+card.product,card.flag+' · '+card.company,
   ...card.facts.map(a=>a.join(' · ')),card.heading,...card.steps.map((s,i)=>(i+1)+'. '+s),card.practice,card.disclaimer].filter(Boolean).join('\n')
 const dialog=document.createElement('dialog')
 dialog.id='opportunity'
 dialog.setAttribute('aria-label',card.title)
 dialog.innerHTML=`<div class="oc-controls"><button type="button" data-oc="png">↓ ${L('存成圖片','Save PNG')}</button>
 <button type="button" data-oc="copy">${L('複製文字','Copy')}</button>
 <button type="button" data-oc="print">${L('列印','Print')}</button>
 <button type="button" data-oc="close" aria-label="${L('關閉','Close')}">✕</button></div>
 <div role="status"></div><canvas aria-hidden="true"></canvas>
 <details><summary>${L('閱讀純文字','Read as text')}</summary><textarea readonly></textarea></details>`
 const canvas=dialog.querySelector('canvas'),status=dialog.querySelector('[role=status]')
 const field=dialog.querySelector('textarea')
 field.value=plain;field.setAttribute('aria-label',card.title)
 data.journey?.card(dialog)
 document.body.append(dialog)
 draw(canvas,card)
 const photo=new Image()
 photo.onload=()=>{if(dialog.open) draw(canvas,card,photo)}
 if(photos[id])photo.src=new URL('./'+photos[id]+'-800.webp',import.meta.url).href
 dialog.onclose=()=>dialog.remove()
 dialog.onclick=async e=>{
  e.stopPropagation()
  const act=e.target.closest('button')?.dataset.oc
  if(act==='close')dialog.close()
  if(act==='print')window.print()
  if(act==='copy'){
   try{await navigator.clipboard.writeText(plain);status.textContent=L('已複製，未傳送。','Copied. Nothing sent.')}
   catch{dialog.querySelector('details').open=true;field.focus();field.select();status.textContent=L('請手動複製。','Copy the selected text.')}
  }
  if(act==='png'){
   if(photos[id])await photo.decode().catch(()=>{})
   const a=document.createElement('a')
   a.href=canvas.toDataURL('image/png')
   a.download='TradeRadar-'+id+'-'+(zh?'zh':'en')+'.png'
   a.click()
  }
 }
 dialog.showModal()
}
