import { expect, test } from "@playwright/test";
import { fullDesk } from "./radar-full-desk.js";

test.use(fullDesk);

const PAGE = "/prototype/trade-radar/walk/";
const walk = async (page, picks) => { for (const x of picks) { await page.locator(`[data-pick=${x}]`).click(); await page.locator("[data-next]").click(); } };

for (const [width, lang] of [[1280, "zh"], [390, "en"], [320, "zh"]]) {
  test(`eight steps: the shape grows, going back forgets, the profile and the bag follow · ${width} ${lang}`, async ({ page, request }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${PAGE}?lang=${lang}`);
    await expect(page.locator(".board .none")).toHaveCount(6);
    await page.locator("[data-pick=ready]").click();
    await expect(page.locator(".board .none")).toHaveCount(4);
    await page.locator("[data-next]").click();
    await walk(page, ["label", "who", "before", "promise"]);
    await page.locator('.steps [data-go="4"]').click();
    await page.locator("[data-pick=check]").click();
    await expect(page.locator('.steps [data-go="6"]')).toBeDisabled();
    await page.locator("[data-next]").click();
    await walk(page, ["fewer", "deposit"]);
    await expect(page.locator(".verdict")).toHaveClass(/go/);
    await expect(page.locator(".causes")).toHaveCount(0);
    await expect(page.locator(".bag li")).toHaveCount(6);
    await expect(page.locator(".three .hex")).toHaveCount(3);
    if (lang === "en") expect((await page.locator("main").innerText()).replace("中文", "")).not.toMatch(/[\u3400-\u9fff]/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const href of await page.locator("main a[href]").evaluateAll((l) => [...new Set(l.map((x) => x.href))])) expect((await request.get(href)).ok(), href).toBe(true);
    await page.locator("[data-restart]").click();
    await walk(page, ["later", "importer", "skip", "boast", "promise", "yes", "open"]);
    await expect(page.locator(".verdict")).toHaveClass(/hold/);
    await expect(page.locator(".causes li")).toHaveCount(5);
    await expect(page.locator(".bag .miss")).toHaveCount(1);
    await page.locator(".yours a").last().click();
    await expect(page.locator("[data-follow=profile]")).toHaveAttribute("aria-pressed", "true");
    expect(errors).toEqual([]);
  });
}

test("the curtain desk on the radar opens the walk", async ({ page }) => {
  await page.goto("/prototype/trade-radar/?guide=0&lang=zh");
  await page.locator('[data-market="1"]').click();
  await page.locator(".walk-door").click();
  await expect(page.locator(".steps li")).toHaveCount(8);
});

for (const [buyer, name, good] of [["us", "Ray Coleman", ["ready", "label", "who", "before", "check", "page", "split"]], ["jp", "佐藤 遥", ["mix", "shop", "one", "help", "check", "before", "split"]]]) {
  test(`${buyer}: another buyer, another trouble, from the radar to the profile`, async ({ page, request }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [width, lang] of [[1280, "zh"], [390, "en"], [320, "zh"]]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`${PAGE}?buyer=${buyer}&lang=${lang}`);
      await walk(page, good);
      await expect(page.locator(".card .verdict")).toHaveClass(/go/);
      await expect(page.locator(".card h2")).toHaveText(lang === "zh" ? name : { us: "Ray Coleman", jp: "Haruka Sato" }[buyer]);
      await expect(page.locator(".three .hex")).toHaveCount(3);
      if (lang === "en") expect((await page.locator("main").innerText()).replace("中文", "")).not.toMatch(/[\u3400-\u9fff]/);
      if (buyer === "jp") expect(await page.locator("main").innerText()).not.toMatch(lang === "zh" ? /他/ : /\b(he|his|him)\b/i);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    for (const href of await page.locator("main a[href]").evaluateAll((l) => [...new Set(l.map((x) => x.href))])) expect((await request.get(href)).ok(), href).toBe(true);
    // Changing the buyer starts again and never mixes two people.
    await page.locator("[data-buyer=de]").click();
    await expect(page.locator(".board .none")).toHaveCount(6);
    await expect(page).toHaveURL(/buyer=de/);
    await page.goto("/prototype/trade-radar/?guide=0&lang=zh");
    await page.locator(`[data-market="${{ us: 2, jp: 4 }[buyer]}"]`).click();
    await expect(page.locator(".walk-door")).toHaveAttribute("href", new RegExp(`buyer=${buyer}`));
    expect(errors).toEqual([]);
  });
}
