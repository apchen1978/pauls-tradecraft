import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import { expect, test } from "@playwright/test";

// public/prototype/time-fit/ is served straight from the repository folder (the prototype is not part of the home page).
const ROOT = resolve("public");
let server, base;
test.beforeAll(async () => {
  server = createServer((req, res) => {
    const url = new URL(req.url || "/", "http://localhost");
    let path = decodeURIComponent(url.pathname); if (path.endsWith("/")) path += "index.html";
    const file = resolve(ROOT, `.${path}`);
    if (!file.startsWith(ROOT) || !existsSync(file) || statSync(file).isDirectory()) { res.statusCode = 404; res.end("not found"); return; }
    res.setHeader("Content-Type", extname(file) === ".html" ? "text/html; charset=utf-8" : "application/octet-stream"); res.end(readFileSync(file));
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}/prototype/time-fit/`;
});
test.afterAll(() => server.close());

const rows = (page) => page.locator("#tasks .task");
const minutes = (page, i) => rows(page).nth(i).locator("input.min");

for (const viewport of [{ w: 390, h: 844 }, { w: 1440, h: 900 }]) {
  test(`time fit ${viewport.w}px: the example answers at first sight, and changing one number changes the answer`, async ({ page }) => {
    const problems = [];
    page.on("pageerror", (error) => problems.push(error.message));
    await page.setViewportSize({ width: viewport.w, height: viewport.h });
    await page.goto(base);

    // the first screen already shows the time left, the tasks and the result, with no scrolling sideways
    await expect(page.locator("#left")).toHaveValue("40");
    await expect(rows(page)).toHaveCount(3);
    await expect(page.locator("#verdict-main")).toHaveText("超出 5 分鐘");
    await expect(page.locator("#verdict-detail")).toContainText("整理書包");
    await expect(page.locator("#verdict-detail")).toContainText("這輪放不下");
    for (const id of ["#left", "#ruler", "#verdict"]) {
      const box = await page.locator(id).boundingBox();
      expect(box.y + box.height, `${id} is on the first screen`).toBeLessThanOrEqual(viewport.h);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

    // the answer is written, not only coloured: each task says whether it fits
    await expect(rows(page).nth(0).locator("[data-role=badge]")).toContainText("放得下");
    await expect(rows(page).nth(1).locator("[data-role=badge]")).toContainText("放得下");
    await expect(rows(page).nth(2).locator("[data-role=badge]")).toContainText("這輪放不下");
    // nothing was reordered or removed on its own
    expect(await rows(page).locator("input:not(.min)").evaluateAll((nodes) => nodes.map((node) => node.value))).toEqual(["寫作業", "複習單字", "整理書包"]);

    // the main button names the first task
    await expect(page.locator("#start")).toHaveText("開始寫作業 · 15 分鐘");

    // shorten the last task to 10 minutes: it fits exactly
    await minutes(page, 2).fill("10");
    await expect(page.locator("#verdict-main")).toHaveText("剛好排得下");
    await expect(rows(page).nth(2).locator("[data-role=badge]")).toContainText("放得下");

    // 8 minutes leaves room
    await minutes(page, 2).fill("8");
    await expect(page.locator("#verdict-main")).toHaveText("排得下，還多 2 分鐘");

    // the time left can be changed with the buttons too
    await page.locator("#left-minus").click();
    await expect(page.locator("#left")).toHaveValue("35");
    await expect(page.locator("#verdict-main")).toHaveText("超出 3 分鐘");
    expect(problems).toEqual([]);
  });
}

test("time fit: empty, zero and negative numbers never make a wrong schedule", async ({ page }) => {
  const problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  await page.goto(base);
  for (const bad of ["", "0", "-5", "abc", "1.5"]) {
    await minutes(page, 2).fill(bad);
    // the bad row is left out and says why; the other two (30 minutes) still fit in 40
    await expect(rows(page).nth(2).locator("[data-role=badge]")).toContainText("先不排");
    await expect(page.locator("#verdict-main")).toHaveText("排得下，還多 10 分鐘");
  }
  await page.locator("#left").fill("0");
  await expect(page.locator("#verdict-main")).toHaveText("先填剩下的時間");
  await page.locator("#left").fill("");
  await expect(page.locator("#left-hint")).toBeVisible();
  await page.locator("#left").fill("30");
  await expect(page.locator("#verdict-main")).not.toHaveText("先填剩下的時間");
  // no tasks left: nothing to start
  for (let i = 0; i < 3; i++) await rows(page).first().locator(".del").click();
  await expect(rows(page)).toHaveCount(0);
  await expect(page.locator("#verdict-main")).toHaveText("先加一件要做的事");
  await expect(page.locator("#start")).toBeDisabled();
  expect(problems).toEqual([]);
});

test("time fit: tasks can be added, renamed and deleted, and the order is the order of the list", async ({ page }) => {
  await page.goto(base);
  await page.locator("#add").click();
  await expect(rows(page)).toHaveCount(4);
  await rows(page).nth(3).locator("input:not(.min)").fill("喝水休息");
  await expect(page.locator("#verdict-main")).toHaveText("超出 15 分鐘");
  await rows(page).nth(0).locator(".del").click();
  await expect(rows(page)).toHaveCount(3);
  await expect(page.locator("#start")).toHaveText("開始複習單字 · 15 分鐘");
  // 15 + 15 + the new 10 = 40, exactly the time left
  await expect(page.locator("#verdict-main")).toHaveText("剛好排得下");
});

test("time fit: the timer counts down, pauses, resumes and resets", async ({ page }) => {
  await page.clock.install();
  await page.goto(base);
  await page.locator("#start").click();
  await expect(page.locator("#timer")).toBeVisible();
  await expect(page.locator("#start")).toBeHidden();
  await expect(page.locator("#clock")).toHaveText("15:00");
  await page.clock.runFor(30000);
  await expect(page.locator("#clock")).toHaveText("14:30");
  // pause: time stands still
  await page.locator("#pause").click();
  await expect(page.locator("#pause")).toHaveText("繼續");
  await page.clock.runFor(60000);
  await expect(page.locator("#clock")).toHaveText("14:30");
  // resume
  await page.locator("#pause").click();
  await page.clock.runFor(30000);
  await expect(page.locator("#clock")).toHaveText("14:00");
  // reset: back to the plan, the button names the first task again
  await page.locator("#reset").click();
  await expect(page.locator("#timer")).toBeHidden();
  await expect(page.locator("#start")).toHaveText("開始寫作業 · 15 分鐘");
  // run it to the end
  await page.locator("#start").click();
  await page.clock.runFor(15 * 60000 + 1000);
  await expect(page.locator("#clock")).toHaveText("00:00");
  await expect(page.locator("#timer-name")).toContainText("時間到");
});

test("time fit: the reassurance line and the plain-language title are on the page", async ({ page }) => {
  await page.goto(base);
  await expect(page.locator("h1")).toHaveText("下課前做得完嗎？");
  await expect(page.locator("main")).toContainText("時間是你估的，可以隨時調整");
  const text = await page.locator("main").innerText();
  expect(text).not.toMatch(/ROI|老闆|驗證過|已驗證/);
});
