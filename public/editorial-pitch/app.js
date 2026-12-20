import { EDITORIAL_DECK } from "./deck-data.js";

const params = new URLSearchParams(window.location.search);
let lang = params.get("lang") === "en" ? "en" : "zh";
let current = Math.min(EDITORIAL_DECK.total, Math.max(1, Number(params.get("slide")) || 1));
let activeLayer = "A";
let timerId = null;

const imgA = document.getElementById("imgA");
const imgB = document.getElementById("imgB");
const counter = document.getElementById("counter");
const fill = document.getElementById("fill");
const prev = document.getElementById("prev");
const next = document.getElementById("next");
const chaptersEl = document.getElementById("chapters");
const backLink = document.getElementById("backLink");
const gtmBackLink = document.getElementById("gtmBackLink");
const headingText = document.getElementById("headingText");
const subHeadingText = document.getElementById("subHeadingText");
const introKicker = document.getElementById("introKicker");
const introCopy = document.getElementById("introCopy");
const signalsEl = document.getElementById("signals");
const dlLink = document.getElementById("dlLink");
const packLink = document.getElementById("packLink");
const footnoteEl = document.getElementById("footnote");
const noteBtn = document.getElementById("noteBtn");
const noteBtnLabel = document.getElementById("noteBtnLabel");
const noteDrawer = document.getElementById("noteDrawer");
const noteKicker = document.getElementById("noteKicker");
const noteText = document.getElementById("noteText");
const slideAction = document.getElementById("slideAction");
const autoBtn = document.getElementById("autoBtn");
const autoLabel = document.getElementById("autoLabel");
const cinemaBtn = document.getElementById("cinemaBtn");
const cinemaBtnLabel = document.getElementById("cinemaBtnLabel");
const langBtns = Array.from(document.querySelectorAll(".lang-switch button"));

const preloadCache = new Set();
function preload(src) {
  if (preloadCache.has(src)) return;
  preloadCache.add(src);
  const im = new Image();
  im.src = src;
}

function slideSrc(index, targetLang = lang) {
  return `./slides/${targetLang}-${String(index).padStart(2, "0")}.webp`;
}

function updateUrl() {
  const nextParams = new URLSearchParams(window.location.search);
  nextParams.set("lang", lang);
  nextParams.set("slide", String(current));
  const nextUrl = `${window.location.pathname}?${nextParams.toString()}`;
  window.history.replaceState(null, "", nextUrl);
}

function renderChrome() {
  const m = EDITORIAL_DECK[lang];
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.title = m.docTitle;
  backLink.textContent = m.backLabel;
  backLink.href = `/?lang=${lang}`;
  gtmBackLink.textContent = m.gtmBackLabel;
  gtmBackLink.href = lang === "en" ? "/cases/brand-gtm-playbook/?lang=en" : "/cases/brand-gtm-playbook/";
  headingText.textContent = m.heading;
  subHeadingText.textContent = m.subHeading;
  introKicker.textContent = m.introKicker;
  introCopy.textContent = m.introCopy;
  signalsEl.innerHTML = m.signals.map((s) => `<span>${s}</span>`).join("");
  dlLink.textContent = m.downloadLabel;
  dlLink.href = m.downloadHref;
  if (packLink) {
    packLink.textContent = m.packLabel;
    packLink.href = m.packHref;
  }
  footnoteEl.textContent = m.footnote;
  noteKicker.textContent = m.noteLabel;
  prev.setAttribute("aria-label", m.prevLabel);
  next.setAttribute("aria-label", m.nextLabel);

  langBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));

  chaptersEl.innerHTML = m.slides
    .map((s, idx) => {
      const no = idx + 1;
      return `<li><button type="button" class="chapter-btn" data-slide="${no}"><span class="ch-no">${s.no}</span><span>${s.tag}</span></button></li>`;
    })
    .join("");
  chaptersEl.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopAuto();
      goTo(Number(btn.dataset.slide));
    });
  });

  renderAutoLabel();
  renderNoteLabel();
  renderCinemaLabel();
}

function renderAutoLabel() {
  const m = EDITORIAL_DECK[lang];
  autoBtn.setAttribute("aria-pressed", String(Boolean(timerId)));
  autoLabel.textContent = timerId ? m.pauseLabel : m.playLabel;
}

function renderNoteLabel() {
  const m = EDITORIAL_DECK[lang];
  const open = !noteDrawer.hidden;
  noteBtn.setAttribute("aria-expanded", String(open));
  noteBtnLabel.textContent = open ? m.noteHide : m.noteShow;
}

function renderCinemaLabel() {
  const m = EDITORIAL_DECK[lang];
  const active = document.body.classList.contains("cinema-focus");
  cinemaBtn.setAttribute("aria-pressed", String(active));
  cinemaBtnLabel.textContent = active ? m.cinemaExit : m.cinemaEnter;
}

function showSlide(instant = false) {
  const m = EDITORIAL_DECK[lang];
  const info = m.slides[current - 1];
  const nextSrc = slideSrc(current);

  if (instant || !imgA.getAttribute("src")) {
    imgA.src = nextSrc;
    imgA.alt = `${info.no} · ${info.title}`;
    imgA.classList.add("is-active");
    imgB.classList.remove("is-active");
    activeLayer = "A";
  } else {
    const incoming = activeLayer === "A" ? imgB : imgA;
    const outgoing = activeLayer === "A" ? imgA : imgB;
    incoming.src = nextSrc;
    incoming.alt = `${info.no} · ${info.title}`;
    incoming.removeAttribute("aria-hidden");
    outgoing.setAttribute("aria-hidden", "true");
    requestAnimationFrame(() => {
      incoming.classList.add("is-active");
      outgoing.classList.remove("is-active");
      activeLayer = activeLayer === "A" ? "B" : "A";
    });
  }

  counter.textContent = `${String(current).padStart(2, "0")} / ${String(EDITORIAL_DECK.total).padStart(2, "0")}`;
  fill.style.width = `${(current / EDITORIAL_DECK.total) * 100}%`;
  prev.disabled = current <= 1;
  next.disabled = current >= EDITORIAL_DECK.total;

  chaptersEl.querySelectorAll("button").forEach((btn) => {
    const isCur = Number(btn.dataset.slide) === current;
    if (isCur) {
      btn.setAttribute("aria-current", "step");
      btn.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  noteText.textContent = info.speakerNote;
  slideAction.textContent = `${info.actionLabel} →`;
  slideAction.href = info.actionHref;

  if (current + 1 <= EDITORIAL_DECK.total) preload(slideSrc(current + 1));
  if (current - 1 >= 1) preload(slideSrc(current - 1));
  updateUrl();
}

function goTo(index) {
  const target = Math.min(EDITORIAL_DECK.total, Math.max(1, index));
  if (target !== current) {
    current = target;
    showSlide(false);
  }
}

function go(delta) {
  goTo(current + delta);
}

function stopAuto() {
  if (!timerId) return;
  clearInterval(timerId);
  timerId = null;
  renderAutoLabel();
}

function toggleAuto() {
  if (timerId) {
    stopAuto();
    return;
  }
  if (current >= EDITORIAL_DECK.total) goTo(1);
  timerId = setInterval(() => {
    if (current >= EDITORIAL_DECK.total) stopAuto();
    else go(1);
  }, 6000);
  renderAutoLabel();
}

function toggleCinema() {
  document.body.classList.toggle("cinema-focus");
  renderCinemaLabel();
}

prev.addEventListener("click", () => { stopAuto(); go(-1); });
next.addEventListener("click", () => { stopAuto(); go(1); });
autoBtn.addEventListener("click", toggleAuto);
cinemaBtn.addEventListener("click", toggleCinema);
noteBtn.addEventListener("click", () => {
  noteDrawer.hidden = !noteDrawer.hidden;
  renderNoteLabel();
});

langBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const nextLang = btn.dataset.lang;
    if (nextLang === lang) return;
    lang = nextLang;
    renderChrome();
    showSlide(true);
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") { stopAuto(); go(-1); }
  else if (e.key === "ArrowRight") { stopAuto(); go(1); }
  else if (e.key === "Home") { stopAuto(); goTo(1); }
  else if (e.key === "End") { stopAuto(); goTo(EDITORIAL_DECK.total); }
  else if (e.key === "n" || e.key === "N") {
    noteDrawer.hidden = !noteDrawer.hidden;
    renderNoteLabel();
  } else if (e.key === "f" || e.key === "F") {
    toggleCinema();
  }
});

const frame = document.getElementById("slideFrame");
let touchX = null;
frame.addEventListener("click", (e) => {
  stopAuto();
  const rect = frame.getBoundingClientRect();
  if (e.clientX > rect.left + rect.width / 2) go(1);
  else go(-1);
});
frame.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
frame.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) { stopAuto(); go(dx < 0 ? 1 : -1); }
  touchX = null;
}, { passive: true });

renderChrome();
showSlide(true);
