// The radar on the answer card. It draws the order the list already has: the closer to the middle, the sooner to ask.
// It owns no scores and searches nothing. It plays once, then moves only when the order changes.
const TAU=Math.PI*2, TILT=.43, BANDS=[.5,.76,1]
// Places round the table, given out in first-seen order. The first two sit on the side of the answer.
const SEATS=[-24,27,152,-146,-70,74,101,-110,-170,-48,54,-168].map(d=>d*Math.PI/180)
const INK={A:['#c9f2df','#7fd0ae'],B:['#fbe9c4','#dcbf86'],C:['#c3d3cd','#8aa59c'],'?':['#0000','#0000'],lead:['#ffe9b8','#d8a245']}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), part=(t,a,b)=>clamp((t-a)/(b-a))
const out=x=>1-(1-x)**3, land=x=>x<=0?0:x>=1?1:1+2.1*(x-1)**3+1.1*(x-1)**2
// Companies go to their places one after another, the first to ask last. gap: the time between two of them.
const INTRO={rings:[0,650],sweep:[450,2250],from:2300,gap:165,hop:640}, SHIFT={wave:[0,800],from:160,gap:115,hop:680}
const timed=(plan,turns)=>{const last=plan.from+Math.max(0,turns-1)*plan.gap+plan.hop;return {...plan,lead:[last-140,last+560],end:last+900}}
let plan=INTRO

let box,canvas,ctx,say,again,host,open=()=>{}
let W=0,H=0,aside=false,zh=true,photo=null
let dots=new Map(),lead=null,fell=null,key='',mode=null,start=0,frame=0,played=false,hover=null,shownFor=null,focus=.5,fresh=false

const words=()=>({
  start:zh?'從你的貨和供貨條件開始':'Your goods, your terms',
  sweep:zh?`把 ${live().length} 家示範公司都看一遍`:`Check ${live().length} sample companies`,
  move:zh?'合條件的，靠近中間':'Good fits move in',
  shift:zh?'條件變了，重新排一次':'New terms, new order',
  rest:zh?'越靠近中間，越該先找':'Closer in, ask sooner'
})
// The names on show now, as boxes in CSS pixels, for the tests.
let shownNames=[]
export const names=()=>shownNames
const live=()=>[...dots.values()].filter(d=>!d.gone)

function build(){
  box=document.createElement('div');box.className='dial'
  canvas=document.createElement('canvas');canvas.setAttribute('role','img')
  say=document.createElement('p');say.setAttribute('aria-hidden','true')
  again=document.createElement('button');again.type='button'
  box.append(canvas,say,again)
  ctx=canvas.getContext('2d')
  again.onclick=()=>mode?finish():play('intro')
  canvas.onpointermove=e=>{const d=mode?null:hit(e);canvas.style.cursor=d?'pointer':'';if(d?.id!==hover){hover=d?.id??null;draw()}}
  canvas.onpointerleave=()=>{if(hover){hover=null;draw()}}
  canvas.onclick=e=>{if(mode) return finish();const d=hit(e);if(d) open(d.id)}
  new ResizeObserver(size).observe(canvas)
}
function size(){
  const r=canvas.getBoundingClientRect(), k=Math.min(2,devicePixelRatio||1)
  if(!r.width) return
  W=r.width;H=r.height
  // Beside the answer the gold line leads to it; above it, on a phone, there is nothing to lead to.
  aside=W<host.clientWidth*.7
  if(canvas.width!==Math.round(W*k)||canvas.height!==Math.round(H*k)){canvas.width=Math.round(W*k);canvas.height=Math.round(H*k)}
  ctx.setTransform(k,0,0,k,0,0)
  draw()
}

const empty=()=>{cancelAnimationFrame(frame);mode=null;dots.clear();lead=fell=hover=null;key=''}
// state: {market, zh, rows:[{id,name,mark,tier,gap}] in list order or null to keep them, lead:id|null, product, img, open(id)}; null takes the radar away.
export function renderDial(where,state){
  if(!state){empty();shownFor=null;box?.remove();where.classList.remove('has-dial');return}
  if(!box) build()
  // Another product, another nine companies: everyone gets a new seat.
  if(shownFor!==state.market){empty();shownFor=state.market}
  host=where;zh=state.zh;open=state.open
  if(photo!==state.img){photo=state.img;focus=state.focus??.5;if(photo&&!photo.complete) photo.addEventListener('load',()=>draw(),{once:true})}
  host.classList.add('has-dial')
  // The answer card rewrites itself; the radar goes back in without starting again.
  if(box.parentNode!==host) host.prepend(box)
  if(state.rows){
    const next=JSON.stringify([state.lead,state.rows.map(r=>[r.id,r.tier,r.gap])])
    if(next!==key){
      const first=!key;key=next;fresh=first
      const was=lead;lead=state.lead
      fell=was&&was!==lead?was:null
      place(state.rows)
      if(first&&!played) play('intro')
      else play('shift')
    }
  }
  canvas.setAttribute('aria-label',(zh?`雷達圖：${state.product}在中間，${live().length} 家示範公司排在周圍，越靠近中間越該先找。`:`Radar: ${state.product} in the middle, ${live().length} sample companies around it. The closer, the sooner to ask.`)
    +(lead?(zh?`最靠近的是 ${dots.get(lead)?.name}。`:` Closest: ${dots.get(lead)?.name}.`):''))
  label()
  if(!mode) draw()
}
function place(rows){
  const seen=new Set(rows.map(r=>r.id)), at={A:0,B:0,C:0,'?':0}, many={A:0,B:0,C:0,'?':0}
  for(const r of rows) many[r.tier]++
  for(const d of dots.values()){d.from=d.r;d.old=d.look;if(!seen.has(d.id)) d.gone=true}
  for(const [i,r] of rows.entries()){
    const d=dots.get(r.id)??{id:r.id,seat:SEATS[dots.size%SEATS.length],from:.93,r:.93,old:null,turn:0}
    const n=at[r.tier]++, step=many[r.tier]>1?n/(many[r.tier]-1):.5
    const [a,b]={A:[.4,.47],B:[.6,.72],C:[.86,.95],'?':[.97,.97]}[r.tier]
    Object.assign(d,{n:i,name:r.name,mark:r.mark,tier:r.tier,gap:r.gap,gone:false,to:r.id===lead? .36:a+(b-a)*step,look:r.id===lead?'lead':r.tier})
    // Whoever is first steps round to the side of the answer, if not there already, and goes back afterwards.
    d.aTo=d.look==='lead'&&Math.abs(d.seat)>.7?-.09:d.seat
    d.a??=d.seat;d.aFrom=d.a
    dots.set(r.id,d)
  }
}
function play(kind){
  if(calm.matches||document.hidden||!host?.isConnected){mode=null;settle();return}
  if(kind==='intro'){played=true;for(const d of dots.values()){d.from=.93;d.a=d.aFrom=d.aTo}}
  mode=kind;start=0;hover=null;box.dataset.state='playing'
  // Those who stay put take no turn. On a change the old first steps out before anyone else moves.
  const going=[...dots.values()].filter(d=>d.gone||d.old===null||Math.abs(d.to-d.from)>.02||d.id===lead)
  const order=d=>d.id===lead?1e3:d.id===fell||d.gone?-1:100-d.n
  going.sort((a,b)=>order(a)-order(b)).forEach((d,i)=>{d.turn=i})
  plan=timed(kind==='intro'?INTRO:SHIFT,going.length)
  cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);label()
}
function tick(now){
  start||=now
  const t=now-start
  if(t>=plan.end) return finish()
  draw(t)
  const w=words(), line=mode==='shift'?(fresh?w.move:w.shift):t<INTRO.sweep[0]+150?w.start:t<plan.from?w.sweep:t<plan.lead[0]?w.move:w.rest
  if(say.textContent!==line) say.textContent=line
  frame=requestAnimationFrame(tick)
}
function finish(){cancelAnimationFrame(frame);mode=null;settle()}
function settle(){
  for(const [id,d] of dots) if(d.gone) dots.delete(id);else{d.r=d.from=d.to;d.a=d.aFrom=d.aTo;d.old=d.look}
  if(box) box.dataset.state='rest'
  label();draw()
}
function label(){
  if(!box) return
  const text=mode?(zh?'跳過':'Skip'):(zh?'再看一次':'Replay')
  again.textContent=text
  again.hidden=calm.matches
  if(!mode) say.textContent=words().rest
}

const geo=()=>{const small=W<390, rx=Math.min(W/2-(small?14:22),(H/2-(small?11:17))/TILT);return {cx:W/2,cy:H/2+(small?7:9),rx,size:small?9.5:11}}
const spot=(d,r=d.r,a=d.a)=>{const g=geo();return {x:g.cx+Math.cos(a)*r*g.rx,y:g.cy+Math.sin(a)*r*g.rx*TILT}}
const goal=d=>spot(d,d.to??d.r,d.aTo??d.a)
// Where each company stands, in CSS pixels from the canvas corner.
export const spots=()=>live().map(d=>{const p=spot(d);return {id:d.id,x:p.x,y:p.y-geo().size*.9,r:d.r}})
function hit(e){
  const r=canvas.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top
  const near=spots().map(s=>({...s,far:Math.hypot(s.x-x,s.y-y)})).sort((a,b)=>a.far-b.far)[0]
  return near&&near.far<(e.pointerType==='mouse'?15:22)?dots.get(near.id):null
}

const ring=(g,r,dy=0)=>{ctx.beginPath();ctx.ellipse(g.cx,g.cy+dy,r*g.rx,r*g.rx*TILT,0,0,TAU)}
function draw(t=null){
  if(!ctx||!W) return
  if(mode) t??=0
  const g=geo(), intro=mode==='intro', moving=mode&&t!==null
  const grow=intro&&moving?out(part(t,...plan.rings)):1, gold=moving?out(part(t,...plan.lead)):1
  ctx.clearRect(0,0,W,H)
  table(g,grow)
  if(intro&&moving) sweep(g,part(t,...plan.sweep))
  if(mode==='shift'&&moving){
    const k=part(t,...plan.wave)
    if(k<1){ring(g,.1+out(k)*.98);ctx.strokeStyle=`rgba(240,205,140,${.6*(1-k)})`;ctx.lineWidth=2;ctx.stroke()}
  }
  const items=[]
  for(const d of dots.values()){
    let x=1,k=1,show=1,pop=0
    if(moving){
      {const go=plan.from+d.turn*plan.gap;x=part(t,go,go+plan.hop);k=land(x)}
      if(intro){const seen=plan.sweep[0]+(plan.sweep[1]-plan.sweep[0])*turn(d.a), s=part(t,seen,seen+260);show=out(s);pop=1-part(t,seen,seen+620);if(t<seen) pop=0}
      else if(d.old===null) show=k
      d.r=d.from+((d.gone?1.15:d.to)-d.from)*k
      d.a=d.aFrom+Math.atan2(Math.sin(d.aTo-d.aFrom),Math.cos(d.aTo-d.aFrom))*k
    }
    if(d.gone) show=1-x
    items.push({d,k:x,show,pop,p:spot(d),lift:Math.sin(x*Math.PI)*(Math.abs((d.to??0)-d.from)>.02?g.size*1.1:0)})
  }
  const top=items.find(i=>i.d.id===lead)
  if(top) glory(g,top,gold,t)
  items.push({mid:true,p:{x:g.cx,y:g.cy}})
  items.sort((a,b)=>a.p.y-b.p.y)
  for(const i of items) i.mid?product(g,grow):pin(g,i,gold)
  // Names: the first, the one that just stepped back, the one pointed at, then the runners-up where there is room.
  const named=[lead,fell,hover].filter((id,n,all)=>id&&all.indexOf(id)===n)
  // The caption and the replay button are already there, so names keep off them too.
  const taken=[say,again].filter(e=>e.offsetWidth).map(e=>({x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}))
  const next=items.filter(i=>!i.mid&&!i.d.gone&&i.d.tier!=='?'&&!named.includes(i.d.id)&&i.d.n<(W<390?2:3)).sort((a,b)=>a.d.n-b.d.n)
  for(const id of named){const i=items.find(x=>x.d?.id===id);if(i) tag(g,i,id===lead?gold:id===fell&&moving?i.k:1,taken)}
  if(lead) for(const i of next) tag(g,i,gold,taken,true)
  shownNames=taken.filter(b=>b.id)
}
// The beam starts on the far left and goes round once. How far round a seat is, 0 to 1.
const turn=a=>((a-Math.PI)%TAU+TAU)%TAU/TAU

function table(g,k){
  ctx.save();ctx.globalAlpha=k
  const s=.86+.14*k, glow=ctx.createRadialGradient(0,0,0,0,0,g.rx*1.12)
  ctx.save();ctx.translate(g.cx,g.cy);ctx.scale(1,TILT)
  glow.addColorStop(0,'rgba(96,196,168,.34)');glow.addColorStop(.55,'rgba(54,140,118,.17)');glow.addColorStop(1,'rgba(20,70,60,0)')
  ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,g.rx*1.12,0,TAU);ctx.fill();ctx.restore()
  // A lower edge gives the table a thickness.
  ring(g,s,5);ctx.strokeStyle='rgba(150,220,196,.13)';ctx.lineWidth=1;ctx.stroke()
  ring(g,s);ctx.fillStyle='rgba(9,42,38,.42)';ctx.fill()
  BANDS.forEach((b,i)=>{ring(g,b*s);ctx.fillStyle=['rgba(130,220,190,.10)','rgba(130,220,190,.045)','rgba(130,220,190,.02)'][i];ctx.fill();ctx.strokeStyle=`rgba(176,232,212,${[.4,.24,.42][i]})`;ctx.lineWidth=i===2?1.2:.9;ctx.stroke()})
  ctx.lineWidth=1
  for(let i=0;i<72;i++){const a=i*TAU/72,l=i%6?.022:.05;ctx.strokeStyle=`rgba(190,236,219,${i%6?.24:.5})`;ctx.beginPath()
    for(const [m,r] of [['moveTo',s],['lineTo',s-l]]) ctx[m](g.cx+Math.cos(a)*r*g.rx,g.cy+Math.sin(a)*r*g.rx*TILT)
    ctx.stroke()}
  ctx.strokeStyle='rgba(176,232,212,.1)'
  for(const a of [0,Math.PI/2]){ctx.beginPath();ctx.moveTo(g.cx-Math.cos(a)*s*g.rx,g.cy-Math.sin(a)*s*g.rx*TILT);ctx.lineTo(g.cx+Math.cos(a)*s*g.rx,g.cy+Math.sin(a)*s*g.rx*TILT);ctx.stroke()}
  ctx.font=`600 ${g.size-1}px Geist,system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(200,240,225,.62)'
  ;['A','B','C'].forEach((x,i)=>{const r=[.42,.68,.88][i],a=Math.PI;ctx.fillText(x,g.cx+Math.cos(a)*r*g.rx,g.cy+Math.sin(a)*r*g.rx*TILT)})
  ctx.restore()
}
function sweep(g,k){
  if(k<=0||k>=1||!ctx.createConicGradient) return
  const a=Math.PI+k*TAU, fade=Math.min(1,k*8,(1-k)*8)
  ctx.save();ctx.translate(g.cx,g.cy);ctx.scale(1,TILT)
  const light=ctx.createConicGradient(a-TAU*.3,0,0)
  light.addColorStop(0,'rgba(150,240,208,0)');light.addColorStop(.3,`rgba(170,248,218,${.5*fade})`);light.addColorStop(.301,'rgba(150,240,208,0)');light.addColorStop(1,'rgba(150,240,208,0)')
  ctx.fillStyle=light;ctx.beginPath();ctx.arc(0,0,g.rx,0,TAU);ctx.fill()
  ctx.strokeStyle=`rgba(226,255,243,${.95*fade})`;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*g.rx,Math.sin(a)*g.rx);ctx.stroke()
  ctx.restore()
}
// The first company to ask: light on the table, a soft beam, and a line to the answer beside it.
function glory(g,{p,k},gold,t){
  if(gold<=0||k<.6) return
  ctx.save()
  ctx.translate(p.x,p.y);ctx.scale(1,TILT)
  const pool=ctx.createRadialGradient(0,0,0,0,0,g.size*4.4);pool.addColorStop(0,`rgba(246,200,110,${.62*gold})`);pool.addColorStop(1,'rgba(246,200,110,0)')
  ctx.fillStyle=pool;ctx.beginPath();ctx.arc(0,0,g.size*4.4,0,TAU);ctx.fill()
  const wave=t===null?.55:(part(t,...plan.lead)*1.5)%1
  ctx.strokeStyle=`rgba(250,214,140,${t===null?.4:.8*(1-wave)})`;ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,g.size*(1.5+wave*2.4),0,TAU);ctx.stroke()
  ctx.restore()
  if(aside){
    // Along the table to its edge, then on to the answer.
    const x=p.x+(W-p.x)*gold, line=ctx.createLinearGradient(p.x,0,W,0)
    line.addColorStop(0,'rgba(240,198,112,.95)');line.addColorStop(1,'rgba(240,198,112,.12)')
    ctx.strokeStyle=line;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(x,p.y);ctx.stroke()
    if(gold<1){ctx.fillStyle='#fff3d2';ctx.shadowColor='#ffd98c';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x,p.y,2.6,0,TAU);ctx.fill();ctx.shadowBlur=0}
  }
}
function product(g,k){
  const r=g.size*1.72, y=g.cy-r*.62
  ctx.save();ctx.globalAlpha=k
  ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.ellipse(g.cx,g.cy+r*.42,r*.95,r*.36,0,0,TAU);ctx.fill()
  ctx.beginPath();ctx.arc(g.cx,y,r*(.7+.3*k),0,TAU);ctx.fillStyle='#123f38';ctx.fill()
  if(photo?.complete&&photo.naturalWidth){ctx.save();ctx.clip();const w=photo.naturalWidth,h=photo.naturalHeight,c=Math.min(w,h)*.86;ctx.drawImage(photo,(w-c)*focus,(h-c)/2,c,c,g.cx-r,y-r,r*2,r*2);ctx.restore()}
  ctx.strokeStyle='#e3b965';ctx.lineWidth=2;ctx.stroke()
  ctx.beginPath();ctx.arc(g.cx,y,r+2.6,0,TAU);ctx.strokeStyle='rgba(227,185,101,.3)';ctx.lineWidth=1;ctx.stroke()
  ctx.restore()
}
const pinAt=(g,{d,p,lift},big)=>({r:g.size*big*(1+.1*Math.sin(d.a)*d.r),y:p.y-g.size*.9-lift})
function pin(g,i,gold){
  const {d,p,k,show,pop}=i
  if(show<=0) return
  const first=d.id===lead, look=first?(gold>.35?'lead':d.tier):k>.5||!d.old?d.look:d.old
  const at=pinAt(g,i,(first?1+.22*gold:1)*(d.id===hover?1.12:1)*(.6+.4*show)*(1+pop*.18))
  ctx.save();ctx.globalAlpha=show
  if(mode&&k>0&&k<1&&Math.abs(d.to-d.from)>.05){
    const b=spot(d,d.from+(d.r-d.from)*Math.max(0,k*1.25-.45)), tail=ctx.createLinearGradient(b.x,b.y,p.x,p.y), c=first?'250,206,120':'190,245,222'
    tail.addColorStop(0,`rgba(${c},0)`);tail.addColorStop(1,`rgba(${c},.75)`);ctx.strokeStyle=tail;ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(p.x,p.y);ctx.stroke()
  }
  ctx.fillStyle='rgba(0,0,0,.36)';ctx.beginPath();ctx.ellipse(p.x,p.y+1,at.r*.8,at.r*.32,0,0,TAU);ctx.fill()
  if(pop>0){ring({cx:p.x,cy:p.y,rx:g.size*(1+3*(1-pop))},1);ctx.strokeStyle=`rgba(200,255,232,${pop*.8})`;ctx.lineWidth=1.3;ctx.stroke()}
  ctx.beginPath();ctx.arc(p.x,at.y,at.r,0,TAU)
  if(look==='?'){ctx.fillStyle='#14453d';ctx.fill();ctx.setLineDash([2.5,2.5]);ctx.strokeStyle='#b9d3ca';ctx.lineWidth=1.3;ctx.stroke();ctx.setLineDash([])}
  else{
    const [hi,lo]=INK[look], ball=ctx.createRadialGradient(p.x-at.r*.35,at.y-at.r*.45,at.r*.1,p.x,at.y,at.r*1.05)
    ball.addColorStop(0,hi);ball.addColorStop(1,lo);ctx.fillStyle=ball
    if(look==='lead'){ctx.shadowColor='rgba(255,205,110,.85)';ctx.shadowBlur=13*gold}
    ctx.fill();ctx.shadowBlur=0
    ctx.strokeStyle=d.gap&&k>.5?'#f0936a':'rgba(255,255,255,.55)';ctx.lineWidth=d.gap&&k>.5?1.8:.8;ctx.stroke()
  }
  ctx.fillStyle=look==='?'?'#d5e6df':'#12352f';ctx.font=`700 ${(at.r*.86).toFixed(1)}px Geist,system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(d.mark,p.x,at.y+.5)
  ctx.restore()
}
// quiet: a runner-up. It gives way rather than cover a company or another name.
function tag(g,i,show,taken,quiet=false){
  if(show<=.05||i.show<=.5) return
  const first=i.d.id===lead, at=pinAt(g,i,first?1.22:1)
  ctx.save();ctx.globalAlpha=show
  ctx.font=`650 ${g.size+.5}px Geist,system-ui,sans-serif`
  const w=ctx.measureText(i.d.name).width+14, h=g.size+8
  // Of the places round the company, take the one that hides the least of the others.
  const e=pinAt(g,{d:{...i.d,r:i.d.to??i.d.r},p:goal(i.d),lift:0},first?1.22:1), at0=goal(i.d)
  const others=[{x:g.cx,y:g.cy-g.size,r:g.size*1.7},...live().filter(d=>d!==i.d).map(d=>{const q=goal(d);return {x:q.x,y:q.y-g.size*.9,r:g.size,name:d.id===lead||d.id===fell}})]
  const places=[[e.r+5,-h/2-(first?3:0)],[e.r+5,-h-1],[e.r+5,2],[-w/2,-e.r-h-4],[-w/2,e.r+5],[-w-e.r-5,-h/2],[-w-e.r-5,-h-1],[-w-e.r-5,2],
    ...[.15,.3,.7,.85].flatMap(k=>[[-w*k,e.r+5],[-w*k,-e.r-h-4]])].map(([dx,dy],n)=>{
    const X=at0.x+dx, Y=e.y+dy, off=Math.max(0,4-X)+Math.max(0,X+w-W+4)+Math.max(0,2-Y)+Math.max(0,Y+h-H+2)
    const hides=others.reduce((sum,o)=>sum+Math.max(0,o.r+1-Math.hypot(o.x-clamp(o.x,X,X+w),o.y-clamp(o.y,Y,Y+h)))*(o.name?2:1),0)
    const meets=taken.reduce((sum,b)=>sum+Math.max(0,Math.min(X+w,b.x+b.w)-Math.max(X,b.x)+3)*Math.max(0,Math.min(Y+h,b.y+b.h)-Math.max(Y,b.y)+3),0)
    return {dx,dy,X,Y,clash:off+hides+meets,cost:off*5+hides*3+meets*2+n*.6}
  }).sort((a,b)=>a.cost-b.cost)
  const best=places[0]
  if(quiet&&best.clash>4){ctx.restore();return}
  taken.push({id:i.d.id,x:best.X,y:best.Y,w,h})
  const x=clamp(i.p.x+places[0].dx,4,W-w-4), y=clamp(at.y+places[0].dy,2,H-h-2)
  ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,h/2):ctx.rect(x,y,w,h)
  ctx.fillStyle=first?'#f3cd86':quiet?'rgba(8,40,35,.7)':'rgba(6,32,28,.88)';ctx.fill()
  if(!first&&!quiet){ctx.strokeStyle=i.d.gap?'#f0936a':'rgba(200,240,225,.5)';ctx.lineWidth=1;ctx.stroke()}
  ctx.fillStyle=first?'#2a1f0a':'#eef8f4';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i.d.name,x+w/2,y+h/2+.5)
  ctx.restore()
}

// Pointing at a row lights the same company on the radar.
export function pointAt(id){if(!box?.isConnected||mode) return;const next=dots.has(id)?id:null;if(next!==hover){hover=next;draw()}}

// Rows slide from where they were to where they are now. Call before the list is redrawn, then call the result.
export function slideRows(list){
  if(calm.matches) return ()=>{}
  const id=r=>r.querySelector('[data-open]')?.dataset.open, was=new Map([...list.querySelectorAll('.lead')].map(r=>[id(r),r.getBoundingClientRect().top-list.getBoundingClientRect().top]))
  return ()=>{
    const base=list.getBoundingClientRect().top
    for(const r of list.querySelectorAll('.lead')){
      const from=was.get(id(r)), by=from===undefined?0:from-(r.getBoundingClientRect().top-base)
      if(Math.abs(by)>2) r.animate([{transform:`translateY(${by}px)`},{transform:'none'}],{duration:760,easing:'cubic-bezier(.3,.75,.2,1)'})
    }
  }
}
