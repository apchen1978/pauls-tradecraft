import { runScript } from './buyer-script.js?v=1'

const opening = {
  splitOk: [[
    'We are shifting 42-pc CR-V socket sets out of mainland China. Can your Taiwan factory hold US$28 DDP and split the import duty 50/50?',
    '我們正把 42 件鉻釩鋼套筒組轉出中國大陸。你們台灣廠能守住 DDP US$28，並且把進口關稅對半分攤嗎？',
  ]],
  fobStrong: [[
    'Our US broker clears our tool containers directly. If you quote FOB Taiwan with MIT origin papers, what 500-set lead time can you hold?',
    '我們美國報關行直接處理工具貨櫃。若改報台灣 FOB 並備妥台灣製造（MIT）產地文件，500 組交期能抓幾天？',
  ]],
  fxSqueeze: [[
    'Our Q2 price sheet is locked. If the Taiwan dollar strengthens to 29.5, are you asking us to absorb the FX difference on top of duty?',
    '我們第二季價目表已經鎖了。台幣升到 29.5 時，你們是要我們在關稅之外再吸收匯差嗎？',
  ]],
  fullDutyHold: [[
    'Two other factories offered all-in DDP pricing. Why should our team share the tariff risk on a first 500-set trial?',
    '另外兩家工廠報的是全包 DDP 到倉價。第一次 500 組試單，為什麼要我們分擔關稅風險？',
  ]],
}

export const questions = {
  splitOk: [
    'Who acts as Importer of Record on DDP, and can your broker confirm the actual HTS 8204.12.00 rate for Taiwan origin?',
    '若走 DDP，美國進口商由哪一方掛名？能否請報關行核實台灣產地 HTS 8204.12.00 的實際稅率？',
  ],
  fobStrong: [
    'Can we quote FOB Taiwan alongside DDP so your finance team compares customs duty separately?',
    '我們能否同時提供台灣 FOB 與 DDP 兩欄報價，讓財務分開核對海運與進口關稅？',
  ],
  fxSqueeze: [
    'At NT$29.5/USD, a 50/50 DDP split falls below our 15% contribution floor. Could we switch to FOB or add an FX band?',
    '台幣升到 29.5 時，DDP 對半分攤會跌破 15% 紅線。能否改報台灣 FOB，或加上匯率調整區間？',
  ],
  fullDutyHold: [
    'Covering 100% of the demo duty drops our contribution to 5.86%. Can we verify the actual MIT rate and compare FOB terms?',
    '全額吸收示範關稅會讓邊際貢獻率掉到 5.86%。我們能否先核實台灣產地實際稅率，再對照 FOB 報價？',
  ],
}

const responses = {
  splitOk: [
    'Our broker can confirm the Taiwan HTS 8204.12.00 rate this week. Finance has to sign off on Importer of Record.',
    '我們報關行這週會核對台灣 HTS 8204.12.00 實際稅率。進口商掛名則須財務會簽。',
  ],
  fobStrong: [
    'Yes. Putting FOB Taiwan beside DDP makes it much easier for our team to compare landed costs.',
    '可以。把台灣 FOB 和 DDP 並列，我們團隊比較到岸成本會清楚很多。',
  ],
  fxSqueeze: [
    'Show us the two-column sheet with your 30-day FX validity. I cannot commit to DDP without finance reviewing it.',
    '把附 30 天匯率效期的雙欄報價寄來。財務複核前，我還不能答應 DDP 條件。',
  ],
  fullDutyHold: [
    'Fair—send FOB Taiwan plus an indicative DDP estimate once our broker confirms the actual tariff rate.',
    '合理——等我們報關行核實實際稅率後，請把台灣 FOB 與附條件 DDP 試算一起寄來。',
  ],
}

const script = {
  opening,
  first: Object.fromEntries(
    Object.keys(opening).map((k) => [
      k,
      {
        ask: questions[k],
        check: [
          'I will separate China mainland import clues from actual Taiwan HTS duty and quote FOB beside DDP.',
          '我會把自中國大陸進口線索與台灣實際稅率分開核對，並提供 FOB 與 DDP 雙欄試算。',
        ],
        promise: [
          'No problem—we will absorb all US duties and lock the USD price for six months.',
          '沒問題，美國進口關稅我們全額吸收，美元單價直接鎖定半年。',
        ],
      },
    ])
  ),
  second: (key, pick) => [
    pick === 'promise'
      ? [
          'Wait—if FX or tariffs move next month, will you hold quality on our 60-day reorders or come back for a surcharge?',
          '等一下——如果下個月匯率或關稅變動，你們 60 天補貨能守住品質嗎，還是會回頭加價？',
        ]
      : pick === 'ask'
        ? responses[key]
        : [
            'Good. Add the Importer of Record line and your quote validity window before Friday’s review.',
            '很好。週五複核前，請把美國進口商掛名欄位和報價效期一併列出來。',
          ],
  ],
  steady: {
    date: [
      'I will list open customs and FX checks, get management approval and confirm our review date.',
      '我會列出待核稅率與匯率條件，請負責人覆核後再確認下次討論日期。',
    ],
    vague: [
      'We ship plenty of tools to the US.',
      '我們出過很多五金工具去美國，沒問題。',
    ],
    push: [
      'Can we lock the 500-set DDP order today?',
      '那我們今天就先鎖定這 500 組 DDP 訂單？',
    ],
  },
  promised: {
    correct: [
      'Let me correct that—any duty absorption or FX lock requires management approval and broker HTS verification first.',
      '我收回剛才那句——關稅吸收與匯率鎖定須先經報關行核稅並由負責人核准。',
    ],
    insist: [
      'Trust me, we will make it up on repeat containers.',
      '放心，後面幾櫃再補回來就好。',
    ],
    push: [
      'Let us start production right away anyway.',
      '不管怎樣，我們現在就先排產開工。',
    ],
  },
  last: (_, pick) =>
    ({
      date: [
        'Works for me. Send the two-column sheet and CR-V torque checklist for Friday’s meeting. No PO yet.',
        '可以。請把雙欄報價表和鉻釩鋼扭力清單寄來週五討論。目前尚未下單。',
      ],
      vague: [
        'Then you know our broker needs the exact HTS code and MIT origin papers first.',
        '那您一定知道，我們報關行得先看確切稅則和台灣產地文件。',
      ],
      push: [
        'Not yet. No DDP order is signed until Importer of Record and duty rates are confirmed.',
        '還不行。進口商和實際稅率沒確認前，不會簽任何 DDP 訂單。',
      ],
      correct: [
        'Glad you caught that now. An honest FOB option beats a surprise surcharge later.',
        '還好現在就說清楚。誠實的 FOB 對照比出貨前臨時加價可靠得多。',
      ],
      insist: [
        'A repeat forecast does not cover a losing first lot. I need approved terms on the first 500 sets.',
        '後續預估不能拿來貼補賠錢的首批。我需要的是這 500 組經核准的明確條款。',
      ],
      pushed: [
        'Do not start production without a signed PO and verified HTS duty terms.',
        '沒有正式採購單和核實後的關稅條款，請不要先排產。',
      ],
    })[pick],
  follow: {
    promise: ['Withdraw the unapproved duty/FX promise.', '先撤回未經核准的關稅與匯率承諾。'],
    date: ['Verify HTS 8204.12.00 with broker and review with decision-maker.', '向報關行核實 HTS 8204.12.00 並交負責人複核。'],
    correct: ['Record the correction and send a two-column FOB/DDP estimate.', '記錄更正並送出 FOB／DDP 雙欄參考表。'],
    insist: ['Check contribution floor before relying on repeat orders.', '勿以未簽約續單補貼首單，先核邊際貢獻率底線。'],
    vague: ['Gather written IOR, duty basis and quote validity.', '補齊書面進口商、稅費基準與效期。'],
    push: ['Hold production until PO and terms are approved.', '未簽單與核准條款前暫緩排產。'],
  },
}

export function toolsConversation(re, picks = []) {
  const openingMood = re.key === 'fullDutyHold' || re.key === 'fxSqueeze' ? 'skeptical' : 'neutral'
  return runScript(script, re.key, openingMood, picks)
}
