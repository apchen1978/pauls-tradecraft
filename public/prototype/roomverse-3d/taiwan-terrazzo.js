// Classic old-Taiwan house 磨石子 (coarse grey-green mixed aggregate).
// Paul 2026-12-05 picked this look from three references: not the fine white-on-grey
// peppering, not the beige/pink large flat chips, but the sandy-grey matrix with
// grey, white, charcoal and olive/sage stones, plus thin brass divider strips.
// One tile is 1.8 m on a side (two 90 cm bays). Both Room 01 and Room 03 paint
// this into a CanvasTexture; there is no extra mesh or image asset.

export const TAIWAN_TERRAZZO_TILE_M = 1.8;
export const TAIWAN_TERRAZZO_ROUGHNESS = 0.32;
export const TAIWAN_TERRAZZO_METALNESS = 0.04;
export const TAIWAN_TERRAZZO_SIZE = 1024;

export function paintTaiwanTerrazzo(ctx, w, h) {
  let seed = 20261205;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const wrap = (draw, x, y) => {
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      if (ox === 0 && oy === 0) draw(x, y);
      else if (x < 24 || x > w - 24 || y < 24 || y > h - 24) draw(x + ox, y + oy);
    }
  };

  // Sandy-grey matrix with a hint of green, mottled so it does not read as one flat fill.
  ctx.fillStyle = "#c4c0b3";
  ctx.fillRect(0, 0, w, h);
  const matrix = ["#d0ccbf", "#b8b4a7", "#c9c6b8", "#aeaaa0", "#bbb8ab", "#b4b6a8", "#cac3b4"];
  for (let i = 0; i < 420; i++) {
    const x = rnd() * w, y = rnd() * h, rx = 18 + rnd() * 70, ry = 14 + rnd() * 55;
    ctx.fillStyle = matrix[(rnd() * matrix.length) | 0];
    ctx.globalAlpha = 0.22 + rnd() * 0.28;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const chips = [
    // white / off-white
    ["#f3efe7", "#e5e0d6", 0.18],
    ["#ebe6dc", "#d8d2c6", 0.12],
    // grey and blue-grey
    ["#9aa0a3", "#7e8488", 0.16],
    ["#8a9296", "#6e767c", 0.12],
    ["#7a8186", "#5f6569", 0.08],
    // charcoal
    ["#4d4f4e", "#3a3c3b", 0.1],
    ["#5c5e5c", "#454745", 0.07],
    // olive / sage
    ["#8a9178", "#6f7660", 0.1],
    ["#9aa184", "#7d846a", 0.07],
    // sandy beige
    ["#cbb89a", "#b7a384", 0.06],
  ];
  const pickChip = () => {
    let t = rnd(), acc = 0;
    for (const c of chips) { acc += c[2]; if (t <= acc) return c; }
    return chips[0];
  };
  const stone = (x, y, size) => {
    const [lit, shade] = pickChip();
    const sides = 5 + (rnd() * 3) | 0;
    const rot = rnd() * Math.PI * 2;
    const pts = [];
    for (let s = 0; s < sides; s++) {
      const a = rot + s * Math.PI * 2 / sides + (rnd() - 0.5) * 0.45;
      const r = size * (0.62 + rnd() * 0.48);
      pts.push([Math.cos(a) * r, Math.sin(a) * r * (0.72 + rnd() * 0.4)]);
    }
    wrap((cx, cy) => {
      ctx.beginPath();
      ctx.moveTo(cx + pts[0][0], cy + pts[0][1]);
      for (let s = 1; s < pts.length; s++) ctx.lineTo(cx + pts[s][0], cy + pts[s][1]);
      ctx.closePath();
      ctx.fillStyle = lit;
      ctx.fill();
      ctx.strokeStyle = shade;
      ctx.lineWidth = Math.max(0.6, size * 0.08);
      ctx.stroke();
      // a tiny polish highlight on one facet
      ctx.fillStyle = "rgba(255,255,255,.18)";
      ctx.beginPath();
      ctx.ellipse(cx - size * 0.18, cy - size * 0.2, size * 0.22, size * 0.12, rot, 0, Math.PI * 2);
      ctx.fill();
    }, x, y);
  };

  // Coarse aggregate first, then a denser scatter of smaller chips to fill the matrix.
  for (let i = 0; i < 520; i++) stone(rnd() * w, rnd() * h, 7 + rnd() * 16);
  for (let i = 0; i < 900; i++) stone(rnd() * w, rnd() * h, 3.5 + rnd() * 7);
  for (let i = 0; i < 1400; i++) stone(rnd() * w, rnd() * h, 1.6 + rnd() * 3.2);

  // Thin brass divider strips on a 90 cm grid (two bays per 1.8 m tile). Drawn at
  // the tile edges and the midlines so a repeating map stays seamless.
  const brass = 3.2;
  const lines = [0, w / 2, w];
  const stroke = (fn) => {
    ctx.strokeStyle = "#6e5428"; ctx.lineWidth = brass + 1.2; fn();
    ctx.strokeStyle = "#c4a05c"; ctx.lineWidth = brass; fn();
    ctx.strokeStyle = "#d8be7a"; ctx.lineWidth = Math.max(1, brass * 0.35); fn();
  };
  for (const x of lines) stroke(() => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); });
  for (const y of lines) stroke(() => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); });
}

export function fillTaiwanTerrazzoTexture(texture) {
  const image = texture.image;
  paintTaiwanTerrazzo(image.getContext("2d"), image.width, image.height);
  texture.needsUpdate = true;
  return texture;
}
