// A deterministic silhouette at every round, with one short transition between them.
export function harbor(sea) {
let phase=0,frame=0,won=false,ambient=0,drift=0;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
function paint(t,pulse=0){
 const w=sea.clientWidth,h=sea.clientHeight;
 if(!w||!h)return;
 const px=Math.min(2.5,devicePixelRatio||1.5);
 if(sea.width!==Math.round(w*px)||sea.height!==Math.round(h*px)){sea.width=Math.round(w*px);sea.height=Math.round(h*px)}
 const g=sea.getContext('2d');
 const H=168, scale=h/H, W=w/scale;
 g.setTransform(sea.width/W,0,0,sea.height/H,0,0);
 let seed=307;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const blend=(a,b,v)=>{let va=parseInt(a,16),vb=parseInt(b,16);return 'rgb('+[16,8,0].map(k=>Math.round(((va>>k)&255)*(1-v)+((vb>>k)&255)*v)).join(',')+')'};
 const dusk=Math.min(1,t/4),d=(a,b)=>blend(a,b,dusk);
 function grad(x0,y0,x1,y1,points){const c=g.createLinearGradient(x0,y0,x1,y1);points.forEach(([p,k])=>c.addColorStop(p,k));return c}
 function box(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
 function path(c,a,b=0){g.beginPath();for(let i=0;i<a.length;i+=2){if(i)g.lineTo(a[i],a[i+1]);else g.moveTo(a[i],a[i+1])}if(b){g.strokeStyle=c;g.lineWidth=b;g.stroke()}else{g.closePath();g.fillStyle=c;g.fill()}}
 function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
 const shore=118, sx=W*(W<510 ? 0.698 : 0.673),sy=60+13.4*t;
 const ink=d('102f3a','061729'),near=d('214654','0d2233'),pale=d('ffcf8c','f99264'),warm=d('ff914d','ffb85c');
 box(0,0,W,H,grad(0,0,0,shore,[[0,d('527786','102843')],[.32,d('de8d71','444465')],[.65,d('ffc47e','ad5960')],[1,d('ffe1a0','ff9568')]]));
 const back=g.createRadialGradient(sx,sy,1,sx,sy,147);
 back.addColorStop(0, 'rgba(255,210,105,.69)');back.addColorStop(1,'rgba(255,116,53,0)');
 box(0,0,W,shore,back);
 for(let j=0;j<50;j++){
   let x=rand()*W,y=rand()*70;g.globalAlpha=(.22+.64*rand())*Math.max(0,(dusk-.47)*1.88);dot(x,y,.35+rand()*.57,'#fff7d1');
 }
 g.globalAlpha=1;
 const r=Math.min(29,W*.059);
 dot(sx,sy,r,d('fff0ac','ffd180'));
 for(let j=0;j<38;j++){
   const x=rand()*W,y=rand()*82,l=12+rand()*110;
   g.globalAlpha=.06+.19*rand();
   path(j%4?pale:near,[x,y,x+l*.19,y-1,x+l*.45,y-2.5*rand(),x+l*.7,y-1,x+l,y+.1,x+l*.34,y+.5]);
 }
 g.globalAlpha=1;
 for(let j=0;j<3;j++){
   let pts=[0,shore];
   for(let i=0;i<=W+4;i+=3){
     const nx=i/W, z=nx-.69, height=(Math.min(1,Math.abs(z)*4.2))*(53-j*7);
     const y=97+7*j-height*.68+(4+height*.088)*(Math.sin(i*.031+j*9)+.46*Math.cos(i*.069-j*3))+.95*Math.cos(i*.21+j*4)+2*rand();
     pts.push(i,y);
   }
   pts.push(W+3,shore);
   path([d('b57c65','794055'),d('875e58','4a3650'),d('4d5660','29314a')][j],pts);
 }
 for(let i=0;i<W;){
   let high=rand()*14+2+Math.min(1,Math.abs(i/W-.67)*3)*7,len=4+rand()*8;
   let c=rand()>.4?near:d('665659','1e2b40');
   if(i/W>.58&&i/W<.76)high*=.4;
   box(i,shore-high,len,high,c);
   if(rand()>.7)box(i+1,shore-high-2,len*.43,3,c);
   for(let row=4;row<high;row+=3.6)for(let col=1;col<len-1;col+=3.2){let lit=rand();if(lit<.19+.36*dusk)box(i+col,shore-row,1.35,1.15,pale)}
   i+=len-.5;
 }
 function crane(x,sz,dir,fg){
   g.save();g.translate(x,shore);g.scale(sz*dir,sz);
   box(-16,-4,32,4,fg);
   path(fg,[-13,0,-7,-37,6,-37,14,0],3.7);
   path(fg,[-9,-6,7,-32,-6,-32,11,-6],1.5);
   box(-14,-17,28,3,fg);
   box(-25,-43,77,3.7,fg);box(-20,-49,15,6,fg);
   path(fg,[-6,-43,1,-69,7,-43],2.5);
   path(fg,[-23,-44,1,-69,49,-43],1.1);
   path(fg,[-15,-44,1,-69,29,-43],.85);
   box(4,-37,8,6,fg);
   box(33,-40,.85,20,fg);box(37,-40,.85,20,fg);box(31,-20,9,2,fg);
   dot(1,-70,1.1,'#ff8651');
   g.restore();
 }
 crane(W*.425,.68,1,near);crane(W*.363,.86,1,ink);
 crane(W*.975,1.35,-1,ink);crane(W*.906,.95,-1,near);
 if(W>530)crane(W*.86,.73,-1,near);
 for(let i=0;i<5;i++){
   const x=sx-54+13*i+7*t,y=30+Math.sin(i*1.3)*6-t*3.2,sz=i%2?2.3:3.3;
   path(near,[x-sz,y-1.4,x-.7,y-.7,x,y+.45,x+sz*.44,y-.8,x+sz*1.2,y-1.4],.88)
 }
 box(0,shore,W,H-shore,grad(0,shore,0,H,[[0,d('547784','293753')],[.52,d('285769','132c47')],[1,d('173748','061f37')]]));
 box(sx-136,shore,272,H-shore,grad(sx-136,0,sx+136,0,[[0,'#ffae6700'],[.42,'#ffac6780'],[.5,'#ffce83cc'],[.58,'#ffac6780'],[1,'#ffae6700']]));
 for(let i=0;i<710;i++){
   const y=shore+rand()*49,x=rand()*W,l=1+rand()*24;
   g.globalAlpha=.1+.22*rand();
   box(x+Math.sin(y+t*1.9+pulse)*2.2,y,l,rand()*1.3,i%3?ink:pale)
 }
 for(let i=0;i<145;i++){
   const y=shore+rand()*48,l=rand()*16, x=sx+(rand()-.5)*(19+(y-shore)*.87);
   g.globalAlpha=rand()*(.62+.18*Math.sin(pulse*1.4+i));
   box(x-l/2+Math.sin(y*1.3+t+pulse)*3.2,y,l,rand()*1.66,d('ffe591','ff9e55'));
 }
 g.globalAlpha=1;
 function freighter(x,y,sz){
   g.save();g.translate(x,y);g.scale(sz,sz);
   g.globalAlpha=.56;
   for(let i=0;i<54;i++){let xx=rand()*171-88,yy=rand()*19;box(xx,yy,rand()*19,1+rand()*1.7,ink)}
   g.globalAlpha=1;
   path(ink,[-94,-16,-77,-15,-61,-14,62,-14,79,-21,99,-21,89,-5,79,0,-80,0,-90,-7]);
   path('#b44e31',[-89,-5,89,-5,81,0,-81,0]);
   box(-79,-35,17,21,ink);box(-83,-38,26,5,'#f4c48b');box(-81,-38,23,3,ink);box(-79,-45,16,7,ink);
   box(-77,-48,1,-6,ink);box(-70,-43,1.3,-15,ink);box(-76,-54,12,1,ink);
   box(-87,-32,6,16,ink);box(-87,-32,6,3,'#bb512d');
   for(let j=0;j<4;j++){box(-79+5*j,-37,3,1.5,pale);box(-77+4*j,-28,2,1.55,warm)}
   const cl=[d('ce542e','7d3633'),d('236378','194551'),d('ec9a4f','9a5840'),d('8e4235','562e33'),d('487983','2b4c58'),ink];
   for(let j=0;j<7;j++){
     const n=[2,2,3,3,2,2,1][j];
     for(let k=0;k<n;k++){
       const a=j*18.3-56,b=-23-k*9;
       box(a,b,18.3,9.3,ink);box(a+.5,b+.55,17,8,cl[(k*3+j*5+Math.floor(j/3))%6]);
       for(let u=0;u<6;u++)box(a+u*2.8+1,b+1.4,.74,6.6,'#0b262d55');
       box(a+.5,b,17,.74,'#fed67e80')
     }
   }
   box(81,-38,1.2,18,ink);path(ink,[72,-21,81,-34,85,-21],.7);box(78,-34,6,1,ink);
   for(let i=0;i<5;i++)box(54+i*5,-11,2,1.3,pale);
   box(-95,-16,23,1,pale);
   dot(-70,-58,1.2,'#ffe495');dot(81,-38,1.4,'#ffee95');
   g.restore()
 }
 const sz=Math.min(.97,W*.00178),xx=W*(W<525 ? 0.731 : 0.645)+t*3+Math.max(0,t-3)*W*(won ? 0.072 : 0);
 freighter(xx,137+Math.sin(t*3+pulse*.6)*.75,sz);
 path(ink,[0,132,W*.19,135,W*.305,161,W*.43,168,0,168]);
 path(ink,[W,144,W*.93,148,W*.87,168,W,168]);
 const mask=grad(0,0,W,0,[[0,'#082634f9'],[.18,'#0a2b37ed'],[W<515 ? 0.4 : 0.32,'#102f3bbc'],[W<515 ? 0.63 : 0.537,'#0b2b3800']]);
 box(0,0,W,H,mask);
 for(let i=0;i<2200;i++){const x=rand()*W,y=rand()*H;box(x,y,1,1,i%2?'#fff5c811':'#001a270d')}
}
let lastAmbient=0;
function startAmbient(){
 if(calm.matches||ambient)return;
 function loop(now){
   ambient=requestAnimationFrame(loop);
   if(document.hidden||frame||now-lastAmbient<95)return;
   lastAmbient=now;
   drift+=0.085;
   paint(phase,drift);
 }
 ambient=requestAnimationFrame(loop);
}
function sunset(target,success){
 won=success;
 cancelAnimationFrame(frame);
 frame=0;
 const old=phase,start=performance.now(),ms=target===4&&won?1350:670;
 if(calm.matches||old===target){phase=target;paint(phase,drift);startAmbient();return}
 function tick(now){
   let t=Math.max(0,Math.min(1,(now-start)/ms));
   phase=old+(target-old)*t*t*(3-2*t);paint(phase,drift);
   if(t<1)frame=requestAnimationFrame(tick);
   else { frame=0; startAmbient(); }
 }
 frame=requestAnimationFrame(tick)
}
const observer=new ResizeObserver(()=>paint(phase,drift));
observer.observe(sea);
return sunset;
}
