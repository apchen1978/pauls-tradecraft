import * as T from "../vendor/three.module.min.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";
import { measureRobotFace, robotScreenGeometry, buildRobotDetail } from "../robot-detail.js?v=auto";

// Warm matte-white porcelain ceramic × glacier grey-blue × deep graphite × brushed metal.
const SHELL_CERAMIC = 0xf0ebe2;
const BELT_GLACIER = 0x5f7d94;
const JOINT_GRAPHITE = 0x2c333c;
const METAL_BRUSHED = 0xc6cbd2;
const GLOW_IDLE = 0xdcb16f;
const GLOW_ACTIVE = 0xffd58f;

const COMPANION_POS = [0.48, 0, 0.08];
const COMPANION_YAW = 0.34;
const COMPANION_SCALE = 0.72; // ~33.1 cm tall on the oak floor beside the desk

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// One lightweight equirectangular reflection texture modelled after Room 05's
// harbour window (cool north sky), oak floor (warm bounce) and brass lamps.
function makeNordicEnvMap() {
  const w = 256, h = 128;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0.0, "#c8d6e6");
  sky.addColorStop(0.32, "#dbe2ea");
  sky.addColorStop(0.50, "#e6dfd4");
  sky.addColorStop(0.62, "#b59d84");
  sky.addColorStop(1.0, "#5c4a39");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const lobe = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  // Harbour winter window reflection behind Helsi.
  lobe(w * 0.5, h * 0.28, 62, "rgba(182,212,248,0.85)");
  lobe(w * 0.5, h * 0.34, 42, "rgba(235,244,255,0.65)");
  // Warm desk lamp & reading floor lamp lobes from the room sides/front.
  lobe(w * 0.16, h * 0.38, 44, "rgba(255,222,172,0.82)");
  lobe(w * 0.84, h * 0.32, 38, "rgba(255,212,158,0.72)");
  // Overhead opal pendant soft studio catchlight.
  lobe(w * 0.36, h * 0.12, 34, "rgba(255,242,218,0.78)");

  const tex = new T.CanvasTexture(c);
  tex.mapping = T.EquirectangularReflectionMapping;
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Subtle matte stoneware porcelain micro-grain (roughness + very gentle bump).
function makeCeramicMaps() {
  const n = 128;
  const rCanvas = document.createElement("canvas");
  const bCanvas = document.createElement("canvas");
  rCanvas.width = bCanvas.width = n;
  rCanvas.height = bCanvas.height = n;
  const rCtx = rCanvas.getContext("2d");
  const bCtx = bCanvas.getContext("2d");
  const rImg = rCtx.createImageData(n, n);
  const bImg = bCtx.createImageData(n, n);
  const rand = seededRandom(5017);

  for (let i = 0; i < n * n; i++) {
    const v = rand();
    // Target roughness range ~0.34 - 0.44 (matte-satin ceramic under clearcoat).
    let rough = 94 + v * 20;
    let bump = 122 + v * 14;
    if (v > 0.992) {
      // Sparse delicate Nordic stoneware mineral flecks.
      rough += 22;
      bump -= 24;
    }
    const j = i * 4;
    rImg.data[j] = rImg.data[j + 1] = rImg.data[j + 2] = Math.round(rough);
    rImg.data[j + 3] = 255;
    bImg.data[j] = bImg.data[j + 1] = bImg.data[j + 2] = Math.round(bump);
    bImg.data[j + 3] = 255;
  }
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const roughMap = new T.CanvasTexture(rCanvas);
  const bumpMap = new T.CanvasTexture(bCanvas);
  for (const t of [roughMap, bumpMap]) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(3, 3);
    t.needsUpdate = true;
  }
  return { roughMap, bumpMap };
}

// Fine horizontal brushed titanium/aluminum roughness map.
function makeBrushedMetalMap() {
  const w = 128, h = 64;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const rand = seededRandom(8842);
  ctx.fillStyle = "rgb(74,74,74)";
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y++) {
    const shade = Math.round(58 + rand() * 38); // roughness ~0.23 - 0.38
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, w, 1);
  }
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function drawFace(ctx, active) {
  const w = 512, h = 256;
  // Smoked obsidian glass backing with rich depth behind warm-gold eyes.
  const bg = ctx.createLinearGradient(0, 0, 56, h);
  bg.addColorStop(0, active ? "#20262e" : "#171d24");
  bg.addColorStop(0.5, active ? "#0e1319" : "#090d12");
  bg.addColorStop(1, "#04060a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Delicate curved glass sheen along the upper visor edge.
  ctx.beginPath();
  ctx.moveTo(72, 34);
  ctx.quadraticCurveTo(256, 8, 440, 34);
  ctx.strokeStyle = active ? "rgba(255,244,224,0.22)" : "rgba(255,248,236,0.13)";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.stroke();

  const ellipse = (x, y, rx, ry, color) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };

  for (const side of [-1, 1]) {
    const cx = 256 + side * 98;
    // Soft muted terracotta-peach cheek blush.
    ellipse(cx + side * 42, 182, 28, 11, active ? "rgba(226,148,122,0.58)" : "rgba(210,142,118,0.34)");

    if (active) {
      // Cozy smiling warm-gold arched eyes with restrained halo (no neon cyan).
      ctx.save();
      ctx.shadowColor = "rgba(232,174,92,0.65)";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(cx - 38, 126);
      ctx.quadraticCurveTo(cx, 72, cx + 38, 126);
      ctx.strokeStyle = "#fff4dc";
      ctx.lineWidth = 17;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    } else {
      // Calm Scandinavian oval eyes in soft cream-gold micro-glow.
      const halo = ctx.createRadialGradient(cx, 115, 8, cx, 115, 44);
      halo.addColorStop(0, "rgba(232,178,96,0.32)");
      halo.addColorStop(1, "rgba(232,178,96,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(cx - 46, 68, 92, 92);

      ellipse(cx, 115, 25, 31, "#ffebd0");
      ellipse(cx - 7, 104, 8, 9, "#fffaf0");
    }
  }

  // Warm gentle smile curve.
  ctx.save();
  ctx.shadowColor = "rgba(232,178,96,0.4)";
  ctx.shadowBlur = active ? 10 : 5;
  ctx.beginPath();
  if (active) {
    ctx.moveTo(216, 176);
    ctx.quadraticCurveTo(256, 214, 296, 176);
    ctx.strokeStyle = "#ffecc8";
    ctx.lineWidth = 10;
  } else {
    ctx.moveTo(228, 178);
    ctx.quadraticCurveTo(256, 197, 284, 178);
    ctx.strokeStyle = "#ecd2a6";
    ctx.lineWidth = 7;
  }
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();
}

function makeFaceTexture(active) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  drawFace(canvas.getContext("2d"), active);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeContactShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, "rgba(28,34,42,0.44)");
  g.addColorStop(0.55, "rgba(28,34,42,0.18)");
  g.addColorStop(1, "rgba(28,34,42,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

const nonIndexed = (g) => {
  const out = g.index ? g.toNonIndexed() : g.clone();
  if (!out.attributes.normal) out.computeVertexNormals();
  if (!out.attributes.uv) {
    out.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(out.attributes.position.count * 2), 2));
  }
  if (out.attributes.color) out.deleteAttribute("color");
  return out;
};

// Split robot-detail's vertex-coloured parts into deep graphite housings
// (bezel, ear discs, antenna stem) and brushed metal accents (ear caps & rings).
function splitDetailParts(geo) {
  const src = geo.index ? geo.toNonIndexed() : geo;
  const pos = src.attributes.position;
  const nor = src.attributes.normal;
  const col = src.attributes.color;
  const gPos = [], gNor = [], mPos = [], mNor = [];
  const c = new T.Color();

  for (let i = 0; i < pos.count; i += 3) {
    let luma = 0;
    for (let k = 0; k < 3; k++) {
      c.fromBufferAttribute(col, i + k);
      luma += 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    }
    const isMetal = luma / 3 >= 0.25;
    const tp = isMetal ? mPos : gPos;
    const tn = isMetal ? mNor : gNor;
    for (let k = 0; k < 3; k++) {
      const idx = i + k;
      tp.push(pos.getX(idx), pos.getY(idx), pos.getZ(idx));
      tn.push(nor.getX(idx), nor.getY(idx), nor.getZ(idx));
    }
  }
  const build = (pArr, nArr) => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pArr, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(nArr, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array((pArr.length / 3) * 2), 2));
    return g;
  };
  return { graphite: build(gPos, gNor), earMetal: build(mPos, mNor) };
}

function roundedFrameShape(w, h, r) {
  const sh = new T.Shape();
  sh.moveTo(-w / 2 + r, -h / 2);
  sh.lineTo(w / 2 - r, -h / 2);
  sh.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  sh.lineTo(w / 2, h / 2 - r);
  sh.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  sh.lineTo(-w / 2 + r, h / 2);
  sh.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  sh.lineTo(-w / 2, -h / 2 + r);
  sh.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return sh;
}

// Contour-fitted belt, recessed graphite seams, neck joint collar, head parting seam
// and minimal brushed-metal trims — all computed directly from robot.glb vertices.
function buildCeramicRefinements(verts, face) {
  const { rH, rW, rcx, fy, fw, fh, zc, bend, lift, rr, topY, minY } = face;

  const outline = (y, half = 0.012) => {
    const slice = verts.filter((v) => Math.abs(v.y - y) < half);
    if (!slice.length) return { cx: rcx, cz: 0, r: new Array(48).fill(0.1), N: 48 };
    const N = 48;
    let cx = 0, cz = 0;
    for (const v of slice) { cx += v.x; cz += v.z; }
    cx /= slice.length;
    cz /= slice.length;
    let r = new Array(N).fill(0);
    for (const v of slice) {
      const dx = v.x - cx, dz = v.z - cz;
      const k = Math.round((((Math.atan2(dz, dx) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2)) * N) % N;
      r[k] = Math.max(r[k], Math.hypot(dx, dz));
    }
    for (let k = 0; k < N; k++) {
      if (!r[k]) r[k] = (r[(k + N - 1) % N] + r[(k + 1) % N]) / 2 || 0.1;
    }
    for (let pass = 0; pass < 2; pass++) {
      r = r.map((_, k) => (r[(k + N - 1) % N] + 2 * r[k] + r[(k + 1) % N]) / 4);
    }
    return { cx, cz, r, N };
  };

  const ringPoint = (o, k, grow, y) => {
    const a = ((k % o.N) / o.N) * Math.PI * 2;
    const rad = Math.max(0.01, o.r[k % o.N] + grow);
    return new T.Vector3(o.cx + Math.cos(a) * rad, y, o.cz + Math.sin(a) * rad);
  };

  const contourTube = (o, y, grow, radius, radialSegs = 6) => {
    const pts = [];
    for (let k = 0; k < o.N; k++) pts.push(ringPoint(o, k, grow, y));
    return new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), o.N, radius, radialSegs, true);
  };

  // 1) Upgraded smooth rounded-bevel glacier grey-blue waist belt (9 profile rows).
  const y0 = minY + rH * 0.125;
  const y1 = minY + rH * 0.265;
  const yh = y1 - y0;
  const rows = [
    [y0, -0.0038],
    [y0 + yh * 0.06, 0.0016],
    [y0 + yh * 0.14, 0.0040],
    [y0 + yh * 0.28, 0.0049],
    [y0 + yh * 0.50, 0.0052],
    [y0 + yh * 0.72, 0.0049],
    [y0 + yh * 0.86, 0.0040],
    [y0 + yh * 0.94, 0.0016],
    [y1, -0.0038],
  ];
  const profiles = rows.map(([y]) => outline(y));
  const N = profiles[0].N;
  const pos = [], idx = [];
  rows.forEach(([y, grow], ri) => {
    for (let k = 0; k <= N; k++) {
      const q = ringPoint(profiles[ri], k, grow, y);
      pos.push(q.x, q.y, q.z);
    }
  });
  for (let ri = 0; ri < rows.length - 1; ri++) {
    for (let k = 0; k < N; k++) {
      const a = ri * (N + 1) + k, b = a + 1, c = a + N + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const belt = new T.BufferGeometry();
  belt.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  belt.setIndex(idx);
  belt.computeVertexNormals();

  // 2) Precision slim seam grooves (graphite) & fine brushed-metal piping lips on belt edges.
  const beltBot = outline(y0 + yh * 0.07);
  const beltTop = outline(y1 - yh * 0.07);
  const seamParts = [
    contourTube(beltBot, y0 + yh * 0.02, 0.0005, 0.0009, 4),
    contourTube(beltTop, y1 - yh * 0.02, 0.0005, 0.0009, 4),
  ];
  const metalParts = [
    contourTube(beltBot, y0 + yh * 0.09, 0.0033, 0.0014, 5),
    contourTube(beltTop, y1 - yh * 0.09, 0.0033, 0.0014, 5),
  ];

  // 3) Refined neck joint collar tucked neatly inside the head-torso pinch.
  let neckY = minY + rH * 0.49;
  let neckAvg = Infinity;
  for (let i = 0; i <= 10; i++) {
    const ty = minY + rH * (0.44 + i * 0.011);
    const o = outline(ty, 0.010);
    const avg = o.r.reduce((s, v) => s + v, 0) / o.N;
    if (avg < neckAvg) {
      neckAvg = avg;
      neckY = ty;
    }
  }
  const neckOutline = outline(neckY, 0.010);
  seamParts.push(contourTube(neckOutline, neckY, 0.0009, 0.0032, 5));

  // 4) Fine rear-crown ceramic shell parting seam connecting ear to ear over the top.
  const headSlice = outline(fy, rH * 0.045);
  const seamZ = headSlice.cz - 0.014;
  const arcPts = [];
  for (let i = 0; i <= 26; i++) {
    const theta = 0.16 + (i / 26) * (Math.PI - 0.32);
    const dx = Math.cos(theta), dy = Math.sin(theta);
    let maxR = 0;
    for (const v of verts) {
      if (Math.abs(v.z - seamZ) > 0.026) continue;
      const vx = v.x - headSlice.cx;
      const vy = v.y - fy;
      if (vy < -0.01) continue;
      const a = Math.atan2(vy, vx);
      if (Math.abs(a - theta) < 0.11) {
        maxR = Math.max(maxR, Math.hypot(vx, vy));
      }
    }
    if (maxR > 0.05) {
      arcPts.push(new T.Vector3(headSlice.cx + dx * (maxR + 0.0007), fy + dy * (maxR + 0.0007), seamZ));
    }
  }
  if (arcPts.length >= 4) {
    seamParts.push(new T.TubeGeometry(new T.CatmullRomCurve3(arcPts), 24, 0.0009, 4, false));
  }

  // 5) Antenna base & tip brushed-metal ferrules.
  let topZ = zc - rW * 0.14;
  {
    let bestY = -Infinity;
    for (const v of verts) {
      if (Math.abs(v.x - rcx) < 0.03 && v.y > bestY) {
        bestY = v.y;
        topZ = v.z;
      }
    }
  }
  metalParts.push(
    new T.CylinderGeometry(0.0165, 0.0185, 0.0045, 16).translate(rcx, topY + 0.0055, topZ),
    new T.CylinderGeometry(0.0074, 0.0068, 0.005, 12).translate(rcx, topY + 0.058, topZ),
  );

  // 6) Delicate brushed-metal chamfer ring framing the visor glass just outside the glow line.
  const trimOuter = roundedFrameShape(fw + 0.0112, fh + 0.0112, rr + 0.0054);
  const trimHole = roundedFrameShape(fw + 0.0070, fh + 0.0070, rr + 0.0033);
  trimOuter.holes.push(new T.Path(trimHole.getPoints(6).reverse()));
  const visorTrim = new T.ShapeGeometry(trimOuter, 6);
  const q = visorTrim.attributes.position;
  for (let i = 0; i < q.count; i++) {
    q.setZ(i, q.getZ(i) - bend * q.getX(i) ** 2);
  }
  q.needsUpdate = true;
  visorTrim.computeVertexNormals();
  visorTrim.translate(rcx, fy, zc + lift + 0.0234);
  metalParts.push(visorTrim);

  return {
    belt,
    seams: mergeGeometries(seamParts.map(nonIndexed), false),
    trimMetal: mergeGeometries(metalParts.map(nonIndexed), false),
  };
}

export function createFloorCompanion(scene, robotGeo, moodValue, checks) {
  if (!robotGeo) return null;

  const bodyGeo = robotGeo.clone();
  bodyGeo.computeBoundingBox();
  const minY = bodyGeo.boundingBox.min.y;
  if (Math.abs(minY) > 1e-6) bodyGeo.translate(0, -minY, 0);
  bodyGeo.computeBoundingBox();
  const p = bodyGeo.attributes.position;
  const points = Array.from({ length: p.count }, (_, i) => new T.Vector3().fromBufferAttribute(p, i));
  const face = measureRobotFace(T, points, bodyGeo.boundingBox);
  const { glow, detail } = buildRobotDetail(T, mergeGeometries, points, face);
  const { graphite, earMetal } = splitDetailParts(detail);
  const { belt, seams, trimMetal } = buildCeramicRefinements(points, face);
  const screenGeo = robotScreenGeometry(T, face).translate(face.rcx, face.fy, face.zc + face.lift + 0.02);

  const detailGeo = mergeGeometries([graphite, seams], false);
  const metalGeo = mergeGeometries([earMetal, trimMetal], false);

  // Subtle dedicated lights affecting only MeshStandardMaterial / MeshPhysicalMaterial
  // (Room 05's shell uses a custom ShaderMaterial so nothing else in the room changes).
  const hemi = new T.HemisphereLight(0xaec4e8, 0xc9b498, 1.0);
  const key = new T.DirectionalLight(0xa8c5f0, 1.1);
  key.position.set(0.2, 2.2, -2.5);
  const lampFill = new T.PointLight(0xffc890, 0, 6, 1.5);
  lampFill.position.set(-0.99, 2.08, -0.38);
  const frontFill = new T.DirectionalLight(0xeef2f7, 0.45);
  frontFill.position.set(1.2, 0.9, 2.2);
  scene.add(hemi, key, lampFill, frontFill);

  const envMap = makeNordicEnvMap();
  const { roughMap: ceramicRough, bumpMap: ceramicBump } = makeCeramicMaps();
  const metalRough = makeBrushedMetalMap();
  const idleFace = makeFaceTexture(false);
  const activeFace = makeFaceTexture(true);
  const shadowTex = makeContactShadow();

  const shellMat = new T.MeshPhysicalMaterial({
    color: SHELL_CERAMIC,
    roughness: 1.0,
    roughnessMap: ceramicRough,
    bumpMap: ceramicBump,
    bumpScale: 0.0006,
    metalness: 0.0,
    clearcoat: 0.40,
    clearcoatRoughness: 0.36,
    envMap,
    envMapIntensity: 0.50,
  });

  const beltMat = new T.MeshPhysicalMaterial({
    color: BELT_GLACIER,
    roughness: 0.40,
    metalness: 0.08,
    clearcoat: 0.28,
    clearcoatRoughness: 0.34,
    envMap,
    envMapIntensity: 0.56,
  });

  const detailMat = new T.MeshStandardMaterial({
    color: JOINT_GRAPHITE,
    roughness: 0.50,
    metalness: 0.20,
    envMap,
    envMapIntensity: 0.42,
  });

  const metalMat = new T.MeshStandardMaterial({
    color: METAL_BRUSHED,
    roughness: 1.0,
    roughnessMap: metalRough,
    metalness: 0.85,
    envMap,
    envMapIntensity: 1.05,
  });

  const glowMat = new T.MeshStandardMaterial({
    color: GLOW_IDLE,
    emissive: GLOW_IDLE,
    emissiveIntensity: 0.34,
    roughness: 0.24,
    metalness: 0.08,
  });

  const screenMat = new T.MeshPhysicalMaterial({
    map: idleFace,
    emissiveMap: idleFace,
    emissive: 0xffffff,
    emissiveIntensity: 0.80,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 0.88,
    clearcoatRoughness: 0.08,
    envMap,
    envMapIntensity: 0.42,
  });

  const group = new T.Group();
  group.name = "Floor companion";
  group.position.set(...COMPANION_POS);
  group.rotation.y = COMPANION_YAW;

  // Soft floor contact shadow (no polygonOffset to prevent grazing-angle darkening).
  const shadow = new T.Mesh(
    new T.PlaneGeometry(0.32, 0.26).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadow.position.y = 0.0012;
  shadow.name = "companion-shadow";
  group.add(shadow);

  const bodyPivot = new T.Group();
  bodyPivot.name = "companion-body-pivot";
  bodyPivot.scale.setScalar(COMPANION_SCALE);
  group.add(bodyPivot);

  const bodyMesh = new T.Mesh(bodyGeo, shellMat);
  const beltMesh = new T.Mesh(belt, beltMat);
  const detailMesh = new T.Mesh(detailGeo, detailMat);
  const metalMesh = new T.Mesh(metalGeo, metalMat);
  const glowMesh = new T.Mesh(glow, glowMat);
  const screenMesh = new T.Mesh(screenGeo, screenMat);
  bodyPivot.add(bodyMesh, beltMesh, detailMesh, metalMesh, glowMesh, screenMesh);

  // Invisible tap-target cylinder for reliable desktop & touch hit testing.
  const hitMesh = new T.Mesh(
    new T.CylinderGeometry(0.155, 0.165, 0.37, 16),
    new T.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 0.185;
  hitMesh.name = "companion-hitbox";
  group.add(hitMesh);

  scene.add(group);
  group.updateMatrixWorld(true);

  // Compute real world-space bounds & physics audit checks.
  const worldBounds = new T.Box3().setFromObject(bodyPivot);
  const addCheck = (tag, measured, min = -0.003, max = 0.003) => {
    checks.push({ tag, mm: measured * 1000, pass: measured >= min && measured <= max });
  };
  for (const [side, label] of [[-1, "left"], [1, "right"]]) {
    const sole = points.reduce((low, v) => (side * v.x > 0 ? Math.min(low, v.y) : low), Infinity);
    addCheck(`floor companion sole ${label}`, sole * COMPANION_SCALE);
  }
  addCheck("floor companion ground", worldBounds.min.y);
  // Desk front-right edge: x <= 0.41, z <= -0.112. Rug starts at x = 0.676. Desk chair ends at x <= -0.24.
  const deskGap = Math.max(worldBounds.min.x - 0.41, worldBounds.min.z - (-0.112));
  addCheck("floor companion clear of desk", deskGap, 0.03, 0.30);
  addCheck("floor companion clear of rug", 0.676 - worldBounds.max.x, 0.02, 0.25);
  addCheck("floor companion clear of desk chair", worldBounds.min.x - (-0.24), 0.30, 1.00);

  // Match the three winter light levels; Aurora Night shares the snowy-night interior.
  const LIGHTS = [
    { sky: 0xf0f4f8, ground: 0xd9cbb6, ambient: 1.48, glass: 0xf6fbff, edge: 1.28, lamp: 0, front: 0xf6f3ee, fill: 0.62, env: 0.62 },
    { sky: 0xc9dbf2, ground: 0xbea48a, ambient: 1.00, glass: 0x7ba5f0, edge: 1.30, lamp: 3.1, front: 0xffdfc0, fill: 0.34, env: 0.44 },
    { sky: 0xadc0dc, ground: 0xa28162, ambient: 0.72, glass: 0x4f75b5, edge: 0.85, lamp: 3.4, front: 0xffcea2, fill: 0.28, env: 0.30 },
  ];
  function syncMood(mode) {
    const l = LIGHTS[Math.min(mode, LIGHTS.length - 1)];
    hemi.color.setHex(l.sky); hemi.groundColor.setHex(l.ground); hemi.intensity = l.ambient;
    key.color.setHex(l.glass); key.intensity = l.edge;
    lampFill.intensity = l.lamp;
    frontFill.color.setHex(l.front); frontFill.intensity = l.fill;
    shellMat.envMapIntensity = l.env;
    beltMat.envMapIntensity = l.env * 1.12;
    detailMat.envMapIntensity = l.env * 0.65;
    metalMat.envMapIntensity = l.env * 1.95;
    screenMat.envMapIntensity = l.env * 0.56;
  }
  syncMood(moodValue);

  // A short greeting: warm-gold eyes and a small turn, then home.
  const GREET = 1900, STILL = 2400;
  let active = false, still = false, startedAt = 0, timer = 0;

  function pose(happy, turn, glowVal) {
    bodyPivot.rotation.y = turn;
    screenMat.map = screenMat.emissiveMap = happy ? activeFace : idleFace;
    screenMat.emissiveIntensity = happy ? 1.02 : 0.78;
    glowMat.color.setHex(happy ? GLOW_ACTIVE : GLOW_IDLE);
    glowMat.emissive.setHex(happy ? GLOW_ACTIVE : GLOW_IDLE);
    glowMat.emissiveIntensity = glowVal;
  }
  function rest() {
    clearTimeout(timer);
    active = false;
    pose(false, 0, 0.34);
  }
  // reduced motion: one calm pose and one timer, no frames in between.
  function trigger(now, reduced, redraw) {
    clearTimeout(timer);
    active = true; still = reduced; startedAt = now;
    if (still) timer = setTimeout(() => { rest(); redraw(); }, STILL);
    redraw();
  }
  function step(now) {
    if (!active) return;
    if (still) return pose(true, 0.16, 0.88);
    const u = Math.max(0, now - startedAt) / GREET;
    if (u >= 1) return rest();
    // Towards the visitor, gently back, and home.
    pose(true, 0.32 * Math.sin(u * Math.PI * 2) * Math.sin(u * Math.PI), 0.76 + 0.24 * Math.sin(u * Math.PI));
  }
  // Distance to the companion along a ray, or undefined.
  const hit = (ray) => ray.intersectObject(hitMesh, false)[0]?.distance;
  const info = () => ({
    position: [...COMPANION_POS], scale: COMPANION_SCALE, active, still,
    turnDeg: Number((bodyPivot.rotation.y * 180 / Math.PI).toFixed(2)),
    glowIntensity: Number(glowMat.emissiveIntensity.toFixed(2)),
    pose: screenMat.map === activeFace ? "greet" : "idle",
  });

  return {
    box: worldBounds, syncMood, trigger, step, rest, hit, info,
    isActive: () => active && !still,
    // The painted contact shadow stays out of the baked lamp and window ones.
    shade(on) { shadow.visible = on; },
    dispose: () => {
      clearTimeout(timer);
      for (const tex of [envMap, ceramicRough, ceramicBump, metalRough, idleFace, activeFace, shadowTex]) tex.dispose();
    },
  };
}
