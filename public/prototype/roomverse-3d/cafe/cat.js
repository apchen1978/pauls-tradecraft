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

// One small, deterministic tile of short, tapered strands. Mipmaps keep
// individual hairs from shimmering once the basket is only a few pixels wide.
function coatTexture() {
  const size = 256, data = new Uint8Array(size * size);
  data.fill(128);
  let seed = 4951;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 6800; i++) {
    const x = Math.floor(random() * size), y = Math.floor(random() * size);
    const length = 5 + Math.floor(random() * 19), rise = random() * 3 - 1.5;
    const tone = (random() - .5) * 165;
    for (let j = 0; j < length; j++) {
      const t = j / length;
      const index = ((y + Math.round(t * rise)) & 255) * size + ((x + j) & 255);
      data[index] = THREE.MathUtils.clamp(data[index] + tone * Math.sin(Math.PI * t), 0, 255);
    }
  }
  const texture = new THREE.DataTexture(data, size, size, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const GLSL = /* glsl */ `
  varying vec3 vCatPos;
  varying vec3 vCatNormal;
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D coat;
  float oval(vec2 p, vec2 r, float feather) {
    return 1.0 - smoothstep(1.0-feather, 1.0+feather, length(p/r));
  }

  vec3 catColour(vec3 p, vec3 n) {
    const vec3 GINGER = vec3(.80, .278, .049);
    const vec3 CINNAMON = vec3(.355, .080, .019);
    const vec3 CREAM = vec3(.98, .902, .784);
    const vec3 LASH = vec3(.055, .017, .011);

    // Groom the flanks around the sleeping curl. The face fans out from
    // the bridge of the nose instead of inheriting the stripes on the back.
    float theta = atan(p.z, p.x);
    float radius = length(p.xz);
    vec2 face = vec2(abs(p.x+.098),p.y) * 1000.;
    float head = 1. - smoothstep(.089,.116,length(p.xz - vec2(-.098,.055)));
    vec2 flankUV = vec2(theta*1.27324, radius*13. + p.y*8. + .19*sin(3.*theta));
    vec2 headUV = vec2(face.x*.011, face.y*.018 + .000046*face.x*face.x - p.z*5.);
    float fur = texture2D(coat, mix(flankUV,headUV,head)).r-.5;
    float grain = texture2D(coat, p.xz*14. + p.y*vec2(2.,8.)).r-.5;
    float hair = fur*.85 + grain*.25;

    // Irregular, tapered ginger saddles. Fade out before the centre of
    // the curled body so the stripes never meet at a pinwheel singularity.
    float arc = theta*11. + 1.22*sin(3.*theta+p.y*24.) + 1.16*sin(theta*2.+radius*18.);
    float taper = smoothstep(.045,.124,radius) * smoothstep(.006,.077,p.y);
    float stripes = smoothstep(.84 - .73*taper,1.08,sin(arc + .9*hair)) * taper*.81;
    float tail = smoothstep(.084,.14,p.z)*smoothstep(-.056,.006,p.x)*(1.-smoothstep(.046,.089,p.y));
    float rings = smoothstep(.06,.93,sin(p.x*103. - p.y*28. + 1.4*hair));
    stripes = mix(stripes*(1.-head),rings,tail);
    float front = smoothstep(.068,.096,p.z) * (1.-smoothstep(0.,.018,p.x));
    float blaze = 1. - smoothstep(.071,.116,p.y);
    float cheeks = oval(face-vec2(0.,60.),vec2(45.,20.),.20);
    float chest = 1.-smoothstep(.053,.093,length((p-vec3(-.098,.026,.135))*vec3(1.,2.1,1.)));
    float crown = smoothstep(96.,133.,face.y);
    float forehead = (1.-smoothstep(2.6,7.,abs(face.x - 24. + .37*(face.y-106.) + hair*7.)))
      * smoothstep(99.,128.,face.y) * head;
    float brows = (1.-smoothstep(1.5,5.,abs(face.x - 39. + .26*(face.y-100.) + hair*7.)))
      * smoothstep(105.,128.,face.y) * head;
    float cheekBand = oval(vec2(face.x-71., face.y-84.-.38*(face.x-71.)+hair*5.), vec2(20.,5.),.48);
    stripes = max(stripes, max(forehead,brows)*(.45+.24*crown));
    stripes = max(stripes, cheekBand*.69*front);
    vec3 colour = mix(GINGER,CINNAMON,stripes);
    float bridge = (1.-smoothstep(6.+blaze*12.,13.+blaze*14.,face.x+4.*hair)) * (1.-smoothstep(99.,127.,face.y));
    float white = max(chest,max(bridge,cheeks)*front);
    white = max(white,tail*smoothstep(.064,.135,p.x));
    colour = mix(colour,CREAM,white);
    // Warm occlusion in the fold between cheek and shoulder, and at the cushion.
    float fold = oval(vec2(p.x,p.z)-vec2(-.009,.040),vec2(.024,.079),.48);
    colour *= (.57+.43*smoothstep(.005,.078,p.y))*(1.-.38*fold);
    colour *= .90 + .18*n.y + .33*hair;

    // Triangular, peach-lined ears. The actual ear tips lie at x=-186
    // and -6 mm; only the inward faces of the hollows carry the pink.
    float ear = max(max(116.-face.y, face.y-158.),
      max(64. + .51*(face.y-125.) - face.x, face.x-89.));
    float earMask = smoothstep(.024,.037,p.z)*(1.-smoothstep(.051,.066,p.z));
    float inner = (1.-smoothstep(-3.,3.,ear+hair*4.))*earMask;
    vec3 lining = mix(vec3(.52,.126,.092),vec3(.98,.49,.35),smoothstep(118.,156.,face.y));
    colour = mix(colour,lining*(1.+hair*.26),inner*.95);

    float aa = clamp(fwidth(face.y)*.60,.24,1.8);
    if (front > 0.) {
      vec2 f = face;
      float exposure = front*smoothstep(.12,.50,n.z);
      // A fine, gently tapered lash casts a shadow on the cheek below it.
      float t = (f.x-38.)/16.;
      float lid = f.y - (81. + t*t*4.6 + .72*t);
      float fade = 1.-smoothstep(.53,1.10,abs(t));
      float eye = (1.-smoothstep(2.0*fade-aa,2.0*fade+aa,abs(lid)))*fade;
      colour = mix(colour,vec3(.98,.57,.226),oval(f-vec2(37.,91.),vec2(17.,6.),.45)*exposure*.60);
      colour *= 1.-.22*oval(vec2(t,lid),vec2(1.12,6.4),.50)*exposure;
      colour = mix(colour,LASH,eye*exposure);
      colour = mix(colour,vec3(.94,.388,.175),oval(f-vec2(47.,70.),vec2(15.,7.),.56)*exposure*.5);

      // Two soft whisker pads, a short philtrum and a rose nose with a
      // narrower bottom. Anchor the markings to the face, clear of the tail.
      float pad = oval(f-vec2(13.,62.),vec2(16.,9.),.32);
      float mask = front*smoothstep(.104,.127,p.z)*(1.-smoothstep(.145,.157,p.z));
      colour = mix(colour,CREAM*(1.08+.20*hair),pad*mask);
      vec2 nose = f-vec2(0.,70.);
      float mouth = (1.-smoothstep(.45,1.35,abs(f.y-59.-.056*(f.x-6.)*(f.x-6.))))*(1.-smoothstep(10.,14.,f.x));
      float line = (1.-smoothstep(.45,1.18,f.x))*smoothstep(59.,61.,f.y)*(1.-smoothstep(65.,68.,f.y));
      colour = mix(colour,LASH,.68*max(line,mouth)*mask);
      float rose = oval(nose,vec2(clamp(6.4+.42*nose.y,2.,8.),5.1),.16);
      vec3 pink = mix(vec3(.42,.072,.057),vec3(.98,.415,.326),smoothstep(-4.,4.,nose.y));
      colour = mix(colour,pink,rose*mask);
      float dots = oval(f-vec2(18.,64.),vec2(1.32),.36)
                 + oval(f-vec2(24.,61.),vec2(1.23),.36)
                 + oval(f-vec2(18.,58.7),vec2(1.16),.36);
      colour = mix(colour,CINNAMON,dots*mask*.57);
    }
    return colour;
  }
`;

export function catMaterial() {
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .96 });
  const coat = coatTexture();
  material.addEventListener("dispose", () => coat.dispose());
  material.onBeforeCompile = (shader) => {
    shader.uniforms.coat = { value: coat };
    shader.vertexShader = GLSL + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vCatPos = position; vCatNormal = normal;");
    shader.fragmentShader = GLSL + FRAGMENT + shader.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb = catColour(vCatPos, normalize(vCatNormal));")
      // a soft halo of sunlit cream fur at grazing angles, so the outline is not a hard plastic edge
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;")
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n  { float catRim = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.3); diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb * 1.22, vec3(1.0, 0.90, 0.76), 0.45), catRim * 0.43); }");
  };
  material.customProgramCacheKey = () => "room04-cat-v4";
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
  // Seat each whisker on the finished muzzle after smoothing. The rays
  // start just outside the nose so the tucked tail cannot hide a cheek.
  group.updateMatrixWorld(true);
  const whiskers = [];
  const ray = new THREE.Raycaster();
  for (const side of [-1, 1]) {
    for (const [offset, dy, len, droop] of [
      [.018, .064, .058, .002],
      [.024, .061, .058, -.005],
      [.018, .0587, .054, -.012],
    ]) {
      const x0 = -.098 + side * offset;
      ray.set(new THREE.Vector3(x0, dy, .144), new THREE.Vector3(0, 0, -1));
      const hit = ray.intersectObject(gltf.scene, true)[0];
      const z0 = (hit?.point.z ?? .120) - .00045;
      // The lower hairs on the tucked side fan forward over the raised tail.
      const reach = side < 0 ? .021 : .039 - 1.85 * droop;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x0, dy, z0),
        new THREE.Vector3(x0 + side * len * .48, dy + droop * .26, z0 + reach * .69),
        new THREE.Vector3(x0 + side * len, dy + droop, z0 + reach),
      ]);
      const hair = new THREE.TubeGeometry(curve, 6, .00063, 4, false);
      const points = hair.attributes.position, point = new THREE.Vector3();
      for (let i = 0; i < points.count; i++) {
        const t = hair.attributes.uv.getX(i);
        point.fromBufferAttribute(points, i).lerp(curve.getPointAt(t), t * .72);
        points.setXYZ(i, point.x, point.y, point.z);
      }
      whiskers.push(hair);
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
