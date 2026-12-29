// Room 01 scatter cushions. The four panels share their colour and relief
// atlases. Draw in 256 design units per panel, sampled twice per unit.
export function weaveCushions(THREE) {
  const panel = 512;
  function layer() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = panel * 2;
    return canvas.getContext("2d");
  }
  const dye = layer(), pile = layer();
  const flax = "#ffebc4", straw = "#e6b675", bark = "#71382f";
  const pine = "#384e44", ink = "#294951", moss = "#92a475";
  const tau = Math.PI * 2;
  let thread = 13;
  const sample = () => (thread = thread * 16807 % 2147483647) / 2147483647;

  // Both layers use the same paths. Heights are independent of dye brightness.
  function paint(colour, height, draw) {
    dye.fillStyle = dye.strokeStyle = colour;
    draw(dye);
    if (height != null) {
      pile.fillStyle = pile.strokeStyle = 'rgb('+height+','+height+','+height+')';
      draw(pile);
    }
  }
  function bar(x, y, w, h, colour, height) {
    paint(colour, height, c => c.fillRect(x,y,w,h));
  }
  function sew(path, colour, width, height, dash = []) {
    paint(colour, height, c => {
      c.lineWidth = width;
      c.setLineDash(dash);
      c.stroke(path);
    });
  }
  function threadLine(points, ...style) {
    const path = new Path2D();
    for (const [x,y] of points) path.lineTo(x,y);
    sew(path,...style);
  }
  function lozenge(x, y, w, h, colour, height) {
    const p = new Path2D();
    p.moveTo(x,y-h); p.lineTo(x+w,y); p.lineTo(x,y+h); p.lineTo(x-w,y); p.closePath();
    paint(colour,height,c => c.fill(p));
  }

  // Unbleached linen with a raised, two-tone sheaf in each repeat.
  function oats() {
    for (let row = 0; row < 6; row++) for (let col = -1; col < 6; col++) {
      const x = 18 + col*52 + (row%2)*26, y = row*53 + 55;
      const dir = (row+col)%2 ? -1 : 1;
      const stalk = new Path2D();
      stalk.moveTo(x,y); stalk.quadraticCurveTo(x-dir*3,y-22,x+dir*8,y-45);
      sew(stalk,"#b4986b",1,152);
      for (let n=0; n<5; n++) for (const side of [-1,1]) {
        const a=x+dir*(n*n*.31-.7), b=y-6-n*7+side*1.4;
        const dx=side*(14-n*1.65)+dir*3, dy=-10;
        const leaf=new Path2D();
        leaf.moveTo(a,b);
        leaf.quadraticCurveTo(a+dx*.25,b-8,a+dx,b+dy);
        leaf.quadraticCurveTo(a+dx*.6,b-1,a,b);
        paint(side===dir?"#cfb48d":"#fff5dd",166,c=>c.fill(leaf));
        threadLine([[a,b],[a+dx*.85,b+dy*.83]],"#fae5bc",.8,198,[1.5,1]);
      }
    }
  }

  // Mist blue, overlapping rows of wave crests. Clip by painting each
  // succeeding arc over the foot of the previous one.
  function tide() {
    for(let row=0;row<15;row++) for(let i=-1;i<6;i++){
      const x=i*50+(row%2)*25, y=row*20+23;
      const fan=new Path2D();
      fan.arc(x,y,25,Math.PI,tau);
      paint(row%2?"#89a7b0":"#849faa",112,c=>c.fill(fan));
      for (const r of [24,19,14,9,4]) {
        const arc = new Path2D();
        arc.arc(x,y,r,Math.PI,tau);
        sew(arc,"#658795",1.4,85);
        const glint=new Path2D();
        glint.arc(x,y,r-1.5,Math.PI,tau);
        sew(glint,r===24?"#c1d0ca":"#a4bcc1",1.2,168,r===14?[2.2,1]:[]);
      }
    }
  }

  function olive() {
    // Broken twill under two narrow diamond tapes.
    for(let y=-12;y<256;y+=4){
      const points=[];
      for(let i=0;i<=16;i++) points.push([i*16,y+(i%2)*10]);
      threadLine(points,"#f9eebf43",1.4,null);
      threadLine(points.map(([x,h])=>[x,h+1.6]),"#3d542626",1,null);
    }
    for(const x of [47,209]){
      bar(x-15,0,30,256,pine,144);
      bar(x-7,0,14,256,flax,161);
      for (const s of [-1,1]){
        bar(x+s*18-.7,0,1.4,256,"#465f40",112);
        bar(x+s*12-1,0,2,256,straw,180);
        threadLine([[x+9*s,0],[x+9*s,256]],"#e9cb88",1,174,[2,2]);
      }
      for(let y=0;y<268;y+=16){
        lozenge(x,y,5.8,7.8,"#b48247",174);
        lozenge(x,y,3.2,5,pine,168);
        lozenge(x,y,1.4,2,flax,204);
      }
    }
    for(let i=0;i<3;i++)for(let j=-1;j<6;j++){
      const x=82+i*46,y=32+56*j+(i%2)*28;
      const path=new Path2D();
      path.moveTo(x,y-22);path.lineTo(x+17,y);path.lineTo(x,y+22);path.lineTo(x-17,y);path.closePath();
      sew(path,"#667a50a8",1.3,94);
      sew(path,"#d9d697ba",1.6,166,[2,2]);
      lozenge(x,y,5,9,"#758e58",149);
      lozenge(x,y,2.7,5,"#d1cd8c",178);
    }
  }

  // Tapestry diamonds with hooked corners and a stepped indigo centre.
  function rust() {
    bar(0,78,256,100,"#cc6845",118);
    for(const y of [77,179]){
      const d=y<128?-1:1;
      bar(0,y-6,256,12,bark,130);
      bar(0,y-1,256,2,flax,178);
      bar(0,y+d*9,256,1.5,"#99422e",124);
      bar(0,y+d*15,256,1.5,"#efab6f",164);
      for(let x=0;x<=256;x+=8) {
        lozenge(x,y+3.8*d,2,1.7,straw,188);
        threadLine([[x,y+d*10],[x+4,y+d*14],[x+8,y+d*10]],"#82392e",1.4,158);
      }
    }
    for(let x=0;x<=256;x+=64){
      for(const [r,col,h] of [[33,bark,125],[31,flax,185],[26,bark,144],[21,straw,170],[17,ink,158],[11,"#4a6861",171],[7,flax,196],[3,bark,151]]){
        lozenge(x,128,r,r*1.08,col,h);
      }
      for(const d of [-1,1]){
        for(const k of [-1,1]){
          const hook=[[4,36],[14,26],[14,32],[20,32],[20,27]].map(([a,b])=>[x+d*a,128+k*b]);
          threadLine(hook,bark,4.5,122);
          threadLine(hook,straw,1.8,184);
        }
        const cy=128+d*25;
        lozenge(x+32,cy,5,11,flax,173);
        lozenge(x+32,cy,10,5,flax,173);
        lozenge(x+32,cy,4,4,bark,146);
        lozenge(x+32,cy,2,2,straw,190);
      }
    }
    for(let x=0;x<256;x+=17)for(let i=0;i<3;i++){
      for(const y of [22+i*14,234-i*14]){
        const dx=x+(i%2)*8;
        threadLine([[dx-3,y+2],[dx,y-2],[dx+3,y+2]],"#ffd19159",1.4,143);
      }
    }
  }

  const covers=[oats,tide,olive,rust];
  for(const [tile,base] of ["#e9d9bd","#87a4ae",moss,"#dc7951"].entries()){
    for(const ctx of [dye,pile]){
      ctx.save();ctx.translate(tile%2*panel,Math.floor(tile/2)*panel);ctx.scale(2,2);
      ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip();
    }
    bar(0,0,256,256,base,112);
    covers[tile]();
    // The UV inset starts four design units from each edge.
    for(const [inset,width,colour,height,dash] of [
      [6,4,["#a08157","#436475",pine,bark][tile],148,[]],
      [6,1.5,["#f7dfb6","#b7cbcb","#b1be83","#efa876"][tile],214,[]],
      [9,1,"#41241c7a",71,[]],[12,1.3,"#fff1cdda",175,[2.5,2.5]]]){
      const rim=new Path2D(); rim.rect(inset,inset,256-inset*2,256-inset*2);
      sew(rim,colour,width,height,dash);
    }
    for(let i=0;i<256;i+=2){
      bar(0,i,256,.75,"#48250c1e");
      bar(i,0,.8,256,"#fff5dc19");
    }
    for(let i=0;i<2400;i++){
      const x=sample()*256,y=sample()*256;
      bar(x,y,1+sample()*5,.75,i%2?"#ffebcb3f":"#361c1329");
    }
    dye.restore();pile.restore();
  }
  function texture(ctx) {
    const map = new THREE.CanvasTexture(ctx.canvas);
    map.anisotropy = 8;
    return map;
  }
  const map=texture(dye);
  map.colorSpace=THREE.SRGBColorSpace;
  return {map,bumpMap:texture(pile),bumpScale:.0007};
}
