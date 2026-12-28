import { test, expect } from "@playwright/test";

// Frozen per-bar baseline from origin/main (fb3fae5a) for kitchen/sound.js (Bay Area Afternoon, 24 bars):
// [notes, firstCompOffsetSec, firstCompGain, firstMelodyOffsetSec, firstMelodyGain]
const MAIN_BAY_BARS = [
  [13, 0.0015, 0.1772, null, null],
  [13, 0.003, 0.1711, null, null],
  [26, 0.0044, 0.1849, 0.0067, 0.2585],
  [22, -0.0029, 0.1676, 0.0042, 0.3123],
  [26, -0.0023, 0.1796, 0.0119, 0.3118],
  [22, 0.0041, 0.1803, 0.0118, 0.2985],
  [26, 0.0037, 0.1952, 0.0108, 0.3118],
  [22, 0.0017, 0.1872, 0.0065, 0.2596],
  [26, 0.0011, 0.2021, 0.0044, 0.2855],
  [22, -0.0035, 0.198, 0.0068, 0.3077],
  [26, 0.0021, 0.1861, 0.0047, 0.3114],
  [22, 0.0013, 0.1974, 0.0124, 0.2669],
  [26, 0.0038, 0.1716, 0.0114, 0.2637],
  [22, 0.0016, 0.1923, 0.0052, 0.2735],
  [26, -0.0023, 0.1727, 0.0032, 0.288],
  [24, 0.0046, 0.1865, 0.0123, 0.2794],
  [26, 0.0042, 0.1992, 0.0094, 0.305],
  [22, -0.001, 0.1821, 0.0047, 0.2637],
  [26, -0.0049, 0.1873, 0.0059, 0.2811],
  [22, -0.0038, 0.1834, 0.0121, 0.2677],
  [26, -0.0009, 0.1979, 0.0057, 0.2631],
  [22, -0.0024, 0.1877, 0.0037, 0.301],
  [26, -0.0033, 0.177, 0.0128, 0.2796],
  [24, -0.0046, 0.2042, 0.0036, 0.3076],
];

async function stepBayRecord(page, url, barCount) {
  await page.goto(url);
  return page.evaluate(async ({ count }) => {
    const nativeSetTimeout = window.setTimeout;
    const origSet = AudioParam.prototype.setValueAtTime;
    const origStart = AudioScheduledSourceNode.prototype.start;
    const seenParams = new WeakSet();
    let pianoNotes = [];
    let bassStarts = [];
    let nextBarCb = null;

    AudioParam.prototype.setValueAtTime = function (value, startTime) {
      if (value > 0.01 && value < 2 && !seenParams.has(this)) {
        seenParams.add(this);
        pianoNotes.push({ time: startTime, gain: value });
      }
      return origSet.call(this, value, startTime);
    };
    AudioScheduledSourceNode.prototype.start = function (when = 0, ...rest) {
      if (this.constructor.name === "OscillatorNode") bassStarts.push(when);
      return origStart.call(this, when, ...rest);
    };
    window.setTimeout = (fn, ms, ...args) => {
      if (typeof fn === "function" && fn.name === "scheduleBar") {
        nextBarCb = fn;
        return 1;
      }
      return nativeSetTimeout(fn, ms, ...args);
    };

    try {
      const { createBayRecord } = await import("/prototype/roomverse-3d/kitchen/sound.js?v=auto");
      const engine = createBayRecord();
      if (!engine.start()) throw new Error("Bay record failed to start");

      const deadline = Date.now() + 20000;
      while (engine.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
      }

      // The EP03 take anchors its first piano note 5 ms after the downbeat.
      const classic = new URLSearchParams(location.search).get("take") === "classic";
      const extractBar = (notesDelta, pNotes, oscs, hasDrums) => {
        // In bars >= 2, kick (2 oscs) + rim (3 oscs) precede bass(at(0)) -> index 5 is exact bass(at(0)).
        // In bars 0-1, bass(at(0)) is index 0.
        const t0 = classic ? oscs[hasDrums ? 5 : 0] : pNotes[0].time - 0.005;
        const first = pNotes[0];
        const mel0 = pNotes[9] || null;
        return {
          t0,
          notes: notesDelta,
          rollMs: pNotes.slice(1, 5).map((p, j) => Math.round((p.time - pNotes[j].time) * 1000)),
          voices: pNotes.length,
          firstOffset: Number((first.time - t0).toFixed(4)),
          firstGain: Number(first.gain.toFixed(4)),
          mel0Offset: mel0 ? Number((mel0.time - t0).toFixed(4)) : null,
          mel0Gain: mel0 ? Number(mel0.gain.toFixed(4)) : null,
        };
      };

      const bars = [extractBar(engine.state().notes, pianoNotes, bassStarts, false)];
      for (let b = 1; b < count; b += 1) {
        if (!nextBarCb) throw new Error(`missing scheduleBar callback at bar ${b}`);
        pianoNotes = [];
        bassStarts = [];
        const n0 = engine.state().notes;
        const cb = nextBarCb;
        nextBarCb = null;
        cb();
        const section = b % 24;
        bars.push(extractBar(engine.state().notes - n0, pianoNotes, bassStarts, section >= 2));
      }

      engine.stop();
      return bars;
    } finally {
      AudioParam.prototype.setValueAtTime = origSet;
      AudioScheduledSourceNode.prototype.start = origStart;
      window.setTimeout = nativeSetTimeout;
    }
  }, { count: barCount });
}

test("West Coast Sun uses the EP03 voicings and timing while keeping the classic score intact", async ({ page }) => {
  const def1 = await stepBayRecord(page, "/music-lounge/?lang=zh", 25);
  const def2 = await stepBayRecord(page, "/music-lounge/?lang=zh", 25);
  const cls = await stepBayRecord(page, "/music-lounge/?lang=zh&take=classic", 25);

  // Deterministic across runs (compare structural fields, excluding absolute AudioContext clock t0).
  const stripT0 = (rows) => rows.map(({ t0: _t0, ...rest }) => rest);
  expect(stripT0(def1), "default is deterministic across runs").toEqual(stripT0(def2));

  // ?take=classic matches frozen origin/main (fb3fae5a) on all 24 bars.
  for (let b = 0; b < 24; b += 1) {
    const [notes, firstOffset, firstGain, mel0Offset, mel0Gain] = MAIN_BAY_BARS[b];
    expect(cls[b].notes, `classic bar ${b} notes`).toBe(notes);
    expect(cls[b].firstOffset, `classic bar ${b} first comp offset`).toBe(firstOffset);
    expect(cls[b].firstGain, `classic bar ${b} first comp gain`).toBe(firstGain);
    expect(cls[b].mel0Offset, `classic bar ${b} first melody offset`).toBe(mel0Offset);
    expect(cls[b].mel0Gain, `classic bar ${b} first melody gain`).toBe(mel0Gain);
  }

  // Timing and chord attacks from the approved 24-bar arrangement, including
  // both breaths, the final ritardando and the wrap back to the opening.
  const lengths = [
    1.018, 1.01, 1, 0.998, 0.995, 0.997, 1.003, 1.017, 0.994, 0.99, 0.994, 1.02,
    1.013, 1, 0.996, 1.014, 0.993, 0.99, 0.996, 1.025, 1.018, 1.011, 1.042, 1.115,
  ];
  const voices = [11, 10, 15, 16, 15, 19, 15, 16, 15, 19, 15, 11, 13, 15, 15, 17, 13, 17, 14, 14, 12, 11, 15, 23];
  const baseBarSec = 4 * 60 / 92;
  for (let b = 0; b < 24; b++) {
    const roll = b === 0 ? [48, 44, 35, 26] : b === 1 ? [37, 34, 27, 21] : b % 2 ? [26, 38, 27, 23] : [23, 29, 24, 20];
    expect(def1[b].rollMs, 'chord spacing at bar ' + b).toEqual(roll);
    expect(def1[b].voices, 'piano attacks at bar ' + b).toBe(voices[b]);
    expect(def1[b + 1].t0 - def1[b].t0, 'bar length ' + b).toBeCloseTo(baseBarSec * lengths[b], 3);
  }
  expect(def1[24].rollMs).toEqual(def1[0].rollMs);
  expect(def1[24].voices).toBe(def1[0].voices);
  expect(cls[24].t0 - cls[23].t0, "classic bar 23 duration remains 1.00x").toBeCloseTo(baseBarSec, 3);
});

async function bayPianoBars(page, url, barCount) {
  await page.goto(url);
  return page.evaluate(async ({ count }) => {
    const nativeSetTimeout = window.setTimeout;
    const origSet = AudioParam.prototype.setValueAtTime;
    const seen = new WeakSet();
    let notes = [];
    let nextBarCb = null;
    AudioParam.prototype.setValueAtTime = function (value, startTime) {
      if (value > 0.01 && value < 2 && !seen.has(this)) { seen.add(this); notes.push([startTime, value]); }
      return origSet.call(this, value, startTime);
    };
    window.setTimeout = (fn, ms, ...args) => {
      if (typeof fn === "function" && fn.name === "scheduleBar") { nextBarCb = fn; return 1; }
      return nativeSetTimeout(fn, ms, ...args);
    };
    try {
      const { createBayRecord, bayTake } = await import("/prototype/roomverse-3d/kitchen/sound.js?v=auto");
      const engine = createBayRecord();
      if (!engine.start()) throw new Error("Bay record failed to start");
      const deadline = Date.now() + 20000;
      while (engine.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
      }
      const take = (rows) => { const t0 = rows[0][0]; return rows.map(([t, g]) => [Number((t - t0).toFixed(4)), Number(g.toFixed(4))]); };
      const bars = [take(notes)];
      for (let b = 1; b < count; b += 1) {
        notes = [];
        const cb = nextBarCb; nextBarCb = null; cb();
        bars.push(take(notes));
      }
      engine.stop();
      return { bars, level: bayTake.level };
    } finally {
      AudioParam.prototype.setValueAtTime = origSet;
      window.setTimeout = nativeSetTimeout;
    }
  }, { count: barCount });
}

test("West Coast Sun take 2 keeps every piano note of take 1 and only shapes the level, entries and ending", async ({ page }) => {
  const v1 = await bayPianoBars(page, "/music-lounge/?lang=zh&take=bay-v1", 24);
  const now = await bayPianoBars(page, "/music-lounge/?lang=zh", 24);
  const again = await bayPianoBars(page, "/music-lounge/?lang=zh", 24);
  expect(now.bars, "take 2 is deterministic").toEqual(again.bars);
  for (let b = 0; b < 24; b += 1) expect(now.bars[b], `bar ${b + 1}: same piano notes, times and touch as take 1`).toEqual(v1.bars[b]);
  // One level arc over the 24 bars: it rises to one peak at bar 19 (the held high C) and comes down, about 8 dB from the quietest bar to the peak.
  const level = now.level;
  expect(level.length).toBe(24);
  expect(level.indexOf(Math.max(...level))).toBe(18);
  const range = 20 * Math.log10(Math.max(...level) / Math.min(...level));
  expect(range).toBeGreaterThan(7);
  expect(range).toBeLessThan(10);
});
