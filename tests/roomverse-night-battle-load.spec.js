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

test("Late-Night Game keeps ?take=classic event-for-event identical to origin/main (7e399699) across all 3 ?lead= modes", async ({ page }) => {
  // 1. ?take=classic matches frozen origin/main (7e399699) across all 3 ?lead= modes (32 bars, pure synth, zero sample requests).
  const sampleReqs = [];
  page.on("request", (req) => { if (/\/audio\/(piano|strings)\//.test(req.url())) sampleReqs.push(req.url()); });
  const clsBoth = await stepGame(page, "/music-lounge/?lang=zh&take=classic", 32);
  const clsSax = await stepGame(page, "/music-lounge/?lang=zh&take=classic&lead=sax", 32);
  const clsSynth = await stepGame(page, "/music-lounge/?lang=zh&take=classic&lead=synth", 32);
  expect(clsBoth.bars, "classic (?lead=both) matches origin/main event-for-event").toEqual(MAIN_GAME_BOTH_BARS);
  expect(clsSax.bars, "classic (?lead=sax) matches origin/main event-for-event").toEqual(MAIN_GAME_SAX_BARS);
  expect(clsSynth.bars, "classic (?lead=synth) matches origin/main event-for-event").toEqual(MAIN_GAME_SYNTH_BARS);
  expect(sampleReqs, "?take=classic makes zero piano/strings sample requests").toEqual([]);
});

test("Late-Night Game default 48-bar S48v2 is deterministic, wraps cleanly at bar 48, respects ?lead=sax|synth|both, and degrades cleanly on sample 503", async ({ page }) => {
  // 1. Deterministic 48-bar loop wrapping cleanly at bar 48 -> bar 0 (with sample 503 fallback exercising synth path cleanly).
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/audio/{piano,strings}/*.mp3", (route) => route.fulfill({ status: 503 }));
  const def1 = await stepGame(page, "/music-lounge/?lang=zh", 49);
  const def2 = await stepGame(page, "/music-lounge/?lang=zh", 49);
  expect(def1.bars, "default 48-bar S48v2 is deterministic across 2 runs").toEqual(def2.bars);
  expect(def1.bars[48], "bar 48 wraps cleanly to bar 0").toEqual(def1.bars[0]);
  expect(def1.bars[32], "bar 32 is the Cmaj7 half-time bridge, not bar 0").not.toEqual(def1.bars[0]);
  expect(def1.bars[36], "bar 36 is the final grand reprise, not bar 0").not.toEqual(def1.bars[0]);

  // 2. Respects ?lead=sax and ?lead=synth without forcing disabled voices.
  const defSax = await stepGame(page, "/music-lounge/?lang=zh&lead=sax", 48);
  const defSynth = await stepGame(page, "/music-lounge/?lang=zh&lead=synth", 48);
  // Bar 36 is HOOK[0] (5 notes): "both" plays 5 synth + 5 sax = 10 lead notes; "sax" or "synth" plays 5 (-5 notes).
  expect(def1.bars[36][0] - defSax.bars[36][0], "?lead=sax omits synth lead on bar 36 reprise").toBe(5);
  expect(def1.bars[36][0] - defSynth.bars[36][0], "?lead=synth omits sax/piano-strings lead on bar 36 reprise").toBe(5);
  expect(errors, "zero pageerrors even under sample 503").toEqual([]);
});
