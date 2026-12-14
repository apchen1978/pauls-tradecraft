import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']});
await mkdir('preview-images',{recursive:true});
const key=process.argv[2], width=key.endsWith("390")?390:1440, lang=key.startsWith('en')?'en':'zh';
const n=key==='bedroom'?2:key==='kitchen'?3:1;
const p=await b.newPage({viewport:{width,height:width===390?844:900},deviceScaleFactor:width===390?1.5:1,reducedMotion:'reduce'});
p.setDefaultTimeout(120000);
const errors=[];
p.on("pageerror",e=>{errors.push(e.message);console.log('page error',e.message)});
p.on("response",r=>{if(r.status()>=400)console.log(r.status(),r.url())});
const url='http://127.0.0.1:8098/prototype/roomverse-3d/'+(n===1?'':key+'/')+'?lang='+lang;
const save=async(tag,data)=>{
 const buf=Buffer.from(data.split(',')[1],"base64");
 await writeFile('preview-images/'+key+'-'+tag+'.png',buf);
 console.log(key,tag,buf.length);
 const small=await p.evaluate(async data=>{
   const i=new Image();i.src=data;await i.decode();
   const c=document.createElement("canvas");c.width=Math.min(820,i.width);c.height=Math.round(i.height*c.width/i.width);
   c.getContext("2d").drawImage(i,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.78).split(",")[1];
 },data);
 for(let i=0;i<small.length;i+=3800)console.log("IMAGE_"+tag+" "+small.slice(i,i+3800));
};
try{
 if(n!==1)await p.route('**/'+key+'.js*',async route=>{
   const response=await route.fetch(),s=await response.text();
   await route.fulfill({response,body:s.replace('const camera = new THREE.PerspectiveCamera','window.previewScene=()=>({scene,camera,renderer,THREE}); const camera = new THREE.PerspectiveCamera')});
 });
 await p.goto(url);
 if(n!==3)await p.locator('#enter').click();
 await p.waitForFunction(n=>n===1?window.__room?.geometryMetrics().robotLoaded:n===2?window.__bedroom?.robotState().loaded:window.__room03?.robotInfo().ready,n);
 await p.waitForLoadState('networkidle');
 await p.waitForTimeout(2200);
 if(n===1){
   await p.evaluate(()=>__room.freezeAmbient());
   const frame=async tag=>p.evaluate(tag=>{
    if(tag==='sofa')__room.frameSofa(0,.42,1.85,38);
    else if(tag==='robot')__room.qaLook([-1.05,.33,.14],[-1.45,.25,-.6],40);
    else __room.resize();
    return document.querySelector("#stage canvas").toDataURL();
   },tag);
   await frame("warmup");
   await p.waitForTimeout(3000);
   const state=await p.evaluate(()=>[__room.robotState().mood,__room.geometryMetrics(),document.documentElement.scrollWidth,__room.wallInfo(),__room.framedPictures().sofa]);
   console.log('room status',JSON.stringify(state));assert.equal(state[0],"golden");
   const fixture=await p.evaluate(()=>__room.lanternInfo());
   assert.deepEqual(fixture.fill,fixture.globe);
   assert.ok(fixture.globe[1]>2.17 && fixture.globe[1]<2.30);assert.equal(state[2],width);
   assert.ok(state[1].drawCalls<=(width===390?121:151));
   await save("room",await frame("room"));
   await p.screenshot({path:"preview-images/"+key+"-page.png",scale:"css"});
   if(key==="zh1440"){await save("sofa",await frame("sofa"));await save("robot",await frame("robot"))}
 }else{
   const result=await p.evaluate(n=>{
    const {scene,camera,renderer,THREE}=window.previewScene();
    scene.updateMatrixWorld(true);
    const face=scene.getObjectByName("room0"+n+"-robot-face");
    const pin=scene.getObjectByName("dj-record-pin");
    if(!face?.material.map||!pin)throw Error("Missing visor or pin");
    const pos=face.getWorldPosition(new THREE.Vector3()), forward=new THREE.Vector3(0,0,1).transformDirection(face.matrixWorld);
    camera.position.copy(pos).addScaledVector(forward,.72);camera.position.y+=.025;
    pos.y-=.07;camera.lookAt(pos);camera.fov=46;camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    return renderer.domElement.toDataURL();
   },n);
   await save('robot',result);
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}
