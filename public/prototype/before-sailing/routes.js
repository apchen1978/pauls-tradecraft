import {funding,minimumDeposit} from './treasury.js?v=auto'

const presets={
  ae:['Dubai','Layla Haddad',4800,60],de:['Berlin','Jens Albrecht',2900,45],
  sg:['Singapore','Marcus Tan',1300,45],jp:['Tokyo','Haruka Sato',400,30],
  us:['USA','Ray Coleman',12500,60],uk:['London','Eleanor Shaw',3500,60],
  'tools-us':['Ohio','Dave Miller',6900,60]
}
export function valid(d){
  if(d?.v!==1||Object.keys(d).length!==7||typeof d.id!=='string'||d.type!=='route:lot'||!Object.hasOwn(presets,d.id)||!['A','B'].includes(d.base)||!d.p)return false
  const {id,p,x,y}=d
  const fits=rules=>Object.entries(rules).every(([k,opts])=>opts.includes(p[k]))&&Object.keys(p).length===Object.keys(rules).length
  const two=[0,1],three=[0,1,2]
  if(id==='uk'?!([7,10,14].includes(x)&&[0,3,4,7].includes(y)):!three.includes(x)||!three.includes(y))return false
  return id==='ae'?fits({qty:[300,350],mill:two,deposit:[20,40],price:[24,26],delay:[0,5],fault:two}):
    fits({maker:two,a:id==='sg'?two:three,b:id==='tools-us'?three:two,event:two})
}
export function scenario(d,t){
  if(!valid(d))return null
  const {p,id,x,y}=d
  const [city,name,cash,days]=presets[id]
  const base={city,name,cash,days,advance:0,hold:false}
  switch(id){
  case 'ae':{
    const rolls=[10,30,50][x],unit=p.mill?20:18,made=Math.max(p.qty+rolls,p.mill?300:350)
    const paid=rolls*unit*y/2
    return {...base,days:days+p.delay,qty:p.qty,price:p.price,cost:unit,advance:paid,
      risk:(made-p.qty)*unit+2*p.qty,hold:!!p.fault,
      title:t('同批留貨，誰先墊錢？','Who funds the reserved rolls?'),
      line:t('壁紙','Wallpaper')+' · '+p.qty+' × $'+p.price+' · '+t('另留 ','Reserve ')+rolls+t(' 卷',' rolls'),
      detail:t('生產 '+made+' 卷，每卷 $'+unit+'。出口前費用 $'+2*p.qty+'。預留款 $'+paid+' 只抵墊款，未分配 '+(made-p.qty-rolls)+' 卷。','Make '+made+' at $'+unit+'. Export charges $'+2*p.qty+'. The $'+paid+' reserve advance funds cash only. '+(made-p.qty-rolls)+' unallocated.'),
      guard:p.fault?t('偏色卷先隔離，不能計入可交付量。','Quarantine off-shade rolls first.'):t('設計師確認批號，採購另簽預留期限與取消責任。','Design confirms the lot. Purchasing signs the release and cancellation terms.'),
      terms:[p.deposit,Math.min(60,p.deposit+20),p.deposit+10],
      label:t('首批訂金，預留款另計','First release deposit, reserve separate')}
  }
  case 'jp':{
    const min=p.maker?100:150,mix=[[150,150],[180,120],[200,100]][x],spare=Math.max(0,min-mix[1]),mint=[50,100,150][y]
    return {...base,qty:300,price:2.8,cost:1.6,risk:0,extraUnits:spare,hold:spare>0,
      title:t('少一個顏色，少押多少貨？','What does a third colour tie up?'),
      line:t('摺疊水碗','Travel bowls')+' · '+mix.join(' / ')+' · '+t('每色 ','MOQ per colour ')+min,
      detail:t('第二色多做 '+spare+' 件。第三色預購 '+mint+' 件，未列銷售。若先做一批，另押 '+min+' 件成本。','Surplus: '+spare+' in colour two. '+mint+' mint preorders excluded. Making mint now ties up '+min+' more units.'),
      stress:t('先做第三色，仍只收兩色貨款','Produce mint before a firm order'),stressUnits:min,
      guard:spare?t('第二色未達底量，先重配或核准餘量責任。','Rebalance colour two or assign liability for the surplus.'):t('先核每色底量。第三色等書面承購與取消條款齊備再排產。','Verify each minimum. Wait for a written mint order and cancellation terms.'),
      terms:[0,30,15],label:t('兩色試單預付','Two-colour deposit')}
  }
  case 'sg':{
    const width=[25,26,28][x],min=[50,100,200][y],qty=p.a?500:100
    return {...base,qty,cash:qty*13,price:21,cost:14,risk:Math.max(min,qty)*2+120,hold:width<25.5||!!p.event,
      title:t('改內袋，省下整包重開嗎？','Does a new insert pay off?'),
      line:t('現貨背包','Stock bags')+' · '+qty+t(' 只 · 淨寬 ',' bags · opening ')+width+' cm · '+t('內袋起訂 ','Insert MOQ ')+min,
      detail:t('淨寬 '+width+' cm，帶套電腦 25.5 cm。內袋 '+Math.max(qty,min)+' 個 × $2，打樣 $120。按現貨包改裝估算。','Clear opening '+width+' cm vs 25.5 cm device. '+Math.max(qty,min)+' inserts × $2 plus $120 prototype. Stock conversion assumed.'),
      stress:t('再打一輪樣，另付 $120','Repeat the $120 prototype'),stressCost:120,
      guard:p.event||width<25.5?t('淨寬或拉鍊有干涉風險，先停印並重試。','Clearance or zip risk. Hold printing and retest.'):t('先實測拉鍊與轉角，再簽印標。樣費若抵貨款不能再列收入。','Test zip and corner fit before printing. A credited fee is not extra revenue.'),
      terms:[0,120,60],fixed:true,label:t('可抵貨款的打樣預收','Creditable sample advance')}
  }
  case 'uk':{
    const target=[45,50,60][p.a],ready=45+x-Math.min(x,y)+2+p.event*4
    return {...base,qty:500,price:13,cost:8,risk:0,hold:ready>target,
      title:t('檔期趕得上，代價呢？','What is the price of the deadline?'),
      line:t('500 把示範 · 第 ','500 umbrellas assumed · Day ')+ready+t(' 天備妥，目標第 ',' ready / target day ')+target+t(' 天',''),
      detail:t('等稿 '+x+' 天，重疊 '+y+' 天。備妥日只算出貨。若要改空運，另試每把加 $3 的情境。','Artwork '+x+' days, overlap '+y+'. Ready for dispatch only. Air uplift scenario: $3 per umbrella.'),
      stress:t('我方負擔空運差額 $1,500','We absorb $1,500 air uplift'),stressCost:1500,
      guard:t('先簽無印材料責任。空運無法補回工廠延誤的出貨日。','Sign off blank materials. Air freight cannot fix a missed dispatch date.'),
      terms:[0,30,10],label:t('材料核准後預付','Deposit on material release')}
  }
  case 'de':{
    const len=[270,278,279][x],r=[1,3,5][p.a],a=len*(100-r-y/2)/100,b=len*(100-r+y/2)/100
    return {...base,qty:200,price:24,cost:16,risk:180,hold:!!p.event||a<268||b>272,
      title:t('先花多少，能避免整批返工？','Pilot first or risk a full rework?'),
      line:t('200 片示範 · 洗後 ','200 panels assumed · Washed ')+a.toFixed(2)+'–'+b.toFixed(2)+' cm',
      detail:t('試縫 '+len+' cm，允收 268–272 cm。整片洗測 $180。返工壓測為 200 片 × $6。','Pilot '+len+' cm, tolerance 268–272 cm. Full-panel test $180. Rework stress: 200 × $6.'),
      stress:t('全批返工加 $1,200','Rework all panels for $1,200'),stressCost:1200,
      guard:p.event?t('烘法已變，先按洗標重測。','Drying changed. Repeat the label test.'):t('超差先停裁。先取得同洗程整片報告與允收簽字，再談尾款。','Stop cutting outside tolerance. Require a signed full-panel test under the agreed wash cycle.'),
      terms:[0,30,10],label:t('試洗通過後預付','Deposit after wash approval')}
  }
  case 'us':{
    const kits=[0,10,25][x],cases=[1,10,25][p.a],local=Math.min(kits,cases),direct=cases-local
    const ship=p.b?0:(kits?20:0)+12*direct
    return {...base,qty:500,price:36,cost:26,risk:2*(kits+direct)+ship+local*y*3,hold:!!p.event,
      title:t('保固一件，誰付最後一哩？','Who pays for the last mile?'),
      line:t('行李箱 500 只 · 備 ','500 cases · Stock ')+kits+t(' 組，維修 ',' kits, service ')+cases,
      detail:t('輪組 $2。當地 '+local+' 件 × $'+y*3+'，直寄 '+direct+' 件。我方國際郵資 $'+ship+'。先預留全部售後款。','Kits $2. Local '+local+' × $'+y*3+', courier '+direct+'. Our international postage $'+ship+'. Ring-fence service costs now.'),
      stress:t('另付每件維修人工 $15','Add $15 labour per repair'),stressCost:cases*15,
      guard:p.event?t('孔距不符先封存，不能把不合用的輪組算成可用備件。','Quarantine mismatched kits before promising service.'):t('先確認輪座孔距，寫清當地工資和退件責任。','Verify mounting points and assign labour and returns in writing.'),
      terms:[0,10,2],label:t('出貨前先撥售後款，抵貨款','Service advance credited to invoice')}
  }
  case 'tools-us':{
    const fx=[32,30.5,29.5][p.maker&&!p.event?0:p.a],price=[18,20,22][x],extras=[7,9,11][y]
    return {...base,qty:500,price,cost:470.4/fx,risk:0,extras,settlement:fx,locked:!!p.maker&&!p.event,
      title:t('換了 FOB，兩邊都划算嗎？','FOB works for whom?'),
      line:'500 × FOB $'+price+' · USD/TWD '+fx,
      detail:t('我方每組 NT$470.40 ÷ '+fx+'。買方另付 $'+extras+'，只計入買方落地成本。','Our unit cost: NT$470.40 ÷ '+fx+'. Buyer adds $'+extras+' to landed cost only.'),
      guard:t('核對同一交付地點。15% 是示範邊際貢獻門檻，實際稅費待核。','Match delivery points. The 15% contribution floor is illustrative. Verify duties.'),
      terms:[price,price+1,price+0.5],fixed:true,label:t('FOB 每組報價','FOB per set')}
  }
  }
}
export function calculate(s,i){
  const {cash,days,apr,fees,price,cost,stress}=i
  if(![cash,days,apr,fees,price,cost].every(Number.isFinite)||!Number.isSafeInteger(days)||days<1||days>365||
    cash<0||cash>1000000||apr<0||apr>100||fees<0||fees>100000||price<=0||price>500||cost<=0||cost>500||typeof stress!=='boolean')return null
  const spent=(s.qty+(s.extraUnits||0)+(stress?s.stressUnits||0:0))*cost+s.risk+fees+(stress?s.stressCost||0:0)
  return s.terms.map(value=>{
    const sales=s.qty*(s.extras?value:price)
    const advance=s.fixed&&!s.extras?value:s.extras?0:sales*value/100
    if(advance>sales)return null
    const ledger={sales,net:sales-spent,flows:[{day:0,kind:'out',n:-spent+s.advance},{day:days,kind:'in',n:sales}]}
    const f=funding(ledger,cash,apr,advance/sales*100)
    const min=minimumDeposit(ledger,cash)
    const margin=100*ledger.net/sales
    return {...f,sales,spent,value,advance,margin,min,hold:s.hold||f.after<=0||(s.extras&&margin<15)}
  })
}
