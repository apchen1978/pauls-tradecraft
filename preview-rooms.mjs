import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']});
await mkdir("preview-images",{recursive:true});
try{
for(const width of [1440,390])for(const lang of ['zh','en']){
 const p=await b.newPage({viewport:{width,height:width===390?844:900},deviceScaleFactor:width===390?1.5:1,reducedMotion:"reduce"});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto("http://127.0.0.1:8098/prototype/roomverse-3d/?lang="+lang);
 await p.locator('#enter').click();
 await p.waitForFunction(()=>window.__room?.geometryMetrics().robotLoaded,null,{timeout:90000});
 await p.waitForLoadState('networkidle');await p.waitForTimeout(4000);
 await p.evaluate(()=>__room.resize());
 const data=await p.evaluate(()=>[__room.robotState().mood,__room.geometryMetrics(),document.documentElement.scrollWidth]);
 console.log(width,lang,data);
 if(data[0]!=='golden'||data[2]>width||errors.length)throw Error(JSON.stringify(errors));
 const shot=tag=>p.locator('#stage').screenshot({path:'preview-images/'+lang+'-'+width+'-'+tag+'.png'});
 await shot('room');
 if(width===1440&&lang==='zh'){
 await p.evaluate(()=>__room.frameSofa(0,.42,1.85,38));await shot('sofa');
 await p.evaluate(()=>__room.qaLook([-1.05,.33,.14],[-1.45,.25,-.6],40));await shot('robot');
 }
 await p.close();
}
}finally{await b.close()}
