// A full-height window onto a shallow Taipei balcony (Paul 2027-01-01: make the living room calmer, more generous and unmistakably Taipei).
// The balcony has a red quarry-tile floor, two planters and a railing of the flowered ironwork (鐵窗花) old apartments wear; the sun draws that flower on the living-room floor.
import * as THREE from "./vendor/three.module.min.js";
import { mergeGeometries } from "./vendor/BufferGeometryUtils.js";

export function createBalcony({ win, back, canvasTex, wallMat, compact }) {
  const group = new THREE.Group(); group.name = "taipei-balcony";
  const w = win.x1 - win.x0, wx = (win.x0 + win.x1) / 2, DEPTH = .42, WIDE = w + .9, z = back - DEPTH;
  const put = (geo, mat, name, cast = true) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
  // the thickness of the wall around the opening
  const T = .14, reveal = [new THREE.BoxGeometry(.02, win.y1 - win.y0, T).translate(win.x0 - .01, (win.y0 + win.y1) / 2, back - T / 2), new THREE.BoxGeometry(.02, win.y1 - win.y0, T).translate(win.x1 + .01, (win.y0 + win.y1) / 2, back - T / 2),
    new THREE.BoxGeometry(w + .04, .02, T).translate(wx, win.y1 + .01, back - T / 2)];
  put(mergeGeometries(reveal), new THREE.MeshStandardMaterial({ color: "#efe8dc", roughness: .9 }), "balcony-reveal");
  const tile = canvasTex(256, 256, (g) => { g.fillStyle = "#c9b8a4"; g.fillRect(0, 0, 256, 256); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = `hsl(${13 + r() * 5} ${38 + r() * 8}% ${40 + r() * 7}%)`; g.fillRect(x * 128 + 4, y * 128 + 4, 120, 120); } });
  tile.repeat.set(WIDE / .2, DEPTH / .2);
  put(new THREE.PlaneGeometry(WIDE, DEPTH).rotateX(-Math.PI / 2).translate(wx, .015, back - DEPTH / 2), new THREE.MeshStandardMaterial({ map: tile, roughness: .7 }), "balcony-floor", false);
  put(new THREE.BoxGeometry(WIDE, .14, .05).translate(wx, .0, z - .01), new THREE.MeshStandardMaterial({ color: "#cfc7b9", roughness: .9 }), "balcony-kerb", false);
  // the ironwork: a top and a bottom rail, slim uprights, and in every second bay a five-petal plum flower held by two scrolls
  const iron = [], R = .0062, seg = compact ? 10 : 16, TOP = 1.02, LOW = .13, bays = Math.round(WIDE / .145), bay = WIDE / bays;
  const bar = (x0, y0, x1, y1, r = R) => { const d = Math.hypot(x1 - x0, y1 - y0); iron.push(new THREE.CylinderGeometry(r, r, d, 6, 1, true).rotateZ(-Math.atan2(x1 - x0, y1 - y0)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0)); };
  const ring = (x, y, r, arc = Math.PI * 2, from = 0) => iron.push(new THREE.TorusGeometry(r, R * .82, 5, Math.max(6, Math.round(seg * arc / 6.28)), arc).rotateZ(from).translate(x, y, 0));
  const X0 = -WIDE / 2; bar(X0, TOP, -X0, TOP, .016); bar(X0, LOW, -X0, LOW, .010); bar(X0, .86, -X0, .86);
  for (let i = 0; i <= bays; i++) bar(X0 + i * bay, LOW, X0 + i * bay, TOP);
  for (let i = 0; i < bays; i++) {
    const x = X0 + (i + .5) * bay;
    ring(x, .94, .038);
    if (i % 2) { bar(x, LOW, x, .86); continue; }
    for (const y of [.5]) { for (let p = 0; p < 5; p++) { const a = Math.PI / 2 + p * Math.PI * .4; ring(x + Math.cos(a) * .031, y + Math.sin(a) * .031, .0245, Math.PI * 1.32, a - Math.PI * .66); } ring(x, y, .011); }
    for (const s of [-1, 1]) { ring(x - .030, .5 + s * .135, .030, Math.PI * 1.5, s > 0 ? -Math.PI / 2 : -Math.PI); ring(x + .030, .5 + s * .135, .030, Math.PI * 1.5, s > 0 ? 0 : Math.PI / 2); bar(x, .5 + s * .062, x, .5 + s * .36); }
  }
  put(mergeGeometries(iron).translate(wx, 0, z), new THREE.MeshStandardMaterial({ color: "#d3d6c6", roughness: .6, metalness: .15 }), "balcony-ironwork");
  // two planters: ferny green with a few brick-red blossoms
  const leaves = [], colours = [], pots = []; let seed = 41; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const leaf = (x, y, zz, len, wide, yaw, pitch, col) => { const g = new THREE.PlaneGeometry(wide, len, 1, 3).translate(0, len / 2, 0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) / len; p.setX(i, p.getX(i) * Math.sin(Math.PI * (.12 + t * .86))); p.setZ(i, t * t * len * .42); }
    g.rotateX(pitch).rotateY(yaw).translate(x, y, zz); const flat = g.toNonIndexed(); leaves.push(flat); const c = new THREE.Color().setHSL(...col); for (let i = 0; i < flat.attributes.position.count; i++) colours.push(c.r, c.g, c.b); };
  const stem = (x0, x1, y, zz) => { const z0 = back - .25, from = new THREE.Vector3(x0, .17, z0), to = new THREE.Vector3(x1, y + .006, zz), g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, new THREE.Vector3(x0 * .7 + x1 * .3, y * .72, z0 * .7 + zz * .3), to), 5, .0022, 4).toNonIndexed(), c = new THREE.Color("#55713f");
    leaves.push(g); for (let i = 0; i < g.attributes.position.count; i++) colours.push(c.r, c.g, c.b); }; // every blossom grows from the pot
  for (const [px, tall] of [[win.x0 + .42, .36], [win.x1 - .24, .46]]) {
    pots.push(new THREE.LatheGeometry([[0, .014], [.082, .014], [.105, .185], [.116, .19], [.116, .215], [.098, .215], [.092, .18], [0, .18]].map((p) => new THREE.Vector2(...p)), 20).translate(px, 0, back - .25));
    for (let i = 0; i < 46; i++) leaf(px + (rnd() - .5) * .10, .18, back - .25 + (rnd() - .5) * .08, tall * (.55 + rnd() * .5), .035 + rnd() * .02, rnd() * 6.283, .15 + rnd() * .75, [(98 + rnd() * 30) / 360, .34 + rnd() * .14, .22 + rnd() * .14]);
    for (let i = 0; i < 9; i++) { const a = rnd() * 6.283, r = .05 + rnd() * .12, y = .22 + tall * (.3 + rnd() * .4), bx = px + Math.cos(a) * r, bz = back - .25 + Math.sin(a) * r * .8; stem(px + Math.cos(a) * .03, bx, y, bz); for (let k = 0; k < 4; k++) leaf(px + Math.cos(a) * r, y, back - .25 + Math.sin(a) * r * .8, .032, .030, k * 1.57, .9, [(8 + rnd() * 8) / 360, .58, .46 + rnd() * .1]); }
  }
  put(mergeGeometries(pots), new THREE.MeshStandardMaterial({ color: "#a9573a", roughness: .85 }), "balcony-pots");
  const foliage = mergeGeometries(leaves); foliage.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3)); foliage.computeVertexNormals();
  put(foliage, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), "balcony-plants");
  return group;
}
