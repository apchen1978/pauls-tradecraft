// Room 04's orange-and-white cat (Paul, 2026-11-15: an orange cat with a bed, a food bowl and a water bowl).
//
// The SHAPE comes from an image-to-3D model (Tencent Hunyuan3D 2.1, shape only, from a concept picture drawn for this card; portfolio use, non-commercial), simplified to about
// 2,300 vertices. The COLOUR is not baked into the vertices (too few of them for stripes): like the sofa in Rooms 01 and 02, the material draws it with a small shader from the
// position on the cat, so the tabby stripes, the white chest and muzzle, the closed eyes and the pink nose stay sharp whatever the vertex count.
//
// Model space (metres, as exported): y up, the cat lies on y = 0, about 0.40 x 0.166 x 0.40. It faces +z; the head is on the -x side, the body curls round to +x and -z,
// and the tail wraps along the front (+z) to the right. All the numbers below are positions in that space.
import * as THREE from "../vendor/three.module.min.js";
import { GLTFLoader } from "../vendor/GLTFLoader.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";

export const CAT_FILE = "../models/room04-cat-v1.glb"; // relative to this file

// Linear-light colours (sRGB #DE9440 orange, #C0702A darker stripe, #FBF2E4 cream, #E9A3A0 pink nose).
const GLSL = /* glsl */ `
  varying vec3 vCatPos;
  varying vec3 vCatNormal;
`;

const FRAGMENT = /* glsl */ `
  vec3 catColour(vec3 p, vec3 n) {
    const vec3 ORANGE = vec3(0.800, 0.262, 0.030);   // sRGB #E78B2E, a brighter ginger (Paul: more vivid)
    const vec3 DARK = vec3(0.470, 0.108, 0.010);     // sRGB #B75D15
    const vec3 CREAM = vec3(0.965, 0.888, 0.776);
    const vec3 PINK = vec3(0.815, 0.366, 0.351);
    const vec3 LASH = vec3(0.150, 0.060, 0.020);
    const vec3 WARM_PINK = vec3(0.865, 0.495, 0.465);
    const vec3 CREAM_TAIL = vec3(0.955, 0.870, 0.740);
    const vec3 LASH_DEEP = vec3(0.090, 0.032, 0.012);
    const vec2 HEAD = vec2(-0.10, 0.04);          // head centre on the floor plan (x, z)
    float facing = smoothstep(0.15, 0.55, n.z);    // surfaces that look to the front

    // white: chest and front paws, muzzle and chin, a blaze up the forehead, a little belly
    float chest = 1.0 - smoothstep(0.060, 0.100, length((p - vec3(-0.085, 0.020, 0.140)) * vec3(1.0, 2.6, 1.0)));
    float muzzle = 1.0 - smoothstep(0.030, 0.052, length((p - vec3(-0.100, 0.064, 0.130)) * vec3(1.0, 1.5, 1.0)));
    float blaze = (1.0 - smoothstep(0.007, 0.017, abs(p.x + 0.100))) * smoothstep(0.066, 0.084, p.y) * (1.0 - smoothstep(0.108, 0.128, p.y)) * smoothstep(0.045, 0.075, p.z);
    float belly = (1.0 - smoothstep(0.004, 0.030, p.y)) * 0.55;
    float white = clamp(chest + muzzle + blaze + belly, 0.0, 1.0);

    // tabby stripes on the back and flanks: they run across the body, so round the ring of the curl they are rays from its middle
    float theta = atan(p.z, p.x);
    float wobble = 0.55 * sin(theta * 3.0 + p.y * 24.0);
    float rays = smoothstep(0.40, 0.78, sin(theta * 9.0 + wobble));
    float aboveFloor = smoothstep(0.014, 0.060, p.y);
    float awayFromHead = smoothstep(0.075, 0.125, length(p.xz - HEAD));
    // the tail lies along the front, to the right of the head: its rings run across it
    float tail = smoothstep(0.075, 0.105, p.z) * smoothstep(-0.040, 0.000, p.x) * (1.0 - smoothstep(0.050, 0.085, p.y));
    float rings = smoothstep(0.40, 0.75, sin(p.x * 90.0)) * tail;
    // forehead: three short stripes above the eyes
    float forehead = smoothstep(0.65, 0.92, sin((p.x + 0.100) * 215.0 + 1.5707963)) * smoothstep(0.095, 0.115, p.y) * (1.0 - smoothstep(0.03, 0.045, abs(p.x + 0.100))) * (1.0 - smoothstep(0.125, 0.145, p.y));
    float stripes = max(max(rays * aboveFloor * awayFromHead, rings), forehead * (1.0 - tail));

    vec3 c = mix(ORANGE, DARK, clamp(stripes, 0.0, 1.0) * 0.92);
    c = mix(c, CREAM, white);

    // soft cream tail tip on the curled right end
    float tailTip = smoothstep(0.065, 0.115, p.x) * smoothstep(0.085, 0.120, p.z) * (1.0 - smoothstep(0.045, 0.072, p.y));
    c = mix(c, CREAM_TAIL, tailTip * 0.85);

    // soft peach-pink inner-ear shading on both front-facing ear hollows
    float earY = smoothstep(0.114, 0.126, p.y) * (1.0 - smoothstep(0.152, 0.164, p.y));
    float earZ = smoothstep(0.040, 0.065, p.z) * (1.0 - smoothstep(0.110, 0.128, p.z));
    float earL = (1.0 - smoothstep(0.008, 0.019, abs(p.x + 0.145))) * earY * earZ * facing;
    float earR = (1.0 - smoothstep(0.008, 0.019, abs(p.x + 0.055))) * earY * earZ * facing;
    c = mix(c, WARM_PINK, max(earL, earR) * 0.72);

    // soft rosy cheek warmth + subtle whisker-pad dots
    float cheekL = 1.0 - smoothstep(0.010, 0.026, length((p - vec3(-0.132, 0.066, 0.128)) * vec3(1.0, 1.4, 1.2)));
    float cheekR = 1.0 - smoothstep(0.010, 0.026, length((p - vec3(-0.068, 0.066, 0.128)) * vec3(1.0, 1.4, 1.2)));
    c = mix(c, WARM_PINK, max(cheekL, cheekR) * facing * 0.24);
    float padDots = (
      (1.0 - smoothstep(0.0014, 0.0030, length(p - vec3(-0.118, 0.065, 0.134)))) +
      (1.0 - smoothstep(0.0014, 0.0030, length(p - vec3(-0.124, 0.060, 0.133)))) +
      (1.0 - smoothstep(0.0014, 0.0030, length(p - vec3(-0.082, 0.065, 0.134)))) +
      (1.0 - smoothstep(0.0014, 0.0030, length(p - vec3(-0.076, 0.060, 0.133))))
    ) * facing;
    c = mix(c, LASH_DEEP * 1.4, clamp(padDots, 0.0, 1.0) * 0.42);

    // closed eyes (two short curved lines), pink nose, on the face only
    float eyeL = (1.0 - smoothstep(0.0028, 0.0058, abs(p.y - (0.080 + 45.0 * pow(p.x + 0.140, 2.0))))) * (1.0 - smoothstep(0.011, 0.016, abs(p.x + 0.140)));
    float eyeR = (1.0 - smoothstep(0.0028, 0.0058, abs(p.y - (0.080 + 45.0 * pow(p.x + 0.060, 2.0))))) * (1.0 - smoothstep(0.011, 0.016, abs(p.x + 0.060)));
    float eyes = max(eyeL, eyeR) * facing * step(0.085, p.z);
    float nose = (1.0 - smoothstep(0.0045, 0.0085, length((p - vec3(-0.100, 0.0705, 0.1345)) * vec3(1.0, 1.2, 1.0)))) * facing;
    // multi-scale short fur: fine streaks along the body plus soft tuft grain
    float fur = sin(theta * 140.0 + p.y * 310.0 + sin(p.x * 95.0) * 2.0) * 0.48
      + sin(p.x * 420.0 + p.z * 380.0) * sin(p.y * 520.0) * 0.34
      + sin(theta * 64.0 - p.y * 140.0 + p.z * 90.0) * 0.18;
    c *= 1.0 + 0.085 * fur;
    c = mix(c, LASH_DEEP, eyes * 0.94);
    c = mix(c, PINK, nose);
    return c;
  }
`;

export function catMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = GLSL + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vCatPos = position; vCatNormal = normal;");
    shader.fragmentShader = GLSL + FRAGMENT + shader.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb = catColour(vCatPos, normalize(vCatNormal));")
      // a soft halo of sunlit cream fur at grazing angles, so the outline is not a hard plastic edge
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n  { float catRim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.3); diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * 1.22, vec3(1.0, 0.90, 0.76), 0.45), catRim * 0.68); }");
  };
  material.customProgramCacheKey = () => "room04-cat-v3";
  return material;
}

// Taubin smoothing (a shrink-free Laplacian): rounds off the facets of the simplified shape without adding a vertex. The flat underside keeps its height.
function smoothCat(geometry, passes = 4) {
  const pos = geometry.attributes.position, index = geometry.index;
  if (!index) return;
  const n = pos.count, near = Array.from({ length: n }, () => new Set()), idx = index.array;
  for (let i = 0; i < idx.length; i += 3) { const a = idx[i], b = idx[i + 1], c = idx[i + 2]; near[a].add(b).add(c); near[b].add(a).add(c); near[c].add(a).add(b); }
  const step = (factor) => {
    const next = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      let x = 0, y = 0, z = 0; for (const j of near[i]) { x += pos.getX(j); y += pos.getY(j); z += pos.getZ(j); }
      const count = near[i].size || 1, px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
      next[i * 3] = px + factor * (x / count - px); next[i * 3 + 1] = py < 0.006 ? py : py + factor * (y / count - py); next[i * 3 + 2] = pz + factor * (z / count - pz);
    }
    pos.array.set(next); pos.needsUpdate = true;
  };
  for (let pass = 0; pass < passes; pass++) { step(0.5); step(-0.53); }
}

// The cat as a Group (one mesh, one material), lying on y = 0 and centred on x = z = 0 as exported.
export async function loadCat() {
  const gltf = await new GLTFLoader().loadAsync(new URL(CAT_FILE, import.meta.url).href);
  const group = new THREE.Group(); group.name = "room04-cat";
  const material = catMaterial();
  gltf.scene.traverse((m) => {
    if (!m.isMesh) return;
    m.geometry.deleteAttribute("color"); // the old vertex gradient is not used
    smoothCat(m.geometry);
    m.geometry.computeVertexNormals();
    m.material = material; m.castShadow = true; m.receiveShadow = true;
  });
  group.add(gltf.scene);
  // Delicate 3D whiskers (3 per cheek) merged into one mesh AFTER adding gltf.scene so cat.traverse binds sunMaterial to the body first.
  const whiskers = [];
  for (const side of [-1, 1]) {
    for (const [dy, dzTip, len, droop] of [
      [0.068, 0.012, 0.048, -0.002],
      [0.064, 0.006, 0.055, -0.006],
      [0.060, 0.000, 0.045, -0.010],
    ]) {
      const x0 = -0.100 + side * 0.022;
      const z0 = 0.128;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x0, dy, z0),
        new THREE.Vector3(x0 + side * (len * 0.55), dy + droop * 0.35, z0 + dzTip * 0.6 + 0.004),
        new THREE.Vector3(x0 + side * len, dy + droop, z0 + dzTip),
      ]);
      whiskers.push(new THREE.TubeGeometry(curve, 6, 0.0008, 4, false));
    }
  }
  const whiskerMesh = new THREE.Mesh(
    mergeGeometries(whiskers),
    new THREE.MeshStandardMaterial({ color: 0xf8efe2, roughness: 0.7 })
  );
  whiskerMesh.name = "room04-cat-whiskers";
  whiskerMesh.castShadow = false;
  whiskerMesh.receiveShadow = false;
  group.add(whiskerMesh);
  return group;
}
