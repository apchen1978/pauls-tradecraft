// Jens Albrecht's scripted conversation for the Germany curtain trial. Pure data and logic, not live AI.
// He greets briefly, asks for documents before price, and says plainly what will not work. One simulated
// buyer's manner, not a claim about German buyers. Every line is [English, 中文]. He never places an order,
// accepts a price or grants approval.
import {runScript} from './buyer-script.js?v=1'

export const scenarioOf=gaps=>gaps.includes('form')?'form':gaps.length>1?'both':gaps[0]??'open'

const DATE=['When will I have it? Please give me a date.','我什麼時候會收到？請給我一個日期。']
const WHERE=['Hello, and thank you for the documents. Before we discuss price: where is the wash test report?','您好，謝謝您的資料。談價格之前，先看文件：洗滌測試報告在哪裡？']
const THREE=['I believe you. But I can’t file “no problem”. Test method, date, and the change in percent. Those three, please.','我相信您。不過「沒問題」我沒辦法放進檔案。測試方法、日期、縮了百分之幾，這三項請給我。']

const opening=(m,q)=>({
  open:[[`Hello, and thank you for the documents. ${m} pieces per colour, with a wash report: we can start with that. One question first. Was the test done on a finished curtain, or only on the fabric?`,`您好，謝謝您的資料。每色 ${m} 片，也有洗滌報告，這樣可以開始談。先問一件事：測的是做好的窗簾，還是只有布？`]],
  moq:[[`Hello, and thank you. The documents are complete, but the quantity does not work. ${m} pieces per colour is too many for a first order. Let’s talk about ${q}. Can you do that?`,`您好，謝謝您。文件是齊的，但是數量不行。每色 ${m} 片，第一次合作太多了。我們談 ${q} 片，您做得到嗎？`]],
  wash:[WHERE],
  both:[WHERE,[`Also, ${m} pieces per colour is too many for a first order. Let’s talk about ${q}.`,`另外，每色 ${m} 片，第一次合作太多了。我們談 ${q} 片。`]],
  form:[['Hello, and thank you for the documents. To be clear from the start: we buy finished curtains, not fabric. Can you supply them? If not, it’s better for both of us to know now.','您好，謝謝您的資料。我先說清楚：我們買的是做好的窗簾，不是布。您能供成品嗎？不能的話，現在就知道，對雙方都好。']]
})

// First reply: check, ask him something, or agree on the spot.
const first=q=>({
  open:{
    check:['I’d rather check the report than answer from memory. I’ll confirm what was tested.','我不想憑印象回答。我先核對報告，確認當時測的是什麼。'],
    ask:['Which parts of the report do you look at first?','您看報告的時候，會先看哪幾項？'],
    promise:['Everything has been tested. You don’t need to worry.','什麼都測過了，您放心。']
  },
  moq:{
    check:[`Let me ask the factory whether ${q} is possible, and what it does to the cost.`,`我先問工廠 ${q} 片能不能做，成本會差多少。`],
    ask:[`Is ${q} per colour, or per colour and size?`,`${q} 片是一個顏色的量，還是每種尺寸都要分開算？`],
    promise:[`Yes, ${q} is no problem. I can agree to that now.`,`可以，${q} 片沒問題，我現在就答應您。`]
  },
  wash:{
    check:['There is no report yet. I’ll book the test first and tell you when it will be ready.','報告還沒做。我先排測試，再告訴您什麼時候完成。'],
    ask:['Which washing conditions should the test follow?','測試要照哪一種洗滌條件做？'],
    promise:['The quality is fine. We’ve been exporting for years.','品質沒問題，我們出口很多年了。']
  },
  both:{
    check:[`Two separate things. I’ll book the wash test, and I’ll ask the factory about ${q}.`,`這是兩件事。洗滌測試我先去排，${q} 片我先問工廠。`],
    ask:['Which of the two do you need settled first?','這兩件事，您需要先確定哪一件？'],
    promise:[`Both are no problem. ${q} is fine, and so is the quality.`,`都沒問題，${q} 片可以，品質您也放心。`]
  },
  form:{
    check:['We only supply fabric today. I’ll ask our sewing partner whether finished curtains are possible.','我們現在只供布料。我先問配合的車縫廠，能不能做成品。'],
    ask:['Would you consider our fabric if another company did the sewing?','如果由別家車縫，您願意考慮我們的布嗎？'],
    promise:['Finished curtains are fine too. We can make anything.','成品也可以，我們什麼都能做。']
  }
})

const PRESSED={
  open:['“Everything” is not in the report. Please tell me the test method and the date.','報告上不會寫「什麼都測過」。請告訴我測試方法和日期。'],
  moq:['That was quick. Has the factory confirmed it, or is it your estimate?','您答應得很快。這是工廠確認過的，還是您自己估的？'],
  wash:THREE,
  both:THREE,
  form:['“Anything” doesn’t help me. Has your own factory made finished curtains before?','「什麼都能做」對我沒有幫助。您自己的工廠做過成品窗簾嗎？']
}
const ANSWER={
  open:['Test method, date, and the change in length and width, separately. And the sample must be the same article you will ship.','測試方法、日期，還有長度和寬度各變化多少，要分開寫。另外，測試的樣品要跟出貨的是同一款。'],
  moq:['Per colour. For a first order, sizes can be mixed. That is easier for both of us.','一個顏色的量。首批可以混尺寸，這樣對雙方都比較容易。'],
  wash:['The conditions on the care label. If the label says 30 degrees, test at 30 degrees.','照洗標上寫的條件。洗標寫 30 度，就用 30 度測。'],
  both:['The report. Without it, agreeing on a quantity makes no sense.','報告。沒有報告，先談好數量也沒有意義。'],
  form:['That doesn’t work for us. If something goes wrong, I want one supplier who is responsible, not two. So: can you supply finished curtains?','這樣我們沒辦法。出問題的時候，我要的是一家負責的供應商，不是兩家。所以，您能不能供成品？']
}
const second=(key,pick)=>pick==='promise'?[PRESSED[key]]
  :pick==='ask'?[ANSWER[key],DATE]
  :[['Good. That is clear.','好，這樣很清楚。'],DATE]

const steady={
  date:['You’ll hear from me in writing by Friday, with confirmed and open points listed separately.','週五前我會用書面回覆您，已確認和還沒確認的分開列。'],
  vague:['As soon as possible.','我會盡快。'],
  push:['Would you like to place a small trial order in the meantime?','這段時間，您要不要先下一張小試單？']
}
const promised={
  correct:['You’re right, I answered too quickly. It isn’t confirmed. You’ll have it in writing by Friday.','您說得對，我回答得太快了。這件事還沒確認，週五前我用書面回覆您。'],
  insist:['None of our other customers have ever asked about this.','我們其他客人從來沒有問過這個。'],
  push:['Shall we look at the price first and add the rest later?','我們先看價格好嗎？其他的後面再補。']
}

const LAST={
  date:['Friday is good. Listing the open points separately is exactly right. I’ll decide after reading it whether I take this further.','週五可以。還沒確認的分開列，這樣做很對。我看完之後，再決定要不要往上提。'],
  vague:['“As soon as possible” is not a date. I need a specific date so I can plan the next step.','「盡快」不是日期。我需要一個確切的日期，才能安排下一步。'],
  push:['No. First the documents, then a trial order. I can’t do it the other way round.','不行。先有文件，才有試單。順序我不能倒過來。'],
  correct:['Thank you for saying so. That is more useful to me than “no problem”. I’ll treat the earlier commitment as provisional until I receive your written confirmation on Friday.','謝謝您直接說。這對我比「沒問題」有用。您剛才答應的部分，我先當作暫定，等週五收到您的書面確認。'],
}
// After a promise, asking for the price brings him back to whatever is still open in this scenario.
const topic=(en,cn)=>[`Before we discuss pricing, let’s resolve the ${en} first.`,`談價格之前，我們先把${cn}解決。`]
const PUSHED={
  open:topic('quality issue','品質的問題'),
  wash:topic('quality issue','品質的問題'),
  both:topic('quality issue','品質的問題'),
  moq:topic('quantity','數量的問題'),
  form:topic('supply question','能不能供成品的問題')
}
// 3% of a 2.7-metre curtain is 8.1 cm.
const SHORT=['Maybe not. But if a 2.7-metre curtain shrinks by 3%, it hangs about 8 centimetres short. The customer comes to me, not to you. So I ask.','也許沒有。不過 2.7 公尺的窗簾縮 3%，就會短大約 8 公分。客人是來找我，不是找您。所以我要問。']
const PLAN=['Maybe not. But when you confirm something, I plan around that commitment. So I need to know whether it is really confirmed.','也許沒有。不過您一旦確認，我就會照著安排。所以我要知道，這件事是不是真的確認了。']
const last=(key,pick)=>pick==='insist'?(key==='moq'||key==='form'?PLAN:SHORT):pick==='pushed'?PUSHED[key]:LAST[pick]

const follow={
  promise:['You agreed before anything was confirmed. Correct that with the buyer before going further.','還沒確認，你就先答應了。往下談之前，先向買方更正。'],
  insist:['Other customers’ habits are not evidence. Answer the question with a document.','別的客人沒問，不能當作依據。用文件回答這個問題。'],
  vague:['Give the buyer a date for your next update.','補給買方一個回覆的日期。'],
  push:['Finish the open document before you raise orders or prices.','先補完文件，再談下單或價格。'],
  date:['You said Friday. List confirmed and open points separately, even if nothing new has arrived.','你說了週五前回覆。沒有新進展也要回，並把已確認和未確認分開列。'],
  correct:['You owe the buyer a written answer by Friday.','你欠買方一份書面答覆，週五前要給。']
}

// Pure: the whole conversation so far. pieces is the current minimum per colour, limit is the assumed cap.
export function curtainConversation({gaps,pieces,limit},picks=[]){
  const script={opening:opening(pieces,limit),first:first(limit),second,steady,promised,last,follow}
  return runScript(script,scenarioOf(gaps),gaps.length?'skeptical':'open',picks)
}
