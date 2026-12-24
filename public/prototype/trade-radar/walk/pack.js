// What to pack before seeing this client. The order follows what he cares about and what he fears, so two clients
// never get the same bag. who: ai = AI can draft it from your files, you = only you or the factory can supply it.
export function gear(s){
  const l=[
    {id:'lot',on:!!s.scar,name:['同一缸的照片','Photos from one dye lot'],who:'you',why:['他去年吃過虧：兩片顏色不一樣。這張照片比任何介紹都有用。','Last year two panels did not match. This photo does more than any brochure.']},
    {id:'report',on:true,name:['洗滌測試報告','Wash test report'],who:'you',missing:!s.report,why:s.report?['他先看文件，再談價格。用筆圈出方法、日期、長和寬各縮多少。','Documents first, price later. Circle the method, the date and the change in length and width.']:['現在還沒有。先送測，寫清楚哪一天會好。','You do not have one yet. Book the test and write down the day it will be ready.']},
    {id:'sample',on:true,name:['樣品和樣品卡','Sample and sample card'],who:'you',file:'sample',why:['他會先摸布。寫明是示意樣還是量產樣，要跟出貨的是同一款。','He will feel the fabric first. Say if it is a mock-up or a production sample. It must be what you ship.']},
    {id:'spec',on:true,name:['規格卡','Spec card'],who:'ai',file:'spec',why:['品管要看的。一張寫完，不用他來回問。','Quality will check it. One card, so he need not keep asking.']},
    {id:'director',on:(s.score.power?.v??0)>=3,name:['給總監看的一頁','One page for the director'],who:'ai',file:'director',why:['拍板的人你見不到，Jens 要替你說。幫他把話先寫好。','You will not meet the person who decides. Jens speaks for you, so write it for him.']},
    {id:'quote',on:true,name:['報價單','Quotation'],who:'ai',file:'quote',link:l=>`../fob-or-cif/?lang=${l}`,linkName:['FOB 還是 CIF？','FOB or CIF?'],why:['最後才拿出來。數量、運費算到哪裡、有效到哪一天，都要寫。','Bring it out last. State the quantity, how far the freight goes and how long it holds.']}]
  // With an old colour problem, the fabric itself comes right after the photos. Otherwise the report leads.
  if(s.scar) l.splice(1,0,l.splice(2,1)[0])
  return l.filter(x=>x.on)
}
// list: what gear() returned for this client.
export function packPrompt(list,zh){
  const names=list.filter(x=>x.who==='ai').map(x=>x.name[zh?0:1])
  return zh?`我要去見一位客戶，請幫我準備一份商務交付包。我會附上舊資料和這位客戶的畫像。

請先寫這幾份草稿，每份不超過一頁：
${names.map(n=>'- '+n).join('\n')}

寫的時候請照這樣做：
- 每一份的第一句，先講這位客戶最在意的事，不要先介紹我們公司。
- 只用我給你的資料。缺的寫「待補」，並列出要問誰：工廠、會計，還是客戶。
- 沒有報告或證明的，不要寫「符合」「保證」「最好」。
- 價格、交期和付款條件留空格，由我填。
- 用客戶看得懂的話。要給國外客戶的，中文和英文各一份。

最後給我一張清單：哪些已經齊了、哪些還缺、哪一樣缺了就先不要去見這位客戶。`:`I am going to see a client. Help me prepare a commercial pack. I will attach old files and a profile of this client.

Draft these first, each no longer than one page:
${names.map(n=>'- '+n).join('\n')}

Please work like this:
- Open each one with what this client cares about most, not with our company.
- Use only what I give you. Write "to be added" for gaps, and say whom to ask: the factory, the accountant or the client.
- Without a report or certificate, do not write "complies", "guaranteed" or "best".
- Leave price, dates and payment terms blank for me to fill in.
- Use words the client will understand.

End with a checklist: what is ready, what is missing, and which one missing item means I should not go yet.`
}
