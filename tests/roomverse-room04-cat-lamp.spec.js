import { expect, test } from "@playwright/test";
import { LEDGER } from "./helpers/room04-ledger.js";

const moods = {
  morning: { distance: 2.4, intensity: 0, exposure: 1, warmth: .035 },
  noon: { distance: 2.4, intensity: 0, exposure: 1, warmth: .035 },
  golden: { distance: 2.4, intensity: .4025, exposure: 1.02, warmth: .035 },
  rain: { distance: 2.7, intensity: 1.1025, exposure: 1, warmth: .0775 },
  closing: { distance: 2.7, intensity: 3.99, exposure: 1.1, warmth: .12 },
  series: { distance: 2.7, intensity: 1.54, exposure: 1.1, warmth: .086 },
};
for (const [width,lang] of [[1440,"zh"],[390,"en"]]) {
  test("Room 04 existing cat lamp extends its throw only in dim moods and restores smoothly ("+width+", "+lang+")", async ({page}) => {
    test.setTimeout(240000);
    const errors=[],missing=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
    page.on("response",r=>{if(r.status()>=400&&r.url().includes("/roomverse-3d/"))missing.push(r.url())});
    await page.setViewportSize({width,height:width===390?844:900});
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto("/prototype/roomverse-3d/cafe/?lang="+lang+"&hint=0");
    await page.locator("#enter").click();
    await page.waitForFunction(()=>window.__room04?.firstLookReady()&&__room04.catState().loaded,null,{timeout:120000});
    await page.waitForFunction(v=>window.__room04.info().vertices===v,LEDGER.scene.vertices,{timeout:120000});
    const initial=await page.evaluate(()=>({cat:__room04.catState(),steel:__room04.espressoShellTintInfo(),vertices:__room04.info().vertices,meshes:__room04.info().meshes}));
    expect({vertices:initial.vertices,meshes:initial.meshes}).toEqual(LEDGER.scene);
    expect(initial.steel.batches.find(batch=>batch.name==="polish-steel").shell).toBe(1284);
    for(const [mood,v] of Object.entries(moods)){
      const btn=page.locator('#moods button[data-mood="'+mood+'"]');
      await btn.click();
      await expect(btn).toHaveAttribute("aria-pressed","true");
      const state=await page.evaluate(()=>({lamp:__room04.catLampState(),cat:__room04.catState(),steel:__room04.espressoShellTintInfo(),warmth:__room04.counterRimWarmth()}));
      expect(state.lamp.distance).toBeCloseTo(v.distance,6);
      expect(state.lamp.intensity).toBeCloseTo(v.intensity,6);
      expect(state.lamp.exposure).toBeCloseTo(v.exposure,6);
      expect(state.lamp).toMatchObject({color:0xffbf7a,position:[-2.88,1.524,2],decay:1.6});
      expect(state.cat).toEqual(initial.cat);
      expect(state.steel).toEqual(initial.steel);
      expect(state.warmth).toBeCloseTo(v.warmth,6);
    }
    // Turn off reduced-motion for the actual eased transition and sample live draws.
    await page.emulateMedia({reducedMotion:"no-preference"});
    await page.evaluate(()=>{
      window.catLampTransition=[];
      __room04.onRender(()=>{const s=__room04.catLampState();window.catLampTransition.push(s)});
      __room04.setMood("morning");
    });
    await expect.poll(()=>page.evaluate(()=>__room04.catLampState().distance),{timeout:15000}).toBeCloseTo(2.4,6);
    const samples=await page.evaluate(()=>window.catLampTransition);
    expect(samples.some(s=>s.distance>2.40001&&s.distance<2.69999)).toBe(true);
    for(const x of samples){
      expect(x.distance).toBeCloseTo(2.4+.30*Math.min(1,x.glow*2),6);
      expect(x.color).toBe(0xffbf7a);
      expect(x.position).toEqual([-2.88,1.524,2]);
    }
    // Re-enter closing and restore golden using the real UI.
    await page.locator('#moods button[data-mood="closing"]').click();
    await expect.poll(()=>page.evaluate(()=>__room04.catLampState().intensity),{timeout:15000}).toBeCloseTo(3.99,6);
    expect(await page.evaluate(()=>__room04.catLampState().distance)).toBeCloseTo(2.7,6);
    await page.locator('#moods button[data-mood="golden"]').click();
    await expect.poll(()=>page.evaluate(()=>__room04.catLampState().distance),{timeout:15000}).toBeCloseTo(2.4,6);
    await page.emulateMedia({reducedMotion:"reduce"});
    for(const view of ["entry","lounge","record"]){
      await page.locator('[data-view="'+view+'"]').click();
      await expect.poll(()=>page.evaluate(()=>__room04.view())).toBe(view);
    }
    expect(await page.locator("#recordHit").isVisible()).toBe(true);
    expect(await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,audio:document.querySelectorAll("audio").length,physics:__room04.physicsAudit().filter(x=>!x.ok)}))).toEqual({overflow:false,audio:1,physics:[]});
    expect(errors).toEqual([]);
    expect(missing).toEqual([]);
  });
}