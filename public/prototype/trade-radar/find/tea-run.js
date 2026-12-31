// A real run on 2026-12-24. We opened the pages it cited; what each page really says is written here in our own words.
// Names and addresses stay off the page: each company is described by what it does.
export const RUN=[
  {name:['一家日本茶專賣店','A Japanese tea shop'],what:['官網寫著歡迎日本茶的供應商來談，不過茶一定要是日本產的。','Its site welcomes suppliers of Japanese tea, but the tea must come from Japan.'],ask:['第一次最少要進多少？','What is the smallest first order?'],
    // Its supplier page read again on 27 December 2026: tea must come from Japan; tea tools need not.
    hold:['你供的是台灣茶？這家先暫緩。它的供應商頁寫明茶要日本產，先別寄樣，也別報價。','Supplying tea from Taiwan? Put this one on hold. Its supplier page says the tea must come from Japan, so send no samples or quotes yet.']},
  {name:['一家茶葉進口調配商','A tea importer and blender'],what:['自己進口、自己調配，再批發給飯店和咖啡店。','Imports and blends tea, then sells it wholesale to hotels and cafés.'],ask:['會不會買別人做好的茶，還是只買原料？','Do you buy finished tea, or only leaf for your own blends?']},
  {name:['一家多品牌茶葉網店','A shop selling several tea brands'],what:['一個網站賣好幾個牌子的茶。','One shop selling several brands of tea.'],ask:['要不要進新牌子，由誰決定？','Who decides whether to take on a new brand?']}]
// Found; the main pages it cited, opened by us; suppliers welcomed in public; known to be buying.
export const TALLY=[['8',['找到的公司','companies found']],['8',['打開它引用的主要網頁，內容對得上','match the main pages it cited, which we opened']],['1',['公開寫著歡迎新供應商','says in public that it welcomes suppliers']],['0',['確定會買，這要你自己去問','known to be buying. That is for you to ask']]]
