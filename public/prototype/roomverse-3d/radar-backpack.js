// TradeRadar's nylon commuter bag. Dimensions inside this builder are millimetres.
// The front and pocket use separate portions of one fabric atlas. The rest of
// the model uses vertex colours so the case, hardware and accessories draw once.
import * as THREE from "./vendor/three.module.min.js";
import { mergeGeometries } from "./vendor/BufferGeometryUtils.js";

function tint(g, colour) {
  const c = new THREE.Color(colour), count = g.attributes.position.count;
  const a = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) c.toArray(a, 3 * i);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g;
}

// Also fits the lip of the open Travel bowl. The medallion faces local +Z.
export function shibaBadge() {
  const parts = [], sky = 0x28bdef, dark = 0x096b9a;
  const spot = (x,y,z,w,h,d,colour) => {
    const shape = new THREE.SphereGeometry(1, 10, 6).scale(w,h,d).translate(x,y,z);
    parts.push(tint(shape,colour));
  };
  spot(0,-1,.3,13,11,1.7,sky);
  for (const sign of [-1,1]) {
    parts.push(tint(new THREE.ConeGeometry(5,11,7).scale(1,1,.26).rotateZ(-sign * .23).translate(sign*8,7,.6), sky));
    spot(sign*5,1,1.85,1.65,1.12,.55,dark);
    spot(sign*2.36,-4,2.1,3.75,2.85,.76,0x75deff);
  }
  spot(0,-2.4,2.65,2.1,1.45,.65,0x064b71);
  const badge = mergeGeometries(parts).scale(.001,.001,.001);
  const uv = badge.attributes.uv;
  for (let i=0;i<uv.count;i++) uv.setXY(i,.5,.12);
  return badge;
}

export function whiteHorse() {
  return new Path2D("M9 120 Q21 70 68 67 C101 63 114 80 151 60 L182 25 L191 3 L198 18 L211 7 L209 23 L235 47 L230 60 L211 54 L196 54 L177 95 L168 106 L181 136 L198 165 L188 164 L164 136 L150 111 L140 116 L142 158 L129 180 L116 183 L128 157 L124 116 Q102 118 79 108 L58 123 L63 147 L55 173 L42 176 L51 145 L38 121 L53 94 Q25 101 16 155 L1 166 L8 145 Z");
}

function fabricAtlas(olive) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const g = canvas.getContext("2d"), navy = olive ? "#463923" : "#253952";
  const dye = olive ? ["#5c5033","#88774b","#796b46","#403923"] : ["#994316","#eb882d","#d46a17","#793515"];
  const stitch = olive ? "#c0a56a" : "#efaa5e";
  const line = (d,colour,width,dash=[]) => {
    g.setLineDash(dash); g.strokeStyle = colour; g.lineWidth = width; g.stroke(new Path2D(d)); g.setLineDash([]);
  };
  const field = (x,y,w,h) => {
    const roll = g.createLinearGradient(x,y,x+w,y);
    for (const [i,v] of [0,.15,.55,.9,1].entries()) roll.addColorStop(v,dye[[0,1,2,1,3][i]]);
    g.fillStyle = roll; g.fillRect(x,y,w,h);
    // The fabric draws inward beside the seam and catches light above each crease.
    for (const side of [-1,1]) for (let i=0;i<6;i++) {
      g.save();
      g.translate(x+w*(.5+.445*side),y+h*(.135+.14*i+.035*Math.sin(i*5+side)));
      g.rotate(.25*Math.sin(i*5+side)); g.scale(1,.13);
      const f = g.createRadialGradient(0,0,0,0,0,96);
      f.addColorStop(0,i%2?"rgba(63,20,0,.23)":"rgba(255,222,153,.21)");
      f.addColorStop(1,"rgba(70,23,0,0)"); g.fillStyle=f; g.fillRect(-96,-96,192,192);g.restore();
    }
  };
  const zipper = d => {
    line(d,stitch,28,[4,4]); line(d,navy,22); line(d,"#110c09",13);
    line(d,"#bc7e31",9,[3,2]); line(d,"#ffe6a7",5,[2,3]); line(d,"#8d571e",1);
  };
  g.fillStyle="#fff"; g.fillRect(0,0,1024,1024);
  field(0,0,512,768);
  const top = "M0 180 Q35 84 123 80 L389 80 Q473 83 512 180";
  g.fillStyle=navy; g.fill(new Path2D(top+" V0 H0 Z")); line(top,"#29180e",6);
  line("M0 170 Q35 76 123 72 L389 72 Q473 75 512 170",stitch,1.8,[4,4]);
  zipper("M66 246 H446");
  const sweep = "M1 430 C36 365 396 365 512 298";
  line(sweep,"rgba(49,21,9,.37)",17);
  line(sweep,navy,10);
  line(sweep,stitch,2.4,[6,4]);
  line("M10 418 C40 353 398 353 512 286",stitch,2,[6,4]);
  line("M3 712 H509",navy,90);line("M6 671 H506",stitch,2,[5,4]);
  // A shaped front pocket with a bound corner.
  field(512,0,512,440);
  zipper("M968 71 V344");
  const reinforcement = "M799 397 Q853 291 1014 279";
  g.fillStyle=navy;g.fill(new Path2D(reinforcement+" H1024 V440 H799 Z"));
  line(reinforcement,navy,6);line("M806 401 Q859 296 1018 286",stitch,2,[5,4]);
  // The stitched leather badge is lifted clear of the front panel.
  g.fillStyle=navy;g.fillRect(528,480,368,265);
  g.beginPath();g.roundRect(541,493,342,239,35);g.strokeStyle=stitch;g.lineWidth=4;g.setLineDash([9,7]);g.stroke();g.setLineDash([]);
  g.save();g.translate(562,497);g.scale(1.12,1.12);
  g.fillStyle="#fff5d5";g.fill(whiteHorse());g.restore();
  // Fine warp, weft and grain are prefiltered with the atlas mip chain.
  let seed=129;
  // Bias-cut edge binding and double-needle stitching on the front pocket.
  line("M526 35 Q530 20 559 20 H969 Q993 20 1002 43 V355",stitch,1.7,[4,3]);
  line("M578 376 H773",stitch,1.8,[5,3]);
  const shoulder=g.createLinearGradient(0,0,0,105);
  shoulder.addColorStop(0,"rgba(0,0,10,.48)");
  shoulder.addColorStop(.56,"rgba(176,207,241,.14)");
  shoulder.addColorStop(1,"rgba(0,0,0,0)");
  g.fillStyle=shoulder;g.fillRect(0,0,512,105);
  const pixels=g.getImageData(0,0,1024,768);
  for(let y=0;y<768;y++) for(let x=0;x<1024;x++){
    seed=seed*16807%2147483647;
    const fibre=(seed/2147483647-.5)*24 + 8*Math.sin(x*2.4)*Math.sin(y*1.8) + 9*Math.cos(x*1.5-y*.8);
    const j=4*(1024*y+x);
    for(let k=0;k<3;k++)pixels.data[j+k]+=fibre;
  }
  g.putImageData(pixels,0,0);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}

export function createRadarBackpack({ height = .46, olive = false } = {}) {
  const parts=[], cloth=olive?0x7f7048:0xdd7525, navy=olive?0x4a412c:0x263e60;
  const gold=0xffce81, dark=0x16161a, binding=olive?0xa78d55:0xd48a39;
  const add=(g,colour)=>{
    const uv=g.attributes.uv;
    if(colour!==undefined){
      for(let i=0;i<uv.count;i++)uv.setXY(i,.5,.12);
      tint(g,colour);
    }
    parts.push(g);return g;
  };
  const V=points=>points.map(a=>new THREE.Vector3(...a));
  const tube=(points,r,colour,n=points.length,radial=5)=>{
    const curve=new THREE.CatmullRomCurve3(V(points));
    return add(new THREE.TubeGeometry(curve,n,r,radial,false),colour);
  };
  // Rounded front/back rings meet on the gusset. A pocket can slope
  // independently across the top without distorting the zipper artwork.
  function pad({w,lo,hi,back,front,rb,rt,taper=0,slope=0,colour,art,n=4,bevel=4}) {
    const positions=[],uv=[],colours=[],indices=[];
    const count=4*(n+1);
    const put=(x,y,z,tone,mapped)=>{
      positions.push(x,y,z);
      const c = new THREE.Color(mapped?0xffffff:colour).multiplyScalar(tone);
      colours.push(c.r,c.g,c.b);
      if(mapped){
        const [u,v,du,dv]=art;
        uv.push((u+du*(.5+x/w))/1024,1-(v+dv*(hi-y+slope*x/w)/(hi-lo))/1024);
      }else uv.push(.5,.12);
    };
    // Split the UV seam at the front welt so the printed panel never
    // stretches down the gusset. The rolled corner tucks into the seam.
    const rows=[[back,bevel,.72],[back+bevel,0,.89],[front-bevel,0,.90]];
    if(art)rows.push([front-bevel,0,.76]);
    rows.push([front-.26*bevel,bevel*.28,.94],[front,bevel,1]);
    for(const [row,[z,inset,tone]] of rows.entries()){
      for(let k=0;k<4;k++)for(let j=0;j<=n;j++){
        const a=(k-1+j/n)*Math.PI/2, high=k===1||k===2, radius=high?rt:rb;
        const x=(k<2?1:-1)*(w/2-radius-(high?taper:0))+(radius-inset)*Math.cos(a);
        const y=(high?hi-radius:lo+radius)+(radius-inset)*Math.sin(a)+(high?slope*x/w:0);
        const wave=art && w>150 && row>2 ? .75*Math.cos(y*.136+x*.013) : 0;
        put(x,y,z+wave,tone,art&&row>=3);
        const i=k*(n+1)+j+row*count,next=row*count+(i+1)%count;
        if(row&&!(art&&row===3))indices.push(i-count,next-count,i,i,next-count,next);
      }
    }
    const mid=positions.length/3;
    put(0,(hi+lo)/2,back-1,.85,false);
    put(0,(hi+lo)/2,front+(w>150?3:0),1,art);
    const face=(rows.length-1)*count;
    for(let i=0;i<count;i++){
      const next=(i+1)%count;
      indices.push(mid,next,i,mid+1,i+face,next+face);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute("color",new THREE.Float32BufferAttribute(colours,3));
    g.setIndex(indices);g.computeVertexNormals();return add(g);
  }
  pad({w:271,lo:4,hi:397,back:-65,front:67,rb:17,rt:58,taper:11,colour:cloth,art:[3,2,505,762],n:7,bevel:11});
  // The leather boot wraps the bag in horizontal rings with a soft toe.
  // Its flat sole bears on the floor. Bound upper edge rises toward the sides.
  const boot = new THREE.LatheGeometry([[0,0],[.81,0],[.90,1.3],[.96,5.4],
    [1,13],[1,34],[1.002,36],[1.003,37.7],[.998,39],[.991,41],[.955,44],[0,44]]
    .map(([r,y])=>new THREE.Vector2(r,y)),44);
  const bp=boot.attributes.position;
  const rounded=t=>Math.sign(t)*Math.pow(Math.abs(t),.32);
  for(let i=0;i<bp.count;i++){
    const x=bp.getX(i),z=bp.getZ(i),r=Math.hypot(x,z);
    const a=r>1e-5?rounded(x/r):0,b=r>1e-5?rounded(z/r):0;
    bp.setXYZ(i,138*r*a,bp.getY(i)+Math.max(0,bp.getY(i)-35)*.87*a*a,12+87*r*b);
  }
  boot.computeVertexNormals();
  add(boot,navy);
  const lineColour = new THREE.Color(binding);
  for(let i=0;i<bp.count;i++) if(i%boot.parameters.points.length===7)
    boot.attributes.color.setXYZ(i,lineColour.r,lineColour.g,lineColour.b);
  pad({w:246,lo:39,hi:205,back:59,front:99,rb:14,rt:22,slope:27,colour:cloth,art:[518,5,498,391],n:6,bevel:7});
  pad({w:61,lo:294,hi:338,back:66,front:74,rb:7,rt:7,colour:navy,art:[528,480,368,265],bevel:2});
  // Welt follows the patch pocket opening. Front pulls are solid brass
  // frames with an inset leather tab and a diagonal polished brass slash.
  tube([[-123,57,92],[-123,171,92],[-119,183,92],[-102,192,92],[0,205,92],[98,215,92],[115,213,92],[123,199,92],[123,57,92]],2,navy,24);
  tube([[-121,182,64],[-104,201,69],[-29,216,70],[63,226,69],[114,237,68],[126,248,62]],2.5,navy,18);
  tube([[-120,184,65],[-103,203,70],[-29,218,71],[63,228,70],[114,239,69],[126,250,63]],.95,binding,18);
  const pull=(x,y,z,rotation=0)=>{
    const body=pad({w:13,lo:-40,hi:-2,back:-2,front:2,rb:2,rt:2,colour:gold,n:2,bevel:1});
    const tab=pad({w:7,lo:-37,hi:-5,back:1,front:3,rb:1,rt:1,colour:navy,n:1,bevel:.5});
    const slash=tube([[-3,-31,3],[3,-24,3]],.8,gold,2);
    const bridge=add(new THREE.TorusGeometry(4,1.5,4,10),gold);
    for(const g of [body,tab,slash,bridge])g.rotateY(rotation).translate(x,y,z);
  };
  pull(-94,271,70);pull(100,184,102);
  // Two perimeter zippers, one for each compartment.
  for(const z of [8,42]){
    const path=[[-133,155,z],[-129,288,z],[-125,339,z],[-111,376,z],[-77,395,z],[0,397,z],
      [77,395,z],[111,376,z],[125,339,z],[129,288,z],[133,155,z]];
    tube(path,6,navy,32,6);
    tube(path.map(([x,y])=>[x*1.015, y+(y>367?3:0),z+3]),1.95,gold,32,4);
    pull(132,317,z,Math.PI/2);
  }
  // Shoulder pads lie in the depth of the pack. Webbing narrows towards
  // its anchor and carries a bound, piped edge.
  for(const s of [-1,1]){
    const points=[[s*70,382,-53],[s*86,386,-108],[s*100,350,-130],[s*109,229,-139],[s*103,160,-113]];
    tube(points,20,navy,24,10).scale(1,1,.76).translate(0,0,-17);
    tube(points.map(([x,y,z])=>[x+s*19,y,z*.76-17]),1.9,binding,24);
    tube(points.map(([x,y,z])=>[x-s*18,y,z*.76-23]),1.4,binding,24);
    tube([[s*100,170,-102],[s*100,116,-92],[s*106,46,-65]],7,navy,6,6);
    add(new THREE.TorusGeometry(11,2.3,5,12).scale(1,.72,1).translate(s*100,156,-106),gold);
    add(new THREE.TorusGeometry(11,2.3,5,12).translate(s*56,398,-15),gold);
  }
  tube([[-56,399,-15],[-54,426,-15],[-31,446,-15],[0,452,-15],[31,446,-15],[54,426,-15],[56,399,-15]],8,navy,22,8);
  // Outer sleeve with a folded pink umbrella and a woven wrist loop.
  if(!olive){
    const sleeve=pad({w:56,lo:25,hi:184,back:-47,front:44,rb:18,rt:9,colour:navy,n:6,bevel:8});
    const sidePanel=sleeve.attributes.position;
    for(let i=0;i<sidePanel.count;i++){
      const y=sidePanel.getY(i),z=sidePanel.getZ(i);
      sidePanel.setY(i,y-z*.48*Math.max(0,(y-92)/92));
    }
    sleeve.computeVertexNormals();
    sleeve.translate(152,0,0);
    const stem=(r,h,y,c)=>add(new THREE.CylinderGeometry(r,r-1,h,14).translate(153,y,1),c);
    stem(22,72,207,0xf1b8af);stem(22.5,6,239,0xf8c8b9);stem(13,53,268,navy);
    stem(12,3,294,navy);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,dx=20*Math.cos(a),dz=20*Math.sin(a);
      tube([[153+dx,179,dz+1],[153+dx,209,dz+1],[153+1.04*dx,236,dz+1]],1.6,0xe8a3a1,3,4);
    }
    tube([[152,277,10],[143,239,40],[138,183,51],[147,182,54],[153,240,38],[158,269,12]],2,dark,15);
    tube([[130,151,43],[164,153,43],[179,161,35],[180,175,0],[180,191,-35],[173,194,-45]],2.15,gold,16);
    tube([[166,42,43],[171,55,41],[174,137,40],[174,155,39]],.95,binding,11);
    tube([[133,54,44],[136,134,44],[138,146,44]],.95,binding,8);
  }
  let waterBowl;
  const bowlColour = olive ? 0xb9583f : 0x20b8ed; // brick red on the olive pack, close to the bed throw
  if(olive){
    // Ø160 mm silicone travel bowl folded against the side panel. The
    // carabiner passes through both the sewn loop and the moulded eyelet.
    const side=-155, centre=164;
    const fold=[[0,-7],[70,-7],[78,-5],[80,-1],[80,5],[78,8],[74,8],[72,4],[71,-1],
      [68,0],[66,6],[63,7],[60,5],[59,-1],[55,0],[53,6],[50,7],[47,5],[46,-1],
      [42,0],[40,6],[37,7],[34,3],[0,3]];
    const disk=new THREE.LatheGeometry(fold.map(a=>new THREE.Vector2(...a)),36).rotateZ(Math.PI/2);
    waterBowl=add(disk.translate(side,centre,0),bowlColour);
    add(shibaBadge().scale(1000,1000,1000).rotateY(-Math.PI/2).translate(side-3,centre,0));
    add(new THREE.TorusGeometry(10,4,7,16).rotateY(Math.PI/2).translate(side,centre+87,0),bowlColour);
    tube([[-126,311,-11],[-155,305,-11],[-161,299,0],[-154,299,11],[-126,299,11]],5,cloth,10);
    const clasp=new THREE.TorusGeometry(12,2.8,6,20).scale(1,2.48,1).translate(side,275,0);
    add(clasp,gold);
  }
  const geometry=mergeGeometries(parts);
  geometry.computeBoundingBox();
  const c=geometry.boundingBox.getCenter(new THREE.Vector3());
  geometry.translate(-c.x,0,-c.z);
  const atlas=fabricAtlas(olive);
  const material=new THREE.MeshStandardMaterial({
    vertexColors:true,roughness:.86,map:atlas,bumpMap:atlas,bumpScale:.21,
  });
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader
      .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        float leather = 1. - smoothstep(.04,.12,diffuseColor.r+diffuseColor.g);
        float rim = 1. - max(0.,dot(normal,normalize(vViewPosition)));
        diffuseColor.rgb += leather * vec3(.055,.073,.10) * (.12+rim*rim);`)
      .replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        float brass = step(.97, vColor.r) * (1. - step(.46,vColor.b));
        roughnessFactor = mix(mix(roughnessFactor,.41,1. - smoothstep(.055,.11,diffuseColor.r+diffuseColor.g)),.27,brass);`)
      .replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
        metalnessFactor = .54 * brass;`);
  };
  material.customProgramCacheKey=()=>"radar-nylon-brass-v1";
  const bag=new THREE.Group(),mesh=new THREE.Mesh(geometry,material);
  mesh.name="radar-commuter"; mesh.castShadow=mesh.receiveShadow=true;
  mesh.scale.setScalar(height/460);
  bag.userData.colour = olive ? "olive" : "amber";
  if (waterBowl) {
    waterBowl.computeBoundingBox();
    const size=waterBowl.boundingBox.getSize(new THREE.Vector3());
    bag.userData.bowlDiameterMm = size.y * mesh.scale.y * 1000;
  }
  bag.add(mesh);
  return bag;
}
