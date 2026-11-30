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

      // First bass note in each bar has zero jitter, giving the exact bar start t0.
      const extractBar = (notesDelta, pNotes, oscs, hasDrums) => {
        // In bars >= 2, kick (2 oscs) + rim (3 oscs) precede bass(at(0)) -> index 5 is exact bass(at(0)).
        // In bars 0-1, bass(at(0)) is index 0.
        const t0 = oscs[hasDrums ? 5 : 0];
        const first = pNotes[0];
        const mel0 = pNotes[9] || null;
        return {
          t0,
          notes: notesDelta,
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

test("Bay Area Afternoon keeps bars 0-11, 13-15, and ?take=classic identical to origin/main (fb3fae5a) while adding bar 12 breath, bars 16-23 variation, and closing ritardando", async ({ page }) => {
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

  // Default bars 0-11 match frozen origin/main (fb3fae5a) identically.
  for (let b = 0; b < 12; b += 1) {
    const [notes, firstOffset, firstGain, mel0Offset, mel0Gain] = MAIN_BAY_BARS[b];
    expect(def1[b].notes, `default bar ${b} notes`).toBe(notes);
    expect(def1[b].firstOffset, `default bar ${b} first comp offset`).toBe(firstOffset);
    expect(def1[b].firstGain, `default bar ${b} first comp gain`).toBe(firstGain);
    expect(def1[b].mel0Offset, `default bar ${b} first melody offset`).toBe(mel0Offset);
    expect(def1[b].mel0Gain, `default bar ${b} first melody gain`).toBe(mel0Gain);
  }

  // Default bar 12 silences the first two hook notes (steps 0 and 2) + their two bells (-4 notes) for breathing space.
  expect(def1[12].notes, "default bar 12 has bar-12 breath (-4 notes)").toBe(MAIN_BAY_BARS[12][0] - 4);
  expect(def1[12].firstOffset, "default bar 12 comp offset unchanged").toBe(MAIN_BAY_BARS[12][1]);
  expect(def1[12].firstGain, "default bar 12 comp gain unchanged").toBe(MAIN_BAY_BARS[12][2]);

  // Default bars 13-15 stay 100% aligned with origin/main (proving rnd() sequence was preserved across bar 12).
  for (let b = 13; b <= 15; b += 1) {
    const [notes, firstOffset, firstGain, mel0Offset, mel0Gain] = MAIN_BAY_BARS[b];
    expect(def1[b].notes, `default bar ${b} notes`).toBe(notes);
    expect(def1[b].firstOffset, `default bar ${b} first comp offset`).toBe(firstOffset);
    expect(def1[b].firstGain, `default bar ${b} first comp gain`).toBe(firstGain);
    expect(def1[b].mel0Offset, `default bar ${b} first melody offset`).toBe(mel0Offset);
    expect(def1[b].mel0Gain, `default bar ${b} first melody gain`).toBe(mel0Gain);
  }

  // Default bars 16-19 (variation) differ from bars 8-11; bars 20-21 (breath) reduce melody density.
  expect(def1.slice(16, 20).map((r) => r.notes), "bars 16-19 variation note counts differ from bars 8-11").not.toEqual(
    def1.slice(8, 12).map((r) => r.notes),
  );
  expect(def1[20].notes, "bar 20 breath reduces note count").toBeLessThan(MAIN_BAY_BARS[20][0]);
  expect(def1[21].notes, "bar 21 breath reduces note count").toBeLessThan(MAIN_BAY_BARS[21][0]);

  // Closing ritardando on bars 22 (1.04x) and 23 (1.10x), and seamless bar 23 -> 24 (bar 0) wrap.
  const baseBarSec = (16 * 60) / 92 / 4;
  expect(def1[22].t0 - def1[21].t0, "bar 21 duration is 1.00x").toBeCloseTo(baseBarSec, 3);
  expect(def1[23].t0 - def1[22].t0, "bar 22 duration is 1.04x ritardando").toBeCloseTo(baseBarSec * 1.04, 3);
  expect(def1[24].t0 - def1[23].t0, "bar 23 duration is 1.10x ritardando into bar 0").toBeCloseTo(baseBarSec * 1.1, 3);
  expect(cls[24].t0 - cls[23].t0, "classic bar 23 duration remains 1.00x").toBeCloseTo(baseBarSec, 3);
});
