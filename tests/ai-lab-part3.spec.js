import { expect, test } from "@playwright/test";
import { PART_THREE } from "../public/ai-lab/adoption.js";
import { NAV_CHAPTERS, TEXT } from "../public/ai-lab/content.js";

const PAGE = "/ai-lab/";

test("Part III: both languages carry the same structure and no rule-breaking words", () => {
  expect(Object.keys(PART_THREE.zh)).toEqual(Object.keys(PART_THREE.en));
  for (const id of ["c19", "c20", "c21", "c22"]) {
    expect(Object.keys(PART_THREE.zh[id]).sort()).toEqual(Object.keys(PART_THREE.en[id]).sort());
  }
  expect(PART_THREE.zh.c20.stages).toHaveLength(5);
  expect(PART_THREE.en.c20.stages).toHaveLength(5);
  expect(PART_THREE.zh.c20.next).toHaveLength(5);
  expect(PART_THREE.zh.c22.scenarios).toHaveLength(PART_THREE.en.c22.scenarios.length);
  expect(NAV_CHAPTERS.map(({ id }) => id).slice(-6)).toEqual(["part3", "c19", "c20", "c21", "c22", "latest"]);
  expect(TEXT.zh.rail).toHaveLength(NAV_CHAPTERS.length);
  expect(TEXT.en.rail).toHaveLength(NAV_CHAPTERS.length);

  // site rules: say "decision-maker" (負責人), never 老闆 / "boss"; no result or ROI claims, no digits-with-multiplier claims
  const text = JSON.stringify(PART_THREE, (key, value) => (typeof value === "function" ? "" : value));
  expect(text).not.toMatch(/老闆|前職|ROI|\bboss\b/i);
  expect(text).not.toMatch(/[0-9]+\s*倍|[0-9]+x\b|三個人/);
});

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Part III ${lang} ${width}px: placement, stage panel, sandbox and Plan A/B work`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${PAGE}?lang=${lang}`);
      const copy = PART_THREE[lang];

      // placement: chapter 18 -> Part III -> 19..22 -> latest, each with a rail dot
      await expect(page.locator("#c18").evaluate((node) => node.nextElementSibling?.id)).resolves.toBe("part3");
      await expect(page.locator("#part3").evaluate((node) => node.nextElementSibling?.id)).resolves.toBe("c19");
      await expect(page.locator("#c22").evaluate((node) => node.nextElementSibling?.id)).resolves.toBe("latest");
      for (const id of ["part3", "c19", "c20", "c21", "c22"]) await expect(page.locator(`#rail [data-target='${id}']`)).toHaveCount(1);
      await expect(page.locator("#part3-title")).toHaveText(copy.part.title);
      await expect(page.locator("#c19-title")).toHaveText(copy.c19.title);
      await expect(page.locator("#c19-demo")).toHaveText(copy.c19.demo);
      await expect(page.locator("#c18-to-part3")).toHaveCount(1);
      await expect(page.locator("#main .chapter[id^='c']")).toHaveCount(NAV_CHAPTERS.filter(({ id }) => /^c\d+$/.test(id)).length);

      // chapter 19: the same chain in two states, two human-check gates on the connected one
      await expect(page.locator("#c19 .p3-chain-a .p3-node")).toHaveCount(copy.c19.roles.length);
      await expect(page.locator("#c19 .p3-chain-b .p3-node")).toHaveCount(copy.c19.roles.length);
      await expect(page.locator("#c19 .p3-chain-b .p3-gate")).toHaveCount(2);
      await expect(page.locator("#c19 .p3-lever")).toHaveCount(3);

      // chapter 20: stage panel follows the chosen stage
      await expect(page.locator("#p3-stage-panel h4")).toContainText(copy.c20.stages[0].name);
      await page.locator("#p3-stage-3").check({ force: true });
      await expect(page.locator("#p3-stage-panel h4")).toContainText(copy.c20.stages[3].name);
      await expect(page.locator("#p3-stage-panel")).toContainText(copy.c20.stages[3].snag);

      // sandbox: idle first, then a rule-based walk-through
      await expect(page.locator("#p3-result")).toHaveAttribute("data-state", "idle");
      await page.locator("#p3-func-purchasing").check({ force: true });
      await page.locator("#p3-func-data").check({ force: true });
      await page.locator("#p3-now-2").check({ force: true });
      await expect(page.locator("#p3-result")).toHaveAttribute("data-state", "done");
      await expect(page.locator("#p3-result")).toContainText(copy.c20.next[2].title);
      await expect(page.locator("#p3-result")).toContainText(copy.c20.pairTips["purchasing-data"]);
      await expect(page.locator("#p3-result li")).toHaveCount(3);
      // an early stage does not push a hand-off yet
      await page.locator("#p3-now-0").check({ force: true });
      await expect(page.locator("#p3-result")).toContainText(copy.c20.handoffEarly);
      // non-adjacent functions get the plain fallback
      await page.locator("#p3-now-3").check({ force: true });
      await page.locator("#p3-func-data").uncheck({ force: true });
      await page.locator("#p3-func-design").check({ force: true });
      await expect(page.locator("#p3-result")).toContainText(copy.c20.handoffNone);

      // chapter 21: three levels, six loop steps, put/keep lists, link to chapter 18
      await expect(page.locator("#c21 .p3-step")).toHaveCount(3);
      await expect(page.locator("#c21 .p3-wheel-item")).toHaveCount(6);
      await expect(page.locator("#c21 .p3-list-put li")).toHaveCount(copy.c21.put.length);
      await expect(page.locator("#c21 .p3-list-keep li")).toHaveCount(copy.c21.keep.length);
      await expect(page.locator("#c21 .p3-inline-link")).toHaveAttribute("href", "#c18");

      // chapter 22: every scenario shows Plan A, Plan B and the limit
      for (const scenario of copy.c22.scenarios) {
        await page.locator(`#p3-scn-${scenario.id}`).check({ force: true });
        await expect(page.locator("#p3-scenario .p3-plan-a")).toContainText(scenario.a);
        await expect(page.locator("#p3-scenario .p3-plan-b")).toContainText(scenario.b);
        await expect(page.locator("#p3-scenario .p3-plan-limit")).toContainText(scenario.limit);
      }
      await expect(page.locator("#c22 .p3-open")).toHaveCount(1);

      // no horizontal overflow
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test("Part III: language switch rewrites the chapters without losing the sandbox choice", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh`);
  await page.locator("#p3-now-1").check({ force: true });
  await expect(page.locator("#p3-result")).toHaveAttribute("data-state", "done");
  await page.evaluate(() => { document.documentElement.lang = "en"; });
  await expect(page.locator("#c19-title")).toHaveText(PART_THREE.en.c19.title);
  await expect(page.locator("#p3-result")).toContainText(PART_THREE.en.c20.next[1].title);
});

for (const lang of ["zh", "en"]) {
  test(`Part III ${lang}: the decision-maker route leads here, and the data block is the short version`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${PAGE}?lang=${lang}`);
    const copy = PART_THREE[lang];

    // the 15-minute route ends at Part III, and the data question points to the short block
    const last = page.locator("#fast-route-steps a").last();
    await expect(last).toHaveAttribute("href", "#part3");
    await expect(last.locator(".fast-label")).toHaveText(TEXT[lang].fastRoute.company);
    await expect(page.locator("#question-route-steps a").nth(1)).toHaveAttribute("href", "#p3-data");

    // Part III intro names itself as the decision-maker's way in; Part II points here
    await expect(page.locator("#part3-intro p").first()).toHaveText(copy.part.intro[0]);
    await expect(page.locator("#part2-intro p").nth(1)).toContainText(lang === "zh" ? "第三部" : "Part III");

    // chapter 20 points the first step at the existing five steps
    await expect(page.locator("#c20 .p3-start a")).toHaveAttribute("href", "#adopt");

    // chapter 21: five classes, five rules, one masking example, a link to the detailed desk
    await expect(page.locator("#p3-data .p3-classes li")).toHaveCount(5);
    await expect(page.locator("#p3-data .p3-principles li")).toHaveCount(5);
    await expect(page.locator("#p3-data details summary")).toHaveText(copy.c21.maskTitle);
    await expect(page.locator("#p3-data .p3-inline-link")).toHaveAttribute("href", "#c18");

    // chapter 18 keeps the detailed desk and says it is the detailed version
    await expect(page.locator("#datadesk-opening p").nth(2)).toContainText(lang === "zh" ? "第 21 章" : "chapter 21");
  });
}
