import {usd} from './industry-model.js?v=auto'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
export function comparison(mode,r,t){
 const {A,B,d}=r
 const panel=(o,i)=>{
  const k=i?'b':'a',color=i?'#138073':'#b77b31'
  let art,caption
  if(mode==='pack'){
    const rows=Math.min(5,Math.ceil(d[i?'y':'x']/6))
    const n=Math.min(30,d[i?'y':'x'])
    art=`<path d="M30 14H179L196 5H47Z M179 14L196 5V81L179 94Z" fill="#d3b780"/><rect x="30" y="14" width="149" height="80" fill="none" stroke="#8f7448" stroke-width="2"/>
      ${repeat(n,j=>`<rect x="${37+23*(j%6)}" y="${19+Math.floor(j/6)*70/rows}" width="20" height="${70/rows-3}" rx="3" fill="${color}"/>`)}`
    caption=d[i?'y':'x']+t(' 件／箱 · ',' per carton · ')+o.volume+t(' 箱',' cartons')
  }else if(mode==='assembly'){
    const h=72*d[i?'y':'x']/Math.max(d.x,d.y)
    art=`<path d="M44 94v-${h}h110v${h}Z" fill="${color}"/><path d="M154 94v-${h}l27 -14v${h}Z" fill="#294955"/><path d="M44 ${94-h}l27 -14h110l-27 14Z" fill="#d7bc86"/><path d="M26 94h166" stroke="#bec9c4"/>`
    caption=d[i?'y':'x']+t(' L／件 · ',' L each · ')+(o.volume/1000).toLocaleString('en-US')+' m³'
  }else if(mode==='batch'){
    const count=Math.min(6,d.x),max=Math.max(A.units,B.units)
    art=repeat(count,j=>`<rect x="${20+j*186/count}" y="${94-80*o.units/max}" width="${160/count}" height="${80*o.units/max}" rx="3" fill="#dcac98"/><rect x="${20+j*186/count}" y="${94-80*d.qty/max}" width="${160/count}" height="${80*d.qty/max}" fill="${color}"/>`)
    caption=d.x+' × '+(o.units/d.x)+t(' · 餘 ',' · surplus ')+(o.units-d.qty)
  }else{
    const span=Math.max(A.total,B.total)
    art=`<rect x="10" y="32" width="${200*o.base/span}" height="35" fill="${color}"/><rect x="${10+200*o.base/span}" y="32" width="${200*o.outside/span}" height="35" fill="#cd9a84"/>`
    caption=t('備貨 ','Lot ')+o.units+t(' 件',' units')
  }
  return `<section><small>${t('工廠 ','Factory ')}${k.toUpperCase()}</small><strong>${usd(o.total)}</strong>
   <svg viewBox="0 0 220 102" aria-hidden="true">${art}</svg>
   <b>${caption}</b><p>${t('貨款 ','Goods ')}${usd(o.base)}<br>${t('另費 ','Extras ')}${usd(o.outside)}<br>${t('預計到貨 ','Arrival ')}D${o.arrival}</p></section>`
 }
 return `<div class="ii-pair">${panel(A,0)}${panel(B,1)}</div><p>${({
 pack:t('示意每箱件數（最多顯示 30 件）。以實報運費計，不按箱數推估。','Illustration capped at 30 units. Freight comes from inputs, not carton count.'),
 assembly:t('體積只作比較。B 的另費已含每張組裝費 × 承購量。','Volume for comparison only. B includes assembly on ordered units.'),
 batch:t('每款等分。淡色為超出訂單的庫存，最多圖示六款。未計轉售。','Even mix. Pale segments are surplus. Up to six variants illustrated. No resale.'),
 cost:t('主色為貨款，淡色為整批另費。','Main colour = goods. Pale = lot extras.')
 })[mode]}</p>`
}

// Annotated diagrams are explanatory, with no inferred dimensions or certification.
export function plate(i,t){
 const cup=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M35 4Q70 -7 61 15Q58 24 36 25" fill="none" stroke="#ecdcc3" stroke-width="6"/><path d="M-39 0 Q-36 28 -23 34 H23 Q36 28 39 0Z" fill="url(#ii-silver)"/><ellipse rx="39" ry="7" fill="#658d8d" stroke="#fff0d9" stroke-width="3"/><path d="M-25 31H25" stroke="#c18b43" stroke-width="2"/></g>`
 const seat=`<g transform="translate(155 69)" stroke-linecap="round" stroke-linejoin="round">
 <path d="M-51 0l-8-51 62-6 9 50" fill="#385765" stroke="#98b6b5" stroke-width="2"/>
 ${repeat(6,j=>`<path d="M-48 ${-12-6*j}l44-4" stroke="#739998"/>`)}
 <path d="M-57 -1l67-7 37 13-66 12Z" fill="#dfb477"/><path d="M-57 -1l38 18 66-12v7l-66 12-38-18Z" fill="#946434"/>
 <path d="M-7 23v29M-7 52l-38 9m38-9 38 10M-7 52l-4 16M-7 52l26-9" stroke="url(#ii-silver)" stroke-width="5"/>
 ${[[-45,64],[31,65],[-11,70],[19,46]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#071b29" stroke="#dfc391"/>`).join('')}
 <path d="M-39 3v-22l21 4M24 6v-23l-23-4" fill="none" stroke="#d9dfd3" stroke-width="4"/></g>`
 const jars=['#a95f43','#628d86','#bd9251'].map((color,j)=>`<g transform="translate(${77+j*79} ${j===1?63:47})"><rect width="62" height="65" fill="${color}" rx="8"/><ellipse cx="31" rx="31" ry="8" fill="#f5e6c1" stroke="#fff" stroke-width="2"/><path d="M31 0v-9" stroke="#764f35" stroke-width="2"/><rect x="13" y="22" width="36" height="28" fill="#f0e6d4"/><text x="31" y="40" text-anchor="middle" fill="#143649" font-size="13">0${j+1}</text><path d="M7 8v44" stroke="#ffffff55" stroke-width="3"/></g>`).join('')
 const tip=[t('把手與隔板會吃掉多少空間？','How much space do dividers take?'),t('拆裝省下的運費，夠付到府組裝嗎？','Does freight saved cover installation?'),t('三種香型，各自要開幾次料？','What is the minimum per scent?')][i]
 return `<figure class="ii-plate"><svg viewBox="0 0 378 165" role="img" aria-label="${tip}"><defs><linearGradient id="ii-silver"><stop stop-color="#9eaaa2"/><stop offset=".33" stop-color="#fff4da"/><stop offset=".75" stop-color="#e9dac2"/><stop offset="1" stop-color="#b5ada2"/></linearGradient></defs>
 <g stroke="#a4d4cb22" fill="none">${repeat(17,k=>`<path d="M${k*24} 0v165"/>`)}${repeat(8,k=>`<path d="M0 ${k*24}h378"/>`)}</g>
 <ellipse cx="175" cy="138" rx="116" ry="10" fill="#06192866"/>
 ${[cup(135,97)+cup(135,73)+cup(135,49)+cup(255,96),seat,jars][i]}
 <g fill="none" stroke="#edcc8c" stroke-width="1.5"><path d="M42 32h14M49 32v102m-7 0h14M321 32h14m-7 0v102m-7 0h14" stroke-dasharray="4 3"/></g>
 </svg><figcaption>${tip}</figcaption></figure>`
}