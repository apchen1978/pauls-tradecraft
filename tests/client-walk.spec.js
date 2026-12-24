import { expect, test } from "@playwright/test";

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
