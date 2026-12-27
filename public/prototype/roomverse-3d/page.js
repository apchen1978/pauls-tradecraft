// ROOMVERSE 3D page: text, language, and loading the 3D room only when the visitor asks for it.
import { initTravelDoor } from "./travel-door.js?v=7";
const TRAVEL_COPY = { zh: { button: "去別的房間 · Travel", bubble: "看看其他房間" }, en: { button: "Travel to another room", bubble: "Explore other rooms" } };
const COPY = {
  zh: {
    title: "換一道光，\n房間就換了心情",
    leadCover: "試試清晨的光，或午後的雨。點下方進客廳，換一面牆、一張地毯、窗簾與掛畫，再自由轉動視角。",
    lead: "試試清晨的光，或午後的雨。換一面牆、一張地毯，再選窗簾和掛畫。拖一下轉動房間，或點「看電視牆」。",
    enter: "進來客廳坐坐", loading: "房間準備中…", failed: "這台裝置打不開 3D。先看看這張房間圖，或在 YouTube 看完整影片。",
    note: "插畫示意｜人機協作空間習作。家具、畫作與織品先以插畫定調，再轉譯為 3D 幾何與即時光影互動；非實際販售商品，真實色澤與質感以現場樣品與光線為準。",
    home: "⌂ 作品集首頁", homeLabel: "回到作品集首頁", portal: "看看其他房間", portalHint: "選一間繼續逛。", lang: "EN", open: "點我變風格 ▸", close: "收起 ◂", fullScreen: "全螢幕", exitFullScreen: "退出",
  },
  en: {
    title: "One room, many ways to come home",
    leadCover: "Try morning light or rain. Enter the living room below to restyle walls, rug, curtains and art.",
    lead: "Try morning light or a rainy afternoon. Choose the walls, rug, curtains and art. Drag to turn the room, or tap ‘Turn to the TV wall’.",
    enter: "Come sit in the living room", loading: "Setting up the room…", failed: "3D can't open on this device. See the room in this picture, or watch the full film on YouTube.",
    note: "Illustrated study created with AI. Drawings guided the furniture, fabrics and artwork. Code brings the room and its changing light to life. For real interiors, check samples in the light of the room.",
    home: "⌂ Portfolio home", homeLabel: "Back to portfolio home", portal: "Explore other rooms", portalHint: "Choose a room to keep exploring.", lang: "中", open: "Tap to restyle ▸", close: "Hide ◂", fullScreen: "Full screen", exitFullScreen: "Exit",
  },
};
const $ = (id) => document.getElementById(id);
let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "zh";
const arrivedFromRoom02 = new URLSearchParams(location.search).get("from") === "room02";
const arrivedFromRoom03 = new URLSearchParams(location.search).get("from") === "room03";
// Keep these sentences verbatim with the five story cards in feeling-to-room/app.js.
const PEOPLE_STORIES = {
  rain: { zh: "加班到十點，外面下著雨。", en: "Working late; rain is falling outside." },
  chic: { zh: "明早要簡報，想先把自己整理好。", en: "A presentation tomorrow; she wants to feel ready." },
  family: { zh: "週末，兩個孩子和長輩都要來。", en: "The family is coming over this weekend." },
  tech: { zh: "在家寫到半夜，只想要安靜。", en: "Working from home past midnight, they need quiet." },
  tv: { zh: "週五晚上，只想窩著追劇。", en: "Friday night, and she wants nothing but the sofa and a good series." },
};
const entryParams = new URLSearchParams(location.search);
const storyOrigin = entryParams.get("from") === "fu" ? PEOPLE_STORIES[entryParams.get("who")] : null;
let storyHintDismissed = false;
let room = null;
let immersive = false, immersiveHistoryExit = false;
let travelDoor = null;
function renderOriginHint() {
  const hint = $("originHint");
  if (!storyOrigin || storyHintDismissed) { hint.hidden = true; return; }
  const story = storyOrigin[lang];
  $("originStory").textContent = lang === "zh"
    ? `這個房間來自「先有fu，再有家」：${story}`
    : `This room comes from “Feeling First”: ${story}`;
  const back = $("originBack"); back.textContent = lang === "zh" ? "回到她的故事" : "Back to her story";
  back.href = `/prototype/feeling-to-room/?lang=${lang}`;
  const close = $("originClose"); close.textContent = "×"; close.setAttribute("aria-label", lang === "zh" ? "關閉故事提示" : "Close story note");
  hint.hidden = false;
}
function updatePaintingLink() {
  const cover = document.body.classList.contains("welcome");
  const id = cover ? "room01-taipei-xiangshan" : "alishan-tea-table";
  const label = cover
    ? { en: "View Taipei from Xiangshan →", zh: "看〈象山・台北夜色〉 →" }
    : { en: "View Tea Above the Clouds →", zh: "看〈阿里山・雲海茶席〉 →" };
  $("lead").textContent = cover ? COPY[lang].leadCover : COPY[lang].lead;
  $("roomPainting").href = '/gallery/?lang=' + lang + '#' + id;
  $("roomPainting").textContent = label[lang];
  $("roomFilm").textContent = lang === "en" ? "Watch the full session on YouTube ↗" : "在 YouTube 看完整影片 ↗";
}
function text() {
  const c = COPY[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.title = lang === "en" ? "ROOMVERSE 3D · Living Room" : "ROOMVERSE 3D｜空間幻境";
  $("title").textContent = c.title; $("enter").textContent = c.enter;
  updatePaintingLink();
  $("note").textContent = c.note; $("home").textContent = c.home; $("home").href = `/?lang=${lang}`; $("home").setAttribute("aria-label", c.homeLabel); $("lang").textContent = c.lang;
  { const how = document.getElementById("howMadeLink"); if (how) { how.textContent = lang === "en" ? "How this room was made →" : "這間房怎麼做出來的 →"; how.href = `/ai-lab/how-made/?lang=${lang}`; } }
  { const credit = document.getElementById("creditText"); if (credit) credit.textContent = lang === "en" ? "Paul Chen led the design and selected the final details. Claude Code helped plan and test the room, Codex created concept art and built the 3D experience, and Antigravity contributed illustrations." : "Paul 定願景、方向與品味，最後說好 · Claude Code 與 Paul 腦力激盪、寫任務卡、審核與測試 · Codex 照任務卡畫概念圖、做 3D 與寫程式 · Antigravity 照任務卡畫插畫"; }
  if ($("worksExitPrefix")) $("worksExitPrefix").textContent = lang === "en" ? "Part of Paul Chen’s portfolio · " : "這是 Paul Chen 作品集的一部分 · ";
  if ($("worksExitLink")) { $("worksExitLink").textContent = lang === "en" ? "See his international business works" : "看他的國際業務判斷作品"; $("worksExitLink").href = `/?lang=${lang}#works`; }
  $("portalBtn").textContent = c.portal; $("portalHint").textContent = c.portalHint;
  $("travelDoorBtn").textContent = TRAVEL_COPY[lang].button;
  document.querySelectorAll("[data-travel-door-action]").forEach((button) => { button.textContent = TRAVEL_COPY[lang].bubble; });
  $("immersiveEnter").textContent = c.fullScreen; $("immersiveExit").textContent = c.exitFullScreen; $("immersiveDoor").textContent = c.portal;
  renderOriginHint();
  room?.setLang(lang);
  travelDoor?.refresh();
  setPanelOpen(document.querySelector(".room").classList.contains("panel-open"));
}
// On wide screens the options start tucked away so the whole room can be seen; the button brings them back.
function setPanelOpen(open) {
  document.querySelector(".room").classList.toggle("panel-open", open);
  const t = $("panelToggle"); t.setAttribute("aria-expanded", String(open)); t.textContent = open ? COPY[lang].close : COPY[lang].open;
}
$("panelToggle").onclick = () => setPanelOpen(!document.querySelector(".room").classList.contains("panel-open"));
travelDoor = initTravelDoor({
  currentRoom: "room01",
  getLang: () => lang,
  onChoose: (destination, href) => {
    if (immersive) {
      setImmersive(false, false);
      history.replaceState(null, "", location.href);
    }
    void room?.openPortal({ transitionColor: destination.transitionColor, destinationUrl: href });
  },
  beforeOpen: (trigger) => { if (trigger?.matches?.("[data-travel-door-action]")) room?.pauseGuideBubble(); },
  afterClose: (trigger) => { if (trigger?.matches?.("[data-travel-door-action]")) room?.resumeGuideBubble(); },
});
function placeHomeLink(on) {
  const link = $("home");
  if (on) $("immersiveExits").prepend(link);
  else document.querySelector("header .left").prepend(link);
}
function setImmersive(on, pushHistory = true) {
  if (!room || immersive === on) return;
  immersive = on;
  placeHomeLink(on);
  document.querySelector(".room").classList.toggle("is-immersive", on);
  document.documentElement.classList.toggle("room-immersive", on);
  if (on) {
    if (pushHistory) history.pushState({ ...(history.state && typeof history.state === "object" ? history.state : {}), room01Immersive: true }, "", location.href);
    $("immersiveExit").focus({ preventScroll: true });
  } else ($("immersiveEnter").getClientRects().length ? $("immersiveEnter") : $("portalBtn")).focus({ preventScroll: true });
  room.resize();
  requestAnimationFrame(() => {
    room.resize();
    if (on) {
      const row = $("immersiveControls").querySelector(".immersive-moods .immersive-row");
      const selected = row?.querySelector('button[aria-pressed="true"]');
      if (selected) {
        const a = selected.getBoundingClientRect(), r = row.getBoundingClientRect();
        row.scrollLeft += a.left - r.left - (r.width - a.width) / 2;
      }
    }
  });
}
$("immersiveEnter").onclick = () => setImmersive(true);
$("immersiveExit").onclick = () => { immersiveHistoryExit = true; setImmersive(false); history.back(); };
addEventListener("popstate", (event) => {
  if (!immersive && !immersiveHistoryExit && !event.state?.room01Immersive) return;
  const leaving = immersive || immersiveHistoryExit;
  immersiveHistoryExit = false;
  setImmersive(Boolean(event.state?.room01Immersive), false);
  if (leaving && !event.state?.room01Immersive) room?.syncUrl();
});
addEventListener("pageshow", (event) => {
  if (event.persisted && immersive) {
    setImmersive(false, false);
    history.replaceState(null, "", location.href);
  }
});
$("originClose").onclick = () => { storyHintDismissed = true; $("originHint").hidden = true; };
document.addEventListener("keydown", (e) => { if (e.key !== "Escape" || travelDoor?.element?.open) return; if (immersive) { e.preventDefault(); $("immersiveExit").click(); } else if (document.querySelector(".room").classList.contains("panel-open") && !$("panelToggle").hidden) { setPanelOpen(false); $("panelToggle").focus(); } });
$("lang").onclick = () => { lang = lang === "zh" ? "en" : "zh"; const u = new URL(location.href); u.searchParams.set("lang", lang); history.replaceState(history.state, "", u); text(); };
$("enter").onclick = async () => {
  document.body.classList.remove("welcome");
  $("enter").hidden = true; $("status").hidden = false; $("status").textContent = COPY[lang].loading;
  try {
    const { start } = await import("./app.js?v=auto");
    room = await start({ stage: $("stage"), panel: $("panel"), lang, arriveFromRoom02: arrivedFromRoom02, onTravelChoice: () => travelDoor?.open(immersive ? $("immersiveDoor") : $("portalBtn")) });
    $("poster").hidden = true; $("status").hidden = true; $("panel").hidden = false; $("panelToggle").hidden = false; $("portalRow").hidden = false;
    $("roomToolbar").hidden = !matchMedia("(max-width: 768px)").matches;
    $("immersiveEnter").hidden = false;
    setPanelOpen(false);
    updatePaintingLink();
    window.__room = room; // test hook
    if (arrivedFromRoom02) room.beginReturnArrival();
    // The wall is outside the starting view; defer its optional maps until the room is interactive.
    setTimeout(() => room?.scheduleTvWallTextures(), 1800);
  } catch (e) {
    console.error(e);
    document.body.classList.add("welcome");
    updatePaintingLink();
    $("poster").hidden = false; $("enter").hidden = false; $("status").textContent = COPY[lang].failed;
  }
};
text();
if (arrivedFromRoom02 || arrivedFromRoom03) $("enter").click(); // arrivals from other rooms open directly into the living room

// Desktop full screen: a compact, foldable controls plate instead of a full-width strip over the picture (Paul 2026-11-17). Phones keep the old strip.
import("./immersive-dock.js?v=auto").then(({ initImmersiveDock }) => initImmersiveDock({ room: document.querySelector(".room"), controls: document.getElementById("immersiveControls") })).catch(() => {});
