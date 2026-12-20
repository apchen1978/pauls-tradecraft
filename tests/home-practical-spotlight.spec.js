import { expect, test } from "@playwright/test";

for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`practical demos are directly accessible near the main work in ${lang} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 880 });
      await page.goto(`/?lang=${lang}#practical-featured`);
      const group = page.locator("#practical-featured");
      await expect(group.getByRole("heading", {level: 2})).toBeVisible();
      await expect(group.locator("details")).toHaveCount(0);
      await expect(group.locator("li > a")).toHaveCount(2);
      const mori = group.locator('[data-practical-spotlight="practical-mori"] a');
      const tea = group.locator('[data-practical-spotlight="practical-tea-concierge"] a');
      await expect(mori).toHaveAttribute("href", "https://apchen1978.github.io/mori-soft-furnishing-v2/");
      await expect(mori).toHaveAttribute("target", "_blank");
      await expect(tea).toHaveAttribute("href", `/prototype/alishan-tea-concierge/?lang=${lang}`);
      const positions = await page.evaluate(() =>
        ["selected-works", "practical-featured", "showcase", "explore-work"].map((id) =>
          document.getElementById(id).getBoundingClientRect().top,
        ),
      );
      expect(positions).toEqual([...positions].sort((a, b) => a - b));
      expect(await group.evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(width);
      const original = page.locator("#practical-works");
      await expect(original.locator('a[href="#practical-featured"]')).toHaveCount(1);
      await expect(original.locator("li > article")).toHaveCount(4);
      await expect(group.getByRole("img")).toHaveCount(0); // decorative art is not announced
      await tea.click();
      await expect(page).toHaveURL(new RegExp(`/prototype/alishan-tea-concierge/\\?lang=${lang}$`));
    });
  }
}
