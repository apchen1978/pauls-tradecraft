// The links to the story and to the find page follow the page language, which app.js keeps on <html lang>.
const door=document.getElementById('storyDoor'),card=document.getElementById('storyCard'),root=document.documentElement
const say=()=>{const zh=root.lang!=='en',name=zh?'秀琴姐的雷達':'Xiuqin’s Radar',go=zh?'看故事 →':'Read the story →'
  door.href=card.href=zh?'story/':'story/en/'
  door.setAttribute('aria-label',name+(zh?'：看故事':': read the story'))
  door.querySelector('span').textContent=card.querySelector('b').textContent=name
  card.querySelector('i').textContent=zh?'每家公司都有一套自己的雷達，只是長在老員工的腦袋裡。':'Every company has its own radar. It lives in the heads of the people who have been there longest.'
  card.querySelector('em').textContent=go
  const next=document.getElementById('storyCard2');next.href=zh?'story-xiaoqing/':'story-xiaoqing/en/'
  const door2=document.getElementById('storyDoor2'),name2=zh?'小晴的雷達':'Xiaoqing’s Radar';door2.href=next.getAttribute('href')
  door2.setAttribute('aria-label',name2+(zh?'：看故事':': read the story'))
  door2.querySelector('span').textContent=next.querySelector('b').textContent=name2
  next.querySelector('i').textContent=zh?'爸爸閃到腰那天，公司的雷達也躺平了。':'The day Dad threw out his back, the company’s radar went down with him.'
  next.querySelector('em').textContent=go
  const third=document.getElementById('storyCard3'),door3=document.getElementById('storyDoor3')
  const zhe=zh?'阿哲的雷達':'Zhe’s Radar'
  door3.href=third.href=zh?'story-zhe/':'story-zhe/en/'
  door3.setAttribute('aria-label',zhe+(zh?'：看故事':': read the story'))
  door3.querySelector('span').textContent=third.querySelector('b').textContent=zhe
  third.querySelector('i').textContent=zh?'修了八年行李箱。做外銷第一天，他先翻保固頁。':'Eight years fixing suitcases. His first lead in export sales came from a warranty page.'
  third.querySelector('em').textContent=go
  const find=document.getElementById('findCard');find.href='find/?lang='+(zh?'zh':'en')
  find.querySelector('b').textContent=zh?'換一個詞，就能找你的客戶':'Change one word, find your buyers'
  find.querySelector('i').textContent=zh?'把產品換成你的，複製，貼給你平常用的 AI。不用金鑰。':'Put in your product, copy it, and paste it into the AI you already use. No key needed.'
  find.querySelector('em').textContent=zh?'換成我的產品 →':'Use my own product →'}
say();new MutationObserver(say).observe(root,{attributes:true,attributeFilter:['lang']})
