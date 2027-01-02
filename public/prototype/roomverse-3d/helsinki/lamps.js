import * as T from "../vendor/three.module.min.js";

const tau = 2 * Math.PI;
const porcelain = [0xf2ece1, 0];
const darkBrass = [0x8a6630, 3];
const bronze = [0x906936, 3];
const cord = 0x27272b;
const chalk = 0xe8e4da;

function splinePoints(pts, divisions = 18) {
  return new T.SplineCurve(pts.map(([r, y]) => new T.Vector2(r, y)))
    .getPoints(divisions)
    .map((p) => [p.x, p.y]);
}

/**
 * Refined Nordic desk lamp (architectural stepped brass plinth, toggle dimmer,
 * rear braided textile cord, machined pivot knuckle, vented brass gallery,
 * thick open porcelain bell shade with brass throat ring and inner opal bulb).
 */
export function deskLamp(shop, top, surface, { brass, opal }) {
  const { put, disc, ball, lathe, rod, bend, check } = shop;
  const bx = -0.562, bz = -0.26;
  const sx = -0.308, sz = -0.26;

  // Weighted chamfered brass plinth seated flush on the oak desktop.
  const foot = lathe(brass, bx, top, bz, [
    [0, 0], [0.072, 0], [0.0755, 0.002], [0.076, 0.006],
    [0.0755, 0.015], [0.071, 0.019], [0.036, 0.021],
    [0.024, 0.024], [0.016, 0.028], [0.014, 0.036],
    [0.011, 0.039], [0.0085, 0.039], [0, 0.039],
  ], 56);
  foot.computeBoundingBox();
  check("lamp base", foot.boundingBox.min.y - surface.boundingBox.max.y);

  // Subtle stepped rotary brass switch on front-right edge of plinth.
  lathe(darkBrass, bx + 0.044, top + 0.018, bz + 0.036, [
    [0, 0], [0.0095, 0], [0.0095, 0.004], [0.0075, 0.005],
    [0.0075, 0.011], [0.006, 0.012], [0, 0.012],
  ], 24);

  // Rear cord grommet and braided cloth cord resting cleanly on desktop. It rounds the rear
  // edge, tucks under the 30 mm overhang and ends inside the desk's rear panel.
  disc(darkBrass, bx, top + 0.008, bz - 0.075, 0.0055, 0.008, 0.0055, 16, [Math.PI / 2, 0, 0]);
  const cordR = 0.0028;
  const desktopCordY = top + cordR;
  const cordPts = [
    [bx, top + 0.008, bz - 0.077],
    [bx + 0.004, desktopCordY, bz - 0.098],
    [bx + 0.014, desktopCordY, -0.382],
    [bx + 0.018, desktopCordY + 0.0004, -0.399],
    [bx + 0.018, top - 0.006, -0.4095],
    [bx + 0.018, top - 0.024, -0.4105],
    [bx + 0.018, top - 0.039, -0.4045],
    [bx + 0.018, top - 0.050, -0.390],
    [bx + 0.018, top - 0.055, -0.3745],
    [bx + 0.018, top - 0.056, -0.363],
  ];
  const cordOnDesk = bend(cord, cordPts, cordR, 8);
  cordOnDesk.computeBoundingBox();
  check("desk lamp cord desktop", desktopCordY - cordR - surface.boundingBox.max.y);
  // Measured on the last ring of the tube: the end is buried in the panel,
  // whose rear face stands 30.5 mm in from the desktop edge.
  const end = new T.Vector3(), ringAt = cordOnDesk.attributes.position;
  for (let i = ringAt.count - 9; i < ringAt.count - 1; i++) end.add(new T.Vector3().fromBufferAttribute(ringAt, i));
  end.divideScalar(8);
  check("desk cord end inside rear panel", end.z - (surface.boundingBox.min.z + 0.0305), 0.006, 0.02);
  check("desk cord tucked under top", surface.boundingBox.min.y - end.y, 0.01, 0.06);

  // Slender vertical brass column embedded cleanly into plinth socket.
  const post = rod(brass, [bx, top + 0.018, bz], [bx, 1.084, bz], 0.0082, 0.0082, 24);
  post.computeBoundingBox();
  check("desk post socket", foot.boundingBox.max.y - post.boundingBox.min.y, 0.015, 0.03);

  // Articulated horizontal pivot knuckle with flanking end caps.
  disc(darkBrass, bx, 1.084, bz, 0.0135, 0.024, 0.0135, 24, [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    disc(brass, bx, 1.084, bz + s * 0.0135, 0.0095, 0.004, 0.008, 20, [Math.PI / 2, 0, 0]);
  }

  // Slender swept cantilever arm with brass ferrules + subtle exposed cord loop at the elbow.
  bend(brass, [
    [bx, 1.084, bz],
    [bx + 0.018, 1.106, bz],
    [bx + 0.056, 1.129, bz],
    [sx - 0.018, 1.192, sz],
    [sx, 1.189, sz],
    [sx, 1.158, sz],
  ], 0.0064, 16);
  // Subtle braided cable loop tucking neatly from stem collar into cantilever tube.
  bend(cord, [
    [bx, 1.064, bz],
    [bx + 0.014, 1.064, bz],
    [bx + 0.036, 1.092, bz],
    [bx + 0.056, 1.125, bz],
  ], 0.0023, 8);

  // Stepped ventilated brass socket gallery seating the shade shoulder.
  const gallery = lathe(brass, sx, 1.132, sz, [
    [0.016, 0], [0.027, 0.002], [0.028, 0.014], [0.024, 0.017],
    [0.024, 0.025], [0.0265, 0.027], [0.023, 0.034], [0.016, 0.044],
    [0.012, 0.048], [0.012, 0.054], [0.007, 0.056], [0, 0.056],
  ], 48);
  gallery.computeBoundingBox();

  // Double-walled open Nordic bell shade (matte spun porcelain exterior, 4.5 mm rolled lip, inner wall).
  const outerCurve = splinePoints([
    [0.026, 1.137],
    [0.058, 1.130],
    [0.086, 1.108],
    [0.101, 1.078],
    [0.1045, 1.061],
  ], 20);
  const innerCurve = splinePoints([
    [0.0995, 1.061],
    [0.096, 1.078],
    [0.081, 1.106],
    [0.053, 1.126],
    [0.022, 1.134],
  ], 16);
  const shadeWall = lathe(porcelain, sx, 0, sz, [
    ...outerCurve,
    [0.104, 1.058],
    [0.1015, 1.0575],
    ...innerCurve,
    [0.026, 1.137],
  ], 56);
  shadeWall.computeBoundingBox();
  check("desk shade collar overlap", gallery.boundingBox.min.y - shadeWall.boundingBox.max.y, -0.01, -0.002);

  // Delicate brushed brass inner throat lip accent ring.
  put(brass, new T.TorusGeometry(0.1005, 0.0014, 8, 56), sx, 1.059, sz, [Math.PI / 2, 0, 0]);

  // Glowing inner opal diffuser dome recessed cleanly 2 mm inside the porcelain wall.
  const liner = splinePoints([
    [0.020, 1.131],
    [0.051, 1.123],
    [0.079, 1.103],
    [0.093, 1.077],
    [0.0965, 1.063],
  ], 14);
  lathe(opal, sx, 0, sz, [[0.018, 1.131], ...liner, [0.095, 1.063]], 48);

  // Brass inner E27 lamp holder cup + visible frosted warm opal bulb centered near sources[0].
  disc(darkBrass, sx, 1.116, sz, 0.014, 0.024, 0.016, 24);
  const bulb = ball(opal, sx, 1.084, sz, 0.023, 0.028, 0.023, 18);
  bulb.computeBoundingBox();
  check("desk bulb inside shade", bulb.boundingBox.min.y - shadeWall.boundingBox.min.y, -0.003, 0.015);
}

/**
 * Refined Nordic reading floor lamp: weighted bronze plinth with brass step collar,
 * braided floor cord running cleanly across rug to skirting outlet, tall post with
 * articulated locking thumbscrew knuckle, stepped vented gallery, double-walled spun
 * shade with brass rim ring, inner opal diffuser and recessed frosted bulb.
 */
export function floorLamp(shop, lightPos, pile, { brass, opal }) {
  const { put, box, disc, ball, lathe, rod, bend, check } = shop;
  const bx = 2.633, bz = -1.296;
  const [sx, , sz] = lightPos;

  // Weighted turned bronze plinth + brushed brass shoulder collar ring.
  const plinth = lathe(bronze, bx, pile, bz, [
    [0, 0], [0.171, 0], [0.177, 0.003], [0.18, 0.008], [0.18, 0.023], [0.178, 0.027],
    [0.173, 0.03], [0.067, 0.034], [0.047, 0.034], [0.041, 0.037], [0.03, 0.042],
    [0.023, 0.052], [0.023, 0.067], [0.021, 0.07], [0.011, 0.07], [0.011, 0.028], [0, 0.028],
  ], 64);
  lathe(brass, bx, pile + 0.066, bz, [
    [0.011, 0], [0.022, 0], [0.022, 0.005], [0.016, 0.01], [0.011, 0.01],
  ], 32);

  // Side cable exit bushing + braided power cord resting flush on rug & bare oak to wall outlet.
  rod(darkBrass, [bx + 0.172, pile + 0.014, bz - 0.015], [bx + 0.185, pile + 0.014, bz - 0.017], 0.005, 0.005, 16);
  const cordR = 0.0033;
  const cordOnRugY = pile + cordR;
  const cordOnFloorY = cordR;
  // Build the floor cord from explicit 3-stage segments (rug -> bevel step -> oak & wall riser)
  // so spline interpolation never dips below rug or floor planes.
  const cordPath = new T.CurvePath();
  cordPath.add(new T.CubicBezierCurve3(
    new T.Vector3(bx + 0.183, pile + 0.014, bz - 0.017),
    new T.Vector3(bx + 0.205, cordOnRugY + 0.002, bz - 0.028),
    new T.Vector3(2.91, cordOnRugY, -1.38),
    new T.Vector3(3.046, cordOnRugY, -1.465)
  ));
  cordPath.add(new T.LineCurve3(
    new T.Vector3(3.046, cordOnRugY, -1.465),
    new T.Vector3(3.068, cordOnFloorY, -1.486)
  ));
  cordPath.add(new T.CubicBezierCurve3(
    new T.Vector3(3.068, cordOnFloorY, -1.486),
    new T.Vector3(3.12, cordOnFloorY, -1.522),
    new T.Vector3(3.164, cordOnFloorY, -1.54),
    new T.Vector3(3.164, 0.048, -1.54)
  ));
  const floorCord = put(cord, new T.TubeGeometry(cordPath, 44, cordR, 8));
  floorCord.computeBoundingBox();
  check("floor cord non-sinking", floorCord.boundingBox.min.y, -0.0005, 0.002);

  // Minimalist Scandinavian skirting wall outlet plate & plug (flush on x = 3.168 skirting face).
  const outlet = box(chalk, 3.165, 0.052, -1.54, 0.008, 0.046, 0.046, 0.002);
  box(darkBrass, 3.157, 0.052, -1.54, 0.012, 0.016, 0.018, 0.003);
  outlet.computeBoundingBox();
  check("outlet flush skirting", outlet.boundingBox.max.x - 3.168, -0.002, 0.002);

  // Vertical brass shaft seated deeply inside weighted plinth.
  const post = rod(brass, [bx, pile + 0.028, bz], [bx, 1.68, bz], 0.011, 0.011, 32);

  // Machined swivel T-collar & locking thumb-knob at y = 1.68.
  const collar = lathe(bronze, bx, 1.68, bz, [
    [0.011, -0.023], [0.014, -0.023], [0.0165, -0.02], [0.0165, 0.018], [0.014, 0.021],
    [0.009, 0.021], [0.009, 0], [0.011, 0], [0.011, -0.023],
  ], 32);
  // Horizontal knuckle boss & knurled brass thumbscrew perpendicular to cantilever arm.
  const horiz = new T.Vector3(sx - bx, 0, sz - bz);
  const armDir = horiz.clone().normalize();
  const sideDir = new T.Vector3(-armDir.z, 0, armDir.x);
  const kCenter = new T.Vector3(bx, 1.68, bz);
  rod(brass,
    kCenter.clone().addScaledVector(sideDir, -0.024).toArray(),
    kCenter.clone().addScaledVector(sideDir, 0.026).toArray(),
    0.006, 0.006, 16);
  const thumbKnob = kCenter.clone().addScaledVector(sideDir, 0.028);
  rod(darkBrass,
    thumbKnob.clone().addScaledVector(sideDir, -0.003).toArray(),
    thumbKnob.clone().addScaledVector(sideDir, 0.006).toArray(),
    0.010, 0.010, 20);

  // Keep exact CubicBezier path so arm-to-collar & arm-to-holder concentricity stay 0 mm.
  const point = (f, y) => new T.Vector3(bx + horiz.x * f, y, bz + horiz.z * f);
  const arc = new T.CurvePath();
  arc.add(new T.CubicBezierCurve3(point(0, 1.68), point(0, 1.831), point(0.08, 1.89), point(0.45, 1.89)));
  arc.add(new T.CubicBezierCurve3(point(0.45, 1.89), point(0.88, 1.89), point(1, 1.89), point(1, 1.80)));
  const arm = put(brass, new T.TubeGeometry(arc, 48, 0.009, 16));

  // Subtle exposed dark braided cord detail at the lower knuckle joint with brass ferrules.
  rod(darkBrass,
    [bx - armDir.x * 0.010, 1.646, bz - armDir.z * 0.010],
    [bx - armDir.x * 0.016, 1.651, bz - armDir.z * 0.016],
    0.0045, 0.0045, 12);
  rod(darkBrass,
    [bx + armDir.x * 0.006, 1.753, bz + armDir.z * 0.006],
    [bx + armDir.x * 0.012, 1.758, bz + armDir.z * 0.012],
    0.0045, 0.0045, 12);
  bend(cord, [
    [bx - armDir.x * 0.014, 1.649, bz - armDir.z * 0.014],
    [bx - armDir.x * 0.024, 1.678, bz - armDir.z * 0.024],
    [bx - armDir.x * 0.015, 1.720, bz - armDir.z * 0.015],
    [bx + armDir.x * 0.009, 1.755, bz + armDir.z * 0.009],
  ], 0.0028, 8);

  // Two-step turned bronze & brass ventilated shade gallery.
  const holder = lathe(bronze, sx, 1.752, sz, [
    [0, 0], [0.044, 0], [0.045, 0.006], [0.042, 0.011], [0.032, 0.017], [0.030, 0.026],
    [0.033, 0.028], [0.028, 0.035], [0.024, 0.045], [0.017, 0.05], [0.017, 0.065],
    [0.015, 0.067], [0.009, 0.067], [0.009, 0.048], [0, 0.048],
  ], 48);
  put(brass, new T.TorusGeometry(0.0325, 0.0018, 8, 40), sx, 1.778, sz, [Math.PI / 2, 0, 0]);

  // Double-walled Nordic bell-cone shade: open underside, 4.5 mm rolled rim, brass inner trim.
  const outerShade = splinePoints([
    [0.044, 1.752],
    [0.072, 1.726],
    [0.114, 1.652],
    [0.154, 1.565],
    [0.167, 1.531],
  ], 22);
  const innerShade = splinePoints([
    [0.162, 1.531],
    [0.149, 1.564],
    [0.109, 1.650],
    [0.067, 1.722],
    [0.040, 1.748],
  ], 18);
  const shade = lathe(porcelain, sx, 0, sz, [
    ...outerShade,
    [0.1665, 1.526],
    [0.1635, 1.526],
    ...innerShade,
    [0.044, 1.752],
  ], 64);
  put(brass, new T.TorusGeometry(0.163, 0.0016, 8, 64), sx, 1.528, sz, [Math.PI / 2, 0, 0]);

  // Glowing warm opal inner reflector lining + dark brass lamp holder + frosted bulb.
  const liner = splinePoints([
    [0.037, 1.742],
    [0.064, 1.718],
    [0.105, 1.648],
    [0.145, 1.565],
    [0.157, 1.536],
  ], 16);
  lathe(opal, sx, 0, sz, [[0.035, 1.742], ...liner, [0.155, 1.536]], 48);
  disc(darkBrass, sx, 1.702, sz, 0.017, 0.036, 0.020, 24);
  const bulb = ball(opal, sx, 1.646, sz, 0.030, 0.038, 0.030, 20);
  bulb.computeBoundingBox();
  check("floor bulb inside shade", bulb.boundingBox.min.y - shade.boundingBox.min.y, 0.05, 0.12);

  // Preserve all 9 canonical Room 05 floor lamp physics checks.
  const base = plinth.boundingBox, shaft = post.boundingBox;
  check("standard to rug", base.min.y - pile);
  check("standard footprint", base.max.x - base.min.x, 0.35, 0.37);
  check("standard rear rug margin", base.min.z - (-0.368 - 1.18), 0.05, 0.15);
  check("post socket depth", base.max.y - shaft.min.y, 0.04, 0.044);
  check("post concentricity", Math.hypot(shaft.getCenter(new T.Vector3()).x - bx, shaft.getCenter(new T.Vector3()).z - bz));
  check("post collar engagement", shaft.max.y - collar.boundingBox.min.y, 0.021, 0.025);
  function ringCentre(i) {
    const ring = new T.Vector3(), p = arm.attributes.position;
    for (let k = 0; k < 16; k++) ring.add(new T.Vector3().fromBufferAttribute(p, i * 17 + k));
    return ring.divideScalar(16);
  }
  check("arm to collar", ringCentre(0).distanceTo(point(0, shaft.max.y)));
  check("arm to holder", ringCentre(48).distanceTo(point(1, holder.boundingBox.max.y - 0.019)));
  check("opal shoulder to holder", shade.boundingBox.max.y - holder.boundingBox.min.y);
}

/**
 * Refined Nordic architectural ceiling pendant:
 * - Stepped flush brass ceiling canopy with strain-relief collet
 * - Slender woven cord + brass terminal ferrules
 * - Multi-louvered spun brass socket gallery
 * - Double-walled open matte porcelain dome with 5 mm rolled edge + brass lip ring
 * - Inner glowing opal lining, frosted bulb, and 3 brass spider struts supporting
 *   a suspended lower opal anti-glare saucer with brass finial.
 */
export function pendantLamp(shop, lightPos, { brass, opal }) {
  const { put, disc, ball, lathe, rod, check } = shop;
  const [px, , pz] = lightPos;

  // Flush stepped brass ceiling canopy & knurled strain-relief collet (ceiling slab underside = 3.000).
  const canopy = lathe(brass, px, 2.944, pz, [
    [0, 0.004], [0.012, 0.004], [0.014, 0.014], [0.019, 0.018],
    [0.021, 0.026], [0.056, 0.042], [0.068, 0.050], [0.068, 0.056], [0, 0.056],
  ], 48);
  canopy.computeBoundingBox();
  check("pendant canopy flush", canopy.boundingBox.max.y - 3.0);

  // Slender woven textile cord descending from canopy collet into brass top bushing.
  const cordMesh = rod(cord, [px, 2.410, pz], [px, 2.960, pz], 0.0042, 0.0042, 16);
  cordMesh.computeBoundingBox();
  check("pendant cord to canopy", cordMesh.boundingBox.max.y - canopy.boundingBox.min.y, 0.004, 0.016);

  // Multi-tiered louvered brass gallery neck with subtle warm opal spacer glow collar.
  const gallery = lathe(brass, px, 2.305, pz, [
    [0.020, 0], [0.048, 0.002], [0.049, 0.012], [0.042, 0.014], [0.042, 0.019],
    [0.047, 0.021], [0.046, 0.029], [0.040, 0.031], [0.040, 0.036],
    [0.044, 0.038], [0.034, 0.052], [0.015, 0.072], [0.012, 0.095],
    [0.009, 0.106], [0.0055, 0.108], [0, 0.108],
  ], 48);
  gallery.computeBoundingBox();

  // Warm opal spacer glow ring seated between the brass neck and shade shoulder.
  put(opal, new T.TorusGeometry(0.048, 0.0028, 8, 48), px, 2.313, pz, [Math.PI / 2, 0, 0]);

  // Double-walled Nordic architectural dome shade: sleek crown taper, open underside (y = 2.132), 5 mm rolled mouth.
  const outerShell = splinePoints([
    [0.048, 2.314],
    [0.106, 2.299],
    [0.172, 2.264],
    [0.214, 2.214],
    [0.217, 2.168],
    [0.176, 2.136],
  ], 26);
  const innerShell = splinePoints([
    [0.170, 2.136],
    [0.210, 2.167],
    [0.207, 2.213],
    [0.166, 2.260],
    [0.101, 2.294],
    [0.043, 2.309],
  ], 22);
  const outerDome = lathe(porcelain, px, 0, pz, [
    ...outerShell,
    [0.174, 2.132],
    [0.171, 2.132],
    ...innerShell,
    [0.048, 2.314],
  ], 64);
  outerDome.computeBoundingBox();
  check("pendant neck to shade", gallery.boundingBox.min.y - outerDome.boundingBox.max.y, -0.014, -0.004);

  // Delicate brass throat accent ring along inner bottom aperture.
  put(brass, new T.TorusGeometry(0.1705, 0.0018, 8, 64), px, 2.134, pz, [Math.PI / 2, 0, 0]);

  // Inner glowing opal diffuser dome nested inside the cavity.
  const innerOpal = splinePoints([
    [0.040, 2.305],
    [0.097, 2.290],
    [0.161, 2.256],
    [0.201, 2.211],
    [0.204, 2.168],
    [0.167, 2.141],
  ], 20);
  lathe(opal, px, 0, pz, [[0.036, 2.305], ...innerOpal, [0.164, 2.141]], 48);

  // Inner brass socket + glowing frosted glass bulb suspended cleanly above the baffle saucer.
  const bulbSocket = disc(darkBrass, px, 2.274, pz, 0.018, 0.072, 0.021, 32);
  bulbSocket.computeBoundingBox();
  check("pendant socket to gallery", bulbSocket.boundingBox.max.y - gallery.boundingBox.min.y, 0.002, 0.015);
  const pendantBulb = ball(opal, px, 2.204, pz, 0.034, 0.042, 0.034, 24);
  pendantBulb.computeBoundingBox();
  check("pendant bulb to socket", pendantBulb.boundingBox.max.y - bulbSocket.boundingBox.min.y, 0.003, 0.015);

  // Suspended floating lower opal anti-glare saucer + tiny brass finial + 3 radial brass spider struts.
  const saucer = lathe(opal, px, 2.094, pz, [
    [0, 0], [0.042, 0.003], [0.082, 0.012], [0.098, 0.024],
    [0.098, 0.029], [0.079, 0.018], [0.039, 0.009], [0, 0.007],
  ], 48);
  saucer.computeBoundingBox();
  check("pendant bulb above saucer", pendantBulb.boundingBox.min.y - saucer.boundingBox.max.y, 0.025, 0.060);
  check("pendant saucer above light", saucer.boundingBox.min.y - lightPos[1], 0.010, 0.022);
  put(brass, new T.TorusGeometry(0.097, 0.0016, 8, 48), px, 2.121, pz, [Math.PI / 2, 0, 0]);

  const finial = lathe(brass, px, 2.087, pz, [
    [0, 0], [0.007, 0.001], [0.013, 0.004], [0.013, 0.008], [0, 0.008],
  ], 24);
  finial.computeBoundingBox();
  check("pendant finial contact", saucer.boundingBox.min.y - finial.boundingBox.max.y, -0.003, 0.001);

  for (let i = 0; i < 3; i++) {
    const a = i * tau / 3 + 0.35;
    const ux = Math.cos(a), uz = Math.sin(a);
    const strut = rod(brass,
      [px + ux * 0.018, 2.260, pz + uz * 0.018],
      [px + ux * 0.092, 2.121, pz + uz * 0.092],
      0.0026, 0.0026, 10);
    strut.computeBoundingBox();
    check("pendant strut overlap", 2.121 - strut.boundingBox.min.y, -0.002, 0.004);
  }
}
