import { expect, test } from "@playwright/test";

const decisions = [
  ["commercial-decision-desk", "decision", "商務決策工作台", "Commercial Decision Desk"],
  ["trade-profit-navigator-demo", "navigator", "貿易利潤導航", "Trade Profit Navigator"],
  ["supplier-scorecard", "supplier", "供應商評級台", "Supplier Scorecard"],
  ["commercial-pack", "handover", "商務交付包", "Commercial Pack"],
];

async function checkWidth(page, width) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
}

async function checkTarget(link) {
  await expect(link).toBeVisible();
  const box = await link.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
}

async function menuJump(page, hash) {
  const desktopAbout = hash === "about" && page.viewportSize().width >= 1280;
  if (!desktopAbout) await page.locator("header button[aria-expanded]").click();
  const links = desktopAbout ? "header .portfolio-links" : "#portfolio-destinations";
  const link = page.locator(`${links} a[href="#${hash}"]`);
  await checkTarget(link);
  await link.click();
  await expect(page).toHaveURL(new RegExp("#" + hash + "$"));
  await expect(page.locator("#" + hash)).toBeInViewport();
}

async function checkArts(page, lang, mobile, width) {
  await page.locator(`#explore-work a[href="/?lang=${lang}&view=arts"]`).click();
  const start = page.locator('#showcase nav a[href="#immersive-teaser"]');
  await checkTarget(start);
  await start.click();
  await expect(page.locator("#immersive-teaser")).toBeInViewport();
  const first = page.locator("#showcase-roomverse-3d img");
  await first.scrollIntoViewIfNeeded();
  await first.evaluate(img => img.decode());
  expect(await first.evaluate(img => img.naturalWidth)).toBeGreaterThan(1);
  if (mobile) {
    const street = page.locator("#showcase-trade-street img");
    await expect(street).toHaveAttribute("src", /^data:image\/gif/);
    await page.locator("#showcase details:has(#showcase-trade-street) > summary").click();
    await street.scrollIntoViewIfNeeded();
    await expect(street).toBeInViewport();
    await expect(street).toHaveAttribute("src", /showcase-trade-street-cover\.webp/);
    await street.evaluate(img => img.decode());
    expect(await street.evaluate(img => img.naturalWidth)).toBeGreaterThan(1);
  }
  await checkWidth(page, width);
}

for (const lang of ["zh", "en"]) {
  for (const [width, height] of [[390, 844], [360, 740], [1440, 1000]]) {
    const mobile = width < 700;
    const title = mobile
      ? `mobile ${width}x${height} ${lang}: no hero portrait request and colorful work arrives sooner`
      : `desktop 1440 ${lang}: the harbor opens the page and the portrait appears in About`;
    test(title, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(() => {
        window.__firstScreenPerf = { lcp: null, cls: 0 };
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) window.__firstScreenPerf.lcp = entry.startTime;
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver(list => {
          for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__firstScreenPerf.cls += entry.value;
        }).observe({ type: "layout-shift", buffered: true });
      });
      const requests = [];
      page.on("request", r => {
        if (r.resourceType() === "image") requests.push(new URL(r.url()).pathname);
      });
      await page.goto(`/?lang=${lang}`, { waitUntil: "networkidle" });
      await expect(page.locator("section#top h1")).toBeVisible();
      const harbor = page.locator("#top picture img");
      await harbor.evaluate(img => img.decode());
      const asset = "/images/hero-starport" + (mobile ? "-mobile" : "") + ".webp";
      expect(await harbor.evaluate(img => new URL(img.currentSrc).pathname)).toBe(asset);
      expect(requests.filter(path => path.includes("/hero-starport"))).toEqual([asset]);
      expect(requests.some(path => /paul-art|showcase-trade-street-cover/.test(path))).toBe(false);
      const radar = page.locator("#business-stories > #trade-radar img");
      await radar.evaluate(img => img.decode());
      const metrics = await page.evaluate(() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect().toJSON();
        const images = performance.getEntriesByType("resource")
          .filter(entry => /\.(webp|png|jpe?g)(\?|$)/i.test(entry.name))
          .map(entry => ({ path: new URL(entry.name).pathname, bytes: entry.encodedBodySize }));
        return { hero: rect("section#top"), stories: rect("#business-stories"),
          radar: rect("#business-stories > #trade-radar img"), images, perf: window.__firstScreenPerf,
          scrollWidth: document.documentElement.scrollWidth, viewport: [innerWidth, innerHeight] };
      });
      await testInfo.attach("first-screen", { body: await page.screenshot(), contentType: "image/png" });
      console.log("FIRST_SCREEN", JSON.stringify({ ...metrics, requests }));
      await checkWidth(page, width);
      expect(metrics.stories.top).toBeGreaterThanOrEqual(metrics.hero.bottom);
      if (mobile) {
        expect(metrics.radar.height).toBeGreaterThanOrEqual(120);
        expect(metrics.radar.top).toBeGreaterThanOrEqual(0);
        expect(metrics.radar.bottom).toBeLessThanOrEqual(height);
      } else {
        expect(metrics.hero.top).toBeLessThan(120);
        expect(metrics.scrollWidth).toBe(width);
      }

      const zh = lang === "zh";
      const start = page.locator("#top .hero-start");
      const proof = page.locator("#top .hero-proof");
      await checkTarget(start);
      await checkTarget(proof);
      await expect(start).toHaveText(zh ? "試用 TradeRadar" : "Try TradeRadar");
      await expect(start).toHaveAttribute("href", `/prototype/trade-radar/?lang=${lang}`);
      await expect(proof).toHaveText(zh ? "AI 查核實錄：為何 8 家留 6 家？" : "AI review: Why 6 of 8?");
      await expect(proof).toHaveAttribute("href", `/ai-lab/orchestration/?lang=${lang}#orch-summary-title`);

      const rows = page.locator("#four-decisions ol a");
      await expect(rows).toHaveCount(4);
      // Scrolling the first thumbnail into view can promote its neighbours to eager.
      expect(await rows.locator("img").evaluateAll(images => images.map(img => img.loading))).toEqual(["lazy", "lazy", "lazy", "lazy"]);
      await menuJump(page, "about");
      const portrait = page.locator('#about img[alt="Paul"]');
      await expect(portrait).toBeVisible();
      await portrait.evaluate(img => img.decode());
      expect(await portrait.evaluate(img => new URL(img.currentSrc).pathname)).toBe(mobile ? "/images/paul-art-800.webp" : "/images/paul-art.webp");
      if (!mobile) {
        await expect.poll(() => page.locator("#about").evaluate(el => Math.round(el.getBoundingClientRect().top))).toBe(88);
      }
      await menuJump(page, "contact");
      await checkWidth(page, width);
      for (const [i, [slug, thumb, nameZh, nameEn]] of decisions.entries()) {
        const row = rows.nth(i);
        await expect(row).toHaveAttribute("href", new RegExp("/" + slug + "/"));
        expect((await row.innerText()).replaceAll("\u200b", "")).toContain(zh ? nameZh : nameEn);
        const image = row.locator("img");
        await expect(image).toHaveAttribute("src", "/images/home-thumb-" + thumb + ".webp");
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(img => img.decode());
        expect(await image.evaluate(img => [img.naturalWidth, img.naturalHeight])).toEqual([384, 256]);
      }
      await rows.first().focus();
      await page.keyboard.press("Tab");
      await expect(rows.nth(1)).toBeFocused();
      await expect(rows.nth(1)).toHaveCSS("outline-style", "solid");
      await page.emulateMedia({ reducedMotion: "reduce" });
      await rows.first().hover();
      await expect(rows.first().locator("svg")).toHaveCSS("transform", "none");
      await checkArts(page, lang, mobile, width);
    });
  }
}

for (const lang of ["zh", "en"]) {
  test(`business collection keeps the original buyer discovery demo reachable ${lang}`, async ({ page }) => {
    await page.goto("/?lang=" + lang);
    await page.locator('#explore-work a[href*="view=business"]').click();
    const rows = page.locator("#one-deal ol > li");
    await expect(rows).toHaveCount(4);
    for (const [i, slug] of ["trade-radar", ...decisions.slice(0, 3).map(item => item[0])].entries()) {
      const link = rows.nth(i).getByRole("link");
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", new RegExp("/" + slug + "/"));
    }
    const originals = page.locator("#merged-works");
    await originals.locator(":scope > summary").click();
    const discovery = originals.locator('a[href*="/overseas-lead-discovery-demo/"]');
    await expect(discovery).toBeVisible();
    expect((await discovery.innerText()).replaceAll("\u200b", "")).toContain(lang === "zh" ? "海外" : "Overseas Lead Discovery");
    await checkWidth(page, 1440);
  });
}

// Tab can still be scrolling the decision list when the header link is clicked.
for (const lang of ["zh", "en"]) {
  test(`desktop ${lang}: About settles below the header after tabbing into decisions`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto("/?lang=" + lang);
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    const second = page.locator("#four-decisions ol a").nth(1);
    await expect(second).toBeVisible();
    // The second visit starts with #about already in the URL.
    for (const key of ["Tab", "Shift+Tab"]) {
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press(key);
        if (await second.evaluate(link => link === document.activeElement)) break;
      }
      await expect(second).toBeFocused();
      await page.locator('header .portfolio-links a[href="#about"]').click();
      await expect(page).toHaveURL(/#about$/);
      const about = page.locator("#about");
      await expect(about).toBeInViewport();
      // A native jump may hit 88px for one frame before an older animation resumes.
      await expect.poll(() => about.evaluate(async section => {
        for (let frame = 0; frame < 5; frame++) {
          await new Promise(requestAnimationFrame);
          const top = Math.round(section.getBoundingClientRect().top);
          if (top !== 88) return top;
        }
        return 88;
      })).toBe(88);
    }
  });
}

async function tabToSecondDecision(page, key) {
  const card = page.locator("#four-decisions ol a").nth(1);
  for (let attempt = 0; attempt < 50; attempt++) {
    await page.keyboard.press(key);
    if (await card.evaluate(link => link === document.activeElement)) break;
  }
  await expect(card).toBeFocused();
}

async function expectNavigationLanding(page, hash) {
  await expect(page).toHaveURL(new RegExp(hash + "$"));
  await expect.poll(() => page.locator(hash).evaluate(async (target, isTop) => {
    // Confirm that the first correct frame is not overwritten by ongoing scrolling.
    const until = performance.now() + 500;
    do {
      const position = isTop ? window.scrollY : target.getBoundingClientRect().top - 88;
      if (Math.abs(position) > 1) return position;
      await new Promise(requestAnimationFrame);
    } while (performance.now() < until);
    return 0;
  }, hash === "#top")).toBe(0);
}

for (const lang of ["zh", "en"]) {
  for (const hash of ["#top", "#selected-works"]) {
    test(`desktop ${lang}: ${hash} lands after direct click, Tab and Shift+Tab`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 1000 });
      const home = "/?lang=" + lang;
      const link = page.locator(`header a[href="${hash}"]:visible`);
      await page.goto(home);
      await expect(page.locator("html")).toHaveClass(/\blenis\b/);
      await menuJump(page, "about");
      await link.click();
      await expectNavigationLanding(page, hash);

      await page.goto(home);
      await expect(page.locator("html")).toHaveClass(/\blenis\b/);
      await expect(page.locator("#four-decisions ol a").nth(1)).toBeVisible();
      for (const key of ["Tab", "Shift+Tab"]) {
        await tabToSecondDecision(page, key);
        await link.click();
        await expectNavigationLanding(page, hash);
      }
    });
  }

  test(`phone ${lang}: returning to the top exposes the full title`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/?lang=" + lang);
    await menuJump(page, "about");
    await page.locator("header .portfolio-brand").click();
    await expectNavigationLanding(page, "#top");
    await expect(page.locator("#top h1")).toBeInViewport({ ratio: 1 });
    const [title, header] = await Promise.all([
      page.locator("#top h1").boundingBox(),
      page.locator("header").boundingBox(),
    ]);
    expect(title.y).toBeGreaterThanOrEqual(header.y + header.height);
  });
}
