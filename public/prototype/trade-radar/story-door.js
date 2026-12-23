// Both links to the story follow the page language, which app.js keeps on <html lang>.
const door=document.getElementById('storyDoor'),card=document.getElementById('storyCard'),root=document.documentElement
const say=()=>{const zh=root.lang!=='en',name=zh?'秀琴姐的雷達':'Xiuqin’s Radar',go=zh?'看故事 →':'Read the story →'
  door.href=card.href=zh?'story/':'story/en/'
  door.setAttribute('aria-label',name+(zh?'：看故事':': read the story'))
  door.querySelector('span').textContent=card.querySelector('b').textContent=name
  card.querySelector('i').textContent=zh?'每家公司都有一套自己的雷達，只是長在老員工的腦袋裡。':'Every company has its own radar. It lives in the heads of the people who have been there longest.'
  card.querySelector('em').textContent=go}
say();new MutationObserver(say).observe(root,{attributes:true,attributeFilter:['lang']})
