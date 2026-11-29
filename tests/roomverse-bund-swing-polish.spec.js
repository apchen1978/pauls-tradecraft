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

async function stepCafeTrack(page, url, trackIndex, barCount) {
  await page.goto(url);
  return page.evaluate(async ({ idx, count }) => {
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
      if (!engine.start(idx, false, { vinyl: false })) throw new Error("cafe sound failed to start");

      const deadline = Date.now() + 20000;
      while (engine.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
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
      return { perBarNotes, perBarOscs, perBarBufs };
    } finally {
      AudioContext.prototype.createOscillator = origOsc;
      AudioContext.prototype.createBufferSource = origBuf;
      window.setTimeout = nativeSetTimeout;
    }
  }, { idx: trackIndex, count: barCount });
}

test("Bund Swing plays 48 bars (bridge + finale) deterministically while keeping bars 0-31, ?take=classic (32 bars), and tracks 0-2 identical to main (f7d538f9)", async ({ page }) => {
  // 1. Bund Swing (track 3): default 48 bars + bar 48 wrap vs ?take=classic 32 bars + bar 32 wrap
  const bundDefault1 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 3, 49);
  const bundDefault2 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 3, 49);
  const bundClassic = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=classic", 3, 33);

  // Deterministic across runs.
  expect(bundDefault1).toEqual(bundDefault2);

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

  // 2. Track 0 (Adagio / Morning Light): default 26 bars (bars 0-15 identical to origin/main, 8-bar C-major stepwise extension 16-23,
  // shifted 2-bar cadence 24-25, wrap at 26) vs ?take=classic 18 bars identical to origin/main (d5c35f48 / f7d538f9).
  const adagioDef1 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 0, 27);
  const adagioDef2 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 0, 27);
  const adagioCls = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=classic", 0, 19);
  expect(adagioDef1, "Adagio default is deterministic across runs").toEqual(adagioDef2);
  expect(adagioDef1.perBarNotes.slice(0, 16), "Adagio default bars 0-15 match origin/main note counts").toEqual(MAIN_CAFE_BAR_NOTES[0].slice(0, 16));
  expect(adagioDef1.perBarNotes.slice(24, 26), "Adagio default bars 24-25 cadence matches origin/main bars 16-17").toEqual(MAIN_CAFE_BAR_NOTES[0].slice(16, 18));
  for (let bar = 16; bar < 24; bar += 1) {
    expect(adagioDef1.perBarNotes[bar], `Adagio extension bar ${bar} has chord(5)+bass(2)+sparse melody`).toBeGreaterThanOrEqual(8);
    expect(adagioDef1.perBarNotes[bar], `Adagio extension bar ${bar} sparse density bounded`).toBeLessThanOrEqual(11);
  }
  expect(adagioCls.perBarNotes.slice(0, 18), "Adagio classic 18-bar note counts match origin/main").toEqual(MAIN_CAFE_BAR_NOTES[0]);
  for (let bar = 0; bar < 16; bar += 1) {
    expect(adagioDef1.perBarOscs[bar] - adagioCls.perBarOscs[bar], `Adagio bar ${bar} warm bass 2nd harmonic (+2)`).toBe(2);
    expect(adagioDef1.perBarBufs[bar] - adagioCls.perBarBufs[bar], `Adagio bar ${bar} no pluck click buffers`).toBe(0);
  }
  expect(adagioDef1.perBarOscs[24] - adagioCls.perBarOscs[16], "Adagio cadence bar 24 warm bass (+2)").toBe(2);
  expect(adagioDef1.perBarOscs[25] - adagioCls.perBarOscs[17], "Adagio cadence bar 25 warm bass (+2)").toBe(2);
  expect(adagioDef1.perBarOscs[26], "Adagio default bar 26 wraps to bar 0 osc count").toBe(adagioDef1.perBarOscs[0]);
  expect(adagioCls.perBarOscs[18], "Adagio classic bar 18 wraps to bar 0 osc count").toBe(adagioCls.perBarOscs[0]);

  // 3. Tracks 1 (Afternoon Alley) and 2 (Bund at Night) match frozen origin/main (f7d538f9) bar-by-bar in both default and ?take=classic.
  for (const idx of [1, 2]) {
    const defTrack = await stepCafeTrack(page, "/music-lounge/?lang=zh", idx, 18);
    const clsTrack = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=classic", idx, 18);
    expect(defTrack.perBarNotes, `cafe track ${idx} default matches origin/main`).toEqual(MAIN_CAFE_BAR_NOTES[idx]);
    expect(clsTrack.perBarNotes, `cafe track ${idx} classic matches origin/main`).toEqual(MAIN_CAFE_BAR_NOTES[idx]);
    expect(defTrack, `cafe track ${idx} default equals classic`).toEqual(clsTrack);
  }
});
