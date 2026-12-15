// Room 02 • Brooklyn Windowsill. The chair uses local millimetres until the final sweep.
import * as T from "../vendor/three.module.min.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";
function seeded(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}
const mm = x => +(1000 * x).toFixed(2);
const box = o => new T.Box3().setFromObject(o, true);

export function buildDeskChair(chair, compact) {
  const wood = [],
    cloth = [];
  const spec = Object.freeze({
    feet: [[-219, 181], [219, 181], [-219, -222], [219, -222]],
    frameBottom: 392,
    frameTop: 429,
    legIn: 15,
    seat: 480,
    postX: 194,
    postZ: y => -189 - .091 * (y - 408),
    padZ: (x, y) => -241 + .0009 * x * x - .091 * (y - 720)
  });
  const pattern = timber => {
    const c = document.createElement('canvas');
    const size = compact ? 256 : 512;
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const rng = seeded(1793);
    ctx.scale(size / 1024, size / 1024);
    ctx.fillStyle = timber ? '#815036' : '#476e70';
    ctx.fillRect(0, 0, 1024, 1024);
    if (timber) {
      for (let y = 0; y < 1024; y += compact ? 3 : 1.5) {
        ctx.beginPath();
        const tone = rng() + .16 * Math.cos(y * .06);
        ctx.strokeStyle = tone > .48 ? 'rgba(242,179,106,.123)' : 'rgba(46,13,6,.148)';
        ctx.lineWidth = .4 + rng() * 3.5;
        for (let x = 0; x <= 1024; x += 22) ctx.lineTo(x, y + 11 * Math.sin(.009 * x + y * .013) + 4 * Math.sin(y * .08 + x * .011) + rng());
        ctx.stroke();
      }
    } else {
      const grid = compact ? 256 : 512;
      ctx.save();
      ctx.scale(1024 / grid, 1024 / grid);
      for (let y = 0; y < grid; y += 4) for (let x = 0; x < grid; x += 4) {
        ctx.fillStyle = rng() > .46 ? 'rgba(248,229,175,.135)' : 'rgba(17,42,52,.16)';
        ctx.fillRect(x + 1, y, 2, 3 + rng() * 2);
        ctx.fillStyle = 'rgba(22,32,34,.18)';
        ctx.fillRect(x, y, 3, 1);
      }
      ctx.restore();
      for (let y = 0; y < 1024; y += 16) for (let x = 0; x < 1024; x += 16) {
        ctx.fillStyle = 'rgba(237,221,186,.135)';
        ctx.fillRect(x + (y % 32 ? 0 : 8), y, 5, 2);
      }
    }
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 44, 44);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    return new T.MeshStandardMaterial({
      map: tex,
      roughness: timber ? .4 : .93,
      vertexColors: true
    });
  };
  // Sweep closed sections. End caps have separate normals.
  function sweep(list, n, rows, point, uv) {
    const xyz = [],
      tex = [],
      rgb = [],
      ix = [];
    function vertex(i, j) {
      const [x, y, z, color = 1] = point(i * 2 * Math.PI / n, rows[j]);
      xyz.push(x / 1000, y / 1000, z / 1000);
      rgb.push(...(Array.isArray(color) ? color : [color, color, color]));
      const [u, v] = uv ? uv(x, y, z, i / n, j) : [.018, .982];
      tex.push(u, v);
    }
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < n; i++) {
        vertex(i, j);
        const a = j * n + i,
          b = j * n + (i + 1) % n;
        if (j) ix.push(a - n, a, b - n, b - n, a, b);
      }
    }
    for (const j of [0, rows.length - 1]) {
      const start = xyz.length / 3;
      for (let i = 0; i < n; i++) vertex(i, j);
      for (let i = 1; i < n - 1; i++) ix.push(start, start + i + (j ? 1 : 0), start + i + (j ? 0 : 1));
    }
    const g = new T.BufferGeometry();
    g.setIndex(ix);
    for (const [key, values, size] of [['position', xyz, 3], ['uv', tex, 2], ['color', rgb, 3]]) g.setAttribute(key, new T.Float32BufferAttribute(values, size));
    g.computeVertexNormals();
    list.push(g);
    return g;
  }
  const pow = (a, e) => Math.sign(a) * Math.pow(Math.abs(a), e);
  const local = (t, e) => [pow(Math.cos(t), e), pow(Math.sin(t), e)];
  const horizontal = (x, y, z) => [.5 + (x + .48 * (y - 450)) / 573, .48 + (z + .6 * (y - 450)) / 565];
  const vertical = (x, y, z) => [y / 980, .52 + .38 * Math.sin(x * .07 + z * .031)];
  const frame = sweep(wood, 36, [[spec.frameBottom, .957, .52], [395, .99, .83], [400, 1, 1], [420, 1, 1], [spec.frameTop, .985, .51]], (t, [y, s, k]) => {
    const [x, z] = local(t, .18);
    return [x * 220 * s, y, z * 201 * s - 1, k];
  }, horizontal);
  const legSides = 16;
  const legs = spec.feet.map(([fx, fz]) => {
    const fy = spec.frameBottom + spec.legIn;
    return sweep(wood, legSides, [[0, 11, .36], [3, 12, .6], [18, 12.3, 1.03], [282, 17, 1], [377, 21, .88], [fy, 21, .54]], (t, [y, d, c]) => {
      const k = y / fy;
      return [fx * (1 - k) + Math.sign(fx) * 177 * k + d * Math.cos(t), y, fz * (1 - k) + Math.sign(fz) * 156 * k + d * Math.sin(t), c];
    }, vertical);
  });
  for (const sign of [-1, 1]) {
    sweep(wood, 14, [[418, 15, .43], [439, 18, .76], [524, 16, 1], [695, 17, 1], [805, 20, 1], [839, 20, .68]], (t, [y, h, c]) => {
      const [x, z] = local(t, .64);
      return [sign * spec.postX + x * h, y, spec.postZ(y) + z * h + Math.max(0, 439 - y) * .5, c];
    }, vertical);
    // Brass joinery caps on the back face of both stiles.
    sweep(wood, 12, [[0, 5.3], [2, 6], [3, 4.6]], (t, [d, rad]) => [sign * spec.postX + rad * Math.cos(t), 752 + rad * Math.sin(t), spec.postZ(752) - 17 - d, [.93, .55, .21]]);
  }
  // Bow the crest in plan and raise the centre gently. Section plane is yz.
  const cross = Array.from({
    length: 41
  }, (_, i) => -218 + 436 * i / 40);
  sweep(wood, 16, [-229, -227, -223, ...cross, 223, 227, 229], (t, x) => {
    const [y, z] = local(t, .66),
      q = x / 229,
      h = Math.sqrt(1 - Math.pow(Math.max(0, (Math.abs(x) - 217) / 12), 2) * .97);
    return [x, 853 - 15 * q * q + y * (24 + 3 * q * q) * h, -265 + .00108 * x * x - z * 23 * h, .95 + .12 * y];
  }, (x, y, z) => [.5 + x / 520, .45 + (y - 850) / 150]);
  // A rolled seat with a low crown, a narrow biscuit welt and a flat bearing face.
  const seat = sweep(cloth, 44, [[427, .914, .45], [429, .95, .56], [435, .984, .8], [445, .998, .88], [456, 1, .94], [462, .997, .78], [463, .997, 1.1], [464, 1.003, 2.18], [466, 1.003, 2.18], [467, .992, .85], [471, .974, 1], [476, .925, 1], [479, .79, 1], [spec.seat, .56, 1], [477, .27, .96]], (t, [y, s, k]) => {
    const [x, z] = local(t, .32);
    return [x * s * 229, y, 24 + z * s * 190, k * (1 - .22 * (z < 0 ? z ** 8 : 0))];
  }, horizontal);
  // The visible outside face is curved, padded and piped, with space beneath the rail.
  sweep(cloth, 44, [[-22, .34, .93], [-20, .73, 1], [-17, .896, .97], [-13, .973, .89], [-11, .992, .65], [-10, 1.004, 2.2], [-7, 1.004, 2.2], [-6, .998, .83], [0, 1, 1], [10, .987, 1], [16, .93, 1], [22, .75, 1], [24, .45, 1]], (t, [depth, s, k]) => {
    const [u, v] = local(t, .31),
      x = u * 183 * s,
      y = 724 - v * s * 80 - 12 * (x / 183) ** 2;
    return [x, y, spec.padZ(x, y) + depth, k * (1 - .38 * u ** 8)];
  }, (x, y, z) => [.5 + (x + .51 * (z + 229)) / 480, .5 + (y - 720 + .76 * (z + 229)) / 420]);
  const make = (list, mat, name) => {
    const m = new T.Mesh(mergeGeometries(list, false), mat);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    chair.add(m);
    return m;
  };
  const frameMesh = make(wood, pattern(true), 'walnut-frame');
  const fabric = make(cloth, pattern(false), 'woven-upholstery');
  // Capture the seat alone before merging its bounds with the back pad.
  seat.computeBoundingBox();
  const seatHeight = seat.boundingBox.max.y;
  const frameIndices = frame.index.count,
    frameVertices = frame.attributes.position.count;
  const legVertices = legs[0].attributes.position.count;
  for (const geo of [...wood, ...cloth]) geo.dispose();
  // QA only. Read the merged vertices and raycast just the frame, excluding the legs.
  function measure(floor) {
    chair.updateWorldMatrix(true, true);
    const g = frameMesh.geometry,
      pts = g.attributes.position;
    const surface = new T.BufferGeometry();
    surface.setAttribute('position', pts);
    surface.setIndex(g.index);
    surface.setDrawRange(0, frameIndices);
    const host = new T.Mesh(surface, frameMesh.material);
    host.matrixWorld.copy(frameMesh.matrixWorld);
    const ray = new T.Raycaster();
    const legs = spec.feet.map((_, index) => {
      const end = frameVertices + (index + 1) * legVertices;
      const check = (start, object, dy) => {
        const ring = Array.from({
          length: legSides
        }, (_, i) => frameMesh.localToWorld(new T.Vector3().fromBufferAttribute(pts, start + i)));
        const centre = ring.reduce((a, b) => a.add(b), new T.Vector3()).multiplyScalar(1 / legSides);
        const gaps = [centre, ...ring, ...ring.map(v => v.clone().lerp(centre, .5))].map(v => {
          ray.set(new T.Vector3(v.x, v.y - dy * .05, v.z), new T.Vector3(0, dy, 0));
          const hit = ray.intersectObject(object, false)[0];
          return hit ? mm(v.y - hit.point.y) : NaN;
        });
        return [Math.min(...gaps), Math.max(...gaps)];
      };
      return {
        soleMm: check(end - 2 * legSides, floor, -1),
        embedMm: check(end - legSides, host, 1)
      };
    });
    // A geometry bounding box includes the crest even with a restricted draw range.
    const centre = frameMesh.localToWorld(new T.Vector3(0, .5, 0));
    ray.set(centre, new T.Vector3(0, -1, 0));
    const frameTop = ray.intersectObject(host, false)[0]?.point.y;
    surface.dispose();
    return {
      legs,
      seatMm: mm(seatHeight),
      seatEmbedMm: mm(frameTop - box(fabric).min.y)
    };
  }
  return {
    seatHeight,
    measure
  };
}

export function evaMaterials(soleGeo, compact, texture) {
  const rnd = seeded(39096),
    tau = 2 * Math.PI;
  const foam = texture(compact ? 128 : 256, compact ? 256 : 512, (ctx, w, h) => {
    ctx.fillStyle = '#f9f8f4';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) {
      const cx = x + (y % 12 ? 4 : 0),
        cy = y + 1;
      ctx.fillStyle = 'rgba(91,78,64,.135)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 1.5, 1.2, -.48, 0, tau);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.87)';
      ctx.fillRect(cx - 1, cy + 1, 3, 1.1);
    }
    for (let i = 0; i < w * h / 10; i++) {
      ctx.fillStyle = rnd() > .3 ? 'rgba(112,100,97,.072)' : 'rgba(89,77,76,.13)';
      ctx.fillRect(w * rnd(), h * rnd(), .6 + 1.3 * rnd(), 1.3);
    }
    for (const [x, z] of [[0, .085], [-.045, -.015], [.045, -.015]]) {
      const u = w * (.5 + x / .15),
        v = h * (.5 + z / .30);
      const shade = ctx.createRadialGradient(u, v, w * .02, u, v, w * .11);
      shade.addColorStop(0, 'rgba(55,41,24,.42)');
      shade.addColorStop(1, 'rgba(61,44,33,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(u - 58, v - 58, 116, 116);
    }
  });
  const pores = texture(128, 128, (c, w, h) => {
    c.fillStyle = '#888';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3800; i++) {
      c.fillStyle = rnd() > .5 ? '#777' : '#9d9d9d';
      c.fillRect(rnd() * w, rnd() * h, 1.2, 1.4);
    }
  }, {
    srgb: false
  });
  const rubber = new T.MeshStandardMaterial({
    color: '#e1dccf',
    map: foam,
    bumpMap: pores,
    bumpScale: .18,
    roughness: .98
  });
  const blue = new T.MeshStandardMaterial({
    color: '#4563a2',
    roughness: .91,
    bumpMap: pores,
    bumpScale: .095
  });
  const pos = soleGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) soleGeo.attributes.uv.setXY(i, .5 + pos.getX(i) / .15, .5 - pos.getY(i) / .30);

  // Soften the faceted bevel normals without changing the rubber's footprint.
  const normals = soleGeo.attributes.normal,
    sums = new Map(),
    keys = [];
  for (let i = 0; i < pos.count; i++) {
    const k = new T.Vector3().fromBufferAttribute(pos, i).toArray().map(n => Math.round(n * 100000)).join(',');
    keys.push(k);
    if (!sums.has(k)) sums.set(k, new T.Vector3());
    sums.get(k).add(new T.Vector3().fromBufferAttribute(normals, i));
  }
  keys.forEach((k, i) => {
    const n = sums.get(k).normalize();
    normals.setXYZ(i, n.x, n.y, n.z);
  });
  return {
    rubber,
    blue
  };
}

// Sole outline from the same curve as the foam. Fade four narrow rings into
// the existing contact mesh, sampling its opaque centre for vertex alpha.

export function soleShadow(shoe, shape, color) {
  const outline = shape.getPoints(10);
  if (outline[0].equals(outline.at(-1))) outline.pop();
  const positions = [],
    uv = [],
    rgba = [],
    indices = [],
    n = outline.length;
  shoe.updateMatrix();
  const add = (x, z, opacity) => {
    const point = new T.Vector3(x, .0007, z).applyMatrix4(shoe.matrix).applyMatrix4(shoe.parent.matrix);
    positions.push(...point.toArray());
    uv.push(.5, .5);
    rgba.push(color.r, color.g, color.b, opacity);
  };
  add(0, 0, .65);
  const reverse = shoe.scale.x < 0;
  const face = (a, b, c) => indices.push(a, reverse ? b : c, reverse ? c : b);
  for (const [offset, alpha] of [[0, .65], [.006, .44], [.016, .15], [.033, 0]]) {
    const base = positions.length / 3;
    outline.forEach((v, i) => {
      add(v.x * (1 + offset / .054), v.y * (1 + offset / .135), alpha);
      const a = base + i,
        b = base + (i + 1) % n;
      if (base === 1) face(0, a, b);else {
        face(a - n, a, b);
        face(a - n, b, b - n);
      }
    });
  }
  const g = new T.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(rgba, 4));
  g.computeVertexNormals();
  return g;
}

export function fitSoles(pair, floor) {
  pair.updateWorldMatrix(true, true);
  const ray = new T.Raycaster();
  return pair.children.map(shoe => {
    const sole = shoe.children[0],
      pts = sole.geometry.attributes.position,
      low = box(sole).min.y;
    const gaps = [];
    for (let i = 0; i < pts.count; i++) {
      const v = sole.localToWorld(new T.Vector3().fromBufferAttribute(pts, i));
      if (v.y > low + .00005) continue;
      ray.set(new T.Vector3(v.x, v.y + .05, v.z), new T.Vector3(0, -1, 0));
      const h = ray.intersectObject(floor, false)[0];
      gaps.push(h ? mm(v.y - h.point.y) : NaN);
    }
    return {
      samples: gaps.length,
      minMm: Math.min(...gaps),
      maxMm: Math.max(...gaps)
    };
  });
}

export function linenFinish(material, compact, texture) {
  const rnd = seeded(2197);
  const flax = texture(compact ? 512 : 1024, compact ? 336 : 672, (c, w, h) => {
    c.fillStyle = '#fbf7ef';
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 2; k++) {
      c.save();
      if (k) c.transform(0, 1, 1, 0, 0, 0);
      for (let i = 0; i < (k ? h : w); i += 4) {
        const len = k ? w : h;
        c.fillStyle = 'rgba(110,81,54,' + (.085 + .135 * rnd()) + ')';
        c.fillRect(i, 0, 1.6, len);
        c.fillStyle = 'rgba(255,255,255,.7)';
        c.fillRect(i + 2, 0, .85, len);
        for (let j = 0; j < 8; j++) {
          c.fillStyle = rnd() > .43 ? 'rgba(75,50,34,.13)' : 'rgba(255,255,248,.8)';
          c.fillRect(i + rnd(), len * rnd(), 1 + rnd(), 2 + rnd() * 32);
        }
      }
      c.restore();
    }
    // A shadowed channel, then backstitch parallel to the original integral piping.
    c.scale(w / 2048, h / 1344);
    for (const [d, width, color, dashes] of [[18, 8, 'rgba(108,74,41,.20)', []], [18, 3.2, '#a7896b', [10, 6]], [19.5, 2.2, '#fff4db', [9, 7]]]) {
      c.beginPath();
      c.roundRect(d, d, 2048 - 2 * d, 1344 - 2 * d, 20);
      c.lineWidth = width;
      c.strokeStyle = color;
      c.setLineDash(dashes);
      c.stroke();
    }
  });
  material.map = flax;
  material.sheen = .24;
  material.roughness = .94;
  material.bumpScale = .38;
  const twist = texture(512, 24, (c, w, h) => {
    c.fillStyle = '#c4a688';
    c.fillRect(0, 0, w, h);
    for (let i = -16; i < w + 16; i += 6) {
      c.strokeStyle = '#ad8c6d';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + 12, h);
      c.stroke();
    }
  });
  return new T.MeshStandardMaterial({
    map: twist,
    roughness: .96
  });
}

// The cup handle shifts the bounds of the whole model. Anchor to the liquid itself.

export function bedsideWisp(mug, phase) {
  let surface;
  mug.traverse(m => {
    if (m.material?.name === 'Dark coffee surface') surface = m;
  });
  if (!surface) return null;
  mug.updateWorldMatrix(true, true);
  const coffee = box(surface),
    origin = coffee.getCenter(new T.Vector3());
  origin.y = coffee.max.y;
  // A translucent density field, not additive sprites. Time enters only via whole turns.
  const steam = new T.Mesh(new T.PlaneGeometry(.145, .193).translate(0, .0965, 0), new T.ShaderMaterial({
    uniforms: {
      phase
    },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float phase; varying vec2 st;
      float veil(float x,float w){return exp(-x*x/(w*w));}
      void main(){
        float a=6.28318530718*phase, h=st.y, x=st.x-.5;
        float lift=10.*h-3.*a;
        float drift=.075*sin(6.1*h-2.*a)+.071*sin(lift+2.75)+.018*sin(16.*h-5.*a);
        float spine=drift*(.38+1.25*h)-.082*h+.017;
        float width=.021+.032*h+.012*(.5+.5*sin(lift+.6));
        float wave=.74+.19*sin(13.*h-4.*a)+.07*sin(24.*h-7.*a);
        float core=veil(x-spine,width)*wave;
        float curl=veil(x-spine-.077*sin(7.*h-2.*a+1.)*(.35+h),width*1.24);
        float mist=veil(x-spine,width*2.85);
        float fade=smoothstep(0.,.12,h)*(1.-smoothstep(.28,.975,h));
        float alpha=fade*(.437*core+.221*curl+.11*mist);
        gl_FragColor=vec4(.99,.962,.895,alpha);
      }`
  }));
  steam.name = 'single-coffee-wisp';
  steam.material.forceSinglePass = true;
  steam.renderOrder = 5;
  steam.scale.set(1.35, 1.31, 1);
  steam.position.copy(origin);
  steam.raycast = () => {};
  return steam;
}
