const $=id=>document.getElementById(id)
let zh=new URLSearchParams(location.search).get('lang')!=='en'
let pick=null
const fromTools=new URLSearchParams(location.search).get('from')==='tl01'
if(fromTools){
  for(const id of ['home','tools']){
    const back=document.createElement('button')
    back.type='button'
    back.id=id
    back.onclick=()=>{
      window.close()
      setTimeout(()=>{back.textContent=t('請切回原試算分頁','Switch to the original tab')},300)
    }
    $(id).replaceWith(back)
  }
}
const t=(z,e)=>zh?z:e
function render(){
  const lang=t('zh','en')
  document.documentElement.lang=t('zh-Hant','en')
  document.title=t('老周的雷達 · 空掛鉤','Zhou’s Radar · The empty hook')
  $('lang').textContent=t('English','中文')
  if(fromTools)$('home').textContent=t('← 返回試算','← Return')
  else{
    $('home').href='../?lang='+lang
    $('tools').href='../../tools-us-deal/?lang='+lang
  }
  $('hero').alt=t('老周在一排套筒中看見一支空掛鉤。','Zhou studies an empty peg between rows of sockets.')
  $('stock').alt=t('店員打開紙箱，裡面排著一列單顆包裝的套筒。','A clerk opens a carton of individually packed sockets.')
  const lines={
    disclosure:t('示範故事 · 成效未驗證','Illustrative story · Outcomes unverified'),
    series:t('老周的雷達　／　美國五金賣場','ZHOU’S RADAR　/　A US HARDWARE AISLE'),
    title:t('那支空掛鉤','The empty hook'),
    meet:t('五十二歲的老周，做了二十幾年手工具外銷。每次出差，他都會多留半天，去逛客戶的店。','Zhou was 52. After two decades in tool exports, he still kept half a day free on every trip to walk his customers’ stores.'),
    photo:t('星期二，十號套筒的掛鉤空著。星期五，他又繞去看了一眼。還是空的。台中的同事看完兩張照片，回了一句：「這麼好賣？我叫工廠多排一批。」','On Tuesday the peg for 10 mm sockets was empty. On Friday it was still bare. Back in Taichung, a colleague saw the two photos. “Selling that fast? I’ll put another batch on the schedule.”'),
    ask:t('店員正好經過。你會先問哪一句？','A clerk walks by. What would you ask first?'),
    place:t('三分鐘後　／　後倉門口','THREE MINUTES LATER　/　THE STOCKROOM'),
    answer:t('「奇怪，電腦說還有八個。」','“Funny. It says we have eight.”'),
    clerk:t('老周指了指空鉤下的條碼。店員掃了一下，轉身進了後倉。再出來時，手上多了一只剛拆封的紙箱。','Zhou pointed to the barcode below the peg. The clerk scanned it, disappeared into the stockroom and came back with a carton she’d just opened.'),
    box:t('「八個都在這裡。星期一就到了，放到隔壁走道的補貨車上了。」她抽出一包，掛回老周面前的空鉤。','“All eight are here. They came in Monday and ended up on the cart for the next aisle.” She took one out and hung it on the empty peg.'),
    call:t('老周回到車上，才回台中的訊息：「先別排。請 AI 把這週各店的到貨、上架和收銀紀錄按日期排在一起。沒有上架時間的，留白，我來打電話。」','Back in the car, Zhou replied, “Hold the batch. Have AI line up receipts, shelf restocks and till sales by store and date. Leave missing restock times blank. I’ll make the calls.”'),
    last:t('星期五那張照片，他改了檔名。從「十號套筒缺貨」，改成「十號套筒，架上零個」。','He renamed Friday’s photo. “10 mm — sold out” became “10 mm — zero on the shelf.”'),
    try:t('帶回工作上用 · 整理門市紀錄','Try it at work · Check store records'),
    prompt:t('請依我貼上的匿名門市資料，按店號、品號和日期對照到貨量、上架時間、實際銷量及帳面庫存。缺資料請留白。分開列出有銷售證據的品項、帳上有貨但架上缺貨的品項，以及需要向店員核對的問題。不要把缺貨照片當成銷量，也不要自動下單。','Use only the anonymized records I supply. Match deliveries, shelf restock times, till sales and inventory by store, SKU and date. Leave missing data blank. Separate documented sales from empty shelves with recorded stock. List questions for store staff. Do not infer sales from photos or place orders.'),
    copy:t('複製查核指令','Copy prompt'),
    tools:fromTools?t('返回原試算 →','Return to my scenario →'):t('換你談這筆五金訂單 →','Try the tool negotiation →'),
    again:t('再選一次','Choose again')
  }
  for(const [id,line] of Object.entries(lines))$(id).textContent=line
  const options=t(['這一款上週賣了多少？','可以幫我掃一下，店裡還有幾個？','下一批什麼時候到？'],['How many sold last week?','Could you scan that and check store stock?','When is the next delivery?'])
  $('choices').innerHTML=options.map((s,i)=>`<button type="button" data-pick="${i}" aria-pressed="${pick===i}" aria-controls="reveal"><i>${'ABC'[i]}</i>${s}</button>`).join('')
  $('reveal').hidden=pick===null
  $('status').textContent=''
  $('response').textContent=pick===null?'':t([
    '銷量值得查。老周還想知道，這星期顧客究竟有幾天買得到。','老周也是這樣問的。接下來得看看電腦裡的數量對不對。','老周本來也想問交期，但他還沒搞清楚上一批去了哪裡。'
  ],['Sales matter. Zhou also wants to know how many days shoppers could actually buy one.','Zhou asked the same thing. Now he needs to check the count against the shelf.','Zhou nearly asked that too. First he wants to find out what happened to the last shipment.'])[pick]
}
$('choices').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  pick=Number(b.dataset.pick)
  render()
  $('answer').focus({preventScroll:true})
  $('response').scrollIntoView({block:'start'})
}
$('lang').onclick=()=>{zh=!zh;render()}
$('again').onclick=()=>{
  pick=null
  $('prompt').parentElement.open=false
  render()
  $('choices').firstElementChild.focus({preventScroll:true})
  $('ask').scrollIntoView({block:'center'})
}
$('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('prompt').textContent)
    $('status').textContent=t('已複製','Copied')
  }catch{
    getSelection().selectAllChildren($('prompt'))
    $('status').textContent=t('已選取，請手動複製','Selected. Copy manually.')
  }
}
render()
