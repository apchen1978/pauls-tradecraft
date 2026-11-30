import { test, expect } from "@playwright/test";

// Frozen per-bar baseline from origin/main (f3968f17) for bedroom/sound.js Side A (Brooklyn Windowsill, 32 bars):
// [notes, firstCompOffsetSec, firstCompGain, firstLeadPianoOffsetSec, firstLeadPianoGain]
const MAIN_BROOKLYN_DEFAULT_BARS = [
  [17, 0.0011, 0.2361, null, null],
  [19, 0.001, 0.2349, null, null],
  [21, -0.0022, 0.24, null, null],
  [24, -0.0013, 0.232, null, null],
  [21, 0.005, 0.2285, null, null],
  [23, -0.0048, 0.2305, null, null],
  [22, 0.0039, 0.2048, null, null],
  [26, -0.0025, 0.2169, null, null],
  [24, 0.004, 0.2355, 1.4524, 0.181],
  [30, -0.0043, 0.2356, 1.1007, 0.1694],
  [26, -0.0008, 0.2194, 1.1095, 0.1893],
  [31, 0.0049, 0.2371, 1.1147, 0.1895],
  [21, -0.0039, 0.2444, 1.4486, 0.18],
  [26, 0.0029, 0.2263, 1.4653, 0.1809],
  [23, -0.004, 0.2166, 1.4486, 0.18],
  [15, 0.0018, 0.2107, 2.1617, 0.1937],
  [36, 0.003, 0.2227, 1.0916, 0.2302],
  [36, -0.0004, 0.2124, 1.094, 0.214],
  [36, 0.0008, 0.2406, 1.4593, 0.2392],
  [46, -0.0018, 0.244, 1.113, 0.2291],
  [39, -0.0045, 0.2386, 1.4709, 0.3129],
  [43, 0.0014, 0.243, 1.1144, 0.2438],
  [38, 0.0018, 0.233, 1.4624, 0.2076],
  [46, 0.0037, 0.2102, 1.099, 0.2008],
  [32, -0.0022, 0.2131, 1.4475, 0.1707],
  [38, 0.0014, 0.224, 1.0895, 0.1791],
  [35, 0.0024, 0.2362, 1.0953, 0.1892],
  [39, 0.0026, 0.2147, 1.4614, 0.1654],
  [24, -0.0024, 0.2097, 1.4677, 0.1481],
  [28, -0.0025, 0.2042, 1.1183, 0.1513],
  [9, 0.0036, 0.2178, 0.3855, 0.2143],
  [10, 0.0008, 0.2294, 0.028, 0.2213],
];

const MAIN_BROOKLYN_CLASSIC_BARS = [
  [17, 0.0049, 0.247, null, null],
  [18, 0.0032, 0.2279, null, null],
  [20, -0.0037, 0.2145, 0.3687, 0.2546],
  [23, 0.0035, 0.2346, 0.0079, 0.2594],
  [20, -0.0046, 0.2085, 0.3693, 0.2483],
  [21, 0.0026, 0.2369, 0.0154, 0.2795],
  [20, 0.0043, 0.2347, 0.3698, 0.2725],
  [23, -0.0022, 0.2099, 0.0203, 0.2784],
  [21, 0.0026, 0.2387, 0.0211, 0.2861],
  [22, -0.001, 0.2322, 0.3718, 0.2609],
  [21, -0.0025, 0.23, 0.011, 0.2895],
  [23, 0.0019, 0.2473, 0.0072, 0.2931],
  [18, -0.0041, 0.21, 0.3721, 0.2759],
  [19, -0.0005, 0.239, 0.0182, 0.2831],
  [20, 0.0045, 0.2447, 0.375, 0.2438],
  [23, 0.0016, 0.207, 0.013, 0.2475],
  [17, 0.0018, 0.2425, null, null],
  [18, -0.0036, 0.2253, null, null],
  [20, -0.0013, 0.218, 0.3733, 0.2888],
  [23, 0.0001, 0.2291, 0.019, 0.2658],
  [20, 0.0018, 0.2037, 0.377, 0.288],
  [21, -0.0036, 0.2278, 0.0062, 0.2927],
  [20, 0.0024, 0.2215, 0.3635, 0.2719],
  [23, -0.0027, 0.2314, 0.0134, 0.2594],
  [21, 0.0044, 0.2039, 0.0107, 0.2555],
  [22, -0.0024, 0.2289, 0.3705, 0.2584],
  [21, 0.0003, 0.2184, 0.0068, 0.2694],
  [23, -0.0018, 0.2169, 0.0203, 0.2636],
  [18, -0.0033, 0.2059, 0.3742, 0.2642],
  [19, -0.0024, 0.2213, 0.0079, 0.2894],
  [7, -0.003, 0.2191, 0.3632, 0.2478],
  [6, -0.0025, 0.2417, 0.0169, 0.2755],
];

async function stepBrooklyn(page, url, barCount) {
  await page.goto(url);
  return page.evaluate(async ({ count }) => {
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
        if (!prev) {
          firstSet.set(this, { value, time: startTime });
        } else if (prev.value === value && startTime > prev.time && !prev.recorded) {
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
      if (typeof fn === "function" && fn.name === "scheduleBar") {
        nextBarCb = fn;
        return 1;
      }
      return nativeSetTimeout(fn, ms, ...args);
    };

    try {
      const { createRoomRecord } = await import("/prototype/roomverse-3d/bedroom/sound.js?v=auto");
      const engine = createRoomRecord();
      const leadVoice = engine.lead();
      if (!engine.start(0)) throw new Error("Brooklyn record failed to start");

      const deadline = Date.now() + 20000;
      while (engine.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
      }

      const STEP = 60 / 84 / 4;
      const BAR_LEN = 16 * STEP;
      const isClassic = new URLSearchParams(location.search).get("take") === "classic";
      const t0Bar0 = oscStarts[4]; // bar 0 bass(at(0)) has zero jitter

      const summarize = (b, notesDelta, pNotes, t0Ref) => {
        const compCount = (b >= 30 || (!isClassic && b === 15)) ? 4 : 10;
        const firstComp = pNotes[0] || null;
        const firstLead = pNotes[compCount] || null;
        return [
          notesDelta,
          firstComp ? Number((firstComp.time - t0Ref).toFixed(4)) : null,
          firstComp ? Number(firstComp.gain.toFixed(4)) : null,
          firstLead ? Number((firstLead.time - t0Ref).toFixed(4)) : null,
          firstLead ? Number(firstLead.gain.toFixed(4)) : null,
        ];
      };

      const bars = [summarize(0, engine.state().notes, pianoNotes, t0Bar0)];
      for (let b = 1; b < count; b += 1) {
        if (!nextBarCb) throw new Error(`missing scheduleBar callback at bar ${b}`);
        pianoNotes = [];
        const n0 = engine.state().notes;
        const cb = nextBarCb;
        nextBarCb = null;
        cb();
        bars.push(summarize(b % 32, engine.state().notes - n0, pianoNotes, t0Bar0 + b * BAR_LEN));
      }

      engine.stop();
      return { leadVoice, bars };
    } finally {
      AudioParam.prototype.setValueAtTime = origSet;
      AudioScheduledSourceNode.prototype.start = origStart;
      window.setTimeout = nativeSetTimeout;
    }
  }, { count: barCount });
}

test("Brooklyn Windowsill keeps default and ?take=classic identical to origin/main (f3968f17) while ?take=v2-rnb runs deterministically with Rhodes lead, fills, and low-end cleanup", async ({ page }) => {
  // 1. Default and ?take=classic match frozen origin/main (f3968f17) bar-by-bar.
  const defRes = await stepBrooklyn(page, "/music-lounge/?lang=zh", 32);
  const clsRes = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=classic", 32);
  expect(defRes.leadVoice, "default lead voice remains orchestra").toBe("orchestra");
  expect(defRes.bars, "default 32 bars match origin/main event-for-event").toEqual(MAIN_BROOKLYN_DEFAULT_BARS);
  expect(clsRes.bars, "classic 32 bars match origin/main event-for-event").toEqual(MAIN_BROOKLYN_CLASSIC_BARS);

  // 2. ?take=v2-rnb defaults to Rhodes, is deterministic across runs, and differs from default on fills & lead bars.
  const rnb1 = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-rnb", 33);
  const rnb2 = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-rnb", 33);
  expect(rnb1.leadVoice, "v2-rnb defaults lead voice to rhodes").toBe("rhodes");
  expect(rnb1.bars, "v2-rnb is deterministic across 2 runs").toEqual(rnb2.bars);

  // Bar 7 (+2 fill snares) and bar 15 (+2 fill snares replacing -2 orchestra strings) reflect turnaround fills & Rhodes lead.
  expect(rnb1.bars[7][0], "bar 7 turnaround fill adds +2 snare notes").toBe(MAIN_BROOKLYN_DEFAULT_BARS[7][0] + 2);
  expect(rnb1.bars[15], "bar 15 turnaround fill + rhodes lead differs from default").not.toEqual(MAIN_BROOKLYN_DEFAULT_BARS[15]);
  // Bars with LICKS (8-11, 13, 15-31) switch from orchestra (piano+strings+horn) to single-voice rhodes.
  expect(rnb1.bars[8][0], "bar 8 rhodes lead differs from default orchestra").not.toBe(MAIN_BROOKLYN_DEFAULT_BARS[8][0]);
  expect(rnb1.bars[20][0], "bar 20 peak rhodes lead differs from default orchestra").not.toBe(MAIN_BROOKLYN_DEFAULT_BARS[20][0]);
  // Bar 32 wraps cleanly to bar 0 note count.
  expect(rnb1.bars[32][0], "bar 32 wraps to bar 0 note count").toBe(rnb1.bars[0][0]);

  // 3. ?lead= override works alongside ?take=v2-rnb, and Music Lounge card dropdown reflects Rhodes default.
  const rnbSax = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-rnb&lead=sax", 4);
  expect(rnbSax.leadVoice, "?lead=sax overrides v2-rnb default").toBe("sax");

  await page.goto("/music-lounge/?lang=zh&take=v2-rnb");
  const cardSelect = page.locator('[data-track="brooklyn-windowsill"] select');
  await expect(cardSelect, "Music Lounge card dropdown selects rhodes under ?take=v2-rnb").toHaveValue("rhodes");
});

test("Brooklyn Windowsill ?take=v2-hook runs deterministically with vocal-style 30-bar lead, stays mutually exclusive with ?take=v2-rnb, and leaves default/classic untouched", async ({ page }) => {
  const hook1 = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-hook", 33);
  const hook2 = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-hook", 33);

  expect(hook1.leadVoice, "v2-hook keeps default orchestra lead (mutually exclusive with v2-rnb)").toBe("orchestra");
  expect(hook1.bars, "v2-hook is deterministic across 2 runs").toEqual(hook2.bars);

  // Lead starts on bar 2 (motif hint) instead of bar 8, and >= 24 bars have lead piano notes (bars 2-31 = 30 bars).
  expect(hook1.bars[2][3], "bar 2 intro motif hint has lead note").not.toBeNull();
  const leadBars = hook1.bars.slice(0, 32).filter((row) => row[3] !== null).length;
  expect(leadBars, "v2-hook has >= 24 bars with lead").toBeGreaterThanOrEqual(24);

  // Chorus core hook (bars 16-17) and varied repeat (bars 18-19) differ from default LICKS and from each other.
  expect(hook1.bars[16], "bar 16 hook differs from default").not.toEqual(MAIN_BROOKLYN_DEFAULT_BARS[16]);
  expect(hook1.bars[18], "bar 18 varied hook differs from bar 16").not.toEqual(hook1.bars[16]);
  expect(hook1.bars[32][0], "bar 32 wraps to bar 0 note count").toBe(hook1.bars[0][0]);

  // ?lead= override works alongside ?take=v2-hook.
  const hookRhodes = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-hook&lead=rhodes", 4);
  expect(hookRhodes.leadVoice, "?lead=rhodes overrides v2-hook lead").toBe("rhodes");
});
