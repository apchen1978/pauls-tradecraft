// The seat by the window (Paul 2027-01-01): one day of the cafe told in six pages, one per mood.
// One mesh and one drawing: the two pages of the open notebook, a second cup and an umbrella share a canvas, and each mood shows only what belongs to its page.
import * as THREE from "../vendor/three.module.min.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";

const PAGE_W = 384, PAGE_H = 512, SWATCH = 32;
const COLOURS = { cup: "#efe9dc", coffee: "#3a2217", saucer: "#8fa79a", cloth: "#2f4a5c", clothDark: "#24394a", wood: "#8a5a36", metal: "#b9a67c" };
const NAMES = Object.keys(COLOURS), W = PAGE_W * 2, H = PAGE_H + SWATCH;

function page(g, mood) {
  g.fillStyle = "#f3ead6"; g.fillRect(0, 0, W, PAGE_H);
  const gutter = g.createLinearGradient(PAGE_W - 46, 0, PAGE_W + 46, 0); gutter.addColorStop(0, "rgba(110,84,52,0)"); gutter.addColorStop(.5, "rgba(110,84,52,.34)"); gutter.addColorStop(1, "rgba(110,84,52,0)");
  g.fillStyle = gutter; g.fillRect(PAGE_W - 46, 0, 92, PAGE_H);
  g.strokeStyle = "rgba(96,120,140,.20)"; g.lineWidth = 1.4;
  for (let y = 92; y < PAGE_H - 20; y += 38) { g.beginPath(); g.moveTo(24, y); g.lineTo(PAGE_W - 26, y); g.moveTo(PAGE_W + 26, y); g.lineTo(W - 24, y); g.stroke(); }
  const ink = "#1b2745", hand = "'KaiTi','STKaiti','BiauKai','DFKai-SB','Kaiti TC','Segoe Script',cursive";
  g.fillStyle = g.strokeStyle = ink; g.lineCap = g.lineJoin = "round";
  const say = (text, x, y, size = 33) => { g.font = `${size}px ${hand}`; g.lineWidth = size / 34; g.strokeText(text, x, y); g.fillText(text, x, y); };
  const cross = (x, y, w) => { g.lineWidth = 3; g.beginPath(); g.moveTo(x, y - 10); g.bezierCurveTo(x + w * .3, y - 17, x + w * .6, y - 4, x + w, y - 12); g.stroke(); };
  const path = (width, points) => { g.lineWidth = width; g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const today = new Date(); say(`${today.getMonth() + 1} 月 ${today.getDate()} 日　星期${"日一二三四五六"[today.getDay()]}`, 34, 62, 30); // the visitor's own day
  const step = ["morning", "noon", "golden", "rain", "closing", "series"].indexOf(mood);
  if (step >= 1) { say("今天的咖啡很香", 34, 124); cross(32, 124, 236); say("其實我是想說", 34, 162); cross(32, 162, 204); say("如果你今天", 34, 238); say("會經過這裡", 34, 276); }
  if (step >= 2) { // the corner of the street: a plane tree, a lamp and someone who has slowed down
    g.save(); g.translate(0, -64);
    const X = PAGE_W + 40; path(4, [[X, 372], [X + 296, 372]]); path(6, [[X + 66, 372], [X + 70, 250], [X + 58, 196]]); path(4, [[X + 70, 262], [X + 98, 214]]);
    g.lineWidth = 3; for (const [x, y, r] of [[44, 168, 34], [86, 148, 38], [122, 186, 30], [74, 196, 26]]) { g.beginPath(); g.arc(X + x, y, r, .3, 6.1); g.stroke(); }
    path(3, [[X + 252, 372], [X + 252, 208], [X + 232, 200]]); g.beginPath(); g.arc(X + 228, 212, 11, 0, 7); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.arc(X + 178, 262, 13, 0, 7); g.stroke(); path(4, [[X + 178, 276], [X + 176, 322], [X + 164, 368]]); path(4, [[X + 176, 322], [X + 190, 366]]); path(3.4, [[X + 160, 310], [X + 177, 288], [X + 196, 308]]);
    g.restore();
  }
  if (step >= 3) { g.fillStyle = "rgba(43,58,85,.16)"; for (const [x, y, r] of [[92, 330, 15], [210, 352, 10], [296, 300, 12], [486, 118, 11], [640, 420, 14]]) { g.beginPath(); g.ellipse(x, y, r, r * .8, .4, 0, 7); g.fill(); } g.fillStyle = ink; say("下雨了。真好。", 34, 352); }
  if (step >= 4) { g.strokeStyle = "rgba(112,66,34,.42)"; for (const [x, y, r] of [[PAGE_W + 74, 404, 38], [PAGE_W + 136, 418, 36]]) { g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, .5, 6.3); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, r - 7, 2, 5.4); g.stroke(); } g.strokeStyle = ink; }
  if (step >= 5) { say("明天見，", 34, 428, 44); say("老位子。", 34, 478, 44); }
}

export function createStory({ pages, table, wallX, compact }) {
  const canvas = document.createElement("canvas"), k = compact ? .75 : 1.5; canvas.width = W * k; canvas.height = H * k;
  const g = canvas.getContext("2d"), map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const draw = (mood) => { g.setTransform(k, 0, 0, k, 0, 0); page(g, mood); NAMES.forEach((name, i) => { g.fillStyle = COLOURS[name]; g.fillRect(i * W / NAMES.length, PAGE_H, W / NAMES.length + 1, SWATCH); }); map.needsUpdate = true; };
  const flat = (geometry, name) => { const uv = geometry.attributes.uv, u = (NAMES.indexOf(name) + .5) / NAMES.length, v = SWATCH / 2 / H; for (let i = 0; i < uv.count; i++) uv.setXY(i, u, v); return geometry; };
  pages.forEach((geometry, side) => { const uv = geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (side + uv.getX(i)) / 2, (SWATCH + uv.getY(i) * PAGE_H) / H); });
  const turn = (profile, n) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), n);
  // The umbrella: rolled and tied, leaning on the wall under the window, its crook over the edge of the sill line.
  const umbrella = [flat(turn([[.003, 0], [.006, .03], [.021, .10], [.030, .34], [.020, .50], [.008, .56]], 8), "cloth"), flat(turn([[.0275, .315], [.0315, .325], [.0305, .345]], 8), "clothDark"),
    flat(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, .54, 0], [0, .70, 0], [0, .755, .012], [0, .775, .036], [0, .755, .060], [0, .725, .064]].map((p) => new THREE.Vector3(...p))), 8, .0075, 5), "wood")];
  const lean = new THREE.Matrix4().makeRotationZ(.17).setPosition(wallX + .165, .012, table.z + .98);
  umbrella.forEach((geometry) => geometry.applyMatrix4(lean));
  // The second cup, across the table from the first.
  const cx = table.x + .115, cz = table.z - .235, handle = new THREE.TorusGeometry(.0135, .0032, 4, 6, Math.PI).rotateZ(-Math.PI / 2).translate(.034, .034, 0).rotateY(2.2);
  const cup = [flat(turn([[0, .002], [.034, .002], [.056, .010], [.057, .012], [.032, .006], [0, .006]], 14), "saucer"), flat(turn([[.018, .006], [.021, .009], [.034, .036], [.037, .058], [.0345, .058], [.031, .036], [.0, .012]], 12), "cup"), flat(handle, "cup")];
  cup.forEach((geometry) => geometry.translate(cx, table.top, cz));
  const coffee = flat(new THREE.CircleGeometry(.0338, 12).rotateX(-Math.PI / 2).translate(cx, table.top + .048, cz), "coffee");
  const groups = [pages, umbrella, [...cup, coffee]], ends = []; let total = 0;
  for (const list of groups) { for (const geometry of list) total += geometry.index.count; ends.push(total); }
  const geometry = mergeGeometries(groups.flat());
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map, roughness: .78, side: THREE.DoubleSide })); mesh.name = "window-seat-story"; mesh.castShadow = mesh.receiveShadow = true;
  const SHOWN = { morning: 0, noon: 0, golden: 0, rain: 2, closing: 2, series: 1 }; // the pages; with the umbrella and the second cup; the umbrella left behind
  const bounds = new THREE.Box3(); for (const sheet of pages) { sheet.computeBoundingBox(); bounds.union(sheet.boundingBox); }
  let now = null;
  const apply = (mood) => { if (mood === now || !(mood in SHOWN)) return; now = mood; draw(mood); geometry.setDrawRange(0, ends[SHOWN[mood]]); story.onChange?.(story.state()); };
  const story = { mesh, bounds, apply, onChange: null, cup: { x: cx, y: table.top + .05, z: cz }, state: () => ({ page: now, umbrella: SHOWN[now] >= 1, cup: SHOWN[now] >= 2, cold: now === "closing" || now === "series" }) };
  apply("golden");
  return story;
}
