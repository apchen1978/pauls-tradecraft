import {cases} from './cases.js?v=auto'

const el = s => document.querySelector(s)
const url = new URL(location.href)
let en = url.searchParams.get('lang') === 'en'
const t = (zh,english) => en ? english : zh

function draw() {
  const suffix = '?lang=' + t('zh','en')
  document.documentElement.lang = t('zh-Hant','en')
  document.title = t('商業判斷現場','The Decision Room') + ' · Paul’s Tradecraft'
  el('#lang').textContent = t('English','中文')
  el('#lang').lang = t('en','zh-Hant')
  el('#home').href = el('#back').href = '/' + suffix
  el('#home-label').textContent = t('← 返回作品集','← Back to Portfolio')
  el('#radar').href = '../trade-radar/' + suffix
  el('#back').textContent = t('回作品集首頁','Portfolio home')
  el('#label').textContent = t('The Decision Room','Paul Chen  /  Business cases')
  el('h1').textContent = t('商業判斷現場','The Decision Room')
  el('#prompt').textContent = t('如果這是你的生意，你會怎麼決定？','What if this were your business?')
  el('#how').textContent = t('每案五幕。你先做決定，再看 AI 反問與 Paul 的經驗判斷。','Five acts per case. Decide first, then see what the AI asks and how Paul would respond.')
  el('#cases').innerHTML = cases.map((c,i) => {
    const [first, second] = t(...c.question).split('|')
    return `<a class="case" data-code="${c.code}" href="../${c.folder}/${suffix}">
      <img src="../${c.folder}/${c.art}-800.webp" alt="" fetchpriority="${i===0?'high':'auto'}">
      <span class="topic"><i>0${i+1}</i>${t(...c.topic)}</span>
      <span class="question">${first}<br>${second}</span>
      <span class="caption">${t(...c.title)}</span>
      <span class="action">${t('換你決定','Your call')}<span aria-hidden="true">⟶</span></span>
    </a>`
  }).join('')
  el('#short').textContent = t('想先輕鬆試一題？','Prefer a quick exercise?')
  el('#play').textContent = t('外銷小劇場 · 3 個人物故事','Export stories · Meet the team')
  el('#play').href = '../trade-radar/play/' + suffix
  el('#quick').textContent = t('三分鐘練習 · 四個決定','Four decisions in three minutes')
  el('#quick').href = '../four-decisions/' + suffix
  el('#demo').textContent = t('五幕互動 · 示範資料 · AI 反問預寫 · 成效未驗證','Five acts per case · Sample data · Scripted AI prompts · Outcomes unverified')
}
el('#lang').onclick = () => {
  en = !en
  url.searchParams.set('lang',t('zh','en'))
  history.replaceState(null,'',url)
  draw()
}
draw()
