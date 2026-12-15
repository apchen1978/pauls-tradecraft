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
    expect(new Set(destinations).size).toBe(destinations.length);
    expect(destinations).toEqual(expect.arrayContaining([
      "#top", "#selected-works", "#showcase", "#works", "#ai-lab", "#garage",
      "#gaming-world", "#everyday-workshop", "#capabilities", "#trade-notes", "#about", "#contact",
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
    await menu.getByRole("link", { name: "About", exact: true }).press("Enter");
    await expect(menu).toBeHidden();
    await expect(page.locator("#about")).toBeInViewport();
  });
}

test("contact moves between menu and toolbar without a second link", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?lang=en");
  const contact = page.locator('header a[href="#contact"]');
  await expect(contact).toHaveCount(1);
  await expect(contact).toBeHidden();
  await page.locator("header button[aria-expanded]").click();
  await expect(contact).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(contact).toHaveCount(1);
  await expect(contact).toHaveClass(/portfolio-contact/);
  await page.keyboard.press("Escape");
  await expect(contact).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(contact).toBeHidden();
});
