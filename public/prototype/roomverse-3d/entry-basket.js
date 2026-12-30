import * as THREE from "./vendor/three.module.min.js";
import { mergeGeometries } from "./vendor/BufferGeometryUtils.js";

// All fabrics, cane and printed paper share one small, locally drawn swatch sheet.
function swatches(canvasTex) {
  return canvasTex(512, 512, (ctx) => {
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "#75502f"; ctx.fillRect(0, 0, 512, 256);
    for (let row = 0; row < 32; row++) {
      const y = row * 8;
      const reed = ctx.createLinearGradient(0, y, 0, y + 8);
      reed.addColorStop(0, "#a87344"); reed.addColorStop(.29, "#e3bc80"); reed.addColorStop(1, "#aa7745");
      ctx.fillStyle = reed; ctx.fillRect(0, y, 512, 7);
      for (let x = (row % 2) * 8; x < 512; x += 16) {
        ctx.fillStyle = "#5e361f57"; ctx.fillRect(x, y, 8, 7);
        ctx.fillStyle = "#f5cd88a0"; ctx.fillRect(x + 1, y, 4, 7);
      }
    }
    ctx.fillStyle = "#b95a3a"; ctx.fillRect(0, 256, 256, 256);
    for (let i = 0; i < 256; i++) {
      ctx.fillStyle = i % 48 < 6 ? "#ffe9bd97" : i % 48 < 9 ? "#562b2675" : i % 2 ? "#ffdc9a18" : "#51292918";
      ctx.fillRect(i, 256, 1, 256); ctx.fillRect(0, 256 + i, 256, 1);
    }
    for (const y of [264, 492]) {
      ctx.fillStyle = "#f4d8b3"; ctx.fillRect(0, y, 256, 10);
    }
    // Wraparound graphic covers, leaving the paper edges unprinted.
    for (const i of [0, 1]) {
      const x = 256 + 128 * i;
      ctx.fillStyle = i ? "#366369" : "#efe1c8"; ctx.fillRect(x, 256, 128, 224);
      ctx.fillStyle = "#47220f5e"; ctx.fillRect(x + 95, 256, 2, 224);
      for (let j = 0; j < 3; j++) {
        ctx.fillStyle = ["#cb763c", "#efd394", "#213644"][j];
        ctx.fillRect(x, 269 + j * 6, 128, j ? 2 : 4);
      }
      ctx.fillStyle = i ? "#f0b362" : "#c45534";
      ctx.beginPath(); ctx.arc(x + 64, 313, 20, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = i ? "#24474d" : "#3e6467";
      ctx.beginPath(); ctx.moveTo(x, 344); ctx.lineTo(x + 80, 306); ctx.lineTo(x + 128, 338);
      ctx.lineTo(x + 128, 374); ctx.lineTo(x, 374); ctx.fill();
    }
  });
}

export function entryBasket(canvasTex) {
  const parts = [], floor = .014, rim = .158, lip = .010, top = .247;
  function add(g, hex, rect = [400, 495, 0, 0]) {
    const { uv, position } = g.attributes, color = new THREE.Color(hex);
    const rgb = new Float32Array(position.count * 3);
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      uv.setXY(i, (rect[0] + u * rect[2]) / 512, 1 - (rect[1] + (1 - v) * rect[3]) / 512);
      const y = position.getY(i);
      const light = .48 + .52 * THREE.MathUtils.smoothstep(y, 0, top);
      rgb.set([color.r * light, color.g * light, color.b * light], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    parts.push(g);
  }
  const lathe = (profile, segments) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segments);
  const basket = lathe([[0,0],[.12,0],[.127,.007],[.127,.0071],[.13,.023],[.148,.136],[.16,.232],
    [.162,top],[.15,top],[.137,.136],[.119,floor],[.11899,floor],[0,floor]], 48);
  const p = basket.attributes.position;
  for (let i = 0; i < p.count; i++) {
    if (i % 13 <= 2 || i % 13 >= 11) basket.attributes.uv.setXY(i, .5 + p.getX(i) * 2, .5 + p.getZ(i) * 3);
    else basket.attributes.uv.setY(i, p.getY(i) / top);
  }
  add(basket, 0xfff5e5, [1, 1, 510, 254]);
  for (const [r, y, thickness] of [[.129,.021,.003],[.16,.231,.003],[rim,top,lip]]) {
    add(new THREE.TorusGeometry(r, thickness, 8, 48).rotateX(Math.PI / 2).translate(0, y, 0), 0xa67346);
  }

  // A tilted roll bears on its lowest edge and the inside of the round binding.
  const radius = .030, rollGaps = [];
  for (const [i, height, tilt, turn] of [[0, .323, .21, 2.69], [1, .349, .17, .97]]) {
    const sin = Math.sin(tilt), cos = Math.cos(tilt);
    const footZ = rim - (radius + lip + (top - floor - radius * sin) * sin) / cos;
    const roll = g => g.rotateY(Math.PI / 2 - turn).rotateX(tilt)
      .translate(0, floor + radius * sin, footZ).rotateY(turn);
    const jacket = new THREE.CylinderGeometry(radius, radius, height, 32, 1, true);
    roll(jacket.translate(0, height / 2, 0)).computeBoundingBox();
    rollGaps.push((jacket.boundingBox.min.y - floor) * 1000);
    add(jacket, 0xffffff, [257 + 128 * i,257,126,222]);
    const paper = lathe([[radius,height],[.027,height+.001],[.025,height],[.023,height+.0012],
      [.020,height],[.018,height+.0008],[.015,height],[.015,height-.039]], 32);
    add(roll(paper), 0xffefce);
    add(roll(new THREE.CircleGeometry(.015, 32).rotateX(-Math.PI / 2).translate(0, height-.039, 0)), 0x523926);
  }

  // The plaid follows the circular rim, then falls down both sides under gravity.
  const path = [[.114,.035],[.122,.137],[.133,.212]];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * i / 12;
    path.push([rim - .013 * Math.cos(a), top + .013 * Math.sin(a)]);
  }
  path.push([.174,.21],[.17,.159],[.172,.113],[.174,.108]);
  const cols = 32, rows = path.length, stride = cols + 1;
  const cloth = new THREE.PlaneGeometry(1, 1, cols, rows * 2 - 1);
  const { position, uv } = cloth.attributes;
  // Sweep a 6 mm fold. The inside of the bend touches the cane along the crown.
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i), j = Math.floor(i / stride);
    const row = j < rows ? j : rows * 2 - 1 - j, [r, y] = path[row];
    const angle = Math.PI * THREE.MathUtils.clamp((row - 3) / 12, 0, 1);
    const a = (u - .5) * 1.08, wave = Math.sin(u * 22 + .6);
    const dr = (j < rows ? .003 : -.003) + (row < 3 || row > 15 ? wave * .005 : 0);
    const radial = r - dr * Math.cos(angle);
    const hem = row > 15 ? wave * .005 + .013 * u : 0;
    position.setXYZ(i, -radial * Math.cos(a), y + dr * Math.sin(angle) + hem, radial * Math.sin(a));
    uv.setY(i, 1 - row / (rows - 1));
  }
  const seam = Array.from(cloth.index.array);
  for (let j = 0; j < rows - 1; j++) for (const edge of [0, cols]) {
    const a = j * stride + edge, b = (rows * 2 - j - 1) * stride + edge;
    const faces = [a, b, a + stride, a + stride, b, b - stride];
    seam.push(...(edge ? faces : faces.reverse()));
  }
  for (let i = 0; i < cols; i++) {
    const j = (rows * 2 - 1) * stride + i;
    seam.push(i, j, i + 1, i + 1, j, j + 1);
  }
  cloth.setIndex(seam);
  cloth.computeVertexNormals();
  add(cloth, 0xffffff, [2, 258, 252, 252]);
  const mesh = new THREE.Mesh(mergeGeometries(parts, false),
    new THREE.MeshStandardMaterial({ map: swatches(canvasTex), vertexColors: true, roughness: .9, side: THREE.DoubleSide }));
  mesh.userData.rollGapsMm = rollGaps;
  mesh.name = "entry-magazine-basket";
  mesh.position.set(2.165, 0, .625); // centred on oak between banquette (z <= .46) and 6 mm raised tile (z = .79)
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
