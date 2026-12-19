import { expect, test } from "@playwright/test";
import { NAV_CHAPTERS, TEXT } from "../public/ai-lab/content.js";
import { COURSE } from "../public/ai-lab/course.js";

const lessonText = (l) => [l.name, l.term, ...l.story, ...l.alt, l.action,
  ...(l.figure ? [l.figure.caption, ...l.figure.head, ...l.figure.rows.flat()] : [l.flow.caption, ...l.flow.steps, l.flow.fail])].join("");

test("course data: four lessons, each within 400 Chinese characters, zh and en in step", () => {
  for (const lang of ["zh", "en"]) {
    expect(COURSE[lang].lessons).toHaveLength(4);
    expect(COURSE[lang].nets).toHaveLength(2);
    expect(COURSE[lang].sheet.items).toHaveLength(5);
  }
  for (const l of COURSE.zh.lessons) {
    expect(lessonText(l).length, l.name).toBeLessThanOrEqual(400);
    expect(l.name, "lesson names use no technical terms").not.toMatch(/[A-Za-z]/);
    expect(l.action.length).toBeGreaterThan(0);
  }
  expect(NAV_CHAPTERS.map((c) => c.id).slice(-3)).toEqual(["c24", "c25", "latest"]);
  expect(TEXT.zh.rail).toHaveLength(NAV_CHAPTERS.length);
  expect(TEXT.en.rail).toHaveLength(NAV_CHAPTERS.length);
});

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`Chapter 24 course: ${lang} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto(`/ai-lab/?lang=${lang}`);
      const x = COURSE[lang];
      await expect(page.locator("#c24-title")).toHaveText(x.title);
      await expect(page.locator("#c24 .course-lesson")).toHaveCount(4);
      await expect(page.locator("#c24 .course-action")).toHaveCount(4);
      await expect(page.locator("#c24 .course-alt")).toHaveCount(8);
      await expect(page.locator("#c24 .course-net")).toHaveCount(2);
      await expect(page.locator("#course-sheet input[type=checkbox]")).toHaveCount(5);
      await expect(page.locator("#rail .rail-dot")).toHaveCount(NAV_CHAPTERS.length);
      const order = await page.evaluate(() => {
        const ids = [...document.querySelectorAll("main > section")].map((s) => s.id);
        return [ids.indexOf("c23"), ids.indexOf("c24"), ids.indexOf("latest")];
      });
      expect(order[0]).toBeGreaterThan(-1);
      expect(order[1]).toBeGreaterThan(order[0]);
      expect(order[2]).toBeGreaterThan(order[1]);
      await page.locator("#c24").scrollIntoViewIfNeeded();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      const box = page.locator("#course-check-3");
      await box.check();
      await expect(box).toBeChecked();
      await expect(page.locator("#course-print")).toHaveText(x.sheet.print);
    });
  }
}

test("course: switching language rewrites the chapter", async ({ page }) => {
  await page.goto("/ai-lab/?lang=zh");
  await expect(page.locator("#c24-title")).toHaveText(COURSE.zh.title);
  await page.evaluate(() => { document.documentElement.lang = "en"; });
  await expect(page.locator("#c24-title")).toHaveText(COURSE.en.title);
});
