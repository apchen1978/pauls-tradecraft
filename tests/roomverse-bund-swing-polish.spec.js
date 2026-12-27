import { test, expect } from "@playwright/test";

// Frozen per-bar note counts from origin/main (f7d538f9) for cafe/sound.js TRACKS[0-3].
const MAIN_CAFE_BAR_NOTES = {
  0: [10, 9, 9, 9, 10, 9, 9, 9, 9, 9, 10, 10, 9, 9, 10, 9, 10, 10], // 慢板 (18 bars)
  1: [16, 16, 16, 16, 16, 16, 16, 17, 16, 16, 16, 16, 16, 16, 16, 16, 17, 17], // 午後弄堂 (18 bars)
  2: [16, 16, 16, 17, 16, 16, 16, 16, 17, 17, 17, 17, 16, 17, 16, 16, 17, 17], // 夜色外灘 (18 bars)
  3: [
    18, 17, 18, 18, 18, 18, 18, 18,
    18, 17, 18, 18, 18, 18, 18, 18,
    14, 15, 14, 15, 14, 14, 15, 14,
    24, 22, 24, 24, 24, 24, 24, 24,
  ], // 十里洋場 classic (32 bars)
};

// Frozen per-bar note counts from #1250 (3aa0ccf6) for 26-bar Adagio without strings pad.
const PR_I2_ADAGIO_BAR_NOTES = [
  10, 9, 9, 9, 10, 9, 9, 9, 9, 9, 10, 10, 9, 9, 10, 9,
  9, 10, 9, 9, 10, 9, 10, 9, 10, 10,
];

async function stepCafeTrack(page, url, trackIndex, barCount, { waitForStrings = false } = {}) {
  await page.goto(url);
  return page.evaluate(async ({ idx, count, waitStrings }) => {
    const nativeSetTimeout = window.setTimeout;
    const origOsc = AudioContext.prototype.createOscillator;
    const origBuf = AudioContext.prototype.createBufferSource;
    let oscCount = 0;
    let bufCount = 0;
    let nextBarCb = null;

    AudioContext.prototype.createOscillator = function (...args) {
      oscCount += 1;
      return origOsc.apply(this, args);
    };
    AudioContext.prototype.createBufferSource = function (...args) {
      bufCount += 1;
      return origBuf.apply(this, args);
    };
    window.setTimeout = (fn, ms, ...args) => {
      if (typeof fn === "function" && fn.name === "scheduleBar") {
        nextBarCb = fn;
        return 1;
      }
      return nativeSetTimeout(fn, ms, ...args);
    };

    try {
      const { createRoomSound } = await import("/prototype/roomverse-3d/cafe/sound.js?v=auto");
      const engine = createRoomSound();
      const startedAt = performance.now();
      if (!engine.start(idx, false, { vinyl: false })) throw new Error("cafe sound failed to start");

      const deadline = Date.now() + 20000;
      while (engine.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
      }
      const bar0ElapsedMs = performance.now() - startedAt;

      if (waitStrings) {
        const sDeadline = Date.now() + 20000;
        while (!engine.state().strings) {
          if (Date.now() > sDeadline) throw new Error("timed out waiting for strings");
          await new Promise((r) => nativeSetTimeout(r, 30));
        }
      }

      const perBarNotes = [engine.state().notes];
      const perBarOscs = [oscCount];
      const perBarBufs = [bufCount];
      while (engine.state().bars < count) {
        if (!nextBarCb) throw new Error(`missing scheduleBar callback at bar ${engine.state().bars}`);
        const cb = nextBarCb;
        nextBarCb = null;
        const n0 = engine.state().notes;
        const o0 = oscCount;
        const b0 = bufCount;
        cb();
        perBarNotes.push(engine.state().notes - n0);
        perBarOscs.push(oscCount - o0);
        perBarBufs.push(bufCount - b0);
      }

      engine.stop();
      return { perBarNotes, perBarOscs, perBarBufs, bar0ElapsedMs };
    } finally {
      AudioContext.prototype.createOscillator = origOsc;
      AudioContext.prototype.createBufferSource = origBuf;
      window.setTimeout = nativeSetTimeout;
    }
  }, { idx: trackIndex, count: barCount, waitStrings: waitForStrings });
}

test("Bund Swing plays 48 bars (bridge + finale) deterministically while keeping bars 0-31, ?take=classic (32 bars), and tracks 0-2 identical to main (f7d538f9)", async ({ page }) => {
  // 1. Bund Swing (track 3): default 48 bars + bar 48 wrap vs ?take=classic 32 bars + bar 32 wrap
  const bundDefault1 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 3, 49);
  const bundDefault2 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 3, 49);
  const bundClassic = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=classic", 3, 33);

  // Deterministic across runs (compare event arrays, excluding wall-clock bar0ElapsedMs).
  expect({ n: bundDefault1.perBarNotes, o: bundDefault1.perBarOscs, b: bundDefault1.perBarBufs }).toEqual({
    n: bundDefault2.perBarNotes, o: bundDefault2.perBarOscs, b: bundDefault2.perBarBufs,
  });

  // ?take=classic (32 bars) and default bars 0-31 match frozen origin/main (f7d538f9) counts bar-by-bar.
  expect(bundClassic.perBarNotes.slice(0, 32), "classic 32-bar note counts match origin/main").toEqual(MAIN_CAFE_BAR_NOTES[3]);
  expect(bundDefault1.perBarNotes.slice(0, 32), "default bars 0-31 note counts match origin/main").toEqual(MAIN_CAFE_BAR_NOTES[3]);

  const tuneCounts = [6, 5, 6, 6, 6, 6, 6, 6];
  for (let bar = 0; bar < 32; bar += 1) {
    const chorus = Math.floor(bar / 8) % 4;
    const leadVoices = chorus === 2 ? 0 : chorus === 3 ? 2 : 1;
    const expectedExtraBufs = 4 + tuneCounts[bar % 8] * leadVoices;
    expect(bundDefault1.perBarOscs[bar] - bundClassic.perBarOscs[bar], `bar ${bar} upright bass 2nd harmonic`).toBe(4);
    expect(bundDefault1.perBarBufs[bar] - bundClassic.perBarBufs[bar], `bar ${bar} pluck clicks + breath puffs`).toBe(expectedExtraBufs);
  }

  // Bars 32-35 (stop-time bridge): beat-1 chord(4) + bass(1) + optional punct(0/1) + solo trumpet(4,3,4,4) = 9, 9, 9, 10
  expect(bundDefault1.perBarNotes.slice(32, 36), "bars 32-35 stop-time bridge note counts").toEqual([9, 9, 9, 10]);
  // Bars 36-39 (walking push + reed re-entry): stabs(8) + walk(4) + trumpet(6,6,6,7) + reed(0,6,6,7) = 18, 24, 24, 26
  expect(bundDefault1.perBarNotes.slice(36, 40), "bars 36-39 bridge push note counts").toEqual([18, 24, 24, 26]);
  // Bars 40-46 (3-voice finale): stabs(8) + walk(4) + 3 voices * tuneCounts[0..6] = 30, 27, 30, 30, 30, 30, 30
  expect(bundDefault1.perBarNotes.slice(40, 47), "bars 40-46 three-voice finale note counts").toEqual([30, 27, 30, 30, 30, 30, 30]);
  // Bar 47 (F6 resolving end): chord(4) + bass(1) + 3 sustained F5 voices(3) = 8
  expect(bundDefault1.perBarNotes[47], "bar 47 F6 resolution note count").toBe(8);

  // Seamless loop wrap: bar 48 -> bar 0 (default), bar 32 -> bar 0 (classic).
  expect(bundDefault1.perBarNotes[48], "default bar 48 wraps to bar 0").toBe(MAIN_CAFE_BAR_NOTES[3][0]);
  expect(bundDefault1.perBarOscs[48], "default bar 48 oscs wrap to bar 0").toBe(bundDefault1.perBarOscs[0]);
  expect(bundClassic.perBarNotes[32], "classic bar 32 wraps to bar 0").toBe(MAIN_CAFE_BAR_NOTES[3][0]);

  // 2. Track 0 (Adagio / Morning Light): default 26 bars (bars 0-15 and 20-25 identical to #1250, bars 16-19 add +2 CC0 violin pad notes,
  // wrap at 26) vs ?take=classic 18 bars identical to origin/main (d5c35f48 / f7d538f9).
  // Take 5 (Paul 2026-12-26, a written tune) is checked in its own test below; ?take=adagio-v4 keeps the take these counts describe.
  const adagioDef1 = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=adagio-v4", 0, 27, { waitForStrings: true });
  const adagioDef2 = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=adagio-v4", 0, 27, { waitForStrings: true });
  const adagioCls = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=classic", 0, 19);
  expect({ n: adagioDef1.perBarNotes, o: adagioDef1.perBarOscs, b: adagioDef1.perBarBufs }, "Adagio default is deterministic across runs").toEqual({
    n: adagioDef2.perBarNotes, o: adagioDef2.perBarOscs, b: adagioDef2.perBarBufs,
  });
  expect(adagioDef1.perBarNotes.slice(0, 16), "Adagio default bars 0-15 match #1250 note counts").toEqual(PR_I2_ADAGIO_BAR_NOTES.slice(0, 16));
  expect(adagioDef1.perBarNotes.slice(16, 20), "Adagio default bars 16-19 add +2 violin pad notes over #1250").toEqual(
    PR_I2_ADAGIO_BAR_NOTES.slice(16, 20).map((n) => n + 2),
  );
  expect(adagioDef1.perBarNotes.slice(20, 26), "Adagio default bars 20-25 match #1250 note counts").toEqual(PR_I2_ADAGIO_BAR_NOTES.slice(20, 26));
  expect(adagioCls.perBarNotes.slice(0, 18), "Adagio classic 18-bar note counts match origin/main").toEqual(MAIN_CAFE_BAR_NOTES[0]);
  for (let bar = 0; bar < 16; bar += 1) {
    expect(adagioDef1.perBarOscs[bar] - adagioCls.perBarOscs[bar], `Adagio bar ${bar} warm bass 2nd harmonic (+2)`).toBe(2);
    expect(adagioDef1.perBarBufs[bar] - adagioCls.perBarBufs[bar], `Adagio bar ${bar} no pluck click buffers`).toBe(0);
  }
  expect(adagioDef1.perBarOscs[24] - adagioCls.perBarOscs[16], "Adagio cadence bar 24 warm bass (+2)").toBe(2);
  expect(adagioDef1.perBarOscs[25] - adagioCls.perBarOscs[17], "Adagio cadence bar 25 warm bass (+2)").toBe(2);
  expect(adagioDef1.perBarOscs[26], "Adagio default bar 26 wraps to bar 0 osc count").toBe(adagioDef1.perBarOscs[0]);
  expect(adagioCls.perBarOscs[18], "Adagio classic bar 18 wraps to bar 0 osc count").toBe(adagioCls.perBarOscs[0]);

  // 3. Track 1 (Afternoon Alley, PR-K2b): default 26 bars (bars 0-15 identical to #1267, 8-bar bossa chromatic-descending extension 16-23,
  // shifted 2-bar cadence 24-25, wrap at 26) vs ?take=classic 18 bars identical to pre-#1267 origin/main (3cad9d1f).
  const alleyDef1 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 1, 27);
  const alleyDef2 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 1, 27);
  const alleyCls = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=classic", 1, 19);
  expect({ n: alleyDef1.perBarNotes, o: alleyDef1.perBarOscs, b: alleyDef1.perBarBufs }, "Afternoon Alley default is deterministic").toEqual({
    n: alleyDef2.perBarNotes, o: alleyDef2.perBarOscs, b: alleyDef2.perBarBufs,
  });
  expect(alleyDef1.perBarNotes.slice(0, 16), "Afternoon Alley default bars 0-15 match #1267 note counts").toEqual(MAIN_CAFE_BAR_NOTES[1].slice(0, 16));
  expect(alleyCls.perBarNotes.slice(0, 18), "Afternoon Alley classic 18-bar note counts match origin/main").toEqual(MAIN_CAFE_BAR_NOTES[1]);
  for (let bar = 0; bar < 16; bar += 1) {
    expect(alleyDef1.perBarOscs[bar] - alleyCls.perBarOscs[bar], `Afternoon Alley bar ${bar} bossa bass 2nd harmonic (+4)`).toBe(4);
    expect(alleyDef1.perBarBufs[bar] - alleyCls.perBarBufs[bar], `Afternoon Alley bar ${bar} no pluck click buffers`).toBe(0);
  }
  for (let bar = 16; bar < 24; bar += 1) {
    expect(alleyDef1.perBarNotes[bar], `Afternoon Alley extension bar ${bar} density >= 15`).toBeGreaterThanOrEqual(15);
    expect(alleyDef1.perBarNotes[bar], `Afternoon Alley extension bar ${bar} density <= 18`).toBeLessThanOrEqual(18);
    expect(alleyDef1.perBarOscs[bar], `Afternoon Alley extension bar ${bar} bossa bass oscs (8)`).toBe(8);
  }
  expect(alleyDef1.perBarNotes.slice(24, 26), "Afternoon Alley shifted cadence bars 24-25 match origin/main bars 16-17").toEqual(MAIN_CAFE_BAR_NOTES[1].slice(16, 18));
  expect(alleyDef1.perBarOscs[26], "Afternoon Alley bar 26 wraps to bar 0 osc count").toBe(alleyDef1.perBarOscs[0]);
  expect(alleyCls.perBarOscs[18], "Afternoon Alley classic bar 18 wraps to bar 0 osc count").toBe(alleyCls.perBarOscs[0]);

  // 4. Track 2 (Bund at Night, PR-K1b): default 26 bars (bars 0-15 identical to #1263, 8-bar deceptive/relative-major extension 16-23,
  // shifted 2-bar cadence 24-25, wrap at 26) vs ?take=classic 18 bars identical to origin/main before #1263.
  const BUND_NIGHT_HORN_COUNTS = { 3: 2, 7: 3, 8: 2, 9: 2, 10: 2, 11: 3, 15: 2, 18: 2, 19: 2, 23: 2, 25: 1 };
  const nightDef1 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 2, 27);
  const nightDef2 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 2, 27);
  const nightCls = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=classic", 2, 19);
  expect({ n: nightDef1.perBarNotes, o: nightDef1.perBarOscs, b: nightDef1.perBarBufs }, "Bund at Night default is deterministic").toEqual({
    n: nightDef2.perBarNotes, o: nightDef2.perBarOscs, b: nightDef2.perBarBufs,
  });
  expect(nightCls.perBarNotes.slice(0, 18), "Bund at Night classic matches origin/main note counts").toEqual(MAIN_CAFE_BAR_NOTES[2]);
  for (let bar = 0; bar < 16; bar += 1) {
    const hornNotes = BUND_NIGHT_HORN_COUNTS[bar] ?? 0;
    expect(nightDef1.perBarNotes[bar], `Bund at Night bar ${bar} note count (+${hornNotes} horn)`).toBe(MAIN_CAFE_BAR_NOTES[2][bar] + hornNotes);
    expect(nightDef1.perBarOscs[bar] - nightCls.perBarOscs[bar], `Bund at Night bar ${bar} warm bass (+4) + horn oscs (+${hornNotes * 3})`).toBe(4 + hornNotes * 3);
  }
  for (let bar = 16; bar < 24; bar += 1) {
    const hornNotes = BUND_NIGHT_HORN_COUNTS[bar] ?? 0;
    expect(nightDef1.perBarNotes[bar] - hornNotes, `Bund at Night extension bar ${bar} base chord+bass+sparse density`).toBeGreaterThanOrEqual(15);
    expect(nightDef1.perBarNotes[bar] - hornNotes, `Bund at Night extension bar ${bar} base density bounded`).toBeLessThanOrEqual(18);
    expect(nightDef1.perBarOscs[bar], `Bund at Night extension bar ${bar} warm bass (8) + horn oscs`).toBe(8 + hornNotes * 3);
  }
  expect(nightDef1.perBarNotes[24], "Bund at Night shifted cadence bar 24 note count").toBe(MAIN_CAFE_BAR_NOTES[2][16]);
  expect(nightDef1.perBarNotes[25], "Bund at Night shifted cadence bar 25 note count (+1 horn)").toBe(MAIN_CAFE_BAR_NOTES[2][17] + 1);
  expect(nightDef1.perBarOscs[26], "Bund at Night bar 26 wraps to bar 0 osc count").toBe(nightDef1.perBarOscs[0]);
  expect(nightCls.perBarOscs[18], "Bund at Night classic bar 18 wraps to bar 0 osc count").toBe(nightCls.perBarOscs[0]);
});

// Adagio take 5 (Paul 2026-12-26: rework 慢板 the way 追劇夜 is built): every bar's tune is written, so the take plays the same notes every time,
// it is still 26 bars and wraps to bar 0, and the quiet first bars carry fewer notes than the swell (bars 20-22, the tune doubled an octave down).
test("Adagio take 5 plays its written 26-bar score deterministically and swells once", async ({ page }) => {
  test.setTimeout(240000);
  const take1 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 0, 27, { waitForStrings: true });
  const take2 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 0, 27, { waitForStrings: true });
  expect({ n: take1.perBarNotes, o: take1.perBarOscs, b: take1.perBarBufs }, "Adagio take 5 is deterministic across runs").toEqual({
    n: take2.perBarNotes, o: take2.perBarOscs, b: take2.perBarBufs,
  });
  expect(take1.perBarNotes.every((n) => n > 0), "every bar plays").toBe(true);
  expect(take1.perBarOscs[26], "bar 26 wraps to bar 0").toBe(take1.perBarOscs[0]);
  expect(take1.perBarNotes[26], "bar 26 wraps to bar 0 notes").toBe(take1.perBarNotes[0]);
  const intro = Math.max(...take1.perBarNotes.slice(0, 4)), swell = Math.min(...take1.perBarNotes.slice(20, 23));
  expect(swell, "the swell carries more notes than the opening bars").toBeGreaterThan(intro);
});

// Frozen per-bar baseline from origin/main (b0311b7e) for Bund at Night (cafe/sound.js TRACKS[2], 18 bars):
// [notes, firstChordOffsetSec, firstChordGain, firstMelodyOffsetSec, firstMelodyGain]
const MAIN_BUND_NIGHT_BARS = [
  [16, 0, 0.256, 0.4548, 0.224],
  [16, 0, 0.256, 0.8371, 0.224],
  [16, 0, 0.256, 0.7677, 0.224],
  [17, 0, 0.256, 0.6306, 0.224],
  [16, 0, 0.256, 0.7235, 0.224],
  [16, 0, 0.256, 0.628, 0.224],
  [16, 0, 0.256, 0.4615, 0.224],
  [16, 0, 0.256, 0.6393, 0.224],
  [17, 0, 0.256, 0.5359, 0.224],
  [17, 0, 0.256, 0.4949, 0.224],
  [17, 0, 0.256, 0.5201, 0.224],
  [17, 0, 0.256, 0.5961, 0.224],
  [16, 0, 0.256, 0.7556, 0.224],
  [17, 0, 0.256, 0.6209, 0.224],
  [16, 0, 0.256, 0.4654, 0.224],
  [16, 0, 0.256, 0.721, 0.224],
  [17, 0, 0.256, 0, 0.24],
  [17, 0, 0.256, 0, 0.24],
];

test("Bund at Night ?take=classic matches frozen origin/main (b0311b7e) per-bar chord and melody timing/gain to 4 decimals", async ({ page }) => {
  await page.goto("/music-lounge/?lang=zh&take=classic");
  const bars = await page.evaluate(async () => {
    const nativeSetTimeout = window.setTimeout;
    const origSet = AudioParam.prototype.setValueAtTime;
    const origStart = AudioScheduledSourceNode.prototype.start;
    const firstSet = new WeakMap();
    let pianoNotes = [];
    let oscStarts = [];
    let nextBarCb = null;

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
    window.setTimeout = (fn, ms, ...args) => {
      if (typeof fn === "function" && fn.name === "scheduleBar") { nextBarCb = fn; return 1; }
      return nativeSetTimeout(fn, ms, ...args);
    };

    try {
      const { createRoomSound } = await import("/prototype/roomverse-3d/cafe/sound.js?v=auto");
      const engine = createRoomSound();
      if (!engine.start(2, false, { vinyl: false })) throw new Error("cafe sound failed to start");
      const deadline = Date.now() + 20000;
      while (engine.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
      }
      const BAR_LEN = (4 * 60) / 66;
      const t0Bar0 = oscStarts[0];
      const summarize = (notesDelta, pNotes, t0Ref) => {
        const c0 = pNotes[0], m0 = pNotes[10];
        return [
          notesDelta,
          Number((c0.time - t0Ref).toFixed(4)) + 0,
          Number(c0.gain.toFixed(4)) + 0,
          Number((m0.time - t0Ref).toFixed(4)) + 0,
          Number(m0.gain.toFixed(4)) + 0,
        ];
      };
      const out = [summarize(engine.state().notes, pianoNotes, t0Bar0)];
      for (let b = 1; b < 18; b += 1) {
        pianoNotes = [];
        const n0 = engine.state().notes;
        const cb = nextBarCb; nextBarCb = null;
        cb();
        out.push(summarize(engine.state().notes - n0, pianoNotes, t0Bar0 + b * BAR_LEN));
      }
      engine.stop();
      return out;
    } finally {
      AudioParam.prototype.setValueAtTime = origSet;
      AudioScheduledSourceNode.prototype.start = origStart;
      window.setTimeout = nativeSetTimeout;
    }
  });
  expect(bars, "Bund at Night ?take=classic matches frozen origin/main timing & gain").toEqual(MAIN_BUND_NIGHT_BARS);
});

// Frozen per-bar baseline from origin/main (3cad9d1f) for Afternoon Alley (cafe/sound.js TRACKS[1], 18 bars):
// [notes, firstChordOffsetSec, firstChordGain, firstMelodyOffsetSec, firstMelodyGain]
const MAIN_ALLEY_BARS = [
  [16, 0, 0.256, 0.4055, 0.224],
  [16, 0, 0.256, 0.7285, 0.224],
  [16, 0, 0.256, 0.4182, 0.224],
  [16, 0, 0.256, 0.4449, 0.224],
  [16, 0, 0.256, 0.733, 0.224],
  [16, 0, 0.256, 0.5971, 0.224],
  [16, 0, 0.256, 0.5923, 0.224],
  [17, 0, 0.256, 0.642, 0.224],
  [16, 0, 0.256, 0.5276, 0.224],
  [16, 0, 0.256, 0.4514, 0.224],
  [16, 0, 0.256, 0.6993, 0.224],
  [16, 0, 0.256, 0.5907, 0.224],
  [16, 0, 0.256, 0.6347, 0.224],
  [16, 0, 0.256, 0.5928, 0.224],
  [16, 0, 0.256, 0.722, 0.224],
  [16, 0, 0.256, 0.5307, 0.224],
  [17, 0, 0.256, 0, 0.24],
  [17, 0, 0.256, 0, 0.24],
];

test("Afternoon Alley ?take=classic matches frozen origin/main (3cad9d1f) per-bar chord and melody timing/gain to 4 decimals", async ({ page }) => {
  await page.goto("/music-lounge/?lang=zh&take=classic");
  const bars = await page.evaluate(async () => {
    const nativeSetTimeout = window.setTimeout;
    const origSet = AudioParam.prototype.setValueAtTime;
    const origStart = AudioScheduledSourceNode.prototype.start;
    const firstSet = new WeakMap();
    let pianoNotes = [];
    let oscStarts = [];
    let nextBarCb = null;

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
    window.setTimeout = (fn, ms, ...args) => {
      if (typeof fn === "function" && fn.name === "scheduleBar") { nextBarCb = fn; return 1; }
      return nativeSetTimeout(fn, ms, ...args);
    };

    try {
      const { createRoomSound } = await import("/prototype/roomverse-3d/cafe/sound.js?v=auto");
      const engine = createRoomSound();
      if (!engine.start(1, false, { vinyl: false })) throw new Error("cafe sound failed to start");
      const deadline = Date.now() + 20000;
      while (engine.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
      }
      const BAR_LEN = (4 * 60) / 74;
      const t0Bar0 = oscStarts[0];
      const summarize = (notesDelta, pNotes, t0Ref) => {
        const c0 = pNotes[0], m0 = pNotes[10];
        return [
          notesDelta,
          Number((c0.time - t0Ref).toFixed(4)) + 0,
          Number(c0.gain.toFixed(4)) + 0,
          Number((m0.time - t0Ref).toFixed(4)) + 0,
          Number(m0.gain.toFixed(4)) + 0,
        ];
      };
      const out = [summarize(engine.state().notes, pianoNotes, t0Bar0)];
      for (let b = 1; b < 18; b += 1) {
        pianoNotes = [];
        const n0 = engine.state().notes;
        const cb = nextBarCb; nextBarCb = null;
        cb();
        out.push(summarize(engine.state().notes - n0, pianoNotes, t0Bar0 + b * BAR_LEN));
      }
      engine.stop();
      return out;
    } finally {
      AudioParam.prototype.setValueAtTime = origSet;
      AudioScheduledSourceNode.prototype.start = origStart;
      window.setTimeout = nativeSetTimeout;
    }
  });
  expect(bars, "Afternoon Alley ?take=classic matches frozen origin/main timing & gain").toEqual(MAIN_ALLEY_BARS);
});

test("Adagio violin pad loads in background after click, never blocks bar 0, degrades cleanly on 503, and stays off for ?take=classic and tracks 1-3", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(String(err)));

  // 1. Zero /audio/strings/ requests before click; requests fire only after clicking Adagio.
  const stringUrls = [];
  page.on("request", (req) => {
    if (req.url().includes("/audio/strings/")) stringUrls.push(req.url());
  });
  await page.goto("/music-lounge/?lang=zh");
  await page.waitForTimeout(400);
  expect(stringUrls.length, "no /audio/strings/ requests before click").toBe(0);

  await page.locator('[data-track="adagio"] .play-button').click();
  await page.waitForFunction(() => document.getElementById("player-status")?.textContent === "播放中", { timeout: 20000 });
  await expect.poll(() => stringUrls.length, { timeout: 10000, message: "strings samples load in background after click" }).toBeGreaterThan(0);
  await page.locator("#player-stop").click();

  // 2. ?take=classic and tracks 1-3 trigger ZERO /audio/strings/ requests.
  stringUrls.length = 0;
  await stepCafeTrack(page, "/music-lounge/?lang=zh&take=classic", 0, 4);
  for (const idx of [1, 2, 3]) await stepCafeTrack(page, "/music-lounge/?lang=zh", idx, 4);
  expect(stringUrls.length, "classic and tracks 1-3 never request /audio/strings/").toBe(0);

  // 3. Delayed /audio/strings/ (5s) does NOT delay bar 0 scheduling.
  await page.route("**/audio/strings/**", async (route) => {
    await new Promise((r) => setTimeout(r, 5000));
    await route.fulfill({ status: 503, body: "" });
  });
  const delayed = await stepCafeTrack(page, "/music-lounge/?lang=zh", 0, 2);
  expect(delayed.bar0ElapsedMs, "bar 0 schedules without waiting for 5s delayed strings").toBeLessThan(4000);
  await page.unroute("**/audio/strings/**");

  // 4. Blocked /audio/strings/ (503) degrades cleanly: 0 pageerror, all 26 bars match #1250 note counts. (take 4 at ?take=adagio-v4; take 5 has its own test)
  await page.route("**/audio/strings/**", (route) => route.fulfill({ status: 503, body: "" }));
  const fallback = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=adagio-v4", 0, 26);
  expect(fallback.perBarNotes, "503 strings fallback matches #1250 26-bar note counts").toEqual(PR_I2_ADAGIO_BAR_NOTES);
  expect(pageErrors, "0 pageerrors across all strings-pad scenarios").toEqual([]);
});
