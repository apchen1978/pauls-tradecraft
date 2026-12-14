import * as THREE from "../vendor/three.module.min.js";
import { GLTFLoader } from "../vendor/GLTFLoader.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";
import { measureRobotFace, buildRobotDetail, makeRobotVisor, robotPin } from "../robot-detail.js?v=auto";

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
    color: "#ece6dc", roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.3,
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
  pivot.add(
    new THREE.Mesh(belt, new THREE.MeshStandardMaterial({ color: "#a36a56", roughness: 0.78, side: THREE.DoubleSide })),
    new THREE.Mesh(detail, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.45 })),
    new THREE.Mesh(glow, new THREE.MeshBasicMaterial({ color: "#ffe2a8" })),
    makeRobotVisor(THREE, face, "room04-lounge-visor"),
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
