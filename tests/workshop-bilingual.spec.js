import { expect, test } from '@playwright/test';
const tools = ['time-fit','payback','stock-left','bible-chart'];
const titles = ['Will it all fit before class ends?', 'How many uses until it pays back?', 'How many days are left?', 'Bible reading chart'];
const chinese = ['下課前做得完嗎？','用幾次才回本？','還夠用幾天？','讀經進度表'];
const setRange = (page, id, v) => page.locator(id).evaluate((el,n)=>{el.value=String(n);el.dispatchEvent(new Event('input',{bubbles:true}));},v);
const noHan = async page => {
  const text = await page.locator('main').innerText();
  expect(text.replace('繁體中文','')).not.toMatch(/[\u3400-\u9fff]/);
  const labels = await page.locator('main [aria-label], main [placeholder]').evaluateAll(els => els.filter(e=>e.id!=='workshop-language').map(e=>[e.getAttribute('aria-label'),e.getAttribute('placeholder')].join(' ')).join(' '));
  expect(labels).not.toMatch(/[\u3400-\u9fff]/);
};
const clickToggle = async (page, lang) => {await page.locator('#workshop-language').click();await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'en':'zh-Hant');};
for (const width of [390,1440]) for (const [i, slug] of tools.entries()) {
 test(`English workshop ${slug} ${width}: entry, results, live language switch, return`, async ({page})=>{
   await page.setViewportSize({width,height:900}); await page.emulateMedia({reducedMotion:'reduce'});
   await page.goto('/?lang=en&view=more');
   await expect(page.locator('#everyday-workshop')).not.toContainText('Chinese only for now');
   const link=page.locator(`#everyday-workshop a[href^="/prototype/${slug}/"]`);
   await expect(link).toHaveAttribute('href',new RegExp('lang=en'));
   const popup=page.waitForEvent('popup'); await link.click(); const work=await popup;
   await work.setViewportSize({width,height:900}); await work.waitForLoadState(); await expect(work.locator('h1')).toHaveText(titles[i]);
   await expect(work.locator('html')).toHaveAttribute('lang','en');
   await expect(work.locator('a[data-portfolio-return]')).toHaveAttribute('href',`/?lang=en&view=more#workshop-${slug}`);
   expect(await work.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   if(slug==='bible-chart') await work.evaluate(()=>document.querySelectorAll('details.tool').forEach(d=>d.open=true));
   await noHan(work);
   if(slug==='time-fit') {
     await expect(work.locator('#verdict-main')).toHaveText('5 min over');
     await expect(work.locator('#tasks input:not(.min)').first()).toHaveValue('Do homework');
     await work.locator('#tasks input:not(.min)').nth(1).fill('My own task');
     await work.locator('#tasks input.min').nth(2).fill('10'); await expect(work.locator('#verdict-main')).toHaveText('Fits exactly');
     await work.locator('#start').click(); await work.locator('#pause').click(); const clock=await work.locator('#clock').innerText();
     await clickToggle(work,'zh'); await expect(work.locator('#verdict-main')).toHaveText('剛好排得下');
     await expect(work.locator('#tasks input:not(.min)').first()).toHaveValue('寫作業');
     await expect(work.locator('#tasks input:not(.min)').nth(1)).toHaveValue('My own task');
     await expect(work.locator('#clock')).toHaveText(clock); await expect(work.locator('#pause')).toHaveText('繼續');
     await clickToggle(work,'en'); await expect(work.locator('#clock')).toHaveText(clock); await expect(work.locator('#pause')).toHaveText('Resume');
     await work.locator('#reset').click(); await work.locator('#left').fill('0'); await expect(work.locator('#verdict-main')).toHaveText('Enter the time left');
     await work.locator('#left').fill('45'); await work.locator('#tasks input.min').nth(0).fill('1.5'); await expect(work.locator('.badge.bad')).toContainText('whole number');
   }
   if(slug==='payback') {
     await expect(work.locator('#answer-main')).toHaveText('Break even after 60 uses');await expect(work.locator('#name')).toHaveValue('Vacuum flask');
     await setRange(work,'#uses',59);await expect(work.locator('#state')).toContainText('20 currency units left to break even');
     await setRange(work,'#uses',60);await expect(work.locator('#state')).toContainText('Exactly break even');
     await setRange(work,'#uses',70);await expect(work.locator('#state')).toContainText('200 currency units saved beyond cost');
     await work.locator('#name').fill('My mug'); await clickToggle(work,'zh');await expect(work.locator('#state')).toContainText('多省 200 元');
     await expect(work.locator('#name')).toHaveValue('My mug');await expect(work.locator('#uses')).toHaveValue('70');
     await clickToggle(work,'en'); await work.locator('#price').fill('1250');await expect(work.locator('#answer-main')).toHaveText('Break even after 63 uses');
     await work.locator('#per').fill('0');await expect(work.locator('#answer-main')).toHaveText('Enter the price and savings per use');await expect(work.locator('#per-help')).toContainText('above 0');
   }
   if(slug==='stock-left') {
     await expect(work.locator('#answer-main')).toHaveText('Enough for 16 days');await expect(work.locator('#name')).toHaveValue('Coffee beans');await expect(work.locator('#unit')).toHaveValue('g');
     await expect(work.locator('#answer-detail')).toContainText('in 11 days');
     await setRange(work,'#day',11);await expect(work.locator('#state')).toContainText('This is the reorder day');
     await setRange(work,'#day',13);await expect(work.locator('#state')).toContainText('Past the reorder deadline');
     await setRange(work,'#day',18);await expect(work.locator('#state')).toContainText('Out for 2 days');
     await work.locator('#name').fill('My item');await work.locator('#unit').fill('box');await clickToggle(work,'zh');await expect(work.locator('#name')).toHaveValue('My item');await expect(work.locator('#unit')).toHaveValue('box');await expect(work.locator('#day')).toHaveValue('18');
     await clickToggle(work,'en');await work.locator('#lead').fill('14');await expect(work.locator('#answer-detail')).toContainText('exactly your 2-day buffer');
     await work.locator('#lead').fill('17');await expect(work.locator('#answer-detail')).toContainText('gap of 1 day');
     await work.locator('#daily').fill('0');await expect(work.locator('#answer-main')).toHaveText('Enter all four numbers first');
   }
   if(slug==='bible-chart') {
     await expect(work.locator('details.book')).toHaveCount(66);await expect(work.locator('.cell')).toHaveCount(1189);
     await expect(work.locator('#book0 .cell').first()).toHaveAttribute('aria-label','Genesis chapter 1, unread');
     await expect(work.locator('#blankPdf')).toContainText('Chinese PDF');
     await work.locator('#book0 .cell').first().click();await work.locator('#book0 .cell').first().click();
     await work.locator('#start').fill('2026-01-01');await work.locator('#end').fill('2026-12-31');await expect(work.locator('#planMsg')).toContainText('365 days');
     await work.locator('#qBook').selectOption('7');await work.locator('#qTo').fill('4');await work.locator('#qRead').click();await expect(work.locator('#qMsg')).toContainText('Ruth chapters 1–4');
     const before=await work.evaluate(()=>localStorage.getItem('paulsTradecraft.bibleChart.v1'));
     await clickToggle(work,'zh');await expect(work.locator('#book0 .cell').first()).toHaveAttribute('aria-label','創世記 第 1 章，第二遍');await expect(work.locator('#qBook')).toHaveValue('7');await expect(work.locator('#qTo')).toHaveValue('4');await expect(work.locator('#planMsg')).toContainText('365 天');
     await clickToggle(work,'en');await expect(work.locator('#qMsg')).toContainText('Ruth chapters 1–4');await expect(work.locator('#readN')).toHaveText('5');expect(await work.evaluate(()=>localStorage.getItem('paulsTradecraft.bibleChart.v1'))).toBe(before);
     await work.locator('#qTo').fill('9');await work.locator('#qRead').click();await expect(work.locator('#qMsg')).toContainText('Choose chapters from 1 to 4');
     await work.locator('#importBox').fill('garbage');await work.locator('#importBtn').click();await expect(work.locator('#ioMsg')).toContainText('not a valid progress code');
   }
   await noHan(work);
   expect(await work.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   await clickToggle(work,'zh');await expect(work.locator('h1')).toHaveText(chinese[i]);
   await expect(work.locator('a[data-portfolio-return]')).toHaveAttribute('href',`/?lang=zh&view=more#workshop-${slug}`);
   await clickToggle(work,'en');await work.locator('a[data-portfolio-return]').click();await expect(work).toHaveURL(new RegExp(`lang=en&view=more#workshop-${slug}$`));await expect(work.locator(`#workshop-${slug}`)).toBeVisible();await work.close();
 });
}
