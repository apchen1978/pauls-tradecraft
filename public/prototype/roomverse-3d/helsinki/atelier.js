import { deskLamp, floorLamp, pendantLamp } from "./lamps.js?v=auto";
import { library, plaqueShare } from "./library.js?v=auto";
import { curtain } from "./curtain.js?v=auto";
import { entryProps } from "./entry-props.js?v=auto";
import { recordPlayer } from "./record-player.js?v=auto";
import { placeLaptop } from "./laptop.js?v=auto";
import { fittings } from "./fittings.js?v=auto";
import * as T from "../vendor/three.module.min.js";
import { workshop, randomSequence, tau } from "./workshop.js?v=auto";

const birch = [0xd9bf97,1], honey = [0xc6a276,1], oak = [0xa27e57,1], ash = [0xe2cba8,1];
const chalk = 0xe8e4da, blue = [0x5b6c83,2], oat = [0xc8bdad,2], flax = [0xe5d9c4,2];
// Finish 2 is the open weave of the rug and hangings, 12 a fine upholstery
// wool, 13 linen: curtains, felt and book cloth.
const wool = [0x5c6e89,12], cord = [0x46556d,13], felt = [0xb9b3a8,13], linen = [0x6f6657,13];
const cream = 0xe6dccb, paper = 0xf0eadd, white = [0xece8df,5];
const brass = [0xbd9a62,3], opal = [0xf6efe4,4], black = 0x27272b, ceramic = [0xebe1ce,5];
const books = [0x3b4248,0x75808a,0xa98f72,0xc5b9a6,0xd7d4c6,0xe9e1d0,0x8a5d4c,0x50616f];
const sides = [-1,1], pile=.016;
export const desk = [-.52,0,-.517], nook = [1.79,pile,-.827], table = [1.989,pile,-.042];
// Coffee surface of the desk cup and the one by the reading chair.
export const cups = [[desk[0]+.672,.809,desk[2]+.172],[table[0]-.056,pile+.539,table[2]-.022]];
export const lamps = [[-.828,1.057,-.777],[-.99,2.08,-.38],[2.36,1.49,-1.03]];

export function atelier(root, material, models=[]) {
  const { put,local,box,disc,ball,lathe,bend,rod,sweep,cushion,stone,check,checks,finish }=workshop(root,material);
  // The lamp fittings were coloured for the earlier brass. Raise their two
  // darker metals to the tone they need under the reflecting finish.
  const metals={0x906936:0xb18d55,0x8a6630:0xa37e47};
  const tone=m=>Array.isArray(m) && m[1]===3 ? [metals[m[0]]??m[0],3] : m;
  const lampShop={check};
  for(const [name,make] of Object.entries({put,box,disc,ball,lathe,bend,rod})) lampShop[name]=(m,...rest)=>make(tone(m),...rest);
  const random=randomSequence(725);
  const pick=()=>books[Math.floor(random()*books.length)];
  // Legs have horizontal soles even where the tenons splay out.
  function leg(tag,m,x,z,dx,dz,r,R,underside,ground) {
    const g = new T.CylinderGeometry(R,r,underside+.006,16);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const f=p.getY(i)/(underside+.006)+.5;
      p.setX(i,p.getX(i)+dx*f);
      p.setZ(i,p.getZ(i)+dz*f);
    }
    g.computeVertexNormals();
    put(m,g,x,(underside+.006)/2,z);
    g.computeBoundingBox();
    check(tag+" sole",g.boundingBox.min.y-ground);
    check(tag+" joint",g.boundingBox.max.y-ground-underside,.003,.009);
  }
  function mug(x,y,z,turn=0,guest=false) {
    local(x,y,z,turn,()=>{
      let cup;
      if(guest){
        // Guest cup by the lounge chair: Nordic slate-blue glaze over warm stoneware
        // foot and cream rim/interior so it reads distinctly from the desk mug.
        // Outer height and coffee surface stay identical for steam anchor parity.
        const foot=[0xcab99f,5], glaze=[0x6e8494,5];
        cup=lathe(foot,0,0,0,[[0,0],[.026,0],[.033,.004],[.0365,.011]]);
        lathe(glaze,0,0,0,[[.0365,.011],[.038,.015],[.0409,.074]]);
        lathe(ceramic,0,0,0,[[.0409,.074],[.041,.08],[.039,.083],[.036,.08],[.033,.023],[.028,.012],[0,.012]]);
        bend(glaze,[[.037,.066,0],[.06,.069,0],[.067,.05,0],[.059,.032,0],[.035,.025,0]],.005);
      } else {
        cup=lathe(ceramic,0,0,0,[[0,0],[.026,0],[.033,.004],[.038,.015],[.041,.08],[.039,.083],[.036,.08],[.033,.023],[.028,.012],[0,.012]]);
        bend(ceramic,[[.037,.066,0],[.06,.069,0],[.067,.05,0],[.059,.032,0],[.035,.025,0]],.005);
      }
      const coffee=disc(0x49311f,0,.068,0,.036,.002).boundingBox;
      const middle=coffee.getCenter(new T.Vector3());
      check("steam from the coffee",Math.min(...cups.map(c=>Math.hypot(c[0]-middle.x,c[1]-coffee.max.y,c[2]-middle.z))),0,.001);
      cup.computeBoundingBox();
      check("cup",cup.boundingBox.min.y-y-(y===.47?pile:0));
    });
  }
  // Opened C6 letter envelope echoing the "letter from Taipei" in story.js.
  // Pure matte paper and restrained ink/stamp accents; zero new textures.
  function letter(x,y,z,yaw,notebook,cupBounds) {
    const w=.162, d=.114, t=.0028;
    const stock=0xf0e8d6, inner=0xe6dcc8, sheet=0xf7f2e8, ink=0x5b6c83, stamp=0xb45c43;
    let body;
    local(x,y,z,yaw,()=>{
      body=box(stock,0,t/2,0,w,t,d,.0007);
      // Open triangular top flap lying flat behind the top edge on the desk.
      const flapShape=new T.Shape([new T.Vector2(-w/2+.003,0),new T.Vector2(w/2-.003,0),new T.Vector2(0,.054)]);
      const flap=new T.ExtrudeGeometry(flapShape,{depth:.0008,bevelEnabled:false});
      flap.setIndex(Array.from({length:flap.attributes.position.count},(_,i)=>i));
      flap.rotateX(-Math.PI/2);
      put(inner,flap,0,.0004,-d/2);
      // Folded letter sheet resting behind the envelope seam over the open flap
      // (zero overlap over the postage stamp or front address face).
      box(sheet,-.004,.0019,-d/2-.017,w-.024,.0012,.034,.0003,[0,.035,0]);
      for(let i=0;i<3;i++) box(ink,-.028,.00265,-d/2-.024+i*.007,.052-(i===2?.018:0),.00025,.0011,0,[0,.035,0]);
      // Postage stamp border + terracotta stamp + subtle slate postmark ring (front face unobstructed).
      box(0xf9f6ef,w/2-.022,t+.0002,-d/2+.023,.024,.00035,.029);
      box(stamp,w/2-.022,t+.00045,-d/2+.023,.019,.00035,.024);
      put(ink,new T.TorusGeometry(.012,.00055,4,24).rotateX(Math.PI/2),w/2-.039,t+.0006,-d/2+.026);
      // Subtle address rule strokes across the front face.
      box(ink,.004,t+.00025,.008,.058,.0003,.0016);
      box(ink,.000,t+.00025,.020,.044,.0003,.0014);
      body.computeBoundingBox();
    });
    const b=body.boundingBox;
    check("taipei letter on desk",b.min.y-y);
    check("taipei letter inside desk",Math.min(b.min.x-(desk[0]-.93),(desk[0]+.93)-b.max.x,b.min.z-(desk[2]-.405),(desk[2]+.405)-b.max.z),.05,.45);
    const nb=notebook.boundingBox, gapNb=Math.max(nb.min.x-b.max.x,b.min.x-nb.max.x,nb.min.z-b.max.z,b.min.z-nb.max.z);
    check("taipei letter clear of notebook",gapNb,.015,.35);
    if(cupBounds){
      const gapCup=Math.max(cupBounds.min.x-b.max.x,b.min.x-cupBounds.max.x,cupBounds.min.z-b.max.z,b.min.z-cupBounds.max.z);
      check("taipei letter clear of mug",gapCup,.05,.45);
    }
  }
  function vase(x,y,z,scale=1) {
    const outer=new T.SplineCurve([[.05,.004],[.074,.03],[.086,.078],[.079,.124],[.052,.16],[.03,.181],[.0265,.2]].map(p=>new T.Vector2(...p))).getPoints(26).map(p=>p.toArray());
    const shape=[[0,0],[.046,0],...outer,[.029,.2075],[.0285,.21],[.0245,.21],[.0225,.206],[.0225,.186],[.06,.13],[.06,.03],[0,.03]];
    const pot=lathe([0xe3dacb,5],x,y,z,shape.map(p=>p.map(v=>v*scale)),48);
    pot.computeBoundingBox();
    check("vase base",pot.boundingBox.min.y-y);
    for(let j=0;j<6;j++) {
      const a=(j-2.5)*.109, b=(random()-.5)*.29, h=.52+random()*.2;
      const at=f=>[x+scale*(a*f+.017*Math.sin(f*6+j)*f),y+scale*(.2+(h-.2)*f),z+scale*b*f];
      const stem=0x68442c;
      bend(stem,[[x,y+scale*.05,z],at(0),at(.3),at(.74),at(1)],.003*scale,5);
      for(let k=0;k<7;k++){
        const f=.24+k*.113, p=at(f), tip=at(f+.09);
        tip[0]+=(k%2?1:-1)*(.03+random()*.05)*scale;
        tip[2]+=scale*(random()-.5)*.06;
        rod(stem,p,tip,.0019*scale,.001*scale,5);
        for(const q of [tip,at(f)]) ball(scale===1?0xad3f23:0x787346,...q,.007*scale,.01*scale,.007*scale,6);
      }
    }
  }
  function book(x,y,z,w,d,colour) {
    // Two boards and a spine around a slightly recessed block of pages.
    const cloth=[colour,13];
    const cover=box(cloth,x,y+.0018,z,w,.0036,d,.0015);
    box(cloth,x,y+.0282,z,w,.0036,d,.0015);
    box(cloth,x-w/2+.003,y+.015,z,.006,.03,d,.0028);
    box(paper,x+.0005,y+.015,z,w-.011,.0234,d-.009);
    cover.boundingBox.max.y=y+.03;
    return cover;
  }
  // Three bays cut through the harbour elevation. A real head and jambs
  // keep the wall closed when seen from the sill.
  box(chalk,0,3.08,0,6.72,.16,5.32);
  box(chalk,0,1.5,2.58,6.4,3,.16);
  box(chalk,-3.28,1.5,0,.16,3,5.32);
  box([0xdac4a7,1],3.28,1.5,0,.16,3,5.32);
  box(chalk,0,.375,-2.58,6.4,.75,.16);
  box(chalk,0,2.91,-2.58,6.4,.18,.16);
  for(const s of sides) {
    box(chalk,s*2.765,1.785,-2.58,.87,2.07,.16);
    box(birch,2.3*s,1.785,-2.55,.06,2.07,.2,.006);
    box(birch,.76*s,1.785,-2.55,.059,2.07,.16,.006);
    box(ash,0,1.785+s*1.008,-2.55,4.54,.054,.17,.004);
    for(const y of [.052,2.978]) {
      box(chalk,s*3.184,y,0,.032,y<1?.104:.044,5);
      box(chalk,0,y,2.484*s,6.336,y<1?.104:.044,.032);
    }
  }
  box(ash,0,.752,-2.493,4.78,.045,.355,.007);
  for(let i=0;i<3;i++) book(.84+(i%2)*.006,.7745+i*.03,-2.447,.23-i*.012,.146,pick());
  const sill=.7745;
  for(const [x,z,w,h,d,seed,yaw] of [[1.245,-2.437,.062,.036,.047,1.3,.3],[1.358,-2.452,.038,.025,.031,4.1,-.5],[1.301,-2.387,.022,.015,.019,2.2,1.1]]){
    const pebble=stone(seed<2?white:[seed>4?0xd9d5cc:0xc6c3bd,5],x,sill,z,w,h,d,seed,yaw);
    check("sill stone",pebble.boundingBox.min.y-sill);
    check("sill stone inside edge",-2.3155-pebble.boundingBox.max.z,.03,.12);
  }
  local(1.075,sill,-2.448,0,()=>{
    const bud=new T.SplineCurve([[.026,.003],[.036,.022],[.038,.046],[.029,.074],[.0145,.098],[.0115,.128],[.0135,.142]].map(p=>new T.Vector2(...p))).getPoints(24).map(p=>p.toArray());
    const pot=lathe([0xc9b79c,5],0,0,0,[[0,0],[.023,0],...bud,[.0125,.144],[.0095,.143],[.0085,.13],[.0085,.1],[0,.095]],40);
    check("bud vase to sill",pot.boundingBox.min.y-sill);
    const twig=0x5d4632;
    bend(twig,[[0,.097,0],[.003,.15,0],[.012,.24,.006],[-.004,.33,.012],[.014,.415,.009]],.0028,6);
    for(const [y,dx,dz] of [[.235,-.052,.016],[.3,.047,-.008],[.352,-.034,-.01]]){
      const x=y<.27?.0115:y<.34?.001:-.001;
      bend(twig,[[x,y,.008],[x+dx*.55,y+.022,.008+dz*.6],[x+dx,y+.056,.008+dz]],.0018,5);
      ball(0xcfc9ba,x+dx,y+.06,.008+dz,.0042,.0075,.0042,8);
    }
    ball(0xcfc9ba,.014,.419,.009,.0042,.0075,.0042,8);
  });
  box(oak,0,-.084,0,6.4,.12,5);
  for(let i=0;i<40;i++){
    let start=-2.5;
    while(start<2.5) {
      const end=Math.min(start+1.53+random()*1.25,2.5);
      // Short panels along each board. One 2.8 m quad crossing behind the
      // eye lost its top triangle on a software rasteriser and showed the
      // underside as a black sliver. The base also stays 2 mm clear below.
      const long=end-start-.001;
      put([[0xc2a382,0xc7aa89,0xcbae8e,0xbda284][i%4],1],new T.BoxGeometry(.159,.022,long,1,1,Math.ceil(long/.5)),-3.12+i*.16,-.011,(start+end)/2);
      start=end;
    }
  }
  // Both fabric faces and the hems are visible from inside the reveal.
  rod(brass,[-3.09,2.91,-2.212],[3.09,2.91,-2.212],.014);
  for(const s of sides) {
    rod(brass,[s*3,2.91,-2.212],[s*3,3,-2.212],.012);
    const cloth=curtain(put,linen,s*2.644,-2.212,s>0?.4:2.1);
    check("curtain clear of sill",cloth.min.z+2.3155,.002,.06);
    check("curtain clear of floor",cloth.min.y,.002,.02);
  }
  // Woven hangings are mounted on timber stretchers.
  function textile(x,y,z,yaw,w,h) {
    local(x,y,z,yaw,()=>{
      box(oak,0,0,-.017,w-.018,h-.02,.034);
      box(flax,0,0,.008,w,h,.016);
      const colours=[blue,flax,oat,[0x88939a,2],flax,blue,blue,flax,oat,flax,blue,flax];
      for(let i=0;i<12;i++) box(colours[i],(i%3-1)*w/3,(1.5-Math.floor(i/3))*h/4,.017,w/3-.001,.25*h-.001,.003);
      for(let i=0;i<65;i++) rod(flax,[(i/65-.49)*w,-h/2,.009],[(i/65-.49)*w,-h/2-.025-random()*.016,.009],.003,.002,4);
    });
  }
  textile(3.166,1.815,-.27,-Math.PI/2,.995,1.32);
  textile(-1.27,1.59,2.466,Math.PI,1.45,.83);
  // Looking back into the room, the door is on the left.
  local(1.92,0,2.5,Math.PI,()=>{
    box(0x514539,0,1.115,.035,1.056,2.23,.07);
    box([0xe0c9a7,1],0,1.104,.068,1.002,2.201,.048,.006);
    for(const s of sides) {
      box(ash,.542*s,1.142,.061,.069,2.284,.122,.005);
      box(birch,.413*s,1.117,.097,.13,2.16,.018,.004);
    }
    for(const y of [.103,.882,2.121]) box(birch,0,y,.097,.698,.131,.018,.004);
    box(ash,0,2.252,.061,1.018,.064,.122,.005);
    for(const y of [.22,1.09,2]) {
      // Three-knuckle barrel hinge with brass pin collars and acorn caps.
      rod(brass,[-.507,y-.059,.114],[-.507,y+.059,.114],.0115,.0115,16);
      for(const dy of [-.021,.021]) disc(0x8d6e3f,-.507,y+dy,.114,.0124,.0035,.0124,16);
      for(const dy of [-.061,.061]) ball(brass,-.507,y+dy,.114,.011);
    }
    // Refined Scandinavian brushed-brass lever handle & lower keyhole escutcheon
    // seated flush on the raised birch stile front face (local z = 0.097 + 0.009 = 0.106).
    disc(brass,.421,1.025,.109,.028,.006,.026,28,[Math.PI/2,0,0]);
    disc(brass,.421,1.025,.113,.021,.005,.019,24,[Math.PI/2,0,0]);
    rod(brass,[.421,1.025,.114],[.421,1.025,.156],.0105,.0095,18);
    sweep(brass,[[.424,1.025,.156],[.378,1.025,.160],[.318,1.025,.158],[.286,1.025,.146]],t=>[.017+.006*Math.sin(t*Math.PI),.02-.004*t],.65,.008,14,18);
    disc(brass,.421,.946,.109,.023,.006,.021,24,[Math.PI/2,0,0]);
    disc(0x1f2226,.421,.950,.1128,.0045,.002,.0045,12,[Math.PI/2,0,0]);
    box(0x1f2226,.421,.942,.1128,.0036,.012,.002);
  });
  box(oak,.57,1.63,2.47,.89,.12,.06,.009);
  for(let i=0;i<4;i++){
    const x=.26+i*.207;
    rod(brass,[x,1.63,2.45],[x,1.657,2.365],.011);
    ball(birch,x,1.657,2.365,.028);
  }
  entryProps({put,rod,box,ball,check});
  function cabinet(w,h,d,open=false) {
    for(const s of sides) for(const t of sides) leg("cabinet",oak,s*(w/2-.065),t*(d/2-.052),0,0,.019,.026,.163,0);
    box(birch,0,.178,0,w,.03,d,.005);
    box(birch,0,h-.017,0,w,.034,d,.006);
    box(oak,0,(h+.159)/2,-d/2+.015,w-.04,h-.227,.03);
    for(let i=0;i<5;i++) {
      const x=(i-2)*(w-.024)/4;
      box(honey,x,(h+.159)/2,0,.024,h-.227,d);
      if(i===4 || (open && i<2)) continue;
      box(birch,x+(w-.024)/8,(h+.159)/2,d/2-.019,w/4-.033,h-.235,.036,.004);
      box(oak,x+(w-.024)/8,h-.086,d/2+.004,.105,.018,.015,.004);
    }
  }
  local(-1.27,0,2.251,Math.PI,()=>{
    cabinet(2.16,.715,.41);
    for(let i=0;i<3;i++) book(-.66,.715+i*.03,0,.32,.245,pick());
    lathe([0x6b7d90,5],.624,.715,0,[[0,0],[.058,0],[.061,.004],[.088,.02],[.112,.045],[.1245,.07],[.1245,.0735],[.1215,.0745],[.119,.072],[.106,.047],[.082,.024],[.055,.012],[0,.01]],56);
    for(const [x,z,w,h,d,seed,yaw] of [[.605,.014,.034,.02,.026,2.7,.4],[.652,-.012,.024,.015,.02,5.3,1.2]]){
      const pebble=stone(white,x,.7265,z,w,h,d,seed,yaw);
      check("bowl stone",pebble.boundingBox.min.y-.7265);
    }
  });
  // Artwork faces into the room. Preserve its UVs through the static merge.
  function print(kind,w,h,depth) {
    const g=put([0xffffff,kind],new T.PlaneGeometry(w,h),0,0,depth), share=kind===9?plaqueShare:1;
    const {grain,uv}=g.attributes;
    for(let i=0;i<uv.count;i++)grain.setXY(i,uv.getX(i),1-(1-uv.getY(i))*share);
    return g;
  }
  // 4:3 exhibition print, above the existing pegs. Flush back, ivory mat
  // and four solid 18 mm birch rails with a recessed print surface.
  local(.57,2.118,2.5,Math.PI,()=>{
    const back=box(birch,0,0,.008,.916,.716,.016);
    const mat=box(0xf3ede0,0,0,.017,.88,.68,.002);
    const image=print(8,.8,.6,.0184);
    for(const s of sides){
      box(ash,s*.449,0,.029,.018,.716,.026,.002);
      box(ash,0,s*.349,.029,.88,.018,.026,.002);
    }
    check("picture flush back",back.boundingBox.max.z-2.5);
    check("picture to mat",mat.boundingBox.min.z-image.boundingBox.max.z,0,.001);
    check("picture above hooks",back.boundingBox.min.y-1.69,.06,.08);
    check("picture to door trim",1.92-.542-.069/2-back.boundingBox.max.x,.25,.35);
  });
  // A gilded inscription on a radiused walnut plaque above the lintel.
  local(1.92,2.59,2.5,Math.PI,()=>{
    const slab=box([0x72452a,1],0,0,.016,1.072,.372,.032,.009,undefined,5);
    const inlay=print(9,1.048,.348,.0325);
    check("plaque flush back",slab.boundingBox.max.z-2.5);
    check("plaque above door",slab.boundingBox.min.y-2.284,.115,.125);
    check("plaque inlay",slab.boundingBox.min.z-inlay.boundingBox.max.z,0,.001);
  });
  fittings({box,rod,disc,put,ball,local,lathe,check},models);
  finish("Envelope and entry");

  // Left elevation. The player faces into the room and sits on four
  // isolation feet. Sleeves stand on the lower shelf, clear of dividers.
  let deck;
  const things={};
  local(-2.975,0,-.395,Math.PI/2,()=>{
    cabinet(2.86,.675,.374,true);
    check("aisle by console",(desk[0]-.93)-(-2.975+.187),.85,1.45);
    for(let i=0;i<2;i++) for(let j=0;j<37;j++) {
      const x=-1.38+i*.709+j*.017;
      box(pick(),x,.353,0,.016,.32,.32);
      box(ash,x,.43,.16,.009,.044,.002);
    }
    for(const x of [-1.409,-.002,1.409]) for(const z of [-.164,.164]) box(honey,x,1.666,z,.041,1.982,.044,.005);
    for(const y of [1.157,1.626,2.065,2.48]) box(birch,0,y,0,2.855,.03,.369,.004);
    // Keep the shared sequence where it was: the branches drawn after the
    // books must not change.
    for(let i=0;i<229;i++) random();
    const {run,pile,filled,count}=library({put,check});
    const L=[-1.372,-.04], R=[.035,1.372];
    for(const [y,next,[from,to],order] of [
      [.675,1.142,L,[["run",.55,1],["pile",.32,4]]],
      [1.172,1.611,L,[["pile",.34,5],["run",.58]]],
      [1.641,2.05,L,[["run",.6,1],["pile",.27,3]]],
      [1.641,2.05,R,[["pile",.31,4],["run",.6]]],
      [2.08,2.465,L,[["run",.53],["pile",.34,3]]],
      [2.08,2.465,R,[["pile",.3,3],["run",.58]]]
    ]) {
      // One group stands at each end of the bay, with air between them.
      const [first,last]=order;
      const build=([kind,size,n],x)=>kind==="run"?run(x,y,size,n):pile(x,y,size,n);
      const one=build(first,from), two=build(last,to-last[1]);
      check("air between the book groups",to-last[1]-one.edge,.2,.55);
      check("books inside the bay",to-two.edge,-.002,.03);
      check("books below the next shelf",next-y-Math.max(one.tall,two.tall),.05,.3);
    }
    check("shelf left open",1-filled()/(3*(L[1]-L[0])+2*(R[1]-R[0])+(L[1]-L[0])),.27,.36);
    check("book count",count()/1000,.085,.11);
    for(let i=0;i<4;i++) {
      const x=.177+i*.309;
      box(oak,x,1.335,-.06,.283,.326,.026);
      box([[0xe2d9c8,12],[0x5b6c83,12],[0xc8bdad,12],[0x95593f,12]][i],x,1.335,-.04,.275,.319,.015,.003);
    }
    vase(.344,2.495,0,.62);
    deck=recordPlayer({local,put,box,check,finish},.689,.675);
    // Beside it, two things from the other rooms in this room's colours: the
    // design magazines of Room 04's side table and Room 01's mug on its
    // coaster. The mug is empty, so the two coffees keep the only steam.
    const MAG=.006;
    for(const [i,[yaw,cover,title,accent]] of [[.1,0x5b6c83,cream,0xb9a06f],[-.13,cream,0x3b4248,0x8fa3b0]].entries()) {
      local(.262+.004*i,.675+i*MAG,.006,yaw,()=>{
        const pages=box(paper,0,.0027,0,.198,.0054,.258);
        pages.computeBoundingBox();
        check("magazine",pages.boundingBox.min.y-.675-i*MAG);
        box(cover,0,.0057,0,.2,.0006,.26);
        if(i) {
          // Room 04's cover: a title, a line under it, a large round, a foot rule.
          disc(accent,.026,.0061,.03,.055,.0003,.055,56);
          box(title,-.025,.0061,-.088,.12,.0003,.018);
          box(title,-.05,.0061,-.066,.07,.0003,.005);
          box(title,-.04,.0061,.103,.09,.0003,.0035);
        }
      });
    }
    local(1.13,.675,.035,-.5,()=>{
      const coaster=disc([0xcdbb9b,13],0,.0025,0,.047,.005,.047,48), glaze=[0x93a7b3,5];
      const cup=lathe(glaze,0,.005,0,[[0,0],[.033,0],[.0375,.0035],[.04,.008],[.04,.09],[.0392,.0944],[.0376,.0952],[.0356,.0948],[.0342,.09],[.0342,.014],[.032,.011],[0,.011]],48);
      put(glaze,new T.TorusGeometry(.0255,.0052,12,32,Math.PI).rotateZ(-Math.PI/2),.0365,.056,0);
      for(const s of sides) ball(glaze,.0365,.056+s*.0255,0,.0052);
      put(brass,new T.TorusGeometry(.0403,.0011,8,56),0,.021,0,[Math.PI/2,0,0]);
      for(const g of [coaster,cup]) g.computeBoundingBox();
      check("coaster",coaster.boundingBox.min.y-.675);
      check("mug on coaster",cup.boundingBox.min.y-coaster.boundingBox.max.y);
    });
  });
  finish("Record console");
  let player;
  local(-2.975,0,-.395,Math.PI/2,()=>{ player=deck(); });

  local(...desk,0,()=>{
    const top=.74;
    const surface=box(birch,0,.723,0,1.86,.034,.81,.009,undefined,5);
    surface.computeBoundingBox();
    check("desktop",surface.boundingBox.max.y-top);
    for(const s of sides) for(const t of sides) {
      const x=.872*s,z=.349*t;
      leg("desk",honey,x,z,-.009*s,-.006*t,.021,.033,.706,0);
      check("desk inset",Math.min(.93-Math.abs(x),.405-Math.abs(z))-.033,.003,.04);
    }
    box(honey,0,.586,0,1.684,.023,.75,.003);
    box(honey,0,.65,-.361,1.665,.111,.027,.003);
    for(const s of sides) box(honey,s*.862,.64,0,.042,.13,.651,.004);
    for(let i=-2;i<=2;i++) {
      const x=i*.332;
      box(birch,x,.651,.36,.329,.104,.028,.004);
      box(oak,x,.686,.374,.09,.018,.01,.005);
      box(ash,x,.651,0,.326,.104,.687);
    }
    // Two drawing rolls of smooth paper, wound edges and a linen tie.
    for(const [x,r,long] of [[-.79,.036,.46],[-.709,.029,.41]]) {
      const inner=r*.52, profile=[[inner,0],[r-.0012,0],[r,.0012],[r,long-.0012],[r-.0012,long],[inner,long],[inner,0]];
      const g=put(paper,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40).rotateX(Math.PI/2),x,top+r,-.09);
      for(let i=1;i<6;i++) put(0xc9bfab,new T.TorusGeometry(inner+(r-inner)*i/6,.0005,4,36),x,top+r,-.09+long);
      put([0x5b6c83,13],new T.CylinderGeometry(r+.0011,r+.0011,.013,40,1,true).rotateX(Math.PI/2),x,top+r,-.09+long*.56);
      // The sheet's free edge, tucked low on the working side.
      box(0xd9cfbb,x+(r+.0002)*Math.cos(.35),top+r+(r+.0002)*Math.sin(.35),-.09+long/2,.0012,.003,long-.004,0,[0,0,.35]);
      g.computeBoundingBox();
      check("paper roll",g.boundingBox.min.y-top);
    }
    // Leave the central working area clear, with both books within reach.
    const mat=box(felt,-.394,.7425,.129,.424,.005,.318,.002);
    // One sketchbook, a pencil and a white stone. Nothing else.
    const sketch=book(-.412,.745,.14,.21,.15,0x5b6c83);
    things.sketch=sketch.boundingBox;
    check("sketchbook on felt",sketch.boundingBox.min.y-mat.boundingBox.max.y);
    const weight=stone(white,-.452,.775,.118,.036,.019,.026,3.4,.5);
    check("paperweight on sketchbook",weight.boundingBox.min.y-.775);
    rod([0x3b4248,0],[-.272,.7485,.235],[-.249,.7485,.086],.0036,.0036,6);
    rod(birch,[-.249,.7485,.086],[-.2468,.7485,.0715],.0036,.0006,6);
    let notebook;
    local(.39,top,.07,-.098,()=>{notebook=book(0,0,0,.316,.237,0x2b303a);});
    mug(.672,top,.172);
    letter(.42,top,-.205,.24,notebook,new T.Box3(new T.Vector3(desk[0]+.672-.045,top,desk[2]+.172-.045),new T.Vector3(desk[0]+.672+.072,top+.083,desk[2]+.172+.045)));
    vase(-.766,top,-.262);
    deskLamp(lampShop, top, surface, { brass, opal });
    things.laptop=placeLaptop({put,rod,check},models[2],top,mat,notebook);
  });
  local(-.52,0,.152,0,()=>{
    for(const s of sides) {
      for(const t of sides) leg("desk chair",oak,s*.238,t*.21,-.016*s,-.014*t,.015,.022,.409,0);
      rod(oak,[s*.222,.412,-.204],[s*.222,.412,.211],.022);
      rod(oak,[s*.228,.245,-.2],[s*.228,.245,.2],.014);
      const post=[[s*.222,.404,.196],[s*.2275,.55,.2065],[s*.23,.668,.2268],[s*.23,.742,.2277]];
      sweep(oak,post,t=>{const d=.04-.0165*Math.min(1,t/.72);return [d,d];},1,.008,14,24);
      check("yoke post behind face",.2277+.0118-(.284-(.23/.281)**2*.084+.0155),-.008,0);
      rod(oak,[-.224,.405,.195*s],[.224,.405,.195*s],.019);
    }
    box(oat,0,.427,0,.427,.038,.416,.016);
    for(let i=0;i<47;i++) rod(flax,[-.219,.444,i*.0086-.198],[.219,.444,i*.0086-.198],.0042,.0042,6);
    // Bent plywood yoke, wrapped across the rear posts.
    const yoke=[-1,-.82,-.5,0,.5,.82,1].map(f=>[f*.281,.703+f*f*.045,.284-f*f*.084]);
    sweep(honey,yoke,t=>[.031,.124-.022*Math.abs(2*t-1)**3],.5,.014,22,44);
  });
  finish("Drafting table and chair");

  box(oat,1.864,pile/2,-.368,2.376,pile,2.42,.008);
  for(const s of sides) {
    box(flax,1.864,pile,-.368+s*1.18,2.37,.002,.026);
    for(let j=0;j<160;j++) rod(oat,[.685+j*.0148,.009,-.368+1.207*s],[.685+j*.0148,.005,-.368+(1.234+random()*.02)*s],.004,.003,4);
  }
  local(...nook,-.78,()=>{
    for(const s of sides) {
      for(const t of sides) leg("lounge",oak,s*.373,t*.375,-.032*s,-.067*t,.018,.029,.24,pile);
      box(honey,.345*s,.249,0,.064,.061,.682,.01);
      box(oak,0,.249,.305*s,.64,.056,.046,.009);
      // A turned arm post, one sculpted paddle arm, and a tapered rear post.
      const front=[[s*.349,.262,.292],[s*.36,.37,.287],[s*.382,.49,.27],[s*.392,.576,.255]];
      const support=sweep(oak,front,t=>{const d=.036-.011*Math.sin(Math.PI*Math.min(1,t))-.004*t;return [d,d];},1,.006,16,22);
      // Back in the chair's own frame: the post must clear the cushion.
      let gap=Infinity;
      for(let i=0,q=support.attributes.position;i<q.count;i++){
        const dx=q.getX(i)-nook[0], dz=q.getZ(i)-nook[2];
        if(q.getY(i)-pile>.262) gap=Math.min(gap,s*(dx*Math.cos(-.78)-dz*Math.sin(-.78))-.655/2);
      }
      check("arm post clear of cushion",gap,.002,.03);
      const arm=[[s*.387,.573,.352],[s*.391,.584,.24],[s*.392,.583,.02],[s*.389,.59,-.19],[s*.375,.613,-.33],[s*.352,.645,-.404]];
      sweep(honey,arm,t=>[.062-.027*t**1.6,.027-.003*t],.52,.02,20,46);
      const rear=[[s*.346,.238,-.296],[s*.348,.5,-.3685],[s*.35,.79,-.449],[s*.35,.818,-.4566]];
      const post=sweep(oak,rear,t=>{const d=.055-.017*t;return [d,d];},1,.014,18,26);
      // Centre and radius of the post where the arm enters it.
      const meet=(.645-.5)/.29, entry=-.3685-meet*.0805+(.055-.017*.68)/2;
      check("arm into rear post",entry+.404,.01,.025);
      check("rear post rises past rail",post.boundingBox.max.y-post.boundingBox.min.y,.55,.62);
    }
    box(honey,0,.244,0,.682,.036,.58,.008);
    const pad=cushion(wool,cord,0,.342,.038,.655,.16,.655);
    check("seat to sling",pad.boundingBox.min.y-pile-(.244+.018));
    check("seat to rails",pad.boundingBox.min.y-pile-(.249+.0305),-.02,.001);
    cushion(wool,cord,0,.672,-.335,.632,.145,.53,[Math.PI/2-.267,0,0],.02,.036);
    // Two curved slats and a top rail, housed in the rear posts.
    for(const [y,z,h] of [[.52,-.374,.05],[.648,-.4095,.05],[.778,-.4455,.062]])
      sweep(oak,[[-.348,y,z],[-.18,y,z-.011],[0,y,z-.014],[.18,y,z-.011],[.348,y,z]],()=>[.019,h],.5,.004,18,26);
  });
  local(...table,0,()=>{
    const roundTop=disc(birch,0,.456,0,.223,.028,.225,56);
    roundTop.computeBoundingBox();
    check("tripod top",roundTop.boundingBox.max.y-pile-.47);
    check("tripod to apron",roundTop.boundingBox.min.y-pile-(.425+.017));
    disc(oak,0,.425,0,.167,.034);
    for(let i=0;i<3;i++){
      const a=i*tau/3+.266;
      leg("side table",honey,.196*Math.sin(a),.196*Math.cos(a),-.066*Math.sin(a),-.066*Math.cos(a),.013,.02,.408,pile);
      check("tripod overlap",.167-(.196-.066)-.02,.003,.025);
    }
    put(honey,new T.TorusGeometry(.224,.002,6,56),0,.461,0,[Math.PI/2,0,0]);
    mug(-.056,.47,-.022,.47,true);
  });
  floorLamp(lampShop, lamps[2], pile, { brass, opal });
  pendantLamp(lampShop, lamps[1], { brass, opal });
  check("chair to desk aisle",nook[0]-.56-(desk[0]+.93),.8,1.2);
  check("rear circulation",2.251-.205-(.152+.304),.85,1.7);
  finish("Reading nook and pendant");
  // What can be tapped for a line of the story, besides the player.
  const around=([x,y,z],w,h)=>new T.Box3(new T.Vector3(x-w,y-h,z-w),new T.Vector3(x+w,y+h,z+w));
  things.chair=around([nook[0],.44,nook[2]],.42,.41);
  things.cup=around([cups[1][0],cups[1][1]-.024,cups[1][2]],.066,.045);
  return {checks,player,things};
}
