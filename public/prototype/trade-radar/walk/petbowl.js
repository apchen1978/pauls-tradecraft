// Japan, travel pet bowls: Haruka Sato of Pebble Paw Select. A made-up buyer, scripted in advance. Warm and careful.
// She never says no. The lesson is to hear when "I will take a look" means nothing has happened. Texts are [中文, English].
const known=(v,why)=>({v,by:'known',why}),guess=(v,why)=>({v,by:'guess',why})
const BUYER={name:'佐藤 遥',en:'Haruka Sato',she:true,company:'Pebble Paw Select',portrait:'../sato',role:['東京 · 寵物選物店買手','Buyer, pet boutique · Tokyo'],kind:['寵物選物店','Pet boutique'],
  product:['寵物外出水碗，賣到日本','Travel pet bowls to Japan']}
const START={pieces:120,mixed:true,report:true}
const STEPS=[
 {id:'offer',name:['我能怎麼供貨','How I can supply'],ask:['先說實話：第一批，你能怎麼做？','Be honest first: what can you do for a first lot?'],
  why:['小店怕的不是貴，是賣不完。','A small shop is not afraid of the price. It is afraid of being left with stock.'],
  picks:()=>[
   {id:'mix',say:['120 個起，可以混色','From 120, mixed colours'],set:{pieces:120,mixed:true},score:{fit:guess(4,['可以混色，她能看出哪個顏色好賣','Mixed colours let her see which one sells']),volume:guess(4,['120 個，大約是她第一次敢進的量','120 is about what she dares to take at first'])},then:['小店最喜歡這種第一批：量小，又能比較顏色。','Small shops like this best: a small lot, and colours to compare.']},
   {id:'one',say:['120 個起，只能一個顏色','From 120, one colour only'],set:{pieces:120,mixed:false},score:{fit:guess(2,['只有一色，賣得慢她分不出原因','With one colour she cannot tell why it sells slowly']),volume:guess(4,['120 個，大約是她第一次敢進的量','120 is about what she dares to take at first'])},then:['先問工廠：兩個顏色各 60 個，做不做？第五步她一定會問。','Ask the factory now: two colours, 60 each? She will raise it in step five.']},
   {id:'big',say:['300 個起，可以混色','From 300, mixed colours'],set:{pieces:300,mixed:true},score:{fit:guess(4,['可以混色，她能看出哪個顏色好賣','Mixed colours let her see which one sells']),volume:guess(1,['300 個，小店放不下，也不敢進','300 is more than a small shop can hold or risk'])},then:['先問工廠能不能分兩批出。不然她會很客氣，然後沒有下文。','Ask the factory about two shipments. Otherwise she will be very polite, and then silent.']}]},
 {id:'route',name:['先找哪一家','Which shop first'],ask:['三家都賣寵物用品，先找誰？','Three companies sell pet goods. Who first?'],
  why:['你是新廠商。先找願意試的，不是店最多的。','You are new. Start with the one willing to try, not the one with the most shops.'],
  picks:()=>[
   {id:'shop',say:['寵物選物店：Pebble Paw','A pet boutique: Pebble Paw'],score:{reach:guess(2,['官網有聯絡頁，還沒寫信','Its site has a contact page. No message yet'])},then:['對。店小，但是買手自己挑貨，也願意試新東西。','Right. A small shop, but the buyer picks the goods herself and is open to new things.']},
   {id:'chain',say:['連鎖：Daypack Tails，店很多','A chain: Daypack Tails, many shops'],score:{reach:guess(2,['官網有聯絡頁，還沒寫信','Its site has a contact page. No message yet'])},then:['上架要先過很多關，第一批的量也大。等你在日本有一家店賣過，再去找它。我們先看 Pebble Paw。','Getting on its shelves takes many steps and a large first lot. Go there once one shop in Japan has sold it. Let us look at Pebble Paw first.']},
   {id:'importer',say:['進口商：Harbour Whisker','An importer: Harbour Whisker'],score:{reach:guess(2,['官網有聯絡頁，還沒寫信','Its site has a contact page. No message yet'])},then:['它已經代理別的牌子，能不能加新廠還不知道。我們先看 Pebble Paw。','It already represents other brands, and may not be free to add yours. Let us look at Pebble Paw first.']}]},
 {id:'letter',name:['第一封信','The first message'],ask:['第一封信，你怎麼寫？','What do you write first?'],
  why:['她每天收到很多型錄。她回的，是看得出你認識她的店的那一封。','She gets catalogues every day. She answers the one that shows you know her shop.'],
  picks:()=>[
   {id:'one',say:['「看到您店裡有外出包。想請教一題：水碗也是由您挑選嗎？」','“I saw the travel bags in your shop. One question: do you choose the water bowls too?”'],face:'open',he:['謝謝您特地看過我們的店。是的，由我挑選。這個碗跟外出包應該很搭。','Thank you for taking the time to look at our shop. Yes, I choose them. The bowl might sit nicely beside the bags.'],score:{reach:known(4,['她回了，也說是由她挑選','She replied, and said she does the choosing'])},then:['一題，用到她店裡的一件事。這就夠了。','One question, using one thing from her shop. That is enough.']},
   {id:'catalogue',say:['「附上全系列型錄，請您參考。」','“Please find our full catalogue attached.”'],face:'neutral',he:['謝謝您。我會看看的。','Thank you. I will take a look.'],score:{reach:guess(2,['「我會看看」不是有興趣','“I will take a look” is not interest'])},then:['很客氣，但什麼都沒有發生。「我會看看」，不是答應。','Very polite, and nothing has happened. “I will take a look” is not a yes.']},
   {id:'lead',say:['「我們是業界最好的工廠。」','“We are the best factory in the business.”'],face:'neutral',he:['不好意思，這麼晚才回覆您。最近店裡比較忙。','I am sorry for this late reply. The shop has been busy.'],score:{reach:guess(2,['隔了很久才回，也沒有接你的話','A slow reply that did not pick up what you said'])},cause:['第一封信只說自己，她沒有東西可以回。','Your first message was only about you, so she had nothing to answer.'],then:['她沒有反駁你。她只是沒有接話。','She did not argue. She just did not pick it up.']}]},
 {id:'power',name:['店內怎麼決定','How the shop decides'],ask:['她說「要先跟店內討論」。你怎麼接？','She says she must discuss it with the shop. What do you say?'],
  why:['這句話可能是真的，也可能是婉拒。接得好，才分得出來。','It may be true, or a soft no. A good answer tells you which.'],
  he:()=>['neutral',['碗我很喜歡。不過，我要先跟店內討論一下。','I do like the bowl. But I would need to discuss it with the shop first.']],
  picks:()=>[
   {id:'help',say:['「討論的時候，大家最想先知道什麼？我來準備一頁。」','“What will everyone want to know first? I will prepare one page.”'],face:'open',he:['店長會問價格和補貨，門市同事會問顏色。有一頁的話，我很好說明。','The manager will ask about price and restocking, and the shop staff about colours. One page would make it easy for me.'],score:{power:known(4,['她提案，店長點頭，門市也會給意見','She proposes, the manager agrees, the staff have a say'])},then:['你知道誰會問什麼了，也幫她省了一件事。','Now you know who asks what, and you saved her some work.']},
   {id:'you',say:['「您不能直接決定嗎？」','“Can you not decide yourself?”'],face:'skeptical',he:['這個…我一個人不太好說。','That is… a little hard for me to say on my own.'],score:{power:guess(2,['她不好意思說，可能還要店長點頭','She was embarrassed to say. The manager may have to agree'])},then:['她沒有生氣，但你讓她難堪了。','She is not angry, but you put her on the spot.']},
   {id:'wait',say:['「好的，等您的消息。」','“Of course. I will wait to hear from you.”'],face:'neutral',he:['好的，謝謝您。','Yes, thank you.'],score:{},cause:['她要去討論，你沒有問她需要帶什麼去。','She had to discuss it, and you never asked what she needed to bring.'],then:['很有禮貌，也很容易就沒有下文。','Polite, and very easy to forget.']}]},
 {id:'colour',name:['顏色和補貨','Colours and restocking'],ask:['她開始問細節了。你怎麼回？','She is asking for details. What do you say?'],
  why:['她問的每一題，都是店長等一下會問她的。','Every question she asks is one her manager will ask her.'],
  he:s=>s.mixed?['neutral',['每個顏色最少要幾個？賣完以後，補貨大概要多久？','What is the minimum per colour? And how long does it take to restock?']]:['skeptical',['只有一個顏色的話，賣得慢的時候，我分不出是碗的問題，還是顏色的問題。','With one colour only, if it sells slowly I cannot tell if it was the bowl or the colour.']],
  picks:s=>[
   {id:'check',say:s.mixed?['「我跟工廠確認，週五前用書面回您。還在查也會先說。」','“I will check with the factory and write to you by Friday, even if they are still checking.”']:['「我問工廠兩個顏色怎麼做，週五前用書面回您。」','“I will ask the factory about two colours and write to you by Friday.”'],face:'open',he:['週五可以，麻煩您了。有書面的，我比較好跟店內說。','Friday is fine, thank you. With something in writing it is easier for me to explain.'],
    score:{fit:s.mixed?known(4,['顏色她滿意，書面週五給','She likes the colours. The written answer comes on Friday']):known(3,['兩個顏色還在問工廠，但有日期','The factory is still checking two colours, but there is a date'])},then:['「還在查也會先說」，這半句最值錢。','“Even if they are still checking” is the most valuable part.']},
   {id:'ask',say:['「您店裡，一個顏色通常先放幾個？」','“How many of one colour do you usually put out first?”'],face:'neutral',he:['要看擺在哪裡，現在還不敢給您數字。您先告訴我每色最低量，我再回頭算。','It depends on the shelf, so I would rather not give a number yet. If you tell me the minimum per colour, I can work back from there.'],
    score:{fit:s.mixed?known(4,['她要拿每色最低量回去算','She will work it out from your minimum per colour']):known(3,['她在等你的每色最低量','She is waiting for your minimum per colour'])},then:['球回到你這邊了。先給她每色最低量。','Now it is your turn. Give her the minimum per colour first.']},
   {id:'promise',say:['「每色幾個都可以，補貨也很快。」','“Any number per colour is fine, and restocking is quick.”'],face:'skeptical',he:['您回答得好快。我反而有點不安。工廠已經確認過了嗎？','That was a very quick answer. It makes me a little nervous. Has the factory confirmed it?'],debt:'colour',
    score:{fit:guess(2,['答得太快，她反而不放心','Your answer came too fast, and she is uneasy'])},then:['她說「有點不安」，已經是很重的話了。','For her, “a little nervous” is strong language.']}]},
 {id:'scar',name:['以前哪裡為難','What was hard before'],ask:['你想知道她為什麼需要新的供應商。','You want to know why she needs a new supplier.'],
  why:['她不會主動抱怨。要問，而且要問得輕。','She will not complain on her own. You have to ask, and gently.'],
  picks:()=>[
   {id:'before',say:['「之前的商品，有沒有哪裡讓您為難？」','“Was there anything that made it difficult for you with earlier products?”'],face:'open',he:['夏天賣得最好的時候，補貨等了兩個月。客人來問了三次，後來就不問了。','In summer, when it sold best, restocking took two months. Customers asked three times, and then they stopped asking.'],set:{scar:true},score:{reorder:guess(4,['她要的是夏天補得到貨的供應商','She wants a supplier who can restock in summer'])},then:['記下來：她怕的是賣得好的時候沒有貨。補貨時間，比單價重要。','Write it down: her fear is empty shelves when it sells. Restock time matters more than the unit price.']},
   {id:'year',say:['「你們一年會補幾次貨？」','“How many times a year will you reorder?”'],face:'neutral',he:['還沒有開始賣，我不好先說。','We have not started selling it, so I cannot really say.'],score:{reorder:guess(2,['她不敢先答應，原因也還不知道','She would not commit, and you do not know why'])},then:['第一批還沒賣，就問第二批，她只能閃開。','You asked about the second order before the first. She could only step aside.']},
   {id:'boast',say:['「這款一定會大賣。」','“This one will sell very well.”'],face:'neutral',he:['希望如此。','I hope so.'],score:{},cause:['你替她保證會大賣，就聽不到她真正擔心的事。','You promised it would sell, so you never heard what worries her.'],then:['「希望如此」，是她最客氣的「我不相信」。','“I hope so” is her most polite way of saying she does not believe it.']}]},
 {id:'first',name:['第一單和付款','First order and payment'],ask:['店內討論過了。她把條件一次說完。','The shop has talked. She gives you everything at once.'],
  why:['她說得很客氣，但裡面有一個付款條件，不要漏聽。','She says it kindly, but there is a payment term in it. Do not miss it.'],
  he:()=>['neutral',['第一次想先進 120 個，兩個顏色。付款的話，我們是月底結算，下個月底付。這樣方便嗎？','For a first order we would like 120, in two colours. We close our books at the end of the month and pay at the end of the next. Would that be all right?']],
  picks:s=>[
   {id:'split',say:['「120 個、兩個顏色，我寫進書面。第一單請先付款再出貨，第二單起，我們再談月結。」','“120 in two colours goes into writing. For the first order, payment before shipping. From the second, we can talk about monthly terms.”'],face:'open',he:['我問一下會計。第一次的話，應該可以。','Let me ask our accountant. For a first order it should be fine.'],
    score:{volume:s.pieces===300?known(3,['她要 120 個，工廠還要確認能不能分批','She wants 120. The factory must confirm a split']):known(5,['120 個、兩個顏色，剛好是你能做的','120 in two colours is what you can make']),pay:known(4,['第一單先付款，月結以後再談','Paid before the first shipment. Monthly terms later'])},check:true,then:['你聽到那個付款條件了，也給了她一個好開口的理由。','You heard the payment term, and gave her a reason she can pass on.']},
   {id:'yes',say:['「都沒問題，照您的方式。」','“No problem at all. Whatever suits you.”'],face:'neutral',he:['謝謝您。那就麻煩您了。','Thank you. Then I will leave it with you.'],debt:s.pieces===300||!s.mixed?['lot','pay']:'pay',
    score:{volume:s.pieces===300||!s.mixed?guess(2,['你答應了，但工廠不是這樣做的','You agreed, but that is not how the factory works']):known(4,['120 個、兩個顏色，做得到','120 in two colours, which you can make']),pay:guess(1,['貨先到，錢最久要等兩個月，也沒查過信用','Goods first, money up to two months later, and no credit check'])},then:['月底結、下個月底付：貨出去以後，最久要等兩個月才收到錢。','Close this month, pay next month: you may wait up to two months for your money.']},
   {id:'ask',say:['「月結可以談，我先查一下信用。數量和顏色，週三前書面回您。」','“Monthly terms are possible after a credit check. Quantity and colours in writing by Wednesday.”'],face:'open',he:['好的。需要公司資料的話，請跟我說。','Of course. Please tell me if you need our company details.'],
    score:{volume:s.pieces===300?known(3,['她要 120 個，工廠還要確認能不能分批','She wants 120. The factory must confirm a split']):known(4,['120 個、兩個顏色，書面確認中','120 in two colours, being confirmed in writing']),pay:guess(3,['她願意給資料，信用還沒查完','She will share details. The check is not finished'])},then:['她主動說要給資料。這比「沒問題」更讓人放心。','She offered her company details. That is worth more than “no problem”.']}]}
]
const DEBT={
  colour:()=>['您說每個顏色幾個都可以。可是昨天的書面上，寫著每色最少 60 個…','You said any number per colour was fine. But the paper you sent yesterday says at least 60 each…'],
  lot:()=>['120 個、兩個顏色，我已經跟店長說可以了。現在說不行，我有點為難。','I already told my manager 120 in two colours was fine. If it is not, I am in a difficult position.'],pay:()=>['','']}
const DEBTCAUSE={
  colour:['第 5 步：工廠還沒確認，就說每色幾個都可以。','Step 5: you said any number per colour before the factory confirmed.'],
  lot:['第 7 步：工廠做不到的數量或顏色，你先答應了。','Step 7: you agreed to a quantity or colours the factory cannot do.'],
  pay:['第 7 步：沒查信用，就答應下個月底付款。','Step 7: you agreed to payment at the end of the next month without a credit check.']}
const END={
  up:{face:'open',title:['她要拿給店長看了','She is taking it to her manager'],he:['書面收到了，很清楚。這週五開會，我會提出來。下週一給您回覆。','I have your letter, and it is very clear. I will bring it up at our meeting this Friday and reply on Monday.'],note:['這還不是訂單。但是她給了日期。她給日期，比她說喜歡更重要。','This is not an order yet. But she gave you a date. From her, a date means more than “I like it”.']},
  wait:{face:'neutral',title:['她說「再跟您聯絡」','She says she will be in touch'],he:['謝謝您。我們內部再討論一下，之後再跟您聯絡。','Thank you. We will discuss it a little more and be in touch.'],note:['聽起來像好消息，其實沒有日期。過一週，帶一個新的答案再去問一次。','It sounds like good news, but there is no date. Go back in a week with one new answer.']},
  stop:{face:'skeptical',title:['她很客氣地停下來','She stops, very politely'],he:['真的很謝謝您。這次時間上有點趕，希望以後有機會合作。','Thank you so much. The timing is a little tight for us. I hope we can work together another time.'],note:['她不會說「不」。「希望以後有機會」就是這次不行。','She will not say no. “Another time” means not this time.']}}
const OTHERS=[
  {name:'Daypack Tails',role:['寵物用品連鎖','Pet supply chain'],score:{fit:3,volume:2,power:null,pay:null,reorder:3,reach:2},why:['店多，但是第一批的量你接不住，上架由誰核准也不知道。先放第二。','Many shops, but the first lot is too large for you and nobody knows who approves new goods. Second.']},
  {name:'Harbour Whisker',role:['進口商','Importer'],score:{fit:2,volume:3,power:null,pay:null,reorder:2,reach:2},why:['已經代理別的牌子。先問能不能加新廠，再談別的。','It already represents other brands. Ask if it can add a new maker before anything else.']}]
const SELF={go:['她給了日期，也告訴你店長會問什麼。','She gave you a date, and told you what her manager will ask.'],hold:['有一個角太低，先放下。改問 Harbour Whisker：你們能不能加新的製造商？','One corner is too low, so set her aside. Ask Harbour Whisker next: can you take on a new maker?'],ask:['角比另外兩家多，也知道下一句要問什麼。','More corners than the other two, and you know what to ask next.']}
const facts=s=>[
  [['最在意','Cares most about'],'known',['顏色能不能比較，賣完多久補得到貨。','Colours she can compare, and how fast she can restock.']],
  [['最怕','Fears most'],s.scar?'known':'none',s.scar?['賣得最好的時候沒有貨。去年夏天，她等了兩個月。','Empty shelves when it sells best. Last summer she waited two months.']:['沒有問到。下次問：「之前的商品，有沒有哪裡讓您為難？」','You did not find out. Next time ask: “Was there anything that made it difficult for you before?”']],
  [['一次買多少','How much at once'],'known',['第一次 120 個，分兩個顏色。','120 for a first order, in two colours.']],
  [['千萬別說','Never say'],'known',['「沒問題，都可以。」她會更擔心。','“No problem, anything is fine.” It makes her worry more.']],
  [['什麼時候放下她','When to let go'],'guess',['書面給了，兩次開會後都沒有日期。客氣地問最後一次，再把時間給下一家。','She has your letter and there is still no date after two meetings. Ask politely one last time, then move on.']]]
const gear=s=>[
  {id:'restock',on:!!s.scar,name:['每色最低量和補貨時間','Minimum per colour and restock time'],who:'ai',file:'restock',why:['她去年夏天等了兩個月。這一張放最前面。','She waited two months last summer. Put this sheet first.']},
  {id:'director',on:(s.score.power?.v??0)>=3,name:['給店內討論的一頁','One page for the shop meeting'],who:'ai',file:'director',why:['店長問價格和補貨，門市問顏色。照這個順序寫，幫她說明。','The manager asks about price and restocking, the staff about colours. Write it in that order to help her.']},
  {id:'colours',on:true,name:['兩個顏色的樣品','Samples in two colours'],who:'you',why:['一個素一點，一個亮一點。她要看到實際的顏色，才敢決定。','One quiet and one bright. She needs to see the real colours before she decides.']},
  {id:'restock2',on:!s.scar,name:['每色最低量和補貨時間','Minimum per colour and restock time'],who:'ai',file:'restock',why:['她問過，要用書面回。日期不確定就寫不確定。','She asked, and wants it in writing. If a date is not certain, say so.']},
  {id:'quote',on:true,name:['報價單','Quotation'],who:'ai',file:'quote',link:l=>`../fob-or-cif/?lang=${l}`,linkName:['FOB 還是 CIF？','FOB or CIF?'],why:['最後才拿出來。第一單怎麼付、第二單什麼時候再談，都寫上去。','Bring it out last. Write how the first order is paid and when you will talk again about the second.']}].filter(x=>x.on)
export default {id:'jp',BUYER,START,STEPS,DEBT,DEBTCAUSE,END,OTHERS,SELF,facts,gear,last:['「店長看過以後，最想再確認哪一點？」','“After your manager reads it, what will she want to check?”']}
