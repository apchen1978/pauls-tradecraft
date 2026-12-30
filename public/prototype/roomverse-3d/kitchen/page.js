import { initTravelDoor } from "../travel-door.js?v=7";
const ROOM_TITLE = "Room 03｜Bay Area Kitchen";
const COPY = {
  zh: {
    title: ROOM_TITLE,
    welcome: "海霧還繞著金門大橋，檸檬樹的影子已經落在餐桌上。進來坐坐，看看這間灣區餐廚從早到晚的光。",
    enter: "走進灣區餐廚", cover: "灣區餐廚概念圖，三層紙吊燈下擺著一碗檸檬，窗外是霧中的金門大橋。",
    lead: "致敬灣區中世紀現代主義的開放餐廚。拖曳視角，看斜陽穿過落地玻璃門，在木樑、中島與庭園之間流轉。",
    note: "建築語彙習作｜靈感源自舊金山灣區 Eichler 中世紀現代住宅，屬概念空間創作，非實際建案或施工圖。",
    portfolioHome: "⌂ 作品集首頁", portfolioHomeLabel: "回到作品集首頁", otherRooms: "← 其他房間", otherRoomsLabel: "前往其他 ROOMVERSE 房間", robotLabel: "廚房小機器人：點我看要去哪個房間", robotLine: "我是廚房的小幫手。想去哪個房間？", doorLabel: "房間的門：點一下打開", doorLine: "這扇門通到其他房間。想去哪一間？", robotChoose: "看看其他房間", languageLabel: "切換語言", roomLabel: "Room 03 3D 房間", settingsLabel: "Room 03 設定",
    full: "全螢幕", exit: "退出", lang: "EN", loading: "房間準備中…", failed: "這台裝置無法開啟 3D 場景。畫面為房間概念圖。", previewUnavailable: "這台裝置無法開啟 3D 場景，概念圖也無法載入。", previewLoading: "這台裝置無法開啟 3D 場景。概念圖載入中…", previewAlt: "Room 03 概念圖：灣區中世紀現代風格餐廚",
    center: "站在房間中間", orbit: "回到環繞視角", plaque: "看入口牆", nook: "走近小角落", record: "看唱片機", viewSwipe: "左右滑動看更多視角 →", swapsLabel: "換搭配", randomLook: "隨機搭一間", defaultLook: "預設搭配：霧藍牆、橡木地板、藍米條紋地毯、橡樹街與金門大橋晨霧畫", customLook: "目前搭配：自訂組合",
    swaps: {
      wallColor: ["主牆色", { mist: "霧藍", cream: "奶油白", sage: "鼠尾草綠", oat: "燕麥暖灰" }],
      floor: ["地板表面", { oak: "橡木地板", terrazzo: "奶油水磨石", cork: "天然軟木", concrete: "霧面混凝土", moshizi: "磨石子" }],
      rug: ["地毯", { "blue-stripe": "藍米條紋", jute: "粗麻原色", stripe: "低對比條紋", geometric: "柔和幾何" }],
      "cable-car": ["右側牆的畫", { "cable-car": "舊金山電車", "fog-bridge": "霧中金門大橋", "golden-gate-mist": "晨霧中的金門大橋", "marin-hills": "馬林海岬", "poster-sun": "山丘與太陽" }],
      "redwood-path": ["入口走廊的畫", { "redwood-path": "紅杉步道", "ferry-building": "渡輪大廈", "oak-street": "橡樹街", "poster-arch": "拱門海報", "poster-leaf": "葉片海報" }],
      wallpaper: ["右側牆壁紙", { "grasscloth-oat": "草織（燕麥）", "grasscloth-sage": "草織（鼠尾草綠）", "grasscloth-charcoal": "草織（炭灰）", none: "無（奶油牆）" }],
      "lamp-wall": ["窗邊燈上方的畫", { "fog-bridge": "霧中金門大橋", "ferry-building": "渡輪大廈", "moon-hills": "丘陵與月", "hills-sun": "丘陵與日", "botanical-window": "窗台花瓶", "blue-plate-lemons": "藍盤上的檸檬" }],
      yard: ["窗外景色", { auto: "跟著感覺", "fog-morning": "濃霧早晨", "spring-bloom": "春天花開", "overcast-rain": "陰天微雨" }],
    }, canvasLabel: "房間視角。中心模式可用方向鍵環顧。",
    moods: {
      daylight: ["日光", "灣區白天的柔和日光，偏白、偏亮，吊燈只微微亮著。"],
      golden: ["黃金時刻", "午後低角度暖光從左側玻璃門斜入，吊燈維持柔和。"],
      movie: ["追劇夜", "中央吊燈關掉，螢幕放冷色城市，落地燈與桌燈留著暖光。"],
      night: ["夜晚", "院子轉為藍調，圓球燈、櫥下燈與側廚房暖光照亮餐區。"],
      dinner: ["晚餐", "吊燈轉暖，檯面雙吊燈與桌燈點著，低角度的暖陽還留一點。"],
      sunday: ["週日早晨", "光線偏冷、偏亮，吊燈關著，落地燈與桌燈只微微亮。"],
      thanksgiving: ["感恩節", "火雞還冒著熱氣，餐桌已擺滿，琥珀色的燈光照著窗外秋色。"],
    },
  },
  en: {
    title: ROOM_TITLE,
    welcome: "Fog still hangs over the Golden Gate Bridge. A lemon tree casts its shadow across the table. Take a seat and watch the light change.",
    enter: "Step into the kitchen", cover: "A Bay Area kitchen concept with lemons under a tiered paper pendant and the Golden Gate Bridge in morning fog.",
    lead: "An open kitchen and dining room inspired by Bay Area mid-century modern homes. Drag to look around the timber beams, glass doors and small garden.",
    note: "An imagined room inspired by Bay Area Eichler architecture; it is not a real residence or construction plan.",
    portfolioHome: "⌂ Portfolio home", portfolioHomeLabel: "Back to portfolio home", otherRooms: "← Other rooms", otherRoomsLabel: "Go to another ROOMVERSE room", robotLabel: "Kitchen robot: tap to choose another room", robotLine: "I look after the kitchen. Where would you like to go?", doorLabel: "Room door: tap to open", doorLine: "This door leads to the other rooms. Where to?", robotChoose: "Explore other rooms", languageLabel: "Switch language", roomLabel: "Room 03 3D room", settingsLabel: "Room 03 settings",
    full: "Full screen", exit: "Exit", lang: "中", loading: "Preparing the room…", failed: "3D could not open on this device. A concept image is shown instead.", previewUnavailable: "3D could not open on this device, and the concept image could not load.", previewLoading: "3D could not open on this device. Loading the concept image…", previewAlt: "Room 03 concept image: a Bay Area mid-century modern kitchen and dining room",
    center: "Stand in the room", orbit: "Return to orbit", plaque: "Entry wall", nook: "Closer to the nook", record: "Record player", viewSwipe: "Swipe for more views →", swapsLabel: "Swap the look", randomLook: "Randomize the room", defaultLook: "Default: mist-blue walls, oak plank floor, blue-and-cream rug, oak-street and Golden Gate mist prints", customLook: "Current look: Custom mix",
    swaps: {
      wallColor: ["Main wall colour", { mist: "Mist blue", cream: "Warm cream", sage: "Sage green", oat: "Oat greige" }],
      floor: ["Floor finish", { oak: "Oak planks", terrazzo: "Cream terrazzo", cork: "Natural cork", concrete: "Matte concrete", moshizi: "Terrazzo" }],
      rug: ["Rug", { "blue-stripe": "Blue and cream stripe", jute: "Natural jute", stripe: "Quiet stripe", geometric: "Soft geometry" }],
      "cable-car": ["Painting, right wall", { "cable-car": "Cable car", "fog-bridge": "Golden Gate in fog", "golden-gate-mist": "Golden Gate at dawn", "marin-hills": "Marin headlands", "poster-sun": "Hills and sun" }],
      "redwood-path": ["Painting, entry hall", { "redwood-path": "Redwood path", "ferry-building": "Ferry Building", "oak-street": "Oak street", "poster-arch": "Arch poster", "poster-leaf": "Leaf poster" }],
      wallpaper: ["Right-wall wallpaper", { "grasscloth-oat": "Grasscloth, oat", "grasscloth-sage": "Grasscloth, sage", "grasscloth-charcoal": "Grasscloth, charcoal", none: "None (cream wall)" }],
      "lamp-wall": ["Painting above the lamp", { "fog-bridge": "Golden Gate in fog", "ferry-building": "Ferry Building", "moon-hills": "Hills and moon", "hills-sun": "Hills and sun", "botanical-window": "Window-sill vase", "blue-plate-lemons": "Lemons on a Blue Plate" }],
      yard: ["View outside", { auto: "Follow the mood", "fog-morning": "Foggy morning", "spring-bloom": "Spring bloom", "overcast-rain": "Overcast and damp" }],
    }, canvasLabel: "Room view. Use arrow keys to look around in center mode.",
    moods: {
      daylight: ["Daylight", "Soft Bay Area daylight, whiter and brighter, with the pendant only just on."],
      golden: ["Golden hour", "Low, warm afternoon light enters through the glass doors; the pendant stays soft."],
      movie: ["Movie night", "The pendant is off, the screen shows a cool city, and the floor and table lamps stay warm."],
      night: ["Night", "The garden turns blue while the globe pendant, counter light and side kitchen warm the dining room."],
      dinner: ["Dinner", "The pendant warms up, the counter lamps and table lamp are on, and a low warm sun remains."],
      sunday: ["Sunday morning", "The light is cooler and brighter, the pendant is off, and the floor and table lamps stay dim."],
      thanksgiving: ["Thanksgiving", "A steaming turkey and a full table sit in amber light, with the autumn garden beyond the glass."],
    },
  },
};
const $ = (id) => document.getElementById(id);
let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "zh";
let room = null;
const requestedMood = new URLSearchParams(location.search).get("mood");
// The room opens on a laid table all year: the turkey in November, the everyday dinner in the other months.
const seasonalMood = new Date().getMonth() === 10 ? "thanksgiving" : "dinner";
let mood = Object.hasOwn(COPY.zh.moods, requestedMood) ? requestedMood : seasonalMood;
let immersive = false;
let centerMode = false;

function otherRoomsUrl() {
  const from = new URLSearchParams(location.search).get("from");
  const url = new URL(from === "room02" ? "../bedroom/" : "../", location.href);
  url.searchParams.set("lang", lang === "en" ? "en" : "zh");
  return url.href;
}

const artChoice = { "cable-car": "golden-gate-mist", "redwood-path": "oak-street", "lamp-wall": "fog-bridge", yard: "auto", wallpaper: "grasscloth-oat" };
const surfaceChoice = { wall: "mist", floor: "oak", rug: "blue-stripe" };
const LOOK_PACKS = [
  // Paul 2026-11-04: the shuffle must be able to land back on the oak plank floor.
  { key: "oak-home", zh: "橡木暖家", en: "Oak home", wall: "oat", floor: "oak", rug: "stripe", wallpaper: "grasscloth-oat", art: { "cable-car": "cable-car", "redwood-path": "oak-street", "lamp-wall": "fog-bridge" } },
  { key: "coastal-oat", zh: "海岸燕麥", en: "Coastal oat", wall: "cream", floor: "terrazzo", rug: "jute", wallpaper: "grasscloth-oat", art: { "cable-car": "fog-bridge", "redwood-path": "redwood-path", "lamp-wall": "ferry-building" } },
  { key: "sage-garden", zh: "鼠尾草庭院", en: "Sage garden", wall: "sage", floor: "cork", rug: "stripe", wallpaper: "grasscloth-sage", art: { "cable-car": "marin-hills", "redwood-path": "oak-street", "lamp-wall": "hills-sun" } },
  { key: "fog-blue", zh: "霧藍海灣", en: "Fog-blue bay", wall: "mist", floor: "concrete", rug: "geometric", wallpaper: "none", art: { "cable-car": "cable-car", "redwood-path": "ferry-building", "lamp-wall": "moon-hills" } },
  { key: "redwood-warmth", zh: "紅杉暖調", en: "Redwood warmth", wall: "oat", floor: "cork", rug: "jute", wallpaper: "grasscloth-oat", art: { "cable-car": "poster-sun", "redwood-path": "redwood-path", "lamp-wall": "fog-bridge" } },
];
let selectedPack = "default";
let packRequest = 0;
function renderSwaps() {
  const copy = COPY[lang];
  $("swapsTitle").textContent = copy.swapsLabel;
  $("swapGroups").replaceChildren(...Object.entries(copy.swaps).map(([frame, [label, options]]) => {
    const group = document.createElement("div");
    group.className = "swap-group";
    group.dataset.frame = frame;
    const title = document.createElement("h3");
    title.textContent = label;
    const row = document.createElement("div");
    row.className = "swap-options";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", label);
    for (const [key, text] of Object.entries(options)) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.frame = frame;
      button.dataset.art = key;
      button.textContent = text;
      const selected = frame === "wallColor" ? surfaceChoice.wall : frame === "floor" ? surfaceChoice.floor : frame === "rug" ? surfaceChoice.rug : artChoice[frame];
      button.setAttribute("aria-pressed", String(selected === key));
      button.addEventListener("click", () => {
        if (frame === "wallColor") { surfaceChoice.wall = key; room?.setSurfaceFinish({ wall: key }); selectedPack = "custom"; }
        else if (frame === "floor" || frame === "rug") { surfaceChoice[frame] = key; room?.setSurfaceFinish({ [frame]: key }); selectedPack = "custom"; }
        else {
          artChoice[frame] = key;
          if (frame === "yard") room?.setYardView(key); else if (frame === "wallpaper") room?.setWallpaper(key); else room?.setArtwork(frame, key);
          selectedPack = "custom";
        }
        for (const other of row.children) other.setAttribute("aria-pressed", String(other.dataset.art === key));
        updateRandomLookStatus();
      });
      row.append(button);
    }
    group.append(title, row);
    return group;
  }));
}

function updateRandomLookStatus() {
  const pack = LOOK_PACKS.find((item) => item.key === selectedPack);
  const copy = COPY[lang];
  $("randomLookStatus").textContent = pack
    ? `${lang === "zh" ? "目前搭配：" : "Current look: "}${lang === "zh" ? pack.zh : pack.en}`
    : selectedPack === "custom" ? copy.customLook : copy.defaultLook;
}

function randomizeLook() {
  if (!room || !LOOK_PACKS.length) return;
  const choices = LOOK_PACKS.filter((pack) => pack.key !== selectedPack);
  const pack = choices[Math.floor(Math.random() * choices.length)];
  if (!pack) return;
  selectedPack = pack.key;
  Object.assign(surfaceChoice, { wall: pack.wall, floor: pack.floor, rug: pack.rug });
  Object.assign(artChoice, pack.art, { wallpaper: pack.wallpaper });
  room.setSurfaceFinish(surfaceChoice);
  room.setWallpaper(pack.wallpaper);
  const request = ++packRequest;
  const results = Object.entries(pack.art).map(([frame, option]) => new Promise((resolve) => {
    room.setArtwork(frame, option, resolve);
  }));
  renderSwaps(); updateRandomLookStatus();
  Promise.all(results).then((loaded) => {
    if (request !== packRequest) return;
    const failures = loaded.filter((result) => result?.status !== "loaded").length;
    if (failures) $("randomLookStatus").textContent = `${lang === "zh" ? "搭配已套用；有畫作載入失敗" : "Look applied; a print could not load"}`;
  });
}

function renderMoods() {
  const copy = COPY[lang];
  const group = $("moods");
  const focusedMood = document.activeElement?.dataset?.mood;
  const previousScrollLeft = group.scrollLeft;
  group.setAttribute("aria-label", lang === "zh" ? "選擇感覺" : "Choose a mood");
  group.replaceChildren(...Object.entries(copy.moods).map(([key, [label]]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.mood = key;
    button.textContent = label;
    button.setAttribute("aria-pressed", String(key === mood));
    button.addEventListener("click", () => {
      mood = key;
      renderMoods();
      $("why").textContent = COPY[lang].moods[mood][1];
      void room?.setMood(mood);
      sayMood(mood);
    });
    return button;
  }));
  $("why").textContent = copy.moods[mood][1];
  group.scrollLeft = previousScrollLeft;
  const selectedButton = group.querySelector('[data-mood="' + mood + '"]');
  let moodToReveal = selectedButton;
  if (focusedMood) {
    const focusedButton = group.querySelector('[data-mood="' + focusedMood + '"]');
    focusedButton?.focus({ preventScroll: true });
    moodToReveal = focusedButton || selectedButton;
  }
  if (moodToReveal) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (moodToReveal.isConnected && group.scrollWidth > group.clientWidth) {
        const groupRect = group.getBoundingClientRect();
        const buttonRect = moodToReveal.getBoundingClientRect();
        const originalSnap = group.style.scrollSnapType;
        group.style.scrollSnapType = "none";
        // Bring the button to the row's left edge (a snap point), not to an end: with seven moods a middle button can be a full screen from either end.
        if (buttonRect.left < groupRect.left || buttonRect.right > groupRect.right) group.scrollLeft += buttonRect.left - groupRect.left;
        requestAnimationFrame(() => { group.style.scrollSnapType = originalSnap; });
      }
    }));
  }
}

function renderCopy() {
  const copy = COPY[lang];
  if (!$("status").hidden) {
    const preview = $("scenePreview");
    $("status").textContent = !preview ? copy.loading : !preview.complete ? copy.previewLoading : preview.naturalWidth > 0 ? copy.failed : copy.previewUnavailable;
    if (preview) preview.alt = copy.previewAlt;
  }
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.title = ROOM_TITLE;
  const [number, name] = copy.title.split("｜");
  const prefix = document.createElement("span");
  prefix.className = "title-prefix";
  prefix.textContent = number + "｜";
  $("title").replaceChildren(prefix, name);
  $("roomPainting").href = `/gallery/?lang=${lang}#bay-area-cable-car`;
  $("roomPainting").textContent = lang === "en" ? "View Cable Car on the Hill →" : "看〈灣區・纜車與坡道〉 →";
  $("roomPainting").hidden = false;
  $("lead").textContent = copy.lead;
  $("note").textContent = copy.note;
  $("lang").textContent = copy.lang;
  $("lang").setAttribute("aria-label", copy.languageLabel);
  document.querySelector(".room").setAttribute("aria-label", copy.roomLabel);
  document.querySelector(".toolbar").setAttribute("aria-label", copy.settingsLabel);
  $("immersiveEnter").textContent = copy.full;
  $("immersiveExit").textContent = copy.exit;
  $("centerView").textContent = centerMode ? copy.orbit : copy.center;
  $("centerView").setAttribute("aria-pressed", String(centerMode));
  $("plaqueView").textContent = copy.plaque;
  $("nookView").textContent = copy.nook;
  $("recordView").textContent = copy.record;
  $("viewSwipeHint").textContent = copy.viewSwipe;
  $("randomLook").textContent = copy.randomLook;
  $("randomLook").setAttribute("aria-label", copy.randomLook);
  updateRandomLookStatus();
  renderSwaps();
  document.querySelector('#stage canvas')?.setAttribute('aria-label', copy.canvasLabel);
  { const how = document.getElementById("howMadeLink"); if (how) { how.textContent = lang === "en" ? "How this room was made →" : "這間房怎麼做出來的 →"; how.href = `/ai-lab/how-made/?lang=${lang}`; } } { const credit = document.getElementById("creditText"); if (credit) credit.textContent = lang === "en" ? "Paul sets the vision, direction and taste and gives the final yes · Claude Code brainstorms with Paul, writes task cards, reviews and tests · Codex follows the cards to draw concept art, build 3D and write code · Antigravity follows the cards to paint illustrations" : "Paul 定願景、方向與品味，最後說好 · Claude Code 與 Paul 腦力激盪、寫任務卡、審核與測試 · Codex 照任務卡畫概念圖、做 3D 與寫程式 · Antigravity 照任務卡畫插畫"; } 
  for (const id of ["portfolioHome", "immersivePortfolioHome"]) {
    const link = $(id);
    link.textContent = copy.portfolioHome;
    link.setAttribute("aria-label", copy.portfolioHomeLabel);
    link.href = `/?lang=${lang}`;
  }
  $("bayNightFilm").textContent = lang === "en" ? "▶ A Quiet Night In · 50 min of original music" : "▶ 灣區夜未眠 · 50 分鐘原創音樂";
  for (const id of ["headerOtherRooms", "immersiveOtherRooms"]) {
    const link = $(id);
    link.textContent = copy.otherRooms;
    link.setAttribute("aria-label", copy.otherRoomsLabel);
    link.href = otherRoomsUrl();
  }
  renderMoods();
  room?.setLang(lang);
}

function setImmersive(on, pushHistory = true) {
  if (!room || immersive === on) return;
  immersive = on;
  const shell = document.querySelector(".room");
  shell.classList.toggle("is-immersive", on);
  document.documentElement.classList.toggle("room-immersive", on);
  if (on) {
    $("immersiveControls").append($("randomLookControls"));
    $("immersiveControls").append($("moods"));
    if (pushHistory) history.pushState({ room03Immersive: true }, "", location.href);
    $("immersiveExit").focus({ preventScroll: true });
  } else {
    $("swapActions").append($("randomLookControls"));
    document.querySelector(".toolbar").append($("moods"));
    if (pushHistory) history.back();
    const returnTarget = $("immersiveEnter").getClientRects().length ? $("immersiveEnter") : $("lang");
    returnTarget.focus({ preventScroll: true });
  }
  room.resize();
  requestAnimationFrame(() => room.resize());
}

document.addEventListener("keydown", (event) => {
  if (travelDoor?.element?.open) return;
  if ((event.key === "ArrowRight" || event.key === "ArrowLeft") && event.target?.dataset?.mood) {
    const buttons = [...$("moods").querySelectorAll("button")];
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : buttons.length - 1;
    buttons[(index + step) % buttons.length].focus();
    return;
  }
  if (event.key !== "Tab" || !immersive) return;
  const controls = [...document.querySelectorAll('.room button, .room a[href], .room canvas[tabindex="0"]')]
    .filter((element) => element.getClientRects().length && !element.disabled);
  const first = controls[0], last = controls.at(-1);
  if (!first || !last) return;
  if (!document.activeElement.closest(".room")) { event.preventDefault(); (event.shiftKey ? last : first).focus(); return; }
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
});
$("immersiveEnter").addEventListener("click", () => setImmersive(true));
$("randomLook").addEventListener("click", randomizeLook);
$("centerView").addEventListener("click", () => { if (!centerMode) room?.setNookView?.(false); centerMode = !centerMode; room?.setCenterView(centerMode); renderCopy(); });
// Turn the orbit to the entry wall (180 degrees), where the house plaque hangs; leaves the standing view first if it is on.
$("plaqueView").addEventListener("click", () => { room?.setNookView?.(false); room?.setRecordView?.(false); if (centerMode) { centerMode = false; room?.setCenterView(false); } room?.setView(Math.PI); renderCopy(); });
// Step closer to the small entry nook (cork board, totes, key shelf); leaves the standing view first, like the entry-wall button.
$("nookView").addEventListener("click", () => { if (centerMode) { centerMode = false; room?.setCenterView(false); } room?.setNookView(true); renderCopy(); });
$("recordView").addEventListener("click", () => { if (centerMode) { centerMode = false; room?.setCenterView(false); } room?.setRecordView?.(true); renderCopy(); });
$("immersiveExit").addEventListener("click", () => setImmersive(false));
addEventListener("popstate", (event) => setImmersive(Boolean(event.state?.room03Immersive), false));
addEventListener("keydown", (event) => {
  if (immersive && event.key === "Escape") {
    event.preventDefault();
    setImmersive(false);
  }
});
$("lang").addEventListener("click", () => {
  lang = lang === "zh" ? "en" : "zh";
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(history.state, "", url);
  renderCopy();
});

renderCopy();
const viewButtons = document.querySelector(".view-buttons");
const updateViewSwipeHint = () => { $("viewSwipeHint").hidden = innerWidth > 500 || viewButtons.scrollWidth <= viewButtons.clientWidth + 2 || viewButtons.scrollLeft + viewButtons.clientWidth >= viewButtons.scrollWidth - 4; };
viewButtons.addEventListener("scroll", updateViewSwipeHint, { passive: true });
addEventListener("resize", updateViewSwipeHint);
requestAnimationFrame(updateViewSwipeHint);
$("status").textContent = COPY[lang].loading;
// The robot's and the door's tap targets and one shared bubble float over the 3D view and follow them on screen.
const robotHit = document.createElement("button");
robotHit.type = "button"; robotHit.id = "robotHit"; robotHit.className = "robot-hit"; robotHit.hidden = true;
const doorHit = document.createElement("button");
doorHit.type = "button"; doorHit.id = "doorHit"; doorHit.className = "robot-hit door-hit"; doorHit.hidden = true;
const robotBubble = document.createElement("div");
robotBubble.id = "robotBubble"; robotBubble.className = "robot-bubble"; robotBubble.hidden = true; robotBubble.setAttribute("role", "dialog");
robotBubble.innerHTML = '<p data-robot-line></p><div class="robot-links"><button class="travel-door-trigger" data-travel-door-trigger data-robot-travel type="button"></button></div>';
$("stage").parentElement.append(robotHit, doorHit, robotBubble);
let robotBubbleTimer = 0;
let bubbleOwner = "robot";
// The robot says one short line when the visitor switches mood (Room 01 does the same); the line is a mood remark, not a link, so the
// "choose a room" button is hidden for it. Nothing is said on first load, and an open door bubble is never interrupted.
const ROBOT_MOOD_LINES = {
  daylight: { zh: "早安，廚房今天很亮。", en: "Good morning, the kitchen is bright today." },
  golden: { zh: "夕陽照在流理台上，正好。", en: "Golden light on the counter, just right." },
  movie: { zh: "今晚看電影，爆米花備好了嗎？", en: "Movie night. Is the popcorn ready?" },
  night: { zh: "夜深了，只留一盞小燈。", en: "Late night, just one small light on." },
  dinner: { zh: "好像聞到晚餐香了。", en: "Smells like dinner is almost ready." },
  sunday: { zh: "週日早晨，咖啡慢慢泡。", en: "Sunday morning, the coffee takes its time." },
  thanksgiving: { zh: "感恩節快樂，今年有火雞。", en: "Happy Thanksgiving, there's turkey this year." },
};
let moodLineKey = null;
function renderRobotCopy() {
  const copy = COPY[lang];
  robotHit.setAttribute("aria-label", copy.robotLabel);
  doorHit.setAttribute("aria-label", copy.doorLabel);
  robotBubble.querySelector("[data-robot-line]").textContent = bubbleOwner === "door" ? copy.doorLine : bubbleOwner === "mood" ? ROBOT_MOOD_LINES[moodLineKey][lang] : copy.robotLine;
  robotBubble.querySelector(".robot-links").hidden = bubbleOwner === "mood";
  robotBubble.querySelector("[data-robot-travel]").textContent = copy.robotChoose;
}
function placeTarget(button, rect) {
  if (!rect) { button.hidden = true; return; }
  const width = Math.max(44, rect.right - rect.left), height = Math.max(44, rect.bottom - rect.top);
  button.hidden = false;
  Object.assign(button.style, { left: `${rect.left + (rect.right - rect.left) / 2 - width / 2}px`, top: `${rect.top + (rect.bottom - rect.top) / 2 - height / 2}px`, width: `${width}px`, height: `${height}px` });
}
function placeRobotUi() {
  const robotRect = room?.robotScreen?.(), doorRect = room?.doorScreen?.();
  placeTarget(robotHit, robotRect);
  // In the close record view the door sits at the edge of the picture and its tap area would grow over the view buttons, so it rests there.
  placeTarget(doorHit, room?.recordViewInfo?.() ? null : doorRect);
  const anchor = bubbleOwner === "door" ? doorRect : robotRect;
  if (!anchor) { robotBubble.hidden = true; return; }
  if (!robotBubble.hidden) Object.assign(robotBubble.style, { left: `${(anchor.left + anchor.right) / 2}px`, top: `${Math.max(8, anchor.top - 10)}px` });
}
function closeBubble() {
  robotBubble.hidden = true;
  if (room?.doorIsOpen?.()) room.doorClose();
}
function openBubble(owner) {
  bubbleOwner = owner;
  if (owner === "door") room?.doorOpen?.();
  else { room?.robotHop?.(); if (room?.doorIsOpen?.()) room.doorClose(); }
  renderRobotCopy();
  robotBubble.hidden = false;
  placeRobotUi();
  clearTimeout(robotBubbleTimer);
  robotBubbleTimer = setTimeout(closeBubble, 6000);
}
function sayMood(key) {
  if (!ROBOT_MOOD_LINES[key] || (!robotBubble.hidden && bubbleOwner === "door")) return;
  moodLineKey = key; bubbleOwner = "mood";
  renderRobotCopy();
  robotBubble.hidden = false;
  placeRobotUi();
  clearTimeout(robotBubbleTimer);
  robotBubbleTimer = setTimeout(closeBubble, 3000);
}
robotHit.addEventListener("click", () => openBubble("robot"));
doorHit.addEventListener("click", () => openBubble("door"));
const travelDoor = initTravelDoor({
  currentRoom: "room03",
  getLang: () => lang,
  onChoose: (destination, href) => {
    clearTimeout(robotBubbleTimer);
    robotBubble.hidden = true;
    if (immersive) {
      setImmersive(false, false);
      // Clear the immersive history marker before navigation so Back does not reopen full screen.
      history.replaceState(null, "", location.href);
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { location.assign(href); return; }
    const fade = document.createElement("div");
    fade.className = "portal-fade";
    Object.assign(fade.style, { position: "fixed", inset: "0", zIndex: "60", background: destination.transitionColor, opacity: "0", transition: "opacity .24s ease" });
    document.body.append(fade);
    requestAnimationFrame(() => { fade.style.opacity = "1"; });
    setTimeout(() => location.assign(href), 260);
  },
  beforeOpen: (trigger) => {
    if (trigger?.matches?.("[data-robot-travel]")) clearTimeout(robotBubbleTimer);
  },
  afterClose: (trigger) => {
    if (trigger?.matches?.("[data-robot-travel]") && !robotBubble.hidden) robotBubbleTimer = setTimeout(closeBubble, 6000);
  },
});
robotBubble.addEventListener("pointerenter", () => clearTimeout(robotBubbleTimer));
robotBubble.addEventListener("focusin", () => clearTimeout(robotBubbleTimer));
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && !travelDoor.element.open && !robotBubble.hidden) { clearTimeout(robotBubbleTimer); closeBubble(); } });

import("./kitchen.js?v=auto").then(({ start }) => start({ stage: $("stage"), arrivalMood: mood, onShortView: () => { centerMode = false; renderCopy(); }, onReady: (instance) => {
  room = instance;
  window.__room03 = instance;
  $("randomLook").disabled = false;
  renderRobotCopy();
  instance.onRender?.(placeRobotUi);
  $("status").hidden = true;
  $("immersiveEnter").hidden = false;
  $("centerView").hidden = false;
  $("plaqueView").hidden = false;
  $("nookView").hidden = false;
  $("recordView").hidden = false;
  $("swaps").hidden = false;
  renderCopy();
  requestAnimationFrame(updateViewSwipeHint);
  room.setArtwork("cable-car", artChoice["cable-car"]);
  void room.setMood(mood);
  $("kitchenRoom").classList.remove("scene-pending");
} })).catch((error) => {
  console.error(error);
  try { room?.dispose(); } catch (disposeError) { console.error(disposeError); }
  room = null;
  delete window.__room03;
  $("kitchenRoom").setAttribute("data-scene-unavailable", "");
  for (const id of ["immersiveEnter", "centerView", "plaqueView", "nookView", "recordView", "swaps"]) $(id).hidden = true;
  robotHit.hidden = true;
  doorHit.hidden = true;
  const preview = $("scenePreviewTemplate").content.cloneNode(true);
  const image = preview.querySelector("#scenePreview");
  image.addEventListener("load", renderCopy);
  image.addEventListener("error", renderCopy);
  $("stage").replaceChildren(preview);
  $("randomLook").disabled = true;
  document.querySelector(".toolbar").hidden = true;
  $("swapActions").hidden = true;
  $("why").hidden = true;
  $("viewSwipeHint").hidden = true;
  $("status").hidden = false;
  renderCopy();
  $("kitchenRoom").classList.remove("scene-pending");
});

// Desktop full screen: a compact, foldable controls plate instead of a full-width strip over the picture (Paul 2026-11-17). Phones keep the old strip.
import("../immersive-dock.js?v=auto").then(({ initImmersiveDock }) => initImmersiveDock({ room: document.querySelector(".room"), controls: document.getElementById("immersiveControls") })).catch(() => {});
