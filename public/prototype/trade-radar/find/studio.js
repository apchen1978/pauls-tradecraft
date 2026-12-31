import {fieldNotes} from './field-notes.js?v=auto'
import {examples,profile} from './dna.js?v=auto'
import {reviewRows} from '../factory.js?v=auto'
import {$,esc} from '../lesson/desk.js?v=1'

const icons=[
 '<path d="M3 20h26M6 20V9h20v11M4 9l4-6h16l4 6M10 20v-6h5v6M19 14h4"/>',
 '<path d="M3 20h26M5 20V9l7 4V8l7 5V8l8 5v7M6 9V3h4v8M11 17h2m4 0h2m4 0h1"/>'
]
export function demoBar(t){
 return `<div class="dna-examples"><b>${t('試一筆交易','Try a case')}</b>${examples.map(([product,market],i)=>`<button type="button" data-dna="${i}"><small>${t(...market)} ↗</small>${t(...product)}</button>`).join('')}<button id="quick-match">${t('比較兩家工廠 →','Compare factories →')}</button></div>`
}
export function rail(t){
 return `<div class="dna-side" role="group" aria-label="${t('搜尋方向','Search direction')}">${[t('找海外買家','Find buyers'),t('找生產工廠','Find factories')].map((label,i)=>`<button type="button" data-side="${i}"><svg aria-hidden="true" viewBox="0 0 32 24">${icons[i]}</svg>${label}</button>`).join('')}</div>`
}
export function gates(t){
 return `<div class="dna-gate"><b id="criterion"></b><div class="chips" role="group" aria-labelledby="criterion">${[0,1,2].map(i=>`<button type="button" data-gate="${i}"></button>`).join('')}</div></div>`
}
export function receipt(t){
 return `<details class="dna-review"><summary>${t('貼回 AI 找到的線索','Review leads from your AI')} <span id="row-count"></span></summary>
 <div id="gd-paste" hidden role="status">${t('回來後把公開線索貼在下方。切換分頁前，可先開啟分頁暫存。','Paste public results below when you return. Enable tab recovery before leaving if needed.')} <button data-room-save>${t('儲存與續做','Save & resume')}</button></div>
 <p>${t('貼上回答最後的五欄。只留公開資料，分兩邊暫存。切換條件暫時收起舊線索。只有本案兩邊的線索會隨草稿保存。','Paste the final five columns. Use public details only. A saved draft includes rows for both sides of the current brief only.')}</p>
 <label for="leads">${t('公司 | 角色與依據 | HTTPS 網址 | 缺口與下一問 | 年-月-日','Company | Role and evidence | HTTPS URL | Gap and next question | YYYY-MM-DD')}</label>
 <textarea id="leads" maxlength="12000" autocomplete="off" rows="3"></textarea>
 <div class="dna-actions"><button id="parse">${t('整理線索','Review rows')}</button><button id="sample-lead">${t('試一行範例','Try a sample row')}</button></div>
 <div id="row-review" role="status"></div></details>`
}
export function studio(t,form,identity){
 const drafts=new Map()
 let key
 function show(raw){
   const {rows,bad,duplicates}=reviewRows(raw)
   $('#row-count').textContent=raw.trim()?t('待查 ','To check ')+rows.length:''
   $('#row-review').innerHTML=!raw.trim()?'':`<p>${t('只檢查格式，仍需開原頁查證。重複名稱略過 ','Format only. Check the page yourself. Duplicate names skipped: ')}${duplicates}</p>`+
     (bad?`<p class="dna-bad">${t('請修正第 ','Check lines ')}${raw.split('\n').flatMap((r,i)=>reviewRows(r).bad?[i+1]:[]).join(', ')}${t(' 行。每行五欄，缺資料填「待查」，網址與日期須有效。',' · Five fields per line. Use “unknown” for gaps and include a valid URL and date.')}</p>`:'')+
     rows.map(([company,role,url,gap,date])=>`<article><b>${esc(company)}</b><p>${esc(role)}</p><small>${esc(url)} · ${date}</small><p>${esc(gap)}</p></article>`).join('')
 }
 const draftKey=(maker,choice,angle)=>JSON.stringify([maker,identity(),choice,maker?0:angle])
 return {
 raw(choice,angle){return [false,true].map(side=>drafts.get(draftKey(side,choice,angle))||'')},
 restore(raw,choice,angle){
   drafts.clear()
   raw.forEach((s,i)=>drafts.set(draftKey(!!i,choice,angle),s))
 },
 leads(choice,angle){
   const read=maker=>reviewRows(drafts.get(draftKey(maker,choice,angle))||'').rows
   return {buy:read(false),sell:read(true)}
 },refresh(maker,choice,angle,zh){
   const data=profile(form,maker,choice,angle,zh)
   const sample=examples.findIndex(([p,m])=>p.includes(form.product)&&m.includes(form.market))
   document.querySelectorAll('[data-dna]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sample)))
   $('#field-note').hidden=sample<0
   $('#field-note p').textContent=sample<0?'':t(...fieldNotes[sample][+maker])
   key=draftKey(maker,choice,angle)
   const raw=drafts.get(key)||''
   $('#leads').value=raw
   show(raw)
   $('#criterion').textContent=data.field
   document.querySelectorAll('[data-gate]').forEach((b,i)=>{
     b.textContent=i?data.options[i-1]:t('待確認','Not sure')
     b.setAttribute('aria-pressed',String(choice===i))
   })
   document.querySelectorAll('[data-side]').forEach((b,i)=>b.setAttribute('aria-pressed',String(+maker===i)))
   $('.angle').hidden=maker
   $('#strategy').textContent=maker?t('工廠查證','FACTORY CHECK'):t('買家查證','BUYER CHECK')
   $('#query').textContent=data.query
   $('#row-role').textContent=maker?t('工廠','Factories'):t('買家','Buyers')
   $('#run').textContent=maker?t('開始查工廠','Search for factories'):t('開始查買家','Search for buyers')
   return data
 },input(){if($('#leads').value)drafts.set(key,$('#leads').value);else drafts.delete(key);$('#row-review').replaceChildren();$('#row-count').textContent=''},
 review(sample,maker,ask){
   const e=$('#leads')
   if(sample){
     const label=maker?t('示範乙廠','Sample Mill'):t('示範甲商行','Sample Trading')
     const role=maker?t('官網介紹生產線，廠址待核','Production line shown, site unclear'):t('有類似商品，採購權待核','Related goods listed, authority unknown')
     const row=[label,role,'https://sample.example/',ask.replaceAll('|',' '),new Date().toISOString().slice(0,10)].join(' | ')
     if(!e.value.includes(row))e.value=[e.value.trim(),row].filter(Boolean).join('\n')
   }
   drafts.set(key,e.value);show(e.value)
   if(!e.value.trim())e.focus()
 }}
}