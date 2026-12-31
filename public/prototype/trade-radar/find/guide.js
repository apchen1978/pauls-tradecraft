// Search hypotheses, never live leads. A visitor can always override the direction.
const categories=[
  [/馬鞍袋|自行車側袋|panniers?/i,'自行車配件進口商與車店通路','Cycling importers and bike shop distributors','車店可能只從本地總代理補貨。也可查電動自行車品牌的原廠配件採購。','Shops may buy locally. Check e-bike accessory buyers as another route.','誰能核准貨架相容性、防水測試與新供應商？','Who approves rack compatibility, water testing and new suppliers?'],
  [/背包|backpacks?|rucksack/i,'企業禮贈採購商','corporate gift buyers','印標接單量不能當成改版起訂量。','A print minimum does not cover a new pattern.','誰能改版型、核准新的成品廠？','Who can approve a new pattern and a new bag factory?'],
  [/茶葉|茶包|烏龍|抹茶|茶園|^茶$|\btea\b|matcha|oolong/i,'茶葉進口商與餐飲批發商','tea importers and foodservice wholesalers','菜單上有茶，茶葉可能由總部統購。','A café may buy through a central office.','茶葉是自行進口，還是向本地代理補貨？','Do you import tea directly or buy from a local distributor?'],
  [/浴巾|毛巾|towels?/i,'飯店布品供應商','hotel linen suppliers','飯店用量大，採購可能由洗衣公司負責。','A laundry contractor may own the towels.','布品由飯店採購，還是洗滌商承包？','Does the hotel or a laundry contractor buy the linen?'],
  [/陶瓷|瓷杯|mugs?|ceramic/i,'餐具進口商','tableware importers','能印圖的店家可能只採用現貨白杯。','A printer may work only with stock blanks.','誰負責杯型、釉色和新供應商審核？','Who approves the shape, glaze and new suppliers?'],
  [/壁紙|壁布|wallpaper|wallcovering/i,'壁紙經銷商與工程材料商','wallcovering distributors and project suppliers','有牆面裝飾服務，仍要核實是否經銷成品卷。','Wall decoration services may not include finished rolls.','哪位買手決定引進新花冊和補貨卷寬？','Who selects new collections and roll widths for replenishment?'],
  [/窗簾|curtains?|draper/i,'成品窗簾進口商','ready-made curtain importers','按直米賣布的通路未必收整片成品。','Fabric sold by the metre does not establish finished-panel demand.','誰決定成品尺寸與洗後公差？','Who approves finished sizes and wash tolerances?'],
  [/行李箱|登機箱|luggage|suitcase/i,'旅行箱品牌與進口商','luggage brands and importers','有保固窗口，還要查誰核准新廠。','A warranty desk may not select factories.','誰負責新款核准和當地零件配送？','Who approves new models and handles local parts?'],
  [/寵物|水碗|狗碗|pet bowl|dog bowl/i,'寵物用品批發商','pet supplies wholesalers','目錄有三色，首批未必能混色。','Three listed colours may have separate minimums.','首批總量和每色底量分別是多少？','What are the first-order and per-colour minimums?'],
  [/雨傘|折疊傘|umbrella/i,'企業贈品進口商','promotional merchandise importers','本地印標的交期不能套到整把新製。','Local printing and new production have different lead times.','這批要現貨加印，還是整把訂製？','Is this a stock print or a new umbrella run?'],
  [/保溫|水瓶|flask|insulated bottle/i,'飲具品牌與禮贈採購商','drinkware brands and gift buyers','年度預估量仍需拆出首批承購量。','A forecast is not a first order.','換色時，未使用的專色瓶蓋誰承購？','Who would buy unused lids after a colour change?'],
  [/五金|工具|扳手|套筒|hand tools?|wrench|socket set/i,'工具進口經銷商','hand tool distributors','通路列有套裝組，仍需分清品牌與進口人。','A brand listing does not identify the importer.','誰能核准新產地和整套規格？','Who approves a new origin and set specification?'],
  [/露營燈|營燈|lantern/i,'戶外用品進口商','outdoor equipment importers','露營用品出租店可能向當地經銷商補貨。','Rental shops may buy locally.','燈具由哪個部門選款和引進新廠？','Who selects new lights and approves their suppliers?']
]
const routes=[
  ['同品類進口商與批發商','category importers and wholesalers','先核對同類商品和供貨品牌，還要確認誰下單。','Check the range and brands, then verify who orders.','你們直接採購，還是向本地代理進貨？','Do you source directly or buy from a local agent?'],
  ['自有品牌的產品開發團隊','private-label product teams','有品牌不代表接受外部供應商。','Brand ownership does not establish external sourcing.','誰審核新工廠？第一次需要哪些樣品？','Who qualifies factories and specifies trial samples?'],
  ['承接企業專案的供應商','project supply firms','承攬專案的公司可能只負責施工。','A project contractor may handle installation only.','選規格與簽採購單的是同一個單位嗎？','Do specification and purchasing sit with the same team?']
]
export function direction(product,angle,zh){
  const preset=categories.find(([re])=>re.test(product.trim()))
  const row=angle?routes[angle-1]:preset?.slice(1)??routes[0]
  return {target:row[zh?0:1],warning:row[zh?2:3],ask:row[zh?4:5],generic:!angle&&!preset}
}
