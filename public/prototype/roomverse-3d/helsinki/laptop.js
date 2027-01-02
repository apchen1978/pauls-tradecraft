import * as T from "../vendor/three.module.min.js";

// Room 01's open laptop uses four solid vertex colours for the unibody,
// keyboard, trackpad and display. Keep its original hinged mesh and use
// the existing tilted glass for the drawing, with no second screen plane.
export function placeLaptop({put,rod,check},g,top,mat,notebook){
  if(!g)return;
  const {position:p,color:source}=g.attributes;
  g.computeBoundingBox();
  const fit=.318/(g.boundingBox.max.x-g.boundingBox.min.x);
  g.translate(0,-g.boundingBox.min.y,0).scale(fit,fit,fit);
  const glass=new T.Box3(),keycaps=new T.Box3(),pad=new T.Box3(),v=new T.Vector3();
  const metal=0xb4b9be,keys=0x363b44,trackpad=0x989fa6;
  const materials=new Map([[156,metal],[92,keys],[68,trackpad],[1,0x171e27]]);
  const tags=[];
  for(let i=0;i<p.count;i++){
    const tag=Math.round(source.getX(i)*255);
    tags.push(tag);
    v.fromBufferAttribute(p,i);
    if(tag===1)glass.expandByPoint(v);
    if(tag===92)keycaps.expandByPoint(v);
    if(tag===68)pad.expandByPoint(v);
  }
  // Evaluate UVs before put() moves the mesh into room coordinates.
  const uv=[];
  for(let i=0;i<p.count;i++)if(tags[i]===1){
    glass.getParameter(v.fromBufferAttribute(p,i),v);
    uv.push([i,v.x,v.y]);
  }
  g.setAttribute("uv",new T.BufferAttribute(new Float32Array(p.count*2),2));
  put(metal,g,0,top,.097);
  const {color,grain}=g.attributes;
  const tint=new T.Color();
  for(let i=0;i<p.count;i++){
    tint.setHex(materials.get(tags[i])??metal).convertLinearToSRGB();
    color.setXYZ(i,tint.r,tint.g,tint.b);
    if(tags[i]===156)grain.setZ(i,11);
  }
  for(const [i,u,w] of uv)grain.setXYZ(i,u,w,10);
  // The shared prop has a small seam between the rounded lower lid and
  // rear deck. Two inset pivot sleeves bridge both edges at desk scale.
  const pivotZ=.0208, pivotY=.0094, radius=.0054;
  for(const side of [-1,1]){
    const x=.106*side;
    const sleeve=rod([0x626b74,11],[x-.021,top+pivotY,pivotZ],[x+.021,top+pivotY,pivotZ],radius,radius,20);
    check("hinge above desktop",sleeve.boundingBox.min.y-top,.003,.005);
    let deck=Infinity,lid=Infinity;
    for(let i=0;i<p.count;i++){
      if(tags[i]!==156 || Math.abs(p.getX(i)+.52-x)>.021)continue;
      const z=p.getZ(i)+.517;
      const d=Math.hypot(p.getY(i)-top-pivotY,z-pivotZ);
      if(z>.022)deck=Math.min(deck,d);
      else lid=Math.min(lid,d);
    }
    check("hinge into deck",radius-deck,.0005,.005);
    check("hinge into lid",radius-lid,.0005,.005);
  }
  const bounds=g.boundingBox, centre=bounds.getCenter(v);
  check("laptop on desktop",bounds.min.y-top);
  check("laptop centred on chair",centre.x+.52);
  check("laptop to desk mat",bounds.min.x-mat.boundingBox.max.x,.012,.06);
  check("laptop to notebook",notebook.boundingBox.min.x-bounds.max.x,.025,.1);
  check("laptop front margin",-.517+.405-bounds.max.z,.12,.18);
  check("laptop rear margin",bounds.min.z-(-.517-.405),.3,.42);
  check("keyboard in front of screen",keycaps.min.z-glass.max.z,.015,.03);
  check("trackpad in front of keys",pad.min.z-keycaps.max.z,.02,.03);
  check("display below sightline",1.168-bounds.max.y,.18,.22);
  return bounds;
}

// Original, text-free furniture drawing. All three projections use the
// same chair coordinates, in millimetres. One static texture per visit.
export function chairStudy(){
  const sheet=document.createElement("canvas");
  sheet.width=1056; sheet.height=768;
  const pen=sheet.getContext("2d");
  const ink="#e2f1ee", blue="#76b4ce", accent="#ffbc70";
  pen.fillStyle="#183448";
  pen.fillRect(0,0,sheet.width,sheet.height);
  function line(points,colour=ink,width=3){
    pen.beginPath();
    for(const [x,y] of points)pen.lineTo(x,y);
    pen.strokeStyle=colour; pen.lineWidth=width; pen.stroke();
  }
  for(let x=0;x<=1056;x+=24)line([[x,0],[x,768]],"#25445a",1);
  for(let y=0;y<=768;y+=24)line([[0,y],[1056,y]],"#25445a",1);
  pen.strokeStyle='#0c1924'; pen.lineWidth=23;
  pen.strokeRect(0,0,1056,768);
  pen.strokeStyle=blue; pen.lineWidth=2;
  pen.strokeRect(18,18,1020,732);
  line([[690,18],[690,750]],blue,2);
  line([[690,382],[1038,382]],blue,2);
  function chair(project,scale){
    const stroke=(a,b,colour,w)=>line([project(...a),project(...b)],colour,w);
    function rail(a,b,w,colour=ink){
      stroke(a,b,colour,w*scale+6);
      stroke(a,b,"#294d63",w*scale);
    }
    function panel(x,y,z,w,h,d,lean){
      const corners=[[x,y,z],[x+w,y,z],[x+w,y+h,z+lean],[x,y+h,z+lean]];
      const vertices=[-1,1].flatMap(s=>corners.map(([a,b,c])=>project(a,b,c+s*d/2)));
      for(const indices of [[0,1,2,3],[0,3,7,4],[1,2,6,5],[3,2,6,7],[4,5,6,7]]){
        const face=indices.map(i=>vertices[i]);
        line([...face,face[0]],ink,4);
        pen.fillStyle="#31556a"; pen.fill();
      }
    }
    for(const s of [-1,1]){
      rail([s*296,0,-306],[s*254,350,-236],32);
      rail([s*296,0,306],[s*254,350,236],32);
      rail([s*254,338,-260],[s*254,338,276],38);
      rail([s*254,335,-236],[s*254,810,-346],28,accent);
      rail([s*254,338,177],[s*254,564,131],22,accent);
      rail([s*254,554,-278],[s*254,564,188],26,accent);
    }
    for(const z of [-218,218])rail([-254,338,z],[254,338,z],32);
    panel(-228,420,-220,456,374,62,-94);
    panel(-228,360,10,456,83,490,-16);
  }
  pen.lineJoin="round"; pen.lineCap="round";
  const iso=(x,y,z)=>[350+.54*x-.43*z,566-.49*y+.209*x+.25*z];
  pen.setLineDash([10,9]);
  for(const s of [-1,1]){
    line([iso(s*296,0,-395),iso(s*296,0,395)],blue,2);
    line([iso(-370,0,s*306),iso(370,0,s*306)],blue,2);
    line([iso(s*296,0,-306),iso(s*296,866,-306)],blue,2);
  }
  pen.setLineDash([]);
  chair(iso,.50);
  chair((x,y)=>[864+x*.343,334-y*.34],.34);
  chair((x,y,z)=>[863+z*.33,703-y*.34],.33);
  function dimension(x,y,w){
    line([[x,y],[x+w,y]],accent,2);
    for(const a of [x,x+w]){
      line([[a,y-16],[a,y+12]],blue,2);
      line([[a-6,y+6],[a+6,y-6]],accent,3);
    }
  }
  dimension(762,355,204);
  dimension(762,724,202);
  for(const [x,y] of [[73,674],[603,95]]){
    line([[x-23,y],[x+23,y]],blue,2);
    line([[x,y-23],[x,y+23]],blue,2);
    pen.beginPath(); pen.arc(x,y,13,0,Math.PI*2); pen.stroke();
  }
  const map=new T.CanvasTexture(sheet);
  map.anisotropy=4;
  return map;
}
