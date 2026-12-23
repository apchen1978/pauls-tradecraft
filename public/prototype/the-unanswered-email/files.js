// The sample company's folder. Every file is made up for this demo and can be opened. Each text is [Chinese, English].
// from: client, factory, us or none. orig: the language the file was written in.
export const TODAY='2026-09-15'
export const PRICE=6.5,COST=5.1 // One panel: factory 4.50, buyer's label 0.45, packing 0.15.
const mail=(id,date,from,orig,subject,body)=>({id,date,kind:'mail',from,orig,subject,body})
const doc=(id,date,kind,subject,rows,extra={})=>({id,date,kind,from:'us',orig:'en',subject,rows,...extra})
const pi=(n,date,lots,qty)=>doc('pi'+n,date,'pi',[`形式發票 PI-${n}`,`Proforma invoice PI-${n}`],[[['買方','Buyer'],['進口批發商 A，漢堡','Importer A, Hamburg']],[['貨','Goods'],['遮光窗簾 140 × 245 cm','Blackout curtains, 140 × 245 cm']],...lots,[['單價','Unit price'],['US$6.50，CFR 漢堡','US$6.50, CFR Hamburg']],[['總額','Total'],[`US$${(qty*PRICE).toLocaleString('en-US')}.00`,`US$${(qty*PRICE).toLocaleString('en-US')}.00`]],[['付款','Payment'],['訂金 30%，出貨前付清 70%','30% deposit, 70% before shipment']]],{qty})
const C=(zh,en,a,b=a)=>[[zh,en],[a,b]]
const GREY=C('灰色','Grey','200 片','200 pcs'),BEIGE=C('米色','Beige','200 片','200 pcs'),NAVY=C('深藍','Navy','200 片','200 pcs')

export const FILES=[
  pi(1,'2025-06-16',[GREY,BEIGE],400),
  doc('pl1','2025-07-25','pl',['裝箱單 PL-1','Packing list PL-1'],[C('第 1–10 箱','Cartons 1–10','灰色，染缸 098','Grey, dye lot 098'),C('第 11–20 箱','Cartons 11–20','米色，染缸 101','Beige, dye lot 101')]),
  mail('ok1','2025-09-04','client','en',['第一批賣得不錯','First delivery is selling well'],[['貨到了，顏色和樣品一樣。灰色賣得最快。下一張訂單想加深藍色，可以嗎？'],['The goods arrived and the colours match the sample. Grey sells fastest. Could we add navy to the next order?']]),
  mail('re1','2025-09-04','us','en',['回覆：第一批賣得不錯','Re: First delivery is selling well'],[['可以，深藍色最少 200 片。今天就把形式發票寄給你。'],['Yes. Navy has a minimum of 200 panels. We will send the proforma today.']]),
  pi(2,'2025-09-12',[GREY,BEIGE,NAVY],600),
  doc('pl2','2025-10-22','pl',['裝箱單 PL-2','Packing list PL-2'],[C('第 1–10 箱','Cartons 1–10','灰色，染缸 106','Grey, dye lot 106'),C('第 11–20 箱','Cartons 11–20','米色，染缸 109','Beige, dye lot 109'),C('第 21–30 箱','Cartons 21–30','深藍，染缸 104','Navy, dye lot 104')]),
  mail('ask2','2025-10-27','client','en',['船什麼時候到？','When does the ship arrive?'],[['倉庫要排人，請告訴我到港日期。'],['Our warehouse needs to plan. Please tell me the arrival date.']]),
  mail('re2','2025-10-27','us','en',['回覆：船什麼時候到？','Re: When does the ship arrive?'],[['預計 11 月 28 日到漢堡。有變動會馬上通知你。'],['It is due in Hamburg on 28 November. We will tell you at once if that changes.']]),
  pi(3,'2025-12-12',[GREY,BEIGE,NAVY],600),
  mail('fac','2026-01-09','factory','zh',['米色布不夠','Not enough beige cloth'],[['米色同一缸的布不夠，還差 80 片。要準時出貨，只能用另一缸補。顏色差一點點，可以嗎？'],['We are 80 panels short in the same beige dye lot. To ship on time we must fill in from another lot. The colour is slightly different. Is that OK?']]),
  mail('facre','2026-01-09','us','zh',['回覆：米色布不夠','Re: Not enough beige cloth'],[['可以，準時出貨比較重要。'],['OK. Shipping on time matters more.']]),
  doc('pl3','2026-01-22','pl',['裝箱單 PL-3','Packing list PL-3'],[C('第 1–10 箱','Cartons 1–10','灰色，染缸 115','Grey, dye lot 115'),C('第 11–16 箱','Cartons 11–16','米色，染缸 117','Beige, dye lot 117'),C('第 17–20 箱','Cartons 17–20','米色，染缸 121，80 片','Beige, dye lot 121, 80 pcs'),C('第 21–30 箱','Cartons 21–30','深藍，染缸 112','Navy, dye lot 112')]),
  doc('paid','2026-01-23','bank',['收款紀錄','Payments received'],[C('PI-1','PI-1','訂金和尾款都準時','Deposit and balance on time'),C('PI-2','PI-2','訂金和尾款都準時','Deposit and balance on time'),C('PI-3','PI-3','尾款 1 月 23 日付清','Balance paid on 23 January')],{orig:'zh'}),
  mail('ship3','2026-01-24','us','en',['第三批已出貨','Third order has shipped'],[['第三批今天離港，預計 2 月 26 日到漢堡。文件在附件。'],['The third order left port today and is due in Hamburg on 26 February. Documents are attached.']]),
  doc('fair','2026-03-02','note',['展覽行程','Trade fair trip'],[C('3 月 9–20 日','9–20 March','業務出國參展，信箱開自動回覆','Sales team abroad at a fair, automatic reply on')],{orig:'zh'}),
  mail('why','2026-03-12','client','en',['米色兩片顏色不一樣','Beige panels do not match'],[['第三批的米色，同一組兩片的顏色不一樣。到今天有 12 片被客人退回來。','能不能告訴我是什麼原因？我想先弄清楚，再排下一張訂單。'],['In the third order, two beige panels in the same set have different colours. So far 12 panels have come back from customers.','Can you tell me the reason? I would like to understand this before I plan the next order.']]),
  mail('auto','2026-03-12','us','en',['自動回覆：參展中','Automatic reply: at a trade fair'],[['我在參展，3 月 20 日回辦公室後會回覆您。'],['I am at a trade fair and will answer when I am back on 20 March.']]),
  doc('price','2026-04-01','note',['工廠 2026 價目','Factory prices, 2026'],[C('遮光窗簾','Blackout curtains','US$4.50，和去年一樣','US$4.50, same as last year')],{orig:'zh'}),
  mail('other','2026-04-15','other','en',['另一家客戶問防火布','Another buyer asks about fire-safe cloth'],[['你們有沒有防火窗簾？要用在旅館。'],['Do you have fire-safe curtains? They are for a hotel.']]),
  mail('cat','2026-05-18','us','en',['新目錄寄給所有客戶','New catalogue, sent to every client'],[['這是我們的新目錄，歡迎下單！'],['Here is our new catalogue. We look forward to your order!']]),
  doc('stock','2026-08-31','note',['樣品室盤點','Sample room count'],[C('封樣','Sealed samples','米色、灰色、深藍各 1 片','One each of beige, grey and navy')],{orig:'zh'})
]
export const file=id=>FILES.find(f=>f.id===id)
const day=s=>Date.parse(s+'T00:00:00Z')/864e5
export const between=(a,b)=>day(b)-day(a)

// Worked out from the files, not written by hand.
export function facts(){
  const orders=FILES.filter(f=>f.kind==='pi'),gaps=orders.slice(1).map((o,i)=>between(orders[i].date,o.date)),last=orders.at(-1)
  const usual=Math.round(gaps.reduce((s,x)=>s+x,0)/gaps.length),later=FILES.filter(f=>f.date>=file('why').date&&f.from==='us'&&f.kind==='mail')
  return {orders,usual,since:between(last.date,TODAY),waiting:between(file('why').date,TODAY),value:last.qty*PRICE,later,known:12,most:80,
    replace:n=>Math.round(n*COST),credit:n=>Math.round(n*PRICE)}
}
// What the answer leans on: the file, and words that must really be in it.
export const EVIDENCE=[['fac','80 片','80 panels short'],['facre','可以','OK'],['pl3','染缸 121','dye lot 121'],['why','再排下一張訂單','before I plan the next order'],['auto','3 月 20 日回辦公室','back on 20 March'],['cat','歡迎下單','look forward to your order'],['paid','尾款 1 月 23 日付清','Balance paid on 23 January']]
