import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const PAGE = "/ai-lab/orchestration/";
const rejected = readFileSync("public/ai-lab/orchestration/trace.jsonl", "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((r) => r.agent === "qa").map((r) => r.rejected ?? 0);
const lit = (page, sel) => page.locator(sel).evaluateAll((l) => l.filter((n) => Number(getComputedStyle(n).opacity) > 0.5).length);

for (const [width, lang] of [[1440, "zh"], [390, "en"], [320, "zh"]]) {
  test(`Checking desk ${width} ${lang}: plays once in view, and every scene shows the numbers in the log`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${PAGE}?lang=${lang}#orch-summary-title`);
    const box = page.locator(".replay"), tab = page.locator(".replay-tabs button"), num = page.locator(".replay-tally b");
    await expect(box).toHaveAttribute("data-state", "playing");
    // The result is not given away before the desk shows it.
    await expect(tab.nth(3)).toHaveClass(/is-yet/);
    const rest = () => expect(box).toHaveAttribute("data-state", "rest", { timeout: 9000 });
    expect(rejected).toEqual([12, 7, 0]);
    for (const i of [0, 1]) {
      await tab.nth(i).click(); await rest();
      await expect(num).toHaveText(String(rejected[i]));
      expect(await lit(page, ".replay-slip")).toBe(rejected[i]);
      await expect(page.locator(".replay-say")).toContainText(String(rejected[i]));
      const desk = await page.locator(".replay-desk").boundingBox();
      for (const n of (await page.locator(".replay-slip").all()).slice(0, rejected[i])) { const r = await n.boundingBox(); expect(r.x).toBeGreaterThanOrEqual(desk.x); expect(r.x + r.width).toBeLessThanOrEqual(desk.x + desk.width); expect(r.y + r.height).toBeLessThanOrEqual(desk.y + desk.height); }
    }
    expect(await page.locator(".replay-slip.says-role").count()).toBe(0); // round two: the log gives no reason per claim
    await tab.nth(2).click(); await rest();
    await expect(num).toHaveText("0"); expect(await lit(page, ".replay-firm")).toBe(8);
    await tab.nth(3).click(); await rest();
    await expect(num).toHaveText("6"); expect(await page.locator(".replay-firm.is-in").count()).toBe(6); expect(await page.locator(".replay-firm.is-out").count()).toBe(2);
    await tab.nth(4).click(); await rest();
    await expect(num).toHaveText("0"); expect(await page.locator(".replay-firm.is-letter").count()).toBe(6);
    // The last button plays the whole story again, and skips to its end.
    await tab.last().click(); await expect(box).toHaveAttribute("data-state", "playing");
    await tab.last().click(); await rest(); await expect(box).toHaveAttribute("data-scene", "5");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test("Checking desk: waits for the first-visit guide, and stands still for reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1400 });
  await page.goto(`${PAGE}?lang=zh`);
  await expect(page.locator("#orch-guide")).toBeVisible();
  await page.waitForTimeout(700);
  await expect(page.locator(".replay")).toHaveAttribute("data-state", "waiting");
  await page.locator(".orch-guide-x").click();
  await expect(page.locator(".replay")).toHaveAttribute("data-state", "playing");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator(".replay")).toHaveAttribute("data-state", "rest");
  await expect(page.locator(".replay-again")).toBeHidden();
  await page.locator(".replay-tabs button").first().click();
  await expect(page.locator(".replay-tally b")).toHaveText("12");
});

test("Run record: the 18 steps play by themselves, pause, and keep the keyboard focus", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${PAGE}?lang=zh&guide=0`);
  await expect(page.locator(".orch-phase")).toHaveCount(5);
  const pressed = page.locator('.orch-step[aria-pressed="true"]'), play = page.locator("#orch-play");
  await play.click();
  await expect(pressed).toHaveAttribute("data-step", "0");
  await expect(pressed).toHaveAttribute("data-step", "1", { timeout: 4000 });
  await play.click();
  const at = await pressed.getAttribute("data-step");
  await page.waitForTimeout(2300);
  await expect(pressed).toHaveAttribute("data-step", at);
  await page.locator('.orch-step[data-step="7"]').click();
  await expect(page.locator('.orch-step[data-step="7"]')).toBeFocused();
  await page.locator(".orch-nav button").last().press("Enter");
  await expect(pressed).toHaveAttribute("data-step", "8");
  await expect(page.locator(".orch-nav button").last()).toBeFocused();
  // Every section becomes visible when it is reached.
  for (const s of await page.locator("#orch-main > .orch-section").all()) { await s.scrollIntoViewIfNeeded(); await expect(s).toHaveClass(/is-seen/); }
  await expect.poll(() => page.locator("#orch-main > .orch-section > *").evaluateAll((l) => l.filter((n) => getComputedStyle(n).opacity !== "1").length)).toBe(0);
  expect(errors).toEqual([]);
});

for (const width of [390, 1440]) test(`Run record ${width}: a link into the page stops with its title below the bar`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  for (const id of ["orch-qa-title", "orch-cards-title", "orch-reflect-title"]) {
    await page.goto("about:blank");
    await page.goto(`${PAGE}?lang=zh#${id}`);
    const gap = () => page.evaluate((x) => document.getElementById(x).getBoundingClientRect().top - document.querySelector(".orch-top").getBoundingClientRect().bottom, id);
    await expect.poll(gap).toBeGreaterThanOrEqual(0);
    await page.waitForTimeout(1200);
    expect(await gap()).toBeGreaterThanOrEqual(0);
    expect(await gap()).toBeLessThan(120);
  }
});

for (const lang of ["zh", "en"]) test(`Checking desk ${lang}: every result stays up long enough to be read`, async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${PAGE}?lang=${lang}&guide=0`);
  await expect(page.locator(".replay-again")).toBeVisible(); // it is built once the log has loaded
  // Time each result from the moment it is told to the moment the next scene speaks.
  const shown = await page.evaluate(() => new Promise((done) => {
    const box = document.querySelector(".replay"), more = box.querySelectorAll(".replay-say p")[1], line = more.previousSibling, out = [];
    let from = 0, text = "";
    new MutationObserver(() => {
      const now = performance.now();
      if (more.textContent && !text) { text = `${line.textContent} ${more.textContent}`; from = now; }
      else if (!more.textContent && text) { out.push({ text, s: (now - from) / 1000 }); text = ""; if (out.length === 4) done(out); }
    }).observe(box.querySelector(".replay-say"), { childList: true, characterData: true, subtree: true });
    box.querySelector(".replay-again").click(); // skip whatever was playing
    if (box.dataset.state === "rest") box.querySelector(".replay-again").click();
  }));
  // At most 9 Chinese characters or 3.6 English words a second.
  for (const { text, s } of shown) expect(s, text).toBeGreaterThanOrEqual(lang === "zh" ? text.length / 9 : text.split(/\s+/).length / 3.6);
});

for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test(`Homepage summary opens the human review · ${lang} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto("/?lang=" + lang);
    await page.locator(".hero-proof").click();
    const shortcut = page.locator(".orch-summary li:first-child .orch-review-link");
    await expect(shortcut).toBeInViewport({ ratio: 1 });
    await expect(shortcut).toContainText(lang === "zh" ? "為何排除另外 2 家" : "Why were two left out");
    await shortcut.press("Enter");
    await expect(page.locator(".replay")).toHaveAttribute("data-scene", "4");
    await expect(page.locator(".replay-tabs button").nth(3)).toBeFocused();
    await expect(page.locator(".replay")).toHaveAttribute("data-state", "rest", { timeout: 9000 });
    await expect(page.locator(".replay-tally b")).toHaveText("6");
    await expect(page.locator(".replay-firm.is-out")).toHaveCount(2);
    await expect(page.locator(".replay-say")).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
