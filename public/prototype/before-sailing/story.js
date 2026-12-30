// Story depth module: cross-call reactions, follow-up probes, live desk pings,
// Mia quote reactions, PO red-pen trap inspector, character dossiers, and 5-ending codex.
// Pure narrative & interactive UX layer — never alters economics.js math.

const CODEX_KEY = 'before-sailing.codex.v1';
export const ENDING_IDS = Object.freeze(['gatekeeper', 'crunch', 'missed', 'walkaway', 'dye']);

const crossCallCopy = {
  'site->buy': [
    '「你已經先打給工地林主任了？……好吧，既然你知道西翼晚 105 天，那筆省下來的倉租我本來就打算轉進壁布預算。」',
    '“You already spoke with Ms Lin on site? Fair enough—if you know about the 105-day gap, I can fold that storage saving into the wallcovering budget.”'
  ],
  'buy->site': [
    '「Mia 剛傳訊息問我工期。說實話，西翼根本還沒動工，兩批一起進場只是幫倉儲廠商多賺一筆。」',
    '“Mia just pinged me about the schedule. Honestly, the west wing hasn’t broken ground—shipping everything together only pays the warehouse.”'
  ],
  'mill->site': [
    '「許先生那邊願意分批配布嗎？如果布廠配合得了，工地這邊兩批間隔 105 天反而最省心。」',
    '“Will Mr Hsu split production? If the mill can run two lots 105 days apart, site logistics become far easier.”'
  ],
  'site->mill': [
    '「林主任同意分兩批？那好談多了——東翼先出 1,200 m²，我的染缸排程也比較不卡。」',
    '“Ms Lin agreed to two shipments? That helps—shipping 1,200 m² for the east wing first eases my dye-house schedule too.”'
  ],
  'buy->mill': [
    '「Mia 只肯免訂金還要 90 天？Paul，那我這四成尾款第 100 天一定要準時進帳，不然我壓不下來。」',
    '“No deposit and 90 days from Mia? Then my 40% balance on day 100 is non-negotiable, Paul.”'
  ],
  'mill->buy': [
    '「你連布廠帳期都先摸過底了？那我們就直講這間飯店的數字，別再拿後面四間當籌碼。」',
    '“You already checked terms with the mill? Fine—let’s stick to the real budget for this first hotel and drop the other four.”'
  ]
};

const probes = {
  buy: {
    btn: ['追問 Mia：那四間為何還沒核准？', 'Press Mia: why aren’t the other four approved?'],
    ask: ['「那後面四間一直卡著，總部真正擔心的是什麼？」', '“What’s actually holding up approval on the other four hotels?”'],
    reply: [
      'Mia 停頓了一秒：「營運董事要看第一間東翼開幕後的住客回饋跟結算成本。所以我現在能簽字負責的，只有眼前這一張單。」',
      'Mia pauses for a beat: “The managing director wants guest feedback and final cost reconciliation on hotel one first. The only order I can actually sign today is this one.”'
    ],
    signal: [
      '商場暗訊：永遠別拿還沒核准的「未來量」，來補貼眼前這張壓垮現金流的單。',
      'Commercial cue: never subsidize a cash-draining order with unapproved “future volume.”'
    ]
  },
  site: {
    btn: ['追問林主任：西翼會不會突然催貨？', 'Press Ms Lin: could the west wing pull forward?'],
    ask: ['「如果西翼進度提早，你們現場會不會臨時催我一次出齊？」', '“If the west wing moves faster, could site suddenly demand everything at once?”'],
    reply: [
      '林主任笑了聲：「西翼泥作連驗收排程都還沒出，提早送來我得自己簽倉租加價單。不過兩翼大廳接縫處，你們可得留心同批色差。」',
      'Ms Lin chuckles: “West wing masonry isn’t even scheduled for sign-off—early arrival just hits my storage budget. One heads-up though: both wings meet in the main lobby, so watch dye-lot shade matching.”'
    ],
    signal: [
      '商場暗訊：分批是工地真需求——但大廳接縫埋下了隔天「同染批色差」的伏筆。',
      'Commercial cue: splitting is genuine site relief—and the lobby seam foreshadows tomorrow’s dye-lot question.'
    ]
  },
  mill: {
    btn: ['追問許先生：買家晚付兩週能通融嗎？', 'Press Mr Hsu: any grace if the buyer pays late?'],
    ask: ['「四成尾款壓在第 100 天——如果買家收款晚個兩週，你有緩衝空間嗎？」', '“With 40% due on day 100—if the buyer slips two weeks, is there any grace period?”'],
    reply: [
      '許先生語氣收緊：「第 100 天卡在我月底發薪水，晚一天我就得動自己額度。所以你採購單上『90 天從哪一天起算』，一定要自己盯死。」',
      'Mr Hsu’s tone tightens: “Day 100 hits my payroll run. One day late and I’m drawing my own credit line. Watch the exact start date of that 90-day clock on your buyer’s PO.”'
    ],
    signal: [
      '商場暗訊：布廠第 100 天是硬底線；只要客戶寫成「簽收日 + 90 = 第 110 天」，你就得先墊全額。',
      'Commercial cue: day 100 is a hard wall—if the PO says “site receipt + 90 (day 110),” you fund the whole gap first.'
    ]
  }
};

const cast = [
  {
    id: 'buy',
    name: ['Mia Tan', 'Mia Tan'],
    role: ['新加坡 · 飯店採購經理', 'Singapore · Purchasing manager'],
    stance: ['開價 $11.50、免訂金，拿「後面四間」施壓六點前點頭。', 'Opens at $11.50 with no deposit, leveraging “four more hotels” before 6 p.m.'],
    pressure: ['後面四間未核准；本館仍握有 $720 備用預算，且六點前須向總監交卷。', 'The four follow-ons are unapproved; she holds $720 in reserve and needs a deal before 6 p.m.'],
    leverage: ['+$0.30/m² 單價空間；接受以「提單裝船日」改寫付款起算日。', '+$0.30/m² price room; will accept amending the clock to bill-of-lading on-board date.']
  },
  {
    id: 'site',
    name: ['林主任', 'Ms Lin'],
    role: ['工地主任', 'Site manager'],
    stance: ['採購單預設 2,400 m² 一次到貨，沒有主動提分批。', 'Default PO ships all 2,400 m² together without mentioning site phasing.'],
    pressure: ['西翼晚 105 天才開工，早到貨會白燒 $1,440 現場倉租。', 'West wing starts 105 days later; early delivery burns $1,440 in site storage.'],
    leverage: ['分兩批出貨省下 $1,440（+$0.60/m²），同時把單批墊款直接砍半。', 'Splitting into two lots frees $1,440 (+$0.60/m²) and cuts per-lot cash outlay in half.']
  },
  {
    id: 'mill',
    name: ['許先生', 'Mr Hsu'],
    role: ['布廠負責人', 'Mill director'],
    stance: ['老交情仍堅持裝船付清，年底資金緊。', 'Longstanding partner, defaults to cash on shipment due to year-end payroll.'],
    pressure: ['月底發薪需要穩定回款；只願承擔可控 100 天帳期並收 $300 資金費。', 'Payroll requires predictable cash; accepts a capped 100-day deferral for a $300 fee.'],
    leverage: ['六成裝船付、四成第 100 天付，大幅壓低第 0 天最高墊款。', '60% on shipment, 40% on day 100—sharply reducing day-0 peak funding.']
  }
];

const endings = {
  gatekeeper: {
    name: ['提單守門人', 'The B/L Gatekeeper'],
    hint: ['改約為裝船日起算，且邊際貢獻與墊款雙雙達標', 'Amend to on-board date and meet both targets'],
    epilogue: [
      '18:05，基隆港外燈塔亮起。Mia 回信附上改寫後的 PO——起算日落回提單裝船日，這筆單賺得到，也活得下來。',
      '18:05. The Keelung breakwater light flickers on. Mia sends back the revised PO—90 days from on-board date. Profitable, and fundable.'
    ]
  },
  crunch: {
    name: ['現金流爆表', 'Cash-Flow Squeeze'],
    hint: ['照單簽回原條款，體驗「賺錢卻墊爆」', 'Sign the PO as written and hit a cash crunch'],
    epilogue: [
      '18:02，訂單進了系統，帳上的邊際貢獻好看；但簽收日多出來的 20 天，讓第 105 天成了周轉金最緊的一夜。',
      '18:02. The order books cleanly on paper, yet those 20 hidden transit days turn day 105 into a liquidity cliff.'
    ]
  },
  missed: {
    name: ['差臨門一腳', 'Short of Target'],
    hint: ['改了起算日，但開價或結構仍未同時達標', 'Amend the clause while still missing a target'],
    epilogue: [
      '18:04，Mia 接受了改約，但單價或墊款結構少了一塊拼圖。回到報價或換組電話，就能看見完整解法。',
      '18:04. Mia accepts the amendment, yet one commercial piece is still missing. Reprice or try another call pair.'
    ]
  },
  walkaway: {
    name: ['全身而退', 'Disciplined Walk-Away'],
    hint: ['在條件未明前選擇暫不接單，守住現金', 'Hold the order to protect cash limits'],
    epilogue: [
      '18:00，你禮貌婉拒了六點鐘的倒數壓力。好業務不只會簽單，更知道哪張單不該在沒看清前簽字。',
      '18:00. You decline the six-o’clock rush politely. Good trade craft knows which orders to hold until terms hold up.'
    ]
  },
  dye: {
    name: ['雙幕破局者', 'Two-Act Closer'],
    hint: ['點開「02 / 翌日 08:15」並解完同染批危機', 'Open Act 2 (08:15 next day) and resolve the dye lot'],
    epilogue: [
      '翌日 08:25，連大廳接縫的同染批與書面色差都鎖定了。這才是完整走過一整筆海外工程單的節奏。',
      '08:25 next morning. Even the lobby dye-lot reservation and shade tolerances are locked down.'
    ]
  }
};

export function deskPing(step, calls, en) {
  const t = (zh, e) => (en ? e : zh);
  if (step === 1) {
    return {
      time: '17:48',
      from: t('Mia 簡訊', 'Mia · Text'),
      text: t('「營運總監剛進會議室，六點前能給我數字嗎？」', '“The director just walked into the room—can you send numbers before 6?”')
    };
  }
  if (step === 2) {
    return {
      time: '17:54',
      from: t('基隆船務', 'Keelung Forwarder'),
      text: t('「下週二開往新加坡的併櫃結關單只保留到 18:15。」', '“Cut-off booking for Tuesday’s Singapore vessel closes at 18:15.”')
    };
  }
  if (step === 3) {
    return {
      time: '17:58',
      from: t('Mia 附件 · PO #SG-01', 'Mia · PO #SG-01 attached'),
      text: t('「條款照集團標準範本，沒問題簽回來我就鎖單。」', '“Standard group template attached—sign and return and I’ll lock the order.”')
    };
  }
  return null;
}

export function renderDeskPing(step, calls, en) {
  const ping = deskPing(step, calls, en);
  if (!ping) return '';
  return `<div class="pt-ping" role="note"><span class="pt-ping-dot" aria-hidden="true"></span><b>${ping.time} · ${ping.from}</b><span>${ping.text}</span></div>`;
}

export function renderCrossCall(calls, en) {
  if (calls.length !== 2) return '';
  const pair = calls[0] + '->' + calls[1];
  const line = crossCallCopy[pair];
  if (!line) return '';
  return `<div class="pt-cross"><b>${en ? 'Cross-call reaction' : '前後通話互文'}</b><p>${en ? line[1] : line[0]}</p></div>`;
}

export function renderProbe(callKey, probedMap, en) {
  const p = probes[callKey];
  if (!p) return '';
  const open = !!probedMap[callKey];
  const t = (zh, e) => (en ? e : zh);
  return `<div class="pt-probe ${open ? 'is-open' : ''}">
    <button type="button" class="pt-probe-btn" data-do="probe-${callKey}" aria-expanded="${open}">
      <span>${t(...p.btn)}</span>
      <span aria-hidden="true">${open ? '▴' : '▾'}</span>
    </button>
    ${open ? `<div class="pt-probe-body">
      <p class="pt-probe-ask"><b>${t('你追問', 'You press')}</b>${t(...p.ask)}</p>
      <p class="pt-probe-reply">${t(...p.reply)}</p>
      <p class="pt-probe-cue">${t(...p.signal)}</p>
    </div>` : ''}
  </div>`;
}

export function quoteMood(price, cap, rate, en) {
  const t = (zh, e) => (en ? e : zh);
  if (price > cap) {
    return {
      tone: 'over',
      tag: t('超過上限', 'Over authority'),
      text: t(`Mia 皺眉：「這超過我這間飯店能批的權限（上限 ${rate(cap)}），總部不會點頭。」`, `Mia frowns: “That’s above my approval ceiling (${rate(cap)}) for this hotel—HQ will reject it.”`)
    };
  }
  if (price === cap && price > 1150) {
    return {
      tone: 'edge',
      tag: t('精準踩線', 'At the ceiling'),
      text: t(`Mia 停了兩秒：「你剛好踩在我的權限上限 ${rate(cap)}……只要交付條件對得上，我六點前簽。」`, `Mia pauses: “You hit my exact ceiling at ${rate(cap)}… if delivery fits, I can sign before six.”`)
    };
  }
  if (price > 1150) {
    return {
      tone: 'room',
      tag: t('仍有空間', 'Room left'),
      text: t(`Mia 語氣鬆了下來：「這價格我可以過關——不過你其實還留了 ${rate(cap - price)}/m² 的談判空間。」`, `Mia relaxes: “I can approve that—though you’re still leaving ${rate(cap - price)}/m² on the table.”`)
    };
  }
  return {
    tone: 'low',
    tag: t('買方偷笑', 'Buyer’s ask'),
    text: t('Mia 立刻接話：「照我原價 $11.50？我現在就能發正式 PO 給你——但記得看你的現金流。」', 'Mia jumps in: “My opening $11.50? I’ll issue the PO right now—just watch your cash flow.”')
  };
}

export function renderTrapInspector(activeTrap, a, b, money, en) {
  const t = (zh, e) => (en ? e : zh);
  const gap = money(b.peak - a.peak);
  const items = [
    {
      id: 'trigger',
      label: t('起算日：工地簽收後 90 天', 'Trigger: 90 days from site receipt'),
      risk: t('高風險 · 多吃 20 天', 'High risk · +20 days'),
      note: t(`海運＋清關＋工地簽收要多花 20 天。光這一行字，最高墊款就多壓了 ${gap}（${money(a.peak)} → ${money(b.peak)}）。點左側滑標或下方按鈕，立刻比較改成「提單裝船日」的效果。`,
        `Ocean transit, customs and site sign-off add 20 days. This single phrase ties up ${gap} more in peak cash (${money(a.peak)} → ${money(b.peak)}). Compare switching to the on-board date below.`),
      fix: true
    },
    {
      id: 'deposit',
      label: t('預付款：免訂金（0%）', 'Deposit: None (0%)'),
      risk: t('資金壓力 · 先付後收', 'Cash strain · Pay first'),
      note: t(`免訂金代表裝船前所有布款與出口費都要先墊（依原條款最高墊款 ${money(b.peak)}）。若想評估要求 26%～30% 訂金或短借成本，可直接看旁邊的「主管決策台」。`,
        `Zero deposit means funding material and export costs up front (peaking at ${money(b.peak)} under the draft PO). Use the Management Desk alongside to test a 26%–30% deposit or short-term loan.`),
      fix: false
    },
    {
      id: 'batch',
      label: t('品質條款：未寫同染批允收', 'Quality: Dye-lot terms omitted'),
      risk: t('隱藏伏筆 · 兩翼接縫', 'Hidden snag · Lobby seam'),
      note: t('採購單只寫 2,400 m²，沒寫東、西兩翼大廳接縫是否要求同一染批與封樣保留費。拍板後別漏掉翌日 08:15 的加演急電。',
        'The PO specifies 2,400 m² but omits dye-lot matching and reservation fees where both wings meet in the lobby—watch for tomorrow’s 08:15 follow-up call.'),
      fix: false
    }
  ];
  const picked = items.find(x => x.id === activeTrap) ?? null;
  return `<div class="pt-traps" aria-label="${t('紅筆條款抓漏', 'Red-pen clause check')}">
    <div class="pt-traps-head">
      <b>${t('紅筆抓漏 · 點擊檢查採購單三個暗坑', 'RED-PEN AUDIT · INSPECT 3 CLAUSE TRAPS')}</b>
    </div>
    <div class="pt-trap-pills">${items.map(it => `<button type="button" class="pt-trap-btn${activeTrap === it.id ? ' is-on' : ''}" data-do="trap-${it.id}" aria-pressed="${activeTrap === it.id}">${it.label}</button>`).join('')}</div>
    ${picked ? `<div class="pt-trap-detail" role="region">
      <span class="pt-trap-risk">${picked.risk}</span>
      <p>${picked.note}</p>
      ${picked.fix ? `<button type="button" class="pt-trap-fix" data-do="pin-ship">${t('紅筆改寫預覽：改為提單裝船日起算 →', 'Preview redline: switch to on-board date →')}</button>` : ''}
    </div>` : ''}
  </div>`;
}

export function renderCastDossier(calls, probedMap, en) {
  const t = (zh, e) => (en ? e : zh);
  const cards = cast.map(c => {
    const called = calls.includes(c.id);
    const probed = !!probedMap[c.id];
    const tag = probed ? t('已深挖底牌', 'Deep probed') : called ? t('已通話解鎖', 'Unlocked') : t('僅知公開立場', 'Public only');
    return `<article class="pt-cast-card ${called ? 'is-unlocked' : ''}">
      <div class="pt-cast-head"><strong>${t(...c.name)}</strong><span>${t(...c.role)}</span><em class="pt-cast-tag">${tag}</em></div>
      <p><b>${t('公開立場', 'Public stance')}：</b>${t(...c.stance)}</p>
      ${called
        ? `<p><b>${t('真實壓力', 'Hidden pressure')}：</b>${t(...c.pressure)}</p><p><b>${t('關鍵籌碼', 'Leverage')}：</b>${t(...c.leverage)}</p>`
        : `<p class="pt-cast-locked">${t('真實壓力與籌碼：撥通這通電話才會解鎖。', 'Hidden pressure & leverage unlock once you call.')}</p>`}
    </article>`;
  }).join('');
  return `<details class="pt-cast-box"><summary><span>${t('人物底牌檔案', 'Character dossier')}</span><em>${t(`已解鎖 ${calls.length} / 3 位角色`, `${calls.length} / 3 unlocked`)}</em></summary><div class="pt-cast-grid">${cards}</div></details>`;
}

export function loadCodex() {
  try {
    const raw = JSON.parse(localStorage.getItem(CODEX_KEY) || '[]');
    if (Array.isArray(raw)) return ENDING_IDS.filter(id => raw.includes(id));
  } catch {}
  return [];
}

export function recordEnding(id) {
  if (!ENDING_IDS.includes(id)) return loadCodex();
  const prev = new Set(loadCodex());
  prev.add(id);
  const next = ENDING_IDS.filter(k => prev.has(k));
  try { localStorage.setItem(CODEX_KEY, JSON.stringify(next)); } catch {}
  return next;
}

export function classifyEnding(decision, aOk, bPeak, limit) {
  if (decision === 'decline') return 'walkaway';
  if (decision === 'signed' && bPeak > limit) return 'crunch';
  if (decision === 'edited' && aOk) return 'gatekeeper';
  return 'missed';
}

export function renderCodex(currentId, unlocked, en) {
  const t = (zh, e) => (en ? e : zh);
  const cur = endings[currentId] ?? endings.missed;
  const pills = ENDING_IDS.map(id => {
    const item = endings[id];
    const got = unlocked.includes(id);
    const active = id === currentId;
    return `<div class="pt-codex-item ${got ? 'is-got' : ''} ${active ? 'is-now' : ''}">
      <strong>${got ? '✓ ' : '○ '}${t(...item.name)}</strong>
      <small>${t(...item.hint)}</small>
    </div>`;
  }).join('');
  return `<section class="pt-codex" id="codex" aria-label="${t('商戰結局圖鑑', 'Negotiation ending codex')}">
    <div class="pt-codex-head">
      <div>
        <span class="pt-kicker">${t('本局稱號 · 結局圖鑑', 'RUN ARCHETYPE · ENDING CODEX')}</span>
        <h3>${t(...cur.name)}</h3>
      </div>
      <span class="pt-codex-count">${t(`已解鎖 ${unlocked.length} / ${ENDING_IDS.length}`, `${unlocked.length} / ${ENDING_IDS.length} unlocked`)}</span>
    </div>
    <p class="pt-codex-epilogue">${t(...cur.epilogue)}</p>
    <div class="pt-codex-grid">${pills}</div>
  </section>`;
}
