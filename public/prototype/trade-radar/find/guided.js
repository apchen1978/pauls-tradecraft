const icons=[
 'M4 11h16v10H4zM2 11l2-7h16l2 7M9 21v-6h6v6M4 7h16',
 'M3 21V9l6 4V9l6 4V4h4l2 17H3ZM7 17h1m4 0h1m4 0h1',
 'M5 3h14v18H5zM9 7h6M9 11h2m4 0h.1M9 15h2m4 0h.1',
 'M4 4h6l2 2 2-2h6v15h-6l-2 2-2-2H4ZM12 6v15M7 9h2m6 0h2M7 13h2m6 0h2'
]
export function starts(t){
 const items=[
  ['buy',t('我有產品','I have a product'),t('找海外買家','Find buyers')],
  ['make',t('我有買家需求','I have a request'),t('找生產工廠','Find factories')],
  ['quote',t('我有詢價或報價','I have a quote'),t('試算這筆訂單','Check my order')],
  ['tour',t('我想先看示範','Show me how'),t('走完一筆生意','Walk through a deal')]
 ]
 return `<section class="gd-start" aria-labelledby="gd-title">
  <div><h2 id="gd-title">${t('你手上有什麼？','What do you have today?')}</h2><small>${t('帶你走一次','THE GUIDED DEAL')}</small></div>
  <div class="gd-routes">${items.map(([key,name,action],i)=>`<button data-start="${key}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg><span>${name}<b>${action}</b></span><i aria-hidden="true">↗</i></button>`).join('')}</div></section>`
}

// An isolated walk-through. No lead data, workspace saves or outbound calls on entry.
export async function walkthrough(zh){
 const [{finalDecision},{bookFor,combine,moved}]=await Promise.all([
   import('../../before-sailing/final-decision.js?v=auto'),import('./counter-model.js?v=auto')])
 const packet={ticket:{kind:'custom',qty:500,proof:'unknown',lane:'A',label:zh?'防水自行車馬鞍袋':'Waterproof panniers',spec:'20 L',offer:'20 L'},
   market:zh?'荷蘭':'Netherlands',terms:{moq:600,unit:1372,extra:40000,make:22,transit:10,days:38,price:1980}}
 const values={quote:19,cash:2000,deposit:30,supplier:30,credit:0,collection:30,apr:5}
 const book=bookFor(packet,values),rows=book.rows,c=rows[0].terms
 const ask={...c,moq:500,unit:1450}
 const e={...ask,moq:550,setup:15000,make:27},g={...c,deposit:5000,collection:25}
 rows.push({type:'ask',side:'factory',parent:0,terms:ask},
  {type:'reply',side:'factory',parent:1,terms:e,move:'trade',source:'guided'},
  {type:'ask',side:'buyer',parent:0,terms:{...c,deposit:6000}},
  {type:'reply',side:'buyer',parent:3,terms:g,move:'trade',source:'guided'},
  {type:'both',parent:2,partner:4,terms:combine(e,g)})
 rows.push(moved(rows[5],5,'cut',150))
 book.right=5
 finalDecision({packet,values,book,zh,tour:true,back:()=>{},defaults:{base:33,rate:31,cut:2,target:20000,floating:0,sample:true}})
}