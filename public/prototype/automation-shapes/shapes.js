// Six shapes automation can take. Each is a small scene: the visitor sits in the chair marked "you".
// Everything is scripted in advance. No live AI, nothing is sent. Every text is [中文, English].
// nodes: the places a card visits. who: clock, in (from outside), rule, agent, you. No agent where a plain rule is enough.
// beat: {at: node, say, tone?} or {at, ask, picks: [{say, then, tone, more?: [beats], mark?}]}. tone: ok, stop, bad.
const pick=(say,then,tone='ok',more=[],mark='')=>({say,then,tone,more,mark})
export const SHAPES=[
 {id:'clock',name:['鬧鐘','The clock'],line:['時間到，就自己開始。','When the time comes, it starts by itself.'],
  nodes:[['clock',['早上 9:00','9:00 am']],['agent',['agent 對帳','Agent checks payments']],['you',['你','You']]],
  beats:()=>[
   {at:0,say:['九點了。沒有人按任何按鈕。','Nine o’clock. Nobody pressed a button.']},
   {at:1,say:['看完 12 筆應收帳款：8 筆還沒到期，3 筆今天到期，1 筆過期兩天。','Twelve payments checked: eight not due, three due today, one two days late.']},
   {at:1,say:['過期的那一筆，先寫好一封客氣的提醒。','It drafts a polite reminder for the late one.']},
   {at:2,ask:['這位客戶以前都準時。現在寄嗎？','This client has always paid on time. Send it now?'],picks:[
     pick(['寄','Send it'],['寄出。明天九點，它會再看一次有沒有進帳。','Sent. It will look again at nine tomorrow.']),
     pick(['我先打個電話','I will call first'],['草稿留著。你打電話，才知道對方的會計這週請假。','The draft waits. You call, and learn their accountant is away this week.'])]}],
  fit:['每天、每週都一樣的事：對帳、看庫存、回購提醒。','The same job every day or week: payments, stock, reorder reminders.'],
  not:['要看當下情況才知道該不該做的事。','Anything where you must see the situation first.']},
 {id:'relay',name:['接力','The relay'],line:['一件做完，自動傳給下一件。','One job ends and hands over to the next.'],
  nodes:[['in',['新訂單','New order']],['rule',['對金額','Match the amount']],['rule',['開出貨單','Shipping slip']],['rule',['通知客人','Tell the customer']]],
  beats:()=>[
   {at:0,say:['訂單 101：金萱一罐，NT$880。','Order 101: one tin of Jinxuan, NT$880.']},
   {at:1,say:['收到 NT$880。一樣，往下走。','NT$880 received. It matches. Go on.']},
   {at:2,say:['出貨單開好了。','The shipping slip is ready.']},
   {at:3,say:['「您的茶今天寄出。」','“Your tea goes out today.”'],tone:'ok'},
   {at:0,say:['訂單 102：青心烏龍一罐，NT$1,180。','Order 102: one tin of Qingxin oolong, NT$1,180.']},
   {at:1,say:['只收到 NT$880，少 300。停。','Only NT$880 received, 300 short. Stop.'],tone:'stop'},
   {at:1,ask:['它不會猜。你要怎麼做？','It does not guess. What do you want to do?'],picks:[
     pick(['先問客人','Ask the customer'],['客人說：「不好意思，我看成金萱的價錢。」補匯 300，接力繼續。','“Sorry, I read the price of the other tea.” They send 300 more, and the relay goes on.'],'ok',[{at:2,say:['出貨單開好了。','The shipping slip is ready.']},{at:3,say:['「您的茶今天寄出。」','“Your tea goes out today.”'],tone:'ok'}]),
     pick(['熟客，先出貨','A regular. Ship it'],['可以。這是你的判斷，差額記在帳上。','Fine. That is your call, and the 300 is noted.'],'ok',[{at:2,say:['出貨單開好了，備註「差 300」。','The slip is ready, marked “300 short”.']},{at:3,say:['「您的茶今天寄出。」','“Your tea goes out today.”'],tone:'ok'}])]}],
  fit:['規則清楚、每次都一樣的步驟。這一種根本不需要 AI。','Clear rules, the same every time. This shape needs no AI at all.'],
  not:['每一筆都不太一樣，要讀懂內容才能做的事。','Jobs where each case differs and must be read and understood.']},
 {id:'gate',name:['閘門','The gate'],line:['agent 先做好，等你放行。','The agent prepares. Nothing passes until you say so.'],
  nodes:[['agent',['agent 寫草稿','Agent drafts']],['you',['你','You']],['rule',['寄出','Send']]],
  beats:()=>[
   {at:0,say:['給窗簾公司的第一封信：「看到您官網有兩款遮光窗簾。請問尺寸由您決定嗎？」','A first message to a curtain firm: “I saw two blackout curtains on your site. Do you decide the sizes?”']},
   {at:1,ask:['一件查得到的事，加一個問題。放行嗎？','One checked fact and one question. Let it through?'],picks:[
     pick(['放行','Let it through'],['寄出。','Sent.'],'ok',[{at:2,say:['第一封寄出了。三天沒回，它會提醒你。','The first one is out. It reminds you if there is no reply in three days.'],tone:'ok'}]),
     pick(['我改一個字再寄','Change a word, then send'],['你改成更像你平常說話的樣子。寄出。','You make it sound more like you. Sent.'],'ok',[{at:2,say:['寄出的是你改過的版本。','Your version is the one that went.'],tone:'ok'}])]},
   {at:0,say:['客戶問交期。草稿：「沒問題，兩週一定到。」','They ask about delivery. The draft says: “No problem, two weeks for sure.”']},
   {at:1,ask:['工廠還沒有回你。放行嗎？','The factory has not answered you yet. Let it through?'],picks:[
     pick(['退回，請它改','Send it back'],['改成：「交期我正在跟工廠確認，週五前用書面回您。」這一句站得住。','It becomes: “I am checking with the factory and will write to you by Friday.” That one holds.'],'ok',[{at:2,say:['寄出的每一句，都有根據。','Every line that went out can be backed up.'],tone:'ok'}]),
     pick(['放行，先回再說','Let it through, reply first'],['寄出去了。下週工廠說要五週，換你去道歉。','It went. Next week the factory says five weeks, and you are the one who apologises.'],'bad',[{at:2,say:['閘門開著，但沒有人在看。','The gate was there, but nobody was looking.'],tone:'bad'}])]}],
  fit:['會代表你說話的事：給新客戶的信、報價、貼文。','Anything that speaks for you: first messages, quotes, posts.'],
  not:['一天幾百次的小事。你會開始不看就按。','Hundreds of small things a day. You will start pressing without reading.']},
 {id:'desk',name:['櫃台','The front desk'],line:['會答的先答，不會的叫你。','It answers what it knows and calls you for the rest.'],
  nodes:[['in',['客人','Customer']],['agent',['櫃台：查商品表','Desk: checks the price list']],['you',['你','You']]],
  beats:()=>[
   {at:0,say:['「金萱一罐多少？」','“How much is a tin of Jinxuan?”']},
   {at:1,say:['「NT$880，150 克，有貨。」','“NT$880 for 150 g, in stock.”'],tone:'ok'},
   {at:0,say:['「冬片還有嗎？」','“Any winter tea left?”']},
   {at:1,say:['「這一季賣完了。」它不會推薦沒貨的。','“Sold out this season.” It does not push what you do not have.'],tone:'ok'},
   {at:0,say:['「買十罐，可以算便宜嗎？」','“Ten tins. Can you do a better price?”']},
   {at:1,say:['表上沒有答案。轉給你。','Not on the list. Passed to you.'],tone:'stop'},
   {at:2,ask:['你怎麼回？','What do you say?'],picks:[
     pick(['不降價，送兩包試喝','No discount, two free samples'],['客人說好。你守住了價錢，櫃台也記下來：十罐以上來找你。','They agree. You kept the price, and the desk notes: ten or more, call you.']),
     pick(['算九五折','Five per cent off'],['客人說好。要不要讓櫃台以後都這樣答，由你決定。','They agree. Whether the desk may offer this next time is up to you.'])]},
   {at:0,say:['「我懷孕了，可以喝嗎？」','“I am pregnant. Can I drink this?”']},
   {at:1,say:['身體的問題，它不答。轉給你。','It does not answer health questions. Passed to you.'],tone:'stop'},
   {at:2,ask:['你怎麼回？','What do you say?'],picks:[
     pick(['請她先問醫師','Ask her to check with her doctor'],['對。不知道就說不知道，她反而會記得你。','Right. Saying you do not know is why she will remember you.']),
     pick(['「應該沒關係」','“It should be fine”'],['你不是醫師。這一句，連你自己也不該放行。','You are not a doctor. This one should not get past you either.'],'bad')]}],
  fit:['一直有人問、答案都在表上的問題。','Questions that keep coming, with answers already on a list.'],
  not:['殺價、抱怨、身體狀況。這些要找到真人。','Bargaining, complaints and health. Those need a person.']},
 {id:'dog',name:['看門狗','The watchdog'],line:['平常不出聲，不對勁才叫。','Silent, until something looks wrong.'],
  nodes:[['in',['收件匣','Inbox']],['agent',['看門狗','Watchdog']],['you',['你','You']]],
  beats:()=>[
   {at:0,say:['「附上本月型錄，請參考。」','“Please find this month’s catalogue.”']},{at:1,say:['沒事。放行，不吵你。','Nothing wrong. It lets it pass and leaves you alone.']},
   {at:0,say:['「樣品收到了，謝謝。」','“The samples arrived, thank you.”']},{at:1,say:['沒事。','Nothing wrong.']},
   {at:0,say:['「我們換銀行了，尾款請匯到新帳號。很急。」','“We have changed banks. Please send the balance to the new account. Urgent.”']},
   {at:1,say:['換帳號，又說很急。停住，叫你。','A new account, and urgent. It stops and calls you.'],tone:'stop'},
   {at:2,ask:['寄件人看起來就是你的供應商。你怎麼做？','The sender looks just like your supplier. What do you do?'],picks:[
     pick(['用原本存的號碼，打電話問','Call the number you already had'],['對方說：「我們沒有換銀行啊。」錢還在你手上。','“We have not changed banks.” Your money is still yours.']),
     pick(['照信上的帳號匯過去','Pay the new account'],['三天後，真正的供應商來問：「尾款什麼時候會到？」','Three days later the real supplier asks: “When will the balance arrive?”'],'bad'),
     pick(['回信問他是不是真的','Reply and ask if it is real'],['對方馬上回：「是真的，請快一點。」回信的，就是騙你的那個人。要換一條路確認。','The answer comes at once: “Yes, please hurry.” You just asked the thief. Check another way.'],'bad')]}],
  fit:['很少發生，但發生一次就很痛的事：換帳號、大額付款、單據對不上。','Rare things that hurt badly once: new accounts, large payments, papers that do not match.'],
  not:['當作唯一的保險。它會漏看，付款的人還是你。','Your only protection. It can miss things, and you are the one who pays.']},
 {id:'loop',name:['回圈','The loop'],line:['你改一次，下次它就記得。','Correct it once, and it remembers.'],
  nodes:[['rule',['規則本','Rule book']],['agent',['agent 找客戶','Agent looks for buyers']],['you',['你','You']]],
  beats:()=>[
   {at:0,say:['第一條規則：找賣茶具的店。','Rule one: find shops that sell tea ware.']},
   {at:1,say:['找到三家。其中一家是二手茶具店。','Three found. One of them sells second-hand tea ware.']},
   {at:2,ask:['二手店不會跟你進新貨。你怎麼做？','A second-hand shop will not buy new goods. What do you do?'],picks:[
     pick(['劃掉，寫上原因','Cross it out and say why'],['「二手店不進新貨。」這句話，被寫進規則本。','“Second-hand shops do not buy new.” That line goes into the rule book.'],'ok',[
       {at:0,say:['第二條規則：不要二手店。','Rule two: no second-hand shops.']},{at:1,say:['下週再找，三家都賣新的。你少看一遍。','Next week it finds three, all selling new. You have less to check.'],tone:'ok'}]),
     pick(['劃掉就好，不寫原因','Cross it out, no reason'],['它只知道你不要這一家，不知道為什麼。','It knows you did not want this one, but not why.'],'bad',[
       {at:0,say:['規則本沒有變。','The rule book has not changed.']},{at:1,say:['下週再找，又來兩家二手店。','Next week it brings two more second-hand shops.'],tone:'bad'}])]}],
  fit:['會一直重複、而且你越做越懂的事：找客戶、挑供應商、寫貼文。','Jobs you repeat and get better at: finding buyers, choosing suppliers, writing posts.'],
  not:['讓它自己改規則。寫進去之前，你要看過。','Letting it change its own rules. Read each one before it goes in.']}]

// Which shape does each step of a whole deal use?
export const USED={find:['loop'],judge:['gate'],write:['gate'],quote:['gate'],sign:['clock'],ship:['relay','dog'],money:['clock','dog'],again:['clock','gate'],
  source:['relay'],post:['gate'],chat:['desk'],pay:['relay'],send:['relay','clock'],back:['clock','gate'],big:['gate']}

// Replay from the start: the beats so far and, when the scene waits for the visitor, the question.
export function play(shape,choices){
  const seen=[];let n=0,decided=0,bad=false
  const queue=shape.beats().slice()
  while(queue.length){
    const b=queue.shift()
    if(b.say){seen.push(b);continue}
    const p=b.picks[choices[n]]
    if(!p) return {seen,ask:b,done:false,decided,bad}
    n++;decided++;if(p.tone==='bad') bad=true
    seen.push({at:b.at,say:p.say,mine:true},{at:b.at,say:p.then,tone:p.tone,answer:true});queue.unshift(...p.more)
  }
  return {seen,ask:null,done:true,decided,bad}
}
