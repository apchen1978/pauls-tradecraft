// Haruka Sato's scripted conversation for the Japan pet-bowl trial. Pure data and logic, no DOM, not live AI.
// Three turns: she opens, the visitor picks a reply twice, and she closes. What was said earlier changes her
// later lines. There is no score and no "right answer": the recap only lists what still has to be checked.
// Every line is [English, 中文]. She never places an order, accepts a price or grants approval.

export const scenarioOf=gaps=>gaps.length>1?'both':gaps[0]??'open'

const NO_COLOUR=[
  'Our customers look at the colour first. With one colour only, if it sells slowly I can’t tell whether it was the bowl or the colour. Could we trial just two colours first?',
  '我們的客人都是先看顏色。如果只能單色，賣得慢的時候，我分不出是商品的問題，還是顏色的問題。能否先用兩個顏色試賣？'
]

export function opening(key,m,q){
  const tooMany=[
    `I do like the bowl. It’s just that ${m} units on a first order would be hard for me to explain to the team. We’d like to keep the first order within ${q} units. Could it be split?`,
    `碗我很喜歡。只是第一次進貨就 ${m} 件，我很難跟店內說明。首批想先控制在 ${q} 件內，可以拆批嗎？`
  ]
  return {
    open:[[
      `This would sit nicely next to our travel bags. ${m} units with mixed colours is an amount I can take to the team. Before that, could you confirm the minimum per colour and the restock lead time?`,
      `這個碗跟我們店裡的外出包很搭。${m} 件、可以混色，這個量我可以帶回店內討論。在那之前，可以先確認每色最低量和補貨時間嗎？`
    ]],
    moq:[tooMany],
    mix:[NO_COLOUR],
    both:[tooMany,NO_COLOUR]
  }[key]
}

// First reply: check with the factory, ask her something, or agree on the spot.
const FIRST={
  open:{
    check:['Let me check the per-colour minimum and restock time with the factory first, then come back to you.','每色最低量和補貨時間，我先跟工廠確認，再回覆您。'],
    ask:['How many of each colour would you normally put out first? I can take that to the factory.','您店裡一個顏色通常會先放幾件？我可以拿這個數字去跟工廠談。'],
    promise:['No problem. Any quantity per colour is fine, and restocking is quick.','沒問題，每色幾件都可以，補貨也很快。']
  },
  moq:{
    check:['Let me ask the factory whether it can split the lot, and whether that adds cost.','我先問工廠能不能分批，還有分批會不會加費用。'],
    ask:['Is that limit only for the first order, or could it grow if the bowl sells well?','這個上限只是第一批嗎？賣得好的話，後面有機會再加嗎？'],
    promise:['Yes, splitting is no problem. I can agree to that now.','可以，拆批沒問題，我現在就能答應您。']
  },
  mix:{
    check:['Let me ask the factory for its minimum per colour, then work out what two colours would take.','我先問工廠單色最少要幾件，算出兩個顏色的總量，再回覆您。'],
    ask:['If you could only pick two colours, which would you start with?','如果只能挑兩個顏色，您會先選哪兩個？'],
    promise:['Yes, two colours is no problem. I can agree to that now.','可以，兩個顏色沒問題，我現在就能答應您。']
  },
  both:{
    check:['Let me take both to the factory: splitting the lot, and the minimum per colour.','兩件事我都先問工廠：能不能分批，還有單色最少要幾件。'],
    ask:['If only one can change, which matters more to you: the quantity or the colours?','如果只能先談成一項，對您來說數量重要，還是顏色重要？'],
    promise:['Both are no problem. I can agree to them now.','兩項都沒問題，我現在就能答應您。']
  }
}

const WHEN=['When do you think you’ll have an answer? Something in writing would help me a lot.','您那邊大概什麼時候會有答覆？能有書面資料的話，會幫我很大的忙。']
const ANSWER={
  open:['It depends on the shelf, so I’d rather not give you a number yet. If you tell me the minimum per colour, I can work backwards from there.','要看擺在哪個位置，我現在還不敢給您數字。您先告訴我每色最低量，我再回頭算，會比較準。'],
  moq:['For the first order, yes. If it sells, I’d be glad to talk again. I just can’t promise you a later quantity today.','先以第一批來說是這樣。賣得好，我很樂意再談，只是後面的數量，我今天沒辦法先答應您。'],
  mix:['One quiet colour and one bright one, I think, to see how customers react. I’d want to see the actual colours before deciding.','我會想選一個素一點的、一個亮一點的，看看客人的反應。不過要看過實際的顏色，我才敢決定。'],
  both:['The quantity, if I have to choose. With too many on hand, I can’t even start on the colours. I’d be sorry to give them up, though.','真的要選的話，是數量。量太多，顏色就更難談了。不過要放棄顏色，還是有點可惜。']
}

export const second=(key,first)=>first==='promise'
  ?[['That was a very quick answer. It’s kind of you, but it makes me a little nervous. Has the factory already confirmed it?','您回答得好快。很謝謝您，不過我反而有點不安。這件事，工廠已經確認過了嗎？']]
  :first==='ask'?[ANSWER[key],WHEN]
  :[['Thank you. That makes it easier for me to bring up with the team.','謝謝您，這樣我比較好跟店內提。'],WHEN]

// Second reply, depending on whether something was already promised.
const SECOND={
  steady:{
    date:['I’ll update you by Friday, even if the factory is still checking. Once confirmed, you’ll have the quantity, cost and lead time in writing.','週五前我一定先跟您回報進度，就算工廠還在查也會說。確認後，數量、費用和交期會用書面給您。'],
    vague:['I’ll get back to you as soon as I can.','我會盡快回覆您。'],
    push:['Could you place the order first, so we can hold the capacity?','您要不要先下單？我們好先保留產能。']
  },
  promised:{
    correct:['I’m sorry, I spoke too soon. The factory hasn’t confirmed it. I’ll check and send you the answer in writing.','抱歉，我說得太快了。工廠還沒有確認，我查清楚之後，用書面回覆您。'],
    insist:['It should be fine. We’ve always done it this way.','應該沒問題，我們以前都是這樣做的。'],
    push:['Please go ahead and order. We can sort out the details later.','您先下單就好，細節我們後面再處理。']
  }
}

const LAST={
  date:['Friday is fine, thank you. Once I have it in writing I’ll put it in front of the team. Whether we can order, I can only tell you after that.','週五可以，麻煩您了。收到書面後，我會整理給店內看。能不能進貨，要到那時候才能回答您。'],
  vague:['I know you must be busy. Without a date, though, I can’t put this on our agenda. Shall we talk again once you know the timing?','我知道您很忙。只是沒有日期，我這邊沒辦法排進討論。等您確定時間，我們再談好嗎？'],
  push:['I’m sorry, that’s a little early for us. The terms aren’t confirmed, so I have nothing to show the team yet.','不好意思，現在下單對我們來說有點早。條件還沒確認，我手上沒有東西可以給店內看。'],
  correct:['Thank you for telling me honestly. That’s actually a relief. I’ll treat what you said earlier as not confirmed, and wait for the written answer.','謝謝您直接跟我說，這樣我反而放心。剛才說可以的部分，我會先當作還沒確認，等您的書面。'],
  insist:['I see. I wasn’t there for those orders, so I can only go by what’s in writing. Could you include what you agreed to just now?','這樣啊。以前的訂單我不清楚，只能看書面上寫了什麼。剛才您答應的部分，可以也一起寫進去嗎？'],
  pushed:['You said it was no problem, and now you’d like the order first. I’m sorry, but I’d want to see it in writing before anything else.','您剛才說沒問題，現在又希望我先下單。不好意思，這樣我會更想先看到書面。']
}

export const replies=(key,picks)=>picks.length===0?FIRST[key]:picks.length===1?SECOND[picks[0]==='promise'?'promised':'steady']:null

const DOUBT=new Set(['promise','vague','push','insist'])
// Things the visitor said that now need follow-up, kept as plain work items.
const FOLLOW={
  promise:['You agreed before the factory confirmed. Correct that with the buyer before going further.','你在工廠確認前就先答應了。往下談之前，先向買方更正。'],
  insist:['Past practice is not a confirmation. Get this order’s terms from the factory in writing.','以前的做法不算確認。這一單的條件，要請工廠用書面回覆。'],
  vague:['Give the buyer a date for your next update.','補給買方一個回報進度的日期。'],
  push:['Hold the order request until the terms are confirmed.','條件確認之前，先不要請買方下單。'],
  date:['You said Friday. Put the update on your calendar, even if there is no final answer.','你說了週五前回報。先排進行事曆，沒有最終答案也要回。'],
  correct:['You owe the buyer a written answer. Agree on a date for it.','你欠買方一份書面答覆。先約好哪一天給。']
}

// Pure: the whole conversation so far for these terms and picks. Unknown picks are ignored.
export function conversation({gaps,moq,limit},picks=[]){
  const key=scenarioOf(gaps), valid=[]
  for(const p of picks){const set=replies(key,valid);if(!set||!Object.hasOwn(set,p))break;valid.push(p)}
  const start=gaps.length?'skeptical':'open'
  const turns=[{who:'buyer',mood:start,text:opening(key,moq,limit)}]
  if(valid[0]){
    turns.push({who:'you',text:[FIRST[key][valid[0]]]})
    turns.push({who:'buyer',mood:DOUBT.has(valid[0])?'skeptical':'open',text:second(key,valid[0])})
  }
  if(valid[1]){
    const promised=valid[0]==='promise'
    turns.push({who:'you',text:[SECOND[promised?'promised':'steady'][valid[1]]]})
    turns.push({who:'buyer',mood:DOUBT.has(valid[1])?'skeptical':'open',text:[LAST[promised&&valid[1]==='push'?'pushed':valid[1]]]})
  }
  // A promise that was taken back is already corrected, so it is not listed again.
  const follow=valid.filter(p=>FOLLOW[p]&&!(p==='promise'&&valid[1]==='correct')).map(p=>FOLLOW[p])
  return {key,picks:valid,turns,mood:turns.at(-1).mood,options:replies(key,valid),done:valid.length===2,follow}
}
