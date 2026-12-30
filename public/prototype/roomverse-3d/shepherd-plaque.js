// Shared 3D tabletop wooden carving frame: "The Lord is my Shepherd"
// Built from Paul's reference photograph (rectified texture + matching relief bump map)
// inside a stepped dark-mahogany wooden frame with a real back easel stand.

export function buildShepherdPlaque({
  THREE,
  mergeGeometries,
  scene,
  renderer,
  x,
  topY,
  z,
  yaw = 0,
  width = 0.255,
  height = 0.114,
  depth = 0.022,
  border = 0.016,
  tilt = 0.21,
  namePrefix = "shepherd-plaque",
  texBase = "./tex",
  category = null,
  onReady = null,
}) {
  const group = new THREE.Group();
  group.name = namePrefix;
  if (category) group.userData.category = category;

  const woodParts = [];
  const tint = (geo, hex) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g.attributes.uv) g.deleteAttribute("uv");
    const c = new THREE.Color(hex);
    const n = g.attributes.position.count;
    const cols = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(cols, i * 3);
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    return g;
  };
  const addBox = (w, h, d, cx, cy, cz, hex, rx = 0) => {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rx) g.rotateX(rx);
    g.translate(cx, cy, cz);
    woodParts.push(tint(g, hex));
  };

  // Frame local space: centred at (0, 0, 0), front face toward +Z, before easel tilt.
  const OUTER = 0x512219; // rich reddish-mahogany outer frame
  const BEVEL = 0x672e21; // slightly warmer raised ridge catching room light
  const INNER = 0x3b1710; // recessed inner step around the carved plaque
  const BACK = 0x381912;  // closed back board & easel stand

  const innerW = width - border * 2;
  const innerH = height - border * 2;

  // 1. Main outer frame rails (top, bottom, left, right)
  addBox(width, border, depth, 0, height / 2 - border / 2, 0, OUTER);
  addBox(width, border, depth, 0, -height / 2 + border / 2, 0, OUTER);
  addBox(border, innerH, depth, -width / 2 + border / 2, 0, 0, OUTER);
  addBox(border, innerH, depth, width / 2 - border / 2, 0, 0, OUTER);

  // 2. Stepped moulding ridge (outer face proud 2.5 mm) for real chamfered profile
  const ridge = border * 0.48;
  const ridgeZ = depth / 2 + 0.0012;
  const ridgeW = width - border * 0.42;
  const ridgeH = height - border * 0.42;
  addBox(ridgeW, ridge, 0.0028, 0, ridgeH / 2 - ridge / 2, ridgeZ, BEVEL);
  addBox(ridgeW, ridge, 0.0028, 0, -ridgeH / 2 + ridge / 2, ridgeZ, BEVEL);
  addBox(ridge, ridgeH - ridge * 2, 0.0028, -ridgeW / 2 + ridge / 2, 0, ridgeZ, BEVEL);
  addBox(ridge, ridgeH - ridge * 2, 0.0028, ridgeW / 2 - ridge / 2, 0, ridgeZ, BEVEL);

  // 3. Inner recessed lip framing the carved wood panel (minimal edge inset so full lettering reads cleanly)
  const lip = 0.0036;
  const lipZ = depth / 2 - 0.0028;
  addBox(innerW + lip * 2, lip, 0.0045, 0, innerH / 2 + lip / 2 - 0.0004, lipZ, INNER);
  addBox(innerW + lip * 2, lip, 0.0045, 0, -innerH / 2 - lip / 2 + 0.0004, lipZ, INNER);
  addBox(lip, innerH, 0.0045, -innerW / 2 - lip / 2 + 0.0004, 0, lipZ, INNER);
  addBox(lip, innerH, 0.0045, innerW / 2 + lip / 2 - 0.0004, 0, lipZ, INNER);

  // 4. Solid back panel
  addBox(width - 0.006, height - 0.006, 0.004, 0, 0, -depth / 2 + 0.002, BACK);

  // Rotate the frame back by `tilt` around X (tilting top toward -Z)
  const frameGeo = mergeGeometries(woodParts, false);
  woodParts.forEach((g) => g.dispose());
  frameGeo.rotateX(-tilt);
  frameGeo.computeBoundingBox();

  // Compute exact resting Y offset so bottom front edge sits flush on y = 0
  const yLift = -frameGeo.boundingBox.min.y;
  frameGeo.translate(0, yLift, 0);

  // 5. Rear wooden easel leg: hinges near upper-mid back and lands cleanly on y = 0
  const hingeY = yLift + Math.cos(tilt) * (height * 0.08);
  const hingeZ = -Math.sin(tilt) * (height * 0.08) - Math.cos(tilt) * (depth / 2);
  const footZ = hingeZ - 0.044;
  const legVecY = -hingeY;
  const legVecZ = footZ - hingeZ;
  const legLen = Math.hypot(legVecY, legVecZ);
  const legAngle = Math.atan2(legVecZ, -legVecY); // tilt backward from vertical
  const leg = tint(new THREE.BoxGeometry(0.024, legLen, 0.006), BACK);
  leg.rotateX(-legAngle);
  leg.translate(0, hingeY / 2, (hingeZ + footZ) / 2);
  // Small hinge block attaching the leg to the back panel
  const hinge = tint(new THREE.BoxGeometry(0.028, 0.012, 0.008), INNER);
  hinge.rotateX(-tilt);
  hinge.translate(0, hingeY, hingeZ - 0.002);

  const woodGeometry = mergeGeometries([frameGeo, leg, hinge], false);
  frameGeo.dispose();
  leg.dispose();
  hinge.dispose();
  woodGeometry.computeVertexNormals();
  woodGeometry.computeBoundingBox();

  // Seat 0.5 mm into the table surface so it never floats on any angle
  const seatShift = -woodGeometry.boundingBox.min.y - 0.0005;
  woodGeometry.translate(0, seatShift, 0);

  const woodMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.56,
    metalness: 0.04,
  });
  const woodMesh = new THREE.Mesh(woodGeometry, woodMaterial);
  woodMesh.name = `${namePrefix}-frame`;
  woodMesh.castShadow = true;
  woodMesh.receiveShadow = true;
  if (category) woodMesh.userData.category = category;
  group.add(woodMesh);

  // 6. Recessed carved face plane with rectified photo texture + matching relief bump map
  // Recipe from roomverse-3d-prop-fidelity: no polygonOffset, receiveShadow=false to prevent acne, high anisotropy.
  const faceGeo = new THREE.PlaneGeometry(innerW + 0.0024, innerH + 0.0024);
  faceGeo.translate(0, 0, depth / 2 - 0.0042);
  faceGeo.rotateX(-tilt);
  faceGeo.translate(0, yLift + seatShift, 0);

  const maxAniso = renderer?.capabilities?.getMaxAnisotropy
    ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
    : 4;
  const loader = new THREE.TextureLoader();
  const map = loader.load(`${texBase}/shepherd-plaque-v1.webp`, () => onReady?.());
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAniso;

  const bumpMap = loader.load(`${texBase}/shepherd-plaque-bump-v1.webp`, () => onReady?.());
  bumpMap.anisotropy = maxAniso;

  const faceMaterial = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: 0.0028,
    color: "#ffffff",
    roughness: 0.48,
    metalness: 0.04,
  });
  const faceMesh = new THREE.Mesh(faceGeo, faceMaterial);
  faceMesh.name = `${namePrefix}-face`;
  faceMesh.castShadow = false;
  faceMesh.receiveShadow = false;
  if (category) faceMesh.userData.category = category;
  group.add(faceMesh);

  group.position.set(x, topY, z);
  group.rotation.y = yaw;
  scene.add(group);
  group.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(group);
  const vertices =
    woodGeometry.attributes.position.count + faceGeo.attributes.position.count;

  return {
    group,
    woodMesh,
    faceMesh,
    bounds,
    vertices,
    info: () => {
      group.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(group);
      return {
        name: namePrefix,
        position: [x, topY, z],
        yawRad: Number(yaw.toFixed(3)),
        dimensionsMm: [
          Math.round((b.max.x - b.min.x) * 1000),
          Math.round((b.max.y - b.min.y) * 1000),
          Math.round((b.max.z - b.min.z) * 1000),
        ],
        seatMm: Math.round((b.min.y - topY) * 10000) / 10,
        bounds: { min: b.min.toArray(), max: b.max.toArray() },
        meshes: 2,
        vertices,
      };
    },
  };
}
