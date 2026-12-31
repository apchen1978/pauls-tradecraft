// One deal, three pages: who first, what to do now, can we take it. The same strip closes each page, so a visitor always
// knows where they are and what the next page answers. It follows the page language and, on the radar, the chosen product.
const box=document.getElementById('dealPath'),root=document.documentElement,at=box.dataset.at
const CASE={ae:'ae-wallpaper',de:'de-curtain',us:'us-carryon',sg:'sg-backpack',jp:'jp-pet-bowl',uk:'uk-umbrella',au:'au-flask','tools-us':'us-tools'}
const STEPS=[
  ['radar',['TradeRadar','TradeRadar'],['先找誰？','Who comes first?'],['改一項供貨條件，看名單怎麼變。','Change one supply term and watch the list move.'],l=>'/prototype/trade-radar/?lang='+l],
  ['deal',['這筆生意','This deal'],['先做哪一件？','What comes first?'],['想一位手上的客戶，回答六題。','Think of one client and answer six questions.'],l=>'/prototype/trade-radar/deal/?lang='+l],
  ['station',['貿易雷達站','TradeRadar Station'],['這筆能不能接？','Can we take it?'],['看第一批剩多少、幾天到，還差哪些答案。','See what the first lot leaves, how long it takes and what is still open.'],l=>'/prototype/trade-station/?lang='+l+(CASE[box.dataset.market]?'&case='+CASE[box.dataset.market]:'')]
]
// Who does what on this page. The station says it in every stop, so it is not repeated there.
const ROLES={
  radar:[['照你的條件排順序，算出幾家符合。','Puts the list in order by your terms and counts who fits.'],['換成你的產品時，幫你找公開資料，附上來源。','Looks up public facts for your own product, with sources.'],['查證公司，決定聯絡誰、報什麼價。','You check each company, then decide whom to contact and what to quote.']],
  deal:[['照寫好的規則，指出現在先做哪一件。','Follows written rules to point at the one thing to do now.'],['你把整張卡貼給它，它幫你想下一句怎麼問。','Paste in your card and it helps you word the next question.'],['去問客戶，決定要不要往下談。','You ask the client, then decide whether to go on.']]
}
const WHO=[['程式','The program'],['AI','AI'],['你','You']]
function draw(){
  const i=root.lang==='en'?1:0,l=i?'en':'zh',roles=ROLES[at]
  const html=(roles?`<h2>${['誰做什麼','Who does what'][i]}</h2><dl>${roles.map((r,k)=>`<div><dt>${WHO[k][i]}</dt><dd>${r[i]}</dd></div>`).join('')}</dl>`:'')
    +`<h2>${(at==='radar'?['做完這頁，還可以打開','After this page, you can also open']:['一筆生意，三個問題','One deal, three questions'])[i]}</h2><ol>${STEPS.map(([id,name,ask,what,to],k)=>{
      if(at==='radar'&&id===at)return ''
      const inside=`<small>${at==='radar'?'':`${k+1} · `}${name[i]}</small><b>${ask[i]}</b><span>${what[i]}</span>`
      return id===at?`<li><div aria-current="page">${inside}<em>${['你在這裡','You are here'][i]}</em></div></li>`:`<li><a href="${to(l)}">${inside}<em>${['打開','Open'][i]} →</em></a></li>`}).join('')}</ol>`
  if(box.dataset.html!==html){box.dataset.html=html;box.innerHTML=html}
}
draw()
new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['lang']})
new MutationObserver(draw).observe(box,{attributes:true,attributeFilter:['data-market']})
