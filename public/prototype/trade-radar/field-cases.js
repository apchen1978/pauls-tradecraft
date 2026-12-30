// Read-only, anonymised extracts. One path represents one operator, not a market average.
// Each offer shows a different way to search. A hypothetical reply never changes the rankings.
export function fieldCases(id,t){
  switch(id){
    case 'tools-us':return {
      country:t('United States','美國'),product:t('Taiwan-made Tools','MIT 五金工具'),
      title:t('One tariff headline, three very different buyers','同一則關稅新聞，三種完全不同的買家'),
      hook:t('A US buyer is moving orders out of mainland China. Does a 50/50 duty split still pay?','美國買家正把訂單轉出中國大陸，關稅對半分攤還接得下嗎？'),
      challenge:t('Who fits SME capacity — and who pays the duty?','誰適合中小廠承接？關稅又該怎麼拆？'),
      lesson:t('China mainland import share is a prospecting clue, not the duty rate for a Made in Taiwan (MIT) product. Keep SME volume caps, Importer of Record and actual HTS 8204.12.00 rates separate before quoting DDP.','買家自中國大陸進口的占比只是轉單開發線索，不是台灣製造（Made in Taiwan，MIT）產品的法定關稅率。報 DDP 前須把年量體上限、進口商身分與 HTS 8204.12.00 實際稅率分開核對。'),
      routes:[
        {
          offer:t('Regional wholesaler','區域批發商'),role:t('Midwest tool distributor','中西部五金批發'),
          search:'US regional hand tool wholesaler 42 piece CR-V socket wrench set distributor',
          title:t('Why a 10-container buyer beats a 68-container giant','為什麼年買 10 櫃的區域批發，比 68 櫃量販更值得先查？'),
          read:t('A regional tool wholesaler lists CR-V mechanic sets and replenishes on a 60-day cycle within SME factory capacity.','區域五金批發型錄列出鉻釩鋼套筒組，年採購約 10 櫃、每 60 天補貨，落在中小廠可承接範圍。'),
          gap:t('Importer of Record, MIT origin documentation and duty split remain unverified.','美國進口商掛名人、台灣製造產地文件與關稅分攤比例仍待核對。'),
          pages:[t('Catalogue lists 42-pc metric/SAE CR-V socket sets in blow-molded cases.','型錄列出吹塑盒裝 42 件公英制鉻釩鋼套筒組。'),t('Trade directory notes regional Midwest distribution with regular restock windows.','同業名錄顯示經營中西部區域批發，具規律補貨節奏。')],
          ask:t('Do you evaluate Taiwan suppliers on FOB Taiwan or DDP US warehouse terms, and who is Importer of Record?','評估台灣供應商時，貴公司以台灣 FOB 還是美國到倉 DDP 比價？進口商由誰掛名？'),
          pivot:t('If FX appreciation pushes 50/50 DDP below 15% contribution, offer FOB Taiwan beside DDP.','若台幣升值讓 50/50 DDP 跌破 15% 紅線，改採台灣 FOB 與附條件 DDP 雙欄報價。'),
          idea:t('Ask whether 304SS fasteners are approved by the same tool buyer after the first socket run succeeds.','首批套筒組跑順後，再探詢 304 不鏽鋼螺絲是否由同一採購窗口核准。')
        },
        {
          offer:t('Pro contractor supply','專業承包商通路'),role:t('Regional contractor distributor','承包商五金經銷'),
          search:'US contractor hardware distributor socket sets stainless fasteners private label',
          title:t('Fast 45-day reorders — one buyer or two?','每 45 天補貨一次：手工具和螺絲是同一位買手嗎？'),
          read:t('A Pacific Northwest pro-contractor supplier carries both socket sets and 304SS fasteners with rapid replenishment.','西北岸專業承包商通路同時經營套筒組與 304 不鏽鋼螺絲，補貨節奏達 45 天。'),
          gap:t('Unclear whether hand tools and fasteners share one onboarding gate and quality spec.','手工具與螺絲是否共用同一新廠審核流程與測試規格尚待確認。'),
          pages:[t('Pro catalogue lists CR-V ratchets alongside passivated 304SS contractor screws.','專業型錄同時列出鉻釩鋼棘輪扳手與 304 不鏽鋼工程螺絲。')],
          ask:t('Does one purchasing manager approve both hand tools and stainless fasteners, and what torque test report is required?','手工具與不鏽鋼扣件是否由同一位採購核准？上架前需要哪一份扭力測試報告？'),
          pivot:t('Prove the 42-pc socket wrench trial first before quoting fasteners with separate AD/CVD checks.','先跑通 42 件套筒組試單；螺絲涉及獨立反傾銷核查，須分案報價。'),
          idea:t('Check whether laser-etched dual metric/SAE markings save their counter staff training time.','確認雙制雷射刻度是否能減少櫃檯人員辨識時間。')
        },
        {
          offer:t('Big-box watch list','大型量販觀察名單'),role:t('National chain (over cap)','全美量販（超量警戒）'),
          search:'US national home improvement retailer private label socket set vendor compliance',
          title:t('68 containers a year sounds exciting — until chargebacks hit','一年 68 櫃看起來很誘人——但中小廠接得住嗎？'),
          read:t('A national retail chain shows high China import share, yet requires ~68 containers/yr and strict vendor compliance terms.','大型連鎖量販雖有高度轉單線索，但年需求約 68 櫃且壓價與扣款條款嚴格。'),
          gap:t('Exceeds the 25-container SME cap; payment terms, penalties and EDI requirements are unverified.','遠超過中小廠 25 櫃上限，且帳期、罰則與系統門檻未核實。'),
          pages:[t('Directory lists nationwide store count and vendor chargeback compliance portal.','名錄顯示全美門市規模與供應商合規扣款條款。')],
          ask:t('Before pitching direct, verify whether a regional consolidator handles Taiwan factory sourcing for this chain.','直接開發前，先核查是否由區域整合商統籌台灣工廠供貨，並交負責人覆核風險。'),
          pivot:t('Keep big-box accounts off the priority outreach list until capacity and cash-flow limits are approved.','在產能與現金流上限獲負責人核准前，不將超量通路列為優先開發對象。'),
          idea:t('Use the Diagnostic Engine to compare 10-container regional margin against 68-container concentration risk.','用實戰診斷引擎對照 10 櫃區域批發的邊際貢獻與 68 櫃過度集中的風險。')
        }
      ]
    }
    case 'au':return {
      country:t('Australia','澳洲'),product:t('Insulated bottle','白馬保溫瓶'),
      title:t('One bottle, two minimums','一支保溫瓶，兩道起訂門檻'),
      hook:t('A 300-bottle trial. Why order 1,000 lids?','先交 300 支，為什麼要做 1,000 個蓋子？'),
      challenge:t('Who owns the remaining 700?','多做的 700 件，算誰的？'),
      lesson:t('An Australian listing sets a 250-unit minimum for a bottle with a custom body colour. Matching the lid requires 1,000. These are sales terms, not a purchase order.','澳洲一款指定瓶身顏色的商品從 250 支起，指定蓋色要 1,000 個。對客接單門檻不能當成工廠訂單。'),
      routes:[
        {
          offer:t('Custom colour','指定色'),role:t('Product sourcing','商品採購'),
          search:'Australia custom vacuum bottle PMS matched lid minimum quantity',
          title:t('Which part carries the minimum?','哪個零件拉高了底量？'),
          read:t('One seller lists a custom body with a choice of stock lids.','供應商讓客戶指定瓶身顏色，再選現貨蓋。'),
          gap:t('A minimum for lids alone does not establish the minimum for finished sets.','指定色蓋的底量，未必要求整瓶同時做完。'),
          pages:[t('The product page lists 250 units and sets a separate 1,000-unit minimum for a matched lid.','商品頁標示最低 250 支，指定蓋色另列 1,000 個起。')],
          ask:t('Will the factory quote the body and lid runs separately?','工廠能把瓶身和蓋子的批量分開報嗎？'),
          pivot:t('If assembly cannot be split, require approval for any extra sets.','若不能分批組裝，整瓶餘貨要另行核准。'),
          idea:t('Ask which part must match the brand colour before discussing price.','先問品牌色一定要落在哪個零件，再談單價。')
        },
        {
          offer:t('Split delivery','分批交貨'),role:t('Programme distributor','專案經銷'),
          search:'Australia corporate merchandise bulk order warehouse dispatch as needed',
          title:t('A warehouse, or a buyer?','有倉庫，就會承購嗎？'),
          read:t('The operator offers vacuum bottles and can store large orders for later delivery.','同一通路列出保溫瓶，也提供大單代存與分批出貨。'),
          gap:t('The service does not identify who owns spare lids.','代存服務沒有說明多做的蓋子歸誰。'),
          pages:[t('The catalogue lists a double-wall vacuum bottle with a screw lid.','型錄列出旋蓋雙層保溫瓶。'),t('The same operator offers stock reports and dispatch on request.','同一業者的服務頁列出庫存報表和按需出貨。')],
          ask:t('Who pays for undrawn stock if the colour changes?','換色時，未提走的庫存由誰付錢？'),
          pivot:t('If the operator only stores stock, trace the party signing the order.','若只代管，沿著訂單找簽約主體。'),
          idea:t('Ask to see a blank stock report. Is there an owner column?','看看空白庫存報表，有沒有貨主欄？')
        },
        {
          offer:t('Stock lid','現貨黑蓋'),role:t('Merchandise agency','禮贈品代理'),
          search:'Australia staff welcome kits promotional merchandise stock overseas bespoke suppliers',
          title:t('Is the quick option already onshore?','交得快，因為貨已經在當地？'),
          read:t('The agency gives different lead times for stock and overseas bespoke orders.','業者把現貨和海外訂製分列不同交期。'),
          gap:t('No model, black lid stock or new supplier approval is confirmed.','未核對型號、黑蓋現貨或新廠資格。'),
          pages:[t('Its FAQ distinguishes 2–3 weeks for stock from 12–15 weeks for overseas bespoke items.','常見問題列出現貨 2 至 3 週，海外訂製可能需 12 至 15 週。')],
          ask:t('Who can approve a stock lid and confirm how many are available?','誰可以核准改用現貨蓋、核實可用數量？'),
          pivot:t('If colour matching is mandatory, return to the factory minimum.','若一定要同色，回頭查工廠門檻。'),
          idea:t('Try a stock lid for the launch and reserve a colour match for a confirmed repeat.','首批先提現貨蓋方案，補單落實後再討論同色。')
        }
      ]
    }

    case 'sg':return {
      country:t('Singapore','新加坡'), product:t('Travel backpack','旅行背包'),
      title:t('Who chooses the factory?','誰在決定用哪家工廠？'),
      hook:t('A logo on 50 bags. An order for 50 bags?','能印 50 個背包，就會向你買 50 個嗎？'),
      challenge:t('Print run or production run?','加印量，還是生產量？'),
      lesson:t('A supplier quotes 50 for printing on stock and 500 for a design outside its range. The same website gives both answers. Neither is an order for your bag.','同一家禮贈品商，庫存加印從 50 件起，目錄外全訂製從 500 件起。兩個數字都是對客條件，你的版型要另問。'),
      routes:[
        {
          offer:t('Print on stock','現貨加印'),role:t('Gift supplier','禮贈品商'),
          search:'Singapore corporate gifts backpacks ready stock logo printing custom MOQ',
          title:t('Which bag is already in the warehouse?','標誌還沒印，包在哪裡？'),
          read:t('The supplier quotes a small run for branding goods already in stock.','禮贈品商接受小量加印，用的可能是倉庫裡已有的包。'),
          gap:t('A short printing lead time tells us nothing about a new factory order.','本地印刷交期短，看不出換一家工廠要等多久。'),
          pages:[t('The gift supplier quotes a 50-unit minimum for personalising ready stock.','常見問題列出現貨加印 50 件起。'),t('It separately quotes 500 units for fully custom gifts outside the catalogue.','同一頁另列目錄外全訂製 500 件起。')],
          ask:t('When a style sells out, who decides where to reorder the unbranded bags?','這款賣完時，誰決定下一批空白包向哪裡補貨？'),
          pivot:t('If it only prints, ask who supplies the blank bags. Hold off on samples.','若只接印刷，先問空白包由誰供應，暫緩寄樣。'),
          idea:t('Follow the bag one step back from the printing press.','從印刷機往前追一步。誰得先備好這批包？')
        },
        {
          offer:t('Existing design','既有版型'),role:t('Sourcing partner','採購整合商'),
          search:'Singapore corporate backpacks sourcing partner supplier selection samples Asia',
          title:t('Whose pattern is it?','現有版型，是誰的版型？'),
          read:t('A bag specialist coordinates factory selection and sampling in Asia. Selected styles start at small quantities.','業者協調亞洲選廠與打樣，部分既有款可小量加標。'),
          gap:t('Its current range does not include every pattern a new supplier can offer.','對方的既有款，未必包含新工廠手上的版型。'),
          pages:[t('Its corporate page distinguishes existing styles from custom development.','企業訂製頁分開介紹既有款與全新開發。'),t('Its sourcing page describes supplier selection, production and quality checks.','採購頁說明選廠、量產與品質管理分工。')],
          ask:t('Would you review an existing pattern from a new factory? Who approves the first sample?','願意看新工廠的成熟版型嗎？第一個樣品由誰核准？'),
          pivot:t('If the factory list is closed, ask when supplier reviews reopen.','若只用既有工廠，先問下一次供應商評選時間。'),
          idea:t('Which step in development could a proven pattern save?','成熟版型能替買手少走哪一步？拿什麼證明？')
        },
        {
          offer:t('Welcome kit','入職套組'),role:t('Corporate kit vendor','企業套組商'),
          search:'Singapore employee welcome kit laptop backpack sling pouch manufacturer',
          title:t('Does the whole kit come from one factory?','一套三件，會交給同一家廠嗎？'),
          read:t('A catalogue pairs a laptop backpack with a sling and pouch. The vendor also describes its own factory.','型錄把筆電包、斜背包和小袋配成一套。業者也提到自有工廠。'),
          gap:t('It may be a competitor. There is no evidence that it outsources the backpack.','它也可能是同行。尚未看到背包外購的證據。'),
          pages:[t('The listing gives a minimum for the complete set.','商品頁列出整套起訂量。'),t('The company describes in-house manufacturing and local stock.','公司頁提到自有生產與本地庫存。')],
          ask:t('Which pieces do you source externally when a new team joins?','新員工報到禮裡，哪幾件會向外部採購？'),
          pivot:t('If it makes every component, leave it off the finished-bag list.','若整套自製，先移出成品背包名單。'),
          idea:t('What if a single accessory is the better first order?','如果最容易合作的是其中一個配件呢？')
        }
      ]
    }
    case 'uk':return {
      country:t('United Kingdom','英國'),product:t('Folding umbrella','商務折疊傘'),
      title:t('A gift with a deadline.','一把傘，兩張日曆。'),
      hook:t('The event is in six weeks. Where is the umbrella today?','六週後就要送禮。今天，傘在哪裡？'),
      challenge:t('Can it arrive in six weeks?','六週交得出來嗎？'),
      lesson:t('One UK importer quotes 12–14 weeks by sea for special orders. A six-week event is a scenario. Check local stock before considering express freight.','一家英國進口商列出的特殊訂單海運交期約 12 至 14 週。若假設六週後辦活動，先查本地庫存，再談是否值得空運。'),
      routes:[
        {
          offer:t('Event stock','活動現貨'),role:t('Promotional distributor','促銷品商'),
          search:'UK promotional folding umbrellas branding origination quantity breaks',
          title:t('Is the price for the umbrella or the logo?','報價裡，哪一筆是印刷費？'),
          read:t('A promotional supplier shows price breaks for folding umbrellas and a separate branding setup fee.','促銷品商列出多個數量級距，另外列出印刷設定費。'),
          gap:t('A sales price does not reveal what the supplier pays an umbrella factory.','對客售價看不出整傘採購成本，也不能證明當地有貨。'),
          pages:[t('The catalogue separates quantity pricing and branding setup.','型錄把數量單價與印刷設定費分列。')],
          ask:t('Which colours are already in the UK, and who buys the next batch?','哪些顏色已經在英國？下一批由誰補貨？'),
          pivot:t('If only printing is local, verify the inbound date before discussing delivery.','若只有加印在當地，先核對到倉日再談交期。'),
          idea:t('Start with the event date and work back to artwork approval.','從活動日倒推，最晚哪天要確認印稿？')
        },
        {
          offer:t('New build','整把新做'),role:t('Umbrella importer','整傘進口商'),
          search:'UK corporate umbrellas special import orders frame handle partner factories',
          title:t('Can a supplier enter through one component?','整把傘進不去，傘柄呢？'),
          read:t('An importer describes two partner factories, one for frames and handles and another for finished umbrellas.','一家進口商把傘骨與傘柄、成傘與印刷交給兩家合作工廠。'),
          gap:t('An established supply chain may leave little room for a new factory.','已有供應鏈，是否評估新廠仍待查。'),
          pages:[t('Its special-order page lists 250 units as the viable import minimum.','特殊訂單頁列出可行的進口起點為 250 把。'),t('It describes importing and branding promotional umbrellas.','企業頁自述承接促銷傘進口及加標。')],
          ask:t('Would you review a new frame separately, or only as a finished umbrella?','傘骨可以單獨送審，還是只能以整傘提案？'),
          pivot:t('If new components require a full test cycle, ask who funds it.','若換零件要整套重測，先問測試費由誰承擔。'),
          idea:t('Would a smaller folded length matter more than another colour?','讓傘收起來再短一點，會不會比多一個顏色更有價值？')
        },
        {
          offer:t('Bag pairing','包傘搭配'),role:t('Accessories brand','配件品牌'),
          search:'UK umbrella brand bags bundles compact umbrellas wholesale',
          title:t('One gift. One approval?','做成一份禮，就只要一個人點頭？'),
          read:t('A brand sells umbrellas and bags, with bundles in its catalogue.','品牌同時販售傘和包，型錄也有套組。'),
          gap:t('This does not establish a laptop bag set or shared purchasing authority.','未確認已有筆電包配傘套組，也看不出是否由同一人採購。'),
          pages:[t('The site lists bag and umbrella ranges.','官網有傘類與包款分類。'),t('The wholesale page is for shops buying the brand’s goods.','批發頁面向進貨的店家，並非徵求工廠。')],
          ask:t('Who would sign off the folded length and fit in the side pocket?','折傘長度和背包側袋的配合，由哪個品類負責驗收？'),
          pivot:t('If teams buy separately, check both approval dates before quoting a kit.','若分開採購，先對齊兩邊批樣日再報整套價格。'),
          idea:t('A wet umbrella goes back into the bag. What needs to change?','濕傘放回包裡，誰要替筆電隔水？')
        }
      ]
    }
    case 'ae':return {
      country:t('UAE','阿聯'),product:t('Wallpaper','壁紙'),
      title:t('Start with the roll.','從一卷壁紙開始。'),
      hook:t('Wrong width. Wrong buyer?','卷寬不一樣，就要劃掉這家嗎？'),
      challenge:t('Two directories. One mistake.','兩份名錄，怎麼會一起看錯？'),
      lesson:t('Two dealer lists pointed to the same network for plaster panels. Check the original maker and a product sold by the roll before counting a wallpaper lead.','兩份名錄追到同一體系，原廠做的是石膏牆板。先核對原廠與按卷銷售的商品，再決定是否值得追。'),
      routes:[
        {
          offer:t('Retail shelves','零售上架'),role:t('Home retailer','家居零售商'),
          search:'UAE home furniture wallpaper per roll country of origin',
          title:t('Why look in a furniture store?','找壁紙，為什麼從家具店下手？'),
          read:t('A home retailer lists several Belgian wallpapers by the roll. Its product pages show both width and origin.','一家家居通路按卷販售多款比利時壁紙，商品頁列了卷寬和產地。'),
          gap:t('Imported goods can come from a local agent. Check who imports.','貨從海外來，也可能經過當地代理。直接進口權待查。'),
          pages:[t('The retailer operates online and in showrooms.','公司介紹列有網店與展示間。'),t('Two listings give a width of 53 cm and a price per roll.','兩個品項都列出 53 公分卷寬與每卷售價。')],
          ask:t('Who can introduce another width to the range, and who imports it?','如果要引進另一種卷寬，誰決定選品、誰負責進口？'),
          pivot:t('If it buys locally, ask which distributor handles restocking.','若只在當地進貨，轉查負責補貨的代理商。'),
          idea:t('Start at the shelf and trace a replenishment order backwards.','從貨架倒著走。一卷賣完，補貨單會送到誰手上？')
        },
        {
          offer:t('Installation','供貨施工'),role:t('Furnishing installer','軟裝施工商'),
          search:'Dubai Korean wallpaper rolls supplied fitted European wallpaper on request',
          title:t('Who pays for an extra roll?','貼到最後少一卷，誰去補？'),
          read:t('An installer lists supply and installation separately, and orders some designs on request.','業者分列供貨與包施工的價格，部分花色按需訂購。'),
          gap:t('A catalogue cannot tell you which rolls are on hand.','有目錄不代表每款都有同批號現貨。'),
          pages:[t('The catalogue lists Korean and European collections.','目錄分列韓國與歐洲系列。'),t('A Korean roll measures 1.06 by 15.6 metres.','一款韓國卷標示 1.06 × 15.6 公尺。')],
          ask:t('Who reserves matching dye lots and places top-up orders?','誰負責保留同批色號？需要補卷時誰下單？'),
          pivot:t('If the client supplies all materials, trace the nominated vendor.','若材料由業主自備，改查指定供應商。'),
          idea:t('Would holding one matching roll be worth more than a discount?','多留一卷同批號的貨，會不會比折扣更有用？')
        },
        {
          offer:t('Projects','專案指定'),role:t('Design showroom','建材展間'),
          search:'Dubai wallpaper showroom project enquiries wallcovering brand dealer',
          title:t('Does choosing the pattern mean buying it?','選花色的人，也能簽採購單嗎？'),
          read:t('A showroom presents digital wallpapers and takes project enquiries.','展間有數位印製壁紙的品牌專頁，也受理專案詢問。'),
          gap:t('Project influence does not establish a buying mandate for stocked rolls.','能影響指定，不代表會採購常備卷材。'),
          pages:[t('Wallpaper appears among its building materials.','建材品類列出壁紙。'),t('Its featured range includes digitally printed designs.','品牌頁介紹數位印製款式。')],
          ask:t('After a designer selects a finish, which company issues the purchase order?','設計師選定材料後，採購單由哪家公司開？'),
          pivot:t('For murals only, set the roll proposal aside.','若只接訂製壁畫，先放下成品卷提案。'),
          idea:t('A sample book can reach the designer before a quotation reaches procurement.','一本樣本冊和一張報價單，會走到同一個人手裡嗎？')
        }
      ]
    }
    case 'de':return {
      country:t('Germany','德國'),product:t('Blackout curtains','遮光窗簾'),
      title:t('From loom to window.','從一匹布，到一扇窗。'),
      hook:t('Who cuts the fabric before it reaches a German window?','布料裁下去之前，誰決定用哪一匹？'),
      challenge:t('What would a 3% change mean?','縮水 3%，窗邊會差多少？'),
      lesson:t('For a hypothetical 270 cm drop, 3% shrinkage means 8.1 cm. Ask for the wash method, date and measured result. This example is not a test report.','假設簾長 270 公分，洗後縮短 3% 就差 8.1 公分。先拿到洗滌方法、日期和實測結果。這是假設，不是產品測報。'),
      routes:[
        {
          offer:t('Fabric','供應布料'),role:t('Curtain maker','窗簾製造商'),
          search:'Deutschland Gardinen Hersteller eigene Konfektion Stoffe Einkauf',
          title:t('A competitor for curtains. A buyer for fabric?','成品的同行，可能是布料的客戶？'),
          read:t('A specialist supplies finished curtains and runs its own manufacturing facilities.','業者對外供應成品窗簾，企業介紹也列出自有生產據點。'),
          gap:t('Making curtains does not prove it buys fabric externally.','有生產能力，還得確認布料是否外購。'),
          pages:[t('The company describes its own production and service to the specialist trade.','企業介紹說明自有生產與供應專業通路的業務。')],
          ask:t('Which fabrics do you buy in, and who tests a new construction?','哪些布種對外採購？新組織的布樣由誰測試？'),
          pivot:t('If the range is fully integrated, ask about seasonal capacity gaps.','若全程自製，只追問旺季是否需要外援。'),
          idea:t('Follow the sample swatch to the cutting table.','從色卡追到裁床。誰有權換掉其中一款布？')
        },
        {
          offer:t('Ready-made','供應成品'),role:t('Textile wholesaler','家紡批發商'),
          search:'Verdunkelungsgardine Ösen Fertiggardinen Import Großhandel Heimtextilien',
          title:t('Can the curtain go straight onto a rail?','拆開包裝，能直接掛上嗎？'),
          read:t('A home textile supplier lists finished curtains in several sizes and describes the hanging system.','家紡供應商列出多種尺寸的成品簾，也說明了吊掛方式。'),
          gap:t('A finished range gives no evidence of demand for uncut fabric.','成品類目不能證明對方也買布卷。'),
          pages:[t('One product page lists eyelets and a three-layer weave.','商品頁列出打孔吊環與三層織物。'),t('Its store lists curtains and fittings together.','商城同時列出窗簾與配件。')],
          ask:t('Which sizes sell by panel and which by pair? Who approves a trial listing?','哪些尺寸按片賣，哪些成對賣？試上架由誰核准？'),
          pivot:t('If sold in pairs, check the packaging unit before quoting.','若成對銷售，先對齊包裝單位再報價。'),
          idea:t('An order for 200 packs may not mean 200 panels.','一張 200 包的訂單，工廠到底要縫幾片？')
        },
        {
          offer:t('Private label','自有品牌'),role:t('Retail brand','零售品牌'),
          search:'Eigenmarke Verdunkelungsvorhang Marke Herstellung Lieferant',
          title:t('Where is the range approved?','門市能賣，誰能換廠？'),
          read:t('A retailer discloses a factory in China for an own-brand darkening curtain.','零售商在自有品牌遮暗簾的商品頁揭露了中國大陸生產工廠。'),
          gap:t('Origin says nothing about who can approve a supplier change.','產地無法說明哪個部門有權更換供應商。'),
          pages:[t('The product page identifies the brand and producer.','商品頁同時標示品牌與生產者。'),t('The range includes different pack sizes.','品類頁可見不同包裝組合。')],
          ask:t('Who reviews wash results and signs off new suppliers for this range?','誰審洗後尺寸報告？這個系列的新廠由誰核准？'),
          pivot:t('If buying is centralised, go to the category team.','若由總部統採，就轉找總部品類團隊。'),
          idea:t('Which document could help the buyer handle a return?','遇到客人退貨，哪份文件能讓買手回答得出來？')
        }
      ]
    }
    case 'us':return {
      country:t('United States','美國'),product:t('Carry-on luggage','登機箱'),
      title:t('A wheel breaks. Who pays?','輪子壞了，誰出錢？'),
      hook:t('Why start a buyer search on a warranty page?','找登機箱買家，為什麼先讀保固頁？'),
      challenge:t('Can we use a warranty from another market?','別的市場也有保固，能直接引用嗎？'),
      lesson:t('The US product and a regional repair policy may come from the same brand. Confirm the territory, model and service provider before quoting parts or labour.','美國商品頁和別區維修條款可以屬於同一個品牌。先核對地區、型號和服務主體，再談零件、工資與運費。'),
      routes:[
        {
          offer:t('Whole case','整箱供貨'),role:t('Travel brand','旅行品牌'),
          search:'US carry-on spinner manufacturing partners polycarbonate suppliers luggage',
          title:t('What does a manufacturing partner actually make?','合作工廠做的是殼，還是整只箱？'),
          read:t('A travel brand describes manufacturing partners and shell material suppliers.','品牌介紹製造夥伴，也提到箱殼材料供應商。'),
          gap:t('Buying materials does not prove an open brief for finished luggage.','外購材料不能證明正在找整箱供應商。'),
          pages:[t('The product page shows a hard shell and spinner wheels.','商品頁有硬殼與萬向輪。'),t('A separate page discusses manufacturing partners and material suppliers.','另一頁談到製造合作與材料供應。')],
          ask:t('Do you review finished designs or qualify separate component suppliers?','你們評估完整箱款，還是分別認證各零件廠？'),
          pivot:t('If they only source shells, ask for the shell specification first.','若只採購箱殼，先取得箱殼規格，暫緩寄整箱。'),
          idea:t('Which part of your suitcase would still be worth selling on its own?','把整只箱子拆開，哪個部件本身就有競爭力？')
        },
        {
          offer:t('Repair parts','備品維修'),role:t('Luggage distributor','箱包經銷商'),
          search:'USA luggage spinner replacement parts authorized repair center wholesale',
          title:t('Can the shop replace the wheel locally?','輪子壞了，門市能直接換嗎？'),
          read:t('A distributor lists four-wheel carry-ons. A regional service page mentions replacement parts and repairs.','經銷體系有四輪登機箱，另一地區的售後頁也提到零件與維修。'),
          gap:t('The US terms and parts buyer still need verification.','美國適用條款和備品採購人仍待確認。'),
          pages:[t('The product range includes an ABS spinner carry-on.','型錄有 ABS 硬殼四輪登機箱。'),t('The repair reference is from a different market.','找到的維修說明來自另一市場。')],
          ask:t('Who stocks wheels in the US and who covers labour and shipping?','美國的輪組由誰備貨？工資和寄送費用誰負擔？'),
          pivot:t('If a service centre handles repairs, verify its purchasing mandate before quoting.','若由維修中心處理，先確認它有沒有採購權。'),
          idea:t('Could a repair kit avoid shipping the entire case back?','一包維修零件，能否省下整只箱子寄回去的麻煩？')
        },
        {
          offer:t('New design','共同設計'),role:t('Design brand','設計品牌'),
          search:'US luggage designed in carry on made in warranty manufacturing defects',
          title:t('Which team can approve a new wheel?','誰能點頭換一組輪子？'),
          read:t('A design brand publishes where its carry-on is made and names the wheel system.','設計品牌公開登機箱產地與指定輪組。'),
          gap:t('Neither the factory relationship nor the approval process is public.','產地沒有告訴我們誰選廠、誰能換規格。'),
          pages:[t('The site lists a polycarbonate shell and a wheel brake.','官網列出聚碳酸酯外殼及輪組煞車。'),t('Its warranty gives the brand discretion over covered repairs or replacement.','保固條款說明由品牌判定符合條件的維修或更換。')],
          ask:t('Who tests a replacement wheel and signs off a design change?','替代輪組由誰測試？變更設計需要誰簽核？'),
          pivot:t('If the wheel is specified, start with compatibility evidence.','若已指定輪組，先談相容性與測試依據。'),
          idea:t('Would a quieter wheel matter if owners could no longer replace it?','輪子更安靜，卻變得難維修，買手會怎麼取捨？')
        }
      ]
    }
  }
}
