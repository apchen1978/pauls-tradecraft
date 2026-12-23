import { expect, test } from "@playwright/test";

const PAGE = "/prototype/trade-station/";
const CASES = ["jp-pet-bowl", "de-curtain", "ae-wallpaper", "us-carryon", "sg-backpack", "uk-umbrella"];
const STOPS = ["find", "contact", "sample", "deal", "make", "ship"];
const ANSWER = {
  title: "Tote bags to Australia", unit: "bags", port: "Sydney", currency: "Australian dollars",
  inputs: { goods: { v: 3, basis: "found", src: "s1" }, price: { v: 5 }, cbmPerUnit: { v: 0.002 }, shelf: { v: 30 }, tax: { v: 10 }, duty: { v: 5 }, fx: { v: 1.5 }, seaDays: { v: 20 } },
  companies: [
    { name: "<b>Sample Ltd</b>", buyer: "YES", category: "STRONG", imports: "YES", asia: "YES", facts: [{ t: "sells bags", src: "s1" }] },
    { name: "No source", buyer: "YES", facts: [] },
  ],
  sources: [{ id: "s1", title: "Example", url: "https://example.com/a", kind: "official" }],
};

for (const [width, lang] of [[1440, "zh"], [1440, "en"], [390, "zh"], [390, "en"], [320, "zh"]]) {
  test(`every case walks six stops · ${width} ${lang}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`${PAGE}?lang=${lang}`);
    for (const id of CASES) {
      const chosen = page.locator(`[data-case=${id}]`);
      await chosen.click();
      await expect(chosen).toHaveAttribute("aria-pressed", "true");
      for (const stop of STOPS) {
        await page.locator(`nav [data-stop=${stop}]`).click();
        await expect(page.locator(`nav [data-stop=${stop}]`)).toHaveAttribute("aria-current", "step");
        await expect(page.locator(".three > section")).toHaveCount(3);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        if (lang === "en") expect(await page.locator("#app").innerText()).not.toMatch(/[\u3400-\u9fff]/);
      }
    }
    expect(errors).toEqual([]);
  });
}

test("decisions move the answer and survive a language change", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh&case=de-curtain`);
  const answer = page.locator(".answer h1");
  await page.locator("[data-co]").first().click();
  await expect(page.locator("nav .is-done")).toHaveCount(0);
  await page.locator("[data-ans=asia][data-v=YES]").click();
  await expect(answer).toContainText("可以聯絡");
  await page.locator("nav [data-stop=contact]").click();
  await page.locator("[data-pick=contact]").last().click();
  await page.locator("nav [data-stop=sample]").click();
  await page.locator("[data-pick=sample]").first().click();
  await page.locator("nav [data-stop=deal]").click();
  await page.locator("[data-in=price]").fill("5");
  await page.locator("[data-in=price]").press("Tab");
  await expect(answer).toContainText("先別答應");
  const money = await page.locator(".answer dd").first().innerText();
  await page.locator("#lang").click();
  await expect(answer).toContainText("Do not agree yet");
  await expect(page.locator("[data-in=price]")).toHaveValue("5");
  await expect(page.locator(".answer dd").first()).toHaveText(money);
  await expect(page.locator("nav .is-done")).toHaveCount(3);
  await page.locator("[data-in=qty]").fill("150");
  await page.locator("[data-in=qty]").press("Tab");
  await expect(answer).toContainText("at least 200");
  await page.locator("[data-in=qty]").fill("600");
  await page.locator("[data-in=qty]").press("Tab");
  await page.locator("[data-in=qty]").fill("0");
  await page.locator("[data-in=qty]").press("Tab");
  await expect(page.locator("[data-in=qty]")).toHaveValue("600");
});

test("own product: paste an answer from any AI, or use a key that is never kept", async ({ page }) => {
  const outside = [];
  page.on("request", (r) => { if (!new URL(r.url()).hostname.match(/^(127\.0\.0\.1|localhost)$/) && r.url().startsWith("http")) outside.push(new URL(r.url()).hostname); });
  await page.route("https://generativelanguage.googleapis.com/**", (r) => r.fulfill({ json: { candidates: [{ content: { parts: [{ text: JSON.stringify(ANSWER) }] } }] } }));
  await page.goto(`${PAGE}?lang=en`);
  const mine = page.locator("#mine");
  await page.locator("#new").click();
  await expect(page.locator("#prompt")).toBeHidden();
  await mine.locator("[name=product]").fill("tote bags");
  await mine.locator("[name=market]").fill("Australia");
  await mine.locator("[name=answer]").fill("Sorry, I cannot do that");
  await mine.locator("#take").click();
  await expect(page.locator("#mineSay")).toContainText("No JSON");
  await mine.locator("[name=answer]").fill("Here you go:\n```json\n" + JSON.stringify(ANSWER) + "\n```");
  await mine.locator("#take").click();
  await expect(mine).toBeHidden();
  await expect(page.locator("#say")).toContainText("no source: 1");
  await expect(page.locator(".cos > li")).toHaveCount(1);
  await expect(page.locator(".cos b b")).toHaveCount(0);
  expect(outside).toEqual([]);
  await page.locator("#new").click();
  await mine.locator("details summary").click();
  await mine.locator("[name=key]").fill("SECRET-KEY");
  await mine.locator("#go").click();
  await expect(mine).toBeHidden();
  await expect(mine.locator("[name=key]")).toHaveValue("");
  expect(new Set(outside)).toEqual(new Set(["generativelanguage.googleapis.com"]));
  expect(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie, location.href]))).not.toContain("SECRET-KEY");
  expect(await page.evaluate(() => fetch("https://example.com/").then(() => "reached", () => "blocked"))).toBe("blocked");
});

test("a saved case opens again, and a broken file changes nothing", async ({ page }) => {
  await page.goto(`${PAGE}?lang=en&case=uk-umbrella`);
  await page.locator("[data-co]").first().click();
  const [file] = await Promise.all([page.waitForEvent("download"), page.locator("#save").click()]);
  const path = await file.path();
  await page.locator("[data-case=us-carryon]").click();
  await expect(page.locator(".say small")).toContainText("Carry-on");
  await page.locator("#file").setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.locator("#say")).toContainText("did not open");
  await expect(page.locator(".say small")).toContainText("Carry-on");
  await page.locator("#file").setInputFiles({ name: "good.json", mimeType: "application/json", buffer: (await import("node:fs")).readFileSync(path) });
  await expect(page.locator(".say small")).toContainText("umbrellas");
  await expect(page.locator("[data-co][aria-pressed=true]")).toHaveCount(1);
});

for (const lang of ["zh", "en"]) {
  test(`the station can be reached from the homepage, the business page and a finished talk · ${lang}`, async ({ page }) => {
    for (const path of [`/?lang=${lang}`, `/?lang=${lang}&view=business`]) {
      await page.goto(path);
      await expect(page.locator(`a[href="${PAGE}?lang=${lang}"]`)).toHaveCount(1);
    }
    await page.goto(`/prototype/trade-radar/?guide=0&lang=${lang}&product=de`);
    const talk = page.locator(".buyer-rehearsal:visible");
    await talk.locator("[data-rh=start]").click();
    await talk.locator("[data-rh-reply]").first().click();
    await talk.locator("[data-rh-reply]").first().click();
    await talk.locator(".door-station").click();
    await expect(page).toHaveURL(new RegExp(`trade-station/\\?lang=${lang}&case=de-curtain$`));
    await expect(page.locator("[data-case=de-curtain]")).toHaveAttribute("aria-pressed", "true");
  });
}
