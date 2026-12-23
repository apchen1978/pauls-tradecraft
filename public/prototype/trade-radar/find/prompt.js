// The instruction a visitor copies. Written to be read by an owner first and by an AI second.
const clean=(s,n)=>String(s??'').replace(/[\u0000-\u001f【】]/g,' ').replace(/\s+/g,' ').trim().slice(0,n)
export function instruction({product,market,special},zh){
  const p=clean(product,60)||(zh?'我的產品':'my product'),m=clean(market,40)||(zh?'海外':'overseas'),s=clean(special,120)
  return zh?`請打開「連網搜尋」。

我想把【${p}】賣到【${m}】${s?`。我的產品特別在：${s}`:''}。
請幫我找可能會買的公司。

先用大白話寫三行，每行不超過 30 個字，這三行不要放網址：
1. 先問哪一家
2. 為什麼
3. 第一句問什麼

如果我少說了一個會改變答案的條件（例如產地），在這三行下面用一句話告訴我。

再列出最多 8 家，每家寫：
- 公司名稱和官網
- 他們賣什麼類似的東西（附網頁）
- 有沒有公開說歡迎新供應商（附網頁；沒有就寫「沒看到」）
- 先問他哪一句，一次只問一題

請照這些規則：
- 每一家都要先打開官網看過，再寫。只有名錄、找不到官網的，不要列。找不到就少列幾家，不要湊數。
- 我要找的是會進貨的人。自己就是工廠，或也在找客戶的同行，不要列。
- 每個說法都要附網址。查不到就寫「沒查到」，不要猜。
- 有賣類似的東西，不等於會跟我們買，不要寫成已經有興趣。
- 不要給我個人的電話或信箱，也不要替我聯絡任何人。

最後用三行寫：哪些事你查不到，要我自己問。`:`Please turn on web search.

I want to sell [${p}] to [${m}].${s?` What is special about my product: ${s}.`:''}
Find companies that might buy it.

Start with three lines in plain words, no more than 15 words each and no web addresses:
1. Which company to ask first
2. Why
3. The first question to ask

If I left out something that would change the answer, such as where the product is made, tell me in one sentence below these lines.

Then list up to 8 companies. For each one write:
- Company name and website
- What they sell that is similar (with the page)
- Whether they say in public that they welcome new suppliers (with the page; if not, write "not seen")
- The first thing to ask them, one question only

Please follow these rules:
- Open each company's own website before you write about it. Leave out any that only appear in a directory. List fewer if you cannot find them. Do not fill the list.
- I am looking for people who buy goods in. Leave out factories, and firms like mine that are also looking for customers.
- Give a web address for every claim. If you cannot find it, write "not found". Do not guess.
- Selling something similar does not mean they will buy from us. Do not say they are interested.
- Do not give me anyone's personal phone or email, and do not contact anyone for me.

End with three lines: what you could not find, and I must ask myself.`
}

// What to say next, in the same conversation. The visitor's own AI remembers the search, so nothing comes back to us.
export const FOLLOW=[
  {id:'trust',name:['這家可靠嗎？','Can I trust this company?'],ask:'company',
    zh:c=>`請再查一次【${c||'你剛才說先問的那一家'}】，用連網搜尋。

用大白話告訴我：
1. 這家公司現在還在營業嗎？你從哪裡看出來的？
2. 他們主要賣給誰？
3. 有沒有查到欠款、官司或收掉的消息？沒查到就寫「沒查到」，不要說「沒有」。
4. 要不要讓他晚付錢，還有哪三件事我得先問清楚？

每一點都附網址和日期。不要替我決定，也不要保證這家公司可靠。`,
    en:c=>`Please check [${c||'the company you said to ask first'}] again, using web search.

Tell me in plain words:
1. Is the company still in business? How can you tell?
2. Who do they mainly sell to?
3. Did you find any unpaid debts, court cases or closures? If you found nothing, write "not found", not "none".
4. Before I let them pay later, which three things must I ask?

Give a web address and date for each point. Do not decide for me or promise that the company is safe.`},
  {id:'first',name:['第一句怎麼開口？','What do I say first?'],ask:'company',
    zh:c=>`我想聯絡【${c||'你剛才說先問的那一家'}】。

請幫我想三種開口的第一句，中文和對方的語言各一句。
- 每句只問一個問題，不超過 25 個字。
- 要用到你查到的一件事，並附上網址，讓我先確認。
- 不要推銷，不要提價格，不要說我們沒做過的事。

最後說你最推薦哪一句，為什麼。信由我自己寫、自己寄。`,
    en:c=>`I want to contact [${c||'the company you said to ask first'}].

Suggest three opening lines, each in English and in their language.
- One question in each, no more than 20 words.
- Use one fact you found, with its web address, so I can check it first.
- Do not sell, do not mention price, and do not claim anything we have not done.

Then say which one you would choose and why. I will write and send the message myself.`},
  {id:'reply',name:['他回我了，再來呢？','They replied. What now?'],ask:'reply',
    zh:c=>`客戶回我了。他的原話是：
「${c||'（把他的回覆貼在這裡，先刪掉姓名、電話和帳號）'}」

請用大白話告訴我：
1. 他真正想知道的是什麼？
2. 有哪件事，我得先問過工廠或會計才能回答？
3. 下一句該問他什麼？只要一句。

不確定就說「可能」。不要替我答應價格、交期或付款條件。`,
    en:c=>`The client replied. Their exact words:
"${c||'(paste the reply here, after removing names, phone numbers and account details)'}"

Tell me in plain words:
1. What do they really want to know?
2. What must I check with the factory or the accountant before I answer?
3. What should I ask next? One line only.

If you are not sure, say "probably". Do not agree to a price, a date or payment terms for me.`},
  {id:'profit',name:['這樣賣有賺嗎？','Would I make money?'],ask:'',
    zh:()=>`我想算算看賣給他們有沒有賺。請一次問我一題，用大白話，等我回答再問下一題：
我的成本、想賣的價格、數量、誰付運費、客人多久付錢。

問完以後，把算式一步一步列出來，告訴我：
1. 這批大概剩多少
2. 哪一個數字變動，影響最大
3. 哪些數字還沒確認

稅和其他費用先列成「還沒算」，不要用猜的數字。`,
    en:()=>`I want to work out if selling to them would make money. Ask me one question at a time in plain words, and wait for my answer before the next:
my cost, my price, the quantity, who pays freight, and how long they take to pay.

Then show the sums step by step and tell me:
1. Roughly what this order leaves
2. Which number matters most if it changes
3. Which numbers are not confirmed yet

List taxes and other charges as "not included yet". Do not guess a number.`}
]
export const follow=(id,text,zh)=>FOLLOW.find(f=>f.id===id)[zh?'zh':'en'](String(text??'').replace(/[\u0000-\u0008\u000b-\u001f]/g,' ').trim().slice(0,2000))
