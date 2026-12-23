// Marcus Tan's scripted conversation for the Singapore backpack trial. Pure data and logic, not live AI.
// He is quick and direct, forwards what you write straight to his client, and so wants numbers and dates he
// can pass on. One simulated buyer's manner. Every line is [English, 中文]. He never places an order, accepts
// a price or grants approval. Quantities, prices and days come from the trial form.
import {runScript} from './buyer-script.js?v=1'

export const KEYS=['fits','moq','days','price']

const openings=({qty,moq,days,price,capDays,capPrice})=>({
  fits:[[`Hi. ${qty} pieces, my client’s logo, on a bag you already make. You say ${days} days. Is that leaving your factory, or arriving at my warehouse in Singapore?`,`嗨。${qty} 件，用你們現有的包，印我客戶的標誌。你說 ${days} 天，是出廠，還是到我新加坡的倉庫？`]],
  moq:[[`Hi. My client wants ${qty}. You start at ${moq}. What do I do with the other ${moq-qty}?`,`嗨。我客戶要 ${qty} 件，你們 ${moq} 件起跳。多出來的 ${moq-qty} 件，我要放哪裡？`]],
  days:[[`Hi. ${days} days, just to leave the factory? I had ${capDays} in mind, and the bags still have to reach Singapore. Which part takes the time?`,`嗨。光出廠就要 ${days} 天？我原本抓 ${capDays} 天，而且還要運到新加坡。時間是花在哪一段？`]],
  price:[[`Hi. US$${price} a piece, before shipping. I was planning on ${capPrice} or under. What am I paying extra for?`,`嗨。一件 US$${price}，還沒算運費。我原本抓 ${capPrice} 以內。多的錢是花在哪裡？`]]
})

const firsts=({qty,days})=>({
  fits:{
    check:[`Leaving the factory, counted from the day the sample is approved. Sampling and shipping are extra. I’ll check both and send you the full timeline.`,`是出廠，從樣品確認那天起算。打樣和運送要另外加。我兩段都查清楚，給你完整的時程。`],
    ask:['What day does your client need them in hand?','客戶哪一天要拿到？'],
    promise:[`${days} days, no problem. They’ll be in your warehouse by then.`,`${days} 天沒問題，到時候就在你倉庫了。`]
  },
  moq:{
    check:[`I’ll ask the factory whether ${qty} is possible on an existing bag, and what it does to the price.`,`我去問工廠，用現有的包能不能做 ${qty} 件，價格會差多少。`],
    ask:[`Is ${qty} a one-off, or a first order that could repeat?`,`${qty} 件是只做一次，還是第一單，之後可能再訂？`],
    promise:[`OK, we can do ${qty} at the same price.`,`好，${qty} 件可以做，價格一樣。`]
  },
  days:{
    check:['I’ll ask the factory to split it into fabric, logo and sewing. Then we can see which part can move.','我請工廠拆成備料、印標、車縫三段，再看哪一段能縮。'],
    ask:['Is your client’s date fixed, or is there some room?','客戶的日期是定死的，還是有一點空間？'],
    promise:['We can rush it. You’ll have them on time.','我們可以趕，一定準時到你手上。']
  },
  price:{
    check:['I’ll break it down for you: bag, logo, packing. Then you can see what could come out.','我把價格拆給你看：包、印標、包裝。你就知道哪裡可以省。'],
    ask:['How many colours is the logo, and where does it go?','標誌幾個顏色？印在哪個位置？'],
    promise:['OK, we’ll match your number.','好，就照你的價格。']
  }
})

const FORWARDING=['Great, I’m typing it to my client now. That includes the sample and the shipping, right?','太好了，我正在打字給客戶。這包含打樣和運送，對吧？']
const PRESSED={
  fits:FORWARDING,
  days:FORWARDING,
  moq:['Same price? Nice. So why was it a different minimum a minute ago?','價格一樣？不錯。那一分鐘前，怎麼不是這個起訂量？'],
  price:['That was quick. What did you take out of the bag?','這麼快？那你從包包裡拿掉了什麼？']
}
const ANSWER={
  fits:['The event is on a Friday. I need them that Wednesday, at my place, not at the port.','活動在星期五。我那個星期三就要，到我這裡，不是到港口。'],
  moq:['First order. If the staff like it, there may be more. That’s a maybe, so please price it as it is.','第一單。員工喜歡的話，可能會再訂。只是可能，所以請先照這個量報價。'],
  days:['Fixed. The invitations are already out.','定死了，邀請函已經發出去了。'],
  price:['One colour, front pocket. Nothing fancy.','單色，印在前袋，很簡單。']
}
const SAMPLE=['One more thing. Before the full lot, I need to see one bag with the logo on it. How long for that one?','還有一件事。做整批之前，我要先看一個印好標誌的包。那一個要多久？']
const second=(key,pick)=>pick==='promise'?[PRESSED[key]]
  :pick==='ask'?[ANSWER[key],SAMPLE]
  :[['Good. “I’ll check” is fine. Just tell me when I’ll hear back.','可以，「我去查」沒問題，告訴我什麼時候回就好。'],SAMPLE]

const steady={
  date:['By noon tomorrow you’ll have three dates: sample, ex-factory, and arrival in Singapore. I’ll mark which ones are confirmed.','明天中午前給你三個日期：樣品、出廠、到新加坡。哪些確認了，我會標出來。'],
  vague:['Samples are usually quick. I’ll keep you posted.','打樣通常很快，有消息再跟你說。'],
  push:['If you pay the deposit today, we can hold a place on the line.','你今天付訂金，我們就先幫你留產線。']
}
const TAKE_BACK=['Let me take that back. I said yes before asking the factory. By noon tomorrow you’ll have what is confirmed, and what isn’t.','我收回剛才那句。我還沒問工廠就先答應了。明天中午前，我把已確認和還沒確認的分開給你。']
const HOLD=['Please don’t send that yet. I said yes before asking the factory. By noon tomorrow you’ll have what is confirmed, and what isn’t.','訊息先別傳。我還沒問工廠就先答應了。明天中午前，我把已確認和還沒確認的分開給你。']
const isForwarding=key=>key==='fits'||key==='days'
const promisedFor=key=>({
  correct:isForwarding(key)?HOLD:TAKE_BACK,
  insist:['Yes, trust me. We do this every week.','對，相信我，我們每個星期都在做。'],
  push:['Yes. Send me the purchase order today and we’ll start.','對。你今天把訂單傳來，我們就開始。']
})

const LAST={
  date:['Three dates in one message. That, I can forward. Send me a photo of the sample first, and I’ll look at it the same day.','三個日期，一則訊息，這個我可以直接轉。樣品先拍照給我，我當天就看。'],
  vague:['I can’t forward “usually”. Give me a date, even if it’s later than I’d like.','「通常」我沒辦法轉給客戶。給我一個日期，比我想的晚也沒關係。'],
  push:['A deposit for what? I haven’t seen the logo on a bag yet. Sample first.','訂金付什麼？我還沒看到標誌印在包上。先看樣品。'],
  insist:['Good. Then it should be easy to write down. Send it, and I’ll forward exactly what you wrote.','很好，那寫下來應該不難。你傳給我，我一字不改轉給客戶。'],
  pushed:['I asked you one question, and you asked me for an order. Can we do the question first?','我問你一題，你跟我要訂單。我們先回答那一題，好嗎？']
}
const last=(key,pick)=>pick!=='correct'?LAST[pick]
  :isForwarding(key)?['OK, deleted. Better now than on the day. Noon tomorrow, then.','好，刪掉了。現在說，總比當天說好。那就明天中午。']
    :['OK. Better now than after I’ve told my client. Noon tomorrow, then.','好。現在說，總比我跟客戶講完才說好。那就明天中午。']

const follow={
  promise:['You said yes before asking the factory. Correct that with the buyer first.','你還沒問工廠就先答應了。先向買方更正。'],
  insist:['He will forward your words as they are. Write down only what the factory has confirmed.','他會一字不改轉給客戶。只寫工廠確認過的內容。'],
  vague:['Replace “usually” with a date, and say what it depends on.','把「通常」換成日期，並寫清楚依據。'],
  push:['Send one bag with the logo before you ask for a deposit or an order.','先寄一個印好標誌的包，再談訂金或訂單。'],
  date:['Send three dates by noon tomorrow: sample, ex-factory, arrival in Singapore. Mark which are confirmed.','明天中午前傳三個日期：樣品、出廠、到新加坡，並標明哪些已確認。'],
  correct:['By noon tomorrow, send what is confirmed and what is not, in two lists.','明天中午前，把已確認和還沒確認的分成兩份傳出去。']
}

// Pure: the whole conversation so far. re: {key, qty, moq, days, price, capDays, capPrice}
export function backpackConversation(re,picks=[]){
  const script={opening:openings(re),first:firsts(re),second,steady,promised:promisedFor(re.key),last,follow}
  return runScript(script,re.key,re.key==='fits'?'neutral':'skeptical',picks)
}
