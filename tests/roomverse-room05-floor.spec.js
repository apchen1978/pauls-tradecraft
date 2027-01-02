import { expect, test } from "@playwright/test";

// The fault only shows on a software rasteriser, so ask for one.
test.use({launchOptions:{args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]}});

// A long floorboard crossing behind the eye used to lose its top triangle at
// exactly -8 degrees from the centre and show its underside as a black sliver.
for(const [width,height] of [[390,844],[320,568]]){
  test("Room 05 floor stays whole at narrow downward angles, "+width+"px",async({page})=>{
    test.setTimeout(180000);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.setViewportSize({width,height});
    await page.goto("/prototype/roomverse-3d/helsinki/?lang=en&mood=blue");
    await page.locator("#enter").click();
    await page.waitForFunction(()=>!!window.__room05,null,{timeout:90000});
    await page.locator("#immersiveEnter").click();
    await page.addStyleTag({content:"#tools,#controls,#music,#guide{display:none!important}"});
    await page.evaluate(()=>window.__room05.go("middle"));
    for(const [yaw,pitch] of [[0,-8],[0,-7.5],[0,-8.5],[0,-9],[180,-8]]){
      await page.evaluate(([y,t])=>{
        window.__room05.look(y,t);
        return new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      },[yaw,pitch]);
      const shot=(await page.screenshot()).toString("base64");
      const black=await page.evaluate(async data=>{
        const image=new Image();
        image.src="data:image/png;base64,"+data;
        await image.decode();
        const c=document.createElement("canvas");
        c.width=image.width; c.height=image.height;
        const ctx=c.getContext("2d");
        ctx.drawImage(image,0,0);
        const d=ctx.getImageData(0,0,c.width,c.height).data;
        let n=0;
        for(let i=0;i<d.length;i+=4) if(d[i]<4 && d[i+1]<4 && d[i+2]<4) n++;
        return n;
      },shot);
      expect(black,"yaw "+yaw+", pitch "+pitch).toBe(0);
    }
  });
}
