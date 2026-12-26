import { test, expect } from "@playwright/test";

// Regression test for Brooklyn Windowsill (bedroom/sound.js Side A) bars 16-17:
// `local >= 2` (from 6edea84e) was left in place when #1222 added LICKS[16..17],
// causing bars 16-17 (where local is 0 and 1) to skip keys, LICKS[16-17], pad, and bell@17.
// That line is now ?take=brooklyn-v1 (take 2 became the default on 2026-12-26); it must still schedule those voices on bars 16-17, while ?take=classic stays unaffected.

async function stepBrooklynBars(page, url, barCount = 19) {
  await page.goto(url);
  return page.evaluate(async (count) => {
    const nativeSetTimeout = window.setTimeout;
    let nextBarCb = null;
    window.setTimeout = (fn, ms, ...args) => {
      if (typeof fn === "function" && fn.name === "scheduleBar") {
        nextBarCb = fn;
        return 1;
      }
      return nativeSetTimeout(fn, ms, ...args);
    };

    try {
      const { createRoomRecord } = await import("/prototype/roomverse-3d/bedroom/sound.js?v=auto");
      const rec = createRoomRecord();
      const started = rec.start(0);
      if (!started) throw new Error("record failed to start");

      // Wait for piano/strings samples to finish loading and bar 0 to schedule.
      const deadline = Date.now() + 20000;
      while (rec.state().bars === 0) {
        if (Date.now() > deadline) throw new Error("timed out waiting for bar 0");
        await new Promise((r) => nativeSetTimeout(r, 30));
      }

      const perBar = [rec.state().notes];
      while (rec.state().bars < count) {
        if (!nextBarCb) throw new Error(`missing scheduleBar callback at bar ${rec.state().bars}`);
        const cb = nextBarCb;
        nextBarCb = null;
        const before = rec.state().notes;
        cb();
        perBar.push(rec.state().notes - before);
      }

      rec.stop();
      return { perBar, state: rec.state() };
    } finally {
      window.setTimeout = nativeSetTimeout;
    }
  }, barCount);
}

test("Brooklyn Windowsill ?take=brooklyn-v1 schedules LICKS, keys, pad, and bell on bars 16-17 while keeping ?take=classic untouched", async ({ page }) => {
  const defaultRun = await stepBrooklynBars(page, "/music-lounge/?lang=zh&take=brooklyn-v1", 19);
  const classicRun = await stepBrooklynBars(page, "/music-lounge/?lang=zh&take=classic", 19);

  // Pre-fix dead-code counts on bars 16 and 17 were 25 (kick 2 + sub808 2 + snare 2 + bass 3 +
  // piano comp 10 + impact 1 + sub808 1 + strings swell 4) and 21 (kick 2 + sub808 2 + snare 3 +
  // bass 3 + slide 1 + piano comp 10). With the fix, bar 16 adds keys(4) + LICKS[16] orchestra(6)
  // + pad(1) = +11 notes (36), and bar 17 adds keys(4) + LICKS[17] orchestra+thirdBelow+bell(10)
  // + pad(1) = +15 notes (36).
  expect(defaultRun.perBar[16], "default bar 16 includes keys, LICKS[16], and pad").toBeGreaterThan(25);
  expect(defaultRun.perBar[17], "default bar 17 includes keys, LICKS[17], bell@17, and pad").toBeGreaterThan(21);

  // Intro bars 0-1 remain untouched (no keys, LICKS, or pad).
  expect(defaultRun.perBar[0]).toBe(classicRun.perBar[0]);
  expect(defaultRun.perBar[1]).toBe(classicRun.perBar[1] + 1); // +1 for non-classic bass slide on bar 1

  // ?take=classic must stay completely unaffected: bars 16-17 repeat bars 0-1 (no melody/keys/pad).
  expect(classicRun.perBar[16], "classic bar 16 matches classic bar 0").toBe(classicRun.perBar[0]);
  expect(classicRun.perBar[17], "classic bar 17 matches classic bar 1").toBe(classicRun.perBar[1]);
});

test("Brooklyn Windowsill take 2 plays a written tune whose opening returns unchanged, with one high point, one rise in level and a held last note", async ({ page }) => {
  await page.goto("/music-lounge/?lang=zh");
  const take = await page.evaluate(async () => (await import("/prototype/roomverse-3d/bedroom/sound.js?v=auto")).windowTake);
  const { theme, tune, level } = take;
  // The opening phrase (bars 4-7) comes back note for note at bars 16-19, and its first bar once more at bar 24.
  for (let k = 0; k < 4; k += 1) {
    expect(tune[4 + k], `bar ${4 + k} is the theme`).toEqual(theme[k]);
    expect(tune[16 + k], `bar ${16 + k} repeats the theme unchanged`).toEqual(theme[k]);
  }
  expect(tune[24]).toEqual(theme[0]);
  // Bar 19 is A7(b9): the theme's last bar has no C natural, so it sits on both Am7 and A7.
  expect(theme[3].some(([, midi]) => midi % 12 === 0)).toBe(false);
  // One high point: the highest note of the piece is played only in bar 20.
  const highest = Math.max(...Object.values(tune).flat().map(([, midi]) => midi));
  const barsWithHighest = Object.entries(tune).filter(([, notes]) => notes.some(([, midi]) => midi === highest)).map(([bar]) => Number(bar));
  expect(barsWithHighest).toEqual([20]);
  // One rise: the loudest bar is bar 20, about 8 dB above the quietest.
  expect(level).toHaveLength(32);
  expect(level.indexOf(Math.max(...level))).toBe(20);
  const rangeDb = 20 * Math.log10(Math.max(...level) / Math.min(...level));
  expect(rangeDb).toBeGreaterThan(7);
  expect(rangeDb).toBeLessThan(10);
  // The last bar is one long note.
  expect(tune[31]).toHaveLength(1);
  expect(tune[31][0][2]).toBeGreaterThanOrEqual(16);

  // In the engine: the first two bars are the piano and the bass alone (fewer notes than the old take), and it is the same every time.
  const runA = await stepBrooklynBars(page, "/music-lounge/?lang=zh", 33);
  const runB = await stepBrooklynBars(page, "/music-lounge/?lang=zh", 33);
  const oldRun = await stepBrooklynBars(page, "/music-lounge/?lang=zh&take=brooklyn-v1", 5);
  expect(runA.perBar).toEqual(runB.perBar);
  expect(runA.perBar[0]).toBeLessThan(oldRun.perBar[0]);
  expect(runA.perBar[16], "bar 16, the light comes on, is fuller than bar 4").toBeGreaterThan(runA.perBar[4]);
  expect(runA.perBar[32], "bar 32 wraps to bar 0").toBe(runA.perBar[0]);
});
