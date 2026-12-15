import { test, expect } from "@playwright/test";

// Paul 2026-12-16: MG's demo gets a polish pass. These checks cover the two defects found in review - a single click on
// an awake cat used to leave it running forever, and all 58 frames were fetched before the first paint - plus the
// interaction, accessibility and reduced-motion behaviour the page now promises.

const PAGE = "/mg-mini-demo/";
const IDLE = /^idle\/\d+\.webp$/; // for frame(), which returns the last two path segments
const IDLE_URL = /\/idle\/\d+\.webp$/; // for the img src attribute, which is absolute
const REACTIONS = ["Hi!", "Purr…", "♥", "Blush!"];

async function open(page, { width = 1440, height = 900 } = {}) {
  await page.setViewportSize({ width, height });
  await page.goto(PAGE, { waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
}

const frame = (page) => page.evaluate(() => (document.getElementById("petImg").src || "").split("/").slice(-2).join("/"));
const labelText = (page) => page.evaluate(() => document.getElementById("stateLabel").textContent);

test("only the resting cat is fetched at first paint, the rest follows the first interaction", async ({ page }) => {
  const frames = [];
  page.on("response", (r) => { if (/\.webp(\?|$)/.test(r.url())) frames.push(r.url().split("/").slice(-2).join("/")); });
  await open(page);
  await page.waitForTimeout(800);
  expect(frames.length, "opening fetches the idle frames only").toBeLessThanOrEqual(8);
  expect(frames.every((f) => f.startsWith("idle/"))).toBe(true);
  // one interaction starts the background prefetch of the rest of the pack
  await page.locator("#btnWave").click();
  await expect.poll(() => frames.length, { timeout: 15000, intervals: [300] }).toBe(58);
});

test("a tap on an awake cat answers with a reaction and settles again", async ({ page }) => {
  await open(page);
  const box = await page.locator("#pet").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(async () => REACTIONS.includes(await labelText(page)), { timeout: 4000 }).toBe(true);
  // the old bug: a plain click switched to run-right and never came back
  expect(await frame(page)).not.toMatch(/running-right/);
  await expect.poll(async () => await frame(page), { timeout: 9000, intervals: [300] }).toMatch(IDLE);
  expect(await labelText(page)).toBe("");
});

test("sleep can be woken by tapping the cat", async ({ page }) => {
  await open(page);
  await page.locator("#btnSleep").click();
  await expect(page.locator("#stateLabel")).toHaveText("Sleeping — click to wake");
  const box = await page.locator("#pet").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator("#stateLabel")).not.toHaveText("Sleeping — click to wake", { timeout: 4000 });
  await expect.poll(async () => await frame(page), { timeout: 8000, intervals: [300] }).toMatch(IDLE);
});

test("dragging moves the cat, runs in the drag direction, and settles on release", async ({ page }) => {
  await open(page);
  const start = await page.locator("#pet").boundingBox();
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x - 220, start.y + 30, { steps: 12 });
  await expect.poll(async () => await frame(page), { timeout: 3000, intervals: [100] }).toMatch(/running-left/);
  await page.mouse.up();
  await expect.poll(async () => await frame(page), { timeout: 5000, intervals: [200] }).toMatch(IDLE);
  const moved = await page.locator("#pet").boundingBox();
  expect(moved.x).toBeLessThan(start.x - 50);
});

test("keyboard shortcuts, arrow nudges, Enter to say hi and Esc to reset", async ({ page }) => {
  await open(page);
  await page.keyboard.press("d");
  await expect.poll(async () => await frame(page), { timeout: 3000, intervals: [100] }).not.toMatch(IDLE);
  await page.keyboard.press("Escape");
  await expect.poll(async () => await frame(page), { timeout: 4000, intervals: [200] }).toMatch(IDLE);
  const before = await page.locator("#pet").boundingBox();
  await page.locator("#pet").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(400);
  const after = await page.locator("#pet").boundingBox();
  expect(after.x).toBeGreaterThan(before.x + 10);
  await page.keyboard.press("Enter");
  await expect.poll(async () => REACTIONS.includes(await labelText(page)), { timeout: 3000 }).toBe(true);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  const reset = await page.locator("#pet").boundingBox();
  expect(Math.abs(reset.x - before.x)).toBeLessThan(2);
});

test("the pet is a focusable button and its state is announced", async ({ page }) => {
  await open(page);
  const facts = await page.evaluate(() => {
    const pet = document.getElementById("pet"), lab = document.getElementById("stateLabel");
    return { role: pet.getAttribute("role"), tabindex: pet.getAttribute("tabindex"), name: pet.getAttribute("aria-label"), live: lab.getAttribute("aria-live"), keys: Boolean(document.querySelector(".keys")?.offsetHeight) };
  });
  expect(facts.role).toBe("button");
  expect(facts.tabindex).toBe("0");
  expect(facts.name).toContain("MG");
  expect(facts.live).toBe("polite");
  expect(facts.keys).toBe(true);
});

test("reduced motion turns the CSS animation off", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(PAGE, { waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
  await page.locator("#btnDance").click();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => getComputedStyle(document.getElementById("petImg")).animationName)).toBe("none");
  await ctx.close();
});

test("on a phone the cat stays inside the stage and the controls fit", async ({ page }) => {
  await open(page, { width: 390, height: 844 });
  const pet = await page.locator("#pet").boundingBox();
  const stage = await page.locator("#stage").boundingBox();
  expect(pet.x).toBeGreaterThanOrEqual(stage.x - 1);
  expect(pet.x + pet.width).toBeLessThanOrEqual(stage.x + stage.width + 1);
  expect(pet.y).toBeGreaterThanOrEqual(stage.y - 1);
  expect(pet.y + pet.height).toBeLessThanOrEqual(stage.y + stage.height + 1);
  await expect(page.locator(".taskbar")).toBeVisible();
  for (const id of ["btnWave", "btnSleep", "btnDance", "btnBlush"]) await expect(page.locator(`#${id}`)).toBeVisible();
});
