import { firstLamps } from "/music-lounge/first-lamps-of-dusk.js?v=auto";
import { bayWindows } from "/music-lounge/windows-at-the-bay.js?v=auto";
import { landing } from "/music-lounge/lights-at-the-landing.js?v=auto";
import { firstTrain } from "/music-lounge/first-train.js?v=auto";
import { initTravelDoor } from "../travel-door.js?v=auto";

const ROOM_TITLE = "Room 04｜Shanghai, Slowly";

// Room 04 | Shanghai, Slowly. The page: title, the room, five mood buttons, the barista robot (tap it) and a paper note (tap it).
// Paul 2026-12-26 picked the greeting, the robot's mood lines, the note (kept), the menu picks and the board footer (1C 2B 3A 4B 5B).
const COPY = {
  zh: {
    title: ROOM_TITLE, subtitle: "上海·慢板",
    place: "ROOM 04 · 上海慢板", welcome: "石庫門前的雨剛停。電車駛過街角，窗邊的橘貓還在睡，咖啡已經端上桌。",
    cover: "上海紅磚咖啡館，窗外是電車和東方明珠，機器人咖啡師在吧台為客人準備咖啡。",
    lead: "上海街角的紅磚慢板咖啡館，窗邊光影與橡木吧台靜候入座。拖曳環顧空間，輕點黑板、機器人、唱機與冰滴塔，還有角落那隻愛曬太陽的橘貓，隨不同時段感受光線流轉。",
    leadShort: "上海街角的紅磚慢板咖啡館。拖曳環顧，輕點黑板、機器人、唱機和橘貓，看光線隨時段流轉。",
    note: "概念空間習作｜非實際營業店面。封面與窗外新天地街景皆為 Paul 與 AI 協作繪製之氛圍概念畫。",
    otherRooms: "← 其他房間", otherRoomsLabel: "前往其他 ROOMVERSE 房間", lang: "EN", languageLabel: "切換為英文",
    portfolioHome: "⌂ 作品集首頁", portfolioHomeLabel: "回到作品集首頁",
    fullScreen: "全螢幕", exitFullScreen: "退出", portal: "傳送門", viewsLabel: "選擇視角",
    enter: "進來咖啡廳坐坐", loading: "房間準備中…", failed: "這台裝置無法開啟 3D 場景。", canvas: "Room 04 上海咖啡廳的 3D 房間", moodsLabel: "選擇時段與天氣",
    robotLabel: "咖啡師機器人：點我說話", noteLabel: "吧台上的小便條：點開讀", printerLabel: "小票機：點一下印一張慢板小票", recordLabel: "唱機：點一下播放，再點一下停止", morningLine: "♪ 早安咖啡。☕ 114 BPM 陽光 D 大調，木箱鼓、鋼琴和鐵琴輕快開場。再點一下就停。", waltzLine: "♪ 週日華爾滋。🎹 三拍子的鋼琴，在午後慢慢轉圈。再點一下就換下一首。", duskLine: "♪ 初燈時分。再點一下就停。", bayLine: "♪ 海灣傍晚的窗。再點一下就停。", landingLine: "♪ 渡口的燈。再點一下就停。", trainLine: "♪ 雨霽首班車。雨停了，尼龍弦接著唱。再點一下就停。", goldenLine: "♪ 金色潮汐。🌅 112 BPM 陽光 F 大調，平台鋼琴、長笛、寬廣墊音與 808 律動。再點一下就停。", dayLine: "♪ 午後上行。🎹 一個小主題慢慢長大，bossa 的鼓在後面輕推。再點一下就停。", epicLine: "♪ 追劇夜。🎻 低音鋼琴、顫音弦樂和銅管慢慢堆高，像一部電影的片頭。再點一下就停。", recordLines: ["♪ 慢板，三十三轉。🎷 開著聲音聽聽看。", "♪ 午後弄堂，四十五轉。🎶 四首會一直接著放，點唱盤就停。", "♪ 夜色外灘，七十八轉。🌃 霓虹和老爵士。", "♪ 十里洋場，七十八轉。🎺 單簧管和小號的搖擺樂，開心地喝杯咖啡！"], recordHint: "點一下唱盤，聽聽音樂 🎷", dripLabel: "冰滴塔：點一下開始，再點一下停止", dripLine: "冰滴，一滴一滴慢慢來。", robotLine: "歡迎光臨，今天想喝點什麼？", robotChoose: "看看其他房間",
    guideTitle: "先試這三個", guideClose: "知道了 ×", guideOpen: "再看一次玩法提示",
    guideTips: ["下方換個時段，試試「黃金時刻」。", "點吧台的機器人咖啡師，聽它說話。", "按「隨機搭一間咖啡廳」，換一間新的店。"],
    splitPaul: "Paul 決定：方向、品味、要不要上線。", splitAi: "AI 做：概念圖、3D、程式和曲子。", splitHow: "看完整製作過程 →",
    moreSwaps: "更多搭配",
    randomLook: "隨機搭一間咖啡廳", resetLook: "回到預設搭配", swapsTitle: "換搭配", randomDone: "已幫你搭了一間新的咖啡廳。",
    groups: {
      brick: ["磚牆", { red: "老紅磚", umber: "赭褐磚", grey: "灰磚", dusty: "灰粉磚", white: "白磚（刷白老磚）", dark: "深色老磚" }],
      counter: ["吧台木色", { honey: "蜂蜜橡木", walnut: "胡桃木", pale: "淺橡木", grey: "灰洗橡木" }],
      back: ["後吧台與護牆板", { olive: "橄欖綠", navy: "海軍藍", terracotta: "赭紅", charcoal: "炭灰", sage: "鼠尾草綠" }],
      wall: ["牆面漆色", { warm: "暖白", blush: "霧粉", mist: "霧綠", butter: "奶油黃", grey: "淺灰" }],
      wallpaper: ["壁紙", { none: "不貼，用漆色", stripe: "細條紋（Room 01）", botanical: "淡色植紋（Room 01）", grasscloth: "暖燕麥草織（Room 01）", sagewash: "鼠尾草石灰洗（Room 01）", planeleaf: "梧桐葉（本店專屬）", windowshadow: "窗格光影（本店專屬）" }],
      wainscot: ["護牆板（牆下半）", { same: "跟後吧台同色", olive: "橄欖綠", navy: "海軍藍", terracotta: "赭紅", charcoal: "炭灰", sage: "鼠尾草綠", cream: "奶油白", walnut: "胡桃木色", oat: "燕麥米" }],
      floor: ["地板", { greybrown: "灰褐木", warmoak: "暖橡木", walnut: "深胡桃", pale: "淺木", terrazzo: "水磨石", herringbone: "人字拼木", slate: "深色石板" }],
      clock: ["牆上時鐘（走真實時間）", { tech: "科技感鐘", classic: "古典黃銅鐘", wood: "圓木框鐘" }],
      lamp: ["吊燈（窗邊與吧台）", { bamboo: "窗邊竹編雲朵，吧台雙圓紙燈", rings: "窗邊紙環，吧台竹編雲朵" }],
      scarf: ["機器人圍巾", { olive: "橄欖綠", terracotta: "赭紅", mustard: "芥黃", navy: "海軍藍", rose: "玫瑰粉" }],
      chair: ["窗邊椅子", { bentwood: "曲木", black: "黑色（預設）", natural: "原木", forest: "墨綠", terracotta: "赭紅", navy: "海軍藍" }],
      stool: ["吧台高腳椅", { arc: "弧背藤面（預設）", bentwood: "曲木藤面", leather: "橡木皮革", metal: "黑金屬", none: "不放" }],
      ceiling: ["天花板", { white: "白色木板（預設）", warmwood: "暖木色", sage: "鼠尾草綠", clay: "陶土粉", slate: "深藍灰" }],
      lounge: ["沙發區布色", { terracotta: "赭紅＋芥末黃", olive: "橄欖綠＋奶油", navy: "藏青＋燕麥", plum: "梅紫＋煙粉", sage: "鼠尾草綠＋亞麻", cocoa: "可可棕＋麥色" }],
      rug: ["地毯（依時段會換）", { weave: "黃麻編織（圓形・黃金時刻）", jute: "黃麻粗編", wool: "深色羊毛回字紋", abstract: "抽象色塊", stripe: "藍灰細條紋", ivory: "象牙細織（Room 01・早晨）", medallion: "赭紅藏青花紋（Room 01・打烊後）", slate: "藍灰橫條（Room 02・追劇夜）", arches: "圓拱色塊（Room 02・午後）", oat: "燕麥流蘇（Room 02・下雨天）" }],
      menu: ["黑板菜單", { board: "素面黑板", chalk: "粉筆插畫", minimal: "極簡邊框", script: "手寫感版面" }],
      gallery: ["掛畫組", { a: "梧桐街與石庫門", b: "鐵花陽台與夜航渡輪", c: "雨後弄堂", d: "黃浦江傍晚" }],
    },
    views: { counter: "吧台", barista: "看咖啡師", window: "窗邊座位", lounge: "沙發區", record: "看唱片機", entry: "初體驗", middle: "站到房間中間" },
    center: "站到房間中間", orbit: "回到環繞視角", centerHint: "拖曳或用方向鍵，轉一整圈看看。",
    storyTitle: "窗邊的位子", storyNext: "翻到下一頁 →", storyAgain: "從早晨再讀一次 →", storyLabel: "窗邊攤開的筆記本：點一下，讀這一頁",
    storyOrder: "第 {n} 頁，共 6 頁", noteAfter: "窗邊的位子留給你，慢慢來。明天，換你替誰留一個？",
    story: {
      morning: "第一頁只寫了日期。對面的椅子，老樣子先空著。",
      noon: "寫了三行，劃掉兩行。剩下的那句是：「如果你今天會經過這裡。」",
      golden: "光照到紙上的時候，街角有個人放慢了腳步。字沒寫完，改成畫了一張。",
      rain: "雨下得剛好。桌邊多了一把滴水的傘，對面多了一杯咖啡。",
      closing: "兩杯咖啡都涼了，誰也沒先站起來。小宇裝作沒看見，把燈留著。",
      series: "人走了，筆記本和傘都忘了帶。最後一行寫著：明天見，老位子。",
    },
    noteTitle: "便條", noteLine: "窗邊的位子留給你，慢慢來。", phoneTitle: "手機", close: "關閉",
    moods: {
      morning: ["早晨開店", "偏白的早晨光從臨街的窗進來，窗格影子落在吧台和地板上。"],
      noon: ["午後", "太陽升高，光變得平而亮，咖啡機上的杯子不再有長影子。"],
      golden: ["黃金時刻", "低角度的暖光斜斜打在吧台上，軌道燈也亮得更暖。"],
      rain: ["下雨天", "窗外下著雨，店裡的燈就顯得特別暖。"],
      closing: ["打烊後", "窗外轉成藍調，只剩軌道燈和吧台上的一盞暖燈。"],
      series: ["追劇夜", "右牆的大螢幕亮起，燈調暗，窗外是夜晚的街；一個人的白領夜，或約幾個朋友。"],
    },
    tabletLabel: "沙發區桌上的平板：點一下看看", tabletDay: ["平板上是今天的天氣：上海，15°C，晴，適合散步。", "螢幕上開著一份食譜：桂花拿鐵的三個步驟。", "有人在讀電子書，停在第 128 頁。📖"], tabletNight: ["平板亮了一下：「今晚的歌單已更新：慢板爵士 12 首。」🎷", "通知：「末班地鐵 23:30，記得留時間。」🚇", "訊息：「明天見，窗邊的位子幫你留著。」☕", "追劇提醒：《上海慢板》第 2 集已上線。📺"],
    baristaLabel: "咖啡機旁的機器人：點我說話", baristaLines: ["嗶嗶，正在打奶泡，等我一下 ☕", "今天的豆子是雲南的，帶一點果香。", "拉花練了三千次，這杯是愛心。❤️", "蒸氣好燙，請別靠太近喔。", "另一隻負責招呼，我負責手藝。🤖", "你聽，奶泡的聲音像下雨。"],
    companionLabel: "沙發區的小機器人：點我說話", companionLines: ["嗨，我正在充電，陪你在沙發區慢慢坐。", "沙發這區很舒服吧？要不要聽一張黑膠？", "慢慢來，也很好。窗邊那隻橘貓剛睡著。", "今天的夕陽正好，適合配一杯桂花拿鐵。", "嗶嗶～滿電中，你隨時拍拍我都可以喔！", "這裡有插座跟平板，想窩多久就窩多久。"],
    catLabel: "橘貓：點一下牠", catLines: ["喵～ 😺", "呼嚕呼嚕… 😽", "（翻個身，繼續睡）😴", "別吵，我在曬太陽 😼", "喵？是要開罐罐了嗎 🐟", "這個墊子是我的。😸"],
    menuLabel: "菜單：點一下，聽聽現在的推薦",
    menuPick: { morning: "早上來杯澳白，慢慢醒。", noon: "午後來杯冰紅茶，配一塊今日蛋糕。", golden: "這個時候，配一杯桂花拿鐵。", rain: "下雨天，喝杯熱巧克力。", closing: "打烊前最後一杯：桂花茶。", series: "追劇夜：摩卡配今日蛋糕。" },
    robotMood: { morning: "早安，剛開店，第一杯最香。", noon: "午後，來杯冰的？", golden: "坐窗邊吧，光正好。", rain: "下雨了，慢慢坐，不趕。", closing: "打烊了，但你可以再坐一會。", series: "今晚追哪一部？我去煮杯熱的。" },
  },
  en: {
    title: ROOM_TITLE, subtitle: "A cafe in Shanghai",
    place: "ROOM 04 · SHANGHAI", welcome: "The rain has stopped. A tram rolls past the shikumen houses. The ginger cat sleeps on the sill, and your coffee is ready.",
    cover: "A Shanghai café with a robot barista and a view of a vintage tram and the Oriental Pearl Tower.",
    lead: "A red-brick cafe on a Shanghai corner. The afternoon light slants across the brick and the oak counter, and the window seat is saved for you. Drag to look around, tap the menu boards, the robots, the record player and the cold-drip tower, say hello to the ginger cat sunbathing in the corner, then change the time of day and watch the light change.",
    leadShort: "A red-brick cafe on a Shanghai corner. Drag to look around; tap the boards, robots, record player and the cat, and watch the light change through the day.",
    note: "An imagined room, not a real shop. The cover and the Xintiandi street outside the window are concept paintings made by Paul together with AI.",
    otherRooms: "← Other rooms", otherRoomsLabel: "Go to the other ROOMVERSE rooms", lang: "中文", languageLabel: "Switch to Chinese",
    portfolioHome: "⌂ Portfolio home", portfolioHomeLabel: "Back to portfolio home",
    fullScreen: "Full screen", exitFullScreen: "Exit", portal: "Travel", viewsLabel: "Choose a view",
    enter: "Come sit in the cafe", loading: "Preparing the room…", failed: "This device cannot open the 3D scene.", canvas: "3D room of the Room 04 Shanghai cafe", moodsLabel: "Choose a time and weather",
    robotLabel: "Barista robot: tap to talk", noteLabel: "The little note on the counter: tap to read", printerLabel: "Receipt printer: tap to print a slow receipt", recordLabel: "Record player: tap to play, tap again to stop", morningLine: "♪ Morning Pour. ☕ 114 BPM sunlit D major: cajon, bright piano and vibraphone. Tap again to stop.", waltzLine: "♪ Sunday Waltz. 🎹 A piano turning slowly in three, on a Sunday afternoon. Tap again for the next one.", duskLine: "♪ First Lamps of Dusk. Tap again to stop.", bayLine: "♪ Windows at the Bay. Tap again to stop.", landingLine: "♪ Lights at the Landing. Tap again to stop.", trainLine: "♪ First Train After Rain. Nylon strings in the morning light. Tap again to stop.", goldenLine: "♪ Golden Tide. 🌅 112 BPM sunlit F major: grand piano, concert flute, wide pad and tuned 808. Tap again to stop.", dayLine: "♪ Afternoon Ascending. 🎹 A small theme that slowly grows over a bossa kit. Tap again to stop.", epicLine: "♪ Series Night. 🎻 Low piano, tremolo strings and brass build like a film's opening titles. Tap again to stop.", recordLines: ["♪ Slow tempo, thirty-three and a third. 🎷 Turn the sound on.", "♪ Lane in the afternoon, forty-five. 🎶 The four records play on; tap the player to stop.", "♪ Night on the Bund, seventy-eight. 🌃 Neon and old jazz.", "♪ Bund Swing (十里洋場), seventy-eight. 🎺 Clarinet and trumpet swing: a happy cup of coffee!"], recordHint: "Tap the record to hear some music 🎷", dripLabel: "Cold drip tower: tap to start, tap again to stop", dripLine: "Cold drip, one drop at a time.", robotLine: "Welcome in. What can I get you today?", robotChoose: "See the other rooms",
    guideTitle: "Try these three", guideClose: "Got it ×", guideOpen: "Show the tips again",
    guideTips: ["Try Golden hour below.", "Tap the robot barista to hear it speak.", "Redecorate with “Build me a random cafe”."],
    splitPaul: "Paul sets the style and decides what goes live.", splitAi: "AI creates the art, 3D, code and music.", splitHow: "Process →",
    moreSwaps: "More options",
    randomLook: "Build me a random cafe", resetLook: "Back to the default look", swapsTitle: "Swap the look", randomDone: "A new cafe, just for you.",
    groups: {
      brick: ["Brick wall", { red: "Old red brick", umber: "Umber brick", grey: "Grey brick", dusty: "Dusty pink brick", white: "Whitewashed brick", dark: "Dark old brick" }],
      counter: ["Counter wood", { honey: "Honey oak", walnut: "Walnut", pale: "Pale oak", grey: "Grey-washed oak" }],
      back: ["Back bar and wainscot", { olive: "Olive", navy: "Navy", terracotta: "Terracotta", charcoal: "Charcoal", sage: "Sage" }],
      wall: ["Wall paint", { warm: "Warm white", blush: "Blush", mist: "Mist green", butter: "Butter", grey: "Pale grey" }],
      wallpaper: ["Wallpaper", { none: "None, use paint", stripe: "Fine stripe (Room 01)", botanical: "Soft botanical (Room 01)", grasscloth: "Oatmeal grasscloth (Room 01)", sagewash: "Sage limewash (Room 01)", planeleaf: "Plane leaf (this cafe)", windowshadow: "Window shadow (this cafe)" }],
      wainscot: ["Wainscot (lower wall)", { same: "Same as back bar", olive: "Olive", navy: "Navy", terracotta: "Terracotta", charcoal: "Charcoal", sage: "Sage", cream: "Cream", walnut: "Walnut brown", oat: "Oat" }],
      floor: ["Floor", { greybrown: "Grey-brown", warmoak: "Warm oak", walnut: "Dark walnut", pale: "Pale wood", terrazzo: "Terrazzo", herringbone: "Herringbone", slate: "Dark slate" }],
      clock: ["Wall clock (shows the real time)", { tech: "Futuristic clock", classic: "Classical brass clock", wood: "Round oak clock" }],
      lamp: ["Pendant lamps (window and counter)", { bamboo: "Bamboo cloud at the window, twin paper globes at the counter", rings: "Paper rings at the window, bamboo cloud at the counter" }],
      scarf: ["Robot scarf", { olive: "Olive", terracotta: "Terracotta", mustard: "Mustard", navy: "Navy", rose: "Rose" }],
      chair: ["Window chairs", { bentwood: "Bentwood", black: "Black (default)", natural: "Natural", forest: "Forest green", terracotta: "Terracotta", navy: "Navy" }],
      stool: ["Bar stools", { arc: "Curved back and cane (default)", bentwood: "Bentwood and cane", leather: "Oak and leather", metal: "Black metal", none: "None" }],
      ceiling: ["Ceiling", { white: "White planks (default)", warmwood: "Warm wood", sage: "Sage", clay: "Clay pink", slate: "Slate blue" }],
      lounge: ["Lounge upholstery", { terracotta: "Terracotta and mustard", olive: "Olive and cream", navy: "Navy and oatmeal", plum: "Plum and dusty rose", sage: "Sage and linen", cocoa: "Cocoa and wheat" }],
      rug: ["Rugs (they change with the mood)", { weave: "Jute weave (round, golden hour)", jute: "Coarse jute", wool: "Dark wool, lattice", abstract: "Abstract blocks", stripe: "Blue-grey stripe", ivory: "Ivory weave (Room 01, morning)", medallion: "Rust and navy medallion (Room 01, after closing)", slate: "Slate stripe (Room 02, series night)", arches: "Arches (Room 02, afternoon)", oat: "Oat with fringe (Room 02, rainy day)" }],
      menu: ["Chalk menus", { board: "Plain board", chalk: "Chalk drawings", minimal: "Minimal frame", script: "Handwritten layout" }],
      gallery: ["Prints", { a: "Plane trees and doorways", b: "Balcony and night ferry", c: "Lane After the Rain", d: "Huangpu at Dusk" }],
    },
    views: { counter: "The counter", barista: "Barista", window: "Window seat", lounge: "Lounge", record: "Record player", entry: "First step in", middle: "Stand in the middle" },
    center: "Stand in the middle", orbit: "Back to orbit view", centerHint: "Drag, or use the arrow keys, to turn all the way round.",
    storyTitle: "The seat by the window", storyNext: "Turn the page →", storyAgain: "Read it again from the morning →", storyLabel: "The open notebook by the window: tap to read this page",
    storyOrder: "Page {n} of 6", noteAfter: "The window seat is yours. Take your time. Tomorrow, who will you keep one for?",
    story: {
      morning: "The first page has only the date. The chair across the table is left empty, as always.",
      noon: "Three lines written, two crossed out. The one that stayed: “If you happen to pass by today.”",
      golden: "When the light reached the paper, someone slowed down at the corner. The words stopped and became a drawing.",
      rain: "The rain came at the right moment. There is a dripping umbrella by the table now, and a second cup across from the first.",
      closing: "Both coffees have gone cold and nobody has stood up first. Yu pretends not to notice and leaves the lamp on.",
      series: "They have gone. The notebook and the umbrella were left behind. The last line says: see you tomorrow, same seat.",
    },
    noteTitle: "Note", noteLine: "The window seat is yours. Take your time.", phoneTitle: "Phone", close: "Close",
    moods: {
      morning: ["Morning", "Pale early light comes through the street window and draws the panes across the counter and the floor."],
      noon: ["Midday", "The sun is high and the light turns flat and bright; the cups on the machine lose their long shadows."],
      golden: ["Golden hour", "Low warm light rakes across the counter, and the track lights glow warmer too."],
      rain: ["Rainy day", "Rain outside makes the lights inside look especially warm."],
      closing: ["After closing", "The street turns blue; only the track lights and one warm lamp over the counter stay on."],
      series: ["Series night", "The big screen on the right wall lights up, the lamps dim and the street outside is night: a white-collar evening alone, or with a few friends."],
    },
    tabletLabel: "The tablet on the lounge table: tap to look", tabletDay: ["Today's weather on the tablet: Shanghai, 15°C, sunny, a good day for a walk.", "A recipe is open: osmanthus latte in three steps.", "Someone is reading an e-book, stopped at page 128. 📖"], tabletNight: ["The tablet lights up: \"Tonight's playlist is ready: 12 slow jazz tracks.\" 🎷", "Notification: \"Last metro 23:30, leave time.\" 🚇", "Message: \"See you tomorrow. The window seat is yours.\" ☕", "Reminder: Shanghai, Slowly, episode 2 is out. 📺"],
    baristaLabel: "The robot at the machine: tap to talk", baristaLines: ["Beep, steaming the milk, one moment ☕", "Today's beans are from Yunnan, a little fruity.", "Three thousand practice pours: this one is a heart. ❤️", "The steam is hot, please stand back a little.", "The other one greets you, I do the craft. 🤖", "Listen: the milk sounds like rain."],
    companionLabel: "The little robot in the Lounge: tap to talk", companionLines: ["Hi! I'm charging here—keeping you company in the Lounge.", "Cozy corner, isn't it? Want to put on a record?", "No rush. This feels good. The ginger cat just fell asleep.", "Golden hour is just right for an osmanthus latte.", "Beep~ recharging nicely. Tap me anytime!", "There's a tablet and a charger right over here—stay as long as you like."],
    catLabel: "The ginger cat: tap it", catLines: ["Meow~ 😺", "Purr, purr... 😽", "(rolls over, back to sleep) 😴", "Shh, I am sunbathing. 😼", "Meow? Is it tin time? 🐟", "This cushion is mine. 😸"],
    menuLabel: "Menu: tap to hear the pick for right now",
    menuPick: { morning: "Morning: a Flat White, to wake up slowly.", noon: "Afternoon: an Iced Tea with a slice of the Daily Cake.", golden: "At this hour: an Osmanthus Latte.", rain: "A rainy day: a hot chocolate.", closing: "Last call: an Osmanthus Tea.", series: "Series night: a Mocha with the Daily Cake." },
    robotMood: { morning: "Good morning, just opened. The first cup is the best.", noon: "Afternoon. Something cold?", golden: "Take the window seat. The light is just right.", rain: "It's raining. Stay as long as you like.", closing: "We're closed, but stay a while.", series: "What are we watching tonight? I'll make something hot." },
  },
};
const $ = (id) => document.getElementById(id);
const viewButtons = $("views");
function updateViewScrollHint() {
  const canScroll = viewButtons.scrollWidth > viewButtons.clientWidth + 1;
  const showHint = canScroll && viewButtons.scrollLeft <= 8;
  viewButtons.classList.toggle("has-more", showHint);
  $("viewScrollHint").hidden = !showHint;
}
viewButtons.addEventListener("scroll", updateViewScrollHint, { passive: true });
window.addEventListener("resize", updateViewScrollHint);
const params = new URLSearchParams(location.search);
let lang = params.get("lang") === "en" ? "en" : "zh";
let currentView = "middle"; // every view is a place to stand and turn all the way round; the room opens in the middle, facing the corner with the cat
const LOOK_KEYS = ["brick", "counter", "back", "wall", "wallpaper", "wainscot", "floor", "rug", "lamp", "clock", "stool", "menu", "gallery", "scarf", "chair", "ceiling", "lounge"];
let look = {};
function syncLookUrl() {
  const url = new URL(location.href);
  for (const group of LOOK_KEYS) { if (look[group] && look[group] !== room?.lookDefaults?.[group]) url.searchParams.set(group, look[group]); else url.searchParams.delete(group); }
  history.replaceState(history.state, "", url);
}
const FIRST_SWAPS = 5;
let moreSwapsOpen = false;
function renderSwaps() {
  const copy = COPY[lang], root = $("swapGroups");
  $("swapsTitle").textContent = copy.swapsTitle; $("randomLook").textContent = copy.randomLook; $("resetLook").textContent = copy.resetLook;
  // The first five groups stay in view; the other twelve wait under "More options" so the list does not swamp a first visit.
  const groups = LOOK_KEYS.map((group) => {
    const [title, options] = copy.groups[group], wrap = document.createElement("div"), h = document.createElement("h3"), row = document.createElement("div");
    wrap.className = "swap-group"; h.textContent = title; row.className = "swap-options"; row.setAttribute("role", "group"); row.setAttribute("aria-label", title);
    for (const [key, label] of Object.entries(options)) {
      const button = document.createElement("button"); button.type = "button"; button.textContent = label; button.dataset.group = group; button.dataset.key = key; button.setAttribute("aria-pressed", String(look[group] === key));
      button.addEventListener("click", () => { room?.setLook(group, key, true); look = room.look(); renderSwaps(); syncLookUrl(); });
      row.append(button);
    }
    wrap.append(h, row); return wrap;
  });
  const more = document.createElement("details"), summary = document.createElement("summary");
  more.className = "swaps-more"; more.open = moreSwapsOpen; summary.textContent = lang === "en" ? `${copy.moreSwaps} (${groups.length - FIRST_SWAPS})` : `${copy.moreSwaps}（${groups.length - FIRST_SWAPS} 組）`;
  more.addEventListener("toggle", () => { moreSwapsOpen = more.open; });
  more.append(summary, ...groups.slice(FIRST_SWAPS));
  root.replaceChildren(...groups.slice(0, FIRST_SWAPS), more);
}
// Inside the room, the long paragraph gives way to three things to try; "Got it" folds it to one small link that brings it back.
let guideClosed = false;
try { guideClosed = localStorage.getItem("room04-guide") === "closed"; } catch { /* private browsing */ }
function renderGuide(welcome) {
  const copy = COPY[lang];
  $("guideTitle").textContent = copy.guideTitle;
  $("guideClose").textContent = copy.guideClose;
  $("guideOpen").setAttribute("aria-label", copy.guideOpen); $("guideOpen").title = copy.guideOpen;
  $("guideTips").replaceChildren(...copy.guideTips.map((tip) => { const li = document.createElement("li"); li.textContent = tip; return li; }));
  $("splitPaul").textContent = copy.splitPaul; $("splitAi").textContent = copy.splitAi;
  $("splitHow").textContent = copy.splitHow; $("splitHow").href = `/ai-lab/how-made/?lang=${lang}`;
  $("splitBox").setAttribute("aria-label", lang === "en" ? "Who did what" : "人機分工");
  $("lead").hidden = !welcome;
  $("roomGuide").hidden = welcome || guideClosed;
  $("guideOpen").hidden = welcome || !guideClosed;
  document.body.classList.toggle("room-in", !welcome);
}
function setGuideClosed(closed) {
  guideClosed = closed;
  try { localStorage.setItem("room04-guide", closed ? "closed" : "open"); } catch { /* private browsing */ }
  renderGuide(document.body.classList.contains("welcome"));
  (closed ? $("guideOpen") : $("guideClose")).focus({ preventScroll: true });
}
$("guideClose").addEventListener("click", () => setGuideClosed(true));
$("guideOpen").addEventListener("click", () => setGuideClosed(false));
function lookIsDefault() { return LOOK_KEYS.every((g) => look[g] === room?.lookDefaults?.[g]); }
let catLine = -1, baristaLine = -1, companionLine = -1, tabletLine = -1, recordTrackShown = 0, recordHintDone = false, recordHintTimer = 0;
let room = null, mood = "golden", bubbleOwner = "robot", bubbleTimer = 0, dripTimer = 0, moodLineKey = "golden", phoneLineShown = null;

function renderMoods() {
  const copy = COPY[lang], group = $("moods");
  group.setAttribute("aria-label", copy.moodsLabel);
  const scroll = group.scrollLeft;
  group.replaceChildren(...Object.entries(copy.moods).map(([key, [label]]) => {
    const button = document.createElement("button");
    button.type = "button"; button.dataset.mood = key; button.textContent = label; button.setAttribute("aria-pressed", String(key === mood));
    button.addEventListener("click", () => {
      if (mood === key) return;
      mood = key; room?.setMood(key); $("stage").dataset.light = key; look = room.look(); renderSwaps(); // the mood may bring its own rug, so the swatches follow
      for (const option of group.children) option.setAttribute("aria-pressed", String(option === button));
      $("why").textContent = copy.moods[key][1];
      sayMood(key);
    });
    return button;
  }));
  group.scrollLeft = scroll;
  $("why").textContent = copy.moods[mood][1];
}
const phoneLead = window.matchMedia("(max-width: 560px)");
phoneLead.addEventListener?.("change", () => renderCopy());
function renderCopy() {
  const copy = COPY[lang];
  $("viewScrollHint").textContent = lang === "en" ? "Swipe for more →" : "左滑看更多 →";
  document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
  room?.setShortLanguage(lang);
  room?.refreshRecordMetadata();
  document.title = `${ROOM_TITLE} · ROOMVERSE 3D`;
  $("enter").textContent = copy.enter;
  $("immersiveEnter").textContent = copy.fullScreen;
  $("immersiveExit").textContent = copy.exitFullScreen;
  renderControlsToggle();
  $("immersiveDoor").textContent = copy.portal;
  $("views").setAttribute("aria-label", copy.viewsLabel);
  const welcome = document.body.classList.contains("welcome");
  $("title").textContent = welcome ? copy.title.split("｜")[1] : copy.title;
  $("place").textContent = copy.place;
  $("poster").setAttribute("aria-label", copy.cover);
  $("subtitle").textContent = copy.subtitle;
  // Phones get a two-line lead so the room starts higher on the screen (2026-12-26); the full text stays on wider screens.
  $("lead").textContent = welcome ? copy.welcome : (phoneLead.matches ? copy.leadShort : copy.lead);
  renderGuide(welcome);
  $("note").textContent = copy.note;
  $("lang").textContent = copy.lang; $("lang").setAttribute("aria-label", copy.languageLabel);
  const others = $("otherRooms"); others.textContent = copy.otherRooms; others.setAttribute("aria-label", copy.otherRoomsLabel); others.href = `/prototype/roomverse-3d/?lang=${lang}`;
  { const how = document.getElementById("howMadeLink"); if (how) { how.textContent = lang === "en" ? "How this room was made →" : "這間房怎麼做出來的 →"; how.href = `/ai-lab/how-made/?lang=${lang}`; } } { const credit = document.getElementById("creditText"); if (credit) credit.textContent = lang === "en" ? "Paul sets the vision, direction and taste and gives the final yes · Claude Code brainstorms with Paul, writes task cards, reviews and tests · Codex follows the cards to draw concept art, build 3D and write code · Antigravity follows the cards to paint illustrations" : "Paul 定願景、方向與品味，最後說好 · Claude Code 與 Paul 腦力激盪、寫任務卡、審核與測試 · Codex 照任務卡畫概念圖、做 3D 與寫程式 · Antigravity 照任務卡畫插畫"; } 
  $("streetArt").href = `/gallery/?lang=${lang}#shanghai-slowly`;
  $("streetArt").textContent = (lang === "en" ? "Street-corner art" : "看街角透窗原畫") + (welcome ? " →" : "");
  $("roomFilm").textContent = lang === "en" ? "Watch on YouTube ↗" : "在 YouTube 看完整影片 ↗";
  const home = $("portfolioHome"); home.textContent = copy.portfolioHome; home.setAttribute("aria-label", copy.portfolioHomeLabel); home.href = `/?lang=${lang}`;
  $("stage").querySelector("canvas")?.setAttribute("aria-label", copy.canvas);
  for (const b of document.querySelectorAll("[data-view]")) { b.textContent = copy.views[b.dataset.view]; b.setAttribute("aria-pressed", String(b.dataset.view === currentView)); }
  $("printerHit").setAttribute("aria-label", copy.printerLabel); $("storyHit").setAttribute("aria-label", copy.storyLabel); $("robotHit").setAttribute("aria-label", copy.robotLabel); $("menuHit").setAttribute("aria-label", copy.menuLabel); $("catHit").setAttribute("aria-label", copy.catLabel); $("baristaHit").setAttribute("aria-label", copy.baristaLabel); $("companionHit").setAttribute("aria-label", copy.companionLabel); $("tabletHit").setAttribute("aria-label", copy.tabletLabel); $("noteHit").setAttribute("aria-label", copy.noteLabel); $("recordHit").setAttribute("aria-label", copy.recordLabel); $("dripHit").setAttribute("aria-label", copy.dripLabel);
  renderBubble(); renderMoods(); renderSwaps();
  $("resetLook").hidden = !room || lookIsDefault();
  updateViewScrollHint();
}

// Room tap targets and one shared bubble float over the 3D view and follow their anchors on screen.
function placeTarget(button, rect) {
  if (!rect) { button.hidden = true; button.dataset.box = ""; return; }
  const stageRect = $("stage").getBoundingClientRect();
  const width = Math.max(44, rect.right - rect.left), height = Math.max(44, rect.bottom - rect.top);
  const left = rect.left - stageRect.left + (rect.right - rect.left) / 2 - width / 2;
  const top = rect.top - stageRect.top + (rect.bottom - rect.top) / 2 - height / 2;
  button.hidden = false;
  // The platter's projected box jitters by a fraction of a pixel as it turns, and rewriting
  // left/top every frame keeps the button "moving", so a tap never counts as a stable click.
  const prev = button.dataset.box ? button.dataset.box.split(",").map(Number) : null;
  if (prev && Math.abs(prev[0] - left) < 2 && Math.abs(prev[1] - top) < 2 && Math.abs(prev[2] - width) < 2 && Math.abs(prev[3] - height) < 2) return;
  button.dataset.box = [left, top, width, height].join(",");
  Object.assign(button.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
}

// The record-player hint (Paul, 2026-11-16: visitors should know there is music): once per visit, when the record player has been on screen for about a second and it is not late night
// (after closing and series night are excluded), a small bubble says to tap it. It lets taps through and goes away by itself; tapping the record ends the hint for good.
function recordOnScreen() {
  if (!room || recordHintDone || params.get("hint") === "0" || mood === "closing" || mood === "series") return false;
  const rect = room.recordScreen(), stage = $("stage").getBoundingClientRect(); if (!rect) return false;
  const cx = (rect.left + rect.right) / 2, cy = (rect.top + rect.bottom) / 2;
  return rect.right - rect.left > 16 && cx > stage.left + stage.width * 0.12 && cx < stage.right - stage.width * 0.12 && cy > stage.top + stage.height * 0.18 && cy < stage.bottom - stage.height * 0.22;
}
function watchRecordHint() {
  if (!recordOnScreen() || !$("bubble").hidden) { clearTimeout(recordHintTimer); recordHintTimer = 0; return; }
  if (recordHintTimer) return;
  recordHintTimer = setTimeout(() => { recordHintTimer = 0; if (recordOnScreen() && $("bubble").hidden) { recordHintDone = true; openBubble("recordHint", 7000); } }, 1300);
}
// The record player's glowing ring (Paul 2026-11-20, like Rooms 02 and 03): a soft pulsing ring over the record player until the visitor taps it; music then plays until they stop it. It only
// shows while the record player is on screen and sits clear of the edges; it lets every tap through. Drawn in CSS, no cost to the picture.
let recordFound = false, recordRing = null;
function placeRecordRing(rect) {
  if (!recordRing) {
    recordRing = document.createElement("div"); recordRing.id = "recordRing"; recordRing.setAttribute("aria-hidden", "true"); recordRing.hidden = true;
    const style = document.createElement("style"); style.textContent = "#recordRing{position:absolute;z-index:4;margin:0;border:3px solid #ffe2a8;border-radius:50%;background:radial-gradient(circle,rgba(255,214,150,.3),transparent 70%);box-shadow:0 0 18px 5px rgba(255,190,90,.8);pointer-events:none;transform:translate(-50%,-50%);animation:recordRingPulse 1.9s ease-out infinite}#recordRing[hidden]{display:none}@keyframes recordRingPulse{0%{opacity:1;box-shadow:0 0 10px 2px rgba(255,190,90,.8)}80%,100%{opacity:0;box-shadow:0 0 30px 10px rgba(255,190,90,0)}}@media(prefers-reduced-motion:reduce){#recordRing{animation:none}}"; document.head.append(style); $("stage").append(recordRing);
  }
  const stage = $("stage").getBoundingClientRect();
  const show = !!rect && !recordFound && params.get("hint") !== "0" && mood !== "closing" && mood !== "series" && rect.right - rect.left > 14
    && (rect.left + rect.right) / 2 > stage.left + stage.width * .08 && (rect.left + rect.right) / 2 < stage.right - stage.width * .08 && (rect.top + rect.bottom) / 2 > stage.top + stage.height * .1 && (rect.top + rect.bottom) / 2 < stage.bottom - stage.height * .12;
  recordRing.hidden = !show; if (!show) return;
  const size = Math.max(48, (rect.right - rect.left) * 1.25);
  Object.assign(recordRing.style, { left: `${(rect.left + rect.right) / 2 - stage.left}px`, top: `${(rect.top + rect.bottom) / 2 - stage.top}px`, width: `${size}px`, height: `${size}px` });
}
function placeUi() {
  if (!room) return;
  const robotRect = room.robotScreen(), catRect = room.catScreen ? room.catScreen() : null, baristaRect = room.baristaScreen ? room.baristaScreen() : null, companionRect = room.companionScreen ? room.companionScreen() : null, tabletRect = room.tabletScreen ? room.tabletScreen() : null, menuBox = room.menuScreen(), noteRect = room.noteScreen(), recordRect = room.recordScreen(), dripRect = room.dripScreen();
  const menuRect = menuBox && { left: (menuBox.left + menuBox.right) / 2, right: (menuBox.left + menuBox.right) / 2, top: (menuBox.top + menuBox.bottom) / 2, bottom: (menuBox.top + menuBox.bottom) / 2 };
  // the small keyboard / screen-reader button sits between the two boards; the boards themselves take taps on the canvas
  const phoneRect = room.phoneScreen ? room.phoneScreen() : null, storyRect = room.storyScreen?.() ?? null;
  placeTarget($("printerHit"), room.printerScreen ? room.printerScreen() : null); placeTarget($("catHit"), catRect); placeTarget($("baristaHit"), baristaRect); placeTarget($("companionHit"), companionRect); placeTarget($("tabletHit"), tabletRect); placeTarget($("phoneHit"), phoneRect); placeTarget($("menuHit"), menuRect); placeTarget($("robotHit"), robotRect); placeTarget($("noteHit"), noteRect); placeTarget($("storyHit"), storyRect); placeTarget($("recordHit"), recordRect); placeTarget($("dripHit"), dripRect);
  const bubble = $("bubble"), anchor = bubbleOwner === "story" ? storyRect : bubbleOwner === "recordHint" ? recordRect : bubbleOwner === "tablet" ? tabletRect : bubbleOwner === "phone" ? ($("phoneHit").hidden ? phoneRect : $("phoneHit").getBoundingClientRect()) : bubbleOwner === "companion" ? companionRect : bubbleOwner === "barista" ? baristaRect : bubbleOwner === "cat" ? catRect : bubbleOwner === "menu" ? menuRect : bubbleOwner === "note" ? noteRect : bubbleOwner === "record" ? recordRect : bubbleOwner === "drip" ? dripRect : robotRect;
  watchRecordHint(); placeRecordRing(recordRect);
  // A short mood line can overlap the chalkboard. Keep its close button usable without blocking menu taps.
  bubble.style.pointerEvents = bubbleOwner === "recordHint" || bubbleOwner === "mood" ? "none" : "";
  const closeButton = bubble.querySelector("[data-close]"); if (closeButton) closeButton.hidden = bubbleOwner === "recordHint"; // the hint lets taps through and goes away by itself
  if (closeButton) closeButton.style.pointerEvents = bubbleOwner === "mood" ? "auto" : "";
  if (bubble.hidden) return;
  if (!anchor) { bubble.hidden = true; return; }
  const stageRect = $("stage").getBoundingClientRect(), half = bubble.offsetWidth / 2 + 8;
  const x = Math.min(stageRect.width - half, Math.max(half, (anchor.left + anchor.right) / 2 - stageRect.left));
  const controlsTop = immersive ? $("immersiveControls").getBoundingClientRect().top - stageRect.top : Math.min(stageRect.height, $("stage").parentElement.getBoundingClientRect().bottom - stageRect.top); // the frame can be shorter than the picture and clips it
  const headerBottom = immersive ? $("immersiveExit").getBoundingClientRect().bottom - stageRect.top : 0;
  // The record bubbles (the hint and the playing note) used to sit above the record player, where the robots' heads are (Paul, 2026-11-20: the hint covered the robot's head on a phone). They now sit
  // just below it, on the plain counter front; the bubble's bottom edge is the y it is given, so "below" means the record's bottom plus the bubble's height. If there is no room below, it goes above as before.
  const below = bubbleOwner === "recordHint" || bubbleOwner === "record";
  const aboveY = Math.min(controlsTop - 8, Math.max(headerBottom + bubble.offsetHeight + 8, anchor.top - stageRect.top - 12));
  const belowY = anchor.bottom - stageRect.top + 10 + bubble.offsetHeight;
  const y = below && belowY <= controlsTop - 8 ? belowY : aboveY;
  // The story keeps clear of the table it is about: over the plain counter front on the right, or along the bottom on a phone.
  if (bubbleOwner === "story") { const wide = stageRect.width >= 700; Object.assign(bubble.style, { left: (wide ? stageRect.width - half - 18 : half) + "px", top: (wide ? stageRect.height * .62 : controlsTop - (mood === "series" ? 84 : 10)) + "px" }); return; } // the film bar lies along the bottom on series night
  Object.assign(bubble.style, { left: x + "px", top: y + "px" });
}
function renderBubble() {
  const copy = COPY[lang], bubble = $("bubble");
  bubble.querySelector("[data-line]").textContent = bubbleOwner === "story" ? copy.story[mood] : bubbleOwner === "note" ? (storyRead.size === STORY_ORDER.length ? copy.noteAfter : copy.noteLine) : bubbleOwner === "record" ? (room.soundState?.().firstLamps ? copy.duskLine : room.soundState?.().bayWindows ? copy.bayLine : room.soundState?.().landing ? copy.landingLine : room.soundState?.().train ? copy.trainLine : room.soundState?.().epic ? copy.epicLine : room.soundState?.().golden ? copy.goldenLine : room.soundState?.().waltz ? copy.waltzLine : room.soundState?.().morning ? copy.morningLine : room.soundState?.().day ? copy.dayLine : copy.recordLines[recordTrackShown]) : bubbleOwner === "recordHint" ? copy.recordHint : bubbleOwner === "drip" ? copy.dripLine : bubbleOwner === "phone" ? (phoneLineShown ?? copy.tabletDay[0]) : bubbleOwner === "tablet" ? (mood === "closing" || mood === "series" ? copy.tabletNight[tabletLine % copy.tabletNight.length] : copy.tabletDay[tabletLine % copy.tabletDay.length]) : bubbleOwner === "companion" ? copy.companionLines[companionLine % copy.companionLines.length] : bubbleOwner === "barista" ? copy.baristaLines[baristaLine % copy.baristaLines.length] : bubbleOwner === "cat" ? copy.catLines[catLine % copy.catLines.length] : bubbleOwner === "menu" ? copy.menuPick[mood] : bubbleOwner === "mood" ? copy.robotMood[moodLineKey] : copy.robotLine;
  const cover = bubble.querySelector("[data-cover]"); // the record's cover (Codex card 69, C1 to C3) shows while a record plays
  cover.hidden = bubbleOwner !== "record"; if (!cover.hidden) { { const live = room.soundState?.(); cover.src = live?.firstLamps ? firstLamps.cover : live?.bayWindows ? bayWindows.cover : live?.landing ? landing.cover : live?.train ? firstTrain.cover : live?.golden ? "/music-lounge/covers/golden-tide.webp?v=1" : live?.waltz ? "/music-lounge/covers/sunday-waltz.webp?v=1" : live?.morning ? "/music-lounge/covers/morning-pour.webp?v=1" : new URL(`./art/room04-record-cover-${live?.epic ? 5 : live?.day ? 4 : Math.min(recordTrackShown, 3)}-v1.webp`, import.meta.url).href; } cover.alt = (room.soundState?.().firstLamps ? copy.duskLine : room.soundState?.().bayWindows ? copy.bayLine : room.soundState?.().landing ? copy.landingLine : room.soundState?.().train ? copy.trainLine : room.soundState?.().epic ? copy.epicLine : room.soundState?.().golden ? copy.goldenLine : room.soundState?.().waltz ? copy.waltzLine : room.soundState?.().morning ? copy.morningLine : room.soundState?.().day ? copy.dayLine : copy.recordLines[recordTrackShown]).replace(/^♪ /, "").split("。")[0]; }
  const title = bubble.querySelector("[data-title]"); const page = STORY_ORDER.indexOf(mood) + 1;
  title.textContent = bubbleOwner === "story" ? copy.storyTitle + " · " + copy.storyOrder.replace("{n}", page) : bubbleOwner === "phone" ? copy.phoneTitle : copy.noteTitle; title.hidden = !["note", "phone", "story"].includes(bubbleOwner);
  const next = bubble.querySelector("[data-next]"); next.hidden = bubbleOwner !== "story"; next.textContent = page === STORY_ORDER.length ? copy.storyAgain : copy.storyNext;
  const link = bubble.querySelector("[data-travel]"); link.textContent = copy.robotChoose; link.href = `/prototype/roomverse-3d/?lang=${lang}`; link.hidden = bubbleOwner !== "robot";
  bubble.querySelector("[data-close]").setAttribute("aria-label", copy.close);
}
// The seat by the window (Paul 2027-01-01): the six moods are six pages of one day, read from the open notebook. The scene keeps up with the page: the writing grows,
// then a second cup and an umbrella appear, and the umbrella is still there after everyone has gone.
const STORY_ORDER = ["morning", "noon", "golden", "rain", "closing", "series"], storyRead = new Set(), STORY_WIDE = new Set(["rain", "closing"]); // these two pages step back to show the umbrella and both cups
let storyOffered = false;
function readStory() {
  storyRead.add(mood); currentView = "window"; room.stopOpening?.();
  const place = STORY_WIDE.has(mood) ? "story" : "page";
  if (room.view() !== place) { room.setView(place); renderCopy(); }
  openBubble("story", 60000);
}
$("storyHit").addEventListener("click", readStory);
$("bubble").querySelector("[data-next]").addEventListener("click", () => {
  const next = STORY_ORDER[(STORY_ORDER.indexOf(mood) + 1) % STORY_ORDER.length];
  document.querySelector(`#moods button[data-mood="${next}"]`)?.click();
  readStory();
});
// The first time the visitor sits down by the window, the page is read out once.
function offerStory() {
  if (storyOffered || currentView !== "window" || params.get("hint") === "0") return;
  storyOffered = true; setTimeout(() => { if (currentView === "window" && $("bubble").hidden) readStory(); }, 1300);
}
function closeBubble() {
  $("bubble").hidden = true; clearTimeout(bubbleTimer);
  if (bubbleOwner === "story" && ["story", "page"].includes(room?.view())) { bubbleOwner = "robot"; room.setView("window"); } // sit back again
}
function openBubble(owner, ms) {
  bubbleOwner = owner; renderBubble(); $("bubble").hidden = false; placeUi();
  if (owner === "robot") room?.robotHop();
  clearTimeout(bubbleTimer); bubbleTimer = setTimeout(closeBubble, ms);
}
function sayMood(key) { moodLineKey = key; if (!$("bubble").hidden && bubbleOwner === "story") { readStory(); return; } if (!$("bubble").hidden && bubbleOwner === "note") return; openBubble("mood", 3200); }

$("lang").addEventListener("click", () => {
  lang = lang === "en" ? "zh" : "en";
  const url = new URL(location.href); url.searchParams.set("lang", lang); history.replaceState(history.state, "", url);
  renderCopy();
  placeUi();
});
for (const b of document.querySelectorAll("[data-view]")) b.addEventListener("click", () => {
  if (!room) return;
  currentView = b.dataset.view; room.setView(currentView); closeBubble(); renderCopy(); offerStory();
  $("why").textContent = COPY[lang].centerHint; $("stage").querySelector("canvas")?.focus({ preventScroll: true });
});
$("randomLook").addEventListener("click", () => { if (!room) return; room.randomLook(); look = room.look(); renderSwaps(); syncLookUrl(); $("resetLook").hidden = false; $("why").textContent = COPY[lang].randomDone; });
$("resetLook").addEventListener("click", () => { room.resetLook(); look = room.look(); renderSwaps(); syncLookUrl(); $("resetLook").hidden = true; renderMoods(); });
$("robotHit").addEventListener("click", () => { room?.pokeRobot?.(); openBubble("robot", 7000); });
$("menuHit").addEventListener("click", () => { room?.pokeRobot?.(); openBubble("menu", 7000); }); // tap the menu boards: the robot picks a drink for the mood
$("catHit").addEventListener("click", () => { catLine += 1; openBubble("cat", 5000); }); // the cat answers a tap, a different line each time
$("baristaHit").addEventListener("click", () => { baristaLine += 1; room?.pokeRobot?.(); openBubble("barista", 6000); }); // the robot at the machine answers too, a different line each time
$("companionHit").addEventListener("click", () => { companionLine += 1; room?.pokeCompanion?.(); openBubble("companion", 6500); }); // the little Lounge robot hops, smiles and answers with a cozy line
$("tabletHit").addEventListener("click", () => { tabletLine += 1; room?.pokeTablet?.(); openBubble("tablet", 6500); });
  $("phoneHit").addEventListener("click", () => { const said = room?.pokePhone?.(); phoneLineShown = said?.line ?? null; openBubble("phone", 6000); }); // Paul 2026-11-23: the phone answers a tap with the same bubble the tablet uses // the lounge tablet: day lines, and notifications at night
$("recordHit").addEventListener("click", () => {
  if (!room) return;
  if (room.recordPlaying() || room.soundState().pending) {
    room.stopRecordPlayback(); closeBubble();
    return;
  }
  if (room.playRecord()) { recordHintDone = true; recordFound = true; recordRing && (recordRing.hidden = true); clearTimeout(recordHintTimer); recordTrackShown = room.soundState().track; openBubble("record", 7000); }
});
$("dripHit").addEventListener("click", () => {
  if (!room) return;
  if (room.dripPlaying()) {
    room.stopDrip(); clearTimeout(dripTimer); dripTimer = 0; closeBubble();
    return;
  }
  room.playDrip(); openBubble("drip", 20000);
  clearTimeout(dripTimer); dripTimer = setTimeout(() => { room?.stopDrip(); closeBubble(); dripTimer = 0; }, 20000);
});
$("noteHit").addEventListener("click", () => openBubble("note", 9000));
$("printerHit").addEventListener("click", () => { room?.printReceipt?.(); }); // the receipt itself is the answer: a slim strip feeds out of the printer (2026-12-26)
$("bubble").querySelector("[data-close]").addEventListener("click", closeBubble);
$("bubble").addEventListener("pointerenter", () => clearTimeout(bubbleTimer));
const shell = $("stage").parentElement;
const headerActions = $("portfolioHome").parentElement;
let immersive = false, exiting = false, destinationUrl = null;
const travelDoor = initTravelDoor({
  currentRoom: "room04",
  getLang: () => lang,
  beforeOpen: (trigger) => { if (trigger?.matches("[data-travel]")) clearTimeout(bubbleTimer); },
  onChoose: (_destination, href) => {
    if (immersive) {
      destinationUrl = href;
      exitImmersive();
    } else location.assign(href);
  },
});

function placePortfolioHome(on) {
  if (on) {
    $("immersiveExits").prepend($("portfolioHome"));
    $("immersiveExits").append($("lang"));
  } else {
    headerActions.prepend($("portfolioHome"));
    headerActions.append($("lang"));
  }
}

// Full-screen control bar (Paul 2026-11-18): one handle folds the view and time chips down to a slim strip and brings them back, on desktop and phone.
// It opens expanded; the choice is kept for this tab (sessionStorage).
var CONTROLS_KEY = "room04.controls.collapsed";
var controlsCollapsed = false; // var: renderCopy() can run before this line
try { controlsCollapsed = sessionStorage.getItem(CONTROLS_KEY) === "1"; } catch { /* storage blocked: start expanded */ }
function renderControlsToggle() {
  const toggle = $("controlsToggle"); if (!toggle) return;
  toggle.textContent = controlsCollapsed ? (lang === "en" ? "▴ Show controls" : "▴ 展開") : (lang === "en" ? "▾ Hide" : "▾ 收合");
  toggle.setAttribute("aria-expanded", String(!controlsCollapsed));
}
function placeControlsToggle() { $("stage").parentElement.style.setProperty("--controls-h", `${Math.round($("immersiveControls").offsetHeight)}px`); }
function applyControlsCollapsed() {
  $("stage").parentElement.classList.toggle("controls-collapsed", controlsCollapsed);
  renderControlsToggle(); placeControlsToggle();
  if (immersive) requestAnimationFrame(placeUi);
}
$("controlsToggle").addEventListener("click", () => {
  controlsCollapsed = !controlsCollapsed;
  try { sessionStorage.setItem(CONTROLS_KEY, controlsCollapsed ? "1" : "0"); } catch { /* not remembered, still works */ }
  applyControlsCollapsed();
});
if (window.ResizeObserver) new ResizeObserver(placeControlsToggle).observe($("immersiveControls"));
applyControlsCollapsed();

function setImmersive(on) {
  if (!room || immersive === on) return;
  immersive = on;
  placePortfolioHome(on);
  shell.classList.toggle("is-immersive", on);
  document.documentElement.classList.toggle("room-immersive", on);
  for (const section of shell.parentElement.children) if (section !== shell) section.inert = on;
  headerActions.closest("header").inert = on;
  if (on) {
    $("immersiveControls").append($("views"), $("moods"));
    $("views").prepend($("randomLook")); // the gold "build me a random cafe" tag leads the view row, so it stays on screen in full screen
    $("immersiveExit").focus({ preventScroll: true });
  } else {
    $("swapActions").prepend($("randomLook"));
    shell.append($("views"));
    $("roomControls").append($("moods"));
    $("immersiveEnter").focus({ preventScroll: true });
  }
  room.resize();
  requestAnimationFrame(() => { room.resize(); placeUi(); });
}

function exitImmersive() {
  if (!immersive || exiting) return;
  exiting = true;
  history.back();
}

$("immersiveEnter").addEventListener("click", () => {
  if (!room || immersive) return;
  history.pushState({ ...history.state, room04Immersive: true }, "", location.href);
  setImmersive(true);
});
$("immersiveExit").addEventListener("click", exitImmersive);
addEventListener("popstate", (event) => {
  exiting = false;
  const on = Boolean(event.state?.room04Immersive);
  if (immersive === on) return;
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(event.state, "", url);
  if (travelDoor.element.open) travelDoor.element.close();
  setImmersive(on);
  if (destinationUrl) {
    const href = destinationUrl;
    destinationUrl = null;
    location.assign(href);
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || travelDoor.element.open) return;
  if (immersive) { event.preventDefault(); exitImmersive(); }
  else if (!$("bubble").hidden) closeBubble();
});
document.addEventListener("keydown", (event) => {
  if ((event.key !== "ArrowRight" && event.key !== "ArrowLeft") || !event.target?.dataset?.mood) return;
  const buttons = [...$("moods").querySelectorAll("button")], i = buttons.indexOf(event.target), next = buttons[(i + (event.key === "ArrowRight" ? 1 : buttons.length - 1)) % buttons.length];
  next.focus(); event.preventDefault();
});

renderCopy();
let entering = false;
async function waitForFirstLook(scene) {
 const deadline = performance.now() + 9000;
 while (!scene.firstLookReady() && performance.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 80));
}
async function enterRoom() {
 if (entering || room) return;
 if (document.documentElement.classList.contains("arriving")) $("poster").hidden = true;
 document.body.classList.remove("welcome");
 renderCopy();
 entering = true; $("poster").classList.add("is-loading"); document.documentElement.classList.remove("arriving"); $("status").hidden = false; $("status").textContent = COPY[lang].loading;
 performance.mark("room04-enter");
 try {
  const { start } = await import("./cafe.js?v=auto");
  room = await start({ stage: $("stage"), onShortView: () => { currentView = "lounge"; closeBubble(); renderCopy(); }, onMenuTap: () => { room?.pokeRobot?.(); openBubble("menu", 7000); } });
  for (const group of LOOK_KEYS) { const key = params.get(group); if (key) room.setLook(group, key, group === "rug"); }
  await waitForFirstLook(room);
  $("poster").hidden = true; $("poster").classList.remove("is-loading");
  room.onRecordTrack?.((index) => { recordTrackShown = index; if (!document.hidden && room.recordPlaying() && ($("bubble").hidden || bubbleOwner === "record")) openBubble("record", 7000); });
  room.onRecordPlayback?.((playing) => { if (!playing && bubbleOwner === "record") closeBubble(); });
  const canvas = $("stage").querySelector("canvas");
  canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", COPY[lang].canvas);
  room.onRender(placeUi);
  if (params.get("perf") === "1") perfPanel(room);
  $("immersiveEnter").hidden = false;
  $("status").hidden = true; $("roomControls").hidden = false; $("moodNote").hidden = false; $("swapActions").hidden = false;
  for (const b of document.querySelectorAll("[data-view]")) b.hidden = false;
  look = room.look(); $("randomLook").disabled = false; $("swaps").hidden = false; renderCopy(); syncLookUrl();
  placeUi();
  window.__room04 = room; // test hook
  openingLook();
} catch (error) {
  console.error(error);
  document.body.classList.add("welcome");
  renderCopy();
  $("status").textContent = COPY[lang].failed; $("poster").hidden = false; $("poster").classList.remove("is-loading"); entering = false;
 }
}
// The first visit opens with a slow look from the cat's corner to the bar. It plays once per browser, never with reduced motion or hint=0, and any touch or key ends it where it is.
const OPENING_KEY = "room04-opening-look";
function openingLook() {
  if (params.get("hint") === "0") return;
  try { if (localStorage.getItem(OPENING_KEY)) return; localStorage.setItem(OPENING_KEY, "1"); } catch { return; }
  if (!room.openingLook(() => { currentView = "entry"; renderCopy(); })) return;
  const stop = () => { room.stopOpening(); for (const type of ["pointerdown", "keydown"]) removeEventListener(type, stop, true); };
  for (const type of ["pointerdown", "keydown"]) addEventListener(type, stop, true);
}
$("enter").addEventListener("click", enterRoom);
if (["room01", "room02", "room03", "room05"].includes(params.get("from"))) enterRoom();

// ?perf=1 shows a small panel with real frame times, so a phone can report numbers: the average and the slowest 5% of the last 120 frames
// (frames are drawn on demand, so only frames close together while turning count), the counts of the last frame, and the time from "enter" to the first render.
function perfPanel(room) {
  const box = document.createElement("pre");
  Object.assign(box.style, { position: "fixed", left: "6px", bottom: "6px", zIndex: "99", margin: "0", padding: "6px 8px", background: "#000c", color: "#9f9", font: "11px/1.35 ui-monospace,monospace", borderRadius: "6px", pointerEvents: "none", whiteSpace: "pre" });
  document.body.append(box);
  const gaps = []; let last = 0;
  room.onRender(() => { const now = performance.now(); if (last && now - last < 250) { gaps.push(now - last); if (gaps.length > 120) gaps.shift(); } last = now; });
  const mark = (name) => performance.getEntriesByName(name)[0]?.startTime;
  setInterval(() => {
    const sorted = [...gaps].sort((a, b) => a - b), avg = gaps.reduce((s, v) => s + v, 0) / (gaps.length || 1), p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0, st = room.stats();
    const first = mark("room04-first-render") - mark("room04-enter");
    box.textContent = "frame avg " + avg.toFixed(1) + " ms  slowest5% " + p95.toFixed(1) + " ms  (" + gaps.length + " frames)\ncalls " + st.calls + "  tris " + st.triangles + "  geo " + st.geometries + "  tex " + st.textures + "  prog " + st.programs + "\nenter to first render " + (Number.isFinite(first) ? first.toFixed(0) + " ms" : "-") + "  dpr " + devicePixelRatio;
  }, 500);
}
