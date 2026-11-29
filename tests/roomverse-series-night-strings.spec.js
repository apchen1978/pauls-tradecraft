import { test, expect } from "@playwright/test";

// Exact origin/main 16-bar note counts for Series Night (night-score.js TRACKS[0]).
const MAIN_SERIES_NIGHT_BAR_NOTES = [13, 14, 14, 12, 26, 26, 29, 42, 45, 45, 49, 45, 26, 26, 26, 26];
// New 12-bar Bridge (16-19), Build 2 (20-23), Finale (24), Wind-down (25-26), Outro (27).
const EXTENDED_BAR_NOTES = [12, 12, 14, 12, 26, 29, 29, 42, 45, 26, 26, 10];
// Tune note count per bar in TRACKS[0] bars 0-15 (each synth STRING_LEAD note creates 2 saw oscillators + 2 vibrato LFOs = 4 oscillators).
const SERIES_NIGHT_TUNE_NOTES = [2, 3, 3, 2, 2, 2, 3, 2, 2, 2, 3, 2, 2, 2, 2, 2];

async function stepSeriesNightBars(page, url, barCount = 16, trackIndex = 0) {
  await page.goto(url);
  return page.evaluate(async ({ count, track }) => {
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
      const { createNightMusic, SERIES_NIGHT_BARS } = await import("/prototype/roomverse-3d/night-score.js?v=auto");
      const engine = createNightMusic();
      const started = engine.start(track);
      if (!started) throw new Error("night engine failed to start");

      const deadline = Date.now() + 20000;
      while (engine.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
      }

      const perBarNotes = [engine.state().notes];
      const perBarOscs = [oscCount];
      while (engine.state().bars < count) {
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
      return { perBarNotes, perBarOscs, finalState, seriesNightBars: SERIES_NIGHT_BARS };
    } finally {
      AudioContext.prototype.createOscillator = origCreateOsc;
      window.setTimeout = nativeSetTimeout;
    }
  }, { count: barCount, track: trackIndex });
}

test("Series Night defers string samples until tap, plays 28 bars with real strings by default, and keeps ?take=classic 16-bar identical to main", async ({ page }) => {
  const requests = [];
  page.on("request", (req) => requests.push(new URL(req.url()).pathname));

  // 1. No /audio/strings/ requests before user tap.
  await page.goto("/music-lounge/?lang=zh");
  await expect(page.locator('[data-track="series-night"] .play-button')).toBeVisible({ timeout: 30000 });
  expect(requests.some((u) => u.includes("/audio/strings/"))).toBe(false);

  // 2. Default mode plays 28 bars (16 A-section + 12 Bridge/Finale) and wraps bar 28 -> bar 0.
  const defaultRun = await stepSeriesNightBars(page, "/music-lounge/?lang=zh", 29, 0);
  expect(defaultRun.seriesNightBars, "default SERIES_NIGHT_BARS is 28").toBe(28);
  expect(defaultRun.finalState.strings, "default mode loads real strings").toBe(true);
  expect(defaultRun.perBarNotes.slice(0, 16), "default bars 0-15 preserve exact origin/main note counts").toEqual(MAIN_SERIES_NIGHT_BAR_NOTES);
  expect(defaultRun.perBarNotes.slice(16, 28), "default bars 16-27 match 12-bar Bridge + Finale note counts").toEqual(EXTENDED_BAR_NOTES);
  expect(defaultRun.perBarNotes[28], "bar 28 wraps seamlessly back to bar 0").toBe(MAIN_SERIES_NIGHT_BAR_NOTES[0]);
  expect(requests.some((u) => u.includes("/audio/strings/") && u.endsWith(".mp3"))).toBe(true);

  // 3. ?take=classic stays 16 bars, never fetches /audio/strings/, and matches origin/main bar-by-bar.
  const classicRequests = [];
  page.on("request", (req) => classicRequests.push(new URL(req.url()).pathname));
  const classicRun = await stepSeriesNightBars(page, "/music-lounge/?lang=zh&take=classic", 17, 0);
  expect(classicRun.seriesNightBars, "classic SERIES_NIGHT_BARS is 16").toBe(16);
  expect(classicRun.finalState.strings, "classic mode does not load strings").toBe(false);
  expect(classicRequests.some((u) => u.includes("/audio/strings/"))).toBe(false);
  expect(classicRun.perBarNotes.slice(0, 16), "classic mode matches origin/main 16-bar note counts").toEqual(MAIN_SERIES_NIGHT_BAR_NOTES);
  expect(classicRun.perBarNotes[16], "classic bar 16 wraps back to bar 0").toBe(MAIN_SERIES_NIGHT_BAR_NOTES[0]);

  // Every bar 0-15 in default mode uses 4 fewer oscillators per tune note (2 saws + 2 vibrato LFOs replaced by real string sample).
  for (let bar = 0; bar < 16; bar += 1) {
    expect(classicRun.perBarOscs[bar] - defaultRun.perBarOscs[bar], `bar ${bar} synth STRING_LEAD replaced by sample`).toBe(
      SERIES_NIGHT_TUNE_NOTES[bar] * 4
    );
  }

  // 4. Afternoon Ascending (TRACKS[1]) remains unaffected (42 bars, no strings fetch).
  const sunnyRequests = [];
  page.on("request", (req) => sunnyRequests.push(new URL(req.url()).pathname));
  const sunnyRun = await stepSeriesNightBars(page, "/music-lounge/?lang=zh", 42, 1);
  expect(sunnyRun.perBarNotes).toHaveLength(42);
  expect(sunnyRun.perBarNotes.every((n) => n > 0)).toBe(true);
  expect(sunnyRequests.some((u) => u.includes("/audio/strings/"))).toBe(false);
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
