import { createTvShort } from "../tv-short.js?v=auto";
import { firstLamps } from "/music-lounge/first-lamps-of-dusk.js?v=auto";
import { bayWindows } from "/music-lounge/windows-at-the-bay.js?v=auto";
import { landing } from "/music-lounge/lights-at-the-landing.js?v=auto";
import { firstTrain } from "/music-lounge/first-train.js?v=auto";
import { createStory } from "./story.js?v=auto"; // the seat by the window: one day in six pages
import * as THREE from "../vendor/three.module.min.js";
import { OrbitControls } from "../vendor/OrbitControls.js";
import { mergeGeometries, mergeVertices } from "../vendor/BufferGeometryUtils.js";
import { GLTFLoader } from "../vendor/GLTFLoader.js";
import { loadModel } from "../bedroom/models.js?v=auto";
import { createRadarBackpack, shibaBadge, whiteHorse } from "../radar-backpack.js?v=auto";
import { auditRoom04 } from "./physics-audit.js?v=auto";
import { createNightMusic } from "../night-score.js?v=auto"; // Paul 2026-11-22: series night plays the epic orchestral piece of Room 01
import { createMorningMusic } from "../morning-score.js?v=auto"; // Morning Pour (早安咖啡), shared across all four rooms
import { createSundayWaltz } from "/music-lounge/sunday-waltz.js?v=auto"; // Sunday Waltz (週日華爾滋), shared with Rooms 01, 03 and 04
import { createGoldenTideMusic } from "../golden-tide-score.js?v=auto"; // Golden Tide (金色潮汐), shared across all four rooms
import { createRoomSound } from "./sound.js?v=auto";
import { createTrackPlayer } from "../media-player.js?v=auto";

// Room 04 | Shanghai, Slowly. A small red-brick cafe in Shanghai; the room opens at golden hour, standing just inside the door.
// Look brief approved by Paul on 2026-11-13 (original arrival = morning white light, since changed to golden hour by Paul on 2026-11-15; red brick, honey oak, grey-brown floor, matte black, brushed steel, olive).
//
// Built in sections, each one finished before the next (Paul, 2026-11-13: Room 03's first week was thin and cost a lot of rework):
//   1. SHELL AND LIGHT: painted brick with real relief, plank ceiling, floor, plaster walls, a window with depth and the painted street,
//      skirting, soft reflections. 2. Counter and back bar. 3. Hero pieces (machine, grinder, pastry case, robot). 4. Story corner. 5. Moods and polish.
// Everything still named "blockout-*" is a plain stand-in that a later section replaces.
// Section 3 (hero pieces) follows the design sheets Codex drew in card 46: every piece is modelled from rounded profiles, lathes, rods and discs.
// Section 4 (the story corner) puts a window seat, an open notebook, steaming cups, plants and shelf things where "someone was just here".
// Section 2 (counter and back bar) is built from many small real parts (frames, panels, mouldings, brackets, handles) merged by material, because
// thickness, shadow lines and bevels are what make a room read as 3D. Vertices are not rationed (Paul, 2026-11-13); draw calls are, by merging.
export const ROOM_TITLE = "Room 04｜Shanghai, Slowly";

// Metres. x: left (-) to right (+); z: brick back wall (-) to the visitor (+); y: up.
const ROOM = Object.freeze({ width: 6.4, depth: 4.8, height: 3.0 });
const X0 = -ROOM.width / 2, X1 = ROOM.width / 2, BACK = -ROOM.depth / 2, FRONT = ROOM.depth / 2;
// The street window is in the left wall: 2.4 x 1.6 m (3:2, the proportion of the street painting), three panes across and two down.
const WINDOW = Object.freeze({ z0: -0.9, z1: 1.5, y0: 0.9, y1: 2.5 });
// The customer counter. 1.05 m is a standing cafe counter; the top overhangs the panelled front by 3 cm.
const COUNTER = Object.freeze({ x0: -2.2, x1: 2.5, z0: -0.95, z1: -0.35, height: 1.05, top: 0.04 });
// The shallow S in the middle of the counter (Paul chose it from Codex's card 48): the whole counter line (front and back) swings 0.23 m toward the guests, then 0.23 m
// toward the barista side, between x = -1.9 and x = 0.5, one smooth wave with no kink at either end. Everything that sits on or beside the counter follows it.
const S_BAR = Object.freeze({ x0: -1.9, length: 2.4, amplitude: 0.38 });
function counterShift(x) {
  const u = (x - S_BAR.x0) / S_BAR.length;
  if (u <= 0 || u >= 1) return 0;
  return S_BAR.amplitude * Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u) ** 2;
}
const BACK_BAR = Object.freeze({ x0: -2.6, x1: 3.0, depth: 0.5, height: 0.9, top: 0.03 });

const COLORS = Object.freeze({
  wall: 0xf4e7d1, ceiling: 0xf6f3ec, floor: 0xac9d90, oak: 0xbd8d57, olive: 0x455b48, black: 0x2b2e2e,
  steel: 0xd9dddf, stone: 0xeeeae4, plant: 0x5f8a45, terracotta: 0xc4623a, robot: 0xf2f0ea, chalk: 0x2f3334,
});

// Five moods. Golden hour is the arrival (Paul, 2026-11-15; it was morning's white light on 2026-11-13); the others stay a choice.
// Each mood sets the sun, the sky fill, the track lights, a tint on the street painting (until Codex paints one street per mood) and how strongly the steel and glass reflect.
// sunPosition: x negative is the street side. street: a multiplier colour for the painted street. lamp: a warm point light over the counter.
const MOODS = Object.freeze({
  morning: Object.freeze({ sun: 3.0, sunColor: 0xfff3e6, sunPosition: [-7.0, 3.2, 1.8], hemi: 1.3, hemiSky: 0xf3f5f8, hemiGround: 0xd9d0c4, ambient: 0.34, track: 5.0, trackColor: 0xffd9a8, exposure: 1.0, sky: 0xdfe7ee, street: 0xffffff, lamp: 0, reflect: 1, pendant: 0.12, shaft: 0.1, tv: 0.34, steam: 0.3, neon: 0 , stoolColor: 0xdcc09a, caneSeat: 0xcaa66b, leatherSeat: 0xb5583a}),
  noon: Object.freeze({ lounge: 1.2, sun: 3.6, sunColor: 0xffffff, sunPosition: [-5.0, 6.6, 1.0], hemi: 1.5, hemiSky: 0xf7f9fc, hemiGround: 0xe0d8cc, ambient: 0.38, track: 2.5, trackColor: 0xfff0dc, exposure: 1.0, sky: 0xe6eef5, street: 0xfff8ec, lamp: 0, reflect: 1.1, pendant: 0.05, shaft: 0.05, tv: 0.34, steam: 0.18, neon: 0 , stoolColor: 0xdec4a0, caneSeat: 0xcdab73, leatherSeat: 0xb65b3d}),
  golden: Object.freeze({ stone: 0.46, lounge: 0.9, sun: 3.6, sunColor: 0xffc890, sunPosition: [-7.0, 1.5, 1.2], hemi: 1.0, hemiSky: 0xf6eadc, hemiGround: 0xc8b49a, ambient: 0.28, track: 5.2, trackColor: 0xffd4a0, exposure: 0.93, sky: 0xe8d5c0, street: 0xfff0e0, lamp: 0.6, reflect: 0.85, pendant: 0.45, shaft: 0.18, tv: 0.34, steam: 0.36, neon: 0 , stoolColor: 0xd8b886, caneSeat: 0xcaa66b, leatherSeat: 0xb5583a}),
  rain: Object.freeze({ sun: 0, sunColor: 0xdbe6f2, sunPosition: [-6.0, 4.0, 1.5], hemi: 1.05, hemiSky: 0xcfd9e4, hemiGround: 0x9a958d, ambient: 0.3, track: 8.0, trackColor: 0xffd7a0, exposure: 1.0, sky: 0xb9c4ce, street: 0xffffff, lamp: 0.9, reflect: 0.7, pendant: 0.85, shaft: 0, tv: 0.34, steam: 0.4, rain: true, neon: 0.75, glow: 0.5 , stoolColor: 0x9a5a44, caneSeat: 0x9a5a44, leatherSeat: 0x8f3a34}),
  closing: Object.freeze({ sun: 0, sunColor: 0x8fa4d6, sunPosition: [-6.0, 3.0, 1.5], hemi: 0.42, hemiSky: 0x7a8fc4, hemiGround: 0x4b4450, ambient: 0.17, track: 7.0, trackColor: 0xffc27a, exposure: 1.1, sky: 0x2c3550, street: 0x93a3d8, lamp: 3.6, reflect: 0.45, pendant: 2.5, shaft: 0, tv: 0.34, steam: 0.42, neon: 1.0, glow: 1 , stoolColor: 0x8a4a3a, caneSeat: 0x7d4438, leatherSeat: 0x7a2f2b}),
  series: Object.freeze({ sun: 0, sunColor: 0x8fa4d6, sunPosition: [-6.0, 3.0, 1.5], hemi: 0.44, hemiSky: 0x6f80b8, hemiGround: 0x413d4c, ambient: 0.17, track: 2.4, trackColor: 0xffc27a, exposure: 1.1, sky: 0x232b44, street: 0x8696cc, lamp: 2.4, reflect: 0.45, steam: 0.4, tv: 1, pendant: 1.1, shaft: 0, neon: 0.9, glow: 0.6 , stoolColor: 0x2b2422, caneSeat: 0x2a2422, leatherSeat: 0x241d1c}),
});

// PROVISIONAL menu wording. Paul can revise this data without changing the lettering function.
export const PROVISIONAL_MENUS = Object.freeze({
  coffee: Object.freeze({
    heading: "Coffee", headingZh: "咖啡",
    // English first, then the Shanghai Simplified-Chinese name (Paul, 2026-11-19): 澳白 is what mainland cafes call a flat white, 拿铁 a latte.
    items: Object.freeze(["Americano 美式咖啡 18元", "Espresso 浓缩咖啡 18元", "Cappuccino 卡布奇诺 24元", "Latte 拿铁 26元", "Flat White 澳白 28元", "Mocha 摩卡 30元", "Osmanthus Latte 桂花拿铁 36元"]),
    footer: "Slow down · 慢慢来",
  }),
  other: Object.freeze({
    heading: "Not coffee", headingZh: "其他饮品",
    items: Object.freeze(["Apple Juice 苹果汁 22元", "Orange Juice 橙汁 24元", "Iced Tea 冰红茶 18元", "Hot Chocolate 热巧克力 28元", "Sparkling Water 气泡水 16元", "Osmanthus Tea 桂花茶 26元", "Daily Cake 今日蛋糕 32元"]),
    footer: "Slow down · 慢慢来",
  }),
});

function chalkMenuTexture(image, copy) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  if (copy.heading === "Coffee") {
    // Remove the baked left-edge chalk cup sketch on board A so it never sits underneath "Cappuccino".
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(62, 202, 108, 86, 16);
    ctx.clip();
    ctx.drawImage(image, image.width * 0.24, image.height * (202 / 512), image.width * (108 / 1024), image.height * (86 / 512), 62, 202, 108, 86);
    ctx.restore();
  }
  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(250,246,231,.93)";
  ctx.strokeStyle = "rgba(250,246,231,.20)";
  ctx.lineJoin = "round";
  const jitter = (x, y, text, font, width) => {
    ctx.font = font;
    ctx.lineWidth = width;
    ctx.strokeText(text, x + 0.5, y + 0.6);
    ctx.fillText(text, x, y);
  };
  const zhFont = "'Noto Serif SC', 'Songti SC', 'SimSun', 'Microsoft YaHei', serif";
  jitter(86, 85, copy.heading, "bold 54px Georgia, serif", 1.4);
  if (copy.headingZh) { ctx.font = "bold 54px Georgia, serif"; jitter(86 + ctx.measureText(copy.heading).width + 30, 84, copy.headingZh, `bold 46px ${zhFont}`, 1.2); }
  ctx.strokeStyle = "rgba(250,246,231,.52)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(86, 126); ctx.lineTo(938, 126); ctx.stroke();
  const rowHeight = copy.items.length > 6 ? 43 : 47;
  copy.items.forEach((line, index) => {
    const y = 172 + index * rowHeight;
    const match = line.match(/^(.*) (\d+元)$/);
    if (!match) return;
    const cut = match[1].search(/[一-鿿]/), en = cut < 0 ? match[1] : match[1].slice(0, cut).trim(), zh = cut < 0 ? "" : match[1].slice(cut);
    jitter(91, y, en, "38px Georgia, serif", 1.1);
    if (zh) { ctx.font = "38px Georgia, serif"; jitter(91 + ctx.measureText(en).width + 24, y, zh, `32px ${zhFont}`, 1); }
    ctx.textAlign = "right";
    jitter(933, y, match[2], "bold 35px Georgia, serif", 1.1);
    ctx.textAlign = "left";
  });
  ctx.globalAlpha = 0.8;
  jitter(91, 472, copy.footer, `italic 19px Georgia, ${zhFont}`, 0.8);
  ctx.restore();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  return texture;
}

// The looks (Paul, 2026-11-13: a "random cafe" like the random look of Rooms 01 to 03). Each group swaps colours or tints on existing materials, so a swap costs no
// geometry and no draw call. A tint is a multiplier on the painted texture (values above 1 lift a channel), a colour replaces the flat colour.
export const LOOK_GROUPS = Object.freeze({
  brick: Object.freeze({ red: [0.84, 0.91, 0.97], /* an older, browner red */ umber: [0.9, 0.78, 0.64], grey: [0.78, 1.75, 2.6], dusty: [1.2, 2.7, 3.9], white: "white", dark: "dark" }), // a string is a painted texture pair from Codex card 51 B (a colour and a height map); an array is a tint of the red brick
  counter: Object.freeze({ honey: [0.89, 0.94, 1.0], walnut: [0.55, 0.43, 0.35], pale: [1.1, 1.3, 1.65], grey: [0.95, 1.2, 1.5] }),
  back: Object.freeze({ olive: COLORS.olive, navy: 0x2f4560, terracotta: 0xa5563b, charcoal: 0x3a3d3f, sage: 0x88977a }),
  wainscot: Object.freeze({ same: null, olive: COLORS.olive, navy: 0x2f4560, terracotta: 0xa5563b, charcoal: 0x3a3d3f, sage: 0x88977a, cream: 0xe4d8c0, walnut: 0x5a3d2b, oat: 0xc9b896 }),
  // The plank ceiling's tint: [colour multiplied over the white boards, the glow that stands in for light bounced up from the floor]. White stays the default: it is the lightest surface, it
  // lifts the dark herringbone floor and the red brick, and it is the morning light's natural partner. The others are for the random cafe (warm wood echoes Room 03).
  ceiling: Object.freeze({ white: [0xffffff, 0xf4f1ea], warmwood: [0xf0d4a0, 0xd9b27a], sage: [0xcfdcc4, 0xa9bd9c], clay: [0xeac3b0, 0xc88a6e], slate: [0x9fb0c4, 0x4f6a88] }),
  wall: Object.freeze({ warm: 0xf1e3cd, blush: 0xf0dcd4, mist: 0xdde5e2, butter: 0xf3e6c4, grey: 0xdad8d4 }),
  floor: Object.freeze({ greybrown: [1, 1, 1], warmoak: [1.25, 1.0, 0.78], walnut: [0.62, 0.52, 0.46], pale: [1.18, 1.16, 1.12], terrazzo: "room04-floor-terrazzo-v1.webp", herringbone: "room04-floor-herringbone.webp", slate: "room04-floor-slate.webp" }), // strings are painted floor tiles from Codex cards 51 C and 52 F
  lamp: Object.freeze({ bamboo: 1, rings: 2 }), // Codex card 50: the two designs Paul kept. "bamboo": the bamboo cloud over the window seat and paper rings over the counter; "rings": the other way round
  scarf: Object.freeze({ olive: 0x66763f, terracotta: 0xc4623a, mustard: 0xd6a43a, navy: 0x2f4560, rose: 0xd49a96 }),
  chair: Object.freeze({ bentwood: 0x66252a, black: 0x2a2a2c, natural: 0xc9a06a, forest: 0x2f4a3a, terracotta: 0xa5563b, navy: 0x2f4560 }),
  gallery: Object.freeze({ a: 1, b: 2, c: 3, d: 4 }),
  rug: Object.freeze({ weave: "", jute: "room04-rug-1-jute.webp", wool: "room04-rug-2-wool-lattice.webp", abstract: "room04-rug-3-abstract.webp", stripe: "room04-rug-4-stripe.webp", ivory: "../../tex/rug-ivory-v1.webp", medallion: "../../tex/rug-medallion-v1.webp", slate: "../../bedroom/art/room02-a1-living-rug-v1.webp", arches: "../../bedroom/art/room02-rug-modern-v1.webp", oat: "../../bedroom/art/room02-rug-oat-v1.webp" }), // the round rug at the window seat (Codex card 52 B)
  menu: Object.freeze({ board: ["room04-menu-board-a-v1.webp", "room04-menu-board-b-v1.webp"], chalk: ["room04-menu-a-chalk-art-big.webp", "room04-menu-a-small.webp"], minimal: ["room04-menu-b-minimal-big.webp", "room04-menu-b-small.webp"], script: ["room04-menu-c-script-big.webp", "room04-menu-c-small.webp"] }), // the two chalk menus (Codex card 52 D)
  stool: Object.freeze({ bentwood: 1, leather: 2, metal: 3, arc: 4, none: 0 }), // the four bar stools along the counter (Codex card 52 A)
  clock: Object.freeze({ tech: 1, classic: 2, wood: 3 }), // the wall clock (Codex card 49): A futuristic, B classical brass, or the round oak one. The hands show the real time.
  // Room 01's wallpapers, shared from ../tex/: [file, metres per tile]. "none" keeps the painted wall colour.
  lounge: Object.freeze({
    // Default Lounge palette: vintage oxblood red leather Chesterfield sofa paired with an oat leather armchair on a dark walnut frame and tailored fabric poufs.
    terracotta: [0x89352d, 0x9d8964, 0xc9bdae, 0xd9cdbb, 0xd9c8a4],
    olive: [0x89926c, 0xd1bea0, 0xb97f6b, 0xe2d5bd, 0x9a7448],
    navy: [0x3f5369, 0xbfb39f, 0xb4897b, 0xd9ccba, 0xa25f4d],
    plum: [0x735461, 0xc6a99e, 0xd6c0b2, 0xdfd0bf, 0x677a6c],
    sage: [0xa0b5a7, 0xd7c5a7, 0xb9876e, 0xe7dac4, 0x5c6c76],
    cocoa: [0x80614e, 0xc8aa82, 0x98a6a1, 0xe2d1b3, 0x6a7753],
  }),
  wallpaper: Object.freeze({ none: null, stripe: ["wallpaper-stripe-v1.webp", 1.0], botanical: ["wallpaper-botanical-v1.webp", 1.5], grasscloth: ["wallpaper-grasscloth-oat-v1.webp", 2.2], sagewash: ["wallpaper-sage-limewash-v1.webp", 2.4], planeleaf: ["room04-wallpaper-plane-leaf.webp", 1.5], windowshadow: ["room04-wallpaper-window-shadow.webp", 1.5] }), // the last two are this cafe's own (Codex card 52 C)
});
// Rugs borrowed from Rooms 01 and 02 (Paul, 2026-11-15: more fabric, some rectangles, and a different rug for each mood). Each lies under the window seat as a rectangle that was FITTED so that
// every chair foot and the table base stay on it (the chairs are built to stand on a 14 mm rug), clear of the wall (x -3.15) and of the first bar stool. The chairs and the wall leave no room for
// a big angle, so each rug is turned a few degrees off the wall. cx, cz: centre; w: length along the rug's own x; d: its other side; yaw: turn in degrees (fit convention: three.js rotation.y = -yaw).
export const WINDOW_RUG_RECTS = Object.freeze({
  ivory: Object.freeze({ w: 2.14, d: 1.34, cx: -2.2, cz: 1.16, yaw: 96, side: 0xcdb78f }),
  medallion: Object.freeze({ w: 2.14, d: 1.34, cx: -2.2, cz: 1.16, yaw: 96, side: 0x6a3a2a }),
  slate: Object.freeze({ w: 1.42, d: 2.05, cx: -2.06, cz: 1.16, yaw: -9, side: 0x5d6c78 }),
  arches: Object.freeze({ w: 1.46, d: 2.13, cx: -2.26, cz: 1.16, yaw: 6, side: 0xd7cbb2 }),
  oat: Object.freeze({ w: 1.36, d: 2.14, cx: -2.2, cz: 1.16, yaw: 6, side: 0xc9b38a }),
});
// The rug each mood brings to the window seat, until the visitor picks a rug themselves. Golden hour keeps the round jute weave.
export const RUG_BY_MOOD = Object.freeze({ morning: "ivory", noon: "arches", golden: "weave", rain: "oat", closing: "medallion", series: "slate" });
export const DEFAULT_LOOK = Object.freeze({ brick: "red", counter: "honey", back: "olive", wall: "warm", floor: "herringbone", lamp: "bamboo", scarf: "olive", chair: "bentwood", wallpaper: "none", wainscot: "same", clock: "tech", gallery: "d", rug: "weave", ceiling: "white", lounge: "terracotta", menu: "board", stool: "arc" });
// What goes well below each of Room 01's wallpapers (the first is the pick a new choice of paper switches to): never simply the green again.
export const WAINSCOT_FOR_PAPER = Object.freeze({ stripe: ["navy", "charcoal", "walnut"], botanical: ["terracotta", "walnut", "oat"], grasscloth: ["navy", "walnut", "olive"], sagewash: ["cream", "charcoal", "walnut"], planeleaf: ["olive", "walnut", "cream"], windowshadow: ["walnut", "charcoal", "olive"] });

// Plank ceiling drawn on a canvas: white boards 14 cm wide with a dark tongue-and-groove line, used as colour AND bump so the grooves catch the light.
function makePlankTexture() {
  const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 512;
  const g = canvas.getContext("2d");
  const boards = 8, h = 512 / boards;
  let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < boards; i++) {
    const k = 236 + Math.round(rnd() * 12);
    g.fillStyle = `rgb(${k},${k - 2},${k - 7})`; g.fillRect(0, i * h, 512, h);
    g.strokeStyle = "rgba(120,110,98,.16)"; g.lineWidth = 1; // a faint grain
    for (let n = 0; n < 5; n++) { const y = i * h + 8 + rnd() * (h - 16); g.beginPath(); g.moveTo(0, y); g.lineTo(512, y + (rnd() - .5) * 4); g.stroke(); }
    g.fillStyle = "rgba(70,62,54,.55)"; g.fillRect(0, i * h, 512, 3); // the groove
    g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, i * h + 3, 512, 2); // the lit edge below it
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace; texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.anisotropy = 8;
  return texture;
}
// Plaster: subtle hand-troweled limewash colour variation + multi-scale mineral bump, wrapped seamlessly so large walls read architectural rather than flat.
function makePlasterTextures() {
  const size = 512;
  const colorCanvas = document.createElement("canvas"); colorCanvas.width = colorCanvas.height = size;
  const cg = colorCanvas.getContext("2d");
  cg.fillStyle = "#faf8f4"; cg.fillRect(0, 0, size, size);
  let seed = 21; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 42; i++) {
    const cx = rnd() * size, cy = rnd() * size, r = 52 + rnd() * 108, warm = rnd() > 0.42;
    const tint = warm ? "212,197,178" : "255,252,246", alpha = warm ? 0.08 : 0.075;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      const grad = cg.createRadialGradient(cx + ox, cy + oy, r * 0.1, cx + ox, cy + oy, r);
      grad.addColorStop(0, `rgba(${tint},${alpha})`);
      grad.addColorStop(1, `rgba(${tint},0)`);
      cg.fillStyle = grad; cg.fillRect(0, 0, size, size);
    }
  }
  const colorImg = cg.getImageData(0, 0, size, size);
  const bumpCanvas = document.createElement("canvas"); bumpCanvas.width = bumpCanvas.height = size;
  const bg = bumpCanvas.getContext("2d"), bumpImg = bg.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const idx = (y * size + x) * 4;
    const grain = (rnd() - 0.5) * 18;
    colorImg.data[idx] = Math.max(0, Math.min(255, colorImg.data[idx] + grain * 0.62));
    colorImg.data[idx + 1] = Math.max(0, Math.min(255, colorImg.data[idx + 1] + grain * 0.62));
    colorImg.data[idx + 2] = Math.max(0, Math.min(255, colorImg.data[idx + 2] + grain * 0.62));
    const wave = Math.sin((x / size) * Math.PI * 4) * Math.cos((y / size) * Math.PI * 4) * 16;
    const bv = Math.max(0, Math.min(255, 128 + wave + (rnd() - 0.5) * 56));
    bumpImg.data[idx] = bumpImg.data[idx + 1] = bumpImg.data[idx + 2] = bv; bumpImg.data[idx + 3] = 255;
  }
  cg.putImageData(colorImg, 0, 0); bg.putImageData(bumpImg, 0, 0);
  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8;
  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.colorSpace = THREE.NoColorSpace; bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.anisotropy = 8;
  return { map, bump };
}

function makeBrushedSteelTexture() {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  for (let y = 0; y < 256; y++) {
    // Hairlines only: one or two pixels wide and close in tone. Wider, darker waves read as wood grain in the barista close-up.
    const fine = Math.sin(y * 2.81) * 9 + Math.sin(y * 1.93) * 6;
    const shade = Math.round(184 + fine);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

// Texture coordinates in metres, so a grain or a stone vein keeps the same size on every part however it is cut. "grain" is the axis the wood runs along
// (the texture's grain runs along v); on an end face the two tangent axes are used as they come.
function worldUVs(geometry, tile, grain = "y") {
  const p = geometry.attributes.position, n = geometry.attributes.normal, uv = new Float32Array(p.count * 2);
  const axes = { x: 0, y: 1, z: 2 };
  for (let i = 0; i < p.count; i++) {
    const normal = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const dominant = normal.indexOf(Math.max(...normal)), coords = [p.getX(i), p.getY(i), p.getZ(i)];
    const tangents = [0, 1, 2].filter((axis) => axis !== dominant);
    const along = tangents.includes(axes[grain]) ? axes[grain] : tangents[1];
    const across = tangents.find((axis) => axis !== along);
    uv[i * 2] = coords[across] / tile; uv[i * 2 + 1] = coords[along] / tile;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

// A slab whose outline is a rectangle with one half-round end (a counter) or a plain rectangle, standing on y0 with a rounded bullnose edge.
function footprintGeometry(x0, x1, z0, z1, y0, height, { round = true, bevel = 0, shift = null } = {}) {
  const r = (z1 - z0) / 2, zc = (z0 + z1) / 2, shape = new THREE.Shape(), sh = shift ?? (() => 0), xe = round ? x1 - r : x1, STEP = shift ? 0.1 : x1 - x0; // the straight back bar is a plain rectangle; only the S counter needs sample points
  shape.moveTo(x0, -(z0 + sh(x0)));
  for (let x = x0 + STEP; x < xe; x += STEP) shape.lineTo(x, -(z0 + sh(x)));
  shape.lineTo(xe, -(z0 + sh(xe)));
  if (round) shape.absarc(x1 - r, -zc, r, Math.PI / 2, -Math.PI / 2, true); else shape.lineTo(x1, -(z1 + sh(x1)));
  for (let x = xe - STEP; x > x0; x -= STEP) shape.lineTo(x, -(z1 + sh(x)));
  shape.lineTo(x0, -(z1 + sh(x0))); shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, height - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 28 });
  geometry.rotateX(-Math.PI / 2); geometry.translate(0, y0 + bevel, 0);
  geometry.computeVertexNormals();
  return geometry;
}

// A soft dark patch on the floor under a piece of furniture, so it sits on the floor instead of hovering over it.
function makeContactShadowTexture() {
  const canvas = document.createElement("canvas"); canvas.width = 128; canvas.height = 128;
  const g = canvas.getContext("2d"), gradient = g.createRadialGradient(64, 64, 12, 64, 64, 64);
  gradient.addColorStop(0, "rgba(0,0,0,.32)"); gradient.addColorStop(0.45, "rgba(0,0,0,.17)"); gradient.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gradient; g.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.NoColorSpace;
  return texture;
}

// Vienna cane. Paired reeds cross the diagonals, leaving a dark octagonal opening.
// Use the same relief for both seats. The room supplies the colour for each mood.
function makeWindowCaneTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const g = canvas.getContext("2d");
  g.translate(256, 256);
  g.fillStyle = "#594639";
  g.fillRect(-256, -256, 512, 512);
  const pitch = 28;
  function reeds(angle, spacing, paired) {
    g.save();
    g.rotate(angle);
    for (let i = -16; i <= 16; i++) {
      for (const offset of paired ? [-3, 3] : [spacing / 2]) {
        const x = i * spacing + offset;
        g.fillStyle = "rgba(45,27,13,.55)";
        g.fillRect(x - 3, -300, 7, 600);
        g.fillStyle = i % 3 ? "#e8d7b9" : "#f5e5cd";
        g.fillRect(x - 2.5, -300, 5, 600);
        g.fillStyle = "#fffcec";
        g.fillRect(x - 1.5, -300, 1.5, 600);
      }
    }
    g.restore();
  }
  reeds(0, pitch, true);
  reeds(Math.PI / 2, pitch, true);
  reeds(Math.PI / 4, pitch / Math.SQRT2, false);
  reeds(-Math.PI / 4, pitch / Math.SQRT2, false);
  // A pressed spline and a narrow shadow where the weave disappears under the wood.
  const rim = g.createRadialGradient(0, 0, 210, 0, 0, 243);
  rim.addColorStop(0, "rgba(40,25,12,0)");
  rim.addColorStop(.44, "#614831");
  rim.addColorStop(.52, "#fff4d8");
  rim.addColorStop(.69, "#c9af8d");
  rim.addColorStop(.9, "#493422");
  g.fillStyle = rim;
  g.fillRect(-256, -256, 512, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// Bake the smaller stones on the soil disc after the plant loads. The six raised
// stones share its UVs and material, so the whole pot dressing stays one draw.
function windowGravel(soil, raised, random) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = "#69574a";
  g.fillRect(0, 0, 256, 256);
  g.translate(128, 128);
  g.scale(128 / soil.r, 128 / soil.r);
  const stones = [...raised];
  // Leave the stem and inner lip clear. Fill the larger gaps first.
  for (const size of [0.014, 0.009, 0.006]) {
    for (let i = 0; i < 1600; i++) {
      const r = size * (0.85 + 0.30 * random());
      const a = random() * Math.PI * 2, d = Math.sqrt(random()) * (soil.r - r - 0.008);
      const x = d * Math.cos(a), z = d * Math.sin(a);
      if (d < r + 0.022 || stones.some(s => (s.x - x) ** 2 + (s.z - z) ** 2 < (s.r + r) ** 2)) continue;
      stones.push({ x, z, r });
    }
  }
  for (const { x, z, r } of stones) {
    g.save();
    g.translate(x, z);
    g.scale(r, r);
    const shade = g.createRadialGradient(-0.42, -0.48, 0, 0, 0, 1.05);
    shade.addColorStop(0, "#fffbef");
    shade.addColorStop(0.55, random() < 0.65 ? "#e8e2d4" : "#bfb5a5");
    shade.addColorStop(0.88, "#a09684");
    shade.addColorStop(1, "#695c4b");
    g.fillStyle = shade;
    g.rotate(random() * Math.PI);
    g.scale(1, 0.78 + 0.21 * random());
    g.beginPath();
    g.moveTo(-1, 0);
    g.bezierCurveTo(-1, -1.24, 0.78, -1.49, 1, -0.2);
    g.bezierCurveTo(1.23, 1.28, -1, 1.4, -1, 0);
    g.fill();
    g.restore();
  }
  const rim = g.createRadialGradient(0, 0, 0, 0, 0, soil.r);
  rim.addColorStop(0.80, "rgba(38,21,10,0)");
  rim.addColorStop(0.96, "rgba(38,21,10,.48)");
  rim.addColorStop(0.98, "#8d5d36");
  rim.addColorStop(1, "#cfa071");
  g.fillStyle = rim;
  g.fillRect(-soil.r, -soil.r, soil.r * 2, soil.r * 2);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// A very fine cross weave for cane surfaces; the height contrast stays low so it reads as texture, not raised wire.
function makeCaneBumpTexture() {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = "rgb(128,128,128)"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 8) {
    g.fillStyle = "rgb(134,134,134)"; g.fillRect(i + 1, 0, 2, 256); g.fillRect(0, i + 1, 256, 2);
    g.fillStyle = "rgb(122,122,122)"; g.fillRect(i + 4, 0, 1, 256); g.fillRect(0, i + 4, 256, 1);
    for (let j = 0; j < 256; j += 16) {
      g.fillStyle = "rgb(138,138,138)"; g.fillRect(i + ((j / 16) % 2 ? 4 : 0), j + 1, 3, 3);
    }
  }
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Upholstery cloth (Paul, 2026-11-15: keep the shape, make the surface luxurious): a chunky diagonal twill (about 2 cm ribs, large enough to survive the page's render
// resolution on a phone) with soft crushed-velvet patches of light and dark 5 to 11 cm across. It is drawn once and used as a bump map and as a light-and-dark variation (the base
// colour still comes from the lounge look). One texture repeat is 45 cm of cloth (world UVs run 0.9 m per repeat, repeated twice).
function makeFabricTextures() {
  const N = 256, canvases = [0, 1].map(() => { const c = document.createElement("canvas"); c.width = c.height = N; return c; });
  const [bump, map] = canvases.map((c) => { const g = c.getContext("2d"); return { g, image: g.createImageData(N, N) }; });
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noiseGrid = (cells) => Float32Array.from({ length: cells * cells }, () => rnd());
  const sample = (grid, cells, x, y) => { // tileable value noise with smooth interpolation
    const fx = x / N * cells, fy = y / N * cells, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const at = (a, b) => grid[(b % cells) * cells + (a % cells)];
    return (at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy;
  };
  const coarse = noiseGrid(4), fine = noiseGrid(8);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const twill = Math.sin(((x + y) % 8) / 8 * Math.PI * 2), patch = sample(coarse, 4, x, y) * 0.55 + sample(fine, 8, x, y) * 0.45 - 0.5, grain = (rnd() - 0.5) * 10, i = (y * N + x) * 4;
    const b = Math.max(0, Math.min(255, 128 + twill * 22 + patch * 34 + grain)), m = Math.max(0, Math.min(255, 224 + twill * 6 + patch * 30 + grain * 0.7));
    bump.image.data.set([b, b, b, 255], i); map.image.data.set([m, m, m, 255], i);
  }
  bump.g.putImageData(bump.image, 0, 0); map.g.putImageData(map.image, 0, 0);
  const make = (canvas, colorSpace) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = colorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 4; return t; };
  return { bump: make(canvases[0], THREE.NoColorSpace), map: make(canvases[1], THREE.SRGBColorSpace) };
}

// Vintage pull-up leather grain & subtle aged patina for the Lounge Chesterfield sofa.
function makeLeatherTextures() {
  const N = 256, canvases = [0, 1].map(() => { const c = document.createElement("canvas"); c.width = c.height = N; return c; });
  const [bump, map] = canvases.map((c) => { const g = c.getContext("2d"); return { g, image: g.createImageData(N, N) }; });
  let seed = 29; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noiseGrid = (cells) => Float32Array.from({ length: cells * cells }, () => rnd());
  const sample = (grid, cells, x, y) => {
    const fx = x / N * cells, fy = y / N * cells, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const at = (a, b) => grid[(b % cells) * cells + (a % cells)];
    return (at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy;
  };
  const patina = noiseGrid(4), mottling = noiseGrid(10), pebble = noiseGrid(40);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const p = sample(patina, 4, x, y) * 0.55 + sample(mottling, 10, x, y) * 0.45 - 0.5;
    const g = sample(pebble, 40, x, y) - 0.5;
    const crease = Math.sin((x * 0.08 + sample(mottling, 10, x, y) * 3.2)) * 0.5;
    const micro = (rnd() - 0.5) * 6;
    const i = (y * N + x) * 4;
    const b = Math.max(0, Math.min(255, 128 + g * 42 + crease * 8 + micro));
    const m = Math.max(0, Math.min(255, 237 + p * 30 + g * 7 + micro * 0.25));
    bump.image.data.set([b, b, b, 255], i);
    map.image.data.set([m, m, m, 255], i);
  }
  bump.g.putImageData(bump.image, 0, 0); map.g.putImageData(map.image, 0, 0);
  const make = (canvas, colorSpace) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = colorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.anisotropy = 4; return t; };
  return { bump: make(canvases[0], THREE.NoColorSpace), map: make(canvases[1], THREE.SRGBColorSpace) };
}


// Entrance mat ribs: broad coir-style ribs running along the mat, drawn as a bump map only (the dark colour is the material's).
function makeMatRibTexture() {
  const N = 128, canvas = document.createElement("canvas"); canvas.width = canvas.height = N;
  const g = canvas.getContext("2d"), image = g.createImageData(N, N);
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = Math.max(0, Math.min(255, 128 + Math.sin(y / 16 * Math.PI * 2) * 44 + (rnd() - 0.5) * 22)), i = (y * N + x) * 4;
    image.data.set([v, v, v, 255], i);
  }
  g.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.NoColorSpace; texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// A box with rounded vertical edges: a rounded-rectangle profile (w x h) extruded d deep along +z, centred on the origin.
function roundedBox(w, h, d, r, bevel = 0, curveSegments = 8) {
  const shape = new THREE.Shape(), x = w / 2 - bevel, y = h / 2 - bevel, rr = Math.max(0.001, r - bevel);
  shape.moveTo(-x + rr, -y); shape.lineTo(x - rr, -y); shape.quadraticCurveTo(x, -y, x, -y + rr); shape.lineTo(x, y - rr); shape.quadraticCurveTo(x, y, x - rr, y);
  shape.lineTo(-x + rr, y); shape.quadraticCurveTo(-x, y, -x, y - rr); shape.lineTo(-x, -y + rr); shape.quadraticCurveTo(-x, -y, -x + rr, -y);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, d - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments });
  geometry.translate(0, 0, -(d - 2 * bevel) / 2); geometry.computeVertexNormals();
  return geometry;
}
// A rod (thin cylinder) between two points.
function rodGeometry(a, b, radius, segments = 8) {
  const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), length = from.distanceTo(to);
  const geometry = new THREE.CylinderGeometry(radius, radius, length, segments);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
  geometry.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return geometry;
}
// The robot's egg: a lathe whose widest point sits low. eggRadius(y) also lets the belt, scarf and arms sit exactly on the surface.
const ROBOT_HEIGHT = 0.6;
const eggRadius = (y) => { const t = Math.acos(1 - (2 * Math.min(Math.max(y, 0), ROBOT_HEIGHT)) / ROBOT_HEIGHT); return 0.215 * Math.sin(t) * (1 - 0.2 * (y / ROBOT_HEIGHT - 0.4)); };
function eggGeometry() {
  const points = [];
  // Equal polar steps soften the egg's crown without adding a cap seam.
  for (let i = 0; i <= 32; i++) {
    const y = ROBOT_HEIGHT * .5 * (1 - Math.cos(i * Math.PI / 32));
    points.push(new THREE.Vector2(Math.max(.0005, eggRadius(y)), y));
  }
  return new THREE.LatheGeometry(points, 40);
}

// A tube along a smooth curve through the given points.
function tubeGeometry(points, radius, segments = 24, radial = 8) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), segments, radius, radial, false);
}

// Broad, softly rounded upholstery with a shallow central dip. The perimeter remains dense enough to hold a clean silhouette at room scale.
function cushionGeometry(width, height, depth, sag = 0.008, cornerPower = 0.62) {
  const geometry = new THREE.SphereGeometry(1, 32, 16), position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const sx = Math.sign(x) * Math.abs(x) ** cornerPower, sz = Math.sign(z) * Math.abs(z) ** cornerPower;
    const dip = y > 0 ? sag * Math.exp(-((sx / 0.45) ** 2 + (sz / 0.45) ** 2) * 1.6) * y ** 3 : 0;
    position.setXYZ(i, sx * width / 2, y * height / 2 - dip, sz * depth / 2);
  }
  position.needsUpdate = true; geometry.computeVertexNormals();
  return geometry;
}

function cushionWeltGeometry(width, depth, y, x = 0, z = 0, radius = 0.0045, cornerPower = 0.62) {
  const points = Array.from({ length: 48 }, (_, i) => {
    const a = i * Math.PI * 2 / 48, c = Math.cos(a), s = Math.sin(a);
    return new THREE.Vector3(x + width * 0.495 * Math.sign(c) * Math.abs(c) ** cornerPower, y,
      z + depth * 0.495 * Math.sign(s) * Math.abs(s) ** cornerPower);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 48, radius, 6, true);
}
// Woven backing for the Lounge and a braided jute rug for the window seat.
function makeRugTexture(rectangular = false) {
  const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 512;
  const g = canvas.getContext("2d");
  let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = "#c9ad7c"; g.fillRect(0, 0, 512, 512);
  if (rectangular) {
    for (let i = 0; i < 512; i += 3) {
      g.strokeStyle = i % 2 ? "rgba(110,78,46,.15)" : "rgba(255,236,191,.24)";
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    g.strokeStyle = "#9e7c50"; g.lineWidth = 5; g.strokeRect(13, 10, 486, 492);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8; return texture;
  }
  // Keep the braid pitch constant around the disc. Each pair of slanted stitches
  // meets in a V, with the recessed backing visible between rows.
  g.fillStyle = "#98714a"; g.fillRect(0, 0, 512, 512);
  g.translate(256, 256);
  const jute = ["#c49b66", "#d9b985", "#d1ab73", "#e1c699"];
  const flax = "#f6dfb9", coffee = "#78513a", clay = "#ae5333";
  const yarn = new Map(), glints = new Path2D();
  for (let row = 0; row < 32; row++) {
    const r = row * 8 + 4;
    // Align all five patterned rows on the same 24 repeats of 11 stitches.
    const border = row >= 23 && row <= 27;
    const count = border ? 24 * 11 : Math.round(2 * Math.PI * r / 5);
    for (let i = 0; i < count; i++) {
      const turn = (i + (border ? 0.5 : 0.5 * (row % 2))) / count;
      const angle = turn * 2 * Math.PI, x = Math.cos(angle), y = Math.sin(angle);
      let colour = jute[Math.floor(rnd() * jute.length)];
      // A single band of stepped lozenges between two bound edges.
      if (row === 21 || row === 29 || row === 31) colour = coffee;
      if (row === 22 || row === 28) colour = flax;
      if (border) {
        const d = Math.abs(i % 11 - 5) * 0.6 + Math.abs(row - 25);
        colour = d < 0.8 ? clay : d < 2.45 ? flax : coffee;
      }
      if (!yarn.has(colour)) yarn.set(colour, new Path2D());
      const path = yarn.get(colour);
      path.moveTo(x * (r - 2) + 1.6 * y, y * (r - 2) - 1.6 * x);
      path.lineTo(x * r - 1.6 * y, y * r + 1.6 * x);
      path.lineTo(x * (r + 2) + 1.6 * y, y * (r + 2) - 1.6 * x);
      glints.moveTo(x * (r - 2) + y, y * (r - 2) - x);
      glints.lineTo(x * r - 1.4 * y, y * r + 1.4 * x);
    }
  }
  g.lineCap = g.lineJoin = "round";
  g.lineWidth = 3.8;
  for (const [colour, path] of yarn) { g.strokeStyle = colour; g.stroke(path); }
  g.strokeStyle = "rgba(255,245,214,.36)"; g.lineWidth = 1; g.stroke(glints);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8; return texture;
}
// A diamond weave for the bamboo lamps: tan strands crossing on a darker ground.
function makeBambooTexture() {
  const canvas = document.createElement("canvas"); canvas.width = 256; canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = "#966734"; g.fillRect(0, 0, 256, 256);
  for (let i = -8; i < 24; i++) {
    g.strokeStyle = i % 3 === 0 ? "#dab678" : (i % 2 ? "#cba05d" : "#b68846");
    g.lineWidth = 5;
    g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 256, 256); g.stroke();
    g.beginPath(); g.moveTo(i * 16 + 256, 0); g.lineTo(i * 16, 256); g.stroke();
  }
  g.strokeStyle = "rgba(54,32,10,.48)"; g.lineWidth = 1.6;
  for (let i = -8; i < 24; i++) {
    g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16 + 256, 256); g.stroke();
    g.beginPath(); g.moveTo(i * 16 + 256, 0); g.lineTo(i * 16, 256); g.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(3, 2); texture.anisotropy = 8; return texture;
}
// A linen drum shade for the standing lamp: near-white weave (threads in both directions, a little slub) with soft vertical shading so it reads as cloth stretched on a frame, not paper.
function makeLinenShadeTexture() {
  const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = "#f7efe0"; g.fillRect(0, 0, 512, 256);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let x = 0; x < 512; x += 2) { g.fillStyle = `rgba(116,88,52,${0.05 + rnd() * 0.065})`; g.fillRect(x, 0, 1, 256); }
  for (let y = 0; y < 256; y += 2) { g.fillStyle = `rgba(116,88,52,${0.045 + rnd() * 0.06})`; g.fillRect(0, y, 512, 1); }
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(140,108,68,${0.10 + rnd() * 0.12})`; g.fillRect(rnd() * 512, rnd() * 256, 6 + rnd() * 22, 1); }
  const fold = g.createLinearGradient(0, 0, 512, 0);
  for (let i = 0; i <= 10; i++) { fold.addColorStop(i / 10, i % 2 ? "rgba(255,244,222,0)" : "rgba(104,74,40,.09)"); }
  g.fillStyle = fold; g.fillRect(0, 0, 512, 256);
  const hem = g.createLinearGradient(0, 0, 0, 256); hem.addColorStop(0, "rgba(104,74,40,.15)"); hem.addColorStop(0.09, "rgba(104,74,40,0)"); hem.addColorStop(0.90, "rgba(104,74,40,0)"); hem.addColorStop(1, "rgba(104,74,40,.17)");
  g.fillStyle = hem; g.fillRect(0, 0, 512, 256);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.wrapS = THREE.RepeatWrapping; texture.anisotropy = 8; return texture;
}
// Rain on the window glass (Paul 2026-12-15: in the rain mood the glass looked as clean as on a sunny day): a tileable picture of drops and the thin trails they leave. Each drop is a small lens: a pale
// highlight up in one corner, a faint dark rim on the other side and a clear middle; the trails are pale vertical lines ending in a bigger drop. Drawn into a transparent canvas, one tile is about 2 m of glass, so a drop is 3 to 40 mm across: bigger than real rain on purpose, because a real 3 mm drop is under a pixel from across the room.
function makeRainGlassTexture() {
  const N = 1024, canvas = document.createElement("canvas"); canvas.width = canvas.height = N;
  const g = canvas.getContext("2d");
  let seed = 2024; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const copies = (x, y, r, draw) => { for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { const px = x + dx, py = y + dy; if (px > -r && px < N + r && py > -r && py < N + r) draw(px, py); } }; // wrapped, so the tile has no seam
  // 1) the trails: a drop that has run a little way leaves a thin, slightly wavering line of water above it
  for (let i = 0; i < 40; i++) {
    const x = rnd() * N, y = rnd() * N, len = 90 + rnd() * 380, w = 2.2 + rnd() * 2.6, wob = (rnd() - .5) * 14;
    copies(x, y, len, (px, py) => {
      const lg = g.createLinearGradient(0, py - len, 0, py);
      lg.addColorStop(0, "rgba(235,245,255,0)"); lg.addColorStop(.55, "rgba(235,245,255,.26)"); lg.addColorStop(1, "rgba(235,245,255,.52)");
      g.strokeStyle = lg; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(px + wob, py - len); g.quadraticCurveTo(px - wob * .6, py - len * .45, px, py); g.stroke();
    });
  }
  // 2) the drops: many tiny, a few big; a big drop is a little taller than wide and sags at the bottom
  const drop = (px, py, rx, ry) => {
    // a lens: an almost clear body, a dark crescent along the lower right (the edge that bends the room's dark into the drop), a pale crescent along the upper left and a sparkle
    const cy = py + ry * .06;
    g.fillStyle = "rgba(220,235,250,.10)"; g.beginPath(); g.ellipse(px, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
    g.lineCap = "round";
    g.strokeStyle = "rgba(14,24,38,.55)"; g.lineWidth = Math.max(1, rx * .3); g.beginPath(); g.ellipse(px, cy, rx * .86, ry * .86, 0, -.12 * Math.PI, .62 * Math.PI); g.stroke();
    g.strokeStyle = "rgba(246,251,255,.62)"; g.lineWidth = Math.max(.8, rx * .16); g.beginPath(); g.ellipse(px, cy, rx * .86, ry * .86, 0, .86 * Math.PI, 1.46 * Math.PI); g.stroke();
    g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.ellipse(px - rx * .34, py - ry * .4, Math.max(.9, rx * .2), Math.max(1.1, ry * .16), -.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(240,248,255,.30)"; g.lineWidth = Math.max(.6, rx * .08); g.beginPath(); g.ellipse(px + rx * .05, cy + ry * .08, rx * .5, ry * .5, 0, .2 * Math.PI, .8 * Math.PI); g.stroke(); // a faint bright arc low in the body
  };
  for (let i = 0; i < 400; i++) {
    const r = 2 + Math.pow(rnd(), 2.4) * 17, rx = r, ry = r * (1.02 + rnd() * .4), x = rnd() * N, y = rnd() * N;
    copies(x, y, ry + 2, (px, py) => drop(px, py, rx, ry));
  }
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.anisotropy = 4; return texture;
}
// Paint a geometry one colour with vertex colours (the lamp glow material takes its colours from them).
// A lathe duplicates its seam vertices (different UVs, so two normals): weld them so the body shades as one smooth surface with no vertical line (shared skill lathe-mug-and-granular-pile).
// The UV is zeroed rather than removed, so the geometry still merges with its batch; part() writes the real UVs afterwards.
function weldSmooth(geometry) {
  const count = geometry.attributes.position.count;
  geometry.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2));
  geometry.deleteAttribute("normal");
  const welded = mergeVertices(geometry); welded.computeVertexNormals(); return welded;
}
// Merged batches keep their vertex indices (a smooth lathe or tube shares its vertices), so a batch costs a third of what it did when every geometry was expanded to
// separate triangles. Non-indexed shapes (extrusions) get a plain 0..n-1 index so they can sit in the same batch. Callers' own geometries are never changed.
function indexed(geometry) {
  const g = geometry.index ? geometry.clone() : geometry;
  if (!g.index) { const n = g.attributes.position.count, index = new (n > 65535 ? Uint32Array : Uint16Array)(n); for (let i = 0; i < n; i++) index[i] = i; g.setIndex(new THREE.BufferAttribute(index, 1)); }
  return g;
}
function colorize(geometry, hex) {
  const g = indexed(geometry), c = new THREE.Color(hex), n = g.attributes.position.count, colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b; }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3)); return g;
}
// A soft round puff for steam.
function makeSteamTexture() {
  const canvas = document.createElement("canvas"); canvas.width = 64; canvas.height = 64;
  const g = canvas.getContext("2d"), grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(255,255,255,.85)"); grad.addColorStop(0.5, "rgba(255,255,255,.3)"); grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}

export async function start({ stage, onShortView = () => {}, onReady = () => {}, onMenuTap = () => {} }) {
  const scene = new THREE.Scene();
  const compact = window.innerWidth < 500;
  // Desktop stands at the door, facing the counter a little from the left. The phone stands at the left end and looks ALONG the counter,
  // so the long counter front does not become a slab of wood across a tall, narrow screen (the Room 03 dining-table lesson).
  const DESKTOP_CAMERA = { position: [-0.9, 1.55, 3.05], target: [0.25, 1.3, -1.0], fov: 52 };
  const PORTRAIT_CAMERA = { position: [-2.7, 1.62, 2.15], target: [0.75, 1.22, -1.3], fov: 62 };
  const initial = compact ? PORTRAIT_CAMERA : DESKTOP_CAMERA;
  const camera = new THREE.PerspectiveCamera(initial.fov, 1, 0.05, 40);
  camera.position.set(...initial.position);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // A film-like response (Paul 2027-01-01: more real): ACES alone pushed the brick, the oak and the sofa to poster colours. Part of the picture goes through AgX,
  // which lets bright colours fade towards white the way a photograph does; ACES keeps the contrast.
  THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }",
    "vec3 CustomToneMapping( vec3 color ) { return mix( ACESFilmicToneMapping( color ), AgXToneMapping( color * 1.15 ), 0.42 ); }");
  renderer.toneMapping = THREE.CustomToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  stage.replaceChildren(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false;
  controls.target.set(...initial.target);
  controls.minDistance = 2.2; controls.maxDistance = 5.2;
  controls.minPolarAngle = 1.2; controls.maxPolarAngle = 1.62;
  // The visitor's side of the room has no wall in the blockout, so the orbit stays on that side.
  controls.minAzimuthAngle = -1.05; controls.maxAzimuthAngle = 0.75;

  // Painted textures (Codex, cards 45 and 46) are given to a material only when they have loaded, so nothing flashes black; until then the material
  // keeps a flat colour of the same family.
  // The three Lounge prints (Room 03's leaf poster, Room 01's dusk harbour cropped to 4:3, Room 03's sun poster) are cells 9 to 11 of the wall-print atlas, so they
  // cost no mesh and no draw call of their own (Paul, 2026-11-15, to free mesh slots). Frames are built with the Lounge, the pictures join the atlas mesh.
  const LOUNGE_PRINTS = [{ i: 9, z: 1.52 }, { i: 10, z: 1.89 }, { i: 11, z: 2.26 }], LOUNGE_PRINT_GEOM = Object.freeze({ PW: 0.30, PH: 0.225, PY: 1.37, WALL_X: 3.2 });
  const LOUNGE_FILES = ["../../kitchen/art/room03-print-poster-leaf-v1.webp", "../../tex/left-wall-harbor-dusk-mobile-v2.webp", "../../kitchen/art/room03-print-poster-sun-v1.webp"]; // relative to art/
  // The "I love SH" poster, the Employee of the Month notice and the magazine covers are drawn on one shared 1024 x 1024 canvas and drawn as one mesh (the mesh diet, 2026-11-16: two
  // meshes and two draw calls fewer, about the same texture memory as three separate canvases). Each is drawn on its own canvas as before, then copied into its own rectangle with a gap
  // (so mipmaps do not bleed between them); its plane's UVs are mapped into that rectangle.
  const decorCanvas = document.createElement("canvas"); decorCanvas.width = decorCanvas.height = 1024;
  const decorContext = decorCanvas.getContext("2d"), decorPieces = [];
  const DECOR_RECTS = Object.freeze({ poster: [0, 0, 480, 640], certificate: [512, 0, 504, 364], magazines: [0, 672, 768, 340], wifi: [520, 380, 480, 250], cupSketch: [780, 676, 112, 160], pastrySketch: [780, 844, 112, 160] });
  const decorPlace = (key, source, geometry) => { // geometry's UVs run 0..1 over the whole picture (v up, as a plane's are)
    const [rx, ry, rw, rh] = DECOR_RECTS[key]; decorContext.drawImage(source, rx, ry, rw, rh);
    const uv = geometry.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (rx + uv.getX(k) * rw) / 1024, 1 - (ry + (1 - uv.getY(k)) * rh) / 1024);
    decorPieces.push(geometry);
  };
  // The same shared canvas, painted instead of copied: used by the counter card, which has no source image of its own.
  const decorDraw = (key, draw, geometry) => {
    const [rx, ry, rw, rh] = DECOR_RECTS[key];
    decorContext.save(); decorContext.beginPath(); decorContext.rect(rx, ry, rw, rh); decorContext.clip();
    draw(decorContext, rx, ry, rw, rh); decorContext.restore();
    const uv = geometry.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (rx + uv.getX(k) * rw) / 1024, 1 - (ry + (1 - uv.getY(k)) * rh) / 1024);
    decorPieces.push(geometry);
  };
  const afterFirstFrame = [];
  const catRef = { group: null, setSun: null }; // the cat, once it has loaded; setSun(level 0..1) is set by the cat corner and called by the mood code
  let tabletRig = null; // its lit screen and pulse, built with the lounge
  let printerRig = null; // the counter's receipt printer: print(), screen(), state() (2026-12-26)
  let phoneScreen = null; // the phone on the side table: one lit line per mood, and nothing to tap (Paul: keep it lighter than the tablet)
  const atlasRef = { mesh: null, scan: null, half: null }; // the scan-code and latte atlas: its latte half is drawn on the marble Lounge cup (set when the Lounge is built)
  const tabletRef = { at: null }; // the tablet on the marble lounge table: where it lies (set where the table is built)
  const rugRef = {}, galleryRef = {}; // the window rug's top material and the wall-print atlases, set where those are built
  let takeawayLidStock = null;
  let shadowsDirty = true; const dirtyShadows = () => { shadowsDirty = true; };
  const clockHands = []; // {pivot, kind} for the wall clock; updated on every render so the hands show the real time
  const textureLoader = new THREE.TextureLoader();
  const artBase = new URL("./art/", import.meta.url).href;
  // Phone-size copies (about 70 percent of the width, same pictures). A file without a -vN suffix gets "-mobile-v1" before .webp.
  const MOBILE_ART = new Set(["room04-brick-red-v1.webp", "room04-oak-panel-v1.webp", "room04-counter-stone-v1.webp", "room04-menu-board-b-v1.webp",
    "room04-print-river-evening-v1.webp", "room04-floor-herringbone.webp", "room04-print-p2-shikumen-door.webp", "room04-clock-a-dial.webp", "room04-print-p5-river-boat.webp", "room04-print-p8-steam.webp", "room04-print-p7-bicycle.webp", "room04-print-p4-coffee-cup.webp", "room04-print-p6-window-shadow.webp", "room04-print-ai-open-horizon.webp", "room04-tv-s1-rain-street.webp", "room04-tv-s3-window.webp"]);
  const mobileName = (file) => /-v\d+\.webp$/.test(file) ? file.replace(/-v(\d+)\.webp$/, "-mobile-v$1.webp") : file.replace(/\.webp$/, "-mobile-v1.webp");
  const artUrl = (file) => artBase + (compact && MOBILE_ART.has(file) ? mobileName(file) : file);
  const loadedArt = new Set();
  // The painted street outside each window. A new picture fades in over the one it replaces (userData.from, userData.fade 0 to 1).
  function fadingStreet() {
    const material = new THREE.MeshBasicMaterial({ color: MOODS.morning.sky });
    material.userData.from = { value: null }; material.userData.fade = { value: 1 };
    material.onBeforeCompile = (shader) => {
      shader.uniforms.streetFrom = material.userData.from; shader.uniforms.streetFade = material.userData.fade;
      shader.fragmentShader = "uniform sampler2D streetFrom; uniform float streetFade;\n" + shader.fragmentShader.replace("#include <map_fragment>",
        "#ifdef USE_MAP\n  vec4 streetNow = texture2D(map, vMapUv);\n  if (streetFade < 1.) streetNow = mix(texture2D(streetFrom, vMapUv), streetNow, streetFade);\n  diffuseColor *= streetNow;\n#endif");
    };
    material.customProgramCacheKey = () => "room04-street-fade-v1";
    return material;
  }
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  function paint(file, { srgb = true, repeat = [1, 1], then } = {}) {
    textureLoader.load(artUrl(file), (texture) => {
      texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.anisotropy = maxAnisotropy; texture.repeat.set(...repeat);
      loadedArt.add(file); then(texture); if (typeof reapplyLook === "function") reapplyLook(); render();
    });
  }
  const plaster = makePlasterTextures(); plaster.map.repeat.set(1.5, 1.5); plaster.bump.repeat.set(1.5, 1.5);
  const brushedSteel = makeBrushedSteelTexture();
  const fabric = makeFabricTextures();
  const leather = makeLeatherTextures();
  const materials = {
    wall: new THREE.MeshStandardMaterial({ color: COLORS.wall, map: plaster.map, roughness: 0.94, bumpMap: plaster.bump, bumpScale: 0.62 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, map: makePlankTexture(), bumpScale: 1.4, emissive: COLORS.ceiling, emissiveIntensity: 0.16 }), // a ceiling faces away from every light; a little glow stands in for light bounced up off the floor
    floor: new THREE.MeshStandardMaterial({ color: COLORS.floor, roughness: 0.46 }),
    brick: new THREE.MeshStandardMaterial({ color: 0x9a4f33, roughness: 0.93 }),
    oak: new THREE.MeshStandardMaterial({ color: COLORS.oak, roughness: 0.68 }),
    oakDeep: new THREE.MeshStandardMaterial({ color: 0xa5773f, roughness: 0.78 }), // the recessed panel fields: a shade darker than the frames around them
    oakDark: new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.8 }), // the toe-kicks
    olive: new THREE.MeshStandardMaterial({ color: COLORS.olive, roughness: 0.75 }),
    wainscot: new THREE.MeshStandardMaterial({ color: COLORS.olive, roughness: 0.58, emissive: COLORS.olive, emissiveIntensity: 0.19 }),
    wainscotTrim: new THREE.MeshStandardMaterial({ color: 0x526242, roughness: 0.52, emissive: COLORS.olive, emissiveIntensity: 0.21 }), // architectural eggshell millwork: subtle relief without glowing stripes on shadowed walls
    brassRail: new THREE.MeshStandardMaterial({ color: 0xb8842e, roughness: 0.36, metalness: 0.8, emissive: 0x5a3a0c, emissiveIntensity: 0.75 }), // the foot rail stands in the low sun, where the lamps' pale brass burnt out to cream
    black: new THREE.MeshStandardMaterial({ color: COLORS.black, roughness: 0.42, metalness: 0.18 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x24272a, roughness: 0.5, metalness: 0.2 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xb3b9bc, map: brushedSteel, roughness: 0.35, roughnessMap: brushedSteel, bumpMap: brushedSteel, bumpScale: 0.008, metalness: 0.85, vertexColors: true }),
    champagne: new THREE.MeshStandardMaterial({ color: 0xbfa77e, map: brushedSteel, roughness: 0.3, roughnessMap: brushedSteel, bumpMap: brushedSteel, bumpScale: 0.006, metalness: 0.92, emissive: 0x2a2010, emissiveIntensity: 0.3 }), // Paul 2026-11-18: the checkout stand, a light brushed champagne metal like a retail tablet stand
    stone: (() => {
      const mat = new THREE.MeshStandardMaterial({ color: COLORS.stone, roughness: 0.32 });
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = "varying vec3 vStoneWP;\n" + sh.vertexShader
          .replace("#include <project_vertex>", "#include <project_vertex>\nvStoneWP = (modelMatrix * vec4(transformed, 1.)).xyz;");
        sh.fragmentShader = "varying vec3 vStoneWP;\n" + sh.fragmentShader
          .replace("#include <color_fragment>", `#include <color_fragment>
            float _warp = sin(vStoneWP.x * 9.5 - vStoneWP.z * 7.8) * .65 + cos(vStoneWP.x * 18. + vStoneWP.z * 14.) * .28;
            float _v1 = 1. - smoothstep(.0, .14, abs(sin(vStoneWP.x * 6.2 + vStoneWP.z * 4.9 + _warp * 1.35)));
            float _v2 = 1. - smoothstep(.0, .18, abs(sin(vStoneWP.x * 11.4 - vStoneWP.z * 8.6 - _warp * .95)));
            float _cloud = .5 + .5 * sin(vStoneWP.x * 4.1 - vStoneWP.z * 3.6 + _warp * .7);
            vec3 _marble = mix(vec3(.91, .89, .865), vec3(1.), _cloud);
            _marble = mix(_marble, vec3(.66, .625, .59), clamp(_v1 * .62 + _v2 * .32, 0., .72));
            diffuseColor.rgb *= _marble;`);
      };
      mat.customProgramCacheKey = () => "room04-stone-marble-vein-v3";
      return mat;
    })(),
    trim: new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.7 }),
    chalk: new THREE.MeshStandardMaterial({ color: COLORS.chalk, roughness: 0.95 }),
    plant: new THREE.MeshStandardMaterial({ color: COLORS.plant, roughness: 0.9 }),
    white: new THREE.MeshStandardMaterial({ color: COLORS.robot, roughness: 0.55 }),
    terracotta: new THREE.MeshStandardMaterial({ color: COLORS.terracotta, roughness: 0.7 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xdfeaf0, roughness: 0.08, transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }),
    pane: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.04, transparent: true, opacity: 0.07, depthWrite: false }),
    street: fadingStreet(), streetFront: fadingStreet(),
  };
  Object.assign(materials, {
    ceramic: new THREE.MeshStandardMaterial({ color: 0xf5f1ea, roughness: 0.26 }),
    beans: new THREE.MeshStandardMaterial({ color: 0x3b2415, roughness: 0.55 }),
    croissant: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.7 }),
    muffin: new THREE.MeshStandardMaterial({ color: 0xb87a43, roughness: 0.8 }),
    muffinCup: new THREE.MeshStandardMaterial({ color: 0xe9e0d0, roughness: 0.9, side: THREE.DoubleSide }),
    cookie: new THREE.MeshStandardMaterial({ color: 0xc58b4b, roughness: 0.85 }),
    chip: new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.6 }),
    visor: new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.22, metalness: 0.15 }),
    // The Room 04 robots are a barista edition of the family: same egg, but a glossy clear-coated shell, dark metal joints and seams, a lit visor and ear modules.
    robotBody: (() => {
      const mat = new THREE.MeshPhysicalMaterial({ color: 0xf0eee8, roughness: .38, clearcoat: .68, clearcoatRoughness: .21 });
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = "varying float vRobotLY;\n" + sh.vertexShader
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRobotLY = position.y;");
        sh.fragmentShader = "varying float vRobotLY;\n" + sh.fragmentShader
          .replace("#include <color_fragment>", `#include <color_fragment>
            float _rGrad = smoothstep(0.05, 0.56, vRobotLY);
            diffuseColor.rgb *= mix(vec3(0.94, 0.92, 0.89), vec3(1.0, 0.995, 0.985), _rGrad);`)
          .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
            { float _rFres = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.8);
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.97, 0.92), _rFres * 0.16); }`);
      };
      mat.customProgramCacheKey = () => "room04-robot-shell-v1";
      return mat;
    })(),
    robotDark: new THREE.MeshStandardMaterial({ color: 0x24272c, roughness: 0.30, metalness: 0.70 }),
    robotGlow: new THREE.MeshBasicMaterial({ vertexColors: true }),
    scarf: new THREE.MeshPhysicalMaterial({ color: 0x66763f, roughness: 0.90, bumpMap: fabric.bump, bumpScale: 1.5, sheen: 0.55, sheenRoughness: 0.70, sheenColor: new THREE.Color(0xd5dab8) }),
    coffee: new THREE.MeshStandardMaterial({ color: 0x3b2418, roughness: 0.35 }),
    mugGlaze: new THREE.MeshStandardMaterial({ color: 0xb0533c, roughness: 0.30 }), // Room 03's brick-red glaze (the record-corner mug)
    warm: new THREE.MeshBasicMaterial({ color: 0xffe0aa }),
  });
  Object.assign(materials, {
    // The new lamps: one translucent glowing material coloured per part with vertex colours (leaves, globes, rings), and a woven bamboo one.
    lampGlow: (() => {
      const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.74, emissive: 0xffb866, emissiveIntensity: 0.12, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = "varying vec3 vLampWN;\nvarying vec3 vLampWP;\n" + sh.vertexShader
          .replace("#include <project_vertex>", "#include <project_vertex>\nvLampWN = normalize(mat3(modelMatrix) * objectNormal);\nvLampWP = (modelMatrix * vec4(transformed, 1.)).xyz;");
        sh.fragmentShader = "varying vec3 vLampWN;\nvarying vec3 vLampWP;\n" + sh.fragmentShader
          .replace("#include <color_fragment>", `#include <color_fragment>
            float _paperFibre = .93 + .07 * sin(vLampWP.y * 260. + vLampWP.x * 140. + vLampWP.z * 110.);
            float _topShade = smoothstep(-.15, .55, vLampWN.y);
            float _coreMask = step(.93, vColor.b);
            diffuseColor.rgb *= mix(mix(vec3(1., .96, .88), vec3(.78, .70, .58), _topShade) * _paperFibre, vec3(1.), _coreMask);`)
          .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
            float _under = smoothstep(.35, -.42, vLampWN.y);
            float _coreOrb = step(.93, vColor.b);
            float _paperWeave = .92 + .08 * sin(vLampWP.y * 260. + vLampWP.x * 140. + vLampWP.z * 110.);
            vec3 _tierTint = mix(vec3(.16, .10, .05), vec3(.86, .62, .34), _under);
            totalEmissiveRadiance *= mix(_tierTint * _paperWeave, vec3(1.12, .88, .58), _coreOrb);`);
      };
      mat.customProgramCacheKey = () => "room04-paper-ring-pendant-v2";
      return mat;
    })(),
    walnut: new THREE.MeshStandardMaterial({ color: 0x805338, roughness: .47, vertexColors: true }),
    floorShade: (() => {
      const linen = makeLinenShadeTexture();
      return new THREE.MeshStandardMaterial({ color: 0xf1e8d6, map: linen, emissiveMap: linen, roughness: .92,
        emissive: 0xffcf92, emissiveIntensity: .1, side: THREE.DoubleSide });
    })(),
    bamboo: new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, map: makeBambooTexture(), roughness: 0.8, emissive: 0xffa84e, emissiveIntensity: 0.12, side: THREE.DoubleSide }),
    pendantShade: new THREE.MeshStandardMaterial({ color: 0xd9bb82, roughness: 0.85, emissive: 0xffc77a, emissiveIntensity: 0, side: THREE.DoubleSide }),
    sconceGlow: (() => {
      const mat = new THREE.MeshStandardMaterial({ color: 0xf3e2c2, map: makeLinenShadeTexture(), roughness: 0.88, emissive: 0xffc77a, emissiveIntensity: 0, side: THREE.DoubleSide });
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = "varying vec3 vSconceWP;\nvarying vec3 vSconceWN;\n" + sh.vertexShader
          .replace("#include <project_vertex>", "#include <project_vertex>\nvSconceWP = (modelMatrix * vec4(transformed, 1.)).xyz;\nvSconceWN = normalize(mat3(modelMatrix) * objectNormal);");
        sh.fragmentShader = "varying vec3 vSconceWP;\nvarying vec3 vSconceWN;\n" + sh.fragmentShader
          .replace("#include <color_fragment>", `#include <color_fragment>
            float _sh = clamp((vSconceWP.y - 1.782) / .236, 0., 1.);
            float _hem = smoothstep(0., .12, _sh) * (1. - smoothstep(.88, 1., _sh));
            float _fold = mix(.76, 1.05, smoothstep(.22, .94, abs(vSconceWN.x)));
            diffuseColor.rgb *= mix(vec3(.84, .76, .66), vec3(1., .97, .92), _hem) * _fold;`)
          .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
            float _bh = clamp((vSconceWP.y - 1.782) / .236, 0., 1.);
            float _d = (_bh - .46) * 2.2;
            float _bulb = exp(-_d * _d);
            float _pleatGlow = mix(.66, 1.04, smoothstep(.22, .94, abs(vSconceWN.x)));
            float _slub = .95 + .05 * sin(vSconceWP.y * 300. + vSconceWP.z * 180.);
            vec3 _hue = mix(vec3(.44, .28, .15), vec3(.90, .73, .50), _bulb);
            totalEmissiveRadiance *= _hue * (.24 + .62 * _bulb) * _pleatGlow * _slub;`);
      };
      mat.customProgramCacheKey = () => "room04-linen-sconce-shade-v3";
      return mat;
    })(),
    leather: new THREE.MeshStandardMaterial({ color: 0xb5583a, roughness: 0.5 }),
    leatherBlack: new THREE.MeshStandardMaterial({ color: 0x1f2022, roughness: 0.6 }),
    kraft: new THREE.MeshStandardMaterial({ color: 0xc9a272, roughness: 0.85 }),
    lid: new THREE.MeshStandardMaterial({ color: 0xf1eee8, roughness: 0.6 }),
    tablet: new THREE.MeshStandardMaterial({ color: 0x1d2a33, roughness: 0.25, emissive: 0x9fc5d6, emissiveIntensity: 0.35 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe2bd74, roughness: 0.3, metalness: 0.78, emissive: 0x4d3812, emissiveIntensity: 0.7 }), // metalness 1 rendered black here (nothing but the small reflection map to light it), so a little diffuse stays
    paleOak: (() => {
      const mat = new THREE.MeshStandardMaterial({ color: 0xd8b886, roughness: 0.58 }); // Paul 2026-11-22: the pale, silky oak of the curved-back bar stools
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = "varying vec3 vPaleWP;\nvarying vec3 vPaleWN;\n" + sh.vertexShader
          .replace("#include <project_vertex>", "#include <project_vertex>\nvPaleWP = (modelMatrix * vec4(transformed, 1.)).xyz;\nvPaleWN = normalize(mat3(modelMatrix) * objectNormal);");
        sh.fragmentShader = "varying vec3 vPaleWP;\nvarying vec3 vPaleWN;\n" + sh.fragmentShader
          .replace("#include <color_fragment>", `#include <color_fragment>
            float _horiz = smoothstep(.35, .85, abs(vPaleWN.y));
            float _ring = mix(vPaleWP.x * 78. + vPaleWP.z * 78. + sin(vPaleWP.y * 16.) * 2.2, vPaleWP.x * 46. + sin(vPaleWP.z * 28.) * 1.8, _horiz);
            float _grain = .5 + .5 * sin(_ring + sin(_ring * .35) * 1.4);
            float _pore = .5 + .5 * sin(vPaleWP.y * 190. + vPaleWP.x * 160.);
            diffuseColor.rgb *= mix(.90, 1.06, _grain * .78 + _pore * .22);`);
      };
      mat.customProgramCacheKey = () => "room04-pale-oak-grain-v1";
      return mat;
    })(),
    cane: new THREE.MeshStandardMaterial({ color: 0xcaa66b, roughness: 0.85, bumpMap: makeCaneBumpTexture(), bumpScale: 0.018 }),
    bentwood: new THREE.MeshStandardMaterial({ color: 0x9a6a3a, roughness: 0.55 }),
    loungeSeat: new THREE.MeshPhysicalMaterial({ color: LOOK_GROUPS.lounge[DEFAULT_LOOK.lounge][0], vertexColors: true, roughness: 0.54, metalness: 0.015, clearcoat: 0.14, clearcoatRoughness: 0.56, map: leather.map, bumpMap: leather.bump, bumpScale: 0.22, sheen: 0.08, sheenRoughness: 0.65, sheenColor: new THREE.Color(0xf6c2b0) }),
    // Paul 2026-12-15 (the poufs read as paper tubes up close): the poufs' own cloth, the bench's weave and bump with a fixed colour (the bench follows the look, the poufs keep their mustard and oxblood).
    loungePouf: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.93, map: fabric.map, bumpMap: fabric.bump, bumpScale: 2.4, sheen: 0.55, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xf1e2cb) }),
    loungeAccent: new THREE.MeshPhysicalMaterial({ color: LOOK_GROUPS.lounge[DEFAULT_LOOK.lounge][1], roughness: 0.92, map: fabric.map, bumpMap: fabric.bump, bumpScale: 3, sheen: 0.65, sheenRoughness: 0.65, sheenColor: new THREE.Color(0xf1e2cb) }),
    loungePillow: new THREE.MeshPhysicalMaterial({ color: LOOK_GROUPS.lounge[DEFAULT_LOOK.lounge][2], vertexColors: true, roughness: 0.94, map: fabric.map, bumpMap: fabric.bump, bumpScale: 2.2, sheen: 0.4 }),
    loungeThrow: new THREE.MeshStandardMaterial({ color: LOOK_GROUPS.lounge[DEFAULT_LOOK.lounge][3], roughness: 0.97, map: fabric.map, bumpMap: fabric.bump, bumpScale: 1.8 }),
    matWeave: new THREE.MeshStandardMaterial({ color: 0x756b60, roughness: 0.97, bumpMap: makeMatRibTexture(), bumpScale: 9 }),
    loungeDetail: (() => {
      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.87 });
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = "varying vec3 vDetailVN;\n" + sh.vertexShader
          .replace("#include <project_vertex>", "#include <project_vertex>\nvDetailVN = normalize(normalMatrix * objectNormal);");
        sh.fragmentShader = "varying vec3 vDetailVN;\n" + sh.fragmentShader
          .replace("#include <color_fragment>", `#include <color_fragment>
            float _isBottle = step(vColor.r, .05) * step(vColor.r * 2.2, vColor.g) * step(vColor.b, vColor.g) * step(vColor.r * 1.35, vColor.b) * step(vColor.b * 1.55, vColor.g) * step(vColor.g, .20);
            float _fres = pow(1. - clamp(abs(dot(normalize(vDetailVN), normalize(vViewPosition))), 0., 1.), 2.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * mix(.76, 1.48, _fres), _isBottle);`)
          .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
            float _bottleMetalMask = step(vColor.r, .05) * step(vColor.r * 2.2, vColor.g) * step(vColor.b, vColor.g) * step(vColor.r * 1.35, vColor.b) * step(vColor.b * 1.55, vColor.g) * step(vColor.g, .20);
            metalnessFactor = mix(metalnessFactor, .14, _bottleMetalMask);
            roughnessFactor = mix(roughnessFactor, .08, _bottleMetalMask);`)
          .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
            float _bottleRimMask = step(vColor.r, .05) * step(vColor.r * 2.2, vColor.g) * step(vColor.b, vColor.g) * step(vColor.r * 1.35, vColor.b) * step(vColor.b * 1.55, vColor.g) * step(vColor.g, .20);
            vec3 _bN = normalize(vDetailVN);
            vec3 _bV = normalize(vViewPosition);
            float _bFres = pow(1. - clamp(abs(dot(_bN, _bV)), 0., 1.), 2.2);
            float _bSpec = pow(max(dot(reflect(-_bV, _bN), normalize(vec3(-.55, .45, .7))), 0.), 24.);
            totalEmissiveRadiance += _bottleRimMask * (vec3(.24, .46, .34) * _bFres * .55 + vec3(.88, .96, .92) * _bSpec * .42);`);
      };
      mat.customProgramCacheKey = () => "room04-lounge-detail-bottle-glass-v2";
      return mat;
    })(),
    paper: new THREE.MeshStandardMaterial({ color: 0xf6f0e2, roughness: 0.9 }),
    cover: new THREE.MeshStandardMaterial({ color: 0x5c4630, roughness: 0.8 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x5f8a45, roughness: 0.78, side: THREE.DoubleSide }),
    leafDark: new THREE.MeshStandardMaterial({ color: 0x3f6a33, roughness: 0.8, side: THREE.DoubleSide }),
    bloom: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, side: THREE.DoubleSide }),
    soil: new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 1 }),
    pot: (() => {
      const mat = new THREE.MeshStandardMaterial({ color: 0xf0ebe1, roughness: 0.44 });
      mat.onBeforeCompile = (sh) => {
        sh.vertexShader = "varying vec3 vPotWP;\n" + sh.vertexShader
          .replace("#include <project_vertex>", "#include <project_vertex>\nvPotWP = (modelMatrix * vec4(transformed, 1.)).xyz;");
        sh.fragmentShader = "varying vec3 vPotWP;\n" + sh.fragmentShader
          .replace("#include <color_fragment>", `#include <color_fragment>
            float _wheel = .975 + .025 * sin(vPotWP.y * 145.);
            float _speck = smoothstep(.78, .96, sin(vPotWP.x * 310. + vPotWP.y * 190.) * cos(vPotWP.z * 290. - vPotWP.y * 230.));
            float _base = mix(.86, 1.03, smoothstep(.02, .44, vPotWP.y));
            diffuseColor.rgb *= _wheel * _base * mix(1., .84, _speck * .45);`);
      };
      mat.customProgramCacheKey = () => "room04-stoneware-pot-v1";
      return mat;
    })(),
    iron: new THREE.MeshStandardMaterial({ color: 0x25272a, roughness: 0.5, metalness: 0.35 }),
    water: new THREE.MeshStandardMaterial({ color: 0xcfe0e4, roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false }),
  });
  materials.menuA = new THREE.MeshStandardMaterial({ color: 0x2c302f, roughness: 0.96 });
  materials.menuB = new THREE.MeshStandardMaterial({ color: 0x2c302f, roughness: 0.96 });
  materials.ceiling.bumpMap = materials.ceiling.map;
  materials.ceiling.map.repeat.set(1, (ROOM.depth + 1.2) / (8 * 0.14)); // eight boards of 14 cm per tile
  // Brick: the painted tile covers about 2.2 x 1.1 m. The height map (bright brick face, dark joint) is the relief the low sun rakes across.
  const redBrick = {}, woodFloor = {}; // the first (default) textures, kept so a look can come back to them
  paint("room04-brick-red-v1.webp", { repeat: [ROOM.width / 2.2, ROOM.height / 1.1], then: (t) => { redBrick.map = t; materials.brick.map = t; materials.brick.color.set(0xffffff); materials.brick.needsUpdate = true; } });
  paint("room04-brick-red-height-v1.webp", { srgb: false, repeat: [ROOM.width / 2.2, ROOM.height / 1.1], then: (t) => { redBrick.bump = t; materials.brick.bumpMap = t; materials.brick.bumpScale = 20; materials.brick.needsUpdate = true; } });
  // Paul (2026-11-14): the default floor is the herringbone, which none of Rooms 01 to 03 has. The plain grey-brown boards stay as the tinted wood options and load only when picked.
  paint("room04-floor-herringbone.webp", { repeat: [ROOM.width / 1.2, (ROOM.depth + 1.2) / 1.2], then: (t) => { woodFloor.map = t; materials.floor.map = t; materials.floor.color.set(0xffffff); materials.floor.needsUpdate = true; } });
  paint("room04-window-xintiandi-golden-v1.webp", { repeat: [1, 1], then: (t) => { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.userData.file = "room04-window-xintiandi-golden-v1.webp"; materials.street.userData.dry = t; if (typeof applyLive === "function") { applyStreet(currentMood); applyLive(); } } });
  // The front wall is behind the opening camera. Request its first image after the first scene render.
  setTimeout(() => paint("room04-street-corner-golden-v1.webp", { repeat: [1, 1], then: (t) => { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.userData.file = "room04-street-corner-golden-v1.webp"; materials.streetFront.userData.dry = t; if (typeof applyLive === "function") { applyStreet(currentMood); applyLive(); } } }), 0);

  paint("room04-oak-panel-v1.webp", { then: (t) => { materials.oak.map = t; materials.oak.color.set(0xffffff); materials.oak.needsUpdate = true; materials.oakDeep.map = t; materials.oakDeep.color.set(0xe0bd90); materials.oakDeep.needsUpdate = true; } });
  paint("room04-counter-stone-v1.webp", { then: (t) => { materials.stone.map = t; materials.stone.bumpMap = t; materials.stone.bumpScale = 0.006; materials.stone.needsUpdate = true; } });
  paint("room04-menu-board-a-v1.webp", { then: (t) => { materials.menuA.map = chalkMenuTexture(t.image, PROVISIONAL_MENUS.coffee); materials.menuA.color.set(0xffffff); materials.menuA.needsUpdate = true; } });
  paint("room04-menu-board-b-v1.webp", { then: (t) => { materials.menuB.map = chalkMenuTexture(t.image, PROVISIONAL_MENUS.other); materials.menuB.color.set(0xffffff); materials.menuB.needsUpdate = true; } });

  // Soft reflections (the Room 03 recipe): a tiny made-up room (pale ceiling, warm floor, one bright window panel) baked into an environment map and
  // given ONLY to the metals, glass and stone. scene.environment stays unset so walls, wood and brick keep their exact lighting.
  const reflectionEnv = (() => {
    const room = new THREE.Scene();
    const cv = document.createElement("canvas"); cv.width = 8; cv.height = 256;
    const ctx = cv.getContext("2d"), g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#fbf6ec"); g.addColorStop(0.5, "#d8d0c0"); g.addColorStop(1, "#a88c6a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 8, 256);
    const gradient = new THREE.CanvasTexture(cv); gradient.colorSpace = THREE.SRGBColorSpace;
    room.add(new THREE.Mesh(new THREE.BoxGeometry(8, 5, 8), new THREE.MeshBasicMaterial({ map: gradient, side: THREE.BackSide })));
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    panel.position.set(-3.9, 0.4, 0); panel.rotation.y = Math.PI / 2; room.add(panel); // the street window, on the left like the real one
    const pmrem = new THREE.PMREMGenerator(renderer);
    const texture = pmrem.fromScene(room, 0.04).texture; pmrem.dispose();
    return texture;
  })();
  // The robots' faces (Paul, 2026-11-15: the bar eyes looked stiff). The eyes and smile are drawn on the visor's own texture, so a face costs no extra mesh: warm cream eyes with a
  // soft glow, a small smile, a slow blink and an occasional sideways glance. Closing and series night make them sleepy; while the record plays they smile with happy arcs.
  const FACE_W = 512, FACE_H = 220, FACE_INK = "#fff4d6", FACE_GLOW = "#ffc16a";
  const faceCanvas = document.createElement("canvas"); faceCanvas.width = FACE_W; faceCanvas.height = FACE_H;
  const faceCtx = faceCanvas.getContext("2d");
  const faceTexture = new THREE.CanvasTexture(faceCanvas); faceTexture.colorSpace = THREE.SRGBColorSpace;
  let loungeCompanionRef = null;
  const drawFace = (state, blink, gaze) => {
    const g = faceCtx, cy = 96, gx = gaze * 7;
    g.clearRect(0, 0, FACE_W, FACE_H);
    const bg = g.createLinearGradient(0, 0, 0, FACE_H);
    bg.addColorStop(0, "#141d26"); bg.addColorStop(0.55, "#070b10"); bg.addColorStop(1, "#04060a");
    g.fillStyle = bg; g.fillRect(0, 0, FACE_W, FACE_H);
    g.save(); g.lineCap = "round";
    // Subtle rosy cheeks beneath outer eye edges
    for (const sx of [-1, 1]) {
      const cx = FACE_W / 2 + sx * 116 + gx * 0.6;
      g.fillStyle = state === "sleepy" ? "rgba(140, 78, 72, 0.42)" : "rgba(236, 138, 114, 0.62)";
      g.beginPath(); g.ellipse(cx, cy + 44, 26, 11, 0, 0, Math.PI * 2); g.fill();
    }
    // Eyes
    g.shadowColor = FACE_GLOW; g.shadowBlur = 18; g.strokeStyle = FACE_INK; g.fillStyle = FACE_INK;
    for (const sx of [-1, 1]) {
      const x = FACE_W / 2 + sx * 68 + gx;
      if (blink && state !== "happy") {
        g.lineWidth = 8; g.beginPath(); g.moveTo(x - 19, cy + 4); g.lineTo(x + 19, cy + 4); g.stroke();
      } else if (state === "happy") {
        g.lineWidth = 11; g.beginPath(); g.arc(x, cy + 16, 23, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
      } else if (state === "sleepy") {
        g.lineWidth = 9; g.beginPath(); g.arc(x, cy - 2, 20, Math.PI * 0.16, Math.PI * 0.84); g.stroke();
      } else {
        g.fillStyle = "#e39946"; g.beginPath(); g.ellipse(x, cy, 22, 30, 0, 0, Math.PI * 2); g.fill();
        g.shadowBlur = 0;
        const iris = g.createLinearGradient(x, cy - 26, x, cy + 25);
        iris.addColorStop(0, "#936234"); iris.addColorStop(.52, "#ffbc55"); iris.addColorStop(1, "#fff4ce");
        g.fillStyle = iris; g.beginPath(); g.ellipse(x, cy, 18, 26, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x - 6, cy - 12, 7, 8, -.2, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(x + 8, cy + 5, 3, 0, Math.PI * 2); g.fill();
        g.shadowBlur = 18;
      }
    }
    // Smile
    g.shadowBlur = 10; g.strokeStyle = FACE_INK; g.lineWidth = state === "happy" ? 10 : 8; g.beginPath();
    if (state === "happy") g.arc(FACE_W / 2 + gx * 0.4, 134, 34, Math.PI * 0.12, Math.PI * 0.88);
    else if (state === "sleepy") g.arc(FACE_W / 2 + gx * 0.4, 152, 16, Math.PI * 0.18, Math.PI * 0.82);
    else g.arc(FACE_W / 2 + gx * 0.4, 140, 25, Math.PI * 0.16, Math.PI * 0.84);
    g.stroke();
    // Mood corner glyph (upper right)
    g.shadowBlur = 8;
    if (state === "rain") {
      g.fillStyle = "#9ed8f0"; g.shadowColor = "#7ec4e8";
      g.beginPath(); g.moveTo(414, 38); g.quadraticCurveTo(428, 60, 414, 72); g.quadraticCurveTo(400, 60, 414, 38); g.fill();
    } else if (state === "sleepy") {
      g.fillStyle = "#ffd99a"; g.shadowColor = "#ffc16a";
      g.font = "600 28px sans-serif"; g.fillText("zZ", 392, 68);
      g.beginPath(); g.arc(444, 52, 12, 0.35, Math.PI * 1.65); g.arc(450, 49, 10, Math.PI * 1.55, 0.45, true); g.fill();
    } else if (state === "happy") {
      g.fillStyle = "#ffe296"; g.shadowColor = "#ffc16a";
      g.font = "700 42px sans-serif"; g.fillText("♪", 408, 72);
    }
    g.restore(); faceTexture.needsUpdate = true;
  };
  drawFace("default", false, 0);
  materials.robotVisor = new THREE.MeshStandardMaterial({
    color: 0x091826, roughness: .23, metalness: .18, emissive: 0xffffff, emissiveMap: faceTexture, emissiveIntensity: 1,
  });
  materials.robotVisor.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
      vec3 ray = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
      float strip = 1. - smoothstep(.02, .16, abs(ray.y - .89));
      float rim = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.);
      outgoingLight += vec3(.28, .44, .6) * (.22 * strip + .37 * rim);
      #include <opaque_fragment>`);
  };
  materials.robotVisor.customProgramCacheKey = () => "room04-visor-v2";
  const robotFace = (() => {
    let mood = "default", music = false, blink = false, gaze = 0, timer = 0, live = false;
    const state = () => (music ? "happy" : mood);
    const refresh = () => {
      const s = state();
      drawFace(s, blink, gaze);
      if (!companionHappyTimer) loungeCompanionRef?.userData.setFace?.(s);
      if (live) renderAmbient();
    };
    const schedule = () => {
      clearTimeout(timer); if (!live || reducedMotion()) return;
      timer = setTimeout(() => { if (document.hidden || performance.now() - lastActive > 30000) schedule(); else blinkOnce(); }, 2600 + Math.random() * 3400);
    };
    const blinkOnce = () => {
      blink = true; gaze = Math.random() < 0.4 ? (Math.random() < 0.5 ? -1 : 1) : 0; refresh();
      setTimeout(() => { blink = false; refresh(); schedule(); }, 140);
    };
    return {
      start: () => { live = true; schedule(); },
      setMood: (name) => {
        const next = name === "closing" || name === "series" ? "sleepy" : name === "rain" ? "rain" : "default";
        if (next !== mood) { mood = next; refresh(); }
      },
      setMusic: (on) => { if (on !== music) { music = on; refresh(); } },
      poke: () => { if (live && !reducedMotion() && !blink) blinkOnce(); },
      state: () => ({ state: state(), blink, gaze }),
    };
  })();
  // A clear view through both faces, with stronger reflections at grazing angles.
  materials.caseGlass = materials.glass.clone();
  materials.caseGlass.forceSinglePass = true;
  materials.caseGlass.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
      float grazing = 1. - clamp(abs(dot(normal, normalize(vViewPosition))), 0., 1.);
      // A soft ceiling strip sweeps across the bend as the viewer moves.
      vec3 ray = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
      float strip = 1. - smoothstep(.02, .15, abs(ray.y - .83));
      outgoingLight += vec3(.52, .46, .37) * strip;
      diffuseColor.a = .075 + .34 * grazing * grazing + .09 * strip;
      #include <opaque_fragment>`);
  };
  const reflectiveBase = { floor: 0.42, oak: 0.16, /* a waxed floor and oiled oak catch a little of the room */ caseGlass: 1.45, robotBody: 0.7, robotDark: 0.9, gold: 1.9, ceramic: 0.5, pot: 0.42, visor: 1.2, robotVisor: 1.2, steel: 1.65, champagne: 1.7, glass: 1.6, pane: 1.6, stone: 0.62, frame: 0.5, black: 0.32, iron: 0.55 };
  for (const [key, intensity] of Object.entries(reflectiveBase)) { materials[key].envMap = reflectionEnv; materials[key].envMapIntensity = intensity; }
  // The Lounge wall as a feature wall (Paul, 2026-11-16: a designer's hand): the same plaster and the same look as the other walls, one step deeper and warmer (multiplied by a clay tint), so the
  // olive wainscot, the oak rail and the pictures sit against a colour instead of a flat grey-white. A wallpaper look shows as it is on every wall.
  // The armchair has its own fabric (Paul, 2026-11-16: sofa and chair melted together): the pillows stay mustard, the banquette burgundy, the armchair a cool petrol blue-green.
  // The walnut-framed club chair is saddle leather, independent of the sofa's soft oxblood finish.
  // Restrained satin sheen and a little more grain make it read as tailored hide, not another Chesterfield seat.
  materials.loungeChair = materials.loungeSeat.clone();
  materials.loungeChair.color.setHex(LOOK_GROUPS.lounge[DEFAULT_LOOK.lounge][4]);
  materials.loungeChair.roughness = 0.44; materials.loungeChair.clearcoat = 0.20;
  materials.loungeChair.clearcoatRoughness = 0.48; materials.loungeChair.bumpScale = 0.43;
  // Softer pull-up finish on the sofa only. Keep the club chair's separate satin dressing.
  Object.assign(materials.loungeSeat, { roughness: .63, metalness: 0, clearcoat: .055, clearcoatRoughness: .72, bumpScale: .16 });
  const CLAY_TINT = new THREE.Color(0xeddcc3);
  materials.wallFeature = materials.wall.clone(); materials.wallFeature.color.copy(materials.wall.color).multiply(CLAY_TINT);

  const add = (name, geometry, material, x, y, z, { cast = true, receive = true } = {}) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name; mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = receive;
    scene.add(mesh); return mesh;
  };
  const box = (name, material, [x0, x1], [y0, y1], [z0, z1], options) => {
    if (material !== materials.wall && material !== materials.wallFeature) return add(name, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), material, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, options);
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); worldUVs(g, 1);
    return add(name, g, material, 0, 0, 0, options);
  };

  // ---------- shell ----------
  const LEFT_WALL = 0.22; // thick enough to give the window a real reveal (the glass sits 11 cm inside the opening)
  const floorMesh = box("floor", materials.floor, [X0, X1], [-0.05, 0], [BACK, FRONT + 1.2], { cast: false });
  box("ceiling", materials.ceiling, [X0, X1], [ROOM.height, ROOM.height + 0.05], [BACK, FRONT + 1.2], { receive: false });
  box("brick-wall", materials.brick, [X0, X1], [0, ROOM.height], [BACK - 0.1, BACK]);
  box("right-wall", materials.wallFeature, [X1, X1 + 0.1], [0, ROOM.height], [BACK, FRONT + 1.2]);
  // The left wall is four pieces around the window opening, so the sun really comes through the hole and the wall shades the rest.
  { // the left wall around the street window: four boxes of the same plaster, drawn as one mesh (the mesh diet, 2026-11-16)
    const pieces = [[[0, WINDOW.y0], [BACK, FRONT + 1.2]], [[WINDOW.y1, ROOM.height], [BACK, FRONT + 1.2]], [[WINDOW.y0, WINDOW.y1], [BACK, WINDOW.z0]], [[WINDOW.y0, WINDOW.y1], [WINDOW.z1, FRONT + 1.2]]].map(([[y0, y1], [z0, z1]]) => {
      const g = new THREE.BoxGeometry(LEFT_WALL, y1 - y0, z1 - z0).translate(X0 - LEFT_WALL / 2, (y0 + y1) / 2, (z0 + z1) / 2); worldUVs(g, 1); return g;
    });
    add("left-wall", mergeGeometries(pieces), materials.wall, 0, 0, 0);
  }
  // The rain layer's material and mesh (the mesh is built with the front window below); live.rainGlass (0 to 1) fades it with the mood.
  const rainDrift = { drops: null, trails: null, step: null, state: null }; // a few drops that now and then run down the two big panes (built with the rain layer below, moved by the ambient tick)
  const rainGlass = { mesh: null, material: new THREE.MeshBasicMaterial({ map: makeRainGlassTexture(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }) }; // unlit: the drops catch the sky outside, not the lamps inside
  // Black steel glazing: an outer frame, two uprights and one rail, 5 cm wide and 6 cm deep, set at the glass plane inside the reveal.
  const wz = WINDOW.z1 - WINDOW.z0, wy = WINDOW.y1 - WINDOW.y0, GLASS_X = X0 - 0.11, bar = 0.05, barDepth = 0.06;
  const bars = [];
  const addBar = (x0, x1, y0, y1, z0, z1) => bars.push(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  for (const z of [WINDOW.z0 + bar / 2, WINDOW.z0 + wz / 3, WINDOW.z0 + wz * 2 / 3, WINDOW.z1 - bar / 2]) addBar(GLASS_X - barDepth / 2, GLASS_X + barDepth / 2, WINDOW.y0, WINDOW.y1, z - bar / 2, z + bar / 2);
  for (const y of [WINDOW.y0 + bar / 2, WINDOW.y0 + wy / 2, WINDOW.y1 - bar / 2]) addBar(GLASS_X - barDepth / 2, GLASS_X + barDepth / 2, y - bar / 2, y + bar / 2, WINDOW.z0, WINDOW.z1);
  add("window-frame", mergeGeometries(bars), materials.frame, 0, 0, 0); // one mesh for all seven bars
  add("window-glass", new THREE.PlaneGeometry(wz, wy), materials.pane, GLASS_X, (WINDOW.y0 + WINDOW.y1) / 2, (WINDOW.z0 + WINDOW.z1) / 2, { cast: false, receive: false }).rotation.y = Math.PI / 2;
  // An oak sill that sticks 7 cm into the room, and a thin apron under it, so the window reads as built into a thick wall.
  box("window-sill", materials.oak, [X0 - 0.11, X0 + 0.07], [WINDOW.y0 - 0.035, WINDOW.y0 + 0.005], [WINDOW.z0 - 0.06, WINDOW.z1 + 0.06]);
  // The painted street (Codex card 45) hangs 1.35 m outside the wall: far enough to read as a street, near enough to fill the opening from where the visitor stands.
  const streetW = 4.5, streetH = streetW / 1.5;
  const street = add("window-street-view", new THREE.PlaneGeometry(streetW, streetH), materials.street, X0 - 1.35, (WINDOW.y0 + WINDOW.y1) / 2 + 0.05, (WINDOW.z0 + WINDOW.z1) / 2, { cast: false, receive: false });
  street.rotation.y = Math.PI / 2; // faces +x, into the room
  // Window coverings (Paul 2026-11-21: a big street window with no covering is not believable in sun, and at night it would be closed). Paul 2026-11-22: the curtain panels cut through the plant's leaves and
  // hid the "Christ is the Head of this House" plaque, so there is no curtain, rod or cloth any more: both big windows carry a linen ROLLER BLIND, rolled up nearly to the head (it hangs 16 cm over
  // the glass on the street window, 20 cm on the front window), with a rolled head tube on two black brackets, a smooth taut panel with a faint weave in the colour, a slim oak hem bar and a small
  // pull cord. Flat, so it cannot cut through anything; the two windows share the build (`rollerBlind`).
  const rollerBlind = (name, mapPos, { c0, c1, headY, hemY, wallGap }) => {
    const W = c1 - c0, ROWS = 8, COLS = 28, pos = [], cols = [], idx = [], tint = new THREE.Color();
    for (let r = 0; r <= ROWS; r++) {
      const y = headY - (r / ROWS) * (headY - hemY);
      for (let c = 0; c <= COLS; c++) {
        pos.push(...mapPos(c0 + (c / COLS) * W, y, wallGap));
        tint.set(0xeae0ca).multiplyScalar(0.93 + 0.05 * Math.sin(c * 3.1) + 0.04 * Math.sin(r * 1.3 + c * 0.4));
        cols.push(tint.r, tint.g, tint.b);
        if (r && c) { const i = r * (COLS + 1) + c; idx.push(i, i - 1, i - COLS - 2, i, i - COLS - 2, i - COLS - 1); }
      }
    }
    const panel = new THREE.BufferGeometry(); panel.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); panel.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); panel.setIndex(idx); panel.computeVertexNormals();
    const tinted = (g, hex) => { const q = g.index ? g : g, c = new THREE.Color(hex), n = q.attributes.position.count, a2 = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a2, i * 3); q.setAttribute("color", new THREE.Float32BufferAttribute(a2, 3)); q.deleteAttribute("uv"); return q; };
    const tube = new THREE.CylinderGeometry(0.04, 0.04, W, 24).rotateX(Math.PI / 2), tp = tube.attributes.position;
    for (let i = 0; i < tp.count; i++) { const q = mapPos(c0 + tp.getZ(i) + W / 2, headY + tp.getY(i), wallGap - 0.012 + tp.getX(i)); tp.setXYZ(i, ...q); }
    const hem = new THREE.BoxGeometry(1, 1, 1), hp = hem.attributes.position;
    for (let i = 0; i < hp.count; i++) { const q = mapPos(c0 + (hp.getZ(i) + 0.5) * W, hemY - 0.013 + hp.getY(i) * 0.026, wallGap + hp.getX(i) * 0.02); hp.setXYZ(i, ...q); }
    const cord = new THREE.CylinderGeometry(0.003, 0.003, 0.34, 6), cp = cord.attributes.position;
    for (let i = 0; i < cp.count; i++) { const q = mapPos(c0 + W - 0.06 + cp.getZ(i), hemY - 0.17 + cp.getY(i), wallGap + 0.016 + cp.getX(i)); cp.setXYZ(i, ...q); }
    const tassel = new THREE.SphereGeometry(0.012, 8, 6), sp = tassel.attributes.position;
    for (let i = 0; i < sp.count; i++) { const q = mapPos(c0 + W - 0.06 + sp.getZ(i), hemY - 0.35 + sp.getY(i) * 1.5, wallGap + 0.016 + sp.getX(i)); sp.setXYZ(i, ...q); }
    add(name, mergeGeometries([panel, tinted(tube, 0xe0d3b8), tinted(hem, 0xb98a52), tinted(cord, 0xb89b6a), tinted(tassel, 0xb89b6a)], false), new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xffffff, roughness: 0.92, side: THREE.DoubleSide }), 0, 0, 0, { cast: true, receive: true });
    const brackets = [c0 + 0.04, c1 - 0.04].map((cc) => { const g = new THREE.BoxGeometry(0.05, 0.07, 0.016), gp = g.attributes.position; for (let i = 0; i < gp.count; i++) { const q = mapPos(cc + gp.getZ(i), headY + gp.getY(i), wallGap - 0.03 + gp.getX(i)); gp.setXYZ(i, ...q); } const t = g.toNonIndexed(); t.deleteAttribute("uv"); return t; });
    add(`${name}-brackets`, mergeGeometries(brackets, false), new THREE.MeshStandardMaterial({ color: 0x24211d, roughness: 0.5, metalness: 0.4 }), 0, 0, 0, { cast: false, receive: true });
  };
  // the street window (left wall, looking out along -x): across = z, the blind sits 5 mm off the wall plane
  rollerBlind("window-roller-blind", (across, y, off) => [X0 + off, y, across], { c0: WINDOW.z0 - 0.06, c1: WINDOW.z1 + 0.06, headY: 2.62, hemY: WINDOW.y1 - 0.16, wallGap: 0.07 });
  // Skirting: 11 cm high and 2 cm thick on the side walls and the two exposed ends of the brick wall, merged into one mesh.
  const skirting = [], skirtH = 0.11, skirtT = 0.02;
  const addSkirt = (x0, x1, z0, z1) => skirting.push(new THREE.BoxGeometry(x1 - x0, skirtH, z1 - z0).translate((x0 + x1) / 2, skirtH / 2, (z0 + z1) / 2));
  addSkirt(X0, X0 + skirtT, BACK, FRONT + 1.2); addSkirt(X1 - skirtT, X1, BACK, FRONT + 1.2);
  addSkirt(X0, BACK_BAR.x0, BACK, BACK + skirtT); addSkirt(BACK_BAR.x1, X1, BACK, BACK + skirtT);
  { const [ax0, ax1, ay0, ay1, az0, az1] = [X0, X0 + 0.02, WINDOW.y0 - 0.14, WINDOW.y0 - 0.035, WINDOW.z0 - 0.02, WINDOW.z1 + 0.02]; // the apron under the window sill is the same white trim: one mesh with the skirting (the mesh diet)
    skirting.push(new THREE.BoxGeometry(ax1 - ax0, ay1 - ay0, az1 - az0).translate((ax0 + ax1) / 2, (ay0 + ay1) / 2, (az0 + az1) / 2)); }
  add("skirting", mergeGeometries(skirting), materials.trim, 0, 0, 0);

  // ---------- counter and back bar (section 2) ----------
  // Every part below is real-sized geometry in world coordinates, collected per material and merged, so the whole section costs a handful of draw calls.
  const parts = new Map();
  let partShift = 0; // z shift applied to everything built while it is set (things standing on the curved counter)
  const auditEntries = [];
  const registerSupport = (name, kind, data) => auditEntries.push({ name, kind, ...data });
  const chesterfieldFit = { seats: [], buttons: [], feet: [], armLimits: [] };
  const loungeRug = { x: 2.25, y: .012, z: 1.48, width: 1.6, depth: 2.4 };
  let windowPastryFit = null;
  let loungePlantFit = null;
  let loungeBackpackFit, radarBowlFit, radarFlaskFit;
  // Keep the espresso shell and every other steel part in their existing batches. White preserves all stock steel, including the clock.
  const steelVertexTint = (g, tone = 1) => {
    const linear = new THREE.Color().setRGB(tone, tone, tone, THREE.SRGBColorSpace).r;
    g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(linear), 3));
    return g;
  };
  const part = (key, geometry, { tile = 0.9, grain = "y", steelTint = 1 } = {}) => {
    const g = indexed(geometry);
    if (key === "steel") steelVertexTint(g, steelTint);
    if (partShift) g.translate(0, 0, partShift);
    if (key === "loungeSeat") {
      // A continuous hide across the pleats. Dominant-axis projection flips at each steep fold.
      const p = g.attributes.position, uv = new THREE.BufferAttribute(new Float32Array(p.count * 2), 2);
      g.setAttribute("uv", uv);
      for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getZ(i) + .36 * p.getX(i)) / .42, (p.getY(i) + .73 * p.getX(i)) / .42);
    } else worldUVs(g, tile, grain);
    if (!parts.has(key)) parts.set(key, []);
    parts.get(key).push(g);
    return g;
  };
  const slab = (key, [x0, x1], [y0, y1], [z0, z1], options) => part(key, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), options);
  let beansMesh = null; // the grinder's beans (an instanced mesh), counted by the tests
  let posMood = null; // switches the checkout screen between its order face, the morning greeting and the closing goodbye
  let posSync = null; // redraws the checkout screen when the minute changes, so it always shows the wall clock's time
  const noCast = new Set(["matWeave", "leaf", "leafDark", "bloom", "soil", "water", "paper", "cover", "glass", "caseGlass", "muffinCup", "muffin", "croissant", "cookie", "chip", "beans", "coffee", "warm", "eyes", "cane", "windowCane", "kraft", "lid", "tablet", "gold", "pendantShade", "sconceGlow"]);
  const flush = (prefix) => { for (const [key, list] of parts) add(`${prefix}-${key}`, mergeGeometries(list), materials[key], 0, 0, 0, { cast: !noCast.has(key) }); parts.clear(); };

  // Card 57: shared real-sized cup forms. Every component joins the existing material batches at flush().
  const ceramicCup = ({ x, y, z, scale = 1, saucer = true, spoon = saucer, coffee = false, latte = false, material = "ceramic", detail = "close", service = false, yaw = 0, tint = null }) => {
    const s = scale, small = detail === "small", points = [[0, 0.002], [0.021, 0.002], [0.024, 0.004], [0.025, 0.008], [0.031, 0.051], [0.0325, 0.054], [0.034, 0.054], [0.034, 0.051], [0.029, 0.05], [0.023, 0.012], [0.019, 0.008], [0, 0.008]];
    const emitBody = (geo) => tint != null ? part("loungeDetail", colorize(geo, tint), { tile: 1 }) : part(material, geo, { tile: 1 });
    // The counter set has a tulip bowl, recessed foot ring, and integrated rolled lip nested in a sculpted saucer well.
    const profile = service ? [[0, 0.0025], [0.017, 0.0025], [0.0185, 0.0005], [0.0215, 0.0005], [0.023, 0.003], [0.0235, 0.007], [0.0278, 0.0135], [0.032, 0.024], [0.0352, 0.036], [0.037, 0.048], [0.0375, 0.0535], [0.0368, 0.0562], [0.0352, 0.0572], [0.0335, 0.056], [0.033, 0.051], [0.0318, 0.040], [0.0292, 0.028], [0.0245, 0.018], [0.0185, 0.013], [0, 0.012]] : points;
    const base = y + (saucer ? (service ? 0.010 : 0.009) * s : 0);
    const segs = small ? 12 : (service ? 36 : 24);
    if (saucer) {
      const dish = service
        ? [[0, 0.002], [0.024, 0.002], [0.026, 0], [0.030, 0], [0.033, 0.0025], [0.047, 0.006], [0.0575, 0.0115], [0.0635, 0.0158], [0.0626, 0.0176], [0.0598, 0.0172], [0.050, 0.0124], [0.035, 0.009], [0.027, 0.0085], [0.024, 0.0105], [0, 0.0105]]
        : [[0, 0.002], [0.026, 0.002], [0.033, 0.006], [0.049, 0.005], [0.059, 0.009], [0.0625, 0.011], [0.0625, 0.014], [0.058, 0.012], [0.048, 0.008], [0.031, 0.010], [0, 0.010]];
      const plate = new THREE.LatheGeometry(dish.map(([r, h]) => new THREE.Vector2(r * s, h * s)), service ? 36 : 20);
      if (service) {
        // Celadon darkens in the well and at the rolled lip. Reuse the existing detail batch.
        const colors = [], glaze = new THREE.Color();
        for (let i = 0; i < plate.attributes.position.count; i++) {
          const [r] = dish[i % dish.length];
          glaze.setHex(r < 0.028 ? 0x557974 : r < 0.04 ? 0x789d96 : r > 0.062 ? 0x5a867f : 0x9dbbb1);
          colors.push(glaze.r, glaze.g, glaze.b);
        }
        plate.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      }
      if (service) part("loungeDetail", plate.translate(x, y, z), { tile: 1 });
      else emitBody(plate.translate(x, y, z));
      if (!service) emitBody(new THREE.TorusGeometry(0.027 * s, 0.0025 * s, 6, 20).rotateX(Math.PI / 2).translate(x, y + 0.010 * s, z));
    }
    emitBody(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r * s, h * s)), segs).translate(x, base, z));
    if (!service) emitBody(new THREE.TorusGeometry(0.0318 * s, 0.002 * s, small ? 5 : 7, small ? 12 : 20).rotateX(Math.PI / 2).translate(x, base + 0.053 * s, z));
    const grip = service ? [[0.0335, 0.046], [0.0455, 0.0485], [0.0545, 0.0425], [0.053, 0.0305], [0.0435, 0.022], [0.0295, 0.0215]] : [[0.031, 0.044], [0.046, 0.045], [0.058, 0.038], [0.059, 0.023], [0.048, 0.015], [0.030, 0.018]];
    const handle = new THREE.CatmullRomCurve3(grip.map(([dx, dy]) => new THREE.Vector3(x + dx * s * Math.cos(yaw), base + dy * s, z + dx * s * Math.sin(yaw))));
    emitBody(new THREE.TubeGeometry(handle, small ? 8 : (service ? 18 : 12), (service ? 0.0034 : 0.0045) * s, small ? 5 : (service ? 10 : 6), false));
    if (coffee) {
      const surface = base + (service ? 0.0495 : 0.047) * s;
      part("coffee", new THREE.CircleGeometry((service ? 0.033 : 0.0285) * s, service ? 32 : 20).rotateX(-Math.PI / 2).translate(x, surface, z), { tile: 1 });
      part("kraft", new THREE.TorusGeometry((service ? 0.0317 : 0.027) * s, (service ? 0.0013 : 0.0015) * s, 5, service ? 32 : 20).rotateX(Math.PI / 2).translate(x, surface + 0.0004 * s, z), { tile: 1 });
      if (latte) {
        const heart = new THREE.Shape(); heart.moveTo(0, -0.009); heart.bezierCurveTo(-0.018, 0.002, -0.009, 0.013, 0, 0.006); heart.bezierCurveTo(0.009, 0.013, 0.018, 0.002, 0, -0.009);
        part("ceramic", new THREE.ShapeGeometry(heart).rotateX(-Math.PI / 2).translate(x, surface + 0.0015 * s, z), { tile: 1 });
      }
    }
    if (spoon) {
      part("steel", rodGeometry([x - 0.025 * s, y + 0.016 * s, z + 0.045 * s], [x + 0.045 * s, y + 0.016 * s, z + 0.045 * s], 0.0018 * s, 6), { tile: 1 });
      part("steel", new THREE.SphereGeometry(0.009 * s, 10, 6).scale(1.3, 0.25, 0.8).translate(x - 0.026 * s, y + 0.016 * s, z + 0.045 * s), { tile: 1 });
    }
  };
  const takeawayCup = ({ x, y, z, lid = false, sleeve = false }) => {
    part("kraft", new THREE.CylinderGeometry(0.038, 0.027, 0.09, 16, 1, true).translate(x, y + 0.045, z), { tile: 1 });
    part("kraft", new THREE.CircleGeometry(0.027, 16).rotateX(-Math.PI / 2).translate(x, y + 0.002, z), { tile: 1 });
    part("kraft", new THREE.TorusGeometry(0.038, 0.003, 6, 16).rotateX(Math.PI / 2).translate(x, y + 0.09, z), { tile: 1 });
    for (const [h, r] of [[0.018, 0.029], [0.073, 0.036]]) part("kraft", new THREE.TorusGeometry(r, 0.0008, 4, 16).rotateX(Math.PI / 2).translate(x, y + h, z), { tile: 1 });
    if (sleeve) {
      // The sleeve is 34 mm tall from y 0.033 to 0.067; the cup wall there is 0.0314 to 0.0352 in radius, so the sleeve (0.0334 to 0.0372) wraps it. (It was 0.032 to 0.035, inside the wall and never visible: Paul 2026-11-17.)
      part("cover", new THREE.CylinderGeometry(0.0372, 0.0334, 0.034, 16, 1, true).translate(x, y + 0.05, z), { tile: 1 });
      for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14; part("kraft", rodGeometry([x + 0.0336 * Math.cos(a), y + 0.034, z + 0.0336 * Math.sin(a)], [x + 0.0374 * Math.cos(a), y + 0.066, z + 0.0374 * Math.sin(a)], 0.0007, 4), { tile: 1 }); }
    }
    if (lid) {
      part("lid", new THREE.CylinderGeometry(0.041, 0.039, 0.008, 16).translate(x, y + 0.095, z), { tile: 1 });
      part("lid", new THREE.TorusGeometry(0.0395, 0.003, 6, 16).rotateX(Math.PI / 2).translate(x, y + 0.091, z), { tile: 1 });
      part("lid", new THREE.BoxGeometry(0.018, 0.001, 0.004).translate(x, y + 0.1, z + 0.022), { tile: 1 });
      part("coffee", new THREE.CircleGeometry(0.0015, 8).rotateX(-Math.PI / 2).translate(x, y + 0.1006, z - 0.023), { tile: 1 });
    }
  };

  const c = COUNTER, endRadius = (c.z1 - c.z0) / 2, zc = (c.z0 + c.z1) / 2, arcX = c.x1 - endRadius;
  const bodyY0 = 0.10, bodyY1 = c.height - c.top; // a 10 cm recessed toe-kick, then the body up to the stone
  // Plinth, body and stone top follow one outline: a straight run with a half-round right end.
  part("oakDark", footprintGeometry(c.x0 + 0.04, c.x1 - 0.04, c.z0 + 0.04, c.z1 - 0.04, 0, bodyY0 + 0.01, { shift: counterShift }), { tile: 1 });
  part("oak", footprintGeometry(c.x0, c.x1, c.z0, c.z1, bodyY0, bodyY1 - bodyY0, { shift: counterShift }), { tile: 0.9, grain: "y" });
  part("stone", footprintGeometry(c.x0 - 0.03, c.x1 + 0.03, c.z0 - 0.03, c.z1 + 0.03, bodyY1, c.top, { bevel: 0.013, shift: counterShift }), { tile: 1 });
  // Raised-and-fielded front: stiles and rails 2.2 cm proud of the body, and a bevel moulding framing each recessed panel. The straight boxes of the first build are now
  // chains of short boxes (about 10 cm) that follow the curve of the counter front.
  const fz = c.z1, bays = 5, run = arcX - c.x0, bayW = run / bays, stile = 0.07, proud = 0.022;
  const frontBox = (key, xa, xb, ya, yb, d0, d1, grain) => { // d0..d1: how far in front of the counter front the box stands
    const n = Math.max(1, Math.ceil((xb - xa) / 0.16)), len = (xb - xa) / n;
    for (let i = 0; i < n; i++) {
      const xs = xa + i * len, xe = xs + len, zs = fz + counterShift(xs), ze = fz + counterShift(xe), dx = xe - xs, dz = ze - zs, L = Math.hypot(dx, dz), phi = -Math.atan2(dz, dx);
      const g = new THREE.BoxGeometry(L * 1.0006, yb - ya, d1 - d0).rotateY(phi), nx = Math.sin(phi), nz = Math.cos(phi), dm = (d0 + d1) / 2;
      part(key, g.translate((xs + xe) / 2 + nx * dm, (ya + yb) / 2, (zs + ze) / 2 + nz * dm), { grain });
    }
  };
  frontBox("oak", c.x0, arcX, bodyY1 - 0.09, bodyY1, 0, proud, "x"); // top rail
  frontBox("oak", c.x0, arcX, bodyY0, bodyY0 + 0.11, 0, proud, "x"); // bottom rail
  for (let i = 0; i <= bays; i++) {
    const x = c.x0 + i * bayW, half = i === 0 || i === bays ? stile : stile / 2;
    frontBox("oak", i === 0 ? x : x - half, i === bays ? x : x + half, bodyY0 + 0.11, bodyY1 - 0.09, 0, proud, "y");
  }
  for (let i = 0; i < bays; i++) {
    const xa = c.x0 + i * bayW + (i === 0 ? stile : stile / 2), xb = c.x0 + (i + 1) * bayW - (i === bays - 1 ? stile : stile / 2), ya = bodyY0 + 0.11, yb = bodyY1 - 0.09, m = 0.022, d = 0.012;
    frontBox("oak", xa, xb, ya, ya + m, 0, d, "x"); frontBox("oak", xa, xb, yb - m, yb, 0, d, "x");
    frontBox("oak", xa, xa + m, ya + m, yb - m, 0, d, "y"); frontBox("oak", xb - m, xb, ya + m, yb - m, 0, d, "y");
    frontBox("oakDeep", xa + m, xb - m, ya + m, yb - m, 0, 0.003, "y"); // the recessed field
  }
  // The half-round end: seven stiles standing on the curve and a top and bottom rail wrapped around it.
  for (let k = 0; k <= 6; k++) {
    const theta = Math.PI / 2 - k * (Math.PI / 6); // from the front (+z) round to the back
    const g = new THREE.BoxGeometry(0.06, bodyY1 - bodyY0, proud).rotateY(Math.PI / 2 - theta).translate(arcX + (endRadius + proud / 2) * Math.cos(theta), (bodyY0 + bodyY1) / 2, zc + (endRadius + proud / 2) * Math.sin(theta));
    part("oak", g, { grain: "y" });
  }
  const wrap = (y0, y1) => part("oak", new THREE.CylinderGeometry(endRadius + proud, endRadius + proud, y1 - y0, 36, 1, true, 0, Math.PI).translate(arcX, (y0 + y1) / 2, zc), { grain: "x" });
  wrap(bodyY1 - 0.09, bodyY1); wrap(bodyY0, bodyY0 + 0.11);
  // A brass foot rail (the classic bar detail, and it echoes the brass of the lamps and the fittings; it was pale brushed steel that read as white plastic) 20 cm off the floor on four arms (the rail is a tube along the curve): a real bar detail that also throws a long shadow line down the front.
  const railD = 0.14, railY = 0.2, railX0 = c.x0 + 0.25, railX1 = arcX - 0.25;
  { const pts = []; for (let x = railX0; x <= railX1 + 1e-6; x += 0.1) pts.push(new THREE.Vector3(x, railY, fz + railD + counterShift(x)));
    part("brassRail", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), pts.length * 6, 0.022, 16, false), { tile: 1 }); }
  for (const t of [0.04, 0.36, 0.64, 0.96]) {
    const x = railX0 + t * (railX1 - railX0), d = counterShift(x), zr = fz + railD + d;
    slab("brassRail", [x - 0.014, x + 0.014], [railY - 0.014, railY + 0.014], [fz + d, zr]);
    part("brassRail", new THREE.CylinderGeometry(0.03, 0.03, 0.012, 16).rotateX(Math.PI / 2).translate(x, railY, fz + d + 0.006), { tile: 1 });
  }

  // Back bar along the brick wall: olive shaker doors on a 10 cm toe-kick under a bullnosed stone top.
  const bb = BACK_BAR, bbFront = BACK + bb.depth, bbTop = bb.height - bb.top;
  part("oakDark", footprintGeometry(bb.x0 + 0.03, bb.x1 - 0.03, BACK, bbFront - 0.04, 0, 0.11, { round: false }), { tile: 1 });
  part("olive", footprintGeometry(bb.x0, bb.x1, BACK, bbFront - 0.02, 0.1, bbTop - 0.1, { round: false }));
  part("stone", footprintGeometry(bb.x0 - 0.01, bb.x1 + 0.01, BACK, bbFront + 0.025, bbTop, bb.top, { round: false, bevel: 0.009 }), { tile: 1 });
  const doors = 8, doorW = (bb.x1 - bb.x0) / doors, gap = 0.006, doorY0 = 0.11, doorY1 = bbTop - 0.012, fzb = bbFront - 0.02, frameW = 0.062, thick = 0.02;
  for (let i = 0; i < doors; i++) {
    if (i === 5 || i === 7) continue; // open drawers and a glazed under-counter fridge replace these two doors
    const xa = bb.x0 + i * doorW + gap / 2, xb = bb.x0 + (i + 1) * doorW - gap / 2;
    slab("olive", [xa, xb], [doorY0, doorY0 + frameW], [fzb, fzb + thick]); slab("olive", [xa, xb], [doorY1 - frameW, doorY1], [fzb, fzb + thick]);
    slab("olive", [xa, xa + frameW], [doorY0 + frameW, doorY1 - frameW], [fzb, fzb + thick]); slab("olive", [xb - frameW, xb], [doorY0 + frameW, doorY1 - frameW], [fzb, fzb + thick]);
    slab("olive", [xa + frameW, xb - frameW], [doorY0 + frameW, doorY1 - frameW], [fzb, fzb + thick - 0.011]); // the recessed panel
    const hx = i % 2 === 0 ? xb - frameW / 2 : xa + frameW / 2; // handles sit beside the meeting edge of each pair
    slab("black", [hx - 0.006, hx + 0.006], [doorY1 - frameW - 0.19, doorY1 - frameW - 0.03], [fzb + thick + 0.02, fzb + thick + 0.032]);
    slab("black", [hx - 0.006, hx + 0.006], [doorY1 - frameW - 0.19, doorY1 - frameW - 0.178], [fzb + thick, fzb + thick + 0.02]); slab("black", [hx - 0.006, hx + 0.006], [doorY1 - frameW - 0.042, doorY1 - frameW - 0.03], [fzb + thick, fzb + thick + 0.02]);
  }
  // Card 53 P2: one open drawer bank and a glass-front under-counter fridge. They share the existing cabinet and materials.
  {
    const drawerX = [bb.x0 + 5 * doorW + 0.035, bb.x0 + 6 * doorW - 0.035];
    slab("black", drawerX, [0.13, 0.83], [fzb + 0.012, fzb + 0.017]);
    for (const y of [0.2, 0.42, 0.64]) {
      const open = y === 0.42, front = fzb + (open ? 0.15 : 0.035);
      slab("oak", [drawerX[0] + 0.025, drawerX[1] - 0.025], [y - 0.07, y + 0.07], [front, front + 0.022]);
      slab("black", [drawerX[0] + 0.19, drawerX[1] - 0.19], [y + 0.037, y + 0.042], [front + 0.022, front + 0.026]);
      if (open) for (const x of [drawerX[0] + 0.03, drawerX[1] - 0.04]) slab("oak", [x, x + 0.012], [y - 0.06, y + 0.07], [fzb + 0.02, front]);
    }
    const fridgeX = [bb.x0 + 7 * doorW + 0.035, bb.x1 - 0.035], front = fzb + 0.075;
    slab("black", fridgeX, [0.13, 0.82], [fzb + 0.012, fzb + 0.018]);
    for (const y of [0.37, 0.6]) slab("steel", [fridgeX[0] + 0.04, fridgeX[1] - 0.04], [y, y + 0.009], [fzb + 0.021, fzb + 0.043]);
    for (const [x, y] of [[2.42, 0.17], [2.56, 0.17], [2.72, 0.17], [2.48, 0.41], [2.64, 0.41]]) {
      part("glass", new THREE.CylinderGeometry(0.025, 0.029, 0.16, 10).translate(x, y + 0.08, fzb + 0.03), { tile: 1 });
      part("lid", new THREE.CylinderGeometry(0.024, 0.024, 0.013, 10).translate(x, y + 0.167, fzb + 0.03), { tile: 1 });
    }
    slab("pane", [fridgeX[0] + 0.035, fridgeX[1] - 0.035], [0.17, 0.78], [front, front + 0.002]);
    for (const x of [fridgeX[0], fridgeX[1] - 0.025]) slab("frame", [x, x + 0.025], [0.13, 0.82], [front, front + 0.026]);
    for (const y of [0.13, 0.795]) slab("frame", fridgeX, [y, y + 0.025], [front, front + 0.026]);
    slab("steel", [fridgeX[0] + 0.045, fridgeX[0] + 0.055], [0.35, 0.67], [front + 0.026, front + 0.052]);
  }

  // The barista-facing side of the customer counter gains two open shelf tiers, clear of both robots' floor bases.
  {
    const x0 = 1.76, x1 = 2.30, z0 = c.z0 - 0.035; // at least 65 cm from the greeter pedestal edge
    slab("cover", [x0, x1], [0.16, 0.81], [z0, z0 + 0.004]);
    for (const x of [x0, x0 + 0.26, x1 - 0.02]) slab("oak", [x, x + 0.02], [0.16, 0.81], [z0 - 0.035, z0 + 0.002]);
    for (const y of [0.16, 0.48, 0.79]) slab("oak", [x0, x1], [y, y + 0.022], [z0 - 0.05, z0 + 0.004]);
    for (const x of [1.85, 1.97]) takeawayCup({ x, y: 0.51, z: z0 - 0.015 });
    for (const x of [1.87, 2.00]) { slab("paper", [x - 0.04, x + 0.04], [0.22, 0.43], [z0 - 0.025, z0 + 0.025]); slab("lid", [x - 0.04, x + 0.04], [0.42, 0.43], [z0 - 0.025, z0 + 0.025]); }
    slab("kraft", [2.07, 2.25], [0.21, 0.39], [z0 - 0.03, z0 + 0.03]);
  }

  // ---------- on the brick wall: two shelves on black brackets, two framed chalk menus, the house plaque ----------
  for (const y of [1.75, 2.15]) {
    part("oak", new THREE.BoxGeometry(1.5, 0.035, 0.24).translate(-1.75, y + 0.0175, BACK + 0.12), { grain: "x" });
    for (const x of [-2.4, -1.75, -1.1]) { slab("black", [x - 0.008, x + 0.008], [y - 0.16, y], [BACK, BACK + 0.012]); slab("black", [x - 0.008, x + 0.008], [y - 0.012, y], [BACK, BACK + 0.2]); slab("black", [x - 0.008, x + 0.008], [y - 0.16, y - 0.012], [BACK + 0.012, BACK + 0.02]); }
  }
  // Two boards of the same size hung level and side by side with a 10 cm gap (Paul: real cafes do not hang two price lists at different heights); their lower edges line up on one chalk ledge height.
  const menus = [{ x: 0.4, y: 2.0, w: 1.3, h: 0.68, key: "menuA" }, { x: 1.8, y: 2.0, w: 1.3, h: 0.68, key: "menuB" }], menuBoardMeshes = [];
  for (const m of menus) {
    const fw = 0.05, depth = 0.04;
    const menuTopBar = slab("oak", [m.x - m.w / 2, m.x + m.w / 2], [m.y + m.h / 2 - fw, m.y + m.h / 2], [BACK, BACK + depth], { grain: "x" });
    menuTopBar.computeBoundingBox(); registerSupport(`${m.key}-frame-wall`, "wall", { back: menuTopBar.boundingBox.min.z, plane: BACK });
    slab("oak", [m.x - m.w / 2, m.x + m.w / 2], [m.y - m.h / 2, m.y - m.h / 2 + fw], [BACK, BACK + depth], { grain: "x" });
    slab("oak", [m.x - m.w / 2, m.x - m.w / 2 + fw], [m.y - m.h / 2 + fw, m.y + m.h / 2 - fw], [BACK, BACK + depth], { grain: "y" }); slab("oak", [m.x + m.w / 2 - fw, m.x + m.w / 2], [m.y - m.h / 2 + fw, m.y + m.h / 2 - fw], [BACK, BACK + depth], { grain: "y" });
    slab("oak", [m.x - m.w * 0.4, m.x + m.w * 0.4], [m.y - m.h / 2 - 0.02, m.y - m.h / 2], [BACK, BACK + 0.1], { grain: "x" }); // a chalk ledge under each board
    const board = add(`menu-board-${m.key === "menuA" ? "a" : "b"}`, new THREE.PlaneGeometry(m.w - 2 * fw, m.h - 2 * fw), materials[m.key], m.x, m.y, BACK + 0.012, { cast: false });
    board.position.z = BACK + 0.012; menuBoardMeshes.push(board);
  }
  {
    const canvas = document.createElement("canvas"); canvas.width = 800; canvas.height = 220;
    const g = canvas.getContext("2d");
    const wood = g.createLinearGradient(0, 0, 0, 220); wood.addColorStop(0, "#d9a95f"); wood.addColorStop(1, "#c4893f");
    g.fillStyle = wood; g.fillRect(0, 0, 800, 220);
    g.strokeStyle = "rgba(120,70,20,.22)"; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, 10 + i * 16); g.bezierCurveTo(250, 6 + i * 16, 500, 18 + i * 16, 800, 10 + i * 16); g.stroke(); }
    g.strokeStyle = "#7a4a1c"; g.lineWidth = 7; g.strokeRect(14, 14, 772, 192); g.lineWidth = 2; g.strokeRect(26, 26, 748, 168);
    g.fillStyle = "#4a2a10"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 62px Georgia, 'Times New Roman', serif";
    g.fillText("Christ is the Head", 400, 84); g.fillText("of this House", 400, 150);
    const face = new THREE.CanvasTexture(canvas); face.colorSpace = THREE.SRGBColorSpace; face.anisotropy = 8;
    const faceMaterial = new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 });
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.8), [faceMaterial, materials.oak, materials.oak, materials.oak, materials.oak, materials.oak]);
    plaque.name = "house-plaque"; plaque.position.set(X0 + 0.015, 2.05, -1.65); plaque.castShadow = true; scene.add(plaque);
  }

  // Soft contact shadows on the floor under the counter and the back bar.
  const contactTexture = makeContactShadowTexture();
  const bigContactPlanes = []; // the counter and back-bar shadows join the furniture shadows in one mesh (the mesh diet, 2026-11-16); each plane carries its own opacity as vertex alpha
  const contact = (name, x0, x1, z0, z1, opacity) => {
    bigContactPlanes.push({ geometry: new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0.004, (z0 + z1) / 2), opacity });
  };
  contact("counter-contact-shadow", c.x0 - 0.35, c.x1 + 0.35, c.z0 - 0.35, c.z1 + 0.45, 0.5);
  contact("back-bar-contact-shadow", bb.x0 - 0.3, bb.x1 + 0.3, BACK - 0.05, bbFront + 0.4, 0.42);

  // ---------- hero pieces (section 3) ----------
  const top = c.height; // the stone top, 1.05 m
  // The machine and the grinder stand on the BACK BAR against the brick wall and face the room (Paul, 2026-11-13: the cover shows the machine facing out; the
  // first build had it facing the wall, so visitors saw only its plain back and never the steam wand). A standing counter is 1.05 m and the bar top 0.90 m,
  // so everything on the bar is visible over the counter edge from the eye height of both default views.
  const barTop = BACK_BAR.height, mx = -1.2, mz = BACK + 0.25; // the machine's centre on the bar
  const backBarSupport = { shape: "rect", x0: BACK_BAR.x0 - 0.01, x1: BACK_BAR.x1 + 0.01,
    z0: BACK, z1: BACK + BACK_BAR.depth + 0.025, y: barTop };

  // Espresso machine, 75 x 42 x 48 cm, FRONT toward +z: brushed steel body with black end caps, a cup warmer with a guard rail, two group heads with black
  // portafilters and a pressure gauge, a steam wand at the front right corner, a drip tray and four feet. The back, against the wall, is plain.
  const MACHINE = { W: 0.75, D: 0.52, H: 0.46 };
  const machineFront = mz + MACHINE.D / 2, machineY0 = barTop + 0.06;
  {
    const { W, D, H } = MACHINE, y0 = machineY0, front = machineFront;
    part("steel", roundedBox(W - 0.06, H, D - 0.02, 0.03, 0.006).translate(mx, y0 + H / 2, mz), { tile: 1, steelTint: 0.90 });
    slab("black", [mx - 0.35, mx + 0.35], [y0 - 0.018, y0 + 0.006], [mz - 0.255, mz + 0.255], { tile: 1 });
    slab("steel", [mx - 0.34, mx + 0.34], [y0 + H - 0.028, y0 + H - 0.022], [front + 0.006, front + 0.014], { tile: 1 }); // pressed upper edge
    for (const sign of [-1, 1]) part("black", roundedBox(D, H + 0.02, 0.03, 0.035, 0.005).rotateY(Math.PI / 2).translate(mx + sign * (W / 2 - 0.015), y0 + H / 2, mz), { tile: 1 });
    slab("steel", [mx - 0.345, mx + 0.345], [y0 + H, y0 + H + 0.012], [mz - 0.22, mz + 0.22], { tile: 1 }); // the cup-warmer plate
    // Paul 2026-12-14: the six warming cups stood in a perfect grid with every handle the same way. Each is now a few mm off its mark and the handles turn (a barista sets them down by hand).
    { const WY = [0.5, -0.35, 0.2, -0.55, 0.35, -0.15], WDX = [0, 0.004, -0.003, 0.002, -0.004, 0.003], WDZ = [0.004, -0.003, 0.002, -0.004, 0.003, -0.002]; let k = 0;
      for (const row of [-0.09, 0.09]) for (let i = 0; i < 3; i++, k++) ceramicCup({ x: mx - 0.22 + i * 0.22 + (row > 0 && i === 1 ? 0.008 : 0) + WDX[k], y: y0 + H + 0.012, z: mz + row + WDZ[k], saucer: false, spoon: false, detail: "small", yaw: WY[k] }); }
    for (const dz of [-0.19, 0.19]) {
      part("steel", rodGeometry([mx - 0.33, y0 + H + 0.085, mz + dz], [mx + 0.33, y0 + H + 0.085, mz + dz], 0.005), { tile: 1 });
      for (const dx of [-0.33, 0.33]) part("steel", rodGeometry([mx + dx, y0 + H + 0.012, mz + dz], [mx + dx, y0 + H + 0.085, mz + dz], 0.005), { tile: 1 });
    }
    for (const dx of [-0.33, 0.33]) part("steel", rodGeometry([mx + dx, y0 + H + 0.085, mz - 0.19], [mx + dx, y0 + H + 0.085, mz + 0.19], 0.005), { tile: 1 });
    // Angled touch interface on the upper front edge, with two small status indicators.
    const screenTilt = -Math.PI / 9, screenY = y0 + H - 0.085, screenZ = front + 0.019;
    part("black", new THREE.BoxGeometry(0.265, 0.125, 0.018).rotateX(screenTilt).translate(mx, screenY, screenZ), { tile: 1 });
    part("visor", new THREE.BoxGeometry(0.235, 0.098, 0.003).rotateX(screenTilt).translate(mx, screenY, screenZ + 0.012), { tile: 1 });
    {
      const canvas = document.createElement("canvas"); canvas.width = 480; canvas.height = 200; const g = canvas.getContext("2d");
      const bg = g.createLinearGradient(0, 0, 0, 200); bg.addColorStop(0, "#0c1b27"); bg.addColorStop(1, "#050b12"); g.fillStyle = bg; g.fillRect(0, 0, 480, 200);
      g.fillStyle = "#bff0ff"; g.font = "700 78px system-ui, sans-serif"; g.textBaseline = "middle"; g.fillText("93\u00b0C", 28, 62);
      g.fillStyle = "#8fa9ba"; g.font = "600 26px system-ui, sans-serif"; g.textAlign = "right"; g.fillText("ESPRESSO", 452, 44); g.fillStyle = "#58e0b0"; g.fillText("READY", 452, 82); g.textAlign = "left";
      g.fillStyle = "#16303f"; g.beginPath(); g.roundRect(28, 130, 424, 22, 11); g.fill(); const bar = g.createLinearGradient(28, 0, 452, 0); bar.addColorStop(0, "#ffb24a"); bar.addColorStop(1, "#ffd98a"); g.fillStyle = bar; g.beginPath(); g.roundRect(28, 130, 330, 22, 11); g.fill();
      g.fillStyle = "#8fa9ba"; g.font = "500 22px system-ui, sans-serif"; g.fillText("Pressure 9 bar   \u00b7   Group 1 / 2", 28, 178);
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
      const lift = new THREE.Vector3(0, Math.sin(Math.PI / 9), Math.cos(Math.PI / 9)).multiplyScalar(0.0145);
      add("machine-panel-face", new THREE.PlaneGeometry(0.225, 0.094).rotateX(screenTilt).translate(mx + lift.x, screenY + lift.y, screenZ + lift.z), new THREE.MeshStandardMaterial({ map: texture, emissiveMap: texture, emissive: 0xffffff, emissiveIntensity: 0.8, roughness: 0.25, color: 0x888888 }), 0, 0, 0, { cast: false });
    }
    // Recessed pilot lamps flanking the upper front steel face (dark housing collar + chrome bezel + compact warm jewel lens).
    for (const dx of [-0.17, 0.17]) {
      part("black", new THREE.CylinderGeometry(0.0066, 0.0066, 0.004, 14).rotateX(Math.PI / 2).translate(mx + dx, y0 + H - 0.048, front - 0.008), { tile: 1 });
      part("steel", new THREE.TorusGeometry(0.0064, 0.0014, 6, 16).translate(mx + dx, y0 + H - 0.048, front - 0.0056), { tile: 1 });
      part("warm", new THREE.SphereGeometry(0.0042, 10, 8).scale(1, 1, 0.55).translate(mx + dx, y0 + H - 0.048, front - 0.0056), { tile: 1 });
    }
    // Front face: left group holds a locked portafilter with connected double-spout splitter; right group shows an open dispersion head while its portafilter rests on the side cradle.
    const portafilterHandle = (from, to) => {
      const dir = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)), len = dir.length();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      const grip = weldSmooth(new THREE.LatheGeometry([
        [0.007, 0], [0.011, 0.014], [0.0125, 0.036], [0.0155, len * 0.76], [0.015, len * 0.92], [0.0132, len * 0.94], [0.0005, len * 0.94],
      ].map(([r, h]) => new THREE.Vector2(r, h)), 18)).applyQuaternion(q).translate(...from);
      part("oakDark", grip, { tile: 1 });
      part("steel", new THREE.CylinderGeometry(0.012, 0.010, 0.016, 14).translate(0, 0.008, 0).applyQuaternion(q).translate(...from), { tile: 1 });
      const pommel = weldSmooth(new THREE.LatheGeometry([
        [0.0005, len * 0.938], [0.0138, len * 0.938], [0.0142, len * 0.965], [0.0124, len * 0.992], [0.007, len + 0.003], [0.0005, len + 0.004],
      ].map(([r, h]) => new THREE.Vector2(r, h)), 18)).applyQuaternion(q).translate(...from);
      part("gold", pommel, { tile: 1 });
    };
    for (const dx of [-0.17, 0.17]) {
      part("steel", new THREE.CylinderGeometry(0.036, 0.036, 0.052, 24).rotateX(Math.PI / 2).translate(mx + dx, y0 + 0.27, front + 0.02), { tile: 1 });
      part("steel", new THREE.TorusGeometry(0.036, 0.003, 6, 24).translate(mx + dx, y0 + 0.27, front + 0.046), { tile: 1 });
      if (dx < 0) {
        part("black", new THREE.CylinderGeometry(0.031, 0.027, 0.03, 20).rotateX(Math.PI / 2).translate(mx + dx, y0 + 0.265, front + 0.06), { tile: 1 });
        portafilterHandle([mx + dx, y0 + 0.265, front + 0.072], [mx + dx - 0.048, y0 + 0.218, front + 0.205]);
        // Connected double-spout body: central stem rises cleanly into the portafilter underside, crossbar feeds both downward nozzles.
        part("steel", new THREE.CylinderGeometry(0.0068, 0.0056, 0.024, 10).translate(mx + dx, y0 + 0.230, front + 0.060), { tile: 1 });
        part("steel", rodGeometry([mx + dx - 0.020, y0 + 0.219, front + 0.060], [mx + dx + 0.020, y0 + 0.219, front + 0.060], 0.0046, 8), { tile: 1 });
        for (const sx of [-0.019, 0.019]) part("steel", rodGeometry([mx + dx + sx, y0 + 0.220, front + 0.060], [mx + dx + sx * 1.05, y0 + 0.194, front + 0.069], 0.0042, 8), { tile: 1 });
      } else {
        part("black", new THREE.CylinderGeometry(0.029, 0.029, 0.008, 20).rotateX(Math.PI / 2).translate(mx + dx, y0 + 0.27, front + 0.046), { tile: 1 });
        part("steel", new THREE.CylinderGeometry(0.024, 0.024, 0.004, 20).rotateX(Math.PI / 2).translate(mx + dx, y0 + 0.27, front + 0.050), { tile: 1 });
      }
    }
    // The second portafilter rests on a side cradle, with a matching turned walnut handle.
    slab("steel", [mx + 0.24, mx + 0.34], [y0 + 0.13, y0 + 0.138], [front + 0.04, front + 0.11], { tile: 1 });
    part("steel", new THREE.CylinderGeometry(0.028, 0.026, 0.020, 18).rotateX(Math.PI / 2).translate(mx + 0.29, y0 + 0.15, front + 0.08), { tile: 1 });
    portafilterHandle([mx + 0.29, y0 + 0.15, front + 0.088], [mx + 0.318, y0 + 0.098, front + 0.205]);
    // Dual-look Italian pressure gauge: chrome barrel, brass bezel ring, ivory dial face, dark indicator needle and center pin.
    part("steel", new THREE.CylinderGeometry(0.035, 0.035, 0.014, 24).rotateX(Math.PI / 2).translate(mx - 0.27, y0 + 0.31, front + 0.006), { tile: 1 });
    part("gold", new THREE.TorusGeometry(0.032, 0.0028, 6, 24).translate(mx - 0.27, y0 + 0.31, front + 0.014), { tile: 1 });
    part("paper", new THREE.CylinderGeometry(0.029, 0.029, 0.003, 24).rotateX(Math.PI / 2).translate(mx - 0.27, y0 + 0.31, front + 0.0135), { tile: 1 });
    part("black", rodGeometry([mx - 0.27, y0 + 0.31, front + 0.016], [mx - 0.252, y0 + 0.326, front + 0.0165], 0.0018, 5), { tile: 1 });
    part("gold", new THREE.SphereGeometry(0.0035, 8, 6).translate(mx - 0.27, y0 + 0.31, front + 0.0165), { tile: 1 });
    for (let i = 0; i < 4; i++) {
      part("steel", new THREE.CylinderGeometry(0.0125, 0.013, 0.006, 14).rotateX(Math.PI / 2).translate(mx - 0.1 + i * 0.07, y0 + 0.33, front + 0.003), { tile: 1 });
      part("black", new THREE.CylinderGeometry(0.009, 0.009, 0.009, 12).rotateX(Math.PI / 2).translate(mx - 0.1 + i * 0.07, y0 + 0.33, front + 0.006), { tile: 1 });
    }
    // Steam wand at the front right corner: swivel collar, cool-touch rubber grip sleeve, stainless wand and tip in the milk pitcher.
    part("steel", new THREE.SphereGeometry(0.015, 12, 8).translate(mx + W / 2 - 0.05, y0 + 0.25, front + 0.01), { tile: 1 });
    part("steel", rodGeometry([mx + W / 2 - 0.05, y0 + 0.25, front + 0.01], [mx + W / 2 + 0.02, y0 + 0.25, front + 0.06], 0.0065), { tile: 1 });
    part("black", rodGeometry([mx + W / 2 + 0.018, y0 + 0.25, front + 0.058], [mx + W / 2 + 0.028, y0 + 0.205, front + 0.094], 0.0095), { tile: 1 });
    part("steel", rodGeometry([mx + W / 2 + 0.02, y0 + 0.25, front + 0.06], [mx + W / 2 + 0.035, y0 + 0.17, front + 0.12], 0.006), { tile: 1 });
    part("steel", rodGeometry([mx + W / 2 + 0.035, y0 + 0.17, front + 0.12], [mx + W / 2 + 0.04, y0 + 0.13, front + 0.125], 0.0052), { tile: 1 });
    // Drip tray with a grille, and four feet.
    slab("steel", [mx - 0.33, mx + 0.33], [barTop + 0.034, barTop + 0.058], [mz - 0.2, mz + 0.24], { tile: 1 });
    for (let i = 0; i < 12; i++) slab("black", [mx - 0.3 + i * 0.05, mx - 0.288 + i * 0.05], [barTop + 0.058, barTop + 0.0605], [mz - 0.17, mz + 0.21], { tile: 1 });
    for (const dx of [-0.31, 0.31]) for (const dz of [-0.17, 0.19]) {
      part("steel", new THREE.CylinderGeometry(0.022, 0.026, 0.036, 14).translate(mx + dx, barTop + 0.018, mz + dz), { tile: 1 });
      registerSupport(`espresso-foot-${dx}-${dz}`, "rest", { base: { x: mx + dx, y: barTop, z: mz + dz, radius: 0.026 }, surface: backBarSupport });
    }
  }

  // Grinder, about 22 x 34 x 26 cm, on the bar to the left of the machine: black tapered body, steel collar, a clear hopper of beans, a dial and a chute toward the room.
  {
    const gx = -2.02, gz = mz + 0.02, y0 = barTop + 0.022;
    registerSupport("grinder-base", "rest", { base: { x: gx, y: barTop, z: gz, radius: 0.13 }, surface: backBarSupport });
    part("black", roundedBox(0.26, 0.022, 0.3, 0.014, 0.004).rotateX(Math.PI / 2).translate(gx, barTop + 0.011, gz), { tile: 1 });
    part("black", new THREE.LatheGeometry([[0.0005, 0], [0.108, 0], [0.104, 0.03], [0.078, 0.27], [0.0005, 0.27]].map((p) => new THREE.Vector2(p[0], p[1])), 36).translate(gx, y0, gz), { tile: 1 });
    part("steel", new THREE.CylinderGeometry(0.083, 0.083, 0.024, 32).translate(gx, y0 + 0.282, gz), { tile: 1 });
    part("glass", weldSmooth(new THREE.LatheGeometry([[0.078, 0], [0.098, 0.05], [0.104, 0.1], [0.104, 0.13], [0.1, 0.17]].map((p) => new THREE.Vector2(p[0], p[1])), 36)).translate(gx, y0 + 0.294, gz), { tile: 1 });
    part("black", new THREE.CylinderGeometry(0.108, 0.108, 0.018, 36).translate(gx, y0 + 0.4, gz), { tile: 1 });
    // The beans (shared skill lathe-mug-and-granular-pile): half a hopper, in rows with a visible gap between them, rings shrinking toward the wall, a deterministic jitter, two colours
    // (about two dark to one light), low-poly pills, no shadows, and no solid core (a thin floor disc only). One instanced mesh; the prototype is only 48 vertices.
    {
      const noise = (index, salt) => { const v = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453; return v - Math.floor(v); };
      const wall = (h) => h < 0.05 ? 0.078 + (0.098 - 0.078) * (h / 0.05) : 0.098 + (0.104 - 0.098) * Math.min(1, (h - 0.05) / 0.05); // the hopper's inner radius at height h above its foot
      const base = y0 + 0.294, matrices = [], tints = [], dark = new THREE.Color(0x3b2415), light = new THREE.Color(0x6a4526);
      part("black", new THREE.CylinderGeometry(0.076, 0.076, 0.003, 28).translate(gx, base + 0.0015, gz), { tile: 1 }); // the thin floor disc
      let index = 0;
      for (let row = 0; row < 7; row++) {
        const h = 0.014 + row * 0.0125, ringMax = Math.max(0, wall(h) - 0.016 - row * 0.0022);
        for (let r = 0; r <= ringMax + 1e-6; r += 0.0155) {
          const count = r === 0 ? 1 : Math.max(5, Math.round((2 * Math.PI * r) / 0.0152));
          for (let k = 0; k < count; k++, index++) {
            const angle = (k / count) * Math.PI * 2 + noise(index, 1) * 0.5 + row * 0.7, radius = Math.min(ringMax, r + (noise(index, 2) - 0.5) * 0.004);
            const size = 0.0058 + noise(index, 3) * 0.0012, lift = (noise(index, 4) - 0.5) * 0.004;
            const matrix = new THREE.Matrix4().compose(new THREE.Vector3(gx + Math.cos(angle) * radius, base + h + lift, gz + Math.sin(angle) * radius),
              new THREE.Quaternion().setFromEuler(new THREE.Euler(noise(index, 5) * 3, noise(index, 6) * 6.28, noise(index, 7) * 3)), new THREE.Vector3(size * 1.05, size * 0.82, size * 0.92));
            matrices.push(matrix); tints.push(noise(index, 8) < 0.34 ? light : dark);
          }
        }
      }
      const beans = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 }), matrices.length);
      matrices.forEach((m, i) => { beans.setMatrixAt(i, m); beans.setColorAt(i, tints[i]); });
      beans.name = "grinder-beans"; beans.castShadow = false; beans.receiveShadow = false; beans.computeBoundingSphere(); scene.add(beans); beansMesh = beans;
    }
    part("steel", new THREE.CylinderGeometry(0.03, 0.03, 0.02, 24).rotateX(Math.PI / 2).translate(gx, y0 + 0.19, gz + 0.087), { tile: 1 });
    part("steel", rodGeometry([gx, y0 + 0.13, gz + 0.085], [gx, y0 + 0.085, gz + 0.125], 0.017), { tile: 1 });
    slab("steel", [gx - 0.05, gx + 0.05], [y0 + 0.05, y0 + 0.056], [gz + 0.09, gz + 0.16], { tile: 1 }); // the cradle for the portafilter
  }

  // Cards 58 + 53 P2: a workable service run between grinder, wash area, prep cups and small glassware.
  {
    const z = BACK + 0.25, y = barTop;
    // Knock box, turned walnut tamper and bristle brush on a silicone tamping mat between the grinder and espresso machine.
    const matY = y + 0.004;
    slab("black", [-1.86, -1.60], [y, matY], [z - 0.16, z + 0.12], { tile: 1 });
    registerSupport("tamping-mat-on-backbar", "rest", { base: { x: -1.73, y, z: z - 0.02, radius: 0.12 }, surface: backBarSupport });
    // Hollow knock box with a dark coffee-puck bed and rubber-sleeved knock bar.
    part("black", weldSmooth(new THREE.LatheGeometry([
      [0, 0], [0.054, 0], [0.060, 0.012], [0.057, 0.092], [0.052, 0.095], [0.050, 0.088], [0.050, 0.032], [0, 0.032],
    ].map(([r, h]) => new THREE.Vector2(r, h)), 20)).translate(-1.73, matY, z + 0.04), { tile: 1 });
    part("steel", new THREE.TorusGeometry(0.054, 0.0024, 6, 24).rotateX(Math.PI / 2).translate(-1.73, matY + 0.094, z + 0.04), { tile: 1 });
    part("beans", new THREE.CylinderGeometry(0.048, 0.048, 0.012, 16).translate(-1.73, matY + 0.038, z + 0.04), { tile: 1 });
    part("black", rodGeometry([-1.78, matY + 0.074, z - 0.002], [-1.68, matY + 0.074, z + 0.082], 0.0065, 8), { tile: 1 });
    // Polished steel tamper with turned walnut handle.
    part("steel", new THREE.CylinderGeometry(0.029, 0.029, 0.011, 20).translate(-1.77, matY + 0.0055, z - 0.105), { tile: 1 });
    part("oakDark", weldSmooth(new THREE.LatheGeometry([
      [0.011, 0], [0.010, 0.016], [0.018, 0.044], [0.017, 0.064], [0.009, 0.074], [0.0005, 0.076],
    ].map(([r, h]) => new THREE.Vector2(r, h)), 16)).translate(-1.77, matY + 0.011, z - 0.105), { tile: 1 });
    // Counter sweep brush: oak handle with flared pale bristle fan.
    part("oak", rodGeometry([-1.67, matY + 0.006, z - 0.11], [-1.62, matY + 0.006, z - 0.125], 0.0045, 6), { tile: 1 });
    part("steel", rodGeometry([-1.63, matY + 0.006, z - 0.122], [-1.615, matY + 0.006, z - 0.126], 0.0055, 6), { tile: 1 });
    part("kraft", new THREE.ConeGeometry(0.011, 0.024, 10).rotateZ(Math.PI / 2 + 0.25).translate(-1.605, matY + 0.007, z - 0.128), { tile: 1 });
    // Pour-over kettle on a small induction hob, to the right of the barista robot, kept behind the visitor counter (Paul 2026-12-21: the little stove right of the record player, finer).
    // The hob is a 26 x 22 cm black body with a slim steel rim and front trim, four feet, two thin burner rings, a steel knob and a small lit dot; the gooseneck kettle stands on it: a belly with a base ring and a
    // steel band, a long arched spout, a lid with a wooden knob and a black handle held by two rivets.
    {
      const hx = 0.14, hy = y + 0.044; // the hob's top; the kettle stands on it
      slab("black", [0.01, 0.27], [y + 0.004, y + 0.040], [z - 0.11, z + 0.11], { tile: 1 });
      slab("steel", [0.008, 0.272], [y + 0.040, y + 0.044], [z - 0.112, z - 0.104], { tile: 1 }); slab("steel", [0.008, 0.272], [y + 0.040, y + 0.044], [z + 0.104, z + 0.112], { tile: 1 });
      slab("steel", [0.008, 0.016], [y + 0.040, y + 0.044], [z - 0.104, z + 0.104], { tile: 1 }); slab("steel", [0.264, 0.272], [y + 0.040, y + 0.044], [z - 0.104, z + 0.104], { tile: 1 });
      slab("steel", [0.012, 0.268], [y + 0.034, y + 0.037], [z + 0.110, z + 0.113], { tile: 1 }); // a slim steel trim along the front
      for (const [fx, fz] of [[0.03, z - 0.09], [0.25, z - 0.09], [0.03, z + 0.09], [0.25, z + 0.09]]) part("steel", new THREE.CylinderGeometry(0.011, 0.012, 0.004, 10).translate(fx, y + 0.002, fz), { tile: 1 });
      for (const [r, w] of [[0.074, 0.0016], [0.046, 0.0012]]) part("gold", new THREE.TorusGeometry(r, w, 5, 40).rotateX(Math.PI / 2).translate(hx, hy + 0.0005, z), { tile: 1 }); // the burner rings
      part("steel", new THREE.CylinderGeometry(0.0145, 0.0145, 0.016, 16).rotateX(Math.PI / 2).translate(0.215, y + 0.022, z + 0.118), { tile: 1 }); // the knob
      part("gold", new THREE.CylinderGeometry(0.0035, 0.0035, 0.004, 8).rotateX(Math.PI / 2).translate(0.172, y + 0.022, z + 0.1125), { tile: 1 }); // the lit dot
      // the kettle
      part("black", new THREE.LatheGeometry([[0, 0], [0.056, 0], [0.062, 0.010], [0.066, 0.040], [0.066, 0.070], [0.058, 0.102], [0.046, 0.116], [0.040, 0.120], [0, 0.120]].map(([r, h]) => new THREE.Vector2(r, h)), 24).translate(hx, hy, z), { tile: 1 });
      part("steel", new THREE.TorusGeometry(0.0665, 0.0022, 6, 28).rotateX(Math.PI / 2).translate(hx, hy + 0.058, z), { tile: 1 }); // a steel band round the belly
      part("steel", new THREE.TorusGeometry(0.060, 0.0022, 6, 28).rotateX(Math.PI / 2).translate(hx, hy + 0.008, z), { tile: 1 }); // the base ring
      part("steel", new THREE.CylinderGeometry(0.045, 0.045, 0.006, 20).translate(hx, hy + 0.123, z), { tile: 1 }); // the lid
      part("oakDeep", new THREE.SphereGeometry(0.0115, 12, 8).translate(hx, hy + 0.1335, z), { tile: 1 }); // its wooden knob
      part("steel", tubeGeometry([[hx - 0.058, hy + 0.030, z], [hx - 0.076, hy + 0.040, z], [hx - 0.093, hy + 0.070, z], [hx - 0.105, hy + 0.105, z], [hx - 0.116, hy + 0.127, z], [hx - 0.124, hy + 0.130, z]], 0.0062, 18, 6), { tile: 1 }); // the gooseneck spout
      part("black", new THREE.TorusGeometry(0.044, 0.0065, 6, 20, Math.PI).rotateZ(-Math.PI / 2).translate(hx + 0.058, hy + 0.066, z), { tile: 1 }); // the handle
      for (const dy of [0.03, 0.102]) part("steel", new THREE.SphereGeometry(0.0045, 8, 6).translate(hx + 0.064, hy + dy, z), { tile: 1 }); // its two rivets
    }
    // Pour-over station: digital coffee scale, tapered glass range server with brewed coffee, and ribbed cream V60 ceramic dripper.
    {
      const px = 0.38, scaleH = 0.015, sy = y + scaleH;
      slab("black", [px - 0.065, px + 0.065], [y, sy - 0.002], [z - 0.072, z + 0.072], { tile: 1 });
      slab("steel", [px - 0.056, px + 0.056], [sy - 0.002, sy], [z - 0.056, z + 0.048], { tile: 1 });
      slab("visor", [px - 0.045, px + 0.045], [sy - 0.002, sy + 0.0005], [z + 0.052, z + 0.068], { tile: 1 });
      part("warm", new THREE.BoxGeometry(0.028, 0.001, 0.004).translate(px, sy + 0.0006, z + 0.06), { tile: 1 });
      registerSupport("pourover-scale-on-backbar", "rest", { base: { x: px, y, z, radius: 0.065 }, surface: backBarSupport });
      // Tapered glass carafe with curved handle and amber-dark coffee brew inside.
      part("glass", weldSmooth(new THREE.LatheGeometry([
        [0, 0.001], [0.045, 0.001], [0.051, 0.012], [0.049, 0.042], [0.038, 0.082], [0.039, 0.094], [0.042, 0.097], [0.037, 0.097], [0.035, 0.082],
      ].map(([r, h]) => new THREE.Vector2(r, h)), 24)).translate(px, sy, z), { tile: 1 });
      part("glass", tubeGeometry([[px + 0.038, sy + 0.082, z], [px + 0.064, sy + 0.076, z], [px + 0.066, sy + 0.044, z], [px + 0.049, sy + 0.022, z]], 0.0042, 12, 6), { tile: 1 });
      part("coffee", new THREE.LatheGeometry([[0, 0.003], [0.047, 0.005], [0.047, 0.038], [0, 0.038]].map(([r, h]) => new THREE.Vector2(r, h)), 20).translate(px, sy, z), { tile: 1 });
      // Fluted ceramic V60 dripper with collar base, handle ring, folded paper filter and dark coffee grounds bed.
      const dy = sy + 0.095;
      part("ceramic", new THREE.CylinderGeometry(0.047, 0.048, 0.006, 24).translate(px, dy + 0.003, z), { tile: 1 });
      part("ceramic", weldSmooth(new THREE.LatheGeometry([
        [0.015, 0.004], [0.054, 0.066], [0.056, 0.068], [0.051, 0.068], [0.013, 0.006],
      ].map(([r, h]) => new THREE.Vector2(r, h)), 24)).translate(px, dy, z), { tile: 1 });
      part("ceramic", new THREE.TorusGeometry(0.018, 0.0038, 6, 16, Math.PI * 1.4).rotateZ(-Math.PI * 0.7).translate(px + 0.048, dy + 0.042, z), { tile: 1 });
      part("paper", new THREE.ConeGeometry(0.054, 0.074, 20, 1, true).rotateX(Math.PI).translate(px, dy + 0.042, z), { tile: 1 });
      part("beans", new THREE.CylinderGeometry(0.032, 0.016, 0.016, 16).translate(px, dy + 0.032, z), { tile: 1 });
    }
    // Charcoal silicone barista prep mat with drainage ribs so the white ceramic prep cups read crisply off the marble back bar.
    const prepMatY = y + 0.004;
    slab("black", [0.51, 1.13], [y, prepMatY], [z - 0.082, z + 0.082], { tile: 1 });
    for (const bx of [0.51, 1.124]) slab("black", [bx, bx + 0.006], [prepMatY, prepMatY + 0.0025], [z - 0.082, z + 0.082], { tile: 1 });
    for (const bz of [z - 0.082, z + 0.076]) slab("black", [0.51, 1.13], [prepMatY, prepMatY + 0.0025], [bz, bz + 0.006], { tile: 1 });
    for (let r = 0; r < 3; r++) {
      const rz = z - 0.034 + r * 0.034;
      slab("black", [0.525, 1.115], [prepMatY, prepMatY + 0.0008], [rz - 0.002, rz + 0.002], { tile: 1 });
    }
    registerSupport("barista-prep-mat-on-backbar", "rest", { base: { x: 0.82, y, z, radius: 0.08 }, surface: backBarSupport });
    // Natural barista prep layout: (1) two nested espresso demitasses stacked on the left, (2) a wide tulip latte bowl resting upside-down to drain, (3) a smooth glass tasting cup, and (4) a straight-sided mug on the right.
    {
      const addPrepCup = (pts, segs, cx, cy, cz, { mat = "ceramic", flip = false, handlePts = null, yaw = 0 } = {}) => {
        const g = weldSmooth(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), segs));
        if (flip) g.rotateX(Math.PI);
        part(mat, g.translate(cx, cy, cz), { tile: 1 });
        if (handlePts) {
          const curve = new THREE.CatmullRomCurve3(handlePts.map(([dx, dy]) => {
            const hy = flip ? -dy : dy;
            return new THREE.Vector3(cx + dx * Math.cos(yaw), cy + hy, cz + dx * Math.sin(yaw));
          }));
          part(mat, new THREE.TubeGeometry(curve, 14, 0.0042, 8, false), { tile: 1 });
        }
      };
      // 1. Stacked espresso pair (demitasse profile, 24 segments)
      const espPts = [[0, 0.001], [0.017, 0.001], [0.0195, 0.004], [0.022, 0.012], [0.0275, 0.044], [0.0285, 0.049], [0.0268, 0.051], [0.0245, 0.049], [0.020, 0.015], [0.015, 0.009], [0, 0.009]];
      const espGrip = [[0.026, 0.041], [0.040, 0.042], [0.048, 0.033], [0.046, 0.020], [0.036, 0.014], [0.023, 0.017]];
      addPrepCup(espPts, 24, 0.585, prepMatY, z + 0.008, { handlePts: espGrip, yaw: 0.42 });
      addPrepCup(espPts, 24, 0.587, prepMatY + 0.030, z + 0.005, { handlePts: espGrip, yaw: -0.48 });

      // 2. Inverted wide-bowl latte cup draining rim-down on the mat
      const lattePts = [[0, 0.002], [0.021, 0.002], [0.0225, 0.0004], [0.025, 0.0004], [0.0265, 0.004], [0.035, 0.017], [0.043, 0.036], [0.0455, 0.054], [0.045, 0.058], [0.0428, 0.059], [0.0408, 0.057], [0.0385, 0.038], [0.030, 0.020], [0.021, 0.012], [0, 0.011]];
      const latteGrip = [[0.042, 0.048], [0.056, 0.050], [0.065, 0.041], [0.063, 0.027], [0.051, 0.019], [0.036, 0.021]];
      addPrepCup(lattePts, 24, 0.77, prepMatY + 0.059, z - 0.007, { flip: true, handlePts: latteGrip, yaw: 2.38 });

      // 3. Smooth 24-segment flared glass tasting cup (handleless, with thick glass base)
      const glassPts = [[0, 0.001], [0.024, 0.001], [0.0255, 0.004], [0.030, 0.058], [0.0325, 0.064], [0.0305, 0.0655], [0.0285, 0.0635], [0.0245, 0.014], [0.020, 0.010], [0, 0.010]];
      addPrepCup(glassPts, 24, 0.945, prepMatY, z + 0.012, { mat: "glass" });

      // 4. Straight-sided cylindrical stoneware mug on the right
      const mugPts = [[0, 0.001], [0.031, 0.001], [0.0335, 0.004], [0.0345, 0.078], [0.0355, 0.082], [0.0335, 0.0835], [0.0312, 0.0815], [0.030, 0.012], [0.026, 0.008], [0, 0.008]];
      const mugGrip = [[0.034, 0.068], [0.052, 0.069], [0.059, 0.054], [0.059, 0.032], [0.050, 0.020], [0.033, 0.022]];
      addPrepCup(mugPts, 24, 1.062, prepMatY, z - 0.008, { handlePts: mugGrip, yaw: 2.72 });
    }
    for (let i = 0; i < 3; i++) part("ceramic", new THREE.LatheGeometry([[0, 0], [0.034, 0], [0.061, 0.008], [0.062, 0.012]].map(([r, h]) => new THREE.Vector2(r, h)), 16).translate(1.2, y + i * 0.012, z), { tile: 1 });
    part("ceramic", new THREE.CylinderGeometry(0.023, 0.023, 0.075, 12, 1, true).translate(1.34, y + 0.038, z), { tile: 1 });
    for (let i = 0; i < 5; i++) part("steel", rodGeometry([1.33 + i * 0.004, y + 0.015, z], [1.30 + i * 0.01, y + 0.13, z + 0.006], 0.0015, 5), { tile: 1 });
    // A shallow dark wash basin with a steel rim, an arched faucet and tap.
    slab("black", [1.57, 2.11], [y + 0.002, y + 0.006], [z - 0.15, z + 0.15]);
    for (const x of [1.56, 2.10]) slab("steel", [x, x + 0.012], [y + 0.006, y + 0.025], [z - 0.16, z + 0.16]);
    for (const zz of [z - 0.16, z + 0.15]) slab("steel", [1.56, 2.11], [y + 0.006, y + 0.025], [zz, zz + 0.012]);
    part("steel", tubeGeometry([[1.88, y + 0.018, z - 0.2], [1.88, y + 0.18, z - 0.2], [1.88, y + 0.24, z - 0.13], [1.88, y + 0.18, z - 0.055]], 0.009, 16, 6), { tile: 1 });
    part("steel", new THREE.CylinderGeometry(0.015, 0.015, 0.016, 12).translate(1.77, y + 0.01, z - 0.19), { tile: 1 });
    // A drain and a small working set make the wash area read as a used cafe sink, without another material or draw call.
    part("steel", new THREE.TorusGeometry(0.023, 0.003, 5, 18).rotateX(Math.PI / 2).translate(1.84, y + 0.009, z), { tile: 1 });
    for (const dx of [-0.009, 0, 0.009]) part("steel", rodGeometry([1.84 + dx, y + 0.009, z - 0.012], [1.84 + dx, y + 0.009, z + 0.012], 0.0015, 5), { tile: 1 });
    part("oakDeep", new THREE.CylinderGeometry(0.029, 0.032, 0.102, 16).translate(2.19, y + 0.053, z - 0.11), { tile: 1 });
    part("paper", new THREE.CylinderGeometry(0.0305, 0.031, 0.031, 16, 1, true).translate(2.19, y + 0.049, z - 0.11), { tile: 1 });
    part("black", new THREE.CylinderGeometry(0.019, 0.019, 0.012, 12).translate(2.19, y + 0.111, z - 0.11), { tile: 1 });
    part("steel", rodGeometry([2.19, y + 0.117, z - 0.11], [2.19, y + 0.143, z - 0.11], 0.003, 6), { tile: 1 });
    part("steel", rodGeometry([2.19, y + 0.143, z - 0.11], [2.16, y + 0.143, z - 0.11], 0.003, 6), { tile: 1 });
    slab("leafDark", [2.13, 2.205], [y + 0.002, y + 0.015], [z + 0.08, z + 0.135], { tile: 1 });
    slab("paper", [2.134, 2.201], [y + 0.015, y + 0.019], [z + 0.083, z + 0.132], { tile: 1 });
    slab("paper", [1.41, 1.52], [y + 0.002, y + 0.009], [z + 0.055, z + 0.14], { tile: 1 });
    // Three water glasses at the far right, spaced away from the wash basin.
    for (const x of [2.28, 2.47, 2.66]) part("glass", new THREE.CylinderGeometry(0.038, 0.031, 0.085, 12, 1, true).translate(x, y + 0.043, z), { tile: 1 });
    // Draped, softly pleated barista wiping towels hanging on brass-tipped pegs below the menus.
    for (const [tx, matKey, stripeKey, drop, phase] of [[0.52, "paper", "scarf", 0.215, 0.4], [0.72, "scarf", "paper", 0.195, 1.9]]) {
      part("black", new THREE.CylinderGeometry(0.011, 0.012, 0.008, 12).rotateX(Math.PI / 2).translate(tx, 1.40, BACK + 0.012), { tile: 1 });
      part("black", rodGeometry([tx, 1.40, BACK + 0.014], [tx, 1.40, BACK + 0.058], 0.0045, 8), { tile: 1 });
      part("gold", new THREE.SphereGeometry(0.007, 10, 6).translate(tx, 1.40, BACK + 0.061), { tile: 1 });
      const towelGeo = (yStart, yEnd, zBias) => {
        const g = new THREE.PlaneGeometry(1, 1, 10, 12), pos = g.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const u = pos.getX(i) * 2; // -1..1 across width
          const t = 0.5 - pos.getY(i); // 0 at hook, 1 at bottom hem
          const frac = yStart + t * (yEnd - yStart);
          const halfW = 0.009 + Math.pow(frac, 0.65) * 0.036;
          const fold = Math.sin(u * Math.PI * 1.65 + phase) * 0.0075 * Math.pow(frac, 0.8) + Math.cos(u * Math.PI * 2.8 - phase) * 0.0025 * frac;
          const hangZ = BACK + 0.044 + (1 - Math.pow(frac, 0.5)) * 0.014 + fold + zBias;
          pos.setXYZ(i, tx + u * halfW, 1.396 - frac * drop, hangZ);
        }
        g.computeVertexNormals();
        return g;
      };
      part(matKey, towelGeo(0, 1, 0), { tile: 1 });
      part(stripeKey, towelGeo(0.84, 0.90, 0.0012), { tile: 1 });
    }
    // A small lidded waste bin sits beside the back bar, outside the robots' floor clearance.
    part("steel", new THREE.CylinderGeometry(0.115, 0.105, 0.34, 16, 1, true).translate(2.75, 0.17, -1.44), { tile: 1 });
    part("black", new THREE.CylinderGeometry(0.118, 0.118, 0.018, 16).translate(2.75, 0.349, -1.44), { tile: 1 });
  }

  // Curved pastry case on an oak base, with a suspended glass shelf.
  {
    const x0 = 1.2, x1 = 2.3, cx = (x0 + x1) / 2, zb = c.z0 + 0.06, zf = c.z1 - 0.04, base = top + 0.04, Hh = 0.5, R = 0.2, arcSteps = 12;
    slab("oak", [x0, x1], [top, base], [zb - 0.02, zf + 0.02], { grain: "x" });
    const profile = [[zb, base], [zb, base + Hh], [zf - R, base + Hh]];
    for (let i = 1; i <= arcSteps; i++) { const a = (i / arcSteps) * (Math.PI / 2); profile.push([zf - R + R * Math.sin(a), base + Hh - R + R * Math.cos(a)]); }
    profile.push([zf, base]);
    const sideShape = new THREE.Shape(profile.map((p) => new THREE.Vector2(p[0], p[1])));
    // Eight-millimetre side panes: the edge catches light at oblique angles.
    for (const x of [x0 + 0.016, x1 - 0.008]) part("caseGlass", new THREE.ExtrudeGeometry(sideShape,
      { depth: 0.008, bevelEnabled: false, curveSegments: 6 }).rotateY(-Math.PI / 2).translate(x, 0, 0), { tile: 1 });
    // The curved front and top: a strip along the profile from the front foot, up and round, to the back top edge.
    const path = profile.slice(1).reverse();
    const vertices = [], normals = [], indices = [];
    path.forEach(([z, y], i) => {
      // Offset along the arc normal so the 8 mm pane stays thick over the horizontal top.
      const angle = THREE.MathUtils.clamp((i - 1) / arcSteps, 0, 1) * Math.PI / 2;
      const ny = Math.sin(angle), nz = Math.cos(angle);
      for (const inset of [0, 0.008]) {
        const sign = inset ? -1 : 1;
        for (const x of [x0 + 0.016, x1 - 0.016]) {
          vertices.push(x, y - inset * ny, z - inset * nz);
          normals.push(0, sign * ny, sign * nz);
        }
      }
      if (i) {
        const k = (i - 1) * 4;
        indices.push(k, k + 1, k + 4, k + 1, k + 5, k + 4,
          k + 2, k + 6, k + 3, k + 3, k + 6, k + 7,
          k, k + 4, k + 2, k + 2, k + 4, k + 6,
          k + 1, k + 3, k + 5, k + 3, k + 7, k + 5);
      }
    });
    const end = (path.length - 1) * 4;
    indices.push(0, 2, 1, 1, 2, 3, end, end + 1, end + 2, end + 1, end + 3, end + 2);
    const front = new THREE.BufferGeometry(); front.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3)); front.setIndex(indices);
    front.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
    part("caseGlass", front, { tile: 1 });
    // Steel frame: rods along the profile at both ends, plus rods across the front foot, the top front edge and the back top edge.
    for (const x of [x0 + 0.012, x1 - 0.012]) {
      // Bend the front corner as one tube, without twelve internal end caps.
      for (const i of [1, 2, profile.length - 1]) {
        const [z0, y0] = profile[i - 1], [z1, y1] = profile[i];
        part("black", rodGeometry([x, y0, z0], [x, y1, z1], 0.006), { tile: 1 });
      }
      part("black", new THREE.TorusGeometry(R, .006, 8, arcSteps, Math.PI / 2)
        .rotateY(-Math.PI / 2).translate(x, base + Hh - R, zf - R), { tile: 1 });
    }
    for (const p of [[zf, base], [zb, base + Hh], [zf, base + Hh - R]]) part("black", rodGeometry([x0 + 0.012, p[1], p[0]], [x1 - 0.012, p[1], p[0]], 0.006), { tile: 1 });
    const shelfY = base + 0.28;
    slab("caseGlass", [x0 + 0.016, x1 - 0.016], [shelfY - 0.003, shelfY + 0.003], [zb + 0.01, zf - 0.015], { tile: 1 });
    // Polished green edge on the exposed 6 mm shelf.
    part("loungeDetail", colorize(new THREE.BoxGeometry(x1 - x0 - 0.04, 0.006, 0.001)
      .translate(cx, shelfY, zf - 0.0145), 0x69978a), { tile: 1 });
    // A thin smoked-clay display liner leaves the glass edge visible and gives the pale pastries a quiet backdrop.
    part("loungeDetail", colorize(new THREE.BoxGeometry(x1 - x0 - 0.09, 0.002, zf - zb - 0.10)
      .translate(cx, shelfY + 0.0025, (zb + zf) / 2), 0x80685b), { tile: 1 });
    part("steel", rodGeometry([x0 + 0.014, shelfY + 0.006, zf - 0.015], [x1 - 0.014, shelfY + 0.006, zf - 0.015], 0.0045), { tile: 1 });
    for (const x of [x0 + 0.014, x1 - 0.014]) slab("black", [x - 0.006, x + 0.006], [shelfY - 0.012, shelfY], [zb + 0.01, zf - 0.015], { tile: 1 });
    // Warm strip light under the top front edge.
    slab("warm", [x0 + 0.06, x1 - 0.06], [base + Hh - 0.02, base + Hh - 0.012], [zf - R - 0.02, zf - R + 0.03], { tile: 1 });
    const plates = [[1.32, shelfY + 0.003], [1.52, shelfY + 0.003], [1.98, shelfY + 0.003], [1.74, shelfY + 0.024], [2.17, shelfY + 0.018], [1.5, base], [1.95, base]];
    const pz = (zb + zf) / 2 + 0.01;
    const macarons = [[1.286, pz - 0.027, 0xc98684], [1.344, pz - 0.027, 0x8da98b],
      [1.286, pz + 0.031, 0xd2a25e], [1.344, pz + 0.031, 0x9b839f]];
    const rolls = [[pz - .045, .12], [pz + .035, -.18]];
    for (const [px, py] of plates) {
      if (py > shelfY + 0.01) part("ceramic", new THREE.CylinderGeometry(0.052, 0.06, py - shelfY, 16).translate(px, shelfY + (py - shelfY) / 2, pz), { tile: 1 });
      if (px !== 1.32 && px !== 1.52) {
        part("loungeDetail", colorize(new THREE.CylinderGeometry(0.094, 0.087, 0.009, 24).translate(px, py + 0.0045, pz), 0x776054), { tile: 1 });
        continue;
      }
      // Bake contact shading into the clay on the two mixed pastry plates.
      // The lip rises beyond the flat well. The support height stays at 9 mm.
      const rings = 10;
      const rim = [[0, 0], [.083, 0], [.092, .005], [.094, .009], [.093, .011], [.09, .011]];
      for (let i = rings; i >= 0; i--) rim.push([.086 * i / rings, .009]);
      const dish = colorize(new THREE.LatheGeometry(rim.map(([r, y]) => new THREE.Vector2(r, y)), 24), 0x776054);
      const { position, color } = dish.attributes;
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i), z = position.getZ(i);
        let shade = position.getY(i) > .01 ? 1.38 : 1;
        if (px === 1.32) {
          for (const [mx, mz] of macarons) {
            shade -= .65 * Math.exp(-((Math.hypot(x + px - mx, z + pz - mz) / .024) ** 4));
          }
        } else {
          for (const [cz, turn] of rolls) {
            const cross = z + pz - cz + .013 + x * Math.sin(turn) - 4 * x * x;
            shade -= .76 * Math.exp(-((x / .056) ** 4 + (cross / .023) ** 2));
          }
        }
        color.setXYZ(i, color.getX(i) * shade, color.getY(i) * shade, color.getZ(i) * shade);
      }
      part("loungeDetail", dish.translate(px, py, pz), { tile: 1 });
    }
    const croissant = (x, y, z, turn) => {
      // Roll the pastry skin on a diagonal and close the ends. The baked base
      // flattens onto each plate at the same height as the support checks below.
      const positions = [], colors = [], indices = [], tint = new THREE.Color();
      const butter = new THREE.Color(0xffce77), crust = new THREE.Color(0x923713);
      const along = 42, around = 12;
      for (let i = 0; i <= along; i++) {
        const t = i / along, u = 2 * t - 1, swell = Math.sin(Math.PI * t) ** .76;
        for (let j = 0; j < around; j++) {
          const theta = j * 2 * Math.PI / around, up = Math.sin(theta), side = Math.cos(theta);
          const phase = t * Math.PI * 14 + side * (1.4 - 1.2 * u) - .96 * u * up + .52 * Math.sin(9 * t) + 2 * turn;
          const fold = Math.cos(phase) + .32 * Math.sin(2 * phase);
          const radius = (.002 + .025 * swell) * (1 - .098 * fold);
          const rise = .006 + .016 * swell + up * radius;
          positions.push(.079 * Math.sin(1.05 * u), Math.max(0, rise) - .0078, -.013 + .037 * u * u + side * radius);
          const bake = .49 + .16 * up - .28 * fold + .094 * Math.sin(3 * theta + 4 * u) + .06 * Math.sin(i * 27 + j * 13);
          tint.copy(butter).lerp(crust, THREE.MathUtils.clamp(bake, .02, .98));
          tint.multiplyScalar(.67 + .33 * THREE.MathUtils.smoothstep(rise, 0, .012));
          colors.push(tint.r, tint.g, tint.b);
          const a = i * around + j, b = i * around + (j + 1) % around;
          if (i) indices.push(a - around, a, b - around, a, b, b - around);
        }
      }
      const end = along * around;
      for (let j = 1; j < around - 1; j++) indices.push(0, j, j + 1, end, end + j + 1, end + j);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      g.setIndex(indices); g.computeVertexNormals();
      part("croissant", g.rotateY(turn).translate(x, y, z), { tile: 1 });
    };
    // Paul 2026-11-18 (pastry polish): the two croissants on the 1.52 plate were 11 mm into it and 6 mm over it (one leaned on the other). Both now lie side by side on the plate,
    // their lowest point (y - 7.8 mm) 0.5 mm into its top (shelfY + 12 mm), 80 mm apart so they no longer meet.
    const CROISSANT_Y = shelfY + 0.012 + 0.0078 - 0.0005;
    for (const [z, turn] of rolls) croissant(1.52, CROISSANT_Y, z, turn);
    const detail = (g, hex) => part("loungeDetail", colorize(g, hex), { tile: 1 });
    // Four small macarons on their own plate add colour without hiding the larger pastries.
    for (const [mx, mz, shell] of macarons) {
      // A single turned profile carries both domed shells, the ruffled
      // feet and the recessed ganache. Measurements below are in millimetres.
      const profile = [[0, 0], [14, 0], [20, 2], [23, 5], [22.5, 7],
        [21, 7.6], [22, 8.7], [20, 9.4], [18.8, 9.6], [19.6, 12], [19, 14.1],
        [20.5, 14.3], [22, 15.5], [21, 16.4], [23, 17.6], [22, 20],
        [18, 22.5], [11, 24], [0, 24.5]];
      const sweet = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r / 1000, h / 1000)), 20);
      const pos = sweet.attributes.position, colors = [], pigment = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        const h = profile[i % profile.length][1];
        const foot = (h >= 7.6 && h <= 9.4) || (h >= 14.3 && h <= 16.4);
        const ripple = Math.sin(9 * Math.atan2(pos.getZ(i), pos.getX(i)) + mx * 12 + h);
        const scale = foot ? 1 + .035 * ripple : 1;
        pos.setXYZ(i, pos.getX(i) * scale, pos.getY(i), pos.getZ(i) * scale);
        pigment.setHex(h > 9.4 && h < 14.3 ? 0xffecd4 : shell);
        pigment.multiplyScalar(foot ? .65 + .26 * ripple : .78 + h * .014);
        colors.push(pigment.r, pigment.g, pigment.b);
      }
      sweet.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      sweet.computeVertexNormals();
      part("loungeDetail", sweet.rotateY(Math.PI).translate(mx, shelfY + .0115, mz));
    }
    // Fruit tart, two small French tarts and a layered slice fill the raised upper plates.
    const tart = (x, y, z, radius) => {
      const crust = new THREE.CylinderGeometry(radius, radius * 0.86, 0.026, 48);
      const pos = crust.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const flute = 1 + 0.045 * Math.cos(12 * Math.atan2(pos.getZ(i), pos.getX(i)));
        pos.setXYZ(i, pos.getX(i) * flute, pos.getY(i), pos.getZ(i) * flute);
      }
      crust.computeVertexNormals();
      detail(crust.translate(x, y, z), 0xb86529);
      detail(new THREE.CylinderGeometry(radius * 0.83, radius * 0.83, 0.006, 24).translate(x, y + 0.015, z), 0xffda83);
      const rim = Array.from({ length: 33 }, (_, i) => {
        const a = i * Math.PI / 16, r = radius * (0.93 + 0.035 * Math.cos(a * 12));
        return [x + Math.cos(a) * r, y + 0.014 + 0.0015 * Math.cos(a * 12), z + Math.sin(a) * r];
      });
      part("cookie", tubeGeometry(rim, 0.006, 48, 6), { tile: 1 });
    };
    // Seated (Paul 2026-11-18: the upper cakes floated 15 to 19 mm over their plates): a tart's 26 mm shell is centred on y, so y = plate top + 13 mm - 0.5 mm.
    const plateTop = (px) => plates.find(([x, y]) => x === px && y > shelfY)[1] + 0.009, seat = (px) => plateTop(px) + 0.013 - 0.0005;
    const bigTartY = seat(1.74), smallTartY = seat(2.17);
    tart(1.75, bigTartY, pz, 0.062);
    // Twisted ridges from a star piping tip. The base sits on custard or icing.
    const cream = (x, y, z, r) => {
      const dollop = new THREE.LatheGeometry([[0, 0], [.86, 0], [1, .35], [.73, .8], [.33, 1.13], [0, 1.38]]
        .map(([u, v]) => new THREE.Vector2(u * r, v * r)), 24);
      const pos = dollop.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const h = pos.getY(i) / r;
        const fold = 1 + .16 * Math.cos(6 * Math.atan2(pos.getX(i), pos.getZ(i)) + 4 * h);
        pos.setXYZ(i, pos.getX(i) * fold + .12 * r * h * h, pos.getY(i), pos.getZ(i) * fold);
      }
      dollop.computeVertexNormals();
      detail(dollop.translate(x, y, z), 0xfff1d8);
    };
    cream(1.75, bigTartY + 0.018, pz, 0.018);
    for (let i = 0; i < 9; i++) {
      const a = i * Math.PI * 2 / 9, r = [0.012, 0.010, 0.011][i % 3];
      const height = i % 3 === 0 ? 0.016 : r;
      detail(new THREE.SphereGeometry(1, 10, 7).scale(r, height, r)
        .translate(1.75 + Math.cos(a) * 0.036, bigTartY + 0.017 + height, pz + Math.sin(a) * 0.036),
        [0xc62131, 0x343356, 0xf69917][i % 3]);
    }
    for (const [x, z] of [[2.13, pz - 0.036], [2.20, pz - 0.036], [2.13, pz + 0.035], [2.20, pz + 0.035]]) {
      tart(x, smallTartY, z, 0.026);
      cream(x, smallTartY + 0.018, z, 0.015);
    }
    // A cut wedge shows its sponge, cream and fruit layers on both exposed faces.
    const WEDGE_X = 2.0, cakeBase = plateTop(1.98) - 0.0005;
    const cakeOutline = new THREE.Shape();
    cakeOutline.moveTo(-0.057, 0.039); cakeOutline.lineTo(0.057, 0.039);
    cakeOutline.lineTo(0.006, -0.073); cakeOutline.quadraticCurveTo(0, -0.080, -0.006, -0.073);
    cakeOutline.closePath();
    // Stack from the plate up, counting both bevels in each layer's height.
    let cakeTop = cakeBase;
    for (const [height, hex] of [[0.014, 0x91401e], [0.009, 0xffefd7], [0.006, 0x971d36],
      [0.013, 0xc57232], [0.009, 0xffefd7], [0.005, 0x76202e]]) {
      const bevel = 0.0007;
      const layer = new THREE.ExtrudeGeometry(cakeOutline, { depth: height - 2 * bevel, bevelEnabled: true,
        bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 4 });
      detail(layer.rotateX(-Math.PI / 2).translate(WEDGE_X, cakeTop + bevel, pz - 0.01), hex);
      cakeTop += height;
    }
    for (const dx of [-0.026, 0.026]) cream(WEDGE_X + dx, cakeTop, pz - 0.026, 0.011);
    const berry = new THREE.SphereGeometry(0.013, 16, 12);
    const skin = berry.attributes.position;
    for (let i = 0; i < skin.count; i++) {
      const width = 1 + 0.29 * skin.getY(i) / 0.013;
      skin.setXYZ(i, skin.getX(i) * width, skin.getY(i) * 1.22, skin.getZ(i) * width);
    }
    berry.computeVertexNormals();
    detail(berry.translate(WEDGE_X, cakeTop + 0.014, pz - 0.018), 0xbc1728);
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      detail(new THREE.SphereGeometry(1, 8, 4).scale(0.007, 0.0014, 0.003)
        .translate(0.005, 0, 0).rotateZ(-0.31).rotateY(angle)
        .translate(WEDGE_X, cakeTop + 0.030, pz - 0.018), 0x597134);
    }
    for (const [dx, dz] of [[-0.010, 0.005], [0.010, 0.010]]) {
      detail(new THREE.SphereGeometry(0.008, 10, 8).translate(WEDGE_X + dx, cakeTop + 0.0075, pz + dz), 0x343356);
    }
    // Contact checks (physics audit, 'rest'): each seated cake's lowest point against its plate top, inside the plate.
    const onPlate = (name, x, y, z, radius, px) => registerSupport(name, "rest", { base: { x, y, z, radius }, surface: { shape: "circle", x: px, y: plateTop(px), z: pz, radius: 0.09 } });
    onPlate("pastry-seat-fruit-tart", 1.75, bigTartY - 0.013, pz, 0.062, 1.74);
    for (const [x, z] of [[2.13, pz - 0.036], [2.20, pz - 0.036], [2.13, pz + 0.035], [2.20, pz + 0.035]]) onPlate(`pastry-seat-small-tart-${x}-${z > pz ? "front" : "back"}`, x, smallTartY - 0.013, z, 0.026, 2.17);
    onPlate("pastry-seat-cake-wedge", WEDGE_X, cakeBase, pz + 0.01, 0.06, 1.98);
    // Pastry polish: the macarons and croissants on the upper plates, and the muffins, bottles and other lower-shelf pieces against what they stand on.
    for (const [mx, mz] of macarons) onPlate(`pastry-seat-macaron-${mx}-${mz > pz ? "front" : "back"}`, mx, shelfY + .0115, mz, .023, 1.32);
    for (const [z] of rolls) onPlate(`pastry-seat-croissant-${z > pz ? "front" : "back"}`, 1.52, CROISSANT_Y - .0078, z - .013, .02, 1.52);
    const onLower = (name, x, y, z, radius, surface) => registerSupport(name, "rest", { base: { x, y, z, radius }, surface });
    const muffin = (x, y, z) => {
      const cup = new THREE.CylinderGeometry(0.037, 0.026, 0.042, 40, 1, true).toNonIndexed();
      const pos = cup.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const fold = 1 + 0.045 * Math.cos(20 * Math.atan2(pos.getZ(i), pos.getX(i)));
        pos.setXYZ(i, pos.getX(i) * fold, pos.getY(i), pos.getZ(i) * fold);
      }
      cup.computeVertexNormals();
      part("muffinCup", cup.translate(x, y + 0.021, z), { tile: 1 });
      const dome = new THREE.SphereGeometry(0.043, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
      dome.scale(1, 0.85, 1);
      part("muffin", dome.translate(x, y + 0.038, z), { tile: 1 });
      // Embed the chips in the actual ellipsoid rather than a flat ring below its crust.
      for (let i = 0; i < 6; i++) {
        const a = i * 2.4 + x * 19, r = 0.009 + i * 0.005;
        const rise = 0.85 * Math.sqrt(0.043 ** 2 - r ** 2);
        part("chip", new THREE.SphereGeometry(0.005, 6, 5)
          .translate(x + Math.cos(a) * r, y + 0.038 + rise - 0.002, z + Math.sin(a) * r), { tile: 1 });
      }
    };
    muffin(1.46, base + 0.0085, pz - 0.015); muffin(1.545, base + 0.0085, pz + 0.028); // on the plate top (base + 9 mm), 0.5 mm in; the second moved 1.6 cm in so its foot no longer hangs past the plate rim
    // Paul 2026-11-18: the bottom shelf looked thin; the muffin is the pastry it already repeats, so four more stand in a back row on the oak (0.5 mm in), clear of the plate
    // and the canelé basket. They are baked into the same muffin, cup and chip batches, so the draw calls do not change.
    const BACK_MUFFINS = [[1.30, pz - 0.15], [1.40, pz - 0.165], [1.50, pz - 0.15], [1.60, pz - 0.165]];
    for (const [x, z] of BACK_MUFFINS) muffin(x, base - 0.0005, z);
    // Low basket of six dark canelés beside the muffins.
    part("kraft", new THREE.CylinderGeometry(0.075, 0.068, 0.018, 18).translate(1.78, base + 0.0085, pz - 0.065), { tile: 1 }); // on the oak, 0.5 mm in (it hung 11 mm over)
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI * 2 / 6;
      part("chip", new THREE.CylinderGeometry(0.018, 0.014, 0.038, 9).translate(1.78 + Math.cos(a) * 0.042, base + 0.0175 + 0.019 - 0.0005, pz - 0.065 + Math.sin(a) * 0.042), { tile: 1 });
    }
    const cookie = (x, y, z) => { part("cookie", new THREE.CylinderGeometry(0.036, 0.036, 0.012, 20).translate(x, y + 0.006, z), { tile: 1 }); for (let i = 0; i < 4; i++) part("chip", new THREE.SphereGeometry(0.0055, 6, 5).translate(x + Math.cos(i * 1.7) * 0.02, y + 0.013, z + Math.sin(i * 1.7) * 0.02), { tile: 1 }); };
    // on the oak (they hung 10 mm over it); the middle one leans on the other two, 0.5 mm into each
    cookie(1.62, base - 0.0005, pz + 0.07); cookie(1.68, base + 0.0115, pz + 0.08); cookie(1.72, base - 0.0005, pz + 0.045);
    // Paul 2026-11-18, a few more pastries in the existing batches: a plate at the free left end of the lower shelf (on the oak at 0 mm) with a croissant (its tube's
    // lowest point is y - 0.0078; 0.8 mm into the plate) and two cookies.
    part("ceramic", new THREE.CylinderGeometry(0.075, 0.07, 0.009, 24).translate(1.31, base + 0.0045, pz + 0.02), { tile: 1 });
    croissant(1.31, base + 0.009 + 0.0078 - 0.0008, pz + 0.0, 0.15);
    cookie(1.285, base + 0.0085, pz + 0.075); cookie(1.345, base + 0.0085, pz + 0.07);
    // Two petite éclairs sit at the front of the lower shelf, clear of the bottle tray.
    for (const [ex, glaze] of [[1.78, 0x8a4d34], [1.84, 0xe9d3a5]]) {
      part("cookie", new THREE.CapsuleGeometry(0.012, 0.044, 4, 8).rotateZ(Math.PI / 2).translate(ex, base + 0.0115, pz + 0.13), { tile: 1 });
      detail(new THREE.SphereGeometry(1, 12, 8).scale(0.034, 0.004, 0.011).translate(ex, base + 0.0235, pz + 0.13), glaze);
    }
    // Paul 2026-11-22 (the quick bread of Room 03, a golden loaf with one long crack along the top): it lies lengthways in the back strip of the upper glass shelf, behind the plates, and two cut slices
    // lie in the front strip. Nothing that was in the case moved; the loaf is 9 cm wide in a 16 cm strip, the slices 7 cm deep in a 13 cm strip. The crust is baked into vertex colours (the croissant batch).
    {
      const LX = 1.43, LZ = pz - 0.17, LY = shelfY + 0.003 - 0.0005;
      // The loaf and the two slices share a cross-section. Each row is the
      // offset from the centre and the rise in millimetres. The score is
      // part of the dough, so the exposed crumb follows the split at both ends.
      const outline = [[-38, 0], [-43, 4], [-45, 32], [-43, 39], [-34, 47],
        [-18, 53], [-9, 55], [-5, 50], [0, 46], [5, 51], [10, 54], [20, 52],
        [35, 46], [43, 38], [45, 32], [43, 4], [38, 0]];
      const makeLoaf = (slice) => {
        const pos = [], colors = [], idx = [], tint = new THREE.Color();
        const n = outline.length;
        const sections = slice ? [[-7, .96], [-6, 1], [5.7, 1], [7, .97], [7.1, .90], [7.2, .84], [7.35, .58]]
          : [[-100, .88], [-98, .95], [-94, .99], ...Array.from({length: 13}, (_, i) => [(i - 6) * 15, 1]), [94, .99], [98, .95], [100, .88]];
        sections.forEach(([length, scale], i) => {
          outline.forEach(([side, rise], j) => {
            const split = rise >= 46 && Math.abs(side) <= 5;
            const wave = Math.sin(.29 * length + j * 1.7);
            const height = slice ? (rise - 27) * scale + 27 : rise * scale + (rise > 32 ? wave * (split ? 1.7 : .8) : 0);
            pos.push(length / 1000, height / 1000, (side * scale + (split ? .9 * wave : 0)) / 1000);
            const crumb = slice && i >= 5;
            tint.setHex(crumb ? 0xffdb94 : split ? (side === 0 ? 0x8a411e : 0xe9ad55) : rise > 38 ? 0xae561c : 0xc98130);
            tint.multiplyScalar((rise < 5 && !crumb ? .66 : .95) + .08 * wave);
            colors.push(tint.r, tint.g, tint.b);
            const a = i * n + j, b = i * n + (j + 1) % n;
            if (i) idx.push(a - n, b - n, a, a, b - n, b);
          });
        });
        // Fans meet at the middle of each end cap, below the score.
        for (const end of [0, 1]) {
          const at = end * (sections.length - 1) * n, centre = pos.length / 3;
          pos.push(end ? (slice ? .0074 : .1) : (slice ? -.007 : -.1), .025, 0);
          tint.setHex(end && slice ? 0xffe3a3 : 0xbd7730);
          colors.push(tint.r, tint.g, tint.b);
          for (let j = 0; j < n; j++) {
            const a = at + j, b = at + (j + 1) % n;
            if (end) idx.push(centre, a, b); else idx.push(centre, b, a);
          }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
        g.setIndex(idx); g.computeVertexNormals();
        return g;
      };
      part("croissant", makeLoaf(false).rotateY(.08).translate(LX, LY, LZ), { tile: 1 });
      registerSupport("pastry-quick-bread-shelf", "rest", { base: { x: LX, y: LY, z: LZ, radius: 0.047 }, surface: { shape: "box", x0: x0 + 0.014, x1: x1 - 0.014, z0: zb + 0.01, z1: zf - 0.015, y: shelfY + 0.003 } });
      for (const [sx, sz, yaw] of [[1.37, pz + 0.16, 0.2], [1.47, pz + 0.175, -0.15]]) {
        const slice = makeLoaf(true).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).translate(0, .007, -.027);
        part("croissant", slice.rotateY(yaw).translate(sx, LY, sz), { tile: 1 });
      }
    }
    // A compact bottle tray: four generic green sparkling waters and two clear mineral waters.
    // The lower pastries sit on a matching thin liner; the bottle tray keeps its own lighter finish.
    part("loungeDetail", colorize(new THREE.BoxGeometry(0.58, 0.0015, 0.36)
      .translate(1.53, base - 0.00025, pz), 0x80685b), { tile: 1 });
    slab("kraft", [1.87, 2.27], [base + 0.0088, base + 0.018], [pz - 0.105, pz + 0.105], { tile: 1 }); // bottom 0.2 mm into the plate under it (it hung 1 mm over)
    // Four green sparkling waters, then (Paul 2026-11-18) two small still waters in place of the plain clear ones: Room 03's Evian-style bottle by its record player
    // (the same lathe profile, grip ribs, water to the shoulder and fluted cap) at 0.8 scale, so its 248 mm fits under the glass shelf with 11 mm to spare, with a
    // "Shanghai Slowly Cafe" label drawn on a canvas.
    const WATER_X = [2.06, 2.18], WATER_S = 0.8;
    for (let i = 0; i < 4; i++) {
      const x = 1.94 + (i % 3) * 0.12, z = pz + (i < 3 ? -0.055 : 0.055);
      const tilt = i === 3 ? 0.09 : 0; // the fourth bottle leans slightly
      // One continuous bottle profile gives the foot, shoulder, neck and rolled lip real silhouettes.
      const bottle = new THREE.LatheGeometry([[0.018, 0], [0.027, 0.004], [0.031, 0.012],
        [0.031, 0.152], [0.028, 0.171], [0.014, 0.19], [0.012, 0.202],
        [0.012, 0.236], [0.015, 0.241], [0.015, 0.246], [0.011, 0.247]]
        .map(([r, h]) => new THREE.Vector2(r, h)), 16);
      bottle.rotateZ(tilt).translate(x, base + 0.018, z);
      part("loungeDetail", colorize(bottle, 0x286443));
      part("gold", new THREE.CylinderGeometry(0.014, 0.014, 0.014, 10).rotateZ(tilt).translate(x - Math.sin(tilt) * 0.247, base + 0.265, z), { tile: 1 });
      // The label wraps all the way round (Paul 2026-11-18: it should follow the glass): the same 16 facets as the body, 0.3 mm outside it, so no edge stands off.
      part("paper", new THREE.CylinderGeometry(0.0313, 0.0313, 0.052, 16, 1, true).translate(0, 0.09, 0).rotateZ(tilt).translate(x, base + 0.018, z), { tile: 1 });
      part("terracotta", new THREE.CylinderGeometry(0.0316, 0.0316, 0.003, 16, 1, true).translate(0, 0.092, 0).rotateZ(tilt).translate(x, base + 0.018, z), { tile: 1 });
    }
    {
      const scaled = (list) => list.map(([r, y]) => new THREE.Vector2(r * WATER_S, y * WATER_S));
      const shell = [[0, 0.001], [0.030, 0.001], [0.038, 0.004], [0.0415, 0.012], [0.042, 0.030], [0.0395, 0.040], [0.042, 0.050], [0.042, 0.150], [0.0395, 0.160], [0.042, 0.170],
        [0.042, 0.196], [0.039, 0.214], [0.031, 0.236], [0.022, 0.256], [0.0165, 0.272], [0.0155, 0.280], [0.018, 0.283], [0.018, 0.286], [0.0155, 0.288], [0, 0.288]];
      const fill = [[0, 0.004], [0.039, 0.006], [0.039, 0.194], [0.036, 0.212], [0, 0.212]];
      const labels = [];
      for (const [i, x] of WATER_X.entries()) {
        const y0 = base + 0.018 - 0.0013, z = pz + 0.055, yaw = i ? -0.5 : 0.35;
        part("glass", new THREE.LatheGeometry(scaled(shell), 28).rotateY(yaw).translate(x, y0, z), { tile: 1 });
        part("loungeDetail", colorize(new THREE.LatheGeometry(scaled(fill), 20).translate(x, y0, z), 0x86c3cf));
        const cap = new THREE.CylinderGeometry(0.0175 * WATER_S, 0.0175 * WATER_S, 0.022 * WATER_S, 56, 1), cp = cap.attributes.position;
        for (let k = 0; k < cp.count; k++) { const px = cp.getX(k), pzz = cp.getZ(k); if (Math.hypot(px, pzz) > 0.017 * WATER_S) { const f = Math.round(Math.atan2(pzz, px) / (Math.PI / 28)) % 2 ? 0.93 : 1; cp.setX(k, px * f); cp.setZ(k, pzz * f); } }
        part("ceramic", cap.translate(x, y0 + 0.299 * WATER_S, z), { tile: 1 });
        // the label: 12 of the shell's 28 facets, facing the visitor, 0.4 mm outside the 33.6 mm body band
        const step = Math.PI * 2 / 28;
        labels.push(new THREE.CylinderGeometry(0.042 * WATER_S + 0.0004, 0.042 * WATER_S + 0.0004, 0.062 * WATER_S, 12, 1, true, -6 * step, 12 * step).rotateY(yaw).translate(x, y0 + 0.105 * WATER_S, z));
      }
      const canvas = document.createElement("canvas"); canvas.width = 1024; canvas.height = 512;
      { const g = canvas.getContext("2d"); g.fillStyle = "#f6efe2"; g.fillRect(0, 0, 1024, 512); g.fillStyle = "#2f5f73"; g.fillRect(0, 0, 1024, 44); g.fillRect(0, 468, 1024, 44);
        // Paul 2026-11-18: the gold ring holds the whole name, "SH Slowly Cafe"; "SH" alone in the ring read as just the city (same badge as the name card).
        g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = "#b9893a";
        g.lineWidth = 10; g.beginPath(); g.arc(512, 214, 156, 0, Math.PI * 2); g.stroke();
        g.lineWidth = 4; g.beginPath(); g.arc(512, 214, 140, 0, Math.PI * 2); g.stroke();
        g.fillStyle = "#3a2a1c"; g.font = "italic 700 78px Georgia, 'Times New Roman', serif"; g.fillText("SH", 512, 158);
        g.font = "italic 700 52px Georgia, 'Times New Roman', serif"; g.fillText("Slowly", 512, 218);
        g.font = "600 30px Georgia, serif"; g.fillText("C A F E", 512, 270);
        g.fillStyle = "#2f5f73"; g.font = "600 40px Georgia, serif"; g.fillText("STILL WATER", 512, 424); }
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
      const label = new THREE.Mesh(mergeGeometries(labels), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 }));
      label.name = "pastry-slowly-water-labels"; scene.add(label);
    }
    const oakFloor = { shape: "circle", x: cx, y: base, z: pz, radius: 0.6 }, lowerPlate = { shape: "circle", x: 1.5, y: base + 0.009, z: pz, radius: 0.09 };
    onLower("pastry-seat-muffin-plate-left", 1.46, base + 0.0085, pz - 0.015, 0.026, lowerPlate); onLower("pastry-seat-muffin-plate-right", 1.545, base + 0.0085, pz + 0.028, 0.026, lowerPlate);
    for (const [x, z] of BACK_MUFFINS) onLower(`pastry-seat-muffin-back-${x}`, x, base - 0.0005, z, 0.026, oakFloor);
    for (const [i, x] of WATER_X.entries()) onLower(`pastry-seat-slowly-water-${i + 1}`, x, base + 0.018 - 0.0005, pz + 0.055, 0.024, { shape: "circle", x: 2.07, y: base + 0.018, z: pz, radius: 0.2 });
    // PROVISIONAL Today card, rendered as tiny strokes within the existing chalk/paper batches.
    // Paul 2026-12-11: the card stood upright 4.4 cm behind the front and 7 cm above the shelf, so its top edge came 11-17 mm out through the curved glass (the glass leans back above
    // base + 0.30) and it read as a grey plate stuck on the pane. It is built where it was, then every slab of it is turned and moved together: it now stands on the shelf liner and
    // leans back 20 degrees, so the whole card is inside the glass (top edge about 25 mm clear of the inner face).
    const signStart = { chalk: (parts.get("chalk") || []).length, paper: (parts.get("paper") || []).length };
    slab("chalk", [1.215, 1.345], [shelfY + 0.069, shelfY + 0.161], [zf - 0.047, zf - 0.041], { tile: 1 });
    const glyphs = { T:["11111","00100","00100","00100","00100"], O:["01110","10001","10001","10001","01110"], D:["11110","10001","10001","10001","11110"], A:["01110","10001","11111","10001","10001"], Y:["10001","01010","00100","00100","00100"], R:["11110","10001","11110","10100","10010"], C:["01111","10000","10000","10000","01111"], K:["10001","10010","11100","10010","10001"], E:["11111","10000","11110","10000","11111"] };
    for (const [row, word] of ["TODAY", "TART", "CAKE"].entries()) for (const [col, letter] of [...word].entries()) {
      for (const [py, bits] of glyphs[letter].entries()) for (const [px, bit] of [...bits].entries()) if (bit === "1") {
        slab("paper", [1.224 + col * 0.021 + px * 0.0026, 1.226 + col * 0.021 + px * 0.0026], [shelfY + 0.141 - row * 0.025 - py * 0.0028, shelfY + 0.143 - row * 0.025 - py * 0.0028], [zf - 0.041, zf - 0.039], { tile: 1 });
      }
    }
    {
      const lean = 20 * Math.PI / 180, halfHeight = 0.046, centre = { y: shelfY + 0.115, z: zf - 0.044 };
      const lift = 0.012, target = { y: shelfY + 0.0035 + 0.003 + lift + halfHeight * Math.cos(lean), z: zf - 0.038 };
      const turn = new THREE.Matrix4().makeTranslation(0, target.y, target.z)
        .multiply(new THREE.Matrix4().makeRotationX(-lean))
        .multiply(new THREE.Matrix4().makeTranslation(0, -centre.y, -centre.z));
      for (const key of ["chalk", "paper"]) for (const geometry of parts.get(key).slice(signStart[key])) geometry.applyMatrix4(turn);
      slab("oak", [1.225, 1.335], [shelfY + 0.0035, shelfY + 0.0035 + lift + 0.004], [zf - 0.052, zf - 0.030], { tile: 1 }); // a small wooden wedge under the card, so it stands on something
    }
    const caseLight = new THREE.PointLight(0xffd7a0, 0.72, 1.3, 2); caseLight.position.set(cx, base + Hh - 0.05, (zb + zf) / 2); scene.add(caseLight);
  }

  // Two ROOMVERSE robots work the bar (Paul, 2026-11-13). Paul did not want them floating on the counter: each one now stands on its own FLOOR PEDESTAL (a dark column on a
  // round base with an orange light ring, reaching up to the egg), behind the counter where its base is hidden, so from the front only the head and shoulders show above the
  // counter, like a person standing behind it, and from the sides the whole column is there to see. Nothing stands on the counter or the bar except what a cafe puts there.
  // The GREETER stands by the pastry case and sets a cup of coffee down on the counter; the BARISTA stands at the machine, three-quarters turned away from the visitors,
  // and steams milk with the pitcher at the wand. Both are 15% over their 60 cm design height so they read from across the room.
  const robot = new THREE.Group(); robot.name = "robot-barista"; // the greeter's egg and arms (it hops); its pedestal is static
  const ROBOT_SCALE = 1.15, EGG_BASE = 0.86;
  const buildRobot = (group, { role = "greeter" } = {}) => {
    const local = new THREE.Group(); group.add(local);
    const add2 = (key, geometry) => { const mesh = new THREE.Mesh(geometry, materials[key]); mesh.castShadow = key !== "robotGlow"; mesh.receiveShadow = true; local.add(mesh); return mesh; };
    const glow = (geometry, hex) => add2("robotGlow", colorize(geometry, hex));
    const CYAN = 0xbff0ff, AMBER = 0xffc15a;
    add2("robotBody", eggGeometry());
    // Panel seams: a ring under the head, a ring above the hips, and a side seam that terminates flush at the head ring (no overshoot).
    for (const y of [0.075, 0.5]) { const ring = new THREE.TorusGeometry(eggRadius(y) + 0.0015, 0.0013, 4, 40); ring.rotateX(Math.PI / 2); add2("robotDark", ring).position.y = y; }
    for (const side of [-1, 1]) { const pts = []; for (let i = 0; i <= 14; i++) { const y = 0.075 + (i / 14) * 0.425; pts.push(new THREE.Vector3(side * (eggRadius(y) + 0.0015), y, 0)); } add2("robotDark", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0012, 4, false)); }
    // Conformal panels. Each concentric section is [half width, half
    // height, lift] in mm. Seat the first section inside the porcelain.
    const service = role === "barista";
    const signal = service ? AMBER : CYAN;
    const panel = (key, back, cx, cy, profile, count, tint) => {
      const g = new THREE.PlaneGeometry(1, 1, count, profile.length - 1);
      const pos = g.attributes.position, uv = g.attributes.uv;
      const radii = profile[0], side = back ? -1 : 1;
      const round = n => Math.sign(n) * Math.pow(Math.abs(n), .78);
      for (let row = 0; row < profile.length; row++) {
        const [w, h, lift] = profile[row];
        for (let col = 0; col <= count; col++) {
          const a = col * Math.PI * 2 / count, i = row * (count + 1) + col;
          const dx = w * round(Math.cos(a)), dy = h * round(Math.sin(a));
          const x = (cx + dx) / 1000, y = (cy + dy) / 1000;
          const z = Math.sqrt(eggRadius(y) ** 2 - x * x) + lift / 1000;
          pos.setXYZ(i, side * x, y, side * z);
          uv.setXY(i, .5 + .5 * dx / radii[0], .5 + .5 * dy / radii[1]);
        }
      }
      // PlaneGeometry's first row normally runs left-to-right across the
      // top. Here it runs counter-clockwise around the outside.
      const index = g.index.array;
      for (let i = 0; i < index.length; i += 3) {
        const a = index[i]; index[i] = index[i + 1]; index[i + 1] = a;
      }
      // The centre and the last meridian share the same projected UVs.
      // Weld them before shading so a glint can cross the lens seamlessly.
      g.deleteAttribute("normal");
      const shell = mergeVertices(g);
      shell.computeVertexNormals();
      if (key === "robotGlow") glow(shell, tint);
      else add2(key, shell);
    };
    // A dark service recess, with ceramic louvres and a central optic.
    // Leave space below it for the barista's existing nameplate.
    panel("robotDark", true, 0, 430, [[102,44,-3],[101,43,3],[95,39,7],[87,33,5],[56,23,5],[0,0,5]], 32);
    panel("gold", true, 0, 430, [[99,42,4.5],[96,40,8],[94,38,7]], 32);
    for (const sx of [-1, 1]) {
      for (const dy of [-14,0,14]) {
        const half = dy ? 23 : 26;
        panel("robotBody", true, sx * 52, 430 + dy, [[half,3,3],[half,2.6,8],[half - 2,1,10],[0,0,10]], 12);
      }
    }
    panel("gold", true, 0, 430, [[18,18,4],[17,17,9],[14,14,10],[13,13,6]], 20);
    panel("robotGlow", true, 0, 430, [[12,12,6],[11,11,8],[9,9,8]], 16, signal);
    panel("robotGlow", true, -3, 434, [[3,3,6],[0,0,7]], 10, 0xeaf8ff);
    // The greeter has a wide charge gauge. The barista's shorter strip
    // sits below the crossed straps to keep the rivet clear.
    const gaugeY = service ? 207 : 243;
    panel("robotDark", true, 0, gaugeY, [[43,12,-3],[42,11,3],[38,9,5],[0,0,5]], 20);
    for (const x of [-24,-8,8,24]) {
      panel("robotGlow", true, x, gaugeY, [[6,3,5.8],[0,0,6]], 8, x === 24 ? 0xffefca : signal);
    }
    // A smoke-glass lens seated in a stepped metal bezel. Its texture is
    // projected from the front, keeping the eyes legible on the curved sides.
    panel("robotDark", false, 0, 420, [[147,67,-5],[147,67,2],[144,65,12],[137,61,15],[128,56,9]], 48);
    panel("gold", false, 0, 420, [[145,66,10],[143,65,14],[141,64,14]], 48);
    panel("robotGlow", false, 0, 420, [[139,62,14],[137,60.5,15.5]], 48, signal);
    panel("robotVisor", false, 0, 420, [[136,60,13],[132,58,20],[123,54,24],[105,46,27],
      [81,36,30],[50,22,32],[23,10,33],[0,0,33]], 48);
    panel("robotDark", false, 0, 520, [[18,7,-3],[17,6,3],[12,4,6],[0,0,6]], 16);
    panel("robotGlow", false, -4, 520, [[3,2.2,6.6],[0,0,7]], 10, signal);
    panel("robotGlow", false, 5, 520, [[1.5,1.2,6.6],[0,0,7]], 8, 0xcfdcdd);

    // Small turned parts share the robot's material batches. Profiles are radius/height in mm.
    const turn = (profile, sides = 12) => weldSmooth(new THREE.LatheGeometry(
      profile.map(([r, h]) => new THREE.Vector2(r / 1000, h / 1000)), sides));
    const graphite = (geometry) => add2("robotDark", geometry);
    // Ear modules like a headset: stepped chamfered graphite cups with a lit cyan ring, plus a collared antenna mast with an amber tip.
    for (const sx of [-1, 1]) {
      const cup = turn([[26, -6], [33, -2], [33, 12], [29, 18], [24, 19], [20, 15], [0, 15]], 20);
      cup.rotateZ(-sx * Math.PI / 2).translate(sx * (eggRadius(0.42) + 0.001), 0.42, -0.006);
      graphite(cup);
      const ring = new THREE.TorusGeometry(0.020, 0.0028, 6, 20); ring.rotateY(Math.PI / 2); ring.translate(sx * (eggRadius(0.42) + 0.019), 0.42, -0.006); glow(ring, signal);
      const hub = turn([[7,13],[10,17],[8,20],[0,20]], 16);
      add2("gold", hub.rotateZ(-sx * Math.PI / 2).translate(sx * (eggRadius(.42) + .001), .42, -.006));
      const earGold = new THREE.TorusGeometry(0.025, 0.0018, 5, 16); earGold.rotateY(Math.PI / 2); earGold.translate(sx * (eggRadius(0.42) + 0.016), 0.42, -0.006); add2("gold", earGold);
    }
    graphite(turn([[10, -4], [9, 6], [6, 12], [3.5, 16]], 12).translate(0.02, 0.588, -0.01));
    add2("gold", new THREE.TorusGeometry(0.010, 0.0016, 4, 12).rotateX(Math.PI / 2).translate(0.02, 0.594, -0.01));
    add2("robotDark", new THREE.CylinderGeometry(0.0032, 0.0032, 0.056, 8).translate(0.02, 0.624, -0.01));
    glow(new THREE.SphereGeometry(0.0095, 10, 6).translate(0.02, 0.655, -0.01), signal);
    // Wrap the collar, piping and waist trim around the same shell as the face.
    const trim = (profile) => weldSmooth(new THREE.LatheGeometry(profile.map(([h, offset]) =>
      new THREE.Vector2(eggRadius(h / 1000) + offset / 1000, h / 1000)), 32));
    add2("terracotta", trim([[142, -3], [144, 3], [148, 5], [178, 5], [182, 3], [183, -3]]));
    graphite(trim([[181, 0], [182, 3], [186, 3], [187, -3]]));
    add2("scarf", trim([[295, -4], [296, 6], [301, 12], [315, 14], [332, 11], [338, 6], [339, -4]]));
    glow(trim([[302, 12.6], [304, 13.3]]), 0xffcf87);
    // Two overlapped silk points sweep down the left side. Map the whole fold smoothly to the egg with gentle vertical cloth ripples.
    for (const layer of [0, 1]) {
      const drape = (u, t, offset = 0) => {
        const angle = -0.53 + t * (layer ? -0.25 : 0.09) + u * (0.077 + t * 0.024);
        const y = 0.314 - t * (layer ? 0.081 : 0.105) - u * t * 0.012;
        const ripple = Math.sin(u * Math.PI * 1.4) * 0.0018 * t;
        const r = eggRadius(y) + 0.005 + layer * 0.009 + (1 - u * u) * 0.005 + t ** 3 * 0.007 + ripple + offset;
        return new THREE.Vector3(r * Math.sin(angle), y, r * Math.cos(angle));
      };
      const fold = new THREE.PlaneGeometry(1, 1, 8, 9), pos = fold.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const p = drape(pos.getX(i) * 2, 0.5 - pos.getY(i));
        pos.setXYZ(i, p.x, p.y, p.z);
      }
      const hem = new THREE.PlaneGeometry(1, 1, 8, 1), edge = hem.attributes.position;
      for (let i = 0; i < edge.count; i++) {
        const p = drape(edge.getX(i) * 2, 0.91 - edge.getY(i) * 0.026, 0.0006);
        edge.setXYZ(i, p.x, p.y, p.z);
      }
      glow(hem, 0xffcf87);
      fold.computeVertexNormals();
      add2("scarf", fold);
    }
    // A brass coffee-bean clasp and a dark inset for the three status lights.
    const clasp = (g) => g.rotateX(Math.PI / 2).translate(0, 0.312, eggRadius(0.312) + 0.015).rotateY(-0.53);
    graphite(clasp(turn([[24, -11], [26, 0], [24, 6], [0, 6]], 20)));
    glow(clasp(turn([[26, 1], [25, 6], [22, 7], [22, 5]], 20)), 0xffc573);
    for (const side of [-1, 1]) {
      glow(clasp(new THREE.SphereGeometry(1, 8, 5).scale(0.0045, 0.003, 0.015)
        .translate(side * 0.0058, 0.006, 0).rotateY(-0.51)), 0xffcf87);
    }
    const statusZ = eggRadius(0.246) + 0.002;
    graphite(new THREE.CapsuleGeometry(0.011, 0.048, 2, 10).rotateZ(Math.PI / 2).translate(0, 0.246, statusZ));
    for (const dx of [-0.017, 0, 0.017]) glow(new THREE.CircleGeometry(0.004, 10)
      .translate(dx, 0.246, statusZ + 0.0112), dx > 0 ? 0xfff0c9 : signal);
    // Aim a pair of soft gripper pads at the work, independently of the elbow angle.
    const limb = (target, approach, spread, resting = false, elbowOverride = null) => {
      const side = resting ? -1 : 1;
      const shoulder = new THREE.Vector3(side * 0.201, 0.282, 0.047);
      const elbow = elbowOverride || (resting ? new THREE.Vector3(-0.255, 0.208, 0.066)
        : new THREE.Vector3(0.241, 0.188, 0.173));
      const palm = target.clone().addScaledVector(approach, -0.048);
      const along = (p, dir, g) => g.applyQuaternion(new THREE.Quaternion()
        .setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).translate(p.x, p.y, p.z);
      // Dark pivots with inset ivory hubcaps and cyan bearings.
      for (const p of [shoulder, elbow]) {
        const axis = new THREE.Vector3(side * 0.85, 0, 0.527).normalize();
        graphite(along(p, axis, turn([[0, -34], [29, -22], [36, -8], [36, 12], [29, 24], [0, 24]])));
        add2("robotBody", along(p, axis, turn([[21, 22], [22, 26], [17, 29], [0, 29]])));
        glow(along(p, axis, turn([[28, 23], [26, 26], [24, 26], [24, 23]])), CYAN);
      }
      for (const [start, end] of [[shoulder, elbow], [elbow, palm]]) {
        const dir = end.clone().sub(start), length = dir.length() * 1000;
        dir.normalize();
        add2("robotBody", along(start, dir, turn([[20, 16], [29, 25], [30, 32], [23, length - 20], [19, length - 12]])));
        graphite(along(start, dir, turn([[22, length - 23], [24, length - 20], [22, length - 9], [18, length]])));
        glow(along(start, dir, turn([[24, length - 19], [24, length - 16]])), CYAN);
        if (length > 120) {
          const radius = 30 - 7 * (39 - 32) / (length - 20 - 32);
          graphite(along(start, dir, turn([[radius - 1, 37], [radius + 0.5, 38], [radius + 0.5, 41], [radius - 1, 42]])));
        }
      }
      add2("robotBody", along(palm, approach, turn([[0, -21], [22, -14], [29, 0], [27, 12], [21, 17], [0, 17]])));
      const outward = new THREE.Vector3().crossVectors(approach, spread);
      for (const f of [-1, 1]) {
        const point = (d, w) => palm.clone().addScaledVector(approach, d).addScaledVector(spread, f * w);
        const root = point(0.016, 0.015);
        graphite(along(root, outward, turn([[0, -10], [10, -9], [10, 9], [0, 10]], 8)));
        const jaw = new THREE.CatmullRomCurve3([root, point(0.033, 0.024), point(0.049, 0.018), point(0.053, 0.012)]);
        add2("robotBody", new THREE.TubeGeometry(jaw, 6, 0.007, 7, false));
        graphite(along(point(0.05, 0.0106), approach, turn([[0, -9], [7.7, -6], [8, 6], [6, 11], [0, 11]], 8)));
      }
    };
    if (role === "greeter") {
      // Friendly raised welcoming wave clear of the turntable tonearm
      limb(
        new THREE.Vector3(-0.255, 0.305, 0.165),
        new THREE.Vector3(-0.25, 0.72, 0.65).normalize(),
        new THREE.Vector3(0.85, 0.25, 0.45).normalize(),
        true,
        new THREE.Vector3(-0.265, 0.235, 0.115)
      );
    } else {
      limb(new THREE.Vector3(-0.245, 0.153, 0.166), new THREE.Vector3(0, -0.6, 0.8), new THREE.Vector3(1, 0, 0), true);
      panel("robotDark", true, 0, 364, [[61,20,-3],[60,20,4],[52,16,4],[0,0,4]], 24);
      // Crossed-back café apron straps + brass center rivet for the barista robot
      for (const sx of [-1, 1]) {
        const pts = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8;
          const y = 0.32 - t * 0.145;
          const x = sx * (0.11 - t * 0.22);
          const ang = Math.asin(THREE.MathUtils.clamp(x / (eggRadius(y) + 0.008), -0.9, 0.9));
          const r = eggRadius(y) + 0.008;
          pts.push(new THREE.Vector3(r * Math.sin(ang), y, -r * Math.cos(ang)));
        }
        add2("terracotta", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.0065, 4, false));
      }
      add2("gold", new THREE.SphereGeometry(.011, 12, 8).scale(1, 1, .6).translate(0, .2475, -(eggRadius(.2475) + .014)));
    }
    return { local, limb };
  };
  // Merge a robot's parts by material (the robot still moves as one group), so each robot costs a handful of draw calls.
  const consolidateRobot = (local) => {
    local.updateMatrixWorld(true);
    const byMaterial = new Map();
    for (const mesh of [...local.children]) {
      if (!mesh.isMesh) continue;
      mesh.updateMatrix();
      const g = indexed(mesh.geometry.clone().applyMatrix4(mesh.matrix));
      if (!byMaterial.has(mesh.material)) byMaterial.set(mesh.material, []);
      byMaterial.get(mesh.material).push(g); local.remove(mesh); mesh.geometry.dispose();
    }
    for (const [material, list] of byMaterial) { const merged = new THREE.Mesh(mergeGeometries(list), material); merged.castShadow = true; merged.receiveShadow = true; local.add(merged); }
  };
  // The pedestal: a round steel-edged base on the floor with an orange light ring, a tapering dark column, and a collar under the egg.
  const contactShadowPlanes = [];
  const addContactShadow = (x, z, width, depth, y = 0.006) => {
    contactShadowPlanes.push(new THREE.PlaneGeometry(width, depth).rotateX(-Math.PI / 2).translate(x, y, z));
  };
  const pedestal = (x, z) => {
    part("black", new THREE.CylinderGeometry(0.29, 0.31, 0.04, 40).translate(x, 0.02, z), { tile: 1 });
    part("terracotta", new THREE.TorusGeometry(0.265, 0.006, 8, 48).rotateX(Math.PI / 2).translate(x, 0.043, z), { tile: 1 });
    part("black", new THREE.LatheGeometry([[0.0005, 0.04], [0.17, 0.04], [0.12, 0.14], [0.11, 0.72], [0.14, 0.84], [0.0005, 0.84]].map((p) => new THREE.Vector2(p[0], p[1])), 40).translate(x, 0, z), { tile: 1 });
    part("steel", new THREE.TorusGeometry(0.142, 0.012, 8, 40).rotateX(Math.PI / 2).translate(x, 0.84, z), { tile: 1 });
    // Paul 2026-11-22: a machined brass collar right under the egg, so the pedestal reads as a turned part and not a moulded
    // column; it belongs to the static pedestal, not to the hopping robot.
    part("gold", new THREE.TorusGeometry(0.126, 0.0045, 6, 44).rotateX(Math.PI / 2).translate(x, 0.812, z), { tile: 1 });
    part("steel", new THREE.TorusGeometry(0.118, 0.004, 6, 36).rotateX(Math.PI / 2).translate(x, 0.5, z), { tile: 1 }); // a thin steel band round the column
    addContactShadow(x, z, 1.24, 1.24);
  };

  const RG = { x: 0.8, z: -1.28 }; // the greeter
  const greeter = buildRobot(robot, { role: "greeter" });
  const GREETER_CUP = new THREE.Vector3(1.08, c.height, -0.8); // the cup it has just set down on the counter
  {
    pedestal(RG.x, RG.z);
    greeter.local.position.set(RG.x, EGG_BASE, RG.z); greeter.local.scale.setScalar(ROBOT_SCALE); robot.updateMatrixWorld(true);
    // The greeter withdraws above the saucer. Leave room for the full record-player nod.
    const hand = greeter.local.worldToLocal(GREETER_CUP.clone().add(new THREE.Vector3(-0.094, 0.086, 0.005)));
    greeter.limb(hand, new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0));
    consolidateRobot(greeter.local);
    scene.add(robot);
    ceramicCup({ x: GREETER_CUP.x, y: c.height, z: GREETER_CUP.z, scale: 1.18, coffee: true, latte: true });
  }
  const baristaRobot = new THREE.Group(); baristaRobot.name = "robot-barista-machine";
  let baristaPose = null;
  const PITCHER = new THREE.Vector3(mx + MACHINE.W / 2 + 0.04, machineY0 + 0.135, machineFront + 0.125); // where the wand tip sits: inside the pitcher
  {
    const RB = { x: -0.5, z: -1.62 }, yaw = Math.atan2(PITCHER.x - RB.x, PITCHER.z - RB.z) - 0.22; // turned slightly so guests catch a hint of its visor
    pedestal(RB.x, RB.z);
    const barista = baristaPose = buildRobot(baristaRobot, { role: "barista" });
    barista.local.position.set(RB.x, EGG_BASE, RB.z); barista.local.rotation.y = yaw; barista.local.scale.setScalar(ROBOT_SCALE); baristaRobot.updateMatrixWorld(true);
    // Pinch the outer arc of the steel handle, clear of the pitcher and steam wand.
    const handleRadius = 0.027;
    const handleCenter = PITCHER.clone().add(new THREE.Vector3(0, -0.005, 0.031));
    const hand = barista.local.worldToLocal(handleCenter.clone().add(new THREE.Vector3(0, 0, handleRadius)));
    const localAxis = (x, z) => new THREE.Vector3(x, 0, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw);
    barista.limb(hand, localAxis(0, -1), localAxis(1, 0));
    consolidateRobot(barista.local);
    // Curved rear nameplate badge (SH-04 · YU) added after consolidateRobot so it keeps its crisp canvas texture
    {
      const bCv = document.createElement("canvas"); bCv.width = 256; bCv.height = 84;
      const bg = bCv.getContext("2d");
      bg.fillStyle = "#23262b"; bg.fillRect(0, 0, 256, 84);
      bg.strokeStyle = "#caa364"; bg.lineWidth = 5; bg.strokeRect(4, 4, 248, 76);
      bg.fillStyle = "#f2e2c2"; bg.font = "700 32px sans-serif"; bg.textAlign = "center"; bg.textBaseline = "middle";
      bg.fillText("SH-04 · YU", 118, 43);
      bg.fillStyle = "#ffc15a"; bg.shadowColor = "#ff9d2e"; bg.shadowBlur = 10;
      bg.beginPath(); bg.arc(224, 42, 8, 0, Math.PI * 2); bg.fill();
      const bTex = new THREE.CanvasTexture(bCv); bTex.colorSpace = THREE.SRGBColorSpace;
      const bGeo = new THREE.PlaneGeometry(.11, .036, 12, 3), bPos = bGeo.attributes.position;
      for (let i = 0; i < bPos.count; i++) {
        const lx = bPos.getX(i), ly = bPos.getY(i);
        const y = 0.364 + ly;
        const r = eggRadius(y) + .005;
        const ang = Math.PI + lx / r;
        bPos.setXYZ(i, r * Math.sin(ang), y, r * Math.cos(ang));
      }
      bGeo.computeVertexNormals();
      const badge = new THREE.Mesh(bGeo, new THREE.MeshStandardMaterial({ map: bTex, roughness: 0.42, metalness: 0.35 }));
      badge.name = "robot-barista-badge";
      barista.local.add(badge);
    }
    scene.add(baristaRobot);
    // The milk pitcher in the hand: hollow stainless-steel walls with an open rim so the milk surface shows inside beneath the steam wand.
    part("steel", new THREE.LatheGeometry([
      [0.0005, 0], [0.028, 0], [0.037, 0.08], [0.033, 0.09],
      [0.030, 0.09], [0.029, 0.088], [0.0335, 0.079], [0.025, 0.004], [0.0005, 0.004],
    ].map((p) => new THREE.Vector2(p[0], p[1])), 24).translate(PITCHER.x, PITCHER.y - 0.05, PITCHER.z), { tile: 1 });
    part("steel", new THREE.TorusGeometry(handleRadius, 0.005, 6, 12, Math.PI + 0.5).rotateZ(-Math.PI / 2 - 0.25)
      .rotateY(-Math.PI / 2).translate(handleCenter.x, handleCenter.y, handleCenter.z), { tile: 1 });
    part("lid", new THREE.CylinderGeometry(0.031, 0.031, 0.003, 24).translate(PITCHER.x, PITCHER.y + 0.030, PITCHER.z), { tile: 1 });
  }

  // A 36 x 28 cm oak turntable on the customer counter, toward the middle of it (Paul: near the main robot, easy to see, and the checkout screen goes over to the pastry case). It stands at the
  // end of the S, where the counter is straight, between the tip jar and the checkout terminal (stand base from x 0.82), with its controls toward the visitor; its footprint stays on the stone top.
  const RECORD = { x: 0.5, z: -0.72, width: 0.36, depth: 0.28, barTop: top, height: 0.11 };
  registerSupport("record-player-on-counter", "rest", { base: { x: RECORD.x, y: top, z: RECORD.z, radius: RECORD.width / 2 },
    surface: { shape: "rect", x0: c.x0, x1: c.x1, z0: c.z0 + counterShift(RECORD.x), z1: c.z1 + counterShift(RECORD.x), y: top } });
  const recordBaseY = top + 0.002, recordBaseH = 0.067, recordDeckY = recordBaseY + recordBaseH;
  const plinth = new THREE.BoxGeometry(RECORD.width, recordBaseH, RECORD.depth).translate(RECORD.x, recordBaseY + recordBaseH / 2, RECORD.z);
  part("oak", plinth, { tile: 0.45 });
  // A recessed dark reveal and a fine oak lid line give the timber body a machined, furniture-like edge.
  part("oakDeep", new THREE.BoxGeometry(0.344, 0.006, 0.264).translate(RECORD.x, recordBaseY + 0.014, RECORD.z), { tile: 0.5 });
  part("oak", new THREE.BoxGeometry(0.35, 0.009, 0.274).translate(RECORD.x, recordDeckY - 0.003, RECORD.z), { tile: 0.5 });
  const platterSupportY = recordDeckY + 0.004;
  part("steel", new THREE.CylinderGeometry(0.132, 0.132, 0.008, 32).translate(RECORD.x, platterSupportY, RECORD.z), { tile: 1 });
  const platterPivot = new THREE.Group(); platterPivot.name = "slowly-record-platter-pivot";
  const platterParts = [
    colorize(new THREE.CylinderGeometry(0.125, 0.125, 0.006, 28), 0x131416),
    colorize(new THREE.CylinderGeometry(0.113, 0.113, 0.0015, 28).translate(0, 0.00375, 0), 0x090a0b),
    colorize(new THREE.TorusGeometry(0.091, 0.00045, 3, 24).rotateX(Math.PI / 2).translate(0, 0.0048, 0), 0x252729),
    colorize(new THREE.CylinderGeometry(0.023, 0.023, 0.0018, 24).translate(0, 0.005, 0), 0xd4b482),
  ];
  // Two quiet track bands sit just above the vinyl and turn with the paper label.
  for (const radius of [0.062, 0.105]) {
    const band = new THREE.RingGeometry(radius, radius + 0.0014, 32)
      .rotateX(-Math.PI / 2).translate(0, 0.00465, 0);
    platterParts.push(colorize(band, 0x36383b));
  }
  const labelMarks = [
    [[-0.008, 0.0062, 0.005], [0.008, 0.0062, 0.005]], [[-0.009, 0.0062, 0.001], [0.006, 0.0062, 0.001]],
    [[-0.008, 0.0062, -0.003], [0.008, 0.0062, -0.003]], [[-0.005, 0.0062, -0.007], [0.004, 0.0062, -0.007]],
  ];
  for (const [[x0, y, z], [x1, , z1]] of labelMarks) {
    const mark = new THREE.CatmullRomCurve3([new THREE.Vector3(x0, y, z), new THREE.Vector3(x1, y, z1)]);
    platterParts.push(colorize(new THREE.TubeGeometry(mark, 1, 0.00065, 4, false), 0x51391f));
  }
  const recordPlatter = new THREE.Mesh(mergeGeometries(platterParts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0.08 }));
  recordPlatter.name = "slowly-record-platter"; recordPlatter.position.set(0, platterSupportY + 0.005, 0); recordPlatter.castShadow = true; recordPlatter.receiveShadow = true;
  platterPivot.position.set(RECORD.x, 0, RECORD.z);
  platterPivot.add(recordPlatter); scene.add(platterPivot);

  const armPivot = new THREE.Group(); armPivot.name = "slowly-tonearm-pivot";
  const armX = RECORD.x + 0.132, armZ = RECORD.z - 0.091, armY = recordDeckY + 0.022;
  part("steel", new THREE.CylinderGeometry(0.007, 0.009, 0.052, 12).translate(armX, recordDeckY + 0.022, armZ), { tile: 1 }); // spindle enters the oak top
  part("gold", new THREE.SphereGeometry(0.009, 10, 8).translate(armX, armY + 0.027, armZ), { tile: 1 });
  armPivot.position.set(armX, armY, armZ);
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.012, 0), new THREE.Vector3(0.025, 0.015, 0.008),
    new THREE.Vector3(0.068, 0.012, 0.015), new THREE.Vector3(0.113, 0.006, 0.018),
  ]);
  const armGeometry = [
    colorize(new THREE.TubeGeometry(armCurve, 12, 0.0032, 6, false), 0xb9c0c2),
    colorize(new THREE.BoxGeometry(0.024, 0.006, 0.014).translate(0.122, 0.004, 0.018), 0x28292a),
    colorize(new THREE.BoxGeometry(0.009, 0.003, 0.004).translate(0.134, 0.001, 0.018), 0xb98543),
  ];
  const armMesh = new THREE.Mesh(mergeGeometries(armGeometry), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.78 }));
  armMesh.name = "slowly-tonearm"; armMesh.castShadow = true; armMesh.receiveShadow = true; armPivot.add(armMesh); armPivot.rotation.y = 4.93; scene.add(armPivot);
  // Controls are kept low and to the front, in the same timber footprint.
  part("black", new THREE.CylinderGeometry(0.012, 0.012, 0.008, 16).translate(RECORD.x - 0.145, recordDeckY + 0.006, RECORD.z + 0.091), { tile: 1 });
  part("gold", new THREE.CylinderGeometry(0.006, 0.006, 0.006, 12).translate(RECORD.x - 0.145, recordDeckY + 0.013, RECORD.z + 0.091), { tile: 1 });
  part("black", new THREE.BoxGeometry(0.075, 0.003, 0.008).translate(RECORD.x + 0.061, recordDeckY + 0.006, RECORD.z + 0.119), { tile: 1 });
  part("gold", new THREE.BoxGeometry(0.009, 0.005, 0.012).translate(RECORD.x + 0.064, recordDeckY + 0.009, RECORD.z + 0.119), { tile: 1 });

  // Paul 2026-11-17 (Room 03's record player shines, so this one does too): gold trim on the turntable, in the existing "gold" batch (no extra mesh): a thin
  // frame round the top edge of the oak body, a pinstripe along the front (the side that faces the visitor), and a ring on the rim of the steel platter plate.
  {
    const frameY = recordDeckY + 0.0026;
    for (const sz of [-1, 1]) part("gold", new THREE.BoxGeometry(0.346, 0.0022, 0.0045).translate(RECORD.x, frameY, RECORD.z + sz * 0.1345), { tile: 1 });
    for (const sx of [-1, 1]) part("gold", new THREE.BoxGeometry(0.0045, 0.0022, 0.273).translate(RECORD.x + sx * 0.1725, frameY, RECORD.z), { tile: 1 });
    part("gold", new THREE.BoxGeometry(0.33, 0.0020, 0.0012).translate(RECORD.x, recordBaseY + 0.034, RECORD.z + RECORD.depth / 2 + 0.0006), { tile: 1 });
    part("gold", new THREE.TorusGeometry(0.1322, 0.0013, 6, 48).rotateX(Math.PI / 2).translate(RECORD.x, platterSupportY + 0.0042, RECORD.z), { tile: 1 });
  }
  // A mug of black coffee in front of the turntable, steaming (Paul 2026-11-18: the same glazed brick-red mug as beside Room 03's record player, from kitchen.js:
  // its hollow lathe body, rolled rim, buried half-loop handle with cap spheres, coffee 15 mm under the rim and the thin gold rim and foot rings). The cup and saucer
  // with the latte heart moved to the marble Lounge table. 4 cm clear of the oak body.
  const RECORD_CUP = new THREE.Vector3(RECORD.x + 0.07, c.height, RECORD.z + 0.31);
  {
    const { x, y, z } = RECORD_CUP, yaw = -0.62;
    const profile = [[0, 0], [.0330, 0], [.0375, .0035], [.0400, .008], [.0400, .0900], [.0392, .0944], [.0376, .0952], [.0356, .0948], [.0342, .0900], [.0342, .0140], [.0320, .0110], [0, .0110]].map(([r, h]) => new THREE.Vector2(r, h));
    part("mugGlaze", weldSmooth(new THREE.LatheGeometry(profile, 48)).translate(x, y, z), { tile: 1 });
    part("coffee", new THREE.CircleGeometry(0.0338, 40).rotateX(-Math.PI / 2).translate(x, y + 0.080, z), { tile: 1 });
    const tubeRadius = 0.0052, loop = 0.0365, dirX = Math.cos(yaw), dirZ = -Math.sin(yaw);
    part("mugGlaze", weldSmooth(new THREE.TorusGeometry(0.0255, tubeRadius, 12, 32, Math.PI).rotateZ(-Math.PI / 2).rotateY(yaw).translate(x + dirX * loop, y + 0.051, z + dirZ * loop)), { tile: 1 });
    for (const side of [-1, 1]) part("mugGlaze", weldSmooth(new THREE.SphereGeometry(tubeRadius, 10, 8).translate(x + dirX * loop, y + 0.051 + side * 0.0255, z + dirZ * loop)), { tile: 1 });
    part("gold", new THREE.TorusGeometry(0.0374, 0.0016, 8, 56).rotateX(Math.PI / 2).translate(x, y + 0.0948, z), { tile: 1 });
    part("gold", new THREE.TorusGeometry(0.0403, 0.0011, 8, 56).rotateX(Math.PI / 2).translate(x, y + 0.016, z), { tile: 1 });
  }

  let mugSteam = null; // the record mug's rising steam (built with the other steam below)
  const cuppingRims = []; // exact world rim positions of the three white cupping cups on the counter oak board
  let recordPlaying = false, recordRaf = 0, animationStart = 0, armFrom = 0;
  // Paul 2026-11-17: while the record played the stylus came down BEHIND the record, 0.195 m from its centre (the record is 0.113 m in radius), so the arm never touched it
  // (Rooms 02 and 03 rest on the record). The pivot is 0.160 m from the platter centre and the arm is about 0.134 m long, so the stylus lands where the arm points toward the
  // centre and a little short of it: 3.25 rad puts it on the record's playing band, between the label and the rim.
  // At rest the arm lies beside the platter, along the right edge of the case. (0.28 rad pointed it away from the record, 8 cm past the case.)
  const ARM_REST = 4.93, ARM_PLAY = 3.45;
  const setArm = (value) => { armPivot.rotation.y = value; };
  const recordTrackListeners = [], recordStateListeners = [];
  const roomSound = createRoomSound(), rainBed = createRoomSound(), epicNight = createNightMusic(), morningPour = createMorningMusic(), waltz = createSundayWaltz(), goldenTide = createGoldenTideMusic();
  let epicOn = false, synthKind = "epic"; // synthKind: which piece the shared night engine plays, "epic" (series night) or "day" (晨曦, Paul 2026-11-22: Room 01's day piece joins this record's round as its fifth side). Series night: the record plays the epic orchestral piece (its own synthesis, like the synth fallback) instead of the record files
  const titles = roomSound.tracks();
  let recordTrack = -1, usingSynth = false;
  function announceRecord(index) {
    recordTrack = index;
    for (const listener of recordTrackListeners) listener(index);
  }
  // The order the four sides play in (Paul 2026-11-30: Bund Swing is the lead of the Shanghai room, so it plays second): Slow Tempo, Bund Swing, Lane in the Afternoon, Night on the Bund.
  // A side keeps its own number everywhere else (its files, its cover, its lines on the page); only the order they follow one another changes.
  const ROOM04_ORDER = [0, 3, 1, 2];
  // Keep the synth fallback on its own four scores. The recording has no synth equivalent.
  const trainSide = titles.length + 4;
  const landingSide = trainSide + 1;
  const baySide = landingSide + 1;
  const duskSide = baySide + 1;
  const extras = new Map([[trainSide, firstTrain], [landingSide, landing], [baySide, bayWindows], [duskSide, firstLamps]]);
  const mediaOrder = [...ROOM04_ORDER, ...extras.keys()];
  const ROOM04_TRACK_VERSIONS = [["v5", "v4"], ["v3"], ["v6", "v5"], ["v4", "v3"]]; // Current recording first, then the previous release.
  const player = createTrackPlayer({
    album: "Room 04 · Shanghai, Slowly",
    tracks: mediaOrder.map((index) => extras.has(index) ? {
      title: extras.get(index).title, titleEn: extras.get(index).titleEn,
      sources: [{ type: 'audio/mp4; codecs="mp4a.40.2"', src: extras.get(index).src }],
      artwork: [{ src: extras.get(index).cover, type: "image/webp" }],
    } : ({
      title: titles[index],
      titleEn: ["Slow Tempo", "Lane in the Afternoon", "Night on the Bund", "Bund Swing"][index],
      sources: ROOM04_TRACK_VERSIONS[index].flatMap(version => [
        { type: 'audio/mp4; codecs="mp4a.40.2"', src: new URL(`./audio/room04-track-${index}-${version}.m4a`, import.meta.url).href },
        { type: 'audio/ogg; codecs="opus"', src: new URL(`./audio/room04-track-${index}-${version}.ogg`, import.meta.url).href },
      ]),
      artwork: [
        { src: new URL(`./audio/room04-record-cover-${index}-512-v1.jpg`, import.meta.url).href, sizes: "512x512", type: "image/jpeg" },
        { src: new URL(`./art/room04-record-cover-${index}-v1.webp`, import.meta.url).href, sizes: "240x240", type: "image/webp" },
      ],
    })),
    onTrack: (position) => announceRecord(mediaOrder[position]),
    onState: ({ playing }) => syncRecordPlayback(playing),
    onError: (position) => {
      if (document.hidden) {
        syncRecordPlayback(false);
        return;
      }
      const side = mediaOrder[position];
      if (extras.has(side)) { player.play(0); return; }
      usingSynth = roomSound.start(side, !document.hidden && currentMood === "rain", {
        playlist: true, order: ROOM04_ORDER, onTrack: announceRecord,
      });
      syncRecordPlayback(usingSynth);
      if (usingSynth) announceRecord(side);
    },
  });
  function syncRecordRain() {
    const rain = recordPlaying && !document.hidden && currentMood === "rain";
    roomSound.setRain(rain && usingSynth);
    rainBed.setRainAmbience(rain && !usingSynth);
  }
  function tickRecord(now) {
    recordRaf = 0;
    if (document.hidden || !recordPlaying) return;
    const elapsed = (now - animationStart) / 1000;
    const progress = Math.min(1, elapsed / 0.65);
    setArm(armFrom + (ARM_PLAY - armFrom) * progress * progress * (3 - 2 * progress));
    const reduced = reducedMotion();
    if (!reduced) {
      const position = usingSynth ? elapsed : player.state().currentTime;
      platterPivot.rotation.y = position * Math.PI * 0.3;
      mugSteam?.update(position + 7.3);
      const nod = Math.max(0, Math.min(1, (elapsed - 0.18) / 1.12));
      greeter.local.rotation.x = Math.sin(nod * Math.PI * 4) * 0.065;
    }
    render();
    if (!reduced || progress < 1) recordRaf = requestAnimationFrame(tickRecord);
  }
  function syncRecordPlayback(playing) {
    const changed = playing !== recordPlaying;
    recordPlaying = playing;
    robotFace.setMusic(playing && !document.hidden);
    syncRecordRain();
    if (changed) for (const listener of recordStateListeners) listener(playing);
    if (!playing) {
      cancelAnimationFrame(recordRaf); recordRaf = 0;
      setArm(ARM_REST); greeter.local.rotation.x = 0;
      if (!document.hidden) render();
    } else if (!document.hidden && !recordRaf) {
      animationStart = performance.now();
      armFrom = armPivot.rotation.y;
      recordRaf = requestAnimationFrame(tickRecord);
    }
  }
  const stopRecordPlayback = () => {
    if (!recordPlaying && player.state().index < 0 && !epicOn) return false;
    roomSound.stop(); epicNight.stop(); morningPour.stop(); waltz.stop(); goldenTide.stop(); epicOn = false; usingSynth = false; player.stop();
    return true;
  };
  const playRecord = () => {
    const media = player.state();
    if (recordPlaying || media.pending) return false;
    if (currentMood === "series") { player.stop(); roomSound.stop(); morningPour.stop(); waltz.stop(); goldenTide.stop(); synthKind = "epic"; epicOn = epicNight.start(0, { playlist: true }); usingSynth = epicOn; if (epicOn) { recordTrack = 2; syncRecordPlayback(true); announceRecord(2); } return epicOn; }
    if (media.index >= 0) player.play();
    else {
      const round = [...mediaOrder, titles.length, titles.length + 1, titles.length + 2, titles.length + 3]; // seven recordings, then Afternoon Ascending, Morning Pour, Sunday Waltz, Golden Tide
      recordTrack = recordTrack < 0 && ["closing", "series"].includes(currentMood) ? 2 : round[(round.indexOf(recordTrack) + 1) % round.length];
      if (recordTrack === titles.length) {
        player.stop(); roomSound.stop(); morningPour.stop(); waltz.stop(); goldenTide.stop(); synthKind = "day"; epicOn = epicNight.start(1, { playlist: true }); usingSynth = epicOn;
        if (epicOn) { syncRecordPlayback(true); announceRecord(recordTrack); }
        return epicOn;
      }
      if (recordTrack === titles.length + 1) {
        player.stop(); roomSound.stop(); epicNight.stop(); waltz.stop(); goldenTide.stop(); synthKind = "morning"; epicOn = morningPour.start(0); usingSynth = epicOn;
        if (epicOn) { syncRecordPlayback(true); announceRecord(recordTrack); }
        return epicOn;
      }
      if (recordTrack === titles.length + 2) {
        player.stop(); roomSound.stop(); epicNight.stop(); morningPour.stop(); goldenTide.stop(); synthKind = "waltz"; epicOn = waltz.start(); usingSynth = epicOn;
        if (epicOn) { syncRecordPlayback(true); announceRecord(recordTrack); }
        return epicOn;
      }
      if (recordTrack === titles.length + 3) {
        player.stop(); roomSound.stop(); epicNight.stop(); morningPour.stop(); waltz.stop(); synthKind = "golden"; epicOn = goldenTide.start(0); usingSynth = epicOn;
        if (epicOn) { syncRecordPlayback(true); announceRecord(recordTrack); }
        return epicOn;
      }
      player.play(mediaOrder.indexOf(recordTrack));
    }
    return true;
  };
  function soundState() {
    if (epicOn) {
      if (synthKind === "golden") return { ...goldenTide.state(), title: "金色潮汐", titleEn: "Golden Tide", track: 7, golden: true, backend: "synth" };
      if (synthKind === "waltz") return { ...waltz.state(), title: "週日華爾滋", titleEn: "Sunday Waltz", track: 6, waltz: true, backend: "synth" };
      if (synthKind === "morning") return { ...morningPour.state(), title: "早安咖啡", titleEn: "Morning Pour", track: 5, morning: true, backend: "synth" };
      return synthKind === "day" ? { ...epicNight.state(), title: "午後上行", titleEn: "Afternoon Ascending", track: 1, day: true, backend: "synth" } : { ...epicNight.state(), title: "追劇夜", titleEn: "Series Night", track: 2, epic: true, backend: "synth" };
    }
    if (usingSynth) return { ...roomSound.state(), backend: "synth" };
    const { index, playing, pending, currentTime } = player.state();
    const track = Math.max(0, index >= 0 ? mediaOrder[index] : recordTrack);
    return { playing, pending, currentTime, track, train: track === trainSide, landing: track === landingSide, bayWindows: track === baySide, firstLamps: track === duskSide, title: extras.get(track)?.title ?? titles[track], playlist: index >= 0,
      context: "none", bars: 0, notes: Math.floor(currentTime * 100), rain: rainBed.state().rain, backend: "media" };
  }

  // ---------- the story corner (section 4) ----------
  // The window seat stands under the street window: a 60 cm round table and two bentwood chairs. On the table: a vase of hydrangea, an open notebook and pen, and a cup that has just been poured.
  const SEAT = { x: -2.42, z: 0.5 };
  const place = (geometry, x, z, yaw = 0, y = 0) => geometry.rotateY(yaw).translate(x, y, z);
  // Longitudinal beech grain, shared by both chairs.
  const chairGrain = document.createElement("canvas");
  chairGrain.width = chairGrain.height = 128;
  const grainContext = chairGrain.getContext("2d");
  const grainImage = grainContext.createImageData(chairGrain.width, chairGrain.height);
  for (let y = 0; y < chairGrain.height; y++) for (let x = 0; x < chairGrain.width; x++) {
    const u = x * Math.PI * 2 / chairGrain.width, v = y * Math.PI * 2 / chairGrain.height;
    const fibre = u + 0.011 * Math.sin(v + 2 * u) + 0.006 * Math.sin(2 * v - 3 * u);
    const tone = Math.round(242 + 5 * Math.sin(7 * fibre) + 4 * Math.sin(19 * fibre) + 3 * Math.sin(43 * fibre));
    grainImage.data.set([tone, tone, tone, 255], (y * chairGrain.width + x) * 4);
  }
  grainContext.putImageData(grainImage, 0, 0);
  const grainMap = new THREE.CanvasTexture(chairGrain);
  grainMap.wrapS = grainMap.wrapT = THREE.RepeatWrapping;
  grainMap.anisotropy = 4;
  materials.windowChair = materials.bentwood.clone();
  materials.windowChair.color.setHex(LOOK_GROUPS.chair[DEFAULT_LOOK.chair]);
  materials.windowChair.map = grainMap;
  materials.windowChair.bumpMap = grainMap;
  materials.windowChair.bumpScale = 0.001;
  // Satin lacquer keeps the window reflection broad enough to reveal the curved wood.
  materials.windowChair.roughness = 0.43;
  materials.windowChair.envMap = reflectionEnv; materials.windowChair.envMapIntensity = 0.7; reflectiveBase.windowChair = 0.7;

  const weave = makeWindowCaneTexture();
  materials.windowCane = new THREE.MeshStandardMaterial({ map: weave, bumpMap: weave, bumpScale: 0.003, roughness: 0.76 });
  materials.windowCane.color = materials.cane.color; // share mood and visitor tint changes with the other cane seats
  const chair = (x, z, yaw) => {
    const vector = (xyz) => new THREE.Vector3(...xyz);
    const axis = new THREE.Vector3(0, 1, 0), origin = new THREE.Vector3(x, 0, z);
    const point = (p) => p.clone().applyAxisAngle(axis, yaw).add(origin);
    const chairName = `window-chair-${x.toFixed(2)}-${z.toFixed(2)}`;
    const seatY = 0.46, frameY = seatY - 0.02, frameRadius = 0.182, frameTube = 0.022;
    const rugTop = 0.014, ringY = 0.235, ringRadius = 0.187, ringTube = 0.0085;
    const outerTube = 0.017, innerTube = 0.012, radialSegments = 10;
    const wood = (geometry, turnGrain = true) => {
      const uv = geometry.attributes.uv;
      const mergedPart = part("windowChair", place(geometry, x, z, yaw));
      // Follow the bend with the grain. Tubes and toruses follow u; legs follow v.
      if (turnGrain) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
      mergedPart.setAttribute("uv", uv);
      return mergedPart;
    };
    const bullnose = (radius, tube, segments, height, scaleY = 1) =>
      new THREE.TorusGeometry(radius, tube, radialSegments, segments).rotateX(-Math.PI / 2).scale(1, scaleY, 1).translate(0, height, 0);
    const join = (label, a, b, radiusA, radiusB) =>
      registerSupport(`${chairName}-${label}`, "join", { a: point(a), b: point(b), radiusA, radiusB });
    const onRing = (p, radius, height) => new THREE.Vector3(p.x, 0, p.z).setLength(radius).setY(height);
    const seatJoint = (label, p, radius) => join(label, p, onRing(p, frameRadius, frameY), radius, 0.018);
    const ground = (label, bottomY) =>
      registerSupport(`${chairName}-${label}-ground`, "ground", { bottomY, floorY: rugTop });
    const ringJoint = (label, p, radius) => join(label, p, onRing(p, ringRadius, ringY), radius, ringTube);

    // With ten sides the highest ring vertex is at sin(72°).
    const frameScaleY = (seatY - frameY) / (frameTube * Math.sin(Math.PI * 0.4));
    wood(bullnose(frameRadius, frameTube, 52, frameY, frameScaleY));
    // The cane wraps into the inner edge of the seat; only the upper face is visible.
    const caneRadius = 0.174;
    const caneProfile = [[0, 0.442], [caneRadius, 0.442], [caneRadius, 0.451], [0.12, 0.449], [0, 0.446]];
    const cane = new THREE.LatheGeometry(caneProfile.map(([r, y]) => new THREE.Vector2(r, y)), 52);
    // Project in chair space so the reeds follow the chair and the spline stays concentric.
    const { position, uv } = cane.attributes;
    for (let i = 0; i < position.count; i++) {
      uv.setXY(i, 0.5 + position.getX(i) / (2 * caneRadius), 0.5 + position.getZ(i) / (2 * caneRadius));
    }
    part("windowCane", place(cane, x, z, yaw)).setAttribute("uv", uv);
    seatJoint("cane-frame", vector([caneRadius, 0.451, 0]), 0);
    wood(bullnose(ringRadius, ringTube, 40, ringY));

    for (const side of [-1, 1]) {
      const top = vector([0.128 * side, frameY, 0.128]);
      const foot = vector([0.15 * side, rugTop, 0.15]);
      const height = top.y - foot.y;
      const leg = new THREE.CylinderGeometry(0.015, 0.01, height, radialSegments);
      const vertices = leg.attributes.position;
      // Shear the taper by 4.2 degrees, keeping a flat sole on the rug.
      for (let i = 0; i < vertices.count; i++) {
        const t = vertices.getY(i) / height + 0.5;
        vertices.setXYZ(i, vertices.getX(i) + THREE.MathUtils.lerp(foot.x, top.x, t),
          vertices.getY(i) + (foot.y + top.y) / 2, vertices.getZ(i) + THREE.MathUtils.lerp(foot.z, top.z, t));
      }
      // Transform normals by the inverse transpose of the shear to keep the round shading and UV seam.
      const normals = leg.attributes.normal;
      for (let i = 0; i < normals.count; i++) {
        const normal = new THREE.Vector3().fromBufferAttribute(normals, i);
        normal.y -= (normal.x * (top.x - foot.x) + normal.z * (top.z - foot.z)) / height;
        normal.normalize();
        normals.setXYZ(i, normal.x, normal.y, normal.z);
      }
      const geometry = wood(leg, false);
      geometry.computeBoundingBox();
      const ringT = (ringY - foot.y) / height;
      ground(`front-${side}`, geometry.boundingBox.min.y);
      seatJoint(`front-${side}-seat`, top, 0.015);
      ringJoint(`front-${side}-ring`, foot.clone().lerp(top, ringT), THREE.MathUtils.lerp(0.01, 0.015, ringT));
    }

    const rear = [[-0.14, rugTop, -0.145], [-0.14, 0.075, -0.145], [-0.133, ringY, -0.137],
      [-0.127, frameY, -0.132], [-0.157, 0.63, -0.167], [-0.177, 0.79, -0.192],
      [-0.169, 0.878, -0.204], [-0.118, 0.933, -0.217], [-0.063, 0.951, -0.223]];
    const reflect = ([px, y, pz]) => [-px, y, pz];
    const crown = [0, 0.955, -0.226];
    const outerSegments = 80;
    const outer = wood(tubeGeometry([...rear, crown, ...rear.map(reflect).reverse()], outerTube, outerSegments, radialSegments));
    const innerFoot = [-0.091, frameY, -0.158];
    const innerCrown = [0, 0.928, crown[2]];
    const inner = [innerFoot, [-0.119, 0.602, -0.157], [-0.129, 0.755, -0.18], [-0.109, 0.866, -0.205], [-0.057, 0.913, -0.22]];
    wood(tubeGeometry([...inner, innerCrown, ...inner.map(reflect).reverse()], innerTube, 44, radialSegments));
    join("inner-to-outer-crown", vector(innerCrown), vector(crown), innerTube, outerTube);
    for (const [label, mirror, segment] of [["left", vector, 0], ["right", (p) => vector(reflect(p)), outerSegments]]) {
      const end = segment * (radialSegments + 1);
      const sole = Array.from({ length: radialSegments + 1 }, (_, i) => outer.attributes.position.getY(end + i));
      ground(`rear-${label}`, Math.min(...sole));
      seatJoint(`rear-${label}-seat`, mirror(rear[3]), outerTube);
      ringJoint(`rear-${label}-ring`, mirror(rear[2]), outerTube);
      seatJoint(`inner-${label}-seat`, mirror(innerFoot), innerTube);
    }
    addContactShadow(x, z, 0.48, 0.48, 0.015);
  };
  chair(SEAT.x - 0.22, SEAT.z + 0.62, Math.PI - 0.30);
  chair(SEAT.x + 0.56, SEAT.z - 0.14, -Math.PI / 2 - 0.28);
  // Table: a generous 74 cm oak bistro top with a rounded edge and slim antique-brass wrap rim on a black cast-iron pedestal.
  const windowTableRadius = 0.37;
  part("oak", place(new THREE.CylinderGeometry(windowTableRadius, windowTableRadius, 0.03, 48).translate(0, 0.725, 0), SEAT.x, SEAT.z), { tile: 0.9 });
  part("oak", place(new THREE.TorusGeometry(windowTableRadius, 0.0105, 8, 48).rotateX(Math.PI / 2).translate(0, 0.725, 0), SEAT.x, SEAT.z), { tile: 0.9 });
  part("gold", place(new THREE.TorusGeometry(windowTableRadius + 0.0082, 0.0042, 5, 32).rotateX(Math.PI / 2).translate(0, 0.725, 0), SEAT.x, SEAT.z), { tile: 1 });
  part("iron", place(new THREE.LatheGeometry([[0.0005, 0.7], [0.04, 0.7], [0.026, 0.64], [0.02, 0.4], [0.034, 0.12], [0.06, 0.05], [0.0005, 0.05]].map((p) => new THREE.Vector2(p[0], p[1])), 24), SEAT.x, SEAT.z), { tile: 1 });
  // Paul 2026-12-11: the base was a flat black disc (a 2 cm cylinder) that read as a hole in the rug. It is now a cast-iron foot: a rolled rim, a shoulder and a low dome up to the column,
  // turned from one profile (same 23 cm radius, same 0 floor line, 5 cm tall at the column).
  const windowTableBase = part("iron", place(new THREE.LatheGeometry([[0.0005, 0], [0.214, 0], [0.228, 0.003], [0.234, 0.01], [0.231, 0.018], [0.218, 0.023], [0.17, 0.027], [0.11, 0.036], [0.065, 0.05], [0.0005, 0.052]].map((q) => new THREE.Vector2(q[0], q[1])), 48), SEAT.x, SEAT.z), { tile: 1 });
  windowTableBase.computeBoundingBox(); registerSupport("window-table-base-ground", "ground", { bottomY: windowTableBase.boundingBox.min.y });
  const tableTop = 0.74, tx = (dx) => SEAT.x + dx, tz = (dz) => SEAT.z + dz;
  // Crimson-red bistro ceramic cup & matching saucer echoing the red bentwood chairs and Chesterfield sofa.
  ceramicCup({ x: tx(0.16), y: tableTop - .002 * 1.2, z: tz(-0.06), scale: 1.2, coffee: true, tint: 0xc2221b });
  const pastryCentre = new THREE.Vector3(tx(.235), tableTop, tz(.114));
  // Plated golden butter croissant & antique-brass pastry fork beside the red cup on the enlarged 74 cm bistro table (same material batches, zero extra draw calls).
  {
    // Keep the whole plate off the open notebook, including the raised rim.
    const { x: px, z: pz } = pastryCentre;
    const dishProfile = [[0, 0.001], [0.044, 0.001], [0.048, 0], [0.052, 0.003], [0.070, 0.011], [0.072, 0.0135], [0.069, 0.014], [0.050, 0.007], [0.042, 0.0055], [.034, .0055], [.025, .0055], [.016, .0055], [.008, .0055], [0, 0.0055]].map(([r, y]) => new THREE.Vector2(r, y));
    const plate = part("loungeDetail", colorize(new THREE.LatheGeometry(dishProfile, 32).translate(px, tableTop, pz), 0xf3ede0), { tile: 1 });
    part("gold", new THREE.TorusGeometry(0.070, 0.0011, 5, 32).rotateX(Math.PI / 2).translate(px, tableTop + 0.0135, pz), { tile: 1 });
    // A soft contact shade below the crescent and along the handle, baked into the china.
    const china = plate.attributes;
    for (let i = 0; i < china.position.count; i++) {
      if (china.position.getY(i) < tableTop + .005) continue;
      const x = china.position.getX(i) - px, z = china.position.getZ(i) - pz;
      const underRoll = Math.exp(-((x / .041) ** 4 + ((z + .019 - .023 * (x / .045) ** 2) / .016) ** 2));
      const underFork = Math.exp(-((x / .037) ** 4 + ((z - .030) / .005) ** 2));
      const f = 1 - .54 * underRoll - .25 * underFork;
      china.color.setXYZ(i, f * china.color.getX(i), f * china.color.getY(i), f * china.color.getZ(i));
    }
    // One crescent. The rolled layers wrap diagonally around a tapered
    // section, with a toasted ridge, a paler exposed fold and a flat underside.
    const pos = [], colours = [], idx = [], along = 42, around = 12;
    const butter = new THREE.Color(0xffce78), crust = new THREE.Color(0x9b4319), tint = new THREE.Color();
    const well = tableTop + dishProfile.at(-1).y;
    for (let i = 0; i <= along; i++) {
      const t = i / along, u = t * 2 - 1, arch = Math.sin(Math.PI * t);
      for (let j = 0; j < around; j++) {
        const theta = j * Math.PI * 2 / around, up = Math.sin(theta);
        const phase = t * 14 * Math.PI + Math.cos(theta) * (1.1 - .8 * u) + .8 * Math.sin(t * 9);
        const layer = Math.cos(phase) + .27 * Math.sin(2 * phase);
        const radius = (.002 + .019 * arch ** .78) * (1 - .094 * layer);
        const lift = .0045 + .0115 * arch + .002 * u * u;
        pos.push(px + u * .045, well + Math.max(-.00035, lift + radius * up),
          pz - .019 + .023 * u * u + radius * Math.cos(theta));
        const bake = .44 + .20 * up - .26 * layer + .095 * Math.sin(3 * theta + 5 * u) + .06 * Math.sin(i * 31 + j * 17);
        tint.copy(butter).lerp(crust, THREE.MathUtils.clamp(bake, .04, .96)).multiplyScalar(up < -.5 ? .62 : 1);
        colours.push(tint.r, tint.g, tint.b);
        const a = i * around + j, b = i * around + (j + 1) % around;
        if (i) idx.push(a - around, a, b - around, a, b, b - around);
      }
    }
    const end = along * around;
    for (let j = 1; j < around - 1; j++) idx.push(0, j, j + 1, end, end + j + 1, end + j);
    const pastry = new THREE.BufferGeometry();
    pastry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    pastry.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
    pastry.setIndex(idx); pastry.computeVertexNormals();
    // Batch with this plate. Extending the distant pastry-case batch to the
    // window would bring it into the phone's opening frustum.
    part("loungeDetail", pastry);

    // A curved handle bears in the well. The three tines meet the same bolster.
    const handle = tubeGeometry([[-.049, .0116], [-.022, .0071], [.002, .0071], [.021, .0076]]
      .map(([x, y]) => [px + x, tableTop + y, pz + .030]), .0017, 12, 6);
    part("gold", handle);
    part("gold", new THREE.BoxGeometry(.006, .002, .012).translate(px + .022, tableTop + .0076, pz + .030));
    for (const dz of [-.0045, 0, .0045]) part("gold", rodGeometry(
      [px + .024, tableTop + .0076, pz + .030 + dz], [px + .044, tableTop + .0115, pz + .030 + dz], .00085, 6));
    plate.computeBoundingBox();
    const radius = (plate.boundingBox.max.x - plate.boundingBox.min.x) / 2;
    const support = new THREE.Mesh(plate, materials.loungeDetail);
    const ray = new THREE.Raycaster(), point = new THREE.Vector3();
    ray.ray.direction.set(0, -1, 0);
    const seatGap = geometry => {
      let gap = Infinity;
      const p = geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        point.fromBufferAttribute(p, i);
        if (point.y > plate.boundingBox.max.y + .001) continue;
        ray.ray.origin.set(point.x, tableTop + .08, point.z);
        const hit = ray.intersectObject(support, false)[0];
        if (hit) gap = Math.min(gap, point.y - hit.point.y);
      }
      return gap * 1000;
    };
    windowPastryFit = {
      seatMm: seatGap(pastry), forkMm: seatGap(handle), radius,
      tableMarginMm: (windowTableRadius - radius - Math.hypot(px - SEAT.x, pz - SEAT.z)) * 1000,
    };
    addContactShadow(px, pz, 0.16, 0.16, tableTop + 0.0005);
    registerSupport("window-table-pastry-plate", "rest", { base: { x: px, y: tableTop, z: pz, radius: 0.052 }, surface: { shape: "circle", x: SEAT.x, z: SEAT.z, radius: windowTableRadius, y: tableTop } });
  }
  // An open notebook (two page blocks tilted into a shallow V on a dark cover) and a pen lying across it. What is written on it is drawn in story.js.
  const storyPages = [];
  {
    const nx = tx(-0.04), nz = tz(0.12), yaw = 0.35;
    const cover = new THREE.BoxGeometry(0.34, 0.008, 0.23).translate(0, tableTop + 0.004, 0);
    cover.computeBoundingBox();
    const centre = pastryCentre.clone().sub(new THREE.Vector3(nx, 0, nz)).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw);
    windowPastryFit.bookGapMm = (cover.boundingBox.distanceToPoint(centre) - windowPastryFit.radius) * 1000;
    part("cover", place(cover, nx, nz, yaw), { tile: 1 });
    for (const side of [-1, 1]) {
      const pages = new THREE.BoxGeometry(0.155, 0.011, 0.205).rotateZ(side * 0.04).translate(side * 0.082, tableTop + 0.0135, 0);
      part("paper", place(pages, nx, nz, yaw), { tile: 1 });
      storyPages.push(place(new THREE.PlaneGeometry(0.153, 0.203).rotateX(-Math.PI / 2).rotateZ(side * 0.04).translate(side * 0.082, tableTop + 0.0193, 0), nx, nz, yaw));
    }
    // A dark lacquer pen with a metal cap, fine point and arrow-like clip; an original nod to a classic writing instrument, without a mark or logo.
    const penPart = (key, geometry) => part(key, place(geometry.rotateZ(Math.PI / 2).rotateY(0.5)
      .translate(0.088, tableTop + 0.0245, 0.072), nx, nz, yaw), { tile: 1 });
    penPart("black", new THREE.CylinderGeometry(0.0046, 0.004, 0.103, 10).translate(0, -0.0165, 0));
    penPart("steel", new THREE.CylinderGeometry(0.0052, 0.0052, 0.045, 10).translate(0, 0.0575, 0));
    penPart("gold", new THREE.TorusGeometry(0.00525, 0.0007, 4, 10).rotateX(Math.PI / 2).translate(0, 0.034, 0));
    penPart("steel", new THREE.ConeGeometry(0.0038, 0.018, 10).rotateX(Math.PI).translate(0, -0.077, 0));
    penPart("gold", rodGeometry([0, 0.076, 0.0056], [0, 0.045, 0.0056], 0.0009, 4));
    for (const side of [-1, 1]) penPart("gold", rodGeometry([side * 0.0035, 0.048, 0.0056], [0, 0.039, 0.0056], 0.0008, 4));
  }
  // A glass vase of hydrangea: round white blooms on bent stems with big leaves.
  {
    const vx = tx(-0.16), vz = tz(-0.08);
    part("glass", new THREE.LatheGeometry([[0.0005, 0], [0.032, 0], [0.04, 0.05], [0.026, 0.1], [0.022, 0.14], [0.03, 0.155]].map((p) => new THREE.Vector2(p[0], p[1])), 20).translate(vx, tableTop, vz), { tile: 1 });
    part("water", new THREE.CylinderGeometry(0.036, 0.034, 0.06, 20).translate(vx, tableTop + 0.04, vz), { tile: 1 });
    let seed = 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // The flower head grows around the end of its stem. Each four-petal
    // floret starts just inside the dome, even when viewed from below.
    const hydrangea = (x, y, z) => {
      const centre = new THREE.Vector3(x, y + .016, z);
      part("bloom", colorize(new THREE.SphereGeometry(.032, 10, 7).translate(...centre.toArray()), 0xdacdaa));
      const positions = [], shades = [], indices = [];
      const point = (p, hex) => {
        positions.push(...p.toArray()); new THREE.Color(hex).toArray(shades, shades.length);
      };
      for (let k = 0; k < 15; k++) {
        const az = k * 2.4, v = .99 - k * .082, r = Math.sqrt(1 - v * v);
        const normal = new THREE.Vector3(r * Math.cos(az), v, r * Math.sin(az));
        const base = centre.clone().addScaledVector(normal, .029);
        const axis = new THREE.Vector3(-Math.sin(az), 0, Math.cos(az));
        const hub = positions.length / 3;
        point(base, 0xcda65e);
        for (let j = 0; j < 4; j++) {
          const dir = axis.clone().applyAxisAngle(normal, j * Math.PI / 2 + k);
          const cross = new THREE.Vector3().crossVectors(normal, dir);
          const start = positions.length / 3;
          for (const [along, across, high] of [[.008, -.006, .005], [.015, -.005, .010], [.017, 0, .009], [.015, .005, .010], [.008, .006, .005]]) {
            point(base.clone().addScaledVector(dir, along).addScaledVector(cross, across).addScaledVector(normal, high),
              along < .01 ? 0xefdfb4 : 0xfff9ea);
          }
          for (let m = 0; m < 4; m++) indices.push(hub, start + m, start + m + 1);
        }
      }
      const petals = new THREE.BufferGeometry();
      petals.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      petals.setAttribute("color", new THREE.Float32BufferAttribute(shades, 3));
      petals.setIndex(indices); petals.computeVertexNormals();
      part("bloom", petals);
    };
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + .4, dx = Math.cos(a), dz = Math.sin(a);
      const lean = .05 + rnd() * .05, h = .2 + rnd() * .06;
      const at = (radius, rise) => [vx + radius * dx, tableTop + rise, vz + radius * dz];
      const bloom = at(lean, h);
      const stem = tubeGeometry([at(.011, .035), at(.012, .14), at(.012, .167), bloom], .0035, 8, 5);
      part("leaf", stem, { tile: 1 });
      hydrangea(...bloom);
      const origin = stem.parameters.path.getPointAt(.73 + i * .032);
      const tip = origin.clone().add(new THREE.Vector3(.026 * dx, .008, .026 * dz));
      part("leaf", rodGeometry(origin.toArray(), tip.toArray(), .0018, 5), { tile: 1 });
      const leaf = new THREE.SphereGeometry(.036, 8, 4).scale(1, .12, .62);
      part("leafDark", leaf.rotateY(-a).translate(tip.x + dx * .016, tip.y, tip.z + dz * .016), { tile: 1 });
    }
  }

  const story = createStory({ pages: storyPages, table: { x: SEAT.x, z: SEAT.z, top: tableTop }, wallX: X0, compact });
  scene.add(story.mesh);

  // Five cloth bindings share the shelf batch. The curved back faces the room
  // and the cut paper stops inside both boards, including on the window sill.
  const shelfBook = (x, y, z, yaw, w, h, d, cover) => {
    const put = (g, hex) => part("loungeDetail", colorize(place(g, x, z, yaw, y), hex));
    const board = .0022, rise = .004, fold = d / 2 - rise;
    const lowerBoard = put(new THREE.BoxGeometry(w, board, d - rise).translate(0, board / 2, -rise / 2), cover);
    const upperBoard = put(new THREE.BoxGeometry(w, board, d - rise).translate(0, h - board / 2, -rise / 2), cover);
    lowerBoard.computeBoundingBox(); upperBoard.computeBoundingBox();
    put(new THREE.BoxGeometry(w - .006, h - 2 * board, d - rise - .003).translate(0, h / 2, -.0005), 0xefe0bc);
    const spine = (length, radius, open) => new THREE.CylinderGeometry(h / 2, h / 2, length, open ? 6 : 8, 1, open, -Math.PI / 2, Math.PI)
      .scale(1, 1, 2 * radius / h).rotateZ(-Math.PI / 2).translate(0, h / 2, fold);
    const back = colorize(weldSmooth(spine(w, rise, false)), cover);
    const { color, position } = back.attributes;
    for (let i = 0; i < position.count; i++) {
      const t = position.getY(i) / h, v = .48 + .76 * t + .23 * Math.sin(t * Math.PI);
      color.setXYZ(i, v * color.getX(i), v * color.getY(i), v * color.getZ(i));
    }
    part("loungeDetail", place(back, x, z, yaw, y));
    for (const sign of [-1, 1]) put(spine(.003, rise + .0008, true).translate(sign * w * .35, 0, 0), 0xddbb76);
    return { bottom: lowerBoard.boundingBox.min.y, top: upperBoard.boundingBox.max.y };
  };
  {
    const sillX = X0 - .02, sillZ = -.18, sillTop = WINDOW.y0 + .005, sillYaw = Math.PI / 2 + .06;
    const first = shelfBook(sillX, sillTop, sillZ, sillYaw, .19, .026, .13, COLORS.terracotta);
    const second = shelfBook(sillX, sillTop + .026, sillZ, sillYaw + .16, .17, .021, .12, 0x5c4630);
    registerSupport("reading-sill-top", "rest", { base: { x: sillX, y: second.bottom, z: sillZ }, surface: { shape: "rect", x0: sillX - .06, x1: sillX + .06, z0: sillZ - .09, z1: sillZ + .09, y: first.top } });
    registerSupport("window-sill-books", "rest", { base: { x: sillX, y: first.bottom, z: sillZ, radius: 0.07 }, surface: { shape: "rect", x0: X0 - 0.11, x1: X0 + 0.07, z0: WINDOW.z0 - 0.06, z1: WINDOW.z1 + 0.06, y: sillTop } });
    // A 55 mm milk jug beside the cup: a turned ceramic body with a small loop handle.
    const jx = tx(0.24), jz = tz(-0.12);
    const jugProfile = [[0, 0.001], [0.020, 0], [0.023, 0.005], [0.019, 0.013], [0.016, 0.060], [0.021, 0.068], [0.018, 0.073], [0.014, 0.070], [0.013, 0.062], [0.0145, 0.015], [0.018, 0.007], [0, 0.004]];
    part("ceramic", new THREE.LatheGeometry(jugProfile.map(([r, h]) => new THREE.Vector2(r, h)), 16).translate(jx, tableTop, jz), { tile: 1 });
    const loop = tubeGeometry([[.015, .055, 0], [.030, .057, 0], [.035, .046, 0],
      [.030, .032, 0], [.016, .024, 0]], .0025, 9, 5);
    part("ceramic", loop.translate(jx, tableTop, jz), { tile: 1 });
    registerSupport("window-table-milk-jug", "rest", { base: { x: jx, y: tableTop, z: jz, radius: 0.03 }, surface: { shape: "circle", x: SEAT.x, z: SEAT.z, radius: windowTableRadius, y: tableTop } });
  }

  // Floor plants: Room 01's image-to-3D plant (models/plant.glb, also in Room 02), big leaves on a pot, loaded once and cloned. One stands between the counter end and the
  // window, one in the lounge corner. (Paul, 2026-11-14: the old hand-built plant was not solid enough.) The shadow map is cached, so a loaded plant asks for a redraw.
  const plantSource = loadModel("plant", { height: 1 }).catch(() => null);
  const floorPlant = (name, x, z, height) => plantSource.then((src) => {
    if (!src) return; const g = src.clone(); g.name = name; g.scale.setScalar(height); g.position.set(x, 0, z); scene.add(g); dirtyShadows(); render();
  });
  floorPlant("floor-plant-window", -2.88, -0.62, 1.55).then(() => {
    // The pot had no soil (Paul 2026-11-18), the same fix as Rooms 02 and 01: a soil disc 8 mm (at Room 01's size) below the lip with white gravel and six raised
    // pebbles, one textured mesh. Measured on Room 01's copy of this model (lip at 0.281 of the plant's height, pot centre 0.027 h left of and 0.019 h behind
    // the plant's box centre, inner radius 0.147 h), scaled to this one's 1.55 m.
    if (!scene.getObjectByName("floor-plant-window")) return;
    const H = 1.55, SOIL = { x: -2.88 - .0267 * H, z: -.62 + .0188 * H, y: .2756 * H, r: .1467 * H };
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const disc = new THREE.RingGeometry(0, SOIL.r, 32, 4).rotateX(-Math.PI / 2);
    const parts = [disc], raised = [];
    for (let i = 0; i < 6; i++) {
      const a = i * 1.9 + .4, d = .08 + (i % 3) * .04, r = .009 + (i % 2) * .003;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      raised.push({ x, z, r: r * 1.2 });
      parts.push(new THREE.SphereGeometry(r, 6, 4).scale(1.2, .55, 1).translate(x, r * .3, z));
    }
    const geometry = mergeGeometries(parts, false);
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      uv.setXY(i, .5 + position.getX(i) / (2 * SOIL.r), .5 - position.getZ(i) / (2 * SOIL.r));
    }
    geometry.translate(SOIL.x, SOIL.y, SOIL.z);
    const map = windowGravel(SOIL, raised, rnd);
    const soil = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map, roughness: .93, emissiveMap: map, emissive: 0x645d51 }));
    soil.name = "floor-plant-window-soil"; soil.receiveShadow = true; scene.add(soil); dirtyShadows(); render();
  });

  // Shelf things: four plates and two mugs on the lower shelf; two jars with oak lids and a trailing pothos on the upper one.
  {
    const lower = 1.75 + 0.035, upper = 2.15 + 0.035, zS = BACK + 0.13;
    const shelfSupport = (y) => ({ shape: "rect", x0: -2.5, x1: -1, z0: BACK, z1: BACK + 0.24, y });
    // Paul 2026-12-24: real cafe sizes and clustered merchandising, not one soldier row of identical primitives. Depth stays inside the 24 cm board.
    const rest = (x, y, radius, dz = 0) => registerSupport(`shelf-cup-or-canister-${x}-${y}`, "rest", { base: { x, y, z: zS + dz, radius }, surface: shelfSupport(y) });
    // The shelves, dressed like a real international cafe (Paul: fewer identical white cups; mugs, canisters and colourful tumblers, a few cute things). Everything is vertex-coloured into
    // the existing batch. No brand names or logos anywhere: the souvenir-style mugs carry a navy band and a warm gold rim only.
    const tint = (g, hex) => part("loungeDetail", colorize(g, hex), { tile: 1 });
    const lathe = (profile, segs = 22) => weldSmooth(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), segs));
    const turn = (g, x, z, yaw) => (yaw ? g.translate(-x, 0, -z).rotateY(yaw).translate(x, 0, z) : g);
    // Hollow one-way mug: outer wall up, rounded lip, inner wall down, interior floor above y = 0. Handle ends bury 3.5 mm and are capped.
    // On the back wall most of the front of each pot is in shade. Let the
    // curved glaze pick up the street window on the left. No extra lights.
    const glaze = (g, hex, tones) => {
      const body = colorize(g, hex);
      const { position, normal, color } = body.attributes;
      const pigment = new THREE.Color(hex);
      for (let i = 0; i < position.count; i++) {
        const nx = normal.getX(i), nz = normal.getZ(i);
        const open = nx * position.getX(i) + nz * position.getZ(i) >= 0;
        const light = open ? Math.max(0, nz * .78 - nx * .62) : 0;
        const shade = tones(position.getY(i), open) * (.71 + .43 * light);
        const glint = .096 * light ** 32;
        color.setXYZ(i, pigment.r * shade + glint, pigment.g * shade + glint * .84, pigment.b * shade + glint * .63);
      }
      return body;
    };
    const mug = (x, y, color, { souvenir = false, handle = 1, yaw = 0, dz = 0, kind = "standard", foot = 0, band = 0 } = {}) => {
      const z = zS + dz, put = (g, hex) => tint(turn(g, x, z, yaw), hex);
      const R = kind === "latte" ? 0.040 : kind === "espresso" ? 0.0355 : 0.041, H = kind === "latte" ? 0.105 : kind === "espresso" ? 0.071 : 0.094;
      const profile = [[0, 0], [R * 0.70, 0], [R * 0.90, 0.0024], [R, 0.007], [R * 1.01, H * 0.82], [R * 1.03, H * 0.93], [R * 0.99, H], [R * 0.90, H * 0.975], [R * 0.86, H * 0.90], [R * 0.84, 0.009], [R * 0.72, 0.0062], [0, 0.0062]];
      const body = glaze(lathe(profile, 22), color, (py, outer) =>
        py > H * .985 ? 1.55 : outer ? .65 + .48 * py / H : .32 + .45 * py / H);
      part("loungeDetail", body.translate(x, y, z));
      const outer = R * 1.02, loop = outer - 0.0035, tube = kind === "espresso" ? 0.0032 : 0.0038, hy = H * 0.52, hr = H * 0.22;
      const wallAt = (yy) => {
        const knots = [[0.007, R], [H * 0.82, R * 1.01], [H * 0.93, R * 1.03], [H, R * 0.99]];
        for (let i = 1; i < knots.length; i++) if (yy <= knots[i][0] || i === knots.length - 1) {
          const [y0, r0] = knots[i - 1], [y1, r1] = knots[i], t = Math.min(1, Math.max(0, (yy - y0) / Math.max(1e-6, y1 - y0)));
          return r0 + (r1 - r0) * t;
        }
        return R;
      };
      const bandRing = (yy, hBand, hex) => {
        const r0 = wallAt(yy - hBand / 2) + 0.0009, r1 = wallAt(yy + hBand / 2) + 0.0009;
        put(new THREE.CylinderGeometry(r1, r0, hBand, 22, 1, true).translate(x, y + yy, z), hex);
      };
      put(weldSmooth(new THREE.TorusGeometry(hr, tube, 6, 10, Math.PI).rotateZ(-Math.PI / 2 * handle).translate(x + handle * loop, y + hy, z)), color);
      for (const side of [-1, 1]) put(weldSmooth(new THREE.SphereGeometry(tube, 6, 4).translate(x + handle * loop, y + hy + side * hr, z)), color);
      if (foot) put(lathe([[outer - 0.001, 0.0012], [outer + 0.0014, 0.0012], [outer + 0.0014, 0.0054], [outer - 0.001, 0.0054]], 20).translate(x, y, z), foot);
      if (band) bandRing(H * 0.48, 0.0042, band);
      if (souvenir) { bandRing(0.014, 0.0075, 0x2d4154); bandRing(H * 0.93, 0.0024, 0xc4a46a); }
      rest(x, y, Math.max(outer + 0.004, loop + hr + tube), dz);
    };
    const tumbler = (x, y, color, collar, h, rTop, dz = 0, { lid = true, straw = false } = {}) => {
      const z = zS + dz, body = lid ? h - 0.014 : h, rBot = rTop * 0.88;
      tint(lathe([[0, 0], [rBot * 0.86, 0], [rBot, 0.004], [rBot * 1.04, 0.014], [rTop * 0.98, body - 0.018], [rTop, body - 0.006], [rTop * 0.95, body], [rTop * 0.88, body - 0.004], [rTop * 0.85, body - 0.016], [rBot * 0.92, 0.012], [0, 0.008]], 20).translate(x, y, z), color);
      tint(lathe([[rTop * 0.98, body - 0.016], [rTop * 1.04, body - 0.016], [rTop * 1.04, body - 0.006], [rTop * 0.98, body - 0.006]], 18).translate(x, y, z), collar);
      tint(new THREE.TorusGeometry(rTop * 1.01, 0.0011, 5, 18).rotateX(Math.PI / 2).translate(x, y + body - 0.011, z), 0xc4a46a);
      if (lid) tint(lathe([[0, body + 0.001], [rTop * 0.90, body + 0.001], [rTop * 0.98, body + 0.004], [rTop * 0.98, body + 0.010], [rTop * 0.86, body + 0.013], [0.012, body + 0.014], [0, body + 0.014]], 18).translate(x, y, z), collar);
      if (straw) tint(rodGeometry([x + 0.006, y + body + 0.004, z + 0.002], [x + 0.018, y + body + 0.050, z - 0.006], 0.0017, 6), 0xc8cac6);
      rest(x, y, rTop + 0.003, dz);
    };
    const canister = (x, y, totalH, R, color, lidColor, dz = 0, knob = 0xc4a46a) => {
      const z = zS + dz, h = totalH - .042;
      // A darker foot and a bright shoulder keep the glaze legible from below.
      // The neck stops at the underside of the lid. No hidden inner tiers.
      const turned = (profile, segments, base, hex, tones) => {
        const g = glaze(lathe(profile, segments), hex, py =>
          tones[profile.findIndex(([, height]) => Math.abs(py - height) < .00001)] ?? 1);
        part("loungeDetail", g.translate(x, y + base, z));
      };
      turned([[0,0],[R*.86,0],[R,.006],[R*1.02,.016],[R*1.01,h*.70],[R*.90,h*.86],
        [R*.76,h-.004],[R*.72,h+.008],[0,h+.008]], 20, 0, color, [.49,.49,.71,.88,1.14,1.32,.84,.54,.54]);
      const bandH = Math.min(.028, h * .28);
      const rAt = yy => R * (1.02 - .01 * (yy - .016) / (h * .70 - .016));
      const middle = h * .42;
      const band = new THREE.CylinderGeometry(rAt(middle + bandH / 2) + .0008, rAt(middle - bandH / 2) + .0008, bandH, 20, 1, true);
      part("loungeDetail", glaze(band, 0xede0bf, () => 1).translate(x, y + middle, z));
      // Inlaid lozenge on the cream slip band, flush at the centre.
      for (const [size, depth, pigment] of [[.44, .001, color], [.24, .0013, knob]]) {
        tint(new THREE.PlaneGeometry(size * bandH, size * bandH).rotateZ(Math.PI / 4)
          .translate(x, y + middle, z + rAt(middle) + depth), pigment);
      }
      turned([[0,0],[R*.86,0],[R*1.04,.003],[R*1.06,.008],[R*1.02,.014],[R*.36,.017],[0,.017]],
        20, h + .008, lidColor, [.38,.38,.66,1.08,1.52,1,1]);
      turned([[0,0],[.006,0],[.0072,.004],[.005,.010],[.008,.014],[.007,.018],[0,.018]],
        10, h + .024, knob, [.45,.45,1.25,.65,1.45,.93,.93]);
      rest(x, y, R * 1.06, dz);
    };
    // Five plates nest on the flat well of the one below. The bottom foot is flush.
    const plate = (x, y, z, hex) => tint(lathe([[0,0],[.048,0],[.052,.003],[.077,.008],[.095,.018],
      [.093,.021],[.084,.018],[.056,.010],[0,.010]], 20).translate(x, y, z), hex);
    // lower shelf clusters: plates, mug pair, staggered tumblers, mug pair, canister and cat
    [[0xf2eadc, 0, 0], [0x8aa084, 0.003, -0.002], [0xb86646, -0.002, 0.003], [0xe6d3b0, 0.004, -0.001], [0xf2eadc, -0.003, 0.002]].forEach(([c, dx, dz], i) => plate(-2.35 + dx, lower + i * .010, zS - 0.004 + dz, c));
    rest(-2.35, lower, 0.099, -0.004);
    mug(-2.155, lower, 0xf2eadc, { souvenir: true, yaw: 0.3, dz: 0.018, kind: "standard", foot: 0xd8c4a4 });
    mug(-2.015, lower, 0xb86646, { handle: -1, yaw: -0.45, dz: -0.014, kind: "latte", band: 0xc4a46a });
    tumbler(-1.845, lower, 0xf2eadc, 0xc8cac6, 0.164, 0.039, -0.022, { lid: true });
    tumbler(-1.695, lower, 0x2e2b29, 0x5c3e28, 0.132, 0.040, 0.020, { lid: false, straw: true });
    mug(-1.545, lower, 0xc89543, { yaw: 0.55, dz: 0.014, kind: "espresso", foot: 0xf2eadc });
    mug(-1.400, lower, 0xf2eadc, { souvenir: true, handle: -1, yaw: -0.25, dz: -0.016, kind: "standard" });
    canister(-1.255, lower, 0.130, 0.0455, 0x6f8569, 0x5c3e28, 0.012);
    { const cx = -1.085, cream = 0xf2eadc, cz = zS - 0.006; // ~9.5 cm seated cat beside the 13 cm canister
      tint(new THREE.SphereGeometry(0.030, 12, 8).scale(1.02, 0.94, 0.88).translate(cx, lower + 0.028, cz), cream);
      tint(new THREE.SphereGeometry(0.020, 10, 8).translate(cx + 0.002, lower + 0.066, cz + 0.006), cream);
      for (const sx of [-1, 1]) {
        tint(new THREE.ConeGeometry(0.0074, 0.016, 6).rotateZ(sx * 0.18).translate(cx + sx * 0.011, lower + 0.086, cz + 0.004), cream);
        tint(new THREE.ConeGeometry(0.0038, 0.009, 5).rotateZ(sx * 0.18).translate(cx + sx * 0.011, lower + 0.085, cz + 0.0065), 0xc4a090);
      }
      tint(new THREE.TorusGeometry(0.016, 0.004, 5, 10, Math.PI * 1.15).rotateX(0.35).rotateZ(0.4).translate(cx - 0.020, lower + 0.025, cz - 0.010), cream);
      tint(new THREE.TorusGeometry(0.0172, 0.0022, 5, 12).rotateX(Math.PI / 2).translate(cx + 0.001, lower + 0.050, cz + 0.005), 0xb86646);
      tint(new THREE.SphereGeometry(0.0024, 6, 4).translate(cx - 0.006, lower + 0.068, cz + 0.024), 0x3a2f2a); tint(new THREE.SphereGeometry(0.0024, 6, 4).translate(cx + 0.009, lower + 0.068, cz + 0.024), 0x3a2f2a);
      tint(new THREE.SphereGeometry(0.0018, 5, 4).translate(cx + 0.002, lower + 0.062, cz + 0.0255), 0xb86646);
      rest(cx, lower, 0.041, -0.006); }
    // upper shelf: triangular canister trio, tapering books, two mugs, pothos, carafe and bud vase
    canister(-2.400, upper, 0.210, 0.0575, 0x6f8569, 0x5c3e28, -0.018);
    canister(-2.270, upper, 0.150, 0.0495, 0xb86646, 0x5c3e28, 0.026);
    canister(-2.155, upper, 0.105, 0.0415, 0x3e5263, 0xa67c52, -0.014, 0xa67c52);
    let bookSeat = upper;
    [[0x2d4154, 0.22, 0.16, 0.030], [0x9e5339, 0.20, 0.15, 0.026], [0xc69b4e, 0.18, 0.14, 0.022]].forEach(([c, w, d, h], i) => {
      const book = shelfBook(-1.99, upper + [0, .030, .056][i], BACK + .118, .04 - i * .03, w, h, d, c);
      registerSupport("reading-bar-" + i, "rest", {
        base: { x: -1.99, y: book.bottom, z: BACK + .118 }, surface: shelfSupport(bookSeat),
      });
      bookSeat = book.top;
    });
    registerSupport("shelf-cup-or-canister--1.99-2.185", "rest", { base: { x: -1.990, y: upper, z: BACK + 0.118, radius: 0.112 }, surface: shelfSupport(upper) });
    mug(-1.808, upper, 0x6f8569, { yaw: -0.2, dz: 0.020, kind: "latte", foot: 0xd8c4a4, handle: 1 });
    mug(-1.668, upper, 0xe6d3b0, { handle: 1, yaw: 0.35, dz: -0.014, kind: "espresso", band: 0x8aa084 });
    tumbler(-1.168, upper, 0x8aa084, 0xc8cac6, 0.175, 0.0435, 0.016, { lid: true });
    tint(lathe([[0, 0], [0.018, 0], [0.022, 0.005], [0.020, 0.012], [0.028, 0.036], [0.0365, 0.068], [0.034, 0.098], [0.022, 0.122], [0.0185, 0.136], [0.020, 0.144], [0.0165, 0.148], [0.0145, 0.142], [0.016, 0.128], [0.026, 0.100], [0.030, 0.068], [0.022, 0.034], [0.014, 0.016], [0, 0.014]], 20).translate(-1.052, upper, zS - 0.004), 0xefe6d6);
    { const yb = 0.062, rb = 0.028 + (0.0365 - 0.028) * ((yb - 0.004 - 0.036) / 0.032), rt = 0.028 + (0.0365 - 0.028) * ((yb + 0.004 - 0.036) / 0.032);
      tint(new THREE.CylinderGeometry(rt + 0.0010, rb + 0.0010, 0.008, 20, 1, true).translate(-1.052, upper + yb, zS - 0.004), 0x8aa084); }
    rest(-1.052, upper, 0.037, -0.004);
    // The pothos on the upper shelf (Paul: the leaves did not obey physics; vines hung straight down THROUGH the shelf board). A real trailing pothos stands in an open pot with soil, and its
    // vines climb out of the soil, drape over the FRONT rim, clear the shelf's front edge (the board is 0.24 m deep, the pot centre 0.13 m in, so the edge is 0.11 m in front of the
    // centre) and only then hang down, with small heart-shaped leaves on short stalks along them, all facing out. Physics check by the numbers: every vine point is above the board
    // (y >= shelf top) until its z is past the front edge; the lowest tip is 0.30 m under the shelf top, above the mugs on the lower shelf.
    {
      const potX = -1.508, edgeZ = BACK + 0.24, soilY = upper + 0.112;
      registerSupport("pothos-pot-on-shelf", "rest", { base: { x: potX, y: upper, z: zS, radius: 0.070 }, surface: shelfSupport(upper) });
      tint(lathe([[0, 0], [0.048, 0], [0.054, 0.006], [0.064, 0.092], [0.068, 0.112], [0.070, 0.120], [0.066, 0.125], [0.060, 0.120], [0.058, 0.110], [0.050, 0.014], [0, 0.014]], 22).translate(potX, upper, zS), 0xefe6d6);
      tint(new THREE.CircleGeometry(0.058, 18).rotateX(-Math.PI / 2).translate(potX, soilY, zS), 0x3e2d20);
      let seed = 14; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const heart = new THREE.Shape(); heart.moveTo(0, -0.034); heart.bezierCurveTo(-0.034, -0.006, -0.024, 0.028, 0, 0.012); heart.bezierCurveTo(0.024, 0.028, 0.034, -0.006, 0, -0.034); // the tip points down
      const leafGeo = new THREE.ShapeGeometry(heart, 4);
      const foldLeaf = (leaf) => { const p = leaf.attributes.position; for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i); p.setZ(i, 0.012 * (1 - Math.min(1, Math.abs(px) / 0.028)) * (0.5 + 0.5 * Math.max(0, (py + 0.03) / 0.05))); } leaf.computeVertexNormals(); return leaf; };
      const leafTone = [0x4b7c37, 0x3d6b2d, 0x639445, 0x7ca24c, 0x4b7c37];
      const vineLean = [-0.11, -0.055, 0.01, 0.06, 0.115], vineDrop = [0.18, 0.26, 0.21, 0.28, 0.17];
      for (let v = 0; v < 5; v++) {
        const vx = potX + (v - 2) * 0.016, drop = vineDrop[v], lean = vineLean[v];
        const pts = [[vx, soilY - 0.004, zS - 0.004], [vx + lean * 0.08, upper + 0.146, zS + 0.048], [vx + lean * 0.22, upper + 0.138, zS + 0.090], [vx + lean * 0.42, upper + 0.072, edgeZ + 0.014],
          [vx + lean * 0.72, upper - 0.05, edgeZ + 0.022], [vx + lean, upper - drop, edgeZ + 0.026]];
        const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
        registerSupport(`pothos-vine-${v}-shelf`, "barrier", { points: curve.getPoints(80).map((p) => ({ x: p.x, y: p.y, z: p.z })), radius: 0.0028,
          box: { x0: -2.5, x1: -1, y0: 2.15, y1: upper, z0: BACK, z1: BACK + 0.24 } });
        tint(new THREE.TubeGeometry(curve, 14, 0.0026, 5, false), 0x3f6a33);
        for (let k = 0; k < 7; k++) {
          const t = 0.42 + (k / 6) * 0.56, p = curve.getPoint(t), side = k % 2 ? 1 : -1, size = 0.78 + rnd() * 0.42;
          const leaf = foldLeaf(leafGeo.clone().scale(size, size, 1).rotateX(-0.18 - rnd() * 0.10).rotateY(side * (0.28 + rnd() * 0.42)).rotateZ(side * 0.14 * (rnd() + 0.4)));
          tint(leaf.translate(p.x + side * 0.008, p.y - 0.004, p.z + 0.012), leafTone[(v + k) % leafTone.length]);
        }
      }
      // the crown: a few leaves standing up from the soil on their own stalks, inside the pot's radius
      for (let k = 0; k < 8; k++) {
        const ang = k * 0.8, r = 0.018 + (k % 3) * 0.011, x = potX + Math.cos(ang) * r, z = zS + Math.sin(ang) * r, h = 0.048 + (k % 3) * 0.018;
        tint(rodGeometry([x, soilY - 0.004, z], [x + Math.cos(ang) * 0.018, soilY + h, z + Math.sin(ang) * 0.018], 0.0021, 5), 0x3f6a33);
        tint(foldLeaf(leafGeo.clone().scale(0.88, 0.88, 1).rotateZ(Math.PI).rotateX(-0.42).rotateY(-ang + Math.PI / 2)).translate(x + Math.cos(ang) * 0.020, soilY + h + 0.011, z + Math.sin(ang) * 0.020), leafTone[k % leafTone.length]);
      }
    }
  }

  // A small paper note leaning against the pastry case foot, like the notes in Rooms 01 to 03 (reading it comes with the interaction in section 5).
  // Paul 2026-11-18: it read as an empty business-card holder, so its front is now the robots' staff name card (drawn on a canvas, no download): the same mesh, the front face
  // gets the card and the other faces stay paper. Its lowest edge was 2.8 mm over the counter; it now stands on it (0.5 mm in).
  const noteCard = document.createElement("canvas"); noteCard.width = 512; noteCard.height = 362;
  {
    const g = noteCard.getContext("2d"), round = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.fillStyle = "#fbf6ec"; g.fillRect(0, 0, 512, 362);
    g.strokeStyle = "#b9893a"; g.lineWidth = 5; round(14, 14, 484, 334, 22); g.stroke();
    g.fillStyle = "#2f5f73"; g.fillRect(14, 300, 484, 6);
    const robot = (cx, cy, body, eye) => { // a tiny round robot face: antenna, head, two eyes and a smile
      g.strokeStyle = "#3a2a1c"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy - 34); g.lineTo(cx, cy - 46); g.stroke(); g.fillStyle = "#e0703c"; g.beginPath(); g.arc(cx, cy - 49, 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = body; round(cx - 34, cy - 34, 68, 60, 18); g.fill(); g.stroke();
      g.fillStyle = "#24343c"; round(cx - 25, cy - 23, 50, 30, 10); g.fill();
      g.fillStyle = eye; g.beginPath(); g.arc(cx - 11, cy - 9, 5.5, 0, Math.PI * 2); g.arc(cx + 11, cy - 9, 5.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = eye; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy - 2, 7, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
      g.fillStyle = "#f2a7a0"; g.beginPath(); g.arc(cx - 24, cy + 14, 5, 0, Math.PI * 2); g.arc(cx + 24, cy + 14, 5, 0, Math.PI * 2); g.fill();
    };
    g.textBaseline = "middle"; g.textAlign = "left";
    for (const [i, role, name, body, eye] of [[0, "機器人店長", "小白 Bai", "#f4f1ea", "#8ff0ff"], [1, "機器人小夥伴", "小宇 Yu", "#cfe3ec", "#ffd36b"]]) {
      const y = 98 + i * 112; robot(78, y + 8, body, eye);
      g.fillStyle = "#8a5a3a"; g.font = "700 28px 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif"; g.fillText(role, 136, y - 20);
      g.fillStyle = "#2a2018"; g.font = "800 52px 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', sans-serif"; g.fillText(name, 134, y + 24);
    }
    g.fillStyle = "#2f5f73"; g.font = "700 25px 'Noto Sans TC', 'PingFang TC', sans-serif, Georgia"; g.fillText("為你服務 · At your service", 40, 278);
    // the round badge holds the whole name, "SH Slowly Cafe" (Paul 2026-11-18: "SH" alone in the ring read as just the city)
    g.textAlign = "center"; g.strokeStyle = "#b9893a"; g.lineWidth = 3; g.beginPath(); g.arc(440, 76, 50, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); g.arc(440, 76, 44, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#3a2a1c"; g.font = "italic 700 30px Georgia, 'Times New Roman', serif"; g.fillText("SH", 440, 58);
    g.font = "italic 700 19px Georgia, 'Times New Roman', serif"; g.fillText("Slowly", 440, 86); g.font = "600 13px Georgia, serif"; g.fillText("C A F E", 440, 106);
    g.fillStyle = "#fbf6ec"; g.font = "700 12px system-ui, sans-serif"; g.fillText("SHANGHAI SLOWLY CAFE", 256, 332);
  }
  const noteTexture = new THREE.CanvasTexture(noteCard); noteTexture.colorSpace = THREE.SRGBColorSpace; noteTexture.anisotropy = 8;
  const noteFront = new THREE.MeshStandardMaterial({ map: noteTexture, roughness: 0.7 });
  const note = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.06, 0.003), [materials.paper, materials.paper, materials.paper, materials.paper, noteFront, materials.paper]); note.name = "story-note";
  note.position.set(1.02, top + 0.0288 + 0.0004 - 0.0005, c.z1 - 0.12); note.rotation.set(-0.28, 0.12, 0); note.castShadow = true; scene.add(note); // lowest corner: 30 mm x cos 0.28 + 1.5 mm x sin 0.28 under the centre
  registerSupport("story-note-name-card-on-counter", "rest", { base: { x: 1.02, y: top - 0.0005, z: c.z1 - 0.12, radius: 0.02 }, surface: { shape: "circle", x: 1.02, y: top, z: c.z1 - 0.12, radius: 0.1 } });

  // ---------- a more lived-in room (polish pass): wainscot, sconces and a clock on the right wall, a rug and a pendant at the window seat, counter details ----------
  {
    // Board-and-batten wainscot on the right wall: olive panel, battens every 30 cm, an oak cap rail and a thin base moulding.
    const wx = X1, z0w = BACK + 0.04, z1w = FRONT + 1.2;
    slab("wainscot", [wx - 0.024, wx], [0.11, 1.08], [z0w, z1w], { tile: 1 });
    for (let z = z0w + 0.15; z < z1w - 0.05; z += 0.3) slab("wainscotTrim", [wx - 0.036, wx - 0.024], [0.11, 1.08], [z - 0.025, z + 0.025], { tile: 1 });
    slab("oak", [wx - 0.06, wx], [1.08, 1.115], [z0w, z1w], { grain: "z" });
    slab("oak", [wx - 0.03, wx], [0.08, 0.11], [z0w, z1w], { grain: "z" });
    // Taipei's pleated linen half shades, mirrored for the right wall.
    // The two lips trap the folds and meet a narrow brass spine at the back.
    for (const sz of [-.85, 1.3]) {
      const cx = wx - .13, cy = 1.9, r = .074, pleats = 16;
      part("black", rodGeometry([wx, cy, sz], [wx - .014, cy, sz], .042, 14));
      part("brassRail", rodGeometry([wx - .014, cy, sz], [cx, cy, sz], .007));
      slab("brassRail", [cx - .002, cx + .002], [cy - .12, cy + .12], [sz - .009, sz + .009]);
      const shade = new THREE.CylinderGeometry(r, r, .236, pleats * 6, 1, true, Math.PI, Math.PI);
      const pos = shade.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i);
        const fold = 1 + .105 * Math.cos(pleats * 2 * Math.atan2(x, z));
        pos.setXYZ(i, x * fold, pos.getY(i), z * fold);
      }
      shade.computeVertexNormals();
      part("sconceGlow", shade.translate(cx, cy, sz), { tile: 1 });
      for (const sign of [-1, 1]) {
        const hem = new THREE.CylinderGeometry(.085, .085, .011, 20, 1, false, Math.PI, Math.PI);
        part("brassRail", hem.translate(cx, cy + sign * .118, sz));
      }
    }
    // (the wall clock is built below, in three designs)
  }
  // A storage door in the right wall behind the counter (Paul, 2026-11-19: "a low door a robot can go in to fetch supplies; at a glance you know it is storage"). Not fancy: a dark oak
  // casing stands 8.5 cm proud of the wall (over the wainscot), the planked oak leaf sits 2 cm back inside it, with a steel kick plate, a brass pull and a small 储物间 / 闲人勿近 sign above.
  // 0.78 m wide and 1.6 m tall: low enough for a robot (its egg is about 1.3 m). It faces the aisle between the back bar and the counter; the parts join the existing batches.
  {
    const dz0 = -1.89, dz1 = -1.11, dTop = 1.6, cw = 0.07, cd = 0.085, ld = 0.065; // opening, height, casing width and depth, leaf depth (the leaf stands proud of the wainscot's oak cap rail, 6 cm, so the rail ends behind it)
    slab("oakDeep", [X1 - cd, X1], [0, dTop], [dz0 - cw, dz0], { grain: "y" }); slab("oakDeep", [X1 - cd, X1], [0, dTop], [dz1, dz1 + cw], { grain: "y" });
    const head = slab("oakDeep", [X1 - cd - 0.012, X1], [dTop, dTop + 0.075], [dz0 - cw - 0.012, dz1 + cw + 0.012], { grain: "z" }); // a head board that overhangs the posts by 12 mm
    head.computeBoundingBox(); registerSupport("storage-door-head-wall", "wall", { back: head.boundingBox.max.x, plane: X1 });
    slab("oak", [X1 - ld, X1 - 0.005], [0.012, dTop], [dz0, dz1], { grain: "y" }); // the leaf
    for (let k = 1; k < 5; k++) { const z = dz0 + (k * (dz1 - dz0)) / 5; slab("oakDeep", [X1 - ld - 0.002, X1 - ld + 0.004], [0.012, dTop], [z - 0.0025, z + 0.0025], { grain: "y" }); } // five planks
    for (const y of [0.34, 1.26]) slab("oakDeep", [X1 - ld - 0.006, X1 - ld], [y - 0.045, y + 0.045], [dz0 + 0.02, dz1 - 0.02], { grain: "z" }); // two rails across the planks
    slab("steel", [X1 - ld - 0.012, X1 - ld - 0.006], [0.02, 0.2], [dz0 + 0.03, dz1 - 0.03], { tile: 1 }); // a kick plate
    const pullZ = dz1 - 0.09;
    part("brassRail", rodGeometry([X1 - ld - 0.052, 0.86, pullZ], [X1 - ld - 0.052, 1.18, pullZ], 0.011, 8), { tile: 1 });
    for (const y of [0.88, 1.16]) part("brassRail", rodGeometry([X1 - ld - 0.006, y, pullZ], [X1 - ld - 0.052, y, pullZ], 0.007, 6), { tile: 1 });
    // The sign: a dark green enamel plate with a brass edge and cream capitals, centred over the door, flat on the wall (face toward -x).
    const canvas = document.createElement("canvas"); canvas.width = 900; canvas.height = 300;
    const g = canvas.getContext("2d");
    g.fillStyle = "#23382c"; g.fillRect(0, 0, 900, 300);
    g.strokeStyle = "#c9a24a"; g.lineWidth = 9; g.strokeRect(14, 14, 872, 272); g.lineWidth = 3; g.strokeRect(30, 30, 840, 240);
    g.fillStyle = "#f1e6c8"; g.textAlign = "center"; g.textBaseline = "middle";
    // Simplified Chinese only (Paul, 2026-11-19: a custom door plate in Shanghai would not carry English): the room name large, a small warning line under it.
    const zhFont = "'Noto Serif SC', 'Songti SC', 'SimSun', 'Microsoft YaHei', serif";
    g.font = `900 138px ${zhFont}`; g.letterSpacing = "18px"; g.fillText("储物间", 459, 120);
    g.font = `700 58px ${zhFont}`; g.letterSpacing = "14px"; g.fillText("闲人勿近", 457, 230);
    const face = new THREE.CanvasTexture(canvas); face.colorSpace = THREE.SRGBColorSpace; face.anisotropy = 8;
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.19, 0.57), [materials.oakDeep, new THREE.MeshStandardMaterial({ map: face, roughness: 0.5 }), materials.oakDeep, materials.oakDeep, materials.oakDeep, materials.oakDeep]);
    sign.name = "storage-sign"; sign.position.set(X1 - 0.01, dTop + 0.075 + 0.015 + 0.095, (dz0 + dz1) / 2); scene.add(sign);
    registerSupport("storage-sign-wall", "wall", { back: X1, plane: X1 });
  }
  // (the window pendant is built below with the other lamps)
  {
    // Counter details on the customer side: two stacks of open kraft takeaway cups and a small stock of white lids.
    partShift = counterShift(-0.3); // the cups and the tip jar stand on the backward lobe of the wave
    // Paul 2026-12-14: the two stacks were two perfect upright columns. Each now leans its own degree or so, like cups nested by hand. The whole stack turns as one piece about its foot (the cups
    // nest with only about a millimetre to spare, so moving one cup alone would push it through the next): every new part of the stack and of its sticker is rotated after it is built.
    const STACK_LEAN = { "-0.42": [0.021, -0.014], "-0.3": [-0.016, 0.019] }; // [about x, about z] in radians, 1.2 and 1.1 degrees
    const leanAbout = (x, z, lean, build) => {
      const mark = new Map([...parts].map(([key, list]) => [key, list.length])); build();
      for (const [key, list] of parts) for (let i = mark.get(key) ?? 0; i < list.length; i++) list[i].translate(-x, -top, -(z + partShift)).rotateX(lean[0]).rotateZ(lean[1]).translate(x, top, z + partShift);
    };
    const cupStack = (x, z, n) => leanAbout(x, z, STACK_LEAN[x], () => { for (let i = 0; i < n; i++) takeawayCup({ x, y: top + i * 0.03, z, lid: false, sleeve: i === n - 1 }); });
    cupStack(-0.42, c.z1 - 0.14, 5); cupStack(-0.3, c.z1 - 0.16, 4);
    // Card G (Paul 2026-11-18): a sticker on each top cup, facing the visitor, on the band that shows above the cup it is nested in (local 66 to 84 mm; the sleeve
    // below sits inside that cup): a cream patch 19 mm wide with a terracotta mark, curved just outside the tapered wall (0.3 to 1.3 mm), in the existing detail batch.
    for (const [x, z, n] of [[-0.42, c.z1 - 0.14, 5], [-0.3, c.z1 - 0.16, 4]]) {
      const y = top + (n - 1) * 0.03 + 0.075;
      leanAbout(x, z, STACK_LEAN[x], () => { // the sticker leans with the stack
      part("loungeDetail", colorize(new THREE.CylinderGeometry(0.0376, 0.0372, 0.018, 10, 1, true, -0.25, 0.5).translate(x, y, z), 0xf3e6cc), { tile: 1 });
      part("loungeDetail", colorize(new THREE.CylinderGeometry(0.0379, 0.0376, 0.008, 8, 1, true, -0.13, 0.26).translate(x, y + 0.002, z), 0xc0573a), { tile: 1 });
      });
    }
    const LID_PROFILE = [[0.0005, 0.0032], [0.024, 0.0032], [0.027, 0.0058], [0.0335, 0.0058], [0.0355, 0.0034], [0.0378, 0.0034], [0.0392, 0.0062], [0.0412, 0.0062], [0.0418, 0.0048], [0.0418, 0.0006], [0.0406, 0], [0.0396, 0.0012], [0.0386, 0.0012], [0.0386, 0.0030], [0.0005, 0.0030]];
    takeawayLidStock = { x: -0.53, z: c.z1 - 0.14, count: 7, radius: 0.041, thickness: 0.006, baseY: top,
      nearestCupClearanceMm: Math.round((0.11 - 0.041 - 0.041) * 1000) };
    for (let i = 0; i < takeawayLidStock.count; i++) {
      const y = top + i * takeawayLidStock.thickness;
      // GrokBot 2026-12-14 (Paul: refine the counter-top small things): each lid is a real takeaway lid now, a lathe with a skirt that grips the cup rim, a raised
      // ring and a shallow centre, instead of a plain 6 mm disc with a hairline ring. Same 7 lids, same footprint, nested 6 mm apart as before.
      part("lid", new THREE.LatheGeometry(LID_PROFILE.map(([r, h]) => new THREE.Vector2(r, h)), 24).translate(takeawayLidStock.x, y, takeawayLidStock.z), { tile: 1 });
      if (i === takeawayLidStock.count - 1) part("loungeDetail", colorize(new THREE.BoxGeometry(0.016, 0.0012, 0.004).translate(takeawayLidStock.x + 0.004, y + 0.0072, takeawayLidStock.z + 0.021), 0x3a2a20), { tile: 1 });
      registerSupport(`takeaway-lid-${i}-on-${i ? "lid" : "counter"}`, "rest", { base: { x: takeawayLidStock.x, y, z: takeawayLidStock.z + partShift, radius: 0.041 },
        surface: i ? { shape: "circle", x: takeawayLidStock.x, z: takeawayLidStock.z + partShift, radius: 0.041, y } :
          { shape: "rect", x0: c.x0, x1: c.x1, z0: c.z0 + partShift, z1: c.z1 + partShift, y: top } });
    }
    // The straw holder beside the cup stacks: a dark brown enamel cup with a solid bottom and a rim, and 46 eco straws in natural browns standing nearly upright (Paul: a straw never
    // comes out through the side of its cup; it may lean a little, but it must stay inside the wall). Physics check, by the numbers: the cup's inside radius is 0.034 m at the rim; a straw
    // starts on the floor of the cup within 0.020 m of the axis and leans so that, where it crosses the rim (49% of its length), it is still within 0.031 m of the axis. Above the rim it keeps
    // going in a straight line, so nothing passes through the wall.
    {
      const hx = -0.2, hz = c.z1 - 0.12, rimH = 0.092, baH = 0.014;
      // GrokBot 2026-12-14 round 2: a real enamel holder: a small foot ring, a rolled rim with a lip, and the wall goes down inside to a floor the straws stand on.
      part("loungeDetail", colorize(new THREE.LatheGeometry([[0.0005, 0.0015], [0.026, 0.0015], [0.0285, 0], [0.0325, 0], [0.0335, 0.0035], [0.0355, 0.045], [0.037, 0.084], [0.0388, 0.0895], [0.0386, 0.0928], [0.0362, 0.0938], [0.0346, 0.0918], [0.0338, 0.084], [0.0322, 0.04], [0.031, 0.0145], [0.0005, 0.014]].map((p) => new THREE.Vector2(p[0], p[1])), 20).translate(hx, top, hz), 0x4a3a30), { tile: 1 });
      part("loungeDetail", colorize(new THREE.CylinderGeometry(0.0347, 0.0312, 0.0773, 20, 1, true).translate(hx, top + 0.0528, hz), 0x2c211b), { tile: 1 });
      const strawColors = [0x8a6a45, 0x9c7a50, 0x7a5a38, 0xb08a5a, 0x6e4f33, 0xa88558];
      for (let i = 0; i < 46; i++) {
        const n1 = Math.sin((i + 1) * 12.9898) * 43758.5453, n2 = Math.sin((i + 1) * 78.233) * 12345.6789, r1 = n1 - Math.floor(n1), r2 = n2 - Math.floor(n2);
        const rb = Math.sqrt((i + 0.5) / 46) * 0.02, a0 = i * 2.39996, h = 0.168 + r2 * 0.042 + (r1 - 0.5) * 0.008, total = h - baH, atRim = (rimH - baH) / total;
        // round 2: a looser, hand-filled bunch: heights vary more and the straws fan a little more, still inside the wall by the same rule
        const maxLean = (0.031 - rb) / atRim, lean = Math.min(0.03, maxLean) * (0.35 + 0.65 * r1), a1 = a0 + (r2 - 0.5) * 1.1 + (rb > 0.014 ? 0.25 : 0); // leans mostly outward, never through the wall
        const strawStart = { x: hx + Math.cos(a0) * rb, y: top + 0.014, z: hz + Math.sin(a0) * rb };
        const strawEnd = { x: strawStart.x + Math.cos(a1) * lean, y: top + h, z: strawStart.z + Math.sin(a1) * lean };
        part("loungeDetail", colorize(rodGeometry([strawStart.x, strawStart.y, strawStart.z], [strawEnd.x, strawEnd.y, strawEnd.z], 0.0021, 5), strawColors[(i * 5 + Math.floor(r1 * 3)) % 6]), { tile: 1 });
        registerSupport(`straw-${i}-inside-holder`, "rim", { start: { ...strawStart, z: strawStart.z + partShift },
          end: { ...strawEnd, z: strawEnd.z + partShift }, rim: { x: hx, y: top + rimH, z: hz + partShift, radius: 0.034 }, tubeRadius: 0.0021 });
      }
    }
    // Turn the rigid board with the counter edge. All saucers share its centre shift.
    {
      const bx0 = -1.14, bx1 = -0.69, bxm = (bx0 + bx1) / 2, slope = (counterShift(bx1) - counterShift(bx0)) / (bx1 - bx0);
      const boardAngle = -Math.atan(slope), width = bx1 - bx0, depth = 0.21, thickness = 0.018;
      const boardTop = top + thickness, boardZLocal = c.z1 - 0.175;
      partShift = counterShift(bxm);
      part("oak", new THREE.BoxGeometry(width, thickness, depth).rotateY(boardAngle).translate(bxm, top + thickness / 2, boardZLocal), { tile: 1 });
      // A hand-set tasting flight. Positions are board-local, handle angles face the guests in world space.
      const flight = [[-0.145, 0.014, 2.76], [0.004, -0.023, 0.95], [0.142, 0.007, 0.08]];
      for (const [index, [along, across, yaw]] of flight.entries()) {
        const cx = bxm + along * Math.cos(boardAngle) + across * Math.sin(boardAngle);
        const cz = boardZLocal - along * Math.sin(boardAngle) + across * Math.cos(boardAngle);
        ceramicCup({ x: cx, y: boardTop, z: cz, coffee: true, spoon: false, service: true, yaw });
        cuppingRims.push({ x: cx, y: boardTop + 0.067, z: cz + partShift });
        registerSupport(`bar-cupping-cup-${index}`, "rest", {
          base: { x: cx, y: boardTop, z: cz + partShift, radius: 0.0635 },
          surface: { shape: "circle", x: cx, z: cz + partShift, radius: Math.min(depth / 2 - Math.abs(across), width / 2 - Math.abs(along)), y: boardTop },
        });
      }
    }
    partShift = counterShift(-0.57); // Paul 2026-11-22: the biscuit plate was built with the shift of the board beside it (x -0.92, 19 cm towards the guests) but stands at x -0.57, where the counter edge has swung 12 cm the other way: it hung over the front edge. It now follows the counter at its own x.
    // GrokBot 2026-12-14: a real little plate (a lathe with a foot ring, a shallow well and a rolled rim) instead of a flat 8 mm disc, two round
    // butter biscuits with a darker baked edge and a ring of fork holes, and the lone steel rod (it read as a stick) becomes a pair of pastry tongs.
    const PLX = -0.57, PLZ = c.z1 - 0.2;
    part("ceramic", new THREE.LatheGeometry([[0.0005, 0], [0.034, 0], [0.036, 0.003], [0.034, 0.005], [0.048, 0.0075], [0.058, 0.012], [0.06, 0.0145], [0.0575, 0.0155], [0.054, 0.0135], [0.044, 0.0095], [0.0005, 0.0085]].map(([r, h]) => new THREE.Vector2(r, h)), 28).translate(PLX, top, PLZ), { tile: 1 });
    const biscuit = (bx, bz, yaw, lift) => {
      part("cookie", new THREE.LatheGeometry([[0.0005, 0], [0.0295, 0], [0.031, 0.0022], [0.0308, 0.0068], [0.029, 0.0082], [0.0005, 0.0082]].map(([r, h]) => new THREE.Vector2(r, h)), 22).rotateY(yaw).translate(bx, top + 0.0085 + lift, bz), { tile: 1 });
      part("loungeDetail", colorize(new THREE.CylinderGeometry(0.0309, 0.0306, 0.0032, 22, 1, true).translate(bx, top + 0.0085 + lift + 0.0022, bz), 0xa8703a), { tile: 1 });
      for (let k = 0; k < 6; k++) { const a = yaw + k * Math.PI / 3; part("loungeDetail", colorize(new THREE.CylinderGeometry(0.0016, 0.0016, 0.0008, 6).translate(bx + 0.017 * Math.cos(a), top + 0.0085 + lift + 0.0084, bz + 0.017 * Math.sin(a)), 0x8a5426), { tile: 1 }); }
      part("loungeDetail", colorize(new THREE.CylinderGeometry(0.0016, 0.0016, 0.0008, 6).translate(bx, top + 0.0085 + lift + 0.0084, bz), 0x8a5426), { tile: 1 });
    };
    biscuit(PLX - 0.012, PLZ + 0.006, 0.2, 0);
    biscuit(PLX + 0.016, PLZ - 0.012, 0.9, 0.0072);
    { // pastry tongs: two slim steel arms from a spring loop, lying flat on the counter beside the plate, clear of it
      const hx = -0.655, hz = c.z1 - 0.135, ty = top + 0.0022;
      part("steel", new THREE.TorusGeometry(0.006, 0.0026, 6, 12, Math.PI * 1.5).rotateX(Math.PI / 2).rotateZ(-0.35).translate(hx, ty, hz), { tile: 1 });
      for (const side of [-1, 1]) {
        const ax = Math.cos(-0.35 + side * 0.13), az = Math.sin(-0.35 + side * 0.13);
        part("steel", rodGeometry([hx + ax * 0.004, ty, hz + az * 0.004], [hx + ax * 0.105, ty, hz + az * 0.105], 0.0026, 6), { tile: 1 });
        part("steel", new THREE.SphereGeometry(0.0055, 8, 6).scale(1.6, 0.35, 1).rotateY(-(-0.35 + side * 0.13)).translate(hx + ax * 0.108, ty, hz + az * 0.108), { tile: 1 });
      }
    }
    partShift = counterShift(-0.3);
    // The cookie jar: a sage-green glazed ceramic jar with a brass band and a brass lid with a knob (Paul: it was clear glass and looked see-through).
    // GrokBot 2026-12-14 round 2: still the sage-green glazed ceramic jar with its brass lid (Paul had it changed from clear glass because glass looked
    // see-through), refined: a lathe with a foot ring, a rounded belly and a shoulder that narrows to a neck, a slimmer brass band set in the belly,
    // and a brass lid with a flange that drops over the neck and a knob seated on a small collar.
    {
      const jx = -0.12, jz = c.z1 - 0.13;
      const body = [[0.0005, 0.0018], [0.04, 0.0018], [0.043, 0], [0.05, 0], [0.053, 0.003], [0.06, 0.012], [0.065, 0.03], [0.0665, 0.055], [0.0655, 0.078], [0.0615, 0.098], [0.055, 0.11], [0.0515, 0.116], [0.0515, 0.122], [0.0005, 0.122]];
      part("loungeDetail", colorize(new THREE.LatheGeometry(body.map((p) => new THREE.Vector2(p[0], p[1])), 24).translate(jx, top, jz), 0x6f9a86), { tile: 1 });
      part("gold", new THREE.TorusGeometry(0.0664, 0.0022, 5, 24).rotateX(Math.PI / 2).translate(jx, top + 0.058, jz), { tile: 1 });
      const lid = [[0.0005, 0.1215], [0.0545, 0.1215], [0.0555, 0.124], [0.0555, 0.132], [0.0535, 0.1345], [0.044, 0.1375], [0.022, 0.1405], [0.0105, 0.1425], [0.0105, 0.1465], [0.0075, 0.1485], [0.0005, 0.1485]];
      part("gold", new THREE.LatheGeometry(lid.map((p) => new THREE.Vector2(p[0], p[1])), 24).translate(jx, top, jz), { tile: 1 });
      part("gold", new THREE.SphereGeometry(0.0115, 10, 7).scale(1, 0.85, 1).translate(jx, top + 0.1555, jz), { tile: 1 });
    }
    // The checkout terminal (Paul: next to the pastry case, and more high-tech): a slim steel arm on a weighted dark base, a thin-bezel glass screen with a drawn point-of-sale
    // screen (a canvas, lit like a display), and a contactless pad in front with a cyan ring. It moved from x 0.55 to 0.90 so the record player could take the middle.
    partShift = 0; // the counter is straight here (x > 0.5), and everything built after this point (front wall, prints, doors) must not inherit the S-curve's shift
    // TradeRadar's white horse flask. The 74 mm body follows the reference
    // photograph's 1:4 silhouette with the carrying bail raised.
    {
      const x = -.018, y = c.height, z = -.89, yaw = .49;
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 512;
      const pen = canvas.getContext("2d");
      pen.fillStyle = "#10454a"; pen.fillRect(0, 0, 512, 512);
      pen.save(); pen.translate(228, 101); pen.scale(.24, .24);
      const enamel = pen.createLinearGradient(0, 0, 0, 188);
      enamel.addColorStop(0, "#fffbed"); enamel.addColorStop(.64, "#ffe7ba"); enamel.addColorStop(1, "#b38e52");
      pen.fillStyle = enamel; pen.fill(whiteHorse()); pen.restore();
      const grain = pen.getImageData(0, 0, 512, 512);
      for (let i = 0, seed = 153; i < grain.data.length; i += 4) {
        seed = seed * 16807 % 2147483647;
        const delta = 23 * (seed / 2147483647 - .5);
        for (let k = 0; k < 3; k++) grain.data[i + k] += delta;
      }
      pen.putImageData(grain, 0, 0);
      const paint = new THREE.CanvasTexture(canvas);
      paint.colorSpace = THREE.SRGBColorSpace; paint.anisotropy = 4;
      const lathe = (section, n = 36) => new THREE.LatheGeometry(section.map(([r,h]) => new THREE.Vector2(r/1000,h/1000)), n);
      const body = lathe([[35,8],[37,11],[37,201],[36.7,210],[35.7,215],[33.6,220],
        [29,225],[26.7,228],[26.5,231],[26.5,239],[0,239]], 48).rotateY(Math.PI);
      const {position,uv} = body.attributes;
      for (let i = 0; i < position.count; i++) uv.setY(i, (position.getY(i) - .008) / .231);
      const lid = lathe([[0,239],[26,239],[27,241],[27.3,258],[26.7,261],[24,262],[0,262]], 192);
      const ridges = lid.attributes.position;
      for (let i = 0; i < ridges.count; i++) {
        const a = Math.atan2(ridges.getX(i), ridges.getZ(i));
        const f = ridges.getY(i) > .24 && ridges.getY(i) < .26 ? 1 + .024 * Math.cos(48 * a) : 1;
        ridges.setXYZ(i,ridges.getX(i)*f,ridges.getY(i),ridges.getZ(i)*f);
        lid.attributes.uv.setXY(i, Math.floor(i / 7) / 192, .56 + (i % 7) * .052);
      }
      lid.computeVertexNormals();
      const flask = add("radar-flask", mergeGeometries([body,lid]), new THREE.MeshStandardMaterial({
        map: paint, bumpMap: paint, bumpScale: .043, roughness: .42, metalness: .34, envMap: reflectionEnv, envMapIntensity: .78,
      }), x,y,z);
      flask.rotation.y = yaw;
      const band = (g) => part("champagne", g.rotateY(yaw).translate(x,y,z), { tile: .15 });
      const base = lathe([[0,1.5],[30,1.5],[33,0],[35,0],[36.8,1.6],[37,8.5],[36.4,10],[34,10]]);
      band(base);
      band(lathe([[25,231],[26.7,231],[27,232],[27,237],[26.6,238],[24,238]]));
      const points = [new THREE.Vector3(-.029,.247,0)];
      for (let i = 0; i <= 16; i++) {
        const angle = i * Math.PI / 16;
        points.push(new THREE.Vector3(-.029 * Math.cos(angle), .260 + .029 * Math.sin(angle), 0));
      }
      points.push(new THREE.Vector3(.029,.247,0));
      const handle = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),32,.00195,8,false);
      band(handle);
      for (const side of [-1,1]) band(new THREE.CylinderGeometry(.004,.004,.006,16).rotateZ(Math.PI/2).translate(side*.029,.247,0));
      addContactShadow(x,z,.115,.115,y+.0006);
      base.computeBoundingBox(); handle.computeBoundingBox();
      const foot = base.boundingBox;
      let edgeGap = Infinity;
      for (let i = 0; i < 48; i++) {
        const theta = 2 * Math.PI * i / 48;
        const px = x + .037 * Math.sin(theta), pz = z + .037 * Math.cos(theta) - counterShift(px);
        edgeGap = Math.min(edgeGap, pz - c.z0, c.z1 - pz);
      }
      radarFlaskFit = {
        footGapMm: (foot.min.y - c.height) * 1000,
        widthMm: foot.getSize(new THREE.Vector3()).x * 1000, heightMm: (handle.boundingBox.max.y - foot.min.y) * 1000,
        counterEdgeMm: edgeGap * 1000,
      };
      registerSupport("radar-flask-counter", "rest", { base: { x, y: foot.min.y, z, radius:.037 },
        surface: { shape:"rect", x0:c.x0, x1:c.x1, z0:c.z0 + counterShift(x), z1:c.z1 + counterShift(x), y } });
    }

    const POS_X = 0.9, posZ = c.z1 - 0.2;
    // Card H (Paul 2026-11-18): the post stood in FRONT of the screen. It now rises from the weighted base behind the screen, near its lower centre, into a hinge ball
    // and a round back plate, the way a real tablet stand holds a screen. The base moved 3 cm back so its front edge is 17 mm clear of the payment pad.
    const STAND_Z = posZ - 0.03;
    // Paul 2026-11-18: the black dome-like base and the pole read like a plunger. The base is now a slim, flat 8 mm disc, and the base, pole, hinge ball and back plate
    // are a light brushed champagne metal, like a retail tablet stand. The tablet and the pad are unchanged.
    // Paul 2026-11-22, bar-area pass: three things a working counter has. A glass water carafe with its tumbler, a small
    // brass service bell, and a WiFi card leaning at the front edge (WIFI / SH-CAFE-5G / mima shanghai2026) painted into
    // the shared decor canvas, so the card needs no texture of its own. Every piece rests on the stone with a registered
    // support, and all of them ride in buckets the room already batches (glass, water, gold, paper).
    {
      // Paul 2026-11-22: the glass carafe read as fake (too transparent) and blocked the record player, so the water moved
      // off the counter: a stoneware jug with two small cups now stands on the upper back-bar shelf, where a cafe keeps a
      // help-yourself water station. Opaque glaze instead of clear glass, and nothing in front of the player.
      const juX = -1.338, juZ = BACK + 0.102, juY = 2.15 + 0.035;
      const glazed = (g) => part("loungeDetail", colorize(g, 0x9aae9a), { tile: 1 });
      const jug = [[0, 0.002], [0.042, 0.002], [0.048, 0.010], [0.050, 0.055], [0.045, 0.100], [0.032, 0.135], [0.024, 0.160], [0.026, 0.172], [0.023, 0.176], [0.020, 0.170], [0.020, 0.150], [0.028, 0.120], [0.040, 0.070], [0, 0.030]];
      glazed(new THREE.LatheGeometry(jug.map(([r, h]) => new THREE.Vector2(r, h)), 22).translate(juX, juY, juZ));
      glazed(new THREE.TorusGeometry(0.022, 0.0035, 6, 14, Math.PI * 1.15).rotateY(Math.PI / 2).rotateZ(0.4).translate(juX - 0.046, juY + 0.105, juZ));
      registerSupport("bar-shelf-water-jug", "rest", { base: { x: juX, y: juY, z: juZ, radius: 0.059 },
        surface: { shape: "rect", x0: -2.5, x1: -1, z0: BACK, z1: BACK + 0.24, y: juY } });
      for (const [name, cx, cz] of [["bar-shelf-water-cup--1.44", -1.392, BACK + 0.188], ["bar-shelf-water-cup--1.15", -1.286, BACK + 0.188]]) {
        glazed(new THREE.LatheGeometry([[0, 0.001], [0.022, 0.001], [0.025, 0.005], [0.024, 0.045], [0.026, 0.052], [0.023, 0.050], [0.021, 0.006], [0, 0.006]].map(([r, h]) => new THREE.Vector2(r, h)), 18).translate(cx, juY, cz));
        registerSupport(name, "rest", { base: { x: cx, y: juY, z: cz, radius: 0.026 },
          surface: { shape: "rect", x0: -2.5, x1: -1, z0: BACK, z1: BACK + 0.24, y: juY } });
      }
      // Black lacquer foot, a rolled brass skirt and a press cap above the spindle.
      const bX = 0.666, bZ = -0.446;
      const turned = (material, profile, segments) => {
        const lathe = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r / 1000, h / 1000)), segments);
        return part(material, weldSmooth(lathe).translate(bX, top, bZ));
      };
      turned("black", [[0, 0], [30, 0], [32, 1], [32, 4], [30, 6], [25, 6], [25, 8], [0, 8]], 24);
      turned("gold", [[31.7, 1], [32.2, 1.5], [32.2, 2.2], [31.9, 2.5]], 24);
      turned("champagne", [[24, 7], [27, 7], [27.8, 8], [27.5, 9], [26.3, 10], [25.5, 15], [23.5, 20],
        [20, 24], [15, 27], [9, 29], [4, 29], [4, 28]], 28);
      turned("black", [[0, 27], [4.2, 27], [4.3, 30], [2.3, 31], [2.3, 35], [0, 35]], 14);
      turned("gold", [[0, 34], [6.5, 34], [7.5, 35], [7, 37], [5, 38], [0, 38.5]], 18);
      addContactShadow(bX, bZ, 0.095, 0.095, top + 0.0006);
      registerSupport("bar-service-bell", "rest", { base: { x: bX, y: top, z: bZ, radius: 0.0322 },
        surface: { shape: "rect", x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, y: top } });

    // 2026-12-26 (Paul's "4"): a small receipt printer on the staff half of the counter, left of the record player and in plain view (it first stood behind the checkout stand, which hid it), facing the guests.
    // Tap it and a slim receipt feeds out of the slot on top, printed with the mood's slow line, a running number and the wall-clock time; it hangs a few seconds and
    // slips back. The body joins the existing black / champagne / paper / gold batches (no new mesh); only the paper strip is its own mesh, hidden until printed.
    // Clear of its neighbours: the record player's left edge is at x 0.34 (printer to 0.245), the stoneware jar on the left ends near x 0.03. The counter has swung a few cm here, so it takes the wave's shift at its x.
    {
      const PX = 0.19, W = 0.11, D = 0.14, H = 0.085, RW = 0.058, RL = 0.17, SH = counterShift(PX), PZ = -0.82 + SH; // PZ includes the wave's shift (about -4 cm here)
      slab("black", [PX - W / 2, PX + W / 2], [top, top + H], [PZ - D / 2, PZ + D / 2], { tile: 1 });
      slab("champagne", [PX - 0.05, PX + 0.05], [top + H, top + H + 0.008], [PZ - 0.062, PZ + 0.05], { tile: 1 }); // the lid over the paper roll
      slab("paper", [PX - 0.032, PX + 0.032], [top + H, top + H + 0.003], [PZ + 0.052, PZ + 0.068], { tile: 1 }); // the paper edge showing in the slot
      slab("champagne", [PX - 0.045, PX - 0.03], [top + 0.048, top + 0.054], [PZ + D / 2, PZ + D / 2 + 0.002], { tile: 1 }); // the feed button
      slab("gold", [PX + 0.034, PX + 0.044], [top + 0.049, top + 0.053], [PZ + D / 2, PZ + D / 2 + 0.002], { tile: 1 }); // the status light
      addContactShadow(PX, PZ, W + 0.03, D + 0.03, top + 0.0006);
      registerSupport("counter-receipt-printer", "rest", { base: { x: PX, y: top, z: PZ, radius: Math.hypot(W / 2, D / 2) },
        surface: { shape: "rect", x0: c.x0, x1: c.x1, z0: c.z0 + SH, z1: c.z1 + SH, y: top } });

      const RECEIPT_MOODS = { morning: ["早安 · 剛開店", "Good morning · just open"], noon: ["午後 · 慢慢來", "Afternoon · take your time"], golden: ["黃金時刻 · 慢一點", "Golden hour · slow down"],
        rain: ["下雨天 · 多坐一會", "Rainy day · stay a little longer"], closing: ["打烊後 · 明天見", "After closing · see you tomorrow"], series: ["追劇夜 · 再一集", "Series night · one more episode"] };
      const receiptCanvas = document.createElement("canvas"); receiptCanvas.width = 256; receiptCanvas.height = 750;
      const receiptTexture = new THREE.CanvasTexture(receiptCanvas); receiptTexture.colorSpace = THREE.SRGBColorSpace; receiptTexture.anisotropy = 4;
      const receipt = new THREE.Mesh(new THREE.PlaneGeometry(RW, RL).translate(0, RL / 2, 0), new THREE.MeshStandardMaterial({ map: receiptTexture, roughness: 0.92, side: THREE.DoubleSide, emissive: 0x3a3328, emissiveMap: receiptTexture, emissiveIntensity: 0.5 }));
      receipt.name = "counter-receipt-paper"; receipt.position.set(PX, top + H + 0.002, PZ + 0.06); receipt.rotation.x = -0.22; // leans back a little, so its printed face looks up and out to the guest
      receipt.scale.y = 0.001; receipt.visible = false; receipt.castShadow = false; receipt.receiveShadow = false; scene.add(receipt);
      let receiptNo = 0, receiptRun = 0, receiptLine = "";
      const drawReceipt = () => {
        const g = receiptCanvas.getContext("2d"), w = receiptCanvas.width, h = receiptCanvas.height, font = "'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', system-ui, sans-serif";
        const [zh, en] = RECEIPT_MOODS[currentMood] ?? RECEIPT_MOODS.golden; receiptLine = `${zh} / ${en}`;
        const now = new Date(), clock = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        g.fillStyle = "#f7f1e3"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a2018"; g.strokeStyle = "#2a2018"; g.textBaseline = "middle";
        g.textAlign = "center"; g.font = "700 32px Georgia, serif"; g.fillText("SH · SLOWLY", w / 2, 52);
        g.font = `700 22px ${font}`; g.fillText("上海慢板咖啡館", w / 2, 90);
        const rule = (y) => { g.lineWidth = 2; g.setLineDash([8, 7]); g.beginPath(); g.moveTo(18, y); g.lineTo(w - 18, y); g.stroke(); g.setLineDash([]); };
        rule(122);
        g.textAlign = "left"; g.font = `20px ${font}`; g.fillText(`No. ${String(receiptNo).padStart(4, "0")}`, 22, 154); g.textAlign = "right"; g.fillText(clock, w - 22, 154);
        rule(186);
        g.textAlign = "center"; g.font = `700 27px ${font}`; g.fillText(zh, w / 2, 232);
        g.font = "20px Georgia, serif"; const words = en.split(" · "); g.fillText(words[0], w / 2, 274); g.fillText(words[1] ?? "", w / 2, 304);
        rule(340);
        g.textAlign = "left"; g.font = `20px ${font}`; g.fillText("1 × 慢一點", 22, 380); g.textAlign = "right"; g.fillText("Take it slow", w - 22, 380);
        g.textAlign = "left"; g.fillText("合計 TOTAL", 22, 424); g.textAlign = "right"; g.font = `700 22px ${font}`; g.fillText("0.00", w - 22, 424);
        rule(462);
        g.textAlign = "center"; g.font = `20px ${font}`; g.fillText("謝謝光臨", w / 2, 504); g.font = "18px Georgia, serif"; g.fillText("Thank you · come again", w / 2, 536);
        // a plain barcode, drawn from the receipt number so every receipt differs a little
        let seed = receiptNo * 9301 + 49297; for (let x = 28; x < w - 28;) { seed = (seed * 9301 + 49297) % 233280; const bar = 2 + Math.floor((seed / 233280) * 4); g.fillRect(x, 580, bar, 92); x += bar + 2 + (seed % 3); }
        g.font = `14px ${font}`; g.textAlign = "center"; g.fillText(`SH-${String(receiptNo).padStart(4, "0")}-${currentMood}`, w / 2, 702);
        receiptTexture.needsUpdate = true;
      };
      const showAmount = (e) => { receipt.scale.y = Math.max(0.001, e); receiptTexture.repeat.set(1, Math.max(0.001, e)); receiptTexture.offset.set(0, 1 - Math.max(0.001, e)); }; // the strip shows the top part of the print, so lines appear at the slot and move up
      // The scene is drawn only while the strip moves (feeding out, tucking back); while it hangs there nothing redraws.
      const print = () => {
        const run = ++receiptRun; receiptNo += 1; drawReceipt(); receipt.visible = true;
        const calm = reducedMotion(), ease = (k) => k * k * (3 - 2 * k);
        const animate = (from, to, ms, done) => {
          const t0 = performance.now();
          const frame = (now) => {
            if (run !== receiptRun) return;
            const k = ms ? Math.min(1, (now - t0) / ms) : 1;
            showAmount(from + (to - from) * ease(k)); render();
            if (k < 1) requestAnimationFrame(frame); else done();
          };
          requestAnimationFrame(frame);
        };
        const tuck = () => animate(1, 0, calm ? 0 : 800, () => { if (run === receiptRun) { receipt.visible = false; render(); } });
        animate(0, 1, calm ? 0 : 1600, () => setTimeout(() => { if (run === receiptRun) tuck(); }, 9000));
        return receiptNo;
      };
      const printerBox = new THREE.Box3(new THREE.Vector3(PX - W / 2, top, PZ - D / 2), new THREE.Vector3(PX + W / 2, top + H + 0.01, PZ + D / 2));
      printerRig = { print, screen: () => projectBounds(printerBox), state: () => ({ shown: receipt.visible, amount: receipt.scale.y, number: receiptNo, line: receiptLine }) };
    }
    // Paul 2026-11-23: it stood beside the checkout and clipped the robots' name card (x 1.02), so it moves left of the cup
    // board, on the barista robot's side of the bar. It takes the counter's own curve shift at its x (the lesson from the
    // biscuit plate and the cup board: a fixed world z floats or sinks on this curved counter), and the spot was checked
    // against every neighbour on that stretch: cup board ends at -1.14, so -1.38 with a 30 mm vase leaves 21 cm of clear stone.
    {
      const vx = -1.38, base = top;
      partShift = counterShift(vx);
      const vz = c.z1 - 0.12;
      const profile = [[0, 0], [19, 0], [21, 2], [21, 5], [26, 11], [30, 23], [29, 36],
        [25, 48], [15, 60], [11, 69], [11, 78], [13, 80], [13, 82], [9.5, 82], [9.5, 70], [0, 70]];
      const body = colorize(weldSmooth(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r / 1000, y / 1000)), 40)), 0x528b82);
      const { position: wall, color: glaze } = body.attributes;
      const jade = new THREE.Color(0x275b59), celadon = new THREE.Color(0x88b7a6), shade = new THREE.Color();
      for (let i = 0; i < wall.count; i++) {
        const y = wall.getY(i), x = wall.getX(i), z = wall.getZ(i);
        const flute = 0.5 + 0.5 * Math.cos(10 * Math.atan2(x, z));
        const weight = Math.sin(Math.PI * THREE.MathUtils.clamp((y - 0.005) / 0.055, 0, 1));
        const inset = 1 - 0.052 * flute * weight;
        wall.setXYZ(i, x * inset, y, z * inset);
        shade.copy(jade).lerp(celadon, 0.36 + weight * (0.49 - 0.35 * flute));
        glaze.setXYZ(i, shade.r, shade.g, shade.b);
      }
      body.computeVertexNormals();
      part("loungeDetail", body.translate(vx, base, vz));
      for (const [h, r] of [[0.079, 0.012], [0.005, 0.021]]) {
        part("gold", new THREE.TorusGeometry(r, 0.0011, 4, 20).rotateX(Math.PI / 2).translate(vx, base + h, vz));
      }
      addContactShadow(vx, vz + partShift, 0.075, 0.075, base + 0.0006);
      // Bend each stem only above the mouth. The flower and leaf start on
      // that same curve, so they stay attached even on the shifted counter.
      for (const [dx, dz, h, tilt, tint, scale] of [
        [0, 0, 0.169, 0.18, 0xf3a187, 1], [0.039, 0.014, 0.14, 0.56, 0xfce0bd, 0.83],
        [-0.037, -0.008, 0.15, -0.52, 0xc95545, 0.87],
      ]) {
        const foot = new THREE.Vector3(vx + dx * 0.117, base + 0.069, vz + dz * 0.18);
        const tip = new THREE.Vector3(vx + dx, base + h, vz + dz);
        const stem = new THREE.CatmullRomCurve3([foot, foot.clone().setY(base + 0.084),
          new THREE.Vector3(vx + dx * 0.48, base + 0.115, vz + dz * 0.35), tip]);
        part("leafDark", new THREE.TubeGeometry(stem, 8, 0.00165, 5));
        const node = stem.getPointAt(0.375);
        const leaf = new THREE.SphereGeometry(1, 6, 6);
        const lp = leaf.attributes.position;
        for (let i = 0; i < lp.count; i++) {
          const t = (lp.getY(i) + 1) / 2;
          lp.setXYZ(i, lp.getZ(i) * 0.009 * Math.sin(t * Math.PI),
            0.013 * t + 0.007 * Math.sin(t * Math.PI) - lp.getX(i) * 0.001, -0.034 * t);
        }
        leaf.computeVertexNormals();
        part("leaf", leaf.rotateY(dx > 0 ? -2.1 : dx < 0 ? 1.97 : 2.85).translate(...node.toArray()));
        const pose = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.78, 0, -tilt)).setPosition(tip);
        for (let k = 0; k < 6; k++) {
          const petal = colorize(new THREE.SphereGeometry(1, 6, 4), tint);
          const { position, color } = petal.attributes;
          for (let i = 0; i < position.count; i++) {
            const t = (position.getY(i) + 1) / 2;
            const lift = 0.013 * t * t + 0.003 * position.getX(i) ** 2 - 0.0012 * position.getZ(i);
            position.setXYZ(i, position.getX(i) * (0.005 + 0.006 * t), lift, 0.022 * t);
            const light = 0.57 + 0.48 * t;
            color.setXYZ(i, color.getX(i) * light, color.getY(i) * light, color.getZ(i) * light);
          }
          petal.computeVertexNormals();
          part("loungeDetail", petal.rotateY(k * Math.PI / 3 + tilt).scale(scale, scale, scale).applyMatrix4(pose));
        }
        part("gold", new THREE.SphereGeometry(0.005, 8, 5).translate(0, 0.003, 0).applyMatrix4(pose));
      }
      // the counter is one curved band, so its world footprint is the local band plus the shift range; the rect says that
      registerSupport("bar-bud-vase", "rest", { base: { x: vx, y: base, z: vz + partShift, radius: 0.03 },
        surface: { shape: "rect", x0: c.x0, x1: c.x1, z0: c.z0 - 0.55, z1: c.z1 + 0.55, y: base } });
      partShift = 0;
    }

      // One row between the red mug and the payment pad, in front of the deck.
      const wx = bX + 0.112, wz = bZ, lean = 0.21, cardW = 0.096, cardH = 0.052;
      const cardY = top + 0.004 + (cardH / 2) * Math.cos(lean), cardZ = wz - (cardH / 2) * Math.sin(lean);
      const face = new THREE.PlaneGeometry(cardW, cardH).rotateX(-lean).translate(wx, cardY, cardZ);
      decorDraw("wifi", (g, rx, ry) => {
        g.translate(rx, ry);
        const jade = "#163c39", brass = "#e6b565", ivory = "#fff4dc";
        g.fillStyle = ivory; g.fillRect(0, 0, 480, 250);
        g.fillStyle = jade; g.fillRect(0, 0, 480, 76);
        g.fillStyle = brass; g.fillRect(0, 76, 480, 5);
        g.textBaseline = "middle";
        g.font = "bold 43px Georgia, serif"; g.fillText("WIFI", 24, 41);
        g.strokeStyle = brass; g.lineWidth = 5;
        for (const r of [12, 22, 32]) {
          g.beginPath(); g.arc(175, 58, r, -2.38, -0.76); g.stroke();
        }
        // Pearl Tower and the riverfront in the same ink as the heading.
        for (const [x, h] of [[276, 16], [298, 28], [321, 19], [381, 35], [404, 48], [426, 24], [448, 16]]) {
          g.fillRect(x, 66 - h, 16, h);
        }
        g.fillRect(358, 9, 4, 57);
        for (const [y, r] of [[30, 6], [51, 10]]) {
          g.beginPath(); g.arc(360, y, r, 0, 2 * Math.PI); g.fill();
        }
        g.fillStyle = jade; g.font = "700 48px system-ui, sans-serif"; g.fillText("SH-CAFE-5G", 24, 125);
        g.fillStyle = "#823b2c"; g.font = "600 38px system-ui, sans-serif"; g.fillText("mima shanghai2026", 24, 184, 434);
      }, face);
      // Seat the card 2 mm in the holder, with a narrow brass reveal.
      part("paper", new THREE.BoxGeometry(cardW, cardH, 0.002).rotateX(-lean).translate(wx, cardY - 0.00025, cardZ - 0.0012));
      slab("black", [wx - 0.05, wx + 0.05], [top, top + 0.006], [wz - 0.014, wz + 0.009]);
      slab("gold", [wx - 0.049, wx + 0.049], [top + 0.003, top + 0.0045], [wz + 0.008, wz + 0.0094]);
      addContactShadow(wx, wz, 0.14, 0.045, top + 0.0006);
      registerSupport("wifi-card-on-counter", "rest", { base: { x: wx, y: top, z: wz, radius: 0.05 },
        surface: { shape: "rect", x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, y: top } });
    }

    registerSupport("checkout-on-counter", "rest", { base: { x: POS_X, y: top, z: STAND_Z, radius: 0.076 },
      surface: { shape: "rect", x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, y: top } });
    part("champagne", new THREE.CylinderGeometry(0.073, 0.076, 0.008, 40).translate(POS_X, top + 0.004, STAND_Z), { tile: 1 }); // on the stone at 0 mm, top at +8 mm
    part("champagne", new THREE.TorusGeometry(0.0735, 0.0012, 6, 40).rotateX(Math.PI / 2).translate(POS_X, top + 0.0078, STAND_Z), { tile: 1 }); // a soft rolled edge on the top rim
    part("champagne", new THREE.CylinderGeometry(0.009, 0.011, 0.134, 16).translate(POS_X, top + 0.073, STAND_Z), { tile: 1 }); // 2 mm into the base, up to the ball centre
    part("champagne", new THREE.SphereGeometry(0.012, 14, 10).translate(POS_X, top + 0.14, STAND_Z), { tile: 1 }); // hinge ball, about 4 mm into the back plate
    part("black", roundedBox(0.234, 0.158, 0.014, 0.014, 0.003).rotateX(-0.32).translate(POS_X, top + 0.172, posZ - 0.025), { tile: 1 });
    // the round back plate, on the tablet's back face 3 cm below its centre (axis along the screen normal)
    part("champagne", new THREE.CylinderGeometry(0.03, 0.03, 0.006, 24).rotateX(Math.PI / 2 - 0.32).translate(POS_X, top + 0.1400, posZ - 0.0239), { tile: 1 });
    // The payment pad (Card H b): a matte black rounded body about 100 x 70 x 12 mm on four rubber feet (on the stone at 0 mm, 0.5 mm into the body), a fine steel edge
    // band, a thin bright cyan contactless ring on the left and a slightly raised, slightly tilted scan window on the right (its drawn block code is on the atlas below).
    // 5 mm left of where it was so the paper note on its right is 20 mm clear.
    const PAD = { x: POS_X + 0.005, z: c.z1 - 0.1 };
    for (const [dx, dz] of [[-0.04, -0.026], [0.04, -0.026], [-0.04, 0.026], [0.04, 0.026]]) part("black", new THREE.CylinderGeometry(0.004, 0.004, 0.003, 10).translate(PAD.x + dx, top + 0.0015, PAD.z + dz), { tile: 1 });
    part("black", roundedBox(0.1, 0.07, 0.012, 0.01, 0.002).rotateX(-Math.PI / 2).translate(PAD.x, top + 0.0085, PAD.z), { tile: 1 }); // bottom at +2.5 mm, top at +14.5 mm
    part("steel", roundedBox(0.1012, 0.0712, 0.002, 0.0106, 0).rotateX(-Math.PI / 2).translate(PAD.x, top + 0.0105, PAD.z), { tile: 1 }); // fine edge band
    part("robotGlow", colorize(new THREE.TorusGeometry(0.016, 0.0011, 6, 32).rotateX(Math.PI / 2).translate(PAD.x - 0.022, top + 0.0148, PAD.z), 0x6ff6ff), { tile: 1 });
    part("black", new THREE.BoxGeometry(0.036, 0.004, 0.042).rotateX(0.15).translate(PAD.x + 0.025, top + 0.0175, PAD.z), { tile: 1 }); // scan window block, 2 mm into the body
    {
      // One small atlas, one mesh: left half an abstract block code for the scan window (not a real code, no text), right half latte art for the cup by the record player.
      const atlas = document.createElement("canvas"); atlas.width = 256; atlas.height = 128; const g = atlas.getContext("2d");
      g.fillStyle = "#0b1418"; g.fillRect(0, 0, 128, 128); g.fillStyle = "#bfeff6";
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let r = 0; r < 9; r++) for (let q = 0; q < 9; q++) if (rnd() > 0.55) g.fillRect(19 + q * 10, 19 + r * 10, 9, 9);
      for (const [x, y] of [[14, 14], [86, 14], [14, 86]]) { g.fillStyle = "#bfeff6"; g.fillRect(x, y, 28, 28); g.fillStyle = "#0b1418"; g.fillRect(x + 5, y + 5, 18, 18); g.fillStyle = "#bfeff6"; g.fillRect(x + 9, y + 9, 10, 10); }
      g.strokeStyle = "#3fd6ea"; g.lineWidth = 3; g.strokeRect(4, 4, 120, 120);
      const grad = g.createRadialGradient(192, 64, 10, 192, 64, 64); grad.addColorStop(0, "#8a5634"); grad.addColorStop(0.8, "#6b3f24"); grad.addColorStop(1, "#4a2a17");
      g.fillStyle = grad; g.fillRect(128, 0, 128, 128);
      g.fillStyle = "#f3e4cb"; g.beginPath(); g.moveTo(192, 100); g.bezierCurveTo(146, 72, 158, 30, 192, 50); g.bezierCurveTo(226, 30, 238, 72, 192, 100); g.fill();
      g.strokeStyle = "#f3e4cb"; g.lineWidth = 3; g.beginPath(); g.moveTo(192, 112); g.lineTo(192, 40); g.stroke();
      g.strokeStyle = "rgba(107,63,36,0.75)"; g.lineWidth = 2.5; for (const k of [0, 1, 2]) { g.beginPath(); g.ellipse(192, 64 + k * 9, 22 - k * 5, 8 - k * 2, 0, Math.PI * 0.05, Math.PI * 0.95); g.stroke(); }
      const half = (geometry, u0) => { const uv = geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) * 0.5); return geometry; };
      const scan = half(new THREE.PlaneGeometry(0.032, 0.036).rotateX(-Math.PI / 2 + 0.15), 0).translate(PAD.x + 0.025, top + 0.0175 + 0.00205, PAD.z + 0.0003);
      const texture = new THREE.CanvasTexture(atlas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
      const atlasMesh = new THREE.Mesh(scan, new THREE.MeshStandardMaterial({ map: texture, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 }));
      atlasMesh.name = "checkout-scan-and-latte-atlas"; atlasMesh.receiveShadow = true; scene.add(atlasMesh);
      Object.assign(atlasRef, { mesh: atlasMesh, scan, half });
    }
    {
      const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 340; const g = canvas.getContext("2d");
      // The order on the screen is a real one from the chalk menus (Cappuccino 24 + Daily Cake 32 = 56), and the time in the corner is the time on the wall clock: it is redrawn
      // when the minute changes, every time the room renders (the same place the clock hands are updated).
      const ORDER = [["Cappuccino", 24], ["Daily Cake", 32]], TOTAL = ORDER.reduce((sum, [, price]) => sum + price, 0);
      let screenMode = "order"; // the order face shows prices (the afternoon, the checkout hours); every other mood has its own message (Paul: free to compose)
      const FACES = {
        morning: { top: "#16314a", bottom: "#0b1a26", title: "SH. 早上好！", sub: "Good morning, Shanghai", bar: "營業中  Open", barA: "#1fc8e8", barB: "#58e0b0", barText: "#04202a", icon: "sun" },
        golden: { top: "#3a2a1a", bottom: "#140d08", title: "I \u2665 SH.", sub: "黃金時刻  Golden hour", bar: "慢慢來  Take it slow", barA: "#ffb24a", barB: "#ff7a5a", barText: "#2a1204", icon: "skyline" },
        rain: { top: "#18283a", bottom: "#0a121c", title: "下雨天  Rainy day", sub: "進來坐坐，來杯熱的  Come in, stay warm", bar: "慢慢來  Take your time", barA: "#4aa3d8", barB: "#7cc6e8", barText: "#04202a", icon: "rain" },
        closing: { top: "#0a0f1f", bottom: "#04060d", title: "晚安  Good night", sub: "明天見，SH.  See you tomorrow", bar: "休息中  Closed", barA: "#3a4a66", barB: "#26304a", barText: "#9fb4cc", icon: "moon" },
        series: { top: "#1a1030", bottom: "#07040f", title: "追劇夜  Late show", sub: "今晚，慢慢看  Tonight, slowly", bar: "請安靜  Quiet please", barA: "#8a5cd6", barB: "#5c8ad6", barText: "#0c0620", icon: "film" },
      };
      const drawFace = (time, face) => {
        const bg = g.createLinearGradient(0, 0, 0, 340); bg.addColorStop(0, face.top); bg.addColorStop(1, face.bottom); g.fillStyle = bg; g.fillRect(0, 0, 512, 340);
        g.fillStyle = "#12293a"; g.fillRect(0, 0, 512, 52); g.fillStyle = "#bff0ff"; g.font = "700 26px 'Noto Sans TC', system-ui, sans-serif"; g.textBaseline = "middle"; g.textAlign = "left"; g.fillText("慢板 · Slow Tempo", 18, 27);
        g.textAlign = "right"; g.fillStyle = "#8fa9ba"; g.font = "600 24px system-ui, sans-serif"; g.fillText(time, 494, 27);
        g.lineWidth = 6; g.lineCap = "round"; g.lineJoin = "round";
        if (face.icon === "sun") {
          g.fillStyle = "#ffc15a"; g.strokeStyle = "#ffc15a"; g.beginPath(); g.arc(256, 118, 30, 0, Math.PI * 2); g.fill();
          for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; g.beginPath(); g.moveTo(256 + Math.cos(a) * 44, 118 + Math.sin(a) * 44); g.lineTo(256 + Math.cos(a) * 58, 118 + Math.sin(a) * 58); g.stroke(); }
        } else if (face.icon === "moon") {
          g.fillStyle = "#e8f6ff"; g.beginPath(); g.arc(256, 118, 36, 0, Math.PI * 2); g.fill(); g.fillStyle = face.top; g.beginPath(); g.arc(274, 108, 32, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#ffc15a"; g.textAlign = "center"; g.font = "700 30px sans-serif"; g.fillText("\u2726", 340, 92); g.font = "700 20px sans-serif"; g.fillText("\u2726", 176, 140);
        } else if (face.icon === "skyline") { // the Pearl Tower and a few towers on the river
          g.fillStyle = "#ffb24a"; g.strokeStyle = "#ffb24a"; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 160); g.lineTo(256, 70); g.stroke();
          g.beginPath(); g.arc(256, 100, 13, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(256, 142, 9, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(256, 66, 5, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#c97a3a"; for (const [x, w, h] of [[150, 22, 50], [180, 18, 72], [212, 16, 38], [296, 18, 62], [322, 24, 46], [356, 16, 82], [380, 20, 40]]) g.fillRect(x, 160 - h, w, h);
          g.strokeStyle = "#ffb24a"; g.lineWidth = 3; g.beginPath(); g.moveTo(140, 163); g.lineTo(400, 163); g.stroke();
        } else if (face.icon === "rain") {
          g.fillStyle = "#9fb4cc"; g.beginPath(); g.arc(236, 108, 26, 0, Math.PI * 2); g.arc(272, 100, 32, 0, Math.PI * 2); g.arc(306, 112, 22, 0, Math.PI * 2); g.fill(); g.fillRect(236, 108, 70, 28);
          g.strokeStyle = "#4aa3d8"; g.lineWidth = 5; for (const x of [232, 262, 292, 320]) { g.beginPath(); g.moveTo(x, 148); g.lineTo(x - 8, 172); g.stroke(); }
        } else if (face.icon === "film") {
          g.fillStyle = "#e8f6ff"; g.fillRect(204, 86, 104, 64); g.fillStyle = face.top; for (let k = 0; k < 5; k++) { g.fillRect(210 + k * 20, 92, 12, 9); g.fillRect(210 + k * 20, 135, 12, 9); }
          g.fillStyle = "#8a5cd6"; g.beginPath(); g.moveTo(244, 108); g.lineTo(244, 128); g.lineTo(266, 118); g.closePath(); g.fill();
        }
        g.textAlign = "center"; g.fillStyle = "#ffffff"; g.font = "800 50px 'Noto Sans TC', system-ui, sans-serif"; g.fillText(face.title, 256, 206);
        g.fillStyle = "#bff0ff"; g.font = "600 24px 'Noto Sans TC', system-ui, sans-serif"; g.fillText(face.sub, 256, 254);
        const bar = g.createLinearGradient(0, 0, 512, 0); bar.addColorStop(0, face.barA); bar.addColorStop(1, face.barB); g.fillStyle = bar; g.beginPath(); g.roundRect(18, 286, 476, 40, 20); g.fill();
        g.fillStyle = face.barText; g.font = "800 22px 'Noto Sans TC', system-ui, sans-serif"; g.fillText(face.bar, 256, 307);
      };
      const drawScreen = (time) => {
        if (screenMode !== "order") { drawFace(time, FACES[screenMode]); return; }
        const bg = g.createLinearGradient(0, 0, 0, 340); bg.addColorStop(0, "#0b1a26"); bg.addColorStop(1, "#050b12"); g.fillStyle = bg; g.fillRect(0, 0, 512, 340);
        g.fillStyle = "#12293a"; g.fillRect(0, 0, 512, 52); g.fillStyle = "#bff0ff"; g.font = "700 26px 'Noto Sans TC', system-ui, sans-serif"; g.textBaseline = "middle"; g.textAlign = "left"; g.fillText("慢板 · Slow Tempo", 18, 27);
        g.textAlign = "right"; g.fillStyle = "#8fa9ba"; g.font = "600 24px system-ui, sans-serif"; g.fillText(time, 494, 27);
        g.textAlign = "left"; g.fillStyle = "#8fa9ba"; g.font = "600 20px system-ui, sans-serif"; g.fillText("訂單 Order #0417", 18, 76);
        ORDER.forEach(([name, price], i) => {
          const y = 112 + i * 46; g.fillStyle = "#e8f6ff"; g.font = "700 28px system-ui, sans-serif"; g.textAlign = "left"; g.fillText(name + "  x1", 18, y);
          g.fillStyle = "#ffc15a"; g.textAlign = "right"; g.fillText(price + "元", 494, y);
        });
        g.strokeStyle = "#2f7ea6"; g.lineWidth = 2; g.beginPath(); g.moveTo(18, 188); g.lineTo(494, 188); g.stroke();
        g.fillStyle = "#8fa9ba"; g.font = "600 22px system-ui, sans-serif"; g.textAlign = "left"; g.fillText("合計 Total", 18, 222); g.fillStyle = "#ffffff"; g.font = "800 58px system-ui, sans-serif"; g.textAlign = "right"; g.fillText(TOTAL + "元", 494, 226);
        const pay = g.createLinearGradient(0, 0, 512, 0); pay.addColorStop(0, "#1fc8e8"); pay.addColorStop(1, "#58e0b0"); g.fillStyle = pay; g.beginPath(); g.roundRect(18, 262, 476, 56, 28); g.fill();
        g.fillStyle = "#04202a"; g.textAlign = "center"; g.font = "800 28px 'Noto Sans TC', system-ui, sans-serif"; g.fillText("感應付款  Tap to pay", 256, 291);
        g.strokeStyle = "#04202a"; g.lineWidth = 3; for (const r of [7, 13, 19]) { g.beginPath(); g.arc(70, 290, r, -0.9, 0.9); g.stroke(); } // the contactless mark
      };
      const clockTime = () => { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
      let shownTime = clockTime(); drawScreen(shownTime);
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
      posSync = () => { const now = clockTime(); if (now !== shownTime) { shownTime = now; drawScreen(now); texture.needsUpdate = true; } };
      posMood = (name) => { const mode = FACES[name] ? name : "order"; if (mode !== screenMode) { screenMode = mode; drawScreen(shownTime); texture.needsUpdate = true; } };
      // The bezel is 14 mm thick (front face 7 mm out along its tilted normal); the screen sits 2.5 mm in front of that, along the same normal (before it was 0.8 mm behind and the bezel hid it from many angles).
      const normal = new THREE.Vector3(0, Math.sin(0.32), Math.cos(0.32)).multiplyScalar(0.0095);
      const screen = new THREE.PlaneGeometry(0.212, 0.136).rotateX(-0.32).translate(POS_X + normal.x, top + 0.174 + normal.y, posZ - 0.025 + normal.z);
      add("checkout-screen", screen, new THREE.MeshStandardMaterial({ map: texture, emissiveMap: texture, emissive: 0xffffff, emissiveIntensity: 0.85, roughness: 0.25, color: 0x888888 }), 0, 0, 0, { cast: false });
    }
  }
  {
    // A round jute rug under the window seat (a standalone mesh: a lid texture on the top face only).
    const rugTexture = makeRugTexture();
    const rug = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.014, 56), [new THREE.MeshStandardMaterial({ color: 0xb59868, roughness: 1 }), (rugRef.top = new THREE.MeshStandardMaterial({ map: rugTexture, roughness: 1 }), rugRef.defaultMap = rugTexture, rugRef.top), new THREE.MeshStandardMaterial({ color: 0x7a6040 })]);
    rug.name = "window-rug"; rug.position.set(SEAT.x + 0.2, 0.007, SEAT.z + 0.28); rug.receiveShadow = true; scene.add(rug);
    // The same mesh can become one of the fitted rectangles (see WINDOW_RUG_RECTS) and back: no new mesh, and a rectangle is two draw groups.
    rugRef.mesh = rug; rugRef.roundGeometry = rug.geometry; rugRef.roundMaterials = rug.material; rugRef.roundPosition = rug.position.clone();
    rugRef.rectSide = new THREE.MeshStandardMaterial({ color: 0xc9b38a, roughness: 1 }); rugRef.rectGeometry = {}; rugRef.shape = "round";
    rugRef.setShape = (key) => {
      const rect = key ? WINDOW_RUG_RECTS[key] : null;
      if (!rect) { rug.geometry = rugRef.roundGeometry; rug.material = rugRef.roundMaterials; rug.position.copy(rugRef.roundPosition); rug.rotation.y = 0; rugRef.shape = "round"; return; }
      if (!rugRef.rectGeometry[key]) {
        const g = new THREE.BoxGeometry(rect.w, 0.014, rect.d), idx = Array.from(g.index.array);
        g.setIndex([...idx.slice(12, 18), ...idx.slice(0, 12), ...idx.slice(18)]); g.clearGroups(); g.addGroup(0, 6, 1); g.addGroup(6, 30, 0); // the top first (material 1), then the edges (material 0)
        rugRef.rectGeometry[key] = g;
      }
      rugRef.rectSide.color.setHex(rect.side); rug.geometry = rugRef.rectGeometry[key]; rug.material = [rugRef.rectSide, rugRef.top];
      rug.position.set(rect.cx, 0.007, rect.cz); rug.rotation.y = -rect.yaw * Math.PI / 180; rugRef.shape = key;
    };
  }
  // ---------- the front wall (behind the visitor): a glass door, a floor-to-ceiling window and a mat (Codex card 47, A) ----------
  {
    const FW = FRONT + 1.2, T = 0.2; // the inner face of the front wall and its thickness
    const WIN = { x0: -1.95, x1: -0.15, y0: 0.12, y1: 2.45 }, DOOR = { x0: 0.0, x1: 0.95, y1: 2.15 }, TOPY = 2.45; // the door leaf is 950 x 2150 under a 300 transom, the window 1800 x 2450
    // The wall in pieces around the openings, so the street really shows through them.
    slab("wall", [X0 - 0.22, WIN.x0], [0, ROOM.height], [FW, FW + T], { tile: 1 });
    slab("wall", [WIN.x1, DOOR.x0], [0, ROOM.height], [FW, FW + T], { tile: 1 });
    slab("wall", [DOOR.x1, X1 + 0.1], [0, ROOM.height], [FW, FW + T], { tile: 1 });
    slab("wall", [WIN.x0, DOOR.x1], [TOPY, ROOM.height], [FW, FW + T], { tile: 1 });
    slab("wall", [WIN.x0, WIN.x1], [0, WIN.y0], [FW, FW + T], { tile: 1 });
    // Window: a black steel frame 5 cm wide, three panes across and three down, one pane of glass.
    const bar = 0.05, depth = 0.06, zf = FW + 0.09, W = WIN.x1 - WIN.x0, H = WIN.y1 - WIN.y0;
    const frameBar = (x0, x1, y0, y1) => slab("frame", [x0, x1], [y0, y1], [zf - depth / 2, zf + depth / 2], { tile: 1 });
    frameBar(WIN.x0, WIN.x0 + bar, WIN.y0, WIN.y1); frameBar(WIN.x1 - bar, WIN.x1, WIN.y0, WIN.y1);
    frameBar(WIN.x0, WIN.x1, WIN.y0, WIN.y0 + bar); frameBar(WIN.x0, WIN.x1, WIN.y1 - bar, WIN.y1);
    for (const k of [1, 2]) { const x = WIN.x0 + (W * k) / 3; frameBar(x - bar / 2, x + bar / 2, WIN.y0, WIN.y1); const y = WIN.y0 + (H * k) / 3; frameBar(WIN.x0, WIN.x1, y - bar / 2, y + bar / 2); }
    part("pane", new THREE.PlaneGeometry(W, H).rotateY(Math.PI).translate((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, zf), { tile: 1 });
    // Paul 2026-11-22: the floor-to-ceiling window beside the door gets the same linen roller blind as the street window (rolled up, 20 cm over the glass), so the two windows match.
    rollerBlind("front-window-roller-blind", (across, y, off) => [across, y, FW - off], { c0: WIN.x0 - 0.04, c1: WIN.x1 + 0.04, headY: 2.6, hemY: WIN.y1 - 0.2, wallGap: 0.07 });
    // Door: a steel-framed glass leaf with a push-pull bar, a kick plate, and a glazed transom above.
    const stile = 0.07, dz = FW + 0.09;
    const doorBar = (x0, x1, y0, y1) => slab("frame", [x0, x1], [y0, y1], [dz - 0.03, dz + 0.03], { tile: 1 });
    doorBar(DOOR.x0, DOOR.x0 + stile, 0, DOOR.y1); doorBar(DOOR.x1 - stile, DOOR.x1, 0, DOOR.y1);
    doorBar(DOOR.x0, DOOR.x1, DOOR.y1 - stile, DOOR.y1); doorBar(DOOR.x0, DOOR.x1, 0, 0.22); doorBar(DOOR.x0, DOOR.x1, DOOR.y1, DOOR.y1 + 0.04);
    doorBar(DOOR.x0, DOOR.x1, TOPY - 0.04, TOPY); doorBar((DOOR.x0 + DOOR.x1) / 2 - 0.02, (DOOR.x0 + DOOR.x1) / 2 + 0.02, DOOR.y1 + 0.04, TOPY - 0.04);
    doorBar(DOOR.x0, DOOR.x0 + 0.04, DOOR.y1 + 0.04, TOPY); doorBar(DOOR.x1 - 0.04, DOOR.x1, DOOR.y1 + 0.04, TOPY);
    part("pane", new THREE.PlaneGeometry(DOOR.x1 - DOOR.x0 - 2 * stile, DOOR.y1 - stile - 0.22).rotateY(Math.PI).translate((DOOR.x0 + DOOR.x1) / 2, (DOOR.y1 - stile + 0.22) / 2, dz), { tile: 1 });
    part("pane", new THREE.PlaneGeometry(DOOR.x1 - DOOR.x0, TOPY - DOOR.y1 - 0.08).rotateY(Math.PI).translate((DOOR.x0 + DOOR.x1) / 2, (DOOR.y1 + 0.04 + TOPY - 0.04) / 2, dz), { tile: 1 });
    // Rain on the glass (Paul 2026-12-15): one thin layer just inside each pane (the street window, the front window, the door leaf and its transom), all merged into ONE mesh with one picture, shown only in the
    // rain mood (it fades with the mood change, see applyLive). Each pane starts at its own place in the picture so no two look alike.
    {
      const T = 2.0, panes = [
        { w: wz, h: wy, rotY: Math.PI / 2, at: [GLASS_X + 0.003, (WINDOW.y0 + WINDOW.y1) / 2, (WINDOW.z0 + WINDOW.z1) / 2] },
        { w: W, h: H, rotY: Math.PI, at: [(WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, zf - 0.003] },
        { w: DOOR.x1 - DOOR.x0 - 2 * stile, h: DOOR.y1 - stile - 0.22, rotY: Math.PI, at: [(DOOR.x0 + DOOR.x1) / 2, (DOOR.y1 - stile + 0.22) / 2, dz - 0.003] },
        { w: DOOR.x1 - DOOR.x0, h: TOPY - DOOR.y1 - 0.08, rotY: Math.PI, at: [(DOOR.x0 + DOOR.x1) / 2, (DOOR.y1 + 0.04 + TOPY - 0.04) / 2, dz - 0.003] },
      ];
      const geos = panes.map((pane, i) => {
        const geo = new THREE.PlaneGeometry(pane.w, pane.h), uv = geo.attributes.uv, ox = (i * 0.37) % 1, oy = (i * 0.61) % 1;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * pane.w / T + ox, uv.getY(k) * pane.h / T + oy);
        return geo.rotateY(pane.rotY).translate(...pane.at);
      });
      rainGlass.mesh = new THREE.Mesh(mergeGeometries(geos, false), rainGlass.material);
      rainGlass.mesh.name = "rain-on-glass"; rainGlass.mesh.visible = false; rainGlass.mesh.renderOrder = 2; rainGlass.mesh.castShadow = false; rainGlass.mesh.receiveShadow = false; rainGlass.mesh.raycast = () => {}; // rain never catches a tap
      scene.add(rainGlass.mesh);
      // Paul 2026-12-20 (rain, livelier): sixteen drops that sit, then run a little way down the street window and the front window, stop, and run again, each pulling a thin wet trail; one instanced mesh for the
      // drops and one for the trails (two draw calls, only in the rain mood). They are moved by the ambient tick (about 10 frames a second, the same switches as the dust), so a still visitor costs nothing.
      {
        const dropTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), cx = 32, cy = 34, rx = 20, ry = 25;
          g.fillStyle = "rgba(220,235,250,.14)"; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); g.lineCap = "round";
          g.strokeStyle = "rgba(14,24,38,.55)"; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, rx * .86, ry * .86, 0, -.12 * Math.PI, .62 * Math.PI); g.stroke();
          g.strokeStyle = "rgba(246,251,255,.7)"; g.lineWidth = 3.5; g.beginPath(); g.ellipse(cx, cy, rx * .86, ry * .86, 0, .86 * Math.PI, 1.46 * Math.PI); g.stroke();
          g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.ellipse(cx - 7, cy - 10, 4, 5, -.5, 0, 7); g.fill();
          const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
        const trailTex = (() => { const c = document.createElement("canvas"); c.width = 8; c.height = 64; const g = c.getContext("2d"), lg = g.createLinearGradient(0, 0, 0, 64);
          lg.addColorStop(0, "rgba(235,245,255,0)"); lg.addColorStop(1, "rgba(235,245,255,.8)"); g.fillStyle = lg; g.fillRect(2, 0, 4, 64);
          const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
        const mk = (map) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
        const N = 16, plane = new THREE.PlaneGeometry(1, 1);
        const drops = new THREE.InstancedMesh(plane, mk(dropTex), N), trails = new THREE.InstancedMesh(plane, mk(trailTex), N);
        for (const [m, name] of [[drops, "rain-drift-drops"], [trails, "rain-drift-trails"]]) { m.name = name; m.visible = false; m.renderOrder = 2; m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; m.raycast = () => {}; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }
        const panesDrift = [ // [rotY, fixed coordinate, horizontal range, vertical range]
          { rotY: Math.PI / 2, fix: GLASS_X + 0.0045, axis: "z", lo: WINDOW.z0 + 0.1, hi: WINDOW.z1 - 0.1, y0: WINDOW.y0 + 0.1, y1: WINDOW.y1 - 0.1 },
          { rotY: Math.PI, fix: zf - 0.0045, axis: "x", lo: WIN.x0 + 0.1, hi: WIN.x1 - 0.1, y0: WIN.y0 + 0.1, y1: WIN.y1 - 0.1 },
        ];
        let sd = 77; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; // its own random numbers: the room's shared stream is untouched
        const state = Array.from({ length: N }, (_, i) => ({ pane: i % 2, h: 0, y: 0, vy: 0, rest: 0, run: 0, trail: 0, size: 1, phase: rnd() * 6 }));
        const respawn = (d, first) => { const P = panesDrift[d.pane]; d.h = P.lo + rnd() * (P.hi - P.lo); d.y = first ? P.y0 + rnd() * (P.y1 - P.y0) : P.y1 - rnd() * 0.25; d.vy = 0.07 + rnd() * 0.09; d.rest = rnd() * 3; d.run = 0.1 + rnd() * 0.3; d.trail = 0.01; d.size = 0.8 + rnd() * 0.6; d.trailMax = 0.1 + rnd() * 0.2; };
        state.forEach((d) => respawn(d, true));
        const o = new THREE.Object3D(), tmp = new THREE.Vector3();
        const place = () => {
          state.forEach((d, i) => {
            const P = panesDrift[d.pane], dw = 0.022 * d.size, dh = 0.03 * d.size;
            tmp.set(P.axis === "z" ? P.fix : d.h, d.y + dh / 2, P.axis === "z" ? d.h : P.fix);
            o.position.copy(tmp); o.rotation.set(0, P.rotY, 0); o.scale.set(dw, dh, 1); o.updateMatrix(); drops.setMatrixAt(i, o.matrix);
            const tl = Math.max(0.005, d.trail); tmp.y = d.y + dh * 0.85 + tl / 2; o.position.copy(tmp); o.scale.set(0.005, tl, 1); o.updateMatrix(); trails.setMatrixAt(i, o.matrix);
          });
          drops.instanceMatrix.needsUpdate = true; trails.instanceMatrix.needsUpdate = true;
        };
        place();
        rainDrift.drops = drops; rainDrift.trails = trails; rainDrift.state = () => state.map((d) => ({ pane: d.pane, h: +d.h.toFixed(3), y: +d.y.toFixed(3), rest: +d.rest.toFixed(2), trail: +d.trail.toFixed(3) }));
        rainDrift.step = (dt, t) => {
          for (const d of state) {
            if (d.rest > 0) { d.rest -= dt; continue; }
            const dy = d.vy * (0.75 + 0.5 * Math.sin(t * 3 + d.phase)) * dt; d.y -= dy; d.run -= dy; d.trail = Math.min(d.trailMax, d.trail + dy * 1.2);
            if (d.run <= 0) { d.rest = 1.2 + rnd() * 5; d.run = 0.12 + rnd() * 0.35; }
            if (d.y < panesDrift[d.pane].y0 - 0.05) respawn(d, false);
          }
          place();
        };
      }
    }
    const hx = DOOR.x1 - stile - 0.045; // a long brushed-brass D-pull bar on the latch side, matching the doormat inlay and storage pull
    part("brassRail", rodGeometry([hx, 0.95, dz - 0.07], [hx, 1.55, dz - 0.07], 0.014, 10), { tile: 1 });
    for (const y of [0.99, 1.51]) part("brassRail", rodGeometry([hx, y, dz - 0.03], [hx, y, dz - 0.07], 0.01, 8), { tile: 1 });
    for (const y of [0.4, 1.1, 1.8]) part("black", new THREE.CylinderGeometry(0.014, 0.014, 0.05, 10).rotateX(Math.PI / 2).translate(DOOR.x0 + 0.02, y, dz - 0.04), { tile: 1 }); // hinge knuckles
    // The street behind it: the painted Xintiandi view, tinted with the mood, on a big plane 1.6 m outside the wall.
    const street2 = add("front-street-view", new THREE.PlaneGeometry(7.2, 4.8), materials.streetFront, -0.5, 1.6, FW + T + 1.6, { cast: false, receive: false });
    street2.rotation.y = Math.PI; // faces -z, into the room
    // Olive board-and-batten wainscot on the front wall, either side of the openings, and skirting.
    for (const [a0, a1] of [[X0 + 0.04, WIN.x0], [DOOR.x1, X1 - 0.04]]) {
      slab("wainscot", [a0, a1], [0.11, 1.08], [FW - 0.024, FW], { tile: 1 });
      for (let x = a0 + 0.15; x < a1 - 0.05; x += 0.3) slab("wainscotTrim", [x - 0.025, x + 0.025], [0.11, 1.08], [FW - 0.036, FW - 0.024], { tile: 1 });
      slab("oak", [a0, a1], [1.08, 1.115], [FW - 0.06, FW], { grain: "x" }); slab("oak", [a0, a1], [0.08, 0.11], [FW - 0.03, FW], { grain: "x" });
    }
    slab("oak", [WIN.x0, WIN.x1], [0.08, 0.12], [FW - 0.03, FW], { grain: "x" }); // the sill under the window
    // A blank hanging sign (what it says is for Paul to decide) and the door mat. (Paul, 2026-11-13: no coat hooks and no umbrella stand at the door; a public cafe
    // does not hang visitors' coats, an umbrella stand's rings do not bake well in 360 degrees, and walls, light and small things carry the atmosphere better.)
    // The framed notice by the door (Paul: write "Employee of the Month: CC" on it). A slightly larger frame, a certificate drawn on a canvas, a hanging wire.
    {
      const sx0 = 1.03, sx1 = 1.39, sy0 = 1.78, sy1 = 2.04, fw2 = 0.014;
      slab("black", [sx0, sx1], [sy0, sy0 + fw2], [FW - 0.012, FW - 0.006], { tile: 1 }); slab("black", [sx0, sx1], [sy1 - fw2, sy1], [FW - 0.012, FW - 0.006], { tile: 1 });
      slab("black", [sx0, sx0 + fw2], [sy0, sy1], [FW - 0.012, FW - 0.006], { tile: 1 }); slab("black", [sx1 - fw2, sx1], [sy0, sy1], [FW - 0.012, FW - 0.006], { tile: 1 });
      part("black", rodGeometry([sx0 + 0.04, sy1, FW - 0.01], [(sx0 + sx1) / 2, sy1 + 0.1, FW - 0.01], 0.003, 6), { tile: 1 }); part("black", rodGeometry([sx1 - 0.04, sy1, FW - 0.01], [(sx0 + sx1) / 2, sy1 + 0.1, FW - 0.01], 0.003, 6), { tile: 1 });
      const canvas = document.createElement("canvas"); canvas.width = 720; canvas.height = 520; const g = canvas.getContext("2d");
      g.fillStyle = "#f4ecd8"; g.fillRect(0, 0, 720, 520);
      g.strokeStyle = "#b8923f"; g.lineWidth = 6; g.strokeRect(22, 22, 676, 476); g.lineWidth = 2; g.strokeRect(36, 36, 648, 448);
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#6b4f1d";
      g.font = "700 40px Georgia, 'Times New Roman', serif"; g.fillText("EMPLOYEE OF THE MONTH", 360, 96);
      g.font = "700 54px 'Noto Sans TC', 'Microsoft JhengHei', sans-serif"; g.fillText("本月最佳員工", 360, 170);
      g.fillStyle = "#2c2a26"; g.font = "700 150px Georgia, 'Times New Roman', serif"; g.fillText("AG", 360, 300);
      g.strokeStyle = "#b8923f"; g.lineWidth = 3; g.beginPath(); g.moveTo(180, 380); g.lineTo(540, 380); g.stroke();
      g.fillStyle = "#6b4f1d"; g.font = "500 34px Georgia, 'Times New Roman', serif"; g.fillText("December 2026  ·  2026 年 12 月", 360, 424);
      g.fillStyle = "#b8923f"; g.font = "700 44px sans-serif"; g.fillText("★  ★  ★", 360, 466);
      const plane = new THREE.PlaneGeometry(sx1 - sx0 - 2 * fw2, sy1 - sy0 - 2 * fw2).rotateY(Math.PI).translate((sx0 + sx1) / 2, (sy0 + sy1) / 2, FW - 0.0125);
      decorPlace("certificate", canvas, plane);
    }
    // The "I ♥ SH" poster (Paul, 2026-11-16: a well-known little Shanghai image): hung under the framed Employee of the Month notice by the door, between it and the wainscot cap. An original
    // drawing, not a copy of any billboard or sticker: black slab-serif letters on warm paper and a red heart filled with a small art-deco lattice. The picture is a canvas (no file), one
    // mesh; the black frame joins the existing black batch.
    {
      const PW2 = 0.30, PH2 = 0.40, fw3 = 0.016, cx2 = 1.21, cy2 = 1.42, z0 = FW - 0.020, z1 = FW - 0.002;
      const ox0 = cx2 - PW2 / 2 - fw3, ox1 = cx2 + PW2 / 2 + fw3, oy0 = cy2 - PH2 / 2 - fw3, oy1 = cy2 + PH2 / 2 + fw3;
      const frame = [slab("black", [ox0, ox1], [oy0, oy0 + fw3], [z0, z1], { tile: 1 }), slab("black", [ox0, ox1], [oy1 - fw3, oy1], [z0, z1], { tile: 1 }),
        slab("black", [ox0, ox0 + fw3], [oy0 + fw3, oy1 - fw3], [z0, z1], { tile: 1 }), slab("black", [ox1 - fw3, ox1], [oy0 + fw3, oy1 - fw3], [z0, z1], { tile: 1 })];
      frame[0].computeBoundingBox(); registerSupport("sh-poster-frame-wall", "wall", { back: frame[0].boundingBox.max.z, plane: FW });
      const canvas = document.createElement("canvas"); canvas.width = 480; canvas.height = 640; const g = canvas.getContext("2d");
      g.fillStyle = "#f3e9d6"; g.fillRect(0, 0, 480, 640);
      g.fillStyle = "#1c1a18"; g.textBaseline = "alphabetic";
      g.font = "900 270px 'Courier New', 'Rockwell', Georgia, serif"; g.fillText("I", 34, 262);
      // the heart: two lobes and a point, filled red, with a cream lattice of small diamonds and dots
      const heart = () => { g.beginPath(); g.moveTo(330, 268); g.bezierCurveTo(212, 190, 212, 62, 290, 56); g.bezierCurveTo(318, 54, 330, 78, 330, 92);
        g.bezierCurveTo(330, 78, 342, 54, 370, 56); g.bezierCurveTo(448, 62, 448, 190, 330, 268); g.closePath(); };
      heart(); g.fillStyle = "#d63a2e"; g.fill();
      g.save(); heart(); g.clip(); g.strokeStyle = "#f6dcc0"; g.lineWidth = 2.4; g.fillStyle = "#f6dcc0";
      for (let k = -12; k <= 12; k++) { g.beginPath(); g.moveTo(330 + k * 26 - 160, 20); g.lineTo(330 + k * 26 + 160, 320); g.stroke(); g.beginPath(); g.moveTo(330 + k * 26 + 160, 20); g.lineTo(330 + k * 26 - 160, 320); g.stroke(); }
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) { const x = 330 + (c - 4) * 26 + (r % 2 ? 13 : 0), y = 60 + r * 26; g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill(); }
      g.restore(); heart(); g.lineWidth = 5; g.strokeStyle = "#9d2a20"; g.stroke();
      g.fillStyle = "#1c1a18"; g.font = "900 330px 'Courier New', 'Rockwell', Georgia, serif";
      const w = g.measureText("SH").width, k = Math.min(1, 410 / w); g.save(); g.translate(34, 572); g.scale(k, 1); g.fillText("SH", 0, 0); g.restore();
      g.font = "italic 700 28px Georgia, serif"; g.fillStyle = "#6b5a46"; g.textAlign = "center"; g.fillText("Shanghai, Slowly Café", 240, 618, 410);
      decorPlace("poster", canvas, new THREE.PlaneGeometry(PW2, PH2).rotateY(Math.PI).translate(cx2, cy2, FW - 0.0165));
    }
    // Designer grade (Paul, 2026-12-27: more refined, not rustic): every gallery frame is now the same slim black, echoing the black steel windows; it was a mix of oak, black and brass. Original note: Codex card 49, in the poster style of Room 02): four right of the door and four on the left wall by the window seat. Frames were oak,
    // black and brass, each with a linen mat. The eight pictures are drawn once onto one atlas, so the whole gallery is one draw call. Until they load, the frames hold the mat only.
    const PRINT_FILES = ["p1-plane-street", "p2-shikumen-door", "p3-bund-dawn", "p4-coffee-cup", "p5-river-boat", "p6-window-shadow", "p7-bicycle", "p8-steam", "ai-open-horizon"].map((n) => `room04-print-${n}.webp`);
    const PRINT_ASPECT = [0.8, 0.8, 1.25, 1, 1.25, 0.8, 0.8, 1, 16 / 9, 4 / 3, 4 / 3, 4 / 3]; // width / height; the ninth is the AI Lab "open horizon" painting (Paul, 2026-11-15), reused from the AI Gallery
    // The gold frames use the foot-rail brass: the shared gold bleached to pale straw beside the cream wall in the sun and read as a wide cream band, a doubled frame (Paul, 2026-11-19).
    const PRINTS = [ // wall "front": p is x, normal -z. wall "left": p is z, normal +x. h is the picture height in metres.
      { i: 0, wall: "front", p: 1.8, y: 1.8, h: 0.55, frame: "black" }, { i: 2, wall: "front", p: 2.7, y: 2.12, h: 0.56, frame: "black" },
      { i: 3, wall: "front", p: 2.4, y: 1.45, h: 0.3, frame: "black" }, { i: 5, wall: "front", p: 2.9, y: 1.42, h: 0.375, frame: "black" },
      { i: 1, wall: "left", p: 2.4, y: 1.95, h: 0.55, frame: "black" }, { i: 6, wall: "left", p: 3.15, y: 1.95, h: 0.55, frame: "black" },
      { i: 4, wall: "left", p: 2.75, y: 1.15, h: 0.4, frame: "black" }, { i: 7, wall: "left", p: 1.8, y: 1.9, h: 0.28, frame: "black" },
      { i: 8, wall: "front", p: -2.575, y: 1.85, h: 0.47, frame: "black" }, // the bare front-wall panel between the corner and the street window: the open-horizon painting with its little robot
    ];
    for (const pr of PRINTS) {
      const w = pr.h * PRINT_ASPECT[pr.i], fw = 0.035, mat = 0.05, ow = w + 2 * (fw + mat), oh = pr.h + 2 * (fw + mat);
      const box3 = (key, a0, a1, y0, y1, d0, d1, grain) => (pr.wall === "front" ? slab(key, [a0, a1], [y0, y1], [FW - d1, FW - d0], { grain }) : slab(key, [X0 + d0, X0 + d1], [y0, y1], [a0, a1], { grain }));
      const a0 = pr.p - ow / 2, a1 = pr.p + ow / 2, y0 = pr.y - oh / 2, y1 = pr.y + oh / 2;
      registerSupport(`wall-print-${pr.i}-frame-shift`, "reset", { value: partShift });
      const printTopBar = box3(pr.frame, a0, a1, y1 - fw, y1, 0, 0.03, "x");
      printTopBar.computeBoundingBox(); registerSupport(`wall-print-${pr.i}-wall`, "wall", { back: pr.wall === "front" ? printTopBar.boundingBox.max.z : printTopBar.boundingBox.min.x, plane: pr.wall === "front" ? FW : X0 });
      box3(pr.frame, a0, a1, y0, y0 + fw, 0, 0.03, "x");
      box3(pr.frame, a0, a0 + fw, y0 + fw, y1 - fw, 0, 0.03, "y"); box3(pr.frame, a1 - fw, a1, y0 + fw, y1 - fw, 0, 0.03, "y");
      box3("paper", a0 + fw, a1 - fw, y0 + fw, y1 - fw, 0, 0.008, "y");
    }
    const PRINT_FILES_B = ["q1-balcony", "q3-cat", "q2-ferry", "q4-pour-over", "q5-fallen-leaves", "q6-sheets", "q8-eaves", "q7-key-vinyl", "ai-open-horizon"].map((n) => `room04-print-${n}.webp`); // in the same slots as set A: portrait, portrait, landscape, square, landscape, portrait, portrait, square
    const RECTS = PRINT_ASPECT.map((aspect, i) => { // each picture drawn to fit its 512 x 512 cell, keeping its own proportions
      if (i >= 9) return { ox: 1024 + (i - 9) * 341 + 10, oy: 1032, pw: 320, ph: 240 }; // the three Lounge prints (4:3) share the free 1024 x 512 strip, each in a 341 x 256 slot with a margin
      if (i === 8) return { ox: 0, oy: 1024, pw: 1024, ph: 576 }; // the wide ninth picture has its own 1024 x 576 cell under the eight square cells
      const cx = (i % 4) * 512, cy = Math.floor(i / 4) * 512, pw = aspect >= 1 ? 512 : Math.round(512 * aspect), ph = aspect >= 1 ? Math.round(512 / aspect) : 512;
      return { ox: cx + (512 - pw) / 2, oy: cy + (512 - ph) / 2, pw, ph };
    });
    const drawPrint = (g, img, i) => {
      // Shift the 4:3 crop left to keep the stern, crane and dock worker inside the frame.
      if (i === 10) g.drawImage(img, img.width / 16, 0, img.width * 0.75, img.height, RECTS[i].ox, RECTS[i].oy, RECTS[i].pw, RECTS[i].ph);
      else g.drawImage(img, RECTS[i].ox, RECTS[i].oy, RECTS[i].pw, RECTS[i].ph);
    };
    const drawAtlas = (images) => {
      const canvas = document.createElement("canvas"); canvas.width = 2048; canvas.height = 1536; const g = canvas.getContext("2d");
      images.forEach((img, i) => drawPrint(g, img, i));
      const atlas = new THREE.CanvasTexture(canvas); atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = maxAnisotropy; return atlas;
    };
    PRINT_FILES.push(...LOUNGE_FILES); PRINT_FILES_B.push(...LOUNGE_FILES); // both gallery sets carry the same three Lounge prints
    const PRINT_FILES_C = PRINT_FILES_B.map((file, i) => i === 2 ? "room04-print-rain-lane-v2.webp" : file);
    const PRINT_FILES_D = PRINT_FILES.map((file, i) => i === 2 ? "room04-print-river-evening-v1.webp" : file);
    const HIGH_PRIORITY_PRINTS = new Set([1, 4, 6, 7, 8]); // the left wall and the corner panel: what the opening view faces
    const loadImages = (files, then, onError) => { const images = []; let left = files.length; files.forEach((file, i) => { const img = new Image(); img.onload = () => { images[i] = img; loadedArt.add(file); if (--left === 0) then(images); }; img.onerror = onError ?? null; img.src = artUrl(file); }); };
    const atlases = {}, pendingGalleries = new Set(); let wallMaterial = null;
    function setGallery(key) {
      if (!wallMaterial) return;
      if (atlases[key]) { wallMaterial.map = atlases[key]; wallMaterial.needsUpdate = true; if (key !== "d" || PRINT_FILES_D.every((file) => loadedArt.has(file))) galleryRef.readyKey = key; render(); return; }
      const files = key === "a" ? PRINT_FILES : key === "b" ? PRINT_FILES_B : key === "c" ? PRINT_FILES_C : key === "d" ? PRINT_FILES_D : null;
      if (!files || pendingGalleries.has(key)) return;
      pendingGalleries.add(key);
      loadImages(files, (images) => {
        pendingGalleries.delete(key);
        atlases[key] = drawAtlas(images);
        if (currentLook.gallery === key) setGallery(key);
      }, () => pendingGalleries.delete(key));
    }
    galleryRef.apply = (key) => setGallery(key);
    // The opening gallery hangs at once: every frame starts with a warm wash and each picture is drawn in when it arrives, so a slow
    // connection fills the wall one picture at a time (before, all twelve frames stayed blank until the last file). A file that fails keeps its wash.
    const openGallery = () => {
      const atlas = drawAtlas([]), g = atlas.image.getContext("2d");
      RECTS.forEach(({ ox, oy, pw, ph }, i) => {
        const wash = g.createLinearGradient(ox, oy, ox + pw * 0.35, oy + ph);
        const [top, low] = [["#e3cfae", "#b98f66"], ["#d9c4a4", "#a98a62"], ["#e0c3a0", "#ad7f5c"]][i % 3];
        wash.addColorStop(0, top); wash.addColorStop(1, low); g.fillStyle = wash; g.fillRect(ox, oy, pw, ph);
      });
      atlases.d = atlas;
      let left = PRINT_FILES_D.length, queued = false;
      const show = () => { queued = false; atlas.needsUpdate = true; if (!left && currentLook.gallery === "d") galleryRef.readyKey = "d"; render(); };
      const settle = () => { left -= 1; if (!queued) { queued = true; setTimeout(show, left ? 160 : 0); } }; // pictures that arrive together share one upload
      PRINT_FILES_D.forEach((file, i) => {
        const img = new Image(); img.fetchPriority = HIGH_PRIORITY_PRINTS.has(i) ? "high" : "low";
        img.onload = () => { drawPrint(g, img, i); loadedArt.add(file); settle(); }; img.onerror = settle; img.src = artUrl(file);
      });
    };
    afterFirstFrame.push(() => {
      openGallery();
      const planes = [];
      for (const pr of PRINTS) {
        const w = pr.h * PRINT_ASPECT[pr.i], r = RECTS[pr.i];
        const plane = new THREE.PlaneGeometry(w, pr.h), pos = plane.attributes.position, uv = plane.attributes.uv;
        if (pr.wall === "front") plane.rotateY(Math.PI).translate(pr.p, pr.y, FW - 0.0295); else plane.rotateY(Math.PI / 2).translate(X0 + 0.0295, pr.y, pr.p);
        for (let k = 0; k < pos.count; k++) {
          const u = pr.wall === "front" ? 1 - (pos.getX(k) - (pr.p - w / 2)) / w : (pr.p + w / 2 - pos.getZ(k)) / w, v = (pos.getY(k) - (pr.y - pr.h / 2)) / pr.h;
          uv.setXY(k, (r.ox + u * r.pw) / 2048, 1 - (r.oy + (1 - v) * r.ph) / 1536);
        }
        planes.push(plane);
      }
            for (const lp of LOUNGE_PRINTS) { // the Lounge prints, on the right wall (normal -x, u runs along +z)
        const { PW, PH, PY, WALL_X } = LOUNGE_PRINT_GEOM, r = RECTS[lp.i];
        const plane = new THREE.PlaneGeometry(PW, PH).rotateY(-Math.PI / 2).translate(WALL_X - 0.0295, PY, lp.z), pos = plane.attributes.position, uv = plane.attributes.uv;
        for (let k = 0; k < pos.count; k++) {
          const u = (pos.getZ(k) - (lp.z - PW / 2)) / PW, v = (pos.getY(k) - (PY - PH / 2)) / PH;
          uv.setXY(k, (r.ox + u * r.pw) / 2048, 1 - (r.oy + (1 - v) * r.ph) / 1536);
        }
        planes.push(plane);
      }
      wallMaterial = new THREE.MeshStandardMaterial({ map: atlases.d, roughness: 0.85 });
      const art = new THREE.Mesh(mergeGeometries(planes), wallMaterial);
      art.name = "wall-art"; art.receiveShadow = true; scene.add(art); setGallery(currentLook.gallery); render();
    });
    // The door mat (Paul, 2026-11-15: more contemporary and international, it read as a flat tan board): a deep graphite ribbed mat set in a slim brass frame, the way a
    // hotel or a design store lays one at the door. The mat sits 4 mm and the brass 7 mm above the floor (the floor's top is at 0.012).
    {
      const MX0 = DOOR.x0 + 0.02, MX1 = DOOR.x1 - 0.02, MZ0 = FW - 0.78, MZ1 = FW - 0.08, F = 0.02;
      slab("matWeave", [MX0 + F, MX1 - F], [0, 0.016], [MZ0 + F, MZ1 - F], { tile: 0.16 });
      slab("gold", [MX0, MX1], [0, 0.019], [MZ0, MZ0 + F], { tile: 1 }); slab("gold", [MX0, MX1], [0, 0.019], [MZ1 - F, MZ1], { tile: 1 });
      slab("gold", [MX0, MX0 + F], [0, 0.019], [MZ0 + F, MZ1 - F], { tile: 1 }); slab("gold", [MX1 - F, MX1], [0, 0.019], [MZ0 + F, MZ1 - F], { tile: 1 });
      const lettering = document.createElement("canvas"); lettering.width = 1024; lettering.height = 512;
      const ink = lettering.getContext("2d"); ink.fillStyle = "#d9c7a7"; ink.textAlign = "center"; ink.textBaseline = "middle";
      ink.font = "600 116px 'Noto Serif CJK TC', 'Microsoft JhengHei', serif"; ink.fillText("歡迎光臨", 512, 256);
      ink.globalAlpha = 0.55; ink.fillRect(240, 174, 544, 2); ink.fillRect(240, 337, 544, 2);
      const print = new THREE.CanvasTexture(lettering); print.colorSpace = THREE.SRGBColorSpace; print.anisotropy = 8;
      const welcome = new THREE.Mesh(new THREE.PlaneGeometry(MX1 - MX0 - 0.12, MZ1 - MZ0 - 0.12), new THREE.MeshStandardMaterial({ map: print, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
      welcome.name = "entrance-mat-welcome"; welcome.rotation.x = -Math.PI / 2; welcome.position.set((MX0 + MX1) / 2, 0.017, (MZ0 + MZ1) / 2); welcome.receiveShadow = true; scene.add(welcome);
    }
  }
  // ---------- the lamps (Codex card 50): four designs, each with a glowing part ----------
  // The default pairs the window bamboo cloud with twin paper globes.
  // The alternate keeps paper rings at the window and bamboo over the counter.
  const lampSets = { bamboo: new THREE.Group(), rings: new THREE.Group() };
  const lampCommon = new THREE.Group(); // what does not change with the look: the floor lamp and the track light rings
  const lampBuilder = () => {
    const lists = new Map();
    const lp = (key, geometry) => { const g = indexed(geometry); if (!lists.has(key)) lists.set(key, []); lists.get(key).push(g); };
    return { lp, build: (group) => { for (const [key, list] of lists) { const mesh = new THREE.Mesh(mergeGeometries(list), materials[key]); mesh.name = `lamp-${key}`; mesh.castShadow = key !== "lampGlow" && key !== "floorShade" && key !== "bamboo"; group.add(mesh); } } };
  };
  // Each cord hangs straight under the weight of its lamp and meets its canopy through a small cord grip.
  const cord = (lp, x, z, y0, y1, x1 = x, z1 = z) => {
    lp("black", new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(x, y0, z), new THREE.Vector3(x1, y1, z1)), 1, 0.0025, 4, false));
    lp("black", new THREE.CylinderGeometry(0.005, 0.006, 0.014, 8).translate(x1, y1 - 0.012, z1));
  };
  const canopy = (lp, x, z, r = 0.04) => lp("black", new THREE.LatheGeometry([[0.0005, 0.0], [r * 0.3, 0.0], [r * 0.72, -0.004], [r * 0.96, -0.014], [r, -0.02], [0.0005, -0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 16).translate(x, ROOM.height, z));
  const LX = SEAT.x + 0.05, LZ = SEAT.z + 0.05; // the window seat's lamp hangs over its table
  // shade the vertices of a paper or bamboo part: the top faces darker, the underside and inner faces lighter (and warmer), so the form reads as solid
  const shadeByFacing = (g, top, bottom) => {
    g.computeVertexNormals();
    const n = g.attributes.normal, c = g.attributes.color, t = new THREE.Color(top), b = new THREE.Color(bottom), o = new THREE.Color();
    for (let i = 0; i < n.count; i++) { const f = THREE.MathUtils.clamp(0.5 + 0.5 * n.getY(i), 0, 1); o.copy(b).lerp(t, f); c.setXYZ(i, o.r, o.g, o.b); }
    return g;
  };

  // Room 01's original 306 mm paper globe. Two sockets share the paper
  // and the turned bamboo rib geometry. The lowest rib clears the menu.
  const paperRadius = .153;
  const counterLights = [[-.4, 2.53, -.65], [.8, 2.53, -.65]];
  const washi = (() => {
    const canvas = document.createElement("canvas"), w = 256, h = 256;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    const tone = ctx.createLinearGradient(0, 0, 0, h);
    tone.addColorStop(0, "#d5ab76");
    tone.addColorStop(.48, "#ffedcc");
    tone.addColorStop(1, "#d9ae72");
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, w, h);
    let seed = 77;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let n = 0; n < 700; n++) {
      const x = rnd() * w, y = rnd() * h;
      const dx = (rnd() - .5) * 13, dy = 2 + rnd() * 9;
      ctx.strokeStyle = `rgba(134,103,64,${.06 + rnd() * .1})`;
      ctx.lineWidth = .45 + rnd() * .5;
      // Wrap fibers across the UV seam so the globe has no vertical break.
      ctx.beginPath();
      for (const offset of [-w, 0, w]) {
        ctx.moveTo(x + offset, y);
        ctx.lineTo(x + offset + dx, y + dy);
      }
      ctx.stroke();
    }
    const paper = new THREE.CanvasTexture(canvas);
    paper.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      map: paper, emissiveMap: paper, emissive: 0xffbe74, roughness: .94,
    });
  })();
  const counterGlobes = (lp, group) => {
    const r = paperRadius;
    const latitudes = [-.8, -.55, -.28, 0, .28, .55, .8];
    const shades = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 40, 26), washi, counterLights.length);
    const ribs = new THREE.InstancedMesh(new THREE.TorusGeometry(r * 1.006, .0025, 6, 40),
      new THREE.MeshStandardMaterial({ color: 0xd3b285, roughness: .74 }),
      counterLights.length * (latitudes.length + 2));
    shades.name = "lamp-washi"; ribs.name = "lamp-bamboo-ribs";
    const pose = new THREE.Object3D();
    let next = 0;
    counterLights.forEach(([x, y, z], i) => {
      shades.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, y, z));
      for (const angle of latitudes) {
        pose.position.set(x, y + r * Math.sin(angle), z);
        pose.rotation.set(Math.PI / 2, 0, 0);
        pose.scale.setScalar(Math.cos(angle));
        pose.updateMatrix(); ribs.setMatrixAt(next++, pose.matrix);
      }
      for (const yaw of [0, Math.PI / 2]) {
        pose.position.set(x, y, z); pose.rotation.set(0, yaw, 0); pose.scale.setScalar(1);
        pose.updateMatrix(); ribs.setMatrixAt(next++, pose.matrix);
      }
      lp("black", new THREE.CylinderGeometry(.017, .026, .03, 12).translate(x, y + r + .006, z));
      cord(lp, x, z, y + r + .018, ROOM.height - .018);
      canopy(lp, x, z, .052);
    });
    group.add(shades, ribs);
  };
  // D: a stack of paper rings, six tilted rings shrinking upward round a soft core, like a roll of paper opened out. k scales it; (dx, dz, dy) is its bottom ring.
  // Round 2 of the lamps: each ring was a flat RingGeometry sheet. It is now a shallow paper cone with a real wall (about 3 mm), a rolled outer rim and a rolled inner edge,
  // darker on its upper face and lighter underneath, so the stack reads as layered paper shades.
  const ringsLamp = (lp, dx, dz, dy, k = 1) => {
    [[0.18, 0], [0.16, 0.05], [0.14, 0.1], [0.115, 0.15], [0.09, 0.2], [0.065, 0.25]].forEach(([r, h], i) => {
      const R = r * k, ri = r * 0.5 * k, t = 0.003 * k, rise = 0.022 * k;
      const prof = [[R, 0], [R + 0.0025 * k, t * 0.9], [R - 0.001 * k, t * 1.9], [ri + 0.004 * k, rise + t * 1.6], [ri, rise + t * 0.8], [ri + 0.002 * k, rise - t * 0.4], [R - 0.004 * k, t * 0.2]];
      const ring = new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 14);
      const ringC = shadeByFacing(colorize(ring, 0xffffff), i % 2 ? 0xe6dcc6 : 0xdfd3ba, i % 2 ? 0xfff8ea : 0xfbf1de);
      ringC.rotateX(i % 2 ? 0.1 : -0.1); ringC.rotateY(i * 0.9);
      lp("lampGlow", ringC.translate(dx + (i % 3 - 1) * 0.012 * k, dy + h * k, dz + (i % 2 ? 0.012 : -0.012) * k));
    });
    lp("lampGlow", colorize(new THREE.SphereGeometry(0.05 * k, 12, 9).translate(dx, dy + 0.1 * k, dz), 0xfffaf0));
    // socket: a small black cup where the cord enters the top of the stack, with the bulb's neck below it
    lp("black", new THREE.CylinderGeometry(0.011 * k, 0.014 * k, 0.03 * k, 8).translate(dx, dy + 0.3 * k + 0.004, dz));
    cord(lp, dx, dz, dy + 0.3 * k + 0.018, ROOM.height - 0.018); canopy(lp, dx, dz, 0.035 * k + 0.005);
  };
  // A low, open basket with a milk-glass liner. Each instance repeats one
  // crossed pair of split cane strips, including its share of the bound edges.
  const windowLamps = [
    // Offsets from the bistro table light, centre height, radius.
    [-.14, .06, 1.79, .25], [.15, -.068, 1.985, .192],
    [.04, .176, 2.14, .15], [-.065, -.143, 2.27, .116],
  ];
  const opal = new THREE.MeshStandardMaterial({
    color: 0xf9e3b7, emissive: 0xffcb86, emissiveMap: washi.map, roughness: .62,
  });
  const wovenWindowLamp = (lp, group) => {
    const pairs = 28, step = 2 * Math.PI / pairs;
    const positions = [], colours = [], faces = [];
    const point = (a, r, y, tint, value) => {
      positions.push(r * Math.sin(a), y, r * Math.cos(a));
      const c = new THREE.Color(tint).multiplyScalar(value);
      colours.push(c.r, c.g, c.b);
    };
    // Alternate the radial lift at each crossing. A rolled edge on either
    // side catches grazing light separately from the wide face of each splint.
    const arc = [[.14,.434],[.26,.417],[.41,.389],[.56,.35],[.71,.294],[.84,.219],
      [.94,.124],[.99,.022],[.985,-.063],[.942,-.143],[.86,-.204],[.76,-.246],[.65,-.269]];
    for (const hand of [-1, 1]) {
      arc.forEach(([r, y], i) => {
        const lift = hand * (i % 2 ? -1 : 1) * .012;
        const centre = hand * step * i / 2;
        const [r0, y0] = arc[Math.max(i - 1, 0)], [r1, y1] = arc[Math.min(i + 1, arc.length - 1)];
        const len = Math.hypot(r1 - r0, y1 - y0);
        for (const edge of [-1, 0, 1]) {
          const turn = Math.abs(edge) === 1;
          const d = lift - (turn ? .008 : 0);
          point(centre + edge * step * .21, r + d * (y0 - y1) / len, y + d * (r1 - r0) / len,
            hand === 1 ? 0xd49b56 : 0xba7b3d, (turn ? .67 : 1) * (lift > 0 ? 1 : .72));
        }
        if (!i) return;
        for (let j = positions.length / 3 - 3; j < positions.length / 3 - 1; j++) {
          faces.push(j - 3, j, j - 2, j - 2, j, j + 1);
        }
      });
    }
    const binding = (section) => {
      section.forEach(([r, y, tint], i) => {
        const a = positions.length / 3;
        point(0, r, y, tint, 1); point(step, r, y, tint, 1);
        if (i) faces.push(a - 2, a, a - 1, a - 1, a, a + 1);
      });
    };
    binding([[.71,-.24,0x65381d],[.72,-.264,0xb47330],[.696,-.287,0xeda852],
      [.66,-.3,0x8c5225],[.619,-.29,0x482813],[.62,-.23,0x915828],[.71,-.24,0x65381d]]);
    binding([[.025,.47,0x56321d],[.15,.47,0xebbf75],[.2,.433,0xa36b2a],
      [.195,.39,0x462818],[.025,.39,0x714622],[.025,.47,0x56321d]]);
    const weave = new THREE.BufferGeometry();
    weave.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    weave.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
    weave.setIndex(faces); weave.computeVertexNormals();
    const cane = new THREE.InstancedMesh(weave, new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: .61, side: THREE.DoubleSide, emissive: 0x48220a, emissiveIntensity: .48,
    }), windowLamps.length * pairs);
    const glass = new THREE.LatheGeometry([[0,-.35],[.28,-.344],[.48,-.32],[.61,-.282],[.67,-.228],
      [.73,-.167],[.78,-.084],[.79,.01],[.74,.136],[.6,.234],[.42,.307],[.18,.352],[.075,.423],[0,.423]]
      .map(([r, y]) => new THREE.Vector2(r, y)), 32);
    const liners = new THREE.InstancedMesh(glass, opal, windowLamps.length);
    cane.name = "lamp-split-cane"; liners.name = "lamp-opal";
    group.add(cane, liners);
    canopy(lp, LX, LZ, .218);
    const matrix = new THREE.Matrix4(), scale = new THREE.Vector3();
    windowLamps.forEach(([dx, dz, y, r], i) => {
      const x = LX + dx, z = LZ + dz;
      liners.setMatrixAt(i, matrix.makeScale(r, r, r).setPosition(x, y, z));
      for (let j = 0; j < pairs; j++) {
        matrix.makeRotationY(j * step).scale(scale.setScalar(r)).setPosition(x, y, z);
        cane.setMatrixAt(i * pairs + j, matrix);
      }
      const cap = y + .47 * r, top = ROOM.height - .02;
      lp("black", new THREE.CylinderGeometry(.009,.014,.023,12).translate(x,cap + .008,z));
      lp("black", new THREE.CylinderGeometry(.006,.005,.018,8).translate(x,top - .007,z));
      lp("black", new THREE.CylinderGeometry(.0025,.0025,top - cap - .014,6,1,true).translate(x,(cap + top + .014) / 2,z));
    });
  };

  // The alternate counter pair keeps its smaller, low-profile bamboo lenses.
  const bambooLamp = (lp, cx, cz, k = 1, lift = 0) => {
    canopy(lp, cx, cz, 0.13 * k);
    for (const [dx, dz, y, r] of [[-0.12, 0.05, 1.78, 0.27], [0.14, -0.06, 1.9, 0.2], [0.02, 0.17, 2.02, 0.16], [0.0, -0.12, 2.12, 0.11]]) {
      const R = r * k, H = r * k * 0.26;
      const prof = [[0.0005, H], [R * 0.55, H * 0.86], [R * 0.88, H * 0.5], [R, H * 0.12], [R * 1.004, -H * 0.12], [R * 0.97, -H * 0.36], [R * 0.86, -H * 0.58], [R * 0.55, -H * 0.88], [0.0005, -H]];
      const shell = new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 14);
      const shellC = shadeByFacing(colorize(shell, 0xffffff), 0xc3b292, 0xffe9c2);
      const yy = 2.3 - (2.3 - y) * k + lift; lp("bamboo", shellC.translate(cx + dx * k, yy, cz + dz * k));
      lp("black", new THREE.CylinderGeometry(0.006, 0.008, 0.014, 8).translate(cx + dx * k, yy + H + 0.005, cz + dz * k));
      cord(lp, cx + dx * k, cz + dz * k, yy + H + 0.011, ROOM.height - 0.018, cx + dx * k * 0.4, cz + dz * k * 0.4);
    }
  };
  const floorY = new THREE.Box3().setFromObject(floorMesh).max.y;
  const floorLamp = { x: -2.88, z: 2, bottom: 1.41, top: 1.71 };
  {
    const { lp, build } = lampBuilder();
    const { x, z, bottom, top } = floorLamp;
    const turn = (key, section, n = 24) => {
      const g = new THREE.LatheGeometry(section.map(([r, y]) => new THREE.Vector2(r, y)), n);
      if (key === "walnut") {
        const grain = [], uv = g.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
          const angle = uv.getX(i) * 2 * Math.PI;
          const shade = .93 + .065 * Math.sin(angle * 9 + uv.getY(i)) + .036 * Math.cos(angle * 13);
          grain.push(shade, shade, shade);
        }
        g.setAttribute("color", new THREE.Float32BufferAttribute(grain, 3));
      }
      lp(key, g.translate(x, 0, z));
    };
    // Turned walnut on a shallow stepped brass shoe. The shaft tenons
    // enter both the plinth and the socket.
    turn("gold", [[0,floorY],[.157,floorY],[.17,.005],[.17,.011],[.163,.015],[0,.015]], 36);
    turn("walnut", [[0,.012],[.165,.012],[.178,.018],[.178,.026],[.17,.032],
      [.115,.038],[.083,.046],[.065,.055],[.058,.059],[0,.059]], 36);
    turn("gold", [[0,.055],[.055,.055],[.055,.062],[.046,.067],[.034,.071],[.033,.084],[0,.084]]);
    turn("walnut", [[.028,.079],[.033,.09],[.031,.136],[.024,.174],[.019,.22],
      [.016,.4],[.014,1.19],[.017,1.257],[.025,1.314],[.024,1.338],[.016,1.367]], 20);
    turn("gold", [[.023,.175],[.026,.175],[.026,.178],[.026,.187],[.022,.189],[.021,.192]]);
    turn("gold", [[.022,1.334],[.026,1.334],[.026,1.342],[.018,1.362],[.016,1.377],[.023,1.385],
      [.027,1.392],[.027,1.408],[.023,1.416],[.017,1.42],[.017,1.456],[0,1.456]]);
    // The harp carries a three-spoke crown, with a linen fold captured by
    // the rolled edge on both ends. The two loops clear the opal bulb.
    for (const side of [-1, 1]) {
      const harp = [[.024,1.40],[.07,1.432],[.083,1.53],[.075,1.631],[.039,1.695],[0,top]];
      const path = new THREE.CatmullRomCurve3(harp.map(([r,y]) => new THREE.Vector3(x + r * side, y, z)));
      lp("gold", new THREE.TubeGeometry(path, 10, .0027, 5, false));
    }
    for (const angle of [0, 2 * Math.PI / 3, 4 * Math.PI / 3]) {
      lp("gold", rodGeometry([x,top,z], [x + .149 * Math.cos(angle),top,z + .149 * Math.sin(angle)], .002, 5));
    }
    turn("gold", [[.008,1.699],[.015,top],[.012,1.718],[.006,1.721],[.011,1.731],[.009,1.738],[0,1.742]], 16);
    const pleats = 42;
    const cloth = new THREE.CylinderGeometry(.15, .19, top - bottom, pleats * 4, 1, true);
    const p = cloth.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const fold = 1 + .027 * Math.cos((i % (pleats * 4 + 1)) * Math.PI / 2);
      p.setXYZ(i, p.getX(i) * fold, p.getY(i), p.getZ(i) * fold);
    }
    cloth.computeVertexNormals();
    lp("floorShade", cloth.translate(x, (top + bottom) / 2, z));
    lp("floorShade", new THREE.SphereGeometry(.057, 16, 10).scale(1, 1.28, 1).translate(x, 1.524, z));
    for (const [r, y] of [[.19,bottom],[.15,top]]) {
      turn("gold", [[r-.006,y-.004],[r+.005,y-.004],[r+.006,y-.002],[r+.006,y+.003],
        [r+.004,y+.005],[r-.007,y+.005],[r-.007,y-.004]], 48);
    }
    addContactShadow(x, z, .46, .46, floorY + .001);

    // The track light heads get a thin brass ring each, so the rail matches the brass of the lamps.
    for (const x of [-1.2, 0.0, 1.2, 2.4]) lp("gold", new THREE.TorusGeometry(0.05, 0.004, 8, 22).rotateX(Math.PI / 2).rotateX(0.5).translate(x, ROOM.height - 0.16 - 0.07 * Math.cos(0.5), -0.4 - 0.07 * Math.sin(0.5)));
    build(lampCommon);
  }
  // ---------- light atmosphere (Paul, 2026-11-20, from a game still: "the lamps have volume and the dark has contrast") ----------
  // Cheap on purpose, no post-processing and no extra real lights: soft additive halos round the glowing lamps (Points), warm wall-wash glows round the sconces and a pool under the floor
  // lamp (one decal mesh), all driven by one number, live.glow, which only the "closing" mood raises for now. At zero their materials are not visible, so no mood but closing pays a draw call.
  const glowTexture = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.22, "rgba(255,255,255,0.55)"); gr.addColorStop(0.55, "rgba(255,255,255,0.14)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const haloMaterial = (size) => new THREE.PointsMaterial({ map: glowTexture, size, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2.2, 1.45, 0.8), toneMapped: false }); // above 1: additive light has to outshine what is behind it
  const haloBig = haloMaterial(1.5), haloSmall = haloMaterial(0.8);
  haloBig.visible = haloSmall.visible = false;
  const makeHalos = (points, material) => {
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3));
    const halos = new THREE.Points(geometry, material); halos.name = "lamp-halos"; halos.renderOrder = 3; halos.frustumCulled = false; halos.raycast = () => {}; return halos; // a halo is light: taps go through it
  };
  // The television's spill of cool light (the series mood): a cool halo just behind the screen, so it shows round the frame and not over the picture. It follows the screen's own level.
  const haloCool = haloMaterial(1.9); haloCool.color.setRGB(0.75, 1.1, 2.0); haloCool.visible = false;
  scene.add(makeHalos([[X1 - 0.03, 1.5, 0.45]], haloCool));
  const SET_HALOS = { // where the glowing lamps of each set hang (the centre of each cluster)
    bamboo: [[LX, 2.0, LZ], ...counterLights],
    rings: [[LX, 1.9, LZ], [-0.4, 2.28, -0.65], [0.8, 2.28, -0.65]],
  };
  const glowDecalMaterial = new THREE.MeshBasicMaterial({ map: glowTexture, color: new THREE.Color(1.7, 1.1, 0.6), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  glowDecalMaterial.visible = false;
  {
    // Two vertical washes on the right wall round the sconces (a lit cone up and down the wall) and a round pool on the floor under the standing lamp.
    const wash = (z) => new THREE.PlaneGeometry(1.0, 1.7).rotateY(-Math.PI / 2).translate(X1 - 0.006, 1.85, z);
    const pool = new THREE.PlaneGeometry(2.0, 2.0).rotateX(-Math.PI / 2).translate(-2.88, 0.006, 2.0);
    const decals = new THREE.Mesh(mergeGeometries([wash(-0.85), wash(1.3), pool]), glowDecalMaterial);
    decals.name = "light-glow-decals"; decals.renderOrder = 2; decals.castShadow = false; decals.receiveShadow = false; decals.raycast = () => {}; scene.add(decals);
  }
  // Soft evening warmth for the Lounge taupe wall and the two seating pools (closing / series, a hint in rain). No new real light: one clamped feathered
  // texture on four quads, 16 mm off the plaster and 14 mm above the rugs, so the planes stay clear of the wainscot cap, the Lounge frames, the television
  // and the cat nook. The older sconce washes sit 6 mm off the wall and are clipped by those frames; these sit on the open plaster above the pictures.
  const eveningGlowTexture = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    g.clearRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 3, 64, 64, 50); // alpha reaches 0 at radius 50, well inside the 64 px half-canvas, so every border stays empty
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.28, "rgba(255,255,255,0.48)"); gr.addColorStop(0.62, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  })();
  const eveningGlowMaterial = new THREE.MeshBasicMaterial({ map: eveningGlowTexture, color: new THREE.Color(1.22, 0.84, 0.46), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, side: THREE.DoubleSide });
  eveningGlowMaterial.visible = false;
  {
    const wallWash = (z) => new THREE.PlaneGeometry(0.78, 0.86).rotateY(-Math.PI / 2).translate(X1 - 0.016, 2.02, z); // above the Lounge prints (tops ~1.50) and clear of the oak cap (1.115)
    const loungePool = new THREE.PlaneGeometry(1.18, 1.36).rotateX(-Math.PI / 2).translate(2.32, 0.026, 1.38); // on the Lounge rug, in front of the banquette
    const windowPool = new THREE.PlaneGeometry(1.12, 1.12).rotateX(-Math.PI / 2).translate(-2.28, 0.028, 0.62); // window-seat rug; the standing-lamp pool stays at z 2.0, the cat at z 3.12
    const eveningGlow = new THREE.Mesh(mergeGeometries([wallWash(-0.85), wallWash(1.3), loungePool, windowPool]), eveningGlowMaterial);
    eveningGlow.name = "evening-warm-glow"; eveningGlow.renderOrder = 2; eveningGlow.castShadow = false; eveningGlow.receiveShadow = false; eveningGlow.raycast = () => {}; scene.add(eveningGlow);
  }
  // The mesh diet (2026-11-20): only the arrival lamp set is built at load; the other is built the first time it is chosen (`ensureLamp`, called by setLook). info() counts hidden meshes,
  // and the unused set was 3 meshes and about 4,500 vertices. The groups are in the scene from the start.
  let ensureLamp = () => {};
  {
    const buildLamp = {
      bamboo: () => { // Look "bamboo": the bamboo cloud over the window seat, two Taipei paper globes over the counter.
        const b = lampBuilder(); wovenWindowLamp(b.lp, lampSets.bamboo);
        counterGlobes(b.lp, lampSets.bamboo);
        b.build(lampSets.bamboo);
      },
      rings: () => { // Look "rings": a large paper-ring lamp over the window seat, two small bamboo clouds over the counter.
        const b = lampBuilder(); ringsLamp(b.lp, LX, LZ, 1.72, 1.45);
        bambooLamp(b.lp, -0.4, -0.65, 0.5, 0.26); bambooLamp(b.lp, 0.8, -0.65, 0.5, 0.26); b.build(lampSets.rings);
      },
    };
    const builtLamps = new Set();
    ensureLamp = (name) => { if (builtLamps.has(name) || !buildLamp[name]) return; builtLamps.add(name); buildLamp[name](); lampSets[name].add(makeHalos(SET_HALOS[name], haloBig)); };
    ensureLamp("bamboo");
  }
  scene.add(lampCommon, ...Object.values(lampSets)); for (const [name, set] of Object.entries(lampSets)) set.visible = name === "bamboo";
  lampCommon.add(makeHalos([[-2.88, 1.56, 2.0], [X1 - .08, 1.9, -.85], [X1 - .08, 1.9, 1.3]], haloSmall)); // the standing lamp's shade and the two sconces
  // A big flat TV on the right wall for series night (like Rooms 01 and 03): a thin black frame, a screen that only glows in the "series" mood, and a cool light that falls
  // on the wall and the floor. Its picture is a stand-in cinematic still (a night street) until Codex paints one.
  const tvTexture = (() => {
    const canvas = document.createElement("canvas"); canvas.width = 1024; canvas.height = 576;
    const g = canvas.getContext("2d");
    const sky = g.createLinearGradient(0, 0, 0, 576); sky.addColorStop(0, "#142a3d"); sky.addColorStop(0.55, "#2c5a6b"); sky.addColorStop(1, "#d98b4a"); g.fillStyle = sky; g.fillRect(0, 0, 1024, 576);
    let seed = 6; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = "#0e1822"; for (let i = 0; i < 16; i++) { const w = 40 + rnd() * 70, h = 120 + rnd() * 260; g.fillRect(i * 64 + rnd() * 20, 470 - h, w, h + 120); }
    for (let i = 0; i < 160; i++) { g.fillStyle = rnd() > 0.35 ? "rgba(255,206,120,.9)" : "rgba(150,220,235,.85)"; g.fillRect(rnd() * 1024, 250 + rnd() * 210, 4 + rnd() * 5, 6 + rnd() * 7); }
    const road = g.createLinearGradient(0, 470, 0, 576); road.addColorStop(0, "#35465a"); road.addColorStop(1, "#d98b4a"); g.fillStyle = road; g.fillRect(0, 470, 1024, 106);
    g.fillStyle = "rgba(255,225,170,.6)"; for (let i = 0; i < 9; i++) g.fillRect(470 + (i - 4) * 14 + i * 3, 478 + i * 10, 34 + i * 6, 3);
    g.fillStyle = "#03060a"; g.fillRect(0, 0, 1024, 54); g.fillRect(0, 522, 1024, 54); // letterbox bars
    const vignette = g.createRadialGradient(512, 288, 220, 512, 288, 620); vignette.addColorStop(0, "rgba(0,0,0,0)"); vignette.addColorStop(1, "rgba(0,0,0,.5)"); g.fillStyle = vignette; g.fillRect(0, 0, 1024, 576);
    const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const tvGlass = (() => { // what a switched-off screen shows: dark blue-black glass, a pale diagonal streak of window light and the faint shape of the window panes
    const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 288; const g = canvas.getContext("2d");
    const base = g.createLinearGradient(0, 0, 512, 288); base.addColorStop(0, "#1c2733"); base.addColorStop(0.5, "#0d141c"); base.addColorStop(1, "#060a10"); g.fillStyle = base; g.fillRect(0, 0, 512, 288);
    g.save(); g.translate(110, 0); g.rotate(0.35); const streak = g.createLinearGradient(0, 0, 150, 0); streak.addColorStop(0, "rgba(255,244,225,0)"); streak.addColorStop(0.5, "rgba(255,244,225,.20)"); streak.addColorStop(1, "rgba(255,244,225,0)"); g.fillStyle = streak; g.fillRect(0, -80, 150, 520); g.restore();
    g.strokeStyle = "rgba(210,225,240,.10)"; g.lineWidth = 3; g.strokeRect(300, 40, 170, 120); g.beginPath(); g.moveTo(385, 40); g.lineTo(385, 160); g.moveTo(300, 100); g.lineTo(470, 100); g.stroke();
    const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  materials.tvScreen = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tvGlass, roughness: 0.34, metalness: 0.1, emissive: 0xffffff, emissiveMap: tvTexture, emissiveIntensity: 0 });
  { const TV = { z0: -0.24, z1: 1.14, y0: 1.16, y1: 1.936 } /* 62 inch, centred under the clock, clear of both sconces */, TX = X1 - 0.05;
    const tvBox = ([x0, x1], [y0, y1], [z0, z1]) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    add("tv-frame", mergeGeometries([tvBox([TX, X1 - 0.005], [TV.y0 - 0.012, TV.y1 + 0.012], [TV.z0 - 0.012, TV.z1 + 0.012]), tvBox([TX + 0.005, X1 - 0.005], [TV.y0 - 0.075, TV.y0 - 0.04], [0.05, 0.85])]), materials.black, 0, 0, 0, { cast: false }); // the frame and the slim soundbar under it
    const screen = add("tv-screen", new THREE.PlaneGeometry(TV.z1 - TV.z0, TV.y1 - TV.y0), materials.tvScreen, TX - 0.002, (TV.y0 + TV.y1) / 2, (TV.z0 + TV.z1) / 2, { cast: false, receive: false });
    screen.rotation.y = -Math.PI / 2;
  }
  // Codex's three series-night stills (card 51 A), one chosen at random the first time series night is opened; until it loads the stand-in picture stays.
  const TV_STILLS = ["room04-tv-s1-rain-street.webp", "room04-tv-s2-rooftop.webp", "room04-tv-s3-window.webp"], tvStillCache = {};
  let tvStillIndex = Math.floor(Math.random() * 3);
  afterFirstFrame.push(() => applyTvStill()); // the screen shows its picture in every mood (dim by day), so the still loads with the other deferred art
  function applyTvStill(i = tvStillIndex) {
    tvStillIndex = ((i % 3) + 3) % 3; const file = TV_STILLS[tvStillIndex], index = tvStillIndex;
    const done = (t) => { if (tvStillIndex === index) { materials.tvScreen.emissiveMap = t; materials.tvScreen.needsUpdate = true; render(); } };
    if (tvStillCache[file]) { done(tvStillCache[file]); return; }
    textureLoader.load(artUrl(file), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAnisotropy; tvStillCache[file] = t; loadedArt.add(file); done(t); });
  }

  // ---------- the wall clock (Codex card 49): three designs, hands showing the real time ----------
  const clockSets = { tech: new THREE.Group(), classic: new THREE.Group(), wood: new THREE.Group() };
  // The mesh diet (2026-11-20): only the arrival clock is built at the start; the other two designs were 16 meshes and 17,000 vertices that no one saw unless they picked that look, yet info()
  // counts hidden meshes too. Each design is now built the first time it is chosen (`ensureClock`, called by setLook); the empty groups are in the scene from the start.
  let ensureClock = () => {};
  {
    const buildClock = {};
    const CK = { y: 2.3, z: 0.45, R: 0.225 }; // above the TV, 45 cm across
    const dialTexture = (file, then) => textureLoader.load(artUrl(file), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAnisotropy; loadedArt.add(file); then(t); render(); });
    const dialTech = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.62, emissive: 0xffffff, emissiveIntensity: 0.4 });
    const dialClassic = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    afterFirstFrame.push(() => {
      dialTexture("room04-clock-a-dial.webp", (t) => { dialTech.map = t; dialTech.emissiveMap = t; dialTech.needsUpdate = true; });
      dialTexture("room04-clock-b-dial.webp", (t) => { dialClassic.map = t; dialClassic.needsUpdate = true; });
    });
    const handBlack = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.5 }), handAmber = new THREE.MeshBasicMaterial({ color: 0xf0a63a }), handBlue = new THREE.MeshStandardMaterial({ color: 0x24324f, roughness: 0.4, metalness: 0.6 });
    const amberRing = new THREE.MeshBasicMaterial({ color: 0xf0a63a });
    const woodDial = (() => { // a plain cream dial with hour marks, for the oak clock
      const canvas = document.createElement("canvas"); canvas.width = 512; canvas.height = 512; const g = canvas.getContext("2d");
      g.fillStyle = "#f4ecdc"; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill(); g.fillStyle = "#2b2b2c";
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.save(); g.translate(256, 256); g.rotate(a); g.fillRect(-(i % 3 ? 3 : 6), -236, i % 3 ? 6 : 12, i % 3 ? 28 : 46); g.restore(); }
      const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 });
    })();
    // Local frame of every clock: the face looks along +z, the origin on the wall; the group is turned to face into the room from the right wall.
    const place = (group) => { group.position.set(X1 - 0.002, CK.y, CK.z); group.rotation.y = -Math.PI / 2; group.visible = false; scene.add(group); };
    const mesh = (group, geometry, material, z = 0, cast = true) => { const m = new THREE.Mesh(geometry, material); m.position.z += z; m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
    const disc = (r, depth) => new THREE.CylinderGeometry(r, r, depth, 56).rotateX(Math.PI / 2);
    const hands = (group, z, { hour, minute, second, wHour, wMin, mat, secMat }) => {
      for (const [kind, len, w, m, dz] of [["hour", hour, wHour, mat, 0], ["minute", minute, wMin, mat, 0.003], ["second", second, 0.0022, secMat ?? mat, 0.006]]) {
        const pivot = new THREE.Group(); pivot.position.z = z + dz; group.add(pivot);
        const geometry = new THREE.BoxGeometry(w, len, 0.003); geometry.translate(0, len / 2 - len * 0.14, 0);
        mesh(pivot, geometry, m, 0, false); clockHands.push({ pivot, kind });
      }
      mesh(group, new THREE.CylinderGeometry(0.011, 0.011, 0.012, 16).rotateX(Math.PI / 2), mat, z + 0.004, false);
    };
    // A: futuristic. A brushed steel drum 45 mm deep, a matte black dial with amber hour marks, a hairline amber ring and amber second hand.
    buildClock.tech = () => { const g = clockSets.tech; mesh(g, steelVertexTint(disc(CK.R, 0.045)), materials.steel, 0.0225);
      mesh(g, new THREE.CircleGeometry(CK.R - 0.01, 64), dialTech, 0.0461, false);
      mesh(g, new THREE.TorusGeometry(CK.R - 0.012, 0.0022, 8, 72), amberRing, 0.0463, false);
      hands(g, 0.048, { hour: 0.11, minute: 0.17, second: 0.19, wHour: 0.011, wMin: 0.007, mat: handAmber, secMat: handAmber }); };
    // B: classical. A brass case 70 mm deep with a beaded bezel, a convex glass dome, an ivory dial, blued-steel hands and a small finial on top.
    buildClock.classic = () => { const g = clockSets.classic; mesh(g, new THREE.CylinderGeometry(CK.R, CK.R, 0.07, 56, 1, true).rotateX(Math.PI / 2), materials.gold, 0.035); mesh(g, new THREE.CircleGeometry(CK.R, 56), materials.gold, 0.002, false);
      mesh(g, new THREE.TorusGeometry(CK.R - 0.004, 0.012, 10, 64), materials.gold, 0.07);
      { const studs = []; // 48 beads round the bezel and 8 bolts round the case, one mesh
        for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; studs.push(new THREE.SphereGeometry(0.0042, 8, 6).translate(Math.cos(a) * (CK.R - 0.022), Math.sin(a) * (CK.R - 0.022), 0.0735)); }
        for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; studs.push(new THREE.SphereGeometry(0.0075, 10, 8).translate(Math.cos(a) * CK.R, Math.sin(a) * CK.R, 0.035)); }
        mesh(g, mergeGeometries(studs.map((x) => (x.index ? x.toNonIndexed() : x))), materials.gold, 0, false); }
      mesh(g, new THREE.CircleGeometry(CK.R - 0.026, 64), dialClassic, 0.0605, false);
      hands(g, 0.063, { hour: 0.105, minute: 0.165, second: 0.18, wHour: 0.016, wMin: 0.01, mat: handBlue, secMat: handBlue });
      const dome = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2); dome.rotateX(Math.PI / 2); dome.scale(CK.R - 0.026, CK.R - 0.026, 0.04);
      mesh(g, dome, materials.glass, 0.066, false);
      mesh(g, new THREE.LatheGeometry([[0.0005, 0], [0.026, 0], [0.03, 0.006], [0.018, 0.014], [0.014, 0.03], [0.024, 0.04], [0.026, 0.056], [0.01, 0.074], [0.0005, 0.08]].map((p) => new THREE.Vector2(p[0], p[1])), 20), materials.gold, 0, false).position.set(0, CK.R + 0.004, 0.03);
    };
    // The round oak clock that was here before: an oak ring round a cream dial with plain black hands.
    buildClock.wood = () => { const g = clockSets.wood; mesh(g, new THREE.TorusGeometry(CK.R - 0.02, 0.022, 10, 48), materials.oak, 0.018);
      mesh(g, new THREE.CircleGeometry(CK.R - 0.02, 56), woodDial, 0.012, false);
      hands(g, 0.022, { hour: 0.1, minute: 0.15, second: 0.165, wHour: 0.009, wMin: 0.006, mat: handBlack, secMat: handBlack }); };
    for (const set of Object.values(clockSets)) place(set);
    const builtClocks = new Set();
    ensureClock = (name) => { if (builtClocks.has(name) || !buildClock[name]) return; builtClocks.add(name); buildClock[name](); };
    ensureClock(DEFAULT_LOOK.clock);
    for (const [name, set] of Object.entries(clockSets)) set.visible = name === DEFAULT_LOOK.clock;
  }
  const tvLight = new THREE.PointLight(0x9fc5ff, 0, 3.6, 2); tvLight.position.set(X1 - 0.8, 1.5, 0.45); scene.add(tvLight);
  const pendantLight = new THREE.PointLight(0xffc88a, 0, 2.6, 2);
  const centrePendant = (key) => {
    const [dx, dz, y] = windowLamps[0];
    if (key === "bamboo") pendantLight.position.set(LX + dx, y, LZ + dz);
    else pendantLight.position.set(LX, 1.7, LZ);
  };
  centrePendant(DEFAULT_LOOK.lamp);
  scene.add(pendantLight);
  // The floor lamp by the window seat really lights its corner after dark (Paul, 2026-11-16: the cat's corner went black at night while the shade glowed). A point light just under
  // the shade, aimed by its short range at the floor round the lamp, the basket and the bowls; it follows the shade's glow and is off by day. No draw call.
  const floorLampLight = new THREE.PointLight(0xffbf7a, 0, 2.4, 1.6); floorLampLight.position.set(floorLamp.x, 1.524, floorLamp.z); scene.add(floorLampLight);
  // The right-wall sconces really wash the lounge after dark (it was a black pit at closing time while their shades glowed): one warm light out from the wall between the two shades,
  // over the banquette and the green wainscot, following the shades' glow and off by day. No draw call, no geometry.
  // Paul 2026-12-15 (Lounge light): the light now stands 80 cm out from the wall (it was 38 cm) and 55 cm lower (1.05 m, it was 1.6 m), with a longer, softer reach (4 m, decay 1.6), so from the seats' side it rims the armchair and the poufs
  // from behind and lays a warm pool on the rug; a per-mood floor (`lounge`) keeps a small amount of it on in the afternoon. Still the one existing light: no new light, no shadow, no draw call.
  const sconceLight = new THREE.PointLight(0xffc27a, 0, 4.0, 1.6); sconceLight.position.set(X1 - 0.8, 1.05, 1.35); scene.add(sconceLight);
  // Counter props (Codex card 52 E), small and real-sized, along the customer side: a napkin dispenser, a glass sugar jar with tongs, a cream pitcher, a stir-stick holder,
  // and toward the left an open menu folder, a newspaper rack with a folded paper, a tiny succulent and a receipt spike.
  {
    const zc = c.z1 - 0.15, T = top;
    partShift = counterShift(0.05);
    // The matte dispenser sits on the counter, with a dark rim around the folded paper.
    const napkinX = 0.05, napkinTop = T + 0.08;
    part("black", roundedBox(0.14, 0.08, 0.09, 0.009, 0.003, 2).translate(napkinX, T + 0.04, zc), { tile: 1 });
    part("loungeDetail", colorize(new THREE.BoxGeometry(0.112, 0.0016, 0.056).translate(napkinX, napkinTop - 0.0002, zc), 0x191a18), { tile: 1 });
    const foldedPaper = new THREE.BoxGeometry(0.102, 0.005, 0.05, 1, 1, 4);
    const paperPoints = foldedPaper.attributes.position;
    for (let i = 0; i < paperPoints.count; i++) {
      const pullEdge = (paperPoints.getZ(i) + 0.025) / 0.05;
      const raisedCorner = (paperPoints.getX(i) + 0.051) / 0.102;
      paperPoints.setY(i, paperPoints.getY(i) + pullEdge ** 2 * (0.001 + 0.009 * raisedCorner));
    }
    foldedPaper.computeVertexNormals();
    part("paper", foldedPaper.translate(napkinX, napkinTop + 0.002, zc), { tile: 1 });
    // GrokBot 2026-12-14 round 2: the flat sheet on top becomes a tuft of napkins pulled up through the slot: three folded napkins standing out of the opening,
    // fanned a little, the front one folded over and bent toward the guest. They start inside the box, so nothing floats.
    {
      // each napkin is a folded sheet: a shallow V crease down the middle, a softly uneven top edge, and the front one folds over toward the guest
      const tuft = (dx, dz, w, hgt, lean, yaw, foldAt) => {
        const g = new THREE.BoxGeometry(w, hgt, 0.0016, 4, 3, 1);
        const pos = g.attributes.position;
        for (let k = 0; k < pos.count; k++) {
          const t = (pos.getY(k) + hgt / 2) / hgt, u = pos.getX(k) / (w / 2);
          pos.setZ(k, pos.getZ(k) + 0.0022 * (1 - Math.abs(u)) + lean * t * t * hgt + (t > foldAt ? (t - foldAt) * 0.9 * hgt * 0.55 : 0));
          if (t > 0.99) pos.setY(k, pos.getY(k) - 0.016 * Math.abs(u) - 0.002 * (0.5 + 0.5 * Math.cos(u * 6.0 + dx * 90)));
        }
        g.computeVertexNormals();
        g.rotateZ(yaw * 0.3).rotateY(yaw).translate(napkinX + dx, napkinTop + hgt / 2 - 0.012, zc + dz);
        part("paper", g, { tile: 1 });
      };
      tuft(-0.02, -0.006, 0.046, 0.046, -0.1, 0.06, 2);
      tuft(0.014, 0.0, 0.048, 0.058, 0.02, -0.05, 2);
      tuft(-0.002, 0.009, 0.044, 0.04, 0.25, 0.02, 0.55);
    }
    partShift = counterShift(0.22);
    // sugar jar: glass, a steel lid, six cubes and a pair of oak tongs
    // Paul 2026-11-17 (the record corner, close view): the jar's steel lid and knob had been left inside a comment on this line and were never built, so it was a bare black
    // cylinder. It is now a charcoal ceramic jar with softly rounded shoulders, a brass lid with a knob, two thin gold bands and a small ivory label (drawn below).
    part("loungeDetail", colorize(new THREE.LatheGeometry([[0.0005, 0], [0.040, 0], [0.045, 0.012], [0.046, 0.04], [0.046, 0.088], [0.043, 0.104], [0.0005, 0.106]].map((p) => new THREE.Vector2(p[0], p[1])), 28).translate(0.22, T, zc), 0x34424f), { tile: 1 });
    part("gold", new THREE.CylinderGeometry(0.0485, 0.0485, 0.014, 28).translate(0.22, T + 0.112, zc), { tile: 1 });
    part("gold", new THREE.SphereGeometry(0.0095, 10, 6).translate(0.22, T + 0.1285, zc), { tile: 1 });
    for (const [y, r] of [[0.016, 0.0455], [0.098, 0.0447]]) part("gold", new THREE.TorusGeometry(r, 0.0011, 6, 36).rotateX(Math.PI / 2).translate(0.22, T + y, zc), { tile: 1 });
    for (let i = 0; i < 6; i++) slab("paper", [0.22 - 0.028 + (i % 3) * 0.02, 0.22 - 0.012 + (i % 3) * 0.02], [T + 0.004 + Math.floor(i / 3) * 0.016, T + 0.018 + Math.floor(i / 3) * 0.016], [zc - 0.012, zc + 0.004], { tile: 1 });
    // Sugar tongs (Paul 2026-11-17: the plain oak strip beside the jar read as a stick): a small saucer with a gold line, and a pair of oak tongs lying on it, two arms
    // that meet at a brass hinge on the left and open to the right into small flat scoops.
    {
      const TX = 0.307, TZ = zc + 0.072;
      part("ceramic", new THREE.LatheGeometry([[0.0005, 0], [0.026, 0], [0.032, 0.004], [0.034, 0.007], [0.030, 0.0075], [0.0005, 0.0045]].map((p) => new THREE.Vector2(p[0], p[1])), 24).translate(TX, T, TZ), { tile: 1 });
      part("gold", new THREE.TorusGeometry(0.0335, 0.0008, 5, 28).rotateX(Math.PI / 2).translate(TX, T + 0.0072, TZ), { tile: 1 });
      for (const side of [-1, 1]) {
        part("oak", new THREE.BoxGeometry(0.058, 0.0035, 0.0055).rotateY(-side * 0.115).translate(TX, T + 0.0095, TZ + side * 0.00325), { tile: 0.5 });
        part("oak", new THREE.SphereGeometry(0.0065, 10, 6).scale(1, 0.35, 1.3).translate(TX + 0.029, T + 0.0095, TZ + side * 0.0068), { tile: 0.5 });
      }
      part("gold", new THREE.SphereGeometry(0.0035, 8, 6).translate(TX - 0.029, T + 0.0115, TZ), { tile: 1 });
    }
    partShift = counterShift(0.38);
    // cream pitcher
    part("ceramic", new THREE.LatheGeometry([[0.0005, 0], [0.028, 0], [0.036, 0.045], [0.03, 0.085], [0.034, 0.09], [0.0315, 0.0895], [0.0285, 0.084], [0.0005, 0.084]].map((p) => new THREE.Vector2(p[0], p[1])), 22).translate(0.38, T, zc), { tile: 1 });
    part("ceramic", new THREE.TorusGeometry(0.02, 0.0055, 8, 14, Math.PI).rotateZ(-Math.PI / 2).translate(0.418, T + 0.05, zc), { tile: 1 });
    part("gold", new THREE.TorusGeometry(0.0335, 0.0012, 6, 28).rotateX(Math.PI / 2).translate(0.38, T + 0.0905, zc), { tile: 1 }); // a gold line on the lip
    part("gold", new THREE.TorusGeometry(0.0285, 0.001, 6, 28).rotateX(Math.PI / 2).translate(0.38, T + 0.0035, zc), { tile: 1 }); // and one on the foot
    // Card H e (Paul 2026-11-18): the logo cup was capped flat at the lip; it is now open with a 2.5 mm wall and holds dark coffee 5 mm below the lip (0.6 mm over
    // the inner floor, 0.1 mm inside the inner wall), seen from the Record player view.
    part("coffee", new THREE.CircleGeometry(0.0284, 24).rotateX(-Math.PI / 2).translate(0.38, T + 0.0846, zc), { tile: 1 });
    // Two small labels drawn in code on canvases (no download), on cylinder segments just outside each wall, turned toward the visitor. The cream pitcher carries
    // "Shanghai Slowly Cafe", the same name as the cup in Room 03 (Paul: a nod between the rooms); the sugar jar an ivory label, "砂糖 SUGAR".
    {
      const labelMesh = (name, canvas, radiusTop, radiusBottom, height, x, y, z, facing, arc, opaque) => {
        const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 32, 1, true, facing - arc / 2, arc),
          new THREE.MeshStandardMaterial({ map: texture, transparent: !opaque, roughness: 0.6, depthWrite: opaque, polygonOffset: true, polygonOffsetFactor: -2 }));
        mesh.name = name; mesh.position.set(x, y, z); scene.add(mesh); return mesh;
      };
      const pitcherCanvas = document.createElement("canvas"); pitcherCanvas.width = 400; pitcherCanvas.height = 260;
      { const g = pitcherCanvas.getContext("2d"); g.clearRect(0, 0, 400, 260); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#3a2a1c";
        g.font = "italic 700 74px Georgia, 'Times New Roman', serif"; g.fillText("Shanghai", 200, 66); g.fillText("Slowly", 200, 140);
        g.font = "600 40px Georgia, 'Times New Roman', serif"; g.fillText("C A F E", 200, 205); g.fillStyle = "#b9893a"; g.fillRect(110, 232, 180, 4); }
      labelMesh("slowly-cream-pitcher-label", pitcherCanvas, 0.0318 + 0.0005, 0.0357 + 0.0005, 0.035, 0.38, T + 0.060, zc + counterShift(0.38), 0.45, 1.6, false);
      const jarCanvas = document.createElement("canvas"); jarCanvas.width = 256; jarCanvas.height = 164;
      { const g = jarCanvas.getContext("2d"); g.fillStyle = "#f3ead6"; g.fillRect(0, 0, 256, 164); g.strokeStyle = "#b9893a"; g.lineWidth = 6; g.strokeRect(8, 8, 240, 148);
        g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#2a2018"; g.font = "700 62px 'PingFang TC', 'Microsoft JhengHei', sans-serif"; g.fillText("砂糖", 128, 66);
        g.font = "600 36px Georgia, 'Times New Roman', serif"; g.fillText("S U G A R", 128, 124); }
      labelMesh("slowly-sugar-jar-label", jarCanvas, 0.0467, 0.0467, 0.036, 0.22, T + 0.058, zc + counterShift(0.22), 0.45, 1.2, true);
    }
    // Shift the folder 100 mm left along the curve to clear the vase.
    const folderX = -1.55;
    partShift = counterShift(folderX);
    const folderZ = zc + partShift;
    slab("cover", [folderX - 0.11, folderX + 0.11], [T, T + 0.006], [zc - 0.075, zc + 0.075]);
    for (const side of [-1, 1]) {
      const pageX = folderX + side * 0.0525;
      slab("paper", [pageX - 0.0475, pageX + 0.0475], [T + 0.006, T + 0.009], [zc - 0.068, zc + 0.068]);
      const page = new THREE.PlaneGeometry(0.094, 0.135).rotateX(-Math.PI / 2).translate(pageX, T + 0.00935, folderZ);
      decorDraw(side < 0 ? "cupSketch" : "pastrySketch", (g, x, y) => {
        g.translate(x, y);
        const ink = "#24514a", toast = "#c77a3c";
        g.fillStyle = "#fff4dd"; g.fillRect(0, 0, 112, 160);
        g.strokeStyle = toast; g.lineWidth = 1.5; g.strokeRect(5, 5, 102, 150);
        g.lineCap = "round"; g.lineWidth = 3;
        if (side < 0) {
          g.strokeStyle = ink;
          g.stroke(new Path2D("M72 53 C98 42 96 72 73 69 M26 82 Q56 90 88 82"));
          g.fillStyle = ink; g.fill(new Path2D("M29 49 H79 Q80 80 54 80 Q30 80 29 49"));
          g.strokeStyle = toast;
          g.stroke(new Path2D("M49 41 C57 34 41 29 51 21 M60 41 Q67 35 61 28"));
        } else {
          g.fillStyle = toast;
          g.fill(new Path2D("M16 74 Q17 56 24 54 Q22 41 36 40 Q38 31 46 33 Q56 24 66 33 Q77 31 79 41 Q91 42 89 55 Q96 61 96 74 L80 65 Q72 67 66 61 Q55 66 45 61 Q39 66 32 65 Z"));
          g.strokeStyle = "#fff1c7";
          g.stroke(new Path2D("M24 54 Q29 57 32 65 M36 40 Q42 48 45 61 M46 33 Q53 43 52 61 M66 33 Q60 43 60 61 M79 41 Q71 47 66 61 M89 55 L80 65"));
          g.strokeStyle = ink; g.stroke(new Path2D("M24 82 Q56 90 88 82"));
        }
        g.fillStyle = ink;
        for (const [i, width] of [49, 38, 43].entries()) {
          g.fillRect(17, 103 + i * 14, width, 3);
          g.fillRect(84, 103 + i * 14, 11, 3);
        }
      }, page);
    }
    partShift = counterShift(-1.9);
    // newspaper rack: a black wire frame with a folded newspaper, 200 x 90 x 130 mm
    for (const x of [-2.0, -1.8]) for (const dz of [-0.04, 0.04]) part("black", rodGeometry([x, T, zc + dz], [x, T + 0.12, zc + dz], 0.0028, 6), { tile: 1 });
    for (const dz of [-0.04, 0.04]) { part("black", rodGeometry([-2.0, T + 0.12, zc + dz], [-1.8, T + 0.12, zc + dz], 0.0028, 6), { tile: 1 }); part("black", rodGeometry([-2.0, T + 0.005, zc + dz], [-1.8, T + 0.005, zc + dz], 0.0028, 6), { tile: 1 }); }
    // Newsprint, not a white card: two folded sections, a masthead, a picture and columns of type (a blank pale sheet vanished against the marble).
    for (const [x0, x1, y1, z0, z1, tone] of [[-1.985, -1.815, 0.115, -0.012, 0.001, 0xb9ae96], [-1.982, -1.818, 0.108, 0.002, 0.012, 0xcfc4aa]])
      part("loungeDetail", colorize(new THREE.BoxGeometry(x1 - x0, y1 - 0.007, z1 - z0).translate((x0 + x1) / 2, T + 0.007 + (y1 - 0.007) / 2, zc + (z0 + z1) / 2), tone), { tile: 1 });
    const type = (x, y, w, h, tone = 0x5b554b) => part("loungeDetail", colorize(new THREE.PlaneGeometry(w, h).translate(x, T + y, zc + 0.0126), tone), { tile: 1 });
    type(-1.9, 0.0965, 0.112, 0.0085, 0x2f2c28); type(-1.9, 0.0885, 0.148, 0.0012); type(-1.938, 0.064, 0.066, 0.036, 0x7d7466);
    for (let i = 0; i < 6; i++) type(-1.862, 0.0805 - i * 0.0062, 0.066 - (i % 3) * 0.006, 0.0022);
    for (let i = 0; i < 2; i++) type(-1.9, 0.0385 - i * 0.0062, 0.144 - (i % 2) * 0.012, 0.0022);
    partShift = counterShift(-1.21);
    // Paul 2026-11-22: the little succulent stood inside the oak board (its pot was 3.7 cm wide at x -1.12, the board starts at -1.14). It moves 9 cm out to x -1.21, clear of the board and of the menu
    // folder, and is livelier: a glazed terracotta pot with a cream band, an echeveria rosette of three rings of pointed leaves (green going to teal, with rose tips and a pale bloom on the back of each) and a
    // short flower stalk with three coral bells.
    {
      const SX = -1.21, tint = new THREE.Color();
      part("terracotta", new THREE.LatheGeometry([[0.0005, 0], [0.026, 0], [0.034, 0.05], [0.038, 0.066], [0.0335, 0.07], [0.0005, 0.07]].map((q) => new THREE.Vector2(q[0], q[1])), 20).translate(SX, T, zc), { tile: 1 });
      part("loungeDetail", colorize(new THREE.CylinderGeometry(0.0388, 0.0364, 0.012, 20, 1, true).translate(SX, T + 0.052, zc), 0xe9dcc2), { tile: 1 });
      part("loungeDetail", colorize(new THREE.CylinderGeometry(0.0335, 0.0335, 0.002, 20).translate(SX, T + 0.0695, zc), 0x3b2a1c), { tile: 1 }); // soil
      for (const [n, rr, tilt, len, hue] of [[11, 0.020, 1.15, 0.030, 0x3f8a6a], [8, 0.013, 0.8, 0.027, 0x58a07a], [5, 0.006, 0.35, 0.022, 0x8cc08a]]) for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + (n % 2) * 0.3, leaf = new THREE.SphereGeometry(1, 8, 6).scale(0.0075, 0.0035, len);
        leaf.translate(0, 0, len); leaf.rotateX(-tilt).rotateY(a);
        const lp = leaf.attributes.position, cols = new Float32Array(lp.count * 3);
        for (let k = 0; k < lp.count; k++) { const along = Math.min(1, Math.max(0, (Math.hypot(lp.getX(k), lp.getZ(k)) - 0.0) / (len * 2))); tint.set(hue).lerp(new THREE.Color(0xd96a7a), Math.pow(along, 3) * 0.75).toArray(cols, k * 3); }
        leaf.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); leaf.deleteAttribute("uv");
        part("loungeDetail", leaf.translate(SX + Math.cos(a) * rr * 0.4, T + 0.072 + (3 - n / 4) * 0.0035, zc + Math.sin(a) * rr * 0.4), { tile: 1 });
      }
      part("loungeDetail", colorize(rodGeometry([SX + 0.004, T + 0.075, zc], [SX + 0.016, T + 0.15, zc + 0.006], 0.0016, 5), 0x6aa06a), { tile: 1 });
      for (const [bx2, by2, bz2] of [[0.016, 0.152, 0.006], [0.026, 0.139, 0.012], [0.007, 0.139, 0.0]]) part("loungeDetail", colorize(new THREE.SphereGeometry(0.0062, 8, 6).scale(1, 1.3, 1).translate(SX + bx2, T + by2, zc + bz2), 0xe86a55), { tile: 1 });
    }

    // Moved off x -0.90 (where the pin and slips pierced the middle cupping cup on the oak board) to beside the checkout terminal.
    partShift = 0;
    const spikeX = 1.09, spikeZ = -0.76;
    // receipt spike: a steel disc, a pin and a few white slips
    part("steel", new THREE.CylinderGeometry(0.03, 0.03, 0.008, 20).translate(spikeX, T + 0.004, spikeZ), { tile: 1 }); part("steel", new THREE.CylinderGeometry(0.0025, 0.0025, 0.12, 6).translate(spikeX, T + 0.068, spikeZ), { tile: 1 });
    for (let i = 0; i < 4; i++) slab("paper", [spikeX - 0.025, spikeX + 0.025], [T + 0.012 + i * 0.012, T + 0.0138 + i * 0.012], [spikeZ - 0.02 + (i % 2) * 0.006, spikeZ + 0.02 + (i % 2) * 0.006], { tile: 1 });
    registerSupport("bar-receipt-spike", "rest", { base: { x: spikeX, y: T, z: spikeZ, radius: 0.03 }, surface: { shape: "rect", x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, y: T } });

    // Paul 2026-12-27: authentic tapered V-gusset kraft paper takeaway bag ("Paul's" printed emblem) + two branded takeaway cups, positioned cleanly right of the WiFi card, payment pad & counter note, and left of the pastry case.
    {
      const bagX = 1.115, bagZ = -0.60, bagYaw = 0.10;
      const bwBot = 0.132, bwTop = 0.128, bdBot = 0.074, bdTop = 0.044, bh = 0.172;
      const bagPlace = (g) => g.rotateY(bagYaw).translate(bagX, T, bagZ);

      // Build a hollow, tapered kraft paper bag shell with pinched inward V-gusset side folds & subtle paper-crease vertex shading (reads as crisp folded paper, never a wooden block).
      const buildPaperBagShell = (inset = 0, yStart = 0.001, yEnd = bh, isInner = false) => {
        const rows = 5;
        const ringPts = (t) => {
          const w = (bwBot + (bwTop - bwBot) * t) / 2 - inset;
          const d = (bdBot + (bdTop - bdBot) * t) / 2 - inset;
          // Inward V-gusset crease on both left/right sides (deepest near mid-top).
          const gusset = (0.011 + 0.008 * t) * (isInner ? 0.85 : 1);
          // Subtle soft outward belly bulge on the front/back paper faces near lower third.
          const belly = Math.sin(t * Math.PI) * (1 - t * 0.45) * 0.0038;
          return [
            [-w, d + belly * 0.3], [0, d + belly], [w, d + belly * 0.3],
            [w - gusset, 0],
            [w, -d - belly * 0.3], [0, -d - belly], [-w, -d - belly * 0.3],
            [-w + gusset, 0],
          ];
        };
        const pos = [], cols = [], idx = [];
        const basePaper = new THREE.Color(isInner ? 0xc7b89c : 0xf6efe0);
        const foldShade = new THREE.Color(isInner ? 0x99896e : 0xd3c4aa);
        const bottomCrease = new THREE.Color(isInner ? 0x8e7e64 : 0xddd0b8);
        const tmp = new THREE.Color();
        const perRing = 8;
        for (let r = 0; r <= rows; r++) {
          const t = r / rows, y = yStart + t * (yEnd - yStart);
          const pts = ringPts(t);
          for (let k = 0; k < perRing; k++) {
            const [px, pz] = pts[k];
            pos.push(px, y, pz);
            // Darken the pinched V-gusset valleys (k = 3, 7) and crisp base fold so paper creases pop naturally.
            const isGusset = k === 3 || k === 7;
            if (isGusset) tmp.copy(foldShade);
            else tmp.copy(bottomCrease).lerp(basePaper, Math.min(1, 0.25 + t * 0.85));
            if (isInner) tmp.multiplyScalar(0.74 + 0.26 * t);
            cols.push(tmp.r, tmp.g, tmp.b);
          }
          if (r < rows) {
            for (let k = 0; k < perRing; k++) {
              const next = (k + 1) % perRing;
              const a = r * perRing + k, b = r * perRing + next;
              const c = (r + 1) * perRing + k, d = (r + 1) * perRing + next;
              if (isInner) idx.push(a, c, b, b, c, d);
              else idx.push(a, b, c, b, d, c);
            }
          }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
      };
      // Outer paper wall, inner hollow paper cavity, crisp paper floor, and thin folded top rim.
      part("loungeDetail", bagPlace(buildPaperBagShell(0, 0.0005, bh, false)), { tile: 1 });
      part("loungeDetail", bagPlace(buildPaperBagShell(0.0022, 0.012, bh, true)), { tile: 1 });
      part("loungeDetail", colorize(bagPlace(new THREE.PlaneGeometry(bwBot - 0.006, bdBot - 0.006).rotateX(-Math.PI / 2).translate(0, 0.014, 0)), 0xa8977c), { tile: 1 });
      // Thin folded paper top rim lip connecting outer & inner paper walls.
      for (const sz of [-1, 1]) {
        part("loungeDetail", colorize(bagPlace(new THREE.BoxGeometry(bwTop, 0.0028, 0.0032).translate(0, bh - 0.001, sz * (bdTop / 2 - 0.0012))), 0xfaf5ea), { tile: 1 });
      }
      // Subtle paper-glue reinforcement patches inside the upper rim where the handles attach.
      for (const sz of [-1, 1]) {
        part("loungeDetail", colorize(bagPlace(new THREE.BoxGeometry(0.068, 0.022, 0.0018).translate(0, bh - 0.016, sz * (bdTop / 2 - 0.0032))), 0xe5d8c0), { tile: 1 });
      }
      // Delicate twin twisted kraft-paper cord handles with a slight natural lean.
      for (const sz of [-1, 1]) {
        const hz = sz * (bdTop / 2 - 0.0035), leanZ = sz * 0.006;
        const hPts = [
          [-0.026, bh - 0.010, hz], [-0.028, bh + 0.026, hz + leanZ * 0.5], [-0.015, bh + 0.048, hz + leanZ],
          [0, bh + 0.053, hz + leanZ * 1.1], [0.015, bh + 0.048, hz + leanZ], [0.028, bh + 0.026, hz + leanZ * 0.5], [0.026, bh - 0.010, hz],
        ];
        part("loungeDetail", colorize(bagPlace(tubeGeometry(hPts, 0.0020, 14, 5)), 0xcab086), { tile: 1 });
      }
      // Boutique printed "Paul's" serif emblem flush along the upper-middle tapered front paper face (+z), cleanly visible above the two takeaway cups.
      const frontTilt = Math.atan2((bdBot - bdTop) / 2, bh);
      const emblemT = 0.58, emblemY = bh * emblemT;
      const emblemZ = (bdBot / 2 + (bdTop - bdBot) / 2 * emblemT) + 0.0036;
      {
        const logoCanvas = document.createElement("canvas"); logoCanvas.width = 256; logoCanvas.height = 144;
        const lg = logoCanvas.getContext("2d");
        lg.clearRect(0, 0, 256, 144);
        lg.strokeStyle = "#b08448"; lg.lineWidth = 3;
        lg.beginPath(); lg.moveTo(46, 26); lg.lineTo(210, 26); lg.moveTo(46, 118); lg.lineTo(210, 118); lg.stroke();
        lg.fillStyle = "#3a2216"; lg.textAlign = "center"; lg.textBaseline = "middle";
        lg.font = "italic 700 66px Georgia, 'Times New Roman', serif";
        lg.fillText("Paul's", 128, 66);
        lg.fillStyle = "#7b4e32"; lg.font = "600 17px Georgia, 'Times New Roman', serif";
        lg.fillText("SLOW CAFE", 128, 102);
        const logoTex = new THREE.CanvasTexture(logoCanvas);
        logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 8;
        const logoGeo = bagPlace(new THREE.PlaneGeometry(0.094, 0.053).rotateX(-frontTilt).translate(0, emblemY, emblemZ));
        const logoMesh = new THREE.Mesh(logoGeo, new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: 0.92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
        logoMesh.name = "bar-takeaway-bag-logo";
        scene.add(logoMesh);
      }
      addContactShadow(bagX, bagZ, bwBot + 0.045, bdBot + 0.045, T + 0.0006);
      registerSupport("bar-morning-takeaway-bag", "rest", { base: { x: bagX, y: T, z: bagZ, radius: 0.072 }, surface: { shape: "rect", x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, y: T } });

      // Two branded morning-rush takeaway cups placed cleanly in front of the bag (well clear of the WiFi card, payment pad, counter note, and pastry case).
      [
        [1.080, -0.445],
        [1.152, -0.460],
      ].forEach(([cx, cz], idx) => {
        const cupH = 0.092;
        part("paper", new THREE.CylinderGeometry(0.030, 0.022, cupH, 18).translate(cx, T + cupH / 2, cz), { tile: 1 });
        // Vermilion-red belly-band sleeve.
        part("loungeDetail", colorize(new THREE.CylinderGeometry(0.0285, 0.0254, 0.038, 18, 1, true).translate(cx, T + 0.048, cz), 0xc93822), { tile: 1 });
        // Minimal dark espresso bean mark on front of sleeve.
        part("loungeDetail", colorize(new THREE.SphereGeometry(0.0050, 8, 6).scale(0.75, 1.25, 0.45).translate(cx, T + 0.048, cz + 0.0268), 0x3b2216), { tile: 1 });
        // Crisp white snap-on dome lid.
        part("paper", new THREE.CylinderGeometry(0.0322, 0.0322, 0.007, 18).translate(cx, T + cupH + 0.003, cz), { tile: 1 });
        part("paper", new THREE.CylinderGeometry(0.0276, 0.0308, 0.009, 18).translate(cx, T + cupH + 0.0105, cz), { tile: 1 });
        addContactShadow(cx, cz, 0.066, 0.066, T + 0.0006);
        registerSupport(`bar-morning-takeaway-cup-${idx}`, "rest", { base: { x: cx, y: T, z: cz, radius: 0.024 }, surface: { shape: "rect", x0: c.x0, x1: c.x1, z0: c.z0, z1: c.z1, y: T } });
      });
    }
  }
  partShift = 0;

  // Card 54 A. Build the fixed lounge into the existing static material batches.
  {
    const boxPart = (key, w, h, d, x, y, z, r = 0.012) =>
      part(key, roundedBox(w, h, d, r, Math.min(r / 2, h / 4), 4).translate(x, y, z));
    const disc = (key, x, y, z, r, h, base = r) =>
      part(key, new THREE.CylinderGeometry(r, base, h, 32).translate(x, y, z));
    const detail = (g, color) => part("loungeDetail", colorize(g, color));
    const bx = 2.86, bz = 1.33; // Vintage oxblood leather 3-seater Chesterfield sofa (Paul 2026-12-27): rolled scrolled arms, deep diamond-tufted back, 3 plump seat cushions, turned walnut legs & brass nailhead trim.
    const floorY = loungeRug.y;
    const base = roundedBox(.56, .18, 1.94, .028, .012, 4).translate(bx - .03, .205, bz);
    base.computeBoundingBox();
    const deck = base.boundingBox;
    const underside = new THREE.Mesh(base, materials.loungeSeat);
    const up = new THREE.Raycaster();
    up.ray.direction.set(0, 1, 0);
    // 1. Four turned dark walnut bun/tapered feet with antique brass ferrules, seated on the Lounge rug (y = 0.012).
    const legProfile = [
      [0.001, 0.0], [0.022, 0.0], [0.024, 0.018], [0.021, 0.032],
      [0.033, 0.058], [0.035, 0.078], [0.028, 0.098], [0.034, 0.108],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    for (const [lx, lz, tag] of [
      [bx - 0.25, bz - 0.93, "fl"], [bx - 0.25, bz + 0.93, "fr"],
      // Keep the entire rear ferrule on the rug (its former centre was on the rug edge).
      [bx + .165, bz - .93, "bl"], [bx + .165, bz + .93, "br"],
    ]) {
      const foot = new THREE.LatheGeometry(legProfile, 14).translate(lx, floorY, lz);
      foot.computeBoundingBox();
      part("oakDeep", foot);
      part("gold", new THREE.CylinderGeometry(0.0235, 0.0225, 0.016, 12).translate(lx, floorY + 0.008, lz));
      const sole = foot.attributes.position;
      let clearance = Infinity;
      for (let i = 0; i < sole.count; i++) if (sole.getY(i) < floorY + .001) {
        clearance = Math.min(clearance, loungeRug.width / 2 - Math.abs(sole.getX(i) - loungeRug.x), loungeRug.depth / 2 - Math.abs(sole.getZ(i) - loungeRug.z));
      }
      let joint = Infinity;
      for (let i = 0; i < sole.count; i++) if (sole.getY(i) >= foot.boundingBox.max.y) {
        up.ray.origin.set(sole.getX(i), 0, sole.getZ(i));
        const hit = up.intersectObject(underside, false)[0];
        joint = Math.min(joint, hit ? sole.getY(i) - hit.point.y : -Infinity);
      }
      chesterfieldFit.feet.push({ tag, soleGapMm: (foot.boundingBox.min.y - floorY) * 1000,
        clearanceMm: clearance * 1000, embedMm: joint * 1000 });
      registerSupport(`lounge-chesterfield-leg-${tag}-ground`, "ground", { bottomY: foot.boundingBox.min.y, floorY, tolerance: 0.004 });
    }

    // Helper: shade a leather geometry with subtle vertical & crest pull-up highlights (keep indexed to preserve vertex budget).
    const shadeLeather = (geo, baseHex = 0xf2e4de, darkHex = 0x9b7268, liftY = 0.45) => {
      const pos = geo.attributes.position, nrm = geo.attributes.normal;
      const cBase = new THREE.Color(baseHex), cDark = new THREE.Color(darkHex), tmp = new THREE.Color();
      const cols = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const ny = nrm ? nrm.getY(i) : 0, nx = nrm ? nrm.getX(i) : 0;
        const y = pos.getY(i);
        const crest = Math.max(0, Math.min(1, 0.46 + ny * 0.28 + Math.max(0, -nx) * 0.14 + (y - liftY) * 0.25));
        tmp.copy(cDark).lerp(cBase, crest);
        cols[i * 3] = tmp.r; cols[i * 3 + 1] = tmp.g; cols[i * 3 + 2] = tmp.b;
      }
      geo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
      return geo;
    };

    // 2. Upholstered lower base frame & front apron rail (x: 2.55..3.11, y: 0.115..0.295, z: bz ± 0.97).
    part("loungeSeat", shadeLeather(base, 0xe8d5ce, 0x8f625a, 0.20));
    // Lower front leather trim rail + neat row of antique brass nailhead studs along the bottom apron edge.
    part("loungeSeat", shadeLeather(roundedBox(0.035, 0.042, 1.88, 0.012, 0.005, 3).translate(bx - 0.305, 0.138, bz), 0xdec4bc, 0x7a4e46, 0.14));
    for (let k = 0; k <= 24; k++) {
      const nz = bz - 0.90 + k * (1.80 / 24);
      part("gold", new THREE.SphereGeometry(0.0046, 6, 4).scale(0.55, 1, 1).translate(bx - 0.323, 0.136, nz));
    }
    // Front apron subtle button tufting (6 deep-set buttons along the lower front rail).
    for (let k = 0; k < 6; k++) {
      const bzBtn = bz - 0.72 + k * (1.44 / 5);
      detail(new THREE.SphereGeometry(0.009, 8, 5).scale(0.45, 1, 1).translate(bx - 0.312, 0.215, bzBtn), 0x420d09);
      detail(new THREE.TorusGeometry(0.011, 0.0018, 4, 10).rotateY(Math.PI / 2).translate(bx - 0.310, 0.215, bzBtn), 0x5d150f);
    }

    // 3. Outer solid leather back shell & rear walnut/leather finish (flush near east wall x ≈ 3.13).
    part("loungeSeat", shadeLeather(roundedBox(0.10, 0.56, 1.94, 0.032, 0.012, 4).translate(bx + 0.22, 0.495, bz), 0xd8c2ba, 0x7b524a, 0.50));

    // 4. Deep 3D diamond-tufted backrest cushion (sculpted vertex grid with genuine pinched diamond puffs & dark crease AO).
    {
      // Eight intervals per half diamond. Both diagonal folds and every button now
      // land on actual grid vertices (12.5 x 17.5 mm), including the two end tufts.
      const half = 8, nz = 17 * half + 4, ny = 22;
      const pos = [], cols = [], idx = [], buttons = [];
      const hide = new THREE.Color(0xffeee6), recess = new THREE.Color(0x854f43), dye = new THREE.Color();
      for (let iy = 0; iy <= ny; iy++) {
        const v = iy / ny, y = .515 + (iy - half) * .14 / half;
        const lean = (1 - v) * .025 + Math.sin(v * Math.PI) * .028;
        for (let iz = 0; iz <= nz; iz++) {
          const z = bz + (iz - nz / 2) * .10 / half;
          const u = (iz - nz / 2) / half, t = (iy - 2 * half) / half;
          const a = Math.abs(Math.sin((u + t) * Math.PI / 2));
          const b = Math.abs(Math.sin((u - t) * Math.PI / 2));
          const pinch = Math.exp(-5.2 * (a * a + b * b));
          const fold = Math.exp(-17 * Math.min(a, b) ** 2);
          const puff = (a * b) ** .65;
          const edge = THREE.MathUtils.smoothstep(Math.min(iz, nz - iz), 0, 5)
            * THREE.MathUtils.smoothstep(Math.min(iy, ny - iy), 0, 4);
          const x = bx + .135 - lean - edge * (.029 * puff - .017 * pinch - .006 * fold)
            + .055 * (1 - edge) * (1 - v);
          if ((iy === half || iy === 2 * half) && a < .001 && b < .001 && Math.abs(u) <= 8) buttons.push(pos.length / 3);
          pos.push(x, y, z);
          dye.copy(hide).lerp(recess, .58 * fold + .32 * pinch + .10 * (1 - puff));
          dye.multiplyScalar(.78 + .22 * edge);
          cols.push(dye.r, dye.g, dye.b);
          if (iy < ny && iz < nz) {
            const i = iy * (nz + 1) + iz, j = i + nz + 1;
            // Follow each valley with a diagonal edge instead of sawing across it.
            if ((Math.floor(u) + Math.floor(t)) % 2 === 0) idx.push(i, i + 1, j + 1, i, j + 1, j);
            else idx.push(i, i + 1, j, i + 1, j + 1, j);
          }
        }
      }
      const panel = new THREE.BufferGeometry();
      panel.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      panel.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
      panel.setIndex(idx); panel.computeVertexNormals();
      part("loungeSeat", panel);
      for (const index of buttons) {
        const { x, y, z } = new THREE.Vector3().fromBufferAttribute(panel.attributes.position, index);
        const button = new THREE.SphereGeometry(.011, 10, 6).scale(.72, 1, 1).translate(x - .005, y, z);
        button.computeBoundingBox();
        chesterfieldFit.buttons.push({ embedMm: (button.boundingBox.max.x - x) * 1000,
          revealMm: (x - button.boundingBox.min.x) * 1000 });
        part("loungeSeat", shadeLeather(button, 0xffe4d8, 0x92594d, y));
      }
    }

    // 5. Continuous rolled top backrest crest (sits at classic Chesterfield level y = 0.775, meeting both scrolled arms).
    part("loungeSeat", shadeLeather(
      new THREE.CylinderGeometry(0.088, 0.088, 1.94, 32).rotateX(Math.PI / 2).scale(1.12, 0.92, 1).translate(bx + 0.165, 0.768, bz),
      0xffeae2, 0x8f5b52, 0.74,
    ));

    // 6. Signature Chesterfield rolled scrolled arms (left & right ends, flaring outward at top y = 0.68..0.81).
    for (const side of [-1, 1]) {
      const armZ = bz + side * 0.955;
      // Lower arm pillar tapering outward as it rises into the scroll.
      const pillar = roundedBox(.58, .44, .165, .036, .014, 4).translate(bx - .02, .445, armZ - side * .02);
      pillar.computeBoundingBox();
      chesterfieldFit.armLimits.push(side < 0 ? pillar.boundingBox.max.z : pillar.boundingBox.min.z);
      part("loungeSeat", shadeLeather(pillar, 0xe8d4cc, 0x855850, .44));
      // Lush cylindrical scroll roll along the top of the arm, flaring slightly outward (total span z ≈ bz ± 1.095 -> 2.19 m).
      const rollZ = bz + side * 0.995, rollY = 0.722, rollR = 0.105;
      // Softly turned edge, a recessed seam and a slightly crowned end cap.
      // The profile runs from the rear to the front so the lathe normals face out.
      const scroll = [
        [.001, -.28], [.093, -.28], [.103, -.26], [rollR, -.15], [rollR, .27],
        [.103, .30], [.099, .307], [.101, .310], [.100, .313], [.096, .315],
        [.092, .319], [.073, .324], [.042, .328], [0, .329],
      ].map(([r, y]) => new THREE.Vector2(r, y));
      const arm = new THREE.LatheGeometry(scroll, 32).rotateZ(Math.PI / 2).scale(1, .94, 1.06).translate(bx, rollY, rollZ);
      part("loungeSeat", shadeLeather(arm, 0xfff0e8, 0x9e6358, .72));
      // Rounded corner bolster where the rolled arm meets the rolled backrest crest.
      part("loungeSeat", shadeLeather(
        new THREE.SphereGeometry(0.102, 14, 10).scale(1.05, 0.94, 1.05).translate(bx + 0.175, 0.745, bz + side * 0.98),
        0xffeae2, 0x8a564d, 0.74,
      ));
      // Brass nailhead studs tracing the front scroll curve and down the front arm stile.
      for (let i = 0; i <= 10; i++) {
        const a = -0.35 + (i / 10) * (Math.PI * 1.38);
        const sz = rollZ + side * Math.cos(a) * (rollR * 0.92);
        const sy = rollY + Math.sin(a) * (rollR * 0.84);
        part("gold", new THREE.SphereGeometry(0.0048, 6, 4).scale(0.55, 1, 1).translate(bx - .318, sy, sz));
      }
      for (let i = 0; i < 6; i++) {
        const sy = .268 + i * .068;
        part("gold", new THREE.SphereGeometry(0.0046, 6, 4).scale(0.55, 1, 1).translate(bx - .310, sy, armZ + side * .042));
      }
      // Subtle inner-arm tufting buttons (2 buttons facing inward into the seat).
      for (const ix of [bx - 0.12, bx + 0.04]) {
        detail(new THREE.SphereGeometry(0.009, 8, 5).scale(1, 1, 0.45).translate(ix, 0.56, armZ - side * .103), 0x430e0a);
      }
    }

    // 7. Three plump, tailored vintage leather seat cushions snugly framed between the rolled arms (x_front ≈ 2.525, clear of tables at 2.48).
    const seats = [];
    const addCushion = (width, height, depth, x, y, z, sag, tone) => {
      // Two integral cords with a dark needle groove either side. The lower
      // panel flattens against the deck while the upper hide keeps a shallow dish.
      const section = [
        [.18, .98, 1], [.40, .96, 1], [.64, .90, 1], [.83, .81, 1], [.93, .69, .97],
        [.976, .53, .92], [.989, .42, .64], [1, .39, .96], [1.004, .35, 1], [1, .31, .89],
        [.991, .28, .61], [.998, .08, .92], [.997, -.18, .86], [.989, -.41, .58],
        [1, -.45, .93], [1, -.50, .9], [.983, -.55, .62], [.958, -.69, .73],
        [.87, -.84, .65], [.69, -.94, .57], [.33, -.96, .56],
      ];
      const n = 48, pos = [], idx = [], values = [];
      const round = a => Math.sign(a) * Math.abs(a) ** .52;
      section.forEach(([r, level, value], j) => {
        for (let i = 0; i < n; i++) {
          const a = i * Math.PI * 2 / n, dx = round(Math.cos(a)), dz = round(Math.sin(a));
          const wrinkle = .0018 * Math.sin(a * 13 + z * 8) * Math.exp(-(((r - .86) / .12) ** 2));
          const dy = level * height / 2 + (j < 6 ? wrinkle - sag * Math.exp(-6 * r * r) : 0);
          pos.push(x + dx * width / 2 * r, y + dy, z + dz * depth / 2 * r);
          values.push(value * (1 - .23 * Math.max(0, dx) ** 6 * r));
          const k = j * n + i, next = j * n + (i + 1) % n;
          if (j) idx.push(k - n, next - n, k, next - n, next, k);
        }
      });
      const last = pos.length / 3 - n;
      for (let i = 1; i < n - 1; i++) idx.push(0, i + 1, i, last, last + i, last + i + 1);
      const pad = new THREE.BufferGeometry();
      pad.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      pad.setIndex(idx); pad.computeVertexNormals();
      shadeLeather(pad, tone, 0x9c7066, y);
      const color = pad.attributes.color;
      values.forEach((f, i) => color.setXYZ(i, f * color.getX(i), f * color.getY(i), f * color.getZ(i)));
      pad.computeBoundingBox();
      chesterfieldFit.seats.push({ gapMm: (pad.boundingBox.min.y - deck.max.y) * 1000 });
      seats.push(part("loungeSeat", pad));
    };
    [
      [-0.568, 0.552, 0.140, 0.505, 0.006, 0xfbe9e1],
      [0.000, 0.558, 0.136, 0.512, 0.008, 0xfff1ea],
      [0.568, 0.552, 0.140, 0.505, 0.007, 0xf6e2d9],
    ].forEach(([dz, w, h, d, sag, tone]) => addCushion(d, h, w, bx - 0.048, 0.358, bz + dz, sag, tone));

    // Room 02's kilim square and striped lumbar, cut for the shallower Chesterfield.
    // One atlas and the existing twill bump serve both. Keep the centre seat free.
    const cloth = document.createElement("canvas");
    cloth.width = 512; cloth.height = 256;
    const ctx = cloth.getContext("2d");
    ctx.fillStyle = "#994d49"; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 3) for (let x = 0; x < 256; x += 3) {
      const r = Math.abs(x % 128 - 64) + Math.abs(y % 128 - 64);
      const d = Math.min(r, 128 - r);
      const yarn = d < 8 ? "#e3b066" : d < 16 ? "#713738" : d < 20 ? "#edce98"
        : d > 28 && d < 35 ? "#ebbd83" : d > 46 && d < 50 ? "#bc7860" : null;
      if (yarn) { ctx.fillStyle = yarn; ctx.fillRect(x, y, 3, 3); }
    }
    ctx.fillStyle = "#ffda95"; ctx.fillRect(256, 0, 256, 256);
    for (const x of [294, 474]) {
      ctx.fillStyle = "#874240"; ctx.fillRect(x - 4, 0, 8, 256);
      for (const off of [-10, 9]) ctx.fillRect(x + off, 0, 2, 256);
      ctx.fillStyle = "#f2c77f";
      for (let y = 0; y < 256; y += 7) ctx.fillRect(x - 3, y, 6, 3);
    }
    for (let y = 0; y < 256; y += 2) {
      ctx.fillStyle = y % 6 ? "#38271c22" : "#fff6e43d"; ctx.fillRect(0, y, 512, 1);
    }
    const atlas = new THREE.CanvasTexture(cloth);
    atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 4;
    materials.loungePillow.map = atlas;
    materials.loungePillow.bumpScale = .18;

    const scatter = (side, width, height, thickness, cx, cy, dz, tilt) => {
      const lumbar = side > 0, cols = 16, rows = 14, stride = cols + 1, face = stride * (rows + 1);
      const pos = [], uv = [], colors = [], idx = [];
      for (const sign of [1, -1]) for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
        const u = 2 * i / cols - 1, v = 2 * j / rows - 1;
        const edge = Math.max(Math.abs(u), Math.abs(v)), tip = (u * v) ** 4;
        const tuck = Math.exp(-(((Math.abs(u) - .60 - .23 * v) / .12) ** 2)) * v ** 4
          + Math.exp(-(((v + .27 * u + .05) / .15) ** 2)) * u ** 6;
        const hollow = Math.exp(-(((u + .07) / .32) ** 2 + ((v + .78) / .30) ** 2));
        const fill = ((1 - u ** 4) * (1 - v ** 4)) ** .59;
        const across = width / 2 * u * (1 - .05 * (1 - v * v) - .028 * tip);
        const down = height / 2 * v * (1 - .055 * (1 - u * u) - .025 * tip) + .015 * hollow;
        const loft = thickness * fill * (1 + .10 * v - .33 * tuck - .31 * hollow);
        const x = cx - .036 * v - sign * (.002 + loft) + .003 * Math.sin(7 * u + side) * edge ** 3;
        const y = cy - down * Math.cos(tilt) - across * Math.sin(tilt);
        const z = bz + dz + across * Math.cos(tilt) - down * Math.sin(tilt);
        pos.push(x, y, z);
        uv.push((lumbar ? .75 : .25) + .24 * u, .5 - .48 * v);
        const shade = (1 - .30 * hollow - .36 * tuck - .22 * edge ** 6) * (1 - .41 * Math.max(0, v) ** 4);
        colors.push(shade, shade, shade);
        if (sign > 0 && i < cols && j < rows) {
          const a = j * stride + i, b = a + 1, c = a + stride, d = c + 1;
          idx.push(a, c, b, b, c, d, face + a, face + b, face + c, face + b, face + d, face + c);
        }
      }
      const hem = (a, b) => idx.push(a, face + a, b, b, face + a, face + b);
      for (let i = 0; i < cols; i++) { hem(i, i + 1); hem(face - i - 1, face - i - 2); }
      for (let i = 0; i < rows; i++) { hem((i + 1) * stride, i * stride); hem(i * stride + cols, (i + 1) * stride + cols); }
      // Settle the two hems on the outer pad before batching. Only the lower
      // strip is compressed, keeping the design registered on the front face.
      const pad = seats[lumbar ? 2 : 0], support = new THREE.Mesh(pad, materials.loungeSeat);
      const ray = new THREE.Raycaster();
      ray.ray.direction.set(0, -1, 0);
      for (const start of [face - stride, 2 * face - stride]) for (let i = start; i < start + stride; i++) {
        const k = i * 3;
        ray.ray.origin.set(pos[k], .5, pos[k + 2]);
        const hit = ray.intersectObject(support, false)[0];
        if (!hit) continue;
        const dy = THREE.MathUtils.clamp(hit.point.y - .004 - pos[k + 1], -.026, .015);
        pos[k + 1] += dy;
        pos[k + 1 - 3 * stride] += dy * .42;
      }
      const { position, color } = pad.attributes;
      for (let i = 0; i < position.count; i++) {
        const x = (position.getX(i) - cx + .05) / .085, z = (position.getZ(i) - bz - dz) / (width * .52);
        const f = 1 - .62 * Math.exp(-1.5 * (x * x + z ** 4));
        color.setXYZ(i, color.getX(i) * f, color.getY(i) * f, color.getZ(i) * f);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      g.setIndex(idx); g.computeVertexNormals();
      part("loungePillow", g).setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    };
    scatter(-1, .366, .36, .076, 2.854, .600, -.585, .082);
    scatter(1, .425, .245, .069, 2.858, .548, .553, -.053);

    const ax = 1.70, az = 2.50, aYaw = Math.PI + 0.32;
    const chairPart = (key, g) => part(key, place(g, ax, az, aYaw, 0.012));
    const CHAIR_WALNUT = 0x4e2f1e; // the frame and the legs: dark walnut, two clear steps below the leather, so every joint shows
    const armchairLegTips = [];
    const rotArmchair = (px, py, pz) => ({
      x: ax + px * Math.cos(aYaw) + pz * Math.sin(aYaw),
      y: py + 0.012,
      z: az - px * Math.sin(aYaw) + pz * Math.cos(aYaw),
    });
    for (const side of [-1, 1]) {
      for (const end of [-1, 1]) {
        const upper = [side * 0.265, 0.35, end * 0.241];
        const leg = chairPart("loungeDetail", colorize(rodGeometry([side * 0.304, 0.003, end * 0.287], upper, 0.025), CHAIR_WALNUT));
        leg.computeBoundingBox();
        const label = `lounge-armchair-leg-${side}-${end}`;
        armchairLegTips.push({ name: `${label}-seat`, tip: rotArmchair(upper[0], upper[1], upper[2]) });
        registerSupport(`${label}-ground`, "ground", { bottomY: leg.boundingBox.min.y, floorY: 0.012, tolerance: 0.006 });
        // Antique brass foot ferrule matching the Chesterfield legs.
        chairPart("gold", rodGeometry([side * 0.304, 0.004, end * 0.287], [side * 0.299, 0.044, end * 0.281], 0.0262));
      }
      chairPart("loungeDetail", colorize(tubeGeometry([[side * 0.31, 0.34, 0.23], [side * 0.343, 0.61, 0.22],
        [side * 0.343, 0.63, -0.05], [side * 0.31, 0.59, -0.27]], 0.029), CHAIR_WALNUT));
      // Padded leather arm rest pad with brass end studs along the top of the curved walnut arm.
      chairPart("loungeChair", shadeLeather(roundedBox(0.062, 0.028, 0.36, 0.014, 0.008, 4).translate(side * 0.343, 0.664, 0.04), 0xffe9d8, 0x9b6b4e, 0.64));
      for (const sz of [-0.11, 0.19]) chairPart("gold", new THREE.SphereGeometry(0.0055, 6, 4).scale(1, 0.6, 1).translate(side * 0.343, 0.678, sz));
    }
    const armchairSeat = chairPart("loungeDetail", colorize(roundedBox(0.66, 0.09, 0.61, 0.034, 0.012).translate(0, 0.315, 0), CHAIR_WALNUT));
    armchairSeat.computeBoundingBox();
    const armchairSupport = { shape: "rect", x0: armchairSeat.boundingBox.min.x, x1: armchairSeat.boundingBox.max.x,
      z0: armchairSeat.boundingBox.min.z, z1: armchairSeat.boundingBox.max.z, y: armchairSeat.boundingBox.min.y };
    for (const { name, tip } of armchairLegTips) registerSupport(name, "embed", { tip, surface: armchairSupport });
    // A slightly squared, flatter saddle cushion sits on the walnut frame. The warm, fine welt hugs its
    // own rounded perimeter, with a darker seam low on the edge rather than the sofa's three plump pads.
    const saddle = { w: 0.615, h: 0.106, d: 0.55, y: 0.382, z: 0.026, corner: 0.48 };
    chairPart("loungeChair", shadeLeather(cushionGeometry(saddle.w, saddle.h, saddle.d, 0.005, saddle.corner).translate(0, saddle.y, saddle.z), 0xffedda, 0xb18a67, saddle.y));
    const saddleWelt = (offset, radius, tone) => {
      const shrink = Math.sqrt(1 - (offset / (saddle.h / 2)) ** 2) ** saddle.corner;
      detail(place(cushionWeltGeometry(saddle.w * shrink, saddle.d * shrink, saddle.y + offset, 0, saddle.z, radius, saddle.corner), ax, az, aYaw, 0.012), tone);
    };
    saddleWelt(0.015, 0.0031, 0xb17c4c);
    saddleWelt(-0.023, 0.0026, 0x8f5b31);
    // Tailored leather backrest shell + sculpted 3D diamond-tufted front panel echoing the Chesterfield sofa.
    {
      const tilt = (g) => g.rotateX(-0.12).translate(0, 0.574, -0.264);
      chairPart("loungeChair", shadeLeather(tilt(roundedBox(0.615, 0.43, 0.102, 0.052, 0.026, 4)), 0xe8ccba, 0x84573c, 0.57));
      // Sculpted diamond-tufted leather front face (facing +z in local chair space).
      const nx = 22, ny = 14, xMin = -0.275, xMax = 0.275, yMin = -0.18, yMax = 0.18, zBase = 0.067;
      const chairButtons = [[-0.145, 0.068], [0, 0.068], [0.145, 0.068], [-0.072, -0.068], [0.072, -0.068]];
      const pos = [], uvs = [], cols = [], idx = [];
      const cHi = new THREE.Color(0xffedda), cMid = new THREE.Color(0xe1bd98), cCrease = new THREE.Color(0xb18c70), tmp = new THREE.Color();
      for (let iy = 0; iy <= ny; iy++) {
        const v = iy / ny, y = yMin + v * (yMax - yMin);
        for (let ix = 0; ix <= nx; ix++) {
          const u = ix / nx, x = xMin + u * (xMax - xMin);
          let minD = 99;
          for (const [bx0, by0] of chairButtons) {
            const d = Math.hypot((x - bx0) / 0.088, (y - by0) / 0.082);
            if (d < minD) minD = d;
          }
          const pinch = Math.exp(-minD * minD * 4.1);
          const puff = Math.sin(Math.min(1, minD / 0.95) * Math.PI * 0.5) * 0.019;
          const mask = Math.min(1, Math.min(x - xMin, xMax - x) / 0.055) * Math.min(1, Math.min(y - yMin, yMax - y) / 0.05);
          // Tuck the panel edge behind the shell but keep even the deepest button well just in front of it.
          const z = 0.048 + (zBase - 0.048 + puff - pinch * 0.013) * mask;
          pos.push(x, y, z);
          uvs.push(u * 1.2, v * 0.9);
          const ao = Math.max(0, Math.min(1, (1 - pinch * 0.58) * (0.78 + 0.22 * Math.min(1, minD / 0.85))));
          if (ao < 0.5) tmp.copy(cCrease).lerp(cMid, ao * 2);
          else tmp.copy(cMid).lerp(cHi, (ao - 0.5) * 2);
          cols.push(tmp.r, tmp.g, tmp.b);
          if (iy < ny && ix < nx) {
            const a = iy * (nx + 1) + ix, b = a + 1, c = a + nx + 1, d = c + 1;
            idx.push(a, b, c, b, d, c);
          }
        }
      }
      const cTuft = new THREE.BufferGeometry();
      cTuft.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      cTuft.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      cTuft.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
      cTuft.setIndex(idx);
      cTuft.computeVertexNormals();
      chairPart("loungeChair", tilt(cTuft));
      // Deep-set dark cognac leather buttons nested in the 5 diamond dimples.
      for (const [bx0, by0] of chairButtons) {
        chairPart("loungeDetail", colorize(tilt(new THREE.SphereGeometry(0.010, 8, 5).scale(1, 1, 0.45).translate(bx0, by0, zBase - 0.013)), 0x85512f));
        chairPart("loungeDetail", colorize(tilt(new THREE.TorusGeometry(0.0115, 0.0017, 4, 10).translate(bx0, by0, zBase - 0.012)), 0xa16a3d));
      }
      // Clean dark-walnut horizontal rear trim rail + subtle antique brass studs so the chair looks bespoke from behind too.
      chairPart("loungeDetail", colorize(tilt(roundedBox(0.54, 0.042, 0.018, 0.008, 0.004, 3).translate(0, 0.145, -0.056)), CHAIR_WALNUT));
      chairPart("loungeDetail", colorize(tilt(roundedBox(0.54, 0.042, 0.018, 0.008, 0.004, 3).translate(0, -0.145, -0.056)), CHAIR_WALNUT));
      for (let k = -4; k <= 4; k++) {
        chairPart("gold", tilt(new THREE.SphereGeometry(0.0042, 6, 4).scale(1, 1, 0.55).translate(k * 0.06, 0.145, -0.066)));
      }
    }
    addContactShadow(bx + 0.02, bz, 0.72, 2.26, 0.0135);
    addContactShadow(ax, az, 0.74, 0.72, 0.0135);

    // Soft pleats fade into an inset seam under the rounded seat. Both colours share the Lounge detail batch.
    const poufProfile = [
      [0, 0.045, 0, 0.83], [0.177, 0.045, 0, 0.82], [0.210, 0.071, 0.002, 0.90],
      [0.225, 0.123, 0.0075, 0.95], [0.224, 0.274, 0.0075, 1], [0.217, 0.303, 0.003, 0.95],
      [0.212, 0.309, 0, 0.68], [0.218, 0.316, 0, 0.96], [0.213, 0.336, 0, 1.03],
      [0.187, 0.350, 0, 1.06], [0.126, 0.353, 0, 1.04], [0, 0.354, 0, 1.0],
    ];
    const poufSegments = 72;
    // Paul 2026-11-22: the cold blue-grey pouf fought the walnut and oxblood around it, so it takes a warm oxblood that
    // ties to the banquette; the mustard one stays as the accent.
    // The second pouf is a little lower and narrower than the first (Paul 2026-12-15: two identical drums read as a set of props); sr and sy scale its radius and height.
    for (const [pz, tag, color, sr, sy] of [[1.52, "", 0xa58d63, 1, 1], [0.80, "-2", 0x81584f, 0.96, 0.9]]) {
      const px = 1.61;
      const footstoolBase = disc("oakDeep", px, 0.035, pz, 0.177, 0.046);
      footstoolBase.computeBoundingBox();
      registerSupport(`lounge-footstool${tag}-plinth-ground`, "ground", { bottomY: footstoolBase.boundingBox.min.y, floorY: 0.012, tolerance: 0.006 });
      const cover = new THREE.LatheGeometry(poufProfile.map(([r, y]) => new THREE.Vector2(r, y + 0.012)), poufSegments);
      const positions = cover.attributes.position;
      const colors = new Float32Array(positions.count * 3);
      const fabric = new THREE.Color(color);
      for (let slice = 0; slice <= poufSegments; slice++) {
        const angle = (slice % poufSegments) * Math.PI * 2 / poufSegments;
        const fold = (1 - Math.cos(18 * angle)) * 0.5;
        for (const [row, [radius, , depth, shade]] of poufProfile.entries()) {
          const i = slice * poufProfile.length + row;
          const r = radius - depth * fold;
          positions.setX(i, r * Math.sin(angle)); positions.setZ(i, r * Math.cos(angle));
          const tone = shade * (1 - depth * 18 * fold + Math.min(1, radius * 8) * 0.022 * Math.sin(angle * 7 + row * 0.5));
          colors.set([fabric.r * tone, fabric.g * tone, fabric.b * tone], i * 3);
        }
      }
      cover.computeVertexNormals();
      // Share the normals at the LatheGeometry wrap so the cloth has no artificial vertical seam.
      const normals = cover.attributes.normal, wrapNormal = new THREE.Vector3(), otherNormal = new THREE.Vector3();
      for (let row = 0; row < poufProfile.length; row++) {
        const last = poufSegments * poufProfile.length + row;
        wrapNormal.fromBufferAttribute(normals, row).add(otherNormal.fromBufferAttribute(normals, last)).normalize();
        normals.setXYZ(row, wrapNormal.x, wrapNormal.y, wrapNormal.z);
        normals.setXYZ(last, wrapNormal.x, wrapNormal.y, wrapNormal.z);
      }
      cover.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      cover.scale(sr, sy, sr);
      part("loungePouf", cover.translate(px, 0, pz));
      // Paul 2026-11-22: a deep-set button in the middle of the top with a ring of pull where the cloth gathers into it, a shade darker than the cover.
      { const dark = new THREE.Color(color).multiplyScalar(0.5);
        detail(new THREE.SphereGeometry(0.016, 14, 8).scale(1, 0.55, 1).translate(px, 0.365 * sy, pz), dark.getHex());
        detail(new THREE.TorusGeometry(0.026, 0.0028, 6, 20).rotateX(Math.PI / 2).translate(px, 0.362 * sy, pz), new THREE.Color(color).multiplyScalar(0.72).getHex()); }
      addContactShadow(px, pz, 0.52, 0.52, 0.0135);
    }
    // The commuter stands between the last two bar stools, as if its owner sat down at the counter: off the rug and out of the middle of the Lounge view.
    {
      const bag = createRadarBackpack({ height: .46 });
      bag.name = "lounge-backpack";
      bag.rotation.y = -1.21;
      bag.position.set(0.853, floorY, 0.25);
      const nylon = bag.getObjectByName("radar-commuter").material;
      nylon.envMap = reflectionEnv; nylon.envMapIntensity = .36;
      scene.add(bag);
      const bounds = new THREE.Box3().setFromObject(bag, true);
      const gapTo = (z, radius) => (bounds.distanceToPoint(new THREE.Vector3(1.61, bounds.min.y, z)) - radius) * 1000;
      const rugGap = (loungeRug.x - loungeRug.width / 2) - bounds.max.x;
      loungeBackpackFit = { floorGapMm: (bounds.min.y - floorY) * 1000, gapToPoufMm: gapTo(1.52, .234),
        gapToPouf2Mm: gapTo(.80, .225), gapToDockMm: (bounds.distanceToPoint(new THREE.Vector3(1.15, bounds.min.y, .72)) - .165) * 1000, gapToStoolMm: Math.min(...[[0.44, 0.19], [1.26, 0.20]].map(([x, z]) => bounds.distanceToPoint(new THREE.Vector3(x, bounds.min.y, z)) - 0.215)) * 1000, onRug: rugGap <= 0, rugGapMm: rugGap * 1000, colour: bag.userData.colour };
      addContactShadow(bag.position.x, bag.position.z, .46, .58, floorY + .001);
      addContactShadow(bag.position.x - .018, bag.position.z, .32, .54, floorY + .0015);
      registerSupport("radar-commuter-on-floor", "ground", { bottomY: bounds.min.y, floorY });
    }

    const tx = 2.17;
    for (const [z, surface] of [[0.70, "stone"], [1.80, "oak"]]) { // Paul 2026-11-21: the two small tables move apart (towards the ends of the longer banquette) and grow from 55 to 62 cm across
      if (surface === "oak") {
        // Cool smoked-sage finish separates the small table from the terracotta upholstery while keeping the room's quiet wood-and-stone palette.
        part("loungeDetail", colorize(new THREE.CylinderGeometry(0.31, 0.30, 0.038, 32).translate(tx, 0.431, z), 0x6f7b75));
        // A hairline brass inlay follows the upper edge and makes the slim top read as a finished object.
        part("gold", new THREE.TorusGeometry(0.307, 0.0018, 4, 32).rotateX(Math.PI / 2).translate(tx, 0.445, z), { tile: 1 });
      } else {
        disc(surface, tx, 0.431, z, 0.31, 0.038, 0.30);
        // Matching brushed-brass edge inlay & pedestal brass collar rings tie the marble table to the Chesterfield & smoked-sage table.
        part("gold", new THREE.TorusGeometry(0.308, 0.0020, 4, 28).rotateX(Math.PI / 2).translate(tx, 0.446, z), { tile: 1 });
      }
      if (surface === "stone") {
        const tableBase = disc("oakDeep", tx, 0.022, z, 0.183, 0.022);
        tableBase.computeBoundingBox(); registerSupport("lounge-stone-table-base-ground", "ground", { bottomY: tableBase.boundingBox.min.y, floorY: 0.012, tolerance: 0.006 });
        registerSupport("lounge-stone-table-column-top", "embed", { tip: { x: tx, y: 0.218 + 0.401 / 2, z },
          surface: { shape: "circle", x: tx, z, radius: 0.30, y: 0.431 - 0.038 / 2 } });
        disc("oak", tx, 0.218, z, 0.082, 0.401, 0.106);
        part("gold", new THREE.TorusGeometry(0.109, 0.0045, 4, 24).rotateX(Math.PI / 2).translate(tx, 0.036, z), { tile: 1 });
        part("gold", new THREE.TorusGeometry(0.085, 0.0040, 4, 24).rotateX(Math.PI / 2).translate(tx, 0.409, z), { tile: 1 });
        for (let i = 0; i < 16; i++) {
          const a = i * Math.PI / 8;
          part("oakDeep", rodGeometry([tx + 0.107 * Math.cos(a), 0.037, z + 0.107 * Math.sin(a)],
            [tx + 0.083 * Math.cos(a), 0.414, z + 0.083 * Math.sin(a)], 0.004, 5));
        }
      } else {
        for (let i = 0; i < 3; i++) {
          const a = i * Math.PI * 2 / 3;
          registerSupport(`lounge-oak-table-leg-${i}-top`, "embed", { tip: { x: tx + 0.108 * Math.cos(a), y: 0.418, z: z + 0.108 * Math.sin(a) },
            surface: { shape: "circle", x: tx, z, radius: 0.30, y: 0.431 - 0.038 / 2 } });
          const tableLeg = part("oakDeep", rodGeometry([tx + 0.19 * Math.cos(a), 0.012, z + 0.19 * Math.sin(a)],
            [tx + 0.108 * Math.cos(a), 0.418, z + 0.108 * Math.sin(a)], 0.022));
          tableLeg.computeBoundingBox(); registerSupport(`lounge-oak-table-leg-${i}-ground`, "ground", { bottomY: tableLeg.boundingBox.min.y, floorY: 0.012, tolerance: 0.006 });
          // Antique-brass foot ferrule echoing the Chesterfield sofa and cognac leather club chair.
          part("gold", rodGeometry([tx + 0.19 * Math.cos(a), 0.013, z + 0.19 * Math.sin(a)],
            [tx + 0.181 * Math.cos(a), 0.056, z + 0.181 * Math.sin(a)], 0.0232, 8));
        }
      }
      // Different things on the two tables (Paul: two identical sets look fake). Marble table: a tablet turned a little and a card holder. Oak table: a closed notebook with a
      // pen across it, a smaller phone, and a latte on the other side.
      const yawBox = (key, w, h, d, x, y, zz, yaw, r = 0.012) => part(key, roundedBox(w, h, d, r, Math.min(r / 2, h / 4), 4).rotateY(yaw).translate(x, y, zz));
      // Paul 2026-11-22: one more small thing on each table, each different: a cream bud vase with three ranunculus on the
      // marble table, a stoneware sugar pot with an oak lid on the dark table.
      // Paul 2026-11-23: the bud vase's three stems left through the neck's glass (a straight rod from the body to a bloom
      // 17 cm up crosses the 9.5 mm neck). It is fixed, not hidden: each stem now rises inside the neck, clears the rim, and
      // only then leans to its bloom — and it moved to the dark table against the main wall, where the light is warmer and
      // the vase reads best. Its old place on the marble table takes a Room 03 stoneware canister instead.
      const budVase = (vx, vz) => {
        const base = 0.45;
        detail(new THREE.LatheGeometry([[0, 0], [0.022, 0], [0.028, 0.012], [0.03, 0.035], [0.018, 0.062], [0.011, 0.075], [0.013, 0.082], [0.0095, 0.082], [0.0095, 0.07], [0, 0.07]].map(([r, y]) => new THREE.Vector2(r, y)), 20).translate(vx, base, vz), 0xeae0cc);
        for (const [dx, dz, h, tilt, bloom] of [[0.0, 0.0, 0.17, 0, 0xf2d9d0], [0.018, 0.006, 0.145, 0.32, 0xe9b9a8], [-0.016, -0.008, 0.15, -0.3, 0xf6e7c8]]) {
          const rootX = vx + dx * 0.4, rootZ = vz + dz * 0.4;            // inside the bulging body
          const mouthX = vx + dx * 0.16, mouthZ = vz + dz * 0.16;        // inside the 9.5 mm neck
          const rimX = mouthX + Math.sin(tilt) * 0.012, rimZ = mouthZ;   // just over the 82 mm rim
          const tip = [vx + dx * 1.6 + Math.sin(tilt) * 0.03, base + h, vz + dz * 1.6];
          detail(rodGeometry([rootX, base + 0.012, rootZ], [mouthX, base + 0.078, mouthZ], 0.0022, 5), 0x5f7d3f);
          detail(rodGeometry([mouthX, base + 0.078, mouthZ], [rimX, base + 0.092, rimZ], 0.0022, 5), 0x5f7d3f);
          detail(rodGeometry([rimX, base + 0.092, rimZ], [tip[0], tip[1], tip[2]], 0.0022, 5), 0x5f7d3f);
          detail(new THREE.SphereGeometry(0.016, 12, 8).scale(1, 0.8, 1).translate(tip[0], tip[1] + 0.008, tip[2]), bloom);
          detail(new THREE.SphereGeometry(0.0055, 8, 6).translate(tip[0], tip[1] + 0.016, tip[2]), 0xd8a35a);
        }
      };
      if (surface === "stone") {
        // Room 03's stoneware canister, standing where the bud vase used to be: a glazed cylinder, a lid and a knob.
        const cx = tx + 0.14, cz = z - 0.14;
        detail(new THREE.LatheGeometry([[0, 0], [0.036, 0], [0.042, 0.008], [0.044, 0.052], [0.041, 0.06], [0, 0.056]].map(([r, y]) => new THREE.Vector2(r, y)), 22).translate(cx, 0.45, cz), 0x8f9d86);
        detail(new THREE.LatheGeometry([[0, 0.056], [0.03, 0.056], [0.026, 0.064], [0.011, 0.07], [0, 0.072]].map(([r, y]) => new THREE.Vector2(r, y)), 22).translate(cx, 0.45, cz), 0xc9a45a);
        detail(new THREE.SphereGeometry(0.0068, 8, 6).translate(cx, 0.45 + 0.078, cz), 0xb98a52);
        registerSupport("lounge-stone-table-canister", "rest", { base: { x: cx, y: 0.45, z: cz, radius: 0.044 }, surface: { shape: "circle", x: tx, y: 0.45, z, radius: 0.31 } });
      } else {
        const sx = tx + 0.19, sz = z - 0.17;
        detail(new THREE.LatheGeometry([[0, 0], [0.03, 0], [0.036, 0.008], [0.036, 0.045], [0.032, 0.05], [0, 0.05]].map(([r, y]) => new THREE.Vector2(r, y)), 22).translate(sx, 0.45, sz), 0xd9c9a8);
        detail(new THREE.LatheGeometry([[0, 0.05], [0.034, 0.05], [0.03, 0.058], [0.012, 0.064], [0, 0.066]].map(([r, y]) => new THREE.Vector2(r, y)), 22).translate(sx, 0.45, sz), 0xb98a52);
        detail(new THREE.SphereGeometry(0.0065, 8, 6).translate(sx, 0.45 + 0.07, sz), 0xc9a45a);
        registerSupport("lounge-oak-table-sugar-pot", "rest", { base: { x: sx, y: 0.45, z: sz, radius: 0.037 }, surface: { shape: "circle", x: tx, y: 0.45, z, radius: 0.31 } });
      }
      if (surface === "stone") {
        ceramicCup({ x: tx + 0.145, y: 0.45, z: z + 0.062, scale: 1.05, coffee: true });
        // The latte heart (Card H f) moved here from the record corner (Paul 2026-11-18): the atlas's latte half on this cup's coffee, 0.9 mm over the surface and
        // inside the crema ring; the atlas mesh takes it as its second piece, so it stays one mesh.
        if (atlasRef.mesh) {
          const s = 1.05, cupSurface = 0.45 + 0.009 * s + 0.047 * s;
          const latte = atlasRef.half(new THREE.CircleGeometry(0.0262 * s, 28).rotateX(-Math.PI / 2), 0.5).translate(tx + 0.145, cupSurface + 0.0009 * s, z + 0.062 + partShift);
          const merged = mergeGeometries([atlasRef.scan, latte]); atlasRef.mesh.geometry = merged;
        }
        yawBox("black", 0.155, 0.013, 0.235, tx - 0.064, 0.4565, z - 0.056, 0.32);
        tabletRef.at = { x: tx - 0.064, top: 0.4565 + 0.0065, z: z - 0.056, yaw: 0.32, tableTop: 0.45 };
        yawBox("oakDeep", 0.098, 0.012, 0.068, tx - 0.04, 0.456, z + 0.131, -0.18);
        yawBox("paper", 0.091, 0.008, 0.062, tx - 0.04, 0.462, z + 0.131, -0.18);
        // Brass-footed amber votive candle holder on the marble table (between tablet and stoneware canister).
        {
          const vx = tx + 0.02, vz = z - 0.20;
          part("gold", new THREE.CylinderGeometry(0.030, 0.032, 0.008, 12).translate(vx, 0.454, vz), { tile: 1 });
          detail(new THREE.CylinderGeometry(0.026, 0.022, 0.052, 12, 1, true).translate(vx, 0.484, vz), 0xb86e2b);
          detail(new THREE.CylinderGeometry(0.021, 0.020, 0.036, 10).translate(vx, 0.476, vz), 0xf6ebd2);
          detail(new THREE.CylinderGeometry(0.0014, 0.0014, 0.009, 4).translate(vx, 0.498, vz), 0x2b2018);
          part("gold", new THREE.TorusGeometry(0.026, 0.0014, 4, 12).rotateX(Math.PI / 2).translate(vx, 0.510, vz), { tile: 1 });
          registerSupport("lounge-stone-table-votive", "rest", { base: { x: vx, y: 0.45, z: vz, radius: 0.032 }, surface: { shape: "circle", x: tx, y: 0.45, z, radius: 0.31 } });
        }
      } else {
        ceramicCup({ x: tx - 0.135, y: 0.45, z: z - 0.1, scale: 1.05, coffee: true, latte: true });
        const bookX = tx + 0.06, bookZ = z + 0.01, bookYaw = -0.42;
        const bookBase = 0.45, bookTop = bookBase + 0.021;
        const onBook = (geometry) => geometry.rotateY(bookYaw).translate(bookX, 0, bookZ);
        const bookCover = (y) => roundedBox(0.15, 0.004, 0.21, 0.009, 0.001, 2).translate(0, y, 0);
        part("cover", onBook(bookCover(bookBase + 0.002)));
        yawBox("paper", 0.138, 0.013, 0.198, bookX, bookBase + 0.0105, bookZ, bookYaw, 0.004);
        detail(onBook(bookCover(bookTop - 0.002)), 0xa37152);
        detail(onBook(new THREE.BoxGeometry(0.006, 0.0008, 0.203).translate(0.054, bookTop + 0.0003, 0)), 0x44312c);

        // The pen (Paul, 2026-11-19: the white stick did not look like a pen): the window-seat pen, copied. A dark lacquer body, a steel cap with a gold ring and a gold clip, and a steel
        // point, 166 mm long, cap end toward the visitor, lying along the same line across the cover. It is built along its own axis, then turned flat with the clip on top.
        const penStart = [-0.016, 0, 0.071], penEnd = [0.025, 0, -0.088], penRadius = 0.0052;
        const penAxis = new THREE.Vector3(penStart[0] - penEnd[0], 0, penStart[2] - penEnd[2]).normalize(), penUp = new THREE.Vector3(0, 1, 0);
        const penBasis = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(penAxis, penUp), penAxis, penUp);
        const penPart = (key, geometry) => part(key, onBook(geometry.translate(0, 0.003, 0).applyMatrix4(penBasis).translate((penStart[0] + penEnd[0]) / 2, bookTop + penRadius, (penStart[2] + penEnd[2]) / 2)), { tile: 1 });
        penPart("black", new THREE.CylinderGeometry(0.0046, 0.004, 0.103, 10).translate(0, -0.0165, 0));
        penPart("steel", new THREE.CylinderGeometry(0.0052, 0.0052, 0.045, 10).translate(0, 0.0575, 0));
        penPart("gold", new THREE.TorusGeometry(0.00525, 0.0007, 4, 10).rotateX(Math.PI / 2).translate(0, 0.034, 0));
        penPart("steel", new THREE.ConeGeometry(0.0038, 0.018, 10).rotateX(Math.PI).translate(0, -0.077, 0));
        penPart("gold", rodGeometry([0, 0.076, 0.0056], [0, 0.045, 0.0056], 0.0009, 4));
        for (const side of [-1, 1]) penPart("gold", rodGeometry([side * 0.0035, 0.048, 0.0056], [0, 0.039, 0.0056], 0.0008, 4));
        registerSupport("lounge-notebook-on-table", "rest", {
          base: { x: bookX, y: bookBase, z: bookZ, radius: Math.hypot(0.075, 0.105) },
          surface: { shape: "circle", x: tx, y: bookBase, z, radius: 0.31 },
        });
        for (const [i, [x, , zz]] of [penStart, penEnd].entries()) {
          // Audit in notebook-local coordinates so the support turns with the cover.
          registerSupport(`lounge-notebook-pen-end-${i}`, "rest", {
            base: { x, y: bookTop, z: zz, radius: penRadius },
            surface: { shape: "rect", x0: -0.075, x1: 0.075, z0: -0.105, z1: 0.105, y: bookTop },
          });
        }
        yawBox("black", 0.07, 0.008, 0.138, tx + 0.15, 0.454, z + 0.145, 0.55, 0.008);
        // Plated caramelized canelé & berry tartlet with slim brass fork on the smoked-sage Lounge table (clear of latte, notebook, phone & armchair arm).
        {
          const px = tx - 0.17, pz = z + 0.06;
          const platePts = [[0, 0.001], [0.042, 0.001], [0.046, 0], [0.050, 0.003], [0.066, 0.010], [0.068, 0.012], [0.065, 0.0125], [0.048, 0.006], [0.040, 0.005], [0, 0.005]].map(([r, y]) => new THREE.Vector2(r, y));
          detail(new THREE.LatheGeometry(platePts, 14).translate(px, 0.45, pz), 0xf2ece0);
          part("gold", new THREE.TorusGeometry(0.066, 0.0010, 4, 16).rotateX(Math.PI / 2).translate(px, 0.462, pz), { tile: 1 });
          // Fluted caramelized Bordeaux canelé.
          detail(new THREE.CylinderGeometry(0.014, 0.018, 0.032, 10).translate(px - 0.016, 0.455 + 0.016, pz - 0.010), 0x5c2d14);
          detail(new THREE.CylinderGeometry(0.011, 0.014, 0.004, 10).translate(px - 0.016, 0.455 + 0.033, pz - 0.010), 0x7a4220);
          // Golden-crust berry tartlet with cream filling & 3 ruby berries.
          detail(new THREE.CylinderGeometry(0.020, 0.017, 0.013, 10).translate(px + 0.018, 0.455 + 0.0065, pz + 0.008), 0xc78b46);
          detail(new THREE.CylinderGeometry(0.017, 0.017, 0.003, 10).translate(px + 0.018, 0.455 + 0.0135, pz + 0.008), 0xf6eedb);
          for (const [bx2, bz2, colHex] of [[-0.006, -0.004, 0xa81c28], [0.006, -0.003, 0x8f1622], [0.000, 0.006, 0x3b2c5c]]) {
            detail(new THREE.SphereGeometry(0.0052, 6, 4).translate(px + 0.018 + bx2, 0.455 + 0.018, pz + 0.008 + bz2), colHex);
          }
          part("gold", rodGeometry([px - 0.032, 0.460, pz + 0.036], [px + 0.034, 0.462, pz + 0.044], 0.0014, 4), { tile: 1 });
          registerSupport("lounge-oak-table-pastry-plate", "rest", { base: { x: px, y: 0.45, z: pz, radius: 0.048 }, surface: { shape: "circle", x: tx, y: 0.45, z, radius: 0.31 } });
        }
      }
    }

    const sx = 2.18, sz = 2.34;
    disc("oak", sx, 0.512, sz, 0.165, 0.036);
    part("gold", new THREE.TorusGeometry(0.165, 0.0016, 4, 24).rotateX(Math.PI / 2).translate(sx, 0.528, sz), { tile: 1 });
    const sideTableBase = disc("oakDeep", sx, 0.023, sz, 0.11, 0.022);
    sideTableBase.computeBoundingBox(); registerSupport("lounge-side-table-base-ground", "ground", { bottomY: sideTableBase.boundingBox.min.y, floorY: 0.012, tolerance: 0.006 });
    disc("oakDeep", sx, 0.26, sz, 0.022, 0.48);
    part("gold", new THREE.TorusGeometry(0.025, 0.0032, 4, 16).rotateX(Math.PI / 2).translate(sx, 0.036, sz), { tile: 1 });
    // Three magazines under the phone (Paul, 2026-11-16: a little everyday life on the side table): paper bodies in the paper batch, the covers one small mesh with a printed picture.
    const MAG = { w: 0.2, d: 0.26, t: 0.006 }, magTop = 0.530 + 3 * MAG.t, MAG_YAW = [0.12, -0.18, 0.34], coverPlanes = [];
    MAG_YAW.forEach((yaw, i) => {
      const y = 0.530 + i * MAG.t;
      part("paper", new THREE.BoxGeometry(MAG.w, MAG.t - 0.0006, MAG.d).rotateY(yaw).translate(sx + 0.005 * i, y + (MAG.t - 0.0006) / 2, sz - 0.004 * i), { tile: 1 });
      const plane = new THREE.PlaneGeometry(MAG.w, MAG.d).rotateX(-Math.PI / 2).rotateY(yaw).translate(sx + 0.005 * i, y + MAG.t - 0.0003, sz - 0.004 * i), uv = plane.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, (i + 1 - uv.getX(k)) / 3, 1 - uv.getY(k)); // each cover is a third of the picture, turned to read from the bench and armchair side
      coverPlanes.push(plane);
    });
    registerSupport("lounge-magazines-on-side-table", "rest", { base: { x: sx, y: 0.530, z: sz, radius: 0.06 }, surface: { shape: "circle", x: sx, z: sz, radius: 0.165, y: 0.530 } });
    { const canvas = document.createElement("canvas"); canvas.width = 768; canvas.height = 340; const g = canvas.getContext("2d");
      const covers = [["#c8553d", "#f4e9d8", "SLOWLY", "上海慢生活", "#2f4560"], ["#2f4560", "#f2c94c", "COFFEE & CO", "No. 27 · 手沖專題", "#f4e9d8"], ["#f1e4cf", "#7a4422", "城市漫步", "City Walk", "#66763f"]];
      covers.forEach(([bg, title, a, b, accent], i) => {
        const x = i * 256; g.fillStyle = bg; g.fillRect(x, 0, 256, 340);
        g.fillStyle = accent; g.globalAlpha = 0.85; g.beginPath(); g.arc(x + 170, 210, 70, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
        g.fillStyle = title; g.font = "bold 40px Georgia, serif"; g.fillText(a, x + 18, 64, 220);
        g.font = "22px sans-serif"; g.fillText(b, x + 18, 100, 220); g.fillRect(x + 18, 300, 120, 6);
      });
      decorPlace("magazines", canvas, mergeGeometries(coverPlanes)); }
    boxPart("black", 0.062, 0.009, 0.128, sx + 0.01, magTop + 0.005, sz);
    detail(new THREE.BoxGeometry(0.053, 0.0015, 0.112).translate(sx + 0.01, magTop + 0.010, sz), 0x627b87);
    // Paul 2026-11-23: the phone gets a lit screen like the tablet's, but lighter: one short line per mood and no tap
    // behaviour. It is the smallest honest amount of "someone left their phone on the table".
    {
      const canvas = document.createElement("canvas");
      canvas.width = 256; canvas.height = 512;
      const g = canvas.getContext("2d");
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
      // Paul 2026-11-23: by day the phone carries the errand a colleague asked for at the counter; at night it stops working
      // and turns into the person's own thoughts. Day = the order, night = the quiet.
      const LINES = {
        morning: ["09:12", "同事：幫我帶一杯卡布", "A cappuccino to go, please"],
        noon: ["12:40", "同事：我的卡布呢", "Still waiting on that cappuccino"],
        golden: ["15:20", "同事：卡布 外帶 少奶泡", "Cappuccino, to go, light foam"],
        rain: ["14:05", "同事：下雨也要卡布", "Rain or not, the cappuccino stands"],
        closing: ["22:41", "今天辛苦了", "You did enough today"],
        series: ["23:58", "再看一集就好", "Just one more episode"],
      };
      const DAY = new Set(["morning", "noon", "golden", "rain"]);
      let lastLine = null;
      const draw = (name, override) => {
        const [time, line, sub] = override ?? LINES[name] ?? LINES.golden;
        lastLine = [line, sub];
        // Paul 2026-11-23: read from a raised bar view, so the type is larger and the contrast higher than a phone
        // actually needs; the screen only has to survive one glance across the room.
        g.fillStyle = "#1d2a30"; g.fillRect(0, 0, 256, 512);
        g.fillStyle = "#2b3a42"; g.fillRect(0, 0, 256, 52);
        g.fillStyle = "#cfdde4"; g.font = "700 26px ui-sans-serif, system-ui, sans-serif";
        g.fillText(time, 18, 35);
        g.fillStyle = "#ffd98a"; g.beginPath(); g.arc(228, 26, 7, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fff6e2"; g.font = "700 34px 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', ui-sans-serif, sans-serif";
        g.fillText(line, 18, 136, 224);
        g.fillStyle = "#c9d8e0"; g.font = "22px ui-sans-serif, system-ui, sans-serif";
        g.fillText(sub, 18, 176, 224);
        g.fillStyle = "#f0c26a"; g.fillRect(18, 208, 96, 6);
        g.fillStyle = "#33454f"; g.fillRect(18, 238, 220, 84);
        g.fillStyle = "#b9c9d2"; g.font = "18px ui-sans-serif, system-ui, sans-serif";
        g.fillText("SLOW TEMPO · 上海 · 慢板", 30, 288);
        texture.needsUpdate = true;
      };
      // Paul 2026-11-23: tapping the phone should flash once and pop a message. Five lines, cycled, so it stays an egg
      // rather than a menu; the screen returns to the mood's own line after 2.9 s. Only the canvas is repainted — no new
      // mesh, no new material, no extra draw call.
      const TAP_LINES = {
        day: [
          ["09:13", "好啊 馬上做", "Sure. On it now."],
          ["09:14", "少奶泡 記得", "Light foam. Noted."],
          ["09:15", "要不要加肉桂", "Cinnamon on top?"],
          ["09:16", "這杯我請", "This one is on me."],
          ["09:17", "小心燙", "Careful, it is hot."],
        ],
        night: [
          ["23:59", "第三杯了", "Third cup. Bold choice."],
          ["00:00", "慢慢來 沒有人在等", "Take your time. Nobody is waiting."],
          ["00:01", "手機剩 9%", "9% left. Go find the lead."],
          ["00:02", "有人在想你", "Someone is thinking about you."],
          ["00:03", "抬頭看看窗外", "Look up. The street is still awake."],
        ],
      };
      let mood = "golden", taps = 0, messageTimer = 0;
      draw(mood);
      // the plane's texture top ends up pointing at the room side, so it is spun 180 degrees to read from the counter
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.050, 0.106).rotateX(-Math.PI / 2).rotateY(Math.PI), material);
      screen.position.set(sx + 0.01, magTop + 0.0112, sz);
      screen.name = "lounge-phone-screen";
      scene.add(screen);
      const flash = () => {
        g.fillStyle = "#fdf3dd"; g.fillRect(0, 0, 256, 512);
        texture.needsUpdate = true; render();
      };
      const tap = () => {
        const pool = DAY.has(mood) ? TAP_LINES.day : TAP_LINES.night;
        const line = pool[taps++ % pool.length];
        flash();
        clearTimeout(messageTimer);
        setTimeout(() => { draw(mood, line); render(); }, 110);
        messageTimer = setTimeout(() => { draw(mood); render(); }, 2900);
        return { line: line[1], sub: line[2], time: line[0] }; // the page floats the same words in its bubble
      };
      phoneScreen = { apply: (name) => { mood = name; clearTimeout(messageTimer); draw(name); render(); }, tap, mesh: screen,
        state: () => ({ mood, line: lastLine }) };
    }
    // The phone's warm-grey cord has the scale of a real charging lead. It drops over the table edge, rests above the rug, then reaches the wall plug in one continuous tube.
    detail(tubeGeometry([[sx + 0.01, magTop + 0.005, sz + 0.063], [sx + 0.03, magTop - 0.003, sz + 0.14], [sx + 0.05, 0.50, sz + 0.185],
      [sx + 0.06, 0.25, sz + 0.205], [sx + 0.075, 0.03, sz + 0.25], [sx + 0.11, 0.0175, sz + 0.31], [2.45, 0.0175, 2.6], [2.7, 0.0175, 2.66], [2.9, 0.012, 2.72], [3.04, 0.0065, 2.74],
      [3.12, 0.007, 2.73], [3.15, 0.06, 2.73], [3.152, 0.2, 2.73], [3.152, 0.27, 2.73]], 0.0032, 120, 8), 0xb8bab0);
    detail(roundedBox(0.03, 0.045, 0.032, 0.008, 0.004, 4).translate(3.15, 0.292, 2.73), 0xb8bab0); // matching plug
    boxPart("paper", 0.013, 0.052, 0.168, 3.151, 0.29, 2.73);
    for (const offset of [-0.045, 0, 0.045]) {
      for (const y of [0.282, 0.298]) boxPart("black", 0.003, 0.004, 0.012, 3.143, y, 2.73 + offset, 0.002);
    }

    // Shared vein field. UVs follow the blade from its petiole to the point,
    // so the secondary veins follow the curvature at any size or inclination.
    const venation = (() => {
      const canvas = document.createElement("canvas");
      canvas.width = 256; canvas.height = 384;
      const g = canvas.getContext("2d");
      const wash = g.createLinearGradient(0, 0, 256, 0);
      for (const [at, tone] of [[0, "#f8f3db"], [.04, "#b8bfac"], [.42, "#d8dbc5"], [.5, "#b1b79b"], [.66, "#f0efdc"], [1, "#c7cead"]]) wash.addColorStop(at, tone);
      g.fillStyle = wash; g.fillRect(0, 0, 256, 384);
      g.lineCap = "round";
      for (const sign of [-1, 1]) for (let i = 0; i < 8; i++) {
        const y = 342 - 37 * i + 7 * sign;
        for (let j = 0; j < 4; j++) {
          g.beginPath(); g.moveTo(128, y - j * 9);
          g.bezierCurveTo(128 + sign * 45, y - 11 - j * 9, 128 + sign * 82, y - 49 - j * 9, 128 + sign * 123, y - 63 - j * 9);
          g.lineWidth = j ? 1 : 2.7;
          g.strokeStyle = j ? "rgba(82,100,46,.12)" : "rgba(255,254,217,.65)"; g.stroke();
        }
      }
      g.beginPath(); g.moveTo(123, 384); g.lineTo(128, 5); g.lineTo(133, 384); g.closePath();
      g.fillStyle = "#fffbd2"; g.fill();
      const map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
      return map;
    })();
    const loungeBlade = (length, halfWidth, rows, cols) => {
      const vertices = [], colours = [], uv = [], faces = [];
      for (let i = 0; i <= rows; i++) {
        const t = i / rows, blade = Math.max(0, (t - .08) / .92);
        const width = halfWidth * (.04 * (1 - t) + .96 * Math.pow(Math.sin(Math.PI * blade ** .83), .87));
        for (let j = 0; j < cols; j++) {
          const u = 2 * j / (cols - 1) - 1, edge = Math.abs(u);
          const lateral = width * u * (1 + .08 * u);
          const fold = width * (.27 * edge ** 1.6 + .07 * Math.sin(15 * t + 2 * u) * edge - (u === 0 ? .055 : 0));
          vertices.push(lateral, length * t + lateral * .1, length * (.145 * Math.sin(Math.PI * t) - .125 * t * t) - fold);
          const v = (.64 + .34 * Math.min(1, t * 2.7)) * (u === 0 ? 1.22 : 1);
          colours.push(v, v, v); uv.push((u + 1) / 2, t);
          if (i && j) {
            const k = i * cols + j;
            faces.push(k - cols - 1, k - cols, k - 1, k - 1, k - cols, k);
          }
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(faces); g.computeVertexNormals();
      return g;
    };
    const bladeMaterial = new THREE.MeshStandardMaterial({
      vertexColors: true, map: venation, bumpMap: venation, bumpScale: .0025,
      roughness: .58, side: THREE.DoubleSide, envMap: reflectionEnv, envMapIntensity: .22,
    });
    const sideAxis = new THREE.Vector3(), upperFace = new THREE.Vector3(), bladeFrame = new THREE.Matrix4(), leafUp = new THREE.Vector3(0, 1, 0);
    const setBlade = (dummy, anchor, direction, twist) => {
      sideAxis.crossVectors(direction, leafUp).normalize();
      bladeFrame.makeBasis(sideAxis, direction, upperFace.crossVectors(sideAxis, direction));
      dummy.position.copy(anchor); dummy.quaternion.setFromRotationMatrix(bladeFrame);
      dummy.rotateY(twist);
    };
    // Reuse indexed, rounded stone profiles. A darker underside seats each
    // pebble in the soil, including when the room's sun is off.
    const riverStone = (size, yaw, x, y, z, tint) => {
      const g = colorize(new THREE.SphereGeometry(size, 8, 5), tint);
      const { position, color } = g.attributes;
      for (let i = 0; i < position.count; i++) {
        const v = .43 + .57 * THREE.MathUtils.smoothstep(position.getY(i) / size, -.35, .84);
        color.setXYZ(i, color.getX(i) * v, color.getY(i) * v, color.getZ(i) * v);
      }
      return g.scale(1.12, .55, .88).rotateY(yaw).translate(x, y + size * .35, z);
    };
    // Distribute the two sizes of ivory gravel between the actual stems.
    // Choose the freest spot on each spiral band, keeping the rim clear.
    const dressSoil = (roots, collar, size, count, soilY, centreX, centreZ, emit,
      palette = [0xfaf8f3, 0xf0ece3, 0xffffff, 0xe7e3db, 0xf5f1e8]) => {
      const occupied = roots.map(({ x, z }) => ({ x, z, radius: collar }));
      for (let i = 0; i < count; i++) {
        const angle = i * 2.39996, distance = size * .86 * Math.sqrt((i + .45) / count);
        let gap = -Infinity, x, z;
        for (let j = 0; j < 12; j++) {
          const a = angle + j * (Math.PI * 2 / 13);
          const u = centreX + distance * Math.cos(a), v = centreZ + distance * Math.sin(a);
          let space = size - distance;
          for (const p of occupied) space = Math.min(space, Math.hypot(u - p.x, v - p.z) - p.radius);
          if (space > gap) { gap = space; x = u; z = v; }
        }
        const radius = Math.min(gap / 1.12, size * Math.sqrt(.45 / count) * (.92 + .12 * Math.sin(i * 5)));
        occupied.push({ x, z, radius: radius * 1.12 });
        emit(riverStone(radius, angle, x, soilY, z, palette[i % palette.length]));
      }
    };
    // A rotated prototype box overstates the wall-side tips, particularly
    // for a cupped leaf. Transform each indexed blade vertex once, at build.
    const bladeBounds = (leaves, transform) => {
      const box = new THREE.Box3(), m = new THREE.Matrix4(), point = new THREE.Vector3();
      const p = leaves.geometry.attributes.position;
      for (let i = 0; i < leaves.count; i++) {
        leaves.getMatrixAt(i, m);
        if (transform) m.premultiply(transform);
        for (let j = 0; j < p.count; j++) box.expandByPoint(point.fromBufferAttribute(p, j).applyMatrix4(m));
      }
      return { xMin: Math.round(box.min.x * 1000), xMax: Math.round(box.max.x * 1000),
        zMin: Math.round(box.min.z * 1000), zMax: Math.round(box.max.z * 1000) };
    };

    const floorSurface = new THREE.Box3().setFromObject(floorMesh).max.y;
    // A multi-stem fig by the outlet. The long lateral sweeps over the cord,
    // while the leader grows into the light, clear of both walls.
    {
      const px = 2.90, pz = 3.08;
      let seed = 21; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const GREENS = [0x568564, 0x527a51, 0x759958, 0x417766, 0x7ca96d, 0x719052];
      const NEW = [0xb0c978, 0xbac987, 0x92b65b];
      // The fluting dies away into a warm unglazed foot and a rolled rim.
      const profile = [[0,0],[.115,0],[.121,.004],[.123,.015],[.12,.019],[.126,.024],
        [.153,.088],[.171,.18],[.178,.30],[.17,.37],[.17,.381],[.166,.386],
        [.173,.39],[.173,.398],[.169,.404],[.16,.406],[.15,.404],[.144,.398],[.141,.387],[.139,.375]];
      const pot = colorize(new THREE.LatheGeometry(profile.map(([r,h]) => new THREE.Vector2(r,h)), 96), 0xe4d6bb);
      const pp = pot.attributes.position, glaze = new THREE.Color();
      for (let i = 0; i < pp.count; i++) {
        const y = pp.getY(i), angle = Math.atan2(pp.getZ(i), pp.getX(i));
        const groove = Math.cos(24 * angle) * THREE.MathUtils.smoothstep(y, .022, .088) * (1 - THREE.MathUtils.smoothstep(y, .3, .38));
        const factor = 1 + .014 * groove;
        pp.setX(i, pp.getX(i) * factor); pp.setZ(i, pp.getZ(i) * factor);
        glaze.setHex(y <= .019 ? 0x79523c : i % profile.length === 11 ? 0xaf824c : y > .39 ? 0xede8d9 : 0xd3d6c6);
        glaze.multiplyScalar(.69 + .31 * y / .40 + .11 * groove).toArray(pot.attributes.color.array, 3 * i);
      }
      pot.computeVertexNormals(); pot.translate(px, floorSurface, pz); pot.computeBoundingBox();
      part("loungeDetail", pot);
      addContactShadow(px, pz, .48, .48, floorSurface + .001);
      const SOIL_Y = floorSurface + .395;
      { let s2 = 11; const n2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647), c2 = new THREE.Color();
        const disc = new THREE.RingGeometry(0, .144, 48, 3).rotateX(-Math.PI / 2).translate(px, SOIL_Y, pz), dp = disc.attributes.position.count, dc = new Float32Array(dp * 3);
        for (let i = 0; i < dp; i++) c2.set("#4a3526").offsetHSL(0, 0, (n2() - .5) * .06).toArray(dc, i * 3);
        disc.setAttribute("color", new THREE.Float32BufferAttribute(dc, 3)); disc.deleteAttribute("uv"); part("loungeDetail", disc); }
      const roots = Array.from({ length: 7 }, (_, i) => {
        const angle = i * Math.PI * 2 / 7 + .17, radius = .052 + i * .006;
        return new THREE.Vector3(px + Math.cos(angle) * radius, SOIL_Y - .02, pz + Math.sin(angle) * radius);
      });
      dressSoil(roots, .012, .143, 44, SOIL_Y, px, pz, g => part("loungeDetail", g),
        [0xb29d83, 0x7c6651, 0x96836c, 0x65503f, 0xc7b79c]);
      const leafGeometry = loungeBlade(.155, .038, 9, 7);
      // Twelve leaves and two five-leaf sprays on every stem, all in one draw.
      const leaves = new THREE.InstancedMesh(leafGeometry, bladeMaterial, roots.length * (12 + 2 * 5));
      leaves.name = "lounge-corner-plant-leaves"; leaves.castShadow = true; leaves.receiveShadow = true;
      const leafDummy = new THREE.Object3D();
      const stemRoots = [], branchJoins = [];
      let leafIndex = 0;
      // Local tip offsets and heights in metres. Short shoots fill the lower tier.
      const tips = [[.041, -.13, 1.14], [-.01, .207, 1.29], [-.111, -.025, 1.426],
        [-.23, .11, .96], [-.20, -.205, 1.24], [-.066, -.345, 1.05], [.033, -.018, 1.32]];
      const addLeaf = (anchor, angle, growth, fresh) => {
        // Turn wall-facing leaves into the room rather than clipping their tips.
        const direction = new THREE.Vector3(Math.cos(angle), -.38 + .98 * growth + .44 * (rnd() - .5), Math.sin(angle));
        if (anchor.x > px && direction.x > 0) direction.x *= -.5;
        if (anchor.z > pz + .18 && direction.z > 0) direction.z *= -.6;
        setBlade(leafDummy, anchor, direction.normalize(), (rnd() - .5) * 1.19);
        const size = (.83 + .38 * rnd()) * (fresh ? .72 : 1);
        leafDummy.scale.set(size * (.79 + .27 * rnd()), size, size * (.72 + .45 * rnd()));
        leafDummy.updateMatrix(); leaves.setMatrixAt(leafIndex, leafDummy.matrix);
        const palette = fresh ? NEW : GREENS;
        const tint = new THREE.Color(palette[Math.floor(rnd() * palette.length)]);
        leaves.setColorAt(leafIndex++, tint.multiplyScalar(.89 + .38 * growth));
      };
      for (const [i, root] of roots.entries()) {
        const [dx, dz, height] = tips[i], tip = new THREE.Vector3(px + dx, height, pz + dz);
        const mainCurve = new THREE.CatmullRomCurve3([root,
          root.clone().lerp(tip, .22).add(new THREE.Vector3(.026, 0, .025 * Math.sin(i))),
          root.clone().lerp(tip, .68).add(new THREE.Vector3(-.031, .013, .058 * Math.cos(i))), tip]);
        const mainRadius = .0085, mainSamples = mainCurve.getSpacedPoints(16);
        const stem = new THREE.TubeGeometry(mainCurve, 16, mainRadius, 6, false);
        const p = stem.attributes.position, point = new THREE.Vector3();
        // Taper each ring about its actual centre, keeping a woody base.
        for (let k = 0; k <= 16; k++) {
          const centre = mainSamples[k];
          for (let j = k * 7; j < k * 7 + 7; j++) {
            point.fromBufferAttribute(p, j).lerp(centre, .69 * k / 16);
            p.setXYZ(j, point.x, point.y, point.z);
          }
        }
        stem.computeVertexNormals();
        detail(stem, 0x765338);
        detail(new THREE.CylinderGeometry(.009, .012, .044, 8).translate(root.x, SOIL_Y - .006, root.z), 0x705439);
        stemRoots.push({ depthMm: Math.round((SOIL_Y - root.y) * 1000), radiusMm: Math.round(Math.hypot(root.x - px, root.z - pz) * 1000) });
        const angle = Math.atan2(dz, dx);
        for (let k = 0; k < 12; k++) {
          const t = k / 11;
          addLeaf(mainCurve.getPointAt(.48 + .52 * t), angle + k * 2.4, t, k === 11);
        }
        for (let b = 0; b < 2; b++) {
          // Branch at a real tube ring so the joint and its radius agree.
          const ring = b ? 11 : 7, attach = mainSamples[ring];
          const branchAngle = angle + (b ? .91 : -.83);
          const end = new THREE.Vector3(Math.min(px + .058, attach.x + Math.cos(branchAngle) * .18),
            attach.y + .13 + b * .055, Math.min(pz + .256, attach.z + Math.sin(branchAngle) * .17));
          const branchCurve = new THREE.CatmullRomCurve3([attach,
            attach.clone().lerp(end, .52).add(new THREE.Vector3(0, -.027, 0)), end]);
          const branch = new THREE.TubeGeometry(branchCurve, 9, .0031, 5, false);
          detail(branch, 0x777346);
          const centre = new THREE.Vector3();
          for (let j = 0; j < 5; j++) centre.add(point.fromBufferAttribute(branch.attributes.position, j));
          const startGap = centre.multiplyScalar(.2).distanceTo(attach);
          const radius = point.fromBufferAttribute(p, ring * 7).distanceTo(attach);
          branchJoins.push({ distanceMm: Math.round(startGap * 1000), overlapMm: +((radius - startGap) * 1000).toFixed(1) });
          for (let k = 0; k < 5; k++) addLeaf(branchCurve.getPointAt((k + 1) / 5),
            branchAngle + (k % 2 ? .91 : -.91) * (1 - k / 5), k / 5, k === 4);
        }
      }
      leaves.computeBoundingBox(); leaves.computeBoundingSphere(); scene.add(leaves);
      loungePlantFit = { stemRoots, branchJoins, leafCount: leafIndex, leafPrototypeVertices: leafGeometry.attributes.position.count,
        leafBoundsMm: bladeBounds(leaves), footGapMm: (pot.boundingBox.min.y - floorSurface) * 1000 };
    }
    // Red foliage at the near end of the banquette, in celadon with an exposed clay foot.
    {
      const group = new THREE.Group(); group.name = "red-leaf-plant"; group.position.set(2.92, floorSurface, .02);
      const potPts = [[0,0],[.077,0],[.081,.004],[.081,.011],[.078,.014],[.089,.02],
        [.106,.039],[.125,.075],[.134,.113],[.135,.143],[.132,.168],[.122,.199],
        [.106,.227],[.086,.249],[.081,.259],[.085,.263],[.086,.275],[.083,.28],[.078,.281],
        [.073,.279],[.072,.272],[.073,.264]].map(([r,y]) => new THREE.Vector2(r,y));
      const pot = colorize(new THREE.LatheGeometry(potPts, 48), 0x738571);
      const pp = pot.attributes.position, glaze = new THREE.Color();
      for (let i = 0; i < pp.count; i++) {
        const y = pp.getY(i), angle = Math.atan2(pp.getZ(i), pp.getX(i));
        glaze.setHex(y < .018 ? 0xa5825e : y > .278 ? 0xc5cda9 : y > .248 ? 0x889881 : 0x81947b);
        glaze.multiplyScalar(.74 + .26 * Math.min(1, y / .25) + .08 * Math.sin(angle * 7 + y * 29) * Math.cos(angle * 3)).toArray(pot.attributes.color.array, i * 3);
      }
      pot.computeBoundingBox();
      const soilY = .270, parts = [pot, colorize(new THREE.CircleGeometry(.073, 48).rotateX(-Math.PI / 2).translate(0, soilY, 0), 0x463321)];
      const tips = [], roots = [];
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3 + .18, dx = Math.cos(angle), dz = Math.sin(angle);
        const r = .092 + (i % 3) * .012;
        const root = new THREE.Vector3(dx * .022, soilY - .018, dz * .022);
        const tip = new THREE.Vector3(dx * r, .79 + i * .063, Math.min(.055, dz * r));
        roots.push(root); tips.push(tip);
        const stem = new THREE.CylinderGeometry(.0024, .0055, root.distanceTo(tip), 8);
        const mid = root.clone().lerp(tip, .5);
        stem.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(leafUp, tip.clone().sub(root).normalize()));
        parts.push(colorize(stem.translate(mid.x, mid.y, mid.z), 0x725438));
      }
      dressSoil(roots, .008, .072, 24, soilY, 0, 0, g => parts.push(g));
      for (const k of [0, 2, 4]) parts.push(colorize(new THREE.SphereGeometry(.008, 8, 6).scale(.63, 1.4, .63).translate(tips[k].x, tips[k].y + .004, tips[k].z), 0xc3a368));
      const body = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({
        vertexColors: true, roughness: .47, envMap: reflectionEnv, envMapIntensity: .28,
      }));
      body.castShadow = true; body.receiveShadow = true; group.add(body);
      addContactShadow(group.position.x, group.position.z, .39, .39, floorSurface + .001);
      const leaf = loungeBlade(.085, .021, 7, 5);
      const leaves = new THREE.InstancedMesh(leaf, bladeMaterial, 6 * 32); leaves.name = "red-leaf-plant-leaves";
      const dummy = new THREE.Object3D(), green = new THREE.Color("#86a052"), orange = new THREE.Color("#d48743"), red = new THREE.Color("#c94937"); let index = 0;
      tips.forEach((tip, i) => { const a = i * Math.PI * 2 / 6 + .18; for (let j = 0; j < 32; j++) {
        const along = .216 + .784 * (1 - (1 - j / 31) ** 1.48), upper = along > .76;
        const theta = a + j * 2.39996 + .12 * i, origin = roots[i].clone().lerp(tip, along);
        const lift = upper ? .38 + .18 * Math.sin(j * 1.7) : .12 + .28 * Math.sin(j * 1.7);
        const direction = new THREE.Vector3(Math.cos(theta) * .88, lift, Math.sin(theta) * .88).normalize();
        setBlade(dummy, origin, direction, .92 * Math.sin((i * 7 + j) * .71));
        const size = (.83 + ((i * 11 + j * 7) % 9) * .045) * (upper ? .92 : 1.12);
        dummy.scale.set(size * (.75 + (j % 4) * .09), size, size); dummy.updateMatrix(); leaves.setMatrixAt(index, dummy.matrix);
        const c = green.clone().lerp(red, Math.min(1, along ** 2 * (1.05 + .25 * Math.sin(j + i))));
        c.lerp(orange, (j % 5 === 0 ? .50 : .12)).multiplyScalar(.90 + ((i * 13 + j * 5) % 7) * .028);
        leaves.setColorAt(index, c); index++;
      } });
      leaves.castShadow = true; leaves.receiveShadow = true; leaves.computeBoundingBox(); leaves.computeBoundingSphere(); group.add(leaves);
      group.scale.set(1.25, 1.25 * .85, 1.25); scene.add(group); group.updateMatrix();
      loungePlantFit.autumn = { leafCount: index, leafBoundsMm: bladeBounds(leaves, group.matrix),
        rootDepthMm: roots.map(root => (soilY - root.y) * group.scale.y * 1000),
        footGapMm: (pot.boundingBox.min.y * group.scale.y + group.position.y - floorSurface) * 1000 };
    }

    // Three framed prints above the banquette, reused from the other rooms (Paul: pictures we already have): Room 03's monstera leaf poster, the dusk harbour from Rooms 01 and 02
    // (cropped to 4:3 from its middle) and Room 03's sun-over-hills poster. They share Room 04's palette (terracotta, olive, cream) and cost nothing new to download for visitors who came
    // through those rooms. Each is a 30 x 22.5 cm picture in a 2.2 cm oak frame, 2.4 cm deep, hung 5 mm off the wall; the pictures load after the first frame.
    {
      const { PW, PH, PY, WALL_X } = LOUNGE_PRINT_GEOM, FW2 = 0.022;
      for (const { z } of LOUNGE_PRINTS) {
        const bar = (h, d, y, zz) => part("oakDeep", new THREE.BoxGeometry(0.024, h, d).translate(WALL_X - 0.017, y, zz), { tile: 0.5 }); // plain boxes: a frame bar needs no rounded edge at this size
        const topBar = bar(FW2, PW + 2 * FW2, PY + PH / 2 + FW2 / 2, z);
        bar(FW2, PW + 2 * FW2, PY - PH / 2 - FW2 / 2, z); bar(PH, FW2, PY, z - PW / 2 - FW2 / 2); bar(PH, FW2, PY, z + PW / 2 + FW2 / 2);
        topBar.computeBoundingBox(); // the picture plane (in the atlas mesh) lies 29.5 mm off the wall, its top edge at PY + PH / 2
        registerSupport(`lounge-print-${z}-inside-frame`, "join", { a: { x: WALL_X - 0.0295, y: PY + PH / 2, z },
          b: { x: topBar.boundingBox.min.x, y: topBar.boundingBox.min.y, z: (topBar.boundingBox.min.z + topBar.boundingBox.max.z) / 2 } });
      }
    }

    // The tablet on the marble lounge table (Paul, 2026-11-16: like the phone in Room 03): after closing and on series night it lights a notification about every 16 s and
    // throws a soft cool pool on the marble; a tap shows its message (page.js). The room renders on demand, so the pulse draws its own frames (ambient: not counted, rests when idle).
    tabletRig = (() => {
      const at = tabletRef.at; if (!at) return null;
      const canvas = document.createElement("canvas"); canvas.width = 160; canvas.height = 240; const g = canvas.getContext("2d");
      g.fillStyle = "#03050a"; g.fillRect(0, 0, 160, 240);
      g.fillStyle = "#e9e1cf"; g.beginPath(); g.roundRect(12, 40, 136, 46, 10); g.fill();
      g.fillStyle = "#c8553d"; g.beginPath(); g.arc(32, 63, 9, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#5a5246"; g.fillRect(50, 54, 82, 6); g.fillRect(50, 67, 56, 5);
      g.fillStyle = "#8a8ea0"; g.font = "bold 30px sans-serif"; g.fillText("22:41", 42, 150);
      const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
      const screenMat = new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.18, metalness: 0.2, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0 });
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.139, 0.217).rotateX(-Math.PI / 2).rotateY(at.yaw), screenMat);
      screen.name = "lounge-tablet-screen"; screen.position.set(at.x, at.top + 0.0006, at.z); scene.add(screen);
      const gcv = document.createElement("canvas"); gcv.width = gcv.height = 64; const gx = gcv.getContext("2d"), gg = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gg.addColorStop(0, "rgba(255,255,255,1)"); gg.addColorStop(0.4, "rgba(255,255,255,.4)"); gg.addColorStop(1, "rgba(255,255,255,0)"); gx.fillStyle = gg; gx.fillRect(0, 0, 64, 64);
      const glowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gcv), color: 0xa9c2ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46).rotateX(-Math.PI / 2), glowMat);
      glow.name = "lounge-tablet-glow"; glow.position.set(at.x, at.tableTop + 0.012, at.z); glow.visible = false; glow.renderOrder = 2; scene.add(glow);
      const IDLE = 0.04, NOTIFY = 1.15, GLOW = 0.75;
      let timer = 0, run = 0, night = false;
      const stop = () => { clearTimeout(timer); timer = 0; run += 1; };
      const fire = () => {
        const id = ++run, t0 = performance.now();
        const step = (now) => {
          if (id !== run) return;
          const t = (now - t0) / 1000, k = t < 0.5 ? t / 0.5 : t < 2.4 ? 1 : Math.max(0, 1 - (t - 2.4));
          screenMat.emissiveIntensity = IDLE + (NOTIFY - IDLE) * k; glowMat.opacity = GLOW * k; renderAmbient();
          if (t < 3.4) requestAnimationFrame(step); else { screenMat.emissiveIntensity = IDLE; glowMat.opacity = 0; renderAmbient(); }
        };
        requestAnimationFrame(step);
      };
      const schedule = (delay) => { timer = setTimeout(() => { if (!document.hidden && performance.now() - lastActive < 30000) fire(); schedule(16000); }, delay); };
      return {
        screen,
        apply(name) {
          stop(); night = name === "closing" || name === "series"; glow.visible = night;
          screenMat.emissiveIntensity = night ? (reducedMotion() ? NOTIFY : IDLE) : 0; glowMat.opacity = night && reducedMotion() ? GLOW * 0.6 : 0;
          if (night && !reducedMotion()) schedule(2500);
        },
        poke() { if (night && !reducedMotion()) fire(); },
        state: () => ({ night, screen: screenMat.emissiveIntensity, glow: glowMat.opacity, x: at.x, y: at.top, z: at.z }),
      };
    })();
    // ---------- the cat's corner (Paul, 2026-11-15; boutique sanctuary craft pass 2026-12-26) ----------
    // An orange-and-white tabby sleeps curled in a hand-woven rattan basket with a front entry dip, plush cream-oat cushion and draped terracotta knit corner;
    // a soft woven oatmeal corner rug anchors the nook; a Nordic honey-oak elevated twin-bowl feeder sits on a rounded olive silicone spill-guard mat beside a glossy
    // glazed treat jar; a mini oak-and-sisal scratching post with dangling pom-pom, terracotta cat-grass pot on a saucer, yarn ball, felt mouse and teaser wand finish the corner.
    const CAT_NOOK = { x: -2.70, z: 3.12 }, NOOK_FLOOR = floorY, CAT_YAW = 2.16, NS = 1.15;
    const rugTop = NOOK_FLOOR + .002;
    const BASKET_FLOOR_TOP = rugTop + 0.02 * NS, CUSHION_TOP = BASKET_FLOOR_TOP + 0.05 * NS, CAT_BOTTOM = CUSHION_TOP - 0.008;
    const lathe = (profile, segments, x, y, z) => new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r * NS, h * NS)), segments).translate(x, y, z);

    // 1. Hand-woven rattan texture (paired SRGB color + bump) for the cat basket
    const makeRattanWeaveTexture = () => {
      const N = 256;
      const cCol = document.createElement("canvas"), cBump = document.createElement("canvas");
      cCol.width = cCol.height = cBump.width = cBump.height = N;
      const gc = cCol.getContext("2d"), gb = cBump.getContext("2d");
      gc.fillStyle = "#a6805b"; gc.fillRect(0, 0, N, N);
      gb.fillStyle = "#2a2a2a"; gb.fillRect(0, 0, N, N);
      const coils = 12, ch = N / coils, stakes = 16, sw = N / stakes;
      const tones = ["#d9af79", "#c99863", "#e4bc8b", "#d4a376"];
      for (let r = 0; r < coils; r++) {
        const y0 = r * ch;
        for (let c = 0; c < stakes; c++) {
          const x0 = c * sw;
          const phase = (r + c) % 2 === 0;
          const grad = gc.createLinearGradient(0, y0 + 1, 0, y0 + ch - 1);
          grad.addColorStop(0, phase ? "#bb946b" : "#a97c50");
          grad.addColorStop(0.45, tones[(r * 3 + c) % tones.length]);
          grad.addColorStop(1, "#966f48");
          gc.fillStyle = grad;
          gc.fillRect(x0 + 1, y0 + 1.5, sw - 2, ch - 3);
          // subtle horizontal fiber highlight
          gc.fillStyle = phase ? "rgba(255,232,190,0.22)" : "rgba(255,220,170,0.12)";
          gc.fillRect(x0 + 2, y0 + ch * 0.32, sw - 4, 2);
          // bump gradient for coiled reed relief
          const bGrad = gb.createLinearGradient(0, y0 + 1, 0, y0 + ch - 1);
          bGrad.addColorStop(0, "#404040");
          bGrad.addColorStop(0.5, phase ? "#efefef" : "#c8c8c8");
          bGrad.addColorStop(1, "#383838");
          gb.fillStyle = bGrad;
          gb.fillRect(x0 + 1, y0 + 1.5, sw - 2, ch - 3);
        }
        // One stake alternately passes over and under each course.
        for (let c = -1; c <= stakes; c++) {
          if ((r + c) % 2) continue;
          const x = (c - .29) * sw;
          const stripe = gc.createLinearGradient(x, 0, x + sw * .58, 0);
          stripe.addColorStop(0, "#956d48"); stripe.addColorStop(.43, "#dfb789"); stripe.addColorStop(1, "#ae7d4e");
          gc.fillStyle = stripe; gc.fillRect(x, y0 - 1, sw * .58, ch + 2);
          gb.fillStyle = "#cdcdcd"; gb.fillRect(x, y0, sw * .58, ch);
        }
      }
      const map = new THREE.CanvasTexture(cCol), bump = new THREE.CanvasTexture(cBump);
      map.colorSpace = THREE.SRGBColorSpace;
      for (const t of [map, bump]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 1); t.anisotropy = maxAnisotropy; }
      return { map, bump };
    };
    const rattanTex = makeRattanWeaveTexture();
    const rattanMat = new THREE.MeshStandardMaterial({ map: rattanTex.map, bumpMap: rattanTex.bump, bumpScale: .002, roughness: 0.84 });

    // Front entry dip facing into the room centre so the sleeping cat's chin and chest peek out softly
    const dipDir = new THREE.Vector2(0.76, -0.65).normalize();
    const rimDipAt = (dx, dz) => {
      const len = Math.hypot(dx, dz) || 1;
      const align = (dx / len) * dipDir.x + (dz / len) * dipDir.y;
      return Math.pow(Math.max(0, (align - 0.15) / 0.85), 1.7) * 0.032 * NS;
    };
    const basketLathe = lathe([[0, 0], [0.26, 0], [0.29, 0.012], [0.305, 0.075], [0.30, 0.138], [0.29, 0.15], [0.278, 0.14], [0.283, 0.075], [0.268, 0.032], [0, 0.02]], 36, 0, 0, 0);
    {
      const pos = basketLathe.attributes.position, uv = basketLathe.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
        const hNorm = THREE.MathUtils.clamp((py - 0.065 * NS) / (0.085 * NS), 0, 1);
        const ny = py - rimDipAt(px, pz) * hNorm * hNorm;
        pos.setY(i, ny);
        uv.setY(i, ny / (0.16 * NS));
      }
      basketLathe.computeVertexNormals();
      basketLathe.translate(CAT_NOOK.x, rugTop, CAT_NOOK.z);
    }
    const rimPts = [];
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const rx = Math.cos(a) * 0.289 * NS, rz = Math.sin(a) * 0.289 * NS;
      rimPts.push(new THREE.Vector3(CAT_NOOK.x + rx, rugTop + 0.147 * NS - rimDipAt(rx, rz), CAT_NOOK.z + rz));
    }
    const basketRim = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 48, 0.0165 * NS, 10, true);
    // Two small curved rattan side-ear handles perpendicular to the front dip
    const basketHandles = [];
    const perpX = -dipDir.y, perpZ = dipDir.x;
    for (const sgn of [-1, 1]) {
      const basePts = [];
      for (let k = 0; k <= 6; k++) {
        const t = k / 6, ang = (t - 0.5) * 0.55;
        const dx = (perpX * Math.cos(ang) - perpZ * Math.sin(ang)) * sgn;
        const dz = (perpX * Math.sin(ang) + perpZ * Math.cos(ang)) * sgn;
        const rad = 0.295 * NS;
        const lift = Math.sin(t * Math.PI) * 0.058 * NS;
        basePts.push(new THREE.Vector3(CAT_NOOK.x + dx * rad, rugTop + 0.140 * NS - rimDipAt(dx * rad, dz * rad) + lift, CAT_NOOK.z + dz * rad));
      }
      basketHandles.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(basePts), 14, 0.0085 * NS, 7, false));
    }
    // Bind the rim and handles along their own paths so their fibres turn with the braid.
    for (const tube of [basketRim, ...basketHandles]) {
      const uv = tube.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (tube === basketRim ? 2 : .20), uv.getY(i) * .5);
    }
    add("cat-basket-rattan", mergeGeometries([basketLathe, basketRim, ...basketHandles].map((g) => indexed(g))), rattanMat, 0, 0, 0, { cast: true, receive: true });
    part("oakDeep", new THREE.TorusGeometry(0.287 * NS, 0.0058 * NS, 6, 36).rotateX(Math.PI / 2).translate(CAT_NOOK.x, rugTop + 0.012 * NS, CAT_NOOK.z), { tile: 1 });

    // 2. Plush cream-oatmeal cushion (in loungePouf for fabric sheen & vertex colours) + quilted rim welt + draped terracotta knit corner
    {
      const cGeo = lathe([[0,0],[.25,.011],[.266,.02],[.263,.041],[.25,.056],[.226,.064],[.201,.057],[.177,.05],[.152,.046],[0,.046]], 48, CAT_NOOK.x, BASKET_FLOOR_TOP, CAT_NOOK.z);
      const pos = cGeo.attributes.position, n = pos.count, colors = new Float32Array(n * 3);
      const cCenter = new THREE.Color(0xa27c56), cEdge = new THREE.Color(0xffefd8), tmp = new THREE.Color();
      for (let i = 0; i < n; i++) {
        const rr = Math.hypot(pos.getX(i) - CAT_NOOK.x, pos.getZ(i) - CAT_NOOK.z) / (0.262 * NS);
        const theta = Math.atan2(pos.getZ(i) - CAT_NOOK.z, pos.getX(i) - CAT_NOOK.x);
        const loft = THREE.MathUtils.smoothstep(rr, .68, .89);
        if (pos.getY(i) > BASKET_FLOOR_TOP + .04) pos.setY(i, pos.getY(i) + loft * (.0025 * Math.sin(9 * theta) + .0015 * Math.cos(15 * theta)));
        tmp.copy(cCenter).lerp(cEdge, THREE.MathUtils.smoothstep(rr, .65, .85)).multiplyScalar(1 - .19 * THREE.MathUtils.smoothstep(rr, .88, 1));
        colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
      }
      cGeo.computeVertexNormals();
      cGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      part("loungePouf", cGeo, { tile: 0.5 });
      part("loungeDetail", colorize(new THREE.TorusGeometry(0.251 * NS, 0.004 * NS, 7, 36).rotateX(Math.PI / 2).translate(CAT_NOOK.x, BASKET_FLOOR_TOP + 0.056 * NS, CAT_NOOK.z), 0xb39a7a), { tile: 1 });

      // Small soft terracotta-rust knit blanket corner draped snugly over the front-right dipped rim with a rounded hanging hem
      const knitU = 24, knitV = 18, kPos = [], kUv = [], kIdx = [];
      const bAngle = Math.atan2(dipDir.y, dipDir.x) - 0.46; // front-right side of the dipped opening
      for (let u = 0; u <= knitU; u++) {
        const fu = u / knitU; // 0 = inside on cushion, 0.50 = crest over dipped rim, 1 = outer drape
        const taper = fu > 0.5 ? 1 - 0.34 * Math.pow((fu - 0.5) / 0.5, 1.3) : 1 - 0.14 * Math.pow(1 - fu / 0.5, 1.5);
        for (let v = 0; v <= knitV; v++) {
          const fv = v / knitV;
          const vMid = (fv - 0.5) * 2; // -1..1
          const ang = bAngle + vMid * 0.387 * taper;
          const dx = Math.cos(ang), dz = Math.sin(ang);
          const rimY = rugTop + .147 * NS - rimDipAt(dx, dz);
          const crest = rimY + .0165 * NS + .001;
          const wave = Math.sin(fv * Math.PI * 5 + .6 * fu) * .0042;
          let rad, py;
          if (fu < .5) {
            const t = fu * 2;
            rad = (.196 + .093 * t) * NS;
            const inner = CUSHION_TOP + .008 + wave * .4;
            py = THREE.MathUtils.lerp(inner, crest, THREE.MathUtils.smoothstep(t, 0, .94));
          } else if (fu <= 2 / 3) {
            const a = (fu - .5) * 3 * Math.PI;
            rad = .289 * NS + .023 * Math.sin(a);
            py = rimY + (crest - rimY) * Math.cos(a);
          } else {
            const t = (fu - 2 / 3) * 3;
            rad = .289 * NS + .023 + (.005 + wave) * t;
            py = THREE.MathUtils.lerp(rimY, rugTop + .048 + .026 * vMid ** 2 + wave, t);
          }
          kPos.push(CAT_NOOK.x + dx * rad, py, CAT_NOOK.z + dz * rad);
          kUv.push(fu * 1.4, fv * 1.1);
          if (u < knitU && v < knitV) {
            const a = u * (knitV + 1) + v;
            kIdx.push(a, a + 1, a + knitV + 1, a + 1, a + knitV + 2, a + knitV + 1);
          }
        }
      }
      const knitGeo = new THREE.BufferGeometry();
      knitGeo.setAttribute("position", new THREE.Float32BufferAttribute(kPos, 3));
      knitGeo.setAttribute("uv", new THREE.Float32BufferAttribute(kUv, 2));
      knitGeo.setIndex(kIdx); knitGeo.computeVertexNormals();
      // Give the knit corner a warm shadow fold gradient
      const kCol = new Float32Array((knitU + 1) * (knitV + 1) * 3), kBase = new THREE.Color(0xc4694b), kFold = new THREE.Color(0x9b4830);
      for (let i = 0; i < kCol.length / 3; i++) {
        const u = Math.floor(i / (knitV + 1)) / knitU, v = (i % (knitV + 1)) / knitV;
        const t = 0.5 + 0.5 * Math.sin(v * Math.PI * 3.0 + u * 2.2);
        const edge = 1 - 0.14 * Math.pow(Math.abs((v - 0.5) * 2), 2);
        const bound = i % (knitV + 1) === 1 || i % (knitV + 1) === knitV - 1 || u === (knitU - 1) / knitU;
        tmp.copy(kBase).lerp(kFold, .5 * (1 - t)).multiplyScalar(edge);
        if (bound) tmp.lerp(cEdge, .24);
        kCol[i * 3] = tmp.r; kCol[i * 3 + 1] = tmp.g; kCol[i * 3 + 2] = tmp.b;
      }
      knitGeo.setAttribute("color", new THREE.BufferAttribute(kCol, 3));
      part("loungePouf", knitGeo, { tile: 1 });
    }
    registerSupport("cat-basket-ground", "ground", { bottomY: rugTop, floorY: rugTop });
    registerSupport("cat-cushion-in-basket", "ground", { bottomY: BASKET_FLOOR_TOP, floorY: BASKET_FLOOR_TOP });
    registerSupport("cat-on-cushion", "ground", { bottomY: CAT_BOTTOM, floorY: CUSHION_TOP, tolerance: 0.010 });

    // 3. Soft woven cream-oatmeal cotton corner rug (+1 mesh) framing the basket, scratching post, and toys
    {
      const makeCatRugTexture = () => {
        const W = 256, H = 256, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
        const g = cv.getContext("2d"); g.clearRect(0, 0, W, H);
        // Main soft oval body
        const cx = W / 2, cy = H / 2, rx = 114, ry = 104;
        // Soft fringe ticks around the oval perimeter
        g.strokeStyle = "#dfd4c1"; g.lineWidth = 2.2;
        for (let i = 0; i < 84; i++) {
          const a = (i / 84) * Math.PI * 2;
          const wobble = 4 + (i % 3) * 1.8;
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * (rx - 1), cy + Math.sin(a) * (ry - 1));
          g.lineTo(cx + Math.cos(a) * (rx + wobble), cy + Math.sin(a) * (ry + wobble));
          g.stroke();
        }
        // Oatmeal cotton fill
        g.fillStyle = "#ece3d4";
        g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill();
        // Subtle woven horizontal grain lines
        g.save(); g.beginPath(); g.ellipse(cx, cy, rx - 1, ry - 1, 0, 0, Math.PI * 2); g.clip();
        for (let y = 0; y < H; y += 3) {
          g.fillStyle = y % 6 === 0 ? "rgba(182,165,138,0.16)" : "rgba(255,250,240,0.18)";
          g.fillRect(0, y, W, 1.5);
        }
        for (let x = 0; x < W; x += 5) {
          g.fillStyle = "rgba(165,148,122,0.08)";
          g.fillRect(x, 0, 1, H);
        }
        g.restore();
        // Muted sage & terracotta concentric border bands
        g.strokeStyle = "#7d8d72"; g.lineWidth = 7;
        g.beginPath(); g.ellipse(cx, cy, rx - 13, ry - 12, 0, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = "#c06e52"; g.lineWidth = 4;
        g.beginPath(); g.ellipse(cx, cy, rx - 24, ry - 22, 0, 0, Math.PI * 2); g.stroke();
        g.strokeStyle = "rgba(220,206,184,0.65)"; g.lineWidth = 2; g.setLineDash([4, 4]);
        g.beginPath(); g.ellipse(cx, cy, rx - 31, ry - 29, 0, 0, Math.PI * 2); g.stroke();
        const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAnisotropy;
        return tex;
      };
      const catRugMat = new THREE.MeshStandardMaterial({ map: makeCatRugTexture(), alphaTest: 0.4, roughness: 0.96, side: THREE.DoubleSide });
      add("cat-nook-rug", new THREE.PlaneGeometry(.94, 1.18).rotateX(-Math.PI / 2).rotateY(-.08), catRugMat, -2.73, rugTop, 3.00, { cast: false, receive: true });
    }

    // 4. Rounded olive silicone spill-guard mat + Nordic honey-oak elevated twin-bowl feeding stand
    const MAT = { x: -2.06, z: 3.30, w: 0.48, d: 0.30, t: 0.004 }, MAT_TOP = NOOK_FLOOR + MAT.t;
    part("olive", roundedBox(MAT.w, MAT.d, MAT.t, 0.036, 0.0016, 6).rotateX(-Math.PI / 2).translate(MAT.x, NOOK_FLOOR + MAT.t / 2, MAT.z), { tile: 0.6 });
    {
      // Smooth continuous rounded perimeter lip
      const hw = MAT.w / 2 - 0.005, hd = MAT.d / 2 - 0.005, cr = 0.032;
      const corners = [
        [hw - cr, hd - cr, 0],
        [-hw + cr, hd - cr, Math.PI / 2],
        [-hw + cr, -hd + cr, Math.PI],
        [hw - cr, -hd + cr, Math.PI * 1.5],
      ];
      const lipPts = [];
      for (const [cx, cz, a0] of corners) {
        for (let k = 0; k <= 5; k++) {
          const a = a0 + (k / 5) * (Math.PI / 2);
          lipPts.push(new THREE.Vector3(MAT.x + cx + Math.cos(a) * cr, MAT_TOP + 0.0022, MAT.z + cz + Math.sin(a) * cr));
        }
      }
      part("olive", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lipPts, true), 64, 0.0032, 6, true), { tile: 0.6 });
    }
    registerSupport("cat-mat-ground", "ground", { bottomY: NOOK_FLOOR, floorY: NOOK_FLOOR });
    addContactShadow(CAT_NOOK.x, CAT_NOOK.z, 0.78, 0.78, rugTop + .0006);
    addContactShadow(MAT.x, MAT.z, 0.52, 0.34, NOOK_FLOOR + 0.001);
    const matSurface = { shape: "rect", x0: MAT.x - MAT.w / 2, x1: MAT.x + MAT.w / 2, z0: MAT.z - MAT.d / 2, z1: MAT.z + MAT.d / 2, y: MAT_TOP };

    const BOWL = [[0, 0], [0.046, 0], [0.060, 0.010], [0.066, 0.040], [0.063, 0.046], [0.056, 0.044], [0.054, 0.014], [0, 0.010]];
    const foodBowl = { x: -2.17, z: 3.30, scale: 1, opening: .0625 * NS };
    const waterBowl = { x: -1.955, z: 3.30, opening: .055 };
    // Honey-oak elevated twin-bowl stand (0.415 × 0.210 m, top deck 56 mm above the mat, cutouts match each shoulder)
    const STAND_W = 0.415, STAND_D = 0.210, STAND_T = 0.014, STAND_TOP = MAT_TOP + 0.056, STAND_BOTTOM = STAND_TOP - STAND_T;
    {
      const sw = STAND_W / 2, sd = STAND_D / 2, sr = 0.024;
      const deckShape = new THREE.Shape();
      deckShape.moveTo(-sw + sr, -sd); deckShape.lineTo(sw - sr, -sd); deckShape.quadraticCurveTo(sw, -sd, sw, -sd + sr);
      deckShape.lineTo(sw, sd - sr); deckShape.quadraticCurveTo(sw, sd, sw - sr, sd);
      deckShape.lineTo(-sw + sr, sd); deckShape.quadraticCurveTo(-sw, sd, -sw, sd - sr);
      deckShape.lineTo(-sw, -sd + sr); deckShape.quadraticCurveTo(-sw, -sd, -sw + sr, -sd);
      for (const b of [foodBowl, waterBowl]) {
        const hole = new THREE.Path();
        hole.absarc(b.x - MAT.x, -(b.z - MAT.z), b.opening, 0, Math.PI * 2, true);
        deckShape.holes.push(hole);
      }
      const deck = new THREE.ExtrudeGeometry(deckShape, { depth: STAND_T - 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 24 });
      deck.rotateX(-Math.PI / 2);
      deck.translate(MAT.x, STAND_BOTTOM + 0.002, MAT.z);
      deck.computeVertexNormals();
      part("oak", deck, { tile: 0.45 });
      // Four slim slightly splayed honey-oak legs from MAT_TOP up into the deck underside
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          part("oak", rodGeometry(
            [MAT.x + sx * (sw - 0.022), MAT_TOP, MAT.z + sz * (sd - 0.022)],
            [MAT.x + sx * (sw - 0.032), STAND_BOTTOM + 0.006, MAT.z + sz * (sd - 0.032)],
            0.0095, 10
          ), { tile: 0.45 });
        }
      }
      registerSupport("cat-feeder-stand-on-mat", "rest", { base: { x: MAT.x, y: MAT_TOP, z: MAT.z, radius: 0.09 }, surface: matSurface });
    }
    const standSurface = { shape: "rect", x0: MAT.x - STAND_W / 2, x1: MAT.x + STAND_W / 2, z0: MAT.z - STAND_D / 2, z1: MAT.z + STAND_D / 2, y: STAND_TOP };
    const foodBowlBaseY = STAND_TOP - 0.034 * foodBowl.scale * NS;
    part("ceramic", lathe(BOWL, 24, foodBowl.x, foodBowlBaseY, foodBowl.z), { tile: .5 });
    part("loungeDetail", colorize(new THREE.TorusGeometry(.0615 * NS, .0026 * NS, 6, 28).rotateX(Math.PI / 2)
      .translate(foodBowl.x, foodBowlBaseY + .0455 * NS, foodBowl.z), 0x8c7056), { tile: 1 });
    registerSupport("cat-food-bowl-on-stand", "rest", { base: { x: foodBowl.x, y: STAND_TOP, z: foodBowl.z, radius: .060 * NS }, surface: standSurface });
    // kibble: full mound of dry food pellets sitting inside the elevated food bowl
    { const floorY = foodBowlBaseY + 0.010 * foodBowl.scale * NS;
      const rimY = foodBowlBaseY + 0.046 * foodBowl.scale * NS, inner = 0.054 * foodBowl.scale * NS + 0.006, top = rimY + 0.006;
      const mound = new THREE.LatheGeometry([[inner, floorY + 0.004], [0.050, top - 0.018], [0.036, top - 0.008], [0.018, top - 0.002], [0, top]].map(([r, h]) => new THREE.Vector2(r, h - floorY)), 20).translate(foodBowl.x, floorY, foodBowl.z);
      { const pos = mound.attributes.position, uv = mound.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, 0.5 + (pos.getX(i) - foodBowl.x) / (2 * inner), 0.5 + (pos.getZ(i) - foodBowl.z) / (2 * inner)); }
      const kibbleTexture = (() => {
        const canvas = document.createElement("canvas"); canvas.width = canvas.height = 256; const g = canvas.getContext("2d");
        g.fillStyle = "#3a200f"; g.fillRect(0, 0, 256, 256);
        let seed = 68; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 260; i++) {
          const x = rnd() * 256, y = rnd() * 256, a = rnd() * Math.PI, rx = 7 + rnd() * 3, ry = 5 + rnd() * 2, tone = rnd();
          g.save(); g.translate(x, y); g.rotate(a);
          g.fillStyle = tone < 0.33 ? "#7a4422" : tone < 0.66 ? "#8c5129" : "#6a3a1c"; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = "rgba(255,214,160,.28)"; g.beginPath(); g.ellipse(-rx * 0.3, -ry * 0.35, rx * 0.45, ry * 0.32, 0, 0, Math.PI * 2); g.fill();
          g.strokeStyle = "rgba(30,14,5,.75)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-rx * 0.7, 0); g.quadraticCurveTo(0, ry * 0.25, rx * 0.7, 0); g.stroke();
          g.restore();
        }
        const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = maxAnisotropy; return texture;
      })();
      add("cat-kibble", mound, new THREE.MeshStandardMaterial({ map: kibbleTexture, bumpMap: kibbleTexture, bumpScale: 1.4, roughness: 0.62 }), 0, 0, 0, { cast: false });
      registerSupport("cat-kibble-in-bowl", "rest", { base: { x: foodBowl.x, y: floorY + 0.0003, z: foodBowl.z, radius: inner - 0.002 }, surface: { shape: "circle", x: foodBowl.x, z: foodBowl.z, radius: inner + 0.002, y: floorY } });
    }
    // TradeRadar's 16 cm travel bowl, open on the oak feeder. The lower
    // step bears on the cutout while the carabiner hangs outside the board.
    {
      const { x, z, opening } = waterBowl;
      const y = STAND_TOP;
      // Millimetres, with the bearing face at zero.
      const rings = [[0,-15],[44,-15],[48,-14],[49,-12],[51,-5],[51,0],
        [59,0],[61,1],[62,3],[62,5],[59,6],[61,9],[64,17],[64,19],
        [68,19],[70,20],[71,22],[71,24],[68,25],[70,29],[73,38],
        [77,38],[79,39],[80,41],[80,47],[79,50],[77,51],[73,51],[71,50],[70,48],
        [70,41],[64,26],[64,22],[58,8],[57,3],[46,-9],[0,-9]];
      const shell = new THREE.LatheGeometry(rings.map(([r,h]) => new THREE.Vector2(r/1000, h/1000)), 48);
      const sky = 0x10aef9, tint = colorize(shell, sky);
      const colours = tint.attributes.color;
      for (let i = 0; i < colours.count; i++) {
        const row = i % rings.length;
        const shade = [4,5,6,10,13,14,18,20,21].includes(row) ? .62 : row > 29 ? .74 : 1;
        colours.setXYZ(i, colours.getX(i)*shade, colours.getY(i)*shade, colours.getZ(i)*shade);
      }
      const ear = new THREE.Shape();
      ear.moveTo(.075,-.013); ear.lineTo(.106,-.01); ear.absarc(.106,0,.010,-Math.PI/2,Math.PI/2);
      ear.lineTo(.075,.013); ear.closePath();
      const eye = new THREE.Path();
      eye.absarc(.106,0,.0055,0,Math.PI*2,true); ear.holes.push(eye);
      const tab = new THREE.ExtrudeGeometry(ear, { depth: .006, bevelSegments: 2, bevelSize: .0009, bevelThickness: .001, curveSegments: 12 });
      tab.rotateX(-Math.PI / 2).translate(0,.041,0);
      const badge = shibaBadge().scale(.7,.7,.7).translate(0,.044,.0798).rotateY(2.60);
      const body = mergeGeometries([tint, colorize(tab, sky), indexed(badge)]);
      const mesh = add("radar-bowl", body, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, envMap: reflectionEnv, envMapIntensity: .46 }), x,y,z);
      // A single wire through the eye, with its sliding sleeve and pivot.
      const loop = [[106,44],[107,50],[112,54],[120,54],[125,50],[126,42],
        [126,8],[124,0],[117,-4],[110,-2],[106,5],[106,16],[106,32]];
      const wire = new THREE.CatmullRomCurve3(loop.map(([dx,h]) => new THREE.Vector3(x + dx/1000, y + h/1000, z)), true);
      part("gold", new THREE.TubeGeometry(wire, 36, .0019, 8, true));
      part("brassRail", new THREE.CylinderGeometry(.0025,.0025,.019,10).translate(x + .126,y + .024,z));
      part("gold", new THREE.CylinderGeometry(.003,.003,.006,10).rotateX(Math.PI / 2).translate(x + .126,y + .013,z));
      const surface = [[0,40],[4,40.1],[7,40.4],[10,39.85],[13,40.2],[16,39.8],[20,40.25],[24,39.91],
        [30,40.15],[37,39.91],[44,40.1],[53,39.95],[60,40],[66,40],[69,40.4],[70,40.9]];
      const water = new THREE.LatheGeometry(surface.slice().reverse().map(([r,h]) => new THREE.Vector2(r/1000,h/1000)), 40);
      // A top surface facing +Y and a raised meniscus meeting the silicone.
      const pool = new THREE.MeshStandardMaterial({
        color: 0x468aba, roughness: .12, metalness: .28, envMap: reflectionEnv, envMapIntensity: .32,
      });
      // Reflect the bright mullions across the moving view of the ripple normals.
      pool.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
          vec3 ray = reflect(-normalize(vViewPosition), normal);
          float glint = smoothstep(.80, .99, cos(22. * ray.x - 4. * ray.y));
          float window = smoothstep(.0, .40, ray.x + .24) * smoothstep(.15, .6, ray.y);
          outgoingLight += vec3(.36, .31, .23) * window * (.15 + .85 * glint);
          #include <opaque_fragment>`);
      };
      add("radar-water", water, pool, x, y, z, { cast: false });
      shell.computeBoundingBox();
      const foot = rings[5][0] / 1000, shoulder = rings[6][0] / 1000;
      radarBowlFit = {
        diameterMm: shell.boundingBox.getSize(new THREE.Vector3()).x * 1000,
        matGapMm: (mesh.position.y + shell.boundingBox.min.y - MAT_TOP) * 1000,
        seatMm: (shoulder - opening) * 1000, slotMm: (opening - .002 - foot) * 1000,
        clipGapMm: (x + .106 - .0019 - standSurface.x1) * 1000,
        waterFreeboardMm: rings[26][1] - surface[surface.length - 1][1],
      };
      registerSupport("cat-water-bowl-on-stand", "rest", { base: { x, y, z, radius: shoulder }, surface: standSurface });
    }

    // 5. Boutique mini oak-and-sisal scratching post, lush cat grass pot on saucer, glossy treat jar, and richer play toys
    { const F0 = NOOK_FLOOR, things = [];
      const tint = (geometry, hex) => { things.push(colorize(geometry, hex)); };

      // Mini oak-and-sisal scratching post (clear of floor lamp at (-2.88, 2.00) and left wall at -3.18)
      { const S = { x: -2.94, z: 2.40 };
        part("oak", new THREE.LatheGeometry([[0, 0], [0.115, 0], [0.115, 0.016], [0.109, 0.022], [0, 0.022]].map(([r, h]) => new THREE.Vector2(r, h)), 28).translate(S.x, F0, S.z), { tile: 0.45 });
        addContactShadow(S.x, S.z, 0.28, 0.28, F0 + 0.001);
        // One continuous sisal winding. Only the visible rope surface
        // is needed between the two oak end caps.
        const turns = 26, pitch = .293 / turns;
        const coils = [];
        for (let i = 0; i < turns; i++) {
          for (const [r,t] of [[.039,0],[.044,.27],[.0446,.55],[.043,.83]]) {
            coils.push(new THREE.Vector2(r, (i + t) * pitch));
          }
        }
        coils.push(new THREE.Vector2(.039, turns * pitch));
        const rope = colorize(new THREE.LatheGeometry(coils, 16), 0xdcc49d);
        const { position, color, uv } = rope.attributes;
        for (let i = 0; i < position.count; i++) {
          const along = position.getY(i) / pitch;
          position.setY(i, position.getY(i) + pitch * (uv.getX(i) - .5) * THREE.MathUtils.smoothstep(Math.min(along, turns - along), 0, 1.5));
          const value = [.60, .86, 1, .94][(i % coils.length) % 4];
          color.setXYZ(i, color.getX(i) * value, color.getY(i) * value, color.getZ(i) * value);
        }
        rope.computeVertexNormals();
        part("loungeDetail", rope.translate(S.x, F0 + .022, S.z), { tile: 1 });
        // Rounded honey-oak top cap
        part("oak", new THREE.LatheGeometry([[0, 0], [0.056, 0], [0.056, 0.012], [0.048, 0.018], [0, 0.018]].map(([r, h]) => new THREE.Vector2(r, h)), 24).translate(S.x, F0 + 0.315, S.z), { tile: 0.45 });
        // Dangling rust-red felt pom-pom on a curved twine cord
        const cordCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(S.x + 0.040, F0 + 0.316, S.z + 0.030),
          new THREE.Vector3(S.x + 0.056, F0 + 0.278, S.z + 0.044),
          new THREE.Vector3(S.x + 0.060, F0 + 0.240, S.z + 0.048),
        ]);
        tint(new THREE.TubeGeometry(cordCurve, 10, 0.0022, 5, false), 0xc4aa7e);
        tint(new THREE.SphereGeometry(0.020, 14, 10).translate(S.x + 0.060, F0 + 0.228, S.z + 0.048), 0xc25438);
        registerSupport("cat-scratcher-ground", "ground", { bottomY: F0, floorY: F0 }); }

      // Yarn ball (r 42 mm) with five crisscrossed wound bands and a fuller curled trailing thread
      const BALL = { x: -2.50, z: 2.655, r: 0.042 }, ballY = rugTop + BALL.r;
      tint(new THREE.SphereGeometry(BALL.r, 20, 14).translate(BALL.x, ballY, BALL.z), 0xb8553a);
      for (const [rx, ry, hex] of [
        [0.5, 0.2, 0xd9805c],
        [-0.7, 1.1, 0xc86546],
        [0.2, 2.1, 0xd9805c],
        [1.15, 0.85, 0x9f432b],
        [-0.35, 2.65, 0xe08f6b],
      ]) tint(new THREE.TorusGeometry(BALL.r + 0.0007, 0.0018, 5, 28).rotateX(Math.PI / 2 + rx).rotateY(ry).translate(BALL.x, ballY, BALL.z), hex);
      { const dir = new THREE.Vector3(-0.35, -0.45, 0.82).normalize(), start = new THREE.Vector3(BALL.x, ballY, BALL.z).addScaledVector(dir, BALL.r - 0.0005), yT = rugTop + 0.0035;
        const curve = new THREE.CatmullRomCurve3([
          start,
          new THREE.Vector3(-2.532, yT, 2.695),
          new THREE.Vector3(-2.585, yT, 2.742),
          new THREE.Vector3(-2.622, yT, 2.716),
          new THREE.Vector3(-2.655, yT, 2.768),
          new THREE.Vector3(-2.615, yT, 2.812),
        ]);
        tint(new THREE.TubeGeometry(curve, 36, 0.0035, 5), 0xb8553a); }
      registerSupport("cat-yarn-ball-ground", "ground", { bottomY: ballY - BALL.r, floorY: rugTop });

      // Small grey felt mouse with outer grey ear shells, pink inner ears, dark eyes, pink nose, whiskers and curled tail
      { const MOUSE = { x: -2.28, z: 2.52, yaw: 0.72 };
        const body = new THREE.SphereGeometry(1, 16, 10).scale(0.052, 0.026, 0.030).translate(0, 0.026, 0);
        const outerEars = [-1, 1].map((side) => colorize(new THREE.SphereGeometry(1, 10, 8).scale(0.0145, 0.0165, 0.0038).rotateX(side * 0.5).translate(0.0185, 0.0465, side * 0.0205), 0x868c96));
        const innerEars = [-1, 1].map((side) => colorize(new THREE.SphereGeometry(1, 10, 8).scale(0.011, 0.0125, 0.0026).rotateX(side * 0.5).translate(0.0205, 0.046, side * 0.0185), 0xd9a6a2));
        const nose = colorize(new THREE.SphereGeometry(0.0052, 8, 6).translate(0.051, 0.025, 0), 0xe3a09c);
        const eyes = [-1, 1].map((side) => colorize(new THREE.SphereGeometry(0.0032, 8, 6).translate(0.036, 0.032, side * 0.014), 0x1d1d22));
        const whiskers = [-1, 1].flatMap((side) => [
          colorize(rodGeometry([0.043, 0.024, side * 0.008], [0.052, 0.027, side * 0.032], 0.0007, 4), 0xe8e2d8),
          colorize(rodGeometry([0.043, 0.022, side * 0.008], [0.051, 0.019, side * 0.031], 0.0007, 4), 0xe8e2d8),
        ]);
        const tail = colorize(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.050, 0.014, 0), new THREE.Vector3(-0.086, 0.007, 0.022), new THREE.Vector3(-0.118, 0.0035, -0.012)]), 12, 0.0022, 5), 0xd1928f);
        for (const g of [colorize(body, 0x9a9fa8), ...outerEars, ...innerEars, nose, ...eyes, ...whiskers, tail]) things.push(g.rotateY(MOUSE.yaw).translate(MOUSE.x, F0, MOUSE.z));
        registerSupport("cat-felt-mouse-ground", "ground", { bottomY: F0, floorY: F0 }); }

      // Mini wooden cat teaser wand resting on the floor near the mouse
      { const W0 = [-2.36, F0 + 0.0035, 2.74], W1 = [-2.12, F0 + 0.0035, 2.86];
        part("oak", rodGeometry(W0, W1, 0.0032, 8), { tile: 0.45 });
        const stringCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(W1[0], W1[1], W1[2]),
          new THREE.Vector3(-2.06, F0 + 0.003, 2.84),
          new THREE.Vector3(-2.02, F0 + 0.003, 2.79),
        ]);
        tint(new THREE.TubeGeometry(stringCurve, 10, 0.0014, 4, false), 0xd8cdb8);
        part("gold", new THREE.SphereGeometry(0.006, 10, 8).translate(-2.02, F0 + 0.006, 2.79), { tile: 1 });
        // Three soft curved felt feather ribbons fanning gently on the floor
        for (const [dx, dz, hex] of [
          [0.048, -0.018, 0xf2e6d0],
          [0.056, 0.004, 0xc96548],
          [0.042, 0.022, 0xe8d5b7],
        ]) {
          const fc = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-2.02, F0 + 0.003, 2.79),
            new THREE.Vector3(-2.02 + dx * 0.55, F0 + 0.007, 2.79 + dz * 0.55),
            new THREE.Vector3(-2.02 + dx, F0 + 0.0025, 2.79 + dz),
          ]);
          tint(new THREE.TubeGeometry(fc, 8, 0.0038, 5, false).scale(1, 0.45, 1).translate(0, F0 * 0.55, 0), hex);
        }
        registerSupport("cat-wand-ground", "ground", { bottomY: F0, floorY: F0 }); }

      // Glossy glazed ceramic treat jar with oak wood lid & knob, teal band, silicone gasket ring and paw print
      { const J = { x: -1.62, z: 3.34, yaw: 2.356 };
        part("ceramic", new THREE.LatheGeometry([[0, 0], [0.046, 0], [0.052, 0.010], [0.054, 0.070], [0.050, 0.115], [0.040, 0.125], [0, 0.125]].map(([r, h]) => new THREE.Vector2(r, h)), 28).translate(J.x, F0, J.z), { tile: 0.5 });
        part("loungeDetail", colorize(new THREE.CylinderGeometry(0.0548, 0.0548, 0.022, 28, 1, true).translate(J.x, F0 + 0.044, J.z), 0x4f7f7a), { tile: 1 });
        tint(new THREE.TorusGeometry(0.0425, 0.0024, 6, 24).rotateX(Math.PI / 2).translate(J.x, F0 + 0.1245, J.z), 0xe6d9be);
        part("oak", new THREE.LatheGeometry([[0, 0.125], [0.043, 0.125], [0.045, 0.133], [0.036, 0.139], [0, 0.139]].map(([r, h]) => new THREE.Vector2(r, h)), 28).translate(J.x, F0, J.z), { tile: 0.45 });
        part("oak", new THREE.SphereGeometry(0.0105, 12, 8).translate(J.x, F0 + 0.148, J.z), { tile: 0.45 });
        const paw = [[0, 0.0, 0.0085, 0.0062], [-0.0105, 0.0105, 0.0042, 0.0042], [-0.0035, 0.0145, 0.0042, 0.0042], [0.0035, 0.0145, 0.0042, 0.0042], [0.0105, 0.0105, 0.0042, 0.0042]];
        for (const [dx, dy, sx, sy] of paw) tint(new THREE.SphereGeometry(1, 8, 6).scale(sx, sy, 0.0016).translate(dx, dy - 0.004, 0.0552).rotateY(J.yaw).translate(J.x, F0 + 0.090, J.z), 0x3d3a36);
        registerSupport("cat-treat-jar-ground", "ground", { bottomY: F0, floorY: F0 }); }

      add("cat-corner-things", mergeGeometries(things), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), 0, 0, 0, { cast: false });

      // Lush cat grass pot on matching terracotta drip saucer with pale soil pebbles
      { const P = { x: -2.94, z: 2.70 }, saucerH = .009, soilY = rugTop + saucerH + 0.096;
        part("terracotta", new THREE.LatheGeometry([[0, 0], [0.064, 0], [0.071, 0.006], [0.074, 0.016], [0.068, 0.016], [0.063, 0.009], [0, 0.009]].map(([r, h]) => new THREE.Vector2(r, h)), 24).translate(P.x, rugTop, P.z), { tile: 0.5 });
        part("terracotta", new THREE.LatheGeometry([[0, 0], [0.050, 0], [0.058, 0.012], [0.074, 0.100], [0.080, 0.108], [0.080, 0.116], [0.074, 0.116], [0.070, 0.104], [0, 0.092]].map(([r, h]) => new THREE.Vector2(r, h)), 22).translate(P.x, rugTop + saucerH, P.z), { tile: 0.5 });
        part("soil", new THREE.CylinderGeometry(0.069, 0.069, 0.004, 20).translate(P.x, soilY, P.z), { tile: 0.5 });
        for (const [px, pz, pr, col] of [
          [-0.028, 0.018, 0.007, 0xcbc0ab],
          [0.032, -0.015, 0.006, 0xbab09b],
          [0.010, 0.034, 0.0065, 0xd4c8b4],
          [-0.018, -0.030, 0.0055, 0xa89d8a],
        ]) part("loungeDetail", colorize(new THREE.SphereGeometry(pr, 8, 6).scale(1.2, 0.55, 0.9).translate(P.x + px, soilY + 0.003, P.z + pz), col), { tile: 1 });
        let seed = 4107; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 56; i++) {
          const a = rnd() * Math.PI * 2, rad = Math.sqrt(rnd()) * 0.058, h = 0.11 + rnd() * 0.11, lean = 0.11 + rnd() * 0.25, w = 0.0034;
          const bx = P.x + Math.cos(a) * rad, bz = P.z + Math.sin(a) * rad, ox = Math.cos(a), oz = Math.sin(a), px = -oz * w, pz = ox * w;
          const y0 = soilY + 0.002, mid = h * 0.55, tipOut = lean * h * 1.65, midOut = lean * h * 0.55;
          const verts = [bx - px, y0, bz - pz, bx + px, y0, bz + pz, bx + ox * midOut - px * 0.7, y0 + mid, bz + oz * midOut - pz * 0.7, bx + ox * midOut + px * 0.7, y0 + mid, bz + oz * midOut + pz * 0.7, bx + ox * tipOut, y0 + h, bz + oz * tipOut];
          const blade = new THREE.BufferGeometry(); blade.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3)); blade.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); blade.computeVertexNormals();
          blade.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(10).fill(0), 2));
          part(i % 3 ? "leaf" : "leafDark", blade, { tile: 1 });
        }
        registerSupport("cat-grass-pot-ground", "ground", { bottomY: rugTop, floorY: rugTop }); }
    }
    // the sun on the basket: two soft additive patches (cushion height and floor) and a little warmth on the cat; hidden until a mood with sun asks for them
    { const canvas = document.createElement("canvas"); canvas.width = 128; canvas.height = 128; const g = canvas.getContext("2d");
      const wash = g.createRadialGradient(64, 64, 0, 64, 64, 64); wash.addColorStop(0, "rgba(255,236,196,0.70)"); wash.addColorStop(0.32, "rgba(255,220,160,0.38)"); wash.addColorStop(0.68, "rgba(255,206,140,0.12)"); wash.addColorStop(1, "rgba(255,196,120,0)");
      g.fillStyle = wash; g.fillRect(0, 0, 128, 128);
      const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
      const onCushion = new THREE.PlaneGeometry(0.56, 0.56).rotateX(-Math.PI / 2).translate(CAT_NOOK.x, CUSHION_TOP + 0.002, CAT_NOOK.z);
      const onFloor = new THREE.PlaneGeometry(0.92, 0.62).rotateX(-Math.PI / 2).rotateY(-0.48).translate(CAT_NOOK.x + 0.10, rugTop + .001, CAT_NOOK.z - .30);
      const patch = new THREE.Mesh(mergeGeometries([onCushion, onFloor].map((geometry) => (geometry.index ? geometry.toNonIndexed() : geometry))), new THREE.MeshBasicMaterial({ map: texture, color: new THREE.Color(1.0, 0.68, 0.30), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: true }));
      patch.name = "cat-sun-patch"; patch.renderOrder = 2; patch.visible = false; patch.castShadow = false; patch.receiveShadow = false; patch.raycast = () => {}; scene.add(patch);
      let level = 0;
      const warmCat = () => { const m = catRef.group?.userData.sunMaterial; if (m) { m.emissive.setRGB(1.0, 0.55, 0.22); m.emissiveIntensity = level * .065; } };
      catRef.setSun = (next, instant) => { level = next; patch.visible = next > 0.03; patch.material.opacity = next * .18; warmCat(); if (instant) render(); };
      catRef.warmCat = warmCat; }
    // the cat itself: one mesh, loaded after the first frame
    afterFirstFrame.push(() => import("./cat.js?v=auto").then(({ loadCat }) => loadCat()).then((cat) => {
      cat.position.set(CAT_NOOK.x, CAT_BOTTOM, CAT_NOOK.z); cat.rotation.y = CAT_YAW; cat.scale.setScalar(NS); scene.add(cat); catRef.group = cat; cat.traverse((o) => { if (o.isMesh && !cat.userData.sunMaterial) cat.userData.sunMaterial = o.material; }); catRef.warmCat?.(); catRef.cushionTop = CUSHION_TOP; catRef.scale = NS; dirtyShadows(); render();
    }).catch((error) => console.warn("the cat did not load", error)));

    // The quiet companion stands on a low matte-black wireless charging dock with a warm-amber ring light.
    const loungeRobotSpot = { x: 1.15, y: 0.020, z: 0.72, yaw: -1.35 };
    part("black", new THREE.CylinderGeometry(0.155, 0.165, 0.008, 28).translate(loungeRobotSpot.x, 0.012 + 0.004, loungeRobotSpot.z), { tile: 1 });
    part("steel", new THREE.TorusGeometry(0.156, 0.0022, 5, 28).rotateX(Math.PI / 2).translate(loungeRobotSpot.x, 0.0195, loungeRobotSpot.z), { tile: 1 });
    part("robotGlow", colorize(new THREE.TorusGeometry(0.138, 0.0026, 5, 28).rotateX(Math.PI / 2).translate(loungeRobotSpot.x, 0.0205, loungeRobotSpot.z), 0xffc15a), { tile: 1 });
    registerSupport("lounge-companion-dock-ground", "ground", { bottomY: 0.012, floorY: 0.012 });
    addContactShadow(loungeRobotSpot.x, loungeRobotSpot.z, 0.36, 0.34, 0.013);
    afterFirstFrame.push(() => import("./lounge-companion.js?v=auto")
      .then(({ loadLoungeCompanion }) => loadLoungeCompanion(loungeRobotSpot))
      .then((companion) => {
        companion.userData.baseY = companion.position.y;
        companion.userData.baseYaw = companion.rotation.y;
        loungeCompanionRef = companion;
        companion.userData.setFace?.(robotFace.state().state);
        scene.add(companion);
        render();
      })
      .catch((error) => console.warn("Lounge companion did not load", error)));

    rugRef.loungeDefault = makeRugTexture(true);
    rugRef.lounge = new THREE.MeshStandardMaterial({ map: rugRef.loungeDefault, roughness: 1 });
    // The Lounge rug opens as the terracotta, olive and cream geometric rug (Paul, 2026-11-16: more colour and a designer's hand): it repeats the wainscot, the pouf and the armchair. It
    // loads after the first frame (the jute weave shows until then). A rug picked from the older four still dresses both rugs, and the new rectangles leave this one alone.
    afterFirstFrame.push(() => altTexture(LOOK_GROUPS.rug.abstract, true, [1, 1], (t) => {
      rugRef.loungeDefault = t;
      if (!LOOK_GROUPS.rug[currentLook.rug] || WINDOW_RUG_RECTS[currentLook.rug] || currentLook.rug === "weave") { rugRef.lounge.map = t; rugRef.lounge.needsUpdate = true; render(); }
    }));
    add("lounge-rug", new THREE.PlaneGeometry(loungeRug.width, loungeRug.depth).rotateX(-Math.PI / 2),
      rugRef.lounge, loungeRug.x, loungeRug.y, loungeRug.z, { cast: false });
  }
  // Kyoto-style slow drip tower: its 22 x 18 cm plinth sits fully inside the measured stone top.
  const DRIP = Object.freeze({ x: -2.41, z: BACK + 0.36, width: 0.22, depth: 0.18, height: 0.6, barTop: BACK_BAR.height });
  registerSupport("drip-tower-on-back-bar", "rest", { base: { x: DRIP.x, y: DRIP.barTop, z: DRIP.z, radius: DRIP.width / 2 }, surface: backBarSupport });
  const dripBaseY = DRIP.barTop, dripBaseThickness = 0.022, dripBaseTop = dripBaseY + dripBaseThickness;
  const dripTopY = dripBaseY + DRIP.height, dripFrameX = [DRIP.x - 0.097, DRIP.x + 0.097];
  const boxAt = (key, width, height, depth, x, y, z, tile = 0.45) => part(key, new THREE.BoxGeometry(width, height, depth).translate(x, y, z), { tile });
  boxAt("oak", DRIP.width, dripBaseThickness, DRIP.depth, DRIP.x, dripBaseY + dripBaseThickness / 2, DRIP.z);
  // Both uprights enter the plinth and the top rail; the receiver itself sits on the plinth.
  for (const x of dripFrameX) boxAt("oak", 0.025, 0.585, 0.025, x, dripBaseY + 0.01 + 0.585 / 2, DRIP.z);
  boxAt("oak", DRIP.width, 0.035, 0.03, DRIP.x, dripTopY - 0.0175, DRIP.z);
  // A cross-arm supports the grounds chamber; side arms carry the upper vessel's oak cradle.
  boxAt("oak", DRIP.width - 0.025, 0.014, 0.022, DRIP.x, 1.185, DRIP.z - 0.058);
  for (const sign of [-1, 1]) boxAt("oak", 0.064, 0.012, 0.014, DRIP.x + sign * 0.065, 1.343, DRIP.z);
  part("oak", new THREE.TorusGeometry(0.045, 0.005, 6, 28).rotateX(Math.PI / 2).translate(DRIP.x, 1.343, DRIP.z), { tile: 0.35 });

  const dripWaterY = 1.392, dripPowderBottom = 1.19, dripPowderTop = 1.31, dripReceiverY = dripBaseTop;
  part("glass", new THREE.SphereGeometry(0.065, 22, 16).translate(DRIP.x, dripWaterY, DRIP.z), { tile: 1 });
  const reservoirFill = new THREE.LatheGeometry(
    [[0, -0.049], [0.018, -0.049], [0.033, -0.042], [0.044, -0.027], [0.052, -0.006], [0.054, 0.009], [0.052, 0.013], [0, 0.013]].map(([r, y]) => new THREE.Vector2(r, y)), 20,
  ).translate(DRIP.x, dripWaterY, DRIP.z);
  part("water", reservoirFill, { tile: 1 });
  part("glass", new THREE.CylinderGeometry(0.011, 0.011, 0.036, 12).translate(DRIP.x, dripWaterY - 0.074, DRIP.z), { tile: 1 });
  part("gold", new THREE.CylinderGeometry(0.006, 0.006, 0.018, 12).translate(DRIP.x, dripWaterY - 0.093, DRIP.z), { tile: 1 });
  part("gold", new THREE.CylinderGeometry(0.003, 0.003, 0.022, 10).rotateZ(Math.PI / 2).translate(DRIP.x, dripWaterY - 0.091, DRIP.z), { tile: 1 });
  part("gold", new THREE.SphereGeometry(0.006, 10, 8).translate(DRIP.x + 0.012, dripWaterY - 0.091, DRIP.z), { tile: 1 });

  part("glass", new THREE.CylinderGeometry(0.04, 0.04, dripPowderTop - dripPowderBottom, 22, 1, true).translate(DRIP.x, (dripPowderTop + dripPowderBottom) / 2, DRIP.z), { tile: 1 });
  for (const y of [dripPowderBottom, dripPowderTop]) part("glass", new THREE.TorusGeometry(0.04, 0.0025, 5, 24).rotateX(Math.PI / 2).translate(DRIP.x, y, DRIP.z), { tile: 1 });
  part("oak", new THREE.TorusGeometry(0.041, 0.004, 5, 24).rotateX(Math.PI / 2).translate(DRIP.x, dripPowderBottom, DRIP.z), { tile: 0.35 });
  const coffeeMound = new THREE.LatheGeometry(
    [[0, 0], [0.024, 0], [0.034, 0.009], [0.036, 0.019], [0.028, 0.028], [0.014, 0.034], [0, 0.036]].map(([r, y]) => new THREE.Vector2(r, y)), 18,
  ).translate(DRIP.x, dripPowderBottom + 0.003, DRIP.z);
  part("croissant", colorize(coffeeMound, 0x3a2117), { tile: 0.2 });
  part("black", new THREE.CircleGeometry(0.037, 20).rotateX(-Math.PI / 2).translate(DRIP.x, dripPowderBottom + 0.002, DRIP.z), { tile: 0.2 });

  const receiverProfile = [
    [0, 0], [0.025, 0], [0.041, 0.006], [0.05, 0.019], [0.05, 0.047], [0.045, 0.063], [0.031, 0.081], [0.019, 0.091],
    [0.018, 0.137], [0.016, 0.14], [0.014, 0.137], [0.014, 0.094], [0.024, 0.083], [0.038, 0.064], [0.042, 0.047], [0.042, 0.02], [0.024, 0.01], [0, 0.01],
  ];
  part("glass", new THREE.LatheGeometry(receiverProfile.map(([r, y]) => new THREE.Vector2(r, y)), 22).translate(DRIP.x, dripReceiverY, DRIP.z), { tile: 1 });
  part("glass", new THREE.TorusGeometry(0.018, 0.002, 5, 20).rotateX(Math.PI / 2).translate(DRIP.x, dripReceiverY + 0.139, DRIP.z), { tile: 1 });
  const upperDripPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(DRIP.x, dripWaterY - 0.106, DRIP.z), new THREE.Vector3(DRIP.x, 1.279, DRIP.z), new THREE.Vector3(DRIP.x, 1.258, DRIP.z),
  ]);
  const lowerDripPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(DRIP.x, dripPowderBottom + 0.002, DRIP.z), new THREE.Vector3(DRIP.x, 1.15, DRIP.z + 0.018),
    new THREE.Vector3(DRIP.x, 1.09, DRIP.z + 0.018), new THREE.Vector3(DRIP.x, dripReceiverY + 0.126, DRIP.z + 0.008),
  ]);
  part("glass", new THREE.TubeGeometry(upperDripPath, 10, 0.0025, 6, false), { tile: 1 });
  part("loungeDetail", colorize(new THREE.TubeGeometry(lowerDripPath, 16, 0.0022, 6, false), 0x1c0e07), { tile: 1 }); // the tube from the grounds carries the dark brew down

  const DRIP_INITIAL_LEVEL = 0.024, DRIP_MAX_RISE = 0.008, DRIP_DURATION = 20000, DRIP_PERIOD = 1400, DRIP_DROP_TRAVEL = 460;
  // The coffee in the flask is cold-brew concentrate: nearly black (Paul), glossy like the coffee in the cups, not amber.
  const dripLiquidGeometry = new THREE.CylinderGeometry(0.039, 0.046, 0.04, 20).translate(0, 0.02, 0);
  const dripLiquid = new THREE.Mesh(dripLiquidGeometry, new THREE.MeshStandardMaterial({ color: 0x120804, roughness: 0.18, metalness: 0.05 }));
  dripLiquid.name = "slowly-drip-coffee-level"; dripLiquid.position.set(DRIP.x, dripReceiverY + 0.01, DRIP.z); dripLiquid.scale.y = DRIP_INITIAL_LEVEL / 0.04;
  dripLiquid.castShadow = false; dripLiquid.receiveShadow = false; scene.add(dripLiquid);
  const dripDropGeometry = new THREE.SphereGeometry(0.0025, 8, 6), dripDrops = new THREE.InstancedMesh(dripDropGeometry, materials.water, 2);
  dripDrops.name = "slowly-drip-drops"; dripDrops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  dripDrops.setColorAt(0, new THREE.Color(0xf2fbff)); dripDrops.setColorAt(1, new THREE.Color(0x0e0603));
  dripDrops.visible = false; dripDrops.castShadow = false; dripDrops.receiveShadow = false; scene.add(dripDrops);
  const dripDropPositions = [new THREE.Vector3(), new THREE.Vector3()], dripDropScales = [0, 0], dripPaths = [upperDripPath, lowerDripPath], dripDropObject = new THREE.Object3D();
  const updateDripDrops = (elapsed) => {
    const safeElapsed = Math.max(0, Number.isFinite(elapsed) ? elapsed : 0);
    for (let i = 0; i < dripPaths.length; i++) {
      const phase = (safeElapsed + i * DRIP_PERIOD / 2) % DRIP_PERIOD, falling = phase < DRIP_DROP_TRAVEL;
      const p = falling ? phase / DRIP_DROP_TRAVEL : 0;
      const point = dripPaths[i].getPointAt(p);
      if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y) || !Number.isFinite(point.z)) {
        dripDropScales[i] = 0; dripDropObject.scale.setScalar(0); dripDropObject.updateMatrix(); dripDrops.setMatrixAt(i, dripDropObject.matrix);
        continue;
      }
      dripDropScales[i] = falling ? 1 : 0;
      dripDropPositions[i].copy(point); dripDropObject.position.copy(point); dripDropObject.scale.setScalar(dripDropScales[i]); dripDropObject.updateMatrix();
      dripDrops.setMatrixAt(i, dripDropObject.matrix);
    }
    dripDrops.instanceMatrix.needsUpdate = true;
  };
  updateDripDrops(0);
  const dripBounds = new THREE.Box3(
    new THREE.Vector3(DRIP.x - DRIP.width / 2, dripBaseY, DRIP.z - DRIP.depth / 2),
    new THREE.Vector3(DRIP.x + DRIP.width / 2, dripTopY, DRIP.z + DRIP.depth / 2),
  );
  addContactShadow(DRIP.x, DRIP.z, 0.31, 0.27, DRIP.barTop + 0.001);
  // Paul 2026-12-28: Room 04 storytelling & polish pass (all frames/coaster/easel merge into existing buckets; one shared 2x2 canvas atlas for art).
  {
    const atlas = document.createElement("canvas"); atlas.width = 1024; atlas.height = 1024;
    const g = atlas.getContext("2d");
    const cellRect = (cx, cy) => [cx * 512, cy * 512, 512, 512];
    // (0,0) Lounge editorial poster: SH. SLOWLY · 慢慢來
    {
      const [ox, oy] = cellRect(0, 0);
      g.fillStyle = "#f4ece0"; g.fillRect(ox, oy, 512, 512);
      g.strokeStyle = "#b89660"; g.lineWidth = 4; g.strokeRect(ox + 26, oy + 26, 460, 460);
      g.fillStyle = "#2b241d"; g.font = "600 48px Georgia, serif"; g.textAlign = "center";
      g.fillText("SH. SLOWLY", ox + 256, oy + 122);
      g.fillStyle = "#9c5138"; g.font = "500 28px serif";
      g.fillText("上海 · 慢慢來", ox + 256, oy + 168);
      // Minimalist espresso cup + rising steam emblem
      g.strokeStyle = "#3a2e25"; g.lineWidth = 7;
      g.beginPath(); g.arc(ox + 256, oy + 318, 56, 0, Math.PI, false); g.stroke();
      g.beginPath(); g.moveTo(ox + 190, oy + 318); g.lineTo(ox + 322, oy + 318); g.stroke();
      g.beginPath(); g.moveTo(ox + 186, oy + 382); g.lineTo(ox + 326, oy + 382); g.stroke();
      g.beginPath(); g.arc(ox + 314, oy + 332, 18, -Math.PI / 2, Math.PI / 2, false); g.stroke();
      g.strokeStyle = "#c48e48"; g.lineWidth = 4;
      for (const dx of [-24, 0, 24]) { g.beginPath(); g.moveTo(ox + 256 + dx, oy + 294); g.quadraticCurveTo(ox + 256 + dx + 10, oy + 268, ox + 256 + dx - 4, oy + 240); g.stroke(); }
      g.fillStyle = "#6e5f50"; g.font = "italic 22px Georgia, serif";
      g.fillText("Golden Hour · Est. 2026", ox + 256, oy + 448);
    }
    // (1,0) Vintage Xintiandi poster & window-sill postcard
    {
      const [ox, oy] = cellRect(1, 0);
      const grad = g.createLinearGradient(ox, oy, ox, oy + 512);
      grad.addColorStop(0, "#e6b87c"); grad.addColorStop(0.55, "#d88a58"); grad.addColorStop(1, "#7c4731");
      g.fillStyle = grad; g.fillRect(ox, oy, 512, 512);
      g.fillStyle = "rgba(255,244,218,0.82)"; g.beginPath(); g.arc(ox + 256, oy + 205, 86, 0, Math.PI * 2); g.fill();
      // Brick arch silhouette
      g.fillStyle = "#3b2820"; g.fillRect(ox, oy + 330, 512, 182);
      g.fillStyle = "#5a392c"; g.fillRect(ox + 48, oy + 258, 124, 90); g.fillRect(ox + 340, oy + 246, 130, 102);
      g.strokeStyle = "#e8c484"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(ox + 210, oy + 512); g.lineTo(ox + 244, oy + 330); g.moveTo(ox + 302, oy + 512); g.lineTo(ox + 268, oy + 330); g.stroke();
      g.strokeStyle = "#f4ead9"; g.lineWidth = 4; g.strokeRect(ox + 22, oy + 22, 468, 468);
      g.fillStyle = "#f7efe2"; g.font = "600 40px Georgia, serif"; g.textAlign = "center";
      g.fillText("XINTIANDI", ox + 256, oy + 92);
      g.font = "500 26px serif"; g.fillText("新天地午後 · SHANGHAI", ox + 256, oy + 458);
    }
    // (0,1) Vinyl sleeve card: NOW PLAYING · 正在播放
    {
      const [ox, oy] = cellRect(0, 1);
      g.fillStyle = "#222426"; g.fillRect(ox, oy, 512, 512);
      g.strokeStyle = "#d5b16c"; g.lineWidth = 6; g.strokeRect(ox + 24, oy + 24, 464, 464);
      // Vinyl disc peek
      g.fillStyle = "#121213"; g.beginPath(); g.arc(ox + 256, oy + 286, 124, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#2f3133"; g.lineWidth = 2; for (const r of [106, 88, 70]) { g.beginPath(); g.arc(ox + 256, oy + 286, r, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = "#c88642"; g.beginPath(); g.arc(ox + 256, oy + 286, 38, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#222426"; g.beginPath(); g.arc(ox + 256, oy + 286, 7, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e6ca8a"; g.font = "700 32px Georgia, serif"; g.textAlign = "center";
      g.fillText("NOW PLAYING", ox + 256, oy + 92);
      g.fillStyle = "#f2e8d6"; g.font = "500 28px serif";
      g.fillText("正在播放 · Side A", ox + 256, oy + 134);
      g.fillStyle = "#d2be98"; g.font = "italic 24px Georgia, serif";
      g.fillText("Shanghai, Slowly", ox + 256, oy + 458);
    }
    // (1,1) Cat corner mini plaque: 值班中 · ON DUTY
    {
      const [ox, oy] = cellRect(1, 1);
      g.fillStyle = "#4b3626"; g.fillRect(ox, oy, 512, 512);
      g.strokeStyle = "#d9b56c"; g.lineWidth = 10; g.strokeRect(ox + 26, oy + 26, 460, 460);
      g.fillStyle = "#f2e5cb"; g.font = "700 72px serif"; g.textAlign = "center";
      g.fillText("值班中", ox + 256, oy + 235);
      g.fillStyle = "#e4be73"; g.font = "600 42px Georgia, serif";
      g.fillText("ON DUTY", ox + 256, oy + 312);
      // Cute paw mark
      g.fillStyle = "#e4be73";
      g.beginPath(); g.arc(ox + 256, oy + 392, 22, 0, Math.PI * 2); g.fill();
      for (const [dx, dy] of [[-28, -22], [-10, -34], [10, -34], [28, -22]]) { g.beginPath(); g.arc(ox + 256 + dx, oy + 392 + dy, 9, 0, Math.PI * 2); g.fill(); }
    }
    const artParts = [];
    const uvQuad = (w, h, cx, cy, mat4) => {
      const q = new THREE.PlaneGeometry(w, h);
      const u0 = cx * 0.5 + 0.004, u1 = (cx + 1) * 0.5 - 0.004, v0 = (1 - cy) * 0.5 + 0.004, v1 = (2 - cy) * 0.5 - 0.004;
      const uv = q.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0);
      q.applyMatrix4(mat4);
      artParts.push(q);
    };
    const m4 = (pos, rotY = 0, rotX = 0) => new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(rotX, rotY, 0, "YXZ")), new THREE.Vector3(1, 1, 1));
    // 1) Lounge blank upper right wall: pair of framed vintage Shanghai editorial posters
    for (const [pz, cx] of [[1.96, 0], [2.56, 1]]) {
      const pw = 0.44, ph = 0.54, py = 1.98, fx = X1 - 0.022;
      for (const sy of [-1, 1]) slab("black", [fx - 0.008, X1 - 0.004], [py + sy * ph / 2 - 0.012, py + sy * ph / 2 + 0.012], [pz - pw / 2 - 0.012, pz + pw / 2 + 0.012], { tile: 1 });
      for (const sz of [-1, 1]) slab("black", [fx - 0.008, X1 - 0.004], [py - ph / 2, py + ph / 2], [pz + sz * pw / 2 - 0.012, pz + sz * pw / 2 + 0.012], { tile: 1 });
      slab("brassRail", [fx - 0.010, fx - 0.006], [py - ph / 2 + 0.004, py - ph / 2 + 0.010], [pz - pw / 2, pz + pw / 2], { tile: 1 });
      uvQuad(pw - 0.01, ph - 0.01, cx, 0, m4([fx - 0.009, py, pz], -Math.PI / 2, 0));
    }
    // 2) Record player zone: walnut coaster with brass rim beneath the brick-red mug + mini "NOW PLAYING" vinyl sleeve stand
    {
      const cx = RECORD_CUP.x, cy = RECORD_CUP.y, cz = RECORD_CUP.z;
      part("oak", new THREE.CylinderGeometry(0.052, 0.054, 0.0038, 24).translate(cx, cy + 0.0019, cz), { tile: 1 });
      part("gold", new THREE.TorusGeometry(0.052, 0.0013, 6, 28).rotateX(Math.PI / 2).translate(cx, cy + 0.0038, cz), { tile: 1 });
      // Mini walnut easel & vinyl sleeve card right beside the turntable
      const sx = RECORD.x - 0.25, sz = RECORD.z - 0.04, sy = c.height, yaw = 0.26;
      const base = new THREE.BoxGeometry(0.11, 0.010, 0.055).rotateY(yaw).translate(sx, sy + 0.005, sz);
      part("oak", base, { tile: 1 });
      const card = new THREE.BoxGeometry(0.125, 0.125, 0.006).rotateX(-0.18).rotateY(yaw).translate(sx, sy + 0.068, sz - 0.004);
      part("black", card, { tile: 1 });
      uvQuad(0.118, 0.118, 0, 1, m4([sx + Math.sin(yaw) * 0.0038, sy + 0.068, sz - 0.004 + Math.cos(yaw) * 0.0038], yaw, -0.18));
    }
    // 3) Cat corner mini plaque ("值班中 · ON DUTY") on the green front wainscot above the cat
    {
      const px = -2.55, py = 0.88, pz = FRONT + 1.2 - 0.042;
      slab("oak", [px - 0.115, px + 0.115], [py - 0.075, py + 0.075], [pz - 0.005, pz + 0.005], { grain: "x" });
      slab("gold", [px - 0.118, px + 0.118], [py - 0.078, py - 0.071], [pz - 0.007, pz + 0.005], { tile: 1 });
      uvQuad(0.215, 0.135, 1, 1, m4([px, py, pz - 0.0065], Math.PI, 0));
    }
    // 4) Leaning vintage Xintiandi postcard on the sunny window sill (clear of the book stack at z = -0.18)
    {
      const px = X0 + 0.03, py = WINDOW.y0 + 0.062, pz = 0.68, yaw = Math.PI / 2 - 0.14, tilt = -0.14;
      const card = new THREE.BoxGeometry(0.165, 0.118, 0.004).rotateX(tilt).rotateY(yaw).translate(px, py, pz);
      part("oak", card, { tile: 1 });
      const nx = Math.sin(yaw) * Math.cos(tilt), ny = -Math.sin(tilt), nz = Math.cos(yaw) * Math.cos(tilt);
      uvQuad(0.158, 0.110, 1, 0, m4([px + nx * 0.0032, py + ny * 0.0032, pz + nz * 0.0032], yaw, tilt));
    }
    const tex = new THREE.CanvasTexture(atlas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    add("room04-story-prints", mergeGeometries(artParts), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62 }), 0, 0, 0, { cast: false, receive: false });
    artParts.forEach((p) => p.dispose());
  }
  { const tex = new THREE.CanvasTexture(decorCanvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    add("decor-pictures", mergeGeometries(decorPieces), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 }), 0, 0, 0, { cast: false }); }
  flush("polish");

  let dripPlaying = false, dripRaf = 0, dripTimer = 0, dripStarted = 0;
  const dripReset = () => {
    dripDrops.visible = false; dripLiquid.scale.y = DRIP_INITIAL_LEVEL / 0.04; updateDripDrops(0);
  };
  const stopDrip = () => {
    if (!dripPlaying) return false;
    dripPlaying = false; clearTimeout(dripTimer); cancelAnimationFrame(dripRaf); dripRaf = 0; dripReset(); render(); return true;
  };
  const playDrip = () => {
    if (dripPlaying) return false;
    dripPlaying = true; dripStarted = performance.now(); dripTimer = setTimeout(stopDrip, DRIP_DURATION);
    if (reducedMotion()) {
      dripLiquid.scale.y = (DRIP_INITIAL_LEVEL + DRIP_MAX_RISE) / 0.04; render(); return true;
    }
    updateDripDrops(0); dripDrops.visible = true; render();
    const tick = (now) => {
      if (!dripPlaying) return;
      const elapsed = Math.max(0, Math.min(DRIP_DURATION, now - dripStarted));
      updateDripDrops(elapsed); dripLiquid.scale.y = (DRIP_INITIAL_LEVEL + DRIP_MAX_RISE * elapsed / DRIP_DURATION) / 0.04;
      render(); if (elapsed < DRIP_DURATION) dripRaf = requestAnimationFrame(tick); else dripRaf = 0;
    };
    dripRaf = requestAnimationFrame(tick); return true;
  };

  // ---------- the bar stools (Codex card 52 A): three designs, four stools along the counter, seat 65 cm ----------
  const stoolSets = { arc: new THREE.Group(), bentwood: new THREE.Group(), leather: new THREE.Group(), metal: new THREE.Group() };
  // The mesh diet (2026-11-20): only the arrival stools are built at load; each other design is built the first time it is chosen (`ensureStool`, called by setLook). The two unused
  // designs were 5 meshes and about 9,400 vertices that info() counted although nobody saw them.
  let ensureStool = () => {};
  const buildEveryLook = () => { for (const k of Object.keys(clockSets)) ensureClock(k); for (const k of Object.keys(lampSets)) ensureLamp(k); for (const k of Object.keys(stoolSets)) ensureStool(k); };
  {
    const POS = [[-1.12, 0.20, 0.18], [-0.36, 0.20, -0.18], [0.44, 0.19, 0.08], [1.26, 0.20, -0.22]]; // x, z, yaw: evenly spaced along the curve, clear of the window chair and Lounge edge
    const rail = (r, y) => r - (0.055 * y) / 0.63; // the legs splay: 20.5 cm radius at the floor, 15 cm under the seat
    const buildStool = (kind) => {
      const lb = lampBuilder();
      for (const [x, z, yaw] of POS) {
        const at = (g) => g.rotateY(yaw).translate(x, 0, z + counterShift(x)), lp = lb.lp;
        const atPoint = (r, a, y) => ({ x: x + r * Math.cos(a + yaw), y, z: z + counterShift(x) + r * Math.sin(a + yaw) });
        const legs = (key, top, radius) => {
          const seatRadius = kind === "bentwood" || kind === "arc" ? 0.19 : kind === "leather" ? 0.175 : 0.17;
          const seatBottom = kind === "bentwood" || kind === "arc" ? 0.63 : kind === "leather" ? 0.58 : 0.61;
          const ringY = kind === "bentwood" || kind === "arc" ? 0.22 : kind === "leather" ? 0.25 : 0.2;
          for (let k = 0; k < 4; k++) {
            const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
            const stoolLeg = at(rodGeometry([Math.cos(a) * 0.205, 0, Math.sin(a) * 0.205], [Math.cos(a) * 0.15, top, Math.sin(a) * 0.15], radius, 10));
            lp(key, stoolLeg); stoolLeg.computeBoundingBox();
            const label = `bar-stool-${kind}-${x}-${k}`;
            registerSupport(`${label}-seat`, "embed", { tip: atPoint(0.15, a, top), surface: { shape: "circle", x, z: z + counterShift(x), radius: seatRadius, y: seatBottom } });
            registerSupport(`${label}-ground`, "ground", { bottomY: stoolLeg.boundingBox.min.y });
            registerSupport(`${label}-ring`, "join", { a: atPoint(0.205 + (0.15 - 0.205) * ringY / top, a, ringY),
              b: atPoint(rail(0.205, ringY), a, ringY), radiusA: radius, radiusB: kind === "leather" ? 0.011 : kind === "bentwood" ? 0.009 : kind === "arc" ? 0.0095 : 0.008 });
          }
        };
        if (kind === "arc") {
          // Paul 2026-11-22 (a trending counter stool from a reference photo): pale oak with a caned round seat, slim splayed legs, a low foot ring, and a curved back that wraps the sitter like an arm: a
          // 166-degree band 9.5 cm high, held 13 cm above the seat by the two rear legs, which run on up from the seat into it. The back sits on the room side (+z), away from the counter.
          legs("paleOak", 0.645, 0.0135);
          lp("cane", at(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 40).translate(0, 0.64, 0))); lp("paleOak", at(new THREE.TorusGeometry(0.19, 0.0145, 8, 40).rotateX(Math.PI / 2).translate(0, 0.652, 0)));
          for (const y of [0.22, 0.42]) lp("paleOak", at(new THREE.TorusGeometry(rail(0.205, y), 0.0095, 8, 32).rotateX(Math.PI / 2).translate(0, y, 0)));
          const span = 1.45, rO = 0.205, rI = 0.183, y0 = 0.775, bandH = 0.095, shape = new THREE.Shape(), c = -Math.PI / 2;
          shape.absarc(0, 0, rO, c - span, c + span, false); shape.absarc(0, 0, rI, c + span, c - span, true); shape.closePath();
          const band = new THREE.ExtrudeGeometry(shape, { depth: bandH, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.004, bevelThickness: 0.004, curveSegments: 28 });
          band.rotateX(-Math.PI / 2); lp("paleOak", at(band.translate(0, y0, 0)));
          for (const a of [Math.PI / 4, (3 * Math.PI) / 4]) {
            const tip = [Math.cos(a) * 0.194, y0 + bandH / 2, Math.sin(a) * 0.194];
            lp("paleOak", at(rodGeometry([Math.cos(a) * 0.15, 0.645, Math.sin(a) * 0.15], tip, 0.0135, 10)));
            registerSupport(`bar-stool-arc-${x}-post-${a > 2 ? "r" : "l"}-back`, "join", { a: atPoint(0.194, a, y0 + bandH / 2), b: atPoint(0.194, a, y0 + bandH / 2), radiusA: 0.0135, radiusB: 0 });
          }
        } else if (kind === "bentwood") {
          legs("bentwood", 0.645, 0.015); // the leg tops run 15 mm into the seat (the seat's underside is at 0.63 m); they used to stop exactly at the underside (embed 0 mm)
          lp("cane", at(new THREE.CylinderGeometry(0.19, 0.19, 0.02, 36).translate(0, 0.64, 0))); lp("bentwood", at(new THREE.TorusGeometry(0.19, 0.014, 8, 36).rotateX(Math.PI / 2).translate(0, 0.652, 0)));
          for (const y of [0.22, 0.42]) lp("bentwood", at(new THREE.TorusGeometry(rail(0.205, y), 0.009, 8, 32).rotateX(Math.PI / 2).translate(0, y, 0)));
        } else if (kind === "leather") {
          legs("oak", 0.6, 0.017);
          lp("oak", at(new THREE.TorusGeometry(rail(0.205, 0.25), 0.011, 8, 32).rotateX(Math.PI / 2).translate(0, 0.25, 0))); lp("oak", at(new THREE.CylinderGeometry(0.175, 0.175, 0.02, 36).translate(0, 0.59, 0)));
          lp("leather", at(new THREE.LatheGeometry([[0.0005, 0], [0.19, 0], [0.196, 0.02], [0.19, 0.045], [0.15, 0.058], [0.0005, 0.06]].map((p) => new THREE.Vector2(p[0], p[1])), 36).translate(0, 0.6, 0)));
        } else {
          legs("black", 0.62, 0.011);
          lp("gold", at(new THREE.TorusGeometry(rail(0.205, 0.2), 0.008, 8, 36).rotateX(Math.PI / 2).translate(0, 0.2, 0)));
          lp("black", at(new THREE.CylinderGeometry(0.17, 0.17, 0.014, 36).translate(0, 0.617, 0))); lp("gold", at(new THREE.TorusGeometry(0.172, 0.005, 8, 36).rotateX(Math.PI / 2).translate(0, 0.612, 0)));
          lp("leatherBlack", at(new THREE.LatheGeometry([[0.0005, 0], [0.19, 0], [0.195, 0.015], [0.19, 0.03], [0.15, 0.04], [0.0005, 0.042]].map((p) => new THREE.Vector2(p[0], p[1])), 36).translate(0, 0.624, 0)));
        }
      }
      lb.build(stoolSets[kind]);
    };
    const builtStools = new Set();
    ensureStool = (kind) => { if (builtStools.has(kind) || !stoolSets[kind]) return; builtStools.add(kind); buildStool(kind); };
    ensureStool(DEFAULT_LOOK.stool);
  }
  scene.add(...Object.values(stoolSets)); for (const [name, set] of Object.entries(stoolSets)) set.visible = name === DEFAULT_LOOK.stool;
  for (const [x, z] of [[-1.12, 0.20], [-0.36, 0.20], [0.44, 0.19], [1.26, 0.20]]) addContactShadow(x, z + counterShift(x), 0.46, 0.46);
  const shadowPieces = [...bigContactPlanes, ...contactShadowPlanes.map((geometry) => ({ geometry, opacity: 0.6 }))].map(({ geometry, opacity }) => {
    const g = geometry.index ? geometry : geometry; const n = g.attributes.position.count, rgba = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) rgba[i * 4 + 3] = opacity;
    g.setAttribute("color", new THREE.BufferAttribute(rgba, 4)); return g;
  });
  const contactShadows = add("furniture-contact-shadows", mergeGeometries(shadowPieces),
    new THREE.MeshBasicMaterial({ map: makeContactShadowTexture(), color: 0xffffff, vertexColors: true, transparent: true, opacity: 1, depthWrite: false }), 0, 0, 0,
    { cast: false, receive: false });
  contactShadows.renderOrder = 1;

  // Steam as one thin, curling veil per cup (Paul 2027-01-01, the wisp of Room 02): each is a single point drawn by a shader, so it adds no mesh. The old rows of bright
  // additive puffs read as cotton wool. It stands still until something moves it: the record for the red mug, the ambient tick for the three cupping cups.
  const wispRig = (name, rims, strength) => {
    const geometry = new THREE.BufferGeometry(), H = 0.2;
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(rims.flatMap((rim) => [rim.x, rim.y + H / 2 - 0.006, rim.z])), 3));
    geometry.setAttribute("seed", new THREE.BufferAttribute(new Float32Array(rims.map((_, i) => i * 0.37)), 1));
    geometry.setAttribute("on", new THREE.BufferAttribute(new Float32Array(rims.length).fill(1), 1));
    const uniforms = { time: { value: 0 }, veil: { value: 0 }, scale: { value: 1 } };
    const material = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, toneMapped: false,
      vertexShader: `attribute float seed, on; uniform float scale; varying float vSeed, vOn;
        void main() { vSeed = seed; vOn = on; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = scale * ${H.toFixed(3)} * projectionMatrix[1][1] / -mv.z; }`,
      fragmentShader: `uniform float time, veil; varying float vSeed, vOn;
        float strand(float x, float w) { return exp(-x * x / (w * w)); }
        void main() {
          float h = 1. - gl_PointCoord.y, x = gl_PointCoord.x - .5, a = time * .5 + vSeed * 17.;
          float bend = (.075 * sin(6.1 * h - a) + .06 * sin(10. * h - 1.5 * a + 2.7) + .016 * sin(16. * h - 2.5 * a)) * (.3 + 1.1 * h);
          float width = .024 + .034 * h, wave = .74 + .19 * sin(13. * h - 2. * a) + .07 * sin(24. * h - 3.5 * a);
          float core = strand(x - bend, width) * wave, curl = strand(x - bend - .07 * sin(7. * h - a + 1.) * (.3 + h), width * 1.3), mist = strand(x - bend, width * 2.8);
          float fade = smoothstep(0., .1, h) * (1. - smoothstep(.3, .97, h));
          gl_FragColor = vec4(.99, .965, .91, vOn * veil * fade * (.44 * core + .22 * curl + .11 * mist));
        }` });
    const points = new THREE.Points(geometry, material); points.name = name; points.raycast = () => {}; points.frustumCulled = rims.length > 1; points.renderOrder = 5; geometry.computeBoundingSphere(); geometry.boundingSphere.radius += H; // the counter cups are skipped while out of view
    material.opacity = strength;
    points.onBeforeRender = (gl) => { uniforms.scale.value = gl.getDrawingBufferSize(new THREE.Vector2()).y / 2; uniforms.veil.value = Math.min(1.15, material.opacity * 2.6); };
    scene.add(points);
    const update = (t) => { uniforms.time.value = t; };
    update(7.3);
    return { points, update };
  };
  // The two cups on the window table steam only while the story has them hot (story.js): the first by day, both in the rain, neither once the coffee has gone cold.
  const steam = wispRig("window-table-steam", [{ x: SEAT.x + 0.16, y: 0.80, z: SEAT.z - 0.06 }, story.cup], 0.34);
  steam.points.frustumCulled = false;
  story.onChange = (state) => { const on = steam.points.geometry.attributes.on; on.setX(0, state.cold ? 0 : 1); on.setX(1, state.cup && !state.cold ? 1 : 0); on.needsUpdate = true; };
  story.onChange(story.state());
  mugSteam = wispRig("record-mug-steam", [{ x: RECORD_CUP.x, y: RECORD_CUP.y + 0.09, z: RECORD_CUP.z }], 0.34);
  const cuppingSteam = wispRig("cupping-cups-steam", cuppingRims, 0.34);

  // ---------- lights ----------
  // Track light over the counter: one black rail and four heads. The warmest light in the room is the one on the menus.
  const trackFixtures = [box("track-rail", materials.black, [-1.6, 2.6], [ROOM.height - 0.06, ROOM.height - 0.03], [-0.42, -0.38], { cast: false, receive: false })];
  const trackLights = [];
  for (const x of [-1.2, 0.0, 1.2, 2.4]) {
    const head = add("track-head", new THREE.CylinderGeometry(0.045, 0.055, 0.14, 16), materials.black, x, ROOM.height - 0.16, -0.4, { cast: false, receive: false });
    head.rotation.x = 0.5; trackFixtures.push(head);
    const spot = new THREE.SpotLight(0xffd9a8, 0, 5, 0.55, 0.7, 1.6);
    spot.position.set(x, ROOM.height - 0.2, -0.4); spot.target.position.set(x + 0.1, 1.7, BACK);
    scene.add(spot, spot.target); trackLights.push(spot);
  }
  // The rail and heads share a material and never move; bake their transforms into one mesh.
  const trackGeometry = mergeGeometries(trackFixtures.map((mesh) => { mesh.updateMatrix(); const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone(); g.applyMatrix4(mesh.matrix); scene.remove(mesh); mesh.geometry.dispose(); return g; }));
  add("track-fixtures", trackGeometry, materials.black, 0, 0, 0, { cast: false, receive: false });
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); scene.add(hemi);
  const ambient = new THREE.AmbientLight(0xffffff, 0.2); scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xffffff, 1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4.5;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 0.5, far: 16 });
  sun.target.position.set(0.5, 0, -0.6);
  scene.add(sun, sun.target);

  // Sun shafts: soft light beams from each pane column of the street window along the sun direction, as pairs of crossed additive quads in one mesh (one draw call).
  // They show where the light comes from in the morning and at golden hour and fade away at midday, in rain and after closing.
  const SUN_TARGET = new THREE.Vector3(0.5, 0, -0.6);
  const shaftTexture = (() => {
    const canvas = document.createElement("canvas"); canvas.width = 128; canvas.height = 64;
    const g = canvas.getContext("2d"), img = g.createImageData(128, 64);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) {
      const along = Math.pow(1 - x / 127, 1.4) * Math.min(1, x / 10), across = Math.pow(Math.sin((y / 63) * Math.PI), 1.2), a = Math.round(255 * along * across);
      const i = (y * 128 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = a; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.NoColorSpace; return texture;
  })();
  const SHAFT_LENGTH = 5.2, shaftParts = [];
  for (const zc of [-0.5, 0.3, 1.1]) {
    const flat = new THREE.PlaneGeometry(SHAFT_LENGTH, 0.78).rotateX(-Math.PI / 2).translate(SHAFT_LENGTH / 2, 0, zc - 0.3);
    const upright = new THREE.PlaneGeometry(SHAFT_LENGTH, 1.5).translate(SHAFT_LENGTH / 2, 0, zc - 0.3);
    shaftParts.push(flat, upright);
  }
  const sunShafts = new THREE.Mesh(mergeGeometries(shaftParts.map((g) => (g.index ? g.toNonIndexed() : g))), new THREE.MeshBasicMaterial({ map: shaftTexture, color: 0xfff3e6, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  sunShafts.name = "sun-shafts"; sunShafts.position.set(X0 - 0.02, 1.7, 0.3); sunShafts.renderOrder = 2; sunShafts.frustumCulled = false; scene.add(sunShafts);

  // The neon sign (Paul, 2026-11-16: a night-Shanghai vibe): "上海慢板 / SHANGHAI · SLOWLY · CAFÉ" in red neon with a cyan border tube, on the brick wall above the two menu boards. One additive plane
  // with the glow painted into its texture; off by day, bright after closing, a little dimmer on series night, and it comes on in the rain. A faint flicker runs with the ambient frames.
  // The neon's glow on the brick (a night-Shanghai vibe): one big, soft pink wash behind the sign, a low-resolution texture on a 3.4 m plane, so the wall around the tubes catches the colour like real neon.
  // It comes and goes with the sign (the same opacity, a little lower).
  const neonHalo = (() => {
    const canvas = document.createElement("canvas"); canvas.width = 256; canvas.height = 128; const g = canvas.getContext("2d");
    // Center the radial glow vertically around y = 2.68 on a plane capped strictly below ROOM.height (y = 2.03..2.99).
    g.translate(128, 44); g.scale(1, 0.34); const wash = g.createRadialGradient(0, 0, 0, 0, 0, 128);
    wash.addColorStop(0, "rgba(255,110,150,0.46)"); wash.addColorStop(0.42, "rgba(255,80,125,0.20)"); wash.addColorStop(1, "rgba(255,60,110,0)"); g.fillStyle = wash; g.fillRect(-128, -128, 256, 256);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = add("neon-halo", new THREE.PlaneGeometry(3.2, 0.96), new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), 1.1, 2.51, BACK + 0.028, { cast: false, receive: false });
    mesh.visible = false; mesh.renderOrder = 2; mesh.raycast = () => {}; /* a light wash never catches a tap meant for the menu boards behind it */ return mesh;
  })();
  const neonSign = (() => {
    const canvas = document.createElement("canvas"); canvas.width = 1024; canvas.height = 384; const g = canvas.getContext("2d");
    const tube = (draw, color, glow, width) => { g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.shadowColor = glow; g.shadowBlur = 34; g.strokeStyle = color; g.lineWidth = width; draw(); g.restore(); };
    const frame = () => { g.beginPath(); g.roundRect(34, 30, 956, 324, 46); g.stroke(); };
    tube(frame, "#27c8ff", "#27c8ff", 10); tube(frame, "#d8f6ff", "#27c8ff", 3.5);
    g.textAlign = "center"; g.textBaseline = "middle";
    const text = (str, y, size, family, x = 512) => { const draw = () => { g.font = size + "px " + family; g.strokeText(str, x, y); }; tube(draw, "#ff2a5f", "#ff2a5f", 13); tube(draw, "#ff8fae", "#ff2a5f", 7); tube(draw, "#ffe9ee", "#ff4d7e", 2.6); };
    const cjk = "'Noto Sans TC','Microsoft JhengHei','PingFang TC',sans-serif";
    // 上海 • 慢板 (Paul, 2026-11-16): a solid dot between the two words sets them as a pair, a quick tempo against a slow one
    text("上海", 150, "700 150", cjk, 317); text("慢板", 150, "700 150", cjk, 707);
    { const dot = () => { g.beginPath(); g.arc(512, 150, 10, 0, Math.PI * 2); g.stroke(); }; tube(dot, "#ff2a5f", "#ff2a5f", 20); tube(dot, "#ff8fae", "#ff2a5f", 14); tube(dot, "#ffe9ee", "#ff4d7e", 8); }
    text("SHANGHAI · SLOWLY · CAFÉ", 272, "700 54", "Georgia,'Times New Roman',serif");
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
    const mesh = add("neon-sign", new THREE.PlaneGeometry(1.3, 0.4875), new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), 1.1, 2.68, BACK + 0.03, { cast: false, receive: false });
    mesh.visible = false; mesh.renderOrder = 3; mesh.raycast = () => {}; return mesh;
  })();
  // Dust motes drifting slowly through the window light (the slow tempo of the room). One Points draw, a child of the sun shafts so it follows the light's direction, and only drawn
  // while a shaft is visible (morning, midday, golden hour). It moves at about 10 frames a second, only while it is drawn, the tab is visible, reduced motion is off and the visitor has touched the room in the last 30 seconds (an idle room settles: no dust, no blinking).
  const DUST_COUNT = compact ? 48 : 90, DUST_X0 = 0.4, DUST_RANGE = 4.4;
  const dustBase = new Float32Array(DUST_COUNT * 3), dustSpeed = new Float32Array(DUST_COUNT), dustPhase = new Float32Array(DUST_COUNT);
  const dustPositions = new Float32Array(DUST_COUNT * 3), dustColors = new Float32Array(DUST_COUNT * 4);
  { let seed = 20261115; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; // fixed seed: the same dust every visit
    for (let i = 0; i < DUST_COUNT; i++) {
      dustBase[i * 3] = rnd() * DUST_RANGE; dustBase[i * 3 + 1] = (rnd() - 0.5) * 1.3; dustBase[i * 3 + 2] = [-0.8, 0, 0.8][i % 3] + (rnd() - 0.5) * 0.8;
      dustSpeed[i] = 0.014 + rnd() * 0.02; dustPhase[i] = rnd() * Math.PI * 2;
    } }
  const dustTexture = (() => {
    const canvas = document.createElement("canvas"); canvas.width = 32; canvas.height = 32;
    const g = canvas.getContext("2d"), grad = g.createRadialGradient(16, 16, 0, 16, 16, 15);
    grad.addColorStop(0, "rgba(255,255,255,1)"); grad.addColorStop(0.35, "rgba(255,255,255,.5)"); grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 32, 32);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; return texture;
  })();
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3)); dustGeometry.setAttribute("color", new THREE.BufferAttribute(dustColors, 4));
  const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ map: dustTexture, size: 0.042, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true }));
  dust.name = "dust-motes"; dust.renderOrder = 3; dust.frustumCulled = false; dust.visible = false; sunShafts.add(dust);
  let dustTime = 0;
  const stepDust = (dt) => {
    dustTime += dt;
    for (let i = 0; i < DUST_COUNT; i++) {
      const along = (dustBase[i * 3] + dustSpeed[i] * dustTime) % DUST_RANGE, wobble = dustTime * 0.3 + dustPhase[i];
      dustPositions[i * 3] = DUST_X0 + along; dustPositions[i * 3 + 1] = dustBase[i * 3 + 1] + Math.sin(wobble) * 0.05; dustPositions[i * 3 + 2] = dustBase[i * 3 + 2] + Math.cos(wobble * 0.8) * 0.05;
      const edge = Math.min(1, along / 0.5, (DUST_RANGE - along) / 0.5), twinkle = 0.65 + 0.35 * Math.sin(dustTime * 0.9 + dustPhase[i] * 3);
      dustColors[i * 4] = dustColors[i * 4 + 1] = dustColors[i * 4 + 2] = 1; dustColors[i * 4 + 3] = Math.max(0, edge) * twinkle;
    }
    dustGeometry.attributes.position.needsUpdate = true; dustGeometry.attributes.color.needsUpdate = true;
  };
  stepDust(0);
  let dustLast = 0;
  let vibeTime = 0;
  const dustTimer = () => { // the ambient tick (about 10 frames a second, only while something ambient is shown, the visitor is active and reduced motion is off)
    if ((!dust.visible && !neonSign.visible && !cuppingSteam.points.visible && !(live.sun > 0.5) && !(rainDrift.drops && rainDrift.drops.visible)) || document.hidden || reducedMotion() || performance.now() - lastActive > 30000) { dustLast = 0; return; }
    const now = performance.now(), dt = dustLast ? Math.min(0.25, (now - dustLast) / 1000) : 0.1; vibeTime += dt;
    if (dust.visible) stepDust(dt);
    if (cuppingSteam.points.visible) { cuppingSteam.update(vibeTime + 4.2); steam.update(vibeTime + 9.1); }
    if (rainDrift.drops && rainDrift.drops.visible) rainDrift.step(dt, vibeTime);
    if (live.sun > 0.5) sun.intensity = live.sun * (1 + 0.04 * Math.sin(vibeTime * 0.5)); // a slow cloud-like breathing of the sun (about 4%, one breath per 12 s) gives the afternoon a lazy pulse
    if (neonSign.visible) { const dip = (vibeTime % 11) > 10.55 && (vibeTime % 0.3) < 0.12 ? 0.55 : 1; neonSign.material.opacity = live.neon * dip * (0.97 + 0.03 * Math.sin(vibeTime * 9)); neonHalo.material.opacity = neonSign.material.opacity * 0.8; } // a faint hum and, now and then, a quick flicker
    dustLast = now; renderAmbient();
  };

  // A warm lamp pool over the counter for the dim moods (a point light: no draw call).
  const lamp = new THREE.PointLight(0xffc88a, 0, 3.6, 2); lamp.position.set(0.4, 2.35, -0.55); scene.add(lamp);
  // The street painting with rain drawn over it, made once the first time the rain mood is chosen: pale falling strokes leaning one way and a few beads.
  // One painted street per mood (Codex, card 47 D): the morning painting for morning and midday, then golden hour, rain and night. The rain painting has no rain in it;
  // falling rain is drawn over it once, the first time it is needed. Until a painting has loaded the morning one stays.
  const MOOD_STREET = {
    left: { series: "room04-window-xintiandi-night-v1.webp", morning: "room04-window-xintiandi-morning-v1.webp", noon: "room04-window-xintiandi-morning-v1.webp", golden: "room04-window-xintiandi-golden-v1.webp", rain: "room04-window-xintiandi-rain-v1.webp", closing: "room04-window-xintiandi-night-v1.webp" },
    front: { series: "room04-street-corner-night-v1.webp", morning: "room04-street-corner-morning-v1.webp", noon: "room04-street-corner-morning-v1.webp", golden: "room04-street-corner-golden-v1.webp", rain: "room04-street-corner-rain-v1.webp", closing: "room04-street-corner-night-v1.webp" },
  };
  const streetTextures = {};
  const rainStreets = {};
  function rainOver(texture, side) {
    if (rainStreets[side]) return rainStreets[side];
    const image = texture.image, canvas = document.createElement("canvas"); canvas.width = image.width; canvas.height = image.height;
    const g = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
    g.drawImage(image, 0, 0, w, h);
    let seed = 17; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 520; i++) { const x = rnd() * w * 1.1 - w * 0.05, y = rnd() * h, len = 60 + rnd() * 110; g.strokeStyle = `rgba(232,240,246,${(0.14 + rnd() * 0.22).toFixed(2)})`; g.lineWidth = 2 + rnd() * 2.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len * 0.17, y + len); g.stroke(); }
    const rainStreet = new THREE.CanvasTexture(canvas); rainStreet.colorSpace = THREE.SRGBColorSpace; rainStreet.anisotropy = maxAnisotropy; rainStreet.userData.file = texture.userData.file;
    rainStreets[side] = rainStreet;
    return rainStreet;
  }
  function streetTexture(name, side) {
    const material = side === "left" ? materials.street : materials.streetFront;
    const file = MOOD_STREET[side][name];
    if (file === MOOD_STREET[side].golden) return material.userData.dry ?? null; // the painting loaded first (the room opens at golden hour) stands in as the base; the morning one loads on demand
    if (!(file in streetTextures)) {
      streetTextures[file] = null;
      textureLoader.load(artUrl(file), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = maxAnisotropy; t.userData.file = file; streetTextures[file] = t; loadedArt.add(file); applyStreet(currentMood); render(); });
    }
    return streetTextures[file];
  }
  // Until a mood's own picture arrives, the window shows the street out of focus in that mood's light (never the golden afternoon on a rainy or a closed evening).
  const STREET_HAZE = { morning: ["#d5e0ea", 0.35], noon: ["#e2ebf2", 0.35], rain: ["#8f9dab", 0.4], closing: ["#2a3458", 0.45], series: ["#2a3458", 0.45] };
  const hazyStreets = {};
  function hazyStreet(name, side) {
    const dry = (side === "left" ? materials.street : materials.streetFront).userData.dry, haze = STREET_HAZE[name];
    if (!dry || !haze) return dry ?? null;
    const key = side + haze[0]; if (hazyStreets[key]) return hazyStreets[key];
    let from = dry.image;
    for (const [w, h] of [[28, 18], [84, 54], [252, 162]]) { // shrink, then grow in steps: a soft blur that every browser can draw
      const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(from, 0, 0, w, h);
      if (w === 28) { g.globalCompositeOperation = "multiply"; g.fillStyle = haze[0]; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over"; g.globalAlpha = haze[1]; g.fillRect(0, 0, w, h); }
      from = c;
    }
    const t = new THREE.CanvasTexture(from); t.colorSpace = THREE.SRGBColorSpace; t.userData.file = `street-out-of-focus-${name}`;
    return hazyStreets[key] = t;
  }
  let streetFadeRun = 0, moodMoving = false;
  function fadeStreets(faded) {
    const run = ++streetFadeRun;
    if (reducedMotion() || frames === 0) { for (const m of [materials.street, materials.streetFront]) m.userData.fade.value = 1; return; }
    for (const material of faded) material.userData.fade.value = 0;
    let last = performance.now();
    const step = (now) => {
      if (run !== streetFadeRun) return; // a newer picture took over and carries both windows on
      const add = Math.max(0, now - last) / 600; last = now; let open = false;
      for (const material of [materials.street, materials.streetFront]) { const fade = material.userData.fade; fade.value = Math.min(1, fade.value + add); if (fade.value < 1) open = true; }
      if (!moodMoving) render(); // the mood change already draws every frame
      if (open) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function applyStreet(name) {
    const faded = [];
    for (const [side, material] of [["left", materials.street], ["front", materials.streetFront]]) {
      let t = streetTexture(name, side);
      if (t && name === "rain") t = rainOver(t, side);
      t ??= hazyStreet(name, side);
      if (!t || material.map === t) continue;
      if (material.map) { material.userData.from.value = material.map; faded.push(material); } else material.needsUpdate = true;
      material.map = t;
    }
    if (faded.length) fadeStreets(faded);
  }

  // A soft reflected warmth just below the existing stone counter lip, restricted to the front oak rail.
  // The 7 cm falloff follows the S_BAR front and the radius of the existing half-round end. No added geometry or light.
  const rimWarmth = { value: 0.035 };
  const rimMaterial = materials.oak;
  rimMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.rimWarmth = rimWarmth;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vRimWorld;\nvarying vec3 vRimNormal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRimWorld=(modelMatrix*vec4(position,1.0)).xyz;\nvRimNormal=normalize(mat3(modelMatrix)*normal);");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float rimWarmth;\nvarying vec3 vRimWorld;\nvarying vec3 vRimNormal;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float u=clamp((vRimWorld.x-(${S_BAR.x0}))/${S_BAR.length},0.0,1.0);
        float wave=sin(3.14159265*u); float shift=${S_BAR.amplitude}*sin(6.2831853*u)*wave*wave;
        float runFront=1.0-smoothstep(.027,.055,abs(vRimWorld.z-(${c.z1})-shift));
        runFront*=smoothstep(-2.23,-2.1,vRimWorld.x)*(1.0-smoothstep(2.17,2.23,vRimWorld.x));
        runFront*=smoothstep(.20,.75,vRimNormal.z);
        vec2 vecArc=vec2(vRimWorld.x-(${arcX}),vRimWorld.z-(${zc}));
        float arc=(1.0-smoothstep(.015,.045,abs(length(vecArc)-(${endRadius + proud}))));
        arc*=smoothstep(2.17,2.23,vRimWorld.x)*smoothstep(-.06,.03,vecArc.y);
        arc*=smoothstep(.25,.75,dot(normalize(vecArc+vec2(.0001)),normalize(vRimNormal.xz+vec2(.0001))));
        float mask=max(runFront,arc);
        float height=smoothstep(.94,.998,vRimWorld.y)*(1.0-smoothstep(1.006,1.012,vRimWorld.y));
        totalEmissiveRadiance += vec3(1.0,.51,.20)*rimWarmth*mask*height;
      `);
  };
  rimMaterial.customProgramCacheKey = () => "room04-front-rail-warmth-v1";
  rimMaterial.needsUpdate = true;
  let currentMood = "golden", moodTween = 0; // the room opens at golden hour (Paul, 2026-11-15): warm raking light on the brick and the honey oak is the best first impression
  const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const blend = (a, b, k) => a + (b - a) * k;
  const live = { stone: 1, glow: 0, tv: 0, shaft: 0, neon: 0, pendant: 0, sun: 0, hemi: 0, ambient: 0, track: 0, lamp: 0, exposure: 1, reflect: 1, steam: 0.3, stoolColor: new THREE.Color(0xd8b886), caneSeat: new THREE.Color(0xcaa66b), leatherSeat: new THREE.Color(0xb5583a), sunColor: new THREE.Color(), sunPosition: new THREE.Vector3(), hemiSky: new THREE.Color(), hemiGround: new THREE.Color(), trackColor: new THREE.Color(), street: new THREE.Color() };
  function applyLive() {
    rimWarmth.value = 0.035 + 0.085 * live.glow;
    dirtyShadows();
    sun.intensity = live.sun; sun.color.copy(live.sunColor); sun.position.copy(live.sunPosition);
    hemi.intensity = live.hemi; hemi.color.copy(live.hemiSky); hemi.groundColor.copy(live.hemiGround);
    ambient.intensity = live.ambient; lamp.intensity = live.lamp;
    { const on = live.glow > 0.02; haloBig.visible = haloSmall.visible = glowDecalMaterial.visible = eveningGlowMaterial.visible = on; haloBig.opacity = live.glow * 0.42; haloSmall.opacity = live.glow * 0.8; glowDecalMaterial.opacity = live.glow * 0.7; eveningGlowMaterial.opacity = live.glow * 0.58; haloCool.visible = live.tv > 0.45; haloCool.opacity = Math.min(1, (live.tv - 0.4) * 1.1); } // the light atmosphere
    for (const spot of trackLights) { spot.intensity = live.track; spot.color.copy(live.trackColor); }
    renderer.toneMappingExposure = live.exposure; materials.street.color.copy(live.street); materials.streetFront.color.copy(live.street);
    for (const [key, base] of Object.entries(reflectiveBase)) materials[key].envMapIntensity = base * live.reflect;
    materials.stone.color.setScalar(live.stone); // the white marble is held back in the low sun, so the cups on it keep their edges
    steam.points.material.opacity = live.steam;
    cuppingSteam.points.visible = live.steam > 0.02; cuppingSteam.points.material.opacity = live.steam * 0.95;
    if (rainGlass.mesh) { const rg = live.rainGlass || 0; rainGlass.mesh.visible = rg > 0.02; rainGlass.material.opacity = rg; if (rainDrift.drops) { const on = rg > 0.02; rainDrift.drops.visible = rainDrift.trails.visible = on; rainDrift.drops.material.opacity = rainDrift.trails.material.opacity = rg * 0.9; } } // drops on the glass, only in the rain mood
    materials.tvScreen.emissiveIntensity = live.tv; tvLight.intensity = Math.max(0, live.tv - 0.4) * 4; // by day the screen plays dimly (a cafe television is never a black hole) and lights nothing; on series night it lights the lounge
    materials.paleOak.color.copy(live.stoolColor); // the stools' pale oak follows the mood
  materials.cane.color.copy(live.caneSeat); materials.leather.color.copy(live.leatherSeat); // and so do the seat surfaces
  applyStoolTint(); // a tint chosen with 隨機搭一間 wins over the mood's own
  sunShafts.material.opacity = live.shaft; sunShafts.material.color.copy(live.sunColor);
    catRef.setSun?.(Math.min(1, Math.max(0, live.sun / 3.6)));
    neonSign.material.opacity = live.neon; neonSign.visible = live.neon > 0.02; neonHalo.material.opacity = live.neon * 0.8; neonHalo.visible = neonSign.visible;
    dust.material.opacity = Math.min(1, live.shaft * 6); dust.material.color.copy(live.sunColor); dust.visible = dust.material.opacity > 0.03;
    sunShafts.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), SUN_TARGET.clone().sub(live.sunPosition).normalize());
    // The counter is sunlit by day. Keep the bamboo legible as the room
    // darkens, even during the strong closing-time boost to the other lamps.
    const closing = THREE.MathUtils.smoothstep(live.pendant, 1.1, 2.5);
    opal.emissiveIntensity = .52 + Math.min(1.1, live.pendant) * .61;
    washi.color.setScalar(.72 - .53 * closing);
    washi.emissiveIntensity = .36 + .94 * Math.min(.72, live.pendant) - .40 * closing;
    materials.sconceGlow.emissiveIntensity = Math.min(1.65, 1.5 * Math.max(live.pendant, live.lounge || 0));
    materials.pendantShade.emissiveIntensity = live.pendant; materials.lampGlow.emissiveIntensity = 0.1 + Math.min(live.pendant, 1.4) * 0.68; materials.floorShade.emissiveIntensity = .13 + Math.min(1.05, live.pendant * .82); materials.bamboo.emissiveIntensity = 0.1 + live.pendant * 0.9; pendantLight.intensity = live.pendant * 0.9; sconceLight.intensity = Math.max(Math.max(0, live.pendant - 0.22) * 0.72, live.lounge || 0); // Extend only the existing reading lamp's throw across the basket in the dim moods; the light strength and colour stay unchanged.
    floorLampLight.distance = 2.4 + 0.30 * Math.min(1, live.glow * 2);
    floorLampLight.intensity = Math.max(0, live.pendant - 0.22) * 1.75;
  }
  const tvShort = createTvShort({
    stage, city: "shanghai", screen: scene.getObjectByName("tv-screen"), bounce: tvLight.color, render,
    faceTv: () => { onShortView(); setView("lounge", false, true); },
  });
  function setMood(name) {
    const look = MOODS[name]; if (!look) return false;
    tvShort.sync(name === "series");
    currentMood = name; posMood?.(name); robotFace.setMood(name); syncRecordRain(); tabletRig?.apply(name); phoneScreen?.apply(name); story.apply(name); if (!rugChosen && RUG_BY_MOOD[name] && RUG_BY_MOOD[name] !== currentLook.rug) setLook("rug", RUG_BY_MOOD[name]);
    const targetSky = new THREE.Color(look.sky); scene.background = targetSky;
    applyStreet(name); if (name === "series") applyTvStill();
    const from = { glow: live.glow, tv: live.tv, shaft: live.shaft, neon: live.neon, pendant: live.pendant, sun: live.sun, hemi: live.hemi, ambient: live.ambient, track: live.track, lamp: live.lamp, stoolColor: live.stoolColor.clone(), caneSeat: live.caneSeat.clone(), leatherSeat: live.leatherSeat.clone(), exposure: live.exposure, reflect: live.reflect, steam: live.steam, sunColor: live.sunColor.clone(), sunPosition: live.sunPosition.clone(), hemiSky: live.hemiSky.clone(), hemiGround: live.hemiGround.clone(), trackColor: live.trackColor.clone(), street: live.street.clone() };
    const to = { caneSeat: new THREE.Color(look.caneSeat ?? 0xcaa66b), leatherSeat: new THREE.Color(look.leatherSeat ?? 0xb5583a), stoolColor: new THREE.Color(look.stoolColor ?? 0xd8b886), sunColor: new THREE.Color(look.sunColor), sunPosition: new THREE.Vector3(...look.sunPosition), hemiSky: new THREE.Color(look.hemiSky), hemiGround: new THREE.Color(look.hemiGround), trackColor: new THREE.Color(look.trackColor), street: new THREE.Color(look.street) };
    const rainFrom = live.rainGlass || 0; // the rain layer on the glass fades in and out with the mood
    const stoneFrom = live.stone;
    const loungeFrom = live.lounge || 0; // so does the lounge sconce light's floor
    const step = (k) => {
      live.rainGlass = blend(rainFrom, look.rain ? 1 : 0, k);
      live.lounge = blend(loungeFrom, look.lounge ?? 0, k);
      live.stone = blend(stoneFrom, look.stone ?? 1, k);
      for (const key of ["sun", "hemi", "ambient", "track", "lamp", "exposure", "reflect", "steam", "pendant", "shaft", "tv", "neon"]) live[key] = blend(from[key], look[key], k);
      live.glow = blend(from.glow, look.glow ?? 0, k);
      live.sunColor.copy(from.sunColor).lerp(to.sunColor, k); live.sunPosition.copy(from.sunPosition).lerp(to.sunPosition, k);
      live.hemiSky.copy(from.hemiSky).lerp(to.hemiSky, k); live.hemiGround.copy(from.hemiGround).lerp(to.hemiGround, k);
      live.trackColor.copy(from.trackColor).lerp(to.trackColor, k); live.street.copy(from.street).lerp(to.street, k);
    live.stoolColor.copy(from.stoolColor).lerp(to.stoolColor, k);
    live.caneSeat.copy(from.caneSeat).lerp(to.caneSeat, k); live.leatherSeat.copy(from.leatherSeat).lerp(to.leatherSeat, k);
      applyLive(); render();
    };
    cancelAnimationFrame(moodTween); moodMoving = false;
    if (reducedMotion() || frames === 0) { step(1); return true; } // the first call and reduced motion jump straight to the look
    const t0 = performance.now(), T = 600;
    const run = (now) => { const k = Math.min(1, (now - t0) / T), e = k * k * (3 - 2 * k); if (k === 1) moodMoving = false; step(e); if (k < 1) moodTween = requestAnimationFrame(run); };
    moodMoving = true; moodTween = requestAnimationFrame(run);
    return true;
  }
  // ---------- looks ----------
  const currentLook = { ...DEFAULT_LOOK };
  const altTextures = {}; // textures loaded on demand for a look: white and dark brick, terrazzo
  function altTexture(file, srgb, repeat, then) {
    if (altTextures[file]) { then(altTextures[file]); return; }
    textureLoader.load(artUrl(file), (t) => {
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAnisotropy; t.repeat.set(...repeat);
      altTextures[file] = t; loadedArt.add(file); then(t); render();
    });
  }
  // Paul 2026-11-23: 隨機搭一間 must be able to change the stools' colour too, not only their design. Five tints, each a
  // frame / cane seat / leather seat triple; null means "follow the mood", which is the default so a mood change still
  // repaints them. A tint chosen by the random button (or by hand later) wins until the default look is restored.
  const STOOL_TINTS = {
    natural: [0xd8b886, 0xcaa66b, 0xb5583a],
    oxblood: [0x8a4a3a, 0x7d4438, 0x7a2f2b],
    ink: [0x2b2422, 0x241d1c, 0x1e1a19],
    olive: [0x6f7444, 0x666c40, 0x5c5f3c],
    ivory: [0xe8dcc0, 0xdcd0b4, 0xc7b79a],
  };
  let stoolTintKey = null;
  const applyStoolTint = () => {
    if (!stoolTintKey) return;
    const [frame, cane, leather] = STOOL_TINTS[stoolTintKey];
    materials.paleOak.color.setHex(frame); materials.cane.color.setHex(cane); materials.leather.color.setHex(leather);
  };
  const OAK_BASE = new THREE.Color(0xe0bd90); // the recessed panel fields start a shade deeper than the frames
  function setLook(group, key, userPick = false) {
    const options = LOOK_GROUPS[group]; if (!options || !(key in options)) return false;
    currentLook[group] = key; const v = options[key]; if (group === "wainscot" && userPick) wainscotChosen = true;
    if (group === "brick") {
      if (typeof v === "string") {
        materials.brick.color.setRGB(1, 1, 1); const BR = [ROOM.width / 2.2, ROOM.height / 1.1];
        altTexture(`room04-brick-${v}-v1.webp`, true, BR, (t) => { if (currentLook.brick === key) { materials.brick.map = t; materials.brick.needsUpdate = true; } });
        altTexture(`room04-brick-${v}-height-v1.webp`, false, BR, (t) => { if (currentLook.brick === key) { materials.brick.bumpMap = t; materials.brick.needsUpdate = true; } });
      } else {
        if (redBrick.map) materials.brick.map = redBrick.map; if (redBrick.bump) materials.brick.bumpMap = redBrick.bump;
        materials.brick.color.setRGB(...v); materials.brick.needsUpdate = true;
      }
    }
    else if (group === "counter") { materials.oak.color.setRGB(...v); materials.oakDeep.color.setRGB(OAK_BASE.r * v[0], OAK_BASE.g * v[1], OAK_BASE.b * v[2]); }
    else if (group === "back") { materials.olive.color.setHex(v); applyWainscot(); }
    else if (group === "wainscot") applyWainscot();
    else if (group === "wall") { currentLook.wallpaper = "none"; applyWall(); }
    else if (group === "wallpaper") { applyWall(); const pairing = WAINSCOT_FOR_PAPER[key]; if (pairing && !wainscotChosen) { currentLook.wainscot = pairing[0]; applyWainscot(); } else if (!pairing && !wainscotChosen) { currentLook.wainscot = "same"; applyWainscot(); } }
    else if (group === "floor") {
      if (typeof v === "string") {
        materials.floor.color.setRGB(1, 1, 1);
        altTexture(v, true, [ROOM.width / 1.2, (ROOM.depth + 1.2) / 1.2], (t) => { if (currentLook.floor === key) { materials.floor.map = t; materials.floor.needsUpdate = true; } });
      } else {
        materials.floor.color.setRGB(...v); materials.floor.needsUpdate = true;
        altTexture("room04-floor-greybrown-v1.webp", true, [ROOM.width / 1.2, (ROOM.depth + 1.2) / 1.2], (t) => { if (currentLook.floor === key) { materials.floor.map = t; materials.floor.needsUpdate = true; } });
      }
    }
    else if (group === "gallery") { galleryRef.apply?.(key); }
    else if (group === "rug") {
      const rect = WINDOW_RUG_RECTS[key];
      if (userPick) rugChosen = true;
      const applyRugs = (map) => {
        if (currentLook.rug !== key) return;
        rugRef.top.map = map ?? rugRef.defaultMap;
        rugRef.lounge.map = rect ? rugRef.loungeDefault : (map ?? rugRef.loungeDefault);
        rugRef.top.needsUpdate = rugRef.lounge.needsUpdate = true;
        rugRef.setShape(rect ? key : null); dirtyShadows(); render();
      };
      if (v) altTexture(v, true, [1, 1], applyRugs);
      else applyRugs(null);
    }
    else if (group === "ceiling") { materials.ceiling.color.setHex(v[0]); materials.ceiling.emissive.setHex(v[1]); render(); return true; }
    else if (group === "lounge") {
      materials.loungeSeat.color.setHex(v[0]);
      materials.loungeAccent.color.setHex(v[1]);
      materials.loungePillow.color.setHex(v[2]);
      materials.loungeThrow.color.setHex(v[3]);
      materials.loungeChair.color.setHex(v[4]);
      render();
      return true;
    }
    else if (group === "menu") {
      const apply = (material, file, copy) => altTexture(file, true, [1, 1], (t) => {
        if (currentLook.menu !== key) return;
        material.map = key === "board" ? chalkMenuTexture(t.image, copy) : t;
        material.needsUpdate = true;
      });
      apply(materials.menuA, v[0], PROVISIONAL_MENUS.coffee);
      apply(materials.menuB, v[1], PROVISIONAL_MENUS.other);
    }
    else if (group === "stool") { ensureStool(key); for (const [name, set] of Object.entries(stoolSets)) set.visible = name === key; }
    else if (group === "clock") { ensureClock(key); for (const [name, set] of Object.entries(clockSets)) set.visible = name === key; }
    else if (group === "lamp") { ensureLamp(key); centrePendant(key); for (const [name, set] of Object.entries(lampSets)) set.visible = name === key; }
    else if (group === "scarf") materials.scarf.color.setHex(v);
    else if (group === "chair") materials.windowChair.color.setHex(v);
    dirtyShadows(); render(); return true;
  }
  function randomLook(rng = Math.random) {
    const pick = (group, except = []) => { const keys = Object.keys(LOOK_GROUPS[group]).filter((k) => !except.includes(k)); return keys[Math.floor(rng() * keys.length)]; };
    const brick = pick("brick");
    const picks = { brick, counter: pick("counter"), back: pick("back"), wall: pick("wall", brick === "grey" ? ["grey", "mist"] : brick === "dusty" ? ["butter"] : []), floor: pick("floor"), lamp: pick("lamp"), scarf: pick("scarf"), chair: pick("chair"), lounge: pick("lounge"), rug: pick("rug", [currentLook.rug]) };
    // The ceiling is chosen like a designer would: white about two times in five (it suits the herringbone floor and the morning light), and the other four tints never fight the brick
    // (no clay above red or dusty brick, no slate above the dark grey brick).
    const ceilingKeys = Object.keys(LOOK_GROUPS.ceiling).filter((k) => !(k === "clay" && (brick === "red" || brick === "dusty")) && !(k === "slate" && brick === "grey"));
    picks.ceiling = rng() < 0.4 ? "white" : ceilingKeys[Math.floor(rng() * ceilingKeys.length)];
    // two times in five the stools keep their material-natural colour; otherwise they take one of the shop tints
    const tintKeys = Object.keys(STOOL_TINTS);
    stoolTintKey = rng() < 0.4 ? "natural" : tintKeys[Math.floor(rng() * tintKeys.length)];
    applyStoolTint();
    for (const [group, key] of Object.entries(picks)) setLook(group, key); // the rug is a random pick too, but only a rug chosen by hand in the panel stops the moods from changing it
    wainscotChosen = false; setLook("wainscot", "same");
    if (rng() < 0.4) { const paper = pick("wallpaper", ["none"]); setLook("wallpaper", paper); const options = WAINSCOT_FOR_PAPER[paper]; setLook("wainscot", options[Math.floor(rng() * options.length)]); } // two rooms in five get one of Room 01's wallpapers, with a wainscot that suits it
    else if (rng() < 0.45) setLook("wainscot", pick("wainscot", ["same"]));
    return { ...currentLook };
  }
  function reapplyLook() { const paper = currentLook.wallpaper, wain = currentLook.wainscot; for (const [group, key] of Object.entries(currentLook)) if (group !== "wallpaper" && group !== "wainscot") setLook(group, key); currentLook.wallpaper = paper; currentLook.wainscot = wain; applyWall(); applyWainscot(); } // a texture that loads late must not undo the chosen look
  // The wall is either a painted colour or one of Room 01's wallpapers (a colour choice replaces the paper, as in Room 01).
  let rugChosen = false; // once the visitor picks a rug (or the random cafe does), the mood stops changing it
  let wainscotChosen = false; // once the visitor picks a wainscot colour themselves, a paper no longer changes it
  function applyWainscot() { const key = currentLook.wainscot, hex = LOOK_GROUPS.wainscot[key]; const c = hex ?? LOOK_GROUPS.back[currentLook.back]; materials.wainscot.color.setHex(c); materials.wainscot.emissive.setHex(c); materials.wainscotTrim.color.setHex(c).lerp(new THREE.Color(0xffffff), 0.03); materials.wainscotTrim.emissive.setHex(c); } // architectural eggshell millwork: subtle relief without glowing bright stripes on shadowed walls
  const wallpaperTextures = {};
  function applyWall() {
    const paper = LOOK_GROUPS.wallpaper[currentLook.wallpaper];
    if (!paper) { materials.wall.map = plaster.map; materials.wall.color.setHex(LOOK_GROUPS.wall[currentLook.wall]); materials.wallFeature.map = plaster.map; materials.wallFeature.color.copy(materials.wall.color).multiply(CLAY_TINT); }
    else {
      const [file, size] = paper;
      const texture = wallpaperTextures[file] ||= textureLoader.load(file.startsWith("room04-") ? artUrl(file) : new URL(`../tex/${file}`, import.meta.url).href, () => render());
      texture.colorSpace = THREE.SRGBColorSpace; texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.anisotropy = maxAnisotropy; texture.repeat.set(1 / size, 1 / size);
      materials.wall.map = texture; materials.wall.color.setHex(0xffffff); materials.wallFeature.map = texture; materials.wallFeature.color.setHex(0xffffff);
    }
    materials.wall.needsUpdate = true; materials.wallFeature.needsUpdate = true;
  }
  const resetLook = () => { wainscotChosen = false; rugChosen = false; stoolTintKey = null; for (const [group, key] of Object.entries(DEFAULT_LOOK)) setLook(group, key); if (RUG_BY_MOOD[currentMood]) setLook("rug", RUG_BY_MOOD[currentMood]); return { ...currentLook }; };

  // Where the robot's head and the paper note are on screen, in client pixels, so the page can float tap targets and bubbles over them.
  const projectBounds = (box) => {
    const rect = stage.getBoundingClientRect();
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity, behind = false;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const p = new THREE.Vector3(x, y, z).project(camera); if (p.z > 1) behind = true;
      const px = rect.left + (p.x + 1) / 2 * rect.width, py = rect.top + (1 - p.y) / 2 * rect.height;
      left = Math.min(left, px); right = Math.max(right, px); top = Math.min(top, py); bottom = Math.max(bottom, py);
    }
    if (behind || right < rect.left || left > rect.right || bottom < rect.top || top > rect.bottom) return null;
    return { left, right, top, bottom };
  };
  const projectBox = (object) => projectBounds(new THREE.Box3().setFromObject(object));
  let companionHopRun = 0, companionHappyTimer = 0;
  function pokeCompanion() {
    const c = loungeCompanionRef;
    if (!c) return;
    clearTimeout(companionHappyTimer);
    c.userData.setFace?.("happy");
    render();
    companionHappyTimer = setTimeout(() => {
      companionHappyTimer = 0;
      c.userData.setFace?.(robotFace.state().state);
      render();
    }, 2600);
    if (reducedMotion()) return;
    const run = ++companionHopRun, t0 = performance.now(), T = 520;
    const baseY = c.userData.baseY ?? 0.02, baseYaw = c.userData.baseYaw ?? -1.35;
    const step = (now) => {
      if (run !== companionHopRun || !loungeCompanionRef) return;
      const k = Math.min(1, (now - t0) / T);
      c.position.y = baseY + Math.sin(k * Math.PI) * 0.032;
      c.rotation.y = baseYaw + Math.sin(k * Math.PI * 2) * 0.14;
      dirtyShadows(); render();
      if (k < 1) requestAnimationFrame(step);
      else { c.position.y = baseY; c.rotation.y = baseYaw; dirtyShadows(); render(); }
    };
    requestAnimationFrame(step);
  }
  let robotRest = robot.position.y, hopRun = 0;
  function robotHop() {
    if (reducedMotion()) return;
    const run = ++hopRun, t0 = performance.now(), T = 520;
    const step = (now) => { if (run !== hopRun) return; dirtyShadows(); const k = Math.min(1, (now - t0) / T); robot.position.y = robotRest + Math.sin(k * Math.PI) * 0.045; render(); if (k < 1) requestAnimationFrame(step); else { robot.position.y = robotRest; dirtyShadows(); render(); } };
    requestAnimationFrame(step);
  }
  function syncRecordVisibility() {
    if (document.hidden) {
      if (usingSynth) {
        stopRecordPlayback();
        return;
      }
      cancelAnimationFrame(recordRaf); recordRaf = 0;
      robotFace.setMusic(false); syncRecordRain();
      return;
    }
    syncRecordPlayback(usingSynth ? roomSound.state().playing : player.state().playing);
    if (recordPlaying) {
      setArm(ARM_PLAY);
      armFrom = ARM_PLAY;
      if (!usingSynth && !reducedMotion()) platterPivot.rotation.y = player.state().currentTime * Math.PI * 0.3;
      announceRecord(recordTrack);
      render();
    }
  }
  document.addEventListener("visibilitychange", syncRecordVisibility);
  const onRenderHooks = [];

  let ambientRender = false, lastActive = performance.now(); // the dust motes render on their own; those frames are not counted, and the dust rests 30 s after the last real interaction
  let frames = 0;
  function updateClockHands() {
    posSync?.();
    if (!clockHands.length) return;
    const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    for (const { pivot, kind } of clockHands) pivot.rotation.z = -(kind === "hour" ? h / 12 : kind === "minute" ? m / 60 : s / 60) * Math.PI * 2;
  }
  function renderAmbient() { ambientRender = true; try { render(); } finally { ambientRender = false; } } // the blink and the dust: drawn, but not counted as activity or frames
  function render() { if (!ambientRender) lastActive = performance.now(); updateClockHands(); if (shadowsDirty) { renderer.shadowMap.needsUpdate = true; shadowsDirty = false; } renderer.render(scene, camera); if (frames === 0) performance.mark("room04-first-render"); if (!ambientRender) frames++; for (const hook of onRenderHooks) hook(); }
  function resize() {
    const rect = stage.getBoundingClientRect(); if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height; camera.updateProjectionMatrix();
    render();
  }
  // One render per animation frame while the camera is moving, none while it rests (same rule as the other rooms).
  let looping = false;
  const loop = () => { if (controls.update()) { render(); requestAnimationFrame(loop); } else { render(); looping = false; } };
  controls.addEventListener("start", () => { if (!looping) { looping = true; requestAnimationFrame(loop); } });
  new ResizeObserver(resize).observe(stage);
  // The room only draws when something changes, so a restored WebGL context (a phone coming back from the background) would stay blank.
  renderer.domElement.addEventListener("webglcontextrestored", () => requestAnimationFrame(() => { setMood(currentMood); resize(); }));

  controls.update(); setMood("golden"); resize();
  requestAnimationFrame(() => requestAnimationFrame(() => { afterFirstFrame.forEach((load) => load()); robotFace.start(); setInterval(dustTimer, 100); }));

  // Viewing stations (Paul, 2026-11-14: drop the overview, it let the visitor drift into a blank grey wall; every view is a place to stand, like Rooms 02 and 03). The camera
  // always stands at a station at eye height and the visitor turns the head all the way round (drag, or the arrow keys); a button glides the camera to another station and
  // turns it to that station's first focus (the counter, the window seat, the lounge, the middle of the room). The orbit controls are never used.
  controls.enabled = false;
  const aim = (position, target) => { const dx = target[0] - position[0], dy = target[1] - position[1], dz = target[2] - position[2]; return { yaw: Math.atan2(dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }; };
  const station = (position, target, fov) => ({ position: new THREE.Vector3(...position), ...aim(position, target), fov });
  const STATIONS = {
    // Paul 2026-12-13 (polish): the two paper pendants over the counter were cut by the top edge (desktop) or hidden behind the view buttons (phone). The target lifts a few
    // centimetres (1.52 to 1.70 desktop, 1.78 phone), about 3.5 and 5.4 degrees, so each pendant shows whole with its cord; the counter, robots and both menu boards stay in frame.
    counter: compact ? station([1.9, 1.5, 1.55], [0.65, 1.78, -0.7], 62) : station([1.7, 1.5, 1.45], [0.2, 1.70, -0.7], 50),
    // Behind-the-bar view of the barista robot's face (Paul 2026-12-27): looks down the counter past the pour-over bar toward the barista visor, storage door and street window.
    barista: compact ? station([-1.58, 1.50, -1.58], [-0.30, 1.16, -1.52], 62) : station([-1.60, 1.50, -1.62], [-0.28, 1.16, -1.50], 52),
    // A close look at the turntable and the cup beside it (Paul 2026-11-17, like Room 03's "Record player" view): the camera comes round to the visitor side of the counter.
    record: compact ? station([0.92, 1.42, 0.12], [0.52, 1.12, -0.68], 50) : station([0.88, 1.40, 0.06], [0.52, 1.12, -0.68], 34),
    window: compact ? station([0.3, 1.35, 2.1], [-2.5, 1.0, 0.5], 66) : station([-0.1, 1.4, 2.0], [-2.5, 1.0, 0.5], 54),
    // Paul 2026-11-25: the lounge view cut the wall clock in half at the top of the canvas (measured: the clock's rim sits
    // 17.2 degrees above the eye line, the frame's top edge only 12.1). The target lifts from 0.66 to 1.00 m, which puts the
    // top edge near 19.6 degrees and leaves the clock about two degrees of air without losing the sofa and the rug.
    lounge: compact ? station([-0.68, 1.57, 2.78], [2.32, 0.86, 1.32], 69) : station([0.05, 1.52, 3.08], [2.42, 1.00, 1.44], 61),
    // On a phone it faces the counter so both robots and both menu boards are whole (Paul, 2026-11-16: the greeter was cut in half; the room now opens in the middle, which shows the windows).
    // Just inside the door (Paul, 2026-11-15: a standing view like Rooms 01 and 03, turning smoothly all the way round): the classic first look, the whole counter ahead,
    // the street window on the left, the lounge on the right and the door behind. It stands 0.6 m clear of the front wall so turning to the door never puts the camera in the glass.
    // Paul 2026-12-14 (polish, as the counter view): the two paper pendants were cut by the top edge or hidden behind the view buttons. The target lifts (1.22 to 1.45 desktop,
    // 1.18 to 1.62 phone), about 5 and 10 degrees, so each pendant shows whole; the counter, both robots and both menu boards stay in frame.
    entry: compact ? station([0.5, 1.55, 1.75], [-0.2, 1.62, -0.7], 72) : station([0.5, 1.55, 1.75], [-0.4, 1.45, -0.7], 64),
    // Leaning in to the notebook while its pages are read (story.js): the two cups, the open pages and the umbrella by the wall in one picture.
    story: compact ? station([-1.36, 1.52, 1.62], [-2.52, 0.60, 0.80], 58) : station([-1.42, 1.46, 1.72], [-2.36, 0.62, 0.72], 46),
    // Closer still, for the pages where the writing itself is the story.
    page: compact ? station([-2.36, 1.42, 1.06], [-2.44, 0.56, 0.735], 50) : station([-2.24, 1.24, 1.02], [-2.36, 0.72, 0.56], 40),
    // Paul 2026-12-14: on a phone the room opens here and the cat's corner (now with its yarn, mouse, cat grass and treat jar) was small with half the picture bare floor. The phone camera
    // steps half a metre along its own line of sight towards the corner, tips up about 4 degrees and narrows by 2 degrees; the desktop view is unchanged.
    middle: { position: new THREE.Vector3(compact ? -0.48 : 0.1, compact ? 1.48 : 1.55, compact ? 1.41 : 1.2), yaw: Math.PI * (compact ? 1.28 : 1.28), pitch: compact ? -0.15 : -0.22, fov: compact ? 84 : 72 }, // both street windows, the gallery wall, the cat in its basket and the window seat
  };
  const DEFAULT_STATION = "middle"; // Paul, 2026-11-16: the room opens on the corner with the cat, both street windows and the window seat
  let viewName = DEFAULT_STATION, viewRun = 0, centerDrag = null, centerQueued = false, glideRun = 0; // glideRun: a new drag or view ends the glide after a swipe
  const look = { position: STATIONS[DEFAULT_STATION].position.clone(), yaw: STATIONS[DEFAULT_STATION].yaw, pitch: STATIONS[DEFAULT_STATION].pitch, fov: STATIONS[DEFAULT_STATION].fov };
  const applyLook = (now = false) => {
    const { position, yaw, pitch, fov } = look;
    camera.position.copy(position);
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    camera.lookAt(position.x + Math.sin(yaw) * Math.cos(pitch), position.y + Math.sin(pitch), position.z - Math.cos(yaw) * Math.cos(pitch));
    camera.updateMatrixWorld();
    // Dragging fires pointer events faster than the screen refreshes, so a drag asks for one render per frame, not one per event.
    if (now) { render(); return; }
    if (!centerQueued) { centerQueued = true; requestAnimationFrame(() => { centerQueued = false; render(); }); }
  };
  const BARISTA_YAW_LIMIT = 35 * Math.PI / 180; // Keep the behind-the-bar view from turning back into the espresso machine body.
  function centerLook(dYaw, dPitch) {
    let yaw = look.yaw + dYaw;
    if (viewName === "barista") {
      const base = STATIONS.barista.yaw;
      const offset = ((yaw - base + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      yaw = base + Math.min(BARISTA_YAW_LIMIT, Math.max(-BARISTA_YAW_LIMIT, offset));
    }
    look.yaw = yaw; look.pitch = Math.min(0.6, Math.max(-0.6, look.pitch + dPitch)); applyLook();
  }
  function setView(name, instant = false, cinema = false, T = 900) {
    if (!cinema) tvShort.stop();
    const to = cinema ? station([.46, 1.46, .82], [X1, 1.5, .45], Math.max(33, 2 * Math.atan(.32 / camera.aspect) * 180 / Math.PI)) : STATIONS[name]; if (!to) return false;
    const run = ++viewRun, from = { position: look.position.clone(), yaw: look.yaw, pitch: look.pitch, fov: look.fov }; glideRun++;
    const turn = ((to.yaw - from.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; // the short way round
    viewName = name;
    const done = () => { look.position.copy(to.position); look.yaw = from.yaw + turn; look.pitch = to.pitch; look.fov = to.fov; applyLook(true); };
    if (instant || reducedMotion()) { done(); return true; }
    const t0 = performance.now(), ease = (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const step = (now) => {
      if (run !== viewRun) return;
      const k = Math.min(1, (now - t0) / T), e = ease(k);
      look.position.lerpVectors(from.position, to.position, e); look.yaw = from.yaw + turn * e; look.pitch = from.pitch + (to.pitch - from.pitch) * e; look.fov = from.fov + (to.fov - from.fov) * e;
      applyLook(true);
      if (k < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step); return true;
  }
  // The opening look round: from the cat's corner, past the street window, to the bar with its two robots. Any touch, key or button hands the view over at once.
  let openingTimer = 0, openingEnds = 0;
  function openingLook(onArrive) {
    if (reducedMotion() || viewName !== DEFAULT_STATION) return false;
    const run = viewRun; openingEnds = performance.now() + 5700;
    openingTimer = setTimeout(() => { if (run !== viewRun) return; setView("entry", false, false, 4500); onArrive?.(); }, 1200);
    return true;
  }
  function stopOpening() {
    if (performance.now() > openingEnds) return false;
    openingEnds = 0; clearTimeout(openingTimer); viewRun++; return true;
  }
  const setCenterView = (on) => setView(on ? "middle" : DEFAULT_STATION, true); // kept for the tests and older callers
  renderer.domElement.tabIndex = 0;
  setView(DEFAULT_STATION, true);
  {
    const canvas = renderer.domElement;
    // A tap (not a drag) on a chalk menu board: the robot picks a drink for the mood. The ray must reach the board first, so the counter and the robots in front of it still win.
    let tapStart = null; const pickRay = new THREE.Raycaster();
    const tapOnMenu = (event) => {
      const rect = canvas.getBoundingClientRect(); pickRay.setFromCamera(new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -(((event.clientY - rect.top) / rect.height) * 2 - 1)), camera);
      const candidates = []; scene.traverse((o) => { if (o.isMesh && o.visible && o.name !== "sun-shafts") candidates.push(o); });
      const hit = pickRay.intersectObjects(candidates, false)[0];
      if (!hit) return;
      if (menuBoardMeshes.includes(hit.object)) onMenuTap();
      else if (hit.object === phoneScreen?.mesh) phoneScreen.tap();
    };
    // Turning the head (Paul, 2026-11-16: it turned too slowly and too little, above all on a phone). A swipe across the whole canvas turns about 125 degrees whatever the screen
    // width (before, the turn was tied to the canvas height, so a phone swipe turned only about 80 degrees). After the finger lifts, the turn glides on and slows down, like the
    // orbiting rooms 01 to 03; a new touch, a new view or reduced motion stops it.
    const YAW_PER_SWIPE = 125 * Math.PI / 180; // Paul, 2026-11-16: 200 degrees was smooth but a little fast; about 37% slower lets the eye follow
    let yawVelocity = 0, lastMove = 0; // radians per millisecond, smoothed over the last moves
    const glide = () => {
      if (reducedMotion() || Math.abs(yawVelocity) < 0.0002) return;
      const run = ++glideRun; let last = performance.now(), v = yawVelocity;
      const step = (now) => {
        if (run !== glideRun) return;
        const dt = Math.min(48, now - last); last = now; centerLook(v * dt, 0); v *= Math.exp(-dt / 320);
        if (Math.abs(v) > 0.00003) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    canvas.addEventListener("pointerdown", (event) => { glideRun++; yawVelocity = 0; lastMove = performance.now(); centerDrag = { x: event.clientX, y: event.clientY }; tapStart = { x: event.clientX, y: event.clientY }; canvas.setPointerCapture?.(event.pointerId); });
    canvas.addEventListener("pointermove", (event) => {
      if (!centerDrag) return;
      const yawPerPx = YAW_PER_SWIPE / Math.max(320, canvas.clientWidth), pitchPerPx = (look.fov * Math.PI / 180) / canvas.clientHeight * 0.8;
      const dYaw = -(event.clientX - centerDrag.x) * yawPerPx, now = performance.now(), dt = Math.max(1, now - lastMove);
      centerLook(dYaw, (event.clientY - centerDrag.y) * pitchPerPx);
      yawVelocity = 0.65 * (dYaw / dt) + 0.35 * yawVelocity; lastMove = now;
      centerDrag = { x: event.clientX, y: event.clientY };
    });
    const end = () => { centerDrag = null; };
    canvas.addEventListener("pointerup", (event) => {
      const start0 = tapStart; tapStart = null; end();
      if (start0 && Math.hypot(event.clientX - start0.x, event.clientY - start0.y) < 8) { tapOnMenu(event); return; }
      if (performance.now() - lastMove < 90) glide(); // only a swipe that is still moving when the finger lifts glides on
    });
    canvas.addEventListener("pointercancel", () => { tapStart = null; end(); });
    canvas.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 0.25 : 0.1;
      if (event.key === "ArrowLeft") centerLook(-step, 0); else if (event.key === "ArrowRight") centerLook(step, 0); else if (event.key === "ArrowUp") centerLook(0, step); else if (event.key === "ArrowDown") centerLook(0, -step); else return;
      event.preventDefault();
    });
  }

  const instance = {
    firstLookReady: () => galleryRef.readyKey === currentLook.gallery && ["room04-floor-herringbone.webp", "room04-window-xintiandi-golden-v1.webp", "room04-street-corner-golden-v1.webp"].every((file) => loadedArt.has(file)),
    camera, controls, render, resize, setMood, openingLook, stopOpening, setShortLanguage: tvShort.setLang,
    moods: () => Object.keys(MOODS),
    // QA only: audit the merged steel batch and the separate clock; only the espresso outer shell is tinted.
    espressoShellTintInfo: () => {
      const wanted = new THREE.Color().setRGB(.90, .90, .90, THREE.SRGBColorSpace).r, batches = [];
      const min = new THREE.Vector3(mx - (MACHINE.W - .06) / 2, machineY0, mz - (MACHINE.D - .02) / 2).addScalar(-.001);
      const max = new THREE.Vector3(mx + (MACHINE.W - .06) / 2, machineY0 + MACHINE.H, mz + (MACHINE.D - .02) / 2).addScalar(.001);
      const point = new THREE.Vector3();
      scene.updateMatrixWorld(true);
      scene.traverse((mesh) => {
        if (!mesh.isMesh || mesh.material !== materials.steel) return;
        const { position, color } = mesh.geometry.attributes;
        const row = { name: mesh.name || "(unnamed)", vertices: position.count, colorVertices: color?.count ?? 0, white: 0, shell: 0, invalid: 0, outside: 0, bytes: color?.array.byteLength ?? 0 };
        if (color) for (let i = 0; i < color.count; i++) {
          const v = color.getX(i), neutral = Math.abs(v - color.getY(i)) < 1e-6 && Math.abs(v - color.getZ(i)) < 1e-6;
          if (neutral && Math.abs(v - 1) < 1e-6) row.white++;
          else if (neutral && Math.abs(v - wanted) < 1e-6) {
            row.shell++;
            point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
            if (point.x < min.x || point.y < min.y || point.z < min.z || point.x > max.x || point.y > max.y || point.z > max.z) row.outside++;
          } else row.invalid++;
        }
        batches.push(row);
      });
      return { batches, tint: wanted, roughness: materials.steel.roughness, bump: materials.steel.bumpScale, metalness: materials.steel.metalness };
    },
    counterRimWarmth: () => rimWarmth.value, // QA: the warm reflection eases with the existing mood glow.
    benchmark: (frames = 120) => {
      const t0 = performance.now(), gl = renderer.getContext(), pixel = new Uint8Array(4);
      for (let i = 0; i < frames; i++) { render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); }
      return (performance.now() - t0) / frames;
    },
    shadowDrawCalls: () => {
      // Three normally resets render.info between shadow and main passes. Count both passes explicitly.
      const prior = renderer.info.autoReset; renderer.info.autoReset = false;
      renderer.info.reset(); dirtyShadows(); render(); const first = renderer.info.render.calls;
      renderer.info.reset(); render(); const second = renderer.info.render.calls;
      renderer.info.autoReset = prior; render(); return { first, second };
    },
    gpuInfo: () => {
      const gl = renderer.getContext(), ext = gl.getExtension("WEBGL_debug_renderer_info");
      return { renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER), vendor: ext ? gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR) };
    },
    onRender: (hook) => { onRenderHooks.push(hook); },
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs?.length ?? 0 }),
    menuScreen: () => projectBounds(new THREE.Box3(new THREE.Vector3(-0.25, 1.66, BACK), new THREE.Vector3(2.45, 2.34, BACK + 0.05))), // the two chalk menu boards
    robotScreen: () => projectBox(robot),
    baristaScreen: () => projectBox(baristaRobot),
    companionScreen: () => (loungeCompanionRef ? projectBox(loungeCompanionRef) : null),
    noteScreen: () => projectBox(note),
    storyScreen: () => projectBounds(story.bounds), storyState: () => story.state(),
    recordScreen: () => projectBox(platterPivot),
    dripScreen: () => projectBounds(dripBounds),
    dustState: () => ({ visible: dust.visible, opacity: dust.material.opacity, count: DUST_COUNT, sample: [dustPositions[0], dustPositions[1], dustPositions[2]] }),
    tabletScreen: () => (tabletRig ? projectBox(tabletRig.screen) : null), printReceipt: () => printerRig?.print(), printerScreen: () => printerRig?.screen() ?? null, receiptState: () => printerRig?.state() ?? null, tabletState: () => tabletRig?.state() ?? null, pokeTablet: () => tabletRig?.poke(),
  // Paul 2026-11-23: the phone answers a tap the way the tablet does. The screen rect lets the page float a 44 px tap
  // target over it on a phone, where the screen itself is only 5 cm of 3D.
  phoneScreen: () => (phoneScreen ? projectBox(phoneScreen.mesh) : null), pokePhone: () => phoneScreen?.tap(), phoneState: () => phoneScreen?.state() ?? null,
    catScreen: () => (catRef.group ? projectBox(catRef.group) : null),
    catState: () => ({ loaded: Boolean(catRef.group), x: catRef.group?.position.x ?? null, y: catRef.group?.position.y ?? null, z: catRef.group?.position.z ?? null, yaw: catRef.group?.rotation.y ?? null, nook: [-2.70, 3.12], cushionTop: catRef.cushionTop ?? null, scale: catRef.scale ?? null, widthM: 0.40 * (catRef.scale ?? 1), heightM: 0.166 * (catRef.scale ?? 1) }),
    rugState: () => ({ vertices: rugRef.mesh.geometry.attributes.position.count, roundVertices: rugRef.roundGeometry.attributes.position.count, look: currentLook.rug, shape: rugRef.shape, geometry: rugRef.mesh.geometry.type, chosen: rugChosen, x: rugRef.mesh.position.x, z: rugRef.mesh.position.z, yaw: rugRef.mesh.rotation.y, rect: WINDOW_RUG_RECTS[currentLook.rug] ?? null }),
    // Read the finished default lamp instances. Vertical separation is a
    // conservative bound even where the baskets overlap in plan.
    bambooFit() {
      const cane = lampSets.bamboo.getObjectByName("lamp-split-cane");
      const liners = lampSets.bamboo.getObjectByName("lamp-opal");
      const edge = cane.geometry.attributes.position;
      let radius = 0;
      for (let i = 0; i < edge.count; i++) radius = Math.max(radius, Math.hypot(edge.getX(i), edge.getZ(i)));
      cane.geometry.computeBoundingBox(); liners.geometry.computeBoundingBox();
      const bounds = cane.geometry.boundingBox.clone().union(liners.geometry.boundingBox);
      const layers = [];
      for (let i = 0; i < liners.count; i++) {
        const matrix = new THREE.Matrix4(); liners.getMatrixAt(i, matrix);
        const centre = new THREE.Vector3().setFromMatrixPosition(matrix);
        const box = bounds.clone().applyMatrix4(matrix);
        layers.push({ centre, radius: radius * matrix.getMaxScaleOnAxis(), bottom: box.min.y, top: box.max.y });
      }
      const clearances = [], cords = [];
      layers.forEach((lamp, i) => {
        for (const higher of layers.slice(i + 1)) {
          clearances.push((higher.bottom - lamp.top) * 1000);
          cords.push((Math.hypot(lamp.centre.x - higher.centre.x, lamp.centre.z - higher.centre.z) - higher.radius - .0025) * 1000);
        }
      });
      const box = (name) => new THREE.Box3().setFromObject(scene.getObjectByName(name), true);
      return { clearances, cords, heightMm: layers[0].bottom * 1000,
        lightOffsetMm: layers[0].centre.distanceTo(pendantLight.position) * 1000,
        lampFloorGapMm: (box("lamp-gold").min.y - floorY) * 1000,
        basketGapMm: (box("cat-basket-rattan").min.y - box("cat-nook-rug").max.y) * 1000 };
    },
    floorLampLight: () => floorLampLight.intensity, sconceLight: () => sconceLight.intensity,
    catLampState: () => ({ distance: floorLampLight.distance, intensity: floorLampLight.intensity, color: floorLampLight.color.getHex(), position: floorLampLight.position.toArray(), decay: floorLampLight.decay, glow: live.glow, exposure: renderer.toneMappingExposure }),
    soundState, soundTracks: () => [...titles], refreshRecordMetadata: player.refreshMetadata,
    vibeState: () => ({ neon: neonSign.material.opacity, neonVisible: neonSign.visible, haloVisible: neonHalo.visible }),
    lookYaw: () => look.yaw, glideRunning: () => glideRun,
    playRecord, stopRecordPlayback, onRecordTrack: (listener) => { recordTrackListeners.push(listener); },
    onRecordPlayback: (listener) => { recordStateListeners.push(listener); },
    recordNext: () => usingSynth ? roomSound.next() : player.next(),
    pokeRobot: () => robotFace.poke(), pokeCompanion, robotFaceState: () => robotFace.state(),
  // QA hook: the phone screen is 5 cm wide, so a click test cannot reliably land on it; this runs the same tap path.
  tapPhone: () => { phoneScreen?.tap(); return phoneScreen ? "tapped" : "no phone"; },
    recordPlaying: () => recordPlaying,
    recordState: () => ({ playing: recordPlaying, platterAngle: platterPivot.rotation.y, armAngle: armPivot.rotation.y, robotTilt: greeter.local.rotation.x }),
    playDrip, stopDrip, dripPlaying: () => dripPlaying,
    dripState: () => ({ playing: dripPlaying, dropsVisible: dripDrops.visible, liquidRiseMm: Math.round((dripLiquid.scale.y * 0.04 - DRIP_INITIAL_LEVEL) * 1000), dropScales: [...dripDropScales], dropPositions: dripDropPositions.map((position) => position.toArray()), renderFrame: frames }),
    // Local QA only (the mesh diet, 2026-11-20): every mesh (shown or hidden, hidden ones still count in info()) with its name, material, vertex count and whether it is a Points/Sprite, largest first, so the next diet starts from a list.
    meshInventory: () => { const rows = []; scene.traverse((o) => { if (!o.isMesh && !o.isPoints && !o.isSprite) return; let shown = true; for (let a = o; a; a = a.parent) if (!a.visible) { shown = false; break; } const g = o.geometry; const mat = Array.isArray(o.material) ? o.material.map((m) => m.name || m.type).join("+") : (o.material?.name || o.material?.type);
      const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new THREE.Vector3()), m0 = Array.isArray(o.material) ? o.material[0] : o.material;
      rows.push({ shown, name: o.name || "(unnamed)", material: mat, matId: m0?.uuid?.slice(0, 6), matVisible: m0?.visible, opacity: m0?.opacity, color: m0?.color?.getHexString?.(), map: m0?.map?.userData?.file || (m0?.map ? "map" : ""), vertices: g?.attributes?.position?.count ?? 0, kind: o.isPoints ? "points" : o.isSprite ? "sprite" : o.isInstancedMesh ? "instanced" : "mesh", parent: o.parent?.name || o.parent?.type, castShadow: o.castShadow, at: [c.x, c.y, c.z].map((v) => Number(v.toFixed(2))), size: box.getSize(new THREE.Vector3()).toArray().map((v) => Number(v.toFixed(2))) }); }); return rows.sort((x, y) => y.vertices - x.vertices); },
    // QA only. Probe the finished batches, including triangle centres and edges.
    scatterFit() {
      scene.updateMatrixWorld(true);
      const pillows = scene.getObjectByName("polish-loungePillow"), host = scene.getObjectByName("polish-loungeSeat");
      const { position: p } = pillows.geometry.attributes, idx = pillows.geometry.index;
      const ray = new THREE.Raycaster(), o = new THREE.Vector3();
      const down = new THREE.Vector3(0, -1, 0), back = new THREE.Vector3(1, 0, 0);
      const point = i => new THREE.Vector3().fromBufferAttribute(p, idx.getX(i)).applyMatrix4(pillows.matrixWorld);
      return [-1, 1].map(side => {
        const bounds = new THREE.Box3();
        let seat = Infinity, rear = Infinity, resting = 0;
        for (let i = (side < 0 ? 0 : idx.count / 2); i < (side < 0 ? idx.count / 2 : idx.count); i += 3) {
          const a = point(i), b = point(i + 1), c = point(i + 2);
          for (const v of [a, b, c, a.clone().lerp(b, .5), b.clone().lerp(c, .5), c.clone().lerp(a, .5), a.clone().add(b).add(c).divideScalar(3)]) {
            bounds.expandByPoint(v);
            if (v.y < .46) {
              ray.set(o.set(v.x, .49, v.z), down);
              const hit = ray.intersectObject(host, false)[0];
              if (hit) {
                const gap = v.y - hit.point.y;
                seat = Math.min(seat, gap);
                if (Math.abs(gap) < .006) resting++;
              }
            }
            if (v.x > 2.89 && v.y > .44) {
              ray.set(o.set(2.78, v.y, v.z), back);
              const hit = ray.intersectObject(host, false)[0];
              if (hit) rear = Math.min(rear, hit.point.x - v.x);
            }
          }
        }
        const [left, right] = chesterfieldFit.armLimits;
        return { seatMm: seat * 1000, backMm: rear * 1000, resting,
          leftMm: (bounds.min.z - left) * 1000, rightMm: (right - bounds.max.z) * 1000 };
      });
    },
    physicsAudit: () => { buildEveryLook(); return auditRoom04([...auditEntries, { name: "wall-art-part-shift-reset", kind: "reset", value: partShift }]) },
    clockTime: () => { updateClockHands(); const out = {}; for (const { pivot, kind } of clockHands) { out[kind] = out[kind] ?? Math.round((((-pivot.rotation.z * 180) / Math.PI) % 360 + 360) % 360); } return out; },
    setTvStill: (i) => applyTvStill(i), tvStill: () => tvStillIndex, clocks: clockSets,
    // The mesh diet (2026-11-20): clocks, lamp sets and stool designs are built when first chosen; this is what the built ones weigh, so a test can tell a look swap from that one-time build.
    // The audit must look at every design, not only the ones built so far (the mesh diet builds the others when chosen), so it builds them first; do not take counts after calling it.
    lazyBuilt: () => { const n = (sets) => Object.fromEntries(Object.entries(sets).map(([k, g]) => [k, g.children.length])); return { clocks: n(clockSets), lamps: n(lampSets), stools: n(stoolSets) }; },
    lazyWeight: () => { let v = 0, m = 0; for (const set of [...Object.values(clockSets), ...Object.values(lampSets), ...Object.values(stoolSets)]) set.traverse((o) => { if (o.isMesh) { m++; v += o.geometry.attributes.position.count; } }); return { v, m }; },
    rainDriftState: () => ({ visible: !!rainDrift.drops?.visible, drops: rainDrift.state ? rainDrift.state() : [] }),
    beansVisible: () => beansMesh?.count ?? 0, robotHop, setView, view: () => viewName, views: () => Object.keys(STATIONS), setCenterView, centerLook, isCenter: () => viewName === "middle",
    streetMaterials: () => ({ separate: materials.street !== materials.streetFront, left: materials.street.map?.userData.file, front: materials.streetFront.map?.userData.file }),
    menuCopy: PROVISIONAL_MENUS, menuTextureKinds: () => [Boolean(materials.menuA.map?.isCanvasTexture), Boolean(materials.menuB.map?.isCanvasTexture)], lookDefaults: DEFAULT_LOOK, setLook, randomLook, resetLook, look: () => ({ ...currentLook }), lookGroups: () => Object.fromEntries(Object.entries(LOOK_GROUPS).map(([g, o]) => [g, Object.keys(o)])),
    info() {
      let vertices = 0, meshes = 0;
      scene.traverse((object) => { if (object.isMesh) { meshes++; vertices += object.geometry.attributes.position.count; } });
      render();
      const blockout = []; scene.traverse((object) => { if (object.isMesh && object.name.startsWith("blockout-") && !blockout.includes(object.name)) blockout.push(object.name); });
      return {
        title: ROOM_TITLE, stage: "section-10-robots", art: [...loadedArt].sort(), mood: currentMood, look: { ...currentLook }, dimensions: { ...ROOM },
        vertices, meshes, drawCalls: renderer.info.render.calls, renderFrame: frames,
        counter: { lengthMm: Math.round((COUNTER.x1 - COUNTER.x0) * 1000), heightMm: Math.round(COUNTER.height * 1000), depthMm: Math.round((COUNTER.z1 - COUNTER.z0) * 1000) },
        backBarStone: { x0Mm: Math.round((BACK_BAR.x0 - 0.01) * 1000), x1Mm: Math.round((BACK_BAR.x1 + 0.01) * 1000), z0Mm: Math.round(BACK * 1000), z1Mm: Math.round((BACK + BACK_BAR.depth + 0.025) * 1000), topMm: Math.round(BACK_BAR.height * 1000) },
        window: { widthMm: Math.round(wz * 1000), heightMm: Math.round(wy * 1000), sillMm: Math.round(WINDOW.y0 * 1000) },
        robot: (() => { const top = new THREE.Box3().setFromObject(robot).max.y; return { headTopMm: Math.round(top * 1000), aboveCounterMm: Math.round((top - COUNTER.height) * 1000) }; })(),
        partShiftLeft: partShift, // must be 0 once the room is built: a leftover counter-curve shift moves every wall frame away from its print
        recordPlayer: { widthMm: Math.round(RECORD.width * 1000), depthMm: Math.round(RECORD.depth * 1000), heightMm: Math.round(RECORD.height * 1000), xMm: Math.round(RECORD.x * 1000), zMm: Math.round(RECORD.z * 1000), vertices: platterPivot.children[0].geometry.attributes.position.count + armPivot.children[0].geometry.attributes.position.count, attached: platterPivot.parent === scene && armPivot.parent === scene, playing: recordPlaying },
        dripTower: { widthMm: Math.round(DRIP.width * 1000), depthMm: Math.round(DRIP.depth * 1000), heightMm: Math.round(DRIP.height * 1000), xMm: Math.round(DRIP.x * 1000), zMm: Math.round(DRIP.z * 1000), baseYmm: Math.round(DRIP.barTop * 1000), framePostsInBaseMm: 10, playing: dripPlaying },
        windowPastryFit, chesterfieldFit, loungePlantFit, loungeBackpackFit, radarBowlFit, radarFlaskFit, takeawayLidStock,
        blockout,
      };
    },
    mood: () => currentMood,
    dispose() {
      tvShort.dispose();
      document.removeEventListener("visibilitychange", syncRecordVisibility);
      roomSound.stop(); usingSynth = false; player.dispose();
      cancelAnimationFrame(moodTween); clearTimeout(companionHappyTimer); renderer.dispose();
    },
  };
  onReady(instance);
  return instance;
}
