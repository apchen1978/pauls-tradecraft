import { loadProps } from "./fittings.js?v=auto";
import * as T from "../vendor/three.module.min.js";
import { atelier, cups } from "./atelier.js?v=auto";
import { harbour, loadHarbour } from "./harbour.js?v=auto";
import { lighting } from "./lighting.js?v=auto";
import { steam } from "./steam.js?v=auto";
import { createFloorCompanion } from "./floor-companion.js?v=auto";

// Eye, yaw (clockwise towards the reading corner), pitch, vertical FOV.
// Each location is a safe pivot. Cut between them instead of interpolating
// a camera through furniture, then orbit freely around each eye.
const views={
  entry:[.064,1.168,2.344,0,-4,61],
  desk:[-.28,1.37,1.11,-10,-19,53],
  chair:[.688,1.01,1.22,38,-14,58],
  records:[-1.788,1.097,-.707,-72,-18,48],
  harbour:[.12,1.254,-1.782,1,-2,49],
  rear:[-.02,1.42,-1.57,180,-7,57],
  middle:[0,1.38,0,0,-9,69],
  joinery:[.78,.34,.90,-22,-10,58]
};

// onTap(id) says what was tapped, or null; onSpot(id,rect) where it is now.
export async function start(canvas,initial,onTap,onSpot) {
  const maps=loadHarbour(), models=loadProps();
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"low-power"});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(48,1,.018,270);
  const mood={value:initial}, lights=lighting(mood);
  const [panoramas,props]=await Promise.all([maps,models,lights.printReady]);
  // Room 05's cabinet robot paints its own copy, so take a clean one first.
  const robotSource=props[0]?.clone();
  const {checks,player,things}=atelier(scene,lights.material,props);
  // The arm moves, so it leaves no fixed shadow.
  player.lever.visible=false;
  const companion=createFloorCompanion(scene,robotSource,mood.value,checks);
  companion?.shade(false);
  lights.bake(renderer,scene);
  companion?.shade(true);
  player.lever.visible=true;
  const exterior=harbour(scene,mood,panoramas);
  const coffee=steam(scene,mood,cups);
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let view="entry",yaw=views.entry[3],pitch=views.entry[4],zoom=1,frame=0,last=0,dirty=true;
  let spinning=false, brewing=false, kept=false, calm=reduced.matches;
  let auroraVisible=false, canvasVisible=true;
  const degrees=Math.PI/180;
  const limit=(x,a,b)=>Math.min(b,Math.max(a,x));
  function render(t) {
    frame=0;
    // Reading the setting here can swallow its change event in Chrome, so the
    // loop notices a change for itself as well.
    if(calm!==reduced.matches) {
      calm=reduced.matches;
      companion?.rest();
      dirty=true;
    }
    // Close by, the record turns while it plays. From across the room only
    // the arm's short swing is drawn.
    const turning=spots.deck.shown && (player.swinging() || (spinning && near));
    const motion=!reduced.matches && !document.hidden;
    const vigorous=mood.value===2 || turning || companion?.isActive();
    const aurora=mood.value===3 && auroraVisible && canvasVisible;
    const daylightSnow=mood.value===0 && canvasVisible;
    const drift=(vigorous || aurora || daylightSnow) && motion;
    if(renderer.getContext().isContextLost()) return;
    // Snow or a turning record redraws the room. Steam alone needs only the
    // small window over each cup, fifteen times a second.
    // Aurora and sparse daylight snow only need ~11 redraws/s. Night snow,
    // the record and the companion keep their existing cadence.
    const turn=dirty || (drift && t-last>=(vigorous?40:90)), wisp=!turn && !drift && brewing && t-last>=66;
    if(wisp && kept) {
      coffee.update(renderer,t/1000);
      coffee.redraw(renderer,camera);
      last=t;
    } else if(turn || wisp) {
      const v=views[view], portrait=camera.aspect<.9;
      camera.position.set(v[0],v[1],v[2]);
      camera.rotation.set(pitch*degrees,-yaw*degrees,0,"YXZ");
      camera.fov=limit((v[5]+(portrait?19:0)-(view==="entry" && camera.aspect>1.89?4:0))/zoom,28,94);
      camera.updateProjectionMatrix();
      player.step(t,reduced.matches);
      companion?.step(t);
      camera.updateMatrixWorld();
      auroraVisible=mood.value===3 && exterior.auroraInView(camera);
      exterior.update(reduced.matches?0:t/1000, auroraVisible && canvasVisible && motion?t:null);
      findSpots();
      coffee.update(renderer,reduced.matches?7.3:t/1000);
      renderer.render(scene,camera);
      brewing=!reduced.matches && !document.hidden && coffee.inView(renderer,camera);
      // The first quiet frame after a move is the one worth keeping.
      kept=wisp;
      if(kept) coffee.keep(renderer);
      dirty=false;
      last=t;
    }
    // The camera may just have turned towards the aurora; keep the loop alive
    // from this frame. Facing away, a quiet room returns to its idle behavior.
    if(((vigorous || daylightSnow || (mood.value===3 && auroraVisible && canvasVisible)) && motion) || (brewing && !document.hidden)) frame=requestAnimationFrame(render);
  }
  // Where the record player and the companion are on screen, for their taps
  // and their keyboard buttons. The eye only ever stands in eight places, so
  // one look from each says whether furniture is in the way.
  const spots={deck:{box:player.box}};
  for(const [id,box] of Object.entries(things)) if(box) spots[id]={box};
  if(companion) spots.companion={box:companion.box};
  for(const s of Object.values(spots)) {
    s.middle=s.box.getCenter(new T.Vector3()); s.clear={}; s.shown=null;
    s.corners=[0,1,2,3,4,5,6,7].map(i=>new T.Vector3(...["x","y","z"].map((k,n)=>s.box[i>>n&1?"max":"min"][k])));
  }
  const solid=()=>scene.children.filter(m=>m.isMesh);
  let near=false;
  const screen=p=>{
    const q=p.clone().project(camera);
    return [(q.x+1)*canvas.clientWidth/2,(1-q.y)*canvas.clientHeight/2];
  };
  function findSpots() {
    const eye=camera.position;
    near=eye.distanceTo(spots.deck.middle)<3.2;
    for(const [id,s] of Object.entries(spots)) {
      const seen=s.corners.map(c=>c.clone().project(camera)), mid=s.middle.clone().project(camera);
      let shown=null;
      if(Math.abs(mid.x)<.96 && Math.abs(mid.y)<.94 && seen.every(p=>p.z<1)) {
        // The first look comes before the first draw has placed the harbour.
        if(!(view in s.clear)) scene.updateMatrixWorld();
        s.clear[view]??=[s.middle,...[2,3,6,7].map(i=>s.corners[i])].filter(p=>{
          const ray=new T.Raycaster(eye,p.clone().sub(eye).normalize());
          const hit=ray.intersectObjects(solid())[0];
          return !hit || hit.distance>eye.distanceTo(p)-.3;
        }).length>2;
        if(s.clear[view]) {
          const w=canvas.clientWidth, h=canvas.clientHeight, xs=seen.map(p=>(p.x+1)*w/2), ys=seen.map(p=>(1-p.y)*h/2);
          const left=Math.min(...xs), top=Math.min(...ys);
          shown={x:left,y:top,w:Math.max(...xs)-left,h:Math.max(...ys)-top};
        }
      }
      if(JSON.stringify(shown)!==JSON.stringify(s.shown)) onSpot(id,shown);
      s.shown=shown;
    }
  }
  const greet=()=>companion?.trigger(performance.now(),reduced.matches,draw);
  function draw() {
    dirty=true;
    if(!frame) frame=requestAnimationFrame(render);
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h) return;
    camera.aspect=w/h;
    renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,Math.sqrt(2250000/w/h)));
    renderer.setSize(w,h,false);
    draw();
  }
  function look(turn,tilt){
    yaw=turn%360; pitch=limit(tilt,-87,87);
    draw();
  }
  function go(key){
    view=key; zoom=1;
    const v=views[key];
    look(v[3],v[4]);
  }
  function magnify(factor){
    zoom=limit(zoom*factor,.8,2);
    draw();
  }
  const reach=new T.Box3();
  const contacts=new Map();
  let tapped=null;
  const span=()=>{
    const [a,b]=[...contacts.values()];
    return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
  };
  canvas.addEventListener("pointerdown",e=>{
    if(e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    contacts.set(e.pointerId,e);
    tapped=contacts.size===1?e:null;
  });
  canvas.addEventListener("pointermove",e=>{
    const prev=contacts.get(e.pointerId);
    if(!prev) return;
    const distance=contacts.size===2?span():0;
    contacts.set(e.pointerId,e);
    if(tapped && Math.hypot(tapped.clientX-e.clientX,tapped.clientY-e.clientY)>5) tapped=null;
    if(distance>0) magnify(span()/distance);
    else if(contacts.size===1){
      const step=camera.fov/canvas.clientHeight*1.28;
      look(yaw-(e.clientX-prev.clientX)*step,pitch+(e.clientY-prev.clientY)*step);
    }
  });
  canvas.addEventListener("lostpointercapture",e=>{ contacts.delete(e.pointerId); tapped=null; });
  canvas.addEventListener("pointerup",e=>{
    contacts.delete(e.pointerId);
    const from=tapped;
    tapped=null;
    // A quick flick may end without a single move event in between.
    if(!from || Math.hypot(from.clientX-e.clientX,from.clientY-e.clientY)>5) return;
    const rect=canvas.getBoundingClientRect(), ray=new T.Raycaster();
    ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
    // Whatever stands nearest under the finger gets the tap.
    const hit=ray.intersectObjects(solid())[0], wall=hit?.distance??Infinity, robot=companion?.hit(ray)??Infinity;
    if(robot<wall) return onTap("companion");
    const point=hit?.point, x=e.clientX-rect.left, y=e.clientY-rect.top;
    for(const id of ["cup","sketch","laptop","chair"]) {
      // The cup stands on a bare table and the chair on its rug.
      if(point && spots[id] && reach.copy(spots[id].box).expandByScalar(.004).containsPoint(point)) return onTap(id);
    }
    if(point && point.z>2.28 && Math.abs(point.x-1.92)<.53 && point.y<2.23) return onTap("door");
    // Small things far away: never less than a fingertip, and nearest first.
    let best=null, least=Infinity;
    for(const [id,s] of Object.entries(spots)) {
      if(!s.shown || id==="companion" || wall<=camera.position.distanceTo(s.middle)-.3) continue;
      const {x:left,y:top,w,h}=s.shown, dx=Math.abs(x-left-w/2), dy=Math.abs(y-top-h/2), whole=id==="deck";
      if(dx<=Math.max(24,whole?w/2:0) && dy<=Math.max(24,whole?h/2:0) && Math.hypot(dx,dy)<least) { best=id; least=Math.hypot(dx,dy); }
    }
    onTap(best);
  });
  canvas.addEventListener("keydown",e=>{
    const key=e.key, move={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[key];
    if(move) look(yaw+move[0],pitch+move[1]);
    else if(key==="Home") go(view);
    else if(["+","=","-"].includes(key)) magnify(key==="-"?.88:1.14);
    else return;
    e.preventDefault();
  });
  // Changing the motion setting mid-greeting puts the companion back at once.
  function settle() {
    calm=reduced.matches;
    companion?.rest();
    draw();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  const visibility=new IntersectionObserver(([entry])=>{canvasVisible=entry.isIntersecting;draw();});
  visibility.observe(canvas);
  canvas.addEventListener("webglcontextlost",()=>{
    observer.disconnect(); visibility.disconnect();
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change",settle);
    document.removeEventListener("visibilitychange",draw);
    companion?.dispose();
  },{once:true});
  reduced.addEventListener("change",settle);
  document.addEventListener("visibilitychange",draw);
  resize();
  cancelAnimationFrame(frame);
  render(performance.now());
  const meshes=[];
  scene.traverse(x=>{ if(x.isMesh && x.material.visible) meshes.push(x); });
  return {
    go,look,magnify,greet,
    playing(on){
      if(on===spinning) return;
      spinning=on;
      player.play(on,performance.now());
      draw();
    },
    change(mode){
      if(mode===mood.value) return;
      mood.value=mode; exterior.change(mode); companion?.syncMood(mode); draw();
    },
    spots:()=>Object.fromEntries(Object.entries(spots).map(([id,s])=>[id,{shown:s.shown,at:screen(s.middle)}])),
    companion:()=>companion && {...companion.info(),shown:spots.companion.shown,at:screen(spots.companion.middle)},
    physicsAudit:()=>checks,
    aurora:()=>({visible:auroraVisible && canvasVisible,...exterior.auroraInfo()}),
    info:()=>({view,eye:camera.position.toArray(),yaw,pitch,zoom,spinning,deck:spots.deck.shown,arm:player.lever.rotation.y,platter:player.plate.rotation.y,mood:mood.value,meshes:meshes.length,
      vertices:meshes.reduce((sum,m)=>sum+m.geometry.attributes.position.count,0),
      triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls,
      textures:renderer.info.memory.textures,frame:renderer.info.render.frame,
      size:[canvas.width,canvas.height]})
  };
}
