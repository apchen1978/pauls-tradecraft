import { test, expect } from "@playwright/test";

// Frozen 4-decimal per-bar baselines from origin/main (7e399699) for bedroom/game-score.js (Late-Night Game, 32 bars):
// [notesDelta, oscCountDelta, firstSupersawOffsetSec, firstSupersawGain, firstLeadOffsetSec, firstLeadGain]
const MAIN_GAME_BOTH_BARS = [
  [12, 16, null, null, null, null],
  [12, 16, null, null, null, null],
  [28, 48, null, null, null, null],
  [28, 48, null, null, null, null],
  [28, 48, null, null, null, null],
  [31, 63, 0, 0.22, null, null],
  [40, 64, 0, 0.22, null, null],
  [40, 59, 0, 0.22, null, null],
  [48, 100, 0, 0.3, 0, 0.187],
  [47, 99, 0, 0.3, 0, 0.187],
  [47, 99, 0, 0.3, 0, 0.187],
  [47, 99, 0, 0.3, 0, 0.187],
  [47, 99, 0, 0.3, 0, 0.275],
  [47, 99, 0, 0.3, 0, 0.275],
  [47, 99, 0, 0.3, 0, 0.275],
  [46, 96, 0, 0.3, 0, 0.275],
  [25, 151, 0, 0.16, 0, 0.25],
  [17, 135, 0, 0.16, 0, 0.25],
  [25, 151, 0, 0.16, 0, 0.25],
  [17, 135, 0, 0.16, 0, 0.25],
  [39, 63, 0, 0.22, null, null],
  [43, 67, 0, 0.22, null, null],
  [48, 72, 0, 0.22, null, null],
  [44, 63, 0, 0.22, null, null],
  [53, 115, 0, 0.34, 0, 0.105],
  [52, 114, 0, 0.34, 0, 0.105],
  [52, 114, 0, 0.34, 0, 0.105],
  [52, 114, 0, 0.34, 0, 0.105],
  [52, 114, 0, 0.34, 0, 0.105],
  [52, 114, 0, 0.34, 0, 0.105],
  [52, 114, 0, 0.34, 0, 0.105],
  [50, 107, 0, 0.34, 0, 0.105],
];

const MAIN_GAME_SAX_BARS = [
  [12, 16, null, null, null, null],
  [12, 16, null, null, null, null],
  [28, 48, null, null, null, null],
  [28, 48, null, null, null, null],
  [28, 48, null, null, null, null],
  [31, 63, 0, 0.22, null, null],
  [40, 64, 0, 0.22, null, null],
  [40, 59, 0, 0.22, null, null],
  [48, 100, 0, 0.3, 0, 0.275],
  [47, 99, 0, 0.3, 0, 0.275],
  [47, 99, 0, 0.3, 0, 0.275],
  [47, 99, 0, 0.3, 0, 0.275],
  [47, 99, 0, 0.3, 0, 0.275],
  [47, 99, 0, 0.3, 0, 0.275],
  [47, 99, 0, 0.3, 0, 0.275],
  [46, 96, 0, 0.3, 0, 0.275],
  [25, 151, 0, 0.16, 0, 0.25],
  [17, 135, 0, 0.16, 0, 0.25],
  [25, 151, 0, 0.16, 0, 0.25],
  [17, 135, 0, 0.16, 0, 0.25],
  [39, 63, 0, 0.22, null, null],
  [43, 67, 0, 0.22, null, null],
  [48, 72, 0, 0.22, null, null],
  [44, 63, 0, 0.22, null, null],
  [48, 100, 0, 0.34, 0, 0.3125],
  [47, 99, 0, 0.34, 0, 0.3125],
  [47, 99, 0, 0.34, 0, 0.3125],
  [47, 99, 0, 0.34, 0, 0.3125],
  [47, 99, 0, 0.34, 0, 0.3125],
  [47, 99, 0, 0.34, 0, 0.3125],
  [47, 99, 0, 0.34, 0, 0.3125],
  [46, 95, 0, 0.34, 0, 0.3125],
];

const MAIN_GAME_SYNTH_BARS = [
  [12, 16, null, null, null, null],
  [12, 16, null, null, null, null],
  [28, 48, null, null, null, null],
  [28, 48, null, null, null, null],
  [28, 48, null, null, null, null],
  [31, 63, 0, 0.22, null, null],
  [40, 64, 0, 0.22, null, null],
  [40, 59, 0, 0.22, null, null],
  [48, 100, 0, 0.3, 0, 0.187],
  [47, 99, 0, 0.3, 0, 0.187],
  [47, 99, 0, 0.3, 0, 0.187],
  [47, 99, 0, 0.3, 0, 0.187],
  [47, 99, 0, 0.3, 0, 0.187],
  [47, 99, 0, 0.3, 0, 0.187],
  [47, 99, 0, 0.3, 0, 0.187],
  [46, 96, 0, 0.3, 0, 0.187],
  [25, 151, 0, 0.16, 0, 0.17],
  [17, 135, 0, 0.16, 0, 0.17],
  [25, 151, 0, 0.16, 0, 0.17],
  [17, 135, 0, 0.16, 0, 0.17],
  [39, 63, 0, 0.22, null, null],
  [43, 67, 0, 0.22, null, null],
  [48, 72, 0, 0.22, null, null],
  [44, 63, 0, 0.22, null, null],
  [48, 100, 0, 0.34, 0, 0.2125],
  [47, 99, 0, 0.34, 0, 0.2125],
  [47, 99, 0, 0.34, 0, 0.2125],
  [47, 99, 0, 0.34, 0, 0.2125],
  [47, 99, 0, 0.34, 0, 0.2125],
  [47, 99, 0, 0.34, 0, 0.2125],
  [47, 99, 0, 0.34, 0, 0.2125],
  [46, 95, 0, 0.34, 0, 0.2125],
];

async function stepGame(page, url, barCount = 32) {
  await page.goto(url);
  return page.evaluate(async ({ count }) => {
    const nativeST = window.setTimeout;
    const origSet = AudioParam.prototype.setValueAtTime;
    const origExp = AudioParam.prototype.exponentialRampToValueAtTime;
    const origCreateOsc = AudioContext.prototype.createOscillator;
    const origStart = AudioScheduledSourceNode.prototype.start;
    const startMark = new WeakMap();
    let oscCount = 0, oscStarts = [], chordEv = null, leadEv = null, nextBarCb = null;

    AudioParam.prototype.setValueAtTime = function (v, t) {
      if (Math.abs(v - 0.0001) < 1e-6) startMark.set(this, t);
      return origSet.call(this, v, t);
    };
    AudioParam.prototype.exponentialRampToValueAtTime = function (v, t) {
      const t0 = startMark.get(this);
      if (t0 !== undefined && v > 0.01 && v < 2) {
        const dt = t - t0;
        startMark.delete(this);
        if (!chordEv && Math.abs(dt - 0.02) < 0.002) chordEv = { time: t0, gain: v };
        if (!leadEv && (Math.abs(dt - 0.012) < 0.002 || Math.abs(dt - 0.03) < 0.002)) leadEv = { time: t0, gain: v };
      }
      return origExp.call(this, v, t);
    };
    AudioContext.prototype.createOscillator = function (...args) {
      oscCount += 1;
      return origCreateOsc.apply(this, args);
    };
    AudioScheduledSourceNode.prototype.start = function (when = 0, ...rest) {
      if (this.constructor.name === "OscillatorNode") oscStarts.push(when);
      return origStart.call(this, when, ...rest);
    };
    window.setTimeout = (fn, ms, ...args) => {
      if (typeof fn === "function" && fn.name === "scheduleBar") { nextBarCb = fn; return 1; }
      return nativeST(fn, ms, ...args);
    };

    try {
      const { createGameMusic } = await import("/prototype/roomverse-3d/bedroom/game-score.js?v=auto");
      const eng = createGameMusic();
      if (!eng.start(0)) throw new Error("game-score failed to start");
      const BAR_LEN = 16 * (60 / 140 / 4);
      const t0Bar0 = oscStarts[0];
      const norm = (v) => Number(v.toFixed(4)) + 0;
      const snap = (notesDelta, oscsDelta, t0Ref) => [
        notesDelta,
        oscsDelta,
        chordEv ? norm(chordEv.time - t0Ref) : null,
        chordEv ? norm(chordEv.gain) : null,
        leadEv ? norm(leadEv.time - t0Ref) : null,
        leadEv ? norm(leadEv.gain) : null,
      ];
      const bars = [snap(eng.state().notes, oscCount, t0Bar0)];
      for (let b = 1; b < count; b++) {
        chordEv = null; leadEv = null;
        const n0 = eng.state().notes, o0 = oscCount;
        const cb = nextBarCb; nextBarCb = null;
        cb();
        bars.push(snap(eng.state().notes - n0, oscCount - o0, t0Bar0 + b * BAR_LEN));
      }
      eng.stop();
      return { bars, totalOsc: oscCount };
    } finally {
      AudioParam.prototype.setValueAtTime = origSet;
      AudioParam.prototype.exponentialRampToValueAtTime = origExp;
      AudioContext.prototype.createOscillator = origCreateOsc;
      AudioScheduledSourceNode.prototype.start = origStart;
      window.setTimeout = nativeST;
    }
  }, { count: barCount });
}

test("Late-Night Game keeps ?take=classic event-for-event identical to origin/main (7e399699) across all 3 ?lead= modes and reduces supersaw & breakdown oscillator load by default", async ({ page }) => {
  // 1. ?take=classic matches frozen origin/main (7e399699) across all 3 ?lead= modes.
  const clsBoth = await stepGame(page, "/music-lounge/?lang=zh&take=classic", 32);
  const clsSax = await stepGame(page, "/music-lounge/?lang=zh&take=classic&lead=sax", 32);
  const clsSynth = await stepGame(page, "/music-lounge/?lang=zh&take=classic&lead=synth", 32);
  expect(clsBoth.bars, "classic (?lead=both) matches origin/main event-for-event").toEqual(MAIN_GAME_BOTH_BARS);
  expect(clsSax.bars, "classic (?lead=sax) matches origin/main event-for-event").toEqual(MAIN_GAME_SAX_BARS);
  expect(clsSynth.bars, "classic (?lead=synth) matches origin/main event-for-event").toEqual(MAIN_GAME_SYNTH_BARS);

  // 2. Default PR-L2 is deterministic, cuts Breakdown & Drop oscillators, preserves chord/lead timing & gain, and wraps cleanly.
  const def1 = await stepGame(page, "/music-lounge/?lang=zh", 33);
  const def2 = await stepGame(page, "/music-lounge/?lang=zh", 33);
  expect(def1.bars, "default PR-L2 is deterministic across 2 runs").toEqual(def2.bars);
  expect(def1.bars[32], "bar 32 wraps cleanly to bar 0").toEqual(def1.bars[0]);

  // Breakdown bars 16-19: single gated supersaw saves 111 oscillators/bar (120 -> 9).
  for (const b of [16, 17, 18, 19]) {
    expect(MAIN_GAME_BOTH_BARS[b][1] - def1.bars[b][1], `breakdown bar ${b} saves 111 oscillators`).toBe(111);
  }
  // Drop bars 8-15 and 24-31: 3-saw main + 1-saw sub saves 18 oscillators/bar (30 -> 12).
  for (let b = 8; b < 16; b++) expect(MAIN_GAME_BOTH_BARS[b][1] - def1.bars[b][1], `dropA bar ${b} saves 18 oscillators`).toBe(18);
  for (let b = 24; b < 32; b++) expect(MAIN_GAME_BOTH_BARS[b][1] - def1.bars[b][1], `dropB bar ${b} saves 18 oscillators`).toBe(18);

  // All 32 bars keep identical first supersaw & first lead timing/gain.
  for (let b = 0; b < 32; b++) {
    expect(def1.bars[b].slice(2), `bar ${b} supersaw & lead timing/gain preserved`).toEqual(MAIN_GAME_BOTH_BARS[b].slice(2));
  }

  // 3. Default PR-L2 also works cleanly with ?lead=sax and ?lead=synth.
  const defSax = await stepGame(page, "/music-lounge/?lang=zh&lead=sax", 32);
  const defSynth = await stepGame(page, "/music-lounge/?lang=zh&lead=synth", 32);
  expect(defSax.bars[24][5], "?lead=sax keeps sax lead gain on Drop B").toBe(0.3125);
  expect(defSynth.bars[24][5], "?lead=synth keeps synth lead gain on Drop B").toBe(0.2125);
});

// Frozen 32-bar default baseline from origin/main (98cccf1d) after PR-L2 load reduction.
const MAIN_GAME_DEFAULT_98CCCF1D_BARS = [
  [12, 16, null, null, null, null],
  [12, 16, null, null, null, null],
  [28, 48, null, null, null, null],
  [28, 48, null, null, null, null],
  [28, 48, null, null, null, null],
  [31, 57, 0, 0.22, null, null],
  [40, 58, 0, 0.22, null, null],
  [40, 53, 0, 0.22, null, null],
  [48, 82, 0, 0.3, 0, 0.187],
  [47, 81, 0, 0.3, 0, 0.187],
  [47, 81, 0, 0.3, 0, 0.187],
  [47, 81, 0, 0.3, 0, 0.187],
  [47, 81, 0, 0.3, 0, 0.275],
  [47, 81, 0, 0.3, 0, 0.275],
  [47, 81, 0, 0.3, 0, 0.275],
  [46, 78, 0, 0.3, 0, 0.275],
  [18, 40, 0, 0.16, 0, 0.25],
  [10, 24, 0, 0.16, 0, 0.25],
  [18, 40, 0, 0.16, 0, 0.25],
  [10, 24, 0, 0.16, 0, 0.25],
  [39, 57, 0, 0.22, null, null],
  [43, 61, 0, 0.22, null, null],
  [48, 66, 0, 0.22, null, null],
  [44, 57, 0, 0.22, null, null],
  [53, 97, 0, 0.34, 0, 0.105],
  [52, 96, 0, 0.34, 0, 0.105],
  [52, 96, 0, 0.34, 0, 0.105],
  [52, 96, 0, 0.34, 0, 0.105],
  [52, 96, 0, 0.34, 0, 0.105],
  [52, 96, 0, 0.34, 0, 0.105],
  [52, 96, 0, 0.34, 0, 0.105],
  [50, 89, 0, 0.34, 0, 0.105],
];

test("Late-Night Game ?take=v2-dropb adds 21 chord-tone Drop B notes deterministically, respects ?lead=sax|synth|both, and keeps default identical to origin/main (98cccf1d)", async ({ page }) => {
  // 1. Default mode matches frozen origin/main (98cccf1d) event-for-event.
  const def = await stepGame(page, "/music-lounge/?lang=zh", 32);
  expect(def.bars, "default 32 bars match origin/main (98cccf1d) event-for-event").toEqual(MAIN_GAME_DEFAULT_98CCCF1D_BARS);

  // 2. ?take=v2-dropb is deterministic, leaves bars 0-23 identical to default, adds exact [2,2,2,3,3,3,3,3] notes on bars 24-31, and wraps cleanly.
  const v2a = await stepGame(page, "/music-lounge/?lang=zh&take=v2-dropb", 33);
  const v2b = await stepGame(page, "/music-lounge/?lang=zh&take=v2-dropb", 33);
  expect(v2a.bars, "v2-dropb is deterministic across 2 runs").toEqual(v2b.bars);
  expect(v2a.bars.slice(0, 24), "bars 0-23 match default event-for-event").toEqual(MAIN_GAME_DEFAULT_98CCCF1D_BARS.slice(0, 24));
  expect(v2a.bars[32], "bar 32 wraps cleanly to bar 0").toEqual(v2a.bars[0]);

  const expectedAdds = [2, 2, 2, 3, 3, 3, 3, 3];
  for (let i = 0; i < 8; i++) {
    const b = 24 + i;
    expect(v2a.bars[b][0] - MAIN_GAME_DEFAULT_98CCCF1D_BARS[b][0], `bar ${b} adds ${expectedAdds[i]} counter notes`).toBe(expectedAdds[i]);
    expect(v2a.bars[b][1] - MAIN_GAME_DEFAULT_98CCCF1D_BARS[b][1], `bar ${b} adds ${expectedAdds[i] * 3} oscillators`).toBe(expectedAdds[i] * 3);
  }

  // 3. Respects ?lead=sax and ?lead=synth without forcing disabled voices.
  const defSax = await stepGame(page, "/music-lounge/?lang=zh&lead=sax", 32);
  const v2Sax = await stepGame(page, "/music-lounge/?lang=zh&take=v2-dropb&lead=sax", 32);
  expect(v2Sax.bars[28][0] - defSax.bars[28][0], "?lead=sax omits synth E6 peak on bar 28 (+2 sax notes only)").toBe(2);

  const defSynth = await stepGame(page, "/music-lounge/?lang=zh&lead=synth", 32);
  const v2Synth = await stepGame(page, "/music-lounge/?lang=zh&take=v2-dropb&lead=synth", 32);
  expect(v2Synth.bars[24][0] - defSynth.bars[24][0], "?lead=synth omits sax counter on bar 24").toBe(0);
  expect(v2Synth.bars[28][0] - defSynth.bars[28][0], "?lead=synth plays only synth E6 peak on bar 28 (+1)").toBe(1);
});
