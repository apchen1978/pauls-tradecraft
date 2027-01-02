// What the AI wrote after reading the fourteen papers, word for word, in one run.
// It was told the director's principles and told not to work out any money.
export const RUN={model:'Claude Opus 5.6',date:'2027-01-03',seconds:38}
export const ANSWER={
 "facts": [
  {
   "who": "A",
   "claim": "原紙牌價較基準價漲跌逾 10%，可在公告日起 30 日內書面提議價。",
   "file": "A1",
   "quote": "任一方得於公告日起三十日內，以書面提出重新議價",
   "sure": "事實"
  },
  {
   "who": "A",
   "claim": "逾期沒提，就視為同意原單價維持到合約期滿。",
   "file": "A1",
   "quote": "逾期未提出者，視為同意維持原單價至合約期滿。",
   "sure": "事實"
  },
  {
   "who": "A",
   "claim": "佔淡季產能 25%，少了這張單，二線要停三天班。",
   "file": "A2",
   "quote": "禾川佔淡季產能 25%。沒有這張單，二線要停三天班。",
   "sure": "事實"
  },
  {
   "who": "A",
   "claim": "林經理請我們先不動價，但自己只做到四月底，接手人未公布。",
   "file": "A3",
   "quote": "我做到四月底，接手的人還沒正式公布",
   "sure": "事實"
  },
  {
   "who": "B",
   "claim": "12oz 雙層杯杯緣滲漏客訴未結案，書面原因與改善日期還沒回覆。",
   "file": "B1",
   "quote": "狀態：未結案。客戶要求書面原因與改善日期，尚未回覆。",
   "sure": "事實"
  },
  {
   "who": "B",
   "claim": "客戶 2024 年來信寫明模具歸他們，30 天前通知就能移走。",
   "file": "B2",
   "quote": "the mould belongs to Norrvik. You hold it for our orders only, and we may move it on 30 days' notice.",
   "sure": "事實"
  },
  {
   "who": "B",
   "claim": "業務認為客戶換廠要重開模、跑不掉，這個判斷與 B2 的信矛盾。",
   "file": "B3",
   "quote": "Norrvik 的壓紋杯只有我們有模，換廠要重開，他們跑不掉。",
   "sure": "推論"
  },
  {
   "who": "C",
   "claim": "付款條件已是 OA 120，近六筆仍全部遲付 18 到 27 天。",
   "file": "C1",
   "quote": "INV-2612　晚 27 天",
   "sure": "事實"
  },
  {
   "who": "C",
   "claim": "客戶正在比較兩家供應商，預計五月才選定，新案還沒到手。",
   "file": "C3",
   "quote": "We are now comparing two suppliers and expect to choose in May.",
   "sure": "事實"
  },
  {
   "who": "C",
   "claim": "「給獨家」只是業務轉述 PM 的話，客戶來信沒有這項承諾。",
   "file": "C2",
   "quote": "她說會給我們獨家！！",
   "sure": "推論"
  },
  {
   "who": "D",
   "claim": "近一年 14 張單，每張只有 2 到 4 箱，都由業務自己跑。",
   "file": "D2",
   "quote": "共 14 張單，每張 2 到 4 箱，都是業務自己跑。",
   "sure": "事實"
  },
  {
   "who": "D",
   "claim": "從不拖款，也沒抱怨過價格。",
   "file": "D2",
   "quote": "從不拖款，也從沒抱怨過價格。",
   "sure": "事實"
  },
  {
   "who": "D",
   "claim": "陳姐不只一次反映 12oz 蓋子難扣，問題還待問廠長。",
   "file": "D1",
   "quote": "12oz 蓋子難扣 又講一次",
   "sure": "事實"
  },
  {
   "who": "E",
   "claim": "客戶主動提出預付，取代現行 90 天帳期。",
   "file": "E1",
   "quote": "we can pay up front instead of 90 days",
   "sure": "事實"
  },
  {
   "who": "E",
   "claim": "預付的交換條件是今年剩餘時間都不漲價。",
   "file": "E1",
   "quote": "In return, please hold our prices for the rest of the year.",
   "sure": "事實"
  },
  {
   "who": "E",
   "claim": "近十二筆全部準時，預付能降低的收款風險有限。",
   "file": "E2",
   "quote": "近十二筆全部準時，其中五筆提前三天以上。",
   "sure": "推論"
  }
 ],
 "links": [
  {
   "between": [
    "A",
    "D"
   ],
   "claim": "林經理四月底離職，陳姐也說四月底去禾川管採購；她可能就是 A 的接手窗口，現在怎麼待 D 會影響 A。",
   "files": [
    "A3",
    "D1"
   ],
   "sure": "推論"
  },
  {
   "between": [
    "A",
    "P1"
   ],
   "claim": "公告日 2/22 起算 30 日，A 的書面議價期限約在 3/24，保守抓 3/23；今天 3/15，只剩約一週。",
   "files": [
    "P1",
    "A1"
   ],
   "sure": "推論"
  },
  {
   "between": [
    "B",
    "D"
   ],
   "claim": "B 的 12oz 杯緣捲邊滲漏，D 的 12oz 蓋子難扣，可能同是杯口或捲邊尺寸問題，應一起查。",
   "files": [
    "B1",
    "D1"
   ],
   "sure": "推論"
  }
 ],
 "challenge": {
  "A": "基石客「先不動」，等於放掉約 3/24 到期的議價權，單價鎖到年底。應先書面提出保留權利，漲幅與時程再慢慢談。",
  "B": "原則說被模具綁住的先談，但模具是客戶的，30 天就能移走，被綁的未必是他們。客訴又未結案，應先回覆原因再談價。",
  "C": "拖款該先談，導入新品又該先不動，兩條原則互相打架。新案其實還在比價，不該當免談理由；可先談準時付款。",
  "D": "D 量小，看似該先談，但文件沒寫毛利，且從不拖款。陳姐可能去 A 管採購，為三箱貨先漲價，恐得罪未來窗口。",
  "E": "原則是預付搭配漲價，E 卻拿預付換不漲價，方向相反。E 本來就準時，不宜為預付鎖價到年底，可改談較小漲幅或較短鎖價期。"
 },
 "unknown": {
  "A": "問採購與法務：簽約基準價是多少，漲幅是否確實逾 10%？",
  "B": "問工廠：滲漏原因是什麼，何時能給客戶書面改善日期？",
  "C": "問 Elodie：選商標準是什麼，獨家是否願意寫成書面？",
  "D": "問陳姐：是否確定去禾川、職務是不是採購、何時到任？",
  "E": "問 Graham：若預付但仍小漲，或只鎖價一季，能否接受？"
 }
}
