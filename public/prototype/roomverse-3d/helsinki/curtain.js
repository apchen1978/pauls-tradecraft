import * as T from "../vendor/three.module.min.js";

// Room 01's sewn curtain (app.js, curtainGeo) at this window's size: two
// layers of cloth closed at the sides and the hem, folds that run unbroken
// from the gathered heading and loosen on the way down, darker in the valleys.
const TOP=2.919, HALF=.006;
// Rows sit close together where a stitched line has to stay thin.
const rows=[0,.004,.026,.0275,.029,.08,.17,.28,.4,.52,.64,.76,.87,.955,.9565,.958,1];
const COLUMNS=150;

export function curtain(put,finish,x,z,phase) {
  const xyz=[], shade=[], index=[], row=COLUMNS+1;
  const sheet=dz=>{
    const base=xyz.length/3;
    for(const t of rows) for(let i=0;i<=COLUMNS;i++) {
      const u=i/COLUMNS*2-1, drop=1-t;
      const a=u*23.5+phase+.62*Math.sin(5*u+phase+drop*2)+.3*Math.sin(11*u-phase);
      const fold=Math.cos(a), tuck=Math.cos(2*a+.4);
      const hem=.014+.006*fold+.004*Math.sin(4*u+phase);
      xyz.push(x+u*(.408+.05*drop)+.014*Math.sin(3*u+phase)*Math.sin(Math.PI*t),
        hem+(TOP-hem)*t,
        z+(.034+.014*drop)*(fold-.22*tuck)+.008*Math.sin(2.2*u+phase)*drop+dz);
      const stitch=t===.0275 || t===.9565;
      shade.push((1.12-.34*(1-fold)/2-.1*t**8)*(stitch?.72:1));
    }
    for(let j=0;j<rows.length-1;j++) for(let i=0;i<COLUMNS;i++) {
      const a=base+j*row+i, b=a+row;
      index.push(a,a+1,b,a+1,b+1,b);
    }
    return base;
  };
  const front=sheet(HALF), back=sheet(-HALF);
  const edge=(from,step,n)=>{
    const base=xyz.length/3;
    for(let k=0;k<=n;k++) for(const layer of [front,back]) {
      const i=layer+from+k*step;
      xyz.push(xyz[3*i],xyz[3*i+1],xyz[3*i+2]); shade.push(.72);
    }
    for(let k=0;k<n;k++) { const a=base+2*k; index.push(a,a+2,a+1,a+1,a+2,a+3); }
  };
  edge(0,row,rows.length-1); edge(COLUMNS,row,rows.length-1); edge(0,1,COLUMNS);
  const cloth=new T.BufferGeometry();
  cloth.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  cloth.setAttribute("uv",new T.BufferAttribute(new Float32Array(xyz.length/3*2),2));
  cloth.setIndex(index); cloth.computeVertexNormals();
  put(finish,cloth);
  const dye=cloth.attributes.color;
  for(let i=0;i<dye.count;i++) dye.setXYZ(i,dye.getX(i)*shade[i],dye.getY(i)*shade[i],dye.getZ(i)*shade[i]);
  return cloth.boundingBox;
}
