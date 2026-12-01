import { expect, test } from "@playwright/test";

// Every ROOMVERSE room link on the homepage carries the visitor's language, Room 04 included.
const rooms = ["/prototype/roomverse-3d/", "/prototype/roomverse-3d/bedroom/", "/prototype/roomverse-3d/kitchen/", "/prototype/roomverse-3d/cafe/"];

for (const lang of ["zh", "en"]) {
  test(`${lang}: the four ROOMVERSE room links on the homepage keep the language`, async ({ page }) => {
    await page.goto(`/?lang=${lang}#showcase`);
    const card = page.locator("#showcase article").first();
    for (const room of rooms) {
      const links = card.locator(`a[href^="${room}?"]`);
      await expect(links.first()).toHaveAttribute("href", `${room}?from=home&lang=${lang}`);
    }
  });
}
