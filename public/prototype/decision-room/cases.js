// Same order in the collection and the end-of-case links.
export const cases = [
  {
    code:'MG-01', folder:'five-points', art:'act-5',
    topic:['年度檢討','Annual review'],
    title:['少賺的五個百分點，究竟去了哪裡？','Where did the five percentage points go?'],
    question:['今年少賺了，|該全面漲價嗎？','Below forecast.|Raise every price?']
  },
  {
    code:'TL-01', folder:'tools-us-deal', art:'call',
    topic:['通路談判','Retail negotiation'],
    title:['五五分，分的是哪一筆？','Half of which duty?'],
    question:['大賣場要你分攤關稅，|這張大單接不接？','Split the tariff to win|a big retail order?']
  },
  {
    code:'LG-01', folder:'carry-on-service', art:'01-wheel',
    topic:['售後責任','After-sales service'],
    title:['兩美元的輪子','The two-dollar wheel'],
    question:['輪子只值兩美元，|換新箱誰買單？','A $2 wheel breaks.|Replace the whole bag?']
  },
  {
    code:'WP-01', folder:'wallpaper-seven-days', art:'inspection',
    topic:['客訴危機','Customer complaint'],
    title:['飯店開幕倒數七天','Seven days to opening'],
    question:['飯店下週開幕，|壁紙有色差怎麼辦？','Wallpaper mismatch.|Delay the opening?']
  }
]

export function relatedCases(code, lang, complete) {
  const nav = document.querySelector('.case-links')
  const en = lang === 'en'
  const index = cases.findIndex(c => c.code === code)
  const next = cases[(index + 1) % cases.length]
  nav.setAttribute('aria-label',en ? 'The Decision Room' : '商業判斷現場')
  const list = document.createElement('a')
  list.href = '../decision-room/?lang=' + lang
  list.textContent = en ? 'All four cases' : '商業判斷現場 · 四個案例'
  // Keep a visitor's in-progress work, including private annual figures, in its original tab.
  list.target = '_blank'
  list.rel = 'noopener noreferrer'
  nav.replaceChildren(list)
  if (complete) {
    const link = list.cloneNode(false)
    link.href = '../' + next.folder + '/?lang=' + lang
    link.textContent = (en ? 'Next case · ' : '下一個難題 · ') + next.title[en ? 1 : 0]
    nav.append(link)
  }
}
