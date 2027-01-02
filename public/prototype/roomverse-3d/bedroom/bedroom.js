import { addShelfRows } from "./shelf-rows.js?v=auto";
import { createTvShort } from "../tv-short.js?v=auto";
import { prayer } from "/music-lounge/prayer-beneath-the-stars.js?v=auto";
import { firstLamps } from "/music-lounge/first-lamps-of-dusk.js?v=auto";
import { bayWindows } from "/music-lounge/windows-at-the-bay.js?v=auto";
import { createFirstTrain, createRecording } from "/music-lounge/first-train.js?v=auto";
import { createLightLeftOn } from "/music-lounge/a-light-left-on.js?v=auto";
// ROOMVERSE studio (bedroom): a second room, built apart from the living room so that room stays untouched.
// Stage 1: the empty shell (walls, floor, window, door), daylight and three floor zones. Stage 2: the sleep zone (bed, bedding, bedside). Stage 3: the work/game zone (desk, ultrawide monitor, console, chair). Stage 4: the lounge (sofa, coffee table, TV, bookshelf). Stage 5: lived-in details (books, posters, plant, fittings). Stage 6: four moods (lighting). Stage 7: the vinyl corner. Stage 8: round-1 swaps (feature wall, rug, window, bedding, posters), the house plaque. Stage 9: Codex's painted surfaces (floor, walls, rugs, oak, fabrics, screen, books).
// Everything is drawn by code.
// Units are metres. North is the window wall (z = -ROOM.d / 2); the door is on the south wall.
import * as THREE from "../vendor/three.module.min.js"; // same self-hosted three.js r160 as the living room
import { mergeGeometries, mergeVertices } from "../vendor/BufferGeometryUtils.js";
import { finishListeningCorner, finishMoonCup, moonScreen, glassesShell } from "./listening-corner.js?v=auto";
import { filmTone } from "../film-tone.js?v=auto";
import { createSneakers } from "./sneakers.js?v=auto";
import { createBoard, createCard, DOOR as DOOR_LINES, NOTE as NOTE_LINES, PHONE_SUNDAY } from "./board-story.js?v=auto";
import { createCoffeeMachine } from "./coffee-machine.js?v=auto";
import { buildDeskChair, evaMaterials, soleShadow, fitSoles, linenFinish, bedsideWisp } from "./brooklyn-finishes.js?v=auto";
import { measureRobotFace, addCompanion, buildRobotDetail } from "../robot-detail.js?v=auto"; // the little robot's finer parts, shared by Rooms 01, 02 and 03
import { loadModel, loadGlb } from "./models.js?v=10";
import { createNightMusic } from "../night-score.js?v=auto"; // Paul 2026-11-22: series night plays the epic orchestral piece of Room 01
import { createMorningMusic } from "../morning-score.js?v=auto"; // Morning Pour (早安咖啡), shared across all four rooms
import { createGoldenTideMusic } from "../golden-tide-score.js?v=auto"; // Golden Tide (金色潮汐), shared across all four rooms
import { createRoomRecord } from "./sound.js?v=auto"; // the record by the window plays one piece (Brooklyn Windowsill)
import { createGameMusic } from "./game-score.js?v=auto"; // Paul 2026-11-28: in the late-night game mood the record plays the 夜戰 EDM loop

export const ROOM = { w: 4.0, d: 5.0, h: 2.6 };
export const WINDOW = { w: 1.6, h: 1.3, sill: .9, x: 0 };
export const DOOR = { w: .9, h: 2.05, x: -1.15 };
const SKIRT = { h: .08, t: .012 };
const HW = ROOM.w / 2, HD = ROOM.d / 2;

const TEXT = {
  zh: { canvas: "一個 3D 套房；拖一下轉動房間" },
  en: { canvas: "A 3D studio room; drag to turn it" },
};

function canvasTex(w, h, draw, { repeat, srgb = true } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}

function boardsTexture() {
  // Oak boards laid along the long side: slight tone steps and a faint grain, no photograph.
  return canvasTex(512, 512, (ctx, w, h) => {
    const rows = 8, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const tone = 150 + ((r * 37) % 5) * 5;
      ctx.fillStyle = `rgb(${tone + 38}, ${tone + 2}, ${tone - 38})`;
      ctx.fillRect(0, r * rh, w, rh);
      for (let i = 0; i < 38; i++) {
        ctx.fillStyle = `rgba(${90 + (i * 7) % 40}, ${58 + (i * 5) % 20}, 32, .06)`;
        ctx.fillRect(((i * 97 + r * 53) % w), r * rh + 2 + (i * 11) % (rh - 4), 70 + (i * 23) % 150, 1.2);
      }
      ctx.fillStyle = "rgba(60,38,20,.35)"; ctx.fillRect(0, r * rh, w, 1.5);
      ctx.fillRect(((r * 211) % w), r * rh, 1.5, rh);
    }
  }, { repeat: [ROOM.w / 1.6, ROOM.d / 1.6] });
}

function weaveTexture(base, line, { stripes = false } = {}) {
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { ctx.fillStyle = line; ctx.globalAlpha = .13; ctx.fillRect(0, y, w, 1.4); }
    for (let x = 0; x < w; x += 4) { ctx.globalAlpha = .08; ctx.fillRect(x, 0, 1.2, h); }
    ctx.globalAlpha = 1;
    if (stripes) { ctx.fillStyle = line; for (let x = 28; x < w; x += 64) ctx.fillRect(x, 0, 10, h); }
  }, { repeat: [3, 4] });
}


// Loft concentric rounded panels. Each row is [depth, edge inset, fabric shade],
// in mm from the local centre. The narrow ridges are sewn into the same mesh.
function sofaPanel(width, height, corner, rows, { lower = corner, steps = 3, bow = 0, centre = rows.at(-1)[0], shade } = {}) {
  const xyz = [], uv = [], colors = [], indices = [];
  const count = 4 * (steps + 2);
  function vertex(x, y, z, value) {
    xyz.push(x / 1000, y / 1000, z / 1000);
    uv.push((x + .72 * z) / 220, (y - .65 * z) / 220);
    const tone = value * (shade ? shade(x, y, z) : 1);
    colors.push(tone, tone, tone);
  }
  for (const [z, inset, tone] of rows) {
    const w = width / 2 - inset, h = height / 2 - inset;
    for (let q = 0; q < 4; q++) {
      const sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1;
      const radius = Math.min(w, h, Math.max(8, (sy > 0 ? corner : lower) - inset * .6));
      for (let i = 0; i <= steps; i++) {
        const angle = (q + i / steps) * Math.PI / 2;
        vertex(sx * (w - radius) + radius * Math.cos(angle), sy * (h - radius) + radius * Math.sin(angle), z, tone);
      }
      if (q % 2) vertex(sx * (w + bow), 0, z, tone);
      else vertex(0, sy * (h + bow), z, tone);
    }
  }
  const end = xyz.length / 3;
  vertex(0, 0, rows[0][0], rows[0][2]);
  vertex(0, 0, centre, rows.at(-1)[2]);
  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    indices.push(end, next, i, end + 1, end - count + i, end - count + next);
    for (let offset = count; offset < end; offset += count) {
      const a = offset + i, b = offset + next;
      indices.push(a - count, b - count, a, b - count, b, a);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// A box with softly rounded vertical edges (mattress, duvet, pillows), centred on its middle. Extruded from a rounded rectangle.
function softBox(w, h, d, r, { bevelSegments = 1, curveSegments = 2 } = {}) {
  const bt = Math.min(r, h / 2) * .8, bs = r * .5; // the bevel adds to the outline and the height, so shrink both to keep the true size
  const sh = new THREE.Shape(), x = -(w - 2 * bs) / 2, y = -(d - 2 * bs) / 2;
  w -= 2 * bs; d -= 2 * bs;
  sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r);
  sh.lineTo(x + w, y + d - r); sh.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  sh.lineTo(x + r, y + d); sh.quadraticCurveTo(x, y + d, x, y + d - r);
  sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(sh, { depth: h - 2 * bt, bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelSegments, curveSegments });
  g.rotateX(-Math.PI / 2); g.translate(0, -(h - 2 * bt) / 2, 0); // lies flat: height along y, centred
  g.computeVertexNormals();
  return g;
}

// Furniture edges: a hero piece gets a small rounded edge (radius capped by its thinnest side) so light rolls off it like a real object.
const rb = (w, h, d) => softBox(w, h, d, Math.min(.012, w / 4, h / 4, d / 4));

// Brooklyn Windowsill: the grain and the woven shade stay small enough for
// phones. Reuse each map across moods, with no photographic assets to load.
function bedsideWalnut(size, base) {
  return canvasTex(size, size, (ctx, w, h) => {
    ctx.fillStyle = "#966442"; ctx.fillRect(0, 0, w, h);
    let seed = 2981;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < h * 2; i++) {
      const y = random() * h;
      ctx.strokeStyle = random() > .47 ? "rgba(221,161,104,.14)" : "rgba(45,17,12,.16)";
      ctx.lineWidth = .25 + random() * .86;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const u = x / w, v = y / h;
        ctx.lineTo(x, y + h * (.006 * Math.sin(v * 30 + u * 8) + .017 * Math.sin(v * 6 + u * 5)) + random() * .6);
      }
      ctx.stroke();
    }
    if (base) {
      // Brass inlays follow the same height coordinate as the lathed stem.
      const brass = ctx.createLinearGradient(0, 0, w, 0);
      ["#764719", "#ebba76", "#966022", "#ffdf94", "#b77b3b", "#764719"].forEach((c, i) => brass.addColorStop(i / 5, c));
      ctx.fillStyle = brass;
      for (const [lo, hi] of [[8, 11], [143, 150]]) ctx.fillRect(0, h * (1 - hi / 215), w, (hi - lo) * h / 215);
    } else {
      // The lamp is centred on the 43 cm top. Fade its contact to the bare wood.
      const pool = ctx.createRadialGradient(w / 2, h / 2, w * .125, w / 2, h / 2, w * .22);
      pool.addColorStop(0, "rgba(32,12,4,.64)"); pool.addColorStop(1, "rgba(32,12,4,0)");
      ctx.fillStyle = pool; ctx.fillRect(0, 0, w, h);
    }
  });
}

function shadeLinen(compact) {
  return canvasTex(compact ? 512 : 1024, compact ? 128 : 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    for (const [at, color] of [[0, "#8e5937"], [.018, "#e7b679"], [.03, "#895e45"], [.044, "#da9455"],
      [.24, "#ffce8c"], [.54, "#ffebbf"], [.75, "#ffe4ad"], [.946, "#d3975f"], [.964, "#8d5a3e"], [.984, "#ffdd9e"], [1, "#8b6247"]]) g.addColorStop(at, color);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(111,64,28,.19)";
    for (let x = 0; x < w; x += 3) ctx.fillRect(x, 0, 1.2, h);
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
  });
}

// Lazily made on the first night. The existing glass carries both the warm
// reflection and the droplets. Static glass never schedules a render.
function rainyGlass(compact, phase) {
  const map = canvasTex(compact ? 384 : 768, compact ? 312 : 624, (ctx, w, h) => {
    const wash = ctx.createLinearGradient(0, 0, w, h);
    wash.addColorStop(0, "rgba(165,191,240,.065)"); wash.addColorStop(.52, "rgba(145,173,220,.017)"); wash.addColorStop(1, "rgba(252,201,144,.06)");
    ctx.fillStyle = wash; ctx.fillRect(0, 0, w, h);
    const spill = ctx.createRadialGradient(.45 * w, 1.04 * h, 0, .45 * w, 1.04 * h, .27 * w);
    spill.addColorStop(0, "rgba(255,200,124,.24)"); spill.addColorStop(1, "rgba(255,200,124,0)");
    ctx.fillStyle = spill; ctx.fillRect(0, 0, w, h);
    let seed = 109;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < w; i++) {
      const x = random() * w, y = random() * h, r = .45 + 1.36 * random() ** 4;
      ctx.fillStyle = "rgba(10,24,48,.32)";
      ctx.beginPath(); ctx.ellipse(x, y, r, 1.2 * r, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(212,232,255,.55)"; ctx.lineWidth = r * .5;
      ctx.beginPath(); ctx.arc(x, y + .15 * r, .75 * r, .5, 2.6); ctx.stroke();
    }
  });
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false });
  if (!compact) {
    // One pass. Only the playing deck advances the streaks on a desktop.
    material.onBeforeCompile = (shader) => {
      shader.uniforms.rainTime = phase;
      shader.fragmentShader = `uniform float rainTime;
        float drizzle(vec2 st) {
          vec2 p = vec2(st.x + st.y * .09, st.y) * vec2(67., 4.);
          float seed = fract(sin(floor(p.x) * 13.11) * 1234.56);
          p.y += rainTime * (3. + seed * 2.) + seed * 50.;
          float offset = fract(seed * 19. + floor(p.y) * .618);
          vec2 q = fract(p) - vec2(.11 + offset * .78, .5);
          return (1. - smoothstep(0., .062, abs(q.x))) * (1. - smoothstep(0., .09, abs(q.y))) * (.04 + .13 * seed);
        }
      ` + shader.fragmentShader.replace("#include <opaque_fragment>", `
        if (rainTime >= 0.) {
          float rain = drizzle(vMapUv);
          diffuseColor.a += rain * (1. - diffuseColor.a);
          outgoingLight = mix(outgoingLight, vec3(.45, .61, .9), rain / max(.001, diffuseColor.a));
        }
        #include <opaque_fragment>`);
    };
  }
  return material;
}

// A full keyboard in one indexed mesh. Units below are mm, with a common
// layout for the sculpted keycaps and the legend atlas on their top faces.
function deskKeyboard(compact) {
  const xyz = [], uv = [], colors = [], triangles = [];
  const pitch = 18, width = 420, depth = 130;
  const map = canvasTex(compact ? 512 : 1024, compact ? 160 : 320, (ctx, w, h) => {
    ctx.scale(w / width, h / depth); ctx.translate(width / 2, depth / 2);
    ctx.fillStyle = "#20242c"; ctx.fillRect(-210, -65, 420, 130);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    function block(x, z, sx, sz, bottom, top, label, color) {
      const first = xyz.length / 3, key = label !== null;
      if (key) {
        ctx.fillStyle = color; ctx.fillRect(x - sx / 2, z - sz / 2, sx, sz);
        ctx.fillStyle = color === "#969b9d" ? "#20262e" : "#fff4e0"; ctx.font = label.length > 1 ? "bold 3.6px sans-serif" : "bold 5.8px sans-serif";
        ctx.fillText(label, x, z, sx - 5);
      }
      for (const [y, inset, tone] of [[bottom, 0, .27], [top - 1.6, key ? .65 : 0, .64], [top, key ? 1.8 : 1.4, 1]]) {
        const a = sx / 2 - inset, b = sz / 2 - inset, r = key ? 1.6 : 5;
        const start = xyz.length / 3;
        for (const [dx, dz] of [[-a, r - b], [-a, b - r], [r - a, b], [a - r, b], [a, b - r], [a, r-b], [a - r, -b], [r - a, -b]]) {
          xyz.push((x + dx) / 1000, y / 1000, (z + dz) / 1000);
          uv.push(key ? .5 + (x + dx * .8) / width : .005, key ? .5 - (z + dz * .8) / depth : .005);
          colors.push(tone, tone, tone);
        }
        if (start > first) for (let i = 0; i < 8; i++) {
          const j = start + i, k = start + (i + 1) % 8;
          triangles.push(j - 8, k - 8, j, k - 8, k, j);
        }
      }
      for (let i = 1; i < 7; i++) triangles.push(first + 16, first + 16 + i, first + 17 + i);
    }
    block(0, 0, width, depth, 0, 10, null);
    // A label can span multiple key units. Empty strings reserve a gap.
    function row(n, start, keys) {
      let col = start;
      for (const key of keys) {
        const [label, span = 1, rows = 1] = Array.isArray(key) ? key : [key];
        const x = (col + span / 2 - 11.25) * pitch, z = (n + (rows - 1) / 2 - 2.5) * 19 + (n ? 2 : -2);
        const color = label === "Esc" || label === "Enter" ? "#b46240" : span > 1 || n === 0 || col >= 15 ? "#454e5b" : "#969b9d";
        if (label) block(x, z, span * pitch - 1.65, rows * 19 - 2.5, 9.5, 21 - n * .75, label, color);
        col += span;
      }
    }
    row(0, 0, ["Esc"]);
    for (let i = 0; i < 3; i++) row(0, 2 + i * 4.5, [1, 2, 3, 4].map(k => "F" + (i * 4 + k)));
    row(1, 0, ["~", ..."1234567890-=", ["Back", 2]]);
    row(2, 0, [["Tab", 1.5], ..."QWERTYUIOP[]", ["|", 1.5]]);
    row(3, 0, [["Caps", 1.75], ..."ASDFGHJKL;'", ["Enter", 2.25]]);
    row(4, 0, [["Shift", 2.25], ..."ZXCVBNM,./", ["Shift", 2.75]]);
    row(5, 0, [["Ctrl", 1.5], ["Fn", 1.25], ["Alt", 1.25], [" ", 6.25], ["Alt", 1.25], ["Fn", 1], ["Menu", 1.25], ["Ctrl", 1.25]]);
    [["Prt", "Scr", "Brk"], ["Ins", "Home", "PgU"], ["Del", "End", "PgD"], [], ["", "↑"], ["←", "↓", "→"]].forEach((keys, n) => row(n, 15.25, keys));
    [["Num", "/", "*", "-"], ["7", "8", "9", ["+", 1, 2]], [..."456"], ["1", "2", "3", ["Ent", 1, 2]], [["0", 2], "."]].forEach((keys, n) => row(n + 1, 18.5, keys));
  });
  const g = new THREE.BufferGeometry();
  g.setIndex(triangles);
  g.setAttribute("position", new THREE.Float32BufferAttribute(xyz, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return [g, new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: .62 })];
}

// Compress the lower shell onto the mat and bias the arch towards the palm.
function deskMouse() {
  const shell = new THREE.SphereGeometry(1, 36, 22);
  const p = shell.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const waist = 1 - .12 * Math.exp(-((z + .16) ** 2) / .12) + .055 * z;
    const rise = .008 + y * (.030 + .013 * z);
    p.setXYZ(i, .033 * x * waist * (1.21 - .21 * x * x), Math.max(0, rise), .057 * z * (1.20 - .20 * z * z));
    shell.attributes.uv.setXY(i, (.5 + .45 * x) * .8, .5 - .49 * z);
  }
  shell.computeVertexNormals();
  const wheel = new THREE.CylinderGeometry(.009, .009, .008, 24);
  wheel.rotateZ(Math.PI / 2).translate(0, .023, -.032);
  const wheelUV = wheel.attributes.uv;
  for (let i = 0; i < wheelUV.count; i++) wheelUV.setX(i, .82 + .16 * wheelUV.getX(i));
  const map = canvasTex(320, 384, (ctx) => {
    ctx.fillStyle = "#22262e"; ctx.fillRect(0, 0, 320, 384);
    ctx.fillStyle = "#646c76"; ctx.beginPath(); ctx.ellipse(128, 192, 111, 177, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#101319"; ctx.lineWidth = 4; ctx.beginPath();
    ctx.moveTo(128, 7); ctx.lineTo(128, 174);
    ctx.moveTo(14, 150); ctx.quadraticCurveTo(128, 198, 242, 150); ctx.stroke();
    ctx.fillStyle = "#14171b"; ctx.beginPath(); ctx.roundRect(107, 38, 42, 102, 19); ctx.fill();
    ctx.fillStyle = "#df9262"; ctx.fillRect(119, 150, 18, 6);
    ctx.strokeStyle = "#323740"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(128, 192, 108, 173, 0, 0, Math.PI * 2); ctx.stroke();
    // Rubber tread and satin side bands share the shell atlas.
    ctx.fillStyle = "#11151b"; ctx.fillRect(256, 0, 64, 384);
    ctx.fillStyle = "#646b72";
    for (let x = 256; x < 320; x += 3) ctx.fillRect(x, 0, 1, 384);
    ctx.fillStyle = "#bd8961"; ctx.fillRect(256, 0, 64, 46); ctx.fillRect(256, 338, 64, 46);
  });
  return [mergeGeometries([shell, wheel], false), new THREE.MeshStandardMaterial({ map, roughness: .52 })];
}

export async function start({ stage, bubble = null, hitTarget = null, lang = "zh", copy = () => ({}), onShortView = () => {}, onTravelChoice = () => {}, onChoiceChange = () => {}, onMoodChange = () => {}, onLookChange = () => {} }) {
  const compact = matchMedia("(max-width: 768px), (max-width: 1024px) and (max-height: 500px)").matches;
  // Painted surfaces from Codex (floor, walls, rugs, oak, fabrics, window dressings, screen, bookshelf rows). Each material starts with a
  // code-drawn stand-in and swaps to the painting when it arrives, so a slow or failed download never leaves a blank room.
  let ready = false;
  const redraw = () => { if (ready) render(); };
  const painted = {};
  // Phone-size copies (Paul 2026-11-17: the first seconds on a phone matter): on a phone-sized window the big pictures load a smaller copy of themselves
  // (about 70 percent of the width, same picture), named like the project's other phone files: "-mobile-v1.webp" in place of "-v1.webp". The sizes
  // came from a Chrome canvas resize at quality 0.82. Only pictures that really got smaller have one; the rest load as before.
  const MOBILE_ART = new Set(["room02-shelf-cat-v1.webp", "bedroom-poster-A1-v2.webp", "bedroom-poster-A2-v1.webp", "bedroom-poster-A3-v1.webp", "bedroom-poster-C3-v1.webp", "room02-a6-game-screen-v1.webp",
    "room02-brooklyn-oak-floor-v1.webp", "room02-c1-full-bookshelf-v1.webp", "room02-c2-seven-tenths-bookshelf-v1.webp", "room02-c3-hardback-bookshelf-v1.webp",
    "room02-c4-sparse-bookshelf-v1.webp", "room02-rug-modern-v1.webp", "room02-rug-oat-v1.webp", "room02-rug-runner-v1.webp", "room02-window-foreground-day-v1.webp",
    "room02-window-foreground-night-v1.webp", "room02-window-frame-v1.webp", "studio-window-day-v1.webp", "studio-window-night-v1.webp"]);
  const artUrl = (file) => new URL(`./art/${compact && MOBILE_ART.has(file) ? file.replace(/-v(\d+)\.webp$/, "-mobile-v$1.webp") : file}`, import.meta.url).href;
  const art = (file, { repeat, apply } = {}) => {
    const t = new THREE.TextureLoader().load(artUrl(file), (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      if (repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(...repeat); }
      painted[file] = true; apply?.(tex); redraw();
    }, undefined, () => { painted[file] = false; });
    return t;
  };
  const ceil = { glow: null }; // the pool of light on the ceiling
  const CEILING_GLOW = { focus: .2, weekend: .14, golden: .08, night: 0, sunday: 0, series: 0 }; // Paul 2027-01-01: turned down, it was a white hole above the ring; off on Sunday morning, like the lamp
  let board = null, sneakersByDoor = null; // the whiteboard story (board-story.js)
  const live = { mood: "focus" }; // the current mood, readable before the moods block exists
  const SPRITE_TINT = { focus: 1, weekend: .88, golden: .85, night: .45, sunday: .8, series: .6 };
  const chosen = { wall: "paper", rug: "modern", window: "linen", bedding: "olive", posters: "C", tv: "auto", led: "auto", desktop: "minimal", screen: "city", sofa: "slate", shelf: "mixed" };
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  filmTone(THREE, renderer, { mix: .45, gain: 1.46, contrast: 1.2, saturation: 1.2 }); // the same film-like look as Rooms 01 and 04
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  stage.append(renderer.domElement);
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", TEXT[lang].canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#d9d4c8");
  const camera = new THREE.PerspectiveCamera(50, 1, .05, 40);
  // The camera stands in the south-east corner, high, and the visitor turns their head: drag to look around within a limited range.
  // (A 4 x 5 m room has no safe orbit circle for this distance, so the camera itself never moves and never leaves the room.)
  // Phones are narrow, so the view is aimed a little further east to keep the bed in frame.
  const target = new THREE.Vector3(compact ? .05 : -.1, compact ? .98 : .75, compact ? -.6 : -.35), home = new THREE.Vector3(1.8, 2.05, 2.38);
  const dir = target.clone().sub(home);
  const look0 = { yaw: Math.atan2(-dir.x, -dir.z), pitch: Math.atan2(dir.y, Math.hypot(dir.x, dir.z)) };
  const look = { yaw: look0.yaw, pitch: look0.pitch };
  const LIMIT = { yaw: .9, pitch: .3 }; // wide enough that every look (the TV wall sits .43 and the bed side -.4 from the corner view) still has .45 or more to turn either way, so a drag never hits a stop right away
  camera.position.copy(home);
  camera.rotation.order = "YXZ";
  const applyLook = () => camera.rotation.set(look.pitch, look.yaw, 0);
  applyLook();
  let centred = false; // the second way to look: standing in the middle of the room, turning on the spot all the way round
  const CENTER = new THREE.Vector3(-.2, 1.5, .1), CENTER_PITCH = .5;
  const controls = {
    look, look0, limit: LIMIT,
    turn(dYaw, dPitch) {
      if (!robotHinted && Math.abs(look.yaw) > Math.PI * .65) { robotHinted = true; showRobotBubble(copy().doorHint || "The living room is behind this door. Tap me to go."); }
      if (centred) { look.yaw += dYaw; look.pitch = Math.min(CENTER_PITCH, Math.max(-CENTER_PITCH, look.pitch + dPitch)); if (Math.abs(wrapPi(look.yaw)) > Math.PI * .85) look.pitch = Math.min(look.pitch, -.38); applyLook(); render(); return; }
      look.yaw = Math.min(look0.yaw + LIMIT.yaw, Math.max(look0.yaw - LIMIT.yaw, look.yaw + dYaw));
      look.pitch = Math.min(look0.pitch + LIMIT.pitch, Math.max(look0.pitch - LIMIT.pitch, look.pitch + dPitch));
      applyLook(); render();
    },
  };
  // Three looks from the corner (the camera never moves, only the head turns): the desk and window (the opening look), the TV wall
  // on the left, and the bed side on the right. On a phone the screen is too narrow to hold the whole room, so the buttons below the
  // room turn the head for you; dragging still works within the same limits.
  // The fourth look, "centre", is absolute: the camera walks to the middle of the room at eye height and the head can turn a full circle.
  // The bed look is tilted up by 0.12 (phones 0.14) and zoomed in a little more than before (2026-12-09): from this high corner the sofa back sat in the middle of the bottom edge,
  // a large, faceted blue-grey shape that read as unfinished, and on a phone it also covered the tap hint. Looking slightly higher keeps the bed, nightstand and record cabinet and drops the sofa out of the frame.
  const LOOKS = { center: { pos: CENTER, yaw: compact ? -.06 : 0, pitch: compact ? -.2 : -.09, zoom: compact ? .76 : .92 }, work: compact ? [.1, .0, 1.4] : [.22, .12, 1.35], tv: compact ? [.43, -.03, 1.5] : [.43, .02, 1.6], bed: compact ? [-.4, .17, 2.13] : [-.4, .20, 1.71] }; // [yaw, pitch, zoom]: the bed look leans in so the pillows and the quilt fill the frame instead of the empty east wall
  // The "Sofa corner" look (Paul 2026-11-28: the sofa, its stone table and the rug were hardly visible from any look): an absolute look like "Stand in the middle", the camera walks to the middle of the room and
  // turns east to the sofa from about 1.8 m, about 30 degrees down, so the sofa, the table with its mug and books, and the rug with the slippers are all in the picture. Any other look button walks back out.
  { const from = compact ? new THREE.Vector3(-.4, 1.35, .55) : new THREE.Vector3(-.75, 1.4, .5), to = compact ? new THREE.Vector3(1.0, .3, .95) : new THREE.Vector3(1.0, .42, .95), d = to.clone().sub(from);
    LOOKS.sofa = { pos: from, yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)), zoom: compact ? .9 : .86 }; }
  // The bed look walks in from the foot of the rug: from the corner the harbour print on the near wall filled a third of the picture and squeezed the bed to one side.
  { const from = compact ? new THREE.Vector3(.35, 1.5, .75) : new THREE.Vector3(-.15, 1.5, .55), to = compact ? new THREE.Vector3(1.0, .92, -2.2) : new THREE.Vector3(.98, .86, -2.0), d = to.clone().sub(from);
    LOOKS.bed = { pos: from, yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)), zoom: compact ? .95 : 1.1 }; }
  // The whiteboard, read from arm's length: the board fills the upper part and its card sits below it.
  LOOKS.board = compact ? { pos: new THREE.Vector3(-.62, 1.5, -.6), yaw: Math.PI / 2, pitch: -.2, zoom: 1.05 } : { pos: new THREE.Vector3(-.62, 1.52, -.6), yaw: Math.PI / 2, pitch: -.14, zoom: 1.05 };
  let lookRun = 0, lookName = "center", boardFrom = "center";
  const setZoom = (z) => { camera.zoom = z; camera.updateProjectionMatrix(); };
  // The opening look is the centre (Paul, 2026-10-23): standing in the middle of the room facing the window wall, free to turn all the way round.
  // The corner looks (desk and window, TV wall, bed side) are one tap away.
  camera.position.copy(CENTER); look.yaw = LOOKS.center.yaw; look.pitch = LOOKS.center.pitch; setZoom(LOOKS.center.zoom); centred = true; applyLook();
  const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // the short way round
  // Like Room 03's close-up corner: the first time a look frames something tappable, a one-line hint says where to tap (Paul 2026-11-11).
  const lookHinted = new Set();
  function hintForLook(name) { const key = name === "work" ? "hint-work" : name === "bed" ? "hint-bed" : name === "sofa" ? "hint-sofa" : name === "tv" ? "hint-board" : null; if (!key || lookHinted.has(key)) return; lookHinted.add(key); setTimeout(() => { if (lookName === name) showPropStory(key); }, 1500); }
  function lookTo(name, cinema = false) {
    if (!cinema) tvShort.stop();
    const to = LOOKS[name]; if (!to) return Promise.resolve(false);
    if (name !== lookName && storyKey?.startsWith("hint-")) { clearTimeout(storyTimer); storyCaption.style.opacity = "0"; storyKey = null; }
    hintForLook(name);
    if (name === "board") { if (lookName !== "board") boardFrom = lookName; boardCard?.show(mood); if (storyKey) hidePropStory(); } else boardCard?.hide();
    lookName = name; glide++;
    const abs = cinema || !Array.isArray(to);
    // A seat opposite the screen, clear of the coffee table and the controllers.
    const target = cinema ? {
      pos: new THREE.Vector3(.15, 1.14, .95), yaw: Math.PI / 2, pitch: -.19,
      zoom: Math.min(2.1, camera.aspect * Math.tan(camera.fov * Math.PI / 360) * 2.7),
    } : abs ? { yaw: to.yaw, pitch: to.pitch, zoom: to.zoom, pos: to.pos } : { yaw: look0.yaw + to[0], pitch: look0.pitch + to[1], zoom: to[2] ?? 1, pos: home };
    const showWardrobe = (v) => { const w = root.getObjectByName("wardrobe"); if (w) w.visible = v; }; // it stands beside the corner camera and on the arrival walk, so it only exists while you are in the middle
    const apply = (yaw, pitch, zoom, pos) => { look.yaw = yaw; look.pitch = pitch; setZoom(zoom); camera.position.copy(pos); applyLook(); render(); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { centred = abs; showWardrobe(abs); apply(target.yaw, target.pitch, target.zoom, target.pos); return Promise.resolve(true); } // hide the wardrobe BEFORE the one render: it stands beside the corner camera, and hiding it afterwards left it filling half of the TV-wall view at desktop width
    const from = { yaw: look.yaw, pitch: look.pitch, zoom: camera.zoom, pos: camera.position.clone() }, dy = wrapPi(target.yaw - from.yaw), t0 = performance.now(), T = abs || centred ? 1100 : 650, run = ++lookRun, ease = (k) => k * k * (3 - 2 * k);
    travelling = abs || centred; if (travelling) showWardrobe(true);
    return new Promise((resolve) => {
      const step = (now) => {
        if (run !== lookRun) { travelling = false; resolve(false); return; }
        const k = ease(Math.min(1, (now - t0) / T));
        apply(from.yaw + dy * k, from.pitch + (target.pitch - from.pitch) * k, from.zoom + (target.zoom - from.zoom) * k, from.pos.clone().lerp(target.pos, k));
        if (now - t0 < T) requestAnimationFrame(step); else { centred = abs; travelling = false; showWardrobe(abs); look.yaw = target.yaw; applyLook(); render(); resolve(true); }
      };
      requestAnimationFrame(step);
    });
  }
  let drag = null, arriving = false, travelling = false, leaving = null, pendingRobot = null;
  let downAt = null, hopping = false, hopRun = 0, suppressTap = false;
  let robotHinted = false, bubbleTimer = 0, suppressRobotClick = false;
  const el = renderer.domElement;
  const tapTargets = { robot: null };
  let companion;
  const lightSwitchHits = [];
  let toggleLightSwitch = () => false;
  const tapRay = new THREE.Raycaster();
  const tapAt = new THREE.Vector2();
  let glide = 0, vel = { x: 0, y: 0 }, lastMove = 0;
  const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.style.touchAction = "none";
  el.style.cursor = "grab";

  function positionRobotBubble() {
    const rb = tapTargets.robot;
    if (!rb) return;
    scene.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(rb);
    const center = new THREE.Vector3(
      (bounds.min.x + bounds.max.x) / 2,
      (bounds.min.y + bounds.max.y) / 2,
      (bounds.min.z + bounds.max.z) / 2,
    ).project(camera);
    const head = new THREE.Vector3(
      (bounds.min.x + bounds.max.x) / 2,
      bounds.max.y + .12,
      (bounds.min.z + bounds.max.z) / 2,
    ).project(camera);
    const rect = stage.getBoundingClientRect();
    const x = Math.max(34, Math.min(rect.width - 34, (center.x + 1) * rect.width / 2));
    const y = Math.max(34, Math.min(rect.height - 34, (1 - center.y) * rect.height / 2));

    if (hitTarget) {
      hitTarget.style.left = `${x}px`;
      hitTarget.style.top = `${y}px`;
      hitTarget.hidden = center.z >= 1 || Math.abs(center.x) > 1.05 || Math.abs(center.y) > 1.05;
      hitTarget.setAttribute("aria-label", copy().robotLine || "Follow me, back to the living room.");
    }
    if (!bubble || bubble.hidden) return;
    // The bubble is centred on its left value, so keep half its own width (plus 8 px) inside the stage: at 390 px a 152 px bubble anchored at 34 px used to hang 42 px off the left edge and lose its first characters.
    const bubbleHalf = bubble.offsetWidth / 2 + 8;
    const bubbleHeight = bubble.offsetHeight;
    // A speaker behind the camera or outside the picture projects to a mirrored corner: speak from the lower middle of the picture instead (as Room 01 does).
    const offScreen = center.z >= 1 || Math.abs(center.x) > 1.1 || Math.abs(center.y) > 1.1;
    const left = offScreen ? rect.width / 2 : Math.max(bubbleHalf, Math.min(rect.width - bubbleHalf, x));
    const headY = (1 - head.y) * rect.height / 2;
    let top = offScreen ? rect.height - bubbleHeight - 76 : Math.max(8, Math.min(rect.height - bubbleHeight - 8, headY - bubbleHeight - 10));
    // Keep clear of the Full screen button: lift the bubble above it if it would cover it.
    const enter = stage.querySelector(".immersive-enter");
    if (enter && !enter.hidden && enter.offsetParent) {
      const c = enter.getBoundingClientRect(), cl = c.left - rect.left, cr = c.right - rect.left, ct = c.top - rect.top, cb = c.bottom - rect.top, half = bubble.offsetWidth / 2;
      if (!(left + half <= cl - 4 || left - half >= cr + 4 || top + bubbleHeight <= ct - 4 || top >= cb + 4)) top = ct - bubbleHeight - 8;
    }
    bubble.style.left = `${left}px`;
    bubble.style.top = `${Math.max(8, Math.min(rect.height - bubbleHeight - 8, top))}px`;
  }

  function showRobotBubble(message) {
    if (!bubble) return;
    clearTimeout(bubbleTimer);
    const text = bubble.querySelector("[data-bubble-copy]");
    if (text) text.textContent = message;
    const action = bubble.querySelector("[data-travel-door-action]");
    if (action) action.hidden = message !== (copy().robotLine || "Which room would you like to visit?") && message !== copy().doorHint;
    bubble.hidden = false;
    positionRobotBubble();
    bubbleTimer = setTimeout(() => {
      bubble.hidden = true;
      render();
    }, 4200);
  }

  // One short remark when the visitor switches mood (Room 01 does the same). Not a travel prompt, so the "choose a room" link stays hidden.
  const ROBOT_MOOD_LINES = {
    focus: { zh: "專注模式，我來守著。", en: "Focus time. I'll keep watch." },
    weekend: { zh: "週末，不趕時間。", en: "Weekend. No hurry." },
    golden: { zh: "夕陽照進來了，正好。", en: "The sun is coming in, just right." },
    night: { zh: "夜深了，小聲一點。", en: "Late night, keep it low." },
    sunday: { zh: "週日早晨，慢慢來。", en: "Sunday morning, take it slow." },
    series: { zh: "追劇時間，我先佔位。", en: "Series time. I'll save a seat." },
  };
  function sayMood(name) { const line = ROBOT_MOOD_LINES[name]; if (line) showRobotBubble(line[lang] || line.zh); }

  function hideRobotBubble() {
    clearTimeout(bubbleTimer);
    if (bubble) bubble.hidden = true;
    render();
  }

  function clearPendingRobot(restore = true, hideBubble = true) {
    if (!pendingRobot) return false;
    clearTimeout(pendingRobot.timer);
    if (restore && tapTargets.robot) {
      tapTargets.robot.position.y = pendingRobot.y;
      tapTargets.robot.rotation.y = pendingRobot.yaw;
    }
    pendingRobot = null;
    hopRun++;
    hopping = false;
    if (hideBubble) hideRobotBubble();
    render();
    return true;
  }

  function pauseRobotForTravelChoice() {
    if (bubble && !bubble.hidden) clearTimeout(bubbleTimer);
    if (!pendingRobot) return false;
    return clearPendingRobot(true, false);
  }

  function resumeTravelBubble() {
    if (!bubble || bubble.hidden) return false;
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      bubble.hidden = true;
      render();
    }, 4200);
    return true;
  }

  bubble?.addEventListener("pointerenter", pauseRobotForTravelChoice);
  bubble?.addEventListener("focusin", pauseRobotForTravelChoice);

  const ROBOT_FOLLOW_DELAY_MS = 2500;
  function tapRobot() {
    if (suppressRobotClick) {
      suppressRobotClick = false;
      return false;
    }
    const rb = tapTargets.robot;
    if (!rb || hopping || pendingRobot || leaving) return false;
    companion?.wink();

    const home = { y: rb.position.y, yaw: rb.rotation.y };
    const facing = Math.atan2(camera.position.x - rb.position.x, camera.position.z - rb.position.z);
    const delta = Math.atan2(Math.sin(facing - home.yaw), Math.cos(facing - home.yaw));
    const run = ++hopRun;
    const started = performance.now();
    const duration = reducedMotion() ? 1 : 420;

    showRobotBubble(copy().robotLine || "Which room would you like to visit?");
    hopping = true;
    pendingRobot = {
      y: home.y,
      yaw: home.yaw,
      timer: setTimeout(() => {
        if (!pendingRobot) return;
        pendingRobot = null;
        onTravelChoice();
      }, ROBOT_FOLLOW_DELAY_MS),
    };

    const animate = (now) => {
      if (run !== hopRun || !pendingRobot) return;
      const progress = Math.min(1, (now - started) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      rb.rotation.y = home.yaw + delta * eased;
      rb.position.y = home.y + (reducedMotion() ? 0 : Math.sin(progress * Math.PI) * .1);
      render();
      if (progress < 1) {
        requestAnimationFrame(animate);
        return;
      }
      rb.position.y = home.y;
      rb.rotation.y = home.yaw;
      hopping = false;
    };
    requestAnimationFrame(animate);
    return true;
  }

  function setDoorOpen(progress) {
    doorPivot.rotation.y = -1.28 * progress;
    doorRevealMat.opacity = Math.min(.86, progress * .86);
  }

  function makeFade(transitionColor = "#6b5bd8") {
    const node = Object.assign(document.createElement("div"), {
      className: "portal-fade",
      "aria-hidden": "true",
    });
    Object.assign(node.style, {
      position: "fixed",
      inset: "0",
      zIndex: "60",
      background: `radial-gradient(ellipse at 50% 55%, ${transitionColor} 0%, #2a2150 55%, #0e0c20 100%)`,
      opacity: "0",
      transition: "opacity .65s ease",
    });
    document.body.append(node);
    requestAnimationFrame(() => {
      if (node.isConnected) node.style.opacity = "1";
    });
    return node;
  }

  function closePortal(force = false) {
    if (!leaving || (leaving.fading && !force)) return false;
    leaving.cancelled = true;
    cancelAnimationFrame(leaving.frame);
    leaving.fade?.remove();
    setDoorOpen(0);
    camera.position.copy(leaving.position);
    look.yaw = leaving.yaw;
    look.pitch = leaving.pitch;
    applyLook();
    leaving = null;
    drag = null;
    render();
    return true;
  }

  function leaveToRoom01({ transitionColor = "#6b5bd8", destinationUrl = null } = {}) {
    if (leaving) return Promise.resolve(false);
    clearPendingRobot(false);
    hideRobotBubble();
    glide++;

    const destination = new URL(destinationUrl || "../", location.href);
    destination.searchParams.set("lang", lang);
    destination.searchParams.set("from", "room02");
    const from = { position: camera.position.clone(), yaw: look.yaw, pitch: look.pitch };
    if (reducedMotion()) {
      location.assign(destination.href);
      return Promise.resolve(true);
    }

    recordMusic.stop(); // the music ends when the visitor walks out
    leaving = { ...from, cancelled: false, fading: null, frame: 0, started: performance.now() };
    const run = leaving;
    const stand = new THREE.Vector3(DOOR.x, 1.5, 1.56);
    const inward = new THREE.Vector3(1.8, 1.5, 1.0);
    const start = from.position.clone();
    const doorway = new THREE.Vector3(DOOR.x, 1.45, HD);
    const yawFor = (target, pos) => Math.atan2(-(target.x - pos.x), -(target.z - pos.z));
    const ease = (k) => k * k * (3 - 2 * k);
    const segment = (time, begin, end) => Math.min(1, Math.max(0, (time - begin) / (end - begin)));
    const started = performance.now();
    const total = 3200;

    return new Promise((resolve) => {
      const step = (now) => {
        if (run.cancelled || leaving !== run) {
          resolve(false);
          return;
        }
        const time = now - started;
        const moveInward = ease(segment(time, 900, 1500));
        const walkToDoor = ease(segment(time, 1500, 2200));
        const stepThrough = ease(segment(time, 2200, 2400));
        camera.position.copy(start)
          .lerp(inward, moveInward)
          .lerp(stand, walkToDoor)
          .lerp(new THREE.Vector3(DOOR.x, 1.5, 1.68), stepThrough);

        const targetYaw = yawFor(doorway, camera.position);
        const yawDelta = Math.atan2(Math.sin(targetYaw - from.yaw), Math.cos(targetYaw - from.yaw));
        look.yaw = from.yaw + yawDelta * ease(segment(time, 0, 1000));
        look.pitch = from.pitch + (-.02 - from.pitch) * ease(segment(time, 200, 1200));
        setDoorOpen(ease(segment(time, 350, 1500)));

        if (time > 2400 && !run.fade) {
          run.fading = true;
          run.fade = makeFade(transitionColor);
        }
        render();
        if (time < total) {
          run.frame = requestAnimationFrame(step);
          return;
        }
        location.assign(destination.href);
        resolve(true);
      };
      run.frame = requestAnimationFrame(step);
    });
  }

  function cancelPendingForInput(event) {
    if (event.target?.closest?.("[data-travel-door-action]")) return;
    if (!pendingRobot) return;
    const portalButton = event.target?.closest?.("#portalBtn");
    clearPendingRobot(true);
    if (portalButton) {
      event.preventDefault();
      event.stopPropagation();
      onTravelChoice();
      return;
    }
    suppressTap = true;
  }

  el.addEventListener("pointerdown", (event) => {
    cancelPendingForInput(event);
    if (arriving || travelling || leaving) return;
    downAt = [event.clientX, event.clientY];
    lookRun++;
    glide++;
    vel = { x: 0, y: 0 };
    drag = { x: event.clientX, y: event.clientY };
    el.setPointerCapture(event.pointerId);
    el.style.cursor = "grabbing";
  });

  el.addEventListener("pointermove", (event) => {
    if (leaving || !drag || arriving) return;
    const radiansPerPixel = camera.fov * Math.PI / 180 / (el.clientHeight || 500) / camera.zoom;
    const now = performance.now();
    const dt = Math.max(8, now - (lastMove || now - 16)) / 1000;
    const dx = (event.clientX - drag.x) * radiansPerPixel;
    const dy = (event.clientY - drag.y) * radiansPerPixel;
    controls.turn(dx, dy);
    vel = { x: vel.x * .5 + dx / dt * .5, y: vel.y * .5 + dy / dt * .5 };
    lastMove = now;
    drag = { x: event.clientX, y: event.clientY };
  });

  function endDrag() {
    const wasDragging = !!drag;
    drag = null;
    if (!leaving) el.style.cursor = "grab";
    if (!wasDragging || reducedMotion() || performance.now() - lastMove > 90 || Math.hypot(vel.x, vel.y) < .08) {
      lastMove = 0;
      return;
    }
    lastMove = 0;
    const run = ++glide;
    let last = performance.now();
    const step = (now) => {
      if (run !== glide || arriving || travelling || leaving) return;
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      const before = look.yaw + look.pitch;
      controls.turn(vel.x * dt, vel.y * dt);
      const friction = Math.exp(-dt / .22);
      vel = { x: vel.x * friction, y: vel.y * friction };
      if (Math.hypot(vel.x, vel.y) > .02 && look.yaw + look.pitch !== before) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  el.addEventListener("pointerup", (event) => {
    endDrag();
    if (suppressTap) {
      suppressTap = false;
      return;
    }
    if (!downAt || Math.hypot(event.clientX - downAt[0], event.clientY - downAt[1]) > 6) return;

    const rect = el.getBoundingClientRect();
    tapAt.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    tapRay.setFromCamera(tapAt, camera);
    scene.updateMatrixWorld(true);
    const hitSwitch = tapRay.intersectObjects(lightSwitchHits, false)[0]?.object;
    if (hitSwitch) { toggleLightSwitch(hitSwitch.userData.lightSwitch); return; }
    const robot = tapTargets.robot;
    const robotBounds = robot ? new THREE.Box3().setFromObject(robot).expandByScalar(.05) : null;
    const hitRobot = !!(robotBounds && tapRay.ray.intersectBox(robotBounds, new THREE.Vector3()));
    const hitDoor = tapRay.intersectObject(doorPivot, true).length > 0;
    if (hitDoor) {
      onTravelChoice();
      return;
    }
    if (hitRobot) { tapRobot(); return; }
    tapClient = [event.clientX, event.clientY];
    const story = storyAt();
    if (story === "vinyl-corner") { // the record corner: a tap starts a piece, every next tap goes to the next one (round the four), a tap on the tonearm stops it
      if (recordMusic.state().playing && armTapped()) { recordMusic.stop(); deckSync(); showPropStory("vinyl-lifted"); return; } // a tap on the tonearm lifts the needle
      const now = recordMusic.next(); if (now >= 0) vinylFound = true; deckSync();
      showPropStory(now === 10 ? "vinyl-music-prayer" : now === 9 ? "vinyl-music-dusk" : now === 8 ? "vinyl-music-bay" : now === 7 ? "vinyl-music-light" : now === 6 ? "vinyl-music-train" : now === 5 ? "vinyl-music-golden" : now === 4 ? "vinyl-music-morning" : now === 3 ? "vinyl-music-game" : now === 2 ? "vinyl-music-night" : now === 0 ? "vinyl-music" : now === 1 ? "vinyl-music-b" : "vinyl-corner");
      return;
    }
    if (story === "whiteboard") { onLookChange("board"); lookTo("board"); return; }
    if (story === "tv-screen" || story === "tv-panel") {
      const cur = chosen.tv === "auto" ? (mood === "weekend" || mood === "series" ? "film" : mood === "night" ? "play" : "off") : chosen.tv;
      const next = ({ off: "play", play: "game", game: "film", film: "off" })[cur] ?? "play";
      setChoice("tv", next); onChoiceChange("tv", next);
      showPropStory("tv-screen-" + next);
      return;
    }
    if (story === "game-pad" || story === "game-pad-dock" || story === "game-console" || story === "tv-bay-game-cases") {
      const cur = chosen.tv === "auto" ? (mood === "weekend" || mood === "series" ? "film" : mood === "night" ? "play" : "off") : chosen.tv;
      if (cur === "off" || cur === "film") {
        setChoice("tv", "play"); onChoiceChange("tv", "play");
        showPropStory("game-pad-wake");
        return;
      }
      showPropStory(story === "game-pad-dock" ? "game-pad-ready" : story);
      return;
    }
    if (story === "door-mat" || story === "sneakers") { showPropStory("door-" + (DOOR_LINES[mood] ? mood : "any")); return; }
    if (story === "desk-note" && mood === "series") { showPropStory("desk-note-series"); return; }
    if (story === "bedside-phone" && mood === "sunday") { showPropStory("phone-sunday"); return; }
    if (story) showPropStory(story === "bedside-phone" && mood === "night" ? "phone-music" : story === "bedside-phone" && mood === "series" ? "bedside-phone-lit" : story);
  });
  el.addEventListener("pointercancel", endDrag);

  // Tap a small prop to read one line about it (Room 03's entry nook does the same). Zero geometry: the tap ray finds the prop group by
  // name; the bedside pocket is tiny, so a ray through its slightly enlarged box also counts when nothing else is in front of it.
  const PROP_STORIES = {
    "tv-screen": true, "tv-panel": true, "game-pad": { zh: "雙人手把就緒中，夜戰隨時開打。", en: "Two controllers ready for tonight's co-op run." }, "game-pad-dock": true,
    "game-pad-wake": { zh: "手把一拿起來就透過 HDMI 喚醒電視進入〈夜戰〉模式！", en: "Picking up the controller woke the console and TV straight into the game!" },
    "game-pad-ready": { zh: "P1 霧白與 P2 充電座雙手把都亮著電青燈條，第二位隨時加入。", en: "Both P1 chalk-white and P2 docked controllers glow cyan — ready for player two." },
    "game-console": { zh: "主機和六盒實體遊戲片就收在開放格裡，點電視可切換主機首頁。", en: "Console and six boxed games sit in the open bay — tap the TV to see the home menu." },
    "tv-bay-game-cases": { zh: "精選的六款主機遊戲收藏，最右邊那盒昨晚才玩過。", en: "Six boxed console favourites; the leaning one on the right was played last night." },
    "tv-soundbar": { zh: "電視下方這支霧黑聲霸讓夜戰與電影都有立體聲場。", en: "The matte charcoal soundbar under the bezel anchors the room's game and film audio." },
    "tv-screen-play": { zh: "電視開啟：〈夜戰〉雙人合作模式（再點螢幕可切換主機首頁／電影／關閉）。", en: "TV on: 2-player night co-op (tap screen again to cycle home / film / off)." },
    "tv-screen-game": { zh: "電視切換：主機待機首頁選單（再點螢幕切換電影／關閉）。", en: "TV switched: Console home menu (tap screen to cycle film / off)." },
    "tv-screen-film": { zh: "電視切換：黃昏山屋電影中（再點螢幕關閉電視）。", en: "TV switched: Dusk cabin film playing (tap screen to turn off)." },
    "tv-screen-off": { zh: "電視已關閉（點電視螢幕或手把即可喚醒開機）。", en: "TV is off (tap the screen or a controller to wake)." },
    "bedside-pocket": { zh: "床邊口袋：眼鏡盒和充電盤，是睡前最後一個動作。", en: "The bedside pocket: glasses case and charging puck, the last thing before sleep." },
    "vinyl-corner": { zh: "黑膠一次只放一張，A 面放完才翻面。", en: "One record at a time; flip it only when side A ends." },
    "vinyl-music": { zh: "♪ 布魯克林窗台（A 面）。🎹 鋼琴和老派節拍。點唱片換下一首，點唱針停止。", en: "♪ Brooklyn Windowsill (side A). 🎹 Piano over a dusty beat. Tap the record for the next piece, tap the needle to stop." },
    "vinyl-music-night": { zh: "♪ 追劇夜。🎻 低音鋼琴、顫音弦樂和銅管慢慢堆高，像一部電影的片頭。點唱片換下一首，點唱針停止。", en: "♪ Series Night. 🎻 Low piano, tremolo strings and brass build like a film’s opening titles. Tap the record for the next piece, tap the needle to stop." },
    "vinyl-music-game": { zh: "♪ 夜戰。⚡ 140 BPM 的電子脈衝、808 低音和鋼琴弦樂，一路推向落下，會一直循環。點唱片換下一首，點唱針停止。", en: "♪ Late-Night Game. ⚡ A 140 BPM electronic pulse, deep 808 bass and piano with strings building to the drop; it loops. Tap the record for the next piece, tap the needle to stop." },
    "vinyl-music-morning": { zh: "♪ 早安咖啡。☕ 114 BPM 陽光 D 大調，木箱鼓、鋼琴和鐵琴輕快開場。點唱片換下一首，點唱針停止。", en: "♪ Morning Pour. ☕ 114 BPM sunlit D major: cajon, bright piano and vibraphone in an upbeat groove. Tap the record for the next piece, tap the needle to stop." },
    "vinyl-music-train": { zh: "♪ 雨霽首班車。點唱片換下一首，點唱針停止。", en: "♪ First Train After Rain. Tap the record for the next piece, tap the needle to stop." },
    "vinyl-music-bay": { zh: "♪ 海灣傍晚的窗。點唱片換下一首，點唱針停止。", en: "♪ Windows at the Bay. Tap the record for the next piece, tap the needle to stop." },
    "vinyl-music-prayer": { zh: "♪ 星空下的禱告。點唱片換下一首，點唱針停止。", en: "♪ Prayer Beneath the Stars. Tap the record for the next piece, tap the needle to stop." },
    "vinyl-music-dusk": { zh: "♪ 初燈時分。點唱片換下一首，點唱針停止。", en: "♪ First Lamps of Dusk. Tap the record for the next piece, tap the needle to stop." },
    "vinyl-music-light": { zh: "♪ 留燈的人。點唱片換下一首，點唱針停止。", en: "♪ A Light Left On. Tap the record for the next piece, tap the needle to stop." },
    "vinyl-music-golden": { zh: "♪ 金色潮汐。🌅 112 BPM 陽光 F 大調，平台鋼琴、長笛、寬廣墊音與 808 律動。點唱片換下一首，點唱針停止。", en: "♪ Golden Tide. 🌅 112 BPM sunlit F major: grand piano, concert flute, wide pad and tuned 808 groove. Tap the record for the next piece, tap the needle to stop." },
    "vinyl-lifted": { zh: "唱針抬起來了。再點唱片，從頭開始。", en: "The needle is lifted. Tap the record to start again." },
    "vinyl-music-b": { zh: "♪ 防火梯的雨（B 面）。🎹 慢一點的深夜鋼琴，窗外下著雨。點唱片換下一首，點唱針停止。", en: "♪ Fire Escape Rain (side B). 🎹 A slower late-night piano, rain at the window. Tap the record for the next piece, tap the needle to stop." },
    "hint-vinyl": { zh: "點一下發光圈裡的唱片機，有音樂喔 🎵", en: "Tap the record player in the glowing ring for some music 🎵" },
    bookshelf: { zh: "書沒讀完也沒關係，擺在手邊就安心。", en: "Unfinished books are fine; having them within reach feels good." },
    "bedside-phone": { zh: "手機面朝下放著，今晚不想被打擾。", en: "The phone lies face down; not to be disturbed tonight." },
    "hint-work": { zh: "點一下：螢幕邊的小便條。", en: "Tap: the little note on the monitor." },
    "hint-bed": { zh: "點一下：床頭的手機。", en: "Tap: the phone by the bed." },
    "hint-sofa": { zh: "點一下茶几上的熱美式與貝果點心，或轉向窗邊黑膠聽音樂。", en: "Tap the coffee and bagel on the travertine table, or turn to the vinyl corner." },
    "sofa-stone-table": { zh: "石材小茶几上備好剛烤好的芝麻貝果、餅乾與熱美式。", en: "A travertine table set with a toasted sesame bagel, a cookie and hot black coffee." },
    "sofa-table-mug": { zh: "這杯熱美式還冒著白煙，坐在藍灰沙發剛好伸手拿。", en: "Hot black coffee steaming beside the slate sofa." },
    "sofa-table-pastry-plate": { zh: "布魯克林芝麻貝果搭巧克力碎餅乾，剛剛好配下午茶。", en: "A toasted Brooklyn sesame bagel with cream cheese and a chocolate-chip cookie." },
    "sofa-table-book-a": { zh: "茶几上放著兩本讀到一半的精裝書與鋼筆。", en: "Two hardbacks and a fountain pen waiting on the travertine table." },
    "sofa-table-book-b": { zh: "茶几上放著兩本讀到一半的精裝書與鋼筆。", en: "Two hardbacks and a fountain pen waiting on the travertine table." },
    "bed-wall-sconce": { zh: "床頭右側補了一盞小壁燈，睡前翻幾頁書剛好不刺眼。", en: "A warm reading sconce beside the headboard for a few quiet pages before sleep." },
    "desk-note": NOTE_LINES.focus, "desk-note-series": NOTE_LINES.series, "phone-sunday": PHONE_SUNDAY,
    whiteboard: true, "door-mat": true, sneakers: true, "door-golden": DOOR_LINES.golden, "door-night": DOOR_LINES.night, "door-any": DOOR_LINES.any,
    "hint-board": { zh: "點一下白板：這個週末的五件事。", en: "Tap the whiteboard: five things for the weekend." },
    "phone-music": { zh: "手機螢幕上的月亮，和杯子上的那一輪很像。", en: "The moon on the phone looks just like the one on the cup." },
    "bedside-phone-lit": { zh: "手機亮了一下：「到家了嗎？窗邊的燈幫你開著。」", en: "The phone lights up: “Home yet? I left the window lamp on for you.”" },
    "window-sill-cluster": { zh: "窗台上有一小盆多肉、一本還沒看完的本子，和一杯水。", en: "On the sill: a small succulent, a notebook left for later, and a glass of water." },
  };
  const storyCaption = document.createElement("div");
  storyCaption.id = "propStory"; storyCaption.setAttribute("role", "status"); storyCaption.setAttribute("aria-live", "polite");
  Object.assign(storyCaption.style, { position: "absolute", left: "50%", bottom: "14px", transform: "translateX(-50%)", maxWidth: "min(320px, 86%)", padding: "9px 14px", borderRadius: "14px", background: "#fffc", color: "#24302c", boxShadow: "0 5px 18px #0003", fontSize: "14px", fontWeight: "700", lineHeight: "1.45", textAlign: "center", pointerEvents: "none", opacity: "0", transition: "opacity .25s ease", zIndex: "4" });
  stage.append(storyCaption);
  // the record by the window (Paul, 2026-11-17: Room 02 plays one Brooklyn piece when its record corner is tapped; 2026-11-22: series night plays the epic piece; 2026-11-28: a late-night game piece).
  // Paul 2026-11-28: every tap on the record goes to the NEXT piece, and after the last it comes round to the first; the tonearm is what stops it (a tap on the arm lifts the needle). The first four sides are
  // 0 = side A (Brooklyn Windowsill), 1 = side B (Fire Escape Rain), 2 = Series Night, 3 = Late-Night Game. The first tap starts the piece that matches the mood (series night: 2, late-night game: 3, else 0).
  const recordMusic = (() => {
    const base = createRoomRecord(), epic = createNightMusic(), game = createGameMusic(), morning = createMorningMusic(), golden = createGoldenTideMusic(); let current = -1;
    const train = createFirstTrain({ onError: () => { current = -1; deckSync(); } }), light = createLightLeftOn({ onError: () => { current = -1; deckSync(); } });
    const bayRecording = createRecording(bayWindows, { onError: () => { current = -1; deckSync(); } });
    const duskRecording = createRecording(firstLamps, { onError: () => { current = -1; deckSync(); } });
    const prayerRecording = createRecording(prayer, { onError: () => { current = -1; deckSync(); } });
    const order = [0, 1, 2, 3, 6, 7, 4, 5, 8, 9, 10];
    const stopAll = () => { prayerRecording.stop(); duskRecording.stop(); bayRecording.stop(); train.stop(); light.stop(); base.stop(); epic.stop(); game.stop(); morning.stop(); golden.stop(); };
    const startAt = (i) => { stopAll(); const ok = i === 0 ? base.start(0) : i === 1 ? base.start(1) : i === 2 ? epic.start(0, { playlist: true }) : i === 3 ? game.start(0) : i === 4 ? morning.start(0) : i === 6 ? train.start() : i === 7 ? light.start() : i === 8 ? bayRecording.start() : i === 9 ? duskRecording.start() : i === 10 ? prayerRecording.start() : golden.start(0); current = ok ? i : -1; return current; };
    return {
      start: (w) => startAt(w === 1 ? 1 : 0) >= 0,
      stop() { stopAll(); current = -1; },
      resume() { base.resume?.(); epic.resume?.(); game.resume?.(); morning.resume?.(); golden.resume?.(); },
      next() { const first = mood === "series" ? 2 : mood === "night" ? 3 : 0; return startAt(current < 0 ? first : order[(order.indexOf(current) + 1) % order.length]); }, // returns the piece now playing, or -1
      state() {
        if (current === 10) return { ...prayerRecording.state(), side: 10 };
        if (current === 9) return { ...duskRecording.state(), side: 9 };
        if (current === 8) return { ...bayRecording.state(), side: 8 };
        if (current === 7) return { ...light.state(), side: 7 };
        if (current === 6) return { ...train.state(), side: 6 };
        if (current === 5) { const gt = golden.state(); return { ...gt, side: 5, title: "金色潮汐", titleEn: "Golden Tide", golden: true }; }
        if (current === 4) { const m = morning.state(); return { ...m, side: 4, title: "早安咖啡", titleEn: "Morning Pour", morning: true }; }
        if (current === 3) { const g = game.state(); return { ...g, side: 3, title: "夜戰", titleEn: "Late-Night Game", game: true }; }
        if (current === 2) { const e = epic.state(); return { ...e, side: 2, title: "追劇夜", titleEn: "Series Night", epic: true }; }
        return base.state();
      },
    };
  })();
  let storyTimer = 0, storyKey = null, vinylFound = false, vinylHintAt = -1e9, vinylRing = null; const vinylReadyAt = performance.now(); // vinylFound: the visitor has started the music, so the hints stop
  const hidePropStory = () => { clearTimeout(storyTimer); storyCaption.style.opacity = "0"; storyKey = null; };
  const boardCard = createCard({ stage, getLang: () => lang, onNext: async (name) => { onMoodChange(name); await setMood(name); },
    onClose: () => { onLookChange(boardFrom); lookTo(boardFrom); } });
  function showPropStory(key) {
    const story = PROP_STORIES[key]; if (!story || boardCard.open()) return; // the whiteboard card speaks alone
    storyKey = key; storyCaption.textContent = story[lang] || story.zh; storyCaption.style.opacity = "1";
    clearTimeout(storyTimer); storyTimer = setTimeout(() => { storyCaption.style.opacity = "0"; storyKey = null; }, 4600);
  }
  let tapClient = null; // where the last tap landed on screen (client px), for the finger-sized tap radius below
  function armTapped() {
    scene.updateMatrixWorld(true); camera.updateMatrixWorld();
    const hit = tapRay.intersectObject(armGroup, true)[0], solid = tapRay.intersectObjects(root.children, true).filter((h) => h.object.visible && !(h.object.material?.transparent && h.object.material.opacity < .5))[0];
    if (hit && (!solid || hit.distance <= solid.distance + .03)) return true;
    for (let node = solid?.object; node; node = node.parent) if (node === vin) return false; // the tap landed on the record or its plinth: that is "next", not "stop"
    if (!tapClient) return false;
    const rect = el.getBoundingClientRect(), head = armGroup.getObjectByName("tonearm-headshell"), pivot = root.getObjectByName("tonearm-pivot");
    for (const object of [head, pivot]) {
      if (!object) continue;
      const p = object.getWorldPosition(new THREE.Vector3()).project(camera);
      if (p.z >= 1) continue;
      if (Math.hypot(tapClient[0] - (rect.left + ((p.x + 1) / 2) * rect.width), tapClient[1] - (rect.top + ((1 - p.y) / 2) * rect.height)) < 34) return true;
    }
    return false;
  }
  function storyAt() {
    // The wardrobe carcass is a solid box whose invisible volume reaches into the room from some looks, so it would swallow a tap meant for
    // the bookshelf beyond it; taps pass through the wardrobe. Glass and other see-through meshes are skipped too.
    const inWardrobe = (object) => { for (let node = object; node; node = node.parent) if (node.name === "wardrobe") return true; return false; };
    const hits = tapRay.intersectObjects(root.children, true).filter((hit) => hit.object.visible && !inWardrobe(hit.object) && !(hit.object.material?.transparent && hit.object.material.opacity < .5));
    const first = hits[0];
    const keyOf = (object) => { for (let node = object; node; node = node.parent) if (PROP_STORIES[node.name]) return node.name; return null; };
    const direct = first ? keyOf(first.object) : null;
    if (direct) return direct;
    const pocket = root.getObjectByName("bedside-pocket");
    if (pocket) {
      const point = tapRay.ray.intersectBox(new THREE.Box3().setFromObject(pocket).expandByScalar(.04), new THREE.Vector3());
      if (point && (!first || point.distanceTo(tapRay.ray.origin) <= first.distance + .05)) return "bedside-pocket";
    }
    // A tap on the sill ledge itself also reads the cluster line. Do not use a world box here: that would steal taps meant for the record player under the window.
    if (first) { for (let node = first.object; node; node = node.parent) if (node.name === "window-sill") return "window-sill-cluster"; }
    // The phone is 7 x 15 cm: a few pixels on a phone screen, so a ray through its slightly enlarged box counts too.
    // The phone (7 x 15 cm) and the desk note (9.5 cm) are a few pixels in the overview and a finger is wider than that (Paul 2026-11-11: the note was too small to
    // tap), so a tap within 34 px of one of them on screen counts, the nearest wins, as long as nothing solid is clearly in front of it.
    if (tapClient) {
      const rect = el.getBoundingClientRect(); let best = null, bestDistance = 34;
      for (const small of ["bedside-phone", "desk-note", "window-sill-cluster"]) {
        const object = root.getObjectByName(small); if (!object || !object.visible) continue;
        const c = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3()), p = c.clone().project(camera);
        if (p.z >= 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1) continue;
        const d = Math.hypot(tapClient[0] - (rect.left + ((p.x + 1) / 2) * rect.width), tapClient[1] - (rect.top + ((1 - p.y) / 2) * rect.height));
        if (d < bestDistance) { best = small; bestDistance = d; }
      }
      if (best) return best;
    }
    return null;
  }

  document.addEventListener("pointerdown", (event) => {
    if (!pendingRobot || event.target === el || event.target?.closest?.("#portalBtn")) return;
    if (event.target?.closest?.("[data-travel-door-action]")) { pauseRobotForTravelChoice(); return; }
    suppressRobotClick = event.target === hitTarget;
    clearPendingRobot(true);
  }, true);

  el.addEventListener("pointermove", (event) => {
    if (event.buttons || leaving) return;
    const rect = el.getBoundingClientRect();
    tapAt.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    tapRay.setFromCamera(tapAt, camera);
    el.style.cursor = tapRay.intersectObject(doorPivot, true).length ? "pointer" : "grab";
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (pendingRobot) clearPendingRobot(true);
    else closePortal();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) closePortal(true);
  });

  // Arriving from Room 01's door: the camera starts in the doorway at eye height, looking into the room, then walks to the middle of the
  // room (the opening look), clear of the wardrobe. Reduced motion: it simply starts there.
  function arrive() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve(false);
    arriving = true;
    const from = { pos: new THREE.Vector3(DOOR.x, 1.58, HD - .25), yaw: 0, pitch: -.04 };
    camera.position.copy(from.pos); look.yaw = from.yaw; look.pitch = from.pitch; applyLook(); render(); // the first frame is already in the doorway
    const t0 = performance.now(), T = 2600, ease = (k) => k * k * (3 - 2 * k);
    return new Promise((resolve) => {
      const step = (now) => {
        const k = Math.min(1, (now - t0) / T), e = ease(k), lift = ease(Math.min(1, Math.max(0, (k - .25) / .75)));
        camera.position.lerpVectors(from.pos, CENTER, e);
        look.yaw = from.yaw + (LOOKS.center.yaw - from.yaw) * lift; look.pitch = from.pitch + (LOOKS.center.pitch - from.pitch) * lift;
        applyLook(); render();
        if (k < 1) requestAnimationFrame(step); else { camera.position.copy(CENTER); look.yaw = LOOKS.center.yaw; look.pitch = LOOKS.center.pitch; setZoom(LOOKS.center.zoom); centred = true; lookName = "center"; applyLook(); arriving = false; render(); resolve(true); }
      };
      requestAnimationFrame(step);
    });
  }

  // ---------- materials ----------
  const wallMat = new THREE.MeshStandardMaterial({ color: "#f5eee2", roughness: .95 }); // designer pass: one family of warm whites on the plain walls, not three beiges
  const mainWallMat = new THREE.MeshStandardMaterial({ color: "#f5ede0", roughness: .95 });
  const trimMat = new THREE.MeshStandardMaterial({ color: "#efe9dc", roughness: .7 });
  const frameMat = new THREE.MeshStandardMaterial({ color: "#f1ede4", roughness: .55 });
  const floorMat = new THREE.MeshStandardMaterial({ map: boardsTexture(), color: "#f0e7da", roughness: .66 }); // a touch less orange: natural oak, not honey
  art("room02-brooklyn-oak-floor-v1.webp", { repeat: [ROOM.w / 1.2, ROOM.d / 1.2], apply: (t) => { floorMat.map = t; floorMat.needsUpdate = true; } }); // Codex's batch 19 narrow-strip oak (17 boards a picture, about 7 cm each); one picture is about 1.2 m of boards
  const ceilMat = new THREE.MeshStandardMaterial({ color: "#f3efe6", roughness: 1 });
  // The room's light hangs 30 cm under the ceiling, so the plaster above it went pure white over a metre wide. A soft shoulder on the ceiling alone holds the pool as light, not as a hole; the room below is unchanged.
  ceilMat.onBeforeCompile = (shader) => { shader.fragmentShader = shader.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directDiffuse /= 1. + 1.5 * max(reflectedLight.directDiffuse.r, max(reflectedLight.directDiffuse.g, reflectedLight.directDiffuse.b));"); };
  ceilMat.customProgramCacheKey = () => "room02-ceiling-shoulder-v1";
  const doorMat = new THREE.MeshStandardMaterial({ color: "#f1ece3", roughness: .5 }); // a painted white interior door, the American way (was a plain tan slab)
  const metalMat = new THREE.MeshStandardMaterial({ color: "#8d8a84", roughness: .35, metalness: .6 });

  let renderSoon = null; // set to render() further down, once it exists
  let wallCement = null; // the soft paint finish, kept so a colour swap can put it back after the wallpaper
  const wallTexApply = (t) => { wallCement = t; for (const m of [wallMat, mainWallMat, featureMat]) { if (m === featureMat && chosen.wall === "paper") continue; m.map = t; m.needsUpdate = true; } };
  const root = new THREE.Group(); root.name = "bedroom"; scene.add(root);
  const add = (geo, mat, name, x, y, z, { shadow = true } = {}) => {
    const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true; root.add(m); return m;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

  // ---------- shell ----------
  add(new THREE.PlaneGeometry(ROOM.w, ROOM.d), floorMat, "floor", 0, 0, 0, { shadow: false }).rotation.x = -Math.PI / 2;
  // A slab, not a plane, and its outer faces cast too: the sunset stands above the ceiling line, and a thin shell let it draw bright lines along the corners.
  ceilMat.shadowSide = wallMat.shadowSide = THREE.DoubleSide;
  add(box(ROOM.w + .2, .1, ROOM.d + .2), ceilMat, "ceiling", 0, ROOM.h + .05, 0);
  const T = .1; // wall thickness, built outward so the inside faces stay at the room size
  // north wall: four blocks around the window opening, so daylight really passes through it
  const wx0 = WINDOW.x - WINDOW.w / 2, wx1 = WINDOW.x + WINDOW.w / 2, wTop = WINDOW.sill + WINDOW.h;
  add(box(wx0 + HW, ROOM.h, T), wallMat, "wall-n-left", (-HW + wx0) / 2, ROOM.h / 2, -HD - T / 2);
  add(box(HW - wx1, ROOM.h, T), wallMat, "wall-n-right", (wx1 + HW) / 2, ROOM.h / 2, -HD - T / 2);
  add(box(WINDOW.w, WINDOW.sill, T), wallMat, "wall-n-below", WINDOW.x, WINDOW.sill / 2, -HD - T / 2);
  add(box(WINDOW.w, ROOM.h - wTop, T), wallMat, "wall-n-above", WINDOW.x, (wTop + ROOM.h) / 2, -HD - T / 2);
  // south wall with the door opening
  const dx0 = DOOR.x - DOOR.w / 2, dx1 = DOOR.x + DOOR.w / 2;
  add(box(dx0 + HW, ROOM.h, T), wallMat, "wall-s-left", (-HW + dx0) / 2, ROOM.h / 2, HD + T / 2);
  add(box(HW - dx1, ROOM.h, T), wallMat, "wall-s-right", (dx1 + HW) / 2, ROOM.h / 2, HD + T / 2);
  add(box(DOOR.w, ROOM.h - DOOR.h, T), wallMat, "wall-s-above", DOOR.x, (DOOR.h + ROOM.h) / 2, HD + T / 2);
  // the west wall (the big wall in the overview) takes the swappable feature colour; the east wall stays a quiet warm tone
  add(box(T, ROOM.h, ROOM.d + T * 2), mainWallMat, "wall-main-east", HW + T / 2, ROOM.h / 2, 0);
  // The west wall, behind the desk, the TV and the posters, is wallpaper (Paul 2026-10-23: the view outside reads as New York, and American flats
  // paper their walls): Room 01's botanical leaf paper (Paul chose it): cream with soft sage vines, one picture about 1.1 m wide.
  // The colour options below swap it for plain colour as before.
  const stripeTex = new THREE.TextureLoader().load(new URL(compact ? "../tex/wallpaper-botanical-mobile-v1.webp" : "../tex/wallpaper-botanical-v1.webp", import.meta.url).href, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; renderSoon?.(); }); // render() does not exist yet at this point
  stripeTex.wrapS = stripeTex.wrapT = THREE.RepeatWrapping; stripeTex.repeat.set((ROOM.d + .2) / 1.1, ROOM.h / 1.1); stripeTex.anisotropy = 8;
  const featureMat = new THREE.MeshStandardMaterial({ color: "#ffffff", map: stripeTex, roughness: .95 }); // the west wall: wallpaper, or a swappable colour
  art("room02-e2-warm-wall-v1.webp", { repeat: [2.2, 1.6], apply: wallTexApply }); // a soft micro-cement / paint finish, multiplied by each wall colour
  add(box(T, ROOM.h, ROOM.d + T * 2), featureMat, "wall-west", -HW - T / 2, ROOM.h / 2, 0);

  // skirting boards (not across the door)
  const skirt = (w, x, z, rotY, name) => { const m = add(box(w, SKIRT.h, SKIRT.t), trimMat, name, x, SKIRT.h / 2, z, { shadow: false }); m.rotation.y = rotY; };
  skirt(ROOM.w, 0, -HD + SKIRT.t / 2, 0, "skirt-n");
  skirt(ROOM.d, HW - SKIRT.t / 2, 0, Math.PI / 2, "skirt-e");
  skirt(ROOM.d, -HW + SKIRT.t / 2, 0, Math.PI / 2, "skirt-w");
  skirt(dx0 + HW, (-HW + dx0) / 2, HD - SKIRT.t / 2, 0, "skirt-s-left");
  skirt(HW - dx1, (dx1 + HW) / 2, HD - SKIRT.t / 2, 0, "skirt-s-right");

  // ---------- window: frame, sill, two panes of glass and a sky behind ----------
  const fz = -HD + .03, ft = .05;
  add(box(WINDOW.w + .1, ft, .07), frameMat, "window-frame-top", WINDOW.x, wTop + ft / 2, fz, { shadow: false });
  add(box(WINDOW.w + .1, ft, .07), frameMat, "window-frame-bottom", WINDOW.x, WINDOW.sill - ft / 2, fz, { shadow: false });
  add(box(ft, WINDOW.h, .07), frameMat, "window-frame-left", wx0 - ft / 2, WINDOW.sill + WINDOW.h / 2, fz, { shadow: false });
  add(box(ft, WINDOW.h, .07), frameMat, "window-frame-right", wx1 + ft / 2, WINDOW.sill + WINDOW.h / 2, fz, { shadow: false });
  add(box(.04, WINDOW.h, .05), frameMat, "window-mullion", WINDOW.x, WINDOW.sill + WINDOW.h / 2, fz, { shadow: false });
  const sillMat = new THREE.MeshStandardMaterial({ color: "#b98a5a", roughness: .62 }); // light oak, like the desk and the record console: in the wall's own cream the ledge vanished and the small finds on it seemed to float
  add(box(WINDOW.w + .16, .03, .095), sillMat, "window-sill", WINDOW.x, WINDOW.sill - ft - .005, -HD + .0275, { shadow: false }); // 9.5 cm deep: the linen curtains hang 8.6 cm out, so a deeper sill cut through them
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW.w, WINDOW.h), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: .06, depthWrite: false }));
  glass.name = "window-glass"; glass.position.set(WINDOW.x, WINDOW.sill + WINDOW.h / 2, -HD + .01); root.add(glass);
  const clearGlass = glass.material, rainTime = { value: -1 };
  const staticEffects = compact || matchMedia("(pointer: coarse)").matches;
  let wetGlass;
  // Codex's painted frame (a slim white double casement with a handle and hinges; the glass area is fully transparent). It replaces the
  // five plain boxes once it has loaded, and a little overlap onto the wall hides the seam.
  const sashMat = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: .04, roughness: .55 });
  const sash = new THREE.Mesh(new THREE.PlaneGeometry(WINDOW.w + .04, WINDOW.h + .04), sashMat);
  sash.name = "window-sash"; sash.visible = false; sash.position.set(WINDOW.x, WINDOW.sill + WINDOW.h / 2, -HD + .045); root.add(sash);
  art("room02-window-frame-v1.webp", { apply: (t) => {
    sashMat.map = t; sashMat.needsUpdate = true; sash.visible = true;
    for (const n of ["window-frame-top", "window-frame-bottom", "window-frame-left", "window-frame-right", "window-mullion"]) { const o = root.getObjectByName(n); if (o) o.visible = false; }
  } });
  // The view outside is a painted pair (day and night), same buildings and framing. The plane sits 1.2 m behind the wall, so a
  // camera never gets close enough to see its edges; windowArt().covers proves the four window corners stay inside it.
  const texLoader = new THREE.TextureLoader();
  const skyTex = {};
  const loadSky = (time) => skyTex[time] ??= new Promise((resolve) => {
    texLoader.load(artUrl(`studio-window-${time}-v1.webp`), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; resolve(t); }, undefined, () => resolve(null));
  });
  const SKY = { w: 4.8, h: 3.0, y: 1.6, z: -HD - 1.2 };
  const skyMat = new THREE.MeshBasicMaterial({ color: "#cfe2f2", toneMapped: false });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(SKY.w, SKY.h), skyMat);
  sky.name = "window-sky"; sky.position.set(0, SKY.y, SKY.z); root.add(sky);
  let skyTime = "day";
  // A balcony rail and two plants painted on a layer just outside the window, so the city sits beyond them instead of looking pasted on.
  // The camera only turns, so depth comes from this foreground, not from parallax. The night version has not been painted yet:
  // until it arrives the day layer is shown darker at night.
  const fgTex = {};
  const fgMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  const fg = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 1.4), fgMat);
  fg.name = "window-foreground"; fg.visible = false; fg.renderOrder = 2; fg.position.set(WINDOW.x, WINDOW.sill + WINDOW.h / 2 + .02, -HD - .4); root.add(fg);
  const updateForeground = () => {
    const t = fgTex[skyTime] ?? fgTex.day; if (!t) return;
    fgMat.map = t; fgMat.color.setScalar(fgTex[skyTime] ? 1 : .38); fgMat.needsUpdate = true; fg.visible = true; redraw();
  };
  art("room02-window-foreground-day-v1.webp", { apply: (t) => { fgTex.day = t; updateForeground(); } });
  // The night version (the same railing and plants, in blue night light) is only fetched when the room first goes to night: by day it is never seen.
  let fgNightRequested = false;
  const ensureNightForeground = () => { if (fgNightRequested) return; fgNightRequested = true; art("room02-window-foreground-night-v1.webp", { apply: (t) => { fgTex.night = t; updateForeground(); } }); };
  async function setTime(time) {
    if (time === "night") ensureNightForeground();
    const t = await loadSky(time);
    if (!t) return false;
    skyTime = time; skyMat.map = t; skyMat.color.set("#ffffff"); skyMat.needsUpdate = true; updateForeground(); render();
    return true;
  }

  // Window-sill story cluster: the 9.5 cm sill sits dead centre of the opening look and was bare.
  // Three shallow finds stand on the sill top (y 0.860): a terracotta succulent, a linen notebook with a leaning postcard, and a half-full glass of water.
  // Measured neighbours: glass z -2.490, sash plane z -2.455 (y from 0.880), curtain inners x -0.650 / 0.655, curtain hem y 0.941, radiator top y 0.480, plaque far left.
  const sillCluster = new THREE.Group(); sillCluster.name = "window-sill-cluster"; root.add(sillCluster);
  const SILL = Object.freeze({ x0: -(WINDOW.w + .16) / 2, x1: (WINDOW.w + .16) / 2, y0: WINDOW.sill - ft - .005 - .015, top: WINDOW.sill - ft - .005 + .015, z0: -HD + .0275 - .0475, z1: -HD + .0275 + .0475 });
  const sillGlassMat = new THREE.MeshPhysicalMaterial({ color: "#c5d5de", roughness: .08, metalness: .04, transparent: true, opacity: .52, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2 });
  const sillWaterMat = new THREE.MeshStandardMaterial({ color: "#5e9aaf", roughness: .22, metalness: 0, transparent: true, opacity: .92 });
  const sillGlintMat = new THREE.MeshBasicMaterial({ color: "#fff6e4", transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending });
  let sillGlint = null;
  {
    const paintG = (g, hex) => { const col = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
    const sy = SILL.top, zc = -HD + .044; // sit in the reveal: in front of the glass, on the 9.5 cm sill, behind the curtain plane
    const POT = { x: -.255, z: zc - .003 }, BOOK = { x: -.006, z: zc }, GLASS = { x: .258, z: zc };
    const plantParts = [];
    plantParts.push(paintG(new THREE.LatheGeometry([[0, 0], [.027, 0], [.0288, .0026], [.0288, .0042], [.021, .0042], [0, .0042]].map(([r, y]) => new THREE.Vector2(r, y)), 24).translate(POT.x, sy, POT.z), "#c98462")); // saucer
    plantParts.push(paintG(new THREE.LatheGeometry([[0, .004], [.0195, .004], [.022, .008], [.0246, .036], [.026, .044], [.026, .0476], [.0224, .0476], [.0214, .0444], [0, .0428]].map(([r, y]) => new THREE.Vector2(r, y)), 24).translate(POT.x, sy, POT.z), "#c46a45"));
    plantParts.push(paintG(new THREE.CircleGeometry(.0206, 20).rotateX(-Math.PI / 2).translate(POT.x, sy + .0432, POT.z), "#4a3424"));
    for (let ring = 0; ring < 3; ring++) { // crisp rosette: three rings of plump leaves, smaller and more upright toward the centre
      const n = [9, 7, 5][ring], len = [.024, .017, .011][ring], tilt = [1.12, .72, .28][ring], green = ["#4f7d4a", "#67945f", "#86ad7c"][ring];
      for (let i = 0; i < n; i++) {
        const a = (i + ring * .5) / n * Math.PI * 2;
        const leaf = new THREE.SphereGeometry(1, 12, 8).scale(.007 - ring * .0009, len / 2, .0036).translate(0, len / 2, 0).rotateX(tilt).rotateY(a).translate(POT.x, sy + .043, POT.z);
        plantParts.push(paintG(leaf, green));
      }
    }
    const plant = new THREE.Mesh(mergeGeometries(plantParts, false), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 }));
    plant.name = "window-sill-plant"; plant.castShadow = false; plant.receiveShadow = true; sillCluster.add(plant);
    plantParts.forEach((g) => g.dispose());

    const bookParts = [
      paintG(new THREE.BoxGeometry(.098, .012, .050).rotateY(.06).translate(BOOK.x, sy + .006, BOOK.z), "#dcc7a4"),
      paintG(new THREE.BoxGeometry(.090, .008, .044).rotateY(.06).translate(BOOK.x, sy + .0094, BOOK.z), "#f3ead8"),
      paintG(new THREE.BoxGeometry(.098, .012, .004).rotateY(.06).translate(BOOK.x, sy + .006, BOOK.z - .023), "#c4a882"),
    ];
    const book = new THREE.Mesh(mergeGeometries(bookParts, false), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86 }));
    book.name = "window-sill-book"; book.castShadow = false; book.receiveShadow = true; sillCluster.add(book);
    bookParts.forEach((g) => g.dispose());

    const cardTex = canvasTex(192, 128, (ctx, w, h) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#f0b27a"); sky.addColorStop(.5, "#f3d2a4"); sky.addColorStop(1, "#8aa7b4"); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#8a5a48"; for (let i = 0; i < 9; i++) { const bw = 14 + (i * 5) % 8, bh = 22 + (i * 11) % 28; ctx.fillRect(8 + i * 20, h * .78 - bh, bw, bh + 8); }
      ctx.fillStyle = "#d9c4a0"; ctx.fillRect(0, h * .78, w, h * .22);
      ctx.strokeStyle = "#fff8ee"; ctx.lineWidth = 7; ctx.strokeRect(4, 4, w - 8, h - 8);
    });
    const PC = { w: .072, h: .050, t: .0018, tilt: .42 };
    const card = new THREE.Mesh(new THREE.BoxGeometry(PC.w, PC.h, PC.t), new THREE.MeshStandardMaterial({ map: cardTex, roughness: .72 }));
    const st = Math.sin(PC.tilt), ct = Math.cos(PC.tilt);
    card.position.set(BOOK.x + .054, sy + ct * PC.h / 2 + st * PC.t / 2 + .0026, BOOK.z + .009);
    card.rotation.x = PC.tilt; card.rotation.y = -.18; card.name = "window-sill-postcard"; card.castShadow = false; card.receiveShadow = true; sillCluster.add(card);

    const tumbler = [[0, 0], [.0196, 0], [.021, .0034], [.0218, .066], [.0206, .072], [.0188, .072], [.018, .009], [0, .009]].map(([r, y]) => new THREE.Vector2(r, y));
    const glassMesh = new THREE.Mesh(new THREE.LatheGeometry(tumbler, 32).translate(GLASS.x, sy, GLASS.z), sillGlassMat);
    glassMesh.name = "window-sill-glass"; glassMesh.castShadow = false; glassMesh.receiveShadow = true; glassMesh.renderOrder = 2; sillCluster.add(glassMesh);
    const water = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.0174, 0], [.0176, .030], [.016, .0326], [0, .0314]].map(([r, y]) => new THREE.Vector2(r, y)), 28).translate(GLASS.x, sy + .009, GLASS.z), sillWaterMat);
    water.name = "window-sill-water"; water.castShadow = false; water.receiveShadow = false; sillCluster.add(water);
    sillGlint = new THREE.Mesh(new THREE.SphereGeometry(.0062, 12, 8), sillGlintMat);
    sillGlint.name = "window-sill-glint"; sillGlint.position.set(GLASS.x + .016, sy + .052, GLASS.z + .015); sillGlint.castShadow = false; sillGlint.raycast = () => {}; sillCluster.add(sillGlint);

    // Brooklyn windowsill companions (Paul 2026-12-27): kept outside sillCluster so the 6-mesh sillFit contract stays intact.
    // Left sunlit spot: sunbathing ceramic cat figurine on a cork coaster. Right sunlit spot: retro silver-black 35mm film camera + mini amber bud vase with two daisies.
    const cuteParts = [];
    const addCute = (g, hex) => cuteParts.push(paintG(g.index ? g.toNonIndexed() : g, hex));
    // 1) Sunbathing ceramic cat figurine (x = -0.49, facing 3/4 into the room)
    {
      const cx = -.49, cz = zc + .002, cy = sy, yaw = .42;
      const catAt = (g) => g.rotateY(yaw).translate(cx, cy, cz);
      addCute(catAt(new THREE.CylinderGeometry(.032, .033, .0035, 16).translate(0, .00175, 0)), "#b98a5a"); // cork coaster
      addCute(catAt(new THREE.SphereGeometry(1, 14, 10).scale(.022, .016, .028).translate(0, .017, -.002)), "#f6efe2"); // curled porcelain body
      addCute(catAt(new THREE.SphereGeometry(1, 10, 8).scale(.014, .010, .015).translate(-.006, .024, -.008)), "#d98448"); // ginger back patch
      addCute(catAt(new THREE.SphereGeometry(.0145, 14, 10).translate(0, .034, .015)), "#f6efe2"); // round head
      for (const sx of [-1, 1]) {
        addCute(catAt(new THREE.ConeGeometry(.0055, .011, 8).rotateZ(-sx * .22).translate(sx * .009, .047, .015)), sx < 0 ? "#d98448" : "#f6efe2"); // ears
        addCute(catAt(new THREE.SphereGeometry(.0016, 6, 4).translate(sx * .0052, .035, .0282)), "#231c18"); // eyes
      }
      addCute(catAt(new THREE.SphereGeometry(.0016, 6, 4).translate(0, .032, .0292)), "#d8837c"); // pink nose
      addCute(catAt(new THREE.TorusGeometry(.016, .0036, 6, 14, Math.PI * 1.15).rotateX(Math.PI / 2).rotateZ(.4).translate(.006, .008, .006)), "#d98448"); // curled ginger tail
    }
    // 2) Retro 35mm film camera (x = +0.46)
    {
      const rx = .46, rz = zc + .002, ry = sy, yaw = -.24;
      const camAt = (g) => g.rotateY(yaw).translate(rx, ry, rz);
      addCute(camAt(new THREE.BoxGeometry(.070, .032, .024).translate(0, .016, 0)), "#26282c"); // leatherette body
      addCute(camAt(new THREE.BoxGeometry(.072, .012, .025).translate(0, .038, 0)), "#cfd3d6"); // brushed-silver top deck
      addCute(camAt(new THREE.BoxGeometry(.022, .009, .022).translate(-.004, .048, -.001)), "#c2c7cb"); // pentaprism housing
      addCute(camAt(new THREE.CylinderGeometry(.0145, .0155, .018, 16).rotateX(Math.PI / 2).translate(.002, .021, .018)), "#222428"); // lens barrel
      addCute(camAt(new THREE.TorusGeometry(.0146, .0016, 6, 16).translate(.002, .021, .023)), "#d5d8db"); // chrome focus ring
      addCute(camAt(new THREE.CylinderGeometry(.011, .011, .004, 14).rotateX(Math.PI / 2).translate(.002, .021, .027)), "#132234"); // coated dark glass lens
      addCute(camAt(new THREE.CylinderGeometry(.0055, .0055, .006, 10).translate(-.024, .047, 0)), "#b9bec2"); // rewind dial
      addCute(camAt(new THREE.CylinderGeometry(.0038, .0038, .0045, 10).translate(.022, .046, .002)), "#c93b2b"); // crimson shutter button
    }
    // 3) Mini amber bud vase with two white daisies (x = +0.575)
    {
      const vx = .575, vz = zc - .003, vy = sy;
      const vasePts = [[0, 0], [.013, 0], [.0175, .014], [.015, .032], [.007, .043], [.0085, .052], [.0062, .052], [.005, .042], [0, .040]].map(([r, y]) => new THREE.Vector2(r, y));
      addCute(new THREE.LatheGeometry(vasePts, 16).translate(vx, vy, vz), "#b86b28");
      for (const [dx, dz, h, tiltX, tiltZ] of [[-.004, .002, .086, .16, .14], [.006, -.003, .076, -.12, -.18]]) {
        addCute(new THREE.CylinderGeometry(.0011, .0013, h - .036, 5).rotateX(tiltX).rotateZ(tiltZ).translate(vx + dx * .5, vy + .036 + (h - .036) / 2, vz + dz * .5), "#4f7a49");
        const fx = vx + dx + Math.sin(tiltZ) * (h - .036) * -.6, fy = vy + h, fz = vz + dz + Math.sin(tiltX) * (h - .036) * .6;
        addCute(new THREE.SphereGeometry(.0042, 8, 6).scale(1, .6, 1).translate(fx, fy, fz), "#f2c138"); // golden daisy center
        for (let k = 0; k < 6; k++) {
          const a = k * Math.PI / 3;
          addCute(new THREE.SphereGeometry(.0036, 6, 4).scale(1.3, .38, .65).rotateY(a).translate(fx + Math.cos(a) * .0068, fy, fz + Math.sin(a) * .0068), "#faf6ee");
        }
      }
    }
    const sillCuteMesh = new THREE.Mesh(mergeVertices(mergeGeometries(cuteParts, false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .52 }));
    sillCuteMesh.name = "window-sill-cute-props"; sillCuteMesh.castShadow = false; sillCuteMesh.receiveShadow = true; root.add(sillCuteMesh);
    cuteParts.forEach((g) => g.dispose());
  }
  const SILL_GLINT = {
    focus: { color: "#fff6e4", opacity: .28 }, weekend: { color: "#ffe2b8", opacity: .34 }, golden: { color: "#ff9a3c", opacity: .92 },
    night: { color: "#ffcf9a", opacity: .48 }, sunday: { color: "#ffe6cc", opacity: .3 }, series: { color: "#ffb978", opacity: .44 },
  };
  const applySillMood = (name) => {
    const g = SILL_GLINT[name] ?? SILL_GLINT.focus;
    sillGlintMat.color.set(g.color); sillGlintMat.opacity = g.opacity;
    sillGlassMat.envMapIntensity = name === "golden" ? 1.35 : name === "night" || name === "series" ? 1.05 : .9;
    sillGlassMat.roughness = name === "golden" ? .04 : .06;
  };

  // A compact, painted cast-iron radiator beneath the window, in the clear strip between the record console and bed.
  // NYC/Brooklyn steam radiators are the inspiration, not a claim about this fictional tenant's exact heating system.
  const radiator = new THREE.Group(); radiator.name = "brooklyn-radiator"; radiator.position.set(.105, .29, -HD + .06); root.add(radiator);
  const radiatorPieces = [];
  for (let i = 0; i < 5; i++) {
    const rib = new THREE.CapsuleGeometry(.03, .32, 3, 8);
    rib.translate((i - 2) * .073, 0, 0);
    radiatorPieces.push(rib);
  }
  for (const y of [-.15, .15]) {
    const header = new THREE.CylinderGeometry(.024, .024, .45, 12);
    header.rotateZ(Math.PI / 2); header.translate(0, y, 0);
    radiatorPieces.push(header);
  }
  const returnPipe = new THREE.CylinderGeometry(.011, .011, .27, 10);
  returnPipe.translate(.2, -.145, -.012); radiatorPieces.push(returnPipe);
  const valveWheel = new THREE.TorusGeometry(.02, .0035, 6, 14);
  valveWheel.translate(.2, -.035, .018); radiatorPieces.push(valveWheel);
  const radiatorGeometry = mergeGeometries(radiatorPieces, false);
  radiatorPieces.forEach((geometry) => geometry.dispose());
  const radiatorMesh = new THREE.Mesh(radiatorGeometry, new THREE.MeshStandardMaterial({ color: "#817b72", roughness: .76, metalness: .12 }));
  radiatorMesh.name = "brooklyn-radiator-body"; radiatorMesh.castShadow = true; radiatorMesh.receiveShadow = true; radiator.add(radiatorMesh);
  // A smaller second radiator is tucked deeper along the west wall by the desk corner as a discovery when visitors turn that way.
  // It reuses the same merged geometry and material, scaled down slightly, so it adds one draw call rather than new geometry data.
  const radiatorNook = radiator.clone(); radiatorNook.name = "brooklyn-radiator-nook";
  radiatorNook.position.set(-HW + .06, .29, -.75); radiatorNook.rotation.y = Math.PI / 2; radiatorNook.scale.x = .75; root.add(radiatorNook);

  // ---------- door: slab, frame, handle ----------
  const dz = HD - .02;
  const glowCanvas=document.createElement("canvas"); glowCanvas.width=128; glowCanvas.height=256;
  const glowCtx=glowCanvas.getContext("2d"), doorGlowGradient=glowCtx.createRadialGradient(64,128,12,64,128,154);
  doorGlowGradient.addColorStop(0,"rgba(255,248,220,1)"); doorGlowGradient.addColorStop(.34,"rgba(255,201,108,.98)"); doorGlowGradient.addColorStop(.72,"rgba(229,122,44,.9)"); doorGlowGradient.addColorStop(1,"rgba(92,42,18,.32)"); glowCtx.fillStyle=doorGlowGradient; glowCtx.fillRect(0,0,128,256);
  const doorGlowTexture=new THREE.CanvasTexture(glowCanvas); doorGlowTexture.colorSpace=THREE.SRGBColorSpace;
  const doorRevealMat = new THREE.MeshBasicMaterial({ map: doorGlowTexture, color: "#ffffff", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
  const doorReveal = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.w - .04, DOOR.h - .04), doorRevealMat); doorReveal.name = "door-reveal"; doorReveal.position.set(DOOR.x, DOOR.h / 2, HD + .025); root.add(doorReveal);
  const doorPivot = new THREE.Group(); doorPivot.name = "door-pivot"; doorPivot.position.set(dx0 + .01, 0, dz); root.add(doorPivot);
  const slab = new THREE.Mesh(box(DOOR.w - .02, DOOR.h - .01, .04), doorMat); slab.name = "door-slab"; slab.position.set((DOOR.w - .02) / 2, DOOR.h / 2, 0); doorPivot.add(slab);
  // Stepped rose and spindle in one piece, seated on the inside face of the slab.
  // Profiles are [radius, distance along axis] in mm. The grip returns towards the hinges.
  const turned = (profile, sides) => new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r / 1000, h / 1000)), sides);
  const rose = turned([[0,0],[30,0],[31,1],[31,3],[30,4],[30,7],[29,8],[17,8],[15,9],[14,12],[11,12],[11,14],[10,15],[10,51],[0,51]], 28);
  const lever = turned([[0,-13],[9,-13],[11,-12],[12,-10],[12,12],[11,15],[10,18],[10,104],[11,106],[11,110],[10,112],[0,112]], 20);
  rose.rotateX(-Math.PI / 2);
  lever.rotateZ(Math.PI / 2).translate(0, 0, -.051);
  const handle = new THREE.Mesh(mergeGeometries([rose, lever], false),
    new THREE.MeshStandardMaterial({ color: "#837568", metalness: .55, roughness: .46 }));
  handle.name = "door-handle";
  handle.position.set(DOOR.w - .1, 1, -slab.geometry.parameters.depth / 2);
  handle.castShadow = true;
  doorPivot.add(handle);
  add(box(.045, DOOR.h + .045, .07), frameMat, "door-frame-left", dx0 - .0225, (DOOR.h + .045) / 2, dz, { shadow: false });
  add(box(.045, DOOR.h + .045, .07), frameMat, "door-frame-right", dx1 + .0225, (DOOR.h + .045) / 2, dz, { shadow: false });
  add(box(DOOR.w + .09, .045, .07), frameMat, "door-frame-top", DOOR.x, DOOR.h + .0225, dz, { shadow: false });

  // ---------- three floor zones ----------
  const zoneRug = (w, d, x, z, mat, name) => { const m = add(new THREE.PlaneGeometry(w, d), mat, name, x, .006, z, { shadow: false }); m.rotation.x = -Math.PI / 2; };
  const sleepRugMat = new THREE.MeshStandardMaterial({ map: weaveTexture("#e0d2b8", "#9a8662"), roughness: 1 });
  zoneRug(.63, 1.8, .06, -1.0, sleepRugMat, "zone-sleep-rug"); // a runner along the bed's open side, between the bedside table and the foot
  const cutout = (mat) => { mat.transparent = true; mat.alphaTest = .45; mat.needsUpdate = true; };
  const tvRugMat = new THREE.MeshStandardMaterial({ map: weaveTexture("#e0d2b8", "#9a8662"), roughness: 1 });
  zoneRug(1.2, 1.7, -.97, .95, tvRugMat, "zone-tv-rug"); // in front of the TV, between the console and the coffee table
  root.getObjectByName("zone-tv-rug").rotation.z = .09; // laid a little off square (5 degrees), the way a rug is dropped in a real prewar flat: the lines of the room stop being all parallel and the floor gains depth (Paul 2026-10-24)
  art("room02-rug-oat-v1.webp", { apply: (t) => { tvRugMat.map = t; cutout(tvRugMat); } }); // an oat rug seen whole from above, with its fringe
  // The rugs Codex drew on white are trimmed to the rug's own edge with the white made transparent, so a rug is only as big as the rug.
  art("room02-rug-runner-v1.webp", { apply: (t) => { sleepRugMat.map = t; cutout(sleepRugMat); } });
  const loungeRugMat = new THREE.MeshStandardMaterial({ map: weaveTexture("#a9b1b8", "#5d6a76", { stripes: true }), roughness: 1 });
  zoneRug(1.6, 2.3, .55, 1.3, loungeRugMat, "zone-lounge-rug"); // the sofa's front legs stand on its east end
  const rugArt = {};
  // The modern rug is the default and the oat rug also lies in the TV zone, so both load at the start. The striped rug (the biggest file here)
  // is only fetched when a visitor picks it; until it arrives the code-drawn stripes show, as they always did while it loaded.
  const RUG_FILES = { modern: "room02-rug-modern-v1.webp", stripe: "room02-a1-living-rug-v1.webp", oat: "room02-rug-oat-v1.webp" };
  const rugRequested = {};
  const loadRugArt = (k) => {
    if (rugRequested[k]) return; rugRequested[k] = true;
    art(RUG_FILES[k], { apply: (t) => { rugArt[k] = t; if (chosen.rug === k) { loungeRugMat.map = t; if (k === "modern" || k === "oat") cutout(loungeRugMat); loungeRugMat.needsUpdate = true; } } });
  };
  loadRugArt("modern"); loadRugArt("oat");

  // ---------- sleep zone: a 110 x 200 cm bed along the east wall, head to the window wall ----------
  // Real sizes: mattress top 48 cm, pillow 70 x 45 cm, duvet 105 cm wide. The window sits at x < 0.8, so the headboard stays clear of it.
  const BED = { x: 1.2, z: -1.25, w: 1.5, l: 2.3, top: .48 }; // 1.5 m wide (a real double, Paul), against the east wall at x 1.95 // 2.3 m long, head against the north wall (Paul: Americans are 1.8 to 2 m tall, the bed looked about 1.75 m; the foot ends 20 cm short of the sofa)
  const woodTex = (base, dark, light) => canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) { const y = (i * 53) % h, a = .05 + (i % 6) * .018; ctx.strokeStyle = (i % 3 ? dark : light).replace("A", a.toFixed(3)); ctx.lineWidth = .8 + (i % 4) * .5;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(w * .3, y + ((i * 7) % 9) - 4, w * .65, y + ((i * 11) % 9) - 4, w, y + ((i * 5) % 7) - 3); ctx.stroke(); }
    for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(60,38,20,.10)"; ctx.beginPath(); ctx.ellipse((i * 97) % w, (i * 61) % h, 14, 4, 0, 0, 7); ctx.fill(); } // a few knots and cathedral marks
  });
  const woods = [];
  let oakImg = null; // set once the painted oak arrives, so pieces made later pick it up too
  const woodMat = (base, { rough = .62, tint = "#ffffff" } = {}) => { const t = woodTex(base, "rgba(70,42,20,A)", "rgba(255,235,200,A)"); const m = new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: .6, roughness: rough }); m.userData.tint = tint; woods.push(m); if (oakImg) { m.map = oakImg; m.bumpMap = oakImg; m.bumpScale = .5; m.color.set(tint); } return m; };
  art("room02-a3-oak-grain-v1.webp", { apply: (t) => { oakImg = t; for (const m of woods) { m.map = t; m.bumpMap = t; m.bumpScale = .5; m.color.set(m.userData.tint); m.needsUpdate = true; } } }); // the painted oak, tinted per piece
  const oak = woodMat("#b8895a", { rough: .66, tint: "#e3d6cc" });
  // Bedding tones: the duvet reads ~4-5 % darker and ~3 % warmer than the sheet, so the two do not merge into one white slab.
  const DUVET_TINT = [1.03, .995, .94];
  const sheetMat = new THREE.MeshStandardMaterial({ color: "#efe8dd", roughness: .95 });
  const duvetMat = new THREE.MeshPhysicalMaterial({ roughness: .9, sheen: .28, sheenRoughness: .8, sheenColor: new THREE.Color("#efe6d4") });
  duvetMat.color.setRGB(...DUVET_TINT);
  // Diamond quilting, a height field only. The linen colour stays the same; the stitches just catch the light.
  duvetMat.bumpMap = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#101010"; ctx.lineWidth = 3.4;
    const step = 28;
    for (let i = -10; i < 20; i++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) ctx.lineTo(x, i * step + x * .55);
      ctx.stroke();
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) ctx.lineTo(x, i * step - x * .55 + h);
      ctx.stroke();
    }
  }, { repeat: [7, 9], srgb: false });
  duvetMat.bumpScale = 2.8; // was 1.05: the diamond stitches were there but almost invisible (2026-12-26)
  const throwMat = new THREE.MeshStandardMaterial({ map: weaveTexture("#4b5059", "#33373d"), roughness: 1 });
  const beddingArt = {};
  let duvetPainted = false;
  duvetMat.userData.plain = true;
  const linenNoise = () => canvasTex(256, 256, (ctx, w, h) => { // plain greige linen: a soft colour with the faintest slubs, no pattern
    ctx.fillStyle = "#d8d1c4"; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { ctx.fillStyle = `rgba(${i % 2 ? "120,108,92" : "255,252,244"},${.03 + (i % 5) * .012})`; ctx.fillRect((i * 67) % w, (i * 29) % h, 6 + (i * 13) % 26, 1 + (i % 2)); }
  }, { repeat: [1.6, 1.6] });
  const BED_TINT = { olive: "#c6c9b0" };
  const useBeddingArt = () => { // the painted weaves belong to the "stone" bedding; the other sets keep their code-drawn weaves
    duvetMat.map = beddingArt.duvet ?? linenNoise(); const k = beddingArt.duvet ? 1.25 : 1; duvetMat.color.setRGB(DUVET_TINT[0] * k, DUVET_TINT[1] * k, DUVET_TINT[2] * k); duvetMat.needsUpdate = true;
    if (BED_TINT[chosen.bedding]) duvetMat.color.set(BED_TINT[chosen.bedding]); // the olive set tints the same painted linen
    if (!beddingArt.throw) return;
    throwMat.map = beddingArt.throw; throwMat.color.setScalar(1.35); throwMat.needsUpdate = true;
  };
  duvetMat.map = linenNoise();
  art("room02-throw-knit-v1.webp", { repeat: [3.3, 3.3], apply: (t) => { beddingArt.throw = t; if (chosen.bedding === "stone" || chosen.bedding === "olive") useBeddingArt(); } });
  art("room02-duvet-linen-v1.webp", { repeat: [5.7, 5.7], apply: (t) => { beddingArt.duvet = t; if (chosen.bedding === "stone" || chosen.bedding === "olive") useBeddingArt(); } }); // Codex's plain greige linen, about 30 cm a tile
  // Cotton wrinkle bump, shared; not sRGB (it is a height field). A soft sheen keeps the cloth from reading as plastic or paper.
  const pillowBump = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#747474"; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 58; i++) {
      const light = i % 2, a = .07 + (i % 5) * .025, y0 = (i * 53) % h;
      ctx.strokeStyle = `rgba(${light ? 255 : 36},${light ? 255 : 36},${light ? 255 : 36},${a})`;
      ctx.lineWidth = 1.1 + (i % 5);
      ctx.beginPath(); ctx.moveTo(0, y0);
      ctx.bezierCurveTo(w * .3, y0 + ((i * 17) % 36) - 18, w * .65, y0 + ((i * 11) % 36) - 18, w, y0 + ((i * 7) % 24) - 12);
      ctx.stroke();
    }
  }, { repeat: [2.2, 1.4], srgb: false });
  const pillowCloth = () => new THREE.MeshPhysicalMaterial({
    color: "#f3eee3", roughness: .84, metalness: 0, sheen: .3, sheenRoughness: .85,
    sheenColor: new THREE.Color("#f4ead6"), bumpMap: pillowBump, bumpScale: .65, side: THREE.DoubleSide,
  });
  const pillowMat = pillowCloth(), pillowMatB = pillowCloth(), pillowMatC = pillowCloth(); // oat sleeping pillow, slate-chambray sleeping pillow, ochre lumbar
  pillowMatC.sheenColor.set("#ead7a8");
  pillowMatC.map = weaveTexture("#c2a06a", "#8a6c40");
  pillowMatC.map.repeat.set(2.2, 2.8);
  pillowMatC.bumpMap = pillowBump.clone();
  pillowMatC.bumpMap.wrapS = pillowMatC.bumpMap.wrapT = THREE.RepeatWrapping;
  pillowMatC.bumpMap.repeat.set(2.4, 1.55);
  pillowMatC.bumpMap.offset.set(.18, .36);
  // Middle throw, same sewn construction. Muted olive-sage, echoing the desk chair and the sage-striped rug.
  const SAGE_THROW = "#8b8c7a"; // 2026-12-23: greyer, so it sits with the linen
  const pillowMatSage = pillowCloth();
  pillowMatSage.color.set(SAGE_THROW);
  pillowMatSage.sheenColor.set("#d5dcc8");
  pillowMatSage.map = weaveTexture("#93957f", "#6b6d5b");
  pillowMatSage.map.repeat.set(2.4, 3.1);
  pillowMatSage.bumpMap = pillowBump.clone();
  pillowMatSage.bumpMap.wrapS = pillowMatSage.bumpMap.wrapT = THREE.RepeatWrapping;
  pillowMatSage.bumpMap.repeat.set(2.6, 1.65);
  pillowMatSage.bumpMap.offset.set(.31, .47);
  const PILLOWS = { olive: ["#2f4258", "#c99a3b", "#e6dfd0"], stone: ["#2f4258", "#c99a3b", "#e6dfd0"], mist: ["#f1ede4", "#b9573f", "#8fa9c4"], clay: ["#e8dfcf", "#8297ab", "#b38b58"] }; // oat + slate-chambray + ochre lumbar on the clay set
  const setPillows = (set) => {
    const [a, b, c] = PILLOWS[set] ?? PILLOWS.olive;
    pillowMat.color.set(a); pillowMatB.color.set(b); pillowMatC.color.set(c);
    pillowMat.needsUpdate = pillowMatB.needsUpdate = pillowMatC.needsUpdate = true;
  };
  setPillows(chosen.bedding);
  art("room02-pillow-cotton-v1.webp", { repeat: [2.3, 1.5], apply: (t) => {
    pillowMatB.map = t;
    const sageWeave = t.clone(); // its own copy, so the slubs do not line up with the lumbar
    sageWeave.wrapS = sageWeave.wrapT = THREE.RepeatWrapping;
    sageWeave.repeat.set(2.55, 1.72);
    sageWeave.offset.set(.38, .21);
    sageWeave.rotation = .62;
    sageWeave.center.set(.5, .5);
    sageWeave.needsUpdate = true;
    pillowMatSage.map = sageWeave;
    pillowMatSage.needsUpdate = true;
    const lumbarWeave = t.clone();
    lumbarWeave.wrapS = lumbarWeave.wrapT = THREE.RepeatWrapping;
    lumbarWeave.repeat.set(2.15, 2.45);
    lumbarWeave.offset.set(.17, .53);
    lumbarWeave.rotation = -.28;
    lumbarWeave.center.set(.5, .5);
    lumbarWeave.needsUpdate = true;
    pillowMatC.map = lumbarWeave;
    pillowMatC.needsUpdate = true;
    setPillows(chosen.bedding);
  } });
  const bed = new THREE.Group(); bed.name = "bed"; root.add(bed);
  const part = (geo, mat, name, x, y, z) => {
    const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; bed.add(m); return m;
  };
  const north = BED.z - BED.l / 2; // z of the head end
  // A low upholstered platform bed (Codex's D1 reference): the fabric frame floats on small black feet and the headboard is three
  // soft horizontal channels, 95 cm tall. Not a wooden slab, not a classic bed.
  const upholst = new THREE.MeshStandardMaterial({ color: "#8a9bab", map: weaveTexture("#b9ad9d", "#8f8576"), roughness: 1 });
  const bedFoot = new THREE.MeshStandardMaterial({ color: "#23262b", roughness: .45, metalness: .25 });
  art("room02-boucle-v1.webp", { repeat: [3.3, 3.3], apply: (t) => { upholst.map = t; upholst.color.multiplyScalar(1.35); upholst.needsUpdate = true; } }); // bouclé: the little looped yarn that reads as soft upholstery
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) part(box(.07, .07, .07), bedFoot, "bed-leg", BED.x + dx * (BED.w / 2 - .1), .035, BED.z + dz * (BED.l / 2 - .12));
  part(softBox(BED.w + .06, .19, BED.l + .06, .035), upholst, "bed-frame", BED.x, .165, BED.z); // 7 cm to 26 cm, floating on the feet
  part(softBox(BED.w, .22, BED.l - .02, .03), sheetMat, "bed-mattress", BED.x, .26 + .11, BED.z); // top at 48 cm
  for (let k = 0; k < 2; k++) { const ch = part(softBox(BED.w + .06, .09, .225, .05), upholst, "bed-headboard", BED.x, .385 + k * .235, north - .045); ch.rotation.x = Math.PI / 2; } // two channels, 26 cm to 73 cm: a third one would reach the window sill (90 cm), which sticks out of the wall beside the bed
  // Soft goods. A box with segments, pushed into soft folds on top and rolled over at the edges, reads as cloth instead of a slab;
  // pillows are plump ellipsoids. Sizes are real: duvet 106 cm wide, pillow 70 x 45 cm, cushion 45 x 30 cm.
  const cloth = (w, h, d, seed, { fold = .014, roll = .05 } = {}) => {
    const g = new THREE.BoxGeometry(w, h, d, Math.round(w * 14), 1, Math.round(d * 15)), pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i); let y = pos.getY(i);
      const up = y > 0 ? 1 : .25, edge = Math.max(Math.abs(x) / (w / 2), Math.abs(z) / (d / 2));
      y += up * fold * (Math.sin(x * 11 + seed) * Math.sin(z * 7 + seed * 1.7) + .5 * Math.sin(z * 17 + x * 5 + seed)) - up * Math.pow(edge, 5) * roll;
      pos.setY(i, y);
    }
    g.computeVertexNormals(); return g;
  };
  // A pillow is two soft sheets sewn along a rounded outline: plump in the middle, pinched at the corners,
  // a slightly rounded underside so it rests on an area, a gentle head dent, and piping on the seam.
  // A narrow band closes the rim so the pillow casts a solid shadow. (A smooth ellipsoid reads as a stone;
  // a rectangular plan reads as a box.) seed shifts the dent and the wrinkles so the two sleeping pillows
  // and the accent are not copies of one shape.
  const pillowOutline = (u, v, w, d) => { // u,v in [-1,1] → x,z on a rounded plan that bows a little at mid-edge
    const radius = .28, au = Math.abs(u), av = Math.abs(v), sx = 1 - radius, sz = 1 - radius;
    let pu = u, pv = v;
    if (au > sx && av > sz) {
      const du = (au - sx) / radius, dv = (av - sz) / radius, len = Math.hypot(du, dv);
      if (len > 1) { pu = Math.sign(u) * (sx + radius * du / len); pv = Math.sign(v) * (sz + radius * dv / len); }
    }
    const bow = .03; // mid-edge bow, so the sides are not a ruler line
    return [pu * (w / 2) * (1 + bow * (1 - pv * pv)), pv * (d / 2) * (1 + bow * (1 - pu * pu) * .6)];
  };
  // Both faces meet along the same rolling seam. The underside rises over the
  // folded duvet while the top carries an off-centre hollow and short draw lines.
  const bedCovers = [
    { name: "bed-pillow", w: .675, h: .19, d: .44, x: -.356, z: .253, yaw: .06, dent: .032, thread: "#ac977c", material: pillowMat },
    { name: "bed-pillow-2", w: .66, h: .204, d: .425, x: .356, z: .25, yaw: -.084, dent: .021, thread: "#9aa6b0", material: pillowMatB },
    // Ochre lumbar: front hero, lower and narrower, slightly right of centre, overlapping the sage throw.
    { name: "bed-pillow-mustard", w: .47, h: .136, d: .205, x: .070, z: .646, yaw: -.09, pitch: 1.22, roll: .016, base: .1083, dent: .012, thread: "#9c7440", material: pillowMatC, accent: true, upright: true, chop: true },
    // Sage throw: middle layer, wider and taller than the lumbar, left of centre, yawed about 10°.
    { name: "bed-pillow-sage", w: .555, h: .172, d: .285, x: -.168, z: .512, yaw: .175, pitch: 1.24, roll: -.018, base: .107, dent: .016, thread: "#7f8272", material: pillowMatSage, accent: true, upright: true, chop: true },
  ];
  const ease = THREE.MathUtils.smoothstep;
  const foldHeight = (z) => .031 + .027 * ease(z, .3, .49);
  // The duvet's top, in world metres. A soft crown over the open bed, a low ridge where the sheet turns back
  // in front of the sleeping pillows, and a few shallow wrinkles. The head stays low so those pillows keep
  // the seat they already have. The same function lifts the mesh and is what the fit check measures against.
  const foldOffset = (along, ax) => along - 1.28 - .26 * ax + .05 * Math.sin(ax * 4);
  const duvetSupportY = (worldX, worldZ) => {
    const along = worldZ - north;
    const ax = (worldX - BED.x) / .66;
    const az = (along - 1.15) / .7;
    const radial = Math.min(1.15, Math.hypot(ax * .9, Math.max(0, az)));
    const dome = Math.pow(Math.max(0, 1 - radial * radial), .85);
    const head = ease(along, .5, .66);
    const shelf = 1 - .34 * ease(along, 1.42, 1.68);
    const foot = 1 - ease(along, 2.12, 2.28);
    const sideFall = along > 1.6 ? .08 : .16;
    const side = Math.max(0, 1 - Math.abs(ax) * sideFall);
    const puff = (.048 + .046 * dome) * head * shelf * foot * (.4 + .6 * side);
    const turn = .016 * Math.exp(-(((along - .58) / .06) ** 2)) * Math.max(0, 1 - Math.abs(ax) * 1.1);
    const wrinkle = .0035 * Math.sin(worldX * 7.4 + along * 4.6) * Math.sin(along * 5.8 + .4);
    // A couple of soft creases in the open white field, between the throws and the foot strip.
    const open = ease(along, 1.12, 1.24) * (1 - ease(along, 1.62, 1.74));
    const crease = open * (.011 * Math.sin(worldX * 11 + .6) * Math.sin(along * 8.5) - .012 * Math.exp(-(((along - 1.38) / .1) ** 2)));
    // Broad diagonal fold in the open field, fading before the turn-down and runner.
    const drift = foldOffset(along, ax);
    const swell = ease(along, .82, 1.16) * ease(1.88 - along, 0, .36) * (1 - ease(Math.abs(ax), .55, .96));
    const loft = swell * (.009 + .013 * Math.exp(-((drift / .12) ** 2)));
    return BED.top + puff + loft + turn * ease(along, .55, .75) + wrinkle * head * foot + crease;
  };
  // One profile for the mesh and for the fit check, so the measured pillow is the shape the builder sews.
  // The two throws (2026-12-23, Paul: the layering is right but they still read as foam blocks): a knife-edge cushion with a feather filling. Four drawn-out corners, sides pulled in between them, thin at
  // the seam and full in the middle with the weight low, a soft chop in the top edge, and creases that run in from the corners and pucker along the seam. The loaded bottom edge stays nearly straight.
  const throwPoint = (u, v, spec, seed) => {
    const { w, h, d, dent } = spec, loft = h / 2, au = Math.abs(u), av = Math.abs(v), bottom = ease(v, .2, 1);
    const pinch = Math.exp(-(((u - (seed % 2 ? .05 : -.04)) / .24) ** 2)), chop = ease(-v, .25, 1);
    const ear = (au * av) ** 6;
    const px = u * (w / 2) * (1 - .055 * (1 - v * v) + .012 * ear) + .004 * Math.sin(v * 5 + seed) * au ** 4;
    const pz = v * (d / 2) * (1 - (v < 0 ? .075 : .012) * (1 - u * u) + .015 * ear * (v < 0 ? 1 : .2)) + chop * .030 * pinch;
    const full = Math.pow(Math.max(0, 1 - u ** 4), .62) * Math.pow(Math.max(0, 1 - av ** 3.2), .60) * (.90 + .16 * v);
    const edge = Math.max(au, av);
    let crease = 0;
    for (const [cu, cv, k, ph] of [[-1, -1, 9, .3], [1, -1, 10, 1.4], [-1, 1, 8, 2.2], [1, 1, 9, .9]]) {
      const du = (u - cu) * w / d, dv = v - cv, r = Math.hypot(du, dv), a = Math.atan2(Math.abs(dv), Math.abs(du));
      crease += Math.sin(a * k + ph + seed + r * 1.1) * Math.exp(-(((r - .42) / .34) ** 2)) * (.8 + .2 * Math.sin(r * 9 + ph));
    }
    const pucker = (Math.sin(u * 31 + seed) * ease(av, .72, .97) + Math.sin(v * 21 + seed * 2) * ease(au, .80, .98)) * (1 - edge ** 24);
    const hollow = Math.exp(-(((u - .12 + .1 * seed) / .42) ** 2 + ((v + .18) / .34) ** 2)), notch = pinch * Math.exp(-(((v + .70) / .30) ** 2));
    const rim = .004 * Math.sin(3 * u + seed) * edge ** 4 * (1 - bottom);
    const relief = (.0098 * crease * (h / .14) + .0030 * pucker) * Math.min(1, full * 1.8);
    const upper = rim + loft * full - dent * hollow * full - .020 * notch * Math.min(1, full * 1.4) + relief;
    const lower = rim - loft * .86 * full + relief * .35;
    return { px, pz, upper, lower, rim, hollow: hollow * .5 + notch * .5, tuck: THREE.MathUtils.clamp(-crease * .55 * full - pucker * .25, -.35, .9), edge, loft, accent: true };
  };
  const bedPillowPoint = (u, v, spec, seed) => {
    if (spec.upright) return throwPoint(u, v, spec, seed);
    const { w, h, d, z, yaw, dent } = spec;
    const accent = spec.accent === true || seed === 2;
    const [px, outlineZ] = pillowOutline(u, v, w, d);
    // Pinch the top seam between two soft shoulders. Leave the loaded base alone.
    const pinch = Math.exp(-(((u - (seed % 2 ? -.13 : .08)) / .29) ** 2));
    const pz = outlineZ + (accent ? ease(-v, .48, 1) * (.026 * pinch - .006 * (1 - u * u)) : 0);
    const along = z + pz * Math.cos(yaw) - px * Math.sin(yaw);
    const edge = Math.max(Math.abs(u), Math.abs(v)), corner = (u * v) ** 4;
    const dome = Math.pow(Math.max(0, (1 - u * u) * (1 - v * v)), .41);
    const hollow = Math.exp(-(((u + .18 - .22 * seed) / .38) ** 2 + ((v - .08) / .54) ** 2));
    const tuck = Math.exp(-(((Math.abs(u) - .69 - .13 * v) / .084) ** 2)) * Math.abs(v) ** 3
      + .8 * Math.exp(-(((v + .29 - .18 * u - .12 * seed) / .115) ** 2)) * u ** 6;
    const wave = .009 * Math.sin(4 * u + 1.4 * seed + v) + .006 * Math.sin(6 * v - 2 * u);
    const rim = wave * edge ** 2 * (accent ? .52 : .72) + .009 * corner - .004 * tuck + (accent ? .005 * u : .004 * v);
    const loft = h / 2;
    // Let the filling rise beside the hollow, tapering to zero at every sewn edge.
    const fullness = accent
      ? .016 * (1 - hollow) * ease(.65 - v, 0, .6)
      : .017 * (1 - hollow) * ease(.45 - v, 0, .5);
    const upper = rim * (1 - dome) + (loft + fullness) * dome - dent * hollow * dome
      - .022 * tuck * dome + .005 * Math.sin(13 * u + 4 * v + seed) * dome * edge
      - (spec.chop ? .028 * pinch * Math.exp(-(((v + .72) / .26) ** 2)) * (1 - edge ** 8) : 0);
    const support = accent ? -loft : -loft + (foldHeight(along) + .002) * ease(along, .18, .29);
    const lower = THREE.MathUtils.lerp(rim, support, Math.min(1, dome * 1.63));
    return { px, pz, upper, lower, rim, hollow, tuck, edge, loft, accent };
  };
  const makeBedPillow = (spec, seed) => {
    const { name, x, z, yaw, thread, material } = spec;
    const nx = spec.upright ? 44 : 20, nz = spec.upright ? 30 : 14, row = nx + 1, // the throws need the finer grid for their creases
      n = row * (nz + 1);
    const pos = [], bottom = [], uv = [], idx = [], colors = [], seam = [];
    const point0 = bedPillowPoint(0, 0, spec, seed);
    const loft = point0.loft, base = spec.base ?? (point0.accent ? .046 : -.007);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const u = i / nx * 2 - 1, v = j / nz * 2 - 1;
      const { px, pz, upper, lower, rim, hollow, tuck, edge } = bedPillowPoint(u, v, spec, seed);
      pos.push(px, upper + .0025, pz);
      bottom.push(px, lower - .0025, pz);
      uv.push(i / nx, j / nz);
      const shade = 1 - .23 * hollow - .32 * tuck - .22 * edge ** 6;
      colors.push(shade, shade, shade);
      if (i === 0 || i === nx || j === 0 || j === nz) {
        const k = j === 0 ? i : i === nx ? nx + j : j === nz ? nx * 2 + nz - i : 2 * (nx + nz) - j;
        seam[k] = new THREE.Vector3(px, rim, pz);
      }
    }
    pos.push(...bottom); uv.push(...uv);
    for (let k = 0; k < n; k++) colors.push(.55, .51, .48);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = j * row + i, b = a + 1, c = a + row, e = c + 1;
      idx.push(a, c, b, b, c, e, n + a, n + b, n + c, n + b, n + e, n + c);
    }
    const band = (a, b) => idx.push(a, n + a, b, b, n + a, n + b);
    for (let i = 0; i < nx; i++) { band(i, i + 1); band(n - i - 1, n - i - 2); }
    for (let j = 0; j < nz; j++) { band((j + 1) * row, j * row); band(j * row + nx, (j + 1) * row + nx); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    g.setIndex(idx); g.computeVertexNormals();
    material.vertexColors = true;
    const pillow = part(g, material, name, BED.x + x, BED.top + base + loft, north + z);
    if (spec.upright) pillow.rotation.order = "YXZ"; // roll, then lean back, then yaw
    pillow.rotation.y = yaw;
    if (spec.pitch) pillow.rotation.x = spec.pitch;
    if (spec.roll) pillow.rotation.z = spec.roll;
    const path = new THREE.CatmullRomCurve3(seam, true, "centripetal");
    const bedside = seed === 0;
    const piping = bedside ? linenFinish(material, compact, canvasTex) : new THREE.MeshStandardMaterial({ color: thread, roughness: 1 });
    const cord = new THREE.Mesh(new THREE.TubeGeometry(path, bedside ? 136 : spec.upright ? 150 : 80, bedside ? .00365 : spec.upright ? .0026 : .003, 5, true), piping);
    cord.name = "pillow-piping"; cord.castShadow = true; pillow.add(cord);
  };
  bedCovers.forEach(makeBedPillow);
  // Cozy cream-oat knit teddy bear with terracotta scarf seated beside the ochre lumbar pillow (added to root so bed bounds stay unchanged).
  {
    const bx = BED.x + .46, bz = north + .58, by = duvetSupportY(bx, bz) - .008, yaw = -.42;
    const bearParts = [];
    const addB = (g, hex) => {
      const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute("uv");
      const col = new THREE.Color(hex), n = q.attributes.position.count, arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
      q.setAttribute("color", new THREE.BufferAttribute(arr, 3));
      bearParts.push(q.rotateY(yaw).translate(bx, by, bz));
    };
    // Plump knit torso & belly patch
    addB(new THREE.SphereGeometry(1, 14, 10).scale(.062, .072, .054).translate(0, .074, 0), "#e6d8c0");
    addB(new THREE.SphereGeometry(1, 10, 8).scale(.040, .048, .022).translate(0, .074, .038), "#f5eee0");
    // Head, ears, snout, bead eyes & nose
    addB(new THREE.SphereGeometry(.056, 14, 12).scale(1.04, .96, .95).translate(0, .178, .006), "#e8dbc5");
    addB(new THREE.SphereGeometry(.024, 10, 8).scale(1.15, .82, .85).translate(0, .167, .051), "#f7f0e2");
    addB(new THREE.SphereGeometry(.0075, 8, 6).scale(1.25, .85, .9).translate(0, .174, .071), "#35261e");
    for (const sx of [-1, 1]) {
      addB(new THREE.SphereGeometry(.021, 10, 8).scale(1, 1, .58).translate(sx * .044, .225, .002), "#e3d3b8"); // outer ear
      addB(new THREE.SphereGeometry(.011, 8, 6).scale(1, 1, .5).translate(sx * .044, .225, .011), "#d4a597"); // rosy inner ear
      addB(new THREE.SphereGeometry(.0052, 8, 6).translate(sx * .020, .188, .054), "#221a16"); // eyes
      addB(new THREE.SphereGeometry(1, 10, 8).scale(.022, .024, .048).rotateY(sx * .28).translate(sx * .042, .026, .042), "#e3d3b8"); // seated legs
      addB(new THREE.SphereGeometry(.016, 8, 6).scale(.95, 1.05, .35).rotateY(sx * .28).translate(sx * .054, .026, .084), "#cbb397"); // paw pads
      addB(new THREE.SphereGeometry(1, 10, 8).scale(.018, .040, .020).rotateZ(sx * .46).rotateX(-.22).translate(sx * .062, .106, .018), "#e3d3b8"); // arms
    }
    // Terracotta knit scarf around neck echoing the bed's foot throw
    addB(new THREE.TorusGeometry(.042, .012, 8, 16).rotateX(Math.PI / 2).translate(0, .128, .004), "#c05434");
    addB(new THREE.BoxGeometry(.020, .052, .008).rotateZ(-.18).rotateX(-.18).translate(.024, .098, .044), "#b34b2d");
    addB(new THREE.BoxGeometry(.018, .040, .008).rotateZ(.12).rotateX(-.22).translate(.006, .102, .048), "#c85b3a");
    const bearMesh = new THREE.Mesh(mergeVertices(mergeGeometries(bearParts, false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 }));
    bearMesh.name = "bed-plush-bear"; bearMesh.castShadow = true; bearMesh.receiveShadow = true; root.add(bearMesh);
    bearParts.forEach((g) => g.dispose());
  }
  // The duvet is one sheet laid over the bed: flat on top with soft folds, rolled over the mattress edges and hanging 15 cm down the sides
  // and the foot, with the head end turned back in a fold. Real sizes: 106 cm across the top, covering from the foot to 30 cm from the head.
  // The hanging part sags in a low wave (~1.8 cm, 40 cm wavelength), the hem is not a straight line, and the foot/side corner gets soft
  // diagonal folds instead of a hard crease. Segment counts stay at 26 x 30; the roll radius is 7 cm.
  const duvetGeo = () => {
    const nu = 26, nv = 30, hx = .53, hzFoot = .7, hzHead = -.68, drape = .15, r = .07, arc = r * Math.PI / 2;
    const A = hx + arc + drape, Bmax = hzFoot + arc + drape, pos = [], uv = [], idx = [], row = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = -A + 2 * A * i / nu, b = hzHead + (Bmax - hzHead) * j / nv;
      const ex = Math.max(Math.abs(a) - hx, 0), ez = Math.max(b - hzFoot, 0), hang = Math.max(ex, ez);
      const off = (e) => (e < arc ? r * Math.sin(e / r) : r), dropOf = (e) => (e < arc ? r * (1 - Math.cos(e / r)) : r + (e - arc)); // the roll over an edge, then straight down
      let x = a, z = b, y = 0;
      if (ex > 0 || ez > 0) {
        if (ex > 0) x = Math.sign(a) * (hx + off(ex));
        if (ez > 0) z = hzFoot + off(ez);
        y = -Math.max(dropOf(ex), dropOf(ez));
        // Gravity sag: the cloth leaves the roll attached, then dips; faded in so the top of the drape stays put.
        const fade = Math.min(1, Math.max(0, (hang - arc) / .06));
        y -= (.018 * Math.sin(b * 15.2 + .8) + .011 * Math.sin(a * 12.1 + 2.1)) * fade;
        // The hem is not a straight line (+-1.5 cm), so the bottom edge reads as fabric.
        if (hang > arc + drape * .8) y -= (.012 * Math.sin(b * 19.3 + .4) + .009 * Math.sin(a * 17.7 + 1.1));
        // Soft diagonal folds where the foot and side drapes meet, instead of one hard crease.
        const corner = Math.exp(-Math.pow(ex - ez, 2) / .0016) * Math.min(1, hang / .08);
        if (corner > .01) { const push = .010 * Math.sin((ex + ez) * 42 + 1.3) * corner; z += push; } // fold in depth only: keeps the duvet inside the bed width
      } else {
        // The fallback sheet uses the same crown as the painted duvet, so the bed is not a flat slab while the file loads.
        y = duvetSupportY(BED.x + a, BED.z + .3 + b) - (BED.top + .06);
        const quilt = .0032 * (1 - Math.abs(Math.cos(a * 22))) * (1 - Math.abs(Math.cos(b * 18)));
        y -= quilt * .35;
      }
      pos.push(x, y, z); uv.push((a + A) / (2 * A), (b - hzHead) / (Bmax - hzHead));
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * row + i, c = a + row; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const codeDuvet = part(duvetGeo(), duvetMat, "bed-duvet", BED.x, BED.top + .06, BED.z + .3); // from the foot to 30 cm from the head: the code-made sheet stays until Codex's duvet has loaded
  // Codex's duvet (batch 13): one sheet with a turned-back edge at the head, uneven soft folds and hanging sides, origin at the middle of the mattress top
  // (head at -z). Its UVs are 1 per metre, so they are scaled to the old sheet's so the same linen picture tiles about 30 cm wide.
  loadGlb(new URL("./models/duvet-v1.glb", import.meta.url).href, { anchor: "none", roughness: 1 }).then((g) => {
    g.traverse((o) => {
      if (!o.isMesh) return;
      o.material = duvetMat;
      const pos = o.geometry.attributes.position, uv = o.geometry.attributes.uv;
      let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
      for (let i = 0; i < uv.count; i++) { u0 = Math.min(u0, uv.getX(i)); u1 = Math.max(u1, uv.getX(i)); v0 = Math.min(v0, uv.getY(i)); v1 = Math.max(v1, uv.getY(i)); }
      // Use the duvet's existing vertices for a few shallow, offset folds and an irregular hem; no mesh density is added.
      for (let i = 0; i < pos.count; i++) {
        const u = (uv.getX(i) - u0) / (u1 - u0), v = (uv.getY(i) - v0) / (v1 - v0), y = pos.getY(i);
        const edge = Math.min(u, 1 - u, v, 1 - v), t = Math.max(0, Math.min(1, edge / .08));
        const inset = t * t * (3 - 2 * t), top = Math.max(0, Math.min(1, (y + .01) / .035));
        const hem = Math.max(0, Math.min(1, (-y - .105) / .05));
        const fold = (.008 * Math.sin(Math.PI * 2 * (3 * u + .8 * v) + .3) + .005 * Math.sin(Math.PI * 2 * (4.6 * v - 1.15 * u) + .9)) * inset * top;
        const hemWave = (.013 * Math.sin(Math.PI * 2 * (2.8 * u + .35 * v) + .5)
          + .006 * Math.sin(Math.PI * 2 * (5.2 * v - .7 * u))) * hem;
        const quilt = .0028 * Math.abs(Math.sin(Math.PI * 7 * u)) * Math.abs(Math.sin(Math.PI * 9 * v)) * inset * top;
        // a slightly fuller turn-down along the head edge of the painted sheet (low v)
        const turn = .01 * Math.exp(-Math.pow((v - .08) / .07, 2)) * inset * top;
        let y2 = y + fold + hemWave - quilt + turn, z2 = pos.getZ(i);
        // Paul 2026-12-03: the turned-back flap is a flat rectangle with square corners
        // that stuck out past the near sleeping pillow like a plate. Lower the front lip,
        // round the corners and pull them back so the fold tucks under the pillows.
        if (y > .045 && v < .27) {
          const lip = Math.max(0, Math.min(1, (v - .16) / .10)); // 0 mid-flap, 1 at the front edge
          const side = Math.max(0, Math.min(1, (Math.abs(u - .5) - .32) / .18));
          const round = Math.min(1, Math.hypot(lip * 1.05, side));
          y2 -= Math.max(0, y2 - .042) * (.4 * lip + .55 * round * round);
          y2 += .006 * Math.sin(u * Math.PI * 7 + .5) * lip * (1 - side); // a soft, uneven hem
          z2 -= .04 * lip * (.45 + .55 * side); // pull the lip back, more at the corners
        }
        pos.setY(i, y2); pos.setZ(i, z2);
      }
      for (let i = 0; i < uv.array.length; i++) uv.array[i] /= 1.7;
      uv.needsUpdate = true;
    });
    const head = BED.z - BED.l / 2, foot = BED.z + BED.l / 2, k = ((foot + .072) - (head + .3)) / 1.772; // the file is made for a 2.0 m bed: stretch it so its fold starts 30 cm from the head and the foot hangs at the foot
    g.scale.z = k; g.scale.x = (BED.w + .06) / 1.242; g.name = "bed-duvet"; g.position.set(BED.x, BED.top, head + .3 + .7 * k);
    // Press the turn-down under the two sleeping pillows. Bake the soft contact
    // into the existing cloth rather than laying a flat decal across its folds.
    g.updateMatrixWorld(true);
    g.traverse((o) => {
      if (!o.isMesh) return;
      const pos = o.geometry.attributes.position, colors = [], point = new THREE.Vector3();
      const inv = o.matrixWorld.clone().invert();
      for (let i = 0; i < pos.count; i++) {
        point.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        const along = point.z - head;
        // Lift the open top into the crowned sheet. The roll, the hanging sides and the head stay as modelled.
        const ax = Math.abs(point.x - BED.x) / .66;
        const support = duvetSupportY(point.x, point.z);
        const onTop = point.y > BED.top + .015 && ax < 1.02 && along > .4 && along < 2.16;
        if (onTop && support > point.y) {
          const blend = Math.min(1, Math.max(0, (1 - ax) / .14)) * ease(along, .5, .72) * ease(2.12 - along, 0, .18);
          point.y += (support - point.y) * blend;
        }
        // The sheet rests on the mattress. A vertex inside the mattress top is lifted onto it.
        if (Math.abs(point.x - BED.x) < BED.w / 2 && Math.abs(point.z - BED.z) < (BED.l - .02) / 2 && point.y < BED.top + .002) point.y = BED.top + .002;
        let shade = 1;
        const stitch = .55 + .45 * Math.abs(Math.sin(point.x * 26)) * Math.abs(Math.sin(along * 24));
        const valley = Math.exp(-(((along - 1.38) / .1) ** 2));
        const gather = Math.exp(-(((foldOffset(along, (point.x - BED.x) / .66) - .15) / .085) ** 2));
        shade *= (.9 + .1 * stitch) * (1 - .14 * valley) * (1 - .105 * gather * (1 - ease(ax, .55, .96)));
        for (const cover of bedCovers) {
          const dx = point.x - BED.x - cover.x, dz = along - cover.z;
          const c = Math.cos(cover.yaw), s = Math.sin(cover.yaw);
          const u = (dx * c - dz * s) / (cover.w / 2), v = (dz * c + dx * s) / (cover.d / 2);
          const radius = (u ** 6 + v ** 6) ** (1 / 6);
          if (cover.upright) {
            // Shape the turned duvet under the loaded edge, then let it rise in front of the seam.
            const seat = (1 - ease(Math.abs(u), .75, 1.16)) * ease(v, -.76, -.16) * (1 - ease(v, .55, 1.04));
            const limit = BED.top + cover.base + cover.h / 2 - cover.d / 2 * Math.sin(cover.pitch) + .008;
            point.y -= Math.max(0, point.y - limit) * seat;
            // A small ridge of displaced filling wraps around the front edge.
            const lip = ease(v, .38, .86) * (1 - ease(v, .86, 1.62)) * (1 - ease(Math.abs(u), .8, 1.25));
            if (onTop) point.y += Math.max(0, limit + .021 - point.y) * lip;
            shade *= 1 - .72 * seat - .20 * lip;
            continue;
          }
          shade *= .31 + .69 * ease(radius, .84, 1.24);
          if (cover.z < .3 && radius < 1.2) {
            const limit = BED.top + foldHeight(along);
            point.y -= Math.max(0, point.y - limit) * (1 - ease(radius, .91, 1.2));
          }
        }
        colors.push(shade, shade, shade);
        point.applyMatrix4(inv); pos.setY(i, point.y);
      }
      o.geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      pos.needsUpdate = true; o.geometry.computeVertexNormals(); o.geometry.computeBoundingBox(); o.geometry.computeBoundingSphere();
    });
    duvetMat.vertexColors = true; duvetMat.needsUpdate = true;
    codeDuvet.parent.remove(codeDuvet); root.add(g); seatFootStrip(); duvetPainted = true; redraw();
  }).catch(() => {});
  // Hold the painted sheet just under the flat part of the runner so it cannot show through the cloth.
  function seatFootStrip() {
    const band = root.getObjectByName("bed-throw");
    const duvet = root.getObjectByName("bed-duvet");
    if (!band || !duvet) return;
    const { tx, tz, halfX, halfZ } = band.userData;
    const hang = .28;
    duvet.updateWorldMatrix(true, true);
    duvet.traverse((o) => {
      if (!o.isMesh) return;
      const src = o.geometry.attributes.position;
      const inv = o.matrixWorld.clone().invert();
      const point = new THREE.Vector3();
      for (let i = 0; i < src.count; i++) {
        point.fromBufferAttribute(src, i).applyMatrix4(o.matrixWorld);
        const dx = point.x - tx, dz = point.z - tz;
        const onBand = Math.abs(dz) < halfZ + hang && Math.abs(dx) < halfX + hang;
        if (!onBand) continue;
        let moved = false;
        // Include the preceding row so long duvet triangles cannot cut across the woven edge.
        if (Math.abs(dx) <= halfX && dz >= -halfZ - .055 && dz <= halfZ) {
          const limit = Math.max(BED.top + .004, duvetSupportY(point.x, point.z) - .010);
          if (point.y > limit) { point.y = limit; moved = true; }
        }
        // The sheet's own side and foot rolls sit outside the runner and hide the middle of its curve.
        // Tuck those rolls back under the flat edge, and keep them on the mattress rather than inside it.
        if (Math.abs(dx) > halfX - .02 || dz > halfZ - .02) {
          if (Math.abs(dx) > halfX - .02) point.x = tx + Math.sign(dx) * (halfX - .04);
          if (dz > halfZ - .02) point.z = tz + halfZ - .04;
          const under = Math.max(BED.top + .004, duvetSupportY(point.x, point.z) - .02);
          if (point.y > under) point.y = under;
          const onMattress = Math.abs(point.x - BED.x) < BED.w / 2 && Math.abs(point.z - BED.z) < (BED.l - .02) / 2;
          if (onMattress && point.y < BED.top + .004) point.y = BED.top + .004;
          moved = true;
        }
        if (moved) {
          point.applyMatrix4(inv);
          src.setXYZ(i, point.x, point.y, point.z);
        }
      }
      src.needsUpdate = true;
      o.geometry.computeVertexNormals();
    });
  }
  // A woven selvage runs along both long hems. Keep the twill in cloth space through the bends.
  let clayWeave;
  function clayRunner() {
    return clayWeave ??= canvasTex(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = "#a74636"; ctx.fillRect(0, 0, w, h);
      for (const edge of [0, h]) {
        for (const [offset, width, color] of [[0, 6, "#853831"], [12, 2, "#da9270"], [27, 17, "#813733"], [30, 2, "#d39670"], [39, 2, "#d39670"], [51, 3, "#e2ae82"]]) {
          ctx.fillStyle = color; ctx.fillRect(0, edge ? h - offset - width : offset, w, width);
        }
      }
      const pixels = ctx.getImageData(0, 0, w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const rib = Math.abs((x % 32) - 16);
        const yarn = ((rib * 3 + y) % 8 < 4 ? .09 : -.09) + (y % 3 ? .035 : -.07);
        const k = (y * w + x) * 4;
        for (let c = 0; c < 3; c++) pixels.data[k + c] *= 1 + yarn;
      }
      ctx.putImageData(pixels, 0, 0);
    }, { repeat: [3, 1] });
  }
  const throwGeo = (tx, tz) => {
    const sideN = 12, acrossN = 24, footN = 12, alongN = 14;
    const nu = sideN + acrossN + sideN, nv = alongN + footN, row = nu + 1;
    const pos = [], uv = [], idx = [], colors = [];
    const halfX = BED.w / 2 + .04, back = -.2, front = .16;
    const wallGap = ROOM.w / 2 - tx - halfX;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = (i - sideN) / acrossN, v = j / alongN;
      const x = halfX * THREE.MathUtils.clamp(2 * u - 1, -1, 1);
      const z = back + (front - back) * Math.min(v, 1);
      const sign = Math.sign(x);
      const side = Math.max(0, Math.abs(i - nu / 2) - acrossN / 2) / sideN;
      const foot = Math.max(0, j - alongN) / footN;
      // Map nested square contours into quarter turns. The corner keeps its extra length.
      const t = Math.max(side, foot);
      const angle = Math.atan2(foot, side);
      const corner = Math.sin(2 * angle);
      const roll = Math.min(1, t * 4) * Math.PI / 2;
      const tail = Math.max(0, (t - .25) / .75);
      const wave = Math.sin(17 * x + 12 * z + tail) + .55 * Math.sin(36 * x - 26 * z - tail);
      const flare = .028 * Math.sin(roll) + tail * (.018 + .011 * wave + corner * .023);
      const out = sign > 0 ? (wallGap - .002) * Math.sin(roll) : flare;
      const crown = duvetSupportY(tx + x, tz + z) - .008;
      const fold = .003 * (1 + wave * .6) + .009 * Math.exp(-(((x + .44 + z * .6) / .074) ** 2));
      const ridge = .009 * Math.exp(-(((z + .11 + .028 * Math.sin(6 * x)) / .034) ** 2));
      const top = Math.max(BED.top + .013, crown) + ease(v, 0, .25) * (fold + ridge);
      const drop = .025 * (1 - Math.cos(roll)) + tail * (.166 + .009 * Math.sin(x * 9 + z * 11) + .022 * corner);
      pos.push(x + sign * out * Math.cos(angle), top - drop, z + flare * Math.sin(angle));
      uv.push((x + sign * side * .21) / 2, 1 - (z - back + foot * .21) / (front - back + .21));
      const shade = (1 - .17 * tail + .055 * wave + 9 * fold) * (j === 0 || j === nv || i === 0 || i === nu ? .76 : 1);
      colors.push(shade, shade, shade);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a0 = j * row + i, c = a0 + row;
      idx.push(a0, c, a0 + 1, a0 + 1, c, c + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return { g, halfX: halfX + .04, halfZ: front + .04 };
  };
  { const tx = BED.x, footZ = BED.z + BED.l / 2, topD = .4, tz = footZ + .05 - topD / 2;
    const built = throwGeo(tx, tz);
    throwMat.side = THREE.DoubleSide; throwMat.vertexColors = true;
    throwMat.polygonOffset = false;
    const band = part(built.g, throwMat, "bed-throw", tx, 0, tz); band.renderOrder = 2;
    band.userData.tx = tx; band.userData.tz = tz; band.userData.halfX = built.halfX; band.userData.halfZ = built.halfZ; }
  // bedside table in the cream-and-walnut style Paul sent a photo of (40 x 40 x 50 cm): a walnut top with a small overhang, a soft cream body with two drawer
  // fronts and a dark gap between them, a black plinth; and a lamp with a turned walnut base and a cone shade; the shade glows a little by itself
  const tx = BED.x - BED.w / 2 - .27, tz = north + .27;
  const grainSize = compact ? 256 : 512;
  const walnut = new THREE.MeshStandardMaterial({ map: bedsideWalnut(grainSize, false), color: "#e4cfba", roughness: .48 });
  const creamBody = new THREE.MeshStandardMaterial({ color: "#e6dcca", roughness: .85 });
  const topGeo = rb(.43, .03, .43), topPos = topGeo.attributes.position;
  for (let i = 0; i < topPos.count; i++) topGeo.attributes.uv.setXY(i, .5 + topPos.getX(i) / .43, .5 - topPos.getZ(i) / .43);
  part(topGeo, walnut, "bedside-top", tx, .485, tz); // top face at 50 cm
  part(rb(.38, .41, .38), creamBody, "bedside-body", tx, .275, tz);
  part(box(.34, .06, .34), new THREE.MeshStandardMaterial({ color: "#1f1d1b", roughness: .7 }), "bedside-plinth", tx, .03, tz);
  for (const y of [.18, .385]) part(rb(.34, .185, .012), creamBody, "bedside-drawer", tx, y, tz + .19 + .003);
  part(box(.34, .01, .008), new THREE.MeshStandardMaterial({ color: "#5a3f2c", roughness: .6 }), "bedside-drawer-gap", tx, .283, tz + .193);
  // Phone screen faces up for a quiet night display or a series notification.
  { const phone = part(rb(.072, .009, .15), new THREE.MeshStandardMaterial({ color: "#25272e", roughness: .32, metalness: .35 }), "bedside-phone", tx + .149, .5041, tz - .051);
    phone.rotation.y = .106;
    // Series night (Paul 2026-11-11): the phone is turned face up and its screen lights a notification now and then. The glass is on the face that
    // lies against the wood (local -y), so it only shows once the phone is flipped. No text on the glass; the message appears when it is tapped.
    const screenCanvas = document.createElement("canvas"); screenCanvas.width = 128; screenCanvas.height = 272;
    const sc = screenCanvas.getContext("2d");
    sc.fillStyle = "#020306"; sc.fillRect(0, 0, 128, 272);
    sc.fillStyle = "#d9e2f6"; sc.beginPath(); sc.roundRect(10, 34, 108, 50, 11); sc.fill();           // the notification banner
    sc.fillStyle = "#5b7cc4"; sc.beginPath(); sc.arc(30, 59, 9, 0, Math.PI * 2); sc.fill();           // its app dot
    sc.fillStyle = "#4a5470"; sc.fillRect(48, 50, 56, 6); sc.fillRect(48, 63, 38, 5);                 // two abstract text bars
    sc.fillStyle = "#6a7488"; sc.fillRect(34, 128, 60, 14);                                            // a dim clock block on the lock screen
    const screenTexture = new THREE.CanvasTexture(screenCanvas); screenTexture.colorSpace = THREE.SRGBColorSpace;
    const screenMat = new THREE.MeshStandardMaterial({ color: "#05070a", roughness: .2, metalness: .15, emissive: "#ffffff", emissiveMap: screenTexture, emissiveIntensity: 0 });
    screenMat.name = "bedside-phone-screen";
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(.066, .143), screenMat);
    screen.name = "bedside-phone-screen"; screen.rotation.x = Math.PI / 2; screen.position.y = -.00455;
    phone.add(screen); phone.userData.screenMat = screenMat; phone.userData.notification = screenTexture;
    // A soft cool-white glow on the wood around the phone: the bedside table is small in every look and the lamp hides the phone, so the lit glass
    // itself would not read; what a visitor sees in a dark room is the pool of light it throws. Additive, 36 cm across, only as bright as the pulse.
    const glowCanvas = document.createElement("canvas"); glowCanvas.width = glowCanvas.height = 64;
    const gc = glowCanvas.getContext("2d"), gg = gc.createRadialGradient(32, 32, 0, 32, 32, 32);
    gg.addColorStop(0, "rgba(255,255,255,1)"); gg.addColorStop(.35, "rgba(255,255,255,.45)"); gg.addColorStop(1, "rgba(255,255,255,0)");
    gc.fillStyle = gg; gc.fillRect(0, 0, 64, 64);
    const glowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(glowCanvas), color: "#a9c2ff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    glowMat.name = "bedside-phone-glow";
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(.36, .36), glowMat);
    glow.name = "bedside-phone-glow"; glow.rotation.x = -Math.PI / 2; glow.position.set(phone.position.x, .512, phone.position.z); // 12 mm above the wood: at 2 mm it sank into the table top and drew nothing
    phone.parent.add(glow); phone.userData.glowMat = glowMat;
    phone.userData.screenMesh = screen; phone.userData.glowMesh = glow; screen.visible = false; glow.visible = false; }
  const footProfile = [[0, 0], [55, 0], [59, 5], [59, 8], [58, 11], [62, 20], [61, 27], [51, 54], [36, 90],
    [24, 128], [22, 143], [21, 158], [22, 170], [30, 200], [34, 215], [0, 215]];
  const foot = new THREE.LatheGeometry(footProfile.map(([r, y]) => new THREE.Vector2(r / 1000, y / 1000)), 32);
  for (let i = 0; i < foot.attributes.position.count; i++) foot.attributes.uv.setY(i, foot.attributes.position.getY(i) / .215);
  const turnedWood = new THREE.MeshStandardMaterial({ map: bedsideWalnut(256, true), color: "#e6cfbc", roughness: .32 });
  part(foot, turnedWood, "lamp-base", tx, .5, tz);
  const linenShade = shadeLinen(compact);
  part(new THREE.CylinderGeometry(.012, .012, .1, 8), metalMat, "lamp-stem", tx, .73, tz);
  part(new THREE.CylinderGeometry(.075, .14, .17, 28, 1, true), new THREE.MeshStandardMaterial({ color: "#f4e6c8", emissiveMap: linenShade, emissive: "#ffe1ad", emissiveIntensity: .35, roughness: .9, side: THREE.DoubleSide }), "lamp-shade", tx, .785, tz);
  // Cast onto the actual tops after both the nightstand and desk have been built.
  const BEDSIDE_POCKET_EMBED = .002;
  const BEDSIDE_POCKET_GLOW = { focus: 0.02, weekend: 1.8, golden: 0.85, night: 2.4, sunday: 0.02, series: 2.0 };
  const pocketGlowMat = new THREE.MeshStandardMaterial({ color: "#6e5840", emissive: "#ffb15a", emissiveIntensity: BEDSIDE_POCKET_GLOW.focus, roughness: .4 });
  function buildTableProps() {
    scene.updateMatrixWorld(true);
    const top = root.getObjectByName("bedside-top"), worktop = desk.getObjectByName("desk-top");
    const ray = new THREE.Raycaster();
    const yawOf = (lx, lz, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [lx * c + lz * s, -lx * s + lz * c]; };
    const supportY = (x, z, surface) => {
      ray.set(new THREE.Vector3(x, .9, z), new THREE.Vector3(0, -1, 0));
      const hit = ray.intersectObject(surface, false)[0];
      if (!hit) throw new Error(`missed ${surface.name} at ${x.toFixed(3)}, ${z.toFixed(3)}`);
      return hit.point.y;
    };
    const paint = (geo, hex) => {
      const color = new THREE.Color(hex), arr = new Float32Array(geo.attributes.position.count * 3);
      for (let i = 0; i < geo.attributes.position.count; i++) color.toArray(arr, i * 3);
      geo.setAttribute("color", new THREE.Float32BufferAttribute(arr, 3));
      return geo;
    };
    const fit = [], boxes = {}, solids = [], deskParts = [], deskBoxes = {};
    const seat = (geo, { name, support, x, z, yaw = 0, halfY, footprint }) => {
      const surface = support === "desk-top" ? worktop : top;
      const bottom = supportY(x, z, surface) - (surface === worktop || name === "glasses-case" ? .001 : BEDSIDE_POCKET_EMBED);
      geo.rotateY(yaw);
      geo.translate(x, bottom + halfY, z);
      geo.computeBoundingBox();
      (surface === worktop ? deskBoxes : boxes)[name] = geo.boundingBox.clone();
      const gaps = footprint.map(([lx, lz]) => {
        const [dx, dz] = yawOf(lx, lz, yaw);
        return (geo.boundingBox.min.y - supportY(x + dx, z + dz, surface)) * 1000;
      });
      fit.push({ name, support, gapMm: +gaps[0].toFixed(2), minGapMm: +Math.min(...gaps).toFixed(2), maxGapMm: +Math.max(...gaps).toFixed(2) });
      return geo;
    };
    const caseSize = [.062, .035, .155], caseYaw = -.255, caseX = tx - .131, caseZ = tz + .093;
    const shell = glassesShell(...caseSize), rim = shell.attributes.position, footprint = [];
    for (let i = 0; i < rim.count && rim.getY(i) === 0; i++) footprint.push([rim.getX(i), rim.getZ(i)]);
    solids.push(seat(shell, { name: "glasses-case", support: "bedside-top", x: caseX, z: caseZ, yaw: caseYaw, halfY: 0, footprint }));
    const clasp = paint(new THREE.BoxGeometry(.003, .006, .017), "#c09659");
    clasp.translate(caseSize[0]/2, .017, 0).rotateY(caseYaw).translate(caseX, shell.boundingBox.min.y, caseZ);
    clasp.computeBoundingBox();
    boxes["glasses-clasp"] = clasp.boundingBox.clone();
    solids.push(clasp);
    const pouchSize = [.05, .015, .036], pouchYaw = .26, pouchX = -1.542, pouchZ = -2.255;
    const pouchFoot = [[0, 0], [pouchSize[0] / 2, pouchSize[2] / 2], [pouchSize[0] / 2, -pouchSize[2] / 2], [-pouchSize[0] / 2, pouchSize[2] / 2], [-pouchSize[0] / 2, -pouchSize[2] / 2]];
    const matchbox = seat(new THREE.BoxGeometry(...pouchSize), { name: "matchbox", support: "desk-top", x: pouchX, z: pouchZ, yaw: pouchYaw, halfY: pouchSize[1] / 2, footprint: pouchFoot });
    deskParts.push(paint(matchbox, "#efe6d2"));
    const boxBottom = matchbox.boundingBox.min.y;
    const onBox = (geo, hex, lx, ly, lz) => { geo.translate(lx, ly, lz); geo.rotateY(pouchYaw); geo.translate(pouchX, boxBottom, pouchZ); deskParts.push(paint(geo, hex)); };
    onBox(new THREE.BoxGeometry(.044, .001, .03), "#2f5d7c", 0, pouchSize[1] + .0002, 0); // label, 0.3 mm into the top
    onBox(new THREE.CylinderGeometry(.006, .006, .0008, 10), "#e0b24a", -.008, pouchSize[1] + .0008, -.002);
    onBox(new THREE.BoxGeometry(.016, .0008, .003), "#c4472f", .01, pouchSize[1] + .0008, .006);
    for (const side of [-1, 1]) onBox(new THREE.BoxGeometry(.044, .009, .001), "#5a3826", 0, pouchSize[1] / 2, side * (pouchSize[2] / 2 + .0002));
    const bottle = (name, x, z, r, h, bodyHex, bands, capR, capY0, capY1, capHex) => {
      const foot = [[0, 0]]; for (let i = 0; i < 8; i++) foot.push([r * .9 * Math.cos(i * Math.PI / 4), r * .9 * Math.sin(i * Math.PI / 4)]);
      const prof = [[0, 0], [r - .003, 0], [r, .003], [r, h - .006], [r - .004, h], [r * .78, h + .002], [r * .78, capY0 + .002], [0, capY0 + .002]];
      const body = seat(new THREE.LatheGeometry(prof.map(([a, b]) => new THREE.Vector2(a, b)), 16), { name, support: "desk-top", x, z, halfY: 0, footprint: foot });
      deskParts.push(paint(body, bodyHex));
      const bottom = body.boundingBox.min.y;
      for (const [y0, y1, hex] of bands) deskParts.push(paint(new THREE.CylinderGeometry(r + .0004, r + .0004, y1 - y0, 16, 1, true).translate(x, bottom + (y0 + y1) / 2, z), hex));
      const cap = new THREE.CylinderGeometry(capR, capR, capY1 - capY0, 16).translate(x, bottom + (capY0 + capY1) / 2, z);
      cap.computeBoundingBox(); deskBoxes[name + "-cap"] = cap.boundingBox.clone(); deskParts.push(paint(cap, capHex));
    };
    bottle("vitamin-white", -1.65, -2.323, .0275, .072, "#f7f6f1", [[.012, .02, "#d9262b"], [.058, .066, "#d9262b"], [.028, .05, "#d9262b"]], .03, .08, .105, "#f2f1ec");
    bottle("vitamin-orange", -1.579, -2.359, .025, .08, "#f6f4ed", [[.03, .034, "#79976b"], [.044, .05, "#c66b3e"]], .0255, .08, .102, "#e58124");
    const coilR = .016, coilTube = .0032, coilX = tx - .045, coilZ = tz - .159;
    const coilFoot = [[0, 0]];
    for (let i = 0; i < 8; i++) coilFoot.push([(coilR + coilTube) * Math.cos(i * Math.PI / 4), (coilR + coilTube) * Math.sin(i * Math.PI / 4)]);
    const coilGeo = paint(new THREE.TorusGeometry(coilR, coilTube, 6, 14), "#2c2e32");
    coilGeo.rotateX(Math.PI / 2);
    solids.push(seat(coilGeo, { name: "cable-coil", support: "bedside-top", x: coilX, z: coilZ, halfY: coilTube, footprint: coilFoot }));
    const puckR = .011, puckH = .008, puckX = coilX + .013, puckZ = coilZ + .028;
    const puckFoot = [[0, 0]];
    for (let i = 0; i < 8; i++) puckFoot.push([puckR * Math.cos(i * Math.PI / 4), puckR * Math.sin(i * Math.PI / 4)]);
    const leadYaw = Math.atan2(-(puckZ - coilZ), puckX - coilX);
    const leadLen = .034, leadH = .004;
    solids.push(paint(seat(new THREE.BoxGeometry(leadLen, leadH, .005), { name: "cable-lead", support: "bedside-top", x: (coilX + puckX) / 2, z: (coilZ + puckZ) / 2, yaw: leadYaw, halfY: leadH / 2, footprint: [[0, 0], [leadLen / 2, .0025], [leadLen / 2, -.0025], [-leadLen / 2, .0025], [-leadLen / 2, -.0025]] }), "#2c2e32"));
    const puckGeo = new THREE.CylinderGeometry(puckR, puckR, puckH, 8);
    seat(puckGeo, { name: "charge-puck", support: "bedside-top", x: puckX, z: puckZ, halfY: puckH / 2, footprint: puckFoot });
    const merged = mergeGeometries(solids, false);
    if (!merged) throw new Error("bedside pocket geometries could not be merged");
    solids.forEach((geo) => geo.dispose());
    const group = new THREE.Group(); group.name = "bedside-pocket"; root.add(group);
    const set = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72 }));
    set.name = "bedside-pocket-set"; set.castShadow = false; set.receiveShadow = true; group.add(set);
    const puck = new THREE.Mesh(puckGeo, pocketGlowMat);
    puck.name = "bedside-pocket-puck"; puck.castShadow = false; puck.receiveShadow = true; group.add(puck);
    // Keep desk props outside the bedside story hit box and move them as one mesh.
    const supplies = new THREE.Mesh(mergeGeometries(deskParts, false), set.material);
    deskParts.forEach(g => g.dispose());
    supplies.name = "desk-supplies";
    supplies.receiveShadow = true;
    root.add(supplies);
    const names = ["glasses-case", "cable-coil", "charge-puck"];
    return {
      supplies, deskBoxes, names, meshes: 2, meshNames: [set.name, puck.name], vertices: merged.attributes.position.count + puckGeo.attributes.position.count, fit, boxes,
      pieces: {
        "glasses-case": { w: caseSize[0], h: caseSize[1], d: caseSize[2] },
        "cable-coil": { outer: (coilR + coilTube) * 2, tube: coilTube * 2 },
        "charge-puck": { d: puckR * 2, h: puckH },
      },
    };
  }

  // ---------- work / game zone: desk along the west wall, ultrawide monitor, console, gaming chair ----------
  // Real sizes: desk 140 x 65 cm, top at 75 cm; 34-inch ultrawide panel 80 x 34 cm; chair seat at 48 cm. Built facing +z and turned so the
  // monitor looks east into the room. No logos or text anywhere; the screen is an abstract night-city game scene.
  const deskMat = woodMat("#c9a77c");
  const blackMat = new THREE.MeshStandardMaterial({ color: "#23262b", roughness: .45, metalness: .25 });
  const softBlack = new THREE.MeshStandardMaterial({ color: "#2d3036", roughness: .9 });
  const accentMat = new THREE.MeshStandardMaterial({ color: "#6e5bd6", roughness: .8 });
  const screenTex = canvasTex(512, 216, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1b1a4a"); g.addColorStop(.55, "#5a2f86"); g.addColorStop(1, "#e0679a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#f6e6b8"; ctx.beginPath(); ctx.arc(w * .7, h * .36, 26, 0, 7); ctx.fill(); // low sun
    ctx.fillStyle = "#14122e"; // skyline silhouette
    for (let x = 0, i = 0; x < w; x += 22 + (i % 3) * 8, i++) { const bh = 38 + ((i * 53) % 70); ctx.fillRect(x, h - bh, 20 + (i % 3) * 8, bh); }
    ctx.fillStyle = "#ffd66b"; for (let i = 0; i < 70; i++) ctx.fillRect((i * 37) % w, h - 10 - (i * 29) % 70, 3, 3);
  });
  const hold = (parent) => (geo, mat, name, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  // Pure black took every highlight away and made the chair and the desk legs read as flat silhouettes: a lighter graphite with a little metal
  // lets the light roll off the edges, and the seat is a slate-grey fabric.
  const graphite = new THREE.MeshStandardMaterial({ color: "#5d626b", roughness: .4, metalness: .35 });
  const seatFabric = new THREE.MeshStandardMaterial({ map: weaveTexture("#69727d", "#4f5862"), roughness: .95 });
  const desk = new THREE.Group(); desk.name = "desk"; desk.position.set(-HW + .325, 0, -1.75); desk.rotation.y = Math.PI / 2; root.add(desk);
  const dpart = hold(desk);
  dpart(rb(1.4, .03, .65), deskMat, "desk-top", 0, .735, 0); // top face at 75 cm
  for (const sx of [-1, 1]) { // an inverted T at each end: a column and a long foot
    dpart(rb(.06, .69, .06), graphite, "desk-leg", sx * .62, .375, 0);
    dpart(rb(.06, .03, .58), graphite, "desk-foot", sx * .62, .015, 0);
  }
  dpart(box(1.2, .03, .09), blackMat, "desk-tray", 0, .7, -.24); // a cable tray under the back edge
  dpart(rb(.36, .09, .4), deskMat, "desk-drawer", .4, .675, .02); // a shallow drawer under the right end
  const matThickness = .004, matTop = .75 + matThickness;
  dpart(softBox(.82, matThickness, .32, .02), softBlack, "desk-mat", 0, matTop - matThickness / 2, .12);
  // A 49-inch 32:9 curved monitor (Paul: wider, more modern): 119 x 34 cm, radius 1.8 m so the ends come about 10 cm towards you, on a slim silver column and a flat low foot.
  const MR = 1.8, panelArc = (w, h, r) => { const g = new THREE.CylinderGeometry(r, r, h, 48, 1, true, Math.PI - w / r / 2, w / r); g.translate(0, 0, r); return g; }; // the surface passes through z = 0 at the middle and bends towards +z
  const silver = new THREE.MeshStandardMaterial({ color: "#9aa0a6", roughness: .35, metalness: .7 });
  dpart(rb(.28, .008, .17), silver, "monitor-foot", 0, .754, -.1);
  dpart(box(.04, .2, .014), silver, "monitor-neck", 0, .86, -.17);
  // A closed graphite shell follows the display arc. Its back engages the neck
  // by 2 mm. Keep a 1 mm reveal between the front and the image, even at the ends.
  const housing = new THREE.BoxGeometry(1.20, .35, .0275, 48, 1, 1);
  const casing = housing.attributes.position, screenRadius = MR - .003;
  for (let i = 0; i < casing.count; i++) {
    const angle = casing.getX(i) / screenRadius;
    casing.setX(i, screenRadius * Math.sin(angle));
    casing.setZ(i, casing.getZ(i) - .00125 + screenRadius * (1 - Math.cos(angle)));
  }
  housing.computeVertexNormals();
  dpart(housing, new THREE.MeshStandardMaterial({ color: "#191b23", roughness: .32, metalness: .25 }), "monitor-panel", 0, 1.05, -.15);
  const screenGeo = panelArc(1.17, .32, screenRadius), screenUv = screenGeo.attributes.uv; for (let i = 0; i < screenUv.count; i++) screenUv.setX(i, 1 - screenUv.getX(i)); // seen from inside the curve, so the picture is turned back the right way round
  const screen = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, side: THREE.BackSide }));
  art("room02-a6-game-screen-v1.webp", { apply: (t) => { cityScreen = t; if (chosen.screen === "city") screen.material.map = t; screen.material.needsUpdate = true; } });
  screen.name = "monitor-screen"; screen.position.set(0, 1.05, -.15 + .0135); desk.add(screen);
  // Note 2/3 of the three-room note set (Paul 2026-11-11, set A): a yellow sticky note on the monitor's upper-left bezel, turned to follow the curve of the
  // glass. No readable text on it (a crescent moon and two pencil lines, like the other papers in these rooms); what it says appears when it is tapped.
  {
    const noteCanvas = document.createElement("canvas"); noteCanvas.width = noteCanvas.height = 128;
    const nc = noteCanvas.getContext("2d");
    nc.fillStyle = "#f6e58d"; nc.fillRect(0, 0, 128, 128);
    nc.fillStyle = "#ecd878"; nc.fillRect(0, 0, 128, 12);
    nc.fillStyle = "#f2c63a"; nc.beginPath(); nc.arc(46, 54, 17, 0, Math.PI * 2); nc.fill();
    nc.fillStyle = "#f6e58d"; nc.beginPath(); nc.arc(54, 49, 15, 0, Math.PI * 2); nc.fill();   // the crescent
    nc.strokeStyle = "#4a4640"; nc.lineWidth = 3; nc.lineCap = "round";
    for (const [y, w] of [[88, 84], [106, 58]]) { nc.beginPath(); nc.moveTo(20, y); nc.bezierCurveTo(20 + w * .3, y - 3, 20 + w * .7, y + 3, 20 + w, y - 1); nc.stroke(); }
    const noteTexture = new THREE.CanvasTexture(noteCanvas); noteTexture.colorSpace = THREE.SRGBColorSpace;
    const noteX = -.5, noteR = screenRadius, noteY = 1.05 + .17 - .035;
    const note = new THREE.Mesh(new THREE.PlaneGeometry(.095, .095), new THREE.MeshStandardMaterial({ map: noteTexture, roughness: .92 }));
    note.name = "desk-note"; note.userData.category = "decor"; note.rotation.order = "YXZ"; note.rotation.set(0, Math.asin(-noteX / noteR), .09);
    note.position.set(noteX, noteY, -.15 + .0135 + (noteR - Math.sqrt(noteR * noteR - noteX * noteX)) + .0045); desk.add(note);
  }
  dpart(...deskKeyboard(compact), "keyboard", -.02, matTop, .16);
  dpart(...deskMouse(), "mouse", .295, matTop, .124);
  // Screens (round 2): the painted night city, plus three drawn in code: a neon grid horizon, an editor-like work view made only of
  // coloured bars (no words), and a calm gradient wallpaper.
  let cityScreen = screen.material.map; // the painted city replaces this stand-in when it loads
  const screens = { city: null, grid: null, work: null, calm: null };
  const drawScreen = (name) => canvasTex(512, 216, (ctx, w, h) => {
    if (name === "grid") {
      const g = ctx.createLinearGradient(0, 0, 0, h * .6); g.addColorStop(0, "#150a33"); g.addColorStop(1, "#6a2a8a"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#ffb86b"; ctx.beginPath(); ctx.arc(w / 2, h * .5, 46, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#1a0d3a"; ctx.fillRect(0, h * .6, w, h * .4); ctx.strokeStyle = "#ff5fd0"; ctx.lineWidth = 1.3;
      for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * 12, h * .6); ctx.lineTo(w / 2 + i * 62, h); ctx.stroke(); }
      for (let k = 0; k < 7; k++) { const y = h * .6 + Math.pow(k / 7, 2) * h * .4; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    } else if (name === "work") {
      ctx.fillStyle = "#1b1f27"; ctx.fillRect(0, 0, w, h); ctx.fillStyle = "#12151b"; ctx.fillRect(0, 0, 70, h); ctx.fillRect(w - 50, 0, 50, h);
      const cols = ["#7aa2f7", "#9ece6a", "#e0af68", "#bb9af7", "#7dcfff", "#c0caf5"];
      for (let r = 0; r < 14; r++) { let x = 90 + (r % 4) * 18; for (let k = 0; k < 2 + (r * 3) % 4; k++) { const len = 22 + ((r * 31 + k * 17) % 70); ctx.fillStyle = cols[(r + k * 2) % cols.length]; ctx.fillRect(x, 14 + r * 14, len, 6); x += len + 8; } }
      ctx.fillStyle = "#2a2f3a"; for (let r = 0; r < 9; r++) ctx.fillRect(10, 16 + r * 18, 44 - (r % 3) * 10, 6);
    } else {
      const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#9fb4d6"); g.addColorStop(.55, "#e8c9b8"); g.addColorStop(1, "#f4dfc0"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (const [c, y, a] of [["#8aa0c0", .62, .9], ["#6f8aa8", .74, 1.3], ["#4f6a85", .86, .7]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, h); for (let x = 0; x <= w; x += 16) ctx.lineTo(x, h * y + Math.sin(x / 70 * a) * 14); ctx.lineTo(w, h); ctx.fill(); }
    }
  });
  // LED bias strip: a thin emissive bar on the wall behind the monitor and a soft additive glow on the wall
  dpart(box(1.1, .012, .012), new THREE.MeshStandardMaterial({ color: "#ffb066", emissive: "#ffb066", emissiveIntensity: 1.4 }), "led-strip", 0, .92, -.315);
  const glowTex = canvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshBasicMaterial({ map: glowTex, color: "#ffb066", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .55, toneMapped: false }));
  glow.name = "led-glow"; glow.position.set(0, 1.0, -.322); desk.add(glow);
  // Desk sets (round 2): minimal (just the keyboard and mouse), gamer (headphones on a stand and a gamepad), coffee (a small espresso machine
  // and a cup, for people who really like coffee), creative (an adjustable lamp, a notebook and a pen pot). Each is a few dozen cheap shapes.
  const deskSets = {};
  const deskSet = (name, build) => { const g = new THREE.Group(); g.name = "deskset-" + name; g.visible = name === "minimal"; desk.add(g); build(hold(g)); deskSets[name] = g; };
  const steel = new THREE.MeshStandardMaterial({ color: "#b9bcc0", roughness: .3, metalness: .85 });
  const ceramicWhite = new THREE.MeshStandardMaterial({ color: "#f1ece2", roughness: .4 });
  const takeawayTexture = canvasTex(256, 256, (ctx, w, h) => {
    // Top cavity band (v: 0.90..1.00): deep shadow black for the hollow sip opening & vent pinhole
    ctx.fillStyle = "#060607"; ctx.fillRect(0, 0, w, Math.round(h * .10));
    // Upper plastic lid band (v: 0.67..0.90): rich matte-black molded polypropylene (no painted double ring)
    ctx.fillStyle = "#222427"; ctx.fillRect(0, Math.round(h * .10), w, Math.round(h * .23));
    ctx.fillStyle = "rgba(255,255,255,.04)"; ctx.fillRect(0, Math.round(h * .14), w, 2);
    // Middle third (v: 0.33..0.67, kraft corrugated sleeve): warm kraft paper with vertical corrugation & double rule
    ctx.fillStyle = "#bc8e5e"; ctx.fillRect(0, Math.round(h * .33), w, Math.round(h * .34));
    for (let x = 0; x < w; x += 5) {
      ctx.fillStyle = x % 2 === 0 ? "rgba(76,47,24,.18)" : "rgba(255,241,216,.15)";
      ctx.fillRect(x, Math.round(h * .33), 2, Math.round(h * .34));
    }
    ctx.fillStyle = "rgba(68,42,20,.34)"; ctx.fillRect(0, Math.round(h * .33) + 3, w, 2); ctx.fillRect(0, Math.round(h * .67) - 5, w, 2);
    ctx.fillStyle = "rgba(68,42,20,.24)"; ctx.fillRect(w * .34, h * .46, w * .32, 3); ctx.fillRect(w * .40, h * .53, w * .20, 2);
    // Lower third (v: 0.00..0.33, cup body): warm cream paper cup with subtle seam shading
    ctx.fillStyle = "#f4efe4"; ctx.fillRect(0, Math.round(h * .67), w, h - Math.round(h * .67));
    for (let y = Math.round(h * .67) + 6; y < h; y += 10) { ctx.fillStyle = "rgba(151,135,111,.08)"; ctx.fillRect(0, y, w, 1); }
    ctx.fillStyle = "rgba(120,98,74,.14)"; ctx.fillRect(0, Math.round(h * .67), w, 3);
  });
  const takeawayRoughMap = canvasTex(64, 256, (ctx, w, h) => {
    // Linear roughness per vertical band (Three.js flipY=true: y=0 is v=1 top, y=h is v=0 bottom).
    ctx.fillStyle = "#f2f2f2"; ctx.fillRect(0, 0, w, Math.round(h * .10)); // recessed sip cavity (~0.95)
    ctx.fillStyle = "#707070"; ctx.fillRect(0, Math.round(h * .10), w, Math.round(h * .23)); // satin-matte plastic lid (~0.44)
    ctx.fillStyle = "#e8e8e8"; ctx.fillRect(0, Math.round(h * .33), w, Math.round(h * .34)); // kraft sleeve (~0.91)
    ctx.fillStyle = "#e0e0e0"; ctx.fillRect(0, Math.round(h * .67), w, h - Math.round(h * .67)); // paper cup (~0.88)
  });
  takeawayRoughMap.colorSpace = THREE.NoColorSpace;
  const takeawayCoffee = new THREE.Group(); takeawayCoffee.name = "takeaway-coffee"; desk.add(takeawayCoffee);
  const takeawayX = -.52, takeawayZ = .06, takeawayBaseY = .75;
  const cupH = .112, cupRBot = .0315, cupRTop = .0425;
  const rCup = (y) => cupRBot + (cupRTop - cupRBot) * (y / cupH);
  const takeawayPiece = (geometry, v0, v1, y) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (!g.attributes.normal) g.computeVertexNormals();
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, v0 + uv.getY(i) * (v1 - v0));
    g.translate(takeawayX, y, takeawayZ);
    return g;
  };
  const stadiumShape = (w, d, r) => {
    const sh = new THREE.Shape(), hw = w / 2, hd = d / 2;
    sh.moveTo(-hw + r, -hd); sh.lineTo(hw - r, -hd);
    sh.quadraticCurveTo(hw, -hd, hw, -hd + r); sh.lineTo(hw, hd - r);
    sh.quadraticCurveTo(hw, hd, hw - r, hd); sh.lineTo(-hw + r, hd);
    sh.quadraticCurveTo(-hw, hd, -hw, hd - r); sh.lineTo(-hw, -hd + r);
    sh.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
    return sh;
  };
  // Snug closed-thickness corrugated kraft sleeve hugging the cup's exact taper (bottom -> top for outward CCW normals).
  const sleeveProfile = [
    [rCup(.038) - .0002, .0380],
    [rCup(.038) + .0009, .0386],
    [rCup(.041) + .0012, .0410],
    [rCup(.077) + .0012, .0770],
    [rCup(.080) + .0009, .0794],
    [rCup(.080) - .0002, .0800],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  // Realistic matte-black snap-on plastic lid (ordered bottom->up->inward so top & skirt normals face OUT, fixing the old inverted-face double ring).
  const lidProfile = [
    [.0422, -.0045],
    [.0446, -.0045],
    [.0460, -.0036],
    [.0462, -.0006],
    [.0456,  .0032],
    [.0438,  .0066],
    [.0414,  .0088],
    [.0398,  .0114],
    [.0380,  .0126],
    [.0318,  .0138],
    [.0220,  .0148],
    [.0110,  .0154],
    [.0000,  .0156],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  // Molded stadium sip-opening collar + dark recessed cavity + tiny steam vent pinhole on the domed top.
  const sipAngle = .55, sipR = .0292, sipY = .0140;
  const sipRimOuter = stadiumShape(.0078, .0156, .0038);
  sipRimOuter.holes.push(new THREE.Path(stadiumShape(.0046, .0118, .0022).getPoints(8).reverse()));
  const sipRim = new THREE.ExtrudeGeometry(sipRimOuter, { depth: .0014, bevelEnabled: true, bevelThickness: .0004, bevelSize: .0004, bevelSegments: 1, curveSegments: 8 });
  sipRim.rotateX(-Math.PI / 2).rotateZ(-0.11).translate(sipR, sipY - .0002, 0).rotateY(sipAngle);
  const sipHole = new THREE.ShapeGeometry(stadiumShape(.0048, .0120, .0023), 8);
  sipHole.rotateX(-Math.PI / 2).rotateZ(-0.11).translate(sipR, sipY + .0012, 0).rotateY(sipAngle);
  const ventHole = new THREE.CircleGeometry(.0018, 12);
  ventHole.rotateX(-Math.PI / 2).rotateZ(0.08).translate(-.021, .0149, 0).rotateY(sipAngle);
  // Keep cup, sleeve, lid, sip collar, sip hole & vent in one merged Mesh (1 draw call).
  const takeawayGeometry = mergeVertices(mergeGeometries([
    takeawayPiece(new THREE.CylinderGeometry(cupRTop, cupRBot, cupH, 32), .02, .31, takeawayBaseY + cupH / 2),
    takeawayPiece(new THREE.LatheGeometry(sleeveProfile, 32), .35, .65, takeawayBaseY),
    takeawayPiece(new THREE.LatheGeometry(lidProfile, 32), .69, .88, takeawayBaseY + cupH - .002),
    takeawayPiece(sipRim, .72, .86, takeawayBaseY + cupH - .002),
    takeawayPiece(sipHole, .92, .98, takeawayBaseY + cupH - .002),
    takeawayPiece(ventHole, .92, .98, takeawayBaseY + cupH - .002),
  ], false), 1e-5);
  takeawayGeometry.computeVertexNormals();
  const takeawayMesh = new THREE.Mesh(takeawayGeometry, new THREE.MeshStandardMaterial({ map: takeawayTexture, roughness: 1.0, roughnessMap: takeawayRoughMap, metalness: .04 }));
  takeawayMesh.name = "takeaway-coffee-cup"; takeawayMesh.castShadow = false; takeawayMesh.receiveShadow = true; takeawayCoffee.add(takeawayMesh);

  // Cute Brooklyn desk accessories on the clear left-back corner (terracotta pen pot with colored pencils + retro split-flap desk clock).
  {
    const deskCuteParts = [];
    const addDC = (g, hex) => {
      const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute("uv");
      const col = new THREE.Color(hex), n = q.attributes.position.count, arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
      q.setAttribute("color", new THREE.BufferAttribute(arr, 3));
      deskCuteParts.push(q);
    };
    // 1) Two-tone terracotta & cream pen pot with 4 colored pencils + brass ruler (x = -0.61, z = -0.11, clear of monitor/keyboard/coffee)
    const px = -.61, pz = -.11, py = .75;
    const potOuter = [[0, 0], [.026, 0], [.029, .010], [.031, .030], [.031, .030]].map(([r, y]) => new THREE.Vector2(r, y));
    addDC(new THREE.LatheGeometry(potOuter, 18).translate(px, py, pz), "#b96a46");
    const potTop = [[.031, .030], [.0315, .078], [.0295, .082], [.0265, .082], [.0255, .078], [.025, .012], [0, .012]].map(([r, y]) => new THREE.Vector2(r, y));
    addDC(new THREE.LatheGeometry(potTop, 18).translate(px, py, pz), "#efe6d6");
    for (const [dx, dz, rx, rz, h, hex] of [
      [-.009, -.005, .12, .14, .112, "#d49b3c"],
      [.008, -.007, -.10, -.12, .106, "#5b8266"],
      [.006, .009, .14, -.10, .102, "#c85d46"],
      [-.008, .008, -.12, .12, .098, "#3e5874"],
    ]) {
      addDC(new THREE.CylinderGeometry(.0032, .0032, h - .014, 6).rotateX(rx).rotateZ(rz).translate(px + dx, py + .016 + (h - .014) / 2, pz + dz), hex);
      addDC(new THREE.ConeGeometry(.0032, .012, 6).rotateX(rx).rotateZ(rz).translate(px + dx - Math.sin(rz) * (h - .014) * .52, py + .016 + h - .008, pz + dz + Math.sin(rx) * (h - .014) * .52), "#e7cfa5");
    }
    addDC(new THREE.BoxGeometry(.016, .110, .0025).rotateZ(-.08).rotateY(.4).translate(px - .002, py + .064, pz - .012), "#d6b267"); // slim brass ruler
    // 2) Retro charcoal-and-brass flip desk clock (x = -0.44, z = -0.18, height 6 cm, well under monitor bottom y = 0.875)
    const kx = -.44, kz = -.18, ky = .75, kyaw = .28;
    const clk = (g) => g.rotateY(kyaw).translate(kx, ky, kz);
    addDC(clk(new THREE.CylinderGeometry(.006, .008, .008, 8).translate(-.036, .004, 0)), "#d6b267");
    addDC(clk(new THREE.CylinderGeometry(.006, .008, .008, 8).translate(.036, .004, 0)), "#d6b267");
    addDC(clk(softBox(.104, .052, .040, .009).translate(0, .033, 0)), "#25272b");
    for (const sx of [-.023, .023]) {
      addDC(clk(new THREE.BoxGeometry(.038, .036, .003).translate(sx, .033, .020)), "#f4eee2"); // flip cards
      addDC(clk(new THREE.BoxGeometry(.039, .0022, .004).translate(sx, .033, .021)), "#1c1e21"); // split-flap hinge line
    }
    addDC(clk(new THREE.CylinderGeometry(.0075, .0075, .007, 10).rotateZ(Math.PI / 2).translate(.055, .033, 0)), "#d6b267"); // brass side knob
    const deskCuteMesh = new THREE.Mesh(mergeVertices(mergeGeometries(deskCuteParts, false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }));
    deskCuteMesh.name = "desk-cute-props"; deskCuteMesh.castShadow = false; deskCuteMesh.receiveShadow = true; desk.add(deskCuteMesh);
    deskCuteParts.forEach((g) => g.dispose());
  }
  deskSet("minimal", () => {}); // nothing but the monitor, keyboard, mouse and mat: a clean desk (Paul: it looked messy)
  deskSet("gamer", (p) => {
    p(new THREE.CylinderGeometry(.05, .055, .012, 20), blackMat, "headset-stand-base", .56, .756, -.14);
    p(new THREE.CylinderGeometry(.008, .008, .2, 8), blackMat, "headset-stand-post", .56, .85, -.14);
    p(new THREE.TorusGeometry(.085, .009, 6, 16, Math.PI), softBlack, "headset-band", .56, .95, -.14);
    for (const sx of [-1, 1]) p(new THREE.CylinderGeometry(.045, .045, .03, 16), softBlack, "headset-cup", .56 + sx * .085, .93, -.14).rotation.z = Math.PI / 2;
    p(rb(.15, .026, .09), new THREE.MeshStandardMaterial({ color: "#e9e6df", roughness: .5 }), "gamepad", .44, .766, .2).rotation.y = .3;
    for (const sx of [-1, 1]) p(rb(.05, .024, .075), new THREE.MeshStandardMaterial({ color: "#e9e6df", roughness: .5 }), "gamepad-grip", .44 + sx * .065 * Math.cos(.3), .765, .2 - sx * .065 * Math.sin(.3)).rotation.y = .3;
    p(new THREE.CylinderGeometry(.004, .004, .02, 6), accentMat, "gamepad-light", .44, .782, .2);
  });
  deskSet("coffee", (p) => {
    p(rb(.24, .3, .3), blackMat, "coffee-body", .56, .9, -.15);
    p(rb(.25, .03, .31), steel, "coffee-top", .56, 1.06, -.15);
    p(box(.2, .012, .16), steel, "coffee-tray", .56, .763, -.03);
    p(new THREE.CylinderGeometry(.02, .02, .05, 12), steel, "coffee-group", .56, .93, .02).rotation.x = 0;
    p(box(.012, .012, .09), blackMat, "coffee-handle", .56, .93, .075);
    p(new THREE.CylinderGeometry(.03, .03, .006, 20), steel, "coffee-gauge", .56, .99, .005).rotation.x = Math.PI / 2;
    p(new THREE.CylinderGeometry(.036, .03, .065, 16), ceramicWhite, "coffee-cup", .56, .795, -.02);
    p(new THREE.CylinderGeometry(.04, .04, .09, 16), ceramicWhite, "coffee-mug", .3, .795, .24);
  });
  const coffeeParts = [];
  const sprites = []; // camera-facing cut-outs (unlit, so their brightness is set per mood)
  deskSets.coffee.children.forEach((m) => { if (/^coffee-(body|top|tray|group|handle|gauge)$/.test(m.name)) coffeeParts.push(m); });
  art("room02-coffee-machine-v1.webp", { apply: (t) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, alphaTest: .03, depthWrite: false })); sp.name = "coffee-sprite";
    sp.center.set(.5, 0); sp.scale.set(.27, .3, 1); sp.position.set(.56, .751, -.12); deskSets.coffee.add(sp); sprites.push(sp);
    coffeeParts.forEach((m) => { m.visible = false; });
    sp.material.color.setScalar(SPRITE_TINT[live.mood] ?? 1); redraw();
  } });
  deskSet("creative", (p) => {
    p(new THREE.CylinderGeometry(.06, .065, .015, 18), blackMat, "lamp2-base", .56, .758, -.2);
    const a1 = p(box(.012, .3, .012), blackMat, "lamp2-arm-1", .56, .92, -.2); a1.rotation.z = .25;
    const a2 = p(box(.012, .26, .012), blackMat, "lamp2-arm-2", .5, 1.08, -.2); a2.rotation.z = -.85;
    p(new THREE.ConeGeometry(.055, .09, 16, 1, true), new THREE.MeshStandardMaterial({ color: "#2a2b2e", side: THREE.DoubleSide, roughness: .5 }), "lamp2-head", .4, 1.13, -.2).rotation.z = Math.PI + .5;
    p(rb(.2, .018, .14), new THREE.MeshStandardMaterial({ color: "#c58a62", roughness: .8 }), "notebook", .5, .765, .08).rotation.y = -.15;
    p(new THREE.CylinderGeometry(.035, .032, .09, 14), ceramicWhite, "pen-pot", -.5, .797, -.2);
    for (let i = 0; i < 4; i++) p(new THREE.CylinderGeometry(.004, .004, .07, 5), i % 2 ? accentMat : blackMat, "pen", -.5 + (i - 1.5) * .01, .86, -.2).rotation.z = (i - 1.5) * .12;
  });
  // The seat and back share one mesh. Walnut and brass share the other.
  // Nudge chair slightly closer to the desk so the glowing turntable ring reads unobstructed from the opening view.
  const chair = new THREE.Group(); chair.name = "chair"; chair.position.set(-1.10, 0, -1.60); chair.rotation.y = -Math.PI / 2 + .24; root.add(chair);
  const bedsidePocket = buildTableProps();
  const deskChair = buildDeskChair(chair, compact);

  // The sneakers rest on a textured woven coir door mat with a subtle charcoal border just inside the door.
  {
    const doorMatTex = canvasTex(256, 160, (ctx, w, h) => {
      ctx.fillStyle = "#b8a78c"; ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 6) {
        const shift = (y % 6 === 0) ? 0 : 3;
        ctx.fillStyle = ((x + y) % 9 === 0) ? "rgba(75,60,44,.16)" : "rgba(255,248,234,.14)";
        ctx.fillRect(x + shift, y, 4, 2);
      }
      ctx.strokeStyle = "#48453f"; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.strokeStyle = "rgba(255,246,230,.28)"; ctx.lineWidth = 2; ctx.strokeRect(12, 12, w - 24, h - 24);
    });
    const matGeo = rb(.55, .012, .34);
    { const p = matGeo.attributes.position, uv = matGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + .275) / .55, (p.getZ(i) + .17) / .34); uv.needsUpdate = true; }
    const mat = new THREE.Mesh(matGeo, new THREE.MeshStandardMaterial({ map: doorMatTex, roughness: .95 }), "door-mat");
    mat.name = "door-mat"; mat.position.set(DOOR.x - .02, .006, HD - .42); mat.receiveShadow = true; root.add(mat);
  }
  // Paul 2026-12-31: a new pair drawn in code (sneakers.js): a real opening with a lining and a tongue, crossed laces, a round toe and a gum sole.
  { const g = createSneakers({ compact }); g.position.set(DOOR.x - .02, .0122, HD - .418); g.rotation.y = Math.PI + .14; root.add(g); sneakersByDoor = g; } // toes towards the room, the way they come off at the door
  // The olive TradeRadar pack carries the folded bowl on its shoulder webbing.
  const travelBagSpot = { x: -.51, z: -1.2, yaw: 2.52 };
  let travelBag = null;
  import("../radar-backpack.js?v=auto").then(({ createRadarBackpack }) => {
    const bag = createRadarBackpack({ olive: true });
    bag.name = "backpack";
    bag.position.set(travelBagSpot.x, 0, travelBagSpot.z);
    bag.rotation.y = travelBagSpot.yaw;
    root.add(bag); travelBag = bag; redraw();
  }).catch(error => console.warn("Optional backpack unavailable", error));

  // A pair of flip-flops under the desk, in front of the chair (Paul: it should look like a young person has just slipped them off; Taiwanese blue-and-white
  // thongs, and a casual pair like this is just as American at home). Made here: a foam sole 27 x 10 cm with a rounded edge and a thong of two straps.
  const pair = new THREE.Group(), sole = new THREE.Shape();
  { sole.moveTo(0, -.135); sole.bezierCurveTo(.05, -.135, .052, -.07, .05, -.02); sole.bezierCurveTo(.052, .05, .06, .12, 0, .135); sole.bezierCurveTo(-.06, .12, -.052, .05, -.05, -.02); sole.bezierCurveTo(-.052, -.07, -.05, -.135, 0, -.135);
    const soleGeo = new THREE.ExtrudeGeometry(sole, { depth: .016, bevelEnabled: true, bevelSize: .004, bevelThickness: .003, bevelSegments: 2, curveSegments: 10 });
    const { rubber: soleMat, blue: strapMat } = evaMaterials(soleGeo, compact, canvasTex);
    const strap = (mx) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[mx * .046, .02, -.015], [mx * .04, .043, .01], [mx * .018, .05, .05], [0, .034, .085]].map((q) => new THREE.Vector3(...q))), 14, .0075, 6);
    const makeFlip = () => { const g = new THREE.Group();
      const sl = new THREE.Mesh(soleGeo, soleMat); sl.rotation.x = Math.PI / 2; sl.position.y = .019; sl.castShadow = sl.receiveShadow = true; g.add(sl); // the shape's +y (toe) becomes +z, the thickness points down
      for (const mx of [-1, 1]) { const st = new THREE.Mesh(strap(mx), strapMat); st.scale.y = .7; st.castShadow = true; g.add(st); }
      const post = new THREE.Mesh(new THREE.CylinderGeometry(.007, .007, .02, 8), strapMat); post.position.set(0, .028, .085); g.add(post); return g; };
    pair.name = "flip-flops"; pair.position.set(-1.36, 0, -1.24); pair.rotation.y = .14; root.add(pair); // stepped clear of the chair legs onto open oak beside the desk
    const l = makeFlip(); l.position.set(-.045, 0, -.13); l.rotation.y = -Math.PI / 2 + .12; pair.add(l);
    const r = makeFlip(); r.scale.x = -1; r.position.set(.135, 0, .135); r.rotation.y = -Math.PI / 2 - .35; pair.add(r); } // the right one has been kicked a little crooked

  // ---------- lounge zone: sofa facing a TV on the west wall, coffee table, bookshelf ----------
  // Real sizes: 2-seater sofa 160 x 85 cm, seat at 44 cm, back at 82 cm; coffee table 90 x 50 x 40 cm, 33 cm in front of the sofa;
  // 43-inch TV 95 x 55 cm on a 45 cm low console, about 3 m from the sofa; bookshelf 75 x 30 x 180 cm. Books carry no text.
  const sofaLinen = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#f9f6ef"; ctx.fillRect(0, 0, w, h);
    // Short irregular slubs over the warp and weft. Keep the weave stable across cover swaps.
    let seed = 271;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < w; i += 3) {
      ctx.fillStyle = "rgba(52,40,30,.15)"; // 2026-12-26: threads a clear step darker, so the weave reads at sofa distance
      ctx.fillRect(i, 0, 1, h); ctx.fillRect(0, i, w, 1);
      for (let j = 0; j < 13; j++) {
        const start = random() * w;
        ctx.fillStyle = j % 2 ? "rgba(72,58,44,.22)" : "rgba(255,255,255,.88)";
        ctx.fillRect(i, start, 1.3, 3 + j); ctx.fillRect(random() * w, i, 2 + j, 1);
      }
    }
  }, { repeat: [1, 1] });
  const sofaWeave = sofaLinen.clone(); sofaWeave.colorSpace = THREE.NoColorSpace; sofaWeave.needsUpdate = true; // the same weave as a height field: the threads catch the light (2026-12-26)
  const sofaMat = new THREE.MeshStandardMaterial({ color: "#8197ab", map: sofaLinen, bumpMap: sofaWeave, bumpScale: 2.6, vertexColors: true, roughness: .94 });
  const sofaFrameMat = sofaMat.clone(); sofaFrameMat.color.multiplyScalar(.84); // Paul 2026-11-28: more depth. The frame (base, arms, back) is a shade deeper than the cushions, so the seat and back cushions stand out of it
  const sofaLegMat = woodMat("#b38759", { rough: .7, tint: "#e3d6cc" });
  const tvReflect = canvasTex(256, 144, (ctx, w, h) => { // a switched-off TV is not flat black: it holds a faint studio glass reflection without pane bars
    ctx.fillStyle = "#101318"; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, "rgba(195,212,235,.26)"); g.addColorStop(.45, "rgba(195,212,235,.08)"); g.addColorStop(1, "rgba(255,224,185,.07)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const sheen = ctx.createLinearGradient(w * .04, h * .96, w * .62, h * .04); sheen.addColorStop(0, "rgba(215,228,245,0)"); sheen.addColorStop(.40, "rgba(215,228,245,.15)"); sheen.addColorStop(.54, "rgba(255,244,228,.07)"); sheen.addColorStop(1, "rgba(215,228,245,0)");
    ctx.fillStyle = sheen; ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * .25, h * .30, 2, w * .25, h * .30, w * .34); glow.addColorStop(0, "rgba(215,228,245,.16)"); glow.addColorStop(1, "rgba(215,228,245,0)");
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    const warmRing = ctx.createRadialGradient(w * .74, h * .24, 2, w * .74, h * .24, w * .22); warmRing.addColorStop(0, "rgba(255,214,160,.11)"); warmRing.addColorStop(1, "rgba(255,214,160,0)");
    ctx.fillStyle = warmRing; ctx.fillRect(0, 0, w, h);
  });
  const tvScreen = new THREE.MeshStandardMaterial({ color: "#ffffff", map: tvReflect, roughness: .10, metalness: .28 });
  // A fully procedural, source-clean two-seater: soft rounded volumes, woven cover, and four tapered oak feet.
  const sofa = new THREE.Group(); sofa.name = "sofa"; sofa.userData.source = "procedural";
  const sofaBody = new THREE.Group(); sofaBody.name = "sofa-procedural"; sofaBody.userData.source = "procedural"; sofa.add(sofaBody);
  const sofaPart = (geometry, material, name, x, y, z, target = sofaBody) => {
    const mesh = new THREE.Mesh(geometry, material); mesh.name = name; mesh.position.set(x, y, z); mesh.userData.sofaPart = name;
    mesh.castShadow = mesh.receiveShadow = true; target.add(mesh); return mesh;
  };
  // Pads meet at a narrow centre crease. A shallow dish inside each crown
  // catches the light without moving the 440 mm seat or the loose pillows.
  const base = sofaPanel(1550, 830, 57, [
    [-75, 35, .54], [-69, 14, .72], [-52, 2, .89], [20, 0, .94], [59, 4, .56], [75, 22, .33],
  ], { steps: 3 }).rotateX(-Math.PI / 2);
  sofaPart(base, sofaFrameMat, "sofa-seat-base", 0, .25, .015);
  const frame = sofaPanel(1540, 500, 68, [
    [-84, 36, .78], [-74, 10, .86], [-52, 0, .96], [52, 0, .97], [75, 11, .86], [84, 36, .66],
  ], { steps: 4 });
  sofaPart(frame, sofaFrameMat, "sofa-back-frame", 0, .57, -.326);
  const backThickness = .10;
  for (const side of [-1, 1]) {
    const seat = sofaPanel(530, 650, 42, [
      [-60, 35, .47], [-55, 12, .59], [-42, 3, .76], [-16, 0, .97], [14, 1, .94],
      [20, 3, .67], [23, 0, 1.34], [26, 2, 1.19], [28, 6, .77],
      [39, 13, .96], [49, 33, 1], [56, 68, 1.02], [60, 113, 1.06],
    ], { bow: 4, centre: side < 0 ? 52 : 55,
      shade: (x, y) => (1 - .26 * ease(Math.abs(x), 218, 270)) * (1 - .36 * ease(y, 125, 255)) });
    sofaPart(seat.rotateX(-Math.PI / 2), sofaMat, "sofa-seat-cushion", side * .272, .38, .107);
    const back = sofaPanel(526, 360, 55, [
      [-50, 40, .59], [-42, 12, .74], [-26, 1, .85], [0, 0, .89],
      [13, 4, .65], [16, 0, 1.31], [19, 2, 1.11], [22, 6, .79],
      [35, 16, 1.02], [45, 40, 1.07], [49, 78, 1.07],
    ], { bow: 5, centre: backThickness / 2 * 1000,
      shade: (x, y) => (.58 + .42 * ease(y, -180, -85)) * (1 - .23 * ease(Math.abs(x), 213, 268)) });
    sofaPart(back, sofaMat, "sofa-back-cushion", side * .272, .609, -.205).rotation.x = -.09;
    const arm = sofaPanel(256, 322, 98, [
      [-350, 26, .62], [-329, 6, .78], [-268, 1, .96], [40, 0, 1], [272, 1, 1],
      [308, 6, .95], [319, 12, .69], [322, 9, 1.38], [326, 11, 1.18],
      [328, 15, .76], [339, 25, .96], [346, 49, 1],
    ], { lower: 40, steps: 4, bow: 2, centre: 350,
      shade: (x, y, z) => (.64 + .36 * ease(y, -163, -94)) * (.74 + .26 * ease(z, -350, -155)) });
    sofaPart(arm, sofaFrameMat, "sofa-rounded-arm", side * .67, .48, .081);
  }
  const legGeometry = new THREE.CylinderGeometry(.024, .036, .18, 12, 1);
  for (const x of [-.62, .62]) for (const z of [-.30, .31]) sofaPart(legGeometry, sofaLegMat, "legs", x, .09, z);
  sofa.position.set(1.3, 0, .9); sofa.rotation.y = -Math.PI / 2; root.add(sofa);
  // A pair of wool scuffs on the lounge rug (Paul 2026-11-28: take Room 01's slippers, a different colour): the same soft shape as Room 01's, in charcoal wool instead of oatmeal, one kicked off a little askew,
  // on the rug between the sofa's front and the bed side of the table, where the room can see them. 265 mm long; the soles rest on the rug (rug top at 6 mm), nothing hovers.
  { const L0 = .265, W0 = .1, shape = new THREE.Shape(); shape.moveTo(-L0 / 2 + .045, -W0 * .36);
    shape.bezierCurveTo(-L0 / 2 + .005, -W0 * .34, -L0 / 2 - .004, -W0 * .1, -L0 / 2 + .002, W0 * .08); shape.bezierCurveTo(-L0 / 2 + .01, W0 * .36, -L0 / 2 + .05, W0 * .42, -L0 / 2 + .09, W0 * .46);
    shape.bezierCurveTo(L0 / 2 - .07, W0 * .56, L0 / 2 - .005, W0 * .34, L0 / 2, 0); shape.bezierCurveTo(L0 / 2 - .005, -W0 * .4, L0 / 2 - .07, -W0 * .5, -L0 / 2 + .09, -W0 * .44); shape.bezierCurveTo(-L0 / 2 + .06, -W0 * .4, -L0 / 2 + .05, -W0 * .37, -L0 / 2 + .045, -W0 * .36);
    const colour = (geometry, hex) => { const g = geometry.index ? geometry.toNonIndexed() : geometry.clone(); g.deleteAttribute("uv"); const c = new THREE.Color(hex), n = g.attributes.position.count, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(arr, i * 3); g.setAttribute("color", new THREE.Float32BufferAttribute(arr, 3)); return g; };
    const sole = new THREE.ExtrudeGeometry(shape, { depth: .014, bevelEnabled: true, bevelThickness: .0025, bevelSize: .0025, bevelSegments: 1, curveSegments: 10 }); sole.rotateX(-Math.PI / 2);
    const footbed = new THREE.ShapeGeometry(shape, 10).rotateX(-Math.PI / 2).scale(.93, 1, .9).translate(0, .0185, 0);
    const upper = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(.098, .043, .056).translate(.052, .0185, 0);
    const rim = new THREE.TorusGeometry(1, .0045, 6, 20).rotateX(Math.PI / 2).scale(.094, 1, .052).translate(.052 - .004, .0215, 0);
    // Same instep rise, opening-lip variation and wool grain as Room 01's oatmeal pair; charcoal colours and this room's placement stay as they were.
    const crown = upper.attributes.position;
    for (let i = 0; i < crown.count; i++) {
      const x = crown.getX(i), z = crown.getZ(i), arch = Math.exp(-Math.pow((x - .065) / .047, 2));
      crown.setY(i, crown.getY(i) + .006 * arch * (1 - Math.min(1, Math.abs(z) / .056)) - .003 * Math.max(0, (x - .105) / .045));
    }
    upper.computeVertexNormals();
    const lip = rim.attributes.position;
    for (let i = 0; i < lip.count; i++) lip.setY(i, lip.getY(i) + .0025 * Math.sin((lip.getX(i) - .048) * 24) + .0015 * lip.getZ(i) / .052);
    rim.computeVertexNormals();
    const layers = [[sole, 0x3b2a20], [footbed, 0xd9cdb6], [upper, 0x6f7378], [rim, 0x5d6166]].map(([geo, hex]) => colour(geo, hex));
    const wool = layers[2], p = wool.attributes.position, c = wool.attributes.color;
    for (let i = 0; i < p.count; i++) {
      const grain = Math.sin(p.getX(i) * 1351 + p.getZ(i) * 1837) * Math.sin(p.getX(i) * 2189 - p.getY(i) * 1307);
      const shade = 1 + .035 * grain;
      c.setXYZ(i, c.getX(i) * shade, c.getY(i) * shade, c.getZ(i) * shade);
    }
    const base = mergeGeometries(layers, false);
    const put = (x, z, yaw, flip) => { const g = base.clone(); if (flip) { g.scale(1, 1, -1); const pa = g.attributes.position, ca = g.attributes.color; for (let i = 0; i < pa.count; i += 3) for (const att of [pa, ca]) { const x1 = att.getX(i + 1), y1 = att.getY(i + 1), z1 = att.getZ(i + 1); att.setXYZ(i + 1, att.getX(i + 2), att.getY(i + 2), att.getZ(i + 2)); att.setXYZ(i + 2, x1, y1, z1); } } /* a mirrored copy turns every triangle inside out: swap two corners of each */
      g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, .0088, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, 1))); return g; };
    const pairGeo = mergeGeometries([put(.72, .36, 1.75, false), put(.66, .58, 2.35, true)], false); pairGeo.computeVertexNormals();
    const slippers = new THREE.Mesh(pairGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 })); slippers.name = "sofa-rug-slippers"; slippers.castShadow = slippers.receiveShadow = true; root.add(slippers);
  }
  // Keep the two original cushion shells and anchors. Fit the filling in sofa
  // coordinates after the cloth is shaped so the low corner rests on the seat.
  const sofaCushions = [
    { file: "diamond-cushion-v1.glb", name: "sofa-cushion-diamond", position: [-.4, .62, -.11], rotation: [-.21, .20, -.11], scale: [.94, 1, .97] },
    { file: "lumbar-cushion-v1.glb", name: "sofa-cushion-lumbar", position: [.34, .55, -.11], rotation: [-.23, -.065, .05], scale: [.88, 1, 1] },
  ];
  const tailorCushion = (g, lumbar) => {
    const arm = sofaBody.getObjectByName("sofa-rounded-arm");
    const seat = sofaBody.getObjectByName("sofa-seat-cushion");
    const back = sofaBody.getObjectByName("sofa-back-cushion");
    const extent = (part, axis) => {
      part.geometry.computeBoundingBox();
      return part.geometry.boundingBox.max[axis];
    };
    const inner = Math.abs(arm.position.x) - extent(arm, "x");
    const seatY = seat.position.y + extent(seat, "y"), backZ = back.position.z + backThickness / 2;
    const side = Math.sign(g.position.x);
    g.updateWorldMatrix(true, true);
    g.traverse((o) => {
      if (!o.isMesh) return;
      const geometry = o.geometry, pos = geometry.attributes.position;
      const toCover = g.matrixWorld.clone().invert().multiply(o.matrixWorld);
      const toMesh = o.matrixWorld.clone().invert().multiply(sofa.matrixWorld);
      const p = new THREE.Vector3(), bounds = new THREE.Box3(), shaped = [];
      for (let i = 0; i < pos.count; i++) bounds.expandByPoint(p.fromBufferAttribute(pos, i).applyMatrix4(toCover));
      let widest = 0, lowest = Infinity, rear = Infinity;
      const colors = [], uv = [];
      for (let i = 0; i < pos.count; i++) {
        p.fromBufferAttribute(pos, i).applyMatrix4(toCover);
        const u = p.x / bounds.max.x, v = p.z / bounds.max.z, fill = p.y / bounds.max.y;
        const tip = (u * v) ** 2, edge = Math.max(Math.abs(u), Math.abs(v));
        const tuck = Math.exp(-(((Math.abs(u) - .60 - .23 * v) / .104) ** 2)) * v ** 4
          + Math.exp(-(((v + .27 * u + .05) / .135) ** 2)) * u ** 6;
        const hollow = Math.exp(-(((u + .07) / .34) ** 2 + ((v + .74) / .29) ** 2));
        p.x *= 1 + .12 * tip - .015 * tuck;
        p.z *= 1 + .15 * tip - .024 * tuck;
        p.z += .018 * hollow + .003 * Math.sin(u * 8 + side) * edge;
        p.y *= 1.43 - .20 * tip - .29 * tuck - .30 * hollow;
        p.y += .007 * Math.sin(7 * u + 3 * v) * edge ** 3;
        p.applyMatrix4(g.matrix);
        widest = Math.max(widest, side * p.x);
        lowest = Math.min(lowest, p.y);
        rear = Math.min(rear, p.z - (p.y - back.position.y) * Math.tan(back.rotation.x));
        shaped.push(p.clone());
        uv.push(.5 + .5 * u, .5 - .5 * v);
        const shade = (1 - .35 * hollow - .43 * tuck) * (.62 + .38 * ease(Math.abs(fill), 0, .45));
        colors.push(shade, shade, shade);
      }
      const compression = .011, shiftY = seatY - compression - lowest;
      for (const [i, point] of shaped.entries()) {
        point.x += side * (inner - .012 - widest);
        point.y += shiftY;
        point.z += backZ - rear + shiftY * Math.tan(back.rotation.x) - .005;
        const lift = Math.max(0, point.y - seatY + compression);
        point.y -= .018 * Math.sin(Math.min(1, lift / .08) * Math.PI);
        const shadow = .48 + .52 * ease(point.y - seatY, 0, .076);
        for (let k = 0; k < 3; k++) colors[i * 3 + k] *= shadow;
        point.applyMatrix4(toMesh);
        pos.setXYZ(i, point.x, point.y, point.z);
      }
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      pos.needsUpdate = true;
      geometry.computeVertexNormals(); geometry.computeBoundingBox(); geometry.computeBoundingSphere();
      o.material.vertexColors = true;
      o.material.color.set(lumbar ? "#e2d6c0" : "#ffffff");
      // The source has no UVs. Weave the coloured yarn in cover coordinates,
      // before the cloth settles, so the pattern follows the compressed corners.
      o.material.map = canvasTex(384, lumbar ? 192 : 384, (ctx, w, h) => {
        ctx.fillStyle = lumbar ? "#fffdf6" : "#4a6572"; ctx.fillRect(0, 0, w, h);
        if (lumbar) {
          for (const x of [54, w - 54]) {
            ctx.fillStyle = "#b88058"; ctx.fillRect(x - 5, 0, 10, h);
            for (const offset of [-12, 11]) {
              ctx.fillStyle = "#906c55"; ctx.fillRect(x + offset, 0, 1.5, h);
            }
            ctx.fillStyle = "#edd3ad";
            for (let y = 0; y < h; y += 6) ctx.fillRect(x - 4, y, 8, 2);
          }
        } else {
          // A stepped kilim repeat in ochre and unbleached cotton.
          for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
            const a = Math.abs(x % 192 - 96), b = Math.abs(y % 192 - 96);
            const d = Math.min(a + b, 192 - a - b);
            const yarn = d < 12 ? "#dba66e" : d < 24 ? "#aa6244" : d === 36 || d === 60 ? "#d5bd99"
              : d >= 44 && d <= 52 ? "#dfcda9" : d === 76 ? "#738480" : null;
            if (yarn) { ctx.fillStyle = yarn; ctx.fillRect(x, y, 4, 4); }
          }
        }
        for (let y = 0; y < h; y += 2) {
          ctx.fillStyle = y % 6 ? "#34292425" : "#fff7e845"; ctx.fillRect(0, y, w, 1);
        }
      });
      o.material.needsUpdate = true;
    });
  };
  for (const { file, name, position, rotation, scale } of sofaCushions) {
    loadGlb(new URL(`./models/${file}`, import.meta.url).href, { anchor: "center", roughness: 1, weave: true }).then((g) => {
      g.name = name;
      g.position.set(...position); g.rotation.set(Math.PI / 2 + rotation[0], rotation[1], rotation[2]); g.scale.set(...scale); sofa.add(g);
      tailorCushion(g, name.endsWith("lumbar"));
      redraw();
    }).catch(() => {});
  }
  // Round coffee table (72 cm, 38 cm high): a travertine top on a dark metal ring base (Codex's D2 reference), plus a small side table.
  const travertine = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#cdbc9c"; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(${150 + (i % 5) * 8}, ${128 + (i % 4) * 8}, ${100 + (i % 3) * 8}, ${.1 + (i % 4) * .04})`; ctx.fillRect((i * 71) % w, (i * 29) % h, 40 + (i * 37) % 160, 1.5 + (i % 3)); } // layered bands
    for (let i = 0; i < 70; i++) { ctx.fillStyle = "rgba(90,70,50,.35)"; ctx.beginPath(); ctx.ellipse((i * 53) % w, (i * 97) % h, 1 + (i % 3), .8, 0, 0, 7); ctx.fill(); } // small pores
  }), roughness: .5 });
  const bronze = new THREE.MeshStandardMaterial({ color: "#2f2b27", roughness: .42, metalness: .55 });
  const darkOak = woodMat("#7a5a40", { rough: .55, tint: "#8e6f55" });
  // A low stone pedestal table in front of the sofa, the same one Room 04's lounge has (Paul 2026-11-28): an oak base disc, a stone column and a 56 cm stone top, 43.5 cm high, 30 cm from the sofa's seat front.
  // It is small on purpose: the middle of the room still breathes (it stands 0.7 m clear of the bed's foot and 1.1 m clear of the TV rug's far edge).
  const stoneTable = new THREE.Group(); stoneTable.name = "sofa-stone-table"; root.add(stoneTable);
  { const T = hold(stoneTable), tx0 = .30, tz0 = .92, top = .435;
    T(new THREE.CylinderGeometry(.17, .17, .022, 32), darkOak, "sofa-table-base", tx0, .011, tz0); // stands on the floor
    T(new THREE.CylinderGeometry(.05, .05, top - .03 + .01 - .022, 24), travertine, "sofa-table-column", tx0, .022 + (top - .03 + .01 - .022) / 2, tz0); // from the base disc up into the top (10 mm buried)
    T(new THREE.CylinderGeometry(.28, .28, .03, 40), travertine, "sofa-table-top", tx0, top - .015, tz0); // top face at 43.5 cm
    // Champagne-brass upper-edge inlay & column base collar + afternoon-tea plate (toasted Brooklyn sesame bagel + chocolate-chip cookie).
    {
      const brassTrim = new THREE.MeshStandardMaterial({ color: "#d8b46e", roughness: .32, metalness: .72, emissive: "#4d3812", emissiveIntensity: .35 });
      const rim = T(new THREE.TorusGeometry(.2805, .0030, 6, 40), brassTrim, "sofa-table-brass-rim", tx0, top - .004, tz0); rim.rotation.x = Math.PI / 2;
      const collar = T(new THREE.TorusGeometry(.053, .0034, 6, 24), brassTrim, "sofa-table-brass-collar", tx0, .024, tz0); collar.rotation.x = Math.PI / 2;
      const px = tx0 - .11, pz = tz0 - .095, snackParts = [];
      const addS = (g, hex) => {
        const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute("uv");
        const col = new THREE.Color(hex), n = q.attributes.position.count, arr = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
        q.setAttribute("color", new THREE.BufferAttribute(arr, 3));
        snackParts.push(q.translate(px, top, pz));
      };
      const platePts = [[0, .001], [.042, .001], [.046, 0], [.050, .003], [.066, .010], [.068, .012], [.065, .0125], [.048, .006], [.040, .005], [0, .005]].map(([r, y]) => new THREE.Vector2(r, y));
      addS(new THREE.LatheGeometry(platePts, 20), "#f3ece0");
      addS(new THREE.TorusGeometry(.066, .0012, 4, 24).rotateX(Math.PI / 2).translate(0, .012, 0), "#d8b46e"); // hairline gold rim
      // Toasted Brooklyn sesame bagel half with cream cheese schmear
      addS(new THREE.TorusGeometry(.023, .0115, 10, 18).rotateX(Math.PI / 2).scale(1, .72, 1).translate(-.015, .014, -.008), "#c57d38");
      addS(new THREE.TorusGeometry(.022, .0092, 8, 16).rotateX(Math.PI / 2).scale(1, .35, 1).translate(-.015, .021, -.008), "#f8f2e4"); // cream cheese
      for (let k = 0; k < 7; k++) { const a = k * .9; addS(new THREE.SphereGeometry(.0016, 4, 3).translate(-.015 + Math.cos(a) * .023, .0225, -.008 + Math.sin(a) * .023), "#e8d2a2"); }
      // Warm chocolate-chip cookie beside the bagel
      addS(new THREE.CylinderGeometry(.022, .023, .007, 14).translate(.024, .0095, .014), "#c98b49");
      for (const [cx2, cz2] of [[-.007, -.005], [.008, -.006], [0, .002], [-.005, .010], [.009, .008]]) {
        addS(new THREE.SphereGeometry(.0028, 5, 4).scale(1, .6, 1).translate(.024 + cx2, .0135, .014 + cz2), "#3a2114");
      }
      const snackMesh = new THREE.Mesh(mergeVertices(mergeGeometries(snackParts, false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }));
      snackMesh.name = "sofa-table-pastry-plate"; snackMesh.castShadow = false; snackMesh.receiveShadow = true; stoneTable.add(snackMesh);
      snackParts.forEach((g) => g.dispose());
    }
    // Two hardbacks, built the way a book is: two boards, a spine and a paper block inset from the edges (the way Room 04's window-sill books are), in a dusty teal and a rust, with a gold title bar and no text.
    const hardback = (name, w, h, d, cover, x, z, yaw, y0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y0, z); g.rotation.y = yaw; stoneTable.add(g);
      const board = new THREE.MeshStandardMaterial({ color: cover, roughness: .78 }), paper = new THREE.MeshStandardMaterial({ color: "#efe8d6", roughness: .95 }), gilt = new THREE.MeshStandardMaterial({ color: "#e2bd74", roughness: .35, metalness: .7, emissive: "#4d3812", emissiveIntensity: .5 });
      const H = hold(g); H(softBox(w, .004, d, .008), board, name + "-lower-board", 0, .002, 0); H(softBox(w, .004, d, .008), board, name + "-upper-board", 0, h - .002, 0);
      H(box(.006, h, d - .004), board, name + "-spine", -w / 2 + .003, h / 2, 0); H(box(w - .012, h - .008, d - .01), paper, name + "-pages", .0035, h / 2, 0); // the paper block stands in from the edges, so the boards overhang it
      H(box(.05, .0012, .012), gilt, name + "-title-bar", .012, h + .0006, -d * .22); return g; };
    hardback("sofa-table-book-a", .17, .03, .23, "#4f6f73", tx0 - .05, tz0 + .06, .28, top);
    hardback("sofa-table-book-b", .15, .024, .2, "#b0603f", tx0 - .045, tz0 + .055, -.22, top + .03);
    { // a pen lying on the upper book: a dark lacquer body, a steel cap with a gold ring and clip and a steel point, 15 cm long (the window-seat pen of Room 04, copied)
      const pen = new THREE.Group(); pen.name = "sofa-table-pen"; const lacquer = new THREE.MeshStandardMaterial({ color: "#1d1f24", roughness: .3 }), steel = new THREE.MeshStandardMaterial({ color: "#b9bec4", roughness: .3, metalness: .8 }), gold = new THREE.MeshStandardMaterial({ color: "#e2bd74", roughness: .3, metalness: .7, emissive: "#4d3812", emissiveIntensity: .5 });
      const P = hold(pen); P(new THREE.CylinderGeometry(.0046, .004, .092, 12), lacquer, "pen-body", 0, -.014, 0); P(new THREE.CylinderGeometry(.0052, .0052, .045, 12), steel, "pen-cap", 0, .0545, 0);
      P(new THREE.TorusGeometry(.00525, .0007, 4, 12), gold, "pen-ring", 0, .034, 0).rotation.x = Math.PI / 2; P(new THREE.ConeGeometry(.0038, .018, 12), steel, "pen-point", 0, -.069, 0).rotation.x = Math.PI; P(box(.0016, .03, .001), gold, "pen-clip", 0, .052, .0056);
      pen.rotation.z = Math.PI / 2; pen.rotation.y = .5; pen.position.set(tx0 - .03, top + .03 + .024 + .0054, tz0 + .06); stoneTable.add(pen); }
    { // the glazed brick-red mug of Rooms 03 and 04 (no emblem): a hollow lathe body with a rolled rim, a half-loop handle with cap spheres, black coffee 15 mm under the rim and thin gold rim and foot rings
      const mug = new THREE.Group(); mug.name = "sofa-table-mug"; mug.position.set(tx0 + .1, top, tz0 - .09); stoneTable.add(mug); const M = hold(mug), yaw = -.62;
      const glaze = new THREE.MeshStandardMaterial({ color: 0xb0533c, roughness: .3 }), coffee = new THREE.MeshStandardMaterial({ name: "Dark coffee surface", color: 0x3b2418, roughness: .35 }), gold = new THREE.MeshStandardMaterial({ color: 0xe2bd74, roughness: .3, metalness: .7, emissive: 0x4d3812, emissiveIntensity: .5 });
      const profile = [[0, 0], [.0330, 0], [.0375, .0035], [.0400, .008], [.0400, .0900], [.0392, .0944], [.0376, .0952], [.0356, .0948], [.0342, .0900], [.0342, .0140], [.0320, .0110], [0, .0110]].map(([r, h]) => new THREE.Vector2(r, h));
      M(new THREE.LatheGeometry(profile, 48), glaze, "mug-body", 0, 0, 0); M(new THREE.CircleGeometry(.0338, 28).rotateX(-Math.PI / 2), coffee, "mug-coffee", 0, .080, 0);
      const dirX = Math.cos(yaw), dirZ = -Math.sin(yaw), loop = .0365, tube = .0052;
      M(new THREE.TorusGeometry(.0255, tube, 12, 32, Math.PI).rotateZ(-Math.PI / 2).rotateY(yaw), glaze, "mug-handle", dirX * loop, .051, dirZ * loop);
      for (const side of [-1, 1]) M(new THREE.SphereGeometry(tube, 10, 8), glaze, "mug-handle-cap", dirX * loop, .051 + side * .0255, dirZ * loop);
      M(new THREE.TorusGeometry(.0374, .0016, 8, 56).rotateX(Math.PI / 2), gold, "mug-rim", 0, .0948, 0); M(new THREE.TorusGeometry(.0403, .0011, 8, 56).rotateX(Math.PI / 2), gold, "mug-foot-ring", 0, .016, 0);
    }
  }
  const ringTable = (g, name, r, topY, topR, topH, topMat) => {
    const h = hold(g);
    h(new THREE.CylinderGeometry(topR, topR, topH, 36), topMat, name + "-top", 0, topY, 0);
    for (const y of [.017, topY - topH / 2 - .02]) h(new THREE.TorusGeometry(r, .012, 6, 36), bronze, name + "-ring", 0, y, 0).rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; h(box(.028, topY - topH / 2 - .02, .02), bronze, name + "-post", Math.cos(a) * r, (topY - topH / 2 - .02) / 2, Math.sin(a) * r).rotation.y = -a + Math.PI / 2; }
    return h;
  };
  // The coffee table is gone (Paul: the middle of the room should breathe). The game pad lies on the TV unit and Codex's mug stands on the bedside table.
  const padG = new THREE.Group(); padG.name = "game-pad-group"; root.add(padG); // moved onto the TV unit below
  const cp = hold(padG);
  const steamPhase = { value: 0 };
  let mugSteam = null;
  // The mug on the sofa table wears the same single wisp as the bedside mug (it used to be a row of bright puffs).
  const tableSteam = bedsideWisp(root.getObjectByName("sofa-table-mug"), steamPhase);
  if (tableSteam) { tableSteam.name = "sofa-table-steam"; root.add(tableSteam); }
  loadGlb(new URL("./models/mug-v1.glb", import.meta.url).href, { height: .095, roughness: .4 }).then((g) => {
    g.name = "bedside-mug"; g.position.set(tx + .09, .5, tz + .1); g.rotation.y = -.7; root.add(g);
    finishMoonCup(g);
    mugSteam = bedsideWisp(g, steamPhase);
    if (mugSteam) root.add(mugSteam);
    redraw();
  }).catch(() => {});
  const tv = new THREE.Group(); tv.name = "tv-unit"; tv.position.set(-HW + .2, 0, .95); tv.rotation.y = Math.PI / 2; root.add(tv); // front looks east
  const tp = hold(tv);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tp(box(.04, .15, .04), oak, "tv-console-leg", dx * .56, .075, dz * .15);
  // Cabinet shell: top (45 cm), bottom, two sides, a back, a divider. The left bay has a door; the right bay is open and holds a game console.
  tp(rb(1.2, .03, .36), oak, "tv-console", 0, .435, 0);
  tp(box(1.15, .02, .34), oak, "tv-console-bottom", 0, .16, 0);
  for (const sx of [-1, 1]) tp(box(.025, .3, .36), oak, "tv-console-side", sx * .5875, .3, 0);
  tp(box(1.15, .27, .012), oak, "tv-console-back", 0, .3, -.174);
  tp(box(.02, .27, .34), oak, "tv-console-divider", 0, .3, 0);
  tp(box(.55, .24, .01), deskMat, "tv-console-door", -.295, .3, .185);
  // A slim black game console of the PS4 kind (275 x 300 x 53 mm): a matte slab with a glossy top plate and a thin blue light bar.
  // No logos or marks. It lies on the open bay's floor with its front facing the room; a white pad rests on top of it.
  const consoleBody = new THREE.MeshStandardMaterial({ color: "#2b2d33", roughness: .45, metalness: .25 });
  const consoleTop = new THREE.MeshStandardMaterial({ color: "#0d0e11", roughness: .18, metalness: .35 });
  tp(rb(.275, .053, .3), consoleBody, "game-console", .295, .17 + .0265, -.02);
  tp(rb(.265, .004, .29), consoleTop, "game-console-top", .295, .17 + .053 + .002, -.02);
  tp(box(.1, .003, .002), new THREE.MeshStandardMaterial({ color: "#4aa8ff", emissive: "#4aa8ff", emissiveIntensity: 1.4 }), "game-console-light", .295, .17 + .053 + .0045, .125);
  // Upgraded DualSense-inspired two-tone Hero Pad + 2nd Obsidian Pad on a slim charging dock, plus physical console game cases in the open bay and a compact soundbar below the bezel.
  {
    const tvC = (hex) => new THREE.Color(hex), tvParts = [];
    const tvTone = (g, hex) => {
      const q = g.index ? g.toNonIndexed() : g.clone(), P = q.attributes.position, a = new Float32Array(P.count * 3), c = tvC(hex);
      if (q.attributes.uv) q.deleteAttribute("uv");
      if (!q.attributes.normal) q.computeVertexNormals();
      for (let i = 0; i < P.count; i++) c.toArray(a, i * 3);
      q.setAttribute("color", new THREE.BufferAttribute(a, 3));
      return q;
    };
    const buildDualSenseParts = (upperHex, lowerHex, stickHex, trimHex) => {
      const out = [];
      const addPart = (g, hex) => out.push(tvTone(g, hex));
      // Lower graphite chassis + upper sculpted chalk/slate faceplate
      addPart(rb(.144, .016, .086, .005).translate(0, .009, 0), lowerHex);
      addPart(rb(.140, .010, .082, .004).translate(0, .0195, .001), upperHex);
      // Angled ergonomic left/right grips (two-tone lower + upper contour)
      for (const sx of [-1, 1]) {
        addPart(rb(.038, .018, .072, .005).rotateY(-sx * .24).translate(sx * .053, .010, .030), lowerHex);
        addPart(rb(.034, .009, .064, .004).rotateY(-sx * .24).translate(sx * .053, .018, .028), upperHex);
        // Shoulder triggers L1/R1
        addPart(rb(.032, .009, .012, .002).translate(sx * .045, .019, -.042), lowerHex);
        // Analog sticks
        addPart(new THREE.CylinderGeometry(.0135, .0145, .005, 16).translate(sx * .026, .0255, .018), trimHex);
        addPart(new THREE.CylinderGeometry(.0105, .010, .010, 16).translate(sx * .026, .032, .018), stickHex);
        addPart(new THREE.TorusGeometry(.009, .0018, 6, 16).rotateX(Math.PI / 2).translate(sx * .026, .037, .018), lowerHex);
      }
      // Touchpad slab in center top
      addPart(rb(.048, .004, .028, .002).translate(0, .025, -.020), lowerHex);
      // D-pad & 4 colour action buttons
      addPart(box(.026, .0045, .0085).translate(-.046, .026, -.011), trimHex);
      addPart(box(.0085, .0045, .026).translate(-.046, .026, -.011), trimHex);
      for (const [dx, dz, col] of [[0, -.0125, "#d66842"], [.0125, 0, "#5eb48e"], [0, .0125, "#5c94d8"], [-.0125, 0, "#ebe4d6"]]) {
        addPart(new THREE.CylinderGeometry(.0062, .0065, .0045, 14).translate(.046 + dx, .026, -.011 + dz), col);
      }
      return out;
    };

    // 1) Foreground Chalk-White Hero Pad (`game-pad` kept as mesh name for tvCorner() QA check; wholly in front of tv-panel and inside console bevel)
    tv.add(padG); padG.position.set(.322, .45, .095); padG.rotation.y = .16;
    const heroParts = buildDualSenseParts("#f1ede3", "#1e2128", "#2d3038", "#505560");
    const heroMesh = new THREE.Mesh(mergeVertices(mergeGeometries(heroParts, false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .06 }));
    heroMesh.name = "game-pad"; heroMesh.castShadow = heroMesh.receiveShadow = true; padG.add(heroMesh);
    heroParts.forEach((g) => g.dispose());
    // DualSense touchpad LED accent strips (kept as `"game-pad-light"` so applyTv boosts it)
    const padLightMat = new THREE.MeshStandardMaterial({ color: "#52c4ff", emissive: "#52c4ff", emissiveIntensity: 1.4 });
    const lightBars = mergeGeometries([
      box(.0022, .0028, .026).translate(-.0255, .0258, -.020),
      box(.0022, .0028, .026).translate(.0255, .0258, -.020),
      box(.052, .0025, .0028).translate(0, .0252, -.045),
    ], false);
    const padLight = new THREE.Mesh(lightBars, padLightMat); padLight.name = "game-pad-light"; padG.add(padLight);

    // 2) Second Player Slate-Mist & Obsidian Pad on Dual Charging Dock behind-right of hero pad (clear of TV panel x<=0.475 and cabinet edge x=0.58)
    const dockParts = [];
    const dockC = (g, hex) => dockParts.push(tvTone(g, hex));
    dockC(rb(.094, .016, .064, .004).translate(0, .008, 0), "#191b20"); // charging cradle base
    dockC(box(.078, .004, .042).translate(0, .017, -.004), "#2b2f38");
    const pad2Raw = buildDualSenseParts("#a6b4c8", "#171a22", "#2c313c", "#4d5564");
    for (const pg of pad2Raw) {
      pg.rotateX(.78).translate(0, .046, .006);
      dockParts.push(pg);
    }
    const dockMesh = new THREE.Mesh(mergeVertices(mergeGeometries(dockParts, false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .44, metalness: .12 }));
    dockMesh.name = "game-pad-dock"; dockMesh.position.set(.512, .45, .082); dockMesh.rotation.y = -.12;
    dockMesh.castShadow = dockMesh.receiveShadow = true; tv.add(dockMesh);
    dockParts.forEach((g) => g.dispose());
    const dockLedGeo = mergeGeometries([
      box(.066, .0025, .003).translate(0, .010, .030),
      box(.048, .0025, .003).rotateX(.78).translate(0, .054, .022),
    ], false);
    const dockLed = new THREE.Mesh(dockLedGeo, padLightMat);
    dockLed.name = "game-pad-dock-light"; dockLed.position.set(.512, .45, .082);
    dockLed.rotation.y = -.12; tv.add(dockLed);

    // 3) Six Physical Console Game Disc Cases standing beside the PS4-style console inside the open lower-right bay
    const caseParts = [];
    const spineCols = ["#c43e31", "#2c827d", "#d8922b", "#4e3c8a", "#327a57", "#3a4c64"];
    const spineDz = [0, .009, -.002, .004, -.003, .002];
    const spineYaw = [-.02, .04, 0, -.03, .02, 0];
    for (let i = 0; i < 6; i++) {
      const lean = i === 5 ? .15 : 0;
      const cx = i === 5 ? .115 : .022 + i * .0158;
      const caseAt = (g, hex) => caseParts.push(tvTone(g.rotateY(spineYaw[i]).rotateZ(lean).translate(cx, .17, .015 + spineDz[i]), hex));
      caseAt(box(.0135, .172, .134).translate(0, .086, 0), "#1b2230"); // dark outer shell
      caseAt(box(.0142, .022, .135).translate(0, .161, 0), "#1862d8"); // iconic PS-blue upper header band
      caseAt(box(.0140, .148, .003).translate(0, .075, .0665), spineCols[i]); // coloured game spine facing the room
      caseAt(box(.008, .018, .0036).translate(0, .125, .0668), "#ebe6da"); // subtle spine graphic accent
    }
    const casesMesh = new THREE.Mesh(mergeVertices(mergeGeometries(caseParts, false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .08 }));
    casesMesh.name = "tv-bay-game-cases"; casesMesh.castShadow = casesMesh.receiveShadow = true; tv.add(casesMesh);
    caseParts.forEach((g) => g.dispose());

    // 4) Compact Matte-Charcoal Soundbar centred in front of the TV stand (clear below bezel bottom at 49 cm and 2.5 cm behind NYC cab)
    const sbParts = [];
    const sbC = (g, hex) => sbParts.push(tvTone(g, hex));
    sbC(rb(.30, .024, .046, .004).translate(0, .012, 0), "#1d1f24");
    sbC(box(.27, .017, .004).translate(0, .012, .022), "#111216"); // recessed micro acoustic grille face
    for (const sx of [-1, 1]) sbC(box(.004, .020, .042).translate(sx * .149, .012, 0), "#6b7078"); // brushed end trims
    const sbMesh = new THREE.Mesh(mergeVertices(mergeGeometries(sbParts, false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .22 }));
    sbMesh.name = "tv-soundbar"; sbMesh.position.set(0, .462, .056); sbMesh.castShadow = sbMesh.receiveShadow = true; tv.add(sbMesh);
    sbParts.forEach((g) => g.dispose());
    const sbLed = new THREE.Mesh(box(.014, .002, .002), new THREE.MeshStandardMaterial({ color: "#8bd0ff", emissive: "#8bd0ff", emissiveIntensity: 1.1 }));
    sbLed.name = "tv-soundbar-led"; sbLed.position.set(0, .474, .0805); tv.add(sbLed);
  }
  // Codex's painted top of the console (a thin diagonal seam and a blue edge line) and of the pad, laid as flat skins on the 3D shapes
  const skin = (w, d, y, x, z, rotZ, file, name, bodyToHide, parent = tv) => {
    const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .05, toneMapped: false });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.name = name; m.rotation.set(-Math.PI / 2, 0, rotZ); m.position.set(x, y, z); m.visible = false; parent.add(m);
    art(file, { apply: (t) => { mat.map = t; mat.needsUpdate = true; m.visible = true; if (bodyToHide) bodyToHide.visible = false; mat.color.setScalar(.8); redraw(); } });
    return m;
  };
  skin(.265, .29, .17 + .053 + .0042, .295, -.02, 0, "room02-console-top-v1.webp", "game-console-skin", null);
  tp(box(.5, .006, .02), new THREE.MeshStandardMaterial({ color: "#fff1d6", emissive: "#ffd9a0", emissiveIntensity: 1.1 }), "tv-bay-led", .295, .418, .15); // a warm strip under the top, so the console stands out of the dark bay
  // Paul 2026-12-14: the left half of the TV unit's top was bare, so a small pot plant and two textless books stand left of the TV foot (which spans x -0.15 to 0.15).
  // Paul 2026-12-23 (finer): the books were two solid blocks and the plant twelve green cones. Now two cloth hardbacks, with boards that overhang a page block, a rounded spine with its hinge grooves, a gilt
  // sun and rules and a ribbon; and a snake plant with folded, slightly twisting blades, pale margins and darker bands, in an oatmeal stoneware pot with a raw-clay foot, a saucer and pebbles on the soil.
  // Each group is still ONE vertex-coloured mesh; the pot and the lower book stand on the unit's top face at 45 cm.
  { const TOP = .45, px = -.455, pz = .115, C = (hex) => new THREE.Color(hex);
    const tone = (g, colorAt) => { // to the plain form the merges need: no uv, no index, a colour per vertex (a fixed colour, or a function of the position)
      const q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, a = new Float32Array(P.count * 3), fixed = colorAt.isColor ? colorAt : null; q.deleteAttribute("uv");
      for (let i = 0; i < P.count; i++) (fixed || colorAt(P.getX(i), P.getY(i), P.getZ(i))).toArray(a, i * 3);
      q.setAttribute("color", new THREE.BufferAttribute(a, 3)); return q; };
    const parts = [], at = (g) => g.translate(px, TOP, pz);
    // the pot: raw clay below a clean glaze line, a slightly darker lip, on a shallow saucer
    const V = (l) => l.map(([r, h]) => new THREE.Vector2(r, h)), wall = new THREE.SplineCurve(V([[.036, .008], [.045, .016], [.050, .040], [.053, .070], [.0545, .092]])).getPoints(14);
    parts.push(tone(at(new THREE.LatheGeometry(V([[0, 0], [.050, 0], [.0585, .004], [.0605, .010], [.0585, .0105], [.050, .0065], [0, .006]]), 44)), C("#b98d66")));
    const LINE = .028, cut = wall.findIndex((q) => q.y > LINE), q0 = wall[cut - 1], q1 = wall[cut], edgeR = q0.x + (q1.x - q0.x) * (LINE - q0.y) / (q1.y - q0.y);
    parts.push(tone(at(new THREE.LatheGeometry([new THREE.Vector2(0, .006), ...wall.slice(0, cut), new THREE.Vector2(edgeR, LINE)], 44)), C("#b58560")));
    parts.push(tone(at(new THREE.LatheGeometry([new THREE.Vector2(edgeR, LINE), new THREE.Vector2(edgeR + .0009, LINE + .0006), ...wall.slice(cut).map((q) => new THREE.Vector2(q.x + .0009, q.y))], 44)), C("#e7dccb")));
    parts.push(tone(at(new THREE.LatheGeometry(V([[.0554, .092], [.0554, .0962], [.0538, .0985], [.0512, .0985], [.0496, .0965], [.0490, .080]]), 44)), C("#d6c6ad")));
    parts.push(tone(at(new THREE.CircleGeometry(.0494, 30).rotateX(-Math.PI / 2).translate(0, .086, 0)), C("#3b2c20")));
    for (let i = 0; i < 20; i++) { const a = i * 2.399, r = .014 + .030 * Math.sqrt((i + .5) / 20), k = .0034 + ((i * 7) % 5) * .0007; parts.push(tone(at(new THREE.IcosahedronGeometry(k, 1).scale(1.25, .7, 1).rotateY(a * 1.7).translate(Math.cos(a) * r, .0872 + k * .2, Math.sin(a) * r)), C(["#d8cdbb", "#b9ab97", "#a08f7a", "#c9b9a2"][i % 4]))); }
    // the blades: seven points across, folded along the middle, widest a third of the way up, twisting and leaning a little. The TV panel is 9.75 cm behind the pot's centre, so blades that lean back lean less.
    const deep = C("#2f5637"), mid = C("#5c8557"), margin = C("#c8c37e"), baseC = C("#93a06a");
    for (let i = 0; i < 11; i++) {
      const a = i * 2.399 + .5, H = [.262, .205, .236, .172, .224, .150, .246, .186, .134, .212, .160][i], wide = .0125 + H * .034, back = Math.max(0, -Math.sin(a)), lean = (.018 + ((i * 5) % 7) * .0062) * (1 - .45 * back), rad = .007 + (i % 5) * .0042, spin = a + 1.2 + ((i * 3) % 5) * .35, tw = (i % 2 ? 1 : -1) * (.35 + (i % 3) * .22);
      const R = 16, across = [-1, -.8, -.42, 0, .42, .8, 1], pos = [], col = [], idx = [];
      for (let j = 0; j <= R; j++) { const t = j / R, w = wide * Math.pow(Math.sin(Math.PI * Math.min(1, .20 + .80 * t)), .62) * (t > .93 ? Math.sqrt(Math.max(0, (1 - t) / .07)) : 1), th = spin + tw * t, off = rad + lean * Math.pow(t, 1.7), sway = .004 * Math.sin(t * 4 + i);
        for (const q of across) { const fold = .42 * Math.abs(q) * w * (1 - .4 * t), lx = q * w, x = Math.cos(a) * off + Math.cos(th) * lx - Math.sin(th) * (fold + sway), z = Math.sin(a) * off + Math.sin(th) * lx + Math.cos(th) * (fold + sway);
          pos.push(px + x, TOP + .084 + t * H - .06 * w * Math.abs(q), pz + z);
          const band = .5 + .5 * Math.sin(t * H * 190 + Math.sin(q * 6 + i) * 1.5 + 1.1 * Math.sin(t * 23 + i * 2)), c = deep.clone().lerp(mid, .15 + .75 * band).lerp(baseC, .55 * Math.exp(-t / .07)); if (Math.abs(q) > .9) c.lerp(margin, .85); else if (Math.abs(q) > .7) c.lerp(margin, .12);
          c.multiplyScalar((q === 0 ? .86 : 1) * (.72 + .28 * Math.min(1, t * 3.4))); col.push(c.r, c.g, c.b); } }
      for (let j = 0; j < R; j++) for (let k = 0; k < 6; k++) { const n = j * 7 + k; idx.push(n, n + 7, n + 1, n + 1, n + 7, n + 8); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); parts.push(g.toNonIndexed());
    }
    const plant = new THREE.Mesh(mergeVertices(mergeGeometries(parts, false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: THREE.DoubleSide }));
    plant.name = "tv-unit-plant"; plant.castShadow = true; plant.receiveShadow = true; tv.add(plant);
    // a cloth hardback lying flat, its spine towards +z: L long (x), D deep (z), T thick
    const hardback = (L, D, T, cloth, dark, ribbon) => { const q = [], B = .0028, gold = C("#d9b266"), add = (g, c) => q.push(tone(g, c));
      for (const y of [B / 2, T - B / 2]) add(softBox(L, B, D - .008, .0025).translate(0, y, -.004), C(cloth));
      const spine = new THREE.CylinderGeometry(T / 2, T / 2, L, 18, 1, true, 0, Math.PI).rotateZ(Math.PI / 2); // a half round along x ...
      spine.computeBoundingBox(); if (spine.boundingBox.max.z < 1e-4) spine.rotateX(Math.PI); if (spine.boundingBox.max.y - spine.boundingBox.min.y < T * .9) spine.rotateX(-Math.PI / 2); spine.computeBoundingBox(); if (spine.boundingBox.max.z < 1e-4) spine.rotateY(Math.PI);
      add(spine.scale(1, 1, .42).translate(0, T / 2, D / 2 - .0085), C(cloth));
      for (const y of [.0002, T - .0002]) add(new THREE.BoxGeometry(L - .001, .0007, .0022).translate(0, y, D / 2 - .0125), C(dark)); // the hinge grooves
      // the pages: thin leaves in slightly different creams, a touch uneven at the edges, 3 mm in from the boards
      const N = Math.round((T - 2 * B) / .0016); for (let i = 0; i < N; i++) { const j = Math.sin(i * 12.9898) * 43758.5453 % 1, y = B + (i + .5) * (T - 2 * B) / N; add(new THREE.BoxGeometry(L - .0065 + j * .0008, (T - 2 * B) / N, D - .017 + j * .0008).translate(0, y, -.0055), C("#eee5d1").multiplyScalar(i % 2 ? 1 : .86 + .05 * j)); }
      // gilt on the upper board and the spine: a small sun over a horizon and two rules, no words
      const g1 = T + .0003; add(new THREE.RingGeometry(.0085, .0098, 28).rotateX(-Math.PI / 2).translate(0, g1, -.018), gold); add(new THREE.CircleGeometry(.0045, 20).rotateX(-Math.PI / 2).translate(0, g1, -.018), gold);
      for (const [w, z] of [[.046, .004], [.030, .009]]) add(new THREE.PlaneGeometry(w, .0012).rotateX(-Math.PI / 2).translate(0, g1, z), gold);
      for (const x of [-L * .36, L * .36]) add(new THREE.BoxGeometry(.0016, T * .62, .0006).translate(x, T / 2, D / 2 - .0085 + T * .205), gold);
      add(new THREE.BoxGeometry(L * .30, .0016, .0006).translate(0, T / 2, D / 2 - .0085 + T * .2095), gold);
      if (ribbon) { const strip = new THREE.PlaneGeometry(.005, .046, 1, 8), P = strip.attributes.position; for (let i = 0; i < P.count; i++) { const v = .5 - P.getY(i) / .046; P.setXYZ(i, L * .22 + P.getX(i) + .004 * v * v, T * .5 - Math.max(0, v - .3) * .017, -D / 2 + .004 - v * .026); } strip.computeVertexNormals(); add(strip, C(ribbon)); }
      return mergeGeometries(q, false); };
    const bx = -.285, bz = .108; // the pile keeps 3 cm from the TV panel
    const low = hardback(.205, .145, .029, "#b1603d", "#6f3520", null).rotateY(.07).translate(bx, TOP, bz), up = hardback(.178, .126, .023, "#33475f", "#1b2738", "#b1603d").rotateY(Math.PI - .17).translate(bx + .004, TOP + .029, bz - .002);
    const bookMesh = new THREE.Mesh(mergeVertices(mergeGeometries([low, up], false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, side: THREE.DoubleSide }));
    bookMesh.name = "tv-unit-books"; bookMesh.castShadow = true; bookMesh.receiveShadow = true; tv.add(bookMesh);
    // Mini NYC Yellow Cab collectible model on the TV console top (x = +0.175, z = +0.125, clear of TV foot, soundbar & game controller).
    {
      const cx = .175, cz = .125, cy = TOP, cyaw = -.22, cabParts = [];
      const addCab = (g, hex) => cabParts.push(tone(g.rotateY(cyaw).translate(cx, cy, cz), C(hex)));
      addCab(softBox(.092, .018, .038, .004).translate(0, .016, 0), "#f2b71e"); // lower taxi body
      addCab(softBox(.048, .015, .034, .004).translate(-.004, .031, 0), "#f2b71e"); // cabin roof
      addCab(new THREE.BoxGeometry(.044, .011, .0352).translate(-.004, .030, 0), "#25303d"); // side windows
      addCab(new THREE.BoxGeometry(.050, .010, .030).translate(-.004, .030, 0), "#2d3b4b"); // windshield & rear window
      addCab(new THREE.BoxGeometry(.010, .0065, .016).translate(-.003, .0415, 0), "#fff6db"); // iconic roof TAXI lightbox
      // Black-and-white checkered stripe along both doors
      for (const sz of [-.0193, .0193]) {
        for (let k = 0; k < 6; k++) addCab(new THREE.BoxGeometry(.008, .0042, .0008).translate(-.020 + k * .008, .017, sz), k % 2 === 0 ? "#181a1d" : "#faf7ef");
      }
      // Chrome bumpers, headlights & ruby taillights
      addCab(new THREE.BoxGeometry(.005, .005, .040).translate(.047, .010, 0), "#d0d4d8");
      addCab(new THREE.BoxGeometry(.005, .005, .040).translate(-.047, .010, 0), "#d0d4d8");
      for (const sz of [-.012, .012]) {
        addCab(new THREE.CylinderGeometry(.0032, .0032, .003, 8).rotateZ(Math.PI / 2).translate(.047, .018, sz), "#fff2c2");
        addCab(new THREE.BoxGeometry(.003, .004, .007).translate(-.047, .018, sz), "#c62828");
      }
      // Four tires with silver hubcaps seated cleanly on TOP (y = 0.45)
      for (const wx of [-.027, .027]) for (const wz of [-.0185, .0185]) {
        addCab(new THREE.CylinderGeometry(.0085, .0085, .006, 12).rotateX(Math.PI / 2).translate(wx, .0085, wz), "#1d1f22");
        addCab(new THREE.CylinderGeometry(.0042, .0042, .0066, 8).rotateX(Math.PI / 2).translate(wx, .0085, wz), "#c9cdd1");
      }
      const cabMesh = new THREE.Mesh(mergeVertices(mergeGeometries(cabParts, false), 1e-5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .12 }));
      cabMesh.name = "tv-unit-nyc-cab"; cabMesh.castShadow = true; cabMesh.receiveShadow = true; tv.add(cabMesh);
      cabParts.forEach((g) => g.dispose());
    } }
  tp(box(.3, .012, .2), blackMat, "tv-foot", 0, .456, 0);
  tp(rb(.95, .55, .035), blackMat, "tv-panel", 0, .75, 0); // 47 cm to 102 cm
  const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(.92, .52), tvScreen); screenFace.name = "tv-screen"; screenFace.position.set(0, .75, .0185); tv.add(screenFace);
  tp(box(.008, .0025, .002), new THREE.MeshStandardMaterial({ color: "#e04040", emissive: "#e04040", emissiveIntensity: .9 }), "tv-standby-led", .445, .480, .0185);
  const shelf = new THREE.Group(); shelf.name = "bookshelf"; shelf.position.set(-HW + .15, 0, 2.08); shelf.rotation.y = Math.PI / 2; root.add(shelf);
  const bp = hold(shelf);
  bp(box(.75, 1.8, .012), oak, "shelf-back", 0, .9, -.14);
  for (const sx of [-1, 1]) { const g = rb(.02, 1.8, .3), { position, uv } = g.attributes; // the grain runs up the whole side in one piece
    for (let i = 0; i < uv.count; i++) uv.setXY(i, .5 + position.getY(i) / 1.84, .3 + sx * .12 + position.getZ(i) * .8 + position.getX(i));
    bp(g, oak, "shelf-side", sx * .365, .9, 0); }
  const levels = [.02, .4, .78, 1.16, 1.54, 1.79];
  for (const y of levels) bp(rb(.75, .02, .3), oak, "shelf-board", 0, y, 0);
  const applyShelf = addShelfRows(shelf, levels, art);
  // Reuse the top row's 1420 x 440 artwork as a texture atlas. Each volume
  // stands on the board, with its original cloth spine facing into the room.
  const bookParts = [], ledge = levels[4] + .01;
  const oakPatch = [456, 62, 856, 244], paperPatch = [1020, 160, 1150, 320];
  function shelfBlock(x, bottom, front, w, h, depth, patch, tint = 0xffffff, stack = false) {
    const book = patch !== oakPatch && patch !== paperPatch;
    const g = new THREE.BoxGeometry(w, h, depth, book && !stack ? 6 : 1, book && stack ? 6 : 1);
    const { position, uv, normal } = g.attributes;
    const colors = [], color = new THREE.Color(tint);
    for (let i = 0; i < uv.count; i++) {
      const face = normal.getZ(i) > .5;
      const pages = book && (stack ? normal.getX(i) : normal.getY(i)) !== 0;
      const [left, top, right, base] = pages ? paperPatch : patch;
      const u = book && !stack && !face && !pages ? .04 + .18 * uv.getX(i) : uv.getX(i);
      const v = !face && stack && !pages ? .05 + .19 * uv.getY(i) : uv.getY(i);
      uv.setXY(i, (left + u * (right - left)) / 1420, 1 - (base + v * (top - base)) / 440);
      // Round the cloth across the spine, keeping the cover and page edges joined.
      const across = stack ? position.getY(i) / h : position.getX(i) / w;
      if (book && position.getZ(i) > 0) position.setZ(i, depth / 2 + .0025 * (1 - 4 * across * across));
      const shade = face ? (book ? 1 - 1.45 * across * across : 1) : pages ? .83 : .72;
      colors.push(color.r * shade, color.g * shade, color.b * shade);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    if (book) g.computeVertexNormals();
    bookParts.push(g.translate(x, bottom + h / 2, front - depth / 2));
  }
  // Recessed oak liner sits against the cabinet back, clear of the shelf above.
  shelfBlock(0, 0, -.132, .709, .229, .002, oakPatch, 0xc8ad91);
  let bookX = -.337;
  for (const [left, right, top, depth] of [[63, 114, 111, .156], [124, 171, 123, .142],
    [180, 227, 129, .149], [237, 278, 132, .151], [288, 328, 144, .14], [338, 373, 147, .146]]) {
    const w = (right - left + 5) / 1800;
    shelfBlock(bookX + w / 2, 0, depth - .096, w, (390 - top) / 1620, depth, [left, top, right, 387]);
    bookX += w + .0015;
  }
  shelfBlock(-.032, 0, .055, .196, .028, .141, [462, 347, 818, 387], 0xffffff, true);
  shelfBlock(-.039, .028, .048, .179, .027, .133, [480, 296, 802, 339], 0xffffff, true);

  // Walnut block frame with a recessed paper mount and a brass inner lip.
  const frameX = .194, frameFront = .073, frameHeight = .194, frameWidth = .164;
  shelfBlock(frameX, 0, frameFront - .008, frameWidth, frameHeight, .041, oakPatch, 0xb09079);
  shelfBlock(frameX, .009, frameFront - .005, .146, .176, .003, paperPatch);
  for (const sign of [-1, 1]) {
    shelfBlock(frameX + sign * .0775, 0, frameFront, .009, frameHeight, .008, oakPatch);
    shelfBlock(frameX, sign < 0 ? 0 : .185, frameFront, .146, .009, .008, oakPatch);
    shelfBlock(frameX + sign * .072, .009, frameFront - .003, .002, .176, .002, paperPatch, 0xc49a59);
    shelfBlock(frameX, sign < 0 ? .009 : .183, frameFront - .003, .142, .002, .002, paperPatch, 0xc49a59);
  }
  const boundBooks = bp(mergeGeometries(bookParts, false), new THREE.MeshStandardMaterial({ roughness: .77, vertexColors: true }), "shelf-books-4", 0, ledge, 0);
  art("room02-c5-top-shelf-v1.webp", { apply: (t) => {
    boundBooks.material.map = t; boundBooks.material.needsUpdate = true;
  } });
  const portrait = bp(new THREE.PlaneGeometry(.124, .155), new THREE.MeshStandardMaterial({ roughness: .57 }),
    "shelf-frame-photo", frameX, ledge + frameHeight / 2, frameFront - .0045);
  portrait.castShadow = false;
  art("room02-shelf-cat-v1.webp", { apply: (t) => {
    portrait.material.map = t; portrait.material.needsUpdate = true;
  } });

  const TOP = levels[levels.length - 1] + .01; // upper face of the top board
  bp(box(.36, .2, .26), new THREE.MeshStandardMaterial({ map: weaveTexture("#d9cfbd", "#a99a7f"), roughness: 1 }), "shelf-top-box", -.15, TOP + .1, 0);
  bp(box(.37, .02, .27), new THREE.MeshStandardMaterial({ color: "#cfc4b0", roughness: 1 }), "shelf-top-box-lid", -.15, TOP + .21, 0);
  // Three sneaker boxes stacked beside it (Paul: the plant on top looked like a cartoon): 33 x 12 x 20 cm, a lid line, a white side label; no logos
  for (const [y, col, ry] of [[.06, "#c4622d", .06], [.18, "#23252a", -.05], [.3, "#e9e4da", .1]]) {
    const bx = bp(box(.33, .12, .2), new THREE.MeshStandardMaterial({ color: col, roughness: .75 }), "shelf-top-shoebox", .22, TOP + y, 0); bx.rotation.y = ry;
    const lid = bp(box(.335, .034, .205), new THREE.MeshStandardMaterial({ color: col, roughness: .7 }), "shelf-top-shoebox-lid", .22, TOP + y + .043, 0); lid.rotation.y = ry;
    // Keep the paper flush with the box front even when the box is turned.
    const label = bp(box(.07, .045, .002), new THREE.MeshStandardMaterial({ color: col === "#e9e4da" ? "#2a2b2f" : "#f1eee7", roughness: .6 }), "shelf-top-shoebox-label", .08, -.005, .101);
    label.position.applyQuaternion(bx.quaternion).add(bx.position);
    label.quaternion.copy(bx.quaternion);
  }

  // ---------- vinyl corner under the window: record console, turntable, two small speakers ----------
  // Real sizes: console 100 x 40 x 50 cm (stays under the 90 cm sill), turntable 45 x 35 cm with a 30 cm record, speakers 16 x 25 x 18 cm.
  // Records stand in four open cubbies; the jackets have original geometric prints without text.
  const vin = new THREE.Group(); vin.name = "vinyl-corner"; vin.position.set(-.7, 0, -HD + .2); root.add(vin);
  const vp = hold(vin);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) vp(box(.035, .12, .035), blackMat, "vinyl-leg", dx * .47, .06, dz * .17);
  vp(rb(1.0, .025, .4), oak, "vinyl-top", 0, .4875, 0); // top face at 50 cm
  vp(rb(1.0, .025, .4), oak, "vinyl-bottom", 0, .1325, 0);
  for (const x of [-.4875, -.25, 0, .25, .4875]) vp(box(.025, .33, .4), oak, "vinyl-divider", x, .31, 0);
  vp(box(1.0, .33, .01), oak, "vinyl-back", 0, .31, -.195);
  // Records in four open cubbies. Each spine is a thin vertical face, so the whole collection is painted into one 1024 x 768 atlas (32 designs,
  // no text, no logos) and merged into a single mesh: one draw call instead of 32 separate meshes, and every spine now has bands, label marks and
  // a printed edge instead of one flat colour. The last record in each row still leans, as it did before.
  const SPINE_ATLAS = { cols: 32, cellW: 32, cellH: 512, jacket: 256 };
  const atlasW = SPINE_ATLAS.cols * SPINE_ATLAS.cellW, atlasH = SPINE_ATLAS.cellH + SPINE_ATLAS.jacket;
  const spineAtlas = canvasTex(atlasW, atlasH, (ctx) => {
    const h = SPINE_ATLAS.cellH;
    const palette = ["#20242c", "#d8c8a8", "#8c3b2e", "#2f3b52", "#c9a14e", "#e9e4da", "#3e5a48", "#b2566a", "#5b6b7c", "#6a4c6e", "#7a4a33", "#23303a"];
    for (let i = 0; i < SPINE_ATLAS.cols; i++) {
      const x = i * SPINE_ATLAS.cellW;
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillRect(x, 0, SPINE_ATLAS.cellW, h);
      // printed bands: a title block, a thin rule, and a small catalogue mark (no readable text at this scale)
      const light = ["#20242c", "#2f3b52", "#3e5a48", "#23303a", "#5b6b7c", "#6a4c6e"].includes(palette[i % palette.length]) ? "rgba(255,255,255,.72)" : "rgba(30,30,34,.62)";
      ctx.fillStyle = light;
      ctx.fillRect(x + 7, 72 + (i % 5) * 9, SPINE_ATLAS.cellW - 14, 5);
      ctx.fillRect(x + 9, 96 + (i % 5) * 9, SPINE_ATLAS.cellW - 18, 3);
      ctx.fillRect(x + 7, 128 + (i % 4) * 7, SPINE_ATLAS.cellW - 14, 2);
      ctx.fillRect(x + 7, 300, SPINE_ATLAS.cellW - 14, 2);
      ctx.beginPath(); ctx.arc(x + SPINE_ATLAS.cellW / 2, 420 + (i % 6) * 8, 5, 0, Math.PI * 2); ctx.fill();
      // a worn edge along both long sides, so the row is not perfectly flat
      ctx.fillStyle = "rgba(0,0,0,.22)";
      ctx.fillRect(x, 0, 3, h); ctx.fillRect(x + SPINE_ATLAS.cellW - 3, 0, 3, h);
    }
    // Four unlettered jacket faces below the spine strip. Do not stretch the
    // entire row of spine labels across a sleeve seen from the side.
    const inks = ["#99442e", "#243b50", "#395c57", "#362b3c"];
    inks.forEach((ink, i) => {
      ctx.save();
      ctx.translate(i * SPINE_ATLAS.jacket, SPINE_ATLAS.cellH);
      ctx.fillStyle = ink;
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = "#e4cca0";
      if (i === 1) {
        // A blue pressing with concentric brass grooves around a small label.
        ctx.strokeStyle = "#dbb674";
        ctx.lineWidth = 3;
        for (let r = 30; r <= 108; r += 13) {
          ctx.beginPath(); ctx.arc(128, 128, r, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(128, 128, 19, 0, Math.PI * 2); ctx.fill();
      } else if (i === 2) {
        for (let k = 0; k < 3; k++) {
          const y = 72 + k * 37;
          ctx.fillStyle = ["#d08d57", "#e7c78e", "#98afa2"][k];
          ctx.fillRect(38 + 64 * k, y, 52, 228 - y);
          ctx.beginPath(); ctx.arc(64 + 64 * k, y, 26, Math.PI, 2 * Math.PI); ctx.fill();
        }
      } else {
        ctx.beginPath(); ctx.arc(86 + i * 24, 109, 62, 0, 2 * Math.PI); ctx.fill();
        for (let j = 0; j < 3; j++) {
          ctx.fillStyle = ["#bc8257", "#724536", "#1d2a34"][j];
          ctx.beginPath(); ctx.moveTo(0, 142 + j * 24);
          ctx.quadraticCurveTo(96 + 22 * i, 67 + 70 * j, 256, 158 + j * 24);
          ctx.lineTo(256, 256); ctx.lineTo(0, 256); ctx.fill();
        }
      }
      ctx.strokeStyle = "#ead5b67a";
      ctx.strokeRect(12, 12, 232, 232);
      ctx.restore();
    });
  });
  spineAtlas.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const spineGeometries = [], sleeveRows = [[-.37, 9], [-.125, 7], [.125, 10], [.37, 6]];
  const sleeveWidth = .006, sleeveHeight = .31, shelfY = .145;
  const halfWidth = sleeveWidth / 2, halfHeight = sleeveHeight / 2;
  let spineIndex = 0;
  for (const [row, [c0, n]] of sleeveRows.entries()) {
    for (let i = 0; i < n; i++) {
      const geometry = new THREE.BoxGeometry(sleeveWidth, sleeveHeight, sleeveHeight);
      const { uv, normal } = geometry.attributes;
      const cell = spineIndex++ % SPINE_ATLAS.cols;
      for (let v = 0; v < uv.count; v++) {
        const u = uv.getX(v), t = uv.getY(v);
        if (Math.abs(normal.getX(v)) > .5) {
          const size = SPINE_ATLAS.jacket;
          uv.setXY(v, (row * size + 2 + (size - 4) * u) / atlasW, (2 + (size - 4) * t) / atlasH);
        } else {
          const { cellW, cellH, jacket } = SPINE_ATLAS;
          uv.setXY(v, (cell * cellW + 1 + (cellW - 2) * u) / atlasW, (jacket + 2 + (cellH - 4) * t) / atlasH);
        }
      }
      // The last sleeve rests on its lower corner and touches its neighbour at the top.
      const angle = i === n - 1 ? .13 + row * .022 : 0;
      const x = c0 - .1 + i * .008 + .004;
      const centre = angle ? x - .008 + halfWidth * (1 + Math.cos(angle)) + halfHeight * Math.sin(angle) : x;
      geometry.rotateZ(angle);
      geometry.translate(centre, shelfY + halfHeight * Math.cos(angle) + halfWidth * Math.sin(angle), .02 + .004 * Math.cos(i * 2 + row));
      spineGeometries.push(geometry);
    }
  }
  const spineMesh = new THREE.Mesh(mergeGeometries(spineGeometries, false), new THREE.MeshStandardMaterial({ map: spineAtlas, roughness: .72, metalness: .02 }));
  spineMesh.name = "vinyl-sleeve-row"; spineMesh.castShadow = true; spineMesh.receiveShadow = true; vin.add(spineMesh);
  const sleeveFootHeights = spineGeometries.map(g => {
    g.computeBoundingBox();
    return g.boundingBox.min.y;
  });
  spineGeometries.forEach((g) => g.dispose());

  // Premium turntable: walnut plinth with an inset piano-black top plate, brushed aluminium platter with a felt mat, chrome spindle, a curved
  // tonearm with a counterweight and headshell, two control knobs, a start/stop button and a power LED. Same footprint and height as before
  // (45 x 35 cm plinth, console top at 50 cm), so nothing else in the corner moves.
  const TT = { x: 0, z: .01, top: .5, plinthH: .07, platterR: .172, platterH: .016 };
  const brassMetal = new THREE.MeshStandardMaterial({ color: "#d9d3c4", roughness: .26, metalness: .92 });
  const blackGloss = new THREE.MeshStandardMaterial({ color: "#141518", roughness: .24, metalness: .35 });
  const feltMat = new THREE.MeshStandardMaterial({ color: "#232629", roughness: .98 });
  const turntablePlinth = woodMat("#5b3b28", { rough: .52, tint: "#8a6448" });
  vp(softBox(.45, TT.plinthH, .35, .006, { bevelSegments: 1, curveSegments: 2 }), turntablePlinth, "turntable-plinth", TT.x, TT.top + TT.plinthH / 2, TT.z);
  vp(box(.438, .004, .338), blackGloss, "turntable-top-plate", TT.x, TT.top + TT.plinthH - .001, TT.z);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) vp(new THREE.CylinderGeometry(.012, .014, .01, 12), blackMat, "turntable-foot", TT.x + dx * .195, TT.top + .004, TT.z + dz * .145);
  const platterY = TT.top + TT.plinthH + TT.platterH / 2 + .002;
  vp(new THREE.CylinderGeometry(TT.platterR, TT.platterR * .985, TT.platterH, 56), brassMetal, "turntable-platter", TT.x - .05, platterY, TT.z);
  vp(new THREE.TorusGeometry(TT.platterR - .003, .004, 8, 56), brassMetal, "turntable-platter-rim", TT.x - .05, platterY + TT.platterH / 2 - .002, TT.z).rotation.x = Math.PI / 2;
  vp(new THREE.CylinderGeometry(TT.platterR - .012, TT.platterR - .012, .002, 48), feltMat, "turntable-felt-mat", TT.x - .05, platterY + TT.platterH / 2 + .001, TT.z);
  vp(new THREE.CylinderGeometry(.0035, .003, .014, 10), brassMetal, "turntable-spindle", TT.x - .05, platterY + TT.platterH / 2 + .008, TT.z);
  const recordTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#0e0f11"; ctx.fillRect(0, 0, w, h);
    for (let r = 42; r < 128; r += 2) { ctx.strokeStyle = `rgba(255,255,255,${r % 6 ? .035 : .08})`; ctx.beginPath(); ctx.arc(128, 128, r, 0, 7); ctx.stroke(); }
    // plain two-tone label: a warm ring and a small centre mark, no words
    ctx.fillStyle = "#b8714f"; ctx.beginPath(); ctx.arc(128, 128, 34, 0, 7); ctx.fill();
    ctx.fillStyle = "#d8c8a8"; ctx.beginPath(); ctx.arc(128, 128, 26, 0, 7); ctx.fill();
    ctx.fillStyle = "#7c4a34"; ctx.beginPath(); ctx.arc(128, 128, 4, 0, 7); ctx.fill();
    ctx.fillStyle = "#923b2a"; ctx.beginPath(); ctx.arc(128, 128, 26, 1.6, 4.02); ctx.fill();
    // Card I: one small off-centre print block on the label (still no words), so a turning record can be seen turning; rings alone look still.
    ctx.fillStyle = "#7c4a34"; ctx.fillRect(136, 112, 16, 3); ctx.fillRect(136, 118, 10, 2); ctx.fillStyle = "#b8714f"; ctx.beginPath(); ctx.arc(116, 142, 3, 0, 7); ctx.fill();
  });
  // A small counter-rotated reflection keeps the sheen still while the printed label turns.
  const grooveLight = canvasTex(128, 128, (ctx) => {
    ctx.translate(64, 64);
    const glow = ctx.createLinearGradient(-64, 0, 64, 0);
    for (const [at, colour] of [[0, "#101018"], [.45, "#4a5062"], [.5, "#727b92"], [.55, "#4a5062"], [1, "#101018"]]) glow.addColorStop(at, colour);
    ctx.fillStyle = glow; ctx.fillRect(-64, -64, 128, 128);
    ctx.fillStyle = "#d1a16c"; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
  });
  grooveLight.center.set(.5, .5);
  const record = vp(new THREE.CylinderGeometry(.148, .148, .003, 56), [new THREE.MeshStandardMaterial({ color: "#101012", roughness: .28 }), new THREE.MeshStandardMaterial({ map: recordTex, roughness: .32, emissiveMap: grooveLight, emissive: "#777681" }), new THREE.MeshStandardMaterial({ color: "#101012" })], "turntable-record", TT.x - .05, platterY + TT.platterH / 2 + .0035, TT.z);
  record.rotation.y = .35; grooveLight.rotation = record.rotation.y;
  // tonearm: pivot, counterweight, a gently curved chrome tube, headshell and stylus
  // Card I (2026-11-18): the moving part of the arm (counterweight, tube, headshell, stylus) hangs in one group on the pivot's axis, so it can swing
  // from a rest post beside the platter onto the record while the music plays. The play angle lands the tip on the grooves. The pivot lifts 7 mm so the
  // stylus tip touches the vinyl instead of sinking into it; the tube still starts 1 mm inside the pivot cap. A short stub now joins the
  // counterweight to the pivot (it used to hang 14 mm away from it in the air).
  const armBase = new THREE.Vector3(.17, TT.top + TT.plinthH + .012, -.11);
  vp(new THREE.CylinderGeometry(.016, .018, .03, 14), blackMat, "tonearm-pivot", armBase.x, armBase.y, armBase.z);
  const ARM = { lift: .007, play: .23, rest: .7, swingMs: 650 }; // rest: 40 degrees towards the front, the stylus 33 mm outside the platter
  const armGroup = new THREE.Group(); armGroup.name = "tonearm-swing"; armGroup.position.set(armBase.x, ARM.lift, armBase.z); vin.add(armGroup);
  const ap = (geo, mat, name, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(x - armBase.x, y, z - armBase.z); m.castShadow = true; m.receiveShadow = true; armGroup.add(m); return m; };
  ap(new THREE.CylinderGeometry(.014, .014, .026, 14), blackGloss, "tonearm-counterweight", armBase.x - .045, armBase.y + .004, armBase.z).rotation.z = Math.PI / 2;
  ap(new THREE.CylinderGeometry(.0035, .0035, .028, 8), brassMetal, "tonearm-counterweight-stub", armBase.x - .02, armBase.y + .006, armBase.z).rotation.z = Math.PI / 2;
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(armBase.x - .01, armBase.y + .012, armBase.z),
    new THREE.Vector3(.115, armBase.y + .026, -.085),
    new THREE.Vector3(.06, armBase.y + .024, -.03),
    new THREE.Vector3(.012, armBase.y + .018, .012),
  ]);
  const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 18, .005, 8, false), brassMetal);
  armTube.name = "tonearm"; armTube.castShadow = true; armTube.receiveShadow = true; armTube.position.set(-armBase.x, 0, -armBase.z); armGroup.add(armTube);
  ap(softBox(.032, .01, .02, .004, { bevelSegments: 1, curveSegments: 2 }), blackGloss, "tonearm-headshell", .006, armBase.y + .014, .02);
  const stylusMesh = ap(new THREE.CylinderGeometry(.0016, .0012, .008, 6), brassMetal, "tonearm-stylus", .006, armBase.y + .008, .028);
  // The rest post stands on the top plate (1 mm into it) under the tube, where the tube lies when the arm is parked; its top meets the tube's underside.
  const restAt = armCurve.getPoint(.62), restOff = new THREE.Vector3(restAt.x - armBase.x, 0, restAt.z - armBase.z).applyAxisAngle(new THREE.Vector3(0, 1, 0), ARM.rest);
  const plateTop = TT.top + TT.plinthH + .001, restTop = restAt.y + ARM.lift - .005 + .001;
  vp(new THREE.CylinderGeometry(.004, .005, restTop - plateTop + .001, 10), blackMat, "tonearm-rest", armBase.x + restOff.x, (restTop + plateTop - .001) / 2, armBase.z + restOff.z);
  armGroup.rotation.y = ARM.rest; // stopped: parked on the rest post
  // controls: pitch knob, speed button, start/stop button and the power LED (the LED is what glows at night)
  vp(new THREE.CylinderGeometry(.013, .014, .011, 16), blackGloss, "turntable-pitch-knob", .15, TT.top + TT.plinthH + .004, .13);
  vp(box(.03, .006, .014), blackMat, "turntable-speed-button", .195, TT.top + TT.plinthH + .001, .115);
  vp(box(.02, .008, .016), blackMat, "turntable-start-button", .195, TT.top + TT.plinthH + .002, .075);
  const turntableLedMat = new THREE.MeshStandardMaterial({ color: "#ffe6c2", emissive: "#ffb661", emissiveIntensity: 0, roughness: .3 });
  vp(new THREE.CylinderGeometry(.0045, .0045, .002, 12), turntableLedMat, "turntable-led", .112, TT.top + TT.plinthH + .001, .152);
  const ledHaloTex = canvasTex(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,190,110,.85)"); g.addColorStop(.45, "rgba(255,170,90,.25)"); g.addColorStop(1, "rgba(255,160,80,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const turntableGlowMat = new THREE.MeshBasicMaterial({ map: ledHaloTex, transparent: true, depthWrite: false, opacity: 0, toneMapped: false });
  const ledGlowPlane = new THREE.Mesh(new THREE.PlaneGeometry(.075, .075), turntableGlowMat);
  ledGlowPlane.name = "turntable-led-glow";
  ledGlowPlane.rotation.x = -Math.PI / 2; ledGlowPlane.position.set(.112, TT.top + TT.plinthH + .002, .152);
  ledGlowPlane.renderOrder = 2; vin.add(ledGlowPlane);
  // Mini "NOW PLAYING" vinyl sleeve stand resting atop the right speaker, echoing Room 04's listening corner.
  {
    const sleeveTex = canvasTex(512, 512, (g) => {
      g.fillStyle = "#18212b"; g.fillRect(0, 0, 512, 512);
      g.strokeStyle = "#d9b46c"; g.lineWidth = 8; g.strokeRect(24, 24, 464, 464);
      g.fillStyle = "#0f1114"; g.beginPath(); g.arc(256, 286, 122, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#2b3540"; g.lineWidth = 2; for (const r of [104, 86, 68]) { g.beginPath(); g.arc(256, 286, r, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = "#c98b44"; g.beginPath(); g.arc(256, 286, 36, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#18212b"; g.beginPath(); g.arc(256, 286, 7, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e8ca8a"; g.font = "700 32px Georgia, serif"; g.textAlign = "center";
      g.fillText("NOW PLAYING", 256, 94);
      g.fillStyle = "#dde7f0"; g.font = "500 26px serif";
      g.fillText("Brooklyn Blue Hour", 256, 134);
      g.fillStyle = "#9fb3c8"; g.font = "italic 22px Georgia, serif";
      g.fillText("Side A · 33⅓ RPM", 256, 456);
    });
    const stand = new THREE.Group(); stand.name = "vinyl-now-playing-stand";
    const sBase = new THREE.Mesh(box(.12, .010, .058), turntablePlinth); sBase.position.set(0, .005, 0); stand.add(sBase);
    const sCard = new THREE.Mesh(box(.138, .138, .006), [blackMat, blackMat, blackMat, blackMat, new THREE.MeshStandardMaterial({ map: sleeveTex, roughness: .56 }), blackMat]);
    sCard.position.set(0, .074, -.004); sCard.rotation.x = -.16; stand.add(sCard);
    stand.position.set(.40, .752, -.02); stand.rotation.y = -.18;
    vin.add(stand);
  }
  // Card I (2026-11-18), copied from Room 04's deck: while the music plays the record turns at 33 1/3 rpm and the arm swings from its rest onto the
  // record in 650 ms; when it stops the arm swings back and the loop ends, so a stopped room draws nothing extra. The power lamp is bright while
  // playing and back to its mood level (the old standby look) when stopped.
  const feltMesh = vin.getObjectByName("turntable-felt-mat");
  const deck = { playing: false, arm: ARM.rest, from: ARM.rest, swingAt: 0, spin: 0, last: 0, loop: 0 };
  const RPM33 = (33.333 / 60) * Math.PI * 2;
  function applyDeckLed(name = mood) {
    const base = TURNTABLE_LED[name] ?? 0, glow = TURNTABLE_GLOW[name] ?? 0;
    turntableLedMat.emissiveIntensity = deck.playing ? Math.max(1.6, base) : base;
    turntableGlowMat.opacity = deck.playing ? Math.max(.16, glow) : glow;
  }
  function deckFrame(now) {
    deck.loop = 0;
    const dt = Math.min(.1, (now - (deck.last || now)) / 1000); deck.last = now;
    const target = deck.playing ? ARM.play : ARM.rest, k = Math.min(1, (now - deck.swingAt) / ARM.swingMs), e = k * k * (3 - 2 * k);
    deck.arm = deck.from + (target - deck.from) * e; armGroup.rotation.y = deck.arm;
    if (deck.playing && !reducedMotion()) {
      deck.spin -= RPM33 * dt; record.rotation.y = .35 + deck.spin;
      grooveLight.rotation = record.rotation.y;
      if (feltMesh) feltMesh.rotation.y = deck.spin;
      // One 18-second cycle on the existing music clock. Never wake an idle room.
      if (!staticEffects && mugSteam && !document.hidden) steamPhase.value = (steamPhase.value + dt / 18) % 1;
      if (!staticEffects && glass.material === wetGlass) rainTime.value = Math.max(0, rainTime.value) + dt;
    } else rainTime.value = -1;
    render();
    if (deck.playing || k < 1) deck.loop = requestAnimationFrame(deckFrame);
  }
  // Card I: a "Record player" look, like Room 03's record view: the camera walks to a spot in front of, to the right of and above the deck and looks down at it
  // (an absolute look, the way "Stand in the middle" works); any other look button walks back out.
  { const tt = new THREE.Vector3(TT.x - .05, platterY, TT.z).add(vin.position), off = new THREE.Vector3(.48, .26, .64); // left enough to keep the left speaker clear of the desk chair back
    LOOKS.record = { pos: tt.clone().add(off), yaw: Math.atan2(off.x, off.z), pitch: -Math.atan2(off.y, Math.hypot(off.x, off.z)), zoom: compact ? .95 : 1.12 }; }
  function deckSync() { // call after anything that may start or stop the music
    const playing = !!recordMusic.state().playing;
    if (playing === deck.playing) return;
    if (!playing) rainTime.value = -1;
    deck.playing = playing; deck.from = deck.arm; deck.swingAt = performance.now(); deck.last = 0;
    applyDeckLed();
    if (reducedMotion()) { deck.arm = playing ? ARM.play : ARM.rest; armGroup.rotation.y = deck.arm; render(); return; }
    if (!deck.loop) deck.loop = requestAnimationFrame(deckFrame);
  }
  // Compact two-way speakers: match Room 01's layered cabinet/baffle/driver language,
  // while the darker walnut veneer sits naturally beside the records and oak console.
  // Pair geometry is merged by material to keep this detail to two draw calls.
  const SPEAKER = { width: .16, height: .25, depth: .18, x: .4, bottom: .5 };
  // Paul 2026-11-20: a touch more like what a young man would own (inspired by a tall black tower with metal-ringed drivers): same footprint, but a matte black cabinet, a graphite baffle, brushed-aluminium rings on both drivers and a thin rust accent line.
  const speakerWood = new THREE.MeshStandardMaterial({ color: "#1a1b1e", roughness: .72, metalness: .08 });
  const speakerDetail = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: .78, metalness: .04, vertexColors: true });
  const speakerParts = { wood: [], details: [] };
  const speakerUnitBounds = [];
  const speakerPart = (geometry, target, x, y, z, rotationX = 0, colorHex = null) => {
    if (colorHex) {
      const color = new THREE.Color(colorHex), rgb = new Float32Array(geometry.attributes.position.count * 3);
      for (let i = 0; i < rgb.length; i += 3) { rgb[i] = color.r; rgb[i + 1] = color.g; rgb[i + 2] = color.b; }
      geometry.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    }
    geometry.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rotationX, 0, 0)),
      new THREE.Vector3(1, 1, 1),
    ));
    geometry.computeBoundingBox();
    target.push(geometry);
    return geometry;
  };
  const speakerMerge = (parts) => {
    const merged = mergeGeometries(parts, false);
    parts.forEach((geometry) => geometry.dispose());
    if (!merged) throw new Error("Could not merge Room 02 speaker geometry");
    merged.computeVertexNormals();
    merged.computeBoundingBox();
    return merged;
  };
  const speakerFrontZ = SPEAKER.depth / 2 - .03; // cabinet front is at z = +6 cm in vinyl-local space
  for (const sx of [-1, 1]) {
    const x = sx * SPEAKER.x, cy = SPEAKER.bottom + SPEAKER.height / 2;
    const cabinet = speakerPart(softBox(SPEAKER.width, SPEAKER.height, SPEAKER.depth, .012, { bevelSegments: 1, curveSegments: 1 }), speakerParts.wood, x, cy, -.03);
    speakerUnitBounds.push(cabinet.boundingBox.clone());
    // The front, in layers (Paul 2026-11-20: more finish, vertex counts no longer limit it): a flat graphite baffle, a thin brushed-aluminium edge frame, and two drivers built up from parts.
    const F = speakerFrontZ, ALU = "#c3c6ca", ALU_DARK = "#8a8d92", BLACK = "#15161a";
    speakerPart(new THREE.BoxGeometry(.144, .234, .008), speakerParts.details, x, cy, F - .001, 0, "#2a2c31");
    for (const [w, h, dx, dy] of [[.148, .003, 0, .1185], [.148, .003, 0, -.1185], [.003, .234, .0725, 0], [.003, .234, -.0725, 0]]) speakerPart(new THREE.BoxGeometry(w, h, .004), speakerParts.details, x + dx, cy + dy, F + .002, 0, ALU);
    // Woofer: an aluminium bezel with six small bolts, a black rubber surround, a ridged cone with two moulded rings and a polished dust cap.
    speakerPart(new THREE.TorusGeometry(.0435, .0042, 10, 40), speakerParts.details, x, .595, F + .004, 0, ALU);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + .3; speakerPart(new THREE.CylinderGeometry(.0026, .0026, .0035, 6), speakerParts.details, x + Math.cos(a) * .0435, .595 + Math.sin(a) * .0435, F + .0072, Math.PI / 2, ALU_DARK); }
    speakerPart(new THREE.TorusGeometry(.0345, .0035, 8, 40), speakerParts.details, x, .595, F + .0045, 0, BLACK);
    const cone = new THREE.LatheGeometry([
      new THREE.Vector2(0, .0062), new THREE.Vector2(.009, .0056), new THREE.Vector2(.013, .0046), new THREE.Vector2(.021, .0032),
      new THREE.Vector2(.03, .0016), new THREE.Vector2(.0355, .0012), new THREE.Vector2(.0355, 0),
    ], 32);
    speakerPart(cone, speakerParts.details, x, .595, F + .006, Math.PI / 2, "#3b3e44");
    for (const r of [.0185, .027]) speakerPart(new THREE.TorusGeometry(r, .0009, 6, 32), speakerParts.details, x, .595, F + .0075 - (r - .0185) * .15, 0, "#2c2e33");
    speakerPart(new THREE.SphereGeometry(.011, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), speakerParts.details, x, .595, F + .0115, Math.PI / 2, "#b4b8bd");
    // Tweeter: an aluminium ring, a dark waveguide cone and a champagne dome.
    speakerPart(new THREE.TorusGeometry(.0215, .003, 10, 28), speakerParts.details, x, .69, F + .004, 0, ALU);
    speakerPart(new THREE.LatheGeometry([new THREE.Vector2(0, .0045), new THREE.Vector2(.008, .0038), new THREE.Vector2(.0155, .0012), new THREE.Vector2(.0185, 0)], 24), speakerParts.details, x, .69, F + .0055, Math.PI / 2, "#2b2d31");
    speakerPart(new THREE.SphereGeometry(.0085, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), speakerParts.details, x, .69, F + .0075, Math.PI / 2, "#b5a283");
    // Below the woofer: the thin rust accent line and a small pale-blue power light in an aluminium ring.
    speakerPart(new THREE.BoxGeometry(.085, .004, .002), speakerParts.details, x - .01, .527, F + .004, 0, "#c4622d");
    speakerPart(new THREE.TorusGeometry(.0042, .0008, 6, 14), speakerParts.details, x + .052, .527, F + .0045, 0, ALU);
    speakerPart(new THREE.SphereGeometry(.0034, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), speakerParts.details, x + .052, .527, F + .0035, Math.PI / 2, "#9fc8ff");
  }
  const speakers = new THREE.Group(); speakers.name = "vinyl-speakers"; vin.add(speakers);
  for (const [kind, material] of [["wood", speakerWood], ["details", speakerDetail]]) {
    const mesh = new THREE.Mesh(speakerMerge(speakerParts[kind]), material);
    mesh.name = `speaker-pair-${kind}`; mesh.castShadow = true; mesh.receiveShadow = true; speakers.add(mesh);
  }

  finishListeningCorner(root);

  // ---------- lived-in details: posters, a real plant, blind, switch and sockets, ceiling light ----------
  // Like Room 01, the room should hold what a real home holds. Posters are Codex's prints (no text, no real people or brands),
  // the plant is Room 01's image-to-3D plant, and the small fittings sit where an electrician would put them.
  const POSTER = { w: .4, h: .4 * 1020 / 720, y: 1.82, z: -1.75, gap: .08 }; // A2-like portrait, over the desk (Paul: a young person hangs favourites above the desk); the TV wall gets Room 01's morning harbour
  const posterSets = { A: ["A1-v2", "A2-v1", "A3-v1"], B: ["B1-v1", "B2-v1", "B3-v1"], C: ["C1-v1", "C2-v1", "C3-v1"] };
  const posterTex = {};
  const loadPoster = (id) => posterTex[id] ??= new Promise((resolve) => texLoader.load(artUrl(`bedroom-poster-${id}.webp`),
    (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; resolve(t); }, undefined, () => resolve(null)));
  const posters = new THREE.Group(); posters.name = "posters"; posters.position.set(-HW, 0, POSTER.z); posters.rotation.y = Math.PI / 2; root.add(posters);
  const frameBlack = new THREE.MeshStandardMaterial({ color: "#1d1f22", roughness: .5 });
  const printMats = [0, 1, 2].map((i) => {
    const x = (i - 1) * (POSTER.w + POSTER.gap);
    const f = new THREE.Mesh(box(POSTER.w + .04, POSTER.h + .04, .022), frameBlack); f.name = "poster-frame"; f.position.set(x, POSTER.y, .011); f.castShadow = f.receiveShadow = true; posters.add(f);
    const mat = new THREE.MeshStandardMaterial({ color: "#e9e4da", roughness: .6 });
    const art = new THREE.Mesh(new THREE.PlaneGeometry(POSTER.w, POSTER.h), mat); art.name = "poster-print"; art.position.set(x, POSTER.y, .0225); art.receiveShadow = true; posters.add(art); // without it the Sunday beam washed out pictures it never reaches
    return mat;
  });
  // Room 01's morning harbour over the TV (Paul: it lifts the whole wall): the same stepped gold frame, 90 x 60 cm picture, centred 1.62 m up.
  { const g = new THREE.Group(); g.name = "tv-wall-harbor"; g.position.set(-HW + .018, 1.62, .95); g.rotation.y = Math.PI / 2; root.add(g);
    const part = (geo, mat, z, cast) => { const m = new THREE.Mesh(geo, mat); m.position.z = z; m.receiveShadow = true; m.castShadow = cast; g.add(m); return m; };
    const gold = new THREE.MeshStandardMaterial({ color: "#b8934e", roughness: .42, metalness: .55 }), goldDark = new THREE.MeshStandardMaterial({ color: "#6f5428", roughness: .5, metalness: .4 });
    part(box(1.04, .74, .034), gold, 0, true); part(box(.96, .66, .036), goldDark, 0, false); part(box(.92, .62, .038), gold, 0, false);
    const harborFile = compact ? "right-wall-harbor-mobile-v2.webp" : "right-wall-harbor-v2.webp";
    const harbor = texLoader.load(new URL("../tex/" + harborFile, import.meta.url).href, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; renderSoon?.(); });
    part(new THREE.PlaneGeometry(.9, .6), new THREE.MeshStandardMaterial({ map: harbor, roughness: .8 }), .0205, false); }
  // one bigger print on the window wall above the headboard (it faces the visitor): the basketball poster (A1). When the TV wall shows the sport set, this one
  // switches to the planet print so the same picture never hangs twice.
  const BEDPOSTER = { w: .5, h: .5 * 1020 / 720, y: 1.58 };
  const bedPoster = new THREE.Group(); bedPoster.name = "bed-poster"; bedPoster.position.set(BED.x + .10, 0, -HD); // midway between the curtain and the sconce, so the whole print shows
  root.add(bedPoster);
  { const f = new THREE.Mesh(box(BEDPOSTER.w + .04, BEDPOSTER.h + .04, .022), frameBlack); f.name = "bed-poster-frame"; f.position.set(0, BEDPOSTER.y, .011); f.castShadow = true; bedPoster.add(f); }
  const bedPrintMat = new THREE.MeshStandardMaterial({ color: "#e9e4da", roughness: .6 });
  { const a = new THREE.Mesh(new THREE.PlaneGeometry(BEDPOSTER.w, BEDPOSTER.h), bedPrintMat); a.name = "bed-poster-print"; a.position.set(0, BEDPOSTER.y, .0225); bedPoster.add(a); }
  let posterSet = null, bedPosterId = null;
  async function setPosters(set) {
    const ids = posterSets[set], bedId = set === "A" ? "C2-v1" : "A1-v2";
    const ts = await Promise.all([...ids, bedId].map(loadPoster));
    if (ts.some((t) => !t)) return false;
    [...printMats, bedPrintMat].forEach((m, i) => { m.map = ts[i]; m.color.set("#ffffff"); m.needsUpdate = true; });
    posterSet = set; bedPosterId = bedId; render(); return true;
  }
  // Room 01's plant on the west wall, between the desk and the TV
  const plant = await loadModel("plant", { height: 1.2 }); plant.name = "floor-plant"; plant.position.set(-HW + .55, 0, -.5); root.add(plant);
  // The pot had no soil (Paul 2026-11-18): from above its open top showed the floor through the shell. A soil disc 6 mm below the lip (lip at y 0.331, outer
  // radius 0.183 about (-1.458, -0.476), measured on the model) with a little colour noise and six pebbles; one mesh, vertex coloured.
  { const soilParts = [], soilColor = new THREE.Color(), SOIL = { x: -1.458, z: -.476, y: .325, r: .172 };
    const disc = new THREE.RingGeometry(0, SOIL.r, 32, 4).rotateX(-Math.PI / 2);
    const tint = (geo, pick) => { const n = geo.attributes.position.count, arr = new Float32Array(n * 3); for (let i = 0; i < n; i++) pick(i).toArray(arr, i * 3); geo.setAttribute("color", new THREE.Float32BufferAttribute(arr, 3)); return geo; };
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    soilParts.push(tint(disc, () => soilColor.set("#3b2a1e").offsetHSL(0, 0, (rnd() - .5) * .06)).translate(SOIL.x, SOIL.y, SOIL.z));
    for (let i = 0; i < 6; i++) { const a = i * 1.9 + .4, d = .06 + (i % 3) * .03, pr = .007 + (i % 2) * .003;
      const pebble = new THREE.SphereGeometry(pr, 6, 4).scale(1.2, .55, 1).translate(SOIL.x + Math.cos(a) * d, SOIL.y + pr * .3, SOIL.z + Math.sin(a) * d);
      pebble.deleteAttribute("uv"); soilParts.push(tint(pebble, () => soilColor.set(i % 2 ? "#a49a8c" : "#cfc6b8"))); }
    soilParts[0].deleteAttribute("uv");
    const soil = new THREE.Mesh(mergeGeometries(soilParts, false), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
    soil.name = "floor-plant-soil"; soil.receiveShadow = true; root.add(soil); }
  // Codex's coffee bar (batch 12): a 39 cm oak cabinet with a sage door and the espresso machine on top, against the west wall just north of the TV unit.
  // Its colours are written as linear factors and wash out to cream and mint here, so the wood and the door get the room's own oak and sage.
  const barColours = { pale_oak: "#b38759", oak_grain: "#a07549", oak_interior: "#80603d", sage_door: "#6f8568" };
  loadGlb(new URL("./models/coffee-bar-v1.glb", import.meta.url).href).then((g) => {
    g.traverse((o) => { if (o.isMesh && barColours[o.material.name]) o.material.color.set(barColours[o.material.name]); });
    g.name = "coffee-bar"; g.position.set(-HW + .195, 0, .35 - .04 - .195); g.rotation.y = Math.PI / 2; root.add(g); // front looks east, like the TV unit
    // Keep the machine and the full gusset of the coffee bag inside the 390 mm top.
    const machine = g.getObjectByName("machine");
    machine.position.x += .068;
    machine.clear(); machine.add(...createCoffeeMachine(softBox)); // Paul 2026-12-31: a finer machine in the same place; the cabinet stays
    const corner = new THREE.Group(); corner.name = "coffee-corner"; g.add(corner);
    const put = (name, geo, material, x, y, z) => {
      const item = new THREE.Mesh(geo, material);
      item.name = name; item.position.set(x, y, z); item.castShadow = item.receiveShadow = true;
      corner.add(item); return item;
    };
    // The shelf has 170 mm of usable height. Turn the foot and lid from the
    // same centre, with a shallow steel measure balanced on its flat base.
    const shelf = .135, canH = .129, lidH = .012;
    const graphite = new THREE.MeshStandardMaterial({ color: "#43484f", roughness: .52, metalness: .35 });
    const steel = new THREE.MeshStandardMaterial({ color: "#b9b2a0", roughness: .37, metalness: .54 });
    const turn = (profile, n = 24) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), n);
    const body = turn([[0, 0], [.044, 0], [.049, .002], [.05, .006], [.05, canH - .006], [.048, canH], [0, canH]]);
    const can = put("coffee-canister", body, graphite, -.06, shelf, .06);
    const cap = turn([[0, 0], [.049, 0], [.052, .002], [.052, .009], [.050, lidH], [0, lidH]]);
    const lid = put("coffee-lid", cap, steel, can.position.x, shelf + canH, can.position.z);
    const bowl = turn([[0, 0], [.009, 0], [.014, .003], [.017, .010], [.017, .013],
      [.0155, .013], [.014, .007], [.010, .003], [0, .002]], 16).translate(-.019, 0, 0);
    const handle = new THREE.BoxGeometry(.046, .0025, .009).translate(.019, .011, 0);
    const scoop = put("coffee-scoop", mergeGeometries([bowl, handle]), steel, can.position.x, lid.position.y + lidH, can.position.z);
    scoop.rotation.y = .5;
    // Fold the kraft packet at the sides, round the full lower half and pinch
    // the neck under the rolled closure. The original artwork follows that surface.
    const packet = new THREE.BoxGeometry(1, 1, 1, 12, 10, 4);
    const { position, uv, normal } = packet.attributes;
    const colours = [], dye = new THREE.Color();
    const sections = [0, .009, .032, .076, .114, .148, .17, .184, .188, .201, .205];
    const depths = [.025, .029, .030, .030, .027, .02, .012, .004, .008, .008, .004];
    for (let i = 0; i < position.count; i++) {
      const u = position.getX(i) * 2, row = Math.round((position.getY(i) + .5) * 10), v = position.getZ(i) * 2;
      const y = sections[row], edge = Math.abs(u), hip = Math.sin(Math.PI * y / .205);
      const fold = (1 - Math.abs(v)) * edge ** 8 * Math.min(1, depths[row] / .021);
      const wrinkle = .0015 * hip * Math.sin(19 * u + row * 1.7) * edge ** 3;
      position.setXYZ(i, u * (.054 + hip * .003 - .009 * fold),
        y + .002 * hip * Math.sin(u * 5 + row), v * (depths[row] * (1 - .14 * edge ** 4) + wrinkle));
      const front = normal.getZ(i) > .9;
      if (front) uv.setXY(i, .5 + u * .335, .055 + y / .205 * .874);
      else uv.setXY(i, .22 + u * .035, .45 + y);
      dye.setScalar((front ? 1 : .84) * (1 - .33 * fold - .11 * edge ** 6) * (row === 7 ? .62 : 1));
      colours.push(dye.r, dye.g, dye.b);
    }
    packet.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
    packet.computeVertexNormals();
    const kraft = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .91, color: "#bc9166" });
    const bag = put("coffee-bag", packet, kraft, -.124, .85, .05); bag.rotation.y = -.29;
    // The spring clip grips both sides of the fold.
    const clip = new THREE.Mesh(mergeGeometries([
      new THREE.BoxGeometry(.009, .021, .002).translate(0, .196, .0085),
      new THREE.BoxGeometry(.009, .021, .002).translate(0, .196, -.0085),
      new THREE.BoxGeometry(.009, .002, .018).translate(0, .206, 0),
    ]), steel);
    clip.name = "coffee-bag-clip"; bag.add(clip);
    art("room02-canister-graphite-brush-v1.webp", { apply: (t) => { graphite.map = t; graphite.color.set("#ffffff"); graphite.needsUpdate = true; } });
    art("room02-coffee-bag-front-v1.webp", { apply: (t) => { kraft.map = t; kraft.color.set("#ffffff"); kraft.needsUpdate = true; } });
    // Sample the actual cabinet, including its imported origin and orientation.
    g.updateWorldMatrix(true, true);
    const bounds = obj => new THREE.Box3().setFromObject(obj, true);
    const cabinet = g.getObjectByName("cabinet"), cabinetBox = bounds(cabinet);
    const bagBox = bounds(bag), machineBox = bounds(machine), canBox = bounds(can), lidBox = bounds(lid), scoopBox = bounds(scoop);
    const shelfRay = (item, y, sign) => {
      const origin = item.getCenter(new THREE.Vector3()); origin.y = y;
      return new THREE.Raycaster(origin, new THREE.Vector3(0, sign, 0)).intersectObject(cabinet, true)[0]?.point.y;
    };
    corner.userData.fit = {
      bagSeatMm: 1000 * (bagBox.min.y - shelfRay(bagBox, 1.1, -1)),
      machineGapMm: 1000 * (bagBox.min.z - machineBox.max.z),
      cabinetMarginMm: 1000 * Math.min(cabinetBox.max.z - bagBox.max.z, machineBox.min.z - cabinetBox.min.z),
      canSeatMm: 1000 * (canBox.min.y - shelfRay(canBox, .20, -1)),
      lidSeatMm: 1000 * (lidBox.min.y - canBox.max.y),
      scoopSeatMm: 1000 * (scoopBox.min.y - lidBox.max.y),
      headroomMm: 1000 * (shelfRay(scoopBox, .20, 1) - scoopBox.max.y),
    };
    render();
  }).catch(() => {});
  // Room 01's little robot has a cousin here: the same model, a soft blue belt, standing on the open floor in the middle of the lounge, where the coffee table was, turned towards the corner camera. (It first stood between the desk and the foot of the
  // bed, turned towards the corner camera. As in Room 01 the shell is vertex-coloured and the face is its own dark
  // screen with two warm eyes, because vertex colours cannot hold a crisp face.
  loadModel("robot", { height: .46, roughness: .5 }).then((rb) => {
    rb.name = "room02-robot";
    const belt = new THREE.Color("#7a8cc4");
    const b0 = new THREE.Box3().setFromObject(rb);
    // Paul 2026-12-14: the same finer little robot as Room 01 (see robot-detail.js): the face screen is fitted to the head's curve, with a graphite bezel and a lit edge, two ear modules, a small antenna, a clean belt
    // band (this room's dusk blue) and a glossy coat. The room moved the robot AFTER building, so everything is made in the model's own space while it still stands at the origin.
    rb.updateMatrixWorld(true);
    const verts = [], tv = new THREE.Vector3();
    rb.traverse((m) => { if (!m.isMesh) return; const pos = m.geometry.attributes.position; for (let i = 0; i < pos.count; i++) verts.push(tv.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).clone()); });
    const face = measureRobotFace(THREE, verts, b0), eyeMat = new THREE.MeshBasicMaterial({ color: "#ffe2a8" });
    companion = addCompanion(THREE, rb, verts, face, "room02-robot-face", redraw);
    const built = buildRobotDetail(THREE, mergeGeometries, verts, face);
    const beltMesh = new THREE.Mesh(built.belt, new THREE.MeshStandardMaterial({ color: belt, roughness: .78, side: THREE.DoubleSide })); beltMesh.name = "room02-robot-belt"; beltMesh.receiveShadow = true; rb.add(beltMesh);
    const detailMesh = new THREE.Mesh(built.detail, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .36, metalness: .45 })); detailMesh.name = "room02-robot-detail"; detailMesh.castShadow = detailMesh.receiveShadow = true; rb.add(detailMesh);
    const glowMesh = new THREE.Mesh(built.glow, eyeMat); glowMesh.name = "room02-robot-glow"; rb.add(glowMesh);
    rb.traverse((m) => { if (m.isMesh && m.geometry.attributes.color && m !== detailMesh) m.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .4, clearcoat: .55, clearcoatRoughness: .3 }); });
    rb.position.set(-.18, 0, 1.58); rb.rotation.y = Math.PI; root.add(rb); tapTargets.robot = rb; redraw();
  }).catch(() => {});
  // roller blind: a slim cassette above the window with the oat fabric pulled down 18 cm
  add(box(WINDOW.w + .12, .07, .08), frameMat, "blind-cassette", WINDOW.x, wTop + .085, -HD + .07, { shadow: false });
  add(new THREE.PlaneGeometry(WINDOW.w - .04, .18), new THREE.MeshStandardMaterial({ map: weaveTexture("#e6dccb", "#b8aa90"), roughness: 1, side: THREE.DoubleSide }), "blind-fabric", WINDOW.x, wTop - .09, -HD + .075, { shadow: false });
  add(box(WINDOW.w - .02, .02, .02), frameMat, "blind-bar", WINDOW.x, wTop - .18, -HD + .075, { shadow: false });
  // the house plaque, same piece as Room 01 ("Christ is the Head of this House"): on the window wall between the desk corner and
  // the window, where the overview always shows all of it (plaqueInView() proves that on desktop and phone)
  const plaqueTex = texLoader.load(new URL("../art/wall-plaque-text-v1.webp", import.meta.url).href, (t) => { t.colorSpace = THREE.SRGBColorSpace; render(); });
  plaqueTex.anisotropy = 8;
  const plaque = add(new THREE.PlaneGeometry(.9, .36), new THREE.MeshStandardMaterial({ map: plaqueTex, transparent: true, alphaTest: .5, roughness: .7 }), "house-plaque", -1.45, 1.8, -HD + .015, { shadow: false });
  // Two framed prints on the wall behind the sofa (the east wall), Codex's pair: sage, terracotta, navy and cream, nothing like the city outside.
  // 134 x 89 cm in all (two 58 x 78 cm frames), centred over the sofa, bottom edge 121 cm up, well above the sofa back.
  art("room02-brooklyn-bridge-panorama-v1.webp", { apply: (t) => {
    // Paul 2026-10-24: one wide picture, wider than the three city posters over the bed (1.79 m), to prove the flat is in New York: Codex's Brooklyn Bridge
    // at golden hour, 1.84 x 0.726 m with its oak frame (1900 x 750 px), 1.21 m up, centred over the sofa and just clear of the bed's foot
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 1.84 * 750 / 1900), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .35, roughness: .8 }));
    m.name = "sofa-wall-art"; m.rotation.y = -Math.PI / 2; m.position.set(HW - .012, 1.21 + 1.84 * 750 / 1900 / 2, .95); m.receiveShadow = true; root.add(m);
  } });
  // Room 01's wall pieces, rebuilt here (Paul 2026-10-23: use Room 01's own pieces). (1) The bed's side wall, the east wall beside the bed: Codex's three
  // American city posters (batch 14: San Francisco, New York, Los Angeles; Paul asked for pictures that fit an American flat) in thin oak frames,
  // each 50 x 67 cm with its cream paper border, 10 cm apart, centred over the bed at 1.55 m.
  let brooklynPrint, daytimeBrooklyn, blueHourBrooklyn;
  function updateBrooklynPrint(mood) {
    const isNight = mood === "night" || mood === "series";
    if (isNight && !blueHourBrooklyn) {
      blueHourBrooklyn = art("room02-blue-hour-frame-v2.webp", { apply: () => updateBrooklynPrint(live.mood) });
    }
    brooklynPrint.map = isNight && blueHourBrooklyn?.image ? blueHourBrooklyn : daytimeBrooklyn;
    brooklynPrint.needsUpdate = true;
  }
  { const PW = .5, PH = .5 * 4 / 3, GAP = .1, g = new THREE.Group(); g.name = "bed-wall-print"; g.position.set(HW - .02, 1.55, BED.z); g.rotation.y = -Math.PI / 2; root.add(g);
    const frameOak = new THREE.MeshStandardMaterial({ color: "#a8784c", roughness: .55 });
    ["san-francisco", "new-york", "brooklyn"].forEach((city, i) => {
      const x = (i - 1) * (PW + GAP + .03), fr = new THREE.Mesh(new THREE.BoxGeometry(PW + .03, PH + .03, .03), frameOak); fr.position.set(x, 0, 0); fr.castShadow = true; fr.receiveShadow = true; g.add(fr);
      const tex = texLoader.load(new URL(`../art/room02-city-${city}${compact ? "-mobile" : ""}-v1.webp`, import.meta.url).href, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; render(); });
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ map: tex, roughness: .85 })); pic.position.set(x, 0, .0155); pic.receiveShadow = true; g.add(pic);
      if (city === "brooklyn") {
        brooklynPrint = pic.material; daytimeBrooklyn = tex;
        // Keep the neighbourhood print in the mount if the small portrait is unavailable.
        if (!portrait.material.map) { portrait.material.map = tex; portrait.material.needsUpdate = true; }
      }
    }); }
  // (2) Room 01's glass planning board, on the west wall beside the desk, between the desk and the plant (its own words: a work list, the red line is
  // the one that matters). A glass slab on four brass stand-offs, a small oak ledge with two black markers and a red one.
  { const BW = .58, BH = .84, g = new THREE.Group(); g.name = "whiteboard"; g.position.set(-HW + .004, 1.6, -.6); g.rotation.y = Math.PI / 2; root.add(g);
    const part = (geo, mat, x, y, z, name) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    const brass = new THREE.MeshStandardMaterial({ color: "#c2a36a", metalness: .48, roughness: .58 });
    part(rb(BW, BH, .008), new THREE.MeshStandardMaterial({ color: "#f3f2ee", roughness: .32, metalness: .08 }), 0, 0, .022, "whiteboard-glass");
    board = createBoard({ compact, url: (file) => new URL("../art/" + file, import.meta.url).href, redraw: () => redraw() }); // board-story.js: the same picture, plus the mood's ticks
    part(new THREE.PlaneGeometry(BW - .01, BH - .01), new THREE.MeshStandardMaterial({ map: board.map, roughness: .55 }), 0, 0, .0265, "whiteboard-face");
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) part(new THREE.CylinderGeometry(.0042, .0042, .018, 12), brass, sx * (BW / 2 - .04), sy * (BH / 2 - .045), .009, "whiteboard-standoff").rotation.x = Math.PI / 2;
    const ledgeY = -BH / 2 - .016;
    part(new THREE.BoxGeometry(.5, .007, .04), new THREE.MeshStandardMaterial({ color: "#d4b483", roughness: .72 }), 0, ledgeY, .042, "whiteboard-ledge");
    part(new THREE.BoxGeometry(.5, .006, .006), new THREE.MeshStandardMaterial({ color: "#d4b483", roughness: .72 }), 0, ledgeY + .003, .06, "whiteboard-ledge-lip");
    for (const [x, c] of [[-.16, "#1c1c1c"], [-.04, "#c43131"], [.09, "#1c1c1c"]]) part(new THREE.CapsuleGeometry(.008, .1, 4, 12), new THREE.MeshStandardMaterial({ color: c, roughness: .36 }), x, ledgeY + .0075 + .004, .044, "whiteboard-marker").rotation.z = Math.PI / 2; }
  // linen curtains (only in the "linen over roller" choice): a slim rod and two pleated panels gathered at the sides (the left one stops short of the house plaque).
  // Paul 2026-11-17: the left panel used to hang to the floor straight through the record console, its speaker and the turntable (a 1.0 m console stands under the
  // window from x -1.2 to -0.2, and the panel gathers at x -0.94 to -0.66). Moving it outward would cover the house plaque, so both panels are now sill-length:
  // the hem stops at 0.95 m, 15 cm above the highest thing on the console, and the two sides stay symmetrical.
  const curtains = new THREE.Group(); curtains.name = "curtains"; curtains.visible = chosen.window === "linen"; root.add(curtains);
  const linenMat = new THREE.MeshStandardMaterial({ color: "#91acc6", vertexColors: true, map: weaveTexture("#efe8da", "#c9bfa9"), roughness: 1, side: THREE.DoubleSide });
  { const rod = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, WINDOW.w + .6, 10), metalMat); rod.rotation.z = Math.PI / 2; rod.position.set(WINDOW.x, wTop + .2, -HD + .12); rod.name = "curtain-rod"; curtains.add(rod); }
  // The top row sits inside the rod. Hold the pleats forward of the blind cassette,
  // then release them into wider, uneven folds. Reuse the last rows for the sewn hem.
  function shapeCurtain(g, side) {
    const { width, height, heightSegments } = g.parameters;
    const { position, uv } = g.attributes;
    const tau = 2 * Math.PI, colors = [];
    const smooth = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b);
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i), row = Math.round(uv.getY(i) * heightSegments);
      const h = row === 0 ? 0 : row === 1 ? .032 : row === 2 ? .039 :
        row === heightSegments ? height : .039 + (row - 2) * (height - .039) / (heightSegments - 2);
      const drop = 1 - h / height, gather = smooth(height - h, 0, .14);
      const inner = side > 0 ? u : 1 - u;
      const edge = 1 - smooth(Math.min(u, 1 - u), 0, .055);
      const drift = .027 * Math.sin(tau * (u + .14 * side)) + .016 * Math.sin(tau * (2 * u + drop * .32));
      const phase = tau * (3.2 * (u + drift) + side * .13 + .092 * drop * Math.cos(tau * (u + .13 * side)));
      const wave = .8 * Math.cos(phase) - .16 * Math.cos(2 * phase + .5) + .14 * Math.sin(tau * (1.6 * u + .2 * side));
      const roll = row === 0 ? .0035 : row === 1 ? .002 : 0;
      const depth = gather * (.009 + (.024 - .004 * drop) * smooth(height - h, .095, .285) * wave + .005 * edge) + roll;
      const lean = .006 * drop * Math.sin(phase * .53 + side) + side * .005 * Math.sin(Math.PI * drop);
      const x = (u - .5) * width * (.91 + .09 * drop) + lean;
      const y = h - height / 2 + drop ** 5 * (.006 * wave - .004 * Math.sin(tau * (u + .12 * side)));
      position.setXYZ(i, x, y, depth);
      uv.setY(i, h / height);
      const seam = row === 1 ? .59 : row === 0 ? .83 : 1;
      const facing = 1 - smooth(inner, 0, .048);
      const shade = (.86 + .22 * wave - .12 * edge - .12 * (1 - gather)) * seam;
      colors.push(shade + .26 * facing, shade + .19 * facing, shade + .09 * facing);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
  }
  for (const side of [-1, 1]) {
    const CURTAIN_HEM = .95, H = wTop + .19 - CURTAIN_HEM;
    const g = new THREE.PlaneGeometry(.3, H, 34, 12);
    shapeCurtain(g, side);
    const panel = new THREE.Mesh(g, linenMat); panel.name = "curtain-panel"; panel.castShadow = true; panel.receiveShadow = true;
    panel.position.set(WINDOW.x + side * (WINDOW.w / 2), CURTAIN_HEM + H / 2, -HD + .12); curtains.add(panel);
  }
  // A sliding-door wardrobe on the south wall (behind the corner camera, so it only shows when you stand in the middle): light oak doors,
  // one slim mirror door, a dark rail top and bottom. 160 x 55 cm, 225 cm high, clear of the door (x < -0.7) and the light switch.
  { const W = { w: 1.6, d: .55, h: 2.25, x: .4 }, wz = HD - W.d / 2, g = new THREE.Group(); g.name = "wardrobe"; g.visible = centred; root.add(g); // shown while standing in the middle (the opening look)
    const mirrorTex = canvasTex(64, 256, (ctx, w, h) => { const gr = ctx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#c9d3da"); gr.addColorStop(.35, "#eef3f5"); gr.addColorStop(.5, "#d6dee3"); gr.addColorStop(1, "#aeb9c1"); ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(26, 0); ctx.lineTo(10, h); ctx.lineTo(-8, h); ctx.fill(); }); // a soft glass sheen, so the mirror reads as glass
    const veneer = canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = "#d6c09d"; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { const y = (i * 53) % h; ctx.strokeStyle = i % 3 ? `rgba(98,66,34,${(.05 + (i % 5) * .016).toFixed(3)})` : `rgba(250,236,214,${(.06 + (i % 4) * .018).toFixed(3)})`; ctx.lineWidth = .8 + (i % 4) * .6; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(w * .3, y + ((i * 7) % 11) - 5, w * .65, y + ((i * 11) % 11) - 5, w, y + ((i * 5) % 9) - 4); ctx.stroke(); } }), veneerBump = veneer.clone(); veneerBump.colorSpace = THREE.NoColorSpace; veneerBump.needsUpdate = true;
    const doorMat = new THREE.MeshStandardMaterial({ map: veneer, bumpMap: veneerBump, bumpScale: .75, roughness: .64 }); // calm matte white-oak veneer so the right side of sofa view stays restful
    const wp = hold(g), mirrorMat = new THREE.MeshStandardMaterial({ map: mirrorTex, color: "#ffffff", roughness: .08, metalness: .6, envMapIntensity: 1.2 }), railMat = new THREE.MeshStandardMaterial({ color: "#3a3c3f", roughness: .4, metalness: .5 });
    const dz = HD - W.d + .03; // the door plane, 3 cm inside the front edge; the room is north of the wall (smaller z)
    wp(box(W.w, W.h, W.d - .05), wallMat, "wardrobe-carcass", W.x, W.h / 2, HD - (W.d - .05) / 2);
    wp(box(W.w + .04, .04, W.d + .05), oak, "wardrobe-top", W.x, W.h + .02, wz - .025);
    wp(box(W.w, .03, .05), railMat, "wardrobe-rail-bottom", W.x, .03, dz);
    wp(box(W.w, .025, .05), railMat, "wardrobe-rail-top", W.x, W.h - .04, dz);
    const grainUp = (geo) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 1.6, uv.getX(i) * .8); return geo; }; // the grain runs up the door, at about the scale of the desk top
    wp(grainUp(rb(.56, W.h - .1, .022)), doorMat, "wardrobe-door-a", W.x - .54, W.h / 2, dz - .02); // two oak doors, the right one slid in front of the mirror one
    wp(grainUp(rb(.56, W.h - .1, .022)), doorMat, "wardrobe-door-b", W.x + .02, W.h / 2, dz - .045);
    wp(rb(.46, W.h - .1, .018), mirrorMat, "wardrobe-door-mirror", W.x + .6, W.h / 2, dz - .02);
    for (const hx of [W.x - .29, W.x + .27]) wp(box(.012, .5, .014), railMat, "wardrobe-handle", hx, 1.0, dz - (hx > W.x ? .07 : .045)); }
  // switch by the door (120 cm), sockets at 30 cm by the desk, the bed and the TV
  const plateMat = new THREE.MeshStandardMaterial({ color: "#f4f1ea", roughness: .4 });
  const plate = (w, h, x, y, z, rotY, name) => { const m = add(box(w, h, .01), plateMat, name, x, y, z, { shadow: false }); m.rotation.y = rotY; return m; };
  plate(.086, .086, DOOR.x + DOOR.w / 2 + .16, 1.2, HD - .005, 0, "switch");
  const switchRockerMat = new THREE.MeshStandardMaterial({ color: "#e1ddd4", roughness: .55 });
  const switchRockers = {};
  const switchLocatorMats = {};
  const wallLightSwitch = (name, x, y, z, rotY) => {
    const group = new THREE.Group(); group.name = `wall-switch-${name}`; group.position.set(x, y, z); group.rotation.y = rotY; root.add(group);
    const face = new THREE.Mesh(box(.09, .14, .01), plateMat); face.name = `switch-face-${name}`; face.userData.lightSwitch = name; face.receiveShadow = true; group.add(face);
    const rocker = new THREE.Mesh(new THREE.BoxGeometry(.036, .064, .012), switchRockerMat); rocker.name = `switch-rocker-${name}`; rocker.position.z = .011; rocker.userData.lightSwitch = name; group.add(rocker);
    if (name === "bed") {
      const locatorMat = new THREE.MeshStandardMaterial({ color: "#ddd8ce", emissive: "#d9b969", emissiveIntensity: 0, roughness: .42 });
      const locator = new THREE.Mesh(new THREE.BoxGeometry(.016, .002, .0015), locatorMat); locator.name = "switch-locator-bed"; locator.position.set(0, -.047, .011); group.add(locator);
      switchLocatorMats[name] = locatorMat;
    }
    lightSwitchHits.push(face, rocker); switchRockers[name] = rocker;
  };
  // Keep the original compact wall switch, aligned directly below the bed poster.
  wallLightSwitch("bed", BED.x + .02, 1.115, -HD + .005, 0);
  // Minimalist warm brass + linen reading sconce on the open north wall right of the bed poster (clear of bedPoster max.x = 1.49 and east wall x = 2.00; zero real Three.js Light added).
  const bedSconceShadeMat = new THREE.MeshStandardMaterial({ color: "#f6efe2", emissive: "#ffc985", emissiveIntensity: .12, roughness: .75 });
  const bedSconceWashTex = canvasTex(128, 160, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * .5, h * .46, 2, w * .5, h * .5, w * .48);
    g.addColorStop(0, "rgba(255,212,150,.92)"); g.addColorStop(.42, "rgba(255,196,122,.38)"); g.addColorStop(1, "rgba(255,186,110,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const bedSconceWashMat = new THREE.MeshBasicMaterial({ map: bedSconceWashTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, toneMapped: false });
  {
    const sconce = new THREE.Group(); sconce.name = "bed-wall-sconce"; sconce.position.set(1.74, 1.34, -HD); root.add(sconce);
    const sconceBrass = new THREE.MeshStandardMaterial({ color: "#c49e60", roughness: .34, metalness: .66 });
    const brassGeo = mergeGeometries([
      new THREE.CylinderGeometry(.044, .046, .012, 24).rotateX(Math.PI / 2).translate(0, 0, .006),
      new THREE.CylinderGeometry(.009, .009, .072, 12).rotateX(Math.PI / 2).translate(0, 0, .044),
      new THREE.CylinderGeometry(.007, .007, .042, 12).translate(0, .021, .080),
    ], false);
    const brassMesh = new THREE.Mesh(brassGeo, sconceBrass); brassMesh.name = "bed-sconce-brass"; brassMesh.castShadow = true; sconce.add(brassMesh);
    const sconceShade = new THREE.Mesh(new THREE.CylinderGeometry(.042, .062, .125, 28, 1, false).translate(0, .095, .080), bedSconceShadeMat);
    sconceShade.name = "bed-sconce-shade"; sconceShade.castShadow = true; sconce.add(sconceShade);
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(.58, .72), bedSconceWashMat);
    wash.name = "bed-sconce-wash"; wash.position.set(0, .04, .004); wash.renderOrder = 1; sconce.add(wash);
  }
  wallLightSwitch("desk", -HW + .005, 1.06, -.88, Math.PI / 2);
  plate(.086, .086, -HW + .005, .3, -.92, Math.PI / 2, "socket-desk");
  plate(.086, .086, BED.x - BED.w / 2 - .55, .3, -HD + .005, 0, "socket-bed");
  // The bedside lamp's cable: from the back of the lamp base, over the back edge of the table, down behind it, along the floor by the wall, over the skirting board and up
  // into the socket beside the bed, with a small white plug. A gentle curve through real points, 5.6 mm thick.
  { const sx = BED.x - BED.w / 2 - .55, lx = BED.x - BED.w / 2 - .27, lz = north + .27;
    const pts = [[lx, .51, lz - .055], [lx - .02, .505, lz - .205], [lx - .03, .25, lz - .235], [lx - .06, .015, lz - .285], [sx + .1, .006, -HD + .03], [sx + .025, .008, -HD + .025], [sx, .07, -HD + .021], [sx, .1, -HD + .011], [sx, .26, -HD + .008], [sx, .29, -HD + .016]] /* in front of the skirting board, then over its top and up the wall */.map((q) => new THREE.Vector3(...q));
    const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, .0028, 6), new THREE.MeshStandardMaterial({ color: "#3a3a3a", roughness: .6 }));
    cable.name = "lamp-cable"; cable.castShadow = true; root.add(cable);
    add(rb(.032, .042, .026), plateMat, "lamp-plug", sx, .3, -HD + .018, { shadow: false }); }
  // The monitor's cable, to the nearest socket (west wall, 30 cm up, just past the desk's south end): from the back of the monitor neck over the
  // desk's back edge, down the gap behind the desk, along the floor in front of the skirting board, over it and up into the socket.
  { const w = -HW, sz = -.92;
    const pts = [[-1.86, .8, -1.75], [w + .03, .755, -1.72], [w + .015, .5, -1.6], [w + .02, .1, -1.35], [w + .025, .008, -1.1], [w + .025, .008, sz - .05], [w + .021, .07, sz - .005], [w + .011, .1, sz], [w + .008, .26, sz], [w + .016, .29, sz]].map((q) => new THREE.Vector3(...q));
    const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, .0028, 6), new THREE.MeshStandardMaterial({ color: "#2e2f33", roughness: .6 }));
    cable.name = "monitor-cable"; cable.castShadow = true; root.add(cable);
    add(rb(.026, .042, .032), plateMat, "monitor-plug", w + .018, .3, sz, { shadow: false }); }
  plate(.086, .086, -HW + .005, .3, 1.62, Math.PI / 2, "socket-tv");
  // a flush round ceiling light (glows softly; the room light itself is still the fill light)
  // A ring lamp: a slim round tube with a thinner ring inside it, hung on three wires 30 cm below the ceiling, the kind of light younger people
  // choose. It is the real light of the room: the fill light sits at its centre, and a warm pool of light lies on the ceiling above it.
  const ring = new THREE.Group(); ring.name = "ring-lamp"; ring.position.set(0, ROOM.h - .3, .2); root.add(ring);
  const ringMat = new THREE.MeshStandardMaterial({ color: "#f4efe6", emissive: "#ffe9c4", emissiveIntensity: 1, roughness: .38, metalness: .08 });
  ringMat.onBeforeCompile = (sh) => {
    sh.vertexShader = "varying vec3 vRingWN;\n" + sh.vertexShader
      .replace("#include <project_vertex>", "#include <project_vertex>\nvRingWN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = "varying vec3 vRingWN;\n" + sh.fragmentShader
      .replace("#include <color_fragment>", "#include <color_fragment>\nfloat _diffuser = smoothstep(-.16, -.52, vRingWN.y);\ndiffuseColor.rgb = mix(vec3(.14, .145, .165), diffuseColor.rgb, _diffuser);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nfloat _rimMetal = 1. - smoothstep(-.16, -.52, vRingWN.y);\nmetalnessFactor = mix(metalnessFactor, .52, _rimMetal);\nroughnessFactor = mix(.28, .36, _rimMetal);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= smoothstep(-.16, -.52, vRingWN.y) * 1.12;");
  };
  ringMat.customProgramCacheKey = () => "room02-ring-pendant-housing-v1";
  const ringTube = new THREE.Mesh(new THREE.TorusGeometry(.3, .02, 8, 48), ringMat); ringTube.name = "ceiling-light"; ringTube.rotation.x = Math.PI / 2; ring.add(ringTube);
  const ringInner = new THREE.Mesh(new THREE.TorusGeometry(.2, .011, 6, 40), ringMat); ringInner.rotation.x = Math.PI / 2; ring.add(ringInner);
  for (let i = 0; i < 3; i++) { const an = i * Math.PI * 2 / 3 + .5; const w = new THREE.Mesh(new THREE.CylinderGeometry(.0025, .0025, .3, 4), blackMat); w.position.set(Math.cos(an) * .3, .15, Math.sin(an) * .3); ring.add(w); }
  { const canopy = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .02, 20), blackMat); canopy.position.set(0, .29, 0); ring.add(canopy); }
  art("room02-ceiling-glow-v1.webp", { apply: (t) => {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: CEILING_GLOW[live.mood] ?? .5 }));
    g.name = "ceiling-glow"; g.rotation.x = Math.PI / 2; g.position.set(0, ROOM.h - .004, .2); g.renderOrder = 1; root.add(g); ceil.glow = g; redraw();
  } });

  // ---------- polish: soft reflections, contact shadows, wall corner shading, vignette ----------
  // Reflections: a tiny made-up room (warm floor, pale walls, a bright window panel) baked into an environment map, so wood, metal,
  // the monitor bezel and ceramics pick up believable highlights instead of looking like flat plastic. Intensity follows the mood.
  { const e = new THREE.Scene();
    const grad = canvasTex(8, 256, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#fbf6ec"); g.addColorStop(.5, "#d8d0c0"); g.addColorStop(1, "#a88c6a"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
    e.add(new THREE.Mesh(new THREE.BoxGeometry(8, 5, 8), new THREE.MeshBasicMaterial({ map: grad, side: THREE.BackSide })));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), new THREE.MeshBasicMaterial({ color: "#ffffff" })); win.position.set(0, 0, -3.9); e.add(win);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(e, .04).texture; pm.dispose(); }
  const envLevel = { focus: .26, weekend: .2, golden: .2, night: .08, sunday: .22, series: .12 };
  const applyEnv = (name) => root.traverse((o) => {
    if (!o.isMesh) return;
    // Keep the walnut and sage readable in the desk shadow, as in the night film.
    const shell = o.name.startsWith("window-") || /^(wall|floor|ceiling)/.test(o.name);
    const level = o.parent === chair && name === "night" ? 1 : envLevel[name];
    for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial) m.envMapIntensity = shell ? .08 * (level / .26) : level;
  });

  // Contact shadows: a soft dark footprint under each piece, where a real room is darkest (the renderer's shadows cannot reach there).
  const footprintTex = canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h); // alphaMap reads the green channel: white = solid, black = clear
    ctx.fillStyle = "#fff"; ctx.shadowColor = "#fff"; ctx.shadowBlur = 20; ctx.shadowOffsetX = 1000;
    ctx.fillRect(34 - 1000, 34, 60, 60);
  });
  const footprintMat = (op) => new THREE.MeshBasicMaterial({ color: "#1c1510", alphaMap: footprintTex, transparent: true, opacity: op, depthWrite: false, toneMapped: false });
  // Floor, console and sofa contacts share a single draw. Each plane keeps its own strength:
  // the opacity is baked into a per-vertex alpha (RGBA colour attribute), multiplied by the shared alphaMap. The pillow footprint further
  // down stays separate because it needs its own polygon offset.
  const footprintColor = new THREE.Color("#1c1510"), footprintParts = [], footprintNames = [];
  const addFootprint = (name, width, depth, x, y, z, op) => {
    const g = new THREE.PlaneGeometry(width, depth); g.rotateX(-Math.PI / 2); g.translate(x, y, z);
    const count = g.attributes.position.count, colors = new Float32Array(count * 4);
    for (let k = 0; k < count; k++) colors.set([footprintColor.r, footprintColor.g, footprintColor.b, op], k * 4);
    g.setAttribute("color", new THREE.BufferAttribute(colors, 4));
    footprintParts.push(g); footprintNames.push(name);
  };
  for (const [name, op, grow] of [["bed", .5, .1], ["desk", .32, .06], ["chair", .4, .06], ["vinyl-corner", .45, .06], ["sofa", .55, .12], ["tv-unit", .5, .07], ["bookshelf", .5, .07], ["floor-plant", .5, .06]]) {
    const o = root.getObjectByName(name); if (!o) continue;
    const b = new THREE.Box3().setFromObject(o);
    addFootprint(name, b.max.x - b.min.x + grow * 2, b.max.z - b.min.z + grow * 2, (b.min.x + b.max.x) / 2, .0075, (b.min.z + b.max.z) / 2, op);
  }
  { // the turntable sits on the console top, so it gets its own soft footprint on that surface
    const b = new THREE.Box3().setFromObject(vin.getObjectByName("turntable-plinth"));
    addFootprint("turntable", b.max.x - b.min.x + .05, b.max.z - b.min.z + .05, (b.min.x + b.max.x) / 2, .5008, (b.min.z + b.max.z) / 2, .34);
  }
  addFootprint("travel-bag", .58, .42, travelBagSpot.x, .002, travelBagSpot.z, .52);
  const bagShadow = footprintParts[footprintParts.length - 1];
  bagShadow.translate(-travelBagSpot.x, 0, -travelBagSpot.z).rotateY(travelBagSpot.yaw).translate(travelBagSpot.x, 0, travelBagSpot.z);
  addFootprint("diamond-seat", .33, .57, 1.302, .441, .58, .79);
  addFootprint("lumbar-seat", .33, .70, 1.302, .441, 1.18, .79);
  {
    pair.updateMatrix();
    pair.children.forEach((shoe, i) => {
      footprintParts.push(soleShadow(shoe, sole, footprintColor));
      footprintNames.push(i === 0 ? "left-flip-flop" : "right-flip-flop");
    });
    const merged = mergeGeometries(footprintParts, false);
    footprintParts.forEach((g) => g.dispose());
    const m = new THREE.Mesh(merged, new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true, alphaMap: footprintTex, transparent: true, depthWrite: false, toneMapped: false }));
    m.name = "contact-shadows"; m.renderOrder = 1; m.userData.footprints = footprintNames; root.add(m);
  }
  // Mattress contacts only. Shadows over the curved duvet are baked into its vertices above.
  for (const [name, surfaceY, op, grow, shift] of [["bed-pillow", BED.top + .004, .55, .07, .02], ["bed-pillow-2", BED.top + .004, .5, .07, -.02]]) {
    const o = root.getObjectByName(name); if (!o) continue;
    const b = new THREE.Box3().setFromObject(o), m = new THREE.Mesh(new THREE.PlaneGeometry(b.max.x - b.min.x + grow * 2, b.max.z - b.min.z + grow * 2), footprintMat(op));
    m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.material.polygonOffsetUnits = -2;
    m.name = "contact-" + name; m.rotation.x = -Math.PI / 2; m.position.set((b.min.x + b.max.x) / 2 + shift, surfaceY ?? b.min.y + .01, (b.min.z + b.max.z) / 2 + shift); m.renderOrder = 2; root.add(m);
  }
  // Corners: a faint gradient where walls meet the floor, the ceiling and each other, the way real rooms hold a little shade.
  const edgeTex = (dir) => canvasTex(4, 64, (ctx, w, h) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, dir ? "#000" : "#fff"); g.addColorStop(1, dir ? "#fff" : "#000"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  const shadeStrip = (w, h, x, y, z, rotY, tex, op, name) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ alphaMap: tex, color: "#2a1d10", transparent: true, opacity: op, depthWrite: false, toneMapped: false }));
    m.name = name; m.position.set(x, y, z); m.rotation.y = rotY; m.renderOrder = 1; root.add(m);
  };
  const upTex = edgeTex(1), downTex = edgeTex(0), e = .004;
  for (const [len, x, z, rot, id] of [[ROOM.w, 0, -HD + e, 0, "n"], [ROOM.w, 0, HD - e, Math.PI, "s"], [ROOM.d, HW - e, 0, -Math.PI / 2, "e"], [ROOM.d, -HW + e, 0, Math.PI / 2, "w"]]) {
    shadeStrip(len, .55, x, .08 + .275, z, rot, upTex, .3, "corner-floor-" + id); // dark at the bottom edge
    shadeStrip(len, .5, x, ROOM.h - .25, z, rot, downTex, .22, "corner-ceiling-" + id);
  }

  // ---------- daylight ----------
  const hemi = new THREE.HemisphereLight("#e8f0f8", "#d6c6aa", 1.45); scene.add(hemi);
  const sun = new THREE.DirectionalLight("#fff3df", 2.3);
  sun.position.set(1.1, 2.3, -HD - 2.2); sun.target.position.set(-.1, .4, 1.0);
  sun.castShadow = true; sun.shadow.mapSize.set(compact ? 1024 : 2048, compact ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: .5, far: 12 });
  sun.shadow.bias = -.0005; sun.shadow.normalBias = .02; sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  const fill = new THREE.PointLight("#ffe9cf", 7, 7, 2); fill.position.set(0, ROOM.h - .32, .2); scene.add(fill); // at the ring lamp's centre
  // A single soft spot over the desk, the way Room 01 lights the picture above its shelf: a narrow pool of warm light with a 512 shadow
  // map, so the desk edge, the keyboard and the mug get a real light-to-dark transition instead of another flat fill (DSH, plan 3).
  // It comes from a small recessed downlight in the ceiling, so the pool and the scallop on the wall have a visible source.
  const deskSpot = new THREE.SpotLight("#ffe3bd", 0, 3.2, .5, .72, 2);
  deskSpot.position.set(-1.55, ROOM.h - .03, -1.75);
  deskSpot.target.position.set(-1.7, .76, -1.75);
  deskSpot.castShadow = true;
  deskSpot.shadow.mapSize.set(512, 512);
  deskSpot.shadow.bias = -.0006; deskSpot.shadow.normalBias = .02; deskSpot.shadow.radius = 6;
  scene.add(deskSpot, deskSpot.target);
  const downlightTrim = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .012, 24), new THREE.MeshStandardMaterial({ color: "#f2efe8", roughness: .5 }));
  downlightTrim.name = "desk-downlight"; downlightTrim.position.set(-1.55, ROOM.h - .006, -1.75); scene.add(downlightTrim);
  const downlightLens = new THREE.Mesh(new THREE.CircleGeometry(.035, 24), new THREE.MeshStandardMaterial({ color: "#fff6e6", emissive: "#ffe3bd", emissiveIntensity: 0 }));
  downlightLens.rotation.x = Math.PI / 2; downlightLens.position.set(-1.55, ROOM.h - .013, -1.75); scene.add(downlightLens);
  // More light (Paul 2026-10-23: "this one gives it atmosphere", and a photo of the black track light with round spot heads at home): a short black track
  // in front of the window with four round heads on small yokes, each turned towards something. Three really light it (the house plaque, the bed, the print
  // by the window: a soft scallop on the wall, like the desk downlight); the second looks at the rug for the picture. The spots cast no shadows, so each
  // costs one extra light and nothing more.
  const trackBlack = new THREE.MeshStandardMaterial({ color: "#1d1e21", roughness: .5, metalness: .2 });
  const lensMat = new THREE.MeshStandardMaterial({ color: "#fff6e6", emissive: "#ffe3bd", emissiveIntensity: 0 });
  const TRACK_Z = -HD + .4, trackY = ROOM.h - .012; // along the window wall, in front of the window and well away from the ring lamp
  { const rail = new THREE.Mesh(new THREE.BoxGeometry(1.7, .024, .03), trackBlack); rail.name = "ceiling-track"; rail.position.set(0, trackY, TRACK_Z); scene.add(rail); }
  const trackHeads = [[-.7, [-1.45, 1.8, -HD + .02], "#ffe3bd"], [-.25, [-.3, .3, -1.2], null], [.25, [1.2, .5, -1.5], "#ffe0b5"], [.7, [1.3, 1.5, -HD + .02], "#ffe3bd"]]; // the plaque, the rug, the bed, the print by the window
  const roomSpots = [];
  for (const [hx, [tx, ty, tz], col] of trackHeads) { // hx: the head's place along the track
    const head = new THREE.Group(); head.name = "track-head"; head.position.set(hx, trackY - .02, TRACK_Z); scene.add(head);
    head.lookAt(new THREE.Vector3(tx, ty, tz)); // local +z now points at the target
    const yoke = new THREE.Mesh(new THREE.BoxGeometry(.012, .05, .05), trackBlack); yoke.position.set(0, .02, 0); head.add(yoke);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(.034, .034, .11, 20), trackBlack); can.rotation.x = Math.PI / 2; can.position.z = .05; head.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(.028, 20), lensMat); lens.position.z = .106; head.add(lens);
    if (col) { const sp = new THREE.SpotLight(col, 0, 3.8, .5, .75, 2); sp.position.copy(head.position); sp.target.position.set(tx, ty, tz); scene.add(sp, sp.target); roomSpots.push(sp); }
  }
  // Paul 2026-11-19: a matching recessed downlight on the bed side, the desk downlight mirrored across the room (same trim and lens), for symmetry. It lights
  // the bed below it with one shadowless spot and is on the bedside switch with the track (its lens glow and strength follow the track spots).
  const bedDownlightTrim = new THREE.Mesh(downlightTrim.geometry, downlightTrim.material); bedDownlightTrim.name = "bed-downlight";
  bedDownlightTrim.position.set(1.55, ROOM.h - .006, -1.75); scene.add(bedDownlightTrim);
  const bedDownlightLens = new THREE.Mesh(downlightLens.geometry, lensMat); bedDownlightLens.name = "bed-downlight-lens";
  bedDownlightLens.rotation.x = Math.PI / 2; bedDownlightLens.position.set(1.55, ROOM.h - .013, -1.75); scene.add(bedDownlightLens);
  const bedDownSpot = new THREE.SpotLight("#ffe3bd", 0, 3.2, .55, .8, 2); bedDownSpot.name = "bed-downlight-spot"; bedDownSpot.position.set(1.55, ROOM.h - .03, -1.75);
  bedDownSpot.target.position.set(1.5, .5, -1.75); scene.add(bedDownSpot, bedDownSpot.target);

  // ---------- four moods: each one sets the window, daylight, room fill and the lamps that really glow ----------
  // The bedside lamp and the screen are real lights (no shadows, short reach), so a dark mood is lit by what is on in the room.
  const shade = root.getObjectByName("lamp-shade"), shadePos = shade.getWorldPosition(new THREE.Vector3());
  const bedLamp = new THREE.PointLight("#ffc98a", 0, 3.2, 2); bedLamp.position.copy(shadePos).add(new THREE.Vector3(0, -.02, 0)); scene.add(bedLamp);
  const monitor = root.getObjectByName("monitor-screen"), monitorPos = monitor.getWorldPosition(new THREE.Vector3());
  const screenLight = new THREE.PointLight("#c6cdf0", 0, 3, 2); screenLight.position.copy(monitorPos).add(new THREE.Vector3(.35, 0, 0)); scene.add(screenLight);
  const ledStrip = root.getObjectByName("led-strip"), ledGlow = root.getObjectByName("led-glow"), ceilingLight = root.getObjectByName("ceiling-light");
  const tvFace = root.getObjectByName("tv-screen");
  tvFace.material.emissive.set("#ffffff");
  // Designer pass (Paul, 2026-12-29: make the TV corner prettier and let one time of day show a game on it). Both big pictures are drawn on first use,
  // not at load, so the first screen pays nothing for them. No words, no logos, no real game or film.
  const hz = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  const drawTvFilm = (ctx, w, h) => { // a wide film still: a dusk over ridges, a lone cabin with one lit window, letterboxed
    const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#102c3d"); sky.addColorStop(.42, "#3b6670"); sky.addColorStop(.66, "#e2a066"); sky.addColorStop(.8, "#f4c88a"); sky.addColorStop(1, "#8a5a46");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(w * .62, h * .66, 0, w * .62, h * .66, h * .55); sun.addColorStop(0, "rgba(255,214,150,.75)"); sun.addColorStop(1, "rgba(255,200,130,0)"); ctx.fillStyle = sun; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#fff0c8"; ctx.beginPath(); ctx.arc(w * .62, h * .66, h * .028, 0, Math.PI * 2); ctx.fill();
    for (const [x, y, rw, a] of [[.3, .34, .22, .22], [.72, .42, .26, .18], [.5, .52, .3, .2]]) { ctx.fillStyle = `rgba(255,205,150,${a})`; ctx.beginPath(); ctx.ellipse(w * x, h * y, w * rw, h * .012, 0, 0, Math.PI * 2); ctx.fill(); }
    const ridge = (base, amp, seed, color) => {
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w + 14; x += 14) ctx.lineTo(x, base - amp * (Math.sin(x * .006 + seed) * .5 + Math.sin(x * .013 + seed * 2.1) * .3 + .6));
      ctx.lineTo(w + 14, h); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.save(); ctx.clip(); // the mist stays inside the ridge
      const m = ctx.createLinearGradient(0, base - amp, 0, base + 24); m.addColorStop(0, "rgba(255,205,150,0)"); m.addColorStop(1, "rgba(255,205,150,.2)"); ctx.fillStyle = m; ctx.fillRect(0, base - amp, w, h); ctx.restore();
    };
    ridge(h * .70, h * .12, 1, "#7a6f82"); ridge(h * .76, h * .12, 4, "#4a5266"); ridge(h * .83, h * .1, 7, "#262f42"); ridge(h * .92, h * .08, 2, "#10151f");
    ctx.fillStyle = "#0b0f17"; // a cabin on the near ridge, one window lit
    ctx.fillRect(w * .2, h * .8, w * .06, h * .045); ctx.beginPath(); ctx.moveTo(w * .19, h * .8); ctx.lineTo(w * .23, h * .765); ctx.lineTo(w * .27, h * .8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffcf7a"; ctx.fillRect(w * .225, h * .812, w * .014, h * .016);
    for (let i = 0; i < 9; i++) { const x = w * (.1 + i * .012 + hz(i, 5) * .01), t = h * (.76 + hz(i, 6) * .05); ctx.fillStyle = "#0b0f17"; ctx.beginPath(); ctx.moveTo(x, h * .86); ctx.lineTo(x - w * .008, t + h * .06); ctx.lineTo(x, t); ctx.lineTo(x + w * .008, t + h * .06); ctx.closePath(); ctx.fill(); }
    const v = ctx.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, h * .95); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.5)"); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { ctx.fillStyle = `rgba(255,255,255,${hz(i, 8) * .05})`; ctx.fillRect(hz(i, 9) * w, hz(i, 10) * h, 1.4, 1.4); }
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h * .13); ctx.fillRect(0, h * .87, w, h * .13); // a 2.4 : 1 frame inside the 16 : 9 panel
  };
  const drawTvPlay = (ctx, w, h) => { // Next-gen cyberpunk night-skyline 2P co-op action frame matching the room's late-night game theme (no words, no logos)
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#05071b"); sky.addColorStop(.38, "#121a49"); sky.addColorStop(.72, "#243b74"); sky.addColorStop(1, "#0d1633");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    const halo = (x, y, r, rgb, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
    for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(215,235,255,${.2 + hz(i, 3) * .6})`; const s = .8 + hz(i, 4) * 1.5; ctx.fillRect(hz(i, 1) * w, hz(i, 2) * h * .42, s, s); }
    halo(w * .52, h * .48, w * .45, "85,175,255", .20);
    halo(w * .24, h * .56, w * .28, "255,105,180", .16);
    // Distant illuminated cyber-city skyline (echoing desk monitor night cityscape)
    for (let i = 0; i < 22; i++) {
      const bw = w * (.035 + hz(i, 11) * .045), bh = h * (.14 + hz(i, 12) * .32), bx = (i / 22) * w * 1.02 - w * .01, by = h * .66 - bh;
      ctx.fillStyle = i % 3 ? "#0c122d" : "#141d42"; ctx.fillRect(bx, by, bw, bh + h * .1);
      ctx.fillStyle = i % 2 ? "rgba(92,225,255,.55)" : "rgba(255,155,95,.5)";
      for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if (hz(i * 19 + r, c + 2) > .45) ctx.fillRect(bx + 4 + c * (bw * .28), by + 8 + r * (bh * .13), bw * .16, 3);
      if (hz(i, 14) > .55) { ctx.fillStyle = i % 2 ? "#42e8ff" : "#ff5fa8"; ctx.fillRect(bx + bw * .1, by, bw * .8, 2.5); }
    }
    // Perspective neon arena deck / bridge
    const plat = ctx.createLinearGradient(0, h * .66, 0, h);
    plat.addColorStop(0, "#182852"); plat.addColorStop(1, "#090f24");
    ctx.fillStyle = plat; ctx.fillRect(0, h * .66, w, h * .34);
    ctx.strokeStyle = "rgba(84,220,255,.28)"; ctx.lineWidth = 1.4;
    for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(w * .5 + i * w * .04, h * .66); ctx.lineTo(w * .5 + i * w * .15, h); ctx.stroke(); }
    for (const yFrac of [.69, .74, .81, .90]) { ctx.beginPath(); ctx.moveTo(0, h * yFrac); ctx.lineTo(w, h * yFrac); ctx.stroke(); }
    ctx.strokeStyle = "#56e6ff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, h * .66); ctx.lineTo(w, h * .66); ctx.stroke();

    // Floating holographic boss core in upper-right arena with glowing rings
    const bx = w * .70, by = h * .40, br = h * .095;
    halo(bx, by, br * 2.8, "255,95,175", .42);
    halo(bx, by, br * 1.6, "110,230,255", .5);
    ctx.strokeStyle = "rgba(255,115,190,.82)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(bx, by, br * 1.45, br * .45, -.28, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(95,235,255,.82)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(bx, by, br * 1.25, br * .42, .45, 0, Math.PI * 2); ctx.stroke();
    const core = ctx.createLinearGradient(bx, by - br, bx, by + br); core.addColorStop(0, "#ffffff"); core.addColorStop(.5, "#ff78be"); core.addColorStop(1, "#6b4cff");
    ctx.fillStyle = core; ctx.beginPath(); ctx.moveTo(bx, by - br); ctx.lineTo(bx + br * .7, by); ctx.lineTo(bx, by + br); ctx.lineTo(bx - br * .7, by); ctx.closePath(); ctx.fill();

    // Two sleek co-op action silhouettes (P1 amber-coral dash + P2 cyber-cyan energy slash)
    const drawFighter = (fx, fy, sc, glowRgb, mainCol, capeDir) => {
      halo(fx, fy, 48 * sc, glowRgb, .55);
      ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.beginPath(); ctx.ellipse(fx, h * .76, 28 * sc, 6 * sc, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = mainCol;
      ctx.beginPath(); ctx.moveTo(fx, fy - 24 * sc); ctx.lineTo(fx - 26 * sc * capeDir, fy + 16 * sc); ctx.lineTo(fx - 6 * sc * capeDir, fy + 20 * sc); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#161c36"; ctx.beginPath(); ctx.roundRect(fx - 11 * sc, fy - 20 * sc, 22 * sc, 36 * sc, 7 * sc); ctx.fill();
      ctx.fillStyle = mainCol; ctx.beginPath(); ctx.arc(fx, fy - 28 * sc, 11 * sc, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(fx + 2 * sc, fy - 30 * sc, 8 * sc, 3.5 * sc);
    };
    drawFighter(w * .28, h * .68, 1.05, "255,148,88", "#ff9654", 1);
    ctx.strokeStyle = "rgba(86,230,255,.78)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(w * .45, h * .55, h * .14, -.9, 1.1); ctx.stroke();
    drawFighter(w * .42, h * .58, .92, "86,230,255", "#56e6ff", 1);

    // Console Action HUD (100% icon & bar only, zero words/logos)
    const hudPlate = (x, y, pw, ph, r = 8) => { ctx.fillStyle = "rgba(6,10,26,.72)"; ctx.strokeStyle = "rgba(130,210,255,.28)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x, y, pw, ph, r); ctx.fill(); ctx.stroke(); };
    // Top-left P1 & P2 HP/Energy bars
    hudPlate(w * .025, h * .038, w * .23, h * .105);
    ctx.fillStyle = "#ff9654"; ctx.beginPath(); ctx.arc(w * .055, h * .073, h * .02, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(w * .082, h * .061, w * .152, h * .017);
    ctx.fillStyle = "#ff789f"; ctx.fillRect(w * .082, h * .061, w * .126, h * .017);
    ctx.fillStyle = "#56e6ff"; ctx.beginPath(); ctx.arc(w * .055, h * .116, h * .017, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(w * .082, h * .106, w * .152, h * .014);
    ctx.fillStyle = "#56e6ff"; ctx.fillRect(w * .082, h * .106, w * .136, h * .014);
    // Top-center Boss bar
    hudPlate(w * .33, h * .038, w * .34, h * .048, 6);
    ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.fillRect(w * .35, h * .054, w * .30, h * .015);
    const bossGrad = ctx.createLinearGradient(w * .35, 0, w * .60, 0); bossGrad.addColorStop(0, "#ff5ca8"); bossGrad.addColorStop(1, "#ff9f5a");
    ctx.fillStyle = bossGrad; ctx.fillRect(w * .35, h * .054, w * .21, h * .015);
    // Bottom-left circular radar minimap
    const rx = w * .085, ry = h * .855, rr = h * .095;
    ctx.fillStyle = "rgba(6,12,30,.76)"; ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(86,230,255,.55)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "rgba(86,230,255,.18)"; ctx.beginPath(); ctx.moveTo(rx, ry); ctx.arc(rx, ry, rr * .9, -1.2, -.4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ff9654"; ctx.beginPath(); ctx.arc(rx - rr * .25, ry + rr * .15, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff5ca8"; ctx.beginPath(); ctx.arc(rx + rr * .35, ry - rr * .3, 5, 0, Math.PI * 2); ctx.fill();
    // Bottom-right 4 weapon/skill quick slots
    for (let i = 0; i < 4; i++) {
      const sx = w * (.72 + i * .064), sy = h * .84, sw = h * .085;
      hudPlate(sx, sy, sw, sw, 8);
      if (i === 1) { ctx.strokeStyle = "#56e6ff"; ctx.lineWidth = 2.5; ctx.strokeRect(sx + 2, sy + 2, sw - 4, sw - 4); }
      ctx.fillStyle = ["#ff9654", "#56e6ff", "#ff6ea8", "#b394ff"][i];
      ctx.beginPath(); ctx.arc(sx + sw / 2, sy + sw / 2, sw * .22, 0, Math.PI * 2); ctx.fill();
    }
    const v = ctx.createRadialGradient(w / 2, h / 2, h * .38, w / 2, h / 2, h); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.46)"); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(0,0,0,.06)"; for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
  };
  const tvTex = {
    game: canvasTex(512, 288, (ctx, w, h) => { // Sleek console home UI with mini painted cover cards & glowing active selection frame (no words, no logos)
      const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0b1130"); g.addColorStop(.55, "#191c48"); g.addColorStop(1, "#29184a"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const cards = [
        [28, 60, 148, 148, "#1b2f6e", "#56e6ff", "city", true],
        [190, 60, 88, 70, "#9e3462", "#ffb482", "track", false],
        [190, 138, 88, 70, "#b86b28", "#ffe396", "court", false],
        [288, 60, 88, 70, "#216e66", "#8ef2d2", "ring", false],
        [288, 138, 88, 70, "#473799", "#b9a6ff", "moon", false],
        [386, 60, 96, 148, "#1d2a4a", "#6ec2ff", "cube", false],
      ];
      for (const [x, y, ww, hh, bg, acc, kind, active] of cards) {
        const cg = ctx.createLinearGradient(x, y, x + ww, y + hh); cg.addColorStop(0, bg); cg.addColorStop(1, "#0e1328");
        ctx.fillStyle = cg; ctx.beginPath(); ctx.roundRect(x, y, ww, hh, 10); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, ww, hh, 10); ctx.clip();
        ctx.fillStyle = acc; ctx.strokeStyle = acc; ctx.globalAlpha = .82;
        if (kind === "city") {
          for (let b = 0; b < 6; b++) { const bh = hh * (.28 + (b % 3) * .16); ctx.fillRect(x + 12 + b * 21, y + hh - bh - 16, 15, bh); }
          ctx.fillStyle = "#ff6ea8"; ctx.beginPath(); ctx.arc(x + ww * .74, y + hh * .32, 16, 0, Math.PI * 2); ctx.fill();
        } else if (kind === "track") {
          ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 8, y + hh); ctx.lineTo(x + ww * .45, y + hh * .44); ctx.lineTo(x + ww * .55, y + hh * .44); ctx.lineTo(x + ww - 8, y + hh); ctx.stroke();
          ctx.beginPath(); ctx.arc(x + ww * .5, y + hh * .34, 11, 0, Math.PI * 2); ctx.fill();
        } else if (kind === "court") {
          ctx.beginPath(); ctx.arc(x + ww * .34, y + hh * .38, 12, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = 3; ctx.strokeRect(x + ww * .56, y + hh * .30, 18, 14);
        } else if (kind === "ring") {
          ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + ww * .5, y + hh * .5, 18, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(x + ww * .5, y + hh * .5, 7, 0, Math.PI * 2); ctx.fill();
        } else if (kind === "moon") {
          ctx.beginPath(); ctx.arc(x + ww * .66, y + hh * .36, 11, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(x + 8, y + hh); ctx.lineTo(x + ww * .42, y + hh * .48); ctx.lineTo(x + ww * .85, y + hh); ctx.fill();
        } else {
          ctx.lineWidth = 3; ctx.strokeRect(x + ww * .28, y + hh * .34, ww * .44, ww * .44);
          ctx.beginPath(); ctx.arc(x + ww * .5, y + hh * .56, 10, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        if (active) { ctx.strokeStyle = "#70dfff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x - 3, y - 3, ww + 6, hh + 6, 12); ctx.stroke(); }
      }
      ctx.fillStyle = "rgba(255,255,255,.78)"; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(36 + i * 24, 28, 6, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#56e6ff"; ctx.beginPath(); ctx.arc(w - 42, 28, 11, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.beginPath(); ctx.roundRect(28, 230, 148, 12, 6); ctx.fill();
    }),
    film: null, play: null,
  };
  const tvTexOf = (mode) => (tvTex[mode] ??= canvasTex(1024, 576, mode === "play" ? drawTvPlay : drawTvFilm));
  // The TV lights its corner: a soft halo on the wall behind the panel and a pool of screen light on the floor in front. Two flat additive planes,
  // hidden while the TV is off, so the dark room is lit by what is on, not by a new light.
  const tvUnit = root.getObjectByName("tv-unit"); // the glow planes sit in their own group at the same place, so the cabinet's own bounds stay what they were
  const tvLight = new THREE.Group(); tvLight.name = "tv-light"; tvLight.position.copy(tvUnit.position); tvLight.rotation.copy(tvUnit.rotation); root.add(tvLight);
  const tvGlowMap = canvasTex(128, 128, (ctx, w, h) => { const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.35, "rgba(255,255,255,.45)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); });
  const tvGlowMat = () => new THREE.MeshBasicMaterial({ map: tvGlowMap, color: "#ffffff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const tvBias = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.2), tvGlowMat()); tvBias.name = "tv-bias-light"; tvBias.position.set(0, .76, -.185); tvBias.visible = false; tvBias.renderOrder = 2; tvLight.add(tvBias);
  const tvSpill = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5).rotateX(-Math.PI / 2), tvGlowMat()); tvSpill.name = "tv-floor-spill"; tvSpill.position.set(0, .03, .85); tvSpill.visible = false; tvSpill.renderOrder = 2; tvLight.add(tvSpill);
  const TV_GLOW = { film: { tint: "#ffa66a", bias: .7, spill: .3 }, play: { tint: "#6ec8ff", bias: 1.25, spill: .62 }, game: { tint: "#7d92ff", bias: .95, spill: .45 } };
  const consoleLed = root.getObjectByName("game-console-light"), padLed = root.getObjectByName("game-pad-light"), dockLed = root.getObjectByName("game-pad-dock-light"), tvStandbyLed = root.getObjectByName("tv-standby-led");
  const applyTv = (moodName) => { // "auto": a film on the weekend and series moods, a game in the late-night game mood, off otherwise; the visitor can force it
    const mode = chosen.tv === "auto" ? (moodName === "weekend" || moodName === "series" ? "film" : moodName === "night" ? "play" : "off") : chosen.tv;
    tvShort.stop();
    tvShort.sync(mode === "film", lang);
    const on = mode !== "off", gaming = mode === "play" || mode === "game", glow = TV_GLOW[mode], k = MOODS[moodName]?.time === "night" ? 1 : .3; // a lit screen glows less in daylight
    tvFace.material.emissiveMap = on ? (mode === "game" ? tvTex.game : tvTexOf(mode)) : null; tvFace.material.emissiveIntensity = !on ? 0 : mode === "play" ? 1.05 : .9; tvFace.material.needsUpdate = true;
    for (const [m, level] of [[tvBias, glow?.bias], [tvSpill, glow?.spill]]) { m.visible = on; if (on) { m.material.color.set(glow.tint); m.material.opacity = level * k; } }
    if (tvStandbyLed) { const sc = on ? (gaming ? "#56e0ff" : "#b8e6ff") : "#e04040"; tvStandbyLed.material.color.set(sc); tvStandbyLed.material.emissive.set(sc); tvStandbyLed.material.emissiveIntensity = on ? 1.15 : .9; }
    if (consoleLed) { const cc = gaming ? "#4aa8ff" : "#f0963a"; consoleLed.material.color.set(cc); consoleLed.material.emissive.set(cc); consoleLed.material.emissiveIntensity = mode === "play" ? 3 : gaming ? 2.2 : .85; }
    if (padLed) padLed.material.emissiveIntensity = mode === "play" ? 3.2 : gaming ? 2.2 : .65;
    if (dockLed) dockLed.material.emissiveIntensity = mode === "play" ? 2.6 : gaming ? 1.8 : .6;
  };
  const blindFabric = root.getObjectByName("blind-fabric"), blindBar = root.getObjectByName("blind-bar");
  const setBlind = (drop) => { blindFabric.scale.y = drop / .18; blindFabric.position.y = wTop - drop / 2; blindBar.position.y = wTop - drop; };
  const MOODS = {
    focus:   { time: "day",   sky: "#ffffff", bg: "#d9d4c8", exposure: 1.20, hemi: [1.05, "#e8f0f8", "#d6c6aa"], sun: [2.3, "#fff3df", 2.3], fill: [4.8, "#ffe9cf"],
               bedLamp: 0, shade: .12, screen: .4, led: .6, glow: .35, ceiling: .35, monitor: 1, tv: 0, blind: .18, deskSpot: 3.4, ledCol: "#ffb066", screenCol: "#c6cdf0" },
    weekend: { time: "day",   sky: "#efe5d8", bg: "#d6cbbb", exposure: 1.08, hemi: [.85, "#f3e6d4", "#cdb79a"], sun: [1.1, "#ffe2b8", 2.3], fill: [4.5, "#ffcf96"],
               bedLamp: 3, shade: .9, screen: 0, led: .25, glow: .15, ceiling: .1, monitor: 1, tv: .9, blind: .45, deskSpot: 2.4, ledCol: "#ffb066", screenCol: "#c6cdf0" },
    // Golden hour: the painted day view warmed to late afternoon, a low orange sun that throws the window's long shadows across the floor, the blind open, one lamp just coming on
    golden:  { time: "day",   sky: "#ffcf9a", bg: "#d5bf9f", exposure: 1.12, hemi: [.66, "#ffdcb4", "#c7a578"], sun: [4.6, "#ffa650", 3.68], sunFrom: [-3.4, -4.28], sunTo: [0, 1.2, 0], /* aimed at the middle of the room, so its shadow map covers every wall */ fill: [3.4, "#ffc487"],
               bedLamp: 1.6, shade: .55, screen: 0, led: .45, glow: .2, ceiling: 0, monitor: 1, tv: 0, blind: .08, deskSpot: 2.0, ledCol: "#ffb066", screenCol: "#c6cdf0" },
    night:   { time: "night", sky: "#ffffff", bg: "#1d2230", exposure: 1.05, hemi: [.44, "#7d8fb8", "#3a3442"], sun: [0, "#9db4ff", 2.3], fill: [1.5, "#ffcf9a"],
               bedLamp: .7, shade: 1.45, screen: 1.88, led: .94, glow: .25, ceiling: 0, monitor: 1.3, tv: 0, blind: .18, deskSpot: 4.2, deskPool: 3.65, ledCol: "#8f7bff", screenCol: "#8f9bff" }, // keep the violet wash local to the desk
    // Sunday, just after sunrise (Paul 2027-01-01: the three daytime moods looked alike): the room is still in cool blue-grey shade and one low peach beam comes in from the right, under the blind, across the desk wall.
    sunday:  { time: "day",   sky: "#ffe9dc", bg: "#cfcdd0", exposure: 1.1, hemi: [1.02, "#eceaf0", "#d2c2b0"], sun: [5.2, "#ffc592", 1.98], sunFrom: [2.9, -4.7], sunTo: [-.3, 1.0, 0], fill: [1.2, "#ffe2c8"],
               bedLamp: 0, shade: .1, screen: 0, led: 0, glow: 0, ceiling: 0, monitor: 1, tv: 0, blind: .46, deskSpot: 1.8, ledCol: "#ffb066", screenCol: "#c6cdf0" },
    // Room 01's 追劇夜 (series night), now here too: ceiling light off, the TV playing, the amber strip and one warm lamp, the blind drawn most of the way
    series:  { time: "night", sky: "#ffffff", bg: "#1b2030", exposure: 1.12, hemi: [.62, "#7a86ad", "#4a4350"], sun: [0, "#9db4ff", 2.3], fill: [0, "#ffb978"], // the fill light sits at the ceiling ring; turn it off with the fixture
               bedLamp: 3, shade: .9, screen: .8, led: 1.7, glow: .6, ceiling: 0, monitor: 1, tv: 1.2, blind: .5, deskSpot: 1.7, ledCol: "#ff9a55", screenCol: "#c6cdf0" },
  };
  // Paul 2026-12-29: the desk screen's far purple city night is a fixture of the room. It used to dim with the mood (45, 60, 55 and 20 percent in the weekend, golden hour, series and Sunday moods),
  // so it nearly vanished by day; now it keeps the same brightness in every mood (a touch brighter at night) and only the visitor's own screen choice or the random room swaps it.
  // How much the turntable power lamp glows per mood: barely visible in daylight, a warm pin-light at night and in series night.
  const TURNTABLE_LED = { focus: .18, weekend: .5, golden: .9, night: 3.2, sunday: .1, series: 2.2 };
  const TURNTABLE_GLOW = { focus: .03, weekend: .07, golden: .12, night: .34, sunday: .01, series: .26 };
  let mood = "focus";
  const switchOverrides = { bed: null, desk: null };
  const refreshSwitchRockers = () => {
    const defaults = { bed: MOODS[mood].deskSpot > 0, desk: MOODS[mood].deskSpot > 0 };
    for (const name of ["bed", "desk"]) {
      const on = switchOverrides[name] ?? defaults[name];
      switchRockers[name].rotation.x = on ? -.14 : .14;
      // Locator line glows only while its track-light load is off, like a contemporary US paddle switch.
      if (switchLocatorMats[name]) switchLocatorMats[name].emissiveIntensity = on ? 0 : .85;
    }
  };
  toggleLightSwitch = (name) => {
    if (name !== "bed" && name !== "desk") return false;
    const preset = MOODS[mood], defaults = { bed: preset.deskSpot > 0, desk: preset.deskSpot > 0 };
    // The bedside wall paddle controls the ceiling track, not the bedside lamp; the desk lamp stays locally controlled.
    switchOverrides[name] = !(switchOverrides[name] ?? defaults[name]);
    if (name === "bed") {
      const on = switchOverrides.bed;
      for (const sp of roomSpots) sp.intensity = on ? preset.deskSpot * .7 : 0;
      bedDownSpot.intensity = on ? preset.deskSpot * .7 : 0;
      lensMat.emissiveIntensity = on ? preset.deskSpot * .4 : 0;
    } else {
      deskSpot.intensity = switchOverrides.desk ? (preset.deskPool ?? preset.deskSpot) : 0;
      downlightLens.material.emissiveIntensity = switchOverrides.desk ? preset.deskSpot * .4 : 0;
    }
    refreshSwitchRockers(); render(); return true;
  };
  // The strip's colour follows the mood unless the visitor picked one ("auto"): amber by day, violet for the late-night game, deeper amber for the series night
  function applyLed() {
    const m = MOODS[mood], auto = chosen.led === "auto", c = auto ? m.ledCol : CHOICES.led[chosen.led];
    ledStrip.material.color.set(c); ledStrip.material.emissive.set(c); ledGlow.material.color.set(c); screenLight.color.set(auto ? m.screenCol : c);
  }
  // Series night: the phone lies face up and its screen lights a notification every ~16 s (a 3.4 s pulse: rise, hold, fade). The room renders on
  // demand, so the pulse drives its own few frames; with reduced motion the screen just stays lit. Leaving the mood flips it back face down.
  const PHONE_IDLE = 0.03, PHONE_NOTIFY = 1.1, PHONE_GLOW = 0.85;
  let phonePulseTimer = 0, phonePulseRun = 0;
  function stopPhonePulse() { clearTimeout(phonePulseTimer); phonePulseTimer = 0; phonePulseRun += 1; }
  function applyBedsidePhone(name) {
    stopPhonePulse();
    const phone = root.getObjectByName("bedside-phone"), mat = phone?.userData.screenMat, glowMat = phone?.userData.glowMat;
    if (!phone || !mat || !glowMat) return;
    const lit = name === "series", music = name === "night", sent = name === "sunday"; // Sunday: a message just sent, a steady screen
    phone.rotation.z = lit || music || sent ? Math.PI : 0;
    phone.userData.screenMesh.visible = lit || music || sent;
    phone.userData.glowMesh.visible = lit;
    mat.emissiveMap = music ? (phone.userData.moon ??= moonScreen()) : phone.userData.notification;
    mat.emissiveIntensity = music ? .6 : sent ? .9 : lit ? (reducedMotion() ? PHONE_NOTIFY : PHONE_IDLE) : 0;
    glowMat.opacity = lit && reducedMotion() ? PHONE_GLOW * .6 : 0;
    if (!lit || reducedMotion()) return;
    const fire = () => {
      const run = ++phonePulseRun, t0 = performance.now();
      const step = (now) => {
        if (run !== phonePulseRun) return;
        const t = (now - t0) / 1000;
        const k = t < .5 ? t / .5 : t < 2.4 ? 1 : Math.max(0, 1 - (t - 2.4) / 1);
        mat.emissiveIntensity = PHONE_IDLE + (PHONE_NOTIFY - PHONE_IDLE) * k;
        glowMat.opacity = PHONE_GLOW * k;
        render();
        if (t < 3.4) requestAnimationFrame(step); else { mat.emissiveIntensity = PHONE_IDLE; glowMat.opacity = 0; render(); }
      };
      requestAnimationFrame(step);
    };
    const schedule = (delay) => { phonePulseTimer = setTimeout(() => { fire(); schedule(16000); }, delay); };
    schedule(3000);
  }
  function applyWallTint(wall = chosen.wall) {
    featureMat.color.set(CHOICES.wall[wall]);
    if (mood === "night" && wall === "paper") featureMat.color.multiplyScalar(.82);
  }
  async function setMood(name) {
    const m = MOODS[name];
    if (!m) return false;
    mood = name; live.mood = name;
    switchOverrides.bed = null; switchOverrides.desk = null; // a mood preset restores its own switch defaults
    if (!(await setTime(m.time))) return false;
    const rainy = name === "night";
    glass.material = rainy ? (wetGlass ??= rainyGlass(staticEffects, rainTime)) : clearGlass;
    glass.renderOrder = rainy ? 3 : 0; sash.renderOrder = rainy ? 4 : 0;
    if (!rainy) rainTime.value = -1;
    applyWallTint();
    skyMat.color.set(m.sky);
    scene.background.set(m.bg);
    renderer.toneMappingExposure = m.exposure;
    hemi.intensity = m.hemi[0]; hemi.color.set(m.hemi[1]); hemi.groundColor.set(m.hemi[2]);
    sun.intensity = m.sun[0]; sun.color.set(m.sun[1]); sun.position.set(m.sunFrom?.[0] ?? 1.1, m.sun[2], m.sunFrom?.[1] ?? -HD - 2.2); sun.target.position.set(...(m.sunTo ?? [-.1, .4, 1.0])); // golden hour comes from the left, across the bed; a lower sun in the early morning reaches further in
    fill.intensity = m.fill[0]; fill.color.set(m.fill[1]);
    bedLamp.intensity = m.bedLamp; deskSpot.intensity = m.deskPool ?? m.deskSpot; downlightLens.material.emissiveIntensity = m.deskSpot * .4; for (const sp of roomSpots) sp.intensity = m.deskSpot * .7; bedDownSpot.intensity = m.deskSpot * .7; lensMat.emissiveIntensity = m.deskSpot * .4; shade.material.emissiveIntensity = m.shade;
    bedSconceShadeMat.emissiveIntensity = m.shade;
    bedSconceWashMat.opacity = m.bedLamp > 0 ? Math.min(.55, .14 + m.bedLamp * .13) : 0;
    pocketGlowMat.emissiveIntensity = BEDSIDE_POCKET_GLOW[name] ?? 0;
    applyBedsidePhone(name);
    board?.show(name); if (boardCard.open()) boardCard.turn(name);
    if (sneakersByDoor) sneakersByDoor.visible = name !== "golden"; // golden hour: gone to the gym
    screenLight.intensity = m.screen; monitor.material.color.setScalar(m.monitor);
    ledStrip.material.emissiveIntensity = m.led * 1.4; ledGlow.material.opacity = m.glow; applyLed();
    ceilingLight.material.emissiveIntensity = m.ceiling * 3;
    applyDeckLed(name); // the deck's power lamp: its mood level (dim in daylight, bright at night) when stopped, fully lit while the record plays
    applyTv(name);
    updateBrooklynPrint(name);
    setBlind(m.blind);
    applyEnv(name);
    applySillMood(name);
    for (const sp of sprites) sp.material.color.setScalar(SPRITE_TINT[name] ?? 1);
    if (ceil.glow) ceil.glow.material.opacity = CEILING_GLOW[name] ?? .5;
    refreshSwitchRockers();
    render();
    return true;
  }

  // Local QA hook for the vinyl corner: what the sleeve row and the deck actually are, plus how far the power lamp is turned up.
  const vinylInfo = () => {
    scene.updateMatrixWorld(true);
    const box = (name) => { const o = vin.getObjectByName(name); if (!o) return null; const b = new THREE.Box3().setFromObject(o); return { min: b.min.toArray().map((v) => Number(v.toFixed(3))), max: b.max.toArray().map((v) => Number(v.toFixed(3))) }; };
    const plinth = box("turntable-plinth"), platter = vin.getObjectByName("turntable-platter"), rec = vin.getObjectByName("turntable-record");
    let sleeveMeshes = 0, sleeveVertices = 0;
    vin.traverse((o) => { if (o.isMesh && o.name === "vinyl-sleeve-row") { sleeveMeshes++; sleeveVertices += o.geometry.attributes.position.count; } });
    return {
      sleeves: { meshes: sleeveMeshes, vertices: sleeveVertices, feet: sleeveFootHeights.slice(), rows: sleeveRows.length, total: sleeveRows.reduce((n, row) => n + row[1], 0) },
      turntable: {
        plinth,
        platterRadiusMm: platter ? Number((platter.geometry.parameters.radiusTop * 1000).toFixed(1)) : null,
        recordRadiusMm: rec ? Number((rec.geometry.parameters.radiusTop * 1000).toFixed(1)) : null,
        parts: ["turntable-plinth", "turntable-top-plate", "turntable-platter", "turntable-record", "tonearm", "turntable-led", "turntable-led-glow"].filter((name) => vin.getObjectByName(name)),
        onConsoleTopMm: plinth ? Number(((plinth.min[1] - .5) * 1000).toFixed(1)) : null,
      },
      led: { emissive: Number(turntableLedMat.emissiveIntensity.toFixed(2)), glow: Number(turntableGlowMat.opacity.toFixed(2)) },
      contact: Boolean(root.getObjectByName("contact-shadows")?.userData.footprints.includes("turntable")), footprints: root.getObjectByName("contact-shadows")?.userData.footprints ?? [],
    };
  };
  // ---------- swappable choices (round 1): feature wall, rug, window, bedding, posters ----------
  const bambooTex = canvasTex(256, 256, (ctx, w, h) => {
    for (let y = 0; y < h; y += 8) { ctx.fillStyle = (y / 8) % 2 ? "#b58a55" : "#c19761"; ctx.fillRect(0, y, w, 7); ctx.fillStyle = "rgba(60,40,20,.45)"; ctx.fillRect(0, y + 7, w, 1); }
    for (let i = 0; i < 80; i++) { ctx.fillStyle = `rgba(80,50,20,${.08 + (i % 5) * .02})`; ctx.fillRect((i * 53) % w, (i * 31) % h, 30 + (i % 7) * 6, 1); }
  }, { repeat: [1, 4] });
  const windowPaint = {};
  const swapWindow = () => { const v = chosen.window; if (v === "roller" || v === "bamboo") { blindFabric.material.map = (v === "bamboo" ? windowPaint.bamboo ?? bambooTex : windowPaint.roller ?? rollerTex); blindFabric.material.needsUpdate = true; } };
  art("room02-a4-roller-linen-v1.webp", { repeat: [3.9, .45], apply: (t) => { windowPaint.roller = t; swapWindow(); } });
  art("room02-a4-bamboo-blind-v1.webp", { repeat: [3.9, .45], apply: (t) => { windowPaint.bamboo = t; swapWindow(); } });
  art("room02-curtain-linen-v1.webp", { repeat: [.85, 3.65], /* sill-length: the weave keeps the same size on the shorter panel */ apply: (t) => { linenMat.map = t; linenMat.needsUpdate = true; } });
  const rollerTex = blindFabric.material.map;
  const oakBorderRug = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#1f2124"; ctx.fillRect(0, 0, w, h); ctx.fillStyle = "#b8925f"; ctx.fillRect(14, 14, w - 28, h - 28);
    for (let y = 14; y < h - 14; y += 4) { ctx.fillStyle = "rgba(70,45,20,.12)"; ctx.fillRect(14, y, w - 28, 1.4); }
  });
  const CHOICES = {
    wall: { paper: "#ffffff", oat: "#f3eadb", latte: "#e6d2b5", warmGrey: "#d9d3ca", sage: "#c6cfb6", terracotta: "#d9967a", slate: "#66717e" },
    rug: { modern: () => rugArt.modern ?? weaveTexture("#e8dfd2", "#b9ab97"), stripe: () => rugArt.stripe ?? weaveTexture("#a9b1b8", "#5d6a76", { stripes: true }), oat: () => rugArt.oat ?? weaveTexture("#e0d2b8", "#9a8662"), oak: () => oakBorderRug },
    window: ["roller", "bamboo", "linen"],
    bedding: { olive: ["#aeb596", "#8f967a", "#4b5059", "#33373d", "#7b8794"], stone: ["#d9d4ca", "#b9b2a3", "#4b5059", "#33373d", "#7b8794"], mist: ["#ccd6df", "#9fb0bf", "#f1ede4", "#cfc6b4", "#2f3b52"], clay: ["#e8dfcf", "#bfae8f", "#b9573f", "#8c3b2e", "#c9a14e"] },
    posters: ["A", "B", "C"],
    led: { violet: "#8f7bff", cyan: "#4fd1ff", amber: "#ffb066", pink: "#ff6fb5", white: "#e8f0ff" },
    desktop: ["minimal", "gamer", "coffee", "creative"],
    screen: ["city", "grid", "work", "calm"],
    sofa: { slate: "#8197ab", sand: "#e2cfae", moss: "#9aab8a", charcoal: "#666a72", terracotta: "#cf8f74" },
    shelf: ["mixed", "airy", "library"],
    tv: ["auto", "off", "film", "game", "play"],
  };
  const rugCache = {};
  async function setChoice(kind, value) {
    if (kind === "posters") { if (!(await setPosters(value))) return false; chosen.posters = value; return true; }
    if (kind === "wall" && CHOICES.wall[value]) { applyWallTint(value); featureMat.map = value === "paper" ? stripeTex : wallCement; featureMat.needsUpdate = true; }
    else if (kind === "rug" && CHOICES.rug[value]) { if (value === "stripe") loadRugArt("stripe"); loungeRugMat.map = value === "oak" ? (rugCache.oak ??= CHOICES.rug.oak()) : CHOICES.rug[value](); const cut = (value === "modern" && !!rugArt.modern) || (value === "oat" && !!rugArt.oat); loungeRugMat.transparent = cut; loungeRugMat.alphaTest = cut ? .45 : 0; loungeRugMat.needsUpdate = true; }
    else if (kind === "window" && CHOICES.window.includes(value)) {
      blindFabric.material.map = value === "bamboo" ? (windowPaint.bamboo ?? bambooTex) : (windowPaint.roller ?? rollerTex); blindFabric.material.needsUpdate = true;
      curtains.visible = value === "linen";
    } else if (kind === "bedding" && CHOICES.bedding[value]) {
      const [d0, d1, t0, t1] = CHOICES.bedding[value];
      duvetMat.color.setRGB(...DUVET_TINT); throwMat.color.set("#ffffff");
      duvetMat.map = weaveTexture(d0, d1); throwMat.map = value === "clay" ? clayRunner() : weaveTexture(t0, t1);
      chosen.bedding = value; setPillows(value);
      if (value === "stone" || value === "olive") useBeddingArt();
      duvetMat.needsUpdate = throwMat.needsUpdate = true;
    } else if (kind === "led" && (value === "auto" || CHOICES.led[value])) {
      chosen.led = value; applyLed();
    } else if (kind === "desktop" && CHOICES.desktop.includes(value)) {
      for (const [n, g] of Object.entries(deskSets)) g.visible = n === value;
      // Alternate setups already use the right end for a controller, espresso maker or notebook.
      const offset = bedsidePocket.supplies.position;
      if (value === "minimal") offset.set(0, 0, 0);
      else offset.set(-.157, 0, 1.15);
      takeawayCoffee.visible = value !== "coffee"; // the espresso setup already has its own cup and mug
    } else if (kind === "screen" && CHOICES.screen.includes(value)) {
      screen.material.map = value === "city" ? cityScreen : (screens[value] ??= drawScreen(value)); screen.material.needsUpdate = true;
    } else if (kind === "sofa" && CHOICES.sofa[value]) {
      sofaBody.traverse((o) => { if (o.isMesh && o.name !== "legs") { o.material.color.set(CHOICES.sofa[value]); if (o.material === sofaFrameMat) o.material.color.multiplyScalar(.84); } }); // loose cushions and wooden legs keep their own colours; the frame stays a shade deeper than the cushions
    } else if (kind === "tv" && CHOICES.tv.includes(value)) {
      chosen.tv = value; applyTv(live.mood);
    } else if (kind === "shelf" && CHOICES.shelf.includes(value)) {
      applyShelf(value);
    } else return false;
    chosen[kind] = value; render(); return true;
  }

  // ---------- loop ----------
  function resize() {
    const w = stage.clientWidth || 800, h = stage.clientHeight || 500;
    renderer.setSize(w, h, true); // true: also set the canvas CSS size, or on a hi-dpi screen the canvas is pixelRatio times too big for its box (cropped and half as sharp)
    camera.aspect = w / h;
    camera.fov = camera.aspect < .8 ? 82 : 60;
    camera.updateProjectionMatrix();
  }
  const render = () => {
    for (const wisp of [mugSteam, tableSteam]) if (wisp) wisp.rotation.y = Math.atan2(camera.position.x - wisp.position.x, camera.position.z - wisp.position.z);
    renderer.render(scene, camera); positionRobotBubble(); positionVinylRing();
  };
  const tvShort = createTvShort({
    stage, city: "brooklyn", screen: tvFace, bounce: tvBias.material.color, render,
    faceTv: () => { onShortView(); lookTo("tv", true); },
  });
  renderSoon = render;
  new ResizeObserver(() => { resize(); render(); }).observe(stage);
  resize(); render(); ready = true;
  setMood("focus");
  setPosters("C");

  const info = () => {
    let vertices = 0, meshes = 0;
    root.traverseVisible((o) => { if (o.isMesh) { meshes++; vertices += o.geometry.attributes.position.count; } });
    const box3 = new THREE.Box3().setFromObject(root.getObjectByName("floor"));
    return {
      room: ROOM, window: WINDOW, door: DOOR, drawCalls: renderer.info.render.calls, sofaAsset: (() => {
        let sofaVertices = 0, sofaTriangles = 0, sofaMeshes = 0, legs = 0;
        sofaBody.traverse((o) => { if (!o.isMesh) return; sofaMeshes++; sofaVertices += o.geometry.attributes.position.count; sofaTriangles += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; if (o.name === "legs") legs++; });
        const cover = sofaBody.getObjectByName("sofa-seat-cushion").material;
        return { source: sofa.userData.source, vertices: sofaVertices, triangles: sofaTriangles, meshes: sofaMeshes, legs, seatHeight: new THREE.Box3().setFromObject(sofaBody.getObjectByName("sofa-seat-cushion")).max.y,
          backHeight: new THREE.Box3().setFromObject(sofaBody.getObjectByName("sofa-back-frame")).max.y,
          coverColor: "#" + cover.color.getHexString(), legColor: "#" + sofaLegMat.color.getHexString(), pillows: ["sofa-cushion-diamond", "sofa-cushion-lumbar"].map((name) => {
            const o = sofa.getObjectByName(name); if (!o) return null;
            let cushionMesh; o.traverse((m) => { if (!cushionMesh && m.isMesh) cushionMesh = m; });
            return { name, position: o.position.toArray(), color: cushionMesh?.material.color.getHexString(), bottomY: new THREE.Box3().setFromObject(o, true).min.y };
          }) };
      })(), portalPath: (() => {
        const path = [
          camera.position.clone(),
          new THREE.Vector3(1.8, 1.5, 1.0),
          new THREE.Vector3(DOOR.x, 1.5, 1.56),
          new THREE.Vector3(DOOR.x, 1.5, 1.68),
        ];
        // A missing object must not make info() throw; it is reported instead.
        const names = ["wardrobe", "door-mat", "sneakers"];
        const missing = names.filter((name) => !root.getObjectByName(name));
        const obstacles = names.filter((name) => !missing.includes(name)).map((name) => [name, new THREE.Box3().setFromObject(root.getObjectByName(name))]);
        const hits = new Set();
        for (let segment = 0; segment < path.length - 1; segment++) {
          for (let step = 0; step <= 24; step++) {
            const point = path[segment].clone().lerp(path[segment + 1], step / 24);
            for (const [name, bounds] of obstacles) {
              const overlaps = point.x + .18 > bounds.min.x && point.x - .18 < bounds.max.x
                && point.y + .12 > bounds.min.y && point.y - .12 < bounds.max.y
                && point.z + .18 > bounds.min.z && point.z - .18 < bounds.max.z;
              if (overlaps) hits.add(name);
            }
          }
        }
        const matEntry = obstacles.find(([name]) => name === "door-mat");
        const matGap = matEntry ? +(matEntry[1].min.z - (path.at(-1).z + .18)).toFixed(3) : null;
        return { waypoints: path.map((point) => point.toArray()), hits: [...hits], matGap, missing, clear: missing.length === 0 && hits.size === 0 && matGap >= 0 };
      })(), headboardTop: Math.max(...root.children.filter((o) => o.name === "bed-headboard").map((o) => new THREE.Box3().setFromObject(o).max.y)), wallArt: (() => { const o = root.getObjectByName("sofa-wall-art"); if (!o) return null; const bb = new THREE.Box3().setFromObject(o); return { min: bb.min.toArray(), max: bb.max.toArray() }; })(), wardrobe: (() => { const b = new THREE.Box3().setFromObject(root.getObjectByName("wardrobe")); return { min: b.min.toArray(), max: b.max.toArray() }; })(), centred, vertices, meshes,
      floor: { w: box3.max.x - box3.min.x, d: box3.max.z - box3.min.z },
      zones: ["zone-sleep-rug", "zone-lounge-rug"].map((n) => root.getObjectByName(n)?.name),
      bed: (() => { const b = new THREE.Box3().setFromObject(root.getObjectByName("bed")), m = new THREE.Box3().setFromObject(root.getObjectByName("bed-mattress")); return { min: b.min.toArray(), max: b.max.toArray(), mattressTop: m.max.y - .0 }; })(),
      work: Object.fromEntries(["desk", "chair"].map((n) => { const b = new THREE.Box3().setFromObject(root.getObjectByName(n)); return [n, { min: b.min.toArray(), max: b.max.toArray() }]; })),
      desk: { top: new THREE.Box3().setFromObject(root.getObjectByName("desk-top")).max.y, seat: deskChair.seatHeight,
        takeawayCoffee: (() => { const group = root.getObjectByName("takeaway-coffee"), cup = new THREE.Box3().setFromObject(group), keyboard = new THREE.Box3().setFromObject(root.getObjectByName("keyboard")), mouse = new THREE.Box3().setFromObject(root.getObjectByName("mouse")); const separated = (a, b) => a.max.x <= b.min.x || b.max.x <= a.min.x || a.max.z <= b.min.z || b.max.z <= a.min.z; return { visible: group.visible, meshes: group.children.filter((o) => o.isMesh).length, min: cup.min.toArray(), max: cup.max.toArray(), baseY: cup.min.y, height: cup.max.y - cup.min.y, clearsKeyboard: separated(cup, keyboard), clearsMouse: separated(cup, mouse) }; })(),
        monitor: (() => { const b = new THREE.Box3().setFromObject(root.getObjectByName("monitor-panel")); return { min: b.min.toArray(), max: b.max.toArray() }; })() },
      lounge: Object.fromEntries(["sofa", "tv-unit", "bookshelf"].map((n) => { const b = new THREE.Box3().setFromObject(root.getObjectByName(n)); return [n, { min: b.min.toArray(), max: b.max.toArray() }]; })),
      shelfRows: shelf.children.filter(o => /^shelf-books-[0-3]$/.test(o.name)).map(({ geometry }) => ({
        style: geometry.userData.style, depthMm: Math.round(geometry.boundingBox.getSize(new THREE.Vector3()).z * 1000),
      })),
      shelfPhoto: portrait.material.map?.image?.src?.split("/").pop() ?? null,
      shelfClash: (() => {
        const sh = root.getObjectByName("bookshelf"), boards = [], items = [];
        sh.traverse((o) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); if (o.name === "shelf-board") boards.push(b); else if (/^shelf-(book|frame|top)/.test(o.name)) items.push([o.name, b]); });
        return items.filter(([, b]) => boards.some((d) => b.min.y < d.max.y - .002 && b.max.y > d.min.y + .002)).map(([n]) => n);
      })(),
      posters: (() => { const b = new THREE.Box3().setFromObject(posters); return { set: posterSet, loaded: printMats.every((m) => !!m.map), min: b.min.toArray(), max: b.max.toArray() }; })(),
      coffeeCornerFit: root.getObjectByName("coffee-corner")?.userData.fit,
      plant: (() => { const b = new THREE.Box3().setFromObject(plant); return { min: b.min.toArray(), max: b.max.toArray() }; })(),
      tvPanel: (() => { const b = new THREE.Box3().setFromObject(root.getObjectByName("tv-panel")); return { min: b.min.toArray(), max: b.max.toArray() }; })(),
      vinyl: (() => { const b = new THREE.Box3().setFromObject(vin), r = new THREE.Box3().setFromObject(record), sleeves = new THREE.Box3().setFromObject(spineMesh), speakerGroup = vin.getObjectByName("vinyl-speakers"), speakerBounds = new THREE.Box3().setFromObject(speakerGroup), speakerMeshes = [];
        speakerGroup.traverse((o) => { if (o.isMesh) speakerMeshes.push(o); });
        const unitBounds = speakerUnitBounds.map((box) => { const world = box.clone().applyMatrix4(vin.matrixWorld); return { min: world.min.toArray(), max: world.max.toArray(), size: world.getSize(new THREE.Vector3()).toArray() }; });
        return { min: b.min.toArray(), max: b.max.toArray(), recordY: r.min.y, sleevesMaxY: sleeves.max.y, sleevesMinY: sleeves.min.y,
          speakers: { min: speakerBounds.min.toArray(), max: speakerBounds.max.toArray(), meshes: speakerMeshes.length, vertices: speakerMeshes.reduce((sum, o) => sum + o.geometry.attributes.position.count, 0), parts: speakerMeshes.map((o) => ({ name: o.name, vertices: o.geometry.attributes.position.count })), units: unitBounds, cabinetRoughness: speakerWood.roughness, baffleRoughness: speakerDetail.roughness } }; })(),
      radiators: [radiator, radiatorNook].map((item) => { const b = new THREE.Box3().setFromObject(item), bedFrame = new THREE.Box3().setFromObject(root.getObjectByName("bed-frame")); const boxGap = (a, c) => { const d = [a.min.x - c.max.x, c.min.x - a.max.x, a.min.y - c.max.y, c.min.y - a.max.y, a.min.z - c.max.z, c.min.z - a.max.z]; const dx = Math.max(d[0], d[1]), dy = Math.max(d[2], d[3]), dz = Math.max(d[4], d[5]); return dx < 0 && dy < 0 && dz < 0 ? Math.max(dx, dy, dz) : Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)); }; const obstacles = Object.fromEntries(["desk", "chair", "bed-frame", "vinyl-corner", "sofa", "tv-unit"].map((name) => [name, new THREE.Box3().setFromObject(root.getObjectByName(name))])); return { name: item.name, min: b.min.toArray(), max: b.max.toArray(), vertices: radiatorGeometry.attributes.position.count, meshes: 1, clearances: Object.fromEntries(Object.entries(obstacles).map(([name, bounds]) => [name, +boxGap(b, bounds).toFixed(3)])), bedGap: +(bedFrame.min.x - b.max.x).toFixed(3), wallGap: +(item === radiator ? b.min.z + HD : b.min.x + HW).toFixed(3) }; }),
      switches: Object.fromEntries(["bed", "desk"].map((name) => { const o = switchRockers[name], b = new THREE.Box3().setFromObject(o), p = b.getCenter(new THREE.Vector3()).project(camera), preset = MOODS[mood], on = switchOverrides[name] ?? (preset.deskSpot > 0); return [name, { on, center: b.getCenter(new THREE.Vector3()).toArray(), ndc: [p.x, p.y], bedLamp: name === "bed" ? bedLamp.intensity : undefined, deskSpot: name === "desk" ? deskSpot.intensity : undefined, trackSpotsOn: name === "bed" ? roomSpots.filter((sp) => sp.intensity > 0).length : undefined, trackLensEmissive: name === "bed" ? lensMat.emissiveIntensity : undefined, locatorLit: name === "bed" ? switchLocatorMats.bed.emissiveIntensity > 0 : undefined }]; })),
      choices: { ...chosen }, featureWall: "#" + featureMat.color.getHexString(), curtains: curtains.visible, curtainPanels: curtains.children.filter((c) => c.name === "curtain-panel").map((c) => { const b = new THREE.Box3().setFromObject(c); return { min: b.min.toArray(), max: b.max.toArray(), vertices: c.geometry.attributes.position.count }; }), bedPoster: bedPosterId,
      bedPosterBox: (() => { const b = new THREE.Box3().setFromObject(bedPoster); return { min: b.min.toArray(), max: b.max.toArray() }; })(),
      ceilingLamp: { color: "#" + ceilingLight.material.color.getHexString(), emissiveIntensity: ceilingLight.material.emissiveIntensity, glowOpacity: ceil.glow?.material.opacity ?? null },
      fillIntensity: fill.intensity,
      boardStory: { ...board.state(), open: boardCard.open(), sneakers: (() => { let vertices = 0, meshes = 0; sneakersByDoor.traverse((o) => { if (o.isMesh) { meshes++; vertices += o.geometry.attributes.position.count; } }); return { visible: sneakersByDoor.visible, vertices, meshes }; })() },
      plaque: (() => { const b = new THREE.Box3().setFromObject(plaque); return { min: b.min.toArray(), max: b.max.toArray(), loaded: !!plaqueTex.image }; })(),
      // Series-night phone: face up (rotation.z = pi) with its screen and glow lit only while a notification pulses.
      bedsidePhone: (() => { const phone = root.getObjectByName("bedside-phone"); if (!phone) return null; return { faceUp: Math.abs(Math.abs(phone.rotation.z) - Math.PI) < .01, screenEmissive: +phone.userData.screenMat.emissiveIntensity.toFixed(3), glowOpacity: +phone.userData.glowMat.opacity.toFixed(3), meshes: 2 }; })(),
      bedsidePocket: (() => {
        const gap = (a, b) => {
          const dx = Math.max(a.min.x - b.max.x, b.min.x - a.max.x), dy = Math.max(a.min.y - b.max.y, b.min.y - a.max.y), dz = Math.max(a.min.z - b.max.z, b.min.z - a.max.z);
          if (dx < 0 && dy < 0 && dz < 0) return Math.max(dx, dy, dz);
          return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0));
        };
        const watch = ["bedside-phone", "lamp-base", "lamp-shade"];
        const obstacles = [];
        root.traverse((o) => { if (o.isMesh && watch.includes(o.name)) obstacles.push([o.name, new THREE.Box3().setFromObject(o)]); });
        const mug = root.getObjectByName("bedside-mug");
        if (mug) obstacles.push(["bedside-mug", new THREE.Box3().setFromObject(mug)]);
        const clearance = [];
        for (const [piece, box] of Object.entries(bedsidePocket.boxes)) for (const [obstacle, bounds] of obstacles) clearance.push({ piece, obstacle, gapMm: +(gap(box, bounds) * 1000).toFixed(1) });
        return { names: bedsidePocket.names, meshes: bedsidePocket.meshes, meshNames: bedsidePocket.meshNames, vertices: bedsidePocket.vertices, pieces: bedsidePocket.pieces, fit: bedsidePocket.fit, glow: pocketGlowMat.emissiveIntensity, mugLoaded: !!root.getObjectByName("bedside-mug"), clearance };
      })(),
      plaqueInView: (() => { const b = new THREE.Box3().setFromObject(plaque); camera.updateMatrixWorld(); return [[b.min.x, b.min.y], [b.max.x, b.min.y], [b.min.x, b.max.y], [b.max.x, b.max.y]].every(([x, y]) => { const v = new THREE.Vector3(x, y, b.max.z).project(camera); return Math.abs(v.x) < .98 && Math.abs(v.y) < .98 && v.z < 1; }); })(),
      painted: { ...painted },
      brooklynPrint: brooklynPrint.map?.image?.src?.split("/").pop() ?? null,
      mood, blind: +((wTop - blindBar.position.y).toFixed(3)),
      camera: camera.position.toArray(), lights: scene.children.filter((c) => c.isLight).length,
    };
  };
  // The camera never moves (the visitor only turns their head), so both ends of the turn share one position; kept so tests can prove it stays inside the room.
  const reach = () => ({ min: home.toArray(), max: home.toArray() });
  // For a camera position, do the four window corners land inside the sky plane? (the plane must never show its edge)
  const skyCovers = (pos) => {
    const [cx, cy, cz] = pos, k = (cz - SKY.z) / (cz + HD);
    return [[wx0, WINDOW.sill], [wx1, WINDOW.sill], [wx0, wTop], [wx1, wTop]].every(([x, y]) => {
      const px = cx + (x - cx) * k, py = cy + (y - cy) * k;
      return Math.abs(px) < SKY.w / 2 && py > SKY.y - SKY.h / 2 && py < SKY.y + SKY.h / 2;
    });
  };
  const windowArt = () => ({ time: skyTime, loaded: !!skyMat.map, pixels: skyMat.map ? [skyMat.map.image.width, skyMat.map.image.height] : null,
    covers: [camera.position.toArray(), ...Object.values(reach())].map(skyCovers) });
  // Paul 2026-11-23: the record keeps playing while the visitor switches to another tab or app, as long as the portfolio page stays open (it stops only when they leave the room or close the page).
  // When the page comes back, a context the browser suspended in the background (phones do this) is resumed.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { recordMusic.resume(); deckSync(); } });
  // The record corner hint (Paul, 2026-11-17: the music is good; make sure visitors find the record player): while the visitor has not started it, a soft pulsing ring marks the turntable whenever it is on
  // screen (after a few seconds), and the hint line comes back every half minute. Both stop for good once the music has been started.
  vinylRing = document.createElement("div"); vinylRing.id = "vinylRing"; vinylRing.setAttribute("aria-hidden", "true"); vinylRing.hidden = true;
  const ringStyle = document.createElement("style"); ringStyle.textContent = "#vinylRing { position:absolute; z-index:3; width:48px; height:48px; margin:-24px 0 0 -24px; border:3px solid #ffe2a8; border-radius:50%; background:radial-gradient(circle, rgba(255,214,150,.32) 0, rgba(255,214,150,0) 68%); box-shadow:0 0 0 1.5px rgba(96,52,12,.65), 0 0 12px 3px rgba(255,190,90,.72), inset 0 0 8px rgba(255,200,120,.55); pointer-events:none; animation:vinylPulse 1.9s ease-out infinite; } #vinylRing[hidden] { display:none; } @keyframes vinylPulse { 0% { transform:scale(.82); opacity:1; } 80% { transform:scale(1.18); opacity:0; } 100% { transform:scale(1.18); opacity:0; } } @media (max-width:640px) { #vinylRing { width:40px; height:40px; margin:-20px 0 0 -20px; border-width:2.5px; } } @media (prefers-reduced-motion: reduce) { #vinylRing { animation:none; } }";
  document.head.append(ringStyle); stage.append(vinylRing);
  function vinylScreen() { // where the turntable platter is on screen: { x, y } in stage pixels, or null if it is out of view
    const turntable = root.getObjectByName("turntable-record") ?? root.getObjectByName("turntable-plinth") ?? root.getObjectByName("vinyl-corner"); if (!turntable) return null;
    scene.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(turntable).getCenter(new THREE.Vector3()).project(camera), rect = stage.getBoundingClientRect();
    if (c.z >= 1 || Math.abs(c.x) > 0.9 || Math.abs(c.y) > 0.9) return null;
    return { x: ((c.x + 1) / 2) * rect.width, y: ((1 - c.y) / 2) * rect.height };
  }
  function positionVinylRing() {
    if (!vinylRing) return; // the ring is built near the end of start(); the first frames come before it
    const show = !vinylFound && performance.now() - vinylReadyAt > 5000 && !document.hidden, spot = show ? vinylScreen() : null;
    vinylRing.hidden = !spot; if (spot) { vinylRing.style.left = `${spot.x}px`; vinylRing.style.top = `${spot.y}px`; }
  }
  setInterval(() => { // keeps the ring in step even when nothing else is drawing, and repeats the hint line
    if (vinylFound || document.hidden) { positionVinylRing(); return; }
    positionVinylRing();
    const now = performance.now();
    if (now - vinylReadyAt > 6000 && now - vinylHintAt > 32000 && storyKey === null && !vinylRing.hidden) { vinylHintAt = now; showPropStory("hint-vinyl"); }
  }, 1200);
  return {
    travelBagInfo() {
      if (!travelBag) return null;
      root.updateMatrixWorld(true);
      const box = o => new THREE.Box3().setFromObject(o,true), bag = box(travelBag);
      const gapMm = b => 1000 * Math.hypot(...["x","y","z"].map(k => Math.max(0,b.min[k]-bag.max[k],bag.min[k]-b.max[k])));
      return {
        colour: travelBag.userData.colour, bowlDiameterMm: travelBag.userData.bowlDiameterMm,
        floorGapMm: 1000 * (bag.min.y - box(root.getObjectByName("floor")).max.y),
        rugGapMm: gapMm(box(root.getObjectByName("zone-sleep-rug"))),
        chairGapMm: gapMm(box(chair)), heightMm: (bag.max.y-bag.min.y)*1000,
      };
    },
    finishFit() {
      const floor = root.getObjectByName("floor");
      return { chair: deskChair.measure(floor), soles: fitSoles(pair, floor),
        pipingRadiusMm: root.getObjectByName("bed-pillow").getObjectByName("pillow-piping").geometry.parameters.radius * 1000,
        steam: !!mugSteam, phase: steamPhase.value };
    },
    deskFit() {
      desk.updateWorldMatrix(true, true);
      const bounds = (o) => new THREE.Box3().setFromObject(o, true);
      const mat = bounds(desk.getObjectByName("desk-mat"));
      const gap = (a, b) => Math.hypot(...["x", "y", "z"].map(k => Math.max(0, a.min[k] - b.max[k], b.min[k] - a.max[k])));
      const obstacles = [];
      deskSets[chosen.desktop].traverseVisible(o => { if (o.isMesh) obstacles.push(bounds(o)); });
      if (takeawayCoffee.visible) obstacles.push(bounds(takeawayCoffee));
      const keyboard = bounds(desk.getObjectByName("keyboard")), mouse = bounds(desk.getObjectByName("mouse"));
      const fit = (footprint) => ({
        gapMm: 1000 * (footprint.min.y - mat.max.y),
        insetMm: 1000 * Math.min(...["x", "z"].flatMap(k => [footprint.min[k] - mat.min[k], mat.max[k] - footprint.max[k]])),
        nearestMm: 1000 * Math.min(gap(keyboard, mouse), ...obstacles.map(b => gap(footprint, b))),
      });
      const worktop = bounds(desk.getObjectByName("desk-top"));
      const props = Object.entries(bedsidePocket.deskBoxes).filter(([name]) => !name.endsWith("-cap")).map(([name, body]) => {
        const box = body.clone(), cap = bedsidePocket.deskBoxes[name + "-cap"];
        if (cap) box.union(cap);
        return { name, box: box.translate(bedsidePocket.supplies.position) };
      });
      const supplies = props.map(({name, box}) => ({
        name,
        gapMm: (box.min.y - worktop.max.y) * 1000,
        insetMm: 1000 * Math.min(...["x","z"].flatMap(k => [box.min[k]-worktop.min[k],worktop.max[k]-box.max[k]])),
        nearestMm: 1000 * Math.min(...[...obstacles, mat, keyboard, mouse, bounds(desk.getObjectByName("monitor-panel")),
          ...props.filter(p => p.name !== name).map(p => p.box)].map(b => gap(box,b)))
      }));
      obstacles.push(...props.map(p => p.box));
      return { keyboard: fit(keyboard), mouse: fit(mouse), supplies };
    },
    vinylRing: () => ({ visible: !vinylRing.hidden, found: vinylFound }), // QA: the hint ring
    recordState: () => recordMusic.state(), stopRecord: () => { recordMusic.stop(); deckSync(); },
    deckMotion() { // QA (Card I): the turning record and the swinging arm, plus where the stylus is relative to the vinyl
      scene.updateMatrixWorld(true);
      const tip = new THREE.Vector3(0, -.004, 0).applyMatrix4(stylusMesh.matrixWorld), rec = new THREE.Box3().setFromObject(record), c = rec.getCenter(new THREE.Vector3());
      const pivot = new THREE.Box3().setFromObject(vin.getObjectByName("tonearm-pivot")), tube = new THREE.Box3().setFromObject(armTube), post = new THREE.Box3().setFromObject(vin.getObjectByName("tonearm-rest"));
      const mm = (v) => Number((v * 1000).toFixed(1));
      return { playing: deck.playing, looping: !!deck.loop, wetPane: glass.material === wetGlass, rainMoving: rainTime.value >= 0, armAngle: Number(armGroup.rotation.y.toFixed(4)), armRest: ARM.rest, armPlay: ARM.play, recordAngle: Number(record.rotation.y.toFixed(4)),
        stylusFromCentreMm: mm(Math.hypot(tip.x - c.x, tip.z - c.z)), recordRadiusMm: mm(record.geometry.parameters.radiusTop), labelRadiusMm: mm(record.geometry.parameters.radiusTop * 34 / 128),
        stylusAboveVinylMm: mm(tip.y - rec.max.y), tubeIntoPivotMm: mm(pivot.max.y - tube.min.y), restIntoPlateMm: mm(TT.top + TT.plinthH + .001 - post.min.y),
        led: Number(turntableLedMat.emissiveIntensity.toFixed(2)), view: lookName };
    },
    tonearmPoint() { scene.updateMatrixWorld(true); camera.updateMatrixWorld(); const r = el.getBoundingClientRect(), c = root.getObjectByName("tonearm-headshell").getWorldPosition(new THREE.Vector3()).project(camera); return { x: r.left + ((c.x + 1) / 2) * r.width, y: r.top + ((1 - c.y) / 2) * r.height, front: c.z < 1 }; }, // QA: the needle end of the tonearm on screen
    vinylPoint() { scene.updateMatrixWorld(true); camera.updateMatrixWorld(); const r = el.getBoundingClientRect(), c = new THREE.Box3().setFromObject(root.getObjectByName("turntable-record") ?? root.getObjectByName("turntable-plinth") ?? root.getObjectByName("vinyl-corner")).getCenter(new THREE.Vector3()).project(camera); return { x: r.left + ((c.x + 1) / 2) * r.width, y: r.top + ((1 - c.y) / 2) * r.height, front: c.z < 1 }; }, // QA: the turntable platter on screen
    screenState() { return { choice: chosen.screen, level: +monitor.material.color.r.toFixed(2), image: monitor.material.map === cityScreen ? "city" : "other" }; }, // local QA only: the desk screen
    tvState() { // local QA only
      const m = tvScreen, on = !!m.emissiveMap;
      return { mode: !on ? "off" : m.emissiveMap === tvTex.film ? "film" : m.emissiveMap === tvTex.play ? "play" : "game", reflection: !!m.map, glow: tvBias.visible && tvSpill.visible, glowOpacity: +tvBias.material.opacity.toFixed(2) };
    },
    bedSoft() { // local QA only
      const bx = (n) => { const b = new THREE.Box3().setFromObject(root.getObjectByName(n)); return { min: b.min.toArray(), max: b.max.toArray() }; };
      return { duvet: bx("bed-duvet"), pillow: bx("bed-pillow"), pillow2: root.getObjectByName("bed-pillow-2") ? bx("bed-pillow-2") : null, mustard: root.getObjectByName("bed-pillow-mustard") ? bx("bed-pillow-mustard") : null, sage: root.getObjectByName("bed-pillow-sage") ? bx("bed-pillow-sage") : null, cushion: root.getObjectByName("bed-cushion") ? bx("bed-cushion") : null, throw: bx("bed-throw"), mattress: bx("bed-mattress"), frame: bx("bed-frame") };
    },
    // Clearances of the sage throw and ochre lumbar against the shapes the bed builder uses: the sewn pillow profile,
    // the painted duvet crown (after the loader's folds), and the mattress, frame and headboard boxes.
    throwPillowFit() {
      const sageMesh = root.getObjectByName("bed-pillow-sage");
      if (!sageMesh) return null;
      const mm = (metres) => Math.round(metres * 10000) / 10;
      const coverSamples = (cover, seed, n) => {
        const mesh = root.getObjectByName(cover.name);
        mesh.updateWorldMatrix(true, true);
        const top = [], bottom = [], seam = [];
        for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
          const u = i / n * 2 - 1, v = j / n * 2 - 1, p = bedPillowPoint(u, v, cover, seed);
          const put = (y) => new THREE.Vector3(p.px, y, p.pz).applyMatrix4(mesh.matrixWorld);
          top.push(put(p.upper + .0025)); bottom.push(put(p.lower - .0025));
          if (i === 0 || i === n || j === 0 || j === n) seam.push(put(p.rim));
        }
        return { all: top.concat(bottom), bottom, seam };
      };
      const minDist = (a, b) => { let best = Infinity; for (const p of a) for (const q of b) best = Math.min(best, p.distanceTo(q)); return best; };
      const boxGap = (points, min, max) => {
        let worst = Infinity;
        for (const p of points) {
          const dx = Math.max(min[0] - p.x, 0, p.x - max[0]), dy = Math.max(min[1] - p.y, 0, p.y - max[1]), dz = Math.max(min[2] - p.z, 0, p.z - max[2]);
          const outside = Math.hypot(dx, dy, dz);
          if (outside > 0) worst = Math.min(worst, outside);
          else worst = Math.min(worst, -Math.min(p.x - min[0], max[0] - p.x, p.y - min[1], max[1] - p.y, p.z - min[2], max[2] - p.z));
        }
        return worst;
      };
      const sageIndex = bedCovers.findIndex((cover) => cover.name === "bed-pillow-sage");
      const sage = coverSamples(bedCovers[sageIndex], sageIndex, 18);
      const gaps = {};
      bedCovers.forEach((cover, seed) => { if (seed === sageIndex) return; gaps[cover.name] = minDist(sage.all, coverSamples(cover, seed, 14).all); });
      const mustardIndex = bedCovers.findIndex((cover) => cover.name === "bed-pillow-mustard");
      const mustard = coverSamples(bedCovers[mustardIndex], mustardIndex, 16);
      const embedOf = (points, crownAt, limit = .04) => {
        let deepest = -Infinity, counted = 0;
        for (const p of points) {
          const crown = crownAt(p);
          if (crown === null || Math.abs(p.y - crown) > limit) continue;
          deepest = Math.max(deepest, crown - p.y); counted++;
        }
        return counted ? deepest : null;
      };
      let sageSeat = [], mustardSeat = [], sleepEmbed = null, throwEmbed = null, throwPoints = [];
      let duvetMattress = null, duvetFrame = null, duvetHead = null, duvetNightstand = null;
      if (duvetPainted) {
        const duvet = root.getObjectByName("bed-duvet");
        duvet.updateWorldMatrix(true, true);
        const grid = new Map(), duvetPoints = [];
        duvet.traverse((o) => {
          if (!o.isMesh) return;
          const pos = o.geometry.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            const world = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
            duvetPoints.push(world);
            if (world.y < BED.top + .02) continue;
            const key = (Math.round(world.x / .02) + 500) * 4000 + Math.round(world.z / .02);
            const prev = grid.get(key);
            if (prev === undefined || world.y > prev) grid.set(key, world.y);
          }
        });
        const crownAt = (p) => {
          const along = p.z - north;
          // On the open bed the mesh is lifted to this analytic crown. Under the sleeping pillows the
          // cloth is pressed down, so there the measured cell is the surface.
          if (along > .62 && along < 2.05 && Math.abs(p.x - BED.x) < .62) return duvetSupportY(p.x, p.z);
          const key = (Math.round(p.x / .02) + 500) * 4000 + Math.round(p.z / .02);
          return grid.get(key) ?? null;
        };
        // Probe the rendered faces across the width. One deep point can hide a lifted corner.
        const seatDepths = (spec) => {
          const mesh = root.getObjectByName(spec.name);
          const ray = new THREE.Raycaster();
          const up = new THREE.Vector3(0, 1, 0), down = new THREE.Vector3(0, -1, 0);
          return Array.from({ length: 11 }, (_, i) => {
            const x = mesh.position.x + (i - 5) * spec.w * .08;
            let deepest = -Infinity;
            for (let j = -4; j <= 8; j++) {
              const z = mesh.position.z + j * .01;
              ray.set(new THREE.Vector3(x, BED.top, z), up);
              const bottom = ray.intersectObject(mesh, true)[0];
              if (!bottom) continue;
              ray.set(new THREE.Vector3(x, BED.top + .2, z), down);
              const surface = ray.intersectObject(duvet, true)[0];
              if (surface) deepest = Math.max(deepest, surface.point.y - bottom.point.y);
            }
            return Number.isFinite(deepest) ? mm(deepest) : null;
          });
        };
        sageSeat = seatDepths(bedCovers[sageIndex]);
        mustardSeat = seatDepths(bedCovers[mustardIndex]);
        const sleepBottoms = [0, 1].flatMap((seed) => coverSamples(bedCovers[seed], seed, 12).bottom);
        sleepEmbed = embedOf(sleepBottoms, crownAt);
        const throwMesh = root.getObjectByName("bed-throw");
        throwMesh.updateWorldMatrix(true, true);
        throwPoints = [];
        const tpos = throwMesh.geometry.attributes.position;
        for (let i = 0; i < tpos.count; i++) {
          const p = new THREE.Vector3().fromBufferAttribute(tpos, i).applyMatrix4(throwMesh.matrixWorld);
          if (Math.abs(p.x - BED.x) < .55 && p.y > BED.top + .02) throwPoints.push(p);
        }
        throwEmbed = embedOf(throwPoints, crownAt, .016);
        const frameHalfX = (BED.w + .06) / 2, frameHalfZ = (BED.l + .06) / 2, mattressHalfZ = (BED.l - .02) / 2;
        duvetMattress = boxGap(duvetPoints, [BED.x - BED.w / 2, BED.top - .22, BED.z - mattressHalfZ], [BED.x + BED.w / 2, BED.top, BED.z + mattressHalfZ]);
        duvetFrame = boxGap(duvetPoints, [BED.x - frameHalfX, .07, BED.z - frameHalfZ], [BED.x + frameHalfX, .26, BED.z + frameHalfZ]);
        duvetHead = Infinity;
        for (const k of [0, 1]) {
          const cy = .385 + k * .235, cz = north - .045;
          duvetHead = Math.min(duvetHead, boxGap(duvetPoints, [BED.x - frameHalfX, cy - .1125, cz - .045], [BED.x + frameHalfX, cy + .1125, cz + .045]));
        }
        const nsx = BED.x - BED.w / 2 - .27, nsz = north + .27;
        duvetNightstand = Math.min(
          boxGap(duvetPoints, [nsx - .215, .47, nsz - .215], [nsx + .215, .515, nsz + .215]),
          boxGap(duvetPoints, [nsx - .19, .07, nsz - .19], [nsx + .19, .48, nsz + .19]),
        );
      }
      const frameHalfX = (BED.w + .06) / 2, frameHalfZ = (BED.l + .06) / 2, mattressHalfZ = (BED.l - .02) / 2;
      let head = Infinity;
      for (const k of [0, 1]) {
        const cy = .385 + k * .235, cz = north - .045;
        head = Math.min(head, boxGap(sage.all.concat(mustard.all), [BED.x - frameHalfX, cy - .1125, cz - .045], [BED.x + frameHalfX, cy + .1125, cz + .045]));
      }
      const piping = sageMesh.getObjectByName("pillow-piping");
      const leanDeg = (mesh) => {
        const origin = new THREE.Vector3(), axis = new THREE.Vector3(0, 0, 1);
        mesh.updateWorldMatrix(true, true);
        origin.setFromMatrixPosition(mesh.matrixWorld);
        axis.applyMatrix4(mesh.matrixWorld).sub(origin);
        return Math.round(Math.acos(Math.min(1, Math.abs(axis.y) / axis.length())) * 1800 / Math.PI) / 10;
      };
      const navy = coverSamples(bedCovers[1], 1, 14);
      const oat = coverSamples(bedCovers[0], 0, 14);
      // Press into the sewn pillow, not its outer box: a point counts only when it sits between the two sheets.
      const profilePress = (points, mesh, spec, seed) => {
        mesh.updateWorldMatrix(true, true);
        const inv = mesh.matrixWorld.clone().invert();
        let worst = 0;
        for (const p of points) {
          const l = p.clone().applyMatrix4(inv);
          if (Math.abs(l.x) > spec.w / 2 || Math.abs(l.z) > spec.d / 2) continue;
          const u = Math.max(-1, Math.min(1, l.x / (spec.w / 2)));
          const v = Math.max(-1, Math.min(1, l.z / (spec.d / 2)));
          const s = bedPillowPoint(u, v, spec, seed);
          if (l.y < s.lower || l.y > s.upper) continue;
          worst = Math.max(worst, Math.min(l.y - s.lower, s.upper - l.y, spec.d / 2 - Math.abs(l.z), spec.w / 2 - Math.abs(l.x)));
        }
        return worst;
      };
      return {
        painted: duvetPainted,
        sageColor: "#" + pillowMatSage.color.getHexString(),
        mustardColor: "#" + pillowMatC.color.getHexString(),
        chambrayColor: "#" + pillowMatB.color.getHexString(),
        oatColor: "#" + pillowMat.color.getHexString(),
        weaveOwn: pillowMatSage.map !== pillowMatC.map && pillowMatSage.map !== pillowMatB.map && pillowMatC.map !== pillowMatB.map,
        sageSeatMm: sageSeat, sageEmbedMm: sageSeat.length ? Math.max(...sageSeat) : null,
        mustardSeatMm: mustardSeat, mustardEmbedMm: mustardSeat.length ? Math.max(...mustardSeat) : null,
        sleepEmbedMm: sleepEmbed === null ? null : mm(sleepEmbed),
        throwEmbedMm: throwEmbed === null ? null : mm(throwEmbed),
        duvetMattressMm: duvetMattress === null ? null : mm(duvetMattress),
        duvetFrameMm: duvetFrame === null ? null : mm(duvetFrame),
        duvetHeadMm: duvetHead === null ? null : mm(duvetHead),
        duvetNightstandMm: duvetNightstand === null ? null : mm(duvetNightstand),
        mattressClearanceMm: mm(Math.min(
          boxGap(sage.all, [BED.x - BED.w / 2, BED.top - .22, BED.z - mattressHalfZ], [BED.x + BED.w / 2, BED.top, BED.z + mattressHalfZ]),
          boxGap(mustard.all, [BED.x - BED.w / 2, BED.top - .22, BED.z - mattressHalfZ], [BED.x + BED.w / 2, BED.top, BED.z + mattressHalfZ]),
        )),
        frameClearanceMm: mm(Math.min(
          boxGap(sage.all, [BED.x - frameHalfX, .07, BED.z - frameHalfZ], [BED.x + frameHalfX, .26, BED.z + frameHalfZ]),
          boxGap(mustard.all, [BED.x - frameHalfX, .07, BED.z - frameHalfZ], [BED.x + frameHalfX, .26, BED.z + frameHalfZ]),
        )),
        headboardClearanceMm: mm(head),
        throwClearanceMm: mm(gaps["bed-pillow-mustard"]),
        sleepingClearanceMm: mm(Math.min(gaps["bed-pillow"], gaps["bed-pillow-2"])),
        mustardBackPressMm: mm(Math.max(
          profilePress(mustard.all, sageMesh, bedCovers[sageIndex], sageIndex),
          profilePress(mustard.all, root.getObjectByName("bed-pillow-2"), bedCovers[1], 1),
          profilePress(mustard.all, root.getObjectByName("bed-pillow"), bedCovers[0], 0),
        )),
        sageBackPressMm: mm(Math.max(
          profilePress(sage.all, root.getObjectByName("bed-pillow"), bedCovers[0], 0),
          profilePress(sage.all, root.getObjectByName("bed-pillow-2"), bedCovers[1], 1),
        )),
        mustardSleepGapMm: mm(Math.min(minDist(mustard.all, navy.all), minDist(mustard.all, oat.all))),
        sageSleepGapMm: mm(minDist(sage.all, oat.all)),
        mustardLeanDeg: leanDeg(root.getObjectByName("bed-pillow-mustard")),
        sageLeanDeg: leanDeg(sageMesh),
        mustardTiltDeg: Math.round(root.getObjectByName("bed-pillow-mustard").rotation.y * 1800 / Math.PI) / 10,
        sageTiltDeg: Math.round(sageMesh.rotation.y * 1800 / Math.PI) / 10,
        sageYawDeg: Math.round(sageMesh.rotation.y * 1800 / Math.PI) / 10,
        footStripClearanceMm: mm(minDist(sage.all.concat(mustard.all), throwPoints)),
        pipingClearanceMm: mm(minDist(sage.seam, mustard.seam) - .006),
        addedVertices: sageMesh.geometry.attributes.position.count + piping.geometry.attributes.position.count,
        addedMeshes: 2,
      };
    },
    batch4() { // local QA only: the ceiling, console skins and night foreground
      const bx = (n) => { const o = root.getObjectByName(n) ?? scene.getObjectByName(n); if (!o) return null; const b = new THREE.Box3().setFromObject(o); return { min: b.min.toArray(), max: b.max.toArray() }; };
      const lamp = bx("ring-lamp");
      const skin = bx("game-console-skin"), glow = bx("ceiling-glow");
      ensureNightForeground(); // QA only: ask for the night picture, then report whether it has arrived
      return { ready: !!(lamp && skin && glow && fgTex.night), lamp, glow, skin, console: bx("game-console"), consoleTop: bx("game-console-top")?.max[1], fgNightLoaded: !!fgTex.night, fgIsNight: fgMat.map === fgTex.night };
    },
    windowParts() { // local QA only
      const bx = (n) => { const b = new THREE.Box3().setFromObject(root.getObjectByName(n)); return { min: b.min.toArray(), max: b.max.toArray() }; };
      const sashEl = root.getObjectByName("window-sash"), fgEl = root.getObjectByName("window-foreground");
      return { sash: sashEl.visible, foreground: fgEl.visible, sashBox: bx("window-sash"), fgBox: bx("window-foreground"),
        boxesHidden: ["window-frame-top", "window-frame-bottom", "window-frame-left", "window-frame-right", "window-mullion"].every((n) => !root.getObjectByName(n).visible) };
    },
    sillFit() { // local QA only: millimetre seat and clearance of the window-sill cluster
      scene.updateMatrixWorld(true);
      const box = (n) => new THREE.Box3().setFromObject(root.getObjectByName(n), true);
      const mm = (v) => Math.round(v * 10000) / 10;
      const sill = box("window-sill"), glass = box("window-glass"), sash = box("window-sash"), plaque = box("house-plaque"), radiator = box("brooklyn-radiator");
      const curtains = []; root.getObjectByName("curtains")?.traverse((o) => { if (o.name === "curtain-panel") curtains.push(new THREE.Box3().setFromObject(o)); });
      curtains.sort((a, b) => a.min.x - b.min.x);
      const names = ["window-sill-plant", "window-sill-book", "window-sill-postcard", "window-sill-glass", "window-sill-water"];
      const props = Object.fromEntries(names.map((n) => [n, box(n)]));
      const inside = (b) => b.min.x >= sill.min.x + .004 && b.max.x <= sill.max.x - .004 && b.min.z >= sill.min.z + .002 && b.max.z <= sill.max.z - .003;
      const gapX = (a, b) => Math.max(a.min.x - b.max.x, b.min.x - a.max.x);
      return {
        sill: { min: sill.min.toArray(), max: sill.max.toArray(), top: sill.max.y, depthMm: mm(sill.max.z - sill.min.z) },
        glassZ: glass.max.z, sashZ: sash.max.z, sashY0: sash.min.y,
        curtainInnerX: { left: curtains[0]?.max.x ?? null, right: curtains[1]?.min.x ?? null },
        curtainHemY: Math.min(...curtains.map((c) => c.min.y)),
        curtainBackZ: Math.min(...curtains.map((c) => c.min.z)),
        plaqueGapMm: mm(Math.max(plaque.min.x - sill.max.x, sill.min.x - plaque.max.x, plaque.min.y - sill.max.y)),
        radiatorGapMm: mm(sill.min.y - radiator.max.y),
        seatMm: Object.fromEntries(names.map((n) => [n, mm(props[n].min.y - sill.max.y)])),
        inside: Object.fromEntries(names.map((n) => [n, inside(props[n])])),
        glassClearMm: Object.fromEntries(names.map((n) => [n, mm(props[n].min.z - glass.max.z)])),
        sashClearMm: Object.fromEntries(names.map((n) => [n, mm(Math.min(props[n].min.x - sash.min.x, sash.max.x - props[n].max.x))])),
        curtainClearMm: Object.fromEntries(names.map((n) => [n, { left: mm(gapX(props[n], curtains[0])), right: mm(curtains[1].min.x - props[n].max.x), hem: mm(curtains[0].min.y - props[n].max.y), back: mm(curtains[0].min.z - props[n].max.z) }])),
        bounds: Object.fromEntries(names.map((n) => [n, { min: props[n].min.toArray(), max: props[n].max.toArray() }])),
        glint: { opacity: sillGlintMat.opacity, color: "#" + sillGlintMat.color.getHexString() },
        meshes: names.concat(["window-sill-glint"]).filter((n) => root.getObjectByName(n)),
      };
    },
    inView(names) { // local QA only: where the named objects' centres land on screen (-1..1; z < 1 means in front of the camera)
      camera.updateMatrixWorld(); scene.updateMatrixWorld(true);
      return Object.fromEntries(names.map((n) => { const o = root.getObjectByName(n); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()).project(camera);
        const corners = [b.min.x, b.max.x].flatMap((x) => [b.min.y, b.max.y].flatMap((y) => [b.min.z, b.max.z].map((z) => new THREE.Vector3(x, y, z).project(camera))));
        return [n, { x: +c.x.toFixed(2), y: +c.y.toFixed(2), z: +c.z.toFixed(3), minX: +Math.min(...corners.map((v) => v.x)).toFixed(2), maxX: +Math.max(...corners.map((v) => v.x)).toFixed(2) }]; }));
    },
    rugs() { // local QA only
      const bx = (n) => { const b = new THREE.Box3().setFromObject(root.getObjectByName(n)); return { min: b.min.toArray(), max: b.max.toArray() }; };
      return { sleep: bx("zone-sleep-rug"), lounge: bx("zone-lounge-rug"), tv: bx("zone-tv-rug"), bed: bx("bed-frame"), bedside: bx("bedside-top") };
    },
    tvCorner() { // local QA only: rug, console, TV panel, and controller bounds
      const bx = (o) => { const b = new THREE.Box3().setFromObject(o); return { min: b.min.toArray(), max: b.max.toArray() }; };
      const get = (n) => root.getObjectByName(n);
      return { rug: bx(get("zone-tv-rug")), unit: bx(get("tv-unit")), console: bx((() => { const g = new THREE.Group(); return get("game-console"); })()), pad: bx(get("game-pad")),
        dock: bx(get("game-pad-dock")), soundbar: bx(get("tv-soundbar")), cab: bx(get("tv-unit-nyc-cab")),
        tvPanel: bx(get("tv-panel")), cabinetTop: bx(get("tv-console")),
        shelfTop: new THREE.Box3().setFromObject(get("tv-console-bottom")).max.y, topUnderside: new THREE.Box3().setFromObject(get("tv-console")).min.y };
    },
    robotState() { const rb = tapTargets.robot; if (!rb) return { loaded: false }; scene.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(rb), p = b.getCenter(new THREE.Vector3()).project(camera); return { loaded: true, hopping, pending: !!pendingRobot, y: rb.position.y, yaw: rb.rotation.y, position: b.getCenter(new THREE.Vector3()).toArray(), ndc: { x: p.x, y: p.y, z: p.z } }; }, // local QA only
    doorState: () => { const b=new THREE.Box3().setFromObject(root.getObjectByName("door-slab")), p=b.getCenter(new THREE.Vector3()).project(camera); return { open: doorPivot.rotation.y !== 0, angle: doorPivot.rotation.y, ndc: { x:p.x,y:p.y,z:p.z }, active: !!leaving, elapsed: leaving ? performance.now()-leaving.started : 0, fading: !!leaving?.fading }; }, toggleLightSwitch, leaveToRoom01, cancelRobotFollow: pauseRobotForTravelChoice, resumeTravelBubble, closePortal, hideRobotBubble, sayMood, storyAt, storyTargets: () => Object.fromEntries(Object.keys(PROP_STORIES).filter((key) => root.getObjectByName(key)).map((key) => { const o = root.getObjectByName(key), c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).project(camera); return [key, { x: c.x, y: c.y, z: c.z }]; })), propStory: () => ({ key: storyKey, text: storyCaption.textContent, visible: storyCaption.style.opacity === "1" }), tapRobot, info, reach, arrive, lookTo, looks: () => ({ name: lookName, yaw: look.yaw - look0.yaw, pitch: look.pitch - look0.pitch }), vinyl: vinylInfo, arriving: () => arriving, windowArt, setTime, setMood, setPosters, setChoice, resize: () => { resize(); render(); }, render, camera, controls, moods: Object.keys(MOODS),
    choices: Object.fromEntries(Object.entries(CHOICES).map(([k, v]) => [k, Array.isArray(v) ? v : Object.keys(v)])),
    // average brightness of the rendered frame (0-255), so tests can prove no mood is blown out or crushed to black
    brightness() { render(); const gl = renderer.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); let sum = 0, n = 0; for (let i = 0; i < px.length; i += 4 * 37) { sum += (px[i] + px[i + 1] + px[i + 2]) / 3; n++; } return sum / n; },
    setLang(l) { lang = l; boardCard.refresh(); tvShort.setLang(l); if (storyKey) storyCaption.textContent = PROP_STORIES[storyKey][l] || PROP_STORIES[storyKey].zh; renderer.domElement.setAttribute("aria-label", TEXT[l].canvas); if(hitTarget)hitTarget.setAttribute("aria-label",copy().robotLine||"Follow me, back to the living room."); },
  };
}
