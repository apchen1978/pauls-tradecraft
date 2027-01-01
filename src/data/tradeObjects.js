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


// Buyer line, opening and follow-up, with parallel translations.
export const conversations = {
  de:[
    "Another supplier is 10% cheaper. Can you match that?", "另一家便宜一成，你們能跟嗎？",
    "Could we compare the two quotes first?", "我們可以先比較兩份報價嗎？",
    "Before we discuss a discount, could we check whether both quotes include the same fabric and freight terms, and the same wash test?", "談折扣前，能先確認兩份報價的布料、運費條件和洗滌測試方法相同嗎？"
  ],
  uk:[
    "Can the bags and umbrellas be on site by day 50?", "背包和雨傘能在第 50 天送到會場嗎？",
    "Do you need them at the venue or ready for collection?", "您指的是送到會場，還是備好待取？",
    "Could you sign off on the umbrella first? I’ll check transit time before we commit to a delivery date.", "能先簽核雨傘嗎？我會先核對運送時間，再承諾到貨日。"
  ],
  ae:[
    "Send all six books on our courier account, please.", "六本都寄來吧，快遞用我們的帳號。",
    "Which two patterns made the designer’s shortlist?", "設計師初選了哪兩款花紋？",
    "Could we start with digital proofs of all six? Who signs off on the final wallcovering order?", "可以先看六款電子樣嗎？最後由誰簽核壁紙訂單？"
  ],
  us:[
    "Could you send replacement wheels straight to our customers at no charge?", "替換輪能免費直接寄給顧客嗎？",
    "Could you send a photo of the wheel mount first?", "能先拍一張輪座給我嗎？",
    "If we cover the parts, could your service centre handle local delivery from a shared stock of spares?", "如果零件由我們負擔，貴司維修中心能先備一批，再負責當地配送嗎？"
  ],
  sg:[
    "You can print fifty. Why can’t you change the pocket on a hundred?", "五十只就能印，怎麼一百只還不能改內袋？",
    "Would a removable sleeve work for your team?", "可拆的保護套適合你們嗎？",
    "Printing uses finished bags. A new pocket means cutting fresh panels. Could we test a sleeve with your tablet first?", "加印用的是成品，改袋得重新裁片。能先用您的平板試裝保護套嗎？"
  ],
  jp:[
    "We’ll take 300 in three colours. Can we reorder just the blue?", "首批三百件、三色。補貨能只補藍色嗎？",
    "How many blue bowls would you want next time?", "下次藍色大概想補幾件？",
    "Could we launch with two colours at 150 each while I check the minimum for a blue-only reorder?", "首批能先做兩色各一百五十件嗎？我再查單補藍色的起訂量。"
  ],
  au:[
    "We expect to sell 1,200 this year. Can we get that price on the first 300?", "我們估計全年能賣一千二百支，首批三百支能用全年價嗎？",
    "How many lids can you commit to today?", "今天能確認承購幾個瓶蓋？",
    "If you change your brand colour, would you cover the unused lids at cost? We could also start with a stock colour.", "若更換品牌色，能按成本承購餘蓋嗎？首批也可以用現貨色。"
  ],
  "tools-us":[
    "Can you hold the delivered price through the quarter?", "含稅到貨價能維持到季底嗎？",
    "When can you confirm the order?", "您何時能確認訂單？",
    "Could we set a shorter quote window and agree on a price review if the duty rate changes?", "能縮短報價有效期，並約定稅率變動時重議價格嗎？"
  ]
};

// Gallery id, scene selector and paired captions. The music opens on request only.
export const stories = {
  de:["adagio",[
    ["room01-taipei-window-101","日落","Sunset","夕光沿著沙發走了半圈。剛才算的是布的長度，坐下來才發現，窗簾還決定一天能留多久。","Sunlight travels halfway round the sofa. We measured the cloth in centimetres. From this seat, it measures what’s left of the day."],
    ["room01-taipei-blue-hour-20261229","入夜","Evening","窗外的 101 亮了。剛才望向遠方的眼睛，這時被一盞立燈帶回沙發。","Taipei 101 lights up. A floor lamp brings the eye back from the skyline to the sofa."]
  ]],
  uk:["rain-at-the-shikumen",[
    ["london-rain","倫敦","London","倫敦的雨留在玻璃上。收好的深藍傘，像一句還沒說出口的邀約。","Rain beads on London glass. The folded navy umbrella waits like an invitation still unspoken."],
    ["ws-seoul","首爾","Seoul","在益善洞，傘面是透明的。抬頭看雨，也看見窗裡那一小方暖色。","In Ikseon-dong, a clear canopy lets the rain and a square of amber light share the sky."],
    ["ws-yellow-umbrella","紐奧良","New Orleans","畫裡的街道終於有人了。一把黃傘，剛好把兩個背影框在一起。","The painted street finally has company. A yellow umbrella frames two figures walking away."]
  ]],
  ae:["golden-tide",[
    ["golden-frond","紙面","Paper","金葉繞過紙卷，在背光處淡下去。一本小樣冊裡，這段轉折很容易被攤平。","A gold vein fades as it curls away from the light. A flat swatch book can hide that turn."],
    ["ws-souk","市集","Souk","杜拜老市集裡，藍綠布上的金線忽明忽暗。替房間挑花色時，記得帶它走到光下。","Gold thread flickers on teal cloth in a Dubai arcade. Take a pattern out into the light before you choose it for a room."]
  ]],
  us:["lights-at-the-landing",[
    ["flight-tag","候機","Departure","紅色箱子掛著一架小飛機。行李轉盤上，先認出自己的，往往就是這點多餘的裝飾。","A tiny plane hangs from a red case. At baggage claim, that little flourish is how you know it’s yours."],
    ["ws-tokyo","相認","Arrival","新宿的人潮裡，電話還沒掛就看見一隻揮動的手。那是另一種行李吊牌。","In Shinjuku you spot a waving hand before you hang up. Another small sign that tells you where you belong."]
  ]],
  sg:["first-train",[
    ["first-departure","出門","Packed","琥珀色背包只露出一小截粉紅傘。出門前，已經替午後那場雨留了位置。","A dash of pink peeks from an amber backpack. Someone made room for the afternoon rain."],
    ["ws-joochiat","如切","Joo Chiat","走到如切，粉紅從袋口跑到了整排店屋上。薄荷綠的窗扇，一扇一扇打著拍子。","In Joo Chiat, pink spills out of the pocket and across the shophouses. Mint shutters keep time."]
  ]],
  jp:["morning-pour",[
    ["sky-blue-pause","喝水","Water","碗口盛著一小片天。散步的人停下來，等牽繩另一端的朋友慢慢喝完。","A scrap of sky sits in the bowl. The walker waits for the friend at the other end of the leash."],
    ["ws-daikanyama","樹蔭","Shade","代官山的窗紗上，樹影輕輕晃。多停一會兒，才知道路邊的光也有花紋。","Tree shadows brush a curtain in Daikanyama. Stay a little longer and even the light has a pattern."]
  ]],
  au:["bay-area-afternoon",[
    ["ws-sydney","渡輪","Ferry","想像把保溫瓶放在渡輪的木椅旁。海風涼，杯裡的咖啡還是早上的溫度。","Imagine a flask beside the wooden ferry seat. The breeze is cool. Inside, the coffee still holds the morning."],
    ["ws-bondi","邦迪","Bondi","沿著砂岩走到邦迪。要替這趟路挑一個瓶蓋的顏色，你會取岩壁的金，還是浪尖的白？","Follow the sandstone to Bondi. For the lid, would you borrow the gold of the cliff or the white of the breaking wave?"]
  ]],
  "tools-us":["lights-at-the-landing",[
    ["imagined-harbor","帆船","Sails","帆船靠岸，工人和機器人各托著木箱的一端。先看兩雙手，再看天上的飛行車。","A sailing ship docks. A worker and a robot share the weight of a crate. Look at their hands before you look up at the flying car."],
    ["modern-harbor","貨輪","Cargo","帆船換成貨櫃船，木箱還在。隔了幾個世紀，工具仍得讓人穩穩托住手裡的重量。","A container ship takes the place of sail. The crate remains. Centuries apart, a good tool still has to carry its share of the load."]
  ]]
};