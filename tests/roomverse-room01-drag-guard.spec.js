import { expect, test } from "@playwright/test";

const PAGE = "/prototype/roomverse-3d/";
for (const lang of ["zh", "en"]) {
  test(`Room 01 ${lang} navigation links cannot start native drag ghosts`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(PAGE + "?lang=" + lang);
    await page.evaluate(() => {
      window.roomDragStarts = [];
      document.addEventListener("dragstart", event => window.roomDragStarts.push(event.target.id));
    });
    for (const id of ["roomFilm", "roomPainting", "home"]) {
      const link = page.locator("#" + id);
      await expect(link).toBeVisible();
      expect(await link.evaluate(el => el.draggable)).toBe(false);
      await link.scrollIntoViewIfNeeded();
      const box = await link.boundingBox();
      const x = box.x + box.width / 2, y = box.y + box.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x, y + Math.max(75, box.height), { steps: 8 });
      await page.mouse.up();
      expect(await page.evaluate(() => window.roomDragStarts)).toEqual([]);
      expect(await page.evaluate(() => window.getSelection().toString())).toBe("");
      await expect(page).toHaveURL(new RegExp("lang=" + lang));
    }
    const film = page.locator("#roomFilm");
    const href = await film.getAttribute("href");
    expect(href).toBe("https://youtu.be/mLVw8rXFeKE");
    await page.route(href, route => route.fulfill({ body: "video link reached" }));
    await film.click();
    await expect(page).toHaveURL(href);
  });
}
