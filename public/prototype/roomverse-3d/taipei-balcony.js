// A full-height window onto a shallow Taipei balcony (Paul 2027-01-01: make the living room calmer, more generous and unmistakably Taipei).
// The balcony has weathered red quarry tiles, a stone-capped kerb, grounded Taiwanese plum-blossom ironwork (鐵窗花) with a wide top handrail,
// and three varied terracotta planters on saucers with dark soil, pebbles, hibiscus-style blossoms, arching tropical blades and a mini rosette.
import * as THREE from "./vendor/three.module.min.js";
import { mergeGeometries } from "./vendor/BufferGeometryUtils.js";

function paintGeo(geometry, colorOrFn) {
  const pos = geometry.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    if (typeof colorOrFn === "function") colorOrFn(c, pos.getX(i), pos.getY(i), pos.getZ(i), i);
    else c.set(colorOrFn);
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

export function createBalcony({ win, back, canvasTex, compact }) {
  const group = new THREE.Group(); group.name = "taipei-balcony";
  const w = win.x1 - win.x0, wx = (win.x0 + win.x1) / 2, DEPTH = .42, WIDE = w + .9, z = back - DEPTH;
  const put = (geo, mat, name, cast = true) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };

  // Wall opening reveal
  const T = .14, reveal = [
    new THREE.BoxGeometry(.02, win.y1 - win.y0, T).translate(win.x0 - .01, (win.y0 + win.y1) / 2, back - T / 2),
    new THREE.BoxGeometry(.02, win.y1 - win.y0, T).translate(win.x1 + .01, (win.y0 + win.y1) / 2, back - T / 2),
    new THREE.BoxGeometry(w + .04, .02, T).translate(wx, win.y1 + .01, back - T / 2),
  ];
  put(mergeGeometries(reveal), new THREE.MeshStandardMaterial({ color: "#efe8dc", roughness: .9 }), "balcony-reveal");

  // Weathered red quarry-tile balcony floor with subtle kiln variation and recessed warm-grey grout lines
  const tile = canvasTex(512, 512, (g) => {
    g.fillStyle = "#b5a694"; g.fillRect(0, 0, 512, 512);
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      const tx = x * 256 + 7, ty = y * 256 + 7, tw = 242;
      const hue = 12 + r() * 6, sat = 36 + r() * 10, lit = 38 + r() * 7;
      const grad = g.createLinearGradient(tx, ty, tx + tw, ty + tw);
      grad.addColorStop(0, `hsl(${hue} ${sat}% ${lit + 3}%)`);
      grad.addColorStop(1, `hsl(${hue + 2} ${sat - 3}% ${lit - 4}%)`);
      g.fillStyle = grad; g.fillRect(tx, ty, tw, tw);
      g.strokeStyle = "rgba(74, 34, 22, 0.16)"; g.lineWidth = 3; g.strokeRect(tx + 1.5, ty + 1.5, tw - 3, tw - 3);
      for (let k = 0; k < 28; k++) {
        g.fillStyle = r() > .5 ? "rgba(255,214,185,.07)" : "rgba(65,28,16,.08)";
        g.beginPath(); g.arc(tx + 12 + r() * (tw - 24), ty + 12 + r() * (tw - 24), 4 + r() * 18, 0, Math.PI * 2); g.fill();
      }
    }
  });
  tile.repeat.set(WIDE / .2, DEPTH / .2);
  put(new THREE.PlaneGeometry(WIDE, DEPTH).rotateX(-Math.PI / 2).translate(wx, .015, back - DEPTH / 2), new THREE.MeshStandardMaterial({ map: tile, roughness: .72 }), "balcony-floor", false);

  // Balcony parapet kerb with weathered concrete wall + slightly overhanging stone coping sill
  const kerbParts = [
    paintGeo(new THREE.BoxGeometry(WIDE, .128, .052).translate(wx, -.004, z - .01), "#bfb7a8"),
    paintGeo(new THREE.BoxGeometry(WIDE + .02, .020, .070).translate(wx, .066, z - .01), "#dcd5c8"),
  ];
  put(mergeGeometries(kerbParts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 }), "balcony-kerb", false);

  // Grounded Taipei 鐵窗花 balustrade: molded flat handrail, structural posts anchored to the kerb cap, non-floating frieze rings, and refined plum-blossom bays
  const iron = [], R = .0060, seg = compact ? 10 : 16, TOP = 1.02, LOW = .135, KERB_TOP = .070, bays = Math.round(WIDE / .145), bay = WIDE / bays;
  const IRON_FILL = "#d7dbd0", IRON_FRAME = "#bfc7b6", IRON_BRASS = "#ceb378";
  const addIron = (geo, col = IRON_FILL) => iron.push(paintGeo(geo, col));
  const bar = (x0, y0, x1, y1, r = R, col = IRON_FILL) => {
    const d = Math.hypot(x1 - x0, y1 - y0);
    addIron(new THREE.CylinderGeometry(r, r, d, 6, 1, true).rotateZ(-Math.atan2(x1 - x0, y1 - y0)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0), col);
  };
  const ring = (x, y, r, arc = Math.PI * 2, from = 0, tube = R * .84, col = IRON_FILL) => {
    addIron(new THREE.TorusGeometry(r, tube, 5, Math.max(6, Math.round(seg * arc / 6.28)), arc).rotateZ(from).translate(x, y, 0), col);
  };
  const X0 = -WIDE / 2;
  // Molded flat handrail cap + under-lip + upper & lower horizontal rails
  addIron(new THREE.BoxGeometry(WIDE + .02, .018, .036).translate(0, TOP + .006, 0), IRON_FRAME);
  addIron(new THREE.BoxGeometry(WIDE + .01, .009, .022).translate(0, TOP - .006, 0), IRON_FRAME);
  bar(X0, LOW, -X0, LOW, .010, IRON_FRAME);
  bar(X0, .86, -X0, .86, .009, IRON_FRAME);

  for (let i = 0; i <= bays; i++) {
    const px = X0 + i * bay;
    const isEnd = i === 0 || i === bays, isMajor = isEnd || i % 2 === 0;
    const postR = isEnd ? .012 : isMajor ? .0084 : R;
    const baseY = isMajor ? KERB_TOP - .002 : LOW;
    bar(px, baseY, px, TOP, postR, isMajor ? IRON_FRAME : IRON_FILL);
    if (isMajor) {
      // Base flange collar seated cleanly onto the stone coping + small top collar under handrail
      addIron(new THREE.CylinderGeometry(postR * 1.45, postR * 1.7, .014, 10).translate(px, KERB_TOP + .007, 0), IRON_FRAME);
      addIron(new THREE.CylinderGeometry(postR * 1.35, postR * 1.35, .012, 10).translate(px, LOW, 0), IRON_FRAME);
      addIron(new THREE.CylinderGeometry(postR * 1.35, postR * 1.35, .012, 10).translate(px, .86, 0), IRON_FRAME);
    }
  }
  for (let i = 0; i < bays; i++) {
    const x = X0 + (i + .5) * bay;
    // Top frieze ring cleanly locked between y=.86 and TOP=1.02 with upper/lower connecting stems (zero floating air gaps)
    ring(x, .94, .037, Math.PI * 2, 0, R * .82, IRON_FILL);
    bar(x, .86, x, .904, R * .85, IRON_FILL);
    bar(x, .976, x, TOP - .002, R * .85, IRON_FILL);
    if (i % 2) {
      // Clean vertical spindle with a slim center tie ring matching the plum-blossom row
      bar(x, LOW, x, .86, R, IRON_FILL);
      ring(x, .50, .018, Math.PI * 2, 0, R * .75, IRON_FRAME);
      continue;
    }
    // 5-petal plum blossom (梅花) with warm brass bud center & double scroll filigree anchored to rails and side posts
    for (let p = 0; p < 5; p++) {
      const a = Math.PI / 2 + p * Math.PI * .4;
      ring(x + Math.cos(a) * .031, .5 + Math.sin(a) * .031, .025, Math.PI * 1.34, a - Math.PI * .67, R * .84, IRON_FILL);
    }
    ring(x, .5, .012, Math.PI * 2, 0, R * .82, IRON_FILL);
    addIron(new THREE.SphereGeometry(.0055, 8, 6).scale(1, 1, .65).translate(x, .5, 0), IRON_BRASS);
    for (const s of [-1, 1]) {
      ring(x - .031, .5 + s * .136, .031, Math.PI * 1.5, s > 0 ? -Math.PI / 2 : -Math.PI, R * .8, IRON_FILL);
      ring(x + .031, .5 + s * .136, .031, Math.PI * 1.5, s > 0 ? 0 : Math.PI / 2, R * .8, IRON_FILL);
      // Outer lower/upper scroll loops tying the blossom stem toward the bay edges
      ring(x - .036, .5 + s * .285, .024, Math.PI * 1.35, s > 0 ? Math.PI * .15 : Math.PI * .5, R * .72, IRON_FILL);
      ring(x + .036, .5 + s * .285, .024, Math.PI * 1.35, s > 0 ? -Math.PI * .5 : -Math.PI * .85, R * .72, IRON_FILL);
      bar(x, .5 + s * .062, x, .5 + s * .36, R, IRON_FILL);
    }
  }
  const ironMesh = put(mergeGeometries(iron).translate(wx, 0, z), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .28 }), "balcony-ironwork");
  ironMesh.geometry.computeVertexNormals();

  // Three varied terracotta planters on matching saucers (left hibiscus-like flowering shrub, right tall architectural foliage, and a mini succulent pot)
  const leaves = [], pots = [];
  let seed = 41; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const paintPot = (geo, baseHex, rimHex) => paintGeo(geo, (c, x, y) => {
    const k = Math.min(1, Math.max(0, (y - .015) / .24));
    c.set(baseHex).lerp(new THREE.Color(rimHex), k * .55);
  });
  const addSaucer = (px, pz, r = .128) => {
    const sg = new THREE.LatheGeometry([
      [0, .014], [r * .84, .014], [r * .98, .022], [r, .036], [r * .93, .036], [r * .84, .022], [0, .021],
    ].map((p) => new THREE.Vector2(...p)), 24).translate(px, 0, pz);
    pots.push(paintGeo(sg, "#8e442c"));
  };
  const addSoilAndPebbles = (px, pz, soilY, rSoil, pebbleCount) => {
    const soil = new THREE.CylinderGeometry(rSoil, rSoil * .96, .012, 20).translate(px, soilY - .005, pz);
    pots.push(paintGeo(soil, "#3b291e"));
    const stoneHex = ["#c7baa6", "#968776", "#b0a08d", "#7d7164"];
    for (let i = 0; i < pebbleCount; i++) {
      const ang = (i / pebbleCount) * Math.PI * 2 + rnd() * .5, rad = rSoil * (.26 + rnd() * .56);
      const pr = .008 + rnd() * .006;
      const peb = new THREE.SphereGeometry(pr, 7, 5).scale(1.15, .58, .92).rotateY(rnd() * 6.28).translate(px + Math.cos(ang) * rad, soilY + pr * .28, pz + Math.sin(ang) * rad);
      pots.push(paintGeo(peb, stoneHex[i % stoneHex.length]));
    }
  };

  // Foliage builder: curved V-ribbed leaves keeping vertex indices intact
  const addLeaf = (x, y, zz, len, wide, yaw, pitch, colHsl, curl = .42, roll = 0) => {
    const g = new THREE.PlaneGeometry(wide, len, 2, 4).translate(0, len / 2, 0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / (wide * .5 + 1e-6), t = p.getY(i) / len;
      const taper = Math.sin(Math.PI * (.10 + t * .88));
      p.setX(i, p.getX(i) * taper);
      p.setZ(i, t * t * len * curl + Math.abs(u) * wide * .14);
    }
    g.rotateZ(roll).rotateX(pitch).rotateY(yaw).translate(x, y, zz);
    const base = new THREE.Color().setHSL(...colHsl);
    paintGeo(g, (c, lx, ly) => {
      const shade = .82 + .34 * Math.min(1, Math.max(0, (ly - y) / Math.max(.05, len)));
      c.copy(base).multiplyScalar(shade);
    });
    leaves.push(g);
  };
  const addStem = (x0, y0, z0, x1, y1, z1, r = .0024, col = "#546e3c") => {
    const g = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x0, y0, z0),
      new THREE.Vector3(x0 * .65 + x1 * .35, (y0 + y1) * .56, z0 * .65 + z1 * .35),
      new THREE.Vector3(x1, y1, z1),
    ), 5, r, 5);
    leaves.push(paintGeo(g, col));
  };

  // 1) Left hero planter: classic tapered terracotta pot + saucer + broad leafy flowering hibiscus/shrub
  {
    const px = win.x0 + .38, pz = back - .245;
    addSaucer(px, pz, .132);
    const pot = new THREE.LatheGeometry([
      [0, .020], [.084, .020], [.108, .195], [.122, .202], [.122, .232], [.118, .236], [.100, .236], [.095, .206], [0, .206],
    ].map((p) => new THREE.Vector2(...p)), 24).translate(px, 0, pz);
    pots.push(paintPot(pot, "#9f4d34", "#c87b5e"));
    addSoilAndPebbles(px, pz, .212, .094, 8);
    // Broad lush shrub leaves in varied greens
    for (let i = 0; i < 36; i++) {
      const a = rnd() * 6.283, rad = rnd() * .055;
      addLeaf(px + Math.cos(a) * rad, .21 + rnd() * .09, pz + Math.sin(a) * rad * .85,
        .12 + rnd() * .11, .048 + rnd() * .022, a + (rnd() - .5) * .6, .28 + rnd() * .78,
        [(102 + rnd() * 24) / 360, .40 + rnd() * .14, .21 + rnd() * .12], .34, (rnd() - .5) * .25);
    }
    // 8 sculpted 5-petal coral/terracotta blossoms with warm golden-amber stamens on woody stems
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + rnd() * .45, rad = .045 + rnd() * .11;
      const bx = px + Math.cos(a) * rad, bz = pz + Math.sin(a) * rad * .82, by = .27 + rnd() * .14;
      addStem(px + Math.cos(a) * .028, .206, pz + Math.sin(a) * .028, bx, by, bz, .0024, "#586b3e");
      const petalH = (4 + rnd() * 10) / 360, petalL = .46 + rnd() * .12;
      for (let k = 0; k < 5; k++) {
        addLeaf(bx, by, bz, .036, .028, a + k * (Math.PI * 2 / 5), .88 + rnd() * .18, [petalH, .64, petalL], .22);
      }
      leaves.push(paintGeo(new THREE.SphereGeometry(.0055, 6, 5).translate(bx, by + .005, bz), "#eab24c"));
    }
  }

  // 2) Right tall architectural planter: fluted stoneware-terracotta cylinder pot + saucer + arching dracaena blades
  {
    const px = win.x1 - .25, pz = back - .245;
    addSaucer(px, pz, .128);
    const pot = new THREE.LatheGeometry([
      [0, .020], [.088, .020], [.098, .120], [.094, .126], [.102, .132], [.108, .220], [.104, .226], [.114, .232],
      [.118, .276], [.112, .280], [.098, .280], [.094, .250], [0, .250],
    ].map((p) => new THREE.Vector2(...p)), 24).translate(px, 0, pz);
    pots.push(paintPot(pot, "#a85b3f", "#cfa080"));
    addSoilAndPebbles(px, pz, .254, .092, 8);
    // Short woody central cane + sweeping arched tropical leaves in tiered heights up to ~0.72 m
    addStem(px, .250, pz, px - .008, .355, pz + .004, .011, "#62533f");
    for (let i = 0; i < 30; i++) {
      const tier = i < 10 ? 0 : i < 22 ? 1 : 2;
      const a = (i * 2.39996) + rnd() * .25; // golden-angle spiral so blades fan cleanly without clumping
      const baseY = .275 + tier * .045 + rnd() * .03;
      const len = tier === 0 ? .26 + rnd() * .08 : tier === 1 ? .34 + rnd() * .10 : .22 + rnd() * .07;
      const pitch = tier === 0 ? .82 + rnd() * .25 : tier === 1 ? .46 + rnd() * .22 : .16 + rnd() * .20;
      const wide = .044 + rnd() * .018;
      const hue = (104 + tier * 6 + rnd() * 14) / 360, lit = tier === 2 ? .32 + rnd() * .08 : .22 + rnd() * .09;
      addLeaf(px + Math.cos(a) * .012, baseY, pz + Math.sin(a) * .012, len, wide, a, pitch, [hue, .42, lit], .48, (rnd() - .5) * .18);
    }
  }

  // 3) Mini companion succulent terracotta pot tucked beside the right planter (keeps central floor shadow path unobstructed)
  {
    const px = win.x1 - .45, pz = back - .19;
    const miniPot = new THREE.LatheGeometry([
      [0, .014], [.040, .014], [.055, .092], [.060, .096], [.060, .106], [.052, .106], [.048, .092], [0, .092],
    ].map((p) => new THREE.Vector2(...p)), 18).translate(px, 0, pz);
    pots.push(paintPot(miniPot, "#9b4a32", "#c87a5b"));
    addSoilAndPebbles(px, pz, .093, .046, 5);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39996, ringT = i / 13;
      const pitch = .25 + ringT * .78, len = .034 + ringT * .022, wide = .024 + ringT * .008;
      addLeaf(px + Math.cos(a) * .004, .095, pz + Math.sin(a) * .004, len, wide, a, pitch, [(142 + rnd() * 18) / 360, .30, .38 + ringT * .08], .16);
    }
  }

  const potsMesh = put(mergeGeometries(pots), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }), "balcony-pots");
  potsMesh.geometry.computeVertexNormals();
  const foliage = mergeGeometries(leaves); foliage.computeVertexNormals();
  put(foliage, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .74, side: THREE.DoubleSide }), "balcony-plants");
  return group;
}
