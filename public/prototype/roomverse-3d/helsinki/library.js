import * as T from "../vendor/three.module.min.js";
import { randomSequence } from "./workshop.js?v=auto";

// The long shelf's design and art books. The binding is Room 01's hardcover
// (app.js, bookGeometry): boards past a recessed page block, a rounded spine,
// hinge grooves and headbands. Three covers: 13 linen, 14 a satin printed
// case, 0 an uncoated paper cover with a square back.
const mist=0x939ca3, slate=0x6b7782, ink=0x474d55, warm=0xe4dccd, chalk=0xeee9de, sand=0xd1c7b5, olive=0x74765f, moss=0x92927c, ochre=0xaf9163;
const covers=[mist,warm,slate,olive,chalk,sand,mist,ink,warm,moss,slate,chalk,ochre,sand,olive,warm];
const pages=0xefe7d5, foil=0xc9a05c, print=0x3a3f45;
const pale=c=>[warm,chalk,sand].includes(c);

// Short, invented titles, painted under the plaque on its texture.
const words=["FORM","NORTH LIGHT","WOOD & HAND","HARBOUR","CHAIRS","CLAY","STILL LIFE","SNOW","ISLANDS","PAPER","COLOUR NOTES","ROOMS","LINEN","BLUE HOUR","GLASS","QUIET LINES",
  "TEA","DRAWINGS","COAST","SHELTER","WINTER","TEXTILES","THE TABLE","LIGHT"];
export const sheet=[1200,1024], plaqueShare=400/1024;
const CELL=64, TOP=424;
let sizes;
function titles() {
  if(sizes) return sizes;
  const ctx=document.createElement("canvas").getContext("2d");
  return sizes=words.map((word,i)=>{
    const text=[...word].join("\u200a"), font=(i%3?"40px Georgia, 'Times New Roman', serif":"36px Arial, Helvetica, sans-serif");
    ctx.font=font;
    return {text,font,x:8+(i%3)*400,y:TOP+Math.floor(i/3)*(CELL+8),w:Math.min(384,Math.ceil(ctx.measureText(text).width)+8)};
  });
}
export function paintTitles(ctx) {
  ctx.textAlign="left"; ctx.textBaseline="middle";
  for(const t of titles()) { ctx.font=t.font; ctx.fillText(t.text,t.x+4,t.y+CELL/2,t.w-8); }
}

export function library({put,check}) {
  const random=randomSequence(1931), pick=(a,b)=>a+(b-a)*random();
  let count=0, named=0;
  // A book in its own space: x across the spine, y up, the spine's front at
  // z = front. lay places every part, then one batch takes them all.
  function volume(place,w,h,d,front,kind,colour) {
    const parts=[], style=count++, name=titles()[(named*7)%words.length];
    const add=(finish,g)=>{ const p=put(finish,g.applyMatrix4(place)); parts.push(p); return p; };
    const block=(finish,a,b,c,x,y,z)=>add(finish,new T.BoxGeometry(a,b,c).translate(x,y,z));
    const cover=[colour,kind], deep=new T.Color(colour).multiplyScalar(.74).getHex(), dark=!pale(colour);
    const gilt=kind===13 || (kind===14 && dark), lettering=gilt?foil:dark?chalk:print;
    const half=w/2, round=kind===0?0:half*.42, face=front-round;
    // A strip wrapped round the spine, proud of it by a fraction of a millimetre.
    const wrap=(finish,y,tall,proud,arc=Math.PI)=>add(finish,round
      ? new T.CylinderGeometry(half+proud,half+proud,tall,10,1,true,-arc/2,arc).scale(1,1,.42).translate(half,y,face)
      : new T.PlaneGeometry(w*arc/Math.PI,tall).translate(half,y,front+proud));
    if(round) {
      const t=.0026, over=.0032, back=front-d;
      for(const s of [-1,1]) {
        block(cover,t,h,face-back,half+s*(half-t/2),h/2,(face+back)/2);
        block([deep,kind],.0008,h-.002,.0022,half+s*(half-t/2+.0011),h/2,face-.0016);
      }
      add(cover,new T.CylinderGeometry(half,half,h,12,1,false,-Math.PI/2,Math.PI).scale(1,1,.42).translate(half,h/2,face));
      block(pages,w-2*t,h-2*over,face-back-over,half,h/2,(face+back+over)/2);
      for(const y of [over-.0006,h-over+.0006]) add(0xd9cdb4,new T.CylinderGeometry(half*.86,half*.86,.003,8,1,false,-Math.PI/2,Math.PI).scale(1,1,.38).translate(half,y,face));
    } else {
      // Paper cover: trimmed flush with its pages.
      const t=.0007, back=front-d;
      block(pages,w-2*t,h-.0004,d-t-.0005,half,h/2,(front+back)/2);
      for(const s of [-1,1]) block(cover,t,h,d,half+s*(half-t/2),h/2,(front+back)/2);
      block(cover,w,h,t,half,h/2,front-t/2);
    }
    // Restrained tooling: two gilt rules, or blind-pressed bands in the
    // cover's own colour, or one printed block on a paper spine.
    if(kind===0) wrap([style%2?slate:olive,0],h*.09,h*.1,.0002);
    else if(gilt && style%3) for(const y of [.1,.885]) wrap([foil,3],h*y,.0011,.0003);
    else for(const y of [.1,.125,.86,.885]) wrap([deep,kind],h*y,.0022,.0003);
    // The title reads down the spine, and upright when the book lies flat.
    // Some covers carry none, and a very thin one has no room for it.
    const lettered=w>.016 && style%5!==2 && style%5!==4;
    const tall=Math.min(w*.4,.0125), long=Math.min(h*.5,tall*name.w/CELL), high=long*CELL/name.w;
    if(lettered) {
      named++;
      const label=wrap([lettering,15],h*.84-long/2,long,.0005,round?2*Math.asin(Math.min(1,high/w)):Math.PI*high/w);
      const {grain,uv}=label.attributes;
      for(let i=0;i<uv.count;i++) grain.setXY(i,(name.x+(1-uv.getY(i))*name.w)/sheet[0],1-(name.y+(1-uv.getX(i))*CELL)/sheet[1]);
    }
    return parts.reduce((box,g)=>{ g.computeBoundingBox(); return box.union(g.boundingBox); },new T.Box3());
  }
  const dressed=i=>{ const colour=covers[i%covers.length], n=(i*7+3)%10; return [n<4?13:n<7?14:0,colour]; };
  // The shelves stand square in the room, so heights need no conversion.
  const above=(box,y)=>box.min.y-y;
  let serial=0, filled=0;

  // A standing run from x to x+width. lean: one last, slimmer book rests its
  // top corner on the run's end.
  function run(x,shelf,width,lean) {
    const end=x+width;
    let edge=x, sole=0, tall=0, previous;
    while(edge<end-.02) {
      const [kind,colour]=dressed(serial++), big=random();
      const w=Math.min(end-edge,kind?pick(.032,.06):pick(.017,.032)), h=big>.72?pick(.295,.325):big>.3?pick(.235,.28):pick(.185,.22);
      const d=Math.min(.25,h*pick(.74,.84));
      const box=volume(new T.Matrix4().makeTranslation(edge,shelf,0),w,h,d,.132-pick(0,.012),kind,colour);
      sole=Math.max(sole,Math.abs(above(box,shelf)));
      tall=Math.max(tall,h); edge+=w+.0006; previous={h,x:edge};
    }
    if(lean) {
      // Lean to the left about the lower left corner, until the corners meet.
      const h=previous.h*.9, w=.02, a=.2, foot=previous.x+h*Math.sin(a);
      const box=volume(new T.Matrix4().makeRotationZ(a).setPosition(foot,shelf,0),w,h,h*.76,.122,13,slate);
      sole=Math.max(sole,Math.abs(above(box,shelf)));
      edge=foot+w*Math.cos(a);
      check("leaning book meets the row",foot-h*Math.sin(a)-previous.x,0,.001);
      check("leaning book is held",previous.h-h*Math.cos(a),.005,.08);
    }
    check("books on the shelf",sole,0,.0005);
    filled+=edge-x;
    return {edge,tall};
  }
  // Lying books, largest at the bottom, each resting on the one below.
  function pile(x,shelf,long,n) {
    let y=shelf, span=long, reach=.25, worst=0;
    for(let i=0;i<n;i++) {
      const [kind,colour]=dressed(serial++), w=kind?pick(.022,.04):pick(.012,.02);
      const shift=x+(long-span)*pick(.3,.7);
      const place=new T.Matrix4().makeRotationZ(Math.PI/2).setPosition(shift+span,y,0);
      const box=volume(place,w,span,reach,.126-i*.004,kind,colour);
      worst=Math.max(worst,Math.abs(above(box,y)));
      y+=w; span-=pick(.008,.03); reach-=pick(.006,.02);
    }
    check("lying books rest on each other",worst,0,.0005);
    filled+=long;
    return {edge:x+long,tall:y-shelf};
  }
  return {run,pile,filled:()=>filled,count:()=>count};
}
