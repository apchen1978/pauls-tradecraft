import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";

const out = process.env.IMMERSIVE_QA_DIR;
if (out) mkdirSync(out, { recursive: true });
const paths = [
  "/prototype/roomverse-3d/",
  "/prototype/roomverse-3d/bedroom/",
  "/prototype/roomverse-3d/kitchen/",
  "/prototype/roomverse-3d/cafe/",
  "/prototype/roomverse-3d/helsinki/",
];

for (const lang of ["zh", "en"]) for (const width of [390, 1440]) {
  test(`homepage immersive preview remains below business and About, ${lang} ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    const errors = [], requests = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("request", req => requests.push(new URL(req.url()).pathname));
    await page.goto(`/?lang=${lang}`);
    await expect(page.locator(".hero-start")).toBeInViewport();
    await expect(page.locator(".hero-start")).toHaveAttribute("href", `/prototype/trade-radar/?lang=${lang}`);
    expect(await page.locator("#business-stories > section").evaluateAll(nodes => nodes.map(el => el.id)))
      .toEqual(["trade-radar", "multi-agent-run", "before-sailing"]);
    if (out) await page.screenshot({ path: `${out}/home-${lang}-${width}-first.png` });
    const collection = page.locator("#home-immersive-collection");
    await expect(collection.getByRole("heading", { name: lang === "zh" ? "沉浸典藏" : "Immersive Collection" })).toBeVisible();
    const order = await page.evaluate(() => ["selected-works", "about", "home-well-said", "home-immersive-collection", "explore-work", "contact"].map(id => document.getElementById(id).getBoundingClientRect().top));
    expect(order.every((top, i) => i === 0 || top > order[i - 1])).toBe(true);
    const wellSaid = page.locator("#home-well-said");
    await expect(wellSaid.getByRole("heading", { name: "Well Said" })).toBeVisible();
    await expect(wellSaid.locator("#home-well-said-heading em")).toHaveCSS("font-style", "italic");
    await expect(wellSaid.locator("#home-well-said-heading em")).toHaveCSS("color", "rgb(147, 75, 61)");
    expect(await wellSaid.locator("#home-well-said-heading").evaluate(el => getComputedStyle(el, "::after").pointerEvents)).toBe("none");
    expect(await wellSaid.locator("#home-well-said-heading").evaluate(el => parseFloat(getComputedStyle(el, "::after").width) / el.getBoundingClientRect().width)).toBeGreaterThan(.85);
    await expect(wellSaid.locator("a")).toHaveCount(2);
    const labels = lang === "zh" ? ["先練一句英文", "挑戰海外買家"] : ["Try a sentence", "Meet a buyer"];
    const targets = ["https://apchen1978.github.io/well-said/codex/", "https://apchen1978.github.io/well-said/codex/negotiation.html"];
    for (const [i, label] of labels.entries()) {
      const link = wellSaid.getByRole("link", { name: label });
      await expect(link).toHaveAttribute("href", targets[i]);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    await expect(wellSaid.locator("img")).toHaveAttribute("loading", "lazy");
    await expect(wellSaid.locator("img")).toHaveAttribute("src", "/images/home-well-said-taipei.webp");
    await expect(wellSaid.locator("img")).toHaveAttribute("alt", lang === "zh" ? /台北/ : /Taipei/);
    await expect(wellSaid.locator("audio, video, iframe, canvas, [autoplay]")).toHaveCount(0);
    await expect(page.locator("#explore-work a")).toHaveCount(6);
    await expect(page.locator("#showcase")).toHaveCount(0); // full collection stays on its own page
    const roomLinks = collection.locator(".home-immersive-room");
    await expect(roomLinks).toHaveCount(5);
    for (const [i, path] of paths.entries()) {
      await expect(roomLinks.nth(i)).toHaveAttribute("href", `${path}?from=home&lang=${lang}`);
      await expect(roomLinks.nth(i).locator("img")).toHaveAttribute("loading", "lazy");
    }
    const music = collection.locator(".home-immersive-music");
    await expect(music).toHaveAttribute("href", `/music-lounge/?lang=${lang}`);
    await expect(collection.locator("audio, video, iframe, canvas, [autoplay]")).toHaveCount(0);
    await collection.scrollIntoViewIfNeeded();
    await expect.poll(() => collection.locator("img").evaluateAll(images => images.every(im => im.complete && im.naturalWidth > 100))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const y = await roomLinks.evaluateAll(links => links.map(link => Math.round(link.getBoundingClientRect().top)));
    expect(new Set(y).size).toBe(width === 390 ? 3 : 1);
    expect(requests.filter(path => /\/roomverse-3d\/.*\.(js|glb|mp3|m4a|ogg)$|\/music-lounge\//i.test(path))).toEqual([]);
    expect(errors).toEqual([]);
    if (out) await collection.screenshot({ path: `${out}/home-${lang}-${width}-collection.png` });
    await wellSaid.scrollIntoViewIfNeeded();
    await expect.poll(() => wellSaid.locator("img").evaluate(img => img.complete && img.naturalWidth === 800)).toBe(true);
    const geometry = await wellSaid.locator(".home-well-said-card").evaluate(card => {
      const copy = card.querySelector(".home-well-said-copy").getBoundingClientRect();
      const img = card.querySelector("img").getBoundingClientRect();
      return { copyTop: copy.top, imgTop: img.top, copyRight: copy.right, imgLeft: img.left };
    });
    if (width === 390) expect(geometry.imgTop).toBeGreaterThan(geometry.copyTop);
    else expect(geometry.imgLeft).toBeGreaterThanOrEqual(geometry.copyRight - 1);
    if (out) await wellSaid.screenshot({ path: `${out}/well-said-${lang}-${width}.png` });
    await page.goto(`/?lang=${lang}#home-immersive-collection`);
    await expect(collection.getByRole("heading")).toBeInViewport();
    await expect(page.locator("#hero, #top").first()).toBeAttached();
  });
}

test("homepage links lead to all five room opening pages and Music Lounge", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [i, path] of paths.entries()) {
    await page.goto("/?lang=zh#home-immersive-collection");
    await page.locator("#home-immersive-collection .home-immersive-room").nth(i).click();
    await expect(page).toHaveURL(new RegExp(path.replaceAll("/", "\\/") + "\\?from=home&lang=zh$"));
    await expect(page.locator("#title")).toBeVisible();
    await expect(page.locator("#title")).not.toBeEmpty();
    if (i === 2) {
      // Room 03 has a scene-pending shell instead of an entry button; this verifies the destination without forcing WebGL.
      await expect(page.locator("#kitchenRoom")).toBeVisible();
      await expect(page.locator("#kitchenRoom #stage")).toBeAttached();
    }
    else await expect(page.locator("#enter")).toBeVisible();
  }
  await page.goto("/?lang=en#home-immersive-collection");
  await page.locator("#home-immersive-collection .home-immersive-music").click();
  await expect(page).toHaveURL(/\/music-lounge\/\?lang=en$/);
  await expect(page.locator("h1").first()).toContainText(/Music Lounge/i);
});
