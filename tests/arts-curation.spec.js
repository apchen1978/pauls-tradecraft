import { expect, test } from "@playwright/test";

// The featured soundtrack and the art short must lead to the same replacement film.
for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Violet Ferry replacement: featured Series Night ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/music-lounge/?lang=${lang}`);
      const featured = page.locator("#featured-list #series-night");
      await expect(featured.locator("h3")).toHaveText(lang === "zh" ? "追劇夜" : "Series Night");
      await expect(featured.getByRole("link", { name: lang === "zh" ? "看影片 ↗" : "Watch film ↗" })).toHaveAttribute("href", "https://youtu.be/nRkOG8jQypA");
      await expect(featured.locator(".play-button")).toBeVisible();
      await expect(featured.getByRole("link", { name: lang === "zh" ? "進房間 ↗" : "Enter room ↗" })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }
}

const roomLinks = ["/prototype/roomverse-3d/?", "/prototype/roomverse-3d/bedroom/?", "/prototype/roomverse-3d/kitchen/?", "/prototype/roomverse-3d/cafe/?", "/prototype/roomverse-3d/helsinki/?"];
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
      await expect(roomGallery.locator("img")).toHaveCount(5);
      await expect(page.locator("#animated-stories")).toHaveCount(0);
      for (const [i, href] of roomLinks.entries()) {
        const link = roomGallery.locator(".room-entry-pill").nth(i);
        await expect(link).toHaveAttribute("href", new RegExp(href.replace("?", "\\?") + ".*lang=" + lang));
      }
      const roomFilmIds = ["mLVw8rXFeKE", "7wYYni7NzOo", "6fDyvGcvYfc", "9Q8NnHqQ3Dg"];
      const roomFilmLinks = roomGallery.locator(".room-film-link");
      await expect(roomFilmLinks).toHaveCount(4);
      for (const [i, id] of roomFilmIds.entries()) {
        const roomCard = roomGallery.locator("li").nth(i);
        const filmLink = roomCard.locator(".room-film-link");
        await expect(filmLink).toHaveAttribute("href", "https://youtu.be/" + id);
        await expect(filmLink).toHaveAttribute("target", "_blank");
        await expect(filmLink).toHaveAttribute("rel", "noopener noreferrer");
        await expect(filmLink).toContainText(lang === "zh" ? "分鐘" : "min");
        await expect(filmLink).toBeVisible();
      }
      await expect(roomGallery.locator("li").nth(4).locator(".room-film-link")).toHaveCount(0);
      const film = page.locator("#showcase-short-film");
      await expect(film.locator("li")).toHaveCount(5);
      await expect(film.locator("#leave-the-light-on, #the-tabernacle, #first-train-after-rain, #violet-ferry, #before-city-wakes")).toHaveCount(5);
      await expect(film.locator("#violet-ferry a")).toHaveAttribute("href", "https://youtu.be/nRkOG8jQypA");
      await expect(film.locator("#before-city-wakes a")).toHaveAttribute("href", "https://youtu.be/hyW98fGWmpQ");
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

for (const [lang, width] of [["zh", 390], ["en", 1440]]) {
  test("Huangpu at Dusk returns to the alternate take without autoplay " + lang, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const take = "bund-swing-no-trumpet";
    const painting = "room04-shanghai-river-evening";
    await page.goto("/gallery/?lang=" + lang + "#" + painting);
    await page.locator("#viewer-track").click();
    const row = page.locator("#" + take);
    await expect(row).toBeInViewport();
    await expect(page.locator('[aria-pressed="true"].play-button')).toHaveCount(0);
    await row.locator(".play-button").click();
    await expect(page.locator("#player-status")).toHaveText(lang === "zh" ? "播放中" : "Playing", { timeout: 20000 });
    await expect(page.locator(".play-button[aria-pressed=true]")).toHaveCount(1);
    await page.locator("#player-stop").click();
    await expect(row.locator(".play-button")).toHaveAttribute("aria-pressed", "false");
    await row.locator("a.painting-link").click();
    await expect(page.locator("#viewer-title")).toHaveText(lang === "zh" ? "黃浦江傍晚" : "Huangpu at Dusk");
    await expect(page.locator("#viewer-track")).toHaveAttribute("href", "/music-lounge/?lang=" + lang + "#" + take);
  });
}

test("Room 04 from the arts directory shows three tips and keeps the extra looks available", async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?lang=zh&view=arts");
  await page.locator(".lc-cities button").nth(3).click();
  const entry = page.locator(".lc-gold");
  expect((await entry.textContent()).replace(/\u200b/g,"").trim()).toBe("從 Room 04 上海·慢板開始");
  await expect(entry).toHaveAttribute("href", /\/cafe\/\?.*lang=zh/);
  await page.goto(await entry.getAttribute("href"));
  await expect(page.locator("#roomGuide")).toBeHidden();
  await page.locator("#enter").click();
  await expect(page.locator("#roomGuide")).toBeVisible();
  await expect(page.locator("#guideTips li")).toHaveCount(3);
  await expect(page.locator("#swapsTitle")).toBeVisible({ timeout: 120000 });
  await page.locator("#swapsTitle").click();
  await expect(page.locator("#swapGroups > .swap-group:visible")).toHaveCount(5);
  const extra = page.locator(".swaps-more");
  await expect(extra.locator(".swap-group:visible")).toHaveCount(0);
  await extra.locator("summary").click();
  await expect(extra.locator(".swap-group:visible")).toHaveCount(12);
  await expect(extra.locator('[data-group="lounge"]').first()).toBeVisible();
  await extra.locator("summary").click();
  await expect(extra.locator(".swap-group:visible")).toHaveCount(0);
});
