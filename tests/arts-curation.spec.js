import { expect, test } from "@playwright/test";

const roomLinks = ["/prototype/roomverse-3d/?", "/prototype/roomverse-3d/bedroom/?", "/prototype/roomverse-3d/kitchen/?", "/prototype/roomverse-3d/cafe/?"];
for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`curated arts directory and lab stories ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/?lang=${lang}`);
      await page.locator("header button[aria-expanded]").click();
      await page.locator(`#portfolio-destinations a[href="/?lang=${lang}&view=arts"]`).click();
      const directory = page.locator("#showcase nav");
      await expect(directory).toBeVisible();
      await expect(directory.locator("a")).toHaveCount(4);
      const roomGallery = page.locator("#immersive-teaser");
      await expect(roomGallery).toHaveCount(1);
      await expect(roomGallery.locator("img")).toHaveCount(4);
      await expect(page.locator("#animated-stories")).toHaveCount(0);
      for (const [i, href] of roomLinks.entries()) {
        const link = roomGallery.locator(".room-entry-pill").nth(i);
        await expect(link).toHaveAttribute("href", new RegExp(href.replace("?", "\\?") + ".*lang=" + lang));
      }
      const film = page.locator("#showcase-short-film");
      await expect(film.locator("li")).toHaveCount(2);
      await expect(film.locator("#leave-the-light-on, #first-train-after-rain")).toHaveCount(2);
      await expect(film.locator("#after-the-last-train, #one-beat-behind")).toHaveCount(0);
      await expect(page.locator('a[href*="YOCgv1o3kgk"], a[href*="cCfVdo6T0ww"]')).toHaveCount(0);
      for (const id of ["immersive-teaser", "showcase-short-film", "showcase-gallery", "showcase-music"]) {
        await directory.locator(`a[href="#${id}"]`).click();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        const target = page.locator(`#${id}`);
        await expect(target).toBeVisible();
        await expect(target).toBeInViewport();
      }
      await expect(page.locator('#showcase-gallery a[href^="/gallery/"]').first()).toHaveAttribute("href", `/gallery/?lang=${lang}`);
      await expect(page.locator('#showcase-music a[href^="/music-lounge/"]').first()).toHaveAttribute("href", `/music-lounge/?lang=${lang}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.goto(`/?lang=${lang}&view=lab`);
      await expect(page.locator("#animated-stories article")).toHaveCount(5);
      await expect(page.locator("#showcase")).toHaveCount(0);
      await expect(page.locator('#animated-stories a[href^="/prototype/collab-story/"]').first()).toHaveAttribute("href", `/prototype/collab-story/?from=home&lang=${lang}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
  test(`legacy arts and animation bookmarks ${lang}`, async ({ page }) => {
    for (const hash of ["#immersive-teaser", "#showcase-gallery", "#showcase-music", "#showcase-short-film"]) {
      await page.goto(`/?lang=${lang}${hash}`);
      await expect(page.locator(hash)).toBeVisible();
      await expect(page.locator(hash)).toBeInViewport();
    }
    for (const query of [`?lang=${lang}`, `?lang=${lang}&view=arts`]) {
      await page.goto(`/${query}#animated-stories`);
      await expect(page.locator("#animated-stories")).toBeVisible();
      await expect(page.locator("#animated-stories")).toBeInViewport();
      await expect(page.locator("#showcase")).toHaveCount(0);
    }
  });
}

for (const lang of ["zh", "en"]) {
  test(`desktop arts directory and history settle on the last selection ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`/?lang=${lang}&view=arts`);
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);

    async function landed(id) {
      await expect(page).toHaveURL(new RegExp("#" + id + "$"));
      const target = page.locator("#" + id);
      await expect(target).toBeInViewport();
      // A native jump may show the right section for just one frame.
      await expect.poll(() => target.evaluate(async element => {
        const start = window.scrollY;
        for (let frame = 0; frame < 3; frame++) {
          await new Promise(requestAnimationFrame);
          if (window.scrollY !== start) return false;
        }
        const box = element.getBoundingClientRect();
        return box.bottom > document.querySelector("header").getBoundingClientRect().bottom && box.top < innerHeight;
      })).toBe(true);
    }

    for (const id of ["showcase-music", "showcase-short-film"]) {
      await page.locator(`#showcase nav a[href="#${id}"]`).click();
      await landed(id);
    }
    await page.goBack();
    await landed("showcase-music");
    await page.goForward();
    await landed("showcase-short-film");
  });
}
