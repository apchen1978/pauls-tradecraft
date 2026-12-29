// The links open public exercises only. Never pass quote fields to a case.
const cases = {
  bowl: ['jp', '日本水碗', 'Japan · Pet bowls'],
  curtain: ['de', '德國窗簾', 'Germany · Curtains'],
  flask: ['au', '澳洲保溫瓶', 'Australia · Bottles'],
  umbrella: ['uk', '英國摺疊傘', 'UK · Umbrellas'],
  backpack: ['sg', '新加坡背包', 'Singapore · Backpacks'],
  paper: ['wallpaper-seven-days', '飯店開幕倒數七天', 'Seven days to opening'],
  luggage: ['carry-on-service', '兩美元的輪子', 'The two-dollar wheel'],
  tools: ['tools-us-deal', '五五分，分的是哪一筆？', 'Half of which duty?']
}

const evidence = {
  colors: {
    source: 'bowl',
    why: ['每色分開起訂，熱賣色的數量補不了另一色的缺口。', 'Each colour has its own minimum. A strong colour cannot cover a smaller run.'],
    example: ['每色起訂 150 個。三色各訂 100 個，工廠得做 450 個。', 'At a minimum of 150 per colour, three orders of 100 require 450 bowls.'],
    counter: ['同樣訂 300 個，改兩色各 150 個就能剛好做完。先問買方能否減色。', 'Two colours of 150 fill the same order of 300 exactly. Would the buyer accept fewer colours?']
  },
  quality: {
    source: 'curtain',
    why: ['用樣品跟買方指定尺寸比，先確認雙方量的是同一個部位。', 'Compare the sample with the requested size at the same measuring point.'],
    example: ['要求洗後 270 公分。按縮水 3% 估算，洗前 279 公分，洗後約 270.63 公分。', 'A 279 cm panel with 3% shrinkage finishes at about 270.63 cm against a 270 cm brief.'],
    counter: ['若買方只接受 ±0.5 公分，差 0.63 公分就要重做，即使公司接受 ±1 公分。', 'If the buyer allows only ±0.5 cm, a 0.63 cm deviation fails even when your team allows ±1 cm.']
  },
  custom: {
    source: 'flask',
    why: ['多買的零件會占用現金。先確認下批能否沿用。', 'Unused parts tie up cash. Check whether the next order can use them.'],
    example: ['300 支瓶子要同色蓋，瓶蓋起訂 1,000 個。剩下 700 個占用 US$560。', 'Matching lids for 300 bottles require a run of 1,000. The 700 spares tie up US$560.'],
    counter: ['買方若簽認現貨黑蓋，就能按單採購，省下這筆墊款。', 'If the buyer signs off on stock black lids, you can buy exactly 300 and avoid that advance.']
  },
  parts: {
    source: 'flask',
    why: ['齊料才能組裝。先把預留和多做的成品也算進需求。', 'Every unit needs its parts, including reserves and extra production.'],
    example: ['保溫瓶要分別核對瓶身和瓶蓋。300 支瓶身需要 300 個合規的蓋子。', 'Check bodies and lids separately. A run of 300 bottles needs 300 matching lids.'],
    counter: ['即使有 1,000 個黑蓋，買方只簽過同色蓋時，可用黑蓋仍是零。', 'A thousand black lids count as zero usable lids if the buyer approved only matching ones.']
  },
  print: {
    source: 'backpack',
    why: ['印標和開版有固定成本。先核對有書面承諾的同規格數量。', 'Setup has a fixed cost. Count written orders for the same specification.'],
    example: ['海外新製起訂 500 個。確認 100 個，還差 400 個。', 'The factory minimum is 500 bags. A firm order for 100 leaves a gap of 400.'],
    counter: ['買方預估全年會買 600 個，首單仍只確認 100 個。先拿到追加訂單再排產。', 'A forecast of 600 bags still leaves only 100 committed. Get the additional orders before booking production.']
  },
  event: {
    source: 'umbrella',
    why: ['到貨日要倒扣生產和運送天數。還要確認誰先簽樣。', 'Count back from delivery for production and transit. Sample approval order can also change the schedule.'],
    example: ['傘和背包一起出貨，先簽背包要 54 天，先簽傘只要 47 天就能合包。', 'For the joint shipment, approving the bag first takes 54 days to pack. Approving the umbrella first takes 47.'],
    counter: ['若第 50 天要到貨，運送要 5 天，第 47 天才合包仍會晚 2 天。', 'If delivery is due on day 50 and shipping takes five days, packing on day 47 still leaves you two days late.']
  },
  batch: {
    source: 'paper',
    why: ['同批預留能減少色差風險，未承購的存貨會占用資金。', 'Holding one dye lot reduces shade risk but ties up cash until someone buys it.'],
    example: ['飯店要如期開幕，先核對各卷批號，保留包裝，再跟原廠談補貨。', 'With opening day close, check lot numbers and keep wrappers before arranging replacements with the mill.'],
    counter: ['即使倉庫有貨，批號不同仍要先試貼。把承購期限和剩貨歸屬寫清楚。', 'Stock from another lot still needs a trial panel. Agree who takes surplus rolls and by when.']
  },
  warranty: {
    source: 'luggage',
    why: ['工資、補寄和退件都會吃掉售後預算。逐筆核對工單。', 'Labour, shipping and returns all use the service budget. Match each claim to a work order.'],
    example: ['一組輪子只要 US$2，六筆維修若每筆工資 US$60，光工資就是 US$360。', 'A wheel kit costs US$2. Six repairs at US$60 each add US$360 in labour alone.'],
    counter: ['即使費用低於上限，也要剔除重複請款，不能讓買方單方面扣款。', 'Even below budget, reject duplicate claims and unilateral deductions.']
  },
  credit: {
    source: 'tools',
    why: ['墊款愈久，可用來接下一單的現金就愈少。', 'The longer you finance a buyer, the less cash you have for the next order.'],
    example: ['大賣場要求驗收後 90 天付款。先查徵信，再談訂金、付款保障和融資成本。', 'The retailer asks for 90 days after acceptance. Check credit, then negotiate a deposit, payment protection and financing costs.'],
    counter: ['即使有不可取消的訂單和 10% 訂金，尾款仍可能收不到。', 'A firm purchase order and a 10% deposit still leave the balance exposed.']
  },
  margin: {
    source: 'tools',
    why: ['先扣掉我方要付的費用，才知道這筆訂單還能留多少。', 'Deduct the costs you carry to see what remains from the order.'],
    example: ['工具每組報 US$28 含稅。買方承諾分攤一半，得先寫清楚分攤哪一筆。', 'The US$28 price includes duty. Put in writing which duty the buyer will split.'],
    counter: ['同一個報價，買方分攤全部關稅的一半可留 17.21%，只分攤新增關稅的一半就剩 12.96%。', 'The same price leaves 17.21% if the buyer covers half of all duty, but 12.96% if they cover half of the increase.']
  },
  fx: {
    source: 'tools',
    why: ['美元收款、台幣付成本時，匯率下降會壓縮訂單貢獻。', 'When sales are in USD and costs are in TWD, fewer TWD per dollar compresses contribution.'],
    example: ['五金試單匯率從 32 降到 29.5，貢獻率從 17.21% 降到 12.77%。', 'At USD/TWD 29.5 instead of 32, the tools pilot falls from 17.21% to 12.77%.'],
    counter: ['若工廠也收美元，先扣掉這部分再估曝險。台幣成本占比為零時，這項試算的貢獻率不變。', 'Exclude USD supplier costs from exposure. With a zero TWD share, the test rate leaves contribution unchanged.']
  }
}

export function caseEvidence(id, t) {
  const {source, why, example, counter} = evidence[id]
  const [route, cn, en] = cases[source]
  const lang = t('zh','en')
  const href = route.length === 2
    ? `../trade-radar/?lang=${lang}&mode=engine&industry=${route}`
    : `../${route}/?lang=${lang}`
  return `<div class="oq-evidence">
    <p><b>${t('為什麼看這項','Why it matters')}</b> ${t(...why)}</p>
    <p><a href="${href}" target="_blank" rel="noopener noreferrer">${t('案例演練','Practice case')} · ${t(cn,en)} ↗</a>${t(...example)}</p>
    <p><b>${t('換個條件','What if?')}</b> ${t(...counter)}</p>
  </div>`
}
