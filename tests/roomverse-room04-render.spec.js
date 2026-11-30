import { expect, test } from "@playwright/test";

// The offline render that makes the Room 04 files (scripts/render-room04-music.mjs) must finish for every side, at
// the length of the written form. It once failed for two sides: a micro-timing of a few milliseconds placed a note
// at a negative time at the start of a render section, and an offline context refuses a negative time.
const room = "/prototype/roomverse-3d/cafe/";
const SIDES = [
  { index: 0, bars: 26, bpm: 58 }, // slow tempo: 26 bars with the small room and the violin pad
  { index: 1, bars: 26, bpm: 74 }, // lane in the afternoon: 26 bars with the chromatic bossa turn
  { index: 2, bars: 26, bpm: 66 }, // night on the Bund: 26 bars with the deceptive cadence and the muted trumpet
  { index: 3, bars: 48, bpm: 152 }, // bund swing: 48 bars with the stop-time bridge and the finale
];

test("the Room 04 offline render finishes for every side at the length of its written form", async ({ page }) => {
  test.setTimeout(240000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(`**${room}offline-render`, (route) => route.fulfill({ contentType: "text/html", body: "<!doctype html>" }));
  await page.goto(`${room}offline-render`);
  const results = await page.evaluate(async (sides) => {
    const out = [];
    for (const { index } of sides) {
      try {
        const { createRoomSound } = await import("./sound.js");
        const buffer = await createRoomSound().renderTrack(index, 44100, 1);
        let peak = 0;
        for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
          const data = buffer.getChannelData(channel);
          for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
        }
        out.push({ index, seconds: buffer.length / buffer.sampleRate, peak });
      } catch (error) {
        out.push({ index, error: String(error) });
      }
    }
    return out;
  }, SIDES);
  for (const side of SIDES) {
    const result = results.find((item) => item.index === side.index);
    expect(result.error, `side ${side.index} renders`).toBeUndefined();
    expect(result.seconds, `side ${side.index} length`).toBeCloseTo(side.bars * 240 / side.bpm, 1);
    expect(result.peak, `side ${side.index} is audible`).toBeGreaterThan(0.05);
    expect(result.peak, `side ${side.index} does not clip`).toBeLessThan(0.99);
  }
  expect(errors).toEqual([]);
});
