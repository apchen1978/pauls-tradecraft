import {checkedRoom,summary,worksheetTerms} from '../trade-radar/negotiation/deal-ticket.js?v=auto'
import {brief as buyer} from '../trade-radar/negotiation/briefs.js?v=auto'
import {scenario,calculate} from './routes.js?v=auto'
import {quote} from './mia-model.js?v=auto'

const files={
  uk:['umbrella','London','倫敦','商務折疊傘','Folding umbrellas',
    '禮贈採購要配合活動檔期。先核無印材料，再簽圖稿。','Event gifts need a firm dispatch window. Release blanks separately from artwork.',
    '書面確認交稿日、出貨日和空運差額負擔。','Get artwork and dispatch dates plus air uplift liability in writing.','空運','Air uplift'],
  jp:['bowl','Tokyo','東京','寵物摺疊水碗','Collapsible pet bowls',
    '寵物選物通路想小量試色。多色上架不代表可混色起訂。','A pet retailer wants a colour trial. Listings do not establish a mixed-colour minimum.',
    '逐色確認起訂量，第三色另取承購單及取消條款。','Verify each colour minimum and secure a separate mint order with cancellation terms.','備貨','Mint stock'],
  ae:['wallpaper','Dubai','杜拜','同批壁紙','Wallpaper · single lot',
    '飯店長廊要求同批色澤。設計端能核色，採購權待查。','The hotel needs consistent shade. Design can review colour. Purchasing authority is open.',
    '核對卷號、驗收日與預留期限，另請採購確認付款日。','Check lot numbers, inspection and reserve expiry. Ask purchasing to sign payment dates.','延收','Delay'],
  sg:['backpack','Singapore','新加坡','商務背包','Business backpacks',
    '禮贈商需要裝得下指定電腦。先核淨寬和內袋起訂量。','A gift supplier needs a device fit. Check the opening and the insert minimum.',
    '請客戶鎖定尺寸，分開簽認樣費抵扣與改版費。','Freeze device dimensions. Agree the sample credit and revision charge separately.','改版','Revision'],
  de:['curtain','Berlin','柏林','成品遮光窗簾','Ready-made curtains',
    '成品通路在意洗後長度。布樣縮率無法替代整片測試。','Washed length matters to the retailer. A swatch cannot replace a finished-panel test.',
    '取得同洗程整片報告，先釐清扣款基數再議價。','Get the panel test under the agreed wash cycle. Settle the claim basis before pricing.','品質','Claim'],
  us:['carryon','USA','美國','硬殼登機箱','Hard-shell carry-ons',
    '行李箱通路需要在地維修。先核輪座孔距與備件相容性。','The channel needs local service. Check wheel mounting points and kit compatibility.',
    '與維修端確認急寄上限、工資與退件運費責任。','Agree emergency parcel limits, labour and return freight with service.','急件','Express'],
  au:['flask','Sydney','雪梨','白馬保溫瓶','Insulated bottles',
    '採購希望用年度預估換首批折扣。代存餘蓋不代表承購。','Procurement seeks a volume discount. Storage does not transfer ownership of spare lids.',
    '先核套環洗測與色樣。年度返利綁實際提貨量。','Approve sleeve wash and colour tests. Tie any rebate to actual releases.','返利','Rebate'],
  'tools-us':['tools','Ohio','俄亥俄','台製套筒工具','Taiwan-made socket sets',
    '工具通路在比到岸成本。FOB 和 DDP 要換到同一交付地點。','The buyer compares landed cost. Reconcile FOB and DDP at one delivery point.',
    '請買方核實當地費用。先談七天效期，展延前重核匯率。','Verify local charges. Offer seven days and review FX before extending.','匯率','FX']
}
export const number=x=>Math.abs(x).toLocaleString('en-US',{maximumFractionDigits:2})
export const signed=x=>(x<0?'−':x>0?'+':'')+number(x)
export const usd=x=>'US$'+number(x)
export const twd=x=>(x<0?'−':'')+'NT$'+number(x)

export function acceptContext(ticket,d){
  if(!ticket||d?.v!==1||d.type!=='brief:review'||d.rounds!==5||
    ![d.risk,d.fromRadar,d.drafted].every(x=>typeof x==='boolean'))return null
  const room=checkedRoom(ticket.id,d.room)
  if(!room||room.primary!==ticket.base)return null
  const selected=room[room.primary]
  if(ticket.id==='au'?selected.a*5!==ticket.cut||selected.maker!==ticket.maker:
    Object.keys(selected).some(k=>selected[k]!==ticket.p?.[k]))return null
  return {room,risk:d.risk,fromRadar:d.fromRadar,drafted:d.drafted}
}

function planText(room,k,t){
  if(!room?.[k])return t('未帶入，無法比較','Unavailable for comparison')
  const p=summary(room.id,room[k],t)
  switch(room.id){
    case 'ae':return p.label+t(' · 墊款 ',' · Draw ')+p.value
    case 'au':return p.label+t(' · 負擔 ',' · Exposure ')+p.value
    case 'uk':return p.label+' · '+p.value
    case 'de':return p.label+' → '+p.value
    case 'us':return p.label+' · '+p.value+' · '+p.note
    case 'sg':return (room[k].maker?t('海外新製','New pattern'):t('現貨印標','Stock print'))+' · '+p.label+' · '+p.note
    case 'jp':return (room[k].maker?t('庫存色','Stock'):t('專色','Custom'))+' · '+p.label+' · '+p.value
    case 'tools-us':{
      const mode=worksheetTerms(room.id,room[k]).mode
      return 'DDP · '+(room[k].maker?t('鎖價','Lock'):t('台幣','TWD'))+' '+[32,30.5,29.5][mode]+' · '+p.value
    }
    default:return p.label+' · '+p.value
  }
}
export function decisionData(snapshot,t){
  const {ticket:d,input:i,stage,review,fx,spoken}=snapshot
  const id=d.id,au=id==='au',tools=id==='tools-us'
  const file=files[id]
  const lead=au?{buyer:'Mia Lawson',firm:'Wattle Dispatch',face:'lawson'}:buyer(id,t)
  const s=au?null:scenario(d,t)
  const q=au?quote(d,i):null
  const list=au?[q.base,q.trial]:calculate(s,i)
  const a=list[0],r=au?q.trial:list[stage]
  const sales=au?q.sales:r.sales,spent=au?q.spend:r.spent
  const chosen=au?i.pct+'%':null
  const costPlan=tools?'FOB · 500 × US$'+r.value.toFixed(2)+t(' · 落地估算 ',' · Landed ')+usd(r.value+s.extras):id==='uk'?t('拆分簽樣 · ','Split sign-off · ')+s.line.split(' · ').at(-1):
    au?t('套環 ','Sleeves ')+d.qty+' × US$'+(d.cents/100).toFixed(2):s.line
  const values=au?[]:list.slice(0,stage+1).map(x=>s.fixed?'US$'+x.value.toFixed(tools?2:0):x.value+'%')
  const term=au?t('預付 ','Deposit ')+chosen:s.label+' · '+values.join(' → ')
  const stageName=au?(snapshot.reply?t('模擬還價','Counter'):t('試談','Trial')):[t('原案','Initial'),t('試提','Offer'),t('模擬還價','Counter')][stage]
  const {state,result}=fx
  const pnl=tools?result.result.profit:result.profit
  const base=tools?result.result.baseProfit:result.baseProfit
  const shifts=tools?[result.result.drivers.fx,0,result.result.drivers.discount]:
    [result.afterFX-base,result.afterEvent-result.afterFX,pnl-result.afterEvent]
  const target=state.target,room=pnl-target
  const hold=!!s?.hold||!!r.hold
  const effects={
    ae:t('尾款延收 30 天','30 more loan days'),
    de:t('品質折讓 5%','5% quality credit'),
    uk:t('空運差額','Air uplift'),
    jp:t('另備第三色','Mint stock'),
    sg:t('多一次打樣','Repeat sample'),
    us:t('另寄五件','Five rush parcels'),
    au:t('提前返利 2%','2% early rebate')
  }
  const eventCost=tools?0:result.extra+result.fixed
  const eventLine=tools?t('匯率情境利息 ','FX case interest ')+twd(result.result.interest):
    state.event?effects[id]+' · '+usd(eventCost):i.stress&&['uk','jp'].includes(id)?effects[id]+t('已列首批',' in first lot'):
    t('無額外扣款','No extra charge')
  const needsFunds=r.shortfall>1e-7&&!(tools&&state.self)
  const funding=tools&&state.self?t('另以自有資金補足','Extra cash assumed'):needsFunds?t('短借待核','Loan pending'):t('資金可支應','Cash covers peak')
  const below=room<0||pnl<=0||(tools&&!result.passes)
  const reason=hold?t('暫緩，先核原案條件','Hold for review'):
    pnl<=0?t('重報成本與價格','Reprice the order'):
    below?t('先重談價格或費用','Renegotiate terms'):
    needsFunds?t('先核資金缺口','Review funding'):
    review?.risk?t('先複核對外用語','Review commitments'):t('可送主管複核','Ready for review')
  const max=tools?result.guard.discount.value:result.maximum
  const min=tools?result.guard.minFx.value:result.minimum
  const offer=hold||pnl<=0?null:result.offer
  const line=offer==null?t('暫緩讓價，重核規格或成本。','Hold concessions. Recheck cost or scope.'):
    (offer===0?t('維持原價','Hold price'):(tools?t('原單再讓 ','Invoice cut '):t('餘款再讓 ','Balance cut '))+offer+'%')+' · '+t('估計 ','Est. ')+twd(tools?result.revised.profit:result.adjusted)
  const foot=tools?t('整筆 FOB 試算，買方費用另計。','FOB invoice only. Buyer charges excluded.'):
    t('僅未收餘款重估，已收款視為已結匯。','Only the balance moves. Advances assumed converted.')
  const condition={
    uk:t('限期簽稿，急運另議','Artwork deadline, uplift separate'),
    sg:t('定版後才印標','Print after fit approval'),
    ae:t('同批保留須有期限','Set a reserve expiry'),
    au:t('按提貨量返利','Rebate on actual volume'),
    de:t('先核品質扣款','Settle claims first'),
    us:t('急件另設上限','Cap rush parcels'),
    jp:t('第三色另下單','Separate mint order'),
    'tools-us':t('報價七天後重核','Review price in seven days')
  }[id]
  const status=review?(review.risk?t('五回合中有承諾風險，須複核。','Commitment flag in five rounds. Review wording.'):
    review.drafted?t('五回合已試擬 C，待書面確認。','C drafted in five rounds. Written terms pending.'):
    t('五回合後試算 C，未確認採用。','C modelled after five rounds. Adoption open.')):t('未帶入復盤紀錄。','No debrief received.')
  return {lead,eventLine,condition,art:file[0],market:t(file[2],file[1]),product:t(file[3],file[4]),fit:t(file[5],file[6]),next:t(file[7],file[8]),
    eventName:t(file[9],file[10]),id,tools,au,plans:['A','B'].map(k=>planText(review?.room,k,t)),primary:d.base,
    origin:review?.fromRadar?'TradeRadar':t('示範練習','Practice'),costPlan,stageName,term,status,
    sales,spent,qty:au?300:s.qty,initial:a.shortfall,peak:r.peak,gap:r.shortfall,cash:i.cash,interest:r.interest,
    days:r.days,apr:au?i.rate:i.apr,advance:au?sales*i.pct/100:r.advance,earmarked:au?0:s.advance,
    funding,needsFunds,hold,below,risk:review?.risk,reason,offer,line,foot,
    base,pnl,room,shifts,target,min,max,baseFx:tools?result.order.fx:state.base,fx:state.fx,discount:state.discount,
    self:tools&&state.self,stress:!!(i.stress||i.lids),event:!!state.event,
    counter:fx.second,spoken,open:tools?sales:result.open,interestTwd:tools?result.result.interest:null}
}