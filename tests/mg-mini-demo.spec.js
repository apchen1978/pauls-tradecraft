import { test, expect } from "@playwright/test";

// Paul 2026-12-16: the MG desk pet in the portfolio is Codex's cozy studio version, with a cuter layer on top.
// Covered here: the pack loads on demand instead of before first paint, a tap answers instead of starting a run, the
// label is announced and cleared, reduced motion stops every animation, the new cute toys work (feather wand, cardboard
// box), paw prints and Zzz appear, a happy MG glows, and the page works in both languages and on a phone.

const PAGE = "/mg-mini-demo/";
const IDLE = /^idle\/\d+\.webp$/;
const IDLE_URL = /\/idle\/\d+\.webp$/;
const PREFS_KEY = "mg-cozy-desk-v1";

async function open(page, { width = 1440, height = 900, lang = "zh", prefs = null } = {}) {
  await page.setViewportSize({ width, height });
  // Seed only when nothing is stored yet, so a reload keeps whatever the page itself saved.
  if (prefs) await page.addInitScript(([k, v]) => { if (!window.localStorage.getItem(k)) window.localStorage.setItem(k, JSON.stringify(v)); }, [PREFS_KEY, prefs]);
  await page.goto(PAGE + (lang === "en" ? "?lang=en" : ""), { waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
}

const frame = (page) => page.evaluate(() => (document.getElementById("petImg").src || "").split("/").slice(-2).join("/"));
const labelText = (page) => page.evaluate(() => document.getElementById("stateLabel").textContent);
const info = (page) => page.evaluate(() => ({
  title: document.title,
  theme: document.documentElement.dataset.theme,
  lang: document.documentElement.lang,
  mood: parseInt(document.getElementById("moodPct").textContent, 10),
  count: document.getElementById("petCountLabel").textContent,
  badge: document.getElementById("uiBadge").textContent,
  footer: document.getElementById("footerTag").textContent,
  petLabel: document.getElementById("pet").getAttribute("aria-label"),
}));

test("first paint carries only the resting cat; the rest of the pack follows the first interaction", async ({ page }) => {
  const frames = [];
  page.on("response", (r) => { if (/\.webp(\?|$)/.test(r.url())) frames.push(r.url().split("/").slice(-2).join("/")); });
  await open(page);
  await page.waitForTimeout(700);
  expect(frames.length, "opening fetches the idle frames only").toBeLessThanOrEqual(8);
  expect(frames.every((f) => f.startsWith("idle/"))).toBe(true);
  await page.locator("#btnWave").click();
  await expect.poll(() => frames.length, { timeout: 15000, intervals: [300] }).toBe(58);
});

test("a tap answers like a head pat, raises the mood, and settles back to idle", async ({ page }) => {
  await open(page);
  const before = await info(page);
  const box = await page.locator("#pet").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(async () => await labelText(page), { timeout: 4000 }).not.toBe("");
  expect(await frame(page)).not.toMatch(/running/);
  const during = await info(page);
  expect(during.mood).toBeGreaterThan(before.mood);
  expect(during.count).not.toBe(before.count);
  await expect.poll(async () => await frame(page), { timeout: 9000, intervals: [300] }).toMatch(IDLE);
  await expect.poll(async () => await labelText(page), { timeout: 6000, intervals: [300] }).toBe("");
});

test("the label is announced and its text is cleared when it hides", async ({ page }) => {
  await open(page);
  const facts = await page.evaluate(() => {
    const lab = document.getElementById("stateLabel");
    return { role: lab.getAttribute("role"), live: lab.getAttribute("aria-live") };
  });
  expect(facts.role).toBe("status");
  expect(facts.live).toBe("polite");
  await page.locator("#btnWave").click();
  await expect(page.locator("#stateLabel")).toHaveText("Wave!");
  await expect.poll(async () => await labelText(page), { timeout: 7000, intervals: [300] }).toBe("");
});

test("sleep can be woken by tapping the cat, and dragging runs in the drag direction", async ({ page }) => {
  await open(page);
  await page.locator("#btnSleep").click();
  await expect(page.locator("#stateLabel")).toContainText("打瞌睡");
  const box = await page.locator("#pet").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator("#stateLabel")).not.toContainText("打瞌睡", { timeout: 4000 });
  await expect.poll(async () => await frame(page), { timeout: 8000, intervals: [300] }).toMatch(IDLE);

  const start = await page.locator("#pet").boundingBox();
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x - 220, start.y + 20, { steps: 12 });
  await expect.poll(async () => await frame(page), { timeout: 3000, intervals: [100] }).toMatch(/running-left/);
  // a trotting cat leaves little paw prints behind
  await expect.poll(() => page.locator(".paw-print").count(), { timeout: 2000, intervals: [100] }).toBeGreaterThan(0);
  await page.mouse.up();
  await expect.poll(async () => await frame(page), { timeout: 5000, intervals: [200] }).toMatch(IDLE);
  const moved = await page.locator("#pet").boundingBox();
  expect(moved.x).toBeLessThan(start.x - 50);
});

test("the feather wand and the cardboard box are playable, raise the mood, and clean up after themselves", async ({ page }) => {
  await open(page);
  const before = await info(page);
  await page.locator("#btnWand").click();
  await expect(page.locator(".stage-wand")).toHaveCount(1, { timeout: 4000 });
  await expect.poll(async () => await labelText(page), { timeout: 4000 }).not.toBe("");
  await expect.poll(async () => (await info(page)).mood, { timeout: 6000, intervals: [300] }).toBeGreaterThan(before.mood);
  await expect(page.locator(".stage-wand")).toHaveCount(0, { timeout: 9000 });

  const mid = await info(page);
  await page.locator("#btnBox").click();
  await expect(page.locator(".stage-box")).toHaveCount(1, { timeout: 4000 });
  await expect.poll(async () => (await info(page)).mood, { timeout: 7000, intervals: [300] }).toBeGreaterThan(mid.mood);
  await expect(page.locator(".stage-box")).toHaveCount(0, { timeout: 12000 });
});

test("keyboard shortcuts, the new F/G toys, and reset all work", async ({ page }) => {
  await open(page);
  await page.keyboard.press("d");
  await expect.poll(async () => await frame(page), { timeout: 3000, intervals: [100] }).not.toMatch(IDLE);
  await page.keyboard.press("t");
  await expect(page.locator(".stage-toy")).toHaveCount(1, { timeout: 4000 });
  await page.keyboard.press("f");
  await expect(page.locator(".stage-wand")).toHaveCount(1, { timeout: 4000 });
  await page.keyboard.press("g");
  await expect(page.locator(".stage-box")).toHaveCount(1, { timeout: 4000 });
  await page.keyboard.press("Escape");
  await expect.poll(async () => await frame(page), { timeout: 5000, intervals: [200] }).toMatch(IDLE);
  await expect(page.locator(".stage-toy, .stage-wand, .stage-box")).toHaveCount(0, { timeout: 3000 });
});

test("a napping cat drifts little Zzz", async ({ page }) => {
  await open(page);
  await page.locator("#btnSleep").click();
  await expect.poll(
    () => page.evaluate(() => Array.from(document.querySelectorAll(".particle")).some((p) => p.textContent.includes("💤"))),
    { timeout: 6000, intervals: [200] },
  ).toBe(true);
});

test("themes switch the stage and the page speaks both languages", async ({ page }) => {
  await open(page);
  expect((await info(page)).theme).toBe("sunlit");
  await page.locator('.theme-pill[data-theme-pick="lamp"]').click();
  expect((await info(page)).theme).toBe("lamp");
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("en");
  const en = await info(page);
  expect(en.title).toContain("Cozy Desk Pet");
  expect(en.badge).toContain("Poses");
  expect(en.petLabel).toBe("Pet or wake MG");
  expect(en.footer).toContain("loaded on demand");
  expect(en.badge + en.footer).not.toContain("16");
  await expect(page.locator("#btnWand")).toContainText("Feather Wand");
  await expect(page.locator("#btnBox")).toContainText("Cardboard Box");
});

test("two new scenes: rain on the window and first snow, in both languages", async ({ page }) => {
  await open(page);
  const shown = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).display !== "none" : null; }, sel);
  const sky = () => page.evaluate(() => getComputedStyle(document.getElementById("stage")).getPropertyValue("--sky").trim());
  // eight moods; rain and snow still carry their names
  await expect(page.locator(".theme-pill")).toHaveCount(8);
  await expect(page.locator('.theme-pill[data-theme-pick="rain"]')).toContainText("窗邊細雨");
  await expect(page.locator('.theme-pill[data-theme-pick="snow"]')).toContainText("初雪夜");
  // the weather is hidden in the sunny default
  expect(await shown(".stage-rainfx")).toBe(false);
  expect(await shown(".stage-snowfx")).toBe(false);
  expect(await shown(".stage-clouds")).toBe(false);

  // rain: rain streaks + clouds in, sun hidden, cool sky
  await page.locator('.theme-pill[data-theme-pick="rain"]').click();
  await expect.poll(async () => (await info(page)).theme).toBe("rain");
  expect(await shown(".stage-rainfx")).toBe(true);
  expect(await shown(".stage-clouds")).toBe(true);
  expect(await shown(".stage-snowfx")).toBe(false);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".stage-orb")).display)).toBe("none");
  expect(await sky()).toBe("#9db8ca");
  await expect(page.locator('.theme-pill[data-theme-pick="rain"]')).toHaveAttribute("aria-pressed", "true");
  // the rain really falls unless the visitor prefers reduced motion
  const rainMove = await page.evaluate(() => getComputedStyle(document.querySelector(".rain-fall")).animationName);
  expect(rainMove).toBe("scene-fall");

  // snow: flakes in, rain out, a pale moon, a snowy sky
  await page.locator('.theme-pill[data-theme-pick="snow"]').click();
  await expect.poll(async () => (await info(page)).theme).toBe("snow");
  expect(await shown(".stage-snowfx")).toBe(true);
  expect(await shown(".stage-rainfx")).toBe(false);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".stage-orb")).display)).not.toBe("none");
  expect(await sky()).toBe("#33456d");
  const snowMove = await page.evaluate(() => getComputedStyle(document.querySelector(".snow-fall-a")).animationName);
  expect(snowMove).toBe("scene-fall");

  // remembered after a reload
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
  expect((await info(page)).theme).toBe("snow");
  await expect(page.locator('.theme-pill[data-theme-pick="snow"]')).toHaveAttribute("aria-pressed", "true");

  // English labels, and on the dark snow scene the small accent text turns light (was dark-on-dark on lamp)
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("en");
  await expect(page.locator('.theme-pill[data-theme-pick="rain"]')).toContainText("Rainy Window");
  await expect(page.locator('.theme-pill[data-theme-pick="snow"]')).toContainText("First Snow");
  await expect(page.locator(".cap-meta")).toContainText(/eight lighting moods/i);
  const snowAccent = await page.evaluate(() => ({ daily: getComputedStyle(document.querySelector(".daily")).color, music: getComputedStyle(document.querySelector(".music-full")).color }));
  expect(snowAccent.daily).toBe("rgb(240, 189, 131)");
  expect(snowAccent.music).toBe("rgb(240, 189, 131)");
  // the lamp theme gets the light accent text too
  await page.locator('.theme-pill[data-theme-pick="lamp"]').click();
  await expect.poll(async () => (await info(page)).theme).toBe("lamp");
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".daily")).color)).toBe("rgb(240, 181, 106)");

  // the photo card draws the same weather: sample a cloud pixel in rain and a flake pixel in snow
  const cardPixel = (px, py) => page.evaluate(async ([x, y]) => {
    const img = new Image();
    img.src = document.getElementById("photoPreview").src;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    return Array.from(g.getImageData(x, y, 1, 1).data);
  }, [px, py]);
  const takeCard = async () => { await page.locator("#btnPhoto").click(); await expect(page.locator("#photoModal")).toBeVisible({ timeout: 4000 }); await page.waitForTimeout(300); };
  const closeCard = async () => { await page.keyboard.press("Escape"); await expect(page.locator("#photoModal")).toBeHidden({ timeout: 4000 }); };
  // sunlit: the window pixel where a snowflake would be is plain sky, and the cloud spot is the sunny sky too
  await page.locator('.theme-pill[data-theme-pick="sunlit"]').click();
  await takeCard();
  expect((await cardPixel(1298, 174))[2]).toBeLessThan(200);
  expect((await cardPixel(1449, 169))[2]).toBeLessThan(200);
  await closeCard();
  // rain: clouds in the window, no sun
  await page.locator('.theme-pill[data-theme-pick="rain"]').click();
  await takeCard();
  const cloud = await cardPixel(1449, 169);
  expect(cloud[0]).toBeGreaterThan(215); expect(cloud[1]).toBeGreaterThan(225); expect(cloud[2]).toBeGreaterThan(225);
  await closeCard();
  // snow: white flakes in the window
  await page.locator('.theme-pill[data-theme-pick="snow"]').click();
  await takeCard();
  const flake = await cardPixel(1298, 174);
  expect(flake[0]).toBeGreaterThan(230); expect(flake[1]).toBeGreaterThan(230); expect(flake[2]).toBeGreaterThan(230);
  await closeCard();
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("zh-Hant");

  // six pills still fit a phone without sideways scroll
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});

test("two more scenes: golden hour and firefly night, in both languages", async ({ page }) => {
  await open(page);
  const shown = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).display !== "none" : null; }, sel);
  const sky = () => page.evaluate(() => getComputedStyle(document.getElementById("stage")).getPropertyValue("--sky").trim());
  // eight moods, the two new pills carry their names
  await expect(page.locator(".theme-pill")).toHaveCount(8);
  await expect(page.locator('.theme-pill[data-theme-pick="sunset"]')).toContainText("黃昏書桌");
  await expect(page.locator('.theme-pill[data-theme-pick="firefly"]')).toContainText("螢火夏夜");
  // the new touches are hidden in the sunny default
  expect(await shown(".stage-sunsetfx")).toBe(false);
  expect(await shown(".stage-motes")).toBe(false);
  expect(await shown(".stage-fireflies")).toBe(false);

  // golden hour: low sun behind the hills, sunset gradient window, dust motes in the beam, sun disc hidden
  await page.locator('.theme-pill[data-theme-pick="sunset"]').click();
  await expect.poll(async () => (await info(page)).theme).toBe("sunset");
  expect(await shown(".stage-sunsetfx")).toBe(true);
  expect(await shown(".stage-motes")).toBe(true);
  expect(await shown(".stage-fireflies")).toBe(false);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".stage-orb")).display)).toBe("none");
  expect(await sky()).toBe("#e9a273");
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".stage-window")).backgroundImage)).toContain("216, 117, 90");
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".stage-motes")).animationName)).toBe("motes-drift");
  await expect(page.locator('.theme-pill[data-theme-pick="sunset"]')).toHaveAttribute("aria-pressed", "true");

  // firefly night: stars and a pale warm moon, fireflies in the room, firefly accent text is light
  await page.locator('.theme-pill[data-theme-pick="firefly"]').click();
  await expect.poll(async () => (await info(page)).theme).toBe("firefly");
  expect(await shown(".stage-fireflies")).toBe(true);
  expect(await shown(".stage-sunsetfx")).toBe(false);
  expect(await shown(".stage-motes")).toBe(false);
  expect(await shown(".stage-night-stars")).toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".stage-orb")).fill)).toBe("rgb(243, 237, 185)");
  expect(await sky()).toBe("#1b3340");
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".stage-fireflies"), "::before").animationName)).toContain("firefly-a");
  expect(await page.evaluate(() => getComputedStyle(document.querySelector(".daily")).color)).toBe("rgb(207, 230, 166)");

  // remembered after a reload
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
  expect((await info(page)).theme).toBe("firefly");
  await expect(page.locator('.theme-pill[data-theme-pick="firefly"]')).toHaveAttribute("aria-pressed", "true");

  // English labels and the eight-moods copy
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("en");
  await expect(page.locator('.theme-pill[data-theme-pick="sunset"]')).toContainText("Golden Hour");
  await expect(page.locator('.theme-pill[data-theme-pick="firefly"]')).toContainText("Firefly Night");
  await expect(page.locator(".cap-meta")).toContainText(/eight lighting moods/i);
  await expect(page.locator("#uiSubtitle")).toContainText(/eight lighting moods/i);

  // the photo card draws the same scenes: a warm low-sun pixel in sunset, a firefly dot in firefly night
  const cardPixel = (px, py) => page.evaluate(async ([x, y]) => {
    const img = new Image();
    img.src = document.getElementById("photoPreview").src;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    return Array.from(g.getImageData(x, y, 1, 1).data);
  }, [px, py]);
  const takeCard = async () => { await page.locator("#btnPhoto").click(); await expect(page.locator("#photoModal")).toBeVisible({ timeout: 4000 }); await page.waitForTimeout(300); };
  const closeCard = async () => { await page.keyboard.press("Escape"); await expect(page.locator("#photoModal")).toBeHidden({ timeout: 4000 }); };
  // sunlit: the low-sun spot is plain sky and the firefly spot is plain wall
  await page.locator('.theme-pill[data-theme-pick="sunlit"]').click();
  await expect.poll(async () => (await info(page)).theme).toBe("sunlit");
  await takeCard();
  expect((await cardPixel(1391, 272))[1]).toBeLessThan(215);
  expect((await cardPixel(1438, 425))[2]).toBeGreaterThan(180);
  await closeCard();
  // sunset: a bright warm low sun
  await page.locator('.theme-pill[data-theme-pick="sunset"]').click();
  await takeCard();
  const lowSun = await cardPixel(1391, 272);
  expect(lowSun[0]).toBeGreaterThan(250); expect(lowSun[1]).toBeGreaterThan(230); expect(lowSun[2]).toBeGreaterThan(190);
  await closeCard();
  // firefly: a bright yellow-green dot on the dark wall
  await page.locator('.theme-pill[data-theme-pick="firefly"]').click();
  await takeCard();
  const dot = await cardPixel(1438, 425);
  expect(dot[0]).toBeGreaterThan(230); expect(dot[1]).toBeGreaterThan(230); expect(dot[2]).toBeLessThan(180);
  await closeCard();

  // eight pills still fit a phone in rows (two in Chinese, three in English) without sideways scroll
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  expect(await page.evaluate(() => new Set(Array.from(document.querySelectorAll(".theme-pill")).map((b) => Math.round(b.getBoundingClientRect().y))).size)).toBeLessThanOrEqual(3); // 2 rows in Chinese, 3 with the longer English names
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("zh-Hant");
});

test("the pet is a focusable button with an aria label and a focus ring", async ({ page }) => {
  await open(page);
  const facts = await page.evaluate(() => {
    const pet = document.getElementById("pet");
    return { role: pet.getAttribute("role"), tabindex: pet.getAttribute("tabindex"), name: pet.getAttribute("aria-label") };
  });
  expect(facts.role).toBe("button");
  expect(facts.tabindex).toBe("0");
  expect(facts.name).toContain("MG");
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(() => document.activeElement?.id === "pet")) break;
  }
  await expect(page.locator("#pet")).toBeFocused();
});

test("reduced motion turns the CSS animation off", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto(PAGE, { waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
  await page.locator("#btnDance").click();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector("#pet .pet-body")).animationName)).toBe("none");
  await ctx.close();
});

test("on a phone there is no sideways scroll and the cat stays inside the stage", async ({ page }) => {
  await open(page, { width: 390, height: 844 });
  const overflow = await page.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth }));
  expect(overflow.scrollW).toBeLessThanOrEqual(overflow.clientW);
  const pet = await page.locator("#pet").boundingBox();
  const stage = await page.locator("#stage").boundingBox();
  expect(pet.x).toBeGreaterThanOrEqual(stage.x - 1);
  expect(pet.x + pet.width).toBeLessThanOrEqual(stage.x + stage.width + 1);
  expect(pet.y).toBeGreaterThanOrEqual(stage.y - 1);
  expect(pet.y + pet.height).toBeLessThanOrEqual(stage.y + stage.height + 1);
  await expect(page.locator("#btnTreat")).toBeVisible();
  await expect(page.locator("#btnWand")).toBeVisible();
  await expect(page.locator("#btnBox")).toBeVisible();
});

test("three pats in a row earn a heart burst and a special line", async ({ page }) => {
  await open(page);
  const box = await page.locator("#pet").boundingBox();
  for (let i = 0; i < 3; i++) {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(220);
  }
  await expect(page.locator("#stateLabel")).toHaveText("最喜歡你了！♥", { timeout: 3000 });
  await expect.poll(() => page.locator(".particle").count(), { timeout: 3000, intervals: [100] }).toBeGreaterThan(4);
  await expect.poll(async () => (await info(page)).mood, { timeout: 3000 }).toBeGreaterThan(60);
  await page.waitForTimeout(2600);
});

test("a fast throw skids on to a landing spot and settles", async ({ page }) => {
  await open(page);
  const start = await page.locator("#pet").boundingBox();
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x - 200, start.y + 10, { steps: 6 });
  const released = await page.locator("#pet").boundingBox();
  await page.mouse.up();
  await expect.poll(async () => (await page.locator("#pet").boundingBox()).x, { timeout: 2500, intervals: [100] }).toBeLessThan(released.x - 20);
  await expect.poll(async () => await frame(page), { timeout: 6000, intervals: [200] }).toMatch(IDLE);
});

test("the desk waltz makes the resting cat sway, and the theme pills say which one is on", async ({ page }) => {
  await open(page);
  await expect(page.locator('.theme-pill[data-theme-pick="sunlit"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator('.theme-pill[data-theme-pick="matcha"]').click();
  await expect(page.locator('.theme-pill[data-theme-pick="matcha"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('.theme-pill[data-theme-pick="sunlit"]')).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);
  await page.locator("#btnMusic").click();
  await expect(page.locator("#stage")).toHaveClass(/music-on/, { timeout: 4000 });
  await expect.poll(async () => page.evaluate(() => getComputedStyle(document.querySelector("#pet .pet-body")).animationName), { timeout: 4000 }).toBe("mg-music-sway");
  await page.locator("#btnMusic").click();
  await expect(page.locator("#stage")).not.toHaveClass(/music-on/, { timeout: 4000 });
});

test("the page carries share metadata and sits in the sitemap", async ({ page }) => {
  await open(page);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://paulstradecraft.com/mg-mini-demo/");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /cozy desk pet/i);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /cover-mg-desktop-pet/);
  const xml = await (await page.request.get("/sitemap.xml")).text();
  expect(xml).toContain("https://paulstradecraft.com/mg-mini-demo/");
  expect(xml).toContain("https://paulstradecraft.com/mg-mini-demo/?lang=en");
});
test("achievements unlock with a toast, are counted, and survive a reload", async ({ page }) => {
  await open(page);
  await expect(page.locator("#badgesTitle")).toHaveText("小小成就 · 0／15");
  expect(await page.locator(".badge").count()).toBe(15);
  const box = await page.locator("#pet").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator("#badgesTitle")).toHaveText("小小成就 · 1／15", { timeout: 4000 });
  await expect(page.locator('.badge[aria-label="已解鎖：摸摸頭"]')).toHaveCount(1);
  await expect(page.locator("#badgeToast")).toHaveText("🎉 新徽章：摸摸頭");
  // asking about the badge you just earned shows when it was unlocked
  await page.locator('.badge[data-badge="pet"]').click();
  await expect(page.locator("#badgeHint")).toContainText("解鎖於 " + localDateKey());
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#badgesTitle")).toHaveText("小小成就 · 1／15", { timeout: 10000 });
  await expect(page.locator('.badge[aria-label="已解鎖：摸摸頭"]')).toHaveCount(1);
});

test("the laser dot darts around and MG catches it", async ({ page }) => {
  await open(page);
  await page.locator("#btnLaser").click();
  await expect(page.locator(".stage-laser")).toHaveCount(1, { timeout: 3000 });
  await expect(page.locator(".stage-laser")).toHaveCount(0, { timeout: 14000, intervals: [300] });
  await expect(page.locator('.badge[aria-label="已解鎖：抓到雷射筆"]')).toHaveCount(1, { timeout: 6000 });
  await expect.poll(async () => await frame(page), { timeout: 8000, intervals: [300] }).toMatch(IDLE);
});

test("tapping the window swaps day and night", async ({ page }) => {
  await open(page);
  expect((await info(page)).theme).toBe("sunlit");
  const win = await page.locator(".stage-window").boundingBox();
  await page.mouse.click(win.x + win.width / 2, win.y + win.height / 2);
  await expect.poll(async () => (await info(page)).theme, { timeout: 3000 }).toBe("lamp");
  await expect(page.locator('.theme-pill[data-theme-pick="lamp"]')).toHaveAttribute("aria-pressed", "true");
  await page.mouse.click(win.x + win.width / 2, win.y + win.height / 2);
  await expect.poll(async () => (await info(page)).theme, { timeout: 3000 }).toBe("sunlit");
});

test("a greeting and a mood word give the desk a little personality in both languages", async ({ page }) => {
  await open(page);
  await expect(page.locator("#greet")).not.toHaveText("");
  await expect(page.locator("#moodWord")).toHaveText("好奇");
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("en");
  await expect(page.locator("#greet")).toHaveText(/morning|afternoon|Evening|Late night/);
  await expect(page.locator("#moodWord")).toHaveText("Curious");
  await expect(page.locator("#badgesTitle")).toHaveText("Little achievements · 0/15");
  await expect(page.locator("#btnLaser")).toContainText("Laser Dot");
});

test("a really happy cat is named and glows", async ({ page }) => {
  await open(page, { prefs: { mood: 88, interactions: 7, theme: "sunlit", lang: "zh" } });
  await expect(page.locator("#stage")).toHaveClass(/mood-high/);
  await expect(page.locator("#moodWord")).toHaveText("超開心");
  expect((await info(page)).mood).toBe(88);
});

test("a badge tells you how to earn it, in both languages", async ({ page }) => {
  await open(page);
  await page.locator('.badge[data-badge="fish"]').click();
  await expect(page.locator("#badgeHint")).toContainText("小魚乾");
  await expect(page.locator("#badgeHint")).toContainText("丟一條小魚乾");
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("en");
  await expect(page.locator("#badgeHint")).toContainText("Fish treat");
  await expect(page.locator("#badgeHint")).toContainText("Toss a fish treat");
});

test("sound is on for a first visit, and both toggles are remembered", async ({ page }) => {
  await open(page);
  await expect(page.locator("#btnSound")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#btnSound")).toContainText("音效：開");
  await page.locator("#btnSound").click();
  await page.locator("#btnAuto").click();
  await expect(page.locator("#btnSound")).toHaveAttribute("aria-pressed", "false");
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
  await expect(page.locator("#btnSound")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#btnSound")).toContainText("音效：關");
  await expect(page.locator("#btnAuto")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#btnAuto")).toContainText("散步：關");
});

test("the head gets a head pat, the lower half gets a chin scratch", async ({ page }) => {
  await open(page);
  const HEAD_PATS = ["呼嚕呼嚕… 好舒服～", "再多摸一下下嘛 ♥", "被你拍到臉紅了！", "最喜歡這個書桌了 ✨"];
  const CHIN_SCRATCHES = ["搔搔下巴～好舒服", "再搔一下嘛 ♥", "嗯～就是那裡", "呼嚕呼嚕… 快睡著了"];
  const box = await page.locator("#pet").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.3);
  await expect.poll(async () => HEAD_PATS.includes(await labelText(page)), { timeout: 4000 }).toBe(true);
  await page.waitForTimeout(300);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.78);
  await expect.poll(async () => CHIN_SCRATCHES.includes(await labelText(page)), { timeout: 4000 }).toBe(true);
});

test("the mug and plant, and the framed picture, answer when tapped", async ({ page }) => {
  await open(page);
  const DECOR = ["熱咖啡剛好 ☕", "小盆栽今天也很有精神", "書疊得剛剛好"];
  const FRAME = ["這張小風景，看了心情就好", "畫框裡的午後"];
  const decor = await page.locator(".stage-decor").boundingBox();
  await page.mouse.click(decor.x + decor.width / 2, decor.y + decor.height / 2);
  await expect.poll(async () => DECOR.includes(await labelText(page)), { timeout: 4000 }).toBe(true);
  await page.waitForTimeout(300);
  const frame = await page.locator(".stage-print").boundingBox();
  await page.mouse.click(frame.x + frame.width / 2, frame.y + frame.height / 2);
  await expect.poll(async () => FRAME.includes(await labelText(page)), { timeout: 4000 }).toBe(true);
});

function localDateKey(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

test("the desk plays five pieces from the portfolio and the next-tune button cycles them", async ({ page }) => {
  await open(page);
  const paused = () => page.evaluate(() => Array.from(document.querySelectorAll(".desk-music")).map((a) => a.paused));
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 十里洋場（節錄）");
  await expect(page.locator("#musicTrack")).toHaveAttribute("data-track", "bund-swing");
  await expect(page.locator(".desk-music")).toHaveCount(5);
  await expect(page.locator("#musicNew")).toBeHidden();
  await expect(page.locator("#musicFull")).toHaveAttribute("href", "/music-lounge/?lang=zh#bund-swing");
  await page.locator("#btnMusic").click();
  await expect(page.locator("#stage")).toHaveClass(/music-on/, { timeout: 4000 });
  await expect.poll(paused, { timeout: 5000 }).toEqual([false, true, true, true, true]);
  await page.locator("#btnMusicNext").click();
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 夜戰（節錄）", { timeout: 4000 });
  await expect.poll(paused, { timeout: 5000 }).toEqual([true, false, true, true, true]);
  await page.locator("#btnMusicNext").click();
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 慢板（節錄）", { timeout: 4000 });
  await page.locator("#btnMusicNext").click();
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 午後弄堂（節錄）", { timeout: 4000 });
  // fifth tune: First Train After Rain — the full 61.5 s recording shared with the Music Lounge, marked NEW
  await page.locator("#btnMusicNext").click();
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 雨霽首班車", { timeout: 4000 });
  await expect(page.locator("#musicTrack")).toHaveAttribute("data-track", "first-train");
  await expect(page.locator("#musicNew")).toBeVisible();
  await expect(page.locator("#musicFull")).toHaveText("在 Music Lounge 聽《雨霽首班車》");
  await expect(page.locator("#musicFull")).toHaveAttribute("href", "/music-lounge/?lang=zh#first-train");
  await expect.poll(paused, { timeout: 5000 }).toEqual([true, true, true, true, false]);
  await page.locator("#btnMusicNext").click();
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 十里洋場（節錄）", { timeout: 4000 });
  await expect(page.locator("#musicNew")).toBeHidden();
  await expect.poll(paused, { timeout: 5000 }).toEqual([false, true, true, true, true]);
  await page.locator("#btnMusic").click();
  await expect(page.locator("#stage")).not.toHaveClass(/music-on/, { timeout: 4000 });
  await expect(page.locator("#musicAction")).toHaveText("播放桌邊音樂");
  await expect.poll(paused, { timeout: 4000 }).toEqual([true, true, true, true, true]);
  // while paused, next-tune only switches the selection
  await page.locator("#btnMusicNext").click();
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 夜戰（節錄）", { timeout: 4000 });
  await page.waitForTimeout(400);
  expect((await paused()).every(Boolean)).toBe(true);
  // English titles and the Music Lounge link follow the language
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("en");
  await expect(page.locator("#musicTrack")).toContainText("(excerpt)");
  await expect(page.locator("#musicFull")).toContainText("Music Lounge");
  await expect(page.locator("#musicFull")).toHaveAttribute("href", "/music-lounge/?lang=en#late-night-game");
  // and the fifth tune reads as English too (full track, no "excerpt", NEW badge stays)
  for (let i = 0; i < 3; i++) await page.locator("#btnMusicNext").click();
  await expect(page.locator("#musicTrack")).toHaveText("Original music · First Train After Rain", { timeout: 4000 });
  await expect(page.locator("#musicTrack")).not.toContainText("excerpt");
  await expect(page.locator("#musicNew")).toBeVisible();
  await expect(page.locator("#musicFull")).toHaveText("Find First Train After Rain in the Music Lounge");
  await expect(page.locator("#musicFull")).toHaveAttribute("href", "/music-lounge/?lang=en#first-train");
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("zh-Hant");
  await expect(page.locator("#musicTrack")).toHaveText("原創曲 · 雨霽首班車", { timeout: 4000 });
});

test("today's little quest completes once and is remembered", async ({ page }) => {
  const today = localDateKey();
  await open(page, { prefs: { daily: { date: today, id: "fish", done: false }, lastVisit: today, streak: 1, mood: 40, interactions: 0, theme: "sunlit", lang: "zh" } });
  await expect(page.locator("#daily")).toContainText("今日小任務：丟一次小魚乾");
  await expect(page.locator("#daily")).toContainText("完成 +8 心情");
  await page.locator("#btnTreat").click();
  await expect(page.locator("#daily")).toContainText("今日已完成：丟一次小魚乾", { timeout: 12000 });
  await expect(page.locator("#badgeToast")).toHaveText("今日小任務完成！");
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
  await expect(page.locator("#daily")).toContainText("今日已完成：丟一次小魚乾", { timeout: 6000 });
});

test("a second visit in a row counts the streak, in both languages", async ({ page }) => {
  await open(page, { prefs: { lastVisit: localDateKey(-1), streak: 2, mood: 40, interactions: 0, theme: "sunlit", lang: "zh" } });
  await expect(page.locator("#greet")).toContainText("連續第 3 天");
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("en");
  await expect(page.locator("#greet")).toContainText("3-day streak");
});

test("a photo card can be taken, saved and closed", async ({ page }) => {
  await open(page);
  await page.locator("#btnPhoto").click();
  await expect(page.locator("#photoModal")).toBeVisible({ timeout: 6000 });
  const photo = await page.evaluate(() => {
    const img = document.getElementById("photoPreview");
    const dl = document.getElementById("photoDownload");
    return { src: img.src.slice(0, 22), len: img.src.length, download: dl.getAttribute("download"), href: (dl.getAttribute("href") || "").slice(0, 22), badge: document.getElementById("photoBadge").textContent };
  });
  expect(photo.src).toContain("data:image/png");
  expect(photo.len).toBeGreaterThan(30000);
  expect(photo.href).toContain("data:image/png");
  expect(photo.download).toBe(`mg-cozy-desk-${localDateKey()}.png`);
  expect(photo.badge).toContain("新徽章");
  await expect(page.locator('.badge[aria-label="已解鎖：合照"]')).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.locator("#photoModal")).toBeHidden({ timeout: 4000 });
  await expect(page.locator("#pet")).toBeFocused();
  await page.keyboard.press("p");
  await expect(page.locator("#photoModal")).toBeVisible({ timeout: 6000 });
  await page.locator("#photoClose").click();
  await expect(page.locator("#photoModal")).toBeHidden({ timeout: 4000 });
});

test("the bond title grows with interactions", async ({ page }) => {
  await open(page);
  await expect(page.locator("#friendTitle")).toHaveText("初次見面");
  const box = await page.locator("#pet").boundingBox();
  for (let i = 0; i < 3; i++) {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.3);
    await page.waitForTimeout(1650);
  }
  await expect(page.locator("#friendTitle")).toHaveText("新朋友", { timeout: 5000 });
  await expect(page.locator("#badgeToast")).toHaveText("關係升級：新朋友！", { timeout: 4000 });
});

test("a seven-day streak earns a crown and a gift toast", async ({ page }) => {
  await open(page, { prefs: { lastVisit: localDateKey(-1), streak: 6, mood: 40, interactions: 0, theme: "sunlit", lang: "zh" } });
  await expect(page.locator("#greet")).toContainText("連續第 7 天");
  await expect(page.locator("#stage")).toHaveClass(/loyal/);
  await expect(page.locator("#badgeToast")).toContainText("連續 7 天", { timeout: 6000 });
});

test("the desk has a daily diary note that follows the language and stays the same all day", async ({ page }) => {
  await open(page);
  const first = await page.evaluate(() => ({ text: document.getElementById("diaryText").textContent, date: document.getElementById("diaryDate").textContent, label: document.getElementById("diaryNote").getAttribute("aria-label"), title: document.getElementById("diaryTitle").textContent }));
  expect(first.text.length).toBeGreaterThan(6);
  expect(first.title).toBe("MG 的小日記");
  const [, mm, dd] = localDateKey().split("-");
  expect(first.date).toBe(`${Number(mm)}/${Number(dd)}`);
  expect(first.label).toContain("MG 的小日記");
  expect(first.label).toContain(first.text);
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
  await expect(page.locator("#diaryText")).toHaveText(first.text);
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("en");
  const en = await page.evaluate(() => ({ text: document.getElementById("diaryText").textContent, title: document.getElementById("diaryTitle").textContent, label: document.getElementById("diaryNote").getAttribute("aria-label") }));
  expect(en.title).toBe("MG's little diary");
  expect(en.text).not.toBe(first.text);
  expect(en.text).toMatch(/^[\x20-\x7E]+$/);
  expect(en.label).toContain("MG's little diary");
});

test("tapping the diary note makes MG answer and unlocks the diary badge", async ({ page }) => {
  await open(page);
  const REPLIES = ["今天也要慢慢來～", "我寫好了，你看！", "嘿嘿，這是我的小祕密 ♥"];
  await page.locator("#diaryNote").click();
  await expect.poll(async () => REPLIES.includes(await labelText(page)), { timeout: 4000 }).toBe(true);
  await expect(page.locator('.badge[aria-label="已解鎖：讀小日記"]')).toHaveCount(1, { timeout: 4000 });
  await expect(page.locator("#badgesTitle")).toHaveText("小小成就 · 1／15");
  await expect(page.locator("#badgeToast")).toHaveText("🎉 新徽章：讀小日記");
  await expect.poll(async () => await frame(page), { timeout: 8000, intervals: [200] }).toMatch(IDLE);
});

test("the diary book flips through the last seven days and stays in the language", async ({ page }) => {
  await open(page);
  const todayLine = await page.evaluate(() => document.getElementById("diaryText").textContent);
  await page.locator("#diaryNote").click();
  await expect(page.locator("#diaryModal")).toBeVisible({ timeout: 4000 });
  await expect(page.locator("#diaryBookTitle")).toHaveText("MG 的小日記本");
  await expect(page.locator("#diaryPageText")).toHaveText(todayLine);
  await expect(page.locator("#diaryCount")).toHaveText("1 / 7");
  await expect(page.locator("#diaryPageToday")).toBeVisible();
  await expect(page.locator("#diaryNext")).toBeDisabled();
  // an older page
  await page.locator("#diaryPrev").click();
  await expect(page.locator("#diaryCount")).toHaveText("2 / 7");
  await expect(page.locator("#diaryPageToday")).toBeHidden();
  await expect(page.locator("#diaryNext")).toBeEnabled();
  const y = localDateKey(-1).split("-");
  await expect(page.locator("#diaryPageDate")).toContainText(`${Number(y[1])}/${Number(y[2])}`);
  await page.locator("#diaryPrev").click();
  await expect(page.locator("#diaryCount")).toHaveText("3 / 7");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#diaryCount")).toHaveText("2 / 7");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#diaryCount")).toHaveText("1 / 7");
  await expect(page.locator("#diaryPageToday")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#diaryCount")).toHaveText("1 / 7");
  for (let i = 0; i < 6; i++) await page.locator("#diaryPrev").click();
  await expect(page.locator("#diaryCount")).toHaveText("7 / 7");
  await expect(page.locator("#diaryPrev")).toBeDisabled();
  // Esc closes and returns focus to the note
  await page.keyboard.press("Escape");
  await expect(page.locator("#diaryModal")).toBeHidden({ timeout: 4000 });
  await expect(page.locator("#diaryNote")).toBeFocused();
  // the book speaks English too
  await page.locator("#langSwitch").click();
  await expect.poll(async () => (await info(page)).lang, { timeout: 4000 }).toBe("en");
  await page.locator("#diaryNote").click();
  await expect(page.locator("#diaryBookTitle")).toHaveText("MG's little diary book");
  await expect(page.locator("#diaryPrev")).toContainText("Earlier");
  await expect(page.locator("#diaryNext")).toContainText("Later");
  await page.locator("#diaryPrev").click();
  await expect(page.locator("#diaryPageDate")).toContainText(/(Mon|Tue|Wed|Thu|Fri|Sat|Sun)/);
  await page.locator("#diaryClose").click();
  await expect(page.locator("#diaryModal")).toBeHidden({ timeout: 4000 });
});

test("a diary line can be kept and found again on the favorites page", async ({ page }) => {
  await open(page);
  await page.locator("#diaryNote").click();
  await expect(page.locator("#diaryModal")).toBeVisible({ timeout: 4000 });
  const todayLine = await page.locator("#diaryPageText").textContent();
  await expect(page.locator("#diaryFav")).toHaveAttribute("aria-pressed", "false");
  await page.locator("#diaryFav").click();
  await expect(page.locator("#diaryFav")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#diaryFavIcon")).toHaveText("♥");
  await expect(page.locator("#badgesTitle")).toHaveText("小小成就 · 2／15", { timeout: 4000 });
  await expect(page.locator("#badgeToast")).toHaveText("🎉 新徽章：收藏一句");
  await expect(page.locator("#diaryFavsCount")).toHaveText(" (1)");
  // close, reload, and check the favorite survived
  await page.keyboard.press("Escape");
  await expect(page.locator("#diaryModal")).toBeHidden();
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
  await page.locator("#diaryNote").click();
  await expect(page.locator("#diaryFav")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#diaryFavsCount")).toHaveText(" (1)");
  // open the favorites page
  await page.locator("#diaryFavsBtn").click();
  await expect(page.locator("#diaryFavs")).toBeVisible();
  await expect(page.locator("#diaryPage")).toBeHidden();
  await expect(page.locator("#diaryFavsList")).toContainText(todayLine);
  await expect(page.locator("#diaryFavsEmpty")).toBeHidden();
  // tapping the saved line goes back to that day's page
  await page.locator(".diary-fav-item").first().click();
  await expect(page.locator("#diaryPage")).toBeVisible();
  await expect(page.locator("#diaryPageText")).toHaveText(todayLine);
  await expect(page.locator("#diaryPageToday")).toBeVisible();
  await expect(page.locator("#diaryFav")).toHaveAttribute("aria-pressed", "true");
  // remove it from the favorites page
  await page.locator("#diaryFavsBtn").click();
  await page.locator(".diary-fav-remove").first().click();
  await expect(page.locator("#diaryFavsEmpty")).toBeVisible();
  await expect(page.locator("#diaryFavsCount")).toHaveText(" (0)");
  await expect(page.locator("#diaryShare")).toBeHidden();
  await page.locator("#diaryBack").click();
  await expect(page.locator("#diaryPage")).toBeVisible();
  await expect(page.locator("#diaryFav")).toHaveAttribute("aria-pressed", "false");
});

test("the favourites page can be saved as a card", async ({ page }) => {
  await open(page);
  await page.locator("#diaryNote").click();
  await expect(page.locator("#diaryModal")).toBeVisible({ timeout: 4000 });
  const todayLine = await page.locator("#diaryPageText").textContent();
  await page.locator("#diaryFav").click();
  await page.waitForTimeout(400);
  await page.locator("#diaryFavsBtn").click();
  await expect(page.locator("#diaryShare")).toBeVisible({ timeout: 4000 });
  await page.locator("#diaryShare").click();
  await expect(page.locator("#photoModal")).toBeVisible({ timeout: 6000 });
  const card = await page.evaluate(() => {
    const img = document.getElementById("photoPreview");
    const dl = document.getElementById("photoDownload");
    return { src: img.src.slice(0, 22), len: img.src.length, download: dl.getAttribute("download"), href: (dl.getAttribute("href") || "").slice(0, 22), title: document.getElementById("photoTitle").textContent, badge: document.getElementById("photoBadge").textContent, alt: img.alt };
  });
  expect(card.src).toContain("data:image/png");
  expect(card.len).toBeGreaterThan(30000);
  expect(card.href).toContain("data:image/png");
  expect(card.download).toBe(`mg-favourite-lines-${localDateKey()}.png`);
  expect(card.title).toBe("我最喜歡的句子");
  expect(card.alt).toBe("我最喜歡的句子卡片");
  expect(card.badge).toBe("");
  // closing the card goes back to the book, still on the favourites page
  await page.keyboard.press("Escape");
  await expect(page.locator("#photoModal")).toBeHidden({ timeout: 4000 });
  await expect(page.locator("#diaryModal")).toBeVisible();
  await expect(page.locator("#diaryShare")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#diaryModal")).toBeHidden({ timeout: 4000 });
});

test("the favourites card and its button speak English", async ({ page }) => {
  await open(page, { lang: "en" });
  await page.locator("#diaryNote").click();
  await expect(page.locator("#diaryModal")).toBeVisible({ timeout: 4000 });
  await page.locator("#diaryFav").click();
  await page.waitForTimeout(400);
  await page.locator("#diaryFavsBtn").click();
  await expect(page.locator("#diaryShare")).toContainText("Save as image");
  await page.locator("#diaryShare").click();
  await expect(page.locator("#photoModal")).toBeVisible({ timeout: 6000 });
  await expect(page.locator("#photoTitle")).toHaveText("My favourite lines");
  expect(await page.evaluate(() => document.getElementById("photoPreview").alt)).toBe("A card of my favourite lines");
  expect(await page.evaluate(() => document.getElementById("photoDownload").getAttribute("download"))).toBe(`mg-favourite-lines-${localDateKey()}.png`);
});

test("the wardrobe dresses MG, follows the sitting poses, hides while napping, and is remembered", async ({ page }) => {
  await open(page);
  const wearOff = () => page.evaluate(() => document.getElementById("petWear").classList.contains("is-off"));
  // Paul 2026-12-17: MG now meets a new visitor in the cute party hat, so the wardrobe starts on 派對帽.
  await expect(page.locator('#wardrobe [data-wear="party"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('#wardrobe [data-wear="none"]')).toHaveAttribute("aria-pressed", "false");
  await expect.poll(wearOff, { timeout: 8000 }).toBe(false);
  expect(await page.locator("#petWearFit path").count()).toBeGreaterThan(0);
  await page.locator('#wardrobe [data-wear="bow"]').click();
  await expect(page.locator('#wardrobe [data-wear="bow"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#stateLabel")).toContainText("蝴蝶結");
  // MG may be out on a walk; the bow shows as soon as it sits down
  await expect.poll(wearOff, { timeout: 8000 }).toBe(false);
  expect(await page.locator("#petWearFit path").count()).toBeGreaterThan(0);
  // sitting poses lift the accessory a little; napping hides it
  await page.locator("#btnCute").click();
  await expect.poll(() => page.locator("#petWearFit").getAttribute("transform")).toBe("translate(0 8)");
  await page.locator("#btnSleep").click();
  await expect.poll(wearOff).toBe(true);
  // remembered after a reload, and the English labels follow
  await page.goto(PAGE + "?lang=en", { waitUntil: "load" });
  await expect(page.locator('#wardrobe [data-wear="bow"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('#wardrobe [data-wear="crown"]')).toContainText("Crown");
  await page.locator('#wardrobe [data-wear="none"]').click();
  await expect.poll(wearOff).toBe(true);
  // an explicit "nothing" is a choice too: it survives a reload instead of falling back to the party hat
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
  await expect(page.locator('#wardrobe [data-wear="none"]')).toHaveAttribute("aria-pressed", "true");
  expect(await wearOff()).toBe(true);
});

test("the party hat is the default look for a new visitor, and older saves without a choice move to it too", async ({ page }) => {
  await open(page);
  const wearOff = () => page.evaluate(() => document.getElementById("petWear").classList.contains("is-off"));
  await expect(page.locator('#wardrobe [data-wear="party"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(wearOff, { timeout: 8000 }).toBe(false);
  const fit = await page.evaluate(() => document.getElementById("petWearFit").innerHTML);
  expect(fit).toContain("#7fc8ff"); // the blue cone of the party hat
  // an older save that still says wear:"none" but never recorded a wardrobe choice also gets the party hat
  await page.evaluate(() => window.localStorage.clear());
  await open(page, { prefs: { mood: 56, interactions: 3, theme: "sunlit", lang: "zh", wear: "none" } });
  await expect(page.locator('#wardrobe [data-wear="party"]')).toHaveAttribute("aria-pressed", "true");
  await expect.poll(wearOff, { timeout: 8000 }).toBe(false);
  // once the visitor chooses, the choice is what is remembered on the next visit
  await page.locator('#wardrobe [data-wear="flower"]').click();
  await expect(page.locator('#wardrobe [data-wear="flower"]')).toHaveAttribute("aria-pressed", "true");
  await page.reload({ waitUntil: "load" });
  await expect(page.locator("#petImg")).toHaveAttribute("src", IDLE_URL, { timeout: 15000 });
  await expect(page.locator('#wardrobe [data-wear="flower"]')).toHaveAttribute("aria-pressed", "true");
});

test("the fish-catching game runs for 15 seconds, scores catches, keeps the best and cleans up", async ({ page }) => {
  await page.clock.install();
  await open(page);
  await page.locator("#btnGame").click();
  await expect(page.locator("#stage")).toHaveClass(/game-on/);
  await expect(page.locator(".game-hud")).toContainText("15");
  const sr = await page.locator("#stage").boundingBox();
  // steer under the lowest fish for the whole round
  for (let i = 0; i < 170; i++) {
    const target = await page.evaluate(() => {
      const fish = [...document.querySelectorAll(".game-fish:not(.caught):not(.missed)")].map((f) => ({ x: parseFloat(f.style.left), y: parseFloat(f.style.top) }));
      fish.sort((a, b) => b.y - a.y);
      return fish[0] || null;
    });
    if (target) await page.mouse.move(sr.x + target.x, sr.y + sr.height * 0.7);
    await page.clock.runFor(100);
    if (!(await page.evaluate(() => document.getElementById("stage").classList.contains("game-on")))) break;
  }
  await expect(page.locator("#stage")).not.toHaveClass(/game-on/);
  await expect(page.locator(".game-fish, .game-hud")).toHaveCount(0);
  await expect(page.locator("#stateLabel")).toContainText("新紀錄");
  await expect(page.locator("#gameBest")).toContainText("最高紀錄");
  const best = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).gameBest, PREFS_KEY);
  expect(best).toBeGreaterThan(0);
  await expect(page.locator("#gameAction")).toHaveText("再玩一次");
  // Escape stops a round early without touching the best score
  await page.locator("#btnGame").click();
  await expect(page.locator("#stage")).toHaveClass(/game-on/);
  await page.keyboard.press("Escape");
  await expect(page.locator("#stage")).not.toHaveClass(/game-on/);
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).gameBest, PREFS_KEY)).toBe(best);
});

test("any other action ends a running fish round first; ambient toggles leave it alone", async ({ page }) => {
  await page.clock.install();
  await open(page, { prefs: { lang: "zh", gameBest: 5 } });
  const running = () => page.evaluate(() => document.getElementById("stage").classList.contains("game-on"));
  const best = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)).gameBest, PREFS_KEY);
  const startRound = async () => {
    await page.locator("#btnGame").click();
    await expect(page.locator("#stage")).toHaveClass(/game-on/);
    await expect(page.locator(".game-hud")).toHaveCount(1);
  };
  const expectCancelled = async () => {
    await expect(page.locator("#stage")).not.toHaveClass(/game-on/);
    await expect(page.locator(".game-hud")).toHaveCount(0);
    await expect(page.locator("#gameAction")).toHaveText("再玩一次");
    // an interrupted round is cancelled, not scored: the old best is still there
    expect(await best()).toBe(5);
    await expect(page.locator("#gameBest")).toContainText("5");
  };

  // a toy button: the round stops, and the toy still does its thing
  await startRound();
  await page.locator("#btnTreat").click();
  await expectCancelled();
  await expect(page.locator(".stage-toy")).toHaveCount(1);
  await page.clock.runFor(900);
  await expect(page.locator("#stateLabel")).toHaveText(/小魚乾|好好吃|脆脆/);

  // a toy shortcut key
  await startRound();
  await page.keyboard.press("t");
  await expect(page.locator("#stage")).not.toHaveClass(/game-on/);
  await expect(page.locator(".game-hud")).toHaveCount(0);

  // the photo shortcut: the card opens and the round is over
  await startRound();
  await page.keyboard.press("p");
  await expect(page.locator("#stage")).not.toHaveClass(/game-on/);
  await expect(page.locator("#photoModal")).toBeVisible({ timeout: 4000 });
  await page.keyboard.press("Escape");
  await expect(page.locator("#photoModal")).toBeHidden({ timeout: 4000 });

  // the diary note inside the stage
  await startRound();
  await page.locator("#diaryNote").click({ force: true });
  await expect(page.locator("#stage")).not.toHaveClass(/game-on/);
  await expect(page.locator("#diaryModal")).toBeVisible({ timeout: 4000 });
  await expect(page.locator(".game-hud")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.locator("#diaryModal")).toBeHidden({ timeout: 4000 });

  // ambient toggles really leave the round running
  await startRound();
  await page.locator("#btnSound").click();
  await expect(page.locator("#stage")).toHaveClass(/game-on/);
  await page.locator("#btnAuto").click();
  await expect(page.locator("#stage")).toHaveClass(/game-on/);
  await page.locator("#langSwitch").click();
  await expect(page.locator("#stage")).toHaveClass(/game-on/);
  await expect(page.locator(".game-hud")).toHaveCount(1);
  await page.locator("#langSwitch").click();
  // and the same button still stops it
  await page.locator("#btnGame").click();
  await expect(page.locator("#stage")).not.toHaveClass(/game-on/);
  expect(await best()).toBe(5);

  // a running star hunt is put away while the round lasts
  await page.locator("#btnStars").click();
  await expect(page.locator("#deskStar")).toBeVisible({ timeout: 4000 });
  await startRound();
  await expect(page.locator("#deskStar")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator("#stage")).not.toHaveClass(/game-on/);
  await expect(page.locator("#deskStar")).toBeHidden();
});

test("one small surprise a day: a letter or a bird, tappable, and not again the same day", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-17T14:00:00") });
  await open(page);
  // the bird turns up somewhere in the first minute and flies across for a few seconds
  for (let s = 0; s < 70 && !(await page.locator(".stage-bird").count()); s++) await page.clock.runFor(1000);
  await expect(page.locator(".stage-bird")).toHaveCount(1);
  await page.locator(".stage-bird").click({ force: true });
  await expect(page.locator("#stateLabel")).toContainText("小鳥");
  await page.reload({ waitUntil: "load" });
  await page.clock.runFor(70000);
  await expect(page.locator(".stage-bird, .stage-letter")).toHaveCount(0);
});
