import { test, expect } from "@playwright/test";

// Exact origin/main 16-bar note counts for Series Night (night-score.js TRACKS[0]).
const MAIN_SERIES_NIGHT_BAR_NOTES = [13, 14, 14, 12, 26, 26, 29, 42, 45, 45, 49, 45, 26, 26, 26, 26];
// Tune note count per bar in TRACKS[0] (each synth STRING_LEAD note creates 2 saw oscillators + 2 vibrato LFOs = 4 oscillators).
const SERIES_NIGHT_TUNE_NOTES = [2, 3, 3, 2, 2, 2, 3, 2, 2, 2, 3, 2, 2, 2, 2, 2];

async function stepSeriesNightBars(page, url) {
  await page.goto(url);
  return page.evaluate(async () => {
    const nativeSetTimeout = window.setTimeout;
    const origCreateOsc = AudioContext.prototype.createOscillator;
    let oscCount = 0;
    let nextBarCb = null;

    AudioContext.prototype.createOscillator = function (...args) {
      oscCount += 1;
      return origCreateOsc.apply(this, args);
    };
    window.setTimeout = (fn, ms, ...args) => {
      if (typeof fn === "function" && fn.name === "scheduleBar") {
        nextBarCb = fn;
        return 1;
      }
      return nativeSetTimeout(fn, ms, ...args);
    };

    try {
      const { createNightMusic } = await import("/prototype/roomverse-3d/night-score.js?v=auto");
      const engine = createNightMusic();
      const started = engine.start(0);
      if (!started) throw new Error("night engine failed to start");

      const deadline = Date.now() + 20000;
      while (engine.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
      }

      const perBarNotes = [engine.state().notes];
      const perBarOscs = [oscCount];
      while (engine.state().bars < 16) {
        if (!nextBarCb) throw new Error(`missing scheduleBar callback at bar ${engine.state().bars}`);
        const cb = nextBarCb;
        nextBarCb = null;
        const notesBefore = engine.state().notes;
        const oscsBefore = oscCount;
        cb();
        perBarNotes.push(engine.state().notes - notesBefore);
        perBarOscs.push(oscCount - oscsBefore);
      }

      const finalState = engine.state();
      engine.stop();
      return { perBarNotes, perBarOscs, finalState };
    } finally {
      AudioContext.prototype.createOscillator = origCreateOsc;
      window.setTimeout = nativeSetTimeout;
    }
  });
}

test("Series Night defers string samples until tap, uses real strings by default, and keeps ?take=classic bar-for-bar identical to main", async ({ page }) => {
  const requests = [];
  page.on("request", (req) => requests.push(new URL(req.url()).pathname));

  // 1. No /audio/strings/ requests before user tap.
  await page.goto("/music-lounge/?lang=zh");
  await expect(page.locator('[data-track="series-night"] .play-button')).toBeVisible({ timeout: 30000 });
  expect(requests.some((u) => u.includes("/audio/strings/"))).toBe(false);

  // 2. Stepping 16 bars in default mode loads real strings and replaces STRING_LEAD synth oscillators.
  const defaultRun = await stepSeriesNightBars(page, "/music-lounge/?lang=zh");
  expect(defaultRun.finalState.strings, "default mode loads real strings").toBe(true);
  expect(defaultRun.perBarNotes, "default mode preserves exact 16-bar note counts").toEqual(MAIN_SERIES_NIGHT_BAR_NOTES);
  expect(requests.some((u) => u.includes("/audio/strings/") && u.endsWith(".mp3"))).toBe(true);

  // 3. ?take=classic never fetches /audio/strings/ and matches origin/main bar-by-bar.
  const classicRequests = [];
  page.on("request", (req) => classicRequests.push(new URL(req.url()).pathname));
  const classicRun = await stepSeriesNightBars(page, "/music-lounge/?lang=zh&take=classic");
  expect(classicRun.finalState.strings, "classic mode does not load strings").toBe(false);
  expect(classicRequests.some((u) => u.includes("/audio/strings/"))).toBe(false);
  expect(classicRun.perBarNotes, "classic mode matches origin/main 16-bar note counts").toEqual(MAIN_SERIES_NIGHT_BAR_NOTES);

  // Every bar in default mode uses 4 fewer oscillators per tune note (2 saws + 2 vibrato LFOs replaced by real string sample).
  for (let bar = 0; bar < 16; bar += 1) {
    expect(classicRun.perBarOscs[bar] - defaultRun.perBarOscs[bar], `bar ${bar} synth STRING_LEAD replaced by sample`).toBe(
      SERIES_NIGHT_TUNE_NOTES[bar] * 4
    );
  }
});

test("Series Night falls back to synthesised STRING_LEAD cleanly when string samples fail to load", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(String(err)));
  await page.route("**/audio/strings/**", (route) => route.abort());

  await page.addInitScript(() => {
    const origConnect = AudioNode.prototype.connect;
    let analyser = null;
    AudioNode.prototype.connect = function (dest, ...rest) {
      const res = origConnect.call(this, dest, ...rest);
      try {
        if (dest && dest instanceof AudioDestinationNode && this.context) {
          analyser ??= Object.assign(this.context.createAnalyser(), { fftSize: 2048 });
          if (this !== analyser) origConnect.call(this, analyser);
        }
      } catch {
        /* ignore */
      }
      return res;
    };
    window.__peak = () => {
      if (!analyser) return 0;
      const buf = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(buf);
      let max = 0;
      for (let i = 0; i < buf.length; i += 1) {
        const av = Math.abs(buf[i]);
        if (av > max) max = av;
      }
      return max;
    };
  });

  await page.goto("/music-lounge/?lang=zh");
  const playBtn = page.locator('[data-track="series-night"] .play-button');
  await expect(playBtn).toBeVisible({ timeout: 30000 });
  await playBtn.click();
  await expect(page.locator("#player-status")).toHaveText("播放中", { timeout: 30000 });

  let maxPeak = 0;
  for (let i = 0; i < 30; i += 1) {
    const p = await page.evaluate(() => window.__peak());
    if (p > maxPeak) maxPeak = p;
    await page.waitForTimeout(100);
  }
  expect(maxPeak).toBeGreaterThan(0.001);
  expect(maxPeak).toBeLessThan(0.99);
  expect(pageErrors).toEqual([]);
});
