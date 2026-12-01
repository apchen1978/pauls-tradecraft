import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(REPO_ROOT, "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

// Exact 1-cycle duration = ceil(formBars * 4 * 60 / bpm), with +1s for afternoon-ascending's 2-bar ritardando.
const TARGETS = [
  { key: "fire-escape-rain", id: "fire-escape-rain", label: "防火梯的雨", bpm: 68, bars: 32, cycleSec: 113, query: "?lang=zh", official: true },
  { key: "afternoon-ascending", id: "afternoon-ascending", label: "午後上行", bpm: 100, bars: 42, cycleSec: 102, query: "?lang=zh", official: true },
  { key: "brooklyn-windowsill", id: "brooklyn-windowsill", label: "布魯克林窗台", bpm: 84, bars: 32, cycleSec: 92, query: "?lang=zh", official: true },
  { key: "brooklyn-windowsill-classic", id: "brooklyn-windowsill", label: "布魯克林窗台 (classic)", bpm: 84, bars: 32, cycleSec: 92, query: "?lang=zh&take=classic", official: false },
  { key: "adagio", id: "adagio", label: "慢板", bpm: 58, bars: 26, cycleSec: 108, query: "?lang=zh", official: true },
  { key: "bund-at-night", id: "bund-at-night", label: "夜色外灘", bpm: 66, bars: 26, cycleSec: 95, query: "?lang=zh", official: true },
  { key: "bay-area-afternoon", id: "bay-area-afternoon", label: "灣區晴日", bpm: 92, bars: 24, cycleSec: 63, query: "?lang=zh", official: true },
  { key: "afternoon-alley", id: "afternoon-alley", label: "午後弄堂", bpm: 74, bars: 26, cycleSec: 85, query: "?lang=zh", official: true },
  { key: "late-night-game", id: "late-night-game", label: "夜戰", bpm: 140, bars: 48, cycleSec: 83, query: "?lang=zh", official: true },
  { key: "bund-swing", id: "bund-swing", label: "十里洋場", bpm: 152, bars: 48, cycleSec: 76, query: "?lang=zh", official: true },
  { key: "series-night", id: "series-night", label: "追劇夜", bpm: 84, bars: 28, cycleSec: 80, query: "?lang=zh", official: true },
  { key: "morning-pour", id: "morning-pour", label: "早安咖啡", bpm: 114, bars: 40, cycleSec: 85, query: "?lang=zh", official: true },
  { key: "window-afternoon", id: "window-afternoon", label: "晨曦", bpm: 100, bars: 26, cycleSec: 63, query: "?lang=zh", official: true },
];

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      let filePath = path.join(PUBLIC_DIR, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function installAudioProbe() {
  const origConnect = AudioNode.prototype.connect;
  const analysers = new WeakMap();
  let lastCtx = null;
  let lastAnalyser = null;

  function ensureAnalyser(ctx) {
    let analyser = analysers.get(ctx);
    if (!analyser) {
      analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analysers.set(ctx, analyser);
    }
    lastCtx = ctx;
    lastAnalyser = analyser;
    return analyser;
  }

  AudioNode.prototype.connect = function (dest, ...rest) {
    const result = origConnect.call(this, dest, ...rest);
    try {
      if (dest && dest instanceof AudioDestinationNode && this.context) {
        const analyser = ensureAnalyser(this.context);
        if (this !== analyser) origConnect.call(this, analyser);
      }
    } catch {
      /* ignore */
    }
    return result;
  };

  window.__audioProbe = {
    ctxState() {
      return lastCtx ? lastCtx.state : "none";
    },
    sample() {
      if (!lastAnalyser) return { peak: 0, rms: 0, hasAnalyser: false };
      const buf = new Float32Array(lastAnalyser.fftSize);
      lastAnalyser.getFloatTimeDomainData(buf);
      let peak = 0;
      let sumSq = 0;
      for (let i = 0; i < buf.length; i += 1) {
        const v = buf[i];
        const av = Math.abs(v);
        if (av > peak) peak = av;
        sumSq += v * v;
      }
      return { peak, rms: Math.sqrt(sumSq / buf.length), hasAnalyser: true };
    },
  };
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((p / 100) * (sorted.length - 1))));
  return sorted[idx];
}

function toDb(val) {
  if (val <= 1e-9) return -Infinity;
  return 20 * Math.log10(val);
}

async function measureTarget(browser, baseUrl, target) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(String(err)));
  await page.addInitScript(installAudioProbe);

  await page.goto(`${baseUrl}/music-lounge/${target.query}`, { waitUntil: "domcontentloaded" });
  const btn = page.locator(`[data-track="${target.id}"] .play-button`);
  await btn.waitFor({ state: "visible", timeout: 15000 });
  await btn.click();

  await page.waitForFunction(() => {
    const s = document.getElementById("player-status");
    return s && s.textContent === "播放中";
  }, { timeout: 30000 });

  const totalFrames = target.cycleSec * 10;
  const samples = [];
  for (let i = 0; i < totalFrames; i += 1) {
    const s = await page.evaluate(() => window.__audioProbe.sample());
    samples.push(s);
    await page.waitForTimeout(100);
  }

  await page.locator("#player-stop").click();
  await page.waitForTimeout(2000);
  let postStopPeak = 0;
  for (let i = 0; i < 5; i += 1) {
    const s = await page.evaluate(() => window.__audioProbe.sample());
    if (s.peak > postStopPeak) postStopPeak = s.peak;
    await page.waitForTimeout(100);
  }

  await context.close();

  const peaks = samples.map((s) => s.peak);
  const rmsArr = samples.map((s) => s.rms);
  const rmsSorted = [...rmsArr].sort((a, b) => a - b);
  const maxPeak = Math.max(...peaks);
  const rmsP10 = percentile(rmsSorted, 10);
  const rmsP50 = percentile(rmsSorted, 50);
  const rmsP90 = percentile(rmsSorted, 90);
  const rmsMean = rmsArr.reduce((a, b) => a + b, 0) / rmsArr.length;
  const rmsIntegrated = Math.sqrt(rmsArr.reduce((a, b) => a + b * b, 0) / rmsArr.length);
  const nearSilentFrames = rmsArr.filter((r) => r < 0.001).length;

  return {
    key: target.key,
    id: target.id,
    label: target.label,
    official: target.official,
    bpm: target.bpm,
    bars: target.bars,
    cycleSec: target.cycleSec,
    frames: samples.length,
    peak: Number(maxPeak.toFixed(4)),
    clipping: maxPeak >= 0.99,
    rmsP10: Number(rmsP10.toFixed(5)),
    rmsP50: Number(rmsP50.toFixed(5)),
    rmsP90: Number(rmsP90.toFixed(5)),
    rmsMean: Number(rmsMean.toFixed(5)),
    rmsIntegrated: Number(rmsIntegrated.toFixed(5)),
    rmsP50dB: Number(toDb(rmsP50).toFixed(2)),
    rmsIntegrateddB: Number(toDb(rmsIntegrated).toFixed(2)),
    nearSilentFrames,
    postStopPeak: Number(postStopPeak.toFixed(6)),
    pageErrors,
  };
}

function summarizePairs(results, field) {
  const official = results.filter((r) => r.official);
  const totalPairs = (official.length * (official.length - 1)) / 2;
  const within1dB = [];
  const over1dB = [];
  for (let i = 0; i < official.length; i += 1) {
    for (let j = i + 1; j < official.length; j += 1) {
      const a = official[i];
      const b = official[j];
      const diff = Number(Math.abs(a[field] - b[field]).toFixed(2));
      const entry = { a: a.key, b: b.key, diff };
      if (diff > 1) over1dB.push(entry);
      else within1dB.push(entry);
    }
  }
  const values = official.map((r) => r[field]);
  const spread = Number((Math.max(...values) - Math.min(...values)).toFixed(2));
  return { totalPairs, over1dBCount: over1dB.length, within1dBCount: within1dB.length, spread, within1dB };
}

async function main() {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf("--out");
  const outPath = outIdx >= 0 ? args[outIdx + 1] : null;
  const concIdx = args.indexOf("--concurrency");
  const concurrency = concIdx >= 0 ? Math.max(1, Number(args[concIdx + 1]) || 6) : 6;

  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({
    headless: true,
    channel: "chrome",
    args: ["--autoplay-policy=no-user-gesture-required"],
  });

  const results = [];
  for (let i = 0; i < TARGETS.length; i += concurrency) {
    const batch = TARGETS.slice(i, i + concurrency);
    console.log(`Batch ${Math.floor(i / concurrency) + 1}/${Math.ceil(TARGETS.length / concurrency)}: ${batch.map((t) => `${t.key}(${t.cycleSec}s)`).join(", ")}`);
    const batchRes = await Promise.all(batch.map((t) => measureTarget(browser, baseUrl, t)));
    results.push(...batchRes);
  }

  await browser.close();
  server.close();

  const pairsP50 = summarizePairs(results, "rmsP50dB");
  const pairsInt = summarizePairs(results, "rmsIntegrateddB");
  const payload = { measuredAt: new Date().toISOString(), results, pairsP50, pairsInt };

  if (outPath) {
    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), "utf-8");
  }

  console.log("\n=== FULL-CYCLE SUMMARY ===");
  for (const r of results) {
    console.log(
      `${r.key.padEnd(28)} | ${String(r.cycleSec).padStart(3)}s | peak=${String(r.peak).padEnd(6)} | P50=${String(r.rmsP50dB).padStart(6)} dB | Int=${String(r.rmsIntegrateddB).padStart(6)} dB | stopPeak=${r.postStopPeak} | errs=${r.pageErrors.length}`
    );
  }
  console.log(`\nPairs (11 official, total=${pairsP50.totalPairs}):`);
  console.log(`  RMS P50 dB:        spread=${pairsP50.spread} dB, >1 dB: ${pairsP50.over1dBCount}, <=1 dB: ${pairsP50.within1dBCount}`);
  console.log(`  RMS Integrated dB: spread=${pairsInt.spread} dB, >1 dB: ${pairsInt.over1dBCount}, <=1 dB: ${pairsInt.within1dBCount}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
