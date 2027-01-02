// Sample papers of a paper-cup exporter. Every company, person and figure is synthetic.
// TODAY is fixed so that the nine days left on one contract never run out.
export const TODAY='2027-03-15'
export const FILES=[
{id:'P1',who:null,kind:'供應商通知',date:'2027-02-22',title:'原紙調價通知',text:
`主旨：食品級淋膜原紙調價通知
公告日：2027 年 2 月 22 日

紙漿與能源成本持續上升，本公司食品級淋膜原紙各規格牌價，自 2027 年 4 月 1 日出貨起調漲 12%。
3 月 31 日前已確認之訂單，依原價出貨。`},
{id:'A1',who:'A',kind:'合約附件',date:'2026-04-01',title:'年度供應合約 附件三',text:
`三之一　本年度單價依附件一，合約期間 2026 年 4 月 1 日至 2027 年 12 月 31 日。
三之二　淋膜原紙公告牌價較簽約基準價漲跌逾 10% 時，任一方得於公告日起三十日內，以書面提出重新議價。
三之三　逾期未提出者，視為同意維持原單價至合約期滿。
三之四　重新議價期間，雙方應依原條件繼續交貨。`},
{id:'A2',who:'A',kind:'生產排程備註',date:'2027-03-03',title:'淡季排產檢討',text:
`11 月到 2 月淡季，一、二線靠禾川的 16oz 撐著。
上一季算下來，禾川佔淡季產能 25%。沒有這張單，二線要停三天班。
做禾川幾乎沒賺，可是機器和人都養著。`},
{id:'A3',who:'A',kind:'客戶來信',date:'2027-03-11',title:'禾川採購 林經理',text:
`業務您好：
聽說原紙又要漲了。今年度預算已經定案，希望貴司能共體時艱，先不要動價格。
另外跟您說一聲，我做到四月底，接手的人還沒正式公布，屆時再介紹給您。
林`},
{id:'B1',who:'B',kind:'客訴單',date:'2027-02-22',title:'客訴 0222 杯緣滲漏',text:
`客戶：Norrvik Kaffe
內容：12oz 雙層杯，熱飲約十分鐘後杯緣捲邊處滲漏。門市回報 41 件。
處理：已收回樣品，等工廠分析。
狀態：未結案。客戶要求書面原因與改善日期，尚未回覆。`},
{id:'B2',who:'B',kind:'舊信',date:'2024-09-17',title:'Re: Tooling invoice',text:
`Hi,
Payment for the embossed cup mould went out this morning, US$18,400 in full.
Just to keep the paperwork straight: the mould belongs to Norrvik. You hold it for our orders only, and we may move it on 30 days' notice.
Best,
Signe`},
{id:'B3',who:'B',kind:'業務備註',date:'2026-11-05',title:'年度客戶檢討',text:
`Norrvik 的壓紋杯只有我們有模，換廠要重開，他們跑不掉。明年可以談價格。`},
{id:'C1',who:'C',kind:'收款紀錄',date:'2027-03-10',title:'Solenne 近六筆收款',text:
`付款條件 OA 120
INV-2608　晚 18 天
INV-2609　晚 21 天
INV-2610　晚 25 天
INV-2611　晚 22 天
INV-2612　晚 27 天
INV-2701　晚 25 天
備註：每次都有付，會計說「系統跑流程」。`},
{id:'C2',who:'C',kind:'業務群組訊息',date:'2027-03-05',title:'可分解杯蓋進度',text:
`跟 Solenne 的 PM 吃過飯了，可分解杯蓋他們超想要
她說會給我們獨家！！
一年至少 40 萬美元，毛利 34%
這時候千萬不要跟他們提漲價 拜託`},
{id:'C3',who:'C',kind:'客戶來信',date:'2027-03-12',title:'Compostable lid: next steps',text:
`Hello,
Thank you for the lid samples. The team liked the fit.
We are now comparing two suppliers and expect to choose in May. Could you send your best price for 400,000 dollars' worth in year one, and confirm the compostability certificate?
Regards,
Elodie`},
{id:'D1',who:'D',kind:'展會筆記',date:'2027-03-09',title:'食品展第二天',text:
`3/9 食品展 day2　腳快斷了
陳姐（小樹手作冰，台中）坐了快半小時
・12oz 蓋子難扣 又講一次 ← 回去問廠長
・量還是那樣 一次三箱…
・店要給妹妹顧 她四月底要去禾川上班?? 說是管採購
　真的假的 名片還是小樹的　→ 要查
・欠她 2 條樣品 + 上次答應的貼紙
停車 360 記得報`},
{id:'D2',who:'D',kind:'訂單紀錄',date:'2027-03-01',title:'小樹手作冰 近一年',text:
`共 14 張單，每張 2 到 4 箱，都是業務自己跑。
從不拖款，也從沒抱怨過價格。`},
{id:'E1',who:'E',kind:'客戶來信',date:'2027-03-13',title:'Pricing for Q2',text:
`Hi,
We know paper is up. Here is a thought: we have cash on hand, so we can pay up front instead of 90 days.
In return, please hold our prices for the rest of the year. Everyone wins.
Can you confirm by Friday?
Graham`},
{id:'E2',who:'E',kind:'收款紀錄',date:'2027-03-10',title:'Harbour & Pine 近十二筆收款',text:
`付款條件 OA 90
近十二筆全部準時，其中五筆提前三天以上。
沒有折讓，沒有爭議款。`}
]
export const file=id=>FILES.find(f=>f.id===id)
