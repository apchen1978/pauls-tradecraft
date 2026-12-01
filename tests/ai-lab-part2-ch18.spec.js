import { expect, test } from "@playwright/test";
import { DATADESK } from "../public/ai-lab/datadesk.js";
import { NAV_CHAPTERS } from "../public/ai-lab/content.js";

const PAGE = "/ai-lab/";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Chapter 18 ${lang} ${width}px: the data desk gives a result for every document and place`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`${PAGE}?lang=${lang}`);
      const copy = DATADESK[lang];

      await expect(page.locator("#c18")).toHaveCount(1);
      await expect(page.locator("#datadesk-title")).toHaveText(copy.title);
      await expect(page.locator("#datadesk-demo")).toHaveText(copy.demo);
      await expect(page.locator("#datadesk-opening p")).toHaveCount(3);
      await expect(page.locator("#datadesk-items input[type=radio]")).toHaveCount(16);
      await expect(page.locator("#datadesk-places input[type=radio]")).toHaveCount(4);
      await expect(page.locator("#datadesk-result")).toHaveAttribute("data-state", "idle");
      await expect(page.locator("#datadesk-result-body")).toContainText(copy.initial);

      // placement: after chapter 17, before the latest notes, with a rail dot and a bridge from 17
      await expect(page.locator("#rail [data-target='c18']")).toHaveCount(1);
      await expect(page.locator("#rail [data-target='c18'] .mono")).toHaveText("18");
      await expect(page.locator("#rail [data-target='c18']").evaluate((node) => node.previousElementSibling?.dataset.target)).resolves.toBe("c17");
      await expect(page.locator("#c17").evaluate((node) => node.nextElementSibling?.id)).resolves.toBe("c18");
      // Part III now sits between chapter 18 and the latest notes
      await expect(page.locator("#c18").evaluate((node) => node.nextElementSibling?.id)).resolves.toBe("part3");
      await expect(page.locator("#c17-to-c18")).toHaveText(copy.bridge);
      await expect(page.locator("#main .chapter[id^='c']")).toHaveCount(NAV_CHAPTERS.filter(({ id }) => /^c\d+$/.test(id)).length);

      // every cell of the matrix produces the written status and sentence
      for (const item of copy.items) {
        for (const place of copy.places) {
          await page.locator(`#datadesk-item-${item.id}`).check();
          await page.locator(`#datadesk-place-${place.id}`).check();
          const [status, line] = copy.matrix[item.cls][place.id];
          await expect(page.locator("#datadesk-result")).toHaveAttribute("data-state", status);
          await expect(page.locator("#datadesk-result-body .datadesk-status")).toHaveText(copy.statuses[status]);
          await expect(page.locator("#datadesk-result-body")).toContainText(line);
          await expect(page.locator("#datadesk-result-body")).toContainText(item.why);
        }
      }

      // the rule that matters most: confidential data never gets a "fine" in a personal account
      await page.locator("#datadesk-item-quote").check();
      await page.locator("#datadesk-place-personal").check();
      await expect(page.locator("#datadesk-result")).toHaveAttribute("data-state", "no");
      await page.locator("#datadesk-place-company").check();
      await expect(page.locator("#datadesk-result")).toHaveAttribute("data-state", "cond");
      await expect(page.locator("#datadesk-result-body")).toContainText(copy.items.find((item) => item.id === "quote").fix);

      // passwords and keys: no place is fine except not putting them in AI at all
      for (const id of ["keys", "login"]) {
        await page.locator(`#datadesk-item-${id}`).check();
        for (const place of ["personal", "company", "private"]) {
          await page.locator(`#datadesk-place-${place}`).check();
          await expect(page.locator("#datadesk-result")).toHaveAttribute("data-state", "no");
        }
        await page.locator("#datadesk-place-none").check();
        await expect(page.locator("#datadesk-result")).toHaveAttribute("data-state", "ok");
      }
      expect(Object.keys(copy.classes)).toEqual(["public", "internal", "confidential", "personal", "secret"]);

      // reveal
      await page.locator("#datadesk-reveal > summary").click();
      await expect(page.locator("#datadesk-reveal > summary")).toHaveText(copy.reveal);
      await expect(page.locator("#datadesk-classes li")).toHaveCount(5);
      await expect(page.locator("#datadesk-quick li")).toHaveCount(3);
      await expect(page.locator("#datadesk-quick-title")).toHaveText(copy.quickTitle);
      await expect(page.locator("#datadesk-principles li")).toHaveText(copy.principles);
      await expect(page.locator("#datadesk-links a")).toHaveCount(2);

      // the page stays inside the viewport
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }
}

test("Chapter 18 follows the language switch", async ({ page }) => {
  await page.goto(`${PAGE}?lang=zh`);
  await expect(page.locator("#datadesk-title")).toHaveText(DATADESK.zh.title);
  await page.locator("#datadesk-item-cost").check();
  await page.locator("#datadesk-place-private").check();
  await expect(page.locator("#datadesk-result")).toHaveAttribute("data-state", "ok");
  await page.evaluate(() => { document.documentElement.lang = "en"; });
  await expect(page.locator("#datadesk-title")).toHaveText(DATADESK.en.title);
  await expect(page.locator("#datadesk-result")).toHaveAttribute("data-state", "ok");
  await expect(page.locator("#datadesk-result-body .datadesk-status")).toHaveText(DATADESK.en.statuses.ok);
});
