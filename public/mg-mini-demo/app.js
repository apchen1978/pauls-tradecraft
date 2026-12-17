// MG Cozy Desk Pet Studio — zero dependencies, WebP sprites + tabletop toys + synthesized SFX.
(function () {
  "use strict";

  function interleaveRun() {
    var L = ["running-left/00", "running-left/01", "running-left/02", "running-left/03", "running-left/04", "running-left/05", "running-left/06", "running-left/07"];
    var R = ["running-right/00", "running-right/01", "running-right/02", "running-right/03", "running-right/04", "running-right/05", "running-right/06", "running-right/07"];
    var out = [];
    for (var i = 0; i < Math.max(L.length, R.length); i++) {
      if (i < L.length) out.push(L[i]);
      if (i < R.length) out.push(R[i]);
    }
    return out;
  }

  var ASSETS = {
    idle:       { frames: ["idle/00", "idle/01", "idle/02", "idle/03", "idle/04", "idle/05"], delay: 220, loop: true, cls: "" },
    "run-left": { frames: ["running-left/00", "running-left/01", "running-left/02", "running-left/03", "running-left/04", "running-left/05", "running-left/06", "running-left/07"], delay: 85, loop: true, cls: "" },
    "run-right":{ frames: ["running-right/00", "running-right/01", "running-right/02", "running-right/03", "running-right/04", "running-right/05", "running-right/06", "running-right/07"], delay: 85, loop: true, cls: "" },
    wave:       { frames: ["waving/00", "waving/01", "waving/02", "waving/03"], delay: 170, loop: false, cls: "" },
    cute:       { frames: ["cute/00"], delay: 700, loop: true, cls: "" },
    jump:       { frames: ["jumping/00", "jumping/01", "jumping/02", "jumping/03", "jumping/04"], delay: 110, loop: false, cls: "" },
    sleep:      { frames: ["failed/00", "failed/01", "failed/02", "failed/03", "failed/04", "failed/05", "failed/06", "failed/07"], delay: 260, loop: true, cls: "" },
    wake:       { frames: ["waiting/00", "waiting/01", "waiting/02", "waiting/03", "waiting/04", "waiting/05"], delay: 170, loop: false, cls: "" },
    dance:      { frames: interleaveRun(), delay: 85, loop: true, cls: "v2-bob" },
    happy:      { frames: ["jumping/00", "jumping/01", "jumping/02", "jumping/03", "jumping/04"], delay: 110, loop: true, cls: "v2-squash" },
    think:      { frames: ["waiting/00", "waiting/01", "waiting/02", "waiting/03", "waiting/04", "waiting/05"], delay: 280, loop: true, cls: "v2-float" },
    excited:    { frames: ["running/00", "running/01", "running/02", "running/03", "running/04", "running/05"], delay: 55, loop: true, cls: "v2-bob" },
    heart:      { frames: ["heart/00", "heart/01", "heart/02", "heart/03"], delay: 260, loop: true, cls: "v2-float" },
    blush:      { frames: ["blush/00", "blush/01"], delay: 400, loop: true, cls: "v2-squash" },
  };

  var I18N = {
    zh: {
      docTitle: "MG · 暖桌小貓互動空間",
      back: "← 回 Paul's Tradecraft 作品集",
      title: "MG",
      badge: "{n} 姿態 · 桌寵互動",
      lightLabel: "光影",
      capMeta: "即時互動 · 八種光影 · 資料只存在你的瀏覽器",
      capScroll: "丟小魚乾、摸摸、換裝、接小魚乾，都在下面 ↓",
      wardrobeTitle: "衣櫥 · 幫 MG 打扮", wardrobeNote: "坐著的時候會戴上，合照也拍得到",
      wearNone: "不戴", wearBow: "蝴蝶結", wearCrown: "小皇冠", wearFlower: "小花", wearParty: "派對帽",
      gameStart: "接小魚乾 · 15 秒", gameStop: "先停一下", gameAgain: "再玩一次",
      gameIntro: "左右移動 MG（滑鼠、手指或 ← →）接住掉下來的小魚乾，金色的算 3 條。",
      gameBestLine: function (n) { return "最高紀錄：" + n + " 條。左右移動 MG 接小魚乾，金色的算 3 條。"; },
      gameGo: "開始！左右移動接小魚乾 🐟",
      gameHud: function (score, sec) { return "🐟 " + score + " · " + sec + " 秒"; },
      gameEnd: function (score, best, fresh) { return "接到 " + score + " 條！" + (fresh ? "新紀錄 🎉" : "最高 " + best + " 條"); },
      birdSay: "窗外有小鳥！MG 看得好專心 🐦", letterSay: ["今天也謝謝你來看我 💌", "信上寫著：記得喝水喔", "有人說你今天很棒 ✨", "信上畫了一條小魚 🐟"],
      sayWear: { bow: "蝴蝶結好看嗎？轉一圈給你看 🎀", crown: "本喵今天是國王 👑", flower: "耳朵上開了一朵小花 🌼", party: "今天是派對日！🎉", none: "還是素顏最輕鬆～" },
      sub: "摸摸牠、丟小魚乾或毛線球、點桌面任一處叫牠跑過來，也能切換八種書桌光影氛圍。",
      tSunlit: "暖陽木桌", tMatcha: "森林書桌", tRain: "窗邊細雨", tPeach: "蜜桃奶油", tSunset: "黃昏書桌", tLamp: "深夜檯燈", tSnow: "初雪夜", tFirefly: "螢火夏夜",
      moodLabel: "開心指數",
      countFmt: function (n) { return "已互動 " + n + " 次"; },
      autoOn: "自由散步：開", autoOff: "自由散步：關",
      soundOn: "音效：開", soundOff: "音效：關",
      hint: "點 MG 的頭摸摸、搔搔下巴 · 點桌面叫牠跑過來 · 也可以直接拖著走",
      starStart: "陪 MG 找星星", starStop: "先不找了", starAgain: "再找一次",
      starIntro: "書桌上有三顆星，慢慢找。",
      starStep: function (count) { return "找到 " + count + "／3 顆，點下一顆星。"; },
      starName: function (count) { return "點亮第 " + count + " 顆星"; },
      starWin: "三顆都亮了！MG 收到了。",
      musicPlay: "播放桌邊音樂", musicPause: "暫停桌邊音樂",
      musicTrackBund: "十里洋場",
      musicTrackGame: "夜戰",
      musicTrackAdagio: "慢板",
      musicTrackAlley: "午後弄堂",
      musicTrackFirstTrain: "雨霽首班車",
      musicNext: "換一首",
      musicExcerpt: function (name) { return "原創曲 · " + name + "（節錄）"; },
      musicFullTrack: function (name) { return "原創曲 · " + name; },
      musicFull: function (name) { return "在 Music Lounge 聽《" + name + "》"; },
      musicError: "這次沒能播放，再試一次。",
      garageTitle: "逛逛其他輕科技玩具", garageGo: "去看看",
      treat: "丟小魚乾", yarn: "丟毛線球", petMe: "摸摸頭", reset: "抱回中間", wand: "逗貓棒", box: "躲紙箱", laser: "雷射筆", photo: "合照",
      shortcuts: "快捷鍵：T 小魚乾 · Y 毛線球 · F 逗貓棒 · G 紙箱 · R 雷射筆 · P 合照 · W 揮手 · D 跳舞 · Esc 回中間",
      posesTitle: "表情與動作 · {n} 種姿態（含 v2 表情包）",
      footerTag: "Cozy Desk Edition · {n} 姿態＋桌面互動道具 · WebP 按需載入（首屏約 0.13 MB）",
      footerNote: "網頁互動迷你版（原作為 Python + PySide6 桌面常駐寵物）· 音效與狀態皆在瀏覽器本地運算。",
      poses: {
        btnWave: "👋 揮手 Wave", btnCute: "🥺 撒嬌 Cute", btnJump: "⬆️ 跳躍 Jump", btnSleep: "💤 睡覺 Sleep",
        btnDance: "🎶 跳舞 Dance", btnHappy: "✨ 開心 Happy", btnThink: "💭 思考 Think", btnExcited: "⚡ 興奮 Excited",
        btnHeart: "💖 愛心 Heart", btnBlush: "🌸 害羞 Blush"
      },
      sayPet: ["呼嚕呼嚕… 好舒服～", "再多摸一下下嘛 ♥", "被你拍到臉紅了！", "最喜歡這個書桌了 ✨"],
      sayPetLow: ["搔搔下巴～好舒服", "再搔一下嘛 ♥", "嗯～就是那裡", "呼嚕呼嚕… 快睡著了"],
      sayDecor: ["熱咖啡剛好 ☕", "小盆栽今天也很有精神", "書疊得剛剛好"],
      sayFrame: ["這張小風景，看了心情就好", "畫框裡的午後"],
      sayTreat: ["小魚乾！！我要開動了！", "好好吃！幸福滿點 ♥", "脆脆的好香～"],
      sayYarn: ["抓到毛線球了！", "看我滾過來滾過去～", "好好玩！再丟一次 🧶"],
      sayWand: ["抓到逗貓棒了！", "嘿咻！再來一次～", "羽毛飛呀飛～"],
      sayBox: ["紙箱！我要躲進去～", "這裡是我的秘密基地 ♥"],
      sayLove: "最喜歡你了！♥",
      sayThrow: ["咻——！", "飛起來了～"],
      sayLaser: ["紅點在那裡！", "抓到你了！", "別跑別跑～"],
      greetMorning: "🌅 早安，窗邊剛亮",
      greetDay: "☀️ 午安，陽光正好",
      greetEvening: "🌇 傍晚了，檯燈準備好了",
      greetNight: "🌙 夜深了，MG 陪你一下",
      windowHint: "點窗戶可以切換日夜",
      windowToggle: "點窗戶換了日夜 ☀️🌙",
      moodLevels: ["想睡", "好奇", "開心", "超開心", "幸福滿分", "幸福破表"],
      moodUp: function (word) { return "心情升級：" + word + "！"; },
      badgesTitle: "小小成就 · {got}／{all}",
      badgesSub: "每一枚都會記住，慢慢收集",
      badgeOn: "已解鎖",
      badgeOff: "還沒解鎖",
      badgeToast: function (name) { return "🎉 新徽章：" + name; },
      badges: { walk: "帶牠散步", pet: "摸摸頭", combo: "三連摸", throw: "拋高高", fish: "小魚乾", yarn: "毛線球", wand: "逗貓棒", box: "躲紙箱", stars: "找齊三顆星", music: "桌邊小曲", laser: "抓到雷射筆", mood: "幸福滿分", photo: "合照", diary: "讀小日記", fav: "收藏一句" },
      badgeHints: { walk: "拖著 MG 走一段，或把牠丟出去", pet: "點一下 MG 摸摸頭", combo: "連續摸牠三次", throw: "快速拖曳後放開", fish: "丟一條小魚乾給牠", yarn: "丟一顆毛線球", wand: "用逗貓棒逗牠", box: "讓牠躲進紙箱", stars: "陪牠找齊三顆星", music: "播放一次桌邊音樂", laser: "抓到移動的紅點", mood: "把開心指數填到 100%", photo: "跟 MG 拍一張合照", diary: "點一下桌上的日記便條", fav: "在日記頁按 ♡ 收藏一句" },
      dailyPrefix: "今日小任務：",
      dailyDonePrefix: "今日已完成：",
      dailyReward: "完成 +8 心情",
      dailyDone: "今日小任務完成！",
      dailyTasks: { fish: "丟一次小魚乾", yarn: "丟一次毛線球", wand: "揮一次逗貓棒", box: "讓牠躲一次紙箱", laser: "抓一次雷射筆", throw: "把牠丟出去一次", chin: "搔一次下巴", music: "播一次桌邊音樂", star: "點亮一顆星" },
      streak: function (n) { return "連續第 " + n + " 天"; },
      streakGift: function (n) { return "連續 " + n + " 天！MG 頒給你小皇冠 👑"; },
      friendUp: function (name) { return "關係升級：" + name + "！"; },
      friends: ["初次見面", "新朋友", "好朋友", "摯友", "靈魂伴侶"],
      unlockedOn: function (d) { return "解鎖於 " + d; },
      photoTitle: "MG 的合照",
      photoSave: "儲存照片",
      photoClose: "關閉",
      photoAlt: "MG 的合照卡片",
      photoHint: "照片做好了！可以按「儲存照片」📷",
      diaryTitle: "MG 的小日記",
      sayDiary: ["今天也要慢慢來～", "我寫好了，你看！", "嘿嘿，這是我的小祕密 ♥"],
      diaryBookTitle: "MG 的小日記本",
      diaryPrev: "前一天",
      diaryNext: "後一天",
      diaryToday: "今天",
      diaryFooter: "每天都會多一頁",
      diaryFav: "收藏這一天",
      diaryFaved: "已收藏",
      diaryFavs: "收藏頁",
      diaryFavsEmpty: "還沒有收藏的句子",
      diaryFavsEmptyHint: "在日記頁按 ♡ 就會收進來。",
      diaryBack: "回到日記",
      diaryRemove: "移除收藏",
      diaryShare: "存成圖片",
      favCardTitle: "我最喜歡的句子",
      favCardAlt: "我最喜歡的句子卡片",
      favCardMeta: function (count, date) { return "MG 的小日記本 · " + date + " · 共 " + count + " 句"; },
      favCardMore: function (n) { return "⋯ 還有 " + n + " 句"; },
      weekdays: ["日", "一", "二", "三", "四", "五", "六"],
      diary: [
        "今天陽光落在桌角，剛剛好。",
        "偷偷把毛線球藏在抽屜裡了。",
        "咖啡好香，但我只想聞不想喝。",
        "窗外的雲走得很慢，我也跟著慢。",
        "昨晚夢到一整座紙箱城堡。",
        "今天適合什麼都不做，只曬太陽。",
        "你來的時候，尾巴會自己搖起來。",
        "風從窗縫鑽進來，涼涼的。",
        "我把小魚乾數了三遍，還是三條。",
        "檯燈亮起來的時候，影子會陪我。",
        "今天想被摸頭三次，不多不少。",
        "桌上的植物又長高了一點點。",
        "下雨了，雨聲像有人在遠處打字。",
        "你專心的時候，我也乖乖坐著。",
        "今天的雲像一隻肥肥的貓。",
        "偷偷練習了新的伸展動作。",
        "如果有客人來，我會先躲進紙箱。",
        "今天的目標：把心情養到 100%。",
        "書本疊高高，我在旁邊當守衛。",
        "傍晚的光把整張桌子染成蜂蜜色。",
        "今天沒什麼大事，這樣最好。",
        "椅子轉了一圈，我也跟著轉。",
        "記得喝水，我負責提醒你。",
        "想窩在你的滑鼠旁邊一整天。",
        "夜晚的書桌是我的小舞台。",
        "今天的風把窗簾吹成波浪。",
        "尾巴今天特別蓬鬆。",
        "剛睡醒，鬍鬚還翹翹的。",
        "小魚乾今天要省著吃。",
        "你打字的節奏，很適合當搖籃曲。",
        "今天的月亮圓得像一顆湯圓。",
        "偷偷許了一個願，希望你今天順利。"
      ],
      saySleep: "打瞌睡中… 點一下叫醒牠 Zzz",
      sayWake: "揉眼睛醒來了！早安～",
      sayCome: "噠噠噠跑過來了！",
      sayFull: "開心破表啦！！✨🎉",
      sayAuto: ["散步一下～", "發呆思考中…", "伸個懶腰 ✨", "嘿嘿～"]
    },
    en: {
      docTitle: "MG · Cozy Desk Pet Studio",
      back: "← Back to Paul's Tradecraft",
      title: "MG",
      badge: "{n} Poses · Interactive Desk",
      lightLabel: "Light",
      capMeta: "Live in the browser · eight lighting moods · nothing leaves your device",
      capScroll: "Treats, pats, the wardrobe and the fish game are below ↓",
      wardrobeTitle: "Wardrobe · dress MG up", wardrobeNote: "Worn while sitting, and it shows in the photo",
      wearNone: "Nothing", wearBow: "Bow", wearCrown: "Crown", wearFlower: "Flower", wearParty: "Party hat",
      gameStart: "Catch the fish · 15 s", gameStop: "Stop for now", gameAgain: "Play again",
      gameIntro: "Move MG left and right (mouse, finger or ← →) to catch the falling fish. Golden ones count 3.",
      gameBestLine: function (n) { return "Best: " + n + " fish. Move MG left and right; golden ones count 3."; },
      gameGo: "Go! Catch the falling fish 🐟",
      gameHud: function (score, sec) { return "🐟 " + score + " · " + sec + " s"; },
      gameEnd: function (score, best, fresh) { return score + " fish caught! " + (fresh ? "New best 🎉" : "Best " + best); },
      birdSay: "A bird at the window! MG is watching 🐦", letterSay: ["Thanks for visiting me today 💌", "The note says: drink some water", "Someone says you did great today ✨", "The note has a little fish drawn on it 🐟"],
      sayWear: { bow: "Do you like my bow? 🎀", crown: "Today I am the king 👑", flower: "A little flower by my ear 🌼", party: "It's party day! 🎉", none: "Bare fur is comfiest~" },
      sub: "Pet MG, toss a fish treat or yarn ball, click anywhere on the desk to call MG over, or switch between eight lighting moods.",
      tSunlit: "Sunlit Oak", tMatcha: "Matcha Study", tRain: "Rainy Window", tPeach: "Peach Cream", tSunset: "Golden Hour", tLamp: "Night Lamp", tSnow: "First Snow", tFirefly: "Firefly Night",
      moodLabel: "Happiness",
      countFmt: function (n) { return n + " interactions"; },
      autoOn: "Free Wander: ON", autoOff: "Free Wander: OFF",
      soundOn: "Sound: ON", soundOff: "Sound: OFF",
      hint: "Tap MG's head to pet, or its chin · Click the desk to call MG over · Or drag around",
      starStart: "Find stars with MG", starStop: "Stop looking", starAgain: "Find stars again",
      starIntro: "Three little stars are hiding on the desk.",
      starStep: function (count) { return count + " of 3 found. Tap the next star."; },
      starName: function (count) { return "Light up star " + count; },
      starWin: "All three stars are lit. MG loves them!",
      musicPlay: "Play desk music", musicPause: "Pause desk music",
      musicTrackBund: "The Bund Swing",
      musicTrackGame: "Late-Night Game",
      musicTrackAdagio: "Adagio",
      musicTrackAlley: "Afternoon Alley",
      musicTrackFirstTrain: "First Train After Rain",
      musicNext: "Next tune",
      musicExcerpt: function (name) { return "Original music · " + name + " (excerpt)"; },
      musicFullTrack: function (name) { return "Original music · " + name; },
      musicFull: function (name) { return "Find " + name + " in the Music Lounge"; },
      musicError: "Music did not start. Try again.",
      garageTitle: "Explore more light-tech toys", garageGo: "Explore",
      treat: "Fish Treat", yarn: "Yarn Ball", petMe: "Pet Head", reset: "Center MG", wand: "Feather Wand", box: "Cardboard Box", laser: "Laser Dot", photo: "Photo",
      shortcuts: "Keys: T Treat · Y Yarn · F Wand · G Box · R Laser · P Photo · W Wave · D Dance · Esc Center",
      posesTitle: "Expressions & Poses · {n} States",
      footerTag: "Cozy Desk Edition · {n} poses + interactive toys · WebP loaded on demand (~0.13 MB first paint)",
      footerNote: "Web mini edition (original desktop pet in Python + PySide6) · Local browser interaction only.",
      poses: {
        btnWave: "👋 Wave", btnCute: "🥺 Cute", btnJump: "⬆️ Jump", btnSleep: "💤 Sleep",
        btnDance: "🎶 Dance", btnHappy: "✨ Happy", btnThink: "💭 Think", btnExcited: "⚡ Excited",
        btnHeart: "💖 Heart", btnBlush: "🌸 Blush"
      },
      sayPet: ["Purr… so cozy~", "One more head pat please ♥", "Aww you made me blush!", "Best desk spot ever ✨"],
      sayPetLow: ["Chin scratches~ so nice", "A little more please ♥", "Mmh, right there", "Purring… almost asleep"],
      sayDecor: ["Coffee is just right ☕", "The little plant is perky today", "The books are stacked just right"],
      sayFrame: ["That little landscape lifts the mood", "An afternoon in a frame"],
      sayTreat: ["Fish cracker!! Yum!", "Crunchy & delicious ♥", "Happy tummy time!"],
      sayYarn: ["Got the yarn ball!", "Look at it bounce~", "Again! Throw it again 🧶"],
      sayWand: ["Got the feather wand!", "Hehe, one more swing~", "Feathers flying around!"],
      sayBox: ["A box! I am hiding in it~", "This is my secret base ♥"],
      sayLove: "I love you too! ♥",
      sayThrow: ["Wheee!", "Flying~"],
      sayLaser: ["There is the red dot!", "Got you!", "Hold still~"],
      greetMorning: "🌅 Good morning — the window just lit up",
      greetDay: "☀️ Good afternoon — the sun is just right",
      greetEvening: "🌇 Evening — the lamp is ready",
      greetNight: "🌙 Late night — MG keeps you company",
      windowHint: "Tap the window to swap day and night",
      windowToggle: "Tapped the window — day and night swapped ☀️🌙",
      moodLevels: ["Sleepy", "Curious", "Happy", "Super happy", "Blissful", "Over the moon"],
      moodUp: function (word) { return "Mood up: " + word + "!"; },
      badgesTitle: "Little achievements · {got}/{all}",
      badgesSub: "Each one is remembered — collect them at your own pace",
      badgeOn: "Unlocked",
      badgeOff: "Locked",
      badgeToast: function (name) { return "🎉 New badge: " + name; },
      badges: { walk: "Desk walk", pet: "Head pat", combo: "Triple pat", throw: "Big throw", fish: "Fish treat", yarn: "Yarn ball", wand: "Feather wand", box: "Cardboard box", stars: "Three stars", music: "Desk waltz", laser: "Laser catch", mood: "Pure bliss", photo: "Photo with MG", diary: "Diary", fav: "Kept a line" },
      badgeHints: { walk: "Drag MG for a stroll, or give it a throw", pet: "Tap MG for a head pat", combo: "Pat three times in a row", throw: "Flick a fast drag and let go", fish: "Toss a fish treat", yarn: "Toss the yarn ball", wand: "Wave the feather wand", box: "Open the cardboard box for MG", stars: "Find all three stars with MG", music: "Play the desk waltz once", laser: "Catch the moving red dot", mood: "Fill happiness to 100%", photo: "Take a photo card with MG", diary: "Tap the note on the desk", fav: "Tap ♡ on a diary page to keep a line" },
      dailyPrefix: "Today's little quest: ",
      dailyDonePrefix: "Done today: ",
      dailyReward: "Done +8 mood",
      dailyDone: "Today's quest complete!",
      dailyTasks: { fish: "Toss a fish treat", yarn: "Toss the yarn ball", wand: "Wave the feather wand", box: "Let MG hide in the box", laser: "Catch the laser dot", throw: "Give MG a throw", chin: "Give a chin scratch", music: "Play the desk tune", star: "Light up a star" },
      streak: function (n) { return n + "-day streak"; },
      streakGift: function (n) { return n + "-day streak! MG crowns you 👑"; },
      friendUp: function (name) { return "Bond up: " + name + "!"; },
      friends: ["Nice to meet you", "New friend", "Good friend", "Close friend", "Kindred spirit"],
      unlockedOn: function (d) { return "unlocked " + d; },
      photoTitle: "A photo with MG",
      photoSave: "Save photo",
      photoClose: "Close",
      photoAlt: "A photo card with MG",
      photoHint: "Photo ready — press Save photo 📷",
      diaryTitle: "MG's little diary",
      sayDiary: ["Take it slow today~", "I wrote it — take a look!", "Hehe, it's my little secret ♥"],
      diaryBookTitle: "MG's little diary book",
      diaryPrev: "Earlier",
      diaryNext: "Later",
      diaryToday: "Today",
      diaryFooter: "A new page appears every day",
      diaryFav: "Save this day",
      diaryFaved: "Saved",
      diaryFavs: "Favorites",
      diaryFavsEmpty: "No saved lines yet",
      diaryFavsEmptyHint: "Tap ♡ on a diary page to keep a line.",
      diaryBack: "Back to the diary",
      diaryRemove: "Remove from favorites",
      diaryShare: "Save as image",
      favCardTitle: "My favourite lines",
      favCardAlt: "A card of my favourite lines",
      favCardMeta: function (count, date) { return "MG's little diary book · " + date + " · " + count + " lines"; },
      favCardMore: function (n) { return "…and " + n + " more"; },
      weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      diary: [
        "The sun landed on the corner of the desk just right today.",
        "I hid a yarn ball in the drawer. Don't tell anyone.",
        "Coffee smells lovely. I only want to sniff it.",
        "The clouds outside are slow, so I am slow too.",
        "Last night I dreamed of a whole castle made of boxes.",
        "Today is perfect for doing nothing but sitting in the sun.",
        "When you arrive, my tail starts wagging by itself.",
        "A cool breeze slipped in through the window.",
        "I counted my fish treats three times. Still three.",
        "When the lamp comes on, my shadow keeps me company.",
        "Today I would like exactly three head pats. No more, no less.",
        "The little plant grew a tiny bit taller again.",
        "It is raining. The rain sounds like someone typing far away.",
        "When you concentrate, I sit very still beside you.",
        "That cloud looks like a very round cat.",
        "I have been practising a new stretch in secret.",
        "If a guest comes, I am hiding in the box first.",
        "Today's goal: raise my happiness to 100%.",
        "The books are stacked high. I guard them.",
        "The evening light turned the whole desk to honey.",
        "Nothing big happened today. That is the best kind.",
        "The chair spun once, so I spun too.",
        "Remember to drink water. That is my job: reminding you.",
        "I would like to curl up next to your mouse all day.",
        "The night desk is my little stage.",
        "The wind made wavy curtains today.",
        "My tail is extra fluffy today.",
        "Just woke up. My whiskers are still sticking out.",
        "I am saving my fish treats for later today.",
        "The rhythm of your typing makes a good lullaby.",
        "The moon looks like a round dumpling tonight.",
        "I made a quiet wish for your day to go well."
      ],
      saySleep: "Napping… tap MG to wake Zzz",
      sayWake: "Yawn… good morning!",
      sayCome: "Trotting right over!",
      sayFull: "Max happiness unlocked!! ✨🎉",
      sayAuto: ["Just strolling~", "Hmm, deep thoughts…", "Tiny stretch ✨", "Hehe~"]
    }
  };

  // The page prints the state count from the table above, so the copy cannot outgrow it.
  var STATE_COUNT = Object.keys(ASSETS).length;

  var pet = document.getElementById("pet");
  var img = document.getElementById("petImg");
  var stateLabel = document.getElementById("stateLabel");
  var stage = document.getElementById("stage");
  var moodFill = document.getElementById("moodFill");
  var moodPct = document.getElementById("moodPct");
  var petCountLabel = document.getElementById("petCountLabel");
  var moodWord = document.getElementById("moodWord");

  var PREFS_KEY = "mg-cozy-desk-v1";
  var DEFAULT_MOOD = 40;
  var THEMES = ["sunlit", "matcha", "rain", "peach", "sunset", "lamp", "snow", "firefly"];
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var prefs = readPrefs();
  var langParam = new URLSearchParams(window.location.search).get("lang");
  var lang = langParam === "en" || langParam === "zh" ? langParam : (prefs.lang === "en" ? "en" : "zh");
  var theme = THEMES.indexOf(prefs.theme) !== -1 ? prefs.theme : "sunlit";

  function readPrefs() {
    try {
      var value = JSON.parse(window.localStorage.getItem(PREFS_KEY));
      return value && typeof value === "object" ? value : {};
    } catch (_) { return {}; }
  }

  function savePrefs() {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify({
        mood: mood, interactions: interactions, theme: theme, lang: lang, badges: badges,
        autoWander: autoWander, soundOn: soundOn, daily: daily, lastVisit: prefs.lastVisit, streak: streak,
        badgeDates: badgeDates, diaryFavs: diaryFavs, wear: wear, wearPicked: wearPicked, gameBest: gameBest, surpriseDay: prefs.surpriseDay
      }));
    } catch (_) { /* The desk still works with storage disabled. */ }
  }
  var current = "idle";
  var timer = null;
  var labelTimer = null;
  var moveRaf = 0;
  var toyRaf = 0;
  var autoTimer = null;
  var autoWander = prefs.autoWander !== false;
  var soundOn = prefs.soundOn !== false;
  var audioCtx = null;

  var dragging = false;
  var activePointerId = undefined;
  var lastMoveX = 0;
  var movedDuringDrag = false;
  var dragThreshold = 6;
  var offsetX = 0;
  var offsetY = 0;

  var mood = Number.isInteger(prefs.mood) && prefs.mood >= DEFAULT_MOOD && prefs.mood <= 100 ? prefs.mood : DEFAULT_MOOD;
  var interactions = Number.isSafeInteger(prefs.interactions) && prefs.interactions >= 0 ? prefs.interactions : 0;
  var badges = prefs.badges && typeof prefs.badges === "object" && !Array.isArray(prefs.badges) ? prefs.badges : {};
  var badgeDates = prefs.badgeDates && typeof prefs.badgeDates === "object" && !Array.isArray(prefs.badgeDates) ? prefs.badgeDates : {};
  var diaryFavs = prefs.diaryFavs && typeof prefs.diaryFavs === "object" && !Array.isArray(prefs.diaryFavs) ? prefs.diaryFavs : {};
  // --- Wardrobe: small accessories drawn on top of the sitting poses -----------------------------------------
  // Coordinates follow the 132 x 143 sprite box (idle pose). WEAR_FIT lifts or lowers them per pose;
  // poses that move the head around (running, jumping, napping) hide the accessory instead of wearing it crooked.
  var WEAR_SVG = {
    bow: '<g transform="translate(99 22) rotate(16)"><path d="M0 0C-6-9-17-9-16 0-17 9-6 9 0 0Z" fill="#ff8fab" stroke="#d24f75" stroke-width="1.3"/><path d="M0 0C6-9 17-9 16 0 17 9 6 9 0 0Z" fill="#ff8fab" stroke="#d24f75" stroke-width="1.3"/><path d="M-10-3q-2 3 0 6M10-3q2 3 0 6" stroke="#fff" stroke-opacity=".7" stroke-width="1.3" fill="none"/><circle r="3.8" fill="#ff6b93" stroke="#d24f75" stroke-width="1.3"/></g>',
    crown: '<g transform="translate(66 19)"><path d="M-15 0-17-14-8-6 0-18 8-6 17-14 15 0Z" fill="#ffd45c" stroke="#b9801a" stroke-width="1.4" stroke-linejoin="round"/><rect x="-15" y="-3.5" width="30" height="3.5" rx="1.5" fill="#f0b43a" stroke="#b9801a" stroke-width="1"/><circle cy="-18" r="2.4" fill="#ff6b93"/><circle cx="-17" cy="-14" r="2" fill="#7fc8ff"/><circle cx="17" cy="-14" r="2" fill="#7fc8ff"/><path d="M-9-9l3-3" stroke="#fff" stroke-opacity=".75" stroke-width="1.4" stroke-linecap="round"/></g>',
    flower: '<g transform="translate(33 23)"><g fill="#fff6d6" stroke="#e0a93a" stroke-width="1.1"><circle cy="-6.5" r="5"/><circle cx="6.2" cy="-2" r="5"/><circle cx="3.8" cy="5.3" r="5"/><circle cx="-3.8" cy="5.3" r="5"/><circle cx="-6.2" cy="-2" r="5"/></g><circle r="3.6" fill="#ffc23d" stroke="#d98f12" stroke-width="1"/><path d="M5 9q4 4 9 3" stroke="#6ea062" stroke-width="2" fill="none" stroke-linecap="round"/></g>',
    party: '<g transform="translate(70 18) rotate(12)"><path d="M-12 0 0-30 12 0Z" fill="#7fc8ff" stroke="#3d86c2" stroke-width="1.3" stroke-linejoin="round"/><path d="M-8.6-8 4.9-12.5M-5.1-17 2.9-19.5" stroke="#ff6b93" stroke-width="3" stroke-linecap="round"/><ellipse rx="12.5" ry="2.6" fill="#3d86c2" opacity=".55"/><circle cy="-31" r="4" fill="#ffd45c" stroke="#d99a1c" stroke-width="1.1"/></g>'
  };
  var WEAR_IDS = ["none", "bow", "crown", "flower", "party"];
  var WEAR_FIT = { idle: 0, blush: 0, wave: 3, wake: 4, think: 4, cute: 8, heart: 8 };
  // Paul 2026-12-17: MG greets a new visitor in the cute party hat. Once the visitor picks something in the wardrobe
  // (even "nothing"), that choice is remembered; older saves that never made a choice move to the party hat too.
  var wearPicked = prefs.wearPicked === true;
  var wear = wearPicked && WEAR_IDS.indexOf(prefs.wear) >= 0 ? prefs.wear : "party";
  var wearCardImg = null;
  function wearCardImage() {
    if (wear === "none") { wearCardImg = null; return; }
    var im = new Image();
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 132 143" width="264" height="286">' + WEAR_SVG[wear] + "</svg>");
    wearCardImg = im;
  }
  function fitWear(name) {
    var el = document.getElementById("petWear");
    var fit = document.getElementById("petWearFit");
    if (!el || !fit) return;
    var dy = WEAR_FIT[name];
    el.classList.toggle("is-off", wear === "none" || dy === undefined);
    if (dy !== undefined) fit.setAttribute("transform", "translate(0 " + dy + ")");
  }
  function putOnWear(id, announce) {
    wear = WEAR_IDS.indexOf(id) >= 0 ? id : "none";
    var fit = document.getElementById("petWearFit");
    if (fit) fit.innerHTML = wear === "none" ? "" : WEAR_SVG[wear];
    document.querySelectorAll("#wardrobe button[data-wear]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.wear === wear));
    });
    wearCardImage();
    fitWear(current);
    if (announce) {
      wearPicked = true;
      var el = document.getElementById("petWear");
      el.classList.remove("pop");
      void el.getBoundingClientRect();
      if (wear !== "none") el.classList.add("pop");
      savePrefs();
    }
  }

  var DAILY_TASKS = ["fish", "yarn", "wand", "box", "laser", "throw", "chin", "music", "star"];
  function dateKey(d) {
    var t = d || new Date();
    return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");
  }
  var todayKey = dateKey();
  var yesterdayKey = dateKey(new Date(Date.now() - 86400000));
  var daily = prefs.daily && prefs.daily.date === todayKey && DAILY_TASKS.indexOf(prefs.daily.id) !== -1 ? prefs.daily : null;
  if (!daily) {
    var dailyHash = 0;
    for (var dhi = 0; dhi < todayKey.length; dhi++) dailyHash = (dailyHash * 31 + todayKey.charCodeAt(dhi)) >>> 0;
    daily = { date: todayKey, id: DAILY_TASKS[dailyHash % DAILY_TASKS.length], done: false };
  }
  var streak = prefs.lastVisit === todayKey ? (prefs.streak || 1) : (prefs.lastVisit === yesterdayKey ? (prefs.streak || 1) + 1 : 1);
  prefs.lastVisit = todayKey;
  var lastFriendIndex = 0;
  function friendIndex(n) {
    if (n >= 60) return 4;
    if (n >= 25) return 3;
    if (n >= 10) return 2;
    if (n >= 3) return 1;
    return 0;
  }
  var napTimer = null;
  var activeToyEl = null;
  var zzzTimer = null;
  var lastPawAt = 0;
  var petStreak = 0;
  var lastPetAt = 0;
  var velX = 0;
  var lastMoveAt = 0;
  var badgeToastTimer = null;

  // Lazy frames (DSH 2026-12-16): the pack is 58 frames. The first paint carries only the resting cat; the rest
  // arrives once the visitor starts playing, one state at a time in idle time.
  var frameCache = {};
  function framesFor(name) {
    if (!frameCache[name]) {
      frameCache[name] = ASSETS[name].frames.map(function (f) {
        var im = new Image();
        im.src = "assets/" + f + ".webp";
        return im;
      });
    }
    return frameCache[name];
  }
  var PREFETCH_ORDER = Object.keys(ASSETS).filter(function (name) { return name !== "idle"; });
  var prefetchIndex = 0;
  var prefetching = false;
  function prefetchNext() {
    if (prefetchIndex >= PREFETCH_ORDER.length) { prefetching = false; return; }
    framesFor(PREFETCH_ORDER[prefetchIndex++]);
    setTimeout(prefetchNext, 90);
  }
  function startPrefetch() {
    if (prefetching || prefetchIndex >= PREFETCH_ORDER.length) return;
    prefetching = true;
    setTimeout(prefetchNext, 0);
  }
  document.addEventListener("pointerdown", startPrefetch, { capture: true, once: true });
  document.addEventListener("keydown", startPrefetch, { capture: true, once: true });

  // --- Cozy Web Audio Synthesizer (zero files) ---
  function ensureAudio() {
    if (!soundOn) return null;
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
    return audioCtx;
  }

  function playTone(type) {
    var ctx = ensureAudio();
    if (!ctx) return;
    var now = ctx.currentTime;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === "pet") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now); osc.stop(now + 0.19);
    } else if (type === "treat") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(587, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now); osc.stop(now + 0.25);
    } else if (type === "boing") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.14);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.start(now); osc.stop(now + 0.18);
    } else if (type === "chime") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(784, now);
      osc.frequency.setValueAtTime(1046, now + 0.09);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.start(now); osc.stop(now + 0.35);
    }
  }

  // --- Visual Helpers ---
  function setLabel(text, durationMs) {
    if (labelTimer) { clearTimeout(labelTimer); labelTimer = null; }
    if (!text) { stateLabel.classList.remove("show"); stateLabel.textContent = ""; return; }
    stateLabel.textContent = text;
    stateLabel.classList.add("show");
    if (durationMs && durationMs > 0) {
      labelTimer = setTimeout(function () { stateLabel.classList.remove("show"); stateLabel.textContent = ""; }, durationMs);
    }
  }

  function pick(arr) {
    return Array.isArray(arr) ? arr[Math.floor(Math.random() * arr.length)] : arr;
  }

  function petCenter() {
    var sr = stage.getBoundingClientRect();
    var pr = pet.getBoundingClientRect();
    return { x: pr.left - sr.left + pr.width / 2, y: pr.top - sr.top + pr.height / 2 };
  }

  function spawnParticle(x, y, glyph, color) {
    var el = document.createElement("span");
    el.className = "particle";
    el.textContent = glyph;
    el.style.left = (x + (Math.random() * 26 - 13)) + "px";
    el.style.top = (y + (Math.random() * 14 - 7)) + "px";
    el.style.color = color || "var(--accent)";
    stage.appendChild(el);
    setTimeout(function () { el.remove(); }, 1180);
  }

  // Cute: little paw prints left behind while MG trots around the desk.
  function pawPrint(x, y) {
    if (reducedMotion.matches) return;
    var now = performance.now();
    if (now - lastPawAt < 120) return;
    lastPawAt = now;
    var el = document.createElement("span");
    el.className = "paw-print";
    el.textContent = "🐾";
    el.style.left = x + "px";
    el.style.top = y + "px";
    stage.appendChild(el);
    setTimeout(function () { el.remove(); }, 1200);
  }

  function celebrateBurst() {
    var c = petCenter();
    var glyphs = ["♥", "✨", "♪", "★", "💛"];
    for (var k = 0; k < 7; k++) {
      (function (idx) {
        setTimeout(function () {
          spawnParticle(c.x + (idx - 3) * 14, c.y - 28, glyphs[idx % glyphs.length], idx % 2 ? "var(--gold)" : "var(--accent)");
        }, idx * 70);
      })(k);
    }
  }

  // --- Little achievements: twelve small things to find, remembered between visits ---------------------------
  var BADGE_IDS = ["walk", "pet", "combo", "throw", "fish", "yarn", "wand", "box", "stars", "music", "laser", "mood", "photo", "diary", "fav"];
  var BADGE_ICONS = { walk: "🐾", pet: "🫶", combo: "💞", throw: "💨", fish: "🐟", yarn: "🧶", wand: "🪶", box: "📦", stars: "✦", music: "♫", laser: "🔴", mood: "💛", photo: "📷", diary: "📖", fav: "💝" };

  function badgeToast(text) {
    var el = document.getElementById("badgeToast");
    if (!el) return;
    el.textContent = text;
    el.classList.add("show");
    if (badgeToastTimer) clearTimeout(badgeToastTimer);
    badgeToastTimer = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }

  function updateBadges() {
    var row = document.getElementById("badgesRow");
    if (!row) return;
    var t = I18N[lang];
    var got = 0;
    row.innerHTML = "";
    BADGE_IDS.forEach(function (id) {
      var on = !!badges[id];
      if (on) got += 1;
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "badge" + (on ? " is-on" : "");
      chip.dataset.badge = id;
      chip.setAttribute("aria-label", (on ? t.badgeOn : t.badgeOff) + "：" + t.badges[id]);
      chip.title = on ? t.badgeOn + " · " + t.badges[id] + (badgeDates[id] ? " · " + t.unlockedOn(badgeDates[id]) : "") : t.badgeOff + " · " + t.badges[id] + " — " + t.badgeHints[id];
      chip.innerHTML = '<span class="badge-icon" aria-hidden="true">' + BADGE_ICONS[id] + '</span><span class="badge-name">' + t.badges[id] + '</span><span class="badge-mark" aria-hidden="true">' + (on ? "✓" : "·") + "</span>";
      row.appendChild(chip);
    });
    var title = document.getElementById("badgesTitle");
    if (title) title.textContent = t.badgesTitle.replace("{got}", got).replace("{all}", BADGE_IDS.length);
    row.setAttribute("aria-label", title ? title.textContent : "");
    if (hintBadgeId) showBadgeHint(hintBadgeId);
  }

  // Tapping a badge tells you how to earn it.
  var hintBadgeId = null;
  function showBadgeHint(id) {
    var hintEl = document.getElementById("badgeHint");
    if (!hintEl) return;
    var t = I18N[lang];
    hintBadgeId = id;
    hintEl.textContent = (badges[id] ? "✓ " : "🔒 ") + t.badges[id] + " — " + t.badgeHints[id] + (badges[id] && badgeDates[id] ? " · " + t.unlockedOn(badgeDates[id]) : "");
  }
  var badgesRowEl = document.getElementById("badgesRow");
  if (badgesRowEl) {
    badgesRowEl.addEventListener("click", function (e) {
      var chip = e.target.closest(".badge");
      if (chip && chip.dataset.badge) showBadgeHint(chip.dataset.badge);
    });
  }

  function unlockBadge(id) {
    if (badges[id]) return false;
    badges[id] = true;
    if (!badgeDates[id]) badgeDates[id] = todayKey;
    savePrefs();
    updateBadges();
    playTone("chime");
    var t = I18N[lang];
    badgeToast(t.badgeToast(t.badges[id] || id));
    return true;
  }

  function moodLevelIndex(value) {
    if (value >= 100) return 5;
    if (value >= 93) return 4;
    if (value >= 76) return 3;
    if (value >= 56) return 2;
    if (value >= 31) return 1;
    return 0;
  }

  // --- A little diary note on the desk and a book to flip through: one line per day, the same for everyone -------
  var DIARY_DAYS = 7;
  var diaryView = 0; // 0 = today, 1 = yesterday, ...
  var diaryMode = "page"; // "page" | "favs"

  function dayKeyOffset(offset) { return dateKey(new Date(Date.now() - offset * 86400000)); }

  function diaryIndexFor(key) {
    var h = 0;
    for (var i = 0; i < key.length; i++) h = (h * 17 + key.charCodeAt(i) * 7) >>> 0;
    return h % I18N.zh.diary.length;
  }

  function diaryLineFor(key) {
    var t = I18N[lang];
    return t.diary[diaryIndexFor(key) % t.diary.length];
  }

  function diaryNoteDate() {
    var p = todayKey.split("-");
    return p[1].replace(/^0/, "") + "/" + p[2].replace(/^0/, "");
  }

  function diaryDateLabel(key) {
    var p = key.split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    var wd = I18N[lang].weekdays[d.getDay()];
    return Number(p[1]) + "/" + Number(p[2]) + (lang === "zh" ? "（" + wd + "）" : " · " + wd);
  }

  function updateDiary() {
    var note = document.getElementById("diaryNote");
    if (!note) return;
    var t = I18N[lang];
    var line = diaryLineFor(todayKey);
    document.getElementById("diaryDate").textContent = diaryNoteDate();
    document.getElementById("diaryText").textContent = line;
    document.getElementById("diaryTitle").textContent = t.diaryTitle;
    note.setAttribute("aria-label", t.diaryTitle + (lang === "zh" ? "：" : ": ") + line);
    if (!document.getElementById("diaryModal").hidden) {
      renderDiaryPage(false);
      if (diaryMode === "favs") renderDiaryFavs();
    }
  }

  function renderDiaryPage(animate) {
    var t = I18N[lang];
    var key = dayKeyOffset(diaryView);
    document.getElementById("diaryBookTitle").textContent = t.diaryBookTitle;
    document.getElementById("diaryPageDate").textContent = diaryDateLabel(key);
    var todayEl = document.getElementById("diaryPageToday");
    todayEl.textContent = t.diaryToday;
    todayEl.hidden = diaryView !== 0;
    document.getElementById("diaryPageText").textContent = diaryLineFor(key);
    document.getElementById("diaryCount").textContent = diaryView < DIARY_DAYS ? (diaryView + 1) + " / " + DIARY_DAYS : "♥";
    var prevBtn = document.getElementById("diaryPrev");
    var nextBtn = document.getElementById("diaryNext");
    prevBtn.disabled = diaryView >= DIARY_DAYS - 1;
    nextBtn.disabled = diaryView <= 0;
    var sep = lang === "zh" ? "：" : ": ";
    prevBtn.setAttribute("aria-label", t.diaryPrev + sep + diaryDateLabel(dayKeyOffset(Math.min(DIARY_DAYS - 1, diaryView + 1))));
    nextBtn.setAttribute("aria-label", t.diaryNext + sep + diaryDateLabel(dayKeyOffset(Math.max(0, diaryView - 1))));
    if (animate) {
      var page = document.getElementById("diaryPage");
      page.classList.remove("turn");
      void page.offsetWidth;
      page.classList.add("turn");
    }
    updateDiaryFavButton();
  }

  // --- Favorites: a saved page for the lines you liked --------------------------------------------------------
  var diaryFavCount = function () {
    return Object.keys(diaryFavs).filter(function (k) { return diaryFavs[k]; }).length;
  };

  function updateDiaryFavButton() {
    var t = I18N[lang];
    var key = dayKeyOffset(diaryView);
    var fav = !!diaryFavs[key];
    var btn = document.getElementById("diaryFav");
    if (btn) {
      btn.classList.toggle("is-on", fav);
      btn.setAttribute("aria-pressed", String(fav));
      document.getElementById("diaryFavIcon").textContent = fav ? "♥" : "♡";
      document.getElementById("diaryFavLabel").textContent = fav ? t.diaryFaved : t.diaryFav;
      btn.setAttribute("aria-label", (fav ? t.diaryFaved : t.diaryFav) + (lang === "zh" ? "：" : ": ") + diaryLineFor(key));
    }
    var count = diaryFavCount();
    var favsBtn = document.getElementById("diaryFavsBtn");
    if (favsBtn) {
      document.getElementById("diaryFavsLabel").textContent = t.diaryFavs;
      document.getElementById("diaryFavsCount").textContent = " (" + count + ")";
      favsBtn.setAttribute("aria-label", t.diaryFavs + " (" + count + ")");
    }
    document.getElementById("diaryBack").textContent = "‹ " + t.diaryBack;
  }

  function renderDiaryFavs() {
    var t = I18N[lang];
    var keys = Object.keys(diaryFavs).filter(function (k) { return diaryFavs[k]; }).sort().reverse();
    var list = document.getElementById("diaryFavsList");
    list.innerHTML = "";
    document.getElementById("diaryFavsTitle").textContent = t.diaryFavs;
    document.getElementById("diaryFavsEmpty").hidden = keys.length > 0;
    document.getElementById("diaryShareWrap").hidden = keys.length === 0;
    document.getElementById("diaryShareLabel").textContent = t.diaryShare;
    document.getElementById("diaryFavsEmptyHint").hidden = keys.length > 0;
    keys.forEach(function (key) {
      var li = document.createElement("li");
      li.className = "diary-fav-row";
      var open = document.createElement("button");
      open.type = "button";
      open.className = "diary-fav-item";
      open.dataset.key = key;
      open.innerHTML = '<span class="fav-date">' + diaryDateLabel(key) + '</span><span class="fav-text">' + diaryLineFor(key) + "</span>";
      open.setAttribute("aria-label", diaryDateLabel(key) + (lang === "zh" ? "：" : ": ") + diaryLineFor(key));
      open.addEventListener("click", function () { openDiaryDate(key); });
      var rm = document.createElement("button");
      rm.type = "button";
      rm.className = "diary-fav-remove";
      rm.textContent = "♥";
      rm.setAttribute("aria-label", t.diaryRemove + (lang === "zh" ? "：" : ": ") + diaryDateLabel(key));
      rm.addEventListener("click", function () {
        delete diaryFavs[key];
        savePrefs();
        renderDiaryFavs();
        updateDiaryFavButton();
        playTone("pet");
      });
      li.appendChild(open);
      li.appendChild(rm);
      list.appendChild(li);
    });
  }

  function applyDiaryMode() {
    var favsMode = diaryMode === "favs";
    document.getElementById("diaryPage").hidden = favsMode;
    document.getElementById("diaryNav").hidden = favsMode;
    document.getElementById("diaryFav").hidden = favsMode;
    document.getElementById("diaryFavs").hidden = !favsMode;
    document.getElementById("diaryBack").hidden = !favsMode;
    document.getElementById("diaryFavsBtn").hidden = favsMode;
    if (favsMode) renderDiaryFavs();
  }

  function toggleDiaryFav(key) {
    if (diaryFavs[key]) {
      delete diaryFavs[key];
      playTone("pet");
    } else {
      diaryFavs[key] = true;
      unlockBadge("fav");
      playTone("chime");
    }
    savePrefs();
    updateDiaryFavButton();
    if (diaryMode === "favs") renderDiaryFavs();
  }

  function diaryOffsetFor(key) {
    var p = key.split("-");
    var then = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])).getTime();
    var now = new Date();
    var todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    return Math.max(0, Math.round((todayMs - then) / 86400000));
  }

  function openDiaryDate(key) {
    diaryView = diaryOffsetFor(key);
    diaryMode = "page";
    applyDiaryMode();
    renderDiaryPage(true);
  }

  function openDiary() {
    diaryView = 0;
    diaryMode = "page";
    applyDiaryMode();
    renderDiaryPage(false);
    document.getElementById("diaryModal").hidden = false;
    document.body.classList.add("diary-open");
    document.getElementById("diaryClose").focus();
  }

  function closeDiary() {
    var modal = document.getElementById("diaryModal");
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("diary-open");
    var note = document.getElementById("diaryNote");
    if (note) note.focus();
  }

  function flipDiary(delta) {
    var next = Math.max(0, Math.min(DIARY_DAYS - 1, diaryView + delta));
    if (next === diaryView) return;
    diaryView = next;
    renderDiaryPage(true);
    playTone("pet");
  }

  function greetingText() {
    var h = new Date().getHours();
    var t = I18N[lang];
    var line = h >= 5 && h < 11 ? t.greetMorning : h >= 11 && h < 17 ? t.greetDay : h >= 17 && h < 22 ? t.greetEvening : t.greetNight;
    if (streak >= 2) line += " · " + t.streak(streak);
    return line;
  }

  // --- Today's little quest: one gentle action a day, the same for everyone that date ------------------------
  function updateDaily() {
    var el = document.getElementById("daily");
    if (!el || !daily) return;
    var t = I18N[lang];
    var task = t.dailyTasks[daily.id] || "";
    el.textContent = (daily.done ? t.dailyDonePrefix : t.dailyPrefix) + task + (daily.done ? "" : " · " + t.dailyReward);
    el.classList.toggle("is-done", !!daily.done);
  }

  function dailyDone() {
    if (!daily || daily.done) return;
    daily.done = true;
    savePrefs();
    updateDaily();
    playTone("chime");
    // bump first so a mood level-up toast cannot overwrite the quest toast
    bumpMood(8, null);
    badgeToast(I18N[lang].dailyDone);
  }

  function checkDaily(action) {
    if (daily && !daily.done && daily.id === action) dailyDone();
  }

  function reflectMood() {
    moodFill.style.width = mood + "%";
    moodPct.textContent = mood + "%";
    if (moodWord) moodWord.textContent = I18N[lang].moodLevels[moodLevelIndex(mood)];
    var friendEl = document.getElementById("friendTitle");
    if (friendEl) friendEl.textContent = I18N[lang].friends[friendIndex(interactions)];
    petCountLabel.textContent = I18N[lang].countFmt(interactions);
    // Cute: a warm glow once MG is really happy.
    stage.classList.toggle("mood-high", mood >= 80);
  }

  function bumpMood(delta, reasonText) {
    interactions += 1;
    var prev = mood;
    mood = Math.max(10, Math.min(100, mood + delta));
    reflectMood();
    savePrefs();
    if (mood === 100 && prev < 100) {
      playTone("chime");
      celebrateBurst();
      setLabel(I18N[lang].sayFull, 3000);
      unlockBadge("mood");
    } else if (moodLevelIndex(mood) > moodLevelIndex(prev)) {
      // A level-up gets its own toast so the cat's own line is not clobbered.
      playTone("chime");
      badgeToast(I18N[lang].moodUp(I18N[lang].moodLevels[moodLevelIndex(mood)]));
      if (reasonText) setLabel(reasonText, 2400);
    } else if (reasonText) {
      setLabel(reasonText, 2400);
    }
    var friendNow = friendIndex(interactions);
    if (friendNow > lastFriendIndex) {
      lastFriendIndex = friendNow;
      playTone("chime");
      badgeToast(I18N[lang].friendUp(I18N[lang].friends[friendNow]));
    }
  }

  function setMotionClass(name) {
    var cls = ASSETS[name].cls;
    pet.classList.remove("v2-bob", "v2-float", "v2-squash");
    if (cls) pet.classList.add(cls);
  }

  function markPoseButton(name) {
    var buttons = document.querySelectorAll("#poseControls button[data-state]");
    buttons.forEach(function (b) { b.classList.toggle("is-active", b.dataset.state === name); });
  }

  function play(name, label, opts) {
    if (timer) { clearTimeout(timer); timer = null; }
    if (zzzTimer) { clearInterval(zzzTimer); zzzTimer = null; }
    current = name;
    // Cute: little Zzz drifting up while MG naps.
    if (name === "sleep") {
      zzzTimer = setInterval(function () {
        if (current !== "sleep" || reducedMotion.matches) return;
        var c = petCenter();
        spawnParticle(c.x + 26, c.y - 44, "💤", "var(--muted)");
      }, 850);
    }
    pet.classList.toggle("idle", name === "idle");
    pet.classList.toggle("running", name === "run-left" || name === "run-right");
    pet.classList.toggle("cute-mode", name === "cute");
    fitWear(name);
    setMotionClass(name);
    markPoseButton(name);
    var spec = ASSETS[name];
    var frames = framesFor(name);
    var i = 0;
    if (label) setLabel(label, opts && opts.stickyLabel ? 0 : 2600);
    function step() {
      if (frames[i]) img.src = frames[i].src;
      if (reducedMotion.matches) {
        if (!spec.loop) timer = setTimeout(returnToIdle, 900);
        return;
      }
      i += 1;
      if (i >= frames.length) {
        if (spec.loop) {
          i = 0;
          timer = setTimeout(step, spec.delay);
        } else if (name === "sleep") {
          current = "sleep";
          setLabel(I18N[lang].saySleep, 0);
        } else {
          returnToIdle();
        }
      } else {
        timer = setTimeout(step, spec.delay);
      }
    }
    step();
  }

  function returnToIdle() {
    if (timer) { clearTimeout(timer); timer = null; }
    play("idle", null, {});
  }

  // --- Move Pet Smoothly to Target (Walk / Run to Point) ---
  function clampPetPosition(cx, cy) {
    var sr = stage.getBoundingClientRect();
    var w = pet.offsetWidth || 128;
    var h = pet.offsetHeight || 138;
    var minY = Math.max(h / 2 + 24, sr.height * 0.48); // keep paws comfortably around desk horizon
    var maxY = Math.max(minY, sr.height - h / 2 - 14);
    return {
      x: Math.max(w / 2 + 8, Math.min(sr.width - w / 2 - 8, cx)),
      y: Math.max(minY, Math.min(maxY, cy))
    };
  }

  function walkTo(targetX, targetY, onArrive) {
    if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
    var clamped = clampPetPosition(targetX, targetY);
    if (reducedMotion.matches) {
      pet.style.left = (clamped.x - pet.offsetWidth / 2) + "px";
      pet.style.top = (clamped.y - pet.offsetHeight / 2) + "px";
      pet.style.transform = "none";
      if (onArrive) onArrive();
      else returnToIdle();
      return;
    }
    var startPos = petCenter();
    var dx = clamped.x - startPos.x;
    var dy = clamped.y - startPos.y;
    var dist = Math.hypot(dx, dy);
    if (dist < 10) {
      if (onArrive) onArrive();
      return;
    }
    var dir = dx < 0 ? "run-left" : "run-right";
    play(dir, null, {});
    var duration = Math.min(1400, Math.max(360, dist * 3.1));
    var startTime = performance.now();
    var w = pet.offsetWidth || 128;
    var h = pet.offsetHeight || 138;

    function tick(now) {
      if (dragging) { moveRaf = 0; return; }
      var t = Math.min(1, (now - startTime) / duration);
      var ease = 1 - Math.pow(1 - t, 2);
      var nx = startPos.x + dx * ease;
      var ny = startPos.y + dy * ease;
      pet.style.left = (nx - w / 2) + "px";
      pet.style.top = (ny - h / 2) + "px";
      pet.style.transform = "none";
      pawPrint(nx, ny + h * 0.42);
      if (t < 1) {
        moveRaf = requestAnimationFrame(tick);
      } else {
        moveRaf = 0;
        if (onArrive) onArrive();
        else returnToIdle();
      }
    }
    moveRaf = requestAnimationFrame(tick);
  }

  // --- Petting reaction ---
  function petMG(ev) {
    scheduleNap();
    if (current === "sleep") { wake(); return; }
    var c = petCenter();
    // Where you touch matters: the head is a head pat, the lower half is a chin scratch.
    var lower = false;
    if (ev && typeof ev.clientY === "number") {
      var pr = pet.getBoundingClientRect();
      lower = (ev.clientY - pr.top) / Math.max(1, pr.height) > 0.62;
    }
    pet.classList.remove("tap-pop");
    void pet.offsetWidth;
    pet.classList.add("tap-pop");
    playTone("pet");
    spawnParticle(c.x, c.y - 44, lower ? "✨" : "♥", lower ? "var(--gold)" : "#e0563a");
    spawnParticle(c.x + 18, c.y - 36, "✨", "var(--gold)");
    var pose = Math.random() < 0.5 ? "blush" : "heart";
    if (lower) pose = Math.random() < 0.5 ? "cute" : "blush";
    play(pose, null, {});
    bumpMood(8, pick(lower ? I18N[lang].sayPetLow : I18N[lang].sayPet));
    if (lower) checkDaily("chin");
    // Cute: three pats in a row earn a little heart burst and a special line.
    var now = performance.now();
    petStreak = now - lastPetAt < 1400 ? petStreak + 1 : 1;
    lastPetAt = now;
    unlockBadge("pet");
    if (petStreak >= 3) {
      petStreak = 0;
      pose = "heart";
      play("heart", null, {});
      playTone("chime");
      celebrateBurst();
      bumpMood(6, I18N[lang].sayLove);
      unlockBadge("combo");
    }
    setTimeout(function () { if (!dragging && !activeToyEl && current === pose) returnToIdle(); }, 2200);
  }

  // --- Interactive Toys (Fish Treat & Bouncing Yarn) ---
  function clearActiveToy() {
    if (toyRaf) { cancelAnimationFrame(toyRaf); toyRaf = 0; }
    if (activeToyEl) { activeToyEl.remove(); activeToyEl = null; }
  }

  function spawnFishTreat() {
    scheduleNap();
    clearActiveToy();
    if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
    var sr = stage.getBoundingClientRect();
    var c = petCenter();
    var tx = Math.max(80, Math.min(sr.width - 80, (c.x < sr.width * 0.5 ? sr.width * (0.55 + Math.random() * 0.3) : sr.width * (0.15 + Math.random() * 0.3))));
    var ty = Math.max(sr.height * 0.62, Math.min(sr.height - 46, sr.height * (0.68 + Math.random() * 0.14)));

    var toy = document.createElement("div");
    toy.className = "stage-toy";
    toy.innerHTML = '<svg width="44" height="30" viewBox="0 0 44 30"><path d="M9 15 C14 5 27 5 33 13 L41 7 L39 15 L41 23 L33 17 C27 25 14 25 9 15 Z" fill="#F2B863" stroke="#5A391E" stroke-width="2.4" stroke-linejoin="round"/><circle cx="17" cy="13" r="2" fill="#5A391E"/></svg>';
    toy.style.left = tx + "px";
    toy.style.top = (ty - 60) + "px";
    stage.appendChild(toy);
    activeToyEl = toy;
    playTone("boing");

    function finishFish() {
      if (activeToyEl !== toy) return;
      toyRaf = 0;
      toy.style.top = ty + "px";
      setLabel(pick(I18N[lang].sayTreat), 1500);
      walkTo(tx, ty - 20, function () {
        if (activeToyEl === toy) clearActiveToy();
        playTone("treat");
        var nowPos = petCenter();
        spawnParticle(nowPos.x, nowPos.y - 46, "♥", "var(--accent)");
        spawnParticle(nowPos.x - 16, nowPos.y - 40, "🐟", "var(--gold)");
        play("heart", null, {});
        bumpMood(14, pick(I18N[lang].sayTreat));
        unlockBadge("fish");
        checkDaily("fish");
        setTimeout(function () { if (!dragging && !activeToyEl && current === "heart") returnToIdle(); }, 2200);
      });
    }
    if (reducedMotion.matches) { finishFish(); return; }
    var dropStart = performance.now();
    function dropTick(now) {
      var t = Math.min(1, (now - dropStart) / 340);
      var bounce = t < 0.7 ? (t / 0.7) : (1 - Math.sin((t - 0.7) / 0.3 * Math.PI) * 0.15);
      toy.style.top = ((ty - 60) + 60 * bounce) + "px";
      if (t < 1 && activeToyEl === toy) {
        toyRaf = requestAnimationFrame(dropTick);
      } else finishFish();
    }
    toyRaf = requestAnimationFrame(dropTick);
  }

  function spawnYarnBall() {
    scheduleNap();
    clearActiveToy();
    if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
    var sr = stage.getBoundingClientRect();
    var x = sr.width * (0.2 + Math.random() * 0.6);
    var y = sr.height * 0.66;
    var vx = (Math.random() < 0.5 ? -1 : 1) * (2.6 + Math.random() * 1.4);
    var vy = -4.5;
    var floorY = Math.min(sr.height - 34, sr.height * 0.8);

    var yarn = document.createElement("div");
    yarn.className = "stage-toy";
    yarn.innerHTML = '<svg width="36" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="#E66F51" stroke="#4D2418" stroke-width="2.4"/><path d="M8 12 Q18 18 28 11 M7 20 Q18 14 29 22 M12 7 Q19 18 13 30" fill="none" stroke="#FFF2E6" stroke-width="1.8" stroke-linecap="round"/></svg>';
    yarn.style.left = x + "px";
    yarn.style.top = y + "px";
    stage.appendChild(yarn);
    activeToyEl = yarn;
    playTone("boing");

    function finishYarn() {
      if (activeToyEl !== yarn) return;
      toyRaf = 0;
      walkTo(x, y - 22, function () {
        if (activeToyEl === yarn) clearActiveToy();
        playTone("treat");
        var nowPos = petCenter();
        spawnParticle(nowPos.x, nowPos.y - 44, "🧶", "var(--accent)");
        spawnParticle(nowPos.x + 16, nowPos.y - 36, "✨", "var(--gold)");
        play("happy", null, {});
        bumpMood(12, pick(I18N[lang].sayYarn));
        unlockBadge("yarn");
        checkDaily("yarn");
        setTimeout(function () { if (!dragging && !activeToyEl && current === "happy") returnToIdle(); }, 2200);
      });
    }
    if (reducedMotion.matches) {
      y = floorY;
      yarn.style.top = y + "px";
      finishYarn();
      return;
    }
    var rot = 0;
    var bounces = 0;
    function stepYarn() {
      if (activeToyEl !== yarn) return;
      x += vx;
      vy += 0.34;
      y += vy;
      rot += vx * 5;
      if (y >= floorY) {
        y = floorY;
        vy = -Math.abs(vy) * 0.62;
        vx *= 0.88;
        bounces += 1;
        if (bounces <= 2) playTone("boing");
      }
      if (x < 34 || x > sr.width - 34) { vx = -vx; x = Math.max(34, Math.min(sr.width - 34, x)); }
      yarn.style.left = x + "px";
      yarn.style.top = y + "px";
      yarn.firstChild.style.transform = "rotate(" + rot + "deg)";
      if (bounces < 4 && Math.abs(vx) > 0.35) {
        toyRaf = requestAnimationFrame(stepYarn);
      } else {
        finishYarn();
      }
    }
    toyRaf = requestAnimationFrame(stepYarn);
  }

  // --- Cute Toy: Feather Wand (it sways above the desk; MG trots over and jumps for it) ---
  function spawnWand() {
    scheduleNap();
    clearActiveToy();
    if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
    var sr = stage.getBoundingClientRect();
    var c = petCenter();
    var tx = Math.max(90, Math.min(sr.width - 90, c.x < sr.width * 0.5 ? sr.width * (0.6 + Math.random() * 0.25) : sr.width * (0.15 + Math.random() * 0.25)));
    var ty = Math.max(sr.height * 0.62, Math.min(sr.height - 70, sr.height * 0.72));

    var wand = document.createElement("div");
    wand.className = "stage-wand";
    wand.style.left = tx + "px";
    wand.innerHTML = '<svg width="44" height="150" viewBox="0 0 44 150"><line x1="22" y1="0" x2="22" y2="98" stroke="#8a6a4f" stroke-width="2.4" stroke-linecap="round"/><path d="M22 94 C 38 100 38 120 24 134 C 12 120 8 106 22 94 Z" fill="#f2a65a" stroke="#8a5a2b" stroke-width="2.2" stroke-linejoin="round"/><path d="M22 102 C 30 108 30 120 24 130" fill="none" stroke="#fff3e0" stroke-width="1.6" stroke-linecap="round"/></svg>';
    stage.appendChild(wand);
    activeToyEl = wand;
    playTone("boing");
    setLabel(pick(I18N[lang].sayWand), 1500);
    walkTo(tx, ty, function () {
      if (activeToyEl !== wand) return;
      playTone("pet");
      var pos = petCenter();
      spawnParticle(pos.x, pos.y - 52, "🪶", "var(--gold)");
      spawnParticle(pos.x - 16, pos.y - 44, "✨", "var(--accent)");
      play("jump", null, {});
      bumpMood(10, pick(I18N[lang].sayWand));
      unlockBadge("wand");
      checkDaily("wand");
      setTimeout(function () {
        if (activeToyEl === wand) clearActiveToy();
        if (!dragging && current === "jump") returnToIdle();
      }, 1500);
    });
  }

  // --- Cute Toy: Cardboard Box (MG trots to it, sits inside, then pops back out) ---
  function spawnBox() {
    scheduleNap();
    clearActiveToy();
    if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
    var sr = stage.getBoundingClientRect();
    var c = petCenter();
    var tx = Math.max(96, Math.min(sr.width - 96, c.x < sr.width * 0.5 ? sr.width * (0.6 + Math.random() * 0.25) : sr.width * (0.15 + Math.random() * 0.25)));
    var ty = Math.max(sr.height * 0.64, Math.min(sr.height - 70, sr.height * 0.74));

    var box = document.createElement("div");
    box.className = "stage-box pop";
    box.style.left = tx + "px";
    box.style.top = (ty + 8) + "px";
    box.innerHTML = '<svg width="96" height="74" viewBox="0 0 96 74"><path d="M10 30 L86 30 L82 68 L14 68 Z" fill="#d9a45f" stroke="#8a5a2b" stroke-width="2.6" stroke-linejoin="round"/><path d="M10 30 L86 30 L92 12 L16 12 Z" fill="#e8b877" stroke="#8a5a2b" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 68 L18 46 L78 46 L82 68" fill="#c78f4d" opacity=".5"/><rect x="37" y="40" width="22" height="13" rx="4" fill="#fff3e0" opacity=".92"/><text x="48" y="50" text-anchor="middle" font-size="9" font-weight="800" fill="#8a5a2b">MG</text></svg>';
    stage.appendChild(box);
    activeToyEl = box;
    playTone("boing");
    setLabel(pick(I18N[lang].sayBox), 1500);
    walkTo(tx, ty, function () {
      if (activeToyEl !== box) return;
      play("cute", null, {});
      bumpMood(10, pick(I18N[lang].sayBox));
      unlockBadge("box");
      checkDaily("box");
      setTimeout(function () {
        if (activeToyEl !== box) return;
        playTone("chime");
        var pos = petCenter();
        spawnParticle(pos.x, pos.y - 52, "♥", "var(--accent)");
        spawnParticle(pos.x + 18, pos.y - 44, "✨", "var(--gold)");
        clearActiveToy();
        play("happy", null, {});
        setTimeout(function () { if (!dragging && current === "happy") returnToIdle(); }, 1600);
      }, 2400);
    });
  }

  // --- Cute Toy: Laser Dot (it darts around the desk; MG chases it twice and catches it) ---
  function spawnLaser() {
    scheduleNap();
    clearActiveToy();
    if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
    var laser = document.createElement("div");
    laser.className = "stage-laser";
    stage.appendChild(laser);
    activeToyEl = laser;
    playTone("boing");
    var hops = 0;
    function moveDot() {
      if (activeToyEl !== laser) return;
      var sr = stage.getBoundingClientRect();
      var tx = sr.width * (0.16 + Math.random() * 0.68);
      var ty = Math.max(sr.height * 0.6, Math.min(sr.height - 60, sr.height * (0.66 + Math.random() * 0.14)));
      laser.style.left = tx + "px";
      laser.style.top = ty + "px";
      if (hops === 0) setLabel(pick(I18N[lang].sayLaser), 1200);
      walkTo(tx, ty - 8, function () {
        if (activeToyEl !== laser) return;
        hops += 1;
        if (hops >= 2) {
          clearActiveToy();
          playTone("chime");
          var pos = petCenter();
          spawnParticle(pos.x, pos.y - 50, "✨", "var(--gold)");
          spawnParticle(pos.x - 14, pos.y - 42, "♥", "var(--accent)");
          play("happy", null, {});
          bumpMood(12, pick(I18N[lang].sayLaser));
          unlockBadge("laser");
          checkDaily("laser");
          setTimeout(function () { if (!dragging && current === "happy") returnToIdle(); }, 1600);
        } else {
          playTone("boing");
          setTimeout(moveDot, 380);
        }
      });
    }
    moveDot();
  }

  // --- Photo card (P): draw a keepable picture of the desk on a canvas ---------------------------------------
  // --- Card helpers shared by the photo card and the favourites card ------------------------------------------
  var CARD_FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft JhengHei', 'PingFang TC', sans-serif";
  var CARD_DPR = 2, CARD_W = 900, CARD_H = 600;
  var photoReturnEl = null;

  function readCardPalette() {
    var root = getComputedStyle(document.documentElement);
    var st = getComputedStyle(stage);
    var v = function (el, name, fallback) {
      var x = el.getPropertyValue(name).trim();
      return x || fallback;
    };
    return {
      bgA: v(root, "--bg-a", "#fbf5eb"), bgB: v(root, "--bg-b", "#efe0c8"),
      wallTop: v(root, "--wall-top", "#fffaf0"), wallBot: v(root, "--wall-bot", "#f5e5cc"),
      deskTop: v(root, "--desk-top", "#e8c79b"), deskBot: v(root, "--desk-bot", "#d5ab77"),
      ink: v(root, "--ink", "#241c17"), muted: v(root, "--muted", "#6c5d50"),
      accent: v(root, "--accent", "#c44b2b"), surface: v(root, "--surface-solid", "#fffcf6"),
      sky: v(st, "--sky", "#f5cf92"), farHills: v(st, "--far-hills", "#d4aa7c"), hills: v(st, "--hills", "#9d9a74"),
      theme: document.documentElement.dataset.theme || "sunlit"
    };
  }

  function newCardCanvas() {
    var cv = document.createElement("canvas");
    cv.width = CARD_W * CARD_DPR;
    cv.height = CARD_H * CARD_DPR;
    var g = cv.getContext("2d");
    g.scale(CARD_DPR, CARD_DPR);
    return { cv: cv, g: g };
  }

  // Background, wall, desk, window, plant and mug; leaves the rounded card clipped and returns its box.
  function cardBase(g, p) {
    var bg = g.createLinearGradient(0, 0, 0, CARD_H);
    bg.addColorStop(0, p.bgA);
    bg.addColorStop(1, p.bgB);
    g.fillStyle = bg;
    g.fillRect(0, 0, CARD_W, CARD_H);
    var cx0 = 30, cy0 = 26, cw = CARD_W - 60, ch = CARD_H - 52;
    g.save();
    if (g.roundRect) {
      g.beginPath();
      g.roundRect(cx0, cy0, cw, ch, 28);
      g.clip();
    }
    var wall = g.createLinearGradient(0, cy0, 0, cy0 + 350);
    wall.addColorStop(0, p.wallTop);
    wall.addColorStop(1, p.wallBot);
    g.fillStyle = wall;
    g.fillRect(cx0, cy0, cw, 350);
    var glow = g.createRadialGradient(cx0 + cw * 0.74, cy0 + 66, 10, cx0 + cw * 0.74, cy0 + 66, 320);
    glow.addColorStop(0, "rgba(255, 214, 130, 0.48)");
    glow.addColorStop(1, "rgba(255, 214, 130, 0)");
    g.fillStyle = glow;
    g.fillRect(cx0, cy0, cw, 350);
    var desk = g.createLinearGradient(0, cy0 + 350, 0, cy0 + ch);
    desk.addColorStop(0, p.deskTop);
    desk.addColorStop(1, p.deskBot);
    g.fillStyle = desk;
    g.fillRect(cx0, cy0 + 350, cw, ch - 350);
    g.fillStyle = "rgba(255, 255, 255, 0.3)";
    g.fillRect(cx0, cy0 + 350, cw, 2);

    // window at the right
    var wx = cx0 + cw - 250, wy = cy0 + 34, ww = 180, wh = 136;
    g.save();
    g.beginPath();
    g.moveTo(wx, wy + wh);
    g.lineTo(wx, wy + ww / 2);
    g.arc(wx + ww / 2, wy + ww / 2, ww / 2, Math.PI, 0);
    g.lineTo(wx + ww, wy + wh);
    g.closePath();
    if (p.theme === "sunset") {
      var dusk = g.createLinearGradient(0, wy, 0, wy + wh);
      dusk.addColorStop(0, "#d8755a"); dusk.addColorStop(0.34, "#ef9c6e"); dusk.addColorStop(0.62, "#f8c795"); dusk.addColorStop(1, "#fce8cc");
      g.fillStyle = dusk;
    } else {
      g.fillStyle = p.sky;
    }
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = p.farHills;
    g.beginPath();
    g.moveTo(wx, wy + wh * 0.7);
    g.quadraticCurveTo(wx + ww * 0.3, wy + wh * 0.42, wx + ww * 0.6, wy + wh * 0.68);
    g.quadraticCurveTo(wx + ww * 0.82, wy + wh * 0.6, wx + ww, wy + wh * 0.7);
    g.lineTo(wx + ww, wy + wh);
    g.lineTo(wx, wy + wh);
    g.fill();
    g.fillStyle = p.hills;
    g.beginPath();
    g.moveTo(wx, wy + wh * 0.84);
    g.quadraticCurveTo(wx + ww * 0.35, wy + wh * 0.68, wx + ww * 0.7, wy + wh * 0.86);
    g.lineTo(wx + ww, wy + wh * 0.8);
    g.lineTo(wx + ww, wy + wh);
    g.lineTo(wx, wy + wh);
    g.fill();
    // Weather in the window (DSH 2026-12-17): the same sun / moon, clouds, rain or snow the stage shows.
    if (p.theme === "sunset") {
      g.fillStyle = "rgba(255, 214, 160, 0.4)";
      g.beginPath(); g.arc(wx + ww * 0.42, wy + wh * 0.56, 30, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffe2ae";
      g.beginPath(); g.arc(wx + ww * 0.42, wy + wh * 0.56, 16, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff3d4";
      g.beginPath(); g.arc(wx + ww * 0.42, wy + wh * 0.56, 9, 0, Math.PI * 2); g.fill();
    } else if (p.theme !== "rain") {
      g.fillStyle = p.theme === "snow" ? "#e6ecfb" : p.theme === "firefly" ? "#f3edb9" : "#fff4c8";
      g.beginPath();
      g.arc(wx + ww * 0.68, wy + wh * 0.3, 13, 0, Math.PI * 2);
      g.fill();
    }
    if (p.theme === "rain") {
      g.fillStyle = "rgba(236, 242, 245, 0.9)";
      g.beginPath();
      g.ellipse(wx + ww * 0.3, wy + wh * 0.24, 34, 12, 0, 0, Math.PI * 2);
      g.ellipse(wx + ww * 0.58, wy + wh * 0.18, 30, 11, 0, 0, Math.PI * 2);
      g.ellipse(wx + ww * 0.82, wy + wh * 0.26, 24, 10, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(255, 255, 255, 0.6)";
      g.lineWidth = 1.6;
      g.lineCap = "round";
      [[0.18, 0.34], [0.34, 0.5], [0.5, 0.3], [0.64, 0.56], [0.78, 0.42], [0.9, 0.62], [0.26, 0.72], [0.56, 0.78], [0.72, 0.72]].forEach(function (d) {
        var rx = wx + ww * d[0], ry = wy + wh * d[1];
        g.beginPath();
        g.moveTo(rx, ry);
        g.lineTo(rx - 5, ry + 15);
        g.stroke();
      });
      g.lineCap = "butt";
    } else if (p.theme === "snow") {
      g.fillStyle = "rgba(255, 255, 255, 0.92)";
      [[0.16, 0.2, 2.1], [0.34, 0.36, 1.4], [0.48, 0.16, 1.7], [0.62, 0.44, 2.0], [0.2, 0.62, 1.5], [0.42, 0.7, 2.1], [0.58, 0.84, 1.4], [0.86, 0.2, 1.6], [0.8, 0.58, 2.2], [0.3, 0.9, 1.3], [0.7, 0.22, 1.2], [0.9, 0.82, 1.6]].forEach(function (f) {
        g.beginPath();
        g.arc(wx + ww * f[0], wy + wh * f[1], f[2], 0, Math.PI * 2);
        g.fill();
      });
    }
    g.strokeStyle = p.surface;
    g.lineWidth = 4;
    g.globalAlpha = 0.8;
    g.beginPath();
    g.moveTo(wx + ww / 2, wy);
    g.lineTo(wx + ww / 2, wy + wh);
    g.moveTo(wx, wy + wh * 0.6);
    g.lineTo(wx + ww, wy + wh * 0.6);
    g.stroke();
    g.globalAlpha = 1;
    g.restore();
    g.lineWidth = 6;
    g.strokeStyle = p.surface;
    g.stroke();
    g.restore();

    // little desk companions: plant + mug on the left
    g.fillStyle = "#8c6242";
    g.beginPath();
    g.roundRect(cx0 + 70, cy0 + 318, 34, 30, 6);
    g.fill();
    g.fillStyle = "#6f9a76";
    g.beginPath();
    g.ellipse(cx0 + 79, cy0 + 300, 9, 18, -0.4, 0, Math.PI * 2);
    g.ellipse(cx0 + 93, cy0 + 300, 9, 18, 0.35, 0, Math.PI * 2);
    g.ellipse(cx0 + 86, cy0 + 292, 8, 20, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = p.surface;
    g.strokeStyle = "rgba(110, 80, 59, 0.4)";
    g.lineWidth = 2.4;
    g.beginPath();
    g.roundRect(cx0 + 122, cy0 + 318, 28, 30, 6);
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(cx0 + 152, cy0 + 332, 8, -Math.PI / 2, Math.PI / 2);
    g.stroke();

    // fireflies drift through the room at night (DSH 2026-12-17)
    if (p.theme === "firefly") {
      [[0.1, 0.3, 2.2], [0.22, 0.52, 1.8], [0.82, 0.34, 2.6], [0.9, 0.56, 2.0], [0.72, 0.68, 2.2], [0.16, 0.7, 1.8]].forEach(function (f) {
        var fx = cx0 + cw * f[0], fy = cy0 + ch * f[1];
        g.fillStyle = "rgba(242, 232, 120, 0.2)";
        g.beginPath(); g.arc(fx, fy, f[2] * 3.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(255, 248, 168, 0.95)";
        g.beginPath(); g.arc(fx, fy, f[2], 0, Math.PI * 2); g.fill();
      });
    }

    return { cx0: cx0, cy0: cy0, cw: cw, ch: ch };
  }

  function cardEdge(g, box) {
    g.restore();
    g.strokeStyle = "rgba(65, 45, 28, 0.12)";
    g.lineWidth = 2;
    if (g.roundRect) {
      g.beginPath();
      g.roundRect(box.cx0, box.cy0, box.cw, box.ch, 28);
      g.stroke();
    }
  }

  function cardFooter(g, p, box) {
    g.fillStyle = p.accent;
    g.font = "700 13px " + CARD_FONT;
    g.fillText("paulstradecraft.com/mg-mini-demo", box.cx0 + 36, box.cy0 + box.ch - 22);
    g.fillStyle = p.muted;
    g.textAlign = "right";
    g.fillText("🐾", box.cx0 + box.cw - 36, box.cy0 + box.ch - 20);
    g.textAlign = "left";
  }

  function wrapCardText(g, text, maxW) {
    if (g.measureText(text).width <= maxW) return [text];
    var lines = [], cur = "";
    if (text.indexOf(" ") === -1) {
      for (var i = 0; i < text.length; i++) {
        var next = cur + text[i];
        if (cur && g.measureText(next).width > maxW) { lines.push(cur); cur = text[i]; } else cur = next;
      }
      if (cur) lines.push(cur);
      return lines;
    }
    var words = text.split(" ");
    for (var w = 0; w < words.length; w++) {
      var candidate = cur ? cur + " " + words[w] : words[w];
      if (cur && g.measureText(candidate).width > maxW) { lines.push(cur); cur = words[w]; } else cur = candidate;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function cardDownload(c, filename, alt, title, badgeText, returnFocusId) {
    var url = c.cv.toDataURL("image/png");
    var preview = document.getElementById("photoPreview");
    preview.src = url;
    preview.alt = alt;
    var dl = document.getElementById("photoDownload");
    dl.href = url;
    dl.setAttribute("download", filename);
    document.getElementById("photoTitle").textContent = title;
    document.getElementById("photoBadge").textContent = badgeText || "";
    photoReturnEl = returnFocusId || null;
    document.getElementById("photoModal").hidden = false;
    document.body.classList.add("photo-open");
    document.getElementById("photoClose").focus();
  }

  // --- Photo card (P): draw a keepable picture of the desk on a canvas ---------------------------------------
  function takePhoto() {
    scheduleNap();
    clearActiveToy();
    if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
    var p = readCardPalette();
    var t = I18N[lang];
    // Unlock before drawing so the card counts this photo badge too.
    var fresh = unlockBadge("photo");
    var c = newCardCanvas();
    var g = c.g;
    var box = cardBase(g, p);
    var cx0 = box.cx0, cy0 = box.cy0, cw = box.cw, ch = box.ch;

    // shadow + MG (the frame that is on screen right now)
    g.fillStyle = "rgba(94, 58, 28, 0.2)";
    g.beginPath();
    g.ellipse(CARD_W / 2, cy0 + 402, 74, 13, 0, 0, Math.PI * 2);
    g.fill();
    if (img.complete && img.naturalWidth) {
      g.drawImage(img, CARD_W / 2 - 120, cy0 + 142, 240, 260);
      var wearDy = WEAR_FIT[current];
      if (wearCardImg && wearCardImg.complete && wearDy !== undefined) {
        g.drawImage(wearCardImg, CARD_W / 2 - 120, cy0 + 142 + wearDy * 260 / 143, 240, 260);
      }
    }

    // speech bubble
    var bubble = (stateLabel.textContent || "").trim() || pick(t.sayPet);
    g.font = "700 18px " + CARD_FONT;
    var tw = Math.min(540, g.measureText(bubble).width + 46);
    var bx = CARD_W / 2 - tw / 2, by = cy0 + 88, bh = 40;
    g.fillStyle = p.surface;
    g.strokeStyle = "rgba(65, 45, 28, 0.18)";
    g.lineWidth = 1.6;
    g.beginPath();
    if (g.roundRect) g.roundRect(bx, by, tw, bh, 20);
    g.fill();
    g.stroke();
    g.fillStyle = p.ink;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(bubble, CARD_W / 2, by + bh / 2 + 1, tw - 30);
    g.textAlign = "left";
    g.textBaseline = "alphabetic";

    // title + info (date, bond, streak, badges)
    g.fillStyle = p.ink;
    g.font = "800 26px " + CARD_FONT;
    g.fillText("MG — Cozy Desk Pet", cx0 + 36, cy0 + 46);
    var got = BADGE_IDS.filter(function (id) { return !!badges[id]; }).length;
    var info = todayKey + " · " + t.friends[friendIndex(interactions)];
    if (streak >= 2) info += " · " + t.streak(streak);
    info += " · " + t.badgesTitle.replace("{got}", got).replace("{all}", BADGE_IDS.length);
    g.fillStyle = p.muted;
    g.font = "600 14px " + CARD_FONT;
    g.fillText(info, cx0 + 36, cy0 + 72, cw - 300);

    cardFooter(g, p, box);
    cardEdge(g, box);
    setLabel(t.photoHint, 1800);
    cardDownload(c, "mg-cozy-desk-" + todayKey + ".png", t.photoAlt, t.photoTitle, fresh ? t.badgeToast(t.badges.photo) : "", null);
  }

  // --- Favourites card: the same card, filled with the lines you kept -----------------------------------------
  function saveFavoritesCard() {
    var keys = Object.keys(diaryFavs).filter(function (k) { return diaryFavs[k]; }).sort().reverse();
    if (!keys.length) return;
    scheduleNap();
    var t = I18N[lang];
    var p = readCardPalette();
    var c = newCardCanvas();
    var g = c.g;
    var box = cardBase(g, p);
    var cx0 = box.cx0, cy0 = box.cy0, cw = box.cw, ch = box.ch;
    var MAX_ROWS = 4;
    var shown = keys.slice(0, MAX_ROWS);
    var more = keys.length - shown.length;

    g.fillStyle = p.ink;
    g.font = "800 26px " + CARD_FONT;
    g.fillText("♥ " + t.favCardTitle, cx0 + 36, cy0 + 48);
    g.fillStyle = p.muted;
    g.font = "600 14px " + CARD_FONT;
    g.fillText(t.favCardMeta(keys.length, diaryDateLabel(todayKey)), cx0 + 36, cy0 + 74, cw - 300);

    g.font = "600 16px " + CARD_FONT;
    var textW = 430;
    var rows = shown.map(function (key) {
      return { date: diaryDateLabel(key), lines: wrapCardText(g, diaryLineFor(key), textW) };
    });
    var padTop = 22, rowGap = 14, dateH = 18, lineH = 23, padBottom = 18;
    var rowsH = rows.reduce(function (a, r) { return a + dateH + r.lines.length * lineH + rowGap; }, 0) - rowGap;
    var listH = padTop + rowsH + (more ? 26 : 0) + padBottom;
    var panelX = cx0 + 30, panelY = cy0 + 96, panelW = 520;

    g.fillStyle = "rgba(255, 252, 246, 0.82)";
    g.strokeStyle = "rgba(65, 45, 28, 0.14)";
    g.lineWidth = 1.5;
    g.beginPath();
    if (g.roundRect) g.roundRect(panelX, panelY, panelW, listH, 18);
    g.fill();
    g.stroke();

    var y = panelY + padTop;
    rows.forEach(function (r) {
      g.fillStyle = p.accent;
      g.font = "700 14px " + CARD_FONT;
      g.fillText("♥", panelX + 22, y + 1);
      g.fillStyle = p.muted;
      g.font = "600 13px " + CARD_FONT;
      g.fillText(r.date, panelX + 42, y);
      y += dateH;
      g.fillStyle = p.ink;
      g.font = "600 16px " + CARD_FONT;
      r.lines.forEach(function (line) {
        g.fillText(line, panelX + 42, y + 4);
        y += lineH;
      });
      y += rowGap;
    });
    if (more) {
      g.fillStyle = p.muted;
      g.font = "600 13px " + CARD_FONT;
      g.fillText(t.favCardMore(more), panelX + 42, y + 6);
    }

    // MG at the right with a little heart over its head
    var mw = 204, mh = 221, mx = cx0 + cw - 290, my = cy0 + 212;
    g.fillStyle = "rgba(94, 58, 28, 0.2)";
    g.beginPath();
    g.ellipse(mx + mw / 2, my + mh - 6, 62, 11, 0, 0, Math.PI * 2);
    g.fill();
    if (img.complete && img.naturalWidth) g.drawImage(img, mx, my, mw, mh);
    g.fillStyle = p.accent;
    g.font = "700 26px " + CARD_FONT;
    g.textAlign = "center";
    g.fillText("♥", mx + mw / 2, my - 6);
    g.textAlign = "left";

    cardFooter(g, p, box);
    cardEdge(g, box);
    cardDownload(c, "mg-favourite-lines-" + todayKey + ".png", t.favCardAlt, t.favCardTitle, "", "diaryShare");
  }

  function closePhoto() {
    var modal = document.getElementById("photoModal");
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("photo-open");
    var back = photoReturnEl ? document.getElementById(photoReturnEl) : null;
    photoReturnEl = null;
    if (back && !back.hidden) back.focus();
    else document.getElementById("pet").focus();
  }

  // Tapping the diary note: a wiggle, a wave from MG, and the diary badge.
  var diaryNoteEl = document.getElementById("diaryNote");
  if (diaryNoteEl) {
    diaryNoteEl.addEventListener("click", function () {
      if (gameOn) endGame(true);
      scheduleNap();
      playTone("pet");
      unlockBadge("diary");
      play("wave", null, {});
      setLabel(pick(I18N[lang].sayDiary), 1700);
      diaryNoteEl.classList.remove("wiggle");
      void diaryNoteEl.offsetWidth;
      diaryNoteEl.classList.add("wiggle");
      openDiary();
    });
  }

  var diaryPrevEl = document.getElementById("diaryPrev");
  if (diaryPrevEl) {
    diaryPrevEl.addEventListener("click", function () { flipDiary(1); });
    document.getElementById("diaryNext").addEventListener("click", function () { flipDiary(-1); });
    document.getElementById("diaryClose").addEventListener("click", closeDiary);
    document.getElementById("diaryModal").addEventListener("click", function (e) { if (e.target === e.currentTarget) closeDiary(); });
    document.getElementById("diaryFav").addEventListener("click", function () { toggleDiaryFav(dayKeyOffset(diaryView)); });
    document.getElementById("diaryShare").addEventListener("click", saveFavoritesCard);
    document.getElementById("diaryFavsBtn").addEventListener("click", function () { diaryMode = "favs"; applyDiaryMode(); });
    document.getElementById("diaryBack").addEventListener("click", function () { diaryMode = "page"; applyDiaryMode(); renderDiaryPage(false); });
  }

  // --- Stage Click -> Call MG Over ---
  stage.addEventListener("pointerdown", function (e) {
    if (gameOn) { gameAim(e); return; }
    if (e.target.closest("#pet") || e.target.closest(".stage-hud") || e.target.closest("#deskStar") || e.target.closest("#diaryNote")) return;
    // Cute egg: tapping the window swaps day and night.
    if (e.target.closest(".stage-window")) {
      var nextTheme = document.documentElement.dataset.theme === "lamp" ? "sunlit" : "lamp";
      theme = nextTheme;
      applyTheme(nextTheme);
      savePrefs();
      playTone("chime");
      setLabel(I18N[lang].windowToggle, 1600);
      return;
    }
    if (current === "sleep") { wake(); return; }
    // Little desk friends: the books, mug & plant, and the framed picture, answer when tapped.
    if (e.target.closest(".stage-decor")) {
      playTone("pet");
      setLabel(pick(I18N[lang].sayDecor), 1600);
      return;
    }
    if (e.target.closest(".stage-print")) {
      playTone("pet");
      setLabel(pick(I18N[lang].sayFrame), 1600);
      return;
    }
    var sr = stage.getBoundingClientRect();
    var tx = e.clientX - sr.left;
    var ty = e.clientY - sr.top;
    var ripple = document.createElement("span");
    ripple.className = "tap-ripple";
    ripple.style.left = tx + "px";
    ripple.style.top = Math.max(sr.height * 0.56, ty) + "px";
    stage.appendChild(ripple);
    setTimeout(function () { ripple.remove(); }, 540);
    setLabel(I18N[lang].sayCome, 1300);
    walkTo(tx, Math.max(sr.height * 0.56, ty), function () {
      play("wave", null, {});
      bumpMood(3, null);
    });
  });

  // --- Drag & Pet (Pointer Events) ---
  function startRunning(direction) {
    if (dragging) {
      var name = direction === "left" ? "run-left" : "run-right";
      if (current !== name) play(name, null, {});
    }
  }

  function wake() {
    if (current !== "sleep") return;
    scheduleNap();
    playTone("pet");
    play("wake", I18N[lang].sayWake, {});
  }

  pet.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (!e.repeat) petMG();
  });
  pet.addEventListener("click", function (e) {
    if (e.detail === 0) petMG();
  });

  pet.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    e.stopPropagation();
    if (gameOn) { gameAim(e); return; }
    if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
    dragging = true;
    movedDuringDrag = false;
    activePointerId = e.pointerId;
    pet.classList.add("dragging");
    var rect = pet.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    lastMoveX = e.clientX;
    lastMoveAt = performance.now();
    velX = 0;
    try { pet.setPointerCapture(e.pointerId); } catch (_) {}
    // No run here: a tap answers with a pet reaction, and movement starts the run in pointermove.
  });

  pet.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    e.preventDefault();
    if (activePointerId !== undefined && e.pointerId !== activePointerId) return;
    var dx = e.clientX - lastMoveX;
    var nowMs = performance.now();
    var dt = Math.max(1, nowMs - lastMoveAt);
    lastMoveAt = nowMs;
    if (Math.abs(dx) > 1) velX = dx / dt;
    if (Math.abs(e.clientX - offsetX - pet.offsetLeft) > dragThreshold || Math.abs(e.clientY - offsetY - pet.offsetTop) > dragThreshold) {
      movedDuringDrag = true;
      if (current === "sleep") startRunning(dx < 0 ? "left" : "right");
    }
    lastMoveX = e.clientX;
    var stageRect = stage.getBoundingClientRect();
    var x = Math.max(0, Math.min(stageRect.width - pet.offsetWidth, e.clientX - stageRect.left - offsetX));
    var y = Math.max(0, Math.min(stageRect.height - pet.offsetHeight, e.clientY - stageRect.top - offsetY));
    pet.style.left = x + "px";
    pet.style.top = y + "px";
    pet.style.transform = "none";
    pawPrint(x + pet.offsetWidth / 2, y + pet.offsetHeight * 0.42);
    if (Math.abs(dx) > 2) startRunning(dx < 0 ? "left" : "right");
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    pet.classList.remove("dragging");
    if (e && e.pointerId !== undefined) {
      try { pet.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    if (!movedDuringDrag) {
      if (current === "sleep") wake();
      else petMG(e);
      return;
    }
    // Cute: throw MG and it skids on to a landing spot, squashes, and beams.
    var thrown = !reducedMotion.matches && Math.abs(velX) > 0.55;
    if (thrown) {
      unlockBadge("throw");
      checkDaily("throw");
      var start = petCenter();
      var target = clampPetPosition(start.x + Math.max(-1, Math.min(1, velX)) * 190, start.y);
      velX = 0;
      setLabel(pick(I18N[lang].sayThrow), 1400);
      walkTo(target.x, target.y, function () {
        var pos = petCenter();
        spawnParticle(pos.x, pos.y - 46, "💨", "var(--muted)");
        play("happy", null, {});
        bumpMood(4, null);
        setTimeout(function () { if (!dragging && current === "happy") returnToIdle(); }, 900);
      });
      return;
    }
    velX = 0;
    unlockBadge("walk");
    returnToIdle();
  }
  pet.addEventListener("pointerup", endDrag);
  pet.addEventListener("pointercancel", endDrag);

  // Only visible, quiet time counts toward a nap. No happiness penalty.
  function scheduleNap(delay) {
    clearTimeout(napTimer);
    if (document.hidden) return;
    napTimer = setTimeout(function () {
      if (document.hidden || current === "sleep") return;
      if (dragging || activeToyEl || moveRaf || starActive || gameOn) { scheduleNap(5000); return; }
      play("sleep", I18N[lang].saySleep, { stickyLabel: true });
    }, delay || (isLateNight() ? 30000 : 60000));
  }

  document.addEventListener("pointerdown", function () { scheduleNap(); }, true);
  document.addEventListener("keydown", function (event) { if (!event.repeat) scheduleNap(); }, true);

  // --- Autonomous Cozy Life Loop ---
  function scheduleAutoWander() {
    if (autoTimer) clearTimeout(autoTimer);
    if (!autoWander || document.hidden) return;
    autoTimer = setTimeout(function () {
      if (autoWander && !document.hidden && !dragging && !activeToyEl && !moveRaf && !starActive && !gameOn && current === "idle") {
        var r = Math.random();
        var sr = stage.getBoundingClientRect();
        if (reducedMotion.matches) {
          play("wave", pick(I18N[lang].sayAuto), {});
        } else if (r < 0.55) {
          var rx = sr.width * (0.2 + Math.random() * 0.6);
          var ry = sr.height * (0.58 + Math.random() * 0.22);
          walkTo(rx, ry, function () {
            if (Math.random() < 0.5) play("cute", pick(I18N[lang].sayAuto), {});
            else returnToIdle();
          });
        } else if (r < 0.78) {
          play("think", pick(I18N[lang].sayAuto), {});
          setTimeout(function () { if (current === "think" && !dragging) returnToIdle(); }, 2500);
        } else {
          play("wave", pick(I18N[lang].sayAuto), {});
        }
      }
      scheduleAutoWander();
    }, 6200 + Math.random() * 3500);
  }

  // --- Theme & Language ---
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll(".theme-pill").forEach(function (btn) {
      var active = btn.dataset.themePick === theme;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }
  document.querySelectorAll(".theme-pill").forEach(function (btn) {
    btn.addEventListener("click", function () {
      theme = btn.dataset.themePick;
      applyTheme(theme);
      savePrefs();
    });
  });

  // Optional, untimed star hunt. Existing toy/drag controls stay available.
  var starsButton = document.getElementById("btnStars");
  var deskStar = document.getElementById("deskStar");
  var STAR_TRAILS = [
    [[20,73], [77,73], [35,38]],
    [[76,41], [21,61], [65,69]],
    [[23,39], [72,57], [44,76]]
  ];
  var trailIndex = Math.floor(Math.random() * STAR_TRAILS.length);
  var starTrail = STAR_TRAILS[trailIndex];
  var starCount = 0;
  var starActive = false;
  var musicButton = document.getElementById("btnMusic");
  var musicNextButton = document.getElementById("btnMusicNext");
  // Paul 2026-12-16: the desk now plays excerpts of the portfolio's own pieces, so the list comes from the markup.
  var musicEls = Array.prototype.slice.call(document.querySelectorAll(".desk-music"));
  // Order is the play order — the first four stay exactly as they were; the fifth is the new First Train After Rain.
  // The first four are 80 kbps excerpts; the fifth is the full 61.5 s recording shared with the Music Lounge.
  var MUSIC_TRACKS = [
    { title: "musicTrackBund", id: "bund-swing", excerpt: true },
    { title: "musicTrackGame", id: "late-night-game", excerpt: true },
    { title: "musicTrackAdagio", id: "adagio", excerpt: true },
    { title: "musicTrackAlley", id: "afternoon-alley", excerpt: true },
    { title: "musicTrackFirstTrain", id: "first-train", isNew: true }
  ];
  var musicIndex = 0;
  var musicFailed = false;
  musicEls.forEach(function (el) { el.volume = 0.82; });
  function currentMusic() { return musicEls[musicIndex]; }
  function pauseAllMusic() { musicEls.forEach(function (el) { el.pause(); }); }

  function updateExtras() {
    var t = I18N[lang];
    document.getElementById("starsAction").textContent = starActive ? t.starStop : (starCount === 3 ? t.starAgain : t.starStart);
    document.getElementById("starProgress").textContent = starActive ? t.starStep(starCount) : (starCount === 3 ? t.starWin : t.starIntro);
    if (starActive) {
      deskStar.style.left = starTrail[starCount][0] + "%";
      deskStar.style.top = starTrail[starCount][1] + "%";
      deskStar.setAttribute("aria-label", t.starName(starCount + 1));
    }
    deskStar.hidden = !starActive;
    document.getElementById("musicAction").textContent = currentMusic().paused ? t.musicPlay : t.musicPause;
    var track = MUSIC_TRACKS[musicIndex];
    var trackName = t[track.title];
    var musicTrackEl = document.getElementById("musicTrack");
    musicTrackEl.textContent = musicFailed ? t.musicError : (track.excerpt ? t.musicExcerpt(trackName) : t.musicFullTrack(trackName));
    musicTrackEl.dataset.track = track.id;
    document.getElementById("musicNew").hidden = !(track.isNew && !musicFailed);
    var musicLink = document.getElementById("musicFull");
    musicLink.textContent = t.musicFull(trackName);
    musicLink.href = "/music-lounge/?lang=" + lang + "#" + track.id;
    document.getElementById("garagePortal").href = "https://paulstradecraft.com/?lang=" + lang + "#garage-branch-light-tech";
    // Cute: while the desk waltz plays, the resting cat sways gently with it.
    stage.classList.toggle("music-on", !currentMusic().paused);
  }

  starsButton.addEventListener("click", function (e) {
    starActive = !starActive;
    if (starActive) {
      starTrail = STAR_TRAILS[trailIndex];
      trailIndex = (trailIndex + 1) % STAR_TRAILS.length;
    }
    starCount = 0;
    setLabel(null);
    updateExtras();
    if (starActive && e.detail === 0) deskStar.focus();
  });
  deskStar.addEventListener("click", function (e) {
    if (!starActive || gameOn) return;
    var sr = stage.getBoundingClientRect(), br = deskStar.getBoundingClientRect();
    spawnParticle(br.left - sr.left + br.width / 2, br.top - sr.top + br.height / 2, "✦", "var(--gold)");
    starCount += 1;
    checkDaily("star");
    if (starCount >= starTrail.length) {
      starActive = false;
      play("wave", null, {});
      playTone("chime");
      bumpMood(12, I18N[lang].starWin);
      unlockBadge("stars");
      celebrateBurst();
      if (e.detail === 0) starsButton.focus();
    } else {
      playTone("pet");
    }
    updateExtras();
  });

  function playCurrentMusic() {
    var el = currentMusic();
    musicEls.forEach(function (other) { if (other !== el) other.pause(); });
    musicFailed = false;
    el.play().catch(function (e) {
      if (e.name === "AbortError") return;
      musicFailed = true;
      updateExtras();
    });
    updateExtras();
  }
  musicButton.addEventListener("click", function () {
    var el = currentMusic();
    if (el.paused) playCurrentMusic();
    else el.pause();
    updateExtras();
  });
  if (musicNextButton) {
    musicNextButton.addEventListener("click", function () {
      var wasPlaying = !currentMusic().paused;
      pauseAllMusic();
      musicIndex = (musicIndex + 1) % musicEls.length;
      musicFailed = false;
      playTone("chime");
      updateExtras();
      if (wasPlaying) playCurrentMusic();
    });
  }
  musicEls.forEach(function (el) {
    el.addEventListener("play", function () {
      musicEls.forEach(function (other) { if (other !== el) other.pause(); });
      unlockBadge("music");
      checkDaily("music");
      updateExtras();
    });
    el.addEventListener("pause", updateExtras);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pauseAllMusic();
    scheduleNap();
    scheduleAutoWander();
  });
  window.addEventListener("pagehide", function () { pauseAllMusic(); });

  function applyLanguage() {
    var t = I18N[lang];
    var fill = function (s) { return String(s).replace("{n}", STATE_COUNT); };
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    document.title = t.docTitle;
    document.getElementById("backLink").textContent = t.back;
    document.getElementById("backLink").href = "https://paulstradecraft.com/" + (lang === "en" ? "?lang=en" : "") + "#garage";
    document.getElementById("uiTitle").textContent = t.title;
    document.getElementById("uiBadge").textContent = fill(t.badge);
    document.getElementById("uiSubtitle").textContent = t.sub;
    document.getElementById("greet").textContent = greetingText();
    document.getElementById("btnMusicNext").setAttribute("aria-label", t.musicNext);
    document.getElementById("moodLabel").textContent = t.moodLabel;
    petCountLabel.textContent = t.countFmt(interactions);
    document.getElementById("btnAuto").textContent = autoWander ? t.autoOn : t.autoOff;
    document.getElementById("btnSound").textContent = soundOn ? t.soundOn : t.soundOff;
    document.getElementById("langSwitch").textContent = lang === "zh" ? "EN" : "繁中";
    document.getElementById("stageHint").textContent = t.hint;
    pet.setAttribute("aria-label", lang === "zh" ? "摸摸 MG 或叫醒牠" : "Pet or wake MG");
    if (current === "sleep") setLabel(t.saySleep);
    document.getElementById("shortcutHint").textContent = t.shortcuts;
    document.getElementById("posesTitle").textContent = fill(t.posesTitle);
    document.getElementById("footerTag").textContent = fill(t.footerTag);
    document.getElementById("footerNote").textContent = t.footerNote;
    if (document.getElementById("btnGame") && typeof updateGameUi === "function") updateGameUi();
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var k = el.dataset.i18n;
      if (t[k]) el.textContent = t[k];
    });
    updateExtras();
    updateBadges();
    updateDaily();
    updateDiary();
    if (hintBadgeId) showBadgeHint(hintBadgeId);
    reflectMood();
    document.querySelector(".stage-window").title = t.windowHint;
    Object.keys(t.poses).forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.textContent = t.poses[id];
    });
  }

  document.getElementById("langSwitch").addEventListener("click", function () {
    lang = lang === "zh" ? "en" : "zh";
    var url = new URL(window.location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    applyLanguage();
    savePrefs();
  });

  document.getElementById("btnAuto").addEventListener("click", function (e) {
    autoWander = !autoWander;
    e.currentTarget.classList.toggle("is-on", autoWander);
    e.currentTarget.setAttribute("aria-pressed", String(autoWander));
    savePrefs();
    applyLanguage();
    if (autoWander) scheduleAutoWander();
  });

  document.getElementById("btnSound").addEventListener("click", function (e) {
    soundOn = !soundOn;
    e.currentTarget.classList.toggle("is-on", soundOn);
    e.currentTarget.setAttribute("aria-pressed", String(soundOn));
    savePrefs();
    applyLanguage();
    if (soundOn) playTone("chime");
  });

  // Reflect the remembered toggles on the buttons at load time.
  function syncToggles() {
    var autoBtn = document.getElementById("btnAuto");
    autoBtn.classList.toggle("is-on", autoWander);
    autoBtn.setAttribute("aria-pressed", String(autoWander));
    var soundBtn = document.getElementById("btnSound");
    soundBtn.classList.toggle("is-on", soundOn);
    soundBtn.setAttribute("aria-pressed", String(soundOn));
  }

  // --- Controls ---
  function bind(id, state, labelFn) {
    document.getElementById(id).addEventListener("click", function () {
      clearActiveToy();
      if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
      play(state, typeof labelFn === "function" ? labelFn() : labelFn, state === "sleep" ? { stickyLabel: true } : {});
      if (state === "heart" || state === "dance" || state === "happy") playTone("pet");
      else if (state === "jump") playTone("boing");
    });
  }
  bind("btnWave", "wave", "Wave!");
  bind("btnCute", "cute", "Cute!");
  bind("btnJump", "jump", "Jump!");
  bind("btnSleep", "sleep", function () { return I18N[lang].saySleep; });
  bind("btnDance", "dance", "Dance!");
  bind("btnHappy", "happy", "Happy!");
  bind("btnThink", "think", "Think...");
  bind("btnExcited", "excited", "Excited!");
  bind("btnHeart", "heart", "Heart!");
  bind("btnBlush", "blush", "Blush!");

  document.getElementById("btnTreat").addEventListener("click", spawnFishTreat);
  document.getElementById("btnYarn").addEventListener("click", spawnYarnBall);
  document.getElementById("btnWand").addEventListener("click", spawnWand);
  document.getElementById("btnBox").addEventListener("click", spawnBox);
  document.getElementById("btnLaser").addEventListener("click", spawnLaser);
  document.getElementById("btnPhoto").addEventListener("click", takePhoto);
  document.getElementById("photoClose").addEventListener("click", closePhoto);
  document.getElementById("photoModal").addEventListener("click", function (e) { if (e.target === e.currentTarget) closePhoto(); });
  document.getElementById("btnPetNow").addEventListener("click", function () { petMG(); });
  document.getElementById("btnReset").addEventListener("click", function () {
    clearActiveToy();
    if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
    pet.style.left = "";
    pet.style.top = "";
    pet.style.transform = "";
    returnToIdle();
    setLabel(null);
  });

  document.addEventListener("keydown", function (e) {
    var map = { w: "wave", c: "cute", j: "jump", s: "sleep", d: "dance", h: "happy", k: "think", x: "excited", l: "heart", b: "blush" };
    var key = e.key.toLowerCase();
    if (key === "escape") {
      if (!document.getElementById("photoModal").hidden) closePhoto();
      else if (!document.getElementById("diaryModal").hidden) closeDiary();
      else document.getElementById("btnReset").click();
      return;
    }
    if (!document.getElementById("photoModal").hidden) return;
    if (!document.getElementById("diaryModal").hidden) {
      if (diaryMode === "page") {
        if (key === "arrowleft") { e.preventDefault(); flipDiary(1); }
        else if (key === "arrowright") { e.preventDefault(); flipDiary(-1); }
      }
      return;
    }
    if (key === "t") spawnFishTreat();
    else if (key === "y") spawnYarnBall();
    else if (key === "f") spawnWand();
    else if (key === "g") spawnBox();
    else if (key === "r") spawnLaser();
    else if (key === "p") takePhoto();
    else if (key === "m") document.getElementById("btnSound").click();
    else if (map[key]) play(map[key], null, {});
  });

  // --- Mini game: catch the falling fish for 15 seconds ------------------------------------------------------
  var gameOn = false, gameRaf = 0, gameFish = [], gameScore = 0, gameEndAt = 0, gameNextAt = 0, gameLast = 0;
  var gameX = 0, gameY = 0, gameAimX = 0, gameHudEl = null;
  var gameBest = Number.isSafeInteger(prefs.gameBest) && prefs.gameBest > 0 ? prefs.gameBest : 0;
  var GAME_MS = 15000;
  function isLateNight() { var h = new Date().getHours(); return h >= 22 || h < 5; }
  function gameAim(e) {
    var sr = stage.getBoundingClientRect();
    gameAimX = e.clientX - sr.left;
  }
  function updateGameUi() {
    var t = I18N[lang];
    document.getElementById("gameAction").textContent = gameOn ? t.gameStop : (gameBest ? t.gameAgain : t.gameStart);
    document.getElementById("gameBest").textContent = gameBest ? t.gameBestLine(gameBest) : t.gameIntro;
    document.getElementById("btnGame").setAttribute("aria-pressed", String(gameOn));
  }
  function startGame() {
    if (gameOn) { endGame(true); return; }
    clearActiveToy();
    // A timed round takes over the stage: put an untimed star hunt away first (the trail is redrawn next time).
    if (starActive) { starActive = false; updateExtras(); }
    if (moveRaf) { cancelAnimationFrame(moveRaf); moveRaf = 0; }
    var sr = stage.getBoundingClientRect();
    var c = petCenter();
    var h = pet.offsetHeight || 138;
    gameOn = true;
    gameScore = 0;
    gameFish = [];
    gameX = c.x;
    gameAimX = c.x;
    gameY = Math.max(sr.height * 0.6, Math.min(sr.height - h / 2 - 14, sr.height * 0.74));
    stage.classList.add("game-on");
    gameHudEl = document.createElement("div");
    gameHudEl.className = "game-hud";
    gameHudEl.setAttribute("role", "status");
    stage.appendChild(gameHudEl);
    var now = performance.now();
    gameEndAt = now + GAME_MS;
    gameNextAt = now + 450;
    gameLast = now;
    play("idle", null, {});
    setLabel(I18N[lang].gameGo, 1800);
    playTone("chime");
    updateGameUi();
    gameRaf = requestAnimationFrame(gameTick);
  }
  function dropFish(sr, progress) {
    var golden = Math.random() < 0.12;
    var el = document.createElement("div");
    el.className = "game-fish" + (golden ? " golden" : "");
    el.innerHTML = '<svg width="38" height="26" viewBox="0 0 44 30"><path d="M9 15C14 5 27 5 33 13L41 7 39 15 41 23 33 17C27 25 14 25 9 15Z" fill="' + (golden ? "#FFD24A" : "#F2B863") + '" stroke="#5A391E" stroke-width="2.4" stroke-linejoin="round"/><circle cx="17" cy="13" r="2" fill="#5A391E"/></svg>';
    var x = 30 + Math.random() * Math.max(40, sr.width - 60);
    el.style.left = x + "px";
    el.style.top = "-30px";
    stage.appendChild(el);
    var fallMs = 2000 - progress * 750;
    gameFish.push({ el: el, x: x, y: -30, v: (gameY + 40) / fallMs, golden: golden, done: false });
  }
  function gameTick(now) {
    if (!gameOn) return;
    var dt = Math.min(48, now - gameLast);
    gameLast = now;
    var sr = stage.getBoundingClientRect();
    var w = pet.offsetWidth || 128;
    var h = pet.offsetHeight || 138;
    var progress = Math.min(1, 1 - (gameEndAt - now) / GAME_MS);
    // MG trots toward where you point
    var dx = gameAimX - gameX;
    if (Math.abs(dx) > 3) {
      gameX += Math.max(-0.75 * dt, Math.min(0.75 * dt, dx * 0.22));
      var dir = dx < 0 ? "run-left" : "run-right";
      if (current !== dir) play(dir, null, {});
    } else if (current === "run-left" || current === "run-right") {
      play("idle", null, {});
    }
    gameX = Math.max(w / 2 + 8, Math.min(sr.width - w / 2 - 8, gameX));
    pet.style.left = (gameX - w / 2) + "px";
    pet.style.top = (gameY - h / 2) + "px";
    pet.style.transform = "none";
    if (now >= gameNextAt) {
      dropFish(sr, progress);
      gameNextAt = now + 560 + Math.random() * 360 - progress * 230;
    }
    var catchY = gameY - h * 0.38;
    gameFish.forEach(function (f) {
      if (f.done) return;
      f.y += f.v * dt;
      f.el.style.top = f.y + "px";
      if (f.y >= catchY && f.y <= catchY + 26 && Math.abs(f.x - gameX) < w * 0.44) {
        f.done = true;
        gameScore += f.golden ? 3 : 1;
        f.el.classList.add("caught");
        spawnParticle(f.x, catchY - 10, f.golden ? "+3" : "+1", "var(--gold)");
        playTone(f.golden ? "chime" : "treat");
        setTimeout(function () { f.el.remove(); }, 260);
      } else if (f.y > gameY + h * 0.42) {
        f.done = true;
        f.el.classList.add("missed");
        setTimeout(function () { f.el.remove(); }, 420);
      }
    });
    gameFish = gameFish.filter(function (f) { return !f.done; });
    gameHudEl.textContent = I18N[lang].gameHud(gameScore, Math.max(0, Math.ceil((gameEndAt - now) / 1000)));
    if (now >= gameEndAt) { endGame(false); return; }
    gameRaf = requestAnimationFrame(gameTick);
  }
  function endGame(cancelled) {
    if (!gameOn) return;
    gameOn = false;
    if (gameRaf) { cancelAnimationFrame(gameRaf); gameRaf = 0; }
    gameFish.forEach(function (f) { f.el.remove(); });
    gameFish = [];
    stage.querySelectorAll(".game-fish").forEach(function (el) { el.remove(); });
    if (gameHudEl) { gameHudEl.remove(); gameHudEl = null; }
    stage.classList.remove("game-on");
    scheduleNap();
    if (cancelled) { returnToIdle(); updateGameUi(); return; }
    var fresh = gameScore > gameBest;
    if (fresh) gameBest = gameScore;
    play(gameScore >= 8 ? "heart" : "happy", null, {});
    if (gameScore > 0) celebrateBurst();
    bumpMood(Math.min(18, 4 + gameScore), I18N[lang].gameEnd(gameScore, gameBest, fresh));
    setLabel(I18N[lang].gameEnd(gameScore, gameBest, fresh), 3200);
    savePrefs();
    updateGameUi();
    setTimeout(function () { if (!gameOn && !dragging && (current === "heart" || current === "happy")) returnToIdle(); }, 2600);
  }
  document.getElementById("btnGame").addEventListener("click", startGame);
  stage.addEventListener("pointermove", function (e) {
    if (gameOn) gameAim(e);
  });
  // While a round runs, any other action first stops it (cancelled, exactly like 停止 / Escape) and then does its
  // thing - so no round ticks on behind a photo card, the diary book or a spawned toy. Ambient toggles (sound, free
  // roam, language, music) and the game button itself leave the round alone.
  var GAME_KEEPS_ROUND = ["btnGame", "btnSound", "btnAuto", "langSwitch", "btnMusic", "btnMusicNext"];
  var GAME_ACTION_KEYS = "tyfgrpwcjsdhkxlb"; // the toy and pose shortcuts; "m" (sound) is ambient
  document.addEventListener("click", function (e) {
    if (!gameOn || !e.target || !e.target.closest) return;
    var control = e.target.closest("button, a");
    if (!control) return; // tapping the desk itself only steers MG
    if (GAME_KEEPS_ROUND.indexOf(control.id) >= 0) return;
    endGame(true);
  }, true);
  document.addEventListener("keydown", function (e) {
    if (!gameOn) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      gameAimX = gameX + (e.key === "ArrowLeft" ? -90 : 90);
    } else if (e.key === "Escape") {
      endGame(true);
    } else {
      var k = String(e.key || "").toLowerCase();
      if (k.length === 1 && GAME_ACTION_KEYS.indexOf(k) >= 0) endGame(true);
    }
  }, true);

  // --- One small surprise a day: a bird at the window, or a little letter on the desk ----------------------
  function showSurprise(kind) {
    if (gameOn) { setTimeout(function () { showSurprise(kind); }, 12000); return; }
    if (document.querySelector(".stage-bird, .stage-letter")) return;
    var t = I18N[lang];
    // The day counts as seen once the surprise is tapped; a bird that flies by unnoticed comes back later.
    function seen() { prefs.surpriseDay = todayKey; savePrefs(); }
    var el = document.createElement("button");
    el.type = "button";
    if (kind === "bird") {
      var win = document.querySelector(".stage-window").getBoundingClientRect();
      var sr = stage.getBoundingClientRect();
      el.className = "stage-bird";
      el.setAttribute("aria-label", lang === "zh" ? "窗外的小鳥" : "A bird at the window");
      el.style.left = (win.left - sr.left + win.width * 0.1) + "px";
      el.style.top = (win.top - sr.top + win.height * 0.28) + "px";
      el.style.setProperty("--fly", Math.round(win.width * 0.75) + "px");
      el.innerHTML = '<svg width="40" height="29" viewBox="0 0 30 22"><path class="bird-wing" d="M10 11Q14 1 19 9" fill="#5b6b7a"/><ellipse cx="14" cy="13" rx="9" ry="6" fill="#6f8292"/><circle cx="21" cy="10" r="4.2" fill="#6f8292"/><circle cx="22.4" cy="9.2" r="1" fill="#fff"/><path d="M25 10l4 1-4 1.2z" fill="#f2a33a"/><path d="M6 12 1 10l3 4z" fill="#5b6b7a"/></svg>';
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        seen();
        play("think", t.birdSay, {});
        playTone("chime");
        bumpMood(5, null);
        setTimeout(function () { if (current === "think" && !dragging) returnToIdle(); }, 2400);
        el.classList.add("gone");
        setTimeout(function () { el.remove(); }, 500);
      });
      setTimeout(function () {
        if (!el.isConnected) return;
        el.remove();
        if (prefs.surpriseDay !== todayKey) setTimeout(function () { showSurprise(kind); }, 90000 + Math.random() * 60000);
      }, 9000);
    } else {
      el.className = "stage-letter";
      el.setAttribute("aria-label", lang === "zh" ? "一封小信" : "A little letter");
      el.innerHTML = '<svg width="40" height="30" viewBox="0 0 40 30"><rect x="1.5" y="3" width="37" height="25" rx="3" fill="#fffaf0" stroke="#c98f32" stroke-width="1.6"/><path d="M2 4l18 13L38 4" fill="none" stroke="#c98f32" stroke-width="1.6"/><path d="M20 21.5c-3-2.2-5-3.6-5-5.4 0-1.3 1-2.2 2.2-2.2.9 0 1.6.5 2.8 1.6 1.2-1.1 1.9-1.6 2.8-1.6 1.2 0 2.2.9 2.2 2.2 0 1.8-2 3.2-5 5.4z" fill="#e0563a"/></svg>';
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        seen();
        play("heart", pick(t.letterSay), {});
        playTone("chime");
        bumpMood(6, null);
        setTimeout(function () { if (current === "heart" && !dragging) returnToIdle(); }, 2600);
        el.classList.add("gone");
        setTimeout(function () { el.remove(); }, 500);
      });
    }
    el.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); });
    stage.appendChild(el);
  }
  function scheduleSurprise() {
    if (prefs.surpriseDay === todayKey) return;
    var kind = (parseInt(todayKey.replace(/\D/g, ""), 10) % 2) ? "bird" : "letter";
    setTimeout(function () {
      if (gameOn || document.hidden) { setTimeout(function () { showSurprise(kind); }, 20000); return; }
      showSurprise(kind);
    }, 40000 + Math.random() * 20000);
  }

  document.getElementById("wardrobe").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-wear]");
    if (!b) return;
    putOnWear(b.dataset.wear, true);
    var t = I18N[lang];
    if (WEAR_FIT[current] === undefined) returnToIdle();
    setLabel(t.sayWear[wear], 2400);
    if (wear !== "none") { var c = petCenter(); spawnParticle(c.x, c.y - 60, "✨", "var(--gold)"); }
    playTone("pet");
  });
  // Paul 2026-12-17: on a phone the desk is longer than the first screen, so the toys / poses / wardrobe / game /
  // star buttons sit below it. Tapping one of them glides the desk back into view so the reaction is actually seen
  // (the button's own handler runs first; desktop and reduced-motion are untouched / instant).
  var REVEAL_ON_TAP = { btnTreat: 1, btnYarn: 1, btnWand: 1, btnBox: 1, btnLaser: 1, btnPetNow: 1, btnReset: 1, btnGame: 1, btnStars: 1 };
  function revealDeskOnPhone() {
    if (!window.matchMedia("(max-width: 600px)").matches) return;
    var r = stage.getBoundingClientRect();
    if (r.top >= 4 && r.bottom <= window.innerHeight - 4) return; // the whole window is already on screen
    var reduce = reducedMotion && reducedMotion.matches;
    try { stage.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }
    catch (_) { window.scrollTo(0, stage.getBoundingClientRect().top + window.scrollY); }
  }
  document.addEventListener("click", function (e) {
    if (!e.target || !e.target.closest) return;
    var ctrl = e.target.closest("button");
    if (!ctrl) return;
    if (!(REVEAL_ON_TAP[ctrl.id] || ctrl.closest("#poseControls") || ctrl.closest("#wardrobe"))) return;
    setTimeout(revealDeskOnPhone, 0); // after the button's own handler (toy spawn / pose swap / game start)
  });
  putOnWear(wear, false);
  updateGameUi();
  scheduleSurprise();

  lastFriendIndex = friendIndex(interactions);
  if (streak >= 7) stage.classList.add("loyal");
  savePrefs();
  applyTheme(theme);
  syncToggles();
  applyLanguage();
  if (streak >= 7 && prefs.streakGift !== todayKey) {
    prefs.streakGift = todayKey;
    savePrefs();
    setTimeout(function () { badgeToast(I18N[lang].streakGift(streak)); }, 1400);
  }
  reflectMood();
  play("idle", null, {});
  scheduleAutoWander();
  scheduleNap();
})();
