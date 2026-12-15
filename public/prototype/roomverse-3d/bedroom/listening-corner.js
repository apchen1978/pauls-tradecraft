// Brooklyn Windowsill. Keep the room lights and animation clocks in bedroom.js.
import * as T from "../vendor/three.module.min.js";

// Use the existing surface and lighting pass. Each finish gets a distinct program key.
function finish(mesh, key, fragment, prelude = "", slot = null) {
  const mat = (slot === null ? mesh.material : mesh.material[slot]).clone();
  if (slot === null) mesh.material = mat;
  else mesh.material[slot] = mat;
  mat.customProgramCacheKey = () => "brooklyn-" + key;
  mat.onBeforeCompile = shader => {
    const vars = "varying vec3 P, N, L;\n";
    shader.vertexShader = vars + shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      P = (modelMatrix * vec4(position,1.)).xyz;
      N = mat3(modelMatrix) * normal;
      L = position;`);
    shader.fragmentShader = vars + prelude + "\n" + shader.fragmentShader.replace("#include <opaque_fragment>", fragment + "\n#include <opaque_fragment>");
  };
}

export function finishListeningCorner(root) {
  const shader = (name, fragment, prelude, slot) => finish(root.getObjectByName(name), name, fragment, prelude, slot);
 const wood=`
 float grain(vec2 p){
   p.y+=.0021*sin(p.x*20.+sin(88.*p.y))+.0012*sin(p.x*32.+p.y*92.);
   float n=.48*sin(636.*p.y)+.34*sin(1739.*p.y+1.4*cos(p.x*14.))+.18*sin(3420.*p.y+p.x*16.);
   return 1.+.26*n+.14*sin(p.y*146.+sin(p.x*19.));
 }
 `;
 shader('turntable-plinth',`
    float g=grain(vec2(L.x+L.z,L.y));float e=smoothstep(.0,.012,.035-abs(L.y));
    outgoingLight=(outgoingLight*vec3(1.,.9,.79)+vec3(.055,.018,.006)*(.65+.35*N.x))*g*(.5+.5*e);
    outgoingLight=mix(outgoingLight,vec3(.38,.21,.085)*(.77+.28*N.x),1.-smoothstep(.0006,.00155,abs(L.y-.021)));
    outgoingLight*=1.-.65*(1.-smoothstep(.0007,.002,abs(L.y+.023)));`,wood);
 shader('turntable-top-plate',`
    float fall=smoothstep(.171,.189,length(L.xz+vec2(.05,0.)));
    outgoingLight=(.53*outgoingLight+vec3(.015,.018,.027)+vec3(.052,.066,.084)*exp(-85.*abs(L.z+L.x*.38+.052)))*(.32+.68*fall);
    outgoingLight+=vec3(.14,.073,.022)*exp(-8.*length(L.xz-vec2(.24,.07)));
    outgoingLight*=.24+.76*smoothstep(.014,.023,length(L.xz-vec2(.15,.12)));`);
 shader('turntable-record',`
    vec2 v=P.xz-vec2(-.75,-2.29); float d=length(v);
    vec2 u=v/max(.00001,d);
    float cold=pow(abs(dot(u,normalize(vec2(.75,.66)))),17.);
    float gold=pow(abs(dot(u,normalize(vec2(-.4,.92)))),28.);
    float groove=.82+.11*cos(820.*d)+.07*cos(1363.*d);
    float cut=1.-.62*pow(.5+.5*cos((d-.046)*284.),24.);
    float rim=smoothstep(.144,.148,d);
    vec3 shine=cold*vec3(.056,.1,.18)+gold*vec3(.20,.116,.043);
    vec3 disc=vec3(.006,.008,.015)+outgoingLight*.38+shine*groove*cut*(1.-rim*.7);
    disc+=.115*exp(-1200.*abs(d-.146));
    outgoingLight=mix(outgoingLight*1.32,disc,smoothstep(.036,.041,d));`,'',1);
 shader('speaker-pair-wood',`
    float g=grain(vec2(L.y,(L.x+L.z)*.64)); if(N.y>.5)g=grain(vec2(L.z,L.x*.54)); float f=smoothstep(.499,.536,L.y);
    outgoingLight=(outgoingLight*.52+vec3(.037,.019,.012)*(.3+.37*N.x+.75*max(N.y,0.)))*g*(.52+.48*f);
    outgoingLight+=vec3(.052,.072,.11)*pow(max(0.,dot(N,normalize(vec3(0.,1.,-.78)))),6.);`,wood);
 shader('speaker-pair-details',`
   vec2 uv=vec2(abs(L.x)-.4,L.y);
   float w=length(uv-vec2(0.,.595)),tw=length(uv-vec2(0.,.69));
   float a=atan(uv.y-.595,uv.x),b=atan(uv.y-.69,uv.x);
   float n=.5+.5*dot(normalize(N),normalize(vec3(.5,.78,.15)));
   vec3 copper=vec3(.449,.141,.041);
   vec3 brass=vec3(.62,.374,.172);
   vec3 nickel=mix(vec3(.097,.115,.136),vec3(.53,.4,.28),n*n);
   float cut=sin(1190.*L.x)*sin(1580.*L.y);
   vec3 c=vec3(.021,.024,.029)*(.94+.16*cut)*(.68+.54*n);
   if(abs(uv.x)>.0715||abs(uv.y-.625)>.116)c=nickel*.78;
   if(w<.048)c=nickel*(.36+.63*pow(.5+.5*sin(2.*a+.55),2.))*(.57+n);
   if(w<.04)c=vec3(.009,.012,.017)*(.64+.75*n)+.005;
   if(w<.031)c=copper*(.42+.12*cos(w*1650.)+.20*sin(2.*a+.4)+.55*pow(.5+.5*cos(a-1.),6.));
   if(w<.012)c=vec3(.015,.017,.022)*(.65+n)+.064*pow(n,8.);
   if(w>.042&&w<.046&&L.z>.068)c=vec3(.009,.012,.018);
   if(tw<.025)c=brass*(.32+.59*pow(.5+.5*sin(2.*b+.6),2.));
   if(tw<.019)c=vec3(.009,.012,.021)+.047*pow(n,3.);
   if(tw<.009)c=brass*(.16+.75*pow(n,5.));
   if(uv.y<.530&&uv.y>.524){
      if(abs(uv.x-.052)<.004)c=vec3(.41,.727,.91);
      if(abs(L.x-.386)<.039||abs(L.x+.414)<.039)c=mix(vec3(.003),brass*.54,smoothstep(.29,.6,cos(940.*L.x)));
   }
   outgoingLight=c+.16*outgoingLight;`);
 shader('vinyl-top',`
    vec2 d=abs(L.xz-vec2(0.,.01))-vec2(.225,.175);
    vec2 sp=abs(vec2(abs(L.x)-.4,L.z+.03))-vec2(.08,.09);
    float dist=min(length(max(d,vec2(0.))),length(max(sp,vec2(0.))));
    outgoingLight*=.34+.66*smoothstep(.0,.023,dist);`);
 shader('vinyl-sleeve-row',`
    float x=floor((L.x+.01)*125.);
    vec3 light=mix(vec3(.85,.7,.69),vec3(.68,.91,.95),.5+.5*sin(x*311.));
    outgoingLight=(outgoingLight*1.31+.006)*light*(.37+.63*smoothstep(.145,.2,L.y)*smoothstep(-.476,-.368,-L.y));`);
 // Welts sit on the original chair surface. Stitch along the padded contour, leaving the wood joint untouched.
 shader('woven-upholstery',`
   bool back=L.y>.56;
   vec2 a=back?vec2(L.x/.183,(L.y-.724+.012*pow(abs(L.x/.183),2.))/.08):vec2(L.x/.229,(L.z-.024)/.19);
   float edge=pow(pow(abs(a.x),6.45)+pow(abs(a.y),6.45),.155);
   float side=smoothstep(.5,.91,abs(a.x)-abs(a.y)+.18);
   float along=side>.5?(back?L.y:L.z):L.x;
   float s=1.-smoothstep(.01,.023,abs(edge-.882));
   float f=smoothstep(.1,.48,cos(890.*along));
   float grazing=pow(1.-clamp(abs(dot(normalize(N),normalize(cameraPosition-P))),0.,1.),3.);
   outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.2126,.7152,.0722))),.96)*vec3(.94,.79,.38)*(.82+.2*smoothstep(.425,.805,L.y));
   outgoingLight+=vec3(.024,.034,.022)*grazing;
   outgoingLight=outgoingLight*(1.-.4*s)+vec3(.125,.094,.05)*f*s;
   outgoingLight+=vec3(.052,.036,.014)*exp(-12.*abs(P.z+1.98));
 `);
 shader('walnut-frame',`
   float pin=step(.85,vColor.r)*step(vColor.b,.4);
   float sheen=pow(max(0.,dot(normalize(N),normalize(vec3(.6,.77,-.24)))),9.);
   outgoingLight*=mix(vec3(1.),vec3(.56,.54,.58),1.-pin)*vec3(.72,.66,.63)*(.72+.28*smoothstep(.04,.65,L.y));
   outgoingLight+=vec3(.14,.084,.031)*sheen+vec3(.09,.11,.16)*pow(max(0.,dot(normalize(N),normalize(vec3(-.1,.6,-.78)))),13.);
   outgoingLight+=vec3(.16,.086,.03)*pin;
 `);
}

export function finishMoonCup(mug) {
  mug.updateWorldMatrix(true, true);
  const parts = new Map();
  mug.traverse(o => { if (o.isMesh) parts.set(o.material.name, o); });
  const liquid = parts.get("Dark coffee surface");
  if (!liquid) return;
  const centre = new T.Box3().setFromObject(liquid, true).getCenter(new T.Vector3());
  const shader = (name, fragment) => {
    if (parts.has(name)) finish(parts.get(name), name, fragment, `const vec2 cup = vec2(${centre.x},${centre.z});\n`);
  };
 const glaze=`
  float h=clamp(L.y/.095,0.,1.);
  vec3 view=normalize(cameraPosition-P);
  vec3 n=normalize(N);
  vec3 refl=reflect(-view,n);
  float glint=pow(max(dot(refl,normalize(vec3(-.82,.51,.21))),0.),24.);
  float edge=pow(1.-clamp(dot(view,n),0.,1.),2.);
  float rng=fract(sin(dot(floor(P.xy*1700.+P.z*743.),vec2(12.9898,78.233)))*43758.5453);
  float varg=1.+(rng-.5)*.19;
  vec3 jade=mix(vec3(.005,.024,.036),vec3(.014,.123,.135),.6*h+.37*max(n.x,0.));
  vec3 shine=vec3(.45,.58,.69)*glint+.064*edge;
  vec3 clay=vec3(.58,.395,.214);
  vec3 gilt=vec3(.92,.43,.087);
  vec3 base=jade;
 `;
 shader('Mug ceramic body',glaze+`
   float u=atan(P.x-cup.x,P.z-cup.y)-.305;
   float rr=length(P.xz-cup);
   float hillside=.48+.045*sin(4.7*u+1.)+.1*cos(3.6*u-.19)+.018*sin(11.*u);
   float nearHill=.30+.08*sin(4.*u+1.)+.047*cos(6.*u-.7);
   float bottom=.176+.048*sin(4.*u);
   base=mix(base,vec3(.095,.212,.213),smoothstep(h-.006,h+.006,hillside));
   base=mix(base,vec3(.01,.056,.066),smoothstep(h-.006,h+.006,nearHill));
   base=mix(base,vec3(.005,.03,.043),smoothstep(h-.006,h+.006,bottom));
   float moon=length(vec2((u+.31)*.41,h-.645));
   base=mix(base,gilt*1.35,1.-smoothstep(.108,.117,moon));
   base=mix(base,vec3(.64,.295,.064),.83*(1.-smoothstep(.004,.014,abs(h-nearHill))));
   base=mix(base,clay,smoothstep(.916,.947,h));
   base=mix(base,gilt,1.-smoothstep(.007,.017,abs(h-.913)));
   base=mix(base,vec3(.136,.072,.035),1.-smoothstep(.052,.064,h));
   if(rr<.0378&&h>.69)base=clay*(.34+.66*smoothstep(.8,1.,h));
   outgoingLight=base*varg*(.71+.48*max(0.,n.x)+.41*max(n.y,0.))+shine+.035*outgoingLight;`);
 shader('Mug C handle',glaze+`
    outgoingLight=jade*1.3*varg+shine+.04*outgoingLight;`);
 shader('Dark coffee surface',`
    vec2 q=(P.xz-cup)/.0358;
    float a=atan(q.y,q.x);float d=length(q);
    float oil=smoothstep(.83+.037*sin(9.*a)+.025*cos(27.*a),.97,d);
    float light=exp(-85.*pow(abs(q.y+.4*q.x+.36),2.));
    outgoingLight=mix(vec3(.044,.012,.004),vec3(.42,.177,.042),oil)+vec3(.32,.175,.065)*light*.32+.007*outgoingLight;`);
}

// Sweep the olive shell in local coordinates. The pressure line and seam share its rim.
export function glassesShell(width, height, length) {
 const pos=[],indices=[],colors=[],N=28;
 // Rounded clam shell: a rolled, leather-covered rim, recessed opening, brass thumb catch.
 const profile=[[0,.71,.8,.34],[.035,.84,.9,.51],[.12,.94,.96,.84],[.31,.995,1,1],[.404,1,1,.88],[.43,.985,.993,.35],[.45,.966,.981,.13],[.49,.967,.981,.12],[.51,.998,.998,.74],[.543,1,1,1],[.59,.997,.999,1],[.7,.956,.979,1],[.825,.834,.93,1],[.946,.56,.81,1],[.998,.24,.57,1],[1,.05,.285,1]];
 const power=(x,k)=>Math.sign(x)*Math.pow(Math.abs(x),k);
 for(const [j,[h,w,l,tint]] of profile.entries())for(let k=0;k<N;k++){
    const a=k*2*Math.PI/N,x=.5*width*w*power(Math.cos(a),.56),z=.5*length*l*power(Math.sin(a),.56);
    pos.push(x,h*height,z);const shade = Math.floor(h*100) === 59 && k%2===0 ? [.23,.16,.078] : [.081,.125,.077];
    colors.push(...shade.map(c=>c*tint));
    const me=j*N+k,right=j*N+(k+1)%N;
    if(j)indices.push(me-N,me,right-N,right-N,me,right);
 }
 const last=(profile.length-1)*N;
 for(let i=1;i<N-1;i++)indices.push(0,i,i+1,last,last+i+1,last+i);
 const shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(pos,3));shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));shell.setIndex(indices);shell.computeVertexNormals();

  shell.setAttribute("uv",new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));
  return shell;
}

// Stationary music screen for the night mood. No timer, audio or additional light.
export function moonScreen() {
 const a=document.createElement('canvas');a.width=270;a.height=572;
 const ctx=a.getContext('2d');ctx.scale(.5,.5);
 const dot=(x,y,r,ink)=>{ctx.fillStyle=ink;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 const line=(x,y,w,h,ink)=>{ctx.fillStyle=ink;ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill()};
 ctx.beginPath();ctx.roundRect(0,0,540,1144,65);ctx.clip();
 const sky=ctx.createLinearGradient(30,0,130,1144);
 for(const [t,k] of [[0,'#131d3b'],[.26,'#385c81'],[.48,'#e8ab7c'],[.61,'#2b4664'],[1,'#071427']])sky.addColorStop(t,k);
 ctx.fillStyle=sky;ctx.fillRect(0,0,540,1144);
 dot(360,322,69,'#ffddae');
 for(let i=0;i<4;i++){ctx.fillStyle=['#49678b','#244663','#132c4a','#0c1c33'][i];ctx.beginPath();ctx.moveTo(0,1144);for(let x=0;x<=544;x+=4)ctx.lineTo(x,464+67*i+86*Math.sin(x*.007+i*1.52)+24*Math.sin(x*.019+i));ctx.lineTo(544,1144);ctx.fill()}
 const ink='#ebf2f8';line(197,22,146,34,'#040916');dot(315,39,9,'#1a2534');
 for(let i=0;i<4;i++)line(392+11*i,51-i*5,7,8+i*5,ink);
 line(454,39,41,19,ink);line(190,1100,160,9,ink);
 for(let i=0;i<42;i++){const h=7+46*Math.abs(Math.sin(i*.7)*Math.cos(i*.34));line(64+i*10,770-h/2,5,h,i<19?'#fbce97':'#6886a4')}
 dot(270,915,61,'#d1dce8');for(const x of [249,277])line(x,886,14,58,'#172839');
 for(const sgn of [-1,1]){ctx.fillStyle=ink;for(const k of [0,1]){const x=270+sgn*(128+30*k);ctx.beginPath();ctx.moveTo(x,892);ctx.lineTo(x,938);ctx.lineTo(x+sgn*31,915);ctx.fill()}}
 const reflection=ctx.createLinearGradient(0,390,505,626);for(const [t,color] of [[0,'#fff5df24'],[.24,'#fff0ca0f'],[.25,'#fff0ca03'],[.87,'#a5d2ff07'],[1,'#9cb9dc20']])reflection.addColorStop(t,color);
 ctx.fillStyle=reflection;ctx.fillRect(0,0,540,1144);
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;

 return tex;
}
