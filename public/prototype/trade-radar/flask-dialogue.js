import {runScript} from './buyer-script.js?v=1'


const opening={
  forecast:[['I’ve got 1,200 in the forecast and nothing in the order column. Which figure did the factory see?','預估欄寫了 1,200，訂單欄還空著。你給工廠看的是哪一欄？']],
  bottle:[['I’m looking at the spreadsheet. Four deliveries of 300. Where did you get a purchase order for a thousand?','我在看這張表。四次各提 300 支。你從哪裡看到一張 1,000 支的訂單？']],
  lids:[['Seven hundred lids on a shelf. If the client changes its brand colour next year, whose lids are they?','架上留著 700 個蓋子。如果明年客戶換了品牌色，舊蓋算誰的？']],
  stock:[['Black is in stock. Can you point to the line in the brief where the client approved black?','黑色有現貨。你幫我找一下，客戶在哪一行說黑色可以？']],
  annual:[['Let me read the small print. Does the annual order still cover the balance if the programme stops?','我看一下小字。專案停了，這張年度單還包不包含沒提的餘量？']]
}
export const questions={
  forecast:['Who can issue the first order?','誰能簽第一張訂單？'],
  bottle:['Can the factory make just the lids in bulk?','能否只讓瓶蓋做大批量？'],
  lids:['Who approves keeping spares and who pays if the colour changes?','誰核准備蓋？換色報廢由誰付？'],
  stock:['Who can sign off on a black-lid sample?','誰可以簽回黑蓋樣品？'],
  annual:['May we check the cancellation clause and collection dates together?','可以一起核對取消條款和提貨日期嗎？']
}
const responses={
  forecast:['Procurement. The person who made this spreadsheet is in HR.','採購部。做這張表的人在人資部。'],
  bottle:['That’s the right question for your factory. One tool, two production dates. Is it possible?','這就要問你們工廠了。同一副模具，分兩次生產，做得到嗎？'],
  lids:['Our warehouse can count them. Only procurement can agree to buy them.','倉庫可以幫你點數量。能答應買下來的，只有採購。'],
  stock:['Our brand team. Send both colours in the same light.','品牌部。請把兩個顏色放在同一盞燈下拍。'],
  annual:['Start with the sentence after “unless”. That’s usually the expensive one.','先看「除非」後面那句。最花錢的通常是那一句。']
}
const script={
  opening,
  first:Object.fromEntries(Object.keys(opening).map(k=>[k,{
    ask:questions[k],check:['I’ll separate the forecast, the order and the factory minimum.','我會把預估、訂單和工廠底量分三欄。'],
    promise:['We’ll cover whatever is left.','剩多少我們都包。']
  }])),
  second:(key,pick)=>[pick==='promise'?['You said “we”. Whose budget did you just spend?','你說「我們」。剛才花的是誰的預算？']:pick==='ask'?responses[key]:['Add one more column. Who owns the stock on the last day of the year?','再加一欄。到年底那一天，貨是誰的？']],
  steady:{
    date:['I’ll mark the missing approvals and agree a review date with you.','我先標出缺哪幾個核准，再跟你約複核日期。'],
    vague:['We’ve done plenty of these.','這種案子我們做多了。'],
    push:['Shall we start production now?','那現在就開工？']
  },
  promised:{
    correct:['Let me correct that. I need approval for any stock we hold.','我收回剛才那句。備庫要另行核准。'],
    insist:['Trust me, we’ll sell them all.','相信我，一定會賣完。'],
    push:['Let’s book the line anyway.','不管怎樣，我們先排產。']
  },
  last:(_,pick)=>({
    date:['Good. I can take that page to procurement. No production yet.','好。這張我能帶去採購會議。先別生產。'],
    vague:['Then you’ll know exactly which document to bring.','那你一定知道要帶哪份文件。'],
    push:['Not yet. A deadline is not a signature.','先等等。截止日期不能當簽名用。'],
    correct:['Thanks for saying that now. It’s cheaper than saying it in December.','謝謝你現在就說。現在說比十二月說便宜多了。'],
    insist:['I need the name on the order, not a sales prediction.','我要看訂單上誰簽名，不是銷售預測。'],
    pushed:['A booking is a cost. Who authorised it?','訂產線也有成本。誰核准了？']
  })[pick],
  follow:{
    promise:['Withdraw the unsupported commitment.','先撤回未授權的承諾。'],
    date:['Arrange a review with procurement.','約採購複核。'],
    correct:['Document the correction and request approval.','寫下更正內容，提請核准。'],
    insist:['Check the signature on the order.','查核訂單簽署人。'],
    vague:['Collect the buyer’s written terms.','補齊買方書面條件。'],
    push:['Hold production pending approval.','核准前暫緩投產。']
  }
}
export function flaskConversation(re,picks=[]){
  const openingMood=re.key==='stock'?'skeptical':re.key==='lids'?'neutral':'review'
  return runScript(script,re.key,openingMood,picks)
}
