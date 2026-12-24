// The six corners as one shape. Solid dot: they told you. Hollow dot: a guess. A dash at the rim: nobody has asked.
import { DIMS } from './score.js?v=1'
const R=108,C=[190,160],at=(i,v)=>{const a=-Math.PI/2+i*Math.PI/3;return [C[0]+Math.cos(a)*R*v/5,C[1]+Math.sin(a)*R*v/5]}
const path=l=>l.map(p=>p.map(n=>n.toFixed(1)).join()).join(' ')
export const values=score=>DIMS.map(d=>score[d.id]?.v??0)
export const shape=v=>path(v.map((x,i)=>at(i,x)))
export function hexSvg(score,zh,{small=false,name=''}={}){
  const t=(a,b)=>zh?a:b,v=values(score),words=DIMS.map(d=>`${d.name[zh?0:1]} ${score[d.id]?score[d.id].v+'/5':t('還沒問','not asked')}`).join(t('、',', '))
  return `<svg class="hex ${small?'small':''}" viewBox="${small?'62 34 256 252':'-42 0 464 320'}" role="img" aria-label="${name?name+t('：',': '):''}${words}">
  ${[1,2,3,4,5].map(k=>`<polygon class="grid ${k===5?'rim':''}" points="${shape(Array(6).fill(k))}"/>`).join('')}${DIMS.map((d,i)=>{const [x,y]=at(i,5);return `<line class="grid" x1="${C[0]}" y1="${C[1]}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`}).join('')}
  <polygon class="body" points="${shape(v)}"/>
  ${DIMS.map((d,i)=>{const s=score[d.id],[x,y]=at(i,s?s.v:5);return s?`<circle class="dot ${s.by}" data-dot="${d.id}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${small?6:7}"/>`:`<text class="none" x="${x.toFixed(1)}" y="${(y+6).toFixed(1)}">?</text>`}).join('')}
  ${small?'':DIMS.map((d,i)=>{const [x,y]=at(i,i%3?6.05:5.95),a=i===0||i===3?'middle':i<3?'start':'end';return `<text class="tag" text-anchor="${a}" x="${(i%3?x+(i<3?-8:8):x).toFixed(1)}" y="${(y+(i===3?12:i===0?-2:5)).toFixed(1)}">${d.name[zh?0:1]}</text>`}).join('')}</svg>`
}
// Lets the shape grow from the old values to the new ones, so the eye sees which corner changed.
export function grow(svg,from,to){
  const body=svg?.querySelector('.body');if(!body||matchMedia('(prefers-reduced-motion: reduce)').matches||from.every((x,i)=>x===to[i])) return
  const start=performance.now();body.setAttribute('points',shape(from))
  const step=now=>{const k=Math.min(1,(now-start)/650),e=1-(1-k)**3;if(!body.isConnected) return;body.setAttribute('points',shape(from.map((x,i)=>x+(to[i]-x)*e)));if(k<1) requestAnimationFrame(step)}
  requestAnimationFrame(step)
}
