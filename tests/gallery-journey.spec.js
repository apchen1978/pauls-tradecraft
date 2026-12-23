import { expect, test } from "@playwright/test";

const stops = [
  ["alishan-tea-table", "window-afternoon", "", "01"],
  ["bay-area-cable-car", "bay-area-afternoon", "kitchen/", "03"],
  ["shanghai-slowly", "adagio", "cafe/", "04"],
  ["brooklyn-blue-hour", "brooklyn-windowsill", "bedroom/", "02"],
];

for (const [width, lang] of [[390, "zh"], [1440, "en"]]) {
  test(`Gallery lighting and four scenes at ${width}px ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    await page.goto("/gallery/?lang=" + lang);
    const night = page.locator("#night");
    await expect(night).toHaveAttribute("aria-pressed", "false");
    await night.click();
    await page.reload();
    await expect(night).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveClass(/night/);
    const links = page.locator("#journey a");
    await expect(links).toHaveCount(stops.length);
    for (const [index, [slug, track, room, number]] of stops.entries()) {
      const link = links.nth(index);
      await link.click();
      await expect(link).toHaveAttribute("aria-current", "location");
      await expect(page.locator("#shanghai-slowly")).toHaveAttribute("data-exhibit", slug);
      await expect(page.locator("#exhibit-room-number")).toHaveText("ROOM " + number);
      await expect(page.locator("#shanghai-track")).toHaveAttribute("href", `/music-lounge/?lang=${lang}#${track}`);
      await expect(page.locator("#shanghai-room")).toHaveAttribute("href", new RegExp(`^/prototype/roomverse-3d/${room}\\?lang=${lang}(&|$)`));
      if (number === "03") {
        await expect(page.locator("#room-film")).toBeVisible();
        await expect(page.locator("#room-film")).toHaveAttribute("href", "https://youtu.be/-y2LkT6mdGY");
      }
      const study = page.locator("#study-link");
      if (number === "02") {
        await expect(study).toBeHidden();
        expect(await study.getAttribute("href")).toBeNull();
      } else {
        await expect(study).toBeVisible();
        await expect(study).toHaveAttribute("href", `https://apchen1978.github.io/well-said/codex/#gallery/${slug}/${lang}`);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    const other = lang === "en" ? "zh" : "en";
    await page.locator(`.languages a[href*="lang=${other}"]`).click();
    await expect(page.locator("#journey a[aria-current]")).toHaveAttribute("href", "#brooklyn-blue-hour");
    await expect(night).toHaveAttribute("aria-pressed", "true");
    await page.locator("#leave-exhibit").click();
    await expect(page.locator("#shanghai-slowly")).toBeHidden();
    await night.click();
    await page.reload();
    await expect(night).toHaveAttribute("aria-pressed", "false");
    await page.goto("/gallery/?lang=" + lang + "#shanghai-slowly");
    await page.reload();
    await expect(page.locator("#journey-title")).toBeInViewport();
    await expect(page.locator("#shanghai-art")).toBeInViewport();
  });
}

test("night lighting works when storage is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  });
  await page.goto("/gallery/?lang=zh");
  await page.locator("#night").click();
  await expect(page.locator("html")).toHaveClass(/night/);
  await expect(page.locator("#journey a")).toHaveCount(4);
});
