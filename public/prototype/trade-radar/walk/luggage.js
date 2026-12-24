// US carry-on cases: Ray Coleman of Aster Reach. A made-up buyer, scripted in advance. Dry humour, thirty years of wheels.
// His question is never "is it good" but "what happens when it breaks". Every text is [中文, English].
const known=(v,why)=>({v,by:'known',why}),guess=(v,why)=>({v,by:'guess',why})
const BUYER={name:'Ray Coleman',company:'Aster Reach',portrait:'../coleman',role:['美國 · 自有品牌行李箱採購總監','Sourcing director, private-label luggage · United States'],kind:['自有品牌','Private label'],
  product:['登機箱，賣到美國','Carry-on cases to the United States']}
const START={pieces:300,report:true}
const STEPS=[
 {id:'offer',name:['我拿得出什麼','What I can show'],ask:['先說實話：你現在拿得出什麼？','Be honest first: what can you show today?'],
  why:['箱子漂亮，大家都有。他要看的是輪子。','Everyone has a good-looking case. He looks at the wheels.'],
  picks:()=>[
   {id:'ready',say:['300 個起，有輪子和拉桿的測試報告','From 300, with a wheel and handle test'],set:{pieces:300,report:true},score:{fit:guess(4,['有報告，還不知道尺寸他收不收','There is a test. Not yet known if the size works for him']),volume:guess(3,['300 個，不知道他第一次敢不敢收','300. Not known if he would take that many at first'])},then:['好。大部分的人寄型錄，你寄得出報告。','Good. Most people send a catalogue. You can send a test.']},
   {id:'later',say:['300 個起，報告還沒做','From 300, no test yet'],set:{pieces:300,report:false},score:{fit:guess(2,['沒有測試，他會一直問輪子','No test, so he will keep asking about the wheels']),volume:guess(3,['300 個，不知道他第一次敢不敢收','300. Not known if he would take that many at first'])},then:['先去問實驗室：測哪些項目、要多久。這一題躲不掉。','Ask a lab what the test covers and how long it takes. You cannot avoid this one.']},
   {id:'box',say:['要滿一個貨櫃才做，有報告','A full container only, with a test'],set:{pieces:0,report:true},score:{fit:guess(4,['有報告，還不知道尺寸他收不收','There is a test. Not yet known if the size works for him']),volume:guess(1,['第一次就要一整櫃，他不會拿來試','A whole container is too much for a first try'])},then:['先問工廠：少做一點，一個貴多少？不然最後一關會卡住。','Ask the factory now what a smaller run costs per case. Otherwise the last gate gets stuck.']}]},
 {id:'route',name:['先找哪一種','Which kind first'],ask:['三種買家，先找誰？','Three kinds of buyer. Who first?'],
  why:['想一想：箱子壞了，電話會打到哪裡？','Think of it this way: when a case breaks, whose phone rings?'],
  picks:()=>[
   {id:'label',say:['自有品牌：Aster Reach','A private label: Aster Reach'],score:{reach:guess(2,['官網找得到採購信箱，還沒寫信','Its site shows a buying address. No contact yet'])},then:['對。箱子上是他的名字，壞了都回到他那裡，所以他最在乎售後。','Right. His name is on the case, so every broken one comes back to him. Nobody cares more about after-sales.']},
   {id:'importer',say:['進口商：Lake Circuit','An importer: Lake Circuit'],score:{reach:guess(2,['官網找得到採購信箱，還沒寫信','Its site shows a buying address. No contact yet'])},then:['他收得多，也有地方放備品，可是要先弄清楚他收哪些尺寸。我們先看 Aster Reach。','He takes more and can store parts, but you must find out which sizes he imports. Let us look at Aster Reach first.']},
   {id:'kit',say:['商旅贈品：Mesa Roam','Travel gifts: Mesa Roam'],score:{reach:guess(2,['官網找得到採購信箱，還沒寫信','Its site shows a buying address. No contact yet'])},then:['贈品多半只做一次，壞了整個換掉。要長期的生意，我們先看 Aster Reach。','A gift is usually a single order and gets replaced whole. For lasting business, let us look at Aster Reach first.']}]},
 {id:'power',name:['誰會看你的報價','Who reads your offer'],ask:['Ray 回信了。你想知道還有誰會看，怎麼問？','Ray has replied. You want to know who else will look. How do you ask?'],
  why:['簽字的人，和每天接客訴的人，常常不是同一個。','The person who signs and the person who takes the complaints are often not the same.'],
  he:()=>['neutral',['箱子很漂亮。我拉過很多漂亮的箱子，一路都好好的，直到輪子掉在機場。','Good-looking case. I have pulled a lot of good-looking cases, right up until a wheel came off in the airport.']],
  picks:()=>[
   {id:'who',say:['「除了您，還有誰會看這份資料？」','“Besides you, who else will read this?”'],face:'open',he:['我的客服主管。箱子壞了，電話是客服在接。最後由副總簽字，我負責提。','My head of service. When a case breaks, that is the phone that rings. The vice president signs, and I make the case for it.'],score:{power:known(4,['他能提案；副總簽字，客服主管會看','He proposes, the vice president signs, service reads it'])},then:['多問到一個人：客服主管。你的資料要連客服也看得懂。','You found one more reader: the head of service. Write so that service can use it too.']},
   {id:'you',say:['「您能決定嗎？」','“Can you decide?”'],face:'skeptical',he:['我能決定要不要繼續看下去。','I can decide whether to keep reading.'],score:{power:guess(2,['他閃開了，可能還要別人簽字','He dodged it. Someone else may have to sign'])},then:['他用一句玩笑擋掉了。這題換個問法才有答案。','He turned it into a joke. Ask it another way to get an answer.']},
   {id:'skip',say:['先不問，把型錄寄過去','Do not ask, just send the catalogue'],face:'neutral',he:['型錄收到了。照片拍得不錯。','Got the catalogue. Nice photographs.'],score:{},cause:['沒問還有誰會看，資料裡就少了客服最需要的那一頁。','You never asked who else would read it, so the page the service desk needed was missing.'],then:['他只稱讚照片，這不是好消息。','He only praised the photographs. That is not good news.']}]},
 {id:'scar',name:['壞掉的都去哪了','Where the broken ones go'],ask:['你想知道他吃過什麼虧。怎麼開口？','You want to know what has hurt him before. How do you begin?'],
  why:['他說笑話，是因為真的發生過。','He jokes about it because it really happened.'],
  picks:()=>[
   {id:'before',say:['「現在輪子壞了，你們怎麼處理？」','“What do you do today when a wheel breaks?”'],face:'open',he:['寄一個新箱子過去。比輪子、郵資，再加我的午餐還貴。上一家說備品「隨時可以寄」，我等了七個星期。','We mail out a whole new case. It costs more than the wheel, the postage and my lunch put together. The last supplier said parts could go out “any time”. I waited seven weeks.'],set:{scar:true},score:{reorder:guess(4,['上一家補零件太慢，他想換一家配合得久的','The last supplier was slow with parts. He wants one he can stay with'])},then:['記下來：他怕的不是壞，是壞了以後沒有人理。','Write it down: he is not afraid of a broken wheel. He is afraid of nobody answering.']},
   {id:'source',say:['「你們一年退貨多少？」','“How many cases come back each year?”'],face:'skeptical',he:['夠我養一個客服部門。數字我留著自己看。','Enough to keep a service desk busy. The number stays with me.'],score:{reorder:guess(2,['還不知道他為什麼想換供應商','You still do not know why he would change supplier'])},then:['第一次談就要數字，他不會給。先問怎麼處理，再問多少。','Too early for a number. Ask how they handle it first, then how many.']},
   {id:'boast',say:['「我們的輪子不會壞。」','“Our wheels do not break.”'],face:'skeptical',he:['我做行李箱三十年，沒見過不會壞的輪子。','Thirty years in luggage, and I have never met a wheel that could not break.'],score:{},cause:['說輪子不會壞，他就不再告訴你以前發生過什麼。','You said the wheels never break, so he stopped telling you what had happened before.'],then:['這句話，他抽屜裡收了好幾個。','He has heard that one before. Several times.']}]},
 {id:'size',name:['尺寸和測試','Size and test'],ask:['他拿出捲尺了。你怎麼回？','He has a tape measure out. What do you say?'],
  why:['差半吋，登機箱就變成託運箱。','Half an inch turns a carry-on into checked luggage.'],
  he:s=>s.report?['neutral',['登機門旁邊有個量行李的框。你量的時候，輪子和把手有算進去嗎？','There is a metal frame by the gate. When you measured it, were the wheels and handle included?']]:['skeptical',['我直接翻輪子測試那一頁。翻了兩遍，怕自己漏看。我漏了嗎？','I went straight to the wheel test. Then I looked again, in case I had missed a page. Did I?']],
  picks:s=>[
   {id:'check',say:s.report?['「我重新量，輪子和把手都算，連捲尺一起拍照，週五前給您。」','“I will measure again with the wheels and handle, and send a photo with the tape on it by Friday.”']:['「您沒漏，是還沒做。我去問實驗室，週五前告訴您哪天會有。」','“You did not. There is none yet. I will ask a lab and tell you the date by Friday.”'],face:'open',he:['這是老實話。老實話，就好談。','That is an honest answer. I can work with honest.'],
    score:{fit:s.report?known(4,['有報告，也答應補一張帶捲尺的照片','A test, and a photo with the tape is on its way']):known(3,['還沒有測試，但他知道哪天會有','No test yet, but he has a date']),reach:known(4,['有問有答，也約好週五','He answers, and there is a date: Friday'])},then:['一張有捲尺的照片，比十句「符合規定」有用。','One photo with a tape measure beats ten lines saying it complies.']},
   {id:'ask',say:['「您用哪一個上限？」','“Which limit do you go by?”'],face:'open',he:['22 × 14 × 9 吋，輪子和把手都算。美國幾家大航空公布的都是這個。','22 by 14 by 9 inches, wheels and handle included. That is what the big US airlines publish.'],
    score:{fit:s.report?known(4,['知道他用哪個尺寸驗收','You know the size he checks against']):known(3,['知道尺寸了，測試還沒有','You know the size. The test is still missing']),reach:known(4,['他願意把標準告訴你','He took the time to give you his standard'])},then:['拿到他的尺了。量之前，先跟他用同一把。','Now you have his ruler. Use the same one before you measure.']},
   {id:'promise',say:['「差一點點而已，登機門不會量。」','“It is close enough. Nobody checks at the gate.”'],face:'skeptical',he:['你趕飛機那天，他們就會量。到底超出幾吋？','They check on the day you are running late. How much is it over? In inches.'],debt:'size',
    score:{fit:guess(2,['超出多少沒說，他要看到數字','You did not say how far over. He wants the number']),reach:known(3,['還會回，但開始防著你','Still answering, but on his guard'])},then:['這句話會在每一個被攔下來的客人那裡，再還一次。','Every customer stopped at the gate will pay for that sentence again.']}]},
 {id:'after',name:['壞了誰負責','When it breaks'],ask:['他說，報價單上少了一行。','He says one line is missing from your quote.'],
  why:['這是他真正的問題。前面幾步，都是為了走到這裡。','This is his real question. Everything before was leading here.'],
  he:()=>['neutral',['客人在丹佛壞了一個輪子。誰去找零件？誰去寄？運費誰出？','A customer breaks a wheel in Denver. Who finds the part, who mails it, and who pays the postage?']],
  picks:s=>[
   {id:'page',say:['「備品跟第一批貨一起到，放您倉庫。哪些有保、保多久、運費誰付，我寫成一頁。」','“Spare parts arrive with the first order and stay in your warehouse. What is covered, for how long and who pays postage goes on one page.”'],face:'open',he:['寫一頁就好。我的客服要一邊被罵，一邊看那張紙。','Keep it to one page. My service desk has to read it while somebody is shouting at them.'],set:{page:true},check:true,
    score:s.report&&!s.debts.includes('size')?{fit:known(5,['尺寸、測試和售後都有答案了','Size, test and after-sales all have an answer'])}:{},then:['備品要附幾組、放哪裡，回去先跟工廠算好，再寫進那一頁。','Work out with the factory how many spare sets to send and what they cost before you write the page.']},
   {id:'free',say:['「任何零件，隨時免費寄。」','“Any part, any time, free.”'],face:'neutral',he:['免費，這兩個字很好聽。是免費送到客人家，還是免費送到你們工廠門口？','Free is a fine word. Free to my customer’s front door, or free as far as your factory gate?'],debt:'free',score:{},then:['上一家也是這樣說的。先記著。','That is what the last supplier said. Remember it.']},
   {id:'wont',say:['「先賣賣看，壞的應該很少。」','“Let us sell some first. Very few should break.”'],face:'skeptical',he:['「很少」要寄到哪個地址？','And which address do the very few go to?'],cause:['他問壞了誰負責，你沒有回答。','He asked who is responsible when it breaks, and you did not answer.'],score:{},then:['他問的是流程，不是機率。','He asked about a process, not about odds.']}]},
 {id:'first',name:['第一單和付款','First order and payment'],ask:['他開條件了，兩件事一起說。','He names his terms, two at once.'],
  why:['數量和付款一起來的時候，分開回答。','When quantity and payment come together, answer them one at a time.'],
  he:()=>['neutral',['先寄兩個箱子和一袋備品，我來拉。沒問題的話，第一單 150 個，賣完再付。','Send me two cases and a bag of spares, and I will do the pulling. If they hold up: 150 for the first order, and we pay once they are sold.']],
  picks:s=>[
   {id:'split',say:['「150 個我問工廠，週二回您。付款分開談：第一單訂金 30%，出貨前付清。」','“I will ask the factory about 150 and reply by Tuesday. Payment is separate: 30% deposit, the rest before shipping on the first order.”'],face:'open',he:['第一單可以。備品要是真的跟著箱子到，第二單再來談付款。','Fine for the first one. If the spares really arrive with the cases, we will talk about payment again on the second.'],
    score:{volume:s.pieces?known(3,['150 個比你的起訂量少，工廠確認中','150 is under your minimum, and the factory is checking']):known(2,['工廠只做整櫃，150 個差太多','The factory only makes full containers. 150 is far too few']),pay:known(4,['第一單出貨前付清','Paid before shipping on the first order'])},check:true,then:['兩件事，兩個答案。沒有一口答應，也沒有關門。','Two questions, two answers. Nothing agreed too fast, and no door closed.']},
   {id:'yes',say:['「150 個可以，賣完再付也沒問題。」','“150 is fine, and paying after they sell is no problem.”'],face:'neutral',he:['你答應得真快。我開始擔心那些輪子了。','That was quick. Now I am worried about the wheels.'],debt:['lot','pay'],
    score:{volume:guess(2,['工廠還不知道，你就答應了','You agreed before the factory knew']),pay:guess(1,['賣不完就收不到錢，風險都在你','If they do not sell, you are not paid. The risk is all yours'])},then:['「賣完再付」，等於你出錢幫他開店。','“Pay when sold” means you are paying to stock his shop.']},
   {id:'push',say:['「一個貨櫃比較划算，要不要直接走一櫃？」','“A container is better value. Shall we do a full one?”'],face:'skeptical',he:['用一個貨櫃來測輪子，太貴了。','A container is an expensive way to test a wheel.'],cause:['他要先試兩個箱子，你要他先買一櫃。','He wanted to try two cases. You asked him to buy a container.'],
    score:{volume:known(2,['他只想先試一點，你要他買整櫃','He wants a small trial and you asked for a container'])},then:['他連兩個箱子都還沒拉過。付款也還沒談到。','He has not pulled a single case yet, and payment never came up.']}]}
]
const DEBT={
  size:()=>['你說登機門不會量。我請人拿去量了，放不進去。','You said nobody checks at the gate. I had it checked. It does not go in.'],
  free:()=>['你說零件隨時免費寄。我問了三次「從哪裡寄」，還在等。','You said any part, any time, free. I have asked three times where it ships from. Still waiting.'],
  lot:()=>['你答應 150 個。你們工廠今天說不能做。','You agreed to 150. Today your factory says no.'],pay:()=>['','']}
const DEBTCAUSE={
  size:['第 5 步：尺寸超出，卻說「登機門不會量」。','Step 5: the case was too big, and you said nobody checks.'],
  free:['第 6 步：還沒算成本，就答應免費寄零件。','Step 6: you promised free parts before working out the cost.'],
  lot:['第 7 步：工廠還不知道，就答應 150 個。','Step 7: you agreed to 150 before the factory knew.'],
  pay:['第 7 步：答應賣完再付，錢都壓在你身上。','Step 7: you agreed to be paid only after they sell.']}
const END={
  up:{face:'open',title:['他要拿去拉拉看了','He is going to pull it himself'],he:['箱子和備品寄來，我拉兩個星期。那一頁我會先給客服主管看。看完，我再跟副總提。','Send the cases and the spares. I will pull them for two weeks. My head of service gets the one page first. Then I take it upstairs.'],note:['這還不是訂單。但是他要花兩個星期試你的箱子，沒興趣的人不會這樣做。','This is not an order yet. But he is giving your case two weeks, and nobody does that without interest.']},
  wait:{face:'neutral',title:['他把型錄收進抽屜','Your catalogue goes in the drawer'],he:['東西不錯。等你把剛才那幾題想好，再打給我。','Nice product. Call me when you have thought about those questions.'],note:['他沒有拒絕，還告訴你差在哪裡。回去補齊，可以再打一次。','He did not say no, and he told you what is missing. Fill it in and call again.']},
  stop:{face:'skeptical',title:['他拉開抽屜','He opens a drawer'],he:['上一位也是這樣跟我說的。人很好。他的輪子，我抽屜裡還留著。','That is what the last fellow told me. Nice fellow. I still keep his wheels in a drawer.'],note:['不是箱子不好，是壞了以後的事沒有答案。','Nothing wrong with the case. There was no answer for what comes after.']}}
const OTHERS=[
  {name:'Lake Circuit',role:['進口商','Importer'],score:{fit:3,volume:4,power:null,pay:null,reorder:3,reach:2},why:['收得多，也放得下備品，但還不知道他進口哪些尺寸。先放第二。','Takes more and can store parts, but nobody knows which sizes it imports. Second.']},
  {name:'Mesa Roam',role:['商旅贈品','Travel gifts'],score:{fit:3,volume:3,power:null,pay:null,reorder:1,reach:2},why:['多半只做一次。可以接，但不要為它改你的售後。','Usually a single order. Worth taking, but do not rebuild your after-sales for it.']}]
const SELF={go:['他問的你都有答案，連壞了以後也有。','You answered everything he asked, even what comes after it breaks.'],hold:['有一個角太低，先放下。改問 Lake Circuit：你們進口哪些尺寸？','One corner is too low, so set him aside. Ask Lake Circuit next: which sizes do you import?'],ask:['角比另外兩家多，也知道下一句要問什麼。','More corners than the other two, and you know what to ask next.']}
const facts=s=>[
  [['最在意','Cares most about'],'known',['輪子、拉桿，還有壞了以後誰處理。顏色排最後。','Wheels, the handle, and who deals with it when they break. Colour comes last.']],
  [['最怕','Fears most'],s.scar?'known':'none',s.scar?['壞了沒有人理。上一家的零件，他等了七個星期。','Nobody answering when it breaks. He waited seven weeks for the last supplier’s parts.']:['沒有問到。下次問：「現在輪子壞了，你們怎麼處理？」','You did not find out. Next time ask: “What do you do today when a wheel breaks?”']],
  [['一次買多少','How much at once'],'known',['先試兩個，再談第一單 150 個。','Two to try, then 150 for a first order.']],
  [['千萬別說','Never say'],'known',['「我們的輪子不會壞。」','“Our wheels do not break.”']],
  [['什麼時候放下他','When to let go'],'guess',['樣品拉完一個月都沒有回；或堅持賣完再付，又不肯付訂金。','No word a month after the trial. Or he insists on paying only after they sell and will not pay a deposit.']]]
const gear=s=>[
  {id:'after',on:true,name:['售後一頁','One page on after-sales'],who:'ai',file:'after',missing:!s.page,why:s.page?['給他的客服看。哪些有保、保多久、運費誰付、找誰。','For his service desk: what is covered, for how long, who pays postage and whom to call.']:['他問了，你還沒有答案。先跟工廠談好備品，再寫這一頁。','He asked and you had no answer. Settle the spares with the factory, then write this page.']},
  {id:'cases',on:true,name:['兩個箱子和一袋備品','Two cases and a bag of spares'],who:'you',why:['他要自己拉。備品袋寫上零件編號，讓他當場換一次。','He will pull them himself. Put part numbers on the spares so he can change one on the spot.']},
  {id:'tape',on:true,name:['有捲尺的照片','A photo with the tape on it'],who:'you',why:['輪子和把手都要入鏡，讓他自己看得到數字。','Show the wheels and handle so he can read the number himself.']},
  {id:'test',on:true,name:['輪子和拉桿測試報告','Wheel and handle test'],who:'you',missing:!s.report,why:s.report?['先圈出測了哪幾項、哪一天測的。','Circle what was tested and on which day.']:['現在還沒有。先問實驗室要多久，寫清楚哪一天會好。','You do not have one yet. Ask the lab how long it takes and write down the day.']},
  {id:'quote',on:true,name:['報價單','Quotation'],who:'ai',file:'quote',link:l=>`../fob-or-cif/?lang=${l}`,linkName:['FOB 還是 CIF？','FOB or CIF?'],why:['最後才拿出來。備品的錢寫成一行，不要藏在單價裡。','Bring it out last. Give the spares their own line instead of hiding them in the price.']}]
export default {id:'us',BUYER,START,STEPS,DEBT,DEBTCAUSE,END,OTHERS,SELF,facts,gear,last:['「客服看完那一頁，還會問什麼？」','“After your service desk reads the page, what else will they ask?”']}
