import * as T from "../vendor/three.module.min.js";
import { GLTFLoader } from "../vendor/GLTFLoader.js";
import { mergeVertices, mergeGeometries } from "../vendor/BufferGeometryUtils.js";
import { measureRobotFace, robotScreenGeometry, buildRobotDetail } from "../robot-detail.js?v=auto";
import { randomSequence } from "./workshop.js?v=auto";

// Both library meshes store quantized positions and vertex colours. Expand
// only local copies, then bake the instance finishes into Helsinki's batch.
export async function loadProps(){
  const loader=new GLTFLoader();
  async function model(name,height){
    const url=new URL("../models/"+name+".glb",import.meta.url);
    const {scene}=await loader.loadAsync(url.href);
    const source=scene.getObjectByProperty("isMesh",true).geometry;
    const {position:p,color:c}=source.attributes;
    const g=new T.BufferGeometry();
    const xyz=[],rgb=[];
    for(let i=0;i<p.count;i++){
      xyz.push(p.getX(i)*height/2,(p.getY(i)+1)*height/2,p.getZ(i)*height/2);
      rgb.push(c.getX(i),c.getY(i),c.getZ(i));
    }
    g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    g.setIndex(source.index.clone());
    g.computeVertexNormals();
    return g;
  }
  // A failed optional prop request must not prevent entry or playback.
  return Promise.all([model("robot",.46),model("plant",.78)].map(p=>p.catch(()=>null)));
}

function painted(put,g,finish,scale=1){
  if(!g.index) g=mergeVertices(g);
  const {position:p,color}=g.attributes;
  if(!g.attributes.uv)g.setAttribute("uv",new T.BufferAttribute(new Float32Array(p.count*2),2));
  put(finish??0xffffff,g.scale(scale,scale,scale));
  if(!finish && color){
    const tint=new T.Color();
    for(let i=0;i<p.count;i++){
      tint.fromBufferAttribute(color,i).convertLinearToSRGB();
      g.attributes.color.setXYZ(i,tint.r,tint.g,tint.b);
    }
  }
  return g.boundingBox;
}

function companion({local,put,check,ball},body){
  // Build the shared fittings at their original 46 cm scale before
  // reducing the entire assembly to fit the 41 cm deep cabinet.
  const size=.6, mist=0x849fb2;
  body.computeBoundingBox();
  const p=body.attributes.position;
  const points=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i));
  const face=measureRobotFace(T,points,body.boundingBox);
  const {belt,glow,detail}=buildRobotDetail(T,mergeGeometries,points,face);
  const screen=robotScreenGeometry(T,face).translate(face.rcx,face.fy,face.zc+face.lift+.02);
  local(-1.297,.715,2.25,Math.PI-.26,()=>{
    for(const side of [-1,1]){
      const sole=points.reduce((low,p)=>side*p.x>0?Math.min(low,p.y):low,Infinity);
      check("robot sole",sole*size);
    }
    const bounds=painted(put,body,0xeee9dd,size);
    check("robot to sideboard",bounds.min.y-.715);
    bounds.union(painted(put,belt,mist,size));
    bounds.union(painted(put,detail,null,size));
    bounds.union(painted(put,glow,0xc5e1ec,size));
    bounds.union(painted(put,screen,0x192935,size));
    for(const sign of [-1,1]){
      const x=sign*face.fw*.228;
      ball(0xffe2a8,(face.rcx+x)*size,face.fy*size,
        (face.zc+face.lift+.021-face.bend*x*x)*size,.006,.011,.003,12);
    }
    check("robot shelf margin",Math.min(bounds.min.z-2.046,2.456-bounds.max.z),.045,.15);
    check("robot clear of books",-.77-bounds.max.x,.2,.5);
  });
}

// Fine warm mineral dressing. The flat aggregate closes the small gaps
// between stones. Reserve a clear centre for the roots and test each rim.
function gravel({disc,put,check},name,y,r,centre,seed){
  const rand=randomSequence(seed),stones=[];
  disc(0xd5c7b0,0,y-.0015,0,r,.003,r,40);
  for(let i=0;i<1100 && stones.length<110;i++){
    const a=rand()*Math.PI*2,d=r*Math.sqrt(rand()),s=r*(.046+.034*rand());
    const x=d*Math.cos(a),z=d*Math.sin(a);
    if(d+s>r || d-s<centre || stones.some(o=>Math.hypot(x-o.x,z-o.z)<o.s+s))continue;
    stones.push({x,z,s});
    const h=s*(.46+rand()*.26);
    const pebble=new T.SphereGeometry(1,6,4).scale(s,h,s*(.65+.35*rand())).rotateY(8*a);
    put([0xeee7d9,0xe7dfd0,0xf8f4ea,0xf3eadb][i%4],pebble,x,y+h,z);
  }
  check(name+" root clearance",Math.min(...stones.map(o=>Math.hypot(o.x,o.z)-o.s-centre)),0,.003);
  check(name+" gravel clearance",Math.min(...stones.map(o=>r-Math.hypot(o.x,o.z)-o.s)),0,.002);
}

function snakePlant(shop){
  const {lathe,local,put,check}=shop;
  // Local adaptation of Room 02's tv-unit-plant. Keep its two-tone
  // stoneware, eleven folded blades, banding and pale margins.
  local(-2.185,.715,2.25,Math.PI,()=>{
    const saucer=lathe(0xb98d66,0,0,0,[[0,0],[.05,0],[.0585,.004],[.0605,.01],[.0585,.0105],[.05,.0065],[0,.006]]);
    const foot=lathe(0xb58560,0,0,0,[[0,.006],[.036,.007],[.045,.016],[.048,.028]]);
    lathe([0xe7dccb,5],0,0,0,[[.048,.028],[.049,.0286],[.051,.04],[.054,.07],[.0554,.092]]);
    lathe([0xd6c6ad,5],0,0,0,[[.0554,.092],[.0554,.0962],[.0538,.0985],[.0512,.0985],[.0496,.0965],[.049,.08]]);
    check("snake plant to sideboard",saucer.boundingBox.min.y-.715);
    check("stoneware to saucer",foot.boundingBox.min.y-.721);
    check("plant to bowl",(-1.894-.125)-saucer.boundingBox.max.x,.075,.15);
    gravel(shop,"snake plant",.086,.049,.036,708);
    const C=hex=>new T.Color(hex);
    const deep = C("#2f5637"), mid = C("#5c8557"), margin = C("#c8c37e"), baseC = C("#93a06a");
    for (let i = 0; i < 11; i++) {
      const a = i * 2.399 + .5, H = [.262, .205, .236, .172, .224, .150, .246, .186, .134, .212, .160][i], wide = .0125 + H * .034, back = Math.max(0, -Math.sin(a)), lean = (.018 + ((i * 5) % 7) * .0062) * (1 - .45 * back), rad = .007 + (i % 5) * .0042, spin = a + 1.2 + ((i * 3) % 5) * .35, tw = (i % 2 ? 1 : -1) * (.35 + (i % 3) * .22);
      const R = 16, across = [-1, -.8, -.42, 0, .42, .8, 1], pos = [], col = [], idx = [];
      for (let j = 0; j <= R; j++) { const t = j / R, w = wide * Math.pow(Math.sin(Math.PI * Math.min(1, .20 + .80 * t)), .62) * (t > .93 ? Math.sqrt(Math.max(0, (1 - t) / .07)) : 1), th = spin + tw * t, off = rad + lean * Math.pow(t, 1.7), sway = .004 * Math.sin(t * 4 + i);
        for (const q of across) { const fold = .42 * Math.abs(q) * w * (1 - .4 * t), lx = q * w, x = Math.cos(a) * off + Math.cos(th) * lx - Math.sin(th) * (fold + sway), z = Math.sin(a) * off + Math.sin(th) * lx + Math.cos(th) * (fold + sway);
          pos.push(x, .084 + t * H - .06 * w * Math.abs(q), z);
          const band = .5 + .5 * Math.sin(t * H * 190 + Math.sin(q * 6 + i) * 1.5 + 1.1 * Math.sin(t * 23 + i * 2)), c = deep.clone().lerp(mid, .15 + .75 * band).lerp(baseC, .55 * Math.exp(-t / .07)); if (Math.abs(q) > .9) c.lerp(margin, .85); else if (Math.abs(q) > .7) c.lerp(margin, .12);
          c.multiplyScalar((q === 0 ? .86 : 1) * (.72 + .28 * Math.min(1, t * 3.4))); col.push(c.r, c.g, c.b); } }
      for (let j = 0; j < R; j++) for (let k = 0; k < 6; k++) { const n = j * 7 + k; idx.push(n, n + 7, n + 1, n + 1, n + 7, n + 8); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); painted(put,g);
    }
  });
}

function floorPlant(shop,plant){
  const {lathe,check,local,put}=shop;
  local(-2.344,0,-1.526,0,()=>{
    // Retain the existing root ball inside a matte slip pot. This GLB's
    // pot axis is offset from the centre of the foliage's bounding box.
    const leaves=painted(put,plant);
    check("plant to floor",leaves.min.y);
    check("foliage clear of console",leaves.min.x+2.788,.1,.2);
    check("foliage clear of curtains",leaves.min.z+2.145,.3,.45);
    check("foliage clear of valve", -1.432-leaves.max.x,.45,.65);
    local(-.005,0,.016,0,()=>{
      const pot=lathe([0xd8c9b5,5],0,0,0,[
        [.095,0],[.108,0],[.110,.003],[.110,.01],[.112,.014],[.126,.198],
        [.125,.223],[.124,.228],[.122,.23],[.117,.23],[.115,.228],[.115,.215]
      ],48);
      check("slip pot to floor",pot.boundingBox.min.y);
      gravel(shop,"floor plant",.218,.115,.044,515);
    });
  });
}

function radiator({box,rod,check}){
  const enamel=0xe4e4de, nickel=0x9e9990;
  const panel=box(enamel,0,.32,-2.401,2.52,.234,.082,.006);
  const bounds=panel.boundingBox;
  check("panel below sill",.7295-bounds.max.y,.28,.31);
  check("panel behind work desk",-.922-bounds.max.z,1.4,1.5);
  for(const side of [-1,1]){
    const x=.873*side;
    const clip=box(nickel,x,.32,-2.471,.049,.164,.058,.003);
    check("bracket to wall",clip.boundingBox.min.z+2.5);
    check("bracket to panel",clip.boundingBox.max.z-bounds.min.z);
    // Feed and return meet wall roses above the skirting board.
    const elbow=1.309*side, y=side<0?.385:.25;
    rod(nickel,[side*1.26,y,-2.401],[elbow,y,-2.401],.012);
    rod(nickel,[elbow,y,-2.401],[elbow,y,-2.5],.011);
    rod(enamel,[elbow,y,-2.5],[elbow,y,-2.488],.026);
    box(nickel,elbow,y,-2.401,.029,.028,.028,.004);
  }
  // A short thermostatic head and its knurled grip.
  rod(nickel,[-1.323,.385,-2.401],[-1.351,.385,-2.401],.017);
  rod(enamel,[-1.351,.385,-2.401],[-1.432,.385,-2.401],.027,.026,24);
  for(let i=0;i<7;i++){
    const x=-1.365-i*.009;
    rod(0xd7d8d3,[x,.385,-2.401],[x-.003,.385,-2.401],.028,.028,20);
  }
  for(let i=-34;i<=34;i++)box(0x9b9e98,i*.036,.4375,-2.401,.012,.001,.047);
  for(let i=-20;i<=20;i++)box(0xdadcd6,i*.06,.32,-2.359,.008,.208,.002);
}

export function fittings(shop,[robot,plant]){
  radiator(shop);
  snakePlant(shop);
  if(robot)companion(shop,robot);
  if(plant)floorPlant(shop,plant);
}
