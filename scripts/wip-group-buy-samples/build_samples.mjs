import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const require = createRequire(path.join(REPO_ROOT, 'package.json'));
const { chromium } = require('playwright');

const OUT_DIR = path.join(REPO_ROOT, 'public/prototype/group-buy-catalog/samples');
const MANIFEST_PATH = path.join(__dirname, 'manifest.json');
const RAW_DIR = process.env.GROUP_BUY_RAW_DIR || process.argv[2] || '';
const SCRATCH = process.env.GROUP_BUY_SCRATCH_DIR || path.join(REPO_ROOT, '.tmp-group-buy-qa');
const TMP_PNG_DIR = path.join(SCRATCH, 'graded_png');

fs.mkdirSync(TMP_PNG_DIR, { recursive: true });

if (!fs.existsSync(MANIFEST_PATH)) {
  console.error('Missing manifest.json at', MANIFEST_PATH);
  process.exit(1);
}

const items = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

function encodeWebpUnderBudget(pngPath, webpPath, maxBytes = 58 * 1024) {
  const tryPass = (vfArgs, minQ = 40, maxQ = 92) => {
    let lo = minQ, hi = maxQ, bestQ = null;
    let bestBuf = null;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      execFileSync('ffmpeg', [
        '-y', '-loglevel', 'error',
        '-i', pngPath,
        ...vfArgs,
        '-c:v', 'libwebp',
        '-quality', String(mid),
        '-compression_level', '6',
        webpPath
      ]);
      const sz = fs.statSync(webpPath).size;
      if (sz <= maxBytes) {
        bestQ = mid;
        bestBuf = fs.readFileSync(webpPath);
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return bestBuf ? { q: bestQ, buf: bestBuf } : null;
  };

  // Pass 1: native sharpness, Q 42..92
  let res = tryPass([], 42, 92);
  // Pass 2: gentle edge-preserving bilateral smooth (reduces fine linen weave noise, keeps subject crisp)
  if (!res) res = tryPass(['-vf', 'bilateral=sigmaS=1.8:sigmaR=0.05'], 45, 90);
  // Pass 3: slightly stronger edge-preserving smooth for very dense linen weave
  if (!res) res = tryPass(['-vf', 'bilateral=sigmaS=2.8:sigmaR=0.08'], 45, 90);
  // Pass 4: mild blur fallback
  if (!res) res = tryPass(['-vf', 'gblur=sigma=0.9'], 35, 85);

  if (res) {
    fs.writeFileSync(webpPath, res.buf);
    return { q: res.q, bytes: res.buf.length };
  }
  return { q: 18, bytes: fs.statSync(webpPath).size };
}

const browser = await chromium.launch();
const page = await browser.newPage();

const report = [];

for (const item of items) {
  const srcPath = item.src
    ? (path.isAbsolute(item.src) ? item.src : (RAW_DIR ? path.join(RAW_DIR, item.src) : ''))
    : '';
  if (!srcPath || !fs.existsSync(srcPath)) {
    console.log('SKIP (missing src):', item.file);
    continue;
  }
  const srcBuf = fs.readFileSync(srcPath);
  const ext = path.extname(srcPath).slice(1).toLowerCase();
  const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : `image/${ext}`;
  const b64 = `data:${mime};base64,${srcBuf.toString('base64')}`;

  const processed = await page.evaluate(async ({ src, w, h, flaw, inset, shiftX, shiftY, zoomOut }) => {
    const img = new Image();
    img.src = src;
    await img.decode();

    const iw = img.naturalWidth, ih = img.naturalHeight;
    const effW = iw * (1 - 2 * inset), effH = ih * (1 - 2 * inset);
    const targetAspect = w / h;
    const effAspect = effW / effH;

    let sw, sh;
    if (effAspect > targetAspect) {
      sh = effH;
      sw = sh * targetAspect;
    } else {
      sw = effW;
      sh = sw / targetAspect;
    }
    let sx = (iw - sw) / 2 + (shiftX || 0) * (iw - sw) / 2;
    let sy = (ih - sh) / 2 + (shiftY || 0) * (ih - sh) / 2;
    sx = Math.max(0, Math.min(iw - sw, sx));
    sy = Math.max(0, Math.min(ih - sh, sy));

    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (zoomOut && zoomOut > 0) {
      // Draw seamless mirrored outer strips on a temporary canvas, then center the scaled image
      const padX = Math.round(w * zoomOut);
      const padY = Math.round(h * zoomOut);
      const dw = w - 2 * padX, dh = h - 2 * padY;
      // Draw mirrored background tiles around the inset destination
      const base = document.createElement('canvas');
      base.width = dw; base.height = dh;
      base.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
      for (let ty = -1; ty <= 1; ty++) {
        for (let tx = -1; tx <= 1; tx++) {
          ctx.save();
          const ox = padX + tx * dw;
          const oy = padY + ty * dh;
          ctx.translate(ox + (tx !== 0 ? dw : 0), oy + (ty !== 0 ? dh : 0));
          ctx.scale(tx !== 0 ? -1 : 1, ty !== 0 ? -1 : 1);
          ctx.drawImage(base, 0, 0);
          ctx.restore();
        }
      }
      ctx.drawImage(base, padX, padY);
    } else {
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    }

    const imgData = ctx.getImageData(0, 0, w, h);
    const orig = new Uint8ClampedArray(imgData.data);
    const out = imgData.data;
    const n = w * h;
    const clamp = (v) => v < 0 ? 0 : (v > 255 ? 255 : v);

    function measureBuf(buf) {
      let sR = 0, sG = 0, sB = 0, sY = 0, sY2 = 0, sSat = 0;
      for (let i = 0; i < buf.length; i += 4) {
        const r = buf[i], g = buf[i + 1], b = buf[i + 2];
        const y = 0.299 * r + 0.587 * g + 0.114 * b;
        sR += r; sG += g; sB += b; sY += y; sY2 += y * y;
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        sSat += mx === 0 ? 0 : (mx - mn) / mx;
      }
      const mR = sR / n, mG = sG / n, mB = sB / n, mY = sY / n;
      const stdY = Math.sqrt(Math.max(0, sY2 / n - mY * mY));
      return {
        mR, mG, mB, mY, stdY,
        rMinusB: mR - mB,
        bMinusR: mB - mR,
        gMinusRB: mG - (mR + mB) / 2,
        sat: (sSat / n) * 100
      };
    }

    function applyParams({ gainR = 1, gainG = 1, gainB = 1, gamma = 1, contrast = 1, sat = 1, lift = 0, addR = 0, addG = 0, addB = 0 }) {
      const mOrig = measureBuf(orig);
      const midY = mOrig.mY;
      for (let i = 0; i < orig.length; i += 4) {
        let r = orig[i], g = orig[i + 1], b = orig[i + 2];
        if (gamma !== 1) {
          r = 255 * Math.pow(r / 255, gamma);
          g = 255 * Math.pow(g / 255, gamma);
          b = 255 * Math.pow(b / 255, gamma);
        }
        if (contrast !== 1) {
          r = midY + (r - midY) * contrast;
          g = midY + (g - midY) * contrast;
          b = midY + (b - midY) * contrast;
        }
        if (sat !== 1) {
          const y = 0.299 * r + 0.587 * g + 0.114 * b;
          r = y + (r - y) * sat;
          g = y + (g - y) * sat;
          b = y + (b - y) * sat;
        }
        r = r * gainR + lift + addR;
        g = g * gainG + lift + addG;
        b = b * gainB + lift + addB;

        out[i] = clamp(r);
        out[i + 1] = clamp(g);
        out[i + 2] = clamp(b);
        out[i + 3] = 255;
      }
      return measureBuf(out);
    }

    const p = { gainR: 1, gainG: 1, gainB: 1, gamma: 1, contrast: 1, sat: 1, lift: 0, addR: 0, addG: 0, addB: 0 };
    let st = applyParams(p);

    for (let iter = 0; iter < 18; iter++) {
      if (flaw === 'normal') {
        if (st.mY < 168) p.gamma *= 0.96;
        else if (st.mY > 178) p.gamma *= 1.04;
        if (st.stdY < 32) p.contrast = Math.min(1.25, p.contrast + 0.03);
      } else if (flaw === 'dark_half') {
        if (st.mY > 136) p.gamma *= 1.06;
        else if (st.mY < 120) p.gamma *= 0.95;
      } else if (flaw === 'dark_under') {
        if (st.mY > 126) p.gamma *= 1.07;
        else if (st.mY < 105) p.gamma *= 0.95;
      } else if (flaw === 'bright') {
        if (st.mY < 220) { p.gamma *= 0.94; p.lift += 2.5; }
        else if (st.mY > 228) { p.gamma *= 1.03; p.lift -= 1.5; }
      } else if (flaw === 'bright_washed') {
        if (st.mY < 222) { p.lift += 4; p.gamma *= 0.96; }
        else if (st.mY > 230) { p.lift -= 2; }
        if (st.stdY > 22) p.contrast = Math.max(0.62, p.contrast - 0.04);
        p.sat = Math.min(p.sat, 0.80);
      } else if (flaw === 'bright_low_contrast') {
        if (st.mY < 220) { p.lift += 4; p.gamma *= 0.96; }
        else if (st.mY > 228) { p.lift -= 2; }
        if (st.stdY > 20) p.contrast = Math.max(0.55, p.contrast - 0.05);
        p.sat = Math.min(p.sat, 0.82);
      } else if (flaw === 'yellow') {
        if (st.rMinusB < 58) { p.gainR *= 1.03; p.gainB *= 0.95; p.addR += 1.5; p.addB -= 2.0; }
        else if (st.rMinusB > 78) { p.gainR *= 0.99; p.gainB *= 1.02; }
        if (st.mY < 160) p.gamma *= 0.96;
        else if (st.mY > 188) p.gamma *= 1.03;
      } else if (flaw === 'blue') {
        if (st.bMinusR < 48) { p.gainB *= 1.04; p.gainR *= 0.95; p.addB += 2.0; p.addR -= 2.0; }
        else if (st.bMinusR > 62) { p.gainB *= 0.99; p.gainR *= 1.02; }
        if (st.mY < 150) p.gamma *= 0.96;
        else if (st.mY > 180) p.gamma *= 1.03;
      } else if (flaw === 'green_low_sat') {
        p.sat = 0.45;
        if (st.gMinusRB < 18.5) { p.gainG *= 1.025; p.gainR *= 0.985; p.gainB *= 0.98; p.addG += 1.2; p.addR -= 0.7; p.addB -= 0.8; }
        else if (st.gMinusRB > 24) { p.gainG *= 0.99; }
        if (st.mY < 158) p.gamma *= 0.97;
        else if (st.mY > 184) p.gamma *= 1.03;
      } else if (flaw === 'low_contrast_grey') {
        p.sat = 0.55;
        if (st.stdY > 19.5) p.contrast = Math.max(0.45, p.contrast - 0.05);
        else if (st.stdY < 15) p.contrast = Math.min(1.0, p.contrast + 0.03);
        if (st.mY < 168) p.lift += 2.5;
        else if (st.mY > 180) p.lift -= 2.5;
      }
      st = applyParams(p);
    }

    ctx.putImageData(imgData, 0, 0);
    return {
      pngDataUrl: c.toDataURL('image/png'),
      params: p
    };
  }, {
    src: b64,
    w: item.w,
    h: item.h,
    flaw: item.flaw,
    inset: item.inset ?? 0.006,
    shiftX: item.shiftX ?? 0,
    shiftY: item.shiftY ?? 0,
    zoomOut: item.zoomOut ?? 0
  });

  const pngPath = path.join(TMP_PNG_DIR, item.file.replace(/\.webp$/, '.png'));
  const webpPath = path.join(OUT_DIR, item.file);
  const rawPng = Buffer.from(processed.pngDataUrl.split(',')[1], 'base64');
  fs.writeFileSync(pngPath, rawPng);

  const enc = encodeWebpUnderBudget(pngPath, webpPath, 58 * 1024);

  const finalBuf = fs.readFileSync(webpPath);
  const finalB64 = `data:image/webp;base64,${finalBuf.toString('base64')}`;
  const finalStats = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const w = img.naturalWidth, h = img.naturalHeight;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, w, h).data;
    const n = w * h;
    let sumR = 0, sumG = 0, sumB = 0, sumY = 0, sumY2 = 0, sumSat = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const y = 0.299 * r + 0.587 * g + 0.114 * b;
      sumR += r; sumG += g; sumB += b; sumY += y; sumY2 += y * y;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      sumSat += mx === 0 ? 0 : (mx - mn) / mx;
    }
    const meanR = sumR / n, meanG = sumG / n, meanB = sumB / n, meanY = sumY / n;
    const stdY = Math.sqrt(Math.max(0, sumY2 / n - meanY * meanY));
    let whiteBorderPx = 0, borderPx = 0;
    const band = 10;
    for (let yy = 0; yy < h; yy++) {
      for (let xx = 0; xx < w; xx++) {
        if (xx < band || xx >= w - band || yy < band || yy >= h - band) {
          const idx = (yy * w + xx) * 4;
          borderPx++;
          if (data[idx] > 248 && data[idx + 1] > 248 && data[idx + 2] > 248) whiteBorderPx++;
        }
      }
    }
    return {
      w, h,
      meanR: +meanR.toFixed(1),
      meanG: +meanG.toFixed(1),
      meanB: +meanB.toFixed(1),
      meanY: +meanY.toFixed(1),
      stdY: +stdY.toFixed(1),
      rMinusB: +(meanR - meanB).toFixed(1),
      bMinusR: +(meanB - meanR).toFixed(1),
      gMinusRB: +(meanG - (meanR + meanB) / 2).toFixed(1),
      meanSat: +((sumSat / n) * 100).toFixed(1),
      whiteBorderPct: +((whiteBorderPx / borderPx) * 100).toFixed(2)
    };
  }, finalB64);

  report.push({
    file: item.file,
    flaw: item.flaw,
    q: enc.q,
    kb: +(enc.bytes / 1024).toFixed(1),
    ...finalStats
  });
}

if (report.length > 0) {
  const sheetData = report.map(r => {
    const p = path.join(OUT_DIR, r.file);
    return {
      ...r,
      b64: `data:image/webp;base64,${fs.readFileSync(p).toString('base64')}`
    };
  });

  const sheets = await page.evaluate(async (entries) => {
    const cols = 6;
    const rows = Math.ceil(entries.length / cols);

    const cw1 = 300, ch1 = 280;
    const c1 = document.createElement('canvas');
    c1.width = cols * cw1; c1.height = rows * ch1;
    const ctx1 = c1.getContext('2d');
    ctx1.fillStyle = '#f3f1ed';
    ctx1.fillRect(0, 0, c1.width, c1.height);

    const cw2 = 260, ch2 = 290;
    const c2 = document.createElement('canvas');
    c2.width = cols * cw2; c2.height = rows * ch2;
    const ctx2 = c2.getContext('2d');
    ctx2.fillStyle = '#f3f1ed';
    ctx2.fillRect(0, 0, c2.width, c2.height);

    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const img = new Image();
      img.src = e.b64;
      await img.decode();
      const col = i % cols, row = Math.floor(i / cols);

      const x1 = col * cw1 + 12, y1 = row * ch1 + 10;
      const boxW = cw1 - 24, boxH = 210;
      const scale = Math.min(boxW / img.naturalWidth, boxH / img.naturalHeight);
      const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      const dx = x1 + (boxW - dw) / 2, dy = y1 + (boxH - dh) / 2;
      ctx1.drawImage(img, dx, dy, dw, dh);

      const sq = Math.min(dw, dh);
      const sqx = dx + (dw - sq) / 2, sqy = dy + (dh - sq) / 2;
      ctx1.save();
      ctx1.strokeStyle = 'rgba(220, 38, 38, 0.85)';
      ctx1.lineWidth = 2;
      ctx1.setLineDash([5, 4]);
      ctx1.strokeRect(sqx, sqy, sq, sq);
      ctx1.restore();

      ctx1.fillStyle = '#1f2937';
      ctx1.font = 'bold 12px sans-serif';
      ctx1.fillText(`${e.file.replace('.webp', '')} (${e.w}x${e.h})`, x1, y1 + boxH + 18);
      ctx1.font = '11px monospace';
      ctx1.fillText(`${e.kb}KB | Y=${e.meanY} sd=${e.stdY} R-B=${e.rMinusB} G=${e.gMinusRB}`, x1, y1 + boxH + 34);

      const x2 = col * cw2 + 10, y2 = row * ch2 + 10;
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const csx = (img.naturalWidth - side) / 2, csy = (img.naturalHeight - side) / 2;
      ctx2.drawImage(img, csx, csy, side, side, x2, y2, cw2 - 20, cw2 - 20);
      ctx2.fillStyle = '#1f2937';
      ctx2.font = 'bold 12px sans-serif';
      ctx2.fillText(e.file.replace('.webp', ''), x2, y2 + (cw2 - 20) + 18);
      ctx2.font = '11px sans-serif';
      ctx2.fillText(`${e.flaw} | ${e.kb}KB`, x2, y2 + (cw2 - 20) + 34);
    }
    return {
      full: c1.toDataURL('image/png'),
      crop: c2.toDataURL('image/png')
    };
  }, sheetData);

  fs.writeFileSync(path.join(SCRATCH, 'qa_full_frame.png'), Buffer.from(sheets.full.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(SCRATCH, 'qa_center_1x1.png'), Buffer.from(sheets.crop.split(',')[1], 'base64'));
}

await browser.close();
console.table(report);
const totalKb = report.reduce((s, r) => s + r.kb, 0);
console.log(`Processed ${report.length} files | Total size: ${totalKb.toFixed(1)} KB (${(totalKb / 1024).toFixed(3)} MB)`);
fs.writeFileSync(path.join(SCRATCH, 'report.json'), JSON.stringify(report, null, 2));
