import { test, expect } from "@playwright/test";
import { access, mkdir } from "node:fs/promises";
import path from "node:path";
import { TRACKS as musicTracks } from "../public/music-lounge/tracks.js";

const evidence = path.resolve("docs/qa/ai-lab-music-lounge");
// Paul 2026-12-26 「每組留一首」: these takes sit under their track's 「其他版本」 instead of having cards of their own.
const otherTakes = { "morning-pour-extended": "morning-pour", "sunday-waltz-extended": "sunday-waltz", "bund-swing-no-trumpet": "bund-swing" };
const cardTracks = musicTracks.filter(track => !otherTakes[track.id]);

test("the lead control is on the sleeve and the player returns to its track without starting audio", async ({ page }) => {
  for (const [lang, width, height] of [["en", 320, 640], ["zh", 390, 844], ["en", 1440, 900]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/music-lounge/?lang=" + lang);
    const play = page.locator("#featured-list .play-button");
    await expect(play).toBeInViewport({ ratio: 1 });
    const box = await play.boundingBox();
    expect(box.y + box.height).toBeLessThan((await page.locator("#player-bar").boundingBox()).y);
    await expect(page.locator("#voice-brooklyn")).toBeVisible();
    await page.locator("#voice-brooklyn").selectOption("guitar");
    await page.locator("#to-recent").press("Enter");
    await expect(page.locator("#recent-title")).toBeInViewport();
    await page.locator("#player-title").press("Enter");
    await expect(play).toBeInViewport();
    await expect(page.locator("#voice-brooklyn")).toHaveValue("guitar");
    await expect(page.locator(".track-card.is-live")).toHaveCount(0);
  }
});

test("AI Lab links to the bilingual Music Lounge", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ai-lab/?lang=zh");
  const gallery = page.getByRole("link", { name: /人機協作畫廊/ });
  await expect(gallery).toHaveAttribute("href", "/gallery/?lang=zh");
  const entry = page.getByRole("link", { name: /人機協作 Music Lounge/ });
  await expect(entry).toHaveAttribute("href", "/music-lounge/?lang=zh");
  await expect(page.locator(".hero a[href^='/music-lounge/'], .hero a[href^='/gallery/']")).toHaveCount(0);
  await expect(page.locator("#lab-about #gallery-front a")).toHaveCount(2);
  await expect(page.locator("#lab-about #gallery-front img")).toHaveCount(0);
  await expect(page.locator("#gallery-front")).not.toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/ai-lab/?lang=en");
  await expect(page.getByRole("link", { name: /The Human–AI Music Lounge/ })).toHaveAttribute("href", "/music-lounge/?lang=en");
  await expect(page.getByRole("link", { name: /The Human–AI Gallery/ })).toHaveAttribute("href", "/gallery/?lang=en");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.goto("/ai-lab/?lang=zh#gallery-front");
  const chineseEntry = page.getByRole("link", { name: /人機協作 Music Lounge/ });
  await chineseEntry.click();
  await expect(page).toHaveURL(/\/music-lounge\/\?lang=zh$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("人機協作 Music Lounge");
});

test("lists each release once and defers all music modules and piano samples until playback", async ({ page, browser }) => {
  expect(new Set(musicTracks.map(track => track.id)).size).toBe(musicTracks.length);
  for (const track of musicTracks) {
    for (const field of ["title", "mood", "made"]) {
      expect(track[field].zh, `${track.id} ${field} Chinese`).toBeTruthy();
      expect(track[field].en, `${track.id} ${field} English`).toBeTruthy();
    }
    for (const locale of ["zh", "en"]) {
      const sentenceCount = track.made[locale].split(/[。！？.!?]+/).filter((part) => part.trim()).length;
      expect(sentenceCount, `${track.id} ${locale} making notes`).toBeGreaterThanOrEqual(2);
      expect(sentenceCount, `${track.id} ${locale} making notes`).toBeLessThanOrEqual(3);
    }
    if (!track.loungeOnly) expect(track.rooms.length, `${track.id} room tags`).toBeGreaterThan(0);
    expect(track.cover, `${track.id} cover path`).toBeTruthy();
    await access(path.resolve("public", `.${track.cover.split("?")[0]}`));
  }
  const requests = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/music-lounge/?lang=zh");
  await expect(page.locator(".track-card")).toHaveCount(cardTracks.length);
  await expect(page.locator(".track-cover")).toHaveCount(cardTracks.length);
  await expect(page.locator(".track-cover img")).toHaveCount(cardTracks.length);
  await expect(page.locator(".version-row")).toHaveCount(Object.keys(otherTakes).length);
  await expect(page.locator("#featured-list h3")).toHaveText(["追劇夜"]);
  await expect(page.locator(".listening-picks a")).toHaveText(["追劇夜", "布魯克林窗台", "星空下的禱告", "渡口的燈"]);
  await expect(page.locator("#a-window-before-dawn")).toHaveCount(0);
  await expect(page.locator("#recent-list h3")).toHaveCount(9);
  await expect(page.locator("#recent-list h3")).toHaveText(["晨光大道", "星空下的禱告", "赫爾辛基的藍色時光", "初燈時分", "海灣傍晚的窗", "渡口的燈", "雨霽首班車", "留燈的人", "僅此一次・星塵"]);
  await expect(page.locator("#night-list #rain-at-the-shikumen")).toHaveCount(1);
  for (const [take, home] of Object.entries(otherTakes)) {
    await expect(page.locator(`#${home} .versions summary`)).toHaveText("其他版本（1）");
    await expect(page.locator(`#${home} .versions #${take} h4`)).toHaveText(musicTracks.find(track => track.id === take).title.zh);
  }
  for (const track of cardTracks) {
    await expect(page.locator("#" + track.id + " .track-heading h3")).toHaveText(track.title.zh);
  }
  expect(requests.some(url => url.endsWith(".m4a"))).toBe(false);
  const coverImages = page.locator(".track-cover img");
  for (let index = 0; index < cardTracks.length; index += 1) {
    const image = coverImages.nth(index);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element) => element.complete && element.naturalWidth > 0)).toBe(true);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(requests.some((url) => /roomverse-3d\/(night-score|morning-score|golden-tide-score|cafe\/sound|bedroom\/sound|bedroom\/game-score|kitchen\/sound|piano)\.js/.test(url))).toBe(false);
  expect(requests.some((url) => url.endsWith("/music-lounge/sunday-waltz.js")), "the waltz module loads only after a tap").toBe(false);
  expect(requests.some((url) => url.includes("/audio/piano/"))).toBe(false);
  expect(requests.some((url) => url.includes("/audio/sunset/"))).toBe(false);
  expect(requests.some((url) => url.includes("/audio/strings/") || url.endsWith("/strings.js")), "no strings samples or module before a tap").toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await mkdir(evidence, { recursive: true });
  await page.screenshot({ path: path.join(evidence, "desktop-zh.png"), fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".track-card")).toHaveCount(cardTracks.length);
  await expect(page.locator("#featured-list .play-button")).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: path.join(evidence, "mobile-zh.png"), fullPage: true });

  await page.goto("/music-lounge/?lang=en");
  await expect(page.locator(".track-card")).toHaveCount(cardTracks.length);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Human–AI Music Lounge");
  await expect(page.locator("#window-afternoon h3")).toHaveText("Morning Light");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: path.join(evidence, "mobile-en.png"), fullPage: true });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: path.join(evidence, "desktop-en.png"), fullPage: true });

  await page.setViewportSize({ width: 1440, height: 1000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: path.join(evidence, "desktop-en.png"), fullPage: true });

  const first = page.locator('[data-track="brooklyn-windowsill"] .play-button');
  await first.click();
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => requests.some((url) => url.endsWith("/bedroom/sound.js"))).toBe(true);
  await expect.poll(() => requests.some((url) => url.includes("/audio/piano/") && url.endsWith(".mp3"))).toBe(true);
  await expect.poll(() => requests.some((url) => url.includes("/audio/strings/") && url.endsWith(".mp3")), { message: "the orchestral lead loads its real string samples on the first tap" }).toBe(true);

  const second = page.locator('[data-track="bay-area-afternoon"] .play-button');
  await second.click();
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect(first).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => requests.some((url) => url.endsWith("/kitchen/sound.js"))).toBe(true);
  await expect(page.locator('.track-card [aria-pressed="true"]')).toHaveCount(1);
  await second.click();
  await expect(second).toHaveAttribute("aria-pressed", "false");

  const engineFile = { night: "/night-score.js", morning: "/morning-score.js", golden: "/golden-tide-score.js", cafe: "/cafe/sound.js", bedroom: "/bedroom/sound.js", bay: "/kitchen/sound.js", game: "/bedroom/game-score.js", waltz: "/music-lounge/sunday-waltz.js" };
  for (const track of musicTracks) {
    const button = page.locator(otherTakes[track.id] ? `#${track.id} .play-button` : `#${track.id} > .track-top .play-button`);
    if (otherTakes[track.id]) await page.locator(`#${otherTakes[track.id]} .versions:not([open]) summary`).click();
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('.track-card [aria-pressed="true"]')).toHaveCount(1);
    await expect.poll(() => requests.some((url) => url.endsWith(track.engine === "recording" ? (track.recording ?? "/" + track.id + ".m4a").split("?")[0] : engineFile[track.engine]))).toBe(true);
  }
  for (const source of ["/night-score.js", "/cafe/sound.js", "/bedroom/sound.js", "/kitchen/sound.js"]) {
    await expect.poll(() => requests.some((url) => url.endsWith(source))).toBe(true);
  }
  const lastPlaying = page.locator('[data-track="golden-tide"] .play-button'); // the last track of the list is the one still playing
  await lastPlaying.click();
  await expect(lastPlaying).toHaveAttribute("aria-pressed", "false");

  const mobileContext = await browser.newContext({ baseURL: new URL(page.url()).origin, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  const mobile = await mobileContext.newPage();
  const mobileRequests = [];
  mobile.on("request", (request) => mobileRequests.push(new URL(request.url()).pathname));
  await mobile.goto("/music-lounge/?lang=en");
  await expect(mobile.locator(".track-card")).toHaveCount(cardTracks.length);
  await expect.poll(() => mobileRequests.some((url) => url.includes("/audio/piano/"))).toBe(false);
  await mobile.locator('[data-track="fire-escape-rain"] .play-button').tap();
  await expect(mobile.locator('[data-track="fire-escape-rain"] .play-button')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => mobileRequests.some((url) => url.endsWith("/bedroom/sound.js"))).toBe(true);
  await expect.poll(() => mobileRequests.some((url) => url.includes("/audio/piano/") && url.endsWith(".mp3"))).toBe(true);
  await mobileContext.close();
});

test("Helsinki plays the speaker mix by default and keeps V1 by request", async ({ page }) => {
  for (const [query, file, note] of [
    ["", "helsinki-blue-hour.m4a?v=1313f05c6c", "the opening four notes"],
    ["&take=helsinki-v1", "helsinki-blue-hour-v1.m4a?v=4d82c56d95", "a single piano note lingers"],
  ]) {
    await page.goto(`/music-lounge/?lang=en${query}#helsinki-blue-hour`);
    await expect(page.locator("#helsinki-blue-hour .track-made")).toContainText(note);
    const response = page.waitForResponse(r => r.url().endsWith("/music-lounge/" + file));
    await page.locator("#helsinki-blue-hour .play-button").click();
    expect((await response).ok()).toBe(true);
    await expect(page.locator("#player-status")).toHaveText("Playing");
  }
});

test("public entry, remembered language and direct recording links stay silent until play", async ({ page }) => {
  const media = [];
  page.on("request", request => {
    if (new URL(request.url()).pathname.endsWith(".m4a")) media.push(request.url());
  });
  await page.goto("/music-lounge/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#player-title")).toHaveText("Series Night");
  await page.goto("/music-lounge/?lang=zh#first-train");
  await expect(page.locator("#player-title")).toHaveText("雨霽首班車");
  await expect(page.locator("#first-train")).toBeInViewport();
  await expect(page.locator("#player-thumb")).toHaveCSS("background-image", /first-train.webp/);
  await page.goto("/music-lounge/");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant");
  await page.goto("/music-lounge/?lang=zh#first-train");
  await page.locator('.languages a[lang="en"]').click();
  await expect(page).toHaveURL(/lang=en#first-train$/);
  await expect(page.locator("#player-title")).toHaveText("First Train After Rain");
  expect(media).toEqual([]);
  await page.locator("#player-pause").click();
  await expect(page.locator("#player-status")).toHaveText("Playing");
  await page.locator("#player-next").click();
  await expect(page.locator("#player-title")).toHaveText("A Light Left On");
  await expect(page.locator("#player-status")).toHaveText("Playing");
  await expect(page.locator(".track-card.is-live")).toHaveCount(1);
  expect(media).toHaveLength(2);
  expect(media[0]).toContain("/music-lounge/first-train.m4a?v=");
  expect(musicTracks.find(t => t.id === "first-train").rooms).toEqual(["Room 01", "Room 02", "Room 03", "Room 04"]);
  expect(musicTracks.find(t => t.id === "a-light-left-on").rooms).toEqual(["Room 01", "Room 02", "Room 03"]);
});

test("each other take keeps its own silent link inside its track's card and plays from there", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/music-lounge/?lang=en#bund-swing-no-trumpet");
  await expect(page.locator("#player-title")).toHaveText("The Bund Swing · No Trumpet");
  await expect(page.locator("#bund-swing .versions")).toHaveAttribute("open", "");
  await expect(page.locator("#bund-swing .versions summary")).toHaveText("Other versions (1)");
  await expect(page.locator("#bund-swing-no-trumpet")).toBeInViewport();
  await expect(page.locator(".track-card.is-live, .version-row.is-live")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const play = page.locator("#bund-swing-no-trumpet .play-button");
  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#bund-swing-no-trumpet")).toHaveClass(/is-live/);
  await expect(page.locator("#bund-swing > .track-top .play-button")).toHaveAttribute("aria-pressed", "false");
  await play.click();
  await expect(play).toHaveAttribute("aria-pressed", "false");
});


test("four curated listening shortcuts remain responsive and silent", async ({ page }) => {
  const ids = ["series-night", "brooklyn-windowsill", "prayer-beneath-the-stars", "lights-at-the-landing"];
  for (const lang of ["zh", "en"]) for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/music-lounge/?lang=" + lang);
    const picks = page.locator(".listening-picks");
    await expect(picks.locator("strong")).toHaveText(lang === "zh" ? "主打四首" : "Featured tracks");
    expect(await picks.locator("a").evaluateAll(a => a.map(x => x.getAttribute("href")))).toEqual(ids.map(id => "#" + id));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const id of ids) {
      await picks.locator('a[href="#' + id + '"]').click();
      await expect(page.locator("#" + id)).toHaveCount(1);
      await expect(page.locator(".track-card.is-live")).toHaveCount(0);
    }
    await expect(page.locator("#recent-list .track-card").nth(1)).toHaveAttribute("id", "prayer-beneath-the-stars");
    await expect(page.locator("#recent-list .track-card").nth(2)).toHaveAttribute("id", "helsinki-blue-hour");
  }
});
