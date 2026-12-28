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

  // 4. Afternoon Ascending (TRACKS[1]) stays 42 bars, loads strings in default mode, and skips strings in ?take=classic.
  const sunnyClassicRequests = [];
  page.on("request", (req) => sunnyClassicRequests.push(new URL(req.url()).pathname));
  const sunnyClassicRun = await stepSeriesNightBars(page, "/music-lounge/?lang=zh&take=classic", 42, 1);
  expect(sunnyClassicRun.perBarNotes).toHaveLength(42);
  expect(sunnyClassicRun.perBarNotes.every((n) => n > 0)).toBe(true);
  expect(sunnyClassicRequests.some((u) => u.includes("/audio/strings/"))).toBe(false);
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

// Frozen 4-decimal per-bar baselines from origin/main (8fdce4bd): [notes, firstCompOffset, firstCompGain, firstLeadOffset, firstLeadGain]
const MAIN_SUNNY_BARS = [
  [9, 0.0041, 0.1583, 0.718, 0.2018],
  [10, 0.0047, 0.1495, 0.4354, 0.2198],
  [12, -0.003, 0.1378, 0.935, 0.1946],
  [12, -0.004, 0.1577, 0.7021, 0.1974],
  [13, 0.0041, 0.1692, 0.6113, 0.2151],
  [13, -0.0011, 0.1768, 0.0131, 0.241],
  [15, -0.0013, 0.1867, 0.8078, 0.1765],
  [15, 0.0046, 0.1647, 0.0126, 0.2356],
  [15, -0.0003, 0.1858, 0.9002, 0.1201],
  [15, -0.0025, 0.1803, 0.6129, 0.2184],
  [15, -0.0037, 0.1835, 0.4107, 0.1583],
  [16, 0.0029, 0.1743, 0.6159, 0.1847],
  [15, 0.0012, 0.1814, 0.3104, 0.2218],
  [13, 0.0036, 0.1888, 1.0085, 0.2176],
  [15, 0.0044, 0.2044, 0.956, 0.2512],
  [17, -0.0049, 0.1822, 0.5536, 0.1855],
  [15, 0.0004, 0.2104, 0.0873, 0.2697],
  [16, -0.0025, 0.2049, 1.5, 0.1218],
  [15, -0.0017, 0.2134, 0.7447, 0.2269],
  [17, -0.0006, 0.2271, 0.0989, 0.2596],
  [17, -0.004, 0.2281, 0.8973, 0.132],
  [16, -0.0016, 0.2226, 1.503, 0.1158],
  [8, 0.0038, 0.1186, 1.6892, 0.0958],
  [9, 0.0013, 0.1256, 1.1855, 0.1469],
  [18, -0.0028, 0.2159, 0.0504, 0.3552],
  [19, -0.0042, 0.2578, 1.5032, 0.1375],
  [17, 0.0001, 0.259, 0.844, 0.2254],
  [19, -0.0045, 0.2578, 1.6457, 0.1361],
  [18, 0.0012, 0.2174, 0.3508, 0.2575],
  [19, -0.0033, 0.2392, 1.4992, 0.136],
  [17, 0.0046, 0.2245, 0.5191, 0.2188],
  [19, -0.0012, 0.2296, 1.6547, 0.1486],
  [14, -0.0015, 0.1864, 0.6736, 0.2263],
  [13, 0.0039, 0.1703, 1.4953, 0.1068],
  [13, 0.0028, 0.1471, 0.9103, 0.1441],
  [13, 0.0014, 0.1302, 1.6538, 0.0767],
  [12, 0.004, 0.1147, 0.5043, 0.1336],
  [13, 0.0049, 0.1013, 1.4963, 0.0711],
  [13, -0.0044, 0.0992, 1.1592, 0.0707],
  [13, 0.0021, 0.0775, 1.6465, 0.0416],
  [13, 0.0016, 0.0531, 0.8984, 0.0375],
  [7, -0.0042, 0.0478, 0.8361, 0.0408],
];

const MAIN_SERIES_DEFAULT_BARS = [
  [13, -0.0016, 0.091, -0.0038, 0.0604],
  [14, -0.0026, 0.1054, -0.006, 0.0688],
  [14, -0.0026, 0.1308, 0.0019, 0.0967],
  [12, -0.003, 0.1564, -0.0047, 0.1104],
  [26, -0.0022, 0.1283, 0.0041, 0.0963],
  [26, 0.0026, 0.1808, 0.0048, 0.1084],
  [29, -0.0007, 0.2127, 0.0001, 0.145],
  [42, 0.0008, 0.2498, 0.0039, 0.1698],
  [45, 0.0009, 0.3226, -0.0047, 0.2423],
  [45, -0.0023, 0.3777, -0.0032, 0.2193],
  [49, 0.0001, 0.344, -0.0011, 0.2704],
  [45, 0.0034, 0.3976, -0.0043, 0.2855],
  [26, -0.0019, 0.2729, -0.0016, 0.2241],
  [26, 0.0014, 0.2634, -0.0048, 0.1684],
  [26, -0.0002, 0.175, -0.0035, 0.1286],
  [26, 0.0002, 0.129, 0.0056, 0.0859],
  [12, -0.0011, 0.1151, 0.0041, 0.0893],
  [12, 0.0021, 0.1308, 0.0054, 0.0807],
  [14, -0.0025, 0.1572, -0.0059, 0.1113],
  [12, 0.001, 0.188, 0.0008, 0.1092],
  [26, 0.0004, 0.1966, 0.0022, 0.1372],
  [29, 0.0014, 0.2771, -0.002, 0.1919],
  [29, -0.0011, 0.3071, 0.0046, 0.2245],
  [42, -0.0011, 0.3647, 0.0032, 0.2594],
  [45, 0.0025, 0.3757, 0.0035, 0.2692],
  [26, -0.0017, 0.383, 0.0002, 0.2694],
  [26, -0.0003, 0.2456, -0.0048, 0.1509],
  [10, -0.0032, 0.1605, 0.0048, 0.0901],
];

const MAIN_SERIES_CLASSIC_BARS = [
  [13, -0.0016, 0.091, -0.0038, 0.0604],
  [14, -0.0024, 0.1094, 0.001, 0.0827],
  [14, 0.0012, 0.1268, -0.0033, 0.0832],
  [12, -0.0022, 0.1378, -0.0028, 0.1013],
  [26, -0.0015, 0.1514, 0.0021, 0.1033],
  [26, 0.0004, 0.1832, 0.0016, 0.1191],
  [29, 0.0014, 0.2091, 0.0017, 0.1454],
  [42, -0.0013, 0.2535, -0.0019, 0.1416],
  [45, -0.0031, 0.3461, 0.0011, 0.2179],
  [45, -0.0025, 0.3317, 0.0059, 0.2213],
  [49, -0.0011, 0.3511, 0.0025, 0.2447],
  [45, 0.0036, 0.4096, 0.0024, 0.2858],
  [26, -0.0021, 0.3306, 0.0051, 0.1867],
  [26, -0.0009, 0.2511, -0.0025, 0.1869],
  [26, -0.0037, 0.1786, 0.0042, 0.1398],
  [26, 0, 0.1269, -0.0023, 0.0885],
];

async function captureNightDetailed(page, url, trackIndex, barCount, waitForStrings = false) {
  await page.goto(url);
  return page.evaluate(async ({ trackIndex, barCount, waitForStrings }) => {
    const nativeST = window.setTimeout;
    const origSet = AudioParam.prototype.setValueAtTime;
    const origStart = AudioScheduledSourceNode.prototype.start;
    const origCreateOsc = AudioContext.prototype.createOscillator;
    const firstSet = new WeakMap();
    let pianoNotes = [], oscStarts = [], oscCount = 0, nextBarCb = null;

    AudioParam.prototype.setValueAtTime = function (value, startTime) {
      if (value > 0.01 && value < 2) {
        const prev = firstSet.get(this);
        if (!prev) firstSet.set(this, { value, time: startTime });
        else if (prev.value === value && startTime > prev.time && !prev.recorded) {
          prev.recorded = true;
          pianoNotes.push({ time: prev.time, gain: value });
        }
      }
      return origSet.call(this, value, startTime);
    };
    AudioScheduledSourceNode.prototype.start = function (when = 0, ...rest) {
      if (this.constructor.name === "OscillatorNode") oscStarts.push(when);
      return origStart.call(this, when, ...rest);
    };
    AudioContext.prototype.createOscillator = function (...args) {
      oscCount += 1;
      return origCreateOsc.apply(this, args);
    };
    window.setTimeout = (fn, ms, ...args) => {
      if (typeof fn === "function" && fn.name === "scheduleBar") { nextBarCb = fn; return 1; }
      return nativeST(fn, ms, ...args);
    };

    try {
      const { createNightMusic } = await import("/prototype/roomverse-3d/night-score.js?v=auto");
      const eng = createNightMusic();
      if (!eng.start(trackIndex, { playlist: false })) throw new Error("start failed");
      const dl = Date.now() + 20000;
      while (eng.state().bars === 0) {
        if (Date.now() > dl) throw new Error("timeout bar 0");
        await new Promise((r) => nativeST(r, 30));
      }
      if (waitForStrings) {
        while (!eng.state().strings) {
          if (Date.now() > dl) throw new Error("timeout strings");
          await new Promise((r) => nativeST(r, 30));
        }
      }
      const norm = (v) => Number(v.toFixed(4)) + 0;
      const summarize = (b, notesDelta, pNotes, t0Ref) => {
        let leadIdx = 4;
        if (trackIndex === 0) {
          const local = b % (barCount === 16 ? 16 : 28);
          const sec = local < 16
            ? (local < 4 ? 0 : local < 8 ? 1 : local < 12 ? 2 : 3)
            : (local < 20 ? 0 : local < 24 ? 1 : local === 24 ? 2 : local < 27 ? 3 : 0);
          leadIdx = sec === 0 ? 2 : sec === 2 ? 21 : 5;
        }
        const firstComp = pNotes[0] || null;
        const firstLead = pNotes[leadIdx] || null;
        return [
          notesDelta,
          firstComp ? norm(firstComp.time - t0Ref) : null,
          firstComp ? norm(firstComp.gain) : null,
          firstLead ? norm(firstLead.time - t0Ref) : null,
          firstLead ? norm(firstLead.gain) : null,
        ];
      };
      let t0Ref = oscStarts[0];
      const barLen = 4 * (60 / (trackIndex === 1 ? 100 : 84));
      const bars = [summarize(0, eng.state().notes, pianoNotes, t0Ref)];
      const oscs = [oscCount];
      for (let b = 1; b < barCount; b++) {
        const prev = b - 1;
        const posPrev = prev % 42;
        const rit = trackIndex === 1 ? (posPrev >= 40 ? 1 + (posPrev - 40 + 1) * 0.09 : 1) : 1;
        t0Ref += barLen * rit * (trackIndex === 1 ? 1 + 0.014 * Math.sin(prev * 1.3) : 1);
        pianoNotes = [];
        const n0 = eng.state().notes, o0 = oscCount;
        const cb = nextBarCb; nextBarCb = null;
        cb();
        bars.push(summarize(b, eng.state().notes - n0, pianoNotes, t0Ref));
        oscs.push(oscCount - o0);
      }
      const stringsReady = eng.state().strings;
      eng.stop();
      return { bars, oscs, stringsReady };
    } finally {
      AudioParam.prototype.setValueAtTime = origSet;
      AudioScheduledSourceNode.prototype.start = origStart;
      AudioContext.prototype.createOscillator = origCreateOsc;
      window.setTimeout = nativeST;
    }
  }, { trackIndex, barCount, waitForStrings });
}

test("Afternoon Ascending uses real violin pad on bars 6-21 & 24-31 with locked rnd() parity, keeps ?take=classic & Series Night identical to origin/main (8fdce4bd), and falls back cleanly on 503", async ({ page }) => {
  // 1. Default mode: loads real strings in background, locks all 42 bars' piano timing/gain to origin/main, and replaces 4 synth saws/bar on string-pad bars.
  const sunnyDef = await captureNightDetailed(page, "/music-lounge/?lang=zh&take=ascending-v1", 1, 43, true); // take 1 kept by URL since the 2026-12-26 rewrite
  expect(sunnyDef.stringsReady, "Afternoon Ascending default loads real strings").toBe(true);
  expect(sunnyDef.bars.slice(0, 42), "Afternoon Ascending default preserves exact rnd() piano timing/gain on all 42 bars").toEqual(MAIN_SUNNY_BARS);
  expect(sunnyDef.bars[42][0], "bar 42 wraps to bar 0 note count").toBe(MAIN_SUNNY_BARS[0][0]);

  // 2. ?take=classic: zero /audio/strings/ requests, matches origin/main (8fdce4bd) event-for-event.
  const clsReqs = [];
  page.on("request", (req) => clsReqs.push(new URL(req.url()).pathname));
  const sunnyCls = await captureNightDetailed(page, "/music-lounge/?lang=zh&take=classic", 1, 42, false);
  expect(sunnyCls.stringsReady, "classic does not load strings").toBe(false);
  expect(clsReqs.some((u) => u.includes("/audio/strings/"))).toBe(false);
  expect(sunnyCls.bars, "Afternoon Ascending ?take=classic matches origin/main event-for-event").toEqual(MAIN_SUNNY_BARS);

  // Bars 6-21 & 24-31 replace 2 synth STRINGS notes (2 saws each = 4 oscs/bar) with sampled violins.
  for (let b = 0; b < 42; b++) {
    const hasPad = (b >= 6 && b < 22) || (b >= 24 && b < 32);
    expect(sunnyCls.oscs[b] - sunnyDef.oscs[b], `bar ${b} synth STRINGS osc delta`).toBe(hasPad ? 4 : 0);
  }

  // 3. Series Night (TRACKS[0]) default (28 bars) and ?take=classic (16 bars) remain event-for-event identical to origin/main.
  const seriesDef = await captureNightDetailed(page, "/music-lounge/?lang=zh", 0, 28, false);
  const seriesCls = await captureNightDetailed(page, "/music-lounge/?lang=zh&take=classic", 0, 16, false);
  expect(seriesDef.bars, "Series Night default 28 bars match origin/main").toEqual(MAIN_SERIES_DEFAULT_BARS);
  expect(seriesCls.bars, "Series Night classic 16 bars match origin/main").toEqual(MAIN_SERIES_CLASSIC_BARS);

  // 4. 503 fallback on Afternoon Ascending: aborting /audio/strings/** falls back to synth STRINGS with 0 pageerrors.
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  await page.route("**/audio/strings/**", (route) => route.fulfill({ status: 503, body: "unavailable" }));
  const sunny503 = await captureNightDetailed(page, "/music-lounge/?lang=zh&take=ascending-v1", 1, 42, false);
  expect(sunny503.stringsReady, "503 keeps stringsReady false").toBe(false);
  expect(sunny503.bars, "503 falls back cleanly to synth STRINGS matching main").toEqual(MAIN_SUNNY_BARS);
  expect(pageErrors).toEqual([]);
});

test("Afternoon Ascending take 2 plays a written tune: the opening returns unchanged, one top at bar 28, one held last note", async ({ page }) => {
  await page.goto("/music-lounge/?lang=zh");
  const take = await page.evaluate(async () => {
    const { ascendingTake } = await import("/prototype/roomverse-3d/night-score.js?v=auto");
    return JSON.parse(JSON.stringify(ascendingTake));
  });
  expect(take.tune).toHaveLength(42);
  expect(take.level).toHaveLength(42);
  expect(take.tune[24], "bar 0 comes back unchanged at the hilltop").toEqual(take.tune[0]);
  expect(take.tune[26], "bar 2 comes back unchanged").toEqual(take.tune[2]);
  const highest = take.tune.map((bar) => Math.max(0, ...bar.map((n) => n[1])));
  const top = Math.max(...highest);
  expect(highest.filter((h) => h === top), "one highest note").toHaveLength(1);
  expect(highest.indexOf(top)).toBe(28);
  expect(take.level.indexOf(Math.max(...take.level)), "the loudest bar is bar 28").toBe(28);
  expect(take.level.filter((v) => v === Math.max(...take.level))).toHaveLength(1);
  const range = 20 * Math.log10(Math.max(...take.level) / Math.min(...take.level));
  expect(range, "about 8 dB from quietest to loudest bar").toBeGreaterThan(7);
  expect(range).toBeLessThan(10);
  expect(take.tune[41], "ends on one long note").toHaveLength(1);
  expect(take.tune[41][0][2]).toBeGreaterThanOrEqual(4);

  const runA = await captureNightDetailed(page, "/music-lounge/?lang=zh", 1, 42, true);
  const runB = await captureNightDetailed(page, "/music-lounge/?lang=zh", 1, 42, true);
  expect(runA.bars, "the same every time").toEqual(runB.bars);
  expect(runA.bars).not.toEqual(MAIN_SUNNY_BARS);
});
