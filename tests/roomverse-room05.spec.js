import { expect, test } from "@playwright/test";
import { LEDGER } from "./helpers/room04-ledger.js";

const room="/prototype/roomverse-3d/helsinki/";
const info=page=>page.evaluate(()=>window.__room05.info());
const fits=async page=>expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
const ready=page=>page.waitForFunction(()=>!!window.__room05,null,{timeout:90000});
const errors=new WeakMap();
test.beforeEach(async ({page})=>{
  const issues=[];
  errors.set(page,issues);
  page.on("pageerror",e=>issues.push(e.message));
  page.on("console",m=>{ if(m.type()==="error" || /GL_INVALID|WebGL: INVALID/.test(m.text())) issues.push(m.text()); });
  page.on("response",r=>{ if(r.status()>=400) issues.push(r.url()); });
  await page.emulateMedia({reducedMotion:"reduce"});
});
test.afterEach(({page})=>{expect(errors.get(page)).toEqual([]);});

for(const lang of ["zh","en"]) for(const width of [390,1440]){
  test.describe(lang+" "+width,()=>{
    test.use({viewport:{width,height:width===390?844:900},hasTouch:width===390});
    test("home to Helsinki, four lights, views, travel, return",async({page})=>{
      test.setTimeout(180000);
      const hit=l=>width===390?l.tap():l.click();
      await page.goto("/?lang="+lang+"#home-immersive-collection");
      const card=page.locator('.home-immersive-room[href*="/helsinki/"]');
      await hit(card);
      await expect(page).toHaveURL(room+"?from=home&lang="+lang);
      await expect(page.locator("#enter")).toBeInViewport({ratio:1});
      await expect(page.locator("#title")).toHaveText(lang==="en"?"Helsinki Blue Hour":"赫爾辛基的藍色時光");
      await fits(page);
      await hit(page.locator("#enter"));
      await ready(page);
      const initial=await info(page);
      expect(initial.mood).toBe(1);
      const assets=await page.evaluate(()=>performance.getEntriesByType("resource")
        .map(r=>new URL(r.name).pathname.split("/").pop()).filter(n=>n.startsWith("harbour-")).sort());
      expect(assets).toEqual(["aurora","blue","day","night"].map(k=>"harbour-"+k+(width===390?"-mobile":"")+".webp"));
      expect(initial.vertices).toBeLessThan(LEDGER.scene.vertices);
      expect(initial.drawCalls).toBeLessThan(LEDGER.openingDrawCalls.phone);
      expect(initial.triangles).toBeGreaterThan(50000);
      await expect(page.locator("audio")).not.toHaveAttribute("src",/.+/);
      const checks=await page.evaluate(()=>window.__room05.physicsAudit());
      expect(checks.filter(x=>!x.pass)).toEqual([]);
      // Released checks (233), plus 4 Taipei letter checks (#2347) and 7 entry scarf & tote checks.
      expect(checks.length).toBeGreaterThanOrEqual(244);
      for(const [name,count] of [["yoke post behind face",2],["arm into rear post",2],["arm post clear of cushion",2],
        ["rear post rises past rail",2],["curtain clear of sill",2],["sill stone",3],["sill stone inside edge",3],
        ["bowl stone",2],["paper roll",2],["bud vase to sill",1],["sketchbook on felt",1],["paperweight on sketchbook",1],["steam from the coffee",2],
        ["turntable feet",4],["turntable isolators",4],["platter over plinth",1],["arm pivot over plinth",1],["stylus above record",1],
        ["stylus on the grooves",1],["parked stylus clear of platter",1],["magazine",2],["coaster",1],["mug on coaster",1],
        ["floor companion sole left",1],["floor companion sole right",1],["floor companion clear of desk",1],["floor companion clear of rug",1],
        ["curtain clear of floor",2],
        ["books on the shelf",6],["lying books rest on each other",6],["leaning book meets the row",2],["books inside the bay",6],
        ["books below the next shelf",6],["air between the book groups",6],["shelf left open",1]]){
        expect(checks.filter(c=>c.tag===name),name).toHaveLength(count);
      }
      for(const tag of ["standard to rug","standard footprint","post socket depth",
        "post concentricity","post collar engagement","arm to collar","arm to holder",
        "opal shoulder to holder","picture flush back","picture above hooks","picture to door trim",
        "plaque flush back","plaque above door","robot to sideboard","robot shelf margin",
        "snake plant to sideboard","panel below sill","panel behind work desk",
        "bracket to wall","bracket to panel","plant to floor","slip pot to floor",
        "foliage clear of curtains","snake plant gravel clearance","floor plant gravel clearance",
        "flower vase to floor","flower stems seated","flower stems inside neck",
        "flower vase to side wall","flower vase to rear wall","flower vase to sideboard",
        "flower vase to record console","laptop on desktop","laptop centred on chair",
        "laptop to desk mat","laptop to notebook","laptop front margin","laptop rear margin",
        "keyboard in front of screen","trackpad in front of keys","display below sightline"]){
        expect(checks.find(c=>c.tag===tag)?.pass,tag).toBe(true);
      }
      expect(await page.evaluate(()=>performance.getEntriesByType("resource")
        .filter(r=>new URL(r.name).pathname==="/gallery/assets/bay-foggy-harbor.webp").length)).toBe(1);
      for(const tag of ["hinge above desktop","hinge into deck","hinge into lid"]){
        expect(checks.filter(c=>c.tag===tag),tag).toHaveLength(2);
      }
      expect(checks.filter(c=>c.tag==="robot sole")).toHaveLength(2);
      const props=await page.evaluate(()=>performance.getEntriesByType("resource")
        .map(r=>new URL(r.name).pathname.split("/").pop()).filter(n=>n.endsWith(".glb")));
      expect(props.sort()).toEqual(["laptop.glb","plant.glb","robot.glb"]);
      for(const [name,count] of [["desk",4],["desk chair",4],["side table",3],["lounge",4],["cabinet",8]]){
        for(const kind of ["sole","joint"]) expect(checks.filter(c=>c.tag===name+" "+kind)).toHaveLength(count);
      }
      for(const [i,key] of ["day","blue","snow","aurora"].entries()){
        const button=page.locator('[data-key="'+key+'"]');
        await hit(button);
        await expect(button).toHaveAttribute("aria-pressed","true");
        const current=await info(page);
        expect(current).toMatchObject({mood:i,yaw:initial.yaw,pitch:initial.pitch,vertices:initial.vertices});
      }
      for(const key of ["chair","records","harbour","rear","joinery","desk","middle"]){
        await hit(page.locator('[data-key="'+key+'"]'));
        expect((await info(page)).view).toBe(key);
      }
      const middle=page.locator('[data-key="middle"]');
      await expect(middle).toHaveText(lang==="zh"?"站到房間中間":"Stand in the middle");
      await expect(middle).toHaveAttribute("aria-pressed","true");
      // Interior faces are x = ±3.2 m and z = ±2.5 m. Check the rendered eye.
      await expect.poll(async()=>(await info(page)).eye).toEqual([0,1.38,0]);
      expect((await info(page)).pitch).toBe(-9);
      const canvas=page.locator("#room");
      await canvas.focus();
      for(let i=0;i<8;i++){
        for(let k=0;k<3;k++)await page.keyboard.press("ArrowRight");
        expect(await info(page)).toMatchObject({yaw:(i+1)*45%360,eye:[0,1.38,0]});
      }
      await hit(page.locator("#plus"));
      expect((await info(page)).zoom).toBeGreaterThan(1);
      await hit(page.locator("#immersiveEnter"));
      if(width===390)await page.setViewportSize({width:844,height:390});
      await fits(page);
      await page.keyboard.press("Escape");
      if(width===390)await page.setViewportSize({width:390,height:844});
      await hit(page.locator("#lang"));
      await hit(page.locator("#travelDoorBtn"));
      await expect(page.locator(".travel-door-card")).toHaveCount(4);
      await page.keyboard.press("Escape");
      await expect(page.locator("#travelDoorBtn")).toBeFocused();
      await fits(page);
      await hit(page.locator("#portfolioHome"));
      await expect(page).toHaveURL("/?lang="+(lang==="en"?"zh":"en"));
      // A shared rare-night URL opens directly, with the same interior, silent until a gesture.
      await page.goto(room+"?lang="+lang+"&mood=aurora");
      await hit(page.locator("#enter"));
      await ready(page);
      await expect(page.locator('#moods [data-key="aurora"]')).toHaveText(lang==="en"?"Aurora Night":"極光之夜");
      await expect(page.locator('#moods [data-key="aurora"]')).toHaveAttribute("aria-pressed","true");
      expect((await info(page)).mood).toBe(3);
      await expect(page.locator("#play")).toContainText(lang==="en"?"Prayer Beneath the Stars":"星空下的禱告");
      expect((await page.evaluate(()=>window.__room05.physicsAudit())).filter(x=>!x.pass)).toEqual([]);
      await expect(page.locator("audio")).not.toHaveAttribute("src",/.+/);
      await fits(page);
    });
  });
}

test("coffee steam moves in every light, rests when no cup is in view or motion is reduced",async({page})=>{
  test.setTimeout(180000);
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto(room+"?lang=en&mood=blue");
  await page.locator("#enter").click();
  await ready(page);
  const frame=async()=>(await info(page)).frame;
  for(const key of ["day","blue","snow","aurora"]){
    await page.locator('[data-key="'+key+'"]').click();
    await page.locator('[data-key="desk"]').click();
    const before=await frame();
    await expect.poll(frame,{timeout:30000}).toBeGreaterThan(before+4);
  }
  // The record player's view holds no cup, and blue hour has no snow.
  await page.locator('[data-key="blue"]').click();
  await page.locator('[data-key="records"]').click();
  await page.waitForTimeout(1500);
  const still=await frame();
  await page.waitForTimeout(1500);
  expect(await frame()).toBe(still);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.locator('[data-key="desk"]').click();
  await page.waitForTimeout(1500);
  const calm=await frame();
  await page.waitForTimeout(1500);
  expect(await frame()).toBe(calm);
});

for(const lang of ["zh","en"]) for(const width of [390,1440]){
  test.describe("Aurora and Prayer "+lang+" "+width,()=>{
    test.use({viewport:{width,height:width===390?844:900},hasTouch:width===390});
    test("only cues in silence, pairs once while playing, and keeps the five-side cycle",async({page})=>{
      test.setTimeout(180000);
      const title=lang==="en"?"Prayer Beneath the Stars":"星空下的禱告";
      const theme=lang==="en"?"Helsinki Blue Hour":"赫爾辛基的藍色時光";
      const audio=page.locator("audio"), play=page.locator("#play"), next=page.locator("#next"), previous=page.locator("#previous");
      const mood=key=>page.locator('#moods [data-key="'+key+'"]').click();
      const open=async key=>{await page.goto(room+"?lang="+lang+"&mood="+key);await page.locator("#enter").click();await ready(page);};
      const sounds=()=>page.evaluate(()=>window.__room05.harbour());
      const requests=[];
      page.on("request",r=>{if(new URL(r.url()).pathname.endsWith(".m4a"))requests.push(r.url());});
      const playing=async name=>{
        await expect(audio).toHaveAttribute("src",new RegExp(name+"\\.m4a"));
        await expect.poll(()=>audio.evaluate(a=>!a.paused && a.currentTime>.1),{timeout:30000}).toBe(true);
      };
      await open("aurora");
      await expect(play).toContainText(title);
      await expect(audio).not.toHaveAttribute("src",/.+/);
      expect(requests).toEqual([]);
      await mood("aurora");
      await expect(audio).not.toHaveAttribute("src",/.+/);
      await mood("blue");
      await expect(play).toContainText(theme);
      await mood("aurora");
      await expect(play).toContainText(title);
      await expect(audio).not.toHaveAttribute("src",/.+/);
      expect(requests).toEqual([]);
      await play.click();
      await playing("prayer-beneath-the-stars");
      await expect.poll(async()=>(await sounds()).musicGain).toBe(.65);
      const before=await audio.evaluate(a=>{
        a.dataset.reloads="0"; a.addEventListener("loadstart",()=>a.dataset.reloads=String(+a.dataset.reloads+1));
        return a.currentTime;
      });
      await mood("aurora");
      await page.waitForTimeout(250);
      expect(await audio.evaluate(a=>a.currentTime)).toBeGreaterThanOrEqual(before);
      await expect(audio).toHaveAttribute("data-reloads","0");
      await next.click(); await playing("helsinki-blue-hour");
      await expect.poll(async()=>(await sounds()).musicGain).toBe(1);
      // Re-clicking this already selected mood must not override an explicit next.
      await mood("aurora"); await playing("helsinki-blue-hour");
      await mood("snow"); await playing("helsinki-blue-hour");
      await mood("aurora"); await playing("prayer-beneath-the-stars");
      await expect.poll(async()=>(await sounds()).musicGain).toBe(.65);
      const switched=await audio.evaluate(a=>({time:a.currentTime,reloads:a.dataset.reloads}));
      await mood("aurora");
      await page.waitForTimeout(250);
      expect(await audio.evaluate(a=>a.currentTime)).toBeGreaterThanOrEqual(switched.time);
      await expect(audio).toHaveAttribute("data-reloads",switched.reloads);
      await play.click();
      await expect.poll(()=>audio.evaluate(a=>a.paused)).toBe(true);
      // Explicit skip uses the cued side even from a completely silent visit.
      await open("aurora"); await previous.click(); await playing("windows-at-the-bay");
      await play.click(); await expect.poll(()=>audio.evaluate(a=>a.paused)).toBe(true);
      await mood("snow"); await mood("aurora"); await expect(play).toContainText(title);
      await expect(audio).toHaveAttribute("src",/windows-at-the-bay/);
      await mood("blue"); await expect(play).toContainText(lang==="en"?"Windows at the Bay":"海灣傍晚的窗");
      await expect.poll(()=>audio.evaluate(a=>a.paused)).toBe(true);
      await mood("aurora"); await next.click(); await playing("helsinki-blue-hour");
      const audit=await page.evaluate(()=>window.__room05.physicsAudit());
      expect(audit).toHaveLength(244); expect(audit.filter(x=>!x.pass)).toEqual([]);
    });
  });
}

test("Aurora emission drifts only while its upper window is visible and motion is allowed",async({page})=>{
  test.setTimeout(180000);
  await page.setViewportSize({width:390,height:844});
  await page.goto(room+"?lang=en&mood=aurora");
  await page.locator("#enter").click();
  await ready(page);
  const state=()=>page.evaluate(()=>window.__room05.aurora());
  await page.locator('#views [data-key="harbour"]').click();
  await page.locator("#stage").scrollIntoViewIfNeeded();
  await expect.poll(state).toMatchObject({visible:true,active:false,elapsed:0});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await expect.poll(state).toMatchObject({visible:true,active:true});
  const before=(await state()).elapsed;
  await expect.poll(async()=>(await state()).elapsed,{timeout:12000}).toBeGreaterThan(before+.6);
  await page.locator('#views [data-key="middle"]').click();
  await page.evaluate(()=>window.__room05.look(180,0));
  await expect.poll(state).toMatchObject({visible:false,active:false});
  const still=(await state()).elapsed;
  await page.waitForTimeout(600);
  expect((await state()).elapsed).toBe(still);
  await page.evaluate(()=>window.__room05.look(0,0));
  await expect.poll(state).toMatchObject({visible:true,active:true});
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect.poll(state).toMatchObject({visible:true,active:false});
  const calm=(await state()).elapsed;
  await page.waitForTimeout(500);
  expect((await state()).elapsed).toBe(calm);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await expect.poll(state).toMatchObject({visible:true,active:true});
  await page.evaluate(()=>{document.body.style.paddingBottom="200vh";scrollTo(0,document.body.scrollHeight);});
  await expect.poll(state).toMatchObject({visible:false,active:false});
  await page.locator('#moods [data-key="blue"]').click();
  await expect.poll(state).toMatchObject({visible:false,active:false});
  await expect(page.locator("audio")).not.toHaveAttribute("src",/.+/);
});

for(const width of [390,1440]){
  test.describe("record player "+width,()=>{
    test.use({viewport:{width,height:width===390?844:900},hasTouch:width===390});
    test("glows while silent, answers a tap and the keyboard, never starts alone",async({page})=>{
      test.setTimeout(180000);
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.goto(room+"?lang=en&mood=blue");
      await page.locator("#enter").click();
      await ready(page);
      const deck=page.locator("#deck"), audio=page.locator("audio");
      const glow=()=>deck.evaluate(d=>{const s=getComputedStyle(d,"::before");return {name:s.animationName,opacity:+s.opacity};});
      await page.locator('[data-key="records"]').click();
      await expect(deck).toBeVisible();
      await expect(deck).toHaveAccessibleName("Record player, play music");
      expect((await glow()).name).toBe("breathe");
      await page.waitForTimeout(1500);
      await expect(audio).not.toHaveAttribute("src",/.+/);
      await page.emulateMedia({reducedMotion:"reduce"});
      expect((await glow()).name).toBe("none");
      expect((await glow()).opacity).toBeGreaterThan(.2);
      // Not only a style: the light has to change the picture, in every mood.
      for(const key of ["day","snow","blue"]){
        await page.locator('[data-key="'+key+'"]').click();
        await page.locator("#stage").scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
        const stage=await page.locator("#room").boundingBox(), d=(await info(page)).deck;
        const clip={x:stage.x+d.x,y:stage.y+d.y-d.h*.5,width:d.w,height:d.h*2};
        const lit=(await page.screenshot({clip})).toString("base64");
        await deck.evaluate(e=>e.classList.remove("hint"));
        const plain=(await page.screenshot({clip})).toString("base64");
        await deck.evaluate(e=>e.classList.add("hint"));
        const warmer=await page.evaluate(async pair=>{
          const [a,b]=await Promise.all(pair.map(async data=>{
            const image=new Image();
            image.src="data:image/png;base64,"+data;
            await image.decode();
            const c=document.createElement("canvas");
            c.width=image.width; c.height=image.height;
            const ctx=c.getContext("2d");
            ctx.drawImage(image,0,0);
            return ctx.getImageData(0,0,c.width,c.height).data;
          }));
          let sum=0;
          for(let i=0;i<a.length;i+=4) sum+=(a[i]-b[i])-(a[i+2]-b[i+2]);
          return sum/(a.length/4);
        },[lit,plain]);
        expect(warmer,"warm light on the picture, "+key).toBeGreaterThan(10);
      }
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.locator("#stage").scrollIntoViewIfNeeded();
      const at=async()=>{
        const stage=await page.locator("#room").boundingBox(), d=(await info(page)).deck;
        return [stage.x+d.x+d.w/2,stage.y+d.y+d.h/2];
      };
      // A drag that begins on the player only turns the view.
      const [x,y]=await at(), yaw=(await info(page)).yaw;
      await page.mouse.move(x,y); await page.mouse.down(); await page.mouse.move(x+50,y,{steps:4}); await page.mouse.up();
      expect((await info(page)).yaw).not.toBe(yaw);
      await expect(audio).not.toHaveAttribute("src",/.+/);
      await expect.poll(async()=>(await info(page)).deck?.x).toBeGreaterThan(0);
      const press=async()=>{ const p=await at(); return width===390?page.touchscreen.tap(...p):page.mouse.click(...p); };
      await page.waitForTimeout(300);
      await press();
      await expect(deck).toHaveAttribute("aria-pressed","true");
      if(!await audio.evaluate(a=>!!a.canPlayType("audio/mp4"))) return;
      await expect(audio).toHaveAttribute("src",/helsinki-blue-hour\.m4a/);
      await expect(deck).not.toHaveClass(/hint/);
      expect((await glow()).opacity).toBe(0);
      await expect.poll(async()=>(await info(page)).arm).toBe(0);
      const turned=(await info(page)).platter;
      await expect.poll(async()=>(await info(page)).platter).not.toBe(turned);
      await press();
      await expect(deck).toHaveAttribute("aria-pressed","false");
      await expect.poll(async()=>(await info(page)).arm).toBeCloseTo(-.52,5);
      // The light returns after a pause, and a stopped player draws nothing.
      await expect(deck).toHaveClass(/hint/);
      await page.waitForTimeout(400);
      const still=(await info(page)).frame;
      await page.waitForTimeout(800);
      expect((await info(page)).frame).toBe(still);
      await page.locator("#room").focus();
      await page.keyboard.press("Tab");
      await expect(deck).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(deck).toHaveAccessibleName("Record player, pause music");
      await page.keyboard.press("Space");
      await expect(deck).toHaveAccessibleName("Record player, play music");
      // Each side hands over to the next by itself, and the fifth to the first.
      await page.keyboard.press("Enter");
      for(const name of ["lights-at-the-landing","first-lamps-of-dusk","windows-at-the-bay","prayer-beneath-the-stars","helsinki-blue-hour"]){
        await expect.poll(()=>audio.evaluate(a=>!a.paused && a.currentTime>0),{timeout:30000}).toBe(true);
        await audio.evaluate(a=>a.dispatchEvent(new Event("ended")));
        await expect(audio).toHaveAttribute("src",new RegExp("/"+name+"\\.m4a"));
      }
      await page.locator('[data-key="chair"]').click();
      await expect(deck).toBeHidden();
    });
  });
}

for(const width of [390,1440]){
  test.describe("harbour sound "+width,()=>{
    test.use({viewport:{width,height:width===390?844:900}});
    test("lies under the record, never starts alone, rests with it and can be switched off",async({page})=>{
      test.setTimeout(120000);
      await page.goto(room+"?lang=zh&mood=blue");
      await page.locator("#enter").click();
      await ready(page);
      const sound=()=>page.evaluate(()=>window.__room05.harbour()), button=page.locator("#harbour");
      await expect(button).toHaveText("港灣聲：開");
      await page.waitForTimeout(800);
      expect(await sound()).toMatchObject({on:false,context:"none"});
      if(!await page.locator("audio").evaluate(a=>!!a.canPlayType("audio/mp4"))) return;
      await page.locator("#play").click();
      await expect.poll(async()=>(await sound()).level,{timeout:20000}).toBeGreaterThan(.0005);
      expect(await sound()).toMatchObject({on:true,context:"running"});
      // Still there when the next record comes on, in another light.
      await page.locator("#next").click();
      await page.locator('#moods [data-key="snow"]').click();
      await expect(page.locator("audio")).toHaveAttribute("src",/lights-at-the-landing/);
      await expect.poll(()=>page.locator("audio").evaluate(a=>!a.paused && a.currentTime>0),{timeout:20000}).toBe(true);
      expect((await sound()).on).toBe(true);
      await page.locator("#previous").click();
      await page.locator("#previous").click();
      await expect(page.locator("audio")).toHaveAttribute("src",/prayer-beneath-the-stars/);
      await expect.poll(async()=>(await sound()).musicGain).toBe(.65);
      await page.locator("#next").click();
      await expect(page.locator("audio")).toHaveAttribute("src",/helsinki-blue-hour/);
      await expect.poll(async()=>(await sound()).musicGain).toBe(1);
      await page.locator("#play").click();
      await expect.poll(async()=>(await sound()).context,{timeout:8000}).toBe("suspended");
      expect((await sound()).on).toBe(false);
      await page.locator("#play").click();
      await expect.poll(async()=>(await sound()).on,{timeout:20000}).toBe(true);
      // Off leaves the music alone, and the room remembers.
      await button.click();
      await expect(button).toHaveText("港灣聲：關");
      await expect(button).toHaveAttribute("aria-pressed","false");
      await expect.poll(async()=>(await sound()).context,{timeout:8000}).toBe("suspended");
      expect(await page.locator("audio").evaluate(a=>a.paused)).toBe(false);
      await fits(page);
      await page.reload();
      await page.locator("#enter").click();
      await ready(page);
      await expect(button).toHaveText("港灣聲：關");
      await page.locator("#play").click();
      await expect.poll(()=>page.locator("audio").evaluate(a=>!a.paused && a.currentTime>0),{timeout:20000}).toBe(true);
      expect(await sound()).toMatchObject({on:false,context:"none"});
      await page.locator("#lang").click();
      await expect(button).toHaveText("Harbour: off");
    });
    test("stays well below all five recordings",async({page})=>{
      test.setTimeout(120000);
      await page.goto(room);
      const loud=await page.evaluate(async()=>{
        const {harbourGraph,VOLUME,PRAYER_HARBOUR_GAIN}=await import("/prototype/roomverse-3d/helsinki/water-sound.js");
        const rms=d=>20*Math.log10(Math.sqrt(d.reduce((s,v)=>s+v*v,0)/d.length));
        const c=new OfflineAudioContext(1,44100*40,44100), g=c.createGain();
        g.gain.value=VOLUME; g.connect(c.destination);
        harbourGraph(c,g,0,505).plan(40);
        const out=[rms((await c.startRendering()).getChannelData(0))];
        for(const name of ["helsinki-blue-hour","lights-at-the-landing","first-lamps-of-dusk","windows-at-the-bay","prayer-beneath-the-stars"]) {
          const file=await (await fetch("/music-lounge/"+name+".m4a")).arrayBuffer();
          try {
            const music=rms((await new OfflineAudioContext(1,1,44100).decodeAudioData(file)).getChannelData(0));
            const bed=out[0]+20*Math.log10(name==="prayer-beneath-the-stars"?PRAYER_HARBOUR_GAIN:1);
            out.push(music-bed);
          } catch { /* no AAC here */ }
        }
        return out;
      });
      expect(loud[0]).toBeGreaterThan(-46);
      for(const margin of loud.slice(1)) expect(margin).toBeGreaterThan(15);
    });
  });
}

for(const width of [390,1440]){
  test.describe("story "+width,()=>{
    test.use({viewport:{width,height:width===390?844:900},hasTouch:width===390});
    test("sketchbook, screen, chair, cup and Helsi tell it, by tap and by key, and the controls fold away",async({page})=>{
      test.setTimeout(180000);
      await page.goto(room+"?lang=zh&mood=day");
      await page.locator("#enter").click();
      await ready(page);
      const view=key=>page.locator('#views [data-key="'+key+'"]').click();
      const card=page.locator("#sketchCard"), line=card.locator("[data-page-line]"), say=page.locator("#say"), said=page.locator("#sayLine"), tip=page.locator("#tip");
      const press=async id=>{
        await page.locator("#stage").scrollIntoViewIfNeeded();
        const s=await page.locator("#room").boundingBox(), {at}=(await page.evaluate(()=>window.__room05.spots()))[id];
        return width===390?page.touchscreen.tap(s.x+at[0],s.y+at[1]):page.mouse.click(s.x+at[0],s.y+at[1]);
      };
      await expect(tip).toBeHidden();
      await view("desk");
      await expect(tip).toHaveText("點一下素描本，看設計師寫了什麼");
      await expect(tip).toBeVisible();
      await page.waitForTimeout(200);
      await press("sketch");
      await expect(card).toBeVisible();
      await expect(tip).toBeHidden();
      await expect(line).toContainText("第一筆");
      // Dark enough to read on the pale card: the page's own grey is not.
      const contrast=await line.evaluate(p=>{
        const light=c=>{ const [r,g,b]=c.match(/[\d.]+/g).map(v=>{ v/=255; return v<=.04045?v/12.92:((v+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; };
        const a=light(getComputedStyle(p).color), b=light(getComputedStyle(p.parentElement).backgroundColor);
        return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      });
      expect(contrast).toBeGreaterThan(7);
      // Each page brings its own light, and the light buttons turn the page.
      const next=card.locator("[data-page-next]");
      await next.click();
      await expect(line).toContainText("兩公分");
      expect((await info(page)).mood).toBe(1);
      await page.locator('#moods [data-key="snow"]').click();
      await expect(line).toContainText("台北來信");
      await page.locator("#lang").click();
      await expect(line).toContainText("A letter from Taipei");
      await page.locator("#lang").click();
      await next.click();
      await expect(line).toContainText("今晚難得放晴");
      expect((await info(page)).mood).toBe(3);
      await next.click();
      expect((await info(page)).mood).toBe(0);
      await page.keyboard.press("Escape");
      await expect(card).toBeHidden();
      await press("laptop");
      await expect(said).toHaveText("第十二稿。檔名叫「最後一版」。");
      await expect(page.locator("#sayMusic")).toBeHidden();
      await view("chair");
      await expect(say).toBeHidden();
      await page.waitForTimeout(200);
      await press("chair");
      await expect(said).toContainText("第十一稿");
      await press("cup");
      await expect(said).toContainText("留給客人");
      await page.locator("#sayClose").click();
      await expect(say).toBeHidden();
      await expect(page.locator("#room")).toBeFocused();
      // The same from the keyboard.
      await page.locator("#cup").focus();
      await page.keyboard.press("Enter");
      await expect(said).toContainText("留給客人");
      await view("joinery");
      await page.waitForTimeout(200);
      await press("companion");
      await expect(said).toContainText("六點就醒了");
      expect((await page.evaluate(()=>window.__room05.companion())).active).toBe(true);
      await page.locator("#sayRooms").click();
      await expect(page.locator(".travel-door-card")).toHaveCount(4);
      await page.keyboard.press("Escape");
      await press("companion");
      await page.locator("#sayMusic").click();
      expect((await info(page)).view).toBe("records");
      await expect(page.locator('#views [data-key="records"]')).toHaveAttribute("aria-pressed","true");
      await expect(page.locator("#deck")).toHaveClass(/hint/);
      await expect(page.locator("audio")).not.toHaveAttribute("src",/.+/);
      // Full screen: the shared dock folds, comes back, and never traps.
      const fold=page.locator(".dock-toggle");
      await expect(fold).toBeHidden();
      await page.locator("#immersiveEnter").click();
      await fold.click();
      await expect(page.locator("#controls")).toBeHidden();
      await fold.click();
      await expect(page.locator("#controls")).toBeVisible();
      await view("desk");
      await page.waitForTimeout(200);
      await press("sketch");
      const [foot,top]=await Promise.all(["#sketchCard","#controls"].map(id=>page.locator(id).boundingBox()));
      expect(foot.y+foot.height).toBeLessThanOrEqual(top.y);
      await fits(page);
      await page.keyboard.press("Escape");
      await expect(card).toBeHidden();
      await expect(page.locator("#shell")).toHaveClass(/full/);
      await page.keyboard.press("Escape");
      await expect(page.locator("#shell")).not.toHaveClass(/full/);
    });
  });
}

for(const width of [390,1440]){
  test.describe("Helsi "+width,()=>{
    test.use({viewport:{width,height:width===390?844:900},hasTouch:width===390});
    test("says hello to a tap or a key, not through furniture or after a drag, and settles",async({page})=>{
      test.setTimeout(180000);
      await page.emulateMedia({reducedMotion:"no-preference"});
      await page.goto(room+"?lang=zh&mood=blue");
      await page.locator("#enter").click();
      await ready(page);
      const helsi=()=>page.evaluate(()=>window.__room05.companion());
      const corner=page.locator('[data-key="joinery"]'), tip=page.locator("#tip"), audio=page.locator("audio");
      await expect(corner).toHaveText("小赫的角落");
      await expect(tip).toBeHidden();
      await corner.click();
      await expect(tip).toHaveText("點一下小赫，牠會跟你打招呼");
      await expect(tip).toBeVisible();
      await page.locator("#stage").scrollIntoViewIfNeeded();
      const spot=async()=>{ const s=await page.locator("#room").boundingBox(), {at}=await helsi(); return [s.x+at[0],s.y+at[1]]; };
      const press=async()=>{ const p=await spot(); return width===390?page.touchscreen.tap(...p):page.mouse.click(...p); };
      const [x,y]=await spot();
      await page.mouse.move(x,y); await page.mouse.down(); await page.mouse.move(x+40,y,{steps:3}); await page.mouse.up();
      expect((await helsi()).active).toBe(false);
      await corner.click();
      await page.waitForTimeout(200);
      await press();
      expect(await helsi()).toMatchObject({active:true,still:false});
      await expect(tip).toBeHidden();
      await expect.poll(async()=>Math.abs((await helsi()).turnDeg)).toBeGreaterThan(1);
      await expect.poll(async()=>(await helsi()).active,{timeout:8000}).toBe(false);
      expect(await helsi()).toMatchObject({pose:"idle",turnDeg:0});
      // The motion setting changes half way through, in both directions.
      await press();
      await page.waitForTimeout(250);
      await page.emulateMedia({reducedMotion:"reduce"});
      await expect.poll(helsi).toMatchObject({active:false,pose:"idle",turnDeg:0});
      await press();
      await expect.poll(helsi).toMatchObject({active:true,still:true,pose:"greet"});
      await page.emulateMedia({reducedMotion:"no-preference"});
      await expect.poll(helsi).toMatchObject({active:false,pose:"idle",turnDeg:0});
      await page.emulateMedia({reducedMotion:"reduce"});
      await press();
      await expect.poll(async()=>(await helsi()).active,{timeout:8000}).toBe(false);
      const calm=(await info(page)).frame;
      await page.waitForTimeout(700);
      expect((await info(page)).frame).toBe(calm);
      // From behind the desk Helsi is hidden: no button, and the desk takes the tap.
      await page.locator('[data-key="rear"]').click();
      await page.evaluate(()=>window.__room05.look(165,-34));
      await page.waitForTimeout(300);
      await page.locator("#stage").scrollIntoViewIfNeeded();
      await expect(page.locator("#companion")).toBeHidden();
      await press();
      await page.waitForTimeout(200);
      expect((await helsi()).active).toBe(false);
      await corner.click();
      const button=page.locator("#companion");
      await expect(button).toHaveAccessibleName("小赫，打個招呼");
      await button.focus();
      await page.keyboard.press("Enter");
      await expect.poll(async()=>(await helsi()).active).toBe(true);
      await expect(audio).not.toHaveAttribute("src",/.+/);
      await page.locator("#lang").click();
      await expect(corner).toHaveText("Meet Helsi");
      await expect(tip).toHaveText("Tap Helsi to say hello");
      await fits(page);
    });
  });
}

test("320px fallback keeps language, travel and portfolio available",async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null;});
  await page.goto(room);
  await page.locator("#enter").click();
  await expect(page.locator("#poster")).toBeVisible();
  await expect(page.locator("#room")).toBeHidden();
  await page.locator("#lang").click();
  await expect(page.locator("#status")).toContainText("3D is unavailable");
  await fits(page);
  await page.locator("#travelDoorBtn").click();
  await expect(page.locator(".travel-door-card")).toHaveCount(4);
  await fits(page);
});

test("Room 04 door to 05 and back, the Helsinki theme leads the five recordings",async({page})=>{
  test.setTimeout(180000);
  await page.setViewportSize({width:390,height:844});
  await page.goto("/prototype/roomverse-3d/cafe/?lang=en");
  await page.locator("#otherRooms").click();
  await page.locator(".travel-door-card").filter({hasText:"Room 05"}).getByRole("button").click();
  await ready(page);
  await expect(page).toHaveURL(room+"?lang=en&from=room04");
  await page.locator("#sleep").selectOption("15");
  await page.locator("#play").click();
  if(await page.locator("audio").evaluate(a=>!!a.canPlayType("audio/mp4"))){
    const tracks=["helsinki-blue-hour","lights-at-the-landing","first-lamps-of-dusk","windows-at-the-bay","prayer-beneath-the-stars"];
    await expect(page.locator("audio")).toHaveAttribute("src",/helsinki-blue-hour\.m4a\?v=1313f05c6c$/);
    for(const [i,name] of tracks.entries()){
      if(i) await page.locator("#next").click();
      await expect.poll(()=>page.locator("audio").evaluate((a,id)=>a.src.includes("/"+id+".m4a?") && !a.paused && a.currentTime>0,name),{timeout:30000}).toBe(true);
    }
    await page.locator("#previous").click();
    await expect(page.locator("audio")).toHaveAttribute("src",/windows-at-the-bay\.m4a/);
    await page.locator("#play").click();
    await expect(page.locator("#play")).toHaveAttribute("aria-pressed","false");
  }else await expect(page.locator("#audioError")).toContainText("unavailable");
  await page.locator("#travelDoorBtn").click();
  await page.locator(".travel-door-card").filter({hasText:"Room 04"}).getByRole("button").click();
  await expect(page).toHaveURL("/prototype/roomverse-3d/cafe/?lang=en&from=room05");
  await page.waitForFunction(()=>!!window.__room04,null,{timeout:90000});
});
