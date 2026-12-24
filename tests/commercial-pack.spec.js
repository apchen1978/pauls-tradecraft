import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

for (const width of [1440, 390]) for (const lang of ['zh', 'en']) {
  test(`Commercial Pack Studio · ${width} ${lang}: deck-to-pack flow, gate, JSON export and A4 print`, async ({ page }) => {
    const issues = [];
    page.on('pageerror', e => issues.push('pageerror:' + e.message));
    page.on('console', m => { if (m.type() === 'error') issues.push('console:' + m.text()); });

    await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
    const fit = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    // 1) Navigate from /editorial-pitch/ into /commercial-pack/
    await page.goto('/editorial-pitch/?lang=' + lang);
    await expect(page.locator('#packLink')).toBeVisible();
    await page.locator('#packLink').click();
    await expect(page).toHaveURL(new RegExp('/commercial-pack/\\?lang=' + lang));
    await expect(page.locator('.cp-story-card')).toHaveCount(8);
    await fit();

    // 2) Switch product & channel + enter custom brand/MOQ override
    await page.locator('[data-product=curtain]').click();
    await page.locator('[data-channel=distributor]').click();
    await page.locator('#inBrand').fill('Solstice Textiles');
    await page.locator('#inMoq').fill('250 pairs');
    await expect(page.locator('.cp-slide-hero')).toContainText('Solstice Textiles');

    // 3) Inspect Spec Sheet (Part 02) & First-Contact Checklist (Part 03)
    await page.locator('[data-tab=spec]').click();
    const open = page.locator('.cp-spec-group.is-unknown');
    await expect(page.locator('.cp-spec-group')).toHaveCount(3);
    await expect(page.locator('#panel-spec .cp-spec-lead')).toContainText('3');
    await expect(open.locator('td')).toHaveCount(3);
    await expect(open).toContainText('OEKO-TEX'); // a demo product has no report yet, so it is never listed as set
    // the value column stays readable: at least 200 px wide on a phone
    for (const cell of await page.locator('#panel-spec td').all()) expect((await cell.boundingBox()).width).toBeGreaterThanOrEqual(200);
    await expect(page.locator('#panel-spec')).toContainText(/250\spairs/);
    await fit();

    await page.locator('[data-tab=contact]').click();
    const contact = page.locator('#panel-contact');
    await expect(contact.locator('.cp-contact-rows tr')).toHaveCount(4);
    await expect(contact.locator('.cp-cadence li')).toHaveCount(3);
    await expect(contact).not.toContainText('Subject:');
    for (const cell of await contact.locator('td').all()) expect((await cell.boundingBox()).width).toBeGreaterThanOrEqual(200);
    await fit();

    // 4) Interactive Sample Gate (Part 04)
    await page.locator('[data-tab=gate]').click();
    await expect(page.locator('.cp-gate-banner')).toHaveClass(/is-hold/);
    await page.locator('[data-gate=entity]').check();
    await expect(page.locator('.cp-gate-banner')).toHaveClass(/is-catalogue/);
    await page.locator('[data-gate=compliance]').check();
    await page.locator('[data-gate=approver]').check();
    await page.locator('[data-gate=boundary]').check();
    await expect(page.locator('.cp-gate-banner')).toHaveClass(/is-ready/);
    await fit();

    // 5) Export Brief JSON download
    const dlPromise = page.waitForEvent('download');
    await page.locator('#exportJson').click();
    const dl = await dlPromise;
    const raw = await readFile(await dl.path(), 'utf8');
    const json = JSON.parse(raw);
    expect(json.schemaVersion).toBe('commercial-pack.v1');
    expect(json.brand).toBe('Solstice Textiles');
    expect(json.deckStoryboard).toHaveLength(8);

    // 6) Verify A4 print report renders cleanly in print media
    await page.evaluate(() => { window.print = () => {}; });
    await page.locator('#printPack').click();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#cpPrintReport')).toBeVisible();
    await expect(page.locator('#cpPrintReport')).toContainText('Solstice Textiles');
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));

    expect(issues).toEqual([]);
  });
}
