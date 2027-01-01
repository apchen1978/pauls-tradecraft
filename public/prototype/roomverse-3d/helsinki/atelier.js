import { placeLaptop } from "./laptop.js?v=auto";
import { fittings } from "./fittings.js?v=auto";
import * as T from "../vendor/three.module.min.js";
import { workshop, randomSequence, tau } from "./workshop.js?v=auto";

const birch = [0xd6b78a,1], honey = [0xc69968,1], oak = [0xa67848,1], ash = [0xe1c69e,1];
const chalk = 0xe8e4da, blue = [0x5b6c83,2], oat = [0xc8bdad,2], flax = [0xe5d9c4,2];
const brass = [0x9b7637,3], opal = [0xf6efe4,4], black = 0x27272b, ceramic = [0xebe1ce,5];
const books = [0x33393f,0x6d777e,0xa98665,0xc5b7a3,0xd7d4c6,0xeae0cc,0x8f5443,0x454b50];
const sides = [-1,1], pile=.016;
export const desk = [-.52,0,-.517], nook = [1.79,pile,-.827], table = [1.989,pile,-.042];
export const lamps = [[-.828,1.057,-.777],[-.99,2.08,-.38],[2.36,1.49,-1.03]];

export function atelier(root, material, models=[]) {
  const { put,local,box,disc,ball,lathe,bend,rod,check,checks,finish }=workshop(root,material);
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
  function mug(x,y,z,turn=0) {
    local(x,y,z,turn,()=>{
      const cup=lathe(ceramic,0,0,0,[[0,0],[.026,0],[.033,.004],[.038,.015],[.041,.08],[.039,.083],[.036,.08],[.033,.023],[.028,.012],[0,.012]]);
      bend(ceramic,[[.037,.066,0],[.06,.069,0],[.067,.05,0],[.059,.032,0],[.035,.025,0]],.005);
      disc(0x49311f,0,.068,0,.036,.002);
      cup.computeBoundingBox();
      check("cup",cup.boundingBox.min.y-y-(y===.47?pile:0));
    });
  }
  function vase(x,y,z,scale=1) {
    const shape=[[0,0],[.052,0],[.069,.015],[.084,.082],[.078,.125],[.06,.156],[.028,.18],[.028,.208],[.022,.208],[.022,.18],[.06,.12],[.06,.03],[0,.03]];
    const pot=lathe([0xcab39a,5],x,y,z,shape.map(p=>p.map(v=>v*scale)));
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
    const cover=box(colour,x,y+.015,z,w,.03,d,.003);
    box(0xe6d6b9,x,y+.015,z+.003,w-.009,.021,d-.004);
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
  for(let i=0;i<3;i++) book(.84,.775+i*.03,-2.447,.23,.146,pick());
  disc(ceramic,1.1,.852,-2.45,.048,.154);
  ball(0x575459,1.26,.805,-2.45,.052,.03,.043);
  box(oak,0,-.081,0,6.4,.12,5);
  for(let i=0;i<40;i++){
    let start=-2.5;
    while(start<2.5) {
      const end=Math.min(start+1.53+random()*1.25,2.5);
      box([[0xc29d78,0xc7a580,0xcba885,0xbd9c7a][i%4],1],-3.12+i*.16,-.011,(start+end)/2,.159,.022,end-start-.001);
      start=end;
    }
  }
  // Pinch pleats open out below the track. Both fabric faces and hems
  // are visible from the inside of the reveal.
  rod(brass,[-3.09,2.91,-2.25],[3.09,2.91,-2.25],.014);
  for(const s of sides) {
    rod(brass,[s*3,2.91,-2.25],[s*3,3,-2.25],.012);
    const cloth=new T.PlaneGeometry(1,1,112,10), p=cloth.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)+.5, v=p.getY(i)+.5, a=tau*u*9;
      p.setXYZ(i,s*2.644+(u-.5)*(.916-.1*v),.019+2.9*v+.006*Math.cos(a)*(1-v),
        -2.25+(.08-.031*v)*Math.sin(a)+.013*Math.sin(2*a+v*2)+.012*Math.sin(a/3+v*4));
    }
    cloth.computeVertexNormals();
    put([0x585650,2],cloth);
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
    for(const y of [.22,1.09,2]) disc(brass,-.507,y,.114,.012,.115);
    rod(brass,[.421,1.025,.1],[.421,1.025,.132],.045);
    rod(brass,[.421,1.025,.132],[.421,1.025,.188],.014);
    rod(brass,[.421,1.025,.188],[.285,1.025,.188],.015);
  });
  box(oak,.57,1.63,2.47,.89,.12,.06,.009);
  for(let i=0;i<4;i++){
    const x=.26+i*.207;
    rod(brass,[x,1.63,2.45],[x,1.657,2.365],.011);
    ball(birch,x,1.657,2.365,.028);
  }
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
    lathe(blue,.624,.715,0,[[0,0],[.065,0],[.125,.066],[.121,.074],[.055,.014],[0,.014]]);
  });
  // Artwork faces into the room. Preserve its UVs through the static merge.
  function print(kind,w,h,depth) {
    const g=put([0xffffff,kind],new T.PlaneGeometry(w,h),0,0,depth);
    const {grain,uv}=g.attributes;
    for(let i=0;i<uv.count;i++)grain.setXY(i,uv.getX(i),uv.getY(i));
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
    for(const [x,y,count] of [[-1.37,.675,20],[-1.34,1.172,7],[.06,1.641,15],[-1.37,1.641,23],[.836,2.08,10]]) {
      let a=x;
      for(let i=0;i<count;i++){
        const w=.023+random()*.031, h=.214+random()*.107;
        box(pick(),a+w/2,y+h/2,0,w,h,.227,.002);
        box(ash,a+w/2,y+h*.8,.114,w*.72,.005,.002);
        if(i%3) box(ash,a+w/2,y+.027,.114,w*.5,.014,.002);
        a+=w+.002;
      }
    }
    for(let i=0;i<4;i++) {
      const x=.177+i*.309;
      box(oak,x,1.335,-.06,.283,.326,.026);
      box([flax,blue,oat,[0x914d35,2]][i],x,1.335,-.04,.275,.319,.015);
    }
    for(let i=0;i<4;i++) book(-.538,2.08+i*.03,0,.341,.215,pick());
    vase(.344,2.495,0,.62);
    local(.692,.675,0,0,()=>{
      for(const x of [-.196,.196]) for(const z of [-.126,.126]) {
        const foot=disc(black,x,.011,z,.022,.022);
        foot.computeBoundingBox();
        check("turntable feet",foot.boundingBox.min.y-.675);
        check("turntable isolators",foot.boundingBox.max.y-.675-(.047-.026),0,.002);
      }
      box(black,0,.047,0,.484,.052,.353,.009);
      box(oak,0,.066,0,.484,.009,.353,.003);
      disc(0x9f9d92,-.058,.081,0,.158,.016,.158,64);
      disc([0x24232b,7],-.058,.091,0,.151,.004,.151,64);
      for(let i=0;i<10;i++) put(0x48464a,new T.TorusGeometry(.062+i*.009,.00062,4,56),-.058,.093,0,[Math.PI/2,0,0]);
      disc([0xbc6947,6],-.058,.094,0,.05,.002, .05,48);
      put(brass,new T.TorusGeometry(.05,.0008,5,48),-.058,.095,0,[Math.PI/2,0,0]);
      // Cartridge and stylus meet the groove. The arm rests on its pivot.
      rod(0xc1b99e,[.078,.104,.061],[.078,.093,.061],.0012);
      disc(brass,-.058,.099,0,.004,.017);
      disc(black,.162,.098,-.109,.031,.05);
      disc(brass,.162,.125,-.109,.021,.012);
      bend(0xbec1bb,[[.162,.125,-.109],[.159,.12,.02],[.087,.111,.066]],.006);
      box(black,.087,.105,.066,.025,.021,.039,.003,[0,-.67,0]);
      disc(brass,.193,.084,.124,.024,.023);
    });
  });
  finish("Record console");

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
    // Two hollow rolls, wound lips and recessed paper cores.
    for(const x of [-.788,-.666]) {
      const profile=[[.03,0],[.048,0],[.048,.45],[.03,.45],[.03,0]];
      const g=put(flax,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),32).rotateX(Math.PI/2),x,top+.048,-.102);
      const core=new T.CylinderGeometry(.0298,.0298,.449,32,1,true);
      put(0x624932,core.rotateX(Math.PI/2),x,top+.048,.123);
      for(const r of [.034,.039,.044]) put(honey,new T.TorusGeometry(r,.0006,4,32),x,top+.048,.348);
      g.computeBoundingBox();
      check("paper roll",g.boundingBox.min.y-top);
    }
    // Leave the central working area clear, with both books within reach.
    const mat=box(oat,-.394,.744,.129,.424,.008,.318,.004);
    box(blue,-.408,.755,.191,.293,.014,.145,.006);
    for(let i=0;i<41;i++) rod(flax,[-.594+i*.010,.744,.284],[-.594+i*.010,.743,.302+random()*.008],.0015,.001,4);
    let notebook;
    local(.39,top,.07,-.098,()=>{notebook=book(0,0,0,.316,.237,0x2b303a);});
    mug(.672,top,.172);
    vase(-.766,top,-.262);
    const foot=disc(brass,-.562,top+.013,-.26,.075,.026);
    foot.computeBoundingBox();
    check("lamp base",foot.boundingBox.min.y-surface.boundingBox.max.y);
    disc(brass,-.562,.92,-.26,.009,.318);
    bend(brass,[[-.562,1.065,-.26],[-.558,1.107,-.26],[-.522,1.127,-.26],[-.308,1.19,-.26],[-.308,1.151,-.26]],.008);
    disc(brass,-.308,1.15,-.26,.026,.042);
    lathe(opal,-.308,1.062,-.26,[[0,0],[.097,0],[.098,.006],[.089,.039],[.069,.066],[.035,.081],[0,.083]]);
    placeLaptop({put,rod,check},models[2],top,mat,notebook);
  });
  local(-.52,0,.152,0,()=>{
    for(const s of sides) {
      for(const t of sides) leg("desk chair",oak,s*.238,t*.21,-.016*s,-.014*t,.015,.022,.409,0);
      rod(oak,[s*.222,.412,-.204],[s*.222,.412,.211],.022);
      rod(oak,[s*.228,.245,-.2],[s*.228,.245,.2],.014);
      rod(oak,[s*.222,.404,.196],[s*.23,.746,.223],.021);
      rod(oak,[-.224,.405,.195*s],[.224,.405,.195*s],.019);
    }
    box(oat,0,.427,0,.427,.038,.416,.016);
    for(let i=0;i<47;i++) rod(flax,[-.219,.444,i*.0086-.198],[.219,.444,i*.0086-.198],.0042,.0042,6);
    // Bent plywood yoke, wrapped across the rear posts.
    const back=new T.BoxGeometry(.562,.124,.032,32,3,1), p=back.attributes.position;
    for(let i=0;i<p.count;i++) {
      const f=p.getX(i)/.281;
      p.setZ(i,p.getZ(i)-f*f*.084);
      p.setY(i,p.getY(i)+f*f*.045);
    }
    back.computeVertexNormals();
    put(honey,back,0,.703,.284);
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
      box(honey,.35*s,.249,0,.059,.061,.707,.016);
      box(oak,0,.249,.305*s,.674,.056,.048,.011);
      bend(honey,[[s*.35,.248,.295],[s*.382,.49,.273],[s*.389,.565,.244],[s*.389,.578,.198],[s*.389,.569,-.202],[s*.371,.613,-.361],[s*.35,.657,-.415]],.025,12);
      rod(oak,[s*.348,.241,-.296],[s*.35,.804,-.452],.029);
    }
    box(honey,0,.244,0,.682,.036,.58,.008);
    const pad=box(blue,0,.357,.048,.72,.19,.665,.093,undefined,9);
    pad.computeBoundingBox();
    check("seat to sling",pad.boundingBox.min.y-pile-(.244+.018));
    check("seat to rails",pad.boundingBox.min.y-pile-(.249+.0305),-.02,.001);
    box(blue,0,.655,-.269,.717,.604,.17,.084,[-.267,0,0],9);
    box(oak,0,.65,-.411,.728,.069,.043,.014,[-.267,0,0]);
    box(oak,0,.794,-.451,.71,.064,.041,.014,[-.267,0,0]);
    for(const s of sides) {
      bend([0x8393a5,2],[[s*.303,.354,.373],[s*.347,.354,.34],[s*.358,.354,.276],[s*.358,.354,-.21]],.0025);
    }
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
    mug(-.056,.47,-.022,.47);
  });
  // Weighted brass standard. Both turned fittings have blind bores so the
  // post and the return sit inside sockets, with no coincident outer skins.
  const bx=2.633,bz=-1.296,[sx,,sz]=lamps[2];
  const bronze=[0x906936,3];
  const plinth=lathe(bronze,bx,pile,bz,[
    [0,0],[.171,0],[.177,.003],[.18,.008],[.18,.023],[.178,.027],
    [.173,.03],[.067,.034],[.047,.034],[.041,.037],[.03,.042],
    [.023,.052],[.023,.067],[.021,.07],[.011,.07],[.011,.028],[0,.028]
  ],64);
  const post=rod(brass,[bx,pile+.028,bz],[bx,1.68,bz],.011,.011,32);
  const collar=lathe(bronze,bx,1.68,bz,[
    [.011,-.023],[.014,-.023],[.016,-.02],[.016,.018],[.014,.021],
    [.009,.021],[.009,0],[.011,0],[.011,-.023]
  ]);
  const horizontal=new T.Vector3(sx-bx,0,sz-bz);
  const point=(f,y)=>new T.Vector3(bx+horizontal.x*f,y,bz+horizontal.z*f);
  const arc=new T.CurvePath();
  arc.add(new T.CubicBezierCurve3(point(0,1.68),point(0,1.831),point(.08,1.89),point(.45,1.89)));
  arc.add(new T.CubicBezierCurve3(point(.45,1.89),point(.88,1.89),point(1,1.89),point(1,1.80)));
  const arm=put(brass,new T.TubeGeometry(arc,48,.009,16));
  const holder=lathe(bronze,sx,1.752,sz,[
    [0,0],[.044,0],[.044,.006],[.042,.01],[.031,.015],[.024,.045],
    [.017,.05],[.017,.065],[.015,.067],[.009,.067],[.009,.048],[0,.048]
  ]);
  const shade=lathe(opal,sx,1.53,sz,[[0,0],[.163,0],[.164,.008],[.071,.196],[.044,.222],[0,.222]],64);
  const base=plinth.boundingBox,shaft=post.boundingBox;
  check("standard to rug",base.min.y-pile);
  check("standard footprint",base.max.x-base.min.x,.35,.37);
  check("standard rear rug margin",base.min.z-(-.368-1.18),.05,.15);
  check("post socket depth",base.max.y-shaft.min.y,.04,.044);
  check("post concentricity",Math.hypot(shaft.getCenter(new T.Vector3()).x-bx,shaft.getCenter(new T.Vector3()).z-bz));
  check("post collar engagement",shaft.max.y-collar.boundingBox.min.y,.021,.025);
  // Measure the actual first/last tube rings, not just the spline endpoints.
  function ringCentre(i){
    const ring=new T.Vector3(),p=arm.attributes.position;
    for(let k=0;k<16;k++)ring.add(new T.Vector3().fromBufferAttribute(p,i*17+k));
    return ring.divideScalar(16);
  }
  check("arm to collar",ringCentre(0).distanceTo(point(0,shaft.max.y)));
  check("arm to holder",ringCentre(48).distanceTo(point(1,holder.boundingBox.max.y-.019)));
  check("opal shoulder to holder",shade.boundingBox.max.y-holder.boundingBox.min.y);
  disc(brass,-.99,2.987,-.38,.09,.026);
  disc(brass,-.99,2.676,-.38,.006,.62);
  disc(brass,-.99,2.365,-.38,.045,.096);
  lathe(opal,-.99,2.136,-.38,[[0,0],[.116,0],[.174,.016],[.208,.045],[.215,.09],[.208,.133],[.175,.17],[.097,.188],[0,.19]],48);
  check("chair to desk aisle",nook[0]-.56-(desk[0]+.93),.8,1.2);
  check("rear circulation",2.251-.205-(.152+.304),.85,1.7);
  finish("Reading nook and pendant");
  return checks;
}
