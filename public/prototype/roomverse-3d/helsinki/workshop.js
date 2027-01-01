import * as T from "../vendor/three.module.min.js";
import { mergeGeometries } from "../vendor/BufferGeometryUtils.js";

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
  return { put, local, box, disc, ball, lathe, rod, bend, check, checks, finish };
}
