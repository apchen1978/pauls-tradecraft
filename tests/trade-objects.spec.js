import {test,expect} from '@playwright/test';
import {objects,initial,study,stories} from '../src/data/tradeObjects.js';
import {evaluate,wheelCosts} from '../public/prototype/trade-radar/negotiation/terms.js';
import {bottleTrial} from '../public/prototype/trade-radar/trial-model.js';
import {PIECES} from '../public/gallery/pieces.js';

test('Object studies reconcile to the trading desk and gallery',()=>{
  const en=(_,s)=>s;
  const metric=(id,a,b)=>study(id,[a,b],en).metric;
  for(const {id} of objects){
    for(const [key] of stories[id][1])expect(PIECES.some(p=>p.id===key)).toBe(true);
    const [first,second]=study(id,initial[id],en).fields;
    first[1].forEach((_,a)=>second[1].forEach((_,b)=>{
      const value=metric(id,a,b);
      const desk=(m,v)=>evaluate(id,m,v,en);
      switch(id){
        case 'de':expect(value).toBe(desk(a*2,[1,3,5][b]).metric);break;
        case 'uk':expect(value).toBe('Ready on day '+(50-desk(a*2,50).bufferDays+b*4));break;
        case 'jp':expect(value).toContain(desk(a,100+50*b).metric);break;
        case 'ae':expect(value).toBe(desk(b+1,[0,2,6][a]).metric);break;
        case 'us':{
          const n=[1,10,20][a];
          const total=m=>{const {parts,shipping}=wheelCosts(m,n);return parts+shipping};
          expect(value).toBe('Direct US$'+total(0)+' · Batch US$'+(total(1)+n*[0,6,10,12][b]));break;
        }
        case 'sg':expect(value).toBe(desk(b,[50,100,500][a]).metric==='0'?'Minimum met':desk(b,[50,100,500][a]).metric+' units short');break;
        case 'au':expect(value).toBe('US$'+(a?0:bottleTrial('lids',300).exposure/100*(1-b/2)));break;
        case 'tools-us':expect(value).toBe(desk(a,b*50).metric);break;
        default:throw Error(id);
      }
    }));
  }
});

for(const lang of ['zh','en'])for(const width of [320,390,1440]){
  test('Objects, dialogue and artwork '+width+' '+lang,async({browser})=>{
    test.setTimeout(120000);
    const mobile=width<500;
    const page=await browser.newPage({viewport:{width,height:mobile?844:900},hasTouch:mobile,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('/?lang='+lang);
    const click=async(s,i)=>{const button=page.locator(s+' button').nth(i);await(mobile?button.tap():button.press('Enter'))};
    const check=async()=>{
      await page.locator('.sig-picture img').evaluate(im=>im.decode());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
    };
    if(!mobile){
      const focused=page.locator('.sig-shelf button[tabindex="0"]');
      await focused.focus();
      for(const [key,index] of [['ArrowLeft',7],['ArrowRight',0],['End',7],['Home',0]]){
        await page.keyboard.press(key);
        await expect(page.locator('.sig-shelf button').nth(index)).toBeFocused();
        await expect(focused).toHaveAttribute('aria-pressed','true');
      }
    }
    const link=page.locator('.sig-go a');
    const out=page.locator('.sig-outcome');
    const read=()=>out.innerText();
    for(const [i,{id,buyer}] of objects.entries()){
      await click('.sig-shelf',i);
      await expect(link).toHaveAttribute('href',new RegExp('product='+id+'&'));
      await check();
      const before=await read();
      await click('.sig-choice',initial[id][0]===0?1:0);
      const after=await read();
      expect(after).not.toEqual(before);
      await click('.sig-tabs',1);
      await check();
      await expect(page.locator('.sig-picture')).toContainText(buyer);
      await expect(link).toHaveAttribute('href',new RegExp('buyer='+id+'$'));
      const opening=await read();
      await click('.sig-choice',1);
      expect(await read()).not.toEqual(opening);
      await click('.sig-tabs',2);
      for(const [j,[key]] of stories[id][1].entries()){
        await click('.sig-choice',j);
        await check();
        await expect(page.locator('.sig-picture img')).toHaveAttribute('src',new RegExp(key));
        if(id!=='de')await expect(link).toHaveAttribute('href',new RegExp('#'+key+'$'));
      }
      await click('.sig-tabs',0);
      await click('.sig-shelf',(i+1)%8);
      await click('.sig-shelf',i);
      expect(await read()).toBe(after);
    }
    expect(errors).toEqual([]);
    await page.close();
  });
}
