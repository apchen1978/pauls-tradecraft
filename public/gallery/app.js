import { COLLECTION, LYRICS_COVERS, PIECES, validatePieces } from "./pieces.js?v=citywalks20-helsinki03";

import { behind } from "./behind-the-object.js";
validatePieces(PIECES);
const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "zh";
const copy = COLLECTION[lang];
const pairKeys = { taipei: "tp", bay: "bay", shanghai: "sh", helsinki: "helsinki" };
const roomPair = piece => piece.id.startsWith("roomverse-") && pairKeys[piece.id.split("-")[1]];
const roomCollectionIds = new Set(["room01-taipei-blue-hour-20261229", "room01-taipei-golden-hour-rain", "room01-taipei-window-101", "room02-la-coast-collection", "room01-corner-watercolour", "room02-city-new-york", "room02-city-san-francisco", "room02-city-brooklyn", "room03-bay-cable-car", "room03-ferry-building", "room03-marin-hills", "room01-amber-fig", "room02-blue-hour", "room03-lemons", "room04-rain-lane", "room01-alishan-forest-train", "room01-taipei-xiangshan", "room01-alishan-tea-mist", "room01-alishan-tea-garden", "room03-golden-gate-mist", "room04-shanghai-river-evening"]);
const $ = (id) => document.getElementById(id);
document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
document.title = `${copy.title} · Paul’s Tradecraft`;
for (const [id, key] of Object.entries({ "sound-title": "soundTitle", "sound-note": "soundNote", "lyrics-title": "lyricsTitle", "lyrics-note": "lyricsNote", title: "title", subtitle: "subtitle", "about-note": "aboutNote", skip: "skip", hint: "hint", "pair-title": "pairTitle", "pair-note": "pairNote", "doors-title": "doorsTitle", "doors-note": "doorsNote", "sh-pair-title": "shPairTitle", "helsinki-pair-title": "helsinkiPairTitle", "helsinki-pair-note": "helsinkiPairNote", "tp-pair-title": "tpPairTitle", "bay-pair-title": "bayPairTitle", "roomverse-title": "roomverseTitle", "roomverse-note": "roomverseNote", "room-collection-title": "roomCollectionTitle", "bay-title": "bayTitle", "bay-note": "bayNote", "more-title": "moreTitle", "more-note": "moreNote", "move-title": "moveTitle", "move-note": "moveNote", "sh-title": "shTitle", "sh-note": "shNote", "tv-title": "tvTitle", "tv-note": "tvNote", back: "back", close: "close", previous: "previous", next: "next", "made-label": "made" })) $(id).textContent = copy[key];
$("home").href = `/?lang=${lang}`;
$("home").ariaLabel = copy.home;
$("back").href = `/ai-lab/?lang=${lang}#gallery-front`;
$("sound-link").href = `/music-lounge/?lang=${lang}`;
$("sound-link").textContent = copy.soundCta;
$("lyrics-link").href = `https://apchen1978.github.io/ai-lyrics-generator-demo/?lang=${lang}`;
$("lyrics-link").textContent = copy.lyricsCta;
const shortsLink = $("shorts-link");
if (shortsLink) {
  shortsLink.href = `/?lang=${lang}#showcase-short-film`;
  shortsLink.textContent = lang === "en" ? "Light & Sound Shorts · Leave the Light On" : "看光影短章 · 那盞燈還亮著";
}
const worksLink = $("works-link");
if (worksLink) {
  worksLink.href = `/?lang=${lang}#works`;
  worksLink.textContent = lang === "en" ? "See Paul’s international business works" : "看 Paul 的國際業務判斷作品";
}
document.querySelectorAll(".languages a").forEach((a) => {
  if (a.getAttribute("lang") === document.documentElement.lang) a.setAttribute("aria-current", "page");
  else a.removeAttribute("aria-current");
});

const english = lang === "en";
$("business-cover-label").textContent = english ? "BUSINESS   /   EDITORIAL IMAGERY" : "BUSINESS   /   商務影像";
$("business-cover-title").textContent = english ? "Business in Four Frames" : "商務的四個瞬間";
$("business-cover-note").textContent = english ? "Four AI-created photographic-style concept covers, from overseas markets to order decisions, margins and supplier checks. Not documentary photographs." : "從海外市場到接單、利潤與供應商查核，四幅寫實攝影風格的 AI 概念封面，並非實景照片。";
$("business-cover-link").href = `/?lang=${lang}&view=business#one-deal`;
$("business-cover-link").textContent = english ? "Explore the business tools →" : "前往商務工具 →";
$("trade-label").textContent = english ? "TRADERADAR   /   PRODUCT STUDIES" : "TRADERADAR   /   商務產品系列";
$("trade-title").textContent = english ? "Still Life in Transit" : "旅途中的靜物";
$("trade-link").href = `/prototype/trade-radar/?lang=${lang}`;
$("trade-link").textContent = english ? "Explore TradeRadar →" : "前往海外商機雷達 →";
const night = $("night");
const lightingKey = "gallery.lighting";
night.querySelector("span").textContent = english ? "Night" : "夜間展廳";
function setNight(active) {
  document.documentElement.classList.toggle("night", active);
  night.setAttribute("aria-pressed", String(active));
}
try { setNight(localStorage.getItem(lightingKey) === "night"); } catch { setNight(false); }
night.addEventListener("click", () => {
  const active = night.getAttribute("aria-pressed") !== "true";
  setNight(active);
  try { localStorage.setItem(lightingKey, active ? "night" : "day"); } catch { /* Session only. */ }
});

const exhibitions = {
  "shanghai-slowly": {
    place: { zh: "上海", en: "Shanghai" }, time: { zh: "午後", en: "Afternoon" },
    study: { zh: "午間特餐與訂位", en: "Lunch specials" },
    room: "04", piece: "roomverse-room04-shanghai-slowly-concept", track: "adagio",
    title: { zh: "上海・慢板", en: "Shanghai, Slowly" },
    note: {
      zh: "隔著街角的玻璃窗，看兩位機器人咖啡師在吧台遞杯。聽一段《慢板》，留意鋼琴樂句之間的停頓，再走進畫裡的咖啡廳。",
      en: "Look through the café window. Two robot baristas pass a cup across the counter. In Adagio, listen for the pause between piano phrases before you step inside.",
    },
    listen: { zh: "到 Music Lounge 聽《慢板》 →", en: "Find Adagio in Music Lounge →" },
    visit: { zh: "走進 3D 咖啡廳", en: "Visit the 3D café" },
    roomHref: `/prototype/roomverse-3d/cafe/?lang=${lang}`,
  },
  "alishan-tea-table": {
    place: { zh: "阿里山", en: "Alishan" }, time: { zh: "清晨", en: "Dawn" },
    study: { zh: "聽懂月台變更", en: "Platform changes" },
    room: "01", piece: "room01-alishan-tea-mist", track: "window-afternoon",
    title: { zh: "阿里山・雲海茶席", en: "Tea Above the Clouds" },
    note: {
      zh: "茶壺和茶杯在近處，晨光落在遠方的茶園與雲海上。配一段《晨曦》，再回 Room 01，看看這幅畫掛在客廳裡的樣子。",
      en: "A teapot and cups sit close by while morning light reaches the tea fields and clouds beyond. Listen to Morning Light, then return to Room 01 to see the painting in the living room.",
    },
    listen: { zh: "到 Music Lounge 聽《晨曦》 →", en: "Find Morning Light in Music Lounge →" },
    visit: { zh: "走進 Room 01", en: "Visit Room 01" },
    roomHref: `/prototype/roomverse-3d/?lang=${lang}&print=alishan-tea-mist`,
  },
  "bay-area-cable-car": {
    place: { zh: "灣區", en: "Bay Area" }, time: { zh: "上午", en: "Morning" },
    study: { zh: "早晨路況報導", en: "Traffic report" },
    room: "03", piece: "room03-bay-cable-car", track: "bay-area-afternoon",
    title: { zh: "灣區・纜車與坡道", en: "Bay Area, Cable Car on the Hill" },
    note: {
      zh: "一輛纜車沿坡道爬升，遠方的海灣還帶著薄霧。聽一段《灣區晴日》的鋼琴和沙鈴，再走進 Room 03，看陽光怎麼落在餐桌上。",
      en: "A cable car climbs the hill while the bay lingers in a light haze. Listen to the piano and shaker in West Coast Sun, then visit Room 03 to see where the sunlight falls on the dining table.",
    },
    listen: { zh: "到 Music Lounge 聽《灣區晴日》 →", en: "Find West Coast Sun in Music Lounge →" },
    visit: { zh: "走進 Room 03", en: "Visit Room 03" },
    roomHref: `/prototype/roomverse-3d/kitchen/?lang=${lang}`,
  },
  "brooklyn-blue-hour": {
    place: { zh: "布魯克林", en: "Brooklyn" }, time: { zh: "入夜", en: "Dusk" },
    room: "02", piece: "room02-blue-hour", track: "brooklyn-windowsill",
    title: { zh: "布魯克林的藍色時刻", en: "Brooklyn at Blue Hour" },
    note: {
      zh: "紅磚屋頂沉入藍色暮光，還有一扇窗亮著。聽《布魯克林窗台》的電鋼琴，再走到 Room 02 床邊，看看這幅橫畫怎麼收進一只直式畫框。",
      en: "Brick rooftops slip into blue dusk, but one window is still lit. Listen to the electric piano in Brooklyn Windowsill, then step into Room 02 to see how the panorama fits a portrait frame by the bed.",
    },
    listen: { zh: "到 Music Lounge 聽《布魯克林窗台》 →", en: "Find Brooklyn Windowsill in Music Lounge →" },
    visit: { zh: "走進 Room 02", en: "Visit Room 02" },
    roomHref: `/prototype/roomverse-3d/bedroom/?lang=${lang}&scene=blue-hour`,
  },
};
const exhibitByPiece = new Map(Object.entries(exhibitions).map(([hash, entry]) => [entry.piece, { ...entry, hash }]));
const listenHref = (entry) => `/music-lounge/?lang=${lang}#${entry.track}`;

const journey = $("journey");
$("journey-title").textContent = english ? "Four scenes, one day" : "一日四景";
$("leave-exhibit").textContent = english ? "Back to all paintings" : "回到全部畫作";
const itinerary = ["alishan-tea-table", "bay-area-cable-car", "shanghai-slowly", "brooklyn-blue-hour"];
for (const slug of itinerary) {
  const exhibit = exhibitions[slug];
  const link = document.createElement("a");
  link.href = "#" + slug;
  const time = document.createElement("small");
  time.textContent = exhibit.time[lang];
  link.append(time, exhibit.place[lang]);
  journey.append(link);
}

const dialog = $("viewer");
const roomLink = $("viewer-room-link");
roomLink.textContent = copy.viewInRoom;
const zoom = $("zoom");
const stage = $("zoom-stage");
const zoomImage = $("zoom-image");
$("zoom-open").textContent = "\u2922 " + copy.zoomOpen;
$("zoom-open").setAttribute("aria-label", copy.zoomOpenLabel);
$("zoom-in").textContent = "+";
$("zoom-in").setAttribute("aria-label", copy.zoomIn);
$("zoom-out").textContent = "\u2212";
$("zoom-out").setAttribute("aria-label", copy.zoomOut);
$("zoom-fit").textContent = copy.zoomFit;
$("zoom-close").textContent = copy.zoomClose;
$("zoom-hint").textContent = copy.zoomHint;
let selected = 0;
let trigger;
let focusBeforeViewer;
let viewerOpenedHash = "";
function showPainting(index) {
  selected = (index + PIECES.length) % PIECES.length;
  const piece = PIECES[selected];
  $("catalog-position").textContent = (english ? "Gallery " : "全館 ") + String(selected + 1).padStart(2, "0") + " / " + PIECES.length;
  dialog.scrollTop = 0;
  const exhibit = exhibitByPiece.get(piece.id);
  const track = $("viewer-track");
  const pairing = companion.get(piece.id);
  track.hidden = !exhibit && !piece.track && !pairing;
  if (exhibit) {
    track.href = listenHref(exhibit);
    track.textContent = exhibit.listen[lang];
  } else if (piece.track) {
    track.href = listenHref(piece);
    track.textContent = copy.soundCta + " →";
  } else if (pairing) {
    track.href = listenHref({track:pairing[1]});
    track.textContent = english ? "Listen with this painting →" : "配一首曲子聽 →";
  } else {
    track.removeAttribute("href");
  }
  $("viewer-source").srcset = piece.imageSmall;
  const image = $("viewer-image");
  image.width = piece.width;
  image.height = piece.height;
  image.alt = piece.alt[lang];
  image.src = piece.image;
  $("viewer-art").className = `viewer-art frame-${piece.frame}`;
  $("viewer-art").classList.toggle("morning-harbour", piece.id === "modern-harbor");
  $("viewer-title").textContent = piece.title[lang];
  $("viewer-caption").textContent = piece.caption[lang];
  $("viewer-made").textContent = piece.made[lang];
  const note = behind(piece.id, lang);
  const link = $("behind-link");
  if (!note && document.activeElement === link) $("close").focus();
  $("behind-object").hidden = !note;
  $("behind-note").textContent = note?.note || "";
  link.textContent = note ? note.action + "  →" : "";
  if (note) link.href = note.url;
  else link.removeAttribute("href");
  const film = roomFilms[piece.filmRoom];
  if (film) {
    roomLink.textContent = (english ? "Watch " : "觀看") + film[lang] + " ↗";
    roomLink.href = film.url;
    roomLink.hidden = false;
  } else if (piece.lesson) {
    roomLink.textContent = english ? "Explore this scene in Well Said (Chinese interface) ↗" : "到 Well Said 練這一幕 ↗";
    roomLink.href = "https://apchen1978.github.io/well-said/codex/conversation.html#" + piece.lesson;
    roomLink.hidden = false;
  } else if (exhibit || piece.roomHref) {
    const url = new URL(exhibit?.roomHref ?? piece.roomHref, location.origin);
    url.searchParams.set("lang", lang);
    roomLink.textContent = (piece.roomEntrance || roomPair(piece)) ? copy[(piece.roomEntrance || roomPair(piece)) + "PairLink"] : copy.viewInRoom;
    roomLink.href = url.pathname + url.search;
    roomLink.hidden = false;
  } else if (pairing) {
    roomLink.href = "/prototype/roomverse-3d/"+pairing[0]+"?lang="+lang;
    roomLink.textContent = english ? "Explore the room →" : "走進這間房 →";
    roomLink.hidden = false;
  } else {
    if (document.activeElement === roomLink) $("close").focus();
    roomLink.hidden = true;
    roomLink.removeAttribute("href");
  }
}
function openPainting(index, button) {
  trigger = button;
  focusBeforeViewer = document.activeElement;
  viewerOpenedHash = location.hash.slice(1) === PIECES[index].id ? location.hash : "";
  showPainting(index);
  dialog.showModal();
  document.body.classList.add("viewing");
}
// Keep distant rows out of the first download even if native lazy loading prefetches several screens.
const upcoming = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    upcoming.unobserve(target);
    if (target.dataset.preview) {
      target.srcset = target.dataset.preview;
      delete target.dataset.preview;
    }
    target.src = target.dataset.thumbnail;
    delete target.dataset.thumbnail;
  }
}, { rootMargin: "600px 0px" }) : null;

function makePainting(piece, index) {
  const article = document.createElement("article");
  article.className = "painting";
  article.dataset.piece = piece.id;
  const button = document.createElement("button");
  button.type = "button";
  button.className = `art-button frame-${piece.frame}`;
  button.setAttribute("aria-label", copy.open + piece.title[lang]);
  button.setAttribute("aria-haspopup", "dialog");
  const image = document.createElement("img");
  image.width = piece.width;
  image.height = piece.height;
  image.alt = piece.alt[lang];
  image.loading = index < 2 ? "eager" : "lazy";
  image.decoding = "async";
  if (index < 2 || !upcoming) image.src = piece.thumbnail;
  else {
    image.dataset.thumbnail = piece.thumbnail;
    if (piece.market) {
      image.sizes = "(max-width: 650px) 90vw, (max-width: 1000px) 44vw, 40vw";
      image.dataset.preview = `${piece.thumbnail} 480w, ${piece.imageSmall} 800w`;
    }
    upcoming.observe(image);
  }
  button.append(image);
  button.addEventListener("click", () => openPainting(index, button));
  const title = document.createElement(roomCollectionIds.has(piece.id) || roomPair(piece) ? "h4" : "h3");
  title.textContent = piece.title[lang];
  const caption = document.createElement("p");
  caption.textContent = piece.caption[lang];
  article.append(button, title, caption);
  if (piece.market) {
    const place = document.createElement("span");
    place.textContent = piece.market[lang];
    title.append(place);
  }
  const exhibit = exhibitByPiece.get(piece.id);
  if (exhibit) {
    const link = document.createElement("a");
    link.href = "#" + exhibit.hash;
    link.textContent = english ? `${exhibit.title.en} · Mini exhibition →` : `${exhibit.title.zh}小展 →`;
    article.append(link);
  }
  if (piece.track) {
    const link = document.createElement("a");
    link.href = listenHref(piece);
    link.className = "sound-link";
    link.textContent = english ? "Listen in Music Lounge" : "到 Music Lounge 聽";
    link.setAttribute("aria-label", link.textContent + " · " + piece.title[lang]);
    article.append(link);
  }
  if (piece.id === "mg-harbour") {
    const play = document.createElement("a");
    play.href = "/mg-mini-demo/?lang=" + lang;
    play.textContent = english ? "Play with MG →" : "去找 MG 玩 →";
    article.append(play);
  }
  return article;
}
// Group by city, keeping one catalogue index and the existing lightbox order.
const cityGroups = new Map();
const cityWorks = PIECES.filter(p => p.city);
$("city-title").textContent = english ? "Thirty-seven cities in watercolor" : "三十七城，水彩漫步";
$("city-note").textContent = english
  ? "From a London café to a beach football match in Rio. Choose a city to see its Well Said scenes."
  : "從倫敦的咖啡館到里約熱內盧的沙灘球場。選一座城，看看 Well Said 會話裡的風景。";
function selectCity(name) {
  for (const [city, {wall, button}] of cityGroups) {
    wall.hidden = city !== name;
    button.setAttribute("aria-pressed", String(city === name));
  }
  const wall = cityGroups.get(name).wall;
  const label = wall.getAttribute("aria-label");
  $("city-status").textContent = english
    ? label + " · " + wall.childElementCount + " of " + cityWorks.length + " works"
    : label + " · " + wall.childElementCount + " 幅／系列共 " + cityWorks.length + " 幅";
}
function addCityPainting(piece, index) {
  const name = piece.city.en;
  if (!cityGroups.has(name)) {
    const button = document.createElement("button");
    const wall = document.createElement("div");
    wall.id = "walk-" + piece.id;
    wall.setAttribute("role", "group");
    wall.setAttribute("aria-label", piece.city[lang]);
    button.type = "button";
    button.textContent = piece.city[lang];
    button.setAttribute("aria-controls", wall.id);
    button.addEventListener("click", () => selectCity(name));
    $("city-picker").append(button);
    $("city-wall").append(wall);
    cityGroups.set(name, {wall, button});
  }
  cityGroups.get(name).wall.append(makePainting(piece,index));
}

PIECES.forEach((piece, index) => {
  if (piece.city) return addCityPainting(piece, index);
  if (piece.id.startsWith("lyrics-")) return;
  if (piece.id.startsWith("business-cover-")) {
    $("business-cover-wall").append(makePainting(piece, index));
    return;
  }
  if (piece.market) {
    $("trade-wall").append(makePainting(piece, index));
    return;
  }
  const slot = piece.id.startsWith("sleeve-") ? "sleeves" : ["harbor-dusk", "starry-departure"].includes(piece.id) ? "solo" : ["ai-lab-digital-room", "ai-lab-open-horizon"].includes(piece.id) ? "doors" : roomCollectionIds.has(piece.id) ? "room-collection" : piece.id.startsWith("room02-sports-") ? "move" : piece.id.startsWith("room04-shanghai-") ? "shanghai" : piece.id.startsWith("roomtv-") ? "tv" : roomPair(piece) ? roomPair(piece) + "-pair" : piece.id.startsWith("roomverse-") ? "roomverse" : piece.id.startsWith("bayarea-") ? "bayarea" : ["imagined-harbor", "modern-harbor"].includes(piece.id) ? "harbours" : "collection";
  $(slot).append(makePainting(piece, index));
});
selectCity("Rio de Janeiro");

// Curated 27-cover Lyrics Generator 3.0 wall (reuses 14 existing PIECES without duplicating asset files).
// Only the 13 new covers show here; the other 14 already hang in the sections above (Paul 2026-12-25 review).
LYRICS_COVERS.filter((id) => id.startsWith("lyrics-")).forEach((id) => {
  const index = PIECES.findIndex((p) => p.id === id);
  if (index >= 0) $("lyrics").append(makePainting(PIECES[index], index));
});
$("solo-section").hidden = false;

// Use the existing section headings in both languages. The index never duplicates paintings.
const directory = $("directory");
const indexLinks = $("index-links");
$("index-label").textContent = english ? "Index" : "展覽目錄";
const sections = new Map();
for (const heading of document.querySelectorAll(".exhibition h2")) {
  const section = heading.closest(".exhibition");
  if (!section.id) section.id = heading.id.replace(/-title$/, "-gallery");
  section.tabIndex = -1;
  sections.set(section.id, section);
  const link = document.createElement("a");
  link.href = "#" + section.id;
  link.textContent = heading.textContent;
  link.addEventListener("click", () => {
    directory.open = false;
    section.focus({ preventScroll: true });
  });
  indexLinks.append(link);
}
directory.addEventListener("keydown", event => {
  if (event.key === "Escape" && directory.open) {
    directory.open = false;
    directory.querySelector("summary").focus();
  }
});
document.addEventListener("click", event => {
  if (!directory.contains(event.target)) directory.open = false;
});
directory.addEventListener("focusout", event => {
  if (event.relatedTarget && !directory.contains(event.relatedTarget)) directory.open = false;
});

// Native swipe remains available. Buttons step by the measured distance between cards.
for (const row of document.querySelectorAll(".art-grid:not(.solo-grid,.harbours)")) {
  const items = row.children;
  if (items.length < 2) continue;
  const controls = document.createElement("div");
  controls.className = "rail-controls";
  const count = document.createElement("span");
  const step = () => items[1].offsetLeft - items[0].offsetLeft;
  const current = () => Math.max(0, Math.min(items.length - 1, Math.round(row.scrollLeft / (step() || 1))));
  function arrow(direction, label) {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-controls", row.id);
    button.setAttribute("aria-label", label);
    button.textContent = direction === 1 ? "→" : "←";
    button.addEventListener("click", () => row.scrollTo({ left: (current() + direction) * step() }));
    return button;
  }
  const prev = arrow(-1, english ? "Scroll left" : "向左看");
  const next = arrow(1, english ? "Scroll right" : "向右看");
  function update() {
    if (!controls.offsetWidth) return;
    const index = current();
    count.textContent = (index + 1) + " / " + items.length;
    prev.disabled = index === 0;
    next.disabled = index === items.length - 1;
  }
  controls.append(prev, count, next);
  row.after(controls);
  row.addEventListener("scroll", update, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(update).observe(row);
  else {
    update();
    window.addEventListener("resize", update);
  }
}

// The exhibition uses the existing catalogue entry and its zoom viewer.
// Curated links open only known catalogue entries. Related music is a listening suggestion.
const companion = new Map([
  ["roomverse-room04-shanghai-slowly-interior-concept", ["cafe/", "adagio"]],
  ["room03-lemons", ["kitchen/", "bay-area-afternoon"]],
  ["room02-city-new-york", ["bedroom/", "brooklyn-windowsill"]],
  ["roomverse-taipei-101", ["", "first-train"]],
  ["room01-alishan-forest-train", ["", "window-afternoon"]],
]);
function linkedPaintingIndex(slug) {
  return PIECES.findIndex(piece => piece.id === slug && (behind(slug,lang) || piece.city || piece.id.startsWith("business-cover-") || piece.id.startsWith("roomverse-helsinki-") || piece.market || piece.track || piece.filmRoom || piece.roomEntrance || companion.has(slug) || exhibitByPiece.has(slug) || ["sleeve-brooklyn-night-vinyl", "mg-harbour", "room01-taipei-xiangshan", "starry-departure", "harbor-dusk", "modern-harbor", "imagined-harbor"].includes(piece.id)));
}

const roomFilms = {
  "01": { url: "https://youtu.be/mLVw8rXFeKE", zh: "台北客廳 · 1 小時", en: "Taipei Living Room · 1 hour" },
  "02": { url: "https://youtu.be/7wYYni7NzOo", zh: "布魯克林雨夜 · 1 小時", en: "Brooklyn Rain & Vinyl Piano · 1 hour" },
  "03": { url: "https://youtu.be/6fDyvGcvYfc", zh: "灣區夜未眠 · 50 分鐘 · 25/5/20", en: "Bay Area Kitchen: A Quiet Night In · 50 min · 25/5/20" },
  "04": { url: "https://youtu.be/9Q8NnHqQ3Dg", zh: "上海慢板 · 1 小時", en: "Shanghai, Slowly · 1 hour" },
};

function showExhibition() {
  const section = $("shanghai-slowly");
  const slug = location.hash.slice(1);
  const exhibit = Object.hasOwn(exhibitions, slug) ? exhibitions[slug] : null;
  const paintingIndex = linkedPaintingIndex(slug);
  section.hidden = !exhibit;
  for (const link of journey.querySelectorAll("a")) {
    if (link.hash === location.hash) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  document.querySelectorAll(".languages a").forEach(link => { link.hash = exhibit || paintingIndex >= 0 || sections.has(slug) ? location.hash : ""; });
  if (paintingIndex >= 0) {
    if (PIECES[paintingIndex].city) selectCity(PIECES[paintingIndex].city.en);
    const button = document.querySelector('[data-piece="' + slug + '"] button');
    button.scrollIntoView({ block: "center", inline: "center" });
    openPainting(paintingIndex, button);
    return;
  }
  if (!exhibit) {
    sections.get(slug)?.scrollIntoView();
    if (slug === "journey") journey.scrollIntoView();
    return;
  }
  const art = $("shanghai-art");
  if (section.dataset.exhibit !== slug) {
    const index = PIECES.findIndex(piece => piece.id === exhibit.piece);
    const piece = PIECES[index];
    const image = new Image(piece.width, piece.height);
    image.alt = piece.alt[lang];
    image.srcset = `${piece.imageSmall} 750w, ${piece.image} ${piece.width}w`;
    image.sizes = "(max-width: 720px) 75vw, 420px";
    image.src = piece.image;
    art.replaceChildren(image);
    art.setAttribute("aria-label", copy.open + piece.title[lang]);
    art.onclick = () => openPainting(index, art);
    $("exhibit-room-number").textContent = "ROOM " + exhibit.room;
    $("shanghai-label").textContent = exhibit.time[lang] + " · " + exhibit.place[lang];
    $("shanghai-title").textContent = exhibit.title[lang];
    $("shanghai-note").textContent = exhibit.note[lang];
    $("shanghai-track").href = listenHref(exhibit);
    $("shanghai-track").textContent = exhibit.listen[lang];
    $("shanghai-room").href = exhibit.roomHref;
    $("shanghai-room").textContent = exhibit.visit[lang];
    const film = roomFilms[exhibit.room];
    const filmLink = $("room-film");
    filmLink.hidden = !film;
    if (film) {
      filmLink.href = film.url;
      filmLink.textContent = (english ? "Watch " : "觀看") + film[lang] + " ↗";
    } else {
      filmLink.removeAttribute("href");
      filmLink.textContent = "";
    }
    const study = $("study-link");
    study.hidden = !exhibit.study;
    if (exhibit.study) {
      study.href = `https://apchen1978.github.io/well-said/codex/#gallery/${slug}/${lang}`;
      study.textContent = english ? `Well Said · ${exhibit.study.en} (EN / 中文) ↗` : `Well Said 聽力 · ${exhibit.study.zh} ↗`;
    } else {
      study.removeAttribute("href");
      study.textContent = "";
    }
    section.dataset.exhibit = slug;
  }
  journey.scrollIntoView({ block: "start" });
}
showExhibition();
window.addEventListener("hashchange", showExhibition);
$("close").addEventListener("click", () => dialog.close());
$("previous").addEventListener("click", () => showPainting(selected - 1));
$("next").addEventListener("click", () => showPainting(selected + 1));
// ---- enlarge: pan and zoom a painting on a full-screen layer
const ZOOM_MIN = 1;
const ZOOM_STEP = 1.5;
// How far a painting may be stretched past its own pixels before it turns soft: each painting gets the zoom
// that keeps its picture within this many device pixels per file pixel, never below 1.5x and never above 3x.
const UPSCALE_BUDGET = 3;
let zoomLevel = 1;
let fitWidth = 0;
let zoomMax = 3;
function computeFit() {
  const nw = zoomImage.naturalWidth || 1;
  const nh = zoomImage.naturalHeight || 1;
  fitWidth = Math.min(stage.clientWidth / nw, stage.clientHeight / nh) * nw;
  const density = window.devicePixelRatio || 1;
  zoomMax = Math.min(3, Math.max(1.5, (UPSCALE_BUDGET * nw) / (fitWidth * density)));
}
function syncZoomUi() {
  stage.classList.toggle("is-zoomed", zoomLevel > 1.01);
  $("zoom-in").disabled = zoomLevel >= zoomMax - 0.01;
  $("zoom-out").disabled = zoomLevel <= ZOOM_MIN + 0.01;
  $("zoom-fit").disabled = zoomLevel <= ZOOM_MIN + 0.01;
}
// Keeps the point under (focusX, focusY), in stage coordinates, where it is.
function applyZoom(level, focusX, focusY) {
  const next = Math.min(zoomMax, Math.max(ZOOM_MIN, level));
  const stageBox = stage.getBoundingClientRect();
  const before = zoomImage.getBoundingClientRect();
  const fx = focusX === undefined ? stage.clientWidth / 2 : focusX;
  const fy = focusY === undefined ? stage.clientHeight / 2 : focusY;
  const fracX = before.width ? (stage.scrollLeft + fx - (before.left - stageBox.left + stage.scrollLeft)) / before.width : 0.5;
  const fracY = before.height ? (stage.scrollTop + fy - (before.top - stageBox.top + stage.scrollTop)) / before.height : 0.5;
  zoomLevel = next;
  zoomImage.style.width = Math.round(fitWidth * zoomLevel) + "px";
  const after = zoomImage.getBoundingClientRect();
  stage.scrollLeft = after.left - stageBox.left + stage.scrollLeft + fracX * after.width - fx;
  stage.scrollTop = after.top - stageBox.top + stage.scrollTop + fracY * after.height - fy;
  if (zoomLevel <= ZOOM_MIN + 0.01) { stage.scrollLeft = 0; stage.scrollTop = 0; }
  syncZoomUi();
}
// Keep the exit visible. Only dim secondary controls after pointer users stop moving.
let idleTimer;
function wakeControls(event) {
  clearTimeout(idleTimer);
  zoom.classList.remove("is-idle");
  if (event?.type === "keydown" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  idleTimer = setTimeout(() => zoom.classList.add("is-idle"), 3500);
}
zoom.addEventListener("pointermove", wakeControls);
zoom.addEventListener("pointerdown", wakeControls);
zoom.addEventListener("keydown", wakeControls);

function openZoom() {
  const piece = PIECES[selected];
  zoom.hidden = false;
  zoomLevel = 1;
  zoomImage.alt = piece.alt[lang];
  const ready = () => { computeFit(); applyZoom(1); };
  zoomImage.onload = ready;
  zoomImage.src = piece.image;
  if (zoomImage.complete && zoomImage.naturalWidth > 0) ready();
  $("zoom-close").focus();
  wakeControls();
}
function closeZoom() {
  if (zoom.hidden) return;
  clearTimeout(idleTimer);
  zoom.hidden = true;
  zoomImage.removeAttribute("src");
  $("zoom-open").focus({ preventScroll: true });
}
$("zoom-open").addEventListener("click", openZoom);
$("viewer-image").addEventListener("click", openZoom);
$("zoom-close").addEventListener("click", closeZoom);
$("zoom-in").addEventListener("click", () => applyZoom(zoomLevel * ZOOM_STEP));
$("zoom-out").addEventListener("click", () => applyZoom(zoomLevel / ZOOM_STEP));
$("zoom-fit").addEventListener("click", () => applyZoom(1));
// pointer: click toggles the zoom, a mouse drag pans, two fingers pinch
const pointers = new Map();
let pinchDistance = 0;
let dragFrom = null;
let moved = 0;
stage.addEventListener("pointerdown", (event) => {
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, type: event.pointerType });
  moved = 0;
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinchDistance = Math.hypot(a.x - b.x, a.y - b.y);
  } else if (event.pointerType === "mouse" && zoomLevel > 1.01) {
    dragFrom = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop };
    stage.classList.add("is-dragging");
  }
});
stage.addEventListener("pointermove", (event) => {
  const known = pointers.get(event.pointerId);
  if (!known) return;
  moved += Math.abs(event.clientX - known.x) + Math.abs(event.clientY - known.y);
  known.x = event.clientX;
  known.y = event.clientY;
  if (pointers.size === 2 && pinchDistance > 0) {
    const [a, b] = [...pointers.values()];
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    const box = stage.getBoundingClientRect();
    applyZoom(zoomLevel * (distance / pinchDistance), (a.x + b.x) / 2 - box.left, (a.y + b.y) / 2 - box.top);
    pinchDistance = distance;
  } else if (dragFrom) {
    stage.scrollLeft = dragFrom.left - (event.clientX - dragFrom.x);
    stage.scrollTop = dragFrom.top - (event.clientY - dragFrom.y);
  }
});
function endPointer(event) {
  const wasTap = pointers.size === 1 && moved < 6 && event.type === "pointerup" && event.target === zoomImage;
  pointers.delete(event.pointerId);
  if (pointers.size < 2) pinchDistance = 0;
  dragFrom = null;
  stage.classList.remove("is-dragging");
  if (wasTap) {
    const box = stage.getBoundingClientRect();
    applyZoom(zoomLevel > 1.01 ? 1 : Math.min(2.5, zoomMax), event.clientX - box.left, event.clientY - box.top);
  }
}
stage.addEventListener("pointerup", endPointer);
stage.addEventListener("pointercancel", endPointer);
window.addEventListener("resize", () => { if (!zoom.hidden && zoomImage.naturalWidth) { computeFit(); applyZoom(zoomLevel); } });
zoom.addEventListener("keydown", (event) => {
  if (event.key === "+" || event.key === "=") { event.preventDefault(); applyZoom(zoomLevel * ZOOM_STEP); }
  else if (event.key === "-" || event.key === "_") { event.preventDefault(); applyZoom(zoomLevel / ZOOM_STEP); }
  else if (event.key === "0") { event.preventDefault(); applyZoom(1); }
});
dialog.addEventListener("cancel", (event) => {
  if (!zoom.hidden) { event.preventDefault(); closeZoom(); }
});

dialog.addEventListener("keydown", (event) => {
  if (event.key === "Tab") {
    const scope = zoom.hidden ? dialog : zoom;
    const controls = [...scope.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')].filter((control) => control.offsetParent !== null);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  if (!zoom.hidden) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showPainting(selected + (event.key === "ArrowRight" ? 1 : -1));
  }
});
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  clearTimeout(idleTimer);
  if (!zoom.hidden) { zoom.hidden = true; zoomImage.removeAttribute("src"); }
  document.body.classList.remove("viewing");
  // A queued close from an ordinary thumbnail must not clear a newly visited deep link.
  if (viewerOpenedHash && location.hash === viewerOpenedHash && linkedPaintingIndex(location.hash.slice(1)) >= 0) {
    history.replaceState(null, "", location.pathname + location.search + (trigger.closest("#sleeves") ? "#record-sleeves" : ""));
    document.querySelectorAll(".languages a").forEach(link => { link.hash = location.hash; });
  }
  // The close event is queued. A visitor may already have focused the index or another link.
  if (document.activeElement === document.body || document.activeElement === focusBeforeViewer) {
    trigger?.focus({ preventScroll: true });
  }
});
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
