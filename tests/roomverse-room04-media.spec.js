import { expect, test } from "@playwright/test";

const room = "/prototype/roomverse-3d/cafe/";
const trackPath = /\/cafe\/audio\/room04-track-\d-v[345]\.(m4a|ogg)$/; // sides 0, 2 and 3 retain a fallback

async function openRecord(page) {
  await page.goto(room + "?lang=zh");
  await page.locator("#enter").click();
  await page.waitForFunction(() => Boolean(window.__room04));
  await page.evaluate(() => window.__room04.setView("record", true));
  await expect(page.locator("#recordHit")).toBeVisible();
}

// A real press on the record button. locator.click waits until the box stops moving between
// frames; the projected target is rewritten while the room draws, so that wait never ends
// on a slow frame. The point is the button's own centre, and only if that centre is the button.
async function clickRecord(page) {
  const point = await page.evaluate(() => {
    const button = document.querySelector("#recordHit");
    const box = button.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    return { x, y, top: document.elementFromPoint(x, y)?.id || "" };
  });
  expect(point.top).toBe("recordHit");
  await page.mouse.click(point.x, point.y);
}

test("Room 04 native media survives a page hide and follows the media controls", async ({ page }) => {
  test.setTimeout(240000);
  await page.addInitScript(() => {
    const session = navigator.mediaSession;
    window.mediaActions = {};
    const register = session.setActionHandler.bind(session);
    session.setActionHandler = (name, handler) => {
      window.mediaActions[name] = handler;
      return register(name, handler);
    };
  });
  const requests = [], errors = [];
  page.on("request", (request) => { if (trackPath.test(request.url())) requests.push(request.url()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await openRecord(page);
  expect(requests).toEqual([]);
  await expect(page.locator("audio")).toHaveCount(1);
  await clickRecord(page);
  const state = () => page.evaluate(() => window.__room04.soundState());
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(0.1);
  expect(requests.some((url) => /room04-track-0-v5\.(m4a|ogg)$/.test(url))).toBe(true);
  expect(await page.locator("audio").getAttribute("src")).toMatch(/room04-track-0-v5\.(m4a|ogg)$/);
  expect(await page.evaluate(() => ({
    title: navigator.mediaSession.metadata.title,
    artist: navigator.mediaSession.metadata.artist,
    artwork: navigator.mediaSession.metadata.artwork[0].src,
    playbackState: navigator.mediaSession.playbackState,
  }))).toMatchObject({ title: "慢板", artist: "ROOMVERSE", artwork: /room04-record-cover-0-512-v1\.jpg$/, playbackState: "playing" });

  await page.evaluate(() => window.mediaActions.pause());
  await expect.poll(async () => (await state()).playing).toBe(false);
  await page.evaluate(() => window.mediaActions.play());
  await expect.poll(async () => (await state()).playing, { timeout: 15000 }).toBe(true);

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const previousTime = (await state()).currentTime;
  const previousAngle = await page.evaluate(() => window.__room04.recordState().platterAngle);
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(previousTime + 0.2);
  expect(await page.evaluate(() => window.__room04.recordState().platterAngle)).toBe(previousAngle);
  await page.evaluate(() => window.mediaActions.nexttrack());
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 15000 }).toEqual({ track: 3, playing: true }); // the second side to play is Bund Swing
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.locator("#bubble [data-cover]")).toHaveAttribute("src", /room04-record-cover-3-v1\.webp/);
  expect(await page.evaluate(() => window.__room04.recordState().armAngle)).toBeGreaterThan(0.28);
  await page.evaluate(() => window.mediaActions.pause());
  expect((await state()).playing).toBe(false);
  expect(await page.evaluate(() => navigator.mediaSession.playbackState)).toBe("paused");
  expect(await page.evaluate(() => window.__room04.recordState().armAngle)).toBeCloseTo(0.28);
  await page.evaluate(() => window.mediaActions.play());
  await expect.poll(async () => (await state()).playing, { timeout: 15000 }).toBe(true);
  await page.evaluate(() => window.mediaActions.previoustrack());
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 15000 }).toEqual({ track: 0, playing: true });
  await page.evaluate(() => window.mediaActions.previoustrack());
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 15000 }).toEqual({ track: 11, playing: true });
  await page.evaluate(() => window.mediaActions.previoustrack());
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 15000 }).toEqual({ track: 10, playing: true });
  await page.evaluate(() => window.mediaActions.previoustrack());
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 15000 }).toEqual({ track: 9, playing: true });
  await page.evaluate(() => window.mediaActions.previoustrack());
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 15000 }).toEqual({ track: 8, playing: true });
  await page.evaluate(() => window.mediaActions.previoustrack());
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 15000 }).toEqual({ track: 2, playing: true });
  await page.locator("audio").evaluate(audio => { audio.currentTime = audio.duration - 0.15; });
  await expect.poll(async () => (await state()).track, { timeout: 15000 }).toBe(8);
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  await page.locator("audio").evaluate((audio) => { audio.currentTime = audio.duration - 0.15; });
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 15000 }).toEqual({ track: 9, playing: true });
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  await page.locator("audio").evaluate((audio) => { audio.currentTime = audio.duration - 0.15; });
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 15000 }).toEqual({ track: 10, playing: true });
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  await page.locator("audio").evaluate((audio) => { audio.currentTime = audio.duration - 0.15; });
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 15000 }).toEqual({ track: 11, playing: true });
  await expect.poll(async () => (await state()).currentTime, { timeout: 15000 }).toBeGreaterThan(.15);
  await page.locator("audio").evaluate((audio) => { audio.currentTime = audio.duration - 0.15; });
  await expect.poll(async () => ({ track: (await state()).track, playing: (await state()).playing }), { timeout: 45000 }).toEqual({ track: 0, playing: true });
  await page.locator("#recordHit").dispatchEvent("click"); // The projected tap target moves as the platter spins.
  expect((await state()).playing).toBe(false);
  expect(errors).toEqual([]);
});

test("Room 04 retries in Opus and retains the synthesizer if both formats fail", async ({ page }) => {
  test.setTimeout(240000);
  await page.route("**/audio/room04-track-0-v5.m4a", (route) => route.fulfill({ status: 503 }));
  await page.route("**/audio/room04-track-3-v*.*", (route) => route.fulfill({ status: 503 })); // the second side to play (block both v4 and v3 fallback to exercise synth)
  await openRecord(page);
  await clickRecord(page);
  // The m4a is forced to 503, so playback waits out that failure and then starts the Opus file.
  await expect.poll(() => page.locator("audio").evaluate((audio) => audio.currentTime), { timeout: 45000 }).toBeGreaterThan(0.1);
  await expect(page.locator("audio")).toHaveAttribute("src", /room04-track-0-v5\.ogg$/);
  await page.locator("#recordHit").dispatchEvent("click");
  await page.locator("#recordHit").dispatchEvent("click");
  await expect.poll(() => page.evaluate(() => window.__room04.soundState().backend), { timeout: 45000 }).toBe("synth");
  await expect.poll(() => page.evaluate(() => window.__room04.soundState().notes), { timeout: 45000 }).toBeGreaterThan(0);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const hidden = await page.evaluate(() => ({ sound: window.__room04.soundState(), record: window.__room04.recordPlaying() }));
  expect(hidden.sound.playing, "the synth stops when the page hides").toBe(false);
  expect(hidden.sound.backend, "the synth fallback is released").toBe("media");
  expect(hidden.record, "the record player shows stopped").toBe(false);
});

test("Adagio retains the previous take when the new files are unavailable", async ({ page }) => {
  await page.route("**/audio/room04-track-0-v5.*", route => route.fulfill({ status: 503 }));
  await openRecord(page);
  await clickRecord(page);
  await expect(page.locator("audio")).toHaveAttribute("src", /room04-track-0-v4\.(m4a|ogg)$/);
  await expect.poll(() => page.evaluate(() => window.__room04.soundState().currentTime), { timeout: 15000 }).toBeGreaterThan(0.1);
});

test("Room 04 Night on the Bund falls back from v6 to v5 when v6 returns 503", async ({ page }) => {
  test.setTimeout(240000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/audio/room04-track-2-v6.*", (route) => route.fulfill({ status: 503 }));
  await openRecord(page);
  await clickRecord(page);
  await expect.poll(() => page.evaluate(() => window.__room04.soundState().track), { timeout: 15000 }).toBe(0);
  // Advance to side 2 (Night on the Bund) via previous track from side 0 (order: 0 -> 3 -> 1 -> 2)
  await page.evaluate(() => {
    for (let i = 0; i < 3; i++) window.__room04.recordNext();
  });
  await expect.poll(() => page.evaluate(() => window.__room04.soundState().track), { timeout: 15000 }).toBe(2);
  await expect.poll(() => page.locator("audio").evaluate((audio) => audio.currentTime), { timeout: 45000 }).toBeGreaterThan(0.1);
  await expect(page.locator("audio")).toHaveAttribute("src", /room04-track-2-v5\.(m4a|ogg)$/);
  expect(await page.evaluate(() => window.__room04.soundState().backend)).toBe("media");
  expect(errors).toEqual([]);
});

test("Room 04 serves all four tracks in both formats within the audio budget", async ({ request }) => {
  let total = 0;
  for (let index = 0; index < 4; index++) {
    for (const [extension, mime] of [["m4a", "audio/mp4"], ["ogg", "audio/ogg"]]) {
      const version = ["v5", "v3", "v6", "v4"][index];
      const response = await request.get(`${room}audio/room04-track-${index}-${version}.${extension}`);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain(mime);
      const bytes = (await response.body()).length;
      expect(bytes).toBeGreaterThan(0);
      expect(bytes).toBeLessThanOrEqual(2_000_000);
      total += bytes;
      await response.dispose();
    }
  }
  // Retained backups for Adagio (track 0), Night on the Bund (track 2) and Bund Swing (track 3) are also counted in the 8 MB folder budget.
  for (const index of [0, 2, 3]) {
    for (const [extension, mime] of [["m4a", "audio/mp4"], ["ogg", "audio/ogg"]]) {
      const response = await request.get(`${room}audio/room04-track-${index}-${index === 3 ? "v3" : "v4"}.${extension}`);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain(mime);
      const bytes = (await response.body()).length;
      expect(bytes).toBeGreaterThan(0);
      expect(bytes).toBeLessThanOrEqual(2_000_000);
      total += bytes;
      await response.dispose();
    }
  }
  // Paul 2026-11-30: Room 04 may have more room for its music. One file up to 2 MB, all files up to 8 MB.
  expect(total).toBeLessThanOrEqual(8_000_000);
});

// Paul 2026-11-30: Bund Swing is the lead of the Shanghai room, so it plays second. A side keeps its own number (files, cover, lines); only the order changes.
test("Room 04 plays the sides in the written order and goes round again", async ({ page }) => {
  test.setTimeout(150000);
  await openRecord(page);
  await clickRecord(page);
  const title = () => page.evaluate(() => window.__room04.soundState().title);
  await expect.poll(title, { timeout: 15000 }).toBe("慢板");
  const seen = ["慢板"];
  for (let step = 0; step < 8; step++) {
    const before = seen[seen.length - 1];
    await page.evaluate(() => window.__room04.recordNext());
    await expect.poll(title, { timeout: 15000 }).not.toBe(before);
    seen.push(await title());
    if (step === 6) {
      await expect(page.locator("audio")).toHaveAttribute("src", /first-lamps-of-dusk\.m4a\?v=/);
      await expect(page.locator("#bubble [data-cover]")).toHaveAttribute("src", /sleeve-first-lamps-of-dusk\.webp/);
      await expect(page.locator("#bubble [data-line]")).toContainText("初燈時分");
    }
    if (step === 5) {
      await expect(page.locator("audio")).toHaveAttribute("src", /windows-at-the-bay\.m4a\?v=/);
      await expect(page.locator("#bubble [data-cover]")).toHaveAttribute("src", /sleeve-windows-at-the-bay\.webp/);
      await expect(page.locator("#bubble [data-line]")).toContainText("海灣傍晚的窗");
    }
    if (step === 4) {
      await expect(page.locator("audio")).toHaveAttribute("src", /lights-at-the-landing\.m4a\?v=/);
      await expect(page.locator("#bubble [data-cover]")).toHaveAttribute("src", /lights-at-the-landing\.webp/);
      await expect(page.locator("#bubble [data-line]")).toContainText("渡口的燈");
    }
    if (step === 3) {
      await expect(page.locator("audio")).toHaveAttribute("src", /first-train\.m4a\?v=/);
      await expect(page.locator("#bubble [data-cover]")).toHaveAttribute("src", /first-train\.webp/);
      await expect(page.locator("#bubble [data-line]")).toContainText("雨霽首班車");
    }
    if (step === 2) await expect(page.locator("audio")).toHaveAttribute("src", /room04-track-2-v6\.(m4a|ogg)$/);
  }
  expect(seen).toEqual(["慢板", "十里洋場", "午後弄堂", "夜色外灘", "雨霽首班車", "渡口的燈", "海灣傍晚的窗", "初燈時分", "慢板"]);
});

test("Room 04 the record round continues with Morning Pour, Sunday Waltz, and ends with Golden Tide, with its own line and cover", async ({ page }) => {
  test.setTimeout(150000);
  await openRecord(page);
  const seen = [];
  for (let i = 0; i < 12; i++) {
    const side = await page.evaluate(async () => {
      window.__room04.stopRecordPlayback();
      await new Promise((resolve) => setTimeout(resolve, 300));
      window.__room04.playRecord();
      await new Promise((resolve) => setTimeout(resolve, 2200));
      const s = window.__room04.soundState();
      return { title: s.title, golden: Boolean(s.golden), waltz: Boolean(s.waltz), morning: Boolean(s.morning), notes: s.notes };
    });
    seen.push(side.title);
    if (side.waltz) {
      expect(side.notes, "the waltz is sounding").toBeGreaterThan(0);
      await expect(page.locator("#bubble [data-line]")).toContainText("週日華爾滋");
      await expect(page.locator("#bubble [data-cover]")).toHaveAttribute("src", /sunday-waltz\.webp/);
    }
    if (side.golden) {
      expect(side.notes, "Golden Tide is sounding").toBeGreaterThan(0);
      await expect(page.locator("#bubble [data-line]")).toContainText("金色潮汐");
      await expect(page.locator("#bubble [data-cover]")).toHaveAttribute("src", /golden-tide\.webp/);
      break;
    }
  }
  expect(seen.slice(-4)).toEqual(["午後上行", "早安咖啡", "週日華爾滋", "金色潮汐"]);
  await page.evaluate(() => window.__room04.stopRecordPlayback());
});
