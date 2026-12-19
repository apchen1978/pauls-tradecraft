import { expect, test } from "@playwright/test";

for (const width of [390, 1280]) {
  test(`portfolio navigation at ${width}px keeps every destination reachable once`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/?lang=zh");
    const header = page.locator("header");
    const trigger = header.locator("button[aria-expanded]");
    const menu = header.locator("#portfolio-destinations");
    await expect(trigger).toHaveAccessibleName(width < 1280 ? "開啟選單" : "更多");
    await expect(menu).toBeHidden();
    await trigger.press("Enter");
    await expect(menu).toBeVisible();
    const destinations = await header.locator("a:visible").evaluateAll((links) =>
      links.map((link) => link.getAttribute("href"))
    );
    expect(destinations).not.toContain("#garage-branch-light-tech");
    expect(new Set(destinations).size).toBe(destinations.length);
    expect(destinations).toEqual(expect.arrayContaining([
      "#top", "#selected-works", "#showcase", "#works", "#ai-lab", "#garage",
      "#everyday-workshop", "#capabilities", "#trade-notes", "#about",
    ]));

    await page.keyboard.press("Tab");
    await expect(menu.locator("a:visible").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(menu).toBeHidden();

    await trigger.click();
    await header.getByRole("button", { name: "切換語言" }).click();
    await expect(menu).toBeHidden();
    await expect(trigger).toHaveAccessibleName(width < 1280 ? "Open menu" : "More");
    await trigger.click();
    const about = header.locator(".portfolio-links").getByRole("link", { name: "About", exact: true });
    const aboutInMenu = menu.getByRole("link", { name: "About", exact: true });
    await (width < 1280 ? aboutInMenu : about).press("Enter");
    await expect(menu).toBeHidden();
    await expect(page.locator("#about")).toBeInViewport();
  });
}

test("the header has no contact link; language stays a single zh/en control", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?lang=en");
  await expect(page.locator('header a[href="#contact"]')).toHaveCount(0);
  const lang = page.locator("header .portfolio-lang");
  await expect(lang).toBeVisible();
  await expect(lang).toContainText("中");
  await expect(lang).toContainText("EN");
  await expect(lang.locator(".is-current")).toHaveText("EN");
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(lang.locator(".is-current")).toHaveText("EN");
  await lang.click();
  await expect(lang.locator(".is-current")).toHaveText("中");
});
