import { test, expect } from "@playwright/test";
import { TRACKS } from "../public/music-lounge/tracks.js";

const PAGE = "/music-lounge/?lang=zh";

function installAudioProbe() {
  const origConnect = AudioNode.prototype.connect;
  const analysers = new WeakMap();
  let lastCtx = null;
  let lastAnalyser = null;

  function ensureAnalyser(ctx) {
    let analyser = analysers.get(ctx);
    if (!analyser) {
      analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analysers.set(ctx, analyser);
    }
    lastCtx = ctx;
    lastAnalyser = analyser;
    return analyser;
  }

  AudioNode.prototype.connect = function (dest, ...rest) {
    const result = origConnect.call(this, dest, ...rest);
    try {
      if (dest && dest instanceof AudioDestinationNode && this.context) {
        const analyser = ensureAnalyser(this.context);
        if (this !== analyser) origConnect.call(this, analyser);
      }
    } catch {
      /* ignore non-AudioNode targets */
    }
    return result;
  };

  window.__audioProbe = {
    ctxState() {
      return lastCtx ? lastCtx.state : "none";
    },
    sample() {
      if (!lastAnalyser) return { peak: 0, rms: 0, hasAnalyser: false };
      const buf = new Float32Array(lastAnalyser.fftSize);
      lastAnalyser.getFloatTimeDomainData(buf);
      let peak = 0;
      let sumSq = 0;
      for (let i = 0; i < buf.length; i += 1) {
        const v = buf[i];
        const av = Math.abs(v);
        if (av > peak) peak = av;
        sumSq += v * v;
      }
      return { peak, rms: Math.sqrt(sumSq / buf.length), hasAnalyser: true };
    },
  };
}

for (const track of TRACKS) {
  test(`audio health: ${track.id} (${track.title.zh}) plays without clipping, pauses/resumes, and silences on stop`, async ({ page }) => {
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(String(error)));
    await page.addInitScript(installAudioProbe);

    await page.goto(PAGE);
    // Paul 2026-12-26: three other takes sit under their track's 「其他版本」, which opens first.
    const home = { "morning-pour-extended": "morning-pour", "sunday-waltz-extended": "sunday-waltz", "bund-swing-no-trumpet": "bund-swing" }[track.id];
    if (home) await page.locator(`#${home} .versions summary`).click();
    const playButton = page.locator(home ? `#${track.id} .play-button` : `#${track.id} > .track-top .play-button`);
    await expect(playButton).toBeVisible({ timeout: 30000 });
    await playButton.click();

    await expect(page.locator("#player-status")).toHaveText("播放中", { timeout: 30000 });

    let maxPeak = 0;
    for (let i = 0; i < 35; i += 1) {
      const { peak, hasAnalyser } = await page.evaluate(() => window.__audioProbe.sample());
      expect(hasAnalyser, "destination analyser attached").toBe(true);
      if (peak > maxPeak) maxPeak = peak;
      await page.waitForTimeout(100);
    }
    expect(maxPeak, `${track.id} audible signal`).toBeGreaterThan(0.001);
    expect(maxPeak, `${track.id} no clipping`).toBeLessThan(0.99);

    const pauseButton = page.locator("#player-pause");
    await expect(pauseButton).toBeVisible();
    await pauseButton.click();
    await expect.poll(() => page.evaluate(() => window.__audioProbe.ctxState()), { timeout: 5000 }).toBe("suspended");
    await expect(page.locator("#player-status")).toHaveText("已暫停");

    await pauseButton.click();
    await expect.poll(() => page.evaluate(() => window.__audioProbe.ctxState()), { timeout: 5000 }).toBe("running");
    await expect(page.locator("#player-status")).toHaveText("播放中");
    await expect
      .poll(async () => (await page.evaluate(() => window.__audioProbe.sample())).peak, { timeout: 5000, intervals: [100] })
      .toBeGreaterThan(0.001);

    await page.locator("#player-stop").click();
    // The persistent bar returns to its play action. Check the signal separately below.
    await expect(page.locator("#player-stop")).toBeHidden({ timeout: 8000 });
    await expect(page.locator("#player-kicker")).toHaveText("待播放");
    await expect(page.locator("#player-status")).toBeEmpty();
    await expect(pauseButton).toHaveAccessibleName(`播放: ${track.title.zh}`);
    await expect
      .poll(async () => (await page.evaluate(() => window.__audioProbe.sample())).peak, { timeout: 5000, intervals: [100] })
      .toBe(0);

    for (let i = 0; i < 5; i += 1) {
      await page.waitForTimeout(100);
      const { peak } = await page.evaluate(() => window.__audioProbe.sample());
      expect(peak, `${track.id} stays silent after stop (sample ${i + 1})`).toBe(0);
    }

    expect(pageErrors, `${track.id} zero page errors`).toEqual([]);
  });
}
