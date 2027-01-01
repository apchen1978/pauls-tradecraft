// ROOMVERSE studio page: text, language, and loading the 3D room only when the visitor asks for it.
import { initTravelDoor } from "../travel-door.js?v=7";
const TRAVEL_COPY = { zh: { button: "去別的房間 · Travel", bubble: "看看其他房間" }, en: { button: "Travel to another room", bubble: "Explore other rooms" } };
const COPY = {
  zh: {
    title: "Room 02｜Brooklyn Studio",
    lead: "紅磚樓的燈一盞盞亮起。挑一張黑膠，坐在窗邊，從六種光影裡選一個今晚的布魯克林。",
    enter: "進來房間待一會", loading: "房間準備中…", failed: "這台裝置打不開 3D。",
    note: "插畫示意｜人機協作空間習作。下方可自由替換主牆、織品、窗飾與掛畫，或一鍵隨機重組；窗景與海報皆為概念創作，非實際地點或商品。",
    portfolioHome: "⌂ 作品集首頁", portfolioHomeLabel: "回到作品集首頁", home: "← 其他房間", lang: "EN", portal: "看看其他房間", portalHint: "選一間繼續逛。", robotLine: "我是這間套房的小幫手。想去哪裡看看？", doorHint: "這扇門通往其他房間，想去哪一間？", fullScreen: "全螢幕", exitFullScreen: "退出", shuffle: "隨機搭一間", moodsLabel: "選一個感覺", swapsLabel: "換什麼", viewsLabel: "看哪裡", views: { work: "書桌與窗邊", tv: "電視牆", bed: "床邊", sofa: "沙發區", center: "站到房間中間", record: "看唱片機", board: "白板故事" },
    swaps: {
      posters: ["電視上方海報", { A: "運動", B: "幾何", C: "太空" }],
      wall: ["主牆", { paper: "葉紋壁紙", oat: "燕麥白", latte: "奶茶", warmGrey: "暖灰", sage: "鼠尾草綠", terracotta: "赤陶", slate: "炭灰藍" }],
      rug: ["沙發地毯", { modern: "現代幾何", stripe: "灰藍條紋", oat: "燕麥編織", oak: "橡木色黑邊" }],
      window: ["窗飾", { roller: "燕麥捲簾", bamboo: "竹木百葉", linen: "亞麻窗簾＋捲簾" }],
      bedding: ["寢具", { olive: "橄欖綠＋炭灰", stone: "石灰＋炭灰", mist: "霧藍＋米白", clay: "燕麥＋赤陶" }],
      led: ["燈條顏色", { auto: "跟著感覺", violet: "紫", cyan: "冰藍", amber: "琥珀", pink: "粉紅", white: "冷白" }],
      desktop: ["桌面擺設", { minimal: "簡約", gamer: "玩家", coffee: "咖啡", creative: "創作" }],
      screen: ["螢幕畫面", { city: "夜城", grid: "霓虹地平線", work: "工作視窗", calm: "柔和桌布" }],
      sofa: ["沙發套", { slate: "灰藍", sand: "沙色", moss: "苔綠", charcoal: "炭灰", terracotta: "陶土" }],
      shelf: ["書架擺設", { mixed: "混搭", airy: "留白", library: "書滿" }],
      tv: ["電視畫面", { auto: "跟著感覺", off: "關著", film: "電影", game: "遊戲主畫面", play: "遊戲中" }],
    },
    moods: {
      focus: ["專注工作日", "白天的窗光灑在桌上，燈條只留一點點，適合把事情做完。"],
      weekend: ["週末宅在家", "窗光變柔，床邊小燈亮起，電視開著，整個房間慢下來。"],
      golden: ["傍晚金色時光", "下班前的最後一小時：低低的夕陽從窗口斜斜照進來，地板上拉出長長的窗影，泡杯咖啡，看城市慢慢變金黃。"],
      night: ["深夜遊戲", "房間暗下來，螢幕和身後的燈條成為主角，窗外的城市還亮著。"],
      sunday: ["週日賴床", "清晨的暖光從半拉的捲簾下照進來，不急著起床。"],
      series: ["追劇夜", "週日晚上，關掉主燈，只留琥珀燈帶和一盞暖燈，電視亮著，沙發就是整個世界。"],
    },
  },
  en: {
    title: "Room 02 · Brooklyn Studio",
    lead: "Lights come on across the brick rooftops. Put on a record by the window. Switch between six moods, from daylight to late night.",
    enter: "Come hang out in the room", loading: "Setting up the room…", failed: "3D can't open on this device.",
    note: "This is ROOMVERSE's second room: a rented studio in New York, furnished one piece at a time. Below the room you can swap the feature wall, rug, window, bedding and posters, or press “Surprise me”. The view outside and the posters are illustrations made through human–AI collaboration, not real places. Not real products; check real colours and textures with samples and on-site light.",
    portfolioHome: "⌂ Portfolio home", portfolioHomeLabel: "Back to portfolio home", home: "← Other rooms", lang: "中", portal: "Explore other rooms", portalHint: "Choose a room to keep exploring.", robotLine: "I look after this studio. Where would you like to go?", doorHint: "This door leads to the other rooms. Where would you like to go?", fullScreen: "Full screen", exitFullScreen: "Exit", shuffle: "Random room", moodsLabel: "Pick a mood", swapsLabel: "Swap", viewsLabel: "Look at", views: { work: "Desk and window", tv: "TV wall", bed: "Bed side", sofa: "Sofa corner", center: "Stand in the middle", record: "Record player", board: "Whiteboard" },
    swaps: {
      posters: ["Posters over the TV", { A: "Sport", B: "Geometric", C: "Space" }],
      wall: ["Feature wall", { paper: "Leaf wallpaper", oat: "Oat white", latte: "Latte", warmGrey: "Warm grey", sage: "Sage", terracotta: "Terracotta", slate: "Slate blue" }],
      rug: ["Sofa rug", { modern: "Modern geometric", stripe: "Blue-grey stripe", oat: "Oat weave", oak: "Oak with black border" }],
      window: ["Window", { roller: "Oat roller blind", bamboo: "Bamboo blind", linen: "Linen curtains + roller" }],
      bedding: ["Bedding", { olive: "Olive + charcoal", stone: "Stone + charcoal", mist: "Mist blue + cream", clay: "Oat + terracotta" }],
      led: ["LED strip", { auto: "Follow the mood", violet: "Violet", cyan: "Ice blue", amber: "Amber", pink: "Pink", white: "Cool white" }],
      desktop: ["Desk set", { minimal: "Minimal", gamer: "Gamer", coffee: "Coffee", creative: "Creative" }],
      screen: ["Screen", { city: "Night city", grid: "Neon horizon", work: "Work view", calm: "Calm wallpaper" }],
      sofa: ["Sofa cover", { slate: "Slate", sand: "Sand", moss: "Moss", charcoal: "Charcoal", terracotta: "Terracotta" }],
      shelf: ["Bookshelf", { mixed: "Mixed", airy: "Airy", library: "Full library" }],
      tv: ["TV screen", { auto: "Follow the mood", off: "Off", film: "A film", game: "Console home", play: "In a game" }],
    },
    moods: {
      focus: ["Focus day", "Daylight on the desk and just a hint of the strip light: a day for getting things done."],
      weekend: ["Weekend in", "Softer daylight, the bedside lamp on, the TV playing: the whole room slows down."],
      golden: ["Golden hour", "The last hour before dinner: a low sun slants through the window and stretches long shadows over the floor; coffee in hand, the city slowly turns gold."],
      night: ["Late-night game", "The room goes dark; the screen and the strip behind it take over while the city stays lit outside."],
      sunday: ["Sunday lie-in", "Early warm light slips under the half-drawn blind; no hurry to get up."],
      series: ["Series night", "Sunday night: ceiling light off, just the amber strip and one warm lamp, the TV playing; the sofa is the whole world."],
    },
  },
};
const $ = (id) => document.getElementById(id);
const arrivedFromRoom01 = new URLSearchParams(location.search).get("from") === "room01"; // came through the door in Room 01
const arrivedFromRoom03 = new URLSearchParams(location.search).get("from") === "room03";
const showBlueHour = new URLSearchParams(location.search).get("scene") === "blue-hour";
const arrivedFromHome = new URLSearchParams(location.search).get("from") === "home"; // came in from the portfolio home cover (a golden-hour painting)
let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "zh";
let room = null, mood = "focus", look = "center";
let immersive = false;
let travelDoor = null;
const returningFromRoom02 = new URLSearchParams(location.search).get("from") === "room02";
function viewButtons() {
  const c = COPY[lang], row = $("viewRow");
  row.setAttribute("aria-label", c.viewsLabel);
  row.replaceChildren(...Object.entries(c.views).map(([k, name]) => {
    const b = document.createElement("button"); b.type = "button"; b.dataset.look = k; b.textContent = name;
    b.setAttribute("aria-pressed", String(k === look));
    b.onclick = async () => { look = k; viewButtons(); await room?.lookTo(k); };
    return b;
  }));
}
const picked = { posters: "C", wall: "paper", rug: "modern", window: "linen", bedding: "clay", led: "auto", desktop: "minimal", screen: "city", sofa: "slate", shelf: "mixed", tv: "auto" };
function swapButtons() {
  const c = COPY[lang], box = $("swapGroups");
  $("swapsTitle").textContent = c.swapsLabel;
  box.replaceChildren(...Object.entries(c.swaps).map(([kind, [label, opts]]) => {
    const g = document.createElement("div"); g.className = "group"; g.setAttribute("role", "group"); g.setAttribute("aria-label", label);
    const h = document.createElement("span"); h.className = "glabel"; h.textContent = label;
    const row = document.createElement("div"); row.className = "row";
    row.append(...Object.entries(opts).map(([k, name]) => {
      const b = document.createElement("button"); b.type = "button"; b.dataset.kind = kind; b.dataset.choice = k; b.textContent = name;
      b.setAttribute("aria-pressed", String(picked[kind] === k));
      b.onclick = async () => { picked[kind] = k; swapButtons(); await room?.setChoice(kind, k); };
      return b;
    }));
    g.append(h, row); return g;
  }));
}
function moodButtons() {
  const c = COPY[lang], row = $("moodRow");
  $("moodsLabel").textContent = c.moodsLabel; row.setAttribute("aria-label", c.moodsLabel);
  const shuffleButton = document.createElement("button"); shuffleButton.type = "button"; shuffleButton.dataset.shuffle = "1"; shuffleButton.className = "shuffle"; shuffleButton.textContent = c.shuffle; shuffleButton.setAttribute("aria-label", c.shuffle); shuffleButton.onclick = shuffle;
  row.replaceChildren(shuffleButton, ...Object.keys(c.moods).map((k) => {
    const b = document.createElement("button"); b.type = "button"; b.dataset.mood = k; b.textContent = c.moods[k][0];
    b.setAttribute("aria-pressed", String(k === mood));
    b.onclick = async () => { mood = k; moodButtons(); await room?.setMood(k); room?.sayMood?.(k); };
    return b;
  }));
  $("why").textContent = c.moods[mood][1];
}
// Room 01's "random room" button: a random wall, rug, curtain, bedding, sofa cover, strip colour, screen and poster set, and a random mood
async function shuffle() {
  const pick = (o) => { const k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; }, c = COPY[lang];
  for (const kind of ["wall", "rug", "window", "bedding", "sofa", "led", "screen", "posters"]) { const k = pick(c.swaps[kind][1]); picked[kind] = k; await room?.setChoice(kind, k); }
  mood = pick(c.moods); moodButtons(); swapButtons(); await room?.setMood(mood);
}
function text() {
  const c = COPY[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  $("title").textContent = c.title; $("lead").textContent = c.lead; $("enter").textContent = c.enter;
  $("roomPainting").href = `/gallery/?lang=${lang}#brooklyn-blue-hour`;
  $("roomPainting").textContent = lang === "en" ? "View Brooklyn at Blue Hour →" : "看〈布魯克林的藍色時刻〉 →";
  $("roomFilm").textContent = lang === "en" ? "Watch the full session on YouTube ↗" : "在 YouTube 看完整影片 ↗";
  document.title = lang === "zh" ? "ROOMVERSE 3D｜空間幻境 · Room 02 Brooklyn Studio" : "ROOMVERSE 3D · Room 02 Brooklyn Studio";
  $("note").textContent = c.note; $("portalBtn").textContent = c.portal; $("portalHint").textContent = c.portalHint; { const how = document.getElementById("howMadeLink"); if (how) { how.textContent = lang === "en" ? "How this room was made →" : "這間房怎麼做出來的 →"; how.href = `/ai-lab/how-made/?lang=${lang}`; } } { const credit = document.getElementById("creditText"); if (credit) credit.textContent = lang === "en" ? "Paul sets the vision, direction and taste and gives the final yes · Claude Code brainstorms with Paul, writes task cards, reviews and tests · Codex follows the cards to draw concept art, build 3D and write code · Antigravity follows the cards to paint illustrations" : "Paul 定願景、方向與品味，最後說好 · Claude Code 與 Paul 腦力激盪、寫任務卡、審核與測試 · Codex 照任務卡畫概念圖、做 3D 與寫程式 · Antigravity 照任務卡畫插畫"; } $("portfolioHome").textContent = c.portfolioHome; $("portfolioHome").href = `/?lang=${lang}`; $("portfolioHome").setAttribute("aria-label", c.portfolioHomeLabel); $("home").textContent = c.home; $("home").href = `../?lang=${lang}`; $("lang").textContent = c.lang;
  $("travelDoorBtn").textContent = TRAVEL_COPY[lang].button;
  document.querySelectorAll("[data-travel-door-action]").forEach((button) => { button.textContent = TRAVEL_COPY[lang].bubble; });
  $("immersiveEnter").textContent = c.fullScreen; $("immersiveExit").textContent = c.exitFullScreen; $("immersiveDoor").textContent = c.portal;
  room?.setLang(lang);
  travelDoor?.refresh();
  moodButtons();
  swapButtons();
  viewButtons();
}
$("robotHitTarget").onclick = () => room?.tapRobot();
travelDoor = initTravelDoor({
  currentRoom: "room02",
  getLang: () => lang,
  onChoose: (destination, href) => {
    if (immersive) {
      setImmersive(false, false);
      history.replaceState(null, "", location.href);
    }
    void room?.leaveToRoom01({ transitionColor: destination.transitionColor, destinationUrl: href });
  },
  beforeOpen: (trigger) => { if (trigger?.matches?.("[data-travel-door-action]")) room?.cancelRobotFollow(); },
  afterClose: (trigger) => { if (trigger?.matches?.("[data-travel-door-action]")) room?.resumeTravelBubble(); },
});
function placePortfolioHome(on) {
  const link = $("portfolioHome");
  if (on) $("immersiveExits").prepend(link);
  else document.querySelector("header .exits").prepend(link);
}
function setImmersive(on, pushHistory = true) {
  if (!room || immersive === on) return;
  immersive = on;
  placePortfolioHome(on);
  const shell = document.querySelector(".room");
  shell.classList.toggle("is-immersive", on);
  document.documentElement.classList.toggle("room-immersive", on);
  if (on) {
    $("immersiveControls").append($("views"), $("moods"));
    if (pushHistory) history.pushState({ room02Immersive: true }, "", location.href);
    $("immersiveExit").focus({ preventScroll: true });
  } else {
    document.body.insertBefore($("views"), $("swaps"));
    document.body.insertBefore($("moods"), $("swaps"));
    ($("immersiveEnter").getClientRects().length ? $("immersiveEnter") : $("portalBtn")).focus({ preventScroll: true });
  }
  room.resize();
  requestAnimationFrame(() => { room.resize(); syncDockHeight(); });
}
function syncDockHeight() { document.documentElement.style.setProperty("--r02-dock", immersive ? `${$("immersiveControls").offsetHeight}px` : "0px"); } // the hint line clears the full-screen chip rows
addEventListener("resize", () => { if (immersive) requestAnimationFrame(syncDockHeight); });
$("immersiveEnter").onclick = () => setImmersive(true);
$("immersiveExit").onclick = () => { setImmersive(false); history.back(); };
addEventListener("popstate", (event) => setImmersive(Boolean(event.state?.room02Immersive), false));
addEventListener("keydown", (event) => { if (immersive && event.key === "Escape" && !travelDoor?.element?.open) { event.preventDefault(); $("immersiveExit").click(); } });
$("lang").onclick = () => { lang = lang === "zh" ? "en" : "zh"; const u = new URL(location.href); u.searchParams.set("lang", lang); history.replaceState(history.state, "", u); text(); };
$("enter").onclick = async () => {
  document.body.classList.remove("welcome");
  $("poster").hidden = true; $("status").hidden = false; $("status").textContent = COPY[lang].loading;
  try {
    const { start } = await import("./bedroom.js?v=auto");
    room = await start({ stage: $("stage"), bubble: $("robotBubble"), hitTarget: $("robotHitTarget"), lang, copy: () => COPY[lang], onShortView: () => { look = "tv"; viewButtons(); }, onTravelChoice: () => travelDoor?.open(immersive ? $("immersiveDoor") : $("portalBtn")), onChoiceChange: (kind, val) => { picked[kind] = val; swapButtons(); }, onMoodChange: (k) => { mood = k; moodButtons(); }, onLookChange: (k) => { look = k; viewButtons(); } });
    $("status").hidden = true; $("moods").hidden = false; $("views").hidden = false; $("swaps").hidden = false; $("swaps").open = matchMedia("(min-width: 769px)").matches; // the swap options start tucked away on phones
    window.__bedroom = room; // test hook
    await room.setChoice("bedding", "clay"); // the oat duvet, terracotta throw and navy pillow are the first look (Paul 2026-10-24, from the shuffle)
    $("portalRow").hidden = false;
    $("immersiveEnter").hidden = false;
    if (showBlueHour) {
      mood = "night"; look = "bed";
      moodButtons(); viewButtons();
      await room.setMood(mood); await room.lookTo(look);
    } else if (arrivedFromRoom01 || arrivedFromHome) { mood = "golden"; moodButtons(); await room.setMood("golden"); } // coming through the door from the daytime living room, the visitor walks into the low golden sun (Paul 2026-10-24)
    if (arrivedFromRoom01 || arrivedFromRoom03) { document.documentElement.classList.add("ready"); await room.arrive(); } // Room 03 reuses the established door arrival; only Room 01 switches to golden hour
  } catch (e) {
    console.error(e);
    document.documentElement.classList.add("ready");
    document.body.classList.add("welcome");
    $("poster").hidden = false; $("status").textContent = COPY[lang].failed;
  }
};
text();
if (arrivedFromRoom01 || arrivedFromRoom03 || returningFromRoom02 || new URLSearchParams(location.search).get("from") === "room05") $("enter").click(); // portal arrivals continue straight into the room

// Desktop full screen: a compact, foldable controls plate instead of a full-width strip over the picture (Paul 2026-11-17). Phones keep the old strip.
import("../immersive-dock.js?v=auto").then(({ initImmersiveDock }) => initImmersiveDock({ room: document.querySelector(".room"), controls: document.getElementById("immersiveControls") })).catch(() => {});
