import { test, expect } from "@playwright/test";

// Regression test for Brooklyn Windowsill (bedroom/sound.js Side A) bars 16-17:
// `local >= 2` (from 6edea84e) was left in place when #1222 added LICKS[16..17],
// causing bars 16-17 (where local is 0 and 1) to skip keys, LICKS[16-17], pad, and bell@17.
// Default mode must schedule those voices on bars 16-17, while ?take=classic stays unaffected.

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

test("Brooklyn Windowsill schedules LICKS, keys, pad, and bell on bars 16-17 while keeping ?take=classic untouched", async ({ page }) => {
  const defaultRun = await stepBrooklynBars(page, "/music-lounge/?lang=zh&take=v1", 19); // ?take=v1 is the version that was the default when this bug was fixed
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
