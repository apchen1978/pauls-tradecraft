// Name, gain, trade-off, disqualifier, evidence and an English rehearsal question.
const lessons={
 ae:[
 ['先做樣板房','先看整面牆接縫','樣板費與簽樣時間','跨批色差未排除','簽樣牆照、卷號及驗收人','Pilot one room','Check a full wall before the rollout','Pilot cost and sign-off time','Lots may differ','Signed wall sample, roll IDs and approver','Could we sign off one room before releasing the remaining rolls?'],
 ['同批預留補卷','降低補卷色差風險','保留量占用現金','後補卷不屬於同染批','染批清單、預留期限與付款人','Reserve matching rolls','Reduce replacement shade risk','Cash tied up in reserve','Reserve is from another lot','Lot register, release date and payer','Would you fund a same-lot reserve with a written release date?'],
 ['分樓層配批','不同批次分區使用','增加標籤及現場管理','連續牆面不可拆批','設計方簽認的分區圖和重貼責任','Zone by floor','Assign different lots to separate areas','More labelling and supervision','A continuous wall crosses zones','Signed zoning plan and rehanging liability','Can the designer approve separate lots on non-adjoining floors?']],
 de:[
 ['先做整片試洗','先找出裁長偏差','小批試縫及洗測成本','烘法不一致或超出公差','同洗程整片報告與量測點','Wash a pilot panel','Catch cutting errors before bulk','Pilot sewing and wash cost','Different dryer or out of tolerance','Full-panel report and measuring points','Can we agree the wash and drying cycle before cutting the full run?'],
 ['預縮再裁','試著縮小尺寸波動','新增處理費與布耗','處理後手感或色澤改變','預縮前後數據與手感簽樣','Preshrink first','Test for less variation','Processing cost and fabric loss','Hand or shade changes','Before/after tests and handle approval','Would you test a preshrunk panel before approving the finish?'],
 ['可調式下襬','給現場修正空間','增加縫製及安裝工時','掛法或重量不同','安裝試掛、調整範圍與工資','Adjustable hem','Leave room for fitting','Extra labour at both ends','Different hanging method or weight','Hanging trial, range and labour rate','Could the installer trial an adjustable hem and quote the labour?']],
 us:[
 ['隨大貨帶輪組','減少國際急寄','預付備件與當地分寄','孔距或左右輪不符','批號、孔距圖及維修試裝','Ship spare kits','Avoid urgent parcels','Upfront kits and local dispatch','Wrong pitch or handedness','Lot, mounting diagram and test fit','Could we ship matched spare kits with the first lot and agree local dispatch costs?'],
 ['當地維修點','縮短客戶等待','保底工資與退件費','服務區域不足','維修價目、覆蓋區和服務期限','Local repair partner','Shorten service time','Minimum labour and returns','Incomplete coverage','Rate card, coverage and service window','Can a local workshop quote labour and returns by service area?'],
 ['共用下一代輪座','減少備料種類','重開模與改版驗證','舊箱不能沿用','新舊相容表、開模費與測試','Common wheel plate','Reduce spare variants','Tooling and qualification','Legacy cases may not fit','Compatibility matrix, tooling and test','Could we test a common plate for the next range while supporting old cases separately?']],
 sg:[
 ['可拆式內袋','保留現成包體','另開內袋樣與固定件','加套後仍卡住拉鍊','帶套實機、淨寬與轉角試裝','Removable insert','Keep the stock shell','Insert sample and fittings','Sleeved device jams at the zip','Sleeved trial, clearance and corners','Could we trial a removable insert with your actual tablet and sleeve?'],
 ['獨立保護套','跳過包體改版','增加配件與包裝費','保護套裝不進主袋','整套尺寸、跌落測試與報價','Separate sleeve','Avoid a shell redesign','Accessory and packing costs','Sleeve exceeds main opening','Full dimensions, drop test and quote','Would a separate sleeve work if we verify the main opening first?'],
 ['配件做品牌識別','縮小客製範圍','印刷面積與品牌感受受限','客戶指定包體印刷','品牌簽樣、印刷位置與交期','Brand the accessory','Narrow the custom scope','Smaller branding area','Branding on the shell is mandatory','Logo approval, location and schedule','Would your brand team approve a printed accessory on the stock model?']],
 jp:[
 ['兩色先行','降低首批餘貨','犧牲第三種顏色','貨架規劃要求三色','逐色採購明細及色號簽認','Launch two colours','Reduce initial surplus','Lose one launch shade','Three colours required for display','Signed colour breakdown and swatches','Would two colours of 150 each work for the first release?'],
 ['分批提貨','先鎖定餘量責任','延長倉儲與收款期','只有預估，沒有承購','最低承購量、提貨日和取消費','Staged releases','Assign surplus liability','Longer storage and collection','Forecast only, no commitment','Signed quantity, call-off dates and cancellation fee','Could you commit to the full run in writing and take delivery in stages?'],
 ['現成色試賣','降低開機量','色彩選擇受限','庫存色未獲接受','現成色卡及單色補產門檻','House colours','Lower the run minimum','Less colour choice','House shades rejected','Approved shade card and reorder minimum','Could we launch with house colours and qualify a custom shade later?'],
 ['併單成型','分攤清模成本','排程受另一張訂單影響','商標或配方不能共用','跨單授權、同料色號及排程','Pool compatible runs','Share changeover cost','Depend on another schedule','Brand or compound restrictions','Pooling permission, resin, shade and slot','Can the mill pool unbranded units without sharing artwork or customer details?']],
 uk:[
 ['兩廠同步簽樣','讓長工序提早開始','買方須同日確認兩份樣品','驗貨重做或簽樣未到','簽樣清單、時間戳與裝盒試裝','Parallel sign-off','Start the long job sooner','Buyer must approve both samples together','Rework or missing approval','Dated sign-offs and a packing trial','Could both samples be signed off together to protect dispatch?'],
 ['先放行無印材料','把備料和印刷拆開','先墊材料，承擔取消風險','圖稿會影響材料規格','可先做工序、金額上限和取消責任','Release blank materials','Separate preparation from printing','Exposure on cancellation','Artwork affects material choice','Approved operations, cap and cancellation liability','Which blank materials can we release under a written cancellation cap?'],
 ['英國在地合包','兩批各自出貨','雙運費、當地人工與驗收','貨到齊後仍錯過活動','兩份物流報價、到倉日和當地工時','Pack in the UK','Dispatch each lot separately','Two freight bills and local handling','Combined arrival misses the event','Two delivery quotes, arrivals and labour','Could your UK partner quote assembly and confirm both receiving windows?']],
 au:[
 ['專色蓋訂金','降低零件墊款','買方先付現金','訂金可退或沒有到帳','付款憑證與取消時抵扣方式','Lid deposit','Reduce upfront financing','Buyer advances cash','Refundable or unpaid deposit','Payment and cancellation credit terms','Would you advance the custom lid cost against a written release plan?'],
 ['年度框架分批提貨','讓產能有排程','預留產能與庫存','未訂最低承購義務','最低承購、分批時程與違約責任','Annual call-offs','Plan capacity','Reserved capacity and stock','No binding minimum','Minimum take, release dates and remedies','What minimum annual take could you commit to in the release schedule?'],
 ['換色結清條款','限制報廢損失','需要明確合約與盤點','口頭補償或責任未簽','餘蓋清冊、買斷金額與付款日','Rebrand buyout','Limit scrappage','Contract and stock count','Verbal promise only','Stock list, buyout and payment date','Who buys the unused lids if the brand colour changes?'],
 ['通用蓋加品牌套環','把品牌風險移到小零件','新增套環費與重簽樣','洗測或裝配失敗','套環報價、洗測與裝配簽樣','Standard lid and sleeve','Move branding to a smaller component','Sleeve cost and approval','Wash or fit failure','Sleeve quote, wash test and approval','Would you approve a standard lid with a replaceable branded sleeve?']],
 'tools-us':[
 ['縮短報價效期','限制鎖價到期風險','買方決策時間縮短','採購簽回晚於成本效期','成本鎖定截止、採購簽回日及費用','Shorten validity','Limit exposure after expiry','Less approval time','Signature after cost expiry','Lock expiry, signature date and fees','Can we align your acceptance date with the cost lock?'],
 ['匯率重議條款','預先界定重報點','可能失去固定售價','匯率基準或日期未約定','匯率來源、定價日與重報公式','FX reset clause','Set a repricing trigger','Less price certainty','No agreed reference or date','Rate source, fixing date and reset formula','Could we agree a rate source and a two-way reset trigger?'],
 ['改談 FOB','重新劃分費用','買方需承接物流與進口作業','買方無法安排進口','同一目的地到岸成本及進口安排','Requote FOB','Redefine cost responsibility','Buyer manages freight and import','Buyer cannot arrange import','Comparable landed costs and importer','Can we compare FOB and DDP at the same delivery point?'],
 ['稅率變動重議','限制意外負擔','條款增加協商時間','沒有約定觸發日或證明','稅則依據、分攤與生效日','Duty reopener','Limit unexpected exposure','More terms to negotiate','No effective date or proof','Classification, split and effective date','Would you reopen pricing against a documented change in duty?']]
}
export const alternatives=(id,t)=>lessons[id].map(a=>{
 const [name,gain,cost,stop,proof]=t(a.slice(0,5),a.slice(5,10))
 return {name,gain,cost,stop,proof,ask:a[10]}
})
