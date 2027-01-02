import * as T from "../vendor/three.module.min.js";
import { chairStudy } from "./laptop.js?v=auto";
import { lamps, desk, table, nook } from "./atelier.js?v=auto";
import { randomSequence, vec } from "./workshop.js?v=auto";

// One tile packs wood, warp/weft and ceramic speckle. Local coordinates
// mean a rotated spar carries its grain with it.
function finishes() {
  const n=512, data=new Uint8Array(n*n*4), random=randomSequence(246);
  const fibres=Array.from({length:n},()=>random());
  for(let y=0;y<n;y++) for(let x=0;x<n;x++){
    const i=(y*n+x)*4, a=x*Math.PI*2/n, b=y*Math.PI*2/n;
    const ring=y+5*Math.sin(a+2*Math.cos(b*3))+1.2*Math.sin(a*4+b*8)+12*Math.sin(b*4);
    const grain=fibres[Math.floor(ring+512)%512];
    data[i]=Math.floor(111+12*Math.sin(ring*.74)+7*Math.sin(ring*.227)+grain*34+32*(random()-.5));
    data[i+1]=Math.floor(80+random()*92+26*Math.cos(a*44)+26*Math.sin(b*44)+25*Math.cos((a+b)*22));
    data[i+2]=random()<.039?20:112+random()*42;
    data[i+3]=255;
  }
  const map=new T.DataTexture(data,n,n);
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipMapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.needsUpdate=true;
  return map;
}

// Soft occlusion under furniture, in floor coordinates. Both the rug and
// bare boards sample this field, including the individual feet.
function contact() {
  const c=document.createElement("canvas");
  c.width=1024; c.height=800;
  const ctx=c.getContext("2d");
  ctx.fillStyle="white"; ctx.fillRect(0,0,c.width,c.height);
  ctx.translate(512,400); ctx.scale(160,160);
  function pool(x,z,w,d,strength) {
    ctx.save(); ctx.translate(x,z); ctx.scale(w,d);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,"rgba(0,0,0,"+strength+")");
    g.addColorStop(1,"rgba(0,0,0,0)");
    ctx.fillStyle=g; ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  pool(desk[0],desk[2],1.34,.84,.21);
  pool(nook[0],nook[2],.71,.68,.19);
  pool(2.633,-1.296,.245,.245,.9);
  pool(table[0],table[2],.38,.36,.4);
  pool(-2.75,2.085,.172,.172,.94);
  pool(-2.349,-1.51,.20,.20,1.);
  pool(-2.99,-.395,.54,2.28,.88);
  pool(-1.27,2.27,1.77,.58,.92);
  pool(-.52,.152,.39,.36,.13);
  // Only the narrow occlusion at each sole is painted. The window and
  // the three lamps already cast the directional shadows via depth maps.
  function sole(x,z,r){
    pool(x,z,2.55*r,2.55*r,.40);
  }
  for(const s of [-1,1]) for(const t of [-1,1]){
    sole(desk[0]+s*.872,desk[2]+t*.349,.021);
    sole(-.52+s*.238,.152+t*.21,.015);
    sole(nook[0]+s*.265-t*.264,nook[2]+t*.266+s*.262,.018);
  }
  for(let i=0;i<3;i++)sole(table[0]+.196*Math.sin(i*Math.PI*2/3+.266),table[2]+.196*Math.cos(i*Math.PI*2/3+.266),.013);
  const map=new T.CanvasTexture(c);
  map.flipY=false;
  return map;
}

// Room 05 uses “the House”. The older shared plaque says “this House”.
const inscription="Christ is the Head of the House";
function lettering(){
  const canvas=document.createElement("canvas");
  canvas.width=1200; canvas.height=400;
  const ctx=canvas.getContext("2d");
  ctx.strokeStyle=ctx.fillStyle="#fff";
  ctx.lineWidth=5;
  ctx.strokeRect(12,12,1176,376);
  ctx.font="bold 133px Georgia, 'Times New Roman', serif";
  ctx.textAlign="center";
  const split=inscription.indexOf(" of ");
  ctx.fillText(inscription.slice(0,split),600,174,1090);
  ctx.fillText(inscription.slice(split+1),600,322,1090);
  const texture=new T.CanvasTexture(canvas);
  texture.anisotropy=4;
  return texture;
}

const vertexShader=`
  attribute vec3 grain;
  varying vec3 at, N, dye, weave;
  void main(){
    at=position; N=normal; dye=color; weave=grain;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;

const fragmentShader=`
  varying vec3 at, N, dye, weave;
  uniform float timeOfDay, rotationAngle;
  uniform sampler2D pattern, floorAO, painting, letters, study, shadows[4];
  uniform mat4 project[4];
  uniform vec3 sources[3];

  // The maps never move. Nine filtered depth tests soften the penumbra.
  float visibility(sampler2D depth, mat4 transform, vec3 n, float bias) {
    // Walls seen at grazing incidence should not shadow themselves.
    float offset=abs(at.x)>3.18 || abs(at.z)>2.48 ? .034 : bias;
    vec4 p=transform*vec4(at+n*offset,1.);
    vec3 q=p.xyz/p.w*.5+.5;
    if (p.w<=0. || any(lessThan(q,vec3(0.))) || any(greaterThan(q,vec3(1.)))) return 1.;
    float edge=1.-smoothstep(.32,.5,max(abs(q.x-.5),abs(q.y-.5)));
    float lit=0.;
    for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++){
      float d=texture2D(depth,q.xy+vec2(float(x),float(y))*.00145).x;
      lit+=step(q.z-.00017,d);
    }
    return mix(1.,lit/9.,edge);
  }
  vec3 lamp(vec3 origin, vec3 n, vec3 eye, float energy, float visible, float metal){
    vec3 d=origin-at;
    float r2=dot(d,d);
    vec3 l=normalize(d);
    float down=smoothstep(-.23,.78,l.y);
    float strength=energy*(.12+.88*down)/(.14+r2);
    float spec=pow(max(dot(n,normalize(eye+l)),0.),mix(24.,38.,metal));
    return vec3(1.,.645,.375)*strength*(.29+visible*.71)*(.17+max(dot(n,l),0.)+spec*(.08+metal*2.));
  }
  void main(){
    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    vec3 eye=normalize(cameraPosition-at);
    float kind=weave.z;
    bool wood=kind>.5 && kind<1.5;
    bool wool=kind>1.5 && kind<2.5;
    float brass=kind>2.5 && kind<3.5 ? 1.:0.;
    bool shade=kind>3.5 && kind<4.5;
    vec2 uv=weave.xy*(wood?vec2(.8,2.45):vec2(1.47));
    vec3 grain=texture2D(pattern,uv).rgb-.5;
    float fibre=wood?grain.r*.43:wool?grain.g*.92:kind>10.5?grain.b*.025:kind>4.5?grain.b*.64:grain.b*.055;
    if(wool) fibre+=(texture2D(pattern,uv*.325).g-.5)*.23;
    if(wood) fibre+=(texture2D(pattern,uv*.19).r-.5)*.34;
    n=normalize(n+vec3(fibre,-fibre,0.)*.36);
    float day=1.-step(.5,timeOfDay), night=step(1.5,timeOfDay);
    float wall=min(3.2-abs(at.x),2.5-abs(at.z));
    float trim=max(0.,min(3.-at.y,at.y));
    float ao=1.-.23*exp(-7.*max(wall,0.))-.18*exp(-9.*trim);
    ao*=1.-.23*exp(-5.*(3.2-abs(at.x)))*exp(-5.*(2.5-abs(at.z)));
    // Soft contact close to the two cup feet, vase and brass lamp.
    if(abs(at.y-.74)<.001){
      vec2 p=at.xz-vec2(-.52,-.517);
      ao*=1.-.54*exp(-420.*dot(p-vec2(.672,.172),p-vec2(.672,.172)));
      ao*=1.-.62*exp(-150.*dot(p-vec2(-.766,-.262),p-vec2(-.766,-.262)));
      ao*=1.-.65*exp(-140.*dot(p-vec2(-.562,-.26),p-vec2(-.562,-.26)));
    }
    if(abs(at.y-.715)<.001 && N.y>.85){
      vec2 p=at.xz-vec2(-1.297,2.25);
      ao*=1.-.65*exp(-130.*dot(p,p));
      p.x+=.888;
      ao*=1.-.65*exp(-240.*dot(p,p));
    }
    if(abs(at.y-.486)<.001) ao*=1.-.54*exp(-420.*dot(at.xz-vec2(1.933,-.064),at.xz-vec2(1.933,-.064)));
    // The contact field belongs to the upward floor/rug surfaces. Applying
    // it to vertical wood created a hard black band around every foot.
    if(at.y<.03 && N.y>.85 && (wood || wool)) ao*=texture2D(floorAO,at.xz/vec2(6.4,5.)+.5).x;
    vec3 windowRay=vec3(0.,1.92,-2.66)-at;
    float windowLight=max(dot(n,normalize(windowRay)),0.);
    float sky=visibility(shadows[0],project[0],n,.016);
    float spread=1./(1.+.107*dot(windowRay,windowRay));
    vec3 indirect=mix(vec3(.239,.211,.199),vec3(.184,.142,.119),night);
    indirect=mix(indirect,vec3(.535,.502,.478),day);
    indirect*=.88+.19*n.y+.09*abs(n.z);
    vec3 colour=indirect + mix(mix(vec3(.24,.367,.614),vec3(.09,.15,.285),night),vec3(1.,1.09,1.21),day)
      * spread*(.21+windowLight*.95+max(n.y,0.)*.23)*(.62+sky*.38);
    float glint=pow(max(dot(n,normalize(eye+normalize(windowRay))),0.),12.);
    colour+=vec3(.88,.9,1.)*glint*(.076+brass*1.9)*spread;
    if(day<.5){
      colour+=lamp(sources[0],n,eye,.247,visibility(shadows[1],project[1],n,.004),brass);
      colour+=lamp(sources[1],n,eye,1.58,visibility(shadows[2],project[2],n,.011),brass);
      colour+=lamp(sources[2],n,eye,1.45,visibility(shadows[3],project[3],n,.007),brass);
    }
    // Broad reflected light from the three-bay window and the wall
    // beside the floor lamp. Keep the rear wall quiet, even at night.
    float bounce=exp(-.59*distance(at,vec3(2.39,1.05,-.86)));
    colour+=mix(vec3(.32,.184,.082),vec3(.26,.237,.195),day)*bounce;
    colour+=vec3(.085,.062,.042)*max(0.,n.y)*exp(-.49*abs(at.z));
    vec3 rgb=dye*(1.+fibre)*sqrt(max(colour*ao,vec3(0.)));
    if(kind>10.5){
      // A satin aluminium edge, with reflected sky and a quiet highlight.
      rgb=mix(rgb,vec3(dot(rgb,vec3(.23,.65,.12))),.52);
      rgb+=vec3(.21,.24,.27)*(glint*.39+.58*pow(1.-abs(dot(n,eye)),3.));
    } else if(kind>9.5){
      vec3 drawing=texture2D(study,weave.xy).rgb;
      rgb=drawing*(.92+.075*day-.135*night)+vec3(.034,.043,.05)*day;
      rgb+=vec3(.066,.082,.1)*pow(1.-abs(dot(n,eye)),2.);
    } else if(kind>8.5){
      if(texture2D(letters,weave.xy).a<.45) discard;
      rgb=vec3(1.,.847,.573)*mix(.93,1.,day);
    } else if(kind>7.5){
      vec4 printColour=texture2D(painting,weave.xy);
      if(printColour.a<.5) discard;
      rgb=printColour.rgb*mix(vec3(.81,.771,.735)-.073*night,vec3(.98),day);
    } else if(kind>5.5){
      vec2 delta=at.xz-vec2(-2.975,-1.029);
      float a=atan(delta.x,delta.y);
      float radius=length(delta);
      if(kind<6.5){
        // Single cream arc on the unbranded rotating record label.
        float band=smoothstep(.023,.024,radius)*(1.-smoothstep(.037,.038,radius));
        rgb+=vec3(.33,.31,.26)*smoothstep(-.3,-.2,cos(a+rotationAngle))*band;
      } else {
        float stripe=pow(abs(cos(a-atan(eye.x,eye.z)-.73)),13.);
        rgb+=vec3(.109,.121,.131)*stripe;
      }
    }
    if(shade && day<.5) rgb=vec3(1.,.802,.536)+.105*max(0.,dot(n,eye))-.134*n.y;
    if(brass>.5) rgb+=vec3(.38,.264,.093)*pow(1.-abs(dot(n,eye)),2.);
    rgb=min(rgb,vec3(.86))+.14*(1.-exp(-max(rgb-.86,vec3(0.))/.14));
    gl_FragColor=vec4(rgb,1.);
  }`;

export function lighting(mood) {
  const uniforms={
    rotationAngle:{value:0}, timeOfDay:mood, pattern:{value:finishes()}, floorAO:{value:contact()},
    painting:{value:null}, letters:{value:lettering()}, study:{value:chairStudy()},
    shadows:{value:[]}, project:{value:[]}, sources:{value:lamps.map(vec)}
  };
  const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,vertexColors:true,side:T.DoubleSide});
  const maps=[];
  function bake(renderer,room) {
    const caster=new T.ShaderMaterial({vertexShader,vertexColors:true,side:T.DoubleSide,
      fragmentShader:`varying vec3 weave; varying vec3 at;
        void main(){
          if((weave.z>3.5 && weave.z<4.5) || at.y>=2.99 || abs(at.x)>=3.19 || at.z>=2.49) discard;
          gl_FragColor=vec4(1.);
        }`});
    room.overrideMaterial=caster;
    for(let i=0;i<4;i++){
      const size=i===0?1024:768;
      const target=new T.WebGLRenderTarget(size,size,{depthTexture:new T.DepthTexture(size,size)});
      const cam=i===0? new T.OrthographicCamera(-4,4,4,-4,.2,16):new T.PerspectiveCamera(142,1,.065,6);
      cam.position.copy(i===0?vec([-1,4.2,-7]):uniforms.sources.value[i-1]);
      cam.lookAt(i===0?vec([0,.25,0]):cam.position.clone().add(vec([0,-1,0])));
      renderer.setRenderTarget(target);
      renderer.render(room,cam);
      maps.push(target);
      uniforms.shadows.value[i]=target.depthTexture;
      uniforms.project.value[i]=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse);
    }
    renderer.setRenderTarget(null);
    room.overrideMaterial=null;
    caster.dispose();
  }
  const printReady=new T.TextureLoader().loadAsync("/gallery/assets/bay-foggy-harbor.webp")
    .then(map=>{ map.anisotropy=4; uniforms.painting.value=map; },()=>{
      // A missing print should expose the mat, never disable the room.
      const blank=new T.DataTexture(new Uint8Array(4),1,1);
      blank.needsUpdate=true;
      uniforms.painting.value=blank;
    });
  return { material,bake,printReady };
}
