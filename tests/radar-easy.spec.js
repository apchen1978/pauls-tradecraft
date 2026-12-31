import { test, expect } from "@playwright/test";

const R = "/prototype/trade-radar/";
const CASES = { ae: ["both", "53", "106"], de: ["both", "fabric", "finished"], us: ["with", "request", "none"], sg: ["100", "300", "500"], jp: ["100", "300"], uk: ["stock", "made", "unsure"], au: ["bottle", "lids", "stock"], "tools-us": ["0", "50", "100"] };
const url = (id, lang) => `${R}?lang=${lang}${id === "ae" ? "" : `&product=${id}`}`;
const easy = (page) => page.evaluate(() => document.documentElement.classList.contains("is-easy"));
const first = (page) => page.locator("#steps .ans-who strong").innerText();
const fits = async (page) => Number((await page.locator("#steps .ans-fit b").innerText()).split("→").pop());
const watch = (page) => { const errors = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text())); return errors; };

// A first visit: nothing saved.
test.use({ storageState: { cookies: [], origins: [] }, reducedMotion: "reduce" });

for (const [width, height, lang] of [[1440, 900, "zh"], [390, 844, "zh"], [390, 844, "en"], [320, 700, "en"]]) {
  test(`first visit: one question, one answer, the desk put away · ${width} ${lang}`, async ({ page }) => {
    const errors = watch(page);
    await page.setViewportSize({ width, height });
    for (const [id, values] of Object.entries(CASES)) {
      await page.goto(url(id, lang));
      await expect(page.locator("[data-ez]")).toHaveCount(values.length);
      await expect(page.locator("[data-ez][aria-pressed=true]")).toHaveCount(1);
      await expect(page.locator("#list")).toBeHidden();
      await expect(page.locator("#sideTools")).toBeHidden();
      await expect(page.locator("#viewPick [data-view=easy]")).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("#viewPick [data-view=full]")).toBeVisible();
      await expect(page.locator("main > section[id$=Desk]:visible")).toHaveCount(0);
      for (const b of await page.locator("[data-ez]").all()) {
        const box = await b.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(await b.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    expect(errors).toEqual([]);
  });
}

test("the card and the gold button stay on a phone's first screen after a choice", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url("ae", "zh"));
  await page.locator('[data-ez="106"]').click();
  await expect(page.locator("#steps [data-step-do=talk]")).toBeInViewport({ ratio: 1 });
  // The choices keep clear of the line above the answer.
  const gap = await page.evaluate(() => document.querySelector("#steps dl").getBoundingClientRect().top - document.querySelector(".ez-pick").getBoundingClientRect().bottom);
  expect(gap).toBeGreaterThanOrEqual(8);
});

test("a choice is the desk's own control, keeps the keyboard, and gives the same answer as the full desk", async ({ page }) => {
  for (const [id, values] of Object.entries(CASES)) {
    await page.goto(url(id, "zh"));
    for (const v of values) {
      const b = page.locator(`[data-ez="${v}"]`);
      await b.focus();
      await page.keyboard.press("Enter");
      await expect(b).toHaveAttribute("aria-pressed", "true");
      await expect(b).toBeFocused();
      // When a route fits, the list behind the card puts the same company first.
      const who = await first(page);
      if (!/目前沒有合適的對象|Nobody yet/.test(who)) {
        await expect(page.locator("#list [data-open]").first()).toContainText(who);
      }
    }
    await expect(page.locator(".ez-notes li")).toHaveCount(1);
  }
});

test("each line worth keeping is true of the sample data", async ({ page }) => {
  const seen = {};
  for (const [id, values] of Object.entries(CASES)) {
    await page.goto(url(id, "en"));
    seen[id] = {};
    for (const v of values) {
      await page.locator(`[data-ez="${v}"]`).click();
      await expect(page.locator(`[data-ez="${v}"]`)).toHaveAttribute("aria-pressed", "true");
      await page.waitForTimeout(250);
      seen[id][v] = { who: await first(page), where: (await page.locator("#steps .ans-where").count()) ? await page.locator("#steps .ans-where").innerText() : "", role: (await page.locator("#steps .ans-tags span").count()) > 1 ? await page.locator("#steps .ans-tags span").nth(1).innerText() : "", fit: id === "uk" ? null : await fits(page) };
    }
  }
  const { ae, de, us, sg, jp, uk, au } = seen;
  const toolsUs = seen["tools-us"];
  expect(au.bottle.who).toBe("Harbourline Merch");
  expect(au.lids.who).toBe("Wattle Dispatch");
  expect(au.stock.who).toBe("Cove Imprint");
  expect(toolsUs["0"].who).toBe("Cascadia Fastener & Pro");
  expect(toolsUs["0"].fit).toBe(3);
  expect(toolsUs["50"].who).toBe("Cascadia Fastener & Pro");
  expect(toolsUs["50"].fit).toBe(2);
  expect(toolsUs["100"].fit).toBe(0);
  expect(toolsUs["100"].who).toBe("Nobody yet");
  expect(ae["53"].fit).toBeLessThan(ae.both.fit); expect(ae["106"].fit).toBeLessThan(ae.both.fit);
  expect(de.fabric.who).not.toBe(de.finished.who);
  expect(us.request.fit).toBeLessThan(us.with.fit); expect(us.none.fit).toBeLessThan(us.request.fit);
  expect(sg["500"].where).not.toBe(sg["100"].where);
  expect(jp["100"].who).toBe("Pebble Paw Select"); expect(jp["300"].who).toBe("Daypack Tails Retail");
  expect(new Set(Object.values(uk).map((x) => x.who)).size).toBe(1);
});

test("the notes grow with each product, and eight lead to the visitor's own", async ({ page }) => {
  await page.goto(url("ae", "zh"));
  await expect(page.locator(".ez-notes")).toHaveCount(0);
  let n = 0;
  for (const values of Object.values(CASES)) {
    await page.locator(`#markets [data-market="${n}"]`).click();
    await expect(page.locator(`#markets [data-market="${n}"]`)).toHaveAttribute("aria-pressed", "true");
    await page.locator("[data-ez][aria-pressed=false]").first().click();
    await expect(page.locator(".ez-notes li")).toHaveCount(++n);
  }
  await expect(page.locator(".ez-notes a")).toHaveAttribute("href", "find/?lang=zh");
});

test("pressing a dot says why that company is there, and a new choice clears it", async ({ page }) => {
  await page.goto(url("ae", "zh"));
  await page.locator('[data-ez="106"]').click();
  await expect(page.locator("#steps .ans-who strong")).toHaveText("Dune Meridian");
  const [x, y] = await page.evaluate(async () => {
    const src = performance.getEntriesByType("resource").map((e) => e.name).find((s) => /radar-dial\.js/.test(s));
    const s = (await import(src)).spots().find((d) => d.id === "ae0" || d.id === "ae8") ?? (await import(src)).spots()[0];
    return [s.x, s.y];
  });
  await page.locator(".dial canvas").click({ position: { x, y } });
  await expect(page.locator(".ans-peek")).not.toContainText("點雷達上的圓點");
  await page.locator('[data-ez="both"]').click();
  await expect(page.locator(".ans-peek")).toContainText("點雷達上的圓點");
});

test("the buyer talk opens alone, and the next product follows", async ({ page }) => {
  await page.goto(url("de", "zh"));
  await page.locator('[data-ez="finished"]').click();
  await page.locator("#steps [data-step-do=talk]").click();
  await expect(page.locator("#curtainRehearsal .rh-line")).toBeVisible();
  await expect(page.locator("#curtainDesk .art-side")).toBeHidden();
  await page.locator("#curtainRehearsal [data-rh=reply]").first().click();
  await page.locator("#curtainRehearsal [data-rh=reply]").first().click();
  await expect(page.locator("#curtainRehearsal .rh-after")).toBeVisible();
  await page.locator("#steps [data-step-do=next]").click();
  await expect(page.locator('#markets [data-market="2"]')).toHaveAttribute("aria-pressed", "true");
  expect(await easy(page)).toBe(true);
});

test("the full desk is one press away, keeps the terms, and is remembered; so is the way back", async ({ page }) => {
  await page.goto(url("ae", "zh"));
  await page.locator('[data-ez="106"]').click();
  await page.locator("#viewPick [data-view=full]").click();
  await expect(page.locator("#list")).toBeVisible();
  await expect(page.locator("#wallWidth")).toHaveValue("106");
  await page.reload();
  await expect(page.locator("#list")).toBeVisible();
  await page.locator("#viewPick [data-view=easy]").click();
  await expect(page.locator("#list")).toBeHidden();
  await page.reload();
  await expect(page.locator("[data-ez]").first()).toBeVisible();
  // The guide's "go straight to the list" really shows it.
  await page.locator("#guideOpen").click();
  await page.locator(".guide-list").click();
  await expect(page.locator("#list")).toBeVisible();
});

test("a link to one tool, a list already worked on, or a search of one's own opens the full desk", async ({ page }) => {
  for (const q of ["?lang=zh&task=P", "?lang=zh&list=own", "?lang=zh&research=executive", "?lang=zh&view=full"]) {
    await page.goto(R + q);
    await expect(page.locator("#steps, #listGate, dialog[open]").first()).toBeAttached();
    await page.waitForTimeout(400);
    expect(await easy(page)).toBe(false);
  }
  await page.goto(`${R}?lang=zh&view=full`);
  await page.locator("#list [data-action=star]").first().click();
  await page.goto(url("ae", "zh"));
  await expect(page.locator("#list")).toBeVisible();
});


for (const lang of ["zh", "en"]) {
  test(`practice versus recommendation and UK hint · ${lang}`, async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await page.goto(url("uk",lang));
    await expect(page.locator(".ez-hint")).toHaveText(lang==="zh"?"換個做法，看看買家會怎麼問。":"Try another option and see what the buyer asks.");
    const recommended=await first(page);
    await page.locator('[data-ez="made"]').click();
    await expect(page.locator("#steps .ans-who strong")).toHaveText(recommended);
    await expect(page.locator("#steps [data-step-do=talk]")).not.toContainText(lang==="zh"?"獨立模擬":"Separate practice");
    await page.goto(url("jp",lang));
    await page.locator('[data-ez="300"]').click();
    await expect(page.locator("#steps .ans-who strong")).toHaveText("Daypack Tails Retail");
    await expect(page.locator("#steps [data-step-do=talk]")).toContainText(lang==="zh"?"獨立模擬":"Separate practice");
    await expect(page.locator("#steps [data-step-do=talk]")).toContainText("Pebble Paw Select");
    await expect(page.locator("#steps .ans-do small")).toContainText(lang==="zh"?"練習對象與上方推薦不同":"Practice buyer differs from the recommendation");
    await page.locator('[data-ez="100"]').click();
    await expect(page.locator("#steps .ans-who strong")).toHaveText("Pebble Paw Select");
    await expect(page.locator("#steps .ans-do small")).not.toContainText(lang==="zh"?"練習對象與上方推薦不同":"Practice buyer differs from the recommendation");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}
