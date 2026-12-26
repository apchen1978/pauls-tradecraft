const $=id=>document.getElementById(id)
export const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let audioCtx
export let sound=false
export function stopWheel(){stop()}
let stop=()=>{}
export function tick(kind='click'){
 if(!sound||!audioCtx)return
 const ctx=audioCtx,t=ctx.currentTime
 const duration=kind==='paper'?.22:kind==='roll'?.10:.055
 const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate)
 let d=buffer.getChannelData(0)
 for(let i=0;i<d.length;i++){
   const f=i/d.length
   d[i]=(Math.random()*2-1)*Math.pow(1-f,2)*(kind==='paper'?.45+.4*Math.cos(f*20):1)
 }
 const s=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
 s.buffer=buffer;filter.type='bandpass';filter.frequency.value=kind==='paper'?3300:kind==='roll'?440:1100
 g.gain.value=kind==='paper'?.25:.38
 s.connect(filter).connect(g).connect(ctx.destination);s.start(t)
}
export function speaking(){

 const b=$('bubble')
 if(!b||reduce.matches)return
 b.classList.remove('speak');b.offsetWidth;b.classList.add('speak')
}
// Revolved rubber tyre and recessed five-spoke hub, projected onto the desk.
export function mountWheel(){
 const el=$('spinner'),canvas=$('wheel'),c=canvas.getContext('2d')
 const side=104,scale=Math.min(3,devicePixelRatio||1)
 canvas.width=canvas.height=side*scale
 c.scale(scale,scale)
 const circle=(r,fill,line,width=1)=>{
   c.beginPath();c.arc(0,0,r,0,2*Math.PI)
   if(fill){c.fillStyle=fill;c.fill()}
   if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
 }
 function metal(a,b){
   const g=c.createLinearGradient(-19,-24,15,28)
   g.addColorStop(0,a);g.addColorStop(.36,b);g.addColorStop(.62,a);g.addColorStop(1,b)
   return g
 }
 function draw(angle,yaw){
   c.clearRect(0,0,side,side);c.save();c.translate(52,52)
   const dx=Math.sin(yaw),xx=Math.cos(yaw)
   for(let z=-12;z<=12;z++){
     c.save();c.translate(dx*z,0);c.scale(xx,1)
     const r=39-Math.pow(Math.max(0,Math.abs(z)-8)/4,2)*3
     const g=c.createLinearGradient(0,-40,0,40)
     g.addColorStop(0,'#ab8c6c');g.addColorStop(.14,'#544644');g.addColorStop(.65,'#221f22');g.addColorStop(1,'#0a1217')
     circle(r,z%6===0?'#17191b':g,'#16181a',.42);c.restore()
   }
   c.lineWidth=1.1;c.strokeStyle='#e6cc9d66'
   for(let i=0;i<26;i++){
     const a=angle+i*Math.PI/13
     if(Math.cos(a)>-0.18)continue
     const x=Math.cos(a)*39*xx,y=Math.sin(a)*39
     c.beginPath();c.moveTo(x-9*dx,y);c.lineTo(x+9*dx,y);c.stroke()
   }
   c.translate(12*dx,0);c.scale(xx,1)
   circle(36,metal('#474343','#242325'),'#131516',1.8)
   circle(32,null,'#d4b78377',1);circle(29,'#101719','#181516',2)
   circle(26,metal('#98754d','#ebcd8f'),'#625848',1.2)
   circle(22,'#1b2326','#171d1e',2)
   c.save();c.rotate(angle)
   for(let i=0;i<5;i++){
     c.rotate(Math.PI*2/5);c.fillStyle='#af9268';c.strokeStyle='#fff0bf';c.lineWidth=1
     c.beginPath();c.moveTo(-5,-8);c.lineTo(-2,-23);c.lineTo(5,-23);c.lineTo(5,-8);c.fill();c.stroke()
     c.save();c.translate(0,-24);circle(1.5,'#483d33');c.restore()
   }
   c.strokeStyle='#f5a64e';c.lineWidth=3;c.beginPath();c.arc(0,0,34,-.18,.16);c.stroke()
   circle(12,'#483b30','#f5d8a6',1.3);circle(9,'#e1c796','#201f21',2);circle(5,'#303334')
   c.fillStyle='#f8d8aa';c.fillRect(-3,-.9,6,1.8)
   c.restore();c.restore()
 }
 let raf=0,last=0,x=.12,spin=0,v=0,y=0,vy=0,drag=null,moving=false
 const width=()=>Math.max(1,el.clientWidth-canvas.offsetWidth-14)
 function paint(){
   const r=canvas.offsetWidth/104
   canvas.style.transform='translate3d('+(7+x*width())+'px,'+(-y*r)+'px,0)'
   el.querySelector('.tap').classList.toggle('left',x>.55);const shadow=$('shade')
   if(shadow){shadow.style.transform='translateX('+(7+x*width())+'px) scaleX('+(1-y/80)+')';shadow.style.opacity=.7-y/95}
   draw(spin,.39+.06*Math.sin(2*spin))
 }
 function step(now){
   const dt=Math.min(.035,(now-last)/1000);last=now
   let w=width(),old=x
   x+=v*dt/w
   v=Math.sign(v)*Math.max(0,Math.abs(v)-dt*(Math.abs(v)*.84+130))
   if(x>=1||x<=0){x=Math.max(0,Math.min(1,x));v*=-.48;vy=85;tick('roll')}
   spin+=(x-old)*w/(canvas.offsetWidth*.375)
   y+=vy*dt;vy-=dt*750
   if(y<=0){if(vy<-76)tick('roll');y=0;vy=vy<-50?-vy*.36:0}
   paint()
   if(Math.abs(v)>0||y>0||vy>0)raf=requestAnimationFrame(step)
   else{moving=false;el.classList.add('land')}
 }
 function start(speed,jump){
   cancelAnimationFrame(raf);el.classList.remove('land')
   if(reduce.matches){x=x>.5?.18:.77;spin+=2;y=0;paint();return}
   moving=true;v=speed;vy=jump;last=performance.now();raf=requestAnimationFrame(step)
 }
 function kick(){const w=width();tick('roll');start((x>.5?-1:1)*Math.sqrt(w*970),136)}
 el.onpointerdown=e=>{
   if(e.button!==0)return
   if(moving)cancelAnimationFrame(raf)
   drag={id:e.pointerId,x:e.clientX,p:x,d:0};el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const d=e.clientX-drag.x
   if(Math.abs(d)<5&&drag.d===0)return
   const old=x;drag.d=d;x=Math.max(0,Math.min(1,drag.p+d/width()))
   spin+=(x-old)*width()/(canvas.offsetWidth*.375);y=0;paint()
 }
 el.onpointerup=el.onpointercancel=e=>{
   if(!drag)return
   const d=drag.d;drag=null
   if(Math.abs(d)>5)start(Math.sign(d)*Math.min(500,Math.abs(d)*2),45)
   else if(e.type==='pointerup')kick()
   else start(0,0)
 }
 el.onclick=e=>{if(e.detail===0)kick()}
 const watch=new ResizeObserver(paint);watch.observe(el)
 y=reduce.matches?0:27;paint()
 if(!reduce.matches)start(Math.sqrt(width()*770),0)
 stop=()=>{cancelAnimationFrame(raf);watch.disconnect()}
}
export function mark(){
  return '<svg class="gauge" viewBox="0 0 320 100" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><defs><pattern id="ruled" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0v8m6-8v4"/></pattern></defs><rect x="12" y="8" width="296" height="19" rx="2" fill="url(#ruled)"/><path d="M65 27v48l-9-14V27" fill="#eab353"/><path d="M73 72h166" stroke-dasharray="4 4"/><g class="slide"><rect x="228" y="4" width="43" height="28" rx="4" fill="#d9ebeb"/><path d="M248 32v44l9-13V32" fill="#eab353"/><circle cx="249" cy="18" r="5"/></g><g stroke="#a9dbbf" stroke-width="2"><circle cx="65" cy="74" r="9"/><circle cx="248" cy="74" r="9"/></g><text x="157" y="63" text-anchor="middle" stroke="none" fill="#ffe39e" font-size="16" font-weight="bold">? mm</text></svg>'
}

export async function toggleSound(){
  audioCtx??=new AudioContext()
  await audioCtx.resume()
  sound=!sound
  tick('paper')
}
