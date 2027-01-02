import * as T from "../vendor/three.module.min.js";

// Soft draped textiles for the entry hook rail (Batch C):
// - Hook #2 (x = 0.467): fjord-blue wool scarf with closed-ring cross-section
//   (rounded sewn edges, soft pleats, gentle lateral tail split, woven fringe).
// - Hook #4 (x = 0.881): unbleached flax linen studio tote bag carrying a
//   rolled chair-study sheet peeking out of the open mouth.
// All geometries stay indexed and merge into Envelope and entry (0 extra draw calls).
const WOOL = [0x536578, 12], WOOL_HEM = [0x425161, 12];
const LINEN = [0xd8ccb7, 13], LINEN_DARK = [0xb3a48c, 13], INNER = [0x786d5c, 13];
const PAPER = 0xf0eadd, TIE = [0x5b6c83, 13];

function woolTail(put, x0, yHook, zHook, opts) {
  const { len, width, side, seed, twist } = opts;
  const along = 32, across = 4, ring = 2 * (across + 1) + 2;
  const pos = [], idx = [];
  const halfW = width / 2;
  for (let j = 0; j <= along; j++) {
    const t = j / along;
    // Wide pinch window at the hook so the top reads as gathered wool.
    const pinch = 0.42 + 0.58 * Math.min(1, Math.pow(t / 0.32, 0.72));
    const w = halfW * pinch;
    const thick = (0.0052 - 0.0011 * t) * (1 + 0.14 * Math.sin(t * 11 + seed));
    const lat = side * (0.008 + 0.052 * Math.tanh(t * 2.7)) + 0.01 * Math.sin(t * 5.2 + seed);
    const zDrift = (side > 0 ? -0.022 : -0.01) * Math.min(1, t * 2.4)
      - 0.014 * t + 0.009 * Math.sin(t * 6.5 + seed * 1.4);
    const ang = twist * Math.sin(t * Math.PI * 0.92 + seed * 0.3);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const y = yHook - len * t;
    const cx = x0 + lat;
    const cz = zHook + zDrift;

    // Closed ring: front row (L->R) -> right cap -> back row (R->L) -> left cap
    const makePt = (u, sgn) => {
      const lx = u * w;
      const pleat = 0.0055 * (1 - 0.55 * t) * Math.sin(u * Math.PI * 2 + seed)
        + 0.004 * Math.cos(u * Math.PI * 1.5 - t * 6 + seed);
      const lz = sgn * thick + pleat;
      return [cx + lx * ca - lz * sa, y, cz + lx * sa + lz * ca];
    };
    for (let i = 0; i <= across; i++) pos.push(...makePt(-1 + 2 * i / across, -1));
    pos.push(...makePt(1.04, 0));
    for (let i = across; i >= 0; i--) pos.push(...makePt(-1 + 2 * i / across, 1));
    pos.push(...makePt(-1.04, 0));
  }
  for (let j = 0; j < along; j++) {
    for (let i = 0; i < ring; i++) {
      const a = j * ring + i, b = j * ring + (i + 1) % ring;
      idx.push(a, a + ring, b, b, a + ring, b + ring);
    }
  }
  // Cap top & bottom cleanly so geometry is watertight.
  const botOff = along * ring;
  for (let i = 1; i < ring - 1; i++) {
    idx.push(0, i + 1, i);
    idx.push(botOff, botOff + i, botOff + i + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.computeBoundingBox();
  const tailBounds = g.boundingBox.clone();
  put(WOOL, g);

  // Subtle woven fringe along bottom hem.
  const strands = 9;
  const endLat = side * (0.008 + 0.052 * Math.tanh(2.7)) + 0.01 * Math.sin(5.2 + seed);
  const endZ = zHook + (side > 0 ? -0.022 : -0.01) - 0.014 + 0.009 * Math.sin(6.5 + seed * 1.4);
  const endAng = twist * Math.sin(Math.PI * 0.92 + seed * 0.3);
  const endY = yHook - len;
  for (let k = 0; k < strands; k++) {
    const u = -0.84 + 1.68 * k / (strands - 1);
    const fx = x0 + endLat + u * halfW * Math.cos(endAng);
    const fz = endZ + u * halfW * Math.sin(endAng);
    const drop = 0.048 + 0.008 * Math.sin(k * 2.3 + seed);
    const sway = (k % 2 ? 1 : -1) * 0.003;
    const strand = new T.CylinderGeometry(0.0018, 0.0024, drop, 5);
    put(WOOL_HEM, strand, fx + sway * 0.5, endY - drop / 2 + 0.008, fz);
  }
  return tailBounds;
}

function scarfOnHook(shop, x, yKnob, zStem) {
  const { put, ball, check } = shop;
  // Soft rounded knot/wrap seated directly over the brass stem behind the birch knob.
  const wrap = new T.TorusGeometry(0.022, 0.013, 10, 20).rotateY(Math.PI / 2).scale(1.18, 0.85, 0.95);
  put(WOOL, wrap, x, yKnob - 0.004, zStem);
  const b1 = woolTail(put, x, yKnob - 0.006, zStem, { len: 0.54, width: 0.145, side: -1, seed: 0.7, twist: -0.22 });
  const b2 = woolTail(put, x, yKnob - 0.006, zStem, { len: 0.65, width: 0.145, side: 1, seed: 2.1, twist: 0.18 });
  const bounds = b1.union(b2);
  check("entry scarf clear of wall", 2.5 - bounds.max.z, 0.01, 0.18);
  check("entry scarf clear of floor", bounds.min.y, 0.85, 1.3);
  check("entry scarf below print", 1.76 - bounds.max.y, 0.06, 0.25);
  return bounds;
}

function toteOnHook(shop, x, yKnob, zStem) {
  const { put, rod, box, check } = shop;
  const mouthY = 1.36, bodyH = 0.34, topW = 0.27, botW = 0.295;
  const centerZ = zStem - 0.008;

  // Two arched linen straps looping over the peg behind the birch knob.
  for (const [dz, sideX, s] of [[-0.014, 0.072, -1], [0.012, 0.068, 1]]) {
    const pts = [
      new T.Vector3(x - sideX, mouthY - 0.012, centerZ + dz * 1.1),
      new T.Vector3(x - sideX * 0.78, mouthY + 0.135, centerZ + dz * 0.85),
      new T.Vector3(x - 0.022, yKnob + 0.004, zStem + s * 0.004),
      new T.Vector3(x, yKnob + 0.008, zStem + s * 0.004),
      new T.Vector3(x + 0.022, yKnob + 0.004, zStem + s * 0.004),
      new T.Vector3(x + sideX * 0.78, mouthY + 0.135, centerZ + dz * 0.85),
      new T.Vector3(x + sideX, mouthY - 0.012, centerZ + dz * 1.1),
    ];
    const strap = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 28, 0.0068, 6, false);
    strap.scale(1, 1, 0.58);
    // Keep strap centered on hook z after Z-scale.
    strap.translate(0, 0, zStem * (1 - 0.58));
    put(LINEN_DARK, strap);
  }

  // Softly slumped closed-volume linen tote bag with real wall depth.
  const uSteps = 20, vSteps = 12;
  const pos = [], idx = [];
  for (let j = 0; j <= vSteps; j++) {
    const v = j / vSteps; // 0 = bottom, 1 = mouth rim
    const y = mouthY - bodyH * (1 - v);
    const hw = 0.5 * (botW * (1 - v) + topW * v) * (0.95 + 0.05 * Math.sin(v * Math.PI));
    const hd = 0.036 * (0.68 + 0.52 * Math.sin(Math.pow(1 - v, 0.65) * Math.PI * 0.92));
    for (let i = 0; i <= uSteps; i++) {
      const a = (i / uSteps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      // Rounded-rectangle superellipse cross-section for gusseted canvas feel.
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.52);
      const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.65);
      const ripple = 0.0028 * Math.sin(a * 3 + v * 4) * (1 - v * 0.5);
      pos.push(x + sx * hw, y, centerZ + sz * hd + ripple);
    }
  }
  const stride = uSteps + 1;
  for (let j = 0; j < vSteps; j++) {
    for (let i = 0; i < uSteps; i++) {
      const a = j * stride + i, b = a + 1;
      idx.push(a, a + stride, b, b, a + stride, b + stride);
    }
  }
  // Bottom cap
  const botCenterIdx = pos.length / 3;
  pos.push(x, mouthY - bodyH - 0.006, centerZ);
  for (let i = 0; i < uSteps; i++) idx.push(botCenterIdx, i, i + 1);
  const bagGeo = new T.BufferGeometry();
  bagGeo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  bagGeo.setAttribute("uv", new T.BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  bagGeo.setIndex(idx);
  bagGeo.computeVertexNormals();
  bagGeo.computeBoundingBox();
  const bagBounds = bagGeo.boundingBox.clone();
  put(LINEN, bagGeo);

  // Darkened open-mouth interior liner + folded top hem band tucked cleanly within the rounded rim.
  const liner = new T.CylinderGeometry(topW * 0.42, topW * 0.40, 0.022, 20);
  liner.scale(1, 1, 0.14);
  put(INNER, liner, x, mouthY - 0.010, centerZ);
  const hem = new T.CylinderGeometry(topW * 0.47, topW * 0.48, 0.020, 24);
  hem.scale(1, 1, 0.165);
  put(LINEN_DARK, hem, x, mouthY - 0.011, centerZ);

  // Subtle rolled drawing sheet peeking out the tote mouth (echoes the drafting desk).
  const rollLen = 0.25, r = 0.0185;
  const roll = new T.CylinderGeometry(r, r, rollLen, 18);
  put(PAPER, roll, x - 0.068, mouthY + 0.015, centerZ - 0.004, [0, 0, -0.22]);
  const band = new T.CylinderGeometry(r + 0.0012, r + 0.0012, 0.011, 18);
  put(TIE, band, x - 0.062, mouthY + 0.042, centerZ - 0.004, [0, 0, -0.22]);

  // Subtle stitched seam pockets / vertical straps anchoring on front face.
  for (const s of [-1, 1]) {
    box(LINEN_DARK, x + s * 0.072, mouthY - 0.036, centerZ - 0.028, 0.015, 0.046, 0.004);
  }
  check("entry tote clear of wall", 2.5 - bagBounds.max.z, 0.01, 0.18);
  check("entry tote clear of floor", bagBounds.min.y, 0.85, 1.3);
  check("entry tote clear of door trim", 1.3435 - bagBounds.max.x, 0.18, 0.5);
  return bagBounds;
}

export function entryProps(shop) {
  // Hooks at x = 0.26, 0.467, 0.674, 0.881; peg ball center y = 1.657, z = 2.365; stem back z = 2.45.
  const scarfBounds = scarfOnHook(shop, 0.467, 1.656, 2.412);
  const toteBounds = toteOnHook(shop, 0.881, 1.656, 2.412);
  const gap = Math.max(
    toteBounds.min.x - scarfBounds.max.x,
    scarfBounds.min.x - toteBounds.max.x
  );
  shop.check("entry scarf clear of tote", gap, 0.06, 0.4);
}
