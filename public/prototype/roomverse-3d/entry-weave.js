// The three panels share one material. Draw the dye and pile from the same
// paths so the raised stitches catch the entry light along the coloured yarn.
export function entryWeave(THREE, canvasTex) {
  const silk = "#f6dbab", brass = "#dfab60", walnut = "#704031", pine = "#284e50";
  function paint(ctx, relief) {
    const ink = (colour, height) => relief ? 'rgb(' + height + ',' + height + ',' + height + ')' : colour;
    function stitch(path, colour, size, height, dash = []) {
      ctx.setLineDash(dash);
      ctx.strokeStyle = ink(colour, height);
      ctx.lineWidth = size;
      ctx.stroke(path);
    }
    function fill(path, colour, height) {
      ctx.fillStyle = ink(colour, height);
      ctx.fill(path);
    }
    function line(points, ...style) {
      const p = new Path2D();
      for (const [x,y] of points) p.lineTo(x,y);
      stitch(p,...style);
    }
    function diamond(x,y,rx,ry,colour,height) {
      const p = new Path2D();
      p.moveTo(x-rx,y); p.lineTo(x,y-ry); p.lineTo(x+rx,y); p.lineTo(x,y+ry); p.closePath();
      fill(p,colour,height);
    }
    function dot(x,y,r,colour,height) {
      const p = new Path2D();
      p.arc(x,y,r,0,Math.PI*2);
      fill(p,colour,height);
    }

    // A spray of split fan leaves, picked out with couched gold thread.
    function autumn() {
      for (let y=-12;y<272;y+=5) {
        const points = [];
        for (let i=0;i<=16;i++) points.push([i*16,y+(i%2)*9]);
        line(points,"#ffbd9428",1,119);
      }
      for (const curve of [
        "M29 263 Q49 184 131 133 Q183 98 188 40",
        "M53 209 Q104 173 183 180", "M81 174 Q86 130 57 101 M82 170 Q82 162 83 151",
        "M109 147 Q121 105 110 73 M109 147 Q113 134 116 116", "M145 122 Q178 108 213 116 M146 121 Q146 124 142 126",
        "M157 109 Q169 79 155 65", "M87 192 Q106 199 122 220 M122 220 Q158 202 185 223"
      ]) {
        const stem = new Path2D(curve);
        stitch(stem,"#803d32",3,96);
        stitch(stem,"#e6ac73",1.4,172);
      }
      const leaf = new Path2D("M0 0 C-3 -16 -19 -12 -26 -29 Q-19 -29 -18 -36 Q-11 -35 -8 -41 L-2 -39 L0 -29 L3 -40 Q11 -37 14 -39 Q17 -33 23 -34 L27 -29 C21 -14 6 -19 0 0Z");
      for(const [x,y,a,s,warm] of [
        [57,101,-.56,.92,0],[83,151,-1.1,1,1],[110,73,-.32,1.07,1],
        [116,116,.34,.88,0],[155,65,-.38,.7,0],[188,40,.65,.63,1],
        [213,116,.63,.89,1],[142,126,1.95,.81,0],[183,180,1.16,1.04,0],
        [122,220,1.98,.9,1],[57,206,-1.04,.78,0],[185,223,1.28,.46,0]
      ]) {
        ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);
        fill(leaf,warm?"#d88b55":"#953b31",155);
        stitch(leaf,warm?"#f3c487":"#de835b",1.15,183);
        ctx.clip(leaf);
        for(let i=-6;i<=6;i++) {
          const vein=new Path2D();
          vein.moveTo(0,0); vein.quadraticCurveTo(i*.9,-17,i*5.6,-43);
          stitch(vein,warm?"#f5cd93":"#d67953",.92,197);
        }
        ctx.restore();
      }
    }

    // Celadon lattice with small brass knots at the crossings.
    function screen() {
      for(let j=-1;j<=7;j++) for(let i=-1;i<=3;i++) {
        const x=20+72*i+(j%2)*36, y=20+j*36;
        const frame=new Path2D();
        frame.moveTo(x-36,y);frame.lineTo(x-9,y-27);frame.lineTo(x-9,y-36);
        frame.lineTo(x+9,y-36);frame.lineTo(x+9,y-27);frame.lineTo(x+36,y);
        stitch(frame,"#345b63",5,90);
        stitch(frame,"#95b1a9",2.35,169);
        stitch(frame,"#bdd1bd",1,184,[2,3]);
        diamond(x,y,5,12,"#a5b7a2",154);
        diamond(x,y,12,5,"#a5b7a2",154);
        dot(x,y,3.3,brass,198); dot(x,y,1.5,silk,214);
        diamond(x+36,y,4,4,pine,96);
      }
    }

    // Retain the lumbar's concentric diamonds, with a woven eight-point star.
    function star() {
      const layers = [[105,90,walnut],[100,85,brass],[94,80,silk],[86,73,"#936132"],
        [79,67,"#e5ba72"],[64,54,"#ad6a3b"],[56,47,"#f1cf90"]];
      for(const [i,[rx,ry,colour]] of layers.entries()) diamond(128,128,rx,ry,colour,120+i*8);
      const braid = new Path2D("M 56 128 L 128 67 L 200 128 L 128 189 Z");
      stitch(braid,"#956138",4,125);
      stitch(braid,silk,2,198,[3,2]);
      for(let k=0;k<8;k++) {
        ctx.save();ctx.translate(128,128);ctx.rotate(k*Math.PI/4);
        diamond(0,-22,9,21,k%2?"#a8553d":pine,184);
        diamond(0,-25,3,8,brass,207);
        line([[0,-13],[0,-34]],silk,1,210,[2,1]);
        ctx.restore();
      }
      dot(128,128,9,walnut,162);dot(128,128,6,silk,209);
      for(const x of [42,214]) for(const y of [70,186]) {
        diamond(x,y,13,16,"#905b37",125);
        diamond(x,y,9,11,silk,180);
        diamond(x,y,4,6,pine,166);
      }
      for(const y of [24,232]){
        line([[14,y],[242,y]],walnut,13,118);
        for(let x=24;x<244;x+=16) {
          diamond(x,y,6,4,silk,190);
          diamond(x,y,2,2,walnut,152);
        }
        line([[14,y],[242,y]],brass,1,199,[1,3]);
      }
    }

    let seed = 781;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    // The side dyes include the original flax undercolour. The panel number
    // matches makePillow's seed, independent of the order on the bench.
    const panels = [
      ["#ae5445","#713529","#eba578",autumn],
      ["#587a7c","#2f5256","#b8c7ac",screen],
      ["#c69a50","#87542e","#ffe4ad",star],
    ];
    panels.forEach(([base,edge,piping,draw],i)=>{
      ctx.save();
      ctx.scale(1.5,1.5);
      ctx.translate(i*256,0);
      ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip();
      ctx.fillStyle=ink(base,110);ctx.fillRect(0,0,256,256);
      ctx.save();
      ctx.translate(0,256);ctx.scale(1,-1); // UV v=1 at the lower seam.
      draw();
      ctx.restore();
      const rim=new Path2D();
      rim.rect(6,6,244,244);
      stitch(rim,edge,6,137);
      stitch(rim,piping,1.8,202);
      const seam=new Path2D();
      seam.rect(12,12,232,232);
      stitch(seam,edge,1.6,77);
      stitch(seam,piping,1.2,158,[3,2]);
      // Short gathers taper toward the crown.
      for(let side=0;side<4;side++){
        ctx.translate(256,0);ctx.rotate(Math.PI/2);
        for(const x of [27,55,194,231]){
          const length=18+random()*23;
          ctx.save();ctx.translate(x,6);ctx.rotate((x-128)*.003);
          const shadow=ctx.createLinearGradient(-6,0,6,0);
          shadow.addColorStop(0,"transparent");
          shadow.addColorStop(.42,ink("#321d1266",45));
          shadow.addColorStop(.68,ink("#ffecd952",172));
          shadow.addColorStop(1,"transparent");
          ctx.fillStyle=shadow;
          for(let k=0;k<length;k++){
            ctx.globalAlpha=(1-k/length)**1.6;
            ctx.fillRect(-6+Math.sin(k/9),k,12,1);
          }
          ctx.restore();
        }
      }
      // A fine basket weave, with irregular flecks of spun yarn.
      for(let k=0;k<256;k+=2){
        ctx.fillStyle=ink("#48231c1c",65);ctx.globalAlpha=relief ? .12 : 1;
        ctx.fillRect(0,k,256,.8);
        ctx.fillStyle=ink("#ffe7c81c",188);
        ctx.fillRect(k,0,.8,256);
      }
      for(let k=0;k<1700;k++){
        ctx.fillStyle=k%2?ink("#ffedcc39",207):ink("#23170e2a",49);
        ctx.fillRect(random()*256,random()*256,1+random()*5,.86);
      }
      ctx.restore();
    });
  }
  const map = canvasTex(1152,384,c=>paint(c,false));
  const bumpMap = canvasTex(1152,384,c=>paint(c,true));
  bumpMap.colorSpace = THREE.NoColorSpace;
  return {map,bumpMap,bumpScale:.0008};
}
