import { expect, test } from "@playwright/test";
import { fullDesk } from "./radar-full-desk.js";

test.use(fullDesk);

const RADAR = "/prototype/trade-radar/", DEAL = RADAR + "deal/", STATION = "/prototype/trade-station/";
const watch = (page) => { const errors = []; page.on("pageerror", (e) => errors.push(e.message)); return errors; };
const noOverflow = async (page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);

// The number on the answer card is checked against the company list, which the desk marks one by one.
const counted = (page) => page.evaluate(() => {
  const rows = [...document.querySelectorAll("#list .lead")].map((row) => [...row.querySelectorAll(".supply-gap")].map((e) => e.textContent));
  const untested = rows.filter((g) => g.some((x) => /沒做供貨試算|Supply not tested/.test(x))).length;
  return { tested: rows.length - untested, fit: rows.filter((g) => !g.length).length };
});

for (const [width, lang] of [[1440, "zh"], [1440, "en"], [390, "zh"], [390, "en"]]) {
  test(`a changed term shows how many companies still fit · ${width} ${lang}`, async ({ page }) => {
    const errors = watch(page);
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const [product, was, now, of] of [["ae", 4, 3, 4], ["de", 6, 3, 6], ["us", 6, 2, 6], ["jp", 8, 5, 9]]) {
      await page.goto(`${RADAR}?guide=0&lang=${lang}&product=${product}`);
      const fit = page.locator("#steps .ans-fit");
      await expect(fit.locator("b")).toHaveText(String(was));
      await expect(fit.locator("u")).toHaveCount(of);
      await page.locator("#steps [data-step-do=try]").click();
      await expect(fit.locator("b")).toHaveText(`${was} → ${now}`);
      await expect(fit.locator(".on")).toHaveCount(now);
      await expect(fit.locator(".lost")).toHaveCount(was - now);
      expect(await counted(page)).toEqual({ tested: of, fit: now });
    }
    // The umbrella's supply choice changes only the talk, so no count is claimed.
    await page.goto(`${RADAR}?guide=0&lang=${lang}&product=uk`);
    await expect(page.locator("#steps .ans-who strong")).toBeVisible();
    await expect(page.locator("#steps .ans-fit")).toHaveCount(0);
    await noOverflow(page);
    expect(errors).toEqual([]);
  });

  test(`the three pages lead to one another and keep the language and product · ${width} ${lang}`, async ({ page }) => {
    const errors = watch(page), zh = lang === "zh";
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto(`${RADAR}?guide=0&lang=${lang}&product=jp`);
    const path = page.locator("#dealPath");
    await expect(path.locator("dl > div")).toHaveCount(3);
    // On the radar the strip only offers the two other pages, so it does not compete with the six-stop card.
    await expect(path.locator("[aria-current=page]")).toHaveCount(0);
    await expect(path.locator("ol > li")).toHaveCount(2);
    await path.locator('a[href*="trade-station"]').click();
    await expect(page).toHaveURL(new RegExp(`trade-station/\\?lang=${lang}&case=jp-pet-bowl`));
    await expect(page.locator('[data-case="jp-pet-bowl"]')).toHaveAttribute("aria-pressed", "true");
    // Stop 1 says who to ask and offers it as one press; the choice stays with the visitor.
    await page.locator(".you .gold").click();
    await expect(page.locator(".you blockquote")).toBeVisible();
    await expect(page.locator(".known li")).toHaveCount(5);
    await noOverflow(page);
    await page.locator('#dealPath a[href*="/deal/"]').click();
    await expect(page.locator("h1")).toHaveText(zh ? "這筆生意，現在先做哪一件？" : "This deal: what comes first?");
    await expect(page.locator("#dealPath [aria-current=page]")).toContainText(zh ? "這筆生意" : "This deal");
    await page.locator("#lang").click();
    await expect(page.locator("#dealPath h2").first()).toHaveText(zh ? "Who does what" : "誰做什麼");
    await noOverflow(page);
    expect(errors).toEqual([]);
  });

  test(`the example shows an answer at once and is never saved · ${width} ${lang}`, async ({ page }) => {
    const errors = watch(page), zh = lang === "zh", stored = () => page.evaluate(() => localStorage.getItem("radar-deal"));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto(`${DEAL}?lang=${lang}`);
    await page.locator("#demo").click();
    const answer = zh ? "先不要出貨" : "Do not ship yet";
    await expect(page.locator("#next .do")).toContainText(answer);
    if (width === 390) {
      await expect(page.locator(".peek")).toBeInViewport();
      await expect(page.locator(".peek")).toContainText(answer);
    }
    await page.locator('[data-six=pay] [data-set="5"]').click();
    // Demo identity is read-only. Verify a real keystroke cannot edit or persist it.
    const client = page.locator("#client");
    const original = await client.inputValue();
    await expect(client).not.toBeEditable();
    await client.press("X");
    await expect(client).toHaveValue(original);
    expect(await stored()).toBeNull();
    await page.locator("#mine").click();
    await expect(page.locator("#client")).toHaveValue("");
    await page.locator('[data-six=reach] [data-set="5"]').click();
    expect(await stored()).toContain('"reach"');
    // A visitor who has a card is not offered the example, so nothing can seem to replace it.
    await page.reload();
    await expect(page.locator("#demo")).toHaveCount(0);
    await expect(page.locator('[data-six=reach] [data-set="5"]')).toHaveAttribute("aria-pressed", "true");
    await noOverflow(page);
    expect(errors).toEqual([]);
  });
}
