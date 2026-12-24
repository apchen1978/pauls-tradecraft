const clean=(s,n)=>String(s??'').replace(/[\u0000-\u001f【】]/g,' ').replace(/\s+/g,' ').trim().slice(0,n)
// known: only the numbers the visitor typed. The example numbers on the page never go into the text.
export function instruction({product,from,to,known={}},zh){
  const p=clean(product,60)||(zh?'我的產品':'my product'),a=clean(from,40)||(zh?'出口港':'the port of loading'),b=clean(to,40)||(zh?'進口港':'the port of discharge')
  const N=zh?{goods:'FOB 貨價',freight:'海運費',insurance:'保險費',profit:'這批的邊際貢獻'}:{goods:'FOB value of the goods',freight:'sea freight',insurance:'insurance',profit:'expected profit'}
  const have=Object.keys(N).filter(k=>known[k]!==undefined).map(k=>`${N[k]} US$${known[k]}`),miss=Object.keys(N).filter(k=>known[k]===undefined).map(k=>N[k])
  return zh?`我想把【${p}】從【${a}】用船運到【${b}】。請幫我想：該報 FOB 還是 CIF？

我知道的數字：${have.length?have.join('、'):'還沒有'}
${miss.length?`我還沒問到的：${miss.join('、')}\n`:''}
先用大白話寫三行，每行不超過 30 個字：
1. 建議先報哪一個
2. 為什麼
3. 我現在最該先問誰、問哪一句

再寫：
- CIF 至少要比 FOB 多報多少，把算式列出來
- 出貨前運費漲兩成，誰吸收，差多少錢
- 貨在海上壞了，FOB 和 CIF 各算誰的損失，誰去找保險公司

請照這些規則：
- 以 Incoterms 2020 為準，附上你查到的網頁。
- 我還沒問到的數字，寫「要問貨代」，不要替我編。
- 不要把「運費誰付」和「風險誰扛」講成同一件事。
- 如果是用貨櫃出貨，告訴我要不要改用 FCA 或 CIP，為什麼。
- 稅、報關費和港口雜費先列成「還沒算」。
- 不要替我答應客戶，最後由我決定。`:`I want to ship [${p}] by sea from [${a}] to [${b}]. Help me think: should I quote FOB or CIF?

Numbers I know: ${have.length?have.join(', '):'none yet'}
${miss.length?`Numbers I have not asked for yet: ${miss.join(', ')}\n`:''}
Start with three lines in plain words, no more than 15 words each:
1. Which one to quote first
2. Why
3. Who I should ask now, and the one question to ask

Then write:
- The least a CIF quote must add to FOB, showing the sum
- If freight rises by a fifth before shipping, who pays for it and how much
- If the goods are damaged at sea, whose loss it is under FOB and under CIF, and who claims on the insurance

Please follow these rules:
- Use Incoterms 2020 and give the pages you found.
- For numbers I have not asked for yet, write "ask the forwarder". Do not make them up.
- Do not treat "who pays the freight" and "who carries the risk" as the same thing.
- If the goods go in a container, say whether FCA or CIP would fit better, and why.
- List taxes, customs fees and port charges as "not included yet".
- Do not agree to anything with the client for me. I decide.`
}

export const FOLLOW=[
  {id:'forwarder',name:['貨代要怎麼問？','What do I ask the forwarder?'],ask:'',
    zh:()=>`請幫我寫一段可以直接貼給貨代的詢價，條列就好，不超過 10 行。

要問到：
- 海運費，還有哪些費用沒包在裡面
- 這個價格保留到哪一天
- 併櫃還是整櫃比較划算
- 貨要在哪裡、哪一天以前交給他
- 保險費多少，保的是哪一種、賠什麼、不賠什麼

我還沒給你的資料（重量、體積、件數）留空格讓我填，不要編。`,
    en:()=>`Write an enquiry I can paste to a forwarder. A short list, no more than 10 lines.

It must ask for:
- The sea freight, and which charges are not included
- How long the price holds
- Whether a shared or a full container costs less
- Where and by which day the goods must be handed over
- The insurance cost, which cover it is, and what it does and does not pay for

Leave blanks for what I have not given you (weight, volume, number of cartons). Do not make them up.`},
  {id:'change',name:['客戶要我改報 CIF','The client wants CIF instead'],ask:'reply',
    zh:c=>`我報了 FOB，客戶要我改成 CIF。${c?`他的原話是：\n「${c}」\n`:''}
請用大白話告訴我：
1. 改成 CIF，我多扛了哪些事？
2. 回覆他之前，要先跟貨代要哪幾個數字？
3. 報價上一定要寫清楚哪三件事？（例如運費保留到哪一天）

再給我一句可以回他的話，中文和英文各一句，不要先答應價格。`,
    en:c=>`I quoted FOB and the client wants CIF.${c?` Their words:\n"${c}"\n`:''}
Tell me in plain words:
1. What more do I take on under CIF?
2. Which numbers must I get from the forwarder before I reply?
3. Which three things must the quote make clear? (For example, how long the freight price holds)

Then give me one line I can send back. Do not agree to a price yet.`},
  {id:'damage',name:['貨在海上壞了，怎麼辦？','What if the goods are damaged at sea?'],ask:'',
    zh:()=>`如果貨在海上壞了，請分成 FOB 和 CIF 兩種情況，用大白話告訴我：
1. 損失算誰的？從哪一個時間點開始算？
2. 誰去找保險公司，要準備哪些文件？
3. CIF 只買最低保險，哪些常見的情況可能不賠？
4. 我現在可以先做哪一件事，避免到時候吵架？

以 Incoterms 2020 為準，附網頁。這不是法律意見，不確定的地方直接說要問保險公司或律師。`,
    en:()=>`If the goods are damaged at sea, tell me in plain words for FOB and for CIF:
1. Whose loss is it, and from which moment?
2. Who claims on the insurance, and with which documents?
3. With only the minimum cover under CIF, which common cases may not be paid?
4. What one thing can I do now to avoid an argument later?

Use Incoterms 2020 and give the pages. This is not legal advice, so where you are not sure, tell me to ask the insurer or a lawyer.`},
  {id:'container',name:['用貨櫃出，要改 FCA 嗎？','Shipping in a container: FCA instead?'],ask:'',
    zh:()=>`我的貨是用貨櫃出的，在碼頭或貨櫃場就交給運輸公司，還沒裝上船。

請用大白話告訴我：
1. 這種情況寫 FOB，中間會有哪一段沒人說清楚算誰的？
2. 改寫 FCA，差在哪裡？要寫哪個地點？
3. 如果客戶用信用狀付款，要不要「已裝船」提單？FCA 能不能拿到？
4. 客戶只習慣 FOB，我要怎麼跟他說？一句話就好。

以 Incoterms 2020 為準，附網頁。不確定就說不確定。`,
    en:()=>`My goods go in a container. I hand them to the carrier at a terminal or depot, before they are loaded on the ship.

Tell me in plain words:
1. If I write FOB here, which part of the journey is left unclear?
2. What changes with FCA, and which place should I name?
3. If the client pays by letter of credit, do I need an on-board bill of lading? Can I get one under FCA?
4. The client is only used to FOB. What one sentence could I say?

Use Incoterms 2020 and give the pages. If you are not sure, say so.`}
]
