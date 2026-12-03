import { expect, test } from "@playwright/test";
import { CLAIMDESK } from "../public/ai-lab/claimdesk.js";
import { NAV_CHAPTERS } from "../public/ai-lab/content.js";

const PAGE = "/ai-lab/";

test("Chapter 19 copy: zh and en match, and every draft line has a verdict, a reason and a fix", () => {
  expect(CLAIMDESK.zh.items.map((item) => item.id)).toEqual(CLAIMDESK.en.items.map((item) => item.id));
  expect(CLAIMDESK.zh.items).toHaveLength(9);
  for (const lang of ["zh", "en"]) {
    const copy = CLAIMDESK[lang];
    for (const item of copy.items) {
      expect(["ok", "limit", "no"]).toContain(item.verdict);
      expect(["copy", "video", "account"]).toContain(item.format);
      expect(item.text.length).toBeGreaterThan(4);
      expect(item.why.length).toBeGreaterThan(8);
      expect(item.fix.length).toBeGreaterThan(8);
    }
    expect(copy.words).toHaveLength(3);
    expect(copy.fixes).toHaveLength(6);
    expect(copy.ledger.rows).toHaveLength(3);
    expect(copy.flow.steps).toHaveLength(3);
    expect(copy.flow.byFormat).toHaveLength(3);
  }
  for (let i = 0; i < 9; i++) {
    expect(CLAIMDESK.zh.items[i].verdict).toBe(CLAIMDESK.en.items[i].verdict);
    expect(CLAIMDESK.zh.items[i].format).toBe(CLAIMDESK.en.items[i].format);
  }
  const verdicts = new Set(CLAIMDESK.zh.items.map((item) => item.verdict));
  expect([...verdicts].sort()).toEqual(["limit", "no", "ok"]);
});

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Chapter 19 ${lang} ${width}px: the claim desk gives a result for every draft and verdict`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${PAGE}?lang=${lang}`);
      const copy = CLAIMDESK[lang];

      await expect(page.locator("#c19")).toHaveCount(1);
      await expect(page.locator("#claimdesk-title")).toHaveText(copy.title);
      await expect(page.locator("#claimdesk-demo")).toHaveText(copy.demo);
      await expect(page.locator("#claimdesk-opening p")).toHaveCount(3);
      await expect(page.locator("#claimdesk-items input[type=radio]")).toHaveCount(9);
      await expect(page.locator("#claimdesk-verdicts input[type=radio]")).toHaveCount(3);
      await expect(page.locator("#claimdesk-result")).toHaveAttribute("data-state", "idle");
      await expect(page.locator("#claimdesk-result-body")).toContainText(copy.initial);

      // placement: after chapter 18, before Part III, with a rail dot and bridges either side
      await expect(page.locator("#rail [data-target='c19']")).toHaveCount(1);
      await expect(page.locator("#rail [data-target='c19'] .mono")).toHaveText("19");
      await expect(page.locator("#rail [data-target='c19']").evaluate((node) => node.previousElementSibling?.dataset.target)).resolves.toBe("c18");
      await expect(page.locator("#rail [data-target='c19']").evaluate((node) => node.nextElementSibling?.dataset.target)).resolves.toBe("part3");
      await expect(page.locator("#c18").evaluate((node) => node.nextElementSibling?.id)).resolves.toBe("c19");
      await expect(page.locator("#c19").evaluate((node) => node.nextElementSibling?.id)).resolves.toBe("part3");
      await expect(page.locator("#c18-to-c19")).toHaveText(copy.bridge);
      await expect(page.locator("#c19-to-part3")).toHaveText(copy.next);
      await expect(page.locator("#main .chapter[id^='c']")).toHaveCount(NAV_CHAPTERS.filter(({ id }) => /^c\d+$/.test(id)).length);

      // every draft with every verdict: the suggested verdict, the reason and the fix are shown
      for (const item of copy.items) {
        await page.locator(`#claimdesk-item-${item.id}`).check();
        for (const key of ["ok", "limit", "no"]) {
          await page.locator(`#claimdesk-verdict-${key}`).check();
          await expect(page.locator("#claimdesk-result")).toHaveAttribute("data-state", item.verdict);
          await expect(page.locator("#claimdesk-result-body .claimdesk-status")).toContainText(copy.verdicts[item.verdict]);
          await expect(page.locator("#claimdesk-result-body")).toContainText(item.why);
          await expect(page.locator("#claimdesk-result-body")).toContainText(item.fix);
          await expect(page.locator("#claimdesk-result-body")).toContainText(key === item.verdict ? copy.sameAsYou : copy.differs);
        }
      }

      // the claim that cannot be proven is never waved through
      await page.locator("#claimdesk-item-best").check();
      await page.locator("#claimdesk-verdict-ok").check();
      await expect(page.locator("#claimdesk-result")).toHaveAttribute("data-state", "no");

      // reveal
      await page.locator("#claimdesk-reveal-summary").click();
      await expect(page.locator("#claimdesk-reveal-summary")).toHaveText(copy.reveal);
      await expect(page.locator("#claimdesk-words li")).toHaveCount(3);
      await expect(page.locator("#claimdesk-fixes li")).toHaveCount(6);

      // ledger and the three gates
      await expect(page.locator("#claimdesk-ledger-rows li")).toHaveCount(3);
      await expect(page.locator("#claimdesk-steps li")).toHaveCount(3);
      await expect(page.locator("#claimdesk-formats .claimdesk-format")).toHaveCount(3);
      await expect(page.locator("#claimdesk-links a")).toHaveCount(2);
      await expect(page.locator("#claimdesk-links a").first()).toHaveAttribute("href", `/prototype/four-pitches/?lang=${lang}`);
      await expect(page.locator("#claimdesk-links a").nth(1)).toHaveAttribute("href", "#c18");

      // the page stays inside the viewport
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }
}

test("Chapter 19 follows the language switch", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh`);
  await expect(page.locator("#claimdesk-title")).toHaveText(CLAIMDESK.zh.title);
  await page.locator("#claimdesk-item-post").check();
  await page.locator("#claimdesk-verdict-ok").check();
  await expect(page.locator("#claimdesk-result")).toHaveAttribute("data-state", "ok");
  await page.evaluate(() => { document.documentElement.lang = "en"; });
  await expect(page.locator("#claimdesk-title")).toHaveText(CLAIMDESK.en.title);
  await expect(page.locator("#claimdesk-result")).toHaveAttribute("data-state", "ok");
  await expect(page.locator("#claimdesk-result-body .claimdesk-status")).toContainText(CLAIMDESK.en.verdicts.ok);
});
