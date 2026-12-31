const line=(x,y,w,h,c='#176c66')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="2"/>`
const word=(x,y,v,c='#103b45',size=12)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="600">${v}</text>`
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const amber='#b67837',coral='#b45032',sea='#14625f'
export function art(id,s,r,d,t){
 const v=d.v
 let g=''
 if(id==='ae'){
  g=times(3,i=>`<g transform="translate(${i*104+14} 15)">${line(0,0,95,110,'#fcf5df')}${times(5,j=>line(4+j*18,5,16,76,s.fault&&j===2&&i===0?'#82572e':['#d5b47a','#92b5ac','#c7a795'][i]))}${word(47,99,t('區 ','Zone ')+('ABC'[i]))}</g>`)+word(165,147,t('分區示意 · 預留 ','Illustration · reserve ')+v+t(' 卷',' rolls')+' · +'+d.additional,sea)
 }else if(id==='jp'){
  const max=Math.max(150,...r.qty)
  g=r.qty.map((n,i)=>{
   const x=50+i*104,y=118-84*n/max
   return line(x-36,22,72,96,'#d9e6de')+line(x-36,y,72,118-y,['#3678a6','#c87855','#749584'][i])+line(x-36,y-r.extra[i]*84/max,72,r.extra[i]*84/max,amber)+word(x,137,n+' + '+r.extra[i])+word(x,16,[t('藍','Blue'),t('珊瑚','Coral'),t('綠','Sage')][i])
  }).join('')+word(165,157,t('金色為餘量 · 可用藍色 ','Gold = surplus · usable blue ')+r.available,sea)
 }else if(id==='uk'){
  const rows=[[t('傘','Umbrella'),!s.b&&!s.maker?7:0,45],[t('包','Bag'),!s.b&&s.maker?7:0,30],[t('合包','Pack'),r.finish-2-4*s.event,2+4*s.event],[t('加驗','Extra'),r.finish,v]]
  g=rows.map(([n,start,len],i)=>word(32,36+i*30,n)+line(68,24+i*30,206,12,'#cddfd8')+line(68+start*3.15,24+i*30,len*3.15,12,i===3?coral:i===1?amber:sea)+word(302,36+i*30,'D'+(start+len))).join('')+line(68+r.limit*3.15,12,1.6,126,coral)+word(165,156,t('紅線 · 約定出貨日 D','Red line · dispatch D')+r.limit)
 }else if(id==='de'){
  const y=86+(d.len-270)*4
  g=times(9,i=>line(27+i*17,10,17,y-9,i%2?'#d8b582':'#c39a6a'))+line(16,78,293,16,'#31847342')+line(25,y,193,2,coral)+word(267,Math.max(22,y-3),d.len+' cm',coral,15)+word(165,156,t('綠帶 · 洗後允收 268–272 cm','Accepted hem · 268–272 cm'))
 }else if(id==='us'){
  g=times(2,i=>{
    const y=30+i*62
    return word(40,y+5,i?t('合寄','Batch'):t('直寄','Direct'))+times(r.n,j=>{
      const dy=(j-(r.n-1)/2)*Math.min(10,46/r.n)
      return `<path d="M${i?154:84} ${y} L231 ${y+dy}" fill="none" stroke="${i?sea:amber}" stroke-dasharray="${i?'4 2':'none'}"/>`
    })+(i?line(83,y-2,70,4)+line(145,y-8,16,16,amber):'')+word(278,y+5,'$'+(i?d.sum:d.ref))
  })+word(165,151,d.ref<r.batch?t('合寄未計分寄已較貴','Batch costs more before dispatch'):t('分寄損平點 ','Local break-even / claim ')+'$'+((d.ref-r.batch)/r.n).toFixed(2))
 }else if(id==='sg'){
  g=line(37,21,157,123,'#b87432')+line(49,30,133,102,'#143c49')+line(50,72,130,65,'#dc9b54')+line(116-25.5/v*65,15,25.5/v*130,75,'#9fc6c6')+line(48,92,136,3,'#744427')+word(115,57,'25.5 cm')+word(249,61,t('淨寬','Opening'))+word(249,85,v+' cm',sea,20)+word(165,157,t('袋口示意 · 另核拉鍊轉角','Diagram · check zipper corners'))
 }else if(id==='au'){
  g=times((300+r.spare)/10,i=>`<circle cx="${20+i%10*14}" cy="${13+Math.floor(i/10)*14}" r="5.7" fill="${i<30?sea:i<30+d.recovery/8?'#4576a3':amber}"/>`)+word(240,44,t('裝瓶 300','Fitted 300'),sea)+word(240,77,t('餘蓋 ','Spare ')+r.spare,amber)+word(240,110,t('補償 ','Recovery ')+'$'+d.recovery,'#4576a3')+word(165,157,t('每點十個 · 藍色為補償等值','10 per dot · blue = recovery equivalent'))
 }else{
  g=word(38,18,'FX')+[0,50,100].map((k,j)=>word(114+j*82,18,k+'%',k===v?amber:sea)).join('')+d.matrix.map((row,i)=>word(38,51+i*34,[32,30.5,29.5][i])+row.map((n,j)=>line(74+j*82,30+i*34,78,30,n>=r.floor?sea:'#a95039')+word(113+j*82,50+i*34,n.toFixed(2)+'%','#fff')).join('')).join('')+word(165,151,t('欄：我方稅費占比 · 綠色達示範底線','Columns = duty share · green meets floor'))
 }
 return `<svg class="bo-art" viewBox="0 0 330 166" role="img" aria-label="${r.label} · ${r.metric}">${g}</svg>`
}