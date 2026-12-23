import { expect, test } from "@playwright/test";

const PAGE = "/prototype/trade-radar/find/";

for (const [width, lang, word] of [[1280, "zh", "茶葉"], [390, "en", "tea"], [320, "zh", "毛巾"]]) {
  test(`change one word, copy, go on with the next question · ${width} ${lang}`, async ({ page, context, request }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${PAGE}?lang=${lang}`);
    await page.locator(`[data-product="${word}"]`).click();
    await expect(page.locator("#text mark").first()).toHaveText(word);
    await page.locator("#special").fill("<img src=x> 100% cotton");
    await expect(page.locator("#text img")).toHaveCount(0);
    await page.locator("#copy").click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain(word);
    expect(copied).toContain("100% cotton");
    for (const id of ["trust", "first", "reply", "profit"]) {
      await page.locator(`[data-follow=${id}]`).click();
      if (id === "reply") await page.locator("#reply").fill("Can you do 200?");
      await page.locator("#copyFollow").click();
      const next = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll("\r\n", "\n");
      expect(next).toBe(await page.locator("#followText").textContent());
      if (id === "reply") expect(next).toContain("Can you do 200?");
      expect((await request.get(await page.locator(".show").evaluate((a) => a.href))).ok()).toBe(true);
    }
    if (lang === "en") expect((await page.locator("main").innerText()).replace("中文", "")).not.toMatch(/[\u3400-\u9fff]/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.locator("#lang").click();
    await expect(page.locator("#special")).toHaveValue("<img src=x> 100% cotton");
    expect(errors).toEqual([]);
  });
}

test("own DeepSeek key: a report comes back, the next question goes on, and the key goes nowhere else", async ({ page }) => {
  const text = "1. 先問 A\n2. 官網這樣寫\n3. 最少進多少？\n\n1. **A 公司** [官網](https://example.com/a)\n   - 賣茶\n2. **B** [x](javascript:alert(1)) <img src=x onerror=alert(1)>";
  const asked = [];
  const leaked = [];
  let status = 401;
  page.on("request", (r) => { if (JSON.stringify([r.url(), r.headers(), r.postData()]).includes("sk-FOR-TEST") && new URL(r.url()).host !== "api.deepseek.com") leaked.push(r.url()); });
  await page.route("https://api.deepseek.com/**", (route) => {
    const headers = { "access-control-allow-origin": "*" };
    if (status !== 200) return route.fulfill({ status, headers, json: { error: { message: "bad key" } } });
    asked.push(JSON.parse(route.request().postData()));
    return route.fulfill({ headers, json: { choices: [{ finish_reason: "stop", message: { role: "assistant", content: text, server_tool_calls: [{ index: 0, calls: [] }], annotations: [{ type: "url_citation", url_citation: { url: "https://example.com/a", title: "A page" } }] } }], usage: { server_tool_use: { tool_search: asked.length === 1 ? 3 : 0, tool_fetch: 2 } } } });
  });
  await page.goto(`${PAGE}?lang=zh`);
  await page.locator("#own summary").click();
  await page.locator("#run").click();
  await expect(page.locator("#state")).toContainText("先貼上金鑰");
  await page.locator("#key").fill("sk-FOR-TEST");
  await page.locator("#run").click();
  await expect(page.locator("#state")).toContainText("401");
  await expect(page.locator("#run")).toBeEnabled();
  status = 200;
  await page.locator("#run").click();
  await expect(page.locator(".sheet")).toContainText("A 公司");
  await expect(page.locator(".sheet")).toContainText("還沒有人核對");
  await expect(page.locator(".sheet img")).toHaveCount(0);
  await expect(page.locator('.sheet a[href^="javascript"]')).toHaveCount(0);
  await expect(page.locator(".sheet .warn")).toHaveCount(0);
  await page.locator("#runFollow").click();
  await expect(page.locator(".sheet section")).toHaveCount(2);
  await expect(page.locator(".sheet .warn")).toContainText("沒有上網查");
  expect(asked[0].tools.map((x) => x.type)).toContain("deepseek_web_search");
  expect(asked[1].messages.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
  expect(asked[1].messages[1].server_tool_calls).toBeTruthy();
  expect(leaked).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href]))).not.toContain("sk-FOR-TEST");
});

const REPLY = {
  openai: { host: "api.openai.com", json: { status: "completed", output: [{ type: "web_search_call", action: { type: "search" } }, { type: "web_search_call", action: { type: "open_page" } }, { type: "message", content: [{ type: "output_text", text: "先問 A", annotations: [{ type: "url_citation", url: "https://example.com/a", title: "A" }] }] }] } },
  gemini: { host: "generativelanguage.googleapis.com", json: { candidates: [{ finishReason: "STOP", content: { parts: [{ text: "先問 A" }] }, groundingMetadata: { webSearchQueries: ["a", "b"], searchEntryPoint: { renderedContent: "<style>.x{color:red}</style><a class=x href='https://www.google.com/search?q=a'>a</a>" }, groundingChunks: [{ web: { uri: "https://example.com/a", title: "example.com" } }] } }] } },
  claude: { host: "api.anthropic.com", json: { stop_reason: "end_turn", content: [{ type: "server_tool_use", name: "web_search" }, { type: "text", text: "先問 A", citations: [{ url: "https://example.com/a", title: "A" }] }] } },
};
for (const [id, { host, json }] of Object.entries(REPLY)) {
  test(`own key with ${id}: goes only to ${host}, comes back as the same report, and the next question carries the talk`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    const sent = [];
    page.on("request", (r) => { if (JSON.stringify([r.url(), r.headers(), r.postData()]).includes("KEY-FOR-TEST")) sent.push([new URL(r.url()).host, r.url(), r.postData()]); });
    await page.route(`https://${host}/**`, (route) => route.fulfill({ headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, json }));
    await page.goto(`${PAGE}?lang=zh`);
    await page.locator("#own summary").click();
    await page.locator("#key").fill("WRONG-COMPANY");
    await page.locator(`[data-who=${id}]`).click();
    await expect(page.locator("#key")).toHaveValue("");
    await page.locator("#key").fill("KEY-FOR-TEST");
    await page.locator("#run").click();
    await expect(page.locator(".sheet")).toContainText("先問 A");
    await expect(page.locator('.sheet .links a[href="https://example.com/a"]')).toHaveCount(1);
    await page.locator("#runFollow").click();
    await expect(page.locator(".sheet section")).toHaveCount(2);
    expect(new Set(sent.map((x) => x[0]))).toEqual(new Set([host]));
    expect(sent.every((x) => !x[1].includes("KEY-FOR-TEST") && !x[2].includes("KEY-FOR-TEST"))).toBe(true);
    expect(sent[1][2]).toContain("先問 A");
    if (id === "gemini") await expect(page.frameLocator(".suggest").first().locator("a")).toHaveText("a");
    expect(errors).toEqual([]);
  });
}
