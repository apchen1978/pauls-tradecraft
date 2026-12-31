// The links to the story and to the find page follow the page language, which app.js keeps on <html lang>.
const door=document.getElementById('storyDoor'),card=document.getElementById('storyCard'),root=document.documentElement
const label=(link,person,topic,zh)=>{
  const name=link.querySelector('.story-label b')
  name.firstChild.textContent=person
  name.querySelector('.story-suffix').textContent=zh?(person==='Maya'?' 的雷達':'的雷達'):'’s Radar'
  link.querySelector('small').textContent=topic
}
const say=()=>{const zh=root.lang!=='en',name=zh?'秀琴姐的雷達':'Xiuqin’s Radar',go=zh?'看故事 →':'Read the story →'
  door.href=card.href=zh?'story/':'story/en/'
  door.setAttribute('aria-label',name+(zh?'：看故事':': read the story'))
  card.querySelector('b').textContent=name
  label(door,zh?'秀琴姐':'Xiuqin',zh?'經驗傳承':'Know-how',zh)
  card.querySelector('i').textContent=zh?'每家公司都有一套自己的雷達，只是長在老員工的腦袋裡。':'Every company has its own radar. It lives in the heads of the people who have been there longest.'
  card.querySelector('em').textContent=go
  const next=document.getElementById('storyCard2');next.href=zh?'story-xiaoqing/':'story-xiaoqing/en/'
  const door2=document.getElementById('storyDoor2'),name2=zh?'小晴的雷達':'Xiaoqing’s Radar';door2.href=next.getAttribute('href')
  door2.setAttribute('aria-label',name2+(zh?'：看故事':': read the story'))
  next.querySelector('b').textContent=name2
  label(door2,zh?'小晴':'Xiaoqing',zh?'展場判斷':'Trade shows',zh)
  next.querySelector('i').textContent=zh?'爸爸閃到腰那天，公司的雷達也躺平了。':'The day Dad threw out his back, the company’s radar went down with him.'
  next.querySelector('em').textContent=go
  const third=document.getElementById('storyCard3'),door3=document.getElementById('storyDoor3')
  const zhe=zh?'阿哲的雷達':'Zhe’s Radar'
  door3.href=third.href=zh?'story-zhe/':'story-zhe/en/'
  door3.setAttribute('aria-label',zhe+(zh?'：看故事':': read the story'))
  third.querySelector('b').textContent=zhe
  label(door3,zh?'阿哲':'Zhe',zh?'客戶開發':'Buyer research',zh)
  third.querySelector('i').textContent=zh?'修了八年行李箱。做外銷第一天，他先翻保固頁。':'Eight years fixing suitcases. His first lead in export sales came from a warranty page.'
  third.querySelector('em').textContent=go
  const fourth=document.getElementById('storyCard4'),door4=document.getElementById('storyDoor4'),maya=zh?'Maya 的雷達':'Maya’s Radar'
  door4.href=fourth.href=zh?'story-maya/':'story-maya/en/'
  door4.setAttribute('aria-label',maya+(zh?'：看故事':': read the story'))
  fourth.querySelector('b').textContent=maya
  label(door4,'Maya',zh?'採購決策':'Purchasing',zh)
  fourth.querySelector('i').textContent=zh?'三份報價，最便宜的那一份，她最後沒有簽字。':'Three quotations. The cheapest one remained unsigned.'
  fourth.querySelector('em').textContent=go
  document.querySelector('.story-strip').setAttribute('aria-label',zh?'四個人的雷達':'Four people, four radars')
  const find=document.getElementById('findCard')
  find.querySelector('b').textContent=zh?'你的產品，誰會買？誰能做？':'Who buys it? Who makes it?'
  find.querySelector('i').textContent=zh?'用同一份產品規格查買家與工廠。可複製給自己的 AI，免金鑰。':'Use one brief to research buyers and factories with your own AI. No key needed.'
  find.querySelector('em').textContent=zh?'換成我的產品 →':'Use my own product →'}
say();new MutationObserver(say).observe(root,{attributes:true,attributeFilter:['lang']})
