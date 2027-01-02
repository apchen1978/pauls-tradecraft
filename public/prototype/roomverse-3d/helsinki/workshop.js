import * as T from "../vendor/three.module.min.js";
import { mergeGeometries, mergeVertices } from "../vendor/BufferGeometryUtils.js";

export const vec = (a) => new T.Vector3(...a);
export const tau = 2 * Math.PI;
export function randomSequence(seed) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
}

// Start with a closed box. Expand the inner core along the radius of each
// edge, preserving planar panels and continuous normals across the seams.
function softened(w, h, d, r, segments) {
  if (!r) return new T.BoxGeometry(w, h, d);
  const g = new T.BoxGeometry(w, h, d, segments, segments, segments);
  const { position: p, normal: n } = g.attributes;
  const half = vec([w, h, d]).multiplyScalar(.5);
  r = Math.min(r, half.x, half.y, half.z);
  const core = half.clone().addScalar(-r);
  const v = new T.Vector3(), axis = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).divide(half);
    axis.copy(v).addScaledVector(new T.Vector3(Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)), -1 / segments).normalize();
    v.set(Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)).multiply(core).addScaledVector(axis, r);
    p.setXYZ(i, v.x, v.y, v.z);
    n.setXYZ(i, axis.x, axis.y, axis.z);
  }
  return g;
}

const solid=new Set([2,5,12,13]);

// Each closed part carries its own finish and local grain coordinates.
// Merge after construction, including all hidden faces and undersides.
export function workshop(root, material) {
  const pieces = [], checks = [];
  let frame = new T.Matrix4();
  const up = vec([0, 1, 0]);
  function local(x, y, z, yaw, build) {
    const save = frame;
    frame = save.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z));
    build();
    frame = save;
  }
  function put(finish, geometry, x=0, y=0, z=0, rotation) {
    const [hex, kind=0] = Array.isArray(finish) ? finish : [finish];
    const tint = new T.Color(hex).convertLinearToSRGB();
    const p = geometry.attributes.position;
    const rgb = new Float32Array(p.count*3), grain = new Float32Array(p.count*3);
    geometry.computeBoundingBox();
    const size = geometry.boundingBox.getSize(new T.Vector3());
    const vertical = size.y > Math.max(size.x, size.z);
    for (let i=0; i<p.count; i++) {
      tint.toArray(rgb, i*3);
      const a=p.getX(i), b=p.getY(i), c=p.getZ(i);
      grain[i*3] = (vertical ? b : size.z > size.x ? c : a) + pieces.length*.173;
      grain[i*3+1] = (vertical ? a+c : size.z > size.x ? b+a : b+c) + pieces.length*.081;
      grain[i*3+2] = kind;
      // Cloth and clay need all three local axes, or the pattern smears
      // along a curved side. The third one rides on the finish number.
      if(solid.has(kind)){
        grain[i*3]=a+pieces.length*.173; grain[i*3+1]=b; grain[i*3+2]=kind+c*.2;
      }
    }
    geometry.setAttribute("color", new T.BufferAttribute(rgb,3));
    geometry.setAttribute("grain", new T.BufferAttribute(grain,3));
    if (rotation) geometry.applyQuaternion(rotation.isQuaternion ? rotation : new T.Quaternion().setFromEuler(new T.Euler(...rotation)));
    geometry.translate(x,y,z).applyMatrix4(frame);
    pieces.push(geometry);
    return geometry;
  }
  const box = (m,x,y,z,w,h,d,r=0,rotation,segments=3) => put(m,softened(w,h,d,r,segments),x,y,z,rotation);
  const disc = (m,x,y,z,r,h,top=r,n=32,rotation) => put(m,new T.CylinderGeometry(top,r,h,n),x,y,z,rotation);
  const ball = (m,x,y,z,w,h=w,d=w,n=12) => put(m,new T.SphereGeometry(1,n,Math.max(5,n/2)).scale(w,h,d),x,y,z);
  const lathe = (m,x,y,z,points,n=32) => put(m,new T.LatheGeometry(points.map(([a,b]) => new T.Vector2(a,b)),n),x,y,z);
  function rod(m,a,b,r,s=r,n=12) {
    const dir=vec(b).sub(vec(a)), centre=vec(a).lerp(vec(b),.5);
    return disc(m,...centre.toArray(),r,dir.length(),s,n,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  }
  function bend(m,points,r,n=8) {
    const path = new T.CatmullRomCurve3(points.map(vec));
    return put(m,new T.TubeGeometry(path,points.length*3,r,n));
  }
  // Shaped timber: a rounded section swept along a path, with eased ends.
  // size(t) gives [width, height]; e=1 is an ellipse, smaller is squarer.
  function sweep(m,points,size,e=.5,ease=.012,n=18,steps=points.length*7) {
    const path=new T.CatmullRomCurve3(points.map(vec)), length=path.getLength();
    const at=[0,.12,.4,1].map(f=>f*ease/length);
    for(let i=1;i<steps;i++) if(i/steps>at[3] && i/steps<1-at[3]) at.push(i/steps);
    at.push(...[1,.4,.12,0].map(f=>1-f*ease/length));
    const xyz=[], index=[], side=new T.Vector3(), rise=new T.Vector3();
    const bow=v=>Math.sign(v)*Math.abs(v)**e;
    for(const t of at){
      const c=path.getPointAt(Math.min(1,Math.max(0,t))), d=path.getTangentAt(Math.min(1,Math.max(0,t))), [w,h]=size(t);
      const end=Math.min(1,Math.min(t,1-t)*length/ease), k=Math.sqrt(Math.max(0,1-(1-end)**2));
      side.crossVectors(up,d).normalize(); rise.crossVectors(d,side);
      const inset=Math.min(w,h)/2*(1-k)*.8;
      for(let i=0;i<n;i++){
        const a=i*tau/n, x=(w/2-inset)*bow(Math.cos(a)), y=(h/2-inset)*bow(Math.sin(a));
        xyz.push(...c.clone().addScaledVector(side,x).addScaledVector(rise,y).toArray());
      }
    }
    const rows=at.length;
    for(let j=0;j<rows-1;j++) for(let i=0;i<n;i++){
      const a=j*n+i, b=j*n+(i+1)%n;
      index.push(a,b,a+n,b,b+n,a+n);
    }
    for(const [row,turn] of [[0,1],[rows-1,0]]){
      const o=xyz.length/3, c=path.getPointAt(row?1:0);
      xyz.push(...c.toArray());
      for(let i=0;i<n;i++){
        const a=row*n+i, b=row*n+(i+1)%n;
        index.push(o,turn?b:a,turn?a:b);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    g.setAttribute("uv",new T.BufferAttribute(new Float32Array(xyz.length/3*2),2));
    g.setIndex(index); g.computeVertexNormals();
    return put(m,g);
  }
  // An upholstered box: crowned top, eased corners and a corded seam.
  function cushion(m,cord,x,y,z,w,h,d,rotation,crown=.018,r=.034) {
    // Real divisions across each face, closer together at the edges, so the
    // crown is a curve and not a tent over the centre line.
    const stops=(size,inner)=>{
      const half=size/2, edge=[1,.62,.3,.08].map(f=>half-r+r*f), core=half-r, line=edge.map(v=>-v);
      for(let i=0;i<=inner;i++) line.push(core*(2*i/inner-1));
      return line.concat(edge.toReversed());
    };
    const lines=[stops(w,8),stops(h,2),stops(d,8)];
    const box=new T.BoxGeometry(1,1,1,...lines.map(l=>l.length-1)), p=box.attributes.position;
    const half=[w/2-r,h/2-r,d/2-r], at=new T.Vector3(), near=new T.Vector3();
    const swell=(a,c)=>Math.max(0,1-(2*a/w)**2)**.6*Math.max(0,1-(2*c/d)**2)**.6;
    for(let i=0;i<p.count;i++){
      at.fromBufferAttribute(p,i);
      lines.forEach((l,k)=>at.setComponent(k,l[Math.round((at.getComponent(k)+.5)*(l.length-1))]));
      half.forEach((m,k)=>near.setComponent(k,Math.min(m,Math.max(-m,at.getComponent(k)))));
      at.sub(near).setLength(r).add(near);
      if(at.y>0) at.y+=crown*swell(at.x,at.z)*Math.min(1,at.y/(h/2-r));
      p.setXYZ(i,...at.toArray());
    }
    box.deleteAttribute("uv"); box.deleteAttribute("normal");
    const g=mergeVertices(box,1e-5);
    g.computeVertexNormals();
    g.setAttribute("uv",new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
    const body=put(m,g,x,y,z,rotation);
    // Cord on the 45 degree line of the eased edge, a millimetre proud of it.
    for(const s of [-1,1]){
      const k=r*(1-Math.SQRT1_2)-.0007, a=w/2-k, c=d/2-k, q=r*Math.SQRT1_2, pts=[];
      for(const [u,v,o] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]) {
        for(let i=0;i<5;i++){
          const b=(o+i/4)*Math.PI/2;
          pts.push([u*(a-q)+q*Math.cos(b),v*(c-q)+q*Math.sin(b)]);
        }
        const end=o%2?[u*a,-v*(c-q)]:[-u*(a-q),v*c], start=pts.at(-1);
        for(let i=1;i<6;i++) pts.push([start[0]+(end[0]-start[0])*i/6,start[1]+(end[1]-start[1])*i/6]);
      }
      const path=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,s*(h/2-k)+(s>0?crown*swell(x,z):0),z)),true,"centripetal");
      put(cord,new T.TubeGeometry(path,96,.0034,5,true),x,y,z,rotation);
    }
    return body;
  }
  // A beach stone: never a perfect ellipsoid, always flat where it rests.
  function stone(m,x,y,z,w,h,d,seed,yaw=0) {
    const g=new T.SphereGeometry(1,20,14), p=g.attributes.position, v=new T.Vector3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i);
      const k=1+.085*Math.sin(v.x*2.3+seed)+.06*Math.sin(v.z*3.1+seed*2)+.035*Math.sin(v.y*4+v.x*3+seed);
      const u=v.y*k;
      p.setXYZ(i,v.x*k*w,(u<-.72?-.72+(u+.72)*.12:u)*h,v.z*k*d);
    }
    g.deleteAttribute("uv"); g.deleteAttribute("normal");
    const s=mergeVertices(g,1e-5);
    s.setAttribute("uv",new T.BufferAttribute(new Float32Array(s.attributes.position.count*2),2));
    s.computeVertexNormals(); s.rotateY(yaw); s.computeBoundingBox();
    return put(m,s,x,y-s.boundingBox.min.y,z);
  }
  function check(tag, measured, min=-.003, max=.003) {
    checks.push({ tag, mm: measured*1000, pass: measured>=min && measured<=max });
  }
  function finish(name) {
    const mesh=new T.Mesh(mergeGeometries(pieces),material);
    mesh.name=name;
    root.add(mesh);
    for (const g of pieces) g.dispose();
    pieces.length=0;
    return mesh;
  }
  return { put, local, box, disc, ball, lathe, rod, bend, sweep, cushion, stone, check, checks, finish };
}
