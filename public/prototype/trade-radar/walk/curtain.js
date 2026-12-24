// Germany, blackout curtains: eight steps with Jens Albrecht of Havel Day. A made-up buyer, scripted in advance.
// Every text is [中文, English]. He never places an order and never accepts a price; at best he takes it further.
// say: what he says, with his face. picks: what you can do. A pick may set scores, leave a debt (something agreed
// before it was confirmed) or a cause (why the talk went the way it did).
import { gear } from './pack.js?v=2'
const known=(v,why)=>({v,by:'known',why}),guess=(v,why)=>({v,by:'guess',why})
export const BUYER={name:'Jens Albrecht',company:'Havel Day',portrait:'../albrecht',kind:['自有品牌','Private label'],role:['柏林 · 窗簾品類經理','Category manager, curtains · Berlin'],
  product:['遮光窗簾，賣到德國','Blackout curtains to Germany']}

// From the offer: his first order is up to 200 a colour, and he wants a wash report before anything else.
const small=s=>s.pieces===400?200:120
export const STEPS=[
 {id:'offer',name:['我能供什麼','What I can supply'],ask:['先說實話：你現在能供到哪裡？','Be honest first: what can you supply today?'],
  why:['底線先想好，後面才不會被他牽著走。','Know your line now, so he does not draw it for you later.'],
  picks:()=>[
   {id:'ready',say:['每色 200 片，洗滌報告有了','200 a colour, with a wash report'],set:{pieces:200,report:true},score:{fit:guess(4,['有報告，但還不知道測的是不是他要的','There is a report. Not yet known if it covers what he wants']),volume:guess(4,['200 片，剛好在他第一次能收的範圍','200 is just inside what he takes for a first order'])},then:['很好，這是最容易開始談的組合。','Good. This is the easiest place to start.']},
   {id:'later',say:['每色 200 片，報告還沒做','200 a colour, no report yet'],set:{pieces:200,report:false},score:{fit:guess(2,['還沒有報告，他多半不會往下看','No report yet. He will probably not read on']),volume:guess(4,['200 片，剛好在他第一次能收的範圍','200 is just inside what he takes for a first order'])},then:['先把送測排進去。沒有報告，談再多都會卡在這裡。','Book the test now. Without the report, every talk stops there.']},
   {id:'big',say:['每色 400 片，洗滌報告有了','400 a colour, with a wash report'],set:{pieces:400,report:true},score:{fit:guess(4,['有報告，但還不知道測的是不是他要的','There is a report. Not yet known if it covers what he wants']),volume:guess(1,['400 片太多，他第一次大約只收 200','400 is too many. He takes about 200 at first'])},then:['先問工廠一句：少做幾片，成本差多少？不然第六步會卡住。','Ask the factory now: what would a smaller run cost? Otherwise step six gets stuck.']}]},
 {id:'route',name:['先走哪條路','Which way first'],ask:['三條路，先走哪一條？','Three ways in. Which one first?'],
  why:['不是選最大的，是選你現在接得住的。','Not the biggest one. The one you can handle now.'],
  picks:()=>[
   {id:'label',say:['自有品牌：Havel Day','A private label: Havel Day'],score:{reach:guess(2,['官網找得到採購信箱，還沒寫信','Its site shows a buying address. No contact yet'])},then:['對。它掛自己的牌子，賣得好就要一直補同一款，值得慢慢談。','Right. It sells under its own name, so a good seller has to be restocked. Worth the time.']},
   {id:'importer',say:['進口商：Elbe Loom，量比較大','An importer: Elbe Loom, larger lots'],score:{reach:guess(2,['官網找得到採購信箱，還沒寫信','Its site shows a buying address. No contact yet'])},then:['量大，但他會拿你跟十家比價。第一單先不要從比價開始。我們先看 Havel Day。','Larger, but he will compare you with ten others. Do not start with a price fight. Let us look at Havel Day first.']},
   {id:'hotel',say:['飯店供貨商：Fadenlicht','A hotel supplier: Fadenlicht'],score:{reach:guess(2,['官網找得到採購信箱，還沒寫信','Its site shows a buying address. No contact yet'])},then:['它買的是布，不是做好的窗簾，還可能要阻燃測試。你供的東西對不上。我們先看 Havel Day。','It buys fabric, not finished curtains, and may need a flame test. That is not what you make. Let us look at Havel Day first.']}]},
 {id:'power',name:['誰拍板','Who decides'],ask:['Jens 回信了。你想知道他能不能決定，怎麼問？','Jens has replied. You want to know if he can decide. How do you ask?'],
  why:['跟不能決定的人談到底，會白談一場。','You can talk for months to someone who cannot decide.'],
  he:()=>['neutral',['謝謝您來信。我負責窗簾這個品類，有興趣的話，請先把資料寄來。','Thank you for writing. I look after curtains. If this is of interest, please send the documents first.']],
  picks:()=>[
   {id:'who',say:['「除了您，還有誰會看樣品？」','“Besides you, who else will look at the sample?”'],face:'open',he:['品管會看，採購總監最後決定。由我來提案。','Quality looks at it, and our purchasing director decides. I make the proposal.'],score:{power:known(4,['他能提案；總監拍板，品管要看','He proposes, the director decides, quality checks'])},then:['這一句問到三個人，而且沒有讓他難堪。','One question, three people, and he did not lose face.']},
   {id:'you',say:['「這個案子是您決定嗎？」','“Is this your decision?”'],face:'skeptical',he:['我負責這個品類。其他的，等資料齊了再說。','This is my category. The rest can wait until the documents are complete.'],score:{power:guess(2,['他沒有正面回答，可能還有別人要點頭','He did not answer. Someone else may have to agree'])},then:['太直接了。他沒有說謊，但你也沒有問到。','Too direct. He did not lie, but you did not learn it either.']},
   {id:'skip',say:['先不問，直接寄資料','Do not ask, just send the documents'],face:'neutral',he:['收到，謝謝。','Received, thank you.'],score:{},cause:['沒問誰拍板，報價寄出去以後，不知道卡在誰手上。','You never asked who decides, so you cannot tell where your quote is stuck.'],then:['先記著：這個角還是空的。','Remember that this corner is still empty.']}]},
 {id:'scar',name:['他吃過什麼虧','What went wrong before'],ask:['他願意回你，一定有原因。怎麼問出來？','He replied for a reason. How do you find it?'],
  why:['他會換供應商，多半是上一家讓他難過。知道是什麼，你就知道該先證明什麼。','People change suppliers because the last one hurt them. Know how, and you know what to prove first.'],
  picks:()=>[
   {id:'before',say:['「之前的窗簾，哪裡讓您最頭痛？」','“What gave you the most trouble with curtains before?”'],face:'open',he:['去年有一批，同一組兩片顏色不一樣。客人退貨，我花了三個月處理。','Last year one lot had two panels in a set with different colours. Customers sent them back. It took me three months.'],set:{scar:true},score:{reorder:guess(4,['他在找能長期配合的，不想再出一次事','He wants a supplier to stay with. He does not want that again'])},then:['記下來：他最怕兩片顏色不一樣。之後每次出貨，都先給他看同一缸（同一批染色）的照片。','Write it down: two panels that do not match. Show him a photo from one dye lot before every shipment.']},
   {id:'source',say:['「你們現在跟誰買？」','“Who do you buy from now?”'],face:'skeptical',he:['這個我不方便說。','I would rather not say.'],score:{reorder:guess(2,['不知道他為什麼想換，可能只是比價','You do not know why he wants to change. He may only be comparing prices'])},then:['他不會說的，換你也不會說。問困難，比問名字有用。','He will not tell you, and neither would you. Ask about trouble, not names.']},
   {id:'boast',say:['「我們品質比別家好。」','“Our quality is better than others.”'],face:'skeptical',he:['每一家都這樣說。','Everyone says that.'],score:{},cause:['沒問到他以前吃過什麼虧，後面只能猜他在意什麼。','You never learned what went wrong before, so you had to guess what matters.'],then:['一句自誇，換來一扇關上的門。','One boast, one closed door.']}]},
 {id:'papers',name:['第一次談：文件','First talk: documents'],ask:['他開始問細節了。你怎麼回？','He is asking for details. What do you say?'],
  why:['他先看文件，再談價格。這一步答快了，後面會還。','Documents first, price later. What you say too fast here comes back later.'],
  he:s=>s.report?['neutral',['先問一件事：報告測的是做好的窗簾，還是只有布？','One question first. Was the test done on a finished curtain, or only on the fabric?']]:['skeptical',['談價格之前，先看文件：洗滌測試報告在哪裡？','Before we discuss price: where is the wash test report?']],
  picks:s=>[
   {id:'check',say:s.report?['「我先核對報告，週五前書面回您。」','“Let me check the report. You will have it in writing by Friday.”']:['「還沒做。我今天去排，週五前告訴您哪天會好。」','“Not done yet. I will book it today and tell you the date by Friday.”'],face:'open',he:['週五可以。這樣很清楚。','Friday is fine. That is clear.'],
    score:{fit:s.report?known(4,['週五給他書面，他就願意看樣品','With your written answer on Friday he will look at a sample']):known(3,['還沒有報告，但日期講清楚了','No report yet, but he has a date']),reach:known(4,['兩次都有回，也約好了日期','He answered twice and there is a date'])},then:['你沒有給答案，但給了日期。對他來說，這樣就夠了。','You gave no answer, but you gave a date. For him that is enough.']},
   {id:'ask',say:['「您看報告，會先看哪幾項？」','“Which parts of the report do you look at first?”'],face:'open',he:['測試方法、日期，還有長和寬各縮多少。樣品要跟出貨的是同一款。','The method, the date, and the change in length and width. And the sample must be what you ship.'],
    score:{fit:s.report?known(4,['知道他要看哪三項了，照著補','You know the three things he checks']):known(3,['還沒有報告，但知道要照什麼測','No report yet, but you know how to test']),reach:known(4,['他願意花時間教你','He took the time to explain'])},then:['他等於把考題給你了。','He just gave you the exam questions.']},
   {id:'promise',say:['「什麼都測過了，您放心。」','“Everything has been tested. Do not worry.”'],face:'skeptical',he:['報告上不會寫「什麼都測過」。請寄給我看。','A report never says “everything”. Please send it.'],debt:'report',
    score:{fit:guess(2,['話說得太滿，他要看到才信','You said too much. He believes it when he sees it']),reach:known(3,['還會回，但語氣變冷了','Still answering, but colder'])},then:['先記著這句話。他會記得。','Remember that sentence. He will.']}]},
 {id:'lot',name:['第二次談：數量','Second talk: quantity'],ask:['他想少做一點。你怎麼接？','He wants a smaller order. What do you do?'],
  why:['數量不是只有答應和拒絕兩種。','There is more than yes and no.'],
  he:s=>['neutral',[`樣品可以。第一次合作，我想三個顏色，每色先做 ${small(s)} 片。`,`The sample is fine. For a first order I would like three colours, ${small(s)} pieces each.`]],
  picks:s=>[
   {id:'fewer',say:[`「改成兩個顏色，每色 ${s.pieces===400?300:180} 片，可以嗎？」`,`“Could we do two colours, ${s.pieces===400?300:180} each?”`],face:'open',he:s.pieces===400?['兩個顏色可以。每色 300 還是多了一點，我要問總監。','Two colours is fine. 300 each is still a little high. I must ask the director.']:['可以。灰色和米色先做，深藍下次。','Yes. Grey and beige first, navy next time.'],
    score:{volume:s.pieces===400?known(3,['比他想的多，但他願意去問','More than he wanted, but he will ask']):known(5,['總量一樣是 360 片，每色也接近工廠的底線','The total is still 360 pieces, and each colour is close to the factory minimum'])},check:true,then:s.pieces===400?['顏色少了，每色才湊得起來。回去要跟工廠確認 300 片做不做。','Fewer colours, larger lots. Check with the factory that 300 works.']:['總數沒少，顏色少了，工廠比較好做。180 片還差一點，回去要跟工廠確認。','Same total, fewer colours, easier for the factory. 180 is slightly under your minimum, so check with them.']},
   {id:'yes',say:[`「${small(s)} 片沒問題，現在就可以答應您。」`,`“${small(s)} is no problem. I can agree now.”`],face:'neutral',he:['您答應得很快。工廠確認過了嗎？','That was quick. Has the factory confirmed it?'],debt:'lot',
    score:{volume:guess(2,['你答應了，但工廠還不知道','You agreed. The factory does not know yet'])},then:['又一句先答應的話。記著。','Another promise made too early. Remember it.']},
   {id:'no',say:[`「最少 ${s.pieces} 片，不能再少。」`,`“${s.pieces} is the minimum. We cannot go lower.”`],face:'skeptical',he:['我明白了。那我要再想一想。','I understand. Then I need to think about it.'],cause:['數量直接說不行，沒有給他別的選擇。','You refused the quantity and gave him no other way.'],
    score:{volume:known(2,['他要的比你能做的少，還沒有解法','He wants less than you make, with no way round it yet'])},then:['底線守住了，但門也關了一半。下次多給一個選擇。','You kept your line and half closed the door. Next time offer another way.']}]},
 {id:'pay',name:['第三次談：付款','Third talk: payment'],ask:['最後一關，也是最容易賠錢的一關。','The last gate, and the easiest place to lose money.'],
  why:['第一次合作，你還不知道他付錢準不準。','On a first order you do not know if he pays on time.'],
  he:()=>['neutral',['我們習慣貨到 60 天付款。','We usually pay 60 days after arrival.']],
  picks:()=>[
   {id:'deposit',say:['「第一單先付訂金 30%，出貨前付清。第二單起，我們再談 60 天。」','“For the first order, 30% deposit and the rest before shipping. From the second order we can talk about 60 days.”'],face:'open',he:['第一單可以這樣。第二單我會再提。','That works for the first order. I will raise it again for the second.'],
    score:{pay:known(4,['第一單先收錢，第二單再談','Paid before shipping on the first order, then talk again'])},then:['你沒有拒絕他，只是把順序排好了。','You did not refuse. You only put things in order.']},
   {id:'cover',say:['「可以談 60 天。我先查信用，也問出口信用保險，下週二回您。」','“60 days is possible. Let me check credit and export credit insurance, and reply by next Tuesday.”'],face:'open',he:['合理。需要什麼資料，請告訴我。','Fair enough. Tell me what you need from us.'],
    score:{pay:guess(3,['他願意配合查信用，結果還沒出來','He will help with the credit check. No result yet'])},then:['查了再答應。查完不好看，也還來得及改條件。','Check first, agree later. If it looks bad you can still change the terms.']},
   {id:'open',say:['「60 天可以，沒問題。」','“60 days is fine.”'],face:'neutral',he:['好，謝謝。','Good, thank you.'],debt:'pay',
    score:{pay:guess(1,['沒查信用就答應，錢都壓在你身上','Agreed without a credit check. The money is all at your risk'])},then:['他當然說好。壓力現在全在你這邊。','Of course he said yes. All the pressure is now yours.']}]}
]

// What he brings up again at the end if something was agreed before it was confirmed.
export const DEBT={
  report:s=>s.report?['您說什麼都測過了。報告上寫的是布，不是做好的窗簾。','You said everything had been tested. The report says fabric, not a finished curtain.']:['您說什麼都測過了，可是我一直沒有收到報告。','You said everything had been tested, but I never received a report.'],
  lot:s=>[`您答應每色 ${small(s)} 片。今天又說工廠不能做。`,`You agreed to ${small(s)} a colour. Today you say the factory cannot do it.`],
  pay:()=>['','']}
export const DEBTCAUSE={
  report:['第 5 步：還沒核對，就說「什麼都測過了」。','Step 5: you said “everything has been tested” before checking.'],
  lot:['第 6 步：工廠還不知道，就先答應數量。','Step 6: you agreed to the quantity before the factory knew.'],
  pay:['第 7 步：沒查信用，就答應 60 天。','Step 7: you agreed to 60 days without a credit check.']}
export const END={
  up:{face:'open',title:['他要往上提了','He is taking it to his director'],he:['資料齊了。我這週跟總監提，下週三前給您回覆。','The documents are complete. I will raise it with the director this week and reply by next Wednesday.'],note:['這還不是訂單。但是他知道要替你說什麼。','This is not an order yet. But he knows what to say for you.']},
  wait:{face:'neutral',title:['他說再看看','He says he will think about it'],he:['我需要再看一下。有消息我會跟您聯絡。','I need to look at this again. I will be in touch.'],note:['沒有拒絕，也沒有日期。大部分的生意是停在這裡，不是被拒絕。','No refusal, and no date. Most deals stop here. They are not turned down.']},
  stop:{face:'skeptical',title:['他停在這裡','He stops here'],he:['謝謝您的時間。這次我們先不往下談。','Thank you for your time. We will not go further this time.'],note:['不是價格的問題。','It was not the price.']}}

// Two others from the same search, scored on the same rules from what the sample list shows. Sample data.
export const OTHERS=[
  {name:'Elbe Loom',role:['進口商','Importer'],score:{fit:3,volume:5,power:null,pay:null,reorder:2,reach:2},why:['量最大，但會拿你比價，還不知道誰拍板。先放第二。','The largest lots, but it will compare prices and nobody knows who decides. Second.']},
  {name:'Fadenlicht',role:['飯店供貨商','Hotel supplier'],score:{fit:1,volume:3,power:null,pay:null,reorder:2,reach:2},why:['它買布，不買做好的窗簾。東西對不上，再熟也沒用。','It buys fabric, not finished curtains. If the product does not fit, nothing else helps.']}]
const SELF={go:['六個角都有了，沒有明顯的缺口。','All six corners are covered, with no clear gap.'],hold:['有一個角太低，先放下。改問 Elbe Loom：樣品由誰決定？','One corner is too low, so set him aside. Ask Elbe Loom next: who decides on the sample?'],ask:['角比另外兩家多，也知道下一句要問什麼。','More corners than the other two, and you know what to ask next.']}
// Always in this order: cares about, fears, how much, never say, when to let go.
const facts=s=>{const lot=s.done[5]?.p.id==='fewer',q=s.pieces===400?300:180;return [
  [['最在意','Cares most about'],'known',['洗過會不會變短。先看報告，再談價格。','If it shrinks in the wash. The report first, then the price.']],
  [['最怕','Fears most'],s.scar?'known':'none',s.scar?['同一組兩片顏色不一樣。去年他花了三個月處理。','Two panels in a set that do not match. It cost him three months last year.']:['沒有問到。下次問：「之前哪裡讓您最頭痛？」','You did not find out. Next time ask: “What gave you the most trouble before?”']],
  [['一次買多少','How much at once'],lot?'known':'guess',lot?[`兩個顏色，每色 ${q} 片起談。`,`Two colours, starting around ${q} each.`]:['三個顏色，每色不超過 200 片。','Three colours, no more than 200 each.']],
  [['千萬別說','Never say'],'known',['「什麼都測過了，您放心。」','“Everything has been tested. Do not worry.”']],
  [['什麼時候放下他','When to let go'],'guess',['報告給了，兩週內問兩次都沒有回；或堅持第一單就貨到 60 天，又不肯讓你查信用。','He has the report and does not answer twice in two weeks. Or he insists on 60 days for the first order and will not let you check credit.']]]}
export default {id:'de',BUYER,START:{},STEPS,DEBT,DEBTCAUSE,END,OTHERS,SELF,facts,gear,last:['「總監看樣品的時候，最在意哪一點？」','“When the director looks at the sample, what matters most?”']}
