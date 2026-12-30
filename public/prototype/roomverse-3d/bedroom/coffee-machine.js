// The home espresso machine on the coffee cabinet (Paul, 2026-12-31): a head over a drip tray, a real group with a portafilter, a gauge, a steam wand and cups warming on top.
// It keeps the old model's footprint (24 x 30 cm, 30 cm tall to the top plate), stands on y = 0 and faces +z. No brand marks.
import * as THREE from "../vendor/three.module.min.js";
import { mergeGeometries, mergeVertices } from "../vendor/BufferGeometryUtils.js";

export function createCoffeeMachine(softBox) {
  const body = [], metal = [];
  const put = (list, g, colour, x = 0, y = 0, z = 0, rx = 0, ry = 0) => {
    if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z);
    const n = g.attributes.position.count, c = new THREE.Color(colour), out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) out.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(out, 3)); g.deleteAttribute("uv"); list.push(g.index ? g : mergeVertices(g, 1e-5)); // shared corners keep the count low
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n);
  const tube = (points, r, n = 14, sides = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), n, r, sides);
  const turn = (profile, n = 16) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), n);
  const SHELL = "#3b4044", DARK = "#1f2123", STEEL = "#a3a8aa", BRIGHT = "#c6cacb", WALNUT = "#6b4228", WHITE = "#f7f3ea";
  // Body: a foot with the drip tray, a column at the back and the head over the tray, all in charcoal enamel.
  for (const x of [-.095, .095]) for (const z of [-.115, .125]) put(body, cyl(.011, .012, .012, 12), DARK, x, .006, z);
  put(body, softBox(.236, .052, .292, .02), SHELL, 0, .038, .006);
  put(body, softBox(.236, .165, .13, .02), SHELL, 0, .143, -.075);
  put(body, softBox(.236, .076, .276, .02), SHELL, 0, .252, -.002);
  put(metal, box(.204, .15, .003), STEEL, 0, .143, -.0085); // the splash plate
  put(metal, softBox(.214, .004, .24, .012), STEEL, 0, .292, -.006); // the cup warmer
  // Tray: a steel grid over a dark well.
  put(body, box(.206, .002, .128), DARK, 0, .0645, .07);
  for (let i = 0; i < 9; i++) put(metal, box(.2, .003, .0055), BRIGHT, 0, .0665, .012 + i * .0145);
  for (const x of [-.101, .101]) put(metal, box(.004, .0035, .13), BRIGHT, x, .0665, .07);
  // Group, basket, two spouts and a walnut handle turned a little to the right, clear of the bag of beans.
  const gx = -.012, gz = .066, turn0 = .14, sin = Math.sin(turn0), cos = Math.cos(turn0);
  put(metal, cyl(.036, .036, .014, 28), STEEL, gx, .208, gz); put(metal, cyl(.031, .033, .014, 28), BRIGHT, gx, .195, gz); put(metal, cyl(.029, .025, .018, 28), BRIGHT, gx, .180, gz);
  for (const s of [-1, 1]) put(metal, tube([[gx, .174, gz], [gx + s * .007, .168, gz], [gx + s * .0125, .161, gz], [gx + s * .013, .153, gz]], .0036, 8, 8), BRIGHT);
  const along = (d, y) => [gx + sin * d, y, gz + cos * d];
  put(metal, tube([along(.026, .184), along(.05, .183)], .006, 2, 10), BRIGHT);
  put(body, tube([along(.048, .1832), along(.062, .1825), along(.095, .180), along(.122, .1765)], .0098, 10, 12), WALNUT);
  put(body, new THREE.SphereGeometry(.0098, 12, 8), WALNUT, ...along(.122, .1765));
  // Front of the head: a pressure gauge, two switches with one lit, and the steam knob.
  put(metal, new THREE.TorusGeometry(.0205, .0026, 8, 28), BRIGHT, -.072, .254, .1375);
  put(body, cyl(.0205, .0205, .003, 28), WHITE, -.072, .254, .1365, Math.PI / 2);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (1.25 - i * .1875); put(body, box(.0011, .0042, .0006), DARK, 0, 0, 0); const g = body[body.length - 1]; g.rotateZ(a - Math.PI / 2); g.translate(-.072 + Math.cos(a) * .0155, .254 + Math.sin(a) * .0155, .1383); }
  put(body, box(.0014, .0165, .0008), "#b9583f", 0, .005, 0); body[body.length - 1].rotateZ(-.55).translate(-.072, .254, .1388);
  for (const [x, c] of [[-.012, "#f0b45c"], [.018, WHITE]]) { put(metal, new THREE.TorusGeometry(.0088, .0014, 6, 20), BRIGHT, x, .254, .1368); put(body, cyl(.0082, .0082, .005, 20), c, x, .254, .1375, Math.PI / 2); }
  put(metal, cyl(.007, .007, .014, 14), BRIGHT, .076, .254, .1415, Math.PI / 2); put(body, cyl(.0165, .0175, .016, 20), WALNUT, .076, .254, .1545, Math.PI / 2);
  // Steam wand on the right, swung out over the tray.
  put(metal, new THREE.SphereGeometry(.0085, 12, 8), BRIGHT, .088, .212, .085); put(metal, tube([[.088, .212, .085], [.090, .192, .098], [.093, .150, .108], [.092, .112, .118], [.090, .096, .126]], .0036, 16, 8), BRIGHT); put(body, tube([[.0935, .158, .1065], [.0922, .128, .113]], .0056, 2, 10), DARK);
  // The rail with two cups warming, and one cup waiting under the spouts.
  for (const [a, b] of [[[-.1, -.112], [.1, -.112]], [[-.1, -.112], [-.1, .096]], [[.1, -.112], [.1, .096]], [[-.1, .096], [.1, .096]]]) put(metal, tube([[a[0], .312, a[1]], [b[0], .312, b[1]]], .0024, 1, 6), BRIGHT);
  for (const x of [-.1, .1]) for (const z of [-.112, .096]) put(metal, cyl(.0024, .0024, .02, 6), BRIGHT, x, .302, z);
  const cup = (x, y, z, ry, flip) => { const k = flip ? -1 : 1, h = .046;
    const g = turn([[0, 0], [.017, 0], [.0185, .003], [.027, .022], [.0295, .044], [.0288, .046], [.0272, .044], [.0245, .022], [.015, .006], [0, .005]], 16), e = new THREE.TorusGeometry(.0115, .0026, 5, 9, Math.PI).rotateZ(-Math.PI / 2).translate(.0265, .027, 0);
    for (const q of [g, e]) { q.rotateY(ry); if (flip) { q.rotateX(Math.PI); q.translate(0, h, 0); } q.translate(x, y, z); put(body, q, WHITE); } };
  cup(-.052, .294, -.06, 2.4, true); cup(.012, .294, -.066, .6, true);
  cup(gx, .068, gz, .7, false);
  const mesh = (list, name, material) => { const m = new THREE.Mesh(mergeGeometries(list), material); m.name = name; m.castShadow = m.receiveShadow = true; return m; };
  return [
    mesh(body, "coffee-machine-body", new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42 })),
    mesh(metal, "coffee-machine-metal", new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .45 })),
  ];
}
