// The easy view: one short case, one thing to choose, one answer, one line worth keeping. The full desk is one press away.
// It owns no terms and no scores. Each choice presses the desk's own control, and the answer is the one the desk already worked out.
const KEY='trade-radar.view'
const pick=(pair,zh)=>pair[zh?1:0]
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])

// term: the desk control that is pressed. choices: value, then its name in plain words.
// keep: what every choice of this case shows. It must stay true of the sample data; tests/radar-easy.spec.js checks it.
const cases={
  au:{say:['An Australian company expects to use 1,200 bottles a year. The first delivery is 300.','年估 1,200 支保溫瓶，澳洲首批提 300 支。'],
    ask:['How will you handle the lids?','瓶蓋怎麼配？'],term:'#flaskRoute',
    choices:[['bottle','Matched set','整瓶同色'],['lids','Extra lids','只多做蓋'],['stock','Black lid','現貨黑蓋']],
    keep:['A forecast does not cover the remaining stock. Check who commits to the balance.','預估量不能抵庫存，要問清楚誰承購餘量。']},
  ae:{say:['UAE wallpaper trial · 53 and 106 cm rolls.','賣壁紙到阿聯，先比較兩種卷寬。'],
    ask:['Which width can you supply?','你能供哪種寬度？'],term:'#wallWidth',
    choices:[['both','Both','兩種都有'],['53','53 cm only','只有 53 公分'],['106','106 cm only','只有 106 公分']],
    keep:['A width mismatch affects this trial. Check who buys new ranges before dropping the lead.','卷寬影響這次試算。先查誰能引進新系列，再決定要不要放棄這條通路。']},
  de:{say:['German curtains · Quote per metre or per panel?','窗簾賣到德國，布料按直米談，成品先問一包幾片。'],
    ask:['Which one do you sell?','你要賣哪一種？'],term:'#curtainSupply',
    choices:[['both','Both','兩種都賣'],['fabric','Fabric only','只賣布'],['finished','Finished only','只賣做好的']],
    keep:['Fabric and finished curtains do not start with the same company.','賣布和賣做好的窗簾，先找的不是同一家。']},
  us:{say:['US carry-ons · Check wheel height and parts.','美國登機箱，先量含輪尺寸，再談備件。'],
    ask:['What do you do about spare parts?','備用零件，你怎麼給？'],term:'#luggageSpares',
    choices:[['with','Ship with the goods','跟貨一起出'],['request','Send when it breaks','壞了再寄'],['none','None','沒有']],
    keep:['The less you cover after the sale, the fewer companies fit.','售後管得越少，能找的公司就越少。']},
  sg:{say:['You make travel backpacks and are looking at Singapore and the UAE.','你做旅行背包，想賣到新加坡或阿聯。'],
    ask:['What is your smallest order?','最少要訂幾件？'],term:'#moq',
    choices:[['100','100 pcs','100 件'],['300','300 pcs','300 件'],['500','500 pcs','500 件']],
    keep:['A bigger minimum order can change which country comes first.','起訂量變大，先找的國家也可能跟著換。']},
  jp:{say:['You make folding pet bowls and want to sell them in Japan.','你做寵物摺疊水碗，想賣進日本。'],
    ask:['What is your smallest order?','最少要訂幾件？'],term:'#petMoq',
    choices:[['100','100 pcs','100 件'],['300','300 pcs','300 件']],
    keep:['Small lots start with a boutique, larger lots with a chain.','量小先找選物店，量大先找連鎖店。']},
  uk:{say:['A client wants an umbrella and a laptop backpack as one welcome gift.','客戶想把傘和電腦背包，做成一份歡迎禮。'],
    ask:['How will you make the umbrella?','傘，你打算怎麼做？'],term:'[data-umbrella-supply]',
    choices:[['stock','Print on stock','現貨加印'],['made','Make a new one','整把新做'],['unsure','Not sure yet','還沒決定']],
    keep:['Some terms do not change whom to ask first, only what they ask you.','有些條件不會換掉第一家，只會改變他問你什麼。']},
  'tools-us':{say:['You make 42-pc CR-V socket wrench sets in Taiwan (Made in Taiwan, MIT) for the US. The buyer asks to split the demo 24% import duty 50/50 on 500 sets.','你做台灣製造（Made in Taiwan，MIT）42 件鉻釩鋼套筒扳手組銷美。美國買家希望 500 組試單把 24% 示範關稅對半分攤。'],
    ask:['The US buyer wants you to cover half the duty. Can you take the order?','美國買家要你分攤一半關稅，這筆還能接嗎？'],term:'#toolsDutyShare',
    choices:[['0','0% · Buyer covers','0% 買方負擔'],['50','50% · Split half','50% 雙方對半'],['100','100% · Seller covers','100% 賣方全吸收']],
    keep:['Duty sharing and FX shifts can wipe out order contribution; big-box chains over your container cap stay off the priority list.','關稅分攤與匯率變動會直接吃掉邊際貢獻；超過承接量的量販通路也不列優先推薦。']}
}
export const easyCases=cases

// A link to a particular tool opens the full desk, and so does a list the visitor has already worked on.
let wanted=true
export function startView(params,hasWork){
  let saved=null
  try{saved=localStorage.getItem(KEY)}catch{}
  const asked=params.get('view')
  const tool=['task','case','research','list','handoff'].some(k=>params.has(k))||location.hash==='#method'
  wanted=asked==='full'||asked==='easy'?asked==='easy':tool?false:saved?saved!=='full':!hasWork
  return wanted
}
export const easyWanted=()=>wanted
export function setView(easy){wanted=easy;try{localStorage.setItem(KEY,easy?'easy':'full')}catch{}}
export function forgetView(){try{localStorage.removeItem(KEY)}catch{}}

const valueNow=term=>term.startsWith('#')?document.querySelector(term)?.value:document.querySelector(`${term}[aria-pressed=true]`)?.dataset.umbrellaSupply

// Display only the actual first screening control. The exercise has its own terms.
export function screeningChoice(id){
  const c=cases[id],now=valueNow(c.term),choice=c.choices.find(([v])=>v===now)
  const qty=['sg','jp'].includes(id)&&Number.isInteger(+now)&&+now>0
  return [false,true].map(zh=>{
    const units=qty?now+(zh?' 件':' units'):choice?.[zh?2:1]
    if(!units)return zh?'條件待核':'Check terms'
    if(id==='jp')return units+(document.getElementById('petMixed')?.checked?(zh?'可混色':' mixed'):(zh?'不可混色':' no mixing'))
    return units
  })
}

// The case and its one question, above the answer.
export function easyTop(market,zh,tried){
  const c=cases[market],now=valueNow(c.term)
  return `<div class="ez-top"><p class="ez-say">${esc(pick(c.say,zh))}</p>
    <div class="ez-pick" role="group" aria-labelledby="ezAsk"><b id="ezAsk">${esc(pick(c.ask,zh))}</b>
    <div>${c.choices.map(([v,en,cn])=>`<button type="button" data-ez="${v}" aria-pressed="${v===now}">${esc(zh?cn:en)}</button>`).join('')}</div></div>
    ${tried?'':`<p class="ez-hint">${market==='ae'?`<a href="play/?lang=${zh?'zh':'en'}#zhe">${zh?'不熟壁紙？跟阿哲玩一題，帶走商機卡 →':'New here? Play with Zhe and get your card →'}</a>`:market==='uk'?(zh?'換個做法，看看買家會怎麼問。':'Try another option and see what the buyer asks.'):(zh?'換一個試試，看第一家怎麼變。':'Pick another one and watch the first company.')}</p>`}</div>`
}
// Below the card: one line for each product tried in this visit, then the way to everything else.
export function renderEasyMore(host,{zh,on,tried,total,names}){
  host.hidden=!on
  if(!on) return
  const t=(en,cn)=>zh?cn:en,left=total-tried.length
  const html=(tried.length?`<section class="ez-notes" aria-labelledby="ezNotes"><h2 id="ezNotes">${t('Worth keeping','記住這幾句')}</h2>
      <ul>${tried.map(k=>`<li><small>${esc(names[k])}</small><b>${esc(pick(cases[k].keep,zh))}</b></li>`).join('')}</ul>
      <p>${left?t(`From sample data. ${left} more ${left===1?'product':'products'} to try, one line each.`,`來自示範資料。還有 ${left} 款可以試，每款留一句。`)
        :`${t(`From sample data. All ${total} tried. `,`來自示範資料。${total} 款都試過了。`)}<a href="find/?lang=${zh?'zh':'en'}">${t('Use my own product','換成我的產品')} →</a>`}</p></section>`:'')
    +`<button type="button" class="ez-full ez-engine" data-open-diagnostic><b>${t('Open Diagnostic Engine','打開實戰診斷引擎')}</b><span>${t('Tariff & order contribution risk, buyer scoring, reorder radar & CSV import','關稅與邊際貢獻風控、買家轉單評分、返單預警與 CSV 匯入')}</span></button>`
    +`<button type="button" class="ez-full" data-view="full"><b>${t('Open the standard version','打開標準版')}</b><span>${t('The whole list, every supply term, checks and exports','完整名單、所有供貨條件、查核和匯出')}</span></button>`
  if(host.dataset.html!==html){host.dataset.html=html;host.innerHTML=html}
}
export function bindEasy(root,set){
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-ez]')
    if(!b||b.getAttribute('aria-pressed')==='true') return
    set(cases[root.dataset.market].term,b.dataset.ez)
  })
}
