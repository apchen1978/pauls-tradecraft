import { test, expect } from "@playwright/test";

const id = "windows-at-the-bay";
const source = "/music-lounge/" + id + ".m4a?v=2a780e08df";
const cover = "/gallery/assets/sleeve-" + id + ".webp";

const titles = {
  zh: "海灣傍晚的窗",
  en: "Windows at the Bay",
};

for (const width of [390, 1440]) {
  for (const lang of ["zh", "en"]) {
    for (const room of [
      "collection",
      "living",
      "bedroom",
      "kitchen",
      "cafe",
    ]) {
      test([id, room, lang, width].join(" "), async ({ page }, info) => {
        test.setTimeout(240000);

        await page.setViewportSize({
          width,
          height: width === 390 ? 844 : 1000,
        });

        const errors = [];
        const hits = [];

        page.on("pageerror", e => errors.push(e.message));

        page.on("console", m => {
          if (m.type() === "error") errors.push(m.text());
        });

        page.on("response", r => {
          const u = new URL(r.url());

          if (u.pathname + u.search === source) {
            hits.push(r.status());
          }

          if (u.hostname === "127.0.0.1" && r.status() >= 400) {
            errors.push(r.url());
          }
        });

        await page.addInitScript(() => {
          window.mediaSeen = new Set();

          const play = HTMLMediaElement.prototype.play;

          HTMLMediaElement.prototype.play = function (...args) {
            window.mediaSeen.add(this);
            return play.apply(this, args);
          };

          const start = AudioBufferSourceNode.prototype.start;

          AudioBufferSourceNode.prototype.start = function (...args) {
            if (
              this.buffer?.duration > 190 &&
              this.buffer.duration < 200
            ) {
              window.bayNode = this;
            }

            return start.apply(this, args);
          };
        });

        const shot = async name => {
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth - innerWidth
            )
          ).toBeLessThanOrEqual(1);

          await page.screenshot({
            path: info.outputPath(name + ".png"),
          });
        };

        const poll = fn => expect.poll(fn, { timeout: 20000 });

        const media = () => page.evaluate(() =>
          [...window.mediaSeen]
            .filter(a => !a.paused && !a.ended)
            .map(a => ({
              src:
                new URL(a.currentSrc || a.src).pathname +
                new URL(a.currentSrc || a.src).search,
              time: a.currentTime,
            }))
        );

        async function progress() {
          await poll(async () =>
            (await media()).map(x => x.src)
          ).toEqual([source]);

          const t = (await media())[0].time;

          await poll(async () =>
            (await media()).find(x => x.src === source)?.time
          ).toBeGreaterThan(t + .20);
        }

        if (room === "collection") {
          await page.goto("/music-lounge/?lang=" + lang + "#" + id);

          const card = page.locator("#" + id);

          await expect(card.locator("h3")).toHaveText(titles[lang]);

          await expect(card.locator(".room-tags a")).toHaveCount(4);

          await expect(
            card.locator(".track-cover img")
          ).toHaveAttribute("src", cover);

          await card.scrollIntoViewIfNeeded();

          await poll(() =>
            card.locator(".track-cover img").evaluate(i => i.naturalWidth)
          ).toBe(1000);

          await card.locator(".track-cover").click();

          await expect(
            page.locator("#viewer-title")
          ).toHaveText(titles[lang]);

          await poll(() =>
            page.locator("#viewer-image").evaluate(i => i.naturalWidth)
          ).toBe(width === 390 ? 800 : 1000);

          await shot("gallery");

          await page.locator("#viewer-track").click();

          await expect(
            page.locator("#player-title")
          ).toHaveText(titles[lang]);

          expect(hits).toEqual([]);

          await card.locator(".play-button").click();

          await poll(() =>
            page.evaluate(() => window.bayNode?.context.state)
          ).toBe("running");

          const t = await page.evaluate(
            () => window.bayNode.context.currentTime
          );

          await poll(() =>
            page.evaluate(() => window.bayNode.context.currentTime)
          ).toBeGreaterThan(t + .2);

          await shot("lounge");

          await page.locator("#player-stop").click();

          await expect(
            card.locator(".play-button")
          ).toHaveAttribute("aria-pressed", "false");

        } else {
          const api = {
            living: "__room",
            bedroom: "__bedroom",
            kitchen: "__room03",
            cafe: "__room04",
          }[room];

          await page.goto(
            "/prototype/roomverse-3d/" +
            (room === "living" ? "" : room + "/") +
            "?lang=" + lang + "&hint=0"
          );

          if (room !== "kitchen") {
            await page.locator("#enter").click();
          }

          await page.waitForFunction(
            k => !!window[k],
            api,
            { timeout: 120000 }
          );

          if (room === "living") {
            await page.evaluate(() => {
              window.__room.stopMusic();
              window.__room.playMusicTrack(10);
            });

            await progress();

            expect(
              await page.evaluate(() => window.__room.musicState().title)
            ).toBe(titles.zh);

            await shot(room);

            await page.evaluate(() =>
              window.__room.playMusicTrack(0)
            );

            await poll(() =>
              page.evaluate(() => window.__room.musicState().track)
            ).toBe(0);

            await page.evaluate(() => window.__room.stopMusic());

          } else if (room === "bedroom") {
            await page.waitForFunction(
              () => !window.__bedroom.arriving()
            );

            await page.locator(
              '#viewRow [data-look="record"]'
            ).click();

            await page.waitForTimeout(1800);

            const tap = async method => {
              const p = await page.evaluate(
                k => window.__bedroom[k](),
                method
              );

              expect(p.front).toBe(true);
              await page.mouse.click(p.x, p.y);
            };

            const state = () => page.evaluate(
              () => window.__bedroom.recordState()
            );

            const step = async side => {
              await tap("vinylPoint");

              await poll(async () =>
                (await state()).side
              ).toBe(side);
            };

            // First tap must continue to honour each mood.

            for (const [mood, first] of [
              ["series", 2],
              ["night", 3],
              ["focus", 0],
            ]) {
              const moodButton = page.locator(`#moodRow button[data-mood="${mood}"]`);
              await moodButton.click();
              await expect(moodButton).toHaveAttribute("aria-pressed", "true");
              await page.waitForFunction(
                m => window.__bedroom.info().mood === m && window.__bedroom.windowArt().loaded,
                mood
              );
              await page.locator("canvas").scrollIntoViewIfNeeded();
              await step(first);

              await page.evaluate(
                () => window.__bedroom.stopRecord()
              );
            }

            // The record itself cycles through every existing side.

            for (const side of [0, 1, 2, 3, 6, 7, 4, 5, 8]) {
              await step(side);
            }

            await progress();

            await expect(
              page.locator("#propStory")
            ).toContainText(titles[lang]);

            await shot(room);

            // Wrap from the bay recording through the dusk recording back to Brooklyn.

            await step(9);
            await step(0);
            await poll(media).toEqual([]);

            for (const side of [1, 2, 3, 6, 7, 4, 5, 8]) {
              await step(side);
            }

            await progress();
            await page.waitForTimeout(800);

            // Actual tonearm tap while the new recording plays.

            await tap("tonearmPoint");

            await poll(async () =>
              (await state()).playing
            ).toBe(false);

            await poll(() =>
              page.evaluate(() => window.__bedroom.deckMotion().playing)
            ).toBe(false);

          } else if (room === "kitchen") {
            await page.locator("#recordView").click();

            await expect(
              page.locator("#vinylRing")
            ).toBeVisible({ timeout: 30000 });

            await page.waitForTimeout(1600);

            const p = await page.evaluate(() => {
              const c = window.__room03.camera;

              c.updateMatrixWorld();

              const r = document.querySelector("canvas")
                .getBoundingClientRect();

              const q = new c.position.constructor(
                2.77, .875, .53
              ).project(c);

              return [
                r.left + (q.x + 1) * r.width / 2,
                r.top + (1 - q.y) * r.height / 2,
              ];
            });

            await page.mouse.click(...p);

            const side = () => page.evaluate(
              () => window.__room03.recordMusicState().side
            );

            // West Coast Sun remains the default.
            await poll(side).toBe(0);

            for (const n of [1, 2, 4, 5, 6, 7, 8, 9, 10, 11]) {
              expect(
                await page.evaluate(
                  () => window.__room03.nextRecordPiece()
                )
              ).toBe(n);
            }

            await progress();

            await expect(
              page.locator("#nookCaption")
            ).toContainText(titles[lang]);

            await shot(room);

            expect(
              await page.evaluate(
                () => window.__room03.nextRecordPiece()
              )
            ).toBe(12);

            expect(
              await page.evaluate(
                () => window.__room03.nextRecordPiece()
              )
            ).toBe(0);

            await page.mouse.click(...p);

            await poll(side).toBe(-1);

          } else {
            await page.evaluate(
              () => window.__room04.setView("record", true)
            );

            const hit = page.locator("#recordHit");

            await expect(hit).toBeVisible();

            await hit.dispatchEvent("click");

            const track = () => page.evaluate(
              () => window.__room04.soundState().track
            );

            await poll(track).toBe(0);

            for (const n of [3, 1, 2, 8, 9, 10]) {
              await page.evaluate(
                () => window.__room04.recordNext()
              );

              await poll(track).toBe(n);
            }

            await progress();

            await expect(
              page.locator("#bubble [data-cover]")
            ).toHaveAttribute("src", cover);

            await expect(
              page.locator("#bubble [data-line]")
            ).toContainText(titles[lang]);

            await shot(room);

            await page.evaluate(
              () => window.__room04.recordNext()
            );

            await poll(track).toBe(11);

            await page.evaluate(
              () => window.__room04.recordNext()
            );

            await poll(track).toBe(0);

            await hit.dispatchEvent("click");

            await poll(() =>
              page.evaluate(() => window.__room04.soundState().playing)
            ).toBe(false);
          }

          await poll(media).toEqual([]);
        }

        expect(hits.length).toBeGreaterThan(0);
        expect(hits.every(x => [200, 206].includes(x))).toBe(true);
        expect(errors).toEqual([]);
      });
    }
  }
}
