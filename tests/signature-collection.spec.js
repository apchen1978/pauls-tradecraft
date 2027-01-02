import {test,expect} from '@playwright/test';

for(const lang of ['zh','en'])for(const [width,height] of [[320,740],[390,844],[1440,900]]) {
 test('Signature collection and curtain study '+lang+' '+width,async({browser})=>{
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,reducedMotion:width===1440?"no-preference":"reduce"});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const hit=(s,n=0)=>width<500?page.locator(s).nth(n).tap():page.locator(s).nth(n).press('Enter');
  await page.goto('/?lang='+lang,{waitUntil:'networkidle'});
  const cards=page.locator('#signature a');
  await expect(cards).toHaveCount(3);
  await expect(cards.locator('strong')).toHaveText(['How I think.','How I communicate.','How I imagine.']);
  await expect(cards.nth(0)).toHaveAttribute('href','/prototype/trade-radar/?lang='+lang+'&product=ae&case=corridor');
  await expect(cards.nth(1)).toHaveAttribute('href','https://apchen1978.github.io/well-said/codex/negotiation.html');
  await expect(cards.nth(1)).toHaveAttribute('rel','noopener noreferrer');
  await expect(cards.nth(2)).toHaveAttribute('href','/?lang='+lang+'&view=arts');
  for(const a of await cards.all()){
   await a.locator('img').evaluate(im=>im.decode());
   if(width>=390)await expect(a).toBeInViewport({ratio:1});
  }
  const fit=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
  await fit();
  await hit('.signature-link a');
  await expect(page.locator('#signature-title')).toBeInViewport();
  if(width===1440)await expect.poll(()=>page.locator('#signature-story').evaluate(el=>Math.round(el.getBoundingClientRect().top))).toBe(88);
  const out=page.locator('.sig-outcome');
  await expect(out).not.toContainText(/\d/);
  await hit('.sig-choice button',0);
  await expect(out).toContainText('54');
  await expect(page.locator('.sig-shelf [aria-pressed=true]')).toHaveText(lang==='zh'?'雨傘':'Umbrella');
  await hit('.sig-shelf button',0);
  await hit('.sig-choice button',0);
  await expect(out).toContainText('261.9 cm');
  await hit('.sig-choice button',1);
  await expect(out).toContainText('270.63 cm');
  await expect(out).toContainText(lang==='zh'?'估算在允收範圍內':'Within tolerance');
  await hit('.sig-choice button',4);
  await expect(out).toContainText('265.05 cm');
  await hit('.sig-go button');
  await expect(out).toContainText('compare the two quotes');
  await hit('.sig-choice button',1);
  await expect(out).toContainText('fabric and freight');
  await fit();
  await hit('.sig-go button');
  const pic=page.locator('.sig-picture img');
  await pic.evaluate(im=>im.decode());
  await hit('.sig-choice button',1);
  await expect(pic).toHaveAttribute('src',/blue-hour/);
  await pic.evaluate(im=>im.decode());
  await fit();
  await hit('.sig-go button');
  await expect(out).toContainText('265.05 cm');
  await hit('.sig-go a');
  await expect(page.locator('.dx-room[open]')).toContainText('261.9');
  expect(errors).toEqual([]);
  await page.close();
 });
}
