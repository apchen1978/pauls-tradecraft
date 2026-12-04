import { COLLECTION, PIECES, validatePieces } from "./pieces.js?v=2026120401";

validatePieces(PIECES);
const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "zh";
const copy = COLLECTION[lang];
const roomCollectionIds = new Set(["room02-la-coast-collection", "room01-corner-watercolour", "room02-city-new-york", "room02-city-san-francisco", "room02-city-brooklyn", "room03-bay-cable-car", "room03-ferry-building", "room03-marin-hills", "room01-amber-fig", "room02-blue-hour", "room03-lemons", "room04-rain-lane", "room01-alishan-forest-train", "room01-taipei-xiangshan", "room03-golden-gate-mist", "room04-shanghai-river-evening"]);
const $ = (id) => document.getElementById(id);
document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
document.title = `${copy.title} · Paul’s Tradecraft`;
for (const [id, key] of Object.entries({ "sound-title": "soundTitle", "sound-note": "soundNote", title: "title", subtitle: "subtitle", skip: "skip", hint: "hint", "pair-title": "pairTitle", "pair-note": "pairNote", "doors-title": "doorsTitle", "doors-note": "doorsNote", "roomverse-title": "roomverseTitle", "roomverse-note": "roomverseNote", "room-collection-title": "roomCollectionTitle", "bay-title": "bayTitle", "bay-note": "bayNote", "more-title": "moreTitle", "more-note": "moreNote", "move-title": "moveTitle", "move-note": "moveNote", "sh-title": "shTitle", "sh-note": "shNote", "tv-title": "tvTitle", "tv-note": "tvNote", back: "back", close: "close", previous: "previous", next: "next", "made-label": "made" })) $(id).textContent = copy[key];
$("home").href = `/?lang=${lang}`;
$("home").ariaLabel = copy.home;
$("back").href = `/ai-lab/?lang=${lang}#gallery-front`;
$("sound-link").href = `/music-lounge/?lang=${lang}`;
$("sound-link").textContent = copy.soundCta;
const worksLink = $("works-link");
if (worksLink) {
  worksLink.href = `/?lang=${lang}#works`;
  worksLink.textContent = lang === "en" ? "See Paul’s international business works" : "看 Paul 的國際業務判斷作品";
}
document.querySelectorAll(".languages a").forEach((a) => {
  if (a.getAttribute("lang") === document.documentElement.lang) a.setAttribute("aria-current", "page");
  else a.removeAttribute("aria-current");
});

const dialog = $("viewer");
const roomLink = $("viewer-room-link");
roomLink.textContent = copy.viewInRoom;
let selected = 0;
let trigger;
function showPainting(index) {
  selected = (index + PIECES.length) % PIECES.length;
  const piece = PIECES[selected];
  $("viewer-source").srcset = piece.imageSmall;
  const image = $("viewer-image");
  image.width = piece.width;
  image.height = piece.height;
  image.alt = piece.alt[lang];
  image.src = piece.image;
  $("viewer-art").className = `viewer-art frame-${piece.frame}`;
  $("viewer-title").textContent = piece.title[lang];
  $("viewer-caption").textContent = piece.caption[lang];
  $("viewer-made").textContent = piece.made[lang];
  if (piece.roomHref) {
    const url = new URL(piece.roomHref, location.origin);
    url.searchParams.set("lang", lang);
    roomLink.href = url.pathname + url.search;
    roomLink.hidden = false;
  } else {
    if (document.activeElement === roomLink) $("close").focus();
    roomLink.hidden = true;
    roomLink.removeAttribute("href");
  }
}
function openPainting(index, button) {
  trigger = button;
  showPainting(index);
  dialog.showModal();
  document.body.classList.add("viewing");
}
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
  image.src = piece.thumbnail;
  image.width = piece.width;
  image.height = piece.height;
  image.alt = piece.alt[lang];
  image.loading = index < 2 ? "eager" : "lazy";
  image.decoding = "async";
  button.append(image);
  button.addEventListener("click", () => openPainting(index, button));
  const title = document.createElement(roomCollectionIds.has(piece.id) ? "h4" : "h3");
  title.textContent = piece.title[lang];
  const caption = document.createElement("p");
  caption.textContent = piece.caption[lang];
  article.append(button, title, caption);
  return article;
}
PIECES.forEach((piece, index) => {
  const slot = piece.id === "harbor-dusk" ? "solo" : ["ai-lab-digital-room", "ai-lab-open-horizon"].includes(piece.id) ? "doors" : roomCollectionIds.has(piece.id) ? "room-collection" : piece.id.startsWith("room02-sports-") ? "move" : piece.id.startsWith("room04-shanghai-") ? "shanghai" : piece.id.startsWith("roomtv-") ? "tv" : piece.id.startsWith("roomverse-") ? "roomverse" : piece.id.startsWith("bayarea-") ? "bayarea" : ["imagined-harbor", "modern-harbor"].includes(piece.id) ? "harbours" : "collection";
  $(slot).append(makePainting(piece, index));
});
$("solo-section").hidden = false;
$("close").addEventListener("click", () => dialog.close());
$("previous").addEventListener("click", () => showPainting(selected - 1));
$("next").addEventListener("click", () => showPainting(selected + 1));
dialog.addEventListener("keydown", (event) => {
  if (event.key === "Tab") {
    const controls = [...dialog.querySelectorAll("button:not([disabled]), a[href]")];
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
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showPainting(selected + (event.key === "ArrowRight" ? 1 : -1));
  }
});
dialog.addEventListener("close", () => {
  document.body.classList.remove("viewing");
  trigger?.focus({ preventScroll: true });
});
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
