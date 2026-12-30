// The pair of court shoes on the door mat (Paul, 2026-12-31: the old model had a black disc for an opening and a square toe).
// One shoe is one leather sheet from the sole edge up to a real opening, with a lining, an insole, a tongue, crossed laces and a gum sole.
// An own design, no brand marks. Units are metres; the toe points to +z and the sole stands on y = 0.
import * as THREE from "../vendor/three.module.min.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";

const SEG = 60;
// The right shoe from above, heel first and round by the outer side: the edge of the sole (x, z) and the matching point of the opening (x, y, z).
const EDGE = [[0, -.147], [.026, -.136], [.035, -.102], [.036, -.052], [.043, .008], [.050, .060], [.047, .100], [.031, .133], [.004, .147], [-.022, .137], [-.039, .106], [-.042, .066], [-.033, .010], [-.031, -.050], [-.034, -.102], [-.026, -.136]];
const RIM = [[0, .083, -.130], [.019, .074, -.119], [.0285, .062, -.086], [.0275, .070, -.044], [.0195, .077, -.006], [.0160, .068, .024], [.0130, .060, .047], [.0080, .0565, .059], [0, .0555, .063], [-.0080, .0565, .059], [-.0130, .060, .047], [-.0160, .068, .024], [-.0195, .078, -.006], [-.0275, .072, -.044], [-.0285, .064, -.086], [-.019, .075, -.119]];
const loop = (points) => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), true, "centripetal");
const at = (curve, u) => curve.getPoint(((u % 1) + 1) % 1); // by control point, so the edge and the opening stay matched
const edge = loop(EDGE.map(([x, z]) => [x, 0, z])), rim = loop(RIM);
const mix = THREE.MathUtils.lerp;
const lift = (z) => .007 * THREE.MathUtils.smoothstep(z, .075, .15); // the toe turns up a little

function upperPoint(u, v, out = 0) {
  const s = at(edge, u).multiplyScalar(.965), o = at(rim, u);
  s.y = .0245 + lift(s.z);
  const e = new THREE.Vector3(s.x - o.x, 0, s.z - o.z), d = e.length(), h = o.y - s.y, r = THREE.MathUtils.smoothstep(d / (d + h), .15, .7);
  e.normalize();
  const p1 = s.clone().addScaledVector(e, .0025); p1.y += h * mix(.42, .92, r);
  const p2 = o.clone().addScaledVector(e, d * mix(.35, .60, r)); p2.y -= h * mix(.34, .02, r);
  const p = new THREE.CubicBezierCurve3(s, p1, p2, o).getPoint(v);
  if (out) { p.addScaledVector(e, out * (1 - r * v)); p.y += out * r * v; }
  return p;
}
function sheet(rows, cols, point, uv = true) {
  const pos = [], uvs = [], index = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const p = point(i / cols, j / rows); pos.push(p.x, p.y, p.z); uvs.push(i / cols, j / rows); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + 1, c = a + cols + 1, d = c + 1; index.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(index); g.computeVertexNormals();
  return g;
}
// A closed sheet has its seam at the heel; share the normals there.
function closeSeam(g, rows, cols) {
  const n = g.attributes.normal;
  for (let j = 0; j <= rows; j++) { const a = j * (cols + 1), b = a + cols, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
function paint(g, colour) { // a colour, or a function of the vertex index
  const n = g.attributes.position.count, c = new THREE.Color(), out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { c.set(typeof colour === "function" ? colour(i) : colour); out.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(out, 3)); return g;
}
const tube = (points, radius, segments, colour, sides = 6, closed = false) => paint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), segments, radius, sides, closed), colour);

// The leather is drawn in the sheet's own space: across is the way round the shoe (heel, outer side, toe, inner side, heel), up is from the sole to the opening.
function leather(C, compact) {
  const W = compact ? 1024 : 2048, H = W / 4, make = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
  const face = make(), relief = make(), f = face.getContext("2d"), b = relief.getContext("2d");
  const X = (u) => u * W, Y = (v) => (1 - v) * H, k = W / 2048;
  f.fillStyle = C.upper; f.fillRect(0, 0, W, H); b.fillStyle = "#909090"; b.fillRect(0, 0, W, H);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9000; i++) { const x = rnd() * W, y = rnd() * H, r = (.6 + rnd() * 1.4) * k; b.fillStyle = rnd() > .5 ? "rgba(255,255,255,.10)" : "rgba(0,0,0,.10)"; b.fillRect(x, y, r * 2, r); }
  const shape = (points) => { const p = new Path2D(); points.forEach(([u, v, cu, cv], i) => i === 0 ? p.moveTo(X(u), Y(v)) : cu === undefined ? p.lineTo(X(u), Y(v)) : p.quadraticCurveTo(X(cu), Y(cv), X(u), Y(v))); return p; };
  const panel = (points, colour, inset = 7) => {
    const p = shape(points);
    f.save(); f.shadowColor = "rgba(60,42,28,.45)"; f.shadowBlur = 7 * k; f.fillStyle = colour; f.fill(p); f.restore();
    b.fillStyle = "#c4c4c4"; b.fill(p);
    if (inset) for (const [g, dark, light] of [[f, "rgba(110,84,60,.55)", "rgba(255,251,240,.95)"], [b, "#707070", "#f0f0f0"]]) { g.save(); g.clip(p); g.setLineDash([7 * k, 5 * k]); g.lineWidth = 2.4 * k; g.strokeStyle = dark; g.translate(0, 1.4 * k); strokeInset(g, points, inset); g.translate(0, -1.4 * k); g.strokeStyle = light; strokeInset(g, points, inset); g.restore(); }
  };
  const strokeInset = (g, points, inset) => { // stitching: the same outline drawn a little smaller about its middle
    const cu = points.reduce((s, p) => s + p[0], 0) / points.length, cv = points.reduce((s, p) => s + p[1], 0) / points.length, w = Math.max(...points.map((p) => Math.abs(p[0] - cu))) * W, h = Math.max(...points.map((p) => Math.abs(p[1] - cv))) * H;
    const su = 1 - inset * k / w, sv = 1 - inset * k / h, q = ([u, v]) => [cu + (u - cu) * su, cv + (v - cv) * sv];
    g.stroke(shape(points.map((p) => p[2] === undefined ? q(p) : [...q(p), ...q([p[2], p[3]])])));
  };
  panel([[.300, -.1], [.300, .30], [.385, .34, .345, .40], [.5, .38, .44, .30], [.615, .34, .56, .30], [.700, .30, .655, .40], [.700, -.1]], C.suede); // the suede guard round the toe, one piece
  for (const m of [(u) => u, (u) => 1 - u]) { // both sides alike
    panel([[m(.232), 1.1], [m(.232), .70], [m(.300), .56, m(.262), .58], [m(.452), .74, m(.390), .62], [m(.470), 1.1]], C.suede); // the lace stay
    panel([[m(-.02), -.1], [m(-.02), .50], [m(.085), .40, m(.045), .54], [m(.150), -.1, m(.120), .20]], C.suede); // the heel counter
    panel([[m(.128), .16], [m(.205), .62, m(.160), .46], [m(.232), .60], [m(.160), .13, m(.190), .40]], C.accent, 0); // one slanted band on the side
    panel([[m(-.02), .58], [m(.042), .60], [m(.034), 1.1], [m(-.02), 1.1]], C.accent); // the heel tab
  }
  for (let i = 0; i < 5; i++) for (let j = -4; j <= 4; j++) { // breathing holes on the toe
    const u = .5 + (j + (i % 2) * .5) * .0125, v = .50 + i * .062; if (Math.abs(j) > 4 - i * .5) continue;
    for (const [g, c] of [[f, "rgba(88,68,52,.75)"], [b, "#101010"]]) { g.fillStyle = c; g.beginPath(); g.ellipse(X(u), Y(v), 5 * k, 3.6 * k, 0, 0, 7); g.fill(); }
  }
  const shade = f.createLinearGradient(0, H, 0, H * .72); shade.addColorStop(0, "rgba(84,62,44,.34)"); shade.addColorStop(1, "rgba(84,62,44,0)"); f.fillStyle = shade; f.fillRect(0, 0, W, H); // darker where the leather meets the sole
  const map = new THREE.CanvasTexture(face), bump = new THREE.CanvasTexture(relief);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = bump.anisotropy = 8;
  return { map, bump };
}

function shoeParts(C) {
  const parts = [], U = (i) => i / SEG;
  // Sole: a gum tread, a cream wall with one rust line round it, and a soft top edge.
  const wall = [[0, .955, C.gum], [.0012, .985, C.gum], [.0062, .992, C.gum], [.0062, .996, C.sole], [.0165, 1.004, C.sole], [.0165, 1.006, C.accent], [.0195, 1.006, C.accent], [.0195, 1.004, C.sole], [.0245, .998, C.sole], [.0268, .985, C.sole], [.0268, .93, C.sole]];
  const sole = closeSeam(sheet(wall.length - 1, SEG, (u, v) => { const [y, k] = wall[Math.round(v * (wall.length - 1))], p = at(edge, u).multiplyScalar(k); p.y = y + lift(p.z); return p; }), wall.length - 1, SEG);
  parts.push(paint(sole, (i) => wall[Math.floor(i / (SEG + 1))][2]));
  // The padded collar and the edge of the lace stay: a roll along the opening, thicker round the ankle.
  const roll = sheet(6, SEG, (u, v) => { const o = at(rim, u), t = at(rim, u + .004).sub(at(rim, u - .004)).normalize(), n = new THREE.Vector3(t.z, 0, -t.x).normalize(), r = o.z < -.02 ? .0042 : .0018, a = v * Math.PI * 2; return o.addScaledVector(n, Math.cos(a) * r).add(new THREE.Vector3(0, Math.sin(a) * r, 0)); });
  parts.push(paint(closeSeam(roll, 6, SEG), (i) => { const z = roll.attributes.position.getZ(i); return z < -.02 ? C.lining : C.suede; }));
  // Inside: the lining down to the insole, darker the deeper it goes.
  const inside = closeSeam(sheet(4, SEG, (u, v) => { const o = at(rim, u), s = at(edge, u).multiplyScalar(.84); s.y = .033; const p = o.clone().lerp(s, v * v * .55 + v * .45); p.y = mix(o.y, s.y, v); return p; }), 4, SEG);
  const deep = new THREE.Color(C.lining).multiplyScalar(.34), top = new THREE.Color(C.lining);
  parts.push(paint(inside, (i) => top.clone().lerp(deep, Math.min(1, Math.floor(i / (SEG + 1)) / 2.6))));
  const insole = sheet(1, SEG, (u, v) => { const p = at(edge, u).multiplyScalar(.85 * v + .001); p.y = .0335; return p; });
  parts.push(paint(insole, new THREE.Color(C.insole).multiplyScalar(.62)));
  // Tongue: a padded strip that starts under the toe end of the opening and stands up in front of the ankle.
  const spine = new THREE.CatmullRomCurve3([[0, .050, .068], [0, .0575, .046], [0, .066, .022], [0, .0755, -.004], [0, .088, -.022], [0, .102, -.031]].map((p) => new THREE.Vector3(...p)));
  const half = (v) => mix(.011, .0245, THREE.MathUtils.smoothstep(v, 0, .7)) * (v > .9 ? Math.sqrt(1 - ((v - .9) / .1) ** 2 * .55) : 1);
  const face = (side) => sheet(14, 8, (u, v) => { const p = spine.getPoint(v), t = spine.getTangent(v), n = new THREE.Vector3(0, t.z, -t.y).multiplyScalar(-1), a = u * 2 - 1, fat = .0032 * Math.sqrt(Math.max(0, 1 - a ** 4)) * (v > .96 ? .35 : 1); p.x = a * half(v); p.y -= .0055 * a * a; return p.addScaledVector(n, side * fat); });
  parts.push(paint(face(1), C.upper), paint(face(-1), C.lining));
  const tab = sheet(3, 6, (u, v) => { const w = .74 + v * .16, p = spine.getPoint(w), t = spine.getTangent(w), n = new THREE.Vector3(0, -t.z, t.y), a = (u * 2 - 1) * .42; p.x = a * half(w); p.y -= .0055 * a * a; return p.addScaledVector(n, .0038); });
  parts.push(paint(tab, C.accent));
  // Laces: one straight bar at the toe end, then crosses up to the ankle, every end going into an eyelet in the lace stay.
  const ROWS = 6, hole = (side, k) => { const u = side > 0 ? mix(.455, .275, k / (ROWS - 1)) : 1 - mix(.455, .275, k / (ROWS - 1)); return upperPoint(u, .895, .0016); };
  const over = (k) => { const v = mix(.17, .60, k / (ROWS - 1)), p = spine.getPoint(v); p.y += .0062; return p; };
  const lace = (a, b, middle, up) => parts.push(tube([a.clone().add(new THREE.Vector3(0, -.0022, 0)), a.clone().add(new THREE.Vector3(0, .0016, 0)), a.clone().lerp(middle, .55).add(new THREE.Vector3(0, .0012 + up * .4, 0)), middle.clone().add(new THREE.Vector3(0, up, 0)), b.clone().lerp(middle, .55).add(new THREE.Vector3(0, .0012 + up * .4, 0)), b.clone().add(new THREE.Vector3(0, .0016, 0)), b.clone().add(new THREE.Vector3(0, -.0022, 0))], .0019, 13, C.lace, 5));
  lace(hole(1, 0), hole(-1, 0), over(0), 0);
  for (let k = 0; k < ROWS - 1; k++) { const m = over(k + .5); lace(hole(1, k), hole(-1, k + 1), m, 0); lace(hole(-1, k), hole(1, k + 1), m, .0032); }
  for (let k = 0; k < ROWS; k++) for (const s of [-1, 1]) { const p = hole(s, k), q = upperPoint(s > 0 ? mix(.455, .275, k / (ROWS - 1)) : 1 - mix(.455, .275, k / (ROWS - 1)), .85, .0016), n = p.clone().sub(q).cross(new THREE.Vector3(0, 0, 1)).normalize().multiplyScalar(s); if (n.y < 0) n.negate();
    const ring = new THREE.TorusGeometry(.0028, .0008, 5, 12); ring.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)); ring.translate(p.x, p.y, p.z); parts.push(paint(ring, C.eyelet)); }
  // The bow: a small knot, two loops that fall to the sides and two loose ends with tips.
  const knot = over(ROWS - 1).add(new THREE.Vector3(0, .0035, .002)), K = (x, y, z) => knot.clone().add(new THREE.Vector3(x, y, z));
  parts.push(paint(new THREE.SphereGeometry(.0042, 10, 8).scale(1.25, .8, 1).translate(knot.x, knot.y, knot.z), C.lace));
  parts.push(tube([K(0, 0, 0), K(.014, .005, .004), K(.030, -.006, .012), K(.034, -.015, .020), K(.026, -.010, .022), K(.012, .001, .010), K(0, 0, 0)], .0018, 18, C.lace, 5));
  parts.push(tube([K(0, 0, 0), K(-.013, .005, .002), K(-.029, -.005, .006), K(-.035, -.015, .012), K(-.028, -.011, .017), K(-.012, .001, .008), K(0, 0, 0)], .0018, 18, C.lace, 5));
  for (const [s, z] of [[1, .040], [-1, .034]]) { const end = [K(0, 0, .001), K(s * .010, .003, .012), K(s * .022, -.008, z * .7), K(s * .031, -.021, z)]; parts.push(tube(end, .0017, 14, C.lace)); const tip = end[3].clone().add(end[3].clone().sub(end[2]).setLength(.007)); parts.push(tube([end[3], tip], .0019, 2, C.eyelet)); }
  return parts;
}

export function createSneakers({ compact = false } = {}) {
  const C = { upper: "#efe7da", suede: "#d6c4a8", accent: "#b9583f", sole: "#f0e8d8", gum: "#a9713f", lining: "#c9b99f", insole: "#d8c7a8", lace: "#f6f0e4", eyelet: "#7b6a58" };
  const { map, bump } = leather(C, compact);
  const upper = closeSeam(sheet(16, SEG, (u, v) => upperPoint(u, v)), 16, SEG);
  const rest = mergeGeometries(shoeParts(C).map((g) => { g.deleteAttribute("uv"); return g; }));
  const leatherMat = new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 1.1, roughness: .72, side: THREE.DoubleSide });
  const restMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .84, side: THREE.DoubleSide });
  // A soft dark print under each sole, so the shoe sits on the mat.
  const c = document.createElement("canvas"); c.width = 96; c.height = 192; const g = c.getContext("2d"), glow = g.createRadialGradient(48, 48, 8, 48, 48, 47);
  glow.addColorStop(0, "rgba(38,28,20,.62)"); glow.addColorStop(.55, "rgba(38,28,20,.42)"); glow.addColorStop(1, "rgba(38,28,20,0)"); g.scale(1, 2); g.fillStyle = glow; g.fillRect(0, 0, 96, 96);
  const contactGeo = new THREE.PlaneGeometry(.135, .345).rotateX(-Math.PI / 2).translate(.004, .0008, 0);
  const contactMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
  const pair = new THREE.Group(); pair.name = "sneakers";
  // Slipped off and nudged together: the left one straight, the right one turned out a little and half a thumb ahead.
  for (const [name, mirror, x, z, turn] of [["right", 1, .066, .008, .17], ["left", -1, -.064, -.004, -.04]]) {
    const shoe = new THREE.Group(); shoe.name = `sneaker-${name}`; shoe.position.set(x, 0, z); shoe.rotation.y = turn; shoe.scale.x = mirror;
    const a = new THREE.Mesh(upper, leatherMat), b = new THREE.Mesh(rest, restMat), s = new THREE.Mesh(contactGeo, contactMat);
    a.name = "sneaker-upper"; b.name = "sneaker-sole-tongue-laces"; s.name = "sneaker-contact"; s.renderOrder = 1;
    for (const m of [a, b]) { m.castShadow = true; m.receiveShadow = true; }
    shoe.add(s, a, b); pair.add(shoe);
  }
  return pair;
}
