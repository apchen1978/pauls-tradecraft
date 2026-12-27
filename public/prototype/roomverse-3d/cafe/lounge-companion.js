import * as THREE from "../vendor/three.module.min.js";
import { GLTFLoader } from "../vendor/GLTFLoader.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";
import { measureRobotFace, buildRobotDetail, robotScreenGeometry, robotPin } from "../robot-detail.js?v=auto";

function createDynamicVisor(THREE, face, name) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  let lastState = null;

  const dot = (x, y, rx, ry, fill) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const arc = (x, y, w, dy, colour, weight) => {
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x, y + dy, x + w, y);
    ctx.strokeStyle = colour;
    ctx.lineWidth = weight;
    ctx.lineCap = "round";
    ctx.stroke();
  };

  const paint = (state = "default") => {
    const key = state === "awake" ? "default" : state;
    if (key === lastState) return;
    lastState = key;
    const asleep = key === "sleepy", happy = key === "happy", rain = key === "rain";
    const glass = ctx.createLinearGradient(0, 0, 45, 160);
    glass.addColorStop(0, "#354554");
    glass.addColorStop(0.46, "#101c29");
    glass.addColorStop(1, "#08111b");
    ctx.fillStyle = glass;
    ctx.fillRect(0, 0, 320, 160);
    arc(146, 22, 102, -18, "#ffffff24", 5);
    for (const side of [-1, 1]) {
      const x = 160 + side * 64;
      dot(x + side * 24, 112, 18, 7, asleep ? "#874d46" : "#ec8a72");
      if (asleep) {
        arc(x, 83, 20, 16, "#c6a87b", 8);
      } else if (happy) {
        ctx.shadowColor = "#ffb34f";
        ctx.shadowBlur = 12;
        arc(x, 84, 22, -30, "#ffe49e", 10);
        ctx.shadowBlur = 0;
      } else {
        ctx.shadowColor = "#ffb34f";
        ctx.shadowBlur = 14;
        dot(x, 75, 19, 27, "#ffc765");
        ctx.shadowBlur = 0;
        dot(x, 71, 16, 22, "#ffe7a3");
        dot(x - 6, 62, 7, 8, "#fffef5");
      }
    }
    arc(160, 100, asleep ? 10 : happy ? 24 : 19, asleep ? 12 : happy ? 28 : 18, asleep ? "#b39170" : "#ffe8b2", 8);
    if (rain) {
      ctx.fillStyle = "#9ed8f0";
      ctx.beginPath();
      ctx.moveTo(266, 24);
      ctx.quadraticCurveTo(276, 40, 266, 50);
      ctx.quadraticCurveTo(256, 40, 266, 24);
      ctx.fill();
    } else if (asleep) {
      ctx.fillStyle = "#ffd99a";
      ctx.font = "600 22px sans-serif";
      ctx.fillText("zZ", 248, 44);
      ctx.beginPath();
      ctx.arc(286, 34, 9, 0.35, Math.PI * 1.65);
      ctx.arc(290, 32, 7, Math.PI * 1.55, 0.45, true);
      ctx.fill();
    } else if (happy) {
      ctx.fillStyle = "#ffe296";
      ctx.font = "700 32px sans-serif";
      ctx.fillText("♪", 262, 48);
    }
    map.needsUpdate = true;
  };

  paint("default");
  const screen = new THREE.Mesh(robotScreenGeometry(THREE, face), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
  screen.name = name;
  screen.position.set(face.rcx, face.fy, face.zc + face.lift + 0.02);
  return { screen, setFace: paint };
}

export async function loadLoungeCompanion({ x, y, z, yaw }) {
  const { scene: model } = await new GLTFLoader().loadAsync(new URL("../models/robot.glb", import.meta.url).href);
  const pivot = new THREE.Group();
  pivot.name = "room04-lounge-companion";
  const original = new THREE.Box3().setFromObject(model);
  model.scale.multiplyScalar(0.40 / (original.max.y - original.min.y));
  model.updateMatrixWorld(true);
  const scaled = new THREE.Box3().setFromObject(model);
  const centre = scaled.getCenter(new THREE.Vector3());
  model.position.sub(new THREE.Vector3(centre.x, scaled.min.y, centre.z));
  pivot.add(model);
  pivot.updateMatrixWorld(true);
  // Keep the Room 01 cream shell readable beside the dark Lounge wall without adding a scene light.
  const body = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.3,
    emissive: "#ebd5bf", emissiveIntensity: 0.12,
  });
  const verts = [];
  model.traverse((mesh) => {
    if (!mesh.isMesh) return;
    // The shared GLB ships without normals. The lit shell needs them to retain its shape in shade.
    if (!mesh.geometry.attributes.normal) mesh.geometry.computeVertexNormals();
    mesh.material = body;
    mesh.receiveShadow = true;
    const pos = mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) verts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld));
  });
  const face = measureRobotFace(THREE, verts, new THREE.Box3().setFromObject(model));
  const { belt, detail, glow } = buildRobotDetail(THREE, mergeGeometries, verts, face);
  const visor = createDynamicVisor(THREE, face, "room04-lounge-visor");
  pivot.userData.setFace = visor.setFace;
  pivot.add(
    new THREE.Mesh(belt, new THREE.MeshStandardMaterial({ color: "#a36a56", roughness: 0.78, side: THREE.DoubleSide })),
    new THREE.Mesh(detail, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.45 })),
    new THREE.Mesh(glow, new THREE.MeshBasicMaterial({ color: "#ffe2a8" })),
    visor.screen,
  );
  const level = face.minY + face.rH * 0.39, angle = -0.5;
  let front = -Infinity;
  for (const v of verts) {
    if (Math.abs(v.x - face.rcx) < face.rW * 0.06 && Math.abs(v.y - level) < face.rH * 0.05) front = Math.max(front, v.z);
  }
  if (Number.isFinite(front)) {
    const pin = robotPin(THREE);
    pin.scale.setScalar(0.87);
    pin.rotation.y = angle;
    pin.position.set(face.rcx + Math.sin(angle) * (front + 0.003), level, Math.cos(angle) * (front + 0.003));
    pivot.add(pin);
  }
  pivot.position.set(x, y, z);
  pivot.rotation.y = yaw;
  return pivot;
}
