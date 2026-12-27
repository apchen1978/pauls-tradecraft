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
    await expect(page.locator('.cp-deck-grid button')).toHaveCount(8);
    // Paul 2026-12-25: the backpack comes first and is what the page opens on, then wallcovering
    expect(await page.locator('[data-product]').evaluateAll(items => items.map(i => i.dataset.product))).toEqual(['backpack', 'wallcovering', 'curtain']);
    await expect(page.locator('[data-product=backpack]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.cp-callouts')).toBeVisible();

    // The finished deck: files to take away, and slides that enlarge, page with keys and hand the focus back
    for (const type of ['pdf', 'pptx']) {
      const link = page.locator(`.cp-deck-files a[href$="-${lang}.${type}"]`);
      const file = await page.request.get(new URL(await link.getAttribute('href'), page.url()).href);
      expect(file.ok()).toBe(true);
      expect((await file.body()).subarray(0, 2).toString()).toBe(type === 'pdf' ? '%P' : 'PK');
      expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    await page.locator('[data-slide="6"]').click();
    const view = page.locator('#cpDeckView');
    await expect(view).toBeVisible();
    await expect(view.locator('img')).toHaveAttribute('src', new RegExp(`${lang}-07-1600`));
    await page.keyboard.press('ArrowRight');
    await expect(view.locator('#deckViewCount')).toHaveText('8 / 8');
    await expect(view.locator('#deckViewNext')).toBeDisabled();
    await expect.poll(() => view.locator('img').evaluate(i => i.naturalWidth)).toBe(1600);
    const shown = await view.boundingBox();
    expect(shown.x >= 0 && shown.x + shown.width <= width && shown.y >= 0).toBe(true);
    await fit();
    await page.keyboard.press('Escape');
    await expect(view).toBeHidden();
    await expect(page.locator('[data-slide="7"]')).toBeFocused();
    await fit();

    // 2) Switch product & channel + enter custom brand/MOQ override
    await page.locator('[data-product=curtain]').click();
    await page.locator('[data-channel=distributor]').click();
    await page.locator('#inBrand').fill('Solstice Textiles');
    await page.locator('#inMoq').fill('250 pairs');
    await expect(page.locator('.cp-slide-hero')).toContainText('Solstice Textiles');

    // The backpack is the one product shown as a cutout with callouts; the others keep their room photo
    await expect(page.locator('.cp-callouts')).toHaveCount(0);
    await page.locator('[data-product=backpack]').click();
    const callouts = page.locator('.cp-callouts');
    await expect(callouts).toContainText('Solstice Textiles');
    await expect(callouts.locator('li')).toHaveCount(3);
    await expect.poll(() => callouts.locator('img').evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true);
    // each mark sits on the bag itself, not on the paper beside it
    const onBag = await callouts.evaluate((figure, phone) => {
      const img = figure.querySelector('img'), box = img.getBoundingClientRect(), canvas = document.createElement('canvas');
      canvas.width = canvas.height = 300; const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, 300, 300);
      return [...figure.querySelectorAll(phone ? '.cp-dot' : 'circle')].map(mark => {
        const r = mark.getBoundingClientRect(), x = (r.left + r.width / 2 - box.left) / box.width * 300, y = (r.top + r.height / 2 - box.top) / box.height * 300;
        return ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data[3];
      });
    }, width === 390);
    expect(onBag).toEqual(width === 390 ? [255, 255, 255, 255] : [255, 255, 255]); // the phone marks both side pockets
    const bag = await callouts.locator('.cp-callout-bag').boundingBox();
    for (const label of await callouts.locator('li').all()) { // no label covers the picture
      const box = await label.boundingBox();
      expect(box.x + box.width <= bag.x + 1 || box.x >= bag.x + bag.width - 1 || box.y >= bag.y + bag.height - 1).toBe(true);
    }
    await fit();
    await page.locator('[data-product=curtain]').click();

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

for (const width of [390, 1440]) for (const lang of ['zh', 'en']) {
  test(`Commercial Pack · ${width} ${lang}: buyer checks stay tied to this brief`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/commercial-pack/?lang=' + lang);
    const summary = page.locator('#checkRelease');
    const status = page.locator('#releaseStatus');
    await expect(summary).toBeInViewport({ ratio: 1 });
    await expect(status).toContainText(lang === 'zh' ? '規格卡' : 'spec sheet');
    await summary.press('Enter');
    const tab = page.locator('[data-tab=gate]');
    await expect(tab).toBeFocused();
    await expect(page.locator('.cp-gate-banner')).toBeInViewport({ ratio: 1 });
    const checks = page.locator('[data-gate]');
    for (let i = 0; i < 4; i++) {
      await checks.nth(i).check();
      await expect(summary).toContainText((i + 1) + '/4');
      await expect(status.locator('strong')).toHaveText(await page.locator('.cp-gate-banner strong').innerText());
    }
    await page.locator('[data-product=wallcovering]').click();
    await expect(summary).toContainText('0/4');
    await checks.first().check();
    await page.locator('[data-channel=hospitality]').click();
    await expect(page.locator('#channelChecks')).toContainText('0/4');
    await page.locator('[data-tab=spec]').click();
    await page.locator('#channelChecks').click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await checks.first().check();
    await page.locator('#inMarket').fill('Sample market');
    await expect(summary).toContainText('0/4');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

for (const lang of ['zh', 'en']) {
  test(`Commercial Pack · ${lang}: the first visible action is ready for a tap`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    let release;
    const loading = new Promise(resolve => { release = resolve; });
    await page.route('**/commercial-pack/pack-data.js*', async route => {
      await loading;
      await route.continue();
    });
    await page.goto('/commercial-pack/?lang=' + lang, { waitUntil: 'commit' });
    const action = page.locator('#checkRelease');
    try {
      await expect(page.locator('#packLoading')).toBeVisible();
      await expect(page.locator('.cp-bar')).toBeHidden();
      await expect(action).toBeHidden();
      await expect(action).toBeDisabled();
    } finally {
      release();
    }
    await expect(action).toBeVisible();
    await expect(action).toContainText(lang === 'en' ? 'Review sample checks' : '查看試單把關表');
    await action.click();
    await expect(page.locator('.cp-gate-banner')).toBeInViewport();
    await expect(page.locator('#packLoading')).toHaveCount(0);
  });
}

for (const width of [390, 1440]) for (const lang of ['zh', 'en']) {
  test(`delivery review feeds the next checklist · ${lang} ${width}`, async ({page}) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const at = selector => page.locator(selector);
    await page.setViewportSize({width,height:width===390?844:900});
    await page.goto('/commercial-pack/?lang='+lang);
    const summary = at('#deliveryReview summary');
    const release = at('#checkRelease');
    await release.click();
    await at('[data-gate=entity]').check();
    await summary.press('Enter');
    await expect(at('[data-scope]')).toHaveText(lang === 'zh'
      ? '商務訂製筆電背包 · 品牌專賣與展間'
      : 'Structured Corporate Laptop Backpack · Brand Retail & Showroom');
    await at('[data-incident=late]').click();
    await at('[data-incident=change]').click();
    await expect(at('[data-preview] li')).toHaveCount(3);
    await expect(release).toContainText('1/4');
    await at('[data-apply]').click();
    await expect(at('[data-tab=gate]')).toBeFocused();
    await expect(release).toContainText('0/7');
    const basic = at('[data-gate]');
    for (let i=0; i<4; i++) await basic.nth(i).check();
    await expect(at('.cp-gate-banner')).not.toHaveClass(/is-ready/);
    await expect(at('#releaseStatus')).toContainText(lang==='zh'?'補查':'delivery checks');
    const extra = at('[data-delivery]');
    for (let i=0; i<3; i++) await extra.nth(i).check();
    await expect(release).toContainText('7/7');
    await expect(at('.cp-gate-banner')).toHaveClass(/is-ready/);
    await page.evaluate(()=>{ window.print = () => {}; });
    await at('#printPack').click();
    await expect(at('#cpPrintReport')).toContainText(lang==='zh'?'最晚收樣日':'sample deadline');
    await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
    await at('[data-lang='+(lang==='zh'?'en':'zh')+']').click();
    await expect(release).toContainText('7/7');
    await at('#inBrand').fill('Example');
    await expect(release).toContainText('0/7');
    await at('[data-channel=distributor]').click();
    await expect(release).toContainText('0/4');
    await at('[data-channel=showroom]').click();
    await expect(release).toContainText('0/7');
    await extra.first().check();
    await page.reload();
    await expect(release).toContainText('0/7');
    await at('[data-product=curtain]').click();
    await expect(release).toContainText('0/4');
    await at('[data-product=backpack]').click();
    await summary.click();
    await at('[data-clear]').click();
    await expect(release).toContainText('0/4');
    await expect(extra).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    expect(errors).toEqual([]);
  });
}
