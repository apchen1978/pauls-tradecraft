import {esc} from '../lesson/desk.js?v=1'
import {readNumber} from './match-model.js?v=auto'

// Only explicit USD amounts and labelled whole units/days. Always require review.
const rules=[
 ['qty','承購量','Units',/(?:^|[^\d.,\-–~])(\d{1,6})\s*(?:件|個|組|套|只|pcs\b|pieces\b|units\b|pairs\b|sets\b)/gi],
 ['price','買方單價上限','Buyer cap',/(?:target price|price cap|target|budget per unit|目標(?:單價|價)|上限|預算單價)\s*(?:is|of|[:：])?\s*(?:USD|US\$|美元)\s*(\d+(?:\.\d{1,2})?)(?![\d.,]\d)/gi],
 ['days','最晚到貨天數','Due in days',/(?:deliver(?:y|ed)?(?: required)?(?: within| in| by day)?|到貨期限|要求到貨)\s*[:：]?\s*(\d+)\s*(?:days?\b|天)/gi],
 ['moq','最低量','MOQ',/(?:MOQ|minimum(?: order)?(?: quantity)?|起訂量|最低量)\s*(?:is|of|[:：])?\s*(\d+)(?![\d.,]\d)/gi],
 ['unit','工廠單價','Unit cost',/(?:unit price|unit cost|price per unit|單價|廠價)\s*(?:is|of|[:：])?\s*(?:USD|US\$|美元)\s*(\d+(?:\.\d{1,2})?)(?![\d.,]\d)/gi],
 ['extra','整批另付','Lot extras',/(?:lot extras|total extras|整批另付|另費合計)\s*(?:is|[:：])?\s*(?:USD|US\$|美元)\s*(\d+(?:\.\d{1,2})?)(?![\d.,]\d)/gi],
 ['make','備貨天數','Production days',/(?:production(?: time)?|manufacturing|備貨|生產)\s*(?:takes|[:：])?\s*(\d+)\s*(?:days?\b|天)/gi],
 ['transit','運輸天數','Transit days',/(?:transit(?: time)?|運輸|航程)\s*(?:takes|[:：])?\s*(\d+)\s*(?:days?\b|天)/gi]
]
export function candidates(text,buyer){
 if(/(?:\d\s*(?:–|-|~|to|至)\s*\d|not\s+\d|並非|不是)/i.test(text))return []
 return (buyer?rules.slice(0,3):rules.slice(3)).flatMap(([k,zh,en,re])=>{
   let found=[...text.matchAll(re)]
   if(k==='qty'&&!found.length){
     found=[...text.matchAll(/\b(?:looking for|require|need|would like to order)\s+(\d{1,6})\s+(?!litres?\b|liters?\b|units?\s+of\s+currency|kg\b|g\b|cm\b|ml\b|l\b|days?\b|dollars?\b|mm\b|m\b|usd\b)[a-z][a-z-]*(?:\s+[a-z-]+){0,4}/gi)]
   }
   if(found.length!==1)return []
   const v=found[0][1]
   if(readNumber(v,['unit','extra','price'].includes(k),['extra','make','transit'].includes(k))===null)return []
   return [{k,zh,en,value:v,quote:found[0][0].trim()}]
 })
}
export function readLetter(t,apply){
 const d=document.createElement('dialog')
 d.className='r63 letter63'
 d.setAttribute('aria-labelledby','letter-title')
 document.body.append(d)
 const get=s=>d.querySelector(s)
 const kind=()=>+get('select').value
 const example=()=>kind()<0?'We are looking for 500 waterproof bicycle panniers. Our target price is USD 20 per unit, with delivery required within 35 days.':'MOQ: 600 pcs. Unit price: USD 14.00. Total extras: USD 400. Production: 22 days. Transit: 10 days.'
 d.innerHTML='<small>MY DEAL ROOM　/　USD</small><h2 id="letter-title">'+t('從來信整理條件','Read a trade email')+'</h2>'+
 '<p>'+t('本機辨識明列的數字，不送出或保存原信。請移除個資、核對單位與交期起算日。','Local pattern matching only. Original email is never stored or sent. Remove personal details. Verify units and timing.')+'</p>'+
 '<select aria-label="'+t('填入位置','Destination')+'"><option value="-1">'+t('買方詢價信','Buyer enquiry')+'</option><option value="0">'+t('工廠 A 報價','Quote A')+'</option><option value="1">'+t('工廠 B 報價','Quote B')+'</option></select>'+
 '<textarea autocomplete="off" rows="5" maxlength="5000" aria-label="'+t('原文','Email')+'"></textarea><button id="mail-example">'+t('試一封範例','Example')+'</button> <button id="mail-read">'+t('辨識欄位','Extract')+'</button><div id="mail-review"></div><button id="mail-close">'+t('取消','Cancel')+'</button>'
 const input=get('textarea'),review=get('#mail-review')
 const clear=()=>review.replaceChildren()
 get('select').onchange=()=>{input.value='';clear()}
 input.oninput=clear
 get('#mail-example').onclick=()=>{input.value=example();clear()}
 get('#mail-read').onclick=()=>{
   const rows=candidates(input.value,kind()<0)
   if(!rows.length){review.textContent=t('找不到明確的單一數值。請參考範例的寫法，或回表格手填。','No unambiguous fields. Try the example format or enter terms manually.');return}
   review.innerHTML='<p>'+t('請逐項核對。只套用勾選欄位並重開核對，原 C 與財務試算會失效。','Select only checked values. Changes invalidate C and finance and require fresh checks.')+'</p>'+rows.map(r=>'<label><input type="checkbox" value="'+r.k+'"> '+t(r.zh,r.en)+' · '+esc(r.quote)+'</label>').join('')+'<button id="mail-apply" class="r63-primary" disabled>'+t('確認填入','Apply selection')+'</button> '
   review.onchange=()=>get('#mail-apply').disabled=!get('input:checked')
   get('#mail-apply').onclick=()=>{
     const data=rows.filter(r=>get('input[value="'+r.k+'"]').checked)
     if(!data.length)return
     apply(kind(),data);d.close()
   }
 }
 get('#mail-close').onclick=()=>d.close()
 d.onclose=()=>d.remove()
 d.showModal()
}