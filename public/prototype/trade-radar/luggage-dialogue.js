// Ray Coleman's scripted conversation for the US luggage trial. Pure data and logic, not live AI.
// Old-school, dry humour, plenty of stories. He looks at wheels and handles before the shell, and wants to
// know what happens after the sale. One simulated buyer's manner. Every line is [English, 中文]. He never
// places an order, accepts a price or grants approval.
import {runScript} from './buyer-script.js?v=1'

export const KEYS=['fits','none','request','test','size']

const opening={
  fits:[['Good-looking case. I’ve pulled a lot of good-looking cases, right up until a wheel came off in the airport.','箱子很漂亮。我拉過很多漂亮的箱子，一路都好好的，直到輪子掉在機場。'],
    ['You say spare parts come with the order. So when a customer breaks a wheel in Denver, who finds the part, and who mails it?','你說備品會隨貨附上。那客人在丹佛壞了一個輪子，誰去找零件？誰去寄？']],
  none:[['Good-looking case. Now, a customer calls me from the airport with three wheels. What do I send them?','箱子很漂亮。現在有位客人從機場打來，說箱子只剩三個輪子。我要寄什麼給對方？']],
  request:[['Spare parts on request. I like the sound of that. Request from whom, though? And how long does the customer sit there with a three-wheeled case?','壞了再寄，聽起來不錯。那要跟誰開口？客人要抱著三個輪子的箱子等多久？']],
  test:[['I opened your file and went straight to the wheel test. Then I went through it again, in case I’d missed a page. Did I miss a page?','我打開你的資料，直接翻輪子測試。然後又翻了一遍，怕自己漏看一頁。我漏了嗎？']],
  size:[['Nice and roomy. Trouble is, there’s a metal frame by the gate, and this one won’t go in. When you measured it, were the wheels on?','夠大，很能裝。麻煩的是，登機門旁邊有個量行李的框，這個放不進去。你量的時候，輪子有算進去嗎？']]
}

const first={
  fits:{
    check:['I’d rather not guess. I’ll ask the factory how the spares are packed and labelled, and work out who mails them.','我不想亂猜。我去問工廠備品怎麼包、怎麼標示，再想清楚由誰寄。'],
    ask:['What do you do today when a wheel breaks?','現在輪子壞了，你們怎麼處理？'],
    promise:['Honestly, they won’t break. The quality is excellent.','說真的，不會壞，品質非常好。']
  },
  none:{
    check:['Right now, I have nothing to send. I’ll ask the factory for a price on spare wheels and handles.','目前我沒有東西可以寄。我去問工廠，輪子和拉桿的備品怎麼報價。'],
    ask:['Which part comes back to you most often?','你們最常收到哪個部位的退件？'],
    promise:['That won’t happen. Our wheels don’t come off.','不會有這種事，我們的輪子不會掉。']
  },
  request:{
    check:['I’ll ask the factory two things: where the parts are kept, and how long they take to reach the US.','我問工廠兩件事：零件放在哪裡，寄到美國要多久。'],
    ask:['How long will your customers wait for a part?','你們的客人願意等零件等多久？'],
    promise:['Any part, any time. We’ll send it free.','哪個零件都行，隨時免費寄。']
  },
  test:{
    check:['You didn’t. There isn’t one yet. I’ll ask a lab what a wheel and handle test covers, and how long it takes.','你沒漏，是還沒有。我去問實驗室，輪子和拉桿測試包含哪些項目、要多久。'],
    ask:['Which would you look at first: wheels, handle or a drop test?','你會先看哪一項：輪子、拉桿，還是摔落？'],
    promise:['The wheels are fine. We’ve never had a complaint.','輪子沒問題，我們從來沒有客訴。']
  },
  size:{
    check:['I’ll measure it again, wheels and handle included, and send you a photo with the tape on it.','我重新量一次，輪子和把手都算進去，連捲尺一起拍給你。'],
    ask:['Do you only need a carry-on, or is there room for a checked size?','你只要登機尺寸，還是也收託運的大箱子？'],
    promise:['It’s close enough. Nobody checks at the gate.','差一點點而已，登機門不會量。']
  }
}

const WONT_BREAK=['Thirty years in luggage, and I’ve never met a wheel that couldn’t break. So let’s say one does. Who pays the postage?','我做行李箱三十年，沒見過不會壞的輪子。所以，就當它壞了。郵資誰付？']
const PRESSED={
  fits:WONT_BREAK,
  none:WONT_BREAK,
  request:['Free is a fine word. Free to my customer’s front door, or free as far as your factory gate?','免費，這兩個字很好聽。是免費送到客人家門口，還是免費送到你們工廠門口？'],
  test:['Never had a complaint. That’s something. Do your customers have a number to call?','從來沒有客訴，不簡單。那你們的客人，有電話可以打嗎？'],
  size:['They check on the day you’re running late. How much is it over? In inches.','你趕飛機那天，他們就會量。到底超出幾吋？']
}
const ANSWER={
  fits:['Today? We mail out a whole new case. That costs more than the wheel, the postage and my lunch put together.','現在？我們直接寄一個新箱子。比輪子、郵資，再加我的午餐還貴。'],
  none:['Wheels. Then the pull handle. Then the zipper. Nobody has ever sent one back over the colour.','輪子，再來是拉桿，再來是拉鍊。從來沒有人因為顏色退貨。'],
  request:['About as long as it takes to write a bad review.','大概就是寫一則負評的時間。'],
  test:['Wheels first. Handle second. Drop it last, if there’s anything left to drop.','先看輪子，再看拉桿。最後才摔，如果還有東西可以摔的話。'],
  size:['Carry-on. A checked case is a different conversation, and not one I’m having today.','登機尺寸。託運箱是另一個話題，今天先不談。']
}
const POSTAGE=['Now, the part nobody puts on the quote. Who pays to ship a replacement, and for how long?','接下來是報價單上都沒人寫的事。換零件的運費誰出？保多久？']
const second=(key,pick)=>pick==='promise'?[PRESSED[key]]
  :pick==='ask'?[ANSWER[key],POSTAGE]
  :[['That’s an honest answer. I can work with honest.','這是老實話。老實話，就好談。'],POSTAGE]

const steady={
  date:['I’ll put it on one page by Friday: which parts are covered, for how long, and who pays the postage. If the factory hasn’t confirmed something, the page will say so.','週五前我寫成一頁：保哪些零件、保多久、郵資誰付。工廠還沒確認的，我會註明。'],
  vague:['Don’t worry, we always look after our customers.','放心，我們一向很照顧客戶。'],
  push:['Let’s start with one container and see how they hold up.','我們先走一個貨櫃，看看耐不耐用。']
}
const promised={
  correct:['You’re right, I said that too fast. I don’t have the facts yet. I’ll ask the factory, then tell you what’s covered and what isn’t.','你說得對，我講得太快了，手上還沒有依據。我去問工廠，再告訴你哪些有保、哪些沒有。'],
  insist:['Really, you won’t have any trouble with these.','真的，這批不會給你添麻煩。'],
  push:['Order this week and I’ll throw in some free wheels.','你這星期下單，我多送你一些輪子。']
}

const LAST={
  date:['Friday’s good. Keep it to one page. My service desk has to read it while somebody’s shouting at them.','週五可以，寫一頁就好。我的客服要一邊被罵，一邊看那張紙。'],
  vague:['I’m sure you do. My service desk is still going to need a phone number and a part number.','我相信。不過我的客服還是需要一個電話號碼，和一個零件編號。'],
  push:['A container is an expensive way to test a wheel. Send me two cases and a bag of spares. I’ll do the pulling.','用一個貨櫃來測輪子，太貴了。先寄兩個箱子和一袋備品，我來拉。'],
  correct:['Now we’re talking. I trust a person who tells me what breaks.','這就對了。肯告訴我哪裡會壞的人，我信得過。'],
  insist:['That’s what the last fellow told me. Nice fellow. I still keep his wheels in a drawer.','上一位也是這樣跟我說的。人很好。他的輪子，我抽屜裡還留著。']
}
const last=(key,pick)=>pick!=='pushed'?LAST[pick]
  :key==='fits'||key==='none'?['Free wheels, for a case that doesn’t break? Let’s settle the postage first.','箱子不會壞，還送我輪子？我們先把郵資談清楚。']
    :['Free wheels are nice. You still haven’t answered my question, though. Let’s do that one first.','送輪子很好。不過我剛才那一題，你還沒回答。先談那一題。']

const follow={
  promise:['You promised something you can’t back up yet. Correct that with the buyer first.','你答應了還沒有依據的事。先向買方更正。'],
  insist:['Replace “no trouble” with a page: parts covered, how long, and who pays.','把「不會添麻煩」換成一頁說明：保哪些零件、多久、誰付錢。'],
  vague:['Give the service desk a contact and a part number for each spare.','給客服一個聯絡窗口，每種備品都要有零件編號。'],
  push:['Send two cases and a set of spares before you talk about a container.','先寄兩個箱子和一組備品，再談貨櫃。'],
  date:['Send the one-page after-sales terms by Friday. Mark what the factory has not confirmed.','週五前寄出一頁售後條件，標明工廠還沒確認的部分。'],
  correct:['Ask the factory what is covered, then send two lists: covered and not covered.','問工廠保哪些項目，再分成「有保」和「沒保」兩份寄出。']
}

// Pure: the whole conversation so far. re: {key}
export function luggageConversation(re,picks=[]){
  return runScript({opening,first,second,steady,promised,last,follow},re.key,re.key==='fits'?'neutral':'skeptical',picks)
}
