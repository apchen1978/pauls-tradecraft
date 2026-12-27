import {petRoutes} from './pet-routes.js'
// All records are synthetic. Pairs are [English, Traditional Chinese].
export const types = {
  importer: ['Importer', '進口商'], distributor: ['Distributor', '經銷商'],
  wholesaler: ['Wholesaler', '批發商'], retailer: ['Retailer', '零售商'],
  brand: ['Brand owner', '品牌商'], manufacturer: ['Manufacturer', '製造商'],
  contractor: ['Project contractor', '工程承包商'], other: ['Other', '其他'],
}
export const sizes = ['1–49','50–249','250+']
import {flaskMarket} from './flask-routes.js?v=auto'
import {toolsMarket, toolsRecords} from './tools-routes.js?v=auto'
export const markets = [
  {
    id:'ae', country:['United Arab Emirates','阿拉伯聯合大公國'], aliases:['UAE','阿聯酋','阿聯','杜拜','Dubai'],
    product:['Wallpaper','壁紙'], synonyms:['wallcovering','wall covering','壁布','牆紙'],
    who:['Who buys: décor dealers and hotel fit-out buyers. They ask about fire rating before the pattern.','誰會買：裝潢經銷商和飯店工程採購。他們先問防火規格，再看花色。'],
    niche:['Textured vinyl','壓紋膠面壁紙'], adjacent:['Decorative film','裝飾膜'],
    entry:['Check fire ratings before offering a hotel sample book.','先核對防火規格，再討論飯店用樣本冊。'],
    names:['Saffron Arch','Dune Meridian','Oriel Bay','Kite Arcade','Cedar Loom','Palm Atrium','Vale Paper','Ember Pier','Arch & Weft','Tamar Court'],
    notes:{
      0:['The dealer catalogue lists textured vinyl in bulk rolls and sample books. A directory confirms dealer distribution. Required fire standards are not listed.','經銷型錄列出整卷壓紋膠面壁紙與樣冊，同業名錄確認有經銷網；未列指定防火標準。'],
      1:['An exhibitor profile mentions hospitality wallcovering supply. It does not state whether 106 cm contract width or fire test reports are required.','展商簡介提到飯店壁布供貨，未寫是否要求 106 公分工程寬幅或防火測試報告。'],
      2:['The wholesale catalogue lists imported vinyl collections and a sourcing desk. Approval criteria for new overseas mills are not shown.','批發目錄列出進口膠面系列與採購窗口，新海外工廠的准入標準未公開。'],
      3:['The showroom shop sells single residential rolls online. No bulk, contract-width or trade-account terms are shown.','線上門市以單卷住宅壁紙零售，未列工程寬幅、批量或經銷條件。'],
      4:['The exhibitor lists local decorative-film cutting and installation only. External wallpaper sourcing is not documented.','展商只列在地裝飾膜裁切與施工，未見對外採購壁紙的紀錄。'],
      6:['A trade listing mentions wholesale decorative-film supply. No current wallpaper catalogue or buyer contact is attached.','同業名錄列出裝飾膜批發，未附現行壁紙型錄或採購窗口。'],
      8:['A private-label range shows multiple embossed vinyl textures. The backing material, roll weight and supplier factory are not identified.','自有品牌展示多款壓紋膠面質感，未標明底紙材質、卷重或製造廠。'],
      9:['The exhibitor lists hotel fit-out projects across the Gulf. It is unclear whether the contractor or project consultant specifies the wallcovering.','展商列有波斯灣飯店裝修案，壁布是由承包商還是專案顧問指定尚不明。'],
    },
    entries:{
      0:['Do your dealers stock 53 cm retail rolls, 106 cm contract rolls, or both—and what per-pattern minimum do you expect?','你們經銷網常備的是 53 公分零售卷、106 公分工程寬幅，還是兩種都要？每款花色的最低訂量是多少？'],
      1:['Which fire test report (for example EN 13501-1 or ASTM E84) must be attached before your hospitality team reviews a sample book?','飯店團隊看樣本冊之前，須先附上哪一份防火測試報告（如 EN 13501-1 或 ASTM E84）？'],
      2:['Who approves adding a new overseas wallpaper factory, and do you import sample books before the first container order?','由誰核准新增海外壁紙廠？第一櫃下單前會先進口樣本冊嗎？'],
      3:['Do you buy wallpaper direct from factories, or replenish single rolls through a local distributor?','你們是直接向工廠進口壁紙，還是透過本地經銷商單卷補貨？'],
      4:['Do you also import finished vinyl wallpaper to pair with your decorative film, or only convert film in-house?','除了自製裝飾膜，你們是否也進口成品膠面壁紙搭配銷售？'],
      5:['Verify this company’s legal name, product line and buying role before sending any wallpaper specifications.','資料缺漏，先核實公司主體、產品線與採購角色，再準備壁紙規格資料。'],
      6:['Are you expanding from decorative film into textured vinyl wallpaper, and is there a current buying window?','你們有打算從裝飾膜延伸到壓紋膠面壁紙嗎？目前是否有採購時程？'],
      7:['Category mismatch (ceramic tiles listed). Confirm whether they source wallcoverings at all before spending time here.','品類為磁磚設計，先確認是否完全不碰壁布，再決定是否略過。'],
      8:['For your private-label textures, do you require exclusive embossing cylinders and what backing weight or washability spec applies?','你們自有品牌壓紋款是否需要獨家壓花輥？對底材克重與耐擦洗有什麼要求？'],
      9:['On hotel fit-outs, does your team choose the wallpaper mill directly or buy against the designer’s approved specification?','在飯店裝修案中，是由貴公司直接選廠，還是依設計師核准的規格清單採購？'],
    },
  },
  {
    id:'de', country:['Germany','德國'], aliases:['DE','Deutschland'],
    product:['Curtain','窗簾'], synonyms:['home textile','家紡','家用紡織品','窗飾'],
    who:['Who buys: home-textile importers and retailers. They ask about fabric width and wash tests first.','誰會買：家用紡織品的進口商和零售商。他們先問布幅和水洗要求。'],
    niche:['Blackout linen','遮光亞麻布'], adjacent:['Cushion covers','抱枕套'],
    entry:['Confirm fabric width and wash tests before offering blackout swatches.','先問布幅與水洗要求，再選遮光布樣。'],
    names:['Linden Fold','Fadenlicht','Elbe Loom','Birken Haus','Morgen Web','Nord Atelier','Kante Stoff','Feld Ware','Havel Day','Berg Hall'],
    notes:{
      0:['The dealer catalogue lists curtain fabrics by cut length and full bolt. A directory confirms home-textile distribution. Wash-shrinkage limits are not stated.','經銷型錄同時列剪碼與整匹窗簾布，同業名錄確認有家紡經銷網；未列水洗縮率標準。'],
      1:['An exhibitor profile mentions hotel drapery supply. It does not state blackout rating, flame standard or lining terms.','展商簡介提到飯店窗簾供貨，未寫遮光率、阻燃要求或裡布條件。'],
      2:['The wholesale catalogue lists imported linen-blend drapes and a sourcing desk. Compliance documentation for new mills is not listed.','批發目錄列出進口亞麻混紡窗簾與採購窗口，新廠須附的合規文件未列。'],
      3:['The online shop sells finished curtain panels by size. No bulk fabric, dye-lot or wholesale terms are shown.','網路商店以成品片販售窗簾，未列布匹批發、缸差或經銷條件。'],
      4:['The workshop lists local cushion-cover sewing only. External fabric importing is not documented.','在地工坊只列抱枕套車縫加工，未見對外進口窗簾布的紀錄。'],
      6:['A trade listing mentions wholesale cushion-cover supply. No current curtain range or seasonal calendar is attached.','同業名錄列出抱枕套批發，未附現行窗簾系列或季節採購時程。'],
      8:['A private-label range offers muted linen tones. Fibre composition, double-width spec and care labelling are not specified.','自有品牌展示低飽和亞麻色系，未標明成分比例、寬幅規格或洗標要求。'],
      9:['The exhibitor lists hospitality soft-furnishing fit-outs. It is unclear whether curtain fabric is bought direct or via an importer.','展商列有飯店軟裝案，窗簾布是由貴公司直採還是透過進口商取得尚不明。'],
    },
    entries:{
      0:['Do your dealers order double-width bolts (280–300 cm) or ready-made panels, and what shrinkage limit after washing applies?','你們經銷網要的是 280–300 公分寬幅整匹布還是成品窗簾？水洗縮率上限怎麼要求？'],
      1:['What blackout percentage and flame-retardant standard do your hotel drapery projects require before reviewing swatches?','飯店窗簾案看布樣前，需要符合哪一級遮光率與阻燃標準？'],
      2:['Which textile safety or care-labelling documents (for example OEKO-TEX or EU fibre labelling) are required to onboard a new mill?','導入新布廠需要哪些紡織安全或洗標文件（例如 OEKO-TEX 測試或歐盟成分標示）？'],
      3:['Do you develop exclusive curtain colourways with mills, or buy ready-made stock panels through a European wholesaler?','你們會與工廠開發獨家色，還是透過歐洲批發商採購現貨成品片？'],
      4:['Alongside sewn cushion covers, do you import finished blackout linen fabrics for your sewing studio?','除了車縫抱枕套，貴公司工坊也會自行進口遮光亞麻成品布嗎？'],
      5:['Verify this company’s legal name, home-textile focus and buying role before sending any fabric swatches.','資料缺漏，先核實公司主體、家紡品類與採購角色，再決定是否寄布樣。'],
      6:['Are you adding blackout curtains beside cushion covers, and when does your next seasonal range lock?','除了抱枕套，是否會延伸採購遮光窗簾？下一季選品何時定案？'],
      7:['Category mismatch (ceramic tiles listed). Confirm whether they touch home textiles before spending time here.','品類為磁磚設計，先確認是否完全不涉家紡窗簾，再決定是否略過。'],
      8:['For your private-label linen look, what fabric weight (gsm), colour-fastness test and minimum per dye lot do you require?','自有品牌亞麻風格對克重（gsm）、色牢度測試與單色缸差／最低訂量有什麼標準？'],
      9:['For hospitality curtain installations, who buys the raw fabric and handles EU labelling compliance?','飯店窗簾工程案中，是由哪一方採購胚布／成品布並負責歐盟標示合規？'],
    },
  },
  {
    id:'us', country:['United States','美國'], aliases:['US','USA','United States of America','美利堅合眾國'],
    product:['Luggage','行李箱'], synonyms:['travel accessories','旅行配件','箱包'],
    who:['Who buys: travel-goods brands and retailers. They check carry-on size and wheel testing first.','誰會買：旅行用品的品牌和通路。他們先核對登機尺寸和輪組測試。'],
    niche:['Cabin cases','登機箱'], adjacent:['Packing cubes','旅行收納袋'],
    entry:['Confirm carry-on size limits and wheel testing before quoting a pilot run.','先核對登機尺寸與輪組測試，再討論試單。'],
    names:['Juniper Route','Mesa Roam','Lake Circuit','Daybreak Mile','Pine Relay','Pacific Fold','Gate Thirty','Canyon Span','Aster Reach','Mesa Projects'],
    notes:{
      0:['The dealer catalogue lists hard-shell cabin cases in carton packs. A directory confirms travel-goods distribution. Wheel-test specs are not shown.','經銷型錄列出成箱硬殼登機箱，同業名錄確認有旅行用品經銷網；未列輪組測試規格。'],
      1:['An exhibitor profile mentions corporate and hotel travel-kit supply. Target carry-on dimensions and per-order quantities are undisclosed.','展商簡介提到企業與飯店商旅組合供貨，目標登機尺寸與單批數量未公開。'],
      2:['The wholesale catalogue lists imported cabin luggage and a sourcing desk. New factory audit and warranty-part terms are not stated.','批發目錄列出進口登機箱與採購窗口，新廠驗廠與備品保固條件未寫。'],
      3:['The online store sells individual carry-on suitcases at retail. No container-load, carton-cube or trade terms are shown.','網路商店單件零售登機箱，未列整櫃、箱規材積或經銷條件。'],
      4:['The workshop lists local packing-cube sewing and embroidery. Hard-shell luggage sourcing is not documented.','在地工坊只列收納袋車縫與電繡，未見硬殼行李箱採購紀錄。'],
      6:['A trade listing mentions wholesale packing-cube supply. No current carry-on luggage catalogue is attached.','同業名錄列出旅行收納袋批發，未附現行登機箱型錄。'],
      8:['A private-label range shows cabin suitcases in several shell colours. Shell resin (PC vs ABS), lock spec and factory source are unlisted.','自有品牌展示多色登機箱，未標明殼體材質（PC／ABS）、鎖具規格或製造廠。'],
      9:['The exhibitor lists corporate travel-kit assembly. It is unclear who signs off on luggage tooling, testing and replenishment.','展商列有商旅組裝專案，行李箱開模、測試與補貨核決窗口不明。'],
    },
    entries:{
      0:['Which US domestic carry-on limit (for example 22 × 14 × 9 in including wheels) do your dealers require, and what carton pack fits your warehouse?','你們經銷商要求符合哪一種美國國內線登機尺寸（例如含輪 22 × 14 × 9 吋）？倉庫偏好什麼裝箱數？'],
      1:['For hotel or corporate travel kits, are you looking to customize an existing cabin shell or develop a branded kit with packing cubes?','商旅套組是想沿用現成登機箱殼體加標，還是連同收納袋一起做客製套組？'],
      2:['What wheel-mileage, drop and telescopic-handle tests—and spare-part ratios—do you require before qualifying a new luggage factory?','導入新行李箱廠前，需要通過哪些輪組、摔落與拉桿測試？備品率怎麼要求？'],
      3:['Do you buy container-direct from factories, or test new luggage SKUs through a domestic distributor first?','你們會直接向工廠下整櫃，還是先透過美國本地經銷商測款？'],
      4:['Do you source matching hard-shell carry-ons alongside your packing cubes, or only produce soft travel accessories?','除了旅行收納袋，你們會搭配採購硬殼登機箱，還是只做軟質配件？'],
      5:['Verify this company’s legal name, luggage range and buying role before preparing carry-on specs or sample quotes.','資料缺漏，先核實公司主體、箱包品類與採購角色，再準備登機箱規格或樣品報價。'],
      6:['Are you adding cabin cases beside packing cubes, and do you have target landed-cost bands per size?','除了收納袋，是否計畫增加登機箱品類？各尺寸是否有目標到岸價區間？'],
      7:['Category mismatch (ceramic tiles listed). Confirm whether they buy travel goods before spending time here.','品類為磁磚設計，先確認是否完全不碰箱包，再決定是否略過。'],
      8:['For your private-label shells, do you specify polycarbonate or ABS blend, TSA lock branding, and what MOQ per shell colour applies?','自有品牌箱殼指定 PC 還是 ABS 混料、TSA 鎖具客製，以及單色最低訂量是多少？'],
      9:['Who approves luggage test reports and sample budgets on your corporate travel kits?','企業商旅套組的測試報告與打樣預算，是由哪一位窗口核准？'],
    },
  },
  {
    id:'sg', country:['Singapore','新加坡'], aliases:['SG','星加坡'],
    product:['Travel backpacks','旅行背包'], synonyms:['backpack','daypack','通勤包','後背包'],
    who:['Who buys: corporate-gift dealers. They want to add a logo to an existing design, so quantity and landed cost come first.','誰會買：做企業禮贈品的經銷商。他們想用現成版型加印標誌，先問數量和到岸價。'],
    niche:['Laptop backpacks','電腦背包'], adjacent:['Laptop sleeves','電腦內袋'],
    entry:['Can you trial an existing backpack with your logo? Confirm quantity, target landed cost and delivery date.','能用現有版型加印標誌試單嗎？先確認數量、目標到岸價和交期。'],
    names:['Quay Trail','Orchid Relay','Straits Carry','Bay Loop','Fern Stitch','Pier Lane','Arc Supply','Jade Wall','Tropic Fold','Grove Works'],
    giftChannel:['Corporate gifts','企業禮贈品'],
    notes:{
      0:['The dealer catalogue offers branded laptop backpacks. A directory lists distribution services. Overseas order sizes are unknown.','經銷型錄有可印標誌的電腦背包，同業名錄列有經銷服務。海外訂量待核。'],
      1:['The exhibitor offers small runs of local logo printing. Factory order quantities are undisclosed.','展商提供本地小量印刷，向工廠採購的數量待核。'],
      2:['The wholesale catalogue lists imported commuter backpacks and a regional sourcing desk. New factory onboarding steps are not shown.','批發目錄列出進口通勤背包與區域採購窗口，新廠准入流程未列。'],
      3:['The online store sells individual travel backpacks. No corporate-gift, logo-print or bulk-order terms are shown.','網路商店單件零售旅行背包，未列企業禮贈、印標或大宗訂購條件。'],
      4:['The workshop lists local laptop-sleeve stitching only. External backpack sourcing is not documented.','在地工坊只列電腦內袋車縫，未見對外採購背包的紀錄。'],
      6:['A trade listing mentions wholesale laptop-sleeve supply. No current backpack catalogue or gift-season window is attached.','同業名錄列出電腦內袋批發，未附現行背包型錄或禮贈旺季時程。'],
      8:['A private-label range shows padded commuter packs in several fabrics. Fabric denier, zipper spec and factory source are not listed.','自有品牌展示多款面料通勤包，未標明布料丹尼數、拉鍊規格或製造廠。'],
      9:['The exhibitor assembles corporate welcome kits. The backpack buyer is unknown.','展商承接企業迎新禮盒，背包採購方待核。'],
    },
    entries:{
      0:['Can you trial an existing backpack with your logo? Confirm quantity, target landed cost and delivery date.','能用現有版型加印標誌試單嗎？先確認數量、目標到岸價和交期。'],
      1:['For small corporate orders, do you only print on local stock, or also consolidate finished logo runs from an overseas factory?','小型企業訂單是只替本地現貨印標，還是也會向海外工廠合併採購客製整批貨？'],
      2:['Who signs off on adding a new backpack supplier, and do you prefer FOB pricing or landed cost into Singapore?','新增背包供應商由誰拍板？你們習慣看 FOB 報價還是運抵新加坡的到岸價？'],
      3:['Do you run corporate-gift bulk enquiries alongside retail sales, or keep purchasing strictly to small store stock?','除了單件零售，你們會接企業禮贈大宗詢價嗎，還是只採購門市少量現貨？'],
      4:['Do you pair imported backpacks with the laptop sleeves you stitch locally?','除了在地車縫電腦內袋，你們會搭配進口旅行背包嗎？'],
      5:['Verify this company’s legal name, product range and gift-buying role before preparing any backpack quote.','資料缺漏，先核實公司主體、產品線與禮贈採購角色，再準備背包報價。'],
      6:['Are you adding branded laptop backpacks beside laptop sleeves for upcoming corporate gift seasons?','接下來的企業禮贈檔期，除了電腦內袋是否也會納入可印標電腦背包？'],
      7:['Category mismatch (ceramic tiles listed). Confirm whether they handle backpacks at all before spending time here.','品類為磁磚設計，先確認是否完全不碰背包，再決定是否略過。'],
      8:['For your private-label commuter packs, what fabric weight, water-resistance expectation and logo method (woven patch vs print) apply?','自有品牌通勤包指定哪種布料、防潑水要求，以及標誌作法（織標或印刷）？'],
      9:['On corporate welcome kits, does your team choose the backpack factory directly or buy through a local gift distributor?','企業迎新禮盒的背包，是由貴公司直接選廠，還是向本地禮贈經銷商採購？'],
    },
  },
  {
    id:'jp', country:['Japan','日本'], aliases:['JP','日本國'],
    product:['Collapsible pet bowls','寵物摺疊水碗'],
    who:['Who buys: pet boutiques and pet-supply chains. They ask whether a small mixed-colour trial is possible and what packaging shelves need.','誰會買：寵物選物店和用品連鎖。他們問能否混色小量試賣，以及上架需要什麼包裝。'],
    synonyms:['pet travel bowl','foldable pet bowl','collapsible pet bowl','寵物折疊水碗','摺疊水碗','折疊水碗','寵物外出用品','寵物水杯','宠物水杯','折叠水碗','pet water cup'],
  },
  {
    id:'uk', country:['United Kingdom','英國'], aliases:['UK','GB','GBR','Great Britain','英國市場'],
    product:['Premium folding umbrellas','白馬商務摺疊傘'],
    synonyms:['umbrella','compact umbrella','folding umbrella','travel umbrella','White Horse','摺疊傘','折疊傘','雨傘','白馬傘','折疊雨傘','摺疊雨傘'],
    who:['Who buys: UK corporate gift distributors. Check who sources finished umbrellas and who only prints logos on stock.','誰會買：英國商務禮贈品經銷商。先分清誰採購整傘、誰只替現貨印標。'],
    niche:['Executive travel umbrellas','商務旅行傘'], adjacent:['Travel accessories','旅行配件'],
    entry:['Who approves new umbrella factories, and what is the minimum per colour for a new run?','誰核准新傘廠？新做一批整傘，每色最低幾把？'],
    names:['Alder Quay Gifts','Thames Thread Studio','Greywick Imports','Bracken Gate Travel','Rainfold Works','Mistwell Lane','Oakmere Wholesale','Pearl Mill Studio','Westhaven Label','Cobalt Welcome'],
    giftChannel:['Corporate gifts','企業禮贈品'],
    notes:{
      0:['The catalogue pairs folding umbrellas with laptop bags. A trade directory lists distribution services. The two ranges may have different buyers.','型錄把摺疊傘與電腦背包配成套組，同業名錄列有經銷服務。兩個品類可能由不同買手負責。'],
      1:['The exhibitor prints logos on stocked umbrellas. No purchasing terms for new production are shown.','展商可替庫存傘印標，未列新製整傘的採購條件。'],
      2:['The importer lists finished umbrellas and an overseas sourcing desk. New factory approval is unclear.','進口商列出成品傘及海外採購窗口，新廠准入待核。'],
      3:['The travel shop sells folding umbrellas by the piece. Its supplier arrangements are unknown.','旅行用品店單把零售摺疊傘，供貨方式待核。'],
      4:['The workshop lists local travel-pouch assembly and custom embroidery. Finished umbrella sourcing is not documented.','在地工坊只列旅行收納包組裝與刺繡，未見成品傘採購紀錄。'],
      6:['A trade listing mentions wholesale travel-accessory supply. No current folding-umbrella catalogue is attached.','同業名錄列出旅行配件批發，未附現行摺疊傘型錄。'],
      8:['A private label offers several canopy colours. It does not identify the factory or minimum per colour.','自有品牌提供多種傘布顏色，未公開傘廠或每色底量。'],
      9:['The contractor assembles business travel kits. It may source umbrellas through a local wholesaler.','承包商組裝商旅禮盒，可能透過本地批發商取得雨傘。']
    },
    entries:{
      0:['Are folding umbrellas and laptop bags approved by the same buyer, and what minimum per canopy colour do you need for a bundle run?','摺疊傘與電腦背包是否由同一位買手核准？做成套組新產一批時，每色最低幾把？'],
      1:['Beyond printing logos on local stock, do you ever import finished folding umbrellas directly from an overseas factory?','除了替現貨印標，你們也會直接向海外工廠採購整批客製摺疊傘嗎？'],
      2:['Who approves new umbrella factories, and what is the minimum per colour for a new run?','誰核准新傘廠？新做一批整傘，每色最低幾把？'],
      3:['Do you buy compact travel umbrellas direct from factories, or replenish single pieces through a UK wholesaler?','旅行摺疊傘是直接向工廠進口，還是透過英國本地批發商補貨？'],
      4:['Do you bundle folding umbrellas with the travel pouches you assemble, or keep to soft accessories only?','你們會把摺疊傘與自組旅行收納包搭配出貨，還是只做軟質配件？'],
      5:['Verify this company’s legal name, product range and buying role before sending umbrella specifications.','資料缺漏，先核實公司主體、產品線與採購角色，再準備傘具規格資料。'],
      6:['Are executive folding umbrellas on your upcoming travel-accessory shortlist, and who handles factory vetting?','商務摺疊傘是否在你們接下來的旅行配件清單內？新廠資格由誰審核？'],
      7:['Category mismatch (ceramic tiles listed). Confirm whether they source umbrellas before spending time here.','品類為磁磚設計，先確認是否完全不碰傘具，再決定是否略過。'],
      8:['For your private-label canopy colours, do you specify frame type (windproof fiberglass vs steel) and gift-sleeve packaging?','自有品牌傘布多色之外，傘骨結構（防風玻璃纖維或鋼骨）與禮盒／傘套有指定規格嗎？'],
      9:['When assembling business travel kits, does your team approve the umbrella factory directly or buy through a local wholesaler?','組裝商旅禮盒時，是由貴公司直接核准傘廠，還是向本地批發商拿貨？'],
    },
  },
  flaskMarket,
  toolsMarket,
]
export const channels = {
  trade:['Dealer network','經銷網'], hotel:['Hotel projects','飯店專案'], online:['Online store','網路商店'],
  workshop:['Local workshop','在地工坊'], catalog:['Trade catalogue','批發目錄'], studio:['Design studio','設計工作室'],
}
const sources = {
  catalogue:['Product catalogue','產品目錄'], association:['Trade directory','同業名錄'],
  shop:['Store listing','商店頁面'], fair:['Exhibitor list','展商清單'],
}
const observations = [
  ['A dealer catalogue lists bulk pack sizes. A trade directory also lists the distribution network.','經銷型錄列出批量包裝規格，同業名錄也列出經銷網。'],
  ['An exhibitor profile mentions hotel supply. It does not list purchasing terms.','展商簡介提到飯店供貨，未列採購條件。'],
  ['The wholesale catalogue lists imported ranges. The exhibitor profile lists a sourcing desk.','批發目錄列出進口系列，展商簡介列有採購窗口。'],
  ['The shop lists single items at retail prices. No wholesale terms are shown.','商店按件標零售價，未列批發條件。'],
  ['The exhibitor lists in-house production only. No external sourcing is documented.','展商只列自製品，對外採購方式不明。'],
  null,
  ['A trade listing mentions wholesale supply in a related category. No current catalogue is attached.','同業名錄有相鄰品類的批發資料，缺少現行型錄。'],
  ['The exhibitor lists tile design services.','展商提供磁磚設計服務。'],
  ['A private-label catalogue lists multiple sizes but does not identify the factory.','自有品牌型錄列出多種尺寸，未標明製造廠。'],
  ['The exhibitor lists hotel fit-outs. The party responsible for procurement is unclear.','展商列有飯店裝修案，採購權責不明。'],
]
// type, staff band, channel, sourcing signal, business inbox, evidence, range
const profiles = [
  ['distributor',1,'trade',1,'buying',['catalogue','association'],'core'],
  ['distributor',2,'hotel',0.6,'projects',['fair'],'core'],
  ['importer',1,'catalog',1,'imports',['catalogue','fair'],'core'],
  ['retailer',0,'online',0.2,'shop',['shop'],'core'],
  ['manufacturer',0,'workshop',0,null,['fair'],'related'],
  [null,null,null,null,null,[],null],
  ['wholesaler',1,'catalog',0.6,null,['association'],'related'],
  ['other',0,'studio',0,null,['fair'],'unrelated'],
  ['brand',1,'online',0.6,'sourcing',['catalogue'],'core'],
  ['contractor',0,'hotel',0.6,null,['fair'],'core'],
]
export const scenarioBuyers = {sg:'sg0',ae:'pack-ae0',audit:'pack-ae0'}
const records = markets.filter(m=>m.id!=='jp'&&m.id!=='tools-us').flatMap(m => {
  const rows = profiles.map(([type,size,channel,signal,inbox,refs,range],i) => {
    const id = m.id + i
    const domain = m.names[i].toLowerCase().replaceAll(' ','') + '.example'
    const categories = range === 'core' ? [m.product,m.niche] :
      range === 'related' ? [m.adjacent] : range ? [['Ceramic tiles','磁磚']] : []
    return {
      id, name:m.names[i], domain:range ? domain : null, country:m.country, aliases:m.aliases,
      categories, type, observation:m.notes?.[i] ?? observations[i], size:sizes[size] ?? null, channel:channel==='hotel' && m.giftChannel ? m.giftChannel : channels[channel], signal,
      // Directory keywords can retrieve a lead even when its product line is unconfirmed.
      core:range==='core', tags:range === 'unrelated' ? [] : [...m.product,...m.synonyms],
      contact:inbox ? inbox+'@'+domain : null, entry:m.entries?.[i] ?? m.entry,
      evidence:refs.map(key=>({label:sources[key], ref:domain+'/'+key})),
    }
  })
  return [...rows,{ ...rows[0], id:m.id+'-duplicate', domain:'www.'+rows[0].domain }]
})

const pack = markets.find(m=>m.id==='sg')
const emirates = markets.find(m=>m.id==='ae')
records.push({
  id:scenarioBuyers.ae, name:'Creek Parcel', domain:'creekparcel.example',
  country:emirates.country, aliases:emirates.aliases, type:'distributor', size:null,
  categories:[pack.product,pack.niche], tags:[...pack.product,...pack.synonyms],
  core:true, channel:['Custom sourcing','目錄外採購'], signal:0.6, contact:null,
  observation:['The sample catalogue invites custom backpack enquiries. The factory buyer is not identified.','示範型錄接受目錄外背包詢價，誰向工廠下單仍待核。'],
  entry:['Identify who can approve a new factory and samples before discussing a trial.','先確認誰能引進新工廠、誰能批樣，再談試單。'],
  evidence:[{label:sources.catalogue,ref:'creekparcel.example/catalogue'}],
})

const pet = markets.find(m=>m.id==='jp')
// Synthetic demo inboxes (.example) and paired source records for Japan collapsible pet bowl routes.
const petMeta = {
  pet0: { inbox: 'buying', refs: ['shop', 'association'] },
  pet1: { inbox: 'merchandising', refs: ['catalogue', 'association'] },
  pet2: { inbox: 'shop', refs: ['shop'] },
  pet3: { inbox: 'imports', refs: ['catalogue', 'fair'] },
  pet4: { inbox: 'wholesale', refs: ['catalogue', 'association'] },
  pet5: { inbox: 'sourcing', refs: ['catalogue'] },
  pet6: { inbox: null, refs: ['catalogue', 'fair'] },
  pet7: { inbox: null, refs: ['shop'] },
  pet8: { inbox: null, refs: ['shop'] },
}
for(const {buyer:id,company:name,type,title:channel,observation,next:entry,use} of petRoutes){
  const domain=name.toLowerCase().replaceAll(' ','')+'.example'
  const meta=petMeta[id] ?? { inbox: null, refs: ['catalogue'] }
  records.push({id,name,domain,type,channel,observation,entry,use,country:pet.country,aliases:pet.aliases,
    categories:[pet.product],tags:[...pet.product,...pet.synonyms],core:true,size:null,
    signal:0.6,contact:meta.inbox ? meta.inbox+'@'+domain : null,
    evidence:meta.refs.map(key=>({label:sources[key],ref:domain+'/'+key}))})
}

records.push(...toolsRecords)

export const norm = s => String(s ?? '').normalize('NFKC').trim().toLowerCase()
const terms = s => norm(s).split(/[,，、;；/]+/).map(norm).filter(Boolean)
const includes = (fields,term) => fields.some(f=>norm(f).includes(term))
export function productMatch(row,product) {
  const keys = terms(product)
  if (!keys.length) return false
  if (keys.some(k=>includes(row.categories.flat(),k))) return 'direct'
  if (!keys.some(k=>includes(row.tags,k))) return false
  if (!row.categories.length) return 'unknown'
  return row.core ? 'direct' : 'related'
}

export function matches(row,q) {
  const fields = [row.name,row.domain,row.type,...(types[row.type] ?? []),...row.categories.flat(),...row.tags,...(row.channel ?? [])]
  return productMatch(row,q.product) &&
    (!norm(q.country) || [...row.country,...row.aliases].some(c=>norm(c)===norm(q.country))) &&
    (!q.size || row.size===q.size) && (!q.strict || !q.type || q.type===row.type) &&
    !terms(q.exclude).some(k=>includes(fields,k)) && terms(q.extra).every(k=>includes(fields,k))
}

// Independent async ports. Search returns opaque IDs. Resolve only matching candidates.
const byId = new Map(records.map(row=>[row.id,row]))
export const hasCompany = id => byId.has(id) && !id.endsWith('-duplicate')
export const mock = {
  search: { async find(query) { return records.filter(r=>matches(r,query)).map(r=>r.id) } },
  enrichment: { async company(id) {
    const {contact,evidence,...profile} = byId.get(id)
    return profile
  }},
  contacts: { async business(id) { return byId.get(id).contact } },
  evidence: { async sources(id) { return byId.get(id).evidence } },
}
