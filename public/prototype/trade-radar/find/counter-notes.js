// Reusable negotiation lessons have no room ID or financial payload.
const key='trade-radar.playbook.counter.v1'
function read(){
 const rows=JSON.parse(localStorage.getItem(key)??'[]')
 if(!Array.isArray(rows)||!rows.every(v=>typeof v==='string'&&v.length<=360))throw Error()
 return rows
}
export function saveLesson(line,t){
 try{
   const rows=read()
   if(!line.trim()||line.length>360)return t('請先填入準則，最多 360 字。','Write a rule, up to 360 characters.')
   if(rows.includes(line.trim()))return t('已經存過這一條。','Already saved.')
   if(rows.length>=30)return t('已滿 30 條，請先整理。','30 notes saved. Remove one first.')
   localStorage.setItem(key,JSON.stringify([line.trim(),...rows]))
   return t('已另存到 My Trade Playbook。','Saved in My Trade Playbook.')
 }catch{return t('無法保存，請先複製文字。','Storage unavailable. Copy the text instead.')}
}
export function showLessons(host,t){
 try{
   const rows=read()
   host.replaceChildren()
   if(!rows.length)return
   const h=document.createElement('h3')
   h.textContent=t('還價準則','Counteroffer lessons')+' · '+rows.length
   host.append(h)
   rows.forEach((line,i)=>{
     const p=document.createElement('p'),btn=document.createElement('button')
     p.textContent=line;btn.textContent=t('刪除','Delete')
     btn.onclick=()=>{
       if(!confirm(t('刪除這一條？','Delete this lesson?')))return
       try{
         const next=read()
         if(next[i]===line){next.splice(i,1);localStorage.setItem(key,JSON.stringify(next))}
         showLessons(host,t)
       }catch{btn.textContent=t('刪除失敗','Unavailable')}
     }
     host.append(p,btn)
   })
 }catch{host.textContent=t('還價筆記無法讀取。','Counteroffer notes unavailable.')}
}