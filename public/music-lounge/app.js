import { listeningNote, keepListening } from "../object-listening.js?v=auto";
import { COPY, TRACKS } from "./tracks.js?v=press1-versions-adagio";

function preferredLanguage() {
  const requested = new URLSearchParams(location.search).get("lang");
  const explicit = ["zh", "en"].includes(requested);
  try {
    if (explicit) localStorage.setItem("music-lounge-lang", requested);
    else if (localStorage.getItem("music-lounge-lang") === "zh") return "zh";
  } catch { /* Private browsing can block storage. */ }
  return explicit ? requested : "en";
}
const lang = preferredLanguage();
const copy = COPY[lang];
const $ = (id) => document.getElementById(id);
document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";
document.title = `${copy.title} · Paul’s Tradecraft`;
for (const [id, key] of Object.entries({
  skip: "skip",
  "jump-morning": "morning",
  "jump-afternoon": "afternoon",
  "jump-night": "night",
  title: "title",
  subtitle: "subtitle",
  split: "split",
  hint: "hint",
  "featured-title": "featured",
  "featured-note": "featuredNote",
  "morning-title": "morning",
  "morning-note": "morningNote",
  "afternoon-title": "afternoon",
  "afternoon-note": "afternoonNote",
  "night-title": "night",
  "night-note": "nightNote",
  back: "back",
  "gallery-link": "gallery",
})) $(id).textContent = copy[key];
$("library-title").textContent = lang === "en" ? "Listen by time of day" : "依時段選曲";
$("recent-title").textContent = lang === "en" ? "Recent releases" : "近期作品";
$("to-recent").textContent = lang === "en" ? "Recent" : "近期作品";
$("to-library").textContent = lang === "en" ? "By time" : "依時段";
$("samples").innerHTML = (lang === "en" ? "Edited and mixed samples" : "取樣經剪輯與混音") +
  ' · <a href="https://github.com/sfzinstruments/SalamanderGrandPiano">Salamander Grand Piano ↗</a> · Alexander Holm · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0 ↗</a> · VCSL / VSCO 2 CE · Versilian Studios, Sam Gossner, Simon Dalzell, Elan Hickler · CC0';
$("library-nav").setAttribute("aria-label", lang === "en" ? "Browse by time of day" : "依時段找音樂");
$("player-bar").setAttribute("aria-label", lang === "en" ? "Music player" : "音樂播放器");
const byline = document.createElement("span");
byline.className = "eyebrow";
byline.textContent = copy.title.replace("Music Lounge", "");
const wordmark = document.createElement("span");
wordmark.className = "masthead";
const lounge = document.createElement("i");
lounge.textContent = "Lounge";
wordmark.append("Music ", lounge);
$("title").replaceChildren(byline, wordmark);
$("home").href = `/?lang=${lang}`;
$("back").href = `/ai-lab/?lang=${lang}#gallery-front`;
$("gallery-link").href = `/gallery/?lang=${lang}`;
const worksLink = $("works-link");
if (worksLink) {
  worksLink.href = `/?lang=${lang}#works`;
  worksLink.textContent = lang === "en" ? "See Paul’s international business works" : "看 Paul 的國際業務判斷作品";
}
document.querySelectorAll(".languages a").forEach((link) => {
  if (link.getAttribute("lang") === document.documentElement.lang) link.setAttribute("aria-current", "page");
  else link.removeAttribute("aria-current");
});

const ROOM_HREF = {
  "Room 01": "/prototype/roomverse-3d/",
  "Room 02": "/prototype/roomverse-3d/bedroom/",
  "Room 03": "/prototype/roomverse-3d/kitchen/",
  "Room 04": "/prototype/roomverse-3d/cafe/",
  "Room 05": "/prototype/roomverse-3d/helsinki/",
};
const GROUPS = [
  { id: "featured", ids: ["series-night"] }, // Paul 2026-12-25: 追劇夜 is the most complete piece, so it leads.
  { id: "recent", ids: ["morning-light-on-the-avenue", "prayer-beneath-the-stars", "helsinki-blue-hour", "first-lamps-of-dusk", "windows-at-the-bay", "lights-at-the-landing", "first-train", "a-light-left-on", "one-listen-stardust"] },
  { id: "morning", ids: ["window-afternoon", "morning-pour", "golden-tide"] },
  { id: "afternoon", ids: ["bund-swing", "afternoon-ascending", "bay-area-afternoon", "afternoon-alley", "sunday-waltz"] },
  { id: "night", ids: ["brooklyn-windowsill", "adagio", "bund-at-night", "rain-at-the-shikumen", "fire-escape-rain", "late-night-game"] },
];
// Paul 2026-12-26 「每組留一首」: each pair keeps one card in the lists; the other take sits under that card's 「其他版本」.
// The take keeps its own address (#id), plays from the same bar, and no file is removed.
const VERSIONS = {
  "morning-pour": ["morning-pour-extended"],
  "sunday-waltz": ["sunday-waltz-extended"],
  "bund-swing": ["bund-swing-no-trumpet"],
};
// Derive the displayed release count so new recordings cannot leave stale copy.
const alternateCount = Object.values(VERSIONS).flat().length;
const releaseCount = TRACKS.length - alternateCount;
$("subtitle").textContent = lang === "en"
  ? "From morning to night: " + releaseCount + " tracks plus " + alternateCount + " alternate versions."
  : "從晨曦到夜晚，" + releaseCount + " 首曲子，另有 " + alternateCount + " 個版本。";

// Brooklyn Windowsill lets the visitor pick the melody voice on its card (Paul 2026-11-27); ?lead= in the address still works.
const musicTake = new URLSearchParams(location.search).get("take");
let brooklynLead = ["orchestra", "sax", "guitar", "rhodes", "piano"].includes(new URLSearchParams(location.search).get("lead")) ? new URLSearchParams(location.search).get("lead") : (musicTake === "v2-rnb" ? "rhodes" : "orchestra");
let audioUnlockContext = null;
let intent = 0;
let pendingId = null;
let pendingTrack = null;
let active = null;
keepListening(() => Boolean(active || pendingId));
const buttons = new Map();
const statuses = new Map();
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// One bar for the whole page, the same on a phone and a desktop: it says which track is up, what the player is actually
// doing, and it stops it. The card's own status line and this bar are driven by one function so they cannot disagree.
const bar = {
  root: $("player-bar"),
  kicker: $("player-kicker"),
  title: $("player-title"),
  status: $("player-status"),
  stop: $("player-stop"),
  pause: $("player-pause"),
  thumb: $("player-thumb"),
  prev: $("player-prev"),
  next: $("player-next"),
};
$("player-stop").addEventListener("click", () => void stopFromBar());
const queue = GROUPS.flatMap(({ ids }) => ids.flatMap(id => [id, ...(VERSIONS[id] || [])])).map(id => TRACKS.find(track => track.id === id));
let barTrack = queue[0];
bar.pause.addEventListener("click", () => {
  if (!active && !pendingId) void playTrack(barTrack);
  else void togglePause();
});
for (const [step, control] of [[-1, bar.prev], [1, bar.next]]) {
  const label = lang === "en" ? (step < 0 ? "Previous track" : "Next track") : (step < 0 ? "上一首" : "下一首");
  control.setAttribute("aria-label", label);
  control.title = label;
  control.addEventListener("click", () => {
    const track = queue[queue.indexOf(barTrack) + step];
    if (track) void playTrack(track);
  });
}
function showBar(track, statusText) {
  bar.kicker.textContent = copy.nowPlaying;
  bar.title.textContent = track.title[lang];
  bar.title.href = "#" + track.id;
  bar.status.textContent = statusText;
  barTrack = track;
  bar.stop.hidden = false;
  bar.stop.title = copy.barStop;
  bar.prev.hidden = bar.next.hidden = false;
  bar.prev.disabled = queue.indexOf(track) < 1;
  bar.next.disabled = queue.indexOf(track) >= queue.length - 1;
  syncPauseUi();
  bar.stop.setAttribute("aria-label", `${copy.barStop}: ${track.title[lang]}`);
  // the sleeve of the track that is up, so the bar is identified at a glance even when the card is scrolled away
  bar.thumb.style.backgroundImage = `url("${track.cover}")`;
  if (bar.root.hidden) {
    bar.root.hidden = false;
    document.body.classList.add("has-player-bar");
  }
}

function hideBar() {
  const focusTransport = [bar.stop, bar.prev, bar.next].includes(document.activeElement);
  bar.kicker.textContent = lang === "en" ? "Ready to play" : "待播放";
  bar.title.textContent = barTrack.title[lang];
  bar.title.href = "#" + barTrack.id;
  bar.thumb.style.backgroundImage = `url("${barTrack.cover}")`;
  bar.status.textContent = "";
  bar.stop.hidden = bar.prev.hidden = bar.next.hidden = true;
  bar.pause.hidden = false;
  bar.pause.innerHTML = ICON_PLAY;
  bar.pause.setAttribute("aria-label", `${copy.play}: ${barTrack.title[lang]}`);
  bar.pause.title = copy.play;
  if (focusTransport) bar.pause.focus();
}

// The card and the bar always show the same words for the same moment.
function setStatus(id, text) {
  const status = statuses.get(id);
  if (status) status.textContent = text;
  if (active?.track.id === id) bar.status.textContent = text;
}

// Pause / resume (Paul 2026-11-26): every score in this page runs on the one shared AudioContext (see unlockAudioFromGesture),
// and each engine schedules its notes by that context's clock. Suspending the context therefore freezes the music exactly
// where it is, and resuming carries on from the same note. Pause is offered only once a note has really sounded.
const ICON_PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="3" y="2" width="3.4" height="12" rx="1"/><rect x="9.6" y="2" width="3.4" height="12" rx="1"/></svg>';
const ICON_PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 2.2v11.6a.8.8 0 0 0 1.2.7l9-5.8a.8.8 0 0 0 0-1.4l-9-5.8A.8.8 0 0 0 4 2.2z"/></svg>';
const pauseButtons = new Map();
let paused = false;
let ready = false;

function paintPauseButton(button, track) {
  const label = paused ? copy.resume : copy.pause;
  button.innerHTML = `${paused ? ICON_PLAY : ICON_PAUSE}<span class="label"></span>`;
  button.querySelector(".label").textContent = label;
  button.setAttribute("aria-label", `${label}: ${track.title[lang]}`);
  button.title = label;
}

function syncPauseUi() {
  const canPause = Boolean(active && ready && audioUnlockContext);
  for (const [id, button] of pauseButtons) {
    const mine = canPause && active.track.id === id;
    button.hidden = !mine;
    if (mine) paintPauseButton(button, active.track);
    button.closest(".version-row, .track-card")?.classList.toggle("is-paused", mine && paused);
  }
  bar.pause.hidden = !canPause;
  if (canPause) paintPauseButton(bar.pause, active.track);
  document.body.classList.toggle("lounge-paused", canPause && paused);
}

async function togglePause() {
  const ctx = audioUnlockContext;
  if (!active || !ready || !ctx) return;
  const track = active.track;
  const wantPause = !paused;
  try {
    if (wantPause) await ctx.suspend();
    else await ctx.resume();
  } catch {
    return; // the browser refused; leave everything as it was
  }
  if (active?.track.id !== track.id) {
    // the track was stopped or replaced while the context was changing state: never leave the page frozen
    if (wantPause) void ctx.resume();
    return;
  }
  paused = wantPause;
  setStatus(track.id, paused ? copy.paused : copy.playing);
  syncPauseUi();
}

function unlockAudioFromGesture() {
  const Native = window.AudioContext || window.webkitAudioContext;
  if (!Native || Native.__loungeShared) {
    if (audioUnlockContext) void audioUnlockContext.resume();
    return;
  }
  try {
    audioUnlockContext = new Native();
    const buffer = audioUnlockContext.createBuffer(1, 1, audioUnlockContext.sampleRate);
    const source = audioUnlockContext.createBufferSource();
    const gain = audioUnlockContext.createGain();
    gain.gain.value = 0;
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(audioUnlockContext.destination);
    source.start();
    void audioUnlockContext.resume();
    // The score modules load after this tap, and each engine then does `new AudioContext()`.
    // A context created after the tap can stay suspended, so every later constructor
    // returns the context this tap already resumed.
    const shared = function LoungeAudioContext() { return audioUnlockContext; };
    shared.prototype = Native.prototype;
    shared.__loungeShared = true;
    if (window.AudioContext) window.AudioContext = shared;
    if (window.webkitAudioContext) window.webkitAudioContext = shared;
  } catch {
    audioUnlockContext = null;
  }
}

async function makePlayer(track) {
  if (track.engine === "recording") {
    const response = await fetch(track.recording || "/music-lounge/" + track.id + ".m4a");
    if (!response.ok) throw new Error("Recording unavailable");
    const ctx = audioUnlockContext;
    const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
    let source;
    return {
      start() {
        source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(ctx.destination);
        source.start();
        return true;
      },
      stop() { source?.stop(); source?.disconnect(); },
      state: () => ({ notes: source ? 1 : 0 }),
    };
  }
  if (track.engine === "night") {
    const { createNightMusic } = await import("/prototype/roomverse-3d/night-score.js?v=auto");
    const player = createNightMusic();
    return { player, start: () => player.start(track.index), stop: () => player.stop(), state: () => player.state() };
  }
  if (track.engine === "cafe") {
    const { createRoomSound } = await import("/prototype/roomverse-3d/cafe/sound.js?v=adagio5");
    const player = createRoomSound();
    const options = track.room01Day ? { vinyl: false, bpm: 100 } : track.room01NoVinyl ? { vinyl: false } : {};
    return { player, start: () => player.start(track.index, false, options), stop: () => player.stop(), state: () => player.state() };
  }
  if (track.engine === "bedroom") {
    const { createRoomRecord } = await import("/prototype/roomverse-3d/bedroom/sound.js?v=sessions1");
    const player = createRoomRecord();
    if (track.id === "brooklyn-windowsill") player.setLead?.(brooklynLead); // the voice chosen on the card
    return { player, start: () => player.start(track.index), stop: () => player.stop(), state: () => player.state() };
  }
  if (track.engine === "morning") {
    const { createMorningMusic } = await import("/prototype/roomverse-3d/morning-score.js?v=auto");
    const player = createMorningMusic();
    return { player, start: () => player.start(track.index), stop: () => player.stop(), state: () => player.state() };
  }
  if (track.engine === "game") {
    const { createGameMusic } = await import("/prototype/roomverse-3d/bedroom/game-score.js?v=auto");
    const player = createGameMusic();
    return { player, start: () => player.start(track.index), stop: () => player.stop(), state: () => player.state() };
  }
  if (track.engine === "waltz") {
    const { createSundayWaltz } = await import("/music-lounge/sunday-waltz.js?v=2");
    const player = createSundayWaltz();
    return { player, start: () => player.start(), stop: () => player.stop(), state: () => player.state() };
  }
  if (track.engine === "golden") {
    const { createGoldenTideMusic } = await import("/prototype/roomverse-3d/golden-tide-score.js?v=auto");
    const player = createGoldenTideMusic();
    return { player, start: () => player.start(track.index), stop: () => player.stop(), state: () => player.state() };
  }
  const { createBayRecord } = await import("/prototype/roomverse-3d/kitchen/sound.js?v=ep03c");
  const player = createBayRecord();
  return { player, start: () => player.start(), stop: () => player.stop(), state: () => player.state() };
}

function syncLive() {
  let live = false;
  for (const [, button] of buttons) {
    const on = button.getAttribute("aria-pressed") === "true";
    button.closest(".version-row, .track-card")?.classList.toggle("is-live", on);
    if (on) live = true;
  }
  document.body.classList.toggle("lounge-live", live);
}

function resetCard(id, message = "") {
  const button = buttons.get(id);
  const status = statuses.get(id);
  if (!button || !status) return;
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-label", `${copy.play}: ${TRACKS.find((item) => item.id === id)?.title[lang] ?? ""}`);
  button.textContent = copy.play;
  status.textContent = message;
  syncLive();
  syncPauseUi();
}

// The bar's stop button works in every state, including while a track is still loading and there is nothing to stop yet.
async function stopFromBar() {
  const token = ++intent;
  const loading = pendingTrack;
  pendingTrack = null;
  pendingId = null;
  await stopActive();
  if (token !== intent) return;
  if (loading) resetCard(loading.id, copy.stopped);
  hideBar();
}

async function stopActive() {
  if (!active) return;
  const previous = active;
  active = null;
  ready = false;
  if (paused) {
    paused = false;
    try { await audioUnlockContext?.resume(); } catch { /* the stop below still runs */ }
  }
  previous.handle.stop();
  resetCard(previous.track.id, copy.stopped);
  hideBar();
  await pause(720);
}

async function playTrack(track) {
  const button = buttons.get(track.id);
  const status = statuses.get(track.id);
  if (active?.track.id === track.id) {
    const token = ++intent;
    pendingId = null;
    await stopActive();
    if (token === intent) resetCard(track.id, copy.stopped);
    return;
  }
  if (pendingId === track.id) {
    intent += 1;
    pendingId = null;
    pendingTrack = null;
    resetCard(track.id);
    hideBar();
    return;
  }

  unlockAudioFromGesture();
  const token = ++intent;
  pendingId = track.id;
  pendingTrack = track;
  for (const item of TRACKS) resetCard(item.id);
  button.setAttribute("aria-pressed", "true");
  button.setAttribute("aria-label", `${copy.loading}: ${track.title[lang]}`);
  button.textContent = copy.loading;
  status.textContent = copy.loading;
  syncLive();
  await stopActive();
  if (token !== intent) return;
  showBar(track, copy.loading);
  // A slow network shows up while the score module is still being fetched, before there is any player to start. Say so
  // instead of repeating "loading" for half a minute as if nothing were wrong.
  const slowLoad = setTimeout(() => {
    if (token === intent && pendingId === track.id) {
      status.textContent = copy.slowLoad;
      showBar(track, copy.slowLoad);
    }
  }, 12000);

  try {
    const handle = await makePlayer(track);
    clearTimeout(slowLoad);
    if (token !== intent) {
      handle.stop();
      return;
    }
    const started = handle.start();
    if (!started) throw new Error("audio did not start");
    active = { track, handle };
    pendingId = null;
    pendingTrack = null;
    button.textContent = copy.stop;
    button.setAttribute("aria-label", `${copy.stop}: ${track.title[lang]}`);
    setStatus(track.id, copy.waiting);
    // Paul 2026-11-25: waiting for the first note used to fall through to "playing" after 20 s even when nothing had been
    // heard, which is a status that lies. Now the bar says what is true: waiting, then "slower than usual" while it keeps
    // listening, and only "playing" once the engine has actually scheduled a note. A player that never starts is reported
    // as a failure rather than left looking like it plays.
    const startedAt = Date.now();
    const slowAfter = 12000, giveUpAfter = 60000;
    for (;;) {
      if (token !== intent || active?.track.id !== track.id) return;
      if (handle.state().notes > 0) {
        setStatus(track.id, copy.playing);
        ready = true;
        syncPauseUi();
        return;
      }
      const waited = Date.now() - startedAt;
      if (waited >= slowAfter && bar.status.textContent === copy.waiting) setStatus(track.id, copy.slow);
      if (waited >= giveUpAfter) {
        throw new Error("no note was scheduled");
      }
      await pause(120);
    }
  } catch {
    clearTimeout(slowLoad);
    if (token === intent) {
      pendingId = null;
      pendingTrack = null;
      active?.handle.stop();
      active = null;
      ready = false;
      paused = false;
      resetCard(track.id, copy.failed);
      showBar(track, copy.failed);
      setTimeout(() => { if (token === intent) hideBar(); }, 4000);
    }
  }
}

const exhibitTracks = new Map([
  ["adagio", { hash: "shanghai-slowly", zh: "看上海街角原畫", en: "View the street-corner painting" }],
  ["window-afternoon", { hash: "alishan-tea-table", zh: "看阿里山雲海茶席", en: "View Tea Above the Clouds" }],
  ["brooklyn-windowsill", { hash: "brooklyn-blue-hour", zh: "看布魯克林窗邊原畫", en: "View the Brooklyn painting" }],
  ["bay-area-afternoon", { hash: "bay-area-cable-car", zh: "看灣區纜車原畫", en: "View the Bay Area cable car painting" }],
]);

// Some covers and their room paintings are different works. Keep both destinations.
const coverArt = new Map([
  ["prayer-beneath-the-stars", "sleeve-prayer-beneath-the-stars"],
  ["helsinki-blue-hour", "sleeve-helsinki-blue-hour"],
  ["morning-light-on-the-avenue", "sleeve-morning-light-on-the-avenue"],
  ["first-lamps-of-dusk", "sleeve-first-lamps-of-dusk"],
  ["windows-at-the-bay", "sleeve-windows-at-the-bay"],
  ["lights-at-the-landing", "sleeve-lights-at-the-landing"],
  ["first-train", "sleeve-first-train"],
  ["brooklyn-windowsill", "sleeve-brooklyn-windowsill"],
  ["golden-tide", "sleeve-golden-tide"],
  ["afternoon-alley", "sleeve-afternoon-alley"],
  ["adagio", "sleeve-adagio"],
  ["bund-at-night", "sleeve-bund-at-night"],
  ["bund-swing-no-trumpet", "room04-shanghai-river-evening"],
  ["rain-at-the-shikumen", "room04-shanghai-shikumen-door"],
]);

const byId = new Map(TRACKS.map((track) => [track.id, track]));
function makeTrackCard(track) {
  const item = document.createElement("li");
  item.className = "track-card";
  item.id = track.id;
  item.dataset.track = track.id;
  const artwork = coverArt.get(track.id);
  const cover = document.createElement(artwork ? "a" : "div");
  cover.className = "track-cover";
  if (artwork) {
    cover.href = "/gallery/?lang=" + lang + "#" + artwork;
    cover.title = lang === "en" ? "View cover in Gallery" : "到畫廊看封面";
    cover.setAttribute("aria-label", cover.title + " · " + track.title[lang]);
  }
  const featured = GROUPS.find(group => group.id === "featured").ids.includes(track.id);
  const image = document.createElement("img");
  image.src = track.cover;
  image.alt = "";
  image.width = 240;
  image.height = 240;
  image.loading = featured ? "eager" : "lazy";
  image.decoding = "async";
  cover.append(image);

  const top = document.createElement("div");
  top.className = "track-top";
  const heading = document.createElement("div");
  heading.className = "track-heading";
  const title = document.createElement("h3");
  title.textContent = track.title[lang];
  const mood = document.createElement("p");
  mood.className = "track-mood";
  mood.textContent = track.mood[lang];
  if (featured) heading.append($("featured-title"));
  heading.append(title, mood);
  if (track.seconds) {
    const length = document.createElement("span");
    length.className = "duration";
    length.textContent = Math.floor(track.seconds / 60) + ":" + String(track.seconds % 60).padStart(2, "0");
    title.before(length);
  }
  const button = document.createElement("button");
  button.className = "play-button";
  button.type = "button";
  button.textContent = copy.play;
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-label", `${copy.play}: ${track.title[lang]}`);
  button.addEventListener("click", () => void playTrack(track));
  buttons.set(track.id, button);
  const pauseButton = document.createElement("button");
  pauseButton.className = "pause-button";
  pauseButton.type = "button";
  pauseButton.hidden = true;
  pauseButton.addEventListener("click", () => void togglePause());
  pauseButtons.set(track.id, pauseButton);
  const actions = document.createElement("div");
  actions.className = "track-actions";
  actions.append(pauseButton, button);
  const video = track.video;
  function addLink(href, label) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label + " ↗";
    actions.append(link);
  }
  if (video) addLink(video, lang === "en" ? "Watch film" : "看影片");
  // "Enter room" opens the room the track was written for (home), not simply the first room it plays in.
  const room = ROOM_HREF[track.home || track.rooms[0]];
  if (room) addLink(room + "?lang=" + lang, lang === "en" ? "Enter room" : "進房間");
  top.append(heading, actions);

  const roomBlock = document.createElement("div");
  roomBlock.className = "room-block";
  const roomLabel = document.createElement("p");
  roomLabel.className = "field-label";
  roomLabel.textContent = copy.rooms;
  const roomTags = document.createElement("ul");
  roomTags.className = "room-tags";
  roomTags.setAttribute("aria-label", copy.roomsLabel);
  for (const room of track.rooms) {
    const href = ROOM_HREF[room];
    if (!href) continue;
    const tag = document.createElement("li");
    const link = document.createElement("a");
    link.href = `${href}?lang=${lang}`;
    link.textContent = room;
    tag.append(link);
    roomTags.append(tag);
  }
  if (!roomTags.children.length && track.loungeOnly) { const only = document.createElement("li"); only.textContent = copy.loungeOnly; roomTags.append(only); }
  roomBlock.append(roomLabel, roomTags);
  const exhibit = exhibitTracks.get(track.id);
  let painting;
  if (exhibit) {
    painting = document.createElement("a");
    painting.href = `/gallery/?lang=${lang}#${exhibit.hash}`;
    painting.textContent = exhibit[lang];
    painting.className = "painting-link";
  }

  const notes = document.createElement("details");
  notes.className = "notes";
  const summary = document.createElement("summary");
  summary.textContent = copy.notes;
  const made = document.createElement("p");
  made.className = "track-made";
  made.textContent = track.made[lang];
  notes.append(summary);
  notes.append(made);
  if (featured) top.append($("featured-note")); // why this piece leads, under its Play row

  const status = document.createElement("p");
  status.className = "track-status";
  status.setAttribute("role", "status");
  statuses.set(track.id, status);
  if (track.id === "brooklyn-windowsill") {
    const pick = document.createElement("div");
    pick.className = "voice-pick";
    const label = document.createElement("label");
    label.textContent = copy.voice;
    const select = document.createElement("select");
    select.id = "voice-brooklyn";
    label.htmlFor = select.id;
    for (const key of ["orchestra", "sax", "guitar", "rhodes", "piano"]) {
      const option = document.createElement("option");
      option.value = key;
      option.textContent = copy.voices[key];
      if (key === brooklynLead) option.selected = true;
      select.append(option);
    }
    select.addEventListener("change", () => {
      brooklynLead = select.value;
      if (active?.track.id === track.id) active.handle.player.setLead?.(brooklynLead); // takes effect from the next notes
    });
    // Main #2062: the hint about changing the lead sits with the lead control on Brooklyn's card.
    const voiceNote = document.createElement("p");
    voiceNote.className = "voice-note";
    voiceNote.textContent = copy.voiceNote;
    pick.append(label, select, voiceNote);
    top.append(pick);
  }
  const reading = listeningNote(track.id, lang, track.title[lang]);
  if (reading) {
    summary.textContent += lang === "zh" ? " · 配樂選景" : " · Scenes";
    notes.append(reading);
  }
  if (track.rooms.length) notes.append(roomBlock);
  const liner = document.createElement("div");
  liner.className = "liner";
  liner.append(notes);
  if (painting) liner.append(painting);
  // On a card that is not featured, Brooklyn's lead control sits with the notes so it lines up with the text, not the cover.
  const leadPick = top.querySelector(".voice-pick");
  if (leadPick && !featured) liner.append(leadPick);
  if (VERSIONS[track.id]) {
    const versions = document.createElement("details");
    versions.className = "versions";
    const label = document.createElement("summary");
    const count = VERSIONS[track.id].length;
    label.textContent = lang === "en" ? `Other versions (${count})` : `其他版本（${count}）`;
    const list = document.createElement("ul");
    list.append(...VERSIONS[track.id].map((id) => makeVersionRow(byId.get(id))));
    versions.append(label, list);
    liner.append(versions);
  }
  item.append(cover, top, liner);
  item.append(status);
  return item;
}

// A second take of a track, shown inside that track's card: its own play and pause buttons and status line.
function makeVersionRow(track) {
  const row = document.createElement("li");
  row.className = "version-row";
  row.id = track.id;
  row.dataset.track = track.id;
  const text = document.createElement("div");
  const title = document.createElement("h4");
  title.textContent = track.title[lang];
  const mood = document.createElement("p");
  mood.className = "track-mood";
  mood.textContent = track.mood[lang];
  text.append(title, mood);
  if (track.seconds) {
    const length = document.createElement("span");
    length.className = "duration";
    length.textContent = Math.floor(track.seconds / 60) + ":" + String(track.seconds % 60).padStart(2, "0");
    title.before(length);
  }
  const button = document.createElement("button");
  button.className = "play-button";
  button.type = "button";
  button.textContent = copy.play;
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-label", `${copy.play}: ${track.title[lang]}`);
  button.addEventListener("click", () => void playTrack(track));
  buttons.set(track.id, button);
  const pauseButton = document.createElement("button");
  pauseButton.className = "pause-button";
  pauseButton.type = "button";
  pauseButton.hidden = true;
  pauseButton.addEventListener("click", () => void togglePause());
  pauseButtons.set(track.id, pauseButton);
  const actions = document.createElement("div");
  actions.className = "track-actions";
  actions.append(pauseButton, button);
  const status = document.createElement("p");
  status.className = "track-status";
  status.setAttribute("role", "status");
  statuses.set(track.id, status);
  const artwork = coverArt.get(track.id);
  if (artwork) {
    const link = document.createElement("a");
    link.className = "painting-link";
    link.href = "/gallery/?lang=" + lang + "#" + artwork;
    link.textContent = lang === "en" ? "View cover in Gallery" : "到畫廊看封面";
    text.append(link);
  }
  const made = document.createElement("p");
  made.className = "track-made";
  made.textContent = track.made[lang];
  text.append(made);
  row.append(text, actions, status);
  return row;
}

for (const group of GROUPS) {
  $(`${group.id}-list`).replaceChildren(...group.ids.map((id) => makeTrackCard(byId.get(id))));
}

const picks = document.createElement("nav");
picks.className = "listening-picks";
picks.setAttribute("aria-label", COPY[lang].featured);
const picksLabel = document.createElement("strong");
picksLabel.textContent = lang === "en" ? "Featured tracks" : "主打四首";
picks.append(picksLabel);
for (const id of ["series-night", "brooklyn-windowsill", "prayer-beneath-the-stars", "lights-at-the-landing"]) {
  const link = document.createElement("a");
  link.href = "#" + id;
  link.textContent = byId.get(id).title[lang];
  const sleeve = document.createElement("img");
  sleeve.src = byId.get(id).cover;
  sleeve.alt = "";
  sleeve.width = sleeve.height = 52;
  link.prepend(sleeve);
  picks.append(link);
}
$("featured-list").after(picks);

function locateTrackFromHash() {
  const id = location.hash.slice(1);
  document.querySelectorAll(".languages a").forEach(link => { link.hash = location.hash; });
  const track = byId.get(id);
  const card = $(id);
  if (!track || card?.dataset.track !== id) return;
  const versions = card.closest("details.versions");
  if (versions) versions.open = true;
  if (!active && !pendingId) {
    barTrack = track;
    hideBar();
  }
  requestAnimationFrame(() => card.scrollIntoView({ block: "center" }));
}
bar.root.hidden = false;
document.body.classList.add("has-player-bar");
hideBar();
locateTrackFromHash();
window.addEventListener("hashchange", locateTrackFromHash);

window.addEventListener("pagehide", () => {
  ++intent;
  pendingId = null;
  pendingTrack = null;
  active?.handle.stop();
  active = null;
  ready = paused = false;
  for (const track of TRACKS) resetCard(track.id);
  hideBar();
  // A cached page will reuse the constructor's shared context on the next play gesture.
});
window.addEventListener("pagehide", (event) => {
  if (!event.persisted) void audioUnlockContext?.close();
});
