import * as T from "../vendor/three.module.min.js";
import { chairStudy } from "./laptop.js?v=auto";
import { lamps, desk, table, nook } from "./atelier.js?v=auto";
import { paintTitles, sheet } from "./library.js?v=auto";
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
  pool(2.633,-1.296,.235,.235,.62);
  pool(table[0],table[2],.38,.36,.4);
  pool(-2.75,2.085,.165,.165,.72);
  pool(-2.349,-1.51,.19,.19,.74);
  pool(-2.99,-.395,.44,1.86,.66);
  pool(-1.27,2.27,1.42,.43,.68);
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
  // The plaque on top, the book titles below it.
  [canvas.width,canvas.height]=sheet;
  const ctx=canvas.getContext("2d");
  ctx.strokeStyle=ctx.fillStyle="#fff";
  ctx.lineWidth=5;
  ctx.strokeRect(12,12,1176,376);
  ctx.font="bold 133px Georgia, 'Times New Roman', serif";
  ctx.textAlign="center";
  const split=inscription.indexOf(" of ");
  ctx.fillText(inscription.slice(0,split),600,174,1090);
  ctx.fillText(inscription.slice(split+1),600,322,1090);
  paintTitles(ctx);
  const texture=new T.CanvasTexture(canvas);
  texture.anisotropy=4;
  return texture;
}

const vertexShader=`
  attribute vec3 grain;
  varying vec3 at, N, dye, weave;
  void main(){
    // Only the record platter and the tonearm have a transform of their own.
    at=(modelMatrix*vec4(position,1.)).xyz; N=mat3(modelMatrix)*normal; dye=color; weave=grain;
    gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
  }`;

const fragmentShader=`
  varying vec3 at, N, dye, weave;
  uniform float timeOfDay;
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
      float d=textureLod(depth,q.xy+vec2(float(x),float(y))*.00145,0.).x;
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
    return vec3(1.,.615,.325)*strength*(.29+visible*.71)*(.17+max(dot(n,l),0.)+spec*(.08+metal*2.));
  }
  // Cloth and clay carry three local axes, so the pattern wraps a curved
  // side instead of smearing along it. Explicit gradients keep the mip
  // level defined inside the finish branches.
  vec3 wrap(vec3 p, vec3 dx, vec3 dy, float scale){
    vec3 w=abs(cross(dx,dy));
    w=pow(w/max(max(w.x,max(w.y,w.z)),1e-12),vec3(4.));
    // A flat side needs one lookup. Only the turn of an edge needs more.
    w=max(w-.04,vec3(0.)); w/=w.x+w.y+w.z;
    p*=scale; dx*=scale; dy*=scale;
    vec3 sum=vec3(-.5);
    if(w.x>0.) sum+=textureGrad(pattern,p.zy,dx.zy,dy.zy).rgb*w.x;
    if(w.y>0.) sum+=textureGrad(pattern,p.xz,dx.xz,dy.xz).rgb*w.y;
    if(w.z>0.) sum+=textureGrad(pattern,p.xy,dx.xy,dy.xy).rgb*w.z;
    return sum;
  }
  // The three-bay window as polished brass, lacquer and glaze see it.
  // soft widens the edge for rougher surfaces.
  float windowIn(vec3 ray, float soft){
    if(ray.z>-.02) return 0.;
    vec3 hit=at+ray*((-2.58-at.z)/ray.z);
    vec2 inside=vec2(2.27-abs(hit.x),min(hit.y-.79,2.79-hit.y));
    vec2 edge=smoothstep(-soft,soft,inside);
    float mullion=smoothstep(.03,.03+soft,abs(abs(hit.x)-.76));
    return edge.x*edge.y*mix(mullion,1.,min(1.,soft*2.));
  }
  void main(){
    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    vec3 eye=normalize(cameraPosition-at);
    float kind=floor(weave.z+.5);
    vec3 solid=vec3(weave.xy,(weave.z-kind)*5.), sx=dFdx(solid), sy=dFdy(solid);
    bool wood=kind>.5 && kind<1.5;
    bool wool=kind>1.5 && kind<2.5;
    // 14 is a satin book case, 15 a title stamped or printed on a spine.
    bool cased=kind>13.5 && kind<14.5, title=kind>14.5;
    if(title && texture2D(letters,weave.xy).a<.45) discard;
    bool fine=kind>11.5 && kind<13.5, clay=kind>4.5 && kind<5.5;
    float brass=kind>2.5 && kind<3.5 ? 1.:0.;
    bool shade=kind>3.5 && kind<4.5;
    vec2 uv=weave.xy*(wood?vec2(.8,2.45):vec2(1.47));
    vec3 grain=texture2D(pattern,uv).rgb-.5;
    vec3 broad=texture2D(pattern,uv*.19).rgb-.5;
    float fibre=grain.b*(kind>10.5?.025:kind>5.5?.2:.055);
    if(wood) fibre=grain.r*.43+broad.r*.34;
    if(wool || fine || clay){
      // Rug and hangings, upholstery, linen and felt, then speckled clay.
      vec3 thread=wrap(solid,sx,sy,wool?1.65:clay?1.9:kind<12.5?4.2:7.4);
      fibre=clay?thread.b*.5:thread.g*(wool?.86:kind<12.5?.60:.36)+broad.r*(wool?.2:.26);
    }
    n=normalize(n+vec3(fibre,-fibre,0.)*(fine?.24:clay?.1:.36));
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
    if(abs(at.y-.675)<.001 && at.x<-2.7){
      // Under the record player, the magazines and the coaster.
      vec2 p=at.xz-vec2(-2.975,-1.084), d=max(abs(p)-vec2(.15,.2),0.);
      ao*=1.-.5*exp(-46.*length(d));
      d=max(abs(at.xz-vec2(-2.969,-.659))-vec2(.11,.08),0.);
      ao*=1.-.34*exp(-60.*length(d));
      p=at.xz-vec2(-2.94,-1.525);
      ao*=1.-.5*exp(-300.*dot(p,p));
    }
    if(abs(at.y-.486)<.001) ao*=1.-.54*exp(-420.*dot(at.xz-vec2(1.933,-.064),at.xz-vec2(1.933,-.064)));
    // The contact field belongs to the upward floor/rug surfaces. Applying
    // it to vertical wood created a hard black band around every foot.
    if(at.y<.03 && N.y>.85 && (wood || wool)) ao*=textureLod(floorAO,at.xz/vec2(6.4,5.)+.5,0.).x;
    vec3 windowRay=vec3(0.,1.92,-2.66)-at;
    float windowLight=max(dot(n,normalize(windowRay)),0.);
    float sky=visibility(shadows[0],project[0],n,.016);
    // Evening daylight dies away towards the door, leaving that wall warm.
    float reach=dot(windowRay,windowRay);
    float spread=1./(1.+mix(.107+.0075*reach,.107,day)*reach);
    if(n.y<-.5) spread*=mix(.5,1.,day);
    vec3 indirect=mix(vec3(.182,.168,.167),vec3(.134,.108,.095),night);
    indirect=mix(indirect,vec3(.535,.502,.478),day);
    indirect*=.88+.19*n.y+.09*abs(n.z);
    vec3 colour=indirect + mix(mix(vec3(.20,.455,.97),vec3(.08,.165,.37),night),vec3(1.,1.09,1.21),day)
      * spread*(mix(.085,.21,day)+windowLight*mix(1.3,.95,day)+max(n.y,0.)*.23)*(.62+sky*.38);
    float glint=pow(max(dot(n,normalize(eye+normalize(windowRay))),0.),12.);
    colour+=vec3(.88,.9,1.)*glint*(.076+brass*1.9)*spread;
    if(day<.5){
      // The small desk lamp contributes under 1% beyond two and a half metres.
      vec3 near=sources[0]-at;
      if(dot(near,near)<6.5) colour+=lamp(sources[0],n,eye,.19,visibility(shadows[1],project[1],n,.004),brass)*(1.-smoothstep(4.8,6.5,dot(near,near)));
      colour+=lamp(sources[1],n,eye,2.35,visibility(shadows[2],project[2],n,.011),brass);
      colour+=lamp(sources[2],n,eye,1.95,visibility(shadows[3],project[3],n,.007),brass);
    }
    // Broad reflected light from the three-bay window and the wall
    // beside the floor lamp. Keep the rear wall quiet, even at night.
    float bounce=exp(-.59*distance(at,vec3(2.39,1.05,-.86)));
    colour+=mix(vec3(.37,.198,.080),vec3(.26,.237,.195),day)*bounce;
    // The pendant's own glow, returned by the plaster behind the desk.
    colour+=vec3(.104,.066,.036)*(1.-day)*exp(-.42*distance(at,vec3(-.8,1.7,1.5)));
    colour+=vec3(.085,.062,.042)*max(0.,n.y)*exp(-.49*abs(at.z));
    vec3 rgb=dye*(1.+fibre)*sqrt(max(colour*ao,vec3(0.)));
    // What a glossy surface sees: the window, a pale ceiling, a dark floor.
    float facing=clamp(dot(n,eye),0.,1.);
    vec3 ray=reflect(-eye,n);
    vec3 sheen=mix(mix(vec3(.30,.50,.92),vec3(.12,.20,.40),night),vec3(.96,1.,1.05),day);
    // One look at the window, as sharp as the surface is polished.
    bool oiled=wood && N.y>.85;
    float pane=oiled || clay || cased || brass>.5?windowIn(ray,oiled?.55:cased?.4:clay?.2:.16):0.;
    if(oiled){
      // Oiled boards and tops take a broad, quiet reflection near grazing.
      float gloss=(.06+.5*pow(1.-facing,4.))*(at.y<.03?1.:.3);
      rgb+=sheen*pane*gloss*(.55+.45*sky)*ao;
    }
    if(cased) rgb+=sheen*pane*(.045+.34*pow(1.-facing,3.));
    if(clay) rgb+=sheen*pane*(.05+.3*pow(1.-facing,4.));
    if(wool || fine) rgb+=dye*pow(1.-facing,3.)*(indirect*.35+sheen*spread*.16);
    if(brass>.5){
      float above=smoothstep(-.5,.75,ray.y);
      vec3 around=mix(vec3(.36,.275,.19),mix(vec3(.60,.55,.52),vec3(.42,.36,.32),night),above);
      around=mix(around,vec3(.20,.17,.15)+.75*vec3(above),day);
      around+=sheen*pane*.55;
      // A rod a few pixels wide cannot hold a sharp glint without crawling.
      float thin=clamp(length(fwidth(n))*2.2,0.,1.), sharp=mix(70.,9.,thin), flash=mix(1.3,.22,thin);
      if(day<.5) for(int i=0;i<3;i++){
        vec3 glow=normalize(sources[i]-at);
        around+=vec3(1.,.74,.47)*(flash*pow(max(dot(ray,glow),0.),sharp)+.22*pow(max(dot(ray,glow),0.),7.));
      }
      vec3 metal=mix(dye,vec3(1.),.35*pow(1.-facing,5.));
      rgb=rgb*.34+metal*around*(.62+.38*ao);
    }
    if(fine || cased || title){
      // Cloth and book covers are finished above. Keep it out of the metal branch below.
    } else if(kind>10.5){
      // A satin aluminium edge, with reflected sky and a quiet highlight.
      rgb=mix(rgb,vec3(dot(rgb,vec3(.23,.65,.12))),.52);
      rgb+=vec3(.21,.24,.27)*(glint*.39+.58*pow(1.-facing,3.));
    } else if(kind>9.5){
      vec3 drawing=texture2D(study,weave.xy).rgb;
      rgb=drawing*(.92+.075*day-.135*night)+vec3(.034,.043,.05)*day;
      rgb+=vec3(.066,.082,.1)*pow(1.-facing,2.);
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
      // The sheen stays with the light while the record turns under it.
      float stripe=pow(abs(cos(a-atan(eye.x,eye.z)-.73)),13.);
      rgb+=vec3(.109,.121,.131)*stripe;
    }
    if(shade && day<.5){
      // Opal glass: brightest through the face, amber where it turns away.
      rgb=mix(vec3(.93,.66,.38),vec3(1.,.90,.70),pow(facing,.7))-.07*n.y;
    }
        rgb=min(rgb,vec3(.86))+.14*(1.-exp(-max(rgb-.86,vec3(0.))/.14));
    gl_FragColor=vec4(rgb,1.);
  }`;

export function lighting(mood) {
  const uniforms={
    timeOfDay:mood, pattern:{value:finishes()}, floorAO:{value:contact()},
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
