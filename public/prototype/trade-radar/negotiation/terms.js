// Separate teaching assumptions. No changes to the Radar ranking or live order.
import {evaluateToolsOffer} from '../tools-routes.js?v=auto'
export const products={
  ae:['阿聯壁紙','UAE · Wallpaper'],de:['德國窗簾','Germany · Curtains'],
  us:['美國行李箱','US · Luggage'],sg:['新加坡背包','Singapore · Backpack'],
  jp:['日本水碗','Japan · Pet bowl'],uk:['英國雨傘','UK · Umbrella'],au:['澳洲保溫瓶','Australia · Bottle'],
  'tools-us':['美國 MIT 五金工具','USA · Taiwan-made Tools']
}
export const ranges={
  ae:{min:0,max:8,step:1,start:6},
  de:{min:0,max:5,step:0.5,start:3},
  us:{min:0,max:25,step:1,start:10},
  sg:{min:50,max:600,step:50,start:100},
  jp:{min:50,max:200,step:25,start:150},
  uk:{min:35,max:75,step:1,start:50},
  'tools-us':{min:0,max:100,step:25,start:50}
}
export function validScenario({caseId,mode,value}){
  if(typeof caseId!=='string'||!Object.hasOwn(ranges,caseId))return false
  const {min,max,step}=ranges[caseId]
  return [0,1,2].includes(mode)&&Number.isFinite(value)&&value>=min&&value<=max&&Number.isInteger((value-min)/step)
}
const dollars=n=>'US$'+n
const cm=n=>Number(n.toFixed(2))+' cm'
export const colours=[[100,100,100],[150,150],[150,100,50]]
// Shared inputs for the full desk and the small, offline object studies.
export const cuts=[270,275,279]
export const washLength=(cm,pct)=>cm*(100-pct)/100
export const sampleBook={unit:18,limit:50}
export const bagMinimum=mode=>mode===0?50:500
export function colourNeeds(mix,min){
  const need=mix.map(n=>Math.max(0,min-n))
  return {need,extra:need.reduce((a,b)=>a+b,0)}
}
export function packDays(m){
  const umbrella=45+(m===0?7:0),bag=30+(m===2?7:0)
  return {umbrella,bag,finish:Math.max(umbrella,bag)+2}
}
export function wheelCosts(mode,kits){
  return {parts:kits*2,shipping:[12*kits,kits?20:0,0][mode]}
}
export function evaluate(id,m,v,t){
  const days=n=>n+t(' 天',' days')
  switch(id){
    case 'ae':{
      const spent=sampleBook.unit*v
      return {
        metric:dollars(spent),label:t('我方樣冊成本','Sample cost'),
        delta:spent>sampleBook.limit?t('超額 ','Over by ')+dollars(spent-sampleBook.limit):t('額度尚餘 ','Budget left ')+dollars(sampleBook.limit-spent),
        math:v+' × '+dollars(sampleBook.unit)+' = '+dollars(spent),
        rows:[[t('對方付運費','Freight on buyer account'),t('我方運費 US$0','Our freight US$0')],[t('採購權','Buying authority'),[t('未確認','Unknown'),t('僅能指定花色','Specification only'),t('假設已核實','Verified in scenario')][m]],[t('樣冊費核准','Sample cost approval'),spent>sampleBook.limit?t('須主管例外核准','Manager exception needed'):t('仍需簽核','Sign-off pending')]],
        lesson:[t('先傳電子花冊，請展廳引薦下單人。願付運費，只解決了運送這一筆。','Send the digital range and ask for the buyer. A courier account covers only freight.'),t('設計師能選花色，可以先寄小裁片。整套樣冊等採購窗口確認後再議。','Suggest swatches for the designer. Revisit full books once purchasing joins.'),t('確認採購權後，仍要分開決定樣冊預算。可先挑兩本，餘下四本等選色再議。','Even with a buyer, approve sample costs separately. Propose two books and revisit the other four after selection.')][m]}
    }
    case 'de':{
      const before=cuts[m], after=washLength(before,v)
      const requiredLength = 270
      const difference = Number((after - requiredLength).toFixed(2))
      return {
        requiredLength, deviationCm: difference,
        metric:cm(after),label:t('預估洗後長度','After washing'),
        delta:Math.abs(difference)<=2?t('估算落在公差內','Within tolerance on paper'):t('超出公差 ','Outside tolerance by ')+cm(Math.abs(difference)-2),
        math:before+' × '+(100-v)+'% = '+cm(after),
        rows:[[t('洗前成品','Before washing'),cm(before)],[t('相對目標','Against target'),(difference>0?'+':'')+cm(difference)],[t('驗收區間','Accepted length'),'268–272 cm']],
        lesson:t('多留長度也可能過長。請買方簽認洗法與量法，再用整片成品複測。布樣的縮率只能拿來估。','Extra length can overshoot. Agree on washing and measuring with the buyer, then test a finished panel. A swatch gives only an estimate.')}
    }
    case 'us':{
      const {parts,shipping}=wheelCosts(m,v)
      return {
        metric:dollars(parts+shipping),label:t('我方已列費用','Our listed costs'),
        delta:t('平均每箱 ','Per case sold ')+dollars(((parts+shipping)/500).toFixed(2)),
        math:dollars(parts)+' + '+dollars(shipping),
        rows:[[t('輪組費','Wheel kits'),v+' × US$2'],[t('我方運費','Our shipping'),dollars(shipping)],[t('工資及退件','Labour & returns'),t('未計','Excluded')]],
        lesson:[t('一組輪子才兩美元，郵費卻是它的六倍。先談備品能否隨櫃走。','Postage costs six times the part. Ask if spares can travel with the shipment.'),t('整批補件省下國際郵資，當地分寄、工資與庫存仍要指定負責人。','Bulk shipping leaves local postage, labour and storage to allocate.'),t('買方負擔運費是試談條件。拿到書面同意前，不要把零運費算進報價。','Buyer-paid postage is a proposal. Wait for written agreement before pricing it in.')][m]}
    }
    case 'sg':{
      const minimum=bagMinimum(m)
      return {
        confirmedQty: v, minimumQty: minimum,
        metric:String(Math.max(0,minimum-v)),label:t('距數量門檻還差','Units short'),
        delta:[t('僅適用本地現貨','Local stock only'),t('進口人待查','Importer unknown'),t('假設可直接採購','Direct sourcing assumed')][m],
        math:v+' / '+minimum+t(' 件',' units'),
        rows:[[t('本地加印門檻','Local printing minimum'),'50'],[t('海外新製門檻','Factory minimum'),'500'],[t('新廠准入','New factory approval'),t('待核實','Unverified')]],
        lesson:m===0?t('現貨能印標，貨源可能早已決定。問下一次補貨由誰選廠。','Stock can take a logo because someone has already sourced it. Ask who chooses the next factory.'):v<500?t('先問能否合併已確認的同規格訂單。年度預估量不可當首批訂單。','Ask about pooling confirmed orders to one specification. Keep forecasts out of the first order.'):t('數量達標，再核對進口主體、新廠核准人和書面訂單。','Volume fits. Check the importer, who approves a new factory, and the written order.')}
    }
    case 'jp':{
      const mix=colours[m],{need,extra}=colourNeeds(mix,v)
      return {
        orderedQty: 300, extraQty: extra,
        metric:String(300+extra),label:t('保留配色至少需生產','Minimum to keep this mix'),
        delta:extra?t('多做 ','Extra stock ')+extra+t(' 件',' units'):t('各色均達標','All colours meet minimum'),
        math:mix.map(n=>Math.max(v,n)).join(' + ')+' = '+(300+extra),
        rows:mix.map((n,i)=>[t('第 '+(i+1)+' 色','Colour '+(i+1))+' · '+n,need[i]?t('缺 ','Short ')+need[i]:t('達標','Meets minimum')]),
        lesson:extra?t('每色分開算，多出的顏色不能抵另一色。詢單仍是 300 件。先談改配色，或另請主管核准誰留庫存。','Surplus in one colour cannot offset another. The request stays at 300. Negotiate a different mix or get approval for carrying stock.'):t('數量吻合，仍須確認買方接受這組配色、工廠允許混色，並另談補貨底量。','The numbers work. Confirm the mix with both sides and negotiate replenishment minimums separately.')}
    }
    case 'uk':{
      const {umbrella,bag,finish}=packDays(m)
      return {
        dispatchDays: v, bufferDays: v - finish,
        metric:days(finish),label:t('合包完成需時','Ready to ship in'),
        delta:(v<finish?t('晚 ','Late by '):t('餘裕 ','Buffer '))+days(Math.abs(v-finish)),
        math:'max('+umbrella+', '+bag+') + 2',
        rows:[[t('雨傘完成','Umbrellas ready'),days(umbrella)],[t('背包完成','Bags ready'),days(bag)],[t('合包','Packing'),days(2)]],
        lesson:m===0?t('背包先簽，工期較長的傘反而晚開工。試試交換簽樣順序，總共省幾天？','Signing off the bag first delays the longer job. Swap the approvals. How many days do you save?'):t('背包可以晚七天簽，仍趕得上傘。先鎖定傘樣核准日，再向貨代核實運程。出貨日和到貨日分開談。','The bag can start seven days later and still finish first. Lock the umbrella approval date, then check transit. Agree dispatch and arrival separately.')}
    }
    case 'tools-us':{
      const fx=[32,30.5,29.5][m]
      const {input,tariff,active,thresholds}=evaluateToolsOffer({sellerDutySharePct:v,fxRateTwdPerUsd:fx})
      const rate=active.adjustedContributionRatePct
      const lot=active.orderContributionUsd
      const duty=active.sellerDutyPerUnitUsd
      const mfg=(tariff.twdCostAnchor.mfgCostTwd+tariff.twdCostAnchor.preExportCostTwd)/fx
      const floor=thresholds.minContributionRatePct
      const moq=input.moq
      return {
        metric:rate.toFixed(2)+'%',label:t(`調整後邊際貢獻率（${moq} 組示範）`,`Adjusted contribution (${moq}-set demo)`),
        delta:rate<floor?t(`低於 ${floor}% 紅線 `,`Below ${floor}% floor by `)+(floor-rate).toFixed(2)+'%':t(`高於 ${floor}% 紅線 `,`Above ${floor}% floor by `)+(rate-floor).toFixed(2)+'%',
        math:'FX '+fx.toFixed(1)+' · '+v+'% duty share → US$'+lot.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),
        rows:[[t('台幣鎖定成本折美金','Effective TWD cost in USD'),'US$'+mfg.toFixed(2)],[t('賣方分攤關稅／組','Seller duty share / set'),'US$'+duty.toFixed(2)],[t(`預估邊際貢獻（${moq} 組）`,`Est. order contribution (${moq} sets)`),'US$'+lot.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})]],
        lesson:rate<floor?t(`台幣升值或分攤過高已跌破 ${floor}% 底線。先確認美國報關行核實的台灣產地實際稅率，並改提台灣 FOB 或調整分攤比例。`,`FX appreciation or excess duty share pushes contribution below the ${floor}% floor. Verify actual Taiwan-origin HTS duty with a broker and propose FOB or a lower split.`):t(`目前守住 ${floor}% 底線，仍須核對進口商身分、台灣產地實際稅率及 30 天匯率效期，未確認前不鎖死 DDP。`,`Above the ${floor}% floor in this scenario, but verify Importer of Record, actual Taiwan-origin duty and FX validity before locking DDP.`)}
    }
  }
}
