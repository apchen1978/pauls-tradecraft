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

const titles={
  de:["光的尺度","慢板","Adagio"],
  uk:["三座城市的雨","雨落石庫門","Rain at the Shikumen"],
  ae:["金葉與市集","金色潮汐","Golden Tide"],
  us:["出發與重逢","渡口的燈","Lights at the Landing"],
  sg:["背包裡的街景","雨霽首班車","First Train After Rain"],
  jp:["散步時，停一會兒","早安咖啡","Morning Pour"],
  au:["沿岸的顏色","灣區晴日","West Coast Sun"],
  "tools-us":["一只木箱的重量","渡口的燈","Lights at the Landing"]
}
export function artImage(key){
  const small=["ws-souk","ws-joochiat","ws-daikanyama","ws-bondi"].includes(key)?"":"-mobile"
  return "/gallery/assets/"+key+small+".webp"+(key.endsWith("-harbor")?"?v=2":"")
}
export function storyLinks(obj,zh){
  const lang=zh?"zh":"en"
  const [track,frames]=stories[obj.id]
  const [title,song,enSong]=titles[obj.id]
  const base="/?lang="+lang+"&object="+obj.id
  return {
    title:zh?title:obj.title,song:zh?song:enSong,
    story:base+"&lens=art#signature-story",
    home:base+"#signature-story",
    music:"/music-lounge/?lang="+lang+"#"+track,
    image:artImage(frames.at(-1)[0])
  }
}