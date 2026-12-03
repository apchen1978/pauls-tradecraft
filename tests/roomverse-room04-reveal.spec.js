import { expect, test } from "@playwright/test";

test("Room 04 keeps the cover over unfinished textures", async ({ page }) => {
  let releaseFloor;
  const floorHeld = new Promise((resolve) => { releaseFloor = resolve; });
  await page.route("**/room04-floor-herringbone.webp", async (route) => {
    await floorHeld;
    await route.continue();
  });

  await page.goto("/prototype/roomverse-3d/cafe/");
  await page.locator("#enter").click();
  await expect(page.locator("#poster")).toBeVisible();
  await expect(page.locator("#status")).toContainText("房間準備中");
  await page.waitForTimeout(500);
  await expect(page.locator("#poster")).toBeVisible();

  releaseFloor();
  await expect(page.locator("#poster")).toBeHidden({ timeout: 15000 });
  await expect(page.locator("#stage canvas")).toBeVisible();
});
