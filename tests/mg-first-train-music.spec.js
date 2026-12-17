import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

// Astra 2026-12-18: MG's desk player gains a fifth tune — First Train After Rain / 雨霽首班車.
// It is the full 61.5 s remix and shares the Music Lounge recording directly
// (/music-lounge/first-train.m4a?v=ec76cfb913): no copy under mg-mini-demo/assets, no re-encode.
// Covered here: five tracks & order, labels in zh/en at 390 and 1440, NEW badge, deep link, shared
// source, preload="none" / no autoplay / no preload traffic, real playback, pause, resume, loop,
// next-tune while playing with no overlapping audio, and MG toys / sound still working alongside.

const PAGE = "/mg-mini-demo/";
const FIFTH_SRC = "/music-lounge/first-train.m4a?v=ec76cfb913";
const IDS = ["bund-swing", "late-night-game", "adagio", "afternoon-alley", "first-train"];
const ZH = ["十里洋場", "夜戰", "慢板", "午後弄堂", "雨霽首班車"];
const EN = ["The Bund Swing", "Late-Night Game", "Adagio", "Afternoon Alley", "First Train After Rain"];
const AUDIO_IDS = ["deskMusic", "deskMusicGame", "deskMusicAdagio", "deskMusicAlley", "deskMusicFirstTrain"];

async function open(page, { lang = "zh", width = 390 } = {}) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(PAGE + (lang === "en" ? "?lang=en" : "?lang=zh"), { waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", /idle\/\d+\.webp$/, { timeout: 15000 });
}

const audioInfo = (page) => page.evaluate(() => Array.from(document.querySelectorAll(".desk-music")).map((a) => ({
  id: a.id,
  src: a.getAttribute("src"),
  preload: a.getAttribute("preload"),
  loop: a.loop,
  paused: a.paused,
  currentTime: Number(a.currentTime.toFixed(2)),
  readyState: a.readyState,
  error: a.error ? a.error.code : null,
  duration: Number.isFinite(a.duration) ? Number(a.duration.toFixed(2)) : null,
})));

const unpausedIndexes = async (page) => (await audioInfo(page)).map((a, i) => (a.paused ? -1 : i)).filter((i) => i >= 0);

test("five desk tunes, in order: the fifth is First Train After Rain sharing the Lounge recording (390 & 1440, zh & en)", async ({ page }) => {
  // the recording lives once, under public/music-lounge — never duplicated into the MG asset folder
  expect(fs.existsSync(path.join(process.cwd(), "public/music-lounge/first-train.m4a"))).toBe(true);
  const mgAssets = fs.readdirSync(path.join(process.cwd(), "public/mg-mini-demo/assets"));
  expect(mgAssets.some((name) => /first.?train/i.test(name))).toBe(false);

  for (const width of [390, 1440]) {
    for (const lang of ["zh", "en"]) {
      const requests = [];
      const onRequest = (r) => { if (/first-train\.m4a/.test(r.url())) requests.push(r.url()); };
      page.on("request", onRequest);
      await open(page, { lang, width });
      try {
        const list = await audioInfo(page);
        expect(list.map((a) => a.id)).toEqual(AUDIO_IDS);
        expect(list.map((a) => a.src)).toEqual([
          "assets/mg-bund-swing.mp3",
          "assets/mg-late-night-game.mp3",
          "assets/mg-adagio.mp3",
          "assets/mg-afternoon-alley.mp3",
          FIFTH_SRC,
        ]);
        // preload="none", loop, nothing loaded and nothing playing before a press
        expect(list.every((a) => a.preload === "none" && a.loop === true)).toBe(true);
        expect(list.every((a) => a.paused && a.currentTime === 0 && a.readyState === 0)).toBe(true);
        expect(requests, "preload=none means no request for the fifth recording before pressing play").toEqual([]);

        const titles = lang === "zh" ? ZH : EN;
        const excerpt = lang === "zh" ? "（節錄）" : " (excerpt)";
        await expect(page.locator("#musicTrack")).toHaveAttribute("data-track", "bund-swing");
        await expect(page.locator("#musicNew")).toBeHidden();

        for (let i = 0; i < IDS.length; i += 1) {
          await page.locator("#btnMusicNext").click();
          // after the fifth click we are back on the first tune
          const at = (i + 1) % IDS.length;
          const id = IDS[at];
          const title = titles[at];
          await expect(page.locator("#musicTrack")).toHaveAttribute("data-track", id, { timeout: 4000 });
          await expect(page.locator("#musicTrack")).toContainText(title);
          if (at === 4) {
            // the fifth is the full piece: no "excerpt" wording, and the NEW badge is shown
            await expect(page.locator("#musicTrack")).toHaveText(lang === "zh" ? "原創曲 · 雨霽首班車" : "Original music · First Train After Rain");
            await expect(page.locator("#musicNew")).toBeVisible();
            await expect(page.locator("#musicNew")).toHaveText("NEW");
          } else {
            await expect(page.locator("#musicTrack")).toContainText(excerpt);
            await expect(page.locator("#musicNew")).toBeHidden();
          }
          const link = page.locator("#musicFull");
          await expect(link).toHaveText(lang === "zh" ? `在 Music Lounge 聽《${title}》` : `Find ${title} in the Music Lounge`);
          await expect(link).toHaveAttribute("href", `/music-lounge/?lang=${lang}#${id}`);
          if (at === 4) {
            expect(await audioInfo(page)).toMatchObject({ length: 5 });
            expect((await audioInfo(page)).every((a) => a.paused && a.currentTime === 0)).toBe(true);
            expect(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth)).toBe(true);
            // the Music Lounge deep link is the matching card
            expect(requests).toEqual([]);
          }
        }
      } finally {
        page.off("request", onRequest);
      }
    }
  }
});

test("the fifth tune really plays, pauses, resumes, loops, and switching never overlaps another track (390px zh)", async ({ page }) => {
  const errors = [];
  const responses = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("response", (r) => { if (/first-train\.m4a/.test(r.url())) responses.push(r.status()); });
  await open(page, { lang: "zh", width: 390 });

  // select the fifth tune (do not play yet)
  for (let i = 0; i < 4; i += 1) await page.locator("#btnMusicNext").click();
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 雨霽首班車", { timeout: 4000 });
  await expect(page.locator("#musicNew")).toBeVisible();
  await page.waitForTimeout(400);
  expect((await audioInfo(page)).every((a) => a.paused && a.readyState === 0)).toBe(true);
  expect(responses, "nothing fetched until play is pressed").toEqual([]);

  // play — the fifth audio advances, the other four stay paused
  await page.locator("#btnMusic").click();
  await expect(page.locator("#stage")).toHaveClass(/music-on/, { timeout: 5000 });
  await expect(page.locator("#musicAction")).toHaveText("暫停桌邊音樂");
  await expect.poll(async () => (await unpausedIndexes(page)), { timeout: 6000 }).toEqual([4]);
  await expect.poll(async () => (await audioInfo(page))[4].currentTime, { timeout: 8000, intervals: [250] }).toBeGreaterThan(0.6);
  await expect.poll(async () => (await audioInfo(page))[4].duration, { timeout: 8000, intervals: [250] }).toBeGreaterThan(61);
  let info = await audioInfo(page);
  expect(info[4].readyState).toBeGreaterThanOrEqual(2);
  expect(info[4].error).toBeNull();
  expect(info.filter((a) => !a.paused)).toHaveLength(1);
  expect(responses.some((code) => code >= 200 && code < 300)).toBe(true);

  // MG's own sound toggle and toys keep working while the music is playing
  await expect(page.locator("#btnSound")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#btnSound").click();
  await expect(page.locator("#btnSound")).toHaveAttribute("aria-pressed", "false");
  await page.locator("#btnSound").click();
  await expect(page.locator("#btnSound")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#btnTreat").click();
  await expect(page.locator(".stage-toy")).toHaveCount(1, { timeout: 4000 });
  expect(await unpausedIndexes(page)).toEqual([4]);

  // loop: seek near the end and watch it wrap back to the start without stopping
  await page.evaluate(() => { const a = document.getElementById("deskMusicFirstTrain"); a.currentTime = a.duration - 0.35; });
  await expect.poll(async () => (await audioInfo(page))[4].currentTime, { timeout: 6000, intervals: [200] }).toBeLessThan(4);
  info = await audioInfo(page);
  expect(info[4].paused).toBe(false);
  expect(info[4].error).toBeNull();
  const wrappedAt = info[4].currentTime;
  await expect.poll(async () => (await audioInfo(page))[4].currentTime, { timeout: 5000, intervals: [250] }).toBeGreaterThan(wrappedAt + 0.2);
  expect((await audioInfo(page))[4].paused).toBe(false);
  expect((await audioInfo(page))[4].currentTime).toBeLessThan(20);

  // pause keeps the position; resume continues from there
  await page.locator("#btnMusic").click();
  await expect(page.locator("#stage")).not.toHaveClass(/music-on/, { timeout: 4000 });
  await expect(page.locator("#musicAction")).toHaveText("播放桌邊音樂");
  await expect.poll(async () => (await audioInfo(page)).every((a) => a.paused), { timeout: 4000 }).toBe(true);
  const pausedAt = (await audioInfo(page))[4].currentTime;
  expect(pausedAt).toBeGreaterThan(0.3);
  await page.waitForTimeout(500);
  expect((await audioInfo(page))[4].currentTime).toBe(pausedAt);
  await page.locator("#btnMusic").click();
  await expect.poll(async () => (await audioInfo(page))[4].currentTime, { timeout: 6000, intervals: [250] }).toBeGreaterThan(pausedAt + 0.2);
  expect(await unpausedIndexes(page)).toEqual([4]);

  // next-tune while playing wraps to the first tune; only one audio element is ever playing
  await page.locator("#btnMusicNext").click();
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 十里洋場（節錄）", { timeout: 4000 });
  await expect(page.locator("#musicNew")).toBeHidden();
  await expect(page.locator("#stage")).toHaveClass(/music-on/, { timeout: 4000 });
  await expect.poll(async () => (await unpausedIndexes(page)), { timeout: 6000, intervals: [200] }).toEqual([0]);
  await expect.poll(async () => (await audioInfo(page))[0].currentTime, { timeout: 8000, intervals: [250] }).toBeGreaterThan(0.4);
  expect((await audioInfo(page))[4].paused).toBe(true);

  // ...and back to the fifth while playing: it plays again, alone
  for (let i = 0; i < 4; i += 1) await page.locator("#btnMusicNext").click();
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 雨霽首班車", { timeout: 4000 });
  await expect(page.locator("#musicNew")).toBeVisible();
  await expect.poll(async () => (await unpausedIndexes(page)), { timeout: 6000, intervals: [200] }).toEqual([4]);
  await expect.poll(async () => (await audioInfo(page))[4].currentTime, { timeout: 8000, intervals: [250] }).toBeGreaterThan(0.4);
  expect((await audioInfo(page)).filter((a) => !a.paused)).toHaveLength(1);

  await page.locator("#btnMusic").click();
  await expect.poll(async () => (await audioInfo(page)).every((a) => a.paused), { timeout: 4000 }).toBe(true);
  expect(errors, "no page errors or console errors while the fifth tune plays").toEqual([]);
});

test("the fifth tune's Music Lounge deep link opens its card ready to play, in both languages and widths", async ({ page }) => {
  for (const width of [390, 1440]) {
    for (const lang of ["zh", "en"]) {
      await open(page, { lang, width });
      for (let i = 0; i < 4; i += 1) await page.locator("#btnMusicNext").click();
      await expect(page.locator("#musicTrack")).toHaveAttribute("data-track", "first-train", { timeout: 4000 });
      await page.locator("#musicFull").click();
      await expect(page).toHaveURL(new RegExp(`/music-lounge/\\?lang=${lang}#first-train$`));
      await expect(page.locator("#player-title")).toHaveText(lang === "zh" ? "雨霽首班車" : "First Train After Rain");
      const card = page.locator("#first-train.track-card");
      await expect(card).toBeInViewport();
      await expect(card.locator("h3")).toHaveText(lang === "zh" ? "雨霽首班車" : "First Train After Rain");
      await expect(page.locator("#player-thumb")).toHaveCSS("background-image", /first-train\.webp/);
      await expect(page.locator("#player-kicker")).toHaveText(lang === "zh" ? "待播放" : "Ready to play");
      await expect(page.locator(".track-card.is-live")).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth)).toBe(true);
    }
  }
});
