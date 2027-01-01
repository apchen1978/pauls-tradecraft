// ROOMVERSE 3D page: text, language, and loading the 3D room only when the visitor asks for it.
import { initTravelDoor } from "./travel-door.js?v=7";
const TRAVEL_COPY = { zh: { button: "去別的房間 · Travel", bubble: "看看其他房間" }, en: { button: "Travel to another room", bubble: "Explore other rooms" } };
const COPY = {
  zh: {
    title: "台北，傍晚六點。", roomTitle: "大安的客廳", roomNo: "Room 01 · 台北客廳",
    leadCover: "巷口的車燈亮了，沙發上還留著夕陽。點下方進客廳，挑張唱片，陪台北一起入夜。",
    lead: "拖一下轉動房間，或點「看電視牆」。點窗邊的小機器人聽音樂。",
    enter: "進來客廳坐坐", loading: "正在打開客廳的燈…", failed: "這台裝置打不開 3D。先看看這張房間圖，或在 YouTube 看完整影片。",
    note: "插畫示意。這間客廳是對 2027 年台北生活的想像，家具與織品為 3D 設計習作。",
    home: "⌂ 作品集首頁", homeLabel: "回到作品集首頁", portal: "看看其他房間", portalHint: "選一間繼續逛。", lang: "EN", open: "換個風格 ▸", close: "收起 ◂", fullScreen: "全螢幕", exitFullScreen: "退出",
  },
  en: {
    title: "Taipei at Dusk", roomTitle: "A living room in Da’an", roomNo: "Room 01 · Taipei",
    leadCover: "The last light of day rests on the sofa. Enter the living room below. Put on a record and watch Taipei slip into evening.",
    lead: "Drag to turn the room, or tap ‘Turn to the TV wall’. Tap the robot by the window for music.",
    enter: "Come sit in the living room", loading: "Switching on the lights…", failed: "3D can't open on this device. See the room in this picture, or watch the full film on YouTube.",
    note: "Illustrated study of an imagined Taipei home in 2027. The furniture and textiles are original 3D studies.",
    home: "⌂ Portfolio home", homeLabel: "Back to portfolio home", portal: "Explore other rooms", portalHint: "Choose a room to keep exploring.", lang: "中", open: "Restyle ▸", close: "Hide ◂", fullScreen: "Full screen", exitFullScreen: "Exit",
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
    ? { en: "Taipei from Xiangshan →", zh: "看〈象山・台北夜色〉 →" }
    : { en: "Tea Above the Clouds →", zh: "看〈阿里山・雲海茶席〉 →" };
  $("roomPainting").href = '/gallery/?lang=' + lang + '#' + id;
  $("roomPainting").textContent = label[lang];
  $("roomFilm").textContent = lang === "en" ? "Watch on YouTube ↗" : "在 YouTube 看完整影片 ↗";
}
function describeRoom() {
  const c = COPY[lang], cover = document.body.classList.contains("welcome");
  $("title").textContent = cover ? c.title : c.roomTitle;
  $("lead").textContent = cover ? c.leadCover : c.lead;
  $("roomNo").textContent = c.roomNo;
  updatePaintingLink();
}
function text() {
  const c = COPY[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.title = c.title + " | ROOMVERSE 3D";
  $("enter").textContent = c.enter;
  describeRoom();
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
  describeRoom();
  $("enter").hidden = true; $("status").hidden = false; $("status").textContent = COPY[lang].loading;
  try {
    const { start } = await import("./app.js?v=auto");
    room = await start({ stage: $("stage"), panel: $("panel"), lang, arriveFromRoom02: arrivedFromRoom02, onTravelChoice: () => travelDoor?.open(immersive ? $("immersiveDoor") : $("portalBtn")) });
    $("poster").hidden = true; $("status").hidden = true; $("panel").hidden = false; $("panelToggle").hidden = false; $("portalRow").hidden = false;
    $("roomToolbar").hidden = !matchMedia("(max-width: 768px)").matches;
    $("immersiveEnter").hidden = false;
    setPanelOpen(false);
    window.__room = room; // test hook
    if (arrivedFromRoom02) room.beginReturnArrival();
    // The wall is outside the starting view; defer its optional maps until the room is interactive.
    setTimeout(() => room?.scheduleTvWallTextures(), 1800);
  } catch (e) {
    console.error(e);
    document.body.classList.add("welcome");
    describeRoom();
    $("poster").hidden = false; $("enter").hidden = false; $("status").textContent = COPY[lang].failed;
  }
};
text();
if (arrivedFromRoom02 || arrivedFromRoom03 || new URLSearchParams(location.search).get("from") === "room05") $("enter").click(); // arrivals from other rooms open directly into the living room

// Desktop full screen: a compact, foldable controls plate instead of a full-width strip over the picture (Paul 2026-11-17). Phones keep the old strip.
import("./immersive-dock.js?v=auto").then(({ initImmersiveDock }) => initImmersiveDock({ room: document.querySelector(".room"), controls: document.getElementById("immersiveControls") })).catch(() => {});
