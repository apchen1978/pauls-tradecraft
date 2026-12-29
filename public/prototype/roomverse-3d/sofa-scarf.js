import * as THREE from "./vendor/three.module.min.js";

// Right arm of Room 01, millimetres from the sofa centre and rear plane.
// Each station follows the underside across the arm, not a flat seat plane.
export function sofaScarf() {
  const stations = [
    // z, inner x, seven heights from inner fold to outer selvedge
    [507, 689, 746, 763, 780, 790, 791, 786, 765],
    [551, 695, 728, 745, 765, 780, 787, 784, 762],
    [610, 693, 742, 748, 759, 775, 783, 782, 758],
    [685, 695, 725, 739, 749, 767, 782, 781, 756],
    [745, 704, 702, 714, 742, 763, 780, 779, 752],
    [807, 716, 667, 689, 732, 763, 780, 778, 753],
    [890, 728, 635, 674, 728, 763, 780, 776, 749],
    [975, 732, 632, 677, 731, 765, 782, 775, 747],
    [1022,733, 630, 675, 729, 763, 780, 774, 745],
    [1052,734, 624, 665, 720, 753, 774, 770, 740],
    [1074,735, 614, 649, 702, 731, 754, 751, 722],
    [1088,736, 599, 622, 666, 697, 719, 714, 691],
    [1096,737, 562, 582, 604, 628, 640, 637, 616],
    [1099,737, 488, 499, 514, 522, 527, 523, 516],
    [1102,735, 413, 417, 420, 422, 420, 414, 407],
    [1104,732, 347, 346, 343, 338, 330, 324, 316],
    [1106,727, 301, 299, 296, 290, 283, 276, 268],
  ];
  const nx = 36, nz = 64, row = nx + 1;
  const positions = [], uvs = [], colors = [], indices = [];
  const tint = new THREE.Color();
  const sm = THREE.MathUtils.smoothstep;
  const lanes = stations.map(([z, left, ...heights]) => new THREE.CatmullRomCurve3(
    heights.map((y, i) => new THREE.Vector3(THREE.MathUtils.lerp(left, 963, i / 6), y, z)), false, "catmullrom"));
  const grid = Array.from({length:row}, (_, i) => {
    const u = i / nx;
    const path = new THREE.CatmullRomCurve3(lanes.map(c => c.getPoint(u)), false, "catmullrom");
    return Array.from({length:nz + 1}, (_, j) => {
      const t = j / nz;
      const p = path.getPoint(t);
      const fold = Math.sin(15 * u + .7 * Math.cos(5*t)) + .44 * Math.sin(33*u + 4*t);
      const drop = sm(t, .62, .80);
      const wave = (1.45 + fold) * (4 + drop * 7);
      const inner = 1 - sm(u, 0, .25), outer = sm(u, .71, 1);
      const contact = (3.5 * sm(u, .38, .55) + outer * 8) * (1 - sm(t, .49, .59));
      p.y -= (1 - drop) * (contact + inner * (1 + 42 * sm(t, .24, .4)));
      p.x -= inner * (6 + 21 * sm(t, .22, .43)) * (1-drop);
      p.z -= drop * (10 + 5 * sm(t,.70,.86));
      p.x += 13 * Math.sin(7*t - .4) * sm(t, .42, .85);
      p.z += 7 * Math.sin(10*u+2*t) * drop;
      p.y += wave * (1-drop) + (9 * Math.sin(10*u+.9) + 18 * (u-.5)) * drop;
      p.z += wave * drop + (1-sm(t, 0, .28)) * (12 * Math.sin(5*u) + 8);
      p.x += 6 * Math.sin(7*t) * Math.sin(u*Math.PI);
      return p;
    });
  });
  // One closed knit shell, including turned edges, and twisted tassels in the same draw.
  function vertex(p, u, v, color, shade) {
    positions.push(p.x/1000, p.y/1000, p.z/1000);
    uvs.push(u,v);
    tint.set(color).multiplyScalar(shade);
    colors.push(tint.r,tint.g,tint.b);
  }
  const trim = "#aed8db";
  const half = row * (nz+1);
  for (let face=0; face<2; face++) for (let j=0;j<=nz;j++) for (let i=0;i<=nx;i++) {
    const p = grid[i][j].clone(), u=i/nx, t=j/nz;
    const drop = sm(t,.62,.8);
    const hem = Math.min(i,nx-i,j,nz-j);
    const thick = face ? (hem===0 ? 4 : 7) : 0;
    p.y += thick*(1-drop);
    p.z += thick*drop;
    vertex(p, u, t, hem===0 ? "#dbe4ee" : "#ffffff", face ? 1 : .67);
    if (i<nx && j<nz) {
      const a = face*half + j*row+i, b=a+row;
      if (face) indices.push(a,b,a+1, b,b+1,a+1);
      else indices.push(a,a+1,b, b,a+1,b+1);
    }
  }
  function edge(a,b) { indices.push(a,b,a+half,b,b+half,a+half); }
  for(let i=0;i<nx;i++){edge(i+1,i);edge(nz*row+i,nz*row+i+1);}
  for(let j=0;j<nz;j++){edge(j*row,(j+1)*row);edge((j+1)*row+nx,j*row+nx);}
  for(let i=1;i<nx;i++) {
    const a=positions.length/3, end=grid[i][nz];
    for(let j=0;j<=3;j++){
      const t=j/3;
      for(let k=0;k<4;k++){
        const phi=k*Math.PI/2+t*1.8, radius=j===3?1.2:2.9;
        vertex(new THREE.Vector3(end.x + radius*Math.cos(phi) + 3*t*Math.sin(i*.6),
          end.y + 2 - (46+7*Math.sin(i*19.3))*t, end.z+2+radius*Math.sin(phi)+3*t*Math.cos(i)),
          i/nx,1,i%6===0?trim:"#ffffff",.92);
        if(j<3){const x=a+4*j+k,y=a+4*j+(k+1)%4;indices.push(x,y,x+4,y,y+4,x+4);}
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Tint the same knitted loops as the hall scarf. One continuous repeat keeps
// the patterned border at the hanging end, with no repeats across the arm.
export function scarfBorder(knit) {
  const cloth = document.createElement("canvas");
  cloth.width = 256;
  cloth.height = 1024;
  const ctx = cloth.getContext("2d");
  const ink = "#224567", blue = "#48749c", mist = "#87b3c0", cream = "#e6cba2", clay = "#cc7149";
  const stripe = (y, h, c) => { ctx.fillStyle = c; ctx.fillRect(0, y, 256, h); };
  stripe(0, 1024, blue);
  stripe(22, 106, ink);
  for (const [y,h,color] of [[12,3,mist],[22,4,cream],[29,7,clay],[41,4,mist],
    [101,4,mist],[110,7,clay],[123,5,cream],[139,4,mist],[148,2,cream]]) stripe(y,h,color);
  // A narrow woven lozenge band picks up the rust cushion's geometry.
  const diamond = (x, r, color) => {
    ctx.fillStyle = color;
    for (let i = -r; i <= r; i++) {
      const w = r - Math.abs(i);
      ctx.fillRect(x-w, 71 + i*2, 2*w, 2);
    }
  };
  for (let x = 32; x < 256; x += 32) {
    diamond(x, 12, mist); diamond(x, 9, ink);
    diamond(x, 6, cream); diamond(x, 3, clay);
  }
  for (const x of [0, 256]) {
    const dir = x === 0 ? 1 : -1;
    for (const [offset,w,color] of [[0,16,ink],[2,3,cream],[7,5,mist],[19,2,mist]]) {
      ctx.fillStyle = color;
      ctx.fillRect(x+dir*offset, 0, w*dir, 1024);
    }
  }
  ctx.globalCompositeOperation = "multiply";
  for (let y = 0; y < 1024; y += 256) ctx.drawImage(knit.map.image, 0, y);
  knit.map.image = cloth;
  knit.map.repeat.set(1,1);
  knit.map.wrapT = THREE.ClampToEdgeWrapping;
  knit.bumpMap.repeat.set(1,4);
}
