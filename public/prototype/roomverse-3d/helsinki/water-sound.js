// The harbour behind the glass: slow water, a few small laps against the quay
// and, now and then, a ferry horn far away. All made here, nothing to
// download. It only ever lies under the record player's music.

// A seeded sequence, so a test render is the same every time.
function sequence(seed) {
  return () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
// level, how much the glass lets through (Hz), and how lively the quay is.
const MOODS=[
  {level:1,glass:1900,lap:1},
  {level:.92,glass:1500,lap:.85},
  {level:.75,glass:950,lap:.6},
  // The occasional clear aurora night keeps the same quiet harbour as snow night.
  {level:.75,glass:950,lap:.6}
];

// Builds the sound in any audio context, live or offline.
export function harbourGraph(ctx,output,mood=1,seed=505) {
  const random=sequence(seed), rate=ctx.sampleRate;
  const buffer=ctx.createBuffer(1,rate*7,rate), data=buffer.getChannelData(0);
  let low=0;
  for(let i=0;i<data.length;i++) { low=low*.985+(random()*2-1)*.06; data[i]=low; }
  // Cross the end into the start, or the loop ticks every seven seconds.
  const seam=Math.floor(rate*.4);
  for(let i=0;i<seam;i++) { const f=i/seam, j=data.length-seam+i; data[j]=data[j]*Math.sqrt(1-f)+data[i]*Math.sqrt(f); }
  const noise=()=>{ const s=ctx.createBufferSource(); s.buffer=buffer; s.loop=true; s.loopStart=.4; return s; };
  const gain=v=>{ const g=ctx.createGain(); g.gain.value=v; return g; };
  const filter=(type,f,q=.5)=>{ const b=ctx.createBiquadFilter(); b.type=type; b.frequency.value=f; b.Q.value=q; return b; };

  const glass=filter("lowpass",MOODS[mood].glass), bed=gain(MOODS[mood].level);
  glass.connect(bed).connect(output);
  // Two layers of water on slow swells that never line up.
  const swells=[];
  for(const [f,depth,speed,offset] of [[210,.10,.071,0],[520,.16,.113,2.6]]) {
    const source=noise(), band=filter("bandpass",f,.6), body=gain(depth), swell=ctx.createOscillator(), sway=gain(depth*.8);
    swell.frequency.value=speed;
    swell.connect(sway).connect(body.gain);
    source.connect(band).connect(body).connect(glass);
    source.start(0,offset); swell.start(0);
    swells.push(source,swell);
  }
  let lively=MOODS[mood].lap;
  // One lap: a soft wash that rises and runs back, then a few round drips.
  function lap(at) {
    const source=noise(), band=filter("bandpass",620+random()*520,.9), hit=gain(0), long=.7+random()*.9, peak=(.5+random()*.55)*lively;
    hit.gain.setValueAtTime(0,at);
    hit.gain.linearRampToValueAtTime(peak,at+long*.28);
    hit.gain.linearRampToValueAtTime(peak*.35,at+long*.5);
    hit.gain.linearRampToValueAtTime(peak*.55,at+long*.64);
    hit.gain.linearRampToValueAtTime(0,at+long);
    band.frequency.setValueAtTime(band.frequency.value,at);
    band.frequency.linearRampToValueAtTime(band.frequency.value*.6,at+long);
    // Its own speed, or it would hum against the same noise in the swell.
    source.playbackRate.value=1.15+random()*.5;
    source.connect(band).connect(hit).connect(glass);
    source.start(at,random()*5); source.stop(at+long+.05);
    for(let i=0,when=at+long*.35;i<2+random()*4;i++,when+=.05+random()*.22) {
      const drop=ctx.createOscillator(), ring=gain(0), f=380+random()*520, size=(.011+random()*.02)*lively;
      drop.frequency.setValueAtTime(f,when); drop.frequency.exponentialRampToValueAtTime(f*1.55,when+.07);
      ring.gain.setValueAtTime(0,when); ring.gain.linearRampToValueAtTime(size,when+.008); ring.gain.linearRampToValueAtTime(0,when+.085);
      drop.connect(ring).connect(glass); drop.start(when); drop.stop(when+.1);
    }
  }
  // Low pipes, softened by distance, with a late reflection off the far quay.
  function horn(at,long=2.6) {
    const far=filter("lowpass",620), breath=gain(0), echo=ctx.createDelay(1), back=gain(.38);
    echo.delayTime.value=.62;
    breath.gain.setValueAtTime(0,at);
    breath.gain.linearRampToValueAtTime(.06,at+.5);
    breath.gain.setValueAtTime(.06,at+long-.6);
    breath.gain.linearRampToValueAtTime(0,at+long);
    for(const [f,share] of [[116.5,1],[174.8,.6],[233.4,.34]]) {
      const pipe=ctx.createOscillator(), part=gain(share);
      pipe.type="triangle"; pipe.frequency.setValueAtTime(f*.985,at);
      pipe.frequency.linearRampToValueAtTime(f,at+.55);
      pipe.connect(part).connect(far);
      pipe.start(at); pipe.stop(at+long+.05);
    }
    far.connect(breath); breath.connect(bed); breath.connect(echo).connect(back).connect(bed);
  }
  let nextLap=1.2, nextHorn=22+random()*10;
  return {
    // Lays out what happens until a given moment of the context's clock.
    plan(until,now=0) {
      nextLap=Math.max(nextLap,now+.05); nextHorn=Math.max(nextHorn,now+4);
      for(;nextLap<until;nextLap+=1.4+random()*3.2) lap(nextLap);
      for(;nextHorn<until;nextHorn+=75+random()*70) horn(nextHorn,2.2+random()*.9);
    },
    change(next,at) {
      const m=MOODS[next];
      lively=m.lap;
      glass.frequency.setTargetAtTime(m.glass,at,.8); bed.gain.setTargetAtTime(m.level,at,.8);
    },
    stop() { for(const s of swells) s.stop(); }
  };
}

// The live sound. wake() must run inside a tap or a key press.
export const VOLUME=.42;
// Prayer has a wider dynamic range than the other recordings; leave its quiet phrases room to breathe.
export const PRAYER_HARBOUR_GAIN=.65;
export function createHarbourSound() {
  const Context=window.AudioContext||window.webkitAudioContext;
  let ctx, master, meter, graph, timer, rest, on=false, mood=1, musicGain=1;
  function wake() {
    if(!Context) return;
    if(!ctx) {
      try { ctx=new Context({latencyHint:"playback"}); } catch { return; }
      master=ctx.createGain(); master.gain.value=0;
      meter=ctx.createAnalyser(); meter.fftSize=2048;
      master.connect(meter).connect(ctx.destination);
      graph=harbourGraph(ctx,master,mood,Math.floor(Math.random()*1e9));
    }
    ctx.resume?.().catch?.(()=>{});
  }
  const fade=(to,time)=>{
    const g=master.gain, now=ctx.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value,now); g.linearRampToValueAtTime(to,now+time);
  };
  const ahead=()=>graph.plan(ctx.currentTime+6,ctx.currentTime);
  return {
    wake,
    set(next, gain=1) {
      const changed=gain!==musicGain; musicGain=gain;
      if(next && !ctx) return;
      if(next===on) { if(on && changed) fade(VOLUME*musicGain,1.2); return; }
      on=next;
      clearTimeout(rest); clearInterval(timer);
      if(on) { wake(); fade(VOLUME*musicGain,3); ahead(); timer=setInterval(ahead,2000); }
      else { fade(0,.9); rest=setTimeout(()=>ctx.suspend(),1100); }
    },
    playing:()=>on,
    change(next) { mood=next; if(ctx) graph.change(next,ctx.currentTime); },
    info() {
      let level=0;
      if(meter) { const a=new Float32Array(meter.fftSize); meter.getFloatTimeDomainData(a); level=Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length); }
      return {on,context:ctx?.state??"none",level,musicGain};
    }
  };
}
