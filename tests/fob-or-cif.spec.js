import { expect, test } from "@playwright/test";

const PAGE = "/prototype/trade-radar/fob-or-cif/";

for (const [width, lang] of [[1280, "zh"], [390, "en"], [320, "zh"]]) {
  test(`FOB or CIF: the freight line grows, the risk line stays, the sums and the text follow · ${width} ${lang}`, async ({ page, context, request }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${PAGE}?lang=${lang}`);
    const wide = (x) => page.locator(`.lane.${x} i`).evaluate((e) => e.getBoundingClientRect().width);
    const [pay, risk] = [await wide("pay"), await wide("risk")];
    expect(Math.abs(pay - risk)).toBeLessThan(1);
    await page.locator("[data-term=cif]").click();
    expect(await wide("pay")).toBeGreaterThan(pay * 1.5);
    expect(Math.abs((await wide("risk")) - risk)).toBeLessThan(1);
    await page.locator('[data-spot="1"]').click();
    await expect(page.locator(".spot strong")).toHaveClass("you");
    await page.locator('[data-spot="2"]').click();
    await expect(page.locator(".spot strong")).toHaveClass("client");
    await page.locator("[data-guess=client]").click();
    await expect(page.locator("#quiz .lesson")).toBeVisible();
    await expect(page.locator("#sums .end td").last()).toHaveText("US$340");
    await page.locator("#freight").fill("500");
    await expect(page.locator("#sums .end td").last()).toHaveText("US$300");
    await page.locator("#freight").fill("");
    await page.locator("#freight").press("Tab");
    await expect(page.locator("#freight")).toHaveValue("500");
    await page.locator("[data-friend=no]").click();
    await page.locator("#copySay").click();
    await page.locator("#product").fill("<b>mugs</b>");
    await page.locator("#copy").click();
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toContain("US$500");
    expect(text).not.toContain("3600");
    await expect(page.locator("#text b")).toHaveCount(0);
    for (const id of ["forwarder", "change", "damage", "container"]) {
      await page.locator(`[data-follow=${id}]`).click();
      expect((await request.get(await page.locator(".show").evaluate((a) => a.href))).ok(), id).toBe(true);
    }
    if (lang === "en") expect((await page.locator("main").innerText()).replace("中文", "")).not.toMatch(/[\u3400-\u9fff]/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator("#lang").click();
    await expect(page.locator("#freight")).toHaveValue("500");
    expect(errors).toEqual([]);
  });
}
