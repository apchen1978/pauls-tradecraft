// Independent, bounded studies. Published Radar examples are the reference for parity tests.
export const objects = [
  ["de","curtain","窗簾","Curtains","德國","Germany","The Measure of Light","Jens Albrecht","albrecht"],
  ["uk","umbrella","雨傘","Umbrella","英國","UK","Rain in Three Cities","Eleanor Shaw","shaw"],
  ["ae","wallpaper","壁紙","Wallpaper","阿聯","UAE","Beyond the Wall","Layla Haddad","haddad"],
  ["us","carryon","行李箱","Luggage","美國","US","The Next Flight","Ray Coleman","coleman"],
  ["sg","backpack","背包","Backpack","新加坡","Singapore","What We Carry","Marcus Tan","tan"],
  ["jp","bowl","水碗","Pet bowl","日本","Japan","A Little More Care","Haruka Sato","sato"],
  ["au","flask","保溫瓶","Bottle","澳洲","Australia","The Colour of a Promise","Mia Lawson","lawson"],
  ["tools-us","tools","五金","Tools","美國","US","Made to Last","Dave Miller","miller"],
].map(([id,photo,zh,en,region,market,title,buyer,face])=>({id,photo,zh,en,region,market,title,buyer,face}));

// Each selector stores an index. Language changes never change the underlying assumptions.
export const initial = {de:[0,1],uk:[0,0],ae:[2,0],us:[1,0],sg:[0,1],jp:[0,1],au:[0,0],"tools-us":[0,1]};

export function study(id,[a,b],t){
  const usd=n=>"US$"+n;
  switch(id){
    case "de":{
      const length=Number(([270,279][a]*(1-[1,3,5][b]/100)).toFixed(2));
      const delta=Number(Math.abs(length-270).toFixed(2));
      return {
        title:t("洗過一次，還夠長嗎？","Will it still fit after washing?"),
        intro:t("買家要洗後 270 ± 2 公分。試換裁長。","Target after washing: 270 ± 2 cm."),
        fields:[[t("裁長","Cut"),["270 cm","279 cm"]],[t("縮率","Shrinkage"),["1%","3%","5%"]]],
        metric:length+" cm",note:delta<=2?t("估算在允收範圍內。先整片試洗，確認烘乾方式再裁大貨。","Within tolerance on paper. Verify the drying cycle on a full panel before cutting the rest."):t("比目標"+(length<270?"短 ":"長 ")+delta+" 公分，超出允收範圍。先調整裁長。",delta+" cm "+(length<270?"shorter":"longer")+" than the target. Outside tolerance. Adjust the cut.")
      };
    }
    case "uk":{
      const ready=Math.max(45+(a===0?7:0),30+(a===1?7:0))+2+[0,4][b];
      return {
        title:t("四天，能從哪裡拿回來？","Where can we win back four days?"),
        intro:t("傘要 45 天，包要 30 天。兩廠隔週簽樣，合包另加 2 天，目標第 50 天出貨。","Umbrellas take 45 days, bags 30. Approvals are a week apart. Allow two days to pack for dispatch by day 50."),
        fields:[[t("先簽","First"),t(["背包","雨傘"],["Bag","Umbrella"])],[t("複驗","Recheck"),t(["不加驗","加 4 天"],["None","+4 days"])]],
        metric:t("第 "+ready+" 天備妥","Ready on day "+ready),
        note:(ready>50?t("晚 "+(ready-50)+" 天。","Late by "+(ready-50)+" days. "):t("餘 "+(50-ready)+" 天。",(50-ready)+" days to spare. "))+t("長工序先開，能省七天。到場時間還要另算運輸。","Start the longer job first to save seven days. Transit to the event is extra.")
      };
    }
    case "ae":{
      const n=[0,2,6][a],cost=n*18;
      return {
        title:t("對方付運費，六本都寄嗎？","They pay freight. Send all six?"),
        intro:t("每本樣冊 18 美元，我方單案額度 50 美元。快遞費由買方負擔。","Books cost US$18 each. Our sample allowance is US$50. The buyer covers freight."),
        fields:[[t("樣冊","Books"),t(["電子版","2 本","6 本"],["Digital","2","6"])],[t("窗口","Contact"),t(["設計選材","採購簽核"],["Designer","Purchaser"])]],
        metric:usd(cost),note:(cost>50?t("超額 58 美元，先用電子版縮小選色。","US$58 over. Shortlist colours digitally. "):t("額度內，仍需我方核准。","Within budget. Our sign-off is still needed. "))+ (b?t("有採購權也不代表已下單。","Buying authority is not an order."):t("設計師選花色，誰簽採購單？","The designer picks the pattern. Who signs the order?"))
      };
    }
    case "us":{
      const count=[1,10,20][a],fee=[0,6,10,12][b];
      const direct=count*14,batch=count*(2+fee)+20;
      return {
        title:t("兩美元的輪子，怎麼寄？","How do you ship a $2 wheel kit?"),
        intro:t("每案一組，直寄郵資 12 美元，合寄到倉共 20 美元，另加當地分寄。","One kit per claim. Direct postage is $12 each. Batch freight is $20 plus local dispatch."),
        fields:[[t("案件","Claims"),[1,10,20]],[t("分寄／件","Local / kit"),[0,6,10,12].map(n=>"$"+n)]],
        metric:t("直寄 "+usd(direct)+" · 合寄 "+usd(batch),"Direct "+usd(direct)+" · Batch "+usd(batch)),
        note:(batch===direct?t("兩案打平。","A tie. "):t((batch<direct?"合寄":"直寄")+"省 "+usd(Math.abs(batch-direct))+"。",(batch<direct?"Batch":"Direct")+" saves "+usd(Math.abs(batch-direct))+". "))+t("先核對輪座孔距。兩案都未含工時與退件。","Verify mounting holes first. Labour and returns are excluded.")
      };
    }
    case "sg":{
      const quantity=[50,100,500][a],min=b?500:50,short=Math.max(0,min-quantity);
      return {
        title:t("印標能做 50 只，改口袋呢？","Print 50 bags. Recut the pocket?"),
        intro:t("現貨加印從 50 只起。要改內袋，海外工廠得另開版，起訂 500 只。","Local printing starts at 50. A custom pocket needs a new overseas run of 500."),
        fields:[[t("需求","Units"),[50,100,500]],[t("做法","Route"),t(["現貨加印","改內袋"],["Print stock","Recut pocket"])]],
        metric:short?t("還差 "+short+" 只",short+" units short"):t("達到數量門檻","Minimum met"),
        note:!b?t("印標無法改袋型。先用帶套平板測試拉鍊轉角。","Printing cannot change the pocket. Test the sleeved tablet at the zip corners."):short?t("先問是否接受獨立保護套，再確認打樣費和餘量由誰付。","Would a separate sleeve work? Agree who funds samples and excess units."):t("數量足夠，試裝通過才能確認版型。","Enough units. Check the fit before approving the pattern.")
      };
    }
    case "jp":{
      const mix=[[100,100,100],[150,150],[150,100,50]][a],min=[100,150][b];
      const total=mix.reduce((sum,n)=>sum+Math.max(n,min),0);
      return {
        title:t("訂 300 件，為什麼多做 150 件？","Why make 450 for an order of 300?"),
        intro:t("買方只收 300 件。每個顏色都要單獨達到工廠底量。","The buyer takes only 300. Each shade must meet its own minimum."),
        fields:[[t("配色","Mix"),["100 × 3","150 × 2","150/100/50"]],[t("每色至少","Per colour"),[100,150]]],
        metric:t("生產 "+total+" 件","Make "+total+" bowls"),
        note:total>300?t("多出 "+(total-300)+" 件。誰付庫存？下次只補藍色，能否單色追加？",(total-300)+" extra. Who owns them? Can the next order be blue only?"):t("沒有餘量。仍要確認買方接受配色、工廠允許混色。","No surplus. Verify buyer colour approval and factory mixing terms.")
      };
    }
    case "au":{
      const extra=a?0:700,paid=[0,50,100][b];
      return {
        title:t("換了品牌色，剩下的蓋子誰買？","Who pays for obsolete lids?"),
        intro:t("首批 300 支。專色蓋至少做 1,000 個，每個 US$0.80。只算未用的蓋子。","First run of 300 bottles. A custom colour needs 1,000 lids at $0.80. Count unused lids only."),
        fields:[[t("瓶蓋","Lid"),t(["專色","現貨"],["Custom","Stock"])],[t("已收補償","Paid back"),["0%","50%","100%"]]],
        metric:usd(extra*.8*(1-paid/100)),
        note:a?t("假設現貨蓋可按需領用，沒有餘蓋成本，補償比例不影響結果。","Assumes stock lids can be ordered as needed. No surplus to reimburse."):t("700 個餘蓋的未回收成本。年度預估和代存都不能抵款。","Unrecovered cost of 700 lids. Neither a forecast nor storage counts as payment.")
      };
    }
    case "tools-us":{
      const fx=[32,30.5,29.5][a],share=[0,.5,1][b];
      // Bounded DDP example from Radar. Retain the full TWD cost until final rounding.
      const rate=((28-470.4/fx-1.5-3.8-26.5*.24*share)/28*100).toFixed(2);
      return {
        title:t("鎖價過期，這張單還能接嗎？","What if the currency lock expires?"),
        intro:t("台灣製工具 500 組，DDP 每組 US$28。示範稅率 24%，邊際貢獻底線 15%。","500 Taiwan-made sets at US$28 DDP. Illustrative duty 24%, contribution floor 15%."),
        fields:[["USD/TWD",[32,30.5,29.5]],[t("我方分攤","Our share"),["0%","50%","100%"]]],
        metric:rate+"%",note:(Number(rate)<15?t("低於底線，先重報。","Below the floor. Requote. "):t("達示範底線，仍要核准。","Meets the demo floor. Approval pending. "))+t("每組台幣成本 470.4 元，物流 US$5.30，稅基 US$26.50。","Per set: NT$470.40 costs, US$5.30 logistics, US$26.50 duty base.")
      };
    }
  }
}




// Wire v1 carries two bounded selector indices only. Never accept a quote or approval.
export function validPick(id,k){
  if(!Object.hasOwn(initial,id)||!Array.isArray(k)||k.length!==2)return false;
  const fields=study(id,initial[id],z=>z).fields;
  return [0,1].every(i=>Number.isInteger(k[i])&&k[i]>=0&&k[i]<fields[i][1].length);
}
export const samePick=(x,y)=>x?.[0]===y?.[0]&&x?.[1]===y?.[1];
export function decision(id,k,t){
  if(!validPick(id,k))throw Error("Unknown study");
  const [a,b]=k, trial=study(id,k,t);
  const line=trial.fields.map(([n,vs],i)=>n+" "+vs[k[i]]).join("  ·  ");
  const pair=(zh,en)=>({zh,en});
  let ask,reply,tip;
  switch(id){
    case "de":{
      const len=parseFloat(trial.metric),ok=Math.abs(len-270)<=2;
      ask=ok?pair("試算洗後 "+len+" 公分。哪份成品報告能證明？","You estimate "+len+" cm after washing. Can I see the finished-panel test?"):
        pair("洗完只有這個尺寸，怎麼讓它落在 268 到 272 公分之間？","At "+len+" cm, how would you get back within 268–272 cm?");
      reply=ok?"Could we agree on a drying cycle and test a full panel before release?":"Could we adjust the cut and retest a finished panel before you sign off?";
      tip=t("用 estimate 說明推算，保證前先約定洗法。","Say “estimate” and agree on a wash cycle before offering a guarantee.");break;
    }
    case "uk":{
      const d=(a?47:54)+4*b;
      ask=pair("第 "+d+" 天是到場還是備妥？活動第 50 天開始。","Is day "+d+" for delivery or dispatch? Our event starts on day 50.");
      reply=d>50?"Could we review the sign-off dates before we promise delivery?":"Could we check transit time against the venue deadline before confirming?";
      tip=t("分開說 ready for collection 和 delivered to the venue。","Separate “ready for collection” from “delivered to the venue”.");break;
    }
    case "ae":{
      const scope=["digital proofs","two books","six books"][a];
      ask=pair((b?"採購要看":"設計師想看")+["電子版","兩本","六本"][a]+"。快遞到付就可以嗎？","Our "+(b?"purchasing team":"designer")+" would like "+scope+". Does our courier account cover that?");
      reply=a===2?"Could we shortlist two digitally before seeking sample approval?":"Who will sign off on the patterns and who can place the order?";
      tip=t("分清 specify 和 place an order 的權限。","Distinguish specifying a pattern from placing an order.");break;
    }
    case "us":{
      const n=[1,10,20][a];
      ask=pair(n+" 件維修，最後一段誰寄？","For "+n+" warranty "+(n===1?"claim":"claims")+", who handles the last mile?");
      reply=n*(12-[0,6,10,12][b])>20?"If we ship the kits together, could your depot handle distribution?":"Could we check the wheel mounts before pricing direct delivery?";
      tip=t("用 handle distribution 釐清分寄責任。","Use “handle distribution” to assign the last mile.");break;
    }
    case "sg":{
      const n=[50,100,500][a];
      ask=pair(n+" 只"+(b?"改內袋能做嗎？":"加印後，平板放得下嗎？"),"For "+n+" bags, "+(b?"can you recut the pocket?":"will the printed stock fit our tablets?"));
      reply=b&&n<500?"Could we test a removable sleeve instead of cutting new panels?":"Could we try your tablet with its case before approving the fit?";
      tip=t("先說 fit，再談重新裁片的條件。","Check the fit before discussing a new cut.");break;
    }
    case "jp":{
      ask=pair("首批 "+trial.fields[0][1][a]+"。如果只補藍色呢？","For a "+trial.fields[0][1][a]+" mix, could we reorder just blue?");
      reply=b?"Could we start with two colours at 150 each and confirm the blue reorder separately?":"Could we confirm the minimum per colour for repeat orders in writing?";
      tip=t("把 first run 與 reorder 分開問。","Ask about the first run and reorders separately.");break;
    }
    case "au":
      ask=a?pair("現貨色的交期能快多少？","How much sooner could we get a stock colour?"):pair("如果換品牌色，剩下的瓶蓋能代存嗎？","Could you store the unused lids if our brand colour changes?");
      reply=a?"Could we check stock before confirming a date?":b===2?"Can we document who owns the remaining lids?":"Could we agree in writing who pays for the unused lids and when?";
      tip=t("代存用 store，承購用 buy the balance。","Separate “store” from “buy the balance”.");break;
    case "tools-us":
      ask=pair("你們能負擔 "+b*50+"% 關稅到季底嗎？","Can you cover "+b*50+"% of the duty through quarter-end?");
      reply=parseFloat(trial.metric)<15?"Could we reopen the split and shorten the validity period?":"Could we agree on a review date if duty rates change?";
      tip=t("用 subject to review 保留重議空間，不說內部底線。","Use “subject to review” without revealing your floor.");break;
  }
  return {...trial,line,ask,reply,tip};
}