// The rehearsals and the draft letters. The customers' lines and the coach's notes are written in advance.
const pct=n=>n.toFixed(1)+'%'
export const titles={
  A:'不硬漲，還是權利過期？',B:'綁得住，卻剛得罪他',C:'該扶植，還是已經在替他融資？',
  D:'最該先談的小客戶，也最不能寄制式信',E:'他願意預付，你就答應嗎？'
}
export const talks={
A:{who:'林經理 · 採購',line:'今年預算都定案了。大家合作這麼久，你們先自己吸收一點，明年再說好不好？',zh:'',
  options:[
   ['好，我們再撐一下，明年一定要調。','signal-bad','過了 3 月 24 日，合約視為同意原價到年底。你用一句人情，放掉一整年的權利。'],
   ['我們今天會先依合約三之二發函，保留重新議價的權利。調整的時間和方式，可以一起談。','signal-good','先保住期限，再談做法。他的預算問題，變成可以討論的時程。'],
   ['合約寫得很清楚，原紙漲超過 10%，我們就是要調 7.1%。','signal-mid','站得住，但他四月底就離開，沒有理由替你推動。淡季產能也握在他手上。']]},
B:{who:'Signe · Purchasing',line:'Before we discuss anything else: when will we get the written cause of the leaking cups?',zh:'談別的事以前，我想先知道，杯緣滲漏的書面原因什麼時候會給我們？',
  options:[
   ['We will send the cause soon. Separately, paper costs have gone up, so we need to review prices.','signal-bad','「很快」沒有日期，又在同一句裡提漲價。她會記得的是後半句。'],
   ['You should have had it already. I will confirm the exact date with our factory today and write to you before the end of the day.','signal-good','先認錯，再給一個做得到的承諾：今天回覆日期，而不是亂答應原因哪天查完。漲價完全不提。'],
   ['Only 41 cups were affected, and we have already collected the samples.','signal-mid','數字沒錯，聽起來卻像在辯解。她問的是書面原因。']]},
C:{who:'Elodie · Product',line:'We love the lid. Hold your cup prices this year, and we can talk about making you our lid partner.',zh:'我們很喜歡這個杯蓋。今年杯子先別漲，我們就可以談讓你們成為杯蓋夥伴。',
  options:[
   ['Of course. We will hold prices for the year and look forward to being your exclusive supplier.','signal-bad','她說的是「可以談」。你給了一整年，換到的只有一場會議。她的來信還說正在比較兩家。'],
   ['We can hold cup prices for 90 days. In return, could we put the lid volume, exclusivity and on-time payment in writing by then?','signal-good','有期限，有三個交換條件，也給了她回去推動的理由。'],
   ['We cannot hold anything. Your payments are always late.','signal-mid','事實沒錯。但先談準時付款的條件，比先指責更容易拿到結果。']]},
D:{who:'陳姐 · 店主',line:'欸，不會連我這種小店也要漲吧？我一次才拿三箱耶。',zh:'',
  options:[
   ['這是公司規定，所有客戶都一樣，信裡有寫。','signal-bad','她下個月可能坐在禾川的採購位子上。她會記得你怎麼對待小客戶。'],
   ['真的要調一點，我自己打來說。妳上次說蓋子難扣，我已經請廠長去查了。還有，恭喜，聽說妳要換工作了？','signal-good','價格照實說，欠她的事先交代，再自然問出那個還沒查證的答案。'],
   ['陳姐妳放心，妳的不會漲，以後禾川那邊要多照顧喔。','signal-mid','把還沒證實的事當真，還暗示交換。讓她為難，也讓你自己留下把柄。']]},
E:{who:'Graham · Director',line:'We pay up front, you hold the price. Simple. Can I have a yes by Friday?',zh:'我們預付，你們不漲價，很單純。星期五前可以答應嗎？',
  options:[
   ['Deal. Cash up front works for us.','signal-bad','預付一年只省下約 2.6 萬美元，漲價缺口是 9.95 萬。你答應得很爽快，也虧得很爽快。'],
   ['Payment up front helps, and I want to give you credit for it. It covers about a quarter of the increase. Could we meet at 4.9% instead of 6.6%?','signal-good','先認可他的提議，再用數字說明為什麼不夠，最後給一個明確的折衷。'],
   ['Sorry, company policy. Everyone gets the same increase.','signal-mid','他是付款最好的客戶，還主動提方案。一句公司政策，等於沒聽見他說什麼。']]}
}
const plain={
A:t=>`林經理您好：

依年度供應合約附件三之二，食品級淋膜原紙公告牌價調漲 12%（公告日 2027 年 2 月 22 日），已超過簽約基準的 10%。我們謹以此函，於期限內提出重新議價。

${t.price?`目前初步估算，單價需調整約 ${pct(t.price)}${t.freeze?`，我們願意討論自第 ${t.freeze+1} 個月起再實施`:''}。`:'調整方式與時程，希望與您當面討論。'}協商期間，供貨照原條件繼續。

請告知您與接任同仁方便的時間。`,
B:()=>`Dear Signe,

I am sorry that you are still waiting for an answer on the leaking 12oz cups reported on 22 February.

We are confirming with our factory when the written cause and the corrective action will be ready, and I will send you that date today. Until you have both, we will not raise any other subject.

Thank you for your patience.

（這封信刻意不提漲價。）`,
C:t=>`Dear Elodie,

We are glad the team liked the lid. Our certificate and offer for the first year will follow.

On cups, paper costs have risen. ${t.freeze?`We can hold your current prices for ${t.freeze} months while we agree three points in writing: the lid volume, exclusivity, and payment within agreed terms.`:'We would like to review prices together with the lid project.'}${t.price?` If we cannot agree by then, cup prices would change by ${pct(t.price)}.`:''}

When could we go through this together?`,
D:t=>`（先打電話，不先寄信。以下是通話後的確認訊息。）

陳姐，謝謝妳剛剛聽我說。紙真的漲了，${t.price?`杯子這次要調 ${pct(t.price)}，`:'這次調整我會再跟妳確認，'}下一批開始。

妳說 12oz 蓋子難扣，我已經請廠長查，有結果就跟妳說。上次答應的樣品和貼紙，這週一起寄。`,
E:t=>`Dear Graham,

Thank you for suggesting payment up front. It helps, and we want that to show in your price.

${t.price?`On its own it covers only part of the paper increase, so we propose ${pct(t.price)}${t.days===0?' with payment in advance':''}.`:'We are working out how far it can offset the paper increase.'} This would stay subject to our written confirmation.

Could we speak before Friday?`
}
// One plain notice for the customers without a story of their own.
const chinese=['09','14','15','16','17','18','19','27','30']
function notice(c,t) {
  const sooner=t.days<c.terms
  if(chinese.includes(c.id))return `您好：

食品級淋膜原紙漲價，${c.goods}的單價需要調整 ${pct(t.price)}${t.freeze?`，前 ${t.freeze} 個月先維持原價`:''}。${sooner?`付款條件希望一併改為${t.days?` ${t.days} 天`:'預付'}。`:''}

生效日與細節，等我們談定後以書面確認。有任何問題，請直接打給我。`
  return `Hello,

The cost of food-grade coated paper has risen. We need to change your unit prices by ${pct(t.price)}${t.freeze?`, and we will hold today's prices for the first ${t.freeze} months`:''}.${sooner?` We would also like to move to ${t.days?`payment within ${t.days} days`:'payment in advance'}.`:''}

We will confirm the start date and details in writing once we have agreed them. Could we talk this week?`
}
export const letter=(c,terms)=>plain[c.id]?plain[c.id](terms):notice(c,terms)
