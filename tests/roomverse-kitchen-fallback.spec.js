import { test, expect } from "@playwright/test";

for (const width of [1440, 390]) {
  for (const failure of ["context", "after canvas"]) {
    test(`Room 03 fallback at ${width}px after ${failure}`, async ({ page }, testInfo) => {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      await page.addInitScript((failure) => {
        if (failure === "context") {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return type.includes("webgl") ? null : original.call(this, type, ...args);
          };
        } else {
          const original = Element.prototype.replaceChildren;
          Element.prototype.replaceChildren = function (...children) {
            original.apply(this, children);
            if (this.id === "stage" && this.querySelector("canvas")) throw new Error("Simulated initialization failure after canvas insertion");
          };
        }
      }, failure);
      await page.goto("/prototype/roomverse-3d/kitchen/");
      const room = page.locator("#kitchenRoom");
      const image = page.locator("#scenePreview");
      await expect(room).toHaveAttribute("data-scene-unavailable", "");
      await expect(room).not.toHaveClass(/scene-pending/);
      await expect(image).toBeVisible();
      await expect.poll(() => image.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
      await expect.poll(() => image.evaluate((img) => img.currentSrc)).toContain(width === 390 ? "concept-mobile.webp" : "concept.webp");
      await expect(page.locator("#stage canvas")).toHaveCount(0);
      await expect(page.locator(".toolbar")).toBeHidden();
      await expect(page.locator("#randomLook")).toBeHidden();
      await expect(page.locator("#centerView")).toBeHidden();
      await expect(page.locator("#status")).toContainText("概念圖");
      expect(errors).toEqual([]);
      await expect(image).toHaveAttribute("alt", /概念圖/);
      await page.screenshot({ path: testInfo.outputPath(`fallback-${width}-zh.png`), fullPage: true });
      await page.locator("#lang").click();
      await expect(page.locator("#status")).toContainText("concept image");
      await expect(image).toHaveAttribute("alt", /concept image/);
      await expect(page.locator("#bayNightFilm")).toHaveAttribute("href", "https://youtu.be/RzeHUf38DJc");
      await expect(page.locator("#portfolioHome")).toBeVisible();
      await expect(page.locator("#headerOtherRooms")).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath(`fallback-${width}-en.png`), fullPage: true });
      const popupPromise = page.waitForEvent("popup");
      await page.context().route("https://youtu.be/**", (route) => route.fulfill({ status: 200, body: "" }));
      await page.locator("#bayNightFilm").click();
      const popup = await popupPromise;
      await popup.waitForURL("https://youtu.be/RzeHUf38DJc");
      await popup.close();
      await page.locator("#headerOtherRooms").click();
      await expect(page.locator(".travel-door-dialog")).toBeVisible();
      await page.locator(".travel-door-go").first().click();
      await expect(page).toHaveURL(/\/prototype\/roomverse-3d\/\?lang=en&from=room03/);
    });
  }
}

test("Room 03 keeps the stage hidden until the scene is ready", async ({ page }) => {
  const fallbackRequests = [];
  page.on("request", (request) => {
    if (request.url().includes("roomverse-room03-bay-area-kitchen-concept")) fallbackRequests.push(request.url());
  });
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  await page.route("**/kitchen/kitchen.js*", async (route) => { await gate; await route.continue(); });
  await page.goto("/prototype/roomverse-3d/kitchen/", { waitUntil: "commit" });
  await expect(page.locator("#kitchenRoom")).toHaveClass(/scene-pending/);
  await expect(page.locator("#stage")).toBeHidden();
  release();
  await page.waitForFunction(() => window.__room03?.info().mood === "thanksgiving", null, { timeout: 120000 });
  await expect(page.locator("#stage canvas")).toBeVisible();
  await expect(page.locator("#scenePreview")).toHaveCount(0);
  expect(fallbackRequests).toEqual([]);
});

for (const width of [1440, 390]) {
  test(`reports an unavailable concept image at ${width}px in both languages`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.includes("webgl") ? null : original.call(this, type, ...args);
      };
    });
    await page.route("**/gallery/assets/roomverse-room03-bay-area-kitchen-concept*.webp", (route) => route.abort());
    await page.goto("/prototype/roomverse-3d/kitchen/");
    await expect(page.locator("#status")).toHaveText("這台裝置無法開啟 3D 場景，概念圖也無法載入。");
    await expect(page.locator("#scenePreview")).toHaveJSProperty("naturalWidth", 0);
    await page.locator("#lang").click();
    await expect(page.locator("#status")).toHaveText("3D could not open on this device, and the concept image could not load.");
    await expect(page.locator("#scenePreview")).toHaveAttribute("alt", /concept image/);
  });
}

test("shows the fallback when the scene module cannot load", async ({ page }) => {
  await page.route("**/kitchen/kitchen.js*", (route) => route.abort());
  await page.goto("/prototype/roomverse-3d/kitchen/");
  await expect(page.locator("#kitchenRoom")).toHaveAttribute("data-scene-unavailable", "");
  await expect(page.locator("#kitchenRoom")).not.toHaveClass(/scene-pending/);
  await expect(page.locator("#scenePreview")).toBeVisible();
  await expect.poll(() => page.locator("#scenePreview").evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(page.locator("#status")).toContainText("概念圖");
});

test("disposes the room when initialization fails after onReady", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/kitchen/kitchen.js*", async (route) => {
    const response = await route.fetch();
    const source = await response.text();
    const anchor = "onReady(instance);";
    expect(source).toContain(anchor);
    await route.fulfill({
      response,
      body: source.replace("renderer.render(scene, camera);", "if (window.__disposed) window.__rendersAfterDispose = (window.__rendersAfterDispose || 0) + 1; renderer.render(scene, camera);").replace(anchor, 'const originalDispose = instance.dispose; instance.dispose = () => { originalDispose(); window.__disposed = true; }; onReady(instance); throw new Error("late initialization failure");'),
    });
  });
  await page.goto("/prototype/roomverse-3d/kitchen/");
  await expect(page.locator("#kitchenRoom")).toHaveAttribute("data-scene-unavailable", "", { timeout: 120000 });
  await expect.poll(() => page.evaluate(() => window.__disposed)).toBe(true);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__rendersAfterDispose || 0)).toBe(0);
  await expect(page.locator("#stage canvas")).toHaveCount(0);
  await expect(page.locator("#scenePreview")).toBeVisible();
  await expect(page.locator("#centerView")).toBeHidden();
});


test("disposes the renderer when attaching its canvas fails", async ({ page }) => {
  await page.addInitScript(() => {
    const original = Element.prototype.replaceChildren;
    Element.prototype.replaceChildren = function (...children) {
      original.apply(this, children);
      if (this.id === "stage" && this.querySelector("canvas")) throw new Error("canvas attachment failure");
    };
  });
  await page.route("**/kitchen/kitchen.js*", async (route) => {
    const response = await route.fetch();
    const source = await response.text();
    const anchor = 'const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });';
    expect(source).toContain(anchor);
    await route.fulfill({
      response,
      body: source.replace(anchor, anchor + ' const disposeRenderer = renderer.dispose.bind(renderer); renderer.dispose = () => { disposeRenderer(); window.__rendererDisposed = true; };'),
    });
  });
  await page.goto("/prototype/roomverse-3d/kitchen/");
  await expect(page.locator("#kitchenRoom")).toHaveAttribute("data-scene-unavailable", "", { timeout: 120000 });
  await expect.poll(() => page.evaluate(() => window.__rendererDisposed)).toBe(true);
  await expect(page.locator("#stage canvas")).toHaveCount(0);
  await expect(page.locator("#scenePreview")).toBeVisible();
});

test("releases partial initialization after the resize observer is attached", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/kitchen/kitchen.js*", async (route) => {
    const response = await route.fetch();
    let source = await response.text();
    const rendererAnchor = 'const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });';
    const controlsAnchor = 'const controls = new OrbitControls(camera, renderer.domElement);';
    const observerAnchor = 'resizeObserver.observe(stage);';
    expect(source).toContain(rendererAnchor);
    expect(source).toContain(controlsAnchor);
    expect(source).toContain(observerAnchor);
    source = source.replace(rendererAnchor, rendererAnchor + ' const originalRendererDispose = renderer.dispose.bind(renderer); renderer.dispose = () => { window.__rendererDisposed = true; originalRendererDispose(); };');
    source = source.replace(controlsAnchor, controlsAnchor + ' const originalControlsDispose = controls.dispose.bind(controls); controls.dispose = () => { window.__controlsDisposed = true; originalControlsDispose(); };');
    source = source.replace(observerAnchor, 'const originalDisconnect = resizeObserver.disconnect.bind(resizeObserver); resizeObserver.disconnect = () => { window.__observerDisconnected = true; originalDisconnect(); }; ' + observerAnchor + ' throw new Error("partial initialization failure");');
    await route.fulfill({ response, body: source });
  });
  await page.goto("/prototype/roomverse-3d/kitchen/");
  await expect(page.locator("#kitchenRoom")).toHaveAttribute("data-scene-unavailable", "", { timeout: 120000 });
  expect(await page.evaluate(() => [window.__rendererDisposed, window.__controlsDisposed, window.__observerDisconnected])).toEqual([true, true, true]);
  await expect(page.locator("#stage canvas")).toHaveCount(0);
  await expect(page.locator("#vinylRing")).toHaveCount(0);
  await expect(page.locator("#nookCaption")).toHaveCount(0);
  await expect(page.locator("#scenePreview")).toBeVisible();
  await page.waitForTimeout(2000);
  expect(errors).toEqual([]);
});

test("disconnects scene observers when initialization fails after scene setup", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/kitchen/kitchen.js*", async (route) => {
    const response = await route.fetch();
    let source = await response.text();
    const observerAnchor = 'const observer = new IntersectionObserver(([entry]) => { onscreen = entry.isIntersecting; });';
    const sceneAnchor = 'bayNightDetails = buildBayNightDetails();';
    expect(source).toContain(observerAnchor);
    expect(source).toContain(sceneAnchor);
    source = source.replace(observerAnchor, observerAnchor + ' const originalDisconnect = observer.disconnect.bind(observer); observer.disconnect = () => { window.__intersectionDisconnected = true; originalDisconnect(); };');
    source = source.replace(sceneAnchor, sceneAnchor + ' throw new Error("scene setup failure");');
    await route.fulfill({ response, body: source });
  });
  await page.goto("/prototype/roomverse-3d/kitchen/");
  await expect(page.locator("#kitchenRoom")).toHaveAttribute("data-scene-unavailable", "", { timeout: 120000 });
  expect(await page.evaluate(() => window.__intersectionDisconnected)).toBe(true);
  await expect(page.locator("#stage canvas")).toHaveCount(0);
  await expect(page.locator("#scenePreview")).toBeVisible();
  expect(errors).toEqual([]);
});

test("releases partial initialization when an awaited operation rejects", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/kitchen/kitchen.js*", async (route) => {
    const response = await route.fetch();
    let source = await response.text();
    const rendererAnchor = 'const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });';
    const awaitAnchor = 'await furniture.ready;';
    expect(source).toContain(rendererAnchor);
    expect(source).toContain(awaitAnchor);
    source = source.replace(rendererAnchor, rendererAnchor + ' const originalDispose = renderer.dispose.bind(renderer); renderer.dispose = () => { window.__rendererDisposed = true; originalDispose(); };');
    source = source.replace(awaitAnchor, 'await Promise.reject(new Error("asynchronous initialization failure"));');
    await route.fulfill({ response, body: source });
  });
  await page.goto("/prototype/roomverse-3d/kitchen/");
  await expect(page.locator("#kitchenRoom")).toHaveAttribute("data-scene-unavailable", "", { timeout: 120000 });
  expect(await page.evaluate(() => window.__rendererDisposed)).toBe(true);
  await expect(page.locator("#stage canvas")).toHaveCount(0);
  await expect(page.locator("#scenePreview")).toBeVisible();
  await page.waitForTimeout(2000);
  expect(errors).toEqual([]);
});

test("disposes furniture that arrives after initialization fails", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let releaseRequest;
  let signalRequest;
  const requestStarted = new Promise((resolve) => { signalRequest = resolve; });
  const release = new Promise((resolve) => { releaseRequest = resolve; });
  await page.route("**/kitchen/models/dining-table-v2.glb", async (route) => {
    signalRequest();
    await release;
    await route.continue();
  });
  await page.route("**/kitchen/kitchen.js*", async (route) => {
    const response = await route.fetch();
    let source = await response.text();
    const failureAnchor = 'resizeObserver.observe(stage);';
    const disposeAnchor = 'disposeSceneObject(model);';
    const addAnchor = 'scene.add(model);';
    expect(source).toContain(failureAnchor);
    expect(source).toContain(disposeAnchor);
    expect(source).toContain(addAnchor);
    source = source.replace(failureAnchor, failureAnchor + ' throw new Error("partial initialization failure");');
    source = source.replace(disposeAnchor, disposeAnchor + ' window.__lateFurnitureDisposed = true;');
    source = source.replace(addAnchor, 'window.__lateFurnitureAdded = true; ' + addAnchor);
    await route.fulfill({ response, body: source });
  });
  await page.goto("/prototype/roomverse-3d/kitchen/", { waitUntil: "domcontentloaded" });
  await requestStarted;
  await expect(page.locator("#kitchenRoom")).toHaveAttribute("data-scene-unavailable", "", { timeout: 120000 });
  releaseRequest();
  await expect.poll(() => page.evaluate(() => window.__lateFurnitureDisposed), { timeout: 30000 }).toBe(true);
  expect(await page.evaluate(() => window.__lateFurnitureAdded)).not.toBe(true);
  await expect(page.locator("#scenePreview")).toBeVisible();
});
