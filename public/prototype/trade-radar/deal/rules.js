// Six plain questions about the visitor's own client. Same corners and same verdict as the walk with Jens.
// Plain rules, written in advance: no AI sets a score, and nothing here predicts an order.
import { DIMS, verdict } from '../walk/score.js?v=2'
// q: the question on the page. picks: [score, answer]. say: one line to send the client. low: what to do when the corner is bad.
export const SIX={
  reach:{none:['還沒聯絡','Not contacted yet'],q:['他有回你嗎？','Do they answer you?'],picks:[[5,['有回，也約好下一次的日期','Yes, and we have a date for the next step']],[3,['回過，還沒有日期','They replied, no date yet']],[1,['寫了兩次都沒回','I wrote twice, no reply']]],
    say:['想先請教一件事：這類產品是由您負責嗎？','May I ask one thing first: are you the person who looks after this kind of product?'],low:['換一個問題，再寫一次。還是沒回，就先放下，把時間給下一家。','Write once more with a different question. If there is still no reply, move on to the next company.']},
  fit:{q:['你的東西，是他要的嗎？','Is your product what they want?'],picks:[[5,['規格和文件都對得上','The spec and the documents match']],[3,['大致對，還差一份文件或一項規格','Mostly. One document or detail is missing']],[1,['他要的不是同一種東西','They want something else']]],
    say:['您決定之前，要先看哪幾份文件？','Which documents do you need to see before you decide?'],low:['東西對不上，談再久也沒有用。先放下，去問下一家。','If the product does not fit, more talks will not help. Set them aside and ask the next company.']},
  volume:{q:['他要的量，你做得到嗎？','Can you make the quantity they want?'],picks:[[5,['做得到','Yes']],[3,['差一點，減顏色或分批可以湊','Close. Fewer colours or split lots would work']],[1,['差太多','Too far apart']]],
    say:['第一次合作，您想先做多少？','For a first order, how many would you like?'],low:['先不要答應。問工廠一句：少做一點，成本差多少？','Do not agree yet. Ask the factory one thing: what would a smaller run cost?']},
  power:{q:['你知道誰拍板嗎？','Do you know who decides?'],picks:[[5,['知道，也聯絡得到','Yes, and we can reach them']],[3,['他能提案，還要別人點頭','My contact proposes, someone else agrees']],[1,['找錯人了','I have the wrong person']]],
    say:['除了您，還有誰會看樣品？','Besides you, who else will look at the sample?'],low:['請他介紹負責這類產品的人，不要自己繞過去。','Ask to be introduced to the right person. Do not go around your contact.']},
  reorder:{q:['他為什麼想換，或想長期買？','Why would they change, or stay with you?'],picks:[[5,['他說得出原因','They told me why']],[3,['可能會再買，原因不清楚','They may reorder, the reason is not clear']],[1,['只買這一次','One order only']]],
    say:['之前跟別家買，哪裡讓您最頭痛？','What gave you the most trouble with earlier suppliers?'],low:['當一次生意來算就好，不要為了下一張單先讓價。','Price it as a single order. Do not give a discount today for an order that may never come.']},
  pay:{q:['第一單怎麼付錢？','How is the first order paid?'],picks:[[5,['出貨前付清，或信用查過了','Paid before shipping, or credit checked']],[3,['還在談，或正在查信用','Still talking, or checking credit']],[1,['我已經答應讓他晚付，還沒查','I agreed to late payment without a check']]],
    say:['第一單，您希望怎麼付款？','How would you like to pay for the first order?'],low:['先不要出貨。改談第一單先付款，或先查信用、問出口信用保險。','Do not ship yet. Ask for payment before shipping on the first order, or check credit and export credit insurance first.']}}
export const ORDER=Object.keys(SIX)

// What kind of moment is this, and the one thing to do now.
export function now(six){
  const v=verdict(six),bad=ORDER.filter(k=>six[k]?.v===1),open=ORDER.filter(k=>!six[k])
  const must=['fit','volume','power','pay'],guessed=must.filter(k=>six[k]?.by==='guess'),half=[...must,'reorder','reach'].filter(k=>six[k]?.v===3)
  if(open.length===6) return {kind:'new',do:'ask',on:'reach'}
  // A bad fit ends it. Everything else that is bad can still be repaired, so it comes before any new question.
  if(bad.length) return {kind:v.kind==='hold'?'hold':'ask',do:'fix',on:['fit','pay','volume'].find(k=>bad.includes(k))??bad[0]}
  if(open.length) return {kind:v.kind==='go'&&must.every(k=>six[k]?.by==='known')?'go':'ask',do:'ask',on:open[0]}
  if(guessed.length) return {kind:'ask',do:'check',on:guessed[0],guessed}
  if(v.kind!=='go') return {kind:'ask',do:'ask',on:half[0]}
  return {kind:'go',do:'pack',on:null}
}

const name=(k,zh)=>DIMS.find(d=>d.id===k).name[zh?0:1]
export function dealText(d,zh){
  const by=x=>x.by==='known'?(zh?'他說的或查到的':'told or checked'):(zh?'我猜的':'my guess')
  const six=ORDER.map(k=>{const x=d.six[k];return `- ${name(k,zh)}${zh?'：':': '}${x?`${SIX[k].picks.find(p=>p[0]===x.v)[1][zh?0:1]}${zh?`（${by(x)}）`:` (${by(x)})`}`:SIX[k].none?(zh?'還沒聯絡':'not contacted yet'):zh?'還沒問':'not asked'}`}).join('\n')
  const N=zh?{goods:'FOB 貨價',freight:'海運費',insurance:'保險費',profit:'這批的邊際貢獻'}:{goods:'FOB value',freight:'sea freight',insurance:'insurance',profit:'expected profit'}
  const nums=Object.keys(N).filter(k=>d.known[k]!==undefined).map(k=>`${N[k]} US$${d.known[k]}`).join(zh?'、':', ')
  const F=zh?{yes:'他有自己的貨代',no:'他要我們安排運送',unknown:'還不知道他有沒有貨代'}:{yes:'they have a forwarder',no:'they want us to arrange shipping',unknown:'not known if they have a forwarder'}
  const lines=zh?[['我賣的',d.product],['想賣到',d.market],['特別在',d.special],['客戶',d.client],['港口',[d.from,d.to].filter(Boolean).join(' → ')],['運送',F[d.friend]],['我知道的數字',nums]]:[['I sell',d.product],['Market',d.market],['What is special',d.special],['Client',d.client],['Ports',[d.from,d.to].filter(Boolean).join(' → ')],['Shipping',F[d.friend]],['Numbers I know',nums]]
  const card=lines.filter(x=>x[1]).map(([a,b])=>`- ${a}${zh?'：':': '}${b}`).join('\n')
  return zh?`這是我手上的一筆生意，請先讀完，再幫我想下一步。

【這筆生意】
${card||'- 還沒填'}

【這位客戶】
${six}

先用大白話寫三行，每行不超過 30 個字：
1. 現在最該先做哪一件事
2. 為什麼是這件，不是別件
3. 下一句問他什麼，只問一題

再寫：
- 哪些事要先問工廠、貨代或會計，才能回答他
- 出現什麼情況，我就該先放下這位客戶

請照這些規則：
- 寫「還沒問」「還沒聯絡」的，就是不知道，不要幫我猜。
- 寫「我猜的」，請告訴我怎麼確認，一次一題。
- 我沒有給的價格、交期和數量，寫「待補」。
- 不要替我答應任何條件，也不要說他一定會買。`:`This is a deal I am working on. Read it all, then help me with the next step.

[The deal]
${card||'- not filled in yet'}

[The client]
${six}

Start with three lines in plain words, no more than 15 words each:
1. The one thing to do now
2. Why this and not something else
3. The next thing to ask them, one question only

Then write:
- What I must check with the factory, the forwarder or the accountant before I answer them
- What would tell me to set this client aside

Please follow these rules:
- "Not asked" and "not contacted yet" mean nobody knows. Do not guess for me.
- For "my guess", tell me how to check it, one question at a time.
- Write "to be added" for any price, date or quantity I did not give.
- Do not agree to anything for me, and do not say they will buy.`
}
