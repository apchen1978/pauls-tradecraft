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

// Frozen per-bar baselines from origin/main (060f3fe2) for Side A v2-rnb / v2-hook and Side B default / classic.
const MAIN_BROOKLYN_V2_RNB_BARS = [
  [17, 0.0011, 0.2361, null, null],
  [19, 0.001, 0.2349, null, null],
  [21, -0.0022, 0.24, null, null],
  [24, -0.0013, 0.232, null, null],
  [21, 0.005, 0.2285, null, null],
  [23, -0.0048, 0.2305, null, null],
  [22, 0.0039, 0.2048, null, null],
  [28, -0.0025, 0.2169, null, null],
  [23, 0.004, 0.2355, null, null],
  [28, -0.0043, 0.2356, 2.3771, 0.15],
  [24, -0.0008, 0.2194, null, null],
  [28, 0.0049, 0.2371, null, null],
  [21, -0.0039, 0.2444, 1.4486, 0.18],
  [25, 0.0029, 0.2263, 2.3771, 0.15],
  [23, -0.004, 0.2166, 1.4486, 0.18],
  [15, 0.0018, 0.2107, null, null],
  [32, 0.003, 0.2227, null, null],
  [30, -0.0004, 0.2124, null, null],
  [32, 0.0008, 0.2406, null, null],
  [40, -0.0018, 0.244, null, null],
  [35, -0.0045, 0.2386, null, null],
  [37, 0.0014, 0.243, null, null],
  [34, 0.0018, 0.233, null, null],
  [41, 0.0037, 0.2102, 2.3771, 0.15],
  [31, -0.0022, 0.2131, null, null],
  [36, 0.0014, 0.224, 2.3771, 0.15],
  [33, 0.0024, 0.2362, null, null],
  [38, 0.0026, 0.2147, 2.3771, 0.15],
  [22, -0.0024, 0.2097, null, null],
  [26, -0.0025, 0.2042, 2.3771, 0.15],
  [7, 0.0036, 0.2178, null, null],
  [8, 0.0008, 0.2294, null, null],
];

const MAIN_BROOKLYN_V2_HOOK_BARS = [
  [17, 0.0011, 0.2361, null, null],
  [19, 0.001, 0.2349, null, null],
  [25, -0.0022, 0.24, 1.0983, 0.1225],
  [26, -0.0013, 0.232, 1.4559, 0.1247],
  [27, 0.005, 0.2285, 0.3878, 0.1606],
  [29, -0.0048, 0.2305, 0.7367, 0.1606],
  [28, 0.0039, 0.2048, 0.02, 0.156],
  [31, -0.0025, 0.2169, 0.7365, 0.1723],
  [28, 0.004, 0.2355, 0.0214, 0.1594],
  [30, 0.0004, 0.2201, 0.3855, 0.1457],
  [28, 0.0042, 0.2457, 0.3892, 0.1767],
  [29, -0.0026, 0.2031, 0.7499, 0.1432],
  [28, -0.001, 0.2111, 0.0294, 0.1734],
  [30, 0.0012, 0.2128, 0.0272, 0.1877],
  [30, -0.0036, 0.207, 0.0175, 0.2069],
  [13, -0.0032, 0.2284, 2.5172, 0.172],
  [42, -0.0042, 0.2446, 0.0133, 0.2166],
  [41, -0.0002, 0.2422, 0.0142, 0.2054],
  [45, 0.0034, 0.2105, 0.0212, 0.2259],
  [49, -0.0022, 0.2264, 0.0252, 0.207],
  [45, -0.0001, 0.2209, 0.0293, 0.2262],
  [43, -0.0026, 0.2358, 0.3882, 0.2203],
  [41, 0.0049, 0.2469, 0.024, 0.1876],
  [44, 0.0014, 0.2286, 0.3731, 0.173],
  [37, 0.0037, 0.2102, 0.3717, 0.1562],
  [36, 0.0032, 0.2308, 1.0843, 0.1464],
  [34, 0.0042, 0.2098, 0.7291, 0.1514],
  [37, 0.0012, 0.2218, 1.4502, 0.1492],
  [24, -0.0017, 0.2087, 0.7423, 0.1417],
  [26, 0.0025, 0.2414, 1.1039, 0.1185],
  [9, 0.0031, 0.2085, 0.3896, 0.1993],
  [10, 0.0012, 0.2395, 0.0293, 0.2075],
];

const MAIN_FIRE_ESCAPE_DEFAULT_BARS = [
  [9, -0.0036, 0.1744, null, null],
  [9, -0.0033, 0.1803, null, null],
  [15, 0.0024, 0.2035, 0.0259, 0.2556],
  [16, -0.0024, 0.188, 0.4659, 0.246],
  [15, -0.0045, 0.1844, 0.0121, 0.2766],
  [15, -0.0015, 0.2039, 0.468, 0.2501],
  [15, 0.0048, 0.2027, 0.01, 0.2747],
  [16, 0.006, 0.1889, 0.4575, 0.2323],
  [15, -0.0012, 0.1675, 0.0257, 0.2368],
  [16, 0.0003, 0.2042, 0.025, 0.2321],
  [15, 0, 0.1907, 0.4632, 0.2559],
  [16, -0.0005, 0.1686, 0.023, 0.2725],
  [12, 0.0022, 0.1889, 0.0235, 0.2667],
  [11, 0.0038, 0.1757, 0.4519, 0.2351],
  [15, -0.0051, 0.1948, 0.012, 0.2385],
  [16, 0.0001, 0.1811, 0.4668, 0.2785],
  [9, -0.001, 0.1814, null, null],
  [9, 0.0034, 0.1999, null, null],
  [15, 0.0033, 0.168, 0.0191, 0.2519],
  [16, -0.0014, 0.1693, 0.461, 0.2472],
  [15, -0.0024, 0.18, 0.0225, 0.2612],
  [15, 0.0004, 0.1998, 0.457, 0.2627],
  [15, 0.0022, 0.1902, 0.0196, 0.2394],
  [16, -0.0037, 0.1813, 0.4607, 0.2316],
  [15, -0.0043, 0.1869, 0.025, 0.2356],
  [16, -0.0055, 0.2025, 0.0098, 0.2547],
  [15, 0.0046, 0.2017, 0.4573, 0.2591],
  [16, -0.004, 0.1675, 0.0251, 0.2338],
  [12, 0.0022, 0.1889, 0.0122, 0.2577],
  [11, -0.0026, 0.1871, 0.4516, 0.272],
  [7, -0.0019, 0.2022, 0.4623, 0.2458],
  [6, -0.0046, 0.1961, 0.0163, 0.2441],
];

const MAIN_FIRE_ESCAPE_CLASSIC_BARS = [
  [9, -0.0047, 0.1697, null, null],
  [9, 0.0046, 0.1813, null, null],
  [15, 0.0022, 0.1727, 0.0141, 0.2795],
  [16, 0.0059, 0.1974, 0.4676, 0.2484],
  [15, -0.0027, 0.2033, 0.0142, 0.2655],
  [15, 0.0049, 0.1872, 0.4552, 0.2433],
  [15, -0.0039, 0.1989, 0.0259, 0.2509],
  [16, 0.0013, 0.1941, 0.4616, 0.2773],
  [15, -0.0024, 0.1989, 0.024, 0.2438],
  [16, -0.0007, 0.179, 0.0257, 0.266],
  [15, 0.0003, 0.1723, 0.4525, 0.2432],
  [16, 0.0025, 0.1971, 0.0091, 0.2447],
  [12, -0.0033, 0.1895, 0.0166, 0.2353],
  [11, -0.0007, 0.2044, 0.4552, 0.2717],
  [15, 0.0053, 0.1738, 0.0123, 0.2306],
  [16, 0.0017, 0.2017, 0.4656, 0.2404],
  [9, -0.0012, 0.2028, null, null],
  [9, 0.003, 0.192, null, null],
  [15, 0.0047, 0.1929, 0.0211, 0.2581],
  [16, -0.0059, 0.1873, 0.4672, 0.2564],
  [15, -0.0034, 0.1728, 0.0225, 0.2512],
  [15, -0.002, 0.1962, 0.4557, 0.2368],
  [15, -0.0056, 0.1884, 0.0143, 0.2476],
  [16, -0.0008, 0.1705, 0.4645, 0.2387],
  [15, 0.0001, 0.1993, 0.0224, 0.2448],
  [16, 0.0041, 0.1743, 0.0175, 0.2796],
  [15, 0.0038, 0.1956, 0.452, 0.2343],
  [16, -0.0057, 0.1803, 0.0131, 0.2641],
  [12, -0.0058, 0.1828, 0.0237, 0.251],
  [11, 0.0058, 0.1962, 0.4632, 0.2641],
  [7, 0.0048, 0.1735, 0.4625, 0.2559],
  [6, -0.0059, 0.1959, 0.013, 0.2367],
];

async function stepBrooklyn(page, url, barCount, side = 0) {
  await page.goto(url);
  return page.evaluate(async ({ count, side }) => {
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
      if (!engine.start(side)) throw new Error("Brooklyn record failed to start");

      const deadline = Date.now() + 20000;
      while (engine.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
      }

      const STEP = 60 / (side === 1 ? 68 : 84) / 4;
      const BAR_LEN = 16 * STEP;
      const isClassic = new URLSearchParams(location.search).get("take") === "classic";
      const t0Bar0 = side === 1 ? oscStarts[0] : oscStarts[4]; // bar 0 bass(at(0)) has zero jitter
      const norm = (v) => Number(v.toFixed(4)) + 0;

      const summarize = (b, notesDelta, pNotes, t0Ref) => {
        const compCount = side === 1
          ? (b >= 30 ? 4 : 7)
          : ((b >= 30 || (!isClassic && b === 15)) ? 4 : 10);
        const firstComp = pNotes[0] || null;
        const firstLead = pNotes[compCount] || null;
        return [
          notesDelta,
          firstComp ? norm(firstComp.time - t0Ref) : null,
          firstComp ? norm(firstComp.gain) : null,
          firstLead ? norm(firstLead.time - t0Ref) : null,
          firstLead ? norm(firstLead.gain) : null,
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
  }, { count: barCount, side });
}

test("Brooklyn Windowsill keeps ?take=v1 (the former default) and ?take=classic identical to origin/main (f3968f17) while ?take=v2-rnb runs deterministically with Rhodes lead, fills, and low-end cleanup", async ({ page }) => {
  // 1. ?take=v1 (the default until 2026-12-01) and ?take=classic match frozen origin/main (f3968f17) bar-by-bar.
  const defRes = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v1", 32);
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

test("Fire Escape Rain (Side B) ?take=v2-melody runs deterministically, preserves all Side A & Side B frozen origin/main (060f3fe2) baselines, and locks accompaniment rnd() parity", async ({ page }) => {
  // 1. Side A variants (v2-rnb, v2-hook) match frozen origin/main (060f3fe2), and ?take=v2-melody leaves Side A identical to default.
  const sideARnb = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-rnb", 32, 0);
  const sideAHook = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-hook", 32, 0);
  const sideAMelody = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-melody", 32, 0);
  expect(sideARnb.bars, "Side A v2-rnb matches origin/main event-for-event").toEqual(MAIN_BROOKLYN_V2_RNB_BARS);
  expect(sideAHook.bars, "Side A v2-hook matches origin/main event-for-event").toEqual(MAIN_BROOKLYN_V2_HOOK_BARS);
  expect(sideAMelody.leadVoice, "Side A under ?take=v2-melody keeps default orchestra lead").toBe("orchestra");
  expect(sideAMelody.bars, "Side A under ?take=v2-melody is identical to Side A default").toEqual(MAIN_BROOKLYN_DEFAULT_BARS);

  // 2. Side B default, ?take=classic, ?take=v2-rnb, and ?take=v2-hook match frozen origin/main (060f3fe2).
  const sideBDef = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v1", 32, 1);
  const sideBCls = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=classic", 32, 1);
  const sideBRnb = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-rnb", 32, 1);
  const sideBHook = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-hook", 32, 1);
  expect(sideBDef.bars, "Side B default matches origin/main event-for-event").toEqual(MAIN_FIRE_ESCAPE_DEFAULT_BARS);
  expect(sideBCls.bars, "Side B classic matches origin/main event-for-event").toEqual(MAIN_FIRE_ESCAPE_CLASSIC_BARS);
  expect(sideBRnb.bars, "Side B under ?take=v2-rnb stays identical to Side B default").toEqual(MAIN_FIRE_ESCAPE_DEFAULT_BARS);
  expect(sideBHook.bars, "Side B under ?take=v2-hook stays identical to Side B default").toEqual(MAIN_FIRE_ESCAPE_DEFAULT_BARS);

  // 3. Side B ?take=v2-melody is deterministic, locks comp rnd() timing/gain to default on all 32 bars, and wraps cleanly.
  const rain1 = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-melody", 33, 1);
  const rain2 = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-melody", 33, 1);
  expect(rain1.bars, "Side B v2-melody is deterministic across 2 runs").toEqual(rain2.bars);
  for (let b = 0; b < 32; b++) {
    expect(rain1.bars[b][1], `bar ${b} comp timing stays locked to default rnd()`).toBe(MAIN_FIRE_ESCAPE_DEFAULT_BARS[b][1]);
    expect(rain1.bars[b][2], `bar ${b} comp gain stays locked to default rnd()`).toBe(MAIN_FIRE_ESCAPE_DEFAULT_BARS[b][2]);
  }
  // Breath bars 0, 13, 29 have no melody note; spotlight Hook bars 16-17 now have melody notes where default had none.
  for (const b of [0, 13, 29]) expect(rain1.bars[b][3], `bar ${b} is a breath bar`).toBeNull();
  expect(rain1.bars[16][3], "bar 16 spotlight Hook enters with lead").not.toBeNull();
  expect(rain1.bars[17][3], "bar 17 spotlight Hook continues with lead").not.toBeNull();
  expect(rain1.bars[20], "bar 20 varied Hook differs from default").not.toEqual(MAIN_FIRE_ESCAPE_DEFAULT_BARS[20]);
  expect(rain1.bars[32][0], "bar 32 wraps to bar 0 note count").toBe(rain1.bars[0][0]);
});

// Paul 2026-12-01: the R&B production (v2-rnb) and the sung melody (v2-hook) become the default on side A, and the hand-written melody (v2-melody) the default on side B.
test("Brooklyn Windowsill and Fire Escape Rain: the default is the full v2 take, ?take=v1 is the former default, and every part runs deterministically", async ({ page }) => {
  // Side A: the new default is deterministic, plays the Rhodes, wraps cleanly, and is neither the former default nor either single change.
  const a1 = await stepBrooklyn(page, "/music-lounge/?lang=zh", 33, 0);
  const a2 = await stepBrooklyn(page, "/music-lounge/?lang=zh", 33, 0);
  const aRnb = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-rnb", 32, 0);
  const aHook = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-hook", 32, 0);
  expect(a1.leadVoice, "the default plays the Rhodes (the v2-rnb voice)").toBe("rhodes");
  expect(a1.bars, "the default is deterministic across 2 runs").toEqual(a2.bars);
  expect(a1.bars.slice(0, 32), "the default is not the former default").not.toEqual(MAIN_BROOKLYN_DEFAULT_BARS);
  expect(a1.bars.slice(0, 32), "the default is not v2-rnb alone").not.toEqual(aRnb.bars);
  expect(a1.bars.slice(0, 32), "the default is not v2-hook alone").not.toEqual(aHook.bars);
  expect(a1.bars[32][0], "bar 32 wraps to bar 0 note count").toBe(a1.bars[0][0]);
  // The sung melody starts at bar 2, where the former default is silent. The default's lead is the Rhodes, a synth voice that the piano-note capture does not list,
  // so the proof is the note count of the bar.
  expect(MAIN_BROOKLYN_DEFAULT_BARS[2][3], "the former default has no melody note at bar 2").toBeNull();
  expect(a1.bars[2][0], "bar 2 has more notes than the former default: the sung line has begun").toBeGreaterThan(MAIN_BROOKLYN_DEFAULT_BARS[2][0]);
  // ?lead= still overrides the default voice.
  const aSax = await stepBrooklyn(page, "/music-lounge/?lang=zh&lead=sax", 4, 0);
  expect(aSax.leadVoice, "?lead=sax overrides the default voice").toBe("sax");
  // Side B: the new default is exactly the ?take=v2-melody take (the R&B production does not touch side B).
  const bDef = await stepBrooklyn(page, "/music-lounge/?lang=zh", 33, 1);
  const bMel = await stepBrooklyn(page, "/music-lounge/?lang=zh&take=v2-melody", 33, 1);
  expect(bDef.bars, "side B default equals ?take=v2-melody event-for-event").toEqual(bMel.bars);
  expect(bDef.bars.slice(0, 32), "side B default is not the former default").not.toEqual(MAIN_FIRE_ESCAPE_DEFAULT_BARS);
  // The card follows: the Rhodes is selected by default, the orchestral voice under ?take=v1.
  await page.goto("/music-lounge/?lang=zh");
  await expect(page.locator('[data-track="brooklyn-windowsill"] select'), "the card selects the Rhodes by default").toHaveValue("rhodes");
  await page.goto("/music-lounge/?lang=zh&take=v1");
  await expect(page.locator('[data-track="brooklyn-windowsill"] select'), "the card selects the orchestral voice under ?take=v1").toHaveValue("orchestra");
});
