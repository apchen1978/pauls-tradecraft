export {objects,initial,study} from "../../public/prototype/trade-radar/negotiation/table-model.js";
// Buyer line, opening and follow-up, with parallel translations.
export const conversations = {
  de:[
    "Another supplier is 10% cheaper. Can you match that?", "另一家便宜一成，你們能跟嗎？",
    "Could we compare the two quotes and check the wash tests first?", "能先比較兩份報價，核對洗滌測試嗎？",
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