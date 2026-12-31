import { expect, test } from "@playwright/test";
import { PIECES } from "../public/gallery/pieces.js";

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
      if (number === "01") {
        await expect(page.locator("#room-film")).toBeVisible();
        await expect(page.locator("#room-film")).toHaveAttribute("href", "https://youtu.be/mLVw8rXFeKE");
      }
      if (number === "03") {
        await expect(page.locator("#room-film")).toBeVisible();
        await expect(page.locator("#room-film")).toHaveAttribute("href", "https://youtu.be/6fDyvGcvYfc");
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

test("the index keeps the section across languages and a rail can be browsed without swiping", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/gallery/?lang=zh");
  const menu = page.locator("#directory summary");
  await menu.press("Enter");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await menu.press("Enter");
  await page.locator('#index-links a[href="#record-sleeves"]').press("Enter");
  await expect(page.locator("#index-links")).toBeHidden();
  await expect(page.locator("#sound-title")).toBeInViewport();
  const rail = page.locator("#sleeves + .rail-controls");
  const sleeves = PIECES.filter(piece => piece.id.startsWith("sleeve-")).length;
  await expect(page.locator("#sleeves article")).toHaveCount(sleeves);
  await rail.locator("button").last().click();
  await expect(rail.locator("span")).toHaveText(`2 / ${sleeves}`);
  await page.locator("#sleeves article").nth(1).locator("button").click();
  const position = page.locator("#catalog-position");
  await expect(position).toHaveText(/全館 \d+ \/ \d+/);
  const current = await position.textContent();
  await page.locator("#next").click();
  await expect(position).not.toHaveText(current);
  await page.keyboard.press("Escape");
  await expect(rail.locator("span")).toHaveText(`2 / ${sleeves}`);
  await menu.click();
  await page.locator('#index-links a[href="#lyrics-covers"]').click();
  await page.locator('.languages a[lang="en"]').click();
  await expect(page).toHaveURL(/lang=en#lyrics-covers$/);
  await expect(page.locator("#lyrics-title")).toBeInViewport();
});

test("a queued viewer close does not steal focus from the exhibition index", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/gallery/?lang=en#record-sleeves");
  await page.locator("#sleeves article").first().locator("button").press("Enter");
  await page.locator("#viewer").evaluate(dialog => new Promise(resolve => {
    dialog.addEventListener("close", () => resolve(), { once: true });
    dialog.close();
    document.querySelector("#directory summary").focus();
  }));
  await expect(page.locator("#directory summary")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#index-links")).toBeVisible();
});

test("night lighting works when storage is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
  });
  await page.goto("/gallery/?lang=zh");
  await page.locator("#night").click();
  await expect(page.locator("html")).toHaveClass(/night/);
  await expect(page.locator("#journey a")).toHaveCount(4);
});
