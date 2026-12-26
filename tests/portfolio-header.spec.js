import { expect, test } from "@playwright/test";
import { PIECES } from "../public/gallery/pieces.js";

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
      "#top", "/prototype/trade-radar/?lang=zh", "#selected-works", "#about", "#explore-work",
      "/?lang=zh&view=business", "/?lang=zh&view=lab", "/?lang=zh&view=arts", "/?lang=zh&view=more",
      "/?lang=zh&view=more#garage-branch-light-tech",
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

test("the menu contains the contact link; language stays a single zh/en control", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?lang=en");
  await expect(page.locator('#portfolio-destinations a[href="#contact"]')).toHaveText("Contact Paul");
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

for (const width of [390, 1440]) {
  for (const [lang, label] of [["zh", "藝文典藏"], ["en", "Arts collection"]]) {
    test(`arts collection is reachable from the collapsed menu at ${width}px (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?lang=${lang}`);
      const trigger = page.locator("header button[aria-expanded]");
      await trigger.click();
      const link = page.locator(`#portfolio-destinations a[href="/?lang=${lang}&view=arts"]`);
      await expect(link).toHaveCount(1);
      expect((await link.innerText()).replace(/\u200b/g, "")).toBe(label);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", `/?lang=${lang}&view=arts`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`lang=${lang}&view=arts`));
      const heading = page.locator("#top h1");
      await expect(heading).toBeVisible();
      expect((await heading.innerText()).replace(/\u200b/g, "")).toBe(label);
      await expect(page.locator("#showcase")).toBeAttached();
      await expect(page.locator("#portfolio-destinations")).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
}


for (const width of [390, 1440]) {
  for (const [lang, label] of [["zh", "互動遊樂場"], ["en", "Interactive Playground"]]) {
    test(`playground jumps directly to light-tech toys (${lang}, ${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/?lang=${lang}`);
      const trigger = page.locator("header button[aria-expanded]");
      const menu = page.locator("#portfolio-destinations");
      const href = `/?lang=${lang}&view=more#garage-branch-light-tech`;
      const explore = page.locator("#explore-work");
      await expect(explore.locator(`a[href="${href}"]`)).toContainText("MG");
      const more = explore.locator(`a[href="/?lang=${lang}&view=more"]`);
      await expect(more).toContainText(lang === "en" ? "How many days are left?" : "還夠用幾天？");
      await expect(more).not.toContainText("MG");
      await trigger.click();
      const link = menu.locator(`a[href="${href}"]`);
      await expect(link).toHaveCount(1);
      expect((await link.innerText()).replace(/\u200b/g, "")).toBe(label);
      await expect(link).toBeInViewport();
      if (width===1440) await link.press("Enter");
      else await link.click();
      await expect(page).toHaveURL(new RegExp(`lang=${lang}&view=more#garage-branch-light-tech$`));
      await expect(menu).toBeHidden();
      const section = page.locator("#garage-branch-light-tech");
      await expect(section.getByRole("heading", { level: 3 })).toBeInViewport();
      await expect(section.locator("article").first()).toHaveAttribute("id", "garage-mg-mini-demo");
      await expect(section.locator("#mg-spotlight")).toBeInViewport();
      await expect(page.locator('main a[href*="/mg-mini-demo/"]:visible')).toHaveCount(1);
      await expect(section.locator('a[href*="wordforge.html"]')).toBeAttached();
      await expect(section.locator('a[href*="jumpverse.html"]')).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.goBack();
      await expect(page.locator(".hero-start")).toBeVisible();
    });
  }
}

for (const width of [390, 1440]) {
  for (const lang of ["zh", "en"]) {
    test(`business cover gallery is accessible at ${width}px (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?lang=${lang}&view=arts#showcase-gallery`);
      const count = String(PIECES.length);
      await expect(page.locator("#showcase-gallery")).toContainText(count);
      await expect(page.locator("#showcase-collection > div:first-child > span")).toContainText(count);
      await page.goto(`/gallery/?lang=${lang}#business-covers`);
      await expect(page.locator("#subtitle")).toContainText(count);
      const buttons = page.locator("#business-cover-wall button");
      await expect(buttons).toHaveCount(4);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      for (let i = 0; i < 4; i++) {
        await buttons.nth(i).click();
        await expect(page.locator("#viewer")).toBeVisible();
        await expect.poll(() => page.locator("#viewer-image").evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
        await page.keyboard.press("Escape");
        await expect(page.locator("#viewer")).not.toBeVisible();
      }
      await expect(page.locator("#business-cover-link")).toHaveAttribute("href", `/?lang=${lang}&view=business#one-deal`);
    });
  }
}


for (const width of [390, 1440]) {
  for (const lang of ["zh", "en"]) {
    test(`collection headings stay compact and reachable (${lang}, ${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const view of ["business", "lab", "english", "arts", "more"]) {
        await page.goto(`/?lang=${lang}&view=${view}`);
        const top = page.locator("[data-collection-header]");
        await expect(top).toBeVisible();
        await expect(top.getByRole("heading", { level: 1 })).toBeVisible();
        const back = top.getByRole("link");
        await expect(back).toHaveAttribute("href", `/?lang=${lang}#explore-work`);
        const size = await top.boundingBox();
        expect(size.height).toBeLessThanOrEqual(88);
        expect((await back.boundingBox()).height).toBeGreaterThanOrEqual(44);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
      await page.goto(`/?lang=${lang}`);
      await expect(page.locator("[data-collection-header]")).toHaveCount(0);
    });
  }
}
