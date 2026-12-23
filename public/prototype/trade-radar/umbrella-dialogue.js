// Eleanor Shaw's scripted conversation for the UK umbrella desk. Pure data and logic, not live AI.
// She plans backwards from the client's event, so she first separates printing on stock from making a new
// umbrella, then asks who approves two different samples. Polite, precise, and quick to notice what was left
// out. One simulated buyer's manner. Every line is [English, 中文]. She never places an order, accepts a price
// or grants approval. The 100 units are only the enquiry in this scenario.
import {runScript} from './buyer-script.js?v=1'

export const ENQUIRY=100
export const SUPPLIES=['unsure','stock','made']

const opening={
  unsure:[[`Good morning. A client would like the umbrella and a laptop backpack as one welcome gift. When you say ${ENQUIRY}, is that printing on stock, or can the amber trim and the zipped sleeve be made to order as well?`,`早安。客戶想把傘和電腦背包做成一份歡迎禮。您說的 ${ENQUIRY} 把，是現貨加印，還是連琥珀滾邊和拉鍊傘套都能訂製？`]],
  stock:[[`Good morning, and thank you for being clear that this is stock with a printed logo. ${ENQUIRY} sounds manageable. My client did ask for the amber trim, though. Is that something your stock already has?`,`早安，謝謝您先說清楚是現貨加印。${ENQUIRY} 把聽起來做得到。不過客戶有提到琥珀滾邊，您的現貨本來就有嗎？`]],
  made:[[`Good morning. A new umbrella with the amber trim would be lovely. I do have to work backwards from the event, so may I ask what ${ENQUIRY} means for you: the whole run, or the minimum for each colour?`,`早安。新做一把有琥珀滾邊的傘，會很好看。不過我得從活動日往回推，所以想請問，${ENQUIRY} 把對您來說是整批的量，還是每個顏色的最低量？`]]
}

const first={
  unsure:{
    check:['Two different routes, so let me keep them apart. Printing on stock is one. The trim and sleeve would need a new run. I’ll check both.','這是兩條不同的路，我先分開。現貨加印是一條；滾邊和傘套要新做，是另一條。兩條我都去查。'],
    ask:['Which would you rather settle first: the look of the umbrella, or the date everything has to arrive?','您想先確定傘的樣子，還是先確定全部到貨的日期？'],
    promise:[`No problem. We can customise all ${ENQUIRY}, and the whole set will arrive together.`,`沒問題，${ENQUIRY} 把都能訂製，整套會一起到。`]
  },
  stock:{
    check:['I’m not certain, so I won’t guess. I’ll check the stock trim and send you a photograph of the actual umbrella.','我不確定，所以不亂猜。我去核對現貨的滾邊，再拍實品給您看。'],
    ask:['Is the amber trim essential for your client, or would a printed logo be enough?','琥珀滾邊對客戶是必要的嗎？還是印上標誌就可以？'],
    promise:['Yes, stock is quick. The full set will be with you well before the event.','有的，現貨很快，整套一定會在活動前送到。']
  },
  made:{
    check:['I’ll ask the factory for the minimum per colour, and what a sample would cost.','我去問工廠每個顏色最少要做幾把，還有打樣的費用。'],
    ask:['How many colours does your client have in mind?','客戶想要幾個顏色？'],
    promise:[`${ENQUIRY} in any mix of colours is fine, and it will arrive with the backpacks.`,`${ENQUIRY} 把，顏色隨您搭，會跟背包一起到。`]
  }
}

const IF_ONLY=['That’s very reassuring. Only, if the backpacks arrive first and the umbrellas are still waiting for sample approval, what do I hand to my client?','聽您這樣說很安心。只是，如果背包先到了，傘還在等批樣，我拿什麼交給客戶？']
const WHO=['There is one more thing. I look at the umbrellas; a colleague approves the bags. How would you handle two samples?','還有一件事。傘是我看，背包由另一位同事批。兩份樣品，您打算怎麼安排？']
const ANSWER={
  unsure:['The date, if I may. A beautiful umbrella that misses the event is of no use to my client.','日期，如果可以的話。傘再漂亮，錯過活動，對客戶就沒有意義了。'],
  stock:['I’d have to ask. It was in the brief, so I shouldn’t like to drop it without telling them.','這我得問一下。簡報裡有寫，我不好沒跟客戶說就拿掉。'],
  made:['Two at the moment, but that isn’t confirmed. Please don’t plan around it yet.','目前說是兩個，不過還沒確認，請先不要照這個安排。']
}
const second=(key,pick)=>pick==='promise'?[IF_ONLY]
  :pick==='ask'?[ANSWER[key],WHO]
  :[['Thank you, that’s helpful. I’d much rather hear “I’ll check” now than an apology later.','謝謝您，這樣很有幫助。現在聽到「我去查」，總比之後聽到道歉好。'],WHO]

const steady={
  date:['Two approval sheets, one for each product. Each will show the sample cost, the minimum per colour, and the last day you can approve it.','分成兩份批樣表，一項產品一份。每份都寫樣品費、每色底量，還有最晚哪一天要確認。'],
  vague:['We’ll sort out the samples as we go.','樣品的部分，我們邊做邊看。'],
  push:['Could you approve both samples yourself? It would save time.','兩份樣品能不能都由您批？這樣比較省時間。']
}
const promised={
  correct:['You’re right to ask, and I answered too quickly. Stock printing and a new run have different timings. I’ll list them separately, with what each date depends on.','您問得對，是我回答得太快了。現貨加印和新做的時間不同，我分開列，並寫清楚每個日期的依據。'],
  insist:['That won’t happen. Our deliveries are always on time.','不會有這種事，我們交貨一向準時。'],
  push:['If you confirm the order today, we can start on both straight away.','您今天確認訂單的話，兩邊我們馬上開始。']
}

const LAST={
  date:['Two separate sheets, please, exactly like that. I can look at the umbrella; the backpack goes to my colleague. And for the date they arrive together, do list what it is based on.','就請照這樣，把兩份批樣表分開。傘我可以先看，背包要交給同事。能一起到貨的日期，也請列出依據。'],
  vague:['I’m sure it would work out. I’m afraid my client’s event won’t move, though. Could you put the steps in order for me first?','我相信最後會有辦法。只是客戶的活動日期不會改。您能不能先把步驟排給我看？'],
  push:['That’s kind of you to suggest, but the bags aren’t mine to approve. I’d rather not find that out from my colleague afterwards.','謝謝您替我想，不過背包不是我能批的。我不希望事後才從同事那裡聽到問題。'],
  correct:['Thank you. That is the answer I can actually use. I’ll set aside what you said about everything arriving together, until I see both dates.','謝謝您，這才是我用得上的答案。剛才說整套會一起到的部分，我先放一邊，看到兩個日期再說。'],
  insist:['I’m delighted to hear it. I’ll still need the two dates in writing, because it’s my name on the promise to the client.','那真是太好了。不過兩個日期還是要請您寫下來，因為答應客戶的人是我。'],
  pushed:['A moment ago I asked what I’d hand to my client, and I don’t think we’ve answered that yet. Shall we do that first?','我剛才問的是，到時候拿什麼交給客戶，這一題好像還沒有答案。我們先把它解決，好嗎？']
}
const last=(key,pick)=>LAST[pick]

const follow={
  promise:['You promised a joint arrival before either date was checked. Correct that with the buyer first.','兩個日期都還沒查，你就答應整套一起到。先向買方更正。'],
  insist:['Past punctuality is not a date. Put both dates in writing, with what they depend on.','過去準時不等於這次的日期。把兩個日期寫下來，並列出依據。'],
  vague:['Write the steps in order, working back from the event.','從活動日往回推，把步驟依序寫出來。'],
  push:['Find out who approves each product before asking for a decision.','請對方決定之前，先查清楚兩項產品各由誰核准。'],
  date:['Prepare two approval sheets. Each needs the sample cost, the minimum per colour and the last approval date.','準備兩份批樣表，各寫明樣品費、每色底量和最晚確認日。'],
  correct:['Send the two timelines separately, with the basis for each date.','把兩條時程分開寄出，各寫明日期的依據。']
}

// Pure: the whole conversation so far. She listens first; stock-only starts with a doubt about the trim.
export function umbrellaConversation(supply,picks=[]){
  return runScript({opening,first,second,steady,promised,last,follow},supply,supply==='stock'?'skeptical':'neutral',picks)
}
