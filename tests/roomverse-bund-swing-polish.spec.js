import { test, expect } from "@playwright/test";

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

test("Bund Swing applies synthesis polish deterministically while keeping ?take=classic and tracks 0-2 identical", async ({ page }) => {
  // 1. Bund Swing (track 3, 32 bars): default vs ?take=classic
  const bundDefault1 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 3, 32);
  const bundDefault2 = await stepCafeTrack(page, "/music-lounge/?lang=zh", 3, 32);
  const bundClassic = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=classic", 3, 32);

  // Deterministic across runs.
  expect(bundDefault1).toEqual(bundDefault2);
  // Same 32-bar note counts (no melody, rhythm, or form changes).
  expect(bundDefault1.perBarNotes, "32-bar note counts unchanged").toEqual(bundClassic.perBarNotes);

  // Every bar adds +4 oscillators (2nd harmonic triangle on each of the 4 walking bass beats).
  // And adds +4 click bufferSources (bass) plus +1 breath bufferSource per lead note on choruses 0, 1, 3.
  const tuneCounts = [6, 5, 6, 6, 6, 6, 6, 6];
  for (let bar = 0; bar < 32; bar += 1) {
    const chorus = Math.floor(bar / 8) % 4;
    const leadVoices = chorus === 2 ? 0 : chorus === 3 ? 2 : 1;
    const expectedExtraBufs = 4 + tuneCounts[bar % 8] * leadVoices;
    expect(bundDefault1.perBarOscs[bar] - bundClassic.perBarOscs[bar], `bar ${bar} upright bass 2nd harmonic`).toBe(4);
    expect(bundDefault1.perBarBufs[bar] - bundClassic.perBarBufs[bar], `bar ${bar} pluck clicks + breath puffs`).toBe(expectedExtraBufs);
  }

  // 2. Tracks 0 (Adagio), 1 (Afternoon Alley), 2 (Bund at Night) must be 100% identical between default and ?take=classic.
  for (const idx of [0, 1, 2]) {
    const defTrack = await stepCafeTrack(page, "/music-lounge/?lang=zh", idx, 18);
    const clsTrack = await stepCafeTrack(page, "/music-lounge/?lang=zh&take=classic", idx, 18);
    expect(defTrack, `cafe track ${idx} untouched by Bund Swing polish`).toEqual(clsTrack);
  }
});
