import { expect, test } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const output = resolve("output/playwright/street-corner-v03");
for (const lang of ["zh", "en"]) {
  for (const width of [390, 1440]) {
    test(`street visual revisit and evidence-led next move ${lang} ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(() => {
        window.__cardText = [];
        const fill = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function(text, ...args) {
          if (this.canvas.width === 1200) window.__cardText.push(String(text));
          return fill.call(this, text, ...args);
        };
      });
      const url = `/prototype/secrets-on-the-corner/?lang=${lang}&period=weekday`;
      await page.goto(url);
      await mkdir(output, { recursive: true });
      const prefix = `${lang}-${width}`;
      const image = page.locator('#scene-image');
      const suffix = width === 390 ? 'mobile' : 'desktop';
      async function checkArt(period, name) {
        await expect(page.locator('#scene')).toHaveAttribute('data-period', period);
        await expect.poll(() => image.evaluate((img, expected) => img.complete && img.naturalWidth > 0 && new URL(img.currentSrc).pathname.endsWith(expected), `${name}-${suffix}.webp`)).toBe(true);
      }
      async function notice(id) {
        await page.locator(`[data-clue="${id}"]`).click();
        await expect(page.locator('#field-note')).toBeVisible();
        await page.locator('#note-back').click();
      }
      await checkArt('weekday', 'queue');
      await page.screenshot({ path: resolve(output, `${prefix}-weekday.png`) });
      await page.locator('[data-impression="steady"]').click();
      for (const id of ['window', 'bags', 'queue', 'lamp']) await notice(id);
      await expect(page.locator('#scenario-comparison')).toBeHidden();
      await page.locator('#scenario-tools > summary').click();
      await page.locator('[data-scenario="weekend"]').click();
      await checkArt('weekend', 'weekend');
      await expect(page.locator('#scenario-preview-image')).toHaveAttribute('src','assets/weekend-desktop.webp');
      await expect(page.locator('#scenario-comparison')).toBeHidden();
      await page.locator('.scenario-return').click();
      await page.locator('#scene').scrollIntoViewIfNeeded();
      // The English prompt is longer on a phone; no hotspot may obstruct it.
      if (width === 390) {
        const prompt = await page.locator('.hero-prompt').boundingBox();
        for (const hotspot of await page.locator('.hotspot').all()) {
          const box = await hotspot.boundingBox();
          expect(box.x + box.width <= prompt.x || prompt.x + prompt.width <= box.x || box.y + box.height <= prompt.y || prompt.y + prompt.height <= box.y).toBe(true);
        }
      }
      await page.screenshot({ path: resolve(output, `${prefix}-weekend.png`) });
      await notice('queue');
      const comparison = page.locator('#scenario-comparison');
      await expect(comparison).toBeVisible();
      await expect(page.locator('#comparison-weekend')).toContainText(lang === 'zh' ? '隊伍比平日長' : 'longer than on the weekday');
      await expect(page.locator('#comparison-weekday-image')).toHaveAttribute('src', 'assets/queue-desktop.webp');
      await expect(page.locator('#comparison-weekend-image')).toHaveAttribute('src', 'assets/weekend-desktop.webp');
      for (const id of ['weekday','weekend']) await expect.poll(() => page.locator(`#comparison-${id}-image`).evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
      await comparison.screenshot({ path: resolve(output, `${prefix}-comparison.png`) });
      await page.locator('[data-question="reason"]').click();
      await expect(page.locator('#result-seen')).toContainText(lang === 'zh' ? '週末傍晚 · 隊伍' : 'Weekend evening · The line');
      await expect(page.locator('#result-seen')).not.toContainText(lang === 'zh' ? '週末傍晚 · 紙袋' : 'Weekend evening · Paper bags');
      await expect(page.locator('#result-seen')).toContainText(lang === 'zh' ? '平日傍晚 · 紙袋' : 'Weekday evening · Paper bags');
      await expect(page.locator('#next-move')).toHaveCount(0);
      await page.locator('#letter-open').click();
      await page.locator('#letter-compose').click();
      for (const id of ['spec', 'pay']) await page.locator(`[data-reply-question="${id}"]`).click();
      await page.locator('#reply-save').click();
      await expect(page.locator('#next-move')).toHaveCount(0);
      await page.locator('#letter-result-content .action-primary').click();
      const decision = page.locator('#next-move');
      await expect(decision).toBeVisible();
      await expect(decision.locator('.move-evidence')).toContainText(lang === 'zh' ? '提議每個月底結清' : 'Proposed month-end settlement');
      await expect(decision).toContainText(lang === 'zh' ? '還沒問到的事' : 'Still unasked');
      await expect(decision).toContainText(lang === 'zh' ? '還沒有定案' : 'are not settled');
      const choices = [];
      for (const id of ['trial','ask','hold']) {
        const button = page.locator(`[data-move="${id}"]`);
        if (width === 1440) { await button.focus(); await button.press('Enter'); } else { await button.click(); }
        await expect(button).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('#move-detail')).toContainText(lang === 'zh' ? '沒有下單、出貨或付款' : 'no order, shipment or payment');
        await expect(page.locator('#move-detail')).toContainText(lang === 'zh' ? '每次究竟要幾個' : 'How many, and which items');
        choices.push(await page.locator('#move-detail').innerText());
      }
      expect(new Set(choices).size).toBe(3);
      await page.locator('[data-move="ask"]').click();
      await decision.screenshot({ path: resolve(output, `${prefix}-decision.png`) });
      const downloadPromise = page.waitForEvent('download');
      await page.locator('#download').click();
      const download = await downloadPromise;
      const png = await readFile(await download.path());
      expect(png.readUInt32BE(16)).toBe(1200);
      const words = (await page.evaluate(() => window.__cardText)).join(lang === 'zh' ? '' : ' ').replace(/\s+/g, ' ');
      expect(words).toContain(lang === 'zh' ? '先補問關鍵條件' : 'Clarify key terms first');
      expect(words).toContain(lang === 'zh' ? '沒有下單、出貨或付款' : 'no order, shipment or payment');
      const other = lang === 'zh' ? 'en' : 'zh';
      await page.locator(`[data-lang="${other}"]`).click();
      await expect(page.locator('[data-move="ask"]')).toHaveAttribute('aria-pressed','true');
      await checkArt('weekend', 'weekend');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.locator('#letter-open').click();
      await page.locator('[data-reply-action="remove"][data-reply-id="pay"]').click();
      await page.locator('[data-reply-question="some"]').click();
      await page.locator('#reply-save').click();
      await expect(page.locator('#next-move')).toHaveCount(0);
      await page.locator('#letter-result-content .action-primary').click();
      await expect(page.locator('[data-move][aria-pressed="true"]')).toHaveCount(0);
      await page.locator('[data-move="trial"]').click();
      await expect(page.locator('#move-detail')).toContainText(other === 'zh' ? '價款與付款日期' : 'price and exact payment date');
      await page.locator('[data-scenario="weekday"]').click();
      await checkArt('weekday', 'queue');
      await expect(page.locator('#result')).toBeHidden();
      await expect(comparison).toBeVisible();
    });
  }
}
