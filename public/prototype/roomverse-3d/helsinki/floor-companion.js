import * as T from "../vendor/three.module.min.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";
import { measureRobotFace, robotScreenGeometry, buildRobotDetail } from "../robot-detail.js?v=auto";

// Nordic grey-blue / matte-white palette for the floor companion beside the desk.
const SHELL_WHITE = 0xe7eaee;
const BELT_SLATE = 0x6f879c;
const BEZEL_DARK = 0x35424f;
const CAP_MIST = 0xd7dfe6;
const GLOW_IDLE = 0x8abfd4;
const GLOW_ACTIVE = 0xc9f3ff;

const COMPANION_POS = [0.48, 0, 0.08];
const COMPANION_YAW = 0.34;
const COMPANION_SCALE = 0.72; // ~33.1 cm tall on the oak floor beside the desk

function drawFace(ctx, active) {
  const w = 320, h = 160;
  const bg = ctx.createLinearGradient(0, 0, 40, h);
  bg.addColorStop(0, active ? "#274154" : "#223240");
  bg.addColorStop(0.5, active ? "#122636" : "#111e29");
  bg.addColorStop(1, "#0a141e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle curved glass sheen along the top edge.
  ctx.beginPath();
  ctx.moveTo(46, 22);
  ctx.quadraticCurveTo(160, 4, 274, 22);
  ctx.strokeStyle = active ? "rgba(220,248,255,0.28)" : "rgba(255,255,255,0.14)";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.stroke();

  const drawCheek = (x, y, rx, ry, color) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };

  for (const side of [-1, 1]) {
    const cx = 160 + side * 62;
    drawCheek(cx + side * 26, 114, 18, 7, active ? "rgba(236,154,136,0.72)" : "rgba(216,154,140,0.42)");

    if (active) {
      // Bright happy arched glowing eyes with subtle halo.
      ctx.save();
      ctx.shadowColor = "#8be6ff";
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.moveTo(cx - 24, 78);
      ctx.quadraticCurveTo(cx, 44, cx + 24, 78);
      ctx.strokeStyle = "#ecfcff";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    } else {
      // Calm Scandinavian rounded oval eyes.
      ctx.save();
      ctx.shadowColor = "rgba(148,210,235,0.45)";
      ctx.shadowBlur = 6;
      drawCheek(cx, 72, 16, 20, "#d2ecf7");
      ctx.restore();
      drawCheek(cx - 5, 65, 5, 6, "#ffffff");
    }
  }

  // Friendly mouth curve.
  ctx.beginPath();
  if (active) {
    ctx.moveTo(136, 110);
    ctx.quadraticCurveTo(160, 134, 184, 110);
    ctx.strokeStyle = "#daf8ff";
    ctx.lineWidth = 6.5;
  } else {
    ctx.moveTo(143, 111);
    ctx.quadraticCurveTo(160, 123, 177, 111);
    ctx.strokeStyle = "#b8dce9";
    ctx.lineWidth = 4.5;
  }
  ctx.lineCap = "round";
  ctx.stroke();
}

function makeFaceTexture(active) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 160;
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
  g.addColorStop(0, "rgba(28,34,42,0.42)");
  g.addColorStop(0.55, "rgba(28,34,42,0.18)");
  g.addColorStop(1, "rgba(28,34,42,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function recolourDetail(geo) {
  const src = geo.attributes.color;
  if (!src) return geo;
  const out = geo.clone();
  const col = out.attributes.color;
  const c = new T.Color();
  const dark = new T.Color(BEZEL_DARK);
  const mist = new T.Color(CAP_MIST);
  for (let i = 0; i < col.count; i++) {
    c.fromBufferAttribute(src, i);
    const luma = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    // Remap graphite -> Nordic slate dark, cream cap -> cool mist-white.
    const target = luma < 0.25 ? dark : mist;
    col.setXYZ(i, target.r, target.g, target.b);
  }
  return out;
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
  const { belt, glow, detail } = buildRobotDetail(T, mergeGeometries, points, face);
  const screenGeo = robotScreenGeometry(T, face).translate(face.rcx, face.fy, face.zc + face.lift + 0.02);

  // Subtle dedicated lights affecting only MeshStandardMaterial (Room 05 shell uses custom ShaderMaterial).
  const hemi = new T.HemisphereLight(0xaec4e8, 0xc9b498, 1.0);
  const key = new T.DirectionalLight(0xa8c5f0, 1.1);
  key.position.set(0.2, 2.2, -2.5);
  const lampFill = new T.PointLight(0xffb870, 0.9, 3.2, 1.5);
  lampFill.position.set(-0.6, 1.06, -0.78);
  const frontFill = new T.DirectionalLight(0xeef2f7, 0.45);
  frontFill.position.set(1.2, 0.9, 2.2);
  scene.add(hemi, key, lampFill, frontFill);

  const shellMat = new T.MeshStandardMaterial({ color: SHELL_WHITE, roughness: 0.56, metalness: 0.04 });
  const beltMat = new T.MeshStandardMaterial({ color: BELT_SLATE, roughness: 0.48, metalness: 0.1 });
  const detailMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.44, metalness: 0.22 });
  const glowMat = new T.MeshStandardMaterial({
    color: GLOW_IDLE,
    emissive: GLOW_IDLE,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.05,
  });
  const idleFace = makeFaceTexture(false);
  const activeFace = makeFaceTexture(true);
  const screenMat = new T.MeshStandardMaterial({
    map: idleFace,
    emissiveMap: idleFace,
    emissive: 0xffffff,
    emissiveIntensity: 0.72,
    roughness: 0.2,
    metalness: 0.12,
  });

  const group = new T.Group();
  group.name = "Floor companion";
  group.position.set(...COMPANION_POS);
  group.rotation.y = COMPANION_YAW;

  // Soft floor contact shadow (no polygonOffset to prevent grazing-angle darkening).
  const shadow = new T.Mesh(
    new T.PlaneGeometry(0.32, 0.26).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map: makeContactShadow(), transparent: true, depthWrite: false })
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
  const detailMesh = new T.Mesh(recolourDetail(detail), detailMat);
  const glowMesh = new T.Mesh(glow, glowMat);
  const screenMesh = new T.Mesh(screenGeo, screenMat);
  bodyPivot.add(bodyMesh, beltMesh, detailMesh, glowMesh, screenMesh);

  // Subtle Nordic greeting wave arm tucked behind the shell's right side? No — keep robot.glb silhouette clean,
  // using smooth grounded head/body turn + glowing eye expression + antenna pulse on tap.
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

  function syncMood(mode) {
    if (mode === 0) {
      // Snow morning
      hemi.color.setHex(0xdce8f8); hemi.groundColor.setHex(0xdccdb6); hemi.intensity = 1.45;
      key.color.setHex(0xffffff); key.intensity = 1.6;
      lampFill.intensity = 0.0;
      frontFill.intensity = 0.6;
    } else if (mode === 2) {
      // Snow night
      hemi.color.setHex(0x6c87b5); hemi.groundColor.setHex(0x7c6852); hemi.intensity = 0.85;
      key.color.setHex(0x6a90c7); key.intensity = 0.72;
      lampFill.color.setHex(0xffa757); lampFill.intensity = 1.35;
      frontFill.intensity = 0.32;
    } else {
      // Blue hour
      hemi.color.setHex(0xa6c1e6); hemi.groundColor.setHex(0xbba68c); hemi.intensity = 1.05;
      key.color.setHex(0x9dc0ee); key.intensity = 1.05;
      lampFill.color.setHex(0xffb870); lampFill.intensity = 1.0;
      frontFill.intensity = 0.42;
    }
  }
  syncMood(moodValue);

  // Brief tap interaction state.
  let active = false;
  let startedAt = 0;
  let revertTimer = 0;
  let wasReduced = false;
  const durationMs = 1900;

  function applyPose(isActive, turnRad, glowLevel) {
    bodyPivot.rotation.y = turnRad;
    screenMat.map = isActive ? activeFace : idleFace;
    screenMat.emissiveMap = isActive ? activeFace : idleFace;
    screenMat.emissiveIntensity = isActive ? 1.15 : 0.72;
    screenMat.needsUpdate = true;
    glowMat.color.setHex(isActive ? GLOW_ACTIVE : GLOW_IDLE);
    glowMat.emissive.setHex(isActive ? GLOW_ACTIVE : GLOW_IDLE);
    glowMat.emissiveIntensity = glowLevel;
  }

  function trigger(now, reduced, onRedraw) {
    clearTimeout(revertTimer);
    active = true;
    startedAt = now;
    wasReduced = reduced;
    if (reduced) {
      // Calm instant feedback pose without any continuous animation loop.
      applyPose(true, 0.16, 1.45);
      onRedraw?.();
      revertTimer = setTimeout(() => {
        active = false;
        applyPose(false, 0, 0.45);
        onRedraw?.();
      }, 2400);
    } else {
      applyPose(true, 0, 1.5);
      onRedraw?.();
    }
  }

  function step(now, reduced) {
    if (!active) return false;
    if (reduced) return false; // reduced motion uses single revertTimer, never frame-looping
    const elapsed = now - startedAt;
    if (elapsed >= durationMs) {
      active = false;
      applyPose(false, 0, 0.45);
      return false;
    }
    const u = elapsed / durationMs;
    // Friendly curious head/body turn: right toward viewer -> gentle left -> settle home.
    const turn = 0.32 * Math.sin(u * Math.PI * 2) * Math.sin(u * Math.PI);
    const pulse = 1.15 + 0.48 * Math.sin(u * Math.PI);
    applyPose(true, turn, pulse);
    return true;
  }

  function hitTest(raycaster) {
    return raycaster.intersectObject(hitMesh, false).length > 0;
  }

  function screenPoint(camera, canvas) {
    const center = new T.Vector3(COMPANION_POS[0], 0.18, COMPANION_POS[2]).project(camera);
    if (center.z > 1 || Math.abs(center.x) > 1 || Math.abs(center.y) > 1) return null;
    return {
      x: Math.round((center.x + 1) * 0.5 * canvas.clientWidth),
      y: Math.round((1 - center.y) * 0.5 * canvas.clientHeight),
    };
  }

  function info(camera, canvas) {
    return {
      position: [...COMPANION_POS],
      scale: COMPANION_SCALE,
      bounds: { min: worldBounds.min.toArray(), max: worldBounds.max.toArray() },
      active,
      reduced: wasReduced,
      turnDeg: Number((bodyPivot.rotation.y * 180 / Math.PI).toFixed(2)),
      glowIntensity: Number(glowMat.emissiveIntensity.toFixed(2)),
      pose: active ? "greet" : "idle",
      screenPoint: screenPoint(camera, canvas),
    };
  }

  function dispose() {
    clearTimeout(revertTimer);
  }

  return { group, hitMesh, syncMood, trigger, step, isActive: () => active, hitTest, info, dispose };
}
