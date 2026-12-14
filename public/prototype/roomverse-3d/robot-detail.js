// The little robot's finer parts, shared by Rooms 01, 02 and 03 (Paul 2026-12-14: "can the little robot be made more refined?", then "do Rooms 02 and 03 too").
// Same cute silhouette as the image-to-3D model; the drawn-on look is replaced by real parts:
//   - a crisp belt band (the old belt was a faded vertex colour with ragged, stained edges), five rows with soft lips, following the body's own outline;
//   - a graphite visor bezel round the face screen with a thin lit edge (the flat black screen used to stand out of the head like a plank seen from the side);
//   - two ear modules (disc, cap, ring) and a small antenna with a lit tip.
// A chest seam was tried and dropped: the arms hang at that height, so a ring round the slice crossed them like a wire.
//
// Everything is built in the frame of the vertices you pass in (world space in Room 01, the model's own space in Rooms 02 and 03) and returned as plain geometries,
// so each room can decide how to mesh them: Room 01 hangs three meshes on the robot (so the eyes' material can light the glow and the door robot's belt can be recoloured), Room 02 does the same,
// Room 03 bakes everything into its one merged body mesh (one draw call).
//
// Contract: `verts` are the body's vertices WITHOUT the face screen; `box` is the body's Box3 (without the screen); the model faces +z.

export const ROBOT_GRAPHITE = "#34373c";
export const ROBOT_CAP = "#d6cfc2";

// Where the face goes and how the head curves: the same measuring the three rooms already did, now in one place.
export function measureRobotFace(THREE, verts, box) {
  const rH = box.max.y - box.min.y, rW = box.max.x - box.min.x, rcx = (box.min.x + box.max.x) / 2, fy = box.max.y - rH * .29;
  const frontZ = (x, y) => { let z = -Infinity; for (const v of verts) if (Math.abs(v.x - x) < rW * .06 && Math.abs(v.y - y) < rH * .05) z = Math.max(z, v.z); return z; };
  const fw = rW * .6, fh = rH * .25, z0 = frontZ(rcx, fy), ze = frontZ(rcx + fw / 2, fy), zc = Number.isFinite(z0) ? z0 : box.max.z;
  const bend = Number.isFinite(ze) && Number.isFinite(z0) ? (z0 - ze) / ((fw / 2) ** 2) : 0; // follow the head's curve across the screen
  let lift = 0; // the head bulges in places: sample a grid over the screen area and sit the screen just proud of the highest point
  for (const gx of [-.45, -.25, 0, .25, .45]) for (const gy of [-.5, -.25, 0, .25, .5]) { const x = gx * fw, z = frontZ(rcx + x, fy + gy * fh); if (Number.isFinite(z)) lift = Math.max(lift, z - (zc - bend * x * x)); }
  return { rH, rW, rcx, fy, fw, fh, zc, bend, lift, rr: fh * .35, topY: box.max.y, minY: box.min.y };
}

const roundedFrame = (THREE, w, h, r) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2 + r, -h / 2); sh.lineTo(w / 2 - r, -h / 2); sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); sh.lineTo(w / 2, h / 2 - r); sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); sh.lineTo(-w / 2 + r, h / 2); sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); sh.lineTo(-w / 2, -h / 2 + r); sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return sh; };

// The face screen: a dark rounded rectangle bent to the head's curve, centred on the origin (place it at (rcx, fy, zc + lift + .02), 2 cm proud like Room 01).
export function robotScreenGeometry(THREE, face) {
  const geo = new THREE.ShapeGeometry(roundedFrame(THREE, face.fw, face.fh, face.rr), 12), q = geo.attributes.position;
  for (let i = 0; i < q.count; i++) q.setZ(i, -face.bend * q.getX(i) ** 2);
  geo.computeVertexNormals(); return geo;
}

// Paint a geometry one colour with vertex colours (and give it an empty uv so it merges with the rest).
export function paintRobotPart(THREE, g, hex) {
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(a, i * 3);
  g.setAttribute("color", new THREE.Float32BufferAttribute(a, 3));
  return g;
}

// Returns { detail, glow, belt, topY }: `detail` (vertex-coloured graphite and cream parts), `glow` (the lit edge of the bezel and the antenna tip: use the eyes' material), `belt` (no colours: give it a material).
export function buildRobotDetail(THREE, mergeGeometries, verts, face) {
  const { rH, rcx, fy, fw, fh, zc, bend, lift, rr, topY, minY } = face;
  const band = (y, half) => { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const v of verts) if (Math.abs(v.y - y) < half) { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); } return { x0, x1, z0, z1 }; };
  // the body's outline at one height: a radius for each of 48 directions round its centre, found from the vertices in a thin slice (smoothed twice), so a ring follows the real, slightly lumpy shape
  const outline = (y, half = .012) => {
    const slice = verts.filter((v) => Math.abs(v.y - y) < half), N = 48;
    let cx = 0, cz = 0; for (const v of slice) { cx += v.x; cz += v.z; } cx /= slice.length; cz /= slice.length;
    let r = new Array(N).fill(0);
    for (const v of slice) { const dx = v.x - cx, dz = v.z - cz, k = Math.round((Math.atan2(dz, dx) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2) * N) % N; r[k] = Math.max(r[k], Math.hypot(dx, dz)); }
    for (let k = 0; k < N; k++) if (!r[k]) r[k] = (r[(k + N - 1) % N] + r[(k + 1) % N]) / 2 || .1;
    for (let pass = 0; pass < 2; pass++) r = r.map((_, k) => (r[(k + N - 1) % N] + 2 * r[k] + r[(k + 1) % N]) / 4);
    return { cx, cz, r, N };
  };
  const ringPoint = (o, k, grow, y) => { const a = (k % o.N) / o.N * Math.PI * 2; return new THREE.Vector3(o.cx + Math.cos(a) * (o.r[k % o.N] + grow), y, o.cz + Math.sin(a) * (o.r[k % o.N] + grow)); };
  const nonIndexed = (g) => { const out = g.index ? g.toNonIndexed() : g; if (!out.attributes.normal) out.computeVertexNormals(); if (!out.attributes.uv) out.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(out.attributes.position.count * 2), 2)); return out; };
  const detail = [], tint = (g, hex) => { paintRobotPart(THREE, g, hex); detail.push(nonIndexed(g)); };

  // 1) the belt: a band round the lower body, a few mm proud of it, soft top and bottom edges (five rows: lip, wall, wall, wall, lip)
  const y0 = minY + rH * .125, y1 = minY + rH * .265, rows = [[y0, -.004], [y0 + .006, .0035], [(y0 + y1) / 2, .0045], [y1 - .006, .0035], [y1, -.004]];
  const profiles = rows.map(([y]) => outline(y)), N = profiles[0].N, pos = [], idx = [];
  rows.forEach(([y, grow], ri) => { for (let k = 0; k <= N; k++) { const q = ringPoint(profiles[ri], k, grow, y); pos.push(q.x, q.y, q.z); } });
  for (let ri = 0; ri < rows.length - 1; ri++) for (let k = 0; k < N; k++) { const a = ri * (N + 1) + k, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const belt = new THREE.BufferGeometry(); belt.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); belt.setIndex(idx); belt.computeVertexNormals();

  // 2) the ear modules: a graphite disc on each side of the head at visor height, with a lighter centre cap and a thin ring
  { const hb = band(fy, rH * .045), cx = (hb.x0 + hb.x1) / 2, cz = (hb.z0 + hb.z1) / 2, half = (hb.x1 - hb.x0) / 2;
    for (const sx of [-1, 1]) {
      tint(new THREE.CylinderGeometry(.03, .03, .022, 16).rotateZ(Math.PI / 2).translate(cx + sx * (half - .003), fy - fh * .05, cz - .004), ROBOT_GRAPHITE);
      tint(new THREE.CylinderGeometry(.018, .018, .006, 14).rotateZ(Math.PI / 2).translate(cx + sx * (half + .0095), fy - fh * .05, cz - .004), ROBOT_CAP);
      tint(new THREE.TorusGeometry(.0245, .0018, 4, 16).rotateY(Math.PI / 2).translate(cx + sx * (half + .0085), fy - fh * .05, cz - .004), ROBOT_CAP);
    } }
  // 3) the antenna: a small collar and a thin rod on the top of the head (the lit tip is in `glow`)
  let topZ = zc - face.rW * .14; { let bestY = -Infinity; for (const v of verts) if (Math.abs(v.x - rcx) < .03 && v.y > bestY) { bestY = v.y; topZ = v.z; } }
  tint(new THREE.CylinderGeometry(.015, .019, .011, 14).translate(rcx, topY - .001, topZ), ROBOT_GRAPHITE);
  tint(new THREE.CylinderGeometry(.0048, .0048, .06, 6).translate(rcx, topY + .033, topZ), ROBOT_GRAPHITE);
  // 4) the visor bezel round the screen, following the head's curve like the screen does
  const wrap = (g, dz) => { const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) - bend * q.getX(i) ** 2 + dz); q.needsUpdate = true; g.computeVertexNormals(); return g; };
  const ring = (wo, ho, ro, wi, hi, ri) => { const outer = roundedFrame(THREE, wo, ho, ro), hole = roundedFrame(THREE, wi, hi, ri); outer.holes.push(new THREE.Path(hole.getPoints(4).reverse())); return outer; };
  const bezel = new THREE.ExtrudeGeometry(ring(fw + .02, fh + .02, rr + .01, fw + .001, fh + .001, rr + .0005), { depth: .007, bevelEnabled: true, bevelThickness: .0012, bevelSize: .0012, bevelSegments: 1, curveSegments: 4 });
  tint(wrap(bezel, 0).translate(rcx, fy, zc + lift + .0135), ROBOT_GRAPHITE);
  // the lit edge: a 3 mm line between the screen and the bezel, flat on the front of the bezel, and the antenna's tip
  const edge = new THREE.ShapeGeometry(ring(fw + .0065, fh + .0065, rr + .003, fw + .0005, fh + .0005, rr + .0002), 4);
  wrap(edge, 0).translate(rcx, fy, zc + lift + .0228);
  const glow = mergeGeometries([nonIndexed(edge), nonIndexed(new THREE.SphereGeometry(.0125, 10, 7).translate(rcx, topY + .0705, topZ))], false);
  return { detail: mergeGeometries(detail, false), glow, belt, topY };
}
