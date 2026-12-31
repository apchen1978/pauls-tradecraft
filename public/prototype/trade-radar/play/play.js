import {QUESTIONS} from '../next-answer.js?v=auto'
import {openCard} from '../opportunity.js?v=auto'
import {readStory,rememberStory,clearStories} from './progress.js?v=auto'
import {img,instructions} from './art.js?v=auto'
import {mountWheel,stopWheel,mark,reduce,speaking,tick,toggleSound,sound} from './motion.js?v=auto'
import {compareLuggage,luggageRoutes} from '../luggage-routes.js?v=auto'
import {luggageBuyerReaction} from '../luggage-buyer.js?v=auto'
import {luggageConversation} from '../luggage-dialogue.js?v=auto'
import {compareCurtain} from '../curtain-routes.js?v=auto'
import {curtainBuyerReaction} from '../curtain-buyer.js?v=auto'
import {curtainConversation} from '../curtain-dialogue.js?v=auto'
import {umbrellaConversation} from '../umbrella-dialogue.js?v=auto'

const $=id=>document.getElementById(id)

let zh=new URLSearchParams(location.search).get('lang')!=='en',scene=0,decision='',fitGuess='',parts='with',picks=[],point='',warn=false
const root='../'
const L=(cn,en)=>zh?cn:en, pair=arr=>arr[zh?1:0]
const buttons=(items,attr)=>'<div class="choices">'+items.map(([id,txt],i)=>'<button class="choice" data-'+attr+'="'+id+'"><b>'+'ABC'[i]+'</b><span>'+txt+'</span><i>→</i></button>').join('')+'</div>'
const btn=(key,txt)=>'<button class="primary" data-act="'+key+'">'+txt+' <span>→</span></button>'
const ret=(key,txt)=>'<button class="link" data-act="'+key+'">'+txt+'</button>'
const head=(a,b)=>'<div class="kicker">'+a+'</div><h1 tabindex="-1">'+b+'</h1>'
const pagePhoto=(key,alt,bubble,extra='')=>'<div class="art '+key+'"><img class="still" src="'+img[key]+'" alt="'+alt+'"><p id="bubble" class="balloon speak">'+bubble+'</p>'+extra+'</div>'
const options=()=>[['with',L('跟貨一起出','With shipment')],['request',L('壞了再寄','On request')],['none',L('沒有備品','No spares')]]
const current=()=>options().find(t=>t[0]===parts)[1]
const offer=()=>({size:true,test:true,spares:parts})
const rows=()=>compareLuggage(offer())
const rehearsal=()=>luggageConversation(luggageBuyerReaction(offer()),picks)
function mast(){
 document.documentElement.lang=L('zh-Hant','en')
 document.title=L('阿哲的第一天','Zhe’s first day')+' · TradeRadar'
 $('radarHome').href=root+'?lang='+L('zh','en')
 $('sub').textContent=L('海外商機雷達','Export desk')
 $('title').textContent=L('阿哲的第一天','Zhe’s first day')
 $('series').textContent=L('美國篇   /   一顆輪子的生意','USA   /   A wheel and a lead')
 $('demo').textContent=L('合成示範 · 成效未驗證 · 不對外傳送','Synthetic demo · Outcomes unverified · Nothing sent')
 $('original').href=root+'story-zhe/'+L('','en/')
 $('original').textContent=L('讀原作 ↗','Read the story ↗')
 $('desk').textContent=L('美國行李箱工作台 ↗','US luggage desk ↗')
 if(chapter)updateDeskLink()
 $('lang').textContent=L('EN','中文')
 $('restart').lastElementChild.textContent=L('重玩','Restart')
 $('restart').setAttribute('aria-label',L('從頭重玩','Restart'))
 $('confirmTitle').textContent=L('回到阿哲的第一天？','Back to the beginning?')
 $('confirmBody').textContent=L('這一輪的選擇和對話會清空。','This will clear the choices and dialogue in this round.')
 $('ok').textContent=L('從頭重玩','Restart')
 $('cancel').textContent=L('繼續玩','Keep playing')
 soundLabel()
 if(chapter!=='zhe')return
 const active=[0,0,1,2,3,4][scene]
 $('nav').setAttribute('aria-label',L('進度','Progress'))
 progress(L(['翻保固','看照片','找買家','練對話','帶走'],['Fine print','Photo','Radar','Rehearse','Notes']),active,[0,2,3,4,5])
}
function soundLabel(){
 $('sound').setAttribute('aria-pressed',String(sound))
 $('sound').setAttribute('aria-label',L('音效','Sound effects'))
 $('sound').lastElementChild.textContent=sound?L('音效開','Sound on'):L('音效關','Sound off')
}
function firstPage(){
 const toy='<button id="spinner" aria-label="'+L('點一下或拖動輪子','Tap or drag to roll the wheel')+'"><span class="board"></span><span class="tap">↔ '+L('撥一下輪子','Roll the wheel')+'</span><span id="shade"></span><canvas id="wheel" aria-hidden="true"></canvas></button>'
 return pagePhoto('hero',L('阿哲舉起壞掉的行李箱輪子。','Zhe holds up a broken wheel.'),L('只壞一顆輪子，<br>要寄回整只箱子？','One broken wheel.<br>Mail the whole case back?'),toy)+
 '<section>'+head(L('維修部 → 外銷部　／　美國','Repair shop → Export desk · USA'),L('<u>這家美國品牌，</u><br>還要追嗎？','Should we keep<br><u>this US brand?</u>'))+
 '<p class="lead">'+L('修了八年行李箱，阿哲今天調去做外銷。同事都在找採購名單，他卻翻起了人家的保固頁。','After eight years fixing suitcases, Zhe starts in export sales. His colleagues look for buyers. He opens a warranty page.')+'</p>'+
 '<div class="slip"><small>WARRANTY　/　'+L('保固節錄','Service terms')+'</small><strong>'+L('可寄送備用輪','Spare wheels can be mailed')+'</strong><span class="dogear"></span></div>'+
 buttons([['drop',L('先劃掉，他們有備品了','Cross them off. They have spares.')],['read',L('慢著，往下多看一行','Wait. Read one more line.')]],'choice')+'</section>'
}
function finePrint(){
 return pagePhoto('clue',L('阿哲和同事一起翻保固頁。','Zhe and a colleague review a warranty.'),L('欸，底下還有一行。','Hey, there’s one more line.'))+
 '<section>'+head(L('01　保固頁的小字','01　Fine print'),decision==='drop'?L('差一點，就劃掉了。','Almost crossed off.'):L('還好你多看了一行。','Good catch.'))+
 '<div class="slip open '+(decision==='drop'?'strike':'')+'"><small>WARRANTY　/　'+L('保固節錄','Service terms')+'</small><strong>'+L('可寄送備用輪','Spare wheels can be mailed')+'</strong><div class="fold"><mark>'+L('僅適用於新款。','New models only.')+'</mark></div></div>'+
 '<p class="lead">'+L('新款有人管。那以前賣出去的那些箱子呢？','That covers the new models. What about the older ones?')+'</p><h2>'+L('你想先問哪一句？','What would you ask first?')+'</h2>'+
 buttons([['catalog',L('想看看我們今年的新款嗎？','Would you like our new catalogue?')],['old',L('舊款壞了，也能單寄輪子嗎？','Can you mail wheels for older models too?')]],'probe')+
 '<div id="aside" role="status">'+(warn?L('型錄可以晚點給。先問一件保固頁沒回答的事。','The catalogue can wait. What did the warranty leave out?'):'')+'</div>'+ret('start',L('← 回到第一天','← Start of the story'))+'</section>'
}
function photoPage(){
 return pagePhoto('fit',L('兩組輪座和游標卡尺。','Two wheel mounts and a caliper.'),L('「這一款，你們有辦法嗎？」','“Could you do this one?”'),(fitGuess?'':'<div class="envelope" aria-hidden="true"><div class="letter">✉　REPLY</div></div>')+'<span class="photoTag">'+L('對方回信　／　舊款輪座','REPLY　/　OLD MOUNT')+'</span>')+
 '<section>'+head(L('02　第一封回信','02　The first reply'),L('照片來了。<br><u>敢不敢說能做？</u>','A photo arrives.<br><u>Will it fit?</u>'))+
 '<p class="lead">'+L('阿哲問了舊款。隔天，對方傳來一張輪座照片。他把工廠的舊模具圖找了出來。','Zhe asked about the old model. A photo came back the next day. He dug out the factory drawings.')+'</p>'+
 '<div class="measure">'+mark()+'<span>'+L('輪座孔距　／　照片沒有比例尺','Hole spacing · no scale in the photo')+'</span></div>'+
 (fitGuess?'<div class="insight"><b>'+ (fitGuess==='yes'?L('先別答應，差一點就裝不上。','Hold on. One dimension could rule it out.'):L('沒錯，先讓照片變成尺寸。','Exactly. Turn that photo into measurements.'))+'</b><p>'+L('請對方量兩孔中心距，再核對輪座和安裝方式。開模前還要查需求量及核准人。','Ask for the distance between hole centres. Check the mount, volume and who approves tooling.')+'</p></div>'+btn('radar',L('換我找美國買家','Find US buyers')):
 buttons([['yes',L('看起來很像，先答應能做','Looks similar. Say yes.')],['measure',L('先請他量兩個孔的中心距','Ask for the hole spacing first.')]],'fit'))+
 ret('fine',L('← 再看保固','← Read the clause'))+'</section>'
}

function radarPage(){
 const circles=[1,2,3,4].map(r=>'<circle cx="180" cy="180" r="'+(r*39)+'" />').join('')
 const grid='<svg viewBox="0 0 360 360" fill="none" stroke="#9bdebc66" stroke-width="1" aria-hidden="true">'+circles+'<path d="M7 180h346M180 7v346M60 60l240 240M60 300L300 60" stroke-dasharray="3 6"/><circle cx="180" cy="180" r="168" stroke-dasharray="1 6" stroke-width="6"/></svg>'
 return '<div class="art radar"><div class="radar-title"><span>USA　/　'+L('登機箱','Carry-on')+'</span><span id="count"></span></div><div id="dial">'+grid+'<div id="sweep"></div><img class="mini" src="'+img.case+'" alt="">'+luggageRoutes.map(r=>'<button data-dot="'+r.buyer+'">'+r.company.split(' ').map(n=>n[0]).join('')+'</button>').join('')+
 '</div><div id="dotInfo" aria-live="polite"></div></div>'+
 '<section>'+head(L('03　美國市場演練','03　US market exercise'),L('備品怎麼給，<br><u>先找誰？</u>','How much can<br><u>one wheel change?</u>'))+
 '<p class="lead">'+L('換你賣登機箱到美國。假設尺寸和測試報告都齊了，備品呢？','Your turn. Assume the dimensions fit and wheel and handle tests are ready. How can you supply spares?')+'</p>'+
 '<div class="parts">'+options().map(([k,label])=>'<button data-spare="'+k+'">'+label+'</button>').join('')+'</div>'+
 '<div id="match" aria-live="polite"></div><div class="tiny">'+L('點圓點看原因。符合試算不代表願意採購。','Tap a dot for details. Fit does not establish buying intent.')+'</div>'+
 btn('talk',L('換一家，和 Ray 練兩句','Switch to a rehearsal with Ray'))+ret('photo',L('← 再看輪座','← See the mount'))+'</section>'
}
function showRadar(sweep=true){
 const list=rows(),fits=list.filter(r=>!r.gaps.length),best=fits[0]
 if(!point)point=best.buyer
 const locations=[[.33,.39],[.66,.28],[.48,.75],[.79,.53],[.24,.64],[.34,.18]]
 const outside=[[.16,.26],[.85,.24],[.9,.64],[.32,.91]]
 let bad=0
 list.forEach((r,i)=>{
   const [x,y]=r.gaps.length?outside[bad++]:locations[i]
   const d=document.querySelector('[data-dot="'+r.buyer+'"]')
   d.style.left=x*100+'%';d.style.top=y*100+'%'
   d.className=(r.gaps.length?'miss':'hit')+(i===0?' best':'')
   d.setAttribute('aria-pressed',String(point===r.buyer))
   d.setAttribute('aria-label',r.company+' · '+(r.gaps.length?L('缺備品條件','Missing spares'):L('符合試算','Fits scenario')))
 })
 $('count').innerHTML='<b>'+fits.length+'</b> / 6 '+L('家符合','fit')
 const r=list.find(c=>c.buyer===point)
 const why=r.gaps.length?(r.needs.spares==='with'?L('需要備品跟貨一起出。','Needs spares in the shipment.'):L('至少要能在損壞時補寄。','Needs replacement parts on request.')):pair(r.use)
 $('dotInfo').innerHTML='<strong>'+r.company+' · '+pair(r.title)+'</strong><br>'+why
 for(const a of document.querySelectorAll('[data-spare]'))a.setAttribute('aria-pressed',String(a.dataset.spare===parts))
 const explain={with:L('備品能隨貨，六家都可以先查。試試「沒有備品」，看看誰留下來。','All six fit. Try “No spares” to see who stays.'),request:L('少了兩家。Lake Circuit 和 Aster Reach 都要求隨貨附上備品。','Two drop out. Lake Circuit and Aster Reach require parts in the shipment.'),none:L('只剩兩家。Juniper Route 要能補寄零件，先改查一次性禮品的通路。','Two remain. Juniper Route needs replacement parts. Try the corporate gift channel first.')}
 $('match').innerHTML='<div class="between"><small>'+L('優先查證','Check first')+'</small><span>'+pair(best.title)+'</span></div><strong>'+best.company+'</strong><p>'+explain[parts]+'</p><p class="ask">'+pair(best.next)+'</p>'
 if(sweep){const el=$('sweep');el.classList.remove('spin');el.offsetWidth;el.classList.add('spin')}
}
function talkPage(){
 const d=rehearsal(),m=d.mood
 const say=d.turns.at(-1).text.map(pair).join(' ')
 const roll=d.done?L('談完了','Wrap-up'):L('第 '+(picks.length+1)+' 輪，共 2 輪','Round '+(picks.length+1)+' of 2')
 const portrait='<div class="art buyer"><img class="still" src="'+img[m]+'" alt="Ray Coleman"><div class="buyerCaption"><small>ASTER REACH　/　USA</small><h2>Ray Coleman</h2><p>'+L('模擬買家 · 可提案，最終核准權待查','Simulated buyer · Final approval unverified')+'</p></div></div>'
 const story=d.turns.slice(0,-1).map(x=>'<p><b>'+(x.who==='buyer'?'Ray':L('你','You'))+'　</b>'+x.text.map(pair).join(' ')+'</p>').join('')
 const ix=picks.length
 return portrait+'<section>'+head(L('04　獨立對話練習','04　Separate rehearsal')+'　/　'+roll,d.done?L('聽聽 Ray 怎麼說。','Ray’s final word'):L('換你接話。','Your turn.'))+
 '<p class="tiny">'+L('剛才先查 ','First lead: ')+rows()[0].company+L('。現在和另一家自有品牌的 Ray 練習。預寫對話，沒有真實詢價。','.<br>Ray works for a different brand. Scripted practice only.')+'</p>'+
 '<div class="dealTag">'+L('你的備品方案　','Your terms　')+current()+'</div>'+
 '<div class="quote" role="status"><strong>Ray</strong> '+say+'</div>'+
 (d.done?'<div class="insight"><b>'+L('你接下來要做的事','Your follow-up')+'</b><p>'+d.follow.map(pair).join(' ')+'</p></div>'+btn('finish',L('收好我的外銷筆記','Save my field notes')):buttons(Object.entries(d.options).map(([k,val])=>[k,pair(val)]),'reply'))+
 (ix?'<details class="log"><summary>'+L('回看剛才的對話','Earlier dialogue')+'</summary>'+story+'</details>':'')+
 '<div class="between">'+ret('radar',L('← 換備品條件','← Change terms'))+(ix?ret('retry',L('重新談','Retry')):'')+'</div></section>'
}
function notebook(){
 const best=rows()[0],d=rehearsal()
 return [
  [L('保固頁的線索','Warranty clue'),L('只說新款可寄輪子。舊款先要孔距和安裝尺寸，再查數量及換料核准人。','Only newer models are covered. Ask for hole spacing, mounting dimensions, volume and who approves substitutions.')],
  [L('美國登機箱 · ','US carry-on · ')+current(),L('先查 ','Start with ')+best.company+' · '+pair(best.next)],
  [L('另一場練習 · Ray 的客服難題','Separate rehearsal · Ray at Aster Reach'),d.follow.map(pair).join(' ')+L(' 另核對保固範圍、期限和郵資。',' Check coverage, warranty period and postage.')]
 ]
}
function lastPage(){
 return pagePhoto('end',L('同事把螺絲起子交回阿哲手上。','A colleague returns Zhe’s screwdriver.'),L('欸，借我一下。<br>我的工具還在你那邊。','Hey, pass that over.<br>My tools are still on your desk.'),'<div class="seal">'+L('待查證','CHECK')+'</div>')+
 '<section>'+head(L('05　你的外銷筆記','05　Your field notes'),L('一顆輪子，<br><u>三條筆記。</u>','One wheel.<br><u>A better question.</u>'))+
 '<ol class="notebook">'+notebook().map(([h,s])=>'<li><b>'+h+'</b><p>'+s+'</p></li>').join('')+'</ol>'+
 '<div class="actions">'+btn('copy',L('複製筆記','Copy notes'))+ret('restart',L('換個選擇再玩','Play again'))+'</div>'+
 '<details class="log" id="prompt"><summary>'+L('換成我的產品，用 AI 查保固頁','Research my own product with AI')+'</summary><p>'+pair(instructions)+'</p>'+ret('promptCopy',L('複製研究指令','Copy research prompt'))+'</details>'+
 '<p id="copied" role="status"></p><textarea id="manual" readonly hidden aria-label="'+L('手動複製','Copy manually')+'"></textarea>'+
 '</section>'
}

function drawZhe(n,focus=true){

 scene=n
 mast()
 const stage=$('stage')
 stage.className='stage page'+scene
 stage.innerHTML=[firstPage,finePrint,photoPage,radarPage,talkPage,lastPage][n]()
 if(scene===0)mountWheel()
 if(scene===3)showRadar()
 if(focus){
   const top=stage.getBoundingClientRect().top+scrollY
   window.scrollTo({top:innerWidth<=735?Math.max(0,top-6):0,behavior:'instant'})
   stage.querySelector('h1').focus({preventScroll:true})
 }
}
function resetZhe(){
 decision=fitGuess=point='';parts='with';picks=[];warn=false;render(0,false)
 window.scrollTo({top:0,behavior:'instant'})
 $('stage').querySelector('h1').focus({preventScroll:true})
}
$('restart').onclick=()=>{if(!chapter||!scene)reset();else $('confirm').showModal()}
$('confirm').onclose=()=>{if($('confirm').returnValue==='yes')reset()}
$('lang').onclick=()=>{zh=!zh
 const url=new URL(location.href)
 url.searchParams.set('lang',L('zh','en'))
 history.replaceState(null,'',url)
 render(scene,false)}
$('sound').onclick=async()=>{
 try{
   await toggleSound();soundLabel()
 }catch{soundLabel();$('sound').lastElementChild.textContent=L('無音效','No audio')}
}
async function copyNote(prompt){
 const data=chapter!=='zhe'?copyStory(prompt):prompt?pair(instructions):[L('TradeRadar · 阿哲的第一天','TradeRadar · Zhe’s first day'),$('demo').textContent,...notebook().map(v=>v.join('\n')),L('示範買家意願待查。練習對話不代表訂單。','Intent unverified. A rehearsal is not an order.')].join('\n\n')
 const box=$('manual'),label=$('copied');box.hidden=true
 try{
   await navigator.clipboard.writeText(data)
   label.textContent=chapter!=='zhe'?L('已複製，沒有寄出。','Copied. Nothing sent.'):prompt?L('指令已複製。換掉括號裡的範例，再貼到平常用的 AI 聊天室。','Prompt copied. Replace the brackets before using it in your AI chat.'):L('已複製到剪貼簿，沒有寄出。','Copied to clipboard. Nothing sent.')
 }catch{
   label.textContent=L('請手動複製下方文字。','Copy the text below manually.')
   box.hidden=false;box.value=data;box.focus();box.select()
 }
}
function zheClick(e){
 const b=e.target.closest('button')
 if(!b||b.id==='spinner')return
 const {choice,probe,fit,act,spare,dot,reply}=b.dataset
 tick(choice||probe?'paper':'click')
 if(choice){decision=choice;warn=false;render(1)}
 if(probe==='catalog'){
   warn=true
   $('aside').textContent=L('型錄可以晚點給。先問一件保固頁沒回答的事。','The catalogue can wait. What did the warranty leave out?')
   $('bubble').textContent=L('我們還沒問到舊款耶。','What about the older cases?')
   speaking()
   b.classList.add('tried')
 }
 if(probe==='old'){fitGuess='';render(2)}
 if(fit){fitGuess=fit;render(2)}
 if(act==='start')reset()
 if(act==='fine'){warn=false;render(1)}
 if(act==='photo'){fitGuess='';render(2)}
 if(act==='radar'){picks=[];point='';render(3)}
 if(dot){point=dot;showRadar(false)}
 if(spare){point='';parts=spare;picks=[];updateDeskLink();showRadar()}
 if(act==='talk'||act==='retry'){picks=[];render(4)}
 if(reply){picks.push(reply);render(4)}
 if(act==='finish')render(5)
 if(act==='copy'||act==='promptCopy')copyNote(act==='promptCopy')
 if(act==='restart')reset()
}

function letters(){
 const docs=[
 [L('新款型錄','New collection'),'01',L('米色還是很受歡迎。可惜，這裡找不到他上次說了什麼。','Beige still sells. But this won’t tell you what he said last time.')],
 [L('三月來信','March email'),'02',L('「米色兩片，顏色不一樣。我想先弄清楚，再排下一張訂單。」','“The two beige panels look different. I’d like to sort this out before ordering again.”')],
 [L('出貨單','Delivery slip'),'03',L('這裡能核對上次出貨的品項。至於客人收到後怎麼說，得去翻信。','You can check what shipped. What happened when it arrived? Look in the inbox.')]
 ]
 const key=game.doc
 return pagePhoto(key===1?'xcover':'deskX',L('秀琴姐和負責人翻看老客戶的紀錄。','Xiuqin and the owner review customer records.'),key===1?L('這一封，誰回了？','Who replied to this one?'):L('下個月我就退休了。<br>這一桌，換你囉。','Retiring next month.<br>This desk is yours.'))+
 '<section>'+head(L('01　接手第一天','01　Taking over'),L('德國老客戶，<br><u>怎麼沒下單？</u>','Why has our regular<br><u>gone quiet?</u>'))+
 '<p class="lead">'+L('半年沒補貨了。秀琴姐做了 28 年，桌上還是那疊紙。你想先翻哪一份？','After 28 years on the job, Xiuqin leaves you a stack of papers. Which one will tell you what to ask next?')+'</p>'+
 '<div class="files">'+docs.map(([label,no],i)=>'<button data-doc="'+i+'" aria-pressed="'+(key===i)+'"><small>'+no+'</small><span class="fileIcon f'+i+'"></span>'+label+'</button>').join('')+'</div>'+
 (key===null?'<p class="quiet">'+L('點一份文件，看看裡面藏著什麼。','Open a file to see what’s inside.')+'</p>':'<div class="paper" role="status"><b>'+docs[key][0]+(key===1?L(' · 3 月 12 日',' · March 12'):'')+'</b><p>'+docs[key][2]+'</p>'+(key===1?'<div class="mailMark"><strong class="ink">'+L('187 天未回','187 days unanswered')+'</strong><small>'+L('AI 找到舊信，誰來回覆還要人決定。','AI found the note. A person decides who replies.')+'</small></div>':'')+'</div>')+
 (game.found?btn('cloth',L('帶兩片布去問秀琴姐','Compare the swatches')):'')+'</section>'
}
function fabric(){
 const done=game.spread===100
 return pagePhoto('cloth',L('秀琴姐在窗邊拿著兩片米色布。','Xiuqin holds two beige swatches.'),done?L('差這麼一點，<br>掛在一起就看到了。','Just a shade apart.<br>Now look at them together.'):L('你把兩片拉近一點。','Pull them together.'))+
 '<section>'+head(L('02　窗邊的布樣','02　By the window'),L('都是米色，<br><u>能湊成一對嗎？</u>','Both beige.<br><u>A matching pair?</u>'))+
 '<p>'+L('工廠想用兩缸布湊足數量。拖動滑桿，把兩片試掛在同一扇窗。','The mill wants to finish the order from two dye lots. Slide the panels together at one window.')+'</p>'+
 '<div class="window"><div class="swatch leftCloth"><b>A</b></div><div class="swatch rightCloth"><b>B</b></div></div>'+
 '<div class="rail"><input id="draw" type="range" min="0" max="100" value="'+game.spread+'" aria-label="'+L('拉近布樣','Close the gap')+'"><button data-act="pull">'+(done?L('再拉開','Separate'):L('併在一起','Join panels'))+'</button></div>'+
 '<div id="compareResult" '+(done?'':'hidden')+'><div class="insight"><b>'+L('A 偏暖，B 偏灰。','A is warmer. B is greyer.')+'</b> '+L('這是色差示意。要查上次那一批，還要對單號、缸號和留樣。','An illustration only. For the actual claim, check batch numbers and retained samples.')+'</div>'+btn('rule',L('把理由留給下一個人','Leave a rule for the next person'))+'</div>'+ret('files',L('← 翻回舊信','← Back to the files'))+'</section>'
}
function moveFabric(){
 const el=document.querySelector('.window')
 if(el)el.style.setProperty('--draw',game.spread/100)
}
function leaveRule(){
 return pagePhoto('son',L('接班人拿著兩份布樣查詢紀錄。','The new owner checks the record.'),L('又差一點布。<br>她那時候怎麼說的？','Short of fabric again.<br>What did she say?'))+
 '<section>'+head(L('03　換人坐這張椅子','03　The next person'),L('幾年後，<br><u>同一題又來了。</u>','Years later,<br><u>the same question.</u>'))+
 '<p class="lead">'+L('兒子接手，工廠打電話來問能不能混缸。你留下哪張交班卡，能幫他回這通電話？','The mill calls the new owner about mixing lots. Which note will help him answer?')+'</p>'+
 buttons([['auto',L('同色號就能配，照常出。','Same colour code? Ship it.')],['never',L('兩缸絕對不能用。','Never use two dye lots.')],['verify',L('並排比色，先給客戶確認再出。','Compare side by side. Get approval before shipping.')]],'rule')+
 (game.rule?'<div class="paper" role="status">'+({auto:L('色號一樣，兩缸還是可能有色差。把兩片掛在一起再想一次。','A shared code does not guarantee a match. Think about the panels side by side.'),never:L('這樣會把客人願意接受的搭配也擋掉。誰能決定是否接受？','The customer might accept it. Who should make that call?'),verify:L('留下來的規矩：兩片並掛，微小色差也看得見。先比留樣，記下客戶確認，再安排出貨。','Rule saved. A slight difference shows when panels hang together. Compare samples and record customer approval before shipping.')})[game.rule]+'</div>':'')+
 (game.rule==='verify'?btn('market',L('把經驗帶去找新客戶','Try a new buyer')):'')+ret('cloth',L('← 再比一次','← Compare again'))+'</section>'
}
function curtainData(){
 const terms={supply:game.supply,metres:300,pieces:game.pieces,wash:game.wash}
 const list=compareCurtain(terms)
 return {list,best:list[0],matched:list.filter(a=>!a.gaps.length),re:curtainBuyerReaction(terms)}
}
function shop(){
 const {best,matched,re}=curtainData(),fabric=game.supply==='fabric'
 const ticket='<div class="ticket"><small>DE　/　'+L('新客試算','DEMO LEADS')+'</small><b>'+best.company+'</b><span>'+pair(best.title)+' · '+matched.length+L(' 家符合',' matches')+'</span><p>'+pair(best.next)+'</p></div>'
 return pagePhoto('clothRoll',L('晨光照亮德國窗簾樣品。','Curtain samples in daylight.'),'',ticket)+
 '<section>'+head(L('04　另一筆生意 · 德國','04　A separate German enquiry'),L('賣布，還是賣<br><u>做好的窗簾？</u>','Fabric or<br><u>finished curtains?</u>'))+
 '<p>'+L('把出貨單換個單位。看看六家示範企業裡，誰最值得先問。','Change the unit on the order slip. See who to check first among six sample companies.')+'</p>'+
 '<div class="parts">'+[['fabric',L('布料 · 直米','Fabric · metres')],['finished',L('成品 · 片','Panels · pieces')]].map(([k,v])=>'<button data-supply="'+k+'" aria-pressed="'+(game.supply===k)+'">'+v+'</button>').join('')+'</div>'+
 (fabric?'<div class="ledger">'+L('每色起訂 <b>300 直米</b>','Minimum <b>300 m per colour</b>')+'</div>':
 '<div class="ledger"><label>'+L('每色起訂量','Pieces per colour')+'<select id="pieces">'+[80,200,300].map(v=>'<option '+(v===game.pieces?'selected':'')+' value="'+v+'">'+v+L(' 片',' pcs')+'</option>').join('')+'</select></label><label class="check"><input type="checkbox" id="wash" '+(game.wash?'checked':'')+'>'+L('已有洗滌報告','Wash report available')+'</label></div>')+
 '<div class="insight"><b>'+best.company+'</b><p>'+pair(best.use)+'</p></div>'+
 '<p class="quiet">'+L('接下來單獨練習 Havel Day。','Next, rehearse with Havel Day. ')+(fabric?L('他們只收成品簾，試著說清楚你能做什麼。','They buy finished panels only. Explain what you can supply.'):re.gaps.length?L('他們的試單或文件條件還沒滿足。','Their order or document requirements are not met.'):L('仍要核對報告測的是布或成品。','Check whether the report covers fabric or finished panels.'))+'</p>'+
 btn('chat',L('跟柏林的 Jens 談','Talk to Jens in Berlin'))+ret('rule',L('← 交班卡','← Handover'))+'</section>'
}

function fair(){
 const blue=game.person==='bid'
 return pagePhoto(game.person==='watch'?'quiet':'blue',L('倫敦展場，小晴第一次自己顧攤。','Xiaoqing at the London trade fair.'),game.person==='watch'?L('她又把那把傘打開了。','She opened it again.'):L('一萬把！最低多少？','Ten thousand! Best price?'))+
 '<section>'+head(L('01　倫敦傘展','01　London trade fair'),L('爸爸閃到腰，<br><u>換你顧攤。</u>','Dad hurt his back.<br><u>The stand is yours.</u>'))+
 '<p class="lead">'+L('小晴差點把計算機摔了。藍西裝一開口就要一萬把，旁邊的太太卻一直低頭看傘。你先跟誰聊？','Xiaoqing nearly drops her calculator. A man in blue wants 10,000 umbrellas. A woman beside him keeps examining one. Who gets your attention?')+'</p>'+
 buttons([['bid',L('問藍西裝，這批要用在哪裡？','Ask what the 10,000 are for.')],['watch',L('看看那位太太的手在忙什麼。','Watch what the woman is doing.')]],'person')+
 (game.person?'<div class="paper" role="status"><b>'+L('昨晚爸爸的錄音筆記','Notes from Dad’s recording')+'</b><div class="wave" aria-hidden="true">'+Array.from({length:32},(_,i)=>'<i style="height:'+(5+Math.round(23*Math.abs(Math.sin(i*3.7))))+'px;animation-delay:'+(i*.026)+'s"></i>').join('')+'</div>'+ (blue?L('「先問價的，常常在比價。」用途、交期都還沒確認，先記下來，別急著報底價。','“Some people are comparing prices.” Note the enquiry. Verify use and timing before quoting.'):L('「先開傘的，才是想用它的人。」這是爸爸的經驗。她在意哪裡，還要開口問。','“Watch who opens it.” That’s Dad’s hunch. Ask what she cares about.'))+'</div>'+btn('canopy',blue?L('再看旁邊那把傘','Check the other visitor'):L('開傘，看看她在意什麼','Open the umbrella')):'')+'</section>'
}
function umbrellaSVG(){
 return '<svg id="brolly" viewBox="0 0 320 174" fill="none" aria-hidden="true"><defs><linearGradient id="blueSky" x2="0.2" y2="1"><stop stop-color="#214965"/><stop offset="1" stop-color="#081d35"/></linearGradient></defs>'+
 '<path d="M160 11V147q0 18 -13 18q-12 0 -12 -14" stroke="#603b25" stroke-width="6" stroke-linecap="round"/><path d="M159 11V135" stroke="#a8b7bb" stroke-width="3"/>'+
 '<g id="struts"></g><g id="panels"></g><circle cx="160" cy="17" r="4" fill="#c78527"/><rect id="runner" x="155" width="10" height="10" rx="2" fill="#d19851"/><g id="crest"><circle r="10" fill="#ffc76c" stroke="white" stroke-width="2"/><path d="M-6 2 L0 -5 L6 2L0 6Z" fill="#8a4835"/></g></svg>'
}
function ribs(value){
 const u=value/100,a=0.11+u*1.11,span=137*Math.sin(a),base=17+137*Math.cos(a),lift=12*u
 const pos=i=>[160+span*Math.sin(i*Math.PI/8),base+lift*Math.cos(i*Math.PI/8)]
 let canopy='',struts=''
 const runner=base+19*u-5
 for(let i=-4;i<4;i++){
   const [x,y]=pos(i),[rx,ry]=pos(i+1)
   const side=(X,Y)=>[160+(X-160)*.72,17+(Y-17)*.22]
   const edge='M'+x+' '+y+' Q'+(x+rx)/2+' '+((y+ry)/2-13*u)+' '+rx+' '+ry
   const rib='M160 17 Q'+side(x,y).join(' ')+' '+x+' '+y
   canopy+='<path d="'+rib+' '+edge.slice(edge.indexOf('Q'))+' Q'+side(rx,ry).join(' ')+' 160 17" fill="'+(i%2?'url(#blueSky)':'#163553')+'" stroke="#4b6982" stroke-width="0.9"/><path d="'+edge+'" stroke="#f6b450" stroke-width="3"/>'
   struts+='<path d="M160 '+runner+' L'+(x*.8+32)+' '+(y*.78)+'" stroke="#887452" stroke-width="1.5"/>'
 }
 $('panels').innerHTML=canopy;$('struts').innerHTML=struts;$('runner').setAttribute('y',runner)
 $('crest').setAttribute('transform','translate('+(160+span*.19)+' '+(game.logo==='edge'?base+lift-5:17+(base-17)*.56)+') scale('+u+')')
}
let canopyFrame
function animateRibs(reverse=false){
 cancelAnimationFrame(canopyFrame)
 const start=performance.now()
 function frame(time){
   if(!$('brolly'))return
   const p=reduce.matches?1:Math.min(1,Math.max(0,(time-start)/700))
   const v=1-(1-p)**3
   ribs((reverse?1-v:v)*100)
   if(p<1)canopyFrame=requestAnimationFrame(frame)
 }
 frame(start)
}
function canopy(){
 const edge=game.logo==='edge'
 return pagePhoto(game.logo?'dad':'quiet',L('查核印標位置與收傘摩擦。','Checking where the logo will rub.'),game.logo?L('收傘的時候會磨到啊！','It rubs when you fold it!'):L('這個標誌，印在哪裡好？','Where should the logo go?'))+
 '<section>'+head(L('02　倫敦連線台灣','02　London calls Taiwan'),L('她看的是傘骨。<br><u>你試試收傘。</u>','She checks the ribs.<br><u>Try folding it.</u>'))+
 '<p>'+L('太太反覆開合，還問起印標。選位置，再按傘面開合，看看金色標記落在哪裡。','She asks about printing. Pick a spot and tap the canopy to fold and reopen it.')+'</p>'+
 '<button id="fold" data-act="fold" aria-pressed="'+!!game.closed+'">'+umbrellaSVG()+'<small>'+ (game.closed?L('點一下開傘','Tap to open'):L('點一下收傘','Tap to fold'))+'</small></button>'+
 '<div class="parts">'+[['edge',L('印在傘邊','At the edge')],['inside',L('往內移一點','Further in')]].map(([k,v])=>'<button aria-pressed="'+(game.logo===k)+'" data-logo="'+k+'">'+v+'</button>').join('')+'</div>'+
 (game.logo?'<div class="insight">'+(edge?L('傘邊反覆摩擦，先別答應這個位置。','The edge rubs. Do not promise that position yet.'):L('避開傘邊是個方向。先做樣，反覆開合，再請買方確認位置。','Moving inward may help. Test a sample and get the position approved.'))+'</div>'+btn('dates',L('接到 600 把的詢問','Handle a 600-unit enquiry')):'')+ret('fair',L('← 回展場','← Back to the fair'))+'</section>'
}
function dates(){
 return pagePhoto(game.sent?'tea':'calendar',L('小晴和客戶核對九月前的交貨安排。','Checking the dates together.'),game.sent?L('「講清楚就好。」','“Thanks for being clear.”'):L('600 把，九月前到得了嗎？','600 before September?'),game.sent?rain():'')+
 '<section>'+head(L('03　展後的第二天','03　The next morning'),L('一句「好」，<br><u>差了兩個星期。</u>','One little “yes”.<br><u>Two weeks short.</u>'))+
 '<p>'+L('小晴昨晚打電話查過，九月前能到 400 把，其餘晚兩週。每箱代表 100 把，請把六箱分成兩批。','Xiaoqing checked overnight. 400 can arrive before September. The rest need two more weeks. Split six cartons of 100.')+'</p>'+
 '<div class="shipment"><div class="between"><b>'+L('九月前','Before Sept.')+'</b><b>'+L('晚兩週','Two weeks later')+'</b></div><div id="crates">'+Array.from({length:6},(_,i)=>'<button data-box="'+(i+1)+'" aria-label="'+L('首批 '+(i+1)*100+' 把','First batch '+(i+1)*100)+'"><span>100</span></button>').join('')+'</div>'+
 '<input type="range" min="0" max="6" value="'+game.batch+'" id="split" aria-label="'+L('首批箱數','First shipment in cartons')+'"><div class="between"><strong id="early"></strong><strong id="late"></strong></div></div>'+
 '<div id="feedback" class="quiet" role="status"></div><div id="submitPlan"></div>'+ret('canopy',L('← 再試傘面','← Back to the umbrella'))+'</section>'
}
function showDates(){
 const n=game.batch
 $('split').value=n; $('split').disabled=game.sent; document.querySelectorAll('[data-box]').forEach(b=>b.disabled=game.sent)
 document.querySelectorAll('[data-box]').forEach((b,i)=>b.className=i<n?(i<4?'ok':'late'):'later')
 $('early').textContent=n*100+L(' 把',' units');$('late').textContent=(6-n)*100+L(' 把',' units')
 $('feedback').textContent=n>4?L('首批多排了 '+(n-4)*100+' 把，工廠趕不上。往左移。','First batch is '+(n-4)*100+' over capacity. Slide left.'):n<4?L('這樣排得出來。還能提前 '+(4-n)*100+' 把，試著用足首批。','That works. Could you get another '+(4-n)*100+' there earlier?'):game.sent?L('故事裡，太太接受了分批。正式接單還要確認印標、付款和書面日期。','In the story she accepts the split. Confirm logo, payment and dates in writing before committing.'):L('兩批都排得下。先問買方能不能分收。','Both batches fit. Ask if split delivery works.')
 $('submitPlan').innerHTML=n!==4?'':game.sent?btn('market',L('下一題，倫敦迎新禮','Next: London welcome kits'))+ret('dates',L('重新分批','Reset delivery plan')):btn('offerSplit',L('試著提出分批方案','Propose the split'))
}
function rain(){
 return '<div class="rain" aria-hidden="true">'+Array.from({length:24},(_,i)=>'<i style="left:'+((i*43)%100)+'%;animation-delay:-'+(i*.08)+'s;animation-duration:'+(1.05+.13*(i%4))+'s"></i>').join('')+'</div>'
}
function gift(){
 return pagePhoto('umbrella',L('英國迎新禮示範傘。','A sample welcome gift umbrella.'),'',rain()+'<div class="ticket"><small>UK · 100 PCS</small><b>Alder Quay Gifts</b><span>'+L('企業禮贈品 · 另一筆示範詢問','Corporate gifts · separate enquiry')+'</span><p>'+L('傘與背包各有審樣人。能不能一起到，要查兩條時程。','Two items, two reviewers. Check both schedules before promising a delivery date.')+'</p></div>')+
 '<section>'+head(L('04　新客戶 · 另案 100 把','04　New enquiry · 100 units'),L('傘配背包，<br><u>要一起到。</u>','One gift set.<br><u>Two delivery dates?</u>'))+
 '<p>'+L('這次換倫敦採購經理 Eleanor。她要一份迎新禮，提到琥珀色滾邊、拉鍊傘套和電腦背包。你能提供什麼？','London buyer Eleanor wants amber trim, a zipped sleeve and a laptop backpack for a welcome kit. What can you offer?')+'</p>'+
 '<div class="parts">'+giftOptions().map(([id,v])=>'<button data-gift="'+id+'" aria-pressed="'+(game.gift===id)+'">'+v+'</button>').join('')+'</div>'+
 '<div class="paper" role="status"><b>'+L('先查這一件事','Check this first')+'</b><p>'+giftCheck()+'</p></div>'+
 '<p class="quiet">'+L('選項改變對話，買家不變。展場的 600 把不帶入這一案。','Same buyer, different question. Leave the earlier 600 out of this enquiry.')+'</p>'+
 btn('chat',L('跟 Eleanor 談兩輪','Two rounds with Eleanor'))+ret('dates',L('← 回到兩批交期','← Delivery plan'))+'</section>'
}
function giftOptions(){return [['stock',L('現貨加印','Print stock')],['made',L('整把新做','Custom run')],['unsure',L('還沒決定','Unsure')]]}
function giftCheck(){return {stock:L('現貨原本就有指定滾邊和拉鍊傘套嗎？','Does the stock item already have the trim and zipped sleeve?'),made:L('100 把是整批數量，還是每個顏色的起訂量？','Is 100 the total order or the minimum for each colour?'),unsure:L('先拆成兩份：哪些可以加印，哪些需要重新打樣？','Separate what can be printed from what needs a new sample.')}[game.gift]}

const ids=['xiu','qing','zhe']
let chapter='', game={},games={},savedZ=null
const isX=()=>chapter==='xiu'
function updateDeskLink(){
 const product={xiu:'de',qing:'uk',zhe:'us'}[chapter]
 const params=new URLSearchParams({lang:L('zh','en'),product,view:'full'})
 if(scene>=3){
  params.set('story',chapter)
  if(isX()){
   params.set('supply',game.supply)
   params.set('pieces',game.pieces)
   params.set('wash',game.wash?'1':'0')
  }else if(chapter==='qing')params.set('supply',game.gift)
  else params.set('spares',parts)
 }
 $('desk').href=root+'?'+params
}
const titleOf=k=>({xiu:L('秀琴姐的最後一課','Xiuqin’s last lesson'),qing:L('小晴的倫敦雨','Xiaoqing in London'),zhe:L('阿哲的第一天','Zhe’s first day')})[k]
const template=()=>({scene:0,doc:null,found:false,spread:0,rule:'',supply:'fabric',pieces:80,wash:true,person:'',closed:false,logo:'',sent:false,batch:6,gift:'unsure',history:[]})
const stage=$('stage')
let savedHere=true
function restoreStories(){
 for(const id of ids){
  const saved=readStory(id)
  if(id==='zhe')savedZ=saved?{...saved,point:''}:null
  else if(saved) games[id]={...template(),...saved}
 }
}
function saveProgress(){
 if(!chapter)return
 const snapshot=chapter==='zhe'?{scene,decision,fitGuess,parts,picks,warn}:game
 savedHere=rememberStory(chapter,snapshot)
}
function chapterCard(){
 const us=chapter==='zhe',de=isX()
 const routes=us?rows():de?curtainData().list:null
 const best=routes?.[0]
 const company=best?.company||'Alder Quay Gifts'
 const how=us?current():terms()
 const why=best?pair(best.use):L('型錄有傘與背包的套組，須分別確認由誰審樣。','The catalogue pairs umbrellas and bags. Verify who approves each sample.')
 const practice=us?'Ray · Aster Reach':de?'Jens · Havel Day':'Eleanor · Alder Quay Gifts'
 const first=us?QUESTIONS.luggage:de?QUESTIONS.curtain:QUESTIONS.umbrella
 const ask=pair(first.ask(best||{}))
 const follow=best?pair(best.next):giftCheck()
 const fit=routes?{of:routes.length,ok:routes.filter(r=>!r.gaps.length).length}:null
 const tools=document.createElement('div')
 tools.className='story-takeaway'
 tools.innerHTML=`<button class="take-opportunity" type="button">${L('帶走海外商機卡','Get my export card')} ↓</button>
  <a class="link desk-link" target="_blank" rel="noopener">${L('沿用「'+how+'」，去工作台查證','Check these terms in the desk · '+how)} ↗</a>`
 tools.querySelector('a').href=$('desk').href
 tools.querySelector('button').onclick=()=>openCard({id:us?'us':de?'de':'uk',zh,terms:how,company,why,ask,practice,follow,fit,spares:parts,supply:game.supply,gift:game.gift})
 stage.querySelector('.notebook').after(tools)
}
function homeScreen(){
 $('heading').hidden=true
 document.title=L('外銷小劇場','Export stories')+' · TradeRadar'
 $('original').href=root+'?lang='+L('zh','en')
 $('original').textContent=L('打開海外商機雷達 ↗','Visit TradeRadar ↗')
 $('desk').hidden=true
 const data=[
 ['xcover',L('德國　／　窗簾','Germany · Curtains'),L('秀琴姐做了 28 年。<br>哪封信，你漏回了？','Twenty-eight years of know-how.<br>One unanswered email.'),L('翻舊信、拉布樣','Open the files')],
 ['quiet',L('英國　／　雨傘','UK · Umbrellas'),L('爸爸閃到腰那天，<br>小晴獨自去倫敦顧攤。','Dad hurt his back.<br>Today the stand is yours.'),L('開傘、排交期','Plan a shipment')],
 ['hero',L('美國　／　行李箱','US · Luggage'),L('修了八年行李箱。<br>做外銷，先翻保固頁。','Eight years fixing luggage.<br>One line in the warranty.'),L('撥輪子、找買家','Find the buyer')]]
 stage.className='shelf'
 const completed=ids.filter(id=>(id==='zhe'?savedZ:games[id])?.scene===5).length
 stage.innerHTML='<div class="shelfTitle"><div class="kicker">TRADE RADAR　/　'+L('外銷小劇場','EXPORT STORIES')+'</div><h1 tabindex="-1">'+L('今天，換你做外銷。','Your turn at the export desk.')+'</h1><p>'+L('四個人的雷達，三篇可以玩，第四篇換成採購方的視角。','Four people, four perspectives. Play three stories or read the buyer’s story.')+'</p></div><div class="books">'+ids.map((id,i)=>{
 const [image,place,blurb,action]=data[i],progress=id==='zhe'?savedZ?.scene:games[id]?.scene
 return '<button class="book '+id+'" data-book="'+id+'"><div class="cover"><img src="'+img[image]+'" alt=""><span class="'+(progress===5?'earned':'')+'">'+(progress===5?'✓':'0'+(i+1))+'</span></div><div class="synopsis"><small>'+place+'</small><b>'+titleOf(id)+'</b><p>'+blurb+'</p><em>'+(progress===5?L('看筆記','View notes'):progress?L('繼續這一幕','Resume'):action)+' →</em></div></button>'
 }).join('')+'<a class="book maya" id="mayaStory" href="../story-maya/'+L('','en/')+'"><div class="cover"><img src="../story-maya/01-quotes.webp" alt=""><span>04</span></div><div class="synopsis"><small>'+L('新加坡　／　採購決策','Singapore · Purchasing')+'</small><b>'+L('Maya 的雷達','Maya’s Radar')+'</b><p>'+L('三份報價，最便宜的那一份，<br>她最後沒有簽字。','Three quotations. <br>The cheapest one remained unsigned.')+'</p><em>'+L('閱讀漫畫','Read the illustrated story')+' →</em></div></a></div>'
 stage.insertAdjacentHTML('beforeend',`<div id="progressShelf"><b>${L('互動故事完成','Interactive stories completed')} ${completed} / 3</b>
 <span>${savedHere?L('進度只存在本機','Progress saved on this device'):L('進度僅限這次開啟','Session only')}</span>
 <button data-clear="stories">${L('清除故事進度','Clear story progress')}</button></div>`)
}
function dress(){
 $('home').hidden=!chapter
 $('home').lastElementChild.textContent=L('故事集','Stories')
 $('home').setAttribute('aria-label',L('回故事集','Back to stories'))
 $('heading').hidden=!chapter;$('desk').hidden=!chapter;$('restart').hidden=!chapter
 if(!chapter||chapter==='zhe')return
 const name=titleOf(chapter)
 document.title=name+' · TradeRadar';$('title').textContent=name
 $('series').textContent=isX()?L('德國篇　／　米色的秘密','Germany · Shades of beige'):L('英國篇　／　兩個日期','UK · Two dates')
 $('original').href=root+(isX()?'story/':'story-xiaoqing/')+L('','en/')
 $('desk').textContent=(isX()?L('德國窗簾工作台','Curtain desk'):L('英國雨傘工作台','Umbrella desk'))+' ↗'
 $('confirmTitle').textContent=L('從頭再玩這一篇？','Restart this story?')
 const steps=isX()?L(['舊信','比色','交班','新客','談判','筆記'],['Mail','Match','Rule','Leads','Talk','Notes']):L(['展場','開傘','分批','禮盒','談判','筆記'],['Fair','Logo','Ship','Kit','Talk','Notes'])
 progress(steps,scene,[0,1,2,3,4,5])

}
function conversation(){
 return isX()?curtainConversation(curtainData().re,game.history):umbrellaConversation(game.gift,game.history)
}
function terms(){
 return isX()?(game.supply==='fabric'?L('布料 · 每色 300 直米','Fabric · 300 m per colour'):L('成品簾 · 每色 '+game.pieces+' 片','Panels · '+game.pieces+' per colour')+' · '+(game.wash?L('有洗滌報告','Wash report'):L('缺洗滌報告','No wash report'))):L('100 把 · ','100 units · ')+giftOptions().find(([id])=>id===game.gift)[1]
}
function meeting(){
 const d=conversation(),name=isX()?'Jens Albrecht':'Eleanor Shaw',account=isX()?'Havel Day':'Alder Quay Gifts'
 const portrait='<div class="art buyer"><img class="still" alt="'+name+'" src="'+img[(isX()?'albrecht':'shaw')+d.mood]+'"><div class="buyerCaption"><small>'+account+'　/　'+(isX()?'BERLIN':'LONDON')+'</small><h2>'+name+'</h2><p>'+(isX()?L('窗簾品類經理 · 可提案','Curtain category manager · Can propose'):L('企業禮贈品採購經理 · 評估雨傘','Corporate buyer · Reviews umbrellas'))+L('，最終核准權待查',' · Approval authority unverified')+'</p></div></div>'
 const count=game.history.length
 const said=d.turns.slice(0,-1).map(x=>'<p><b>'+(x.who==='buyer'?name.split(' ')[0]:L('你','You'))+'　</b>'+x.text.map(pair).join(' ')+'</p>').join('')
 return portrait+'<section>'+head(L('05　買方預演','05　Rehearsal')+' · '+(d.done?L('最後回覆','Wrap-up'):(count+1)+' / 2'),d.done?L('接下來，輪到你跟進。','Time to follow up.'):L('換你接話。','Your turn.'))+
 '<p class="tiny">'+(isX()?(curtainData().best.company===account?L('試算首選與練習對象相同。','Same simulated lead. '):L('先查 '+curtainData().best.company+'，另跟 Havel Day 練習。','First check '+curtainData().best.company+'. Rehearse separately with Havel Day. ')):L('倫敦迎新禮，和展場的太太分開。','Welcome kit, separate from the trade fair. '))+L('預寫對話，未實際詢價。','Scripted dialogue. No live enquiry.')+'</p><div class="dealTag">'+terms()+'</div>'+
 '<div class="quote" role="status"><strong>'+name.split(' ')[0]+' </strong>'+d.turns.at(-1).text.map(pair).join(' ')+'</div>'+
 (d.done?'<div class="insight">'+d.follow.map(pair).join(' ')+'</div>'+btn('finish',L('收進我的筆記','Save my notes')):buttons(Object.entries(d.options).map(([k,v])=>[k,pair(v)]),'reply'))+
 (count?'<details class="log"><summary>'+L('回看剛才的對話','Earlier dialogue')+'</summary>'+said+'</details>':'')+
 '<div class="between">'+ret('market',L('← 換供貨條件','← Change terms'))+(count?ret('chat',L('重談','Retry')):'')+'</div></section>'
}
function takeaways(){
 return isX()?[
 [L('舊信 · 187 天','187 days unanswered'),L('先查色差那一封。核對單號、缸號、留樣與回覆紀錄。原因還沒查清楚。','Follow up the colour complaint. Verify the order, dye lots, samples and correspondence. Cause unknown.')],
 [L('秀琴姐的交班卡','Xiuqin’s rule'),L('同色分兩缸，並排可能看出差別。比對留樣，請客戶確認，留下紀錄再出貨。','Two lots can differ when hung side by side. Compare, obtain approval and record it before shipping.')],
 [terms()+' · '+curtainData().best.company,pair(curtainData().best.next)],
 ['Havel Day · Jens',conversation().follow.map(pair).join(' ')]
 ]:[
 [L('先看手，再開口','Watch, then ask'),game.person==='bid'?L('一萬把先查用途和日期。開傘的動作值得問，不代表有採購權。','Verify purpose and timing for 10,000. Opening an umbrella is a cue, not buying authority.'):L('反覆開傘讓我注意到傘骨。向本人核實用途和採購權。','Repeated opening drew attention to the ribs. Confirm use and purchasing authority.')],
 [L('交期分兩批','Split delivery'),L('400 把九月前到，200 把晚兩週。確認印標位置和付款，再取得分批書面同意。','400 before September, 200 two weeks later. Verify logo, payment and written acceptance.')],
 [L('另案 · 迎新禮 · ','Separate kit · ')+terms(),giftCheck()],
 ['Alder Quay Gifts · Eleanor',conversation().follow.map(pair).join(' ')]
 ]
}
function promptText(){return isX()?L('只用我提供的去識別舊信和單據，列出未回覆的問題。每項註明日期、文件代號、原文、負責人、下一步。查不到就寫待查，分開事實與推測。將老師傅的經驗整理為「何時適用、規矩、原因、例外、誰確認」。不要替我承諾補償或寄信。','Use only my anonymised emails and records. List unanswered issues with date, document ID, quote, owner and next step. Flag missing evidence. Write each rule with scope, reason, exception and reviewer. Do not commit to compensation or contact anyone.'):L('只用下列去識別展會筆記，列出對方說過的話、觀察到的動作與待確認的假設。分開每項產品的審樣人、物料、印標位置、付款及出廠日、到貨日。若要分批，列出各批數量、日期與尚待誰同意。缺資料寫待查，不要代我報價或聯絡客人。','Use only my anonymised trade fair notes. Separate quotes, observations and assumptions. For each item list sample reviewer, material, logo position, payment, factory and arrival dates. For split shipments list quantities, dates and who must approve. Flag unknowns. Do not quote or contact anyone.')}
function copyStory(prompt){return prompt?promptText():['TradeRadar · '+titleOf(chapter),$('demo').textContent,...takeaways().map(a=>a.join('\n')),L('演練結果不代表真實訂單。','Practice only. No real order.')].join('\n\n')}
function souvenir(){
 const art=isX()?pagePhoto('call',L('秀琴姐在陽台接起電話。','Xiuqin on the balcony.'),L('「好，我講，你記。」','“All right. Write this down.”'),'<div class="seal">'+L('已交班','NOTED')+'</div>'):pagePhoto('nextYear',L('隔年展場，爸爸抱著傘偷看手機。','Dad checks his phone a year later.'),L('隔年，換爸爸偷看手機。','Next year Dad checks his notes.'),'<div class="seal">'+L('分批確認','SPLIT')+'</div>')
 return art+'<section>'+head(L('06　你的工作筆記','06　Your notes'),isX()?L('人退休了，<u>規矩留下來。</u>','She retires. <u>The lesson stays.</u>'):L('這一回，<u>換妳教爸爸。</u>','Now <u>teach Dad.</u>'))+
 '<ol class="notebook">'+takeaways().map(([label,s])=>'<li><b>'+label+'</b><p>'+s+'</p></li>').join('')+'</ol>'+
 '<div class="actions">'+btn('copy',L('複製筆記','Copy notes'))+ret('restart',L('再玩一次','Play again'))+'</div>'+
 '<details id="prompt" class="log"><summary>'+L('換成自己的案例，帶走 AI 指令','Take a prompt for your own case')+'</summary><p>'+promptText()+'</p>'+ret('promptCopy',L('複製指令','Copy prompt'))+'</details><p id="copied" role="status"></p><textarea id="manual" hidden readonly aria-label="'+L('手動複製','Copy manually')+'"></textarea></section>'
}

// Only earlier steps can be revisited. Replaying a choice rebuilds its dependent answers.
function progress(labels,active,steps){
  const locked=L('先完成前一步','Finish the previous step first')
  $('nav').innerHTML=labels.map((label,i)=>{
    const text='<b>'+(i<active?'✓':i+1)+'</b><em>'+label+'</em>'
    if(i<active)return '<button class="passed" data-scene="'+steps[i]+'">'+text+'</button>'
    if(i===active)return '<span class="now" aria-current="step">'+text+'</span>'
    return '<button disabled title="'+locked+'">'+text+'<span class="sr">'+locked+'</span></button>'
  }).join('')
}
$('nav').onclick=e=>{
  const back=e.target.closest('[data-scene]')
  if(!back)return
  const dest=Number(back.dataset.scene)
  if(dest>=scene)return
  if(chapter==='zhe'){
    picks=[]
    if(dest<=2)fitGuess=''
    if(dest===0)warn=false
  }else{
    game.history=[]
    if(dest<=2)game.sent=false
  }
  tick('paper')
  render(dest)
}

function postmark(){
 const node=stage.querySelector('.ink')
 if(!node||reduce.matches)return
 const now=performance.now(),final=node.textContent
 function run(t){
  if(!node.isConnected)return
  const f=Math.min(1,(t-now)/660)
  node.textContent=final.replace('187',Math.round(187*(1-(1-f)**3)))
  if(f<1)requestAnimationFrame(run)
 }
 requestAnimationFrame(run)
}
function render(n,focus=true){
 stopWheel();cancelAnimationFrame(canopyFrame)
 scene=n
 if(chapter==='zhe'){
  drawZhe(n,focus);dress()
 }else{
  mast();dress()
  if(!chapter){homeScreen();return}
  game.scene=n
  stage.className='stage page'+n
  stage.innerHTML=(isX()?[letters,fabric,leaveRule,shop,meeting,souvenir]:[fair,canopy,dates,gift,meeting,souvenir])[n]()
  if(n===1){if(isX())moveFabric();else if(game.closed)ribs(0);else animateRibs()}
  if(!isX()&&n===2)showDates()
  if(focus){
   window.scrollTo({top:innerWidth<=735?Math.max(0,stage.getBoundingClientRect().top+scrollY-6):0,behavior:'instant'})
   stage.querySelector('h1').focus({preventScroll:true})
  }
 }
 saveProgress()
 if(n===5)chapterCard()
 if(n===5)stage.querySelector('section').insertAdjacentHTML('beforeend','<button class="nextbook" data-book="'+ids[(ids.indexOf(chapter)+1)%3]+'">'+L('下一篇　','Next　')+titleOf(ids[(ids.indexOf(chapter)+1)%3])+' →</button>')
}
function reset(){
 if(!chapter)return
 if(chapter==='zhe'){resetZhe();return}
 games[chapter]=game=template()
 render(0,false);window.scrollTo({top:0,behavior:'instant'})
}
function routeTo(){
 if(chapter==='zhe')savedZ={scene,decision,fitGuess,parts,picks,point,warn}
 chapter=ids.includes(location.hash.slice(1))?location.hash.slice(1):''
 document.body.className=chapter||'library'
 if(chapter==='zhe'){
  if(savedZ)({scene,decision,fitGuess,parts,picks,point,warn}=savedZ)
  else scene=0
 }else if(chapter){
  game=games[chapter]??=template()
  scene=game.scene
 }else scene=0
 render(scene,false)
 window.scrollTo({top:0,behavior:'instant'})
}
window.addEventListener('hashchange',routeTo)
$('home').onclick=()=>{tick('paper');location.hash='stories'}
function refreshWithFocus(selector){
 render(scene,false)
 const el=stage.querySelector(selector)
 el?.focus({preventScroll:true})
 if(el&&innerWidth<=735&&el.getBoundingClientRect().bottom>innerHeight-100)el.scrollIntoView({block:'center',behavior:'instant'})
}
stage.oninput=e=>{
 if(e.target.id==='draw'){
   const done=game.spread===100
   game.spread=Number(e.target.value);moveFabric()
   if(done!==(game.spread===100)){
     $('compareResult').hidden=game.spread!==100
     stage.querySelector('[data-act=pull]').textContent=game.spread===100?L('再拉開','Separate'):L('併在一起','Join panels')
     $('bubble').innerHTML=game.spread===100?L('差這麼一點，<br>掛在一起就看到了。','Just a shade apart.<br>Now look at them together.'):L('你把兩片拉近一點。','Pull them together.')
     speaking();tick('paper')
   }
 }
 if(e.target.id==='split'){game.sent=false;game.batch=Number(e.target.value);showDates();tick()}
}
stage.onchange=e=>{
 if(e.target.id==='pieces'||e.target.id==='wash'){
   if(e.target.id==='pieces')game.pieces=Number(e.target.value)
   else game.wash=e.target.checked
   tick('paper');refreshWithFocus('#'+e.target.id)
 }
}
stage.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {book,act,doc,rule,supply,person,logo,box,gift:kit,reply}=b.dataset
 if(b.dataset.clear==='stories'){
  if(confirm(L('清除三篇進度？工作台資料不會改變。','Clear the three stories? Desk records will be kept.'))){
   savedHere=clearStories()
   savedZ=null;games={};decision=fitGuess=point='';parts='with';picks=[];warn=false
   homeScreen()
  }
  return
 }
 if(book){tick('paper');location.hash=book;return}
 if(chapter==='zhe'){zheClick(e);return}
 tick(doc||act==='market'||act==='pull'?'paper':'click')
 if(doc){game.doc=Number(doc);game.found||=game.doc===1;refreshWithFocus('[data-doc="'+doc+'"]');if(game.doc===1)postmark()}
 if(act==='files')render(0)
 if(act==='cloth')render(1)
 if(act==='pull'){$('draw').value=game.spread===100?0:100;$('draw').dispatchEvent(new Event('input',{bubbles:true}))}
 if(act==='rule')render(2)
 if(rule){game.rule=rule;refreshWithFocus('[data-rule="'+rule+'"]')}
 if(supply){game.supply=supply;refreshWithFocus('[data-supply="'+supply+'"]')}
 if(person){game.person=person;refreshWithFocus('[data-person="'+person+'"]')}
 if(act==='fair')render(0)
 if(act==='canopy'){game.closed=false;render(1)}
 if(act==='fold'){
   game.closed=!game.closed
   animateRibs(game.closed);b.setAttribute('aria-pressed',game.closed)
   b.querySelector('small').textContent=game.closed?L('點一下開傘','Tap to open'):L('點一下收傘','Tap to fold')
 }
 if(logo){game.logo=logo;game.closed=false;refreshWithFocus('[data-logo="'+logo+'"]')}
 if(act==='dates'){game.sent=false;render(2)}
 if(box){game.batch=Number(box);game.sent=false;showDates()}
 if(act==='offerSplit'&&game.batch===4){game.sent=true;render(2)}
 if(kit){game.gift=kit;refreshWithFocus('[data-gift="'+kit+'"]')}
 if(act==='market'){game.history=[];render(3)}
 if(act==='chat'){game.history=[];render(4)}
 if(reply){game.history.push(reply);render(4)}
 if(act==='finish')render(5)
 if(act==='copy'||act==='promptCopy')copyNote(act==='promptCopy')
 if(act==='restart')reset()
}
stage.addEventListener('click',saveProgress)
stage.addEventListener('change',saveProgress)
restoreStories()
routeTo()
