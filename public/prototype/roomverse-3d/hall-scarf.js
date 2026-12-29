// Woven dusk on the entrance scarf. Each end has its own section of the
// landscape, read from the hem upwards, even though the fabric turns over the hook.
export function weaveDusk(knit) {
  const cloth = document.createElement("canvas");
  const w = cloth.width = 256, h = cloth.height = 2048;
  const ctx = cloth.getContext("2d");
  const wine = "#752032", red = "#c43739", ember = "#e3724a", bronze = "#d69259", silk = "#ffd698";
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of [[0,wine],[.12,"#d04339"],[.27,red],[.51,"#ac2135"],[.76,red],[.89,"#d84836"],[1,wine]]) {
    grad.addColorStop(at, color);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  function band(y, size, color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, y, w, size);
  }
  for (const end of [0, 1]) {
    ctx.save();
    if (end) { ctx.translate(w, h); ctx.rotate(Math.PI); }
    // Broken horizontal picks give the ridges the stepping of a woven border.
    const ridge = (color, points, edge) => {
      for (let x = 0; x < w; x += 2) {
        const u = x / w * (points.length - 1), i = Math.floor(u);
        const y = 2 * Math.round((points[i] + (u-i) * (points[i+1]-points[i])) / 2);
        ctx.fillStyle = color;
        ctx.fillRect(x, 0, 2, y);
        if (edge) { ctx.fillStyle = edge; ctx.fillRect(x, y - 2, 2, 3); }
      }
    };
    if (end) {
      ctx.fillStyle = silk;
      ctx.beginPath();
      ctx.ellipse(162, 188, 23, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let j = 0; j < 5; j++) {
        ctx.fillStyle = "#da6343";
        ctx.fillRect(138, 171 + j*3, 48, 1);
      }
    } else {
      // The nearer wing catches the last light on the shorter tail.
      for (const [x,y,size] of [[112,213,.86],[130,244,.53],[180,193,.62]]) {
        ctx.save();
        ctx.translate(x,y); ctx.scale(size,size);
        ctx.fillStyle = silk;
        ctx.beginPath();
        ctx.moveTo(-36,10);
        ctx.quadraticCurveTo(-14,13,1,0);
        ctx.quadraticCurveTo(15,16,35,13);
        ctx.quadraticCurveTo(14,10,0,-9);
        ctx.quadraticCurveTo(-14,5,-36,10);
        ctx.fill();
        ctx.restore();
      }
    }
    ridge(ember, end ? [184,168,142,150,135,134,146,140,162,180] : [150,164,139,144,135,165,151,167,202,178]);
    ridge("#b43237", end ? [126,141,120,96,103,115,142,148,164,143] : [121,115,128,115,127,149,146,130,145,142], bronze);
    ridge(wine, end ? [148,128,117,112,97,78,85,96,109,98] : [95,99,87,104,122,138,132,114,120,117]);
    ridge("#51192d", end ? [98,105,85,80,89,93,115,110,123] : [98,88,81,92,80,84,105,102,114], "#ed9659");
    band(0, 66, wine);
    for (const [y,size,c] of [[4,4,bronze],[16,7,red],[29,2,silk],[47,5,bronze],[56,2,silk],[67,3,red]]) band(y,size,c);
    for (let x=6; x<w; x+=16) {
      ctx.fillStyle=bronze;
      ctx.fillRect(x,36,7,3);
    }
    ctx.restore();
  }
  for (const side of [0,w]) {
    const dir = side ? -1 : 1;
    for (const [x,size,c] of [[0,13,wine],[4,3,bronze],[15,2,"#ee8863"],[21,1,wine]]) {
      ctx.fillStyle = c;
      ctx.fillRect(dir*x+side, 0, dir*size, h);
    }
  }
  // Alternate the direction of the fine twill. The neutral yarn below also
  // carries the small variations in fibre brightness used on the sofa scarf.
  const tile = document.createElement("canvas");
  tile.width=32; tile.height=16;
  const twill=tile.getContext("2d");
  for (let x=0; x<32; x++) {
    const y=Math.min(x,31-x);
    twill.fillStyle="rgba(255,186,127,.17)";
    twill.fillRect(x,y,1,2);
    twill.fillStyle="rgba(55,10,29,.15)";
    twill.fillRect(x,(y+3)%16,1,2);
  }
  ctx.fillStyle=ctx.createPattern(tile,"repeat");
  ctx.fillRect(0,0,w,h);
  ctx.globalCompositeOperation="multiply";
  for (let y=0; y<h; y+=256) ctx.drawImage(knit.map.image,0,y);
  knit.map.image=cloth;
  knit.map.repeat.set(1,1);
  knit.map.wrapT=knit.map.wrapS;
  knit.bumpMap.repeat.set(1,8);
}
