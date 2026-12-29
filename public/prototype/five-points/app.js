import {relatedCases} from '../decision-room/cases.js?v=auto'
import {createJourney} from '../wallpaper-seven-days/journey.js?v=auto'
import {acts,closing} from './story.js?v=auto'
import {annualDesk} from './annual.js?v=auto'
import {references} from './guide.js?v=auto'
import {parseNumber,book,rush,mill,channel,agency,receivable} from './model.js?v=auto'

const $ = s => document.querySelector(s)
const params = new URLSearchParams(location.search)
let en = params.get('lang') === 'en'
let own = params.get('view') === 'review'
let index = 0
const t = (zh,english) => en ? english : zh
const html = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const fmt = n => n.toLocaleString('en-US',{maximumFractionDigits:2})
let selectedCurrency = 'USD'
const currency = () => own ? selectedCurrency : 'USD'
const cash = n => (n<0?'−':'')+(currency()==='TWD'?'NT$':'US$')+fmt(Math.abs(n)/100)
const pct = n => fmt(n)+'%'
const no = n => String(n+1).padStart(2,'0')
const journey = createJourney(acts.map(()=>({choices:[0,1,2]})))
let answers = journey.fresh()
let demo = book(true)
// Keep separate drafts. Switching currency never converts or relabels a figure.
const personal = {USD:book(),TWD:book()}
const data = () => own ? personal[selectedCurrency] : demo
const settings = () => ({paid:'0',cotton:true,energy:true,qty:20000,basis:'po',offset:'wait'})
let what = settings()
const heading = () => t('少賺的五個百分點，究竟去了哪裡？','Where Did the Five Percentage Points Go?')
const shot = n => `<figure class="picture" data-scene="${n+1}"><img width="1350" height="900" fetchpriority="high" alt="${t(...acts[n].alt)}" src="act-${n+1}.webp" srcset="act-${n+1}-800.webp 800w, act-${n+1}.webp 1350w" sizes="(max-width:800px) 100vw, 610px">
 <figcaption>${t(...acts[n].scene)}</figcaption></figure>`
const chips = (key,items) => `<div class="pills">${items.map(([value,caption])=>`<button data-set="${key}" data-value="${value}" aria-pressed="${what[key]===value}">${caption}</button>`).join('')}</div>`
const stat = (name,value) => `<div><small>${name}</small><strong>${value}</strong></div>`
const facts = items => `<div class="facts">${items.map(([name,value])=>stat(name,value)).join('')}</div>`
const bar = (name,value,max,tone='') => `<div class="bar ${tone}"><div><span>${name}</span><b>${cash(value)}</b></div><meter min="0" max="${max}" value="${Math.max(0,value)}"></meter></div>`
const field = (key,name,value,attr='')=>`<label>${name}<input type="text" data-input="${key}" value="${html(value)}" inputmode="decimal" maxlength="18" autocomplete="off" ${attr}></label>`

function setupStats(n) {
  return [
    [[t('首單數量','Pilot order'),t('2,000 個','2,000 bags')],[t('成交單價','Unit price'),'US$19'],[t('空運多付','Extra freight'),'US$1,900']],
    [[t('原成本／個','Old cost'),'US$14.25'],[t('新增／個','Increase'),'+US$1.10'],[t('確認數量','Firm units'),'5,000']],
    [[t('單價','Unit price'),'US$19'],[t('成本／個','Unit cost'),'US$15.35'],[t('預估年量','Forecast'),'20,000']],
    [[t('舊帳未清','Past due'),cash(receivable(false,false).old)],[t('新單金額','New order'),'US$95,000'],[t('擬匯入','Offered'),'US$47,500']],
    [[t('原估貢獻','Planned'),'US$250,000'],[t('實際貢獻','Actual'),'US$200,000'],[t('金額減少','Decline'),'20%']]
  ][n]
}

function calculations(n) {
  if(n===0){
    const paid = parseNumber(what.paid,1900)
    const base = rush(0)
    return [
      t('首單能留下多少？','What stays with you?'),
      t('額外運費 US$1,900，出貨前已全額墊付。','US$1,900 in extra freight was paid upfront.'),
      paid===null ? t('請輸入 0 至 1,900。','Enter 0 to 1,900.') :
        t(`原估 ${cash(base.original)} → ${cash(rush(paid).net)}，貢獻率 ${pct(rush(paid).margin)}。`,`Planned ${cash(base.original)} → ${cash(rush(paid).net)}. Contribution margin ${pct(rush(paid).margin)}.`),
      field('paid',t('假設已收回多少？（USD）','Assumed recovery received (USD)'),what.paid),
      paid===null?'':bar(t('原估','Planned'),base.original,base.original)+bar(t('扣除我方負擔後','After our share'),rush(paid).net,base.original,'gold'),
      t('原估每個成本 US$14.25。未收回的補償先填 0。首單支持限額，下一單另談。','Original unit cost: US$14.25. Enter zero for pending claims. Negotiate repeat orders separately.')
    ]
  }
  if(n===1){
    const m=mill(what.cotton,what.energy)
    return [
      t('漲幅拆開看','Unpack the increase'),
      t('人工 +0.35、量產折讓 −0.30 美元。勾選仍適用的項目。','Wages add US$0.35 and volume saves US$0.30 per bag. Keep the items that still apply.'),
      t(`每個 ${cash(m.unit)}，整單留 ${cash(m.total)}（${pct(m.margin)}）。`,`${cash(m.unit)} per bag leaves ${cash(m.total)} (${pct(m.margin)}).`),
      ['cotton','energy'].map((key,i)=>`<label class="tick"><input type="checkbox" data-cost="${key}" ${what[key]?'checked':''}>${i?t('能源附加費 +US$0.25','Energy surcharge +US$0.25'):t('棉紗漲幅 +US$0.80','Yarn increase +US$0.80')}</label>`).join(''),
      '',t('用原廠 12 盎司規格試算。新設備的節省須憑工時紀錄另談。','Based on the original 12 oz fabric. Check labour records before claiming savings from new equipment.')
    ]
  }
  if(n===2){
    const m=channel(what.qty)
    return [
      t('只差一個，會少賺嗎？','Can one more bag cost you money?'),
      t('全年回饋率在 5,000、10,000、20,000 個分別為 1%、3%、5%。切換已付款數量。','Annual rates reach 1%, 3% and 5% at 5,000, 10,000 and 20,000 paid units. Change the volume.'),
      t(`全年追溯扣 ${cash(m.retro)}，超額累進扣 ${cash(m.stepped)}。`,`Rebate cost: ${cash(m.retro)} retroactive or ${cash(m.stepped)} by band.`),
      chips('qty',[5000,10000,19999,20000].map(q=>[q,fmt(q)])),
      bar(t('全年追溯後貢獻','Retroactive'),m.annual,7300000)+bar(t('超額累進後貢獻','By band'),m.bands,7300000,'gold')+
      `<p>${t('降價一美元後','US$1 off each')} ${cash(m.cut)} · ${t('改付一次性補助','One grant instead')} ${cash(m.grant)}</p>`,
      t(`從 19,999 增至 20,000 個，全年追溯讓貢獻少 ${cash(channel(19999).annual-channel(20000).annual)}。累進只算各門檻以上的部分。四案擇一。`,`Going from 19,999 to 20,000 cuts retroactive contribution by ${cash(channel(19999).annual-channel(20000).annual)}. Banded rebates apply only above each threshold. Compare one option at a time.`)
    ]
  }
  if(n===3){
    const r=receivable(what.offset!=='separate',what.offset==='full')
    return [
      t('這筆錢，先沖哪張帳？','Which invoice gets paid first?'),
      t('新單另按 US$14.25 × 5,000 個，全額生產成本 US$71,250。比較三種實際入帳情況。','Separate order: 5,000 × US$14.25, or US$71,250 in production costs. Compare three receipt scenarios.'),
      t(`有效訂金 ${cash(r.deposit)}，涵蓋 ${pct(r.coverage)} 成本。`,`Usable deposit ${cash(r.deposit)} covers ${pct(r.coverage)} of cost.`),
      chips('offset',[['separate',t('不抵扣','No offset')],['wait',t('書面抵扣','Agreed offset')],['full',t('抵扣並補足','Offset + top-up')]]),
      `<dl>${[[t('舊帳餘額','Old debt'),r.open],[t('補到 50% 還差','Needed for 50%'),r.needed],[t('我方生產墊款','Our production advance'),r.advance]].map(([k,v])=>`<div><dt>${k}</dt><dd>${cash(v)}</dd></div>`).join('')}</dl>`,
      r.open?t('舊帳仍未清，先暫緩。','Hold while the old debt is open.'):r.needed?t('還沒收足訂金，暫緩排產。','Hold until the full deposit arrives.'):t('假設另收到 US$8,420。排產前仍要查信用與付款保障。','Assumes another US$8,420 received. Check credit and payment protection before release.')
    ]
  }
  return [
    t('一年的差距','The year in numbers'),
    t('同一筆全年營收，貢獻金額少了五分之一。','At the same annual sales, contribution fell by one fifth.'),
    t('US$50,000 · 少 5 個百分點','US$50,000 · down 5 percentage points'),
    '',bar(t('原估','Plan'),25000000,25000000)+bar(t('實際','Actual'),20000000,25000000,'gold'),
    t('實際 20% 仍高於 18% 目標。先核對估算和成本，避免同一筆差額同時加進售價、目標和底線。','20% still clears the 18% target. Check the forecast and costs before counting one gap in prices, targets and minimums.')
  ]
}

function extras(n){
  if(n===4) {
    const rows=[
      ['全品項漲 5%','先拆人工和原料，逐項查證後再談價。','Raise all prices 5%','Separate wages and materials. Verify each before repricing.'],
      ['目標從 18% 調到 23%','實際 20% 已過目標，先核對原估。','Move the target from 18% to 23%','Actual contribution cleared 18%. Check the forecast first.'],
      ['底線從 15% 調到 20%','保留 15% 示範底線，先檢查付款條件。','Lift the floor from 15% to 20%','Keep the 15% example floor. Review payment protection.'],
      ['一律收五成訂金','依信用紀錄、客製程度與成本覆蓋率個別決定。','Collect 50% upfront from everyone','Check credit history, customization and how much production the deposit funds.'],
      ['取消市場補助','保留預算上限與階段目標，查首單與回購。','Stop market support','Keep a cap and milestones. Track first and repeat orders.'],
      ['立即換廠','驗證改善成效，備援廠同步打樣。','Switch factories now','Verify corrections and have a backup supplier make a sample.']
    ]
    return `<details class="drawer"><summary>${t('年度會議 · 六項 AI 草案怎麼批？','Annual meeting · Review six AI proposals')}</summary>
      <p>${t('Paul 審核採納的原則，套用示範數字。只適用原始年度範例。','Principles reviewed and adopted by Paul, illustrated with the original sample figures.')}</p>
      ${rows.map(([z1,z2,e1,e2])=>`<p class="review-pair"><b>${t(z1,e1)}</b><span>${t(z2,e2)}</span></p>`).join('')}
    </details>`
  }
  if(n===2){
    const a=agency(what.basis)
    return `<details class="drawer"><summary>${t('另案 · 代理權與跨年採購','Side case · Exclusivity and year-end orders')}</summary>
      <p>${t('匿名壁紙代理演練。年度目標 US$900,000，已完成 US$810,000。再買 US$90,000，其中一半今年完成，另一半為真實新品訂單，明年才出貨、開票、付款。合約按哪一天算？','Anonymous wallpaper exercise. US$810,000 of a US$900,000 target is booked. Of the next US$90,000, half completes now. The other half is a firm order shipped, invoiced and paid next year. Which date counts?')}</p>
      ${chips('basis',[['po',t('下單','PO')],['ship',t('出貨','Ship')],['invoice',t('開票','Invoice')],['pay',t('付款','Pay')]])}
      <div id="year" role="status">${yearResult(a)}</div>
      <p>${t('先排暢銷品和確定工程案，再談新品分批交付。若仍差額，爭取 60–90 天補足期，補量只算一次。','Prioritize fast sellers and confirmed projects. Negotiate staggered deliveries and, if needed, a 60–90 day extension. Count purchases once.')}</p>
      <p>${t('Paul 的經驗整理 · 品牌依價位、設計、特色與通路區隔。競業限制只談直接競品，排除既有品牌。若獨家利益抵不過放棄其他品牌的代價，就保留非獨家。','Paul’s experience, summarized · Segment by price, design, features and channel. Limit restrictions to direct rivals and exclude existing brands. Keep distribution non-exclusive if the alternatives are worth more.')}</p>
    </details>
    <details class="drawer"><summary>${t('補助上限 US$3,000，該付多少？','A US$3,000 cap. How much qualifies?')}</summary><p>${t('示範核銷。攤位 US$2,000 × 20% ＋型錄 US$800 × 6/40 頁＋確認自費樣品 US$200，合計 US$720。若原廠分攤一半，核銷 US$360。','Illustrative review: 20% of a US$2,000 booth, 6 of 40 pages in a US$800 catalogue and US$200 in eligible samples total US$720. At 50% support, reimburse US$360.')}</p><p>${t('查事前核准、新增投入、品牌歸屬、分攤比例、重複補助和銷售回報。免費樣品不得重報。','Check preapproval, additional spend, brand share, funding split, duplicates and sales reports. Exclude free samples.')}</p></details>`
  }
  if(n===3)return `<details class="drawer"><summary>${t('US$8,420 怎麼來？','Trace the US$8,420')}</summary>
    <p>${t('舊單尾款 US$19,000，買方索賠 US$4,580。先催收無爭議的 US$14,420，實收 US$10,000。工廠品管核實 20 件 × US$19 和另 40 件重工 × US$5，雙方同意 US$580 折讓。','Old balance US$19,000. Of a US$4,580 claim, request the undisputed US$14,420 first. US$10,000 arrives. Quality checks support 20 units at US$19 and 40 other repairs at US$5. Both sides agree a US$580 credit.')}</p>
    <p>${t('待收 19,000 − 10,000 − 580 ＝ 8,420。US$200 重工費另憑工單向原廠協調貸項，未收回前分開記錄。','Due: 19,000 − 10,000 − 580 = 8,420. Seek a separate mill credit for US$200 on documented repairs. Track recovery separately.')}</p>
    <p>${t('若遠期外匯原訂 US$19,000，收款後還有 US$9,000 部位要問銀行。','For a US$19,000 forward, discuss the outstanding US$9,000 position with the bank.')}</p></details>
    <details class="drawer"><summary>${t('另一張單 · 匯差與逾期','Another invoice · FX and delay')}</summary><p>${t('尾款 US$26,600。匯率 32 → 31.5，到期前少換 NT$13,300。又晚 30 天，31.5 → 30.5，另少 NT$26,600。','US$26,600 balance. The move from 32 to 31.5 costs NT$13,300 by the due date. Another 30 days, from 31.5 to 30.5, cost NT$26,600 more.')}</p><p>${t('Paul 的判斷整理 · 公司管理匯率。美元升值不退回收益，台幣升值也不事後追討。逾期按事先書面約定的利息處理。','Paul’s view, summarized · Manage FX internally. Keep gains when USD strengthens and absorb losses when TWD strengthens. Use pre-agreed interest for late payment.')}</p></details>`
  return ''
}
function yearResult(a) {
  return `<strong>${cash(a.thisYear)} · ${a.percent}%</strong><p>${t('今年還差','Still needed')} ${cash(a.remaining)} · ${t('明年可認列','Eligible next year')} ${cash(a.next)}</p>`
}
function counter(n) {
  const [title,context,total,buttons,chart,note] = calculations(n)
  return `<h3>${title}</h3><p>${context}</p>${buttons}
    <div id="impact" aria-live="polite"><strong>${total}</strong>${chart}<p>${note}</p></div>`
}
function basis(n) {
  const a=acts[n]
  return `<details class="drawer"><summary>${t('看依據與適用範圍','Sources and scope')}</summary>
    <p>${t(...a.basis)}</p>
    ${a.source.map(i=>`<a href="${references[i][1]}" target="_blank" rel="noopener noreferrer">${references[i][0]} ↗</a>`).join('')}
    <small>${t('查閱 2026-12-29 · 供理解原則。示範金額與條件由本案設定。','Reviewed 29 Dec 2026 · Background principles. The figures and terms belong to this exercise.')}</small>
    </details>`
}

function intro() {
  return `<div class="intro"><div><p class="eyebrow">${t('經營決策篇','Management decisions')}　/　MG–01</p>
    <h1 tabindex="-1">${own?t('這一年，少賺在哪裡？','Where did your year fall short?'):heading().replace('點，','點，<wbr>')}</h1></div>
    <button class="swap" data-switch>${own?t('回到五幕故事','Return to the story'):t('帶入我的年度數字','Use my annual figures')} <span>↗</span></button></div>`
}
function story() {
  const a=acts[index], choice=answers[index].choice
  const rail=acts.map((act,n)=>`<button data-act="${n}" ${index===n?'aria-current="step"':''} ${journey.canEnter(answers,n)?'':'disabled'}><i>${no(n)}</i>${t(...act.nav)}</button>`).join('')
  return `<nav id="rail" aria-label="${t('五幕決策','Five decisions')}">${rail}</nav>
   <div class="stage">
    <div>${shot(index)}${facts(setupStats(index))}</div>
    <section class="question">
      <p class="eyebrow">${t(`第 ${no(index)} 幕　／　換你判斷`,`Act ${no(index)}　/　Your call`)}</p>
      <h2 tabindex="-1">${t(...a.title)}</h2>
      <p>${t(...a.setup)}</p>
      <h3>${t(...a.ask)}</h3>
      <div class="picks">${a.picks.map((pair,n)=>`<button data-pick="${n}" aria-pressed="${n===choice}"><i>${'ABC'[n]}</i><span>${t(...pair)}</span><b>${n===choice?'✓':'→'}</b></button>`).join('')}</div>
      <small>${t('模擬情境 · 選一項，對照 AI 反問和 Paul 的做法。','Simulation · Choose to compare the AI question with Paul’s judgment.')}</small>
    </section>
   </div>
   ${choice===null?'':`<section id="reveal" tabindex="-1">
     <div class="insight"><div class="calc" id="calc">${counter(index)}</div>
     <div class="voices">
       <p class="eyebrow">${t('你的選擇','Your choice')} · ${'ABC'[choice]}</p><p>${t(...a.result[choice])}</p>
       <aside><b>${t('AI 反問 · 預寫','AI follow-up · scripted')}</b>${t(...a.ai)}</aside>
       <p class="eyebrow">${t('Paul 的經驗判斷 · 原話節錄','Paul’s judgment · translated excerpt')}</p>
       <blockquote>${t(...a.paul)}</blockquote>
       <p class="terms"><b>${t('下一筆','Next order')}</b>　${t(...a.term)}</p>
     </div></div>
     ${extras(index)}${basis(index)}
     ${index===4?closingPanel()+annual.ledger():`<div class="advance"><button class="primary" data-next>${t('下一幕','Next act')}　${t(...acts[index+1].nav)}　→</button></div>`}
    </section>`}`
}
function closingPanel(){
  return `<section class="quote"><p class="eyebrow">${t('Paul Chen · 實戰經驗原話','Paul Chen · field experience, translated')}</p>
  <blockquote>${t(...closing)}</blockquote></section>`
}

const annual=annualDesk({t,$,html,field,fmt,pct,cash,currency,data,isOwn:()=>own,basis})
function exportMemo(){
 const lines=[(own?t('自填年度檢討','Your annual review'):heading())+' · MG-01',t('本機決策備忘 · 演練，正式交易須人工核准','Local decision memo · Exercise only. Formal approval required.'),'']
 if(!own){
   for(const [i,a] of acts.entries()){
     const choice=answers[i].choice
     lines.push(no(i)+'  '+t(...a.title),t('我的選擇','My choice')+' · '+t(...a.picks[choice]), t(...a.result[choice]),
       t('AI 反問（預寫）','Scripted AI question')+' · '+t(...a.ai),t('Paul 原話節錄','Translated excerpt from Paul')+' · '+t(...a.paul),
       t('下單前','Before committing')+' · '+t(...a.term))
     const controls=[
       t('已收回（假設）','Assumed recovery')+' '+cash(parseNumber(what.paid,1900)??0),
       t('棉紗／能源','Yarn / energy')+' '+[what.cotton,what.energy].map(b=>b?t('列入','Included'):t('移除','Excluded')).join(' / '),
       t('已付量','Paid units')+' '+fmt(what.qty),
       t('訂金情境','Deposit scenario')+' '+(what.offset==='full'?t('抵扣並補足','Offset + top-up'):what.offset==='wait'?t('書面抵扣','Offset'):t('不抵扣','No offset'))
     ]
     if(i<4)lines.push(t('獨立試算','Separate comparison')+' · '+controls[i],calculations(i)[2])
     if(i===2){
     const scenario=agency(what.basis)
     const recognition={po:t('下單','PO'),ship:t('出貨','Shipment'),invoice:t('開票','Invoice'),pay:t('付款','Payment')}
     const deal=channel(what.qty)
     lines.push(t('追溯／累進後貢獻','Contribution after retroactive / banded rebates')+' '+cash(deal.annual)+' / '+cash(deal.bands),
       t('壁紙另案','Wallpaper exercise')+' · '+recognition[what.basis]+' · '+cash(scenario.thisYear)+' · '+scenario.percent+'%')
   }
   if(i===3)lines.push(t('我方生產墊款','Production advance')+' '+cash(receivable(what.offset!=='separate',what.offset==='full').advance))
   lines.push('')
   }
   lines.push(t('Paul 的實戰經驗','Paul’s experience · translation'),t(...closing),'')
 }
 lines.push(...annual.memoLines())
 const link=document.createElement('a')
 const url=URL.createObjectURL(new Blob(['\uFEFF',lines.join('\n')],{type:'text/plain;charset=utf-8'}))
 link.href=url
 const kind=own?'review':'story'
 const currencyTag=currency()==='TWD'?'-TWD':''
 link.download=`MG-01-${kind}${currencyTag}-${en?'en':'zh'}.txt`
 link.click()
 setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function show(){
  document.documentElement.lang=en?'en':'zh-Hant'
  relatedCases('MG-01',t('zh','en'),!own && index===4 && answers[4].choice!==null)
  document.title=heading()+' · MG-01'
  $('#series').textContent=t('經營決策案例','Decision casebook')
  $('#lang').textContent=t('English','中文')
  $('#reset').textContent=t('重來','Reset')
  $('#home').href=$('#exit').href='../trade-station/?lang='+(en?'en':'zh')
  $('#exit').textContent=t('← 回雷達站','← TradeRadar Station')
  $('#disclosure').textContent=t('示範資料 · 成效未驗證 · AI 反問為預寫內容 · 插畫人物為示意','Sample data · Outcomes unverified · Scripted AI · Illustrative characters')
  $('#main').innerHTML=intro()+(own?annual.ledger():story())
  if(index===0 && !own && $('#reveal')) $('#reveal [data-next]').disabled=parseNumber(what.paid,1900)===null
  if($('#annual'))annual.bindLedger()
  if(!own && index===4 && answers[4].choice!==null) {
    const actions=answers.slice(0,4).map((answer,i)=>`<li><b>${t(...acts[i].nav)}</b> ${t(...acts[i].picks[answer.choice])}</li>`).join('')
    $('.quote').insertAdjacentHTML('beforebegin',`<details class="drawer"><summary>${t('帶到會議上的四個決定','Your four decisions for the meeting')}</summary><ul>${actions}</ul></details>`)
  }
}
function focusOn(selector,block='start'){
 const el=$(selector)
 el?.focus({preventScroll:true})
 el?.scrollIntoView({behavior:'instant',block})
}
function go(n){
 if(!journey.canEnter(answers,n)||n===index)return
 if(index===0 && parseNumber(what.paid,1900)===null){
   focusOn('[data-input=paid]')
   return
 }
 index=n;show()
 window.scrollTo(0,0)
 $('.question h2').focus({preventScroll:true})
}
function updateTest(){
 const temp=document.createElement('div')
 temp.innerHTML=counter(index)
 $('#impact').innerHTML=temp.querySelector('#impact').innerHTML
}
function resetDialog(){
 $('#resetPrompt').textContent=t('重新開始？','Start over?')
 $('#resetInfo').textContent=own?t(`只清除 ${currency()} 的年度資料與決定。其他幣別和故事保留。`,`Clear only your ${currency()} figures and decisions. Other entries and story progress stay.`):t('清除五幕選擇與範例檢討，自填資料保留。','Clear story choices and sample decisions. Your own figures stay.')
 $('#cancel').textContent=t('取消','Cancel')
 $('#clear').textContent=t('確認清除','Clear')
 $('#resetDialog').showModal()
}
$('#cancel').onclick=()=>$('#resetDialog').close()
$('#clear').onclick=()=>{
 if(own)personal[selectedCurrency]=book()
 else{demo=book(true);answers=journey.fresh();index=0;what=settings()}
 annual.clear()
 $('#resetDialog').close()
 show()
 focusOn('h1')
}
$('#reset').onclick=resetDialog
$('#lang').onclick=()=>{
 const open=[...document.querySelectorAll('details')].map(d=>d.open)
 en=!en
 show()
 document.querySelectorAll('details').forEach((d,i)=>d.open=!!open[i])
}
$('#main').addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 if(own && Object.hasOwn(personal,btn.dataset.currency)){
   if(selectedCurrency===btn.dataset.currency)return
   selectedCurrency=btn.dataset.currency
   annual.clear()
   show()
   $('[data-currency="'+selectedCurrency+'"]').focus({preventScroll:true})
   return
 }
 if(btn.hasAttribute('data-switch')){
   own=!own;annual.clear();show();window.scrollTo(0,0);$('h1').focus({preventScroll:true});return
 }
 if(btn.dataset.act!==undefined)return go(Number(btn.dataset.act))
 if(btn.hasAttribute('data-next'))return go(index+1)
 if(btn.hasAttribute('data-export'))return exportMemo()
 if(btn.dataset.pick!==undefined){
   // Each vignette states its own independent assumptions. Earlier edits only change its memo line.
   answers[index]=journey.revise(answers,index,'choice',Number(btn.dataset.pick))[index]
   if(index===3)what.offset=answers[index].choice===0?'separate':'wait'
   show();focusOn('#reveal')
 }
 if(btn.dataset.set){
   const key=btn.dataset.set
   what[key]=key==='qty'?Number(btn.dataset.value):btn.dataset.value
   document.querySelectorAll(`[data-set="${key}"]`).forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))
   if(key==='basis')$('#year').innerHTML=yearResult(agency(what.basis))
   else updateTest()
 }
})
$('#main').addEventListener('input',e=>{
 const el=e.target
 if(el.dataset.input==='paid'){
   what.paid=el.value
   const invalid=parseNumber(what.paid,1900)===null
   el.setAttribute('aria-invalid',String(invalid))
   $('#reveal [data-next]').disabled=invalid
   updateTest()
 }
 if(el.dataset.cost){what[el.dataset.cost]=el.checked;updateTest()}
})
show()
