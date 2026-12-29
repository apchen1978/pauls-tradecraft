import * as THREE from "../vendor/three.module.min.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";

// The four existing illustrations share a 1420 × 720 coordinate system, including
// their smaller mobile versions. Each rectangle below is one binding, not a cover.
const full = [
  [31,134,90], [100,145,151], [161,186,198], [207,212,234], [246,138,295],
  [310,177,361], [369,174,415], [424,202,459], [469,180,519], [530,195,574],
  [583,175,638], [649,243,702], [714,187,763], [774,155,821], [832,194,873],
  [885,199,934], [945,217,963], [982,211,1031], [1045,194,1095], [1108,180,1137],
  [1151,214,1178], [1191,244,1227], [1238,211,1289], [1302,243,1330,42], [1340,249,1363,37],
];
const hardbacks = [
  [32,123,106], [123,165,171], [186,209,225], [236,205,289], [299,218,348],
  [363,220,437], [451,256,483], [495,233,553], [565,230,621], [632,250,687],
  [700,218,770], [785,235,827], [840,254,880], [895,276,932], [942,293,957],
  [968,259,1038], [1053,218,1093], [1105,245,1151], [1162,237,1198], [1211,230,1244],
  [1273,185,1320], [1330,210,1368,22],
];
const ceramic = [
  [50,110,118], [140,153,199], [213,188,256], [271,228,299], [311,166,366],
  [377,131,439], [454,175,529], [543,193,586], [598,219,648], [664,256,706],
];
const journals = [
  [53,209,123], [146,233,209], [232,280,285], [303,279,375], [398,336,457],
  [470,313,557], [577,366,660], [675,344,719], [731,351,768,36],
];

function makeRow(kind) {
  const parts = [];
  const light = { full: [776,164], hardbacks: [706,234], ceramic: [60,145], journals: [478,332] }[kind];
  const wood = { full: [425,88,944,125], hardbacks: [343,72,986,135],
    ceramic: [770,100,1180,397], journals: [810,101,1028,576] }[kind];
  const mm = n => n / 1000;
  const solid = (x, y, front, w, h, d, colour, patch, slope = 0) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const { position, uv } = g.attributes;
    const colors = [], tone = new THREE.Color(colour);
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      if (position.getY(i) > 0) position.setY(i, position.getY(i) + slope * (.5 - position.getZ(i) / d));
      uv.setXY(i, patch ? (patch[0] + u * (patch[2] - patch[0])) / 1420 : light[0] / 1420,
        1 - (patch ? patch[3] + v * (patch[1] - patch[3]) : light[1]) / 720);
      const shade = .77 + .23 * (position.getZ(i) / d + .5);
      colors.push(tone.r * shade, tone.g * shade, tone.b * shade);
    }
    if (slope) g.computeVertexNormals();
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    parts.push(g.translate(x, y + h / 2, front - d / 2));
  };
  // The actual boards supply the floor and ceiling. Keep a thin, darker liner
  // against the back, without the old painted shelf edges or duplicate shadows.
  solid(0, 0, -.132, .709, .359, .002, kind === "hardbacks" ? 0xfff5eb : 0xbb9982, wood);

  function volume(w, h, depth, patch, flat = false) {
    const [left, top, right, bottom, shift = 0] = patch;
    const g = new THREE.BoxGeometry(w, h, depth, flat ? 1 : 6, flat ? 6 : 1);
    const { position, normal, uv } = g.attributes;
    const colors = [];
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      const spine = normal.getZ(i) > .5;
      const pages = (flat ? normal.getX(i) : normal.getY(i)) !== 0;
      const across = flat ? position.getY(i) / h : position.getX(i) / w;
      // A narrow cloth board on either side of a warm, slightly darker page block.
      const edge = Math.abs(across) > .4;
      const board = Math.min(.0018 / (flat ? h : w), .11);
      const offset = Math.abs(across) < .1 ? 0 : Math.abs(across) < .25 ? .36 : edge ? .5 : .5 - board;
      const t = Math.sign(across) * offset;
      if (flat) position.setY(i, t * h); else position.setX(i, t * w);
      const crown = Math.min(.0032, (flat ? h : w) * .14);
      if (position.getZ(i) > 0) position.setZ(i, depth / 2 + crown * (1 - 4 * t * t));
      // Sample the unprinted cloth at the head of each volume for its sides.
      const sx = spine ? (flat ? u : t + .5) : .12 + u * .72;
      const sy = spine ? (flat ? t + .5 : v) : .84 + v * .13;
      const px = left + sx * (right - left) + shift * (1 - sy);
      const x = pages ? light[0] + u * 18 : px;
      const y = pages ? light[1] + v * 23 : bottom + (top - bottom) * sy;
      uv.setXY(i, x / 1420, 1 - y / 720);
      const cover = spine ? 1 - 1.5 * t * t : .82;
      const lightAtEdge = pages ? (edge ? .16 : .77) : cover;
      const shade = lightAtEdge * (.6 + .4 * (position.getZ(i) / depth + .5)) *
        (.73 + .27 * (position.getY(i) / h + .5));
      colors.push(shade, shade, shade);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }

  const specs = { full, hardbacks, ceramic, journals }[kind];
  const baseline = { full: 622, hardbacks: 646, ceramic: 617, journals: 632 }[kind];
  let edge = -.344;
  const heights = [];
  const lean = kind === "hardbacks" ? .05 : .105;
  specs.forEach(([left, top, right, shift], i) => {
    const w = mm((right - left + 8) / 2);
    const h = mm((baseline - top) / 2);
    const depth = .142 + h * .23 + .012 * Math.sin(i * 5);
    const g = volume(w, h, depth, [left, top, right, baseline, shift]);
    if (shift) g.rotateZ(lean);
    // Rest a tilted volume on its lowest corner and lean it against the previous one.
    g.computeBoundingBox();
    const b = g.boundingBox;
    // A second tilted book shares the first one’s slope. Its left edge meets
    // the previous right edge along the face, not just in the projected box.
    const x = specs[i - 1]?.[3] ? edge - h * Math.sin(lean) : edge;
    g.translate(x - b.min.x, -b.min.y, .087 - depth / 2 + .012 * Math.cos(i * 2));
    parts.push(g);
    heights.push(g.boundingBox.max.y);
    edge = shift ? x + h * Math.sin(lean) + w / Math.cos(lean) : g.boundingBox.max.x + (specs[i + 1]?.[3] ? 0 : .001);
  });
  if (kind === "hardbacks") {
    // The illustrated folio rests across the matching bindings.
    const h = .032, bottom = Math.max(...heights.slice(4, 17));
    parts.push(volume(.34, h, .222, [342,154,1010,210], true).translate(-.021, bottom + h / 2, -.012));
  }
  if (kind === "ceramic") {
    let y = 0;
    for (const [i, rect] of [[726,553,1129,614], [732,492,1119,544], [744,432,1106,482]].entries()) {
      const h = (rect[3] - rect[1]) / 2000;
      parts.push(volume(.205 - i * .009, h, .16, rect, true).translate(.106 - i * .002, y + h / 2, -.005 + i * .004));
      y += h;
    }
    // A hollow rolled lip, a small foot and two unequal lobes. Sample the
    // unshadowed section of the original speckled glaze around the whole profile.
    const profile = [[0,0],[24,0],[27,2],[28,4],[34,6],[42,14],[46,25],[46,34],[43,44],[37,51],
      [31,55],[30,58],[32,61],[39,66],[42,73],[43,81],[41,90],[36,97],[26,102],[19,105],[16,110],
      [16,121],[18,128],[19,130],[18,132],[15,132],[14,130],[13,111],[10,100],[0,97]];
    const vessel = new THREE.LatheGeometry(profile.map(([r,h]) => new THREE.Vector2(mm(r), mm(h))), 28);
    const { position, uv } = vessel.attributes, colors = [];
    for (let i = 0; i < position.count; i++) {
      const v = i % profile.length, y = position.getY(i);
      const value = v >= 26 ? .23 : v < 4 ? .52 : .92 - .22 * Math.exp(-(((y - .058) / .009) ** 2));
      colors.push(value, value, value);
      uv.setXY(i, (1224 + 37 * Math.sin(uv.getX(i) * Math.PI * 4)) / 1420, 1 - (580 - y * 458) / 720);
    }
    vessel.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    parts.push(vessel.translate(.277, 0, .007));
  }
  if (kind === "journals") {
    // Folded magazine files: a sloped pair of cheeks around a lower front,
    // with the journals supported by the bottom rather than the painted back.
    for (const [x, colour, left] of [[.217, 0xc0a891, 1103], [.306, 0xb45e3b, 1254]]) {
      solid(x, 0, .092, .078, .004, .205, colour);
      const panel = left === 1103 ? [1095,426,1207,630] : [1245,426,1366,630];
      solid(x, .004, .092, .078, .11, .004, 0xffffff, panel);
      // Recess a small index slip between the folded brass edges.
      solid(x, .053, .093, .05, .026, .001, 0x72513a);
      solid(x, .054, .094, .048, .024, .001, 0xe0b074);
      solid(x, .057, .0944, .042, .018, .0004, 0xfff7e7);
      for (const sign of [-1, 1]) solid(x + sign * .037, .004, .088, .004, .11, .201, colour, null, .159);
      solid(x, .004, -.109, .07, .266, .004, colour);
      for (let i = 0; i < 3; i++) {
        const h = .23 + (i === 1 ? .016 : .004 * i);
        parts.push(volume(.021, h, .177, [left + 23 * i, 165, left + 23 * i + 20, 361])
          .translate(x + (i - 1) * .022, .004 + h / 2, -.016 + i * .003));
      }
    }
  }
  const geometry = mergeGeometries(parts, false);
  geometry.computeBoundingBox();
  geometry.userData.style = kind;
  return geometry;
}

// Swaps share both geometry and material. Repeated layouts never rebuild the books.
export function addShelfRows(shelf, levels, art) {
  const files = { full: "c1-full", hardbacks: "c3-hardback", ceramic: "c2-seven-tenths", journals: "c4-sparse" };
  const layouts = { mixed: ["full","hardbacks","ceramic","journals"], airy: ["journals","ceramic","journals","ceramic"], library: ["full","hardbacks","full","hardbacks"] };
  const styles = {};
  for (const [key, file] of Object.entries(files)) {
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, color: 0xcfc4b0 });
    styles[key] = { geometry: makeRow(key), material };
    art(`room02-${file}-bookshelf-v1.webp`, { apply: texture => {
      material.color.set(0xffffff); material.map = texture; material.needsUpdate = true;
    } });
  }
  const rows = layouts.mixed.map((key, i) => {
    const { geometry, material } = styles[key], mesh = new THREE.Mesh(geometry, material);
    mesh.name = "shelf-books-" + i; mesh.position.y = levels[i] + .01;
    mesh.receiveShadow = true; shelf.add(mesh);
    return mesh;
  });
  return layout => rows.forEach((row, i) => Object.assign(row, styles[layouts[layout][i]]));
}
